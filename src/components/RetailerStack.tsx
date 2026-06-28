import { buttonClasses } from "@/components/ui/Button";
import { AvailabilityBadge } from "@/components/ui/Badge";
import { usd } from "@/lib/format";

export type RetailerOffer = {
  retailer: string;
  /** Optional retailer logo (rendered small next to the name when present). */
  logoUrl?: string;
  /** Current price (already the sale price if on sale). */
  price: number;
  /** Pre-sale price, when on sale. */
  originalPrice?: number;
  availability: "in_stock" | "out_of_stock" | "preorder";
  productUrl: string;
};

/**
 * Signature visual: a ranked "retailer stack". In-stock offers sort cheapest
 * first; the best price is lifted with the savings treatment and a "Best price"
 * tag. Out-of-stock offers sink to the bottom, dimmed, with the action disabled.
 */
export function RetailerStack({ offers }: { offers: RetailerOffer[] }) {
  const inStock = offers
    .filter((o) => o.availability !== "out_of_stock")
    .sort((a, b) => a.price - b.price);
  const unavailable = offers.filter((o) => o.availability === "out_of_stock");
  const ordered = [...inStock, ...unavailable];

  const best = inStock[0];
  const highestInStock = inStock.length
    ? Math.max(...inStock.map((o) => o.price))
    : 0;
  const maxSaving = best ? highestInStock - best.price : 0;

  return (
    <div className="overflow-hidden rounded-card border border-line bg-surface shadow-soft">
      <div className="flex items-baseline justify-between gap-3 border-b border-line px-5 py-4">
        <h3 className="font-display text-lg font-bold">Compare prices</h3>
        <span className="text-sm text-muted">
          {inStock.length} of {offers.length} in stock
        </span>
      </div>

      <ul className="divide-y divide-line/70">
        {ordered.map((offer) => {
          const isBest = best && offer === best;
          const soldOut = offer.availability === "out_of_stock";

          return (
            <li
              key={offer.retailer}
              className={`relative flex items-center gap-4 px-5 py-4 ${
                isBest ? "bg-savings-soft" : ""
              } ${soldOut ? "opacity-60" : ""}`}
            >
              {/* Lane accent on the best row */}
              {isBest && (
                <span
                  className="absolute inset-y-0 left-0 w-1.5 bg-savings"
                  aria-hidden
                />
              )}

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  {offer.logoUrl && (
                    // eslint-disable-next-line @next/next/no-img-element -- small retailer logo, placeholder for now
                    <img
                      src={offer.logoUrl}
                      alt=""
                      className="h-5 w-auto max-w-20 shrink-0 rounded object-contain"
                    />
                  )}
                  <span className="font-display text-base font-bold">
                    {offer.retailer}
                  </span>
                  {isBest && (
                    <span className="inline-flex items-center rounded-pill bg-savings px-2 py-0.5 text-2xs font-bold uppercase tracking-wide text-white">
                      Best price
                    </span>
                  )}
                </div>
                <div className="mt-1">
                  <AvailabilityBadge availability={offer.availability} />
                </div>
              </div>

              <div className="text-right">
                <div className="flex items-baseline justify-end gap-2">
                  {offer.originalPrice && (
                    <span className="text-sm text-muted line-through tabular-nums">
                      {usd(offer.originalPrice)}
                    </span>
                  )}
                  <span
                    className={`text-2xl font-extrabold tabular-nums ${
                      isBest ? "text-savings-strong" : "text-text"
                    }`}
                  >
                    {usd(offer.price)}
                  </span>
                </div>
              </div>

              <div className="shrink-0">
                {soldOut ? (
                  <button
                    className={buttonClasses("secondary")}
                    disabled
                    aria-label={`${offer.retailer} is out of stock`}
                  >
                    Out of stock
                  </button>
                ) : (
                  <a
                    href={offer.productUrl}
                    target="_blank"
                    rel="noopener noreferrer nofollow sponsored"
                    className={buttonClasses("primary")}
                  >
                    View at {offer.retailer}
                    <svg
                      viewBox="0 0 24 24"
                      className="size-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden
                    >
                      <path d="M7 17 17 7M9 7h8v8" />
                    </svg>
                  </a>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {maxSaving > 0 && (
        <div className="border-t border-line px-5 py-3 text-sm text-muted">
          Save up to{" "}
          <span className="font-bold text-savings-strong tabular-nums">
            {usd(maxSaving)}
          </span>{" "}
          versus the highest in-stock price.
        </div>
      )}
    </div>
  );
}
