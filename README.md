# Dropbox Frontend

Web console for **Smart Dropbox** — device monitoring, live MQTT message inspection, parcel reporting, activity logs and drop-box management.

## Tech stack

- **Next.js 16** (App Router, Turbopack) · **React 19**
- **TypeScript 5**
- **Tailwind CSS 4** with **shadcn/ui** (`base-nova` style) + **Base UI** primitives
- **Lucide** icons
- Theme: **NovaSpark — Soft Smart Living (Sage + Mustard)** — see [`theme/novaspark-soft-smart-living-DESIGN-updated.md`](theme/novaspark-soft-smart-living-DESIGN-updated.md)

## Project structure

```text
app/
  layout.tsx        # Root layout: fonts, no-flash theme script, tooltip provider
  globals.css       # Design tokens (colors, radius, shadows) + light/dark modes
  tw-animate.css    # Vendored Tailwind animation utilities
  page.tsx          # Dashboard (placeholder)
  login/            # Sign-in page (split-screen auth layout)
  register/         # Sign-up page
  profile/          # Authenticated user detail page (session-backed)
  debug/            # Debug console — live MQTT message stream (auth required)
  parcels/          # Parcel tracking (API-backed)
  logs/             # Drop-box activity log (mock UI)
  dropboxes/        # Drop-box management and onboarding (API-backed)
components/
  app-shell.tsx     # Shared sidebar + header + session-backed user footer
  auth-layout.tsx   # Split-screen auth shell (hero image + form)
  login-form.tsx    # Sign-in form (client)
  register-form.tsx # Sign-up form (client)
  theme-toggle.tsx  # Light/dark toggle (persisted)
  google-icon.tsx   # Google "G" logo (placeholder OAuth button)
  ui/               # shadcn/base-nova primitives (button, card, badge, table, …)
hooks/
  use-mobile.ts     # useIsMobile
lib/
  utils.ts          # cn() re-export
public/             # Static assets (incl. monsterdealz-packages.jpg hero)
theme/              # Design system reference doc
```

## Data flow

The frontend talks to the **Smart Dropbox backend** over HTTP. The API base URL comes from `NEXT_PUBLIC_API_URL` (default `http://localhost:8080`; production bakes in `https://api.captainistz.me` via the Dockerfile).

| Flow | Endpoint | Method | Auth |
|------|----------|--------|------|
| Register | `/api/v1/auth/register` | POST (multipart) | — |
| Login | `/api/v1/auth/login` | POST (JSON) | — (sets JWT cookie) |
| Logout | `/api/v1/auth/logout` | POST | session cookie |
| Session | `/api/v1/auth/session` | GET | session cookie / bearer |
| Update profile | `/api/v1/auth/profile` | PATCH (multipart) | session cookie / bearer |
| Message history | `/api/v1/debug/messages?limit=…` | GET | session cookie / bearer |
| Live messages | `/api/v1/debug/messages/stream` | GET (SSE) | session cookie / bearer |
| Parcels | `/api/v1/parcels` | GET / POST | session cookie / bearer |
| Update/delete parcel | `/api/v1/parcels/:id` | PATCH / DELETE | session cookie / bearer |
| Drop boxes | `/api/v1/dropboxes` | GET / POST | session cookie / bearer |
| Onboard drop box | `/api/v1/dropboxes/:id/onboard` | POST | session cookie / bearer |

- All authenticated requests use `credentials: "include"` so the JWT **session cookie** is sent automatically.
- `AppShell` loads the session on every page so the sidebar footer shows the signed-in user; clicking the avatar opens `/profile`, where the username and avatar can be updated via `PATCH /api/v1/auth/profile`.
- The **Debug console** (`/debug`) checks the session on load (redirects to `/login` if unauthenticated), fetches recent messages, then subscribes to the SSE stream for live updates.
- `/parcels` lists the signed-in user's tracking numbers with optional description/carrier details. Description and carrier can be edited any time; the tracking number can only change while waiting, and only waiting parcels can be deleted. The final `complete`/`fail` status is set by the drop box gateway.
- `/dropboxes` creates boxes and starts device onboarding; `/logs` is still mock UI.

## Quick start

Prerequisites: **Node.js 22+** and a running backend (see the backend repo: `docker compose up -d` then `go run .` → API on `:8080`).

```bash
# 1. Install dependencies
npm install

# 2. Point the app at your backend (optional; defaults to http://localhost:8080)
#    Create .env.local with:
#    NEXT_PUBLIC_API_URL=http://localhost:8080

# 3. Run the dev server
npm run dev
# → http://localhost:3000
```

Other commands:

```bash
npm run build   # production build (Turbopack)
npm run start   # serve the production build
npm run lint    # ESLint
```

## Environment variables

| Variable | Default | Description |
|----------|---------|-------------|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8080` | Backend API base URL |

> `.env.local` is gitignored — use it for local overrides.

## Deployment

The repo ships a multi-stage [`Dockerfile`](Dockerfile) (standalone output, listens on `:3000`) and a GitHub Actions workflow ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)) that lints, builds and pushes a GHCR image, then deploys to production.

