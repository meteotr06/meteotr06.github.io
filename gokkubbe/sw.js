/* KOK ADRES ISCISI: yalniz bu klasorun giris sayfasini saklar ki paylasilan adres internetsizken de oyuna gecsin. Oyunun kendisini dunya/sw.js saklar; dunya/ altindaki hicbir istege dokunmaz. */
const KUTU = "kok-gokkubbe-1", SAYFA = new URL("index.html", self.registration.scope).href, KOKLER = [self.registration.scope, SAYFA].map((x) => new URL(x).pathname);
self.addEventListener("install", (e) => e.waitUntil(caches.open(KUTU).then((k) => k.add(new Request(SAYFA, { cache: "reload" }))).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((L) => Promise.all(L.filter((a) => a.startsWith("kok-gokkubbe-") && a !== KUTU).map((a) => caches.delete(a))))));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url); if (e.request.mode !== "navigate" || !KOKLER.includes(u.pathname)) return;
  /* once internet; 3 saniyede gelmezse ya da baglanti yoksa saklanan sayfa */
  e.respondWith((async () => { const sakli = (await caches.open(KUTU)).match(SAYFA), sure = new Promise((r) => setTimeout(r, 3000)); let y = null; try { y = await Promise.race([fetch(e.request), sure]); } catch (h) {} return y || (await sakli) || fetch(e.request); })());
});
