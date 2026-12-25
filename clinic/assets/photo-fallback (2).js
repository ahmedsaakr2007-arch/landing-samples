(function () {
  var GLYPH = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4.5" width="18" height="15" rx="2.2"/><circle cx="8.6" cy="10" r="1.7"/><path d="M3.6 17.2l4.7-4.4a1.6 1.6 0 0 1 2.2 0l3.1 2.9 2.1-1.9a1.6 1.6 0 0 1 2.2 0l2.6 2.5"/></svg>';
  function panelFor(el) {
    var d = document.createElement('div');
    /* Keep the original classes: they carry the layout and the state classes the
       page's own scripts toggle (an active slide stays active, a hidden one hidden). */
    d.className = 'photo-fallback' + (el.className ? ' ' + el.className : '');
    d.setAttribute('role', 'img');
    var label = el.getAttribute('aria-label') || el.getAttribute('alt') || el.getAttribute('title') || '';
    if (label) d.setAttribute('aria-label', label);
    var inner = document.createElement('div');
    inner.className = 'pf-inner';
    var g = document.createElement('span');
    g.className = 'pf-glyph';
    g.innerHTML = GLYPH;
    inner.appendChild(g);
    if (label) {
      var s = document.createElement('span');
      s.className = 'pf-label';
      s.textContent = label;
      inner.appendChild(s);
    }
    d.appendChild(inner);
    try {
      var cs = getComputedStyle(el);
      if (cs.aspectRatio && cs.aspectRatio !== 'auto') d.style.aspectRatio = cs.aspectRatio;
      if (cs.position === 'absolute' || cs.position === 'fixed') {
        d.style.position = cs.position;
        ['top', 'right', 'bottom', 'left'].forEach(function (k) {
          if (cs[k] !== 'auto') d.style[k] = cs[k];
        });
      }
    } catch (e) {}
    return d;
  }
  function fit(d) {
    if (!d || !d.isConnected) return;
    var h = d.getBoundingClientRect().height;
    d.classList.toggle('pf-short', h > 0 && h < 170);
  }
  function swap(el) {
    if (!el || el.dataset.fbDone) return;
    el.dataset.fbDone = '1';
    var d = panelFor(el);
    if (el.parentNode) el.parentNode.replaceChild(d, el);
    fit(d);
    if (window.ResizeObserver) {
      try { new ResizeObserver(function () { fit(d); }).observe(d); } catch (e) {}
    }
  }
  document.addEventListener('error', function (e) {
    var el = e.target;
    if (!el) return;
    if (el.tagName === 'IMG' || el.tagName === 'VIDEO') swap(el);
  }, true);
  function sweep() {
    Array.prototype.forEach.call(document.images, function (img) {
      if (img.dataset.fbDone) return;
      if (img.complete && img.naturalWidth === 0) swap(img);
    });
    Array.prototype.forEach.call(document.querySelectorAll('video'), function (v) {
      if (v.dataset.fbDone) return;
      if (v.error || v.networkState === 3) swap(v);
    });
  }
  /* Images written straight into the HTML can fail before this script runs, so the
     error listener never sees them. Sweep at DOMContentLoaded, again at load, and
     twice after it to catch anything that settles late. */
  document.addEventListener('DOMContentLoaded', sweep);
  window.addEventListener('load', function () {
    sweep(); setTimeout(sweep, 300); setTimeout(sweep, 1200);
  });
})();
