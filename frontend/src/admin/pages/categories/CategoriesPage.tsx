import { useMemo, useState } from "react";
import {
  Edit3,
  FolderTree,
  Plus,
  Search,
  Trash2,
  X,
  Check,
  Eye,
  EyeOff,
} from "lucide-react";

import AdminPageHeader from "@/admin/components/AdminPageHeader";

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  type: "product" | "news";
  itemCount: number;
  sortOrder: number;
  active: boolean;
  createdAt: string;
}

const initialCategories: Category[] = [
  {
    id: "cat-1",
    name: "شمش نقره",
    slug: "silver-bars",
    description: "انواع شمش نقره با خلوص بالا",
    type: "product",
    itemCount: 8,
    sortOrder: 1,
    active: true,
    createdAt: "۱۴۰۵/۰۶/۲۰",
  },
  {
    id: "cat-2",
    name: "نقره گرانول",
    slug: "silver-granules",
    description: "نقره گرانول مناسب مصارف صنعتی و تولیدی",
    type: "product",
    itemCount: 4,
    sortOrder: 2,
    active: true,
    createdAt: "۱۴۰۵/۰۶/۲۱",
  },
  {
    id: "cat-3",
    name: "تحلیل بازار",
    slug: "market-analysis",
    description: "تحلیل و بررسی بازار نقره و فلزات گران‌بها",
    type: "news",
    itemCount: 12,
    sortOrder: 1,
    active: true,
    createdAt: "۱۴۰۵/۰۶/۱۸",
  },
  {
    id: "cat-4",
    name: "اخبار نقره",
    slug: "silver-news",
    description: "آخرین اخبار و رویدادهای بازار نقره",
    type: "news",
    itemCount: 7,
    sortOrder: 2,
    active: false,
    createdAt: "۱۴۰۵/۰۶/۱۹",
  },
];

interface CategoryFormProps {
  category?: Category | null;
  onClose: () => void;
  onSave: (category: Category) => void;
}

function CategoryForm({ category, onClose, onSave }: CategoryFormProps) {
  const [name, setName] = useState(category?.name ?? "");
  const [slug, setSlug] = useState(category?.slug ?? "");
  const [description, setDescription] = useState(category?.description ?? "");
  const [type, setType] = useState<Category["type"]>(
    category?.type ?? "product"
  );
  const [sortOrder, setSortOrder] = useState(
    category?.sortOrder?.toString() ?? "1"
  );
  const [active, setActive] = useState(category?.active ?? true);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    if (!name.trim() || !slug.trim()) return;

    onSave({
      id: category?.id ?? `cat-${Date.now()}`,
      name: name.trim(),
      slug: slug.trim(),
      description: description.trim(),
      type,
      itemCount: category?.itemCount ?? 0,
      sortOrder: Number(sortOrder) || 1,
      active,
      createdAt: category?.createdAt ?? "امروز",
    });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div
        dir="rtl"
        className="w-full max-w-2xl rounded-2xl border border-white/10 bg-ink-900 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div>
            <h3 className="text-lg font-bold text-silver-50">
              {category ? "ویرایش دسته‌بندی" : "دسته‌بندی جدید"}
            </h3>
            <p className="mt-1 text-xs text-silver-500">
              اطلاعات دسته‌بندی را وارد کنید.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-silver-500 transition hover:bg-white/5 hover:text-silver-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-xs font-medium text-silver-300">
                نام دسته‌بندی
              </span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="مثلاً شمش نقره"
                className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 text-sm text-silver-100 outline-none transition placeholder:text-silver-600 focus:border-silver-400/40"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-medium text-silver-300">
                Slug
              </span>
              <input
                dir="ltr"
                value={slug}
                onChange={(event) => setSlug(event.target.value)}
                placeholder="silver-bars"
                className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 text-left text-sm text-silver-100 outline-none transition placeholder:text-silver-600 focus:border-silver-400/40"
              />
            </label>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-xs font-medium text-silver-300">
                نوع محتوا
              </span>
              <select
                value={type}
                onChange={(event) =>
                  setType(event.target.value as Category["type"])
                }
                className="h-11 w-full rounded-xl border border-white/10 bg-ink-800 px-4 text-sm text-silver-100 outline-none focus:border-silver-400/40"
              >
                <option value="product">محصولات</option>
                <option value="news">اخبار و مقالات</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-medium text-silver-300">
                ترتیب نمایش
              </span>
              <input
                type="number"
                min="1"
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
                className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 text-sm text-silver-100 outline-none focus:border-silver-400/40"
              />
            </label>
          </div>

          <label className="block">
            <span className="mb-2 block text-xs font-medium text-silver-300">
              توضیحات
            </span>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={4}
              placeholder="توضیح کوتاه درباره این دسته‌بندی..."
              className="w-full resize-none rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm leading-7 text-silver-100 outline-none transition placeholder:text-silver-600 focus:border-silver-400/40"
            />
          </label>

          <button
            type="button"
            onClick={() => setActive((value) => !value)}
            className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3"
          >
            <div className="text-right">
              <div className="text-sm font-medium text-silver-200">
                وضعیت دسته‌بندی
              </div>
              <div className="mt-1 text-xs text-silver-600">
                دسته‌بندی {active ? "فعال و قابل نمایش" : "غیرفعال"} است.
              </div>
            </div>

            <div
              className={[
                "flex h-7 w-12 items-center rounded-full p-1 transition",
                active ? "bg-silver-200" : "bg-white/10",
              ].join(" ")}
            >
              <span
                className={[
                  "h-5 w-5 rounded-full transition",
                  active
                    ? "translate-x-0 bg-ink-950"
                    : "translate-x-5 bg-silver-500",
                ].join(" ")}
              />
            </div>
          </button>

          <div className="flex justify-end gap-3 border-t border-white/10 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/10 px-5 py-2.5 text-sm text-silver-400 transition hover:bg-white/5 hover:text-silver-100"
            >
              انصراف
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-silver-100 px-6 py-2.5 text-sm font-semibold text-ink-950 transition hover:bg-white"
            >
              <Check className="h-4 w-4" />
              {category ? "ذخیره تغییرات" : "ایجاد دسته‌بندی"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState(initialCategories);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | Category["type"]>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">(
    "all"
  );
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [showForm, setShowForm] = useState(false);

  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();

    return categories.filter((category) => {
      const matchesSearch =
        !query ||
        category.name.toLowerCase().includes(query) ||
        category.slug.toLowerCase().includes(query);

      const matchesType =
        typeFilter === "all" || category.type === typeFilter;

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && category.active) ||
        (statusFilter === "inactive" && !category.active);

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [categories, search, typeFilter, statusFilter]);

  const handleSave = (category: Category) => {
    setCategories((current) => {
      const exists = current.some((item) => item.id === category.id);

      if (exists) {
        return current.map((item) =>
          item.id === category.id ? category : item
        );
      }

      return [...current, category];
    });

    setShowForm(false);
    setEditingCategory(null);
  };

  const handleDelete = (id: string) => {
    const category = categories.find((item) => item.id === id);

    if (!category) return;

    const confirmed = window.confirm(
      `آیا از حذف دسته‌بندی «${category.name}» مطمئن هستید؟`
    );

    if (!confirmed) return;

    setCategories((current) => current.filter((item) => item.id !== id));
  };

  const handleToggleStatus = (id: string) => {
    setCategories((current) =>
      current.map((item) =>
        item.id === id ? { ...item, active: !item.active } : item
      )
    );
  };

  const activeCount = categories.filter((item) => item.active).length;
  const productCount = categories.filter((item) => item.type === "product").length;
  const newsCount = categories.filter((item) => item.type === "news").length;

  return (
    <>
      <AdminPageHeader
        eyebrow="CONTENT / CATEGORIES"
        title="دسته‌بندی‌ها"
        description="دسته‌بندی محصولات و محتوای خبری سایت را مدیریت کنید."
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingCategory(null);
              setShowForm(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-silver-100 px-5 py-2.5 text-sm font-semibold text-ink-950 transition hover:bg-white"
          >
            <Plus className="h-4 w-4" />
            دسته‌بندی جدید
          </button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-silver-300">
            <FolderTree className="h-5 w-5" />
          </div>
          <div className="text-2xl font-bold text-silver-50">{categories.length}</div>
          <div className="mt-1 text-xs text-silver-600">کل دسته‌بندی‌ها</div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-silver-300">
            <Check className="h-5 w-5" />
          </div>
          <div className="text-2xl font-bold text-silver-50">{activeCount}</div>
          <div className="mt-1 text-xs text-silver-600">دسته فعال</div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-silver-300">
            <FolderTree className="h-5 w-5" />
          </div>
          <div className="text-2xl font-bold text-silver-50">{productCount}</div>
          <div className="mt-1 text-xs text-silver-600">دسته محصول</div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-silver-300">
            <FolderTree className="h-5 w-5" />
          </div>
          <div className="text-2xl font-bold text-silver-50">{newsCount}</div>
          <div className="mt-1 text-xs text-silver-600">دسته خبر</div>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.02]">
        <div className="flex flex-col gap-3 border-b border-white/10 p-4 lg:flex-row">
          <div className="relative flex-1">
            <Search className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-silver-600" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="جستجوی نام یا slug..."
              className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.03] pr-11 pl-4 text-sm text-silver-100 outline-none placeholder:text-silver-600 focus:border-silver-400/30"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(event) =>
              setTypeFilter(event.target.value as typeof typeFilter)
            }
            className="h-11 rounded-xl border border-white/10 bg-ink-800 px-4 text-sm text-silver-200 outline-none"
          >
            <option value="all">همه انواع</option>
            <option value="product">محصولات</option>
            <option value="news">اخبار</option>
          </select>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as typeof statusFilter)
            }
            className="h-11 rounded-xl border border-white/10 bg-ink-800 px-4 text-sm text-silver-200 outline-none"
          >
            <option value="all">همه وضعیت‌ها</option>
            <option value="active">فعال</option>
            <option value="inactive">غیرفعال</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-right">
            <thead>
              <tr className="border-b border-white/10 text-xs text-silver-600">
                <th className="px-5 py-4 font-medium">دسته‌بندی</th>
                <th className="px-5 py-4 font-medium">نوع</th>
                <th className="px-5 py-4 font-medium">محتوا</th>
                <th className="px-5 py-4 font-medium">ترتیب</th>
                <th className="px-5 py-4 font-medium">وضعیت</th>
                <th className="px-5 py-4 font-medium">تاریخ ایجاد</th>
                <th className="px-5 py-4 text-left font-medium">عملیات</th>
              </tr>
            </thead>

            <tbody>
              {filteredCategories.map((category) => (
                <tr
                  key={category.id}
                  className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5">
                        <FolderTree className="h-4 w-4 text-silver-400" />
                      </div>
                      <div>
                        <div className="font-medium text-silver-100">
                          {category.name}
                        </div>
                        <div dir="ltr" className="mt-1 text-left text-[11px] text-silver-600">
                          /{category.slug}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-silver-400">
                      {category.type === "product" ? "محصول" : "خبر"}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-sm text-silver-400">
                    {category.itemCount.toLocaleString("fa-IR")}
                  </td>

                  <td className="px-5 py-4 text-sm text-silver-500">
                    {category.sortOrder}
                  </td>

                  <td className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(category.id)}
                      className={[
                        "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs transition",
                        category.active
                          ? "bg-emerald-400/10 text-emerald-300 hover:bg-emerald-400/15"
                          : "bg-white/5 text-silver-500 hover:bg-white/10",
                      ].join(" ")}
                    >
                      {category.active ? (
                        <Eye className="h-3.5 w-3.5" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5" />
                      )}
                      {category.active ? "فعال" : "غیرفعال"}
                    </button>
                  </td>

                  <td className="px-5 py-4 text-xs text-silver-600">
                    {category.createdAt}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCategory(category);
                          setShowForm(true);
                        }}
                        title="ویرایش"
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-silver-500 transition hover:bg-white/10 hover:text-silver-100"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(category.id)}
                        title="حذف"
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-silver-600 transition hover:bg-red-400/10 hover:text-red-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredCategories.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center">
                    <FolderTree className="mx-auto h-8 w-8 text-silver-700" />
                    <div className="mt-3 text-sm text-silver-500">
                      دسته‌بندی موردنظر پیدا نشد.
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <CategoryForm
          category={editingCategory}
          onClose={() => {
            setShowForm(false);
            setEditingCategory(null);
          }}
          onSave={handleSave}
        />
      )}
    </>
  );
}
