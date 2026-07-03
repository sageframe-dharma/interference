/* The walkthrough demo — a stepped, replayable mockup. Two scripted runs
   (interrogation / audit) behind tabs, revealed block-by-block. Everything is
   invented, scripted content: a demonstration, never a working tool.

   Progressive + safe: without JS the tab bar is hidden and both runs show in
   full (real DOM). With JS the active run auto-reveals on scroll, and Step /
   Replay drive it. prefers-reduced-motion shows everything at once; Replay
   still works, without the fade. A hard fallback guarantees nothing ships
   blank if the observer never fires. */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  Array.prototype.slice.call(document.querySelectorAll('.demo')).forEach(function (demo) {
    var tabs = Array.prototype.slice.call(demo.querySelectorAll('.demo-tab'));
    var runs = Array.prototype.slice.call(demo.querySelectorAll('.demo-run'));
    var btnStep = demo.querySelector('[data-act="step"]');
    var btnReplay = demo.querySelector('[data-act="replay"]');
    if (!runs.length) return;

    var timers = [];
    var seen = false;
    var active = tabs.length ? tabs[0].getAttribute('data-run') : runs[0].getAttribute('data-run');

    function clearTimers() { timers.forEach(clearTimeout); timers = []; }
    function runEl(name) { return demo.querySelector('.demo-run[data-run="' + name + '"]'); }
    function stepsOf(el) { return Array.prototype.slice.call(el.querySelectorAll('.step')); }
    function allOn(el) { stepsOf(el).forEach(function (s) { s.classList.add('on'); }); }

    function showRun(name) {
      runs.forEach(function (r) {
        var on = r.getAttribute('data-run') === name;
        r.style.display = on ? '' : 'none';
        r.setAttribute('aria-hidden', on ? 'false' : 'true');
      });
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-run') === name;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.setAttribute('tabindex', on ? '0' : '-1');
        t.classList.toggle('is-active', on);
      });
      active = name;
    }

    function reveal(el, animate) {
      clearTimers();
      var steps = stepsOf(el);
      if (!animate || reduce) { allOn(el); return; }
      seen = true;
      steps.forEach(function (s) { s.classList.remove('on'); });
      steps.forEach(function (s, i) {
        timers.push(setTimeout(function () { s.classList.add('on'); }, 200 + i * 380));
      });
    }

    function stepOne() {
      clearTimers();
      var steps = stepsOf(runEl(active));
      var next = null;
      for (var i = 0; i < steps.length; i++) { if (!steps[i].classList.contains('on')) { next = steps[i]; break; } }
      if (next) { next.classList.add('on'); seen = true; }
      else { steps.forEach(function (s) { s.classList.remove('on'); }); if (steps[0]) steps[0].classList.add('on'); }
    }

    // Tabs
    tabs.forEach(function (t, idx) {
      t.addEventListener('click', function () {
        showRun(t.getAttribute('data-run'));
        reveal(runEl(active), true);
      });
      t.addEventListener('keydown', function (e) {
        var i = null;
        if (e.key === 'ArrowRight') i = (idx + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') i = (idx - 1 + tabs.length) % tabs.length;
        if (i === null) return;
        tabs[i].focus(); tabs[i].click(); e.preventDefault();
      });
    });
    if (btnStep) btnStep.addEventListener('click', stepOne);
    if (btnReplay) btnReplay.addEventListener('click', function () { reveal(runEl(active), true); });

    // Init
    if (reduce) {
      showRun(active); runs.forEach(allOn); return;
    }
    showRun(active);
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { reveal(runEl(active), true); io.disconnect(); }
        });
      }, { threshold: 0.25 });
      io.observe(demo);
      // hard fallback: if never revealed (headless / never scrolled), show all
      setTimeout(function () { if (!seen) { runs.forEach(allOn); } }, 4500);
    } else {
      runs.forEach(allOn);
    }
  });
})();
