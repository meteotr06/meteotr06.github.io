

const UST = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 8, 0, 10, 11, 12, 3, 14, 15, 16, 0, 18, 19, 20], ES = [0, 1, 2, 3, 4, 5, 14, 15, 16, 17, 18, 19, 20, 21, 6, 7, 8, 9, 10, 11, 12, 13], RAD = Math.PI / 180, BAG = 48, SURE = 300;
export const ATAK_BAS = BAG - SURE;                                                              
const sar = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export function atakOku(buf) {
  const n0 = new DataView(buf).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n0))), D = h.D, IZ = {};
  for (const [ad, k] of Object.entries(h.iz)) {
    const a = new Int16Array(buf, 4 + n0 + k.b, k.n * 91), L = [];
    for (let n = 0; n < k.n; n++) { const o = n * 91, G = [], P = [[a[o] / 1000, a[o + 1] / 1000, a[o + 2] / 1000]]; for (let j = 0; j < 22; j++) { const q = o + 3 + j * 4; G.push([a[q] / 32767, a[q + 1] / 32767, a[q + 2] / 32767, a[q + 3] / 32767]); }
      for (let j = 1; j < 22; j++) { const u = UST[j], [x, y, z, w] = G[u], v = [D[j][0] - D[u][0], D[j][1] - D[u][1], D[j][2] - D[u][2]], t = [2 * (y * v[2] - z * v[1]), 2 * (z * v[0] - x * v[2]), 2 * (x * v[1] - y * v[0])]; P.push([P[u][0] + v[0] + w * t[0] + y * t[2] - z * t[1], P[u][1] + v[1] + w * t[1] + z * t[0] - x * t[2], P[u][2] + v[2] + w * t[2] + x * t[1] - y * t[0]]); } L.push({ P, G }); }
    const M = L.map((q) => ({ P: ES.map((j) => [-q.P[j][0], q.P[j][1], q.P[j][2]]), G: ES.map((j) => { const g = q.G[j]; return [g[0], -g[1], -g[2], g[3]]; }) }));
    IZ[ad] = [L, M].map((Q, y) => ({ ad, y, Q, son: k.n - 1, dok: (k.dok || []).map((d) => ({ ...d, x: y ? -d.x : d.x })) }));
  }
  return { ...h, IZ };
}
const donP = (p, A) => [A.x + p[0] * A.c + p[2] * A.s, p[1], A.z - p[0] * A.s + p[2] * A.c];
const tasi = (q, A) => { const q1 = Math.sin(A.t / 2), q3 = Math.cos(A.t / 2); return { P: q.P.map((p) => donP(p, A)), G: q.G.map((b) => [q3 * b[0] + q1 * b[2], q3 * b[1] + q1 * b[3], q3 * b[2] - q1 * b[0], q3 * b[3] - q1 * b[1]]) }; };
 
const govYon = (P) => Math.atan2(P[18][2] - P[10][2], P[10][0] - P[18][0]);
const gidis = (al, a, b) => { const p = al(a), q = al(b); return Math.atan2(q[0] - p[0], q[2] - p[2]); };
 
const koy = (I, e, k, q, h) => { const t = h - k, c = Math.cos(t), s = Math.sin(t), p = I.Q[e].P[0]; return { t, c, s, x: q[0] - p[0] * c - p[2] * s, z: q[2] + p[0] * s - p[2] * c }; };

 
const YAV = 1.4;
export function topIzi(D) {
  return (n) => { let i = 0; while (i < D.length - 2 && n >= D[i + 1].n) i++; const a = D[i], b = D[i + 1], T = (b.n - a.n) / 60, t = Math.min(T, Math.max(-9, (n - a.n) / 60)), L = Math.hypot(b.x - a.x, b.z - a.z), y = Math.min(YAV, L / T / T * 1.2), v0 = L / T + y * T / 2, s = L > 1e-6 ? (v0 * t - y * t * t / 2) / L : 0; return [a.x + (b.x - a.x) * s, .11, a.z + (b.z - a.z) * s]; };
}

export function atakYap(A, a, oran = 16 / 9) {
  if (!a || a.V.pen || a.V.nk || a.V.aut || a.V.gol == null || !a.ARK[0]) return null; const son = A.IZ.G[0].son, ix = (n, d = 0) => son - d + n - BAG, F = a.F, sahada = (p, y = 33.6) => Math.abs(p[0]) < y && p[2] > 1.2, hg = gidis((n) => F[n].P[0], BAG, BAG + 24);
   
  const ilk = Math.abs(F[BAG].P[0][0]) > 7 ? (F[BAG].P[0][0] > 0 ? 1 : 0) : Math.floor(Math.abs(F[BAG].P[0][0] * 7 + F[BAG].P[0][2] * 13)) % 2; let Tg = null, m = 0; ara: for (const g of [0, 8, -8, 16, -16, 24, -24, 32, -32, 40, -40]) for (const y of [ilk, 1 - ilk]) { const G = A.IZ.G[y], P = A.IZ.P[y], T = koy(G, son, gidis((n) => G.Q[n].P[0], son - 24, son), F[BAG].P[0], hg + g * RAD); let iyi = true; for (let n = ATAK_BAS; n < BAG && iyi; n += 10) iyi = sahada(donP(G.Q[ix(n)].P[0], T)) && sahada(donP(P.Q[ix(n)].P[0], T)); if (iyi) { Tg = T; m = y; break ara; } }
  if (!Tg) { a.ATNEDEN = 'saha dışı'; return null; } const IG = A.IZ.G[m], IP = A.IZ.P[m], alG = (n) => donP(IG.Q[ix(n)].P[0], Tg), alP = (n) => donP(IP.Q[ix(n)].P[0], Tg);
   
  const nk = (i) => i - son + BAG, dun = (I) => I.dok.map((d) => { const p = donP([d.x, .11, d.z], Tg); return { n: nk(d.i), x: p[0], z: p[2], tur: d.tur, ayak: m ? 34 - d.ayak : d.ayak, I }; }), D = [...dun(IP), ...dun(IG).filter((d) => d.n < BAG - 8), { n: BAG, x: a.SUR[BAG][0], z: a.SUR[BAG][2], tur: 'son' }], EL = {}, D1 = [];
   
  D.forEach((d, i) => { D1.push(d); const e = D[i + 1]; if (d.tur !== 'dokun' || !e || d.n < ATAK_BAS) return; const uc = (n) => donP(d.I.Q[Math.min(son, ix(n))].P[d.ayak], Tg), u0 = uc(d.n), dx = d.x - u0[0], dz = d.z - u0[2]; let n = d.n, b = d;
    while (n < d.n + 16 && n < e.n - 12) { const u = uc(n + 1), y = { n: n + 1, x: u[0] + dx, z: u[2] + dz }, L = Math.hypot(e.x - b.x, e.z - b.z) || 1, hiz = ((y.x - b.x) * (e.x - b.x) + (y.z - b.z) * (e.z - b.z)) / L * 60; if (hiz < L / ((e.n - n) / 60) + .4 || u[1] > .2) break; b = y; n++; EL[n] = [b.x, .11, b.z]; } if (n > d.n) D1.push({ n, x: b.x, z: b.z, tur: 'ayrıl' }); });
  const tz = topIzi(D1), top = (n) => EL[n] || tz(n);
  a.PASN = D.find((d) => d.tur === 'pas').n; const TOP = []; for (let n = ATAK_BAS; n < BAG; n++) TOP.push(top(n));
  const KM = kamera(a, alG, alP, top, oran), AD = 6, YOL = [], KUL = {}, AT = [], ekle = (al) => { const L = []; for (let n = ATAK_BAS; n < BAG; n += AD) L.push(al(n)); YOL.push(L); }; ekle(alG); ekle(alP);
   
  const C6 = []; for (let n = ATAK_BAS; n < BAG; n += AD) { const q = KM.al(n), x = q.b[0] - KM.p[0], z = q.b[2] - KM.p[2], u = Math.hypot(x, z); const y = KM.p[1] - 1, d = Math.hypot(u, y); C6.push([x / u, z / u, Math.tan(q.f * RAD / 2), u / d, y / d]); }
  const icte = (p, i, pay = .95) => { const x = p[0] - KM.p[0], z = p[2] - KM.p[2], c = C6[i]; const s = x * c[0] + z * c[1], y = KM.p[1] - 1, D = (s * c[3] + y * c[4]) * c[2] * pay; return Math.abs(z * c[0] - x * c[1]) < D * oran && Math.abs(s * c[4] - y * c[3]) < D; };
   
  const g0 = F[BAG].P[0], py = Math.sign(alP(BAG - 1)[0] - g0[0]) || 1, KD = [16, 17].map((rol) => a.B.find((q) => q.rol === rol)).filter(Boolean).map((q) => ({ rol: q.rol, q: (n) => a.kare(q, n), def: 1, iz: ['R1', 'R2', 'R3', 'R4'] })), en0 = a.B.length + a.ARK.filter(Boolean).length - 1 - KD.length, bagli = oran > 1.8 && a.ARK[2];  
  if (bagli) KD.push({ rol: 6, q: (n) => a.ARK[2][n], iz: ['R4', 'R2', 'R3'] });
  KD.push(...[{ rol: 14, yan: [2, 5, 8], ileri: [6, 9, 12], iz: ['S3', 'S2', 'S4'], sav: 1 }, { rol: 15, yan: [-4, -7, -10], ileri: [4, 7, 10], iz: ['S3', 'S2', 'S4'], sav: 1 }, { rol: 12, yan: [5, 8, 11], ileri: [-4, -1, 2, 5], iz: ['R1', 'R4', 'R2', 'R3'], sav: 1 }, { rol: 22, yan: [2, 5, 9, -5, -9], ileri: [-14, -11, -8], iz: ['R4', 'R2', 'S1', 'S2'], hakem: 1 }, { rol: 5, yan: [12, 15, 18, 21], ileri: [-6, -2, 2, 6], iz: ['R2', 'R3', 'R4'] }, { rol: 6, yan: [-10, -13, -16, -19], ileri: [-8, -4, 0, 4], iz: ['R3', 'R2', 'R4'] }].filter((k) => !(bagli && k.rol === 6)).slice(0, bagli ? en0 - 1 : en0));
  const HUC = C6.map((_, i) => [0, 1].filter((j) => icte(YOL[j][i], i, 1.06)).length), SAV = C6.map(() => 0);  
  for (const k of KD) {
    const L = [], h0 = gidis((n) => alG(n), BAG - 60, BAG - 1); for (const ad of k.iz) for (const y of [0, 1]) { const I = A.IZ[ad][y], kac = KUL[ad] || 0; if (kac > 2) continue; const d = kac * 13, kos = ad[0] === 'R'; for (const g of k.q ? [0, 8, -8, 16, -16, 28, -28, 40, -40] : kos ? [0, 18, -18, 36, -36] : [0, 35, -35]) L.push({ I, d, e: son - d, g, kos, c: kac * 1.2 + Math.abs(g) / (kos ? 20 : 60) + k.iz.indexOf(ad) * .4 }); } L.sort((x, y) => x.c - y.c);
    const YR_ = k.q ? [k.q(BAG).P[0]] : k.yan.flatMap((y) => k.ileri.map((i) => [g0[0] + py * y, 0, g0[2] - i])).filter((p) => sahada(p, 32)); let en = null; const ar = k.q ? 3.5 : 7, hk = k.q ? gidis((n) => k.q(n).P[0], BAG, BAG + 24) : 0;
    for (const w of L) { if (en && w.c >= en.c) break; const Q = w.I.Q, yk = w.kos ? gidis((n) => Q[n].P[0], w.e - 24, w.e) : govYon(Q[w.e].P);
      for (const yer of YR_) { const h = k.q ? hk : w.kos ? h0 : Math.atan2(TOP[TOP.length - 60][0] - yer[0], TOP[TOP.length - 60][2] - yer[2]), T = koy(w.I, w.e, yk, yer, h + w.g * RAD); let uz = 9, c = w.c, fz = 0;
        for (let n = ATAK_BAS, i = 0; n < BAG && uz > .7 && !(en && c >= en.c); n += AD, i++) { const p = donP(Q[ix(n, w.d)].P[0], T); if (!sahada(p, 34)) { uz = 0; break; } for (const Y of YOL) { const u = Math.hypot(Y[i][0] - p[0], Y[i][2] - p[2]); if (u < uz) uz = u; if (u < ar) c += (ar - u) * .02; } const b = TOP[i * AD], u = Math.hypot(b[0] - p[0], b[2] - p[2]); if (u - .2 < uz) uz = u - .2; if (k.sav) { if (!icte(p, i)) c += SAV[i] < 4 ? .2 : .12; } else if (!k.q && !k.hakem && HUC[i] >= SAV[i] && icte(p, i, 1.06)) { c += .6; fz++; } }
        if (uz < 1) c += 6; if (uz > .7 && (!en || c < en.c)) en = { ...w, T, uz, c, fz }; } }
    if (en && en.fz) en = null;  
    if (!en) { if (k.q) { a.ATNEDEN = 'yer yok ' + k.rol; return null; } continue; } KUL[en.I.ad] = (KUL[en.I.ad] || 0) + 1; ekle((n) => donP(en.I.Q[ix(n, en.d)].P[0], en.T)); AT.push([k, en.I, en.T, en.d]); if (!k.hakem) YOL.at(-1).forEach((p, i) => { if (k.sav || k.def) { if (icte(p, i)) SAV[i]++; } else if (icte(p, i, 1.06)) HUC[i]++; });
  }
   
  const dizi = (I, T, d) => { let sn = null, sk = null; return (n) => { if (n < ATAK_BAS || n >= BAG) return null; if (n !== sn) { sn = n; sk = tasi(I.Q[ix(n, d)], T); } return sk; }; };  
  const gF = dizi(IG, Tg, 0), gS = (n) => TOP[Math.max(0, n - ATAK_BAS)];
  return { bas: ATAK_BAS, son: BAG - 1, F: gF, SUR: gS, k: { atak: 1, ...KM }, KISI: [{ rol: 3, AT: dizi(IP, Tg, 0) }, ...AT.map(([k, I, T, d]) => ({ rol: k.rol, AT: dizi(I, T, d) }))], bilgi: { iz: AT.map(([k, I, , d]) => [k.rol, I.ad + (I.y ? '~' : ''), d]), dok: D, yan: m } };
}



function kamera(a, alG, alP, top, oran) {
  const iz = a.KES[0][2].iz, yan = iz ? Math.sign(iz[0]) || 1 : 1, L = [], N0 = ATAK_BAS - 90; let zc = 0; for (let n = ATAK_BAS; n < BAG; n += 10) zc += alG(n)[2] / SURE * 10; const p = [yan * 38, 14, Math.min(46, zc + 5)];
  const hed = (n) => { n = Math.max(ATAK_BAS, Math.min(BAG - 1, n)); const g = alG(n), q = alP(n), t = top(n), u = Math.max(0, Math.min(1, (n - ATAK_BAS - 60) / 130)), w = u * u * (3 - 2 * u); return { x: t[0] * .45 + g[0] * (.25 + .25 * w) + q[0] * (.30 - .25 * w), z: t[2] * .45 + g[2] * (.25 + .25 * w) + q[2] * (.30 - .25 * w), ac: Math.hypot(g[0] - q[0], g[2] - q[2]) }; };
  let h = hed(ATAK_BAS), x = h.x, z = h.z, vx = 0, vz = 0; const W = 2.6; for (let n = N0; n < BAG; n++) { h = hed(n + 26); const ax = W * W * (h.x - x) - 2 * W * vx, az = W * W * (h.z - z) - 2 * W * vz; vx += ax / 60; vz += az / 60; x += vx / 60; z += vz / 60; if (n >= ATAK_BAS) L.push([x, 1.0, z, 20]); }
   
  const pn = a.PASN + 30, ih = L.map((q, i) => { const n = i + ATAK_BAS, f = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], d = Math.hypot(...f), F = f.map((v) => v / d), y = Math.hypot(F[0], F[2]); let m = 0; for (const s of [alG(n), top(n), ...(n < pn ? [alP(n)] : [])]) for (const yk of [.1, 1.9]) { const w = [s[0] - p[0], yk - p[1], s[2] - p[2]], D = w[0] * F[0] + w[1] * F[1] + w[2] * F[2]; m = Math.max(m, Math.abs((w[2] * F[0] - w[0] * F[2]) / y / D) / (oran * .82), Math.abs((-w[0] * F[0] * F[1] / y + w[1] * y - w[2] * F[2] * F[1] / y) / D) / .72); } return Math.max(.155, Math.min(oran < 1 ? .40 : .30, m)); });
  const tep = ih.map((_, i) => Math.max(...ih.slice(Math.max(0, i - 30), i + 31))); L.forEach((q, i) => { let s = 0, w = 0; for (let j = -45; j <= 45; j += 3) { const c = Math.exp(-j * j / 800); s += c * tep[Math.max(0, Math.min(L.length - 1, i + j))]; w += c; } q[3] = 2 * Math.atan(s / w) / RAD; });
  return { p, bul: .0015, el: .02, f: L[0][3], b: L[0].slice(0, 3), al: (n) => { const q = L[Math.max(0, Math.min(L.length - 1, n - ATAK_BAS))]; return { b: [q[0], q[1], q[2]], f: q[3] }; } };
}
