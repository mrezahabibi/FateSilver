import { Router } from "express";
import { notImplemented } from "../../controllers/notImplemented.js";

const router = Router();

router.get("/", notImplemented("Phase 6 - Admin dashboard"));
router.put("/", notImplemented("Phase 6 - Admin dashboard"));

export default router;
