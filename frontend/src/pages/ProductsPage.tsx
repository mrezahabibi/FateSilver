import { useMemo, useState } from "react";
import { useCategories } from "../hooks/useCategories";
import { Product } from "../types/product";
import { ProductCard } from "../components/products/ProductCard";
import { ProductDetailModal } from "../components/products/ProductDetailModal";
import { ContactModal } from "../components/contact/ContactModal";
import { useProducts } from "../hooks/useProducts";


export default function ProductsPage() {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [contactProduct, setContactProduct] = useState<Product | null>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [category, setCategory] = useState<string>("all");

  const { items, loading, error } = useProducts(undefined, 50);
  const { items: categories } = useCategories();

  const filteredProducts = useMemo(() => {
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

  function openContact(product: Product) {
    setSelectedProduct(null);
    setContactProduct(product);
    setContactOpen(true);
  }

  function closeContact() {
    setContactOpen(false);
    setContactProduct(null);
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-ink-950 px-4 pb-20 pt-28 sm:px-6"
    >
      <div className="mx-auto max-w-7xl">
        <section className="mb-12 text-center">
          <span className="mb-4 inline-block rounded-full border border-silver-300/20 bg-white/5 px-4 py-2 text-xs tracking-wider text-silver-400">
            FATESILVER COLLECTION
          </span>

          <h1 className="mb-4 text-3xl font-black text-silver-50 sm:text-4xl lg:text-5xl">
            محصولات نقره
          </h1>

          <p className="mx-auto max-w-2xl text-sm leading-8 text-silver-500 sm:text-base">
            مجموعه‌ای از محصولات نقره فیت‌سیلور با خلوص بالا، مناسب
            سرمایه‌گذاری، نگهداری و حفظ ارزش دارایی.
          </p>
        </section>

        <div className="mb-10 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => setCategory("all")}
            className={`rounded-xl border px-6 py-3 text-sm transition-all duration-300 ${
              category === "all"
                ? "border-silver-200/50 bg-silver-100 text-ink-950 shadow-lg"
                : "border-white/10 bg-white/5 text-silver-400 hover:border-silver-300/30 hover:bg-white/10 hover:text-silver-100"
            }`}
          >
            همه
          </button>

          {categories.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setCategory(item.id)}
              className={`rounded-xl border px-6 py-3 text-sm transition-all duration-300 ${
                category === item.id
                  ? "border-silver-200/50 bg-silver-100 text-ink-950 shadow-lg"
                  : "border-white/10 bg-white/5 text-silver-400 hover:border-silver-300/30 hover:bg-white/10 hover:text-silver-100"
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-[430px] animate-pulse rounded-2xl border border-white/10 bg-white/[0.03]"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-10 text-center">
            <p className="mb-4 text-sm text-red-400">{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-primary"
            >
              تلاش دوباره
            </button>
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={setSelectedProduct}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-16 text-center">
            <p className="text-silver-500">
              محصولی در این دسته‌بندی وجود ندارد.
            </p>
          </div>
        )}
      </div>

      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onRequestInfo={openContact}
        />
      )}

      <ContactModal
        open={contactOpen}
        onClose={closeContact}
        presetProduct={contactProduct}
      />
    </main>
  );
}
