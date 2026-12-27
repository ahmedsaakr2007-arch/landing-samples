/* ============================================================
   Ladies Shop — bulk paste importer
   Takes a whole price list or offer list in one paste, shows a
   preview of every change, and refuses any row it cannot read
   instead of guessing. Nothing is saved until the preview is
   applied.
   ============================================================ */

(function (root) {
  'use strict';

  /* ---------- strings (Arabic + English, no Arabic in EN mode) ---------- */
  const STR = {
    ar: {
      nav: 'لصق قائمة',
      title: 'لصق قائمة',
      sub: 'الصق القائمة كاملة، شوف المعاينة، وبعدين احفظ',
      pTitle: 'قائمة الأسعار',
      pSub: 'صف لكل منتج: الاسم | السعر | المقاسات | الألوان',
      pHint: 'الفاصل بين الخانات: | أو تاب أو ; أو , — المقاسات والألوان اختيارية. مثال: هيلز أسود بكعب فيونكة | 850 | 37,38,39 | أسود',
      pPlace: 'هيلز أسود بكعب فيونكة | 850 | 37,38,39 | أسود\nشنطة قش بحرف | 650 | | بيج، أخضر',
      oTitle: 'قائمة العروض',
      oSub: 'صف لكل عرض: الاسم | السعر قبل | السعر بعد',
      oHint: 'لو المنتج ليه سعر في الكتالوج، تقدر تكتب الاسم | سعر العرض بس. نسبة الخصم بتتحسب من الرقمين.',
      oPlace: 'هيلز أسود بكعب فيونكة | 850 | 700',
      preview: 'معاينة',
      apply: 'طبّق التغييرات',
      clear: 'مسح',
      undo: 'تراجع',
      row: 'صف',
      product: 'المنتج',
      price: 'السعر',
      sizes: 'المقاسات',
      colours: 'الألوان',
      sale: 'سعر العرض',
      status: 'الحالة',
      ready: 'جاهز',
      noChange: 'مفيش تغيير',
      rejected: 'مرفوض',
      noPrice: 'السعر عند الطلب',
      oneSize: 'مقاس واحد',
      soldOut: 'نافد',
      unchanged: 'زي ما هو',
      emptyPaste: 'الصق القائمة الأول',
      nothingReady: 'مفيش صف جاهز — راجع الصفوف المرفوضة تحت',
      summary: '{ok} صف جاهز، {no} صف مرفوض، من {all} صف',
      applied: 'اتحفظ {n} صف ✓',
      undone: 'رجعت القائمة زي ما كانت',
      headerSkipped: 'اتخطينا سطر العناوين',
      eNameEmpty: 'اسم المنتج فاضي',
      eNotFound: 'مش لاقي المنتج في الكتالوج: {v}',
      eAmbiguous: 'أكتر من منتج بنفس الاسم: {v}',
      ePriceBad: 'السعر مش رقم صحيح: {v}',
      ePriceEmpty: 'خانة السعر فاضية',
      eCellUnknown: 'خانة مش مفهومة: {v}',
      eCells: 'الصف فيه {n} خانات — المتوقع ٢ لـ ٤',
      eSizeBad: 'مقاس مش معروف: {v} — المقاسات 37 لـ 41',
      eSizeOnBag: 'الشنط والأطقم مقاس واحد، مفيش خانة مقاسات',
      eColourBad: 'لون مش معروف: {v}',
      eSaleNotLower: 'سعر العرض لازم يكون أقل من السعر قبل الخصم',
      eSaleNeedsPrice: 'محتاج السعر قبل الخصم في نفس الصف — المنتج لسه من غير سعر',
      eOfferCells: 'صف العرض محتاج الاسم وسعر العرض على الأقل'
    },
    en: {
      nav: 'Paste a list',
      title: 'Paste a list',
      sub: 'Paste the whole list, check the preview, then save',
      pTitle: 'Price list',
      pSub: 'One row per product: name | price | sizes | colours',
      pHint: 'Separate cells with | tab ; or , — sizes and colours are optional. Example: Gold heel | 850 | 37,38,39 | gold',
      pPlace: 'Product name | 850 | 37,38,39 | black',
      oTitle: 'Offer list',
      oSub: 'One row per offer: name | price before | price after',
      oHint: 'If the product already has a price, name | offer price is enough. The discount is calculated from the two numbers.',
      oPlace: 'Product name | 850 | 700',
      preview: 'Preview',
      apply: 'Apply changes',
      clear: 'Clear',
      undo: 'Undo',
      row: 'Row',
      product: 'Product',
      price: 'Price',
      sizes: 'Sizes',
      colours: 'Colours',
      sale: 'Offer price',
      status: 'Status',
      ready: 'Ready',
      noChange: 'No change',
      rejected: 'Rejected',
      noPrice: 'Price on request',
      oneSize: 'One size',
      soldOut: 'sold out',
      unchanged: 'unchanged',
      emptyPaste: 'Paste the list first',
      nothingReady: 'No row is ready — check the rejected rows below',
      summary: '{ok} ready, {no} rejected, out of {all} rows',
      applied: 'Saved {n} rows ✓',
      undone: 'List restored to how it was',
      headerSkipped: 'Header row skipped',
      eNameEmpty: 'Product name is empty',
      eNotFound: 'Not in the catalogue: {v}',
      eAmbiguous: 'More than one product has this name: {v}',
      ePriceBad: 'Price is not a whole number: {v}',
      ePriceEmpty: 'Price cell is empty',
      eCellUnknown: 'Cell not understood: {v}',
      eCells: 'Row has {n} cells — expected 2 to 4',
      eSizeBad: 'Unknown size: {v} — sizes run 37 to 41',
      eSizeOnBag: 'Bags and sets are one size, no size column',
      eColourBad: 'Unknown colour: {v}',
      eSaleNotLower: 'Offer price must be lower than the price before',
      eSaleNeedsPrice: 'Needs the price before in the same row — this product has no price yet',
      eOfferCells: 'An offer row needs at least the name and the offer price'
    }
  };

  function lang() {
    try { return (typeof I18N !== 'undefined' && I18N.isEn()) ? 'en' : 'ar'; } catch (e) { return 'ar'; }
  }
  function t(key, vars) {
    let s = (STR[lang()] && STR[lang()][key]) || STR.ar[key] || key;
    if (vars) Object.keys(vars).forEach(k => { s = s.split('{' + k + '}').join(String(vars[k])); });
    return s;
  }

  /* ---------- normalising helpers ---------- */
  const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  const toLatinDigits = s => String(s == null ? '' : s).replace(/[٠-٩]/g, d => String(AR_DIGITS.indexOf(d)));

  function norm(s) {
    return toLatinDigits(s)
      .replace(/[\u0640\u064B-\u0652]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim().toLowerCase();
  }

  function colourTable() {
    const out = {};
    const list = (typeof LS !== 'undefined' && LS.COLOURS) || {};
    Object.keys(list).forEach(k => { out[norm(list[k].name)] = list[k]; });
    return out;
  }

  function parsePrice(raw) {
    let s = toLatinDigits(raw);
    if (!String(s).trim()) return { err: 'ePriceEmpty', v: raw };
    s = s.replace(/(ج\.?\s*م|جنيه|جم|EGP|L\.?\s*E|LE)/gi, '');
    s = s.replace(/[٬,\s]/g, '');
    if (!s || !/^\d+$/.test(s)) return { err: 'ePriceBad', v: raw };
    const n = parseInt(s, 10);
    if (!n) return { err: 'ePriceBad', v: raw };
    return { n };
  }

  function parseSizes(raw) {
    const s = toLatinDigits(raw).trim();
    if (!s) return { none: true };
    if (/^(مقاس واحد|بدون|كل المقاسات|كل)$/.test(norm(s))) return { none: true };
    const range = s.match(/^(\d{2})\s*[-–—]\s*(\d{2})$/);
    let list;
    if (range) {
      const a = parseInt(range[1], 10), b = parseInt(range[2], 10);
      if (b < a) return { err: 'eSizeBad', v: raw };
      list = [];
      for (let i = a; i <= b; i++) list.push(i);
    } else {
      list = s.split(/[,\u060C\/\s]+/).filter(Boolean).map(x => parseInt(toLatinDigits(x), 10));
    }
    const allowed = (typeof LS !== 'undefined' && LS.ALL_SIZES) || [37, 38, 39, 40, 41];
    const bad = list.filter(n => allowed.indexOf(n) < 0 || isNaN(n));
    if (!list.length || bad.length) return { err: 'eSizeBad', v: raw };
    return { sizes: list.slice().sort((a, b) => a - b) };
  }

  function parseColours(raw) {
    const s = String(raw || '').trim();
    if (!s) return { none: true };
    const tokens = s.replace(/\s+و\s*/g, '،').split(/[،,\u060C\/\s]+/).filter(Boolean);
    const table = colourTable();
    const out = [], bad = [];
    tokens.forEach(tok => {
      const hit = table[norm(tok)];
      if (hit) { if (!out.some(c => c.name === hit.name)) out.push(hit); }
      else bad.push(tok);
    });
    if (bad.length) return { err: 'eColourBad', v: bad.join('، ') };
    if (!out.length) return { none: true };
    return { colours: out };
  }

  /* ---------- line splitting ---------- */
  function splitCells(line) {
    const seps = ['\t', '|', ';', ',', '\u060C'];
    for (let i = 0; i < seps.length; i++) {
      if (line.indexOf(seps[i]) >= 0) return line.split(seps[i]).map(x => x.trim());
    }
    return [line.trim()];
  }

  const HEADER_WORDS = ['الاسم', 'اسم المنتج', 'المنتج', 'السعر', 'المقاسات', 'المقاس', 'الالوان', 'اللون', 'سعر العرض', 'name', 'product', 'price', 'sizes', 'colours'];

  function isHeader(cells) {
    const first = norm(cells[0]);
    if (HEADER_WORDS.indexOf(first) < 0) return false;
    return cells.slice(1).every(c => {
      const n = norm(c);
      return !n || HEADER_WORDS.indexOf(n) >= 0 || /^السعر|سعر/.test(n);
    });
  }

  /* ---------- product rows ---------- */
  function findProduct(name) {
    const target = norm(name);
    if (!target) return { err: 'eNameEmpty' };
    const all = (typeof LS !== 'undefined' && LS.products) || [];
    const exact = all.filter(p => norm(p.name) === target);
    if (exact.length === 1) return { p: exact[0] };
    if (exact.length > 1) return { err: 'eAmbiguous', v: name };
    const loose = all.filter(p => norm(p.name).replace(/\s/g, '') === target.replace(/\s/g, ''));
    if (loose.length === 1) return { p: loose[0] };
    return { err: 'eNotFound', v: name };
  }

  function moneyText(n) {
    return n == null ? t('noPrice') : Number(n).toLocaleString('en-US') + ' ' + (lang() === 'en' ? 'EGP' : 'ج.م');
  }
  function sizesText(p) {
    const on = (p.sizes || []).slice().sort((a, b) => a - b);
    const off = (p.sizesOff || []).slice().sort((a, b) => a - b);
    if (p.sizes === null) return t('oneSize');
    const all = on.concat(off).sort((a, b) => a - b);
    return all.length ? all.join('، ') : t('oneSize');
  }
  function coloursText(p) {
    return (p.colours || []).map(c => c.name).join('، ');
  }

  function parseProducts(text) {
    const lines = String(text || '').split(/\r?\n/);
    const rows = [];
    let headerSkipped = false;

    lines.forEach((rawLine, i) => {
      const line = rawLine.trim();
      if (!line || line.charAt(0) === '#') return;
      const cells = splitCells(line);
      if (!rows.length && !headerSkipped && isHeader(cells)) { headerSkipped = true; return; }

      const row = { line: i + 1, raw: line, status: 'ready', err: null, patch: {}, diff: {} };

      if (cells.length < 2 || cells.length > 4) {
        row.status = 'error'; row.err = { key: 'eCells', v: String(cells.length) };
        rows.push(row); return;
      }

      const found = findProduct(cells[0]);
      if (found.err) { row.status = 'error'; row.err = found; rows.push(row); return; }
      const p = found.p;
      row.productId = p.id;
      row.productName = p.name;

      const priceRes = parsePrice(cells[1]);
      if (priceRes.err) { row.status = 'error'; row.err = priceRes; rows.push(row); return; }
      if (priceRes.n !== p.price) {
        row.patch.price = priceRes.n;
        row.diff.price = { from: moneyText(p.price), to: moneyText(priceRes.n) };
      }

      let sizesGiven = false, coloursGiven = false;
      for (let c = 2; c < cells.length; c++) {
        const cell = cells[c];
        if (!cell) continue;
        const sizeCell = /\d/.test(toLatinDigits(cell)) || /^(مقاس واحد|بدون|كل المقاسات|كل)$/.test(norm(cell));

        if (sizeCell) {
          if (sizesGiven) { row.status = 'error'; row.err = { key: 'eCellUnknown', v: cell }; break; }
          const sz = parseSizes(cell);
          if (sz.err) { row.status = 'error'; row.err = sz; break; }
          sizesGiven = true;
          if (p.cat === 'bags' || p.cat === 'sets') { row.status = 'error'; row.err = { key: 'eSizeOnBag' }; break; }
          const on = sz.sizes;
          const off = ((typeof LS !== 'undefined' && LS.ALL_SIZES) || [37, 38, 39, 40, 41]).filter(s => on.indexOf(s) < 0);
          const same = Array.isArray(p.sizes) && p.sizes.slice().sort((a, b) => a - b).join(',') === on.join(',') &&
                       (p.sizesOff || []).slice().sort((a, b) => a - b).join(',') === off.join(',');
          if (!same) {
            row.patch.sizes = on;
            row.patch.sizesOff = off;
            row.diff.sizes = { from: sizesText(p), to: on.join('، ') + (off.length ? ' · ' + t('soldOut') + ' ' + off.join('، ') : '') };
          }
          continue;
        }

        if (coloursGiven) { row.status = 'error'; row.err = { key: 'eCellUnknown', v: cell }; break; }
        const co = parseColours(cell);
        if (co.err) { row.status = 'error'; row.err = co; break; }
        if (co.none) { row.status = 'error'; row.err = { key: 'eCellUnknown', v: cell }; break; }
        coloursGiven = true;
        const names = co.colours.map(x => x.name).join('، ');
        if (names !== coloursText(p)) {
          row.patch.colours = co.colours;
          row.diff.colours = { from: coloursText(p), to: names };
        }
      }

      if (row.status === 'ready' && !Object.keys(row.patch).length) row.status = 'nochange';
      rows.push(row);
    });

    return { rows: rows, headerSkipped: headerSkipped };
  }

  /* ---------- offer rows ---------- */
  function parseOffers(text) {
    const lines = String(text || '').split(/\r?\n/);
    const rows = [];
    let headerSkipped = false;

    lines.forEach((rawLine, i) => {
      const line = rawLine.trim();
      if (!line || line.charAt(0) === '#') return;
      const cells = splitCells(line);
      if (!rows.length && !headerSkipped && isHeader(cells)) { headerSkipped = true; return; }

      const row = { line: i + 1, raw: line, status: 'ready', err: null, patch: {}, diff: {} };
      if (cells.length < 2 || cells.length > 3) {
        row.status = 'error'; row.err = { key: cells.length > 3 ? 'eCells' : 'eOfferCells', v: String(cells.length) };
        rows.push(row); return;
      }

      const found = findProduct(cells[0]);
      if (found.err) { row.status = 'error'; row.err = found; rows.push(row); return; }
      const p = found.p;
      row.productId = p.id; row.productName = p.name;

      let before = p.price, sale = null;

      if (cells.length === 3) {
        const beforeRes = parsePrice(cells[1]);
        if (beforeRes.err) { row.status = 'error'; row.err = beforeRes; rows.push(row); return; }
        before = beforeRes.n;
        const saleRes = parsePrice(cells[2]);
        if (saleRes.err) { row.status = 'error'; row.err = saleRes; rows.push(row); return; }
        sale = saleRes.n;
      } else {
        if (p.price == null) { row.status = 'error'; row.err = { key: 'eSaleNeedsPrice' }; rows.push(row); return; }
        const saleRes = parsePrice(cells[1]);
        if (saleRes.err) { row.status = 'error'; row.err = saleRes; rows.push(row); return; }
        sale = saleRes.n;
      }

      if (sale >= before) { row.status = 'error'; row.err = { key: 'eSaleNotLower' }; rows.push(row); return; }

      if (before !== p.price) {
        row.patch.price = before;
        row.diff.price = { from: moneyText(p.price), to: moneyText(before) };
      }
      if (sale !== p.sale) {
        row.patch.sale = sale;
        row.diff.sale = { from: p.sale == null ? '—' : moneyText(p.sale), to: moneyText(sale) };
      }
      if (row.status === 'ready' && !Object.keys(row.patch).length) row.status = 'nochange';
      rows.push(row);
    });

    return { rows: rows, headerSkipped: headerSkipped };
  }

  /* ---------- UI ---------- */
  const state = {
    products: { rows: null, headerSkipped: false, snapshot: null },
    offers: { rows: null, headerSkipped: false, snapshot: null }
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function errText(err) {
    if (!err) return '';
    return t(err.key || err.err, { v: err.v == null ? '' : err.v });
  }

  function cell(v, changed) {
    if (!changed) return '<span style="color:var(--muted)">' + esc(t('unchanged')) + '</span>';
    return '<span style="color:var(--muted);text-decoration:line-through">' + esc(v.from) + '</span> → <b>' + esc(v.to) + '</b>';
  }

  function previewHtml(kind) {
    const st = state[kind];
    if (!st.rows) return '';
    const rows = st.rows;
    const ok = rows.filter(r => r.status === 'ready').length;
    const no = rows.filter(r => r.status === 'nochange').length;
    const bad = rows.filter(r => r.status === 'error').length;

    const head = '<table><thead><tr><th>' + esc(t('row')) + '</th><th>' + esc(t('product')) + '</th><th>' + esc(t('price')) + '</th>' +
      (kind === 'offers' ? '<th>' + esc(t('sale')) + '</th>' : '<th>' + esc(t('sizes')) + '</th><th>' + esc(t('colours')) + '</th>') +
      '<th>' + esc(t('status')) + '</th></tr></thead><tbody>';

    const body = rows.map(r => {
      const name = r.productName ? esc(r.productName) : '<span style="color:var(--muted)">' + esc((r.raw || '').split(/[\t|;,،]/)[0]) + '</span>';
      const status = r.status === 'error'
        ? '<span class="pill cancelled">' + esc(t('rejected')) + '</span><div style="font-size:9.5px;color:#a3271f;margin-top:2px">' + esc(errText(r.err)) + '</div>'
        : (r.status === 'nochange'
          ? '<span class="pill">' + esc(t('noChange')) + '</span>'
          : '<span class="pill delivered">' + esc(t('ready')) + '</span>');
      const cells = kind === 'offers'
        ? '<td>' + cell(r.diff.price, r.diff.price) + '</td><td>' + cell(r.diff.sale, r.diff.sale) + '</td>'
        : '<td>' + cell(r.diff.price, r.diff.price) + '</td><td>' + cell(r.diff.sizes, r.diff.sizes) + '</td><td>' + cell(r.diff.colours, r.diff.colours) + '</td>';
      return '<tr><td style="color:var(--muted)">' + r.line + '</td><td style="font-weight:700">' + name + '</td>' + cells + '<td>' + status + '</td></tr>';
    }).join('');

    return '<div style="margin-top:10px"><div style="font-size:10.5px;color:var(--muted);margin-bottom:6px">' +
      esc(t('summary', { ok: ok, no: no, all: rows.length })) +
      (st.headerSkipped ? ' · ' + esc(t('headerSkipped')) : '') + '</div>' + head + body + '</tbody></table>' +
      '<div style="display:flex;gap:7px;margin-top:10px;flex-wrap:wrap">' +
        '<button class="btn rose sm" data-papply="' + kind + '"' + (ok ? '' : ' disabled style="opacity:.45"') + '>' + esc(t('apply')) + (ok ? ' (' + ok + ')' : '') + '</button>' +
        '<button class="btn ghost sm" data-pclear="' + kind + '">' + esc(t('clear')) + '</button>' +
        (st.snapshot ? '<button class="btn ghost sm" data-pundo="' + kind + '">' + esc(t('undo')) + '</button>' : '') +
      '</div></div>';
  }

  function panelHtml(kind) {
    const isOffers = kind === 'offers';
    return '<div class="panel" style="margin-bottom:12px">' +
      '<div class="panel-head"><div><h2>' + esc(t(isOffers ? 'oTitle' : 'pTitle')) + '</h2>' +
        '<div class="sub">' + esc(t(isOffers ? 'oSub' : 'pSub')) + '</div></div></div>' +
      '<div class="field"><textarea id="paste-' + kind + '" rows="6" style="width:100%;font:600 11.5px/1.7 \'Cairo\',sans-serif;padding:10px;border:1px solid var(--line-2);border-radius:10px" placeholder="' + esc(t(isOffers ? 'oPlace' : 'pPlace')) + '"></textarea></div>' +
      '<p class="note" style="margin-top:6px">' + esc(t(isOffers ? 'oHint' : 'pHint')) + '</p>' +
      '<div style="display:flex;gap:7px;margin-top:8px;flex-wrap:wrap">' +
        '<button class="btn rose sm" data-pprev="' + kind + '">' + esc(t('preview')) + '</button>' +
      '</div>' +
      '<div id="paste-out-' + kind + '"></div>' +
      '</div>';
  }

  function render(container, opts) {
    const o = opts || {};
    container.innerHTML = panelHtml('products') + panelHtml('offers');

    ['products', 'offers'].forEach(kind => {
      const ta = document.getElementById('paste-' + kind);
      const out = document.getElementById('paste-out-' + kind);
      if (!ta || !out) return;
      if (state[kind].text) ta.value = state[kind].text;
      if (state[kind].rows) out.innerHTML = previewHtml(kind);

      ta.oninput = () => { state[kind].text = ta.value; };
    });

    container.onclick = e => {
      const prev = e.target.closest('[data-pprev]');
      if (prev) {
        const kind = prev.dataset.pprev;
        const ta = document.getElementById('paste-' + kind);
        const out = document.getElementById('paste-out-' + kind);
        const text = (ta.value || '').trim();
        if (!text) { if (o.toast) o.toast(t('emptyPaste')); return; }
        const parsed = kind === 'offers' ? parseOffers(text) : parseProducts(text);
        state[kind].text = ta.value;
        state[kind].rows = parsed.rows;
        state[kind].headerSkipped = parsed.headerSkipped;
        out.innerHTML = previewHtml(kind);
        if (!parsed.rows.length && o.toast) o.toast(t('nothingReady'));
        return;
      }

      const clr = e.target.closest('[data-pclear]');
      if (clr) {
        const kind = clr.dataset.pclear;
        state[kind] = { rows: null, headerSkipped: false, snapshot: null, text: '' };
        render(container, opts);
        return;
      }

      const undo = e.target.closest('[data-pundo]');
      if (undo) {
        const kind = undo.dataset.pundo;
        const snap = state[kind].snapshot;
        if (snap && LS.restoreRaw(snap)) {
          state[kind].snapshot = null;
          state[kind].rows = null;
          if (o.toast) o.toast(t('undone'));
          if (o.onChange) o.onChange();
          render(container, opts);
        }
        return;
      }

      const apply = e.target.closest('[data-papply]');
      if (apply) {
        const kind = apply.dataset.papply;
        const ready = (state[kind].rows || []).filter(r => r.status === 'ready');
        if (!ready.length) { if (o.toast) o.toast(t('nothingReady')); return; }
        state[kind].snapshot = LS.rawState();
        const n = LS.applyBulk(ready.map(r => ({ id: r.productId, patch: r.patch })));
        if (o.toast) o.toast(t('applied', { n: n }));
        if (o.onChange) o.onChange();
        /* بعد الحفظ بنعيد قراءة نفس النص على البيانات الجديدة، فاللي اتطبّق يبان «مفيش تغيير»
           وزرار التراجع يفضل موجود */
        const again = kind === 'offers' ? parseOffers(state[kind].text) : parseProducts(state[kind].text);
        state[kind].rows = again.rows;
        state[kind].headerSkipped = again.headerSkipped;
        render(container, opts);
        return;
      }
    };
  }

  root.PASTE = { render: render, parseProducts: parseProducts, parseOffers: parseOffers, norm: norm, t: t };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.PASTE;
})(typeof window !== 'undefined' ? window : globalThis);
