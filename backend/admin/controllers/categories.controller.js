import {
  listCategories,
  createCategory,
  deleteCategory,
} from "../../services/categories.service.js";

export async function listCategoriesController(req, res, next) {
  try {
    const includeInactive =
      req.query.includeInactive === "true";

    const categories = await listCategories({
      includeInactive,
    });

    res.json({
      categories,
    });
  } catch (error) {
    next(error);
  }
}

export async function createCategoryController(req, res, next) {
  try {
    const category = await createCategory(req.body);

    res.status(201).json({
      category,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteCategoryController(req, res, next) {
  try {
    const category = await deleteCategory(req.params.id);

    res.json({
      category,
    });
  } catch (error) {
    next(error);
  }
}
