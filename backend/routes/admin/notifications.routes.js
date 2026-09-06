import { Router } from "express";
import { notImplemented } from "../../controllers/notImplemented.js";

const router = Router();

router.get("/", notImplemented("Phase 5 - Notifications"));
router.post("/", notImplemented("Phase 5 - Notifications"));
router.put("/:id", notImplemented("Phase 5 - Notifications"));
router.post("/:id/publish", notImplemented("Phase 5 - Notifications"));
router.delete("/:id", notImplemented("Phase 5 - Notifications"));

export default router;
