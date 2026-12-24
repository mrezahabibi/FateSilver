import { Link } from "react-router-dom";
import { NewsArticle } from "../../types/news";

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

interface NewsCardProps {
  article: NewsArticle;
}

export function NewsCard({ article }: NewsCardProps) {
  return (
    <Link
      to={`/news/${article.slug}`}
      className="card-surface group flex h-full flex-col overflow-hidden text-right font-vazir transition-all duration-300 hover:-translate-y-2 hover:border-silver-300/30 hover:shadow-2xl hover:shadow-black/30"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-ink-800">
        {article.image_url ? (
          <img
            src={article.image_url}
            alt={article.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-ink-800 to-ink-700 text-4xl font-black text-silver-600">
            FS
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/70 via-transparent to-transparent opacity-70" />

        {article.category && (
          <span className="absolute right-4 top-4 rounded-full border border-white/10 bg-ink-950/75 px-3 py-1.5 text-[11px] text-silver-200 backdrop-blur-md">
            {article.category}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex items-center justify-between gap-3 text-[11px] text-silver-500">
          <span>{formatDate(article.published_at)}</span>

          <span className="text-silver-600 transition-colors group-hover:text-silver-400">
            مطالعه مقاله ←
          </span>
        </div>

        <h3 className="mb-3 line-clamp-2 text-base font-bold leading-7 text-silver-50 transition-colors group-hover:text-white">
          {article.title}
        </h3>

        <p className="line-clamp-3 text-sm leading-7 text-silver-500">
          {article.summary}
        </p>
      </div>
    </Link>
  );
}
