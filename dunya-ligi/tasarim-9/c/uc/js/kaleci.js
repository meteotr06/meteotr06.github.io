

import { R, KALE, gecis } from './fizik.js?v=95791071350724';
import { coz, kapsuller, enAlt, avucYeri, avucYonu, parmakYeri, nokta, qx, qe, qv, qt, qara, top3, cik, kat, karis, bir, boy, kis } from './iskelet.js?v=95791071350724';

export const KH = 1 / 120;                                      
export const KALECI = { tepki: 0.20, gecikme: 0.10, cabuk: 0.85, tutma: 1, falso: 0.9, falsoSure: 0.45, uzan: 0.84 };
const G = 9.81, T3 = (u) => { u = kis(u, 0, 1); return u * u * (3 - 2 * u); }, S3 = (u) => { u = kis(u, 0, 1); return u * u * u - u * u * u * u / 2; }, L1 = (a, b, t) => a + (b - a) * t, d2 = Math.PI / 180;
const herm = (a, va, b, vb, T, t) => { const u = kis(t / T, 0, 1), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * T * va + (-2 * u3 + 3 * u2) * b + (u3 - u2) * T * vb; };
const tablo = (L, x) => { if (x <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (x <= L[i][0]) return L1(L[i - 1][1], L[i][1], (x - L[i - 1][0]) / (L[i][0] - L[i - 1][0])); return L[L.length - 1][1] + (x - L[L.length - 1][0]) * .3; };

 
const SURE = [[0, .24], [.6, .30], [1, .385], [1.4, .475], [1.95, .60], [2.4, .70], [2.8, .80], [3.2, .90], [3.6, 1.0]];
export const gerekenSure = (X, y) => tablo(SURE, Math.abs(X)) + .17 * T3((y - 1.15) / 1.0) * T3((Math.abs(X) - .7) / 1.5) + (Math.abs(X) < .8 ? .20 * T3((y - 1.95) / .35) + .10 * T3((.55 - y) / .4) : 0);

 
const ay3 = (v) => [-v[0], v[1], v[2]], ayQ = (q) => [q[0], -q[1], -q[2], q[3]];
const ayna = (r) => ({ inis: r.inis, kok: ay3(r.kok), kokQ: ayQ(r.kokQ), egil: [r.egil[0], -r.egil[1], -r.egil[2]], bak: ay3(r.bak), basYat: -(r.basYat || 0), el: { sol: ayEl(r.el.sag), sag: ayEl(r.el.sol) }, ayak: { sol: ayAyak(r.ayak.sag), sag: ayAyak(r.ayak.sol) } });
const ayEl = (e) => ({ p: ay3(e.p), kutup: ay3(e.kutup), yon: ay3(e.yon), ic: ay3(e.ic) }), ayAyak = (a) => ({ p: a.p && ay3(a.p), T: a.T && ay3(a.T), q: ayQ(a.q), kutup: ay3(a.kutup), parmak: a.parmak, bas: a.bas });

 
const ERKEN = .80;

 
function durusRig(k) {
  const v = k.v, ger = k.ger, gev = 1 - ger, w = k.sa * 3.1, sal0 = Math.sin(w) + .22 * Math.sin(w * 2.7 + .8), sal = sal0 * .055 * gev, nef = Math.sin(k.sa * 1.9) * gev, yay = (.5 - .5 * Math.cos(w * 2)) * gev, x = k.x + sal, y = L1(.845, .765, ger) - .02 * Math.min(1.5, Math.abs(v)) - .026 * yay + k.zipla, yat = kis(v * .06, -.14, .14) - sal0 * .035 * gev, B = qx(qe([0, 0, 1], -yat), qe([1, 0, 0], L1(.17, .27, ger) + .02 * yay)), kok = [x, y, -.05], el = {}, ayak = {};
  for (const s of [1, -1]) { const a = s > 0 ? 'sol' : 'sag', f = k.ay[a], yu = f.y; el[a] = { p: top3(kok, qv(qe([0, 0, 1], -yat), [s * (L1(.33, .39, ger) + .012 * nef), L1(.315, .27, ger) + .016 * Math.sin(w * 2 + s * .7) * gev + .008 * nef, L1(.37, .42, ger)])), kutup: [s * .80, -.60, -.35], yon: bir([s * .12, .80, L1(.55, .62, ger)]), ic: [-s * .42, -.18, .88] }; ayak[a] = { p: [f.x, .125 + yu, f.z], q: qx(qe([0, 1, 0], s * .22), qe([1, 0, 0], .20 + yu * 2.5)), kutup: [s * .30, 0, 1], parmak: .20, bas: true }; }
  return { kok, kokQ: B, egil: [L1(.28, .42, ger) + .012 * nef, yat * .5 + sal0 * .045 * gev, sal0 * .03 * gev], bak: k.goz, basYat: 0, el, ayak };
}

 
const TUTMA = { dalis: 18, ayakta: 25, cokme: 25, sicrama: 22 };
function planYap(k, X, y, kalan, hiz) {
  const s = X >= 0 ? 1 : -1, bas = s > 0 ? durusRig(k) : ayna(durusRig(k)), v0 = k.v * s; X = Math.abs(X); y = Math.max(y, R);
  const tur = X > (y < .55 ? .70 : y > 1.95 ? .75 : .85) ? 'dalis' : y < .55 ? 'cokme' : y > 1.95 ? 'sicrama' : 'ayakta', Ti = Math.max(gerekenSure(X, y) / k.oz.cabuk, Math.min(kalan, 1.4)), p = { tur, s, bas, v0, X, y, Ti, t0: k.t, x0: bas.kok[0], zH: tur === 'ayakta' ? .42 : .36, celme: hiz > TUTMA[tur] * k.oz.tutma };
  if (tur === 'dalis') {
    const yk = kis((y - .25) / 1.95, 0, 1), uzak = T3((X - 1.1) / 1.5); p.tf = Math.max(0, L1(.30, .47, yk)) * T3((Ti - .5) / .32); p.t2 = p.tf > .04 ? Ti - p.tf : Ti + .06;
     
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

 
function yakinRig(k, p, t) {
  const b = p.bas, u = T3(t / (p.Ti + .04)), sonra = Math.max(0, t - p.Ti), tut = p.tut != null ? T3((t - p.tut) / .30) : 0, cok = p.tur === 'cokme', zip = p.tur === 'sicrama', dx = p.X * (cok ? .58 : .56), y = p.y, dik_ = T3((y - .72) / .36);
  let ky = cok ? L1(b.kok[1], L1(.47, .60, kis(y / .55, 0, 1)), u) : zip ? 0 : L1(b.kok[1], kis(.875 - (1.0 - y) * .42, .62, .885), u); const tz = .26, ta = Math.max(.12, p.Ti - tz);
  if (zip) { const h = kis(y - 2.02, 0, .42), vy = Math.sqrt(2 * G * Math.max(.02, h + .02)); ky = t < ta * .55 ? herm(b.kok[1], 0, .70, 0, ta * .55, t) : t < ta ? herm(.70, 0, .90, vy, ta * .45, t - ta * .55) : Math.max(.80, .90 + vy * (t - ta) - G * (t - ta) ** 2 / 2); }
  const kx = p.x0 + p.v0 * t * Math.exp(-t * 6) + dx * u, yat = (cok ? .20 : .26) * p.X * u, bas0 = T3(t / .12), B = qara(b.kokQ, qx(qe([0, 0, 1], -yat), qe([1, 0, 0], L1(.25, cok ? L1(.50, .30, tut) : zip ? .02 : L1(.32, .02, dik_), u))), bas0), kok = [kx, ky, L1(b.kok[2], cok ? -.08 : -.02, u)], x2 = (v) => top3(kok, qv(B, v)), egil = [L1(b.egil[0], cok ? L1(.88, .50, tut) : zip ? -.05 : L1(.52, .04, dik_), u) + .12 * tut, b.egil[1] * (1 - bas0) + yat * .8, 0], ayak = {}, el = {};
  const a1 = kis((t - .01) / (p.Ti * .72), 0, 1), hava = zip ? Math.max(0, ky - .90) : 0, ay_ = cok ? 1 : T3((p.X - .12) / .12), xf = b.ayak.sol.p[0] + p.X * (cok ? .50 : .72) * ay_, on = b.ayak.sol, ar = b.ayak.sag;
  ayak.sol = { p: [L1(on.p[0], xf, T3(a1)), .125 + (cok ? .07 : .06) * Math.sin(Math.PI * Math.pow(a1, .7)) * (cok ? 1 : ay_ ? Math.max(.6, ay_) : 0) + hava, L1(on.p[2], cok ? .14 : .05, T3(a1) * ay_)], q: qara(on.q, qx(qe([0, 1, 0], .25), qe([1, 0, 0], .16 + hava * 2)), T3(a1) * ay_), kutup: karis(on.kutup, [.45, 0, 1], T3(a1)), parmak: .16, bas: true };
  ayak.sag = { p: cok ? [L1(ar.p[0], ar.p[0] + p.X * .25 - .02, u), L1(ar.p[1], .17, u) + .13 * Math.sin(Math.PI * u), L1(ar.p[2], -.42, u)] : [ar.p[0], ar.p[1] + hava, ar.p[2]], bas: true, q: cok ? qx(qe([0, 1, 0], -.35), qe([1, 0, 0], L1(.2, 1.25, u))) : qx(ar.q, qe([1, 0, 0], hava * 2)), kutup: cok ? karis(ar.kutup, [-.25, -.35, 1], u) : ar.kutup, parmak: cok ? L1(.20, 1.0, u) : .20 };
  const e = T3((t - .02) / (p.Ti - .07)), H = p.H, yuk = T3((y - 1.0) / .28), hx = .10;
  for (const a of ['sol', 'sag']) {
    const s = a === 'sol' ? 1 : -1, b0 = b.el[a], h = [H[0] + s * hx, H[1] - L1(.075, .0, yuk), H[2] - L1(.02, .06, yuk)], tasi = top3(kok, cik(b0.p, b.kok)); let pp = karis(tasi, h, e), yon = bir(karis(b0.yon, yuk > .5 ? [s * -.12, .92, .34] : [-s * .10, cok ? -.72 : -.38, .75], T3(e * 1.3))), ic = karis(b0.ic, p.celme ? [s * .35, yuk > .5 ? .35 : -.25, .9] : yuk > .5 ? [-s * .30, -.15, 1] : [-s * .25, cok ? .45 : .80, .75], T3(e * 1.3)), kut = karis(b0.kutup, yuk > .5 ? [s * .8, -.5, -.2] : [s * .45, -.7, -.5], u);
    if (tut > 0) { const c = x2([s * .125, .36, .27]); pp = karis(pp, c, tut); yon = bir(karis(yon, qv(B, [-s * .60, .35, .50]), tut)); ic = karis(ic, qv(B, [-s * .9, .15, -.5]), tut); kut = karis(kut, qv(B, [s * .8, -.6, -.1]), tut); } else if (sonra > .08) { const d = T3((sonra - .08) / .5); pp = karis(pp, tasi, d * .8); }
    pp[1] = Math.max(pp[1], .075); el[a] = { p: pp, kutup: kut, yon, ic };
  }
  return { kok, kokQ: B, egil, bak: k.goz, basYat: 0, el, ayak };
}

 
function gorur(k, p) {
  if (!k.perde.length) return true; const g = k.c.P[5], dx = p[0] - g[0], dy = p[1] - g[1], dz = p[2] - g[2], L = dx * dx + dz * dz;
  for (const m of k.perde) { const u = ((m.x - g[0]) * dx + (m.z - g[2]) * dz) / L; if (u <= 0 || u >= 1) continue; if (Math.hypot(g[0] + dx * u - m.x, g[2] + dz * u - m.z) < .24 && g[1] + dy * u < 1.86) return false; } return true;
}

 
const okunan = (k, g) => kat(g[3], k.oz.falso * T3(g[2] / k.oz.falsoSure));

 
export function kaleciKur(yer, oz = {}, perde = []) {
  const k = { perde, oz: { ...KALECI, ...oz }, yer: { x: yer.x, z: yer.z, yaw: yer.yaw }, Y: qe([0, 1, 0], yer.yaw), t: null, sa: 0, x: 0, v: 0, ger: 0, zipla: 0, b: 0, ay: { sol: { x: .29, z: .02, y: 0 }, sag: { x: -.29, z: .02, y: 0 } }, plan: null, ayrinti: { karar: [] }, gec: [], goz: [0, .2, 14], tut: null, c: null, kap: null, okuma: null, emirli: false, emir: null, varis: 9 }; duzenle(k, 0); return k;
}
export const kaleciKopya = (k) => ({ ...k, yer: { ...k.yer }, ay: { sol: { ...k.ay.sol }, sag: { ...k.ay.sag } }, plan: k.plan && { ...k.plan, H: [...k.plan.H] }, gec: k.gec.slice(), goz: [...k.goz], ayrinti: { karar: [] } });
const icine = (k, p) => qv(qt(k.Y), [p[0] - k.yer.x, p[1], p[2] - k.yer.z]), disari = (k, p) => { const q = qv(k.Y, p); return [q[0] + k.yer.x, q[1], q[2] + k.yer.z]; };

 
const DONUS = 13;                                               
function pozHesapla(k, ek = 0, dt = ek) {
  let r; if (!k.plan) r = durusRig(ek ? { ...k, x: k.x + k.v * ek } : k); else { const p = k.plan, t = k.t + ek - p.t0; r = p.tur === 'dalis' ? dalisRig(k, p, t) : yakinRig(k, p, t); }
  if (k.plan && k.plan.s < 0) r = ayna(r);
  const Y = k.Y, D = (p) => disari(k, p), V = (v) => qv(Y, v), w = { kok: D(r.kok), kokQ: qx(Y, r.kokQ), egil: r.egil, bak: D(r.bak), basYat: r.basYat, el: {}, ayak: {}, on: k.c && dt > 0 ? k.c.dir : null, pay: DONUS * dt }; for (const y of ['sol', 'sag']) { const e = r.el[y], a = r.ayak[y]; w.el[y] = { p: D(e.p), kutup: V(e.kutup), yon: V(e.yon), ic: V(e.ic) }; w.ayak[y] = { p: a.p && D(a.p), T: a.T && D(a.T), q: qx(Y, a.q), kutup: V(a.kutup), parmak: a.parmak, bas: a.bas }; }
  let c = coz(w); const alt = k.plan ? enAlt(c) - .012 : 1; if (alt < 0) { w.kok[1] -= alt; for (const y of ['sol', 'sag']) if (!w.ayak[y].bas) w.ayak[y].p[1] -= alt * (1 - (r.inis || 0)); c = coz(w); }
  return c;
}
function duzenle(k, dt) { const c = pozHesapla(k, 0, dt); k.kap = kapsuller(c, k.kap, dt); k.c = c; return c; }
export const cizimPozu = (k, ek) => pozHesapla(k, ek);



function uzanma(k, X, y, kalan, ger) {
  if (k.emirli || kalan >= ger) return X; const son = kalan + .12 * T3((.45 - kalan) / .15); let a = .84, b = 4; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (gerekenSure(m, y) * k.oz.uzan <= son * k.oz.cabuk) a = m; else b = m; }   if (Math.abs(X) > 1.35) a = Math.max(a, 1.14); return Math.sign(X) * Math.min(Math.abs(X), a);
}
 
export function kaleciAdim(k, t, top) {
  k.sa += KH; k.t = t; const tp = icine(k, top.p);
  k.goz = karis(k.goz, k.tut ? [k.x * .4, 1.2, 9] : tp, k.tut ? .05 : .35);
  if (t == null) { k.ger += ((k.gerHedef || 0) - k.ger) * .10; if (k.okuma) sezgi(k); else { k.v *= .9; } yurut(k); return duzenle(k, KH); }
  const v = qv(qt(k.Y), top.v), w = qv(qt(k.Y), top.w); if (!k.plan) { if (gorur(k, top.p)) k.gec.push([tp, v, t, w]); else k.kapali = t; if (k.gec.length > 16) k.gec.shift(); }
  if (k.plan) { ayarla(k, tp, v, t, w); if (k.plan.tur === 'dalis' && !k.plan.B0 && t - k.plan.t0 >= k.plan.Ti) { const p = k.plan, r = dalisRig(k, p, p.Ti - 1e-4); p.B0 = { B: r.kokQ, kok: r.kok }; } return duzenle(k, KH); }
  k.ger += (1 - k.ger) * .14; k.zipla = t < .15 ? .035 * Math.sin(Math.PI * t / .15) : 0; const oz = k.oz;
  let h = null, g = null; for (const q of k.gec) if (q[2] <= t - oz.gecikme + 1e-6) g = q; if (t >= oz.tepki && g) { const s = gecis(g[0], { v: g[1], w: okunan(k, g) }, .36, 3); if (s) h = { x: s.x, y: s.y, T: g[2] + s.t, v: s.v }; } else if (k.okuma && !k.emirli) h = { x: k.okuma.x, y: k.okuma.y, T: k.okuma.T, sezgi: true, guven: k.okuma.guven ?? 1 };
  if (k.emirli) {   k.gozun = h; h = k.emir ? { x: k.emir.x, y: k.emir.y, T: k.varis, v: h ? h.v : 0 } : null; }
  if (h) { const X = h.x - k.x, kalan = h.T - t, ger = gerekenSure(X, h.y) / oz.cabuk; k.gordu = h; if (!k.emirli && !h.sezgi) cekil(k, h.y > 1.75 && kalan > Math.min(ger, ERKEN) + .15); if (Math.abs(h.x) < 4.3 && h.y < 3.4 && kalan <= (k.emirli ? ger : Math.min(ger, ERKEN)) + .012) { k.plan = planYap(k, uzanma(k, kis(h.x, -3.55, 3.55) - k.x, h.y, kalan, ger), h.y, kalan, h.v || 24); k.plan.sezgi = !!h.sezgi; k.plan.H = [k.plan.X + k.plan.x0, k.plan.y, k.plan.zH]; if (k.plan.tur === 'dalis') ayrilis(k, k.plan); k.ayrinti.karar.push({ t: +t.toFixed(3), tur: k.plan.tur, yan: k.plan.s, x: +h.x.toFixed(2), y: +h.y.toFixed(2), kalan: +kalan.toFixed(3), gereken: +ger.toFixed(3), sezgi: !!h.sezgi }); } else if (Math.abs(h.x) < 7) hedefle(k, h.x, h.sezgi ? 2 * h.guven : kalan > ERKEN && Math.abs(X) > 1.2 ? 2.4 : 2.0); } else { k.v *= .86; cekil(k, false); }
  yurut(k); return duzenle(k, KH);
}
 
function hedefle(k, x, hiz) { const d = kis(x, -KALE.yari + .5, KALE.yari - .5) - k.x, h = Math.sign(d) * Math.min(hiz, Math.abs(d) * 5); k.v += kis(h - k.v, -9 * KH, 9 * KH); }
 
const CIZGI = .14;
function cekil(k, is) {
  const uz = (k.yer.z - CIZGI) / Math.max(.3, Math.cos(k.yer.yaw)), v = is && uz > .01 ? Math.min(2.4, uz * 6) : 0; k.b += kis(v - k.b, -12 * KH, 8 * KH); if (k.b < 1e-4) { k.b = 0; return; }
  const d = k.b * KH; k.yer.x -= Math.sin(k.yer.yaw) * d; k.yer.z -= Math.cos(k.yer.yaw) * d; for (const y of ['sol', 'sag']) { const f = k.ay[y]; f.z += d; if (f.u != null) { f.z0 += d; f.z1 += d; } } for (const q of k.gec) q[0][2] += d;
}
function sezgi(k) { hedefle(k, k.okuma.x, .9); }
 
function yurut(k) {
  k.x += k.v * KH; const A = k.ay, hiz = Math.hypot(k.v, k.b), sure = kis(.20 - hiz * .045, .10, .20);
  for (const ad of ['sol', 'sag']) { const f = A[ad]; if (f.u == null) continue; f.u += KH / f.sure; f.x = L1(f.x0, f.x1, T3(f.u)); f.z = L1(f.z0, f.z1, T3(f.u)); f.y = f.yuk * Math.sin(Math.PI * kis(f.u, 0, 1)); if (f.u >= 1) { f.y = 0; f.u = null; } }
  for (const ad of k.v >= 0 ? ['sol', 'sag'] : ['sag', 'sol']) { const f = A[ad], o = A[ad === 'sol' ? 'sag' : 'sol'], s = ad === 'sol' ? 1 : -1; if (f.u != null || (o.u != null && o.u < .5)) continue; if (Math.abs(k.x + s * .29 + k.v * .06 - f.x) > .075 || f.z - .02 + k.b * .06 > .11) { f.u = 0; f.sure = sure; f.x0 = f.x; f.x1 = k.x + k.v * (sure + .07) + s * .29; f.z0 = f.z; f.z1 = .02 - k.b * (sure + .07); f.yuk = .035 + .012 * hiz; break; } }
}
 
function ayarla(k, tp, v, t, w) {
  const p = k.plan, kalan = p.t0 + p.Ti - t; if (p.tut != null || kalan < 0 || t < k.oz.tepki) return; k.gec.push([tp, v, t, w]); if (k.gec.length > 16) k.gec.shift(); let g = k.gec[0]; for (const q of k.gec) if (q[2] <= t - k.oz.gecikme + 1e-6) g = q; const s = gecis(g[0], { v: g[1], w: okunan(k, g) }, p.zH, 3); if (!s) return;
  const hx = kis(s.x * p.s, p.X + p.x0 - .45, p.X + p.x0 + .40), pay = p.sezgi ? .95 : .45, hy = kis(s.y, Math.max(R, p.y - pay), p.y + pay), dx = hx - p.H[0], dy = hy - p.H[1], d = Math.hypot(dx, dy), m = (p.sezgi ? 4.6 : 3.2) * KH; if (d < 1e-4) return; const f = Math.min(1, m / d); p.H[0] += dx * f; p.H[1] += dy * f;
}

 
export function kaleciTemas(k, top, g, v0) {
  if (k.tut) return 'tuttu'; const a = avucYeri(k.c, 'sol'), b = avucYeri(k.c, 'sag'), o = karis(a, b, .5), d = boy(cik(top.p, o)), ara = boy(cik(a, b)), p = k.plan, sinir = (p ? TUTMA[p.tur] : 22) * k.oz.tutma, el = g.tur === 'el' || g.tur === 'kol' || (g.tur === 'govde' && p && p.tur !== 'dalis');
  if (el && d < .21 && ara < .34 && boy(v0) < sinir) { k.tut = { t: k.t }; if (p) p.tut = k.t - p.t0; top.v = [0, 0, 0]; top.w = [0, 0, 0]; return 'tuttu'; }
   
  if (g.tur === 'el') {
    const y = g.ad.slice(0, 3), n0 = avucYonu(k.c, y), m = cik(top.p, avucYeri(k.c, y)), u = g.u, vr = cik(v0, u); if (nokta(vr, n0) < 0) {
      const ic = boy(cik(m, kat(n0, nokta(m, n0)))), w = 1 - T3((ic - .07) / .13), nk = bir(cik(top.p, enYakin(g, top.p))), n = bir(karis(nk, n0, w)), vn = nokta(vr, n); if (vn < 0) { const j = -1.32 * vn, vt = top3(vr, kat(n, j)), tg = cik(vt, kat(n, nokta(vt, n))); top.v = top3(cik(vt, kat(tg, .18)), kat(u, .55)); top.w = kat(top.w, .4); top.yerde = false; }
    }
  }
  return 'çeldi';
}
const enYakin = (g, p) => { const d = cik(g.b, g.a), L = nokta(d, d), u = L ? kis(nokta(cik(p, g.a), d) / L, 0, 1) : 0; return top3(g.a, kat(d, u)); };
 
export function tutulanTop(k, top) { const a = avucYeri(k.c, 'sol'), b = avucYeri(k.c, 'sag'), o = karis(a, b, .5), c = k.c, on = bir(qv(c.G[3], [0, 0, 1])), h = [o[0] + on[0] * .05, Math.max(R, o[1] + on[1] * .05), o[2] + on[2] * .05]; for (let i = 0; i < 3; i++) { top.v[i] = 0; top.w[i] = 0; top.p[i] += (h[i] - top.p[i]) * .3; } if (!top.gol) top.p[2] = Math.max(top.p[2], .004 - R);   }
