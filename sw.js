// Offline support.
// Strategy: our own files are network-first (always the latest deploy when online,
// the cache only when offline). CDN fonts and icons are stale-while-revalidate.
const CACHE = 'sctstudy-final-v2';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest', 'icon.svg', 'css/styles.css', 'css/quiz.css', 'css/motion.css', 'js/app.js', 'js/modules.js', 'js/bank.js', 'js/store.js', 'js/viz.js', 'js/motion.js', 'js/quiz-setup.js', 'js/codelab-view.js', 'js/content/helpers.js', 'js/content/codelab.js', 'js/content/u1.js', 'js/content/u2.js', 'js/content/u3.js', 'js/content/u4.js', 'js/content/u5.js', 'js/content/u6.js', 'js/content/u7.js', 'js/content/u8.js', 'js/content/u9.js', 'js/widgets/index.js', 'js/widgets/sorter.js', 'js/widgets/w-u1.js', 'js/widgets/w-u2.js', 'js/widgets/w-u3.js', 'js/widgets/w-u4.js', 'js/widgets/w-u5.js', 'js/widgets/w-u6.js', 'js/widgets/w-u7.js', 'js/widgets/w-u8.js', 'js/widgets/w-u9.js',
];
const CDN = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const same = url.origin === self.location.origin;
  if (!same && !CDN.includes(url.hostname)) return;

  if (same) {
    // Network first, revalidating the browser's HTTP cache so a new deploy is never hidden.
    e.respondWith(caches.open(CACHE).then(async cache => {
      try {
        const res = await fetch(req, { cache: 'no-cache' });
        if (res.ok) cache.put(req, res.clone());
        return res;
      } catch {
        return (await cache.match(req, { ignoreSearch: true })) || (await cache.match('index.html')) || Response.error();
      }
    }));
    return;
  }
  e.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(req);
    const fresh = fetch(req).then(res => {
      if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
      return res;
    }).catch(() => cached);
    if (cached) { e.waitUntil(fresh); return cached; }
    return fresh;
  }));
});
