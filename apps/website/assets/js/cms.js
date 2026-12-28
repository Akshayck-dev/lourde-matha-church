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
                link.href = safeUrl(n.redirectUrl, 'news#notice-board');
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

    function renderNoticeBoard(notifications) {
        var list = document.getElementById('noticeBoardList');
        if (!list || !notifications) return; // failure: keep empty state
        var items = notifications
            .filter(isPublished)
            .filter(function (n) { return inWindow(n, 'startDate', 'expiryDate'); })
            .sort(function (a, b) {
                if (!!b.isImportant !== !!a.isImportant) return b.isImportant ? 1 : -1;
                var order = byOrder(a, b);
                if (order !== 0) return order;
                return (parseDate(b.startDate) || 0) - (parseDate(a.startDate) || 0);
            })
            .slice(0, 9);
        if (!items.length) return; // empty state stays, like the reference
        var frag = document.createDocumentFragment();
        items.forEach(function (n) {
            var card = el('article', 'notice-card');
            var meta = el('div', 'notice-card-meta');
            var dateText = formatDate(n.startDate);
            if (dateText) meta.appendChild(el('span', 'notice-card-date', dateText));
            if (n.isImportant) meta.appendChild(el('span', 'notice-card-badge', 'Important'));
            if (meta.childNodes.length) card.appendChild(meta);
            if ((n.title || '').trim()) card.appendChild(el('h3', null, n.title.trim()));
            if ((n.message || '').trim()) card.appendChild(el('p', null, n.message.trim()));
            frag.appendChild(card);
        });
        list.textContent = '';
        list.appendChild(frag);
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

    // Homepage "News & Events" Bootstrap carousel.
    function renderHomeCarousel(news, events, mediaById) {
        var carousel = document.getElementById('newsCarousel');
        if (!carousel) return;
        var inner = carousel.querySelector('.carousel-inner');
        if (!inner) return;

        var featuredFirst = sortedNews(news).sort(function (a, b) {
            if (!!b.isFeatured !== !!a.isFeatured) return b.isFeatured ? 1 : -1;
            return 0;
        });
        var items = upcomingEvents(events).slice(0, 3).map(function (e) { return eventItem(e, mediaById); })
            .concat(featuredFirst.slice(0, 3).map(function (n) { return newsItem(n, mediaById); }))
            .filter(function (item) { return item.title; })
            .slice(0, 6);
        if (!items.length) return;

        var frag = document.createDocumentFragment();
        items.forEach(function (item, index) {
            var slide = el('div', 'carousel-item' + (index === 0 ? ' active' : ''));
            var card = el('div', 'ne-card');
            var imgWrap = el('div', 'ne-img-wrap');
            if (item.img) {
                var img = el('img');
                img.alt = item.alt;
                img.loading = 'lazy';
                img.onerror = function () {
                    img.remove();
                    imgWrap.style.background = 'linear-gradient(160deg, #8a3444 0%, #4a1420 100%)';
                };
                img.src = item.img;
                imgWrap.appendChild(img);
            } else {
                imgWrap.style.background = 'linear-gradient(160deg, #8a3444 0%, #4a1420 100%)';
            }
            var body = el('div', 'ne-body');
            body.appendChild(el('span', 'ne-badge', item.badge));
            body.appendChild(el('h3', 'ne-card-title', item.title));
            if (item.dateLine) body.appendChild(el('span', 'd-block text-muted small mb-2', item.dateLine));
            body.appendChild(el('p', 'ne-desc', truncate(item.desc, 220)));
            var cta = el('a', 'btn ne-cta', 'Read More');
            cta.href = 'news';
            body.appendChild(cta);
            card.appendChild(imgWrap);
            card.appendChild(body);
            slide.appendChild(card);
            frag.appendChild(slide);
        });
        inner.textContent = '';
        inner.appendChild(frag);

        var dots = document.querySelector('.ne-dots');
        if (dots) {
            dots.textContent = '';
            items.forEach(function (_, index) {
                var dot = el('button', index === 0 ? 'active' : '');
                dot.type = 'button';
                dot.setAttribute('data-bs-target', '#newsCarousel');
                dot.setAttribute('data-bs-slide-to', String(index));
                dot.setAttribute('aria-label', 'News ' + (index + 1));
                if (index === 0) dot.setAttribute('aria-current', 'true');
                dots.appendChild(dot);
            });
        }

        if (window.bootstrap && bootstrap.Carousel) {
            var existing = bootstrap.Carousel.getInstance(carousel);
            if (existing) existing.dispose();
            new bootstrap.Carousel(carousel, { interval: 6000, ride: 'carousel' });
        }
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

    // Parish Administration: CMS names/roles are entered in Malayalam.
    // Render the English name/role as the canonical text; i18n-ml.js maps
    // these English strings back to the exact CMS Malayalam, so the EN/ML
    // toggle switches names without a reload. Unknown members (new CMS
    // entries) keep their CMS text as entered.
    var ADMIN_NAME_EN = {
        'റവ. ഫാ. അലക്സ് താണിക്കുന്നേൽ': 'Rev. Fr. Alex Thannikunnel',
        'സതീഷ് മാത്യു കൊല്ലപ്പള്ളിയിൽ': 'Satheesh Mathew Kollappalliyil',
        'സെബാസ്റ്റ്യൻ V D വലിയകുന്നത്ത്': 'Sebastian V D Valiyakunnathu',
        'സിജു ആനിത്തോട്ടത്തിൽ': 'Siju Anithottathil',
        'ജോയി സ്കറിയ (ജോയി) തോലാംപാറയിൽ': 'Joy Scaria Tholamparayil',
        'ജോയി സ്കറിയ തോലാംപാറയിൽ': 'Joy Scaria Tholamparayil'
    };
    var ADMIN_ROLE_EN = {
        'വികാരി': 'Vicar',
        'കൈക്കാരൻ': 'Kaikkaran',
        'കൈക്കാരന്മാർ': 'Kaikkaran',
        'കപ്പിയാർ': 'Kappiyar',
        'ദേവാലയ ശുശ്രൂഷി': 'Kappiyar'
    };

    function adminCard(member, mediaById, extraClass, showDesc) {
        var card = el('div', 'vicar-card' + (extraClass ? ' ' + extraClass : ''));
        var avatar = el('span', 'vicar-card-avatar');
        avatar.setAttribute('aria-hidden', 'true');
        avatar.innerHTML = AVATAR_SVG; // constant markup, no API data
        card.appendChild(avatar);

        var photo = imageUrl(member, 'photo', 'photoId', mediaById);
        if (photo) {
            var img = el('img', 'vicar-card-img');
            img.alt = ADMIN_NAME_EN[(member.memberName || '').trim()] || member.memberName || 'Parish administration';
            img.loading = 'lazy';
            img.onerror = function () { img.remove(); }; // avatar stays visible
            img.onload = function () { avatar.classList.add('d-none'); };
            img.src = photo;
            card.appendChild(img);
        }

        var body = el('div', 'vicar-card-body');
        var cmsRole = (member.displayTitle || '').trim();
        var role = ADMIN_ROLE_EN[cmsRole] || member.designation || cmsRole;
        if (role === 'Kaikkarans') role = 'Kaikkaran';
        if (role) body.appendChild(el('span', 'vicar-card-role', role));
        var name = ADMIN_NAME_EN[(member.memberName || '').trim()] || member.memberName || role;
        body.appendChild(el('h5', 'vicar-card-name', name));
        if (showDesc && member.description) {
            body.appendChild(el('p', 'vicar-card-dates', truncate(member.description, 90)));
        }
        var phone = member.phone || member.mobile || member.phoneNumber || member.mobileNumber || member.contactNumber || '+91 4862 258 257';
        var phoneLink = el('a', 'vicar-card-phone');
        var digits = String(phone).replace(/\D/g, '');
        if (digits.length === 11 && digits.charAt(0) === '0') digits = digits.slice(1);
        if (digits.length === 10) digits = '91' + digits;
        phoneLink.href = 'tel:+' + digits;
        phoneLink.innerHTML = '<i class="fas fa-phone-alt" aria-hidden="true"></i> ';
        phoneLink.appendChild(document.createTextNode(phone));
        body.appendChild(phoneLink);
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

    // Homepage Parish Administration auto slider.
    function renderAdminSlider(admin, mediaById) {
        var slider = document.querySelector('.admin-slider');
        if (!slider) return;
        var wrapper = slider.querySelector('.swiper-wrapper');
        if (!wrapper) return;
        var members = sortedMembers(admin);
        if (!members.length) return;

        if (slider.swiper && slider.swiper.destroy) {
            try { slider.swiper.destroy(true, true); } catch (e) { /* ignore */ }
        }
        wrapper.textContent = '';
        members.forEach(function (member) {
            var slide = el('div', 'swiper-slide');
            slide.appendChild(adminCard(member, mediaById, 'admin-card', false));
            wrapper.appendChild(slide);
        });
        if (typeof Swiper !== 'undefined') {
            new Swiper('.admin-slider', {
                speed: 700,
                loop: members.length >= 5,
                centerInsufficientSlides: true,
                autoplay: members.length > 1 ? {
                    delay: 3000,
                    disableOnInteraction: false,
                    pauseOnMouseEnter: true
                } : false,
                slidesPerView: 2,
                spaceBetween: 12,
                pagination: { el: '.admin-pagination', clickable: true },
                breakpoints: {
                    768: { slidesPerView: 3, spaceBetween: 18 },
                    992: { slidesPerView: 4, spaceBetween: 18 }
                }
            });
        }
    }

    // Administration page Parish Administration grid (hierarchy / former
    // bishops / former vicars sections are never touched).
    function renderAdminGrid(admin, mediaById) {
        var section = document.getElementById('parish-admin');
        if (!section) return;
        var row = section.querySelector('.row');
        if (!row) return;
        var members = sortedMembers(admin);
        if (!members.length) return;

        row.textContent = '';
        members.forEach(function (member) {
            var col = el('div', 'col-6 col-md-4 col-lg-3');
            col.appendChild(adminCard(member, mediaById, '', true));
            row.appendChild(col);
        });
        // The "names will be updated here" note is stale once CMS data shows.
        var note = section.querySelector('p.text-center.text-muted.small.mt-4');
        if (note) note.style.display = 'none';
    }

    // Homepage hero sliders. Only replaced when the API returns active
    // sliders; the hardcoded 4 slides otherwise stay exactly as they are.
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
            var slide = el('div', 'swiper-slide hero-slide');
            var imgUrl = imageUrl(item, 'image', 'imageId', mediaById);
            if (imgUrl) {
                var picture = el('picture');
                var img = el('img');
                img.alt = item.title || 'Lourde Matha Church, Thalayanadu';
                img.onerror = function () { picture.remove(); }; // navy slide background remains
                img.src = imgUrl;
                picture.appendChild(img);
                slide.appendChild(picture);
            }
            var overlay = el('div', 'hero-overlay');
            var content = el('div', 'container hero-content');
            content.appendChild(el('h1', null, item.title || item.subTitle));
            var sub = item.title ? (item.subTitle || item.description) : item.description;
            if (sub) content.appendChild(el('p', null, truncate(sub, 180)));
            var buttonUrl = safeUrl(item.buttonUrl, '');
            if (item.buttonText && buttonUrl) {
                var buttons = el('div', 'hero-buttons');
                var btn = el('a', 'btn btn-outline', item.buttonText);
                btn.href = buttonUrl;
                buttons.appendChild(btn);
                content.appendChild(buttons);
            }
            overlay.appendChild(content);
            slide.appendChild(overlay);
            wrapper.appendChild(slide);
        });
        if (typeof Swiper !== 'undefined') {
            new Swiper('.hero-slider', {
                speed: 800,
                loop: items.length > 1,
                autoplay: items.length > 1 ? { delay: 5000, disableOnInteraction: false } : false,
                effect: 'fade',
                fadeEffect: { crossFade: false },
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
            var col = el('div', 'col-lg-4 col-md-6 col-12');
            col.setAttribute('data-aos', 'zoom-in');
            col.setAttribute('data-aos-delay', String((index % 3) * 100));
            var tile = el('div', 'gallery-item shadow-sm h-100');
            var link = el('a');
            link.href = item.url;
            link.setAttribute('data-fancybox', 'gallery');
            link.setAttribute('data-title', item.caption);
            var img = el('img', 'img-fluid w-100 h-100 object-fit-cover');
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
        var hasNoticeBoard = !!document.getElementById('noticeBoardList');
        var hasHero = !!document.querySelector('.hero-slider');
        var hasCarousel = !!document.getElementById('newsCarousel');
        var hasNewsGrid = !!document.querySelector('.news-card');
        var hasAdminSlider = !!document.querySelector('.admin-slider');
        var hasAdminGrid = !!document.getElementById('parish-admin');
        var hasGallery = !!document.querySelector('#gallery-start .row');
        if (!hasTicker && !hasNoticeBoard && !hasHero && !hasCarousel && !hasNewsGrid && !hasAdminSlider && !hasAdminGrid && !hasGallery) return;

        var needNewsEvents = hasCarousel || hasNewsGrid;
        var needAdmin = hasAdminSlider || hasAdminGrid;
        var needMedia = hasHero || needNewsEvents || needAdmin || hasGallery;

        Promise.all([
            (hasTicker || hasNoticeBoard) ? apiGet('/GetNotifications') : null,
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
            try { renderNoticeBoard(results[0]); } catch (e) { /* keep empty state */ }
            try { renderHomeCarousel(results[1], results[2], mediaById); } catch (e) { /* keep hardcoded */ }
            try { renderNewsGrid(results[1], results[2], mediaById); } catch (e) { /* keep hardcoded */ }
            try { renderHero(results[3], mediaById); } catch (e) { /* keep hardcoded */ }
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
