import type { SupabaseClient } from "@supabase/supabase-js";

/** One row of the product_best_offer view, as the catalog grid consumes it. */
export type CatalogItem = {
  id: string;
  brand: string;
  model: string;
  gender: "men" | "women" | "unisex";
  category: string;
  slug: string;
  image_url: string | null;
  best_price: number | null;
  offer_count: number;
};

export type SortKey = "price_asc" | "price_desc" | "brand";

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "brand", label: "Brand: A–Z" },
];

export const DEFAULT_SORT: SortKey = "price_asc";

export const CATEGORY_LABELS: Record<string, string> = {
  daily_trainer: "Daily trainer",
  max_cushion: "Max cushion",
  tempo: "Tempo",
  racing: "Racing",
  trail: "Trail",
  stability: "Stability",
};

export const GENDER_OPTIONS: { value: "men" | "women" | "unisex"; label: string }[] =
  [
    { value: "men", label: "Men's" },
    { value: "women", label: "Women's" },
    { value: "unisex", label: "Unisex" },
  ];

/** Next 16 passes searchParams as a resolved record of string | string[]. */
export type RawSearchParams = Record<string, string | string[] | undefined>;

export type CatalogFilters = {
  brands: string[];
  categories: string[];
  gender: "men" | "women" | "unisex" | null;
  min: number | null;
  max: number | null;
  sort: SortKey;
};

function asList(v: string | string[] | undefined): string[] {
  if (v == null) return [];
  const raw = Array.isArray(v) ? v.join(",") : v;
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function asNumber(v: string | string[] | undefined): number | null {
  const s = Array.isArray(v) ? v[0] : v;
  if (s == null || s === "") return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/** Parse the URL search params into a typed, validated filter set. */
export function parseCatalogParams(sp: RawSearchParams): CatalogFilters {
  const genderRaw = (Array.isArray(sp.gender) ? sp.gender[0] : sp.gender) ?? "";
  const gender =
    genderRaw === "men" || genderRaw === "women" || genderRaw === "unisex"
      ? genderRaw
      : null;

  const sortRaw = (Array.isArray(sp.sort) ? sp.sort[0] : sp.sort) ?? "";
  const sort: SortKey =
    sortRaw === "price_desc" || sortRaw === "brand" || sortRaw === "price_asc"
      ? sortRaw
      : DEFAULT_SORT;

  return {
    brands: asList(sp.brand),
    categories: asList(sp.category),
    gender,
    min: asNumber(sp.min),
    max: asNumber(sp.max),
    sort,
  };
}

/** True when any narrowing filter (not sort) is active. */
export function hasActiveFilters(f: CatalogFilters): boolean {
  return (
    f.brands.length > 0 ||
    f.categories.length > 0 ||
    f.gender !== null ||
    f.min !== null ||
    f.max !== null
  );
}

const SELECT_COLUMNS =
  "id, brand, model, gender, category, slug, image_url, best_price, offer_count";

/**
 * Fetch the filtered + sorted catalog from the product_best_offer view.
 * Filtering and sorting happen in the database so this scales to real feeds.
 */
export async function fetchCatalog(
  supabase: SupabaseClient,
  f: CatalogFilters,
): Promise<{ items: CatalogItem[]; count: number }> {
  let q = supabase
    .from("product_best_offer")
    .select(SELECT_COLUMNS, { count: "exact" });

  if (f.brands.length) q = q.in("brand", f.brands);
  if (f.categories.length) q = q.in("category", f.categories);
  if (f.gender) q = q.eq("gender", f.gender);
  if (f.min != null) q = q.gte("best_price", f.min);
  if (f.max != null) q = q.lte("best_price", f.max);

  if (f.sort === "price_asc") {
    q = q.order("best_price", { ascending: true, nullsFirst: false });
  } else if (f.sort === "price_desc") {
    q = q.order("best_price", { ascending: false, nullsFirst: false });
  } else {
    q = q.order("brand", { ascending: true });
  }
  // Stable secondary ordering so equal prices / same brand stay deterministic.
  q = q.order("model", { ascending: true }).order("gender", { ascending: true });

  const { data, error, count } = await q;
  if (error) throw new Error(`Failed to load catalog: ${error.message}`);

  const items = (data ?? []).map((r) => ({
    ...r,
    best_price: r.best_price == null ? null : Number(r.best_price),
    offer_count: Number(r.offer_count ?? 0),
  })) as CatalogItem[];

  return { items, count: count ?? items.length };
}

export type Facets = {
  brands: string[];
  categories: string[];
  genders: ("men" | "women" | "unisex")[];
  priceMin: number | null;
  priceMax: number | null;
};

/**
 * Distinct brand/category/gender values and the overall price range, derived
 * from the data (not hardcoded) so the filter UI always matches what's loaded.
 */
export async function fetchFacets(supabase: SupabaseClient): Promise<Facets> {
  const { data, error } = await supabase
    .from("product_best_offer")
    .select("brand, category, gender, best_price");
  if (error) throw new Error(`Failed to load filters: ${error.message}`);

  const rows = data ?? [];
  const brands = [...new Set(rows.map((r) => r.brand))].sort((a, b) =>
    a.localeCompare(b),
  );
  const categories = [...new Set(rows.map((r) => r.category))]
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b));
  const genders = [...new Set(rows.map((r) => r.gender))] as (
    | "men"
    | "women"
    | "unisex"
  )[];

  const prices = rows
    .map((r) => (r.best_price == null ? null : Number(r.best_price)))
    .filter((n): n is number => n != null);
  const priceMin = prices.length ? Math.floor(Math.min(...prices)) : null;
  const priceMax = prices.length ? Math.ceil(Math.max(...prices)) : null;

  return { brands, categories, genders, priceMin, priceMax };
}
