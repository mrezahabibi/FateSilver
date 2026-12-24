import { Router } from 'express';

import {
  listAdminMembers,
  createAdminMember,
} from '../../controllers/adminMembers.controller.js';

const router = Router();

router.get(
  '/',
  listAdminMembers
);

router.post(
  '/',
  createAdminMember
);

export default router;
