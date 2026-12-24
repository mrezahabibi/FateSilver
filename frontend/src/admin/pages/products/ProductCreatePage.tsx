import { ArrowRight, Save } from "lucide-react";
import { useNavigate } from "react-router-dom";

import AdminPageHeader from "@/admin/components/AdminPageHeader";

export default function ProductCreatePage() {
  const navigate = useNavigate();

  return (
    <div dir="rtl">
      <AdminPageHeader
        eyebrow="CONTENT / PRODUCTS"
        title="افزودن محصول"
        description="اطلاعات پایه محصول را وارد کنید. بخش رسانه و SEO نیز در همین فرم تکمیل خواهد شد."
        actions={
          <button
            type="button"
            onClick={() => navigate("/admindashboard/products")}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm text-silver-300 transition hover:bg-white/5"
          >
            <ArrowRight className="h-4 w-4" />
            بازگشت
          </button>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
        <section className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 sm:p-6">
          <h3 className="text-base font-semibold text-silver-100">
            اطلاعات محصول
          </h3>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <label className="space-y-2">
              <span className="text-xs text-silver-500">نام محصول</span>
              <input
                type="text"
                placeholder="مثلاً شمش نقره ۱۰۰ گرمی"
                className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.03] px-3 text-sm text-silver-100 outline-none placeholder:text-silver-600 focus:border-silver-400/30"
              />
            </label>

            <label className="space-y-2">
              <span className="text-xs text-silver-500">Slug</span>
              <input
                type="text"
                dir="ltr"
                placeholder="silver-bar-100g"
                className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.03] px-3 text-left text-sm text-silver-100 outline-none placeholder:text-silver-600 focus:border-silver-400/30"
              />
            </label>

            <label className="space-y-2">
              <span className="text-xs text-silver-500">دسته‌بندی</span>
              <select className="h-11 w-full rounded-xl border border-white/10 bg-ink-900 px-3 text-sm text-silver-300 outline-none">
                <option>شمش نقره</option>
                <option>گرانول</option>
              </select>
            </label>

            <label className="space-y-2">
              <span className="text-xs text-silver-500">عیار</span>
              <input
                type="text"
                placeholder="999"
                className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.03] px-3 text-sm text-silver-100 outline-none placeholder:text-silver-600 focus:border-silver-400/30"
              />
            </label>

            <label className="space-y-2">
              <span className="text-xs text-silver-500">وزن</span>
              <input
                type="text"
                placeholder="100 گرم"
                className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.03] px-3 text-sm text-silver-100 outline-none placeholder:text-silver-600"
              />
            </label>

            <label className="space-y-2">
              <span className="text-xs text-silver-500">وضعیت انتشار</span>
              <select className="h-11 w-full rounded-xl border border-white/10 bg-ink-900 px-3 text-sm text-silver-300 outline-none">
                <option>پیش‌نویس</option>
                <option>منتشر شده</option>
              </select>
            </label>
          </div>

          <div className="mt-5 space-y-2">
            <span className="text-xs text-silver-500">توضیحات کوتاه</span>
            <textarea
              rows={3}
              placeholder="توضیح کوتاه محصول..."
              className="w-full rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm leading-7 text-silver-100 outline-none placeholder:text-silver-600 focus:border-silver-400/30"
            />
          </div>

          <div className="mt-5 space-y-2">
            <span className="text-xs text-silver-500">توضیحات کامل</span>
            <textarea
              rows={8}
              placeholder="محتوای کامل محصول..."
              className="w-full rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm leading-7 text-silver-100 outline-none placeholder:text-silver-600 focus:border-silver-400/30"
            />
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-xl bg-silver-100 px-5 py-2.5 text-sm font-semibold text-ink-950 transition hover:bg-white"
            >
              <Save className="h-4 w-4" />
              ذخیره محصول
            </button>
          </div>
        </section>

        <aside className="space-y-5">
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
            <h3 className="text-sm font-semibold text-silver-100">تصویر اصلی</h3>
            <div className="mt-4 flex h-48 items-center justify-center rounded-xl border border-dashed border-white/10 bg-white/[0.02] text-xs text-silver-600">
              انتخاب تصویر از Media Library
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
            <h3 className="text-sm font-semibold text-silver-100">SEO</h3>
            <p className="mt-2 text-xs leading-6 text-silver-600">
              تنظیمات SEO در مرحله بعد به فرم متصل می‌شود.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
