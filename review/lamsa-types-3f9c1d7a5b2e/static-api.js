/* Static build shim: serves the same /api/* contract from data/store.json
   and localStorage, so the published build behaves like the Node system
   without a server. Loaded only in the published build (window.__STATIC__). */
(function () {
  if (!window.__STATIC__) return;

  var DATA = null;
  var ORDERS_KEY = 'lamsa_demo_orders';
  var STOCK_KEY = 'lamsa_demo_stock';
  var PROD_KEY = 'lamsa_demo_products';

  function send(code, obj) {
    return new Response(JSON.stringify(obj), { status: code, headers: { 'content-type': 'application/json' } });
  }
  function fail(msg, code) { return send(code || 400, { error: msg }); }

  async function load() {
    if (DATA) return DATA;
    var res = await fetch('data/store.json', { cache: 'no-store' });
    DATA = await res.json();
    var stock = JSON.parse(localStorage.getItem(STOCK_KEY) || '{}');
    DATA.cards.forEach(function (c) {
      c.variants.forEach(function (v) { if (stock[v.id] !== undefined) v.stock = stock[v.id]; });
      c.in_stock = c.variants.some(function (v) { return v.stock > 0; });
    });
    var extra = JSON.parse(localStorage.getItem(PROD_KEY) || '[]');
    extra.forEach(function (c) { if (!DATA.cards.some(function (x) { return x.slug === c.slug; })) DATA.cards.push(c); });
    return DATA;
  }

  function orders() { return JSON.parse(localStorage.getItem(ORDERS_KEY) || '[]'); }
  function saveOrders(list) { localStorage.setItem(ORDERS_KEY, JSON.stringify(list)); }
  function saveStock(id, stock) {
    var m = JSON.parse(localStorage.getItem(STOCK_KEY) || '{}');
    m[id] = stock; localStorage.setItem(STOCK_KEY, JSON.stringify(m));
  }

  function priceCart(items, couponCode) {
    var lines = [], subtotal = 0;
    (Array.isArray(items) ? items : []).forEach(function (it) {
      var qty = Math.max(1, Math.min(20, parseInt(it.qty, 10) || 1));
      var v = null, card = null;
      DATA.cards.forEach(function (c) {
        if (v) return;
        var f = c.variants.find(function (x) { return String(x.id) === String(it.variant_id); });
        if (f) { v = f; card = c; }
      });
      if (!v) throw new Error('منتج غير متوفر');
      if (v.stock < qty) throw new Error('الكمية المتوفرة من ' + card.name + ' هي ' + v.stock);
      var line = v.price_cents * qty;
      subtotal += line;
      lines.push({
        variant_id: v.id, product_id: card.id, slug: card.slug, name: card.name, brand: card.brand,
        label: v.label_ar, swatch: v.swatch_hex, image: card.image, unit_price_cents: v.price_cents,
        qty: qty, line_total_cents: line, stock: v.stock
      });
    });
    var discount = 0, coupon = null, couponError = null;
    if (couponCode) {
      var c = (DATA.coupons || []).find(function (x) { return x.code.toUpperCase() === String(couponCode).trim().toUpperCase() && x.is_active; });
      if (!c) couponError = 'كود الخصم غير صحيح';
      else if (subtotal < c.min_subtotal_cents) couponError = 'الكود لا ينطبق على هذا الطلب';
      else {
        discount = c.kind === 'percent' ? Math.round(subtotal * c.value / 100) : c.value;
        discount = Math.min(discount, subtotal);
        coupon = { code: c.code, kind: c.kind, value: c.value };
      }
    }
    var freeOver = DATA.meta.free_shipping_over_cents, baseShipping = DATA.meta.shipping_cents;
    var shipping = subtotal >= freeOver ? 0 : baseShipping;
    return {
      lines: lines, subtotal_cents: subtotal, discount_cents: discount, shipping_cents: shipping,
      total_cents: subtotal - discount + shipping, coupon: coupon, coupon_error: couponError,
      free_shipping_over_cents: freeOver, currency: DATA.meta.currency
    };
  }

  function filterCards(q) {
    var items = DATA.cards.slice();
    if (q.category) items = items.filter(function (c) { return c.category === q.category; });
    if (q.brand) items = items.filter(function (c) { return c.brand === q.brand; });
    if (q.search) {
      var t = String(q.search).toLowerCase();
      items = items.filter(function (c) {
        return (c.name + ' ' + c.brand + ' ' + (c.description || '')).toLowerCase().indexOf(t) >= 0;
      });
    }
    if (q.max) items = items.filter(function (c) { return c.variants.some(function (v) { return v.price_cents <= parseInt(q.max, 10); }); });
    if (q.in_stock === '1') items = items.filter(function (c) { return c.variants.some(function (v) { return v.stock > 0; }); });
    var sort = q.sort;
    items.sort(function (a, b) {
      if (sort === 'price_asc') return a.price_cents - b.price_cents;
      if (sort === 'price_desc') return b.price_cents - a.price_cents;
      if (sort === 'new') return b.id - a.id;
      return (a.sort_order - b.sort_order) || (a.id - b.id);
    });
    return items;
  }

  async function handle(url, init) {
    var u = new URL(url, location.href);
    var p = u.pathname.replace(/^.*\/api\//, '/api/');
    var method = ((init && init.method) || 'GET').toUpperCase();
    var body = {};
    try { body = init && init.body ? JSON.parse(init.body) : {}; } catch (e) { body = {}; }
    await load();

    if (p === '/api/meta' && method === 'GET') return send(200, DATA.meta);

    if (p === '/api/products' && method === 'GET') {
      var q = {};
      u.searchParams.forEach(function (v, k) { q[k] = v; });
      var items = filterCards(q);
      return send(200, { count: items.length, items: items });
    }
    if (p.indexOf('/api/products/') === 0 && method === 'GET') {
      var slug = decodeURIComponent(p.slice('/api/products/'.length));
      var card = DATA.cards.find(function (c) { return c.slug === slug; });
      if (!card) return fail('المنتج غير موجود', 404);
      return send(200, Object.assign({}, DATA.details[slug], card, { related: filterCards({category:card.category}).filter(function(c){return c.slug!==slug;}).slice(0,4) }));
    }
    if (p === '/api/cart/price' && method === 'POST') {
      try { return send(200, priceCart(body.items, body.coupon)); }
      catch (e) { return fail(e.message, 400); }
    }
    if (p === '/api/orders' && method === 'POST') {
      var c = body.customer || {};
      var required = [['name', 'الاسم'], ['phone', 'رقم الهاتف'], ['city', 'المدينة'], ['address', 'العنوان']];
      for (var i = 0; i < required.length; i++) {
        if (!String(c[required[i][0]] || '').trim()) return fail(required[i][1] + ' مطلوب', 400);
      }
      if (!/^0?1[0-9]{9}$|^[0-9+\s-]{8,15}$/.test(String(c.phone).trim())) return fail('رقم الهاتف غير صحيح', 400);
      var priced;
      try { priced = priceCart(body.items, body.coupon); } catch (e) { return fail(e.message, 400); }
      if (!priced.lines.length) return fail('سلتك فارغة', 400);
      var code = 'LM-' + Date.now().toString(36).toUpperCase().slice(-5) +
        Math.random().toString(16).slice(2, 6).toUpperCase();
      var list = orders();
      var order = {
        id: (list.reduce(function (m, o) { return Math.max(m, o.id); }, 0) || 0) + 1,
        code: code,
        customer_name: 'عميلة تجريبية', phone: '01000000000', email: null,
        city: 'القاهرة', area: 'وسط البلد', address: 'عنوان تجريبي', note: null,
        subtotal_cents: priced.subtotal_cents, discount_cents: priced.discount_cents,
        shipping_cents: priced.shipping_cents, total_cents: priced.total_cents,
        coupon_code: priced.coupon ? priced.coupon.code : null,
        payment_method: body.payment_method === 'card' ? 'card' : 'cod',
        status: 'new', created_at: new Date().toISOString(),
        items: priced.lines.map(function (l) {
          return { product_name: l.name, variant_label: l.label, unit_price_cents: l.unit_price_cents, qty: l.qty, line_total_cents: l.line_total_cents };
        })
      };
      list.unshift(order);
      saveOrders(list);
      priced.lines.forEach(function (l) {
        var card = DATA.cards.find(function (x) { return x.id === l.product_id; });
        var v = card && card.variants.find(function (x) { return String(x.id) === String(l.variant_id); });
        if (v) { v.stock = Math.max(0, v.stock - l.qty); saveStock(v.id, v.stock); }
      });
      return send(201, { code: code, total_cents: priced.total_cents, currency: DATA.meta.currency });
    }
    if (p.indexOf('/api/orders/') === 0 && method === 'GET') {
      var wanted = decodeURIComponent(p.slice('/api/orders/'.length));
      var found = orders().find(function (o) { return o.code === wanted; });
      if (!found) return fail('لا يوجد طلب بهذا الرقم', 404);
      return send(200, found);
    }

    /* ---- admin ---- */
    if (p === '/api/admin/login' && method === 'POST') {
      var ok = body.demo === true;
      if (!ok) return fail('بيانات الدخول غير صحيحة', 401);
      return send(200, { token: 'demo-' + Date.now() });
    }
    var auth = ((init && init.headers && (init.headers.authorization || init.headers.Authorization)) || '');
    if (p.indexOf('/api/admin/') === 0 && !/^Bearer\s+demo-/.test(auth)) return fail('انتهت الجلسة', 401);

    if (p === '/api/admin/orders' && method === 'GET') {
      var st = u.searchParams.get('status');
      var rows = orders().filter(function (o) { return !st || o.status === st; });
      return send(200, { count: rows.length, items: rows });
    }
    var mStatus = p.match(/^\/api\/admin\/orders\/(\d+)\/status$/);
    if (mStatus && method === 'PATCH') {
      var allowed = ['new', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'];
      if (allowed.indexOf(body.status) < 0) return fail('حالة غير معروفة', 400);
      var all = orders();
      var o = all.find(function (x) { return String(x.id) === mStatus[1]; });
      if (!o) return fail('الطلب غير موجود', 404);
      o.status = body.status;
      saveOrders(all);
      return send(200, { id: o.id, status: o.status });
    }
    if (p === '/api/admin/products' && method === 'GET') {
      var itemsP = DATA.cards.map(function (c) {
        return {
          id: c.id, slug: c.slug, name_ar: c.name, brand: c.brand, image: c.image,
          category_name: c.category_name, is_active: 1,
          stock_total: c.variants.reduce(function (n, v) { return n + v.stock; }, 0),
          min_price: c.price_cents
        };
      }).sort(function (a, b) { return b.id - a.id; });
      return send(200, { count: itemsP.length, items: itemsP });
    }
    var mVar = p.match(/^\/api\/admin\/variants\/(\d+)\/stock$/);
    if (mVar && method === 'PATCH') {
      var val = Math.max(0, parseInt(body.stock, 10) || 0);
      DATA.cards.forEach(function (c) {
        c.variants.forEach(function (v) { if (String(v.id) === mVar[1]) v.stock = val; });
      });
      saveStock(mVar[1], val);
      return send(200, { id: +mVar[1], stock: val });
    }
    var mPatch = p.match(/^\/api\/admin\/products\/(\d+)$/);
    if (mPatch && method === 'PATCH') {
      DATA.cards.forEach(function (c) {
        if (String(c.id) === mPatch[1]) {
          if (body.name_ar !== undefined) c.name = body.name_ar;
          if (body.brand !== undefined) c.brand = body.brand;
          if (body.description !== undefined) c.description = body.description;
        }
      });
      return send(200, { id: +mPatch[1] });
    }
    if (p === '/api/admin/products' && method === 'POST') {
      if (!String(body.name_ar || '').trim()) return fail('اسم المنتج مطلوب', 400);
      if (!String(body.brand || '').trim()) return fail('الماركة مطلوبة', 400);
      if (!String(body.category || '').trim()) return fail('القسم مطلوب', 400);
      var cat = DATA.meta.categories.find(function (x) { return x.slug === body.category; });
      if (!cat) return fail('القسم غير موجود', 400);
      var newSlug = (body.slug || body.name_ar).toString().trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'product-' + Date.now();
      if (DATA.cards.some(function (c) { return c.slug === newSlug; })) return fail('يوجد منتج بنفس الرابط', 409);
      var nextId = (DATA.cards.reduce(function (m, c) { return Math.max(m, c.id); }, 0) || 0) + 1;
      var vs = (Array.isArray(body.variants) ? body.variants : []).map(function (v, i) {
        return {
          id: nextId * 100 + i, kind: v.kind === 'size' ? 'size' : 'shade',
          label_ar: String(v.label_ar || '').trim() || 'افتراضي', swatch_hex: v.swatch_hex || null,
          price_cents: Math.round(Number(v.price || 0) * 100),
          compare_at_cents: v.compare_at ? Math.round(Number(v.compare_at) * 100) : null,
          stock: parseInt(v.stock, 10) || 0, sku: v.sku || ('SKU-' + nextId + '-' + i), sort_order: i
        };
      });
      if (!vs.length) return fail('أضف درجة أو حجمًا واحدًا على الأقل', 400);
      var card = {
        id: nextId, slug: newSlug, name: body.name_ar.trim(), brand: body.brand.trim(),
        image: body.image || '', category: cat.slug, category_name: cat.name_ar,
        price_cents: Math.min.apply(null, vs.map(function (v) { return v.price_cents; })),
        compare_at_cents: Math.max.apply(null, vs.map(function (v) { return v.compare_at_cents || 0; })) || null,
        in_stock: true, shades: vs.filter(function (v) { return v.kind === 'shade'; }).map(function (v) { return { label: v.label_ar, hex: v.swatch_hex, stock: v.stock }; }),
        variants: vs, description: body.description_ar || '', sort_order: 9999
      };
      DATA.cards.push(card);
      var extra = JSON.parse(localStorage.getItem(PROD_KEY) || '[]');
      extra.push(card);
      localStorage.setItem(PROD_KEY, JSON.stringify(extra));
      return send(201, { id: nextId, slug: newSlug });
    }
    return fail('مسار غير معروف', 404);
  }

  var realFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    if (url.indexOf('/api/') >= 0) return handle(url, init);
    return realFetch(input, init);
  };
})();
