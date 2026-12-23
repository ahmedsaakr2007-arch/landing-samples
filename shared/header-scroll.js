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
    '[data-banner]', 'nav[data-banner]', '.banner', 'header.site', 'header.top',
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

  function setImp(prop, val) {
    if (val === null) hdr.style.removeProperty(prop);
    else hdr.style.setProperty(prop, val, 'important');
  }

  function applyBase() {
    // styles go through the DOM, not a <style> block: sites with a strict
    // Content-Security-Policy would drop an injected stylesheet
    setImp('position', 'fixed');
    setImp('top', '0');
    setImp('left', '0');
    setImp('right', '0');
    setImp('width', '100%');
    setImp('box-sizing', 'border-box');
    var z = parseInt(getComputedStyle(hdr).zIndex, 10);
    if (!z || z < 100) setImp('z-index', '900');
    setImp('transition', 'transform .32s cubic-bezier(.33,.66,.2,1), height .32s cubic-bezier(.33,.66,.2,1), padding-top .32s cubic-bezier(.33,.66,.2,1), padding-bottom .32s cubic-bezier(.33,.66,.2,1), box-shadow .32s ease');
    setImp('will-change', 'transform');
  }

  function measure() {
    if (!hdr) return;
    setImp('height', null);
    var h = Math.round(hdr.getBoundingClientRect().height);
    if (h > 0) fullH = h;
    var vw = w.innerWidth || d.documentElement.clientWidth;
    slimH = vw <= 768 ? Math.min(fullH, MOBILE_MAX) : Math.max(48, Math.round(fullH * 0.78));
    if (slimH > fullH) slimH = fullH;
    d.documentElement.style.setProperty('--hdr-slim-h', slimH + 'px');
    d.documentElement.style.setProperty('--hdr-full-h', fullH + 'px');
    if (spacer) spacer.style.height = fullH + 'px';
    setImp('height', (state === 'slim' ? slimH : fullH) + 'px');
  }

  function setState(next) {
    if (next === state) return;
    state = next;
    hdr.classList.toggle('hdr-hidden', next === 'hidden');
    hdr.classList.toggle('hdr-slim', next === 'slim');
    if (next === 'hidden') {
      setImp('transform', 'translate3d(0,-102%,0)');
      setImp('height', fullH + 'px');
      setImp('padding-top', null);
      setImp('padding-bottom', null);
    } else if (next === 'slim') {
      setImp('transform', 'translate3d(0,0,0)');
      setImp('height', slimH + 'px');
      setImp('padding-top', '0px');
      setImp('padding-bottom', '0px');
    } else {
      setImp('transform', 'translate3d(0,0,0)');
      setImp('height', fullH + 'px');
      setImp('padding-top', null);
      setImp('padding-bottom', null);
    }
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
    applyBase();
    var cs = getComputedStyle(hdr);
    var pos = cs.position;
    wasInFlow = pos !== 'fixed' && pos !== 'absolute';
    var bodyPad = parseFloat(getComputedStyle(d.body).paddingTop) || 0;
    bodyPadBase = bodyPad;
    var r = hdr.getBoundingClientRect();
    fullH = Math.round(r.height);
    hdr.setAttribute('data-hdr-m', '');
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

  function boot() {
    setup();
    if (hdr) return;
    // single-page apps render the header later: watch briefly for it
    if (!w.MutationObserver) return;
    var tries = 0;
    var mo = new MutationObserver(function () {
      if (hdr) { mo.disconnect(); return; }
      if (++tries > 40) { mo.disconnect(); return; }
      setup();
      if (hdr) mo.disconnect();
    });
    mo.observe(d.documentElement, { childList: true, subtree: true });
    setTimeout(function () { mo.disconnect(); }, 8000);
  }

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
