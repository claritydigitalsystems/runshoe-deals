import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { RetailerOffer } from "@/components/RetailerStack";

export type Product = {
  id: string;
  brand: string;
  model: string;
  gender: "men" | "women" | "unisex";
  category: string | null;
  slug: string;
  description: string | null;
  image_url: string | null;
  gtin: string | null;
};

export type ProductPageData = {
  product: Product;
  /** Offers mapped into the RetailerStack's display shape (ranking is its job). */
  offers: RetailerOffer[];
};

type OfferRow = {
  id: string;
  price: number | string;
  sale_price: number | string | null;
  availability: "in_stock" | "out_of_stock" | "preorder";
  product_url: string;
  affiliate_url: string | null;
  retailers: { name: string; logo_url: string | null } | null;
};

/**
 * Fetch a product by slug plus all its offers (joined to retailers).
 * Wrapped in React cache() so generateMetadata and the page share one fetch
 * per request. Returns null when the slug doesn't exist (caller -> notFound()).
 */
export const getProductPage = cache(
  async (slug: string): Promise<ProductPageData | null> => {
    const supabase = await createClient();

    const { data: product, error: pErr } = await supabase
      .from("products")
      .select(
        "id, brand, model, gender, category, slug, description, image_url, gtin",
      )
      .eq("slug", slug)
      .maybeSingle();

    if (pErr) throw new Error(`Failed to load product: ${pErr.message}`);
    if (!product) return null;

    const { data: offerRows, error: oErr } = await supabase
      .from("offers")
      .select(
        "id, price, sale_price, availability, product_url, affiliate_url, retailers ( name, logo_url )",
      )
      .eq("product_id", product.id);

    if (oErr) throw new Error(`Failed to load offers: ${oErr.message}`);

    const offers: RetailerOffer[] = ((offerRows ?? []) as unknown as OfferRow[])
      .map((o) => {
        const price = Number(o.price);
        const sale = o.sale_price == null ? null : Number(o.sale_price);
        return {
          retailer: o.retailers?.name ?? "Retailer",
          logoUrl: o.retailers?.logo_url ?? undefined,
          // Effective price the shopper pays (sale price wins when present).
          price: sale ?? price,
          // Pre-sale price, only when on sale.
          originalPrice: sale != null ? price : undefined,
          availability: o.availability,
          // Monetization-ready: affiliate link when set, else the direct link.
          productUrl: o.affiliate_url ?? o.product_url,
        };
      });

    return { product: product as Product, offers };
  },
);

/** Lowest effective price among in-stock/preorder offers, or null if none. */
export function bestAvailablePrice(offers: RetailerOffer[]): number | null {
  const available = offers
    .filter((o) => o.availability !== "out_of_stock")
    .map((o) => o.price);
  return available.length ? Math.min(...available) : null;
}
