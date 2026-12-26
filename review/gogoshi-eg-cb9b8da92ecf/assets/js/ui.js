/* shared UI: header, cart badge, product cards, toast */
const GogoUI = (() => {
  function badge() {
    const t = GogoStore.totals();
    document.querySelectorAll('[data-cart-count]').forEach(function (el) {
      const n = t.pieces;
      el.textContent = n;
      el.style.display = n ? 'grid' : 'none';
    });
  }
  function toast(msg, ok) {
    let el = document.querySelector('.toast');
    if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); }
    el.innerHTML = (ok ? '<span class="ok">✓</span> ' : '') + msg;
    el.classList.add('on');
    clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove('on'); }, 2200);
  }
  function header() {
    const hdr = document.querySelector('.hdr'); if (!hdr) return;
    let last = window.scrollY;
    window.addEventListener('scroll', function () {
      const y = window.scrollY;
      if (y > 140 && y > last) hdr.classList.add('hide'); else hdr.classList.remove('hide');
      last = y;
    }, { passive: true });
    const b = document.querySelector('.burger'), nav = document.querySelector('.nav');
    if (b && nav) b.addEventListener('click', function () { nav.classList.toggle('open'); });
    const here = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav a').forEach(function (a) {
      if (a.getAttribute('href') === here) a.classList.add('on');
    });
  }
  function card(p) {
    const tag = p.tag === 'best' ? '<span class="tag best">الأكثر طلبًا</span>'
              : p.tag === 'new' ? '<span class="tag">جديد</span>' : '';
    return '<article class="card" id="' + p.id + '" data-id="' + p.id + '">' +
      '<a class="ph" href="menu.html#' + p.id + '">' + tag +
        '<img src="' + p.image + '" alt="' + p.nameAr + '" loading="lazy" width="800" height="800"></a>' +
      '<div class="body">' +
        '<div class="nm">' + p.nameAr + '</div>' +
        '<div class="en-nm">' + p.name + '</div>' +
        '<div class="sizes" data-sizes="' + p.id + '">' +
          '<button class="on" data-size="regular">عادي</button>' +
          '<button data-size="mini">ميني</button>' +
        '</div>' +
        '<div class="pr">' +
          '<div class="price">' + p.price + ' <small>ج</small></div>' +
          '<button class="add" data-add="' + p.id + '">أضف للسلة</button>' +
        '</div>' +
      '</div></article>';
  }
  function wireCards(root) {
    root.querySelectorAll('[data-sizes]').forEach(function (box) {
      box.querySelectorAll('button').forEach(function (b) {
        b.addEventListener('click', function () {
          box.querySelectorAll('button').forEach(function (x) { x.classList.remove('on'); });
          b.classList.add('on');
          const p = GogoStore.product(box.getAttribute('data-sizes'));
          const pr = box.closest('.card').querySelector('.price');
          const mini = b.getAttribute('data-size') === 'mini';
          pr.innerHTML = (mini ? (p.mini || p.price) : p.price) + ' <small>ج</small>';
        });
      });
    });
    root.querySelectorAll('[data-add]').forEach(function (b) {
      b.addEventListener('click', function () {
        const id = b.getAttribute('data-add');
        const on = b.closest('.card').querySelector('[data-sizes] button.on');
        const size = on ? on.getAttribute('data-size') : 'regular';
        GogoStore.add(id, size, 1);
        toast('تمت الإضافة للسلة', true);
      });
    });
  }
  return { badge: badge, toast: toast, header: header, card: card, wireCards: wireCards };
})();
