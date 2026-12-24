import { useEffect, useState } from "react";
import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import TimePicker from "react-multi-date-picker/plugins/time_picker";

import {
  Edit3,
  Image as ImageIcon,
  MoreVertical,
  Package,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";

import AdminPageHeader from "@/admin/components/AdminPageHeader";
import { apiClient } from "@/api/client";

type ProductStatus = "published" | "draft";
type ScheduleMode = "always" | "scheduled";

type ScheduleSettings = {
  mode: ScheduleMode;
  startAt: string;
  endAt: string;
  hasEnd: boolean;
};

type Product = {
  id: string;
  slug: string;
  imageUrl: string | null;
  name: string;
  category: string;
  categoryId: string;
  purity: string;
  weight: string;
  description: string;
  status: ProductStatus;
  isActive: boolean;
  schedule: ScheduleSettings;
};

type Category = {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
  is_active: boolean;
};
type ApiProduct = {
  id: string;
  slug: string;
  name: string;
  category: string | null;
  category_id: string | null;
  weight_grams: string | number | null;
  purity: string | null;
  short_description: string | null;
  description: string | null;
  specifications?: Record<string, unknown>;
  image_url?: string | null;
  is_active: boolean;
  is_published: boolean;
  schedule_start_at: string | null;
  schedule_end_at: string | null;
  created_at: string;
  updated_at: string;
};

const pad2 = (value: number) => String(value).padStart(2, "0");

const formatLocalDateTime = (date: Date) =>
  date.getFullYear() +
  "-" +
  pad2(date.getMonth() + 1) +
  "-" +
  pad2(date.getDate()) +
  "T" +
  pad2(date.getHours()) +
  ":" +
  pad2(date.getMinutes());

const parseLocalDateTime = (value: string) => {
  if (!value) return null;

  const [datePart, timePart] = value.split("T");
  if (!datePart || !timePart) return null;

  const [year, month, day] = datePart.split("-").map(Number);
  const [hour, minute] = timePart.split(":").map(Number);

  const date = new Date(year, month - 1, day, hour, minute);

  return Number.isNaN(date.getTime()) ? null : date;
};

const toLocalDateTime = (value: string | null) => {
  if (!value) return "";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? ""
    : formatLocalDateTime(date);
};

const formatWeight = (value: string | number | null) => {
  if (value === null || value === undefined || value === "") return "";

  const number = Number(value);

  if (!Number.isFinite(number)) return String(value);

  return `${new Intl.NumberFormat("fa-IR").format(number)} گرم`;
};

const normalizeDigits = (value: string) =>
  value
    .replace(/[۰-۹]/g, (digit) =>
      String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)),
    )
    .replace(/[٠-٩]/g, (digit) =>
      String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)),
    );

const parseWeightGrams = (value: string) => {
  const normalized = normalizeDigits(value.trim().toLowerCase());

  if (!normalized) return null;

  const numberMatch = normalized.match(/[\d]+(?:[.,]\d+)?/);

  if (!numberMatch) return null;

  const number = Number(numberMatch[0].replace(",", "."));

  if (!Number.isFinite(number)) return null;

  if (
    normalized.includes("کیلو") ||
    normalized.includes("kg")
  ) {
    return number * 1000;
  }

  return number;
};

const productFromApi = (item: ApiProduct): Product => ({
  id: item.id,
  slug: item.slug,
  imageUrl: item.image_url ?? null,
  name: item.name,
  category: item.category ?? "",
    categoryId: item.category_id ?? "",
  purity: item.purity ?? "",
  weight: formatWeight(item.weight_grams),
  description:
    item.description ??
    item.short_description ??
    "",
  status: item.is_published ? "published" : "draft",
  isActive: item.is_active,
  schedule: {
    mode:
      item.schedule_start_at || item.schedule_end_at
        ? "scheduled"
        : "always",
    startAt: toLocalDateTime(item.schedule_start_at),
    endAt: toLocalDateTime(item.schedule_end_at),
    hasEnd: Boolean(item.schedule_end_at),
  },
});

const emptyProduct: Product = {
  id: "",
  slug: "",
  imageUrl: null,
  name: "",
  category: "",
  categoryId: "",
  purity: "999",
  weight: "",
  description: "",
  status: "draft",
  isActive: true,
  schedule: {
    mode: "always",
    startAt: "",
    endAt: "",
    hasEnd: false,
  },
};
export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
const [scheduleProductId, setScheduleProductId] = useState<string | null>(null);
  const [actionMenuProductId, setActionMenuProductId] = useState<string | null>(null);
const [scheduleDraft, setScheduleDraft] = useState<ScheduleSettings>({
  mode: "always",
  startAt: "",
  endAt: "",
  hasEnd: false,
});
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ProductStatus>(
    "all",
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<Product>(emptyProduct);
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadProducts = async () => {
      try {
        setLoading(true);
        setLoadError("");

        const [productsResponse, categoriesResponse] = await Promise.all([
        apiClient.get<{ items: ApiProduct[] }>("/admin/products"),
        apiClient.get<{ categories: Category[] }>("/admin/categories"),
      ]);

      if (!cancelled) {
        setProducts(productsResponse.items.map(productFromApi));
        setCategories(categoriesResponse.categories);
      }
      } catch (error) {
        if (cancelled) return;

        setLoadError(
          error instanceof Error
            ? error.message
            : "خطا در دریافت محصولات.",
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  const publishedCount = products.filter(
    (product) => product.status === "published",
  ).length;

  const draftCount = products.filter(
    (product) => product.status === "draft",
  ).length;

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.includes(search) ||
      product.category.includes(search) ||
      product.id.includes(search);

    const matchesStatus =
      statusFilter === "all" || product.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const openCreateModal = () => {
    setEditingProduct(null);
    setSelectedImageFile(null);
    setImagePreviewUrl(null);
    setForm({
      ...emptyProduct,
      id: `product-${Date.now()}`,
    });
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setSelectedImageFile(null);
    setImagePreviewUrl(product.imageUrl);
    setForm(product);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingProduct(null);
    setSelectedImageFile(null);
    setImagePreviewUrl(null);
    setForm(emptyProduct);
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      alert("فرمت تصویر مجاز نیست. فقط JPG، PNG و WebP قابل قبول هستند.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("حجم تصویر نباید بیشتر از ۵ مگابایت باشد.");
      event.target.value = "";
      return;
    }

    setSelectedImageFile(file);

    const previewUrl = URL.createObjectURL(file);
    setImagePreviewUrl(previewUrl);
  };

    const handleDeleteCategory = async (category: Category) => {
  if (categories.length <= 1) {
    window.alert("حداقل یک دسته‌بندی باید در سیستم باقی بماند.");
    return;
  }

  const confirmed = window.confirm(
    `دسته‌بندی «${category.name}» حذف شود؟`
  );

  if (!confirmed) return;

  try {
    await apiClient.delete(
      `/admin/categories/${category.id}`
    );

    if (form.categoryId === category.id) {
      setForm((current) => ({
        ...current,
        categoryId: "",
        category: "",
      }));
    }

    const response = await apiClient.get<{ categories: Category[] }>(
      "/admin/categories"
    );

    setCategories(response.categories);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "حذف دسته‌بندی انجام نشد.";

    window.alert(message);
  }
};
const handleCategoryChange = async (

      event: React.ChangeEvent<HTMLSelectElement>,

    ) => {

      const value = event.target.value;



      if (value !== "__add_new__") {

        const selectedCategory = categories.find(

          (category) => category.id === value,

        );



        setForm((current) => ({

          ...current,

          categoryId: value,

          category: selectedCategory?.name ?? "",

        }));



        return;

      }



      const name = window.prompt("نام دسته‌بندی جدید را وارد کنید:");



      if (!name?.trim()) {

        setForm((current) => ({

          ...current,

          categoryId: "",

        }));

        return;

      }



      try {

        const response = await apiClient.post<{ category: Category }>(

          "/admin/categories",

          {

            name: name.trim(),

          },

        );



        const createdCategory = response.category;



        setCategories((current) =>

          [...current, createdCategory].sort(

            (a, b) =>

              a.sort_order - b.sort_order ||

              a.name.localeCompare(b.name, "fa"),

          ),

        );



        setForm((current) => ({

          ...current,

          categoryId: createdCategory.id,

          category: createdCategory.name,

        }));

      } catch (error) {

        alert(

          error instanceof Error

            ? error.message

            : "افزودن دسته‌بندی انجام نشد.",

        );

      }

    };


  const handleSave = async () => {
    if (!form.name.trim() || saving) return;

    setSaving(true);

    try {
      let imageUrl = form.imageUrl;

      if (selectedImageFile) {
        const formData = new FormData();
        formData.append("image", selectedImageFile);

        const uploadResponse = await apiClient.post<{
          item: {
            image_url: string;
          };
        }>("/admin/images", formData);

        imageUrl = uploadResponse.item.image_url;
      }

      const weightGrams = parseWeightGrams(form.weight);

      const payload = {
        slug:
          editingProduct?.slug ||
          `product-${Date.now()}`,
        name: form.name.trim(),
        category_id: form.categoryId || null,
        weight_grams: weightGrams,
        purity: form.purity.trim() || null,
        short_description: form.description.trim() || null,
        description: form.description.trim() || null,
        specifications: {},
        image_url: imageUrl,
        is_active: form.isActive,
        is_published: form.status === "published",
        schedule_start_at:
          form.schedule.mode === "scheduled" && form.schedule.startAt
            ? new Date(form.schedule.startAt).toISOString()
            : null,
        schedule_end_at:
          form.schedule.mode === "scheduled" &&
          form.schedule.hasEnd &&
          form.schedule.endAt
            ? new Date(form.schedule.endAt).toISOString()
            : null,
      };

      if (editingProduct) {
        const response = await apiClient.put<{ item: ApiProduct }>(
          `/admin/products/${editingProduct.id}`,
          payload,
        );

        const updatedProduct = productFromApi(response.item);

        setProducts((current) =>
          current.map((product) =>
            product.id === editingProduct.id
              ? updatedProduct
              : product,
          ),
        );
      } else {
        const response = await apiClient.post<{ item: ApiProduct }>(
          "/admin/products",
          payload,
        );

        const createdProduct = productFromApi(response.item);

        setProducts((current) => [
          createdProduct,
          ...current,
        ]);
      }

      closeModal();
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "ذخیره محصول انجام نشد.",
      );
    } finally {
      setSaving(false);
    }
  };
  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "آیا از حذف این محصول مطمئن هستید؟",
    );

    if (!confirmed) return;

    try {
      await apiClient.delete<{ success: boolean; id: string }>(
        `/admin/products/${id}`,
      );

      setProducts((current) =>
        current.filter((product) => product.id !== id),
      );
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "حذف محصول انجام نشد.",
      );
    }
  };

  const handleToggleStatus = async (id: string) => {
    const product = products.find((item) => item.id === id);

    if (!product) return;

    const nextPublished = product.status !== "published";

    try {
      const response = await apiClient.patch<{ item: ApiProduct }>(
        `/admin/products/${id}/published`,
        {
          is_published: nextPublished,
        },
      );

      const updatedProduct = productFromApi(response.item);

      setProducts((current) =>
        current.map((item) =>
          item.id === id
            ? updatedProduct
            : item,
        ),
      );
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "تغییر وضعیت انتشار انجام نشد.",
      );
    }
  };
  const handleToggleActive = async (id: string) => {
    const product = products.find((item) => item.id === id);

    if (!product) return;

    try {
      const response = await apiClient.patch<{ item: ApiProduct }>(
        `/admin/products/${id}/active`,
        {
          is_active: !product.isActive,
        },
      );

      const updatedProduct = productFromApi(response.item);

      setProducts((current) =>
        current.map((item) =>
          item.id === id
            ? updatedProduct
            : item,
        ),
      );

      setActionMenuProductId(null);
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "تغییر وضعیت فعال بودن محصول انجام نشد.",
      );
    }
  };
  const openSchedule = (product: Product) => {
    setScheduleProductId(product.id);
    setScheduleDraft({
      mode: product.schedule.mode,
      startAt: product.schedule.startAt,
      endAt: product.schedule.endAt,
      hasEnd: product.schedule.hasEnd,
    });
  };

  const closeSchedule = () => {
    setScheduleProductId(null);
  };

  const saveSchedule = async () => {
    if (!scheduleProductId) return;

    if (scheduleDraft.mode === "scheduled") {
      if (!scheduleDraft.startAt) {
        alert("تاریخ و زمان شروع را وارد کنید.");
        return;
      }

      if (scheduleDraft.hasEnd && !scheduleDraft.endAt) {
        alert("تاریخ و زمان پایان را وارد کنید.");
        return;
      }

      if (
        scheduleDraft.hasEnd &&
        scheduleDraft.endAt < scheduleDraft.startAt
      ) {
        alert("زمان پایان نمی‌تواند قبل از زمان شروع باشد.");
        return;
      }
    }

    const scheduleStartAt =
      scheduleDraft.mode === "scheduled" &&
      scheduleDraft.startAt
        ? parseLocalDateTime(
            scheduleDraft.startAt,
          )?.toISOString() ?? null
        : null;

    const scheduleEndAt =
      scheduleDraft.mode === "scheduled" &&
      scheduleDraft.hasEnd &&
      scheduleDraft.endAt
        ? parseLocalDateTime(
            scheduleDraft.endAt,
          )?.toISOString() ?? null
        : null;

    try {
      const response = await apiClient.patch<{ item: ApiProduct }>(
        `/admin/products/${scheduleProductId}/schedule`,
        {
          schedule_start_at: scheduleStartAt,
          schedule_end_at: scheduleEndAt,
        },
      );

      const updatedProduct = productFromApi(response.item);

      setProducts((current) =>
        current.map((product) =>
          product.id === scheduleProductId
            ? updatedProduct
            : product,
        ),
      );

      setScheduleProductId(null);
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "ذخیره زمان‌بندی انجام نشد.",
      );
    }
  };
  return (
    <div dir="rtl">
      {loadError && (
        <div className="mb-4 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-300">
          {loadError}
        </div>
      )}
      <AdminPageHeader
        eyebrow="CONTENT / PRODUCTS"
        title="محصولات"
        description="مدیریت محصولات و محتوای قابل نمایش در بخش محصولات سایت."
        actions={
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-xl bg-silver-100 px-4 py-2.5 text-sm font-semibold text-ink-950 transition hover:bg-white"
          >
            <Plus className="h-4 w-4" />
            محصول جدید
          </button>
        }
      />

      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <div className="text-xs text-silver-500">کل محصولات</div>
          <div className="mt-2 text-2xl font-bold text-silver-50">
            {products.length}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <div className="text-xs text-silver-500">منتشر شده</div>
          <div className="mt-2 text-2xl font-bold text-silver-50">
            {publishedCount}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <div className="text-xs text-silver-500">پیش‌نویس</div>
          <div className="mt-2 text-2xl font-bold text-silver-50">
            {draftCount}
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02]">
        <div className="flex flex-col gap-3 border-b border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative max-w-md flex-1">
            <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-silver-600" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="جستجوی محصول..."
              className="h-10 w-full rounded-xl border border-white/10 bg-white/[0.03] pr-10 pl-3 text-sm text-silver-100 outline-none placeholder:text-silver-600 focus:border-silver-400/30"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as "all" | ProductStatus)
            }
            className="h-10 rounded-xl border border-white/10 bg-ink-900 px-3 text-sm text-silver-300 outline-none"
          >
            <option value="all">همه وضعیت‌ها</option>
            <option value="published">منتشر شده</option>
            <option value="draft">پیش‌نویس</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex min-h-[280px] items-center justify-center">
              <div className="text-sm text-silver-400">
                در حال دریافت محصولات...
              </div>
            </div>
          ) : (
            <table className="w-full min-w-[860px] text-right">
            <thead>
              <tr className="border-b border-white/10 text-xs text-silver-600">
                <th className="px-5 py-4 font-medium">محصول</th>
                <th className="px-5 py-4 font-medium">دسته‌بندی</th>
                <th className="px-5 py-4 font-medium">عیار</th>
                <th className="px-5 py-4 font-medium">وزن</th>
                <th className="px-5 py-4 font-medium">وضعیت</th>
                <th className="px-5 py-4 font-medium">عملیات</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.map((product) => (
                <tr
                  key={product.id}
                  className="border-b border-white/5 transition hover:bg-white/[0.025]"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]">
                        <Package className="h-5 w-5 text-silver-500" />
                      </div>

                      <div>
                        <div className="text-sm font-medium text-silver-100">
                          {product.name}
                        </div>
                        <div className="mt-1 text-[11px] text-silver-600">
                          {product.id}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-sm text-silver-400">
                    {product.category || "—"}
                  </td>

                  <td className="px-5 py-4 text-sm text-silver-400">
                    {product.purity}
                  </td>

                  <td className="px-5 py-4 text-sm text-silver-400">
                    {product.weight || "—"}
                  </td>

                  <td className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(product.id)}
                      className={
                        product.status === "published"
                          ? "rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-[11px] text-emerald-300"
                          : "rounded-full border border-amber-400/20 bg-amber-400/10 px-2.5 py-1 text-[11px] text-amber-300"
                      }
                    >
                      {product.status === "published"
                        ? "منتشر شده"
                        : "پیش‌نویس"}
                    </button>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(product)}
                        className="rounded-lg p-2 text-silver-500 transition hover:bg-white/5 hover:text-silver-100"
                        title="ویرایش"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(product.id)}
                        className="rounded-lg p-2 text-silver-500 transition hover:bg-red-400/10 hover:text-red-300"
                        title="حذف"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>

                      <div className="relative">
                        <button
                          type="button"
                          onClick={() =>
                            setActionMenuProductId((current) =>
                              current === product.id ? null : product.id,
                            )
                          }
                          className="rounded-lg p-2 text-silver-500 transition hover:bg-white/5 hover:text-silver-100"
                          title="سایر عملیات"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </button>

                        {actionMenuProductId === product.id && (
                          <div className="absolute left-0 top-full z-20 mt-2 w-44 overflow-hidden rounded-xl border border-white/10 bg-ink-900/95 p-1 shadow-2xl backdrop-blur">
                            <button
                              type="button"
                              onClick={() => handleToggleActive(product.id)}
                              className="flex w-full items-center rounded-lg px-3 py-2.5 text-right text-xs text-silver-300 transition hover:bg-white/5 hover:text-silver-100"
                            >
                              {product.isActive ? "غیرفعال کردن" : "فعال کردن"}
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                openSchedule(product);
                                setActionMenuProductId(null);
                              }}
                              className="flex w-full items-center rounded-lg px-3 py-2.5 text-right text-xs text-silver-300 transition hover:bg-white/5 hover:text-silver-100"
                            >
                              زمان‌بندی انتشار
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          )}
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/10 bg-ink-950 shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-ink-950 px-6 py-4">
              <div>
                <div className="text-xs text-silver-500">
                  CONTENT / PRODUCTS
                </div>
                <h2 className="mt-1 text-lg font-semibold text-silver-50">
                  {editingProduct ? "ویرایش محصول" : "افزودن محصول"}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="rounded-xl p-2 text-silver-500 transition hover:bg-white/5 hover:text-silver-100"
                title="بستن"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-6 p-6 md:grid-cols-[1fr_240px]">
              <div className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm text-silver-300">
                    نام محصول
                  </label>
                  <input
                    value={form.name}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        name: event.target.value,
                      }))
                    }
                    placeholder="مثلاً شمش نقره ۱۰۰ گرمی"
                    className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.03] px-3 text-sm text-silver-100 outline-none placeholder:text-silver-600 focus:border-silver-400/30"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm text-silver-300">
                      دسته‌بندی
                    </label>
                    <select
                      value={form.categoryId}
                      onChange={handleCategoryChange}
                      className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.03] px-3 text-sm text-silver-100 outline-none focus:border-silver-400/30"
                    >
                      <option value="" className="bg-ink-950">
                        انتخاب دسته‌بندی
                      </option>

                      {categories.map((category) => (
                        <option
                          key={category.id}
                          value={category.id}
                          className="bg-ink-950"
                        >
                          {category.name}
                        </option>
                      ))}

                      <option
                        value="__add_new__"
                        className="bg-ink-950"
                      >
                        ＋ افزودن دسته‌بندی جدید
                      </option>
                    </select>
<div className="mt-3 space-y-2">
  {categories.map((category) => (
    <div
      key={category.id}
      className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2"
    >
      <span className="text-sm text-silver-200">
        {category.name}
      </span>

      <button
        type="button"
        onClick={() => handleDeleteCategory(category)}
        disabled={categories.length <= 1}
        className="rounded-lg px-3 py-1.5 text-xs text-red-300 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-30"
      >
        حذف
      </button>
    </div>
  ))}
</div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-silver-300">
                      عیار
                    </label>
                    <input
                      value={form.purity}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          purity: event.target.value,
                        }))
                      }
                      placeholder="999"
                      className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.03] px-3 text-sm text-silver-100 outline-none placeholder:text-silver-600 focus:border-silver-400/30"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-silver-300">
                    وزن
                  </label>
                  <input
                    value={form.weight}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        weight: event.target.value,
                      }))
                    }
                    placeholder="۱۰۰ گرم"
                    className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.03] px-3 text-sm text-silver-100 outline-none placeholder:text-silver-600 focus:border-silver-400/30"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-silver-300">
                    توضیحات
                  </label>
                  <textarea
                    value={form.description}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        description: event.target.value,
                      }))
                    }
                    rows={6}
                    placeholder="توضیحات محصول..."
                    className="w-full resize-none rounded-xl border border-white/10 bg-white/[0.03] px-3 py-3 text-sm leading-7 text-silver-100 outline-none placeholder:text-silver-600 focus:border-silver-400/30"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-silver-300">
                    وضعیت نمایش
                  </label>
                  <select
                    value={form.status}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        status: event.target.value as ProductStatus,
                      }))
                    }
                    className="h-11 w-full rounded-xl border border-white/10 bg-ink-900 px-3 text-sm text-silver-300 outline-none"
                  >
                    <option value="published">منتشر شده</option>
                    <option value="draft">پیش‌نویس</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm text-silver-300">
                  تصویر محصول
                </label>

                <label className="group relative flex aspect-square cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-dashed border-white/10 bg-white/[0.02] transition hover:border-silver-400/30 hover:bg-white/[0.04]">
                  {imagePreviewUrl ? (
                    <img
                      src={imagePreviewUrl}
                      alt={form.name || "تصویر محصول"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="text-center">
                      <ImageIcon className="mx-auto h-8 w-8 text-silver-600 transition group-hover:text-silver-300" />
                      <div className="mt-3 text-xs text-silver-500">
                        انتخاب تصویر
                      </div>
                      <div className="mt-1 text-[11px] text-silver-700">
                        JPG / PNG / WebP — حداکثر ۵MB
                      </div>
                    </div>
                  )}

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                    className="sr-only"
                  />
                </label>

                {imagePreviewUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedImageFile(null);
                      setImagePreviewUrl(form.imageUrl);
                    }}
                    className="mt-2 w-full rounded-xl border border-white/10 px-3 py-2 text-xs text-silver-500 transition hover:bg-white/5 hover:text-silver-200"
                  >
                    حذف انتخاب جدید
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-white/10 px-6 py-4">
              <button
                type="button"
                onClick={closeModal}
                className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-silver-400 transition hover:bg-white/5 hover:text-silver-100"
              >
                انصراف
              </button>

              <button
                type="button"
                onClick={handleSave}
                disabled={!form.name.trim() || saving}
                className="rounded-xl bg-silver-100 px-5 py-2.5 text-sm font-semibold text-ink-950 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                {saving
                  ? "در حال ذخیره..."
                  : editingProduct
                    ? "ذخیره تغییرات"
                    : "افزودن محصول"}
              </button>
            </div>
          </div>
        </div>
      )}
    {scheduleProductId && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
        <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-ink-950 shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
            <div>
              <div className="text-xs uppercase tracking-[0.2em] text-silver-600">
                PRODUCT SCHEDULE
              </div>
              <h2 className="mt-1 text-lg font-semibold text-silver-100">
                زمان‌بندی انتشار
              </h2>
            </div>

            <button
              type="button"
              onClick={closeSchedule}
              className="rounded-xl p-2 text-silver-500 transition hover:bg-white/5 hover:text-silver-100"
              title="بستن"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="space-y-5 px-6 py-6">
            <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
              <div className="text-[11px] text-silver-600">محصول</div>
              <div className="mt-1 text-sm font-medium text-silver-100">
                {products.find((product) => product.id === scheduleProductId)?.name}
              </div>
            </div>

            <div>
              <div className="mb-2 text-sm font-medium text-silver-200">
                وضعیت انتشار
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setScheduleDraft((current) => ({
                      ...current,
                      mode: "always",
                    }))
                  }
                  className={
                    scheduleDraft.mode === "always"
                      ? "rounded-xl border border-silver-300/30 bg-silver-300/10 px-4 py-3 text-sm text-silver-100"
                      : "rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-silver-500 transition hover:bg-white/5 hover:text-silver-200"
                  }
                >
                  همیشه منتشر
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setScheduleDraft((current) => ({
                      ...current,
                      mode: "scheduled",
                      startAt:
                        current.startAt ||
                        formatLocalDateTime(new Date()),
                    }))
                  }
                  className={
                    scheduleDraft.mode === "scheduled"
                      ? "rounded-xl border border-silver-300/30 bg-silver-300/10 px-4 py-3 text-sm text-silver-100"
                      : "rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-silver-500 transition hover:bg-white/5 hover:text-silver-200"
                  }
                >
                  زمان‌بندی شود
                </button>
              </div>
            </div>

            {scheduleDraft.mode === "scheduled" && (
              <div className="space-y-4">
                <label className="block">
                  <span className="mb-2 block text-sm text-silver-300">
                    شروع انتشار
                  </span>
                  <div dir="rtl">
                    <DatePicker
                      calendar={persian}
                      locale={persian_fa}
                      value={parseLocalDateTime(scheduleDraft.startAt) ?? ""}
                      onChange={(date) => {
                        setScheduleDraft((current) => ({
                          ...current,
                          startAt: date ? formatLocalDateTime(date.toDate()) : "",
                        }));
                      }}
                      calendarPosition="bottom-right"
                      format="YYYY/MM/DD HH:mm"
                      placeholder="سال/ماه/روز ساعت:دقیقه"
                      inputClass="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm text-silver-100 outline-none transition focus:border-silver-300/30"
                      containerClassName="w-full"
                      editable={false}
                      hideOnScroll
                      plugins={[<TimePicker position="bottom" />]}
                    />
                  </div>
                </label>

                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
                  <input
                    type="checkbox"
                    checked={scheduleDraft.hasEnd}
                    onChange={(event) =>
                      setScheduleDraft((current) => ({
                        ...current,
                        hasEnd: event.target.checked,
                        endAt: event.target.checked ? current.endAt : "",
                      }))
                    }
                    className="h-4 w-4 rounded border-white/20 bg-white/5"
                  />
                  <span className="text-sm text-silver-300">
                    تاریخ پایان دارد
                  </span>
                </label>

                {scheduleDraft.hasEnd && (
                  <label className="block">
                    <span className="mb-2 block text-sm text-silver-300">
                      پایان انتشار
                    </span>
                    <div dir="rtl">
                      <DatePicker
                        calendar={persian}
                        locale={persian_fa}
                        value={parseLocalDateTime(scheduleDraft.endAt) ?? ""}
                        onChange={(date) => {
                          setScheduleDraft((current) => ({
                            ...current,
                            endAt: date ? formatLocalDateTime(date.toDate()) : "",
                          }));
                        }}
                        calendarPosition="bottom-right"
                        format="YYYY/MM/DD HH:mm"
                        placeholder="سال/ماه/روز ساعت:دقیقه"
                        inputClass="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm text-silver-100 outline-none transition focus:border-silver-300/30"
                        containerClassName="w-full"
                        editable={false}
                        hideOnScroll
                        plugins={[<TimePicker position="bottom" />]}
                      />
                    </div>
                  </label>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-white/10 px-6 py-4">
            <button
              type="button"
              onClick={closeSchedule}
              className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-silver-400 transition hover:bg-white/5 hover:text-silver-100"
            >
              انصراف
            </button>

            <button
              type="button"
              onClick={saveSchedule}
              disabled={
                scheduleDraft.mode === "scheduled" &&
                (!scheduleDraft.startAt ||
                  (scheduleDraft.hasEnd && !scheduleDraft.endAt))
              }
              className="rounded-xl bg-silver-100 px-5 py-2.5 text-sm font-semibold text-ink-950 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              ذخیره زمان‌بندی
            </button>
          </div>
        </div>
      </div>
    )}
    </div>
  );
}
