import {
  listAdminNews,
  getAdminNews,
  createNews,
  updateNews,
  deleteNews,
  setNewsStatus,
  setNewsFeatured,
  setNewsPublished,
} from "../../services/news.service.js";

function getAdminUserId(req) {
  return (
    req.admin?.id ??
    req.adminUser?.id ??
    req.user?.id ??
    null
  );
}

function parseBoolean(value, defaultValue = false) {
  if (value === undefined || value === null) {
    return defaultValue;
  }

  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();

    if (["true", "1", "yes"].includes(normalized)) {
      return true;
    }

    if (["false", "0", "no", ""].includes(normalized)) {
      return false;
    }
  }

  return Boolean(value);
}

function normalizeStatus(value, defaultValue = "draft") {
  const status = String(value ?? defaultValue)
    .trim()
    .toLowerCase();

  if (!["draft", "disabled", "published"].includes(status)) {
    const error = new Error("وضعیت مقاله نامعتبر است.");
    error.statusCode = 400;
    error.code = "NEWS_INVALID_STATUS";
    throw error;
  }

  return status;
}

function normalizeSlug(value, fallbackTitle = "") {
  const source = String(value ?? fallbackTitle)
    .trim()
    .toLowerCase();

  return source
    .replace(/\s+/g, "-")
    .replace(/[^\p{L}\p{N}-]+/gu, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function normalizeCategoryId(value) {
  if (
    value === undefined ||
    value === null ||
    String(value).trim() === ""
  ) {
    return null;
  }

  return String(value).trim();
}

function validateNewsInput(body, { partial = false } = {}) {
  const input = body ?? {};

  if (!partial && !String(input.title ?? "").trim()) {
    const error = new Error("عنوان مقاله الزامی است.");
    error.statusCode = 400;
    error.code = "NEWS_TITLE_REQUIRED";
    throw error;
  }

  if (!partial && !String(input.content ?? "").trim()) {
    const error = new Error("متن مقاله الزامی است.");
    error.statusCode = 400;
    error.code = "NEWS_CONTENT_REQUIRED";
    throw error;
  }

  const title = String(input.title ?? "").trim();
  const content = String(input.content ?? "").trim();

  if (partial && "title" in input && !title) {
    const error = new Error("عنوان مقاله نمی‌تواند خالی باشد.");
    error.statusCode = 400;
    error.code = "NEWS_TITLE_REQUIRED";
    throw error;
  }

  if (partial && "content" in input && !content) {
    const error = new Error("متن مقاله نمی‌تواند خالی باشد.");
    error.statusCode = 400;
    error.code = "NEWS_CONTENT_REQUIRED";
    throw error;
  }

  const result = {
    ...input,
  };

  if (title) {
    result.title = title;
  }

  if (content) {
    result.content = content;
  }

  if (!partial || "slug" in input || "title" in input) {
    result.slug = normalizeSlug(
      input.slug,
      title
    );
  }

  if ("summary" in input) {
    result.summary =
      input.summary == null
        ? null
        : String(input.summary).trim();
  }

  if ("category_id" in input) {
    result.category_id = normalizeCategoryId(
      input.category_id
    );
  }

  // Legacy field — temporarily preserved for compatibility.
  if ("category" in input) {
    result.category =
      input.category == null || input.category === ""
        ? null
        : String(input.category).trim();
  }

  if ("image_url" in input) {
    result.image_url =
      input.image_url == null || input.image_url === ""
        ? null
        : String(input.image_url).trim();
  }

  if ("seo_title" in input) {
    result.seo_title =
      input.seo_title == null || input.seo_title === ""
        ? null
        : String(input.seo_title).trim();
  }

  if ("meta_description" in input) {
    result.meta_description =
      input.meta_description == null ||
      input.meta_description === ""
        ? null
        : String(input.meta_description).trim();
  }

  if ("canonical_url" in input) {
    result.canonical_url =
      input.canonical_url == null ||
      input.canonical_url === ""
        ? null
        : String(input.canonical_url).trim();
  }

  if ("robots_index" in input) {
    result.robots_index = parseBoolean(
      input.robots_index,
      true
    );
  }

  if ("robots_follow" in input) {
    result.robots_follow = parseBoolean(
      input.robots_follow,
      true
    );
  }

  if ("og_title" in input) {
    result.og_title =
      input.og_title == null || input.og_title === ""
        ? null
        : String(input.og_title).trim();
  }

  if ("og_description" in input) {
    result.og_description =
      input.og_description == null ||
      input.og_description === ""
        ? null
        : String(input.og_description).trim();
  }

  if ("og_image" in input) {
    result.og_image =
      input.og_image == null || input.og_image === ""
        ? null
        : String(input.og_image).trim();
  }

  if ("status" in input || !partial) {
    result.status = normalizeStatus(
      input.status,
      "draft"
    );
  }

  if ("is_featured" in input) {
    result.is_featured = parseBoolean(
      input.is_featured,
      false
    );
  }

  if ("published_at" in input) {
    result.published_at =
      input.published_at || null;
  }

  return result;
}

export async function listAdminNewsController(req, res, next) {
  try {
    const items = await listAdminNews();

    res.json({ items });
  } catch (error) {
    next(error);
  }
}

export async function getAdminNewsController(req, res, next) {
  try {
    const item = await getAdminNews(req.params.id);

    if (!item) {
      const error = new Error("مقاله موردنظر پیدا نشد.");
      error.statusCode = 404;
      error.code = "NEWS_NOT_FOUND";
      throw error;
    }

    res.json({ item });
  } catch (error) {
    next(error);
  }
}

export async function createAdminNewsController(req, res, next) {
  try {
    const input = validateNewsInput(req.body);

    const item = await createNews({
      ...input,
      created_by: getAdminUserId(req),
    });

    res.status(201).json({ item });
  } catch (error) {
    next(error);
  }
}

export async function updateAdminNewsController(req, res, next) {
  try {
    const input = validateNewsInput(
      req.body,
      { partial: true }
    );

    const current = await getAdminNews(req.params.id);

    if (!current) {
      const error = new Error("مقاله موردنظر پیدا نشد.");
      error.statusCode = 404;
      error.code = "NEWS_NOT_FOUND";
      throw error;
    }

    const item = await updateNews(req.params.id, {
      title:
        input.title !== undefined
          ? input.title
          : current.title,

      slug:
        input.slug || current.slug,

      summary:
        input.summary !== undefined
          ? input.summary
          : current.summary,

      content:
        input.content !== undefined
          ? input.content
          : current.content,

      category_id:
        input.category_id !== undefined
          ? input.category_id
          : current.category_id,

      // Legacy field — preserved until the migration is fully completed.
      category:
        input.category !== undefined
          ? input.category
          : current.category,

      image_url:
        input.image_url !== undefined
          ? input.image_url
          : current.image_url,

      seo_title:
        input.seo_title !== undefined
          ? input.seo_title
          : current.seo_title,

      meta_description:
        input.meta_description !== undefined
          ? input.meta_description
          : current.meta_description,

      canonical_url:
        input.canonical_url !== undefined
          ? input.canonical_url
          : current.canonical_url,

      robots_index:
        input.robots_index !== undefined
          ? input.robots_index
          : current.robots_index,

      robots_follow:
        input.robots_follow !== undefined
          ? input.robots_follow
          : current.robots_follow,

      og_title:
        input.og_title !== undefined
          ? input.og_title
          : current.og_title,

      og_description:
        input.og_description !== undefined
          ? input.og_description
          : current.og_description,

      og_image:
        input.og_image !== undefined
          ? input.og_image
          : current.og_image,

      status:
        input.status !== undefined
          ? input.status
          : current.status,

      is_featured:
        input.is_featured !== undefined
          ? input.is_featured
          : current.is_featured,

      published_at:
        input.published_at !== undefined
          ? input.published_at
          : current.published_at,
    });

    res.json({ item });
  } catch (error) {
    next(error);
  }
}

export async function deleteAdminNewsController(req, res, next) {
  try {
    const deleted = await deleteNews(req.params.id);

    if (!deleted) {
      const error = new Error("مقاله موردنظر پیدا نشد.");
      error.statusCode = 404;
      error.code = "NEWS_NOT_FOUND";
      throw error;
    }

    res.json({ item: deleted });
  } catch (error) {
    next(error);
  }
}

export async function setAdminNewsStatusController(req, res, next) {
  try {
    const status = normalizeStatus(
      req.body?.status,
      "draft"
    );

    const item = await setNewsStatus(
      req.params.id,
      status
    );

    if (!item) {
      const error = new Error("مقاله موردنظر پیدا نشد.");
      error.statusCode = 404;
      error.code = "NEWS_NOT_FOUND";
      throw error;
    }

    res.json({ item });
  } catch (error) {
    next(error);
  }
}

export async function setAdminNewsFeaturedController(req, res, next) {
  try {
    const isFeatured = parseBoolean(
      req.body?.is_featured,
      false
    );

    const item = await setNewsFeatured(
      req.params.id,
      isFeatured
    );

    if (!item) {
      const error = new Error("مقاله موردنظر پیدا نشد.");
      error.statusCode = 404;
      error.code = "NEWS_NOT_FOUND";
      throw error;
    }

    res.json({ item });
  } catch (error) {
    next(error);
  }
}
export async function setAdminNewsPublishedController(
  req,
  res,
  next
) {
  try {
    const isPublished = parseBoolean(
      req.body?.is_published,
      false
    );

    const item = await setNewsPublished(
      req.params.id,
      isPublished
    );

    if (!item) {
      const error = new Error("مقاله موردنظر پیدا نشد.");
      error.statusCode = 404;
      error.code = "NEWS_NOT_FOUND";
      throw error;
    }

    res.json({ item });
  } catch (error) {
    next(error);
  }
}
