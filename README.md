# PulseWorks AI

Full-stack, role-based task management platform (React + Express + MongoDB).

## Run

Requires Node 18+ and MongoDB running on `mongodb://127.0.0.1:27017`.

```bash
# Terminal 1: API
cd server
cp .env.example .env      # on Windows PowerShell: copy .env.example .env
npm install
npm run seed:admin        # creates admin@pulseworks.ai / Admin@12345
npm run dev               # http://localhost:5000

# Terminal 2: client
cd client
npm install
npm run dev               # http://localhost:5173
```

The Vite dev server proxies `/api` to the backend, so no client config is needed.

## Deploy on Render

The API and frontend are separate Render services. MongoDB must be hosted separately (for example, on MongoDB Atlas); Render cannot connect to the local MongoDB address used for development.

### API Web Service

- Root Directory: `server`
- Build Command: `npm install`
- Start Command: `npm start`
- Set `MONGO_URI` to the hosted MongoDB connection URI and `JWT_SECRET` to a secure random value.
- Set `CLIENT_ORIGIN` to the public URL of the frontend Static Site (no trailing slash).

### Frontend Static Site

- Root Directory: `client`
- Build Command: `npm install && npm run build`
- Publish Directory: `dist`
- Set `VITE_API_URL` to the public URL of the API Web Service (no trailing slash).

`VITE_API_URL` is used at build time, so redeploy the Static Site after changing it. The API health check is available at `/api/v1/health`.

## Roles
- Anyone who signs up is a `member`.
- `admin`: run `npm run seed:admin` (uses `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`), or sign up with the `ADMIN_EMAIL` address.
- The Admin sidebar item and `/admin` route show only for admins; `GET /api/v1/admin/users` returns 403 for non-admins.

## API (`/api/v1`)
| Method | Route | Access |
|---|---|---|
| POST | /auth/signup, /auth/login | Public |
| POST | /auth/logout | Auth |
| GET | /auth/me | Auth |
| GET / POST | /tasks | Auth (`?status=` `?priority=`) |
| GET / PATCH / DELETE | /tasks/:id | Auth |
| POST | /tasks/:id/attachments | Auth (multipart `file`, PNG/JPG, max 5 MB) |
| DELETE | /tasks/:id/attachments/:attachmentId | Auth |
| POST | /tasks/:id/summarize, /tasks/:id/ask | Auth (simulated AI) |
| GET | /activity | Auth |
| GET | /admin/users | Admin only (paginated) |

## Security notes
- Passwords: bcrypt with generated salt; hash is `select: false` and never returned.
- JWT carries `id` and `role`; sent as Bearer header and also set as an HTTP-only cookie.
- Members only see their own tasks; admins see all. Uploaded files are served through an authenticated route.
