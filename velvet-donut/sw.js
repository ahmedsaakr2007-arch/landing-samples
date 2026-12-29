/* Velvet Donut & Cafe service worker: the shell and the pictures are cached on the device,
   so the second page a visitor opens comes out of the cache instead of the network.
   Bump VERSION in the same commit as any change to the files below. */
const VERSION = 'velvetdonut-v4-heroA';
const SHELL = [
  './index.html',
  './menu.html',
  './product.html',
  './cart.html',
  './order.html',
  './account.html',
  './favourites.html',
  './assets/css/style.css',
  './assets/css/extras.css',
  './assets/js/cloud.js',
  './assets/js/store.js',
  './assets/js/ui.js',
  './assets/js/motion.js',
  './assets/js/i18n.js',
  './data/products.json',
  './images/hero-group-wide.webp',
  './images/hero-group.webp',
  './images/products/menu/best-seller-bundle.webp',
  './images/products/menu/blueberry-cheesecake.webp',
  './images/products/menu/boba-latte.webp',
  './images/products/menu/bowtie-donut.webp',
  './images/products/menu/cinnamon-roll.webp',
  './images/products/menu/classic-glazed-lover.webp',
  './images/products/menu/classic-glazed.webp',
  './images/products/menu/cloud-cake.webp',
  './images/products/menu/cream-brule.webp',
  './images/products/menu/custard-stuffed.webp',
  './images/products/menu/double-sauce.webp',
  './images/products/menu/dubai-chocolate.webp',
  './images/products/menu/el-mordjene-hazelnut-cream.webp',
  './images/products/menu/ferrero-chocolate.webp',
  './images/products/menu/flan.webp',
  './images/products/menu/franui.webp',
  './images/products/menu/happy-birthday-card.webp',
  './images/products/menu/hazelnut-lover-bundle.webp',
  './images/products/menu/kinder-bueno.webp',
  './images/products/menu/lotus-stuffed.webp',
  './images/products/menu/matilda-cake.webp',
  './images/products/menu/mordjene-chocolate.webp',
  './images/products/menu/nutella-volcano.webp',
  './images/products/menu/oreo-cream.webp',
  './images/products/menu/share-box-16.webp',
  './images/products/menu/share-box-20.webp',
  './images/products/menu/share-box-32.webp',
  './images/products/menu/strawberry-ball.webp',
  './images/products/menu/time-to-mango.webp',
  './images/products/menu/tiramisu.webp'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return c.addAll(SHELL.map(function (u) { return new Request(u, { cache: 'reload' }); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function isAdmin(url) { return /velvetdonut-mgmt/.test(url.pathname); }

self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (isAdmin(url)) return;

  /* a redirected response can never be stored with cache.put, and a rejected
     respondWith turns a normal navigation into ERR_FAILED in the browser, so
     redirects are never cached and every failure falls back to the network */
  e.respondWith(caches.open(VERSION).then(function (cache) {
    return cache.match(req, { ignoreSearch: true }).then(function (hit) {
      const net = fetch(req).then(function (res) {
        if (res && res.ok && !res.redirected && res.type === 'basic') {
          cache.put(req, res.clone()).catch(function () {});
        }
        return res;
      }).catch(function () { return hit; });
      if (hit) { e.waitUntil(net); return hit; }
      return net;
    });
  }).catch(function () { return fetch(req); }));
});
