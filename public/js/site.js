/* Site interactions: mobile bottom-sheet nav, scroll reveals, and the demo
   line-stepping. Everything here ENHANCES content that is already in the DOM
   and visible without JS. Hard fallbacks guarantee nothing ships blank. */
(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Mobile bottom-sheet nav ---- */
  var toggle = document.querySelector('.nav-toggle');
  var sheet = document.getElementById('bottomSheet');
  var backdrop = document.getElementById('sheetBackdrop');
  if (toggle && sheet && backdrop) {
    var open = function () {
      sheet.classList.add('open'); backdrop.classList.add('visible');
      toggle.classList.add('active'); toggle.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    };
    var close = function () {
      sheet.classList.remove('open'); backdrop.classList.remove('visible');
      toggle.classList.remove('active'); toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    };
    toggle.addEventListener('click', function () {
      sheet.classList.contains('open') ? close() : open();
    });
    backdrop.addEventListener('click', close);
    sheet.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', close); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  /* ---- Scroll reveals (enhance-only, with hard fallback) ---- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  function showAll() { reveals.forEach(function (el) { el.classList.add('visible'); }); }
  if (reduce || !('IntersectionObserver' in window)) {
    showAll();
  } else {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('visible'); obs.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { obs.observe(el); });
    // Fallback: if anything is still hidden shortly after load (headless,
    // background tab, observer quirk), force it visible.
    window.setTimeout(showAll, 2500);
  }
  // The walkthrough demo stepping lives in demo.js.
})();
