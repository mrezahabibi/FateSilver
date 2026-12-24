import bcrypt from 'bcryptjs';
import { randomInt } from 'crypto';

import { query } from '../../config/db.js';
import { env } from '../../config/env.js';
import { AppError } from '../../middleware/errorHandler.js';
import { hashToken, safeEqual } from '../../utils/auth.js';

import {
  createCaptcha,
  verifyCaptcha,
} from '../../services/captcha.service.js';

import {
  sendAdminLoginOtp,
  sendAdmin2FARecoveryOtp,
} from '../../services/adminSms.service.js';

import {
  createAdminSession,
  revokeAdminSession,
  revokeAllAdminSessions,
  verifyAdminSession,
  upgradeAdminSessionTo2FA,
} from '../../services/adminSession.service.js';

import {
  generateAdmin2FASecret,
  getAdmin2FASecret,
  saveAdmin2FASecret,
  verifyAdmin2FACode,
  enableAdmin2FA,
} from '../../services/admin2fa.service.js';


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


function normalizeMobile(value) {
  return String(value || '')
    .trim()
    .replace(/\s+/g, '');
}


function isValidIranianMobile(value) {
  return /^09\d{9}$/.test(normalizeMobile(value));
}


function generateOtpCode() {
  return String(randomInt(100000, 1000000));
}


function getAdminSessionToken(req) {
  return req.cookies?.[env.session.adminCookieName] || null;
}


async function getAdminBySession(session) {
  if (!session?.admin_user_id) {
    return null;
  }

  const result = await query(
    `
    select
      id,
      username,
      email,
      username as display_name,
      role,
      is_active,
      mobile,
      sms_otp_enabled,
      two_factor_enabled,
      two_factor_secret,
      must_change_password
    from public.admin_users
    where id = $1
    limit 1
    `,
    [session.admin_user_id]
  );

  return result.rows[0] || null;
}


async function consumeSmsOtp(mobile, code, purpose) {
  const normalizedMobile = normalizeMobile(mobile);

  const result = await query(
    `
    select
      id,
      code_hash,
      attempt_count,
      expires_at
    from public.otp_codes
    where mobile = $1
      and purpose = $2
      and consumed_at is null
      and expires_at > now()
      and attempt_count < 5
    order by created_at desc
    limit 1
    `,
    [normalizedMobile, purpose]
  );

  if (result.rows.length === 0) {
    return false;
  }

  const otp = result.rows[0];

  const valid = safeEqual(
    hashToken(String(code)),
    otp.code_hash
  );

  if (!valid) {
    await query(
      `
      update public.otp_codes
      set attempt_count = attempt_count + 1
      where id = $1
      `,
      [otp.id]
    );

    return false;
  }

  await query(
    `
    update public.otp_codes
    set consumed_at = now()
    where id = $1
    `,
    [otp.id]
  );

  return true;
}


/*
 * GET /admin/auth/captcha
 */
export async function getCaptcha(req, res, next) {
  try {
    res.json(createCaptcha());
  } catch (error) {
    next(error);
  }
}


/*
 * POST /admin/auth/login
 *
 * CAPTCHA
 *   -> username/password
 *   -> pre-MFA session
 */
export async function login(req, res, next) {
  try {
    const {
      identifier,
      password,
      captchaId,
      captchaCode,
    } = req.body || {};

    if (!identifier || !password) {
      throw new AppError(
        'نام کاربری و رمز عبور الزامی هستند.',
        400,
        'LOGIN_FIELDS_REQUIRED'
      );
    }

    if (!captchaId || !captchaCode) {
      throw new AppError(
        'تکمیل کپچا الزامی است.',
        400,
        'CAPTCHA_REQUIRED'
      );
    }

    const captchaResult = verifyCaptcha(
      captchaId,
      captchaCode
    );

    if (!captchaResult.valid) {
      throw new AppError(
        'کد کپچا صحیح نیست یا منقضی شده است.',
        400,
        'INVALID_CAPTCHA'
      );
    }

    const normalizedIdentifier = String(identifier)
      .trim();

    const result = await query(
      `
      select
        id,
        username,
        email,
        password_hash,
        role,
        is_active,
        mobile,
        sms_otp_enabled,
        two_factor_enabled,
        two_factor_secret,
        must_change_password
      from public.admin_users
      where username = $1
      limit 1
      `,
      [normalizedIdentifier]
    );

    if (result.rows.length === 0) {
      throw new AppError(
        'اطلاعات ورود صحیح نیست.',
        401,
        'INVALID_CREDENTIALS'
      );
    }

    const admin = result.rows[0];

    if (!admin.is_active) {
      throw new AppError(
        'این حساب کاربری غیرفعال است.',
        403,
        'ADMIN_INACTIVE'
      );
    }

    const passwordValid = await bcrypt.compare(
      password,
      admin.password_hash
    );

    if (!passwordValid) {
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

    await revokeAllAdminSessions(admin.id);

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

    const hasSmsMfa =
      admin.sms_otp_enabled === true &&
      isValidIranianMobile(admin.mobile);

    const hasTotpMfa =
      admin.two_factor_enabled === true &&
      Boolean(admin.two_factor_secret);

    const requires2FA =
      hasSmsMfa || hasTotpMfa;

    const requires2FASetup =
      !requires2FA;

    res.json({
      requires2FA,
      requires2FASetup,
      mustChangePassword:
        admin.must_change_password === true,

      mfaMethods: {
        sms: hasSmsMfa,
        totp: hasTotpMfa,
      },

      mobile: hasSmsMfa
        ? admin.mobile
        : null,

      admin: {
        id: admin.id,
        email: admin.email,
        displayName:
          admin.display_name ||
          admin.username,
        role: admin.role,
      },
    });
  } catch (error) {
    next(error);
  }
}


/*
 * POST /admin/auth/send-sms-otp
 */
export async function sendSmsOtp(req, res, next) {
  try {
    const token = getAdminSessionToken(req);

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
        'نشست پیش از احراز هویت معتبر نیست.',
        401,
        'ADMIN_UNAUTHENTICATED'
      );
    }

    const admin = await getAdminBySession(session);

    if (!admin || !admin.is_active) {
      throw new AppError(
        'حساب کاربری پیدا نشد.',
        404,
        'ADMIN_NOT_FOUND'
      );
    }

    if (
      admin.sms_otp_enabled !== true ||
      !isValidIranianMobile(admin.mobile)
    ) {
      throw new AppError(
        'احراز هویت پیامکی برای این حساب فعال نیست.',
        400,
        'ADMIN_SMS_MFA_NOT_ENABLED'
      );
    }

    const code = generateOtpCode();
    const codeHash = hashToken(code);

    await query(
      `
      update public.otp_codes
      set consumed_at = now()
      where mobile = $1
        and purpose = 'admin_login_sms'
        and consumed_at is null
      `,
      [normalizeMobile(admin.mobile)]
    );

    await query(
      `
      insert into public.otp_codes (
        mobile,
        purpose,
        code_hash,
        attempt_count,
        expires_at
      )
      values ($1, $2, $3, 0, $4)
      `,
      [
        normalizeMobile(admin.mobile),
        'admin_login_sms',
        codeHash,
        new Date(Date.now() + 5 * 60 * 1000),
      ]
    );

    await sendAdminLoginOtp({
      mobile: normalizeMobile(admin.mobile),
      code,
    });

    res.json({
      success: true,
      message: 'کد تایید به شماره موبایل ارسال شد.',
      expiresIn: 300,
      mobile: normalizeMobile(admin.mobile),
    });
  } catch (error) {
    next(error);
  }
}


/*
 * POST /admin/auth/verify-mfa
 *
 * method = sms | totp
 */
export async function verifyMfa(req, res, next) {
  try {
    const token = getAdminSessionToken(req);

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
        'نشست پیش از احراز هویت معتبر نیست.',
        401,
        'ADMIN_UNAUTHENTICATED'
      );
    }

    const admin = await getAdminBySession(session);

    if (!admin || !admin.is_active) {
      throw new AppError(
        'حساب کاربری پیدا نشد.',
        404,
        'ADMIN_NOT_FOUND'
      );
    }

    const {
      method,
      code,
    } = req.body || {};

    if (!code) {
      throw new AppError(
        'کد احراز هویت الزامی است.',
        400,
        'MFA_CODE_REQUIRED'
      );
    }

    let valid = false;

    if (method === 'sms') {
      if (
        admin.sms_otp_enabled !== true ||
        !isValidIranianMobile(admin.mobile)
      ) {
        throw new AppError(
          'احراز هویت پیامکی برای این حساب فعال نیست.',
          400,
          'ADMIN_SMS_MFA_NOT_ENABLED'
        );
      }

      if (!/^\d{6}$/.test(String(code))) {
        throw new AppError(
          'کد پیامکی باید ۶ رقم باشد.',
          400,
          'INVALID_OTP'
        );
      }

      valid = await consumeSmsOtp(
        admin.mobile,
        code,
        'admin_login_sms'
      );
    } else if (method === 'totp') {
      if (
        admin.two_factor_enabled !== true ||
        !admin.two_factor_secret
      ) {
        throw new AppError(
          'احراز هویت Authenticator برای این حساب فعال نیست.',
          400,
          'ADMIN_TOTP_NOT_ENABLED'
        );
      }

      const secret = await getAdmin2FASecret(admin.id);
      valid = verifyAdmin2FACode(secret, code);
    } else {
      throw new AppError(
        'روش احراز هویت معتبر نیست.',
        400,
        'INVALID_MFA_METHOD'
      );
    }

    if (!valid) {
      throw new AppError(
        'کد احراز هویت صحیح نیست یا منقضی شده است.',
        401,
        'INVALID_MFA_CODE'
      );
    }

    const upgradedSession = await upgradeAdminSessionTo2FA(token);
    if (!upgradedSession) {
      throw new AppError(
        'نشست احراز هویت منقضی شده است. لطفاً دوباره وارد شوید.',
        401,
        'ADMIN_UNAUTHENTICATED'
      );
    }

    setAdminCookie(res, token, env.session.adminMaxAgeMs);

    await query(
      `
      update public.admin_users
      set last_login_at = now()
      where id = $1
      `,
      [admin.id]
    );

    res.json({
      success: true,
      verified: true,
      mustChangePassword:
        admin.must_change_password === true,
    });
  } catch (error) {
    next(error);
  }
}


/*
 * Lost Authenticator / SMS recovery
 */
export async function send2FARecoveryOtp(req, res, next) {
  try {
    const token = getAdminSessionToken(req);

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

    const admin = await getAdminBySession(session);

    if (!admin || !admin.is_active) {
      throw new AppError(
        'حساب کاربری پیدا نشد.',
        404,
        'ADMIN_NOT_FOUND'
      );
    }

    if (
      admin.sms_otp_enabled !== true ||
      !isValidIranianMobile(admin.mobile)
    ) {
      throw new AppError(
        'بازیابی پیامکی برای این حساب فعال نیست.',
        400,
        'ADMIN_SMS_MFA_NOT_ENABLED'
      );
    }

    const code = generateOtpCode();
    const codeHash = hashToken(code);

    await query(
      `
      update public.otp_codes
      set consumed_at = now()
      where mobile = $1
        and purpose = 'admin_2fa_recovery'
        and consumed_at is null
      `,
      [normalizeMobile(admin.mobile)]
    );

    await query(
      `
      insert into public.otp_codes (
        mobile,
        purpose,
        code_hash,
        attempt_count,
        expires_at
      )
      values ($1, $2, $3, 0, $4)
      `,
      [
        normalizeMobile(admin.mobile),
        'admin_2fa_recovery',
        codeHash,
        new Date(Date.now() + 5 * 60 * 1000),
      ]
    );

    await sendAdmin2FARecoveryOtp({
      mobile: normalizeMobile(admin.mobile),
      code,
    });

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
    const token = getAdminSessionToken(req);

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

    const admin = await getAdminBySession(session);

    if (!admin || !admin.is_active) {
      throw new AppError(
        'حساب کاربری پیدا نشد.',
        404,
        'ADMIN_NOT_FOUND'
      );
    }

    if (!admin.two_factor_enabled) {
      throw new AppError(
        'احراز هویت Authenticator این حساب فعال نیست.',
        400,
        'ADMIN_2FA_NOT_ENABLED'
      );
    }

    const { code } = req.body || {};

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
        attempt_count
      from public.otp_codes
      where mobile = $1
        and purpose = 'admin_2fa_recovery'
        and consumed_at is null
        and expires_at > now()
        and attempt_count < 5
      order by created_at desc
      limit 1
      `,
      [normalizeMobile(admin.mobile)]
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
        set attempt_count = attempt_count + 1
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
    await revokeAllAdminSessions(admin.id);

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


/*
 * Initial Authenticator setup
 */
export async function setup2FA(req, res, next) {
  try {
    const adminUserId =
      req.adminSession?.adminUserId ||
      req.adminSession?.admin_user_id;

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
        'احراز هویت Authenticator این حساب قبلاً فعال شده است.',
        400,
        'ADMIN_2FA_ALREADY_ENABLED'
      );
    }

    const existingSecret =
      await getAdmin2FASecret(adminUserId);

    if (existingSecret) {
      const { authenticator } =
        await import('otplib');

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

    const {
      secret,
      otpauthUrl,
    } = generateAdmin2FASecret(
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


/*
 * Legacy TOTP verification / initial setup
 */
export async function verify2FA(req, res, next) {
  try {
    const token = getAdminSessionToken(req);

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

    const { code } = req.body || {};

    const secret = await getAdmin2FASecret(
      session.admin_user_id
    );

    if (!secret) {
      throw new AppError(
        'احراز هویت Authenticator برای این حساب تنظیم نشده است.',
        400,
        'ADMIN_2FA_NOT_CONFIGURED'
      );
    }

    const valid = verifyAdmin2FACode(
      secret,
      code
    );

    if (!valid) {
      throw new AppError(
        'کد Authenticator صحیح نیست.',
        401,
        'INVALID_2FA_CODE'
      );
    }

    await enableAdmin2FA(
      session.admin_user_id
    );

    const upgradedSession = await upgradeAdminSessionTo2FA(token);
    if (!upgradedSession) {
      throw new AppError(
        'نشست احراز هویت منقضی شده است. لطفاً دوباره وارد شوید.',
        401,
        'ADMIN_UNAUTHENTICATED'
      );
    }

    setAdminCookie(res, token, env.session.adminMaxAgeMs);

    await query(
      `
      update public.admin_users
      set last_login_at = now()
      where id = $1
      `,
      [session.admin_user_id]
    );

    res.json({
      success: true,
      verified: true,
    });
  } catch (error) {
    next(error);
  }
}


/*
 * Change password AFTER successful MFA
 */
export async function changePassword(req, res, next) {
  try {
    const adminUserId =
      req.adminSession?.adminUserId ||
      req.adminSession?.admin_user_id;

    if (!adminUserId) {
      throw new AppError(
        'احراز هویت انجام نشده است.',
        401,
        'ADMIN_UNAUTHENTICATED'
      );
    }

    const {
      currentPassword,
      newPassword,
    } = req.body || {};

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

    const currentPasswordValid =
      await bcrypt.compare(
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

    const samePassword =
      await bcrypt.compare(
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

    const passwordHash =
      await bcrypt.hash(newPassword, 12);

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


/*
 * Logout
 */
export async function logout(req, res, next) {
  try {
    const token = getAdminSessionToken(req);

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


/*
 * Current authenticated admin
 */
export async function me(req, res, next) {
  try {
    const token = getAdminSessionToken(req);

    if (!token) {
      throw new AppError(
        'احراز هویت انجام نشده است.',
        401,
        'ADMIN_UNAUTHENTICATED'
      );
    }

    const session =
      await verifyAdminSession(token);

    if (
      !session ||
      !session.is_2fa_verified
    ) {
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
