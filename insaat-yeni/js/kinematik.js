import { MAKINE as M } from '../veri/makine.js';
import { RAD, sinir, sar } from './hesap.js';
export const SINIR = { t1: M.bomAci.map(a => a * RAD), ic: M.kolAci.map(a => a * RAD), d: M.kovaAci.map(a => a * RAD) };
const hiz = (s, t) => (s[1] - s[0]) / (t - M.strokKayip);
export const HIZ = {
  t1: [hiz(SINIR.t1, M.sure.bomIn), hiz(SINIR.t1, M.sure.bomKalk)],
  ic: [hiz(SINIR.ic, M.sure.kolIc), hiz(SINIR.ic, M.sure.kolDis)],
  d: [hiz(SINIR.d, M.sure.kovaKivir), hiz(SINIR.d, M.sure.kovaBosalt)],
  donus: M.donus * 2 * Math.PI / 60,
};
export const MAFSAL = ['t1', 'ic', 'd'];
export function ileri(q, A = M.ayak) {
  const t2 = q.t1 + Math.PI + q.ic, t3 = t2 + q.d;
  const C = [A[0] + M.bom * Math.cos(q.t1), A[1] + M.bom * Math.sin(q.t1)];
  const B = [C[0] + M.kol * Math.cos(t2), C[1] + M.kol * Math.sin(t2)];
  return { A, C, B, T: [B[0] + M.kova * Math.cos(t3), B[1] + M.kova * Math.sin(t3)], t2, t3: sar(t3) };
}
export function ters(B, t3, A = M.ayak) {
  const dx = B[0] - A[0], dy = B[1] - A[1], a = M.bom, b = M.kol;
  let d = Math.hypot(dx, dy), tam = true;
  const uz = i => Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(i)), d0 = uz(SINIR.ic[0]), d1 = uz(SINIR.ic[1]);
  if (d < d0 || d > d1) { tam = false; d = sinir(d, d0, d1); }
  const ic = Math.acos(sinir((a * a + b * b - d * d) / (2 * a * b), -1, 1));
  const al = Math.acos(sinir((a * a + d * d - b * b) / (2 * a * d), -1, 1));
  let t1 = Math.atan2(dy, dx) + al;
  if (t1 < SINIR.t1[0] || t1 > SINIR.t1[1]) { tam = false; t1 = sinir(t1, ...SINIR.t1); }
  let e = sar(t3 - (t1 + Math.PI + ic));
  if (e < SINIR.d[0] || e > SINIR.d[1]) { tam = false; const u = Math.abs(sar(e - SINIR.d[0])), v = Math.abs(sar(e - SINIR.d[1])); e = u < v ? SINIR.d[0] : SINIR.d[1]; }
  return { t1, ic, d: e, tam };
}
export const KESIT = [[0.02, 0.30], [-0.16, 0.12], [-0.17, -0.12], [0.02, -0.42], [0.36, -0.70], [0.78, -0.76], [1.12, -0.52], [1.36, -0.16], [1.5, 0.0]];
export function kesitNokta(B, t3, p) { const c = Math.cos(t3), s = Math.sin(t3); return [B[0] + p[0] * c + p[1] * s, B[1] + p[0] * s - p[1] * c]; }
export function kovaAlt(B, t3) { let y = 1e9; for (const p of KESIT) y = Math.min(y, kesitNokta(B, t3, p)[1]); return y; }
export const PIM = {
  bomAlt: [0.72, 1.28],
  bomUst: [2.55, 0.42],
  kolArka: [2.75, 1.02],
  kolUc: [-0.72, 0.10],
  kovaArka: [0.28, 0.42],
  manivela: [2.48, 0.03],
  rg: 0.62, rc: 0.56,
  kovaKulak: [0.02, -0.44],
};
const yerel = (O, t, p, yon = 1) => [O[0] + p[0] * Math.cos(t) - yon * p[1] * Math.sin(t), O[1] + p[0] * Math.sin(t) + yon * p[1] * Math.cos(t)];
export function silindirler(q, A = M.ayak) {
  const f = ileri(q, A), P = PIM, bomAlt = [A[0] - M.ayak[0] + P.bomAlt[0], A[1] - M.ayak[1] + P.bomAlt[1]];
  const bomUst = yerel(A, q.t1, P.bomUst), kolArka = yerel(A, q.t1, P.kolArka);
  const kolUc = yerel(f.C, f.t2, P.kolUc), kovaArka = yerel(f.C, f.t2, P.kovaArka), G = yerel(f.C, f.t2, P.manivela);
  const D = kesitNokta(f.B, f.t3, P.kovaKulak);
  const dx = D[0] - G[0], dy = D[1] - G[1], d = Math.hypot(dx, dy), a = (P.rg * P.rg - P.rc * P.rc + d * d) / (2 * d), h2 = P.rg * P.rg - a * a, h = Math.sqrt(Math.max(0, h2));
  const e = [G[0] + a * dx / d, G[1] + a * dy / d], K1 = [e[0] - h * dy / d, e[1] + h * dx / d], K2 = [e[0] + h * dy / d, e[1] - h * dx / d];
  const nn = [-Math.sin(f.t2), Math.cos(f.t2)], u = k => (k[0] - G[0]) * nn[0] + (k[1] - G[1]) * nn[1];
  const K = u(K1) > u(K2) ? K1 : K2;
  return { ...f, bomAlt, bomUst, kolArka, kolUc, kovaArka, G, D, K, mumkun: h2 >= 0 && d < P.rg + P.rc,
    boy: { bom: Math.hypot(bomUst[0] - bomAlt[0], bomUst[1] - bomAlt[1]), kol: Math.hypot(kolUc[0] - kolArka[0], kolUc[1] - kolArka[1]), kova: Math.hypot(K[0] - kovaArka[0], K[1] - kovaArka[1]) } };
}
