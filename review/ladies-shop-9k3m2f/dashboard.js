/* ============================================================
   Ladies Shop — dashboard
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

  const STATUS = {
    new: 'تم الاستلام',
    preparing: 'قيد التجهيز',
    shipped: 'تم الشحن',
    delivered: 'تم التوصيل',
    cancelled: 'ملغي'
  };

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
  }

  function pills() {
    document.getElementById('pillProducts').textContent = LS.products.length;
    document.getElementById('pillOrders').textContent = LS.orders.filter(o => o.status === 'new').length;
  }

  /* ---------------- overview ---------------- */
  function overview() {
    titleEl.textContent = 'نظرة عامة';
    subEl.textContent = 'ملخص المتجر والطلبات';
    const orders = LS.orders;
    const count = s => orders.filter(o => o.status === s).length;
    const missingLeft = Object.keys(LS.missing).filter(k => !LS.missing[k]).length;
    const recent = orders.slice(0, 5);
    const noPrice = LS.products.filter(p => !p.price).length;

    view.innerHTML =
      '<div class="stats">' +
        '<div class="stat"><span>المنتجات</span><strong>' + LS.products.length + '</strong></div>' +
        '<div class="stat"><span>طلبات جديدة</span><strong>' + count('new') + '</strong></div>' +
        '<div class="stat"><span>قيد التجهيز</span><strong>' + count('preparing') + '</strong></div>' +
        '<div class="stat"><span>تم التوصيل</span><strong>' + count('delivered') + '</strong></div>' +
      '</div>' +

      (noPrice ? '<div class="panel" style="border-color:#e6d6a8;background:#fffdf6"><div style="display:flex;gap:12px;align-items:flex-start">' +
        '<div style="font-size:18px">⚠️</div><div><strong style="font-size:14px">' + noPrice + ' منتج لسه من غير سعر</strong>' +
        '<p class="note" style="margin-top:4px">الموقع بيعرض «السعر عند الطلب» لحد ما تحطي السعر من صفحة المنتجات. مفيش أي سعر مخترع على الموقع.</p></div></div></div>' : '') +

      '<div class="panel">' +
        '<div class="panel-head"><div><h2>آخر الطلبات</h2><p>الطلبات اللي جاية من الموقع</p></div>' +
          '<button class="mini" data-go="orders">كل الطلبات</button></div>' +
        (recent.length ? '<table><thead><tr><th>الطلب</th><th>العميل</th><th>القطع</th><th>الإجمالي</th><th>الحالة</th></tr></thead><tbody>' +
          recent.map(o => '<tr><td><strong>' + esc(o.id) + '</strong><div class="muted" style="font-size:11.5px">' + new Date(o.date).toLocaleString('ar-EG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</div></td>' +
            '<td>' + esc(o.customer.name) + '<div class="muted" style="font-size:11.5px">' + esc(o.customer.phone) + '</div></td>' +
            '<td>' + o.items.reduce((n, i) => n + i.qty, 0) + '</td>' +
            '<td>' + (o.total ? money(o.total) : '<span class="muted">عند الطلب</span>') + '</td>' +
            '<td><span class="tag ' + o.status + '">' + STATUS[o.status] + '</span></td></tr>').join('') +
          '</tbody></table>' : '<div class="empty-row">لسه مفيش طلبات. جرّبي تعملي طلب من المتجر عشان تشوفي الشكل.</div>') +
      '</div>' +

      '<div class="panel">' +
        '<div class="panel-head"><div><h2>البيانات الناقصة قبل الإطلاق</h2><p>' + missingLeft + ' بنود لسه محتاجة بيانات من صاحبة المتجر</p></div>' +
          '<button class="mini" data-go="missing">افتحي القائمة</button></div>' +
        '<p class="note">الموقع مش هيتنشر بأسعار أو صور أو أرقام توضيحية. لحد ما البيانات توصل، المتجر شغال بالمنتجات والألوان والمقاسات المعروفة بس.</p>' +
      '</div>';
  }

  /* ---------------- products ---------------- */
  function products() {
    titleEl.textContent = 'المنتجات';
    subEl.textContent = 'عدّلي الأسعار والمقاسات والألوان، أو خفي منتج نافد';
    const rows = LS.products.map(p => {
      const sizes = (p.sizes || []).concat(p.sizesOff || []).sort((a, b) => a - b);
      return '<tr>' +
        '<td><div class="prod-cell"><img class="thumb" src="' + esc(p.image) + '" alt=""><div>' +
          '<div class="nm">' + esc(p.name) + '</div><div class="sub">' + esc(LS.catName(p.cat)) + (p.visible === false ? ' · <span class="tag off">مخفي</span>' : '') + '</div>' +
        '</div></div></td>' +
        '<td>' + (p.price ? money(p.price) + (p.sale ? '<div class="muted" style="font-size:11.5px">عرض: ' + money(p.sale) + '</div>' : '') : '<span class="muted">من غير سعر</span>') + '</td>' +
        '<td>' + (sizes.length ? '<div class="sizes-mini">' + sizes.map(s => '<span class="sz' + ((p.sizesOff || []).indexOf(s) >= 0 ? ' off' : '') + '" data-toggle="' + esc(p.id) + '" data-size="' + s + '" title="اضغطي لتغيير الحالة">' + s + '</span>').join('') + '</div>' : '<span class="muted">مقاس واحد</span>') + '</td>' +
        '<td><div class="dots">' + p.colours.map(c => '<span class="dot" style="background:' + esc(c.hex) + '" title="' + esc(c.name) + '"></span>').join('') + '</div></td>' +
        '<td style="white-space:nowrap"><button class="mini" data-edit="' + esc(p.id) + '">تعديل</button> ' +
          '<button class="mini" data-vis="' + esc(p.id) + '">' + (p.visible === false ? 'إظهار' : 'إخفاء') + '</button> ' +
          '<button class="mini danger" data-del="' + esc(p.id) + '">حذف</button></td>' +
      '</tr>';
    }).join('');

    view.innerHTML =
      '<div class="panel">' +
        '<div class="panel-head"><div><h2>كل المنتجات (' + LS.products.length + ')</h2><p>اضغطي على أي مقاس لتغيير حالته: متاح ↔ نافد</p></div>' +
        '<button class="mini" data-go="add">+ إضافة منتج</button></div>' +
        (LS.products.length ? '<table><thead><tr><th>المنتج</th><th>السعر</th><th>المقاسات</th><th>الألوان</th><th>إجراءات</th></tr></thead><tbody>' + rows + '</tbody></table>'
          : '<div class="empty-row">مفيش منتجات.</div>') +
      '</div>' +
      '<p class="note">الصور الحالية لقطات من فيديوهات المحل على تيك توك — بتتستبدل بصور صاحبة المتجر من نفس الشاشة.</p>';
  }

  /* ---------------- product form ---------------- */
  let draft = null;
  let draftImage = '';

  function blankProduct() {
    return {
      id: 'p-' + Date.now().toString(36),
      name: '', cat: 'heels', price: null, sale: null,
      colours: [{ name: 'أسود', hex: '#141414' }],
      sizes: [37, 38, 39, 40, 41], sizesOff: [],
      image: '', badge: '', visible: true, desc: ''
    };
  }

  function addProduct(id) {
    const editing = !!id;
    draft = editing ? JSON.parse(JSON.stringify(LS.product(id))) : blankProduct();
    draftImage = draft.image || '';
    titleEl.textContent = editing ? 'تعديل منتج' : 'إضافة منتج';
    subEl.textContent = editing ? 'عدّلي البيانات واحفظي' : 'صورتها وفئتها وسعرها وألوانها ومقاساتها';

    const hasSizes = draft.sizes !== null;
    const sizeStates = [37, 38, 39, 40, 41].map(s => ({
      s,
      state: !hasSizes ? 'none' : ((draft.sizesOff || []).indexOf(s) >= 0 ? 'off' : 'on')
    }));

    view.innerHTML =
      '<form id="productForm" class="panel">' +
        '<div class="panel-head"><div><h2>' + (editing ? 'بيانات المنتج' : 'منتج جديد') + '</h2><p>كل اللي تكتبيه هنا بيظهر في المتجر على طول</p></div></div>' +
        '<div class="form-grid">' +
          '<div class="full"><div class="field"><label>صورة المنتج</label>' +
            '<div class="drop" id="dropZone">' + (draftImage ? '<img src="' + esc(draftImage) + '" alt="">' : '') +
              '<div id="dropText">' + (draftImage ? 'اضغطي لتغيير الصورة' : 'اضغطي لاختيار صورة من الجهاز (JPG أو PNG)') + '</div></div>' +
            '<input type="file" id="fileInput" accept="image/*" hidden>' +
          '</div></div>' +

          '<div class="field"><label for="fName">اسم المنتج</label><input id="fName" value="' + esc(draft.name) + '" placeholder="مثال: هيلز أسود بكعب فيونكة"></div>' +
          '<div class="field"><label for="fCat">القسم</label><select id="fCat">' +
            LS.CATEGORIES.map(c => '<option value="' + c.slug + '"' + (draft.cat === c.slug ? ' selected' : '') + '>' + esc(c.name) + '</option>').join('') +
          '</select></div>' +

          '<div class="field"><label for="fPrice">السعر (جنيه)</label><input id="fPrice" inputmode="numeric" value="' + (draft.price != null ? draft.price : '') + '" placeholder="سيبه فاضي لو لسه مش معروف"></div>' +
          '<div class="field"><label for="fSale">سعر بعد الخصم (اختياري)</label><input id="fSale" inputmode="numeric" value="' + (draft.sale != null ? draft.sale : '') + '" placeholder="سيبيه فاضي لو مفيش عرض"></div>' +

          '<div class="field full"><label>الألوان</label><div class="colour-list" id="colourList"></div>' +
            '<div class="colour-add"><input type="text" id="newColourName" placeholder="اسم اللون"><input type="color" id="newColourHex" value="#141414"><button type="button" class="mini" id="addColour">+ ضيفي لون</button></div>' +
          '</div>' +

          '<div class="field full"><label>المقاسات</label>' +
            '<label class="check' + (hasSizes ? ' on' : '') + '" style="margin-bottom:10px"><input type="checkbox" id="hasSizes"' + (hasSizes ? ' checked' : '') + '> المنتج ليه مقاسات (37 – 41)</label>' +
            '<div class="sizes-mini" id="sizeEditor">' + sizeStates.map(x =>
              '<span class="sz' + (x.state === 'off' ? ' off' : '') + '" data-size="' + x.s + '" data-state="' + x.state + '" style="font-size:13px;padding:8px 14px">' + x.s + (x.state === 'off' ? ' (نافد)' : '') + '</span>').join('') +
            '</div><p class="note">اضغطي على المقاس يتحول بين «متاح» و«نافد». المقاس النافد بيظهر مشطوب ومش بيتقبل في الطلب.</p>' +
          '</div>' +

          '<div class="field"><label for="fBadge">شارة على المنتج (اختياري)</label><select id="fBadge">' +
            ['', 'جديد', 'الأكثر مبيعًا', 'حسب الطلب'].map(b => '<option value="' + esc(b) + '"' + (draft.badge === b ? ' selected' : '') + '>' + (b || 'بدون شارة') + '</option>').join('') +
          '</select></div>' +
          '<div class="field"><label for="fVisible">ظهور المنتج</label><select id="fVisible">' +
            '<option value="1"' + (draft.visible !== false ? ' selected' : '') + '>ظاهر في المتجر</option>' +
            '<option value="0"' + (draft.visible === false ? ' selected' : '') + '>مخفي</option>' +
          '</select></div>' +

          '<div class="field full"><label for="fDesc">وصف قصير</label><textarea id="fDesc" placeholder="سطر أو اتنين عن الموديل">' + esc(draft.desc || '') + '</textarea></div>' +
        '</div>' +
        '<div style="display:flex;gap:10px;margin-top:18px;flex-wrap:wrap">' +
          '<button class="btn" type="submit">حفظ المنتج</button>' +
          '<button class="btn ghost" type="button" data-go="products">رجوع</button>' +
        '</div>' +
      '</form>';

    renderColourList();

    const drop = document.getElementById('dropZone');
    const file = document.getElementById('fileInput');
    drop.addEventListener('click', () => file.click());
    file.addEventListener('change', e => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      shrinkImage(f, dataUrl => {
        draftImage = dataUrl;
        drop.innerHTML = '<img src="' + dataUrl + '" alt=""><div id="dropText">اضغطي لتغيير الصورة</div>';
      });
    });

    document.getElementById('addColour').addEventListener('click', () => {
      const name = document.getElementById('newColourName').value.trim();
      const hex = document.getElementById('newColourHex').value;
      if (!name) { toast('اكتبي اسم اللون'); return; }
      draft.colours.push({ name, hex });
      document.getElementById('newColourName').value = '';
      renderColourList();
    });

    const hasSizesBox = document.getElementById('hasSizes');
    hasSizesBox.addEventListener('change', () => {
      hasSizesBox.closest('.check').classList.toggle('on', hasSizesBox.checked);
      document.querySelectorAll('#sizeEditor .sz').forEach(el => {
        el.dataset.state = hasSizesBox.checked ? (el.dataset.state === 'none' ? 'on' : el.dataset.state) : 'none';
        el.style.opacity = hasSizesBox.checked ? '1' : '.4';
      });
    });

    document.querySelectorAll('#sizeEditor .sz').forEach(el => {
      el.addEventListener('click', () => {
        if (el.dataset.state === 'none') return;
        el.dataset.state = el.dataset.state === 'on' ? 'off' : 'on';
        el.classList.toggle('off', el.dataset.state === 'off');
        el.textContent = el.dataset.size + (el.dataset.state === 'off' ? ' (نافد)' : '');
      });
    });

    document.getElementById('productForm').addEventListener('submit', e => {
      e.preventDefault();
      const name = document.getElementById('fName').value.trim();
      if (!name) { toast('اكتبي اسم المنتج'); return; }
      if (!draftImage) { toast('ضيفي صورة للمنتج'); return; }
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
      if (!draft.colours.length) { toast('ضيفي لون واحد على الأقل'); return; }

      LS.saveProduct({
        id: draft.id,
        name,
        cat: document.getElementById('fCat').value,
        price: isNaN(price) ? null : price,
        sale: isNaN(sale) ? null : sale,
        colours: draft.colours,
        sizes: useSizes ? on : null,
        sizesOff: useSizes ? off : [],
        image: draftImage,
        badge: document.getElementById('fBadge').value,
        visible: document.getElementById('fVisible').value === '1',
        desc: document.getElementById('fDesc').value.trim()
      });
      toast('اتحفظ المنتج ✓');
      pills();
      go('products');
    });
  }

  function renderColourList() {
    const list = document.getElementById('colourList');
    if (!list) return;
    list.innerHTML = draft.colours.map((c, i) =>
      '<span class="colour-row"><span class="dot" style="background:' + esc(c.hex) + '"></span>' + esc(c.name) +
      '<button type="button" data-rmcolour="' + i + '" aria-label="حذف">×</button></span>').join('');
    list.querySelectorAll('[data-rmcolour]').forEach(b => b.addEventListener('click', () => {
      draft.colours.splice(Number(b.dataset.rmcolour), 1);
      renderColourList();
    }));
  }

  function shrinkImage(file, cb) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 1000;
        let { width: w, height: h } = img;
        if (w > max) { h = Math.round(h * max / w); w = max; }
        const cv = document.createElement('canvas');
        cv.width = w; cv.height = h;
        cv.getContext('2d').drawImage(img, 0, 0, w, h);
        cb(cv.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  /* ---------------- orders ---------------- */
  function orders() {
    titleEl.textContent = 'الطلبات';
    subEl.textContent = 'تابعي كل طلب من الاستلام لحد التوصيل';
    const list = LS.orders;
    view.innerHTML =
      '<div class="panel">' +
        '<div class="panel-head"><div><h2>كل الطلبات (' + list.length + ')</h2><p>غيّري الحالة من القائمة عشان تعرفي إيه اللي واقف</p></div></div>' +
        (list.length ? '<table><thead><tr><th>الطلب</th><th>العميل</th><th>التفاصيل</th><th>الإجمالي</th><th>الحالة</th></tr></thead><tbody>' +
          list.map(o => '<tr>' +
            '<td><strong>' + esc(o.id) + '</strong><div class="muted" style="font-size:11.5px">' + new Date(o.date).toLocaleString('ar-EG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</div></td>' +
            '<td>' + esc(o.customer.name) + '<div class="muted" style="font-size:11.5px">' + esc(o.customer.phone) + '</div>' +
              '<div class="muted" style="font-size:11.5px">' + esc(o.customer.city) + '</div>' +
              '<div class="muted" style="font-size:11.5px">' + esc(o.customer.address) + '</div>' +
              (o.customer.notes ? '<div class="muted" style="font-size:11.5px">ملاحظات: ' + esc(o.customer.notes) + '</div>' : '') + '</td>' +
            '<td style="font-size:12.5px">' + o.items.map(i => esc(i.name) + ' <span class="muted">· ' + (i.size ? 'مقاس ' + esc(i.size) : 'مقاس واحد') + ' · ' + esc(i.colour) + ' · ×' + i.qty + '</span>').join('<br>') + '</td>' +
            '<td>' + (o.total ? money(o.total) : '<span class="muted">عند الطلب</span>') + '</td>' +
            '<td><select class="mini" data-status="' + esc(o.id) + '">' +
              Object.keys(STATUS).map(k => '<option value="' + k + '"' + (o.status === k ? ' selected' : '') + '>' + STATUS[k] + '</option>').join('') +
            '</select></td>' +
          '</tr>').join('') + '</tbody></table>' : '<div class="empty-row">لسه مفيش طلبات.</div>') +
      '</div>' +
      '<p class="note">في النسخة الحقيقية الطلب بيوصل هنا على طول؛ في نسخة المراجعة دي الطلبات بتتحفظ على نفس الجهاز اللي عمل الطلب.</p>';

    document.querySelectorAll('[data-status]').forEach(sel => {
      sel.addEventListener('change', () => {
        LS.setOrderStatus(sel.dataset.status, sel.value);
        toast('اتحدثت الحالة ✓');
        pills();
      });
    });
  }

  /* ---------------- offers ---------------- */
  function offers() {
    titleEl.textContent = 'العروض';
    subEl.textContent = 'شريط العروض في الموقع وأسعار الخصم';
    const s = LS.settings;
    view.innerHTML =
      '<div class="panel">' +
        '<div class="panel-head"><div><h2>شريط العروض</h2><p>الجملة اللي بتظهر فوق في الصفحة الرئيسية</p></div></div>' +
        '<div class="form-grid">' +
          '<div class="field full"><label for="offBar">عنوان العرض</label><input id="offBar" value="' + esc(s.offersBar) + '"></div>' +
          '<div class="field full"><label for="offNote">الجملة اللي تحته</label><input id="offNote" value="' + esc(s.offersNote) + '"></div>' +
        '</div>' +
        '<button class="btn" id="saveOffers" style="margin-top:16px">حفظ</button>' +
      '</div>' +
      '<div class="panel">' +
        '<div class="panel-head"><div><h2>أسعار الخصم</h2><p>حطي سعر بعد الخصم لأي منتج، وهيظهر على الكارت مع السعر القديم مشطوب</p></div></div>' +
        '<table><thead><tr><th>المنتج</th><th>السعر</th><th>سعر بعد الخصم</th><th></th></tr></thead><tbody>' +
        LS.products.map(p => '<tr><td><div class="prod-cell"><img class="thumb" src="' + esc(p.image) + '" alt=""><div class="nm">' + esc(p.name) + '</div></div></td>' +
          '<td>' + (p.price ? money(p.price) : '<span class="muted">—</span>') + '</td>' +
          '<td><input class="mini" data-sale="' + esc(p.id) + '" style="width:120px" inputmode="numeric" value="' + (p.sale != null ? p.sale : '') + '" placeholder="مفيش"></td>' +
          '<td><button class="mini" data-savesale="' + esc(p.id) + '">حفظ</button></td></tr>').join('') +
        '</tbody></table>' +
      '</div>';

    document.getElementById('saveOffers').addEventListener('click', () => {
      LS.saveSettings({
        offersBar: document.getElementById('offBar').value.trim(),
        offersNote: document.getElementById('offNote').value.trim()
      });
      toast('اتحفظ ✓');
    });
    document.querySelectorAll('[data-savesale]').forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.savesale;
      const input = document.querySelector('[data-sale="' + id + '"]');
      const p = LS.product(id);
      if (!p) return;
      const raw = input.value.trim();
      p.sale = raw ? Number(raw.replace(/[^0-9.]/g, '')) : null;
      if (isNaN(p.sale)) p.sale = null;
      LS.saveProduct(p);
      toast('اتحفظ سعر العرض ✓');
    }));
  }

  /* ---------------- missing data ---------------- */
  function missing() {
    titleEl.textContent = 'البيانات الناقصة';
    subEl.textContent = 'اللي محتاجينه من صاحبة المتجر قبل الإطلاق';
    view.innerHTML =
      '<div class="panel">' +
        '<div class="panel-head"><div><h2>قبل ما الموقع يتنشر</h2><p>اضغطي على البند لما يوصلك</p></div></div>' +
        '<div class="todo-list">' +
          LS.MISSING_ITEMS.map(m => '<div class="todo' + (LS.missing[m.id] ? ' done' : '') + '" data-missing="' + m.id + '">' +
            '<span class="box"><svg viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg></span>' +
            '<div><div class="t">' + esc(m.title) + '</div>' + (m.note ? '<div class="n">' + esc(m.note) + '</div>' : '') + '</div></div>').join('') +
        '</div>' +
      '</div>' +
      '<div class="panel">' +
        '<div class="panel-head"><div><h2>إعدادات التواصل</h2><p>زر واتساب مش بيظهر في الموقع غير لما الرقم يتأكد</p></div></div>' +
        '<div class="form-grid">' +
          '<div class="field"><label for="sPhone">رقم الطلب</label><input id="sPhone" value="' + esc(LS.settings.orderPhone) + '"></div>' +
          '<div class="field"><label for="sWaNum">رقم واتساب (بصيغة دولية)</label><input id="sWaNum" value="' + esc(LS.settings.whatsapp.number) + '"></div>' +
          '<div class="field full"><label class="check' + (LS.settings.whatsapp.enabled ? ' on' : '') + '"><input type="checkbox" id="sWaOn"' + (LS.settings.whatsapp.enabled ? ' checked' : '') + '> الرقم عليه واتساب ومتأكد — اعرضي زر واتساب في المتجر</label></div>' +
        '</div>' +
        '<button class="btn" id="saveContact" style="margin-top:16px">حفظ</button>' +
        '<p class="note">رقم 01050097067 هو الرقم المنشور على صفحة المحل. لحد ما يتأكد إن عليه واتساب، المتجر بيعرض الطلب على فيسبوك بس.</p>' +
      '</div>';

    document.querySelectorAll('[data-missing]').forEach(el => el.addEventListener('click', () => {
      LS.toggleMissing(el.dataset.missing);
      el.classList.toggle('done');
    }));
    document.getElementById('saveContact').addEventListener('click', () => {
      const on = document.getElementById('sWaOn').checked;
      LS.saveSettings({
        orderPhone: document.getElementById('sPhone').value.trim(),
        whatsapp: { enabled: on, number: document.getElementById('sWaNum').value.trim() }
      });
      document.getElementById('sWaOn').closest('.check').classList.toggle('on', on);
      toast('اتحفظ ✓');
    });
  }

  /* ---------------- routing ---------------- */
  const VIEWS = { overview, products, add: () => addProduct(null), orders, offers, missing };

  function go(name) {
    document.querySelectorAll('#dashNav button').forEach(b => b.classList.toggle('active', b.dataset.view === name));
    (VIEWS[name] || overview)();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.getElementById('dashNav').addEventListener('click', e => {
    const b = e.target.closest('button[data-view]');
    if (b) go(b.dataset.view);
  });

  document.addEventListener('click', e => {
    const goBtn = e.target.closest('[data-go]');
    if (goBtn) { go(goBtn.dataset.go); return; }
    const edit = e.target.closest('[data-edit]');
    if (edit) { addProduct(edit.dataset.edit); return; }
    const del = e.target.closest('[data-del]');
    if (del) {
      const p = LS.product(del.dataset.del);
      if (p && confirm('تحذفي «' + p.name + '» من المتجر؟')) { LS.deleteProduct(p.id); toast('اتحذف'); pills(); products(); }
      return;
    }
    const vis = e.target.closest('[data-vis]');
    if (vis) {
      const p = LS.product(vis.dataset.vis);
      if (p) { p.visible = p.visible === false; LS.saveProduct(p); products(); toast(p.visible ? 'المنتج ظاهر' : 'المنتج مخفي'); }
      return;
    }
    const sz = e.target.closest('[data-toggle]');
    if (sz) {
      const p = LS.product(sz.dataset.toggle);
      if (!p) return;
      const s = Number(sz.dataset.size);
      p.sizesOff = p.sizesOff || [];
      if (p.sizesOff.indexOf(s) >= 0) {
        p.sizesOff = p.sizesOff.filter(x => x !== s);
        p.sizes = (p.sizes || []).concat(s).sort((a, b) => a - b);
      } else {
        p.sizesOff.push(s);
        p.sizes = (p.sizes || []).filter(x => x !== s);
      }
      LS.saveProduct(p);
      products();
      toast(sz.textContent + ' اتحدث');
    }
  });

  document.getElementById('exportBtn').addEventListener('click', () => {
    const data = JSON.stringify({ products: LS.products, orders: LS.orders, settings: LS.settings, missing: LS.missing }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'ladies-shop-data.json';
    a.click();
    URL.revokeObjectURL(a.href);
  });

  document.getElementById('resetBtn').addEventListener('click', () => {
    if (confirm('ترجعي البيانات الأصلية؟ أي منتجات أو طلبات اتضافت هتتمسح.')) {
      LS.reset();
      toast('رجعت البيانات الأصلية');
      pills();
      go('overview');
    }
  });

  pills();
  go('overview');
})();
