# Lourde Matha Church, Thalayanadu — Monorepo

- `apps/website/` — public website (static HTML/CSS/JS), live at lourdemathathalayanad.in
- `apps/admin/` — CMS admin panel (React + Vite), live at admin.lourdemathathalayanad.in

Merged from the two original repositories with full commit history preserved:
- Akshayck-dev/lourde-matha-church-thalayanadu (website)
- Akshayck-dev/lourde-matha-church-admin (admin)

## Deploy
- Vercel: one project per app, Root Directory set to `apps/website` / `apps/admin`.
- Plesk (live domain): do NOT pull this repo root into the web root.
  Deploy only `apps/website/` contents to the domain root, and the
  `apps/admin/` build (`npm run build` -> `dist/`) to the admin subdomain root.
