(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var head = document.getElementById("siteHead");
  var burger = document.getElementById("burger");
  var nav = document.getElementById("nav");

  function onScrollHead() {
    if (window.scrollY > 40) head.classList.add("scrolled");
    else head.classList.remove("scrolled");
  }
  onScrollHead();

  document.querySelectorAll("[data-nav-close]").forEach(function (el) {
    el.addEventListener("click", function () {
      document.body.classList.remove("menu-open");
      burger.setAttribute("aria-expanded", "false");
      burger.setAttribute("aria-label", "فتح القائمة");
    });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      document.body.classList.remove("menu-open");
      burger.setAttribute("aria-expanded", "false");
    }
  });
  burger.addEventListener("click", function () {
    var open = document.body.classList.toggle("menu-open");
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    burger.setAttribute("aria-label", open ? "إغلاق القائمة" : "فتح القائمة");
  });

  nav.addEventListener("click", function (e) {
    if (e.target.tagName === "A") {
      document.body.classList.remove("menu-open");
      burger.setAttribute("aria-expanded", "false");
    }
  });

  var revealables = document.querySelectorAll(".reveal, .mask");
  if (reduce || !("IntersectionObserver" in window)) {
    revealables.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.12 });
    revealables.forEach(function (el) { io.observe(el); });
  }

  var counters = document.querySelectorAll("[data-count]");
  function runCounter(el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    var suffix = el.getAttribute("data-suffix") || "";
    if (reduce) { el.textContent = target + suffix; return; }
    var start = null;
    var dur = 1500;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if (counters.length) {
    if (!("IntersectionObserver" in window)) {
      counters.forEach(runCounter);
    } else {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { runCounter(entry.target); cio.unobserve(entry.target); }
        });
      }, { threshold: 0.6 });
      counters.forEach(function (c) { cio.observe(c); });
    }
  }

  var heroImg = document.querySelector("[data-parallax]");
  var ticking = false;
  function parallax() {
    if (!heroImg || reduce || window.innerWidth < 861) return;
    var y = Math.min(window.scrollY, window.innerHeight);
    heroImg.style.transform = "translate3d(0," + (y * 0.16).toFixed(1) + "px,0) scale(1.04)";
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    onScrollHead();
    if (!ticking) { ticking = true; requestAnimationFrame(parallax); }
  }, { passive: true });
  parallax();

  var form = document.getElementById("quoteForm");
  var note = document.getElementById("formNote");
  var WA = "966500000000";

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = form.name.value.trim();
    var phone = form.phone.value.trim();
    var service = form.service.value;
    var area = form.area.value;
    var notes = form.notes.value.trim();

    if (name.length < 2 || phone.replace(/\D/g, "").length < 9) {
      note.textContent = "اكتب الاسم ورقم جوال صحيح قبل الإرسال.";
      note.style.color = "#B4322B";
      return;
    }

    var lines = [
      "السلام عليكم، أرغب في عرض سعر من رواسي.",
      "الاسم: " + name,
      "الجوال: " + phone,
      "الخدمة: " + service,
      "الحي: " + area
    ];
    if (notes) lines.push("التفاصيل: " + notes);

    var url = "https://wa.me/" + WA + "?text=" + encodeURIComponent(lines.join("\n"));
    note.textContent = "جهّزنا الرسالة، بقت مفتوحة في واتساب — ابعتها وهنرد عليك.";
    note.style.color = "";
    window.open(url, "_blank", "noopener");
  });
})();
