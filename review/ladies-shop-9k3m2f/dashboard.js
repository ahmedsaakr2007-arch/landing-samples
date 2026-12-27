/* ============================================================
   Ladies Shop — dashboard (rebuilt to the approved mockup)
   ============================================================ */

(function () {
  'use strict';

  const view = document.getElementById('view');
  const titleEl = document.getElementById('viewTitle');
  const subEl = document.getElementById('viewSub');
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const money = n => LS.money(n);
  const STATUS = { new: 'تم الاستلام', preparing: 'قيد التجهيز', shipped: 'تم الشحن', delivered: 'تم التوصيل', cancelled: 'ملغي' };

  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add('on');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('on'), 2200);
  }
  function pills() {
    document.getElementById('pillProducts').textContent = LS.products.length;
    document.getElementById('pillOrders').textContent = LS.orders.filter(o => o.status === 'new').length;
  }

  /* ---------- small svg builders ---------- */
  function areaChart(values) {
    const w = 420, h = 130, pad = 8;
    const max = Math.max(1, ...values);
    const step = (w - pad * 2) / Math.max(1, values.length - 1);
    const pts = values.map((v, i) => [pad + i * step, h - pad - (v / max) * (h - pad * 2)]);
    const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    const area = line + ' L' + (w - pad) + ' ' + (h - pad) + ' L' + pad + ' ' + (h - pad) + ' Z';
    return '<svg class="chart" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none">' +
      '<defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e8536f" stop-opacity=".28"/><stop offset="100%" stop-color="#e8536f" stop-opacity="0"/></linearGradient></defs>' +
      '<path d="' + area + '" fill="url(#g1)"/>' +
      '<path d="' + line + '" fill="none" stroke="#e8536f" stroke-width="2.2" stroke-linejoin="round"/>' +
      pts.map(p => '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="2.6" fill="#fff" stroke="#e8536f" stroke-width="1.8"/>').join('') +
    '</svg>';
  }

  function donut(parts) {
    const total = parts.reduce((s, p) => s + p.value, 0) || 1;
    let acc = 0;
    const R = 42, C = 2 * Math.PI * R;
    const segs = parts.map(p => {
      const len = (p.value / total) * C;
      const seg = '<circle r="' + R + '" cx="60" cy="60" fill="none" stroke="' + p.colour + '" stroke-width="16" ' +
        'stroke-dasharray="' + len.toFixed(1) + ' ' + (C - len).toFixed(1) + '" stroke-dashoffset="' + (-acc).toFixed(1) + '" transform="rotate(-90 60 60)"/>';
      acc += len;
      return seg;
    }).join('');
    return '<svg width="120" height="120" viewBox="0 0 120 120">' + segs +
      '<text x="60" y="57" text-anchor="middle" font-size="17" font-weight="800" fill="#17171a">' + total + '</text>' +
      '<text x="60" y="72" text-anchor="middle" font-size="8" fill="#8b8b93">منتج</text></svg>';
  }

  function kpi(label, value, note, icon) {
    return '<div class="kpi"><span class="dots">•••</span>' +
      '<div class="row"><span class="ic">' + icon + '</span><span class="lb">' + label + '</span></div>' +
      '<strong>' + value + '</strong><small>' + note + '</small></div>';
  }

  /* ---------- overview ---------- */
  function overview() {
    if (!draft) { draft = blankProduct(); draftImage = ''; }
    titleEl.textContent = 'مرحبًا 👋';
    subEl.textContent = 'إليك نظرة عامة على أداء متجرك اليوم';
    const orders = LS.orders;
    const count = s => orders.filter(o => o.status === s).length;
    const noPrice = LS.products.filter(p => !p.price).length;

    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i);
      const next = new Date(d); next.setDate(d.getDate() + 1);
      days.push({ label: d.toLocaleDateString(I18N.isEn() ? 'en-GB' : 'ar-EG-u-nu-latn', { weekday: 'short' }), n: orders.filter(o => { const t = new Date(o.date); return t >= d && t < next; }).length });
    }

    const catParts = LS.CATEGORIES.map((c, i) => ({
      name: c.name,
      value: LS.products.filter(p => p.cat === c.slug).length,
      colour: ['#e8536f', '#f7a8bb', '#c9a227', '#8b8b93', '#1f4fd8'][i % 5]
    }));

    const recent = orders.slice(0, 5);

    view.innerHTML =
      '<div class="kpis">' +
        kpi('إجمالي الطلبات', orders.length, 'كل الطلبات المسجلة', '<svg viewBox="0 0 24 24"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/></svg>') +
        kpi('طلبات جديدة', count('new'), 'مستنية تأكيد', '<svg viewBox="0 0 24 24"><path d="M18 15V10a6 6 0 1 0-12 0v5l-1.5 3h15z"/><path d="M10 21h4"/></svg>') +
        kpi('المنتجات', LS.products.length, 'منها ' + noPrice + ' من غير سعر', '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg>') +
        kpi('تم التوصيل', count('delivered'), 'طلبات وصلت', '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M8.5 12.3l2.5 2.4 4.5-5"/></svg>') +
      '</div>' +

      '<div class="cols">' +
        '<div class="panel"><div class="panel-head"><div><h2>مبيعات المتجر</h2><div class="sub">آخر 7 أيام</div></div><span class="mini">آخر 7 أيام</span></div>' +
          '<div class="chart-legend"><span><i style="background:#e8536f"></i>الطلبات</span></div>' +
          '<div class="chart-wrap"><div class="yaxis"><span>' + Math.max(1, ...days.map(d => d.n)) + '</span><span>0</span></div>' +
          areaChart(days.map(d => d.n)) + '</div>' +
          '<div style="display:flex;justify-content:space-between;font-size:9px;color:var(--muted);margin-top:4px">' + days.map(d => '<span>' + d.label + '</span>').join('') + '</div>' +
          (orders.length ? '' : '<p class="note">الرسم بيبدأ يتحرك أول ما توصل طلبات. مفيش أرقام مبيعات مزوّقة.</p>') +
        '</div>' +
        '<div class="panel"><div class="panel-head"><div><h2>توزيع المنتجات</h2><div class="sub">حسب الفئة</div></div></div>' +
          '<div class="donut-wrap">' + donut(catParts) +
            '<div class="legend">' + catParts.map(p => '<div><i style="background:' + p.colour + '"></i>' + esc(p.name) + '<b>' + Math.round((p.value / (LS.products.length || 1)) * 100) + '%</b></div>').join('') + '</div>' +
          '</div>' +
          '<div class="donut-thumbs">' + LS.products.slice(0, 3).map(p => '<img src="' + esc(p.image) + '" alt="">').join('') + '</div>' +
        '</div>' +
      '</div>' +

      '<div class="panel" style="margin-bottom:12px"><div class="panel-head"><div><h2>أحدث الطلبات</h2><div class="sub">آخر الطلبات اللي جاية من المتجر</div></div>' +
        '<button class="mini" data-go="orders">عرض الكل ←</button></div>' +
        (recent.length ? '<table><thead><tr><th>رقم الطلب</th><th>العميل</th><th>المنتج</th><th>التاريخ</th><th>المبلغ</th><th>الحالة</th><th>إجراءات</th></tr></thead><tbody>' +
          recent.map(o => '<tr><td><b>' + esc(o.id) + '</b><div class="sub2" style="color:var(--muted);font-size:9px">' + new Date(o.date).toLocaleString(I18N.isEn() ? 'en-GB' : 'ar-EG-u-nu-latn', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</div></td>' +
            '<td>' + esc(o.customer.name) + '<div style="font-size:9px;color:var(--muted)">' + esc(o.customer.phone) + '</div></td>' +
            '<td>' + o.items.map(i => (i.image ? '<img class="thumb" style="width:22px;height:22px;border-radius:6px;object-fit:cover;vertical-align:middle;margin-inline-end:4px" src="' + esc(i.image) + '" alt="">' : '') + esc(i.name)).join('، ') + '</td>' +
            '<td style="font-size:9.5px;color:var(--muted)">' + new Date(o.date).toLocaleDateString(I18N.isEn() ? 'en-GB' : 'ar-EG-u-nu-latn', { day: 'numeric', month: 'short' }) + '</td>' +
            '<td>' + (o.total ? money(o.total) : '<span style="color:var(--muted)">عند الطلب</span>') + '</td>' +
            '<td><span class="pill ' + o.status + '">' + STATUS[o.status] + '</span></td>' +
            '<td><button class="mini" data-go="orders">•••</button></td></tr>').join('') +
          '</tbody></table>' : '<div class="empty" style="padding:24px 8px">لسه مفيش طلبات. جرّبي تعملي طلب من المتجر.</div>') +
      '</div>' +

      '<div class="panel"><div class="panel-head"><div><h2>إضافة منتج جديد</h2><div class="sub">أضيفي صورة المنتج وسعره وألوانه ومقاساته</div></div>' +
        '<button class="mini" data-go="add">الشاشة الكاملة</button></div>' + formHtml(true) + '</div>';
    bindForm(true);
  }

  /* ---------- product form ---------- */
  let draft = null, draftImage = '';

  function blankProduct() {
    return {
      id: 'p-' + Date.now().toString(36), name: '', cat: 'heels', price: null, sale: null,
      colours: [{ name: 'أسود', hex: '#141414' }], sizes: [37, 38, 39, 40, 41], sizesOff: [],
      image: '', badge: '', visible: true, desc: ''
    };
  }

  function formHtml(compact) {
    const hasSizes = draft.sizes !== null;
    const states = [37, 38, 39, 40, 41].map(s => ({ s, state: !hasSizes ? 'none' : ((draft.sizesOff || []).indexOf(s) >= 0 ? 'off' : 'on') }));
    return '<form id="productForm">' +
      '<div class="form-grid">' +
        '<div class="full"><div class="drop" id="dropZone">' + (draftImage ? '<img src="' + esc(draftImage) + '" alt="">' : '') +
          '<div id="dropText">' + (draftImage ? 'اضغطي لتغيير الصورة' : 'اسحبي الصورة هنا أو اختاريها من الجهاز (PNG, JPG حتى 5MB)') + '</div></div>' +
          '<input type="file" id="fileInput" accept="image/*" hidden></div>' +
        '<div class="field"><label>اسم المنتج</label><div class="wrap-in"><input id="fName" value="' + esc(draft.name) + '" placeholder="مثال: هيلز أسود بكعب فيونكة"></div></div>' +
        '<div class="field"><label>الفئة</label><div class="wrap-in"><select id="fCat">' +
          LS.CATEGORIES.map(c => '<option value="' + c.slug + '"' + (draft.cat === c.slug ? ' selected' : '') + '>' + esc(c.name) + '</option>').join('') +
        '</select></div></div>' +
        '<div class="field"><label>السعر (جنيه)</label><div class="wrap-in"><input id="fPrice" inputmode="numeric" value="' + (draft.price != null ? draft.price : '') + '" placeholder="سيبه فاضي لحد ما توصل القائمة"></div></div>' +
        '<div class="field"><label>السعر قبل الخصم (اختياري)</label><div class="wrap-in"><input id="fSale" inputmode="numeric" value="' + (draft.sale != null ? draft.sale : '') + '" placeholder="مفيش عرض"></div></div>' +
        '<div class="field full"><label>المقاسات المتوفرة</label>' +
          '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px" id="sizeEditor">' + states.map(x =>
            '<span class="sz ' + (x.state === 'off' ? 'off' : (x.state === 'none' ? 'none' : '')) + '" data-size="' + x.s + '" data-state="' + x.state + '">' + x.s + '</span>').join('') + '</div>' +
          '<label style="font-size:10px;color:var(--muted);display:flex;align-items:center;gap:6px"><input type="checkbox" id="hasSizes"' + (hasSizes ? ' checked' : '') + '> المنتج ليه مقاسات (37 – 41) — اضغطي على المقاس تحوّليه نافد</label>' +
        '</div>' +
        '<div class="field full"><label>الألوان</label><div id="colourList" style="display:flex;gap:5px;flex-wrap:wrap"></div>' +
          '<div class="colour-add"><input type="text" id="newColourName" placeholder="اسم اللون"><input type="color" id="newColourHex" value="#141414"><button type="button" class="mini" id="addColour">+ ضيفي لون</button></div></div>' +
        '<div class="field"><label>شارة</label><div class="wrap-in"><select id="fBadge">' +
          ['', 'جديد', 'الأكثر مبيعًا', 'حسب الطلب'].map(b => '<option value="' + esc(b) + '"' + (draft.badge === b ? ' selected' : '') + '>' + (b || 'بدون شارة') + '</option>').join('') +
        '</select></div></div>' +
        '<div class="field"><label>الظهور</label><div class="wrap-in"><select id="fVisible">' +
          '<option value="1"' + (draft.visible !== false ? ' selected' : '') + '>ظاهر</option><option value="0"' + (draft.visible === false ? ' selected' : '') + '>مخفي</option>' +
        '</select></div></div>' +
        '<div class="field full"><label>وصف قصير</label><textarea id="fDesc" placeholder="سطر عن الموديل">' + esc(draft.desc || '') + '</textarea></div>' +
      '</div>' +
      '<div style="display:flex;gap:7px;margin-top:10px;flex-wrap:wrap">' +
        '<button class="btn rose sm" type="submit">+ إضافة المنتج</button>' +
        '<button class="btn ghost sm" type="button" data-go="products">حفظ ومراجعة المنتجات</button>' +
      '</div>' +
    '</form>';
  }

  function bindForm(compact) {
    const drop = document.getElementById('dropZone');
    const file = document.getElementById('fileInput');
    if (drop) drop.onclick = () => file.click();
    if (file) file.onchange = e => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      shrink(f, url => {
        draftImage = url;
        drop.innerHTML = '<img src="' + url + '" alt=""><div id="dropText">اضغطي لتغيير الصورة</div>';
      });
    };
    renderColours();
    const add = document.getElementById('addColour');
    if (add) add.onclick = () => {
      const name = document.getElementById('newColourName').value.trim();
      if (!name) { toast('اكتبي اسم اللون'); return; }
      draft.colours.push({ name, hex: document.getElementById('newColourHex').value });
      document.getElementById('newColourName').value = '';
      renderColours();
    };
    const hs = document.getElementById('hasSizes');
    if (hs) hs.onchange = () => document.querySelectorAll('#sizeEditor .sz').forEach(el => {
      el.dataset.state = hs.checked ? (el.dataset.state === 'none' ? 'on' : el.dataset.state) : 'none';
      el.classList.toggle('none', el.dataset.state === 'none');
      el.classList.toggle('off', el.dataset.state === 'off');
    });
    document.querySelectorAll('#sizeEditor .sz').forEach(el => el.onclick = () => {
      if (el.dataset.state === 'none') return;
      el.dataset.state = el.dataset.state === 'on' ? 'off' : 'on';
      el.classList.toggle('off', el.dataset.state === 'off');
    });
    const form = document.getElementById('productForm');
    if (form) form.onsubmit = e => {
      e.preventDefault();
      const name = document.getElementById('fName').value.trim();
      if (!name) { toast('اكتبي اسم المنتج'); return; }
      if (!draftImage) { toast('ضيفي صورة للمنتج'); return; }
      if (!draft.colours.length) { toast('ضيفي لون واحد على الأقل'); return; }
      const priceRaw = document.getElementById('fPrice').value.trim();
      const saleRaw = document.getElementById('fSale').value.trim();
      const price = priceRaw ? Number(priceRaw.replace(/[^0-9.]/g, '')) : null;
      const sale = saleRaw ? Number(saleRaw.replace(/[^0-9.]/g, '')) : null;
      const useSizes = document.getElementById('hasSizes').checked;
      const on = [], off = [];
      document.querySelectorAll('#sizeEditor .sz').forEach(el => {
        if (el.dataset.state === 'on') on.push(Number(el.dataset.size));
        if (el.dataset.state === 'off') off.push(Number(el.dataset.size));
      });
      LS.saveProduct({
        id: draft.id, name, cat: document.getElementById('fCat').value,
        price: isNaN(price) ? null : price, sale: isNaN(sale) ? null : sale,
        colours: draft.colours, sizes: useSizes ? on : null, sizesOff: useSizes ? off : [],
        image: draftImage, badge: document.getElementById('fBadge').value,
        visible: document.getElementById('fVisible').value === '1',
        desc: document.getElementById('fDesc').value.trim()
      });
      toast('اتحفظ المنتج ✓'); pills(); draft = blankProduct(); draftImage = ''; go('products');
    };
  }

  function renderColours() {
    const list = document.getElementById('colourList');
    if (!list) return;
    list.innerHTML = draft.colours.map((c, i) =>
      '<span class="colour-row"><i style="background:' + esc(c.hex) + '"></i>' + esc(c.name) + '<button type="button" data-rmc="' + i + '">×</button></span>').join('');
    list.querySelectorAll('[data-rmc]').forEach(b => b.onclick = () => { draft.colours.splice(+b.dataset.rmc, 1); renderColours(); });
  }

  function shrink(file, cb) {
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 1000; let w = img.width, h = img.height;
        if (w > max) { h = Math.round(h * max / w); w = max; }
        const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
        cv.getContext('2d').drawImage(img, 0, 0, w, h);
        cb(cv.toDataURL('image/jpeg', .82));
      };
      img.src = r.result;
    };
    r.readAsDataURL(file);
  }

  /* ---------- products ---------- */
  function products() {
    titleEl.textContent = 'المنتجات';
    subEl.textContent = 'عدّلي الأسعار والمقاسات والألوان أو خفي منتج';
    view.innerHTML = '<div class="panel"><div class="panel-head"><div><h2>كل المنتجات (' + LS.products.length + ')</h2><div class="sub">اضغطي على أي مقاس لتغيير حالته: متاح ↔ نافد</div></div>' +
      '<button class="mini rose" data-go="add">+ إضافة منتج</button></div>' +
      (LS.products.length ? '<table><thead><tr><th>المنتج</th><th>السعر</th><th>المقاسات</th><th>الألوان</th><th>إجراءات</th></tr></thead><tbody>' +
        LS.products.map(p => {
          const sizes = (p.sizes || []).concat(p.sizesOff || []).sort((a, b) => a - b);
          return '<tr><td><div class="prod-cell"><img class="thumb" src="' + esc(p.image) + '" alt=""><div><div class="nm">' + esc(p.name) + '</div>' +
            '<div class="sub2">' + esc(LS.catName(p.cat)) + (p.visible === false ? ' · مخفي' : '') + '</div></div></div></td>' +
            '<td>' + (p.price ? money(p.price) : '<span style="color:var(--muted)">من غير سعر</span>') + '</td>' +
            '<td>' + (sizes.length ? '<div class="sizes-mini">' + sizes.map(s => '<span class="sz ' + ((p.sizesOff || []).indexOf(s) >= 0 ? 'off' : '') + '" data-toggle="' + esc(p.id) + '" data-size="' + s + '">' + s + '</span>').join('') + '</div>' : '<span style="color:var(--muted);font-size:10px">مقاس واحد</span>') + '</td>' +
            '<td><div style="display:flex;gap:3px">' + p.colours.map(c => '<i style="width:12px;height:12px;border-radius:50%;background:' + esc(c.hex) + ';border:1px solid rgba(0,0,0,.1)"></i>').join('') + '</div></td>' +
            '<td style="white-space:nowrap"><button class="mini" data-edit="' + esc(p.id) + '">تعديل</button> ' +
            '<button class="mini" data-vis="' + esc(p.id) + '">' + (p.visible === false ? 'إظهار' : 'إخفاء') + '</button> ' +
            '<button class="mini danger" data-del="' + esc(p.id) + '">حذف</button></td></tr>';
        }).join('') + '</tbody></table>' : '<div class="empty">مفيش منتجات.</div>') +
      '</div><p class="note">الصور الحالية لقطات من فيديوهات المحل — بتتستبدل بصور صاحبة المتجر.</p>';
  }

  /* ---------- bulk paste ---------- */
  function pasteView() {
    titleEl.textContent = PASTE.t('title');
    subEl.textContent = PASTE.t('sub');
    view.innerHTML = '';
    PASTE.render(view, { toast: toast, onChange: () => pills() });
  }

  /* ---------- orders ---------- */
  function orders() {
    titleEl.textContent = 'الطلبات';
    subEl.textContent = 'تابعي كل طلب من الاستلام لحد التوصيل';
    view.innerHTML = '<div class="panel"><div class="panel-head"><div><h2>كل الطلبات (' + LS.orders.length + ')</h2><div class="sub">غيّري الحالة من القائمة</div></div></div>' +
      (LS.orders.length ? '<table><thead><tr><th>الطلب</th><th>العميل</th><th>التفاصيل</th><th>المبلغ</th><th>الحالة</th></tr></thead><tbody>' +
        LS.orders.map(o => '<tr><td><b>' + esc(o.id) + '</b><div style="font-size:9px;color:var(--muted)">' + new Date(o.date).toLocaleString(I18N.isEn() ? 'en-GB' : 'ar-EG-u-nu-latn', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</div></td>' +
          '<td>' + esc(o.customer.name) + '<div style="font-size:9px;color:var(--muted)">' + esc(o.customer.phone) + '</div><div style="font-size:9px;color:var(--muted)">' + esc(o.customer.city) + '</div></td>' +
          '<td style="font-size:10px">' + o.items.map(i => esc(i.name) + ' <span style="color:var(--muted)">· ' + (i.size ? 'مقاس ' + esc(i.size) : 'مقاس واحد') + ' · ' + esc(i.colour) + ' ×' + i.qty + '</span>').join('<br>') + '<div style="font-size:9px;color:var(--muted);margin-top:3px">الدفع: ' + esc(LS.payLabel(o.payment)) + '</div></td>' +
          '<td>' + (o.total ? money(o.total) : '<span style="color:var(--muted)">عند الطلب</span>') + '</td>' +
          '<td><select class="mini" data-status="' + esc(o.id) + '">' + Object.keys(STATUS).map(k => '<option value="' + k + '"' + (o.status === k ? ' selected' : '') + '>' + STATUS[k] + '</option>').join('') + '</select></td></tr>').join('') +
        '</tbody></table>' : '<div class="empty">لسه مفيش طلبات.</div>') +
      '</div><p class="note">الطلبات بتتحفظ على نفس الجهاز لحد ما المتجر يشتغل بقاعدة بيانات.</p>';
    document.querySelectorAll('[data-status]').forEach(sel => sel.onchange = () => { LS.setOrderStatus(sel.dataset.status, sel.value); toast('اتحدثت الحالة ✓'); pills(); });
  }

  /* ---------- offers ---------- */
  function offers() {
    titleEl.textContent = 'العروض';
    subEl.textContent = 'شريط العروض في المتجر وأسعار الخصم';
    const s = LS.settings;
    view.innerHTML = '<div class="panel" style="margin-bottom:12px"><div class="panel-head"><div><h2>شريط العروض</h2><div class="sub">الجملة اللي بتظهر في الصفحة الرئيسية</div></div></div>' +
      '<div class="form-grid"><div class="field full"><label>عنوان العرض</label><div class="wrap-in"><input id="offBar" value="' + esc(s.offersBar) + '"></div></div>' +
      '<div class="field full"><label>الجملة اللي تحته</label><div class="wrap-in"><input id="offNote" value="' + esc(s.offersNote) + '"></div></div></div>' +
      '<button class="btn rose sm" id="saveOffers" style="margin-top:8px">حفظ</button></div>' +
      '<div class="panel"><div class="panel-head"><div><h2>أسعار الخصم</h2><div class="sub">حطي سعر بعد الخصم لأي منتج</div></div></div>' +
      '<table><thead><tr><th>المنتج</th><th>السعر</th><th>سعر بعد الخصم</th><th></th></tr></thead><tbody>' +
      LS.products.map(p => '<tr><td><div class="prod-cell"><img class="thumb" src="' + esc(p.image) + '"><div class="nm">' + esc(p.name) + '</div></div></td>' +
        '<td>' + (p.price ? money(p.price) : '—') + '</td>' +
        '<td><input class="mini" data-sale="' + esc(p.id) + '" style="width:90px" inputmode="numeric" value="' + (p.sale != null ? p.sale : '') + '" placeholder="مفيش"></td>' +
        '<td><button class="mini" data-savesale="' + esc(p.id) + '">حفظ</button></td></tr>').join('') + '</tbody></table></div>';
    document.getElementById('saveOffers').onclick = () => {
      LS.saveSettings({ offersBar: document.getElementById('offBar').value.trim(), offersNote: document.getElementById('offNote').value.trim() });
      toast('اتحفظ ✓');
    };
    document.querySelectorAll('[data-savesale]').forEach(b => b.onclick = () => {
      const p = LS.product(b.dataset.savesale);
      const raw = document.querySelector('[data-sale="' + p.id + '"]').value.trim();
      p.sale = raw ? Number(raw.replace(/[^0-9.]/g, '')) : null;
      if (isNaN(p.sale)) p.sale = null;
      LS.saveProduct(p); toast('اتحفظ ✓');
    });
  }

  /* ---------- missing ---------- */
  function missing() {
    titleEl.textContent = 'البيانات الناقصة';
    subEl.textContent = 'اللي محتاجينه من صاحبة المتجر قبل الإطلاق';
    view.innerHTML = '<div class="panel" style="margin-bottom:12px"><div class="panel-head"><div><h2>قبل ما الموقع يتنشر</h2><div class="sub">اضغطي على البند لما يوصلك</div></div></div>' +
      LS.MISSING_ITEMS.map(m => '<div class="todo' + (LS.missing[m.id] ? ' done' : '') + '" data-missing="' + m.id + '">' +
        '<span class="box"><svg viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg></span>' +
        '<div><div class="t">' + esc(m.title) + '</div>' + (m.note ? '<div class="n">' + esc(m.note) + '</div>' : '') + '</div></div>').join('') +
      '</div>' +
      '<div class="panel"><div class="panel-head"><div><h2>إعدادات التواصل</h2><div class="sub">زر واتساب مش بيظهر غير لما الرقم يتأكد</div></div></div>' +
      '<div class="form-grid">' +
        '<div class="field"><label>رقم الطلب</label><div class="wrap-in"><input id="sPhone" value="' + esc(LS.settings.orderPhone) + '"></div></div>' +
        '<div class="field"><label>رقم واتساب (دولي)</label><div class="wrap-in"><input id="sWaNum" value="' + esc(LS.settings.whatsapp.number) + '"></div></div>' +
        '<div class="field full"><label style="display:flex;gap:6px;align-items:center;font-size:10.5px"><input type="checkbox" id="sWaOn"' + (LS.settings.whatsapp.enabled ? ' checked' : '') + '> الرقم عليه واتساب ومتأكد — اعرضي زر واتساب</label></div>' +
      '</div><button class="btn rose sm" id="saveContact" style="margin-top:8px">حفظ</button>' +
      '<p class="note">01050097067 هو الرقم المنشور على صفحة المحل. لحد التأكيد، الطلب على فيسبوك بس.</p></div>';
    document.querySelectorAll('[data-missing]').forEach(el => el.onclick = () => { LS.toggleMissing(el.dataset.missing); el.classList.toggle('done'); });
    document.getElementById('saveContact').onclick = () => {
      LS.saveSettings({
        orderPhone: document.getElementById('sPhone').value.trim(),
        whatsapp: { enabled: document.getElementById('sWaOn').checked, number: document.getElementById('sWaNum').value.trim() }
      });
      toast('اتحفظ ✓');
    };
  }

  /* ---------- routing ---------- */
  function addView() {
    titleEl.textContent = 'إضافة منتج';
    subEl.textContent = 'صورة المنتج وفئته وسعره وألوانه ومقاساته';
    draft = blankProduct(); draftImage = '';
    view.innerHTML = '<div class="panel">' + formHtml() + '</div>';
    bindForm();
  }

  const VIEWS = { overview, products, paste: pasteView, orders, offers, missing, add: addView };
  function paint() {
    if (I18N.isEn()) { I18N.translateDom(view); I18N.translateDom(document.querySelector('.side')); I18N.translateDom(document.querySelector('.topbar')); }
  }

  function go(name) {
    document.querySelectorAll('#dashNav button').forEach(b => b.classList.toggle('on', b.dataset.view === name));
    (VIEWS[name] || overview)();
    paint();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const langBtn = document.getElementById('langToggle');
  if (langBtn) langBtn.onclick = () => { I18N.toggle(); langBtn.textContent = I18N.label(); document.title = I18N.isEn() ? 'Dashboard — Ladies Shop' : 'لوحة التحكم — Ladies Shop'; go(currentView()); };
  I18N.applyRoot();
  document.title = I18N.isEn() ? 'Dashboard — Ladies Shop' : 'لوحة التحكم — Ladies Shop';

  function currentView() {
    const on = document.querySelector('#dashNav button.on');
    return on ? on.dataset.view : 'overview';
  }

  document.getElementById('dashNav').onclick = e => {
    const b = e.target.closest('button[data-view]');
    if (b) go(b.dataset.view);
  };
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-go]');
    if (g) { go(g.dataset.go); return; }
    const ed = e.target.closest('[data-edit]');
    if (ed) {
      draft = JSON.parse(JSON.stringify(LS.product(ed.dataset.edit)));
      draftImage = draft.image || '';
      titleEl.textContent = 'تعديل منتج'; subEl.textContent = 'عدّلي البيانات واحفظي';
      document.querySelectorAll('#dashNav button').forEach(b => b.classList.remove('on'));
      view.innerHTML = '<div class="panel">' + formHtml() + '</div>';
      bindForm(); paint();
      return;
    }
    const del = e.target.closest('[data-del]');
    if (del) {
      const p = LS.product(del.dataset.del);
      if (p && confirm('تحذفي «' + p.name + '»؟')) { LS.deleteProduct(p.id); toast('اتحذف'); pills(); products(); }
      return;
    }
    const vis = e.target.closest('[data-vis]');
    if (vis) {
      const p = LS.product(vis.dataset.vis);
      p.visible = p.visible === false; LS.saveProduct(p); products(); toast(p.visible ? 'ظاهر' : 'مخفي');
      return;
    }
    const sz = e.target.closest('[data-toggle]');
    if (sz) {
      const p = LS.product(sz.dataset.toggle); const s = Number(sz.dataset.size);
      p.sizesOff = p.sizesOff || [];
      if (p.sizesOff.indexOf(s) >= 0) { p.sizesOff = p.sizesOff.filter(x => x !== s); p.sizes = (p.sizes || []).concat(s).sort((a, b) => a - b); }
      else { p.sizesOff.push(s); p.sizes = (p.sizes || []).filter(x => x !== s); }
      LS.saveProduct(p); products(); toast('اتحدث المقاس');
    }
  });

  pills();
  go('overview');
})();
