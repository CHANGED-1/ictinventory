# ICT Asset Inventory & Lifecycle Management System — Frontend

Phase 4 (Frontend) of the **ICT Asset Inventory Database Technical Guide** —
a React + TypeScript single-page app consuming the
[Django backend](../backend.zip)'s REST API.

## Stack

- **React 19 + TypeScript + Vite**
- **Tailwind CSS v4** (CSS-first config, no `tailwind.config.js`)
- **React Router** for routing, **TanStack Query** for server state
- **React Hook Form + Zod** for form validation
- **Headless UI** for the modal system, **Lucide** for icons
- **Axios** for the API client with token-auth interceptors

This mirrors the stack already used on the developer's other projects
(ResultsHub UG), so nothing here should feel unfamiliar.

## Setup

```bash
npm install
cp .env.example .env       # point VITE_API_BASE_URL at your backend
npm run dev
```

The backend must be running (see `../backend/README.md`)
and `django-cors-headers` must allow this app's origin — the backend's
`.env.example` already whitelists `http://localhost:5173`.

Log in with the seeded account: **`ictadmin` / `ChangeMe!12345`**.

## Design system — "Ledger"

The visual direction is grounded in the physical world this app manages:
printed asset-tag stickers, warranty stamps, ruled inventory ledgers —
rather than a generic admin-dashboard template.

- **Ink-navy** (`--color-ink-*`) for structural chrome (sidebar, headings)
- **Brass** (`--color-brass-*`) as the single accent color — evokes a
  stamped metal tag plate — used for primary actions and active states
- **Paper** neutrals for backgrounds, kept warm rather than cool-gray
- **Space Grotesk** for display type, **Inter** for body text,
  **IBM Plex Mono** for every asset tag, serial number, and tabular figure
- **Signature element**: `AssetTagChip` (`src/components/ui/AssetTagChip.tsx`) —
  every asset tag in the app renders as a miniature version of the
  physical label that would be printed and stuck on the equipment
  (clipped corner, mono type, a small rivet dot), tying the on-screen
  record back to the object it describes

All tokens live in `src/index.css` under `@theme`. Status colors
(`good`/`warn`/`bad`/`idle`/`info`) are semantic, not tied to any one
component — `StatusBadge.tsx` maps each `AssetStatus` / `AssetCondition`
enum value to a tone once, in one place.

## Structure

```
src/
  components/
    ui/            Button, Card, Field, Modal, StatusBadge, AssetTagChip
    lifecycle/     Per-action modals (Assign, Transfer, Maintenance, Audit,
                   Disposal, Document upload, QR) + per-asset history tabs
    AppShell.tsx   Sidebar + topbar, matches Guide §23's module list
  pages/
    settings/      Generic SimpleCrudPage powering Departments, Locations,
                   Categories, Suppliers, plus a bespoke UsersPage
    *.tsx          One page per top-level route
  hooks/
    useResource.ts Generic list/detail/create/update/delete hooks over
                   any DRF ModelViewSet resource
  context/
    AuthContext.tsx Token storage, login/logout, current-user state
  types/
    models.ts      Mirrors the backend schema exactly (Guide §5–§14)
```

## What's implemented vs. the guide's Phase 4 module list

| Guide §23 module | Status |
|---|---|
| Dashboard | ✅ live counts, status/category bars, warranty alerts, maintenance-due list |
| Asset Management → All Assets | ✅ searchable/filterable register |
| Asset Management → Add Asset | ✅ full form, all §5.6 fields |
| Asset Management → Categories | ✅ CRUD, tag-prefix field feeds §21 numbering |
| Asset Management → QR/Barcode | ✅ modal renders the backend's PNG as a printable label, with download |
| Asset Management → Components | ✅ read-only tab on asset detail (no create UI yet — see below) |
| Assignments | ✅ list page + per-asset history tab + Assign modal |
| Transfers | ✅ list page + per-asset history tab + Transfer modal |
| Maintenance | ✅ list page + per-asset history tab + Log modal |
| Audits | ✅ list page + per-asset history tab + Record modal, verified/discrepancy badge |
| Warranty | ✅ surfaced on Dashboard + dedicated Reports tab |
| Suppliers | ✅ CRUD |
| Locations | ✅ CRUD |
| Departments | ✅ CRUD |
| Documents | ✅ upload modal + per-asset tab with download links |
| Disposal | ✅ confirmation-gated modal, asset flips to DISPOSED per backend §11 rule |
| Reports | ✅ all six §19 reports, tab-switchable, CSV export |
| Users & Roles | ✅ list + create; role/department assignment |
| System Settings | ⏳ not built — no settings requiring app-level config emerged; revisit if e.g. warranty alert windows need to be user-configurable rather than the backend's fixed 30/60/90 |

## Known gaps / next steps

- **Asset component creation UI** — the Components tab is read-only;
  creating/editing components currently requires the Django admin or a
  direct API call. Low priority since components are an optional,
  advanced-use feature per the guide (§14).
- **Bulk actions** — no multi-select bulk transfer/disposal. Add if a
  real deployment surfaces the need.
- **Pagination controls on list pages** — the API paginates (25/page for
  most resources), but the frontend currently requests `page_size=50-100`
  and doesn't render page-through controls. Fine for small-to-medium
  fleets; add a pager once an organization's asset count exceeds a
  couple hundred.
- **Flutter mobile app** (Guide §4.1, optional) — not started. The QR
  lookup endpoint (`/api/assets/lookup/{tag}/`) is already shaped for
  this if it's picked up later.
- **Automated tests** — this was verified via manual + scripted browser
  smoke tests during the build (see the backend README's equivalent
  section), not a checked-in test suite. Consider Playwright or
  Vitest + Testing Library for regression coverage.

## Build for production

```bash
npm run build       # outputs to dist/
```

Serve `dist/` as static files behind the same Nginx/Apache that reverse-proxies
the Django backend (Guide §22 Phase 7), or on any static host — just make
sure `VITE_API_BASE_URL` was set correctly at build time, since Vite inlines
env vars at build, not at runtime.
