import {
  listNewsCategories,
  getNewsCategory,
  createNewsCategory,
  updateNewsCategory,
  deleteNewsCategory,
  setNewsCategoryActive,
} from "../../services/news-categories.service.js";

function parseBoolean(value, defaultValue = false) {
  if (value === undefined || value === null) {
    return defaultValue;
  }

  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();

    if (["true", "1", "yes"].includes(normalized)) {
      return true;
    }

    if (["false", "0", "no", ""].includes(normalized)) {
      return false;
    }
  }

  return Boolean(value);
}

export async function listAdminNewsCategoriesController(
  req,
  res,
  next,
) {
  try {
    const items = await listNewsCategories({
      includeInactive: true,
    });

    res.json({ items });
  } catch (error) {
    next(error);
  }
}

export async function getAdminNewsCategoryController(
  req,
  res,
  next,
) {
  try {
    const item = await getNewsCategory(req.params.id);

    if (!item) {
      const error = new Error("دسته موردنظر پیدا نشد.");
      error.statusCode = 404;
      error.code = "NEWS_CATEGORY_NOT_FOUND";
      throw error;
    }

    res.json({ item });
  } catch (error) {
    next(error);
  }
}

export async function createAdminNewsCategoryController(
  req,
  res,
  next,
) {
  try {
    const item = await createNewsCategory({
      name: req.body?.name,
      slug: req.body?.slug,
      description: req.body?.description,
      is_active:
        req.body?.is_active === undefined
          ? true
          : parseBoolean(req.body.is_active, true),
      sort_order: req.body?.sort_order,
    });

    res.status(201).json({ item });
  } catch (error) {
    next(error);
  }
}

export async function updateAdminNewsCategoryController(
  req,
  res,
  next,
) {
  try {
    const item = await updateNewsCategory(req.params.id, {
      name: req.body?.name,
      slug: req.body?.slug,
      description: req.body?.description,
      is_active:
        req.body?.is_active === undefined
          ? undefined
          : parseBoolean(req.body.is_active),
      sort_order: req.body?.sort_order,
    });

    if (!item) {
      const error = new Error("دسته موردنظر پیدا نشد.");
      error.statusCode = 404;
      error.code = "NEWS_CATEGORY_NOT_FOUND";
      throw error;
    }

    res.json({ item });
  } catch (error) {
    next(error);
  }
}

export async function deleteAdminNewsCategoryController(
  req,
  res,
  next,
) {
  try {
    const item = await deleteNewsCategory(req.params.id);

    if (!item) {
      const error = new Error("دسته موردنظر پیدا نشد.");
      error.statusCode = 404;
      error.code = "NEWS_CATEGORY_NOT_FOUND";
      throw error;
    }

    res.json({ item });
  } catch (error) {
    next(error);
  }
}

export async function setAdminNewsCategoryActiveController(
  req,
  res,
  next,
) {
  try {
    const item = await setNewsCategoryActive(
      req.params.id,
      parseBoolean(req.body?.is_active, true),
    );

    if (!item) {
      const error = new Error("دسته موردنظر پیدا نشد.");
      error.statusCode = 404;
      error.code = "NEWS_CATEGORY_NOT_FOUND";
      throw error;
    }

    res.json({ item });
  } catch (error) {
    next(error);
  }
}
