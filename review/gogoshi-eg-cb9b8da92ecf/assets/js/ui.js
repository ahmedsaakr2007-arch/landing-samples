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
    const ribbon = p.tag === 'best' ? '<span class="ribbon">الأكثر مبيعًا</span>'
                 : p.tag === 'new' ? '<span class="ribbon dark">جديد</span>' : '';
    const fav = (window.GogoFav && GogoFav.has(p.id)) ? ' on' : '';
    const old = p.oldPrice ? '<span class="old">' + p.oldPrice + ' ج.م</span>' : '';
    return '<article class="pcard" id="' + p.id + '" data-id="' + p.id + '">' +
      '<div class="ph">' +
        '<button class="heart' + fav + '" data-fav="' + p.id + '" aria-label="المفضلة"><svg viewBox="0 0 24 24"><path d="M12 20s-7-4.35-7-9a4 4 0 017-2.65A4 4 0 0119 11c0 4.65-7 9-7 9z"/></svg></button>' +
        ribbon +
        '<a href="menu.html#' + p.id + '"><img src="' + p.image + '" alt="' + p.nameAr + '" loading="lazy" width="800" height="800"></a>' +
      '</div>' +
      '<div class="body">' +
        '<div class="nm">' + p.nameAr + '</div>' +
        '<div class="en">' + p.name + '</div>' +
        '<div class="rating"><svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.3 6.9.8-5 4.7 1.3 6.8L12 17.8 5.9 20.6 7.2 13.8 2.2 9.1l6.9-.8z"/></svg><span>' + (p.rating ? p.rating : '—') + (p.reviews ? ' (' + p.reviews + ')' : '') + '</span></div>' +
        '<div class="sizes" data-sizes="' + p.id + '"><button class="on" data-size="regular">عادي</button><button data-size="mini">ميني</button></div>' +
        '<div class="foot">' +
          '<div class="price">' + old + '<span data-price>' + p.price + '</span><span class="cur">ج.م</span></div>' +
          '<button class="plus" data-add="' + p.id + '" aria-label="أضف">+</button>' +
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
          const pr = box.closest('.pcard').querySelector('[data-price]');
          const mini = b.getAttribute('data-size') === 'mini';
          pr.textContent = mini ? (p.mini || p.price) : p.price;
        });
      });
    });
    root.querySelectorAll('[data-add]').forEach(function (b) {
      b.addEventListener('click', function () {
        const id = b.getAttribute('data-add');
        const on = b.closest('.pcard').querySelector('[data-sizes] button.on');
        const size = on ? on.getAttribute('data-size') : 'regular';
        GogoStore.add(id, size, 1);
        toast('تمت الإضافة للسلة', true);
      });
    });
  }
  const GogoFav = {
    key: 'gogoshi_fav_v1',
    all: function () { try { return JSON.parse(localStorage.getItem(this.key)) || []; } catch (e) { return []; } },
    has: function (id) { return this.all().indexOf(id) > -1; },
    toggle: function (id) {
      const a = this.all(); const i = a.indexOf(id);
      if (i > -1) a.splice(i, 1); else a.push(id);
      localStorage.setItem(this.key, JSON.stringify(a)); return i === -1;
    }
  };
  window.GogoFav = GogoFav;
  function wireFav(root) {
    root.querySelectorAll('[data-fav]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault();
        const on = GogoFav.toggle(b.getAttribute('data-fav'));
        b.classList.toggle('on', on);
        toast(on ? 'اتضاف للمفضلة' : 'اتشال من المفضلة');
      });
    });
  }
  return { badge: badge, toast: toast, header: header, card: card, wireCards: wireCards, wireFav: wireFav, fav: GogoFav };
})();
