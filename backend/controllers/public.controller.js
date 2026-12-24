import { query } from '../config/db.js';
import { AppError } from '../middleware/errorHandler.js';
import { listCategories } from "../services/categories.service.js";
import { listPublicNews, listFeaturedNews, getPublicNews } from "../services/news.service.js";

export async function listProducts(req, res, next) {
  try {
    const { rows } = await query(`
      SELECT
        p.id,
        p.name,
        p.slug,
        p.category,
        p.category_id,
        c.name AS category_name,
        p.weight_grams,
        p.purity,
        p.short_description,
        p.description,
        p.specifications,
        p.image_url,
        p.is_active,
        p.created_at,
        p.updated_at
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.is_active = true
      ORDER BY p.weight_grams ASC NULLS LAST, p.created_at DESC
    `);

    res.json({ items: rows });
  } catch (err) {
    next(err);
  }
}

export async function getProduct(req, res, next) {
  try {
    const identifier = req.params.id;

    const { rows } = await query(
      `
        SELECT
          id,
          name,
          slug,
          category,
          weight_grams,
          purity,
          short_description,
          description,
          specifications,
          image_url,
          is_active,
          created_at,
          updated_at
        FROM products
        WHERE (id::text = $1 OR slug = $1)
          AND is_active = true
        LIMIT 1
      `,
      [identifier]
    );

    if (rows.length === 0) {
      throw new AppError(
        'محصول موردنظر پیدا نشد.',
        404,
        'PRODUCT_NOT_FOUND'
      );
    }

    res.json({ item: rows[0] });
  } catch (err) {
    next(err);
  }
}

// News & articles
export const listNews = async (_req, res, next) => {
  try {
    const items = await listPublicNews();
    res.json({ items });
  } catch (error) {
    next(error);
  }
};

export const listFeaturedNewsItems = async (_req, res, next) => {
  try {
    const items = await listFeaturedNews(3);
    res.json({ items });
  } catch (error) {
    next(error);
  }
};

export const getNewsArticle = async (req, res, next) => {
  try {
    const item = await getPublicNews(req.params.id);

    if (!item) {
      throw new AppError(
        "مقاله موردنظر پیدا نشد.",
        404,
        "NEWS_NOT_FOUND"
      );
    }

    res.json({ item });
  } catch (error) {
    next(error);
  }
};

export const getSiteContent = async (_req, res) => {
  res.json({ items: [] });
};

export const listPublicNotifications = async (_req, res) => {
  res.json({ items: [] });
};

export const getSilverPrices = async (_req, res) => {
  res.json({
    available: false,
    message: 'قیمت لحظه‌ای در حال حاضر در دسترس نیست.',
  });
};
export async function listPublicCategories(_req, res, next) {
  try {
    const categories = await listCategories({
      includeInactive: false,
    });

    res.json({
      categories,
    });
  } catch (error) {
    next(error);
  }
}
