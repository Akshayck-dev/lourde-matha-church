/* Page-specific navigation, archive filter and record details. */
(function () {
    'use strict';

    function configureSharedChrome() {
        var button = document.querySelector('header .home-header-mass');
        if (button && button.getAttribute('href') === '#mass-timings') {
            button.href = 'contact-us';
            button.textContent = 'Contact parish';
        }
        var massLink = document.querySelector('footer a[href="#mass-timings"]');
        if (massLink) massLink.href = 'about#worship-schedule';
        if (typeof window.LM_applySiteLang === 'function') window.LM_applySiteLang();
    }
    if (window.jQuery) window.jQuery(document).on('include-complete', configureSharedChrome);
    configureSharedChrome();

    var list = document.getElementById('admin-vicar-list');
    var input = document.getElementById('admin-vicar-search');
    var status = document.getElementById('admin-search-status');
    if (!list || !input || !status) return;
    var items = Array.from(list.querySelectorAll('.admin-archive-item'));
    function normalize(value) {
        return value.normalize('NFC').toLocaleLowerCase().replace(/\s+/g, ' ').trim();
    }
    function updateSearch() {
        var query = normalize(input.value);
        var count = 0;
        items.forEach(function (item) {
            var name = normalize(item.querySelector('.admin-archive-name').textContent);
            var date = normalize(item.querySelector('.admin-archive-date').textContent);
            var match = !query || name.includes(query) || date.includes(query);
            if (!match && /^\d{4}$/.test(query)) {
                var years = date.match(/\b\d{4}\b/g);
                if (years && years.length >= 2) {
                    var year = Number(query);
                    var first = Number(years[0]);
                    var last = Number(years[years.length - 1]);
                    match = year >= Math.min(first, last) && year <= Math.max(first, last);
                }
            }
            item.hidden = !match;
            if (match) count++;
        });
        status.hidden = !query;
        var ml = document.documentElement.lang === 'ml';
        status.textContent = count
            ? (ml ? count + ' രേഖകൾ കണ്ടെത്തി' : count + (count === 1 ? ' record found' : ' records found'))
            : (ml ? 'പൊരുത്തപ്പെടുന്ന രേഖകളില്ല.' : 'No matching records.');
    }
    input.addEventListener('input', updateSearch);
    new MutationObserver(updateSearch).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});

    // Retain the parish archive's photo popup, now accessible by keyboard as well as tap.
    var modalEl = document.getElementById('vicarModal');
    if (!modalEl || typeof bootstrap === 'undefined') return;
    var modal = new bootstrap.Modal(modalEl);
    var img = document.getElementById('vicarModalImg');
    var avatar = document.getElementById('vicarModalAvatar');
    var previous = null;
    var savedY = 0;
    img.addEventListener('error', function () {
        img.hidden = true;
        avatar.hidden = false;
    });
    list.addEventListener('click', function (event) {
        var record = event.target.closest('.admin-archive-record');
        if (!record) return;
        var photo = record.querySelector('.admin-archive-photo img');
        var name = record.querySelector('.admin-archive-name').textContent.trim();
        var date = record.querySelector('.admin-archive-date').textContent.trim();
        document.getElementById('vicarModalName').textContent = name;
        document.getElementById('vicarModalDates').textContent = date;
        if (photo && (!photo.complete || photo.naturalWidth > 0)) {
            img.src = photo.src;
            img.alt = name;
            img.hidden = false;
            avatar.hidden = true;
        } else {
            img.hidden = true;
            img.removeAttribute('src');
            avatar.hidden = false;
        }
        previous = record;
        savedY = window.scrollY;
        modal.show(record);
    });
    modalEl.addEventListener('shown.bs.modal', function () {
        if (window.scrollY !== savedY) window.scrollTo(0, savedY);
    });
    modalEl.addEventListener('hidden.bs.modal', function () {
        window.scrollTo(0, savedY);
        if (previous && !previous.closest('[hidden]')) previous.focus({preventScroll:true});
    });
}());
