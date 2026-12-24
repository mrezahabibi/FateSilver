import { Router } from 'express';
import { requireAdmin } from '../../middleware/auth.js';

import authRoutes from './auth.routes.js';
import dashboardRoutes from './dashboard.routes.js';
import membersRoutes from './members.routes.js';
import productsRoutes from './products.routes.js';
import newsRoutes from './news.routes.js';
import contentRoutes from './content.routes.js';
import notificationsRoutes from './notifications.routes.js';
import smsRoutes from './sms.routes.js';
import emailRoutes from './email.routes.js';
import contactRequestsRoutes from './contactRequests.routes.js';
import customersRoutes from './customers.routes.js';
import imagesRoutes from './images.routes.js';
import reportsRoutes from './reports.routes.js';
import securityRoutes from './security.routes.js';
import settingsRoutes from './settings.routes.js';
import categoriesRoutes from './categories.routes.js';
import newsCategoriesRoutes from './news-categories.routes.js';

const router = Router();

// Admin auth (login + 2FA) is the only admin sub-router that must be
// reachable WITHOUT an already-authenticated admin session.
router.use('/auth', authRoutes);

// Every other admin route requires a fully authenticated
// (password + 2FA verified) admin session.
router.use('/dashboard', requireAdmin, dashboardRoutes);
router.use('/members', requireAdmin, membersRoutes);
router.use('/products', requireAdmin, productsRoutes);
router.use('/news', requireAdmin, newsRoutes);
router.use('/content', requireAdmin, contentRoutes);
router.use('/notifications', requireAdmin, notificationsRoutes);
router.use('/sms', requireAdmin, smsRoutes);
router.use('/email', requireAdmin, emailRoutes);
router.use('/contact-requests', requireAdmin, contactRequestsRoutes);
router.use('/customers', requireAdmin, customersRoutes);
router.use('/images', requireAdmin, imagesRoutes);
router.use('/reports', requireAdmin, reportsRoutes);
router.use('/security', requireAdmin, securityRoutes);
router.use('/settings', requireAdmin, settingsRoutes);
router.use('/categories', requireAdmin, categoriesRoutes);
router.use('/news-categories', requireAdmin, newsCategoriesRoutes);

export default router;
