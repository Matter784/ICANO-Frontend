# iCanon Frontend

| Folder   | What it is        | Dev command                     |
|----------|-------------------|---------------------------------|
| `app/`   | Customer web app  | `cd app && npm install && npm run dev`   |
| `admin/` | Admin console     | `cd admin && npm install && npm run dev` |

The backend API lives in the separate **icanon-backend** repository.
Set `VITE_BACKEND_URL` (app) / `VITE_API_BASE_URL` (admin) to point at it;
both default to `http://localhost:8081/api` for local development.
