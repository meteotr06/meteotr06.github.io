// Uygulama şifreli pakette durur (paket.enc). Anahtar yalnız bu cihazda; yoksa kilit sayfası açılır.
const SURUM = 'd294dd9afc65', KASA = 'muhittin-kilit-' + SURUM; let dosya = null;
const anahtar = () => new Promise((t) => { const q = indexedDB.open('muhittin-kilit', 1); q.onupgradeneeded = () => q.result.createObjectStore('k'); q.onerror = () => t(null); q.onsuccess = () => { const d = q.result, s = d.transaction('k').objectStore('k').get('a'); s.onsuccess = () => { d.close(); t(s.result || null); }; s.onerror = () => { d.close(); t(null); }; }; });
const paket = async () => { const c = await caches.open(KASA), v = await c.match('paket.enc'); if (v) return v; const r = await fetch('paket.enc?' + SURUM, { cache: 'reload' }); if (r.ok) await c.put('paket.enc', r.clone()); return r; };
async function coz() {
  const k = await anahtar(); if (!k) return null; const b = await (await paket()).arrayBuffer();
  const a = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, k, b.slice(12)), o = JSON.parse(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
  for (const n in o) o[n].b = Uint8Array.from(atob(o[n].b), (c) => c.charCodeAt(0)); return o;
}
const dosyalar = () => dosya ??= coz().catch(() => null).then((o) => { if (!o) dosya = null; return o; });
self.addEventListener('install', (e) => e.waitUntil(caches.open(KASA).then(async (c) => { for (const [ad, yol] of [['paket.enc', 'paket.enc?' + SURUM], ['kapi', './?' + SURUM]]) { const r = await fetch(yol, { cache: 'reload' }); if (!r.ok) throw Error(ad); await c.put(ad, r); } }).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((K) => Promise.all(K.filter((k) => /^muhittin-(telefon|kilit)-/.test(k) && k !== KASA).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', (e) => { if (e.data === 'kilit') dosya = null; });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url), kok = new URL(self.registration.scope); if (e.request.method !== 'GET' || u.origin !== kok.origin || !u.pathname.startsWith(kok.pathname)) return;
  const ad = u.pathname.slice(kok.pathname.length) || 'index.html'; if (ad === 'sw.js' || ad === 'paket.enc') return;
  e.respondWith((async () => {
    const o = await dosyalar(), d = o?.[ad]; if (d) return new Response(d.b, { headers: { 'Content-Type': d.t, 'Cache-Control': 'no-store' } });
    try { return await fetch(e.request); } catch { return (ad === 'index.html' && await (await caches.open(KASA)).match('kapi')) || Response.error(); }
  })());
});
