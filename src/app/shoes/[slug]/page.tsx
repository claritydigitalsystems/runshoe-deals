import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductPage, bestAvailablePrice } from "@/lib/product";
import { RetailerStack } from "@/components/RetailerStack";
import { CATEGORY_LABELS } from "@/lib/catalog";
import { genderLabel, usd } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await getProductPage(slug);
  if (!data) return { title: "Shoe not found — RunShoe Deals" };

  const { product } = data;
  const title = `${product.brand} ${product.model} (${genderLabel(
    product.gender,
  )}) — RunShoe Deals`;
  const description =
    product.description ??
    `Compare prices for the ${product.brand} ${product.model} across retailers and buy at the best price.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: product.image_url ? [product.image_url] : undefined,
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const data = await getProductPage(slug);
  if (!data) notFound();

  const { product, offers } = data;
  const best = bestAvailablePrice(offers);
  const categoryText = product.category
    ? (CATEGORY_LABELS[product.category] ?? product.category)
    : null;
  const image =
    product.image_url ?? `https://picsum.photos/seed/${product.slug}/800/800`;

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
      {/* Back to catalog */}
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-base font-semibold text-muted hover:text-text"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M15 18l-6-6 6-6" />
        </svg>
        All shoes
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
        {/* Left: product */}
        <div>
          <div className="overflow-hidden rounded-card border border-line bg-surface-sunk shadow-soft">
            {/* eslint-disable-next-line @next/next/no-img-element -- placeholder product image, real <Image> later */}
            <img
              src={image}
              alt={`${product.brand} ${product.model}`}
              className="animate-fade aspect-square w-full object-cover"
            />
          </div>

          <div className="mt-6">
            {categoryText && (
              <span className="text-2xs font-bold uppercase tracking-widest text-accent">
                {categoryText}
              </span>
            )}
            <h1 className="mt-2 font-display text-3xl font-extrabold leading-tight sm:text-4xl">
              <span className="text-muted">{product.brand}</span>{" "}
              {product.model}
            </h1>
            <p className="mt-1 text-lg text-muted">
              {genderLabel(product.gender)}
            </p>

            {/* Immediate payoff: best available price */}
            <div className="mt-4">
              {best != null ? (
                <p className="flex items-baseline gap-2">
                  <span className="text-sm text-muted">from</span>
                  <span className="text-3xl font-extrabold tabular-nums text-savings-strong">
                    {usd(best)}
                  </span>
                  <span className="text-sm text-muted">
                    across {offers.length} retailer
                    {offers.length === 1 ? "" : "s"}
                  </span>
                </p>
              ) : (
                <p className="text-lg font-semibold text-muted">
                  Currently unavailable at all retailers
                </p>
              )}
            </div>

            {product.description && (
              <p className="mt-5 max-w-prose text-base leading-relaxed text-text/90">
                {product.description}
              </p>
            )}
          </div>
        </div>

        {/* Right: the signature retailer stack */}
        <div className="lg:pt-1">
          <RetailerStack offers={offers} />
          <p className="mt-4 text-sm text-muted">
            Prices and availability are sample data for now and update as
            retailers change them. Links open the retailer&apos;s site in a new
            tab.
          </p>
        </div>
      </div>
    </div>
  );
}
