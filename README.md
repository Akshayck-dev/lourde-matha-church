# Lourde Matha Church — CMS Admin

React + Vite admin panel for the Lourde Matha Church website CMS. It talks to the
Church CMS API (`/api/Church`) documented in the
[Lourde Matha Church Website CMS — API Integration Guide](https://docs.google.com/document/d/1XablM0prDAJGFyOWBrOgC-LuCdu2QVFe6jHB-CsKF-Q/edit).

## Demo mode (view the panel while the API is unreachable)

No backend needed. On the login page, click **View demo panel**, or sign in
with:

| | |
|---|---|
| Email | `demo@lourdematha` |
| Password | `demo123` |

Demo mode is client-side only: the service layer serves realistic sample data
from `src/api/mockData.js` (real hero slides, real ticker texts, the real
vicar) and makes **no network calls at all**. Adds, edits, deletes and uploads
update an in-memory copy for the current session and the UI shows
“Demo mode — changes are not saved”; reloading the page resets everything.
A `DEMO MODE — sample data` banner shows on every authenticated page, and
logging out clears the demo flag. No real credentials or tokens are used.

**Remove demo mode before production use**: delete `src/api/demo.js` and
`src/api/mockData.js`, remove the demo branches in `src/api/services.js`,
the demo login in `src/pages/Login.jsx`, and the banner in
`src/components/Layout.jsx`.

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

## Known backend gaps (from the API guide — verify with the backend team)

- **`UploadMedia` is a proposed endpoint, not implemented yet**
  (`POST /api/Church/UploadMedia`, multipart/form-data). Until the backend
  implements it, image uploads from the admin will fail and the UI will show
  the API error. Picking already-uploaded media still works.
- **`DeleteMedia` (file + record) is also proposed only.** The admin deletes
  media via the existing `DeleteMediaAsset/{id}`, which removes the database
  record only.
- **API host was unreachable on 2026-12-11**
  (`https://api.lourdemathathalayanad.in` gave no response). Confirm the
  deployed URL, or run the backend locally on `http://localhost:7001`.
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
