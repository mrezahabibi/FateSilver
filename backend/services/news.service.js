import { query, withTransaction } from "../config/db.js";

function mapNews(row) {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    summary: row.summary,
    content: row.content,

    category_id: row.category_id ?? null,
    category: row.category ?? null,
    category_slug: row.category_slug ?? null,

    image_url: row.image_url,

    seo_title: row.seo_title,
    meta_description: row.meta_description,
    canonical_url: row.canonical_url,
    robots_index: row.robots_index,
    robots_follow: row.robots_follow,

    og_title: row.og_title,
    og_description: row.og_description,
    og_image: row.og_image,

    status: row.status,
    is_published: row.status === "published",
    is_featured: row.is_featured,

    published_at: row.published_at,
    created_by: row.created_by,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

const NEWS_COLUMNS = `
  n.id,
  n.title,
  n.slug,
  n.summary,
  n.content,

  n.category_id,
  nc.name AS category,
  nc.slug AS category_slug,

  n.image_url,
  n.seo_title,
  n.meta_description,
  n.canonical_url,
  n.robots_index,
  n.robots_follow,
  n.og_title,
  n.og_description,
  n.og_image,
  n.status,
  n.is_published,
  n.is_featured,
  n.published_at,
  n.created_by,
  n.created_at,
  n.updated_at
`;

const NEWS_JOIN = `
  FROM public.news n
  LEFT JOIN public.news_categories nc
    ON nc.id = n.category_id
`;

function normalizeStatus(status) {
  const value = String(status ?? "draft").trim().toLowerCase();

  if (!["draft", "disabled", "published"].includes(value)) {
    const error = new Error("وضعیت مقاله نامعتبر است.");
    error.statusCode = 400;
    error.code = "NEWS_INVALID_STATUS";
    throw error;
  }

  return value;
}

function getPublishedAt(status, publishedAt) {
  if (status !== "published") {
    return null;
  }

  return publishedAt || new Date().toISOString();
}

function normalizeCategoryId(categoryId) {
  if (
    categoryId === undefined ||
    categoryId === null ||
    String(categoryId).trim() === ""
  ) {
    return null;
  }

  return String(categoryId).trim();
}

export async function listPublicNews() {
  const { rows } = await query(`
    SELECT
      ${NEWS_COLUMNS}
    ${NEWS_JOIN}
    WHERE n.status = 'published'
      AND (n.published_at IS NULL OR n.published_at <= now())
    ORDER BY n.published_at DESC NULLS LAST, n.created_at DESC
  `);

  return rows.map(mapNews);
}

export async function listFeaturedNews(limit = 3) {
  const safeLimit = Math.max(1, Math.min(Number(limit) || 3, 3));

  const { rows } = await query(`
    SELECT
      ${NEWS_COLUMNS}
    ${NEWS_JOIN}
    WHERE n.status = 'published'
      AND n.is_featured = true
      AND (n.published_at IS NULL OR n.published_at <= now())
    ORDER BY n.published_at DESC NULLS LAST, n.created_at DESC
    LIMIT $1
  `, [safeLimit]);

  return rows.map(mapNews);
}

export async function getPublicNews(identifier) {
  const { rows } = await query(`
    SELECT
      ${NEWS_COLUMNS}
    ${NEWS_JOIN}
    WHERE (n.id::text = $1 OR n.slug = $1)
      AND n.status = 'published'
      AND (n.published_at IS NULL OR n.published_at <= now())
    LIMIT 1
  `, [identifier]);

  return rows[0] ? mapNews(rows[0]) : null;
}

export async function listAdminNews() {
  const { rows } = await query(`
    SELECT
      ${NEWS_COLUMNS}
    ${NEWS_JOIN}
    ORDER BY n.created_at DESC
  `);

  return rows.map(mapNews);
}

export async function getAdminNews(id) {
  const { rows } = await query(`
    SELECT
      ${NEWS_COLUMNS}
    ${NEWS_JOIN}
    WHERE n.id = $1
    LIMIT 1
  `, [id]);

  return rows[0] ? mapNews(rows[0]) : null;
}

export async function createNews(input) {
  const {
    title,
    slug,
    summary = null,
    content,
    category_id = null,
    category = null,
    image_url = null,

    seo_title = null,
    meta_description = null,
    canonical_url = null,
    robots_index = true,
    robots_follow = true,

    og_title = null,
    og_description = null,
    og_image = null,

    status = "draft",
    is_featured = false,
    published_at = null,
    created_by = null,
  } = input;

  const normalizedStatus = normalizeStatus(status);

  const effectivePublishedAt = getPublishedAt(
    normalizedStatus,
    published_at
  );

  const isPublished = normalizedStatus === "published";
  const normalizedCategoryId = normalizeCategoryId(category_id);

  const { rows } = await query(`
    INSERT INTO public.news (
      title,
      slug,
      summary,
      content,
      category_id,
      category,
      image_url,
      seo_title,
      meta_description,
      canonical_url,
      robots_index,
      robots_follow,
      og_title,
      og_description,
      og_image,
      status,
      is_published,
      is_featured,
      published_at,
      created_by
    )
    VALUES (
      $1, $2, $3, $4, $5, $6, $7, $8, $9,
      $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20
    )
    RETURNING id
  `, [
    title,
    slug,
    summary,
    content,
    normalizedCategoryId,
    category,
    image_url,

    seo_title,
    meta_description,
    canonical_url,
    robots_index,
    robots_follow,

    og_title,
    og_description,
    og_image,

    normalizedStatus,
    isPublished,
    Boolean(is_featured),
    effectivePublishedAt,
    created_by,
  ]);

  return getAdminNews(rows[0].id);
}

export async function updateNews(id, input) {
  const {
    title,
    slug,
    summary = null,
    content,
    category_id = null,
    category = null,
    image_url = null,

    seo_title = null,
    meta_description = null,
    canonical_url = null,
    robots_index = true,
    robots_follow = true,

    og_title = null,
    og_description = null,
    og_image = null,

    status = "draft",
    is_featured = false,
    published_at = null,
  } = input;

  const normalizedStatus = normalizeStatus(status);

  const effectivePublishedAt = getPublishedAt(
    normalizedStatus,
    published_at
  );

  const isPublished = normalizedStatus === "published";
  const normalizedCategoryId = normalizeCategoryId(category_id);

  const { rows } = await query(`
    UPDATE public.news
    SET
      title = $2,
      slug = $3,
      summary = $4,
      content = $5,
      category_id = $6,
      category = $7,
      image_url = $8,
      seo_title = $9,
      meta_description = $10,
      canonical_url = $11,
      robots_index = $12,
      robots_follow = $13,
      og_title = $14,
      og_description = $15,
      og_image = $16,
      status = $17,
      is_published = $18,
      is_featured = $19,
      published_at = $20,
      updated_at = now()
    WHERE id = $1
    RETURNING id
  `, [
    id,
    title,
    slug,
    summary,
    content,
    normalizedCategoryId,
    category,
    image_url,

    seo_title,
    meta_description,
    canonical_url,
    robots_index,
    robots_follow,

    og_title,
    og_description,
    og_image,

    normalizedStatus,
    isPublished,
    Boolean(is_featured),
    effectivePublishedAt,
  ]);

  return rows[0] ? getAdminNews(rows[0].id) : null;
}

export async function deleteNews(id) {
  const { rows } = await query(`
    DELETE FROM public.news
    WHERE id = $1
    RETURNING id
  `, [id]);

  return rows[0] || null;
}

export async function setNewsStatus(id, status) {
  const normalizedStatus = normalizeStatus(status);

  const publishedAt = getPublishedAt(
    normalizedStatus,
    null
  );

  const isPublished = normalizedStatus === "published";

  const { rows } = await query(`
    UPDATE public.news
    SET
      status = $2,
      is_published = $3,
      is_featured = CASE
        WHEN $2 = 'published' THEN is_featured
        ELSE false
      END,
      published_at = $4,
      updated_at = now()
    WHERE id = $1
    RETURNING id
  `, [
    id,
    normalizedStatus,
    isPublished,
    publishedAt,
  ]);

  return rows[0] ? getAdminNews(rows[0].id) : null;
}

export async function setNewsFeatured(id, isFeatured) {
  const shouldFeature = Boolean(isFeatured);

  await withTransaction(async (client) => {
    const targetResult = await client.query(`
      SELECT
        id,
        status,
        is_featured
      FROM public.news
      WHERE id = $1
      FOR UPDATE
    `, [id]);

    if (targetResult.rows.length === 0) {
      const error = new Error("خبر موردنظر پیدا نشد.");
      error.statusCode = 404;
      error.code = "NEWS_NOT_FOUND";
      throw error;
    }

    const target = targetResult.rows[0];

    if (!shouldFeature) {
      await client.query(`
        UPDATE public.news
        SET
          is_featured = false,
          updated_at = now()
        WHERE id = $1
      `, [id]);

      return;
    }

    if (target.status !== "published") {
      const error = new Error(
        "فقط خبرهای منتشرشده می‌توانند منتخب باشند."
      );
      error.statusCode = 400;
      error.code = "NEWS_FEATURED_PUBLISHED_ONLY";
      throw error;
    }

    if (target.is_featured) {
      return;
    }

    const featuredResult = await client.query(`
      SELECT id
      FROM public.news
      WHERE
        status = 'published'
        AND is_featured = true
      FOR UPDATE
    `);

    if (featuredResult.rows.length >= 3) {
      const error = new Error(
        "حداکثر ۳ خبر می‌توانند منتخب باشند."
      );
      error.statusCode = 409;
      error.code = "NEWS_FEATURED_LIMIT";
      throw error;
    }

    await client.query(`
      UPDATE public.news
      SET
        is_featured = true,
        updated_at = now()
      WHERE id = $1
    `, [id]);
  });

  return getAdminNews(id);
}

export async function setNewsPublished(id, isPublished) {
  return setNewsStatus(
    id,
    isPublished ? "published" : "draft"
  );
}
