// Yalnız kendi dosyalarını saklar. Ağ varsa yenisi, yoksa saklanan açılır.
const KASA = 'muhittin-telefon-39', L = ['./', 'index.html', 'telefon.css', 'ek.css', 'uyg.js', 'kulak.js', 'beyin.js', 'cevap.js', 'gunluk.js', 'bilgi.js', 'tur3.js', 'tur4.js', 'tur5.js', 'tur6.js', 'tur7.js', 'tur8.js', 'tur9.js', 'tur10.js', 'tur11.js', 'tur12.js', 'tur13.js', 'baglam.js', 'baglam2.js', 'baglam3.js', 'baglam4.js', 'dagarcik.js', 'dagarcik-veri.js', 'harf.js', 'kart.js', 'ayar.js', 'tarama.js', 'sohbet.js', 'simge.svg', 'simge-180.png', 'simge-512.png', 'uygulama.json'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(KASA).then((c) => c.addAll(L.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil((indexedDB.deleteDatabase('muhittin-kilit'), caches.keys()).then((K) => Promise.all(K.filter((k) => /^muhittin-(telefon|kilit)-/.test(k) && k !== KASA).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
/* ZAYIF INTERNET (28.12.2026). Internet kopuk degil ama cevap gelmiyorsa
   sayfa SURESIZ bekliyordu: kurulu uygulama bos ekranda kaliyordu.
   Simdi 2,5 saniyede gelmezse eldeki kopya acilir; ag cevabi gelince
   onbellek arkada yine tazelenir. Elde kopya yoksa beklemeye devam. */
const BEKLEME_MS = 2500;
function gecikirse(olay, ag, yedek) {
  olay.waitUntil(ag.then(() => {}, () => {}));
  return new Promise((ver, hata) => {
    const z = setTimeout(() => yedek().then((y) => { if (y) ver(y); }, () => {}), BEKLEME_MS);
    ag.then((y) => { clearTimeout(z); ver(y); }, (h) => { clearTimeout(z); hata(h); });
  });
}

self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL(self.registration.scope).pathname)) return;
  const elde = () => caches.match(e.request, { ignoreSearch: true }).then((y) => y || (e.request.mode === 'navigate' ? caches.match('./') : undefined));
  e.respondWith(gecikirse(e, fetch(e.request, { cache: 'no-cache' }).then((r) => { if (r.ok) { const k = r.clone(); caches.open(KASA).then((c) => c.put(e.request, k)); } return r; }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || caches.match('./')), elde));
});
