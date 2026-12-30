

const TT = Math.PI / 180, kis = (x, a, b) => (x < a ? a : x > b ? b : x);
export const AD = ['kok', 'bel', 'gogus1', 'gogus2', 'boyun', 'bas', 'solKurek', 'solKol', 'solOnKol', 'solEl', 'solUyluk', 'solBaldir', 'solAyak', 'solParmak', 'sagKurek', 'sagKol', 'sagOnKol', 'sagEl', 'sagUyluk', 'sagBaldir', 'sagAyak', 'sagParmak'];
export const UST = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 8, 0, 10, 11, 12, 3, 14, 15, 16, 0, 18, 19, 20], NO = Object.fromEntries(AD.map((a, i) => [a, i]));
 
export const DUR = [[0, .895, 0], [0, 1.015, -.002], [0, 1.168, -.009], [0, 1.321, -.02], [0, 1.521, -.012], [0, 1.587, .008], [.073, 1.459, -.024], [.21, 1.428, -.025], [.416, 1.23, -.019], [.588, 1.046, .081], [.088, .895, 0], [.109, .497, .016], [.117, .102, -.015], [.151, .002, .119], [-.073, 1.459, -.024], [-.21, 1.428, -.025], [-.416, 1.23, -.019], [-.588, 1.046, .081], [-.088, .895, 0], [-.109, .497, .016], [-.117, .102, -.015], [-.151, .002, .119]];
const ELC = { sol: { yon: [.4971, -.8148, .2983], ic: [-.864, -.4963, .0844] }, sag: { yon: [-.4971, -.8148, .2983], ic: [.864, -.4963, .0844] } };

 
export const top3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], cik = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], kat = (a, k) => [a[0] * k, a[1] * k, a[2] * k], nokta = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], boy = (a) => Math.hypot(a[0], a[1], a[2]);
export const capraz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], bir = (a) => { const n = boy(a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; }, karis = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const qx = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
export const qt = (q) => [-q[0], -q[1], -q[2], q[3]], qe = (e, aci) => { const s = Math.sin(aci / 2); return [e[0] * s, e[1] * s, e[2] * s, Math.cos(aci / 2)]; };
export function qv(q, v) { const x = q[0], y = q[1], z = q[2], w = q[3], a = 2 * (y * v[2] - z * v[1]), b = 2 * (z * v[0] - x * v[2]), c = 2 * (x * v[1] - y * v[0]); return [v[0] + w * a + y * c - z * b, v[1] + w * b + z * a - x * c, v[2] + w * c + x * b - y * a]; }
export function qara(a, b, t) { let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = 1; if (d < 0) { d = -d; s = -1; } let k0 = 1 - t, k1 = t; if (d < 0.9995) { const o = Math.acos(d), n = Math.sin(o); k0 = Math.sin((1 - t) * o) / n; k1 = Math.sin(t * o) / n; } const q = [a[0] * k0 + b[0] * k1 * s, a[1] * k0 + b[1] * k1 * s, a[2] * k0 + b[2] * k1 * s, a[3] * k0 + b[3] * k1 * s], m = 1 / Math.hypot(q[0], q[1], q[2], q[3]); return [q[0] * m, q[1] * m, q[2] * m, q[3] * m]; }
export const qaci = (q) => 2 * Math.acos(kis(Math.abs(q[3]), 0, 1));
function qmat(a, b, c) {  
  const t = a[0] + b[1] + c[2]; let q; if (t > 0) { const s = Math.sqrt(t + 1) * 2; q = [(b[2] - c[1]) / s, (c[0] - a[2]) / s, (a[1] - b[0]) / s, s / 4]; } else if (a[0] > b[1] && a[0] > c[2]) { const s = Math.sqrt(1 + a[0] - b[1] - c[2]) * 2; q = [s / 4, (b[0] + a[1]) / s, (c[0] + a[2]) / s, (b[2] - c[1]) / s]; } else if (b[1] > c[2]) { const s = Math.sqrt(1 + b[1] - a[0] - c[2]) * 2; q = [(b[0] + a[1]) / s, s / 4, (c[1] + b[2]) / s, (c[0] - a[2]) / s]; } else { const s = Math.sqrt(1 + c[2] - a[0] - b[1]) * 2; q = [(c[0] + a[2]) / s, (c[1] + b[2]) / s, s / 4, (a[1] - b[0]) / s]; } return q;
}
 
const cerceve = (d, h) => { const a = bir(d), k = nokta(h, a); let b = [h[0] - a[0] * k, h[1] - a[1] * k, h[2] - a[2] * k]; if (boy(b) < 1e-5) b = Math.abs(a[1]) < 0.9 ? capraz(a, [0, 1, 0]) : capraz(a, [1, 0, 0]); b = bir(b); return qmat(a, b, capraz(a, b)); };
export const cevir = (d0, h0, d1, h1) => qx(cerceve(d1, h1), qt(cerceve(d0, h0)));
 
export const burulma = (q, e) => { const s = q[0] * e[0] + q[1] * e[1] + q[2] * e[2]; let a = 2 * Math.atan2(s, q[3]); if (a > Math.PI) a -= 2 * Math.PI; if (a < -Math.PI) a += 2 * Math.PI; return a; };

 
const uzv = (a, b, c, eks = null) => { const A = DUR[NO[a]], B = DUR[NO[b]], C = DUR[NO[c]], u = cik(B, A), f = cik(C, B); return { i: NO[a], j: NO[b], k: NO[c], L1: boy(u), L2: boy(f), u: bir(u), f: bir(f), h: eks || bir(capraz(u, f)) }; };
export const KOL = { sol: uzv('solKol', 'solOnKol', 'solEl'), sag: uzv('sagKol', 'sagOnKol', 'sagEl') }, BACAK = { sol: uzv('solUyluk', 'solBaldir', 'solAyak', [1, 0, 0]), sag: uzv('sagUyluk', 'sagBaldir', 'sagAyak', [1, 0, 0]) };
export const AVUC = 0.095;                                    



export function ikiKemik(o, A, H, k, alt = null, yum = 0.02, on = null, pay = 0) {
  let w = cik(H, A), d = boy(w); const en = (o.L1 + o.L2) * 0.9985, az = Math.abs(o.L1 - o.L2) + 0.03, da = en - yum, d0 = d; if (d < 1e-6) { w = [0, -1, 0]; d = az; } w = kat(w, 1 / d); d = d > da ? da + yum * (1 - Math.exp(-(d - da) / yum)) : Math.max(d, az); const eksik = Math.max(0, d0 - d);
  if (typeof k === 'function') k = k(w); let p = cik(k, kat(w, nokta(k, w))); if (boy(p) < 1e-4) p = capraz(w, [1, 0, 0]); p = bir(p);
  if (on) { let q = cik(on, kat(w, nokta(on, w))); const n = boy(q); if (n > .15) { q = kat(q, 1 / n); const v = capraz(w, q), a = Math.atan2(nokta(p, v), nokta(p, q)); if (Math.abs(a) > pay) { const b = Math.sign(a) * pay; p = top3(kat(q, Math.cos(b)), kat(v, Math.sin(b))); } } }
  const c = kis((o.L1 * o.L1 + d * d - o.L2 * o.L2) / (2 * o.L1 * d), -1, 1), s = Math.sqrt(1 - c * c);
  if (alt != null && s > 1e-3) { const q = (alt - A[1] - w[1] * c * o.L1) / (s * o.L1), uy = Math.sqrt(Math.max(1e-6, 1 - w[1] * w[1])); if (p[1] < q) { const u = kat(cik([0, 1, 0], kat(w, w[1])), 1 / uy), v = capraz(w, u), cf = kis(q / uy, -1, 1), sf = Math.sqrt(1 - cf * cf) * (nokta(p, v) < 0 ? -1 : 1); p = top3(kat(u, cf), kat(v, sf)); } }
  const E = top3(A, top3(kat(w, c * o.L1), kat(p, s * o.L1))), U = top3(A, kat(w, d)), h = capraz(p, w); return { G1: cevir(o.u, o.h, cik(E, A), h), G2: cevir(o.f, o.h, cik(U, E), h), E, U, eksik, p };
}
const T3d = (u) => { u = kis(u, 0, 1); return u * u * (3 - 2 * u); };
 
export const dizYon = (kd, w, f) => { const l = boy(kd); let o = cik(f, kat(w, nokta(f, w))); const m = boy(o); if (m < .05) return l > 1e-4 ? kd : f; o = kat(o, 1 / m); if (l < 1e-4) return o; const k = kat(kd, 1 / l), t = T3d((l - .015) / .055) * T3d((nokta(k, o) + .1) / .5); return top3(kat(k, t), kat(o, 1 - t)); };
 
const kolBaz = (s) => { const d = bir([s * .35, -.60, .72]), e = [s * .55, -.62, -.56]; return { d, e: bir(cik(e, kat(d, nokta(e, d)))) }; }, KB = { sol: kolBaz(1), sag: kolBaz(-1) }, yumus = (u) => { u = kis(u, 0, 1); return u * u * (3 - 2 * u); };
const kolKutup = (g, y, k) => (w) => { const b = KB[y], a = qv(qt(g), w), c = capraz(b.d, a), n = 1 + nokta(b.d, a), m = Math.hypot(c[0], c[1], c[2], n) || 1, e = qv(g, qv(n < 1e-4 ? [1, 0, 0, 0] : [c[0] / m, c[1] / m, c[2] / m, n / m], b.e)), u = bir(k), p = cik(u, kat(w, nokta(u, w))), L = boy(p), t = yumus((L - .22) / .38); return top3(kat(p, t / (L || 1)), kat(e, 1 - t)); };
 
const AYAK_O = { sol: cik(DUR[13], DUR[12]), sag: cik(DUR[21], DUR[20]) };
export const tabanAlt = (q, parmak, y) => { const t = qv(q, AYAK_O[y])[1] - .002, u = qv(parmak ? qx(q, qe([1, 0, 0], -parmak)) : q, [0, 0, .075])[1]; return Math.min(qv(q, [0, -.100, -.055])[1], t, t + u, -.045) - Math.abs(qv(q, [1, 0, 0])[1]) * .045; };
export const parmakYeri = (p, q, y) => top3(p, qv(q, AYAK_O[y])), bilekYeri = (T, q, y) => cik(T, qv(q, AYAK_O[y]));
export function topuk(ay, kalca, sinir, y) {
  const p = ay.T ? bilekYeri(ay.T, ay.q, y) : ay.p, pr = ay.parmak || 0; if (!ay.bas || boy(cik(p, kalca)) <= sinir) return { p, q: ay.q, parmak: pr }; const T = ay.T || parmakYeri(p, ay.q, y), f = (t) => { const q = qx(ay.q, qe([1, 0, 0], t)); return { p: bilekYeri(T, q, y), q, parmak: pr + t }; };
   
  const uz = (t) => boy(cik(f(t).p, kalca)); let a = 0, da = uz(0), b = 0; for (let i = 1; i <= 11; i++) { const t = i * .1, d = uz(t); if (d <= sinir) { b = t; break; } if (d > da) break; a = t; da = d; }
  if (b) { for (let i = 0; i < 9; i++) { const m = (a + b) / 2; if (uz(m) > sinir) a = m; else b = m; } return f(b); } let c = Math.max(0, a - .1), e = a + .1; for (let i = 0; i < 9; i++) { const m1 = c + (e - c) / 3, m2 = e - (e - c) / 3; if (uz(m1) < uz(m2)) e = m2; else c = m1; } return f((c + e) / 2);
}



export function coz(r) {
  const Z = r.zemin !== false, G = new Array(22), P = new Array(22), e = r.egil || [0, 0, 0]; G[0] = r.kokQ; P[0] = r.kok;
  const bag = (i) => { const u = UST[i]; P[i] = top3(P[u], qv(G[u], cik(DUR[i], DUR[u]))); }, PAY = [0, .30, .34, .36];
  for (let i = 1; i < 4; i++) { bag(i); const q = qx(qe([0, 1, 0], e[2] * PAY[i]), qx(qe([0, 0, 1], -e[1] * PAY[i]), qe([1, 0, 0], e[0] * PAY[i]))); G[i] = qx(G[i - 1], q); }
   
  bag(4); { const g = G[3], D = r.bak ? qv(qt(g), bir(cik(r.bak, top3(P[4], qv(g, [0, .12, .05]))))) : [0, 0, 1], y0 = Math.atan2(D[0], D[2]),   ar = kis((Math.abs(y0) - 2.1) / (Math.PI - 2.1), 0, 1), yaw = kis(y0, -1.25, 1.25) * (1 - ar * ar * (3 - 2 * ar)), pit = kis(-Math.asin(kis(D[1], -1, 1)), -.95, .75), rol = r.basYat || 0, q = (k) => qx(qe([0, 1, 0], yaw * k), qx(qe([1, 0, 0], pit * k), qe([0, 0, 1], -rol * k))); G[4] = qx(g, q(.42)); bag(5); G[5] = qx(g, q(1)); }
  const eksik = {}, dir = {};
  for (const y of ['sol', 'sag']) {
    const s = y === 'sol' ? 1 : -1, t = r.el[y], ki = NO[y + 'Kurek'], o = KOL[y], el = ELC[y]; bag(ki);
     
    const O0 = top3(P[ki], qv(G[3], cik(DUR[o.i], DUR[ki]))), yo = bir(t.yon), W = cik(t.p, kat(yo, AVUC)); if (Z) W[1] = Math.max(W[1], .045, .03 - yo[1] * .19); const v = qv(qt(G[3]), cik(W, O0)), n = boy(v) || 1, uz = kis((n - .32) / .24, 0, 1), yuk = kis(v[1] / n + .35, 0, 1.35) * .36 * (.35 + .65 * uz), one = kis(v[2] / n, -.4, 1) * .30 * uz;
    G[ki] = qx(G[3], qx(qe([0, 0, 1], s * yuk), qe([0, 1, 0], -s * one))); bag(o.i);
    const c = ikiKemik(o, P[o.i], W, kolKutup(G[3], y, t.kutup), Z ? .055 : null, .03, r.on && r.on[y], r.pay); dir[y] = c.p; G[o.i] = c.G1; bag(o.j); G[o.j] = c.G2; bag(o.k); eksik[y] = c.eksik;
     
    let Q = cevir(el.yon, el.ic, yo, t.ic), f = qx(qt(G[o.j]), Q); let bur = burulma(f, o.f); {   const e = r.on && r.on[y + 'Bur']; if (e != null) bur += 2 * Math.PI * Math.round((e - bur) / (2 * Math.PI)); dir[y + 'Bur'] = bur; } G[o.j] = qx(G[o.j], qe(o.f, kis(bur * .55, -1.35, 1.35))); f = qx(qt(G[o.j]), Q); const a2 = qaci(f); if (a2 > 1.35) f = qara([0, 0, 0, 1], f[3] < 0 ? kat4(f, -1) : f, 1.35 / a2); G[o.k] = qx(G[o.j], f);
    const b = BACAK[y]; bag(b.i); const ay = topuk(r.ayak[y], P[b.i], (b.L1 + b.L2) * .985, y), kp = r.ayak[y].kutup; if (Z) { const m = -tabanAlt(ay.q, ay.parmak, y); if (ay.p[1] < m) ay.p = [ay.p[0], m, ay.p[2]]; } const d = ikiKemik(b, P[b.i], ay.p, kp, Z ? .07 : null, .02, r.on && r.on[y + 'Ayak'], r.pay); dir[y + 'Ayak'] = d.p; G[b.i] = d.G1; bag(b.j); G[b.j] = d.G2; bag(b.k); eksik[y + 'Ayak'] = d.eksik; G[b.k] = ay.q; bag(b.k + 1); G[b.k + 1] = ay.parmak ? qx(ay.q, qe([1, 0, 0], -ay.parmak)) : ay.q;
  }
  return { G, P, eksik, dir };
}
const kat4 = (q, k) => [q[0] * k, q[1] * k, q[2] * k, q[3] * k];
 
export const yerel = (c) => c.G.map((g, i) => (UST[i] < 0 ? g : qx(qt(c.G[UST[i]]), g)));
export const avucYonu = (c, y) => qv(c.G[NO[y + 'El']], ELC[y].ic);
export const avucYeri = (c, y) => { const i = NO[y + 'El']; return top3(c.P[i], qv(c.G[i], kat(ELC[y].yon, AVUC))); };

 
const PARCA = [];
{
  const ek = (ad, tur, i, a, b, r) => PARCA.push({ ad, tur, i, a: cik(a, DUR[i]), b: cik(b, DUR[i]), r }), D = (a, d = [0, 0, 0]) => top3(DUR[NO[a]], d);
  ek('bas', 'bas', NO.bas, D('bas', [0, .09, .02]), D('bas', [0, .13, .02]), .105); ek('govde', 'govde', NO.gogus2, D('gogus1', [0, 0, .02]), D('gogus2', [0, .09, .02]), .150); ek('kalca', 'govde', NO.kok, D('kok', [-.05, .02, .01]), D('kok', [.05, .02, .01]), .145); ek('omuz', 'govde', NO.gogus2, D('sagKol', [.03, -.01, .01]), D('solKol', [-.03, -.01, .01]), .088);
  for (const y of ['sol', 'sag']) { const e = ELC[y].yon, el = D(y + 'El'); ek(y + 'Kol', 'kol', NO[y + 'Kol'], D(y + 'Kol'), D(y + 'OnKol'), .058); ek(y + 'OnKol', 'kol', NO[y + 'OnKol'], D(y + 'OnKol'), el, .048); ek(y + 'El', 'el', NO[y + 'El'], top3(el, kat(e, .045)), top3(el, kat(e, .165)), .056); ek(y + 'Uyluk', 'bacak', NO[y + 'Uyluk'], D(y + 'Uyluk', [0, -.04, 0]), D(y + 'Baldir'), .082); ek(y + 'Baldir', 'bacak', NO[y + 'Baldir'], D(y + 'Baldir'), D(y + 'Ayak'), .062); ek(y + 'Ayak', 'bacak', NO[y + 'Ayak'], D(y + 'Ayak', [0, -.045, -.03]), D(y + 'Parmak', [0, .045, .05]), .048); }
}
export const PARCALAR = PARCA;
 
export function kapsuller(c, eski = null, dt = 0) {
  return PARCA.map((q, k) => { const g = c.G[q.i], p = c.P[q.i], a = top3(p, qv(g, q.a)), b = top3(p, qv(g, q.b)), o = { a, b, r: q.r, ad: q.ad, tur: q.tur, u: [0, 0, 0] }; if (eski && dt > 0) { const e = eski[k]; for (let i = 0; i < 3; i++) o.u[i] = ((a[i] - e.a[i]) + (b[i] - e.b[i])) / 2 / dt; } return o; });
}
export const enAlt = (c) => { let m = 1e9; for (const q of PARCA) { if (q.tur === 'el' || q.tur === 'kol' || q.ad.endsWith('Ayak')) continue; const g = c.G[q.i], p = c.P[q.i], a = p[1] + qv(g, q.a)[1], b = p[1] + qv(g, q.b)[1]; m = Math.min(m, a - q.r, b - q.r); } return m; };
export { TT, kis };
