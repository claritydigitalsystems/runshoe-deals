import type { Metadata } from "next";
import { ProductCard, type ProductCardData } from "@/components/ProductCard";
import {
  RetailerStack,
  type RetailerOffer,
} from "@/components/RetailerStack";
import { Button } from "@/components/ui/Button";
import { Badge, AvailabilityBadge } from "@/components/ui/Badge";

export const metadata: Metadata = {
  title: "Style guide — RunShoe Deals",
};

// --- Palette (token name, CSS var, hex, role) -------------------------------
const SWATCHES = [
  { name: "bg", hex: "#FAF6EE", role: "Page background", dark: false },
  { name: "surface", hex: "#FFFDF9", role: "Cards / raised", dark: false },
  { name: "surface-sunk", hex: "#F1E9DB", role: "Wells / images", dark: false },
  { name: "text", hex: "#261F1A", role: "Primary text", dark: true },
  { name: "muted", hex: "#6B6258", role: "Secondary text", dark: true },
  { name: "line", hex: "#E7DECD", role: "Hairline borders", dark: false },
  { name: "accent", hex: "#C3401B", role: "Brand + actions", dark: true },
  { name: "accent-strong", hex: "#A23310", role: "Hover / pressed", dark: true },
  { name: "accent-soft", hex: "#F7E6DC", role: "Accent wash", dark: false },
  { name: "savings", hex: "#157A52", role: "Savings / best price", dark: true },
  { name: "savings-strong", hex: "#0F5E3F", role: "Savings emphasis", dark: true },
  { name: "savings-soft", hex: "#E1EFE7", role: "Best-price lift", dark: false },
];

const TYPE_SCALE = [
  { token: "text-4xl", px: "52px", sample: "Glycerin 21" },
  { token: "text-3xl", px: "40px", sample: "Find your best price" },
  { token: "text-2xl", px: "31px", sample: "$129.95" },
  { token: "text-xl", px: "24px", sample: "Brooks Ghost 16" },
  { token: "text-lg", px: "20px", sample: "Daily trainer · Men's" },
  { token: "text-base", px: "17px", sample: "Body copy at the default reading size." },
  { token: "text-sm", px: "15px", sample: "Secondary details and helper text." },
  { token: "text-xs", px: "13px", sample: "LABELS · METADATA · 4 RETAILERS" },
];

// --- Fake card data (no DB) -------------------------------------------------
const CARDS: ProductCardData[] = [
  {
    brand: "Brooks",
    model: "Ghost 16",
    gender: "men",
    category: "daily_trainer",
    imageUrl: "https://picsum.photos/seed/brooks-ghost-16-men/600/600",
    bestPrice: 124.95,
    retailerCount: 4,
  },
  {
    brand: "Hoka",
    model: "Clifton 9",
    gender: "women",
    category: "daily_trainer",
    imageUrl: "https://picsum.photos/seed/hoka-clifton-9-women/600/600",
    bestPrice: 119.99,
    originalPrice: 144.99,
    retailerCount: 5,
  },
  {
    brand: "Nike",
    model: "Vaporfly 3",
    gender: "unisex",
    category: "racing",
    imageUrl: "https://picsum.photos/seed/nike-vaporfly-3-unisex/600/600",
    bestPrice: 234.95,
    retailerCount: 3,
  },
  {
    brand: "Asics",
    model: "Gel-Nimbus 26",
    gender: "men",
    category: "max_cushion",
    imageUrl: "https://picsum.photos/seed/asics-gel-nimbus-26-men/600/600",
    bestPrice: 159.95,
    retailerCount: 2,
    soldOut: true,
  },
];

const OFFERS: RetailerOffer[] = [
  {
    retailer: "Amazon",
    price: 124.99,
    availability: "in_stock",
    productUrl: "#",
  },
  {
    retailer: "Running Warehouse",
    price: 129.95,
    availability: "in_stock",
    productUrl: "#",
  },
  {
    retailer: "Zappos",
    price: 139.99,
    originalPrice: 154.99,
    availability: "in_stock",
    productUrl: "#",
  },
  {
    retailer: "Road Runner Sports",
    price: 146.99,
    availability: "out_of_stock",
    productUrl: "#",
  },
];

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-line py-14 first:border-t-0">
      <div className="mb-8 max-w-2xl">
        <h2 className="font-display text-2xl font-bold">{title}</h2>
        {description && <p className="mt-2 text-muted">{description}</p>}
      </div>
      {children}
    </section>
  );
}

export default function StyleGuidePage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
      {/* Intro */}
      <div className="py-14">
        <span className="text-2xs font-bold uppercase tracking-[0.2em] text-accent">
          Design foundation
        </span>
        <h1 className="mt-3 max-w-3xl font-display text-4xl font-extrabold">
          The RunShoe Deals visual language
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">
          A warm, low-key storefront where the price comparison is the hero.
          Everything below is rendered from the shared tokens and components —
          this page is the reference the real catalog gets built on.
        </p>
      </div>

      {/* Palette */}
      <Section
        title="Palette"
        description="A near-neutral warm base, one disciplined flame accent for the brand and every buy action, and an evergreen signal reserved for savings and best price."
      >
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {SWATCHES.map((s) => (
            <div
              key={s.name}
              className="overflow-hidden rounded-card border border-line bg-surface shadow-soft"
            >
              <div
                className="flex h-24 items-end p-3"
                style={{ backgroundColor: s.hex }}
              >
                <span
                  className={`font-mono text-xs ${
                    s.dark ? "text-white/90" : "text-text/70"
                  }`}
                >
                  {s.hex}
                </span>
              </div>
              <div className="p-3">
                <p className="font-mono text-sm font-semibold">--color-{s.name}</p>
                <p className="text-sm text-muted">{s.role}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Type */}
      <Section
        title="Typography"
        description="Bricolage Grotesque gives headings a bit of character; Hanken Grotesk keeps body, UI, and prices clean and highly legible. Prices use tabular figures so columns line up."
      >
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-card border border-line bg-surface p-6 shadow-soft">
            <p className="mb-4 text-2xs font-bold uppercase tracking-widest text-muted">
              Display — Bricolage Grotesque
            </p>
            <p className="font-display text-4xl font-extrabold">Glycerin 21</p>
            <p className="mt-2 font-display text-2xl font-bold text-muted">
              Max cushion, max calm
            </p>
          </div>
          <div className="rounded-card border border-line bg-surface p-6 shadow-soft">
            <p className="mb-4 text-2xs font-bold uppercase tracking-widest text-muted">
              Body / UI — Hanken Grotesk
            </p>
            <p className="text-base">
              Compare the same shoe across retailers and link out to buy at the
              best current price. No clutter, no decoding required.
            </p>
            <p className="mt-3 text-2xl font-extrabold tabular-nums">
              $124.95 · $139.99 · $234.95
            </p>
          </div>
        </div>

        <div className="mt-8 divide-y divide-line/70 rounded-card border border-line bg-surface px-6 shadow-soft">
          {TYPE_SCALE.map((t) => (
            <div
              key={t.token}
              className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:gap-6"
            >
              <div className="flex w-44 shrink-0 items-baseline gap-3">
                <span className="font-mono text-sm font-semibold">
                  {t.token}
                </span>
                <span className="text-xs text-muted">{t.px}</span>
              </div>
              <span
                className={`${t.token} ${
                  t.token.startsWith("text-4") ||
                  t.token.startsWith("text-3") ||
                  t.token.startsWith("text-2")
                    ? "font-display font-bold"
                    : ""
                } truncate`}
              >
                {t.sample}
              </span>
            </div>
          ))}
        </div>
      </Section>

      {/* Product cards */}
      <Section
        title="Product cards"
        description='The grid unit. The signature line is the price: "from $XX · N retailers". One card is on sale (savings color + struck original); one is out of stock.'
      >
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {CARDS.map((c) => (
            <ProductCard key={`${c.brand}-${c.model}-${c.gender}`} product={c} />
          ))}
        </div>
      </Section>

      {/* Retailer stack */}
      <Section
        title="Retailer stack — the signature"
        description="On a product page, every retailer's offer is ranked cheapest first. The best in-stock price is lifted in the savings color and tagged; out-of-stock offers sink to the bottom with the action disabled."
      >
        <div className="max-w-xl">
          <RetailerStack offers={OFFERS} />
        </div>
      </Section>

      {/* Buttons + badges */}
      <Section
        title="Buttons & badges"
        description="Buttons are pill-shaped with generous 48px-tall hit areas and a clearly visible focus ring. The flame accent always means 'take action'."
      >
        <div className="flex flex-col gap-8">
          <div className="flex flex-wrap items-center gap-4">
            <Button>View at retailer</Button>
            <Button variant="secondary">All sizes</Button>
            <Button disabled>Out of stock</Button>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone="savings">Sale</Badge>
            <Badge tone="accent">Preorder</Badge>
            <Badge tone="muted">Out of stock</Badge>
            <Badge tone="neutral">New</Badge>
            <span className="mx-2 h-6 w-px bg-line" />
            <AvailabilityBadge availability="in_stock" />
            <AvailabilityBadge availability="preorder" />
            <AvailabilityBadge availability="out_of_stock" />
          </div>
        </div>
      </Section>
    </div>
  );
}
