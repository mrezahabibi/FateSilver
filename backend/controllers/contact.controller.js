import { query, withTransaction } from "../config/db.js";
import { env } from "../config/env.js";
import { AppError } from "../middleware/errorHandler.js";
import { safeEqual, hashToken } from "../utils/auth.js";
import {
  sendConsultationOtp,
  consultationOtpConfig,
} from "../services/consultationOtp.service.js";
import { sendAdminConsultationSms } from "../services/adminSms.service.js";

async function validateProduct(productId) {
  if (!productId) {
    return;
  }

  const result = await query(
    `
      SELECT id
      FROM products
      WHERE id = $1
        AND is_active = true
      LIMIT 1
    `,
    [productId]
  );

  if (result.rows.length === 0) {
    throw new AppError(
      "محصول انتخاب‌شده معتبر نیست.",
      400,
      "INVALID_PRODUCT"
    );
  }
}

function normalizeConsultationData(body) {
  return {
    name: body.name.trim(),
    mobile: body.mobile.trim(),
    email: body.email?.trim() || null,
    subject: body.subject?.trim() || null,
    message: body.message.trim(),
    productId: body.productId || null,
  };
}

export async function sendConsultationOtpRequest(req, res, next) {
  try {
    const data = normalizeConsultationData(req.body);

    await validateProduct(data.productId);

    if (!env.smsIr.isConfigured) {
      throw new AppError(
        "سرویس ارسال پیامک در حال حاضر در دسترس نیست.",
        503,
        "SMS_UNAVAILABLE"
      );
    }

    const smsResult = await sendConsultationOtp(data.mobile);

    await query(
      `
        UPDATE public.otp_codes
        SET consumed_at = now()
        WHERE mobile = $1
          AND purpose = 'consultation'
          AND consumed_at IS NULL
      `,
      [data.mobile]
    );

    await query(
      `
        INSERT INTO public.otp_codes (
          mobile,
          purpose,
          code_hash,
          expires_at,
          attempts,
          max_attempts
        )
        VALUES ($1, 'consultation', $2, $3, 0, $4)
      `,
      [
        data.mobile,
        smsResult.codeHash,
        smsResult.expiresAt,
        consultationOtpConfig.maxAttempts,
      ]
    );

    res.json({
      success: true,
      message: "کد تأیید به شماره موبایل شما ارسال شد.",
    });
  } catch (error) {
    next(error);
  }
}

export async function verifyConsultation(req, res, next) {
  try {
    const data = normalizeConsultationData(req.body);
    const { code } = req.body;

    await validateProduct(data.productId);

    const result = await withTransaction(async (client) => {
      const otpResult = await client.query(
        `
          SELECT
            id,
            code_hash,
            expires_at,
            attempts,
            max_attempts
          FROM public.otp_codes
          WHERE mobile = $1
            AND purpose = 'consultation'
            AND consumed_at IS NULL
            AND expires_at > now()
            AND attempts < max_attempts
          ORDER BY created_at DESC
          LIMIT 1
          FOR UPDATE
        `,
        [data.mobile]
      );

      if (otpResult.rows.length === 0) {
        throw new AppError(
          "کد تأیید معتبر نیست یا منقضی شده است.",
          400,
          "INVALID_OTP"
        );
      }

      const otp = otpResult.rows[0];

      const valid = safeEqual(
        hashToken(code),
        otp.code_hash
      );

      if (!valid) {
        await client.query(
          `
            UPDATE public.otp_codes
            SET attempts = attempts + 1
            WHERE id = $1
          `,
          [otp.id]
        );

        throw new AppError(
          "کد تأیید اشتباه است.",
          400,
          "INVALID_OTP"
        );
      }

      await client.query(
        `
          UPDATE public.otp_codes
          SET consumed_at = now()
          WHERE id = $1
        `,
        [otp.id]
      );

      const customerResult = await client.query(
        `
          INSERT INTO public.customers (
            name,
            mobile,
            email
          )
          VALUES ($1, $2, $3)
          ON CONFLICT (mobile)
          DO UPDATE SET
            name = EXCLUDED.name,
            email = COALESCE(EXCLUDED.email, public.customers.email),
            updated_at = now()
          RETURNING
            id,
            name,
            mobile,
            email
        `,
        [
          data.name,
          data.mobile,
          data.email,
        ]
      );

      const customer = customerResult.rows[0];

      const requestResult = await client.query(
        `
          INSERT INTO public.contact_requests (
            customer_id,
            name,
            mobile,
            email,
            subject,
            message,
            product_id
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7)
          RETURNING
            id,
            customer_id,
            name,
            mobile,
            email,
            subject,
            message,
            product_id,
            status,
            created_at,
            updated_at
        `,
        [
          customer.id,
          data.name,
          data.mobile,
          data.email,
          data.subject,
          data.message,
          data.productId,
        ]
      );

      return {
        customer,
        request: requestResult.rows[0],
      };
    });

    let adminSmsSent = true;

    try {
      await sendAdminConsultationSms({
        name: data.name,
        mobile: data.mobile,
      });
    } catch (smsError) {
      adminSmsSent = false;

      console.error(
        "[SMS] Admin consultation notification failed:",
        smsError
      );
    }

    res.status(201).json({
      success: true,
      verified: true,
      message: "درخواست مشاوره شما با موفقیت ثبت شد.",
      item: result.request,
      notificationSent: adminSmsSent,
    });
  } catch (error) {
    next(error);
  }
}
