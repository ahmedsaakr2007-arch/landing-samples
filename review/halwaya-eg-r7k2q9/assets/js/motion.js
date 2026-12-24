/* HALWAYA motion layer: masked headings, staggered reveals, hero parallax. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var supportsIO = 'IntersectionObserver' in window;

  function words(node) {
    if (!node || node.dataset.masked) return;
    var text = node.textContent.trim();
    if (!text || text.length > 140) return;
    node.dataset.masked = '1';
    node.textContent = '';
    text.split(/\s+/).forEach(function (w, i) {
      var outer = document.createElement('span');
      outer.className = 'wmask';
      var inner = document.createElement('i');
      inner.textContent = w;
      inner.style.transitionDelay = (i * 55) + 'ms';
      outer.appendChild(inner);
      node.appendChild(outer);
      node.appendChild(document.createTextNode(' '));
    });
  }

  var heads = Array.prototype.slice.call(document.querySelectorAll('.hero__body h1, .sec__head h2, .phead h1, .hero__body p'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('.grid > .card, .cats > .cat, .picker__item, .branch'));
  var blocks = Array.prototype.slice.call(document.querySelectorAll('.sec, .pdp, .panel, .summary, .board'));

  if (reduce || !supportsIO) {
    heads.forEach(function (h) { h.classList.add('is-in'); });
    return;
  }

  heads.forEach(words);
  heads.forEach(function (h) { h.classList.add('reveal'); h.classList.add('head-mask'); });
  // hero slides sit off-canvas in a flex row, so their headings never intersect: show them at once
  Array.prototype.slice.call(document.querySelectorAll('.hero__body h1, .hero__body p')).forEach(function (h) { h.classList.add('is-in'); });

  cards.forEach(function (c, i) {
    c.classList.add('reveal');
    c.style.transitionDelay = Math.min(i, 7) * 70 + 'ms';
  });
  blocks.forEach(function (b) { b.classList.add('reveal'); });

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

  Array.prototype.slice.call(document.querySelectorAll('.reveal')).forEach(function (n) { io.observe(n); });

  // hero photograph stays static: a transform on the slide image fought the carousel's own translate
})();
