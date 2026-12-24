import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

/**
 * General-purpose API rate limiter. Applied globally as a baseline.
 */
export const generalLimiter = rateLimit({
  windowMs: env.rateLimit.windowMs,
  limit: env.rateLimit.maxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.path === '/api/news' || req.path.startsWith('/api/news/'),
  message: { error: { code: 'RATE_LIMITED', message: 'تعداد درخواست‌ها بیش از حد مجاز است. لطفاً کمی صبر کنید.' } },
});

/**
 * Stricter limiter for authentication endpoints (login/register) to slow
 * down credential stuffing and brute-force attempts.
 */
export const authLimiter = rateLimit({
  windowMs: env.rateLimit.windowMs,
  limit: env.rateLimit.authMaxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false,
  message: { error: { code: 'RATE_LIMITED', message: 'تعداد تلاش‌ها بیش از حد مجاز است. لطفاً بعداً دوباره تلاش کنید.' } },
});

/**
 * Very strict limiter for OTP send endpoints — SMS costs money and is a
 * common abuse/DoS vector against a phone number.
 */
export const otpLimiter = rateLimit({
  windowMs: env.rateLimit.windowMs,
  limit: env.rateLimit.otpMaxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: 'RATE_LIMITED', message: 'تعداد درخواست کد یکبار مصرف بیش از حد مجاز است.' } },
});
