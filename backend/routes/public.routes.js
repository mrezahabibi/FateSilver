import { Router } from 'express';
import * as publicController from '../controllers/public.controller.js';
import { listPublicNewsCategoriesController } from '../controllers/news-categories.controller.js';
import * as contactController from '../controllers/contact.controller.js';
import {
  validateConsultationRequest,
  validateConsultationOtp
} from '../validators/consultation.validator.js';
import {
  otpLimiter,
  authLimiter
} from '../middleware/rateLimiter.js';

const router = Router();

// Public active product categories
router.get('/categories', publicController.listPublicCategories);

// Products (showcase/catalog only — no price, no stock, no purchase)
router.get('/products', publicController.listProducts);
router.get('/products/:id', publicController.getProduct);

// News & articles
// News must always reflect the latest published/disabled/draft state.
router.get(
  '/news',
  (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  },
  publicController.listNews
);

router.get(
  '/news/featured',
  (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  },
  publicController.listFeaturedNewsItems
);

// Public active News categories.
// Must be registered before /news/:id.
router.get(
  '/news/categories',
  (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  },
  listPublicNewsCategoriesController
);

router.get(
  '/news/:id',
  (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  },
  publicController.getNewsArticle
);

// Editable site content (hero copy, footer info, etc.)
router.get('/content', publicController.getSiteContent);

// Silver market info — clearly reports "unavailable" if no provider is configured
router.get('/prices', publicController.getSilverPrices);

// Publicly visible notification feed (titles/metadata only, no per-user state)
router.get('/notifications', publicController.listPublicNotifications);

// Consultation — mobile OTP verification required
router.post(
  '/contact/send-otp',
  otpLimiter,
  validateConsultationRequest,
  contactController.sendConsultationOtpRequest
);

router.post(
  '/contact/verify',
  authLimiter,
  validateConsultationRequest,
  validateConsultationOtp,
  contactController.verifyConsultation
);

export default router;
