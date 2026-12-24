import { FormEvent, useEffect, useState } from "react";
import {
  ArrowRight,
  ImagePlus,
  Loader2,
  Save,
  Upload,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import AdminPageHeader from "@/admin/components/AdminPageHeader";
import {
  fetchAdminNewsById,
  fetchAdminNewsCategories,
  updateAdminNews,
  uploadAdminNewsImage,
} from "@/api/news";
import { ApiError } from "@/api/client";
import type {
  AdminNewsItem,
  NewsCategory,
  NewsStatus,
} from "@/types/news";

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}

function toDateTimeLocal(value: string | null | undefined): string {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const offset = date.getTimezoneOffset();
  const localDate = new Date(date.getTime() - offset * 60 * 1000);

  return localDate.toISOString().slice(0, 16);
}

export default function NewsEditPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [article, setArticle] = useState<AdminNewsItem | null>(null);
  const [categories, setCategories] = useState<NewsCategory[]>([]);

  const [loading, setLoading] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const [seoTitle, setSeoTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [canonicalUrl, setCanonicalUrl] = useState("");
  const [robotsIndex, setRobotsIndex] = useState(true);
  const [robotsFollow, setRobotsFollow] = useState(true);

  const [ogTitle, setOgTitle] = useState("");
  const [ogDescription, setOgDescription] = useState("");
  const [ogImage, setOgImage] = useState("");

  const [status, setStatus] = useState<NewsStatus>("draft");
  const [isFeatured, setIsFeatured] = useState(false);
  const [publishedAt, setPublishedAt] = useState("");

  useEffect(() => {
    let cancelled = false;

    if (!id) {
      setError("شناسه خبر مشخص نیست.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    fetchAdminNewsById(id)
      .then((response) => {
        if (cancelled) return;

        const item = response.item;

        setArticle(item);

        setTitle(item.title ?? "");
        setSlug(item.slug ?? "");
        setSummary(item.summary ?? "");
        setContent(item.content ?? "");
        setCategoryId(item.category_id ?? "");
        setImageUrl(item.image_url ?? "");

        setSeoTitle(item.seo_title ?? "");
        setMetaDescription(item.meta_description ?? "");
        setCanonicalUrl(item.canonical_url ?? "");
        setRobotsIndex(item.robots_index ?? true);
        setRobotsFollow(item.robots_follow ?? true);

        setOgTitle(item.og_title ?? "");
        setOgDescription(item.og_description ?? "");
        setOgImage(item.og_image ?? "");

        setStatus(item.status);
        setIsFeatured(item.is_featured);
        setPublishedAt(toDateTimeLocal(item.published_at));
      })
      .catch((err: unknown) => {
        if (cancelled) return;

        setError(
          getErrorMessage(
            err,
            "دریافت اطلاعات خبر با خطا مواجه شد.",
          ),
        );
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    let cancelled = false;

    fetchAdminNewsCategories()
      .then((response) => {
        if (cancelled) return;

        setCategories(
          response.items
            .filter((category) => category.is_active)
            .sort(
              (a, b) =>
                a.sort_order - b.sort_order ||
                a.name.localeCompare(b.name),
            ),
        );
      })
      .catch((err: unknown) => {
        if (cancelled) return;

        setError(
          getErrorMessage(
            err,
            "دریافت دسته‌بندی‌ها با خطا مواجه شد.",
          ),
        );
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingCategories(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleImageChange(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    setError(null);
    setUploadingImage(true);

    try {
      const response = await uploadAdminNewsImage(file);

      setImageUrl(response.item.image_url);

      if (!ogImage) {
        setOgImage(response.item.image_url);
      }
    } catch (err: unknown) {
      setError(
        getErrorMessage(
          err,
          "آپلود تصویر با خطا مواجه شد.",
        ),
      );
    } finally {
      setUploadingImage(false);
      event.target.value = "";
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!id) {
      setError("شناسه خبر مشخص نیست.");
      return;
    }

    if (!title.trim()) {
      setError("عنوان خبر الزامی است.");
      return;
    }

    if (!content.trim()) {
      setError("محتوای خبر الزامی است.");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const response = await updateAdminNews(id, {
        title: title.trim(),
        slug: slug.trim() || undefined,
        summary: summary.trim() || null,
        content: content.trim(),
        category_id: categoryId || null,
        image_url: imageUrl.trim() || null,
        seo_title: seoTitle.trim() || null,
        meta_description: metaDescription.trim() || null,
        canonical_url: canonicalUrl.trim() || null,
        robots_index: robotsIndex,
        robots_follow: robotsFollow,
        og_title: ogTitle.trim() || null,
        og_description: ogDescription.trim() || null,
        og_image: ogImage.trim() || imageUrl.trim() || null,
        status,
        is_featured: status === "published" && isFeatured,
        published_at:
          status === "published" && publishedAt
            ? new Date(publishedAt).toISOString()
            : null,
      });

      setArticle(response.item);
      setStatus(response.item.status);
      setIsFeatured(response.item.is_featured);
      setPublishedAt(toDateTimeLocal(response.item.published_at));

      navigate("/admindashboard/news");
    } catch (err: unknown) {
      setError(
        getErrorMessage(
          err,
          "ذخیره تغییرات خبر با خطا مواجه شد.",
        ),
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div dir="rtl">
        <AdminPageHeader
          eyebrow="CONTENT / NEWS"
          title="ویرایش خبر"
          description="در حال دریافت اطلاعات خبر..."
          actions={
            <button
              type="button"
              className="btn-secondary"
              onClick={() => navigate("/admindashboard/news")}
            >
              <ArrowRight size={17} />
              بازگشت
            </button>
          }
        />

        <div className="card-surface flex min-h-[300px] items-center justify-center gap-2 text-sm text-silver-500">
          <Loader2 size={20} className="animate-spin" />
          در حال دریافت اطلاعات خبر...
        </div>
      </div>
    );
  }

  if (!article) {
    return (
      <div dir="rtl">
        <AdminPageHeader
          eyebrow="CONTENT / NEWS"
          title="ویرایش خبر"
          description="خبر موردنظر پیدا نشد."
          actions={
            <button
              type="button"
              className="btn-secondary"
              onClick={() => navigate("/admindashboard/news")}
            >
              <ArrowRight size={17} />
              بازگشت
            </button>
          }
        />

        <div className="rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-4 text-sm text-red-300">
          {error ?? "خبر موردنظر پیدا نشد."}
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl">
      <AdminPageHeader
        eyebrow="CONTENT / NEWS"
        title="ویرایش خبر"
        description={`ویرایش خبر: ${article.title}`}
        actions={
          <button
            type="button"
            className="btn-secondary"
            onClick={() => navigate("/admindashboard/news")}
            disabled={saving}
          >
            <ArrowRight size={17} />
            بازگشت
          </button>
        }
      />

      {error && (
        <div className="mb-6 rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-6">
            <section className="card-surface p-6">
              <h3 className="text-base font-semibold text-silver-100">
                اطلاعات خبر
              </h3>

              <div className="mt-6 space-y-5">
                <div>
                  <label className="mb-2 block text-sm text-silver-300">
                    عنوان
                  </label>

                  <input
                    value={title}
                    onChange={(event) =>
                      setTitle(event.target.value)
                    }
                    className="w-full rounded-xl border border-white/10 bg-ink-950 px-4 py-3 text-sm text-silver-100 outline-none focus:border-silver-400/50"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-silver-300">
                    Slug
                  </label>

                  <input
                    dir="ltr"
                    value={slug}
                    onChange={(event) =>
                      setSlug(event.target.value)
                    }
                    className="w-full rounded-xl border border-white/10 bg-ink-950 px-4 py-3 text-left text-sm text-silver-100 outline-none focus:border-silver-400/50"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-silver-300">
                    خلاصه
                  </label>

                  <textarea
                    rows={4}
                    value={summary}
                    onChange={(event) =>
                      setSummary(event.target.value)
                    }
                    className="w-full resize-none rounded-xl border border-white/10 bg-ink-950 px-4 py-3 text-sm leading-7 text-silver-100 outline-none focus:border-silver-400/50"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-silver-300">
                    محتوای خبر
                  </label>

                  <textarea
                    rows={18}
                    value={content}
                    onChange={(event) =>
                      setContent(event.target.value)
                    }
                    className="w-full resize-y rounded-xl border border-white/10 bg-ink-950 px-4 py-3 text-sm leading-8 text-silver-100 outline-none focus:border-silver-400/50"
                  />
                </div>
              </div>
            </section>

            <section className="card-surface p-6">
              <h3 className="text-base font-semibold text-silver-100">
                تنظیمات SEO
              </h3>

              <div className="mt-6 space-y-5">
                <div>
                  <label className="mb-2 block text-sm text-silver-300">
                    SEO Title
                  </label>

                  <input
                    value={seoTitle}
                    onChange={(event) =>
                      setSeoTitle(event.target.value)
                    }
                    className="w-full rounded-xl border border-white/10 bg-ink-950 px-4 py-3 text-sm text-silver-100 outline-none focus:border-silver-400/50"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-silver-300">
                    Meta Description
                  </label>

                  <textarea
                    rows={4}
                    value={metaDescription}
                    onChange={(event) =>
                      setMetaDescription(event.target.value)
                    }
                    className="w-full resize-none rounded-xl border border-white/10 bg-ink-950 px-4 py-3 text-sm leading-7 text-silver-100 outline-none focus:border-silver-400/50"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-silver-300">
                    Canonical URL
                  </label>

                  <input
                    dir="ltr"
                    value={canonicalUrl}
                    onChange={(event) =>
                      setCanonicalUrl(event.target.value)
                    }
                    className="w-full rounded-xl border border-white/10 bg-ink-950 px-4 py-3 text-left text-sm text-silver-100 outline-none focus:border-silver-400/50"
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-ink-950 p-4">
                    <span className="text-sm text-silver-200">
                      Index صفحه
                    </span>

                    <input
                      type="checkbox"
                      checked={robotsIndex}
                      onChange={(event) =>
                        setRobotsIndex(event.target.checked)
                      }
                      className="h-4 w-4 accent-silver-200"
                    />
                  </label>

                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-ink-950 p-4">
                    <span className="text-sm text-silver-200">
                      Follow لینک‌ها
                    </span>

                    <input
                      type="checkbox"
                      checked={robotsFollow}
                      onChange={(event) =>
                        setRobotsFollow(event.target.checked)
                      }
                      className="h-4 w-4 accent-silver-200"
                    />
                  </label>
                </div>

                <div className="border-t border-white/10 pt-5">
                  <div className="mb-4 text-sm font-medium text-silver-200">
                    Open Graph
                  </div>

                  <div className="space-y-4">
                    <input
                      value={ogTitle}
                      onChange={(event) =>
                        setOgTitle(event.target.value)
                      }
                      placeholder="OG Title"
                      className="w-full rounded-xl border border-white/10 bg-ink-950 px-4 py-3 text-sm text-silver-100 outline-none focus:border-silver-400/50"
                    />

                    <textarea
                      rows={3}
                      value={ogDescription}
                      onChange={(event) =>
                        setOgDescription(event.target.value)
                      }
                      placeholder="OG Description"
                      className="w-full resize-none rounded-xl border border-white/10 bg-ink-950 px-4 py-3 text-sm leading-7 text-silver-100 outline-none focus:border-silver-400/50"
                    />

                    <input
                      dir="ltr"
                      value={ogImage}
                      onChange={(event) =>
                        setOgImage(event.target.value)
                      }
                      placeholder="OG Image URL"
                      className="w-full rounded-xl border border-white/10 bg-ink-950 px-4 py-3 text-left text-sm text-silver-100 outline-none focus:border-silver-400/50"
                    />
                  </div>
                </div>
              </div>
            </section>
          </div>

          <aside className="space-y-6">
            <section className="card-surface p-6">
              <h3 className="text-base font-semibold text-silver-100">
                انتشار
              </h3>

              <div className="mt-5">
                <label className="mb-2 block text-sm text-silver-300">
                  وضعیت
                </label>

                <select
                  value={status}
                  onChange={(event) =>
                    setStatus(event.target.value as NewsStatus)
                  }
                  className="w-full rounded-xl border border-white/10 bg-ink-950 px-4 py-3 text-sm text-silver-200 outline-none"
                >
                  <option value="draft">پیش‌نویس</option>
                  <option value="disabled">غیرفعال</option>
                  <option value="published">منتشر شده</option>
                </select>
              </div>

              <div className="mt-5">
                <label className="mb-2 block text-sm text-silver-300">
                  دسته‌بندی
                </label>

                <select
                  value={categoryId}
                  onChange={(event) =>
                    setCategoryId(event.target.value)
                  }
                  disabled={loadingCategories}
                  className="w-full rounded-xl border border-white/10 bg-ink-950 px-4 py-3 text-sm text-silver-200 outline-none disabled:opacity-50"
                >
                  <option value="">
                    بدون دسته‌بندی
                  </option>

                  {categories.map((category) => (
                    <option
                      key={category.id}
                      value={category.id}
                    >
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              {status === "published" && (
                <>
                  <label className="mt-5 flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-ink-950 p-4">
                    <span className="text-sm text-silver-200">
                      نمایش در اخبار منتخب
                    </span>

                    <input
                      type="checkbox"
                      checked={isFeatured}
                      onChange={(event) =>
                        setIsFeatured(event.target.checked)
                      }
                      className="h-4 w-4 accent-silver-200"
                    />
                  </label>

                  <div className="mt-5">
                    <label className="mb-2 block text-sm text-silver-300">
                      زمان انتشار
                    </label>

                    <input
                      type="datetime-local"
                      value={publishedAt}
                      onChange={(event) =>
                        setPublishedAt(event.target.value)
                      }
                      className="w-full rounded-xl border border-white/10 bg-ink-950 px-4 py-3 text-sm text-silver-200 outline-none"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={saving || uploadingImage}
                className="btn-primary mt-6 w-full disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <Loader2
                    size={17}
                    className="animate-spin"
                  />
                ) : (
                  <Save size={17} />
                )}

                {saving
                  ? "در حال ذخیره..."
                  : "ذخیره تغییرات"}
              </button>
            </section>

            <section className="card-surface p-6">
              <h3 className="text-base font-semibold text-silver-100">
                تصویر شاخص
              </h3>

              <div className="mt-5 overflow-hidden rounded-xl border border-white/10 bg-ink-950">
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={title || "تصویر شاخص"}
                    className="aspect-video w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-video items-center justify-center text-silver-600">
                    <ImagePlus size={32} />
                  </div>
                )}
              </div>

              <label className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm text-silver-300 transition hover:bg-white/5">
                {uploadingImage ? (
                  <Loader2
                    size={17}
                    className="animate-spin"
                  />
                ) : (
                  <Upload size={17} />
                )}

                {uploadingImage
                  ? "در حال آپلود..."
                  : "تغییر تصویر"}

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  disabled={uploadingImage}
                  className="hidden"
                />
              </label>

              {imageUrl && (
                <input
                  dir="ltr"
                  value={imageUrl}
                  onChange={(event) =>
                    setImageUrl(event.target.value)
                  }
                  className="mt-4 w-full rounded-xl border border-white/10 bg-ink-950 px-3 py-2 text-xs text-silver-400 outline-none focus:border-silver-400/50"
                />
              )}
            </section>

            <section className="card-surface p-6">
              <h3 className="text-base font-semibold text-silver-100">
                آدرس عمومی
              </h3>

              <div
                className="mt-4 rounded-xl border border-white/10 bg-ink-950 p-4 text-left text-xs text-silver-500"
                dir="ltr"
              >
                https://fatesilver.ir/news/
                {slug || "news-slug"}
              </div>
            </section>
          </aside>
        </div>
      </form>
    </div>
  );
}
