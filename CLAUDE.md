# Portal Panel — Vue frontend

Vue 3 + Vite + TypeScript + Tailwind v4 frontend for the **Portal Panel API** (backend repo: `Bdiwy/InvoiceHub`, locally `../InvoiceHub`, see its `CLAUDE.md`). It is a generic, business-agnostic portal: auth, dashboard, settings, roles, teams. **Do not add domain-specific (business) pages unless asked.**

## Commands

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # vite build (does not type-check)
npx vue-tsc --noEmit -p tsconfig.json   # type-check
```

Node 20+ (`.nvmrc`). No test setup yet.

## Linking to the backend

- `.env`: `VITE_API_URL=http://localhost:5039` (backend `dotnet run --project Api`, http profile). Read via `src/lib/env.ts`.
- Backend CORS policy `AllowFront` only allows `http://localhost:5173`. Change both sides together if the dev port changes.
- Without `VITE_API_URL`, auth falls back to a demo flow.

## Structure

- `src/router/index.ts`: routes; `meta.layout` is `'auth'` (AuthLayout) or `'authenticated'` (AuthenticatedLayout). The guard redirects unauthenticated users to `/login` after trying a token refresh.
- `src/lib/api-client.ts`: `apiRequest<T>()` fetch wrapper (`ApiError`, `normalizeError`). `src/lib/api/routes.ts` holds endpoint paths (`API_ROUTES`); `src/lib/api/auth.ts` holds login/register/logout/refresh.
- `src/lib/auth-token.ts`: tokens + user details in localStorage (keys prefixed `portal-panel-`).
- `src/services/`: flash messages and loading spinner services.
- `src/components/ui/`: shadcn-style primitives (Button, Card, Input, Tabs…). Shell: `AppHeader`, `SidebarNav`, `LeftSidebar`, `RightSidebar`, `FooterBar`.
- `src/views/`: pages. `DashboardView`, `RightSidebar` and `LeftSidebar` still use placeholder data until matching API endpoints exist.

## Conventions

- **i18n**: every user-visible string goes through `useAppI18n().t(...)`. Add each key to **both** `src/messages/en.json` and `src/messages/ar.json` (same key set). Arabic is RTL: use logical Tailwind classes (`ms-`, `me-`, `ps-`, `start`, `end`, `rtl:`) rather than `left/right`.
- Imports use the `@/` alias for `src/`.
- Brand name comes from `common.brand` ("Portal Panel"); don't hard-code it in templates.

## Adding a page

1. View in `src/views/`, using `Breadcrumb` + the `t()` helper.
2. Route in `src/router/index.ts` with `meta: { layout: 'authenticated' }`.
3. Nav entries in `SidebarNav.vue` and `LeftSidebar.vue`.
4. Endpoint path in `API_ROUTES`, call it through `apiRequest`.
5. i18n keys in both message files.
