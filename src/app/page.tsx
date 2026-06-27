import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function Home() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-6 px-5 py-24 text-center sm:px-8">
      <span className="text-2xs font-bold uppercase tracking-[0.2em] text-accent">
        Phase 1 · in progress
      </span>
      <h1 className="max-w-3xl font-display text-4xl font-extrabold">
        The best price on running shoes, side by side.
      </h1>
      <p className="max-w-xl text-lg text-muted">
        Browse, filter, and compare the same shoe across retailers — then link
        out to buy at the lowest current price. The real catalog is coming next.
      </p>
      <Link href="/styleguide" className="mt-2">
        <Button variant="secondary">View the design style guide</Button>
      </Link>
    </div>
  );
}
