# Category shoe images

The catalog resolves every product's image from its **category** to a file in
this folder (see `src/lib/productImage.ts`). It does **not** use the seeded
`image_url`. This is a presentation-layer mapping only — the database and seed
are unchanged. In Phase 2, when real per-product feed images arrive, we change
only `productImage()`; nothing here needs to move.

## Files to drop in

Replace each file below with a real, **license-free** running-shoe photo
(e.g. from [Unsplash](https://unsplash.com) or [Pexels](https://pexels.com) —
both allow free commercial use; no attribution required). Do **not** use brand,
retailer, or Google Images photos. Keep the exact filenames:

| File                  | Category used in the data |
| --------------------- | ------------------------- |
| `daily_trainer.jpg`   | Daily trainer             |
| `max_cushion.jpg`     | Max cushion               |
| `tempo.jpg`           | Tempo                     |
| `racing.jpg`          | Racing                    |
| `stability.jpg`       | Stability                 |
| `trail.jpg`           | Trail                     |
| `fallback.jpg`        | Anything uncategorized / unknown |

## Image guidelines

- **Roughly square** (cards and the product page render a 1:1 aspect ratio,
  `object-fit: cover`, so non-square images get center-cropped).
- **Optimized**: aim for ~600–1000 px per side and well under ~200 KB each
  (e.g. JPEG quality ~70–80). These are decorative category shots, not hero art.
- **Generic running shoes** with no visible brand logos/wordmarks, so the
  catalog reads as real without implying any specific brand or retailer.

> **Status of the current files:** these are interim developer-supplied photos,
> NOT yet license-clean — six of the seven show visible brand trademarks
> (Nike Swoosh/wordmark on `daily_trainer`, `max_cushion`, `stability`, `tempo`;
> adidas three-stripes on `trail`; Under Armour on `fallback`). Only `racing`
> has no visible mark. They render fine and unblock the build, but **replace
> them with genuinely generic, logo-free, license-free images before launch**,
> keeping the same filenames. (The wiring was originally built against
> locally-generated flat-color placeholder swatches — never downloaded.)
