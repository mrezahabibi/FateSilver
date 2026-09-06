import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import { authLimiter, otpLimiter } from '../middleware/rateLimiter.js';
import { requireUser } from '../middleware/auth.js';
import { validateRegister, validateLogin, validateOtpRequest, validateOtpVerify } from '../validators/auth.validator.js';

const router = Router();

router.post('/register', authLimiter, validateRegister, authController.register);
router.post('/login', authLimiter, validateLogin, authController.login);
router.post('/logout', authController.logout);
router.get('/me', requireUser, authController.me);

router.post('/send-otp', otpLimiter, validateOtpRequest, authController.sendOtp);
router.post('/verify-otp', authLimiter, validateOtpVerify, authController.verifyOtp);

export default router;
