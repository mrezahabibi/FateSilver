import { useMemo, useState } from "react";
import { useProducts } from "../../hooks/useProducts";
import { useCategories } from "../../hooks/useCategories";
import { SectionHeading } from "../ui/SectionHeading";
import { Spinner } from "../ui/Spinner";
import { ErrorState } from "../ui/ErrorState";
import { EmptyState } from "../ui/EmptyState";
import { ProductCard } from "../products/ProductCard";
import { ProductDetailModal } from "../products/ProductDetailModal";
import { Product } from "../../types/product";

interface ProductsShowcaseProps {
  onRequestInfo: (product: Product) => void;
}

export function ProductsShowcase({ onRequestInfo }: ProductsShowcaseProps) {
  const [category, setCategory] = useState<string>("all");

  const [selected, setSelected] = useState<Product | null>(null);

  const { items, loading, error } = useProducts(undefined, 50);
  const { items: categories } = useCategories();

  const displayItems = useMemo(() => {
    const filtered =
      category === "all"
        ? items
        : items.filter((product) => product.categoryId === category);

    return [...filtered].sort((a, b) => {
      const categoryOrder = (product: Product) => {
        const value = product.category ?? "";

        if (value.includes("شمش")) return 0;
        if (value.includes("ساچمه")) return 1;

        return 2;
      };

      return (
        categoryOrder(a) - categoryOrder(b) ||
        (a.weight ?? Number.POSITIVE_INFINITY) -
          (b.weight ?? Number.POSITIVE_INFINITY)
      );
    });
  }, [items, category]);

  return (
    <section id="products" className="relative bg-ink-950 py-24 sm:py-32">
      <div className="container-fs">
        <SectionHeading
          eyebrow="مجموعه محصولات"
          title="محصولات نقره فیت‌سیلور"
          description="شمش و ساچمه نقره با خلوص بالا، مناسب سرمایه‌گذاری و نگهداری."
        />

        <div className="mb-10 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setCategory("all")}
            className={`rounded-full border px-5 py-2 text-xs font-medium transition-all duration-300 ${
              category === "all"
                ? "border-silver-100 bg-silver-sheen bg-[length:200%_auto] text-ink-950"
                : "border-white/10 text-silver-400 hover:border-silver-300/40 hover:text-silver-100"
            }`}
          >
            همه
          </button>

          {categories.map((filter) => (
            <button
              key={filter.id}
              type="button"
              onClick={() => setCategory(filter.id)}
              className={`rounded-full border px-5 py-2 text-xs font-medium transition-all duration-300 ${
                category === filter.id
                  ? "border-silver-100 bg-silver-sheen bg-[length:200%_auto] text-ink-950"
                  : "border-white/10 text-silver-400 hover:border-silver-300/40 hover:text-silver-100"
              }`}
            >
              {filter.name}
            </button>
          ))}
        </div>

        {loading && <Spinner label="در حال دریافت محصولات..." />}

        {!loading && error && (
          <ErrorState
            message={error}
            onRetry={() => window.location.reload()}
          />
        )}

        {!loading && !error && displayItems.length === 0 && (
          <EmptyState message="در حال حاضر محصولی برای نمایش وجود ندارد." />
        )}

        {!loading && !error && displayItems.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {displayItems.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={setSelected}
              />
            ))}
          </div>
        )}
      </div>

      <ProductDetailModal
        product={selected}
        onClose={() => setSelected(null)}
        onRequestInfo={(product) => {
          setSelected(null);
          onRequestInfo(product);
        }}
      />
    </section>
  );
}
