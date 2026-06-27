import { Wordmark } from "@/components/Wordmark";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line bg-surface">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <Wordmark className="text-lg" />
        <p className="text-sm text-muted">
          Independent price comparison for running shoes. Prices shown are
          sample data for design preview.
        </p>
        <p className="text-sm text-muted">© 2026 RunShoe Deals</p>
      </div>
    </footer>
  );
}
