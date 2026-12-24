import { query } from "../config/db.js";

function normalizeName(name) {
  return String(name ?? "").trim();
}

function normalizeSlug(slug, fallbackName = "") {
  const source = String(slug ?? fallbackName)
    .trim()
    .toLowerCase();

  return (
    source
      .replace(/\s+/g, "-")
      .replace(/[^\p{L}\p{N}-]+/gu, "")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "") ||
    `news-category-${Date.now()}`
  );
}

function mapNewsCategory(row) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    is_active: row.is_active,
    sort_order: row.sort_order,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export async function listNewsCategories({ includeInactive = false } = {}) {
  const { rows } = await query(
    `
      SELECT
        id,
        name,
        slug,
        description,
        is_active,
        sort_order,
        created_at,
        updated_at
      FROM public.news_categories
      WHERE ($1::boolean = true OR is_active = true)
      ORDER BY sort_order ASC, name ASC
    `,
    [includeInactive],
  );

  return rows.map(mapNewsCategory);
}

export async function getNewsCategory(id) {
  const { rows } = await query(
    `
      SELECT
        id,
        name,
        slug,
        description,
        is_active,
        sort_order,
        created_at,
        updated_at
      FROM public.news_categories
      WHERE id = $1
      LIMIT 1
    `,
    [id],
  );

  return rows[0] ? mapNewsCategory(rows[0]) : null;
}

export async function createNewsCategory(input) {
  const name = normalizeName(input.name);

  if (!name) {
    const error = new Error("نام دسته الزامی است.");
    error.statusCode = 400;
    error.code = "NEWS_CATEGORY_NAME_REQUIRED";
    throw error;
  }

  const slug = normalizeSlug(input.slug, name);
  const description =
    input.description == null || input.description === ""
      ? null
      : String(input.description).trim();

  const isActive =
    input.is_active === undefined ? true : Boolean(input.is_active);

  const sortOrder = Number.isFinite(Number(input.sort_order))
    ? Number(input.sort_order)
    : 0;

  const { rows } = await query(
    `
      INSERT INTO public.news_categories (
        name,
        slug,
        description,
        is_active,
        sort_order
      )
      VALUES ($1, $2, $3, $4, $5)
      RETURNING
        id,
        name,
        slug,
        description,
        is_active,
        sort_order,
        created_at,
        updated_at
    `,
    [name, slug, description, isActive, sortOrder],
  );

  return mapNewsCategory(rows[0]);
}

export async function updateNewsCategory(id, input) {
  const current = await getNewsCategory(id);

  if (!current) {
    return null;
  }

  const name =
    input.name !== undefined
      ? normalizeName(input.name)
      : current.name;

  if (!name) {
    const error = new Error("نام دسته نمی‌تواند خالی باشد.");
    error.statusCode = 400;
    error.code = "NEWS_CATEGORY_NAME_REQUIRED";
    throw error;
  }

  const slug =
    input.slug !== undefined
      ? normalizeSlug(input.slug, name)
      : current.slug;

  const description =
    input.description !== undefined
      ? input.description == null || input.description === ""
        ? null
        : String(input.description).trim()
      : current.description;

  const isActive =
    input.is_active !== undefined
      ? Boolean(input.is_active)
      : current.is_active;

  const sortOrder =
    input.sort_order !== undefined &&
    Number.isFinite(Number(input.sort_order))
      ? Number(input.sort_order)
      : current.sort_order;

  const { rows } = await query(
    `
      UPDATE public.news_categories
      SET
        name = $2,
        slug = $3,
        description = $4,
        is_active = $5,
        sort_order = $6,
        updated_at = now()
      WHERE id = $1
      RETURNING
        id,
        name,
        slug,
        description,
        is_active,
        sort_order,
        created_at,
        updated_at
    `,
    [id, name, slug, description, isActive, sortOrder],
  );

  return rows[0] ? mapNewsCategory(rows[0]) : null;
}

export async function deleteNewsCategory(id) {
  const { rows } = await query(
    `
      DELETE FROM public.news_categories
      WHERE id = $1
      RETURNING id
    `,
    [id],
  );

  return rows[0] || null;
}

export async function setNewsCategoryActive(id, isActive) {
  const { rows } = await query(
    `
      UPDATE public.news_categories
      SET
        is_active = $2,
        updated_at = now()
      WHERE id = $1
      RETURNING
        id,
        name,
        slug,
        description,
        is_active,
        sort_order,
        created_at,
        updated_at
    `,
    [id, Boolean(isActive)],
  );

  return rows[0] ? mapNewsCategory(rows[0]) : null;
}
