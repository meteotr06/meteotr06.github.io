import { MAKINE as M, HIDROLIK as H, AGIRLIK as A } from '../veri/makine.js';
import { SINIR, HIZ, MAFSAL } from './kinematik.js';
const alan = d => Math.PI * d * d / 4, Q = H.pompa, LDK = 6e4;
const hac = m => { const [n, ic, mil, s] = H.silindir[m]; return [n * alan(ic) * s, n * (alan(ic) - alan(mil)) * s]; }, sure = (m, y) => (SINIR[m][1] - SINIR[m][0]) / Math.abs(HIZ[m][y]);
export const ISTEK = { t1: [Math.min(Q, hac('t1')[1] / sure('t1', 0) * LDK), Math.min(2 * Q, hac('t1')[0] / sure('t1', 1) * LDK)], ic: [Math.min(2 * Q, hac('ic')[0] / sure('ic', 0) * LDK), Math.min(2 * Q, hac('ic')[1] / sure('ic', 1) * LDK)], d: [Math.min(Q, hac('d')[0] / sure('d', 0) * LDK), Math.min(Q, hac('d')[1] / sure('d', 1) * LDK)],
  donus: 2 * Math.PI * A.tork / (H.basinc.donus * 1e6) * M.donus * 1000,
  yuru: A.cer / (H.basinc.yuru * 1e6) / 2 * LDK };
export const GERI = (H.silindir.ic[2] / H.silindir.ic[1]) ** 2;
export function pompaPay(p) { const T = H.guc; if (p <= T[0][0]) return 1; for (let i = 1; i < T.length; i++) if (p <= T[i][0]) return (T[i - 1][1] + (T[i][1] - T[i - 1][1]) * (p - T[i - 1][0]) / (T[i][0] - T[i - 1][0])) / T[0][1]; return T.at(-1)[1] / T[0][1]; }
export const bomBasinc = moment => Math.max(H.yuruBosta, moment * (SINIR.t1[1] - SINIR.t1[0]) / hac('t1')[0] / 1e6);
const s = { t1: 1, ic: 1, d: 1, donus: 1, yuru: 1, guc: 0, debi: 0, istek: 0, basinc: 0 };
export function paylas({ ist, wa, hizlanir, moment, kazi, yer, palet, devir = 1 }) {
  const o = (m, y) => Math.min(1, Math.abs(ist[m] / HIZ[m][y])), kalk = ist.t1 > 0, don = Math.abs(wa) / HIZ.donus, pk = kazi * H.basinc.ekipman;
  let pd = 0, D = 0; const say = (q, p) => { D += q; pd += q * p; return q; };
  const bom = kalk ? say(o('t1', 1) * ISTEK.t1[1], bomBasinc(moment)) : yer ? say(o('t1', 0) * ISTEK.t1[0], Math.max(H.yuruBosta, pk)) : 0;
  const iceri = ist.ic < 0, kol = say(o('ic', iceri ? 0 : 1) * ISTEK.ic[iceri ? 0 : 1] * (iceri && !yer && (kalk || don > .02) ? GERI : 1), Math.max(H.yuruBosta, pk)), kova = say(o('d', ist.d > 0 ? 1 : 0) * ISTEK.d[ist.d > 0 ? 1 : 0], Math.max(H.yuruBosta, pk)), dn = say(don * ISTEK.donus, H.basinc.donus * (hizlanir ? 1 : H.seyir));
  const ps = Math.abs(palet[0]) * ISTEK.yuru, pg = Math.abs(palet[1]) * ISTEK.yuru, py = H.basinc.yuru * .3; say(ps + pg, py); const p = D > 0 ? pd / D : 0, K = Q * pompaPay(p) * devir;
  let P1 = K, P2 = K, t1 = 1, ic = 1, d = 1, dd = 1, yu = 1; const alet = bom + kol + kova + dn;
  if (ps + pg > 0 && alet > 0) { yu = Math.min(1, K / (ps + pg)); P1 = 0; } else if (ps + pg > 0) yu = Math.min(1, K / Math.max(ps, pg));
  const F1 = kova + (kalk ? 0 : bom), F2 = dn, S = kol + (kalk ? bom : 0), T = F1 + F2 + S; let L1 = 1, L2 = 1, LS = 1;
  if (T > 0) { if (!P1) L1 = L2 = LS = Math.min(1, P2 / T); else { const L = Math.min(1, (P1 + P2) / T); L1 = L2 = LS = L; if (L * F1 > P1) { L1 = P1 / F1; L2 = LS = Math.min(1, P2 / Math.max(1e-9, F2 + S)); } else if (L * F2 > P2) { L2 = P2 / F2; L1 = LS = Math.min(1, P1 / Math.max(1e-9, F1 + S)); } } }
  t1 = kalk ? LS : yer ? L1 : 1; ic = LS; d = L1; dd = L2; const akan = L1 * F1 + L2 * F2 + LS * S + yu * (ps + pg);
  s.t1 = t1; s.ic = ic; s.d = d; s.donus = dd; s.yuru = yu; s.istek = D; s.debi = akan; s.basinc = p; const tavan = 2 * Q * 13.9;   s.guc = Math.min(1, akan * p / tavan); return s;
}
export { MAFSAL };
