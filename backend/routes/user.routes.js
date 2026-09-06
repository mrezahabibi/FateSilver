import { Router } from 'express';
import * as userController from '../controllers/user.controller.js';
import { requireUser } from '../middleware/auth.js';
import { validatePreferences } from '../validators/user.validator.js';

const router = Router();

router.use(requireUser);

router.get('/notifications/mine', userController.myNotifications);
router.post('/notifications/:id/read', userController.markNotificationRead);

router.get('/preferences', userController.getPreferences);
router.put('/preferences', validatePreferences, userController.updatePreferences);

export default router;
