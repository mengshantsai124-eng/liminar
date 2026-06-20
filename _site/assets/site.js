/* ============================================================
   Meng Shan Tsai — portfolio site
   Shared behavior: motion, nav, tweaks
   ============================================================ */
(function () {
  var root = document.documentElement;
  root.classList.add('js');

  /* ---- Persisted tweaks (apply ASAP) ---- */
  var STORE = 'mst.tweaks.v1';
  var defaults = { theme: 'paper', serif: 'newsreader', motion: 'moderate' };
  var tw = defaults;
  try { tw = Object.assign({}, defaults, JSON.parse(localStorage.getItem(STORE) || '{}')); } catch (e) {}
  function applyTweaks() {
    root.setAttribute('data-theme', tw.theme);
    root.setAttribute('data-serif', tw.serif);
    root.setAttribute('data-motion', tw.motion);
  }
  applyTweaks();

  document.addEventListener('DOMContentLoaded', init);
  if (document.readyState !== 'loading') init();
  var started = false;
  function init() {
    if (started) return; started = true;
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    buildTweaksPanel();
    wireNav();
    wireReveal();
    wireParallax();
    var y = document.querySelector('[data-year]');
    if (y) y.textContent = new Date().getFullYear();
  }

  /* ---- Nav: solid on scroll, hide on scroll-down ---- */
  function wireNav() {
    var nav = document.querySelector('.nav');
    if (!nav) return;
    var last = 0, ticking = false;
    function update() {
      var y = window.scrollY || 0;
      nav.classList.toggle('is-solid', y > 24);
      if (y > 200 && y > last + 4) nav.classList.add('is-hidden');
      else if (y < last - 4 || y < 200) nav.classList.remove('is-hidden');
      last = y; ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();
  }

  /* ---- Reveal on enter (scroll-position based — robust across iframes) ---- */
  function wireReveal() {
    var els = [].slice.call(document.querySelectorAll('.reveal, .uncover'));
    if (!els.length) return;
    var ticking = false;
    function check() {
      var vh = window.innerHeight || document.documentElement.clientHeight;
      for (var i = els.length - 1; i >= 0; i--) {
        var el = els[i];
        var r = el.getBoundingClientRect();
        if (r.top < vh * 0.92 && r.bottom > 0) {
          el.classList.add('is-in');
          (function (node) { setTimeout(function () { node.classList.add('settled'); }, 1300); })(el);
          els.splice(i, 1);
        }
      }
      ticking = false;
      if (!els.length) {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
      }
    }
    function onScroll() {
      if (!ticking) { requestAnimationFrame(check); ticking = true; }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    check();
    // safety re-check after fonts/layout settle
    setTimeout(check, 300);
    window.addEventListener('load', check);
  }

  /* ---- Parallax ---- */
  function wireParallax() {
    var nodes = [].slice.call(document.querySelectorAll('[data-parallax]'));
    if (!nodes.length) return;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function disabled() { return reduce || tw.motion === 'calm'; }
    var ticking = false;
    function frame() {
      var vh = window.innerHeight;
      nodes.forEach(function (n) {
        if (disabled()) { n.style.transform = ''; return; }
        var r = n.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var speed = parseFloat(n.getAttribute('data-parallax')) || 0.12;
        var center = r.top + r.height / 2 - vh / 2;
        n.style.transform = 'translate3d(0,' + (-center * speed).toFixed(2) + 'px,0)';
      });
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { requestAnimationFrame(frame); ticking = true; }
    }, { passive: true });
    window.addEventListener('resize', frame, { passive: true });
    frame();
  }

  /* ---- Tweaks panel ---- */
  function buildTweaksPanel() {
    var toggle = document.createElement('button');
    toggle.className = 'tw-toggle';
    toggle.setAttribute('aria-label', 'Display settings');
    toggle.innerHTML = 'Aa';

    var panel = document.createElement('div');
    panel.className = 'tw-panel';
    panel.innerHTML =
      '<h5>Display</h5>' +
      '<p class="tw-panel__title">Tune the room</p>' +
      group('Theme', 'theme', [['paper','Paper'],['ivory','Ivory'],['dark','Dark']]) +
      group('Display type', 'serif', [['newsreader','Newsreader'],['cormorant','Cormorant']]) +
      group('Motion', 'motion', [['moderate','Moderate'],['calm','Calm']]) +
      '<p class="tw-note">Preferences are remembered as you move through the site.</p>';

    document.body.appendChild(toggle);
    document.body.appendChild(panel);

    function group(label, key, opts) {
      var b = opts.map(function (o) {
        return '<button data-key="' + key + '" data-val="' + o[0] + '" aria-pressed="' +
          (tw[key] === o[0]) + '">' + o[1] + '</button>';
      }).join('');
      return '<div class="tw-group"><h5>' + label + '</h5><div class="tw-seg">' + b + '</div></div>';
    }

    toggle.addEventListener('click', function () { panel.classList.toggle('is-open'); });
    document.addEventListener('click', function (e) {
      if (!panel.contains(e.target) && e.target !== toggle) panel.classList.remove('is-open');
    });
    panel.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-key]');
      if (!btn) return;
      var key = btn.getAttribute('data-key'), val = btn.getAttribute('data-val');
      tw[key] = val;
      try { localStorage.setItem(STORE, JSON.stringify(tw)); } catch (err) {}
      applyTweaks();
      panel.querySelectorAll('button[data-key="' + key + '"]').forEach(function (b2) {
        b2.setAttribute('aria-pressed', b2.getAttribute('data-val') === val);
      });
      wireParallax();
    });
  }
})();
