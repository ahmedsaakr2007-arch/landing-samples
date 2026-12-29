/* motion layer for the customer site.
   Rules: navigation never animates and nothing on screen disappears or flashes.
   Motion is only used for content that is still below the fold, and it is off
   entirely when the phone asks for reduced motion. */
const GogoMotion = (() => {
  const reduce = function () {
    if (typeof GogoI18N !== 'undefined' && GogoI18N.motionOff && GogoI18N.motionOff()) return true;
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  };
  let ready = false;

  function markAll() {
    document.querySelectorAll('[data-rv]').forEach(function (el) { el.classList.add('in'); });
  }

  function inView(el) {
    const r = el.getBoundingClientRect();
    return r.top < (window.innerHeight || 800) && r.bottom > 0;
  }

  /* fly: the donut hops from the card to the cart button when something is added */
  function fly(btn) {
    if (reduce()) return;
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
      el.textContent = v.toLocaleString('en-US') + (el.hasAttribute('data-money') ? '\u2009ر.ق' : '');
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

  /* anything already on screen is shown at once, with no transition at all;
     only what is still below the fold gets the short reveal */
  function scan(io) {
    const sel = '.pcard:not([data-rv]), .sect-head:not([data-rv]), .cat:not([data-rv]), .panel:not([data-rv]), .promo:not([data-rv]), .menu-sec:not([data-rv]), .cat-inline:not([data-rv])';
    document.querySelectorAll(sel).forEach(function (el) {
      el.setAttribute('data-rv', '');
      if (inView(el) || !io) { el.classList.add('in'); return; }
      el.style.setProperty('--rv-delay', '0ms');
      io.observe(el);
    });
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
    }, { rootMargin: '0px 0px -4% 0px', threshold: 0.04 }) : null;

    scan(io);
    window.__gogoMotionMO = new MutationObserver(function () { scan(io); });
    window.__gogoMotionMO.observe(document.body, { childList: true, subtree: true });

    document.addEventListener('click', function (e) {
      const btn = e.target.closest ? e.target.closest('[data-add]') : null;
      if (btn) fly(btn);
    }, true);
    document.addEventListener('cart:change', pulse);
    watchTotals();
    // safety: never leave content invisible if the observer never fires
    setTimeout(markAll, 1200);
  }

  function pop(el) {
    if (!el || reduce()) return;
    el.style.transition = 'transform .18s cubic-bezier(.2,.9,.3,1.4)';
    el.style.transform = 'scale(1.08)';
    setTimeout(function () { el.style.transform = 'none'; }, 190);
  }

  document.addEventListener('doughdarlings:motion', function (e) {
    if (e.detail && e.detail.off) {
      document.documentElement.classList.remove('has-motion');
      document.documentElement.classList.add('no-motion');
      markAll();
    }
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  return { pop: pop, init: init, reveal: function () { markAll(); }, stagger: function () { markAll(); } };
})();
window.GogoMotion = GogoMotion;
