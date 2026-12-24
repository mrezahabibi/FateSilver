import { Router } from "express";

import { listAdminNotifications } from "../controllers/adminNotifications.controller.js";

const router = Router();

router.get("/", listAdminNotifications);

export default router;
