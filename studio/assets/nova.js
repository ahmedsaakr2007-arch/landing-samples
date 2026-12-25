(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function initHead() {
    var head = $(".site-head");
    if (!head) return;
    var lastY = window.pageYOffset || 0, tick = false, jumpUntil = location.hash ? Date.now() + 1200 : 0;
    var setVar = function () {
      document.documentElement.style.setProperty("--head-h", head.offsetHeight + "px");
    };
    setVar();
    window.addEventListener("resize", setVar, { passive: true });
    window.addEventListener("orientationchange", setVar);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(setVar);
    var onScroll = function () {
      var y = window.pageYOffset || 0;
      if (Date.now() < jumpUntil) { lastY = y; tick = false; return; }
      if (y > lastY + 6 && y > 180) head.classList.add("is-hidden");
      else if (y < lastY - 6 || y < 110) head.classList.remove("is-hidden");
      lastY = y;
      tick = false;
    };
    window.addEventListener("scroll", function () {
      if (tick) return;
      tick = true;
      window.requestAnimationFrame(onScroll);
    }, { passive: true });
    var keep = function () { jumpUntil = Date.now() + 1000; head.classList.remove("is-hidden"); };
    document.addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest('a[href*="#"]') : null;
      if (!a) return;
      var u = new URL(a.href, location.href);
      if (u.pathname !== location.pathname || u.search !== location.search) return;
      keep();
    });
    window.addEventListener("hashchange", keep);
  }

  function initDrawer() {
    var drawer = $("#drawer"), btn = $("[data-open-menu]"), overlay = $("#overlay");
    if (!drawer || !btn) return;
    var open = function () {
      drawer.classList.add("show");
      drawer.setAttribute("aria-hidden", "false");
      btn.setAttribute("aria-expanded", "true");
      document.body.classList.add("no-scroll");
      if (overlay) { overlay.hidden = false; overlay.classList.add("show"); }
      var first = drawer.querySelector("a,button");
      if (first) first.focus({ preventScroll: true });
    };
    var close = function () {
      drawer.classList.remove("show");
      drawer.setAttribute("aria-hidden", "true");
      btn.setAttribute("aria-expanded", "false");
      document.body.classList.remove("no-scroll");
      if (overlay) { overlay.classList.remove("show"); overlay.hidden = true; }
    };
    btn.addEventListener("click", open);
    $$("[data-close-menu]").forEach(function (b) { b.addEventListener("click", close); });
    if (overlay) overlay.addEventListener("click", close);
    drawer.addEventListener("click", function (e) { if (e.target.closest("a")) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  }

  function initReveal() {
    if (reduce || !("IntersectionObserver" in window)) return;
    document.documentElement.classList.add("hero-ready");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    $$("[data-rv]").forEach(function (el, i) {
      el.style.setProperty("--d", ((i % 4) * 80) + "ms");
      io.observe(el);
    });
    setTimeout(function () {
      $$("[data-rv]:not(.in)").forEach(function (el) { el.classList.add("in"); });
      document.documentElement.classList.add("hero-ready");
    }, 2400);
  }

  function initFilters() {
    var buttons = $$("[data-filter]");
    var cards = $$("[data-kind]");
    if (!buttons.length || !cards.length) return;
    buttons.forEach(function (b) {
      b.addEventListener("click", function () {
        var k = b.getAttribute("data-filter");
        buttons.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        cards.forEach(function (c) {
          var show = k === "all" || c.getAttribute("data-kind") === k;
          c.hidden = !show;
        });
      });
    });
  }

  function initForms() {
    $$("[data-form]").forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var ok = true;
        $$(".field", form).forEach(function (f) {
          var input = f.querySelector("input,select,textarea");
          if (!input) return;
          var bad = !input.checkValidity() || (input.required && !String(input.value).trim());
          f.classList.toggle("bad", bad);
          if (bad) ok = false;
        });
        if (!ok) {
          var first = form.querySelector(".field.bad input, .field.bad select, .field.bad textarea");
          if (first) first.focus();
          return;
        }
        var done = form.parentNode.querySelector("[data-form-done]");
        if (done) {
          done.classList.add("show");
          done.setAttribute("tabindex", "-1");
          done.focus({ preventScroll: true });
          done.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
        }
        form.reset();
      });
      $$(".field input,.field select,.field textarea", form).forEach(function (input) {
        input.addEventListener("input", function () {
          var f = input.closest(".field");
          if (f && f.classList.contains("bad") && input.checkValidity() && String(input.value).trim()) f.classList.remove("bad");
        });
      });
    });
  }

  function initStickyCta() {
    var bar = $(".sticky-cta");
    if (!bar) return;
    var head = $(".hero, .page-head");
    if (!head || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      bar.classList.toggle("show", !entries[0].isIntersecting);
    }, { threshold: 0 });
    io.observe(head);
  }

  document.addEventListener("DOMContentLoaded", function () {
    initHead();
    initDrawer();
    initReveal();
    initFilters();
    initForms();
    initStickyCta();
  });
})();
