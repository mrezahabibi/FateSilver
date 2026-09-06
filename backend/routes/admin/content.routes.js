import { Router } from "express";
import { notImplemented } from "../../controllers/notImplemented.js";

const router = Router();

router.get("/", notImplemented("Phase 3 - CMS"));
router.put("/:key", notImplemented("Phase 3 - CMS"));

export default router;
