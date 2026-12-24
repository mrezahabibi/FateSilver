import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchNewsById } from "../api/news";
import { ApiError } from "../api/client";
import { NewsArticle } from "../types/news";

function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "";

  try {
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(dateStr));
  } catch {
    return "";
  }
}

export default function NewsDetailPage() {
  const { id } = useParams<{ id: string }>();

  const [article, setArticle] = useState<NewsArticle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setArticle(null);
      setError("مقاله موردنظر پیدا نشد.");
      setLoading(false);
      return;
    }

    let cancelled = false;

    setLoading(true);
    setError(null);

    fetchNewsById(id)
      .then((response) => {
        if (cancelled) return;

        setArticle(response.item);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;

        if (err instanceof ApiError && err.status === 404) {
          setError("مقاله موردنظر پیدا نشد.");
        } else {
          setError("دریافت مقاله با خطا مواجه شد.");
        }

        setArticle(null);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <main
        dir="rtl"
        className="min-h-screen bg-ink-950 px-4 pb-20 pt-32 sm:px-6"
      >
        <div className="mx-auto max-w-4xl">
          <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-16 text-center">
            <p className="text-silver-500">در حال دریافت مقاله...</p>
          </div>
        </div>
      </main>
    );
  }

  if (error || !article) {
    return (
      <main
        dir="rtl"
        className="min-h-screen bg-ink-950 px-4 pb-20 pt-32 sm:px-6"
      >
        <div className="mx-auto max-w-2xl">
          <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-10 text-center sm:p-16">
            <div className="mb-6 text-5xl font-black text-silver-700">
              FS
            </div>

            <h1 className="mb-3 text-2xl font-bold text-silver-50">
              {error ?? "مقاله موردنظر پیدا نشد."}
            </h1>

            <p className="mb-8 text-sm leading-7 text-silver-500">
              ممکن است این خبر حذف شده باشد یا در حال حاضر قابل نمایش نباشد.
            </p>

            <Link
              to="/news"
              className="inline-flex items-center rounded-xl border border-silver-300/20 bg-white/5 px-5 py-3 text-sm text-silver-200 transition hover:border-silver-300/40 hover:bg-white/10 hover:text-white"
            >
              بازگشت به اخبار
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-ink-950 px-4 pb-20 pt-28 sm:px-6"
    >
      <article className="mx-auto max-w-4xl">
        <div className="mb-8">
          <Link
            to="/news"
            className="text-sm text-silver-500 transition-colors hover:text-silver-200"
          >
            ← بازگشت به اخبار
          </Link>
        </div>

        <header className="mb-8">
          <div className="mb-5 flex flex-wrap items-center gap-3 text-xs text-silver-500">
            {article.category && (
              <span className="rounded-full border border-silver-300/20 bg-white/5 px-3 py-1.5 text-silver-300">
                {article.category}
              </span>
            )}

            {article.published_at && (
              <span>{formatDate(article.published_at)}</span>
            )}
          </div>

          <h1 className="mb-6 text-3xl font-black leading-[1.8] text-silver-50 sm:text-4xl lg:text-5xl">
            {article.title}
          </h1>

          {article.summary && (
            <p className="text-base leading-9 text-silver-400 sm:text-lg">
              {article.summary}
            </p>
          )}
        </header>

        <div className="mb-10 overflow-hidden rounded-3xl border border-white/10 bg-ink-900">
          {article.image_url ? (
            <img
              src={article.image_url}
              alt={article.title}
              className="max-h-[560px] w-full object-cover"
            />
          ) : (
            <div className="flex aspect-[16/9] items-center justify-center bg-gradient-to-br from-ink-900 to-ink-800">
              <span className="text-7xl font-black text-silver-700 sm:text-8xl">
                FS
              </span>
            </div>
          )}
        </div>

        {article.content?.trim() &&
          article.content.trim() !== article.summary?.trim() && (
            <div className="rounded-3xl border border-white/10 bg-white/[0.02] p-6 sm:p-8 lg:p-10">
              <div className="whitespace-pre-line text-sm leading-9 text-silver-300 sm:text-base sm:leading-10">
                {article.content}
              </div>
            </div>
          )}

        <div className="mt-10 border-t border-white/10 pt-6">
          <Link
            to="/news"
            className="text-sm text-silver-500 transition-colors hover:text-silver-200"
          >
            ← مشاهده سایر اخبار و مقالات
          </Link>
        </div>
      </article>
    </main>
  );
}
