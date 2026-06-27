import type { ComponentProps } from "react";

type Variant = "primary" | "secondary";

/**
 * Shared button styling. Exported as a function so anchors (link-out actions)
 * can wear the exact same look as <button> without duplicating classes.
 * Generous min-height (48px) keeps tap targets comfortable.
 */
export function buttonClasses(variant: Variant = "primary", extra = ""): string {
  const base =
    "inline-flex min-h-12 items-center justify-center gap-2 rounded-pill px-5 py-3 " +
    "text-base font-semibold leading-none transition-[transform,background-color,box-shadow] " +
    "duration-150 active:translate-y-px disabled:pointer-events-none disabled:opacity-45";

  const variants: Record<Variant, string> = {
    primary: "bg-accent text-white shadow-soft hover:bg-accent-strong",
    secondary:
      "border border-line bg-surface text-text hover:bg-surface-sunk",
  };

  return `${base} ${variants[variant]} ${extra}`.trim();
}

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<"button"> & { variant?: Variant }) {
  return <button className={buttonClasses(variant, className)} {...props} />;
}
