import bcrypt from 'bcryptjs';
import { query, withTransaction } from '../config/db.js';
import { env } from '../config/env.js';
import {
  generateToken,
  getClientIp,
  hashToken,
  safeEqual,
} from '../utils/auth.js'; 
import { AppError } from '../middleware/errorHandler.js';
import { sendOtpSms } from '../services/sms.service.js';

function sessionCookieOptions(maxAge) {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge,
  };
}

function clearSessionCookie(res) {
  res.clearCookie(
    env.session.cookieName,
    sessionCookieOptions(0)
  );
}

async function createSession(req, profileId) {
  const token = generateToken(32);
  const tokenHash = hashToken(token);

  await query(
    `
    insert into public.sessions (
      profile_id,
      token_hash,
      ip_address,
      user_agent,
      expires_at
    )
    values ($1, $2, $3, $4, $5)
    `,
    [
      profileId,
      tokenHash,
      getClientIp(req),
      req.get('user-agent') || null,
      new Date(Date.now() + env.session.maxAgeMs),
    ]
  );

  return token;
}

export async function register(req, res, next) {
  try {
    const {
      firstName,
      lastName,
      email,
      mobile,
      password,
    } = req.body;

    const existing = await query(
      `
      select id
      from public.profiles
      where email = $1 or mobile = $2
      limit 1
      `,
      [email, mobile]
    );

    if (existing.rows.length > 0) {
      throw new AppError(
        '????? ?? ????? ?????? ????? ??? ??? ???.',
        409,
        'USER_ALREADY_EXISTS'
      );
    }

    const passwordHash = await bcrypt.hash(
      password,
      env.bcryptSaltRounds
    );

    const profile = await withTransaction(async (client) => {
      const profileResult = await client.query(
        `
        insert into public.profiles (
          first_name,
          last_name,
          email,
          mobile,
          password_hash
        )
        values ($1, $2, $3, $4, $5)
        returning
          id,
          first_name,
          last_name,
          email,
          mobile,
          is_active,
          mobile_verified,
          email_verified,
          created_at
        `,
        [
          firstName,
          lastName,
          email,
          mobile,
          passwordHash,
        ]
      );

      const createdProfile = profileResult.rows[0];

      await client.query(
        `
        insert into public.user_preferences (
          profile_id
        )
        values ($1)
        `,
        [createdProfile.id]
      );

      return createdProfile;
    });

    const token = await createSession(req, profile.id);

    res.cookie(
      env.session.cookieName,
      token,
      sessionCookieOptions(env.session.maxAgeMs)
    );

    res.status(201).json({
      user: {
        id: profile.id,
        firstName: profile.first_name,
        lastName: profile.last_name,
        email: profile.email,
        mobile: profile.mobile,
        mobileVerified: profile.mobile_verified,
        emailVerified: profile.email_verified,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const result = await query(
      `
      select
        id,
        first_name,
        last_name,
        email,
        mobile,
        password_hash,
        is_active,
        mobile_verified,
        email_verified
      from public.profiles
      where email = $1
      limit 1
      `,
      [email]
    );

    if (result.rows.length === 0) {
      throw new AppError(
        '????? ?? ??? ???? ???? ????.',
        401,
        'INVALID_CREDENTIALS'
      );
    }

    const user = result.rows[0];

    const passwordValid = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!passwordValid || !user.is_active) {
      throw new AppError(
        '????? ?? ??? ???? ???? ????.',
        401,
        'INVALID_CREDENTIALS'
      );
    }

    const oldToken = req.cookies?.[env.session.cookieName];

    if (oldToken) {
      await query(
        `
        update public.sessions
        set revoked_at = now()
        where token_hash = $1
          and revoked_at is null
        `,
        [hashToken(oldToken)]
      );
    }

    const token = await createSession(req, user.id);

    res.cookie(
      env.session.cookieName,
      token,
      sessionCookieOptions(env.session.maxAgeMs)
    );

    res.json({
      user: {
        id: user.id,
        firstName: user.first_name,
        lastName: user.last_name,
        email: user.email,
        mobile: user.mobile,
        mobileVerified: user.mobile_verified,
        emailVerified: user.email_verified,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function logout(req, res, next) {
  try {
    const token = req.cookies?.[env.session.cookieName];

    if (token) {
      await query(
        `
        update public.sessions
        set revoked_at = now()
        where token_hash = $1
          and revoked_at is null
        `,
        [hashToken(token)]
      );
    }

    clearSessionCookie(res);

    res.json({
      success: true,
    });
  } catch (error) {
    next(error);
  }
}

export async function me(req, res) {
  res.json({
    user: req.user,
  });
}

export async function sendOtp(req, res, next) {
  try {
    const {
      mobile,
      purpose = 'verify_mobile',
    } = req.body;

    if (!env.meliPayamak.isConfigured) {
      throw new AppError(
        '????? ????? ????? ?? ??? ???? ????? ???? ???.',
        503,
        'SMS_UNAVAILABLE'
      );
    }

    const smsResult = await sendOtpSms(mobile);
    const codeHash = hashToken(smsResult.code);

    await query(
      `
      update public.otp_codes
      set consumed_at = now()
      where mobile = $1
        and purpose = $2
        and consumed_at is null
      `,
      [mobile, purpose]
    );

    await query(
      `
      insert into public.otp_codes (
        mobile,
        purpose,
        code_hash,
        expires_at
      )
      values ($1, $2, $3, $4)
      `,
      [
        mobile,
        purpose,
        codeHash,
        new Date(Date.now() + 5 * 60 * 1000),
      ]
    );

    res.json({
      success: true,
      message: '?? ????? ????? ??.',
    });
  } catch (error) {
    next(error);
  }
}

export async function verifyOtp(req, res, next) {
  try {
    const {
      mobile,
      code,
    } = req.body;

    const result = await query(
      `
      select
        id,
        code_hash,
        expires_at,
        attempts,
        max_attempts
      from public.otp_codes
      where mobile = $1
        and consumed_at is null
        and expires_at > now()
        and attempts < max_attempts
      order by created_at desc
      limit 1
      `,
      [mobile]
    );

    if (result.rows.length === 0) {
      throw new AppError(
        '?? ????? ????? ???? ?? ????? ??? ???.',
        400,
        'INVALID_OTP'
      );
    }

    const otp = result.rows[0];

    const valid = safeEqual(
      hashToken(code),
      otp.code_hash
    );

    if (!valid) {
      await query(
        `
        update public.otp_codes
        set attempts = attempts + 1
        where id = $1
        `,
        [otp.id]
      );

      throw new AppError(
        '?? ????? ???? ????.',
        400,
        'INVALID_OTP'
      );
    }

    await query(
      `
      update public.otp_codes
      set consumed_at = now()
      where id = $1
      `,
      [otp.id]
    );

    await query(
      `
      update public.profiles
      set mobile_verified = true
      where mobile = $1
      `,
      [mobile]
    );

    res.json({
      success: true,
      verified: true,
    });
  } catch (error) {
    next(error);
  }
}
