import os
OUT='/tmp/clinic'
FONTS=('<link rel="preconnect" href="https://fonts.googleapis.com">'
 '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
 '<link href="https://fonts.googleapis.com/css2?family=Amiri:wght@700&family=IBM+Plex+Sans+Arabic:wght@400;500;600&display=swap" rel="stylesheet">')
NAV=[('services.html','الخدمات'),('prices.html','الأسعار'),('booking.html','الحجز'),('clinic.html','العيادة')]

def head(title,desc,cur):
    links=''.join('<a href="%s"%s>%s</a>'%(h,' aria-current="page"' if h==cur else '',t) for h,t in NAV)
    dl=''.join('<a href="%s">%s<span>←</span></a>'%(h,t) for h,t in NAV)
    return f'''<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#134638">
<link rel="stylesheet" href="assets/clinic.css">
{FONTS}
</head>
<body>
<a class="skip" href="#main">تخطَّ إلى المحتوى</a>
<div class="topbar"><div class="wrap">
  <span><span class="chip">نموذج تصميم</span> &nbsp;العيادة دي نموذج تصميم، مش عيادة حقيقية.</span>
  <span>أسعار توضيحية &middot; مواعيد توضيحية &middot; نموذج حجز تجريبي</span>
</div></div>
<header class="site-head">
  <div class="wrap head-in">
    <a class="brand" href="index.html" aria-label="ضوء وهدوء — الرئيسية"><i>ض</i><b>ضوء وهدوء</b></a>
    <nav class="nav" aria-label="القائمة">{links}</nav>
    <a class="btn btn-sm head-cta" href="booking.html">احجز موعد</a>
    <button class="burger" type="button" aria-label="فتح القائمة" aria-expanded="false" aria-controls="drawer" data-open><span></span></button>
  </div>
</header>
<div class="overlay" id="overlay" hidden></div>
<aside class="drawer" id="drawer" aria-hidden="true" aria-label="القائمة">
  <div class="drawer-head"><b style="font-family:var(--display);font-size:22px">ضوء وهدوء</b><button class="drawer-close" type="button" aria-label="إغلاق" data-close>&times;</button></div>
  <nav aria-label="قائمة الموبايل">{dl}</nav>
  <div class="drawer-foot"><a class="btn btn-block" href="booking.html">جرّب نموذج الحجز</a><p class="small">نموذج تصميم: مفيش عيادة حقيقية ومفيش حجوزات.</p></div>
</aside>
<main id="main">'''

FOOT='''</main>
<footer class="site-foot">
  <div class="wrap">
    <div class="foot-in">
      <div>
        <p class="foot-brand">ضوء وهدوء</p>
        <p class="small" style="margin-top:8px;max-width:34ch">نموذج تصميم لصفحة عيادة: الشغل كله هنا عشان تشوف الشكل والتنظيم، ومفيش عيادة حقيقية ورا الاسم.</p>
        <p class="small" style="margin-top:8px">عنوان توضيحي: مبنى غير موجود &middot; مواعيد توضيحية: السبت–الخميس ٩ص–٩م</p>
      </div>
      <div><h4>الصفحات</h4><ul>
        <li><a href="services.html">الخدمات</a></li><li><a href="prices.html">الأسعار</a></li>
        <li><a href="booking.html">الحجز</a></li><li><a href="clinic.html">العيادة والأسئلة</a></li></ul></div>
      <div><h4>معلومات</h4><ul>
        <li><a href="prices.html">أسعار توضيحية</a></li><li><a href="clinic.html#faq">أسئلة شائعة</a></li>
        <li><a href="clinic.html#hours">المواعيد</a></li></ul></div>
      <div><h4>ملاحظات النموذج</h4><ul>
        <li>الأسعار توضيحية</li><li>الأطباء أدوار مش أسماء</li>
        <li>النموذج مش بيبعت حاجة</li><li>مفيش عنوان حقيقي</li></ul></div>
    </div>
    <div class="foot-note">
      <span>&copy; ٢٠٢٦ ضوء وهدوء &middot; نموذج تصميم</span>
      <span>الصور من Pexels بترخيص مجاني وتوضح الشكل فقط</span>
    </div>
  </div>
</footer>
<div class="sticky"><a class="btn btn-outline" href="prices.html">الأسعار</a><a class="btn" href="booking.html">جرّب نموذج الحجز</a></div>
<script src="assets/clinic.js"></script>
</body>
</html>
'''

SVCS=[('الكشف العام','كشف كامل، ومتابعة الضغط والسكر والأمراض المزمنة، وخطة مكتوبة تخرج بيها من العيادة.','٢٥ دقيقة','٢٥٠ جنيه'),
      ('طب الأطفال','متابعة النمو والتغذية والتطعيمات، ووقت كافي لأسئلة الأم والأب.','٣٠ دقيقة','٢٥٠ جنيه'),
      ('طب الأسنان','فحص وتنظيف وحشو، وخطة علاج مكتوبة ومتفق عليها قبل أي خطوة.','٤٥ دقيقة','٣٥٠ جنيه'),
      ('التحاليل المعملية','سحب العينات داخل العيادة، والنتائج تتسلم من العيادة في نفس اليوم.','١٥ دقيقة','من ٢٠٠ جنيه'),
      ('التغذية العلاجية','خطة غذائية على حسب الحالة والتحاليل، مش قايمة ممنوعات.','٤٠ دقيقة','٣٠٠ جنيه'),
      ('الجلدية','مشاكل البشرة والشعر، وعلاج مناسب لكل حالة.','٣٠ دقيقة','٣٠٠ جنيه')]

def svc_rows():
    out=''
    for i,(n,d,t,p) in enumerate(SVCS,1):
        out+=f'''      <div class="svc" data-rv><span class="n">{i:02d}</span><div><h3>{n}</h3><p>{d}</p></div><p class="price">المدة {t} &middot; سعر توضيحي <b>{p}</b></p></div>\n'''
    return out

index=f'''{head('ضوء وهدوء | صفحة عيادة — نموذج تصميم','نموذج تصميم لصفحة عيادة عامة وأطفال في مصر: ست تخصصات، أسعار توضيحية، طريقة حجز واضحة، ونموذج حجز تجريبي مش بيبعت حاجة.','index.html')}
<section class="hero"><div class="wrap">
  <p class="label">عيادة عامة وأطفال &middot; نموذج تصميم</p>
  <h1>رعاية هادئة، ومواعيد <em>تحترم وقتك</em>.</h1>
  <p class="lede">ست تخصصات في مكان واحد، وسعر الكشف معلن قبل ما تحجز، وخطة مكتوبة بعد كل زيارة. الصفحة دي نموذج تصميم: الأرقام والمواعيد توضيحية.</p>
  <div class="hero-actions"><a class="btn" href="booking.html">جرّب نموذج الحجز</a><a class="btn btn-outline" href="prices.html">شوف الأسعار</a></div>
  <div class="hero-facts">
    <div class="fact"><b>٦</b><span class="small">تخصصات في مكان واحد</span></div>
    <div class="fact"><b>٢٥ دقيقة</b><span class="small">مدة الكشف في النموذج</span></div>
    <div class="fact"><b>قبل الحجز</b><span class="small">السعر معلن ومكتوب</span></div>
  </div>
</div>
<div class="wrap" style="margin-top:clamp(26px,4vw,44px)">
  <div class="hero-shot">
    <figure data-rv><img src="img/hero-clinic.webp" alt="غرفة كشف حديثة بإضاءة هادئة، صورة توضيحية من Pexels" width="1600" height="900"></figure>
    <figure data-rv><img src="img/consult.webp" alt="طبيبة بتتكلم مع مريض على مكتب، صورة توضيحية من Pexels" width="1600" height="900"></figure>
  </div>
  <p class="cap">صور توضيحية من Pexels: بتوضح شكل المكان، ومش صور للعيادة دي.</p>
</div>
</section>

<section><div class="wrap">
  <div class="sec-head"><div><p class="label">الخدمات</p><h2>ست تخصصات تحت سقف واحد</h2></div><a class="text-link" href="services.html">تفاصيل الخدمات ←</a></div>
  <div class="svc-list">
{svc_rows()}
  </div>
  <p class="small" style="margin-top:16px">كل الأسعار والمدد على الصفحة دي توضيحية، عشان تشوف شكل عرض السعر، ومش تعريفة حقيقية.</p>
</div></section>

<section class="band"><div class="wrap">
  <div class="sec-head"><div><p class="label">الحجز</p><h2>إزاي الحجز بيمشي</h2></div><a class="text-link" href="booking.html">افتح صفحة الحجز ←</a></div>
  <div class="steps">
    <div class="step" data-rv><b>٠١</b><h3>اختار التخصص</h3><p>كل تخصص ليه مدة وسعر مكتوبين قبل ما تحجز.</p></div>
    <div class="step" data-rv><b>٠٢</b><h3>اختار اليوم</h3><p>الأيام المعروضة في النموذج بتتولد من تاريخ النهارده، فمفيش يوم فات.</p></div>
    <div class="step" data-rv><b>٠٣</b><h3>اختار الميعاد</h3><p>المواعيد المتاحة في النموذج توضيحية، ومفيش تعارض بينها.</p></div>
    <div class="step" data-rv><b>٠٤</b><h3>تأكيد</h3><p>في النموذج: رسالة تأكيد بتقول إن مفيش حجز اتعمل. في عيادة حقيقية: رسالة فيها التفاصيل.</p></div>
  </div>
</div></section>

<section><div class="wrap">
  <div class="sec-head"><div><p class="label">العيادة</p><h2>المكان قبل الزيارة</h2></div><a class="text-link" href="clinic.html">صور ومواعيد وأسئلة ←</a></div>
  <div class="gallery">
    <figure data-rv><img src="img/room-dental.webp" alt="غرفة أسنان بكرسي تركواز، صورة توضيحية" loading="lazy" width="1200" height="900"></figure>
    <figure data-rv><img src="img/exam.webp" alt="غرفة كشف بسرير فحص ومكتب، صورة توضيحية" loading="lazy" width="1600" height="1066"></figure>
    <figure data-rv><img src="img/child.webp" alt="كشف أطفال بحضور أحد الوالدين، صورة توضيحية" loading="lazy" width="1600" height="1067"></figure>
  </div>
</div></section>

<section class="cta"><div class="wrap cta-in">
  <p class="label">جرّب الصفحة</p>
  <h2>نموذج الحجز شغال، بس مش بيبعت حاجة.</h2>
  <p style="max-width:52ch">جرّبه زي ما تحب: بيتحقق من الحقول، ويعرض رسالة تأكيد، ومفيش حجز بيتسجل في أي مكان.</p>
  <a class="btn" href="booking.html">افتح نموذج الحجز</a>
</div></section>
{FOOT}'''

services=f'''{head('الخدمات | ضوء وهدوء — نموذج تصميم','ست تخصصات في نموذج تصميم لعيادة: الكشف العام، الأطفال، الأسنان، التحاليل، التغذية والجلدية، بمدة وسعر توضيحي لكل خدمة.','services.html')}
<section class="page-head"><div class="wrap">
  <p class="label">الخدمات</p>
  <h1>كل تخصص، ومدة، وسعر.</h1>
  <p>الصفحة دي بتعرض الخدمات الست بالتفصيل: إيه اللي بيحصل في الزيارة، المدة، والسعر. كل الأرقام توضيحية.</p>
</div></section>
<section><div class="wrap">
  <div class="svc-list">
{svc_rows()}
  </div>
</div></section>
<section class="band"><div class="wrap">
  <div class="sec-head"><div><p class="label">ملاحظة</p><h2>إيه اللي مش موجود في النموذج</h2></div></div>
  <div class="cards">
    <div class="card" data-rv><p class="k">الأطباء</p><h3>أدوار، مش أسماء</h3><p>النموذج بيتكلم عن تخصصات وأدوار (طبيب أسنان، أخصائي تغذية) ومش بينسب حد بعينه، لأن مفيش عيادة حقيقية.</p></div>
    <div class="card" data-rv><p class="k">الأسعار</p><h3>توضيحية</h3><p>الأرقام مكتوبة عشان تشوف شكل عرض السعر. مش تعريفة، ومش عرض من عيادة.</p></div>
    <div class="card" data-rv><p class="k">الحجز</p><h3>تجريبي</h3><p>نموذج الحجز بيتحقق من البيانات ويعرض تأكيد، ومش بيبعت ولا بيسجل أي حجز.</p></div>
  </div>
</div></section>
<section class="cta"><div class="wrap cta-in"><p class="label">الخطوة اللي بعدها</p><h2>الأسعار في صفحة واحدة.</h2><a class="btn" href="prices.html">شوف جدول الأسعار</a></div></section>
{FOOT}'''

rows=''.join(f'<tr><td>{n}</td><td>{t}</td><td>{p}</td></tr>' for n,d,t,p in SVCS)
prices=f'''{head('الأسعار | ضوء وهدوء — نموذج تصميم','جدول أسعار توضيحي لنموذج عيادة: سعر الكشف والمدة لكل تخصص، ومكتوب صريح إن الأرقام توضيحية.','prices.html')}
<section class="page-head"><div class="wrap">
  <p class="label">الأسعار</p>
  <h1>السعر قبل الحجز، مش بعده.</h1>
  <p>الجدول ده توضيحي بالكامل: بيعرض شكل نشر الأسعار في عيادة، والأرقام مش تعريفة حقيقية.</p>
</div></section>
<section><div class="wrap">
  <div style="overflow-x:auto">
  <table style="width:100%;border-collapse:collapse;font-size:15.5px;min-width:520px">
    <caption class="small" style="text-align:right;padding-bottom:10px">أسعار توضيحية &middot; نموذج تصميم</caption>
    <thead><tr style="border-bottom:2px solid var(--line)">
      <th style="text-align:right;padding:12px 8px;font-size:13px;color:var(--muted);font-weight:600">الخدمة</th>
      <th style="text-align:right;padding:12px 8px;font-size:13px;color:var(--muted);font-weight:600">المدة</th>
      <th style="text-align:right;padding:12px 8px;font-size:13px;color:var(--muted);font-weight:600">السعر (توضيحي)</th>
    </tr></thead>
    <tbody>{rows}</tbody>
  </table>
  </div>
  <p class="small" style="margin-top:18px;max-width:64ch">التحاليل بتبدأ من ٢٠٠ جنيه حسب النوع. في عيادة حقيقية الأسعار دي بتتكتب في العيادة وفي التأمين، وهنا مكتوبة عشان تشوف الشكل بس.</p>
</div></section>
<section class="cta"><div class="wrap cta-in"><p class="label">بعد السعر</p><h2>جرّب خطوة الحجز.</h2><p style="max-width:48ch">نموذج تجريبي: بيتحقق من البيانات، ويعرض تأكيد، ومش بيبعت حاجة.</p><a class="btn" href="booking.html">افتح نموذج الحجز</a></div></section>
{FOOT}'''

slots=['٩:٠٠ ص','٩:٤٥ ص','١٠:٣٠ ص','١١:١٥ ص','١٢:٠٠ م','١:٠٠ م','٥:٠٠ م','٥:٤٥ م','٦:٣٠ م','٧:١٥ م','٨:٠٠ م']
opts=''.join(f'<option>{s}</option>' for s in slots)
svcopts=''.join(f'<option>{n}</option>' for n,_,_,_ in SVCS)
booking=f'''{head('الحجز | ضوء وهدوء — نموذج تصميم','نموذج حجز تجريبي لعيادة: بيتحقق من الاسم والتخصص واليوم والميعاد، ويعرض رسالة تأكيد، ومش بيبعت ولا بيسجل أي حجز.','booking.html')}
<section class="page-head"><div class="wrap">
  <p class="label">الحجز</p>
  <h1>احجز في أربع خطوات.</h1>
  <p>النموذج ده بيوضح شكل الحجز في عيادة: تختار التخصص، اليوم، والميعاد. الأيام اللي تحت بتتولد من تاريخ النهارده، فمفيش يوم فات.</p>
</div></section>
<section><div class="wrap" style="display:grid;gap:clamp(22px,4vw,48px);grid-template-columns:1fr" data-split>
  <div>
    <div class="notice" style="margin-bottom:16px"><b>نموذج تجريبي</b>اللي بتكتبه هنا مش بيتبعت ولا بيتخزن، ومفيش حجز بيتسجل، ومفيش حد هيتواصل معاك.</div>
    <form class="form" data-form novalidate>
      <div class="field"><label for="name">الاسم بالكامل</label><input id="name" name="name" type="text" required autocomplete="name" placeholder="اكتب اسمك"><span class="err">محتاجين الاسم.</span></div>
      <div class="field"><label for="phone">رقم الموبايل</label><input id="phone" name="phone" type="tel" required inputmode="tel" placeholder="01xxxxxxxxx" pattern="[0-9+ ]{8,}"><span class="err">اكتب رقم صحيح (٨ أرقام على الأقل).</span></div>
      <div class="field"><label for="svc">التخصص</label><select id="svc" name="svc" required><option value="">اختار التخصص</option>{svcopts}</select><span class="err">اختار التخصص.</span></div>
      <div class="field"><label for="day">اليوم</label><select id="day" name="day" required data-days><option value="">اختار اليوم</option></select><span class="err">اختار اليوم.</span></div>
      <div class="field"><label for="slot">الميعاد</label><select id="slot" name="slot" required><option value="">اختار الميعاد</option>{opts}</select><span class="err">اختار الميعاد.</span></div>
      <div class="field"><label for="notes">ملاحظات (اختياري)</label><textarea id="notes" name="notes" placeholder="أي حاجة تحب تقولها قبل الزيارة"></textarea></div>
      <button class="btn" type="submit">جرّب نموذج الحجز</button>
      <p class="small">النموذج تجريبي: بيبعت رسالة تأكيد على الشاشة بس، ومفيش بيانات بتخرج من الصفحة.</p>
    </form>
    <div class="done" data-done role="status"><b style="display:block;font-family:var(--display);font-size:20px;margin-bottom:4px">تمت التجربة.</b>مفيش حجز اتعمل، ومفيش رسالة اتبعتت، ومفيش حد هيتواصل معاك. في عيادة حقيقية كانت الرسالة دي هتيجي بتفاصيل الزيارة.</div>
  </div>
  <div>
    <p class="label">قبل ما تحجز</p>
    <h2 style="font-size:clamp(24px,3vw,34px);margin-top:10px">اللي محتاج تعرفه</h2>
    <ul style="list-style:none;display:grid;gap:12px;margin-top:16px;font-size:15px">
      <li><b style="color:var(--ink)">السعر والمدة</b><br>مكتوبين في صفحة الأسعار قبل الحجز.</li>
      <li><b style="color:var(--ink)">التحاليل</b><br>سحب العينات داخل العيادة، والنتيجة نفس اليوم.</li>
      <li><b style="color:var(--ink)">الأطفال</b><br>وقت أطول في الكشف عشان أسئلة الأم والأب.</li>
      <li><b style="color:var(--ink)">الإلغاء</b><br>في النموذج مفيش حجز أصلاً؛ في عيادة حقيقية بيتكتب شرط الإلغاء هنا.</li>
    </ul>
    <p class="small" style="margin-top:18px">مواعيد توضيحية: السبت–الخميس ٩ص–٩م، الجمعة ٤م–٩م. مفيش عيادة حقيقية على العنوان ده.</p>
  </div>
</div></section>
{FOOT}'''

clinic=f'''{head('العيادة والأسئلة | ضوء وهدوء — نموذج تصميم','صور توضيحية للعيادة، مواعيد توضيحية، وأسئلة شائعة عن النموذج: أسعار توضيحية، نموذج حجز تجريبي، ومفيش عيادة حقيقية.','clinic.html')}
<section class="page-head"><div class="wrap">
  <p class="label">العيادة</p>
  <h1>المكان، والمواعيد، والأسئلة.</h1>
  <p>كل حاجة هنا توضيحية: الصور من Pexels، والمواعيد والعنوان مش بتاعة عيادة حقيقية.</p>
</div></section>
<section><div class="wrap">
  <div class="gallery">
    <figure data-rv><img src="img/hero-clinic.webp" alt="غرفة كشف حديثة، صورة توضيحية" loading="lazy" width="1600" height="900"></figure>
    <figure data-rv><img src="img/exam.webp" alt="غرفة فحص بسرير ومكتب، صورة توضيحية" loading="lazy" width="1600" height="1066"></figure>
    <figure data-rv><img src="img/child.webp" alt="كشف أطفال، صورة توضيحية" loading="lazy" width="1600" height="1067"></figure>
    <figure data-rv><img src="img/room-dental.webp" alt="غرفة أسنان، صورة توضيحية" loading="lazy" width="1200" height="900"></figure>
    <figure data-rv><img src="img/tools.webp" alt="أدوات طب أسنان، صورة توضيحية" loading="lazy" width="1200" height="900"></figure>
  </div>
  <p class="cap">صور من Pexels بترخيص مجاني. بتوضح نوع المكان، ومش صور للعيادة دي.</p>
</div></section>
<section class="band" id="hours"><div class="wrap">
  <div class="sec-head"><div><p class="label">المواعيد</p><h2>مواعيد توضيحية</h2></div></div>
  <div class="cards">
    <div class="card" data-rv><p class="k">السبت – الخميس</p><h3>٩ ص – ٩ م</h3><p>مواعيد توضيحية للنموذج.</p></div>
    <div class="card" data-rv><p class="k">الجمعة</p><h3>٤ م – ٩ م</h3><p>مواعيد توضيحية للنموذج.</p></div>
    <div class="card" data-rv><p class="k">العنوان</p><h3>عنوان توضيحي</h3><p>مبنى غير موجود. مفيش عيادة على العنوان ده.</p></div>
  </div>
</div></section>
<section id="faq"><div class="wrap">
  <div class="sec-head"><div><p class="label">أسئلة</p><h2>أسئلة عن النموذج</h2></div></div>
  <div class="faq">
    <details open><summary>دي عيادة حقيقية؟</summary><p>لأ. دي صفحة تصميم لعيادة خيالية اسمها «ضوء وهدوء». مفيش عيادة، ومفيش أطباء، ومفيش عنوان.</p></details>
    <details><summary>الأسعار حقيقية؟</summary><p>لأ، كلها توضيحية ومكتوب جنبها كده. الهدف إنك تشوف شكل نشر السعر قبل الحجز.</p></details>
    <details><summary>لو حجزت من النموذج هيحصل إيه؟</summary><p>مفيش حاجة. النموذج بيتحقق من البيانات ويعرض رسالة تأكيد على الشاشة، ومش بيبعت ولا بيسجل أي حجز.</p></details>
    <details><summary>الأطباء اللي في الصور هما فريق العيادة؟</summary><p>لأ. الصور من Pexels وبتوضح نوع المكان بس. مفيش أسماء أطباء في النموذج، لأن مفيش حد حقيقي تنسبه له.</p></details>
    <details><summary>إيه اللي اتبني فعلاً؟</summary><p>خمس صفحات: الرئيسية، الخدمات، الأسعار، الحجز، والعيادة. كلها HTML وCSS وJavaScript بدون أي إطار عمل، والصفحة بتشتغل على الموبايل والكمبيوتر.</p></details>
  </div>
</div></section>
<section class="cta"><div class="wrap cta-in"><p class="label">جرّب</p><h2>الحجز بياخد أربع خطوات.</h2><a class="btn" href="booking.html">افتح نموذج الحجز</a></div></section>
{FOOT}'''

for name,html in [('index.html',index),('services.html',services),('prices.html',prices),('booking.html',booking),('clinic.html',clinic)]:
    open(os.path.join(OUT,name),'w',encoding='utf-8').write(html)
    print(name,len(html))
