import { query } from "../config/db.js";

const PUBLIC_PATHS = new Set([
  "/",
  "/about",
  "/products",
  "/market",
  "/news",
  "/contact",
]);

function isTrackablePath(pathname) {
  if (PUBLIC_PATHS.has(pathname)) return true;

  return (
    /^\/products\/[^/]+$/.test(pathname) ||
    /^\/news\/[^/]+$/.test(pathname)
  );
}

export async function recordPageView(req, res, next) {
  try {
    const pathname = String(req.body?.path ?? "").trim();

    if (!pathname || !pathname.startsWith("/") || !isTrackablePath(pathname)) {
      return res.status(400).json({
        error: {
          code: "INVALID_PAGE_PATH",
          message: "مسیر صفحه نامعتبر است.",
        },
      });
    }

    await query(
      `
        INSERT INTO page_views (
          path,
          ip_address,
          user_agent,
          referrer
        )
        VALUES ($1, $2, $3, $4)
      `,
      [
        pathname,
        req.ip || null,
        req.get("user-agent") || null,
        req.get("referer") || null,
      ],
    );

    res.status(201).json({ success: true });
  } catch (err) {
    next(err);
  }
}
