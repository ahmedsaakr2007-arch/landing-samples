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
    document.body.insertBefore(el, document.body.firstChild);
    var h = el.offsetHeight || 34;
    document.body.style.paddingTop = h + 'px';
    document.documentElement.style.scrollPaddingTop = (h + 92) + 'px';
    var st = document.createElement('style');
    st.textContent = '.top,.head,.hdr,header{top:' + h + 'px !important} .sum{top:' + (h + 90) + 'px}';
    document.head.appendChild(st);
    document.addEventListener('gogoshi:lang', function () {
      el.textContent = (document.documentElement.lang || 'ar').indexOf('en') === 0 ? en : ar;
      document.body.style.paddingTop = (el.offsetHeight || 34) + 'px';
      var hh = el.offsetHeight || 34;
      document.querySelectorAll('.top,.head,.hdr,header').forEach(function (n) { n.style.top = hh + 'px'; });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reviewBar);
  else reviewBar();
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
