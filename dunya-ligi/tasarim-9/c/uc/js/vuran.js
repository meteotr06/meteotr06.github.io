

import { coz, cevir, burulma, qx, qt, qe, qv, qara, top3, cik, kat, bir, boy, nokta, capraz, karis, kis, DUR, NO, BACAK, KOL, AVUC, parmakYeri, bilekYeri, UST } from './iskelet.js?v=95791071350724';
const d2 = Math.PI / 180, T3 = (u) => { u = kis(u, 0, 1); return u * u * (3 - 2 * u); }, L1 = (a, b, t) => a + (b - a) * t, X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];

 
export function egri(K) {
  const n = K.length, m = K[0].length, M = K.map(() => new Array(m).fill(0)); for (let i = 1; i < n - 1; i++) { const a = K[i][0] - K[i - 1][0], b = K[i + 1][0] - K[i][0]; for (let j = 1; j < m; j++) { const p = (K[i][j] - K[i - 1][j]) / a, q = (K[i + 1][j] - K[i][j]) / b; M[i][j] = p * q <= 0 ? 0 : 3 * (a + b) / ((2 * b + a) / p + (b + 2 * a) / q); } }
  return (s) => { if (s <= K[0][0]) return K[0].slice(1); if (s >= K[n - 1][0]) return K[n - 1].slice(1); let i = 0; while (K[i + 1][0] < s) i++; const h = K[i + 1][0] - K[i][0], u = (s - K[i][0]) / h, u2 = u * u, u3 = u2 * u, o = []; for (let j = 1; j < m; j++) o.push((2 * u3 - 3 * u2 + 1) * K[i][j] + (u3 - 2 * u2 + u) * h * M[i][j] + (3 * u2 - 2 * u3) * K[i + 1][j] + (u3 - u2) * h * M[i + 1][j]); return o; };
}

 
export const BAS = -.56, SON = 1.15;                            
const RK = -.53, RI = -.365, RA = -.205, LK = -.34, LI = -.12, LA = .43, L2I = .80, RI2 = .50;
 
const BL0 = [.90, -1.44, -18], BR0 = [.80, -1.78, -34], BR1 = [.56, -1.15, -30], BL1 = [.255, -.15, -4], BR2 = [-.12, .70, -8], BL2 = [.13, .60, 8];
 
const GOVDE = egri([
  [BAS, .85, .872, -1.60, 4, 0, -26, 7, 0, 0],
  [-.46, .80, .845, -1.47, 9, 0, -22, 10, 0, 5],
  [-.365, .69, .838, -1.23, 9, -1, -16, 10, 0, -8],
  [-.24, .55, .850, -.83, 8, 2, -28, 6, 1, 8],
  [-.12, .42, .822, -.42, 11, 7, -42, -10, 4, 30],
  [-.06, .39, .834, -.31, 4, 10, -28, -2, 6, 20],
  [0, .36, .855, -.21, -7, 13, -6, 10, 8, 0],
  [.08, .32, .872, -.09, -13, 13, 16, 20, 6, -16],
  [.18, .26, .884, .05, -13, 9, 28, 24, 2, -26],
  [.32, .17, .862, .24, -4, 4, 20, 18, 0, -16],
  [.50, .07, .828, .46, 5, 0, 4, 11, 0, -2],
  [.80, .01, .855, .62, 4, 0, 0, 6, 0, 0],
  [SON, .005, .872, .645, 2, 0, 0, 4, 0, 0]
]);
 
const KOLS = egri([[BAS, 6, 11, 30], [-.46, 26, 18, 62], [-.365, 34, 22, 78], [-.24, -10, 42, 60], [-.12, -36, 72, 36], [-.05, -18, 74, 38], [0, 10, 68, 44], [.12, 52, 40, 56], [.24, 50, 32, 58], [.5, 18, 26, 42], [.80, 8, 14, 30], [SON, 5, 11, 28]]);
const KOLR = egri([[BAS, 6, 11, 30], [-.46, -24, 20, 62], [-.365, -36, 24, 70], [-.24, 14, 24, 72], [-.12, 40, 26, 64], [-.05, 20, 34, 56], [0, -16, 42, 46], [.12, -46, 48, 34], [.24, -44, 46, 36], [.5, -14, 32, 40], [.80, 4, 15, 30], [SON, 5, 11, 28]]);
 
export const DEGME = { p: [.022, .186, -.158], q: qx(qe(Z, 20 * d2 * -1), qx(qe(Y, -16 * d2), qe(X, 47 * d2))) };

const govdeQ = (g) => qx(qe(Y, g[5] * d2), qx(qe(Z, -g[4] * d2), qe(X, g[3] * d2)));
 
export function gogus(kok, q, e) { let g = q, p = kok; const P = [0, .30, .34, .36]; for (let i = 1; i < 4; i++) { p = top3(p, qv(g, cik(DUR[i], DUR[i - 1]))); g = qx(g, qx(qe(Y, e[2] * P[i]), qx(qe(Z, -e[1] * P[i]), qe(X, e[0] * P[i])))); } return { g, p }; }
export function kol(y, a, G) {
  const s = y === 'sol' ? 1 : -1, f = a[0] * d2, b = a[1] * d2, e = a[2] * d2, u = [s * Math.sin(b), -Math.cos(f) * Math.cos(b), Math.sin(f) * Math.cos(b)], r = [-s * .30, .05, 1], n = bir(cik(r, kat(u, nokta(r, u)))), w = top3(kat(u, Math.cos(e)), kat(n, Math.sin(e))), o = KOL[y];
  const S = top3(G.p, qv(G.g, cik(DUR[o.i], DUR[3]))), p = top3(S, qv(G.g, top3(kat(u, o.L1), kat(w, o.L2 + AVUC)))); let ic = [-s * Math.cos(b), -Math.sin(b), 0]; ic = cik(ic, kat(w, nokta(ic, w))); return { p, kutup: qv(G.g, kat(n, -1)), yon: qv(G.g, w), ic: qv(G.g, bir(ic)) };
}

 
const yq = (yon, dik = 0) => qx(qe(Y, yon * d2), qe(X, dik));
 
const basis = (B, y, dik) => { const q0 = yq(B[2]); return { T: parmakYeri([B[0], .102, B[1]], q0, y), q: qx(q0, qe(X, dik)), parmak: dik, bas: true }; };
 
function hava(K, B, u, yuk, egim) { const q1 = yq(B[2], -.10), h = T3(u), p = [L1(K.p[0], B[0], h), L1(K.p[1], .106, Math.pow(u, .8)) + yuk * Math.pow(Math.sin(Math.PI * Math.pow(u, .75)), 1.2), L1(K.p[2], B[1], h)]; return { p, q: qx(qara(K.q, q1, T3((u - .15) / .85)), qe(X, egim * Math.sin(Math.PI * Math.pow(u, .62)))), parmak: K.parmak * (1 - T3(u * 2.5)) }; }

 
const duzlem = (don, yat) => { const a = Math.cos(don), b = Math.sin(don), c = Math.cos(yat), e = Math.sin(yat); return { x: [c * a, -e, -c * b], y: [e * a, c, -e * b], z: [b, 0, a] }; }, uz = (D, t) => top3(kat(D.y, -Math.cos(t)), kat(D.z, Math.sin(t)));
 
function aciOku(c, parmak) { const [i, j, k] = [18, 19, 20], t1 = bir(cik(c.P[j], c.P[i])), t2 = bir(cik(c.P[k], c.P[j])), h = bir(capraz(t1, t2)), yat = Math.asin(kis(-h[1], -1, 1)), don = Math.atan2(-h[2], h[0]), D = duzlem(don, yat), A = (t) => Math.atan2(nokta(t, D.z), -nokta(t, D.y)), f = qx(qt(cevir(BACAK.sag.f, BACAK.sag.h, t2, D.x)), c.G[k]), z = qv(f, Z); return [A(t1), A(t2), don, yat, Math.asin(kis(-z[1], -1, 1)), Math.atan2(z[0], z[2]), Math.atan2(qv(f, X)[1], qv(f, Y)[1]), parmak]; }
function savur(a, kalca) { const D = duzlem(a[2], a[3]), o = BACAK.sag, E = top3(kalca, kat(uz(D, a[0]), o.L1)), t2 = uz(D, a[1]), p = top3(E, kat(t2, o.L2)), w = bir(cik(p, kalca)), om = Math.atan2(nokta(w, D.z), -nokta(w, D.y)); return { p, q: qx(cevir(o.f, o.h, t2, D.x), qx(qe(Y, a[5]), qx(qe(X, a[4]), qe(Z, a[6])))), kutup: top3(kat(D.y, Math.sin(om)), kat(D.z, Math.cos(om))), parmak: a[7] }; }
const kalca = (kok, q) => top3(kok, qv(q, cik(DUR[18], DUR[0])));

 
function rig(H, s, o) {
  const g = GOVDE(s), w0 = 1 - T3((s - BAS) / .08), w1 = T3((s - .75) / .35), w = w0 + w1, t = o.sa || 0, sal = Math.sin(t * 1.15) * w, nef = Math.sin(t * 1.9) * w, dn = o.yon || 0, wd = T3((s + .12) / .12) * (1 - T3((s - .30) / .4));
  g[0] += sal * .022; g[1] -= .006 * w * (.5 + .5 * Math.cos(t * 2.3)); g[4] += sal * 1.2; g[5] += dn / d2 * .5 * wd; const kokQ = govdeQ(g), kok = [g[0], g[1], g[2]], egil = [(g[6] + nef * .8) * d2, (g[7] - sal * 1.6) * d2, g[8] * d2 + dn * .3 * wd], G = gogus(kok, kokQ, egil), a = KOLS(s), b = KOLR(s), ayak = {}; a[0] += nef * 1.5; b[0] += nef * 1.5; a[2] += sal * 3; b[2] -= sal * 3;
   
  if (s < LK) ayak.sol = basis(BL0, 'sol', .95 * T3((s + .47) / .13)); else if (s < LI) ayak.sol = hava(H.LK, BL1, (s - LK) / (LI - LK), .17, .55); else if (s < LA) ayak.sol = basis(BL1, 'sol', -.10 * (1 - T3((s - LI) / .045)) + .80 * T3((s - .16) / .27)); else if (s < L2I) ayak.sol = hava(H.LA, BL2, (s - LA) / (L2I - LA), .07, .30); else ayak.sol = basis(BL2, 'sol', 0);
   
  if (s < RK) ayak.sag = basis(BR0, 'sag', .55 * T3((s - BAS + .02) / .05) * (s > BAS ? 1 : 0)); else if (s < RI) ayak.sag = hava(H.RK, BR1, (s - RK) / (RI - RK), .10, .45); else if (s < RA) ayak.sag = basis(BR1, 'sag', -.10 * (1 - T3((s - RI) / .04)) + 1.0 * T3((s + .31) / .105)); else if (s < RI2) { ayak.sag = savur(H.vur ? H.vur(s) : o.aci, kalca(kok, kokQ)); if (dn) { const wv = T3((s + .11) / .10) * (1 - T3((s - .02) / .16)), Q = qe(Y, dn * wv), K = ayak.sag; K.p = top3(K.p, cik(qv(qe(Y, dn), kat(DEGME.p, wv)), kat(DEGME.p, wv))); K.q = qx(Q, K.q); } } else ayak.sag = basis(BR2, 'sag', 0);
  if (o.sagP) ayak.sag = { p: o.sagP, q: o.sagQ, parmak: 0 };
  const y = g[5] * d2, one = (k) => [Math.sin(y) + k, 0, Math.cos(y)]; if (!ayak.sol.kutup) ayak.sol.kutup = one(.10); if (!ayak.sag.kutup) ayak.sag.kutup = one(-.10);
  const e = T3((s - .05) / .16), top = [0, .11, 0], bak = karis(top, o.goz || [0, 1.2, 14], s < BAS + .05 ? (o.bakis || 0) * w0 : e);
  return { kok, kokQ, egil, bak, basYat: 0, el: { sol: kol('sol', a, G), sag: kol('sag', b, G) }, ayak };
}

 
let HAZIR = null;
export function kur() {
  if (HAZIR) return HAZIR; const H = {}, al = (s, i, parmak) => { const c = coz(rig(H, s, {})); return { p: c.P[i], q: c.G[i], parmak }; }; H.RK = al(RK - 1e-5, 20, .5); H.LK = al(LK - 1e-5, 12, .9);
  const c0 = coz(rig(H, RA - 1e-5, {})), c1 = coz(rig(H, 0, { aci: [0, -.5, 0, 0, 0, 0, 0, 0], sagP: DEGME.p, sagQ: DEGME.q })), c2 = coz(rig({ ...H, LA: { p: [BL2[0], .102, BL2[1]], q: [0, 0, 0, 1], parmak: 0 } }, RI2 + 1e-5, {})), a0 = aciOku(c0, .9), a1 = aciOku(c1, 0), a2 = aciOku(c2, 0), D = (...v) => v.map((q) => q * d2);
  H.aci = [a0, a1, a2].map((q) => q.map((v) => +(v / d2).toFixed(1)));
  H.vur = egri([[RA, ...a0], [-.105, ...D(-20, -112, -30, 6, 26, -4, 0, 10)], [0, ...a1], [.035, a1[0] + 17 * d2, a1[1] + 48 * d2, a1[2] * .8, a1[3], ...D(34, -8, 0, 0)], [.10, ...D(60, 51, 0, 8, 34, -6, 0, 0)], [.18, ...D(76, 63, 8, -2, 28, -6, 0, 0)], [.32, ...D(54, 4, 6, 2, 16, -6, 0, 0)], [.43, ...D(46, 4, 1, 5, 4, -6, 3, 0)], [RI2, ...a2]]);
  H.LA = al(LA - 1e-5, 12, .8); return (HAZIR = H);
}
export const yerelPoz = (s, o = {}) => coz(rig(kur(), kis(s, BAS, SON), o));
 
export function karisPoz(a, b, t) { if (t <= 0) return a; if (t >= 1) return b; const G = a.G.map((g, i) => qara(g, b.G[i], t)), P = [karis(a.P[0], b.P[0], t)]; for (let i = 1; i < 22; i++) P.push(top3(P[UST[i]], qv(G[UST[i]], cik(DUR[i], DUR[UST[i]])))); return { P, G, boy: a.boy }; }
 
const GER = -.112, BEK = -.230, BEK2 = -.192;                   
export const akisKur = () => ({ s: BAS, hal: 'bekle', sa: 0, r: 0, yon: 0, kalan: 0, il: 0, ih: 0, bt: 0, tek: null });
 
function adimKaris(A, B, t) {
  const nr = (a, b) => { const c = karis(a, b, t), n = boy(c) || 1; return kat(c, 1 / n); }, R = { kok: karis(A.kok, B.kok, t), kokQ: qara(A.kokQ, B.kokQ, t), egil: karis(A.egil, B.egil, t), bak: karis(A.bak, B.bak, t), basYat: 0, el: {}, ayak: {} };
  for (const y of ['sol', 'sag']) { const a = A.ayak[y], b = B.ayak[y], pa = a.p || bilekYeri(a.T, a.q, y), pb = b.p || bilekYeri(b.T, b.q, y), e = A.el[y], f = B.el[y], u = y === 'sol' ? t : T3(kis(t * 1.25, 0, 1)), p = karis(pa, pb, u); p[1] += (y === 'sol' ? .16 : .07) * Math.sin(Math.PI * u); R.ayak[y] = { p, q: qara(a.q, b.q, u), kutup: nr(a.kutup, b.kutup), parmak: L1(a.parmak || 0, b.parmak || 0, u) }; R.el[y] = { p: karis(e.p, f.p, t), kutup: nr(e.kutup, f.kutup), yon: nr(e.yon, f.yon), ic: nr(e.ic, f.ic) }; }
  return coz(R);
}
 
export function akisPoz(V, o = {}) { if (!V.tek || V.tek.w >= 1) return yerelPoz(V.s, o); const H = kur(), t = V.tek.w; return adimKaris(rig(H, V.tek.s0, o), rig(H, kis(V.s, BAS, SON), o), t * t * (1.6 - .6 * t)); }
 
export function akis(V, dt, ilerleme = 0) {
  V.sa += dt; if (V.hal === 'kos') {
     
    if (dt > 0) { V.ih += ((ilerleme - V.il) / dt - V.ih) * Math.min(1, dt * 22); V.il = ilerleme; } const kT = V.ih > 1.4 ? Math.max(0, (.92 - ilerleme) / V.ih) : 9, uc = kT < .10 ? GER : BEK;
    if (!V.tek && V.s < -.36 && V.ih > 1.4 && kT < (GER - V.s) / 2.5 - .062) V.tek = { s0: V.s, w: 0, h: 1 / Math.max(.09, kT + .075) };
    if (V.tek) { if (V.tek.w < 1) { V.tek.w = Math.min(.86, V.tek.w + dt * V.tek.h); V.s = GER; } }
    else { const ist = kis((L1(BAS, uc, Math.min(1, ilerleme / .72)) - V.s) / .05, .75, 2.5); V.r += (ist - V.r) * Math.min(1, dt * 26); if (V.s < uc) V.s = Math.min(V.s + Math.min(V.r, (uc - V.s) / .06 + .10) * dt, uc); else if (uc === BEK) {   V.bt += dt; const h = BEK + (BEK2 - BEK) * (.5 - .5 * Math.cos(V.bt * 5.4)); V.s += kis(h - V.s, -.55 * dt, .55 * dt); } } }
  else if (V.hal === 'geri') { if (V.tek) { V.tek.w -= dt / .26; if (V.tek.w <= 0) { V.s = V.tek.s0; V.tek = null; } } else V.s -= .95 * dt; if (V.s <= BAS) { V.s = BAS; V.hal = 'bekle'; V.r = 0; } }
  else if (V.hal === 'vur') { const h = Math.min(dt, V.kalan); V.kalan -= h; dt -= h; const q = 1 - V.kalan / V.sure; if (V.tek) V.tek.w = L1(V.tek.w0, 1, q); V.s = V.s0 * (1 - q * (1 + V.on - V.on * q)); if (V.kalan <= 1e-6) { V.s = 0; V.hal = 'son'; V.r = 1.5; V.tek = null; } }
  if (V.hal === 'son' && dt > 0) { V.r += (1 - V.r) * Math.min(1, dt * 14); V.s = Math.min(SON, V.s + V.r * dt); } return V;
}
 
export function vurmaya(V, yon) {
  yon -= Math.round(yon / (2 * Math.PI)) * 2 * Math.PI; if (V.hal !== 'vur' && V.s < -.36 && !V.tek) V.tek = { s0: V.s, w: 0, h: 1 }; if (V.tek) V.s = GER;
  V.hal = 'vur'; V.yon = kis(yon, -.42, .42); V.s0 = V.s; V.on = V.s < -.13 ? .42 : 0; V.sure = V.kalan = V.tek ? kis((1 - V.tek.w) * .20, .055, .080) : kis(-V.s / 2.6, .045, .070); if (V.tek) V.tek.w0 = V.tek.w; return V.kalan; }
 
export function dunyaya(c, x, z, yaw) { const q = qe(Y, yaw); return { ...c, P: c.P.map((p) => { const v = qv(q, p); return [v[0] + x, v[1], v[2] + z]; }), G: c.G.map((g) => qx(q, g)) }; }
