import { Router } from 'express';
import { authLimiter, otpLimiter } from '../../middleware/rateLimiter.js';

import {
  requireAdmin,
  requireAdminSession,
  requireAdminSetupSession,
} from '../../middleware/auth.js';

import {
  getCaptcha,
  login,
  sendSmsOtp,
  verifyMfa,
  send2FARecoveryOtp,
  verify2FARecoveryOtp,
  setup2FA,
  verify2FA,
  changePassword,
  logout,
  me,
} from '../controllers/adminAuth.controller.js';

const router = Router();

/*
 * Login flow:
 * CAPTCHA -> username/password -> pre-MFA session -> SMS/TOTP -> full session
 */

router.get(
  '/captcha',
  authLimiter,
  getCaptcha
);

router.post(
  '/login',
  authLimiter,
  login
);

router.post(
  '/send-sms-otp',
  otpLimiter,
  requireAdminSetupSession,
  sendSmsOtp
);

router.post(
  '/verify-mfa',
  otpLimiter,
  requireAdminSetupSession,
  verifyMfa
);

/*
 * Legacy/setup TOTP flow.
 * Kept for initial Authenticator setup and compatibility
 * with the existing setup page.
 */

router.post(
  '/setup-2fa',
  authLimiter,
  requireAdminSetupSession,
  setup2FA
);

router.post(
  '/verify-2fa',
  otpLimiter,
  requireAdminSetupSession,
  verify2FA
);

/*
 * Lost Authenticator / SMS recovery.
 */

router.post(
  '/forgot-2fa/send-otp',
  otpLimiter,
  requireAdminSetupSession,
  send2FARecoveryOtp
);

router.post(
  '/forgot-2fa/verify-otp',
  otpLimiter,
  requireAdminSetupSession,
  verify2FARecoveryOtp
);

/*
 * Password change happens AFTER successful MFA.
 */
router.post(
  '/change-password',
  requireAdminSession,
  changePassword
);

router.post(
  '/logout',
  logout
);

router.get(
  '/me',
  requireAdmin,
  me
);

export default router;
