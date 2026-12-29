/* Velvet Donut & Cafe interface language, theme, and the live shop clock.
   Every visible string on the customer site and in the dashboard goes through here.
   Product names, place names and customer data are never translated. */
const GogoI18N = (() => {
  const LKEY = 'velvetdonut_lang_v1';

  const MAP = {"زهراء المعادي، القاهرة": "Zahraa El Maadi, Cairo", "شوف البوكسات ←": "See the boxes →", "شوف البوكسات": "See the boxes", "توصيل المعادي —": "Maadi delivery —", "شوف على الخريطة": "See on the map", "دوناتس المعادي · مفتوح ٢٤ ساعة": "Maadi donuts · open 24 hours", "الكمية": "Quantity", "الرئيسية": "Home", "المتجر": "Shop", "المنيو": "Menu", "حسابي": "Account", "المفضلة": "Favourites", "السلة": "Cart", "العروض": "Offers", "الكل": "All", "رجوع": "Back", "ابحث": "Search", "شوف المنيو": "See the menu", "اطلب الآن ←": "Order now →", "عرض الكل ‹": "View all ‹", "التصنيفات": "Categories", "الأكثر مبيعًا": "Best seller", "أهلاً بيك": "Welcome", "نفسك في حاجة حلوة النهاردة؟": "In the mood for something sweet?", "التوصيل إلى": "Delivering to", "الحياة قصيرة… كل الدونات الأول": "Life is short… eat the donut first", "دوناتس تتعمل كل يوم في المطبخ، ٣٠ نوع دونات، وتوصلك لباب البيت.": "Made fresh every day, 30 varieties, delivered to your door.", "الحد الأدنى للطلب ١٦ قطعة": "Minimum order 16 pieces", "والتوصيل مجاني على الطلبات فوق ٧٠٠ ج": "Free delivery over 700 OMR", "المنيو كامل": "The full menu", "كل دوناتة بتتعمل في نفس اليوم. اختار عادي أو ميني، والحد الأدنى للطلب ١٦ قطعة.": "Every donut is made the same day. Pick regular or mini, minimum order 16 pieces.", "مفيش نتايج للبحث ده. جرّب كلمة تانية.": "No results for that search. Try another word.", "سلة الطلب": "Your cart", "سلة الطلب · إتمام الطلب": "Cart · Checkout", "رجوع للمنيو": "Back to the menu", "عنوان التوصيل": "Delivery address", "الاسم بالكامل": "Full name", "اسمك": "Your name", "رقم الموبايل": "Mobile number", "العنوان بالتفصيل": "Address in detail", "المنطقة": "Area", "علامة مميزة (اختياري)": "Landmark (optional)", "مثال: جنب مسجد…": "e.g. next to the mosque…", "طريقة الدفع": "Payment method", "الدفع عند الاستلام": "Cash on delivery", "— كاش للسواق": "— cash to the driver", "الدفع بالبطاقة": "Card payment", "— قريبًا": "— coming soon", "ملخص الطلب": "Order summary", "المجموع الفرعي": "Subtotal", "رسوم التوصيل": "Delivery fee", "الإجمالي": "Total", "الأسعار نهائية وشاملة كل حاجة.": "Prices are final and all-inclusive.", "الطلب بيوصل خلال ٣٠–٤٥ دقيقة": "Delivery takes 30–45 minutes", "اختار المنطقة": "Choose your area", "السلة فاضية": "Your cart is empty", "أضف": "Add", "مبروك — التوصيل مجاني على الطلب ده": "Free delivery on this order", "الحد الأدنى": "Minimum", "تمام — الطلب جاهز، الدفع كاش عند الاستلام.": "All set — pay cash on delivery.", "اختار منتجات الأول": "Pick some products first", "← كمّل الطلب": "Continue to checkout →", "اكتب الاسم بالكامل": "Enter your full name", "اكتب العنوان بالتفصيل": "Enter your address", "رقم الموبايل لازم ١١ رقم ويبدأ بـ 01": "Mobile must be 11 digits and start with 01", "تأكيد الطلب": "Order confirmation", "تم تسجيل طلبك": "Your order is in", "جاري تحميل الطلب…": "Loading your order…", "مفيش طلب بالرقم ده.": "No order with that number.", "ابعت الطلب على واتساب المحل": "Send the order on WhatsApp", "الطلب بيتبقى مؤكد بعد ما المحل يرد على واتساب.": "The order is confirmed once the shop replies on WhatsApp.", "اطلب تاني": "Order again", "التوصيل": "Delivery", "مجاني": "Free", "قطعة": "pieces", "ر.ع": "OMR", "ج": "OMR", "دخول لوحة التحكم": "Sign in to the dashboard", "اللوحة دي لصاحب المحل.": "This dashboard is for the shop owner.", "كلمة السر": "Password", "دخول": "Sign in", "لوحة التحكم": "Dashboard", "الطلبات": "Orders", "المنتجات": "Products", "الأسعار": "Prices", "البانرات": "Banners", "الإعدادات": "Settings", "تسجيل الخروج": "Sign out", "عرض الأسبوع": "This week", "تصدير التقرير": "Export report", "+ إضافة منتج": "+ Add product", "نظرة على أداء المحل النهاردة": "Today's shop performance", "إجمالي المبيعات": "Total sales", "مبيعات النهاردة": "Sales today", "عدد الطلبات": "Orders", "العملاء": "Customers", "مبيعات آخر ٧ أيام": "Sales, last 7 days", "تعديل الأسعار بسرعة": "Quick price edit", "أحدث الطلبات": "Latest orders", "رقم الطلب": "Order no.", "العميل": "Customer", "التاريخ": "Date", "الحالة": "Status", "إجراءات": "Actions", "المنتجات والأسعار": "Products and prices", "الصورة": "Image", "الاسم بالإنجليزي": "English name", "عربي": "Arabic", "سعر عادي": "Regular price", "سعر ميني": "Mini price", "متاح": "Available", "حفظ التغييرات": "Save changes", "استرجاع الافتراضي": "Restore defaults", "حفظ الأسعار": "Save prices", "إعدادات المحل": "Shop settings", "رقم واتساب الطلبات": "Orders WhatsApp number", "رسوم التوصيل (ج)": "Delivery fee (OMR)", "الحد الأدنى للقطع": "Minimum pieces", "الحد الأدنى للطلب (ج)": "Minimum order (OMR)", "توصيل مجاني بعد (ج)": "Free delivery over (OMR)", "كلمة سر جديدة للوحة": "New dashboard password", "سيبها فاضية لو مش عايز تغيّرها": "Leave empty if you don't want to change it", "مناطق التوصيل (كل منطقة في سطر)": "Delivery areas (one per line)", "مواعيد العمل": "Opening hours", "حفظ الإعدادات": "Save settings", "جديد": "New", "قيد التحضير": "Preparing", "مكتمل": "Completed", "ملغي": "Cancelled", "ناقصك": "You need", "محتاج نت عشان تدخل.": "Needs a connection to sign in.", "بيدخل…": "Signing in…", "كلمة السر غلط.": "Wrong password.", "مش قادر أوصل للسيرفر، جرّب تاني.": "Cannot reach the server, try again.", "DONUTS · Velvet Donut & Cafe دونتس": "DONUTS · VELVET DONUT & CAFE", "DONUTS · المنيو": "DONUTS · MENU", "DONUTS · لوحة التحكم": "DONUTS · DASHBOARD", "المنيو · DONUTS": "MENU · DONUTS", "لوحة التحكم · DONUTS": "DASHBOARD · DONUTS", "أضف للسلة": "Add to cart", "اضغط للتكبير": "Tap to zoom", "اطلب على واتساب": "Order on WhatsApp", "كلّمنا على واتساب": "Message us on WhatsApp", "دوّر على دونات… مثال: تيراميسو، فراولة، شوكولاتة": "Search a donut… e.g. tiramisu, strawberry, chocolate", "تمت الإضافة للسلة": "Added to cart", "المنتج مش موجود": "Product not found", "٢٤ ساعة يوميًا": "Open 24 hours daily", "٢٤ ساعة": "24 hours", "ابحث عن دونتس أو نوع...": "Search a donut or a variety…", "اطلبها": "Order it", "بنوصلك لباب البيت": "We deliver to your door", "اعرف أكتر": "Learn more", "توصيل": "Delivery", "توصيل مجاني فوق": "Free delivery over", "توصيل مجاني فوق ٧٠٠ ج": "Free delivery over 700 OMR", "إنستاباي وفودافون كاش": "InstaPay and Vodafone Cash", "كل دوناتة بتتعمل في نفس اليوم. اختار اللي يعجبك.": "Every donut is made the same day. Pick what you like.", "إنستاباي": "InstaPay", "فودافون كاش": "Vodafone Cash", "هدية؟": "A gift?", "ابعت الطلب كهدية": "Send this order as a gift", "هنكتب البيانات دي على الكارت اللي بيروح مع الطلب.": "These go on the card that travels with the order.", "الاسم اللي جاي منه": "From", "الاسم اللي رايح له": "To", "رسالة الكارت (اختياري)": "Card message (optional)", "مفيش كارت عيد ميلاد في الطلب. تحب نضيفه؟ (٢٠ ج)": "No birthday card in the order. Add one? (20 OMR)", "ضيف كارت عيد الميلاد": "Add the birthday card", "اسم اللي هتوصله الهدية": "Who it is for", "كل سنة وانت طيب…": "Happy birthday…", "تحويل على الرقم": "transfer to this number", "غير متاح دلوقتي": "not available right now", "رقم عملية التحويل": "Transfer reference", "اختار حاجة من المنيو الأول.": "Pick something from the menu first.", "اكتب رقم عملية التحويل الأول": "Enter the transfer reference first", "كاش عند الاستلام": "Cash on delivery", "مفتوح ٢٤ ساعة": "Open 24 hours", "اقفل": "Close", "من المنيو": "From the menu", "كل الأصناف": "Everything on the menu", "مفتوح الآن": "Open now", "مقفول الآن": "Closed now", "التبديل للعربية": "Switch to Arabic", "التبديل للإنجليزية": "Switch to English", "سلايد": "Slide", "القائمة": "Menu", "حذف": "Delete", "فوق": "Up", "تحت": "Down", "ظاهر": "Visible", "واتساب": "WhatsApp", "بحث": "Search", "توصيل المعادي": "Maadi delivery", "المنيو — Velvet Donut & Cafe Donuts": "Menu — Velvet Donut & Cafe Donuts", "سلة الطلب — Velvet Donut & Cafe Donuts": "Cart — Velvet Donut & Cafe Donuts", "حسابي — Velvet Donut & Cafe Donuts": "Account — Velvet Donut & Cafe Donuts", "تم الطلب — Velvet Donut & Cafe Donuts": "Order placed — Velvet Donut & Cafe Donuts", "لوحة التحكم — Velvet Donut & Cafe Donuts": "Dashboard — Velvet Donut & Cafe Donuts", "إتمام الطلب — Velvet Donut & Cafe Donuts": "Checkout — Velvet Donut & Cafe Donuts", "Velvet Donut & Cafe Donuts — دوناتس المعادي": "Velvet Donut & Cafe Donuts — Maadi", "— غير متاح دلوقتي": "— not available right now", "حوّل إنستاباي على": "Send InstaPay to", "حوّل فودافون كاش على": "Send Vodafone Cash to", "وبعدها اكتب رقم العملية هنا.": "then enter the transfer reference here.", "تمام — الطلب جاهز، الدفع إنستاباي.": "All set — paying with InstaPay.", "تمام — الطلب جاهز، الدفع فودافون كاش.": "All set — paying with Vodafone Cash.", "تأكيد الطلب عبر واتساب": "Confirm the order on WhatsApp", "مثال: 123456789": "e.g. 123456789", "الشارع، رقم العمارة، الدور، الشقة": "Street, building, floor, flat", "(ميني)": "(mini)", "ميني": "mini", "بوكس ٦ قطع": "Box of 6", "بوكس ١٢ قطعة": "Box of 12", "بوكس ١٦ قطعة": "Box of 16", "بوكس ڤالنتاين": "Valentine box", "بوكس الكريسماس": "Christmas box", "بوكس رأس السنة": "New Year box", "بوكيه حلوى + بوكس دوناتس": "Candy bouquet + donut box", "اختار ٦ أنواع دونات من المنيو": "Pick 6 donut varieties from the menu", "الأكثر طلبًا للمناسبات": "The one people order for occasions", "الحد الأدنى للطلب": "Minimum order", "بوكس قلب + دوناتس مغلّفة — السعر من الفرع": "Heart box + wrapped donuts — price at the shop", "بوكس موسمي — السعر من الفرع": "Seasonal box — price at the shop", "هدية جاهزة — السعر من الفرع": "Ready-made gift — price at the shop", "اكتب الاسم اللي جاي منه الهدية": "Enter the sender name", "اكتب الاسم اللي رايح له الهدية": "Enter the recipient name", "اتضاف كارت عيد الميلاد": "Birthday card added", "هدية 🎁": "Gift", "إلى": "to", "· رقم العملية": "· ref", "جاري تحويلك لصفحة إتمام الطلب…": "Taking you to checkout…", "بياناتك وطلباتك ودوناتك المفضلة في مكان واحد.": "Your details, orders and favourite donuts in one place.", "طلباتي": "My orders", "بياناتي": "My details", "DONUTS · حسابي": "DONUTS · ACCOUNT", "لسه مفيش طلبات على الجهاز ده.": "No orders on this device yet.", "بنستخدمها عشان نملّي الطلب لك في المرة الجاية.": "We use these to fill in your order next time.", "العنوان": "Title", "حفظ البيانات": "Save details", "مسح البيانات": "Clear details", "محتاج مساعدة؟": "Need help?", "مفتوح ٢٤ ساعة — كل يوم": "Open 24 hours — every day", "لسه مضفتش حاجة للمفضلة. دوس على القلب في أي منتج.": "Nothing in your favourites yet. Tap the heart on any product.", "اكتب الاسم والموبايل": "Enter your name and mobile", "اتحفظت بياناتك": "Your details are saved", "نمسح البيانات المحفوظة؟": "Clear the saved details?", "اتمسحت البيانات": "Details cleared", "طلب من أول ما فتحنا": "orders since we opened", "منتج في المنيو": "products on the menu", "عميل طلب من الموقع": "customers ordered from the site", "إجمالي قيمة الطلبات لكل يوم": "Total order value per day", "حدّث أسعار المنتجات الأكثر مبيعًا": "Update the best-selling products", "آخر الطلبات المستلمة من الموقع": "Latest orders from the site", "مفيش طلبات لسه. أول ما حد يطلب من الموقع هيظهر هنا.": "No orders yet. The first order from the site appears here.", "الدفع": "Payment", "مقارنة بالفترة اللي فاتت - لسه مفيش بيانات كفاية": "vs the previous period — not enough data yet", "عدّل السعر بالزيادة أو النقصان": "Raise or lower a price", "بانرات الصفحة الرئيسية": "Home page banners", "كل سلايد هنا بيظهر في السلايدر اللي فوق في الصفحة الرئيسية، بالترتيب ده. السلايدر بيلف لوحده كل ٥ ثواني.": "Every slide here appears in the home page slider, in this order. The slider advances on its own every 5 seconds.", "السطر الصغير فوق العنوان": "Small line above the title", "الوصف تحت العنوان": "Description under the title", "المنتج اللي يظهر في السلايد": "Product shown on the slide", "بدون منتج": "No product", "صورة بدل المنتج (اختياري)": "Image instead of the product (optional)", "نص الزر": "Button text", "لينك الزر": "Button link", "العنوان بالإنجليزي": "Title in English", "الوصف بالإنجليزي": "Description in English", "نص الزر بالإنجليزي": "Button text in English", "+ إضافة سلايد": "+ Add slide", "حفظ في الموقع": "Save to the site", "مفيش سلايدات. ضيف أول واحد.": "No slides yet. Add the first one.", "صفحة": "Page", "بتنطبق على المتجر وعلى حساب التوصيل": "Applies to the store and to the delivery account", "توصيل مجاني": "Free delivery", "التوصيل المجاني شغال": "Free delivery is on", "السطر اللي يظهر في الرئيسية والسلة": "Line shown on the home page and in the cart", "لو السويتش مقفول، السطر في الرئيسية وشريط التقدم في السلة بيختفوا خالص.": "When the switch is off, the line on the home page and the progress bar in the cart disappear completely.", "رقم إنستاباي": "InstaPay number", "رقم فودافون كاش": "Vodafone Cash number", "اكتب رقم إنستاباي بتاع المحل": "Enter the shop InstaPay number", "اكتب رقم فودافون كاش بتاع المحل": "Enter the shop Vodafone Cash number", "لو الرقم فاضي، طريقة الدفع دي بتظهر «غير متاح دلوقتي» في الشيك أوت. مفيش أرقام وهمية.": "If the number is empty, this payment method shows as not available at checkout. No made-up numbers.", "مفتوح ٢٤ ساعة (يقفل السويتش لو حبيت تحدد ميعاد)": "Open 24 hours (switch off to set hours)", "يفتح الساعة": "Opens at", "يقفل الساعة": "Closes at", "البادج في الهيدر بيقرأ من هنا على طول: لو ٢٤ ساعة مفتوحة بيقول «مفتوح الآن» و«٢٤ ساعة»، ولو حددت ميعاد بيحسب مفتوح/مقفول على الساعة.": "The header pill reads from here: with 24 hours on it says “Open now” and “24 hours”; with hours set it works out open or closed from the clock.", "ابحث عن منتج، طلب، عميل...": "Search a product, order or customer…", "الحركة والتأثيرات": "Motion and effects", "شغالة": "On", "الحركة والتأثيرات شغالة": "Motion and effects on", "لو قفلتها، الموقع بيبطل حركة لكل الزوار: مفيش سلايدر بيلف لوحده ومفيش تأثيرات.": "Switch it off and the site stops all motion for every visitor: no self-advancing slider and no effects.", "الحركة": "Motion", "تأثيرات": "Effects", "من": "From", "كل الطلبات": "All orders", "التعديل بيظهر في المتجر على طول": "Edits show in the store right away", "روابط": "Links", "الطلب": "Order", "الأكثر مبيعًا · توصيل": "Best sellers · delivery"};

  const RULES = [
    [/^(\d[\d,]*)\s*قطعة في الطلب$/, (m, n) => n + ' items in the order'],
    [/^أضف\s+(\d[\d,]*)\s*ج واصل على توصيل مجاني!$/, (m, n) => 'Add ' + n + ' OMR more for free delivery!'],
    [/^ناقصك\s+(\d[\d,]*)\s*قطعة للحد الأدنى$/, (m, n) => n + ' more pieces to the minimum'],
    [/^(\d[\d,]*)\s*قطعة للحد الأدنى$/, (m, n) => n + ' pieces to the minimum'],
    [/^(\d[\d,]*)\s*ج\.م$/, (m, n) => n + ' OMR'],
    [/^(\d[\d,]*)\s*ج للقطعة$/, (m, n) => n + ' OMR each'],
    [/^المجموع الفرعي \($/, () => 'Subtotal ('],
    [/^قطعة\)$/, () => 'pieces)'],
    [/^الحد الأدنى (\d[\d,]*) قطعة\.$/, (m, n) => n + ' pieces minimum.'],
    [/^ناقصك (\d[\d,]*) قطعة للحد الأدنى \((\d[\d,]*) قطعة\)\.$/, (m, n, p) => 'You need ' + n + ' more pieces to the minimum (' + p + ' pieces).'],
    [/^اختار منتجات الأول ← كمّل الطلب$/, () => 'Pick some products first → Continue to checkout'],
    [/^سلايد\s+(\d+)$/, (m, n) => 'Slide ' + n],
    [/^صفحة\s+(\d+)\s+من\s+(\d+)$/, (m, a, b) => 'Page ' + a + ' of ' + b],
    [/^(\d[\d,]*)\s*قطعة$/, (m, n) => n + ' pieces'],
    [/^من\s+(.+?)\s+إلى\s+(.+)$/, (m, a, b) => 'From ' + a + ' to ' + b],
    [/^(.+) · رقم العملية\s+(.+)$/, (m, pay, r) => pay + ' · ref ' + r],
    [/^(\d[\d,]*)\s*طلب$/, (m, n) => n + ' orders'],
    [/^فودافون كاش · رقم العملية\s+(.+)$/, (m, r) => 'Vodafone Cash · ref ' + r],
    [/^تمام — الطلب جاهز، الدفع (.+)\.$/, (m, p) => 'All set — paying with ' + p + '.'],
    [/^مفتوح ٢٤ ساعة — كل يوم$/, () => 'Open 24 hours — every day'],
    [/^من (.+) لـ (.+)$/, (m, a, b) => 'From ' + a + ' to ' + b]
  ];

  let lang = 'ar';
  try { const saved = localStorage.getItem(LKEY); if (saved === 'en' || saved === 'ar') lang = saved; } catch (e) {}
  const orig = new WeakMap();
  const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
  const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';

  /* Arabic-Indic digits read as Latin digits in English */
  function latinDigits(s) {
    return s.replace(/[٠-٩]/g, function (d) { return String(AR_DIGITS.indexOf(d)); });
  }

  function translate(core) {
    let out = MAP[core];
    const lat = latinDigits(core);
    if (!out && lat !== core) out = MAP[lat];
    if (!out) {
      for (let i = 0; i < RULES.length; i++) {
        const m = lat.match(RULES[i][0]);
        if (m) { out = RULES[i][1].apply(null, m); break; }
      }
    }
    return out || null;
  }

  function translateNode(node) {
    const raw = node.nodeValue;
    if (!raw) return;
    const lead = raw.match(/^\s*/)[0], trail = raw.match(/\s*$/)[0];
    const core = raw.trim();
    if (!core) return;
    if (lang === 'en') {
      if (!/[\u0600-\u06FF]/.test(core)) return;
      if (!orig.has(node)) orig.set(node, core);
      const out = translate(core);
      const text = out || latinDigits(core);
      node.nodeValue = lead + text + trail;
    } else {
      const back = orig.get(node);
      if (back && back !== core) node.nodeValue = lead + back + trail;
    }
  }

  function translateAttr(el, name) {
    if (!el.dataset) return;
    const key = 'i18n' + name.replace(/-/g, '');
    const now = el.getAttribute(name);
    if (now === null) return;
    if (lang === 'en') {
      if (!el.dataset[key]) el.dataset[key] = now;
      const ar = el.dataset[key];
      if (!/[\u0600-\u06FF]/.test(ar)) return;
      const out = translate(ar.trim());
      const next = out || latinDigits(ar);
      if (now !== next) el.setAttribute(name, next);
    } else {
      const ar = el.dataset[key];
      if (ar && now !== ar) el.setAttribute(name, ar);
    }
  }

  /* one digit system per language: on Arabic pages every visible Latin digit
     becomes Arabic-Indic, so a price, a count and a date read the same way.
     Text inside inputs, code, or anything marked data-ascii is left alone. */
  function arabicDigits(root) {
    if (lang !== 'ar' || !root) return;
    if (root.nodeType === 3) { conv(root); return; }
    if (root.nodeType !== 1) return;
    if (/^(SCRIPT|STYLE|NOSCRIPT|INPUT|TEXTAREA|SELECT|OPTION|CODE|PRE)$/.test(root.tagName)) return;
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) {
      const p = n.parentElement;
      if (!p) return NodeFilter.FILTER_REJECT;
      if (p.closest('[data-ascii],input,textarea,select,option,script,style,code,pre')) return NodeFilter.FILTER_REJECT;
      return /[0-9]/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    } });
    const batch = []; let n;
    while ((n = tw.nextNode())) batch.push(n);
    batch.forEach(conv);
  }
  function conv(node) {
    const v = node.nodeValue;
    if (!v || !/[0-9]/.test(v)) return;
    node.nodeValue = v.replace(/[0-9]/g, function (d) { return AR_DIGITS[+d]; });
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
    const els = [root].concat(Array.prototype.slice.call(root.querySelectorAll('[placeholder],[aria-label],[title],[alt]')));
    els.forEach(function (el) {
      for (let i = 0; i < ATTRS.length; i++) {
        if (el.hasAttribute && el.hasAttribute(ATTRS[i])) translateAttr(el, ATTRS[i]);
      }
    });
  }

  function translateTitle() {
    const t = document.title;
    if (lang === 'en') {
      if (!/[\u0600-\u06FF]/.test(t)) return;
      if (!translateTitle.ar) translateTitle.ar = t;
      document.title = MAP[t] || t;
    } else if (translateTitle.ar) {
      document.title = translateTitle.ar;
    }
  }

  function apply(root, silent) {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    walk(root || document.body);
    arabicDigits(root || document.body);
    translateTitle();
    document.querySelectorAll('[data-lang-btn]').forEach(function (b) {
      b.textContent = lang === 'ar' ? 'EN' : 'AR';
      b.setAttribute('aria-label', lang === 'ar' ? 'التبديل للإنجليزية' : 'Switch to Arabic');
    });
    if (!silent) document.dispatchEvent(new CustomEvent('velvetdonut:lang', { detail: { lang: lang } }));
  }

  function setLang(l) {
    lang = l === 'en' ? 'en' : 'ar';
    try { localStorage.setItem(LKEY, lang); } catch (e) {}
    apply(document.body);
  }
  function toggleLang() { setLang(lang === 'ar' ? 'en' : 'ar'); }

  /* one call for strings built in JS: T('عربي', 'English') */
  function t(ar, en) { return lang === 'en' ? en : ar; }

  /* catalogue labels: product names are never translated, category and bundle
     labels carry both languages in the data */
  function catName(c) { if (!c) return ''; return lang === 'en' ? (c.en || c.name) : (c.nameAr || c.name); }
  function bundleName(b) { if (!b) return ''; return lang === 'en' ? (b.nameEn || b.name) : b.name; }
  function bundleNote(b) { if (!b) return ''; return lang === 'en' ? (b.noteEn || b.note || '') : (b.note || ''); }

  /* the dashboard's motion switch: stored with the other settings, read here */
  let motionOff = false;
  function setMotionOff(v) {
    motionOff = !!v;
    document.documentElement.classList.toggle('no-motion', motionOff);
    if (motionOff) document.documentElement.classList.remove('has-motion');
    document.dispatchEvent(new CustomEvent('velvetdonut:motion', { detail: { off: motionOff } }));
  }
  function motionOff_() { return motionOff; }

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
    const t2 = nowInShop(), o = mins(HOURS.open), c = mins(HOURS.close);
    return o <= c ? (t2 >= o && t2 < c) : (t2 >= o || t2 < c);
  }
  function clockText() {
    const d = new Date(), loc = lang === 'ar' ? 'ar-EG' : 'en-GB';
    const date = new Intl.DateTimeFormat(loc, { weekday: 'short', day: 'numeric', month: 'short', timeZone: HOURS.tz }).format(d);
    const time = new Intl.DateTimeFormat(loc, { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: HOURS.tz }).format(d);
    return date + ' · ' + time;
  }
  function paintClock() {
    document.querySelectorAll('[data-hours-chip]').forEach(function (el) { el.textContent = hoursLabel(); });
    document.querySelectorAll('[data-shopclock]').forEach(function (el) {
      const open = isOpen();
      const state = lang === 'ar' ? (open ? 'مفتوح الآن' : 'مقفول الآن') : (open ? 'Open now' : 'Closed now');
      el.innerHTML = '<span class="clk-date">' + clockText() + '</span>' +
        '<span class="clk-state ' + (open ? 'open' : 'closed') + '">' + state + '</span>' +
        '<span class="clk-hours">' + hoursLabel() + '</span>';
    });
  }

  function mount() {
    try { const s = localStorage.getItem(LKEY); if (s) lang = s; } catch (e) {}
    try {
      const st = JSON.parse(localStorage.getItem('velvetdonut_settings_v1') || 'null');
      if (st && st.motionOff) setMotionOff(true);
    } catch (e) {}
    const hdr = document.querySelector('.top .wrap');
    if (hdr && !hdr.querySelector('[data-lang-btn]')) {
      const box = document.createElement('div');
      box.className = 'hdr-tools';
      box.innerHTML = '<button class="iconbtn" type="button" data-lang-btn aria-label="Switch language">EN</button>';
      const cart = hdr.querySelector('a[href="cart.html"]');
      if (cart) hdr.insertBefore(box, cart); else hdr.appendChild(box);
      box.querySelector('[data-lang-btn]').addEventListener('click', toggleLang);
    }
    apply(document.body);
    paintClock();
    setInterval(paintClock, 30000);
    document.addEventListener('velvetdonut:lang', paintClock);

    let timer = null;
    window.__gogoI18nMO = new MutationObserver(function (muts) {
      if (lang === 'ar') {
        for (let i = 0; i < muts.length; i++) {
          const m = muts[i];
          if (m.type === 'childList' || m.type === 'characterData') {
            clearTimeout(timer);
            timer = setTimeout(function () { arabicDigits(document.body); }, 60);
            return;
          }
        }
        return;
      }
      if (lang !== 'en') return;
      for (let i = 0; i < muts.length; i++) {
        const m = muts[i];
        if (m.type === 'childList' || m.type === 'characterData') {
          clearTimeout(timer);
          timer = setTimeout(function () { walk(document.body); }, 60);
          return;
        }
      }
    });
    window.__gogoI18nMO.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  return { mount: mount, setLang: setLang, toggleLang: toggleLang, lang: () => lang, apply: apply, t: t, arabicDigits: arabicDigits,
           catName: catName, bundleName: bundleName, bundleNote: bundleNote,
           isOpen: isOpen, HOURS: HOURS, setHours: setHours, hoursLabel: hoursLabel, clockText: clockText,
           paintClock: paintClock, setMotionOff: setMotionOff, motionOff: motionOff_ };
})();
document.addEventListener('DOMContentLoaded', function () { GogoI18N.mount(); });
