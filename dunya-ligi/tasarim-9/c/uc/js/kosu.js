

import { coz, qx, qe, qv, qara, top3, cik, karis, bilekYeri, kis, DUR, UST } from './iskelet.js?v=49434346209524';
import { egri, kol, gogus } from './vuran.js?v=49434346209524';

const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], T3 = (u) => { u = kis(u, 0, 1); return u * u * (3 - 2 * u); }, L1 = (a, b, t) => a + (b - a) * t, don = (y, p) => { const c = Math.cos(y), s = Math.sin(y); return [c * p[0] + s * p[2], p[1], -s * p[0] + c * p[2]]; };
const adimSay = (v) => L1(1.7, 2.7, T3(v / 2.5)) + 1.1 * kis((v - 2.5) / 4.5, 0, 1.15), yerdeKal = (v) => v < 2.5 ? L1(.36, .24, v / 2.5) : L1(.24, .112, kis((v - 2.5) / 4.5, 0, 1)), enAl = (v) => L1(.125, .055, T3(v / 6)), payi = (v) => T3((v - .3) / 6), basAci = (v) => L1(.02, .06, payi(v)), kalkAci = (v) => L1(.30, 1.05, T3(v / 3.5)), YAVAS = .25, ONPAY = .46;    
 
export const kosanKur = (x, z, yon, faz = 0) => { const K = { x, z, vx: 0, vz: 0, yon, faz, h: 0, ivme: 0, bas: {}, son: {}, kalk: { sol: 0, sag: 0 }, sa: faz * 5 }; for (const [y, s] of [['sol', 1], ['sag', -1]]) { const q = don(yon, [s * .145, 0, .10 + s * .015]); K.bas[y] = [x + q[0], z + q[2], yon + s * .12]; } return K; };
 
const uzakta = (r, s) => Math.hypot(r[0] - s * .09, r[2] + .02) > .56;
const FAZ = (K, a) => (K.faz + (a === 'sol' ? 0 : .5)) % 1, yerelde = (K, p) => don(-K.yon, [p[0] - K.x, 0, p[1] - K.z]);
 
export function kosanAdim(K, dt, hx, hz, a = 6.5, yonHedef = null) {
  const dx = hx - K.vx, dz = hz - K.vz, d = Math.hypot(dx, dz), e = Math.min(d, a * dt); if (d > 1e-9) { K.vx += dx / d * e; K.vz += dz / d * e; } K.x += K.vx * dt; K.z += K.vz * dt; K.sa += dt; const v = Math.hypot(K.vx, K.vz); K.ivme += ((v - K.h) / Math.max(dt, 1e-4) - K.ivme) * Math.min(1, dt * 9); K.h = v;
  let hy = yonHedef != null ? yonHedef : v > .5 ? Math.atan2(K.vx, K.vz) : K.yon, f = hy - K.yon; f -= Math.round(f / (2 * Math.PI)) * 2 * Math.PI; K.yon += f * Math.min(1, dt * 8);
  const T = 2 / adimSay(v), dc = yerdeKal(v) / T; if (v >= YAVAS || !K.bas.sol || !K.bas.sag) K.faz = (K.faz + dt / T) % 1;
  for (const y of ['sol', 'sag']) { const s = y === 'sol' ? 1 : -1, f0 = FAZ(K, y); if (!K.bas[y] && f0 < dc && f0 < K.kalk[y]) { const q = don(K.yon, [s * enAl(v), 0, v * yerdeKal(v) * ONPAY + .03 - v * f0 * T]); K.bas[y] = [K.x + q[0], K.z + q[2], K.yon + s * .08]; } else if (K.bas[y] && v >= YAVAS && (f0 >= dc || uzakta(yerelde(K, K.bas[y]), s))) { const r = yerelde(K, K.bas[y]); K.son[y] = [r[0], r[2], K.bas[y][2] - K.yon]; K.kalk[y] = f0; K.bas[y] = null; } } return K;
}
 
function savur(u, m, k, i, g, tk, tb) { const ar = L1(.18, .52, m), ust = L1(.14, .52, m); return egri([[-.05, k[0] + g * .05, k[1] - .02 * m, tk - .12 * m], [0, k[0], k[1], tk], [.14, k[0] - .10 * m, L1(k[1], ust, .50), tk + .30 * m], [.36, -ar * .55, ust, L1(.30, 1.30, m)], [.58, L1(.04, .12, m), L1(.15, .46, m), L1(.10, .60, m)], [.80, i[0] + .15 * m, L1(.13, .30, m), L1(.0, .10, m)], [1, i[0], i[1], tb], [1.05, i[0] - g * .05, i[1], tb]])(u); }
export function kosanPoz(K, o = {}) {
  const v = K.h, m = payi(v), T = 2 / adimSay(v), dc = yerdeKal(v) / T, L = v * yerdeKal(v), w = 2 * Math.PI * K.faz, dur = 1 - T3(v / 1.2), nef = Math.sin(K.sa * 1.9) * dur, sal = Math.sin(K.sa * 1.05) * dur, one = L1(.05, .17, m) + kis(K.ivme * .035, -.16, .22) * T3(v / 2), y = L1(.872, .832, T3(v / 4)) - .004 * nef - L1(.004, .024, m) * T3(v / 1.5) * Math.cos(2 * w - 2 * Math.PI * dc), pel = .16 * m * Math.sin(w + 1.1), kokQ = qx(qe(Y, -pel), qx(qe(Z, -sal * .02), qe(X, one * .55))), kok = [sal * .015, y, 0], egil = [one * .8 + nef * .012 + (o.egil || 0), 0, 2.1 * pel + (o.don || 0)], ayak = {};
  for (const a of ['sol', 'sag']) {
    const s = a === 'sol' ? 1 : -1, f = FAZ(K, a), B = K.bas[a], kutup = [s * .08, 0, 1], tb = basAci(v), tk = kalkAci(v), q0 = qe(Y, B ? B[2] - K.yon : s * .08);
    if (B) { const g = yerelde(K, B), dik = L1(tb, tk, T3((f / dc - .30) / .70)) * T3(v / .8); ayak[a] = { T: [g[0], .002, g[2]], q: qx(q0, qe(X, dik)), parmak: dik, bas: true, kutup }; }
    else { const fk = K.kalk[a], u = f < fk ? 1 : kis((f - fk) / (1 - fk), 0, 1), S = K.son[a] || [s * enAl(v), -L * (1 - ONPAY) + .03, s * .08], kp = bilekYeri([0, .002, S[1]], qe(X, tk), a), ip = bilekYeri([0, .002, L * ONPAY + .03], qe(X, tb), a), p = savur(u, m, [kp[2], kp[1]], [ip[2], ip[1]], v * (1 - fk) * T, tk, tb), h = T3(u / .7), qy = qe(Y, L1(S[2], s * .08, h)), bx = bilekYeri([L1(S[0], s * enAl(v), h), 0, 0], qy, a)[0]; ayak[a] = { p: [bx, p[1], p[0]], q: qx(qy, qe(X, p[2])), parmak: tk * (1 - T3(u * 3)), kutup }; }
  }
   
  const G = gogus(kok, kokQ, egil), el = {}, ac = o.kol || 0; for (const a of ['sol', 'sag']) { const s = a === 'sol' ? 1 : -1, sw = -s * Math.sin(w + .35), k0 = [L1(5, 4 + 46 * sw, T3(v / 3)), L1(10, 13, m), L1(26, 88 + 14 * sw, T3(v / 2.5))]; el[a] = kol(a, ac ? [L1(k0[0], 16 + 17 * Math.sin((o.sal || 0) * 8 + 1.6 * s), ac), L1(k0[1], 74 - 6 * s + 22 * Math.sin((o.sal || 0) * 2.7 + .9 * s) + 7 * Math.sin((o.sal || 0) * 8 + 1.2 * s), ac), L1(k0[2], 48 + 10 * s + 20 * Math.cos((o.sal || 0) * 3.3 + 1.4 * s) + 9 * Math.cos((o.sal || 0) * 8 + s), ac)] : a === 'sag' && o.goster ? [L1(k0[0], 166 + 8 * Math.sin((o.sal || 0) * 7), o.goster), L1(k0[1], 20, o.goster), L1(k0[2], 12 + 6 * Math.cos((o.sal || 0) * 7), o.goster)] : a === 'sag' && o.yum ?   [L1(k0[0], 78 + 26 * Math.cos((o.pom || 0) * 9), o.yum), L1(k0[1], 14, o.yum), L1(k0[2], 104 - 14 * Math.cos((o.pom || 0) * 9), o.yum)] : k0, G); }
  if (o.eller) Object.assign(el, o.eller(G, kok));                     
  const R = { kok, kokQ, egil, bak: o.bak || [0, 1.5, 9], basYat: 0, el, ayak };
   
  if (o.basta > .002) { const h = coz(R), H = h.P[5], Q = h.G[5], g3 = h.G[3], w_ = o.basta, bl = (a, b) => { const c = karis(a, b, w_), n = Math.hypot(...c) || 1; return c.map((v) => v / n); }; for (const a of ['sol', 'sag']) { const s = a === 'sol' ? 1 : -1, e = el[a], f = qv(Q, [s * .092, .150, .012]), ge = qv(g3, [s * .10 * Math.sin(Math.PI * w_), 0, .16 * Math.sin(Math.PI * w_)]); e.p = karis(e.p, [H[0] + f[0], H[1] + f[1], H[2] + f[2]], w_).map((v, i) => v + ge[i]); e.kutup = bl(e.kutup, qv(g3, [s, -.25, .42])); e.yon = bl(e.yon, qv(Q, [-s * .62, .38, -.62])); e.ic = bl(e.ic, qv(Q, [-s * .72, -.66, -.05])); } }
   
  if (o.saril) for (const [a, p, kt, yn, ic] of [['sol', [-.07, .16, .43], [.85, .50, -.05], [-.90, -.38, -.20], [.10, -.15, -1]], ['sag', [-.29, -.10, .43], [-.93, -.30, -.10], [.93, .22, -.25], [-.10, 0, -1]]]) el[a] = { p: top3(G.p, qv(G.g, p)), kutup: qv(G.g, kt), yon: qv(G.g, yn), ic: qv(G.g, ic) };
  const c = coz(R), q = qe(Y, K.yon); return { P: c.P.map((p) => { const r = qv(q, p); return [r[0] + K.x, r[1], r[2] + K.z]; }), G: c.G.map((g) => qx(q, g)), eksik: c.eksik };
}
