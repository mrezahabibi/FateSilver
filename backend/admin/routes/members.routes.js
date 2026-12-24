import { Router } from 'express';

import {
  listAdminMembers,
  createAdminMember,
  updateAdminMember,
  resetAdminPassword,
  deleteAdminMember,
} from '../controllers/adminMembers.controller.js';

const router = Router();

router.get('/', listAdminMembers);
router.post('/', createAdminMember);
router.patch('/:id', updateAdminMember);
router.post('/:id/reset-password', resetAdminPassword);
router.delete('/:id', deleteAdminMember);

export default router;
