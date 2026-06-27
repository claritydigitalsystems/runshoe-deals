/**
 * RunShoe Deals — sample-data seed script
 * ----------------------------------------------------------------------------
 * Populates the Supabase database with realistic SAMPLE data for Phase 1.
 *
 * - Reads NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY from .env.local
 *   (service_role is server-side only — this script never runs in the browser).
 * - Idempotent: deletes existing rows in dependency order, then reseeds, so
 *   rerunning gives a clean dataset.
 * - Seeds 5 retailers, ~90 products (10 brands, men's/women's variants), and
 *   3–5 offers per product with realistic price spread, sales, and stock.
 * - Reads back the `product_best_offer` view at the end to confirm it works.
 *
 * Run with:  npm run seed
 *
 * NOTE: nothing here scrapes or hotlinks real retailer/brand assets. Images are
 * deterministic placeholders (picsum.photos seeded by slug); URLs are clearly
 * fake. affiliate_url is left null (monetization is a later phase).
 */

import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";

// Load .env.local explicitly (Next.js convention; not the default .env).
dotenv.config({ path: ".env.local" });

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error(
    "\n✖ Missing env vars. Seed needs both of these in .env.local:\n" +
      "    NEXT_PUBLIC_SUPABASE_URL\n" +
      "    SUPABASE_SERVICE_ROLE_KEY\n" +
      "  Copy .env.local.example to .env.local and fill in your Supabase values.\n",
  );
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

// ---------------------------------------------------------------------------
// Deterministic-ish helpers (Math.random is fine — the seed is reseeded each run)
// ---------------------------------------------------------------------------
const ZERO_UUID = "00000000-0000-0000-0000-000000000000";

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function randFloat(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}
function pick<T>(arr: T[]): T {
  return arr[randInt(0, arr.length - 1)];
}
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randInt(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function chance(p: number): boolean {
  return Math.random() < p;
}
// Round to a retailer-style price ending in .99 / .95.
function priceLook(n: number): number {
  const whole = Math.round(n);
  return whole - (chance(0.5) ? 0.01 : 0.05);
}

// ---------------------------------------------------------------------------
// Retailers
// ---------------------------------------------------------------------------
const RETAILERS = [
  { name: "Running Warehouse", slug: "running-warehouse", domain: "runningwarehouse.com" },
  { name: "Road Runner Sports", slug: "road-runner-sports", domain: "roadrunnersports.com" },
  { name: "REI", slug: "rei", domain: "rei.com" },
  { name: "Zappos", slug: "zappos", domain: "zappos.com" },
  { name: "Amazon", slug: "amazon", domain: "amazon.com" },
];

// ---------------------------------------------------------------------------
// Product catalog — real, plausible model names per brand with a category.
// `unisex: true` produces a single unisex row; otherwise men's + women's rows.
// Categories: daily_trainer | max_cushion | tempo | racing | trail | stability
// ---------------------------------------------------------------------------
type CatalogModel = { model: string; category: string; unisex?: boolean };

const CATALOG: { brand: string; models: CatalogModel[] }[] = [
  {
    brand: "Brooks",
    models: [
      { model: "Ghost 16", category: "daily_trainer" },
      { model: "Glycerin 21", category: "max_cushion" },
      { model: "Adrenaline GTS 23", category: "stability" },
      { model: "Hyperion Elite 4", category: "racing" },
      { model: "Cascadia 18", category: "trail" },
    ],
  },
  {
    brand: "Hoka",
    models: [
      { model: "Clifton 9", category: "daily_trainer" },
      { model: "Bondi 8", category: "max_cushion" },
      { model: "Mach 6", category: "tempo" },
      { model: "Rocket X 2", category: "racing", unisex: true },
      { model: "Speedgoat 5", category: "trail" },
    ],
  },
  {
    brand: "Nike",
    models: [
      { model: "Pegasus 41", category: "daily_trainer" },
      { model: "Vaporfly 3", category: "racing" },
      { model: "Invincible 3", category: "max_cushion" },
      { model: "Structure 25", category: "stability" },
      { model: "Zoom Fly 5", category: "tempo" },
    ],
  },
  {
    brand: "Asics",
    models: [
      { model: "Gel-Nimbus 26", category: "max_cushion" },
      { model: "Novablast 4", category: "daily_trainer" },
      { model: "Gel-Kayano 31", category: "stability" },
      { model: "Metaspeed Sky+", category: "racing", unisex: true },
      { model: "Gel-Trabuco 12", category: "trail" },
    ],
  },
  {
    brand: "Saucony",
    models: [
      { model: "Endorphin Speed 4", category: "tempo" },
      { model: "Triumph 22", category: "max_cushion" },
      { model: "Ride 17", category: "daily_trainer" },
      { model: "Guide 17", category: "stability" },
      { model: "Peregrine 14", category: "trail" },
    ],
  },
  {
    brand: "New Balance",
    models: [
      { model: "Fresh Foam X 1080v13", category: "max_cushion" },
      { model: "FuelCell Rebel v4", category: "tempo" },
      { model: "880v14", category: "daily_trainer" },
      { model: "FuelCell SuperComp Elite v4", category: "racing" },
      { model: "Fresh Foam X Hierro v8", category: "trail" },
    ],
  },
  {
    brand: "Adidas",
    models: [
      { model: "Adizero Boston 12", category: "tempo" },
      { model: "Ultraboost Light", category: "daily_trainer" },
      { model: "Adizero Adios Pro 3", category: "racing" },
      { model: "Supernova Rise", category: "daily_trainer" },
    ],
  },
  {
    brand: "On",
    models: [
      { model: "Cloudmonster 2", category: "max_cushion" },
      { model: "Cloudsurfer 7", category: "daily_trainer" },
      { model: "Cloudboom Echo 3", category: "racing" },
      { model: "Cloudvista", category: "trail" },
    ],
  },
  {
    brand: "Mizuno",
    models: [
      { model: "Wave Rider 28", category: "daily_trainer" },
      { model: "Wave Sky 8", category: "max_cushion" },
      { model: "Wave Inspire 20", category: "stability" },
      { model: "Wave Rebellion Pro 2", category: "racing" },
    ],
  },
  {
    brand: "Altra",
    models: [
      { model: "Torin 7", category: "daily_trainer" },
      { model: "Escalante 4", category: "tempo", unisex: true },
      { model: "Lone Peak 8", category: "trail" },
      { model: "Paradigm 7", category: "max_cushion" },
    ],
  },
];

// Base price band per tier ($). best price will land a bit under these.
const TIER_PRICE: Record<string, [number, number]> = {
  racing: [220, 260],
  max_cushion: [160, 200],
  tempo: [140, 175],
  trail: [135, 175],
  stability: [130, 160],
  daily_trainer: [110, 150],
};

const CATEGORY_BLURB: Record<string, string> = {
  daily_trainer:
    "A versatile daily trainer built for everyday miles, balancing soft cushioning with an easy, smooth ride.",
  max_cushion:
    "Plush, max-cushion comfort that protects your legs on long runs and recovery days.",
  tempo:
    "A lightweight, responsive shoe with a snappy ride that shines on uptempo runs and workouts.",
  racing:
    "A carbon-plated race-day shoe engineered for propulsion and speed over your fastest efforts.",
  trail:
    "A rugged trail shoe with grippy lugs and protection for confident footing on technical terrain.",
  stability:
    "A supportive stability shoe that gently guides overpronation without sacrificing comfort.",
};

const COLORWAYS = [
  "Black/White",
  "Blue Fury/Nightlife",
  "Grey/Coral",
  "White/Silver",
  "Peacoat/Marigold",
  "Forest/Lime",
  "Crimson/Black",
  "Iris/Sky",
  "Slate/Tangerine",
  "Mint/Cloud",
];

const MENS_SIZES = [7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12, 13];
const WOMENS_SIZES = [5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10, 11];

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Build a fake-but-plausible 12-digit UPC (numeric string).
function fakeGtin(seed: number): string {
  let s = (700000000000 + seed * 137 + 13).toString();
  return s.slice(0, 12);
}

// ---------------------------------------------------------------------------
// Build product rows from the catalog
// ---------------------------------------------------------------------------
type ProductRow = {
  brand: string;
  model: string;
  gender: "men" | "women" | "unisex";
  category: string;
  slug: string;
  description: string;
  image_url: string;
  gtin: string | null;
};

function buildProducts(): ProductRow[] {
  const rows: ProductRow[] = [];
  let i = 0;
  for (const { brand, models } of CATALOG) {
    for (const m of models) {
      const genders: ("men" | "women" | "unisex")[] = m.unisex
        ? ["unisex"]
        : ["men", "women"];
      for (const gender of genders) {
        const slug = slugify(`${brand} ${m.model} ${gender}`);
        rows.push({
          brand,
          model: m.model,
          gender,
          category: m.category,
          slug,
          description: `The ${brand} ${m.model} is a ${m.category.replace(
            "_",
            " ",
          )} shoe. ${CATEGORY_BLURB[m.category]}`,
          image_url: `https://picsum.photos/seed/${slug}/600/600`,
          // Populate a fake gtin on roughly every 7th product so the field is exercised.
          gtin: i % 7 === 0 ? fakeGtin(i) : null,
          // base price band carried on the row for offer generation (stripped before insert)
        });
        i++;
      }
    }
  }
  return rows;
}

// ---------------------------------------------------------------------------
// Seed
// ---------------------------------------------------------------------------
async function main() {
  console.log("→ Connecting to", SUPABASE_URL);

  // 1. Delete in dependency order (children first) for a clean reseed.
  console.log("→ Clearing existing data (price_history → offers → products → retailers)…");
  for (const table of ["price_history", "offers", "products", "retailers"]) {
    const { error } = await supabase.from(table).delete().neq("id", ZERO_UUID);
    if (error) throw new Error(`Failed clearing ${table}: ${error.message}`);
  }

  // 2. Insert retailers.
  const retailerRows = RETAILERS.map((r) => ({
    name: r.name,
    slug: r.slug,
    logo_url: `https://placehold.co/120x40?text=${encodeURIComponent(r.name)}`,
    network: null,
    affiliate_base: null,
    active: true,
  }));
  const { data: retailers, error: rErr } = await supabase
    .from("retailers")
    .insert(retailerRows)
    .select("id, slug, name");
  if (rErr) throw new Error(`Insert retailers failed: ${rErr.message}`);
  const retailerBySlug = new Map(retailers!.map((r) => [r.slug, r]));
  const domainBySlug = new Map(RETAILERS.map((r) => [r.slug, r.domain]));

  // 3. Insert products.
  const productRows = buildProducts();
  const { data: products, error: pErr } = await supabase
    .from("products")
    .insert(productRows)
    .select("id, slug, brand, model, gender, category");
  if (pErr) throw new Error(`Insert products failed: ${pErr.message}`);

  // 4. Build & insert offers.
  const offerRows: Record<string, unknown>[] = [];
  const nowIso = new Date().toISOString();

  for (const product of products!) {
    const [lo, hi] = TIER_PRICE[product.category] ?? TIER_PRICE.daily_trainer;
    const basePrice = randFloat(lo, hi);

    // 3–5 distinct retailers for this product.
    const n = randInt(3, Math.min(5, RETAILERS.length));
    const chosen = shuffle(RETAILERS).slice(0, n);

    const availabilities: ("in_stock" | "out_of_stock" | "preorder")[] = [];

    chosen.forEach((ret, idx) => {
      const retailer = retailerBySlug.get(ret.slug)!;
      // Per-retailer price spread of about ±15% around the model's base price.
      const price = priceLook(basePrice * (1 + randFloat(-0.15, 0.15)));
      // ~30% of offers on sale (8–25% off).
      const sale_price = chance(0.3)
        ? priceLook(price * (1 - randFloat(0.08, 0.25)))
        : null;

      // Availability: mostly in_stock, ~12% out_of_stock, occasional preorder.
      let availability: "in_stock" | "out_of_stock" | "preorder";
      const roll = Math.random();
      if (roll < 0.12) availability = "out_of_stock";
      else if (roll < 0.16) availability = "preorder";
      else availability = "in_stock";
      availabilities.push(availability);

      const color = pick(COLORWAYS);
      const sizePool =
        product.gender === "women" ? WOMENS_SIZES : MENS_SIZES;
      // Representative in-stock size run (drop a couple at random).
      const sizes = sizePool.filter(() => chance(0.8));
      const sku = `${ret.slug.toUpperCase().replace(/-/g, "")}-${product.slug}`.slice(0, 60);
      const product_url = `https://www.${domainBySlug.get(ret.slug)}/p/${product.slug}`;

      offerRows.push({
        product_id: product.id,
        retailer_id: retailer.id,
        sku,
        price,
        sale_price,
        currency: "USD",
        availability,
        product_url,
        affiliate_url: null, // monetization is a later phase
        image_url: `https://picsum.photos/seed/${product.slug}-${ret.slug}/600/600`,
        feed_color: color,
        feed_sizes: sizes,
        // Representative original feed row, preserved verbatim-style.
        raw: {
          feed_sku: sku,
          title: `${product.brand} ${product.model} - ${product.gender}`,
          brand: product.brand,
          retailer: ret.name,
          price,
          sale_price,
          currency: "USD",
          availability,
          color,
          sizes,
          link: product_url,
          image: `https://picsum.photos/seed/${product.slug}-${ret.slug}/600/600`,
          gtin: null,
          last_updated: nowIso,
        },
        last_seen_at: nowIso,
      });
    });

    // Guarantee at least one in_stock offer per product so best_price is never null.
    if (!availabilities.includes("in_stock")) {
      const firstIdxInBatch = offerRows.length - chosen.length;
      offerRows[firstIdxInBatch].availability = "in_stock";
      (offerRows[firstIdxInBatch].raw as Record<string, unknown>).availability =
        "in_stock";
    }
  }

  // Insert offers in chunks to stay well within request limits.
  const CHUNK = 200;
  for (let i = 0; i < offerRows.length; i += CHUNK) {
    const { error } = await supabase
      .from("offers")
      .insert(offerRows.slice(i, i + CHUNK));
    if (error) throw new Error(`Insert offers failed: ${error.message}`);
  }

  // 5. Summary.
  const productsOnSale = offerRows.filter((o) => o.sale_price != null).length;
  console.log("\n✓ Seed complete");
  console.log(`    retailers : ${retailers!.length}`);
  console.log(`    products  : ${products!.length}`);
  console.log(`    offers    : ${offerRows.length} (${productsOnSale} on sale)`);

  // 6. Read back the product_best_offer view to confirm it works.
  const { data: sample, error: vErr } = await supabase
    .from("product_best_offer")
    .select("brand, model, gender, best_price, offer_count")
    .order("brand", { ascending: true })
    .limit(5);
  if (vErr) throw new Error(`Reading product_best_offer view failed: ${vErr.message}`);

  console.log("\n→ product_best_offer view — 5 sample rows:");
  console.table(
    sample!.map((r) => ({
      brand: r.brand,
      model: r.model,
      gender: r.gender,
      best_price: r.best_price,
      offer_count: r.offer_count,
    })),
  );
}

main().catch((err) => {
  console.error("\n✖ Seed failed:", err.message ?? err);
  process.exit(1);
});
