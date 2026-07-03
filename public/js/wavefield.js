/* Wavefield — superposition of two waves and their sum.
   Two source waves of the same frequency (terracotta + steel) and their sum
   (ink). Their phase difference sets everything: aligned, the sum stands ~2x
   tall (constructive); opposed by half a wavelength, the sum flattens to zero
   (destructive); between, it is their exact sum.

   Modes (data-mode on the canvas):
     ambient      — the phase drifts on its own; the field breathes slowly.
     interactive  — the pointer sets the phase; drag to bring the waves into
                    phase. A linked readout (.wavefield-readout in the same
                    .wavelab) names the state.

   Decorative + progressive: canvas is aria-hidden; every wavefield sits beside
   real DOM text that carries the meaning without JS. prefers-reduced-motion:
   no ambient loop (one static frame); interactive redraw stays, pointer-driven
   only, since it is user-initiated rather than autonomous motion. */
(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canvases = Array.prototype.slice.call(document.querySelectorAll('canvas.wavefield'));
  if (!canvases.length) return;

  function setup(canvas) {
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var mode = canvas.getAttribute('data-mode') || 'ambient';
    var opacity = parseFloat(canvas.getAttribute('data-opacity') || '1');
    var lab = canvas.closest('.wavelab');
    var readout = lab ? lab.querySelector('.wavefield-readout') : null;

    var WARM = 'rgba(196, 90, 45, ' + (0.34 * opacity).toFixed(3) + ')';
    var COOL = 'rgba(58, 124, 165, ' + (0.34 * opacity).toFixed(3) + ')';
    var SUM  = 'rgba(26, 26, 26, ' + (0.55 * opacity).toFixed(3) + ')';

    var w = 0, h = 0, dpr = 1;
    var running = false, visible = true, onScreen = true, rafId = null, startT = 0;

    // interactive state
    var phi = Math.PI;          // current phase difference
    var targetPhi = Math.PI;    // where the pointer wants it (interactive)
    var pointing = false;
    var heroOffset = 0;         // ambient: gentle pointer lean
    var heroPointing = false;
    var heroTimer = null;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function trace(fn) {
      ctx.beginPath();
      for (var x = 0; x <= w; x += 6) {
        var y = fn(x);
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    function render(t, p) {
      ctx.clearRect(0, 0, w, h);
      var mid = h * 0.56;
      var amp = Math.max(22, Math.min(h * 0.12, 64));
      var k = (2 * Math.PI) / Math.max(240, w * 0.5);
      var drift = 0.00040 * t;

      var w1 = function (x) { return mid - amp * Math.sin(k * x - drift); };
      var w2 = function (x) { return mid - amp * Math.sin(k * x - drift + p); };
      var sum = function (x) {
        return mid - (amp * Math.sin(k * x - drift) + amp * Math.sin(k * x - drift + p));
      };

      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.lineWidth = 1.3; ctx.strokeStyle = WARM; trace(w1);
      ctx.lineWidth = 1.3; ctx.strokeStyle = COOL; trace(w2);
      ctx.lineWidth = 2.2; ctx.strokeStyle = SUM;  trace(sum);
    }

    function ambientPhi(t) {
      // sweeps aligned -> opposed -> aligned, slowly
      return Math.PI + (Math.PI * 0.92) * Math.sin(t * 0.00034);
    }

    function updateReadout(p) {
      if (!readout) return;
      var d = Math.abs(((p % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) - Math.PI); // 0=opposed, PI=aligned
      var state, cls;
      if (d < 0.35) { state = 'out of phase · cancelling'; cls = 'is-cancel'; }
      else if (d > Math.PI - 0.35) { state = 'in phase · amplifying'; cls = 'is-amp'; }
      else { state = 'superposition · partly aligned'; cls = 'is-mid'; }
      if (readout.getAttribute('data-state') !== state) {
        readout.textContent = state;
        readout.setAttribute('data-state', state);
        readout.className = 'wavefield-readout ' + cls;
      }
    }

    function loop(now) {
      if (!running) return;
      if (!startT) startT = now;
      var t = now - startT;
      if (mode === 'interactive') {
        if (!pointing) targetPhi = ambientPhi(t);
        phi += (targetPhi - phi) * 0.08;
        render(t, phi);
        updateReadout(phi);
      } else {
        // ambient: the slow beat, gently leaned by the pointer over the hero
        var target = ambientPhi(t) + (heroPointing ? heroOffset : 0);
        phi += (target - phi) * 0.06;
        render(t, phi);
      }
      rafId = window.requestAnimationFrame(loop);
    }

    function play() { if (running || reduce) return; running = true; rafId = window.requestAnimationFrame(loop); }
    function pause() { running = false; if (rafId) { window.cancelAnimationFrame(rafId); rafId = null; } }
    function evaluate() { if (reduce) return; (visible && onScreen) ? play() : pause(); }

    // pointer interaction (interactive mode)
    if (mode === 'interactive') {
      var setFromEvent = function (clientX) {
        var rect = canvas.getBoundingClientRect();
        var x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
        targetPhi = x * 2 * Math.PI;
        if (reduce) { phi = targetPhi; render(4200, phi); updateReadout(phi); }
      };
      var down = function (e) {
        pointing = true; canvas.classList.add('is-grabbing');
        setFromEvent(e.touches ? e.touches[0].clientX : e.clientX);
        if (e.cancelable) e.preventDefault();
      };
      var move = function (e) {
        if (!pointing) return;
        setFromEvent(e.touches ? e.touches[0].clientX : e.clientX);
        if (e.cancelable) e.preventDefault();
      };
      var up = function () { pointing = false; canvas.classList.remove('is-grabbing'); };
      canvas.addEventListener('mousedown', down);
      window.addEventListener('mousemove', move, { passive: false });
      window.addEventListener('mouseup', up);
      canvas.addEventListener('touchstart', down, { passive: false });
      window.addEventListener('touchmove', move, { passive: false });
      window.addEventListener('touchend', up);
      canvas.setAttribute('role', 'slider');
      canvas.setAttribute('tabindex', '0');
      canvas.setAttribute('aria-label', 'Phase between the two waves. Left and right arrows shift the phase from cancelling to amplifying.');
      canvas.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        pointing = true;
        targetPhi += (e.key === 'ArrowRight' ? 1 : -1) * (Math.PI / 12);
        if (reduce) { phi = targetPhi; render(4200, phi); }
        updateReadout(targetPhi);
        e.preventDefault();
      });
    }

    // ambient mode: gentle pointer reactivity across the whole hero section
    // (listens on the section, not the canvas, so it works under the text)
    if (mode === 'ambient' && !reduce) {
      var region = canvas.closest('section') || canvas.parentNode;
      if (region) {
        var REACH = Math.PI * 1.1; // full-width sweep ≈ ±0.55π around the beat
        region.addEventListener('mousemove', function (e) {
          var rect = region.getBoundingClientRect();
          if (!rect.width) return;
          var x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
          heroOffset = (x - 0.5) * REACH;
          heroPointing = true;
          if (heroTimer) clearTimeout(heroTimer);
          heroTimer = setTimeout(function () { heroPointing = false; }, 1400);
        }, { passive: true });
        region.addEventListener('mouseleave', function () { heroPointing = false; });
      }
    }

    // init
    resize();
    if (reduce) {
      var p0 = mode === 'interactive' ? Math.PI * 0.75 : Math.PI * 0.6;
      phi = p0; render(4200, p0); updateReadout(p0);
    } else {
      render(0, phi);
      evaluate();
    }

    var rt;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        var was = running; pause(); resize();
        if (reduce) render(4200, phi); else if (was) { startT = 0; play(); } else render(0, phi);
      }, 150);
    });
    document.addEventListener('visibilitychange', function () { visible = !document.hidden; evaluate(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        onScreen = entries[0].isIntersecting; evaluate();
      }, { threshold: 0.02 }).observe(canvas);
    }
  }

  canvases.forEach(setup);
})();
