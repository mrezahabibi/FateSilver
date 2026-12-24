import { Router } from 'express';
import publicRoutes from './public.routes.js';
import authRoutes from './auth.routes.js';
import userRoutes from './user.routes.js';
import adminRoutes from '../admin/routes/index.js';
import marketRoutes from './market.routes.js';
import pageViewsRoutes from './pageViews.routes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'fatesilver-backend' });
});

router.use('/auth', authRoutes);

router.use('/', publicRoutes);

router.use('/market', marketRoutes);
router.use('/page-views', pageViewsRoutes);
router.use('/admin', adminRoutes);

router.use('/', userRoutes);


export default router;
