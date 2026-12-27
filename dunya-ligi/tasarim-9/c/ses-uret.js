

const TAU = Math.PI * 2, { sin, cos, exp, abs, min, max, floor, pow, tanh, sqrt } = Math;
export const rastgele = (t) => () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const ara = (r, a, b) => a + (b - a) * r(), sec = (r, L) => L[floor(r() * L.length)], dB = (d) => pow(10, d / 20), yum = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const bos = (sr, sn) => new Float32Array(max(1, Math.round(sr * sn)));

 
function suz(d, sr, tip, f, q = .707, dongu = false) {
  const w = TAU * min(f, sr * .47) / sr, c = cos(w), al = sin(w) / (2 * q); let b0, b1, b2;
  if (tip === 'al') { b0 = b2 = (1 - c) / 2; b1 = 1 - c; } else if (tip === 'yu') { b0 = b2 = (1 + c) / 2; b1 = -1 - c; } else { b0 = al; b1 = 0; b2 = -al; }
  const a0 = 1 + al, a1 = -2 * c / a0, a2 = (1 - al) / a0; b0 /= a0; b1 /= a0; b2 /= a0; let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  const n = d.length, bas = dongu ? max(0, n - floor(sr * .5)) : n;
  for (let i = bas; i < n; i++) { const x = d[i] + 1e-15, y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; }
  for (let i = 0; i < n; i++) { const x = d[i] + 1e-15, y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; d[i] = y; }
  return d;
}
 
const HAT = [.0531, .0673, .0797, .0913, .1069, .1231, .1427, .1601];
function yanki([L, R], sr, { sure = 2.1, kuru = 1, yas = .5, tiz = 3200, dongu = false } = {}) {
  const n = L.length, U = HAT.map((s) => Math.round(s * sr)), B = U.map((_, j) => U.slice(0, j).reduce((x, y) => x + y, 0)), D = new Float32Array(B[7] + U[7]), p = new Int32Array(8), al = new Float64Array(8), y = new Float64Array(8), g = HAT.map((s) => pow(10, -3 * s / sure)), k = 1 - exp(-TAU * tiz / sr), oL = new Float32Array(n), oR = new Float32Array(n);
  for (let i = dongu ? -min(n, floor(sr * sure * .9)) : 0; i < n; i++) {
    const q = i < 0 ? i + n : i, gl = L[q] * .5 + 1e-18, gr = R[q] * .5; let t = 0; for (let j = 0; j < 8; j++) { const a = al[j] + k * (D[B[j] + p[j]] - al[j]); al[j] = a; t += y[j] = a * g[j]; } t *= .25;
    for (let j = 0; j < 8; j++) { D[B[j] + p[j]] = y[j] - t + (j & 1 ? gr : gl); p[j] = p[j] + 1 === U[j] ? 0 : p[j] + 1; }
    if (i >= 0) { oL[i] = L[i] * kuru + (y[0] - y[2] + y[4] - y[6] + (y[1] + y[7]) * .3) * yas; oR[i] = R[i] * kuru + (y[1] - y[3] + y[5] - y[7] + (y[0] + y[6]) * .3) * yas; }
  }
  return [oL, oR];
}

 
 
const UNLU = { a: [740, 1180, 2480], e: [540, 1780, 2500], i: [310, 2150, 2900], o: [500, 880, 2420], u: [330, 820, 2300], n: [280, 1250, 2300], A: [860, 1300, 2600], O: [560, 920, 2500] };
 
function insan(sr, sn, r, { f, u, g, kis = .2, nefes = .06, boy = 1, parlak = .6, sus }) {  
  const n = Math.round(sr * sn), d = new Float32Array(n), AD = 48, S = new Float64Array(8), B = new Float64Array(4), Cc = new Float64Array(4), Aa = new Float64Array(4), bant = [90, 110, 170, 260];
  let faz = r(), jit = 0, sh = 1, once = 0, fr = 0, gu = 0;
  for (let i = 0; i < n; i++) {
    if (i % AD === 0) {
      const t = i / sr, F = u(t); fr = f(t) / sr; gu = g(t);
      for (let j = 0; j < 4; j++) { const fj = min(sr * .45, (j < 3 ? F[j] : 3500) * boy), rr = exp(-Math.PI * bant[j] * (1 + kis) / sr); Cc[j] = -rr * rr; B[j] = 2 * rr * cos(TAU * fj / sr); Aa[j] = 1 - B[j] - Cc[j]; }
    }
    faz += fr * (1 + jit); if (faz >= 1) { faz -= 1; jit = (r() - .5) * (.018 + kis * .07); sh = 1 - kis * .55 * r(); }
     
    const ak = faz < .42 ? .5 - .5 * cos(Math.PI * faz / .42) : faz < .58 ? cos(Math.PI / 2 * (faz - .42) / .16) : 0; let x = ((ak - once) * 9 * sh + (r() - .5) * nefes * (.35 + ak)) * gu + 1e-15; once = ak;
    for (let j = 0; j < 4; j++) { const y = Aa[j] * x + B[j] * S[j * 2] + Cc[j] * S[j * 2 + 1]; S[j * 2 + 1] = S[j * 2]; S[j * 2] = y; x = y; }
    d[i] = x;
  }
  for (let i = 0, o = 0; i < n; i++) { const x = d[i]; d[i] = x - parlak * o; o = x; }
  if (sus) for (const [z, s, q] of sus) { let y = 0, y2 = 0; for (let i = floor(z * sr), m = floor(s * sr), j = 0; j < m && i + j < n; j++) { const x = r() - .5; y += .55 * (x - y); y2 += .2 * (y - y2); d[i + j] += (y - y2) * q * sin(Math.PI * j / m); } }
  let t = 0; for (let i = 0; i < n; i++) t += d[i] * d[i]; const o = .1 / sqrt(t / n + 1e-12); for (let i = 0; i < n; i++) d[i] *= o; return d;
}
const boyu = (r) => { const x = r(); return x < .74 ? [ara(r, 105, 165), ara(r, .94, 1.04)] : x < .93 ? [ara(r, 185, 245), ara(r, 1.1, 1.2)] : [ara(r, 240, 300), ara(r, 1.22, 1.34)]; };
const gec = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
 
function konusma(sr, r, canli = 0) {
  const [f0, boy] = boyu(r), H = []; let t = .04; const n = 4 + floor(r() * 5); for (let i = 0; i < n; i++) { const s = ara(r, .11, .23) * (i === n - 1 ? 1.5 : 1); H.push([t, s, UNLU[sec(r, ['a', 'e', 'i', 'o', 'u', 'a', 'e'])], ara(r, .55, 1), ara(r, -.12, .16)]); t += s + (r() < .15 ? ara(r, .08, .2) : 0); }
  const sn = t + .12, yer = (x) => { let k = 0; while (k < H.length - 1 && x >= H[k + 1][0]) k++; return k; }, yuk = f0 * (1 + canli * .55);
  const sus = H.filter(() => r() < .4).map((h) => [max(0, h[0] - .05), ara(r, .05, .1), ara(r, .02, .07)]);
  return insan(sr, sn, r, { kis: .15 + canli * .3, nefes: .1, boy, parlak: .72, sus, f: (x) => yuk * (1.14 - .26 * x / sn + H[yer(x)][4]), u: (x) => { const k = yer(x), h = H[k], o = H[max(0, k - 1)][2]; return gec(o, h[2], yum((x - h[0]) / .06)); }, g: (x) => { const h = H[yer(x)], v = (x - h[0]) / h[1]; return v < 0 || v > 1.12 ? .02 : h[3] * yum(v / .2) * yum((1.12 - v) / .35) + .02; } });
}
 
function bagiris(sr, r, guc = 1) {
  const [f0, boy] = boyu(r), sn = ara(r, .45, 1.25), tepe = f0 * ara(r, 1.55, 2.3) * guc, a = UNLU[sec(r, ['e', 'a', 'A', 'O', 'i'])], b = UNLU[sec(r, ['A', 'a', 'O', 'e'])], v0 = ara(r, 5, 6.5);
  return insan(sr, sn, r, { kis: ara(r, .35, .8), nefes: .22, parlak: .84, boy: boy * 1.06, f: (t) => tepe * (.72 + .28 * yum(t / .14) - .22 * pow(t / sn, 2)) * (1 + .012 * sin(TAU * v0 * t)), u: (t) => gec(a, b, yum(t / (sn * .5))), g: (t) => yum(t / .05) * pow(max(0, 1 - t / sn), .6) });
}
 
function cosku(sr, r) {
  const [f0, boy] = boyu(r), sn = ara(r, 1.3, 3), tepe = f0 * ara(r, 1.8, 2.55), a = UNLU[sec(r, ['e', 'o', 'a'])], b = UNLU[sec(r, ['A', 'A', 'e', 'O'])], dal = ara(r, .6, 1.7), fz = r() * TAU;
  return insan(sr, sn, r, { kis: ara(r, .4, .95), nefes: .3, parlak: .86, boy: boy * 1.08, f: (t) => tepe * (.66 + .34 * yum(t / ara2(sn)) - .2 * pow(t / sn, 3)) * (1 + .035 * sin(TAU * dal * t + fz)), u: (t) => gec(a, b, yum(t / .3)), g: (t) => yum(t / .06) * (.8 + .2 * sin(TAU * dal * 1.7 * t + fz)) * pow(max(0, 1 - t / sn), .45) });
}
const ara2 = (sn) => min(.45, sn * .25);
 
function ooo(sr, r, sn = 1.7) {
  const [f0, boy] = boyu(r), s = sn * ara(r, .75, 1.1), tepe = f0 * ara(r, 1.45, 2), a = UNLU.O, b = UNLU[r() < .7 ? 'o' : 'u'];
  return insan(sr, s, r, { kis: ara(r, .15, .55), nefes: .2, parlak: .72, boy, f: (t) => tepe * (.8 + .2 * yum(t / .16) - .42 * yum((t - .2) / (s - .2))), u: (t) => gec(a, b, yum((t - .15) / (s * .6))), g: (t) => yum(t / .08) * pow(max(0, 1 - t / s), .8) });
}
 
function ezgi(sr, r, nota, vur, unlu = 'O') {
  const [f0, boy] = boyu(r), tiz = f0 > 180 ? 12 : 0, sn = nota.reduce((s, q) => s + q[1], 0) * vur + .3, sap = pow(2, ara(r, -.5, .5) / 12), Z = []; let t = ara(r, .02, .11); for (const [y, u] of nota) { Z.push([t, u * vur, y]); t += u * vur; }
  const bul = (x) => { let k = 0; while (k < Z.length - 1 && x >= Z[k + 1][0]) k++; return k; }, taban = 146.8 * sap;
  return insan(sr, sn, r, { kis: ara(r, .2, .6), nefes: .16, parlak: .8, boy, f: (x) => { const k = bul(x), o = Z[max(0, k - 1)]; return taban * pow(2, (o[2] + (Z[k][2] - o[2]) * yum((x - Z[k][0]) / .07) + tiz) / 12) * (1 + .01 * sin(TAU * 5.2 * x)); }, u: () => UNLU[unlu], g: (x) => { const z = Z[bul(x)], v = (x - z[0]) / z[1]; return v < 0 ? 0 : yum(v * z[1] / .05) * yum((.97 - v) * z[1] / .09); } });
}
 
function islikCal(sr, r) {
  const sn = ara(r, .5, 1.15), d = bos(sr, sn), f0 = ara(r, 1750, 2850), tip = r(), n = d.length; let faz = 0, h = 0;
  for (let i = 0; i < n; i++) { const t = i / sr, k = t / sn, f = f0 * (tip < .6 ? .74 + .26 * sin(Math.PI * min(1, k * 1.15)) : .8 + .2 * yum(k * 3)) * (1 + .006 * sin(TAU * 6 * t)); faz += TAU * f / sr; h = h * .6 + (r() - .5) * .4; d[i] = (sin(faz) + .09 * sin(2 * faz) + h * .35) * yum(t / .05) * yum((sn - t) / .12) * .14; } return d;
}
 
function cirpma(sr, r) { const d = bos(sr, .075), f = ara(r, 850, 2100), c = ara(r, .006, .013); for (let i = 0; i < d.length; i++) { const t = i / sr; d[i] = (r() - .5) * (exp(-t / c) + .5 * exp(-abs(t - .004) / .0012) + .13 * exp(-t / .026)); } suz(d, sr, 'ba', f, 1.1); let t = 0; for (const x of d) t = max(t, abs(x)); for (let i = 0; i < d.length; i++) d[i] *= .55 / t; return d; }

 
 
function koy([L, R], s, yer, hiz, g, yon, uzak, dongu) {
  const n = L.length, m = floor((s.length - 2) / hiz), a = (yon + 1) * Math.PI / 4, gl = cos(a) * g, gr = sin(a) * g, k = 1 - uzak * .52; let i = floor(yer), y = 0, y2 = 0; if (dongu) i = ((i % n) + n) % n;
  for (let j = 0, p = 0; j < m; j++, p += hiz, i++) { if (i >= n) { if (!dongu) return; i -= n; } const q = p | 0, x = s[q] + (s[q + 1] - s[q]) * (p - q) + 1e-15; y += k * (x - y); y2 += k * (y - y2); if (i >= 0) { L[i] += y2 * gl; R[i] += y2 * gr; } }
}
const toplu = (n, f) => Array.from({ length: n }, (_, i) => f(i));
 
const obek = (r, B, m, kac, z) => toplu(kac, () => { const S = toplu(m, () => sec(r, B)), sn = z + max(...S.map((x) => x.length)) / KSR / .84, q = bos(KSR, sn); S.forEach((x) => TEK(q, x, r() * z * KSR, ara(r, .84, 1.2), pow(3, r() - .5))); return q; });
function TEK(L, s, yer, hiz, g) { const m = min(floor((s.length - 2) / hiz), L.length - floor(yer)); let i = floor(yer), p = 0; for (let j = 0; j < m; j++, p += hiz, i++) { const q = p | 0; L[i] += (s[q] + (s[q + 1] - s[q]) * (p - q)) * g; } }
 
const dalga = (r, k = .4) => { const D = toplu(3, (i) => [i + 1 + floor(r() * 2), r() * TAU, k / (1 + i * .5)]); return (x) => D.reduce((s, [m, f, g]) => s + g * sin(TAU * m * x + f), 1); };

 
function bitir(K, sr, { tepe = -3, sik = 0, alt = 70, ust = 0, dongu = false, son = .02, bas = 0 } = {}) {
  for (const d of K) { if (alt) suz(d, sr, 'yu', alt, .707, dongu); if (ust) suz(d, sr, 'al', ust, .707, dongu); }
  if (sik) { let t = 0, n = 0; for (const d of K) for (const x of d) { t += x * x; n++; } const o = sik / sqrt(t / n + 1e-12); for (const d of K) for (let i = 0; i < d.length; i++) d[i] = tanh(d[i] * o); }  
  let m = 1e-9; const N = K[0].length, ns = Math.round(son * sr), nb = Math.round(bas * sr); if (!dongu) for (const d of K) { for (let i = 0; i < ns; i++) d[N - 1 - i] *= yum(i / ns); for (let i = 0; i < nb; i++) d[i] *= i / nb; }
  for (const d of K) for (const x of d) m = max(m, abs(x)); const o = dB(tepe) / m; for (const d of K) for (let i = 0; i < d.length; i++) d[i] *= o;
  return dongu ? dondur(K, sr) : K;
}
 
function dondur(K, sr) {
  const n = K[0].length, ad = floor(sr * .05), M = floor(n / ad), e = new Float64Array(M); for (let i = 0; i < M * ad; i++) e[floor(i / ad)] += K[0][i] ** 2 + K[1][i] ** 2;
  let iyi = 0, en = 1e9; const top = (i, m) => { let s = 0; for (let j = 0; j < m; j++) s += e[(i + j + M * 2) % M]; return s; };
  for (let i = 0; i < M; i++) { const f = (m) => abs(Math.log(top(i, m) / top(i - m, m))), p = max(f(1), f(2) * 1.5, f(4), f(10) * 1.5); if (p < en) { en = p; iyi = i * ad; } }
  while (!(K[0][(iyi + n - 1) % n] <= 0 && K[0][iyi % n] > 0) && iyi < n * 2) iyi++; iyi %= n;
  return K.map((d) => { const y = new Float32Array(n); y.set(d.subarray(iyi)); y.set(d.subarray(0, iyi), n - iyi); return y; });
}

 
const KSR = 24000, TSR = 32000;  
 
function tribunDongu(r, sn, canli) {
  const sr = KSR, H = [bos(sr, sn), bos(sr, sn)], U = [bos(sr, sn), bos(sr, sn)], n = H[0].length, w = dalga(r, .3 + .1 * canli), kon = toplu(24, () => konusma(sr, r, canli * .8)), bag = toplu(16, () => bagiris(sr, r)), osu = toplu(8, () => ooo(sr, r, 1.5)), cir = toplu(8, () => cirpma(sr, r));
  const serp = (N, B, g0, g1, uz, hedef) => { for (let i = 0; i < N; i++) { const y = r() * n, d = ara(r, uz[0], uz[1]); koy(hedef, sec(r, B), y, ara(r, .84, 1.2), g0 * pow(g1, r()) * (1.15 - d * .75) * w(y / n), ara(r, -1, 1), d, true); } };
  serp(Math.round(sn * (5.8 - 1.8 * canli)), obek(r, kon, 8, 10, 1.7), .22, 2, [.55, .9], U); serp(Math.round(sn * (.2 + 3.2 * canli)), obek(r, bag, 8, canli ? 10 : 4, 1.7), .14, 2.2, [.4, .88], U); serp(Math.round(sn * (.1 + .9 * canli)), obek(r, osu, 8, 6, 1.7), .15, 2, [.45, .9], U);
  serp(Math.round(sn * 9), kon, .12, 2.6, [.3, .7], H); serp(Math.round(sn * (.5 + 5 * canli)), bag, .07, 2.6, [.25, .65], H); serp(Math.round(sn * (1.2 + 7 * canli)), cir, .1, 3, [.2, .75], H);
  for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) { U[k][i] = U[k][i] * .75 + H[k][i] * .5; }
  const Y = yanki(U, sr, { sure: 2.3, kuru: .6, yas: .95, tiz: 4600, dongu: true }); for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) Y[k][i] += H[k][i] * .45;
  return bitir(Y, sr, { tepe: -4, sik: .24, alt: 110, ust: 7200, dongu: true });
}
 
function alkisDongu(r, sn, yog, ritim) {
  const sr = KSR, H = [bos(sr, sn), bos(sr, sn)], n = H[0].length, B = toplu(14, () => cirpma(sr, r)), w = dalga(r, .25), kisi = Math.round(yog);
  for (let k = 0; k < kisi; k++) { const v = Math.round(sn * ara(r, 2.6, 4.4)), f = r(), y = ara(r, -1, 1), d = pow(r(), .6) * .9, g = .3 * (1.1 - d) * ara(r, .5, 1), b = sec(r, B), h = ara(r, .85, 1.18); for (let i = 0; i < v; i++) { const x = (i + f + ara(r, -.09, .09)) / v; koy(H, b, x * n, h * ara(r, .96, 1.04), g * w(x) * ara(r, .6, 1), y, d, true); } }
  if (ritim) { const vur = Math.round(sn / .52); for (let i = 0; i < vur; i++) for (let k = 0; k < ritim; k++) koy(H, sec(r, B), ((i + ara(r, -.055, .075)) / vur) * n, ara(r, .8, 1.15), .3 * ara(r, .2, 1), ara(r, -1, 1), ara(r, .3, .95), true); }
  return bitir(yanki(H, sr, { sure: 1.5, kuru: .8, yas: .55, tiz: 4200, dongu: true }), sr, { tepe: -4, sik: .16, alt: 300, ust: 8500, dongu: true });
}
 
function patla(r, sn, L, Y, B) {
  const sr = KSR, H = [bos(sr, sn), bos(sr, sn)]; for (const [bk, N, g, z, uz, yon = [-1, 1]] of L) for (let i = 0; i < N; i++) { const d = ara(r, uz[0], uz[1]), t = z(r); koy(H, sec(r, bk), t * sr, ara(r, .88, 1.14), g * pow(2.4, r()) * (1.15 - d * .75), ara(r, yon[0], yon[1]), d, false); }
  return bitir(yanki(H, sr, Y), sr, B);
}
function golSesi(r, sn = 7.5) { const sr = KSR, c = toplu(30, () => cosku(sr, r)), b = toplu(14, () => bagiris(sr, r, 1.15)), i = toplu(4, () => islikCal(sr, r)), a = toplu(8, () => cirpma(sr, r));
  return patla(r, sn, [[obek(r, c, 6, 10, .14), 32, .2, (q) => pow(q(), 1.7) * .45, [.35, .95]], [c, 24, .2, (q) => pow(q(), 1.5) * .3, [.3, .7]], [obek(r, c, 5, 10, .5), 30, .16, (q) => .4 + pow(q(), 1.25) * (sn - 3.4), [.4, .95]], [obek(r, b, 5, 8, .5), 26, .12, (q) => .3 + q() * (sn - 2), [.3, .9]], [i, 9, .08, (q) => .8 + q() * (sn - 2.6), [.3, .8]], [a, 420, .07, (q) => 1.4 + pow(q(), .8) * (sn - 2), [.15, .85]]], { sure: 2.6, kuru: .7, yas: .75, tiz: 4800 }, { tepe: -2, sik: .32, alt: 120, ust: 7600, son: 1.8 }); }
function rakipGol(r, sn = 5) { const sr = KSR, c = toplu(18, () => cosku(sr, r)), o = toplu(12, () => ooo(sr, r, 1.3));
   
  return patla(r, sn, [[obek(r, c, 5, 8, .2), 24, .13, (q) => .1 + pow(q(), 1.6) * (sn - 3.4), [.86, .97], [.35, .95]], [o, 46, .1, (q) => .05 + q() * .3, [.5, .9], [-1, .3]]], { sure: 2.7, kuru: .4, yas: .9, tiz: 2600 }, { tepe: -8, sik: .2, alt: 120, ust: 3600, son: 1.5 }); }
function kacanGol(r, sn = 3.1) { const sr = KSR, o = toplu(26, () => ooo(sr, r, 1.75)), b = toplu(8, () => bagiris(sr, r)), a = toplu(6, () => cirpma(sr, r));
  return patla(r, sn, [[obek(r, o, 6, 9, .13), 33, .19, (q) => pow(q(), 1.3) * .22, [.4, .95]], [o, 24, .19, (q) => q() * .2, [.3, .6]], [b, 16, .08, (q) => .2 + q() * 1.2, [.4, .8]], [a, 70, .07, (q) => 1.1 + q() * 1.6, [.2, .8]]], { sure: 2.3, kuru: .7, yas: .7, tiz: 4400 }, { tepe: -4, sik: .26, alt: 110, ust: 6500, son: .9 }); }
function kartTepki(r, sn = 2.6) { const sr = KSR, b = toplu(16, () => bagiris(sr, r)), k = toplu(10, () => konusma(sr, r, 1)), i = toplu(3, () => islikCal(sr, r));
  return patla(r, sn, [[b, 60, .13, (q) => q() * .8, [.4, .95]], [k, 90, .15, (q) => q() * 1.2, [.4, .95]], [i, 5, .08, (q) => .1 + q() * .9, [.4, .85]]], { sure: 2, kuru: .7, yas: .7, tiz: 4400 }, { tepe: -8, sik: .2, alt: 120, ust: 6000, son: .9 }); }
function islikYagmuru(r, sn = 3.6) { const sr = KSR, i = toplu(12, () => islikCal(sr, r)), b = toplu(14, () => bagiris(sr, r)), o = toplu(8, () => ooo(sr, r, 1.6));
  return patla(r, sn, [[i, 62, .1, (q) => pow(q(), 1.2) * (sn - 1.4), [.35, .92]], [b, 70, .1, (q) => q() * (sn - 1.6), [.4, .95]], [o, 50, .13, (q) => q() * 1.1, [.5, .95]]], { sure: 2.2, kuru: .7, yas: .65, tiz: 3000 }, { tepe: -6, sik: .22, alt: 120, ust: 7000, son: 1.1 }); }
function alkisTek(r, sn = 4) { const sr = KSR, a = toplu(14, () => cirpma(sr, r)); return patla(r, sn, [[a, 1300, .16, (q) => pow(q(), 1.35) * (sn - .5), [.15, .95]]], { sure: 1.6, kuru: .85, yas: .55, tiz: 4000 }, { tepe: -9, sik: .16, alt: 300, ust: 8500, son: 1.4 }); }
 
function tezahurat(r) {
  const sr = KSR, vur = .56, K = [[0, 1], [0, .5], [3, .5], [5, 1], [3, 1], [0, 1], [0, .5], [-2, .5], [0, 2]], tek = K.reduce((s, q) => s + q[1], 0) * vur, sn = tek * 2 + 1.4, H = [bos(sr, sn), bos(sr, sn)], B = toplu(18, () => ezgi(sr, r, K, vur)), B2 = toplu(8, () => { const q = bos(sr, tek + .6); for (let i = 0; i < 6; i++) TEK(q, sec(r, B), ara(r, 0, .05) * sr, 1 + ara(r, -.008, .008), pow(2, r())); return q; }), A = toplu(8, () => cirpma(sr, r));
  for (let t = 0; t < 2; t++) { for (let i = 0; i < 22; i++) { const d = ara(r, .5, .96); koy(H, sec(r, B2), (t * tek + ara(r, 0, .06)) * sr, 1 + ara(r, -.006, .006), .12 * pow(2, r()) * (1.15 - d * .75) * (t ? 1 : .8), ara(r, -.7, .4), d, false); }
    for (let v = 0; v < tek / vur; v++) { const z = (t * tek + v * vur) * sr; if (v % 2 === 0) davul(H, z, .3, sr); if (v % 4 === 2) davul(H, z + vur * .5 * sr, .2, sr); for (let i = 0; i < 26; i++) koy(H, sec(r, A), z + ara(r, -.03, .04) * sr, ara(r, .85, 1.15), .16 * r(), ara(r, -.8, .5), ara(r, .4, .95), false); } }
  return bitir(yanki(H, sr, { sure: 2.4, kuru: .65, yas: .7, tiz: 3800 }), sr, { tepe: -8, sik: .2, alt: 60, ust: 5200, son: 1.2, bas: .02 });
}
function davul([L, R], z, g, sr) { let f = 0; for (let i = 0, n = floor(sr * .4), y = floor(z); i < n && y + i < L.length; i++) { const t = i / sr; f += TAU * (62 + 45 * exp(-t / .03)) / sr; const x = sin(f) * exp(-t / .11) * g * min(1, t / .002); L[y + i] += x; R[y + i] += x * .8; } }

 
function duduk(r, sn) {
  const sr = TSR, H = [bos(sr, sn + .75), bos(sr, sn + .75)], n = floor(sr * sn), g = bos(sr, sn + .75), b1 = ara(r, 41, 47); let f1 = 0, f2 = 0, f3 = 0, by = 0, bh = b1, h = 0;
  for (let i = 0; i < n; i++) { const t = i / sr, a = yum(t / .012) * yum((sn - t) / .035), p = 1 - .07 * exp(-t / .02) - .05 * yum((t - sn + .06) / .06); by += bh / sr; if (by >= 1) { by -= 1; bh = b1 * ara(r, .85, 1.15); } const bil = .5 + .5 * cos(TAU * by), m = .38 + .62 * bil, w = 1 + .018 * bil;
    f1 += TAU * 2710 * p * w / sr; f2 += TAU * 2905 * p * w / sr; f3 += TAU * 3840 * p * w / sr; h = h * .35 + (r() - .5) * .65; g[i] = (sin(f1) + .72 * sin(f2) + .2 * sin(f3) + .1 * sin(2 * f1) + .06 * sin(f1 + f2) + h * .5) * m * a; }
  for (const [s, k, y] of [[0, .8, .1], [.083, .1, -.6], [.171, .075, .7], [.262, .05, -.3]]) koy(H, g, s * sr, 1, k, y, s ? .55 : .12, false); return bitir(yanki(H, sr, { sure: 1.5, kuru: 1, yas: .22, tiz: 4200 }), sr, { tepe: -7, alt: 500, son: .35 });
}
 
function vurus(r, { f = 150, dus = 70, sur = .07, deri = 1, tik = .4, ton = 420, uz = .3, gum = .5 }) {
  const sr = TSR, d = bos(sr, uz), e = bos(sr, uz); let p = 0; for (let i = 0; i < d.length; i++) { const t = i / sr; p += TAU * (dus + (f - dus) * exp(-t / .018)) / sr; d[i] = sin(p) * exp(-t / sur) * min(1, t / .0012) * gum; e[i] = (r() - .5) * (deri * exp(-t / .011) + tik * .8 * exp(-t / .0025)); }
  const k = e.slice(); suz(e, sr, 'ba', ton, .9); suz(k, sr, 'ba', 2300, .8); for (let i = 0; i < d.length; i++) d[i] += e[i] * 3.4 + k[i] * tik * 1.2; return d;
}
const disari = (d, sr, B, y = .16) => bitir(yanki([d.slice(), d.slice()], sr, { sure: 1, kuru: 1, yas: y, tiz: 2600 }), sr, B);
 
function direk(r) {
  const sr = TSR, d = bos(sr, 1.15), k = ara(r, .97, 1.03), T = [[318, .5, .3], [871, .85, .24], [1702, .6, .16], [2790, .34, .1], [4120, .18, .06]].map(([f, g, s]) => [f * k * ara(r, .99, 1.01), g, s, r() * TAU]), v = vurus(r, { f: 190, dus: 95, sur: .05, deri: 1, tik: .9, ton: 620, uz: .25 });
  for (let i = 0; i < d.length; i++) { const t = i / sr; let x = 0; for (const [f, g, s, z] of T) x += g * sin(TAU * f * t + z) * exp(-t / s); d[i] = x * min(1, t / .0008) + (i < v.length ? v[i] * .9 : 0); } return disari(d, sr, { tepe: -5, alt: 80, son: .2 }, .3);
}
 
function file(r) {
  const sr = TSR, d = bos(sr, .62), h = bos(sr, .62); let n = 0; for (let i = 0; i < d.length; i++) { const t = i / sr; n = n * .5 + (r() - .5) * .5; const z = exp(-pow((t - .045) / .045, 2)) + .42 * exp(-pow((t - .19) / .07, 2)) + .16 * exp(-pow((t - .36) / .08, 2)); d[i] = (r() - .5) * z * (.75 + .25 * sin(TAU * 61 * t)); h[i] = n * exp(-t / .03); }
  for (let i = 0; i < 26; i++) { const y = floor((.01 + pow(r(), 1.5) * .24) * sr), f = ara(r, 1700, 4300), g = .12 * r(); for (let j = 0; j < sr * .012; j++) if (y + j < d.length) d[y + j] += g * sin(TAU * f * j / sr) * exp(-j / sr / .003); }
  suz(d, sr, 'ba', 3100, .45); suz(h, sr, 'al', 420); for (let i = 0; i < d.length; i++) d[i] += h[i] * 1.1; return disari(d, sr, { tepe: -9, alt: 90, son: .12, bas: .001 }, .12);
}
 
function kurtaris(r) { const sr = TSR, d = vurus(r, { f: 210, dus: 105, sur: .045, deri: 1.5, tik: .7, ton: ara(r, 760, 940), uz: .32 }); for (let i = 0; i < d.length; i++) { const t = i / sr - .028; if (t > 0) d[i] += (r() - .5) * .22 * exp(-t / .03); } return disari(d, sr, { tepe: -7, alt: 90, son: .06 }, .2); }

 
function tahta(L, sr, sn, tepe) { const d = bos(sr, sn); for (const [z, f, g, s] of L) for (let i = floor(z * sr); i < d.length; i++) { const t = i / sr - z; if (t > s * 9) break; d[i] += g * min(1, t / .0009) * (sin(TAU * f * t) * exp(-t / s) + .3 * sin(TAU * f * 3.93 * t) * exp(-t / s * 4.2) + .09 * sin(TAU * f * 9.2 * t) * exp(-t / s * 9)); } return bitir([d], sr, { tepe, alt: 60, son: .01 }); }
const dokun = (r) => { const f = ara(r, 610, 680), sr = TSR; return tahta([[0, f, 1, .014], [.004, f * 1.52, .3, .008]], sr, .09, -10); };
const onay = () => tahta([[0, 392, .8, .1], [.085, 587.3, 1, .16]], TSR, .75, -9);
const uyari = () => tahta([[0, 233, 1, .09], [.15, 207.6, 1, .13]], TSR, .75, -9);
 
function imza(r) {
  const sr = TSR, sn = 1.05, d = bos(sr, sn), e = bos(sr, sn); let t0 = .02; const C = []; while (t0 < .82) { const s = ara(r, .05, .15); C.push([t0, s, ara(r, .5, 1)]); t0 += s * ara(r, .85, 1.1); } C.push([.93, .03, 1.1]);
  for (const [z, s, g] of C) for (let i = floor(z * sr), n = floor(s * sr), j = 0; j < n && i + j < d.length; j++) { const v = sin(Math.PI * j / n); d[i + j] += (r() - .5) * v * g * (.7 + .3 * sin(TAU * 180 * j / sr)); e[i + j] += (r() - .5) * v * v * g; }
  suz(d, sr, 'ba', 3400, .7); suz(e, sr, 'ba', 900, .8); const v = vurus(r, { f: 160, dus: 90, sur: .02, deri: .4, tik: .3, ton: 700, uz: .1 }), y = floor(.93 * sr); for (let i = 0; i < d.length; i++) d[i] += e[i] * .35 + (i >= y && i - y < v.length ? v[i - y] * .12 : 0); return bitir([d], sr, { tepe: -14, alt: 200, son: .03 });
}

 
export const SESLER = {
  'tribun-1': { sr: KSR, ce: 1, tur: 'ortam', dongu: 1, yap: (r) => tribunDongu(r, 13.7, 0) },
  'tribun-2': { sr: KSR, ce: 1, tur: 'ortam', dongu: 1, yap: (r) => tribunDongu(r, 17.3, .15) },
  'tribun-coskun': { sr: KSR, ce: 1, tur: 'ortam', dongu: 1, yap: (r) => tribunDongu(r, 11.9, 1) },
  'tribun-alkis': { sr: KSR, ce: 1, tur: 'ortam', dongu: 1, yap: (r) => alkisDongu(r, 15.1, 26, 0) },
  'tribun-gergin': { sr: KSR, ce: 1, tur: 'ortam', dongu: 1, yap: (r) => alkisDongu(r, 12.48, 10, 44) },
  'tek-islik': { sr: KSR, ce: 4, tur: 'ortam', yap: (r) => patla(r, 2.4, [[[islikCal(KSR, r)], 1, .3, () => .02, [.4, .85], [-.9, .9]]], { sure: 2, kuru: .7, yas: .5, tiz: 4600 }, { tepe: -10, alt: 300, son: .4 }) },
  'tek-ses': { sr: KSR, ce: 4, tur: 'ortam', yap: (r) => patla(r, 2.6, [[[bagiris(KSR, r), bagiris(KSR, r)], 2, .3, (q) => q() * .5, [.3, .7]]], { sure: 2, kuru: .7, yas: .55, tiz: 4400 }, { tepe: -10, alt: 140, son: .5 }) },
  tezahurat: { sr: KSR, ce: 1, tur: 'ortam', yap: tezahurat },
  gol: { sr: KSR, ce: 2, tur: 'olay', yap: golSesi },
  'gol-rakip': { sr: KSR, ce: 1, tur: 'olay', yap: rakipGol },
  kacan: { sr: KSR, ce: 2, tur: 'olay', yap: kacanGol },
  kart: { sr: KSR, ce: 2, tur: 'olay', yap: kartTepki },
  islik: { sr: KSR, ce: 1, tur: 'olay', yap: islikYagmuru },
  alkis: { sr: KSR, ce: 1, tur: 'olay', yap: alkisTek },
  'duduk-kisa': { sr: TSR, ce: 2, tur: 'olay', yap: (r) => duduk(r, .3) },
  'duduk-uzun': { sr: TSR, ce: 1, tur: 'olay', yap: (r) => duduk(r, 1.05) },
  pas: { sr: TSR, ce: 4, tur: 'olay', yap: (r) => disari(vurus(r, { f: ara(r, 165, 205), dus: 98, sur: .032, deri: .7, tik: .35, ton: ara(r, 430, 560), uz: .2 }), TSR, { tepe: -10, alt: 70, son: .05 }) },
  sut: { sr: TSR, ce: 3, tur: 'olay', yap: (r) => disari(vurus(r, { f: ara(r, 150, 180), dus: 66, sur: .075, deri: 1.25, tik: .75, ton: ara(r, 380, 470), uz: .36 }), TSR, { tepe: -4, alt: 45, son: .08 }) },
  kafa: { sr: TSR, ce: 2, tur: 'olay', yap: (r) => disari(vurus(r, { f: ara(r, 230, 270), dus: 140, sur: .028, deri: .8, tik: .08, ton: ara(r, 300, 360), uz: .2 }), TSR, { tepe: -9, alt: 80, son: .05 }) },
  direk: { sr: TSR, ce: 2, tur: 'olay', yap: direk },
  file: { sr: TSR, ce: 2, tur: 'olay', yap: file },
  kurtaris: { sr: TSR, ce: 2, tur: 'olay', yap: kurtaris },
  dokun: { sr: TSR, ce: 3, tur: 'menu', yap: dokun },
  onay: { sr: TSR, ce: 1, tur: 'menu', yap: onay },
  uyari: { sr: TSR, ce: 1, tur: 'menu', yap: uyari },
  imza: { sr: TSR, ce: 2, tur: 'menu', yap: imza },
};
const kok = (ad) => { let h = 2166136261; for (const c of ad) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h; };
 
export function uret(ad, ce = 0) { const s = SESLER[ad]; if (!s) return null; return { sr: s.sr, k: s.yap(rastgele(kok(ad) + ce * 7919)) }; }
 
export const SIRA = ['dokun', 'onay', 'duduk-kisa', 'pas', 'sut', 'kafa', 'file', 'direk', 'kurtaris', 'duduk-uzun', 'uyari', 'imza', 'tribun-1', 'gol', 'kacan', 'tribun-coskun', 'gol-rakip', 'tribun-2', 'kart', 'islik', 'alkis', 'tribun-alkis', 'tribun-gergin', 'tek-islik', 'tek-ses', 'tezahurat'];

 
if (typeof WorkerGlobalScope !== 'undefined' && globalThis instanceof WorkerGlobalScope) globalThis.onmessage = (e) => { for (const [ad, ce] of e.data.is) { const u = uret(ad, ce); postMessage({ ad, ce, sr: u.sr, k: u.k }, u.k.map((d) => d.buffer)); } postMessage({ bitti: 1 }); };
