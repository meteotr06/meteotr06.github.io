

import { hayatKur } from './hayat.js?v=46167438648147';
import { kafaKur, kafaPoz } from './kafa.js?v=46167438648147';
import { DUR, UST, BACAK, NO, qx, qt, qe, qv, qara, qaci, top3, cik, kat, nokta, boy, bir, karis, capraz, kis, ikiKemik, topuk, tabanAlt, dizYon } from './iskelet.js?v=46167438648147';
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], TAM = 2 * Math.PI, G9 = 9.81, L1 = (a, b, t) => a + (b - a) * t, T3 = (u) => { u = kis(u, 0, 1); return u * u * (3 - 2 * u); }, kes = (v) => v - Math.floor(v);
export const sar = (a) => a - Math.round(a / TAM) * TAM;
const UZV = { sol: [10, 11, 12, 13], sag: [18, 19, 20, 21] }, OBUR = { sol: 'sag', sag: 'sol' }, IKI = ['sol', 'sag'], EV = { sol: 0, sag: .5 };
const USTG = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 14, 15, 16, 17], SOLK = [6, 7, 8, 9], KOLLAR = [6, 7, 8, 9, 14, 15, 16, 17], KEMIK = DUR.map((d, i) => (UST[i] < 0 ? [0, 0, 0] : cik(d, DUR[UST[i]])));
const don = (a, x, z) => [Math.cos(a) * x + Math.sin(a) * z, -Math.sin(a) * x + Math.cos(a) * z];
const ES = [0, 1, 2, 3, 4, 5, 14, 15, 16, 17, 18, 19, 20, 21, 6, 7, 8, 9, 10, 11, 12, 13], aynaQ = (q) => [q[0], -q[1], -q[2], q[3]];

 
export let KLIP = null;
const BASYOL = .90;
export const RITIM = 1.25;                                      
 
function ayakOku(kok, Q, y) { const [i, j, k, l] = UZV[y]; let g = Q[0], p = top3(kok, qv(g, KEMIK[i])); g = qx(g, Q[i]); const h = qv(g, X); p = top3(p, qv(g, KEMIK[j])); g = qx(g, Q[j]); p = top3(p, qv(g, KEMIK[k])); g = qx(g, Q[k]); return { T: top3(p, qv(g, KEMIK[l])), Q: g, h, pb: -2 * Math.atan2(Q[l][0], Q[l][3]) }; }
const DONGU = ['yuru', 'hizli', 'hafif', 'kos', 'depar1', 'depar2'];
export function hareketKur(buf) {
  const n = new DataView(buf).getUint32(4, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, n))), K = {}; if (h.bicim !== 'HRK2') throw new Error('hareket: biçim HRK2 değil');
  for (const [ad, k] of Object.entries(h.klip)) {
    const a = new Int16Array(buf, 8 + n + k.yer, k.n * 93), c = { ...k, P: k.n - 1, kok: [], yol: [], q: [] }, o1 = k.n * 3, o2 = k.n * 5;
    for (let f = 0; f < k.n; f++) { c.kok.push([a[f * 3] / 1e4, a[f * 3 + 1] / 1e4, a[f * 3 + 2] / 1e4]); c.yol.push([a[o1 + f * 2] / 1e3, a[o1 + f * 2 + 1] / 1e3]); const Q = []; for (let i = 0; i < 22; i++) { const o = o2 + (f * 22 + i) * 4, m = Math.hypot(a[o], a[o + 1], a[o + 2], a[o + 3]); Q.push([a[o] / m, a[o + 1] / m, a[o + 2] / m, a[o + 3] / m]); } c.q.push(Q); }
    K[ad] = c;
  }
  for (const c of Object.values(K)) { c.kokM = egV(c, c.kok); c.qM = egDizi(c, c.q); }
  for (const ad of [...DONGU, 'dur']) { const c = K[ad]; c.ayak = {}; c.ayakM = {}; for (const y of IKI) { const L = c.ayak[y] = c.q.map((Q, f) => ayakOku(c.kok[f], Q, y)); c.ayakM[y] = { T: egV(c, L.map((x) => x.T)), h: egV(c, L.map((x) => x.h)), Q: egQ(c, L.map((x) => x.Q)) }; } }
  for (const ad of DONGU) {
    const c = K[ad]; c.b = { sol: c.bas[0], sag: c.bas[1] }; c.T = c.P / c.fps; c.s = (c.bas[0][1] + c.bas[1][1]) / 2 / c.P; const z = {}; for (const y of IKI) { const [a, l] = c.b[y], A = ayakAl(c, y, a).T, B = ayakAl(c, y, a + l).T; z[y] = [A, B]; }
    c.yolu = (z.sol[0][2] - z.sol[1][2] + z.sag[0][2] - z.sag[1][2]) / 2; c.zOrta = (z.sol[0][2] + z.sol[1][2] + z.sag[0][2] + z.sag[1][2]) / 4; c.mL = c.b.sol[0] + c.b.sol[1] / 2; c.mR = c.b.sag[0] + c.b.sag[1] / 2; while (c.mR < c.mL) c.mR += c.P; while (c.mR > c.mL + c.P) c.mR -= c.P;
    c.ort = c.q[0].map((q0, i) => { const s = [0, 0, 0, 0]; for (let f = 0; f < c.P; f++) { const q = c.q[f][i], d = q[0] * q0[0] + q[1] * q0[1] + q[2] * q0[2] + q[3] * q0[3] < 0 ? -1 : 1; for (let e = 0; e < 4; e++) s[e] += q[e] * d; } const m = Math.hypot(...s); return s.map((v) => v / m); });
  }
  { const c = K.dur; c.yer_ = {}; for (const y of IKI) { let x = 0, z = 0, a = 0; const n_ = c.ayak[y].length; for (const f of c.ayak[y]) { x += f.T[0]; z += f.T[2]; const v = qv(f.Q, Z); a += Math.atan2(v[0], v[2]); } c.yer_[y] = { x: x / n_, z: z / n_, yaw: a / n_ }; } }
  for (const ad of ['pas', 'sut']) { K[ad].ayna = K[ad].q.map((Q) => ES.map((e) => aynaQ(Q[e]))); K[ad].aynaM = egDizi(K[ad], K[ad].ayna); }
  KLIP = K; return K;
}
export const hareketYukle = (yol) => fetch(yol).then((r) => { if (!r.ok) throw new Error('hareket ' + r.status); return r.arrayBuffer(); }).then(hareketKur);
const kare = (c, f) => { f = c.dongu ? ((f % c.P) + c.P) % c.P : kis(f, 0, c.P - 1e-6); const i = Math.floor(f); return [i, f - i]; };
const yak = (a, b, u) => { const d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], v = 1 - u, w = d < 0 ? -u : u, x = a[0] * v + b[0] * w, y = a[1] * v + b[1] * w, z = a[2] * v + b[2] * w, t = a[3] * v + b[3] * w, m = 1 / Math.sqrt(x * x + y * y + z * z + t * t); return [x * m, y * m, z * m, t * m]; };    
 
const he = (a, ma, b, mb, u) => { const u2 = u * u, u3 = u2 * u, A = 2 * u3 - 3 * u2 + 1, B = u3 - 2 * u2 + u, C = 3 * u2 - 2 * u3, D = u3 - u2; return [a[0] * A + ma[0] * B + b[0] * C + mb[0] * D, a[1] * A + ma[1] * B + b[1] * C + mb[1] * D, a[2] * A + ma[2] * B + b[2] * C + mb[2] * D]; };
const yakH = (a, ma, b, mb, u) => { const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1, u2 = u * u, u3 = u2 * u, A = 2 * u3 - 3 * u2 + 1, B = u3 - 2 * u2 + u, C = (3 * u2 - 2 * u3) * s, D = (u3 - u2) * s, x = a[0] * A + ma[0] * B + b[0] * C + mb[0] * D, y = a[1] * A + ma[1] * B + b[1] * C + mb[1] * D, z = a[2] * A + ma[2] * B + b[2] * C + mb[2] * D, t = a[3] * A + ma[3] * B + b[3] * C + mb[3] * D, m = 1 / Math.sqrt(x * x + y * y + z * z + t * t); return [x * m, y * m, z * m, t * m]; };
const komsu = (c, f) => { const N = c.P; return c.dongu ? [f === 0 ? N - 1 : f - 1, f === N ? 1 : f + 1, .5] : [Math.max(0, f - 1), Math.min(N, f + 1), f === 0 || f === N ? 1 : .5]; };
const egV = (c, L) => L.map((_, f) => { const [o, n, k] = komsu(c, f); return L[f].map((_, e) => (L[n][e] - L[o][e]) * k); });
const egQ = (c, L) => L.map((q, f) => { const [o, n, k] = komsu(c, f), dn = (r) => (r[0] * q[0] + r[1] * q[1] + r[2] * q[2] + r[3] * q[3] < 0 ? -1 : 1), a = L[o], b = L[n], x = dn(a), y = dn(b); return [0, 1, 2, 3].map((e) => (b[e] * y - a[e] * x) * k); });
const egDizi = (c, D) => { const K = []; for (let k = 0; k < 22; k++) K.push(egQ(c, D.map((Q) => Q[k]))); return D.map((_, f) => K.map((L) => L[f])); };
function ayakAl(c, y, f) { const [i, u] = kare(c, f), a = c.ayak[y][i], b = c.ayak[y][i + 1], m = c.ayakM[y], n = i + 1; return { T: he(a.T, m.T[i], b.T, m.T[n], u), Q: yakH(a.Q, m.Q[i], b.Q, m.Q[n], u), h: he(a.h, m.h[i], b.h, m.h[n], u), pb: L1(a.pb, b.pb, u) }; }
const pozAl = (c, f, dizi = c.q) => { const [i, u] = kare(c, f), a = dizi[i], b = dizi[i + 1], M = dizi === c.q ? c.qM : c.aynaM, m = M[i], n = M[i + 1], q = []; for (let k = 0; k < 22; k++) q.push(yakH(a[k], m[k], b[k], n[k], u)); return { kok: he(c.kok[i], c.kokM[i], c.kok[i + 1], c.kokM[i + 1], u), q }; };
 
export const klipAl = (ad, t) => { const c = KLIP[ad]; return pozAl(c, t * c.fps); };
export const klipSure = (ad) => KLIP[ad].P / KLIP[ad].fps;
const kafaKlip = (ad) => { const c = KLIP[ad]; return { to: c.to, ld: c.ld, n: c.n, fps: c.fps, al: (f) => pozAl(c, f) }; };

 
 
let DURAK = null;
function duraklar(dep) {
  if (!DURAK) DURAK = {}; if (DURAK[dep]) return DURAK[dep]; const K = KLIP, D = (v, T, s, w) => ({ v, T, s, w }), d = K[dep], son = 7.6;
  return (DURAK[dep] = [D(0, 1.24, .64, { yuru: 1 }), ...['yuru', 'hizli', 'hafif', 'kos', dep].map((a) => D(K[a].hiz, K[a].T, K[a].s, { [a]: 1 })), D(son, d.T / 1.13, d.s * .92, { [dep]: 1 }), D(9.4, d.T / RITIM, d.s * .84, { [dep]: 1 })]);
}
 
export function yuruyus(v, on = 1, dep = 'depar1') {
  const D = duraklar(dep); v = kis(v, 0, 9.39); let i = 0; while (v >= D[i + 1].v) i++; const a = D[i], b = D[i + 1], u = (v - a.v) / (b.v - a.v), g = { v, T: L1(a.T, b.T, u) * (.62 + .38 * on), s: L1(a.s, b.s, u), w: [], yolu: 0, zO: 0 };
  for (const [ad, x] of [...Object.entries(a.w).map(([k, q]) => [k, q * (1 - u)]), ...Object.entries(b.w).map(([k, q]) => [k, q * u])]) { if (x < 1e-4) continue; const e = g.w.find((q) => q[0] === ad); if (e) e[1] += x; else g.w.push([ad, x]); }
  for (const [ad, x] of g.w) { g.yolu += x * KLIP[ad].yolu; g.zO += x * KLIP[ad].zOrta; } g.s = Math.min(g.s, BASYOL / Math.max(.1, v * g.T));   g.k = kis(v * g.s * g.T / g.yolu, 0, 1.45); return g;
}
 
function ayakYolu(g, y, bas, u, on) {
  const o = { T: [0, 0, 0], Q: null, h: [0, 0, 0], pb: 0 }; let t = 0;
  for (const [ad, w] of g.w) { const c = KLIP[ad], [a, l] = c.b[y], q = ayakAl(c, y, bas ? a + l * u : a + l + (c.P - l) * u); t += w; for (let i = 0; i < 3; i++) { o.T[i] += q.T[i] * w; o.h[i] += q.h[i] * w; } o.pb += q.pb * w; o.Q = o.Q ? qara(o.Q, q.Q, w / t) : q.Q; }
  o.T[2] *= g.k; if (on < .999) { o.Q = qara([0, 0, 0, 1], o.Q, on); o.pb *= on; if (!bas) o.T[1] = L1(.045 * Math.sin(Math.PI * u), o.T[1], on); } return o;
}
 
function govdeAl(g, faz, kol) {
  let m = kes(faz - g.s / 2); const kok = [0, 0, 0], q = []; let t = 0;
  for (const [ad, w] of g.w) { const c = KLIP[ad], [i, u] = kare(c, m < .5 ? c.mL + (c.mR - c.mL) * 2 * m : c.mR + (c.mL + c.P - c.mR) * (2 * m - 1)), a = c.q[i], b = c.q[i + 1], ma = c.qM[i], mb = c.qM[i + 1], kk = he(c.kok[i], c.kokM[i], c.kok[i + 1], c.kokM[i + 1], u); t += w; for (let z = 0; z < 3; z++) kok[z] += kk[z] * w; for (const z of USTG) { let r = yakH(a[z], ma[z], b[z], mb[z], u); if (kol !== 1 && KOLLAR.includes(z)) r = qara(c.ort[z], r, kol); q[z] = q[z] ? qara(q[z], r, w / t) : r; } }
  return { kok, q };
}

 
export const DIK = .115, INIS = .34, KALK = .29;                
const RT = .11, RA = .048;                                      
const AYA = { sol: [cik(top3(DUR[12], [0, -.045, -.03]), DUR[12]), cik(top3(DUR[13], [0, .045, .05]), DUR[12])], sag: [cik(top3(DUR[20], [0, -.045, -.03]), DUR[20]), cik(top3(DUR[21], [0, .045, .05]), DUR[20])] };
 
export function ayakTop(c, y, B) { const k = UZV[y][2], a = top3(c.P[k], qv(c.G[k], AYA[y][0])), b = top3(c.P[k], qv(c.G[k], AYA[y][1])), d = cik(b, a), t = kis(nokta(cik(B, a), d) / nokta(d, d), 0, 1); return boy(cik(B, top3(a, kat(d, t)))) - RT - RA; }
 
function olayKur(b, o, serbest) {
  const e = { ...o, ay: o.ayak || 'sag', ay0: o.ayak || 'sag', itme: o.itme ?? o.yon, vur: o.tur === 'pas' || o.tur === 'sut' }, p = b.hamYer(o.t), v = b.hamHiz(o.t), hz = Math.hypot(v[0], v[1]); e.B = o.top; e.dikS = kis(DIK - (hz - 2.5) * .014, .07, DIK); e.gen = o.tur === 'sut' ? 1 : .62 + .25 * (o.guc ?? .5); e.klip = o.tur === 'sut' ? 'sut' : 'pas'; e.fren = [0, 0]; e.kay = [0, 0];
  const s = e.ay === 'sag' ? 1 : -1, il = [Math.sin(o.yon), Math.cos(o.yon)], sa = [-il[1], il[0]], r = [o.top[0] - p[0], o.top[2] - p[1]];  
  if (e.vur) {
    const one = r[0] * il[0] + r[1] * il[1], yan = (r[0] * sa[0] + r[1] * sa[1]) * s, dO = one - kis(one, .12, L1(.32, .20, kis((hz - 2) / 3, 0, 1))), dY = yan - kis(yan, .30, .46); e.kay = [il[0] * dO + sa[0] * dY * s, il[1] * dO + sa[1] * dY * s]; e.uzak = Math.hypot(...e.kay); const m = Math.min(1, .45 / (e.uzak || 1)); e.kay = e.kay.map((q) => q * m);
    e.yaw = o.yon + kis(sar(p[2] - o.yon) * .4, -.34, .34); const A = kis((hz - 1.8) * .045, 0, .13); e.fren = hz > .1 ? [v[0] / hz * A, v[1] / hz * A] : [0, 0];
     
    const c = KLIP[e.klip], q = don(e.yaw, c.destek[0] * s, c.destek[2]); const dx = p[0] + e.kay[0] + q[0] - o.top[0], dz = p[1] + e.kay[1] + q[1] - o.top[2], f0 = kis(dx * il[0] + dz * il[1], .015, L1(.115, .05, kis((hz - 2) / 3, 0, 1))), w0 = kis(-(dx * sa[0] + dz * sa[1]) * s, .19, .30), yw = o.yon + s * .10, T = b.D.topIz; let en = 1e9;
    for (let w = .19; w < .345; w += .03) for (let f = -.03; f < .13; f += .03) { const x = o.top[0] + il[0] * f - sa[0] * w * s, z = o.top[2] + il[1] * f - sa[1] * w * s; let m = Math.abs(w - w0) + Math.abs(f - f0); if (T) for (let t = o.t - e.dikS; t <= o.t + .001; t += .015) { const c = T(t), a = Math.sin(yw), h = Math.cos(yw), l = kis((c[0] - x) * a + (c[2] - z) * h, -.17, .06); m += 6 * Math.max(0, .17 - Math.hypot(c[0] - x - a * l, c[2] - z - h * l)); } if (m < en) { en = m; e.dik = { x, z, yaw: yw }; } }
  } else { const f = [Math.sin(p[2]), Math.cos(p[2])], g = [-f[1], f[0]], one = r[0] * f[0] + r[1] * f[1], yan = r[0] * g[0] + r[1] * g[1]; e.yan0 = yan; {   const ix = Math.sin(e.itme), iz = Math.cos(e.itme), a = ix * f[0] + iz * f[1], c = ix * g[0] + iz * g[1]; if (a < .2) { const a2 = Math.max(-.30, a * .35), c2 = Math.sign(c || 1) * Math.max(.6, Math.abs(c)), n = Math.hypot(a2, c2); e.itme = Math.atan2((a2 * f[0] + c2 * g[0]) / n, (a2 * f[1] + c2 * g[1]) / n); e.yanda = -Math.sign(c || 1); } } const fr = Math.sin(e.itme) * f[0] + Math.cos(e.itme) * f[1], dO = one - kis(one, .20 + .15 * fr, .46 + .15 * fr), dY = yan - kis(yan, -.26, .26); e.kay = [f[0] * dO + g[0] * dY, f[1] * dO + g[1] * dY]; e.uzak = Math.hypot(...e.kay); const m = Math.min(1, .40 / (e.uzak || 1)); e.kay = e.kay.map((q) => q * m); }
  return e;
}



const SON_Y = 2 * Math.LN2 / .1, dlog = (q) => { const s = q[3] < 0 ? -1 : 1, n = Math.hypot(q[0], q[1], q[2]); if (n < 1e-9) return [0, 0, 0]; const k = 2 * Math.atan2(n, q[3] * s) / n * s; return [q[0] * k, q[1] * k, q[2] * k]; }, dexp = (v) => { const a = Math.hypot(v[0], v[1], v[2]); if (a < 1e-9) return [0, 0, 0, 1]; const k = Math.sin(a / 2) / a; return [v[0] * k, v[1] * k, v[2] * k, Math.cos(a / 2)]; };
const son3 = (x, v, dt) => { const e = Math.exp(-SON_Y * dt); for (let i = 0; i < 3; i++) { const j = v[i] + x[i] * SON_Y; x[i] = e * (x[i] + j * dt); v[i] = e * (v[i] - j * SON_Y * dt); } };
class Gecis {
  constructor(L) { this.L = L; this.o = null; this.w = null; this.hal = 0; }
  sur(q, dt, degisti) { const L = this.L, o = this.o; if (!(dt > 0 && dt < .06) || !o) { this.o = Object.fromEntries(L.map((i) => [i, q[i]])); this.k = this.o; this.w = null; this.hal = 0; return; }
    const yeni = {}, ham = Object.fromEntries(L.map((i) => [i, q[i]])), sinir = 14; if (degisti && this.w) { for (const i of L) yeni[i] = qx(o[i], dexp(this.w[i].map((v) => v * dt))); this.hal = 1; }
    else if (this.hal === 1) { this.x = {}; this.v = {}; for (const i of L) { this.x[i] = dlog(qx(qt(this.k[i]), o[i])); const w = dlog(qx(qt(this.k[i]), q[i])), v = this.w[i].map((a, e) => a - w[e] / dt), n = Math.hypot(...v); this.v[i] = n > sinir ? v.map((a) => a * sinir / n) : v; } this.t = 0; this.hal = 2; }
    if (this.hal === 2) { this.t += dt; let en = 0; for (const i of L) { son3(this.x[i], this.v[i], dt); en = Math.max(en, Math.abs(this.x[i][0]), Math.abs(this.x[i][1]), Math.abs(this.x[i][2])); yeni[i] = qx(q[i], dexp(this.x[i])); } if (this.t > .9 || en < .002 && this.t > .2) this.hal = 0; }
    this.w = {}; for (const i of L) { const n = yeni[i] || q[i]; this.w[i] = dlog(qx(qt(o[i]), n)).map((v) => v / dt); yeni[i] = n; q[i] = n; } this.o = yeni; this.k = ham; }
}


export const ARA = 1 / (+(globalThis.process?.env?.ARA) || 30);
const top4 = (a, b, c, d, w) => { const w0 = w[0], w1 = w[1], w2 = w[2], w3 = w[3], x = a[0] * w0 + b[0] * w1 + c[0] * w2 + d[0] * w3, y = a[1] * w0 + b[1] * w1 + c[1] * w2 + d[1] * w3, z = a[2] * w0 + b[2] * w1 + c[2] * w2 + d[2] * w3, t = a[3] * w0 + b[3] * w1 + c[3] * w2 + d[3] * w3, m = 1 / Math.sqrt(x * x + y * y + z * z + t * t); return [x * m, y * m, z * m, t * m]; };
  const hiza = (q, r) => (r && q[0] * r[0] + q[1] * r[1] + q[2] * r[2] + q[3] * r[3] < 0 ? [-q[0], -q[1], -q[2], -q[3]] : q), UCLAR = [12, 13, 20, 21];
const nok4 = (K, i, w) => { const a = K[0].P[i], b = K[1].P[i], c = K[2].P[i], d = K[3].P[i], w0 = w[0], w1 = w[1], w2 = w[2], w3 = w[3]; return [a[0] * w0 + b[0] * w1 + c[0] * w2 + d[0] * w3, a[1] * w0 + b[1] * w1 + c[1] * w2 + d[1] * w3, a[2] * w0 + b[2] * w1 + c[2] * w2 + d[2] * w3]; };
export class Akis {
   
  constructor(g, son, D) { this.g = g; this.son = son; this.D = D; this.K = []; }
  coz(t, dt) { const g = this.g; g.adim(dt, this.D(t)); const p = this.son(), o = this.K[this.K.length - 1], L = [], U = []; for (const i of USTG) L[i] = hiza(i ? qx(qt(p.G[UST[i]]), p.G[i]) : p.G[0], o && o.L[i]); for (const i of UCLAR) U[i] = hiza(p.G[i], o && o.U[i]); return { t, U, P: p.P, L, x: p, bas: { sol: g.ayak.sol.bas, sag: g.ayak.sag.bas }, vur: { sol: this.vur('sol', t), sag: this.vur('sag', t) } }; }
  vur(y, t) { let m = 0; for (const e of this.g.kf || []) if (t > e.tto - .4 && t < e.tld + .4) m = Math.max(m, T3((t - e.tto + .4) / .1) * (1 - T3((t - e.tld - .3) / .1)));   for (const e of this.g.ol || []) if (e.ay === y) m = Math.max(m, 1 - T3((Math.abs(t - e.t) - .03) / .06)); return m; }
  al(t, bastan = false) { const K = this.K; if (bastan || !K.length || t < K[1].t - 1e-6 || t > K[2].t + .25) { K.length = 0; this.g.t = null; const a = this.coz(t, 0); K.push(a, { ...a }); K.push(this.coz(t + ARA, ARA)); K.push(this.coz(t + 2 * ARA, ARA));   K[0].t = t - ARA; }
    while (t >= K[2].t - 1e-6) { K.shift(); K.push(this.coz(K[2].t + ARA, ARA)); }
    const [a, b, c, d] = K, u = kis((t - b.t) / ARA, 0, 1), u2 = u * u, u3 = u2 * u, w = [(1 - u) * (1 - u) * (1 - u) / 6, (3 * u3 - 6 * u2 + 4) / 6, (-3 * u3 + 3 * u2 + 3 * u + 1) / 6, u3 / 6], cr = [(-u3 + 2 * u2 - u) / 2, (3 * u3 - 5 * u2 + 2) / 2, (-3 * u3 + 4 * u2 + u) / 2, (u3 - u2) / 2], v = { sol: L1(b.vur.sol, c.vur.sol, u), sag: L1(b.vur.sag, c.vur.sag, u) };
    if (Math.hypot(b.P[0][0] - c.P[0][0], b.P[0][2] - c.P[0][2]) > .4) return (u < .5 ? b : c).x;
    const G = [], P = [nok4(K, 0, w)]; G[0] = top4(a.L[0], b.L[0], c.L[0], d.L[0], w); for (const i of USTG) if (i) { const p = UST[i]; P[i] = top3(P[p], qv(G[p], KEMIK[i])); G[i] = qx(G[p], top4(a.L[i], b.L[i], c.L[i], d.L[i], w)); }
    for (const y of IKI) { const [i, j, k, l] = UZV[y], m = v[y], z = m > 0 ? w.map((x, n) => x + (cr[n] - x) * m) : w, h = nok4(K, k, z), kal = (P[i] = top3(P[0], qv(G[0], KEMIK[i]))), diz = nok4(K, j, w), yn = bir(cik(h, kal)), dn = cik(diz, kal), kp = bir(dizYon(cik(dn, kat(yn, nokta(dn, yn))), yn, top3(kat(qv(b.x.G[i], [0, 0, 1]), 1 - u), kat(qv(c.x.G[i], [0, 0, 1]), u)))), r = ikiKemik(BACAK[y], kal, h, kp, .05, .004); G[i] = r.G1; G[j] = r.G2; P[j] = top3(kal, qv(G[i], KEMIK[j])); P[k] = top3(P[j], qv(G[j], KEMIK[k])); G[k] = top4(a.U[k], b.U[k], c.U[k], d.U[k], z); G[l] = top4(a.U[l], b.U[l], c.U[l], d.U[l], z); if (h[1] < .22) {   const pr = Math.max(0, 2 * Math.atan2(-(qx(qt(G[k]), G[l]))[0], (qx(qt(G[k]), G[l]))[3])), al = P[k][1] + tabanAlt(G[k], pr, y); if (al < -.001) { const e = ikiKemik(BACAK[y], kal, top3(P[k], [0, -al, 0]), kp, .05, .004); G[i] = e.G1; G[j] = e.G2; P[j] = top3(kal, qv(G[i], KEMIK[j])); P[k] = top3(P[j], qv(G[j], KEMIK[k])); } } P[l] = top3(P[k], qv(G[k], KEMIK[l])); }
    this.basili = { sol: a.bas.sol && b.bas.sol && c.bas.sol && d.bas.sol, sag: a.bas.sag && b.bas.sag && c.bas.sag && d.bas.sag }; return { ...b.x, G, P }; }
}

 
const GEC = .16, UZAK = .50, YAT = .72;
class Govde {
  constructor(iskelet, kisi = {}) {
    if (!KLIP) throw new Error('govde: önce hareketYukle/hareketKur'); const h = kisi.tohum ?? 0, r = (k) => kes(h * k + .137 * k); this.k = { faz: r(1.7), sik: .975 + .05 * r(5.3), kol: .88 + .26 * r(7.7), dep: r(3.1) < .5 ? 'depar1' : 'depar2', dik: (r(9.1) - .5) * .07, gec: .07 + .06 * r(4.7), sa: 11 * r(2.3) };
    this.boy = kisi.boy;   this.u = kisi.uzun || kisi.boy || 1; this.kf = []; this.kfB = new Map(); this.bag = bagla(iskelet); this.t = null; this.poz = null; this.ol = []; this.olKay = null; this.D = {}; this.izg = new Map();
  }
   
  ham(t) { if (this.iz) return this.iz(t); const S = this.S, d = kis(t - S.t, -.3, .35); return [S.x + S.vx * d, S.z + S.vz * d, S.yon]; }
  hamYer(t) { return this.ham(t); }
  hamHiz(t) { const a = this.ham(t - .04), b = this.ham(t + .04); return [(b[0] - a[0]) / .08, (b[1] - a[1]) / .08]; }
   
  yer(t) {
    const p = this.ham(t); let x = p[0], z = p[1]; for (const e of this.ol) { const u = t - e.t; if (u < -.75 || u > 1) continue; const w = u < -.06 ? T3((u + .75) / .69) : 1 - T3((u - .06) / .94); x += e.kay[0] * w; z += e.kay[1] * w; if (e.vur) { const f = u < -.18 ? T3((u + .75) / .57) : u < .24 ? 1 - 2 * T3((u + .18) / .42) : -1 + T3((u - .24) / .76); x += e.fren[0] * f; z += e.fren[1] * f; } } for (const e of this.kf) { const w = e.W(t); if (w > 0) { const q = e.des(t); x += (q[0] - x) * w; z += (q[1] - z) * w; } } return [x, z, p[2]];
  }
   
  ileri(t) { const i = Math.round(t * 120), g = i / 120; let K = this.izg.get(i); if (!K) { if (this.izg.size > 6000) this.izg.clear(); K = this.kinH(g); if (this.iz) this.izg.set(i, K); } const d = t - g; return { ...K, t, x: K.x + K.vx * d, z: K.z + K.vz * d }; }
  kin(t) { const c = this.onb; return c && c.t === t ? c : (this.onb = this.kinH(t)); }
  kinH(t) {
    const h = .045, H = .11, p = this.yer(t), a = this.yer(t - h), b = this.yer(t + h), A = this.yer(t - H), B = this.yer(t + H), vx = (b[0] - a[0]) / (2 * h), vz = (b[1] - a[1]) / (2 * h), v = Math.hypot(vx, vz), ax = (B[0] - 2 * p[0] + A[0]) / (H * H), az = (B[1] - 2 * p[1] + A[1]) / (H * H), yon = p[2], sn = Math.sin(yon), cs = Math.cos(yon), f = v > .12 ? [vx / v, vz / v] : [sn, cs];
    const on = v < .3 ? 1 : kis(.35 + .65 * (f[0] * sn + f[1] * cs), .2, 1), m = Math.hypot(ax, az), k = (m > 7 ? 7 / m : 1) / G9 * YAT, g = T3((v - .8) / 3), il = (ax * sn + az * cs) * k, ya = (ax * cs - az * sn) * k * (.35 + .65 * g), i2 = il > 0 ? il : il * (.55 + .45 * g); return { t, x: p[0], z: p[1], yon, vx, vz, v, f, on, L: [i2 * sn + ya * cs, i2 * cs - ya * sn] };
  }
  yuru(K) { return K.yg || (K.yg = yuruyus(K.v, K.on, this.k.dep)); }
   
  saha(K, q) { const a = don(K.yon, q.T[0], 0); return [K.x + a[0] + K.f[0] * q.T[2] - K.L[0] * .86, K.z + a[1] + K.f[1] * q.T[2] - K.L[1] * .86]; }
  evre(y) { return kes(this.faz - EV[y]); }
   
  durYeri(K, y) { const d = KLIP.dur.yer_[y], g = 1 + .5 * (this.haz || 0), h = kes(this.k.sa * .7137 + .19), on = (h < .5 ? 'sol' : 'sag') === y ? 1 : -1, p = (.03 + .045 * kes(h * 7.3)) * on, r = don(K.yon, d.x * g * (1 + .22 * kes(h * 3.7)), d.z + p); return { x: K.x + r[0], z: K.z + r[1], yaw: K.yon + d.yaw + (on > 0 ? (y === 'sol' ? 1 : -1) * (.10 + .16 * kes(h * 5.1)) : 0) }; }
   
  dinlen(dt) { const D = this.din || (this.din = { w: 0, sn: 0 }), dur = this.mod === 'dur' && !this.vurus && this.haz < .3; if (this.atla) {   this.atla = false; D.sn = 0; if (dur && this.iz) { const a = this.iz(this.t); for (let u = .25; u <= 5; u += .25) { const b = this.iz(this.t - u); if (!(Math.hypot(a[0] - b[0], a[1] - b[1]) < .15)) break; D.sn = u; } } D.w = dur ? T3((D.sn - .1) / .6) * (1 - this.haz / .3) : 0; } D.sn = dur ? D.sn + dt : 0; const h = dur ? T3((D.sn - .1) / .6) * (1 - this.haz / .3) : 0; D.w += (h - D.w) * (1 - Math.exp(-dt / (h < D.w ? .12 : .30))); if (dt > .25) D.w = h;
    const n = kes(this.k.sa * .7137 + .19), P = 11 + 9 * kes(n * 9.7), f = Math.sin(TAM * (this.t / P + n)) * 3.2; D.yan = f / Math.sqrt(1 + f * f); const b = !this.iz?.kal   && kes(n * 13.9) < .38 ? T3((D.sn - 1.6 - 2 * n) / .7) : 0; D.bel = b * D.w; return D; }
   
  inis(K, y, g) {
    const p = this.evre(y), kal = (1 - p) / this.hizF, tI = this.t + kal, e = this.vurus; if (e && y !== e.ay && this.t < e.t - e.dikS + .001 && tI > e.t - e.dikS - .2) return { ...e.dik, t: e.t - e.dikS };
    const tO = tI + g.s / this.hizF * .5, M = this.ileri(tO), gm = this.yuru(M), q = ayakYolu(gm, y, true, .5, M.on), a = don(M.yon, q.T[0], 0), z = gm.zO * gm.k * .4, S = this.ileri(tI); let x = M.x + a[0] + M.f[0] * z - M.L[0] * .86, w = M.z + a[1] + M.f[1] * z - M.L[1] * .86; { const E = this.ileri(tI + g.s / this.hizF), b = (x - E.x) * E.f[0] + (w - E.z) * E.f[1]; if (b < -.45) { x -= E.f[0] * (b + .45); w -= E.f[1] * (b + .45); } } const d = Math.hypot(x - S.x, w - S.z); if (d > .47) { x = S.x + (x - S.x) * .47 / d; w = S.z + (w - S.z) * .47 / d; }
    for (const u of [.02, .07, .12]) [x, w] = this.kacin(x, w, M.yon, y, tI + u); return { x, z: w, yaw: M.yon, t: tI };
  }
   
  kacin(x, z, yaw, y, t) {
    const T = this.D.topIz; if (!T || !this.ol.length) return [x, z]; const p = T(t), cx = x - Math.sin(yaw) * .06, cz = z - Math.cos(yaw) * .06, dx = cx - p[0], dz = cz - p[2]; if (p[1] > .4 || dx * dx + dz * dz > .16) return [x, z]; let g = 1; for (const e of this.ol) if (e.ay === y) { const u = t - e.t; g *= e.vur ? (u > -.3 && u < .2 ? 0 : 1) : 1 - (u < 0 ? T3((u + .16) / .08) : 1 - T3((u - .01) / .05)); } if (g <= 0) return [x, z];
    const f = [Math.sin(yaw), Math.cos(yaw)], s = y === 'sol' ? 1 : -1, l = [f[1] * s, -f[0] * s], il = dx * f[0] + dz * f[1], yn = dx * l[0] + dz * l[1], R = .185, ist = R * Math.sqrt(Math.max(0, 1 - (il / .27) ** 2)), i0 = Math.max(0, ist - yn) * g, it = i0 * (1 - T3((i0 - .20) / .14)); return [x + l[0] * it, z + l[1] * it];
  }
   
  hal(K, y, g) { const H = this.halHam(K, y, g), E = this.f[y].ge; if (!E) return H; const w = 1 - T3(E.t / GEC); return { ...H, T1: L1(H.T1, E.T1, w), Q: qara(H.Q, E.Q, w), pb: L1(H.pb, E.pb, w), h: karis(H.h, E.h, w) }; }
  halHam(K, y, g) {
    const F = this.f[y];
    if (this.mod === 'dur') { const A = F.adim; if (A) { const u = T3(A.u), s = Math.sin(Math.PI * kis(A.u, 0, 1)); return { x: L1(A.a.x, A.b.x, u), z: L1(A.a.z, A.b.z, u), yaw: A.a.yaw + sar(A.b.yaw - A.a.yaw) * u, T1: .002 + A.yuk * s, Q: qe(X, .34 * Math.sin(Math.PI * kis(A.u * 1.35, 0, 1)) - .12 * T3((A.u - .55) / .25) * (1 - T3((A.u - .9) / .1))), h: X, pb: .1 * s, bas: false }; } return { x: F.k.x, z: F.k.z, yaw: F.k.yaw, T1: .002, Q: [0, 0, 0, 1], h: X, pb: 0, bas: true }; }
    const p = this.evre(y); if (F.k) { const q = ayakYolu(g, y, true, kis(p / g.s, 0, 1), K.on); return { x: F.k.x, z: F.k.z, yaw: F.k.yaw, T1: q.T[1], Q: q.Q, h: q.h, pb: q.pb, bas: true }; }
    const u = p < F.p0 - .02 ? 1 : kis((p - F.p0) / (1 - F.p0), 0, 1), q = ayakYolu(g, y, false, u, K.on), W = this.saha(K, q), I = F.in, u1 = T3((u - .02) / .96); let x = W[0] + F.of[0] * (1 - u1), z = W[1] + F.of[1] * (1 - u1), yaw = K.yon + F.oy * (1 - u1); if (I) { x += I.e[0] * u1; z += I.e[1] * u1; yaw += I.ey * u1; } {   const D = (1 - F.p0) / Math.max(this.hizF, .3), h1 = u * (1 - u) * (1 - u) * D, h2 = u * u * (u - 1) * D; if (F.vk) { x += F.vk[0] * h1; z += F.vk[1] * h1; } if (I && I.v) { x += I.v[0] * h2; z += I.v[1] * h2; } } { const o = (x - K.x) * K.f[0] + (z - K.z) * K.f[1], n = o > .47 ? o - .47 - .10 * (1 - Math.exp(-(o - .47) / .10)) : 0; x -= K.f[0] * n; z -= K.f[1] * n; } return { x, z, yaw, T1: q.T[1], Q: q.Q, h: q.h, pb: q.pb, bas: false, u };
  }
  tut(y, H) { this.f[y].ge = { Q: H.Q, T1: H.T1, pb: H.pb, h: H.h, t: 0 }; }
  ucHiz(y, t, ters) {   const F = this.f[y], d = 1 / 120, D = (1 - F.p0) / Math.max(this.hizF, .3), k = Math.min(.5, d / D), t1 = ters ? t - d : t, A = this.ileri(t1), B = this.ileri(t1 + d), a = this.saha(A, ayakYolu(this.yuru(A), y, false, ters ? 1 - k : 0, A.on)), b = this.saha(B, ayakYolu(this.yuru(B), y, false, ters ? 1 : k, B.on)), v = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], n = Math.hypot(v[0], v[1]), m = n > 4 ? 4 / n : 1; return [-v[0] * m, -v[1] * m]; }
  kaldir(K, y, g, yum = false) { const F = this.f[y], yerde = !!F.k, H = this.hal(K, y, g), p = this.evre(y); F.ek = F.ekS ? { a: F.ekS, t: 0 } : null; F.p0 = Math.min(p, .97); F.k = null; F.in = null; F.adim = null; F.of = [0, 0]; F.oy = 0; if (yum) this.tut(y, H); const W = this.halHam(K, y, g); F.of = [H.x - W.x, H.z - W.z]; F.oy = sar(H.yaw - K.yon); F.kalk = this.t; F.vk = yerde ? this.ucHiz(y, this.t, false) : null; }
   
  planla(K, y, g) { const F = this.f[y], P = this.inis(K, y, g), S = this.ileri(P.t), gs = this.yuru(S), q = ayakYolu(gs, y, false, 1, S.on), W = this.saha(S, q); F.in = { e: [P.x - W[0], P.z - W[1]], ey: sar(P.yaw - S.yon), v: this.ucHiz(y, P.t, true), P }; }
   
  basla(t) {
    this.t = t; this.onb = null; const K = this.kin(t); this.faz = this.k.faz; this.hizF = 1; this.wd = 0; this.f = {}; this.gz = null; this.qSon = null; this.gzIste = false; this.basY = 0; this.basP = 0; this.haz = 0; this.vurus = null; this.dokun = null;
    if (K.v < .35) { this.mod = 'dur'; for (const y of IKI) this.f[y] = { k: this.durYeri(K, y) }; return; }
    this.mod = 'yuru'; this.wd = 1; const g = this.yuru(K); this.hizF = 1 / g.T; for (const y of IKI) { const p = this.evre(y), F = (this.f[y] = { of: [0, 0], oy: 0, p0: g.s }); if (p < g.s) { const u = p / g.s, m = (.5 - u) * g.s * g.T, M = this.kin(t + m), q = ayakYolu(this.yuru(M), y, true, .5, M.on); q.T[2] = g.zO * g.k; const W = this.saha(M, q); F.k = { x: W[0], z: W[1], yaw: M.yon }; } }
  }
   
  tempo(K) {
    const t = this.t, dog = this.k.sik / this.yuru(K).T, V = this.vurus; this.sira = null; if (V && t >= V.t - V.dikS && t < V.t + INIS) return .5 / (V.dikS + INIS); let e = null; for (const q of this.ol) if (q.an > t + 1e-6 && q.an - t < 2.6 && (!e || q.an < e.an)) e = q; if (!e) return dog;
    const b0 = V && t >= V.t - V.dikS && t < V.t + INIS ? V.t + INIS : t, N = this.cevrim(b0, e.an); if (N < .01) return dog; let d = e.evre - (this.faz + N); d -= Math.round(d); if (e.yonu == null) e.yonu = d; else if (Math.abs(d - e.yonu) > .5) d += Math.sign(e.yonu - d); const m = kis(1 + d / N, .55, 1.7); this.sira = { e, m }; return dog * m;
  }
   
  cevrim(a, b) { if (b <= a) return 0; const n = Math.max(1, Math.ceil((b - a) / .06)), dt = (b - a) / n; let N = 0; for (let i = 0; i < n; i++) { const M = this.ileri(a + (i + .5) * dt); N += dt * this.k.sik / this.yuru(M).T; } return N; }
   
  dizi() {
    const O = [...this.ol].sort((a, b) => a.t - b.t); let S = [{ m: 0, son: null, L: [] }];
    for (const e of O) {
      e.an = e.vur ? e.t - e.dikS : e.t; const C = []; for (const ay of e.vur || !e.serbest ? [e.ay] : IKI) { const c = (ay === e.ay0 ? 0 : e.ad === 'surme' ? .012 : .05) + (e.yanda && e.yanda !== (ay === 'sag' ? 1 : -1) ? .06 : 0) + .10 * Math.max(0, (e.yan0 || 0) * (ay === 'sag' ? -1 : 1) - .06); if (e.vur) C.push([ay, EV[OBUR[ay]], c]); else for (const q of [.22, .28, .33, .37]) C.push([ay, EV[ay] + .5 + q, c + .4 * (q - .32) ** 2]); }
      const Y = []; for (const [ay, ev, c] of C) { let en = null; for (const s of S) { let m = s.m + c; if (s.son) { const p = s.son, bas = p.e.vur ? p.e.t + INIS : p.e.t, f0 = p.e.vur ? EV[p.ay] : p.ev, dur_ = e.an - bas; if (dur_ < 2.6) { const N = Math.max(.02, this.cevrim(bas, e.an)); let d = ev - (f0 + N); d -= Math.round(d); m += (d / Math.max(.15, N)) ** 2 * Math.min(1, N * 2); if (dur_ < 0) m += 4; } } if (!en || m < en.m) en = { m, son: { e, ay, ev }, L: [...s.L, [ay, ev]] }; } Y.push(en); } S = Y;
    }
    const B = S.reduce((a, b) => (b.m < a.m ? b : a)); O.forEach((e, i) => { [e.ay, e.evre] = B.L[i]; });
  }
  olayIsle(L) { if (L === this.olKay) return; this.olKay = L; const eski = this.ol; this.kf = (L || []).filter((o) => o.tur === 'kafa').map((o) => kafaKur(o, (x) => this.ham(x), this.u, kafaKlip)); this.kfB.clear(); this.ol = (L || []).filter((o) => o.tur !== 'kafa').map((o) => eski.find((q) => q.kay_ === o) || Object.assign(olayKur(this, o, o.serbest), { kay_: o })); this.onb = null; this.izg.clear(); if (this.ol.length) this.dizi(); }
   
  kafaIsle(G, P) { for (const e of this.kf) { let m = this.kfB.get(e); if (!m) this.kfB.set(e, (m = {})); kafaPoz(e, this.t, G, P, m, this.D.topIz); } }
   
  kucuk(dt, sonuncu = true) {
    this.t += dt; this.onb = null; const t = this.t, K = this.kin(t); for (const y of IKI) { const E = this.f[y].ge; if (E) { E.t += dt; if (E.t >= GEC) this.f[y].ge = null; } const e = this.f[y].ek; if (e) { e.t += dt; if (e.t >= .14) this.f[y].ek = null; } }
    this.vurus = this.ol.find((e) => e.vur && t > e.t - 1.2 && t < e.t + .75) || null; const V = this.vurus;
    const ilerde = this.mod === 'dur' ? this.ileri(t + .16) : K, hz = Math.max(K.v, ilerde.v); 
    if (this.mod === 'dur' && (hz > .45 || (V && t > V.t - .62 && t < V.t))) this.yola(K, V); else if (this.mod === 'yuru' && K.v < .30 && !(V && t < V.t + INIS)) { this.dursun(K); }
    this.wd += ((this.mod === 'yuru' ? 1 : 0) - this.wd) * Math.min(1, dt / (this.mod === 'yuru' ? .10 : .17)); if (this.mod === 'dur') return this.durAdim(K, dt);
    const g = this.yuru(K); if (sonuncu || this.hizF == null || V && Math.abs(t - V.t) < .5) this.hizF = this.tempo(K); this.faz += dt * this.hizF; if (V && t >= V.t - V.dikS && t - dt < V.t - V.dikS) this.faz = EV[OBUR[V.ay]] + 1e-6;
    for (const y of IKI) {
      const F = this.f[y], p = this.evre(y);
      if (F.k) { const uz = Math.hypot(K.x - F.k.x, K.z - F.k.z), ku = (V && y === V.ay && t < V.t && (t > V.t - KALK * .72 || (t > V.t - KALK && p > g.s * .75))) || this.ol.some((e) => !e.vur && e.ay === y && t > e.t - .17 && t < e.t); if (p >= g.s && p < .98 || (uz > UZAK && p > g.s * .3) || ku) this.kaldir(K, y, g, p < g.s * .97); }
      else if ((p < F.p0 - .02 && !this.ol.some((e) => !e.vur && e.ay === y && Math.abs(t - e.t) < .03)) || (V && y !== V.ay && t >= V.t - V.dikS && t < V.t)) { let P = F.in ? F.in.P : this.inis(K, y, g); const H = this.hal(K, y, g); { const o = F.sonT, d = o ? Math.hypot(o[0] - P.x, o[1] - P.z) : 0; if (o && t - o[2] < .04 && d > .05 && d < .62 && !(V && y !== V.ay && Math.abs(t - V.t) < .3)) { P = { ...P, x: o[0], z: o[1] }; if (F.iz) F.iz.yeni = true; } }   F.k = { x: P.x, z: P.z, yaw: P.yaw }; F.in = null; F.p0 = null; if (Math.hypot(H.x - P.x, H.z - P.z) > .36 && t > (this.ilk ?? -1e9)) this.sicra = (this.sicra || 0) + 1, this.sicraNe = [t, y, Math.hypot(H.x - P.x, H.z - P.z), K.v]; }
      if (!F.k && (sonuncu || !F.in)) this.planla(K, y, g);
    }
  }
  yola(K, V) { const M = this.ileri(this.t + .2), p = (y) => { const k = this.f[y].k; return (k.x - K.x) * M.f[0] + (k.z - K.z) * M.f[1]; }, a = IKI.find((q) => this.f[q].adim), y = a || (V ? V.ay : p('sol') < p('sag') ? 'sol' : 'sag'), g = this.yuru(M), H = this.hal(K, y, g), O = this.hal(K, OBUR[y], g); this.mod = 'yuru'; this.faz = EV[y] + g.s + 1e-3; this.hizF = 1 / g.T; const F = this.f[y]; F.k = null; F.adim = null; F.p0 = g.s; F.in = null; F.of = [0, 0]; F.oy = 0; F.ge = null; const W = this.halHam(K, y, g); F.of = [H.x - W.x, H.z - W.z]; F.oy = sar(H.yaw - K.yon); this.tut(y, H); this.f[OBUR[y]].p0 = null; this.tut(OBUR[y], O); this.gzIste = true; }
  dursun(K) { this.gzIste = true; const g = this.yuru(K), H = { sol: this.hal(K, 'sol', g), sag: this.hal(K, 'sag', g) }; this.mod = 'dur'; for (const y of IKI) { const h = H[y], F = this.f[y]; this.tut(y, h); if (F.k) continue; F.k = { x: h.x, z: h.z, yaw: h.yaw }; F.adim = { u: 0, sure: .30, a: { ...F.k }, b: this.durYeri(K, y), yuk: .03 }; } }
  durAdim(K, dt) {
    for (const y of IKI) { const F = this.f[y], A = F.adim; if (!A) continue; A.u += dt / A.sure; if (A.u < .7) A.b = this.durYeri(K, y); if (A.u >= 1) { F.k = { ...A.b }; F.adim = null; this.sonAdim = y; } return; }
    let en = 1, s = null; for (const y of IKI) { const b = this.durYeri(K, y), k = this.f[y].k, o = this.sonAdim && this.sonAdim !== y ? .6 : 1, u = Math.hypot(b.x - k.x, b.z - k.z) / (.11 * o) + Math.abs(sar(b.yaw - k.yaw)) / (.42 * o); if (u > en) { en = u; s = y; } } if (s) this.f[s].adim = { u: 0, sure: .32, a: { ...this.f[s].k }, b: this.durYeri(K, s), yuk: .055 }; else this.sonAdim = null;
  }
   
  adim(dt, D = {}) {
    this.D = D; this.iz = D.iz || null; const son = D.t ?? (this.t == null ? 0 : this.t + dt); if (!this.iz) this.S = { t: son, x: D.x || 0, z: D.z || 0, vx: D.vx || 0, vz: D.vz || 0, yon: D.yon ?? (Math.hypot(D.vx || 0, D.vz || 0) > .3 ? Math.atan2(D.vx, D.vz) : this.S ? this.S.yon : 0) };
    this.olayIsle(D.olaylar); if (this.t == null || son < this.t - 1e-9 || son - this.t > .25) { this.f = null; this.atla = true; const once = this.iz ? 1.4 : 0; this.basla(son - once); this.basT = null; if (once) this.ilk = son; }
    const n = Math.max(0, Math.ceil((son - this.t) * 120 - 1e-6)), h = n ? (son - this.t) / n : 0; for (let i = 0; i < n; i++) this.kucuk(h, i === n - 1); this.t = son; this.haz += ((D.hazir || 0) - this.haz) * (dt ? 1 - Math.exp(-dt / .18) : 1); this.poz = this.pozla(Math.max(dt, 0)); if (this.bag) this.bag(this.poz); return this.poz;
  }
  get ayak() { const o = {}; for (const y of IKI) { const F = this.f[y]; o[y] = { bas: !!F.k && !F.adim, x: F.k ? F.k.x : null, z: F.k ? F.k.z : null }; } return o; }
   
  kolSuz(G, P, dt) {
    const q = {}, E = this.kolSon, IK = [6, 7, 8, 9, 14, 15, 16, 17]; for (const i of IK) q[i] = qx(qt(G[UST[i]]), G[i]); let kop = false; const ham = { ...q };
    if (E && dt > 0 && dt < .06) { const sn = (900 * dt + 6) / 57.3; for (const i of IK) if (qaci(qx(qt(E[i]), q[i])) > sn) { kop = true; break; } }
    const S = this.kolS || (this.kolS = new Gecis(IK)); S.sur(q, dt, kop); if (S.hal) for (const i of IK) { P[i] = top3(P[UST[i]], qv(G[UST[i]], KEMIK[i])); G[i] = qx(G[UST[i]], q[i]); } this.kolSon = ham;
  }
   
  kar(ad, a, b, w) {
    const Y = this.krs || (this.krs = new Map()), E = Y.get(ad); if (w < .004 || w > .996) { Y.delete(ad); return w < .5 ? a : b; } const ic4 = (x, y) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2] + x[3] * y[3], ters = (x) => [-x[0], -x[1], -x[2], -x[3]];
    if (E && Math.abs(this.t - E.t) < .1) { if (ic4(a, E.a) < 0) a = ters(a); if (ic4(b, E.b) < 0) b = ters(b); } else if (ic4(a, b) < 0) b = ters(b); Y.set(ad, { a, b, t: this.t });
    let d = kis(ic4(a, b), -1, 1), k0 = 1 - w, k1 = w; if (d < .9995) { const o = Math.acos(Math.max(d, -.9995)), n = Math.sin(o); k0 = Math.sin((1 - w) * o) / n; k1 = Math.sin(w * o) / n; } const q = [0, 1, 2, 3].map((i) => a[i] * k0 + b[i] * k1), m = Math.hypot(...q) || 1; return q.map((v) => v / m);
  }
  pozla(dt) {
    const t = this.t, D = this.D, K = this.kin(t), g = this.yuru(K), wd = T3(this.wd), A = wd > .001 ? govdeAl(g, this.faz, this.k.kol * L1(.5, 1, K.on) * (1 - .4 * this.haz * (1 - T3((K.v - 2) / 2.5)))) : null, B = wd < .999 ? klipAl('dur', this.k.sa + t) : null, q = [], kok = A && B ? karis(B.kok, A.kok, wd) : (A || B).kok.slice(); for (const i of USTG) q[i] = A && B ? qara(B.q[i], A.q[i], wd) : (A || B).q[i];
     
    (this.gzS || (this.gzS = new Gecis(USTG))).sur(q, dt, this.gzIste); if (this.gzIste && this.kokSon) { this.kokF = cik(this.kokSon, kok); this.kokV = (this.kokH || [0, 0, 0]).slice(); } this.gzIste = false;
    if (this.kokF) { if (dt > 0) son3(this.kokF, this.kokV, dt); for (let e = 0; e < 3; e++) kok[e] += this.kokF[e]; if (Math.hypot(...this.kokF) < 5e-4 && Math.hypot(...this.kokV) < .01) this.kokF = null; } if (this.kokSon && dt > 0 && dt < .06) this.kokH = cik(kok, this.kokSon).map((v) => v / dt); this.kokSon = kok.slice();
    const hz = this.haz * (1 - T3((K.v - 2) / 2.5)); if (hz > .004) hazirKol(q, hz); if (D.ust && (D.ust.yonelt || D.ust.alkis || D.ust.tut)) {   } else if (D.ust && D.ust.kol && D.ust.w > 0) kolAc(q, D.ust.kol, D.ust.w, Math.sin(this.faz * TAM), this); else if (D.ust && D.ust.w > 0) { const U = D.ust, c = klipAl(U.ad, U.t || 0), a = U.ayna || U.cift ? ES.map((e) => aynaQ(c.q[e])) : null; for (const i of U.kemik || [2, 3, ...KOLLAR]) q[i] = this.kar('u' + i, q[i], (U.ayna || (U.cift && SOLK.includes(i)) ? a : c.q)[i], U.w); if (U.yuk) q[7] = qx(qe(X, -U.yuk * U.w), q[7]); }
     
    const V = this.vurus; let C = null, w = 0, wb = 0, u = 0; if (V) { u = t - V.t; const c = KLIP[V.klip]; C = pozAl(c, c.deg + u * c.fps, V.ay === 'sag' ? c.q : c.ayna); w = (u < -.10 ? T3((u + .46) / .36) : 1 - T3((u - .20) / .42)) * (.45 + .55 * V.gen); const kl = this.f[V.ay].kalk; wb = (u < 0 ? (kl != null && kl > V.t - 1 && !this.f[V.ay].k ? T3((t - kl) / Math.max(.08, V.t - .10 - kl)) : 0) : this.f[V.ay].k ? 0 : 1 - T3((u - .10) / (INIS - .12))) * (.25 + .75 * V.gen); }
    const DN = this.dinlen(dt), dw = DN.w * (1 - wd), dy_ = DN.yan * dw; if (dw > .004) {   kok[0] += .052 * dy_; kok[1] -= .010 * dw; q[0] = qx(qe(Z, .085 * dy_), q[0]); q[1] = qx(qe(Z, -.075 * dy_), q[1]); q[2] = qx(qe(Z, -.045 * dy_), q[2]); q[3] = qx(qe(X, .035 * dw), q[3]); }
    const G = [], P = [], comel = .07 * hz, L = K.L, ya = Math.hypot(L[0], L[1]), fx = Math.sin(K.yon), fz = Math.cos(K.yon); let yat = qe([fz, 0, -fx], this.k.dik * wd + .20 * hz); if (ya > 1e-4) yat = qx(qe([L[1] / ya, 0, -L[0] / ya], Math.atan(ya)), yat); G[0] = qx(yat, qx(qe(Y, K.yon), q[0]));
    { const d = don(K.yon, kok[0], kok[2]); P[0] = [K.x + d[0], kok[1] - comel - .05 * ya, K.z + d[1]]; }
    if (V && w > 0) { if (u >= 0 && V.yon0 == null) V.yon0 = K.yon; if (u < 0) V.yon0 = null; const dn = u > 0 && V.yon0 != null ? sar(K.yon - V.yon0) * T3(u / .30) : 0;   G[0] = this.kar('v0', G[0], qx(qe(Y, V.yaw + dn), C.q[0]), w); P[0][1] = L1(P[0][1], C.kok[1], w * (V.tur === 'pas' ? .60 : .85) * (1 - T3((u - .05) / .28))); for (const i of USTG) if (i) q[i] = this.kar('v' + i, q[i], C.q[i], w); }
     
    const H = {}, S = {}; let al = 0; for (const y of IKI) { const h = (H[y] = { ...this.hal(K, y, g) }); if (!h.bas) { const k = this.kacin(h.x, h.z, h.yaw, y, t), a = 1 - T3((h.T1 - .15) / .12); h.x += (k[0] - h.x) * a; h.z += (k[1] - h.z) * a; } const b = BACAK[y], kal = top3(P[0], qv(G[0], KEMIK[UZV[y][0]])), ek = !h.bas && this.f[y].ek ? this.f[y].ek.a * (1 - T3(this.f[y].ek.t / .14)) : 0, q0 = qx(qe(Y, h.yaw), ek ? qx(h.Q, qe(X, ek)) : h.Q), s = topuk({ T: [h.x, h.T1, h.z], q: q0, parmak: h.pb + ek, bas: h.bas && (h.x - K.x) * K.f[0] + (h.z - K.z) * K.f[1] < .06 }, kal, (b.L1 + b.L2) * .982, y), m = -tabanAlt(s.q, s.parmak, y); if (s.p[1] < m) s.p = [s.p[0], m, s.p[2]]; S[y] = s; if (h.bas) this.f[y].ekS = s.parmak - h.pb; const ag = h.bas ? 1 : h.u == null ? 0 : Math.max(T3((h.u - .66) / .32), 1 - T3(h.u / .16)); if (ag > 0) { const L_ = (b.L1 + b.L2) * .985, yy = Math.hypot(s.p[0] - kal[0], s.p[2] - kal[2]), dy = kal[1] - s.p[1] - Math.sqrt(Math.max(.02, L_ * L_ - yy * yy)); al = Math.max(al, ag * Math.min(.16, dy <= -.025 ? 0 : dy < .025 ? (dy + .025) * (dy + .025) / .1 : dy));   } } P[0][1] -= al; this.alcal = al;
    for (const i of USTG) if (i) { P[i] = top3(P[UST[i]], qv(G[UST[i]], KEMIK[i])); G[i] = qx(G[UST[i]], q[i]); }
    this.bakis(G, P, dt, V, u); if (D.ust && D.ust.tut && D.ust.w > 0) {   const U = D.ust, k = [Math.cos(K.yon), 0, -Math.sin(K.yon)], f = [Math.sin(K.yon), 0, Math.cos(K.yon)], coz = (e) => { const a = e > 0 ? 7 : 15, S = P[a], L1_ = boy(KEMIK[a + 1]), L2_ = boy(KEMIK[a + 2]), h = [U.tut[0] + k[0] * e * .125 - f[0] * .05, U.tut[1] - .02, U.tut[2] + k[2] * e * .125 - f[2] * .05], v = cik(h, S), m = Math.max(.12, Math.min(boy(v), (L1_ + L2_) * .985)), n = bir(v), x = (L1_ * L1_ - L2_ * L2_ + m * m) / (2 * m), y = Math.sqrt(Math.max(0, L1_ * L1_ - x * x)), ip = [k[0] * e * .8 + f[0] * .55, -.25, k[2] * e * .8 + f[2] * .55], c = nokta(ip, n), dk = bir([ip[0] - n[0] * c, ip[1] - n[1] * c, ip[2] - n[2] * c]), d = [n[0] * x + dk[0] * y, n[1] * x + dk[1] * y, n[2] * x + dk[2] * y]; return { d, i: [n[0] * m - d[0], n[1] * m - d[1], n[2] * m - d[2]] }; }, sl = coz(1), sg = coz(-1); kolYonelt(G, P, { w: U.w, alkis: { d: (e) => (e > 0 ? sl : sg).d, i: (e) => (e > 0 ? sl : sg).i } }); } else if (D.ust && D.ust.w > 0) kolYonelt(G, P, D.ust); else if (DN.bel > .004) {   const f = [Math.sin(K.yon), Math.cos(K.yon)], k = [Math.cos(K.yon), -Math.sin(K.yon)]; kolYonelt(G, P, { w: DN.bel, alkis: { d: (e) => [k[0] * e * .66 - f[0] * .22, -.72, k[1] * e * .66 - f[1] * .22], i: (e) => [-k[0] * e * .70 + f[0] * .34, -.60, -k[1] * e * .70 + f[1] * .34] } }); } this.kolSuz(G, P, dt);
    const T0 = D.topIz && this.ol.length ? D.topIz(t) : null, T_ = T0 && Math.hypot(T0[0] - K.x, T0[2] - K.z) < 1.3 && T0[1] < .5 ? T0 : null;
    for (const y of IKI) {
      const [i, j, k, l] = UZV[y], b = BACAK[y], h = H[y], s = S[y]; P[i] = top3(P[0], qv(G[0], KEMIK[i])); let dz_ = kis(sar(h.yaw - K.yon) * .5, -.7, .7); { const F = this.f[y]; if (F.dz != null && dt > 0 && dt < .1) dz_ = F.dz + kis(dz_ - F.dz, -8 * dt, 8 * dt); F.dz = dz_; }   const hw = qv(qe(Y, K.yon + dz_), h.h), d = ikiKemik(b, P[i], s.p, (n) => capraz(n, hw), .07, .012); G[i] = d.G1; G[j] = d.G2; G[k] = s.q; G[l] = Math.abs(s.parmak) > 1e-4 ? qx(s.q, qe(X, -s.parmak)) : s.q;
      if (V && y === V.ay && wb > 0) { const a = [qx(qt(G[0]), G[i]), qx(qt(G[i]), G[j]), qx(qt(G[j]), G[k]), qx(qt(G[k]), G[l])]; let e = G[0]; [i, j, k, l].forEach((m, n) => { G[m] = qx(e, qara(a[n], C.q[m], wb)); e = G[m]; }); }
      P[j] = top3(P[i], qv(G[i], KEMIK[j])); P[k] = top3(P[j], qv(G[j], KEMIK[k]));
      for (const e of this.ol) if (e.ay === y && Math.abs(t - e.t) < .2) this.degdir(G, P, e, t - e.t, y, K, wb);
      if (!h.bas && T_ && !(V && y === V.ay && u > -.3)) {   const a = top3(P[k], qv(G[k], AYA[y][0])), c = cik(top3(P[k], qv(G[k], AYA[y][1])), a), z = kis(nokta(cik(T_, a), c) / nokta(c, c), 0, 1), n = cik(top3(a, kat(c, z)), T_), m = boy(n), ic = RT + RA - m; if (ic > .0005) { const ys = y === 'sol' ? 1 : -1, yn = bir([n[0] / m + ys * Math.cos(K.yon) * .6, 0, n[2] / m - ys * Math.sin(K.yon) * .6]), kn = bir(cik(P[j], kat(top3(P[i], P[k]), .5))), d2 = ikiKemik(b, P[i], top3(P[k], kat(yn, Math.min(.2, ic * 1.12))), kn, .05, .008); G[i] = d2.G1; G[j] = d2.G2; P[j] = top3(P[i], qv(G[i], KEMIK[j])); P[k] = top3(P[j], qv(G[j], KEMIK[k])); } }
      if (!h.bas) {   const pr = Math.max(0, 2 * Math.atan2(-(qx(qt(G[k]), G[l]))[0], (qx(qt(G[k]), G[l]))[3])), al_ = P[k][1] + tabanAlt(G[k], pr, y), vk = V && y === V.ay && u > 0 ? .075 * T3(u / .07) * (1 - T3((u - .16) / .16)) : 0, is = Math.max(vk, .034 * T3((t - (this.f[y].kalk ?? -9)) / .055) * (1 - T3(((h.u ?? .5) - .78) / .20))); if (al_ < is) { const kn = bir(cik(P[j], kat(top3(P[i], P[k]), .5))), d2 = ikiKemik(b, P[i], top3(P[k], [0, is - al_, 0]), kn, .05, .008); G[i] = d2.G1; G[j] = d2.G2; P[j] = top3(P[i], qv(G[i], KEMIK[j])); P[k] = top3(P[j], qv(G[j], KEMIK[k])); } }
      this.suz(G, P, y, K, dt, V, u);
      P[l] = top3(P[k], qv(G[k], KEMIK[l])); this.f[y].sonT = [P[l][0], P[l][2], t];
    }
    if (this.kf.length) this.kafaIsle(G, P);
    return { G, P, boy: this.boy };
  }
   
  suz(G, P, y, K, dt, V, u) {
    const [i, j, k, l] = UZV[y], F = this.f[y], R = [P[k][0] - K.x, P[k][1], P[k][2] - K.z], S = F.iz, Q = [G[k], G[l]]; if (!S || dt <= 0 || dt > .06) { F.iz = { p: R, v: [0, 0, 0], ilk: true, Q, G: Q  , of: null, t: 0, K: [K.x, K.z] }; return; }
    if (S.yeni) { S.yeni = false; if (S.g) { S.p = S.g; S.of = null; } }  
    const v = kat(cik(R, S.p), 1 / dt), yakin = V && y === V.ay && Math.abs(u) < .15 || this.ol.some((e) => e.ay === y && Math.abs(this.t - e.t) < .02), b1 = top3(S.p, kat(S.v, dt)), b2 = [S.p[0] - K.x + S.K[0], S.p[1], S.p[2] - K.z + S.K[1]], b = boy(cik(R, b1)) < boy(cik(R, b2)) ? b1 : b2;   let kop = false; S.K = [K.x, K.z];
    if (!yakin && boy(cik(R, b)) > (S.ilk ? .085 : .035) + 130 * dt * dt) { kop = true; const w = S.of ? 1 - T3(S.t / (S.sur || .12)) : 0, e = S.of ? kat(S.of, w) : [0, 0, 0]; S.of = cik(top3(b, e), R); { const m = boy(S.of); if (m > .9) S.of = kat(S.of, .9 / m); S.sur = .12 + .22 * T3((Math.min(m, .9) - .3) / .5); } S.q = Q.map((q, n) => qx(qt(q), S.G[n])); S.t = 0; }
    S.p = R; if (!kop) S.v = v; S.ilk = kop;   if (S.of) { S.t += dt * (kop ? .5 : 1); const w = 1 - T3(S.t / (S.sur || .12)); if (w <= 0 || yakin) S.of = null; else { G[k] = qx(G[k], qara([0, 0, 0, 1], S.q[0], w)); G[l] = qx(G[l], qara([0, 0, 0, 1], S.q[1], w)); const h = top3(P[k], kat(S.of, w)), pr = Math.max(0, 2 * Math.atan2(-(qx(qt(G[k]), G[l]))[0], (qx(qt(G[k]), G[l]))[3])); h[1] = Math.max(h[1], -tabanAlt(G[k], pr, y)); const kn = bir(cik(P[j], kat(top3(P[i], P[k]), .5))), d = ikiKemik(BACAK[y], P[i], h, kn, .05, .008); G[i] = d.G1; G[j] = d.G2; P[j] = top3(P[i], qv(G[i], KEMIK[j])); P[k] = top3(P[j], qv(G[j], KEMIK[k])); } } S.G = [G[k], G[l]]; S.g = [P[k][0] - K.x, P[k][1], P[k][2] - K.z];
  }
   
   
  vurAyak(e, y) { if (e.bilek) return e.bilek; const c = KLIP[e.klip], q = (e.ay === 'sag' ? c.q : c.ayna)[c.deg], K = this.kinH(e.t); let g = qx(qe(Y, e.yaw), q[0]), p = [K.x, c.kok[c.deg][1], K.z]; for (const i of UZV[y].slice(0, 3)) { p = top3(p, qv(g, KEMIK[i])); g = qx(g, q[i]); } return (e.bilek = p); }
  degdir(G, P, e, u, y, K, wb = 0) {
    const [i, j, k, l] = UZV[y], b = BACAK[y], s = y === 'sag' ? 1 : -1, F = this.f[y], G1 = e.vur ? .17 : F.kalk != null && F.kalk < e.t ? kis(e.t - F.kalk, .07, .16) : .15, G2 = e.vur ? .11 : F.k ? e.G2 ?? .04 : (e.G2 = kis((u + (1 - this.evre(y)) / this.hizF) * .96, .04, .13)), w = u < 0 ? T3(1 + u / G1) : 1 - T3(u / G2); if (w <= 0) return; const il = [Math.sin(e.itme), 0, Math.cos(e.itme)], gi = [Math.sin(e.yon), 0, Math.cos(e.yon)];
     
    const ac = e.tur === 'pas' ? -s * .98 : e.tur === 'sut' ? -s * .38 : -s * .30, ici = e.vur ? 0 : K.yon - s * kis(-s * sar(e.itme - s * Math.PI / 2 - K.yon), -.20, 1.15), bur = e.tur === 'sut' ? .62 : e.tur === 'pas' ? .10 : .22, Q = qx(qe(Y, e.vur ? e.itme + ac : ici), qx(qe(Z, e.tur === 'pas' ? -s * .10 : 0), qe(X, bur))), pay = e.tur === 'pas' ? .55 : .72, m = karis(AYA[y][0], AYA[y][1], pay), c = qv(Q, m), yuk = e.tur === 'sut' ? .098 : .088, dy = e.B[1] - yuk, r = Math.sqrt((RT + RA) ** 2 - dy * dy);
     
    let A = [e.B[0] - il[0] * r - c[0], yuk - c[1], e.B[2] - il[2] * r - c[2]]; const ek = tabanAlt(Q, 0, y); if (A[1] < -ek + .004) A[1] = -ek + .004; for (let n = 0; n < 4; n++) { const a = top3(A, qv(Q, AYA[y][0])), d = cik(top3(A, qv(Q, AYA[y][1])), a), z = kis(nokta(cik(e.B, a), d) / nokta(d, d), 0, 1), f = boy(cik(e.B, top3(a, kat(d, z)))) - RT - RA; A = top3(A, kat(il, f)); }
     
    const v = e.tur === 'sut' ? 11 : 7.5 + 2 * e.gen, yk = e.vur ? (u < 0 ? 9 * u * u : 6 * u * u) : 1.2 * u * u; let hz = [gi[0] * v, gi[2] * v];
    if (!e.vur) { hz = [K.vx * 1.15, K.vz * 1.15]; const g = e.gel || [0, 0], c_ = e.git || [0, 0], r1 = (hz[0] - g[0]) * il[0] + (hz[1] - g[1]) * il[2], r2 = (hz[0] - c_[0]) * il[0] + (hz[1] - c_[1]) * il[2], d_ = u < 0 ? Math.max(0, 2 - r1) : -Math.max(0, r2 + 1); hz = [hz[0] + il[0] * d_, hz[1] + il[2] * d_]; }  
    const kc = e.vur || u < 0 ? 0 : s * -3.4 * u, hed = top3(A, [hz[0] * u + Math.cos(K.yon) * kc, yk, hz[1] * u - Math.sin(K.yon) * kc]), kn = bir(cik(P[j], kat(top3(P[i], P[k]), .5))), p = e.vur ? karis(top3(P[k], kat(cik(A, this.vurAyak(e, y)), w * wb)), hed, u < 0 ? T3(1 + u / .055) : 1 - T3(u / .05)) : karis(P[k], hed, w), kut = bir(top3(kn, [gi[0] * .3 + K.f[0] * .4, 0, gi[2] * .3 + K.f[1] * .4])), d = ikiKemik(b, P[i], p, kut, .05, .008), g0 = G[k]; G[i] = d.G1; G[j] = d.G2; G[k] = qara(g0, Q, w); G[l] = qx(G[k], qara(qx(qt(g0), G[l]), [0, 0, 0, 1], w)); P[j] = top3(P[i], qv(G[i], KEMIK[j])); P[k] = top3(P[j], qv(G[j], KEMIK[k]));
  }
   
  bakis(G, P, dt, V, u) {
    let h = this.D.bak; if (V && u > -.6 && u < .12) h = V.B; let y = 0, p = .02; if (h) { const v = cik(h, top3(P[4], qv(G[3], [0, .12, .05]))), n = boy(v) || 1, D = qv(qt(G[3]), kat(v, 1 / n)), y0 = Math.atan2(D[0], D[2]), ar = 1 - T3((Math.abs(y0) - 2.2) / .8); y = kis(y0, -1.22, 1.22) * ar * kis((Math.hypot(D[0], D[2]) * n - .15) / .75, 0, 1); p = kis(-Math.asin(kis(D[1], -1, 1)), -.75, .62) * (.4 + .6 * ar); }
    if (this.D.kafa) p = Math.min(.95, p * .4 + this.D.kafa); const e = this.basT == null || dt <= 0 ? 1 : 1 - Math.exp(-dt / this.k.gec); this.basT = 1; this.basY += (y - this.basY) * e; this.basP += (p - this.basP) * e; const g = G[3], r = (k) => qx(qe(Y, this.basY * k), qe(X, this.basP * k)); G[4] = qx(g, r(.45)); P[5] = top3(P[4], qv(G[4], KEMIK[5])); G[5] = qx(g, r(1));
  }
}
 
function hazirKol(q, w) { for (const [k, o, s] of [[7, 8, 1], [15, 16, -1]]) { q[k] = qara(q[k], qx(qx(qe(Z, s * .26), qe(X, -.06)), q[k]), w); q[o] = qara(q[o], qx(q[o], qe(X, -.40)), w); } }
 
 
const donus = (a, b, w) => { const n = boy(a) * boy(b) || 1, c = Math.max(-1, Math.min(1, nokta(a, b) / n)), e = capraz(a, b), m = boy(e); return m < 1e-6 ? [0, 0, 0, 1] : qe(kat(e, 1 / m), Math.acos(c) * w); };
 
function kolYonelt(G, P, U) { const IS = U.alkis ? [['sol', U.alkis.d(1), U.alkis.i(1)], ['sag', U.alkis.d(-1), U.alkis.i(-1)]] : U.yonelt ? [[U.yonelt.el, U.yonelt.d, null]] : [];
  for (const [y, d, o] of IS) { const a = y === 'sol' ? 7 : 15, s = y === 'sol' ? 1 : -1, g8 = qx(qt(G[a]), G[a + 1]), g9 = qx(qt(G[a + 1]), G[a + 2]), ara = qv(G[3], [s * .75, -.05, .66])  ;
    const cev = (c, h) => { const w = U.w, ac = Math.acos(Math.max(-1, Math.min(1, nokta(c, h) / (boy(c) * boy(h) || 1)))), z = T3((ac - 1.2) / .7)  , orta = top3(kat(ara, z / boy(ara)), kat(top3(kat(c, 1 / boy(c)), kat(h, 1 / boy(h))), .5 * (1 - z))), u = Math.min(1, w * 2), v = Math.max(0, w * 2 - 1); const q1 = donus(c, orta, u), c1 = qv(q1, c); return v > 0 ? qx(donus(c1, h, v), q1) : q1; };
    G[a] = qx(cev(qv(G[a], KEMIK[a + 1]), d), G[a]); P[a + 1] = top3(P[a], qv(G[a], KEMIK[a + 1])); G[a + 1] = qx(G[a], g8); G[a + 1] = qx(donus(qv(G[a + 1], KEMIK[a + 2]), o || top3(d, [0, U.yonelt.kirik, 0]), T3(U.w * 1.6 - .6)), G[a + 1]); P[a + 2] = top3(P[a + 1], qv(G[a + 1], KEMIK[a + 2])); G[a + 2] = qx(G[a + 1], g9); } }
function kolAc(q, k, w, sal, B) { for (const [ku, ko, on, s, a0] of [[6, 7, 8, 1, k.sol], [14, 15, 16, -1, k.sag]]) { const a = a0 + s * sal * .09, o = Math.max(0, a - .8) * .32, g = qx(qe(Y, s * (.16 + s * sal * .10)), qe(Z, s * (a - o))); q[ku] = qara(q[ku], qx(q[ku], qe(Z, s * o)), w); q[ko] = B.kar('k' + ko, q[ko], g, w); q[on] = B.kar('k' + on, q[on], qe(X, -(k.kirik ?? .28)), w); q[on + 1] = qara(q[on + 1], [0, 0, 0, 1], w * .85);   } }
 
function bagla(s) {
  if (!s) return null; if (typeof s === 'function') return s; if (typeof s.giy === 'function') return (c) => s.giy(c); const L = s.bones || s; if (!L || !L.length) return null; const ad = {}; for (const k of L) ad[k.name] = k; const K = Object.entries(NO).map(([a, i]) => [ad[a], i]).filter((q) => q[0]);
  if (K.length < 22) throw new Error('govde: iskelette eksik kemik (' + K.length + '/22)'); return (c) => { for (const [k, i] of K) { const g = UST[i] < 0 ? c.G[i] : qx(qt(c.G[UST[i]]), c.G[i]), p = UST[i] < 0 ? c.P[0] : KEMIK[i]; k.quaternion.set(g[0], g[1], g[2], g[3]); k.position.set(p[0], p[1], p[2]); } };
}
export const govde = { kur: (iskelet = null, kisi = {}) => new Govde(iskelet, kisi) };
export default govde;

 
const sevincKol = (tur, u) => { return tur === 1 ? { sol: 1.95 - .22 * Math.max(0, Math.sin(u * 6.1)), sag: 1.72 - .30 * Math.max(0, Math.sin(u * 5.3 + 1)), kirik: .24 } : tur === 2 ? { sol: -.55, sag: 1.95 - .35 * Math.max(0, Math.sin(u * 7)), kirik: .75 } : null; };

 
const golcuKol = (t, KU, sT, gc) => { const d = T3((t - KU.dur + .15) / .45), u = t - sT, a = gc < .55 ? { sol: 1.02 + .10 * Math.sin(u * 3.1), sag: 1.02 - .10 * Math.sin(u * 3.1 + .4), kirik: .16 } : { sol: -.35, sag: 1.72 - .55 * Math.max(0, Math.sin(u * 7.4)), kirik: .85 }, b = { sol: 1.78 - .20 * Math.max(0, Math.sin(u * 6.3)), sag: 1.66 - .24 * Math.max(0, Math.sin(u * 5.7 + .8)), kirik: .34 }; return { sol: a.sol + (b.sol - a.sol) * d, sag: a.sag + (b.sag - a.sag) * d, kirik: a.kirik + (b.kirik - a.kirik) * d }; };
 
const TEPKI = [
  { bas: .25, kafa: .55, ust: () => null },
  { bas: .30, kafa: .22, ust: (u) => ({ ad: 'bas', cift: true, kemik: KOLLAR, t: .15 + u, w: T3(u / .35) }) },
  { bas: .22, kafa: .58, ust: () => null },    
  { bas: .18, kafa: .62, ust: () => null },    
  { bas: .40, kafa: .48, ust: () => null }];
 
const VURUS = { pas: 'pas', sut: 'sut', kapma: 'dokun', kontrol: 'dokun', surme: 'dokun' };
 
const HAYAT = new WeakMap();  
export function atakDurum(A, id) {
  if (!HAYAT.has(A)) HAYAT.set(A, hayatKur(A)); const hayat = HAYAT.get(A);
  const [t0, t1] = A.sure, a = t0 - 2, N = Math.ceil((t1 + 1.5 - a) * 120) + 1, U = new Float64Array(N * 3); for (let i = 0; i < N; i++) { const t = a + i / 120, p = A.yer(id, t), s = A.yon(id, kis(t, t0, t1)); U[i * 3] = p.y - 34; U[i * 3 + 1] = 105 - p.x; U[i * 3 + 2] = Math.PI - s; }
  const iz = (t) => { const f = kis((t - a) * 120, 0, N - 1.0001), i = Math.floor(f), u = f - i, o = i * 3; return [U[o] + (U[o + 3] - U[o]) * u, U[o + 1] + (U[o + 4] - U[o + 1]) * u, U[o + 2] + (U[o + 5] - U[o + 2]) * u]; };
  iz.kal = id === 'e1' || id === 'r1' || id === A.kaleci?.id;
   
  const itme = (o) => { const p = A.top(o.t - .004), q = A.top(o.t + .004), x = q.vx - p.vx, y = q.vy - p.vy; return o.t - .01 < t0 || Math.hypot(x, y) < .4 ? Math.PI - o.yon : Math.PI - Math.atan2(y, x); };
  const hizi = (t) => { const p = A.top(kis(t, t0, t1)); return [p.vy, -p.vx]; };
  const topIz = (t) => { const c = A.top(kis(t, t0, t1)); return [c.y - 34, c.h, 105 - c.x]; };
  const olaylar = (A.J?.sicra ? [...A.olaylar, ...A.J.sicra] : A.olaylar).filter((o) => o.kim === id && VURUS[o.tur] && !o.elle).map((o) => ({ t: o.t, tur: o.kafa ? 'kafa' : VURUS[o.tur], ayak: o.ayak, serbest: true, itme: itme(o), gel: hizi(o.t - .004), git: hizi(o.t + .004), top: [o.top[1] - 34, o.top[2], 105 - o.top[0]], yon: Math.PI - o.yon, guc: o.siddet, ad: o.tur })), gec = .05 + .13 * kes([...id].reduce((a, c) => a * 1.7 + c.charCodeAt(0) * .37, .31));
   
   
  const YT = A.J?.yatan?.[0], YO = A.J?.bag?.disari?.yon, yatanBak = (t) => { if (!YT || YO == null || id === YT.id || id[0] !== YT.id[0] || t < YT.bas + 1) return null; const p = A.yer(YT.id, YT.bas), x = p.x - Math.sin(YO) * .55, y = p.y + Math.cos(YO) * .55, q = A.yer(id, t); return Math.hypot(q.x - x, q.y - y) < 7 ? [y - 34, .35, 105 - x] : null; };
  const kisiY = (k, t) => { const q = A.yer(k, t); return [q.y - 34, 1.4, 105 - q.x]; };
  const vuran = A.olaylar.filter((e) => e.tur === 'sut').pop(), golT = vuran && A.olaylar.some((e) => e.t > vuran.t && /gol|ag|file|cizgi/.test(e.tur)) ? A.olaylar.find((e) => e.t > vuran.t && /gol|ag|file|cizgi/.test(e.tur)).t : null, kosan = golT != null && id[0] === vuran.kim[0] && id !== 'hakem', benim = golT != null && id === vuran.kim, gc = kes(gec * 71), sT = golT == null ? 1e9 : golT + (benim ? (A.kutlama ? .48 : .15) : .22 + .45 * gc), yakindir = golT != null && A.kaleci && id !== A.kaleci.id && !kosan && id !== 'hakem' ? ((q) => ({ ...q, bas: q.bas + 1.1 * kes(gec * 53) }))(TEPKI[+id.slice(1) === 6 ? 0 : (+id.slice(1)) % TEPKI.length]) : null  , KU = A.kutlama || null, kuc = A.J && A.J.kucak ? A.J.kucak.find((q) => q.id === id) : null, yanasan = kosan && !benim && Math.hypot(A.yer(id, t1).x - A.yer(vuran.kim, t1).x, A.yer(id, t1).y - A.yer(vuran.kim, t1).y) < 1.3;  
  return (t) => {
    const kolu = kosan && !benim && t > sT && A.yer(id, t).x > 60 ? sevincKol([3, 3, 2, 1][+id.slice(1) % 4]  , t - sT) : null, ust = kolu ? { kol: kolu, w: T3((t - sT) / .42) * (kuc ? 1 - T3((t - kuc.bas + .30) / .34) : yanasan ? 1 - T3((t - golT - 1.15) / .6) : 1) } : kosan && t > sT && A.yer(id, t).x > 60 ? benim ? KU ? { kol: golcuKol(t, KU, sT, gc), w: T3((t - sT) / .55) * (kuc ? 1 - T3((t - kuc.bas + .22) / .30) : 1) } : { ad: 'yumruk', ayna: true, kemik: SOLK, yuk: .62, t: .22 + (t - sT) * .95, w: T3((t - sT) / .3) } : { ad: gc < .5 ? 'sevinc2' : 'sevinc', t: gc < .5 ? 5.5 + (t - sT) * .9 : 1.9 + gc + (t - sT) * .9, w: .85 * T3((t - sT) / .4) * (kuc ? 1 - T3((t - kuc.bas + .30) / .34) : 1) } : yakindir && t > golT + yakindir.bas ? yakindir.ust(t - golT - yakindir.bas) : null, kafa = yakindir ? yakindir.kafa * T3((t - golT - yakindir.bas) / .6) : 0, ilk = A.olaylar.filter((e) => e.kim && e.t <= t).pop(), hazir = ilk && id !== 'hakem' && id[0] !== ilk.kim[0] && t < sT ? .85 : 0;
    const EL = A.J?.elde && A.J.elde.id === id ? A.J.elde : null; if (EL && t < EL.bit + .75) { const u = t - EL.bit, c = u <= 0 ? A.top(Math.max(t0, t)) : null, q = A.yer(id, t), s = c ? [c.x, c.y, c.h] : [q.x + EL.f[0] * (.42 + .12 * T3(u / .3)), q.y + EL.f[1] * (.42 + .12 * T3(u / .3)), 2.12 - 1.0 * T3(u / .6)]; return { t, iz, topIz, olaylar, hazir: 0, kafa: 0, bak: kisiY(A.olaylar.find((e) => e.elle && e.kime)?.kime || id, Math.min(t1, t + .2)), ust: { tut: [s[1] - 34, s[2], 105 - s[0]], yan: Math.PI - Math.atan2(EL.f[1], EL.f[0]), w: u <= .15 ? 1 : 1 - T3((u - .15) / .55) } }; }
    const p = A.top3(Math.max(t0, Math.min(t1, t) - gec)).p; let bak = [p[0], Math.max(.3, p[1]), p[2]]; const o = A.olaylar.find((e) => e.kim === id && e.t > t && VURUS[e.tur]); if (o) { const k = o.t - t; if (o.tur === 'pas' && o.kime && k < .85 && k > .36) bak = kisiY(o.kime, Math.min(t1, t + .3)); else if (o.tur === 'sut' && !o.kafa && k < .72 && k > .42) bak = [0, 1.2, 0]; else if (o.tur === 'kontrol' && k < 1.0 && k > .62) bak = [0, 1.2, 0]; } if (kosan && t > sT + .2) bak = benim ? (kuc && t > kuc.bas - .5 ? null : [37, 1.9, -4.2]) : kuc && t > kuc.bas + .1 ? null : kisiY(vuran.kim, Math.min(t1, t));   if (yakindir && t > golT + yakindir.bas) bak = null; const hy = !ust && id !== 'hakem' ? hayat(id, t) : null, yt = yatanBak(t); return { t, iz, olaylar, topIz, bak: yt || hy?.bak || bak, ust: ust || hy?.ust || null, hazir, kafa };
  };
}
