/* boot: registers the service worker and warms the next page on intent.
   Nothing here blocks the first paint. */
(function () {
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
