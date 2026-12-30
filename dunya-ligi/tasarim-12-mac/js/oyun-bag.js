

import { kadroYap, kitYap, sirtAdi } from './kadro-bag.js?v=138053098920806'; import { bedenBag } from './beden-bag.js?v=138053098920806'; import { seremoniKur } from './seremoni.js?v=138053098920806'; import { cesitle, KAFALAR } from './oyuncu-cesit.js?v=138053098920806';
import { dkYazi } from './dakika.js?v=138053098920806';
import { golleri } from './akis12.js?v=138053098920806';
import { devreOku, sonSayi } from './devre.js?v=138053098920806';
 
function dizi(L) { const x = L.filter((o) => o && o.capa).map((o) => o.capa[0]).sort((a, b) => a - b).slice(1); if (!x.length) return ''; const g = [[x[0]]]; for (let i = 1; i < x.length; i++) (x[i] - x[i - 1] > 6 ? (g.push([x[i]]), 0) : g.at(-1).push(x[i])); return g.map((q) => q.length).join('-'); }
const DIZI_AD = { '4-1-2-2-1': '4-3-3', '4-1-2-3': '4-3-3' };
const macSn = (e) => (e.yari === 2 ? 2700 : 0) + e.sn;
 
const golOlayi = (m, i) => { const e = m.olaylar[i]; if (e.tur === 'gol') return e; const g = golleri(m).find((q) => q.i >= i && q.e.yari === e.yari && q.e.sn - e.sn < 12); return g ? g.e : e; };
export function macKur({ m, akis, adlar, kisa = adlar, no = {}, kitler, yuz = {}, boy = {}, foto = () => null, dizilisAd = [], bosOlur = false }) {
  const KI = Object.fromEntries(m.oyuncular.map((o) => [o.id, o])), TK = [m.ev, m.dep], ilk = akis.parca.find((p) => p.J); if (!ilk && !bosOlur) throw new Error('gösterilecek parça yok');  
  const { kit, eksik } = kitYap(...kitler, { ad: kisa }), KAD = [], NO = {}, dolu = [new Set(), new Set()], ES = { ev: 0, dep: 1 };
   
  const bos = (t, n) => { while (dolu[t].has(n)) n++; dolu[t].add(n); return n; }; for (const o of m.oyuncular) { const t = TK.indexOf(o.takim), n = +no[o.id]; if (n > 0 && n < 100 && !dolu[t].has(n)) { NO[o.id] = n; dolu[t].add(n); } }
  for (const kl of [1, 0]) for (const o of m.oyuncular) if (NO[o.id] == null && (o.mevki === 'KL') === !!kl) NO[o.id] = bos(TK.indexOf(o.takim), kl ? 1 : o.basladi ? 2 : 12);
  for (const p of akis.parca) if (p.J) for (const k of kadroYap(p.J, KI, { no: NO, yuz })) if (!KAD.some((x) => (k.oid ? x.oid === k.oid : x.takim === 'hakem'))) KAD.push(k.oid ? bedenBag({ ...k, no: NO[k.oid] }, boy[k.oid]) : k);
  { const h = KAD.findIndex((k) => k.takim === 'hakem'); if (h >= 0) KAD.push(KAD.splice(h, 1)[0]); }
  const dizilis = ['ev', 'dep'].map((t, i) => { const kt = kit[t], on = m.oyuncular.filter((o) => o.takim === TK[i] && o.basladi), yd = m.oyuncular.filter((o) => o.takim === TK[i] && !o.basladi), d = dizi(on); return { ad: kisa[i], renk: kt.govde, yazi: kt.yazi, dizilis: dizilisAd[i] || DIZI_AD[d] || d, on: on.map((o) => ({ no: NO[o.id], ad: sirtAdi(o.ad), kaleci: o.mevki === 'KL', capa: o.capa })), yedek: yd.map((o) => ({ no: NO[o.id], ad: sirtAdi(o.ad) })) }; });
  const parca = akis.parca.map((p) => {
    p = { ...p }; const e = p.i != null ? m.olaylar[p.i] : null; if (e) p.olaySn = macSn(p.gol ? golOlayi(m, p.i) : e);
    if (p.J) { const J = p.J = { ...p.J, takimlar: { e: { ...p.J.takimlar?.e, ad: adlar[0] }, r: { ...p.J.takimlar?.r, ad: adlar[1] } }, bag: { ...p.J.bag } }; if (p.gol) { const kd = e.sonuc === 'kendiKalesine' && e.kendiId, id_ = kd || e.id, o = KI[id_], f = o && foto(o.id);   Object.assign(J.bag, { ad: o ? o.ad : kd ? '' : e.ad, no: NO[id_] ?? null, dk: dkYazi(e), kendi: !!kd }); if (f) J.bag.foto = f; } }
    if (p.tur === 'haber') { const t = TK.indexOf(e.takim); p.haber = { baslik: e.sonuc === 'kendiKalesine' || e.kendiKalesine ? 'Kendi kalesine' : e.vucut === 'kafa' ? 'Gol, kafa vuruşu' : 'Gol', ad: e.ad, no: NO[e.id] ?? null, foto: (KI[e.id] && foto(KI[e.id].id)) || null, renk: dizilis[t].renk, alt: `${kisa[t]} · ${dkYazi(e)}. dakika` }; }
    return p;
  });
  const D = devreOku(m.olaylar, KI, { yari: 1 }), o = D.one, t = o ? TK.indexOf(o.takim) : 0, gl = [[], []]; for (const g of golleri(m)) { const e = g.e, x = TK.indexOf(e.takim); gl[x].push(`${e.ad}${e.kendiKalesine ? ' (kendi kalesine)' : ''} ${dkYazi(e)}’${e.cins === 'penalti' ? ' (penaltı)' : ''}`); }
  const f = o && foto(o.id);
   
  { const j = parca.findIndex((p) => p.J), n = parca.findIndex((p) => p.tur === 'on'), ilk = new Set(m.oyuncular.filter((o) => o.basladi).map((o) => o.id)); if (n >= 0 && j >= 0 && parca[j].J.kisiler.filter((k) => ilk.has(k.oid)).length === 22) { const sr = Object.fromEntries(m.oyuncular.map((o) => [o.id, o.capa ? -2 : o.mevki === 'KL' ? -1 : NO[o.id] ?? 50]));  
    try { const C = cesitle(KAD, Object.keys(KAFALAR)), KF = Object.fromEntries(KAD.map((k, i) => [k.oid, C[i].kafaTur])); for (const t of TK) { const Q = m.oyuncular.filter((o) => o.takim === t && ilk.has(o.id)).map((o) => o.id).sort((a, b) => sr[a] - sr[b] || NO[a] - NO[b]), Y = []; while (Q.length) { let i = Y.length < 2 ? 0 : Q.findIndex((q) => KF[q] !== KF[Y[Y.length - 1]]); if (i < 0) i = 0; Y.push(Q.splice(i, 1)[0]); } const es = () => Y.reduce((n, q, i) => n + (i && KF[q] === KF[Y[i - 1]] ? 1 : 0), 0); let n = es(); for (let i = Y.length - 1; n && i > 1; i--) for (let j = i - 1; n && j > 1; j--) { [Y[i], Y[j]] = [Y[j], Y[i]]; const y = es(); if (y < n) n = y; else [Y[i], Y[j]] = [Y[j], Y[i]]; }   Y.forEach((q, i) => { sr[q] = i; }); } } catch (h) { console.warn('seremoni sırası:', h); }
    parca.splice(n, 0, { ...parca[n], tur: 'seremoni', J: seremoniKur(parca[j].J, sr) }); } }
  return { takimlar: { e: { ad: adlar[0] }, r: { ad: adlar[1] } }, kadro: KAD, kit, dizilis, devre: o ? { ...(f ? { foto: f } : {}), ad: KI[o.id].ad, no: NO[o.id] ?? null, renk: dizilis[t].renk, yazi: dizilis[t].yazi, one: o, adlar: kisa } : null, sonuc: { adlar: kisa, golcular: gl, sayi: sonSayi(devreOku(m.olaylar, KI, { yari: 99 }).takim, TK) }, parca, eksikDesen: eksik };
}
 
export function kalanParca(parca, yari, sn, devreVar = false) { const s = (yari === 2 ? 2700 : 0) + sn; return parca.filter((p) => p.tur === 'son' || (p.tur === 'devre' ? yari === 1 || devreVar : p.tur !== 'on' && (p.yari > yari || (p.yari === yari && p.olaySn >= s - 1e-6)))).map((p) => (p.yari === yari && p.saat0 < s && p.tur !== 'devre' && p.tur !== 'son' ? { ...p, saat0: s, saat1: Math.max(s, p.saat1) } : p)); }
