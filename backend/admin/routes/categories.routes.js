import express from "express";
import {
  listCategoriesController,
  createCategoryController,
  deleteCategoryController,
} from "../controllers/categories.controller.js";

const router = express.Router();

router.get("/", listCategoriesController);
router.post("/", createCategoryController);
router.delete("/:id", deleteCategoryController);

export default router;
