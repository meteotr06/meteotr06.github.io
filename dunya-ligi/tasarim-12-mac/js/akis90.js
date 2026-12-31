

import { SURE, golleri } from './akis12.js?v=27256664412702';
import { sahiplikler, kesim } from './sahiplik.js?v=27256664412702';
import { atakKur } from './yol.js?v=27256664412702';
import { bastanBul, bastanAc } from './bastan.js?v=27256664412702';
const TOP_PAY = 2.5, ILK_PAY = 2.5, SAAT_PAY = 8;    
const mac = (e) => (e.yari === 2 ? 2700 : 0) + e.sn;
const durum = (p, t) => { const y = p.ev ? 1 : -1, R = {}; for (const [o, id] of p.oid) { const a = p.A.yer(id, t), b = p.A.yer(id, t - .15); R[o] = [p.ev ? a.x : 105 - a.x, p.ev ? a.y : 68 - a.y, (a.x - b.x) / .15 * y, (a.y - b.y) / .15 * y]; } return R; };
const HIZ_PAY = 9.6;  
const sicra = (y) => y.J.kisiler.some((k) => { const [a, b] = k.yol || []; return k.oid && b && Math.hypot(b[1] - a[1], b[2] - a[2]) > HIZ_PAY * Math.max(.05, b[0] - a[0]); });
 
function insanHizi(J) {
  let A = atakKur(J); const [t0, t1] = J.sure, asan = (B) => J.kisiler.filter((k) => { for (let t = t0 + .05; t < t1; t += .1) if (B.hiz(k.id, t).v > 9.7) return true; return false; }).map((k) => k.id); let L = asan(A); if (!L.length || J.kutlama) return { J, A };
  const duz = (k, SN) => { const D = J.top.dokunuslar.filter((d) => d.kim === k.id).map((d) => d.t), Y = k.yol, S = [Y[0]]; if (D.length) { const sabit = [Y[0][0], ...D, Y[Y.length - 1][0]], K = Y.filter((p, i) => i === 0 || i === Y.length - 1 || D.some((t) => Math.abs(p[0] - t) < .06) || !sabit.some((t, n) => n && p[0] > sabit[n - 1] && p[0] < t && t - sabit[n - 1] < 1.6)); return { ...k, yol: K.length > 1 ? K : Y }; }
    for (let i = 1; i < Y.length; i++) { const a = S[S.length - 1], p = Y[i], dt = p[0] - a[0], d = Math.hypot(p[1] - a[1], p[2] - a[2]), u = d > SN * dt ? SN * dt / d : 1; S.push([p[0], a[1] + (p[1] - a[1]) * u, a[2] + (p[2] - a[2]) * u]); } return { ...k, yol: S }; };
  for (const SN of [8.2, 7, 5.8, 4.8]) { J = { ...J, kisiler: J.kisiler.map((k) => (L.includes(k.id) ? duz(k, SN) : k)) }; A = atakKur(J); L = asan(A); if (!L.length) break; } return { J, A };
}
export function akis90(m, { atak, pas }, { bas = null, enSn = Infinity } = {}) {
  const L = m.olaylar, G = golleri(m), skor = (i) => { const z = [0, 0]; for (const g of G) if (g.i <= i) z[g.e.takim === m.ev ? 0 : 1]++; return z; }, S0 = bas ? (bas.yari === 2 ? 2700 : 0) + bas.sn : 0;
  const golu = (i) => { const e = L[i], g = e.sonuc === 'gol' || e.sonuc === 'kendiKalesine' ? G.find((q) => q.i >= i && q.e.yari === e.yari && Math.abs(q.e.sn - e.sn) < 12) : null; return g ? g.i : -1; };
  const SH = sahiplikler(m).map((s) => ({ ...s, e: L[s.i], g: s.tur === 'sut' ? golu(s.i) : -1 })); for (const g of G) if (!SH.some((s) => s.g === g.i)) SH.push({ i: g.i, tur: 'gol', e: g.e, g: g.i });
  SH.sort((a, b) => a.i - b.i); const KAL = SH.filter((s) => !bas || (s.e.yari > bas.yari || (s.e.yari === bas.yari && mac(s.e) > S0 + .01)));
  const P = []; let t = 0, saat = S0, yari = bas ? bas.yari : 1, once = null, bitti = true, atlanan = 0; const koy = (o, uz) => { P.push({ ...o, bas: t, son: t + uz }); t += uz; return P[P.length - 1]; };
  const kur = (s, basla) => { const o = { tam: true, kayip: true, basla }, J0 = s.tur === 'sut' ? atak(s.i, o) : pas(s.i, o), bt = basla ? null : bastanBul(m, s.i, J0), J = (bt && bastanAc(J0, bt)) || J0; return { J, ...insanHizi(J), tk: s.e.takim, ev: s.e.takim === m.ev, oid: J.kisiler.filter((k) => k.oid).map((k) => [k.oid, k.id]) }; };
  const devre = () => { const y = L.findIndex((e) => e.yari === 2), z = skor(y < 0 ? L.length : y - 1); koy({ tur: 'devre', yari: 1, saat0: Math.max(2700, saat), saat1: 2700, skor0: z, skor1: z }, SURE.devre); yari = 2; saat = 2700; once = null; };
  if (!bas) koy({ tur: 'on', yari: 1, saat0: 0, saat1: 0, skor0: [0, 0], skor1: [0, 0] }, SURE.on);
  for (const s of KAL) {
    if (t >= enSn) { bitti = false; break; }
    if (s.e.yari === 2 && yari === 1) devre();
    const ortak = { yari, i: s.i, gol: s.g >= 0, boy: 0, cesit: null, ters: (s.e.takim === m.ev) !== (yari === 1), skor0: skor(s.i - 1), skor1: skor(s.g >= 0 ? s.g : s.i), sebep: '' };
    let y = null, bagli = false, k = null; try {
      if (s.tur === 'gol') throw new Error('şut kaydı yok');
      if (once) { const b0 = durum(once, once.J.sure[1]); y = kur(s, b0); k = kesim(once, y); const ilk = y.J.top.dokunuslar.find((v) => v.kim), o = ilk && ilk.t < .05 && y.oid.find((z) => z[1] === ilk.kim)?.[0]; let b = b0; if (k.t < once.J.sure[1] - .1) b = durum(once, k.t);
        const yer = o && y.J.oyuncular?.[ilk.kim], q = o && b[o] ? durum(y, y.J.sure[0] + .001)[o] : null; bagli = k.top < TOP_PAY && !(once.sut && k.t < once.J.bag.sutT + .5)   && !(q && Math.hypot(b[o][0] - q[0], b[o][1] - q[1]) > ILK_PAY); if (bagli) { const son1 = P[P.length - 1].saat1 - Math.max(0, once.J.sure[1] - k.t), ol = s.tur === 'sut' ? y.J.bag.sutT - y.J.sure[0] : y.J.sure[1] - y.J.sure[0]; if (mac(s.e) - ol - son1 > SAAT_PAY) bagli = false; }
        if (!bagli) y = kur(s); else if (b !== b0) y = kur(s, b);
        if (bagli && sicra(y)) { bagli = false; y = kur(s); } }
      else y = kur(s);
    } catch (h) { atlanan++; once = null; if (s.g >= 0) { koy({ ...ortak, tur: 'haber', J: null, saat0: Math.max(saat, mac(s.e)), saat1: Math.max(saat, mac(s.e)), sebep: String(h.message || h).slice(0, 60) }, SURE.haber); saat = Math.max(saat, mac(s.e)); } continue; }
    if (bagli && k.t < once.J.sure[1] - .02) { const p = P[P.length - 1], az = once.J.sure[1] - k.t; p.J = { ...p.J, sure: [p.J.sure[0], +k.t.toFixed(3)] }; p.son -= az; p.saat1 = Math.max(p.saat0, p.saat1 - az); t -= az; saat = p.saat1; }
    const uz = y.J.sure[1] - y.J.sure[0], olay = s.tur === 'sut' ? y.J.bag.sutT - y.J.sure[0] : uz, s0 = Math.max(saat, mac(s.e) - olay), s1 = s0 + uz + (s.g >= 0 ? SURE.paket[0] : 0);
    koy({ ...ortak, tur: s.tur === 'sut' ? 'atak' : 'oyun', J: y.J, bitisik: bagli, saat0: s0, saat1: s1 }, uz + (bagli ? 0 : SURE.gecis) + (s.g >= 0 ? SURE.paket[0] : 0)); saat = s1; once = s.tur === 'sut' && (s.g >= 0 || y.J.bag.cins === 'penalti' || y.J.bag.disari) ? null : Object.assign(y, { sut: s.tur === 'sut' });  
  }
  const z = skor(L.length); if (bitti) { if (yari === 1) devre(); koy({ tur: 'son', yari: 2, saat0: Math.max(saat, 5400), saat1: Math.max(saat, 5400), skor0: z, skor1: z }, SURE.son); }
  return { parca: P, toplam: t, son: z, bitti, atlanan, uc: bitti ? null : { yari, sn: saat - (yari === 2 ? 2700 : 0) } };
}
