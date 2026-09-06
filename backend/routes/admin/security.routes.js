import { Router } from "express";
import { notImplemented } from "../../controllers/notImplemented.js";

const router = Router();

router.get("/events", notImplemented("Phase 8 - Security hardening"));

export default router;
