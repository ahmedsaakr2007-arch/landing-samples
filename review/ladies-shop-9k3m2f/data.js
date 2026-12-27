/* ============================================================
   Ladies Shop — data layer
   كل البيانات بتتخزن في المتصفح (localStorage) لحد ما يبقى فيه قاعدة بيانات.
   الأسعار فاضية لحد ما صاحبة المتجر تبعت قائمتها.
   ============================================================ */

const LS = (function () {
  const KEY = 'ladiesShop.v2';

  const CATEGORIES = [
    { slug: 'heels',   name: 'هيلز',   desc: 'كعب رفيع ومقدمة مدببة — موديلات لكل خروجة.' },
    { slug: 'bags',    name: 'شنط',    desc: 'شنط يد وتوت وكروس بألوان الموسم.' },
    { slug: 'sets',    name: 'أطقم',   desc: 'حذاء وشنطة بنفس اللون — الطقم كامل.' },
    { slug: 'sneakers',name: 'سنيكرز', desc: 'سنيكرز مريح للشغل والخروجات الطويلة.' },
    { slug: 'slippers',name: 'سليبرز', desc: 'سليبرز صيفي خفيف، داخل البيت وخارجه.' }
  ];

  const ALL_SIZES = [37, 38, 39, 40, 41];

  /* أسماء طرق الدفع — نفس مفاتيح شاشة الدفع */
  const PAY_LABELS = { cod: 'الدفع عند الاستلام', vodafone: 'فودافون كاش', instapay: 'إنستا باي' };

  const COLOURS = {
    black:  { name: 'أسود',  hex: '#141414' },
    gold:   { name: 'ذهبي',  hex: '#c9a227' },
    beige:  { name: 'بيج',   hex: '#d9c3a5' },
    brown:  { name: 'بني',   hex: '#6b4a2f' },
    blue:   { name: 'أزرق',  hex: '#1f4fd8' },
    white:  { name: 'أبيض',  hex: '#f3f2f0' },
    green:  { name: 'أخضر',  hex: '#7d9f72' },
    silver: { name: 'فضي',   hex: '#c4c4c4' },
    red:    { name: 'أحمر',  hex: '#b3261e' },
    pink:   { name: 'وردي',  hex: '#e3a3b3' }
  };

  function c(...keys) { return keys.map(k => COLOURS[k]); }

  /* المنتجات: كل موديل ظاهر في صور المحل نفسها.
     السعر null = السعر عند الطلب (مفيش سعر مخترع). */
  const SEED_PRODUCTS = [
    {
      id: 'p-heel-black-bow', name: 'هيلز أسود بكعب فيونكة', cat: 'heels',
      price: null, sale: null, colours: c('black'), sizes: [37, 38, 39, 40], sizesOff: [41],
      image: 'assets/p-heel-black-bow.jpg', badge: 'جديد', visible: true,
      desc: 'كعب متوسط بمقدمة مدببة وفيونكة على الجنب. أسود سادة يلبس مع أي حاجة.'
    },
    {
      id: 'p-heel-gold', name: 'هيلز ذهبي بكعب عالي', cat: 'heels',
      price: null, sale: null, colours: c('gold'), sizes: [37, 38, 39, 40, 41], sizesOff: [],
      image: 'assets/p-heel-gold.jpg', badge: '', visible: true,
      desc: 'كعب رفيع بلون ذهبي لامع، مناسب للأفراح والمناسبات.'
    },
    {
      id: 'p-heel-gold-2', name: 'هيلز بيج لامع', cat: 'heels',
      price: null, sale: null, colours: c('beige'), sizes: [37, 38, 39], sizesOff: [40, 41],
      image: 'assets/p-heel-gold-2.jpg', badge: '', visible: true,
      desc: 'كعب عالي بلمعة خفيفة ولون بيج هادي، مناسب للخروجات.'
    },
    {
      id: 'p-bag-blue', name: 'شنطة توت أزرق', cat: 'bags',
      price: null, sale: null, colours: c('blue'), sizes: null, sizesOff: [],
      image: 'assets/p-bag-blue.jpg', badge: 'الأكثر مبيعًا', visible: true,
      desc: 'توت واسعة بحمالة طويلة، تشيل اللابتوب والاحتياجات اليومية.'
    },
    {
      id: 'p-bag-straw', name: 'شنطة قش بحرف', cat: 'bags',
      price: null, sale: null, colours: c('beige', 'green'), sizes: null, sizesOff: [],
      image: 'assets/p-bag-straw.jpg', badge: '', visible: true,
      desc: 'شنطة قش بسير جلدي وحرف في النص — موديل الصيف.'
    },
    {
      id: 'p-slide-brown', name: 'سلايد بني وأسود', cat: 'slippers',
      price: null, sale: null, colours: c('brown', 'black'), sizes: [37, 38, 39, 40], sizesOff: [41],
      image: 'assets/p-slide-brown.jpg', badge: '', visible: true,
      desc: 'سلايد بشريطة عريضة بني وأسود، نعل مرن ومريح لكل يوم.'
    },
    {
      id: 'p-slide-black', name: 'سلايد أسود', cat: 'slippers',
      price: null, sale: null, colours: c('black'), sizes: [37, 38, 39, 40], sizesOff: [41],
      image: 'assets/p-slide-black.jpg', badge: '', visible: true,
      desc: 'سلايد أسود بشريطة عريضة ونعل مريح.'
    },
    {
      id: 'p-sneaker-white', name: 'سنيكرز وردي وأبيض', cat: 'sneakers',
      price: null, sale: null, colours: c('white', 'pink'), sizes: [37, 38, 39, 40, 41], sizesOff: [],
      image: 'assets/p-sneaker-white.jpg', badge: 'جديد', visible: true,
      desc: 'سنيكرز وردي وأبيض بنعل عالي شوية، مريح للمشي الطويل.'
    },
  ];

  const SEED_SETTINGS = {
    storeName: 'Ladies Shop',
    tagline: 'شياكتك تكمل من هنا',
    city: 'مدينة 6 أكتوبر',
    facebookId: '100094643640303',
    instagram: 'ladies_shop_276',
    tiktok: 'ladies.shop21',
    orderPhone: '01050097067',
    whatsapp: { enabled: false, number: '201050097067' },
    offersBar: '',
    offersNote: '',
  };

  const MISSING = [
    { id: 'prices', title: 'أسعار وأسماء كل موديل', note: 'المعروف بس سليبر بـ 150 جنيه في فيديو قديم — مش معتمد كسعر.' },
    { id: 'photos', title: 'صور أصلية لكل منتج ولون', note: 'الصور الحالية لقطات من فيديوهات المحل، ومحتاجة صور أصلية لكل لون.' },
    { id: 'delivery', title: 'مناطق التوصيل والرسوم ومدة التوصيل', note: 'وكمان سياسة استبدال المقاس.' },
    { id: 'whatsapp', title: 'تأكيد إن رقم 01050097067 عليه واتساب', note: 'لحد التأكيد زر واتساب مش ظاهر في الموقع.' },
    { id: 'branches', title: 'عناوين الفروع (6 أكتوبر وفرع الجيش) وساعات العمل', note: 'اللي ظهر في بايو إنستجرام: «بجوار كافيه تيوباستو، شارع العشرين، البوابة التانية القديمة، حدائق الأهرام» و«29ج أمام باور جيم» — ناقصة وتحتاج تأكيد كامل مع ساعات العمل.' },
    { id: 'logo', title: 'ملف اللوجو الأصلي إن وجد', note: 'لحد ما يوصل، الاسم مكتوب بخط عادي بدون لوجو مخترع.' }
  ];

  function blank() {
    return { products: JSON.parse(JSON.stringify(SEED_PRODUCTS)), orders: [], settings: JSON.parse(JSON.stringify(SEED_SETTINGS)), missing: {}, seq: 1000 };
  }

  let cache = null;

  function read() {
    if (cache) return cache;
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) { cache = blank(); return cache; }
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.products)) { cache = blank(); return cache; }
      parsed.settings = Object.assign(JSON.parse(JSON.stringify(SEED_SETTINGS)), parsed.settings || {});
      parsed.orders = parsed.orders || [];
      parsed.missing = parsed.missing || {};
      if (typeof parsed.seq !== 'number') parsed.seq = 1000 + parsed.orders.length;
      /* المقاسات للحيلز والسنيكرز والسليبرز بس. الشنط والأطقم مقاس واحد دايمًا،
         حتى لو البيانات القديمة المحفوظة على الجهاز فيها مقاسات. */
      parsed.products.forEach(p => {
        if (p && (p.cat === 'bags' || p.cat === 'sets')) { p.sizes = null; p.sizesOff = []; }
      });
      cache = parsed;
      return cache;
    } catch (e) {
      cache = blank();
      return cache;
    }
  }

  function write() {
    let ok = true;
    try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch (e) { ok = false; }
    document.dispatchEvent(new CustomEvent('ls:change'));
    return ok;
  }

  function reset() {
    cache = blank();
    write();
  }

  /* ---------- المفضلة: بتتخزن على نفس الجهاز ---------- */
  const FAV_KEY = 'ladiesShop.favs.v1';
  function favs() {
    try { const v = JSON.parse(localStorage.getItem(FAV_KEY)); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  function saveFavs(list) {
    try { localStorage.setItem(FAV_KEY, JSON.stringify(list)); } catch (e) {}
    document.dispatchEvent(new CustomEvent('ls:fav'));
  }

  return {
    KEY, CATEGORIES, ALL_SIZES, COLOURS, MISSING_ITEMS: MISSING,
    favs,
    isFav(id) { return favs().indexOf(id) >= 0; },
    toggleFav(id) {
      const list = favs();
      const i = list.indexOf(id);
      if (i >= 0) list.splice(i, 1); else list.unshift(id);
      saveFavs(list);
      return i < 0;
    },
    get products() { return read().products; },
    get orders() { return read().orders; },
    get settings() { return read().settings; },
    get missing() { return read().missing; },
    catName(slug) { const c = CATEGORIES.find(x => x.slug === slug); return c ? c.name : slug; },
    product(id) { return read().products.find(p => p.id === id); },
    visible() { return read().products.filter(p => p.visible !== false); },
    saveProduct(prod) {
      const db = read();
      const i = db.products.findIndex(p => p.id === prod.id);
      if (i >= 0) db.products[i] = prod; else db.products.unshift(prod);
      write();
    },
    deleteProduct(id) {
      const db = read();
      db.products = db.products.filter(p => p.id !== id);
      write();
    },
    /* دفعة واحدة: بتتكتب كلها مرة واحدة، واللي مش موجود بيتسيب زي ما هو */
    applyBulk(changes) {
      const db = read();
      let n = 0;
      (changes || []).forEach(ch => {
        const p = db.products.find(x => x.id === ch.id);
        if (!p) return;
        Object.keys(ch.patch || {}).forEach(k => { p[k] = ch.patch[k]; });
        if (p.cat === 'bags' || p.cat === 'sets') { p.sizes = null; p.sizesOff = []; }
        n++;
      });
      write();
      return n;
    },
    rawState() { return JSON.stringify(read()); },
    restoreRaw(raw) {
      try {
        const parsed = JSON.parse(raw);
        if (!parsed || !Array.isArray(parsed.products)) return false;
        cache = parsed;
        write();
        return true;
      } catch (e) { return false; }
    },
    saveSettings(patch) {
      const db = read();
      db.settings = Object.assign(db.settings, patch);
      write();
    },
    toggleMissing(id) {
      const db = read();
      db.missing[id] = !db.missing[id];
      write();
    },
    /* الطلب بياخد رقمه من المتجر نفسه، وبنتأكد إنه اتخزن فعلًا
       قبل ما السلة تتفرغ — لو التخزين فشل بنرمي خطأ والسلة بتفضل زي ما هي. */
    addOrder(order) {
      const db = read();
      db.seq = (db.seq || 1000) + 1;
      order.id = 'LS-' + db.seq;
      order.date = new Date().toISOString();
      order.status = 'new';
      db.orders.unshift(order);
      const wrote = write();
      let stored = false;
      try {
        const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
        stored = !!(raw && Array.isArray(raw.orders) && raw.orders.some(o => o && o.id === order.id));
      } catch (e) { stored = false; }
      if (!wrote || !stored) {
        /* رجعنا الحاجة زي ما كانت: مفيش طلب وهمي في الذاكرة */
        db.orders = db.orders.filter(o => o.id !== order.id);
        db.seq = db.seq - 1;
        throw new Error('order-not-saved');
      }
      return order;
    },
    order(id) { return read().orders.find(o => o.id === id); },
    payLabel(k) { return PAY_LABELS[k] || PAY_LABELS.cod; },
    setOrderStatus(id, status) {
      const db = read();
      const o = db.orders.find(x => x.id === id);
      if (o) { o.status = status; write(); }
    },
    reset,
    money(n) { return Number(n).toLocaleString('en-US') + ' ج.م'; },
    /* نص الطلب اللي بيتبعت على فيسبوك */
    orderText(order) {
      const lines = ['طلب من موقع Ladies Shop', 'رقم الطلب: ' + order.id, ''];
      order.items.forEach(it => {
        lines.push('• ' + it.name + ' — مقاس ' + (it.size || '—') + ' — لون ' + it.colour + ' — عدد ' + it.qty);
      });
      lines.push('', 'الاسم: ' + order.customer.name, 'الموبايل: ' + order.customer.phone, 'العنوان: ' + order.customer.address + '، ' + order.customer.city);
      if (order.customer.notes) lines.push('ملاحظات: ' + order.customer.notes);
      lines.push('', 'الدفع: ' + (PAY_LABELS[order.payment] || PAY_LABELS.cod));
      return lines.join('\n');
    }
  };
})();
