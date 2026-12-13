# Lourde Matha Church, Thalayanadu — website

Static HTML/CSS/JS site (8 pages + header/footer/modals fragments).
Live domain: https://lourdemathathalayanad.in (Plesk — deploy = commit to
`main`, then Pull in Plesk Git). Cache-busting: bump `main.css?v=` /
`app.js?v=` / `cms.js?v=` on all 8 pages whenever those files change;
bump the fragment `?v=` in `app.js` when header/footer/modals change.

## CMS integration (`assets/js/cms.js`) — DORMANT

The site can render content from the CMS API
(`https://api.lourdemathathalayanad.in/Church`) so admin-panel changes
appear publicly: notification ticker, homepage News & Events carousel,
news page cards, homepage hero sliders, and Parish Administration
(homepage slider + administration page grid). The gallery page is not
wired (its images endpoint returns 500).

It ships **disabled** (`enabled: false` in `cms.js`) because today:

- the API requires an admin login token for reads (anonymous GET → 401),
  and a public page must never embed an admin credential;
- the database still holds dummy seed data and the uploaded image files
  are missing on the server (`/uploads/church/*` → 404).

While disabled, no requests are made and the site renders exactly the
hardcoded content. When enabled, any failed/empty fetch silently falls
back to the hardcoded content per section.

### To activate (backend prerequisites first)

1. Backend enables **anonymous read access** on the GET endpoints
   (`GetNews`, `GetEvents`, `GetNotifications`, `GetSliders`,
   `GetParishAdministration`, `GetMediaAssets`) — or issues a
   **read-only** token that cannot create/update/delete.
2. Real content is entered in the admin panel and image files exist on
   the server (image URLs return 200).
3. In `assets/js/cms.js` set `enabled: true`; if a read-only token was
   issued, paste it into `token` (leave empty for anonymous reads).
   **Never** paste the admin login token or password into this file.
4. Bump `cms.js?v=` on all 8 pages, commit, push, Pull in Plesk.
