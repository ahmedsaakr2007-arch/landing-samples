(function(){
  "use strict";
  var $=function(s,r){return (r||document).querySelector(s)};
  var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function head(){
    var h=$(".site-head"); if(!h) return;
    var set=function(){document.documentElement.style.setProperty("--head-h",h.offsetHeight+"px")};
    set(); window.addEventListener("resize",set,{passive:true});
    if(document.fonts&&document.fonts.ready) document.fonts.ready.then(set);
    var last=window.pageYOffset, tick=false, jump=location.hash?Date.now()+1200:0;
    window.addEventListener("scroll",function(){
      if(tick) return; tick=true;
      requestAnimationFrame(function(){
        var y=window.pageYOffset;
        if(Date.now()<jump){last=y;tick=false;return}
        if(y>last+6&&y>160) h.classList.add("hide");
        else if(y<last-6||y<110) h.classList.remove("hide");
        last=y; tick=false;
      });
    },{passive:true});
    var keep=function(){jump=Date.now()+1000;h.classList.remove("hide")};
    document.addEventListener("click",function(e){
      var a=e.target.closest?e.target.closest('a[href*="#"]'):null; if(!a) return;
      var u=new URL(a.href,location.href);
      if(u.pathname===location.pathname&&u.search===location.search) keep();
    });
    window.addEventListener("hashchange",keep);
  }

  function drawer(){
    var d=$("#drawer"),b=$("[data-open]"),o=$("#overlay"); if(!d||!b) return;
    var open=function(){d.classList.add("show");d.setAttribute("aria-hidden","false");b.setAttribute("aria-expanded","true");
      document.body.classList.add("lock"); if(o){o.hidden=false;o.classList.add("show")} var f=d.querySelector("a,button"); if(f)f.focus({preventScroll:true})};
    var close=function(){d.classList.remove("show");d.setAttribute("aria-hidden","true");b.setAttribute("aria-expanded","false");
      document.body.classList.remove("lock"); if(o){o.classList.remove("show");o.hidden=true}};
    b.addEventListener("click",open);
    $$("[data-close]").forEach(function(x){x.addEventListener("click",close)});
    if(o) o.addEventListener("click",close);
    d.addEventListener("click",function(e){if(e.target.closest("a"))close()});
    document.addEventListener("keydown",function(e){if(e.key==="Escape")close()});
  }

  function reveal(){
    if(reduce||!("IntersectionObserver" in window)) return;
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:.12,rootMargin:"0px 0px -6% 0px"});
    $$("[data-rv]").forEach(function(el,i){el.style.setProperty("--d",((i%4)*70)+"ms");io.observe(el)});
    setTimeout(function(){$$("[data-rv]:not(.in)").forEach(function(el){el.classList.add("in")})},2400);
  }

  // days: always the next ten days from today, never a stale list
  function days(){
    var sel=$("[data-days]"); if(!sel) return;
    var names=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
    var months=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
    var today=new Date(); today.setHours(0,0,0,0);
    for(var i=0;i<10;i++){
      var d=new Date(today.getTime()+i*86400000);
      var o=document.createElement("option");
      var pad=function(n){return (n<10?"0":"")+n};
      o.value=d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
      o.textContent=names[d.getDay()]+"، "+d.getDate()+" "+months[d.getMonth()]+(i===0?" (النهارده)":"");
      sel.appendChild(o);
    }
  }

  function val(el){return el&&el.value?String(el.value).trim():""}
  function label(el){
    if(!el) return "";
    if(el.tagName==="SELECT"){var o=el.options[el.selectedIndex]; return o&&o.value?String(o.textContent).trim():""}
    return String(el.value||"").trim();
  }
  function waLink(t){
    var cfg=window.CLINIC_CONFIG||{};
    var num=String(cfg.whatsappNumber||"").replace(/[^0-9]/g,"");
    if(!num) return "";
    var tpl=String(cfg.whatsappMessage||"");
    if(!tpl) return "";
    var msg=tpl.replace(/\{(name|phone|service|day|slot|notes)\}/g,function(m,k){return t[k]||"-"});
    return "https://wa.me/"+num+"?text="+encodeURIComponent(msg);
  }

  function forms(){
    $$("[data-form]").forEach(function(f){
      f.addEventListener("submit",function(e){
        e.preventDefault(); var ok=true;
        $$(".field",f).forEach(function(fl){
          var inp=fl.querySelector("input,select,textarea"); if(!inp) return;
          var bad=!inp.checkValidity()||(inp.required&&!String(inp.value).trim());
          fl.classList.toggle("bad",bad); if(bad) ok=false;
        });
        if(!ok){var first=f.querySelector(".field.bad input,.field.bad select,.field.bad textarea"); if(first) first.focus(); return}
        var vals={name:$("#name",f),phone:$("#phone",f),service:$("#svc",f),day:$("#day",f),slot:$("#slot",f),notes:$("#notes",f)};
        var text={name:val(vals.name),phone:val(vals.phone),service:label(vals.service),day:label(vals.day),slot:label(vals.slot),notes:val(vals.notes)};
        var done=f.parentNode.querySelector("[data-done]");
        var slot=done?done.querySelector("[data-wa-slot]"):null;
        if(slot) slot.innerHTML="";
        var wa=waLink(text);
        if(slot&&wa){slot.innerHTML='<a class="btn btn-block" data-wa style="margin-top:12px" href="'+wa+'" target="_blank" rel="noopener">ابعت التفاصيل على واتساب</a><span class="small" style="display:block;margin-top:6px">الرسالة دي انت اللي بتبعتاها من واتساب بتاعك. الصفحة مش بتبعت حاجة لوحدها.</span>';}
        if(wa){try{window.open(wa,"_blank","noopener")}catch(e){}}
        if(done){done.classList.add("show");done.setAttribute("tabindex","-1");done.focus({preventScroll:true});
          done.scrollIntoView({block:"center",behavior:reduce?"auto":"smooth"})}
        f.reset();
      });
      $$(".field input,.field select,.field textarea",f).forEach(function(i){
        i.addEventListener("input",function(){var fl=i.closest(".field"); if(fl&&fl.classList.contains("bad")&&i.checkValidity()&&String(i.value).trim()) fl.classList.remove("bad")});
      });
    });
  }

  function sticky(){
    var b=$(".sticky"); var hero=$(".hero,.page-head");
    if(!b||!hero||!("IntersectionObserver" in window)) return;
    new IntersectionObserver(function(es){b.classList.toggle("show",!es[0].isIntersecting)},{threshold:0}).observe(hero);
  }

  function phoneNote(){
    var cfg=window.CLINIC_CONFIG||{};
    var el=$("[data-phone-note]"); if(!el) return;
    var has=String(cfg.whatsappNumber||"").replace(/[^0-9]/g,"").length>0;
    var txt=has?(cfg.phoneNoteWhatsapp||""):(cfg.phoneNoteNoWhatsapp||"");
    if(txt) el.textContent=txt;
  }

  document.addEventListener("DOMContentLoaded",function(){head();drawer();reveal();days();forms();phoneNote();sticky()});
})();
