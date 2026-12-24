import { query } from '../config/db.js';

const PUBLIC_SELECT = `
  p.id,
  p.name,
  p.slug,
  p.category_id,
  c.name AS category,
  p.weight_grams,
  p.purity,
  p.short_description,
  p.description,
  p.specifications,
  p.image_url,
  p.is_active,
  p.is_published,
  p.schedule_start_at,
  p.schedule_end_at,
  p.created_at,
  p.updated_at
`;

const ADMIN_SELECT = PUBLIC_SELECT;

function normalizeProductInput(input = {}) {
  return {
    name: input.name?.trim(),
    slug: input.slug?.trim(),
    category_id: input.category_id || null,
    weight_grams:
      input.weight_grams === '' || input.weight_grams == null
        ? null
        : Number(input.weight_grams),
    purity: input.purity?.trim() || null,
    short_description: input.short_description?.trim() || null,
    description: input.description?.trim() || null,
    specifications: input.specifications ?? {},
    image_url: input.image_url?.trim() || null,
    is_active: input.is_active !== false,
    is_published: input.is_published === true,
    schedule_start_at: input.schedule_start_at || null,
    schedule_end_at: input.schedule_end_at || null,
  };
}

export async function listPublicProducts() {
  const { rows } = await query(`
    SELECT ${PUBLIC_SELECT}
    FROM products p
    LEFT JOIN categories c ON c.id = p.category_id
    WHERE p.is_active = true
      AND p.is_published = true
      AND (p.schedule_start_at IS NULL OR p.schedule_start_at <= NOW())
      AND (p.schedule_end_at IS NULL OR p.schedule_end_at > NOW())
    ORDER BY p.weight_grams ASC NULLS LAST, p.created_at DESC
  `);

  return rows;
}

export async function getPublicProduct(identifier) {
  const { rows } = await query(
    `
      SELECT ${PUBLIC_SELECT}
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE (p.id::text = $1 OR p.slug = $1)
        AND p.is_active = true
        AND p.is_published = true
        AND (p.schedule_start_at IS NULL OR p.schedule_start_at <= NOW())
        AND (p.schedule_end_at IS NULL OR p.schedule_end_at > NOW())
      LIMIT 1
    `,
    [identifier]
  );

  return rows[0] ?? null;
}

export async function listAdminProducts() {
  const { rows } = await query(`
    SELECT ${ADMIN_SELECT}
    FROM products p
    LEFT JOIN categories c ON c.id = p.category_id
    ORDER BY p.created_at DESC
  `);

  return rows;
}

export async function getAdminProduct(id) {
  const { rows } = await query(
    `
      SELECT ${ADMIN_SELECT}
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.id = $1
      LIMIT 1
    `,
    [id]
  );

  return rows[0] ?? null;
}

export async function createProduct(input) {
  const product = normalizeProductInput(input);

  const { rows } = await query(
    `
      INSERT INTO products (
        name,
        slug,
        category_id,
        weight_grams,
        purity,
        short_description,
        description,
        specifications,
        image_url,
        is_active,
        is_published,
        schedule_start_at,
        schedule_end_at
      )
      VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8,
        $9, $10, $11, $12, $13
      )
      RETURNING id
    `,
    [
      product.name,
      product.slug,
      product.category_id,
      product.weight_grams,
      product.purity,
      product.short_description,
      product.description,
      product.specifications,
      product.image_url,
      product.is_active,
      product.is_published,
      product.schedule_start_at,
      product.schedule_end_at,
    ]
  );

  return getAdminProduct(rows[0].id);
}

export async function updateProduct(id, input) {
  const product = normalizeProductInput(input);

  const { rows } = await query(
    `
      UPDATE products
      SET
        name = $1,
        slug = $2,
        category_id = $3,
        weight_grams = $4,
        purity = $5,
        short_description = $6,
        description = $7,
        specifications = $8,
        image_url = $9,
        is_active = $10,
        is_published = $11,
        schedule_start_at = $12,
        schedule_end_at = $13,
        updated_at = NOW()
      WHERE id = $14
      RETURNING id
    `,
    [
      product.name,
      product.slug,
      product.category_id,
      product.weight_grams,
      product.purity,
      product.short_description,
      product.description,
      product.specifications,
      product.image_url,
      product.is_active,
      product.is_published,
      product.schedule_start_at,
      product.schedule_end_at,
      id,
    ]
  );

  if (!rows[0]) return null;

  return getAdminProduct(rows[0].id);
}

export async function deleteProduct(id) {
  const { rows } = await query(
    `
      DELETE FROM products
      WHERE id = $1
      RETURNING id
    `,
    [id]
  );

  return rows[0] ?? null;
}

export async function setProductActive(id, isActive) {
  const { rows } = await query(
    `
      UPDATE products
      SET is_active = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING id
    `,
    [Boolean(isActive), id]
  );

  if (!rows[0]) return null;

  return getAdminProduct(rows[0].id);
}

export async function setProductPublished(id, isPublished) {
  const { rows } = await query(
    `
      UPDATE products
      SET is_published = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING id
    `,
    [Boolean(isPublished), id]
  );

  if (!rows[0]) return null;

  return getAdminProduct(rows[0].id);
}

export async function setProductSchedule(
  id,
  scheduleStartAt = null,
  scheduleEndAt = null
) {
  const { rows } = await query(
    `
      UPDATE products
      SET
        schedule_start_at = $1,
        schedule_end_at = $2,
        updated_at = NOW()
      WHERE id = $3
      RETURNING id
    `,
    [scheduleStartAt || null, scheduleEndAt || null, id]
  );

  if (!rows[0]) return null;

  return getAdminProduct(rows[0].id);
}
