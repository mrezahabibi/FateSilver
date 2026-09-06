import { Router } from "express";
import { notImplemented } from "../../controllers/notImplemented.js";

const router = Router();

router.get("/", notImplemented("Phase 7 - SMS campaigns"));
router.post("/", notImplemented("Phase 7 - SMS campaigns"));
router.get("/:id", notImplemented("Phase 7 - SMS campaigns"));
router.post("/:id/send", notImplemented("Phase 7 - SMS campaigns"));

export default router;
