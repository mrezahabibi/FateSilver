import { query } from '../../config/db.js';
import { AppError } from '../../middleware/errorHandler.js';

const ALLOWED_STATUSES = ["new", "contacted", "closed"];

export async function listContactRequests(req, res, next) {
  try {
    const search = req.query.search?.trim() || "";
    const status = req.query.status?.trim() || "";
    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(Number.parseInt(req.query.limit, 10) || 20, 1),
      100
    );
    const offset = (page - 1) * limit;

    if (status && !ALLOWED_STATUSES.includes(status)) {
      throw new AppError("وضعیت درخواست نامعتبر است.", 400, "INVALID_STATUS");
    }

    const searchPattern = `%${search}%`;

    const result = await query(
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
          cr.updated_at,
          c.name AS customer_name,
          c.mobile AS customer_mobile
        FROM contact_requests cr
        LEFT JOIN customers c ON c.id = cr.customer_id
        WHERE
          (
            $1 = ''
            OR cr.name ILIKE $2
            OR cr.mobile ILIKE $2
            OR cr.message ILIKE $2
            OR COALESCE(cr.subject, '') ILIKE $2
          )
          AND ($3 = '' OR cr.status = $3)
        ORDER BY cr.created_at DESC
        LIMIT $4
        OFFSET $5
      `,
      [search, searchPattern, status, limit, offset]
    );

    const countResult = await query(
      `
        SELECT COUNT(*)::int AS total
        FROM contact_requests cr
        WHERE
          (
            $1 = ''
            OR cr.name ILIKE $2
            OR cr.mobile ILIKE $2
            OR cr.message ILIKE $2
            OR COALESCE(cr.subject, '') ILIKE $2
          )
          AND ($3 = '' OR cr.status = $3)
      `,
      [search, searchPattern, status]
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

export async function getContactRequest(req, res, next) {
  try {
    const { id } = req.params;

    const result = await query(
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
          cr.updated_at,
          c.name AS customer_name,
          c.mobile AS customer_mobile,
          c.email AS customer_email,
          c.created_at AS customer_created_at
        FROM contact_requests cr
        LEFT JOIN customers c ON c.id = cr.customer_id
        WHERE cr.id = $1
        LIMIT 1
      `,
      [id]
    );

    if (result.rows.length === 0) {
      throw new AppError(
        "درخواست موردنظر پیدا نشد.",
        404,
        "CONTACT_REQUEST_NOT_FOUND"
      );
    }

    res.json({
      item: result.rows[0],
    });
  } catch (err) {
    next(err);
  }
}

export async function updateContactRequestStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!ALLOWED_STATUSES.includes(status)) {
      throw new AppError(
        "وضعیت درخواست نامعتبر است.",
        400,
        "INVALID_STATUS"
      );
    }

    const result = await query(
      `
        UPDATE contact_requests
        SET
          status = $1,
          updated_at = now()
        WHERE id = $2
        RETURNING
          id,
          customer_id,
          name,
          mobile,
          email,
          subject,
          message,
          product_id,
          status,
          created_at,
          updated_at
      `,
      [status, id]
    );

    if (result.rows.length === 0) {
      throw new AppError(
        "درخواست موردنظر پیدا نشد.",
        404,
        "CONTACT_REQUEST_NOT_FOUND"
      );
    }

    res.json({
      message: "وضعیت درخواست با موفقیت تغییر کرد.",
      item: result.rows[0],
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteContactRequest(req, res, next) {
  try {
    const { id } = req.params;

    const result = await query(
      `
        DELETE FROM contact_requests
        WHERE id = $1
        RETURNING id
      `,
      [id]
    );

    if (result.rows.length === 0) {
      throw new AppError(
        "درخواست موردنظر پیدا نشد.",
        404,
        "CONTACT_REQUEST_NOT_FOUND"
      );
    }

    res.json({
      message: "درخواست مشاوره با موفقیت حذف شد.",
      id: result.rows[0].id,
    });
  } catch (err) {
    next(err);
  }
}
