# RunShoe Deals — Project Guide

RunShoe Deals is a clean, polished price-comparison site for running shoes (men's and women's). Users browse, filter, and search shoes, see the same shoe priced across multiple retailers with the best current price surfaced, and link out to the retailer to buy. It is built so that affiliate monetization can be layered in later as a clean data swap rather than a rebuild, and it is designed to be low maintenance with near-zero running cost.

## Resume Notes
Cold-start backup for picking the project up fresh. Primary continuity lives in the planning conversation; these notes are the fallback if starting without it.
- **Read first:** this `PROJECT.md` (current plan/architecture) and `DECISIONS.md` (chronological decision log) — in that order — before touching anything.
- **Deploy:** the site auto-deploys on push to `main` (Vercel, GitHub-connected). No manual deploy step.
- **Local dev:** `npm run dev`.
- **Reseed sample data:** `npm run seed`.
- **Credentials:** live only in the developer's private file and `.env.local` (gitignored). The agent must never read, echo, or commit them.

## Stack
Next.js (App Router) deployed on Vercel; Supabase (Postgres) as the data store; built using Claude Code. The developer is fluent in Vercel, GitHub, and Supabase.

## Phase 1 — Status: Shipped
Phase 1 is live on Vercel (auto-deploys on push to `main`), running on realistic sample data. What's live:
- **Catalog / home** — server-rendered from the `product_best_offer` view, with URL-driven filters (brand, gender, category, price) and price sort (low→high default, high→low, brand A–Z), plus prominent search.
- **Product pages** (`/shoes/[slug]`) — the signature ranked `RetailerStack` with the best in-stock price lifted, out-of-stock offers sunk, and link-out using `affiliate_url ?? product_url` (monetization becomes a pure data change).
- **Design system** — warm-paper base + one flame accent + a semantically separate evergreen savings signal; display **Bricolage Grotesque** / body+prices **Hanken Grotesk**; soft rounded cards, tasteful motion, accessibility floor (large prices, 48px targets, visible focus, reduced-motion).
- **Imagery** — category-based local images resolved by a single `productImage()` helper (presentation-layer only; see Open Items re: interim photos).
- **Deployment** — Vercel, GitHub-connected, auto-deploy on push to `main`.

No accounts, no real retailer feeds, and no affiliate links yet — those are later phases.

## Core Principle
A canonical `products` table (the shoe itself) with retailer `offers` attached to it. "Best price" is derived from in-stock offers, never stored. The `offers` table is shaped to mirror real affiliate product feeds (AvantLink/Impact/CJ/Amazon) so that swapping sample data for real feeds later is a data/field-mapping operation, not a rearchitecture.

## Data Model (summary)
- **`products`**: canonical shoe — `id`, `brand`, `model`, `gender` (men/women/unisex = the comparison unit), `category`, `slug`, `description`, `image_url`, `gtin` (UPC, the cross-retailer match key), `created_at`.
- **`offers`**: one retailer's listing of one product, shaped like an affiliate feed — `id`, `product_id` (FK), `retailer_id` (FK), `sku`, `price`, `sale_price`, `currency`, `availability`, `product_url`, `affiliate_url` (separate column, null until monetization), `image_url`, `feed_color`, `feed_sizes` (jsonb), `raw` (jsonb — full original feed row preserved), `last_seen_at`, `updated_at`.
- **`retailers`**: `id`, `name`, `slug`, `logo_url`, `network`, `affiliate_base`, `active`.
- **`price_history`** (later phase, shape known now): `offer_id`, `price`, `sale_price`, `recorded_at` — append-only.
- Comparison unit is **model + gender**; color and size are filterable attributes; per-variant pricing left possible for later.
- Link-out uses `product_url` now; monetization flips to `affiliate_url ?? product_url` — a one-line change, no schema change.

## Phased Plan
- **Phase 1 — SHIPPED (deployed to Vercel):** Polished, genuinely useful v1 on realistic sample data (~60–100 models, 8–10 brands, 3–5 offers each). Browse/filter (brand, gender, price, category) + sort by price; prominent search; product page listing all retailers ranked by price with best price highlighted. No accounts, no real feeds, no affiliate links yet. Deploy to Vercel.
- **Phase 2:** Real retailers via affiliate-program approvals (gated by approvals, which generally require a live site — that's why Phase 1 comes first). Build a per-retailer feed importer: fetch → map to offers → preserve raw → match to products (GTIN first, brand+model fuzzy fallback). Swap sample offers for real ones retailer by retailer.
- **Phase 3:** Price history — importer also appends to `price_history` each run; product page shows "lowest in 3 months."
- **Phase 4:** Accounts (Supabase Auth), saved shoes, price alerts (scheduled job emails on price drop).
- **Phase 5:** Monetization — populate `affiliate_url`; flip link-out to `affiliate_url ?? product_url`; add Amazon Associates where no direct program exists.

## Open Items / Before Public Launch
The site is shipped and fine for **private sharing**, but these must be resolved before it's public with real data:
- **Replace interim category images.** The six trademarked photos in `public/shoes/` (Nike Swoosh/wordmark on `daily_trainer`/`max_cushion`/`stability`/`tempo`, adidas three-stripes on `trail`, Under Armour on `fallback`) must be swapped for genuinely license-free, logo-free photos — same filenames (see `public/shoes/README.md`). Acceptable only for private sharing as-is.
- **No Supabase Row Level Security yet.** The anon key is public and tables are world-readable. Add RLS / lock down access before the site is public with real data.
- **Verify the production anon key.** Confirm the `NEXT_PUBLIC_SUPABASE_ANON_KEY` set in Vercel is the full, untruncated key (a truncated paste bit us once locally).
- **Phase 2 gate now satisfied.** Real retailer feeds (Phase 2) are gated by affiliate-program approvals, which generally require a live site to review — the live Phase 1 site now meets that bar, so approvals can be pursued.

## Design Direction
Clean DTC storefront aesthetic (reference family: Allbirds, Pura Vida, Casely). Generous whitespace, soft rounded product cards, one warm accent color over a near-neutral base, category-first navigation. The multi-retailer price comparison is the signature visual — on product pages a ranked "retailer stack" with the best price lifted; on grid cards a "from $X · N retailers" line. Tasteful motion (hover lift, image fade-in, re-sort reflow) that never blocks interaction. Styled but never at the expense of UX. Optimized for an older non-technical primary user (the developer's mom): large legible prices, unmistakable link-out buttons, no interactions that need decoding.

## Local Setup
Before the app can connect to the database, copy `.env.local.example` to `.env.local` and fill in your Supabase credentials:
- `NEXT_PUBLIC_SUPABASE_URL` — project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — public anon key
- `SUPABASE_SERVICE_ROLE_KEY` — service role key (server-side only; never exposed to the client)

`.env.local` is gitignored, so real credentials are never committed. Then run `npm install` and `npm run dev`. Supabase client helpers live in `src/lib/supabase/` (`client.ts` for browser/Client Components, `server.ts` for Server Components and Route Handlers).

Decisions are tracked separately in `DECISIONS.md`.
