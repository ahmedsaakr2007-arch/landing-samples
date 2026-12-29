/* 3RD Street store - one data layer shared by the customer site and the dashboard */
const GogoStore = (() => {
  const K = {
    cart: '3rdstreet_cart_v2',
    orders: '3rdstreet_orders_v1',
    products: '3rdstreet_products_v5',
    settings: '3rdstreet_settings_v2',
    customer: '3rdstreet_customer_v1',
    banners: '3rdstreet_banners_v2',
    bannersEn: '3rdstreet_banners_en_v2'
  };
  let catalog = null;
  const CK = '3rdstreet_catalog_v6';

  const read = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch (e) { return d; } };
  const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));

  /* the catalogue is cached on the device: the first visit pays for the network,
     every page after it draws from the cache straight away and refreshes behind
     the scenes, so a tap never waits for the server */
  function cached() {
    try {
      const c = JSON.parse(localStorage.getItem(CK));
      if (c && c.products && c.products.length && c.settings) return c;
    } catch (e) {}
    return null;
  }

  function merge(base, savedProducts, savedSettings, cloudRows, bannersEn, cloudProducts) {
    const rows = cloudRows || [];
    const siteRow = rows.filter(function (r) { return r.id === 'site-settings'; })[0] || null;
    const slides = rows.filter(function (r) { return r.id !== 'site-settings'; });
    const settings = Object.assign({}, base.settings, savedSettings || {});
    if (siteRow) {
      settings.motionOff = String(siteRow.title_ar || '').trim() === 'off';
      /* the English banner copy travels in the same record, so a visitor sees
         what the shop typed instead of what their own browser remembers */
      const blob = String(siteRow.sub_ar || '').trim();
      if (blob.charAt(0) === '{') {
        try {
          const map = JSON.parse(blob);
          if (map && typeof map === 'object') {
            const en = map.en || (Object.keys(map).some(function (k) { return k.indexOf('b-') === 0; }) ? map : null);
            if (en) bannersEn = Object.assign({}, bannersEn || {}, en);
            if (map.shop && typeof map.shop === 'object') Object.assign(settings, map.shop);
          }
        } catch (e) {}
      }
    }
    /* the shop reads its products from the same table the dashboard writes:
       a price, an availability switch or a description changed in the
       dashboard shows here on the next load. Anything the database does not
       carry (the English description, the search aliases, the photo when the
       row has none) stays as the catalogue file has it, and if the database
       cannot be reached at all the file is used untouched. */
    function withCloud(rows) {
      const baseProducts = base.products || [];
      if (!rows || !rows.length) return baseProducts;
      const byId = {};
      rows.forEach(function (r) { if (r && r.id) byId[r.id] = r; });
      const catIds = (base.categories || []).map(function (c) { return c.id; });
      const known = {};
      const out = baseProducts.map(function (p) {
        const c = byId[p.id];
        if (!c) return p;
        known[p.id] = 1;
        return Object.assign({}, p, {
          name: c.name || p.name,
          price: (c.price == null ? p.price : c.price),
          mini: (c.mini == null ? p.mini : c.mini),
          oldPrice: c.oldPrice || p.oldPrice,
          available: (c.available === undefined || c.available === null ? p.available : !!c.available),
          desc: c.desc || p.desc,
          image: (function (cand) {
            /* a database row may only point at this product's own shop photo;
               anything else (a stock file, another product's picture) is ignored */
            const own = 'images/products/menu/' + p.id;
            return (cand && cand.indexOf(own) === 0 && /\.(png|webp|jpg|jpeg)$/i.test(cand)) ? cand : p.image;
          })(c.image),
          tag: c.tag || p.tag,
          category: (c.category && catIds.indexOf(c.category) > -1) ? c.category : p.category
        });
      });
      rows.forEach(function (c) {
        if (!c || !c.id || known[c.id]) return;
        if (c.available === false) return;
        if (!c.name && !c.nameAr) return;
        if (!(c.category && catIds.indexOf(c.category) > -1)) return;
        out.push({
          id: c.id, name: c.name || c.nameAr, nameAr: c.nameAr || '',
          category: c.category, price: (c.price == null ? 0 : c.price),
          mini: (c.mini == null ? c.price : c.mini), oldPrice: c.oldPrice || null,
          desc: c.desc || '', image: c.image || 'images/products/menu/classic-glazed.png',
          tag: c.tag || '', available: true
        });
      });
      return out;
    }
    return {
      products: (cloudProducts && cloudProducts.length) ? withCloud(cloudProducts) : ((savedProducts && savedProducts.length) ? savedProducts : base.products),
      categories: base.categories,
      bundles: base.bundles,
      settings: settings,
      banners: read(K.banners, null) || (slides.length ? slides : null) || base.banners || [],
      bannersEn: bannersEn || {}
    };
  }

  /* the dashboard's motion switch applies to every visitor, so it rides with
     the settings and turns the motion layer off the moment the catalogue lands */
  function applyMotion(c) {
    if (typeof GogoI18N === 'undefined' || !GogoI18N || !GogoI18N.setMotionOff) return;
    try {
      const off = !!(c && c.settings && c.settings.motionOff);
      GogoI18N.setMotionOff(off);
      const s = read(K.settings, null);
      if (s && s.motionOff !== off) { s.motionOff = off; write(K.settings, s); }
    } catch (e) {}
  }

  async function fresh() {
    const res = await fetch('data/products.json?v=20261229z', { cache: 'no-cache' });
    const base = await res.json();
    const savedProducts = read(K.products, null);
    const savedSettings = read(K.settings, null);
    let cloudBanners = null, cloudProducts = null;
    if (typeof GogoCloud !== 'undefined') {
      try { cloudBanners = await GogoCloud.banners(); } catch (e) { GogoCloud.error = e; }
      try { cloudProducts = await GogoCloud.products(); } catch (e) { GogoCloud.error = e; }
    }
    return merge(base, savedProducts, savedSettings, cloudBanners && cloudBanners.length ? cloudBanners : null, read(K.bannersEn, {}), cloudProducts);
  }

  let refreshing = null;
  function refresh() {
    if (refreshing) return refreshing;
    refreshing = fresh().then(function (next) {
      const before = JSON.stringify(catalog);
      catalog = next;
      try { write(CK, next); } catch (e) {}
      applyMotion(next);
      if (before !== JSON.stringify(next)) document.dispatchEvent(new CustomEvent('3rdstreet:catalog'));
      return next;
    }).catch(function () { return catalog; }).then(function (v) { refreshing = null; return v; });
    return refreshing;
  }

  async function load(force) {
    if (catalog && !force) return catalog;
    const hit = cached();
    if (hit) {
      catalog = hit;
      applyMotion(hit);
      refresh();                     /* background: the page is already drawn */
      return catalog;
    }
    catalog = await fresh();
    try { write(CK, catalog); } catch (e) {}
    applyMotion(catalog);
    return catalog;
  }

  const product = (id) => (catalog ? catalog.products.find(p => p.id === id) : null);

  function getCart() { return read(K.cart, { items: [], bundle: null }); }
  function setCart(c) { write(K.cart, c); document.dispatchEvent(new CustomEvent('cart:change')); }
  function add(id, size, qty) {
    size = size || 'regular'; qty = qty || 1;
    const c = getCart();
    const line = c.items.find(i => i.id === id && i.size === size);
    if (line) line.qty += qty; else c.items.push({ id: id, size: size, qty: qty });
    setCart(c);
  }
  function setQty(id, size, qty) {
    const c = getCart();
    const line = c.items.find(i => i.id === id && i.size === size);
    if (!line) return;
    line.qty = qty;
    c.items = c.items.filter(i => i.qty > 0);
    setCart(c);
  }
  function removeLine(id, size) {
    const c = getCart();
    c.items = c.items.filter(i => !(i.id === id && i.size === size));
    setCart(c);
  }
  function setBundle(bundleId) {
    const c = getCart();
    c.bundle = c.bundle === bundleId ? null : bundleId;
    setCart(c);
  }
  function clearCart() { setCart({ items: [], bundle: null }); }

  function totals() {
    const c = getCart(); const s = catalog.settings;
    let subtotal = 0, pieces = 0;
    c.items.forEach(i => {
      const p = product(i.id); if (!p) return;
      const unit = i.size === 'mini' ? (p.mini || p.price) : p.price;
      subtotal += unit * i.qty; pieces += i.qty;
    });
    let bundle = null;
    if (c.bundle) {
      bundle = catalog.bundles.find(b => b.id === c.bundle);
      if (bundle && bundle.price) { subtotal += bundle.price; pieces += bundle.pieces; }
    }
    /* no minimum order: an order only needs something in the cart.
       free delivery is a switch in the dashboard, not a hard-coded rule */
    const freeOn = s.freeDeliveryEnabled !== false;
    /* the fee is charged unless the shop has switched free delivery on and the order is above its threshold */
    const delivery = (subtotal === 0) ? 0 : ((freeOn && subtotal >= s.freeDeliveryOver) ? 0 : s.deliveryFee);
    return { subtotal: subtotal, delivery: delivery, total: subtotal + delivery, pieces: pieces, bundle: bundle,
             freeOn: freeOn, canOrder: subtotal > 0 };
  }

  function getOrders() { return read(K.orders, []); }
  function getCustomer() { return read(K.customer, null); }
  function saveCustomer(c) { if (c && c.phone) write(K.customer, c); }
  // order numbers must stay unique: a plain millisecond tail repeats every 1000 seconds
  function nextOrderNo(orders) {
    for (let i = 0; i < 40; i++) {
      const n = 'GG-' + String(Date.now()).slice(-5) + Math.floor(Math.random() * 10);
      if (!orders.some(o => o.no === n)) return n;
    }
    return 'GG-' + String(Date.now()).slice(-5) + Math.floor(Math.random() * 10);
  }
  /* build an order without touching storage: nothing is saved and the cart is
     not cleared until the shop's server has accepted it */
  function buildOrder(customer, payment, gift) {
    const t = totals(); const c = getCart();
    if (!t.canOrder) throw new Error('minimum');
    const lines = c.items.map(i => {
      const p = product(i.id);
      return { id: i.id, name: p.name, nameEn: p.name, nameAr: p.nameAr, size: i.size, qty: i.qty,
               unit: i.size === 'mini' ? (p.mini || p.price) : p.price };
    });
    if (t.bundle) lines.push({ id: t.bundle.id, name: t.bundle.name, size: '', qty: 1, unit: t.bundle.price || 0 });
    const no = nextOrderNo(getOrders());
    const pay = payment || {};
    return { no: no, id: 'ord-' + Date.now() + '-' + Math.floor(Math.random() * 900 + 100), createdAt: new Date().toISOString(),
             customer: customer, lines: lines, subtotal: t.subtotal, delivery: t.delivery,
             total: t.total, pieces: t.pieces, payment: pay.method || 'cod', paymentRef: pay.ref || '',
             gift: (gift && gift.on) ? { on: true, from: gift.from || '', to: gift.to || '', message: gift.message || '' } : null,
             status: 'new' };
  }
  /* only call this once the server has accepted the order */
  function commitOrder(order) {
    saveCustomer(order.customer);
    const orders = getOrders();
    orders.unshift(order); write(K.orders, orders);
    clearCart();
  }
  function updateOrder(id, patch) {
    const orders = getOrders().map(o => o.id === id ? Object.assign({}, o, patch) : o);
    write(K.orders, orders);
  }

  function saveBannersLocal(rows) { write(K.banners, rows); if (catalog) catalog.banners = rows; }
  function saveBannersEn(map) { write(K.bannersEn, map || {}); if (catalog) catalog.bannersEn = map || {}; }
  function saveProducts(list) { write(K.products, list); catalog.products = list; }
  /* mutate in place: the dashboard holds a reference to this object and reads
     the values back when it pushes them to the server */
  function saveSettings(s) { write(K.settings, s); catalog.settings = Object.assign(catalog.settings || {}, s); return catalog.settings; }
  function resetProducts() { localStorage.removeItem(K.products); localStorage.removeItem(K.settings); catalog = null; }

  const PAY_LABELS = { cod: { ar: 'كاش عند الاستلام', en: 'Cash on delivery' },
                       instapay: { ar: 'إنستاباي', en: 'InstaPay' },
                       vodafone: { ar: 'فودافون كاش', en: 'Vodafone Cash' } };
  const uiLang = () => ((typeof GogoI18N !== 'undefined' && GogoI18N) ? GogoI18N.lang() : 'ar');
  function payLabel(id) { const m = PAY_LABELS[id] || PAY_LABELS.cod; return m[uiLang()] || m.ar; }
  function payLabelAr(id) { const m = PAY_LABELS[id] || PAY_LABELS.cod; return m.ar; }

  function lineName(l) {
    const p = product(l.id);
    return (p && p.name) ? p.name : (l.nameEn || l.name);
  }
  function whatsappLink(order) {
    const s = catalog.settings;
    const lines = order.lines.map(l => '- ' + lineName(l) + (l.size === 'mini' ? ' (ميني)' : '') + ' × ' + l.qty + ' = ' + (l.unit * l.qty) + ' ج').join('\n');
    const msg = 'طلب جديد من موقع 3RD Street\n' +
      'رقم الطلب: ' + order.no + '\n\n' + lines + '\n\n' +
      'الإجمالي: ' + order.subtotal + ' ج\nالتوصيل: ' + order.delivery + ' ج\nالمطلوب: ' + order.total + ' ج\n\n' +
      'الاسم: ' + order.customer.name + '\nالموبايل: ' + order.customer.phone + '\n' +
      'العنوان: ' + order.customer.area + ' — ' + order.customer.address + '\n' +
      (order.customer.notes ? 'ملاحظات: ' + order.customer.notes + '\n' : '') +
      'الدفع: ' + payLabelAr(order.payment) + (order.paymentRef ? ' — رقم العملية: ' + order.paymentRef : '') +
      (order.gift ? '\n\nهدية 🎁\nمن: ' + order.gift.from + '\nإلى: ' + order.gift.to + (order.gift.message ? '\nرسالة الكارت: ' + order.gift.message : '') : '');
    if (!s.whatsapp) return 'https://ig.me/m/' + (s.instagram || '3sdonuts');
    return 'https://wa.me/' + s.whatsapp + '?text=' + encodeURIComponent(msg);
  }

  return { load: load, catalog: function () { return catalog; }, product: product, getCart: getCart, setCart: setCart, add: add, setQty: setQty,
           removeLine: removeLine, setBundle: setBundle, clearCart: clearCart, totals: totals,
           getOrders: getOrders, getCustomer: getCustomer, saveCustomer: saveCustomer,
           buildOrder: buildOrder, commitOrder: commitOrder, updateOrder: updateOrder,
           saveBannersLocal: saveBannersLocal, saveBannersEn: saveBannersEn,
           saveProducts: saveProducts, saveSettings: saveSettings, resetProducts: resetProducts,
           whatsappLink: whatsappLink, lineName: lineName, payLabel: payLabel, payLabelAr: payLabelAr, keys: K };
})();
