import bcrypt from 'bcryptjs';

import { query, withTransaction } from '../../config/db.js';
import { AppError } from '../../middleware/errorHandler.js';
import {
  hashSecurityAnswer,
  normalizeSecurityAnswer,
} from '../../services/securityQuestion.service.js';

const VALID_QUESTION_KEYS = new Set([
  'favorite_instrument',
  'pet_name',
  'mom_date_of_birth',
]);

const VALID_ROLES = new Set([
  'admin',
  'administrator',
]);

const passwordPolicy =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;

function getActorId(req) {
  return req.adminSession?.admin_user_id || null;
}

function requireAdministrator(req) {
  if (req.adminSession?.role !== 'administrator') {
    throw new AppError(
      'فقط Administrator می‌تواند مدیران را مدیریت کند.',
      403,
      'ADMINISTRATOR_REQUIRED'
    );
  }
}

function normalizeMobile(value) {
  const raw = String(value ?? '')
    .trim()
    .replace(/[\s()-]/g, '');

  if (!raw) return '';

  if (raw.startsWith('+98')) {
    return `0${raw.slice(3)}`;
  }

  if (raw.startsWith('98') && raw.length === 12) {
    return `0${raw.slice(2)}`;
  }

  if (raw.startsWith('9') && raw.length === 10) {
    return `0${raw}`;
  }

  return raw;
}

function isValidMobile(value) {
  return /^09\d{9}$/.test(value);
}

function parseBoolean(value, defaultValue = false) {
  if (value === undefined || value === null) {
    return defaultValue;
  }

  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();

    if (['true', '1', 'yes'].includes(normalized)) {
      return true;
    }

    if (['false', '0', 'no', ''].includes(normalized)) {
      return false;
    }
  }

  return Boolean(value);
}

function normalizeRole(value, fallback = 'admin') {
  const role = String(value ?? fallback).trim().toLowerCase();

  if (!VALID_ROLES.has(role)) {
    throw new AppError(
      'سطح دسترسی انتخاب‌شده معتبر نیست.',
      400,
      'INVALID_ADMIN_ROLE'
    );
  }

  return role;
}

function mapAdmin(row) {
  return {
    id: row.id,
    username: row.username,
    email: row.email,
    role: row.role,
    is_active: row.is_active,
    mobile: row.mobile ?? null,
    sms_otp_enabled: row.sms_otp_enabled === true,
    two_factor_enabled: row.two_factor_enabled === true,
    must_change_password: row.must_change_password === true,
    created_at: row.created_at,
    updated_at: row.updated_at ?? null,
    last_login_at: row.last_login_at ?? null,
  };
}

export async function listAdminMembers(req, res, next) {
  try {
    const result = await query(`
      SELECT
        id,
        username,
        email,
        role,
        is_active,
        mobile,
        sms_otp_enabled,
        two_factor_enabled,
        must_change_password,
        created_at,
        updated_at,
        last_login_at
      FROM public.admin_users
      ORDER BY
        CASE WHEN role = 'administrator' THEN 0 ELSE 1 END,
        created_at ASC
    `);

    res.json({
      admins: result.rows.map(mapAdmin),
    });
  } catch (error) {
    next(error);
  }
}

export async function createAdminMember(req, res, next) {
  try {
    requireAdministrator(req);

    const {
      username,
      email,
      temporaryPassword,
      questionKey,
      securityAnswer,
      mobile,
      smsOtpEnabled,
    } = req.body;

    const normalizedUsername = String(username || '').trim();
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const normalizedMobile = normalizeMobile(mobile);
    const normalizedSmsOtpEnabled = parseBoolean(
      smsOtpEnabled,
      false
    );

    if (!/^\d{10}$/.test(normalizedUsername)) {
      throw new AppError(
        'کد ملی باید دقیقاً ۱۰ رقم باشد.',
        400,
        'INVALID_ADMIN_USERNAME'
      );
    }

    if (!normalizedEmail) {
      throw new AppError(
        'ایمیل الزامی است.',
        400,
        'ADMIN_EMAIL_REQUIRED'
      );
    }

    if (
      typeof temporaryPassword !== 'string' ||
      !passwordPolicy.test(temporaryPassword)
    ) {
      throw new AppError(
        'رمز موقت باید حداقل ۸ کاراکتر و شامل حروف کوچک، حروف بزرگ، عدد و کاراکتر ویژه باشد.',
        400,
        'INVALID_ADMIN_PASSWORD'
      );
    }

    if (!VALID_QUESTION_KEYS.has(questionKey)) {
      throw new AppError(
        'سؤال امنیتی انتخاب‌شده معتبر نیست.',
        400,
        'INVALID_SECURITY_QUESTION'
      );
    }

    if (normalizedMobile && !isValidMobile(normalizedMobile)) {
      throw new AppError(
        'شماره موبایل معتبر نیست.',
        400,
        'INVALID_ADMIN_MOBILE'
      );
    }

    if (normalizedSmsOtpEnabled && !isValidMobile(normalizedMobile)) {
      throw new AppError(
        'برای فعال‌سازی SMS OTP باید شماره موبایل معتبر ثبت شود.',
        400,
        'ADMIN_SMS_MOBILE_REQUIRED'
      );
    }

    const normalizedSecurityAnswer = normalizeSecurityAnswer(
      securityAnswer,
      questionKey
    );

    if (questionKey === 'mom_date_of_birth') {
      if (!/^\d{4}\/\d{2}\/\d{2}$/.test(normalizedSecurityAnswer)) {
        throw new AppError(
          'تاریخ تولد مادر باید به صورت سال/ماه/روز وارد شود؛ مثال: 1368/05/30',
          400,
          'INVALID_SECURITY_ANSWER'
        );
      }
    } else {
      if (!/^[\p{L}]{3,}$/u.test(normalizedSecurityAnswer)) {
        throw new AppError(
          'پاسخ این سؤال باید فقط شامل حروف و حداقل ۳ حرف باشد.',
          400,
          'INVALID_SECURITY_ANSWER'
        );
      }
    }

    const passwordHash = await bcrypt.hash(
      temporaryPassword,
      12
    );

    const answerHash = await hashSecurityAnswer(
      normalizedSecurityAnswer,
      questionKey
    );

    const admin = await withTransaction(async (client) => {
      const existing = await client.query(
        `
          SELECT id, username, email
          FROM public.admin_users
          WHERE username = $1
             OR LOWER(email) = $2
          LIMIT 1
        `,
        [normalizedUsername, normalizedEmail]
      );

      if (existing.rows.length > 0) {
        const duplicate = existing.rows[0];

        if (duplicate.username === normalizedUsername) {
          throw new AppError(
            'این کد ملی قبلاً برای یک ادمین ثبت شده است.',
            409,
            'ADMIN_USERNAME_EXISTS'
          );
        }

        throw new AppError(
          'این ایمیل قبلاً برای یک ادمین ثبت شده است.',
          409,
          'ADMIN_EMAIL_EXISTS'
        );
      }

      const insertResult = await client.query(
        `
          INSERT INTO public.admin_users (
            username,
            email,
            password_hash,
            role,
            is_active,
            mobile,
            sms_otp_enabled,
            two_factor_enabled,
            recovery_codes_hashes,
            must_change_password
          )
          VALUES (
            $1,
            $2,
            $3,
            'admin',
            true,
            $4,
            $5,
            false,
            '[]'::jsonb,
            true
          )
          RETURNING
            id,
            username,
            email,
            role,
            is_active,
            mobile,
            sms_otp_enabled,
            two_factor_enabled,
            must_change_password,
            created_at,
            updated_at,
            last_login_at
        `,
        [
          normalizedUsername,
          normalizedEmail,
          passwordHash,
          normalizedMobile || null,
          normalizedSmsOtpEnabled,
        ]
      );

      const createdAdmin = insertResult.rows[0];

      await client.query(
        `
          INSERT INTO public.admin_security_questions (
            admin_user_id,
            question_key,
            answer_hash
          )
          VALUES ($1, $2, $3)
        `,
        [
          createdAdmin.id,
          questionKey,
          answerHash,
        ]
      );

      return createdAdmin;
    });

    res.status(201).json({
      success: true,
      admin: mapAdmin(admin),
    });
  } catch (error) {
    next(error);
  }
}

export async function updateAdminMember(req, res, next) {
  try {
    requireAdministrator(req);

    const id = String(req.params.id || '').trim();

    if (!id) {
      throw new AppError(
        'شناسه مدیر نامعتبر است.',
        400,
        'INVALID_ADMIN_ID'
      );
    }

    const currentResult = await query(
      `
        SELECT
          id,
          username,
          email,
          role,
          is_active,
          mobile,
          sms_otp_enabled,
          two_factor_enabled
        FROM public.admin_users
        WHERE id = $1
        LIMIT 1
      `,
      [id]
    );

    const current = currentResult.rows[0];

    if (!current) {
      throw new AppError(
        'مدیر موردنظر پیدا نشد.',
        404,
        'ADMIN_NOT_FOUND'
      );
    }

    const actorId = getActorId(req);
    const isSelf = actorId === current.id;
    const isAdministrator = current.role === 'administrator';

    const body = req.body ?? {};

    let nextMobile = current.mobile;
    let nextSmsOtpEnabled = current.sms_otp_enabled === true;
    let nextTwoFactorEnabled =
      current.two_factor_enabled === true;
    let nextIsActive = current.is_active === true;
    let nextRole = current.role;

    if ('mobile' in body) {
      const normalizedMobile = normalizeMobile(body.mobile);

      if (
        normalizedMobile &&
        !isValidMobile(normalizedMobile)
      ) {
        throw new AppError(
          'شماره موبایل معتبر نیست.',
          400,
          'INVALID_ADMIN_MOBILE'
        );
      }

      nextMobile = normalizedMobile || null;
    }

    if ('smsOtpEnabled' in body) {
      nextSmsOtpEnabled = parseBoolean(
        body.smsOtpEnabled,
        false
      );
    }

    if ('twoFactorEnabled' in body) {
      nextTwoFactorEnabled = parseBoolean(
        body.twoFactorEnabled,
        false
      );
    }

    if ('isActive' in body) {
      nextIsActive = parseBoolean(
        body.isActive,
        true
      );
    }

    if ('role' in body) {
      nextRole = normalizeRole(
        body.role,
        current.role
      );
    }

    if (
      nextSmsOtpEnabled &&
      !isValidMobile(nextMobile)
    ) {
      throw new AppError(
        'برای فعال‌سازی SMS OTP باید شماره موبایل معتبر ثبت شود.',
        400,
        'ADMIN_SMS_MOBILE_REQUIRED'
      );
    }

    if (isSelf) {
      if (
        'isActive' in body &&
        nextIsActive !== current.is_active
      ) {
        throw new AppError(
          'Administrator نمی‌تواند حساب خودش را غیرفعال کند.',
          403,
          'SELF_DEACTIVATION_NOT_ALLOWED'
        );
      }

      if (
        'role' in body &&
        nextRole !== current.role
      ) {
        throw new AppError(
          'Administrator نمی‌تواند سطح دسترسی خودش را تغییر دهد.',
          403,
          'SELF_ROLE_CHANGE_NOT_ALLOWED'
        );
      }
    }

    if (
      isAdministrator &&
      !isSelf &&
      (
        ('role' in body && nextRole !== current.role) ||
        ('isActive' in body && nextIsActive !== current.is_active)
      )
    ) {
      throw new AppError(
        'سطح دسترسی یا وضعیت Administrator قابل تغییر نیست.',
        403,
        'ADMINISTRATOR_PROTECTED'
      );
    }

    if (
      nextIsActive &&
      !nextSmsOtpEnabled &&
      !nextTwoFactorEnabled
    ) {
      throw new AppError(
        'برای یک مدیر فعال باید حداقل یک روش احراز هویت فعال باشد.',
        400,
        'ADMIN_MFA_REQUIRED'
      );
    }

    const updated = await withTransaction(async (client) => {
      const result = await client.query(
        `
          UPDATE public.admin_users
          SET
            role = $2,
            is_active = $3,
            mobile = $4,
            sms_otp_enabled = $5,
            two_factor_enabled = $6,
            two_factor_secret =
              CASE
                WHEN $6 = true THEN two_factor_secret
                ELSE NULL
              END,
            recovery_codes_hashes =
              CASE
                WHEN $6 = true THEN recovery_codes_hashes
                ELSE '[]'::jsonb
              END,
            updated_at = now()
          WHERE id = $1
          RETURNING
            id,
            username,
            email,
            role,
            is_active,
            mobile,
            sms_otp_enabled,
            two_factor_enabled,
            must_change_password,
            created_at,
            updated_at,
            last_login_at
        `,
        [
          id,
          nextRole,
          nextIsActive,
          nextMobile,
          nextSmsOtpEnabled,
          nextTwoFactorEnabled,
        ]
      );

      if (!nextIsActive) {
        await client.query(
          `
            UPDATE public.admin_sessions
            SET revoked_at = now()
            WHERE admin_user_id = $1
              AND revoked_at IS NULL
          `,
          [id]
        );
      }

      return result.rows[0];
    });

    res.json({
      success: true,
      admin: mapAdmin(updated),
    });
  } catch (error) {
    next(error);
  }
}

export async function resetAdminPassword(req, res, next) {
  try {
    requireAdministrator(req);

    const id = String(req.params.id || '').trim();

    const actorId = getActorId(req);

    if (actorId === id) {
      throw new AppError(
        'برای تغییر رمز خودتان از بخش تغییر رمز عبور استفاده کنید.',
        400,
        'SELF_PASSWORD_RESET_NOT_ALLOWED'
      );
    }

    const { temporaryPassword, mustChangePassword } =
      req.body ?? {};

    if (
      typeof temporaryPassword !== 'string' ||
      !passwordPolicy.test(temporaryPassword)
    ) {
      throw new AppError(
        'رمز جدید باید حداقل ۸ کاراکتر و شامل حروف کوچک، حروف بزرگ، عدد و کاراکتر ویژه باشد.',
        400,
        'INVALID_ADMIN_PASSWORD'
      );
    }

    const targetResult = await query(
      `
        SELECT id
        FROM public.admin_users
        WHERE id = $1
        LIMIT 1
      `,
      [id]
    );

    if (!targetResult.rows[0]) {
      throw new AppError(
        'مدیر موردنظر پیدا نشد.',
        404,
        'ADMIN_NOT_FOUND'
      );
    }

    const passwordHash = await bcrypt.hash(
      temporaryPassword,
      12
    );

    await withTransaction(async (client) => {
      await client.query(
        `
          UPDATE public.admin_users
          SET
            password_hash = $2,
            must_change_password = $3,
            updated_at = now()
          WHERE id = $1
        `,
        [
          id,
          passwordHash,
          parseBoolean(
            mustChangePassword,
            true
          ),
        ]
      );

      await client.query(
        `
          UPDATE public.admin_sessions
          SET revoked_at = now()
          WHERE admin_user_id = $1
            AND revoked_at IS NULL
        `,
        [id]
      );
    });

    res.json({
      success: true,
      message: 'رمز عبور مدیر با موفقیت بازنشانی شد.',
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteAdminMember(req, res, next) {
  try {
    requireAdministrator(req);

    const id = String(req.params.id || '').trim();
    const actorId = getActorId(req);

    if (actorId === id) {
      throw new AppError(
        'Administrator نمی‌تواند خودش را حذف کند.',
        403,
        'SELF_DELETE_NOT_ALLOWED'
      );
    }

    const targetResult = await query(
      `
        SELECT
          id,
          role
        FROM public.admin_users
        WHERE id = $1
        LIMIT 1
      `,
      [id]
    );

    const target = targetResult.rows[0];

    if (!target) {
      throw new AppError(
        'مدیر موردنظر پیدا نشد.',
        404,
        'ADMIN_NOT_FOUND'
      );
    }

    if (target.role === 'administrator') {
      throw new AppError(
        'Administrator قابل حذف نیست.',
        403,
        'ADMINISTRATOR_PROTECTED'
      );
    }

    await query(
      `
        DELETE FROM public.admin_users
        WHERE id = $1
      `,
      [id]
    );

    res.json({
      success: true,
      id,
    });
  } catch (error) {
    next(error);
  }
}
