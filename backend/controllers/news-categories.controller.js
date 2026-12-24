import { listNewsCategories } from "../services/news-categories.service.js";

export async function listPublicNewsCategoriesController(
  req,
  res,
  next,
) {
  try {
    const items = await listNewsCategories({
      includeInactive: false,
    });

    res.json({ items });
  } catch (error) {
    next(error);
  }
}
