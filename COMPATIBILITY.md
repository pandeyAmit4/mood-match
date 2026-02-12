# Compatibility Report (React 19)

This report lists the project's dependencies and whether they are compatible with React 19 and Next 16.

Status legend:
- ✅ Compatible
- ⚠️ Warning/Partial (peer warnings or small code changes required)
- ❌ Not compatible (major work or replacement necessary)

## Libraries

- Next.js: 16.0.3 — ✅ Compatible (Next 16 supports React 19)
- React: 19.2.0 — ✅ Target runtime
- React DOM: 19.2.0 — ✅ Target runtime
- @types/react: 19.2.6 — ✅ Types for React 19
- @types/react-dom: 19.2.3 — ✅ Types for React DOM 19
- Zustand: 5.0.8 — ✅ Compatible (use named `create` import; replaces default import used in v4)
- Recharts: 3.4.1 — ✅ Compatible (v3 supports modern React; watch for API changes)
- Lucide-react: 0.554.0 — ✅ Compatible
- @supabase/supabase-js: 2.11.0 — ✅ Compatible (no React peer dependency)
- Tailwind CSS: 3.4.7 — ✅ Compatible (styling only)

## Transitive/Other libraries to review
- `react-resize-detector`, `react-smooth`, `react-transition-group` (transitive via Recharts): ✅ Recharts v3 ships compatible versions; no direct changes required.
- `use-sync-external-store` (used by Zustand & other libs) — ✅ Updated to v1.6 in places; Zustand v5 uses compatible version.

## Notes / Actions
- We upgraded `zustand` to v5 and fixed imports (change from `import create from 'zustand'` to `import { create } from 'zustand'`).
- Recharts was upgraded to 3.x; review the chart API if you heavily customize chart internals. For our simple radar chart it is compatible.
- Lucide updated, and we did not need to change icon usage.
- We removed `node-fetch` and switched to the global `fetch` to be consistent with Next.js runtime.
- Some packages may still show peer dependency warnings while installing (e.g., packages that haven't published React 19 peer dep lines). These are benign if the package works with React 19; otherwise, check package change logs and update.

## Recommended follow-ups
- Do a library-by-library manual functional test (UI & charts) and expand tests for areas that may be impacted by React 19 behavior.
- Keep an eye on transitive dependencies that use `use-sync-external-store` and ensure they're at least v1.2+ (we already have v1.6 in most places).
- When using packages with older peer dependency ranges, check their latest releases for explicit React 19 support and update accordingly.
