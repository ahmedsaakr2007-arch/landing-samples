/* ============================================================
   Ladies Shop — data layer
   كل البيانات بتتخزن في المتصفح (localStorage) لحد ما يبقى فيه قاعدة بيانات.
   الأسعار فاضية لحد ما صاحبة المتجر تبعت قائمتها.
   ============================================================ */

const LS = (function () {
  const KEY = 'ladiesShop.v1';

  const CATEGORIES = [
    { slug: 'heels',   name: 'هيلز',   desc: 'كعب رفيع ومقدمة مدببة — موديلات لكل خروجة.' },
    { slug: 'bags',    name: 'شنط',    desc: 'شنط يد وتوت وكروس بألوان الموسم.' },
    { slug: 'sets',    name: 'أطقم',   desc: 'حذاء وشنطة بنفس اللون — الطقم كامل.' },
    { slug: 'sneakers',name: 'سنيكرز', desc: 'سنيكرز مريح للشغل والخروجات الطويلة.' },
    { slug: 'slippers',name: 'سليبرز', desc: 'سليبرز صيفي خفيف، داخل البيت وخارجه.' }
  ];

  const ALL_SIZES = [37, 38, 39, 40, 41];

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
      id: 'p-heel-gold', name: 'هيلز ذهبي بكعب رفيع', cat: 'heels',
      price: null, sale: null, colours: c('gold'), sizes: [37, 38, 39, 40, 41], sizesOff: [],
      image: 'assets/p-heel-gold.jpg', badge: '', visible: true,
      desc: 'كعب رفيع بلون ذهبي لامع، مناسب للأفراح والمناسبات.'
    },
    {
      id: 'p-heel-gold-2', name: 'هيلز ذهبي لامع', cat: 'heels',
      price: null, sale: null, colours: c('gold', 'beige'), sizes: [37, 38, 39], sizesOff: [40, 41],
      image: 'assets/p-heel-gold-2.jpg', badge: '', visible: true,
      desc: 'موديل بكعب عالي ولمعة خفيفة، متوفر بدرجتين قريبين من بعض.'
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
      id: 'p-bag-brown', name: 'شنطة كتف بني', cat: 'bags',
      price: null, sale: null, colours: c('brown', 'beige'), sizes: null, sizesOff: [],
      image: 'assets/p-bag-brown.jpg', badge: '', visible: true,
      desc: 'شنطة كتف بحجم متوسط، جلد مطفّي وحمالة قابلة للتعديل.'
    },
    {
      id: 'p-slipper-gold', name: 'سليبرز ذهبي', cat: 'slippers',
      price: null, sale: null, colours: c('gold'), sizes: [37, 38, 39, 40, 41], sizesOff: [],
      image: 'assets/p-slipper-gold.jpg', badge: '', visible: true,
      desc: 'سليبرز صيفي بسيور ذهبية، خفيف على الرجل.'
    },
    {
      id: 'p-slide-brown-black', name: 'سلايد بني وأسود', cat: 'slippers',
      price: null, sale: null, colours: c('brown', 'black'), sizes: [37, 38, 39, 40], sizesOff: [41],
      image: 'assets/p-slide-brown-black.jpg', badge: '', visible: true,
      desc: 'سلايد بشريطة عريضة، متوفر بلونين.'
    },
    {
      id: 'p-slide-brown', name: 'سلايد بني', cat: 'slippers',
      price: null, sale: null, colours: c('brown'), sizes: [37, 38, 39, 40, 41], sizesOff: [],
      image: 'assets/p-slide-brown.jpg', badge: '', visible: true,
      desc: 'سلايد بني ناعم بنعل مرن، مناسب لكل يوم.'
    },
    {
      id: 'p-sneaker-white', name: 'سنيكرز أبيض', cat: 'sneakers',
      price: null, sale: null, colours: c('white', 'pink'), sizes: [37, 38, 39, 40, 41], sizesOff: [],
      image: 'assets/p-sneaker-white.jpg', badge: 'جديد', visible: true,
      desc: 'سنيكرز أبيض بنعل عالي شوية، مريح للمشي الطويل.'
    },
    {
      id: 'p-sneaker-chunky', name: 'سنيكرز أبيض بمنصة', cat: 'sneakers',
      price: null, sale: null, colours: c('white'), sizes: [37, 38, 39, 40], sizesOff: [41],
      image: 'assets/p-sneaker-chunky.jpg', badge: '', visible: true,
      desc: 'سنيكرز بمنصة عالية وتفاصيل بسيطة، أبيض سادة.'
    },
    {
      id: 'p-set', name: 'طقم متناسق — حذاء وشنطة', cat: 'sets',
      price: null, sale: null, colours: c('gold', 'beige', 'black'), sizes: null, sizesOff: [],
      image: 'assets/p-set.jpg', badge: 'حسب الطلب', visible: true,
      desc: 'بنظبّطلك حذاء وشنطة بنفس اللون — قولي اللون والمقاس وإحنا نجهّزه.'
    }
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
    offersBar: 'عروض Ladies Shop مستمرة مبتتنهيش',
    offersNote: 'موديلات جديدة كل أسبوع — تابعينا على فيسبوك وإنستجرام.'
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
    try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch (e) {}
    document.dispatchEvent(new CustomEvent('ls:change'));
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
    addOrder(order) {
      const db = read();
      db.seq = (db.seq || 1000) + 1;
      order.id = 'LS-' + db.seq;
      order.date = new Date().toISOString();
      order.status = 'new';
      db.orders.unshift(order);
      write();
      return order;
    },
    order(id) { return read().orders.find(o => o.id === id); },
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
      lines.push('', 'الدفع: عند الاستلام');
      return lines.join('\n');
    }
  };
})();
