import bcrypt from 'bcryptjs';
import { query } from '../config/db.js';
import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';
import { hashToken, safeEqual } from '../utils/auth.js';
import { sendAdmin2FARecoveryOtp } from '../services/adminSms.service.js';
import {
  createAdminSession,
  revokeAdminSession,
  revokeAllAdminSessions,
  verifyAdminSession,
  upgradeAdminSessionTo2FA,
} from '../services/adminSession.service.js';
import {
  generateAdmin2FASecret,
  getAdmin2FASecret,
  saveAdmin2FASecret,
  verifyAdmin2FACode,
  enableAdmin2FA,
} from '../services/admin2fa.service.js';

function adminCookieOptions(maxAge) {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge,
  };
}

function setAdminCookie(res, token, maxAge) {
  res.cookie(
    env.session.adminCookieName,
    token,
    adminCookieOptions(maxAge)
  );
}

function clearAdminCookie(res) {
  res.clearCookie(
    env.session.adminCookieName,
    adminCookieOptions(0)
  );
}

export async function login(req, res, next) {
  console.log('>>> ADMIN LOGIN CONTROLLER REACHED');

  try {
    const { identifier, password } = req.body;

    const result = await query(
      `
      select
        id,
        username,
        email,
        password_hash,
        role,
        is_active,
        two_factor_enabled,
        must_change_password
      from public.admin_users
      where username = $1
      limit 1
      `,
      [identifier.trim()]
    );

    if (result.rows.length === 0) {
      throw new AppError(
        'اطلاعات ورود صحیح نیست.',
        401,
        'INVALID_CREDENTIALS'
      );
    }

    const admin = result.rows[0];

    const passwordValid = await bcrypt.compare(
      password,
      admin.password_hash
    );

    if (!passwordValid || !admin.is_active) {
      throw new AppError(
        'اطلاعات ورود صحیح نیست.',
        401,
        'INVALID_CREDENTIALS'
      );
    }

    const existingToken =
      req.cookies?.[env.session.adminCookieName];

    if (existingToken) {
      await revokeAdminSession(existingToken);
    }

    const is2FAEnabled =
      admin.two_factor_enabled === true;

    const requires2FASetup = !is2FAEnabled;

    const token = await createAdminSession(
      req,
      admin.id,
      false
    );

    setAdminCookie(
      res,
      token,
      env.session.adminPre2faTtlMs
    );

    await query(
      `
      update public.admin_users
      set last_login_at = now()
      where id = $1
      `,
      [admin.id]
    );

    res.json({
      requires2FA: is2FAEnabled,
      requires2FASetup,
      mustChangePassword: admin.must_change_password === true,
      admin: {
        id: admin.id,
        email: admin.email,
        displayName: admin.username,
        role: admin.role,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function send2FARecoveryOtp(req, res, next) {
  try {
    const token =
      req.cookies?.[env.session.adminCookieName];

    if (!token) {
      throw new AppError(
        'نشست احراز هویت پیدا نشد.',
        401,
        'ADMIN_UNAUTHENTICATED'
      );
    }

    const session = await verifyAdminSession(token);

    if (!session || session.is_2fa_verified) {
      throw new AppError(
        'نشست احراز هویت معتبر نیست.',
        401,
        'ADMIN_UNAUTHENTICATED'
      );
    }

    const adminResult = await query(
      `
      select
        id,
        two_factor_enabled,
        is_active
      from public.admin_users
      where id = $1
      limit 1
      `,
      [session.admin_user_id]
    );

    const admin = adminResult.rows[0];

    if (!admin || !admin.is_active) {
      throw new AppError(
        'حساب کاربری پیدا نشد.',
        404,
        'ADMIN_NOT_FOUND'
      );
    }

    if (!admin.two_factor_enabled) {
      throw new AppError(
        'احراز هویت دومرحله‌ای این حساب فعال نیست.',
        400,
        'ADMIN_2FA_NOT_ENABLED'
      );
    }

    const smsResult =
      await sendAdmin2FARecoveryOtp();

    const codeHash = hashToken(
      smsResult.code
    );

    await query(
      `
      update public.otp_codes
      set consumed_at = now()
      where mobile = $1
        and purpose = 'admin_2fa_recovery'
        and consumed_at is null
      `,
      [env.smsIr.adminMobile]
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
        env.smsIr.adminMobile,
        'admin_2fa_recovery',
        codeHash,
        new Date(Date.now() + 5 * 60 * 1000),
      ]
    );

    res.json({
      success: true,
      message:
        'کد بازیابی احراز هویت دومرحله‌ای ارسال شد.',
    });
  } catch (error) {
    next(error);
  }
}


export async function verify2FARecoveryOtp(req, res, next) {
  try {
    const token =
      req.cookies?.[env.session.adminCookieName];

    if (!token) {
      throw new AppError(
        'نشست احراز هویت پیدا نشد.',
        401,
        'ADMIN_UNAUTHENTICATED'
      );
    }

    const session = await verifyAdminSession(token);

    if (!session || session.is_2fa_verified) {
      throw new AppError(
        'نشست احراز هویت معتبر نیست.',
        401,
        'ADMIN_UNAUTHENTICATED'
      );
    }

    const adminResult = await query(
      `
      select
        id,
        email,
        username,
        two_factor_enabled,
        is_active
      from public.admin_users
      where id = $1
      limit 1
      `,
      [session.admin_user_id]
    );

    const admin = adminResult.rows[0];

    if (!admin || !admin.is_active) {
      throw new AppError(
        'حساب کاربری پیدا نشد.',
        404,
        'ADMIN_NOT_FOUND'
      );
    }

    if (!admin.two_factor_enabled) {
      throw new AppError(
        'احراز هویت دومرحله‌ای این حساب فعال نیست.',
        400,
        'ADMIN_2FA_NOT_ENABLED'
      );
    }

    const { code } = req.body;

    if (!/^\d{6}$/.test(String(code || ''))) {
      throw new AppError(
        'کد بازیابی باید ۶ رقم باشد.',
        400,
        'INVALID_OTP'
      );
    }

    const otpResult = await query(
      `
      select
        id,
        code_hash,
        expires_at,
        attempts,
        max_attempts
      from public.otp_codes
      where mobile = $1
        and purpose = 'admin_2fa_recovery'
        and consumed_at is null
        and expires_at > now()
        and attempts < max_attempts
      order by created_at desc
      limit 1
      `,
      [env.smsIr.adminMobile]
    );

    if (otpResult.rows.length === 0) {
      throw new AppError(
        'کد بازیابی معتبر نیست یا منقضی شده است.',
        400,
        'INVALID_OTP'
      );
    }

    const otp = otpResult.rows[0];

    const valid = safeEqual(
      hashToken(String(code)),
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
        'کد بازیابی صحیح نیست.',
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

    await revokeAdminSession(token);

    await revokeAllAdminSessions(
      admin.id
    );

    const { secret, otpauthUrl } =
      generateAdmin2FASecret(
        admin.email || admin.username
      );

    await saveAdmin2FASecret(
      admin.id,
      secret
    );

    const newToken = await createAdminSession(
      req,
      admin.id,
      false
    );

    setAdminCookie(
      res,
      newToken,
      env.session.adminPre2faTtlMs
    );

    res.json({
      success: true,
      recovered: true,
      configured: true,
      otpauthUrl,
    });
  } catch (error) {
    next(error);
  }
}


export async function setup2FA(req, res, next) {
  try {
    const adminUserId = req.adminSession?.adminUserId;

    if (!adminUserId) {
      throw new AppError(
        'احراز هویت انجام نشده است.',
        401,
        'ADMIN_UNAUTHENTICATED'
      );
    }

    const adminResult = await query(
      `
      select
        email,
        username,
        two_factor_enabled
      from public.admin_users
      where id = $1
        and is_active = true
      limit 1
      `,
      [adminUserId]
    );

    const admin = adminResult.rows[0];

    if (!admin) {
      throw new AppError(
        'حساب کاربری پیدا نشد.',
        404,
        'ADMIN_NOT_FOUND'
      );
    }

    if (admin.two_factor_enabled === true) {
      throw new AppError(
        'احراز هویت دومرحله‌ای این حساب قبلاً فعال شده است.',
        400,
        'ADMIN_2FA_ALREADY_ENABLED'
      );
    }

    const existingSecret = await getAdmin2FASecret(adminUserId);

    if (existingSecret) {
      const { authenticator } = await import('otplib');

      res.json({
        configured: true,
        otpauthUrl: authenticator.keyuri(
          admin.email || admin.username,
          'FateSilver',
          existingSecret
        ),
      });

      return;
    }

    const { secret, otpauthUrl } =
      generateAdmin2FASecret(
        admin.email || admin.username
      );

    await saveAdmin2FASecret(
      adminUserId,
      secret
    );

    res.json({
      configured: true,
      otpauthUrl,
    });
  } catch (error) {
    next(error);
  }
}

export async function verify2FA(req, res, next) {
  try {
    const token =
      req.cookies?.[env.session.adminCookieName];

    if (!token) {
      throw new AppError(
        'نشست احراز هویت پیدا نشد.',
        401,
        'ADMIN_UNAUTHENTICATED'
      );
    }

    const session = await verifyAdminSession(token);

    if (!session || session.is_2fa_verified) {
      throw new AppError(
        'نشست احراز هویت معتبر نیست.',
        401,
        'ADMIN_UNAUTHENTICATED'
      );
    }

    const { code } = req.body;

    const secret = await getAdmin2FASecret(
      session.admin_user_id
    );

    if (!secret) {
      throw new AppError(
        'احراز هویت دومرحله‌ای برای این حساب تنظیم نشده است.',
        400,
        'ADMIN_2FA_NOT_CONFIGURED'
      );
    }

    const valid = verifyAdmin2FACode(secret, code);

    if (!valid) {
      throw new AppError(
        'کد احراز هویت دومرحله‌ای صحیح نیست.',
        401,
        'INVALID_2FA_CODE'
      );
    }

    await enableAdmin2FA(
      session.admin_user_id
    );

    await upgradeAdminSessionTo2FA(token);

    res.json({
      success: true,
      verified: true,
    });
  } catch (error) {
    next(error);
  }
}

export async function changePassword(req, res, next) {
  try {
    const adminUserId = req.adminSession?.adminUserId;

    if (!adminUserId) {
      throw new AppError(
        'احراز هویت انجام نشده است.',
        401,
        'ADMIN_UNAUTHENTICATED'
      );
    }

    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      throw new AppError(
        'رمز فعلی و رمز جدید الزامی هستند.',
        400,
        'PASSWORD_FIELDS_REQUIRED'
      );
    }

    const passwordPolicy =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;

    if (!passwordPolicy.test(newPassword)) {
      throw new AppError(
        'رمز جدید باید حداقل ۸ کاراکتر و شامل حروف بزرگ، حروف کوچک، عدد و کاراکتر ویژه باشد.',
        400,
        'PASSWORD_POLICY_VIOLATION'
      );
    }

    const result = await query(
      `
      select password_hash
      from public.admin_users
      where id = $1
        and is_active = true
      limit 1
      `,
      [adminUserId]
    );

    if (!result.rows[0]) {
      throw new AppError(
        'حساب کاربری پیدا نشد.',
        404,
        'ADMIN_NOT_FOUND'
      );
    }

    const currentPasswordValid = await bcrypt.compare(
      currentPassword,
      result.rows[0].password_hash
    );

    if (!currentPasswordValid) {
      throw new AppError(
        'رمز فعلی صحیح نیست.',
        401,
        'INVALID_CURRENT_PASSWORD'
      );
    }

    const samePassword = await bcrypt.compare(
      newPassword,
      result.rows[0].password_hash
    );

    if (samePassword) {
      throw new AppError(
        'رمز جدید باید با رمز فعلی متفاوت باشد.',
        400,
        'PASSWORD_MUST_BE_DIFFERENT'
      );
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);

    await query(
      `
      update public.admin_users
      set
        password_hash = $2,
        must_change_password = false,
        updated_at = now()
      where id = $1
      `,
      [adminUserId, passwordHash]
    );

    res.json({
      success: true,
      message: 'رمز عبور با موفقیت تغییر کرد.',
    });
  } catch (error) {
    next(error);
  }
}

export async function logout(req, res, next) {
  try {
    const token =
      req.cookies?.[env.session.adminCookieName];

    if (token) {
      await revokeAdminSession(token);
    }

    clearAdminCookie(res);

    res.json({
      success: true,
    });
  } catch (error) {
    next(error);
  }
}

export async function me(req, res, next) {
  try {
    const token =
      req.cookies?.[env.session.adminCookieName];

    if (!token) {
      throw new AppError(
        'احراز هویت انجام نشده است.',
        401,
        'ADMIN_UNAUTHENTICATED'
      );
    }

    const session = await verifyAdminSession(token);

    if (!session || !session.is_2fa_verified) {
      throw new AppError(
        'احراز هویت انجام نشده است.',
        401,
        'ADMIN_UNAUTHENTICATED'
      );
    }

    res.json({
      admin: {
        id: session.admin_user_id,
        email: session.email,
        displayName: session.display_name,
        role: session.role,
      },
    });
  } catch (error) {
    next(error);
  }
}
