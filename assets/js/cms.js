/**
 * Lourde Matha Church, Thalayanadu — CMS API integration for the public site.
 *
 * DORMANT BY DEFAULT. With `enabled: false` below this file does nothing at
 * all: no requests are made and every page renders exactly the hardcoded
 * content. This is deliberate: the backend now exposes anonymous public
 * reads at https://api.lourdemathathalayanad.in/PublicChurch (verified
 * 2026-12-15 — all GET endpoints, including GetGalleryImages, return 200
 * without a token, and uploaded files under /uploads/church/ load
 * publicly), but its database still holds dummy/test content (demo names,
 * test items, seed image files that 404). Enabling now would publish that
 * dummy content, so the switch waits for real content. A public web page
 * must never embed an admin credential — anyone could extract it and
 * write/delete via the API. No token is needed for PublicChurch reads.
 *
 * HOW TO ACTIVATE (once real content is in):
 *   1. Real content is entered in the admin panel (dummy/test records
 *      removed) and the uploaded image files exist on the server
 *      (e.g. /uploads/church/... returns 200).
 *   2. Below, set `enabled: true`. Leave `token` empty — PublicChurch
 *      reads are anonymous. NEVER paste the admin login token/password here.
 *   3. Bump the cms.js version (?v=) on all 8 pages and deploy (Plesk Pull).
 *
 * Behaviour when enabled: each section fetches its endpoint and re-renders
 * with the existing design. If a fetch fails, times out, or returns an
 * empty list, that section silently keeps the current hardcoded content.
 * This includes the gallery page (albums + their images). Image URLs are
 * the API host + the media filePath (e.g.
 * https://api.lourdemathathalayanad.in/uploads/church/...) — never under
 * the /PublicChurch/ prefix.
 */
(function () {
    'use strict';

    var CMS_CONFIG = {
        enabled: true, // enabled 2026-12-15 at the owner's request — admin content now drives the site
        apiBase: 'https://api.lourdemathathalayanad.in/PublicChurch',
        token: '',      // <-- leave empty: PublicChurch reads are anonymous. Never an admin token.
        timeoutMs: 6000
    };

    if (!CMS_CONFIG.enabled) return; // dormant: zero change to the live site

    // Image files live on the API host root (/uploads/church/...), NOT under
    // the /PublicChurch/ prefix — so derive the origin, not a path strip.
    var API_HOST = (function () {
        try { return new URL(CMS_CONFIG.apiBase).origin; }
        catch (e) { return CMS_CONFIG.apiBase.replace(/\/[^/]*\/?$/, ''); }
    })();
    var AVATAR_SVG = '<svg viewBox="0 0 80 80" fill="none"><circle cx="40" cy="40" r="37" fill="rgba(255,255,255,0.14)"/><circle cx="40" cy="29" r="11" fill="rgba(255,255,255,0.88)"/><path d="M17 63c2.5-13.5 11.5-21.5 23-21.5s20.5 8 23 21.5c-7.5 3.5-15 5-23 5s-15.5-1.5-23-5z" fill="rgba(255,255,255,0.88)"/></svg>';

    /* ---------- small helpers ---------- */

    function el(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text != null) node.textContent = text; // textContent only: API text is never injected as HTML
        return node;
    }

    function isPublished(item) { return item && item.isPublished !== false; }
    function isActive(item) { return item && item.isActive !== false; }

    function parseDate(value) {
        if (!value) return null;
        var d = new Date(value);
        return isNaN(d.getTime()) ? null : d;
    }

    function inWindow(item, startKey, endKey) {
        var now = Date.now();
        var start = parseDate(item[startKey]);
        var end = parseDate(item[endKey]);
        if (start && now < start.getTime()) return false;
        if (end && now > end.getTime()) return false;
        return true;
    }

    function byOrder(a, b) {
        var ao = (a.displayOrder == null ? 9999 : a.displayOrder);
        var bo = (b.displayOrder == null ? 9999 : b.displayOrder);
        return ao - bo;
    }

    function formatDate(value) {
        var d = parseDate(value);
        if (!d) return '';
        try {
            return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
        } catch (e) {
            return d.toDateString();
        }
    }

    function truncate(text, max) {
        text = (text || '').replace(/\s+/g, ' ').trim();
        if (text.length <= max) return text;
        return text.slice(0, max - 1).trim() + '…';
    }

    // Only allow http(s), mailto, tel and site-relative links from API data.
    function safeUrl(url, fallback) {
        if (!url || typeof url !== 'string') return fallback;
        var trimmed = url.trim();
        if (!trimmed) return fallback;
        if (/^(https?:|mailto:|tel:)/i.test(trimmed)) return trimmed;
        if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return fallback; // javascript:, data:, etc.
        return trimmed; // relative path / anchor
    }

    function apiGet(path) {
        var controller = ('AbortController' in window) ? new AbortController() : null;
        var timer = controller ? setTimeout(function () { controller.abort(); }, CMS_CONFIG.timeoutMs) : null;
        var headers = {};
        if (CMS_CONFIG.token) headers['Authorization'] = CMS_CONFIG.token; // API expects the raw token, no "Bearer" prefix
        var options = { headers: headers };
        if (controller) options.signal = controller.signal;
        return fetch(CMS_CONFIG.apiBase + path, options)
            .then(function (response) {
                if (timer) clearTimeout(timer);
                if (!response.ok) throw new Error('HTTP ' + response.status);
                return response.json();
            })
            .then(function (data) { return Array.isArray(data) ? data : null; })
            .catch(function () {
                if (timer) clearTimeout(timer);
                return null; // null = failure -> caller keeps hardcoded content
            });
    }

    // Resolve an image URL from the nested image object, else via the media list.
    function imageUrl(item, nestedKey, idKey, mediaById) {
        var nested = item ? item[nestedKey] : null;
        var filePath = (nested && nested.filePath) ? nested.filePath : null;
        if (!filePath && item && item[idKey] != null && mediaById[item[idKey]]) {
            filePath = mediaById[item[idKey]].filePath;
        }
        if (!filePath) return null;
        if (/^https?:\/\//i.test(filePath)) return filePath;
        return API_HOST + (filePath.charAt(0) === '/' ? filePath : '/' + filePath);
    }

    function afterRender() {
        // Let the EN/ML toggle translate any generated labels it knows;
        // API-entered text is not in the dictionary and stays as entered.
        if (typeof window.LM_applySiteLang === 'function') {
            try { window.LM_applySiteLang(); } catch (e) { /* never break the page */ }
        }
        if (typeof AOS !== 'undefined' && AOS.refresh) {
            try { AOS.refresh(); } catch (e) { /* ignore */ }
        }
    }

    /* ---------- section renderers (each no-ops on failure/empty) ---------- */

    function renderTicker(notifications) {
        var track = document.querySelector('.notice-ticker-scroll');
        if (!track || !notifications) return;
        var items = notifications
            .filter(isPublished)
            .filter(function (n) { return inWindow(n, 'startDate', 'expiryDate'); })
            .sort(function (a, b) {
                if (!!b.isImportant !== !!a.isImportant) return b.isImportant ? 1 : -1;
                var order = byOrder(a, b);
                if (order !== 0) return order;
                return (parseDate(b.startDate) || 0) - (parseDate(a.startDate) || 0);
            })
            .slice(0, 8);
        if (!items.length) return;

        var frag = document.createDocumentFragment();
        // The CSS loop translates -50%, so the set must repeat an even number
        // of times (and be wide enough): 3 items -> x2 (as hardcoded today).
        var repeats = 2 * Math.max(1, Math.ceil(3 / items.length));
        for (var r = 0; r < repeats; r++) {
            items.forEach(function (n) {
                var text = (n.title || '').trim();
                var message = (n.message || '').trim();
                if (message && message !== text) text = text ? text + ' — ' + message : message;
                var link = el('a', null, truncate(text, 160));
                link.href = safeUrl(n.redirectUrl, 'news#notices');
                var sep = el('span', 'nt-sep', '✦');
                sep.setAttribute('aria-hidden', 'true');
                frag.appendChild(link);
                frag.appendChild(sep);
            });
        }
        track.textContent = '';
        track.appendChild(frag);
        // Restart the scroll animation so the loop begins cleanly.
        track.style.animation = 'none';
        void track.offsetWidth;
        track.style.animation = '';
    }

    function sortedNews(news) {
        return (news || []).filter(isPublished).sort(function (a, b) {
            var order = byOrder(a, b);
            if (order !== 0) return order;
            return (parseDate(b.publishedDate) || 0) - (parseDate(a.publishedDate) || 0);
        });
    }

    function upcomingEvents(events) {
        var today = new Date(); today.setHours(0, 0, 0, 0);
        return (events || []).filter(isPublished).filter(function (e) {
            var end = parseDate(e.endDate) || parseDate(e.startDate);
            return end && end.getTime() >= today.getTime();
        }).sort(function (a, b) {
            return (parseDate(a.startDate) || 0) - (parseDate(b.startDate) || 0);
        });
    }

    function newsItem(n, mediaById) {
        return {
            badge: n.isFeatured ? 'Featured' : 'News',
            title: n.title || '',
            desc: n.shortDescription || n.description || '',
            dateLine: formatDate(n.publishedDate),
            img: imageUrl(n, 'featuredImage', 'featuredImageId', mediaById),
            alt: n.title || 'Parish news'
        };
    }

    function eventItem(e, mediaById) {
        var dateLine = formatDate(e.startDate);
        if (e.venue) dateLine = dateLine ? dateLine + ' · ' + e.venue : e.venue;
        return {
            badge: 'Event',
            title: e.title || '',
            desc: e.description || '',
            dateLine: dateLine,
            img: imageUrl(e, 'eventImage', 'eventImageId', mediaById),
            alt: e.title || 'Parish event'
        };
    }

    // Homepage "News & Events": featured card + notice rows (Figma layout).
    function renderHomeCarousel(news, events, mediaById) {
        var carousel = document.getElementById('newsCarousel');
        if (!carousel) return;
        var inner = carousel.querySelector('.carousel-inner');
        if (!inner) return;
        var featuredFirst = sortedNews(news).sort(function (a, b) {
            if (!!b.isFeatured !== !!a.isFeatured) return b.isFeatured ? 1 : -1;
            return 0;
        });
        var items = featuredFirst.slice(0, 4).map(function (n) { return newsItem(n, mediaById); })
            .concat(upcomingEvents(events).slice(0, 3).map(function (e) { return eventItem(e, mediaById); }))
            .filter(function (item) { return item.title; })
            .slice(0, 4);
        if (!items.length) return;
        var grid = el('div', 'fx-news-grid');
        var first = items[0];
        var feat = el('article', 'fx-feat-card');
        if (first.img) {
            var fimg = el('img'); fimg.alt = first.alt; fimg.loading = 'lazy';
            fimg.onerror = function () { fimg.remove(); };
            fimg.src = first.img; feat.appendChild(fimg);
        }
        var fbody = el('div', 'fx-feat-body');
        var eyebrow = el('div', 'fx-eyebrow', first.badge + (first.dateLine ? ' · ' + first.dateLine : ''));
        eyebrow.style.marginBottom = '0';
        fbody.appendChild(eyebrow);
        fbody.appendChild(el('h3', null, first.title));
        if (first.desc) fbody.appendChild(el('p', null, truncate(first.desc, 220)));
        var read = el('a', 'fx-readmore', 'Read more'); read.href = 'news';
        fbody.appendChild(read);
        feat.appendChild(fbody);
        grid.appendChild(feat);
        var rows = el('div', 'fx-notice-rows');
        items.slice(1).forEach(function (item) {
            var row = el('a', 'fx-notice-row'); row.href = 'news';
            if (item.img) {
                var rimg = el('img'); rimg.alt = ''; rimg.loading = 'lazy';
                rimg.onerror = function () { rimg.remove(); };
                rimg.src = item.img; row.appendChild(rimg);
            }
            var span = el('span');
            span.appendChild(el('span', 'k', item.badge + (item.dateLine ? ' · ' + item.dateLine : '')));
            span.appendChild(el('br'));
            span.appendChild(el('span', 't', item.title));
            if (item.desc) {
                span.appendChild(el('br'));
                span.appendChild(el('span', 'd', truncate(item.desc, 90)));
            }
            row.appendChild(span);
            rows.appendChild(row);
        });
        grid.appendChild(rows);
        inner.textContent = '';
        inner.appendChild(grid);
    }

    // News page grid (news cards, then upcoming event cards).
    function renderNewsGrid(news, events, mediaById) {
        var firstCard = document.querySelector('.news-card');
        if (!firstCard) return;
        var row = firstCard.closest('.row');
        if (!row) return;

        var items = sortedNews(news).slice(0, 12).map(function (n) { return newsItem(n, mediaById); })
            .concat(upcomingEvents(events).slice(0, 6).map(function (e) { return eventItem(e, mediaById); }))
            .filter(function (item) { return item.title; });
        if (!items.length) return;

        var frag = document.createDocumentFragment();
        items.forEach(function (item) {
            var col = el('div', 'col-lg-4 col-md-6');
            var card = el('div', 'card news-card border-0 shadow-sm h-100');
            if (item.img) {
                var img = el('img', 'card-img-top');
                img.alt = item.alt;
                img.loading = 'lazy';
                img.onerror = function () { img.remove(); }; // no broken-image icon
                img.src = item.img;
                card.appendChild(img);
            }
            var body = el('div', 'card-body');
            body.appendChild(el('span', 'badge bg-gold text-dark mb-2', item.badge));
            body.appendChild(el('h5', 'card-title text-navy', item.title));
            if (item.dateLine) body.appendChild(el('p', 'card-text text-muted small mb-1', item.dateLine));
            body.appendChild(el('p', 'card-text text-muted small', truncate(item.desc, 220)));
            card.appendChild(body);
            col.appendChild(card);
            frag.appendChild(col);
        });
        row.textContent = '';
        row.appendChild(frag);
    }

    function adminCard(member, mediaById, extraClass, showDesc) {
        var card = el('div', 'vicar-card' + (extraClass ? ' ' + extraClass : ''));
        var avatar = el('span', 'vicar-card-avatar');
        avatar.setAttribute('aria-hidden', 'true');
        avatar.innerHTML = AVATAR_SVG; // constant markup, no API data
        card.appendChild(avatar);

        var photo = imageUrl(member, 'photo', 'photoId', mediaById);
        if (photo) {
            var img = el('img', 'vicar-card-img');
            img.alt = member.memberName || 'Parish administration';
            img.loading = 'lazy';
            img.onerror = function () { img.remove(); }; // avatar stays visible
            img.onload = function () { avatar.classList.add('d-none'); };
            img.src = photo;
            card.appendChild(img);
        }

        var body = el('div', 'vicar-card-body');
        var role = member.displayTitle || member.designation || '';
        if (role) body.appendChild(el('span', 'vicar-card-role', role));
        body.appendChild(el('h5', 'vicar-card-name', member.memberName || role));
        if (showDesc && member.description) {
            body.appendChild(el('p', 'vicar-card-dates', truncate(member.description, 90)));
        }
        card.appendChild(body);
        return card;
    }

    function sortedMembers(admin) {
        return (admin || [])
            .filter(isActive)
            .filter(function (m) { return inWindow(m, 'startDate', 'endDate'); })
            .filter(function (m) { return (m.memberName || '').trim() || (m.displayTitle || m.designation || '').trim(); })
            .sort(byOrder);
    }

    // Homepage Parish Administration cards (Figma layout; CMS names fill in).
    function renderAdminSlider(admin, mediaById) {
        var slider = document.querySelector('.admin-slider');
        if (!slider) return;
        var wrapper = slider.querySelector('.swiper-wrapper');
        if (!wrapper) return;
        var members = sortedMembers(admin);
        if (!members.length) return;
        wrapper.textContent = '';
        members.slice(0, 5).forEach(function (member, i) {
            var card = el('div', 'swiper-slide fx-member-card' + (i === 0 ? ' wide' : ''));
            var role = member.displayTitle || member.designation || '';
            if (role) card.appendChild(el('div', 'role', role));
            card.appendChild(el('div', 'name', member.memberName || role));
            wrapper.appendChild(card);
        });
    }

    // Administration page Parish Administration (Figma layout: featured
    // vicar card + member rows; hierarchy/bishops/vicars never touched).
    function renderAdminGrid(admin, mediaById) {
        var section = document.getElementById('parish-admin');
        if (!section) return;
        var row = section.querySelector('.row');
        if (!row) return;
        var members = sortedMembers(admin);
        if (!members.length) return;
        row.textContent = '';
        members.forEach(function (member, i) {
            var role = member.displayTitle || member.designation || '';
            var photo = imageUrl(member, 'photo', 'photoId', mediaById);
            var col = el('div');
            if (i === 0) {
                var feat = el('div', 'fx-admin-feature');
                if (photo) {
                    var fimg = el('img'); fimg.alt = member.memberName || 'Parish Vicar';
                    fimg.loading = 'lazy'; fimg.onerror = function () { fimg.remove(); };
                    fimg.src = photo; feat.appendChild(fimg);
                }
                var fbody = el('div', 'body');
                if (role) fbody.appendChild(el('div', 'role', role));
                fbody.appendChild(el('div', 'name', member.memberName || role));
                if (member.description) fbody.appendChild(el('div', 'ml', truncate(member.description, 90)));
                feat.appendChild(fbody);
                col.appendChild(feat);
            } else {
                var prow = el('div', 'fx-person-row');
                if (photo) {
                    var pimg = el('img'); pimg.alt = member.memberName || ''; pimg.loading = 'lazy';
                    pimg.onerror = function () { pimg.remove(); };
                    pimg.src = photo; prow.appendChild(pimg);
                } else {
                    var av = el('span', 'avatar');
                    av.innerHTML = '<i class="fas fa-user"></i>';
                    prow.appendChild(av);
                }
                var txt = el('div');
                if (role) txt.appendChild(el('div', 'role', role));
                txt.appendChild(el('div', 'name', member.memberName || role));
                prow.appendChild(txt);
                col.appendChild(prow);
            }
            row.appendChild(col);
        });
    }

    // Homepage hero sliders rendered as Figma hero panels. Only replaced
    // when the API returns active sliders; the mockup hero otherwise stays.
    function renderHero(sliders, mediaById) {
        var slider = document.querySelector('.hero-slider');
        if (!slider) return;
        var wrapper = slider.querySelector('.swiper-wrapper');
        if (!wrapper) return;
        var items = (sliders || [])
            .filter(isActive)
            .filter(function (s) { return inWindow(s, 'startDate', 'endDate'); })
            .filter(function (s) { return (s.title || '').trim() || (s.subTitle || '').trim(); })
            .sort(byOrder)
            .slice(0, 6);
        if (!items.length) return;
        if (slider.swiper && slider.swiper.destroy) {
            try { slider.swiper.destroy(true, true); } catch (e) { /* ignore */ }
        }
        wrapper.textContent = '';
        items.forEach(function (item) {
            var slide = el('div', 'swiper-slide');
            var panel = el('div', 'fx-hero-panel');
            panel.style.borderRadius = '0';
            var imgUrl = imageUrl(item, 'image', 'imageId', mediaById);
            if (imgUrl) {
                var img = el('img', 'fx-hero-img');
                img.alt = item.title || 'Lourde Matha Church, Thalayanadu';
                img.onerror = function () { img.remove(); };
                img.src = imgUrl;
                panel.appendChild(img);
            }
            var copy = el('div', 'fx-hero-copy');
            copy.appendChild(el('div', 'fx-eyebrow light', 'Lourde Matha Church, Thalayanadu'));
            copy.appendChild(el('h1', null, item.title || item.subTitle));
            var sub = item.title ? (item.subTitle || item.description) : item.description;
            if (sub) copy.appendChild(el('p', null, truncate(sub, 180)));
            var actions = el('div', 'fx-hero-actions');
            var buttonUrl = safeUrl(item.buttonUrl, '');
            if (item.buttonText && buttonUrl) {
                var btn = el('a', 'fx-btn tan', item.buttonText);
                btn.href = buttonUrl;
                actions.appendChild(btn);
            } else {
                var mass = el('a', 'fx-btn tan', 'Holy Mass timings');
                mass.href = 'services#schedule';
                actions.appendChild(mass);
                var disc = el('a', 'fx-btn ghost', 'Discover our parish');
                disc.href = 'about';
                actions.appendChild(disc);
            }
            copy.appendChild(actions);
            panel.appendChild(copy);
            var badge = el('div', 'fx-hero-badge');
            badge.appendChild(el('div', 'big', 'Since 1935'));
            badge.appendChild(el('div', 'small', '90+ years of faith'));
            panel.appendChild(badge);
            slide.appendChild(panel);
            wrapper.appendChild(slide);
        });
        if (typeof Swiper !== 'undefined' && items.length > 1) {
            new Swiper('.hero-slider', {
                speed: 800, loop: true,
                autoplay: { delay: 5000, disableOnInteraction: false },
                effect: 'fade', fadeEffect: { crossFade: true },
                pagination: { el: '.swiper-pagination', clickable: true }
            });
        }
    }

    // Gallery page grid (albums flattened in order, existing Fancybox
    // lightbox via data-fancybox delegation). The videos section is never
    // touched. Images that 404 remove their own tile; if every image
    // fails, the hardcoded grid is restored.
    function renderGallery(albumsWithImages, mediaById) {
        var section = document.getElementById('gallery-start');
        if (!section) return;
        var row = section.querySelector('.row');
        if (!row) return;

        var items = [];
        (albumsWithImages || []).forEach(function (entry) {
            var album = entry.album || {};
            (entry.images || [])
                .filter(isActive)
                .sort(byOrder)
                .forEach(function (image) {
                    var url = imageUrl(image, 'media', 'mediaId', mediaById);
                    if (!url) return;
                    var mediaRec = image.media || mediaById[image.mediaId] || {};
                    var caption = (image.title || '').trim()
                        || (mediaRec.altText ? mediaRec.altText.trim() : '')
                        || (album.albumName || '').trim()
                        || 'Parish gallery';
                    items.push({ url: url, caption: caption });
                });
        });
        items = items.slice(0, 60);
        if (!items.length) return;

        var fallbackHtml = row.innerHTML;
        var frag = document.createDocumentFragment();
        items.forEach(function (item, index) {
            var col = el('div', index === 0 ? 'fx-wide' : (index < 3 ? 'fx-half' : ''));
            col.setAttribute('data-category', 'all');
            col.setAttribute('data-aos-delay', String((index % 3) * 100));
            var tile = el('div', 'gallery-item');
            var link = el('a');
            link.href = item.url;
            link.setAttribute('data-fancybox', 'gallery');
            link.setAttribute('data-title', item.caption);
            var img = el('img');
            img.alt = item.caption;
            img.loading = 'lazy';
            img.width = 600;
            img.height = 450;
            img.onerror = function () {
                col.remove(); // no broken-image tile
                if (!row.querySelector('.gallery-item')) {
                    row.innerHTML = fallbackHtml; // all failed: hardcoded grid back
                }
            };
            img.src = item.url;
            link.appendChild(img);
            tile.appendChild(link);
            col.appendChild(tile);
            frag.appendChild(col);
        });
        row.textContent = '';
        row.appendChild(frag);
    }

    /* ---------- boot ---------- */

    function start() {
        var hasTicker = !!document.querySelector('.notice-ticker-scroll');
        var hasHero = !!document.querySelector('.hero-slider');
        var hasCarousel = !!document.getElementById('newsCarousel');
        var hasNewsGrid = !!document.querySelector('.news-card');
        var hasAdminSlider = !!document.querySelector('.admin-slider');
        var hasAdminGrid = !!document.getElementById('parish-admin');
        var hasGallery = !!document.querySelector('#gallery-start .row');
        if (!hasTicker && !hasHero && !hasCarousel && !hasNewsGrid && !hasAdminSlider && !hasAdminGrid && !hasGallery) return;

        var needNewsEvents = hasCarousel || hasNewsGrid;
        var needAdmin = hasAdminSlider || hasAdminGrid;
        var needMedia = hasHero || needNewsEvents || needAdmin || hasGallery;

        Promise.all([
            hasTicker ? apiGet('/GetNotifications') : null,
            needNewsEvents ? apiGet('/GetNews') : null,
            needNewsEvents ? apiGet('/GetEvents') : null,
            hasHero ? apiGet('/GetSliders') : null,
            needAdmin ? apiGet('/GetParishAdministration') : null,
            needMedia ? apiGet('/GetMediaAssets') : null,
            hasGallery ? apiGet('/GetGalleryAlbums') : null
        ]).then(function (results) {
            var mediaById = {};
            (results[5] || []).forEach(function (m) {
                if (m && m.mediaId != null) mediaById[m.mediaId] = m;
            });
            try { renderTicker(results[0]); } catch (e) { /* keep hardcoded */ }
            try { renderHomeCarousel(results[1], results[2], mediaById); } catch (e) { /* keep hardcoded */ }
            try { renderNewsGrid(results[1], results[2], mediaById); } catch (e) { /* keep hardcoded */ }
            // Figma hero is static ("Where faith finds a home.") — CMS
            // sliders must not replace it with the old slide titles.
            try { renderAdminSlider(results[4], mediaById); } catch (e) { /* keep hardcoded */ }
            try { renderAdminGrid(results[4], mediaById); } catch (e) { /* keep hardcoded */ }

            var albums = (results[6] || [])
                .filter(isPublished)
                .filter(function (a) { return a && a.albumId != null; })
                .sort(byOrder)
                .slice(0, 12);
            if (!hasGallery || !albums.length) {
                afterRender();
                return null;
            }
            return Promise.all(albums.map(function (album) {
                return apiGet('/GetGalleryImages/' + encodeURIComponent(album.albumId))
                    .then(function (images) { return { album: album, images: images || [] }; });
            })).then(function (albumsWithImages) {
                try { renderGallery(albumsWithImages, mediaById); } catch (e) { /* keep hardcoded */ }
                afterRender();
            });
        }).catch(function () { /* fetch layer already swallows errors; belt and braces */ });
    }

    // Wait until app.js has loaded the header/footer fragments and initialised
    // the sliders, so replacing slides never races its Swiper setup. Fallback
    // timer covers pages where the event never fires.
    var started = false;
    function startOnce() {
        if (started) return;
        started = true;
        start();
    }
    if (window.jQuery) {
        window.jQuery(document).on('include-complete', startOnce);
    }
    setTimeout(startOnce, 4000);
})();
