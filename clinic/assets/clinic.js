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

  function label(el){
    if(!el) return "";
    if(el.tagName==="SELECT"){var o=el.options[el.selectedIndex]; return o&&o.value?String(o.textContent).trim():""}
    return String(el.value||"").trim();
  }
  function waNumber(){
    var raw=String((window.CLINIC_CONFIG||{}).whatsappNumber||"");
    /* fail closed and strict: digits only, country code first, so no leading zero,
       no "+", no spaces, no trimming, 8 to 15 digits. Anything else: no draft. */
    var t=raw.trim();
    return /^[1-9][0-9]{7,14}$/.test(t)?t:"";
  }
  function draftReady(){
    var cfg=window.CLINIC_CONFIG||{};
    return waNumber().length>0 && String(cfg.whatsappMessage||"").trim().length>0;
  }
  function clearDraft(){
    var done=document.querySelector("[data-done]"); if(!done) return;
    done.classList.remove("show");
    var slot=done.querySelector("[data-wa-slot]"); if(slot) slot.innerHTML="";
  }
  function draftText(t){
    var cfg=window.CLINIC_CONFIG||{};
    var tpl=String(cfg.whatsappMessage||"");
    if(!tpl) return "";
    return tpl.replace(/\{(day|slot)\}/g,function(m,k){return t[k]||"-"});
  }
  function waLink(t){
    if(!draftReady()) return "";
    var num=waNumber(); if(!num) return "";
    var msg=draftText(t); if(!msg) return "";
    return "https://wa.me/"+num+"?text="+encodeURIComponent(msg);
  }
  /* A half-filled config fails closed. Say which key is wrong, so whoever sets the
     package up sees the reason instead of an empty panel. Demo mode (both keys empty)
     is a deliberate state and never reports an issue. */
  function configIssue(){
    var cfg=window.CLINIC_CONFIG||{};
    var num=String(cfg.whatsappNumber||"");
    var msg=String(cfg.whatsappMessage||"").trim();
    /* A blank number is the intended demo state, whatever the template says:
       nothing is sent and nothing warns. Only a number that is set can be wrong. */
    if(!num.trim()) return "";
    if(!/^[1-9][0-9]{7,14}$/.test(num.trim())) return "whatsappNumber مش صالح: أرقام بس، كود الدولة الأول، من ٨ لـ ١٥ رقم، من غير + ومن غير مسافات.";
    if(!msg) return "whatsappMessage ناقص: الرسالة اللي بتتبعت.";
    return "";
  }
  function waOnlyNote(){
    var cfg=window.CLINIC_CONFIG||{};
    var el=$("[data-wa-only-note]"); if(!el) return;
    var txt=draftReady()?[String(cfg.onlyWhatsapp||""),String(cfg.waTerms||"")].filter(Boolean).join(" ") : "";
    el.textContent=txt;
    el.hidden=!txt;
    el.style.display=txt?"":"none";
  }
  function configCue(){
    var el=$("[data-config-issue]"); if(!el) return;
    var issue=configIssue();
    el.textContent=issue;
    el.hidden=!issue;
    el.style.display=issue?"":"none";
  }

  function notices(){
    var cfg=window.CLINIC_CONFIG||{};
    var has=draftReady();
    $$("[data-demo-field]").forEach(function(el){el.hidden=has; el.style.display=has?"none":"";});
    $$("#name,#phone").forEach(function(el){if(has){el.removeAttribute("required")}else{el.setAttribute("required","")}});
    var fn=$("[data-form-notice]");
    if(fn){
      var txt=has?(cfg.noticeWhatsapp||""):(cfg.noticeNoWhatsapp||"");
      if(txt){
        var b=fn.querySelector("b");
        fn.textContent=txt;
        if(b){var nb=document.createElement("b"); nb.textContent=(has?"نموذج تجريبي · واتساب":"نموذج تجريبي"); fn.insertBefore(nb,fn.firstChild);}
      }
    }
    var rt=$("[data-result-title]"), rx=$("[data-result-text]");
    if(rt){var tt=has?(cfg.resultTitleWhatsapp||""):(cfg.resultTitleNoWhatsapp||""); if(tt) rt.textContent=tt;}
    if(rx){var xx=has?(cfg.resultWhatsapp||""):(cfg.resultNoWhatsapp||""); if(xx) rx.textContent=xx;}
    var hi=$("[data-hint]");
    if(hi){var ht=has?(cfg.hintWhatsapp||""):(cfg.hintNoWhatsapp||""); if(ht) hi.textContent=ht;}
    configCue();
    waOnlyNote();
  }

  function forms(){
    $$("[data-form]").forEach(function(f){
      f.addEventListener("submit",function(e){
        e.preventDefault(); notices(); var ok=true;
        $$(".field",f).forEach(function(fl){
          var inp=fl.querySelector("input,select,textarea"); if(!inp||inp.hidden||fl.hidden||fl.style.display==="none") return;
          var bad=!inp.checkValidity()||(inp.required&&!String(inp.value).trim());
          fl.classList.toggle("bad",bad); if(bad) ok=false;
        });
        if(!ok){var first=f.querySelector(".field.bad input,.field.bad select,.field.bad textarea"); if(first) first.focus(); return}
        var text={day:label($("#day",f)),slot:label($("#slot",f))};
        clearDraft(); f.reset();
        var done=f.parentNode.querySelector("[data-done]");
        var slot=done?done.querySelector("[data-wa-slot]"):null;
        if(slot) slot.innerHTML="";
        var wa=waLink(text);
        if(slot&&wa){
          slot.innerHTML='<div style="margin-top:14px;text-align:start">'
            +'<p class="small" style="margin:0 0 6px"><b>الرسالة اللي هتتبعت</b></p>'
            +'<p style="margin:0 0 10px;padding:10px 12px;background:#fff;border:1px solid var(--line);border-radius:10px;font-size:14px">'+draftText(text).replace(/</g,"&lt;")+'</p>'
            +'<a class="btn btn-block" data-wa href="'+wa+'" target="_blank" rel="noopener">افتح واتساب وابعت الرسالة</a>'
            +'<p class="small" style="display:block;margin-top:8px">مفيش حاجة بتتفتح لوحدها. انت اللي بتدوس، وانت اللي بتبعت من واتساب بتاعك.</p>'


            +'</div>';
        }
        if(done){done.classList.add("show");done.setAttribute("tabindex","-1");done.focus({preventScroll:true});
          done.scrollIntoView({block:"center",behavior:reduce?"auto":"smooth"})}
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

  function draftGuards(){
    ["#day","#slot","#svc"].forEach(function(sel){var el=$(sel); if(el) el.addEventListener("change",clearDraft);});
    var f=document.querySelector("[data-form]");
    if(f) f.addEventListener("reset",clearDraft);
    window.addEventListener("pageshow",clearDraft);
  }

  function photoSlots(){
    /* A figure with data-photo expects img/<name>. If that file exists it replaces the
       labelled frame; if it does not, the frame stays exactly as it is. */
    $$("figure[data-photo]").forEach(function(fig){
      var name=fig.getAttribute("data-photo"); if(!name) return;
      var probe=new Image();
      probe.onload=function(){
        var img=document.createElement("img");
        img.src="img/"+name; img.alt="صورة توضيحية"; img.loading="lazy";
        img.className="photo-img";
        fig.innerHTML=""; fig.classList.add("filled"); fig.style.border="0"; fig.style.padding="0"; fig.appendChild(img);
      };
      probe.onerror=function(){};
      probe.src="img/"+name;
    });
  }

  function armForm(){
    /* the submit button ships disabled so a failed script cannot fall back to a native
       submit; the handler is attached first, then the button is enabled */
    $$("[data-submit]").forEach(function(b){b.disabled=false});
  }

  function scriptNote(){
    /* Shown by default in the HTML so a page whose script never loaded still explains
       itself; the script hides it the moment it runs. */
    $$("[data-script-note]").forEach(function(el){el.hidden=true;el.style.display="none"});
  }

  document.addEventListener("DOMContentLoaded",function(){scriptNote();head();drawer();reveal();days();forms();notices();draftGuards();armForm();photoSlots();sticky()});
})();
