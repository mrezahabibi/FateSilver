import { useEffect, useState } from "react";
import { fetchProducts } from "../api/products";
import { ApiError } from "../api/client";
import { Product } from "../types/product";

interface ApiProduct {
  id: string;
  name: string;
  slug: string;
  category?: string | null;
  category_id?: string | null;
  weight_grams?: string | number | null;
  purity?: string | null;
  short_description?: string | null;
  description?: string | null;
  specifications?: Record<string, string>;
  image_url?: string | null;
  is_active?: boolean;
}

interface UseProductsState {
  items: Product[];
  loading: boolean;
  error: string | null;
}

function getProductImage(product: ApiProduct): string | undefined {
  if (product.image_url) {
    return product.image_url;
  }

  const name = product.name.toLowerCase();
  const weight = Number(product.weight_grams);

  if (name.includes("ساچمه") || product.category === "granule") {
    if (weight === 10) return "/images/products/Silver-10g.jpg";
    if (weight === 50) return "/images/products/Silver-50g.png";
    if (weight === 100) return "/images/products/Silver-100g.png";
    if (weight === 250) return "/images/products/Silver-250g.png";
  }

  if (name.includes("شمش") || product.category === "bar") {
    if (weight === 10) return "/images/products/silver-bar-10g.png";
    if (weight === 50) return "/images/products/silver-bar-50g.png";
    if (weight === 100) return "/images/products/silver-bar-100g.png";
    if (weight === 250) return "/images/products/silver-bar-250g.png";
  }

  return "/images/products/silver-bar-100g.png";
}

function mapProduct(product: ApiProduct): Product {
  const weight =
    product.weight_grams !== null &&
    product.weight_grams !== undefined
      ? Number(product.weight_grams)
      : undefined;

  return {
    id: product.id,
    slug: product.slug,
    name: product.name,

    image: getProductImage(product),
    imageUrl: product.image_url,

    weight,
    weightGrams: weight ?? null,

    purity: product.purity,

    category: product.category ?? undefined,
    categoryId: product.category_id ?? undefined,

    description:
      product.description ??
      product.short_description ??
      undefined,

    specifications: product.specifications ?? {},

    active: product.is_active,
    isActive: product.is_active,
  };
}

export function useProducts(
  category?: string,
  limit = 8
): UseProductsState {
  const [state, setState] = useState<UseProductsState>({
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

    fetchProducts({
      category,
      limit,
    })
      .then((res) => {
        if (cancelled) return;

        const items = res.items.map((product) =>
          mapProduct(product as unknown as ApiProduct)
        );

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
            : "دریافت محصولات با خطا مواجه شد.";

        setState({
          items: [],
          loading: false,
          error: message,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [category, limit]);

  return state;
}
