import type { ReactNode } from "react";

type Tone = "savings" | "accent" | "neutral" | "muted";

const tones: Record<Tone, string> = {
  savings: "bg-savings-soft text-savings-strong",
  accent: "bg-accent-soft text-accent-strong",
  neutral: "bg-surface-sunk text-text",
  muted: "bg-surface-sunk text-muted",
};

/** Small status pill — sale flags, stock availability, etc. */
export function Badge({
  tone = "neutral",
  children,
}: {
  tone?: Tone;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-2xs font-bold uppercase tracking-wide ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

/** Availability badge mapped from an offer's availability value. */
export function AvailabilityBadge({
  availability,
}: {
  availability: "in_stock" | "out_of_stock" | "preorder";
}) {
  if (availability === "in_stock") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-savings-strong">
        <span className="size-2 rounded-pill bg-savings" aria-hidden />
        In stock
      </span>
    );
  }
  if (availability === "preorder") {
    return <Badge tone="accent">Preorder</Badge>;
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted">
      <span className="size-2 rounded-pill bg-muted/50" aria-hidden />
      Out of stock
    </span>
  );
}
