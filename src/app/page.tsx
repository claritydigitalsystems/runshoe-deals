import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import {
  fetchCatalog,
  fetchFacets,
  parseCatalogParams,
  type RawSearchParams,
} from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";
import { CatalogControls } from "@/components/catalog/CatalogControls";

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const sp = await searchParams;
  const filters = parseCatalogParams(sp);

  const supabase = await createClient();
  const [{ items, count }, facets] = await Promise.all([
    fetchCatalog(supabase, filters),
    fetchFacets(supabase),
  ]);

  return (
    <>
      {/* Small, tasteful header strip — not a marketing banner */}
      <section className="border-b border-line bg-surface">
        <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8">
          <span className="text-2xs font-bold uppercase tracking-[0.2em] text-accent">
            Running shoes · Men&apos;s &amp; Women&apos;s
          </span>
          <h1 className="mt-3 max-w-2xl font-display text-3xl font-extrabold">
            Compare running shoe prices across top retailers
          </h1>
          <p className="mt-2 max-w-xl text-lg text-muted">
            One shoe, every retailer — the best current price first, then a tap
            to buy.
          </p>
        </div>
      </section>

      <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8">
        <Suspense fallback={null}>
          <CatalogControls facets={facets} resultCount={count}>
            {items.length === 0 ? (
              <EmptyState />
            ) : (
              <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={`/shoes/${item.slug}`}
                      className="block rounded-card"
                    >
                      <ProductCard
                        product={{
                          brand: item.brand,
                          model: item.model,
                          gender: item.gender,
                          category: item.category,
                          imageUrl:
                            item.image_url ??
                            `https://picsum.photos/seed/${item.slug}/600/600`,
                          bestPrice: item.best_price ?? 0,
                          retailerCount: item.offer_count,
                          soldOut:
                            item.offer_count === 0 || item.best_price == null,
                        }}
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CatalogControls>
        </Suspense>
      </div>
    </>
  );
}

function EmptyState() {
  return (
    <div className="rounded-card border border-line bg-surface px-6 py-16 text-center shadow-soft">
      <h2 className="font-display text-xl font-bold">No shoes match those filters</h2>
      <p className="mx-auto mt-2 max-w-sm text-muted">
        Try widening your price range or clearing a filter to see more results.
      </p>
    </div>
  );
}
