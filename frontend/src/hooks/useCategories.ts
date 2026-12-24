import { useEffect, useState } from "react";
import { apiClient } from "../api/client";

export interface Category {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
  is_active: boolean;
}

interface UseCategoriesState {
  items: Category[];
  loading: boolean;
  error: string | null;
}

export function useCategories(): UseCategoriesState {
  const [state, setState] = useState<UseCategoriesState>({
    items: [],
    loading: true,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;

    setState((current) => ({
      ...current,
      loading: true,
      error: null,
    }));

    apiClient
      .get<{ categories: Category[] }>("/categories")
      .then((response) => {
        if (cancelled) return;

        setState({
          items: response.categories ?? [],
          loading: false,
          error: null,
        });
      })
      .catch((error: unknown) => {
        if (cancelled) return;

        setState({
          items: [],
          loading: false,
          error:
            error instanceof Error
              ? error.message
              : "دریافت دسته‌بندی‌ها با خطا مواجه شد.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
