 
import { dalisKur } from './dalis.js?v=115173675145253';
import { kaymaKur } from './kayma.js?v=115173675145253';
import { sarilKur, kucakKur } from './sarilma.js?v=115173675145253';
import { uzanKur } from './uzan.js?v=115173675145253';
export const SIRA = (id) => (id === 'hakem' ? 22 : (id[0] === 'e' ? 0 : 11) + +id.slice(1) - 1);
 
export const DALIS = (A) => { const k = A.kisi3(A.kaleci.id, A.kaleci.hamle); return { yer: [k.X, k.Z], yaw: k.yaw, hamle: A.kaleci.hamle, sure: A.kaleci.uzanma - A.kaleci.hamle, ucus: .24, yana: (A.kaleci.yana ?? 1.95) * A.kaleci.yerelX, y: A.kaleci.y ?? .62, kalk: A.kaleci.uzanma + (A.olaylar.some((o) => o.tur === 'gol') ? .62 : .40), dik: !A.olaylar.some((o) => o.tur === 'gol'), goz: (t) => A.top3(Math.max(A.sure[0], Math.min(A.sure[1], t - .08))).p, son: A.sure[1] }; };
const iz3 = (A, id) => (t) => { const p = A.yer(id, t); return [p.y - 34, 105 - p.x]; };
 
export const ozelKur = (A, J = {}) => { if (A.J) J = A.J; const O = {}; if (A.kaleci) O[A.kaleci.id] = dalisKur(DALIS(A)); const gl = A.olaylar.find((o) => o.tur === 'gol'), gol = gl ? gl.t : Infinity;
  for (const k of J.kayan || []) { const h = A.hiz(k.id, k.bas + .1); O[k.id] = kaymaKur({ iz: iz3(A, k.id), bas: k.bas, taraf: k.taraf, otur: k.otur, yon: Math.PI - Math.atan2(h.vy, h.vx), goz: (t) => (t < gol + .5 ? A.top3(Math.max(A.sure[0], Math.min(A.sure[1], t))).p : [0, .6, .4]) }); }
  for (const k of J.yatan || []) O[k.id] = uzanKur({ iz: (t) => { const p = A.kisi3(k.id, t); return [p.X, p.Z, p.yaw]; }, bas: k.bas });
  if (gl && J.sarilan) { const q = J.sarilan; O[q.id] = sarilKur({ hedef: (t) => { const p = A.kisi3(q.kime, t); return [p.X, p.Z, p.yaw]; }, bas: gol + q.bas, bitis: gol + q.bitis, kol: q.kol }); } const hd = (id) => (t) => { const p = A.kisi3(id, t); return [p.X, p.Z, p.yaw]; }; for (const q of J.kucak || []) O[q.id] = q.tur === 'iki' ? kucakKur({ hedef: hd(q.kime), bas: q.bas, bitis: q.bitis, tohum: +q.id.slice(1) }) : sarilKur({ hedef: hd(q.kime), bas: q.bas, bitis: q.bitis, kol: q.kol, vur: true }); return O; };
 
export const KADRO = (L) => L;
