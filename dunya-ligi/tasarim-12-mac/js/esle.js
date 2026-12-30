

import { DUR, UST, BACAK, qx, qt, qe, qv, top3, cik, kat, bir, capraz, nokta, boy, kis, ikiKemik, topuk, tabanAlt, dizYon } from './iskelet.js?v=163160239982226';
const GEN = 96, FPS = 60, TAM = 2 * Math.PI, KEM = DUR.map((d, i) => (UST[i] < 0 ? [0, 0, 0] : cik(d, DUR[UST[i]]))), ES = [0, 1, 2, 3, 4, 5, 14, 15, 16, 17, 18, 19, 20, 21, 6, 7, 8, 9, 10, 11, 12, 13], UZV = [[10, 11, 12, 13], [18, 19, 20, 21]], YN = ['sol', 'sag'];
export const HIZLAR = [.87, 1, 1.15], TAU = [.2, .4, .6], NF = 27;
const sar = (a) => a - Math.round(a / TAM) * TAM, T3 = (u) => { u = kis(u, 0, 1); return u * u * (3 - 2 * u); };
const don = (a, x, z) => [Math.cos(a) * x + Math.sin(a) * z, -Math.sin(a) * x + Math.cos(a) * z];

 
 
export const havuzKur = (buf, ayar) => { const g = havuzAdim(buf, ayar); let r; do r = g.next(); while (!r.done); return r.value; };
export function* havuzAdim(buf, ayar = {}) {
  const n0 = new DataView(buf).getUint32(4, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, n0))), ham = new Float32Array(buf.slice(8 + n0)), K = [];
  for (const [ad, k] of Object.entries(h.klip)) {
    if (ayar.haric && ayar.haric.includes(ad)) continue; const A = ham.subarray(k.yer, k.yer + k.n * GEN), M = new Float32Array(A.length);
    for (let f = 0; f < k.n; f++) { const o = f * GEN; M[o] = -A[o]; M[o + 1] = A[o + 1]; M[o + 2] = -A[o + 2]; M[o + 3] = -A[o + 3]; M[o + 4] = A[o + 4]; M[o + 5] = A[o + 5]; for (let i = 0; i < 22; i++) { const s = o + 6 + ES[i] * 4, d = o + 6 + i * 4; M[d] = A[s]; M[d + 1] = -A[s + 1]; M[d + 2] = -A[s + 2]; M[d + 3] = A[s + 3]; } M[o + 94] = A[o + 95]; M[o + 95] = A[o + 94]; }
    for (const [ek, B] of [['', A], ['~', M]]) { K.push(klipKur({ ...k, ad: ad + ek, ayna: !!ek, A: B })); yield; }
  }
   
  const G = { K, idx: [], w: null }; let say = 0; K.forEach((c, ci) => { for (let f = 0; f < c.n; f += 2) if (girilir(c, f)) for (let r = 0; r < 3; r++) { G.idx.push(ci, f, r); say++; } });
  const F = new Float32Array(say * NF), ID = new Int32Array(G.idx); for (let i = 0; i < say; i++) { if (!(i & 255)) yield; oznitelik(K[ID[i * 3]], ID[i * 3 + 1], HIZLAR[ID[i * 3 + 2]], F, i * NF); }
   
  const AG = { ...{ yol: 2.4, yon: 1.8, ayak: 1, ayakHiz: 1.2, kalca: 1 }, ...(ayar.agirlik || {}) }, GR = [[0, 6, AG.yol], [6, 12, AG.yon], [12, 18, AG.ayak], [18, 24, AG.ayakHiz], [24, 27, AG.kalca]], w = new Float32Array(NF);
  for (const [a, b, g] of GR) { let t = 0; for (let k = a; k < b; k++) { yield; let o = 0, s = 0; for (let i = 0; i < say; i++) o += F[i * NF + k]; o /= say; for (let i = 0; i < say; i++) s += (F[i * NF + k] - o) ** 2; t += s / say; } const s = Math.sqrt(t / (b - a)); for (let k = a; k < b; k++) w[k] = g / s / Math.sqrt((b - a) / 3); }
  yield; for (let i = 0; i < say; i++) for (let k = 0; k < NF; k++) F[i * NF + k] *= w[k]; yield;
  const BL = 16, nb = Math.ceil(say / BL), KU = new Float32Array(nb * NF * 2); for (let b = 0; b < nb; b++) for (let k = 0; k < NF; k++) { let a = 1e9, e = -1e9; for (let i = b * BL; i < Math.min(say, (b + 1) * BL); i++) { const v = F[i * NF + k]; if (v < a) a = v; if (v > e) e = v; } KU[(b * NF + k) * 2] = a; KU[(b * NF + k) * 2 + 1] = e; }
  const PAY = ayar.pay || {}; for (const c of K) { yield; const L = egimler(c), g = PAY[c.ad.replace('~', '')] || 0; c.pay = new Float32Array(c.n); for (let f = 0; f < c.n; f++) { let m = 0; for (let k = 0; k <= 45; k += 3) m = Math.max(m, L[c.dongu ? (f + k) % c.n : Math.min(c.n - 1, f + k)]); c.pay[f] = g + .06 * Math.max(0, L.orta - 14) + (ayar.egik ?? .2) * Math.max(0, m - 22); } } const PY = new Float32Array(say); for (let i = 0; i < say; i++) PY[i] = K[ID[i * 3]].pay[ID[i * 3 + 1]];   const BS = new Uint8Array(say); for (let i = 0; i < say; i++) { const c = K[ID[i * 3]], o = ID[i * 3 + 1] * GEN; BS[i] = c.A[o + 94] + 2 * c.A[o + 95]; }
  return Object.assign(G, { F, ID, w, KU, BL, nb, say, BS, PY, ad: Object.fromEntries(K.map((c) => [c.ad, c])) });
}
const egimler = (c) => { const L = new Float32Array(c.n), p = yeniPoz(); for (let f = 0; f < c.n; f++) { pozAl(c, f, p); let g = p.q[0], v = [0, 0, 0]; for (let i = 1; i < 5; i++) { v = top3(v, qv(g, KEM[i])); g = qx(g, p.q[i]); } L[f] = Math.acos(v[1] / boy(v)) * 57.3; } const s = [...L].sort((a, b) => a - b); L.orta = s[s.length >> 1]; return L; };
const girilir = (c, f) => (c.deg ? f > c.deg + 24 && f < c.n - 14 : c.dongu ? true : f < c.n - 12);
function klipKur(c) {
  const n = c.n, A = c.A; c.V = new Float32Array(n * 3); c.ay = new Float32Array(n * 9);    
  const P = [0, 0, 0]; for (let f = 0; f < n; f++) { const o = f * GEN + 6, k = [A[f * GEN + 3], A[f * GEN + 4], A[f * GEN + 5]]; for (let y = 0; y < 2; y++) { let g = null, p = k; for (const i of UZV[y]) { const u = UST[i], q = [A[o + i * 4], A[o + i * 4 + 1], A[o + i * 4 + 2], A[o + i * 4 + 3]]; if (g === null) g = [A[o], A[o + 1], A[o + 2], A[o + 3]]; p = top3(p, qv(g, KEM[i])); g = qx(g, q); } c.ay.set(p, f * 9 + y * 3); } c.ay.set(k, f * 9 + 6); }
   
  for (let y = 0; y < 2; y++) for (let f = 1; f < n; f++) if (!A[f * GEN + 94 + y] && A[(f - 1) * GEN + 94 + y]) { let g = f, al = true; while (g < n && !A[g * GEN + 94 + y]) { if (c.ay[g * 9 + y * 3 + 1] > .045) al = false; g++; } const vur = c.deg && Math.abs(f - c.deg) < 24; if (al && g < n && g - f <= (vur ? 14 : 6) && !(c.deg && f > c.deg + 8)) for (let k = f; k < g; k++) A[k * GEN + 94 + y] = 1; f = g; }
  c.hiz = c.dongu ? Math.hypot(A[(n - 1) * GEN] - A[0], A[(n - 1) * GEN + 1] - A[1]) / (n - 1) * FPS : 0;
  for (let f = 0; f < n; f++) { if (c.dongu) { c.V[f * 3 + 1] = c.hiz; continue; } const g = Math.min(f, n - 2), o = g * GEN, e = o + GEN, d = don(-A[o + 2], A[e] - A[o], A[e + 1] - A[o + 1]); c.V.set([d[0] * FPS, d[1] * FPS, sar(A[e + 2] - A[o + 2]) * FPS], f * 3); }
  return c;
}
 
function kokFark(c, f, g, out) {
  if (c.dongu) { out[0] = 0; out[1] = c.hiz * (g - f) / FPS; out[2] = 0; return out; } const A = c.A, son = c.n - 1, a = kokAl(c, Math.min(f, son)), gi = Math.min(g, son), b = kokAl(c, gi); let d = don(-a[2], b[0] - a[0], b[1] - a[1]), y = sar(b[2] - a[2]);
  if (g > son) { const o = Math.max(0, c.n - 4) * 3, dt = (g - Math.max(f, son)) / FPS, w = c.V[o + 2] * .5, e = don(y, c.V[o] * dt, c.V[o + 1] * dt); d = [d[0] + e[0], d[1] + e[1]]; y += w * dt; } out[0] = d[0]; out[1] = d[1]; out[2] = y; return out;
}
function kokAl(c, f) { const i = Math.min(Math.floor(f), c.n - 2), u = f - i, o = i * GEN, e = o + GEN, A = c.A; return [A[o] + (A[e] - A[o]) * u, A[o + 1] + (A[e + 1] - A[o + 1]) * u, A[o + 2] + (A[e + 2] - A[o + 2]) * u]; }
const _k = [0, 0, 0];
function oznitelik(c, f, r, F, o) {
  for (let k = 0; k < 3; k++) { kokFark(c, f, f + TAU[k] * r * FPS, _k); F[o + k * 2] = _k[0]; F[o + k * 2 + 1] = _k[1]; F[o + 6 + k * 2] = Math.sin(_k[2]); F[o + 7 + k * 2] = Math.cos(_k[2]); } durum(c, f, r, F, o + 12);
}
 
function durum(c, f, r, F, o) {
  const n = c.n, a = c.dongu ? (f - 1 + n) % n : Math.max(0, f - 1), b = c.dongu ? (f + 1) % n : Math.min(n - 1, f + 1), dt = (c.dongu ? 2 : b - a) / FPS, V = c.V, vx = V[f * 3], vz = V[f * 3 + 1], w = V[f * 3 + 2], y = c.ay;
  for (let k = 0; k < 6; k++) F[o + k] = y[f * 9 + k]; for (let j = 0; j < 3; j++) { const e = j * 3, px = y[f * 9 + e], pz = y[f * 9 + e + 2]; F[o + 6 + e] = ((y[b * 9 + e] - y[a * 9 + e]) / dt + vx + w * pz) * r; F[o + 7 + e] = (y[b * 9 + e + 1] - y[a * 9 + e + 1]) / dt * r; F[o + 8 + e] = ((y[b * 9 + e + 2] - y[a * 9 + e + 2]) / dt + vz - w * px) * r; }
}
 
export function ara(H, q, bas, basPay, kes = 1e9, ceza = null) {
  const { F, KU, nb, BL, say, BS } = H; let en = kes, ne = -1, bak = 0; const PY = H.PY;
  for (let b = 0; b < nb; b++) { let s = 0, o = b * NF * 2; for (let k = 0; k < NF; k++, o += 2) { const v = q[k], d = v < KU[o] ? KU[o] - v : v > KU[o + 1] ? v - KU[o + 1] : 0; s += d * d; if (s >= en) break; } if (s >= en) continue;
    const son = Math.min(say, (b + 1) * BL); for (let i = b * BL; i < son; i++) { const x = BS[i] ^ bas; let m = x ? (x === 3 ? 2 : 1) * basPay : 0, p = i * NF; m += PY[i]; if (ceza) m += ceza(i); for (let k = 0; k < NF && m < en; k++) { const d = q[k] - F[p + k]; m += d * d; } bak++; if (m < en) { en = m; ne = i; } } }
  return [ne, en, bak];
}

 
const LN = 4 * Math.LN2 / 2;
const yayla = (x, v, i, y, e, dt) => { const j = v[i] + x[i] * y; x[i] = e * (x[i] + j * dt); v[i] = e * (v[i] - j * y * dt); };
const qvek = (q) => { let [x, y, z, w] = q; if (w < 0) { x = -x; y = -y; z = -z; w = -w; } const s = Math.hypot(x, y, z); if (s < 1e-9) return [2 * x, 2 * y, 2 * z]; const a = 2 * Math.atan2(s, w) / s; return [x * a, y * a, z * a]; };
const vekq = (x, y, z) => { const a = Math.hypot(x, y, z); if (a < 1e-9) return [x / 2, y / 2, z / 2, 1]; const s = Math.sin(a / 2) / a; return [x * s, y * s, z * s, Math.cos(a / 2)]; };
const yeniPoz = () => ({ k: [0, 0, 0], q: Array.from({ length: 22 }, () => [0, 0, 0, 1]), b: [0, 0] });
function pozAl(c, f, o) {
  let i = Math.floor(f), u = f - i, j; if (c.dongu) { i = ((i % c.n) + c.n) % c.n; j = (i + 1) % c.n; } else { if (f >= c.n - 1) { i = c.n - 2; u = 1; } if (f < 0) { i = 0; u = 0; } j = i + 1; } const A = c.A, a = i * GEN, b = j * GEN; for (let k = 0; k < 3; k++) o.k[k] = A[a + 3 + k] + (A[b + 3 + k] - A[a + 3 + k]) * u;
  for (let k = 0; k < 22; k++) { const p = a + 6 + k * 4, r = b + 6 + k * 4, d = A[p] * A[r] + A[p + 1] * A[r + 1] + A[p + 2] * A[r + 2] + A[p + 3] * A[r + 3], v = 1 - u, w = d < 0 ? -u : u, q = o.q[k], x = A[p] * v + A[r] * w, y = A[p + 1] * v + A[r + 1] * w, z = A[p + 2] * v + A[r + 2] * w, t = A[p + 3] * v + A[r + 3] * w, m = 1 / Math.sqrt(x * x + y * y + z * z + t * t); q[0] = x * m; q[1] = y * m; q[2] = z * m; q[3] = t * m; }
  const e = u < .5 ? a : b; o.b[0] = A[e + 94]; o.b[1] = A[e + 95]; return o;
}

const AYA = [[12, 13], [20, 21]].map(([a, b]) => [cik(top3(DUR[a], [0, -.045, -.03]), DUR[a]), cik(top3(DUR[b], [0, .045, .05]), DUR[a])]);
 
export class Esle {
  constructor(H, kisi = {}) { this.H = H; this.k = { tohum: kisi.tohum ?? 0 }; this.Y = { ara: .1, tut: .22, soY: .085, soA: .055, basPay: 1.5, sur: .6, art: .7, govUy: .06, govHiz: .8, ikiYum: .03, ucusPay: .8, basisPay: .05, ayakYar: .12, savur: .025, savT: .02, dizHiz: 16, ...(kisi.ayar || {}) }; this.t = null; this.yo = null; this.p0 = yeniPoz(); this.p1 = yeniPoz(); this.pa = yeniPoz(); this.pb = yeniPoz(); this.q = new Float32Array(NF); this.kF = new Float32Array(NF); this.kullan = null; }
  basla(t, iz) {
    this.t = t; const p = iz(t); this.x = p[0]; this.z = p[1]; this.yaw = p[2]; this.c = this.H.ad.dur; this.f = 40 + 500 * this.k.tohum; this.r = 1; this.sx = new Float64Array(69); this.sv = new Float64Array(69); this.ay = [0, 1].map(() => ({ kil: false, L: [0, 0, 0], x: [0, 0, 0], v: [0, 0, 0], on: null, cik: null })); this.sayac = { ara: 0, gecis: 0, bak: 0, duz: [0, 0], L: [] }; this.araT = 0; this.gecT = -9; this.vur = null; this.bas = [0, 0];
    const v = Math.hypot(iz(t + .05)[0] - p[0], iz(t + .05)[1] - p[1]) / .05; this.sorgu(t, iz, true); if (v > .5) { const [i] = ara(this.H, this.q, 0, 0); this.c = this.H.K[this.H.ID[i * 3]]; this.f = this.H.ID[i * 3 + 1]; } this.basX = 0; this.basY = 0; this.ilk = true;
  }
   
  sorgu(t, iz) { const q = this.q, w = this.H.w; for (let k = 0; k < 3; k++) { const p = iz(t + TAU[k]), d = don(-this.yaw, p[0] - this.x, p[1] - this.z), a = sar(p[2] - this.yaw); q[k * 2] = d[0]; q[k * 2 + 1] = d[1]; q[6 + k * 2] = Math.sin(a); q[7 + k * 2] = Math.cos(a); } durum(this.c, this.kare(), this.r, q, 12); for (let k = 0; k < NF; k++) q[k] *= w[k]; }
  kare() { const f = Math.round(this.f); return this.c.dongu ? ((f % this.c.n) + this.c.n) % this.c.n : kis(f, 0, this.c.n - 1); }
   
  gec(c2, f2, r2) {
    const a = this.p0, b = this.p1, c = this.pa, d = this.pb, h = 1 / FPS, x = this.sx, v = this.sv; pozAl(this.c, this.f, a); pozAl(this.c, this.f + this.r, b); pozAl(c2, f2, c); pozAl(c2, f2 + r2, d); const V1 = kokFark(this.c, this.f, this.f + this.r, [0, 0, 0]), V2 = kokFark(c2, f2, f2 + r2, [0, 0, 0]);
    for (let k = 0; k < 22; k++) { const o = 3 + k * 3, of = vekq(x[o], x[o + 1], x[o + 2]), g1 = qx(of, a.q[k]), y = qvek(qx(g1, qt(c.q[k]))), w1 = qvek(qx(b.q[k], qt(a.q[k]))), w2 = qvek(qx(d.q[k], qt(c.q[k]))); for (let e = 0; e < 3; e++) { x[o + e] = y[e]; v[o + e] += (w1[e] - w2[e]) / h; } }
    for (let e = 0; e < 3; e++) { x[e] += a.k[e] - c.k[e]; v[e] += (b.k[e] - a.k[e] - d.k[e] + c.k[e]) / h + (e === 1 ? 0 : (V1[e >> 1] - V2[e >> 1]) / h); }
    this.gecT = this.t; this.c = c2; this.f = f2; this.r = r2; this.sayac.gecis++; this.sayac.L.push([+this.t.toFixed(2), c2.ad, Math.round(f2), +r2.toFixed(2)]);
  }
   
  vurKur(e) {
    const H = this.H, ad = e.tur === 'sut' ? 'c11_01' : 'c10_03', c = H.ad[ad + (e.ayak === 'sol' ? '~' : '')]; if (!c) return null; const n = c.deg; pozAl(c, n, this.pa); const m = this.ayakOrta(c, n, e.ayak), m1 = this.ayakOrta(c, n - 2, e.ayak), kd = kokFark(c, n - 2, n, [0, 0, 0]), o = don(-kd[2], m1[0] - kd[0], m1[2] - kd[1]), a = Math.atan2(m[0] - o[0], m[2] - o[1]);    
    const yaw = e.yon - a, d = don(yaw, m[0], m[2]), uz = this.topUzak(c, n, e.ayak, a), x = e.top[0] - Math.sin(e.yon) * uz - d[0], z = e.top[2] - Math.cos(e.yon) * uz - d[1]; return { e, c, x, z, yaw, r: 1, gir: null };
  }
  ayakOrta(c, f, ayak) { const j = ayak === 'sol' ? 0 : 1; const p = pozAl(c, f, this.pb); let g = p.q[0], y = p.k, B = null; for (const i of UZV[j]) { y = top3(y, qv(g, KEM[i])); g = qx(g, p.q[i]); if (i === UZV[j][2]) B = y; } return [B[0] * .4 + y[0] * .6, B[1] * .4 + y[1] * .6, B[2] * .4 + y[2] * .6]; }
   
  topUzak(c, f, ayak, a) { const j = ayak === 'sol' ? 0 : 1, p = pozAl(c, f, this.pb), y = YN[j], [A0, A1] = AYA[j]; let g = p.q[0], q = p.k; for (const i of UZV[j].slice(0, 3)) { q = top3(q, qv(g, KEM[i])); g = qx(g, p.q[i]); } const u = top3(q, qv(g, A0)), v = top3(q, qv(g, A1)), m = this.ayakOrta(c, f, ayak), w = cik(v, u); let en = .155, em = 9; for (let r = .05; r < .34; r += .002) { const T = [m[0] + Math.sin(a) * r, .11, m[2] + Math.cos(a) * r], k = kis(nokta(cik(T, u), w) / nokta(w, w), 0, 1), h = Math.abs(boy(cik(T, top3(u, kat(w, k)))) - .158); if (h < em) { em = h; en = r; } } return en; }
  vurYol(V, t) { const f = V.c.deg + (t - V.e.t) * V.r * FPS, a = kokAl(V.c, V.c.deg), b = kokAl(V.c, kis(f, 0, V.c.n - 1)), d = don(V.yaw - a[2], b[0] - a[0], b[1] - a[1]); return [V.x + d[0], V.z + d[1], V.yaw + sar(b[2] - a[2])]; }
   
  vurAra(V, t) {
    const H = this.H, w = H.w, A = this.kF, B = this.q; let en = 1e9; for (let te = t; te < V.e.t - .42; te += 1 / 30) for (const r of [.88, 1, 1.14]) { const f = V.c.deg - (V.e.t - te) * r * FPS; if (f < 2) continue; const g = this.f + (te - t) * this.r * FPS; if (!this.c.dongu && g > this.c.n - 2) continue; durum(this.c, this.c.dongu ? Math.round(g) % this.c.n : Math.round(g), this.r, A, 12); durum(V.c, Math.round(f), r, B, 12); let m = 0; for (let k = 12; k < NF; k++) m += ((A[k] - B[k]) * w[k]) ** 2; V.r = r; const Y = this.vurYol(V, te), Z = this.iz(te); m += (Y[0] - Z[0]) ** 2 * 6 + (Y[1] - Z[1]) ** 2 * 6 + sar(Y[2] - Z[2]) ** 2 * 3; if (m < en) { en = m; V.te = te; V.tr = r; } } V.m = en;
  }
  adim(dt, D) {
    const t = D.t, iz0 = D.iz, H = this.H, iz = (this.iz = (u) => { let p = iz0(u); const y = this.yo, V = this.vur; if (V && V.gir === null) { const a = Math.max(V.e.t - 1.5, V.e.t - V.c.deg / FPS), k = T3((u - a) / .8); if (k > 0) { const q = this.vurYol(V, u); p = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + sar(q[2] - p[2]) * k]; } } if (!y) return p; const w = 1 - T3((u - y.t) / 1.3); return [p[0] + y.d[0] * w, p[1] + y.d[1] * w, p[2] + y.d[2] * w]; });     if (this.t === null || t < this.t || t - this.t > .3) this.basla(t, iz); else this.t = t; const S = this.sayac;
     
    if (this.vur && t > this.vur.e.t + .42) { if (this.vur.gir !== null) { const p = iz0(t); this.yo = { t, d: [this.x - p[0], this.z - p[1], sar(this.yaw - p[2])] }; } this.vur = null; } if (this.yo && t > this.yo.t + 1.3) this.yo = null; if (!this.vur && D.olaylar) { const e = D.olaylar.find((o) => (o.tur === 'pas' || o.tur === 'sut') && o.t - t < 1.8 && o.t - t > .5); if (e) this.vur = this.vurKur(e); } if (this.vur && this.vur.te === undefined && this.vur.e.t - t < 1.1) this.vurAra(this.vur, t);
    const V = this.vur, vurda = V && V.gir !== null; if (V && !vurda && V.te !== undefined && t >= V.te - 1e-6) { V.r = V.tr; this.gec(V.c, V.c.deg - (V.e.t - t + dt) * V.r * FPS, V.r); const y = this.vurYol(V, t); V.of = [this.x - y[0], this.z - y[1], sar(this.yaw - y[2])]; V.gir = t; }
    const vu = V && V.gir !== null;
     
    this.araT -= dt; const c = this.c, bit = !c.dongu && this.f > c.n - 1 - 4; if (!vu && (this.araT <= 0 || bit)) {
      const s0 = this.araT; this.araT = this.Y.ara; this.sorgu(t, iz); const F = H.F, bas = (this.bas[0] ? 1 : 0) + (this.bas[1] ? 2 : 0); let suan = 1e9; if (!bit && !(c.deg && this.f < c.deg + 24)) { for (const r of HIZLAR) { oznitelik(c, this.kare(), r, this.kF, 0); let m = 0; for (let k = 0; k < 12; k++) { const d = this.q[k] - this.kF[k] * H.w[k]; m += d * d; } if (m < suan) suan = m; } suan += c.pay[this.kare()]; }
      const [i, m, bak] = ara(H, this.q, bas, this.Y.basPay, suan * this.Y.sur - this.Y.art * (this.t - this.gecT < this.Y.tut ? 6 : 1), this.kullan); S.ara++; S.bak += bak; S.mal = suan; if (i >= 0) { const c2 = H.K[H.ID[i * 3]], f2 = H.ID[i * 3 + 1], r2 = HIZLAR[H.ID[i * 3 + 2]]; if (bit || c2 !== c || Math.abs(sarF(c, f2 - this.f)) > 6) this.gec(c2, f2, r2); }
    }
     
    { const c = this.c, f0 = this.f, f1 = vu ? c.deg - (V.e.t - t) * V.r * FPS : f0 + this.r * FPS * dt, k = kokFark(c, f0, f1, _k), d = don(this.yaw, k[0], k[1]); this.f = c.dongu ? f1 % c.n : Math.min(f1, c.n - 1); this.x += d[0]; this.z += d[1]; this.yaw += k[2]; }
    pozAl(this.c, this.f, this.p0); this.bas = [this.p0.b[0], this.p0.b[1]];
    if (vu) { const y = this.vurYol(V, t), u = 1 - T3((t - V.gir) / Math.max(.2, V.e.t - .08 - V.gir)); this.x = y[0] + V.of[0] * u; this.z = y[1] + V.of[1] * u; this.yaw = y[2] + V.of[2] * u; }
    else {  
      const Y = this.Y, P = iz(t), P1 = iz(t + .05), ex = P[0] - this.x, ez = P[1] - this.z, ey = sar(P[2] - this.yaw), n = Math.hypot(ex, ez), f = this.kare(), cv = Math.hypot(this.c.V[f * 3], this.c.V[f * 3 + 1]) * this.r, ucus = !this.bas[0] && !this.bas[1], vm = (ucus ? Y.ucusPay : Y.basisPay) * cv + .03 + Math.max(0, n - (Y.uzak ?? .2)) * (Y.cek ?? 8)  , a = 1 - Math.exp(-dt / .16), m = Math.min(a, vm * dt / (n || 1)); this.x += ex * m; this.z += ez * m;
      const w = kis(ey * (1 - Math.exp(-dt / .18)), -(ucus ? 3 : .7) * dt, (ucus ? 3 : .7) * dt), j = this.ay.findIndex((q, i) => this.bas[i] && q.kil); if (j >= 0) { const L = this.ay[j].L, d = don(w, this.x - L[0], this.z - L[2]); this.x = L[0] + d[0]; this.z = L[2] + d[1]; } this.yaw += w;
       
      const c = this.c, vf = [Math.sin(this.yaw), Math.cos(this.yaw)], cx = c.V[f * 3], cz = c.V[f * 3 + 1], cv0 = Math.hypot(cx, cz); let h = 1; if (cv0 > .6) { const dw = don(this.yaw, cx / cv0, cz / cv0); h = kis((((P1[0] - P[0]) / .05 + ex * 1.6) * dw[0] + ((P1[1] - P[1]) / .05 + ez * 1.6) * dw[1]) / cv0, .86, 1.15); } this.r += (h - this.r) * (1 - Math.exp(-dt / .12));
    }
    return (this.poz = this.pozla(dt, D));
  }
  pozla(dt, D) {
    const p = this.p0, x = this.sx, v = this.sv, y = LN / this.Y.soY, e = Math.exp(-y * dt); for (let i = 0; i < 69; i++) yayla(x, v, i, y, e, dt); const G = new Array(22), P = new Array(22), k = don(this.yaw, p.k[0] + x[0], p.k[2] + x[2]); P[0] = [this.x + k[0], p.k[1] + x[1], this.z + k[1]];
    for (let i = 0; i < 22; i++) { const o = 3 + i * 3, q = qx(vekq(x[o], x[o + 1], x[o + 2]), p.q[i]); if (i === 0) { G[0] = qx([0, Math.sin(this.yaw / 2), 0, Math.cos(this.yaw / 2)], q); continue; } const u = UST[i]; P[i] = top3(P[u], qv(G[u], KEM[i])); G[i] = qx(G[u], q); }
     
    { let sx = 0, sz = 0, n = 0; for (let j = 0; j < 2; j++) { const S = this.ay[j]; if (S.kil && this.bas[j]) { const T = P[UZV[j][3]]; sx += S.L[0] - T[0]; sz += S.L[2] - T[2]; n++; } } if (n && !(this.vur && this.vur.gir !== null)) { const a = (1 - Math.exp(-dt / this.Y.govUy)) / n, m = Math.hypot(sx, sz) * a, k = Math.min(1, this.Y.govHiz * dt / (m || 1)) * a; sx *= k; sz *= k; this.x += sx; this.z += sz; for (const p of P) { p[0] += sx; p[2] += sz; } } }
    this.bakis(G, P, dt, D); if (!this.Y.ayaksiz) for (let j = 0; j < 2; j++) this.ayak(G, P, j, dt); this.ilk = false; return { G, P };
  }
   
  bakis(G, P, dt, D) { let a = 0, b = 0; if (D.bak) { const d = cik(D.bak, P[5]), o = qv(G[3], [0, 0, 1]); a = kis(sar(Math.atan2(d[0], d[2]) - Math.atan2(o[0], o[2])), -.8, .8) * .8; b = kis(Math.atan2(-d[1], Math.hypot(d[0], d[2])), -.1, .6) * .55; } else { const q = this.iz(this.t + .35); a = kis(sar(q[2] - this.yaw), -.7, .7) * .5; } const w = 1 - Math.exp(-dt / .14); this.basX += (a - this.basX) * w; this.basY += (b - this.basY) * w; const r = (k) => qe([0, 1, 0], this.basX * k), s = qe(qv(G[3], [1, 0, 0]), this.basY * .5); G[4] = qx(s, qx(r(.45), G[4])); P[5] = top3(P[4], qv(G[4], KEM[5])); G[5] = qx(s, qx(s, qx(r(1), G[5]))); }
   
  ayak(G, P, j, dt) {
    const [a, b, c, d] = UZV[j], S = this.ay[j], y = YN[j], T = P[d], vh = S.on ? kat(cik(T, S.on), 1 / dt) : [0, 0, 0], vy = Math.hypot(vh[0], vh[2]), bas = (this.bas[j] && T[1] < (S.kil ? .055 : .045)) || (T[1] < .03 && vy < (S.kil ? 1.3 : .85)) ? 1 : 0; S.on = T.slice(); let H;    
    const yy = LN / this.Y.soA, ee = Math.exp(-yy * dt);
    if (S.kil && (!bas || Math.hypot(S.L[0] - T[0], S.L[2] - T[2]) > this.Y.ayakYar)) { S.kil = false; S.x = cik(S.cik, T); S.v = [-vh[0], -vh[1], -vh[2]]; S.kop = bas; }
    if (!bas || (S.kop && vy < .5)) S.kop = false; for (let i = 0; i < 3; i++) yayla(S.x, S.v, i, yy, ee, dt); H = top3(T, S.x);
    if (bas && !S.kil && !S.kop) { const o = S.cik; S.kil = true; S.L = o ? [H[0], H[1], H[2]] : H.slice(); }
    if (S.kil) { S.L[1] += (kis(T[1], .004, .045) - S.L[1]) * (1 - Math.exp(-dt / .025)); H = S.L.slice(); S.x = cik(H, T); S.v = [0, 0, 0]; }
    let Q = G[c], pr = Math.max(0, qvek(qx(qt(G[c]), G[d]))[0] * -1); const al = [H[0] - T[0], 0, H[2] - T[2]]; this.sayac.duz[j] = S.kil ? Math.hypot(...al) * 100 : 0; H[1] = Math.max(H[1], .002);
     
    { const is = S.kil || (this.vur && this.vur.gir !== null) ? 0 : Math.max(0, .018 + this.Y.savur * kis((vy - .8) / 2, 0, 1) - H[1]) * (vy > .8 ? 1 : 0), al = S.al || 0; S.al = al + (is - al) * (1 - Math.exp(-dt / (is > al ? this.Y.savT : .05))); if (S.al > 1e-4 && !S.kil) H = [H[0], H[1] + S.al, H[2]]; }
    const o = BACAK[y], uz = (o.L1 + o.L2) * .992; let ek = S.ek || 0; if (!S.kil && ek > 1e-4) { Q = qx(Q, qe([1, 0, 0], ek)); pr += ek; } let s = topuk({ T: H, q: Q, parmak: pr, bas: S.kil }, P[a], uz, y); { const h = S.kil ? s.parmak - pr : 0; S.ek = S.kil ? ek + (h - ek) * (h > ek ? 1 : 1 - Math.exp(-dt / .04)) : ek * Math.exp(-dt / .045); } { const m = -tabanAlt(s.q, s.parmak, y); if (s.p[1] < m) s.p = [s.p[0], m, s.p[2]]; } if (boy(cik(s.p, P[c])) > 5e-4) { const w = bir(cik(s.p, P[a])), kn = cik(P[b], P[a]), kd = cik(kn, kat(w, nokta(kn, w))), dz = dizYon(kd, w, qv(G[a], [0, 0, 1])), r = ikiKemik(o, P[a], s.p, dz, null, this.Y.ikiYum, S.diz, this.Y.dizHiz * dt), dn = (g, A, B) => { const m = capraz(A, B), n = boy(m), t = Math.atan2(n, nokta(A, B)); return n < 1e-9 ? g : qx(qe(kat(m, 1 / n), t), g); }; const e1 = cik(r.E, P[a]), e2 = cik(r.U, r.E); G[a] = dn(G[a], kn, e1); const g2 = dn(G[b], cik(P[c], P[b]), e2); G[b] = g2; P[b] = r.E; P[c] = r.U; S.diz = r.p; } else S.diz = null;
    G[c] = s.q; P[d] = top3(P[c], qv(G[c], KEM[d])); S.cik = P[d].slice();
  }
}
const sarF = (c, d) => (c.dongu ? d - Math.round(d / c.n) * c.n : d);
