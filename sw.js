/* Service Worker للعبة الحروف — بيخلّيها قابلة للتثبيت زي تطبيق */
const CACHE = 'haruf-game-v5';
const CORE = [
  './', './index.html', './styles.css', './data.js', './photos.js', './app.js',
  './manifest.json', './icons/icon-192.png', './icons/icon-512.png',
  './numbers/', './numbers/index.html', './numbers/styles.css', './numbers/app.js',
  './quiz/', './quiz/index.html', './quiz/styles.css', './quiz/data.js', './quiz/app.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(CORE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const store = res => {
    if (res && res.status === 200) {
      const copy = res.clone();
      caches.open(CACHE).then(cache => cache.put(req, copy));
    }
    return res;
  };

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then(store).catch(() =>
        caches.match(req, { ignoreSearch: true }).then(hit => hit || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(cached => cached || fetch(req).then(store))
  );
});
