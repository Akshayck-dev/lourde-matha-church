# Lourde Matha Church, Thalayanadu — Monorepo

- `apps/website/` — public website (static HTML/CSS/JS), live at lourdemathathalayanad.in
- `apps/admin/` — CMS admin panel (React + Vite), live at admin.lourdemathathalayanad.in

Merged from the two original repositories with full commit history preserved:
- Akshayck-dev/lourde-matha-church-thalayanadu (website)
- Akshayck-dev/lourde-matha-church-admin (admin)

## Deploy

Edit only `main`. After pushing changes to `apps/website/` or `apps/admin/`,
run `scripts/publish-deploy-branches.sh` to publish two generated deploy
branches from `main`:

- `plesk-deploy` — `apps/website/` contents at branch root.
  Plesk (lourdemathathalayanad.in) pulls this branch into the domain root.
- `admin-deploy` — `apps/admin/` production build (`dist/`) at branch root,
  with SPA fallback config. Plesk (admin.lourdemathathalayanad.in) pulls
  this branch into the admin subdomain root.

Never edit the deploy branches by hand and never pull `main` into a web
root — `main` contains both apps plus admin source code.

Vercel: one project per app from this repo, Root Directory set to
`apps/website` / `apps/admin`.
