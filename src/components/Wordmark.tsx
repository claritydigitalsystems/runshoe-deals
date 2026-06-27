/**
 * Typographic wordmark (no image). A double-chevron mark nods to "fast" and to
 * the side-by-side price comparison; "Deals" carries the flame accent so the
 * value proposition is the colored word.
 */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-2 font-display text-xl font-extrabold tracking-tight ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        className="size-5 text-accent"
        fill="none"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M5 5l7 7-7 7" />
        <path d="M13 5l7 7-7 7" />
      </svg>
      <span>
        RunShoe <span className="text-accent">Deals</span>
      </span>
    </span>
  );
}
