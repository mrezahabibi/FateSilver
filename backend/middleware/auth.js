import { AppError } from './errorHandler.js';

/**
 * NOTE: This is the Phase-1 scaffold only. The real implementation
 * (Phase 4) will:
 *   - read the HttpOnly session cookie (env.session.cookieName)
 *   - hash it and look it up in `sessions` (not raw token in DB)
 *   - reject if expired/revoked, and refresh sliding expiry
 *   - attach req.user = { id, email, ... } from `profiles`
 *
 * Never trust any client-supplied header/body field for identity.
 * Identity is derived exclusively from the verified server-side session.
 */
export async function requireUser(req, _res, next) {
  if (!req.session?.profileId) {
    next(new AppError('برای دسترسی به این بخش باید وارد حساب کاربری خود شوید.', 401, 'UNAUTHENTICATED'));
    return;
  }
  next();
}

/**
 * Admin auth is two-stage: password auth grants a "pre-2FA" session that
 * cannot access any admin resource; only a session with is_2fa_verified
 * = true (Phase 4) is treated as authenticated here. This guard enforces
 * that distinction at the middleware layer so no individual controller
 * can accidentally skip it.
 */
export async function requireAdmin(req, _res, next) {
  if (!req.adminSession?.adminUserId || !req.adminSession?.is2faVerified) {
    next(new AppError('دسترسی مدیریتی نیازمند ورود کامل (شامل تایید دو مرحله‌ای) است.', 401, 'ADMIN_UNAUTHENTICATED'));
    return;
  }
  next();
}

export function requireAdminRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!allowedRoles.includes(req.adminSession?.role)) {
      next(new AppError('دسترسی شما برای انجام این عملیات کافی نیست.', 403, 'FORBIDDEN'));
      return;
    }
    next();
  };
}
