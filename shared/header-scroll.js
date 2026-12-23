/* Instinct header-scroll v1
 * Small at the top, hides on scroll down, returns slim on scroll up,
 * full size again at the top. One implementation for every site.
 * No markup changes needed: the script finds the page header itself.
 */
(function () {
  if (window.__instinctHeaderScroll) return;
  window.__instinctHeaderScroll = 1;

  var d = document, w = window;
  var TOP_ZONE = 6;          // px from the top that counts as "at the top"
  var DOWN_DELTA = 10;       // px of downward travel before hiding
  var UP_DELTA = -8;         // px of upward travel before showing slim
  var MOBILE_MAX = 52;       // slim bar height on phones

  var hdr = null, fullH = 0, slimH = 0, lastY = 0, acc = 0, state = '', raf = 0;
  var bodyPadBase = 0, wasInFlow = false, spacer = null;

  var SELECTORS = [
    '[data-header-scroll]',
    'header.site-header', 'header.site-head', 'header.hdr', 'header.topbar',
    'header#siteHead', 'header#site-header', 'header#header',
    'body > header', 'body > .header', 'body > .navbar', 'body > .topbar',
    '.navbar', '.nav-bar', '.topbar', '.top-bar', '.site-nav',
    'nav[role="banner"]', 'header'
  ];

  function visible(el) {
    if (!el) return false;
    var r = el.getBoundingClientRect();
    if (r.height < 20 || r.width < 100) return false;
    var cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) return false;
    return true;
  }

  function insideContent(el) {
    return !!(el.closest('main, article, section, dialog, template, .modal, .drawer, #modal, .offcanvas'));
  }

  function findHeader() {
    for (var i = 0; i < SELECTORS.length; i++) {
      var list = d.querySelectorAll(SELECTORS[i]);
      for (var j = 0; j < list.length; j++) {
        var el = list[j];
        if (insideContent(el) || !visible(el)) continue;
        var r = el.getBoundingClientRect();
        // a page header sits at the top of the document
        if (r.top + w.pageYOffset > 220) continue;
        return el;
      }
    }
    return null;
  }

  function style() {
    if (d.getElementById('instinct-hdr-style')) return;
    var s = d.createElement('style');
    s.id = 'instinct-hdr-style';
    s.textContent = [
      '[data-hdr-m]{position:fixed!important;top:0!important;left:0!important;right:0!important;width:100%!important;box-sizing:border-box;',
      'transition:transform .32s cubic-bezier(.33,.66,.2,1),height .32s cubic-bezier(.33,.66,.2,1),padding-top .32s cubic-bezier(.33,.66,.2,1),padding-bottom .32s cubic-bezier(.33,.66,.2,1),box-shadow .32s ease;',
      'will-change:transform;backface-visibility:hidden}',
      '[data-hdr-m].hdr-hidden{transform:translate3d(0,-102%,0)!important}',
      '[data-hdr-m].hdr-slim{height:var(--hdr-slim-h)!important;min-height:0!important;padding-top:0!important;padding-bottom:0!important}',
      '[data-hdr-m].hdr-slim img{max-height:calc(var(--hdr-slim-h) - 18px)!important}',
      '[data-hdr-m].hdr-slim .logo img,[data-hdr-m].hdr-slim .brand img{max-height:calc(var(--hdr-slim-h) - 14px)!important}',
      '@media (prefers-reduced-motion:reduce){[data-hdr-m]{transition-duration:.01ms!important}}'
    ].join('');
    (d.head || d.documentElement).appendChild(s);
  }

  function measure() {
    if (!hdr) return;
    var keep = hdr.style.height;
    hdr.style.height = '';
    var h = Math.round(hdr.getBoundingClientRect().height);
    if (h > 0) fullH = h;
    hdr.style.height = keep || fullH + 'px';
    var vw = w.innerWidth || d.documentElement.clientWidth;
    slimH = vw <= 768 ? Math.min(fullH, MOBILE_MAX) : Math.max(48, Math.round(fullH * 0.78));
    if (slimH > fullH) slimH = fullH;
    d.documentElement.style.setProperty('--hdr-slim-h', slimH + 'px');
    d.documentElement.style.setProperty('--hdr-full-h', fullH + 'px');
    if (spacer) spacer.style.height = fullH + 'px';
  }

  function setState(next) {
    if (next === state) return;
    state = next;
    hdr.classList.toggle('hdr-hidden', next === 'hidden');
    hdr.classList.toggle('hdr-slim', next === 'slim');
    d.documentElement.setAttribute('data-hdr-state', next);
    var visibleH = next === 'hidden' ? 0 : (next === 'slim' ? slimH : fullH);
    d.documentElement.style.setProperty('--hdr-h', visibleH + 'px');
    try { w.dispatchEvent(new CustomEvent('hdrstate', { detail: { state: next, height: visibleH } })); } catch (e) {}
  }

  function menuOpen() {
    if (!hdr) return false;
    if (hdr.querySelector('[aria-expanded="true"]')) return true;
    var b = d.body;
    return /(\b|_)(menu|drawer|nav)(-)?open\b/.test(b.className) || /(\b|_)(menu|drawer|nav)(-)?open\b/.test(d.documentElement.className);
  }

  function onScroll() {
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = 0;
      var y = w.pageYOffset;
      var dy = y - lastY;
      if (menuOpen()) { setState(y <= TOP_ZONE ? 'top' : 'slim'); lastY = y; acc = 0; return; }
      if (y <= TOP_ZONE) { acc = 0; setState('top'); lastY = y; return; }
      if ((dy > 0 && acc < 0) || (dy < 0 && acc > 0)) acc = 0;
      acc += dy;
      if (acc > DOWN_DELTA) { setState('hidden'); acc = DOWN_DELTA; }
      else if (acc < UP_DELTA) { setState('slim'); acc = UP_DELTA; }
      lastY = y;
    });
  }

  function setup() {
    hdr = findHeader();
    if (!hdr) return;
    style();
    var cs = getComputedStyle(hdr);
    var pos = cs.position;
    wasInFlow = pos !== 'fixed' && pos !== 'absolute';
    var bodyPad = parseFloat(getComputedStyle(d.body).paddingTop) || 0;
    bodyPadBase = bodyPad;
    var r = hdr.getBoundingClientRect();
    fullH = Math.round(r.height);
    if (cs.position !== 'fixed') {
      // keep the page's own stacking order if it already has a z-index
      if (cs.zIndex === 'auto' || parseInt(cs.zIndex, 10) < 100) hdr.style.zIndex = '900';
      hdr.setAttribute('data-hdr-m', '');
    } else {
      hdr.setAttribute('data-hdr-m', '');
    }
    hdr.style.height = fullH + 'px';
    spacer = d.querySelector('[data-hdr-space], .hdr__space');
    if (spacer) {
      spacer.style.height = fullH + 'px';
    } else if (bodyPad < fullH - 2) {
      d.body.style.paddingTop = (bodyPad + (wasInFlow ? fullH : Math.max(0, fullH - bodyPad))) + 'px';
    }
    d.documentElement.style.scrollPaddingTop = fullH + 'px';
    measure();
    d.documentElement.classList.add('hdrjs');
    setState('top');
    lastY = w.pageYOffset;
    w.addEventListener('scroll', onScroll, { passive: true });
    w.addEventListener('resize', function () { measure(); setState(w.pageYOffset <= TOP_ZONE ? 'top' : state); }, { passive: true });
    w.addEventListener('orientationchange', function () { setTimeout(function () { measure(); }, 250); });
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { measure(); });
    setTimeout(function () { measure(); }, 400);
  }

  window.HeaderScroll = {
    refresh: function () { if (!hdr) return; measure(); },
    state: function () { return state; },
    header: function () { return hdr; }
  };

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', setup);
  else setup();
})();
