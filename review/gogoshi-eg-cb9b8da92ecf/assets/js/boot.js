/* boot: registers the service worker and warms the next page on intent.
   Nothing here blocks the first paint. */
(function () {
  /* review notice: every page carries it, above everything, because a visitor
     can land straight on a product or the cart and never see the footer */
  function reviewBar() {
    if (document.getElementById('reviewBar')) return;
    var ar = 'نسخة تجريبية للمراجعة — الأسعار والعروض ورسوم التوصيل كلها للمراجعة، والصور بديلة لحد ما صور المحل الأصلية توصل';
    var en = 'Review build — prices, offers and delivery fees are for review, and photos are placeholders until the shop sends the originals';
    var el = document.createElement('div');
    el.id = 'reviewBar';
    el.setAttribute('role', 'note');
    el.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99999;background:#2b1a20;color:#ffd9e4;' +
      'font:800 12px/1.35 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;text-align:center;padding:7px 12px;' +
      'letter-spacing:.1px;box-shadow:0 2px 10px rgba(0,0,0,.25)';
    el.textContent = (document.documentElement.lang || 'ar').indexOf('en') === 0 ? en : ar;
    (document.body || document.documentElement).insertBefore(el, (document.body || document.documentElement).firstChild);
    /* one CSS variable drives both offsets, so the header can never slide under
       the bar: the body starts below it and every sticky header stops below it */
    var st = document.createElement('style');
    st.id = 'reviewBarCss';
    st.textContent = ':root{--rbh:0px} body{padding-top:var(--rbh,0px)}' +
      ' header,.top,.head,.hdr{top:var(--rbh,0px) !important}' +
      ' .sum{top:calc(var(--rbh,0px) + 90px)}' +
      ' html{scroll-padding-top:calc(var(--rbh,0px) + 92px)}';
    (document.head || document.documentElement).appendChild(st);
    function measure() {
      var h = el.offsetHeight || 34;
      document.documentElement.style.setProperty('--rbh', h + 'px');
    }
    measure();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure).catch(function () {});
    window.addEventListener('resize', measure);
    window.addEventListener('orientationchange', measure);
    document.addEventListener('gogoshi:lang', function () {
      el.textContent = (document.documentElement.lang || 'ar').indexOf('en') === 0 ? en : ar;
      measure();
    });
  }
  reviewBar();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reviewBar);
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').then(function (reg) {
        try { reg.update(); } catch (e) {}
      }).catch(function () {});
    });
  }

  /* on pointerdown or touchstart over an internal link, start fetching the
     target so it is already in the cache when the navigation happens */
  var warmed = {};
  function warm(a) {
    if (!a) return;
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#' || /^(https?:|mailto:|tel:)/.test(href)) return;
    if (warmed[href]) return;
    warmed[href] = 1;
    try { fetch(href, { priority: 'low', credentials: 'same-origin' }); } catch (e) {}
  }
  function onIntent(e) {
    var t = e.target;
    var a = t && t.closest ? t.closest('a[href]') : null;
    if (a) warm(a);
  }
  document.addEventListener('pointerdown', onIntent, { passive: true, capture: true });
  document.addEventListener('touchstart', onIntent, { passive: true, capture: true });
})();
