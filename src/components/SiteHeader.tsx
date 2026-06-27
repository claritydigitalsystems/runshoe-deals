import Link from "next/link";
import { Wordmark } from "@/components/Wordmark";

// Static placeholders for now — real nav + search get wired up in a later step.
const NAV = [
  { label: "Men", href: "#" },
  { label: "Women", href: "#" },
  { label: "Brands", href: "#" },
  { label: "Sale", href: "#" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl items-center gap-6 px-5 py-4 sm:px-8">
        <Link href="/" className="shrink-0" aria-label="RunShoe Deals home">
          <Wordmark />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {NAV.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="rounded-pill px-3.5 py-2 text-base font-semibold text-muted transition-colors hover:bg-surface-sunk hover:text-text"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Search placeholder — non-functional static affordance for now. */}
        <div className="ml-auto hidden items-center sm:flex">
          <div className="flex h-11 w-56 items-center gap-2 rounded-pill border border-line bg-surface px-4 text-muted">
            <svg
              viewBox="0 0 24 24"
              className="size-5 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              aria-hidden
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3-3" />
            </svg>
            <span className="text-sm">Search shoes…</span>
          </div>
        </div>
      </div>
    </header>
  );
}
