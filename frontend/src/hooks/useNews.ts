import { useEffect, useState } from "react";
import { fetchNews } from "../api/news";
import { ApiError } from "../api/client";
import { NewsArticle } from "../types/news";

interface UseNewsState {
  items: NewsArticle[];
  loading: boolean;
  error: string | null;
}

export function useNews(
  categorySlug?: string,
  limit?: number,
): UseNewsState {
  const [state, setState] = useState<UseNewsState>({
    items: [],
    loading: true,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;

    setState((s) => ({
      ...s,
      loading: true,
      error: null,
    }));

    fetchNews()
      .then((res) => {
        if (cancelled) return;

        let items = res.items;

        if (categorySlug) {
          items = items.filter(
            (item) => item.category_slug === categorySlug,
          );
        }

        if (typeof limit === "number" && limit > 0) {
          items = items.slice(0, limit);
        }

        setState({
          items,
          loading: false,
          error: null,
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;

        const message =
          err instanceof ApiError
            ? err.message
            : "دریافت اخبار با خطا مواجه شد.";

        setState({
          items: [],
          loading: false,
          error: message,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [categorySlug, limit]);

  return state;
}
