import { query } from "../../config/db.js";

export async function listAdminNotifications(req, res, next) {
  try {
    const [contactResult, newsResult] = await Promise.all([
      query(`
        SELECT
          id,
          name,
          subject,
          message,
          status,
          created_at
        FROM public.contact_requests
        WHERE status = 'new'
        ORDER BY created_at DESC
        LIMIT 10
      `),

      query(`
        SELECT
          id,
          title,
          summary,
          created_at
        FROM public.news
        WHERE is_published = false
        ORDER BY created_at DESC
        LIMIT 10
      `),
    ]);

    const contactItems = contactResult.rows.map((row) => ({
      id: `contact-${row.id}`,
      title: "درخواست تماس جدید",
      body: `${row.name}${row.subject ? ` — ${row.subject}` : ""}`,
      type: "contact_request",
      created_at: row.created_at,
    }));

    const newsItems = newsResult.rows.map((row) => ({
      id: `news-${row.id}`,
      title: "خبر پیش‌نویس جدید",
      body: row.title,
      type: "news_draft",
      created_at: row.created_at,
    }));

    const items = [...contactItems, ...newsItems]
      .sort((a, b) => {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      })
      .slice(0, 10);

    res.json({ items });
  } catch (error) {
    next(error);
  }
}
