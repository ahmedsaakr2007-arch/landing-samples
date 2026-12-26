/* shared UI: header, cart badge, product cards, toast, bottom chrome */
const GogoUI = (() => {
  const ICON = {
    home: '<svg viewBox="0 0 24 24"><path d="M3 10l9-7 9 7v10a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/></svg>',
    menu: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M8 4v5M16 4v5"/></svg>',
    cart: '<svg viewBox="0 0 24 24"><path d="M6 2l1.5 3h9L18 2"/><path d="M3.5 6h17l-1.6 10.2a2 2 0 01-2 1.8H7.1a2 2 0 01-2-1.8z"/></svg>',
    fav: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.35-7-9a4 4 0 017-2.65A4 4 0 0119 11c0 4.65-7 9-7 9z"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/></svg>'
  };
  const TABS = [
    { id: 'home', href: 'index.html', label: 'الرئيسية', icon: ICON.home },
    { id: 'menu', href: 'menu.html', label: 'المتجر', icon: ICON.menu },
    { id: 'cart', href: 'cart.html', mid: true },
    { id: 'fav', href: 'account.html#fav', label: 'المفضلة', icon: ICON.fav },
    { id: 'account', href: 'account.html', label: 'حسابي', icon: ICON.user }
  ];

  function totals() { try { return GogoStore.totals(); } catch (e) { return { pieces: 0, total: 0 }; } }

  function badge() {
    const t = totals();
    document.querySelectorAll('[data-cart-count]').forEach(function (el) {
      el.textContent = t.pieces; el.style.display = t.pieces ? 'grid' : 'none';
    });
    document.querySelectorAll('[data-bump-count]').forEach(function (el) {
      el.textContent = t.pieces; el.style.display = t.pieces ? 'grid' : 'none';
    });
    const bar = document.querySelector('.cartbar');
    if (bar) {
      bar.hidden = !t.pieces;
      if (t.pieces) {
        const n = bar.querySelector('[data-cb-n]'), tot = bar.querySelector('[data-cb-tot]');
        if (n) n.textContent = t.pieces + ' قطعة';
        if (tot) tot.textContent = Math.round(t.total).toLocaleString('en-US') + ' ج.م';
      }
    }
  }

  function toast(msg, ok) {
    let el = document.querySelector('.toast');
    if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); }
    el.innerHTML = (ok ? '<span class="ok">✓</span> ' : '') + msg;
    el.classList.add('on');
    clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove('on'); }, 2200);
  }

  function header() {
    const hdr = document.querySelector('.top'); if (!hdr) return;
    let last = window.scrollY;
    window.addEventListener('scroll', function () {
      const y = window.scrollY;
      if (y > 60 && y > last) hdr.classList.add('hide'); else hdr.classList.remove('hide');
      last = y;
    }, { passive: true });
    const b = document.querySelector('.burger'), nav = document.querySelector('.nav');
    if (b && nav) b.addEventListener('click', function () { nav.classList.toggle('open'); });
    const here = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav a').forEach(function (a) {
      if (a.getAttribute('href') === here) a.classList.add('on');
    });
  }

  /* bottom tab bar + cart bar, injected on every customer page */
  function chrome(active) {
    if (!document.querySelector('.tabbar')) {
      const nav = document.createElement('nav');
      nav.className = 'tabbar';
      nav.innerHTML = TABS.map(function (t) {
        if (t.mid) return '<a class="mid' + (active === 'cart' ? ' on' : '') + '" href="' + t.href + '" aria-label="السلة">' +
          '<span class="bump">' + ICON.cart + '<b class="bump-count" data-bump-count style="display:none">0</b></span></a>';
        return '<a class="' + (t.id === active ? 'on' : '') + '" href="' + t.href + '">' + t.icon + t.label + '</a>';
      }).join('');
      document.body.appendChild(nav);
    }
    if (!document.querySelector('.cartbar')) {
      const a = document.createElement('a');
      a.className = 'cartbar'; a.href = 'cart.html'; a.hidden = true;
      a.innerHTML = '<span class="cb-n" data-cb-n>0 قطعة</span><span class="cb-cta">عرض السلة ‹</span><span class="cb-tot" data-cb-tot>0 ج.م</span>';
      document.body.appendChild(a);
    }
    prefetch();
    badge();
  }

  function prefetch() {
    if (prefetch.done) return; prefetch.done = true;
    document.addEventListener('pointerdown', function (e) {
      const a = e.target && e.target.closest ? e.target.closest('a[href]') : null; if (!a) return;
      const href = a.getAttribute('href');
      if (!href || href.charAt(0) === '#' || /^(https?:|mailto:|tel:)/.test(href)) return;
      if (document.querySelector('link[rel=prefetch][href="' + href + '"]')) return;
      const l = document.createElement('link'); l.rel = 'prefetch'; l.href = href; document.head.appendChild(l);
    }, { passive: true });
  }

  function card(p) {
    const fav = (window.GogoFav && GogoFav.has(p.id)) ? ' on' : '';
    const old = p.oldPrice ? '<span class="old">' + p.oldPrice + ' ج.م</span>' : '';
    const rating = p.rating ? '<div class="rating"><svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.3 6.9.8-5 4.7 1.3 6.8L12 17.8 5.9 20.6 7.2 13.8 2.2 9.1l6.9-.8z"/></svg><span>' + p.rating + '</span>' + (p.reviews ? '<i>(' + p.reviews + ')</i>' : '') + '</div>' : '';
    return '<article class="pcard" id="' + p.id + '" data-id="' + p.id + '">' +
      '<div class="phead"><div class="nm">' + p.nameAr + '</div><div class="en">' + p.name + '</div></div>' +
      '<div class="ph">' +
        '<button class="heart' + fav + '" data-fav="' + p.id + '" aria-label="المفضلة"><svg viewBox="0 0 24 24"><path d="M12 20s-7-4.35-7-9a4 4 0 017-2.65A4 4 0 0119 11c0 4.65-7 9-7 9z"/></svg></button>' +
        (p.rating ? '<div class="ratepill"><svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.3 6.9.8-5 4.7 1.3 6.8L12 17.8 5.9 20.6 7.2 13.8 2.2 9.1l6.9-.8z"/></svg><span>' + p.rating + '</span></div>' : '') +
        '<a class="phlink" href="menu.html#' + p.id + '"><img src="' + p.image + '" alt="' + p.nameAr + '" loading="lazy" width="800" height="800"></a>' +
      '</div>' +
      '<div class="body">' +
        rating +
        '<div class="foot">' +
          '<div class="price">' + old + '<span data-price>' + p.price + '</span><span class="cur">ج.م</span></div>' +
          '<button class="plus" data-add="' + p.id + '" aria-label="أضف للسلة"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button>' +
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
        GogoStore.add(b.getAttribute('data-add'), 'regular', 1);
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

  return { badge: badge, toast: toast, header: header, chrome: chrome, card: card,
           wireCards: wireCards, wireFav: wireFav, fav: GogoFav };
})();
