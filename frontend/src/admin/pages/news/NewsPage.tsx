import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Edit3,
  Eye,
  Loader2,
  Minus,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import AdminPageHeader from "@/admin/components/AdminPageHeader";
import {
  createAdminNewsCategory,
  deleteAdminNews,
  deleteAdminNewsCategory,
  fetchAdminNews,
  fetchAdminNewsCategories,
  setAdminNewsFeatured,
  setAdminNewsStatus,
  updateAdminNewsCategory,
} from "@/api/news";
import { ApiError } from "@/api/client";
import type {
  AdminNewsItem,
  NewsCategory,
  NewsStatus,
} from "@/types/news";

function formatDate(value: string | null | undefined): string {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "خطایی در دریافت اطلاعات رخ داده است.";
}

function getStatusLabel(status: NewsStatus): string {
  switch (status) {
    case "published":
      return "منتشر شده";
    case "disabled":
      return "غیرفعال";
    case "draft":
    default:
      return "پیش‌نویس";
  }
}

function getStatusClasses(status: NewsStatus): string {
  switch (status) {
    case "published":
      return "border-emerald-400/20 bg-emerald-400/10 text-emerald-300";

    case "disabled":
      return "border-red-400/20 bg-red-400/10 text-red-300";

    case "draft":
    default:
      return "border-amber-400/20 bg-amber-400/10 text-amber-300";
  }
}

function createCategorySlug(name: string): string {
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[\u200c\u200f\u202a-\u202e]/g, "")
    .replace(/\s+/g, "-")
    .replace(/[^\p{L}\p{N}\-_]+/gu, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return slug || `category-${Date.now()}`;
}

export default function NewsPage() {
  const navigate = useNavigate();

  const [items, setItems] = useState<AdminNewsItem[]>([]);
  const [categories, setCategories] = useState<NewsCategory[]>([]);

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | NewsStatus>("all");

  const [loading, setLoading] = useState(true);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [statusChangingId, setStatusChangingId] = useState<string | null>(
    null,
  );
  const [featuredChangingId, setFeaturedChangingId] = useState<string | null>(
    null,
  );

  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] =
    useState<NewsCategory | null>(null);
  const [categoryName, setCategoryName] = useState("");
  const [categorySortOrder, setCategorySortOrder] = useState("1");
  const [categorySaving, setCategorySaving] = useState(false);
  const [categoryDeletingId, setCategoryDeletingId] = useState<string | null>(
    null,
  );

  const loadNews = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetchAdminNews();
      setItems(response.items);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  const loadCategories = useCallback(async () => {
    setCategoriesLoading(true);

    try {
      const response = await fetchAdminNewsCategories();

      setCategories(
        [...response.items].sort(
          (a, b) => a.sort_order - b.sort_order,
        ),
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setCategoriesLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNews();
    void loadCategories();
  }, [loadNews, loadCategories]);

  const filteredItems = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return items.filter((item) => {
      const matchesQuery =
        !normalized ||
        item.title.toLowerCase().includes(normalized) ||
        item.slug.toLowerCase().includes(normalized);

      const matchesStatus =
        status === "all" || item.status === status;

      return matchesQuery && matchesStatus;
    });
  }, [items, query, status]);

  const publishedCount = useMemo(
    () => items.filter((item) => item.status === "published").length,
    [items],
  );

  const disabledCount = useMemo(
    () => items.filter((item) => item.status === "disabled").length,
    [items],
  );

  const draftCount = useMemo(
    () => items.filter((item) => item.status === "draft").length,
    [items],
  );

  const openCreateCategoryModal = () => {
    setEditingCategory(null);
    setCategoryName("");

    const nextSortOrder =
      categories.length > 0
        ? Math.max(...categories.map((item) => item.sort_order)) + 1
        : 1;

    setCategorySortOrder(String(nextSortOrder));
    setCategoryModalOpen(true);
  };

  const openEditCategoryModal = (category: NewsCategory) => {
    setEditingCategory(category);
    setCategoryName(category.name);
    setCategorySortOrder(String(category.sort_order));
    setCategoryModalOpen(true);
  };

  const closeCategoryModal = () => {
    if (categorySaving) return;

    setCategoryModalOpen(false);
    setEditingCategory(null);
    setCategoryName("");
    setCategorySortOrder("1");
  };

  const saveCategory = async () => {
    const name = categoryName.trim();
    const sortOrder = Number(categorySortOrder);

    if (!name) {
      setError("نام دسته‌بندی را وارد کنید.");
      return;
    }

    if (!Number.isInteger(sortOrder) || sortOrder < 1) {
      setError("ترتیب نمایش باید یک عدد صحیح بزرگ‌تر از صفر باشد.");
      return;
    }

    setCategorySaving(true);
    setError(null);

    try {
      if (editingCategory) {
        const response = await updateAdminNewsCategory(
          editingCategory.id,
          {
            name,
            slug: editingCategory.slug,
            sort_order: sortOrder,
          },
        );

        setCategories((current) =>
          current
            .map((category) =>
              category.id === editingCategory.id
                ? response.item
                : category,
            )
            .sort((a, b) => a.sort_order - b.sort_order),
        );
      } else {
        const response = await createAdminNewsCategory({
          name,
          slug: createCategorySlug(name),
          sort_order: sortOrder,
        });

        setCategories((current) =>
          [...current, response.item].sort(
            (a, b) => a.sort_order - b.sort_order,
          ),
        );
      }

      setCategoryModalOpen(false);
      setEditingCategory(null);
      setCategoryName("");
      setCategorySortOrder("1");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setCategorySaving(false);
    }
  };

  const deleteCategory = async (category: NewsCategory) => {
    if (
      !window.confirm(
        `${category.name} را برای حذف انتخاب کرده‌اید. آیا از حذف این دسته‌بندی مطمئن هستید؟`,
      )
    ) {
      return;
    }

    setCategoryDeletingId(category.id);
    setError(null);

    try {
      await deleteAdminNewsCategory(category.id);

      setCategories((current) =>
        current.filter((item) => item.id !== category.id),
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setCategoryDeletingId(null);
    }
  };

  const deleteNews = async (id: string) => {
    const item = items.find((current) => current.id === id);

    if (!item) return;

    if (
      !window.confirm(
        `${item.title} را برای حذف انتخاب کرده‌اید. آیا از حذف این خبر مطمئن هستید؟`,
      )
    ) {
      return;
    }

    setDeletingId(id);
    setError(null);

    try {
      await deleteAdminNews(id);

      setItems((current) =>
        current.filter((newsItem) => newsItem.id !== id),
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  };

  const changeFeatured = async (item: AdminNewsItem) => {
    if (item.status !== "published") {
      return;
    }

    const nextFeatured = !item.is_featured;

    if (nextFeatured) {
      const featuredCount = items.filter(
        (newsItem) =>
          newsItem.status === "published" &&
          newsItem.is_featured,
      ).length;

      if (featuredCount >= 3) {
        setError("\u062d\u062f\u0627\u06a9\u062b\u0631 \u06f3 \u062e\u0628\u0631 \u0645\u06cc\u200c\u062a\u0648\u0627\u0646\u0646\u062f \u0645\u0646\u062a\u062e\u0628 \u0628\u0627\u0634\u0646\u062f.");
        return;
      }
    }

    setFeaturedChangingId(item.id);
    setError(null);

    try {
      const response = await setAdminNewsFeatured(
        item.id,
        nextFeatured,
      );

      setItems((current) =>
        current.map((newsItem) =>
          newsItem.id === item.id ? response.item : newsItem,
        ),
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setFeaturedChangingId(null);
    }
  };

  const changeStatus = async (
    item: AdminNewsItem,
    nextStatus: NewsStatus,
  ) => {
    if (item.status === nextStatus) {
      return;
    }

    setStatusChangingId(item.id);
    setError(null);

    try {
      const response = await setAdminNewsStatus(
        item.id,
        nextStatus,
      );

      setItems((current) =>
        current.map((newsItem) =>
          newsItem.id === item.id ? response.item : newsItem,
        ),
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setStatusChangingId(null);
    }
  };

  return (
    <div dir="rtl">
      <AdminPageHeader
        eyebrow="CONTENT / NEWS"
        title="مدیریت اخبار"
        description="مدیریت اخبار، دسته‌بندی‌ها و وضعیت انتشار محتوای خبری."
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                void loadNews();
                void loadCategories();
              }}
              disabled={loading || categoriesLoading}
              className="btn-secondary"
              title="به‌روزرسانی"
            >
              <RefreshCw
                size={17}
                className={
                  loading || categoriesLoading
                    ? "animate-spin"
                    : ""
                }
              />
              به‌روزرسانی
            </button>

            <button
              type="button"
              className="btn-primary"
              onClick={() => navigate("/admindashboard/news/new")}
            >
              <Plus size={17} />
              افزودن خبر
            </button>
          </div>
        }
      />

      {error && (
        <div className="mb-6 flex flex-col gap-3 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300 sm:flex-row sm:items-center sm:justify-between">
          <span>{error}</span>

          <button
            type="button"
            onClick={() => {
              void loadNews();
              void loadCategories();
            }}
            className="rounded-lg border border-red-400/20 px-3 py-2 text-xs transition hover:bg-red-400/10"
          >
            تلاش مجدد
          </button>
        </div>
      )}

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card-surface p-5">
          <div className="text-xs text-silver-500">کل اخبار</div>
          <div className="mt-2 text-2xl font-bold text-silver-50">
            {items.length.toLocaleString("fa-IR")}
          </div>
        </div>

        <div className="card-surface p-5">
          <div className="text-xs text-silver-500">منتشر شده</div>
          <div className="mt-2 text-2xl font-bold text-emerald-300">
            {publishedCount.toLocaleString("fa-IR")}
          </div>
        </div>

        <div className="card-surface p-5">
          <div className="text-xs text-silver-500">پیش‌نویس</div>
          <div className="mt-2 text-2xl font-bold text-amber-300">
            {draftCount.toLocaleString("fa-IR")}
          </div>
        </div>

        <div className="card-surface p-5">
          <div className="text-xs text-silver-500">غیرفعال</div>
          <div className="mt-2 text-2xl font-bold text-red-300">
            {disabledCount.toLocaleString("fa-IR")}
          </div>
        </div>
      </div>

      <div className="card-surface mb-6 p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-silver-100">
              دسته‌بندی‌ها
            </h2>
            <p className="mt-1 text-xs text-silver-600">
              مدیریت و مرتب‌سازی دسته‌بندی‌های اخبار منتشر شده.
            </p>
          </div>
        </div>

        {categoriesLoading ? (
          <div className="flex items-center justify-center gap-2 py-5 text-sm text-silver-500">
            <Loader2 size={17} className="animate-spin" />
            در حال بارگذاری دسته‌بندی‌ها...
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((category) => {
              const isDeleting =
                categoryDeletingId === category.id;

              return (
                <div
                  key={category.id}
                  className="flex items-center gap-1 rounded-xl border border-white/10 bg-ink-950 px-2 py-1.5"
                >
                  <span className="px-2 text-sm text-silver-200">
                    {category.name}
                  </span>

                  <span className="min-w-6 text-center text-[10px] text-silver-600">
                    {category.sort_order.toLocaleString("fa-IR")}
                  </span>

                  <button
                    type="button"
                    title="حذف دسته‌بندی"
                    disabled={isDeleting}
                    onClick={() => void deleteCategory(category)}
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-silver-500 transition hover:bg-red-500/10 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isDeleting ? (
                      <Loader2
                        size={15}
                        className="animate-spin"
                      />
                    ) : (
                      <Minus size={16} />
                    )}
                  </button>

                  <button
                    type="button"
                    title="ویرایش دسته‌بندی"
                    disabled={isDeleting}
                    onClick={() =>
                      openEditCategoryModal(category)
                    }
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-silver-500 transition hover:bg-white/5 hover:text-silver-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Edit3 size={15} />
                  </button>
                </div>
              );
            })}

            <button
              type="button"
              onClick={openCreateCategoryModal}
              className="flex items-center gap-1.5 rounded-xl border border-dashed border-white/15 px-3 py-2 text-sm text-silver-500 transition hover:border-silver-400/40 hover:bg-white/5 hover:text-silver-100"
            >
              <Plus size={16} />
              افزودن دسته‌بندی
            </button>
          </div>
        )}
      </div>

      <div className="card-surface mb-6 p-4">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-silver-500"
            />

            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="جستجو در عنوان یا Slug..."
              className="w-full rounded-xl border border-white/10 bg-ink-950 py-3 pr-10 pl-4 text-sm text-silver-100 outline-none transition focus:border-silver-400/50"
            />
          </div>

          <select
            value={status}
            onChange={(event) =>
              setStatus(
                event.target.value as "all" | NewsStatus,
              )
            }
            className="rounded-xl border border-white/10 bg-ink-950 px-4 py-3 text-sm text-silver-200 outline-none"
          >
            <option value="all">همه وضعیت‌ها</option>
            <option value="published">منتشر شده</option>
            <option value="draft">پیش‌نویس</option>
            <option value="disabled">غیرفعال</option>
          </select>
        </div>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-right text-sm">
            <thead className="border-b border-white/10 bg-white/[0.02] text-xs text-silver-500">
              <tr>
                <th className="px-5 py-4 font-medium">خبر</th>
                <th className="px-5 py-4 font-medium">دسته‌بندی</th>
                <th className="px-5 py-4 font-medium">نویسنده</th>
                <th className="px-5 py-4 font-medium">وضعیت</th>
                <th className="px-5 py-4 font-medium">بازدید</th>
                <th className="px-5 py-4 font-medium">تاریخ</th>
                <th className="px-5 py-4 font-medium">عملیات</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-16 text-center text-silver-500"
                  >
                    <div className="flex items-center justify-center gap-2">
                      <Loader2
                        size={18}
                        className="animate-spin"
                      />
                      در حال بارگذاری...
                    </div>
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-16 text-center text-silver-500"
                  >
                    {items.length === 0
                      ? "هنوز خبری ثبت نشده است."
                      : "خبری با این فیلتر پیدا نشد."}
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const isDeleting = deletingId === item.id;
                  const isChangingStatus =
                    statusChangingId === item.id;

                  return (
                    <tr
                      key={item.id}
                      className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {item.image_url ? (
                            <img
                              src={item.image_url}
                              alt={item.title}
                              className="h-12 w-16 rounded-lg border border-white/10 object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-16 items-center justify-center rounded-lg border border-white/10 bg-white/[0.02] text-[10px] text-silver-600">
                              بدون تصویر
                            </div>
                          )}

                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <div className="max-w-[330px] truncate font-semibold text-silver-100">
                                {item.title}
                              </div>

                              <button
                                type="button"
                                onClick={() => void changeFeatured(item)}
                                disabled={
                                  item.status !== "published" ||
                                  featuredChangingId === item.id ||
                                  isChangingStatus ||
                                  isDeleting
                                }
                                title={
                                  item.status !== "published"
                                    ? "\u0641\u0642\u0637 \u062e\u0628\u0631\u0647\u0627\u06cc \u0645\u0646\u062a\u0634\u0631\u0634\u062f\u0647 \u0645\u06cc\u200c\u062a\u0648\u0627\u0646\u0646\u062f \u0645\u0646\u062a\u062e\u0628 \u0634\u0648\u0646\u062f"
                                    : item.is_featured
                                      ? "\u062d\u0630\u0641 \u0627\u0632 \u0645\u0646\u062a\u062e\u0628\u200c\u0647\u0627"
                                      : "\u0627\u0641\u0632\u0648\u062f\u0646 \u0628\u0647 \u0645\u0646\u062a\u062e\u0628\u200c\u0647\u0627"
                                }
                                aria-label={
                                  item.is_featured
                                    ? "\u062d\u0630\u0641 \u0627\u0632 \u0645\u0646\u062a\u062e\u0628\u200c\u0647\u0627"
                                    : "\u0627\u0641\u0632\u0648\u062f\u0646 \u0628\u0647 \u0645\u0646\u062a\u062e\u0628\u200c\u0647\u0627"
                                }
                                className={[
                                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition",
                                  item.status !== "published"
                                    ? "cursor-not-allowed border-white/5 text-silver-800"
                                    : item.is_featured
                                      ? "border-yellow-400/20 bg-yellow-400/10 text-yellow-300 hover:bg-yellow-400/15"
                                      : "border-white/10 text-silver-600 hover:border-yellow-400/20 hover:bg-yellow-400/10 hover:text-yellow-300",
                                  featuredChangingId === item.id
                                    ? "opacity-60"
                                    : "",
                                ].join(" ")}
                              >
                                {featuredChangingId === item.id ? (
                                  <Loader2
                                    size={14}
                                    className="animate-spin"
                                  />
                                ) : (
                                  <Star
                                    size={15}
                                    fill={
                                      item.is_featured
                                        ? "currentColor"
                                        : "none"
                                    }
                                  />
                                )}
                              </button>
                            </div>

                            <div className="mt-1 max-w-[360px] truncate text-xs text-silver-600">
                              /news/{item.slug}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-silver-400">
                        {item.category || "—"}
                      </td>

                      <td className="px-5 py-4 text-silver-500">
                        {item.created_by || "—"}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <span
                            className={[
                              "inline-flex rounded-full border px-3 py-1 text-xs",
                              getStatusClasses(item.status),
                            ].join(" ")}
                          >
                            {getStatusLabel(item.status)}
                          </span>

                          {isChangingStatus && (
                            <Loader2
                              size={14}
                              className="animate-spin text-silver-500"
                            />
                          )}
                        </div>
                      </td>

                      <td className="px-5 py-4 text-silver-500">
                        —
                      </td>

                      <td className="px-5 py-4 text-silver-500">
                        {formatDate(
                          item.published_at ?? item.created_at,
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1">
                          {item.status === "published" ? (
                            <button
                              type="button"
                              title="مشاهده خبر"
                              onClick={() =>
                                navigate(`/news/${item.slug}`)
                              }
                              className="rounded-lg p-2 text-silver-500 transition hover:bg-white/5 hover:text-silver-100"
                            >
                              <Eye size={17} />
                            </button>
                          ) : (
                            <span
                              title="این خبر منتشر نشده و قابل مشاهده نیست"
                              className="cursor-not-allowed rounded-lg p-2 text-silver-800"
                            >
                              <Eye size={17} />
                            </span>
                          )}

                          <button
                            type="button"
                            title="ویرایش"
                            onClick={() =>
                              navigate(`/admindashboard/news/${item.id}`)
                            }
                            disabled={
                              isDeleting || isChangingStatus
                            }
                            className="rounded-lg p-2 text-silver-500 transition hover:bg-white/5 hover:text-silver-100 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Edit3 size={17} />
                          </button>

                          <select
                            value={item.status}
                            disabled={
                              isDeleting || isChangingStatus
                            }
                            onChange={(event) =>
                              void changeStatus(
                                item,
                                event.target.value as NewsStatus,
                              )
                            }
                            className={[
                              "rounded-lg border border-white/10 bg-ink-950 px-2 py-2 text-xs text-silver-300 outline-none transition focus:border-silver-400/40",
                              isChangingStatus
                                ? "opacity-50"
                                : "",
                            ].join(" ")}
                             title="تغییر وضعیت"
                          >
                            <option value="draft">
                              پیش‌نویس
                            </option>
                            <option value="disabled">
                              غیرفعال
                            </option>
                            <option value="published">
                              منتشر شده
                            </option>
                          </select>

                          <button
                            type="button"
                            title="حذف"
                            disabled={
                              isDeleting || isChangingStatus
                            }
                            onClick={() =>
                              void deleteNews(item.id)
                            }
                            className="rounded-lg p-2 text-silver-600 transition hover:bg-red-500/10 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isDeleting ? (
                              <Loader2
                                size={17}
                                className="animate-spin"
                              />
                            ) : (
                              <Trash2 size={17} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {categoryModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeCategoryModal();
            }
          }}
        >
          <div
            dir="rtl"
            className="w-full max-w-md rounded-2xl border border-white/10 bg-ink-900 p-6 shadow-2xl"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-silver-50">
                  {editingCategory
                    ? "ویرایش دسته‌بندی"
                    : "افزودن دسته‌بندی"
                  }
                </h3>

                <p className="mt-1 text-xs text-silver-600">
                  نام دسته‌بندی را وارد کنید.
                </p>
              </div>

              <button
                type="button"
                onClick={closeCategoryModal}
                disabled={categorySaving}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-silver-500 transition hover:bg-white/5 hover:text-silver-100 disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-sm text-silver-300">
                  نام دسته‌بندی
                </label>

                <input
                  autoFocus
                  value={categoryName}
                  onChange={(event) =>
                    setCategoryName(event.target.value)
                  }
                  onKeyDown={(event) => {
                    if (
                      event.key === "Enter" &&
                      !categorySaving
                    ) {
                      void saveCategory();
                    }
                  }}
                  placeholder="مثلاً اخبار بازار"
                  className="w-full rounded-xl border border-white/10 bg-ink-950 px-4 py-3 text-sm text-silver-100 outline-none transition placeholder:text-silver-700 focus:border-silver-400/50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-silver-300">
                  بدون تصویر
                </label>

                <input
                  type="number"
                  min="1"
                  step="1"
                  value={categorySortOrder}
                  onChange={(event) =>
                    setCategorySortOrder(event.target.value)
                  }
                  className="w-full rounded-xl border border-white/10 bg-ink-950 px-4 py-3 text-sm text-silver-100 outline-none transition focus:border-silver-400/50"
                />

                <p className="mt-2 text-xs text-silver-700">
                عدد بزرگ‌تر، نمایش پایین‌تر.
                </p>
              </div>
            </div>

            <div className="mt-7 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={closeCategoryModal}
                disabled={categorySaving}
                className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-silver-400 transition hover:bg-white/5 hover:text-silver-100 disabled:opacity-50"
              >
                انصراف
              </button>

              <button
                type="button"
                onClick={() => void saveCategory()}
                disabled={categorySaving}
                className="btn-primary min-w-[110px] justify-center"
              >
                {categorySaving ? (
                  <>
                    <Loader2
                      size={16}
                      className="animate-spin"
                    />
                    در حال ذخیره...
                  </>
                ) : (
                  <>
                    {editingCategory ? (
                      <Edit3 size={16} />
                    ) : (
                      <Plus size={16} />
                    )}

                    {editingCategory ? "ویرایش دسته‌بندی" : "افزودن دسته‌بندی"}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
