import { AppError } from './errorHandler.js';
import { env } from '../config/env.js';
import { verifyAdminSession } from '../services/adminSession.service.js';

export async function requireUser(req, _res, next) {
  if (!req.session?.profileId) {
    next(new AppError('...', 401, 'UNAUTHENTICATED'));
    return;
  }

  next();
}

export async function requireAdmin(req, res, next) {
  try {
    const token = req.cookies?.[env.session.adminCookieName];

    if (!token) {
      next(
        new AppError(
          '...',
          401,
          'ADMIN_UNAUTHENTICATED'
        )
      );
      return;
    }

    const session = await verifyAdminSession(token);

    if (!session || !session.is_2fa_verified) {
      next(
        new AppError(
          '...',
          401,
          'ADMIN_UNAUTHENTICATED'
        )
      );
      return;
    }

    res.cookie(env.session.adminCookieName, token, {
      httpOnly: true,
      secure: env.isProduction,
      sameSite: 'lax',
      path: '/',
      maxAge: env.session.adminMaxAgeMs,
    });
    req.adminSession = {
      id: session.id,
      adminUserId: session.admin_user_id,
      is2faVerified: session.is_2fa_verified,
      email: session.email,
      displayName: session.display_name,
      role: session.role,
      mustChangePassword: session.must_change_password === true,
    };

    if (req.adminSession.mustChangePassword) {
      next(
        new AppError(
          'ابتدا باید رمز عبور خود را تغییر دهید.',
          403,
          'ADMIN_PASSWORD_CHANGE_REQUIRED'
        )
      );
      return;
    }

    next();
  } catch (error) {
    next(error);
  }
}

export async function requireAdminSession(req, res, next) {
  try {
    const token = req.cookies?.[env.session.adminCookieName];

    if (!token) {
      next(
        new AppError(
          'احراز هویت انجام نشده است.',
          401,
          'ADMIN_UNAUTHENTICATED'
        )
      );
      return;
    }

    const session = await verifyAdminSession(token);

    if (!session || !session.is_2fa_verified) {
      next(
        new AppError(
          'احراز هویت انجام نشده است.',
          401,
          'ADMIN_UNAUTHENTICATED'
        )
      );
      return;
    }

    res.cookie(env.session.adminCookieName, token, {
      httpOnly: true,
      secure: env.isProduction,
      sameSite: 'lax',
      path: '/',
      maxAge: env.session.adminMaxAgeMs,
    });
    req.adminSession = {
      id: session.id,
      adminUserId: session.admin_user_id,
      is2faVerified: session.is_2fa_verified,
      email: session.email,
      displayName: session.display_name,
      role: session.role,
      mustChangePassword: session.must_change_password === true,
    };

    next();
  } catch (error) {
    next(error);
  }
}

export async function requireAdminSetupSession(req, _res, next) {
  try {
    const token = req.cookies?.[env.session.adminCookieName];

    if (!token) {
      next(
        new AppError(
          'احراز هویت انجام نشده است.',
          401,
          'ADMIN_UNAUTHENTICATED'
        )
      );
      return;
    }

    const session = await verifyAdminSession(token);

    if (!session) {
      next(
        new AppError(
          'نشست احراز هویت معتبر نیست.',
          401,
          'ADMIN_UNAUTHENTICATED'
        )
      );
      return;
    }

    if (session.is_2fa_verified) {
      next(
        new AppError(
          'راه‌اندازی احراز هویت دومرحله‌ای برای این نشست مجاز نیست.',
          403,
          'ADMIN_2FA_SETUP_NOT_ALLOWED'
        )
      );
      return;
    }

    req.adminSession = {
      id: session.id,
      adminUserId: session.admin_user_id,
      is2faVerified: false,
      email: session.email,
      displayName: session.display_name,
      role: session.role,
      mustChangePassword: session.must_change_password === true,
    };

    next();
  } catch (error) {
    next(error);
  }
}

export function requireAdminRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!allowedRoles.includes(req.adminSession?.role)) {
      next(
        new AppError(
          'دسترسی به این بخش مجاز نیست.',
          403,
          'FORBIDDEN'
        )
      );
      return;
    }

    next();
  };
}
