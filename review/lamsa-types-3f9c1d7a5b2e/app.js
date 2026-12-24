const $ = (s, r = document) => r.querySelector(s);
const main = $('#main');
const num = c => (c / 100).toLocaleString('en-US', { maximumFractionDigits: 0 });
const money = c => num(c) + ' ج.م';
const api = async (path, opts = {}) => {
  const res = await fetch(path, { headers: { 'content-type': 'application/json' }, ...opts });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'حدث خطأ');
  return data;
};
const state = { meta: null, bag: JSON.parse(localStorage.getItem('lamsa_bag') || '[]'), coupon: localStorage.getItem('lamsa_coupon') || '' };
const saveBag = () => { localStorage.setItem('lamsa_bag', JSON.stringify(state.bag)); paintBagCount(); };
function paintBagCount() { $('#bag-count').textContent = state.bag.reduce((n, i) => n + i.qty, 0); }
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.hidden = false; t.dataset.show = '1';
  clearTimeout(t._h); t._h = setTimeout(() => { t.dataset.show = '0'; setTimeout(() => t.hidden = true, 300); }, 2200);
}
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function meta() {
  if (!state.meta) state.meta = await api('/api/meta');
  return state.meta;
}

function priceBlock(price, compare) {
  const off = compare && compare > price ? Math.round((1 - price / compare) * 100) : 0;
  return `<div class="card-price"><span class="now">${money(price)}</span>${compare && compare > price ? `<span class="was">${num(compare)}</span>` : ''}</div>`;
}

function flashAdded(btn){
  if(!btn) return;
  const label = btn.dataset.label || btn.textContent;
  btn.dataset.label = label;
  btn.textContent = 'تمت الإضافة ✓';
  btn.classList.add('is-added');
  const badge = $('#bag-count');
  if(badge){ badge.classList.remove('pulse'); void badge.offsetWidth; badge.classList.add('pulse'); }
  setTimeout(() => { btn.textContent = label; btn.classList.remove('is-added'); }, 1400);
}

function cardHTML(p) {
  const shades = (p.shades || []).slice(0, 5).map(s => `<span class="swatch" style="background:${esc(s.hex || '#eee')}" title="${esc(s.label)}"></span>`).join('');
  const more = (p.shades || []).length > 5 ? `<span class="note">+${p.shades.length - 5}</span>` : '';
  return `<article class="card${p.image ? '' : ' card-text-only'}">
    <div class="card-shot">
    <a class="card-media" href="#/p/${encodeURIComponent(p.slug)}" aria-label="${esc(p.name)}">
      ${p.image ? `<img src="${esc(p.image)}" alt="" loading="lazy" onerror="this.remove()">` : ''}
      ${!p.in_stock ? '<span class="card-tag">نفدت الكمية</span>' : (p.exclusive ? '<span class="card-tag">حصرياً</span>' : (p.compare_at_cents ? '<span class="card-tag">خصم</span>' : ''))}
    </a>
    <button class="card-quick" type="button" data-quick-add="${esc(p.slug)}" aria-label="أضيفي ${esc(p.name)} إلى السلة" ${p.in_stock ? '' : 'disabled'}>أضيفي إلى السلة</button>
    </div>
    <div class="card-body">
      <span class="card-brand">${esc(p.brand)}</span>
      <h3 class="card-name"><a href="#/p/${encodeURIComponent(p.slug)}">${esc(p.name)}</a></h3>
      <span class="card-type">${esc(p.type || '')}</span>
      <div class="card-shades">${shades}${more}</div>
      ${priceBlock(p.price_cents, p.compare_at_cents)}
    </div>
  </article>`;
}

/* ---------- home + category ---------- */
const CAT_LINE = {
  face: 'أساس وكونسيلر وبلاش وبودرة، بدرجات تناسب البشرة المصرية والخليجية.',
  eyes: 'ظلال وماسكارا وآيلاينر وحواجب، من الإطلالة الناعمة للجريئة.',
  lips: 'أحمر وغلوس ومحدد وبلسم، بلمسة مطفية أو لامعة كما تحبين.',
  skin: 'سيرومات ومرطبات وواقي شمس وغسولات، روتين بسيط يتكوّن خطوة بخطوة.',
  body: 'زبدة وزيت ومقشر وكريمات، للجسم واليدين والقدمين.',
  tools: 'فرش وإسفنجات ومرايا وأدوات صغيرة تُحسّن التطبيق.'
};

async function renderShop(params) {
  const m = await meta();
  const cat = params.cat || '';
  const q = params.q || '';
  const sort = params.sort || 'featured';
  const brand = params.brand || '';
  const max = params.max || '';
  const qs = new URLSearchParams();
  if (cat) qs.set('category', cat);
  if (q) qs.set('search', q);
  if (brand) qs.set('brand', brand);
  if (max) qs.set('max', max);
  qs.set('sort', sort);
  const data = await api('/api/products?' + qs.toString());
  const counts = {};
  for (const c of m.categories) counts[c.slug] = '';
  const catName = (m.categories.find(c => c.slug === cat) || {}).name_ar;
  const chips = [
    brand ? `<span class="chip">${esc(brand)}<button data-clear="brand" aria-label="إزالة">×</button></span>` : '',
    max ? `<span class="chip">أقل من ${money(+max)}<button data-clear="max" aria-label="إزالة">×</button></span>` : '',
    q ? `<span class="chip">بحث: ${esc(q)}<button data-clear="q" aria-label="إزالة">×</button></span>` : ''
  ].join('');

  main.innerHTML = `
  <section class="hero">
    <h1>${q ? `نتائج البحث عن «${esc(q)}»` : (cat ? esc(catName) : 'مكياج وعناية بالبشرة')}</h1>
  </section>
  <div class="shop">
    <aside class="rail" aria-label="الفلاتر">
      <h2>الأقسام</h2>
      <a href="#/" ${!cat ? 'aria-current="page"' : ''}>كل المنتجات</a>
      ${m.categories.map(c => `<a href="#/c/${c.slug}" ${cat === c.slug ? 'aria-current="page"' : ''}>${esc(c.name_ar)}</a>`).join('')}
      <h2>السعر</h2>
      <form class="price-row" id="price-form">
        <input name="max" inputmode="numeric" placeholder="أقصى سعر" value="${max ? +max / 100 : ''}" aria-label="أقصى سعر">
        <button class="btn btn-ghost" style="padding:8px 12px" type="submit">تطبيق</button>
      </form>
    </aside>
    <section>
      <div class="toolbar">
        <button class="filter-open" id="open-filters" type="button">تصفية</button>
        <select id="sort" aria-label="الترتيب">
          <option value="featured" ${sort === 'featured' ? 'selected' : ''}>مختاراتنا</option>
          <option value="new" ${sort === 'new' ? 'selected' : ''}>الأحدث</option>
          <option value="price_asc" ${sort === 'price_asc' ? 'selected' : ''}>السعر: من الأقل للأعلى</option>
          <option value="price_desc" ${sort === 'price_desc' ? 'selected' : ''}>السعر: من الأعلى للأقل</option>
        </select>
        <span class="count">${data.count} منتج</span>
      </div>
      ${chips ? `<div class="chips">${chips}</div>` : ''}
      <h2 class="sr-only">المنتجات</h2>
      ${data.items.length ? `<div class="grid">${data.items.map(cardHTML).join('')}</div>` : `<div class="empty"><h2>${q ? 'لا نتيجة لهذا البحث' : 'لا يوجد منتج بهذه الفلاتر'}</h2><p class="note">${q ? `لم نجد شيئاً لـ «${esc(q)}». جرّبي كلمة أخرى أو أزيلي فلتراً.` : 'جرّبي إزالة فلتر واحد.'}</p></div>`}
    </section>
  </div>`;

  $('#sort').onchange = e => go({ ...params, sort: e.target.value });
  $('#price-form').onsubmit = e => { e.preventDefault(); const v = e.target.max.value.trim(); go({ ...params, max: v ? Math.round(+v * 100) : '' }); };
  document.querySelectorAll('[data-brand]').forEach(b => b.onclick = () => go({ ...params, brand: params.brand === b.dataset.brand ? '' : b.dataset.brand }));
  document.querySelectorAll('[data-clear]').forEach(b => b.onclick = () => go({ ...params, [b.dataset.clear]: '' }));
  $('#open-filters').onclick = () => openFilters(params, m);
  const si = $('#search-input'); if (si) si.value = q || '';
}

function openFilters(params, m) {
  const sheet = $('#sheet'), back = $('#sheet-backdrop');
  sheet.innerHTML = `<header><strong>الفلاتر</strong><button class="linkish" id="close-sheet">إغلاق</button></header>
    <div class="body">
      <div class="group"><h3>الأقسام</h3>${m.categories.map(c => `<label><input type="radio" name="fcat" value="${c.slug}" ${params.cat === c.slug ? 'checked' : ''}>${esc(c.name_ar)}</label>`).join('')}</div>
      <div class="group"><h3>السعر</h3><label for="fmax">أقصى سعر (ج.م)<input id="fmax" name="fmax" inputmode="numeric" placeholder="مثال: 1500" value="${params.max ? +params.max / 100 : ''}" style="flex:1;padding:10px;border:1px solid var(--line);border-radius:8px;margin-inline-start:8px"></label></div>
    </div>
    <footer><button class="btn btn-ghost" id="reset-filters">إعادة الضبط</button><button class="btn btn-accent" id="apply-filters">عرض النتائج</button></footer>`;
  sheet.hidden = false; back.hidden = false; document.documentElement.classList.add('sheet-open');
  const close = () => { sheet.hidden = true; back.hidden = true; document.documentElement.classList.remove('sheet-open'); };
  $('#close-sheet').onclick = close; back.onclick = close;
  $('#reset-filters').onclick = () => { close(); go({}); };
  $('#apply-filters').onclick = () => {
    const cat = (sheet.querySelector('input[name=fcat]:checked') || {}).value || '';
    const brand = (sheet.querySelector('input[name=fbrand]:checked') || {}).value || '';
    const maxRaw = sheet.querySelector('input[name=fmax]').value.trim();
    close(); go({ ...params, cat, brand, max: maxRaw ? Math.round(+maxRaw * 100) : '' });
  };
}

/* ---------- product ---------- */
async function renderProduct(slug) {
  const p = await api('/api/products/' + encodeURIComponent(slug));
  const shades = p.variants.filter(v => v.kind === 'shade');
  const sizes = p.variants.filter(v => v.kind === 'size');
  const first = p.variants.find(v => v.stock > 0) || p.variants[0];
  let selected = first ? first.id : null;
  let qty = 1;

  main.innerHTML = `
  <div class="pdp-top">
    <a class="back" href="#/c/${p.category}">→ رجوع إلى ${esc(p.category_name)}</a>
    <nav class="crumbs"><a href="#/">الرئيسية</a> / <a href="#/c/${p.category}">${esc(p.category_name)}</a> / ${esc(p.name)}</nav>
  </div>
  <div class="pdp${p.image ? '' : ' pdp-text-only'}">
    ${p.image ? `<div class="pdp-media"><img src="${esc(p.image)}" alt="" onerror="this.closest('.pdp-media').remove()"></div>` : ''}
    <div>
      <div class="brand">${esc(p.brand)}</div>
      <h1>${esc(p.name)}</h1>
      <div class="pdp-type">${esc(p.type || '')}</div>
      <div class="price"><strong id="pdp-price">${money(first ? first.price_cents : 0)}</strong>${first && first.compare_at_cents ? `<span class="was">${num(first.compare_at_cents)}</span>` : ''}</div>
      ${shades.length ? `<div><div class="note">الدرجة: <span id="shade-label">${esc(first && first.kind === 'shade' ? first.label_ar : '')}</span></div>
        <div class="shade-strip" role="group" aria-label="الدرجات">${shades.map(v => `<button class="shade" data-variant="${v.id}" aria-pressed="${v.id === selected}" style="background:${esc(v.swatch_hex || '#eee')}" title="${esc(v.label_ar)}" aria-label="${esc(v.label_ar)}" ${v.stock === 0 ? 'data-out="1"' : ''}></button>`).join('')}</div></div>` : ''}
      ${sizes.length ? `<div><div class="note">الحجم:</div><div class="size-pick">${sizes.map(v => `<button data-variant="${v.id}" aria-pressed="${v.id === selected}">${esc(v.label_ar)}</button>`).join('')}</div></div>` : ''}
      <div class="stock-note" id="stock-note"></div>
      <div class="pdp-buy-row">
        <div class="qty" role="group" aria-label="الكمية"><button type="button" data-qty="-1" aria-label="أقل">−</button><span data-qty-n>1</span><button type="button" data-qty="1" aria-label="أكثر">+</button></div>
        <div class="buy"><button class="btn btn-accent" id="add-to-bag">أضيفي إلى السلة</button></div>
      </div>
      <div class="acc">
        ${(p.description || '').trim() ? `<details open><summary>الوصف</summary><p>${esc(p.description)}</p></details>` : ''}
        ${(p.how_to || '').trim() ? `<details${(p.description || '').trim() ? '' : ' open'}><summary>الغرض من النوع</summary><p>${esc(p.how_to)}</p></details>` : ''}
        <details><summary>التوصيل والإرجاع</summary><p>توصيل خلال 2 إلى 4 أيام عمل لكل المحافظات، وإرجاع مجاني خلال 14 يومًا للمنتجات غير المفتوحة.</p></details>
      </div>
    </div>
  </div>
  ${p.related && p.related.length ? `<h2 style="margin-top:40px;font-size:18px">مع هذا المنتج</h2><div class="grid">${p.related.map(cardHTML).join('')}</div>` : ''}
  <div class="sticky-buy"><div class="qty sticky-qty" role="group" aria-label="الكمية"><button type="button" data-qty="-1" aria-label="أقل">−</button><span data-qty-n>1</span><button type="button" data-qty="1" aria-label="أكثر">+</button></div><button class="btn btn-accent" id="add-to-bag-2">أضيفي إلى السلة</button></div>`;

  const pick = id => {
    selected = id;
    const v = p.variants.find(x => x.id === id);
    document.querySelectorAll('[data-variant]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.variant === id)));
    $('#pdp-price').textContent = money(v.price_cents);
    const sp = $('#sticky-price'); if (sp) sp.textContent = money(v.price_cents);
    if ($('#shade-label') && v.kind === 'shade') $('#shade-label').textContent = v.label_ar;
    $('#stock-note').textContent = v.stock === 0 ? 'نفدت هذه الدرجة' : (v.stock <= 3 ? `متبقي ${v.stock} فقط` : '');
    $('#add-to-bag').disabled = v.stock === 0;
    $('#add-to-bag-2').disabled = v.stock === 0;
    qty = 1; paintQty();
  };
  document.querySelectorAll('[data-variant]').forEach(b => b.onclick = () => pick(+b.dataset.variant));
  const paintQty = () => document.querySelectorAll('[data-qty-n]').forEach(el => { el.textContent = String(qty); });
  const qtyCap = () => {
    const v = p.variants.find(x => x.id === selected);
    return v ? Math.min(20, Math.max(1, v.stock)) : 1;
  };
  document.querySelectorAll('[data-qty]').forEach(b => b.onclick = () => {
    qty = Math.min(qtyCap(), Math.max(1, qty + Number(b.dataset.qty)));
    paintQty();
  });
  if (selected) pick(selected);
  const add = () => {
    const v = p.variants.find(x => x.id === selected);
    if (!v || v.stock === 0) return;
    const room = Math.min(20, v.stock);
    const found = state.bag.find(i => i.variant_id === v.id);
    if (found) found.qty = Math.min(room, found.qty + qty); else state.bag.push({ variant_id: v.id, qty: Math.min(room, qty) });
    saveBag(); toast(qty > 1 ? `أُضيف ${qty} إلى السلة` : 'أُضيف إلى السلة');
  };
  $('#add-to-bag').onclick = () => { add(); flashAdded($('#add-to-bag')); };
  $('#add-to-bag-2').onclick = () => { add(); flashAdded($('#add-to-bag-2')); };
}

/* ---------- bag ---------- */
async function renderBag() {
  const box = document.createElement('div');
  if (!state.bag.length) {
    main.innerHTML = `<div class="empty"><h1 style="font-size:24px;margin:0 0 8px">سلتك فارغة</h1><p class="sample-line demo-note" style="margin:0 0 10px">سلة تجريبية: لا تُنفَّذ طلبات ولا تُحفظ بيانات.</p><p class="note">ابدئي بقسم، أو تصفّحي الأكثر مبيعًا.</p><p style="margin-top:18px"><a class="btn" href="#/">تسوقي الآن</a></p></div>`;
    return;
  }
  const priced = await api('/api/cart/price', { method: 'POST', body: JSON.stringify({ items: state.bag, coupon: state.coupon }) });
  const m = await meta();
  const remaining = Math.max(0, priced.free_shipping_over_cents - priced.subtotal_cents);
  main.innerHTML = `<h1 style="font-size:22px;margin:22px 0 0">سلة التسوق</h1>
  <p class="sample-line demo-note" style="margin:10px 0 0">سلة تجريبية: لا تُنفَّذ طلبات ولا تُحفظ بيانات.</p>
  <div class="bag">
    <section>
      ${priced.lines.map(l => `<div class="line">
        <a href="#/p/${encodeURIComponent(l.slug)}">${l.image ? `<img src="${esc(l.image)}" alt="" onerror="this.remove()">` : ''}</a>
        <div><h3>${esc(l.name)}</h3><div class="meta">${esc(l.brand)} · ${esc(l.label)}</div>
          <div class="qty" data-variant="${l.variant_id}"><button data-q="-1" aria-label="أقل">−</button><span>${l.qty}</span><button data-q="1" aria-label="أكثر">+</button></div>
        </div>
        <div class="line-end"><strong>${money(l.line_total_cents)}</strong><button class="linkish" data-remove="${l.variant_id}">إزالة</button></div>
      </div>`).join('')}
      <div class="ship-line">
        <span class="ship-label">التوصيل المجاني</span>
        <span class="note">${remaining > 0 ? `أضيفي ${money(remaining)} للحصول عليه.` : 'شامل هذا الطلب.'}</span>
      </div>
      <div class="progress" role="progressbar" aria-label="التقدم نحو التوصيل المجاني" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.min(100, Math.round(priced.subtotal_cents / priced.free_shipping_over_cents * 100))}"><i style="width:${Math.min(100, Math.round(priced.subtotal_cents / priced.free_shipping_over_cents * 100))}%"></i></div>
    </section>
    <aside class="summary">
      <h2>ملخص الطلب</h2>
      <div class="row"><span>المجموع الفرعي</span><span>${money(priced.subtotal_cents)}</span></div>
      ${priced.discount_cents ? `<div class="row"><span>الخصم (${esc(priced.coupon.code)})</span><span style="color:var(--accent)">${money(priced.discount_cents)}</span></div>` : ''}
      <div class="row"><span>التوصيل</span><span>${priced.shipping_cents ? money(priced.shipping_cents) : 'مجاني'}</span></div>
      <div class="row total"><span>الإجمالي</span><span>${money(priced.total_cents)}</span></div>
      <details class="coupon" ${state.coupon ? 'open' : ''}><summary>هل لديكِ كود خصم؟</summary>
        <form id="coupon-form"><input name="code" placeholder="أدخلي الكود" value="${esc(state.coupon)}" aria-label="كود الخصم"><button type="submit">تطبيق</button></form>
        ${priced.coupon_error ? `<div class="err">${esc(priced.coupon_error)}</div>` : ''}
        ${priced.coupon ? `<div class="ok">تم تطبيق ${esc(priced.coupon.code)}</div>` : ''}
      </details>
      <a class="btn btn-accent" style="width:100%;margin-top:12px" href="#/checkout">إتمام الطلب</a>
      <p class="note" style="margin-top:10px">الأسعار تُحسب عند الدفع.</p>
    </aside>
  </div>`;

  main.querySelectorAll('[data-q]').forEach(b => b.onclick = () => {
    const id = +b.closest('.qty').dataset.variant, d = +b.dataset.q;
    const it = state.bag.find(i => i.variant_id === id);
    it.qty = Math.max(0, it.qty + d);
    state.bag = state.bag.filter(i => i.qty > 0); saveBag(); renderBag();
  });
  main.querySelectorAll('[data-remove]').forEach(b => b.onclick = () => {
    state.bag = state.bag.filter(i => i.variant_id !== +b.dataset.remove); saveBag(); renderBag();
  });
  $('#coupon-form').onsubmit = e => {
    e.preventDefault();
    state.coupon = e.target.code.value.trim(); localStorage.setItem('lamsa_coupon', state.coupon); renderBag();
  };
}

/* ---------- checkout ---------- */
async function renderCheckout() {
  if (!state.bag.length) { location.hash = '#/bag'; return; }
  const m = await meta();
  const priced = await api('/api/cart/price', { method: 'POST', body: JSON.stringify({ items: state.bag, coupon: state.coupon }) });
  main.innerHTML = `<h1 style="font-size:22px;margin:22px 0 0">إتمام الطلب</h1>
  <div class="bag">
    <form class="form" id="checkout-form" novalidate>
      <p class="sample-line demo-note">هذا متجر تجريبي للعرض، ولا تُنفَّذ طلبات حقيقية ولا يُخصم أي مبلغ.</p>
      <div class="two">
        <div class="field"><label for="name">الاسم بالكامل</label><input id="name" name="name" required autocomplete="name"></div>
        <div class="field"><label for="phone">رقم الهاتف</label><input id="phone" name="phone" required inputmode="tel" autocomplete="tel" placeholder="01xxxxxxxxx"></div>
      </div>
      <div class="two">
        <div class="field"><label for="city">المدينة</label><input id="city" name="city" required autocomplete="address-level2"></div>
        <div class="field"><label for="area">المنطقة</label><input id="area" name="area" autocomplete="address-level3"></div>
      </div>
      <div class="field"><label for="address">العنوان بالتفصيل</label><input id="address" name="address" required autocomplete="street-address" placeholder="الشارع، رقم المبنى، الشقة"></div>
      <div class="field"><label for="email">البريد الإلكتروني (اختياري)</label><input id="email" name="email" type="email" autocomplete="email"></div>
      <div class="field"><label for="note">ملاحظة للتوصيل (اختياري)</label><textarea id="note" name="note" rows="2"></textarea></div>
      <fieldset style="border:0;padding:0;margin:8px 0 0"><legend style="font-weight:700;margin-bottom:6px">طريقة الدفع</legend>
        <div class="pay-options">
          <label><input type="radio" name="payment_method" value="cod" checked><span>الدفع عند الاستلام</span></label>
          <label><input type="radio" name="payment_method" value="card"><span>بطاقة بنكية</span></label>
        </div>
      </fieldset>
      <div class="err" id="form-err" hidden></div>
      <div class="pay-total"><span>الإجمالي</span><strong>${money(priced.total_cents)}</strong></div>
      <button class="btn btn-accent" type="submit" style="width:100%;margin-top:8px">تأكيد الطلب</button>
    </form>
    <aside class="summary">
      <h2>ملخص الطلب</h2>
      ${priced.lines.map(l => `<div class="row"><span>${esc(l.name)} · ${esc(l.label)} × ${l.qty}</span><span>${money(l.line_total_cents)}</span></div>`).join('')}
      <div class="row"><span>المجموع الفرعي</span><span>${money(priced.subtotal_cents)}</span></div>
      ${priced.discount_cents ? `<div class="row"><span>الخصم</span><span style="color:var(--accent)">${money(priced.discount_cents)}</span></div>` : ''}
      <div class="row"><span>التوصيل</span><span>${priced.shipping_cents ? money(priced.shipping_cents) : 'مجاني'}</span></div>
      <div class="row total"><span>الإجمالي</span><span>${money(priced.total_cents)}</span></div>
      <p class="note" style="margin-top:10px">يُعاد حساب كل مبلغ قبل إنشاء الطلب.</p>
    </aside>
  </div>`;

  const hints = {name:'مثال: سارة أحمد', phone:'01xxxxxxxxx', city:'مثال: القاهرة', area:'مثال: المعادي', address:'مثال: 12 شارع 9، الدور الثالث', email:'مثال: sara@example.com'};
  for (const [key, hint] of Object.entries(hints)) {
    const el = $('#checkout-form').elements.namedItem(key);
    if (el) { el.placeholder = hint; el.value = ''; }
  }
  $('#checkout-form').onsubmit = async e => {
    e.preventDefault();
    const f = e.target, err = $('#form-err');
    err.hidden = true;
    const customer = Object.fromEntries(new FormData(f).entries());
    const btn = f.querySelector('button[type=submit]');
    btn.disabled = true; btn.textContent = 'جارٍ التأكيد…';
    try {
      const res = await api('/api/orders', { method: 'POST', body: JSON.stringify({ items: state.bag, coupon: state.coupon, customer, payment_method: customer.payment_method }) });
      state.bag = []; state.coupon = ''; localStorage.removeItem('lamsa_coupon'); saveBag();
      location.hash = '#/order/' + encodeURIComponent(res.code);
    } catch (ex) {
      err.textContent = ex.message; err.hidden = false;
      btn.disabled = false; btn.textContent = 'تأكيد الطلب';
    }
  };
}

/* ---------- order tracking ---------- */
const STATUS = { new: 'تم استلام الطلب', confirmed: 'تم التأكيد', packed: 'قيد التجهيز', shipped: 'في الطريق', delivered: 'تم التوصيل', cancelled: 'ملغى' };
async function renderOrder(code) {
  const o = await api('/api/orders/' + encodeURIComponent(code));
  main.innerHTML = `<div class="empty"><h1 style="font-size:24px;margin:0 0 8px">طلبك ${esc(o.code)}</h1><p class="sample-line demo-note" style="margin:0 0 12px">طلب تجريبي للعرض فقط، وليس طلبًا حقيقيًا.</p><p class="note">${esc(STATUS[o.status] || o.status)}</p></div>
  <div class="bag"><section class="summary" style="position:static">
    ${o.items.map(i => `<div class="row"><span>${esc(i.product_name)} · ${esc(i.variant_label)} × ${i.qty}</span><span>${money(i.line_total_cents)}</span></div>`).join('')}
    <div class="row"><span>التوصيل</span><span>${o.shipping_cents ? money(o.shipping_cents) : 'مجاني'}</span></div>
    <div class="row total"><span>الإجمالي</span><span>${money(o.total_cents)}</span></div>
  </section>
  <section class="summary" style="position:static"><h2>التوصيل</h2>
    <p>${esc(o.customer_name)}<br>${esc(o.phone)}<br>${esc(o.address)}، ${esc(o.area || '')} ${esc(o.city)}</p>
    <p class="note">احتفظي برقم الطلب لمتابعته في أي وقت.</p></section></div>`;
}

async function renderOrders() {
  main.innerHTML = `<div class="empty"><h1 style="font-size:24px;margin:0 0 8px">تتبّع الطلب</h1><p class="sample-line demo-note" style="margin:0 0 12px">تتبّع تجريبي: لا توجد طلبات حقيقية.</p><p class="note">أدخلي رقم الطلب الذي وصلك بعد التأكيد.</p>
    <form id="track" class="form" style="max-width:380px;margin:18px auto 0"><div class="field"><label for="code">رقم الطلب</label><input id="code" name="code" required autocomplete="off" placeholder="LM-XXXXX" aria-label="رقم الطلب"></div><button class="btn btn-accent" type="submit">متابعة</button></form></div>`;
  $('#track').onsubmit = e => { e.preventDefault(); const c = e.target.code.value.trim().toUpperCase(); if (c) location.hash = '#/order/' + encodeURIComponent(c); };
}

/* ---------- shop index (the تسوق tab) ---------- */
async function renderShopIndex() {
  const m = await meta();
  const all = await api('/api/products');
  const counts = {};
  for (const it of all.items) counts[it.category] = (counts[it.category] || 0) + 1;
  main.innerHTML = `
  <section class="hero"><h1>تسوّقي حسب القسم</h1></section>
  <div class="cats">
    ${m.categories.map(c => `<a class="cat-card" href="#/c/${c.slug}">
      <span class="cat-name">${esc(c.name_ar)}</span>
      <span class="cat-count">${counts[c.slug] || 0} منتج</span>
    </a>`).join('')}
  </div>
  <p class="note" style="margin-top:18px"><a href="#/">أو شاهدي كل المنتجات</a></p>`;
}

/* ---------- router ---------- */
function parseHash() {
  const h = (location.hash || '#/').replace(/^#\/?/, '');
  const [pathPart, qs] = h.split('?');
  const seg = pathPart.split('/').filter(Boolean);
  const params = Object.fromEntries(new URLSearchParams(qs || ''));
  return { seg, params };
}
function go(params) {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null));
  location.hash = '#/' + (params.cat ? 'c/' + params.cat : '') + (qs.toString() ? '?' + qs.toString() : '');
  if (location.hash === '#/') renderRoute();
}
async function renderRoute() {
  const { seg, params } = parseHash();
  document.body.dataset.route = seg[0] || 'home';
  const tabOf = { shop: 'shop', c: 'shop', p: 'shop', bag: 'bag', checkout: 'bag', orders: 'orders', order: 'orders' };
  const headOf = { bag: '#/bag', checkout: '#/bag', orders: '#/orders', order: '#/orders' };
  document.querySelectorAll('.head-actions a').forEach(a => {
    if (a.getAttribute('href') === headOf[seg[0]]) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  const activeTab = tabOf[seg[0]] || 'home';
  document.querySelectorAll('.tabbar a').forEach(a => {
    if (a.dataset.tab === activeTab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  const si = $('#search-input');
  if (si && !params.q) si.value = '';
  try {
    if (seg[0] === 'p' && seg[1]) await renderProduct(decodeURIComponent(seg[1]));
    else if (seg[0] === 'bag') await renderBag();
    else if (seg[0] === 'checkout') await renderCheckout();
    else if (seg[0] === 'order' && seg[1]) await renderOrder(decodeURIComponent(seg[1]));
    else if (seg[0] === 'orders') await renderOrders();
    else if (seg[0] === 'shop') await renderShopIndex();
    else if (seg[0] === 'admin') location.href = 'admin.html';
    else {
      if (seg[0] === 'c' && seg[1]) params.cat = decodeURIComponent(seg[1]);
      await renderShop(params);
    }
  } catch (e) {
    main.innerHTML = `<div class="empty"><h2>حدث خطأ</h2><p class="note">${esc(e.message)}</p></div>`;
  }
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
}

document.addEventListener('click', async e => {
  const qa = e.target.closest('[data-quick-add]');
  if (qa && !qa.disabled) {
    qa.disabled = true;
    try {
      const p = await api('/api/products/' + encodeURIComponent(qa.dataset.quickAdd));
      const v = p.variants.find(x => x.stock > 0);
      if (!v) return toast('نفدت الكمية');
      const found = state.bag.find(i => i.variant_id === v.id);
      if (found && found.qty >= Math.min(20, v.stock)) return toast('الكمية المطلوبة غير متوفرة');
      if (found) found.qty += 1; else state.bag.push({ variant_id: v.id, qty: 1 });
      saveBag(); toast('أُضيف إلى السلة');
    } catch (err) { toast(err.message); }
    finally { qa.disabled = false; }
  }
});
$('#search-form').onsubmit = e => { e.preventDefault(); const q = $('#search-input').value.trim(); location.hash = q ? '#/?q=' + encodeURIComponent(q) : '#/'; renderRoute(); };
window.addEventListener('hashchange', renderRoute);
paintBagCount();
renderRoute();

/* header hide on scroll down, show on scroll up */
(() => {
  const head = document.querySelector('.site-head');
  if (!head) return;
  let last = window.scrollY, ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY, d = y - last;
      if (y < 60) head.classList.remove('is-hidden');
      else if (d > 6) head.classList.add('is-hidden');
      else if (d < -6) head.classList.remove('is-hidden');
      last = y; ticking = false;
    });
  }, { passive: true });
})();
