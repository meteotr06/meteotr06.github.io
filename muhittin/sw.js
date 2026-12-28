// Yalnız kendi dosyalarını saklar. Ağ varsa yenisi, yoksa saklanan açılır.
const KASA = 'muhittin-telefon-13', L = ['./', 'index.html', 'telefon.css', 'ek.css', 'uyg.js', 'kulak.js', 'beyin.js', 'gunluk.js', 'bilgi.js', 'tur3.js', 'tur4.js', 'tur5.js', 'tur6.js', 'kart.js', 'ayar.js', 'simge.svg', 'simge-180.png', 'simge-512.png', 'uygulama.json'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(KASA).then((c) => c.addAll(L.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil((indexedDB.deleteDatabase('muhittin-kilit'), caches.keys()).then((K) => Promise.all(K.filter((k) => /^muhittin-(telefon|kilit)-/.test(k) && k !== KASA).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL(self.registration.scope).pathname)) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => { if (r.ok) { const k = r.clone(); caches.open(KASA).then((c) => c.put(e.request, k)); } return r; }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || caches.match('./')));
});
