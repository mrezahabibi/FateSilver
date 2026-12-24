import { query } from '../../config/db.js';

function escapeCsv(value) {
  if (value === null || value === undefined) {
    return "";
  }

  const text = String(value);

  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }

  return text;
}

export async function exportCustomers(req, res, next) {
  try {
    const result = await query(`
      SELECT
        c.name,
        c.mobile,
        c.email,
        COUNT(cr.id)::int AS request_count,
        MAX(cr.created_at) AS last_request_at,
        c.created_at
      FROM customers c
      LEFT JOIN contact_requests cr
        ON cr.customer_id = c.id
      GROUP BY
        c.id,
        c.name,
        c.mobile,
        c.email,
        c.created_at
      ORDER BY
        MAX(cr.created_at) DESC NULLS LAST,
        c.created_at DESC
    `);

    const header = [
      "نام",
      "موبایل",
      "ایمیل",
      "تعداد درخواست",
      "آخرین درخواست",
      "تاریخ ثبت مشتری",
    ];

    const rows = result.rows.map((customer) => [
      customer.name,
      customer.mobile,
      customer.email,
      customer.request_count,
      customer.last_request_at,
      customer.created_at,
    ]);

    const csv = [
      header.map(escapeCsv).join(","),
      ...rows.map((row) => row.map(escapeCsv).join(",")),
    ].join("\r\n");

    const csvWithBom = "\uFEFF" + csv;

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="fatesilver-customers.csv"'
    );

    res.status(200).send(csvWithBom);
  } catch (err) {
    next(err);
  }
}
