/* ============================================================
   Ladies Shop — store front
   ============================================================ */

(function () {
  'use strict';

  const CART_KEY = 'ladiesShop.cart.v1';
  const app = document.getElementById('app');
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  /* ---------------- helpers ---------------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const money = n => LS.money(n);
  const fbUrl = () => 'https://www.facebook.com/profile.php?id=' + encodeURIComponent(LS.settings.facebookId);
  const messengerUrl = text => 'https://m.me/' + encodeURIComponent(LS.settings.facebookId) + (text ? '?text=' + encodeURIComponent(text) : '');
  const waUrl = text => 'https://wa.me/' + LS.settings.whatsapp.number + (text ? '?text=' + encodeURIComponent(text) : '');

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  function priceHtml(p, cls) {
    if (p.sale && p.price) {
      return '<span class="price ' + (cls || '') + '">' + money(p.sale) + '</span><span class="price-old">' + money(p.price) + '</span>';
    }
    if (p.price) return '<span class="price ' + (cls || '') + '">' + money(p.price) + '</span>';
    return '<span class="price ask ' + (cls || '') + '">السعر عند الطلب</span>';
  }

  function badgeFor(p) {
    if (p.sale && p.price) return 'خصم';
    return p.badge || '';
  }

  /* ---------------- cart ---------------- */
  function cart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { return []; }
  }
  function saveCart(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    renderCartCount();
  }
  function cartCount() { return cart().reduce((n, i) => n + i.qty, 0); }
  function cartTotal() {
    return cart().reduce((sum, i) => {
      const p = LS.product(i.id);
      if (!p) return sum;
      const unit = p.sale || p.price || 0;
      return sum + unit * i.qty;
    }, 0);
  }
  function addToCart(id, size, colour, qty) {
    const items = cart();
    const key = i => i.id === id && i.size === size && i.colour === colour;
    const found = items.find(key);
    if (found) found.qty = Math.min(9, found.qty + qty);
    else items.push({ id, size, colour, qty });
    saveCart(items);
  }

  function renderCartCount() {
    const n = cartCount();
    [document.getElementById('cartCount'), document.getElementById('cartCountMobile')].forEach(el => {
      if (!el) return;
      el.textContent = n;
      el.hidden = n === 0;
    });
  }

  /* ---------------- cart drawer ---------------- */
  const drawer = document.getElementById('drawer');
  const backdrop = document.getElementById('drawerBackdrop');

  function openDrawer() {
    drawer.classList.add('open');
    backdrop.classList.add('open');
    document.body.classList.add('no-scroll');
    renderDrawer();
  }
  function closeDrawer() {
    drawer.classList.remove('open');
    backdrop.classList.remove('open');
    document.body.classList.remove('no-scroll');
  }

  function cartItemHtml(item, compact) {
    const p = LS.product(item.id);
    if (!p) return '';
    const unit = p.sale || p.price;
    return '<div class="cart-item">' +
      '<img src="' + esc(p.image) + '" alt="' + esc(p.name) + '" loading="lazy">' +
      '<div>' +
        '<div class="nm">' + esc(p.name) + '</div>' +
        '<div class="opts">' + (item.size ? 'مقاس ' + esc(item.size) : 'مقاس واحد') + ' · ' + esc(item.colour) + '</div>' +
        '<div class="qty" data-id="' + esc(item.id) + '" data-size="' + esc(item.size || '') + '" data-colour="' + esc(item.colour) + '">' +
          '<button data-act="dec" aria-label="أقل">−</button>' +
          '<input value="' + item.qty + '" readonly aria-label="الكمية">' +
          '<button data-act="inc" aria-label="أكتر">+</button>' +
        '</div>' +
        (compact ? '' : '<div class="rm" data-act="rm">شيلها من السلة</div>') +
      '</div>' +
      '<div style="text-align:end">' + (unit ? '<div class="price" style="font-size:14px">' + money(unit * item.qty) + '</div>' : '<div class="card-sub">السعر عند الطلب</div>') + '</div>' +
    '</div>';
  }

  function renderDrawer() {
    const items = cart();
    const body = document.getElementById('drawerBody');
    const foot = document.getElementById('drawerFoot');
    if (!items.length) {
      body.innerHTML = '<div class="empty"><h3>السلة فاضية</h3><p>اختاري موديل من الأقسام وابدأي التسوق.</p></div>';
      foot.innerHTML = '<a class="btn block" href="#/shop">اتفرجي على المنتجات</a>';
      return;
    }
    body.innerHTML = items.map(i => cartItemHtml(i)).join('');
    const total = cartTotal();
    foot.innerHTML =
      '<div class="totals">' +
        '<div><span>عدد القطع</span><span>' + cartCount() + '</span></div>' +
        '<div class="grand"><span>الإجمالي</span><span>' + (total ? money(total) : 'السعر عند الطلب') + '</span></div>' +
      '</div>' +
      '<a class="btn block" href="#/checkout">إتمام الطلب</a>' +
      '<a class="btn ghost block" href="#/cart">عرض السلة</a>';
  }

  document.addEventListener('click', e => {
    const q = e.target.closest('.qty [data-act]');
    if (q) {
      const box = q.closest('.qty');
      const id = box.dataset.id, size = box.dataset.size, colour = box.dataset.colour;
      const items = cart();
      const it = items.find(i => i.id === id && String(i.size || '') === String(size) && i.colour === colour);
      if (!it) return;
      if (q.dataset.act === 'inc') it.qty = Math.min(9, it.qty + 1);
      if (q.dataset.act === 'dec') it.qty = Math.max(1, it.qty - 1);
      saveCart(items);
      renderDrawer();
      if (location.hash.indexOf('#/cart') === 0 || location.hash.indexOf('#/checkout') === 0) route();
      return;
    }
    const rm = e.target.closest('[data-act="rm"]');
    if (rm) {
      const box = rm.closest('.cart-item');
      const qb = box.querySelector('.qty');
      const items = cart().filter(i => !(i.id === qb.dataset.id && String(i.size || '') === String(qb.dataset.size) && i.colour === qb.dataset.colour));
      saveCart(items);
      renderDrawer();
      if (location.hash.indexOf('#/cart') === 0 || location.hash.indexOf('#/checkout') === 0) route();
    }
  });

  /* ---------------- product card ---------------- */
  let eagerBudget = 8;
  function cardHtml(p, i) {
    const sizes = p.sizes ? p.sizes.concat(p.sizesOff || []).sort((a, b) => a - b) : [];
    const off = p.sizesOff || [];
    const badge = badgeFor(p);
    return '<article class="card reveal d' + ((i % 4) + 1) + '">' +
      '<a class="card-media" href="#/p/' + esc(p.id) + '" aria-label="' + esc(p.name) + '">' +
        (badge ? '<span class="badge' + (badge === 'حسب الطلب' ? ' sold' : '') + '">' + esc(badge) + '</span>' : '') +
        '<img src="' + esc(p.image) + '" alt="' + esc(p.name) + '" loading="' + (eagerBudget-- > 0 ? 'eager' : 'lazy') + '" decoding="async">' +
        '<span class="quick">اعرضي المنتج</span>' +
      '</a>' +
      '<div class="card-body">' +
        '<a href="#/p/' + esc(p.id) + '"><h3 class="card-title">' + esc(p.name) + '</h3></a>' +
        '<div class="dots">' + p.colours.map(c => '<span class="dot" style="background:' + esc(c.hex) + '" title="' + esc(c.name) + '"></span>').join('') +
          '<span class="card-sub">' + p.colours.map(c => c.name).join(' · ') + '</span></div>' +
        (sizes.length ? '<div class="sizes-row">' + sizes.map(s => '<span class="size-chip' + (off.indexOf(s) >= 0 ? ' off' : '') + '">' + s + '</span>').join('') + '</div>' : '<div class="card-sub">مقاس واحد</div>') +
        '<div class="price-row">' + priceHtml(p) + '</div>' +
      '</div>' +
    '</article>';
  }

  /* ---------------- pages ---------------- */
  function heroHtml() {
    return '<section class="hero">' +
      '<div class="hero-media" id="heroMedia"><img src="assets/hero.jpg" alt="من جوّه محل Ladies Shop" fetchpriority="high"></div>' +
      '<div class="wrap hero-inner">' +
        '<div class="hero-copy">' +
          '<span class="eyebrow">' + esc(LS.settings.offersBar) + '</span>' +
          '<h1><span class="line"><span>شياكتك</span></span><span class="line"><span>تكمل من هنا</span></span></h1>' +
          '<p class="lead">هيلز وشنط وأطقم متناسقة من المحل نفسه. اختاري المقاس واللون، وإحنا نجهّزلك الطلب — والدفع عند الاستلام.</p>' +
          '<div class="hero-cta">' +
            '<a class="btn" href="#/shop">اتفرجي على الجديد <span class="arw">←</span></a>' +
            '<a class="btn ghost" href="#/c/heels">هيلز</a>' +
          '</div>' +
          '<div class="hero-meta">' +
            '<div><strong>37 – 41</strong>المقاسات المتاحة</div>' +
            '<div><strong>دفع عند الاستلام</strong>تدفعي لما يوصلك</div>' +
            '<div><strong>6 أكتوبر</strong>المحل في مدينة 6 أكتوبر</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</section>';
  }

  function trustHtml() {
    return '<section class="trust">' +
      '<div><svg viewBox="0 0 24 24"><path d="M3 7h18v10H3z"/><path d="M7 17v-4h10v4"/></svg><div><strong>دفع عند الاستلام</strong><span>تدفعي لما الطلب يوصلك</span></div></div>' +
      '<div><svg viewBox="0 0 24 24"><path d="M4 6h16v9H4z"/><path d="M8 19h8"/></svg><div><strong>متاح توصيل</strong><span>التفاصيل على الرسايل</span></div></div>' +
      '<div><svg viewBox="0 0 24 24"><path d="M12 4v16M7 8h10"/></svg><div><strong>مقاسات 37 لـ 41</strong><span>وكل موديل بلونه</span></div></div>' +
    '</section>';
  }

  function catsHtml() {
    return '<section class="section tight"><div class="wrap">' +
      '<div class="section-head reveal">' +
        '<div><h2>تسوقي حسب القسم</h2><p>خمسة أقسام، وكل موديل بمقاساته وألوانه.</p></div>' +
        '<a class="link-arrow" href="#/shop">كل المنتجات <span class="arw">←</span></a>' +
      '</div>' +
      '<div class="cats">' +
        LS.CATEGORIES.map((c, i) => {
          const inCat = LS.visible().filter(p => p.cat === c.slug);
          const seen = {};
          const dots = [];
          inCat.forEach(p => p.colours.forEach(col => { if (!seen[col.hex]) { seen[col.hex] = 1; dots.push(col.hex); } }));
          return '<a class="cat reveal d' + (i + 1) + '" href="#/c/' + c.slug + '">' +
            '<span class="arw">←</span>' +
            '<span><span class="name">' + esc(c.name) + '</span>' +
            '<span class="cat-dots">' + dots.slice(0, 6).map(h => '<i style="background:' + esc(h) + '"></i>').join('') + '</span></span>' +
            '<span class="count">' + inCat.length + ' موديل</span>' +
          '</a>';
        }).join('') +
      '</div>' +
    '</div></section>';
  }

  function newArrivalsHtml() {
    const items = LS.visible().slice(0, 8);
    return '<section class="section"><div class="wrap">' +
      '<div class="section-head reveal">' +
        '<div><h2>وصل حديثًا</h2><p>آخر اللي نزل المحل — موديلات رأس السنة والكولكشن الجديد.</p></div>' +
        '<a class="link-arrow" href="#/shop">شوفي الكل <span class="arw">←</span></a>' +
      '</div>' +
      '<div class="grid">' + items.map(cardHtml).join('') + '</div>' +
    '</div></section>';
  }

  function offerHtml() {
    return '<section class="section tight"><div class="wrap">' +
      '<div class="offer-band reveal">' +
        '<div><h2>عروض مستمرة مبتتنهيش</h2><p>' + esc(LS.settings.offersNote) + '</p></div>' +
        '<a class="btn light" href="#/shop">شوفي كل المنتجات <span class="arw">←</span></a>' +
      '</div>' +
    '</div></section>';
  }

  function aboutHtml() {
    return '<section class="section soft"><div class="wrap about">' +
      '<div class="about-media reveal">' +
        '<img src="assets/interior.jpg" alt="جوّه محل Ladies Shop" loading="lazy">' +
        '<img src="assets/storefront.jpg" alt="واجهة محل Ladies Shop" loading="lazy">' +
      '</div>' +
      '<div class="reveal d1">' +
        '<span class="eyebrow">من جوّه المحل</span>' +
        '<h2 style="margin-top:16px">رفوف بيضا وموديلات ملوّنة</h2>' +
        '<p>المحل في مدينة 6 أكتوبر، والرفوف مليانة هيلز وشنط وسنيكرز وسليبرز. بنختار الموديلات بنفسنا وبننزّل الجديد كل فترة.</p>' +
        '<ul>' +
          '<li>كل موديل بنعرضه بمقاساته من 37 لـ 41 وبلونه.</li>' +
          '<li>الطلب من الموقع أو برسالة على فيسبوك — إنتي تختاري.</li>' +
          '<li>الدفع عند الاستلام، وتأكيد المقاس والسعر على الرقم اللي تكتبيه.</li>' +
        '</ul>' +
        '<div style="margin-top:28px;display:flex;gap:12px;flex-wrap:wrap">' +
          '<a class="btn" href="' + fbUrl() + '" target="_blank" rel="noopener">كلمينا على فيسبوك</a>' +
          (LS.settings.whatsapp.enabled ? '<a class="btn ghost" href="' + waUrl() + '" target="_blank" rel="noopener">واتساب</a>' : '') +
        '</div>' +
      '</div>' +
    '</div></section>';
  }

  function homeHtml() {
    return heroHtml() + trustHtml() + catsHtml() + newArrivalsHtml() + offerHtml() + aboutHtml();
  }

  /* ---------- shop ---------- */
  const shopState = { cat: '', q: '', size: '', sort: 'new' };

  function shopHtml(slug) {
    shopState.cat = slug || '';
    const cat = LS.CATEGORIES.find(c => c.slug === slug);
    const title = cat ? cat.name : 'كل المنتجات';
    const sub = cat ? cat.desc : 'هيلز، شنط، أطقم، سنيكرز وسليبرز — كل موديل بمقاساته وألوانه.';
    return '<section class="wrap page-head">' +
        '<div class="crumbs"><a href="#/">الرئيسية</a><span>/</span><span>' + esc(title) + '</span></div>' +
        '<h1>' + esc(title) + '</h1>' +
        '<p>' + esc(sub) + '</p>' +
      '</section>' +
      '<section class="wrap" style="padding-bottom:80px">' +
        '<div class="filters">' +
          '<div class="chips" id="catChips">' +
            '<a class="chip' + (!slug ? ' active' : '') + '" href="#/shop">الكل</a>' +
            LS.CATEGORIES.map(c => '<a class="chip' + (slug === c.slug ? ' active' : '') + '" href="#/c/' + c.slug + '">' + esc(c.name) + '</a>').join('') +
          '</div>' +
          '<div class="filter-right">' +
            '<label class="search-field"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>' +
              '<input id="shopSearch" type="search" placeholder="ابحثي عن موديل..." value="' + esc(shopState.q) + '"></label>' +
            '<select class="sort" id="shopSort">' +
              '<option value="new">الأحدث</option>' +
              '<option value="price-asc">السعر: من الأقل</option>' +
              '<option value="price-desc">السعر: من الأعلى</option>' +
            '</select>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin:22px 0 18px;flex-wrap:wrap">' +
          '<div class="chips" id="sizeChips">' +
            '<span class="card-sub" style="align-self:center;margin-inline-end:4px">المقاس:</span>' +
            LS.ALL_SIZES.map(s => '<button class="chip" data-size="' + s + '">' + s + '</button>').join('') +
          '</div>' +
          '<div class="card-sub" id="resultCount"></div>' +
        '</div>' +
        '<div class="grid" id="shopGrid"></div>' +
      '</section>';
  }

  function renderShopGrid() {
    const grid = document.getElementById('shopGrid');
    if (!grid) return;
    let items = LS.visible();
    if (shopState.cat) items = items.filter(p => p.cat === shopState.cat);
    if (shopState.q) {
      const q = shopState.q.trim();
      items = items.filter(p => (p.name + ' ' + LS.catName(p.cat)).indexOf(q) >= 0);
    }
    if (shopState.size) items = items.filter(p => p.sizes && p.sizes.indexOf(Number(shopState.size)) >= 0);
    if (shopState.sort === 'price-asc') items = items.slice().sort((a, b) => (a.sale || a.price || 1e9) - (b.sale || b.price || 1e9));
    if (shopState.sort === 'price-desc') items = items.slice().sort((a, b) => (b.sale || b.price || -1) - (a.sale || a.price || -1));

    const count = document.getElementById('resultCount');
    if (count) count.textContent = items.length + ' موديل';

    if (!items.length) {
      grid.innerHTML = '<div class="empty" style="grid-column:1/-1"><h3>مفيش نتايج هنا</h3><p>جرّبي قسم تاني أو شيلية فلتر المقاس.</p></div>';
      return;
    }
    grid.innerHTML = items.map(cardHtml).join('');
    observeReveals();
  }

  function bindShop() {
    const search = document.getElementById('shopSearch');
    if (search) {
      search.addEventListener('input', e => { shopState.q = e.target.value; renderShopGrid(); });
    }
    const sort = document.getElementById('shopSort');
    if (sort) {
      sort.value = shopState.sort;
      sort.addEventListener('change', e => { shopState.sort = e.target.value; renderShopGrid(); });
    }
    document.querySelectorAll('#sizeChips [data-size]').forEach(btn => {
      if (String(shopState.size) === btn.dataset.size) btn.classList.add('active');
      btn.addEventListener('click', () => {
        shopState.size = String(shopState.size) === btn.dataset.size ? '' : btn.dataset.size;
        document.querySelectorAll('#sizeChips [data-size]').forEach(b => b.classList.toggle('active', b.dataset.size === shopState.size));
        renderShopGrid();
      });
    });
    renderShopGrid();
  }

  /* ---------- product page ---------- */
  function productHtml(id) {
    const p = LS.product(id);
    if (!p) return '<section class="wrap page-head"><h1>المنتج مش موجود</h1><p><a class="link-arrow" href="#/shop">ارجعي للمنتجات</a></p></section>';
    const sizes = p.sizes || [];
    const off = p.sizesOff || [];
    const firstSize = sizes.find(s => off.indexOf(s) < 0) || '';
    const related = LS.visible().filter(x => x.cat === p.cat && x.id !== p.id).slice(0, 4);

    return '<section class="wrap pdp">' +
      '<div>' +
        '<div class="crumbs"><a href="#/">الرئيسية</a><span>/</span><a href="#/c/' + p.cat + '">' + esc(LS.catName(p.cat)) + '</a><span>/</span><span>' + esc(p.name) + '</span></div>' +
        '<div class="pdp-media reveal"><img src="' + esc(p.image) + '" alt="' + esc(p.name) + '"></div>' +
      '</div>' +
      '<div class="pdp-info reveal d1">' +
        '<div class="dots">' + p.colours.map(c => '<span class="dot" style="background:' + esc(c.hex) + '"></span>').join('') +
          '<span class="card-sub">' + esc(LS.catName(p.cat)) + '</span></div>' +
        '<h1>' + esc(p.name) + '</h1>' +
        '<div class="pdp-price">' + priceHtml(p) + '</div>' +
        '<p class="card-sub" style="max-width:46ch">' + esc(p.desc || '') + '</p>' +

        '<div class="opt-block">' +
          '<div class="label">اللون <span id="chosenColour">' + esc(p.colours[0].name) + '</span></div>' +
          '<div class="opt-colours" id="colourPicker">' +
            p.colours.map((c, i) => '<button class="opt-colour' + (i === 0 ? ' selected' : '') + '" data-colour="' + esc(c.name) + '">' +
              '<span class="dot" style="background:' + esc(c.hex) + '"></span>' + esc(c.name) + '</button>').join('') +
          '</div>' +
        '</div>' +

        (sizes.length ?
        '<div class="opt-block">' +
          '<div class="label">المقاس <span>' + (off.length ? 'مقاسات نافدة: ' + off.join('، ') : 'كل المقاسات متاحة') + '</span></div>' +
          '<div class="opt-sizes" id="sizePicker">' +
            sizes.map(s => '<button class="opt-size' + (String(firstSize) === String(s) ? ' selected' : '') + '" data-size="' + s + '"' + (off.indexOf(s) >= 0 ? ' disabled' : '') + '>' + s + '</button>').join('') +
          '</div>' +
        '</div>' : '<div class="opt-block"><div class="label">المقاس <span>مقاس واحد</span></div></div>') +

        '<div class="opt-block">' +
          '<div class="label">الكمية</div>' +
          '<div class="qty" id="pdpQty"><button data-act="dec" aria-label="أقل">−</button><input value="1" readonly aria-label="الكمية"><button data-act="inc" aria-label="أكتر">+</button></div>' +
        '</div>' +

        '<div class="pdp-actions">' +
          '<button class="btn" id="addBtn">أضيفي للسلة</button>' +
          '<a class="btn ghost" href="' + messengerUrl('مرحبا، عايزة أستفسر عن ' + p.name) + '" target="_blank" rel="noopener">اسألي على فيسبوك</a>' +
        '</div>' +
        (LS.settings.whatsapp.enabled ? '<a class="btn ghost block" style="margin-top:10px" href="' + waUrl('مرحبا، عايزة أستفسر عن ' + p.name) + '" target="_blank" rel="noopener">اسألي على واتساب</a>' : '') +

        '<div class="pdp-note"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 7h18v10H3z"/><path d="M7 17v-4h10v4"/></svg>' +
          '<span>الدفع عند الاستلام. بعد الطلب بنأكد المقاس والسعر والتوصيل على الرقم اللي تكتبيه.</span></div>' +

        '<div class="pdp-facts">' +
          '<details open><summary>المقاسات والألوان</summary><p>' +
            (sizes.length ? 'المقاسات المتاحة: ' + sizes.filter(s => off.indexOf(s) < 0).join('، ') + '.' : 'المقاس واحد.') +
            ' الألوان: ' + p.colours.map(c => c.name).join('، ') + '.</p></details>' +
          '<details><summary>التوصيل والدفع</summary><p>الدفع عند الاستلام. تفاصيل التوصيل والرسوم بتتأكد على الرسالة قبل ما نبعت.</p></details>' +
          '<details><summary>مش عارفة مقاسك؟</summary><p>ابعتيلي رسالة على فيسبوك وقوليلي مقاسك المعتاد وإحنا نساعدك تختاري.</p></details>' +
        '</div>' +
      '</div>' +
    '</section>' +
    (related.length ? '<section class="section soft"><div class="wrap">' +
      '<div class="section-head reveal"><div><h2>من نفس القسم</h2></div><a class="link-arrow" href="#/c/' + p.cat + '">شوفي الكل <span class="arw">←</span></a></div>' +
      '<div class="grid">' + related.map(cardHtml).join('') + '</div>' +
    '</div></section>' : '');
  }

  function bindProduct(id) {
    const p = LS.product(id);
    if (!p) return;
    let colour = p.colours[0].name;
    const sizes = p.sizes || [];
    const off = p.sizesOff || [];
    let size = sizes.find(s => off.indexOf(s) < 0) || '';

    document.querySelectorAll('#colourPicker .opt-colour').forEach(b => {
      b.addEventListener('click', () => {
        colour = b.dataset.colour;
        document.querySelectorAll('#colourPicker .opt-colour').forEach(x => x.classList.toggle('selected', x === b));
        const lbl = document.getElementById('chosenColour');
        if (lbl) lbl.textContent = colour;
      });
    });
    document.querySelectorAll('#sizePicker .opt-size').forEach(b => {
      b.addEventListener('click', () => {
        size = Number(b.dataset.size);
        document.querySelectorAll('#sizePicker .opt-size').forEach(x => x.classList.toggle('selected', x === b));
      });
    });
    const qtyBox = document.getElementById('pdpQty');
    if (qtyBox) {
      const input = qtyBox.querySelector('input');
      qtyBox.querySelector('[data-act="inc"]').addEventListener('click', () => { input.value = Math.min(9, Number(input.value) + 1); });
      qtyBox.querySelector('[data-act="dec"]').addEventListener('click', () => { input.value = Math.max(1, Number(input.value) - 1); });
    }
    const addBtn = document.getElementById('addBtn');
    if (addBtn) addBtn.addEventListener('click', () => {
      const qty = Number((qtyBox && qtyBox.querySelector('input').value) || 1);
      addToCart(p.id, size, colour, qty);
      toast('اتضاف للسلة ✓');
      openDrawer();
    });
  }

  /* ---------- cart page ---------- */
  function cartPageHtml() {
    const items = cart();
    if (!items.length) {
      return '<section class="wrap page-head"><div class="crumbs"><a href="#/">الرئيسية</a><span>/</span><span>السلة</span></div><h1>السلة</h1></section>' +
        '<section class="wrap" style="padding-bottom:100px"><div class="empty"><h3>السلة فاضية</h3><p>اختاري موديل وابدأي.</p><p style="margin-top:20px"><a class="btn" href="#/shop">اتفرجي على المنتجات</a></p></div></section>';
    }
    const total = cartTotal();
    return '<section class="wrap page-head"><div class="crumbs"><a href="#/">الرئيسية</a><span>/</span><span>السلة</span></div><h1>سلة التسوق</h1><p>' + cartCount() + ' قطعة في السلة.</p></section>' +
      '<section class="wrap checkout" style="padding-top:0">' +
        '<div class="form-card"><h2>القطع</h2><p class="hint">تقدري تغيّري الكمية أو تشيلي قطعة.</p>' + items.map(i => cartItemHtml(i)).join('') + '</div>' +
        '<div class="summary"><h3>ملخص الطلب</h3>' +
          '<div class="totals"><div><span>عدد القطع</span><span>' + cartCount() + '</span></div>' +
          '<div class="grand"><span>الإجمالي</span><span>' + (total ? money(total) : 'السعر عند الطلب') + '</span></div></div>' +
          (total ? '' : '<p class="card-sub" style="margin-top:12px">الأسعار لسه مش منزّلة على الموقع — بنأكدها معاك على الرسالة قبل الشحن.</p>') +
          '<a class="btn block" style="margin-top:18px" href="#/checkout">إتمام الطلب</a>' +
          '<a class="btn ghost block" style="margin-top:10px" href="#/shop">كمّلي تسوق</a>' +
        '</div>' +
      '</section>';
  }

  /* ---------- checkout ---------- */
  function checkoutHtml() {
    const items = cart();
    if (!items.length) { location.hash = '#/cart'; return ''; }
    const total = cartTotal();
    return '<section class="wrap checkout">' +
      '<div>' +
        '<div class="crumbs"><a href="#/">الرئيسية</a><span>/</span><a href="#/cart">السلة</a><span>/</span><span>إتمام الطلب</span></div>' +
        '<h1 style="font-size:clamp(24px,3vw,34px);margin-bottom:6px">إتمام الطلب</h1>' +
        '<p class="card-sub" style="margin-bottom:24px">اكتبي بياناتك وإحنا نأكد الطلب على الموبايل.</p>' +
        '<form id="checkoutForm" novalidate>' +
          '<div class="form-card">' +
            '<h2>بيانات التوصيل</h2><p class="hint">كل البيانات دي بتوصل لصاحبة المتجر بس.</p>' +
            '<div class="field" id="f-name"><label for="cName">الاسم بالكامل</label><input id="cName" name="name" autocomplete="name" placeholder="مثال: مريم أحمد"><span class="err">اكتبي اسمك بالكامل</span></div>' +
            '<div class="field" id="f-phone"><label for="cPhone">رقم الموبايل</label><input id="cPhone" name="phone" inputmode="tel" autocomplete="tel" placeholder="01xxxxxxxxx"><span class="err">رقم مصري 11 رقم يبدأ بـ 01</span></div>' +
            '<div class="two">' +
              '<div class="field" id="f-city"><label for="cCity">المدينة / المحافظة</label><input id="cCity" name="city" placeholder="مثال: 6 أكتوبر"></div>' +
              '<div class="field" id="f-area"><label for="cArea">المنطقة</label><input id="cArea" name="area" placeholder="مثال: الحصري"></div>' +
            '</div>' +
            '<div class="field" id="f-address"><label for="cAddress">العنوان بالتفصيل</label><textarea id="cAddress" name="address" placeholder="اسم الشارع، رقم العمارة، الدور، علامة مميزة"></textarea><span class="err">اكتبي العنوان بالتفصيل</span></div>' +
            '<div class="field"><label for="cNotes">ملاحظات (اختياري)</label><textarea id="cNotes" name="notes" placeholder="أي تفاصيل تخص التوصيل"></textarea></div>' +
          '</div>' +
          '<div class="form-card" style="margin-top:18px">' +
            '<h2>طريقة الدفع</h2><p class="hint">الدفع كاش عند الاستلام.</p>' +
            '<div class="pay-option"><span class="radio"></span><div><strong>الدفع عند الاستلام</strong><small>تدفعي لما الطلب يوصلك</small></div></div>' +
          '</div>' +
          '<button class="btn block" type="submit" style="margin-top:18px">تأكيد الطلب</button>' +
          '<p class="card-sub" style="margin-top:12px;text-align:center">بالضغط على تأكيد الطلب، صاحبة المتجر بتوصلها بياناتك وتكلمك تأكد المقاس والسعر.</p>' +
        '</form>' +
      '</div>' +
      '<div class="summary"><h3>ملخص الطلب</h3>' +
        items.map(i => cartItemHtml(i, true)).join('') +
        '<div class="totals" style="margin-top:14px"><div><span>عدد القطع</span><span>' + cartCount() + '</span></div>' +
        '<div class="grand"><span>الإجمالي</span><span>' + (total ? money(total) : 'السعر عند الطلب') + '</span></div></div>' +
        (total ? '' : '<p class="card-sub" style="margin-top:12px">السعر بيتأكد على الموبايل قبل الشحن.</p>') +
      '</div>' +
    '</section>';
  }

  function bindCheckout() {
    const form = document.getElementById('checkoutForm');
    if (!form) return;
    form.addEventListener('submit', e => {
      e.preventDefault();
      const val = id => document.getElementById(id).value.trim();
      const name = val('cName'), phone = val('cPhone'), city = val('cCity'), area = val('cArea'), address = val('cAddress'), notes = val('cNotes');
      let ok = true;
      const mark = (field, good) => {
        const el = document.getElementById(field);
        if (!el) return;
        el.classList.toggle('invalid', !good);
        if (!good) ok = false;
      };
      mark('f-name', name.length >= 3);
      mark('f-phone', /^01[0125][0-9]{8}$/.test(phone.replace(/\s|-/g, '')));
      mark('f-address', address.length >= 8);
      if (!ok) {
        const first = form.querySelector('.field.invalid');
        if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      const items = cart().map(i => {
        const p = LS.product(i.id);
        return {
          id: i.id,
          name: p ? p.name : i.id,
          size: i.size || '',
          colour: i.colour,
          qty: i.qty,
          unit: (p && (p.sale || p.price)) || 0,
          image: p ? p.image : ''
        };
      });
      const order = LS.addOrder({
        items,
        total: items.reduce((s, i) => s + (i.unit || 0) * i.qty, 0),
        customer: { name, phone, city: city + (area ? ' - ' + area : ''), address, notes }
      });
      saveCart([]);
      location.hash = '#/done/' + order.id;
    });
  }

  /* ---------- order done ---------- */
  function doneHtml(id) {
    const order = LS.order(id);
    if (!order) return '<section class="wrap page-head"><h1>الطلب مش موجود</h1><p><a class="link-arrow" href="#/shop">ارجعي للمنتجات</a></p></section>';
    const text = LS.orderText(order);
    return '<section class="wrap done-card">' +
      '<div class="tick"><svg viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg></div>' +
      '<h1>وصلنا طلبك</h1>' +
      '<p class="order-no">رقم الطلب: <strong>' + esc(order.id) + '</strong></p>' +
      '<p style="margin-top:18px;color:var(--ink-soft)">صاحبة المتجر هتكلمك على <strong>' + esc(order.customer.phone) + '</strong> تأكد المقاس والسعر والتوصيل.</p>' +
      '<div class="panel">' +
        order.items.map(i => '<div style="display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid var(--line);font-size:14px">' +
          '<span><span style="font-weight:700">' + esc(i.name) + '</span><br>' +
            '<span style="color:var(--muted);font-size:12.5px">' + (i.size ? 'مقاس ' + esc(i.size) : 'مقاس واحد') + ' &middot; ' + esc(i.colour) + ' &middot; عدد ' + i.qty + '</span></span>' +
          '<span style="white-space:nowrap">' + (i.unit ? money(i.unit * i.qty) : 'السعر عند الطلب') + '</span></div>').join('') +
        '<div class="totals" style="margin-top:14px"><div class="grand"><span>الإجمالي</span><span>' + (order.total ? money(order.total) : 'السعر عند الطلب') + '</span></div></div>' +
      '</div>' +
      '<div class="done-actions">' +
        '<a class="btn" href="' + messengerUrl(text) + '" target="_blank" rel="noopener">ابعتي الطلب على فيسبوك</a>' +
        (LS.settings.whatsapp.enabled ? '<a class="btn ghost" href="' + waUrl(text) + '" target="_blank" rel="noopener">ابعتي على واتساب</a>' : '') +
        '<button class="btn ghost" id="copyOrder">انسخي تفاصيل الطلب</button>' +
      '</div>' +
      '<p class="card-sub" style="margin-top:20px">لو حصل خطأ في الطلب، ابعتيلي رسالة على فيسبوك برقم الطلب.</p>' +
    '</section>';
  }

  function bindDone() {
    const btn = document.getElementById('copyOrder');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const id = location.hash.split('/').pop();
      const order = LS.order(id);
      if (!order) return;
      const text = LS.orderText(order);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => toast('اتنسخ ✓'), () => toast('مش قادر أنسخ — اختاري النص يدوي'));
      } else {
        const ta = document.createElement('textarea');
        ta.value = text; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); toast('اتنسخ ✓'); } catch (e) { toast('مش قادر أنسخ'); }
        document.body.removeChild(ta);
      }
    });
  }

  /* ---------------- motion ---------------- */
  let io = null;
  function observeReveals() {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
      return;
    }
    if (!io) {
      io = new IntersectionObserver(entries => {
        entries.forEach(en => {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    }
    document.querySelectorAll('.reveal:not(.in)').forEach(el => io.observe(el));
  }

  const header = document.getElementById('header');
  let lastY = window.scrollY;
  let heroMedia = null;
  function onScroll() {
    const y = window.scrollY;
    if (header) {
      header.classList.toggle('scrolled', y > 8);
      if (y > 160 && y > lastY + 6) header.classList.add('hidden');
      else if (y < lastY - 6 || y < 120) header.classList.remove('hidden');
    }
    if (heroMedia) {
      const shift = Math.min(y * 0.18, 90);
      heroMedia.style.transform = 'translate3d(0,' + shift + 'px,0)';
    }
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------------- router ---------------- */
  function setActiveNav(key) {
    document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('active', a.dataset.nav === key));
  }

  function route() {
    const hash = location.hash || '#/';
    const parts = hash.replace(/^#\/?/, '').split('/');
    const head = parts[0];
    heroMedia = null;
    closeDrawer();
    document.getElementById('mobileNav').classList.remove('open');

    if (head === 'dashboard') { location.href = 'dashboard.html'; return; }

    if (!head) {
      eagerBudget = 8;
      app.innerHTML = homeHtml();
      setActiveNav('home');
      heroMedia = document.getElementById('heroMedia');
      document.body.classList.add('ready');
    } else if (head === 'shop' || head === 'c') {
      eagerBudget = 8;
      app.innerHTML = shopHtml(head === 'c' ? parts[1] : '');
      bindShop();
      setActiveNav(head === 'c' ? parts[1] : 'shop');
      document.body.classList.remove('ready');
      window.scrollTo(0, 0);
    } else if (head === 'p') {
      app.innerHTML = productHtml(parts[1]);
      bindProduct(parts[1]);
      setActiveNav('');
      window.scrollTo(0, 0);
    } else if (head === 'cart') {
      app.innerHTML = cartPageHtml();
      setActiveNav('cart');
      window.scrollTo(0, 0);
    } else if (head === 'checkout') {
      app.innerHTML = checkoutHtml();
      bindCheckout();
      setActiveNav('');
      window.scrollTo(0, 0);
    } else if (head === 'done') {
      app.innerHTML = doneHtml(parts[1]);
      bindDone();
      setActiveNav('');
      window.scrollTo(0, 0);
    } else {
      app.innerHTML = homeHtml();
      setActiveNav('home');
      heroMedia = document.getElementById('heroMedia');
    }
    observeReveals();
    onScroll();
  }

  window.addEventListener('hashchange', route);

  /* ---------------- chrome wiring ---------------- */
  function wireChrome() {
    document.getElementById('cartBtn').addEventListener('click', openDrawer);
    document.getElementById('drawerClose').addEventListener('click', closeDrawer);
    backdrop.addEventListener('click', closeDrawer);
    document.getElementById('menuBtn').addEventListener('click', () => document.getElementById('mobileNav').classList.add('open'));
    document.getElementById('menuClose').addEventListener('click', () => document.getElementById('mobileNav').classList.remove('open'));
    document.getElementById('searchBtn').addEventListener('click', () => {
      location.hash = '#/shop';
      setTimeout(() => { const s = document.getElementById('shopSearch'); if (s) s.focus(); }, 120);
    });
    document.querySelectorAll('#mobileNav a').forEach(a => a.addEventListener('click', () => document.getElementById('mobileNav').classList.remove('open')));

    const s = LS.settings;
    document.getElementById('footerCats').innerHTML = LS.CATEGORIES.map(c => '<li><a href="#/c/' + c.slug + '">' + esc(c.name) + '</a></li>').join('');
    document.getElementById('footerFb').href = fbUrl();
    document.getElementById('footerIg').href = 'https://www.instagram.com/' + encodeURIComponent(s.instagram) + '/';
    document.getElementById('footerTt').href = 'https://www.tiktok.com/@' + encodeURIComponent(s.tiktok);
    document.getElementById('barFb').href = messengerUrl('مرحبا، عايزة أستفسر عن موديل من الموقع');
    if (s.whatsapp.enabled) {
      const wa = document.getElementById('footerWa');
      wa.hidden = false;
      wa.href = waUrl('مرحبا');
    }
    document.getElementById('year').textContent = new Date().getFullYear();
    renderCartCount();
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeDrawer(); document.getElementById('mobileNav').classList.remove('open'); } });
  }

  document.addEventListener('ls:change', () => {
    // لو البيانات اتغيّرت من الداشبورد في تاب تاني، نعيد الرسم
    if (location.hash.indexOf('#/p/') === 0) route();
  });

  wireChrome();
  route();
  window.addEventListener('load', () => document.body.classList.add('ready'));
})();
