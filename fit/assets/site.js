(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  var PROGRAMMES = [
    { id: "strength", name: "Strength", img: "img/strength.webp", len: "60 min", level: "All levels", blurb: "Barbell club: squat, press, pull. A coach writes the session, you lift the weight." },
    { id: "conditioning", name: "Conditioning", img: "img/conditioning.webp", len: "45 min", level: "Intermediate", blurb: "Rowers, sleds and intervals. Short, hard, and scaled to what you can hold." },
    { id: "boxing", name: "Boxing", img: "img/boxing.webp", len: "50 min", level: "All levels", blurb: "Wraps on, bag work and pad rounds. No sparring, no contact required." },
    { id: "mobility", name: "Mobility", img: "img/mobility.webp", len: "40 min", level: "All levels", blurb: "Hips, shoulders and spine. The session that keeps the other three honest." }
  ];

  var COACHES = [
    { id: "yusuf", name: "Yusuf Adeyemi", role: "Head coach", img: "img/coach-2.webp", bio: "Twelve years on the platform and six coaching. Writes every strength block in the club." },
    { id: "dee", name: "Dee Whitlock", role: "Conditioning", img: "img/coach-1.webp", bio: "Ex-rower. Runs the engine room and the Saturday sweat, and scales it for first-timers." },
    { id: "sam", name: "Sam Rivera", role: "Boxing and PT", img: "img/coach-3.webp", bio: "Amateur champion turned coach. Pads, technique, and one-to-one programming." }
  ];

  var SCHEDULE = [
    { d: 0, t: "06:30", p: "strength", c: "yusuf", cap: 14, taken: 9 },
    { d: 0, t: "07:30", p: "conditioning", c: "dee", cap: 18, taken: 12 },
    { d: 0, t: "12:15", p: "boxing", c: "sam", cap: 12, taken: 7 },
    { d: 0, t: "17:30", p: "strength", c: "yusuf", cap: 14, taken: 14 },
    { d: 0, t: "18:30", p: "mobility", c: "dee", cap: 16, taken: 6 },
    { d: 0, t: "19:30", p: "conditioning", c: "dee", cap: 18, taken: 15 },
    { d: 1, t: "06:30", p: "conditioning", c: "dee", cap: 18, taken: 11 },
    { d: 1, t: "07:30", p: "strength", c: "yusuf", cap: 14, taken: 8 },
    { d: 1, t: "12:15", p: "mobility", c: "dee", cap: 16, taken: 4 },
    { d: 1, t: "17:30", p: "boxing", c: "sam", cap: 12, taken: 12 },
    { d: 1, t: "18:30", p: "strength", c: "yusuf", cap: 14, taken: 10 },
    { d: 1, t: "19:30", p: "conditioning", c: "dee", cap: 18, taken: 13 },
    { d: 2, t: "06:30", p: "strength", c: "yusuf", cap: 14, taken: 12 },
    { d: 2, t: "07:30", p: "boxing", c: "sam", cap: 12, taken: 6 },
    { d: 2, t: "12:15", p: "conditioning", c: "dee", cap: 18, taken: 9 },
    { d: 2, t: "17:30", p: "strength", c: "yusuf", cap: 14, taken: 11 },
    { d: 2, t: "18:30", p: "boxing", c: "sam", cap: 12, taken: 10 },
    { d: 2, t: "19:30", p: "mobility", c: "dee", cap: 16, taken: 5 },
    { d: 3, t: "06:30", p: "conditioning", c: "dee", cap: 18, taken: 8 },
    { d: 3, t: "07:30", p: "mobility", c: "dee", cap: 16, taken: 3 },
    { d: 3, t: "12:15", p: "strength", c: "yusuf", cap: 14, taken: 9 },
    { d: 3, t: "17:30", p: "conditioning", c: "dee", cap: 18, taken: 16 },
    { d: 3, t: "18:30", p: "strength", c: "yusuf", cap: 14, taken: 13 },
    { d: 3, t: "19:30", p: "boxing", c: "sam", cap: 12, taken: 8 },
    { d: 4, t: "06:30", p: "strength", c: "yusuf", cap: 14, taken: 10 },
    { d: 4, t: "07:30", p: "conditioning", c: "dee", cap: 18, taken: 14 },
    { d: 4, t: "12:15", p: "boxing", c: "sam", cap: 12, taken: 5 },
    { d: 4, t: "17:30", p: "mobility", c: "dee", cap: 16, taken: 7 },
    { d: 4, t: "18:30", p: "strength", c: "yusuf", cap: 14, taken: 12 },
    { d: 4, t: "19:30", p: "conditioning", c: "dee", cap: 18, taken: 9 },
    { d: 5, t: "09:00", p: "conditioning", c: "dee", cap: 20, taken: 17 },
    { d: 5, t: "10:15", p: "strength", c: "yusuf", cap: 14, taken: 11 },
    { d: 5, t: "11:30", p: "boxing", c: "sam", cap: 12, taken: 9 },
    { d: 5, t: "12:30", p: "mobility", c: "dee", cap: 16, taken: 6 },
    { d: 5, t: "14:00", p: "strength", c: "yusuf", cap: 14, taken: 4 },
    { d: 6, t: "09:30", p: "strength", c: "yusuf", cap: 14, taken: 7 },
    { d: 6, t: "10:45", p: "conditioning", c: "dee", cap: 18, taken: 8 },
    { d: 6, t: "12:00", p: "boxing", c: "sam", cap: 12, taken: 3 },
    { d: 6, t: "13:15", p: "mobility", c: "dee", cap: 16, taken: 2 }
  ];

  SCHEDULE.forEach(function (s, i) { s.id = s.p + "-" + s.d + "-" + s.t.replace(":", ""); s.n = i; });

  var KEY = "pulsefit.bookings.v1";
  function readBookings() {
    try {
      var raw = window.localStorage.getItem(KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }
  function writeBookings(arr) {
    try { window.localStorage.setItem(KEY, JSON.stringify(arr)); } catch (e) {}
  }
  var booked = readBookings();
  function isBooked(id) { return booked.indexOf(id) !== -1; }
  function spotsLeft(s) { return Math.max(0, s.cap - s.taken - (isBooked(s.id) ? 1 : 0)); }
  function progName(id) { var p = PROGRAMMES.filter(function (x) { return x.id === id; })[0]; return p ? p.name : id; }
  function coachName(id) { var c = COACHES.filter(function (x) { return x.id === id; })[0]; return c ? c.name : id; }

  function syncBookedCount() {
    var n = booked.length;
    $$("[data-booked-count]").forEach(function (el) {
      el.textContent = n === 0 ? "No classes booked" : n === 1 ? "1 class booked" : n + " classes booked";
    });
    $$("[data-booked-badge]").forEach(function (el) {
      el.textContent = n;
      el.hidden = n === 0;
    });
  }

  function toggleBooking(id) {
    var i = booked.indexOf(id);
    if (i === -1) booked.push(id); else booked.splice(i, 1);
    writeBookings(booked);
    syncBookedCount();
    renderToday();
    renderSchedule();
    renderMyBookings();
    document.dispatchEvent(new CustomEvent("pf:bookings"));
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("[data-book]") : null;
    if (!b) return;
    e.preventDefault();
    toggleBooking(b.getAttribute("data-book"));
  });

  function minutesNow() {
    var d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  }
  function started(s) {
    if (s.d !== (new Date().getDay() + 6) % 7) return false;
    var parts = s.t.split(":");
    return Number(parts[0]) * 60 + Number(parts[1]) <= minutesNow();
  }

  function renderToday() {
    var host = $("[data-today-list]");
    if (!host) return;
    var today = (new Date().getDay() + 6) % 7;
    var list = SCHEDULE.filter(function (s) { return s.d === today && !started(s); }).slice(0, 4);
    if (!list.length) {
      host.innerHTML = '<li><div><div class="t-name">That is everything for today</div>' +
        '<div class="t-meta">See the timetable for the rest of the week.</div></div></li>';
    }
    var label = $("[data-today-label]");
    if (label) label.textContent = DAYS[today];
    host.innerHTML = list.map(function (s) {
      var left = spotsLeft(s);
      var mine = isBooked(s.id);
      var state = mine ? "Booked" : left === 0 ? "Full" : "Book";
      return '<li><time>' + s.t + '</time><div><div class="t-name">' + progName(s.p) + '</div>' +
        '<div class="t-meta">' + coachName(s.c) + ' · ' + left + ' spots left</div></div>' +
        '<button class="t-book" type="button" data-book="' + s.id + '"' + (left === 0 && !mine ? " disabled" : "") +
        (mine ? ' aria-pressed="true"' : "") + ">" + state + "</button></li>";
    }).join("");
  }

  var state = { day: (new Date().getDay() + 6) % 7, prog: "all" };

  function renderSchedule() {
    var host = $("[data-schedule]");
    if (!host) return;
    var rows = SCHEDULE.filter(function (s) {
      return s.d === state.day && (state.prog === "all" || s.p === state.prog);
    });
    var empty = $("[data-schedule-empty]");
    if (!rows.length) {
      host.innerHTML = "";
      if (empty) empty.hidden = false;
      return;
    }
    if (empty) empty.hidden = true;
    host.innerHTML = rows.map(function (s) {
      var left = spotsLeft(s);
      var mine = isBooked(s.id);
      var prog = PROGRAMMES.filter(function (p) { return p.id === s.p; })[0];
      var past = started(s);
      var label = past ? "Started" : mine ? "Booked" : left === 0 ? "Waitlist" : "Book";
      return '<div class="slot' + (mine ? " is-mine" : "") + '">' +
        '<time>' + s.t + '</time>' +
        '<div><div class="s-name">' + prog.name + '</div><div class="s-meta">' + coachName(s.c) + ' · ' + prog.len + ' · ' + prog.level + '</div></div>' +
        '<div class="s-side"><span class="s-spots">' + (left === 0 ? "Full" : left + " of " + s.cap + " left") + '</span>' +
        '<button class="s-book' + (mine ? " booked" : "") + (past ? " started" : "") + '" type="button" data-book="' + s.id + '"' +
        (past || (left === 0 && !mine) ? " disabled" : "") + (mine ? ' aria-pressed="true"' : "") + ">" + label + "</button></div></div>";
    }).join("");
  }

  function renderMyBookings() {
    var host = $("[data-my-bookings]");
    if (!host) return;
    var list = booked.map(function (id) {
      return SCHEDULE.filter(function (s) { return s.id === id; })[0];
    }).filter(Boolean).sort(function (a, b) { return a.d - b.d || a.t.localeCompare(b.t); });
    if (!list.length) {
      host.innerHTML = '<p class="empty">Nothing booked yet. Pick a class below and it will show up here, on this device.</p>';
      return;
    }
    host.innerHTML = '<ul>' + list.map(function (s) {
      return '<li><span>' + DAYS[s.d] + ' ' + s.t + ' · ' + progName(s.p) + ' · ' + coachName(s.c) + '</span>' +
        '<button class="s-book booked" type="button" data-book="' + s.id + '">Cancel</button></li>';
    }).join("") + "</ul>";
  }

  function initTimetable() {
    var host = $("[data-schedule]");
    if (!host) return;
    $$("[data-day]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.day = Number(b.getAttribute("data-day"));
        $$("[data-day]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        renderSchedule();
      });
    });
    $$("[data-prog]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.prog = b.getAttribute("data-prog");
        $$("[data-prog]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        renderSchedule();
      });
    });
    var todayBtn = $('[data-day="' + state.day + '"]');
    if (todayBtn) todayBtn.setAttribute("aria-pressed", "true");
    renderSchedule();
    renderMyBookings();
  }

  function initPlans() {
    var wrap = $("[data-plans]");
    if (!wrap) return;
    var annual = false;
    function paint() {
      $$("[data-price-month]", wrap).forEach(function (el) {
        var m = Number(el.getAttribute("data-price-month"));
        var y = Number(el.getAttribute("data-price-year"));
        el.textContent = annual ? y : m;
      });
      $$("[data-price-note]", wrap).forEach(function (el) {
        el.textContent = annual ? "a year, two months free" : "per month, rolling";
      });
      $$("[data-toggle]", wrap.parentNode).forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-toggle") === (annual ? "annual" : "monthly") ? "true" : "false");
      });
    }
    $$("[data-toggle]").forEach(function (b) {
      b.addEventListener("click", function () { annual = b.getAttribute("data-toggle") === "annual"; paint(); });
    });
    paint();
  }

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
      head.classList.toggle("is-stuck", y > 8);
      if (Date.now() < jumpUntil) { lastY = y; tick = false; return; }
      if (y > lastY + 6 && y > 160) head.classList.add("is-hidden");
      else if (y < lastY - 6 || y < 100) head.classList.remove("is-hidden");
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
    document.documentElement.classList.add("motion");
    requestAnimationFrame(function () { document.documentElement.classList.add("hero-ready"); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    $$("[data-rv]").forEach(function (el, i) {
      el.style.setProperty("--d", ((i % 4) * 90) + "ms");
      io.observe(el);
    });
    setTimeout(function () {
      $$("[data-rv]:not(.in)").forEach(function (el) { el.classList.add("in"); });
      document.documentElement.classList.add("hero-ready");
    }, 2600);
    var counters = $$("[data-count]");
    if (counters.length) {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var el = en.target, to = Number(el.getAttribute("data-count")), start = null;
          var step = function (ts) {
            if (!start) start = ts;
            var p = Math.min(1, (ts - start) / 900);
            el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
          cio.unobserve(el);
        });
      }, { threshold: 0.5 });
      counters.forEach(function (c) { cio.observe(c); });
    }
  }

  function initParallax() {
    var img = $("[data-parallax]");
    if (!img || reduce) return;
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = Math.min(window.pageYOffset || 0, window.innerHeight);
        img.style.transform = "translate3d(0," + (y * 0.12).toFixed(1) + "px,0)";
        ticking = false;
      });
    }, { passive: true });
  }

  function initStickyCta() {
    var bar = $(".sticky-cta");
    if (!bar) return;
    var hero = $(".hero, .page-head");
    if (!hero || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      bar.classList.toggle("show", !entries[0].isIntersecting);
    }, { threshold: 0 });
    io.observe(hero);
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

  function initTodayFromQuery() {
    var params = new URLSearchParams(location.search);
    var d = params.get("day");
    if (d !== null && !isNaN(Number(d)) && $("[data-schedule]")) {
      var b = $('[data-day="' + Number(d) + '"]');
      if (b) b.click();
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    initHead();
    initDrawer();
    initReveal();
    initParallax();
    initStickyCta();
    initForms();
    initPlans();
    initTimetable();
    initTodayFromQuery();
    renderToday();
    syncBookedCount();
  });
})();
