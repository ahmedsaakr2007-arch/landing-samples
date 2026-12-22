const root = document.getElementById('root');
const money = c => (c / 100).toLocaleString('en-US', { maximumFractionDigits: 0 }) + ' ج.م';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const STATUS = { new: 'جديد', confirmed: 'مؤكد', packed: 'قيد التجهيز', shipped: 'تم الشحن', delivered: 'تم التوصيل', cancelled: 'ملغى' };
const when = v => { const d = new Date(v); if (isNaN(d)) return v; const M = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']; return String(d.getDate()).padStart(2,'0') + ' ' + M[d.getMonth()] + ' \u00b7 ' + String(d.getHours()).padStart(2,'0') + ':' + String(d.getMinutes()).padStart(2,'0'); };
const NEXT = { new: 'confirmed', confirmed: 'packed', packed: 'shipped', shipped: 'delivered' };
let token = localStorage.getItem('lamsa_admin') || '';
let tab = 'orders';

async function call(path, opts = {}) {
  const res = await fetch(path, { ...opts, headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token, ...(opts.headers || {}) } });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) { token = ''; localStorage.removeItem('lamsa_admin'); renderLogin(); throw new Error('انتهت الجلسة'); }
  if (!res.ok) throw new Error(data.error || 'خطأ');
  return data;
}

function renderLogin(msg = '') {
  if (window.__STATIC__) {
    root.innerHTML = `<div class="card2"><button class="btn btn-accent" id="demo-login">دخول لوحة الإدارة التجريبية</button><div class="err" id="lerr"></div></div>`;
    document.getElementById('demo-login').onclick = async () => {
      try {
        const res = await fetch('/api/admin/login', {method:'POST', body:JSON.stringify({demo:true})});
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        token = data.token; localStorage.setItem('lamsa_admin', token); render();
      } catch (e) { document.getElementById('lerr').textContent = e.message; }
    };
    return;
  }
  root.innerHTML = `<div class="card2"><h2 style="margin:0 0 12px;font-size:17px">دخول الإدارة</h2>
    <form class="form" id="login">
      <div class="field"><label for="email">البريد الإلكتروني</label><input id="email" name="email" value="admin@lamsa.local" autocomplete="username"></div>
      <div class="field"><label for="password">كلمة المرور</label><input id="password" name="password" type="password" autocomplete="current-password"></div>
      <div class="err" id="lerr">${esc(msg)}</div>
      <button class="btn btn-accent" type="submit">دخول</button>
    </form></div>`;
  document.getElementById('login').onsubmit = async e => {
    e.preventDefault();
    const f = e.target;
    try {
      const r = await fetch('/api/admin/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: f.email.value, password: f.password.value }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'فشل الدخول');
      token = d.token; localStorage.setItem('lamsa_admin', token); render();
    } catch (ex) { document.getElementById('lerr').textContent = ex.message; }
  };
}

async function render() {
  if (!token) return renderLogin();
  root.innerHTML = `<div class="tabs"><button data-tab="orders">الطلبات</button><button data-tab="products">المنتجات</button><button data-tab="add">إضافة منتج</button></div><div id="pane"></div>`;
  root.querySelectorAll('[data-tab]').forEach(b => { b.setAttribute('aria-selected', String(b.dataset.tab === tab)); b.onclick = () => { tab = b.dataset.tab; render(); }; });
  const pane = document.getElementById('pane');
  try {
    if (tab === 'orders') await ordersPane(pane);
    else if (tab === 'products') await productsPane(pane);
    else await addPane(pane);
  } catch (e) { pane.innerHTML = `<div class="err">${esc(e.message)}</div>`; }
}

async function ordersPane(pane) {
  const d = await call('/api/admin/orders');
  pane.innerHTML = `<div class="card2"><h2 style="margin:0 0 10px;font-size:17px">الطلبات (${d.count})</h2>
    ${d.count ? `<table><thead><tr><th>الطلب</th><th>العميل</th><th>الإجمالي</th><th>العنوان</th><th>الحالة</th><th></th></tr></thead><tbody>
    ${d.items.map(o => `<tr>
      <td data-label="الطلب"><strong>${esc(o.code)}</strong><br><span class="sample-line" dir="ltr">${esc(when(o.created_at))}</span><br>${o.items.map(i => `<span class="sample-line">${esc(i.product_name)} · ${esc(i.variant_label)} ×${i.qty}</span>`).join('<br>')}</td>
      <td data-label="العميل">${esc(o.customer_name)}<br><span class="sample-line">${esc(o.phone)}</span></td>
      <td data-label="الإجمالي"><span class="nowrap">${money(o.total_cents)}</span>${o.discount_cents ? `<br><span class="sample-line">خصم ${money(o.discount_cents)}</span>` : ''}</td>
      <td data-label="العنوان">${esc(o.city)}${o.area ? ' · ' + esc(o.area) : ''}<br><span class="sample-line">${esc(o.address)}</span></td>
      <td data-label="الحالة"><span class="pill ${esc(o.status)}">${esc(STATUS[o.status] || o.status)}</span></td>
      <td data-label="إجراءات">${NEXT[o.status] ? `<button class="mini" data-next="${o.id}" data-status="${NEXT[o.status]}">→ ${esc(STATUS[NEXT[o.status]])}</button>` : ''}
          ${o.status !== 'cancelled' && o.status !== 'delivered' ? `<button class="mini" data-next="${o.id}" data-status="cancelled" style="margin-top:6px">إلغاء</button>` : ''}</td>
    </tr>`).join('')}</tbody></table>` : `<p class="note">لا توجد طلبات بعد.</p>`}</div>`;
  pane.querySelectorAll('[data-next]').forEach(b => b.onclick = async () => {
    b.disabled = true;
    try { await call(`/api/admin/orders/${b.dataset.next}/status`, { method: 'PATCH', body: JSON.stringify({ status: b.dataset.status }) }); render(); }
    catch (e) { alert(e.message); b.disabled = false; }
  });
}

async function productsPane(pane) {
  const d = await call('/api/admin/products');
  pane.innerHTML = `<div class="card2"><h2 style="margin:0 0 10px;font-size:17px">المنتجات (${d.count})</h2>
    <table><thead><tr><th>المنتج</th><th>القسم</th><th>السعر يبدأ من</th><th>المخزون</th><th></th></tr></thead><tbody>
    ${d.items.map(p => `<tr><td data-label="المنتج"><strong>${esc(p.name_ar)}</strong><br><span class="sample-line">${esc(p.brand)} · ${esc(p.slug)}</span></td>
      <td data-label="القسم">${esc(p.category_name || '')}</td><td data-label="السعر يبدأ من"><span class="nowrap">${money(p.min_price || 0)}</span></td><td data-label="المخزون">${p.stock_total ?? 0}</td>
      <td data-label="إجراءات"><a class="mini" href="index.html#/p/${encodeURIComponent(p.slug)}" target="_blank">عرض</a>
      <button class="mini" data-stock="${p.id}" style="margin-top:6px">تعديل المخزون</button></td></tr>`).join('')}
    </tbody></table></div>`;
  pane.querySelectorAll('[data-stock]').forEach(b => b.onclick = () => stockEditor(b.dataset.stock, pane));
}

async function stockEditor(productId, pane) {
  const d = await call('/api/admin/products');
  const p = d.items.find(x => String(x.id) === String(productId));
  const all = await fetch('/api/products/' + encodeURIComponent(p.slug)).then(r => r.json());
  const box = document.createElement('div');
  box.className = 'card2';
  box.innerHTML = `<h3 style="margin:0 0 10px;font-size:16px">مخزون ${esc(p.name_ar)}</h3>
    ${all.variants.map(v => `<div class="vrow"><span>${esc(v.label_ar)}</span><span class="sample-line">${esc(v.sku || '')}</span><span>${money(v.price_cents)}</span><input type="number" min="0" value="${v.stock}" data-var="${v.id}" aria-label="مخزون ${esc(v.label_ar)}"><button class="mini" data-save="${v.id}">حفظ</button></div>`).join('')}`;
  pane.prepend(box);
  box.querySelectorAll('[data-save]').forEach(b => b.onclick = async () => {
    const input = box.querySelector(`[data-var="${b.dataset.save}"]`);
    try { await call(`/api/admin/variants/${b.dataset.save}/stock`, { method: 'PATCH', body: JSON.stringify({ stock: input.value }) }); b.textContent = 'تم'; setTimeout(() => b.textContent = 'حفظ', 1200); }
    catch (e) { alert(e.message); }
  });
}

async function addPane(pane) {
  const meta = await fetch('/api/meta').then(r => r.json());
  pane.innerHTML = `<div class="card2"><h2 style="margin:0 0 10px;font-size:17px">إضافة منتج</h2>
  <form class="form" id="addform">
    <div class="two"><div class="field"><label for="name_ar">اسم المنتج</label><input id="name_ar" name="name_ar" required></div>
    <div class="field"><label for="brand">الماركة</label><input id="brand" name="brand" required></div></div>
    <div class="two"><div class="field"><label for="category">القسم</label><select id="category" name="category">${meta.categories.map(c => `<option value="${c.slug}">${esc(c.name_ar)}</option>`).join('')}</select></div>
    <div class="field"><label for="image">رابط الصورة</label><input id="image" name="image" dir="ltr" placeholder="https://example.com/photo.jpg"></div></div>
    <div class="field"><label for="description_ar">الوصف</label><textarea id="description_ar" name="description_ar" rows="2"></textarea></div>
    <div class="field"><label for="how_to_ar">طريقة الاستخدام</label><textarea id="how_to_ar" name="how_to_ar" rows="2"></textarea></div>
    <div class="field"><label for="ingredients_ar">المكونات</label><textarea id="ingredients_ar" name="ingredients_ar" rows="2"></textarea></div>
    <fieldset style="border:1px solid var(--line);border-radius:12px;padding:12px"><legend style="padding:0 6px;font-size:13px">الدرجات أو الأحجام</legend>
      <div id="variants"></div>
      <button type="button" class="mini" id="add-variant">+ إضافة درجة/حجم</button>
    </fieldset>
    <div class="err" id="aerr" hidden></div>
    <button class="btn btn-accent" type="submit">حفظ المنتج</button>
  </form></div>`;
  const variants = document.getElementById('variants');
  const addRow = (kind = 'shade') => {
    const row = document.createElement('div');
    row.className = 'vrow';
    row.innerHTML = `<input placeholder="التسمية (فاتح 110)" data-k="label_ar">
      <input placeholder="اللون #F1D8C2" dir="ltr" data-k="swatch_hex">
      <input placeholder="السعر" inputmode="decimal" data-k="price">
      <input placeholder="المخزون" inputmode="numeric" data-k="stock">
      <select data-k="kind"><option value="shade">درجة</option><option value="size">حجم</option></select>`;
    variants.appendChild(row);
  };
  addRow();
  document.getElementById('add-variant').onclick = () => addRow('size');
  document.getElementById('addform').onsubmit = async e => {
    e.preventDefault();
    const f = e.target, err = document.getElementById('aerr');
    err.hidden = true;
    const body = { name_ar: f.name_ar.value, brand: f.brand.value, category: f.category.value, image: f.image.value, description_ar: f.description_ar.value, how_to_ar: f.how_to_ar.value, ingredients_ar: f.ingredients_ar.value,
      variants: [...variants.querySelectorAll('.vrow')].map(r => ({ kind: r.querySelector('[data-k=kind]').value, label_ar: r.querySelector('[data-k=label_ar]').value, swatch_hex: r.querySelector('[data-k=swatch_hex]').value, price: r.querySelector('[data-k=price]').value, stock: r.querySelector('[data-k=stock]').value })).filter(v => v.label_ar && v.price) };
    try { await call('/api/admin/products', { method: 'POST', body: JSON.stringify(body) }); tab = 'products'; render(); }
    catch (ex) { err.textContent = ex.message; err.hidden = false; }
  };
}

render();
