

import { klipAl, klipSure, KLIP } from './govde.js?v=210180800431376';
import { qx, qe, qv, top3, cik, boy, kis, enAlt, DUR, UST, BACAK, capraz, ikiKemik, karis, kat, bir, qara, qt } from './iskelet.js?v=210180800431376';
import { pozKaris } from './kayma.js?v=210180800431376';
const T3 = (u) => { u = kis(u, 0, 1); return u * u * (3 - 2 * u); }, KEMIK = DUR.map((d, i) => (UST[i] < 0 ? [0, 0, 0] : cik(d, DUR[UST[i]])));
 
const SIRT = .118;
function yereYat(c, w) {
  if (w <= 0) return c; const G0 = c.G, P0 = c.P, e = cik(P0[0], P0[3]), n = Math.hypot(e[0], e[2]) || 1, L = boy(e), ek = bir(capraz([e[0] / n, 0, e[2] / n], [0, 1, 0])), aci = Math.asin(kis(e[1] / L, -1, 1)); w *= 1 - T3((Math.abs(aci) - .12) / .34);   if (w <= 0) return c; const R = qe(ek, -aci * w), ind = (P0[3][1] - SIRT) * w, G = G0.map((q) => qx(R, q)), P = [];
  P[3] = [P0[3][0], P0[3][1] - ind, P0[3][2]]; const k0 = qv(R, e); P[0] = top3(P[3], k0); const kur = () => { for (let i = 1; i < 22; i++) P[i] = top3(P[UST[i]], qv(G[UST[i]], KEMIK[i])); }; kur();
   
  let eg = -.25; const bas = (a) => { const b = qx(G[3], qe([1, 0, 0], a * .45)), h = qx(G[3], qe([1, 0, 0], a)); return [b, h, top3(top3(P[4], qv(b, KEMIK[5])), qv(h, [0, .11, .02]))[1]]; }; while (eg < .7 && bas(eg)[2] < .112) eg += .02; const [b, h] = bas(eg); G[4] = qara(G[4], b, w); G[5] = qara(G[5], h, w); kur();
   
  const kaldir = (i, j, en) => { const v = cik(P[j], P[i]), l = boy(v), y = kis(en * w - P[i][1], -l * .98, l * .98); if (v[1] >= y) return; const h = Math.hypot(v[0], v[2]) || 1e-6, m = Math.sqrt(l * l - y * y) / h, z = [v[0] * m, y, v[2] * m], ks = capraz(v, z), n = boy(ks); if (n < 1e-9) return; const q = qe(kat(ks, 1 / n), Math.acos(kis((v[0] * z[0] + v[1] * z[1] + v[2] * z[2]) / (l * l), -1, 1))), alt = [i]; for (let t = i + 1; t < 22; t++) if (alt.includes(UST[t])) alt.push(t); for (const t of alt) G[t] = qx(q, G[t]); kur(); };
  for (const [a, b, en] of [[7, 8, .050], [8, 9, .045], [15, 16, .050], [16, 17, .045], [10, 11, .075], [11, 12, .075], [12, 13, .04], [18, 19, .075], [19, 20, .075], [20, 21, .04]]) kaldir(a, b, en);
  return { G, P };
}
export function uzanKur({ iz, bas, giris = .45 }) {
  const [X, Z, yaw] = iz(bas), Q = qe([0, 1, 0], yaw), son = klipSure('uzan') - .02;
   
  let KL = null; const kilitle = (c, k0) => { KL = {}; for (const y of ['sol', 'sag']) { const { k } = BACAK[y]; KL[y] = { p: cik(c.P[k], k0.P[k]), q: qx(c.G[k], qt(k0.G[k])), l: qx(qt(c.G[k]), c.G[k + 1]), l0: qx(qt(k0.G[k]), k0.G[k + 1]) }; } };
  const ayakTut = (c, ham, u) => { const w = 1 - T3((u - 1.5) / 1.5); if (!KL || w <= 0) return c; for (const y of ['sol', 'sag']) { const b = BACAK[y], K = KL[y], { i, j, k } = b, qa = qx(qara([0, 0, 0, 1], K.q, w), ham.G[k]), H = top3(ham.P[k], kat(K.p, w)); const uc = H[1] + qv(qa, KEMIK[k + 1])[1]; if (uc < .002) H[1] += .002 - uc;   const kut = bir(cik(c.P[j], kat(top3(c.P[i], c.P[k]), .5))), d = ikiKemik(b, c.P[i], H, kut); c.G[i] = d.G1; c.G[j] = d.G2; c.P[j] = d.E; c.P[k] = d.U; const pl = qara(qx(qt(ham.G[k]), ham.G[k + 1]), K.l, w); c.G[k] = qa; c.G[k + 1] = qx(qa, pl); c.P[k + 1] = top3(d.U, qv(qa, KEMIK[k + 1])); } return c; };
  return { bas, al(t, once = null) {
    if (t < bas) return null; const u = Math.min(t - bas, son), c = KLIP.uzan, k = klipAl('uzan', u), f = u * c.fps, i = Math.min(Math.floor(f), c.P - 1), z = f - i, y = [0, 1].map((e) => c.yol[i][e] + (c.yol[i + 1][e] - c.yol[i][e]) * z), o = qv(Q, [y[0], 0, y[1]]);
    const G = [qx(Q, k.q[0])], P = [[X + o[0], k.kok[1], Z + o[2]]]; for (let e = 1; e < 22; e++) { G[e] = qx(G[UST[e]], k.q[e]); P[e] = top3(P[UST[e]], qv(G[UST[e]], KEMIK[e])); }
    const al = enAlt({ P, G }); if (al < 0) for (const p of P) p[1] -= al; const ham = { G, P }; if (once && u < .1 && !KL) kilitle(once, ham); const cx = once && u < giris ? pozKaris(once, ham, T3(u / giris)) : { G: G.slice(), P: P.map((p) => p.slice()) }; return yereYat(ayakTut(cx, ham, u), T3((u - 2.3) / 1.1));
  } };
}
