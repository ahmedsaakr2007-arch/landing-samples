/* Gogoshi cloud layer - Supabase (free project). Falls back to local data if unreachable. */
const GogoCloud = (() => {
  const URL = 'https://npxhxytloekzzlacahto.supabase.co';
  const KEY = 'sb_publishable_s13kT6dyUvVI33SIDKsHaQ_fIo2GTBN';
  const H = { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' };
  let lastError = null;

  async function products() {
    const r = await fetch(URL + '/rest/v1/products?select=*&order=sort.asc', { headers: H, cache: 'no-store' });
    if (!r.ok) throw new Error('products ' + r.status);
    const rows = await r.json();
    return rows.map(x => ({
      id: x.id, name: x.name_en, nameAr: x.name_ar, category: x.category,
      price: x.price, mini: x.mini, oldPrice: x.old_price, desc: x.desc_ar,
      tag: x.tag, image: x.image, available: x.available
    }));
  }

  async function addOrder(o) {
    /* the server recomputes every price and the delivery fee; the browser's
       numbers are only what the customer was shown. The order number travels
       along so the confirmation page keeps the same one. */
    try {
      const res = await rpc('place_order', { items: (o.lines || []).map(function (l) {
          return { id: l.id, size: l.size || 'regular', qty: l.qty };
        }), customer: o.customer, payment: o.payment || 'cod', payment_ref: o.paymentRef || '', client_no: o.no });
      if (res && res.ok) { o.serverTotal = res.total; return res; }
      throw new Error((res && res.error) || 'order refused');
    } catch (e) {
      if (e && /PGRST202|does not exist/i.test(String(e.message || ''))) {
        /* fall back only while the direct insert still exists */
      } else { throw e; }
    }
    const body = { no: o.no, customer: o.customer, lines: o.lines, subtotal: o.subtotal,
      delivery: o.delivery, total: o.total, pieces: o.pieces, payment: o.payment || 'cod',
      status: o.status || 'new' };
    /* keepalive: the page navigates to the confirmation straight after this,
       and without it the request is cancelled and the order never reaches the shop */
    const r = await fetch(URL + '/rest/v1/orders', { method: 'POST', keepalive: true,
      headers: Object.assign({ Prefer: 'return=minimal' }, H), body: JSON.stringify(body) });
    if (!r.ok) throw new Error('order ' + r.status + ' ' + (await r.text()).slice(0, 120));
    return true;
  }

  async function rpc(fn, args) {
    const r = await fetch(URL + '/rest/v1/rpc/' + fn, { method: 'POST', headers: H, body: JSON.stringify(args) });
    const txt = await r.text();
    if (!r.ok) throw new Error((JSON.parse(txt || '{}').message) || 'rpc failed');
    return txt ? JSON.parse(txt) : null;
  }

  async function banners() {
    const r = await fetch(URL + '/rest/v1/banners?select=*&order=sort.asc', { headers: H, cache: 'no-store' });
    if (!r.ok) throw new Error('banners ' + r.status);
    const rows = await r.json();
    return rows.filter(b => b.active !== false).map(b => ({ id: b.id, sort: b.sort, kicker: b.kicker || '',
      title_ar: b.title_ar, sub_ar: b.sub_ar || '', image: b.image || '', product_id: b.product_id || '',
      cta_label: b.cta_label || '', cta_href: b.cta_href || 'menu.html', active: b.active !== false }));
  }
  const saveBanners = (pass, rows) => rpc('admin_save_banners', { pass, rows });
  const publicOrders = nos => rpc('public_orders', { nos });

  const adminOrders = async pass => {
    let r;
    try { r = await rpc('admin_orders_v2', { pass }); }
    catch (e) { r = await rpc('admin_orders', { pass }); }
    if (Array.isArray(r)) return r;                       /* older shape: rows */
    if (r && r.ok) return r.rows || [];                    /* new shape: {ok,rows} */
    const err = new Error((r && r.error) || 'unauthorized');
    err.code = (r && r.error) || 'unauthorized';
    throw err;
  };
  const setStatus = (pass, no, status) => rpc('set_order_status', { pass, order_no: no, new_status: status });
  const saveProducts = (pass, rows) => rpc('admin_save_products', { pass, rows });
  const setAdminPass = (pass, newPass) => rpc('set_admin_pass', { pass, new_pass: newPass });
  const deleteOrder = (pass, no) => rpc('delete_order', { pass, order_no: no });

  return { products, banners, saveBanners, publicOrders, addOrder, adminOrders, setStatus, saveProducts, setAdminPass, deleteOrder,
           get error() { return lastError; }, set error(e) { lastError = e; } };
})();
