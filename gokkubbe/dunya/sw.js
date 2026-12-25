/* SERVIS ISCISI: oyunu telefonda saklar, internetsiz de acar. Yalniz guvenli adreste (https) kurulur; ev agi adresinde ve Claude sayfasinda hic calismaz.
   Kurallar: (1) acilista hep saklanan TAM surum gelir, eski ve yeni dosya karismaz; (2) yeni surum yalniz oyuncu "Guncelle" deyince iner; (3) butun dosyalar inmeden gecilmez, yarim kalirsa eski surum yerinde durur;
   (4) degismeyen dosya yeniden inmez, eski kutudan kopyalanir; (5) ayar ve ilerleme burada tutulmaz, dokunulmaz. */
const ON = "gokkubbe-", DURUM = "gokkubbe-durum", EK = ["lisans.html", "GPL-2.0.txt"], ETKIN = new URL("etkin", self.registration.scope).href;
const etkin = async () => { const r = await (await caches.open(DURUM)).match(ETKIN); return r ? r.json() : null; };
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
/* inen dosyanin icerigi adresindeki ozetle ayni mi? Sunucu yayin aninda yeni adla eski dosyayi verebilir; oyle bir dosya saklanirsa surum sonsuza kadar karisik kalirdi */
const dogru = async (u, r) => { if (!r.ok) throw new Error(u + " " + r.status); const b = await r.arrayBuffer(), h = [...new Uint8Array(await crypto.subtle.digest("SHA-1", b))].slice(0, 4).map((x) => x.toString(16).padStart(2, "0")).join(""); if (h !== u.split("?d=")[1]) throw new Error(u + " icerigi eski"); return new Response(b, { headers: { "content-type": r.headers.get("content-type") || "application/octet-stream" } }); };
async function kur({ s, surum, dosyalar, sayfa }, kapi) {
  const ad = ON + s, eski = await etkin(), kes = new AbortController(), al1 = (u, o) => fetch(u, { ...o, signal: kes.signal }); kapi.onmessage = () => kes.abort();   /* sayfa beklemekten vazgecti: isci de birakir */ try {
    const K = await caches.open(ad), L = dosyalar.slice(), N = L.length; let n = 0;
    const al = async () => { for (let u; (u = L.shift());) { if (!(await K.match(u))) { let r = eski && eski.s !== s ? await (await caches.open(ON + eski.s)).match(u) : null; if (!r) try { r = await dogru(u, await al1(u)); } catch (h) { if (kes.signal.aborted) throw h; r = await dogru(u, await al1(u, { cache: "reload" })); } await K.put(u, r.clone()); } kapi.postMessage({ n: ++n, N }); } };
    await Promise.all([al(), al(), al(), al()]);
    const r = await al1(sayfa, { cache: "reload" }), t = await r.clone().text(); if (!r.ok || !t.includes('SURUM = "' + s + '"')) throw new Error("sayfa baska surum"); await K.put(new URL("sayfa", self.registration.scope).href, r);
    for (const a of EK) try { const x = await al1(new URL(a, self.registration.scope).href, { cache: "reload" }); if (x.ok) await K.put(new URL(a, self.registration.scope).href, x); } catch (h) { if (kes.signal.aborted) throw h; }
    await (await caches.open(DURUM)).put(ETKIN, new Response(JSON.stringify(surum), { headers: { "content-type": "application/json" } }));
    for (const k of await caches.keys()) if (k.startsWith(ON) && k !== DURUM && k !== ad) await caches.delete(k);
    kapi.postMessage({ hazir: true });
  } catch (e) { kes.abort(); if (!eski || eski.s !== s) await caches.delete(ad); kapi.postMessage({ hata: String(e).slice(0, 120) }); }
}
self.addEventListener("message", (e) => { if (e.data && e.data.tur === "kur" && e.ports[0]) e.waitUntil(kur(e.data, e.ports[0])); });
self.addEventListener("fetch", (e) => {
  const q = e.request, u = new URL(q.url); if (q.method !== "GET" || u.origin !== location.origin) return;
  if (EK.some((a) => u.href.split(/[?#]/)[0] === new URL(a, self.registration.scope).href)) { e.respondWith((async () => { try { const y = await fetch(q); if (y.ok) return y; } catch (h) {} const a = await etkin(), r = a && await (await caches.open(ON + a.s)).match(new URL(EK.find((x) => u.pathname.endsWith(x)), self.registration.scope).href); return r || Response.error(); })()); return; }
  if (q.mode === "navigate") { if (u.href.startsWith(self.registration.scope) && /\/(index\.html)?$/.test(u.pathname)) e.respondWith((async () => { const a = await etkin(), r = a && await (await caches.open(ON + a.s)).match(new URL("sayfa", self.registration.scope).href); return r || fetch(q); })()); return; }
  if (u.pathname.endsWith("/surum.json")) { e.respondWith((async () => { const a = await etkin(), yerel = () => new Response(JSON.stringify(a), { headers: { "content-type": "application/json" } }); if (u.search === "?yerel" && a) return yerel(); try { return await fetch(q); } catch (h) { if (u.search === "?yerel" || !a) throw h; return Response.error(); } })()); return; }
  if (u.search.startsWith("?d=")) e.respondWith((async () => { const a = await etkin(), K = a && await caches.open(ON + a.s), r = K && await K.match(q.url); if (r) return r; const y = await fetch(q); if (K && y.ok && Object.values(a.d).includes(u.search.slice(3))) e.waitUntil(dogru(q.url, y.clone()).then((r) => K.put(q.url, r)).catch(() => {})); return y; })());   /* sonradan istenen dosya (bu surumunse) indigi anda saklanir */
});
