import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchProductById } from "../api/products";
import { ApiError } from "../api/client";
import { Product } from "../types/product";
import { ContactModal } from "../components/contact/ContactModal";

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [contactOpen, setContactOpen] = useState(false);

  const productImageUrl =
    product?.slug === "silver-shot-10g"
      ? "/images/products/Silver-10g.jpg"
      : product?.slug === "silver-shot-50g"
        ? "/images/products/Silver-50g.png"
        : product?.slug === "silver-shot-100g"
          ? "/images/products/Silver-100g.png"
          : product?.slug === "silver-shot-250g"
            ? "/images/products/Silver-250g.png"
            : product?.slug?.startsWith("silver-bar-")
              ? `/images/products/${product.slug}.png`
              : product?.image
                ? new URL(product.image, window.location.origin).href
                : undefined;

  useEffect(() => {
    if (!id) {
      setError("شناسه محصول معتبر نیست.");
      setLoading(false);
      return;
    }

    let cancelled = false;

    setLoading(true);
    setError(null);

    fetchProductById(id)
      .then((res) => {
        if (cancelled) return;
        setProduct(res.item);
      })
      .catch((err: unknown) => {
        if (cancelled) return;

        setError(
          err instanceof ApiError
            ? err.message
            : "دریافت اطلاعات محصول با خطا مواجه شد.",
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
  }, [id]);

  useEffect(() => {
    if (!product) {
      document.title = "محصولات نقره | FateSilver";
      return;
    }

    const title = `${product.name} | FateSilver`;
    const description =
      product.description ||
      `${product.name} از محصولات نقره FateSilver با تمرکز بر اصالت و کیفیت.`;

    document.title = title;

    const setMeta = (
      attribute: "name" | "property",
      key: string,
      content: string,
    ) => {
      let element = document.head.querySelector<HTMLMetaElement>(
        `meta[${attribute}="${key}"]`,
      );

      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attribute, key);
        document.head.appendChild(element);
      }

      element.setAttribute("content", content);
    };

    setMeta("name", "description", description);
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:type", "product");
    setMeta("property", "og:url", window.location.href);

    if (product.image) {
      setMeta("property", "og:image", new URL(product.image, window.location.origin).href);
    }

    let canonical = document.head.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]',
    );

    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }

    canonical.setAttribute("href", window.location.href);

    const structuredDataId = "fatesilver-product-structured-data";

    document.getElementById(structuredDataId)?.remove();

    const productUrl = window.location.href;
    const productImage = product.image
      ? new URL(product.image, window.location.origin).href
      : undefined;

    const productSchema: Record<string, unknown> = {
      "@type": "Product",
      "@id": `${productUrl}#product`,
      "name": product.name,
      "description": description,
      "url": productUrl,
      "brand": {
        "@type": "Brand",
        "name": "FateSilver"
      },
      "category": product.category || "??????? ????",
      "material": "Silver"
    };

    if (productImage) {
      productSchema.image = [productImage];
    }

    if (product.weight !== undefined && product.weight !== null) {
      productSchema.weight = {
        "@type": "QuantitativeValue",
        "value": Number(product.weight),
        "unitCode": "GRM"
      };
    }

    if (product.purity) {
      productSchema.additionalProperty = [
        {
          "@type": "PropertyValue",
          "name": "????",
          "value": String(product.purity)
        }
      ];
    }

    const breadcrumbSchema = {
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "FateSilver",
          "item": "https://fatesilver.ir/"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "??????? ????",
          "item": "https://fatesilver.ir/products"
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": product.name,
          "item": productUrl
        }
      ]
    };

    const structuredDataScript = document.createElement("script");
    structuredDataScript.id = structuredDataId;
    structuredDataScript.type = "application/ld+json";
    structuredDataScript.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [productSchema, breadcrumbSchema]
    });

    document.head.appendChild(structuredDataScript);

    return () => {
      document.title = "FateSilver | مرجع تخصصی نقره و محصولات نقره‌ای";
    };
  }, [product]);

  if (loading) {
    return (
      <main
        dir="rtl"
        className="min-h-screen bg-ink-950 px-4 pb-20 pt-28 sm:px-6"
      >
        <div className="mx-auto max-w-6xl">
          <div className="h-[500px] animate-pulse rounded-2xl border border-white/10 bg-white/[0.03]" />
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-ink-950 px-6 pt-20"
      >
        <div className="text-center">
          <h1 className="mb-4 text-2xl font-bold text-silver-50">
            محصول پیدا نشد
          </h1>

          <p className="mb-6 text-sm text-silver-500">
            {error || "محصول موردنظر در دسترس نیست."}
          </p>

          <Link to="/products" className="btn-primary inline-block">
            بازگشت به محصولات
          </Link>
        </div>
      </main>
    );
  }

  return (
    <>
      <main
        dir="rtl"
        className="min-h-screen bg-ink-950 px-4 pb-20 pt-28 sm:px-6"
      >
        <div className="mx-auto max-w-6xl">
          <Link
            to="/products"
            className="mb-8 inline-flex items-center text-sm text-silver-500 transition hover:text-silver-200"
          >
            ← بازگشت به محصولات
          </Link>

          <article className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
            <div className="grid lg:grid-cols-2">
              <div className="relative min-h-[360px] bg-ink-800 sm:min-h-[500px]">
                {productImageUrl ? (
                  <div className="flex h-full min-h-[360px] w-full items-center justify-center p-8 sm:min-h-[500px]">
                    <img
                      src={productImageUrl}
                      alt={product.name}
                      className="max-h-[460px] max-w-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="flex h-full min-h-[360px] items-center justify-center text-6xl font-black text-silver-600 sm:min-h-[500px]">
                    Ag
                  </div>
                )}

                <span className="absolute right-5 top-5 rounded-full border border-white/10 bg-ink-950/70 px-4 py-2 text-xs text-silver-300 backdrop-blur">
                  {product.category}
                </span>
              </div>

              <div className="p-6 sm:p-10">
                <span className="mb-4 inline-block text-xs tracking-wider text-silver-500">
                  FATESILVER COLLECTION
                </span>

                <h1 className="mb-5 text-3xl font-black text-silver-50 sm:text-4xl">
                  {product.name}
                </h1>

                {product.description && (
                  <p className="mb-8 text-sm leading-8 text-silver-400 sm:text-base">
                    {product.description}
                  </p>
                )}

                <div className="mb-8 grid grid-cols-2 gap-4 rounded-xl border border-white/10 bg-ink-950/40 p-5 sm:grid-cols-3">
                  <div>
                    <p className="text-xs text-silver-500">وزن</p>
                    <p className="mt-2 font-semibold text-silver-100">
                      {product.weight ?? "—"} گرم
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-silver-500">عیار</p>
                    <p className="mt-2 font-semibold text-silver-100">
                      {product.purity || "—"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-silver-500">وضعیت</p>
                    <p className="mt-2 font-semibold text-silver-100">
                      {product.active
                        ? "موجود برای استعلام"
                        : "غیرفعال"}
                    </p>
                  </div>
                </div>

                {product.specifications &&
                  Object.keys(product.specifications).length > 0 && (
                    <div className="mb-8">
                      <h2 className="mb-4 text-sm font-semibold text-silver-100">
                        مشخصات فنی
                      </h2>

                      <ul className="space-y-3">
                        {Object.entries(product.specifications).map(
                          ([key, value]) => (
                            <li
                              key={key}
                              className="flex items-center justify-between border-b border-white/5 pb-3 text-sm"
                            >
                              <span className="text-silver-500">{key}</span>
                              <span className="text-silver-200">
                                {String(value)}
                              </span>
                            </li>
                          ),
                        )}
                      </ul>
                    </div>
                  )}

                <p className="mb-6 text-xs leading-6 text-silver-600">
                  فیت‌سیلور امکان خرید آنلاین یا پرداخت اینترنتی ندارد.
                  برای دریافت اطلاعات بیشتر و استعلام قیمت، فرم درخواست
                  اطلاعات را تکمیل کنید.
                </p>

                <button
                  type="button"
                  onClick={() => setContactOpen(true)}
                  className="btn-primary w-full"
                >
                  درخواست اطلاعات بیشتر
                </button>
              </div>
            </div>
          </article>
        </div>
      </main>

      <ContactModal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        presetProduct={product}
      />
    </>
  );
}