import { Modal } from "../ui/Modal";
import { Product } from "../../types/product";

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onRequestInfo: (product: Product) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onRequestInfo,
}: ProductDetailModalProps) {
  return (
    <Modal open={!!product} onClose={onClose} labelledBy="product-modal-title">
      {product && (
        <div>
          <div className="relative h-80 w-full overflow-hidden rounded-t-2xl bg-ink-800 sm:h-96">
            {product.image ? (
              <div className="flex h-full w-full items-center justify-center p-8">
                <img
                  src={product.image}
                  alt={product.name}
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            ) : (
              <div className="flex h-full w-full items-center justify-center text-5xl font-black text-silver-600">
                Ag
              </div>
            )}

            <span className="absolute right-4 top-4 rounded-full border border-white/10 bg-ink-950/70 px-3 py-1 text-xs text-silver-300 backdrop-blur">
              {product.category}
            </span>
          </div>

          <div className="p-6 sm:p-8">
            <h3
              id="product-modal-title"
              className="mb-3 text-2xl font-bold text-silver-50"
            >
              {product.name}
            </h3>

            <p className="mb-6 text-sm leading-7 text-silver-400">
              {product.description}
            </p>

            <div className="mb-6 grid grid-cols-2 gap-4 rounded-xl border border-white/10 bg-ink-950/40 p-4 text-sm sm:grid-cols-3">
              <div>
                <p className="text-silver-500">وزن</p>
                <p className="mt-1 font-semibold text-silver-100">
                  {product.weight} گرم
                </p>
              </div>

              <div>
                <p className="text-silver-500">عیار</p>
                <p className="mt-1 font-semibold text-silver-100">
                  {product.purity}
                </p>
              </div>

              <div>
                <p className="text-silver-500">وضعیت</p>
                <p className="mt-1 font-semibold text-silver-100">
                  {product.active ? "موجود برای استعلام" : "غیرفعال"}
                </p>
              </div>
            </div>

            {product.specifications &&
              Object.keys(product.specifications).length > 0 && (
                <div className="mb-6">
                  <h4 className="mb-3 text-sm font-semibold text-silver-100">
                    مشخصات فنی
                  </h4>

                  <ul className="space-y-2 text-sm">
                    {Object.entries(product.specifications).map(
                      ([key, value]) => (
                        <li
                          key={key}
                          className="flex items-center justify-between border-b border-white/5 pb-2 text-silver-400"
                        >
                          <span>{key}</span>
                          <span className="text-silver-200">
                            {String(value)}
                          </span>
                        </li>
                      )
                    )}
                  </ul>
                </div>
              )}

            <p className="mb-5 text-xs leading-6 text-silver-600">
              فیت‌سیلور امکان خرید آنلاین یا پرداخت اینترنتی ندارد. برای
              دریافت اطلاعات بیشتر و استعلام قیمت، فرم زیر را تکمیل کنید.
            </p>

            <button
              onClick={() => onRequestInfo(product)}
              className="btn-primary w-full"
            >
              درخواست اطلاعات بیشتر
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
