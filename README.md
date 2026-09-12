# Invoice Hub — Vue frontend

Vue 3 + Vite port of `invoice-hub-frontend` (Next.js). Same routes, styling, i18n (en/ar), and mock data.

## Requirements

- Node.js **20+** (use `nvm use 24`)

## Setup

```bash
cd invoice-hub-frontend-vue
npm install
cp .env.example .env   # optional: VITE_API_URL=https://localhost:7001
npm run dev
```

Open http://localhost:5173

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Dev server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |

## Environment

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend API base URL (same as `NEXT_PUBLIC_API_URL` in the React app) |

Without `VITE_API_URL`, login/register use a 1s demo delay and redirect to the dashboard.

## Project layout

- `src/views/` — pages (same URLs as Next.js)
- `src/components/` — shell (header, sidebars, footer) + UI primitives
- `src/assets/styles/globals.css` — shared Tailwind theme
- `src/messages/` — en.json / ar.json (i18n)
