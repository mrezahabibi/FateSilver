import { ArrowRight, ImagePlus, Save } from "lucide-react";
import { useNavigate } from "react-router-dom";
import AdminPageHeader from "@/admin/components/AdminPageHeader";

export default function PageCreatePage() {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="CONTENT"
        title="ساخت صفحه جدید"
        description="ایجاد یک صفحه مستقل برای سایت همراه با تنظیمات محتوا و SEO"
        actions={
          <button
            type="button"
            onClick={() => navigate("/admindashboard/pages")}
            className="btn-secondary"
          >
            <ArrowRight size={18} />
            بازگشت
          </button>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <section className="card-surface p-6">
            <h2 className="text-lg font-semibold text-silver-100">
              اطلاعات صفحه
            </h2>

            <div className="mt-5 space-y-5">
              <div>
                <label className="mb-2 block text-sm text-silver-300">
                  عنوان صفحه
                </label>
                <input
                  type="text"
                  placeholder="مثلاً درباره فیت‌سیلور"
                  className="w-full rounded-xl border border-white/10 bg-ink-950/70 px-4 py-3 text-sm text-silver-100 outline-none focus:border-silver-400/50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-silver-300">
                  Slug
                </label>
                <input
                  type="text"
                  placeholder="about"
                  dir="ltr"
                  className="w-full rounded-xl border border-white/10 bg-ink-950/70 px-4 py-3 text-left text-sm text-silver-100 outline-none focus:border-silver-400/50"
                />
                <p className="mt-2 text-xs text-silver-500">
                  آدرس عمومی صفحه: fatesilver.ir/slug
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm text-silver-300">
                  خلاصه صفحه
                </label>
                <textarea
                  rows={3}
                  placeholder="خلاصه کوتاهی که درباره این صفحه نمایش داده می‌شود..."
                  className="w-full resize-none rounded-xl border border-white/10 bg-ink-950/70 px-4 py-3 text-sm leading-7 text-silver-100 outline-none focus:border-silver-400/50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-silver-300">
                  محتوای صفحه
                </label>
                <textarea
                  rows={16}
                  placeholder="محتوای اصلی صفحه را اینجا وارد کنید..."
                  className="w-full resize-y rounded-xl border border-white/10 bg-ink-950/70 px-4 py-3 text-sm leading-8 text-silver-100 outline-none focus:border-silver-400/50"
                />
                <p className="mt-2 text-xs text-silver-500">
                  در نسخه نهایی این بخش به ویرایشگر محتوای کامل متصل خواهد شد.
                </p>
              </div>
            </div>
          </section>

          <section className="card-surface p-6">
            <h2 className="text-lg font-semibold text-silver-100">
              تنظیمات SEO
            </h2>

            <div className="mt-5 space-y-5">
              <div>
                <label className="mb-2 block text-sm text-silver-300">
                  SEO Title
                </label>
                <input
                  type="text"
                  placeholder="عنوان مناسب برای موتورهای جستجو"
                  className="w-full rounded-xl border border-white/10 bg-ink-950/70 px-4 py-3 text-sm text-silver-100 outline-none focus:border-silver-400/50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-silver-300">
                  Meta Description
                </label>
                <textarea
                  rows={4}
                  placeholder="توضیحات متا برای صفحه..."
                  className="w-full resize-none rounded-xl border border-white/10 bg-ink-950/70 px-4 py-3 text-sm leading-7 text-silver-100 outline-none focus:border-silver-400/50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-silver-300">
                  Canonical URL
                </label>
                <input
                  type="url"
                  placeholder="https://fatesilver.ir/about"
                  dir="ltr"
                  className="w-full rounded-xl border border-white/10 bg-ink-950/70 px-4 py-3 text-left text-sm text-silver-100 outline-none focus:border-silver-400/50"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-4">
                  <input
                    type="checkbox"
                    defaultChecked
                    className="h-4 w-4 accent-silver-300"
                  />
                  <span className="text-sm text-silver-200">
                    Index در موتورهای جستجو
                  </span>
                </label>

                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-4">
                  <input
                    type="checkbox"
                    defaultChecked
                    className="h-4 w-4 accent-silver-300"
                  />
                  <span className="text-sm text-silver-200">
                    Follow لینک‌ها
                  </span>
                </label>
              </div>
            </div>
          </section>

          <section className="card-surface p-6">
            <h2 className="text-lg font-semibold text-silver-100">
              Open Graph
            </h2>

            <div className="mt-5 space-y-5">
              <div>
                <label className="mb-2 block text-sm text-silver-300">
                  OG Title
                </label>
                <input
                  type="text"
                  placeholder="عنوان اشتراک‌گذاری در شبکه‌های اجتماعی"
                  className="w-full rounded-xl border border-white/10 bg-ink-950/70 px-4 py-3 text-sm text-silver-100 outline-none focus:border-silver-400/50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-silver-300">
                  OG Description
                </label>
                <textarea
                  rows={3}
                  placeholder="توضیحات هنگام اشتراک‌گذاری..."
                  className="w-full resize-none rounded-xl border border-white/10 bg-ink-950/70 px-4 py-3 text-sm leading-7 text-silver-100 outline-none focus:border-silver-400/50"
                />
              </div>
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="card-surface p-5">
            <h2 className="text-lg font-semibold text-silver-100">
              انتشار
            </h2>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-2 block text-sm text-silver-300">
                  وضعیت
                </label>
                <select className="w-full rounded-xl border border-white/10 bg-ink-950/70 px-4 py-3 text-sm text-silver-100 outline-none focus:border-silver-400/50">
                  <option value="draft">پیش‌نویس</option>
                  <option value="published">منتشر شده</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-silver-300">
                  تاریخ انتشار
                </label>
                <input
                  type="datetime-local"
                  className="w-full rounded-xl border border-white/10 bg-ink-950/70 px-4 py-3 text-sm text-silver-100 outline-none focus:border-silver-400/50"
                />
              </div>

              <button
                type="button"
                className="btn-primary w-full"
                onClick={() => navigate("/admindashboard/pages")}
              >
                <Save size={18} />
                ذخیره صفحه
              </button>
            </div>
          </section>

          <section className="card-surface p-5">
            <h2 className="text-lg font-semibold text-silver-100">
              تصویر شاخص
            </h2>

            <div className="mt-4 flex min-h-48 items-center justify-center rounded-xl border border-dashed border-white/10 bg-white/[0.02]">
              <button
                type="button"
                className="flex flex-col items-center gap-3 text-silver-500 transition hover:text-silver-200"
              >
                <ImagePlus size={30} />
                <span className="text-sm">
                  انتخاب از Media Library
                </span>
              </button>
            </div>
          </section>

          <section className="card-surface p-5">
            <h2 className="text-lg font-semibold text-silver-100">
              پیش‌نمایش آدرس
            </h2>

            <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.02] p-4">
              <div className="text-xs text-silver-500">
                URL عمومی
              </div>
              <div
                dir="ltr"
                className="mt-2 break-all text-sm text-silver-300"
              >
                https://fatesilver.ir/your-slug
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
