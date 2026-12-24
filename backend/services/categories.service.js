import { query } from "../config/db.js";

function normalizeCategoryName(name) {
  return String(name ?? "").trim();
}

function createSlug(name) {
  const normalized = normalizeCategoryName(name)
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\p{L}\p{N}-]+/gu, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return normalized || `category-${Date.now()}`;
}

export async function listCategories({ includeInactive = false } = {}) {
  const { rows } = await query(
    `
      SELECT
        id,
        name,
        slug,
        sort_order,
        is_active,
        created_at,
        updated_at
      FROM public.categories
      WHERE ($1::boolean = true OR is_active = true)
      ORDER BY sort_order ASC, name ASC
    `,
    [includeInactive]
  );

  return rows;
}

export async function getCategory(id) {
  const { rows } = await query(
    `
      SELECT
        id,
        name,
        slug,
        sort_order,
        is_active,
        created_at,
        updated_at
      FROM public.categories
      WHERE id = $1
      LIMIT 1
    `,
    [id]
  );

  return rows[0] ?? null;
}

export async function createCategory({ name, sort_order = 0 }) {
  const normalizedName = normalizeCategoryName(name);

  if (!normalizedName) {
    const error = new Error("نام دسته‌بندی الزامی است.");
    error.statusCode = 400;
    error.code = "CATEGORY_NAME_REQUIRED";
    throw error;
  }

  const slug = createSlug(normalizedName);

  const { rows } = await query(
    `
      INSERT INTO public.categories (
        name,
        slug,
        sort_order,
        is_active
      )
      VALUES ($1, $2, $3, true)
      RETURNING
        id,
        name,
        slug,
        sort_order,
        is_active,
        created_at,
        updated_at
    `,
    [normalizedName, slug, Number(sort_order) || 0]
  );

  return rows[0];
}

export async function deleteCategory(id) {
  const category = await getCategory(id);

  if (!category) {
    const error = new Error("دسته‌بندی موردنظر پیدا نشد.");
    error.statusCode = 404;
    error.code = "CATEGORY_NOT_FOUND";
    throw error;
  }

  const { rows: countRows } = await query(
    `
      SELECT COUNT(*)::int AS count
      FROM public.categories
    `
  );

  const categoryCount = countRows[0]?.count ?? 0;

  if (categoryCount <= 1) {
    const error = new Error(
      "حداقل یک دسته‌بندی باید در سیستم باقی بماند."
    );
    error.statusCode = 400;
    error.code = "CATEGORY_MINIMUM_REQUIRED";
    throw error;
  }

  const { rows: productRows } = await query(
    `
      SELECT COUNT(*)::int AS count
      FROM public.products
      WHERE category_id = $1
    `,
    [id]
  );

  const productCount = productRows[0]?.count ?? 0;

  if (productCount > 0) {
    const error = new Error(
      `این دسته‌بندی دارای ${productCount} محصول است و قابل حذف نیست.`
    );
    error.statusCode = 409;
    error.code = "CATEGORY_HAS_PRODUCTS";
    throw error;
  }

  const { rows } = await query(
    `
      DELETE FROM public.categories
      WHERE id = $1
      RETURNING id, name, slug
    `,
    [id]
  );

  return rows[0] ?? null;
}
