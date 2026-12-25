/* Premium reveal animations — vanilla IntersectionObserver.
   Motion-like staggered fade-up; respects prefers-reduced-motion.
   Does not touch CMS hooks, i18n, nav or forms. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var selectors = [
    'section .container > .row > [class*="col-"]',
    '.feature-card', '.org-card', '.course-card-v3', '.ne-card',
    '.news-card', '.gallery-item', '.offering-row', '.stat-item'
  ].join(',');
  function init() {
    var els = Array.prototype.slice.call(document.querySelectorAll(selectors));
    els = els.filter(function (el) {
      return !el.closest('.hero-slider,.subpage-hero,header,footer') &&
             !el.hasAttribute('data-aos');
    });
    if (reduce || !('IntersectionObserver' in window)) return;
    els.forEach(function (el, i) {
      el.classList.add('pm-reveal');
      el.setAttribute('data-pm-delay', String(i % 4));
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('pm-in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { io.observe(el); });
    /* Safety: never leave content hidden (CMS-injected nodes etc.) */
    setTimeout(function () {
      els.forEach(function (el) { el.classList.add('pm-in'); });
    }, 4000);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else { init(); }
})();
