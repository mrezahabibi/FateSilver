import { useEffect, useState } from "react";
import { fetchNews } from "../api/news";
import { ApiError } from "../api/client";
import { NewsArticle } from "../types/news";

interface UseNewsState {
  items: NewsArticle[];
  loading: boolean;
  error: string | null;
}

export function useNews(category?: string, limit = 6): UseNewsState {
  const [state, setState] = useState<UseNewsState>({
    items: [],
    loading: true,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null }));

    fetchNews({ category, limit })
      .then((res) => {
        if (cancelled) return;
        setState({ items: res.items, loading: false, error: null });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message =
          err instanceof ApiError ? err.message : "دریافت اخبار با خطا مواجه شد.";
        setState({ items: [], loading: false, error: message });
      });

    return () => {
      cancelled = true;
    };
  }, [category, limit]);

  return state;
}
