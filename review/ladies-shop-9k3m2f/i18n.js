/* ============================================================
   Ladies Shop — English layer
   The shop is written in Egyptian Arabic. This file holds the
   English for every string a shopper can see, plus the switch.
   ============================================================ */
const I18N = (function () {
  const KEY = 'ladiesShop.lang';

  const DICT = {
    /* ---- shell ---- */
    'الرئيسية': 'Home',
    'التصنيفات': 'Categories',
    'السلة': 'Cart',
    'المفضلة': 'Wishlist',
    'حسابي': 'Account',
    'التوصيل إلى': 'Deliver to',
    'مدينة 6 أكتوبر': '6th of October City',
    'ليدي شوب': 'Ladies Shop',
    'أناقة تليق بيك': 'Style that suits you',
    'شياكتك تكمل من هنا': 'Your style starts here',
    'ابحثي عن شنطة، هيلز، سنيكرز...': 'Search for a bag, heels, sneakers...',
    'ابحث عن منتج، طلب، عميل...': 'Search for a product, order, customer...',
    'فلتر': 'Filter',
    'إشعارات': 'Notifications',
    'رجوع': 'Back',
    'إنجليزي': 'English',
    'عربي': 'العربية',

    /* ---- home ---- */
    'عروض': 'Offers',
    'عرض النهاردة': "Today's deal",
    'لفترة محدودة': 'Limited time',
    'شوفي العروض ←': 'See offers ←',
    'عروض': 'Offers',
    'الصيف': 'Summer',
    'على الشنط والهيلز': 'on bags and heels',
    '✦ تشكيلة جديدة وصلت': '✦ New collection just landed',
    'اختاري ستايلك من ألوان تفرحك — موديلات جديدة نزلت المحل.': "Pick a style in colours you'll love — new styles just landed.",
    'تسوقي الآن ←': 'Shop now ←',
    'تسوقي حسب': 'Shop by',
    'عرض الكل ←': 'View all ←',
    'وصل حديثاً': 'New arrivals',
    'خصومات': 'Discounts',
    'على تشكيلة مختارة': 'on selected styles',
    'الكل': 'All',
    'هيلز': 'Heels',
    'شنط': 'Bags',
    'أطقم': 'Sets',
    'سنيكرز': 'Sneakers',
    'سليبرز': 'Slippers',

    /* ---- trust row ---- */
    'شحن سريع': 'Fast delivery',
    'التفاصيل على الرسالة': 'Details on message',
    'دفع عند الاستلام': 'Cash on delivery',
    'متاح في مصر': 'Available in Egypt',
    'استبدال المقاس': 'Size exchange',
    'بيتأكد مع صاحبة المتجر': 'Confirmed with the shop',

    /* ---- listing ---- */
    'المنتجات': 'Products',
    'المنتج': 'Product',
    'منتج': 'product',
    'منتجات': 'products',
    'الأحدث': 'Newest',
    'السعر ↑': 'Price ↑',
    'السعر ↓': 'Price ↓',
    'اختاري المقاس:': 'Choose your size:',
    'دليل المقاسات': 'Size guide',
    'مفيش نتايج هنا': 'No results here',
    'جرّبي قسم تاني أو شيلية فلتر المقاس.': 'Try another category or clear the size filter.',
    'مفيش منتجات.': 'No products.',

    /* ---- product ---- */
    'لسه مفيش تقييمات': 'No reviews yet',
    'السعر عند الطلب': 'Price on request',
    'عند الطلب': 'On request',
    'الأكثر مبيعًا': 'Best seller',
    'جديد': 'New',
    'حسب الطلب': 'On request',
    'متجر الأحذية والحقائب': 'Shoes and bags',
    'لوحة التحكم': 'Dashboard',
    'جاهزة تبيعي أكتر؟': 'Ready to sell more?',
    'أضيفي صور وأسعار المنتجات وهتظهر في المتجر على طول.': 'Add photos and prices and they show up in the shop right away.',
    'إنشاء منتج جديد': 'Create a new product',
    'صاحبة المتجر': 'Shop owner',
    'مديرة المتجر': 'Store manager',
    '+ إضافة منتج': '+ Add product',
    'كل المقاسات متاحة': 'All sizes available',
    'الدفع عند الاستلام': 'Cash on delivery',
    'واحد': 'one',
    'مقاس: واحد': 'Size: one',
    '⚡ عرض النهاردة': '⚡ Today\'s deal',
    'ساعة': 'hrs',
    'دقيقة': 'min',
    'ثانية': 'sec',
    'مقاس واحد.': 'One size.',
    'اللون': 'Colour',
    'المقاس': 'Size',
    'الكمية': 'Quantity',
    'مقاس واحد': 'One size',
    'أضيفي للسلة': 'Add to cart',
    'اسألي على فيسبوك': 'Ask on Facebook',
    'اسألي على واتساب': 'Ask on WhatsApp',
    'اطلبي عبر واتساب — بعد تأكيد الرقم': 'Order via WhatsApp — after number confirmation',
    'المقاسات والألوان': 'Sizes and colours',
    'مش عارفة مقاسك؟': 'Not sure of your size?',
    'ابعتيلي رسالة على فيسبوك وقوليلي مقاسك المعتاد وإحنا نساعدك.': 'Message us on Facebook with your usual size and we will help.',
    'التوصيل والدفع': 'Delivery and payment',
    'الدفع عند الاستلام. رسوم التوصيل ومدة الوصول بتتأكد على الرسالة قبل الشحن.': 'Cash on delivery. Delivery fees and timing are confirmed by message before shipping.',
    'من نفس القسم': 'From the same category',
    'المنتج مش موجود': 'Product not found',
    'ارجعي للمنتجات': 'Back to products',
    'المنتج مش موجود': 'Product not found',

    /* ---- cart ---- */
    'سلة التسوق': 'Shopping cart',
    'منتجات السلة': 'Items in cart',
    'السلة فاضية': 'Your cart is empty',
    'اختاري موديل وابدأي.': 'Pick a style to start.',
    'اختاري موديل من الأقسام.': 'Pick a style from the categories.',
    'اتفرجي على المنتجات': 'Browse products',
    'المجموع الفرعي': 'Subtotal',
    'الشحن': 'Shipping',
    'بيتأكد على الرسالة': 'Confirmed by message',
    'الخصم': 'Discount',
    'الإجمالي': 'Total',
    'عدد القطع': 'Items',
    'إتمام الطلب': 'Checkout',
    'الشحن بيتحدد مع تأكيد الطلب': 'Shipping is set when the order is confirmed',
    'رسوم التوصيل ومدة الوصول بتتأكد على الرسالة قبل الشحن.': 'Delivery fees and timing are confirmed by message before shipping.',

    /* ---- checkout ---- */
    'تأكيد الطلب': 'Confirm order',
    'خطوة أخيرة': 'Last step',
    'بيانات التوصيل': 'Delivery details',
    'الاسم بالكامل': 'Full name',
    'رقم الموبايل': 'Mobile number',
    'المحافظة': 'Governorate',
    'المدينة / المنطقة': 'City / area',
    'العنوان بالتفصيل': 'Full address',
    'ملاحظات (اختياري)': 'Notes (optional)',
    'اكتبي اسمك بالكامل': 'Enter your full name',
    'رقم مصري 11 رقم يبدأ بـ 01': 'Egyptian number, 11 digits starting with 01',
    'اكتبي العنوان بالتفصيل': 'Enter the full address',
    'طريقة الدفع': 'Payment method',
    'ادفعي كاش عند استلام طلبك': 'Pay cash when your order arrives',
    'بطاقة بنكية': 'Bank card',
    'فودافون كاش': 'Vodafone Cash',
    'إنستا باي': 'InstaPay',
    'هيوصلك رقم التحويل على الرسالة بعد تأكيد الطلب': 'The transfer number comes by message after you confirm',
    'هيوصلك حساب التحويل على الرسالة بعد تأكيد الطلب': 'The transfer account comes by message after you confirm',
    'هيوصلك رقم/حساب التحويل على نفس الرقم اللي كتبتيه.': 'The transfer details come to the number you entered.',
    'قريبًا': 'Coming soon',
    'خصم المنتجات': 'Product discount',
    'السعر ↑': 'Price ↑',
    'السعر ↓': 'Price ↓',
    'ابحثي بصوتك': 'Search by voice',
    'مش قادر أسمع دلوقتي — اكتبي البحث': "Couldn't hear that — type your search",
    'اسحبي الصورة لتدويرها · كبّري بـ + أو دوسة مزدوجة': 'Drag the photo to turn it, tap + or double-tap to zoom',
    'الدفع:': 'Payment:',
    'الدفع: فودافون كاش': 'Payment: Vodafone Cash',
    'الدفع: إنستا باي': 'Payment: InstaPay',
    'الدفع: الدفع عند الاستلام': 'Payment: cash on delivery',
    'الدفع: عند الاستلام': 'Payment: cash on delivery',
    'لسه مش متاح — الدفع عند الاستلام بس': 'Not available yet — cash on delivery only',
    'بعد التأكيد، صاحبة المتجر بتكلمك تأكد المقاس والسعر والتوصيل.': 'After confirming, the shop calls you to confirm size, price and delivery.',
    'مريم أحمد': 'Maryam Ahmed',
    'القاهرة': 'Cairo',
    '6 أكتوبر': '6th of October',
    'أي تفاصيل إضافية عن التوصيل...': 'Any extra delivery details...',
    '12 شارع مصطفى النحاس، عمارة 5، الدور الثالث': '12 Mostafa El-Nahas St., building 5, 3rd floor',

    /* ---- done ---- */
    'وصلنا طلبك': 'We got your order',
    'رقم الطلب': 'Order number',
    'ابعتي الطلب على فيسبوك': 'Send the order on Facebook',
    'انسخي تفاصيل الطلب': 'Copy order details',
    'لو فيه تعديل، كلمينا على': 'For any change, call us on',
    'الطلب مش موجود': 'Order not found',

    /* ---- toasts ---- */
    'اتضاف للسلة ✓': 'Added to cart ✓',
    'اتنسخ ✓': 'Copied ✓',
    'مش قادر أنسخ': "Couldn't copy",
    'اتحفظ ✓': 'Saved ✓',
    'اتحفظ المنتج ✓': 'Product saved ✓',
    'اتحذف': 'Deleted',
    'اتحدثت الحالة ✓': 'Status updated ✓',
    'اتحدث المقاس': 'Size updated',

    /* ---- colours ---- */
    'أسود': 'Black',
    'ذهبي': 'Gold',
    'بيج': 'Beige',
    'بني': 'Brown',
    'أزرق': 'Blue',
    'أبيض': 'White',
    'أخضر': 'Green',
    'فضي': 'Silver',
    'أحمر': 'Red',
    'وردي': 'Pink',

    /* ---- product names ---- */
    'هيلز أسود بكعب فيونكة': 'Black bow heel',
    'هيلز ذهبي بكعب رفيع': 'Gold stiletto heel',
    'هيلز ذهبي لامع': 'Shiny gold heel',
    'شنطة توت أزرق': 'Blue tote bag',
    'شنطة قش بحرف': 'Straw bag with monogram',
    'شنطة كتف بني': 'Brown shoulder bag',
    'سليبرز ذهبي': 'Gold slippers',
    'سلايد بني وأسود': 'Brown and black slides',
    'سلايد بني': 'Brown slide',
    'سنيكرز وردي وأبيض': 'Pink and white sneakers',
    'سنيكرز أبيض بمنصة': 'White platform sneakers',
    'طقم متناسق — حذاء وشنطة': 'Matching set — shoe and bag',

    /* ---- product descriptions ---- */
    'كعب متوسط بمقدمة مدببة وفيونكة على الجنب. أسود سادة يلبس مع أي حاجة.': 'Mid heel with a pointed toe and a side bow. Plain black that goes with anything.',
    'كعب رفيع بلون ذهبي لامع، مناسب للأفراح والمناسبات.': 'Slim heel in shiny gold, made for weddings and occasions.',
    'موديل بكعب عالي ولمعة خفيفة، متوفر بدرجتين قريبين من بعض.': 'High heel with a soft shine, available in two close shades.',
    'توت واسعة بحمالة طويلة، تشيل اللابتوب والاحتياجات اليومية.': 'Roomy tote with long straps, fits a laptop and the daily essentials.',
    'شنطة قش بسير جلدي وحرف في النص — موديل الصيف.': 'Straw bag with a leather strap and a monogram in the middle — the summer style.',
    'شنطة كتف بحجم متوسط، جلد مطفّي وحمالة قابلة للتعديل.': 'Medium shoulder bag in matte leather with an adjustable strap.',
    'سليبرز صيفي بسيور ذهبية، خفيف على الرجل.': 'Summer slippers with gold straps, light on the foot.',
    'سلايد بشريطة عريضة، متوفر بلونين.': 'Slide with a wide strap, available in two colours.',
    'سلايد بني ناعم بنعل مرن، مناسب لكل يوم.': 'Soft brown slide with a flexible sole, made for every day.',
    'سنيكرز وردي وأبيض بنعل عالي شوية، مريح للمشي الطويل.': 'Pink and white sneaker with a slightly high sole, comfortable for long walks.',
    'سنيكرز بمنصة عالية وتفاصيل بسيطة، أبيض سادة.': 'High platform sneaker with simple details, plain white.',
    'بنظبّطلك حذاء وشنطة بنفس اللون — قولي اللون والمقاس وإحنا نجهّزه.': "We'll match a shoe and a bag in the same colour — tell us the colour and size and we'll prepare it.",

    /* ---- categories description ---- */
    'كعب رفيع ومقدمة مدببة — موديلات لكل خروجة.': 'Slim heel and a pointed toe — styles for every outing.',
    'شنط يد وتوت وكروس بألوان الموسم.': 'Handbags, totes and crossbodies in seasonal colours.',
    'حذاء وشنطة بنفس اللون — الطقم كامل.': 'Shoe and bag in the same colour — the full set.',
    'سنيكرز مريح للشغل والخروجات الطويلة.': 'Comfortable sneakers for work and long days out.',
    'سليبرز صيفي خفيف، داخل البيت وخارجه.': 'Light summer slippers, indoors and out.',

    /* ---- offers strip ---- */
    'عروض Ladies Shop مستمرة مبتتنهيش': 'Ladies Shop offers never stop',

    /* ---- dashboard ---- */
    'مرحبًا 👋': 'Welcome 👋',
    'إليك نظرة عامة على أداء متجرك اليوم': "Here's an overview of your shop today",
    'إجمالي الطلبات': 'Total orders',
    'كل الطلبات المسجلة': 'All recorded orders',
    'طلبات جديدة': 'New orders',
    'مستنية تأكيد': 'Awaiting confirmation',
    'تم التوصيل': 'Delivered',
    'طلبات وصلت': 'Orders received',
    'مبيعات المتجر': 'Shop sales',
    'آخر 7 أيام': 'Last 7 days',
    'الطلبات': 'Orders',
    'الرسم بيبدأ يتحرك أول ما توصل طلبات. مفيش أرقام مبيعات مزوّقة.': 'The chart starts moving as orders arrive. No invented sales numbers.',
    'توزيع المنتجات': 'Products by category',
    'حسب الفئة': 'By category',
    'أحدث الطلبات': 'Latest orders',
    'آخر الطلبات اللي جاية من المتجر': 'The newest orders from the shop',
    'عرض الكل ←': 'View all ←',
    'العميل': 'Customer',
    'التاريخ': 'Date',
    'المبلغ': 'Amount',
    'الحالة': 'Status',
    'إجراءات': 'Actions',
    'لسه مفيش طلبات. جرّبي تعملي طلب من المتجر.': 'No orders yet. Try placing one from the shop.',
    'لسه مفيش طلبات.': 'No orders yet.',
    'إضافة منتج جديد': 'Add a new product',
    'أضيفي صورة المنتج وسعره وألوانه ومقاساته': 'Add the photo, price, colours and sizes',
    'الشاشة الكاملة': 'Full screen',
    'اضغطي على أي مقاس لتغيير حالته: متاح ↔ نافد': 'Tap a size to toggle: available ↔ sold out',
    'المنتج ليه مقاسات (37 – 41) — اضغطي على المقاس تضيفيه أو تشيليه': 'This product has sizes (37 – 41) — tap a size to add or remove it',
    'السعر': 'Price',
    'المقاسات': 'Sizes',
    'الألوان': 'Colours',
    'الألوان:': 'Colours:',
    'المتاح:': 'Available:',
    'المقاسات:': 'Sizes:',
    'اضغطي على أي مقاس لإضافته أو إزالته من مقاسات الموديل': 'Tap a size to add or remove it from the model sizes',
    'مقاس واحد.': 'One size.',
    'تعديل': 'Edit',
    'إظهار': 'Show',
    'إخفاء': 'Hide',
    'حذف': 'Delete',
    'حفظ': 'Save',
    'من غير سعر': 'No price',
    'مخفي': 'Hidden',
    'غيّري الحالة من القائمة': 'Change status from the list',
    'الطلب': 'Order',
    'التفاصيل': 'Details',
    'تم الاستلام': 'Received',
    'قيد التجهيز': 'Preparing',
    'تم الشحن': 'Shipped',
    'ملغي': 'Cancelled',
    'العروض': 'Offers',
    'شريط العروض': 'Offers bar',
    'الجملة اللي بتظهر في الصفحة الرئيسية': 'The line shown on the home page',
    'عنوان العرض': 'Offer title',
    'الجملة اللي تحته': 'Line under it',
    'أسعار الخصم': 'Sale prices',
    'حطي سعر بعد الخصم لأي منتج': 'Set a sale price for any product',
    'سعر بعد الخصم': 'Sale price',
    /* ---- shop strings that were still Arabic in English mode ---- */
    'شنط وهيلز': 'Bags and heels',
    'تكمل': 'complete',
    'شياكتك': 'your style',
    'المحل في مدينة 6 أكتوبر': 'The shop is in 6th of October City',
    'للاستفسار عن أي موديل': 'Ask us about any model',
    'هيلز أسود بكعب فيونكة': 'Black bow heel',
    'هيلز ذهبي بكعب عالي': 'Gold high heel',
    'هيلز بيج لامع': 'Shiny beige heel',
    'شنطة توت أزرق': 'Blue tote bag',
    'شنطة قش بحرف': 'Straw bag with initial',
    'سلايد بني وأسود': 'Brown and black slide',
    'سلايد أسود': 'Black slide',
    'سنيكرز وردي وأبيض': 'Pink and white sneakers',
    'بيتسجل...': 'Saving...',
    'مش قادر أسجل الطلب دلوقتي — السلة زي ما هي، جرّبي تاني': "Could not save the order — your cart is still here, please try again",
    'لصق قائمة': 'Paste a list',
    'البيانات الناقصة': 'Missing data',
    'اللي محتاجينه من صاحبة المتجر قبل الإطلاق': 'What we need from the shop owner before launch',
    'قبل ما الموقع يتنشر': 'Before the site goes live',
    'اضغطي على البند لما يوصلك': 'Tap an item when it arrives',
    'إضافة منتج': 'Add product',
    'تعديل منتج': 'Edit product',
    'اسم المنتج': 'Product name',
    'الفئة': 'Category',
    'السعر (جنيه)': 'Price (EGP)',
    'السعر قبل الخصم (اختياري)': 'Price before discount (optional)',
    'المقاسات المتوفرة': 'Available sizes',
    'المنتج ليه مقاسات (37 – 41) — اضغطي على المقاس تحوّليه نافد': 'This product has sizes (37 – 41) — tap a size to mark it sold out',
    'اسم اللون': 'Colour name',
    '+ ضيفي لون': '+ Add colour',
    'شارة': 'Badge',
    'بدون شارة': 'No badge',
    'الظهور': 'Visibility',
    'ظاهر': 'Visible',
    'وصف قصير': 'Short description',
    'سطر عن الموديل': 'One line about the style',
    '+ إضافة المنتج': '+ Add product',
    'حفظ ومراجعة المنتجات': 'Save and review products',
    'إعدادات التواصل': 'Contact settings',
    'زر واتساب مش بيظهر غير لما الرقم يتأكد': 'The WhatsApp button only appears once the number is confirmed',
    'رقم واتساب (دولي)': 'WhatsApp number (international)',
    'الرقم عليه واتساب ومتأكد — اعرضي زر واتساب': 'This number has WhatsApp and is confirmed — show the WhatsApp button',
    'عدّلي البيانات واحفظي': 'Edit the details and save',
    'عدّلي الأسعار والمقاسات والألوان أو خفي منتج': 'Edit prices, sizes and colours, or hide a product',
    'تابعي كل طلب من الاستلام لحد التوصيل': 'Follow every order from received to delivered',
    'صورة المنتج وفئته وسعره وألوانه ومقاساته': 'The product photo, category, price, colours and sizes',
    'شريط العروض في المتجر وأسعار الخصم': 'The offers bar in the shop and sale prices',
    'اسحبي الصورة هنا أو اختاريها من الجهاز (PNG, JPG حتى 5MB)': 'Drag the photo here or pick it from your device (PNG, JPG up to 5MB)',
    'اضغطي لتغيير الصورة': 'Tap to change the photo',
    'مثال: هيلز أسود بكعب فيونكة': 'e.g. Black bow heel',
    'مفيش عرض': 'No offer',
    'مفيش': 'None',
    'سيبه فاضي لحد ما توصل القائمة': 'Leave it empty until the list arrives',
    'الصور الحالية لقطات من فيديوهات المحل — بتتستبدل بصور صاحبة المتجر.': "The current photos are shots from the shop's videos — they get replaced with the owner's own photos.",
    'الطلبات بتتحفظ على نفس الجهاز لحد ما المتجر يشتغل بقاعدة بيانات.': 'Orders are saved on this device until the shop runs on a database.',
    '01050097067 هو الرقم المنشور على صفحة المحل. لحد التأكيد، الطلب على فيسبوك بس.': '01050097067 is the number published on the shop page. Until it is confirmed, orders go through Facebook only.',
    'مقاس': 'Size',
    'الاسم': 'Name',
    'الموبايل': 'Mobile',
    'العنوان': 'Address',
    'ملاحظات': 'Notes',
    'الدفع: عند الاستلام': 'Payment: cash on delivery',
    'منها': 'of which',
    'من غير سعر': 'without a price',

    /* ---- product viewer ---- */
    'اسحبي الصورة لتدويرها · كبّري بـ + أو دوسة مزدوجة — صورة واحدة لكل موديل دلوقتي، وأول ما توصل زوايا تانية هتتضاف.': 'Drag the photo to turn it, tap + or double-tap to zoom. One photo per style for now — more angles go in here as soon as they arrive.',
    'تصغير': 'Zoom out',
    'تكبير': 'Zoom in',
    'إرجاع': 'Reset',

    /* ---- favourites ---- */
    'نظرة سريعة': 'Quick look',
    'أضيفي للمفضلة': 'Add to wishlist',
    'اتضاف للمفضلة ♥': 'Added to your wishlist ♥',
    'اتشال من المفضلة': 'Removed from your wishlist',
    'المفضلة فاضية': 'Your wishlist is empty',
    'دوسي على القلب في أي منتج وهتلاقيه هنا.': 'Tap the heart on any product and it shows up here.',
    'شوفي التفاصيل كاملة': 'See the full details',

    /* ---- filters ---- */
    'القسم': 'Category',
    'مسح الفلتر': 'Clear filters',
    'عرض النتائج': 'Show results',

    /* ---- size guide ---- */
    'المقاسات النسائية — تحويل قياسي بين الأوروبي والبريطاني والأمريكي وطول القدم.': "Women's sizes — the standard conversion between EU, UK, US and foot length.",
    'طول القدم (سم)': 'Foot length (cm)',
    'متوفر': 'In stock',
    'المحل بيبيع من 37 لـ 41، والمقاسات التانية في الجدول للمقارنة بس.': 'The shop sells 37 to 41; the other rows are in the chart for comparison only.',
    'إزاي تقيسي رجلك في البيت': 'How to measure your foot at home',
    'حطي ورقة على الأرض والكعب لازق في الحيطة، والوزن على الرجل.': 'Put a sheet of paper on the floor with your heel against the wall, weight on that foot.',
    'علّمي أطول صباع، وبعدين قيسي من الكعب للعلامة بالسنتيمتر.': 'Mark your longest toe, then measure from heel to mark in centimetres.',
    'قارني الطول بالجدول، ولو بين مقاسين خدي الأكبر — أو ابعتيلي مقاسك المعتاد وأنا أساعدك.': 'Match the length to the chart; if you are between two sizes take the bigger one, or message me your usual size and I will help.',
    'الماركات بتفرق نص مقاس أحيانًا، والسنتيمتر هو الأدق.': 'Brands sometimes differ by half a size, so the centimetres are the most accurate.',
    'افتحي دليل المقاسات': 'Open the size guide',

    /* ---- notifications ---- */
    'على الشنط والهيلز': 'on bags and heels',
    '‹ عرض الكل': '‹ View all',
    '‹ شوفي العروض': '‹ See offers',
    'مقاسات:': 'Sizes:',
    'مفيش إشعارات لسه': 'No notifications yet',
    'لما تعملي طلب أو يتغير سعر حاجة في المفضلة، هتلاقيها هنا.': 'When you place an order, or a wishlist item changes price, it shows up here.'
  };

  const RULES = [
    [/^اتضاف للسلة ✓ · السلة فيها (\d+)$/, 'Added to the bag ✓ · $1 in the bag'],
    [/^الدفع: (.+)$/, 'Payment: $1'],
    [/^هنكلمك على (.*) تأكد المقاس والسعر والتوصيل\.$/, "We'll call you on $1 to confirm size, price and delivery."],
    [/^مقاس\s+(\d+)\s*·\s*(.*?)\s*·\s*عدد\s+(\d+)$/, 'Size $1 · $2 · qty $3'],
    [/^مقاس واحد\s*·\s*(.*?)\s*·\s*عدد\s+(\d+)$/, 'One size · $1 · qty $2'],
    [/^طلب رقم (LS-\d+)$/, 'Order $1'],
    [/^السعر اتغير على (.*)$/, 'Price changed on $1'],
    [/^1\s*قطعة$/, '1 item'],
    [/^(\d+)\s*قطعة$/, '$1 items'],
    [/^1\s*منتج$/, '1 product'],
    [/^مقاس\s+(\d+)$/, 'Size $1'],
    [/^مقاس\s*:?\s*(\d+)$/, 'Size $1'],
    [/^(\d+)\s*منتج$/, '$1 products'],
    [/^(\d+)\s*منتجات$/, '$1 products'],
    [/^منها\s+(\d+)\s+من غير سعر$/, '$1 without a price'],
    [/^سلة التسوق \((\d+)\s*منتجات?\)$/, 'Cart ($1 items)'],
    [/^عدد\s+(\d+)$/, 'Qty $1'],
    [/^المنتجات \((\d+)\)$/, 'Products ($1)'],
    [/^كل المنتجات \((\d+)\)$/, 'All products ($1)'],
    [/^كل الطلبات \((\d+)\)$/, 'All orders ($1)'],
    [/^منتجات السلة\s*(\d*)$/, 'Items in cart'],
    [/^نافد:\s*(.*)$/, 'Sold out: $1'],
    [/^([\d,.]+)\s*ج\.م$/, '$1 EGP'],
    [/^([\d,.]+)\s*جنيه$/, '$1 EGP'],
    [/^مقاس:\s*(.*)$/, 'Size: $1'],
    [/^لون:\s*(.*)$/, 'Colour: $1'],
    [/^الألوان:\s*(.*)$/, 'Colours: $1'],
    [/^الاسم:\s*(.*)$/, 'Name: $1'],
    [/^الموبايل:\s*(.*)$/, 'Mobile: $1'],
    [/^العنوان:\s*(.*)$/, 'Address: $1'],
    [/^ملاحظات:\s*(.*)$/, 'Notes: $1'],
    [/^رقم الطلب:\s*(.*)$/, 'Order number: $1'],
    [/^الدفع:\s*عند الاستلام$/, 'Payment: cash on delivery'],
    [/^—\s*مقاس\s*(.*)$/, '— size $1'],
    [/^—\s*لون\s*(.*)$/, '— colour $1'],
    [/^—\s*عدد\s*(.*)$/, '— qty $1'],
    [/^·\s*عدد\s*(\d+)$/, '· qty $1'],
    [/^هنكلمك على\s*(.*)$/, "We'll call you on $1"],
    [/^المتاح:\s*(.*?)\.\s*الألوان:\s*(.*)\.$/, 'Available: $1. Colours: $2.'],
    [/^نافد:\s*(.*)$/, 'Sold out: $1'],
    [/^مقاس:\s*(.*)$/, 'Size: $1'],
    [/^لون:\s*(.*)$/, 'Colour: $1']
  ];

  const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];

  function lang() {
    try { return localStorage.getItem(KEY) === 'en' ? 'en' : 'ar'; } catch (e) { return 'ar'; }
  }
  function setLang(l) {
    try { localStorage.setItem(KEY, l === 'en' ? 'en' : 'ar'); } catch (e) {}
    applyRoot();
    document.dispatchEvent(new CustomEvent('ls:lang'));
  }
  function toggle() { setLang(lang() === 'en' ? 'ar' : 'en'); }
  const label = () => (lang() === 'en' ? 'AR' : 'EN');
  const isEn = () => lang() === 'en';

  const KEYS = Object.keys(DICT).sort((a, b) => b.length - a.length);
  function sub(text) {
    let out = text;
    KEYS.forEach(k => { if (k.length > 2 && out.indexOf(k) >= 0) out = out.split(k).join(DICT[k]); });
    return out;
  }

  function tr(s) {
    if (typeof s !== 'string' || !s) return s;
    if (/^\.\.\./.test(s)) s = s.replace(/^\.\.\./, '') + '...';
    const key = s.trim();
    if (!key) return s;
    if (Object.prototype.hasOwnProperty.call(DICT, key)) {
      return s.replace(key, DICT[key]);
    }
    for (let i = 0; i < RULES.length; i++) {
      if (RULES[i][0].test(key)) {
        let out = key.replace(RULES[i][0], RULES[i][1]).replace(/،\s*/g, ', ');
        out = sub(out);
        return s.replace(key, out);
      }
    }
    return s;
  }

  function arabic(s) { return /[\u0600-\u06FF]/.test(s); }

  const SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1 };

  function translateDom(root) {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: n => (n.parentNode && SKIP[n.parentNode.nodeName]) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(n => {
      const t = n.nodeValue;
      if (!t || !arabic(t)) return;
      const out = tr(t);
      if (out !== t) n.nodeValue = out;
    });
    const els = root.querySelectorAll('*');
    els.forEach(el => {
      ATTRS.forEach(a => {
        const v = el.getAttribute && el.getAttribute(a);
        if (v && arabic(v)) {
          const out = tr(v);
          if (out !== v) el.setAttribute(a, out);
        }
      });
    });
  }

  function applyRoot() {
    const html = document.documentElement;
    if (isEn()) { html.setAttribute('lang', 'en'); html.setAttribute('dir', 'ltr'); document.body.classList.add('en'); }
    else { html.setAttribute('lang', 'ar'); html.setAttribute('dir', 'rtl'); document.body.classList.remove('en'); }
  }

  /* leftover Arabic, for the build check */
  function leftovers(root) {
    const out = [];
    const walker = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: n => (n.parentNode && SKIP[n.parentNode.nodeName]) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
    });
    while (walker.nextNode()) {
      const t = walker.currentNode.nodeValue;
      if (t && arabic(t) && t.trim()) out.push(t.trim());
    }
    return out;
  }

  return { KEY, lang, setLang, toggle, label, isEn, tr, translateDom, applyRoot, leftovers, DICT };
})();
