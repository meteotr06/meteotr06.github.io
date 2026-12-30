

const DAMGA = 'bf2887f2c510';  
const ONEK = 'dunyaligi9-', KOVA = ONEK + DAMGA, VD = String(parseInt(DAMGA, 16)), YARIM = './__yarim', SAYFA = './__sayfa/', TAMAM = './__isci2', ETKIN = './__etkin';
const ONDEN = ["../fonts/big-shoulders-latin-ext.woff2", "../fonts/big-shoulders-latin.woff2", "../fonts/plus-jakarta-sans-latin-ext.woff2", "../fonts/plus-jakarta-sans-latin.woff2", "../js/altyapi.js", "../js/anlatim.js", "../js/antrenman.js", "../js/arama.js", "../js/arma-katmanli60-lod.mjs", "../js/arma-katmanli60-original.mjs", "../js/arma-motif-lod.mjs", "../js/armakoleksiyon.js", "../js/artirma.js", "../js/basarimlar.js", "../js/basin.js", "../js/beklenti.js", "../js/borc.js", "../js/ceza.js", "../js/deger-takvimi.js", "../js/dizilis.js", "../js/duygu.js", "../js/ekonomi.js", "../js/emeklilik.js", "../js/fikstur.js", "../js/gecis.js", "../js/gelen-teklif.js", "../js/gelenkutusu.js", "../js/gelisim.js", "../js/genc-sablon.js", "../js/genc-uretimi.js", "../js/guvenli-veri.js", "../js/haber-kapisi.js", "../js/haber-masasi.js", "../js/hafta-ozeti.js", "../js/haftaplan.js", "../js/hakem.js", "../js/hareket2.js", "../js/hastalik.js", "../js/hatira.js", "../js/hava-durumu.js", "../js/kabuk-ciz.js", "../js/kabuk.js", "../js/karar.js", "../js/kasa-dokumu.js", "../js/katilim.js", "../js/kayit-oku.js", "../js/keskinlik.js", "../js/kisilik.js", "../js/kondisyon.js", "../js/kulup-tarihi.js", "../js/kulup-ulke.js", "../js/kupa.js", "../js/kurallar.js", "../js/lig-duzeltme.js", "../js/lig.js", "../js/mac-depo.js", "../js/mac-neden.js", "../js/mac-oynayan.js", "../js/mac-plani.js", "../js/merkez.js", "../js/moral.js", "../js/motor2-kopru.js", "../js/motor2.js", "../js/oduller.js", "../js/olay-motoru.js", "../js/oyun-stili.js", "../js/oyuncu-egilim.js", "../js/oyuncu-tarzi.js", "../js/pazarlik.js", "../js/prim-olcum.js", "../js/prim.js", "../js/rakip-hoca.js", "../js/rakiplik.js", "../js/riza.js", "../js/roller.js", "../js/satilik.js", "../js/secim-seridi.js", "../js/sezon-zinciri.js", "../js/sezonprimi.js", "../js/simulasyon.js", "../js/soyunma-dk.js", "../js/soyunma-haritasi.js", "../js/soyunma.js", "../js/soz.js", "../js/sozlesme.js", "../js/sut-yolu.js", "../js/tavir.js", "../js/teknikdirektor.js", "../js/transfer-masasi.js", "../js/transfer.js", "../js/ulke.js", "../js/uyum.js", "../js/veri.js", "../js/waiver.js", "../js/yapay-transfer.js", "../js/yukselis.js", "../simge/apple-180.png", "../simge/favicon.png", "../simge/maskeli-192.png", "../simge/maskeli-512.png", "../simge/simge-192.png", "../simge/simge-256.png", "../simge/simge-384.png", "../simge/simge-512.png", "../tasarim-6/veri.json", "../veri/havuz-yama.json", "../veri/oyuncular.json", "./akis.js", "./antrenman.js", "./app.js", "./arma-motif.js", "./armaci.js", "./c.html", "./c/acilis.css", "./c/acilis.js", "./c/akis-c.js", "./c/ayarlar.css", "./c/ayarlar.js", "./c/baglanti.js", "./c/basin.css", "./c/basin.js", "./c/c.css", "./c/c.js", "./c/canli.css", "./c/canli.js", "./c/dil.js", "./c/dunya-akis.js", "./c/dunya-c.js", "./c/dunya-kulup.json", "./c/fonts/OFL.txt", "./c/fonts/big-shoulders-latin-ext.woff2", "./c/fonts/big-shoulders-latin.woff2", "./c/fonts/plus-jakarta-sans-latin-ext.woff2", "./c/fonts/plus-jakarta-sans-latin.woff2", "./c/forma-c.js", "./c/gol-an.js", "./c/hareket.css", "./c/hareket.js", "./c/havuz-isci.js", "./c/ilk-gun.css", "./c/ilk-gun.js", "./c/iz-isci.js", "./c/kadro.js", "./c/kariyer-c.js", "./c/kayit-bekcisi.js", "./c/kulup-durum.json", "./c/kulup-ici.js", "./c/kulup-odasi.css", "./c/kulup-odasi.js", "./c/logo-paketi.js", "./c/logo-yukle.js", "./c/mac-c.js", "./c/mac-ekran.css", "./c/mac-giris.js", "./c/mac-sonu.css", "./c/mac-sonu.js", "./c/mac-yeni.js", "./c/oyun-yukle.js", "./c/oyuncu-kart.js", "./c/saha-ciz.js", "./c/saha-zemin.js", "./c/saha2b-c.js", "./c/ses-bagla.js", "./c/ses-uret.js", "./c/sezon-toreni.css", "./c/sezon-toreni.js", "./c/stad/acilis-tribun.webp", "./c/stad/acilis-tunel.webp", "./c/stad/basin-kamera.webp", "./c/stad/basin-masa.webp", "./c/stad/gece-dolu-genis-dik.webp", "./c/stad/gece-dolu-genis.webp", "./c/stad/gece-dolu-stat.webp", "./c/stad/gece-stadi-dortmund.webp", "./c/stad/saha-ustten.webp", "./c/stad/tribun-yayin.webp", "./c/tablo.css", "./c/takim-kur.css", "./c/takim-kur.js", "./c/takim-sayfa.js", "./c/tel-kural.js", "./c/transfer.js", "./c/uzun-liste.js", "./canli.js", "./cizim.js", "./disk-yedek.js", "./ekran.js", "./forma-2627.json", "./foto-s1/stad-gece-1-orta.webp", "./foto-s1/stad-gece-1.webp", "./foto-s1/stad-gece-2.webp", "./foto-s1/stad-ic-2-orta.webp", "./foto-s1/tribun-1.webp", "./foto-s1/tunel-2.webp", "./foto-s1/tunel-4.webp", "./gecis.js", "./gercek-s1/gece-stadi-dortmund.webp", "./gercek-s1/mekan/stadium-desktop.webp", "./gercek-s1/mekan/stadium-mobile.webp", "./gercek-s1/saha-yayin-nilton.json", "./gercek-s1/tribun-nilton.webp", "./gercek-s1/yayin-nilton.webp", "./gercek/forma/parca.webp", "./gercek/forma/taban.webp", "./gercek/gece-stadi.webp", "./gercek/kulup/dunya-kaliplar.json", "./gercek/kulup/kaliplar.json", "./gercek/kulup/tum-dunya.json", "./gercek/kulup/tum.json", "./gercek/kupa/kupa-24.webp", "./gercek/lig-duzeltme.json", "./gercek/mekan/locker-desktop.webp", "./gercek/mekan/locker-mobile.webp", "./gercek/mekan/museum-desktop.webp", "./gercek/mekan/museum-mobile.webp", "./gercek/mekan/office-desktop.webp", "./gercek/mekan/office-mobile.webp", "./gercek/mekan/press-desktop.webp", "./gercek/mekan/press-mobile.webp", "./gercek/mekan/salon-desktop.webp", "./gercek/mekan/salon-mobile.webp", "./gercek/mekan/stadium-desktop.webp", "./gercek/mekan/stadium-mobile.webp", "./gercek/saha-dik.webp", "./gercek/saha.json", "./gercek/tribun.webp", "./gercek/yayin.webp", "./giris.js", "./golsahne.js", "./gorsel.js", "./harita.js", "./index.html", "./kadro.js", "./karar.js", "./kariyer-islem.js", "./kariyer-paket.js", "./kars.js", "./kayit-kapisi9.js", "./kumas/forma-parca.webp", "./kumas/forma-taban.webp", "./kumas/orgu.webp", "./lig.js", "./mac.js", "./macgiris.js", "./macsaati.js", "./macsahne.js", "./manifest.webmanifest", "./merkez.js", "./motor-asil.js", "./motor.js", "./mudahale.js", "./ortam.js", "./pazar.js", "./s1-kadro.css", "./s1-lig.css", "./s1-mac.css", "./s1-merkez.css", "./s1-ortak.css", "./s1-pazar.css", "./saha2b.js", "./salon.css", "./salon.js", "./ses.js", "./sinema.js", "./soylenti.js", "./soyunma.js", "./spiker.js", "./stat.js", "./stil.css", "./takim.js", "./taktik.js", "./toren.js", "./yayin.js"];
const LISTE = [...new Set(['./index.html', './manifest.webmanifest', ...ONDEN])], TAM = new Set(LISTE.map(u => new URL(u, location.href).pathname));
 
const oncekiler = async () => { const L = (await caches.keys()).filter(k => k.startsWith(ONEK)), i = L.indexOf(KOVA); return i < 0 ? L : L.slice(0, i); };
const indir = async (c, u) => { for (let i = 0; ; i++) try { const y = await fetch(new Request(u, { cache: 'no-cache' })); if (!y.ok) throw new Error(u + ' ' + y.status); await c.put(u, y); return; } catch (e) { if (i >= 2) throw e; await new Promise(r => setTimeout(r, 400 * (i + 1))); } };
async function kurulum() {
  const vardi = (await caches.keys()).includes(KOVA), c = await caches.open(KOVA), yarim = !vardi || !!(await c.match(YARIM));
  if (!yarim) return;                                     
  if (!vardi) await c.put(YARIM, new Response('1'));      
  const var_ = new Set((await c.keys()).map(r => new URL(r.url).pathname)), L = LISTE.filter(u => !var_.has(new URL(u, location.href).pathname));
  try { await Promise.all(Array.from({ length: 6 }, async () => { while (L.length) await indir(c, L.shift()); })); } catch (e) { L.length = 0; throw e; }
  const eksik = []; for (const u of LISTE) if (!(await c.match(u))) eksik.push(u); if (eksik.length) throw new Error('eksik: ' + eksik.length);
  await c.put(TAMAM, new Response('1')); await c.delete(YARIM);
   
  const onceki = await eskiKova(); if (onceki && !(await onceki.match(TAMAM))) await self.skipWaiting();
}
self.addEventListener('install', e => e.waitUntil(kurulum()));
self.addEventListener('message', e => {
  if (e.data?.gec) e.waitUntil(self.skipWaiting());
  if (e.data?.surumSor) e.ports[0]?.postMessage({ isci: 2, damga: DAMGA });    
});

 
const bizim = new Set();
const kendi = async no => { if (!no) return true; if (bizim.has(no)) return true; if (await (await caches.open(KOVA)).match(SAYFA + no)) { bizim.add(no); return true; } return false; };
const yaz = async no => { if (!no) return; bizim.add(no); await (await caches.open(KOVA)).put(SAYFA + no, new Response('1')); };


async function eskiKova() { for (const k of (await oncekiler()).reverse()) { const c = await caches.open(k); if (await c.match(YARIM) || !(await c.match('./index.html'))) continue; if (await c.match(ETKIN) || !(await c.match(TAMAM))) return c; } return null; }
 
async function temizle() {
  const acik = await self.clients.matchAll({ type: 'window', includeUncontrolled: true }), c = await caches.open(KOVA), no = new Set(acik.map(a => a.id)); let eski = 0;
  for (const a of acik) if (!(await kendi(a.id))) eski++;
  for (const r of await c.keys()) { const p = new URL(r.url).pathname, j = p.indexOf('/__ag/'), i = p.indexOf('/__sayfa/'); if (j >= 0 && !no.has(p.slice(j + 6))) await c.delete(r); if (i >= 0 && !no.has(p.slice(i + 9))) await c.delete(r); }
  if (!eski) await Promise.all((await oncekiler()).map(k => caches.delete(k)));
}
self.addEventListener('activate', e => e.waitUntil((async () => {
   
  if (!(await eskiKova())) for (const a of await self.clients.matchAll({ type: 'window', includeUncontrolled: true })) await yaz(a.id);
  await (await caches.open(KOVA)).put(ETKIN, new Response('1')); await temizle(); await self.clients.claim();
})()));

const bul = async (c, r) => (await c.match(r)) || (await c.match(r, { ignoreSearch: true }));
 
let sorulan = null; const ayniSurum = () => { const z = Date.now(); if (!sorulan || z - sorulan.z > 3000) sorulan = { z, s: sunucuSor() }; return sorulan.s; };
const sunucuSor = async () => { try { return (await (await fetch('./sw.js', { cache: 'no-store' })).text()).includes(`'${DAMGA}'`); } catch { return false; } };
 
const AG = './__ag/', AGBOZUK = './__agbozuk', AGSURE = 2500, agda = new Map(); let agYavas = 0;
const agSayfa = async no => { if (!no) return false; if (agda.has(no)) return true; if (await (await caches.open(KOVA)).match(AG + no)) { agda.set(no, 0); return true; } return false; };
async function yeniSayfa(e, u, eldeki) {
  if (u.hash || u.search || navigator.onLine === false || Date.now() - agYavas < 15000) return null;   const c = await caches.open(KOVA), z = await c.match(AGBOZUK); if (z && Date.now() - Number(await z.text()) < 3e5) return null;
  const ag = (async () => { const a = await fetch(u.href, { cache: 'no-cache' }); if (!a.ok || a.redirected || a.type !== 'basic') return null; const [x, y] = await Promise.all([a.clone().text(), eldeki.clone().text()]); return x !== y && /<html/i.test(x) ? a : null; })().catch(() => null);
  let z2 = 0; const a = await Promise.race([ag, new Promise(t => { z2 = setTimeout(() => { agYavas = Date.now(); t(null); }, AGSURE); })]); clearTimeout(z2); if (!a || !e.resultingClientId) return null;
  agda.set(e.resultingClientId, Date.now()); await c.put(AG + e.resultingClientId, new Response('1')); return a;
}
 
async function agDosya(e, r, u) {
  const v = u.searchParams.has('v'); try { const parca = r.headers.has('range'), iste = async i => { const a = await fetch(i); if (a.status >= 500) throw new Error(a.status); return a; };   return await iste(v || parca ? r : new Request(r, { cache: 'no-cache' })).catch(h => { if (parca) throw h; return iste(new Request(r, { cache: 'reload' })); }); } catch (h) {
    const L = (await caches.keys()).filter(k => k.startsWith(ONEK)); for (const k of L.slice(L.indexOf(KOVA) + 1).reverse()) { const c = await caches.open(k); if (await c.match(YARIM)) continue; const y = await bul(c, r); if (y) return y; }
     
    const t = agda.get(e.clientId); if (t && Date.now() - t < 20000) { agda.set(e.clientId, 0); await (await caches.open(KOVA)).put(AGBOZUK, new Response(String(Date.now()))); const w = await self.clients.get(e.clientId); if (w) w.navigate(w.url.split('#')[0]).catch(() => {}); } throw h; }
}
async function yanit(e, r, u) {
  const c = await caches.open(KOVA);
  if (r.mode === 'navigate') {
    let y = await bul(c, r); if (!y && u.pathname.endsWith('/')) y = await c.match('./index.html');
    if (y) { const a = await yeniSayfa(e, u, y); if (a) return a; e.waitUntil(yaz(e.resultingClientId).then(temizle)); return y; }
    try { return await fetch(r); } catch { return (await c.match('./index.html')) || Response.error(); }    
  }
  if (await agSayfa(e.clientId)) return agDosya(e, r, u);
  const v = u.searchParams.get('v'); let biz = await kendi(e.clientId);
  if (!biz && v === VD) { biz = true; e.waitUntil(yaz(e.clientId)); }    
  if (!biz) { const k = await eskiKova(), y = k && (await bul(k, r)); if (y) return y; }
  if (v && /^\d{9,}$/.test(v) && v !== VD) return fetch(r);    
  if (TAM.has(u.pathname)) { const y = await bul(c, r); if (y) return y;
    if (biz && !(await ayniSurum())) { await c.delete('./c.html'); await c.delete('./index.html'); return Response.error(); }    
    const a = await fetch(r); if (biz && a.ok && a.type === 'basic') e.waitUntil(c.put(u.pathname, a.clone())); return a; }
   
  const eldeki = await bul(c, r), ag = fetch(r).then(async a => { if (a.ok && a.type === 'basic') { const k = a.clone(); e.waitUntil(c.put(r, k).catch(() => {})); } return a; });
  if (!eldeki) return ag; e.waitUntil(ag.catch(() => {}));
  return Promise.race([ag.then(async a => { await a.clone().arrayBuffer(); return a; }).catch(() => eldeki),   new Promise(t => setTimeout(() => t(eldeki), 2500))]);
}
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== location.origin || u.pathname.endsWith('/sw.js')) return;
  e.respondWith(yanit(e, r, u).catch(() => Response.error()));
});
