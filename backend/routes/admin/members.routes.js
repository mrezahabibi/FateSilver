import { Router } from "express";
import { notImplemented } from "../../controllers/notImplemented.js";

const router = Router();

router.get("/", notImplemented("Phase 6 - Admin dashboard"));
router.get("/:id", notImplemented("Phase 6 - Admin dashboard"));
router.put("/:id", notImplemented("Phase 6 - Admin dashboard"));
router.post("/:id/deactivate", notImplemented("Phase 6 - Admin dashboard"));

export default router;
