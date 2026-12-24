import { useEffect, useState } from "react";
import { fetchFeaturedNews } from "../../api/news";
import type { NewsArticle } from "../../types/news";
import { NewsCard } from "../news/NewsCard";
import { SectionHeading } from "../ui/SectionHeading";
import { Spinner } from "../ui/Spinner";
import { ErrorState } from "../ui/ErrorState";
import { NewsModal } from "../news/NewsModal";

export default function NewsSection() {
  const [items, setItems] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedNews, setSelectedNews] = useState<NewsArticle | null>(null);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError(null);

    fetchFeaturedNews()
      .then((res) => {
        if (cancelled) return;

        const featuredWithImage = res.items
          .filter((item) => item.is_featured && Boolean(item.image_url))
          .slice(0, 3);

        setItems(featuredWithImage);
      })
      .catch((err: unknown) => {
        if (cancelled) return;

        setItems([]);
        setError(
          err instanceof Error
            ? err.message
            : "دریافت اخبار با خطا مواجه شد.",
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
  }, []);

  return (
    <section className="py-16 sm:py-20" dir="rtl">
      <div className="container mx-auto px-4">
        <SectionHeading
          eyebrow="تازه‌ترین مطالب"
          title="اخبار و مقالات"
          description="آخرین اخبار، تحلیل‌ها و تازه‌ترین تحولات بازار را دنبال کنید."
        />

        {loading && (
          <div className="flex min-h-[220px] items-center justify-center">
            <Spinner />
          </div>
        )}

        {!loading && error && (
          <div className="mt-8">
            <ErrorState message={error} />
          </div>
        )}

        {!loading && !error && items.length > 0 && (
          <div className="mt-10 grid items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
            {items.map((article) => (
              <NewsCard key={article.id} article={article} />
            ))}
          </div>
        )}

        {!loading && !error && items.length === 0 && (
          <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-12 text-center text-sm text-white/50">
            {"در حال حاضر خبری برای نمایش وجود ندارد."}
          </div>
        )}
      </div>

      {selectedNews && (
        <NewsModal
          article={selectedNews}
          onClose={() => setSelectedNews(null)}
        />
      )}
    </section>
  );
}
