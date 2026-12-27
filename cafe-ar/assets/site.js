(function () {
  'use strict';

  var KEY = 'qaada.cart.v1';
  var money = function (n) { return n.toLocaleString('en-US') + ' ج.م'; };

  function read() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return [];
      var list = JSON.parse(raw);
      if (!Array.isArray(list)) return [];
      return list.filter(function (i) { return i && i.id && i.qty > 0; }).map(function (i) {
        return { id: String(i.id), name: String(i.name), price: Number(i.price) || 0, img: String(i.img || ''), qty: Math.max(1, Math.min(99, Number(i.qty) || 1)) };
      });
    } catch (e) { return []; }
  }

  function write(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
    paint();
  }

  var cart = read();

  function count() { return cart.reduce(function (s, i) { return s + i.qty; }, 0); }
  function total() { return cart.reduce(function (s, i) { return s + i.price * i.qty; }, 0); }

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var drawer = $('#cart-drawer');
  var backdrop = $('#cart-backdrop');
  var badge = $('[data-cart-count]');
  var body = $('[data-cart-body]');
  var foot = $('[data-cart-foot]');
  var toast = $('#toast');
  var toastText = $('[data-toast-text]');
  var lastFocus = null;
  var root = document.body.getAttribute('data-root') || '';

  function paint() {
    var n = count();
    $$('[data-cart-count]').forEach(function (el) {
      el.textContent = n;
      el.setAttribute('data-empty', n === 0 ? 'true' : 'false');
    });
    $$('[data-cart-total]').forEach(function (el) { el.textContent = money(total()); });
    $$('[data-cart-total-mini]').forEach(function (el) { el.textContent = money(total()); });
    $$('[data-cart-items]').forEach(function (el) { el.textContent = n + (n === 1 ? ' صنف' : ' أصناف'); });
    if (badge) badge.setAttribute('aria-label', 'السلة، ' + n + ' صنف');
    paintDrawer();
    paintCards();
  }

  function paintCards() {
    $$('[data-card]').forEach(function (card) {
      var id = card.getAttribute('data-id');
      var item = cart.filter(function (i) { return i.id === id; })[0];
      var add = $('[data-add]', card);
      var stepper = $('[data-stepper]', card);
      if (!add || !stepper) return;
      if (item) {
        add.hidden = true;
        stepper.hidden = false;
        var out = $('output', stepper);
        if (out) out.textContent = item.qty;
        $('[data-dec]', stepper).disabled = false;
      } else {
        add.hidden = false;
        stepper.hidden = true;
      }
    });
  }

  function paintDrawer() {
    if (!body) return;
    if (!cart.length) {
      body.innerHTML =
        '<div class="drawer-empty">' +
        '<div class="bag" aria-hidden="true">' + bagIcon() + '</div>' +
        '<h3>السلة فاضية</h3>' +
        '<p>اختار من القائمة وابدأ طلبك، والكمية تتظبط من هنا.</p>' +
        '<a class="btn btn--solid" href="' + root + 'menu.html">تصفح القائمة</a>' +
        '</div>';
      if (foot) foot.hidden = true;
      return;
    }
    if (foot) foot.hidden = false;
    body.innerHTML = cart.map(function (i) {
      return '<div class="line-item" data-line="' + i.id + '">' +
        '<div class="line-thumb">' + (i.img ? '<img src="' + root + 'img/' + i.img + '" alt="' + i.name + '" width="74" height="74" loading="lazy">' : '') + '</div>' +
        '<div class="line-main">' +
          '<div class="line-top"><span class="line-name">' + i.name + '</span><span class="line-price">' + money(i.price * i.qty) + '</span></div>' +
          '<div class="line-meta">' + money(i.price) + ' للواحد</div>' +
          '<div class="line-actions">' +
            '<div class="qty">' +
              '<button type="button" data-dec aria-label="قلل كمية ' + i.name + '">−</button>' +
              '<output aria-live="polite">' + i.qty + '</output>' +
              '<button type="button" data-inc aria-label="زود كمية ' + i.name + '">+</button>' +
            '</div>' +
            '<button type="button" class="line-remove" data-remove>امسح</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  function bagIcon() {
    return '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8h12l-1 12H7L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>';
  }

  function change(id, delta) {
    var item = cart.filter(function (i) { return i.id === id; })[0];
    if (!item) return;
    item.qty += delta;
    if (item.qty < 1) cart = cart.filter(function (i) { return i.id !== id; });
    else item.qty = Math.min(99, item.qty);
    write(cart);
  }

  function addItem(btn) {
    var id = btn.getAttribute('data-add');
    var item = cart.filter(function (i) { return i.id === id; })[0];
    if (item) { item.qty = Math.min(99, item.qty + 1); }
    else {
      cart.push({ id: id, name: btn.getAttribute('data-name') || '', price: Number(btn.getAttribute('data-price')) || 0, img: btn.getAttribute('data-img') || '', qty: 1 });
    }
    write(cart);
    showToast('أضفنا ' + (btn.getAttribute('data-name') || 'الصنف') + ' للسلة');
  }

  function showToast(text) {
    if (!toast) return;
    toastText.textContent = text;
    toast.classList.add('is-open');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () { toast.classList.remove('is-open'); }, 4200);
  }

  function openDrawer() {
    if (!drawer) return;
    lastFocus = document.activeElement;
    drawer.classList.add('is-open');
    drawer.removeAttribute('aria-hidden');
    backdrop.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    var close = $('[data-close-cart]', drawer);
    if (close) close.focus();
  }

  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    backdrop.classList.remove('is-open');
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-add],[data-inc],[data-dec],[data-remove],[data-open-cart],[data-close-cart],[data-checkout],[data-new-order]') : null;
    if (!t) return;
    if (t.hasAttribute('data-add')) { e.preventDefault(); addItem(t); return; }
    if (t.hasAttribute('data-inc') || t.hasAttribute('data-dec')) {
      var lineEl = t.closest('.line-item');
      var cardEl = t.closest('[data-card]');
      var theId = lineEl ? lineEl.getAttribute('data-line') : (cardEl ? cardEl.getAttribute('data-id') : null);
      if (theId) change(theId, t.hasAttribute('data-inc') ? 1 : -1);
      return;
    }
    if (t.hasAttribute('data-remove')) { cart = cart.filter(function (i) { return i.id !== t.closest('.line-item').getAttribute('data-line'); }); write(cart); return; }
    if (t.hasAttribute('data-open-cart')) { e.preventDefault(); openDrawer(); return; }
    if (t.hasAttribute('data-close-cart')) { e.preventDefault(); closeDrawer(); return; }
    if (t.hasAttribute('data-checkout')) { e.preventDefault(); checkout(); return; }
    if (t.hasAttribute('data-new-order')) { e.preventDefault(); paint(); return; }
  });

  if (backdrop) backdrop.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeDrawer();
      var mnav = $('#mobile-nav');
      if (mnav && mnav.classList.contains('is-open')) toggleMobileNav(false);
    }
  });

  function checkout() {
    if (!cart.length) return;
    var lines = cart.map(function (i) { return '<div><span>' + i.name + ' × ' + i.qty + '</span><span>' + money(i.price * i.qty) + '</span></div>'; }).join('');
    var sum = total();
    var ref = 'QD-' + String(Date.now()).slice(-4);
    body.innerHTML =
      '<div class="order-done">' +
        '<div class="confirm-icon" aria-hidden="true">' + checkIcon() + '</div>' +
        '<h3>طلبك وصل</h3>' +
        '<p>رقم الطلب <b>' + ref + '</b> · استلام من الفرع بعد ١٥ دقيقة</p>' +
        '<div class="order-lines">' + lines + '<div class="sum"><span>الإجمالي</span><span>' + money(sum) + '</span></div></div>' +
        '<p style="margin-top:16px">ده نموذج تصميم، مفيش طلب حقيقي اتعمل ولا فلوس اتخصمت.</p>' +
        '<button type="button" class="btn btn--outline btn--full" data-new-order style="margin-top:16px">اطلب حاجة تانية</button>' +
      '</div>';
    if (foot) foot.hidden = true;
    cart = [];
    try { localStorage.removeItem(KEY); } catch (e) {}
    $$('[data-cart-count]').forEach(function (el) { el.textContent = '0'; el.setAttribute('data-empty', 'true'); });
    paintCards();
  }

  function checkIcon() {
    return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 13 4 4L19 7"/></svg>';
  }

  /* mobile nav */
  var mnav = $('#mobile-nav');
  function toggleMobileNav(open) {
    if (!mnav) return;
    mnav.classList.toggle('is-open', open);
    backdrop.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    var b = $('[data-burger]');
    if (b) b.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  var burger = $('[data-burger]');
  if (burger) burger.addEventListener('click', function () { toggleMobileNav(!mnav.classList.contains('is-open')); });
  var mclose = $('[data-close-nav]');
  if (mclose) mclose.addEventListener('click', function () { toggleMobileNav(false); });

  /* header shadow */
  var header = $('.site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-stuck', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* reveal + counters + parallax */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var revealables = $$('[data-reveal],[data-stagger]');
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        $$('[data-count]', en.target).forEach(runCounter);
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add('is-in'); });
    $$('[data-count]').forEach(function (el) { el.textContent = el.getAttribute('data-count'); });
  }

  function runCounter(el) {
    var target = Number(el.getAttribute('data-count')) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    var start = performance.now();
    var dur = 1400;
    function step(now) {
      var p = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString('en-US') + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var heroImg = $('[data-parallax]');
  if (heroImg && !reduce) {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = Math.min(window.scrollY, 700);
        heroImg.style.transform = 'translateY(' + (y * 0.14).toFixed(1) + 'px) scale(1.04)';
        ticking = false;
      });
    }, { passive: true });
  }

  /* menu filters, search, sort */
  var list = $('[data-menu-list]');
  if (list) {
    var cards = $$('[data-card]', list);
    var searchInput = $('[data-search]');
    var chips = $$('[data-filter]');
    var sortSel = $('[data-sort]');
    var countEl = $('[data-menu-count]');
    var emptyEl = $('[data-empty]');
    var activeFilter = 'all';

    var apply = function () {
      var q = (searchInput && searchInput.value || '').trim().toLowerCase();
      var shown = 0;
      cards.forEach(function (card) {
        var cat = card.getAttribute('data-cat');
        var text = (card.getAttribute('data-name') + ' ' + card.getAttribute('data-desc')).toLowerCase();
        var ok = (activeFilter === 'all' || cat === activeFilter) && (!q || text.indexOf(q) !== -1);
        card.hidden = !ok;
        if (ok) shown++;
      });
      $$('[data-cat-section]', list).forEach(function (sec) {
        var any = $$('[data-card]', sec).some(function (c) { return !c.hidden; });
        sec.hidden = !any;
      });
      if (countEl) countEl.textContent = shown + (shown === 1 ? ' صنف ظاهر' : ' صنف ظاهر');
      if (emptyEl) emptyEl.hidden = shown !== 0;
    };

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        chips.forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
        chip.setAttribute('aria-pressed', 'true');
        activeFilter = chip.getAttribute('data-filter');
        apply();
      });
    });
    if (searchInput) searchInput.addEventListener('input', apply);
    if (sortSel) sortSel.addEventListener('change', function () {
      var mode = sortSel.value;
      $$('[data-cat-section]', list).forEach(function (sec) {
        var wrap = $('[data-grid]', sec);
        if (!wrap) return;
        var arr = $$('[data-card]', wrap);
        arr.sort(function (a, b) {
          var pa = Number(a.getAttribute('data-price')), pb = Number(b.getAttribute('data-price'));
          if (mode === 'low') return pa - pb;
          if (mode === 'high') return pb - pa;
          return Number(a.getAttribute('data-order')) - Number(b.getAttribute('data-order'));
        });
        arr.forEach(function (c) { wrap.appendChild(c); });
      });
      apply();
    });
    apply();
  }

  /* booking form */
  var booking = $('#booking-form');
  if (booking) {
    var dateInput = $('#book-date');
    if (dateInput) {
      var today = new Date();
      var iso = today.toISOString().slice(0, 10);
      dateInput.min = iso;
      dateInput.value = iso;
    }
    booking.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      var fields = [
        { el: $('#book-name'), test: function (v) { return v.trim().length >= 3; } },
        { el: $('#book-phone'), test: function (v) { return /^01[0-9]{9}$/.test(v.replace(/[\s-]/g, '')); } },
        { el: $('#book-date'), test: function (v) { return !!v; } },
        { el: $('#book-time'), test: function (v) { return !!v; } }
      ];
      fields.forEach(function (f) {
        if (!f.el) return;
        var good = f.test(f.el.value);
        var wrap = f.el.closest('.field');
        if (wrap) wrap.classList.toggle('has-error', !good);
        if (!good) ok = false;
      });
      if (!ok) {
        var firstErr = booking.querySelector('.has-error input, .has-error select');
        if (firstErr) firstErr.focus();
        return;
      }
      var ref = 'QD-' + String(Date.now()).slice(-4);
      var dateVal = $('#book-date').value;
      var d = new Date(dateVal + 'T12:00:00');
      var dateText = d.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });
      $('#confirm-name').textContent = $('#book-name').value.trim();
      $('#confirm-when').textContent = dateText + ' · ' + $('#book-time').value;
      $('#confirm-party').textContent = $('#book-party').value + ' أفراد';
      $('#confirm-phone').textContent = $('#book-phone').value.trim();
      $('#confirm-ref').textContent = ref;
      $('#booking-panel').hidden = true;
      var panel = $('#booking-confirm');
      panel.hidden = false;
      panel.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    });
    var again = $('[data-book-again]');
    if (again) again.addEventListener('click', function (e) {
      e.preventDefault();
      $('#booking-confirm').hidden = true;
      $('#booking-panel').hidden = false;
      booking.reset();
      if (dateInput) dateInput.value = new Date().toISOString().slice(0, 10);
      $('#book-name').focus();
    });
  }

  /* contact form */
  var contact = $('#contact-form');
  if (contact) {
    contact.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      [{ el: $('#c-name'), test: function (v) { return v.trim().length >= 3; } },
       { el: $('#c-contact'), test: function (v) { return v.trim().length >= 6; } },
       { el: $('#c-msg'), test: function (v) { return v.trim().length >= 10; } }].forEach(function (f) {
        var good = f.test(f.el.value);
        var wrap = f.el.closest('.field');
        if (wrap) wrap.classList.toggle('has-error', !good);
        if (!good) ok = false;
      });
      if (!ok) { var fe = contact.querySelector('.has-error input, .has-error textarea'); if (fe) fe.focus(); return; }
      $('#contact-panel').hidden = true;
      var panel = $('#contact-confirm');
      panel.hidden = false;
      $('#contact-ref').textContent = 'QD-' + String(Date.now()).slice(-4);
      panel.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    });
  }

  paint();
})();
