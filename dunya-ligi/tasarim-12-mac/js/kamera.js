

export const uc = (x, y, h = 0) => [y - 34, h, 105 - x]; const UC = uc;
const RAD = Math.PI / 180, kis = (v, a, b) => (v < a ? a : v > b ? b : v), T3 = (u) => ((u = kis(u, 0, 1)), u * u * (3 - 2 * u));



export const KADRAJ = {
  yan: { yer: [79, 17, 52.5], acilar: [[3, 13.2], [6, 11.8], [8, 10.6]], ust: .19, yatay: .8, dikey: [-.30, .26]  , kaleUst: .6, yakinAci: 3.8, kenar: 45.4   },
   
  a: { yer: [46, 20, 84], kaleAgir: .4,   sutaGore: true,   ray: 34,   boylar: [[0, 15.5], [4, 15], [7.4, 14]]  , acilar: [[0, 16], [4, 14], [7.4, 9.5]], ust: .1, yatay: .62, dikey: [-.5, -.2], kaleUst: .62, yakinAci: 5.4, alici: 1, topKenar: .8, acilir: 2.2, bosAcilir: 1.4,     don: { w: 8, onde: .2 }, zum: { w: 2, onde: 1 } },
};
 
export const YAY = { don: { w: 4, onde: .1 }, egil: { w: 2, onde: .9 }, zum: { w: 1.2, onde: 1.62 } };

export function kadrajSec(W, H, istek = 'a') {
  if (W >= H) return { ad: 'yan', W, H, dondur: false };
  return istek === 'b' ? { ad: 'b', W: H, H: W, dondur: true } : { ad: 'a', W, H, dondur: false };
}

const yonu = (don, egil) => [-Math.cos(don) * Math.cos(egil), Math.sin(egil), -Math.sin(don) * Math.cos(egil)];    
 
export function kenarTasma(d, oran, kenar) {
  const f = [d.bak[0] - d.yer[0], d.bak[1] - d.yer[1], d.bak[2] - d.yer[2]], m = Math.hypot(...f), F = f.map((v) => v / m), r = Math.hypot(F[0], F[2]), R = [-F[2] / r, 0, F[0] / r], U = [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]], t = Math.tan(d.aci * RAD / 2);
  return Math.max(...[-1, 1].map((s) => { const x = F[0] + R[0] * s * t * oran - U[0] * t, yy = F[1] - U[1] * t; return Math.atan2(-yy, -x) - Math.atan2(d.yer[1], d.yer[0] - kenar); }));
}
export function ekranda(d, oran, [x, y, z]) {
  const a = d.yer, f = [d.bak[0] - a[0], d.bak[1] - a[1], d.bak[2] - a[2]], m = Math.hypot(...f), F = f.map((v) => v / m), r = Math.hypot(F[0], F[2]);
  const R = [-F[2] / r, 0, F[0] / r], U = [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]], p = [x - a[0], y - a[1], z - a[2]];
  const n = (q) => q[0] * p[0] + q[1] * p[1] + q[2] * p[2], D = n(F), t = Math.tan(d.aci * RAD / 2);
  return [n(R) / D / t / oran, n(U) / D / t, D];
}
const durumu = (yer, don, egil, aci) => { const y = yonu(don, egil); return { yer, bak: [yer[0] + y[0] * 80, yer[1] + y[1] * 80, yer[2] + y[2] * 80], aci }; };
const aciAl = (A, t) => { if (t <= A[0][0]) return A[0][1]; for (let i = 1; i < A.length; i++) if (t <= A[i][0]) { const [a, p] = A[i - 1], [b, q] = A[i]; return p + (q - p) * (t - a) / (b - a); } return A[A.length - 1][1]; };

 
export function ustPay(d, oran) {
  const F = [d.bak[0] - d.yer[0], d.bak[1] - d.yer[1], d.bak[2] - d.yer[2]], m = Math.hypot(...F), n = F.map((v) => v / m), r = Math.hypot(n[0], n[2]), S = [-n[2] / r, n[0] / r], U = [S[0] * 0 - S[1] * n[1], r, S[0] * n[1]], g = Math.tan(d.aci * RAD / 2); let T = 0;
  const dis = (a, b) => { const x = n[0] + S[0] * a + U[0] * b, y = n[1] + U[1] * b, z = n[2] + S[1] * a + U[2] * b; if (y >= 0) return true; const s = -d.yer[1] / y; return d.yer[0] + x * s < -34 || d.yer[2] + z * s < 0 || d.yer[2] + z * s > 105; };
  for (let i = 0; i < 7; i++) { const a = (i / 3 - 1) * .94 * g * oran; let u = 1, v = -1; if (!dis(a, g)) continue; for (let k = 0; k < 9; k++) { const o = (u + v) / 2; if (dis(a, o * g)) u = o; else v = o; } T += (1 - (u + v) / 2) / 2; }
  return T / 7;
}
 
 
const yakinOrta = (atak, t, T) => { if (!atak.idler) throw Error('kamera: oyuncu listesi yok'); let X = T[0] * 1.2, Y = T[1] * 1.2, w = 1.2; for (const id of atak.idler) { if (id === 'hakem') continue; const p = atak.yer(id, t), g = 1 - T3((Math.hypot(p[0] - T[0], p[1] - T[1]) - 1.5) / 4); if (g > 0) { X += p[0] * g; Y += p[1] * g; w += g; } } return UC(X / w, Y / w, .2); };
 
export function bakilan(atak, t) {
  const T = atak.top(t); if (globalThis.TEPKI_KAPALI || !(atak.sut < Infinity) || atak.gol < Infinity || t < atak.sut || !atak.golcu) return T; const v = atak.yer(atak.golcu, t), n = atak.cikti < Infinity ? Math.hypot(...((q) => [q[0] - v[0], q[1] - v[1]])(atak.top(Math.min(t, atak.cikti)))) : 0, c = T3((t - atak.cikti - .15  ) / Math.min(2.2, .75 + n * .045));   T[1] += (kis(T[1], 24, 44) - T[1]) * T3((t - atak.sut) / .8);  
  let en = 1e9, X = 0, Z = 0, W = 0; const Y = []; for (const i of atak.idler) { if (i === 'hakem') continue; const p = atak.yer(i, t), u = Math.hypot(p[0] - T[0], p[1] - T[1]); Y.push([u, p]); en = Math.min(en, u); } for (const [u, p] of Y) { const g = Math.exp((en - u) / 2.5); X += p[0] * g; Z += p[1] * g; W += g; }
  const w = .3 * T3((t - atak.sut - .2) / .8) * T3((en - 1.5) / 6), P = [T[0] + (X / W - T[0]) * w, T[1] + (Z / W - T[1]) * w];
  return [P[0] + (v[0] - P[0]) * c, P[1] + (v[1] - P[1]) * c, T[2] * (1 - c)];
}
function hedef(K, atak, t, oran, genis) {
  const uc = K.ters ? (x, y, h = 0) => UC(105 - x, 68 - y, h) : UC;  
  const T = K.yerAl ? bakilan(atak, t) : atak.top(t), sn = K.sutaGore && atak.sut < Infinity ? t - atak.sut + 8 : t, y = K.yerAl ? K.yerAl(t) : K.yer, aci = (K.boylar ? 2 * Math.atan(aciAl(K.boylar, sn) / 2 / Math.hypot((K.ters ? 105 - T[0] : T[0]) - 105 + y[2], (K.ters ? 68 - T[1] : T[1]) - 34 - y[0], y[1])) / RAD : aciAl(K.acilar, sn)) * genis * (K.yerAl && atak.gol === Infinity && !globalThis.TEPKI_KAPALI ? 1 - .42 * T3((t - atak.cikti - .5) / 1.2) : 1)  , L = [[uc(T[0], T[1], .2), 1]];
  for (const p of atak.paslar) if (t > p.cikis - .7 && t < p.varis + .1) { const a = atak.yer(p.alan, t); L.push([uc(a[0], a[1], 1), T3((t - p.cikis + .7) / .5) * (K.alici ?? 1)]); }
  const g = T3((t - atak.sut + 1.8) / .9) * T3((atak.gol + 1.2 - t) / .8);
  const gk = g * (K.kaleAgir ?? 1) * (K.yerAl && atak.gol === Infinity ? 1 - T3((t - atak.cikti + .1) / .7) : 1); if (g > 0) L.push([uc(105, 30.34, 2.44), gk], [uc(105, 37.66, 2.44), gk], [uc(105, 37.66, 0), gk]);
  if (t > atak.gol) { const s = atak.yer(atak.golcu, t); L.push([uc(s[0], s[1], 1), T3((t - atak.gol) / .8)]); }
  const tY = Math.tan(aci * RAD / 2), yariX = Math.atan(tY * oran), top = L[0][0], orta = K.yerAl ? ((q) => (K.ters ? [-q[0], q[1], 105 - q[2]] : q))(yakinOrta(atak, t, T)) : top, bosluk = (K.ters ? -1 : 1) * .16 * T3((atak.sut + .3 - t) / .8);    
  let don = Math.atan2(y[2] - orta[2], y[0] - orta[0]) + bosluk * yariX, egil = 0, sigmaz = 1;
  egil = -Math.atan(y[1] * Math.cos(don) / (y[0] + 34)) - Math.atan((1 - 2 * K.ust) * tY);    
  const kale = g > 0 && !(K.yerAl && t > atak.cikti) ? uc(105, 34, 2.44) : null;
  for (let i = 0; i < 9; i++) {
    egil -= Math.atan((ustPay(durumu(y, don, egil, aci), oran) - K.ust) * 2 * tY) * .8;    
    const d0 = durumu(y, don, egil, aci), v = Math.min(...L.map(([p, a]) => ekranda(d0, oran, p)[1] * a)), v2 = Math.max(ekranda(d0, oran, top)[1] - K.dikey[1] - .25 * T3((t - atak.gol) / .6), kale ? (ekranda(d0, oran, kale)[1] - K.kaleUst) * g : -1);
    if (v2 > 0) egil += Math.atan(v2 * tY); else if (v < K.dikey[0]) egil += Math.atan((v - K.dikey[0]) * tY);
    const d = durumu(y, don, egil, aci), N = L.map(([p, a]) => { const e = ekranda(d, oran, p); return [e[0] * a, a]; }), sag = Math.max(...N.map((n) => n[0])), sol = Math.min(...N.map((n) => n[0]));
    if (K.alici && i > 5 && Math.abs(N[0][0]) > (K.topKenar ?? .45)) don += (N[0][0] - (K.topKenar ?? .45) * Math.sign(N[0][0])) * yariX;   else if (sag - sol > 2 * K.yatay) { don += (sag + sol) / 2 * yariX; sigmaz = Math.max(sigmaz, (sag - sol) / 2 / K.yatay); }
    else if (sag > K.yatay) don += (sag - K.yatay) * yariX; else if (sol < -K.yatay) don += (sol + K.yatay) * yariX;
    if (K.kenar) {   const a0 = durumu(y, don, egil, aci), tasma = kenarTasma(a0, oran, K.kenar), yer = ekranda(a0, oran, top)[1]; if (tasma > 0) egil += Math.max(0, Math.min(tasma, Math.atan((yer + .62) * tY))); }
  }
  return { don, egil, aci, sigmaz: K.ray ? (sigmaz <= (K.acilir ?? 1.22) ? sigmaz : Math.max(K.bosAcilir ?? K.acilir ?? 1.22, K.acilir - (sigmaz - K.acilir) * 1.5))   : sigmaz };
}
 
const yumusat = (A, dt, s) => { const n = Math.ceil(2.5 * s / dt), B = new Float64Array(A.length); for (let i = 0; i < A.length; i++) { let t = 0, w = 0; for (let j = -n; j <= n; j++) { const g = Math.exp(-((j * dt / s) ** 2) / 2); t += g * A[kis(i + j, 0, A.length - 1)]; w += g; } B[i] = t / w; } return B; };
const oku = (A, u) => { u = kis(u, 0, A.length - 1); const i = Math.min(A.length - 2, Math.floor(u)), k = u - i; return A[i] * (1 - k) + A[i + 1] * k; };
 
function yay(H, dtH, n, { w, onde }) {
  const dt = 1 / 120, C = new Float64Array(n); let k = oku(H, onde / dtH * .5), v = 0;
  for (let i = 0; i < n; i++) { C[i] = k; const h = oku(H, (i * dt + onde) / dtH); v += (w * w * (h - k) - 2 * w * v) * dt; k += v * dt; }
  return C;
}

 
export function duranTop(A) {
  const b = A.sure[0], T = A.top(b), y = A.olaylar.find((o) => o.vurus || o.tur === 'pas' || o.tur === 'sut'); if (!y || !y.kim) return null; let t = b; const son = Math.min(A.sure[1], b + 6); while (t < son) { const p = A.top(t); if (Math.hypot(p.x - T.x, p.y - T.y) > .15) break; t += .05; }
  const kos = T.x > 103.2 && (T.y < 1.8 || T.y > 66.2), dur = t - b; if (dur < .7 || (!kos && (T.x < 66 || T.x > 98))) return null; return { tip: kos ? 'korner' : 'serbest', kim: y.kim, son: t, x: T.x, y: T.y, dur };
}
function duranKam(D, dik) {  
  const h = D.tip === 'korner' ? [94, 34] : [105, 34], u = Math.hypot(h[0] - D.x, h[1] - D.y) || 1, d = [(h[0] - D.x) / u, (h[1] - D.y) / u], n = [-d[1], d[0]], K = D.tip === 'korner' ? { geri: 3.6, yan: D.y < 34 ? 1.0 : -1.0, boy: .8, bak: 1.7, ileri: 16, aci: 42 } : { geri: 7.4, yan: D.y < 34 ? 1.5 : -1.5, boy: 1.9, bak: 1.5, ileri: Math.min(22, u), aci: 30 };
  const P = (g, y) => [D.x + d[0] * g + n[0] * y, D.y + d[1] * g + n[1] * y]; return (o) => { const a = P(-K.geri + .35 * o, K.yan), b = P(K.ileri, 0); return { plan: 'duran', yer: uc(a[0], a[1], K.boy), bak: uc(b[0], b[1], K.bak), aci: dik ? K.aci * 1.25 : K.aci, near: .5, far: 340 }; };
}
import { seremoniKam } from './seremoni.js?v=46167438648147';
const BASPAY = .86;  
 
const cezaYakin = (atak, t) => { const p = atak.top(Math.min(t, atak.gol)); return 1 - 0.22 * T3((p[0] - 74) / 16) * (1 - 0 * T3((t - atak.sut + 1.6) / 1.2)); };
export function kameraYolu(atak, { W, H, kadraj = 'a', yakinlik = 1, ters = false, sabitYon = false }) {
  if (atak.seremoni) { const S = kadrajSec(W, H, kadraj); return { kadraj: S, kesme: Infinity, duranSon: null, al: (t) => seremoniKam(t, S.W < S.H) }; }
  const S = kadrajSec(W, H, kadraj), oran = S.W / S.H, K = { ...KADRAJ[S.ad === 'a' ? 'a' : 'yan'], ters: ters && (sabitYon || S.ad !== 'a') },   bas = atak.bas, kes = atak.kesme ?? Infinity, son = Math.max(atak.son, bas + .1);
   
  const genis = (S.ad === 'a' ? kis(.462 / oran, .8, 1.1) : kis(1.778 / oran, .8, 1.15)) * yakinlik;
  const dH = 1 / 20, nH = Math.ceil((son + 2 - bas) / dH), A = [new Float64Array(nH), new Float64Array(nH), new Float64Array(nH)];
  if (K.ray) { const R = new Float64Array(nH); for (let i = 0; i < nH; i++) { const x = atak.top(Math.min(bas + i * dH, son, atak.gol))[0]; R[i] = kis(105 - ((K.ters ? 105 - x : x) - K.ray), 42, 126  ); } const Q = yumusat(R, dH, .9); K.yerAl = (t) => [K.yer[0], K.yer[1], oku(Q, (t - bas) / dH)]; }
  for (let i = 0; i < nH; i++) { const t = Math.min(bas + i * dH, son), h = hedef(K, atak, t, oran, genis * (K.yerAl ? 1 : cezaYakin(atak, t))); A[0][i] = h.don; A[1][i] = h.egil; A[2][i] = h.aci * h.sigmaz; }
  const n = Math.ceil((son - bas) * 120) + 2;
  const don = yay(yumusat(A[0], dH, .16), dH, n, K.don || YAY.don), egil = yay(yumusat(A[1], dH, .3), dH, n, YAY.egil), zum = yay(yumusat(A[2], dH, .3), dH, n, K.zum || YAY.zum);
   
  if (K.ray) { const m = Math.ceil((son - bas) * 30) + 1, F = new Float64Array(m), G = new Float64Array(m); for (let i = 0; i < m; i++) { const t = bas + i / 30; if (t > son || t >= kes) break; const T = K.ters ? ((q) => [105 - q[0], 68 - q[1], q[2]])(bakilan(atak, t)) : bakilan(atak, t), y = K.yerAl(t), a = Math.atan2(y[2] - 105 + T[0], y[0] - T[1] + 34), yx = Math.atan(Math.tan(oku(zum, i * 4) * RAD / 2) * oran) * .82 / Math.cos(oku(egil, i * 4)), f = a - oku(don, i * 4); F[i] = f > yx ? f - yx : f < -yx ? f + yx : 0; } for (let i = 0; i < m; i++) { let e = 0; for (let j = Math.max(0, i - 6); j <= Math.min(m - 1, i + 6); j++) if (Math.abs(F[j]) > Math.abs(e)) e = F[j]; G[i] = e; } const Q = yumusat(G, 1 / 30, .08); for (let i = 0; i < n; i++) don[i] += oku(Q, i / 4); }
   
  const Y = uc(104.5, 71, 1.7), nY = 600, yk = new Float64Array(nY), yd = new Float64Array(nY), t0 = Math.min(kes, son) - .5; let k = null, v = 0;
  if (atak.golcu && kes < son) for (let i = 0; i < nY; i++) { const T = Math.min(t0 + i / 60 + .24, son), s = atak.yer(atak.golcu, T), g = atak.sarilan ? atak.yer(atak.sarilan, T) : s, o = .22 * T3((T - kes - .3) / .9) * T3((6 - Math.hypot(g[0] - s[0], g[1] - s[1])) / 3.5)    , p = uc(s[0] + (g[0] - s[0]) * o, s[1] + (g[1] - s[1]) * o, 0), a = Math.atan2(Y[2] - p[2], Y[0] - p[0]), u = Math.hypot(Y[2] - p[2], Y[0] - p[0]); if (k === null) k = a; v += (49 * (a - k) - 14 * v) / 60; k += v / 60; yk[i] = k; yd[i] = u; }
  const yAci = S.ad === 'a' ? K.yakinAci : K.yakinAci * kis(oran < 1.5 ? 1.778 / oran : 1, 1, 1.4);
  const DT = atak.duran && atak.duran.son + .28 < kes ? { son: atak.duran.son + .28, kam: duranKam(atak.duran, S.ad === 'a') } : null;
  return { kadraj: S, kesme: kes, duranSon: DT ? DT.son : null, al(t) {
    if (DT && t < DT.son) return DT.kam(kis((t - bas) / Math.max(.5, DT.son - bas), 0, 1));
    if (t >= kes) { const i = (t - t0) * 60, u = oku(yd, i), y = yonu(oku(yk, i), 0); return { plan: 'yakin', yer: Y, bak: [Y[0] + y[0] * u, 1.34, Y[2] + y[2] * u], aci: Math.max(yAci, 2 * Math.atan(BASPAY / Math.max(1.5, u)) / RAD)  , near: 1, far: 320 }; }
    const i = (t - bas) * 120; const d = durumu(K.yerAl ? K.yerAl(t) : K.yer, oku(don, i), oku(egil, i), oku(zum, i)), cv = (p) => (K.ters ? [-p[0], p[1], 105 - p[2]] : p); return { plan: 'yayin', yer: cv(d.yer), bak: cv(d.bak), aci: d.aci, near: 14, far: 340 };
  } };
}
export function yayinAtagi(A, { kesme = 1.16, sarilan = null } = {}) {    
  const O = A.olaylar, s = O.find((o) => o.tur === 'sut'), g = O.find((o) => o.tur === 'gol'), son = A.sure[1], sut = s ? s.t : Infinity, gol = g ? g.t : Infinity;
  const paslar = O.filter((o) => o.tur === 'pas' && o.kime && o.siddet > .5).map((o) => ({ cikis: o.t, alan: o.kime, varis: O.find((q) => q.t > o.t && q.kim === o.kime)?.t ?? o.t + 1.5 }));
   
  let yakin = null, enY = 6; if (g && s) for (const id of A.idler) if (id !== s.kim && id[0] === s.kim[0]) for (let t = gol + 1.5; t <= Math.min(son, gol + 5); t += .25) { const a = A.yer(id, t), b = A.yer(s.kim, t), m = Math.hypot(a.x - b.x, a.y - b.y); if (m < enY) { enY = m; yakin = id; } }
    let cikti = Infinity; if (s && !g) for (let t = s.t + .1; t < son; t += .04) { const p = A.top(t); if (p.x > 105.1 || p.y < -.1 || p.y > 68.1) { cikti = t; break; } }
  return { cikti, idler: A.idler, duran: A.J.seremoni ? null : duranTop(A), bas: A.sure[0], son, sut, gol, kesme: g ? Math.min(gol + kesme, son) : Infinity, golcu: s ? s.kim : A.J.golcu || null, seremoni: !!A.J.seremoni, sarilan: A.idler.includes(sarilan) ? sarilan : yakin, paslar, yer: (k, t) => { const p = A.yer(k, t); return [p.x, p.y]; }, top: (t) => { const p = A.top(t); return [p.x, p.y, p.h]; } };
}
export function uygula(kam, d, oran) {
  kam.position.set(...d.yer); kam.up.set(0, 1, 0); kam.lookAt(...d.bak);
  if (kam.fov !== d.aci || kam.aspect !== oran || kam.near !== d.near || kam.far !== d.far) { kam.fov = d.aci; kam.aspect = oran; kam.near = d.near; kam.far = d.far; kam.updateProjectionMatrix(); }
}
