# Launch date 10 Dec 2026 — before/after screenshots

## Before (`before-*.png`)

Captured from production [peopleblockchain.network](https://www.peopleblockchain.network/) on 2026-11-29 with Playwright (`people_lang=en|ru`, viewports 1280×800 and 390×844).

## After (`after-*.png`)

Captured from the branch checkout on `http://localhost:3456` with the same cookies and viewports.

Local server: `next dev --webpack -p 3456` with `AUTH_SECRET` set for middleware (not committed). `npm run build` did not complete in this environment:

1. **Turbopack (default):** `Symlink node_modules could not be resolved` — `website/node_modules` points at `../../people-pr126/website/node_modules`.
2. **`next build --webpack`:** compiled, then failed at generated route typecheck (`.next/types/.../support-ops/route.ts` and `track/route.ts`).

`npx tsc --noEmit` from `website/` passes independently of the Next build step.