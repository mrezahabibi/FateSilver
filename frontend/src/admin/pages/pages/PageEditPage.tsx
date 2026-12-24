import { ArrowRight, ImagePlus, Save } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import AdminPageHeader from "@/admin/components/AdminPageHeader";

export default function PageEditPage() {
  const navigate = useNavigate();
  const { id } = useParams();

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="CONTENT"
        title="ویرایش صفحه"
        description={`ویرایش محتوای صفحه ${id ?? ""} و تنظیمات SEO`}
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
                  defaultValue="درباره فیت‌سیلور"
                  className="w-full rounded-xl border border-white/10 bg-ink-950/70 px-4 py-3 text-sm text-silver-100 outline-none focus:border-silver-400/50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-silver-300">
                  Slug
                </label>
                <input
                  type="text"
                  defaultValue={id ?? "about"}
                  dir="ltr"
                  className="w-full rounded-xl border border-white/10 bg-ink-950/70 px-4 py-3 text-left text-sm text-silver-100 outline-none focus:border-silver-400/50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-silver-300">
                  خلاصه صفحه
                </label>
                <textarea
                  rows={3}
                  defaultValue="آشنایی با فیت‌سیلور، خدمات و رویکرد ما در بازار نقره."
                  className="w-full resize-none rounded-xl border border-white/10 bg-ink-950/70 px-4 py-3 text-sm leading-7 text-silver-100 outline-none focus:border-silver-400/50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-silver-300">
                  محتوای صفحه
                </label>
                <textarea
                  rows={16}
                  defaultValue="محتوای اصلی این صفحه در این بخش قرار می‌گیرد. در نسخه نهایی این قسمت به ویرایشگر محتوای کامل متصل خواهد شد."
                  className="w-full resize-y rounded-xl border border-white/10 bg-ink-950/70 px-4 py-3 text-sm leading-8 text-silver-100 outline-none focus:border-silver-400/50"
                />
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
                  defaultValue="درباره فیت‌سیلور | نقره و خدمات تخصصی"
                  className="w-full rounded-xl border border-white/10 bg-ink-950/70 px-4 py-3 text-sm text-silver-100 outline-none focus:border-silver-400/50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-silver-300">
                  Meta Description
                </label>
                <textarea
                  rows={4}
                  defaultValue="آشنایی با فیت‌سیلور و خدمات ما در حوزه نقره."
                  className="w-full resize-none rounded-xl border border-white/10 bg-ink-950/70 px-4 py-3 text-sm leading-7 text-silver-100 outline-none focus:border-silver-400/50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-silver-300">
                  Canonical URL
                </label>
                <input
                  type="url"
                  defaultValue="https://fatesilver.ir/about"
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
                  defaultValue="درباره فیت‌سیلور"
                  className="w-full rounded-xl border border-white/10 bg-ink-950/70 px-4 py-3 text-sm text-silver-100 outline-none focus:border-silver-400/50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-silver-300">
                  OG Description
                </label>
                <textarea
                  rows={3}
                  defaultValue="آشنایی با فیت‌سیلور و خدمات تخصصی آن در حوزه نقره."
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
                <select
                  defaultValue="published"
                  className="w-full rounded-xl border border-white/10 bg-ink-950/70 px-4 py-3 text-sm text-silver-100 outline-none focus:border-silver-400/50"
                >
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
                ذخیره تغییرات
              </button>
            </div>
          </section>

          <section className="card-surface p-5">
            <h2 className="text-lg font-semibold text-silver-100">
              تصویر شاخص
            </h2>

            <div className="mt-4 overflow-hidden rounded-xl border border-white/10 bg-white/[0.02]">
              <img
                src="/images/market/silver-market.jpg"
                alt=""
                className="h-48 w-full object-cover"
              />
            </div>

            <button
              type="button"
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm text-silver-300 transition hover:border-white/20 hover:text-silver-100"
            >
              <ImagePlus size={18} />
              تغییر تصویر
            </button>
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
                https://fatesilver.ir/{id ?? "about"}
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
