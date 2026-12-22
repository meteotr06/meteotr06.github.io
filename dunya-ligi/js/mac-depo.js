/* MAC DEPOSU (25 Kas 2026, SIM-ACIK-LISTESI oneri A). Motor-2 macinin kaydi uc katman:
   - kisaOzet: her mac (oyuncu basina 7 sayi) -> lig kaydina. ~1,3 KB
   - tamOzet : kullanicinin maci (oyuncu basina 34 sayi + konum, takim, baski, kazanma) -> lig kaydina. ~5-6 KB
   - gunluk  : kullanicinin macinin butun olaylari -> IndexedDB, gzip (~12 KB). localStorage'a ASLA (her tikta yazilir).
   Hareket izi KAYDEDILMEZ (530 KB/mac): olaylardan yeniden uretilir. Ad kayda yazilmaz, kimlikten okunur.
   Motor kodu degisince eski mac BASKA oynanir diye tohumdan yeniden oynatma YAPILMAZ; yazilan kayit okunur. */

export const ALAN = ['dk', 'gol', 'asist', 'sut', 'isabet', 'xg', 'xa', 'anahtarPas', 'pas', 'isabetliPas', 'ileriPas', 'uzunPas', 'orta', 'isabetliOrta', 'calim', 'basariliCalim', 'dokunus',
  'kapma', 'kesme', 'uzaklastirma', 'blok', 'hava', 'havaKazan', 'topKaybi', 'faul', 'faulUgradi', 'ofsayt', 'sari', 'kirmizi', 'kurtaris', 'yenilen', 'kendiKalesine', 'penaltiGol', 'penaltiKacan'];
const TAKIM_EK = ['topla', 'korner', 'tac', 'autVurusu', 'serbest', 'hucum', 'degisiklik'];
const YUZ = { xg: 1, xa: 1 };
const yuzle = (a, v) => (YUZ[a] ? Math.round((Number(v) || 0) * 100) : Number(v) || 0), ac1 = (a, v) => (YUZ[a] ? v / 100 : v);

export function kisaOzet(m) {
  return { v: 2, k: 1, u: m.uzatma.slice(), s: [m.takim.ev.sut, m.takim.dep.sut, Math.round(m.takim.ev.xg * 100), Math.round(m.takim.dep.xg * 100)], a: m.macinAdami,
    o: m.oyuncular.map(o => [o.id, o.takim === m.ev ? 0 : 1, o.ist.dk, o.puan == null ? -1 : Math.round(o.puan * 10), o.ist.gol, o.ist.asist, o.ist.sut]) };
}
export function tamOzet(m) {
  const tk = t => ALAN.map(a => yuzle(a, t[a])).concat(TAKIM_EK.map(a => t[a]));
  return { v: 2, pl: m.plan || undefined, u: m.uzatma.slice(), a: m.macinAdami, od: m.oyundaDk, t: [tk(m.takim.ev), tk(m.takim.dep)], b: m.baski.slice(), w: m.kazanma.map(x => [x[0], x[2]]),
    o: m.oyuncular.map(o => [o.id, o.takim === m.ev ? 0 : 1, o.basladi ? 1 : 0, o.girdi == null ? -1 : o.girdi, o.cikti == null ? -1 : o.cikti, o.puan == null ? -1 : Math.round(o.puan * 10), o.yuva || '', o.konum ? Math.round(o.konum[0]) : -1, o.konum ? Math.round(o.konum[1]) : -1].concat(ALAN.map(a => yuzle(a, o.ist[a])))) };
}
/** Kayittan oku: {tam, uzatma, oyuncular:[{id, taraf, puan, ist}], takim?, baski?, kazanma?}. Motor-2 kaydi degilse null. */
export function ozetAc(p) {
  if (!p || p.v !== 2) return null;
  if (p.k) return { tam: false, uzatma: p.u, macinAdami: p.a, sut: p.s.slice(0, 2), xg: [p.s[2] / 100, p.s[3] / 100], oyuncular: p.o.map(x => ({ id: x[0], taraf: x[1] ? 'dep' : 'ev', puan: x[3] < 0 ? null : x[3] / 10, ist: { dk: x[2], gol: x[4], asist: x[5], sut: x[6] } })) };
  const tk = t => Object.assign(Object.fromEntries(ALAN.map((a, i) => [a, ac1(a, t[i])]).filter(x => x[0] !== 'dk')), Object.fromEntries(TAKIM_EK.map((a, i) => [a, t[ALAN.length + i]])));
  return { tam: true, plan: p.pl || null, uzatma: p.u, macinAdami: p.a, oyundaDk: p.od, takim: { ev: tk(p.t[0]), dep: tk(p.t[1]) }, baski: p.b, kazanma: p.w.map(x => [x[0], 100 - x[0] - x[1], x[1]]),
    oyuncular: p.o.map(x => ({ id: x[0], taraf: x[1] ? 'dep' : 'ev', basladi: !!x[2], girdi: x[3] < 0 ? null : x[3], cikti: x[4] < 0 ? null : x[4], puan: x[5] < 0 ? null : x[5] / 10, yuva: x[6], konum: x[7] < 0 ? null : [x[7], x[8]], ist: Object.fromEntries(ALAN.map((a, i) => [a, ac1(a, x[9 + i])])) })) };
}

/* ── gunluk (olaylar) ── */
const OA = ['yari', 'sn', 'ek', 'tur', 'takim', 'id', 'digerId', 'x', 'y', 'x2', 'y2', 'iyi', 'xg', 'sonuc', 'cins', 'vucut', 'asistId', 'skor', 'kendiKalesine', 'kendiId', 'ikinciSari', 'girenId', 'cikanId', 'neden', 'bolge', 'gun', 'temas', 'devam', 'dakika'];
export function gunlukMetni(m) {
  const soz = [], ix = new Map(), kod = v => { if (typeof v !== 'string') return v; let i = ix.get(v); if (i === undefined) { i = soz.length; soz.push(v); ix.set(v, i); } return 's' + i; };
  return JSON.stringify({ v: 2, ev: m.ev, dep: m.dep, u: m.uzatma, r: [m.evGol, m.depGol], l: m.lamda, o: m.olaylar.map(e => { const r = OA.map(a => (e[a] === undefined ? null : kod(e[a]))); while (r.length && r[r.length - 1] === null) r.pop(); return r; }), s: soz, c: m.oyuncular.map(o => [o.id, o.mevki, o.yuva, o.capa, o.takim === m.ev ? 0 : 1, o.basladi ? 1 : 0]) });
}
export function gunlukCoz(metin) {
  const j = JSON.parse(metin), al = v => (typeof v === 'string' && v[0] === 's' ? j.s[Number(v.slice(1))] : v);
  return { ev: j.ev, dep: j.dep, evGol: j.r && j.r[0], depGol: j.r && j.r[1], uzatma: j.u, lamda: j.l, olaylar: j.o.map(r => { const e = {}; OA.forEach((a, i) => { if (r[i] !== null && r[i] !== undefined) e[a] = al(r[i]); }); return e; }), oyuncular: j.c.map(x => ({ id: x[0], mevki: x[1], yuva: x[2], capa: x[3], takim: x[4] ? j.dep : j.ev, basladi: !!x[5] })) };
}
const gzip = async metin => new Uint8Array(await new Response(new Blob([metin]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
const gunzip = async b => new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
export const gunlukSikistir = m => gzip(gunlukMetni(m)), gunlukAc = async b => gunlukCoz(await gunzip(b));
const DB = 'dunyaligi-mac', DEPO = 'gunluk';
const ac = () => new Promise((ok, hata) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(DEPO); r.onsuccess = () => ok(r.result); r.onerror = () => hata(r.error); });
const is = async (kip, f) => { const db = await ac(); try { return await new Promise((ok, hata) => { const t = db.transaction(DEPO, kip), r = f(t.objectStore(DEPO)); t.oncomplete = () => ok(r && r.result); t.onerror = () => hata(t.error); t.onabort = () => hata(t.error); }); } finally { db.close(); } };
/* DENETIM 6: 'sezon|hafta|ev|dep' ligler arasinda cakisiyordu (her ligde 'ben', r0..). Ligin kalici kimligi anahtara girer, okuyan skoru lig kaydiyla
   karsilastirir; tutmuyorsa null (yanlis mac gosterilmez). Kimlik yalniz ILK GUNLUK YAZILIRKEN uretilir (motor ve sinama etkilenmez). */
export const ligKimligi = lig => lig.gunlukKimligi || (lig.gunlukKimligi = 'L' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
export const macAnahtari = (lig, s) => [ligKimligi(lig), lig.sezon || '', s.hafta, s.ev, s.dep].join('|');
export const gunlukTutuyor = (g, s) => !!(g && s && g.ev === s.ev && g.dep === s.dep && g.evGol === s.evGol && g.depGol === s.depGol);
export const gunlukYaz = async (anahtar, m) => { const b = await gunlukSikistir(m); await is('readwrite', s => s.put(b, anahtar)); return b.length; };
export const gunlukOku = async (anahtar, sonuc) => { const b = await is('readonly', s => s.get(anahtar)); if (!b) return null; const g = await gunlukAc(b); return gunlukTutuyor(g, sonuc) ? g : null; };
export const gunlukLigSil = async lig => { if (!lig || !lig.gunlukKimligi) return 0; const l = (await gunlukAnahtarlari()).filter(a => String(a).startsWith(lig.gunlukKimligi + '|')); for (const a of l) await gunlukSil(a); return l.length; };
export const gunlukSil = anahtar => is('readwrite', s => s.delete(anahtar));
export const gunlukAnahtarlari = () => is('readonly', s => s.getAllKeys());
