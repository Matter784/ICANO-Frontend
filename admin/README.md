# ICANON Admin Console

Internal admin console for managing the ICANON platform. Built with React + Vite + Tailwind, matching the styling of the [public customer app](../app).

## Getting started

```bash
cd frontend/admin
npm install
npm run dev
```

The dev server starts on http://localhost:3001 and proxies `/api/*` to the backend.

## Environment

| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:8081/api` | Backend API base URL |

## What's included

- **Auth** — `/login`, `/register` (matches `/api/auth/login` and `/api/auth/register`).
- **Subscription plans** — `/plans`
  - List, create, and delete plans via `/api/subscriptions/plans` (GET, POST, DELETE).
- **Dashboard** — `/dashboard` (placeholder; ready for expansion).

## Build

```bash
npm run build
npm run preview
```

## Notes

- Token + user are persisted in `localStorage` under `token` and `user` (same shape as the customer app).
- 401 responses from authenticated endpoints automatically clear the session and redirect to `/login`.
- Sidebar has placeholder links for future sections (Customers, Analytics, Settings); they're marked as "Soon" until those features land.
