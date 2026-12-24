import { Router } from 'express';
import { authLimiter } from '../../middleware/rateLimiter.js';
import {
  requireAdmin,
  requireAdminSetupSession,
} from '../../middleware/auth.js';

import {
  login,
  send2FARecoveryOtp,
  verify2FARecoveryOtp,
  setup2FA,
  verify2FA,
  changePassword,
  logout,
  me,
} from '../../controllers/adminAuth.controller.js';

const router = Router();

router.post('/login', authLimiter, login);

router.post(
  '/forgot-2fa/send-otp',
  authLimiter,
  requireAdminSetupSession,
  send2FARecoveryOtp
);

router.post(
  '/forgot-2fa/verify-otp',
  authLimiter,
  requireAdminSetupSession,
  verify2FARecoveryOtp
);

router.post(
  '/setup-2fa',
  authLimiter,
  requireAdminSetupSession,
  setup2FA
);

router.post('/verify-2fa', authLimiter, verify2FA);

router.post(
  '/change-password',
  requireAdminSetupSession,
  changePassword
);

router.post('/logout', logout);

router.get('/me', requireAdmin, me);

export default router;
