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
    const body = { no: o.no, customer: o.customer, lines: o.lines, subtotal: o.subtotal,
      delivery: o.delivery, total: o.total, pieces: o.pieces, payment: o.payment || 'cod',
      status: o.status || 'new' };
    const r = await fetch(URL + '/rest/v1/orders', { method: 'POST',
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

  const adminOrders = pass => rpc('admin_orders', { pass });
  const setStatus = (pass, no, status) => rpc('set_order_status', { pass, order_no: no, new_status: status });
  const saveProducts = (pass, rows) => rpc('admin_save_products', { pass, rows });
  const setAdminPass = (pass, newPass) => rpc('set_admin_pass', { pass, new_pass: newPass });

  return { products, addOrder, adminOrders, setStatus, saveProducts, setAdminPass,
           get error() { return lastError; }, set error(e) { lastError = e; } };
})();
