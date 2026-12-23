# Lourde Matha Church — CMS Admin

React + Vite admin panel for the Lourde Matha Church website CMS. It talks to the
Church CMS API (live prefix `/Church` — the API guide says `/api/Church`, but
that 404s on the live API; verified 2026-12-11) documented in the
[Lourde Matha Church Website CMS — API Integration Guide](https://docs.google.com/document/d/1XablM0prDAJGFyOWBrOgC-LuCdu2QVFe6jHB-CsKF-Q/edit).

## Production only — no demo mode

This panel talks to the real API only. Sign in with the admin credentials
provided by the backend team; there is no demo login and no sample data.
(Demo mode was removed 2026-12-11, once the real API was live and the real
login verified: `src/api/demo.js` and `src/api/mockData.js` deleted, demo
branches removed from `src/api/services.js`, `src/pages/Login.jsx`,
`src/components/Layout.jsx`, `src/components/Crud.jsx`,
`src/pages/GalleryImagesPage.jsx` and `src/pages/MediaLibrary.jsx`, and the
API status card removed from the Dashboard.)

## UI — navy-and-gold redesign (2026-12-11)

Tokens in `src/index.css`: navy `#15273b`, gold `#e4bd76`, ink `#1b2d40`,
muted `#5c6b7b`, paper `#f5f6f8`, line `#e2e7ed`. Shared shell: 248px navy
sidebar (grouped nav: Overview / Content / Gallery / Parish, gold ✝ brand
mark) + white 68px header (breadcrumb `Church CMS / <Page>` + "View website ↗").
Dashboard = gradient hero + 8 stat cards (Gallery Images shows "—": the API
returns 500 for it). Tables have client-side search + "N of M shown" +
Published/Active and Yes/No status pills. Saves, deletes and uploads report
via the bottom-right navy toast (`src/components/Toast.jsx` + `toastBus.js`).
Gallery Images has separate loading / error-with-Retry / empty states.
Media Library upload shows the server's actual response message in the toast.
Events is a normal working section (the reference preview showed it disabled).
No API status card on the Dashboard (removed 2026-12-11 at the user's ask).

## Setup

```bash
npm install
cp .env.example .env   # adjust VITE_API_BASE_URL if needed
npm run dev            # http://localhost:5173
npm run build          # production build into dist/
```

## Configuration

| Variable | Default | Notes |
|---|---|---|
| `VITE_API_BASE_URL` | `https://api.lourdemathathalayanad.in` | No trailing slash. Local backend testing: `http://localhost:7001` (per the API guide). |

## What it manages

- **Login** — email + password → `POST /User/GenerateToken`. The JWT is stored in
  `localStorage` (`lm-admin-token`) and sent as the raw `Authorization` header
  (no `Bearer` prefix unless the backend requires it). No credentials are
  hardcoded anywhere in this repo.
- **Dashboard** — record counts per module, with a clear error state if the API
  is unreachable.
- **News** — title, short description, description, featured image, published
  date, published / featured toggles, display order.
- **Events** — title, description, image, start / end date, venue, location,
  contact details, published toggle, display order.
- **Notifications** — title, message, type, redirect URL, start / expiry date,
  published / important toggles, display order. Feeds the homepage ticker.
- **Homepage Sliders** — title, sub title, description, image, button text /
  URL, display order, active toggle, start / end date. Feeds the hero slider.
- **Gallery Albums** — album name, description, cover image, event date,
  published toggle, display order. Albums have no category in this API.
- **Gallery Images** — album (dropdown), image, title, description, display
  order, active toggle. Images are listed per album.
- **Parish Administration** — designation, display title, member name, photo,
  mobile, email, description, display order, active toggle, start / end date.
- **Media Library** — list, upload (file + alt text), delete.

Every module has a list page (table, Edit / Delete, Add button, loading / error /
empty states) and an add/edit form using the exact API field names. PUT requests
include the record ID; DELETE passes the ID in the URL path with a confirm
dialog. Images are chosen through a shared Media Picker (pick from the library
or upload a new file).

## Live API status (verified 2026-12-11)

- **Prefix is `/Church`, not `/api/Church`.** Login is `POST /User/GenerateToken`
  (API root, 200 + JWT, raw `Authorization` header, no `Bearer` prefix).
- **7 of 8 GETs return 200** with real dummy data (News 1, Events 1,
  Notifications 2, Sliders 2, Albums 2, Administration 2, Media 11).
  `GetGalleryImages/{albumId}` returns **500** for both albums — a backend
  bug; the panel shows the error gracefully.
- **Writes need the nested image object**: create/update send the image FK
  (e.g. `featuredImageId`) PLUS the sibling object (`featuredImage`) built
  from the picked media record **without** `mediaId` (with it, the backend
  400s; FK alone also 400s). `redirectUrl` is sent as `""`, never `null`.
- **Known side effect**: every create/update with an image inserts a
  **duplicate MediaAsset row** — the backend should accept the FK alone
  instead (see `src/api/services.js`).
- **Media files are not on the server yet** (`/uploads/church/church-news.jpg`
  → 404) — image files must be placed in the API server's uploads folder.
- **UploadMedia works** (`POST /Church/UploadMedia`, multipart file + altText
  → 200). `DeleteMediaAsset` works except when the media is referenced by a
  record (then 404/500 — backend issue).

## Known backend gaps (from the API guide — verify with the backend team)

- **`DeleteMedia` (file + record) is proposed only.** The admin deletes
  media via the existing `DeleteMediaAsset/{id}`, which removes the database
  record only.
- **Sample JWT in the API guide is expired** (exp 2026-04-12). Always generate a
  fresh token via login; never reuse the printed token.
- **Notification Type values are undefined** — only `General` appears in the
  guide, so the field is a free text input, not a fixed dropdown.
- **No pagination and no standard response envelope** — GET returns full lists;
  create/update/delete return plain-text success messages with HTTP 200.
- **Holy Mass Schedule and Gallery Categories are not in the API** and are
  therefore not managed here; they stay hardcoded on the website.

## Deploy

The app is a static SPA (`dist/`). `vercel.json` rewrites all routes to
`index.html` so client-side routing works on Vercel. Suggested Vercel project
name: `lourde-matha-church-admin`.
