import bcrypt from 'bcryptjs';

import { query, withTransaction } from '../config/db.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  hashSecurityAnswer,
  normalizeSecurityAnswer,
} from '../services/securityQuestion.service.js';

const VALID_QUESTION_KEYS = new Set([
  'favorite_instrument',
  'pet_name',
  'mom_date_of_birth',
]);

export async function listAdminMembers(req, res, next) {
  try {
    const result = await query(`
      SELECT
        id,
        username,
        email,
        role,
        is_active,
        two_factor_enabled,
        must_change_password,
        created_at,
        updated_at,
        last_login_at
      FROM public.admin_users
      ORDER BY created_at ASC
    `);

    res.json({
      admins: result.rows,
    });
  } catch (error) {
    next(error);
  }
}

export async function createAdminMember(req, res, next) {
  try {
    const {
      username,
      email,
      temporaryPassword,
      questionKey,
      securityAnswer,
    } = req.body;

    const normalizedUsername = String(username || '').trim();
    const normalizedEmail = String(email || '').trim().toLowerCase();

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
      !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/.test(
        temporaryPassword
      )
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

    const passwordHash = await bcrypt.hash(temporaryPassword, 12);

    const answerHash = await hashSecurityAnswer(
      normalizedSecurityAnswer,
      questionKey
    );

    const admin = await withTransaction(async (client) => {
      const existing = await client.query(
        `
          SELECT id, username, email
          FROM public.admin_users
          WHERE username = $1 OR LOWER(email) = $2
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
            two_factor_enabled,
            must_change_password,
            created_at
        `,
        [
          normalizedUsername,
          normalizedEmail,
          passwordHash,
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
      admin,
    });
  } catch (error) {
    next(error);
  }
}
