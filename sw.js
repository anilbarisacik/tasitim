/* Taşıtım service worker — çevrimdışı kabuk */
const CACHE = 'tasitim-21.0.0';
const SHELL = ["index.html", "araclar.html", "arac-sat.html", "degerleme.html", "acik-artirma.html", "select.html", "akilli-oneriler.html", "arac-gecmisi.html", "finansman.html", "sigorta.html", "ekspertiz.html", "cuzdan.html", "servis.html", "yedek-parca.html", "yol-yardim.html", "yikama.html", "garaj.html", "kiralama.html", "abonelik.html", "sarj.html", "otopark.html", "yakit.html", "pro.html", "filo.html", "topluluk.html", "haberler.html", "arac-bmw.html", "arac-mercedes.html", "arac-togg.html", "arac-passat.html", "arac-toyota.html", "arac-rr-sport.html", "arac-tesla.html", "arac-egea.html", "arac-clio.html", "arac.html", "karsilastir.html", "hesap.html", "hakkimizda.html", "iletisim.html", "sss.html", "yasal.html", "photo-credits.html", "404.html", "manifest.webmanifest", "assets/css/site.css?v=21.0.0", "assets/js/data.js?v=21.0.0", "assets/js/cutouts.js?v=21.0.0", "assets/js/api.js?v=21.0.0", "assets/js/core.js?v=21.0.0", "assets/js/pages-main.js?v=21.0.0", "assets/js/pages-svc1.js?v=21.0.0", "assets/js/pages-svc2.js?v=21.0.0", "assets/img/icon-64.png", "assets/img/wordmark.png", "assets/img/wordmark-light.png", "assets/img/icon-192.png", "assets/img/icon-512.png"];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin === location.origin) {
    e.respondWith(caches.match(e.request, { ignoreSearch: u.pathname.endsWith('.html') }).then(r => r || fetch(e.request).then(res => { const c = res.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return res; }).catch(() => caches.match('404.html'))));
  } else if (/(upload|thumb)\.wikimedia\.org|tile\.openstreetmap\.org|cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com/.test(u.host)) {
    e.respondWith(caches.open(CACHE + '-ext').then(c => c.match(e.request).then(r => r || fetch(e.request).then(res => { if (res.ok || res.type === 'opaque') c.put(e.request, res.clone()); return res; }))));
  }
});
