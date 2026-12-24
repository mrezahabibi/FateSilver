import { query } from '../../config/db.js';
import { AppError } from '../../middleware/errorHandler.js';

export async function listCustomers(req, res, next) {
  try {
    const search = req.query.search?.trim() || "";
    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(Number.parseInt(req.query.limit, 10) || 20, 1),
      100
    );
    const offset = (page - 1) * limit;

    const searchPattern = `%${search}%`;

    const result = await query(
      `
        SELECT
          c.id,
          c.name,
          c.mobile,
          c.email,
          c.created_at,
          c.updated_at,
          COUNT(cr.id)::int AS request_count,
          MAX(cr.created_at) AS last_request_at
        FROM customers c
        LEFT JOIN contact_requests cr
          ON cr.customer_id = c.id
        WHERE
          (
            $1 = ''
            OR c.name ILIKE $2
            OR c.mobile ILIKE $2
          )
        GROUP BY
          c.id,
          c.name,
          c.mobile,
          c.email,
          c.created_at,
          c.updated_at
        ORDER BY
          last_request_at DESC NULLS LAST,
          c.created_at DESC
        LIMIT $3
        OFFSET $4
      `,
      [search, searchPattern, limit, offset]
    );

    const countResult = await query(
      `
        SELECT COUNT(*)::int AS total
        FROM customers c
        WHERE
          (
            $1 = ''
            OR c.name ILIKE $2
            OR c.mobile ILIKE $2
          )
      `,
      [search, searchPattern]
    );

    const total = countResult.rows[0].total;

    res.json({
      items: result.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getCustomer(req, res, next) {
  try {
    const { id } = req.params;

    const customerResult = await query(
      `
        SELECT
          id,
          name,
          mobile,
          email,
          created_at,
          updated_at
        FROM customers
        WHERE id = $1
        LIMIT 1
      `,
      [id]
    );

    if (customerResult.rows.length === 0) {
      throw new AppError(
        "مشتری موردنظر پیدا نشد.",
        404,
        "CUSTOMER_NOT_FOUND"
      );
    }

    const requestsResult = await query(
      `
        SELECT
          cr.id,
          cr.customer_id,
          cr.name,
          cr.mobile,
          cr.email,
          cr.subject,
          cr.message,
          cr.product_id,
          cr.status,
          cr.created_at,
          cr.updated_at
        FROM contact_requests cr
        WHERE cr.customer_id = $1
        ORDER BY cr.created_at DESC
      `,
      [id]
    );

    res.json({
      customer: customerResult.rows[0],
      requests: requestsResult.rows,
    });
  } catch (err) {
    next(err);
  }
}
