/* HALWAYA storefront behaviour. No dependencies. */
(function () {
  "use strict";
  var CUR = "ج.م";
  var PRODUCTS = [{"id": "tray", "name": "صينية الضيافة", "img": "img/prod-tray.webp", "sizes": [["٢٤ قطعة", 1450, 1950], ["٤٨ قطعة", 2450, 3250], ["٦٠ قطعة", 2950, 0]]}, {"id": "baklava", "name": "بقلاوة بالفستق الحلبي", "img": "img/prod-baklava.webp", "sizes": [["٥٠٠ جم", 950, 1200], ["١ كجم", 1750, 0]]}, {"id": "kunafa-cream", "name": "كنافة بالقشطة", "img": "img/prod-kunafa-cream.webp", "sizes": [["٩ قطع", 850, 1100], ["١٨ قطعة", 1600, 0]]}, {"id": "kunafa-round", "name": "كنافة بالفستق", "img": "img/prod-kunafa-round.webp", "sizes": [["١ كجم", 1300, 0]]}, {"id": "maamoul", "name": "معمول بالتمر", "img": "img/prod-maamoul.webp", "sizes": [["٢٤ حبة", 750, 950], ["٤٨ حبة", 1400, 0]]}, {"id": "dates-choc", "name": "تمر بالشوكولاتة", "img": "img/prod-dates-choc.webp", "sizes": [["٢٠ حبة", 1100, 0], ["٤٠ حبة", 2050, 0]]}, {"id": "cake-pistachio", "name": "كيك الفستق", "img": "img/prod-cake-pistachio.webp", "sizes": [["٨ أشخاص", 1600, 0], ["١٢ شخصاً", 2250, 0]]}, {"id": "basbousa", "name": "بسبوسة بالقشطة", "img": "img/prod-basbousa.webp", "sizes": [["١٢ قطعة", 650, 0], ["٢٤ قطعة", 1200, 0]]}, {"id": "truffles", "name": "صندوق شوكولاتة", "img": "img/prod-truffles.webp", "sizes": [["١٦ حبة", 1400, 0], ["٣٢ حبة", 2600, 0]]}];
  var BY = {};
  PRODUCTS.forEach(function (p) { BY[p.id] = p; });

  var nf = function (n) {
    return Number(n).toLocaleString("ar-EG").replace(/,/g, "٬");
  };
  var money = function (n) { return nf(n) + " " + CUR; };
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- cart storage ---------- */
  var KEY = "halwaya_cart_v1";
  function read() {
    try { var v = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(v) ? v : []; }
    catch (e) { return []; }
  }
  function save(items) {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {}
    paintCount();
  }
  function count() { return read().reduce(function (a, i) { return a + i.qty; }, 0); }
  function subtotal() {
    return read().reduce(function (a, i) {
      var p = BY[i.id]; if (!p) return a;
      var s = p.sizes[i.size] || p.sizes[0];
      return a + s[1] * i.qty;
    }, 0);
  }
  function paintCount() {
    var n = count();
    $$("[data-cart-count]").forEach(function (el) {
      el.textContent = nf(n);
      el.hidden = n === 0;
    });
  }
  function add(id, size, qty) {
    var items = read();
    var hit = items.filter(function (i) { return i.id === id && i.size === size; })[0];
    if (hit) hit.qty += qty; else items.push({ id: id, size: size, qty: qty });
    save(items);
  }

  /* ---------- header ---------- */
  var hdr = $("#hdr"), lastY = window.pageYOffset, ticking = false;
  function onScroll() {
    var y = window.pageYOffset;
    if (hdr) {
      hdr.classList.toggle("is-stuck", y > 8);
      if (y > 220 && y > lastY + 4) hdr.classList.add("is-hidden");
      else if (y < lastY - 4) hdr.classList.remove("is-hidden");
    }
    lastY = y;
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });

  var mega = $("#mega"), megaBtn = $("[data-mega-open]");
  function setMega(open) {
    if (!mega || !megaBtn) return;
    mega.hidden = !open;
    megaBtn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  if (megaBtn) {
    megaBtn.addEventListener("click", function (e) { e.preventDefault(); setMega(mega.hidden); });
  }
  var megaClose = $("#megaClose");
  if (megaClose) megaClose.addEventListener("click", function () { setMega(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMega(false); });

  var burger = $("#burger"), mnav = $("#mnav");
  if (burger && mnav) {
    burger.addEventListener("click", function () {
      var open = mnav.hidden;
      mnav.hidden = !open;
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
    });
  }

  /* ---------- reveal ---------- */
  var io = ("IntersectionObserver" in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }) : null;
  function watch(root) {
    $$("[data-rv],[data-rvx],.lines", root || document).forEach(function (el, i) {
      if (!el.style.getPropertyValue("--d")) el.style.setProperty("--d", (i % 4) * 0.07 + "s");
      if (io) io.observe(el); else el.classList.add("in");
    });
  }

  /* ---------- hero carousel ---------- */
  var track = $("#heroTrack");
  if (track) {
    var slides = $$(".slide", track), dots = $$(".dot"), idx = 0, timer = null;
    function show(n) {
      idx = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) {
        s.classList.toggle("is-on", i === idx);
        if (i === idx) s.removeAttribute("aria-hidden"); else s.setAttribute("aria-hidden", "true");
      });
      dots.forEach(function (d, i) { d.classList.toggle("is-on", i === idx); });
    }
    function play() { stop(); timer = setInterval(function () { show(idx + 1); }, 7000); }
    function stop() { if (timer) clearInterval(timer); }
    $$("[data-hero]").forEach(function (b) {
      b.addEventListener("click", function () { show(idx + (b.dataset.hero === "next" ? 1 : -1)); play(); });
    });
    dots.forEach(function (d) { d.addEventListener("click", function () { show(+d.dataset.dot); play(); }); });
    track.addEventListener("mouseenter", stop);
    track.addEventListener("mouseleave", play);
    show(0); play();
  }

  /* ---------- add to cart buttons ---------- */
  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-add]");
    if (!btn) return;
    e.preventDefault();
    var id = btn.dataset.add;
    var size = +(btn.dataset.size || 0);
    var qty = 1;
    if (btn.dataset.qtyFrom) {
      var input = $("[data-qty-input]");
      if (input) {
        var digits = String(input.value).replace(/[^\d٠-٩]/g, "")
          .replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); });
        qty = Math.max(1, Math.min(99, parseInt(digits, 10) || 1));
      }
    }
    add(id, size, qty);
    var old = btn.textContent;
    btn.textContent = "أُضيف للسلة";
    btn.disabled = true;
    setTimeout(function () { btn.textContent = old; btn.disabled = false; }, 1400);
  });

  /* ---------- product page ---------- */
  var pdpSizes = $$(".size");
  if (pdpSizes.length) {
    pdpSizes.forEach(function (b) {
      b.addEventListener("click", function () {
        pdpSizes.forEach(function (x) { x.classList.remove("is-on"); x.setAttribute("aria-pressed", "false"); });
        b.classList.add("is-on"); b.setAttribute("aria-pressed", "true");
        var priceEl = $("[data-price-label]"), wasEl = $("[data-was-label]");
        if (priceEl) priceEl.textContent = money(+b.dataset.price);
        if (wasEl) {
          var w = +b.dataset.was;
          wasEl.hidden = !w;
          wasEl.textContent = w ? money(w) : "";
        }
        var addBtn = $("[data-add]");
        if (addBtn) addBtn.dataset.size = b.dataset.size;
      });
    });
  }
  var qtyBox = $("[data-qty]");
  if (qtyBox) {
    var qInput = $("[data-qty-input]");
    qtyBox.addEventListener("click", function (e) {
      var b = e.target.closest("[data-q]");
      if (!b) return;
      var cur = parseInt(String(qInput.value).replace(/[^\d٠-٩]/g, "")
        .replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); }), 10) || 1;
      cur = Math.max(1, Math.min(99, cur + (+b.dataset.q)));
      qInput.value = nf(cur);
    });
  }

  /* ---------- category filters + sort ---------- */
  var grid = $("#shopGrid");
  if (grid) {
    var cards = $$(".card", grid), empty = $("#shopEmpty");
    function apply() {
      var chip = $(".chip.is-on"), sub = chip ? chip.dataset.chip : "الكل", shown = 0;
      cards.forEach(function (c) {
        var ok = sub === "الكل" || c.dataset.sub === sub;
        c.hidden = !ok;
        if (ok) shown++;
      });
      if (empty) empty.hidden = shown > 0;
    }
    $$(".chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        $$(".chip").forEach(function (c) { c.classList.toggle("is-on", c === chip); });
        apply();
      });
    });
    var sort = $("#sort");
    if (sort) {
      sort.addEventListener("change", function () {
        var v = sort.value, arr = cards.slice();
        arr.sort(function (a, b) {
          if (v === "price-asc") return +a.dataset.price - +b.dataset.price;
          if (v === "price-desc") return +b.dataset.price - +a.dataset.price;
          if (v === "name") return a.dataset.name.localeCompare(b.dataset.name, "ar");
          return 0;
        });
        arr.forEach(function (c) { grid.appendChild(c); });
        apply();
      });
    }
    var q = (new URLSearchParams(location.search).get("q") || "").trim();
    if (q) {
      cards.forEach(function (c) {
        c.hidden = c.dataset.name.indexOf(q) === -1;
      });
      var shown = cards.filter(function (c) { return !c.hidden; }).length;
      if (empty) {
        empty.hidden = shown > 0;
        empty.textContent = shown ? "" : "لا نتائج لـ «" + q + "». جرّب كلمة أقصر أو افتح الفئات.";
      }
      var head = $(".cathead h1");
      if (head) head.textContent = "نتائج البحث: " + q;
      var cnt = $(".cathead__count");
      if (cnt) cnt.textContent = nf(shown) + " نتيجة";
    } else {
      apply();
    }
  }

  /* ---------- cart page ---------- */
  var cartList = $("#cartList");
  if (cartList) {
    function render() {
      var items = read(), empty = $("#cartEmpty"), box = $(".cart");
      if (!items.length) {
        if (empty) empty.hidden = false;
        if (box) box.hidden = true;
        return;
      }
      if (empty) empty.hidden = true;
      if (box) box.hidden = false;
      cartList.innerHTML = items.map(function (i, n) {
        var p = BY[i.id]; if (!p) return "";
        var s = p.sizes[i.size] || p.sizes[0];
        return '<div class="ci">' +
          '<img src="' + p.img + '" alt="" width="96" height="72" loading="lazy">' +
          "<div><b>" + p.name + "</b><small>" + s[0] + "</small>" +
          '<div class="qty"><button data-cq="-1" data-i="' + n + '" aria-label="تقليل">−</button>' +
          '<input type="text" value="' + nf(i.qty) + '" readonly aria-label="الكمية">' +
          '<button data-cq="1" data-i="' + n + '" aria-label="زيادة">+</button></div>' +
          '<button class="ci__rm" data-crm="' + n + '">احذف</button></div>' +
          '<div class="ci__p">' + money(s[1] * i.qty) + "</div></div>";
      }).join("");
      var sub = subtotal();
      $("#cartSum").innerHTML =
        "<li><span>المجموع الفرعي</span><b>" + money(sub) + "</b></li>" +
        "<li><span>رسوم التوصيل</span><b>تُحسب في الخطوة التالية</b></li>" +
        '<li class="is-total"><span>الإجمالي</span><b>' + money(sub) + "</b></li>";
      var go = $("#toCheckout");
      if (go) go.setAttribute("href", "checkout.html");
    }
    cartList.addEventListener("click", function (e) {
      var q = e.target.closest("[data-cq]"), rm = e.target.closest("[data-crm]");
      var items = read();
      if (q) {
        var n = +q.dataset.i;
        items[n].qty = Math.max(1, Math.min(99, items[n].qty + (+q.dataset.cq)));
        save(items); render();
      }
      if (rm) {
        items.splice(+rm.dataset.crm, 1);
        save(items); render();
      }
    });
    render();
  }

  /* ---------- checkout ---------- */
  var form = $("#checkoutForm");
  if (form) {
    var sum = $("#checkSum"), fees = $$('input[name="delivery"]');
    function fee() {
      var on = fees.filter(function (f) { return f.checked; })[0];
      return on ? +on.dataset.fee : 0;
    }
    function paintSum() {
      var items = read(), sub = subtotal(), f = fee();
      var rows = items.map(function (i) {
        var p = BY[i.id]; if (!p) return "";
        var s = p.sizes[i.size] || p.sizes[0];
        return "<li><span>" + p.name + " × " + nf(i.qty) + "</span><b>" + money(s[1] * i.qty) + "</b></li>";
      }).join("");
      sum.innerHTML = rows +
        "<li><span>التوصيل</span><b>" + (f ? money(f) : "مجاناً") + "</b></li>" +
        '<li class="is-total"><span>الإجمالي</span><b>' + money(sub + f) + "</b></li>";
    }
    fees.forEach(function (f) { f.addEventListener("change", paintSum); });
    paintSum();

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var err = $("#checkErr"), bad = null;
      $$(".field", form).forEach(function (f) {
        var input = $("input,select", f);
        if (input && input.required && !String(input.value).trim()) {
          f.classList.add("is-bad"); if (!bad) bad = f;
        } else f.classList.remove("is-bad");
      });
      if (!read().length) { err.hidden = false; err.textContent = "السلة فاضية — أضف صنفاً أولاً."; return; }
      if (bad) {
        err.hidden = false;
        err.textContent = "أكمل الحقول المطلوبة: الاسم، الموبايل، العنوان.";
        bad.scrollIntoView({ block: "center" });
        return;
      }
      err.hidden = true;
      var code = "HW-" + String(Date.now()).slice(-6);
      var done = $("#done");
      form.hidden = true;
      done.hidden = false;
      $("#orderCode").textContent = code;
      save([]);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  paintCount();
  watch();
})();
