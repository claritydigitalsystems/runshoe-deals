"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  CATEGORY_LABELS,
  DEFAULT_SORT,
  GENDER_OPTIONS,
  SORT_OPTIONS,
  type Facets,
} from "@/lib/catalog";

/**
 * Client controls for the catalog. The URL is the single source of truth:
 * every change updates search params via router.push, and the server component
 * re-reads them and returns the filtered/sorted set. The grid (passed as
 * children) dims while the new results stream in, so it never blanks out.
 */
export function CatalogControls({
  facets,
  resultCount,
  children,
}: {
  facets: Facets;
  resultCount: number;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const selectedBrands = new Set(
    (params.get("brand") ?? "").split(",").filter(Boolean),
  );
  const selectedCategories = new Set(
    (params.get("category") ?? "").split(",").filter(Boolean),
  );
  const selectedGender = params.get("gender") ?? "";
  const sort = params.get("sort") ?? DEFAULT_SORT;

  const activeCount =
    selectedBrands.size +
    selectedCategories.size +
    (selectedGender ? 1 : 0) +
    (params.get("min") ? 1 : 0) +
    (params.get("max") ? 1 : 0);

  function navigate(mut: Record<string, string | null>) {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(mut)) {
      if (v == null || v === "") next.delete(k);
      else next.set(k, v);
    }
    const qs = next.toString();
    startTransition(() => {
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    });
  }

  function toggleInList(key: "brand" | "category", value: string) {
    const set = new Set((params.get(key) ?? "").split(",").filter(Boolean));
    if (set.has(value)) set.delete(value);
    else set.add(value);
    navigate({ [key]: [...set].join(",") || null });
  }

  function clearAll() {
    // Keep the chosen sort; drop every narrowing filter.
    navigate({ brand: null, category: null, gender: null, min: null, max: null });
    setDrawerOpen(false);
  }

  // --- Price inputs (local state, applied on submit) ---
  const [minInput, setMinInput] = useState(params.get("min") ?? "");
  const [maxInput, setMaxInput] = useState(params.get("max") ?? "");
  useEffect(() => {
    setMinInput(params.get("min") ?? "");
    setMaxInput(params.get("max") ?? "");
  }, [params]);

  function applyPrice() {
    navigate({ min: minInput || null, max: maxInput || null });
    setDrawerOpen(false);
  }

  const FilterForm = (
    <div className="flex flex-col gap-7">
      {activeCount > 0 && (
        <button
          onClick={clearAll}
          className="self-start text-sm font-semibold text-accent underline-offset-4 hover:underline"
        >
          Clear all filters ({activeCount})
        </button>
      )}

      {/* Gender */}
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 font-display text-base font-bold">Gender</legend>
        <div className="flex flex-wrap gap-2">
          <GenderChip
            active={selectedGender === ""}
            onClick={() => navigate({ gender: null })}
          >
            All
          </GenderChip>
          {GENDER_OPTIONS.filter((g) => facets.genders.includes(g.value)).map(
            (g) => (
              <GenderChip
                key={g.value}
                active={selectedGender === g.value}
                onClick={() => navigate({ gender: g.value })}
              >
                {g.label}
              </GenderChip>
            ),
          )}
        </div>
      </fieldset>

      {/* Brand */}
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 font-display text-base font-bold">Brand</legend>
        <div className="flex flex-col gap-1">
          {facets.brands.map((brand) => (
            <CheckRow
              key={brand}
              label={brand}
              checked={selectedBrands.has(brand)}
              onChange={() => toggleInList("brand", brand)}
            />
          ))}
        </div>
      </fieldset>

      {/* Category */}
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 font-display text-base font-bold">Type</legend>
        <div className="flex flex-col gap-1">
          {facets.categories.map((cat) => (
            <CheckRow
              key={cat}
              label={CATEGORY_LABELS[cat] ?? cat}
              checked={selectedCategories.has(cat)}
              onChange={() => toggleInList("category", cat)}
            />
          ))}
        </div>
      </fieldset>

      {/* Price */}
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 font-display text-base font-bold">Price</legend>
        {facets.priceMin != null && facets.priceMax != null && (
          <p className="text-sm text-muted">
            Available range: ${facets.priceMin}–${facets.priceMax}
          </p>
        )}
        <div className="flex items-center gap-2">
          <PriceInput
            label="Min price"
            placeholder={facets.priceMin != null ? `$${facets.priceMin}` : "Min"}
            value={minInput}
            onChange={setMinInput}
            onEnter={applyPrice}
          />
          <span className="text-muted">to</span>
          <PriceInput
            label="Max price"
            placeholder={facets.priceMax != null ? `$${facets.priceMax}` : "Max"}
            value={maxInput}
            onChange={setMaxInput}
            onEnter={applyPrice}
          />
        </div>
        <button
          onClick={applyPrice}
          className="self-start rounded-pill border border-line bg-surface px-4 py-2 text-sm font-semibold hover:bg-surface-sunk"
        >
          Apply price
        </button>
      </fieldset>
    </div>
  );

  return (
    <div>
      {/* Toolbar */}
      <div className="mb-6 flex items-center justify-between gap-4">
        <p className="text-base font-semibold" aria-live="polite">
          {resultCount} {resultCount === 1 ? "shoe" : "shoes"}
          {isPending && (
            <span className="ml-2 text-sm font-normal text-muted">
              Updating…
            </span>
          )}
        </p>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-2 rounded-pill border border-line bg-surface px-4 py-2.5 text-base font-semibold hover:bg-surface-sunk lg:hidden"
          >
            Filters
            {activeCount > 0 && (
              <span className="inline-flex size-5 items-center justify-center rounded-pill bg-accent text-2xs font-bold text-white">
                {activeCount}
              </span>
            )}
          </button>

          <label className="flex items-center gap-2 text-sm">
            <span className="hidden text-muted sm:inline">Sort</span>
            <select
              value={sort}
              onChange={(e) =>
                navigate({
                  sort: e.target.value === DEFAULT_SORT ? null : e.target.value,
                })
              }
              className="rounded-pill border border-line bg-surface px-4 py-2.5 text-base font-semibold"
              aria-label="Sort shoes"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="flex gap-10">
        {/* Desktop sidebar */}
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-24">{FilterForm}</div>
        </aside>

        {/* Results */}
        <div className="min-w-0 flex-1">
          <div
            aria-busy={isPending}
            className={`transition-opacity duration-200 ${
              isPending ? "pointer-events-none opacity-50" : "opacity-100"
            }`}
          >
            {children}
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal>
          <div
            className="absolute inset-0 bg-text/40"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="absolute inset-y-0 right-0 flex w-[88%] max-w-sm flex-col bg-bg shadow-lift">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="font-display text-lg font-bold">Filters</h2>
              <button
                onClick={() => setDrawerOpen(false)}
                className="rounded-pill p-2 hover:bg-surface-sunk"
                aria-label="Close filters"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="size-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  aria-hidden
                >
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-6">{FilterForm}</div>
            <div className="border-t border-line p-4">
              <button
                onClick={() => setDrawerOpen(false)}
                className="w-full rounded-pill bg-accent px-5 py-3 text-base font-semibold text-white hover:bg-accent-strong"
              >
                Show {resultCount} {resultCount === 1 ? "shoe" : "shoes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function GenderChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-pill px-4 py-2 text-base font-semibold transition-colors ${
        active
          ? "bg-accent text-white"
          : "border border-line bg-surface text-text hover:bg-surface-sunk"
      }`}
    >
      {children}
    </button>
  );
}

function CheckRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 text-base hover:bg-surface-sunk">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="size-5 shrink-0 rounded accent-accent"
      />
      <span className={checked ? "font-semibold" : ""}>{label}</span>
    </label>
  );
}

function PriceInput({
  label,
  placeholder,
  value,
  onChange,
  onEnter,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  onEnter: () => void;
}) {
  return (
    <input
      type="number"
      inputMode="numeric"
      min={0}
      aria-label={label}
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") onEnter();
      }}
      className="w-full min-w-0 rounded-md border border-line bg-surface px-3 py-2.5 text-base tabular-nums"
    />
  );
}
