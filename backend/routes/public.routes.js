import { Router } from 'express';
import * as publicController from '../controllers/public.controller.js';
import * as contactController from '../controllers/contact.controller.js';
import { validateContactRequest } from '../validators/contact.validator.js';

const router = Router();

// Products (showcase/catalog only — no price, no stock, no purchase)
router.get('/products', publicController.listProducts);
router.get('/products/:id', publicController.getProduct);

// News & articles
router.get('/news', publicController.listNews);
router.get('/news/:id', publicController.getNewsArticle);

// Editable site content (hero copy, footer info, etc.)
router.get('/content', publicController.getSiteContent);

// Silver market info — clearly reports "unavailable" if no provider is configured
router.get('/prices', publicController.getSilverPrices);

// Publicly visible notification feed (titles/metadata only, no per-user state)
router.get('/notifications', publicController.listPublicNotifications);

// Lead generation — the core conversion action of the whole site
router.post('/contact', validateContactRequest, contactController.submitContactRequest);

export default router;
