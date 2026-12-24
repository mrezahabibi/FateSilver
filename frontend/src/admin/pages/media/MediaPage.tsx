import { useMemo, useState } from "react";
import {
  Check,
  Copy,
  FileImage,
  FileText,
  Grid2X2,
    List,
  MoreHorizontal,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";

import AdminPageHeader from "@/admin/components/AdminPageHeader";

interface MediaItem {
  id: string;
  name: string;
  type: "image" | "document";
  mime: string;
  size: string;
  dimensions?: string;
  url: string;
  createdAt: string;
}

const mockMedia: MediaItem[] = [
  {
    id: "1",
    name: "silver-bar-100g.jpg",
    type: "image",
    mime: "image/jpeg",
    size: "284 KB",
    dimensions: "1200 × 1200",
    url: "/images/products/silver-bar-100g.jpg",
    createdAt: "۱۴۰۵/۰۶/۲۶",
  },
  {
    id: "2",
    name: "silver-granules.jpg",
    type: "image",
    mime: "image/jpeg",
    size: "318 KB",
    dimensions: "1200 × 1200",
    url: "/images/products/silver-granules.jpg",
    createdAt: "۱۴۰۵/۰۶/۲۵",
  },
  {
    id: "3",
    name: "fatesilver-logo.png",
    type: "image",
    mime: "image/png",
    size: "42 KB",
    dimensions: "800 × 800",
    url: "/images/logo/logo.png",
    createdAt: "۱۴۰۵/۰۶/۲۰",
  },
  {
    id: "4",
    name: "silver-market.jpg",
    type: "image",
    mime: "image/jpeg",
    size: "512 KB",
    dimensions: "1920 × 1080",
    url: "/images/market/silver-market.jpg",
    createdAt: "۱۴۰۵/۰۶/۱۸",
  },
  {
    id: "5",
    name: "company-profile.pdf",
    type: "document",
    mime: "application/pdf",
    size: "1.8 MB",
    url: "/media/company-profile.pdf",
    createdAt: "۱۴۰۵/۰۶/۱۵",
  },
];

export default function MediaPage() {
  const [items, setItems] = useState(mockMedia);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "image" | "document">(
    "all"
  );
  const [view, setView] = useState<"grid" | "list">("grid");
  const [selected, setSelected] = useState<MediaItem | null>(null);
  const [copied, setCopied] = useState(false);

  const filteredItems = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return items.filter((item) => {
      const matchesQuery =
        !normalized || item.name.toLowerCase().includes(normalized);

      const matchesType =
        typeFilter === "all" || item.type === typeFilter;

      return matchesQuery && matchesType;
    });
  }, [items, query, typeFilter]);

  const deleteItem = (id: string) => {
    if (!window.confirm("آیا از حذف این فایل مطمئن هستید؟")) return;

    setItems((current) => current.filter((item) => item.id !== id));

    if (selected?.id === id) {
      setSelected(null);
    }
  };

  const copyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div dir="rtl">
      <AdminPageHeader
        eyebrow="MEDIA LIBRARY"
        title="رسانه‌ها"
        description="مدیریت تصاویر، فایل‌ها و رسانه‌های مورد استفاده در سایت."
        actions={
          <button
            type="button"
            className="btn-primary"
            onClick={() =>
              alert("آپلود فایل در مرحله اتصال به Storage فعال می‌شود.")
            }
          >
            <Upload size={17} />
            آپلود رسانه
          </button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="card-surface p-5">
          <div className="text-xs text-silver-500">کل رسانه‌ها</div>
          <div className="mt-2 text-2xl font-bold text-silver-50">
            {items.length}
          </div>
        </div>

        <div className="card-surface p-5">
          <div className="text-xs text-silver-500">تصاویر</div>
          <div className="mt-2 text-2xl font-bold text-silver-50">
            {items.filter((item) => item.type === "image").length}
          </div>
        </div>

        <div className="card-surface p-5">
          <div className="text-xs text-silver-500">اسناد</div>
          <div className="mt-2 text-2xl font-bold text-silver-50">
            {items.filter((item) => item.type === "document").length}
          </div>
        </div>
      </div>

      <div className="card-surface mb-6 p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-silver-500"
            />

            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="جستجوی فایل..."
              className="w-full rounded-xl border border-white/10 bg-ink-950 py-3 pr-10 pl-4 text-sm text-silver-100 outline-none transition focus:border-silver-400/50"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(event) =>
              setTypeFilter(
                event.target.value as "all" | "image" | "document"
              )
            }
            className="rounded-xl border border-white/10 bg-ink-950 px-4 py-3 text-sm text-silver-200 outline-none"
          >
            <option value="all">همه فایل‌ها</option>
            <option value="image">تصاویر</option>
            <option value="document">اسناد</option>
          </select>

          <div className="flex rounded-xl border border-white/10 bg-ink-950 p-1">
            <button
              type="button"
              onClick={() => setView("grid")}
              className={[
                "rounded-lg p-2 transition",
                view === "grid"
                  ? "bg-white/10 text-silver-50"
                  : "text-silver-500 hover:text-silver-200",
              ].join(" ")}
            >
              <Grid2X2 size={18} />
            </button>

            <button
              type="button"
              onClick={() => setView("list")}
              className={[
                "rounded-lg p-2 transition",
                view === "list"
                  ? "bg-white/10 text-silver-50"
                  : "text-silver-500 hover:text-silver-200",
              ].join(" ")}
            >
              <List size={18} />
            </button>
          </div>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="card-surface flex min-h-[300px] flex-col items-center justify-center text-center">
          <FileImage size={42} className="text-silver-600" />
          <h3 className="mt-4 font-semibold text-silver-200">
            رسانه‌ای پیدا نشد
          </h3>
          <p className="mt-2 text-sm text-silver-500">
            عبارت جستجو یا فیلتر انتخابی را تغییر دهید.
          </p>
        </div>
      ) : view === "grid" ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="card-surface group overflow-hidden transition hover:border-white/20"
            >
              <button
                type="button"
                onClick={() => setSelected(item)}
                className="block w-full text-right"
              >
                <div className="flex aspect-[4/3] items-center justify-center overflow-hidden border-b border-white/10 bg-ink-900">
                  {item.type === "image" ? (
                    <img
                      src={item.url}
                      alt={item.name}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <FileText size={52} className="text-silver-500" />
                  )}
                </div>

                <div className="p-4">
                  <div className="truncate text-sm font-semibold text-silver-100">
                    {item.name}
                  </div>

                  <div className="mt-2 flex items-center justify-between text-xs text-silver-500">
                    <span>{item.size}</span>
                    <span>{item.dimensions ?? "PDF"}</span>
                  </div>
                </div>
              </button>

              <div className="flex items-center justify-between border-t border-white/10 px-4 py-3">
                <button
                  type="button"
                  onClick={() => setSelected(item)}
                  className="text-xs text-silver-400 transition hover:text-silver-100"
                >
                  جزئیات
                </button>

                <button
                  type="button"
                  onClick={() => deleteItem(item.id)}
                  className="rounded-lg p-2 text-silver-600 transition hover:bg-red-500/10 hover:text-red-400"
                  title="حذف"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-right text-sm">
              <thead className="border-b border-white/10 bg-white/[0.02] text-xs text-silver-500">
                <tr>
                  <th className="px-5 py-4 font-medium">فایل</th>
                  <th className="px-5 py-4 font-medium">نوع</th>
                  <th className="px-5 py-4 font-medium">حجم</th>
                  <th className="px-5 py-4 font-medium">ابعاد</th>
                  <th className="px-5 py-4 font-medium">تاریخ</th>
                  <th className="px-5 py-4 font-medium">عملیات</th>
                </tr>
              </thead>

              <tbody>
                {filteredItems.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-ink-900">
                          {item.type === "image" ? (
                            <img
                              src={item.url}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <FileText size={20} className="text-silver-500" />
                          )}
                        </div>
                        <span className="max-w-[280px] truncate text-silver-200">
                          {item.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-silver-400">{item.mime}</td>
                    <td className="px-5 py-4 text-silver-400">{item.size}</td>
                    <td className="px-5 py-4 text-silver-400">
                      {item.dimensions ?? "—"}
                    </td>
                    <td className="px-5 py-4 text-silver-500">
                      {item.createdAt}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelected(item)}
                          className="rounded-lg p-2 text-silver-500 hover:bg-white/5 hover:text-silver-100"
                        >
                          <MoreHorizontal size={18} />
                        </button>

                        <button
                          type="button"
                          onClick={() => deleteItem(item.id)}
                          className="rounded-lg p-2 text-silver-600 hover:bg-red-500/10 hover:text-red-400"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-5 backdrop-blur-sm">
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl border border-white/10 bg-ink-900 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div>
                <div className="text-sm font-semibold text-silver-100">
                  اطلاعات رسانه
                </div>
                <div className="mt-1 text-xs text-silver-500">
                  {selected.name}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-2 text-silver-500 hover:bg-white/5 hover:text-silver-100"
              >
                <X size={19} />
              </button>
            </div>

            <div className="grid gap-6 p-5 md:grid-cols-[1fr_280px]">
              <div className="flex min-h-[300px] items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-ink-950">
                {selected.type === "image" ? (
                  <img
                    src={selected.url}
                    alt={selected.name}
                    className="max-h-[420px] max-w-full object-contain"
                  />
                ) : (
                  <div className="text-center">
                    <FileText
                      size={64}
                      className="mx-auto text-silver-500"
                    />
                    <div className="mt-4 text-sm text-silver-300">
                      سند PDF
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div>
                  <div className="text-xs text-silver-500">نام فایل</div>
                  <div className="mt-1 break-all text-sm text-silver-200">
                    {selected.name}
                  </div>
                </div>

                <div>
                  <div className="text-xs text-silver-500">نوع فایل</div>
                  <div className="mt-1 text-sm text-silver-200">
                    {selected.mime}
                  </div>
                </div>

                <div>
                  <div className="text-xs text-silver-500">حجم</div>
                  <div className="mt-1 text-sm text-silver-200">
                    {selected.size}
                  </div>
                </div>

                <div>
                  <div className="text-xs text-silver-500">ابعاد</div>
                  <div className="mt-1 text-sm text-silver-200">
                    {selected.dimensions ?? "—"}
                  </div>
                </div>

                <div>
                  <div className="text-xs text-silver-500">URL</div>
                  <div className="mt-1 break-all rounded-lg border border-white/10 bg-ink-950 p-3 text-xs leading-6 text-silver-400">
                    {selected.url}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => copyUrl(selected.url)}
                  className="btn-secondary w-full"
                >
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                  {copied ? "کپی شد" : "کپی URL"}
                </button>

                <button
                  type="button"
                  onClick={() => deleteItem(selected.id)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-red-500/20 px-5 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500/10"
                >
                  <Trash2 size={16} />
                  حذف رسانه
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
