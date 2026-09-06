import { Router } from 'express';
import { authLimiter } from '../../middleware/rateLimiter.js';
import { requireAdmin } from '../../middleware/auth.js';
import { notImplemented } from '../../controllers/notImplemented.js';

const router = Router();

// Stage 1: password check → issues a short-lived pre-2FA state, never a
// fully authenticated admin cookie.
router.post('/login', authLimiter, notImplemented('Phase 4 — Admin auth + 2FA'));

// Stage 2: TOTP (or recovery code) verification → only this step upgrades
// the session to is_2fa_verified = true.
router.post('/verify-2fa', authLimiter, notImplemented('Phase 4 — Admin auth + 2FA'));

router.post('/logout', notImplemented('Phase 4 — Admin auth + 2FA'));
router.get('/me', requireAdmin, notImplemented('Phase 4 — Admin auth + 2FA'));

export default router;
