

import { dkHarita } from './soyunma-dk.js?v=163160239982226';
import { sozDurumu } from './soz.js?v=163160239982226';
const ENCOK = 12, OYUNCU = 80, YEDEK = 4;
const benT = (lig) => (lig.takimlar || []).find((t) => t && t.id === 'ben'), sz = (lig) => lig.sezon || null;
const defter = (lig) => { const D = (lig.hatira7 ||= { an: {}, k: {} }); D.an ||= {}; D.k ||= {}; return D; };
 
export function aniYaz(lig, id, kod, ek) {
  if (!lig || !id) return false; const D = defter(lig), k = (D.k[id] ||= { L: [] }), e = { s: sz(lig), h: Number(ek?.h ?? lig.oynananHafta) || 0, kod, ...ek };
  if (k.L.some((x) => x.s === e.s && x.h === e.h && x.kod === kod)) return false; k.L.push(e); if (k.L.length > ENCOK) k.L.splice(0, k.L.length - ENCOK); return true;
}
 
export function hatiraIsle(lig, kurallar) {
  const t = benT(lig); if (!t) return 0; const D = defter(lig), s = String(sz(lig)), kadro = new Map(t.kadro.filter((o) => o && !o.altyapi).map((o) => [o.id, o])); let n = 0;
  const M = (lig.sonuclar || []).filter((m) => m && (m.ev === 'ben' || m.dep === 'ben')).sort((a, b) => a.hafta - b.hafta), son = Number(D.an[s]) || 0;
  for (const m of M) {
    if (!(m.hafta > son)) continue; const tr = m.ev === 'ben' ? 'ev' : 'dep', a = tr === 'ev' ? m.evGol : m.depGol, y = tr === 'ev' ? m.depGol : m.evGol, r = (lig.takimlar.find((x) => x.id === (tr === 'ev' ? m.dep : m.ev)) || {}).ad || '', G = (m.olaylar || []).filter((o) => o.tur === 'gol' && o.takim === 'ben' && o.oyuncuId && o.cins !== 'kendi'), say = {};
    for (const g of G) say[g.oyuncuId] = (say[g.oyuncuId] || 0) + 1;
    for (const [id, c] of Object.entries(say)) if (c >= 3 && kadro.has(id)) n += aniYaz(lig, id, 'uclu', { h: m.hafta, r, c });
    if (a > y && a - y === 1) { const hep = (m.olaylar || []).filter((o) => o.tur === 'gol' && o.takim === 'ben'), g = hep.length === a ? hep[y] : null; if (g && G.includes(g) && kadro.has(g.oyuncuId)) n += aniYaz(lig, g.oyuncuId, 'gol', { h: m.hafta, r, dk: g.dakika }); }    
    for (const o of m.olaylar || []) if (o.tur === 'kirmizi' && o.takim === 'ben' && kadro.has(o.oyuncuId)) n += aniYaz(lig, o.oyuncuId, 'kirmizi', { h: m.hafta, r });
  }
   
  for (const o of kadro.values()) {
    if (o.mevki === 'KL') continue; const bas = o.katildigiSezon && o.katildigiSezon !== lig.sezon ? 0 : Number(o.katildigiHafta) || 0; let c = 0, ilk = 0;
    for (let i = M.length - 1; i >= 0; i--) { const m = M[i]; if (m.hafta < bas) break; const tr = m.ev === 'ben' ? 'ev' : 'dep', e = m[tr + 'EksikId']; if (Array.isArray(e) && e.includes(o.id)) continue; if (dkHarita(m, tr)[o.id] > 0) break; c++; ilk = m.hafta; }
    if (c >= YEDEK) { const L = (D.k[o.id] ||= { L: [] }).L, v = L.find((x) => x.kod === 'yedek' && x.s === sz(lig) && x.h === ilk); if (v) v.n = c; else n += aniYaz(lig, o.id, 'yedek', { h: ilk, n: c }); }
    const z = o.soz && sozDurumu(lig, 'ben', o, kurallar); if (z && z.durum !== 'suruyor' && !D.k[o.id]?.L.some((x) => x.kod === 'soz' && x.rol === o.soz.hafta && x.s === sz(lig))) n += aniYaz(lig, o.id, 'soz', { h: Number(o.soz.hafta) || 0, rol: o.soz.hafta, iyi: z.durum === 'tutuldu' });
  }
  if (M.length) D.an[s] = Math.max(son, M[M.length - 1].hafta); for (const k of Object.keys(D.an)) if (k !== s) delete D.an[k];
  const hepsi = Object.keys(D.k); if (hepsi.length > OYUNCU) for (const id of hepsi.filter((i) => !kadro.has(i)).slice(0, hepsi.length - OYUNCU)) delete D.k[id];
  return n;
}
export const anilar = (lig, id) => (lig && lig.hatira7 && lig.hatira7.k && lig.hatira7.k[id] ? lig.hatira7.k[id].L.slice() : []);
const once = (lig, e) => { const a = parseInt(lig.sezon, 10), b = parseInt(e.s, 10); return a === b ? `${e.h}. haftada` : a - b === 1 ? `geçen sezon ${e.h}. haftada` : `${e.s} sezonunda`; }, bas = (t) => t.charAt(0).toLocaleUpperCase('tr') + t.slice(1);
 
export function aniMetni(lig, e) {
  const z = once(lig, e); return bas({ soz: () => (e.iyi ? `${z} verdiğin sözü tuttun` : `${z} verdiğin sözü tutmadın`), gol: () => `${z} ${e.r} maçında galibiyet golünü attı`, uclu: () => `${z} ${e.r} maçında ${e.c} gol attı`, kirmizi: () => `${z} ${e.r} maçında kırmızı kart gördü`,
    yedek: () => `${z} başlayan ${e.n} maç boyunca hiç süre almadı`, kaptan: () => `${z} kaptanlığı ona verdin`, kaptanAlindi: () => `${z} kaptanlığı ondan aldın` }[e.kod]?.() || '');
}
 
export function konusmaAnisi(lig, id, kod) {
  const L = anilar(lig, id).reverse(), bul = (f) => L.find(f), soz = bul((x) => x.kod === 'soz'), kpt = bul((x) => x.kod === 'kaptan' || x.kod === 'kaptanAlindi'), z = (e) => once(lig, e);
  if (soz && !soz.iyi) return ` ${bas(z(soz))} verdiğin sözün tutulmadığını unutmadı.`; if (kpt && kpt.kod === 'kaptanAlindi') return ` ${bas(z(kpt))} kaptanlığın ondan alındığını unutmadı.`;
  const g = bul((x) => x.kod === 'gol' || x.kod === 'uclu'), y = kod === 'huzurSure' ? null : bul((x) => x.kod === 'yedek' && x.s === sz(lig));
  if (y) return ` Bu sezon ${y.n} maç üst üste süre almadığını hatırlatıyor.`; if (g) return g.kod === 'gol' ? ` ${bas(z(g))} ${g.r} maçında galibiyet golünü attığını hatırlatıyor.` : ` ${bas(z(g))} ${g.r} maçında ${g.c} gol attığını hatırlatıyor.`;
  if (soz) return ` ${bas(z(soz))} verdiğin sözü tuttuğunu hatırlıyor.`; if (kpt) return ` Kaptanlığı ona senin verdiğini hatırlıyor.`; return '';
}
 
export function guven(lig, id) { const s = anilar(lig, id).filter((x) => x.kod === 'soz').pop(); return !s ? { k: 1, not: '' } : s.iyi ? { k: 1.25, not: 'önceki sözünü tuttuğun için sana güveniyor' } : { k: .6, not: 'önceki sözünü tutmadığın için daha az inandı' }; }
