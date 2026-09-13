import { query } from '../config/db.js';
import { AppError } from '../middleware/errorHandler.js';

export async function listProducts(req, res, next) {
  try {
    const { rows } = await query(`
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
      WHERE is_active = true
      ORDER BY weight_grams ASC NULLS LAST, created_at DESC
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
export const listNews = async (_req, res) => {
  res.json({ items: [] });
};

export const getNewsArticle = async (_req, res) => {
  res.status(404).json({
    error: {
      code: 'NEWS_NOT_FOUND',
      message: 'خبر موردنظر پیدا نشد.',
    },
  });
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