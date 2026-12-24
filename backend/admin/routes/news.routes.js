import { Router } from "express";

import {
  listAdminNewsController,
  getAdminNewsController,
  createAdminNewsController,
  updateAdminNewsController,
  deleteAdminNewsController,
  setAdminNewsStatusController,
  setAdminNewsFeaturedController,
  setAdminNewsPublishedController,
} from "../controllers/news.controller.js";

const router = Router();

router.get("/", listAdminNewsController);
router.post("/", createAdminNewsController);
router.get("/:id", getAdminNewsController);
router.put("/:id", updateAdminNewsController);

router.patch("/:id/status", setAdminNewsStatusController);
router.patch("/:id/featured", setAdminNewsFeaturedController);

// Legacy endpoint — temporarily kept for compatibility.
router.patch("/:id/published", setAdminNewsPublishedController);

router.delete("/:id", deleteAdminNewsController);

export default router;
