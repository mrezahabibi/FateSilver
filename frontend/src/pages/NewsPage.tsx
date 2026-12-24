import { useEffect, useState } from "react";
import { NewsCard } from "../components/news/NewsCard";
import {
  fetchNewsCategories,
} from "../api/news";
import { ApiError } from "../api/client";
import { useNews } from "../hooks/useNews";
import { NewsCategory } from "../types/news";

export default function NewsPage() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [categories, setCategories] = useState<NewsCategory[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const { items, loading, error } = useNews();

  useEffect(() => {
    let cancelled = false;

    setCategoriesLoading(true);

    fetchNewsCategories()
      .then((res) => {
        if (cancelled) return;

        setCategories(
          res.items
            .filter((category) => category.is_active)
            .sort(
              (a, b) =>
                a.sort_order - b.sort_order ||
                a.name.localeCompare(b.name),
            ),
        );

        setCategoriesLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;

        setCategories([]);
        setCategoriesLoading(false);

        if (err instanceof ApiError) {
          console.error(
            "دریافت دسته‌بندی اخبار با خطا مواجه شد:",
            err.message,
          );
        } else {
          console.error(
            "دریافت دسته‌بندی اخبار با خطای نامشخص مواجه شد.",
            err,
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredArticles =
    selectedCategory === "all"
      ? items
      : items.filter(
          (article) =>
            article.category_slug === selectedCategory,
        );

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-ink-950 px-4 pb-20 pt-28 sm:px-6"
    >
      <div className="mx-auto max-w-7xl">
        <section className="mb-12 text-center">
          <span className="mb-4 inline-block rounded-full border border-silver-300/20 bg-white/5 px-4 py-2 text-xs tracking-wider text-silver-400">
            FATESILVER NEWS
          </span>

          <h1 className="mb-4 text-3xl font-black text-silver-50 sm:text-4xl lg:text-5xl">
            اخبار و مقالات
          </h1>

          <p className="mx-auto max-w-2xl text-sm leading-8 text-silver-500 sm:text-base">
            آخرین مطالب، تحلیل‌ها و دانستنی‌های کاربردی درباره نقره،
            سرمایه‌گذاری و بازار فلزات گران‌بها
          </p>
        </section>

        {!categoriesLoading && (
          <div className="mb-10 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`rounded-xl border px-4 py-2.5 text-xs transition-all duration-300 sm:px-5 sm:text-sm ${
                selectedCategory === "all"
                  ? "border-silver-200/50 bg-silver-100 text-ink-950 shadow-lg"
                  : "border-white/10 bg-white/5 text-silver-400 hover:border-silver-300/30 hover:bg-white/10 hover:text-silver-100"
              }`}
            >
              همه
            </button>

            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => setSelectedCategory(category.slug)}
                className={`rounded-xl border px-4 py-2.5 text-xs transition-all duration-300 sm:px-5 sm:text-sm ${
                  selectedCategory === category.slug
                    ? "border-silver-200/50 bg-silver-100 text-ink-950 shadow-lg"
                    : "border-white/10 bg-white/5 text-silver-400 hover:border-silver-300/30 hover:bg-white/10 hover:text-silver-100"
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-16 text-center">
            <p className="text-silver-500">در حال دریافت اخبار...</p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-400/10 bg-red-400/[0.03] p-16 text-center">
            <p className="text-silver-500">
              دریافت اخبار با خطا مواجه شد.
            </p>
          </div>
        ) : filteredArticles.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredArticles.map((article) => (
              <NewsCard
                key={article.id}
                article={article}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-16 text-center">
            <p className="text-silver-500">
              مطلبی برای نمایش وجود ندارد.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
