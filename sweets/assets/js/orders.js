(function () {
  var API = 'https://orders-api.asmaasakr1786.workers.dev/v1/orders';
  var SITE_KEY = 'sk_0aa428792cb6b7317ece04b7a6de12a8';
  var form = document.getElementById('coForm');
  if (!form) return;

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function field(name) {
    var node = form.querySelector('[name="' + name + '"]');
    return node ? String(node.value || '') : '';
  }

  function buildPayload() {
    var cart = read('hw_cart', []) || [];
    var area = read('hw_area', null);
    var products = (window.HW && window.HW.products) || [];
    var items = cart.map(function (line) {
      var product = products.filter(function (p) { return p.id === line.id; })[0] || {};
      var unit = line.extra ? (line.price || product.price || 0) : (product.price || 0);
      var label = product.name || line.id;
      if (line.extra) label += ' — ' + line.extra;
      return { id: line.id, name: label, qty: line.qty, price: Math.round(unit * 100) };
    }).filter(function (item) { return item.name && item.qty > 0; });
    if (!items.length) return null;
    var pickup = (form.querySelector('input[name="ful"]:checked') || {}).value === 'pickup';
    var subtotal = items.reduce(function (sum, item) { return sum + item.price * item.qty; }, 0);
    var shipping = (!pickup && area && area.fee) ? Math.round(area.fee * 100) : 0;
    var address = pickup ? 'استلام من الفرع' : field('addr');
    return {
      site_key: SITE_KEY,
      customer: {
        name: field('name'),
        phone: field('phone'),
        address: address,
        notes: field('notes')
      },
      items: items,
      subtotal: subtotal,
      shipping: shipping,
      total: subtotal + shipping,
      currency: 'EGP',
      meta: {
        fulfilment: pickup ? 'pickup' : 'delivery',
        area: area ? area.name : null,
        lang: (window.HW && window.HW.lang) || 'ar'
      },
      source: 'halwaya-checkout'
    };
  }

  function send(payload) {
    return fetch(API, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true
    }).then(function (res) {
      if (!res.ok) throw new Error('orders ' + res.status);
      return res.json();
    });
  }

  function queue(payload) {
    try {
      var pending = read('hw_orders_queue', []);
      pending.push(payload);
      localStorage.setItem('hw_orders_queue', JSON.stringify(pending.slice(-10)));
    } catch (e) {}
  }

  function flush() {
    var pending = read('hw_orders_queue', []);
    if (!pending || !pending.length) return;
    var keep = [];
    var done = 0;
    pending.forEach(function (payload) {
      send(payload).then(function () {
        done += 1;
      }).catch(function () {
        keep.push(payload);
      }).finally(function () {
        done += 1;
        if (done === pending.length) {
          try { localStorage.setItem('hw_orders_queue', JSON.stringify(keep)); } catch (e) {}
        }
      });
    });
  }

  var submitted = false;
  form.addEventListener('submit', function () {
    if (submitted) return;
    submitted = true;
    var payload = buildPayload();
    if (!payload) return;
    send(payload).catch(function () { queue(payload); });
  }, true);

  flush();
})();
