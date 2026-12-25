

import { kaleciKur, kaleciAdim, KH, tutulanTop, gerekenSure } from './uc/js/kaleci.js?v=49434346209524';
const kis = (v, a, b) => (v < a ? a : v > b ? b : v), EL = .40, G = 9.81;
 
const zamanPayi = (p) => (1.3 - Math.sqrt(Math.max(0, 1.69 - 1.2 * p))) / .6;
 
export function kalBasla(o) {
  const kur = o.sonuc === 'kurtaris', y = o.yol, S = { kur, korner: !!o.korner, t: 0, a: 0, el: null, c: null }, z = Math.max(.25, o.z), don = kis(Math.atan2(y.x0 - o.x, Math.max(.5, y.z0 - z)), -1.35, 1.35);
  S.k = kaleciKur({ x: o.x, z, yaw: don }, o.sonuc === 'gol' ? { gecikme: .22, cabuk: .62 } : {});
  if (kur) {
     
    const c = Math.cos(don), n = Math.sin(don), ic = (X, Z) => [c * (X - o.x) - n * (Z - z), n * (X - o.x) + c * (Z - z)], a = ic(y.x0, y.z0), b = ic(y.x1, y.z1), pay = kis((a[1] - EL) / Math.max(.01, a[1] - b[1]), .15, 1), u = zamanPayi(pay);
    S.T = u * y.T; S.X = a[0] + (b[0] - a[0]) * pay; S.Y = Math.max(.12, y.y(S.T));   S.k.oz.cabuk = kis(gerekenSure(S.X, S.Y) * 1.02 / Math.max(.2, S.T), S.k.oz.cabuk, 1.6); S.k.emirli = true; S.k.emir = { x: S.X, y: S.Y }; S.k.varis = S.T;
  }
  return S;
}
 
export function kalYurut(S, dt, top) {
  S.a = Math.min(S.a + dt, .12); const tp = { p: top.p.slice(), v: S.t < .9 || S.kur ? top.v : [0, 0, 0], w: [0, 0, 0], q: top.q || [0, 0, 0, 1] };
  while (S.a >= KH) { S.a -= KH; S.t += KH; kaleciAdim(S.k, S.t, S.el ? { p: S.el.p, v: [0, 0, 0], w: [0, 0, 0], q: tp.q } : tp);
    if (S.kur && !S.el && S.t >= S.T - KH / 2) { S.el = { p: tp.p.slice(), v: [0, 0, 0], w: [0, 0, 0], q: tp.q, t: 0 }; if (S.korner) { const s = Math.sign(S.el.p[0]) || 1; S.el.v = [s * 6.5, 2.2, -4.2]; } else { S.k.tut = { t: S.k.t }; if (S.k.plan) S.k.plan.tut = S.k.t - S.k.plan.t0; } }
    if (S.el) { S.el.t += KH; if (S.korner) { const e = S.el; e.v[1] -= G * KH; for (let i = 0; i < 3; i++) e.p[i] += e.v[i] * KH; if (e.p[1] < .11) { e.p[1] = .11; e.v[1] = Math.abs(e.v[1]) * .5; e.v[0] *= .8; e.v[2] *= .8; } } else { tutulanTop(S.k, S.el); } } }
  S.c = S.k.c; return S.el ? S.el.p : null;
}
export { gerekenSure };
