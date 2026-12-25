

import { DUR, UST, BACAK, qx, qt, qe, qv, qara, top3, cik, karis, capraz, kis, ikiKemik, topuk, tabanAlt } from './iskelet.js?v=95791071350724';
const X = [1, 0, 0], Y = [0, 1, 0], T3 = (u) => { u = kis(u, 0, 1); return u * u * (3 - 2 * u); }, L1 = (a, b, t) => a + (b - a) * t, G9 = 9.81, TAM = 2 * Math.PI;
export const sar = (a) => a - Math.round(a / TAM) * TAM;         
const UZV = { sol: [10, 11, 12, 13], sag: [18, 19, 20, 21] }, OBUR = { sol: 'sag', sag: 'sol' }, IKI = ['sol', 'sag'];
export const UST_GOVDE = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 14, 15, 16, 17], KOLLAR = [6, 7, 8, 15, 14, 16];
const KEMIK = DUR.map((d, i) => (UST[i] < 0 ? [0, 0, 0] : cik(d, DUR[UST[i]])));

 
export let KLIP = null;
const YURU = ['yuru', 'hizli', 'kos'];
 
function ayakOku(kok, Q, y) {
  const [i, j, k, l] = UZV[y]; let g = Q[0], p = top3(kok, qv(g, KEMIK[i])); g = qx(g, Q[i]); const h = qv(g, X); p = top3(p, qv(g, KEMIK[j])); g = qx(g, Q[j]); p = top3(p, qv(g, KEMIK[k])); g = qx(g, Q[k]); return { T: top3(p, qv(g, KEMIK[l])), Q: g, h, pb: -2 * Math.atan2(Q[l][0], Q[l][3]) };
}
export function hareketKur(buf) {
  const n = new DataView(buf).getUint32(4, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, n))), K = {};
  for (const [ad, k] of Object.entries(h.klip)) {
    const a = new Int16Array(buf, 8 + n + k.yer, k.n * 91), c = { ...k, P: k.n - 1, kok: [], q: [] };
    for (let f = 0; f < k.n; f++) { c.kok.push([a[f * 3] / 1e4, a[f * 3 + 1] / 1e4, a[f * 3 + 2] / 1e4]); const Q = []; for (let i = 0; i < 22; i++) { const o = k.n * 3 + (f * 22 + i) * 4, m = Math.hypot(a[o], a[o + 1], a[o + 2], a[o + 3]); Q.push([a[o] / m, a[o + 1] / m, a[o + 2] / m, a[o + 3] / m]); } c.q.push(Q); }
    c.ayak = { sol: c.q.map((Q, f) => ayakOku(c.kok[f], Q, 'sol')), sag: c.q.map((Q, f) => ayakOku(c.kok[f], Q, 'sag')) }; K[ad] = c;
  }
  for (const ad of YURU) {
    const c = K[ad], [a, b, d, e] = c.bas; c.yol = (ayakAl(c, 'sol', a).T[2] - ayakAl(c, 'sol', b).T[2] + ayakAl(c, 'sag', d).T[2] - ayakAl(c, 'sag', e).T[2]) / 2; c.mL = (a + b) / 2; c.mR = (d + e) / 2; while (c.mR < c.mL) c.mR += c.P;
    c.ort = K[ad].q[0].map((q0, i) => { const s = [0, 0, 0, 0]; for (let f = 0; f < c.P; f++) { const q = c.q[f][i], d_ = q[0] * q0[0] + q[1] * q0[1] + q[2] * q0[2] + q[3] * q0[3] < 0 ? -1 : 1; for (let z = 0; z < 4; z++) s[z] += q[z] * d_; } const m = Math.hypot(...s); return s.map((v) => v / m); });
  }
  { const c = K.dur, o = (y) => { let x = 0, z = 0, a = 0; for (const f of c.ayak[y]) { x += f.T[0]; z += f.T[2]; const v = qv(f.Q, [0, 0, 1]); a += Math.atan2(v[0], v[2]); } const n_ = c.ayak[y].length; return { x: x / n_, z: z / n_, yaw: a / n_ }; }; c.yer_ = { sol: o('sol'), sag: o('sag') }; }
  KLIP = K; return K;
}
export const hareketYukle = (yol) => fetch(yol).then((r) => { if (!r.ok) throw new Error('hareket ' + r.status); return r.arrayBuffer(); }).then(hareketKur);
const kare = (c, f) => { f = c.dongu ? ((f % c.P) + c.P) % c.P : kis(f, 0, c.P - 1e-6); const i = Math.floor(f); return [i, f - i]; };
function ayakAl(c, y, f) { const [i, u] = kare(c, f), a = c.ayak[y][i], b = c.ayak[y][i + 1]; return { T: karis(a.T, b.T, u), Q: qara(a.Q, b.Q, u), h: karis(a.h, b.h, u), pb: L1(a.pb, b.pb, u) }; }
 
export function klipAl(ad, t) { const c = KLIP[ad], [i, u] = kare(c, t * c.fps), a = c.q[i], b = c.q[i + 1], q = []; for (let k = 0; k < 22; k++) q.push(qara(a[k], b[k], u)); return { kok: karis(c.kok[i], c.kok[i + 1], u), q }; }
export const klipSure = (ad) => KLIP[ad].P / KLIP[ad].fps;

 
const TAB = [[0, 1.25, .62, 1, 0, 0], [1.4, 1.067, .565, 1, 0, 0], [2.0, .90, .53, 0, 1, 0], [2.6, .755, .345, 0, 0, 1], [3.5, .705, .30, 0, 0, 1], [4.5, .665, .265, 0, 0, 1], [5.5, .625, .24, 0, 0, 1], [6.5, .585, .215, 0, 0, 1], [8, .54, .19, 0, 0, 1]];
export function yuruyus(v, on = 1) { v = kis(v, 0, 7.99); let i = 0; while (v >= TAB[i + 1][0]) i++; const a = TAB[i], b = TAB[i + 1], u = (v - a[0]) / (b[0] - a[0]), g = { v, T: L1(a[1], b[1], u) * (.62 + .38 * on), s: L1(a[2], b[2], u), w: [L1(a[3], b[3], u), L1(a[4], b[4], u), L1(a[5], b[5], u)], yol: 0 }; for (let j = 0; j < 3; j++) g.yol += g.w[j] * KLIP[YURU[j]].yol; g.k = kis(v * g.s * g.T / g.yol, 0, 1.42); return g; }
 
const onu = (K) => K.h < .3 ? 1 : kis(.35 + .65 * (K.vx * Math.sin(K.yon) + K.vz * Math.cos(K.yon)) / K.h, .2, 1);
 
export const adimi = (K) => yuruyus(K.h, onu(K));
 
export function ayakYolu(g, y, faz, on = 1) {
  let p = faz - (y === 'sol' ? 0 : .5); p -= Math.floor(p); const bas = p < g.s, u = bas ? p / g.s : (p - g.s) / (1 - g.s), o = { T: [0, 0, 0], Q: null, h: [0, 0, 0], pb: 0, bas, u }; let t = 0;
  for (let j = 0; j < 3; j++) { const w = g.w[j]; if (w < 1e-4) continue; const c = KLIP[YURU[j]], a = c.bas[y === 'sol' ? 0 : 2], b = c.bas[y === 'sol' ? 1 : 3], q = ayakAl(c, y, bas ? a + (b - a) * u : b + (a + c.P - b) * u); t += w; for (let i = 0; i < 3; i++) { o.T[i] += q.T[i] * w; o.h[i] += q.h[i] * w; } o.pb += q.pb * w; o.Q = o.Q ? qara(o.Q, q.Q, w / t) : q.Q; }
  const hz = T3((g.v - 2.6) / 3); o.T[2] = o.T[2] * g.k + .06 * hz; o.T[0] *= 1 - .22 * hz; if (!bas) o.T[1] *= 1 + .30 * hz * Math.sin(Math.PI * u); if (on < .999) {   o.Q = qara([0, 0, 0, 1], o.Q, on); o.pb *= on; if (!bas) o.T[1] = L1(.045 * Math.sin(Math.PI * u), o.T[1], on); } return o;
}
 
function govdeAl(g, faz, kol) {
  let m = faz - g.s / 2; m -= Math.floor(m); const kok = [0, 0, 0], q = []; let t = 0;
  for (let j = 0; j < 3; j++) { const w = g.w[j]; if (w < 1e-4) continue; const c = KLIP[YURU[j]], [i, u] = kare(c, m < .5 ? c.mL + (c.mR - c.mL) * 2 * m : c.mR + (c.mL + c.P - c.mR) * (2 * m - 1)), a = c.q[i], b = c.q[i + 1]; t += w; for (let z = 0; z < 3; z++) kok[z] += L1(c.kok[i][z], c.kok[i + 1][z], u) * w; for (const z of UST_GOVDE) { let r = qara(a[z], b[z], u); if (kol !== 1 && KOLLAR.includes(z)) r = qara(c.ort[z], r, kol); q[z] = q[z] ? qara(q[z], r, w / t) : r; } }
  return { kok, q };
}

 
 
export function insanYeni(x, z, yon, o = {}) {
  const K = { x, z, vx: 0, vz: 0, h: 0, yon, dy: 0, ax: 0, az: 0, faz: o.faz ?? 0, mod: 'dur', wd: 0, sa: o.sa ?? 0, tempo: o.tempo ?? 1, kol: o.kol ?? 1, durus: o.durus || KLIP.dur.yer_, comel: 0, f: { sol: {}, sag: {} }, adim: null, vur: null, kars: 0, karsH: 0 };
  for (const y of IKI) { const d = durYeri(K, y); K.f[y] = { k: d, of: [0, 0], oy: 0, u0: 0 }; } return K;
}
const don = (yaw, a, b) => [Math.cos(yaw) * a + Math.sin(yaw) * b, -Math.sin(yaw) * a + Math.cos(yaw) * b];
function durYeri(K, y) { const d = K.durus[y], r = don(K.yon, d.x, d.z); return { x: K.x + r[0], z: K.z + r[1], yaw: K.yon + d.yaw }; }
 
const YAT = .55; export const yatis = (K) => { const a = Math.hypot(K.ax, K.az), m = a > 7.5 ? 7.5 / a : 1;   const u = T3((K.h - 1.5) / 3.5), y = .42 + .58 * u, sn = Math.sin(K.yon), cs = Math.cos(K.yon), on = K.ax * sn + K.az * cs, yn = K.ax * cs - K.az * sn, f = on > 0 ? on : on * y, g = yn * y, k = m / G9 * YAT; return [(f * sn + g * cs) * k, (f * cs - g * sn) * k]; };
 
function sahada(K, q) { const h = K.h, f = h > .15 ? [K.vx / h, K.vz / h] : [Math.sin(K.yon), Math.cos(K.yon)], a = don(K.yon, q.T[0], 0), L = yatis(K); return [K.x + a[0] + f[0] * q.T[2] - L[0] * .88, K.z + a[1] + f[1] * q.T[2] - L[1] * .88]; }
 
const YETER = .48;
function evreY(K, y, g) { const F = K.f[y], o = y === 'sol' ? 0 : .5; let p = K.faz - o; p -= Math.floor(p); if (F.p0 == null) return K.faz; if (p < F.p0 - .02) { F.p0 = null; return K.faz; } return o + g.s + 1e-4 + kis((p - F.p0) / (1 - F.p0), 0, 1) * (1 - g.s - 2e-4); }
 
const erir = (F, u) => 1 - T3((u - F.u0) / Math.max(.05, .82 - F.u0));
 
const GEC = .17, tut = (F, H) => { F.ge = { Q: H.Q, T1: H.T1, pb: H.pb, t: 0 }; };
export function ayakHal(K, y, g = adimi(K)) { const H = ayakHam(K, y, g), E = K.f[y].ge; if (!E) return H; const w = 1 - T3(E.t / GEC); return { ...H, T1: L1(H.T1, E.T1, w), Q: qara(H.Q, E.Q, w), pb: L1(H.pb, E.pb, w) }; }
function ayakHam(K, y, g) {
  const F = K.f[y]; if (K.mod === 'dur') { const A = K.adim; if (A && A.y === y) { const u = T3(A.u), b = Math.sin(Math.PI * kis(A.u, 0, 1)); return { x: L1(A.a.x, A.b.x, u), z: L1(A.a.z, A.b.z, u), T1: Math.max(.002, L1(A.a.h || 0, 0, T3(A.u * 2.2)) + A.yuk * b), yaw: A.a.yaw + sar(A.b.yaw - A.a.yaw) * u, Q: qe(X, L1(A.a.e || 0, 0, T3(A.u * 1.6)) + .34 * Math.sin(Math.PI * kis(A.u * 1.35, 0, 1)) - .12 * T3((A.u - .55) / .25) * (1 - T3((A.u - .9) / .1))), h: X, pb: .10 * b, bas: false }; } return { x: F.k.x, z: F.k.z, T1: .002, yaw: F.k.yaw, Q: [0, 0, 0, 1], h: X, pb: 0, bas: true }; }
  const q = ayakYolu(g, y, evreY(K, y, g), onu(K)); if (q.bas && F.k) return { x: F.k.x, z: F.k.z, T1: q.T[1], yaw: F.k.yaw, Q: q.Q, h: q.h, pb: q.pb, bas: true, u: q.u }; const W = sahada(K, q), e = q.bas ? 0 : erir(F, q.u); return { x: W[0] + F.of[0] * e, z: W[1] + F.of[1] * e, T1: q.T[1], yaw: K.yon + F.oy * e, Q: q.Q, h: q.h, pb: q.pb, bas: false, u: q.u };
}
 
function yola(K) {
  const g = adimi(K), A = K.adim, fx = K.vx / (K.h || 1), fz = K.vz / (K.h || 1), p = (y) => (K.f[y].k.x - K.x) * fx + (K.f[y].k.z - K.z) * fz, y = A ? A.y : p('sol') < p('sag') ? 'sol' : 'sag', once = ayakHal(K, y, g), obur = ayakHal(K, OBUR[y], g), u = A ? Math.min(.8, A.u) : 0; K.mod = 'yuru'; K.f.sol.p0 = K.f.sag.p0 = null; K.faz = (y === 'sol' ? 0 : .5) + g.s + 1e-4 + u * (1 - g.s); K.faz -= Math.floor(K.faz); const F = K.f[y]; F.k = null; F.u0 = u; F.of = [0, 0]; F.oy = 0; K.adim = null; const W = ayakHal(K, y, g); F.of = [once.x - W.x, once.z - W.z]; F.oy = sar(once.yaw - K.yon); const D = K.f[OBUR[y]]; tut(F, once); tut(D, obur); if (!D.k) D.k = { x: K.x, z: K.z, yaw: K.yon };
}
 
function dursun(K) { const g = adimi(K), H = { sol: ayakHal(K, 'sol', g), sag: ayakHal(K, 'sag', g) }; K.mod = 'dur'; K.adim = null; for (const y of IKI) { const h = H[y]; tut(K.f[y], h); if (h.bas) { K.f[y].k = { x: h.x, z: h.z, yaw: h.yaw }; continue; } const e = Math.asin(kis(-qv(h.Q, [0, 0, 1])[1], -1, 1)); K.f[y].k = { x: h.x, z: h.z, yaw: h.yaw }; if (!K.adim) K.adim = { y, u: 0, sure: .30, a: { x: h.x, z: h.z, yaw: h.yaw, h: h.T1, e }, b: durYeri(K, y), yuk: .02 }; } }
 
export function insanAdim(K, dt, hx, hz, o = {}) {
  K.sa += dt; K.kars += (K.karsH - K.kars) * (1 - Math.exp(-dt / .16)); K.karsH = 0; const V = K.vur; let ax, az; for (const y of IKI) { const E = K.f[y].ge; if (E) K.f[y].ge = E.t + dt < GEC ? { ...E, t: E.t + dt } : null; }
  if (V) { V.s += dt * V.r(V.s); const p = kokYolu(V, V.s), vx = (p[0] - K.x) / dt, vz = (p[1] - K.z) / dt; ax = (vx - K.vx) / dt * .35; az = (vz - K.vz) / dt * .35; K.vx = vx; K.vz = vz; K.x = p[0]; K.z = p[1]; }
  else { let dx = hx - K.vx, dz = hz - K.vz; const m = Math.hypot(dx, dz), en = (o.ivme ?? 6) * dt; if (m > en) { dx *= en / m; dz *= en / m; } K.vx += dx; K.vz += dz; K.x += K.vx * dt; K.z += K.vz * dt; ax = dx / dt; az = dz / dt; }
  const e = Math.min(1, dt / .11); K.ax += (ax - K.ax) * e; K.az += (az - K.az) * e; K.h = Math.hypot(K.vx, K.vz);
  { const y = o.yon ?? (K.h > .5 ? Math.atan2(K.vx, K.vz) : null), d = y == null ? 0 : sar(y - K.yon), w = o.donus ?? 5.2, h = kis(d * 8, -w, w); K.dy += (h - K.dy) * Math.min(1, dt / .07); K.yon = sar(K.yon + K.dy * dt); }
  if (K.kf) K.kf = Math.abs(K.kf) < .002 ? 0 : K.kf * Math.exp(-dt / .11); if (K.mod === 'dur' && K.h > .42) { const f = K.faz; yola(K);   if (K.wd > .02) { const u = f + (K.kf || 0) - K.faz; K.kf = u - Math.round(u); } else K.kf = 0; } else if (K.mod === 'yuru' && !V && K.h < .30 && Math.hypot(hx, hz) < .32) dursun(K);
  K.wd += ((K.mod === 'yuru' ? 1 : 0) - K.wd) * Math.min(1, dt / (K.mod === 'yuru' ? .10 : .16));
  if (K.mod === 'dur') return durAdim(K, dt);
  const g = adimi(K); if (V && V.s < DIKIL) {   let f = K.faz - (V.des === 'sol' ? 0 : .5); f -= Math.floor(f); K.faz += (1 - f) * Math.min(.98, dt / (DIKIL - V.s + dt)); } else K.faz += dt / g.T * K.tempo; K.faz -= Math.floor(K.faz); for (const y of IKI) if (!(V && !V.dik && y === V.des && !K.f[y].k)) ayakKilit(K, y, g); if (V) vurAyak(K, V); return K;
}
function ayakKilit(K, y, g) { const F = K.f[y]; let q = ayakYolu(g, y, evreY(K, y, g), onu(K)); if (q.bas && F.k && q.u > .3 && Math.hypot(K.x - F.k.x, K.z - F.k.z) > YETER) { tut(F, ayakHal(K, y, g)); let p = K.faz - (y === 'sol' ? 0 : .5); F.p0 = p - Math.floor(p); q = ayakYolu(g, y, evreY(K, y, g), onu(K)); }   if (q.bas && !F.k && q.u > .3) { let p = K.faz - (y === 'sol' ? 0 : .5); F.p0 = p - Math.floor(p); q = ayakYolu(g, y, evreY(K, y, g), onu(K)); } if (q.bas) { if (!F.k) { const W = sahada(K, q); F.k = { x: W[0], z: W[1], yaw: K.yon }; F.of = [0, 0]; F.oy = 0; } } else if (F.k) { const W = sahada(K, q); F.of = [F.k.x - W[0], F.k.z - W[1]]; F.oy = sar(F.k.yaw - K.yon); F.u0 = q.u; F.k = null; } }
 
function durAdim(K, dt) {
  const A = K.adim; if (A) { A.u += dt / A.sure; const b = durYeri(K, A.y); if (A.u < .7) A.b = b; if (A.u >= 1) { K.f[A.y].k = { x: A.b.x, z: A.b.z, yaw: A.b.yaw }; K.adim = null; K.sonAdim = A.y; } return K; }
  let en = 1, y_ = null; for (const y of IKI) { const b = durYeri(K, y), k = K.f[y].k, u = Math.hypot(b.x - k.x, b.z - k.z) / (K.sonAdim && K.sonAdim !== y ? .06 : .10) + Math.abs(sar(b.yaw - k.yaw)) / (K.sonAdim && K.sonAdim !== y ? .22 : .40); if (u > en) { en = u; y_ = y; } }
  if (y_) { const k = K.f[y_].k; K.adim = { y: y_, u: 0, sure: .30, a: { ...k }, b: durYeri(K, y_), yuk: .055 }; } else K.sonAdim = null; return K;
}



export const DIKIL = -.12, INIS = .43, KOK = { dik: [.42, -.52], deg: [.36, -.25] };
const HIZLI = 1.32;                                             
const hermit = (a, va, b, vb, T, t) => { const u = kis(t / T, 0, 1), u2 = u * u, u3 = u2 * u; return a * (2 * u3 - 3 * u2 + 1) + va * T * (u3 - 2 * u2 + u) + b * (3 * u2 - 2 * u3) + vb * T * (u3 - u2); };
 
export function vurusKur(K, { B, yaw, ay, kalan, poz }) {
  const s = ay === 'sag' ? 1 : -1, yer = (a) => { const d = don(yaw, s * a[0], a[1]); return [B[0] + d[0], B[1] + d[1]]; }, ileri = [Math.sin(yaw), Math.cos(yaw)], des = OBUR[ay], tDik = kalan + DIKIL / HIZLI;
  const V = { s: DIKIL - tDik, s0: DIKIL - tDik, r: (q) => (q < DIKIL ? 1 : q < .06 ? HIZLI : 1), B, yaw, ay, des, poz, p0: [K.x, K.z], v0: [K.vx, K.vz], pd: yer(KOK.dik), pc: yer(KOK.deg), ps: yer([.17, .22]), p5: yer([.08, .46]), tDik, dik: null, indi: false, fark: [0, 0] }, vy = (h, x = 0) => { const d = don(yaw, s * x, h); return d; };
  V.vd = vy(3.1, -.5); V.vc = vy(2.0, -.55); V.vs = vy(1.35, -.4); V.v5 = vy(1.15, -.1); { const a = yer([.255, -.15]), q = qe(Y, yaw + s * -4 * Math.PI / 180), t = qv(q, KEMIK[UZV[des][3]]); V.basar = { x: a[0] + t[0], z: a[1] + t[2], yaw: yaw - s * .07 }; } K.vur = V; return V;
}
function kokYolu(V, s) {
  const H = (a, va, b, vb, T, t) => [0, 1].map((i) => hermit(a[i], va[i], b[i], vb[i], T, t)), tc = -DIKIL / HIZLI; if (s < DIKIL) return H(V.p0, V.v0, V.pd, V.vd, V.tDik, s - V.s0); if (s < 0) return H(V.pd, V.vd, V.pc, V.vc, tc, (s - DIKIL) / HIZLI); if (s < .32) { const T = .06 / HIZLI + .26, t = s < .06 ? s / HIZLI : .06 / HIZLI + s - .06; return H(V.pc, V.vc, V.ps, V.vs, T, t); } if (s < .5) return H(V.ps, V.vs, V.p5, V.v5, .18, s - .32); return [V.p5[0] + V.v5[0] * (s - .5), V.p5[1] + V.v5[1] * (s - .5)];
}
 
function vurAyak(K, V) {
  const D = K.f[V.des], F = K.f[V.ay]; if (F.k && V.s < -.09) V.kalk = V.s;  
  if (V.s >= DIKIL && !V.dik) { V.dik = true; D.p0 = null; D.k = { ...V.basar }; D.of = [0, 0]; }
  if (V.dik && V.s < INIS) { D.k = D.k || { ...V.basar }; K.faz = V.des === 'sol' ? .02 : .52; if (V.s > -.09) F.k = null; }
  if (V.s >= INIS && !V.indi) { const p = insanPoz(K).P[UZV[V.ay][3]]; F.k = { x: p[0], z: p[2], yaw: V.yaw }; F.of = [0, 0]; F.p0 = D.p0 = null; K.faz = V.ay === 'sol' ? .001 : .501; V.indi = true; }
  if (V.indi && V.s > INIS + .34) K.vur = null;
}
const aynaQ = (q) => [q[0], -q[1], -q[2], q[3]], ES = [0, 1, 2, 3, 4, 5, 14, 15, 16, 17, 18, 19, 20, 21, 6, 7, 8, 9, 10, 11, 12, 13];
 
export const aynala = (c) => ({ G: c.G.map((_, i) => aynaQ(c.G[ES[i]])), P: c.P.map((_, i) => { const p = c.P[ES[i]]; return [-p[0], p[1], p[2]]; }) });
const yerelQ = (G) => G.map((g, i) => (UST[i] < 0 ? g : qx(qt(G[UST[i]]), g)));



 
export const KARSILA = { q: null, L: [] };
export function insanPoz(K, o = {}) {
  const g = adimi(K), hz = T3((g.v - 2.4) / 2.6), wd = T3(K.wd), A = wd > .001 ? govdeAl(g, K.faz + (K.kf || 0), K.kol * (1 + .40 * hz)) : null, D = wd < .999 ? klipAl('dur', K.sa) : null, q = [], kok = A && D ? karis(D.kok, A.kok, wd) : (A || D).kok.slice(); for (const i of UST_GOVDE) q[i] = A && D ? qara(D.q[i], A.q[i], wd) : (A || D).q[i];
  const kr = K.kars > .004 && KARSILA.q ? K.kars : 0; if (kr) for (const i of KARSILA.L) q[i] = qara(q[i], KARSILA.q[i], kr);
  if (o.ust && o.ust.w > 0) { for (const i of o.ust.L || UST_GOVDE) if (i || o.ust.kokDon) q[i] = qara(q[i], o.ust.q[i], o.ust.w); if (o.ust.y != null) kok[1] += (o.ust.y - kok[1]) * o.ust.w; }
  kok[1] -= .016 * hz + K.comel + (o.comel || 0) + .065 * kr; const G = [], P = [], L = yatis(K), ya = Math.hypot(L[0], L[1]), V = K.vur, fx = Math.sin(K.yon), fz = Math.cos(K.yon), on = .05 * hz * wd + (o.egil || 0) + .20 * kr; let yat = qe([fz, 0, -fx], on); if (ya > 1e-3) yat = qx(qe([L[1] / ya, 0, -L[0] / ya], ya), yat);
  G[0] = qx(yat, qx(qe(Y, K.yon), q[0])); { const d = don(K.yon, kok[0], kok[2]); P[0] = [K.x + d[0], kok[1], K.z + d[1]]; }
   
  let C = null, w = 0, cq = null; if (V) { C = V.poz(kis(V.s, -.56, 1.15)); if (V.ay === 'sol') C = aynala(C); w = V.s < 0 ? T3((V.s - V.s0) / Math.max(.06, -.07 - V.s0)) : V.s < INIS ? 1 : 1 - T3((V.s - INIS) / .34); cq = yerelQ(C.G); const g0 = qx(qe(Y, V.yaw), C.G[0]); G[0] = qara(G[0], g0, w); P[0][1] = L1(P[0][1], C.P[0][1], w); for (const i of UST_GOVDE) if (i) q[i] = qara(q[i], cq[i], w); }
  for (const i of UST_GOVDE) if (i) { P[i] = top3(P[UST[i]], qv(G[UST[i]], KEMIK[i])); G[i] = qx(G[UST[i]], q[i]); }
  if (o.bak) basDon(G, P, o.bak, (o.bakW ?? 1));
  for (const y of IKI) {
    const [i, j, k, l] = UZV[y], b = BACAK[y], H = ayakHal(K, y, g); let x = H.x, z = H.z, t1 = H.T1, yaw = H.yaw, Q = H.Q, h = H.h, pb = H.pb, bas = H.bas, sab = false; P[i] = top3(P[0], qv(G[0], KEMIK[i]));
    if (V && y === V.des && V.s < INIS) {   const e = V.dik ? 1 : H.bas ? 0 : T3(kis((V.s - V.s0) / (DIKIL - V.s0), 0, 1)); x = L1(x, V.basar.x, e); z = L1(z, V.basar.z, e); yaw += sar(V.basar.yaw - yaw) * e; if (V.dik) { t1 = .002; Q = [0, 0, 0, 1]; pb = 0; bas = true; h = karis(h, qv(qe(Y, -yaw), qv(qe(Y, V.yaw), qv(C.G[i], X))), .8); sab = true; } }
    if (o.uzat && o.uzat.y === y && (!bas || o.uzat.zorla)) { x += o.uzat.d[0] * o.uzat.w; z += o.uzat.d[1] * o.uzat.w; if (o.uzat.yuk != null) t1 = L1(t1, o.uzat.yuk, o.uzat.w); }
    const q0 = qx(qe(Y, yaw), Q), hw = qv(qe(Y, sab ? yaw : K.yon), h), ay = topuk({ T: [x, t1, z], q: q0, parmak: pb, bas }, P[i], (b.L1 + b.L2) * .985, y); { const m = -tabanAlt(ay.q, ay.parmak, y); if (ay.p[1] < m) ay.p = [ay.p[0], m, ay.p[2]]; }
    const d = ikiKemik(b, P[i], ay.p, (u) => capraz(u, hw), .07, .02); G[i] = d.G1; G[j] = d.G2; G[k] = ay.q; G[l] = Math.abs(ay.parmak) > 1e-4 ? qx(ay.q, qe(X, -ay.parmak)) : ay.q;
    if (V && y === V.ay && w > 0 && !(V.indi && K.f[y].k)) {   const wb = V.s < 0 && V.kalk != null ? T3((V.s - V.kalk) / Math.max(.05, -.055 - V.kalk)) : w, a = [qx(qt(G[0]), G[i]), qx(qt(G[i]), G[j]), qx(qt(G[j]), G[k]), qx(qt(G[k]), G[l])]; let u = G[0]; [i, j, k, l].forEach((m, n) => { G[m] = qx(u, qara(a[n], cq[m], wb)); u = G[m]; }); }
    P[j] = top3(P[i], qv(G[i], KEMIK[j])); P[k] = top3(P[j], qv(G[j], KEMIK[k])); P[l] = top3(P[k], qv(G[k], KEMIK[l]));
  }
  return { G, P, boy: K.boy };
}
 
function basDon(G, P, hedef, w) { const g = G[3], v = cik(hedef, top3(P[4], qv(g, [0, .12, .05]))), n = Math.hypot(...v) || 1, D = qv(qt(g), v.map((a) => a / n)), y0 = Math.atan2(D[0], D[2]), yaw = kis(y0, -1.2, 1.2), pit = kis(-Math.asin(kis(D[1], -1, 1)), -.9, .75), r = (k) => qx(qe(Y, yaw * k), qe(X, pit * k)); w *= 1 - T3((Math.abs(y0) - 1.75) / 1.0);   G[4] = qara(G[4], qx(g, r(.42)), w); P[5] = top3(P[4], qv(G[4], KEMIK[5])); G[5] = qara(G[5], qx(g, r(1)), w); }
