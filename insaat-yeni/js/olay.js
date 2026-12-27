import { OLAY, SIRA, SONRA } from '../veri/olay.js';
import { TOPRAK } from '../veri/makine.js';
import { zar, sinir, yumusak } from './hesap.js';
export const ILK = 17;
export const olaylar = tohum => { const n = Math.max(0, (tohum ?? ILK) - ILK); return n < SIRA.length ? SIRA[n] : SONRA[(n - SIRA.length) % SONRA.length]; };
export const yarin = tohum => olaylar(tohum + 1).map(a => OLAY[a].ad).join(' ve ');
export function olayKur(o, L = olaylar(o.tohum)) {
  if (L.includes('camur')) o.islat?.(OLAY.camur);
  if (L.includes('eski') && o.zemin) { const E = OLAY.eski, r = zar(o.tohum * 31 + 5); o.eski = { x: r.arasi(...E.x), y: -E.derin - E.cap / 2, r: E.cap / 2, var: true, ikaz: E.ikaz, yakin: false, degdi: false, t: 0 }; }
  return L;
}
export function kurekSaati(e) { const O = OLAY.eski, n = e.degdi ? O.delik : O.kurek, is = n * O.tek; return { gir: O.gir, is, n, son: O.gir + is, T: O.gir + is + O.cik }; }
export function acilan(e) { const S = kurekSaati(e), h = sinir((e.t - S.gir) / OLAY.eski.tek * 2, 0, S.n * 2), k = Math.floor(h); return Math.min(1, (k + yumusak(.4, .75, h - k)) / (S.n * 2 - 1)); }
export function kurekle(o, u) {
  const E = o.eski, Z = o.zemin, C = o.is.cukur, kot = (E.y - E.r - .06) * u; let b = 0;
  for (let z = C.z0 + Z.c / 2; z < C.z1; z += Z.c) for (let x = E.x - .38; x <= E.x + .38; x += Z.c) { const k = Z.i(x, z); if (k < 0 || !Z.kes(k, kot)) continue; b += Z.sonB; const V = Z.sonB * TOPRAK.kabarma + Z.sonG, y = x < E.x ? -1 : 1; Z.birak(E.x + y * OLAY.eski.yigin[0], OLAY.eski.yigin[1], V, .4); }
  o.kazilan += b;
}
