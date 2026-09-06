import { Router } from "express";
import { notImplemented } from "../../controllers/notImplemented.js";

const router = Router();

router.get("/", notImplemented("Phase 3 - Leads"));
router.get("/:id", notImplemented("Phase 3 - Leads"));
router.put("/:id/status", notImplemented("Phase 3 - Leads"));

export default router;
