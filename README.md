# iCanon Frontend

| Folder   | What it is        | Dev command                     |
|----------|-------------------|---------------------------------|
| `app/`   | Customer web app  | `cd app && npm install && npm run dev`   |
| `admin/` | Admin console     | `cd admin && npm install && npm run dev` |

The backend API lives in the separate **icanon-backend** repository.
Set `VITE_BACKEND_URL` (app) / `VITE_API_BASE_URL` (admin) to point at it;
both default to `http://localhost:8081/api` for local development.

## Deploying on Render

Preferred: **New → Blueprint** and select this repo; `render.yaml` creates both sites.

If a static site was created by hand **without a Root Directory**, the root
`package.json` still works:

| Site          | Build Command               | Publish Directory |
|---------------|-----------------------------|-------------------|
| Customer app  | `npm run build`             | `dist`            |
| Admin console | `npm run build:admin`       | `dist`            |

Add a rewrite rule `/*` → `/index.html` and the `VITE_*` env vars listed in `render.yaml`.
