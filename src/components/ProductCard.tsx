import { Badge } from "@/components/ui/Badge";
import { ShoeImage } from "@/components/ShoeImage";
import { productImage } from "@/lib/productImage";
import { usd, genderLabel } from "@/lib/format";

export type ProductCardData = {
  brand: string;
  model: string;
  gender: "men" | "women" | "unisex";
  category: string;
  /** Best in-stock price (the "from" price). */
  bestPrice: number;
  /** Pre-sale price when this product's best offer is on sale. */
  originalPrice?: number;
  retailerCount: number;
  soldOut?: boolean;
};

const categoryLabel: Record<string, string> = {
  daily_trainer: "Daily trainer",
  max_cushion: "Max cushion",
  tempo: "Tempo",
  racing: "Racing",
  trail: "Trail",
  stability: "Stability",
};

/**
 * Grid card. Signature line is the price: "from $XX · N retailers".
 * Sale state struck the original and renders the deal in the savings color.
 */
export function ProductCard({ product }: { product: ProductCardData }) {
  const onSale = product.originalPrice != null && !product.soldOut;

  return (
    <article className="group flex flex-col overflow-hidden rounded-card border border-line/70 bg-surface shadow-soft transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-lift">
      {/* Image area — resolved by category via productImage() (one source of truth). */}
      <div className="relative aspect-square overflow-hidden bg-surface-sunk">
        <ShoeImage
          src={productImage(product)}
          alt={`${product.brand} ${product.model}`}
          sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
          className={`animate-fade object-cover transition-transform duration-500 group-hover:scale-[1.04] ${
            product.soldOut ? "opacity-55 grayscale" : ""
          }`}
        />
        <div className="absolute left-3 top-3 flex gap-2">
          {onSale && <Badge tone="savings">Sale</Badge>}
          {product.soldOut && <Badge tone="muted">Out of stock</Badge>}
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-col gap-1">
          <span className="text-2xs font-bold uppercase tracking-widest text-accent">
            {categoryLabel[product.category] ?? product.category}
          </span>
          <h3 className="font-display text-lg font-bold leading-tight">
            <span className="text-muted">{product.brand}</span>{" "}
            {product.model}
          </h3>
          <span className="text-sm text-muted">
            {genderLabel(product.gender)}
          </span>
        </div>

        {/* Price line — pinned to the bottom of the card */}
        <div className="mt-auto pt-2">
          {product.soldOut ? (
            <p className="text-base font-semibold text-muted">
              Currently unavailable
            </p>
          ) : (
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="text-sm text-muted">from</span>
              <span
                className={`text-2xl font-extrabold tabular-nums ${
                  onSale ? "text-savings-strong" : "text-text"
                }`}
              >
                {usd(product.bestPrice)}
              </span>
              {onSale && (
                <span className="text-sm text-muted line-through tabular-nums">
                  {usd(product.originalPrice!)}
                </span>
              )}
              <span className="w-full text-sm text-muted sm:w-auto">
                · {product.retailerCount} retailer
                {product.retailerCount === 1 ? "" : "s"}
              </span>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
