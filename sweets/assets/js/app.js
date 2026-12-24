/* HALWAYA storefront behaviour: delivery location, cart, wishlist, sort, load more, pack builder, search. */
(function () {
  var HW = window.HW || {};
  var L = HW.lang || 'ar';
  var T = {
    ar: { added: 'تمت الإضافة للسلة', out: 'غير متوفر حالياً', saved: 'تم الحفظ في المفضلة', removed: 'تم الحذف', loc: 'مكان التوصيل', fee: 'رسوم التوصيل', free: 'استلام من الفرع', needLoc: 'اختر منطقة التوصيل الأول', pick: 'اختار كذا', done: 'خلصت الاختيار' },
    en: { added: 'Added to cart', out: 'Out of stock', saved: 'Saved to wishlist', removed: 'Removed', loc: 'Delivery location', fee: 'Delivery fee', free: 'Branch pickup', needLoc: 'Choose a delivery area first', pick: 'Choose', done: 'Selection complete' }
  }[L];

  function read(key, fallback) {
    try { var raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }
  function money(n) {
    var s = new Intl.NumberFormat(L === 'ar' ? 'ar-EG' : 'en-EG', { maximumFractionDigits: 0 }).format(n);
    return s + ' ' + (HW.currency || '');
  }
  function el(sel, root) { return (root || document).querySelector(sel); }
  function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ---------- toast ---------- */
  var toastEl = null, toastTimer = null;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.hidden = true; }, 2600);
  }

  /* ---------- delivery location ---------- */
  function getArea() { return read('hw_area', null); }
  function setArea(id) { var a = (HW.areas || []).filter(function (x) { return x.id === id; })[0] || null; write('hw_area', a); paintArea(); return a; }
  function paintArea() {
    var a = getArea();
    all('[data-area-label]').forEach(function (n) { n.textContent = a ? a.name : (L === 'ar' ? 'اختار منطقة التوصيل' : 'Choose delivery area'); });
    all('[data-area-note]').forEach(function (n) { n.textContent = a ? (a.eta + ' · ' + money(a.fee)) : ''; });
    document.dispatchEvent(new CustomEvent('hw:area', { detail: a }));
  }
  function openModal() {
    var m = el('#locModal'); if (!m) return;
    m.hidden = false;
    var f = el('#areaSearch', m); if (f) { f.value = ''; filterAreas(''); setTimeout(function () { f.focus(); }, 30); }
    document.body.style.overflow = 'hidden';
  }
  function closeModal() {
    var m = el('#locModal'); if (!m) return;
    m.hidden = true; document.body.style.overflow = '';
    var t = el('#locTrigger'); if (t) t.focus();
  }
  function filterAreas(q) {
    q = (q || '').trim().toLowerCase();
    all('#locModal [data-area-item]').forEach(function (btn) {
      var text = btn.getAttribute('data-name').toLowerCase() + ' ' + btn.getAttribute('data-city').toLowerCase();
      btn.hidden = q.length > 0 && text.indexOf(q) === -1;
    });
    var empty = el('#areaEmpty'); if (empty) empty.hidden = all('#locModal [data-area-item]').some(function (b) { return !b.hidden; });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-open-loc]') : null;
    if (t) { e.preventDefault(); openModal(); return; }
    if (e.target.closest && e.target.closest('[data-close-loc]')) { closeModal(); return; }
    var pick = e.target.closest ? e.target.closest('[data-area-item]') : null;
    if (pick) { setArea(pick.getAttribute('data-area-item')); closeModal(); return; }
    var m = el('#locModal');
    if (m && !m.hidden && e.target === m) closeModal();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var m = el('#locModal'); if (m && !m.hidden) closeModal(); } });
  var areaSearch = el('#areaSearch');
  if (areaSearch) areaSearch.addEventListener('input', function () { filterAreas(this.value); });

  /* ---------- cart ---------- */
  function cart() { return read('hw_cart', []); }
  function saveCart(c) { write('hw_cart', c); paintCart(); }
  function paintCart() {
    var c = cart(), n = c.reduce(function (s, i) { return s + i.qty; }, 0);
    all('[data-cart-count]').forEach(function (b) { b.textContent = new Intl.NumberFormat(L === 'ar' ? 'ar-EG' : 'en-EG').format(n); b.hidden = n === 0; });
    document.dispatchEvent(new CustomEvent('hw:cart', { detail: c }));
  }
  function addToCart(id, qty, extra) {
    var p = (HW.products || []).filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    var c = cart();
    var key = id + (extra ? '|' + extra : '');
    var line = c.filter(function (i) { return i.key === key; })[0];
    if (line) line.qty += qty || 1;
    else c.push({ key: key, id: id, qty: qty || 1, extra: extra || '', price: extra ? (p.packPrice || p.price) : p.price });
    saveCart(c);
    toast(T.added);
  }
  function setQty(key, qty) {
    var c = cart();
    c = c.map(function (i) { if (i.key === key) i.qty = Math.max(0, qty); return i; }).filter(function (i) { return i.qty > 0; });
    saveCart(c);
  }
  document.addEventListener('click', function (e) {
    var add = e.target.closest ? e.target.closest('[data-add]') : null;
    if (add) {
      e.preventDefault();
      if (add.disabled) return;
      var q = el('[data-qty-out]');
      var qty = add.getAttribute('data-add-qty') ? parseInt(add.getAttribute('data-add-qty'), 10) : (q && add.hasAttribute('data-use-qty') ? parseInt(q.textContent, 10) : 1);
      addToCart(add.getAttribute('data-add'), qty || 1);
      return;
    }
    var inc = e.target.closest ? e.target.closest('[data-inc]') : null;
    if (inc) { setQty(inc.getAttribute('data-inc'), parseInt(inc.getAttribute('data-q'), 10) + 1); return; }
    var dec = e.target.closest ? e.target.closest('[data-dec]') : null;
    if (dec) { setQty(dec.getAttribute('data-dec'), parseInt(dec.getAttribute('data-q'), 10) - 1); return; }
    var rm = e.target.closest ? e.target.closest('[data-rm]') : null;
    if (rm) { setQty(rm.getAttribute('data-rm'), 0); toast(T.removed); return; }
  });

  /* ---------- wishlist ---------- */
  function favs() { return read('hw_favs', []); }
  function paintFavs() {
    var f = favs();
    all('[data-fav]').forEach(function (b) {
      var on = f.indexOf(b.getAttribute('data-fav')) !== -1;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    all('[data-fav-count]').forEach(function (n) { n.textContent = new Intl.NumberFormat(L === 'ar' ? 'ar-EG' : 'en-EG').format(f.length); n.hidden = f.length === 0; });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-fav]') : null;
    if (!b) return;
    e.preventDefault();
    var id = b.getAttribute('data-fav'), f = favs(), i = f.indexOf(id);
    if (i === -1) { f.push(id); toast(T.saved); } else { f.splice(i, 1); }
    write('hw_favs', f); paintFavs();
  });

  /* ---------- quantity stepper on product page ---------- */
  all('[data-step]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var out = el('[data-qty-out]'); if (!out) return;
      var v = parseInt(out.textContent, 10) + (btn.getAttribute('data-step') === '+' ? 1 : -1);
      out.textContent = Math.max(1, Math.min(20, v));
    });
  });

  /* ---------- sort + load more ---------- */
  var sortSel = el('[data-sort]');
  if (sortSel) {
    sortSel.addEventListener('change', function () {
      var grid = el('[data-grid]'); if (!grid) return;
      var cards = all('[data-card]', grid);
      var v = sortSel.value;
      cards.sort(function (a, b) {
        var an = a.getAttribute('data-name'), bn = b.getAttribute('data-name');
        var ap = parseFloat(a.getAttribute('data-price')), bp = parseFloat(b.getAttribute('data-price'));
        if (v === 'name-asc') return an.localeCompare(bn, 'ar');
        if (v === 'name-desc') return bn.localeCompare(an, 'ar');
        if (v === 'price-asc') return ap - bp;
        if (v === 'price-desc') return bp - ap;
        return parseInt(a.getAttribute('data-order'), 10) - parseInt(b.getAttribute('data-order'), 10);
      });
      cards.forEach(function (c) { grid.appendChild(c); });
    });
  }
  var moreBtn = el('[data-more]');
  if (moreBtn) {
    moreBtn.addEventListener('click', function () {
      var hidden = all('[data-card][hidden]');
      var cols = window.innerWidth >= 1040 ? 4 : (window.innerWidth >= 700 ? 3 : 2);
      var step = parseInt(moreBtn.getAttribute('data-page') || '0', 10) || (cols * 2);
      if (cols === 4) step = 8;
      hidden.slice(0, step).forEach(function (c) { c.hidden = false; });
      if (!all('[data-card][hidden]').length) moreBtn.hidden = true;
    });
  }

  /* ---------- pack builder ---------- */
  var picker = el('[data-picker]');
  if (picker) {
    var need = parseInt(picker.getAttribute('data-choose'), 10);
    var state = {};
    function paintPicker() {
      var count = 0, maxPrice = 0, chosen = [];
      Object.keys(state).forEach(function (k) { if (state[k] > 0) { count += state[k]; var pr = parseFloat(k.split(':')[1]); if (pr > maxPrice) maxPrice = pr; chosen.push(k.split(':')[0] + '×' + state[k]); } });
      all('[data-pick-out]', picker).forEach(function (o) { o.textContent = state[o.getAttribute('data-pick-out')] || 0; });
      var c = el('[data-counter]');
      if (c) { c.textContent = (L === 'ar' ? 'اخترت ' : 'Chosen ') + new Intl.NumberFormat(L === 'ar' ? 'ar-EG' : 'en-EG').format(count) + ' / ' + new Intl.NumberFormat(L === 'ar' ? 'ar-EG' : 'en-EG').format(need); c.classList.toggle('is-done', count === need); }
      var priceEl = el('[data-pack-price]');
      if (priceEl) priceEl.textContent = money(count > 0 ? maxPrice * count : parseFloat(picker.getAttribute('data-base')));
      var add = el('[data-pack-add]');
      if (add) { add.disabled = count !== need; add.setAttribute('data-add-qty', '1'); add.setAttribute('data-extra', chosen.join(',')); }
    }
    picker.addEventListener('click', function (e) {
      var b = e.target.closest('[data-pick]'); if (!b) return;
      var id = b.getAttribute('data-pick'), price = b.getAttribute('data-price'), dir = b.getAttribute('data-dir');
      var key = id + ':' + price;
      state[key] = Math.max(0, (state[key] || 0) + (dir === '+' ? 1 : -1));
      var total = Object.keys(state).reduce(function (s, k) { return s + state[k]; }, 0);
      if (total > need) { state[key] = Math.max(0, state[key] - 1); }
      paintPicker();
    });
    paintPicker();
    document.addEventListener('click', function (e) {
      var add = e.target.closest ? e.target.closest('[data-pack-add]') : null;
      if (!add || add.disabled) return;
      e.preventDefault(); e.stopPropagation();
      addToCart(add.getAttribute('data-add'), 1, add.getAttribute('data-extra'));
    }, true);
  }

  /* ---------- search ---------- */
  function initSearch() {
    var results = el('[data-results]');
    if (!results) return;
    var params = new URLSearchParams(location.search);
    var q = (params.get('q') || '').trim();
    var head = el('[data-q]');
    var box = el('[data-grid]', results);
    var empty = el('[data-empty]', results);
    var prompt = el('[data-prompt]', results);
    var count = el('[data-count]', results);
    if (head) head.textContent = q ? q : (L === 'ar' ? 'ابحث في القائمة' : 'Search the menu');
    if (!q) {
      if (prompt) prompt.hidden = false;
      if (empty) empty.hidden = true;
      if (box) box.hidden = true;
      if (count) count.hidden = true;
      return;
    }
    if (prompt) prompt.hidden = true;
    if (box) box.hidden = false;
    if (count) count.hidden = false;
    var list = ((window.HW || {}).products || []).filter(function (p) {
      var hay = ((p.name || '') + ' ' + (p.meta || '') + ' ' + (p.cat || '')).toLowerCase();
      return hay.indexOf(q.toLowerCase()) !== -1;
    });
    if (count) count.textContent = list.length + (L === 'ar' ? ' نتيجة' : ' results');
    if (!list.length) {
      if (empty) empty.hidden = false;
      return;
    }
    if (empty) empty.hidden = true;
    var tpl = document.getElementById('cardTpl');
    if (!tpl || !box) return;
    list.forEach(function (p) {
      var node = tpl.content.cloneNode(true);
      var a = node.querySelector('[data-card]') || node.querySelector('.card') || node.firstElementChild;
      if (!a) return;
      a.setAttribute('data-card', '');
      a.setAttribute('data-name', p.name || '');
      a.setAttribute('data-price', p.price);
      var link = node.querySelector('[data-link]');
      if (link) link.setAttribute('href', p.url || '#');
      var img = node.querySelector('img');
      if (img) { img.src = p.img || ''; img.alt = p.name || ''; }
      var t = node.querySelector('[data-title]');
      if (t) { t.textContent = p.name || ''; if (t.tagName === 'A') t.setAttribute('href', p.url || '#'); }
      var m = node.querySelector('[data-meta]'); if (m) m.textContent = p.meta || '';
      var pr = node.querySelector('.card__price') || node.querySelector('[data-price]:not([data-card])');
      if (pr) pr.textContent = money(p.price);
      var stock = node.querySelector('[data-stock]');
      if (stock) {
        stock.textContent = p.stock > 0 ? (L === 'ar' ? 'متوفر' : 'Available') : (L === 'ar' ? 'غير متوفر' : 'Out of stock');
        if (!p.stock) stock.classList.add('is-out');
      }
      var add = node.querySelector('[data-add]');
      if (add) { add.setAttribute('data-add', p.id); if (!p.stock) add.disabled = true; }
      var fav = node.querySelector('[data-fav]'); if (fav) fav.setAttribute('data-fav', p.id);
      box.appendChild(node);
    });
    if (typeof paintFavs === 'function') paintFavs();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initSearch);
  else initSearch();

  paintArea(); paintCart(); paintFavs();
})();

/* ---------- cart page ---------- */
(function () {
  var box = document.getElementById('cartLines');
  if (!box) return;
  var L = (window.HW || {}).lang || 'ar';
  var TX = {
    ar: { empty: 'سلتك فاضية', sub: 'لسه مضفتش حاجة. ابدأ من الأقسام وشوف اللي يعجبك.', start: 'ابدأ التسوق', rm: 'احذف', sum: 'الإجمالي الفرعي', del: 'التوصيل', tot: 'الإجمالي', co: 'كمّل الطلب', pick: 'استلام من الفرع', loc: 'اختار منطقة التوصيل', free: 'مجاناً' },
    en: { empty: 'Your basket is empty', sub: 'Nothing added yet. Start from the categories.', start: 'Start shopping', rm: 'Remove', sum: 'Subtotal', del: 'Delivery', tot: 'Total', co: 'Continue to checkout', pick: 'Branch pickup', loc: 'Choose a delivery area', free: 'Free' }
  }[L];
  function read(k, f) { try { var r = localStorage.getItem(k); return r ? JSON.parse(r) : f; } catch (e) { return f; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function money(n) { return new Intl.NumberFormat(L === 'ar' ? 'ar-EG' : 'en-EG', { maximumFractionDigits: 0 }).format(n) + ' ' + (window.HW.currency || ''); }
  function prods() { return (window.HW && window.HW.products) || []; }
  function findP(id) { return prods().filter(function (p) { return p.id === id; })[0]; }

  function render() {
    var c = read('hw_cart', []);
    var area = read('hw_area', null);
    var empty = document.getElementById('cartEmpty');
    var wrap = document.getElementById('cartWrap');
    box.innerHTML = '';
    if (!c.length) { if (empty) empty.hidden = false; if (wrap) wrap.hidden = true; return; }
    if (empty) empty.hidden = true; if (wrap) wrap.hidden = false;
    var sub = 0;
    c.forEach(function (line) {
      var p = findP(line.id); if (!p) return;
      var price = line.extra ? (line.price || p.price) : p.price;
      var total = price * line.qty;
      sub += total;
      var row = document.createElement('div');
      row.className = 'line';
      row.innerHTML =
        '<img src="' + p.img + '" alt="" width="84" height="84">' +
        '<div class="line__b"><div class="line__top"><a class="line__name" href="' + p.url + '">' + p.name + '</a><span class="line__price">' + money(total) + '</span></div>' +
        '<p class="line__meta">' + p.meta + (line.extra ? ' · ' + line.extra : '') + '</p>' +
        '<div class="line__ctrl"><span class="qty"><button data-dec="' + line.key + '" data-q="' + line.qty + '" aria-label="-">−</button><output>' + line.qty + '</output><button data-inc="' + line.key + '" data-q="' + line.qty + '" aria-label="+">+</button></span>' +
        '<button class="line__rm" data-rm="' + line.key + '">' + TX.rm + '</button></div></div>';
      box.appendChild(row);
    });
    var fee = area ? area.fee : 0;
    var setTxt = function (id, v) { var n = document.getElementById(id); if (n) n.textContent = v; };
    setTxt('sumSub', money(sub));
    setTxt('sumFee', area ? money(fee) : TX.loc);
    setTxt('sumTotal', money(sub + fee));
    var co = document.getElementById('coBtn');
    if (co) { co.href = 'checkout.html'; }
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-inc],[data-dec],[data-rm]') : null;
    if (!t) return;
    var c = read('hw_cart', []);
    if (t.hasAttribute('data-inc')) {
      var k = t.getAttribute('data-inc');
      c.forEach(function (i) { if (i.key === k) i.qty += 1; });
    } else if (t.hasAttribute('data-dec')) {
      var k2 = t.getAttribute('data-dec');
      c = c.map(function (i) { if (i.key === k2) i.qty = Math.max(0, i.qty - 1); return i; }).filter(function (i) { return i.qty > 0; });
    } else {
      var k3 = t.getAttribute('data-rm');
      c = c.filter(function (i) { return i.key !== k3; });
    }
    write('hw_cart', c);
    render();
    var n = c.reduce(function (s, i) { return s + i.qty; }, 0);
    document.querySelectorAll('[data-cart-count]').forEach(function (b) { b.textContent = new Intl.NumberFormat(L === 'ar' ? 'ar-EG' : 'en-EG').format(n); b.hidden = n === 0; });
  });
  document.addEventListener('hw:area', render);
  document.addEventListener('hw:cart', render);
  render();
})();

/* ---------- wishlist page ---------- */
(function () {
  var box = document.getElementById('wishGrid');
  if (!box) return;
  var L = (window.HW || {}).lang || 'ar';
  function read(k, f) { try { var r = localStorage.getItem(k); return r ? JSON.parse(r) : f; } catch (e) { return f; } }
  function money(n) { return new Intl.NumberFormat(L === 'ar' ? 'ar-EG' : 'en-EG', { maximumFractionDigits: 0 }).format(n) + ' ' + (window.HW.currency || ''); }
  function render() {
    var favs = read('hw_favs', []);
    var prods = (window.HW && window.HW.products) || [];
    var empty = document.getElementById('wishEmpty');
    box.innerHTML = '';
    var list = prods.filter(function (p) { return favs.indexOf(p.id) !== -1; });
    if (!list.length) { if (empty) empty.hidden = false; box.hidden = true; return; }
    if (empty) empty.hidden = true; box.hidden = false;
    list.forEach(function (p) {
      var tpl = document.getElementById('cardTpl'); if (!tpl) return;
      var node = tpl.content.cloneNode(true);
      node.querySelector('[data-link]').setAttribute('href', p.url);
      var img = node.querySelector('img'); img.src = p.img; img.alt = p.name;
      node.querySelector('[data-title]').textContent = p.name;
      node.querySelector('[data-meta]').textContent = p.meta;
      node.querySelector('[data-price]').textContent = money(p.price);
      var stock = node.querySelector('[data-stock]');
      stock.textContent = p.stock > 0 ? (L === 'ar' ? 'متوفر' : 'Available') : (L === 'ar' ? 'غير متوفر' : 'Out of stock');
      if (!p.stock) { stock.classList.add('is-out'); node.querySelector('[data-add]').disabled = true; }
      node.querySelector('[data-add]').setAttribute('data-add', p.id);
      var fav = node.querySelector('[data-fav]'); fav.setAttribute('data-fav', p.id); fav.classList.add('is-on');
      box.appendChild(node);
    });
  }
  document.addEventListener('hw:favs', render);
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-fav]')) setTimeout(render, 10); });
  render();
})();

/* ---------- checkout ---------- */
(function () {
  var form = document.getElementById('coForm');
  if (!form) return;
  var L = (window.HW || {}).lang || 'ar';
  var TX = {
    ar: { sum: 'الإجمالي الفرعي', del: 'التوصيل', tot: 'الإجمالي', loc: 'اختار منطقة التوصيل', done: 'تم استلام طلبك', doneSub: 'الطلب اتسجل والمتجر بيشوفه. مفيش دفع على الموقع ده.', back: 'رجّعني للرئيسية' },
    en: { sum: 'Subtotal', del: 'Delivery', tot: 'Total', loc: 'Choose a delivery area', done: 'Order received', doneSub: 'Your order is recorded and the shop can see it. No payment is taken on this site.', back: 'Back to home' }
  }[L];
  function read(k, f) { try { var r = localStorage.getItem(k); return r ? JSON.parse(r) : f; } catch (e) { return f; } }
  function money(n) { return new Intl.NumberFormat(L === 'ar' ? 'ar-EG' : 'en-EG', { maximumFractionDigits: 0 }).format(n) + ' ' + (window.HW.currency || ''); }
  function render() {
    var c = read('hw_cart', []), area = read('hw_area', null), prods = (window.HW && window.HW.products) || [];
    var box = document.getElementById('coLines'); if (!box) return;
    box.innerHTML = '';
    var sub = 0;
    c.forEach(function (l) {
      var p = prods.filter(function (x) { return x.id === l.id; })[0]; if (!p) return;
      var pr = l.extra ? (l.price || p.price) : p.price;
      sub += pr * l.qty;
      var d = document.createElement('div'); d.className = 'summary__row';
      d.innerHTML = '<span>' + p.name + ' × ' + l.qty + '</span><b>' + money(pr * l.qty) + '</b>';
      box.appendChild(d);
    });
    var fee = area ? area.fee : 0;
    var set = function (id, v) { var n = document.getElementById(id); if (n) n.textContent = v; };
    set('coSub', money(sub)); set('coFee', area ? money(fee) : TX.loc);
    var totalRow = document.getElementById('coTotal');
    var totalLabel = totalRow ? totalRow.parentElement.querySelector('span') : null;
    var note = document.getElementById('coFeeNote');
    if (area) {
      set('coTotal', money(sub + fee));
      if (totalLabel) totalLabel.textContent = TX.tot;
      if (note) note.hidden = true;
    } else {
      set('coTotal', money(sub));
      if (totalLabel) totalLabel.textContent = TX.sum;
      if (note) note.hidden = false;
    }
    var submit = document.getElementById('coSubmit');
    if (submit) submit.disabled = !c.length || !area;
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var c = read('hw_cart', []);
    if (!c.length) return;
    try { localStorage.setItem('hw_cart', '[]'); } catch (err) {}
    document.getElementById('coWrap').hidden = true;
    var done = document.getElementById('coDone');
    done.hidden = false;
    document.getElementById('coNumber').textContent = '…';
    document.querySelectorAll('[data-cart-count]').forEach(function (b) { b.hidden = true; });
  });
  document.addEventListener('hw:area', render);
  render();
})();

/* ---------- hero carousel ---------- */
(function () {
  var hero = document.querySelector('[data-hero]');
  if (!hero) return;
  var slides = hero.querySelector('[data-hero-slides]');
  var dots = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-dot]'));
  var i = 0, n = dots.length;
  if (n < 2) return;
  var items = [].slice.call(slides.children);
  function go(k) {
    i = (k + n) % n;
    items.forEach(function (el, j) { el.style.display = (j === i) ? '' : 'none'; });
    dots.forEach(function (d, j) { d.classList.toggle('is-on', j === i); });
  }
  dots.forEach(function (d, j) { d.addEventListener('click', function () { go(j); restart(); }); });
  go(0);
  var timer = null;
  function restart() { clearInterval(timer); timer = setInterval(function () { go(i + 1); }, 6000); }
  restart();
})();

/* ---------- demo sign in ---------- */
(function () {
  var form = document.getElementById('signinForm');
  if (!form) return;
  var code = document.getElementById('codeForm');
  var panel = document.getElementById('signinPanel');
  var dash = document.getElementById('dashPanel');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    form.style.display = 'none';
    code.style.display = 'grid';
    var input = code.querySelector('input');
    if (input) { input.value = ''; input.focus(); }
  });
  code.addEventListener('submit', function (e) {
    e.preventDefault();
    panel.hidden = true;
    dash.hidden = false;
  });
})();

/* header scroll behaviour comes from /shared/header-scroll.js (one implementation for every site) */

/* ---------- category menu panel ---------- */
(function () {
  var m = document.getElementById('catModal'); if (!m) return;
  function open() { m.hidden = false; document.body.style.overflow = 'hidden'; var b = m.querySelector('[data-close-cats]'); if (b) b.focus(); }
  function close() { m.hidden = true; document.body.style.overflow = ''; }
  document.addEventListener('click', function (e) {
    var o = e.target.closest ? e.target.closest('[data-open-cats]') : null;
    if (o) { e.preventDefault(); open(); return; }
    if (e.target.closest && e.target.closest('[data-close-cats]')) { e.preventDefault(); close(); return; }
    if (!m.hidden && e.target === m) close();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !m.hidden) close(); });
})();

/* ---------- mobile drawer: built from the page's own header links ---------- */
(function () {
  var hdr = document.querySelector('.hdr');
  var bar = hdr && hdr.querySelector('.hdr__in');
  if (!hdr || !bar) return;

  var logo = hdr.querySelector('.logo');
  var logoHref = (logo && logo.getAttribute('href')) || 'index.html';
  var prefix = logoHref.replace(/index\.html$/, '');

  var burger = document.createElement('button');
  burger.className = 'sburger';
  burger.type = 'button';
  burger.setAttribute('aria-label', 'افتح القائمة');
  burger.setAttribute('aria-expanded', 'false');
  burger.innerHTML = '<span></span>';
  bar.insertBefore(burger, bar.firstChild);

  var overlay = document.createElement('div');
  overlay.className = 'soverlay';

  var drawer = document.createElement('aside');
  drawer.className = 'sdrawer';
  drawer.setAttribute('aria-hidden', 'true');
  drawer.setAttribute('aria-label', 'قائمة الموقع');

  var head = document.createElement('div');
  head.className = 'sdrawer__head';
  head.innerHTML = '<b>حلوايا</b>';
  var x = document.createElement('button');
  x.className = 'sdrawer__x';
  x.type = 'button';
  x.setAttribute('aria-label', 'اقفل القائمة');
  x.textContent = '\u2715';
  head.appendChild(x);

  var body = document.createElement('div');
  body.className = 'sdrawer__body';

  function addLink(href, text) {
    if (!href || !text) return;
    var a = document.createElement('a');
    a.href = href;
    a.textContent = text;
    body.appendChild(a);
  }
  function addTitle(t) {
    var p = document.createElement('p');
    p.className = 'sdrawer__t';
    p.textContent = t;
    body.appendChild(p);
  }

  addTitle('الحساب');
  addLink(logoHref, 'الرئيسية');
  var tools = hdr.querySelectorAll('.tools a');
  Array.prototype.forEach.call(tools, function (a) {
    var lbl = (a.querySelector('.lbl') || a).textContent.trim();
    if (lbl) addLink(a.getAttribute('href'), lbl);
  });

  addTitle('الأقسام');
  var cats = hdr.querySelectorAll('.catbar a');
  Array.prototype.forEach.call(cats, function (a) {
    if (a.hasAttribute('data-open-cats')) return;
    addLink(a.getAttribute('href'), a.textContent.trim());
  });

  addTitle('المزيد');
  addLink(prefix + 'orders.html', 'طلباتي');
  addLink(prefix + 'addresses.html', 'عناوين التوصيل');
  addLink(prefix + 'our-branches.html', 'الفروع');
  addLink(prefix + 'help-center.html', 'المساعدة');

  var foot = document.createElement('div');
  foot.className = 'sdrawer__foot';
  foot.textContent = 'توصيل داخل القاهرة والإسكندرية · الدفع عند الاستلام';

  drawer.appendChild(head);
  drawer.appendChild(body);
  drawer.appendChild(foot);
  document.body.appendChild(overlay);
  document.body.appendChild(drawer);

  function open() {
    drawer.classList.add('is-on');
    overlay.classList.add('is-on');
    drawer.setAttribute('aria-hidden', 'false');
    burger.setAttribute('aria-expanded', 'true');
    document.body.classList.add('sdrawer-open');
    var first = drawer.querySelector('a,button');
    if (first) first.focus({ preventScroll: true });
  }
  function close() {
    drawer.classList.remove('is-on');
    overlay.classList.remove('is-on');
    drawer.setAttribute('aria-hidden', 'true');
    burger.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('sdrawer-open');
  }

  burger.addEventListener('click', open);
  x.addEventListener('click', close);
  overlay.addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  drawer.addEventListener('click', function (e) { if (e.target.closest('a')) close(); });
})();

/* ---------- guest vs signed-in: account navigation ---------- */
(function () {
  var signed = false;
  try { signed = !!JSON.parse(localStorage.getItem('hw_user') || 'null'); } catch (e) { signed = false; }
  if (signed) return;
  var accountOnly = ['orders.html', 'addresses.html', 'cards.html', 'settings.html', 'notifications.html', 'newsletter.html'];
  var navs = document.querySelectorAll('.acct__nav');
  Array.prototype.forEach.call(navs, function (nav) {
    Array.prototype.forEach.call(nav.querySelectorAll('a'), function (a) {
      var href = (a.getAttribute('href') || '').split('/').pop();
      var isLogout = /خروج|log ?out/i.test(a.textContent || '');
      if (isLogout) { a.remove(); return; }
      if (accountOnly.indexOf(href) !== -1) a.remove();
    });
    if (!nav.querySelector('a[href$="account.html"]')) {
      var login = document.createElement('a');
      login.href = nav.querySelector('a') ? nav.querySelector('a').getAttribute('href').replace(/[^/]+$/, 'account.html') : 'account.html';
      login.textContent = 'دخول';
      nav.insertBefore(login, nav.firstChild);
    }
  });
  var headAccount = document.querySelector('.tools a[href$="account.html"] .lbl');
  if (headAccount) headAccount.textContent = 'دخول';
})();

/* ---------- shorter search placeholder on narrow phones ---------- */
(function () {
  var q = document.getElementById('q');
  if (!q) return;
  var full = q.getAttribute('placeholder') || '';
  function fit() {
    var w = window.innerWidth;
    if (w < 420) q.setAttribute('placeholder', 'ابحث');
    else if (w < 560) q.setAttribute('placeholder', 'ابحث في القائمة');
    else q.setAttribute('placeholder', full);
  }
  fit();
  window.addEventListener('resize', fit);
})();

/* ---------- accessible label for the pin-only area button on phones ---------- */
(function () {
  var b = document.querySelector('.locbtn');
  if (!b) return;
  var lab = b.querySelector('[data-area-label]');
  function sync() {
    var t = (lab && lab.textContent || '').trim();
    b.setAttribute('aria-label', t ? ('منطقة التوصيل: ' + t) : 'اختار منطقة التوصيل');
  }
  sync();
  if (lab && window.MutationObserver) new MutationObserver(sync).observe(lab, { childList: true, characterData: true, subtree: true });
})();

/* ---------- footer: drop the personal social column ---------- */
(function () {
  var heads = document.querySelectorAll('.ftr h3');
  Array.prototype.forEach.call(heads, function (h) {
    var t = (h.textContent || '').trim();
    if (t.indexOf('تابعنا') === -1 && t.toLowerCase().indexOf('follow') === -1) return;
    var col = h.parentElement;
    if (col && col.parentElement) col.parentElement.removeChild(col);
  });
})();

/* ---------- stock wording: no invented counts ---------- */
(function () {
  var nodes = document.querySelectorAll('.card__stock, [data-stock]');
  Array.prototype.forEach.call(nodes, function (n) {
    var t = (n.textContent || '').trim();
    if (/^متبقي\s/.test(t)) n.textContent = 'متوفر';
    else if (/left in stock$/i.test(t)) n.textContent = 'Available';
  });
})();

/* ---------- product page: size line from the name, price in the sticky bar ---------- */
(function () {
  var pdp = document.querySelector('.pdp');
  if (!pdp) return;
  var L = (window.HW || {}).lang || 'ar';
  var h1 = pdp.querySelector('h1');
  var price = pdp.querySelector('.pdp__price');
  var name = h1 ? (h1.textContent || '').trim() : '';

  var size = '';
  var m = name.match(/(\d+)\s*(?:قطعة|قطع|حبة|كجم|جم|جرام)/);
  if (m) size = m[0];
  else if (/—\s*(صغير|وسط|متوسط|كبير|عائلي)\s*$/.test(name)) size = name.split('—').pop().trim();
  if (size && price) {
    var line = document.createElement('p');
    line.className = 'pdp__size';
    line.textContent = (L === 'ar' ? 'الحجم: ' : 'Size: ') + size;
    price.parentNode.insertBefore(line, price.nextSibling);
  }

  var bar = document.querySelector('.stickybuy');
  if (bar && price && !bar.querySelector('.sb-price')) {
    var sp = document.createElement('span');
    sp.className = 'sb-price';
    sp.textContent = (price.textContent || '').trim();
    bar.insertBefore(sp, bar.firstChild);
  }
})();

/* ---------- category grid: first batch fills whole rows ---------- */
(function () {
  var grid = document.querySelector('[data-grid]');
  if (!grid) return;
  var cards = [].slice.call(grid.querySelectorAll('[data-card]'));
  if (!cards.length) return;
  var cols = window.innerWidth >= 1040 ? 4 : (window.innerWidth >= 700 ? 3 : 2);
  var want = cols * 2;
  var shown = cards.filter(function (c) { return !c.hidden; }).length;
  if (shown < want) {
    cards.slice(shown, want).forEach(function (c) { c.hidden = false; });
  }
  var more = document.querySelector('[data-more]');
  if (more) {
    var left = cards.filter(function (c) { return c.hidden; }).length;
    if (!left) more.hidden = true;
  }
})();

(function () {
  var API = 'https://orders-api.asmaasakr1786.workers.dev/v1/orders';
  var SITE_KEY = 'sk_0aa428792cb6b7317ece04b7a6de12a8';
  var form = document.getElementById('coForm');
  if (!form) return;

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function field(name) {
    var node = form.querySelector('[name="' + name + '"]');
    return node ? String(node.value || '') : '';
  }

  function buildPayload() {
    var cart = read('hw_cart', []) || [];
    var area = read('hw_area', null);
    var products = (window.HW && window.HW.products) || [];
    var items = cart.map(function (line) {
      var product = products.filter(function (p) { return p.id === line.id; })[0] || {};
      var unit = line.extra ? (line.price || product.price || 0) : (product.price || 0);
      var label = product.name || line.id;
      if (line.extra) label += ' — ' + line.extra;
      return { id: line.id, name: label, qty: line.qty, price: Math.round(unit * 100) };
    }).filter(function (item) { return item.name && item.qty > 0; });
    if (!items.length) return null;
    var pickup = (form.querySelector('input[name="ful"]:checked') || {}).value === 'pickup';
    var subtotal = items.reduce(function (sum, item) { return sum + item.price * item.qty; }, 0);
    var shipping = (!pickup && area && area.fee) ? Math.round(area.fee * 100) : 0;
    var address = pickup ? 'استلام من الفرع' : field('addr');
    return {
      site_key: SITE_KEY,
      customer: {
        name: field('name'),
        phone: field('phone'),
        address: address,
        notes: field('notes')
      },
      items: items,
      subtotal: subtotal,
      shipping: shipping,
      total: subtotal + shipping,
      currency: 'EGP',
      meta: {
        fulfilment: pickup ? 'pickup' : 'delivery',
        area: area ? area.name : null,
        lang: (window.HW && window.HW.lang) || 'ar'
      },
      source: 'halwaya-checkout'
    };
  }

  function send(payload) {
    return fetch(API, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true
    }).then(function (res) {
      if (!res.ok) throw new Error('orders ' + res.status);
      return res.json();
    }).then(function (data) {
      var number = document.getElementById('coNumber');
      if (number && data && data.order_number) number.textContent = data.order_number;
      return data;
    });
  }

  function queue(payload) {
    try {
      var pending = read('hw_orders_queue', []);
      pending.push(payload);
      localStorage.setItem('hw_orders_queue', JSON.stringify(pending.slice(-10)));
    } catch (e) {}
  }

  function flush() {
    var pending = read('hw_orders_queue', []);
    if (!pending || !pending.length) return;
    var keep = [];
    var done = 0;
    pending.forEach(function (payload) {
      send(payload).then(function () {
        done += 1;
      }).catch(function () {
        keep.push(payload);
      }).finally(function () {
        done += 1;
        if (done === pending.length) {
          try { localStorage.setItem('hw_orders_queue', JSON.stringify(keep)); } catch (e) {}
        }
      });
    });
  }

  var submitted = false;
  form.addEventListener('submit', function () {
    if (submitted) return;
    submitted = true;
    var payload = buildPayload();
    if (!payload) return;
    send(payload).catch(function () {
      queue(payload);
      var number = document.getElementById('coNumber');
      if (number) number.textContent = 'الطلب لسه ما اتسجلش - جرّب تاني';
    });
  }, true);

  flush();
})();
