

import { insanYeni, insanAdim, insanPoz } from './hareket.js?v=49434346209524';
import { kosanKur as elKur, kosanPoz as elPoz } from './kosu.js?v=49434346209524';
import { KOL8 } from './jest.js?v=49434346209524';
import { yerel, kis } from './iskelet.js?v=49434346209524';
const EK = 1 / 120, SAG = [14, 15, 16, 17], K0 = elKur(0, 0, 0, 0), kesir = (v) => v - Math.floor(v);
 
export const kosanKur = (x, z, yon, faz = 0) => insanYeni(x, z, yon, { faz, sa: faz * 11, tempo: .97 + .06 * kesir(faz * 5.3), kol: .88 + .26 * kesir(faz * 7.7) });
export function kosanAdim(K, dt, hx, hz, a = 6.5, yon = null) { const o = { ivme: a, yon, donus: 7 }, kr = K.karsH; for (let k = dt; k > 1e-6; k -= EK) { K.karsH = kr; insanAdim(K, Math.min(k, EK), hx, hz, o); } return K; }
 
export const kopya = (K) => ({ ...K, f: { sol: { ...K.f.sol, k: K.f.sol.k && { ...K.f.sol.k }, of: [...(K.f.sol.of || [0, 0])] }, sag: { ...K.f.sag, k: K.f.sag.k && { ...K.f.sag.k }, of: [...(K.f.sag.of || [0, 0])] } }, adim: K.adim && { ...K.adim, a: { ...K.adim.a }, b: { ...K.adim.b } }, vur: null, gz: K.gz && [...K.gz] });
 
export function tasi(K, dx, dz) { K.x += dx; K.z += dz; for (const y of ['sol', 'sag']) if (K.f[y].k) { K.f[y].k.x += dx; K.f[y].k.z += dz; } if (K.adim) for (const p of [K.adim.a, K.adim.b]) { p.x += dx; p.z += dz; } if (K.gz) { K.gz[0] += dx; K.gz[2] += dz; } return K; }
const SABIT = {}, hazir = (ad, o) => SABIT[ad] || (SABIT[ad] = yerel(elPoz(K0, o)));
 
export function kosanPoz(K, o = {}) {
  const b = o.bak, c = Math.cos(K.yon), s = Math.sin(K.yon), q = { egil: o.egil || 0, comel: o.comel || 0 }; if (b) { q.bak = [K.x + c * b[0] + s * b[2], b[1], K.z - s * b[0] + c * b[2]]; q.bakW = 1; }
  if (o.ust) q.ust = o.ust; else if (o.basta > .002) q.ust = { q: hazir('basta', { basta: 1 }), w: kis(o.basta, 0, 1), L: KOL8 }; else if (o.yum > .002) q.ust = { q: yerel(elPoz(K0, { yum: 1, pom: o.pom || 0 })), w: kis(o.yum, 0, 1), L: SAG }; else if (o.goster > .002) q.ust = { q: yerel(elPoz(K0, { goster: 1, sal: o.sal || 0 })), w: kis(o.goster, 0, 1), L: SAG }; else if (o.kol > .002) q.ust = { q: yerel(elPoz(K0, { kol: 1, sal: o.sal || 0 })), w: kis(o.kol, 0, 1), L: KOL8 };
  return insanPoz(K, q);
}
