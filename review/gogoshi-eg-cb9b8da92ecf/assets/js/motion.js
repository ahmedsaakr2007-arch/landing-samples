/* motion layer for the customer site. Everything here is off when the phone asks for reduced motion. */
const GogoMotion = (() => {
  const reduce = function () {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  };
  let ready = false;

  function markAll() {
    document.querySelectorAll('[data-rv]').forEach(function (el) { el.classList.add('in'); });
  }

  function fly(btn) {
    const card = btn.closest('.pcard');
    const img = card && card.querySelector('.ph img');
    const target = document.querySelector('.tabbar .bump') || document.querySelector('[data-cart-count]');
    if (!img || !target) return;
    const a = img.getBoundingClientRect(), b = target.getBoundingClientRect();
    if (!a.width || !b.width) return;
    const ghost = img.cloneNode(true);
    ghost.style.cssText = 'position:fixed;z-index:300;pointer-events:none;left:' + a.left + 'px;top:' + a.top +
      'px;width:' + a.width + 'px;height:' + a.height + 'px;object-fit:contain;transition:transform .52s cubic-bezier(.3,.7,.4,1),opacity .52s ease';
    document.body.appendChild(ghost);
    const dx = (b.left + b.width / 2) - (a.left + a.width / 2);
    const dy = (b.top + b.height / 2) - (a.top + a.height / 2);
    requestAnimationFrame(function () {
      ghost.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(.12) rotate(12deg)';
      ghost.style.opacity = '.25';
    });
    setTimeout(function () { ghost.remove(); }, 560);
  }

  function pulse() {
    document.querySelectorAll('.bump-count, [data-cart-count]').forEach(function (el) {
      el.classList.remove('pulse');
      void el.offsetWidth;
      el.classList.add('pulse');
      setTimeout(function () { el.classList.remove('pulse'); }, 480);
    });
  }

  function countTo(el, to) {
    const from = Number(el.getAttribute('data-cv') || 0);
    if (from === to) return;
    el.setAttribute('data-cv', to);
    const t0 = performance.now(), dur = 380;
    function step(t) {
      const k = Math.min(1, (t - t0) / dur);
      const v = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)));
      el.textContent = v.toLocaleString('en-US') + ' ج.م';
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function watchTotals() {
    const tot = document.querySelector('[data-cb-tot]');
    if (!tot) return;
    new MutationObserver(function () {
      const n = Number(String(tot.textContent).replace(/[^\d]/g, ''));
      if (!isNaN(n)) countTo(tot, n);
    }).observe(tot, { childList: true, characterData: true, subtree: true });
  }

  function init() {
    if (ready) return; ready = true;
    if (reduce()) { document.documentElement.classList.add('no-motion'); markAll(); return; }
    document.documentElement.classList.add('has-motion');

    let raf = null;
    window.addEventListener('scroll', function () {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = null;
        const y = window.scrollY;
        const hero = document.querySelector('.hero');
        if (hero && y < 900) hero.style.setProperty('--drift', (y * 0.1).toFixed(1) + 'px');
      });
    }, { passive: true });

    const io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 }) : null;

    function scan() {
      const sel = '.pcard:not([data-rv]), .sect-head:not([data-rv]), .cat:not([data-rv]), .panel:not([data-rv]), .hero-copy:not([data-rv]), .promo:not([data-rv])';
      document.querySelectorAll(sel).forEach(function (el, i) {
        el.setAttribute('data-rv', '');
        el.style.setProperty('--rv-delay', (Math.min(i, 7) * 45) + 'ms');
        if (io) io.observe(el); else el.classList.add('in');
      });
    }
    scan();
    new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });

    document.addEventListener('click', function (e) {
      const btn = e.target.closest ? e.target.closest('[data-add]') : null;
      if (btn) fly(btn);
    }, true);
    document.addEventListener('cart:change', pulse);
    watchTotals();
    // safety: never leave content invisible if the observer never fires
    setTimeout(markAll, 1500);
  }

  return { init: init, scan: function () {} };
})();
window.GogoMotion = GogoMotion;
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', GogoMotion.init);
else GogoMotion.init();
