/* Gogoshi interface language, theme, and the live shop clock.
   Product names and descriptions never pass through here: only UI chrome. */
const GogoI18N = (() => {
  const LKEY = 'gogoshi_lang_v1';

  const MAP = {
    'الرئيسية': 'Home', 'المتجر': 'Shop', 'المنيو': 'Menu', 'حسابي': 'Account', 'المفضلة': 'Favourites',
    'السلة': 'Cart', 'العروض': 'Offers', 'الكل': 'All', 'رجوع': 'Back', 'ابحث': 'Search',
    'شوف المنيو': 'See the menu', 'اطلب الآن ←': 'Order now →', 'عرض الكل ‹': 'View all ‹',
    'التصنيفات': 'Categories', 'الأكثر مبيعًا': 'Best sellers', 'أهلاً بيك': 'Welcome',
    'نفسك في حاجة حلوة النهاردة؟': 'In the mood for something sweet?', 'التوصيل إلى': 'Delivering to',
    'الحياة قصيرة… كل الدونات الأول': 'Life is short… eat the donut first',
    'دوناتس تتعمل كل يوم في المطبخ، ٣٠ نكهة، وتوصلك لباب البيت.': 'Made fresh every day, 30 flavours, delivered to your door.',
    'الحد الأدنى للطلب ١٦ قطعة': 'Minimum order 16 pieces', 'والتوصيل مجاني على الطلبات فوق ٧٠٠ ج': 'Free delivery over 700 EGP',
    'المنيو كامل': 'The full menu',
    'كل دوناتة بتتعمل في نفس اليوم. اختار عادي أو ميني، والحد الأدنى للطلب ١٦ قطعة.': 'Every donut is made the same day. Pick regular or mini, minimum order 16 pieces.',
    'مفيش نتايج للبحث ده. جرّب كلمة تانية.': 'No results for that search. Try another word.',
    'سلة الطلب': 'Your cart', 'سلة الطلب · إتمام الطلب': 'Cart · Checkout', 'رجوع للمنيو': 'Back to the menu',
    'عنوان التوصيل': 'Delivery address', 'الاسم بالكامل': 'Full name', 'اسمك': 'Your name',
    'رقم الموبايل': 'Mobile number', 'العنوان بالتفصيل': 'Address in detail', 'المنطقة': 'Area',
    'علامة مميزة (اختياري)': 'Landmark (optional)', 'مثال: جنب مسجد…': 'e.g. next to the mosque…',
    'طريقة الدفع': 'Payment method', 'الدفع عند الاستلام': 'Cash on delivery', '— كاش للسواق': '— cash to the driver',
    'الدفع بالبطاقة': 'Card payment', '— قريبًا': '— coming soon', 'ملخص الطلب': 'Order summary',
    'المجموع الفرعي': 'Subtotal', 'رسوم التوصيل': 'Delivery fee', 'الإجمالي': 'Total',
    'الأسعار نهائية وشاملة كل حاجة.': 'Prices are final and all-inclusive.',
    'الطلب بيوصل خلال ٣٠–٤٥ دقيقة': 'Delivery takes 30–45 minutes',
    'اختار المنطقة': 'Choose your area', 'السلة فاضية': 'Your cart is empty', 'أضف': 'Add',
    'مبروك — التوصيل مجاني على الطلب ده': 'Free delivery on this order', 'الحد الأدنى': 'Minimum',
    'تمام — الطلب جاهز، الدفع كاش عند الاستلام.': 'All set — pay cash on delivery.',
    'اختار منتجات الأول': 'Pick some products first', '← كمّل الطلب': 'Continue to checkout →',
    'اكتب الاسم بالكامل': 'Enter your full name', 'اكتب العنوان بالتفصيل': 'Enter your address',
    'رقم الموبايل لازم ١١ رقم ويبدأ بـ 01': 'Mobile must be 11 digits and start with 01',
    'تأكيد الطلب': 'Order confirmation', 'تم تسجيل طلبك': 'Your order is in', 'جاري تحميل الطلب…': 'Loading your order…',
    'مفيش طلب بالرقم ده.': 'No order with that number.', 'ابعت الطلب على واتساب المحل': 'Send the order on WhatsApp',
    'الطلب بيتبقى مؤكد بعد ما المحل يرد على واتساب.': 'The order is confirmed once the shop replies on WhatsApp.',
    'اطلب تاني': 'Order again', 'التوصيل': 'Delivery', 'مجاني': 'Free', 'قطعة': 'pieces', 'ج.م': 'EGP', 'ج': 'EGP',
    'دخول لوحة التحكم': 'Sign in to the dashboard', 'اللوحة دي لصاحب المحل.': 'This dashboard is for the shop owner.',
    'كلمة السر': 'Password', 'دخول': 'Sign in', 'لوحة التحكم': 'Dashboard', 'الطلبات': 'Orders', 'المنتجات': 'Products',
    'الأسعار': 'Prices', 'البانرات': 'Banners', 'الإعدادات': 'Settings', 'تسجيل الخروج': 'Sign out',
    'عرض الأسبوع': 'This week', 'تصدير التقرير': 'Export report', '+ إضافة منتج': '+ Add product',
    'نظرة على أداء المحل النهاردة': "Today's shop performance", 'إجمالي المبيعات': 'Total sales',
    'مبيعات النهاردة': 'Sales today', 'عدد الطلبات': 'Orders', 'العملاء': 'Customers',
    'مبيعات آخر ٧ أيام': 'Sales, last 7 days', 'تعديل الأسعار بسرعة': 'Quick price edit',
    'أحدث الطلبات': 'Latest orders', 'رقم الطلب': 'Order no.', 'العميل': 'Customer', 'التاريخ': 'Date',
    'الحالة': 'Status', 'إجراءات': 'Actions', 'المنتجات والأسعار': 'Products and prices',
    'الصورة': 'Image', 'الاسم بالإنجليزي': 'English name', 'عربي': 'Arabic', 'سعر عادي': 'Regular price',
    'سعر ميني': 'Mini price', 'متاح': 'Available', 'حفظ التغييرات': 'Save changes', 'استرجاع الافتراضي': 'Restore defaults',
    'حفظ الأسعار': 'Save prices', 'إعدادات المحل': 'Shop settings', 'رقم واتساب الطلبات': 'Orders WhatsApp number',
    'رسوم التوصيل (ج)': 'Delivery fee (EGP)', 'الحد الأدنى للقطع': 'Minimum pieces', 'الحد الأدنى للطلب (ج)': 'Minimum order (EGP)',
    'توصيل مجاني بعد (ج)': 'Free delivery over (EGP)', 'كلمة سر جديدة للوحة': 'New dashboard password',
    'سيبها فاضية لو مش عايز تغيّرها': "Leave empty if you don't want to change it",
    'مناطق التوصيل (كل منطقة في سطر)': 'Delivery areas (one per line)', 'مواعيد العمل': 'Opening hours',
    'حفظ الإعدادات': 'Save settings', 'جديد': 'New', 'قيد التحضير': 'Preparing', 'مكتمل': 'Completed', 'ملغي': 'Cancelled',
    'ناقصك': 'You need',
    'نسخة تجريبية للمراجعة — الصور بديلة لحد ما صور المحل الأصلية توصل': 'Review build — placeholder photos until the shop sends the originals',
    'محتاج نت عشان تدخل.': 'Needs a connection to sign in.', 'بيدخل…': 'Signing in…', 'كلمة السر غلط.': 'Wrong password.',
    'مش قادر أوصل للسيرفر، جرّب تاني.': 'Cannot reach the server, try again.',
    'DONUTS · جوجوشي دونتس': 'DONUTS · GOGOSHI', 'DONUTS · المنيو': 'DONUTS · MENU', 'DONUTS · لوحة التحكم': 'DONUTS · DASHBOARD',
    'المنيو · DONUTS': 'MENU · DONUTS', 'لوحة التحكم · DONUTS': 'DASHBOARD · DONUTS',
    'أضف للسلة': 'Add to cart', 'رجوع للمنيو': 'Back to the menu', 'اضغط للتكبير': 'Tap to zoom',
    'اطلب على واتساب': 'Order on WhatsApp', 'كلّمنا على واتساب': 'Message us on WhatsApp',
    'دوّر على نكهة… مثال: تيراميسو، كنافة، شوكولاتة': 'Search a flavour… e.g. tiramisu, konafa, chocolate',
    'ابحث': 'Search', 'المنيو كامل': 'The full menu', 'سلة الطلب': 'Your cart',
    'تمت الإضافة للسلة': 'Added to cart', 'المنتج مش موجود': 'Product not found',
    '٢٤ ساعة يوميًا': 'Open 24 hours daily', '٢٤ ساعة': '24 hours', 'قطعة': 'pieces',
    'ابحث عن دونتس أو نكهة...': 'Search a donut or a flavour…',
    'عرض الأسبوع': 'This week', 'شوف البوكسات': 'See the boxes', 'اطلبها': 'Order it',
    'بنوصلك لباب البيت': 'We deliver to your door', 'اعرف أكتر': 'Learn more',
    'الأكثر مبيعًا': 'Best seller', 'توصيل': 'Delivery',
    'توصيل مجاني فوق': 'Free delivery over',
    'توصيل مجاني فوق ٧٠٠ ج': 'Free delivery over 700 EGP',
    'إنستاباي وفودافون كاش': 'InstaPay and Vodafone Cash',
    'كل دوناتة بتتعمل في نفس اليوم. اختار اللي يعجبك.': 'Every donut is made the same day. Pick what you like.',
    'إنستاباي': 'InstaPay', 'فودافون كاش': 'Vodafone Cash',
    'هدية؟': 'A gift?', 'ابعت الطلب كهدية': 'Send this order as a gift',
    'هنكتب البيانات دي على الكارت اللي بيروح مع الطلب.': 'These go on the card that travels with the order.',
    'الاسم اللي جاي منه': 'From', 'الاسم اللي رايح له': 'To', 'رسالة الكارت (اختياري)': 'Card message (optional)',
    'مفيش كارت عيد ميلاد في الطلب. تحب نضيفه؟ (٢٠ ج)': 'No birthday card in the order. Add one? (20 EGP)',
    'ضيف كارت عيد الميلاد': 'Add the birthday card', 'اسمك': 'Your name',
    'اسم اللي هتوصله الهدية': 'Who it is for', 'كل سنة وانت طيب…': 'Happy birthday…',
    'تحويل على الرقم': 'transfer to this number', 'غير متاح دلوقتي': 'not available right now',
    'رقم عملية التحويل': 'Transfer reference', 'اختار حاجة من المنيو الأول.': 'Pick something from the menu first.',
    'اكتب رقم عملية التحويل الأول': 'Enter the transfer reference first',
    'كاش عند الاستلام': 'Cash on delivery',
    'مفتوح ٢٤ ساعة': 'Open 24 hours', 'اقفل': 'Close', 'من المنيو': 'From the menu',
    'كل الأصناف': 'Everything on the menu',
    'مفتوح الآن': 'Open now', 'مقفول الآن': 'Closed now'
  };

  const RULES = [
    [/^(\d[\d,]*)\s*قطعة في الطلب$/, (m, n) => n + ' items in the order'],
    [/^أضف\s+(\d[\d,]*)\s*ج واصل على توصيل مجاني!$/, (m, n) => 'Add ' + n + ' EGP more for free delivery!'],
    [/^ناقصك\s+(\d[\d,]*)\s*قطعة للحد الأدنى$/, (m, n) => n + ' more pieces to the minimum'],
    [/^(\d[\d,]*)\s*قطعة للحد الأدنى$/, (m, n) => n + ' pieces to the minimum'],
    [/^(\d[\d,]*)\s*ج\.م$/, (m, n) => n + ' EGP'],
    [/^(\d[\d,]*)\s*ج للقطعة$/, (m, n) => n + ' EGP each'],
    [/^المجموع الفرعي \($/, () => 'Subtotal ('],
    [/^قطعة\)$/, () => 'pieces)'],
    [/^الحد الأدنى (\d[\d,]*) قطعة\.$/, (m, n) => n + ' pieces minimum.'],
    [/^ناقصك (\d[\d,]*) قطعة للحد الأدنى \((\d[\d,]*) قطعة\)\.$/, (m, n, p) => 'You need ' + n + ' more pieces to the minimum (' + p + ' pieces).'],
    [/^اختار منتجات الأول ← كمّل الطلب$/, () => 'Pick some products first → Continue to checkout']
  ];

  let lang = 'ar';
  try { const saved = localStorage.getItem(LKEY); if (saved === 'en' || saved === 'ar') lang = saved; } catch (e) {}
  const orig = new WeakMap();

  function translateNode(node) {
    const raw = node.nodeValue;
    if (!raw) return;
    const lead = raw.match(/^\s*/)[0], trail = raw.match(/\s*$/)[0];
    const core = raw.trim();
    if (!core) return;
    let out = null;
    if (lang === 'en') {
      if (!/[\u0600-\u06FF]/.test(core)) return;
      if (!orig.has(node)) orig.set(node, core);
      out = MAP[core] || null;
      if (!out) { for (const r of RULES) { const m = core.match(r[0]); if (m) { out = r[1].apply(null, m); break; } } }
    } else {
      /* back to Arabic: the stored original is the only way back, and the
         English text no longer contains Arabic to key off */
      out = orig.get(node) || null;
    }
    if (out && out !== core) node.nodeValue = lead + out + trail;
  }

  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { translateNode(root); return; }
    if (root.nodeType !== 1) return;
    if (/^(SCRIPT|STYLE|NOSCRIPT)$/.test(root.tagName)) return;
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const batch = []; let n;
    while ((n = tw.nextNode())) batch.push(n);
    batch.forEach(translateNode);
    root.querySelectorAll('input[placeholder],textarea[placeholder]').forEach(el => {
      if (!el.dataset.phAr) el.dataset.phAr = el.getAttribute('placeholder') || '';
      const ar = el.dataset.phAr;
      const en = el.dataset.phEn || MAP[ar] || ar;
      el.setAttribute('placeholder', lang === 'en' ? en : ar);
    });
  }

  function apply(root) {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    walk(root || document.body);
    document.querySelectorAll('[data-lang-btn]').forEach(b => {
      b.textContent = lang === 'ar' ? 'EN' : 'AR';
      b.setAttribute('aria-label', lang === 'ar' ? 'Switch to English' : 'التبديل للعربية');
    });
    document.dispatchEvent(new CustomEvent('gogoshi:lang', { detail: { lang: lang } }));
  }

  function setLang(l) {
    lang = l === 'en' ? 'en' : 'ar';
    try { localStorage.setItem(LKEY, lang); } catch (e) {}
    apply(document.body);
  }
  function toggleLang() { setLang(lang === 'ar' ? 'en' : 'ar'); }


  /* shop hours: one source, set from the dashboard settings and read by the header pill */
  const HOURS = { open: '00:00', close: '24:00', tz: 'Africa/Cairo', alwaysOpen: true };
  function setHours(h) {
    if (!h) return;
    if (typeof h.open === 'string' && h.open) HOURS.open = h.open;
    if (typeof h.close === 'string' && h.close) HOURS.close = h.close;
    if (typeof h.alwaysOpen === 'boolean') HOURS.alwaysOpen = h.alwaysOpen;
    if (HOURS.close === HOURS.open) HOURS.alwaysOpen = true;
    paintClock();
  }
  function hoursLabel() {
    if (HOURS.alwaysOpen) return lang === 'ar' ? '٢٤ ساعة' : '24 hours';
    return HOURS.open + ' – ' + (HOURS.close === '24:00' ? '24:00' : HOURS.close);
  }

  function nowInShop() {
    const p = new Intl.DateTimeFormat('en-GB', { timeZone: HOURS.tz, hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    return Number(p.find(x => x.type === 'hour').value) * 60 + Number(p.find(x => x.type === 'minute').value);
  }
  function mins(s) { const a = s.split(':').map(Number); return a[0] * 60 + a[1]; }
  function isOpen() {
    if (HOURS.alwaysOpen) return true;
    const t = nowInShop(), o = mins(HOURS.open), c = mins(HOURS.close);
    return o <= c ? (t >= o && t < c) : (t >= o || t < c);
  }
  function clockText() {
    const d = new Date(), loc = lang === 'ar' ? 'ar-EG' : 'en-GB';
    const date = new Intl.DateTimeFormat(loc, { weekday: 'short', day: 'numeric', month: 'short', timeZone: HOURS.tz }).format(d);
    const time = new Intl.DateTimeFormat(loc, { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: HOURS.tz }).format(d);
    return date + ' · ' + time;
  }
  function paintClock() {
    /* the hours chip on the home page reads the same settings as the pill */
    document.querySelectorAll('[data-hours-chip]').forEach(el => { el.textContent = hoursLabel(); });
    document.querySelectorAll('[data-shopclock]').forEach(el => {
      const open = isOpen();
      const state = lang === 'ar' ? (open ? 'مفتوح الآن' : 'مقفول الآن') : (open ? 'Open now' : 'Closed now');
      const hours = hoursLabel();
      el.innerHTML = '<span class="clk-date">' + clockText() + '</span>' +
        '<span class="clk-state ' + (open ? 'open' : 'closed') + '">' + state + '</span>' +
        '<span class="clk-hours">' + hours + '</span>';
    });
  }

  function mount() {
    try { const s = localStorage.getItem(LKEY); if (s) lang = s; } catch (e) {}
    const hdr = document.querySelector('.top .wrap');
    if (hdr && !hdr.querySelector('[data-lang-btn]')) {
      const box = document.createElement('div');
      box.className = 'hdr-tools';
      box.innerHTML = '<button class="iconbtn" type="button" data-lang-btn aria-label="Switch language">EN</button>';
      const cart = hdr.querySelector('a[href="cart.html"]');
      if (cart) hdr.insertBefore(box, cart); else hdr.appendChild(box);
      box.querySelector('[data-lang-btn]').addEventListener('click', toggleLang);
    }
    const clock = document.querySelector('[data-shopclock]');
    if (clock) paintClock();
    apply(document.body);
    paintClock();
    setInterval(paintClock, 30000);
    document.addEventListener('gogoshi:lang', paintClock);

    let timer = null;
    new MutationObserver(function (muts) {
      if (lang !== 'en') return;
      for (const m of muts) { if (m.type === 'childList' || m.type === 'characterData') { clearTimeout(timer); timer = setTimeout(function () { walk(document.body); }, 60); return; } }
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  return { mount: mount, setLang: setLang, toggleLang: toggleLang, lang: () => lang, apply: apply, isOpen: isOpen, HOURS: HOURS, setHours: setHours, hoursLabel: hoursLabel, clockText: clockText, paintClock: paintClock };
})();
document.addEventListener('DOMContentLoaded', function () { GogoI18N.mount(); });
