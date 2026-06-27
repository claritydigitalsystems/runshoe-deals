# RunShoe Deals — Decision Log
The canonical, append-only record of decisions and directions for this project. Newest entries at the bottom. `PROJECT.md` holds the current plan/architecture; this file holds the chronological record of how we got there.

- 2026-06-27: Initial architecture and phasing decided — canonical product + offers model, model+gender comparison unit, sample-data-first v1, 5-phase plan, DTC storefront design direction.
- 2026-06-27: Next.js + Supabase scaffold created — Next.js 16 (App Router) with TypeScript, Tailwind CSS, ESLint, `src/` directory, and `@/*` import alias. Added `@supabase/supabase-js` + `@supabase/ssr` with browser/server client helpers in `src/lib/supabase/`, and `.env.local` templating for Supabase credentials. Build verified clean. No DB schema yet — next step.
