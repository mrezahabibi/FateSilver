import { Router } from "express";

import {
  listAdminNewsCategoriesController,
  getAdminNewsCategoryController,
  createAdminNewsCategoryController,
  updateAdminNewsCategoryController,
  deleteAdminNewsCategoryController,
  setAdminNewsCategoryActiveController,
} from "../controllers/news-categories.controller.js";

const router = Router();

router.get("/", listAdminNewsCategoriesController);
router.post("/", createAdminNewsCategoryController);

router.get("/:id", getAdminNewsCategoryController);
router.put("/:id", updateAdminNewsCategoryController);
router.patch("/:id/active", setAdminNewsCategoryActiveController);
router.delete("/:id", deleteAdminNewsCategoryController);

export default router;
