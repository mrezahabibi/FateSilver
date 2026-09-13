import { Link } from "react-router-dom";
import { Product } from "../../types/product";

interface ProductCardProps {
  product: Product;
  onSelect?: (product: Product) => void;
}

export function ProductCard({ product, onSelect }: ProductCardProps) {
  return (
    <Link
      to={`/products/${product.slug || product.id}`}
      onClick={() => onSelect?.(product)}
      className="card-surface group flex flex-col overflow-hidden text-right transition-all duration-300 hover:-translate-y-1.5 hover:border-silver-300/30"
    >
      <div className="relative h-72 w-full overflow-hidden bg-ink-800">
        {product.image ? (
          <div className="flex h-full w-full items-center justify-center p-6">
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              className="max-h-full max-w-full object-contain transition-transform duration-700 group-hover:scale-105"
            />
          </div>
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-ink-800 to-ink-700 text-4xl font-black text-silver-600">
            Ag
          </div>
        )}

        <span className="absolute right-3 top-3 rounded-full border border-white/10 bg-ink-950/70 px-3 py-1 text-[11px] text-silver-300 backdrop-blur">
          {product.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="mb-1 font-semibold text-silver-50">
          {product.name}
        </h3>

        <p className="mb-4 line-clamp-2 text-sm leading-6 text-silver-500">
          {product.description}
        </p>

        <div className="mt-auto flex items-center justify-between border-t border-white/10 pt-4 text-xs text-silver-400">
          <span>عیار {product.purity}</span>
          <span>{product.weight} گرم</span>
        </div>
      </div>
    </Link>
  );
}