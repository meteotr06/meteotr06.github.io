

export const SIC = 42;                                             
const DX = 3.72, DER = 2.05, PANO = -5.72, R = .11, ES = [0, 1, 2, 3, 4, 5, 14, 15, 16, 17, 18, 19, 20, 21, 6, 7, 8, 9, 10, 11, 12, 13], RAD = Math.PI / 180;
export const don = (P, G, o, x, z, a) => { const c = Math.cos(a), n = Math.sin(a), q1 = Math.sin(a / 2), q3 = Math.cos(a / 2); return { P: P.map((v) => { const u = v[0] - o[0], w = v[2] - o[2]; return [x + u * c + w * n, v[1], z - u * n + w * c]; }), G: G.map((b) => [q3 * b[0] + q1 * b[2], q3 * b[1] + q1 * b[3], q3 * b[2] - q1 * b[0], q3 * b[3] - q1 * b[1]]) }; };
const ayna = (L) => L.map((q) => ({ P: ES.map((j) => [-q.P[j][0], q.P[j][1], q.P[j][2]]), G: ES.map((j) => { const g = q.G[j]; return [g[0], -g[1], -g[2], g[3]]; }) }));
 
const gd = (k, n) => { k %= 2 * n; return k < n ? k : 2 * n - k; };
export const kalNo = (i, n) => (i < 0 ? gd(-i, 14) : i < n ? i : n - 1 - gd(i - n + 1, 24));
export const kutu = (x, z) => Math.hypot(Math.max(0, Math.abs(x) - DX - .06), z > 0 ? z : z < -DER ? -DER - z : 0);    
export const topHizi = (d) => 20 + 9 * Math.max(0, Math.min(1, (d - 6) / 19));                                        
const sure = (d, v) => { let t = d / v; for (let i = 0; i < 8; i++) t = d / v / (1 - .06 * t); return t; };
 
export const ucus = (V, j) => { const t = (j - V.m) / 60, s = t * (1 - .06 * t); return [V.p[0] + V.v[0] * s, Math.max(R, V.p[1] + V.v[1] * t - 4.905 * t * t), V.p[2] + V.v[2] * s]; };

 
export function kurOku(B) { const n = new DataView(B).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(B, 4, n))), K = { boy: J.boy }; for (const ad in J) { if (ad === 'boy') continue; const o = J[ad], [y, m] = o.y, a = new Int16Array(B, 4 + n + y, m * 154), L = []; for (let i = 0; i < m; i++) { const P = [], G = []; for (let j = 0; j < 22; j++) { const q = (i * 22 + j) * 3, r = m * 66 + (i * 22 + j) * 4; P.push([a[q] / 1000, a[q + 1] / 1000, a[q + 2] / 1000]); G.push([a[r] / 32767, a[r + 1] / 32767, a[r + 2] / 32767, a[r + 3] / 32767]); } L.push({ P, G }); }
  K[ad] = { J: o.J, son: o.son, tut: o.tut, L: [L, ayna(L)], T: [o.T, o.T.map((q) => [-q[0], q[1], q[2]])] }; } return K; }
const kayit = (H, K) => (K.kay ? H.KT[K.kay].L : H.KL)[K.yan > 0 ? 0 : 1];
 
const PBOY = .95;
function autYol(V) { if (V.yol) return V.yol; const L = []; let p = null, v = null; for (let j = 0; j < 170; j++) { if (!v) { const q = ucus(V, V.m + j), t = j / 60; if (V.p[1] + V.v[1] * t - 4.905 * t * t < R && j > 1) { const k = 1 - .12 * t; v = [V.v[0] * k * .82, Math.abs(V.v[1] - 9.81 * t) * .55, V.v[2] * k * .82]; } p = q; } else { v[1] -= 9.81 / 60; p = [p[0] + v[0] / 60, p[1] + v[1] / 60, p[2] + v[2] / 60]; if (p[1] < R) { p[1] = R; v[1] = Math.abs(v[1]) > .5 ? -v[1] * .55 : 0; v[0] *= .9; v[2] *= .9; } }
    if (p[2] < PANO + R && p[1] < PBOY && L.length && L[L.length - 1][2] >= PANO + R) { if (!v) { const t = j / 60; v = [V.v[0], V.v[1] - 9.81 * t, V.v[2]]; } v = [v[0] * .6, v[1] * .6, Math.abs(v[2]) * .32]; p = [p[0], p[1], PANO + R + .001]; } L.push(p.slice()); }
  Object.defineProperty(V, 'yol', { value: L, enumerable: false, configurable: true }); return L; }
export function hazirla(veri, KT = null) {
  const D = veri('gol'), m = D.tem, o = [D.T[m][0], 0, D.T[m][2]], a = Math.PI - Math.atan2(D.T[m + 3][0] - o[0], D.T[m + 3][2] - o[2]), kat = (Q) => Q.P.map((p, i) => don(p, Q.G[i], o, 0, 0, a));
  const F = kat(D), ARK = [1, 2, 3, 4].map((i) => kat(veri('a' + i))), SUR = don(D.T, [], o, 0, 0, a).P, K = veri('d'), ko = K.P[0][0], B = veri('b'), KAL = K.P.map((p, i) => don(p, K.G[i], ko, 0, 0, 0));
  const G = [{ F, ARK, SUR }, null], KL = [KAL, ayna(KAL)], iz = (L) => L.map((q) => [q.P[0][0], q.P[0][2]]);
  G[1] = { F: ayna(F), ARK: ARK.map(ayna), SUR: SUR.map((q) => [-q[0], q[1], q[2]]) };
   
  const u0 = veri('u'), us = u0.P[u0.P.length - 1][0], ub = u0.P[0][0], U1 = u0.P.map((p, i) => don(p, u0.G[i], ub, 0, 0, -Math.atan2(us[0] - ub[0], us[2] - ub[2])));
  return { m, KT, n: F.length, G, KL, B, U: [U1, ayna(U1)], IZ: G.map((g) => ({ F: iz(g.F), A: g.ARK.map(iz) })) };
}
const tasi = (q, C) => [C.x + q[0] * C.c - q[1] * C.s, C.z + q[0] * C.s + q[1] * C.c];                               

 
const UB = 24, uz = (H, C, n) => { const q = H.U[C.UZ.v][Math.min(H.U[0].length - 1, n - C.k2 - 1 + UB)].P[0], o = H.U[C.UZ.v][UB].P[0]; return tasi([q[0] - o[0], q[2] - o[2]], C.UZ); };
const gy = (H, C, n) => C.UZ && n > C.k2 ? uz(H, C, n) : tasi(H.IZ[C.yon].F[Math.max(0, Math.min(H.n - 1, n))], n > C.k2 && C.G3 ? C.G3 : C), arkC = (C, i, n) => (n > C.k2 ? C.ark3 : C.ark)[i], ay = (H, C, i, n) => { const A = arkC(C, i, n); return A && tasi(H.IZ[C.yon].A[i][n], A); };
 
const cevir = (C, pv, q, k) => { const t = C.t + k * RAD, c = Math.cos(t), s = Math.sin(t); return { x: q[0] - pv[0] * c + pv[1] * s, z: q[1] - pv[0] * s - pv[1] * c, t, c, s, k }; };

 
const kalYer = (q, K) => { const c = Math.cos(K.a), n = Math.sin(K.a); return [K.x + q[0] * c + q[2] * n, q[1], K.z - q[0] * n + q[2] * c]; };
export const kalPoz = (H, K, n) => { const L = kayit(H, K), q = L[kalNo(n - K.K0, L.length)].P; return q.map((v) => kalYer(v, K)); };
const ideal = (x, z) => { const D = Math.hypot(x, z), u = Math.min(1.25, D * .3); return [x / D * u, Math.max(.55, z / D * u)]; };
const EL = new Set([8, 9, 16, 17]);
 
function kalUygun(H, K, V, son, kurtar) {
  for (let n = K.K0; n <= Math.min(son, K.K0 + 112); n += 7) for (const v of kalPoz(H, K, n)) if (v[2] < .12 || Math.hypot(Math.abs(v[0]) - DX, v[2]) < .26) return false;
  const b = kurtar ? V.nk - 1 : V.gol + 1; for (let n = Math.max(V.m, b - 22); n <= b; n++) { const t = ucus(V, n), P = kalPoz(H, K, n); if (Math.abs(t[2] - K.z) > 3) continue; for (let j = 0; j < 22; j++) if (!(kurtar && EL.has(j)) && Math.hypot(P[j][0] - t[0], P[j][1] - t[1], P[j][2] - t[2]) < (EL.has(j) ? .20 : .30)) return false; }
  return true;
}
const golKare = (V) => { for (let j = V.m; j < V.m + 140; j++) if (ucus(V, j)[2] < -.02) return j; return null; };
function golTop(H, x, z, tx, ty) { const d = Math.hypot(tx - x, z), T = sure(d, topHizi(d)), s = T * (1 - .06 * T), V = { m: H.m, p: [x, R, z], v: [(tx - x) / s, (ty - R + 4.905 * T * T) / T, -z / s] }; V.y = Math.atan2(V.v[0], V.v[2]); V.gol = golKare(V); return V; }
const direkPay = (x, z, tx) => { const d = Math.hypot(tx - x, z), u = [(tx - x) / d, -z / d]; return Math.min(...[-DX, DX].map((p) => { const t = Math.max(0, Math.min(d + 1.2, (p - x) * u[0] - z * u[1])); return Math.hypot(x + u[0] * t - p, z + u[1] * t); })); };
function kaleciGol(H, V, x, z, tx, son) {
  const L = [], S = ideal(x, z), d = Math.hypot(tx - x, z), u = [(tx - x) / d, -z / d];  
  for (const k of [.75, .6, .45, .3, .15]) { const a = Math.atan2(x - S[0], z - S[1]) * k; for (const yan of [1, -1]) { const w = [yan * Math.cos(a), -yan * Math.sin(a)]; for (let e = .3; e <= 5.1; e += .3) for (const g of [.2, .45, .8, 1.2, 1.7]) {
    const q = [tx - u[0] * e, -u[1] * e], K = { x: q[0] - w[0] * (3.03 + g), z: q[1] - w[1] * (3.03 + g), a, yan }; if (K.z < .45 || K.z > 2.6 || Math.abs(K.x) > 3) continue; const uz = Math.hypot(K.x - S[0], K.z - S[1]), c = uz * 1.4 + uz * uz * 1.3 + (g - .2) * .8 + (.75 - k) * 1.2; const T = sure(d - e, topHizi(d)); K.K0 = Math.max(H.m + Math.round(T * 60) - 66, H.m + (d < 8 ? 9 : 15) - SIC); K.c = c; L.push(K); } } }
  return L.sort((a, b) => a.c - b.c).find((K) => kalUygun(H, K, V, son)) || null;
}
 
function kaleciPen(H, V, pen, tx, son) {
  const s = (tx > 0 ? 1 : -1) * (pen & 2 ? 1 : -1); for (const yan of [s, -s]) for (const g of [2, 6, 10, 14, 18]) for (const z of [.5, .62, .75]) { const K = { x: 0, z, a: 0, yan, K0: H.m + g - SIC, c: 0 }; if (kalUygun(H, K, V, son)) return K; }
  return null;
}
 
const ELK = new Set([8, 9, 16, 17]);
function temizMi(H, K, V, a, b, el) { for (let n = a; n <= b; n += 3) for (const v of kalPoz(H, K, n)) if (v[2] < .12 || Math.hypot(Math.abs(v[0]) - DX, v[2]) < .24) return false;
  for (let n = el ? Math.max(V.m, V.nk - 24) : V.m; n <= (el ? V.nk - 2 : V.nk + 23); n++) { const t = topYol(V, n), P = kalPoz(H, K, n); if (!el) for (const j of [9, 17]) if (Math.hypot(...[0, 1, 2].map((q) => P[j][q] + (P[j][q] - P[j - 1][q]) * .36 - t[q])) < .42) return false; for (let j = 0; j < 22; j++) { const u = Math.hypot(P[j][0] - t[0], P[j][1] - t[1], P[j][2] - t[2]); if (u < (ELK.has(j) ? (el ? 0 : .40) : el ? .17 : .42)) return false; } } return true; }
 
function kurtarisYap(H, x, z, tut, son, hedef) {
  if (!H.KT) return null; const L = [], S = ideal(x, z), a0 = Math.atan2(x - S[0], z - S[1]);
  for (const kay of tut ? ['al', 'yk', 'g1', 'g2', 'g3'] : ['yu']) { const Q = H.KT[kay]; for (const yan of [1, -1]) for (const k of [1, .8, .6, .4, .2]) { const a = a0 * k, c = Math.cos(a), s = Math.sin(a), q = Q.T[yan > 0 ? 0 : 1][0], rx = q[0] * c + q[2] * s, rz = -q[0] * s + q[2] * c;
    for (const dx of hedef ? [0, .2, -.2, .4, -.4, .6, -.6] : [0, .5, -.5, 1, -1, 1.5, -1.5, 2, -2]) { const tx = (hedef ? hedef.x : 0) + dx; if (Math.abs(tx) > 3.35 || (hedef && Math.abs(hedef.x) > .5 && tx * hedef.x < 0) || direkPay(x, z, tx) < .3) continue; for (let hz = .55; hz <= 3.4; hz += .15) { if (z - hz < 2.5) break; const hx = tx + (x - tx) * hz / z, K = { kay, x: hx - rx, z: hz - rz, a, yan }; if (K.z < .3 || Math.abs(K.x) > 3.1) continue; const uzk = Math.hypot(K.x - S[0], K.z - S[1]); if (uzk > 1.3) continue;
      const h = [hx, q[1], hz], d = Math.hypot(hx - x, hz - z), n = Math.max(8, Math.round(sure(d, topHizi(d)) * 60)), t = n / 60, sr = t * (1 - .06 * t); if (d / sr < 15) continue;
      const V = { m: H.m, p: [x, R, z], v: [(hx - x) / sr, (q[1] - R + 4.905 * t * t) / t, (hz - z) / sr], gol: null, nk: H.m + n, kp: h }; V.y = Math.atan2(V.v[0], V.v[2]); K.K0 = V.nk - Q.J; K.tx = tx; K.c = uzk * 1.6 + Math.abs(dx) * 1.2 + (hedef ? Math.abs(q[1] - hedef.y) * .9 : 0) + (1 - k) * .8;
      const tg = sure(Math.hypot(tx - x, z), d / sr); if (R + V.v[1] * tg - 4.905 * tg * tg > (tut ? 2.3 : 2.36)) continue;
      if (tut) { K.uz = Q.son - Q.J; } else {   const vz = -7.5, tc = hz / 7.5; V.kv = [V.v[0] * .3, (2.44 + .06 + R + .22 - q[1] + 4.905 * tc * tc) / tc, vz]; if (V.kv[1] > 7) continue; K.uz = 34; }
      K.V = V; L.push(K); } } } }
  L.sort((a, b) => a.c - b.c); let den = 0; for (const K of L) { if (den++ > 90) break; if (tut) elYol(H, K, K.V); if (temizMi(H, K, K.V, H.m, K.V.nk + K.uz, true)) return K; } return null;
}
 
function elYol(H, K, V) { V.el = H.KT[K.kay].T[K.yan > 0 ? 0 : 1].map((q) => kalYer(q, K)); V.kp = V.el[0]; }
 
function autYap(H, x, z, hedef, son) {
  if (!H.KT || !hedef) return null; const ust = hedef.y > 2.44, tx = hedef.x, d = Math.hypot(tx - x, z); if (ust ? hedef.y < 2.44 + .06 + R + .1 || Math.abs(tx) > 4.2 : Math.abs(tx) < DX + .06 + R + .06 || direkPay(x, z, tx) < .24) return null;
    { const y = Math.atan2(tx - x, z), g = [-DX, DX].map((p) => Math.atan2(p - x, z)), s = y < g[0] ? g[0] - y : y > g[1] ? y - g[1] : 0; if (s > 20 * RAD || z < 1.2) return null; }
  const n = Math.max(8, Math.round(sure(d, topHizi(d)) * 60)), t = n / 60, sr = t * (1 - .06 * t); if (d / sr < 15) return null; const V = { m: H.m, p: [x, R, z], v: [(tx - x) / sr, (hedef.y - R + 4.905 * t * t) / t, -z / sr], gol: null, nk: H.m + n, aut: ust ? 2 : 1, kp: [tx, hedef.y, 0] }; V.y = Math.atan2(V.v[0], V.v[2]); if (V.v[1] > 14) return null;
  const Y = autYol(V); for (let j = V.nk - V.m; j < V.nk - V.m + 30 && Y[j][2] > -DER - .1; j++) { const p = Y[j]; if (ust ? p[1] < 2.44 + .06 + R + p[2] * .15 : Math.abs(p[0]) < DX + R + .03) return null; }    
  const L = [], S = ideal(x, z), a0 = Math.atan2(x - S[0], z - S[1]); for (const [kay, on] of ust ? [['yu', 2], ['yu', 10], ['yu', -6]] : hedef.y < 1 ? [['al', 42], ['al', 50], ['yk', 30], ['yk', 36]] : [['yk', 30], ['yk', 36], ['al', 44]]) for (const k of [.9, .6, .3]) for (const ex of [0, .4, -.4, .8, -.8]) for (const ez of [0, .4]) { const yan = tx > 0 ? 1 : -1, K = { kay, x: S[0] + ex, z: S[1] + ez, a: a0 * k, yan, tx, uz: 20 }; K.K0 = V.nk - H.KT[kay].J + on; K.c = Math.hypot(ex, ez) * 1.5 + (.9 - k) + L.length * .001; K.V = V; L.push(K); }
  L.sort((a, b) => a.c - b.c); return L.find((K) => temizMi(H, K, V, H.m, V.nk + 22, false)) || null;
}

 
const BASLA = 48;
function yolPay(iz, C, a, b, T) { let e = 99; for (let n = a; n <= b; n += 4) { const q = tasi(iz[n], C); e = Math.min(e, kutu(q[0], q[1]), q[1] - PANO - .3); if (T) for (const k of T[(n / 4) | 0]) e = Math.min(e, Math.hypot(k[0] - q[0], k[1] - q[1]) - .2); if (e < .3) return e; } return e; }

 
const YONLER = [0, 15, -15, 30, -30, 45, -45, 60, -60, 80, -80, 100, -100, 125, -125, 150, -150, 180];
function arkYer(H, C, T, a0, b0, taban, once) {
  const Z = H.IZ[C.yon], e = Math.min(b0, H.n - 1), pv = Z.F[e], pq = gy(H, C, e), G = [], S = []; for (let n = a0; n <= b0; n += 4) G.push(gy(H, C, n));
  Z.A.forEach((a, ix) => { let en = null; const A0 = YONLER.map((k) => cevir(taban, pv, pq, k)); if (once && once[ix]) { const q = tasi(a[a0], once[ix]); for (const A of A0) { const w = tasi(a[a0], A); A.u = Math.hypot(w[0] - q[0], w[1] - q[1]); } A0.sort((x, y) => x.u - y.u); }
    for (const A of A0) { if (yolPay(a, A, a0, b0, T) < .9) continue; let iyi = true; const I = []; for (let i = 0, m = a0; m <= b0 && iyi; m += 4, i++) { const q = tasi(a[m], A); I.push(q); if (Math.hypot(q[0] - G[i][0], q[1] - G[i][1]) < 1.15 || (q[1] < .5 && Math.abs(q[0]) < 7)) iyi = false; for (const s of S) if (s && Math.hypot(q[0] - s.I[i][0], q[1] - s.I[i][1]) < 1) iyi = false; if (m >= H.m && m < (C.V.gol ?? C.V.nk)) { const w = ucus(C.V, m); if (Math.hypot(q[0] - w[0], q[1] - w[2]) < 1) iyi = false; } } if (iyi) { en = { A, I }; break; } }
    S.push(en); });
  return S.map((s) => s && s.A);
}
 
function deger(H, C, K) { for (let n = H.m; n <= (C.UZ ? C.k2 : C.son); n += 3) { const q = gy(H, C, n), Cn = n > C.k2 && C.G3 ? C.G3 : C; if (Math.hypot(q[0] - K.x, q[1] - K.z) > 5) continue; const P = kalPoz(H, K, n); if (Math.min(Math.hypot(P[0][0] - q[0], P[0][2] - q[1]), Math.hypot(P[5][0] - q[0], P[5][2] - q[1])) > 2) continue; const g = H.G[C.yon].F[n].P; for (const j of [0, 5, 9, 11, 12, 13, 17, 19, 20, 21]) { const a = tasi([g[j][0], g[j][2]], Cn); for (const p of P) if (Math.hypot(p[0] - a[0], p[1] - g[j][1], p[2] - a[1]) < .36) return true; } } return false; }

 
const izle = (H, C, off, n) => { let x = off[0], z = off[1]; for (let j = -30; j <= 30; j += 6) { const q = gy(H, C, n + j); x += q[0] / 11; z += q[1] / 11; } return [x, z]; };
 
const arada = (k, h, q, pay) => { const dx = h[0] - k[0], dz = h[1] - k[1], d = Math.hypot(dx, dz), t = ((q[0] - k[0]) * dx + (q[1] - k[1]) * dz) / d; return t > .2 && t < d - .7 && Math.abs((q[0] - k[0]) * dz - (q[1] - k[1]) * dx) / d < pay; };
const fileden = (k, h) => { for (let i = 0; i <= 12; i++) if (kutu(k[0] + (h[0] - k[0]) * i / 12, k[1] + (h[1] - k[1]) * i / 12) < .12) return true; return false; };
const kamYer = (k) => kutu(k[0], k[1]) > .7 && k[1] > PANO + 1.4 && Math.abs(k[0]) < 36 && !(k[1] < .4 && Math.abs(k[0]) < 5.2);
function izKamera(H, C, IK, taban, a, b, digerleri, kota) {
  let en = null; const [az0, r0, f0, ek] = taban; for (const r of [r0, r0 * .82, r0 * .66]) for (let da = -160; da <= 180; da += 20) {
    const c = Math.abs(da) / 20 + (r0 - r) * .5; if (en && c >= en.c) continue; const t = (a > C.k2 && C.G3 ? C.G3.t : C.t) + (C.yon ? -1 : 1) * (az0 + da) * RAD, off = [Math.sin(t) * r, -Math.cos(t) * r]; let kapa = 0, say = 0, iyi = true;
    for (let n = a; n <= b && iyi; n += 6) { const m = IK[n] || (IK[n] = izle(H, C, [0, 0], n)), k = [m[0] + off[0], m[1] + off[1]], h = gy(H, C, n); say++; if (!kamYer(k) || fileden(k, h)) { iyi = false; break; } let v = 0; for (const q of digerleri(n)) { if (Math.hypot(q[0] - k[0], q[1] - k[1]) < 1.95) { iyi = false; break; } if (arada(k, h, q, .55)) v = 1; } kapa += v; }
    if (iyi && kapa <= say * kota) en = { c, k: { ...ek, f: +(f0 * r0 / r).toFixed(1), iz: [off[0], ek.y, off[1]] } }; }
  return en;
}
const ORAN = 16 / 9;
 
function sigdir(p, N, pay) { const b = [0, 1, 2].map((i) => (Math.min(...N.map((q) => q[i])) + Math.max(...N.map((q) => q[i]))) / 2); let f = 0; for (let tur = 0; tur < 3; tur++) { const F = [b[0] - p[0], b[1] - p[1], b[2] - p[2]], d = Math.hypot(...F), i = F.map((v) => v / d), y = Math.hypot(i[0], i[2]), s = [-i[2] / y, 0, i[0] / y], u = [-i[0] * i[1] / y, y, -i[2] * i[1] / y]; let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const q of N) { const w = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], D = w[0] * i[0] + w[1] * i[1] + w[2] * i[2]; if (D < .8) return null; const X = (w[0] * s[0] + w[2] * s[2]) / D, Y = (w[0] * u[0] + w[1] * u[1] + w[2] * u[2]) / D; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
  f = 2 * Math.atan(Math.max((x1 - x0) / 2 / ORAN, (y1 - y0) / 2) * pay) / RAD; for (let q = 0; q < 3; q++) b[q] += (s[q] * (x0 + x1) / 2 + u[q] * (y0 + y1) / 2) * d; } return { b, f }; }
function kaleKamera(H, C, a, b, digerleri, yakin) {  
  const dg2 = (n) => digerleri(n).slice(0, -2);
  const K = C.K, V = C.V, s = K.yan, top = [], NK = [], NG = [], y = s * (DX + .1); let en = null; for (let n = a; n <= b; n += 2) { const t = topYol(V, n); if (t) top.push([n, t]); if ((n - a) % 4) continue; for (const j of [0, 5, 9, 13, 17, 21]) NK.push(kalPoz(H, K, n)[j]); if (yakin) { const q = gy(H, C, n); NG.push([q[0] - .5, .02, q[1]], [q[0] + .5, 1.85, q[1]]); for (const j of [5, 9, 13, 17, 21]) { const e = H.G[C.yon].F[n].P[j], w = tasi([e[0], e[2]], C); NG.push([w[0], e[1], w[1]]); } } }
  const son = V.gol ?? V.nk, N = [...NK, ...NG, ...(V.el && !yakin ? [] : [[y, .1, 0], [y, 2.3, 0]]), ...top.filter(([n]) => yakin || n > son - 7).filter(([n, t]) => V.gol != null ? n <= V.gol + 2 || t[2] > 0 : n < V.nk + (V.aut ? 7 : V.el ? 45 : 12)).map((q) => q[1])], A = [];
  if (yakin) { const m = gy(H, C, H.m), o = [(m[0] + V.p[0] + V.v[0] * .2) / 2, m[1] / 2]; for (let g = -80; g <= 80; g += 10) for (const r of [7.5, 9, 11, 13]) for (const h of [1.25, 2.3]) A.push([[o[0] + Math.sin(g * RAD) * r, h, o[1] + Math.cos(g * RAD) * r], (h > 2 ? 1 : 0) + Math.abs(r - 9) * .25]); }
  else for (const x of [4.9, 3.2, 1.4, 6.8, -.6, -2.6, -4.6, 8.8, -7]) for (const z of [9.4, 8, 6.6, 11.5]) A.push([[s * x, .85, z], Math.abs(x - 4.9) * .35 + Math.abs(z - 9.4) * .3]);
  for (let [p, c0] of A) { if (V.nk) { const g = Math.abs(((Math.atan2(p[0] - K.x, p[2] - K.z) - K.a + 3 * Math.PI) % (2 * Math.PI)) - Math.PI) / RAD; c0 += Math.max(0, g - 30) * .05; } if (en && c0 >= en.c) continue; const k = [p[0], p[2]]; if (!kamYer(k) || k[1] < 1.2) continue; const q = sigdir(p, N, 1.12); if (!q || q.f > (V.aut ? 44 : yakin ? 40 : 34)) continue; let c = c0 + Math.max(0, q.f - 26) * .15 + (yakin ? Math.max(0, Math.atan2(Math.abs(k[0] - K.x), k[1]) / RAD - 48) * .1 : 0), iyi = true, kapa = 0;
    for (let i = 1; i < top.length && iyi; i++) if (Math.hypot(top[i][1][0] - p[0], top[i][1][1] - p[1], top[i][1][2] - p[2]) < 1.3) iyi = false; for (let j = V.m; j < son && iyi; j += 2) { const t = ucus(V, j); if (Math.hypot(t[0] - p[0], t[1] - p[1], t[2] - p[2]) < 1.1) iyi = false; } if (!iyi) continue;
    for (let n = a; n <= b && iyi; n += 6) { const kk = kalPoz(H, K, n), h = [kk[0][0], kk[0][2]], g = gy(H, C, n), L = digerleri(n).slice(); L.pop(); L.pop(); for (const o of [...L, g]) { if (Math.hypot(o[0] - k[0], o[1] - k[1]) < 1.7) { iyi = false; break; } if (arada(k, h, o, .6) || (yakin && o !== g && arada(k, g, o, .5))) kapa++; } if (yakin && n < V.gol) { const w = Math.abs(((Math.atan2(g[0] - k[0], g[1] - k[1]) - Math.atan2(h[0] - k[0], h[1] - k[1]) + 3 * Math.PI) % (2 * Math.PI)) - Math.PI) / RAD; if (w < 6) c += .8; } }
      if (iyi) for (const [n, t] of top) { if (n < V.m + 3 || n > son + 6) continue; const h = [t[0], t[2]]; for (const o of [gy(H, C, n), ...dg2(n)]) if (arada(k, h, o, .42)) c += yakin ? .9 : .5; }
    if (!iyi || kapa > 1) continue; c += kapa * 1.5; if (!en || c < en.c) en = { c, k: { kal: 1, f: +Math.max(yakin ? 20 : V.el ? 16 : 22, q.f).toFixed(1), p, b: q.b, bul: .010, el: .010, ...(yakin ? { genis: 1 } : {}) } }; }
  return en;
}
 
export function topYol(V, n) { if (n < V.m) return null; if (V.aut) { const L = autYol(V); return L[Math.min(L.length - 1, n - V.m)]; } if (V.el && n >= V.nk) return V.el[Math.min(V.el.length - 1, n - V.nk)]; if (!(V.nk && n > V.nk)) return V.gol != null && n > V.gol ? ucus(V, V.gol) : ucus(V, n); let t = (n - V.nk) / 60, y = V.kp[1], u = V.kv[1], k = 0; const c = [V.kp[0] + V.kv[0] * t, 0, V.kp[2] + V.kv[2] * t]; for (;;) { const ts = (u + Math.sqrt(u * u + 19.62 * (y - R))) / 9.81; if (ts >= t || k > 4) { c[1] = Math.max(R, y + u * t - 4.905 * t * t); return c; } t -= ts; u = (9.81 * ts - u) * .55; y = R; k++; } }



const uzYol = (L, q) => { let e = 99; for (const p of L) { const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2; if (d < e * e) e = Math.sqrt(d); } return e; };
const KOVA = [[16, 2, 20, 0], [17, 1, 35, 1]];                                                               
function kovala(H, C, ord, cam, gor, top) {
  const L = [], k2 = C.KES[1][1], ku = [Math.sin(C.t), -Math.cos(C.t)], FY = []; for (let n = BASLA; n <= k2; n += 3) FY.push(gy(H, C, n));
  for (const [rol, ix, geri, ayn] of KOVA) { const iz = H.IZ[ayn].A[ix], m = H.m - geri, p = iz[m], q0 = iz[m - 9], h0 = Math.atan2(p[0] - q0[0], -(p[1] - q0[1])); let en = null;
    for (const [b, y] of [[-1.2, 2.1], [-1.2, -2.1], [-2.4, 1.9], [-2.4, -1.9], [-.2, 2.6], [-.2, -2.6], [-3.6, 2.2], [-3.6, -2.2], [-2, 3.6], [-2, -3.6], [-5, 2.6], [-5, -2.6]]) { if (en) break; for (const da of [0, 12, -12, 25, -25]) {
      const h = ord(b, y), t = Math.atan2(ku[0], -ku[1]) + da * RAD - h0, c = Math.cos(t), s = Math.sin(t), A = { x: h[0] - p[0] * c + p[1] * s, z: h[1] - p[0] * s - p[1] * c, t, c, s, ix, geri, ay: ayn }; let iyi = true;
      for (let i = 0, n = BASLA; n <= k2 && iyi; n += 3, i++) { const q = tasi(iz[n - geri], A); if (q[1] < 1.6 || Math.abs(q[0]) > 34 || kutu(q[0], q[1]) < 1.2 || uzYol(FY, q) < 1.15) iyi = false; else { for (let a = 0; a < 4 && iyi; a++) if (C.ark[a]) { const w = ay(H, C, a, n); if (Math.hypot(w[0] - q[0], w[1] - q[1]) < 1.2) iyi = false; } if (iyi) for (const o of L) { const w = tasi(H.IZ[o.A.ay].A[o.A.ix][n - o.A.geri], o.A); if (Math.hypot(w[0] - q[0], w[1] - q[1]) < 1.5) iyi = false; } if (iyi && uzYol(top, q) < 1.3) iyi = false; if (iyi) for (const [a, e, kn, k3] of cam) if (n >= a && n <= e && Math.hypot(kn(n)[0] - q[0], kn(n)[1] - q[1]) < (k3 && k3.genis ? 5.5 : 3.4)) iyi = false; if (iyi && gor(n).some(([k, g]) => arada(k, g, q, .6))) iyi = false; } }
      if (iyi) { en = A; break; } } }
    if (en) L.push({ rol, A: en }); }
  return L;
}
function bekYer(H, C, KES, eksik) {
  const { x, z, V } = C, D = Math.hypot(x, z), yn = x > 0 ? 1 : -1, tx = V.gol != null ? ucus(V, V.gol)[0] : C.K.tx, u = [(tx - x) / Math.hypot(tx - x, z), -z / Math.hypot(tx - x, z)], w = [-u[1], u[0]], sol = C.yon ? 1 : -1, ord = (b, y) => [x + u[0] * b + w[0] * y, z + u[1] * b + w[1] * y], k2 = KES[1][1];
  const pen = C.pen ? (q, rol) => rol === 22 || ((q[1] > 16.9 || Math.abs(q[0]) > 20.5) && Math.hypot(q[0], q[1] - 11) > 9.4) : null;    
  const IST = C.pen ? [[14, [7.4, 17.5]], [3, [-7.2, 17.6]], [16, [-9, 17.4]], [5, [9.2, 17.7]], [15, [-10.9, 17.6]], [6, [11, 17.5]], [17, [12.8, 17.8]], [4, [-12.7, 17.4]], [22, [-9.5 * sol, 12.5]]] : [[14, ord(Math.min(4.2, D * .35), -2.4 * sol)], [15, [-yn * 4.6, Math.max(4.6, Math.min(12, z * .62))]], [22, ord(-8.5, 5 * sol)], ...eksik.map((r, i) => [r, ord(-3 - i * 1.6, (6 + i * 1.8) * sol)])];
   
  const yol = [[], [], []]; for (let n = BASLA; n <= C.son; n += 4) { const Y = yol[n > k2 ? 2 : 0]; Y.push(gy(H, C, n)); for (let i = 0; i < 4; i++) { const q = ay(H, C, i, n); if (q) Y.push(q); } const k = kalPoz(H, C.K, n); Y.push([k[0][0], k[0][2]], [k[5][0], k[5][2]]); }
  for (let n = BASLA; n < H.m; n += 8) yol[1].push(tasi([H.G[C.yon].SUR[n][0], H.G[C.yon].SUR[n][2]], C)); const ucan = []; for (let n = V.m; n <= C.son; n += 1) { const t = topYol(V, n); ucan.push([t[0], t[2]]); if (V.gol != null && n > V.gol) break; } yol[1].push(...ucan);
  const kamN = ([a, b, k]) => { const M = {}; return [a, b, (n) => (k.p ? [k.p[0], k.p[2]] : M[n] || (M[n] = izle(H, C, [k.iz[0], k.iz[2]], n))), k]; }, KN = KES.map(kamN), GN = {};
  const gorN = (n) => GN[n] || (GN[n] = (() => { const r = []; for (const [a, b, kn, k] of KN) { if (n < a || n > b) continue; const p = kn(n), g = gy(H, C, n); if (!k.kal || k.genis) r.push([p, g]); if (k.kal) { const q = kalPoz(H, C.K, n)[0]; r.push([p, [q[0], q[2]]]); if (n >= V.m) { const t = topYol(V, n); if (V.gol == null || n > V.gol - 14) r.push([p, [t[0], t[2]]]); } } } return r; })());
  const KV = C.pen ? [] : kovala(H, C, ord, KN, gorN, ucan); for (const o of KV) for (let n = BASLA; n <= k2; n += 6) yol[0].push(tasi(H.IZ[o.A.ay].A[o.A.ix][n - o.A.geri], o.A));
  const S = [], bul = (h, R, sonra, rol) => { const cam = [], gor = []; for (const [a, b, kn] of KN.slice(sonra ? 2 : 0)) for (let n = a; n <= b; n += 8) { cam.push(kn(n)); gor.push(...gorN(n)); } for (let r = 0; r <= R; r += .7) for (let i = 0; i < (r ? 14 : 1); i++) { const q = [h[0] + Math.sin(i * .449 + r) * r, h[1] + Math.cos(i * .449 + r) * r]; if (q[1] < 1.5 || Math.abs(q[0]) > 32 || (q[1] < 3 && Math.abs(q[0]) < 5) || (pen && !pen(q, rol))) continue; if ((!sonra && (uzYol(yol[0], q) < 1.25 || uzYol(yol[1], q) < 1.4)) || uzYol(yol[2], q) < 1.25 || uzYol(S.map((s) => s.q), q) < (pen ? 1.3 : 2) || uzYol(cam, q) < 3.2 || gor.some(([k, g]) => arada(k, g, q, .75))) continue; return q; } return null; };
  const F3 = gy(H, C, C.son);
   
  for (const o of KV) { const iz = H.IZ[o.A.ay].A[o.A.ix], a = tasi(iz[k2 - o.A.geri], o.A), b = tasi(iz[k2 - o.A.geri - 12], o.A), q = KN[2] ? bul([a[0] * 2 - b[0], a[1] * 2 - b[1]], 4, true) : a; if (q) { S.push({ rol: o.rol, q, kos: o.A }); } }
  for (const [rol, h] of [...IST, ...(pen ? [] : KOVA).filter((k) => !S.some((s) => s.rol === k[0])).map((k, i) => [k[0], ord(i ? -4.4 : Math.min(1.5, D * .2), (i ? -4.4 : 5.2) * sol)])]) { const q = bul(h, pen ? 5 : 14, false, rol); if (q) S.push({ rol, q }); }
   
  if (V.gol != null && KES[2]) { const boy = Math.min(H.U[0].length - 1, C.son - k2 - 1), pay = H.U[0].length - 1 - boy, cam = [], gor = []; for (let n = KES[2][0]; n <= C.son; n += 8) { cam.push(KN[2][2](n)); gor.push(...gorN(n)); }
    const YU = []; S.forEach((o, i) => { if (o.rol < 11 || o.rol > 21) return; const v = i % 2, b = Math.round(pay * ((i * 2) % 5) / 4), I = H.U[v], h0 = I[b].P[0]; let bul3 = null;
      for (const da of [0, 25, -25, 50, -50, 75, -75, 100, -100]) { const a = (da + ((i % 3) - 1) * 14) * RAD, c = Math.cos(a), s = Math.sin(a), L = []; for (let j = 0; j <= boy; j += 8) { const u = I[b + j].P[0], x1 = u[0] - h0[0], z1 = u[2] - h0[2]; L.push([o.q[0] + x1 * c + z1 * s, o.q[1] - x1 * s + z1 * c]); }
        if (L.every((q) => q[1] > 1.5 && Math.abs(q[0]) < 33 && uzYol(yol[2], q) > 1.25 && uzYol(cam, q) > 3.2 && !gor.some(([k, g]) => arada(k, g, q, .75)) && S.every((d, k) => k === i || uzYol(YU[k] ? YU[k] : [d.q], q) > 1.3))) { bul3 = { a, v, b, L }; break; } }
      if (bul3) { o.yur = { a: bul3.a, v, b, bas: k2 + 1 }; YU[i] = bul3.L; } }); }
  return S.map(({ rol, q, kos, yur }, i) => ({ rol, yur, x: q[0], z: q[1], kos, kosSon: kos ? k2 : 0, a: (kos ? Math.atan2(F3[0] - q[0], F3[1] - q[1]) : Math.atan2(x - q[0], z - q[1])) + (i % 3 - 1) * .12 }));
}

 
const KOSE = [2.95, 2.6, 2.25, 1.9];
export function coz(H, { yer = null, yon = 0, tur = 'gol', tut = 0, pen = 0, hedef = null } = {}) {
  let [gx, gz] = yer || [yon ? -4.3 : 4.3, 15.5]; gz = Math.max(1.2, gz); const kur = tur !== 'gol', HL = [[0, 0]]; for (let r = .5; r <= (kur ? 1.5 : 4); r += .5) for (let i = 0; i < 12; i++) HL.push([Math.sin(i * RAD * 30) * r, Math.cos(i * RAD * 30) * r]);
  if (pen) { gx = 0; gz = 11; HL.length = 1; }
  let en = null; const mz = H.IZ[yon];
  for (const [ex, ez] of HL) { const fark = Math.hypot(ex, ez), x = gx + ex, z = gz + ez; if (en && fark > Math.max(en.fark + .01, en.bed > 12 ? .51 : 0)) break;   if (z < 1.2 || Math.abs(x) > 33) continue; const L = [], D = Math.hypot(x, z), ac = Math.abs(Math.atan2(x, z)) / RAD, yn = x > 0 ? 1 : -1;
    const ADAY = []; if (kur) { const q = tur === 'aut' ? autYap(H, x, z, hedef, H.m + 80) : kurtarisYap(H, x, z, tut, H.m + 80, hedef); if (q) ADAY.push([q.tx, q.V, q, q.c]); } else if (pen) KOSE.forEach((k, i) => ADAY.push([(pen & 1 ? 1 : -1) * k, null, null, ((i + (pen >> 2) * 2) % 4) * .5])); else for (const sg of [1, -1]) for (const k of KOSE) { const tx = sg * k; if (direkPay(x, z, tx) < .3) continue; const uzak = sg !== yn; ADAY.push([tx, null, null, (KOSE[0] - k) * 2 + (D < 1 ? 0 : ac > 30 ? (uzak ? 0 : 5) : ac > 8 ? (uzak ? 1.5 : 0) : 0)]); }
    for (const [tx, V0, K0, c0] of ADAY) { const tb = Math.atan2(tx - x, z); for (const de of [0, 4, -4, 8, -8]) { const t = tb + de * RAD, C = { x, z, t, c: Math.cos(t), s: Math.sin(t), yon, pen, son: 300, k2: 999 }; if (yolPay(mz.F, C, BASLA, H.m + 34) < .75) continue; L.push({ ...C, tx, V0, K0, de, h: fark * 10 + c0 + Math.abs(de) * .12 }); } }
    L.sort((a, b) => a.h - b.h); let den = 0; const ONB = {}; for (const C of L) { if (en && C.h >= en.bed) break; if (den++ > 7) break; const s = tamamla(H, C, kur, ONB); if (s && (!en || s.bed < en.bed)) { en = s; en.fark = fark; } } }
  if (!en) return null; en.gercek = yer; en.BK = bekYer(H, en, en.KES, [3, 5, 6, 4].filter((r, i) => !en.ark[i] || (!kur && !en.ark3[i])));
  if (pen) {   en.bekle = [3, 5, 6, 4].map((r, i) => (en.ark3[i] ? en.BK.find((q) => q.rol === r) || { x: (i % 2 ? 1 : -1) * 24, z: 44 + i * 2, a: Math.PI } : null)); en.BK = en.BK.filter((q) => !en.bekle.includes(q)); } return en;
}
const UZUN = 74;                                                   
function tamamla(H, C, kur, ONB) {
  const { x, z } = C, D = Math.hypot(C.tx - x, z), h = C.pen ? ((C.pen * 5) % 7 - 3) * .16 : ((Math.abs(Math.round(x * 37 + z * 91)) % 7) - 3) * .09; let V = C.V0, K = C.K0; if (!kur) { if (ONB[C.tx] === undefined) { V = golTop(H, x, z, C.tx, Math.min(1.3, .62 + .032 * D) + h); K = V.gol == null ? null : C.pen ? kaleciPen(H, V, C.pen, C.tx, 300) : kaleciGol(H, V, x, z, C.tx, 300); ONB[C.tx] = K && [V, K]; } if (!ONB[C.tx]) return null; [V, K] = ONB[C.tx]; V = { ...V }; }
  if (C.pen) V.pen = C.pen; C.V = V; C.K = K; const son = V.gol ?? V.nk, yakin = !!C.pen || son - H.m < 27, k1 = C.dar ? H.m + 5 : yakin ? H.m - 6 : H.m + 14 + Math.max(0, Math.round((son - H.m - 46) * .5)); let k2 = kur ? Math.min(V.nk + (K.uz ?? 24), H.n - 76) : V.gol + 22; C.yakin = yakin; if (kur) { while (k2 > V.nk + 18 && Math.hypot(gy(H, { ...C, k2: 999 }, k2)[0] - kalPoz(H, K, k2)[0][0], gy(H, { ...C, k2: 999 }, k2)[1] - kalPoz(H, K, k2)[0][2]) < 1.5) k2--; C.son = k2; }
  C.k2 = k2; const T = [], F = H.IZ[C.yon].F; for (let n = 0; n <= C.son + (kur ? UZUN : 0); n += 4) { const k = kalPoz(H, K, n); T[(n / 4) | 0] = [k[0], k[5], k[12], k[20], k[9]].map((q) => [q[0], q[2]]); }
  if (yolPay(F, C, BASLA, k2, T) < .6) return null; C.ark = C.pen ? [null, null, null, null] : arkYer(H, C, T, BASLA, k2, C); C.ark3 = C.ark;
  const DG = {}, dg = (n) => DG[n] || (DG[n] = dgYap(n)), dgYap = (n) => { const L = []; for (let i = 0; i < 4; i++) { const q = ay(H, C, i, n); if (q) L.push(q); } const k = kalPoz(H, K, n); L.push([k[0][0], k[0][2]], [k[5][0], k[5][2]]); return L; };
  let IK = {};  
   
  let en3 = null; if (!kur) { const e2 = gy(H, C, k2); let den = 0; for (const k of [0, 10, -10, 20, -20, 30, -30, 45, -45, 60, -60, 80, -80, 100, -100, 125, -125, 150, -150]) { if (yakin && Math.abs(k) > 45) break; const G3 = cevir(C, F[k2], e2, k); let iyi = yolPay(F, G3, k2 + 1, C.son, T) > .9; for (let n = k2 + 1; n <= C.son && iyi; n += 6) { const q = tasi(F[n], G3); if (q[1] < 1 && Math.abs(q[0]) < 9 || q[1] < -1.5 || Math.abs(q[0]) > 34.5) iyi = false; } if (!iyi) continue;
      C.G3 = G3; if (deger(H, C, K)) { C.G3 = null; continue; } C.ark3 = arkYer(H, C, T, k2 + 1, C.son, G3, C.ark); for (const n in DG) if (+n > k2) delete DG[n]; IK = {}; const a3 = izKamera(H, C, IK, [61, 7.52, 19, { y: .9, bul: .013, el: .012 }], k2 + 1, C.son, dg, .25); const bed = a3 && a3.c + Math.abs(k) / 25 + C.ark3.filter((v) => !v).length * 1.5; if (a3 && (!en3 || bed < en3.bed)) en3 = { bed, a3, G3, ark3: C.ark3 }; if (en3 && ++den > 2) break; }
    if (!en3) return null; C.G3 = en3.G3; C.ark3 = en3.ark3; IK = {}; for (const n in DG) delete DG[n]; } else { if (deger(H, C, K)) return null; en3 = uzul(H, C, dg, DG, T); if (!en3) return null; }
  const a1 = izKamera(H, C, IK, [-50, 8.09, 22, { y: .95, bul: .012, top: yakin ? 0 : .8, el: .010 }], BASLA, k1, dg, .12); if (!a1) return null; const a2 = kaleKamera(H, C, k1 + 1, k2, dg, yakin && !C.dar); if (!a2) return kur && yakin && !C.dar ? tamamla(H, { ...C, dar: 1, G3: null, UZ: null }, kur, ONB) : null;
  const KES = [[BASLA, k1, a1.k], [k1 + 1, k2, a2.k]]; if (kur && en3) { C.UZ = en3.UZ; C.G3 = en3.G3; C.ark3 = [null, null, null, null]; C.son = k2 + UZUN; } if (en3) KES.push([k2 + 1, C.son, en3.a3.k]); return { ...C, KES, bed: C.h + a1.c + a2.c + K.c + (en3 ? en3.bed : 0) + C.ark.filter((v) => !v).length * 1.5 };
}
 
function uzul(H, C, dg, DG, T) {
  const k2 = C.k2, q = gy(H, C, k2), o = gy(H, C, k2 - 10), h0 = Math.atan2(q[0] - o[0], q[1] - o[1]), v = Math.abs(Math.round(C.x * 13 + C.z * 7)) % 2, a3 = C.ark3, son0 = C.son; let en = null; C.son = k2 + UZUN; C.ark3 = [null, null, null, null];
  for (const da of [0, 30, -30, 60, -60, 90, -90, 125, -125, 160, -160, 180]) { const a = h0 + da * RAD; if (en && Math.abs(da) / 40 >= en.bed) break; C.UZ = { v, a, x: q[0], z: q[1], c: Math.cos(a), s: -Math.sin(a) }; C.G3 = { t: Math.PI - a }; for (const n in DG) if (+n > k2) delete DG[n]; let iyi = true; for (let n = k2 + 1; n <= C.son && iyi; n += 8) { const w = gy(H, C, n); if (w[1] < 1.2 || Math.abs(w[0]) > 33) iyi = false; const k = T[(n / 4) | 0]; if (k) for (const u of k) if (Math.hypot(u[0] - w[0], u[1] - w[1]) < 1) iyi = false; } if (!iyi) continue;
    const k3 = izKamera(H, C, {}, [C.yon ? -22 : 22, 4.6, 19, { y: 1.45, by: 1.27, bul: .014, el: .008 }], k2 + 1, C.son, dg, .15); if (k3 && (!en || k3.c + Math.abs(da) / 40 < en.bed)) en = { bed: k3.c + Math.abs(da) / 40, a3: k3, UZ: C.UZ, G3: C.G3, ark3: C.ark3 }; }
  C.UZ = null; C.G3 = null; C.ark3 = a3; C.son = son0; for (const n in DG) if (+n > k2) delete DG[n]; return en;
}
 
const durus = (H, q, b, n) => { const m = (b + n) % 208, j = m < 104 ? m : 208 - m; return don(H.B.P[j], H.B.G[j], H.B.P[b][0], q.x, q.z, q.a + 27 * RAD); };
 
 
function kilit(F) {
  if (!F || F.length < 12) return F; const N = F.length, G = 8, yum = (t) => t * t * (3 - 2 * t);
  for (const u of [13, 21]) { const P0 = F.map((q) => q && q.P[u].slice()), D = F.map(() => [0, 0, 0]); let a = -1;
    for (let n = 0; n <= N; n++) { const bas = n < N && F[n] && P0[n][2] < 300 && P0[n][1] < .03 && F[n].P[u - 1][1] < .165; if (bas && a < 0) a = n; if (bas || a < 0) continue; const b = n - 1; if (b - a > 4) { let en = 0; for (let k = a; k <= b; k++) en = Math.max(en, Math.hypot(P0[k][0] - P0[a][0], P0[k][2] - P0[a][2]));
      if (en < .06) { const o = P0[(a + b) >> 1]; for (let k = Math.max(0, a - G); k <= Math.min(N - 1, b + G); k++) { if (!P0[k]) continue; const c = Math.max(a, Math.min(b, k)), w = yum(1 - Math.abs(k - c) / (G + 1)); D[k][0] += (o[0] - P0[c][0]) * w; D[k][2] += (o[2] - P0[c][2]) * w; } }
      else for (let k = a; k <= b; k++) { const h = (i) => P0[Math.max(a, Math.min(b, i))], v = Math.hypot(h(k + 3)[0] - h(k - 3)[0], h(k + 3)[2] - h(k - 3)[2]) / 6; D[k][1] = .03 * yum(Math.min(1, v / .006)); } } a = -1; }
    for (let k = 0; k < N; k++) if (F[k] && (D[k][0] || D[k][1] || D[k][2])) for (const [j, w] of [[u, 1], [u - 1, 1], [u - 2, .5]]) F[k].P[j] = F[k].P[j].map((q, i) => q + D[k][i] * w); }
  return F;
}
export function kur(H, C) { const R = kurHam(H, C); if (C.K.kay) { const k = C.k2 + 1, bol = (A) => { if (A) { kilit(A.slice(0, k)); kilit(A.slice(k)); } }; bol(R.F); R.ARK.forEach(bol); kilit(R.KL); for (const q of R.B) { kilit(q.KOS); kilit(q.U); } } return R; }
function kurHam(H, C) {
  const Y = H.G[C.yon], o = [0, 0, 0], koy = (q, A) => don(q.P, q.G, o, A.x, A.z, -A.t), KL = kayit(H, C.K).map((q) => ({ ...don(q.P, q.G, o, C.K.x, C.K.z, C.K.a), ...(C.K.kay ? { boy: H.KT.boy } : {}) })), UL3 = C.UZ && H.U[C.UZ.v], yok = { x: 0, z: 420, t: 0 };
  return { F: Y.F.map((q, n) => (UL3 && n > C.k2 ? ((w) => don(w.P, w.G, UL3[UB].P[0], C.UZ.x, C.UZ.z, C.UZ.a))(UL3[Math.min(UL3.length - 1, n - C.k2 - 1 + UB)]) : koy(q, n > C.k2 && C.G3 ? C.G3 : C))), SUR: don(Y.SUR, [], o, C.x, C.z, -C.t).P, ARK: Y.ARK.map((A, i) => (C.pen && C.ark3[i] ? A.map((q, n) => (n > C.k2 ? koy(q, C.ark3[i]) : durus(H, C.bekle[i], (i * 37 + 11) % 90, n))) : UL3 && C.ark[i] ? A.map((q, n) => koy(q, n > C.k2 ? yok : C.ark[i])) : C.ark[i] && C.ark3[i] ? A.map((q, n) => koy(q, arkC(C, i, n))) : null)), KL, B: C.BK.map((q, i) => { const b = (i * 37) % 90, p = H.B.P[b][0], A = q.kos; const u = q.yur, UL = u && H.U[u.v]; return { rol: q.rol, b, kosSon: q.kosSon, bas: u ? u.bas : 0, U: u ? UL.slice(u.b).map((v) => don(v.P, v.G, UL[u.b].P[0], q.x, q.z, u.a)) : null, KOS: A ? H.G[A.ay].ARK[A.ix].slice(0, q.kosSon - A.geri + 1).map((v, n) => (n < BASLA - 21 - A.geri ? null : don(v.P, v.G, o, A.x, A.z, -A.t))) : null, geri: A ? A.geri : 0, F: H.B.P.slice(0, 105).map((v, j) => don(v, H.B.G[j], p, q.x, q.z, q.a + 27 * RAD)) }; }) };
}
 
export const kisiKare = (q, n) => { if (q.U && n >= q.bas) return q.U[Math.min(q.U.length - 1, n - q.bas)]; if (q.R) return q.R[Math.max(0, Math.min(q.R.length - 1, n))]; if (q.KOS && n <= q.kosSon) return q.KOS[Math.max(0, n - q.geri)]; const m = (q.b + n) % 208; return q.F[m < 104 ? m : 208 - m]; };
