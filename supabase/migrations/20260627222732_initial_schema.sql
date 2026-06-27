-- ============================================================================
-- RunShoe Deals — Initial database schema
-- ----------------------------------------------------------------------------
-- This is the initial migration. It creates the core data model for the
-- price-comparison app:
--
--   retailers      — a store that lists shoes (shaped to mirror affiliate feeds)
--   products       — the canonical shoe (the comparison unit: model + gender)
--   offers         — one retailer's listing of one product (affiliate-feed shaped)
--   price_history  — append-only price log (table defined now, written in a later phase)
--
-- Plus a `product_best_offer` view that derives the best in-stock price and the
-- in-stock offer count per product. "Best price" is never stored; it is always
-- derived from current in-stock offers. This view backs the grid cards and
-- price sorting in the UI.
--
-- Apply manually via the Supabase CLI (this file is not auto-applied).
-- ============================================================================

-- Required for gen_random_uuid(). No-op if already enabled.
create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- retailers
-- ----------------------------------------------------------------------------
create table retailers (
  id             uuid primary key default gen_random_uuid(),
  name           text not null,
  slug           text unique not null,
  logo_url       text,
  network        text,                         -- affiliate network (AvantLink/Impact/CJ/Amazon)
  affiliate_base text,                          -- base URL/template for affiliate links
  active         boolean not null default true,
  created_at     timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- products — the canonical shoe; comparison unit is model + gender
-- ----------------------------------------------------------------------------
create table products (
  id          uuid primary key default gen_random_uuid(),
  brand       text not null,
  model       text not null,
  gender      text not null check (gender in ('men', 'women', 'unisex')),
  category    text,
  slug        text unique not null,
  description text,
  image_url   text,
  gtin        text,                             -- UPC; cross-retailer match key
  created_at  timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- offers — one retailer's listing of one product, shaped like an affiliate feed
-- ----------------------------------------------------------------------------
create table offers (
  id            uuid primary key default gen_random_uuid(),
  product_id    uuid not null references products(id) on delete cascade,
  retailer_id   uuid not null references retailers(id) on delete cascade,
  sku           text,
  price         numeric(10, 2) not null,
  sale_price    numeric(10, 2),
  currency      text not null default 'USD',
  availability  text not null default 'in_stock'
                  check (availability in ('in_stock', 'out_of_stock', 'preorder')),
  product_url   text not null,                  -- direct retailer link (used now)
  affiliate_url text,                           -- monetized link (null until Phase 5)
  image_url     text,
  feed_color    text,                           -- color as reported by the feed
  feed_sizes    jsonb,                          -- sizes as reported by the feed
  raw           jsonb,                          -- full original feed row, preserved
  last_seen_at  timestamptz,                    -- last time this offer was seen in a feed
  updated_at    timestamptz not null default now(),
  created_at    timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- price_history — append-only price log (populated in a later phase)
-- ----------------------------------------------------------------------------
create table price_history (
  id          uuid primary key default gen_random_uuid(),
  offer_id    uuid not null references offers(id) on delete cascade,
  price       numeric(10, 2) not null,
  sale_price  numeric(10, 2),
  recorded_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- Indexes
-- ----------------------------------------------------------------------------
create index offers_product_id_idx       on offers (product_id);
create index offers_retailer_id_idx      on offers (retailer_id);
create index products_brand_idx          on products (brand);
create index products_gender_idx         on products (gender);
create index products_category_idx       on products (category);
create index price_history_offer_id_idx  on price_history (offer_id);

-- One SKU per retailer (only enforced when sku is present).
create unique index offers_retailer_sku_unique
  on offers (retailer_id, sku)
  where sku is not null;

-- ----------------------------------------------------------------------------
-- product_best_offer — product row + derived best in-stock price and offer count
-- ----------------------------------------------------------------------------
-- Left join so products with no in-stock offers still appear (best_price NULL,
-- offer_count 0). best_price uses coalesce(sale_price, price) — i.e. the sale
-- price when present, otherwise the regular price. This is the view the UI uses
-- for grid cards ("from $X · N retailers") and for sorting by price.
create view product_best_offer as
select
  p.*,
  min(coalesce(o.sale_price, o.price)) as best_price,
  count(o.id)                          as offer_count
from products p
left join offers o
  on o.product_id = p.id
  and o.availability = 'in_stock'
group by p.id;
