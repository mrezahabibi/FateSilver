import { env } from '../config/env.js';

export class AppError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
  }
}

export function notFoundHandler(req, res, _next) {
  res.status(404).json({
    error: { code: 'NOT_FOUND', message: 'مسیر موردنظر یافت نشد.' },
  });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const code = err.code || 'INTERNAL_ERROR';

  // Never leak stack traces or internal details in production responses.
  const message = err.isOperational
    ? err.message
    : 'خطایی در سرور رخ داده است. لطفاً بعداً دوباره تلاش کنید.';

  if (!err.isOperational) {
     
    console.error('Unhandled error:', err);
  }

  const body = { error: { code, message } };
  if (!env.isProduction && !err.isOperational) {
    body.error.stack = err.stack;
  }

  res.status(statusCode).json(body);
}
