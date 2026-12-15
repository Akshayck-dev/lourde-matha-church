# Lourde Matha Church, Thalayanadu — website

Static HTML/CSS/JS site (8 pages + header/footer/modals fragments).
Live domain: https://lourdemathathalayanad.in (Plesk — deploy = commit to
`main`, then Pull in Plesk Git). Cache-busting: bump `main.css?v=` /
`app.js?v=` / `cms.js?v=` on all 8 pages whenever those files change;
bump the fragment `?v=` in `app.js` when header/footer/modals change.

## CMS integration (`assets/js/cms.js`) — DORMANT

The site can render content from the CMS public API
(`https://api.lourdemathathalayanad.in/PublicChurch`) so admin-panel
changes appear publicly: notification ticker, homepage News & Events
carousel, news page cards, homepage hero sliders, Parish Administration
(homepage slider + administration page grid), and the gallery page
(albums + images, existing Fancybox lightbox). Image URLs are the API
host + media `filePath` (`https://api.lourdemathathalayanad.in/uploads/...`),
never under the `/PublicChurch/` prefix.

Public reads are open (verified 2026-12-15): every `PublicChurch` GET
endpoint returns 200 without a token, including `GetGalleryImages`
(the old 500 is fixed there), and uploaded files under
`/uploads/church/` load publicly. No token is needed, and a public page
must never embed an admin credential.

It still ships **disabled** (`enabled: false` in `cms.js`) because the
database holds dummy/test content (demo names, test items, seed image
files that 404) — enabling now would publish that.

While disabled, no requests are made and the site renders exactly the
hardcoded content. When enabled, any failed/empty fetch silently falls
back to the hardcoded content per section (gallery included; images
that 404 drop their tile, and if all fail the hardcoded grid returns).

### To activate (real content first)

1. Real content is entered in the admin panel, dummy/test records are
   removed, and image files exist on the server (image URLs return 200).
2. In `assets/js/cms.js` set `enabled: true`. Leave `token` empty —
   `PublicChurch` reads are anonymous. **Never** paste the admin login
   token or password into this file.
3. Bump `cms.js?v=` on all 8 pages, commit, push, Pull in Plesk.
