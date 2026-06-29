/**
 * Single source of truth for a product's display image.
 *
 * Phase 1: there are no real per-product photos, so we resolve the image from
 * the product's `category` to a local, license-free image in `/public/shoes`.
 * The seeded `image_url` (picsum placeholders) is intentionally ignored — this
 * is a presentation-layer mapping only; the DB and seed are unchanged.
 *
 * Phase 2: when real per-offer/per-product feed images arrive, change ONLY this
 * helper (e.g. prefer `product.image_url` when it's a real feed URL, else fall
 * back to the category image). Nothing else in the UI needs to move.
 */

/** Categories we ship a dedicated image for (must match files in /public/shoes). */
const CATEGORY_IMAGES = new Set([
  "daily_trainer",
  "max_cushion",
  "tempo",
  "racing",
  "stability",
  "trail",
]);

/** Used when the category is missing or not one we have an image for. */
export const FALLBACK_IMAGE = "/shoes/fallback.jpg";

/**
 * Resolve the image path for a product from its category.
 * Unknown/missing categories fall back to the generic shoe image. Runtime
 * "file not found" is handled at the component layer (ShoeImage's onError).
 */
export function productImage(product: { category?: string | null }): string {
  const category = product.category ?? "";
  return CATEGORY_IMAGES.has(category)
    ? `/shoes/${category}.jpg`
    : FALLBACK_IMAGE;
}
