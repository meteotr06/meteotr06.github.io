

import { DUR, UST, BACAK, qx, qt, qe, qv, qara, top3, cik, kat, nokta, boy, bir, karis, capraz, kis, ikiKemik, tabanAlt, dizYon } from './iskelet.js?v=115173675145253';
const X = [1, 0, 0], Y = [0, 1, 0], R = .11, G9 = 9.81, DER = Math.PI / 180;
const T3 = (u) => { u = kis(u, 0, 1); return u * u * (3 - 2 * u); }, sar = (a) => Math.atan2(Math.sin(a), Math.cos(a)), KEM = DUR.map((d, i) => (UST[i] < 0 ? [0, 0, 0] : cik(d, DUR[UST[i]])));
export const ALIN = [0, .145, .110], ALIN_N = [0, .30, .954];    
const UZ = { sol: [10, 11, 12, 13], sag: [18, 19, 20, 21] }, IKI = ['sol', 'sag'];
const GIR = { sol: .24, sag: .17 }, CIK = { sol: .34, sag: .24 }, SAL = .34, SALC = .40;
const yumYol = (s) => { s = kis(s, 0, 1); return .55 * s + .45 * T3(s); };    
 
export function savur(u) { const K = [[-.42, 0], [-.15, -14], [.03, 18], [.38, 0]]; for (let i = 0; i < 3; i++) if (u >= K[i][0] && u < K[i + 1][0]) return (K[i][1] + (K[i + 1][1] - K[i][1]) * T3((u - K[i][0]) / (K[i + 1][0] - K[i][0]))) * DER; return 0; }
function klipPoz(c, f, yf, fi, bakY = 0) {  
  const p = c.al(f), q = p.q.slice(); q[0] = qx(qe(Y, yf), q[0]); if (fi) { q[3] = qx(qe(X, fi * .4), q[3]); q[4] = qx(qe(X, fi * .4), q[4]); q[5] = qx(qe(X, fi * .2), q[5]); } if (bakY) { q[4] = qx(qe(Y, bakY * .45), q[4]); q[5] = qx(qe(Y, bakY * .55), q[5]); } return { y: p.kok[1], q }; }
function fk(P0, q) { const G = [q[0]], P = [P0]; for (let i = 1; i < 22; i++) { const u = UST[i]; P[i] = top3(P[u], qv(G[u], KEM[i])); G[i] = qx(G[u], q[i]); } return { G, P }; }
const tumI = (x) => (x <= 0 ? 0 : x < 1 ? x * x * x - x * x * x * x / 2 : x - .5);    

 
export function kafaKur(o, ham, u, klip) {
  const t = o.t, B = o.top, hz = (a, b) => { const p = ham(a), q = ham(b); return Math.hypot(q[0] - p[0], q[1] - p[1]) / (b - a); };
  const vin = hz(t - .75, t - .45), a = ham(t - .8); let dx = B[0] - a[0], dz = B[2] - a[1], n = Math.hypot(dx, dz); if (n < .4) { dx = Math.sin(o.yon); dz = Math.cos(o.yon); n = 1; } const d = [dx / n, dz / n];
  const yd = Math.atan2(d[0], d[1]), yf = yd + kis(sar(o.yon - yd), -1.05, 1.05), ad = vin > 3.2 ? 'kafa' : 'kafa2', c = klip(ad), vj = kis(vin * .42, .35, 1.3), v1 = kis(vin, vj, 3.2), v2 = kis(hz(t + .7, t + 1.1), vj, 2.6);
  const yTo = c.al(c.to).kok[1], yLd = c.al(c.ld).kok[1], g = G9 / u;
   
  let faz = .45, al, nr, yTepe, H, v0, tc, T;
  for (let k = 0; k < 3; k++) {
    const F = fk([0, 0, 0], klipPoz(c, c.to + (c.ld - c.to) * faz, yf, savur(0)).q); al = top3(F.P[5], qv(F.G[5], ALIN)); nr = bir(qv(F.G[5], ALIN_N));
    yTepe = (B[1] - nr[1] * R) / u - al[1]; const ger = kis(yTepe - yTo, .08, .53); H = Math.max(.26, ger); v0 = Math.sqrt(2 * g * H); tc = (v0 - Math.sqrt(Math.max(0, v0 * v0 - 2 * g * ger))) / g; T = v0 / g + Math.sqrt(2 * Math.max(.03, H + yTo - yLd) / g); faz = tc / T;
  }
  const Rc = [B[0] - nr[0] * R - al[0] * u, B[2] - nr[2] * R - al[2] * u], tto = t - tc, tld = tto + T, Pto = [Rc[0] - d[0] * vj * tc, Rc[1] - d[1] * vj * tc], Pld = [Pto[0] + d[0] * vj * T, Pto[1] + d[1] * vj * T];
  const e = { t, B, yon: o.yon, yf, d, ad, c, u, vin, vj, v1, v2, yTo, yLd, g, H, v0, tc, T, tto, tld, Pto, Pld, yTepe };
  e.des = (s) => { if (s < tto) { const x = vj * (tto - s) + (v1 - vj) * .45 * tumI((tto - s - .05) / .45); return [Pto[0] - d[0] * x, Pto[1] - d[1] * x]; } if (s <= tld) return [Pto[0] + d[0] * vj * (s - tto), Pto[1] + d[1] * vj * (s - tto)]; const x = vj * (s - tld) + (v2 - vj) * .5 * tumI((s - tld - .12) / .5); return [Pld[0] + d[0] * x, Pld[1] + d[1] * x]; };
  e.W = (s) => T3((s - (tto - 1.15)) / .65) * (1 - T3((s - (tld + .45)) / .9));
   
  const yer = (f, P, ileri, y) => { const p = klipPoz(c, f, yf, 0), K = fk([0, p.y, 0], p.q), k = K.P[UZ[y][3]], yan = k[0] * Math.cos(yf) - k[2] * Math.sin(yf), s = y === 'sol' ? 1 : -1, w = s * kis(yan * s, .09, .17), il = kis(k[0] * Math.sin(yf) + k[2] * Math.cos(yf), -.05, .16) + ileri; return [P[0] + Math.cos(yf) * w + d[0] * il, .012, P[1] - Math.sin(yf) * w + d[1] * il]; };
  e.bas = { sol: yer(c.to, Pto, -.08, 'sol'), sag: yer(c.to, Pto, -.02, 'sag') }; e.in = { sol: yer(c.ld, Pld, .02, 'sol'), sag: yer(c.ld, Pld, .10, 'sag') };
  return e;
}
const TOE = cik(DUR[13], DUR[12]);
 
const bilek = (toe, yaw, a) => { const q = qx(qe(Y, yaw), qe(X, a)), ic = [0, TOE[1], TOE[2]]; return { p: cik(toe, qv(q, ic)), q, pb: a }; };
 
export function kafaPoz(e, t, G, P, mem, top) {
  const w = T3((t - (e.tto - .55)) / .32) * (1 - T3((t - (e.tld + .30)) / .50));
  if (t < e.tto - .55 - .02 || t > e.tld + CIK.sol + SALC + .02 && w <= 0) return false;
  const c = e.c, u = t - e.t, ha = t >= e.tto && t <= e.tld, f = t < e.tto ? Math.max(0, c.to - (e.tto - t) * c.fps) : ha ? c.to + (c.ld - c.to) * (t - e.tto) / e.T : Math.min(c.n - 1, c.ld + (t - e.tld) * c.fps);
  let bakY = 0; if (top && u < -.06) { const p = top(t), yb = Math.atan2(p[0] - P[5][0], p[2] - P[5][2]); bakY = kis(sar(yb - e.yf), -.8, .8) * (1 - T3((u + .34) / .28)); }
  const K = klipPoz(c, f, e.yf, savur(u), bakY);
   
  const her = (a, va, b, vb, h, x) => { const x2 = x * x, x3 = x2 * x; return a * (2 * x3 - 3 * x2 + 1) + va * h * (x3 - 2 * x2 + x) + b * (-2 * x3 + 3 * x2) + vb * h * (x3 - x2); };
  let y = K.y; if (ha) { const s = t - e.tto; y = e.yTo + e.v0 * s - e.g * s * s / 2; } else if (t < e.tto && t > e.tto - .16) { const ya = c.al(Math.max(0, c.to - .16 * c.fps)).kok[1]; y = her(ya, -.25, e.yTo, e.v0, .16, (t - e.tto + .16) / .16); } else if (t > e.tld && t < e.tld + .18) { const yb = c.al(Math.min(c.n - 1, c.ld + .18 * c.fps)).kok[1]; y = her(e.yLd, Math.max(-1.9, e.v0 - e.g * e.T), yb, 0, .18, (t - e.tld) / .18); }
  const qL = []; for (let i = 1; i < 22; i++) qL[i] = qx(qt(G[UST[i]]), G[i]);
  const P0 = [P[0][0], P[0][1] + (y - P[0][1]) * w, P[0][2]], q = [qara(G[0], K.q[0], w)]; for (let i = 1; i < 22; i++) q[i] = qara(qL[i], K.q[i], w);
  const F = fk(P0, q), H = {}, fy = e.yf;
  for (const s of IKI) {
    const [i, j, k, l] = UZ[s], M = (mem[s] ||= {}), loco = { p: P[k], q: G[k], pb: 2 * Math.atan2(-qx(qt(G[k]), G[l])[0], qx(qt(G[k]), G[l])[3]) }, tp = e.tto - GIR[s], tr = e.tld + CIK[s];
    const A = bilek(e.bas[s], fy, .52 * T3((t - (e.tto - .17)) / .17)), Z = bilek(e.in[s], fy, .34 * (1 - T3((t - e.tld) / .10)));
    let h = null, sabit = false, ov = 0;
    if (t < tp - SAL) { M.S = null; h = loco; } else if (t < tp) { if (!M.S) M.S = { p: P[k].slice(), q: G[k], pb: loco.pb }; const s_ = (t - tp + SAL) / SAL, x = yumYol((s_ - .10) / .80), p = karis(M.S.p, A.p, x); p[1] += .09 * Math.sin(Math.PI * kis(s_, 0, 1));   h = { p, q: qara(M.S.q, A.q, x), pb: M.S.pb * (1 - x) + A.pb * x }; ov = x; }
    else if (t <= e.tto) { h = A; sabit = true; ov = 1; }
    else if (ha) { const son = bilek(e.bas[s], fy, .52), hava = { p: F.P[k], q: F.G[k], pb: .25 }, x = T3((t - e.tto) / .24), y_ = T3((t - e.tld + .17) / .17), in_ = bilek(e.in[s], fy, .34); let p = karis(son.p, hava.p, x), qq = qara(son.q, hava.q, x), pb = son.pb * (1 - x) + hava.pb * x; p = karis(p, in_.p, y_); qq = qara(qq, in_.q, y_); pb = pb * (1 - y_) + in_.pb * y_; h = { p, q: qq, pb }; ov = 1; }
    else if (t <= tr) { h = Z; sabit = true; ov = 1; }
    else if (t < tr + SALC) { const s_ = (t - tr) / SALC, x = yumYol((s_ - .12) / .76), a = bilek(e.in[s], fy, 0), p = karis(a.p, loco.p, x); p[1] += .09 * Math.sin(Math.PI * kis(s_, 0, 1));   h = { p, q: qara(a.q, loco.q, x), pb: loco.pb * x }; ov = 1 - x; }
    else h = loco;
    H[s] = { h, sabit, ov };
  }
   
  let al = 0; for (const s of IKI) { const { h, sabit, ov } = H[s], b = BACAK[s], hip = F.P[UZ[s][0]], L = (b.L1 + b.L2) * .975, yy = Math.hypot(h.p[0] - hip[0], h.p[2] - hip[2]), fazla = hip[1] - h.p[1] - Math.sqrt(Math.max(.04, L * L - yy * yy)); if (!ha && fazla > 0) al = Math.max(al, Math.min(.2, fazla) * (sabit ? 1 : ov)); }
  for (const p of F.P) p[1] -= al;
  const on = qv(F.G[0], [0, 0, 1]);
  for (const s of IKI) {
    const [i, j, k, l] = UZ[s], { h, sabit, ov } = H[s], hip = F.P[i], e0 = bir(cik(h.p, hip)), lo = cik(P[j], P[i]), d0 = cik(P[k], P[i]), kl = cik(lo, kat(bir(d0), nokta(lo, bir(d0)))), kn = bir(karis(boy(kl) > .03 ? bir(kl) : on, on, Math.max(w, ov)));
    const d = ikiKemik(BACAK[s], hip, h.p, kn, .05, sabit ? .006 : .045  ); F.G[i] = d.G1; F.G[j] = d.G2; F.P[j] = top3(hip, qv(d.G1, KEM[j])); F.P[k] = top3(F.P[j], qv(d.G2, KEM[k])); F.G[k] = h.q; F.G[l] = qx(h.q, qe(X, -h.pb));
    const alt = F.P[k][1] + tabanAlt(h.q, Math.max(0, h.pb), s); if (alt < -.002 && !sabit) { const d2 = ikiKemik(BACAK[s], hip, top3(F.P[k], [0, -alt, 0]), kn, .05, .006); F.G[i] = d2.G1; F.G[j] = d2.G2; F.P[j] = top3(hip, qv(d2.G1, KEM[j])); F.P[k] = top3(F.P[j], qv(d2.G2, KEM[k])); }
    F.P[l] = top3(F.P[k], qv(F.G[k], KEM[l]));
  }
   
  const dt = mem.t == null ? 0 : t - mem.t, yerel = []; for (let i = 0; i < 22; i++) yerel[i] = i ? qx(qt(F.G[UST[i]]), F.G[i]) : F.G[0];
  if (dt > 0 && dt < .05 && mem.q) { const sinir = 14 * DER * 60 * dt; for (let i = 0; i < 22; i++) { if ((i >= 10 && i <= 13 && H.sol.sabit) || (i >= 18 && H.sag.sabit)) continue; const a = 2 * Math.acos(Math.min(1, Math.abs(yerel[i][0] * mem.q[i][0] + yerel[i][1] * mem.q[i][1] + yerel[i][2] * mem.q[i][2] + yerel[i][3] * mem.q[i][3]))); if (a > sinir) yerel[i] = qara(mem.q[i], yerel[i], sinir / a); }
    const S = fk(F.P[0], yerel); F.G = S.G; F.P = S.P; }
  mem.t = t; mem.q = yerel;
  for (let i = 0; i < 22; i++) { G[i] = F.G[i]; P[i] = F.P[i]; }
  return true;
}
