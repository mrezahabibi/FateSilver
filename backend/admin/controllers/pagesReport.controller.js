import { query } from "../../config/db.js";

function parseDate(value) {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date.toISOString();
}

export async function getPagesReport(req, res, next) {
  try {
    const rawFrom = String(req.query.from ?? "").trim();
    const rawTo = String(req.query.to ?? "").trim();

    const from = parseDate(rawFrom);
    const to = parseDate(rawTo);

    const toExclusive = to
      ? new Date(new Date(to).getTime() + 86400000).toISOString()
      : null;

    const [overview, sections, news, products, contacts, contactItems] =
      await Promise.all([
        query(`
          SELECT
            COUNT(*) FILTER (
              WHERE created_at >= CURRENT_DATE
            )::int AS today,
            COUNT(*) FILTER (
              WHERE created_at >= CURRENT_DATE - INTERVAL '6 days'
            )::int AS last_7_days,
            COUNT(*) FILTER (
              WHERE created_at >= CURRENT_DATE - INTERVAL '29 days'
            )::int AS last_30_days,
            COUNT(*)::int AS all_time
          FROM page_views
        `),

        query(`
          SELECT
            path,
            COUNT(*)::int AS views
          FROM page_views
          WHERE path IN (
            '/',
            '/about',
            '/contact',
            '/products',
            '/news',
            '/market'
          )
          GROUP BY path
          ORDER BY views DESC
        `),

        query(`
          SELECT
            n.id,
            n.title,
            n.slug,
            COUNT(pv.id)::int AS views
          FROM news n
          LEFT JOIN page_views pv
            ON pv.path = '/news/' || n.id::text
            OR (
              n.slug IS NOT NULL
              AND pv.path = '/news/' || n.slug
            )
          WHERE n.is_published = true
          GROUP BY n.id, n.title, n.slug, n.created_at
          ORDER BY views DESC, n.created_at DESC
        `),

        query(`
          SELECT
            p.id,
            p.name,
            p.slug,
            COUNT(pv.id)::int AS views
          FROM products p
          LEFT JOIN page_views pv
            ON pv.path = '/products/' || p.id::text
            OR (
              p.slug IS NOT NULL
              AND pv.path = '/products/' || p.slug
            )
          WHERE p.is_active = true
          GROUP BY p.id, p.name, p.slug, p.created_at
          ORDER BY views DESC, p.created_at DESC
        `),

        query(
          `
            SELECT
              COUNT(*)::int AS total,
              COUNT(*) FILTER (
                WHERE status = 'new'
              )::int AS new,
              COUNT(*) FILTER (
                WHERE status = 'contacted'
              )::int AS contacted,
              COUNT(*) FILTER (
                WHERE status = 'closed'
              )::int AS closed
            FROM contact_requests
            WHERE
              ($1::timestamptz IS NULL OR created_at >= $1::timestamptz)
              AND
              ($2::timestamptz IS NULL OR created_at < $2::timestamptz)
          `,
          [from, toExclusive],
        ),

        query(
          `
            SELECT
              cr.id,
              cr.name,
              cr.mobile,
              cr.email,
              cr.subject,
              cr.message,
              cr.product_id,
              cr.status,
              cr.created_at,
              cr.updated_at,
              p.name AS product_name
            FROM contact_requests cr
            LEFT JOIN products p
              ON p.id = cr.product_id
            WHERE
              ($1::timestamptz IS NULL OR cr.created_at >= $1::timestamptz)
              AND
              ($2::timestamptz IS NULL OR cr.created_at < $2::timestamptz)
            ORDER BY cr.created_at DESC
          `,
          [from, toExclusive],
        ),
      ]);

    const sectionMap = Object.fromEntries(
      sections.rows.map((item) => [item.path, item.views]),
    );

    res.json({
      overview: overview.rows[0],

      sections: {
        home: sectionMap["/"] ?? 0,
        about: sectionMap["/about"] ?? 0,
        contact: sectionMap["/contact"] ?? 0,
        products: sectionMap["/products"] ?? 0,
        news: sectionMap["/news"] ?? 0,
        market: sectionMap["/market"] ?? 0,
      },

      news: news.rows,
      products: products.rows,

      contacts: {
        ...contacts.rows[0],
        items: contactItems.rows,
      },

      filters: {
        from: from ?? null,
        to: to ?? null,
      },
    });
  } catch (err) {
    next(err);
  }
}
