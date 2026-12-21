/* HALWAYA site shell + behaviour, shared by every page */
(function(){
var HEADER = "<header class=\"hdr\">\n  <div class=\"wrap\">\n    <a class=\"logo\" href=\"#top\" aria-label=\"\u062d\u0644\u0648\u0627\u064a\u0627 \u2014 \u0627\u0644\u0635\u0641\u062d\u0629 \u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629\">\n      <b>\u062d\u0644\u0648\u0627\u064a\u0627</b>\n      <small>HALWAYA</small>\n    </a>\n    <nav class=\"nav\" aria-label=\"\u0627\u0644\u062a\u0646\u0642\u0644 \u0627\u0644\u0631\u0626\u064a\u0633\u064a\">\n      <a href=\"/landing-samples/sweets/occasions/\">\u0627\u0644\u0645\u0646\u0627\u0633\u0628\u0627\u062a</a>\n      <a href=\"/landing-samples/sweets/shop/\">\u0627\u0644\u062d\u0644\u0648\u064a\u0627\u062a</a>\n      <a href=\"/landing-samples/sweets/shop/\">\u0635\u0646\u0627\u062f\u064a\u0642 \u0627\u0644\u0647\u062f\u0627\u064a\u0627</a>\n      <a href=\"/landing-samples/sweets/contact/\">\u0627\u0644\u0641\u0631\u0648\u0639</a>\n      <a href=\"/landing-samples/sweets/contact/\">\u062a\u0648\u0627\u0635\u0644</a>\n    </nav>\n    <div class=\"hdr__tools\">\n      <button class=\"toolbtn\" aria-label=\"\u0627\u0628\u062d\u062b \u0641\u064a \u0627\u0644\u0642\u0627\u0626\u0645\u0629\">\n        <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><circle cx=\"11\" cy=\"11\" r=\"6.5\"/><path d=\"M16 16l4.5 4.5\"/></svg>\n        <span>\u0627\u0628\u062d\u062b \u0639\u0646 \u0635\u064a\u0646\u064a\u0629</span>\n      </button>\n      <button class=\"toolbtn toolbtn--city\" aria-label=\"\u0627\u062e\u062a\u0631 \u0627\u0644\u0645\u062f\u064a\u0646\u0629\">\n        <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><path d=\"M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z\"/><circle cx=\"12\" cy=\"10\" r=\"2.6\"/></svg>\n        <span>\u0627\u0644\u0631\u064a\u0627\u0636</span>\n      </button>\n    </div>\n    <div class=\"hdr__act\">\n      <a class=\"hdr__phone\" href=\"tel:+966500000000\" aria-label=\"\u0627\u062a\u0635\u0644 \u0628\u0646\u0627\">\n        <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><path d=\"M6.6 3.5h2.2l1.6 4-2 1.3a12 12 0 0 0 6.8 6.8l1.3-2 4 1.6v2.2a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z\"/></svg>\n        <span>\u0627\u0637\u0644\u0628 \u0627\u0644\u0622\u0646</span>\n      </a>\n      <button class=\"icobtn\" id=\"cartBtn\" aria-label=\"\u0633\u0644\u0629 \u0627\u0644\u0637\u0644\u0628\">\n        <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\"><path d=\"M4 7h16l-1.3 12.2a2 2 0 0 1-2 1.8H7.3a2 2 0 0 1-2-1.8z\"/><path d=\"M8.6 7V5.6a3.4 3.4 0 0 1 6.8 0V7\"/></svg>\n        <span class=\"cart-count\" id=\"cartCount\" hidden>\u0660</span>\n      </button>\n      <button class=\"burger\" id=\"burger\" aria-expanded=\"false\" aria-controls=\"mnav\" aria-label=\"\u0627\u0644\u0642\u0627\u0626\u0645\u0629\">\n        <span></span><span></span><span></span>\n      </button>\n    </div>\n  </div>\n</header>";
var FOOTER = "<footer class=\"ft\">\n  <div class=\"wrap\">\n    <div class=\"ft__top\">\n      <div>\n        <a class=\"logo\" href=\"#top\"><b>\u062d\u0644\u0648\u0627\u064a\u0627</b><small>HALWAYA</small></a>\n        <p style=\"margin-top:14px\">\u0628\u064a\u062a \u062d\u0644\u0648\u064a\u0627\u062a \u0633\u0639\u0648\u062f\u064a: \u0635\u0648\u0627\u0646\u064a \u0636\u064a\u0627\u0641\u0629\u060c \u0628\u0642\u0644\u0627\u0648\u0629 \u0648\u0643\u0646\u0627\u0641\u0629\u060c \u0645\u0639\u0645\u0648\u0644 \u0648\u062a\u0645\u0631\u060c \u0648\u0635\u0646\u0627\u062f\u064a\u0642 \u0647\u062f\u0627\u064a\u0627 \u0644\u0644\u0645\u0646\u0627\u0633\u0628\u0627\u062a.</p>\n        <div class=\"ft__pay\"><span>\u0645\u062f\u0649</span><span>Visa</span><span>Apple Pay</span><span>\u0627\u0644\u062f\u0641\u0639 \u0639\u0646\u062f \u0627\u0644\u0627\u0633\u062a\u0644\u0627\u0645</span></div>\n      </div>\n      <div>\n        <h4>\u0627\u0644\u0645\u0646\u0627\u0633\u0628\u0627\u062a</h4>\n        <ul>\n          <li><a href=\"#occasions\">\u0639\u064a\u062f \u0645\u064a\u0644\u0627\u062f</a></li>\n          <li><a href=\"#occasions\">\u0632\u0648\u0627\u062c \u0648\u0645\u0644\u0643\u0629</a></li>\n          <li><a href=\"#occasions\">\u0645\u0648\u0644\u0648\u062f \u062c\u062f\u064a\u062f</a></li>\n          <li><a href=\"#occasions\">\u0647\u062f\u0627\u064a\u0627 \u0627\u0644\u0634\u0631\u0643\u0627\u062a</a></li>\n        </ul>\n      </div>\n      <div>\n        <h4>\u0627\u0644\u062d\u0644\u0648\u064a\u0627\u062a</h4>\n        <ul>\n          <li><a href=\"#catalogue\">\u0635\u0648\u0627\u0646\u064a \u0627\u0644\u0636\u064a\u0627\u0641\u0629</a></li>\n          <li><a href=\"#catalogue\">\u0628\u0642\u0644\u0627\u0648\u0629 \u0648\u0643\u0646\u0627\u0641\u0629</a></li>\n          <li><a href=\"#catalogue\">\u0645\u0639\u0645\u0648\u0644 \u0648\u062a\u0645\u0631</a></li>\n          <li><a href=\"#catalogue\">\u0635\u0646\u0627\u062f\u064a\u0642 \u0627\u0644\u0647\u062f\u0627\u064a\u0627</a></li>\n        </ul>\n      </div>\n      <div>\n        <h4>\u062a\u0648\u0627\u0635\u0644</h4>\n        <ul>\n          <li><a href=\"tel:+966500000000\">\u0669\u0662\u0660 \u0660\u0660\u0660 \u0660\u0660\u0660</a></li>\n          <li><a href=\"#wa\">\u0648\u0627\u062a\u0633\u0627\u0628 \u0627\u0644\u0637\u0644\u0628\u0627\u062a</a></li>\n          <li><a href=\"#branches\">\u0627\u0644\u0641\u0631\u0648\u0639 \u0648\u0627\u0644\u0645\u0648\u0627\u0639\u064a\u062f</a></li>\n          <li><a href=\"#branches\">\u0627\u0644\u062a\u0648\u0635\u064a\u0644 \u0628\u064a\u0646 \u0627\u0644\u0645\u062f\u0646</a></li>\n        </ul>\n      </div>\n    </div>\n    <div class=\"ft__bottom\">\n      <p>\u00a9 \u0662\u0660\u0662\u0666 \u062d\u0644\u0648\u0627\u064a\u0627. \u0647\u0630\u0627 \u0646\u0645\u0648\u0630\u062c \u062a\u0635\u0645\u064a\u0645 \u0644\u0639\u0631\u0636 \u0627\u0644\u0639\u0645\u0644: \u0627\u0644\u0627\u0633\u0645 \u0648\u0627\u0644\u0623\u0631\u0642\u0627\u0645 \u0648\u0627\u0644\u0639\u0646\u0627\u0648\u064a\u0646 \u0648\u0627\u0644\u0623\u0633\u0639\u0627\u0631 \u0648\u0627\u0644\u0637\u0644\u0628\u0627\u062a \u062a\u062c\u0631\u064a\u0628\u064a\u0629\u060c \u0648\u0644\u0627 \u062a\u064f\u0646\u0641\u064e\u0651\u0630 \u0623\u064a \u0637\u0644\u0628\u0627\u062a \u062d\u0642\u064a\u0642\u064a\u0629.</p>\n      <p>\u0635\u064f\u0646\u0639 \u0643\u0646\u0645\u0648\u0630\u062c \u0639\u0631\u0636 \u2014 <span>HALWAYA</span></p>\n    </div>\n  </div>\n</footer>";
function mount(){
  var hd = document.getElementById('site-header');
  if (hd) hd.innerHTML = HEADER;
  var ft = document.getElementById('site-footer');
  if (ft) ft.innerHTML = FOOTER;
  // active nav state from the path
  var path = location.pathname.replace(/\/index\.html$/, '/');
  document.querySelectorAll('.nav a').forEach(function(a){
    var href = a.getAttribute('href') || '';
    var key = href.indexOf('/landing-samples/sweets') === 0 ? href.slice(23) : href;
    if (key && key !== '/' && path.indexOf(key.replace(/\/$/, '')) !== -1) a.setAttribute('aria-current', 'page');
  });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();


(function(){
"use strict";
var fmt=function(n){return Number(n).toLocaleString('ar-EG');};
var $=function(s,c){return (c||document).querySelector(s);};
var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s));};

/* ---------- data ---------- */
var P=[
 {id:'tray',name:'صينية الضيافة',meta:'٢٤ قطعة مشكّلة · تكفي ٨ أشخاص',img:'/landing-samples/sweets/img/tray.webp',cat:'trays',badge:'خصم ٢٥٪',
  sizes:[{l:'٢٤ قطعة',p:145,o:195},{l:'٤٨ قطعة',p:245,o:325},{l:'٦٠ قطعة',p:295,o:0}],
  deliv:[['توصيل داخل المدينة','٢٥ ر.س'],['استلام من الفرع','مجاناً']]},
 {id:'baklava',name:'بقلاوة بالفستق الحلبي',meta:'٥٠٠ جم · ١٨ قطعة',img:'/landing-samples/sweets/img/baklava.webp',cat:'baklava',badge:'الأكثر طلباً',
  sizes:[{l:'٥٠٠ جم',p:95,o:120},{l:'١ كجم',p:175,o:0}],
  deliv:[['توصيل داخل المدينة','٢٥ ر.س'],['توصيل نفس اليوم','٤٥ ر.س']]},
 {id:'kunafa-cream',name:'كنافة بالقشطة',meta:'صينية ٩ قطع · تُسخّن قبل التقديم',img:'/landing-samples/sweets/img/kunafa-cream.webp',cat:'baklava',badge:'',
  sizes:[{l:'٩ قطع',p:85,o:110},{l:'١٨ قطعة',p:160,o:0}],
  deliv:[['توصيل داخل المدينة','٢٥ ر.س'],['استلام من الفرع','مجاناً']]},
 {id:'kunafa-round',name:'كنافة بالفستق',meta:'١ كجم · صينية دائرية',img:'/landing-samples/sweets/img/kunafa-round.webp',cat:'baklava',badge:'',
  sizes:[{l:'١ كجم',p:130,o:0}],
  deliv:[['توصيل داخل المدينة','٢٥ ر.س'],['توصيل نفس اليوم','٤٥ ر.س']]},
 {id:'maamoul',name:'معمول بالتمر',meta:'٢٤ حبة · معجون بالتمر الخلاص',img:'/landing-samples/sweets/img/maamoul.webp',cat:'dates',badge:'خصم ٢٠٪',
  sizes:[{l:'٢٤ حبة',p:75,o:95},{l:'٤٨ حبة',p:140,o:0}],
  deliv:[['توصيل داخل المدينة','٢٥ ر.س'],['استلام من الفرع','مجاناً']]},
 {id:'dates-choc',name:'تمر بالشوكولاتة',meta:'٢٠ حبة · شوكولاتة حليب ومكسّرات',img:'/landing-samples/sweets/img/dates-choc.webp',cat:'dates',badge:'',
  sizes:[{l:'٢٠ حبة',p:110,o:0},{l:'٤٠ حبة',p:205,o:0}],
  deliv:[['توصيل داخل المدينة','٢٥ ر.س'],['تغليف هدية','مجاناً']]},
 {id:'cake-pistachio',name:'كيك الفستق',meta:'٨ أشخاص · طبقات كريمة وفستق',img:'/landing-samples/sweets/img/cake-pistachio.webp',cat:'cake',badge:'',
  sizes:[{l:'٨ أشخاص',p:160,o:0},{l:'١٢ شخصاً',p:225,o:0}],
  deliv:[['توصيل داخل المدينة','٢٥ ر.س'],['استلام من الفرع','مجاناً']]},
 {id:'basbousa',name:'بسبوسة بالقشطة',meta:'١٢ قطعة · تُقدّم دافئة',img:'/landing-samples/sweets/img/basbousa.webp',cat:'cake',badge:'',
  sizes:[{l:'١٢ قطعة',p:65,o:0},{l:'٢٤ قطعة',p:120,o:0}],
  deliv:[['توصيل داخل المدينة','٢٥ ر.س'],['استلام من الفرع','مجاناً']]},
 {id:'truffles',name:'صندوق شوكولاتة',meta:'١٦ حبة · مغلّف هدية وبطاقة',img:'/landing-samples/sweets/img/truffles.webp',cat:'gifts',badge:'هدية',
  sizes:[{l:'١٦ حبة',p:140,o:0},{l:'٣٢ حبة',p:260,o:0}],
  deliv:[['توصيل داخل المدينة','٢٥ ر.س'],['تغليف هدية','مجاناً']]}
];
var byId={};P.forEach(function(p){byId[p.id]=p;});

/* ---------- render catalogue ---------- */
var grid=$('#grid');
function cardHTML(p){
  var s=p.sizes[0];
  var badge=p.badge?'<span class="badge'+(p.badge==='هدية'||p.badge==='الأكثر طلباً'?' badge--soft':'')+'">'+p.badge+'</span>':'';
  var sizes=p.sizes.map(function(x,i){return '<button data-size="'+i+'" aria-pressed="'+(i===0)+'">'+x.l+'</button>';}).join('');
  var deliv=p.deliv.map(function(d){return '<div><span>'+d[0]+'</span><b>'+d[1]+'</b></div>';}).join('');
  return '<article class="card" data-rv data-cat="'+p.cat+'" data-id="'+p.id+'">'
   +'<div class="card__media"><img decoding="async" src="'+p.img+'" alt="'+p.name+'" loading="lazy" width="1400" height="1050">'+badge+'</div>'
   +'<div class="card__body">'
   +'<h3 class="card__title">'+p.name+'</h3>'
   +'<p class="card__meta">'+p.meta+'</p>'
   +'<div class="sizes" role="group" aria-label="الحجم">'+sizes+'</div>'
   +'<div class="card__price"><b>'+fmt(s.p)+' ر.س</b>'+(s.o?'<s>'+fmt(s.o)+' ر.س</s>':'')+'</div>'
   +'<div class="deliv">'+deliv+'</div>'
   +'<button class="btn btn--wide" data-add="'+p.id+'">أضف إلى السلة</button>'
   +'</div></article>';
}
grid.innerHTML=P.map(cardHTML).join('');

/* ---------- size toggle ---------- */
grid.addEventListener('click',function(e){
  var sb=e.target.closest('.sizes button');
  if(sb){
    var card=sb.closest('.card'),p=byId[card.dataset.id],i=+sb.dataset.size,s=p.sizes[i];
    $$('.sizes button',card).forEach(function(b){b.setAttribute('aria-pressed',b===sb?'true':'false');});
    var price=$('.card__price',card);
    price.innerHTML='<b>'+fmt(s.p)+' ر.س</b>'+(s.o?'<s>'+fmt(s.o)+' ر.س</s>':'');
    return;
  }
});

/* ---------- filters ---------- */
$$('.filters .chip').forEach(function(chip){
  chip.addEventListener('click',function(){
    $$('.filters .chip').forEach(function(c){c.setAttribute('aria-pressed',c===chip?'true':'false');});
    var f=chip.dataset.filter;
    $$('.card',grid).forEach(function(card){
      var show=f==='all'||card.dataset.cat===f;
      card.style.display=show?'':'none';
    });
  });
});

/* ---------- cart ---------- */
var cart=[];
var drawer=$('#drawer'),ov=$('#ov'),cartBody=$('#cartBody'),cartTotal=$('#cartTotal'),cartCount=$('#cartCount');
function cartQty(){return cart.reduce(function(a,i){return a+i.qty;},0);}
function total(){return cart.reduce(function(a,i){return a+i.qty*byId[i.id].sizes[i.size].p;},0);}
function renderCart(){
  cart.forEach(function(i){if(!byId[i.id]||!byId[i.id].sizes[i.size]){i.size=0;}});
  var n=cartQty();
  cartCount.textContent=fmt(n);cartCount.hidden=n===0;
  if(!cart.length){cartBody.innerHTML='<p class="empty">السلة فاضية. اختر صينية من القائمة وابدأ.</p>';}
  else{
    cartBody.innerHTML=cart.map(function(i,idx){
      var p=byId[i.id],s=p.sizes[i.size]||p.sizes[0];
      return '<div class="ci"><img decoding="async" src="'+p.img+'" alt=""><div class="ci__t"><b>'+p.name+'</b><small>'+s.l+'</small>'
      +'<div class="qty"><button data-q="-1" data-i="'+idx+'" aria-label="تقليل">−</button><span>'+fmt(i.qty)+'</span><button data-q="1" data-i="'+idx+'" aria-label="زيادة">+</button></div></div>'
      +'<div class="ci__p">'+fmt(s.p*i.qty)+' ر.س</div></div>';
    }).join('');
  }
  cartTotal.textContent=fmt(total())+' ر.س';
  var link='#';
  if(cart.length){
    var lines=cart.map(function(i){var p=byId[i.id],s=p.sizes[i.size];return '• '+p.name+' — '+s.l+' × '+i.qty+' = '+s.p*i.qty+' ر.س';});
    var msg='السلام عليكم، أبغى أطلب من حلوايا:\n'+lines.join('\n')+'\nالمجموع: '+total()+' ر.س\nالمدينة: \nالعنوان: ';
    link='https://wa.me/966500000000?text='+encodeURIComponent(msg);
  }
  $('#checkout').setAttribute('href',link);
}
function openCart(){drawer.classList.add('on');ov.classList.add('on');drawer.setAttribute('aria-hidden','false');}
function closeCart(){drawer.classList.remove('on');ov.classList.remove('on');drawer.setAttribute('aria-hidden','true');}
$('#cartBtn').addEventListener('click',openCart);
$('#closeCart').addEventListener('click',closeCart);
ov.addEventListener('click',closeCart);
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeCart();});
cartBody.addEventListener('click',function(e){
  var b=e.target.closest('[data-q]');if(!b)return;
  var i=+b.dataset.i,d=+b.dataset.q;
  cart[i].qty+=d;
  if(cart[i].qty<1)cart.splice(i,1);
  renderCart();
});
document.addEventListener('click',function(e){
  var add=e.target.closest('[data-add]');if(!add)return;
  var id=add.dataset.add,size=add.dataset.size!==undefined?+add.dataset.size:0;
  var card=add.closest('.card');
  if(card){var pressed=$('.sizes button[aria-pressed="true"]',card);if(pressed)size=+pressed.dataset.size;}
  var found=cart.filter(function(i){return i.id===id&&i.size===size;})[0];
  if(found)found.qty++;else cart.push({id:id,size:size,qty:1});
  renderCart();openCart();
});
function toast(msg){var t=$('#toast');t.textContent=msg;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove('on');},2200);}
renderCart();

/* ---------- branches ---------- */
var B=[
 {city:'riyadh',c:'الرياض',n:'فرع الملقا',a:'طريق الأمير محمد بن سلمان، حي الملقا',h:'يومياً ٩ ص — ١٢ م',d:'توصيل نفس اليوم قبل ٤ العصر'},
 {city:'jeddah',c:'جدة',n:'فرع الروضة',a:'شارع الأمير سلطان، حي الروضة',h:'يومياً ٩ ص — ١٢ م',d:'توصيل نفس اليوم قبل ٣ العصر'},
 {city:'dammam',c:'الدمام',n:'فرع الشاطئ',a:'شارع الأمير محمد بن فهد، حي الشاطئ',h:'يومياً ١٠ ص — ١٢ م',d:'توصيل نفس اليوم قبل ٣ العصر'},
];
function renderBr(city){
  $('#brgrid').innerHTML=B.filter(function(b){return city==='all'||b.city===city;}).map(function(b){
    return '<div class="brcard" data-rv><h3>'+b.n+'</h3><p>'+b.a+'</p><p>'+b.h+'</p><p>'+b.d+'</p>'
    +'<div class="row"><a href="tel:+966500000000">اتصل بالفرع</a><a href="#wa">اطلب من هنا</a></div></div>';
  }).join('');
  $$('#brgrid .brcard').forEach(function(el,i){el.style.setProperty('--d',(i*0.06)+'s');observe(el);});
}
$$('.citytabs button').forEach(function(b){
  b.addEventListener('click',function(){
    $$('.citytabs button').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});
    renderBr(b.dataset.city);
  });
});
renderBr('all');

/* ---------- countdown ---------- */
(function(){
  function nextSunday(){
    var n=new Date(),d=new Date(n.getFullYear(),n.getMonth(),n.getDate(),23,59,0);
    var add=(7-n.getDay())%7;d.setDate(d.getDate()+add);
    if(d<=n)d.setDate(d.getDate()+7);
    return d;
  }
  var target=nextSunday();
  function tick(){
    var now=new Date(),diff=target-now;
    if(diff<=0){target=nextSunday();diff=target-now;}
    var days=Math.floor(diff/864e5),hrs=Math.floor(diff%864e5/36e5),mins=Math.floor(diff%36e5/6e4);
    $('#cd').textContent=fmt(days);$('#ch').textContent=fmt(hrs);$('#cm').textContent=fmt(mins);
  }
  tick();setInterval(tick,30000);
})();

/* ---------- motion ---------- */
var io=null;
function observe(el){
  if(!('IntersectionObserver' in window)){el.classList.add('in');return;}
  if(!io){
    io=new IntersectionObserver(function(entries){
      entries.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target);}});
    },{rootMargin:'0px 0px -8% 0px',threshold:0.12});
  }
  io.observe(el);
}
$$('[data-rv],[data-rvx],.lines').forEach(observe);

/* counters */
var cio=null;
function countUp(el){
  var to=+el.dataset.count,start=null,dur=1400;
  function step(ts){
    if(!start)start=ts;
    var p=Math.min((ts-start)/dur,1),eased=1-Math.pow(1-p,3);
    el.textContent=fmt(Math.round(to*eased));
    if(p<1)requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
if('IntersectionObserver' in window){
  cio=new IntersectionObserver(function(es){
    es.forEach(function(en){if(en.isIntersecting){countUp(en.target);cio.unobserve(en.target);}});
  },{threshold:0.5});
  $$('[data-count]').forEach(function(el){cio.observe(el);});
}else{$$('[data-count]').forEach(function(el){el.textContent=fmt(el.dataset.count);});}

/* safety net: reveal anything already scrolled past */
var st=null;
window.addEventListener('scroll',function(){
  if(st)return;
  st=setTimeout(function(){
    st=null;
    $$('[data-rv]:not(.in),[data-rvx]:not(.in)').forEach(function(el){
      var r=el.getBoundingClientRect();
      if(r.top<window.innerHeight*0.96)el.classList.add('in');
    });
  },120);
},{passive:true});

/* parallax hero */
var heroImg=$('.hero__media img'),ticking=false;
function parallax(){
  if(!heroImg)return;
  var r=heroImg.parentElement.getBoundingClientRect();
  var p=(window.innerHeight-r.top)/(window.innerHeight+r.height);
  p=Math.max(0,Math.min(1,p));
  heroImg.style.transform='translateY('+(-3-p*7).toFixed(2)+'%) scale(1.09)';
  ticking=false;
}
if(heroImg&&window.innerWidth>768&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  window.addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(parallax);}},{passive:true});
  parallax();
}

/* mobile nav */
var burger=$('#burger'),mnav=$('#mnav');
burger.addEventListener('click',function(){
  var open=mnav.classList.toggle('open');
  burger.setAttribute('aria-expanded',open?'true':'false');
});
$$('#mnav a').forEach(function(a){a.addEventListener('click',function(){mnav.classList.remove('open');burger.setAttribute('aria-expanded','false');});});

/* whatsapp band button */
$('#waBtn').addEventListener('click',function(e){
  if(!cart.length){e.preventDefault();toast('اختر صينية أولاً من القائمة');document.getElementById('catalogue').scrollIntoView({behavior:'smooth'});return;}
  var link=$('#checkout').getAttribute('href');if(link&&link!=='#'){e.preventDefault();window.location.href=link;}
});
})();
