

import { klipAl, KLIP } from './govde.js?v=256832584814684';
import { pozKaris } from './kayma.js?v=256832584814684';
import { coz, enAlt, parmakYeri, nokta, qx, qe, qv, qt, qara, top3, cik, kat, karis, bir, boy, kis, ikiKemik, BACAK, DUR, UST, NO } from './iskelet.js?v=256832584814684';
const R = .11, KH = 1 / 120;
const G = 9.81, T3 = (u) => { u = kis(u, 0, 1); return u * u * (3 - 2 * u); }, S3 = (u) => { u = kis(u, 0, 1); return u * u * u - u * u * u * u / 2; }, L1 = (a, b, t) => a + (b - a) * t, d2 = Math.PI / 180;
const herm = (a, va, b, vb, T, t) => { const u = kis(t / T, 0, 1), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * T * va + (-2 * u3 + 3 * u2) * b + (u3 - u2) * T * vb; };
const tablo = (L, x) => { if (x <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (x <= L[i][0]) return L1(L[i - 1][1], L[i][1], (x - L[i - 1][0]) / (L[i][0] - L[i - 1][0])); return L[L.length - 1][1] + (x - L[L.length - 1][0]) * .3; };

 
const ay3 = (v) => [-v[0], v[1], v[2]], ayQ = (q) => [q[0], -q[1], -q[2], q[3]];
const ayna = (r) => ({ inis: r.inis, kok: ay3(r.kok), kokQ: ayQ(r.kokQ), egil: [r.egil[0], -r.egil[1], -r.egil[2]], bak: ay3(r.bak), basYat: -(r.basYat || 0), el: { sol: ayEl(r.el.sag), sag: ayEl(r.el.sol) }, ayak: { sol: ayAyak(r.ayak.sag), sag: ayAyak(r.ayak.sol) } });
const ayEl = (e) => ({ p: ay3(e.p), kutup: ay3(e.kutup), yon: ay3(e.yon), ic: ay3(e.ic) }), ayAyak = (a) => ({ p: a.p && ay3(a.p), T: a.T && ay3(a.T), q: ayQ(a.q), kutup: ay3(a.kutup), parmak: a.parmak, bas: a.bas });

 
function durusRig(k) {
  const v = k.v, ger = k.ger, gev = 1 - ger, w = k.sa * 3.1, sal0 = Math.sin(w) + .22 * Math.sin(w * 2.7 + .8), sal = sal0 * .055 * gev, nef = Math.sin(k.sa * 1.9) * gev, yay = (.5 - .5 * Math.cos(w * 2)) * gev, x = k.x + sal, y = L1(.845, .765, ger) - .02 * Math.min(1.5, Math.abs(v)) - .026 * yay + k.zipla, yat = kis(v * .06, -.14, .14) - sal0 * .035 * gev, B = qx(qe([0, 0, 1], -yat), qe([1, 0, 0], L1(.17, .27, ger) + .02 * yay)), kok = [x, y, -.05], el = {}, ayak = {};
  for (const s of [1, -1]) { const a = s > 0 ? 'sol' : 'sag', f = k.ay[a], yu = f.y; el[a] = { p: top3(kok, qv(qe([0, 0, 1], -yat), [s * (L1(.33, .39, ger) + .012 * nef), L1(.315, .27, ger) + .016 * Math.sin(w * 2 + s * .7) * gev + .008 * nef, L1(.37, .42, ger)])), kutup: [s * .80, -.60, -.35], yon: bir([s * .12, .80, L1(.55, .62, ger)]), ic: [-s * .42, -.18, .88] }; ayak[a] = { p: [f.x, .125 + yu, f.z], q: qx(qe([0, 1, 0], s * .22), qe([1, 0, 0], .20 + yu * 2.5)), kutup: [s * .30, 0, 1], parmak: .20, bas: true }; }
  return { kok, kokQ: B, egil: [L1(.28, .42, ger) + .012 * nef, yat * .5 + sal0 * .045 * gev, sal0 * .03 * gev], bak: k.goz, basYat: 0, el, ayak };
}

function planYap(k, X, y, kalan) {
  const s = X >= 0 ? 1 : -1, bas = s > 0 ? durusRig(k) : ayna(durusRig(k)), v0 = k.v * s; X = Math.abs(X); y = Math.max(y, R);
  const Ti = kalan, p = { tur: 'dalis', s, bas, v0, X, y, Ti, t0: k.t, x0: bas.kok[0], zH: .36, celme: true };
  {
    const yk = kis((y - .25) / 1.95, 0, 1), uzak = T3((X - 1.1) / 1.5); p.tf = k.ucus ?? Math.max(0, L1(.30, .47, yk)) * T3((Ti - .5) / .32); p.t2 = p.tf > .04 ? Ti - p.tf : Ti + .06;
     
    const enC = L1(26, 102, T3((Ti - .27) / .50)) * d2, fi = Math.min(L1(99, 46, yk) * d2, enC); p.fi = fi; const sa = fi + .13, gx = .53 * Math.sin(sa), gy = .53 * Math.cos(sa), KU = .665;
     
    const yU = L1(.86, 1.24, T3((Ti - .5) / .45)), yA = L1(.62, .34, T3((Ti - .32) / .40)); let py = kis(y - gy - KU * Math.cos(fi + .04), yA, yU), cb = kis((y - py - gy) / KU, -1, 1); p.beta = Math.acos(cb); p.Pi = [Math.max(p.x0 + .12, X + p.x0 - gx - KU * Math.sin(p.beta)), py]; p.kolYon = [Math.sin(p.beta), cb];
    const D = p.Pi[0] - p.x0; p.V = tf_(p) ? (D - v0 * p.t2 / 2) / (p.t2 / 2 + p.tf) : Math.max(1.3, (D - v0 * p.t2 / 2) / (p.t2 * S3(Ti / p.t2) + 1e-6) - 0); if (!tf_(p)) p.V = kis(p.V, 1.3, 3.2);
    const x2 = p.x0 + v0 * p.t2 / 2 + p.V * p.t2 / 2, ac = L1(.60, .40, yk) * L1(.62, 1, uzak); p.xf = Math.max(bas.ayak.sol.p[0] + .03, x2 - ac); p.y2 = tf_(p) ? .115 + Math.sqrt(Math.max(.16, .795 * .795 - (x2 - p.xf) ** 2)) - .03 : py; p.y2 = Math.min(p.y2, .84); p.vy = tf_(p) ? (py - p.y2) / p.tf + G * p.tf / 2 : L1(.2, .9, yk); p.vy = Math.min(p.vy, 3.4);
    p.t1 = kis(.5 * p.t2, .14, .30); p.tk = Math.min(p.t2 + .01, Ti * Math.pow(1.02 / Math.max(1.02, fi), 1 / 1.55) + .02); p.tL = p.t2 + (p.vy + Math.sqrt(p.vy * p.vy + 2 * G * Math.max(.02, p.y2 - .20))) / G; p.vL = p.V;
  }
  return p;
}
const tf_ = (p) => p.tf > .04;
function dalisX(p, t) { if (t < p.t2) return p.x0 + p.v0 * t + (p.V - p.v0) * p.t2 * S3(t / p.t2); const x2 = p.x0 + (p.v0 + p.V) * p.t2 / 2; if (t < p.tL) return x2 + p.V * (t - p.t2); const u = Math.min(t - p.tL, p.V / 6.5); return x2 + p.V * (p.tL - p.t2) + p.V * u - 3.25 * u * u; }
function dalisY(p, t) { const y0 = p.bas.kok[1], a = .45 * p.t2, yd = Math.min(y0 - .06, p.y2 - .02); if (t < a) return herm(y0, 0, yd, 0, a, t); if (t < p.t2) return herm(yd, 0, p.y2, p.vy, p.t2 - a, t - a); const u = t - p.t2; return p.y2 + p.vy * u - G * u * u / 2; }

 
const arAn = (p) => Math.min(p.t1 + .07, p.tk - .05);
function ayrilis(k, p) { p.sK = {}; const al = (t, y, i) => { const c = coz(dalisRig(k, p, t - 1e-4)); p.sK[y] = { p: c.P[i], q: c.G[i] }; }; al(arAn(p), 'sag', 20); al(p.tk, 'sol', 12); }
const yereIn = (h, y, u) => [h[0], L1(h[1], y, u), h[2]];
function dalisRig(k, p, t) {
  const b = p.bas, us = 1.55, fi = t < p.Ti ? p.fi * Math.pow(kis(t / p.Ti, 0, 1), us) : Math.min(p.fi + us * p.fi / p.Ti * (t - p.Ti) * .8, Math.max(p.fi, 88 * d2)), inis = T3((t - p.tL + .06) / .20), itme = T3(t / p.t2), yaw = L1(0, .20, T3(t / p.Ti)) + .30 * inis, tut = p.tut != null ? T3((t - p.tut) / .34) : 0, bas0 = T3(t / .12);
  const B = qara(b.kokQ, qx(qe([0, 0, 1], -L1(fi, (81 - 13 * tut) * d2, inis)), qx(qe([0, 1, 0], yaw), qe([1, 0, 0], L1(.25, -.02, itme) + .22 * inis * (1 - tut) + .35 * tut))), bas0), kok = [dalisX(p, t), Math.max(dalisY(p, t), .10), L1(b.kok[2], .06, T3(t / p.Ti))], x2 = (v) => top3(kok, qv(B, v));
  const egil = [L1(b.egil[0], -.06, T3(t / (p.Ti * .9))) + .16 * inis + .55 * tut, b.egil[1] * (1 - bas0) + .26 * Math.sin(Math.PI * kis(t / (p.t2 * 1.25), 0, 1)) + .10 * T3(t / p.Ti) - .16 * inis, 0];
   
  const ayak = {}, on = b.ayak.sol, ar = b.ayak.sag, a1 = kis((t - .02) / (p.t1 - .02), 0, 1), onYer = [L1(on.p[0], p.xf, T3(a1)), L1(on.p[1], .125, T3(a1 * 3)) + .07 * Math.sin(Math.PI * Math.pow(a1, .7)), L1(on.p[2], .10, T3(a1))], kalkT = p.tk, arT = arAn(p);
  { const u = T3((t - kalkT) / .16), q0 = qx(qe([0, 1, 0], .30), qe([1, 0, 0], .12)), it = T3((t - p.t1) / Math.max(.05, p.tk - p.t1)), qi = qx(q0, qe([1, 0, 0], .55 * it)), kt = karis(on.kutup, [.45, .1, 1], T3(a1)); if (a1 < 1) ayak.sol = { p: onYer, q: qara(on.q, q0, T3(a1)), kutup: kt, parmak: L1(on.parmak, .12, a1), bas: true }; else if (t < kalkT) ayak.sol = { T: parmakYeri([p.xf, .125, .10], q0, 'sol'), q: qi, kutup: kt, parmak: .12 + .55 * it, bas: true }; else { const K = p.sK.sol; ayak.sol = { p: karis(K.p, yereIn(x2([.13, -.80, -.06 + .10 * inis]), .085, inis), u), q: qara(K.q, qx(B, qe([1, 0, 0], .75)), u), kutup: karis([.45, .1, 1], qv(B, [.15, 0, 1]), u), parmak: .6 * (1 - u) }; } }
  { const u = T3((t - arT) / .20), it = T3((t - arT + .16) / .16); if (t < arT) ayak.sag = { T: parmakYeri([ar.p[0], L1(ar.p[1], .125, T3(t / .06)), ar.p[2]], ar.q, 'sag'), q: qx(ar.q, qe([1, 0, 0], .5 * it)), kutup: ar.kutup, parmak: ar.parmak + .5 * it, bas: true }; else { const K = p.sK.sag; ayak.sag = { p: karis(K.p, yereIn(x2([-.05 - .06 * inis, L1(-.52, -.66, inis), L1(.30, .26, inis)]), .12, inis), u), q: qara(K.q, qx(B, qe([1, 0, 0], .55)), u), kutup: karis(ar.kutup, qv(B, [-.10, .25, 1]), u), parmak: .6 * (1 - u) }; } }
   
  const e = Math.pow(T3((t - .03) / (p.Ti - .08)), 1.15), a = p.kolYon, dik = [a[1], -a[0]], H = p.H, el = {}, son = t > p.Ti, B0 = p.B0, bekle = T3((t - p.Ti - .10) / .28);
  for (const y of ['sol', 'sag']) {
    const s = y === 'sol' ? 1 : -1, b0 = b.el[y], r0 = cik(b0.p, b.kok), tasi = top3(kok, qv(qara([0, 0, 0, 1], qx(B, qt(b.kokQ)), .85), r0)), h = [H[0] + dik[0] * .095 * s, H[1] + dik[1] * .095 * s, H[2] - .055]; let pp, yon = bir(karis(b0.yon, [a[0], a[1], .22], T3(e * 1.25))), ic = karis(b0.ic, p.celme ? [.62, .12 + .25 * kis(p.y / 2.2, 0, 1), .80] : [-a[0] * .22 - dik[0] * s * .28, -a[1] * .22 - dik[1] * s * .28, 1], T3(e * 1.25)), kut = karis(b0.kutup, s > 0 ? [.1, -1, -.35] : [-.5, .35, -.75], T3(e * 1.4));
    if (!son || !B0) { pp = karis(tasi, h, e); if (s < 0) {   const f = 4 * e * (1 - e), o = qv(B, [-.04 * f, .22 * f, .16 * f]); pp = [pp[0] + o[0], pp[1] + o[1], pp[2] + o[2]]; } } else {   const rel = qv(qt(B0.B), cik(h, B0.kok)), hed = x2(rel), yer = s > 0 ? x2([.10, .98, .12]) : x2([-.02, .62, .42]); pp = karis(hed, yer, bekle); yon = bir(karis(yon, s > 0 ? qv(B, [0, 1, .15]) : qv(B, [.25, .75, .6]), bekle)); ic = karis(ic, s > 0 ? [0, -1, .3] : [0, -1, .25], bekle); kut = karis(kut, qv(B, s > 0 ? [-.35, -.3, -.8] : [-1, .1, -.3]), bekle); }
    if (tut > 0) { const c = x2([s * .115, .40, .30]); pp = karis(pp, c, tut); yon = bir(karis(yon, qv(B, [-s * .55, .55, .45]), tut)); ic = karis(ic, qv(B, [-s, -.1, -.35]), tut); kut = karis(kut, qv(B, [s * .7, -.6, -.2]), tut); }
    pp[1] = Math.max(pp[1], .075); el[y] = { p: pp, kutup: kut, yon, ic };
  }
  return { kok, kokQ: B, egil, bak: k.goz, basYat: -.25 * T3(fi / 1.4) * (1 - inis), el, ayak, inis };
}


const DONUS = 13;                                               
const KEMIK = DUR.map((d, i) => (UST[i] < 0 ? [0, 0, 0] : cik(d, DUR[UST[i]])));
function dunyaya(k, r, onceki) {
  const D = (p) => { const q = qv(k.Y, p); return [q[0] + k.yer[0], q[1], q[2] + k.yer[1]]; }, V = (v) => qv(k.Y, v), w = { kok: D(r.kok), kokQ: qx(k.Y, r.kokQ), egil: r.egil, bak: D(r.bak), basYat: r.basYat, el: {}, ayak: {}, on: onceki ? onceki.dir : null, pay: DONUS * KH };
  for (const y of ['sol', 'sag']) { const e = r.el[y], a = r.ayak[y]; w.el[y] = { p: D(e.p), kutup: V(e.kutup), yon: V(e.yon), ic: V(e.ic) }; w.ayak[y] = { p: a.p && D(a.p), T: a.T && D(a.T), q: qx(k.Y, a.q), kutup: V(a.kutup), parmak: a.parmak, bas: a.bas }; }
  let c = coz(w); const alt = k.plan ? enAlt(c) - .012 : 1; if (alt < 0) { w.kok[1] -= alt; for (const y of ['sol', 'sag']) if (!w.ayak[y].bas) w.ayak[y].p[1] -= alt * (1 - (r.inis || 0)); c = coz(w); }
  return c;
}
 
function gecisPoz(a, b, u) {
  const w = T3(u), G = a.G.map((q, i) => qara(q, b.G[i], w)), P = [karis(a.P[0], b.P[0], w)]; for (let i = 1; i < 22; i++) P[i] = top3(P[UST[i]], qv(G[UST[i]], KEMIK[i]));
  for (const [y, s0] of [['sol', 0], ['sag', .5]]) {
    const o = BACAK[y], v = kis((u - s0) / .5, 0, 1), f = T3(v), H = karis(a.P[o.k], b.P[o.k], f); H[1] += .085 * Math.pow(Math.sin(Math.PI * v), .6) * Math.min(1, boy(cik(a.P[o.k], b.P[o.k])) / .12); const kut = bir(cik(P[o.j], kat(top3(P[o.i], P[o.k]), .5))), d = ikiKemik(o, P[o.i], H, kut, .06, .01);
    G[o.i] = d.G1; G[o.j] = d.G2; G[o.k] = qara(a.G[o.k], b.G[o.k], f); G[o.k + 1] = qara(a.G[o.k + 1], b.G[o.k + 1], f); P[o.j] = top3(P[o.i], qv(d.G1, KEMIK[o.j])); P[o.k] = top3(P[o.j], qv(d.G2, KEMIK[o.k])); P[o.k + 1] = top3(P[o.k], qv(G[o.k], KEMIK[o.k + 1]));
  }
  return { G, P };
}
export function dalisKur({ yer, yaw, hamle, sure = .6, yana, y = .5, goz, son, on = .46, gecis = .34, ucus = null, kalk = null, dik = false }) {
  const Y = qe([0, 1, 0], yaw), icine = (p) => qv(qt(Y), [p[0] - yer[0], p[1], p[2] - yer[1]]), k = { yer, Y, t: 0, sa: 0, x: 0, v: 0, ger: 1, zipla: 0, ay: { sol: { x: .29, z: .02, y: 0 }, sag: { x: -.29, z: .02, y: 0 } }, goz: [0, .2, 14], plan: null, ucus }, bas = hamle - on - gecis, N = Math.ceil((son - bas) / KH) + 2, L = []; let c = null;
  for (let i = 0; i < N; i++) {
    const t = bas + i * KH; k.sa += KH; k.t = t; k.goz = karis(k.goz, icine(goz(t)), i ? .35 : 1);
    if (!k.plan) { const z = (hamle - t) / .24; k.zipla = z > 0 && z < 1 ? .035 * Math.sin(Math.PI * z) : 0; const f = z > 0 && z < 1 ? .03 * Math.sin(Math.PI * z) : 0; k.ay.sol.y = k.ay.sag.y = f; if (t >= hamle - 1e-9) { k.zipla = 0; k.ay.sol.y = k.ay.sag.y = 0; k.plan = planYap(k, yana, y, sure); k.plan.H = [k.plan.X + k.plan.x0, k.plan.y, k.plan.zH]; k.plan.t0 = hamle; if (k.plan.s < 0) k.goz = ay3(k.goz); ayrilis(k, k.plan); if (k.plan.s < 0) k.goz = ay3(k.goz); } }
    let r; if (k.plan) { const p = k.plan, g = k.goz; if (p.s < 0) k.goz = ay3(g); if (!p.B0 && t - p.t0 >= p.Ti) { const q = dalisRig(k, p, p.Ti - 1e-4); p.B0 = { B: q.kokQ, kok: q.kok }; } r = dalisRig(k, p, t - p.t0); if (p.s < 0) r = ayna(r); k.goz = g; } else r = durusRig(k);
    const o = c; c = dunyaya(k, r, c); if (o) for (const [f, e] of [[8, 9], [16, 17]]) {   const a = qx(qt(o.G[f]), o.G[e]), b = qx(qt(c.G[f]), c.G[e]), z = 2 * Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]))); if (z > 14 * KH) c.G[e] = qx(c.G[f], qara(a, b, 14 * KH / z)); } L.push({ P: c.P, G: c.G });
  }
   
  let KA = null; const ham = (t) => { const f = kis((t - bas) / KH, 0, L.length - 1.001), i = Math.floor(f), u = f - i, a = L[i], b = L[i + 1]; return { P: a.P.map((p, j) => karis(p, b.P[j], u)), G: a.G.map((q, j) => qara(q, b.G[j], u)) }; };
  const kayit = (u) => { const c = KLIP.kalk, f = kis(u * c.fps, 0, c.P - 1e-6), i = Math.floor(f), z = f - i, k0 = klipAl('kalk', u), y = [L1(c.yol[i][0], c.yol[i + 1][0], z), L1(c.yol[i][1], c.yol[i + 1][1], z)], G = [k0.q[0]]; for (let e = 1; e < 22; e++) G[e] = qx(G[UST[e]], k0.q[e]); return { G, y, h: k0.kok[1] }; };
  function kalkis(t, c) {
      const u = dik ? .50 + (t - kalk) * 1.55 : Math.min(2.84, .12 + (t - kalk) * 1.15), yn = (d) => Math.atan2(d[0], d[2]); if (!KA) { const d = ham(kalk + .2), r = kayit(dik ? .50 : .12), v = cik(d.P[3], d.P[0]), w = qv(r.G[2], [0, 1, 0]); KA = { q: qe([0, 1, 0], yn(v) - yn(w)), y0: r.y, p: [d.P[0][0], d.P[0][2]] };   const b = ham(kalk), G = r.G.map((q) => qx(KA.q, q)); KA.f = b.G.map((q, i) => (i ? qx(qt(qx(qt(G[UST[i]]), G[i])), qx(qt(b.G[UST[i]]), q)) : qx(qt(G[0]), q))); KA.d = [b.P[0][0] - KA.p[0], b.P[0][1] - r.h, b.P[0][2] - KA.p[1]]; }
    const r = kayit(u), o = qv(KA.q, [r.y[0] - KA.y0[0], 0, r.y[1] - KA.y0[1]]), G = r.G.map((q) => qx(KA.q, q)), eg = dik ? 0 : T3((t - kalk - .75) / .8); for (const e of [4, 5]) G[e] = qx(G[e], qe([1, 0, 0], (e === 4 ? .30 : .62) * eg)); const P = [[KA.p[0] + o[0], r.h, KA.p[1] + o[2]]]; const s = 1 - T3((t - kalk) / .62), yr = G.map((q, i) => (i ? qx(qt(G[UST[i]]), q) : q)); if (s > 0) for (let i = 0; i < 22; i++) { const q = qx(yr[i], qara([0, 0, 0, 1], KA.f[i], s)); G[i] = i ? qx(G[UST[i]], q) : q; } P[0] = top3(P[0], kat(KA.d, s)); for (let i = 1; i < 22; i++) P[i] = top3(P[UST[i]], qv(G[UST[i]], KEMIK[i])); if (s > 0) { const al = enAlt({ P, G }); for (const p of P) p[1] -= al * T3((t - kalk) / .1); } return pozKaris({ G, P }, { G, P }, 1);
  }
  return { bas, hamle, al(t, once = null) {
    if (t < bas) return null; const c = ham(t); if (kalk && t > kalk) return kalkis(t, c);
    return once && t < bas + gecis ? gecisPoz(once, c, (t - bas) / gecis) : c;
  } };
}
