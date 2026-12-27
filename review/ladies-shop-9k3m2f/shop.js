/* ============================================================
   Ladies Shop — store front (rebuilt to the approved mockups)
   ============================================================ */

(function () {
  'use strict';

  const CART_KEY = 'ladiesShop.cart.v1';
  const app = document.getElementById('app');
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const money = n => LS.money(n);
  const fbUrl = () => 'https://www.facebook.com/profile.php?id=' + encodeURIComponent(LS.settings.facebookId);
  const messengerUrl = text => 'https://m.me/' + encodeURIComponent(LS.settings.facebookId) + (text ? '?text=' + encodeURIComponent(text) : '');
  const waUrl = text => 'https://wa.me/' + LS.settings.whatsapp.number + (text ? '?text=' + encodeURIComponent(text) : '');

  const ICO = {
    cart: '<svg viewBox="0 0 24 24"><path d="M6 8h12l-1 12H7L6 8z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg>',
    bell: '<svg viewBox="0 0 24 24"><path d="M18 15V10a6 6 0 1 0-12 0v5l-1.5 3h15L18 15z"/><path d="M10 21h4"/></svg>',
    pin: '<svg viewBox="0 0 24 24"><path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-3.6-3.6"/></svg>',
    mic: '<svg viewBox="0 0 24 24"><rect x="9" y="4" width="6" height="10" rx="3"/><path d="M6 12a6 6 0 0 0 12 0M12 18v3"/></svg>',
    filter: '<svg viewBox="0 0 24 24"><path d="M4 7h16M7 12h10M10 17h4"/></svg>',
    sort: '<svg viewBox="0 0 24 24"><path d="M7 4v16M7 4l-3 3M7 4l3 3M17 20V4M17 20l-3-3M17 20l3-3"/></svg>',
    truck: '<svg viewBox="0 0 24 24"><path d="M2 7h11v9H2zM13 10h5l3 3v3h-8z"/><circle cx="6" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/></svg>',
    cash: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/></svg>',
    swap: '<svg viewBox="0 0 24 24"><path d="M4 9h13l-3-3M20 15H7l3 3"/></svg>',
    home: '<svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9z"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.3-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.7-7 9-7 9z"/></svg>',
    grid: '<svg viewBox="0 0 24 24"><path d="M4 6h7v7H4zM13 6h7v7h-7zM4 15h7v5H4zM13 15h7v5h-7z"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="9" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
    trash: '<svg viewBox="0 0 24 24"><path d="M5 7h14M9 7V5h6v2M7 7l1 13h8l1-13"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg>',
    ruler: '<svg viewBox="0 0 24 24"><path d="M3 9h18v6H3z"/><path d="M7 9v3M11 9v3M15 9v3"/></svg>',
    bag: '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2zm5.2 14.1c-.2.6-1.2 1.1-1.7 1.1-.5.1-1 .1-1.7-.1-.4-.1-.9-.3-1.6-.6-2.8-1.2-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 .9-2.2c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6c-.1.2-.3.3-.1.6.2.3.7 1.1 1.5 1.8 1 .9 1.7 1.1 2 1.2.2.1.4.1.6-.1l.9-1c.2-.2.4-.2.6-.1l2 .9c.2.1.4.2.4.3.1.2.1.8-.1 1.4z"/></svg>'
  };

  function toast(msg) {
    toastEl.textContent = I18N.isEn() ? I18N.tr(msg) : msg;
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('on'), 2400);
  }

  /* ---------------- cart ---------------- */
  function cart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { return []; }
  }
  function saveCart(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    renderBadges();
  }
  const cartCount = () => cart().reduce((n, i) => n + i.qty, 0);
  const cartTotal = () => cart().reduce((s, i) => {
    const p = LS.product(i.id);
    return s + (p ? (p.sale || p.price || 0) * i.qty : 0);
  }, 0);
  function addToCart(id, size, colour, qty) {
    const items = cart();
    const hit = items.find(i => i.id === id && i.size === size && i.colour === colour);
    if (hit) hit.qty = Math.min(99, hit.qty + qty); else items.push({ id, size, colour, qty });
    saveCart(items);
  }
  function renderBadges() {
    const n = cartCount();
    document.querySelectorAll('[data-cart-badge]').forEach(el => { el.textContent = n; el.hidden = n === 0; });
  }

  /* بعد الإضافة: العميلة تفضل في صفحتها، والتأكيد يبان في توست + عدّاد السلة */
  function addedFeedback() {
    renderBadges();
    document.querySelectorAll('[data-cart-badge]').forEach(el => {
      el.classList.remove('pulse');
      void el.offsetWidth;
      el.classList.add('pulse');
      setTimeout(() => el.classList.remove('pulse'), 700);
    });
    toast('اتضاف للسلة ✓ · السلة فيها ' + cartCount());
  }

  /* ---------------- price + card ---------------- */
  function priceOf(p) {
    if (!p) return null;
    const v = (p.sale !== null && p.sale !== undefined && p.sale !== '') ? p.sale : p.price;
    if (v === null || v === undefined || v === '') return null;
    const n = Number(v);
    return isNaN(n) ? null : n;
  }
  function priceHtml(p) {
    if (p.sale && p.price) return '<span class="was">' + money(p.price) + '</span><span class="now">' + money(p.sale) + '</span>';
    if (p.price) return '<span class="now">' + money(p.price) + '</span>';
    return '<span class="now ask">السعر عند الطلب</span>';
  }

  let eager = 8;
  function cardHtml(p, i) {
    const sizes = p.sizes ? p.sizes.slice().sort((a, b) => a - b) : [];
    const off = []; /* مفيش حالة نفاد على الديمو */
    const flag = p.badge || '';
    const fav = LS.isFav(p.id);
    return '<article class="card reveal">' +
      '<a class="card-media" href="#/p/' + esc(p.id) + '">' +
        (flag ? '<span class="flag' + (flag === 'الأكثر مبيعًا' ? ' rose' : (flag === 'حسب الطلب' ? ' light' : '')) + '">' + esc(flag) + '</span>' : '') +
        '<img src="' + esc(p.image) + '" alt="' + esc(p.name) + '" loading="' + (eager-- > 0 ? 'eager' : 'lazy') + '">' +
      '</a>' +
      '<button class="heart' + (fav ? ' on' : '') + '" type="button" data-fav="' + esc(p.id) + '" aria-pressed="' + (fav ? 'true' : 'false') + '" aria-label="أضيفي للمفضلة">' + ICO.heart + '</button>' +
      '<div class="card-body">' +
        '<a href="#/p/' + esc(p.id) + '"><h3 class="card-name">' + esc(p.name) + '</h3></a>' +
        '<div class="card-colours">' + p.colours.map(c => '<i style="background:' + esc(c.hex) + '" title="' + esc(c.name) + '"></i>').join('') + '</div>' +
        (p.rating ? '<div class="card-review"><span class="star">★</span> ' + esc(p.rating) + (p.reviews ? ' (' + esc(p.reviews) + ')' : '') + '</div>' : '') +
        '<div class="card-foot"><button class="card-add" type="button" data-qv="' + esc(p.id) + '" aria-label="نظرة سريعة">+</button>' +
          '<div class="card-price">' + priceHtml(p) + '</div></div>' +
        (sizes.length
          ? '<div class="card-sizes"><span class="lbl">مقاسات:</span>' + sizes.map(s => '<span class="' + (off.indexOf(s) >= 0 ? 'off' : '') + '">' + s + '</span>').join('') + '</div>'
          : '<div class="card-sizes"><span class="lbl">مقاس واحد</span></div>') +
      '</div>' +
    '</article>';
  }

  /* ---------------- shared chrome ---------------- */
  function topBar(opts) {
    opts = opts || {};
    return '<div class="top"><div class="shell">' +
      '<div class="top-row">' +
        '<div class="loc">' + ICO.pin + '<div><span>التوصيل إلى</span><strong>' + esc(LS.settings.city) + '</strong></div></div>' +
        '<a class="wordmark" href="#/"><span class="en">Ladies Shop</span><span class="ar">ليدي شوب</span><span class="tag">أناقة تليق بيك</span></a>' +
        '<div class="top-actions">' +
          '<a class="icon-btn" href="#/fav" aria-label="المفضلة">' + ICO.heart + '</a>' +
          '<button class="icon-btn" data-open-cart aria-label="السلة">' + ICO.cart + '<span class="badge-dot" data-cart-badge hidden>0</span></button>' +
          '<button class="icon-btn" type="button" data-open-notifs aria-label="إشعارات">' + ICO.bell + '<span class="badge-dot" data-notif-badge hidden>0</span></button>' +
          '<button class="lang-btn" id="langToggle" type="button" aria-label="Switch language">' + I18N.label() + '</button>' +
        '</div>' +
      '</div>' +
      (opts.search === false ? '' :
      '<div class="search-row">' +
        '<div class="search-field">' + ICO.search + '<input id="topSearch" type="search" placeholder="ابحثي عن شنطة، هيلز، سنيكرز..." value="' + esc(opts.q || '') + '">' + '<button class="mic-btn" type="button" id="micBtn" aria-label="ابحثي بصوتك" hidden>' + ICO.mic + '</button>' + '</div>' +
        '<button class="filter-btn" type="button" data-open-filter aria-label="فلتر">' + ICO.filter + '</button>' +
      '</div>') +
    '</div></div>';
  }

  function tabs(active) {
    const items = [
      { k: 'home', label: 'الرئيسية', ico: ICO.home, href: '#/' },
      { k: 'shop', label: 'التصنيفات', ico: ICO.grid, href: '#/shop' },
      { k: 'cart', label: 'السلة', ico: ICO.cart, href: '#/cart', badge: true },
      { k: 'fav', label: 'المفضلة', ico: ICO.heart, href: '#/fav' },
      { k: 'me', label: 'حسابي', ico: ICO.user, href: '#/shop' }
    ];
    return '<nav class="tabs"><ul>' + items.map(i =>
      '<li><a href="' + i.href + '" class="' + (active === i.k ? 'on' : '') + '">' + i.ico + i.label +
      (i.badge ? '<span class="badge-dot" data-cart-badge hidden>0</span>' : '') + '</a></li>').join('') + '</ul></nav>';
  }

  function trustRow() {
    return '<div class="trust">' +
      '<div>' + ICO.truck + '<strong>شحن سريع</strong><span>التفاصيل على الرسالة</span></div>' +
      '<div>' + ICO.cash + '<strong>دفع عند الاستلام</strong><span>متاح في مصر</span></div>' +
      '<div>' + ICO.swap + '<strong>استبدال المقاس</strong><span>بيتأكد مع صاحبة المتجر</span></div>' +
    '</div>';
  }

  function circles(activeSlug) {
    const vis = LS.visible();
    const list = LS.CATEGORIES.filter(c => vis.some(p => p.cat === c.slug)).map(c => ({ slug: c.slug, name: c.name })).concat([{ slug: 'all', name: 'الكل' }]).reverse();
    return '<div class="circles">' + list.map(c => {
      const on = (activeSlug === c.slug) || (c.slug === 'all' && !activeSlug);
      if (c.slug === 'all') return '<a class="circle' + (on ? ' on' : '') + '" href="#/shop"><span class="ring dark">' + ICO.grid + '</span><span>الكل</span></a>';
      const prod = LS.visible().find(p => p.cat === c.slug);
      return '<a class="circle' + (on ? ' on' : '') + '" href="#/c/' + c.slug + '">' +
        '<span class="ring">' + (prod ? '<img src="' + esc(prod.image) + '" alt="">' : '') + '</span><span>' + esc(c.name) + '</span></a>';
    }).join('') + '</div>';
  }

  /* ---------------- home ---------------- */
  function heroCard() {
    return '<section class="hero-card reveal">' +
      '<div class="img"><img src="assets/hero.jpg" alt="عروض Ladies Shop"></div>' +
      '<div class="copy">' +
        '<span class="pill">✦ تشكيلة جديدة وصلت</span>' +
        '<h2>شنط وهيلز<br><span>تكمل <em>شياكتك</em></span></h2>' +
        '<p class="sub">اختاري ستايلك من ألوان تفرحك — موديلات جديدة نزلت المحل.</p>' +
        '<a class="btn sm dark" href="#/shop">تسوقي الآن ←</a>' +
      '</div>' +
    '</section>';
  }

  /* شريط أسود تحت الأقسام: بيانات المحل الحقيقية، أو عنوان العرض الحقيقي
     اللي صاحبة المتجر تكتبه. مفيش عداد ولا وقت وهمي. */
  function infoBar() {
    const offer = LS.settings.offer;
    if (offer && (offer.title || offer.note)) {
      return '<a class="countdown reveal" href="#/shop">' +
        '<span class="lead"><strong>' + esc(offer.title || offer.note) + '</strong>' +
        (offer.title && offer.note ? '<span>' + esc(offer.note) + '</span>' : '') + '</span>' +
        '<span class="go">‹ شوفي العروض</span>' +
      '</a>';
    }
    return '<a class="countdown reveal" href="tel:' + esc(LS.settings.orderPhone) + '">' +
      '<span class="lead"><strong>المحل في مدينة 6 أكتوبر</strong><span>للاستفسار عن أي موديل</span></span>' +
      '<span class="go" dir="ltr">' + esc(LS.settings.orderPhone) + '</span>' +
    '</a>';
  }

  function homeHtml() {
    const items = LS.visible().slice(0, 6);
    return topBar({}) +
      '<div class="shell" style="padding-bottom:24px">' +
        '<div class="stack">' +
          heroCard() +
          trustRow() +
          '<div class="sec-head"><h2>تسوقي حسب</h2><a class="more" href="#/shop">‹ عرض الكل</a></div>' +
          circles('') +
          infoBar() +
          '<div class="sec-head"><h2>وصل حديثاً</h2><a class="more" href="#/shop">‹ عرض الكل</a></div>' +
          '<div class="grid">' + items.map(cardHtml).join('') + '</div>' +
        '</div>' +
      '</div>' + tabs('home');
  }

  /* ---------------- shop ---------------- */
  const state = { cat: '', q: '', size: '', colour: '', sort: 'new' };
  let reopenSheet = false;

  function shopHtml(slug) {
    state.cat = slug || '';
    const cat = LS.CATEGORIES.find(c => c.slug === slug);
    const title = cat ? cat.name : 'المنتجات';
    return topBar({ q: state.q }) +
      '<div class="shell" style="padding-bottom:24px">' +
        '<div style="margin-top:6px">' + circles(slug) + '</div>' +
        '<div class="filter-row">' +
          '<div><h2>' + esc(title) + '</h2><span class="count" id="countLbl"></span></div>' +
          '<div class="chip-btns">' +
            '<button class="chip-btn" id="sortBtn">' + ICO.sort + '<span>الأحدث</span></button>' +
            '<button class="chip-btn" type="button" data-open-filter>' + ICO.filter + 'فلتر</button>' +
          '</div>' +
        '</div>' +
        (slug === 'bags' || slug === 'sets' ? '' :
        '<div class="size-guide"><span class="label">' + ICO.ruler + 'اختاري المقاس:</span></div>' +
        '<div class="size-row" id="sizeRow">' +
          LS.ALL_SIZES.map(s => '<button class="size-pill" data-size="' + s + '">' + s + '</button>').join('') +
        '</div>' +
        '<div class="size-guide" style="margin-top:8px"><button class="link" type="button" data-size-guide>دليل المقاسات</button></div>') +
        '<div class="grid" id="grid" style="margin-top:12px"></div>' +
      '</div>' + tabs('shop');
  }

  function renderGrid() {
    const grid = document.getElementById('grid');
    if (!grid) return;
    let items = LS.visible();
    if (state.cat) items = items.filter(p => p.cat === state.cat);
    if (state.q) items = items.filter(p => (p.name + ' ' + LS.catName(p.cat)).indexOf(state.q.trim()) >= 0);
    if (state.size) items = items.filter(p => !p.sizes || p.sizes.indexOf(Number(state.size)) >= 0);
    if (state.colour) items = items.filter(p => (p.colours || []).some(c => c.name === state.colour));
    /* مفيش ترتيب بالسعر لما مفيش أسعار: الزرار بيختفي بدل ما يبقى زرار بيعمل حاجة ولا حاجة */
    const anyPriced = LS.visible().some(p => priceOf(p) !== null);
    const sortEl = document.getElementById('sortBtn');
    if (sortEl) {
      sortEl.hidden = !anyPriced;
      if (!anyPriced && state.sort !== 'new') state.sort = 'new';
    }
    if (state.sort !== 'new' && anyPriced) {
      /* السعر رقم مش نص، واللي من غير سعر يفضل آخر القائمة في الاتجاهين */
      const dir = state.sort === 'price-asc' ? 1 : -1;
      items = items.slice().sort((a, b) => {
        const pa = priceOf(a), pb = priceOf(b);
        if (pa === null && pb === null) return 0;
        if (pa === null) return 1;
        if (pb === null) return -1;
        return (pa - pb) * dir;
      });
    }
    const lbl = document.getElementById('countLbl');
    if (lbl) lbl.textContent = items.length + ' منتج';
    grid.innerHTML = items.length ? items.map(cardHtml).join('')
      : '<div class="empty" style="grid-column:1/-1"><h3>مفيش نتايج هنا</h3><p>جرّبي قسم تاني أو شيلية فلتر المقاس.</p></div>';
    observe();
  }

  /* الميكروفون: بيظهر بس لو المتصفح بيدعم التعرف على الكلام، وبيبحث بالكلام فعلًا */
  let recog = null;
  function wireMic() {
    const btn = document.getElementById('micBtn');
    if (!btn) return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { btn.hidden = true; return; }
    btn.hidden = false;
    if (btn.dataset.wired) return;
    btn.dataset.wired = '1';
    btn.addEventListener('click', () => {
      if (recog) { try { recog.stop(); } catch (e) {} recog = null; btn.classList.remove('on'); return; }
      recog = new SR();
      recog.lang = I18N.isEn() ? 'en-US' : 'ar-EG';
      recog.interimResults = false;
      recog.maxAlternatives = 1;
      btn.classList.add('on');
      recog.onresult = e => {
        const said = (e.results[0][0].transcript || '').trim();
        if (!said) return;
        state.q = said;
        const inp = document.getElementById('topSearch');
        if (inp) inp.value = said;
        if (location.hash.indexOf('#/shop') === 0 || location.hash.indexOf('#/c/') === 0) renderGrid();
        else location.hash = '#/shop';
      };
      recog.onerror = () => { btn.classList.remove('on'); toast('مش قادر أسمع دلوقتي — اكتبي البحث'); recog = null; };
      recog.onend = () => { btn.classList.remove('on'); recog = null; };
      try { recog.start(); } catch (e) { btn.classList.remove('on'); recog = null; }
    });
  }

  /* البحث شغال من أي صفحة: لو مش في المتجر بنوديه على المتجر بالنتايج */
  function wireSearch() {
    const s = document.getElementById('topSearch');
    if (!s || s.dataset.wired) return;
    s.dataset.wired = '1';
    s.addEventListener('input', e => {
      state.q = e.target.value;
      if (location.hash.indexOf('#/shop') === 0 || location.hash.indexOf('#/c/') === 0) renderGrid();
      else if (state.q.trim()) location.hash = '#/shop';
    });
  }

  function bindShop() {
    const s = document.getElementById('topSearch');
    if (s && !s.dataset.wired) s.addEventListener('input', e => { state.q = e.target.value; renderGrid(); });
    document.querySelectorAll('#sizeRow [data-size]').forEach(b => {
      b.classList.toggle('on', String(state.size) === b.dataset.size);
      b.addEventListener('click', () => {
        state.size = String(state.size) === b.dataset.size ? '' : b.dataset.size;
        document.querySelectorAll('#sizeRow [data-size]').forEach(x => x.classList.toggle('on', x.dataset.size === state.size));
        renderGrid();
      });
    });
    const sortBtn = document.getElementById('sortBtn');
    if (sortBtn) {
      const lbl = state.sort === 'new' ? 'الأحدث' : (state.sort === 'price-asc' ? 'السعر ↑' : 'السعر ↓');
      const span = sortBtn.querySelector('span');
      if (span) span.textContent = I18N.isEn() ? I18N.tr(lbl) : lbl;
    }
    if (sortBtn) sortBtn.addEventListener('click', () => {
      state.sort = state.sort === 'new' ? 'price-asc' : (state.sort === 'price-asc' ? 'price-desc' : 'new');
      sortBtn.querySelector('span').textContent = I18N.tr(state.sort === 'new' ? 'الأحدث' : (state.sort === 'price-asc' ? 'السعر ↑' : 'السعر ↓'));
      renderGrid();
    });
    renderGrid();
  }

  /* ---------------- product ---------------- */
  function productHtml(id) {
    const p = LS.product(id);
    if (!p) return topBar({ search: false }) + '<div class="shell"><div class="empty"><h3>المنتج مش موجود</h3><p><a href="#/shop">ارجعي للمنتجات</a></p></div></div>' + tabs('shop');
    const sizes = p.sizes || [];
    const off = []; /* مفيش حالة نفاد على الديمو */
    const first = sizes.find(s => off.indexOf(s) < 0) || '';
    const related = LS.visible().filter(x => x.cat === p.cat && x.id !== p.id).slice(0, 4);
    return topBar({ search: false }) +
      '<div class="shell" style="padding-bottom:24px">' +
        '<div class="crumbs"><a href="#/">الرئيسية</a>/<a href="#/c/' + p.cat + '">' + esc(LS.catName(p.cat)) + '</a>/<span>' + esc(p.name) + '</span></div>' +
        '<div class="pdp">' +
          '<div>' +
            '<div class="pdp-media viewer reveal" id="viewer">' +
              '<div class="viewer-stage" id="viewerStage">' +
                '<img src="' + esc(p.image) + '" alt="' + esc(p.name) + '" id="viewerImg" draggable="false">' +
              '</div>' +
              '<div class="viewer-tools">' +
                '<button type="button" data-zoom="out" aria-label="تصغير">−</button>' +
                '<span class="vzoom" id="vZoom">100%</span>' +
                '<button type="button" data-zoom="in" aria-label="تكبير">+</button>' +
                '<button type="button" data-zoom="reset" aria-label="إرجاع">↺</button>' +
              '</div>' +
            '</div>' +
            '<div class="viewer-note">اسحبي الصورة لتدويرها · كبّري بـ + أو دوسة مزدوجة</div>' +
          '</div>' +
          '<div class="reveal">' +
            '<div class="pdp-head"><h1>' + esc(p.name) + '</h1>' +
              '<button class="pdp-fav' + (LS.isFav(p.id) ? ' on' : '') + '" type="button" data-fav="' + esc(p.id) + '" aria-pressed="' + (LS.isFav(p.id) ? 'true' : 'false') + '" aria-label="أضيفي للمفضلة">' + ICO.heart + '</button></div>' +
            (p.rating ? '<div class="card-review" style="margin-top:4px"><span class="star">★</span> ' + esc(p.rating) + (p.reviews ? ' (' + esc(p.reviews) + ')' : '') + '</div>' : '') +
            '<div class="price-row">' + priceHtml(p) + '</div>' +
            '<p style="font-size:12px;color:var(--muted);margin-top:6px">' + esc(p.desc || '') + '</p>' +
            '<div class="opt-block"><div class="lbl">اللون <span id="lblColour">' + esc(p.colours[0].name) + '</span></div>' +
              '<div class="opt-colours" id="colourPicker">' + p.colours.map((c, i) =>
                '<button class="opt-colour' + (i === 0 ? ' on' : '') + '" data-colour="' + esc(c.name) + '"><i style="background:' + esc(c.hex) + '"></i>' + esc(c.name) + '</button>').join('') + '</div></div>' +
            (sizes.length ?
            '<div class="opt-block"><div class="lbl">المقاس</div>' +
              '<div class="opt-sizes" id="sizePicker">' + sizes.map(s =>
                '<button class="opt-size' + (String(first) === String(s) ? ' on' : '') + '" data-size="' + s + '"' + (off.indexOf(s) >= 0 ? ' disabled' : '') + '>' + s + '</button>').join('') + '</div></div>'
            : '<div class="opt-block"><div class="lbl">المقاس <span>مقاس واحد</span></div></div>') +
            '<div class="opt-block"><div class="lbl">الكمية</div>' +
              '<div class="qty" id="qtyBox"><button data-act="dec">−</button><input value="1" readonly><button data-act="inc">+</button></div></div>' +
            '<div class="pdp-actions">' +
              '<button class="btn rose block" id="addBtn">' + ICO.bag + ' أضيفي للسلة</button>' +
              '<a class="btn ghost block" href="' + messengerUrl('مرحبا، عايزة أستفسر عن ' + p.name) + '" target="_blank" rel="noopener">اسألي على فيسبوك</a>' +
              (LS.settings.whatsapp.enabled ? '<a class="btn green block" href="' + waUrl('مرحبا، عايزة أستفسر عن ' + p.name) + '" target="_blank" rel="noopener">' + ICO.wa + ' اسألي على واتساب</a>' : '') +
            '</div>' +
            '<div class="facts">' +
              '<details open><summary>المقاسات والألوان</summary><p>' + (sizes.length ? '<span>المقاسات: </span>' + sizes.join('، ') + '<span>. </span>' : '<span>مقاس واحد. </span>') + '<span>الألوان: </span>' + p.colours.map(c => '<span>' + esc(c.name) + '</span>').join('<span>، </span>') + '<span>.</span></p></details>' +
              '<details><summary>التوصيل والدفع</summary><p>الدفع عند الاستلام. رسوم التوصيل ومدة الوصول بتتأكد على الرسالة قبل الشحن.</p></details>' +
              '<details><summary>مش عارفة مقاسك؟</summary><p>ابعتيلي رسالة على فيسبوك وقوليلي مقاسك المعتاد وإحنا نساعدك.</p><button class="link-line" type="button" data-size-guide>افتحي دليل المقاسات</button></details>' +
            '</div>' +
          '</div>' +
        '</div>' +
        (related.length ? '<div class="sec-head" style="margin-top:20px"><h2>من نفس القسم</h2><a class="more" href="#/c/' + p.cat + '">عرض الكل ←</a></div><div class="grid">' + related.map(cardHtml).join('') + '</div>' : '') +
      '</div>' + tabs('shop');
  }

  function bindProduct(id) {
    const p = LS.product(id);
    if (!p) return;
    bindViewer();
    let colour = p.colours[0].name;
    let size = (p.sizes || [])[0] || '';
    document.querySelectorAll('#colourPicker .opt-colour').forEach(b => b.addEventListener('click', () => {
      colour = b.dataset.colour;
      document.querySelectorAll('#colourPicker .opt-colour').forEach(x => x.classList.toggle('on', x === b));
      const l = document.getElementById('lblColour'); if (l) l.textContent = colour;
    }));
    document.querySelectorAll('#sizePicker .opt-size').forEach(b => b.addEventListener('click', () => {
      size = Number(b.dataset.size);
      document.querySelectorAll('#sizePicker .opt-size').forEach(x => x.classList.toggle('on', x === b));
    }));
    const box = document.getElementById('qtyBox');
    if (box) {
      const inp = box.querySelector('input');
      box.querySelector('[data-act="inc"]').onclick = () => { inp.value = Math.min(99, +inp.value + 1); };
      box.querySelector('[data-act="dec"]').onclick = () => { inp.value = Math.max(1, +inp.value - 1); };
    }
    const add = document.getElementById('addBtn');
    if (add) add.onclick = () => {
      const q = box ? +box.querySelector('input').value : 1;
      addToCart(p.id, size, colour, q);
      addedFeedback();
    };
  }

  /* ---------------- product viewer ----------------
     صورة واحدة لكل موديل: الشopperة تقدر تلف الصورة بإيديها وتقرّب عليها.
     مش موديل 3D — أول ما توصل صور بزوايا تانية تتحول لعرض دوراني. */
  function bindViewer() {
    const stage = document.getElementById('viewerStage');
    const img = document.getElementById('viewerImg');
    if (!stage || !img) return;
    let scale = 1, rot = 0, tx = 0, ty = 0;
    const clamp = v => Math.min(4, Math.max(1, v));
    const zoomLbl = document.getElementById('vZoom');
    function apply() {
      img.style.transform = 'translate(' + tx + 'px,' + ty + 'px) rotate(' + rot + 'deg) scale(' + scale + ')';
      if (zoomLbl) zoomLbl.textContent = Math.round(scale * 100) + '%';
    }
    function reset() { scale = 1; rot = 0; tx = 0; ty = 0; apply(); }
    const pts = new Map();
    let last = null, pinch = null;
    stage.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, s: scale };
        last = null;
      } else {
        last = { x: e.clientX, y: e.clientY };
      }
      stage.classList.add('dragging');
    });
    stage.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2 && pinch) {
        const [a, b] = [...pts.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        scale = clamp(pinch.s * (d / pinch.d));
        apply();
        return;
      }
      if (!last) return;
      const dx = e.clientX - last.x;
      const dy = e.clientY - last.y;
      last = { x: e.clientX, y: e.clientY };
      if (scale > 1.02) { tx += dx; ty += dy; } else { rot += dx * 0.55; }
      apply();
    });
    function up(e) {
      pts.delete(e.pointerId);
      if (pts.size < 2) pinch = null;
      if (pts.size === 0) { last = null; stage.classList.remove('dragging'); }
      else { const [a] = [...pts.values()]; last = { x: a.x, y: a.y }; }
    }
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', up);
    stage.addEventListener('wheel', e => {
      e.preventDefault();
      scale = clamp(scale * (e.deltaY < 0 ? 1.12 : 0.9));
      if (scale <= 1.02) { tx = 0; ty = 0; }
      apply();
    }, { passive: false });
    stage.addEventListener('dblclick', () => {
      if (scale > 1.02) { reset(); } else { scale = 2.2; apply(); }
    });
    document.querySelectorAll('[data-zoom]').forEach(b => {
      b.onclick = () => {
        const a = b.dataset.zoom;
        if (a === 'in') scale = clamp(scale + 0.4);
        else if (a === 'out') scale = clamp(scale - 0.4);
        else { reset(); return; }
        if (scale <= 1.02) { tx = 0; ty = 0; }
        apply();
      };
    });
    apply();
  }

  /* ---------------- size guide ---------------- */
  const SIZE_CHART = [
    { eu: 35, uk: '2.5', us: '5', cm: '22.2' },
    { eu: 36, uk: '3.5', us: '5.5', cm: '22.9' },
    { eu: 37, uk: '4', us: '6.5', cm: '23.5' },
    { eu: 38, uk: '5', us: '7.5', cm: '24.1' },
    { eu: 39, uk: '6', us: '8.5', cm: '24.8' },
    { eu: 40, uk: '6.5', us: '9', cm: '25.4' },
    { eu: 41, uk: '7.5', us: '9.5', cm: '26.0' },
    { eu: 42, uk: '8', us: '10.5', cm: '26.7' }
  ];
  const sgEl = document.getElementById('sizeGuide');
  const sgBackdrop = document.getElementById('sgBackdrop');
  function openSizeGuide() {
    if (!sgEl) return;
    const body = document.getElementById('sgBody');
    const inShop = LS.ALL_SIZES;
    body.innerHTML = '<div class="sg">' +
        '<h3>دليل المقاسات</h3>' +
        '<p class="sg-sub">المقاسات النسائية — تحويل قياسي بين الأوروبي والبريطاني والأمريكي وطول القدم.</p>' +
        '<table class="sg-table"><thead><tr><th>EU</th><th>UK</th><th>US</th><th>طول القدم (سم)</th></tr></thead><tbody>' +
          SIZE_CHART.map(r => {
            const on = inShop.indexOf(r.eu) >= 0;
            return '<tr class="' + (on ? 'in' : 'out') + '"><td>' + r.eu + (on ? '<span class="sg-tag">متوفر</span>' : '') + '</td><td>' + r.uk + '</td><td>' + r.us + '</td><td>' + r.cm + '</td></tr>';
          }).join('') +
        '</tbody></table>' +
        '<p class="sg-note">المحل بيبيع من 37 لـ 41، والمقاسات التانية في الجدول للمقارنة بس.</p>' +
        '<div class="sg-steps"><div class="sg-h">إزاي تقيسي رجلك في البيت</div><ol>' +
          '<li>حطي ورقة على الأرض والكعب لازق في الحيطة، والوزن على الرجل.</li>' +
          '<li>علّمي أطول صباع، وبعدين قيسي من الكعب للعلامة بالسنتيمتر.</li>' +
          '<li>قارني الطول بالجدول، ولو بين مقاسين خدي الأكبر — أو ابعتيلي مقاسك المعتاد وأنا أساعدك.</li>' +
        '</ol></div>' +
        '<p class="sg-note">الماركات بتفرق نص مقاس أحيانًا، والسنتيمتر هو الأدق.</p>' +
      '</div>';
    if (I18N.isEn()) I18N.translateDom(body);
    sgEl.classList.add('on'); sgBackdrop.classList.add('on'); document.body.classList.add('no-scroll');
  }
  function closeSizeGuide() {
    if (!sgEl) return;
    sgEl.classList.remove('on'); sgBackdrop.classList.remove('on'); document.body.classList.remove('no-scroll');
  }

  /* ---------------- notifications ---------------- */
  const NT_KEY = 'ladiesShop.priceSeen.v1';
  const STATUS_AR = { new: 'تم الاستلام', preparing: 'قيد التجهيز', shipped: 'تم الشحن', delivered: 'تم التوصيل', cancelled: 'ملغي' };
  const ntEl = document.getElementById('notifs');
  const ntBackdrop = document.getElementById('ntBackdrop');
  function seenPrices() { try { return JSON.parse(localStorage.getItem(NT_KEY)) || {}; } catch (e) { return {}; } }
  function notifItems() {
    const out = [];
    LS.orders.slice(0, 6).forEach(o => out.push({ kind: 'order', id: o.id, status: o.status, qty: (o.items || []).reduce((n, i) => n + (i.qty || 1), 0) }));
    const seen = seenPrices();
    LS.favs().forEach(id => {
      const p = LS.product(id);
      if (!p) return;
      const now = p.sale || p.price || 0;
      const was = seen[id];
      if (was && now && now !== was) out.push({ kind: 'price', id: id, name: p.name, was: was, now: now });
    });
    return out;
  }
  function paintNotifBadge() {
    const n = notifItems().length;
    document.querySelectorAll('[data-notif-badge]').forEach(el => { el.textContent = n; el.hidden = n === 0; });
  }
  function openNotifs() {
    if (!ntEl) return;
    const items = notifItems();
    const body = document.getElementById('ntBody');
    body.innerHTML = '<div class="nt">' +
      '<h3>إشعارات</h3>' +
      (items.length
        ? '<div class="nt-list">' + items.map(it => it.kind === 'order'
            ? '<a class="nt-row" href="#/done/' + esc(it.id) + '"><span class="nt-ico">' + ICO.bag + '</span><span class="nt-txt">' +
                '<b>طلب رقم ' + esc(it.id) + '</b><span class="nt-s"><span>' + esc(STATUS_AR[it.status] || STATUS_AR.new) + '</span><span class="nt-dot">·</span><span>' + it.qty + ' قطعة</span></span></span></a>'
            : '<a class="nt-row" href="#/p/' + esc(it.id) + '"><span class="nt-ico">' + ICO.heart + '</span><span class="nt-txt">' +
                '<b>السعر اتغير على ' + esc(it.name) + '</b><span class="nt-s"><span>' + money(it.was) + '</span><span class="nt-dot">→</span><span>' + money(it.now) + '</span></span></span></a>').join('') + '</div>'
        : '<div class="empty" style="padding:22px 6px"><h3>مفيش إشعارات لسه</h3><p>لما تعملي طلب أو يتغير سعر حاجة في المفضلة، هتلاقيها هنا.</p></div>') +
      '</div>';
    // snapshot current prices so a change is only flagged once
    const snap = seenPrices();
    LS.favs().forEach(id => { const p = LS.product(id); if (p) { const v = p.sale || p.price || 0; if (v) snap[id] = v; } });
    try { localStorage.setItem(NT_KEY, JSON.stringify(snap)); } catch (e) {}
    if (I18N.isEn()) I18N.translateDom(body);
    ntEl.classList.add('on'); ntBackdrop.classList.add('on'); document.body.classList.add('no-scroll');
  }
  function closeNotifs() {
    if (!ntEl) return;
    ntEl.classList.remove('on'); ntBackdrop.classList.remove('on'); document.body.classList.remove('no-scroll');
  }

  /* ---------------- favourites ---------------- */
  function paintFav(id, on) {
    document.querySelectorAll('[data-fav="' + id + '"]').forEach(b => {
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function favPageHtml() {
    const items = LS.favs().map(id => LS.product(id)).filter(p => p && p.visible !== false);
    return topBar({ search: false }) +
      '<div class="shell" style="padding-bottom:24px">' +
        '<div class="fav-head"><h2>المفضلة</h2><span class="count">' + items.length + ' منتج</span></div>' +
        (items.length
          ? '<div class="grid">' + items.map(cardHtml).join('') + '</div>'
          : '<div class="empty"><h3>المفضلة فاضية</h3><p>دوسي على القلب في أي منتج وهتلاقيه هنا.</p>' +
            '<p style="margin-top:14px"><a class="btn rose" href="#/shop">اتفرجي على المنتجات</a></p></div>') +
      '</div>' + tabs('fav');
  }

  /* ---------------- filter sheet ---------------- */
  const filterSheet = document.getElementById('filterSheet');
  const filterBackdrop = document.getElementById('filterBackdrop');
  function openFilter() {
    buildFilter();
    filterSheet.classList.add('on');
    filterBackdrop.classList.add('on');
    document.body.classList.add('no-scroll');
    if (I18N.isEn()) I18N.translateDom(filterSheet);
  }
  function closeFilter() {
    filterSheet.classList.remove('on');
    filterBackdrop.classList.remove('on');
    document.body.classList.remove('no-scroll');
  }
  function syncFilters() {
    const grid = document.getElementById('grid');
    if (grid) {
      document.querySelectorAll('#sizeRow [data-size]').forEach(x => x.classList.toggle('on', String(state.size) === x.dataset.size));
      renderGrid();
    }
  }
  function buildFilter() {
    const body = document.getElementById('filterBody');
    if (!body) return;
    const colours = [];
    LS.visible().forEach(p => (p.colours || []).forEach(c => { if (!colours.some(x => x.name === c.name)) colours.push(c); }));
    body.innerHTML =
      '<div class="fgroup"><div class="flbl">القسم</div><div class="fchips">' +
        '<button class="fchip' + (!state.cat ? ' on' : '') + '" type="button" data-fcat="">الكل</button>' +
        LS.CATEGORIES.filter(c => LS.visible().some(p => p.cat === c.slug)).map(c => '<button class="fchip' + (state.cat === c.slug ? ' on' : '') + '" type="button" data-fcat="' + c.slug + '">' + esc(c.name) + '</button>').join('') +
      '</div></div>' +
      '<div class="fgroup"><div class="flbl">المقاس</div><div class="fchips">' +
        LS.ALL_SIZES.map(s => '<button class="fchip' + (String(state.size) === String(s) ? ' on' : '') + '" type="button" data-fsize="' + s + '">' + s + '</button>').join('') +
      '</div></div>' +
      '<div class="fgroup"><div class="flbl">اللون</div><div class="fchips">' +
        colours.map(c => '<button class="fchip' + (state.colour === c.name ? ' on' : '') + '" type="button" data-fcolour="' + esc(c.name) + '"><i style="background:' + esc(c.hex) + '"></i>' + esc(c.name) + '</button>').join('') +
      '</div></div>' +
      '<div class="sheet-foot"><button class="btn ghost" type="button" id="fClear">مسح الفلتر</button>' +
        '<button class="btn rose" type="button" id="fApply">عرض النتائج</button></div>';
    body.querySelectorAll('[data-fcat]').forEach(b => b.onclick = () => {
      const next = b.dataset.fcat;
      if (state.cat !== next) {
        state.cat = next;
        reopenSheet = true;
        const target = next ? '#/c/' + next : '#/shop';
        if (location.hash !== target) { location.hash = target; } else { route(); }
        return;
      }
      buildFilter();
    });
    body.querySelectorAll('[data-fsize]').forEach(b => b.onclick = () => {
      state.size = String(state.size) === b.dataset.fsize ? '' : b.dataset.fsize;
      syncFilters(); buildFilter();
    });
    body.querySelectorAll('[data-fcolour]').forEach(b => b.onclick = () => {
      state.colour = state.colour === b.dataset.fcolour ? '' : b.dataset.fcolour;
      syncFilters(); buildFilter();
    });
    const clear = document.getElementById('fClear');
    if (clear) clear.onclick = () => {
      state.size = ''; state.colour = '';
      if (state.cat) { state.cat = ''; reopenSheet = true; location.hash = '#/shop'; }
      syncFilters(); buildFilter();
    };
    const applyBtn = document.getElementById('fApply');
    if (applyBtn) applyBtn.onclick = () => { closeFilter(); syncFilters(); };
    if (I18N.isEn()) I18N.translateDom(body);
  }

  /* ---------------- quick view ---------------- */
  const qvEl = document.getElementById('quickView');
  const qvBackdrop = document.getElementById('qvBackdrop');
  let qvState = null;
  function openQuickView(id) {
    const p = LS.product(id);
    if (!p || !qvEl) return;
    const sizes = p.sizes || [];
    const off = []; /* مفيش حالة نفاد على الديمو */
    qvState = { id: p.id, colour: p.colours[0].name, size: sizes.find(s => off.indexOf(s) < 0) || '', qty: 1 };
    const body = document.getElementById('qvBody');
    body.innerHTML = '<div class="qv">' +
        '<img class="qv-img" src="' + esc(p.image) + '" alt="' + esc(p.name) + '">' +
        '<div class="qv-in">' +
          '<h3>' + esc(p.name) + '</h3>' +
          '<div class="qv-price' + (p.price || p.sale ? '' : ' ask') + '">' + priceHtml(p) + '</div>' +
          '<div><div class="lbl">اللون</div><div class="fchips" id="qvColours">' + p.colours.map((c, i) =>
            '<button class="fchip' + (i === 0 ? ' on' : '') + '" type="button" data-qc="' + esc(c.name) + '"><i style="background:' + esc(c.hex) + '"></i>' + esc(c.name) + '</button>').join('') + '</div></div>' +
          (sizes.length
            ? '<div><div class="lbl">المقاس</div><div class="fchips" id="qvSizes">' + sizes.map(s =>
                '<button class="fchip' + (String(qvState.size) === String(s) ? ' on' : '') + '" type="button" data-qs="' + s + '"' + (off.indexOf(s) >= 0 ? ' disabled' : '') + '>' + s + '</button>').join('') + '</div></div>'
            : '<div class="lbl">مقاس واحد</div>') +
          '<button class="btn rose block" type="button" id="qvAdd">أضيفي للسلة</button>' +
          '<a class="qv-link" href="#/p/' + esc(p.id) + '">شوفي التفاصيل كاملة</a>' +
        '</div>' +
      '</div>';
    body.querySelectorAll('[data-qc]').forEach(b => b.onclick = () => {
      qvState.colour = b.dataset.qc;
      body.querySelectorAll('[data-qc]').forEach(x => x.classList.toggle('on', x === b));
    });
    body.querySelectorAll('[data-qs]').forEach(b => b.onclick = () => {
      qvState.size = Number(b.dataset.qs);
      body.querySelectorAll('[data-qs]').forEach(x => x.classList.toggle('on', x === b));
    });
    const add = document.getElementById('qvAdd');
    if (add) add.onclick = () => {
      addToCart(qvState.id, qvState.size, qvState.colour, 1);
      closeQuickView();
      addedFeedback();
    };
    if (I18N.isEn()) I18N.translateDom(body);
    qvEl.classList.add('on');
    qvBackdrop.classList.add('on');
    document.body.classList.add('no-scroll');
  }
  function closeQuickView() {
    if (!qvEl) return;
    qvEl.classList.remove('on');
    qvBackdrop.classList.remove('on');
    document.body.classList.remove('no-scroll');
    qvState = null;
  }

  /* ---------------- cart drawer ---------------- */
  const drawer = document.getElementById('drawer');
  const backdrop = document.getElementById('drawerBackdrop');
  function openDrawer() { drawer.classList.add('on'); backdrop.classList.add('on'); document.body.classList.add('no-scroll'); renderDrawer(); if (I18N.isEn()) I18N.translateDom(drawer); }
  function closeDrawer() { drawer.classList.remove('on'); backdrop.classList.remove('on'); document.body.classList.remove('no-scroll'); }

  function lineHtml(item, compact) {
    const p = LS.product(item.id);
    if (!p) return '';
    const unit = p.sale || p.price;
    return '<div class="line-item" style="position:relative">' +
      '<img src="' + esc(p.image) + '" alt="">' +
      '<div>' +
        '<div class="line-head"><span class="nm">' + esc(p.name) + '</span>' + (compact ? '' : '<button class="trash" data-rm="' + esc(item.id) + '|' + esc(item.size || '') + '|' + esc(item.colour) + '">' + ICO.trash + '</button>') + '</div>' +
        '<div><span class="opt"><i style="background:' + esc((p.colours.find(c => c.name === item.colour) || {}).hex || '#ddd') + '"></i>' + esc(item.colour) + '</span>' +
          '<span class="opt">مقاس: ' + (item.size ? esc(item.size) : 'واحد') + '</span></div>' +
        '<div class="row">' +
          '<span class="price">' + (unit ? money(unit * item.qty) : 'السعر عند الطلب') + '</span>' +
          '<span class="stepper" data-k="' + esc(item.id) + '|' + esc(item.size || '') + '|' + esc(item.colour) + '">' +
            '<button data-act="dec">−</button><b>' + item.qty + '</b><button data-act="inc">+</button></span>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function renderDrawer() {
    const items = cart();
    const body = document.getElementById('drawerBody');
    const foot = document.getElementById('drawerFoot');
    if (!items.length) {
      body.innerHTML = '<div class="empty"><h3>السلة فاضية</h3><p>اختاري موديل من الأقسام.</p></div>';
      foot.innerHTML = '<a class="btn rose block" href="#/shop">اتفرجي على المنتجات</a>';
      if (I18N.isEn()) I18N.translateDom(drawer);
      return;
    }
    body.innerHTML = '<div class="panel" style="margin:0">' + items.map(i => lineHtml(i)).join('') + '</div>';
    const total = cartTotal();
    foot.innerHTML = '<div class="sum" style="margin:0"><div class="r"><span>عدد القطع</span><span>' + cartCount() + '</span></div>' +
      '<div class="r total"><span>الإجمالي</span><span><b>' + (total ? money(total) : 'عند الطلب') + '</b></span></div></div>' +
      '<a class="btn rose block" href="#/checkout">إتمام الطلب</a>';
    if (I18N.isEn()) I18N.translateDom(drawer);
  }

  document.addEventListener('click', e => {
    const open = e.target.closest('[data-open-cart]');
    if (open) { e.preventDefault(); openDrawer(); return; }
    const pay = e.target.closest('.pay[data-pay]');
    if (pay) {
      payMethod = pay.dataset.pay;
      document.querySelectorAll('.pay[data-pay]').forEach(b => {
        const on = b === pay;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      return;
    }
    const step = e.target.closest('.stepper [data-act]');
    if (step) {
      const host = step.closest('.stepper');
      const [id, size, colour] = host.dataset.k.split('|');
      const items = cart();
      const it = items.find(i => i.id === id && String(i.size || '') === size && i.colour === colour);
      if (!it) return;
      if (step.dataset.act === 'inc') it.qty = Math.min(99, it.qty + 1);
      if (step.dataset.act === 'dec') it.qty = Math.max(1, it.qty - 1);
      saveCart(items); renderDrawer(); if (location.hash.indexOf('#/cart') === 0) route();
      return;
    }
    const rm = e.target.closest('[data-rm]');
    if (rm) {
      const [id, size, colour] = rm.dataset.rm.split('|');
      saveCart(cart().filter(i => !(i.id === id && String(i.size || '') === size && i.colour === colour)));
      renderDrawer(); if (location.hash.indexOf('#/cart') === 0) route();
    }
  });

  /* ---------------- cart page ---------------- */
  function cartPageHtml() {
    const items = cart();
    const total = cartTotal();
    return '<div class="top"><div class="shell"><div class="top-row">' +
        '<a class="icon-btn plain" href="#/shop" aria-label="رجوع">' + ICO.back + '</a>' +
        '<div style="text-align:center"><h1 style="font-size:17px">إتمام الطلب</h1><span style="font-size:11px;color:var(--muted)">سلة التسوق (' + items.length + ' منتجات)</span></div>' +
        '<a class="wordmark sm" href="#/"><span class="en">Ladies Shop</span><span class="ar">ليدي شوب</span></a>' +
      '</div></div></div>' +
      '<div class="shell" style="padding-bottom:24px">' +
        (items.length ? (
          '<div class="panel"><div class="panel-head"><h2>منتجات السلة <span class="cnt">' + items.length + '</span></h2></div>' +
            items.map(i => lineHtml(i)).join('') + '</div>' +
          '<div class="progress">' + ICO.truck + '<div class="txt"><b>الشحن بيتحدد مع تأكيد الطلب</b><div>رسوم التوصيل ومدة الوصول بتتأكد على الرسالة قبل الشحن.</div></div></div>' +
          deliveryForm() +
          paymentBlock() +
          summaryBlock(total) +
          '<button class="btn green block" disabled style="margin-bottom:8px">' + ICO.wa + ' اطلبي عبر واتساب — بعد تأكيد الرقم</button>' +
          '<button class="btn rose block" id="toCheckout">' + ICO.bag + ' تأكيد الطلب</button>' +
          '<div style="margin-top:12px">' + trustRow() + '</div>'
        ) : '<div class="empty"><h3>السلة فاضية</h3><p>اختاري موديل وابدأي.</p><p style="margin-top:14px"><a class="btn rose" href="#/shop">اتفرجي على المنتجات</a></p></div>') +
      '</div>' + tabs('cart');
  }

  function deliveryForm() {
    return '<div class="panel" id="deliveryPanel"><div class="panel-head"><h2>' + ICO.pin + ' بيانات التوصيل</h2><span class="flag"></span></div>' +
      '<div class="field" id="f-name"><label>الاسم بالكامل</label><div class="wrap-in">' + ICO.user + '<input id="cName" placeholder="مريم أحمد" autocomplete="name"></div><span class="err">اكتبي اسمك بالكامل</span></div>' +
      '<div class="field" id="f-phone"><label>رقم الموبايل</label><div class="wrap-in"><span class="phone-in"><span class="cc"><span class="flag"></span>+20</span></span><input id="cPhone" inputmode="tel" placeholder="0100 123 4567" autocomplete="tel"></div><span class="err">رقم مصري 11 رقم يبدأ بـ 01</span></div>' +
      '<div class="two">' +
        '<div class="field" id="f-city"><label>المحافظة</label><div class="wrap-in">' + ICO.pin + '<input id="cCity" placeholder="القاهرة"></div></div>' +
        '<div class="field"><label>المدينة / المنطقة</label><div class="wrap-in">' + ICO.pin + '<input id="cArea" placeholder="6 أكتوبر"></div></div>' +
      '</div>' +
      '<div class="field" id="f-address"><label>العنوان بالتفصيل</label><textarea id="cAddress" placeholder="12 شارع مصطفى النحاس، عمارة 5، الدور الثالث"></textarea><span class="err">اكتبي العنوان بالتفصيل</span></div>' +
      '<div class="field"><label>ملاحظات (اختياري)</label><textarea id="cNotes" placeholder="أي تفاصيل إضافية عن التوصيل..."></textarea></div>' +
    '</div>';
  }

  /* طرق الدفع: كاش عند الاستلام، فودافون كاش، إنستا باي.
     الديمو مش بيسحب فلوس — رقم/حساب التحويل بيتبعت على الرسالة بعد التأكيد، ومفيش رقم مخترع هنا. */
  let payMethod = 'cod';
  const PAY_METHODS = [
    { k: 'cod', ico: '💵', t: 'الدفع عند الاستلام', s: 'ادفعي كاش عند استلام طلبك' },
    { k: 'vodafone', ico: '📱', t: 'فودافون كاش', s: 'هيوصلك رقم التحويل على الرسالة بعد تأكيد الطلب' },
    { k: 'instapay', ico: '🏦', t: 'إنستا باي', s: 'هيوصلك حساب التحويل على الرسالة بعد تأكيد الطلب' }
  ];
  function payLabel(k) { const m = PAY_METHODS.find(x => x.k === k); return m ? m.t : PAY_METHODS[0].t; }

  function paymentBlock() {
    return '<div class="panel"><div class="panel-head"><h2>طريقة الدفع</h2><span style="font-size:15px">💳</span></div>' +
      PAY_METHODS.map(m => '<button type="button" class="pay' + (payMethod === m.k ? ' on' : '') + '" data-pay="' + m.k + '" aria-pressed="' + (payMethod === m.k ? 'true' : 'false') + '"><span class="radio"></span><span class="ico">' + m.ico + '</span><span class="txt"><strong>' + m.t + '</strong><small>' + m.s + '</small></span></button>').join('') +
      '<div class="pay off"><span class="radio"></span><span class="txt"><strong>بطاقة بنكية</strong><small>قريبًا</small></span></div>' +
    '</div>';
  }

  /* الخصم = فرق السعر الحقيقي اللي المحل حاططه، مش نسبة مخترعة */
  function cartSavings() {
    return cart().reduce((sum, i) => {
      const p = LS.product(i.id);
      const was = p && p.price, now = p && (p.sale || p.price);
      return sum + (was && now && was > now ? (was - now) * i.qty : 0);
    }, 0);
  }

  function summaryBlock(total) {
    return '<div class="sum">' +
      '<div class="r"><span>المجموع الفرعي</span><span>' + (total ? money(total) : 'عند الطلب') + '</span></div>' +
      '<div class="r"><span>الشحن</span><span>بيتأكد على الرسالة</span></div>' +
      (cartSavings() ? '<div class="r"><span>خصم المنتجات</span><span>' + money(cartSavings()) + '</span></div>' : '') +
      '<div class="r total"><span>الإجمالي</span><span><b>' + (total ? money(total) : 'عند الطلب') + '</b><small>بيتأكد مع صاحبة المتجر</small></span></div>' +
    '</div>';
  }

  function bindCartPage() {
    const btn = document.getElementById('toCheckout');
    if (btn) btn.onclick = () => { location.hash = '#/checkout'; };
  }

  /* ---------------- checkout (same blocks, validated) ---------------- */
  function checkoutHtml() {
    if (!cart().length) { location.hash = '#/cart'; return ''; }
    const total = cartTotal();
    return '<div class="top"><div class="shell"><div class="top-row">' +
        '<a class="icon-btn plain" href="#/cart" aria-label="رجوع">' + ICO.back + '</a>' +
        '<div style="text-align:center"><h1 style="font-size:17px">تأكيد الطلب</h1><span style="font-size:11px;color:var(--muted)">خطوة أخيرة</span></div>' +
        '<a class="wordmark sm" href="#/"><span class="en">Ladies Shop</span><span class="ar">ليدي شوب</span></a>' +
      '</div></div></div>' +
      '<div class="shell" style="padding-bottom:24px"><form id="checkoutForm" novalidate>' +
        '<div class="panel"><div class="panel-head"><h2>منتجات السلة <span class="cnt">' + cart().length + '</span></h2></div>' +
          cart().map(i => lineHtml(i, true)).join('') + '</div>' +
        deliveryForm() + paymentBlock() + summaryBlock(total) +
        '<button class="btn rose block" type="submit">' + ICO.bag + ' تأكيد الطلب</button>' +
        '<p style="font-size:10.5px;color:var(--muted);text-align:center;margin-top:8px">بعد التأكيد، صاحبة المتجر بتكلمك تأكد المقاس والسعر والتوصيل.</p>' +
      '</form></div>' + tabs('cart');
  }

  function bindCheckout() {
    const form = document.getElementById('checkoutForm');
    if (!form) return;
    const submitBtn = form.querySelector('button[type="submit"]');
    const submitLabel = submitBtn ? submitBtn.innerHTML : '';
    let saving = false;
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (saving) return;
      const v = id => (document.getElementById(id).value || '').trim();
      const name = v('cName'), phone = v('cPhone'), city = v('cCity'), area = v('cArea'), address = v('cAddress'), notes = v('cNotes');
      let ok = true;
      const mark = (f, good) => { const el = document.getElementById(f); if (!el) return; el.classList.toggle('invalid', !good); if (!good) ok = false; };
      mark('f-name', name.length >= 3);
      mark('f-phone', /^01[0125][0-9]{8}$/.test(phone.replace(/\s|-/g, '')));
      mark('f-address', address.length >= 8);
      if (!ok) { const bad = form.querySelector('.field.invalid'); if (bad) bad.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      const items = cart().map(i => {
        const p = LS.product(i.id);
        return { id: i.id, name: p ? p.name : i.id, size: i.size || '', colour: i.colour, qty: i.qty, unit: (p && (p.sale || p.price)) || 0, image: p ? p.image : '' };
      });
      saving = true;
      if (submitBtn) { submitBtn.disabled = true; submitBtn.innerHTML = 'بيتسجل...'; }
      let order = null;
      try {
        order = LS.addOrder({
          items, total: items.reduce((s, i) => s + i.unit * i.qty, 0), payment: payMethod,
          customer: { name, phone, city: (city || '') + (area ? ' - ' + area : ''), address, notes }
        });
      } catch (err) {
        order = null;
      }
      if (!order) {
        /* الحفظ فشل: السلة بتفضل زي ما هي والعميلة تقدر تحاول تاني */
        saving = false;
        if (submitBtn) { submitBtn.disabled = false; submitBtn.innerHTML = submitLabel; }
        toast('مش قادر أسجل الطلب دلوقتي — السلة زي ما هي، جرّبي تاني');
        return;
      }
      saveCart([]);
      payMethod = 'cod';
      location.hash = '#/done/' + order.id;
    });
  }

  /* ---------------- done ---------------- */
  function doneHtml(id) {
    const order = LS.order(id);
    if (!order) return '<div class="shell"><div class="empty"><h3>الطلب مش موجود</h3></div></div>';
    const text = LS.orderText(order);
    return topBar({ search: false }) +
      '<div class="shell" style="padding-bottom:24px">' +
        '<div class="done">' +
          '<div class="tick">' + ICO.check + '</div>' +
          '<h1>وصلنا طلبك</h1>' +
          '<div class="no">رقم الطلب <b>' + esc(order.id) + '</b></div>' +
          '<div class="no" style="margin-top:6px">الدفع: <b>' + esc(payLabel(order.payment)) + '</b></div>' +
          (order.payment && order.payment !== 'cod' ? '<p style="font-size:11px;color:var(--muted);margin-top:6px">هيوصلك رقم/حساب التحويل على نفس الرقم اللي كتبتيه.</p>' : '') +
          '<p style="font-size:12px;color:var(--muted);margin-top:8px">هنكلمك على ' + esc(order.customer.phone) + ' تأكد المقاس والسعر والتوصيل.</p>' +
        '</div>' +
        '<div class="panel">' + order.items.map(i =>
          '<div style="display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px dashed var(--line-2);font-size:12.5px">' +
            '<span><b>' + esc(i.name) + '</b><br><span style="color:var(--muted);font-size:11px">' + (i.size ? 'مقاس ' + esc(i.size) : 'مقاس واحد') + ' · ' + esc(i.colour) + ' · عدد ' + i.qty + '</span></span>' +
            '<span style="white-space:nowrap">' + (i.unit ? money(i.unit * i.qty) : 'عند الطلب') + '</span></div>').join('') +
          '<div class="r total" style="display:flex;justify-content:space-between;padding-top:10px;font-weight:800"><span>الإجمالي</span><span>' + (order.total ? money(order.total) : 'عند الطلب') + '</span></div>' +
        '</div>' +
        '<div class="actions" style="display:grid;gap:8px">' +
          '<a class="btn rose block" href="' + messengerUrl(text) + '" target="_blank" rel="noopener">ابعتي الطلب على فيسبوك</a>' +
          '<button class="btn ghost block" id="copyOrder">انسخي تفاصيل الطلب</button>' +
        '</div>' +
        '<p style="font-size:10.5px;color:var(--muted);text-align:center;margin-top:10px">لو فيه تعديل، كلمينا على <a href="tel:' + esc(LS.settings.orderPhone) + '" style="font-weight:700;color:var(--ink)">' + esc(LS.settings.orderPhone) + '</a></p>' +
      '</div>' + tabs('cart');
  }

  function bindDone() {
    const b = document.getElementById('copyOrder');
    if (!b) return;
    b.onclick = () => {
      const order = LS.order(location.hash.split('/').pop());
      if (!order) return;
      const text = LS.orderText(order);
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => toast('اتنسخ ✓'), () => toast('مش قادر أنسخ'));
      else toast('مش قادر أنسخ');
    };
  }

  /* ---------------- motion ---------------- */
  let io = null;
  function observe() {
    if (!('IntersectionObserver' in window)) { document.querySelectorAll('.reveal').forEach(e => e.classList.add('in')); return; }
    if (!io) io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll('.reveal:not(.in)').forEach(el => io.observe(el));
  }

  /* ---------------- router ---------------- */
  function route() {
    const hash = location.hash || '#/';
    const parts = hash.replace(/^#\/?/, '').split('/');
    const head = parts[0];
    eager = 8;
    closeDrawer();
    closeFilter(); closeQuickView(); closeSizeGuide(); closeNotifs();
    if (head === 'dashboard') { location.href = 'dashboard.html'; return; }
    if (!head) { app.innerHTML = homeHtml(); }
    else if (head === 'shop' || head === 'c') { app.innerHTML = shopHtml(head === 'c' ? parts[1] : ''); bindShop(); }
    else if (head === 'p') { app.innerHTML = productHtml(parts[1]); bindProduct(parts[1]); }
    else if (head === 'cart') { app.innerHTML = cartPageHtml(); bindCartPage(); }
    else if (head === 'checkout') { app.innerHTML = checkoutHtml(); bindCheckout(); }
    else if (head === 'done') { app.innerHTML = doneHtml(parts[1]); bindDone(); }
    else if (head === 'fav') { app.innerHTML = favPageHtml(); }
    else { app.innerHTML = homeHtml(); }
    wireSearch();
    if (I18N.isEn()) {
      I18N.translateDom(app);
      if (drawer) I18N.translateDom(drawer);
      if (filterSheet) I18N.translateDom(filterSheet);
    }
    wireMic();
    renderBadges();
    paintNotifBadge();
    observe();
    
    if (reopenSheet) { reopenSheet = false; openFilter(); }
    if (head === 'shop' || head === 'c' || head === 'p') window.scrollTo(0, 0);
  }

  window.addEventListener('hashchange', route);
  document.addEventListener('ls:lang', () => {
    if (I18N.isEn()) I18N.translateDom(document.body);
    route();
  });
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('#langToggle');
    if (t) { e.preventDefault(); I18N.toggle(); return; }
    const favBtn = e.target.closest && e.target.closest('[data-fav]');
    if (favBtn) {
      e.preventDefault(); e.stopPropagation();
      const id = favBtn.dataset.fav;
      const on = LS.toggleFav(id);
      paintFav(id, on);
      toast(on ? 'اتضاف للمفضلة ♥' : 'اتشال من المفضلة');
      if (location.hash.indexOf('#/fav') === 0) route();
      return;
    }
    const qvBtn = e.target.closest && e.target.closest('[data-qv]');
    if (qvBtn) { e.preventDefault(); openQuickView(qvBtn.dataset.qv); return; }
    const openF = e.target.closest && e.target.closest('[data-open-filter]');
    if (openF) { e.preventDefault(); openFilter(); return; }
    const sgBtn = e.target.closest && e.target.closest('[data-size-guide]');
    if (sgBtn) { e.preventDefault(); openSizeGuide(); return; }
    const ntBtn = e.target.closest && e.target.closest('[data-open-notifs]');
    if (ntBtn) { e.preventDefault(); openNotifs(); return; }
    const a = e.target.closest && e.target.closest('a[href^="#/"]');
    if (!a) return;
    e.preventDefault();
    const next = a.getAttribute('href');
    if (location.hash === next) route();
    else location.hash = next;
  });

  /* if the page is opened without its trailing slash, relative files would
     resolve one folder up and nothing would load */
  if (!/\/$/.test(location.pathname) && !/\.html$/.test(location.pathname)) {
    location.replace(location.pathname + '/' + location.search + location.hash);
  }
  I18N.applyRoot();
  if (I18N.isEn()) I18N.translateDom(document.body);
  document.getElementById('drawerClose').onclick = closeDrawer;
  backdrop.onclick = closeDrawer;
  const fClose = document.getElementById('filterClose');
  if (fClose) fClose.onclick = closeFilter;
  if (filterBackdrop) filterBackdrop.onclick = closeFilter;
  const qvCloseBtn = document.getElementById('qvClose');
  if (qvCloseBtn) qvCloseBtn.onclick = closeQuickView;
  if (qvBackdrop) qvBackdrop.onclick = closeQuickView;
  const sgCloseBtn = document.getElementById('sgClose');
  if (sgCloseBtn) sgCloseBtn.onclick = closeSizeGuide;
  if (sgBackdrop) sgBackdrop.onclick = closeSizeGuide;
  const ntCloseBtn = document.getElementById('ntClose');
  if (ntCloseBtn) ntCloseBtn.onclick = closeNotifs;
  if (ntBackdrop) ntBackdrop.onclick = closeNotifs;
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    closeDrawer(); closeFilter(); closeQuickView(); closeSizeGuide(); closeNotifs();
  });
  document.addEventListener('ls:change', () => { if (location.hash.indexOf('#/p/') === 0) route(); });

  route();
})();
