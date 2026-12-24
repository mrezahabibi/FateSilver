import { Router } from "express";

import {
  getSecurityStatus,
  getSecurityHealth,
  getSecurityIncidents,
  getSecurityEvents,
  recoverSecurityService,
  getSecurityRecoveryStatus,
} from "../controllers/adminSecurity.controller.js";

import { requireAdminRole } from "../../middleware/auth.js";

const router = Router();

router.get(
  "/",
  requireAdminRole("administrator"),
  getSecurityStatus
);

router.get(
  "/health",
  requireAdminRole("administrator"),
  getSecurityHealth
);

router.get(
  "/incidents",
  requireAdminRole("administrator"),
  getSecurityIncidents
);

router.get(
  "/events",
  requireAdminRole("administrator"),
  getSecurityEvents
);

router.get(
  "/recovery",
  requireAdminRole("administrator"),
  getSecurityRecoveryStatus
);

router.post(
  "/services/:service/recover",
  requireAdminRole("administrator"),
  recoverSecurityService
);

router.post(
  "/services/:service/restart",
  requireAdminRole("administrator"),
  recoverSecurityService
);

export default router;
