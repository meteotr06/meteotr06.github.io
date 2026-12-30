

import { coz, enAlt, qx, qe, qv, qt, qara, top3, cik, bir, karis, kis, DUR, UST } from './iskelet.js?v=163160239982226';
const T3 = (u) => { u = kis(u, 0, 1); return u * u * (3 - 2 * u); }, X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], KEMIK = DUR.map((d, i) => (UST[i] < 0 ? [0, 0, 0] : cik(d, DUR[UST[i]])));
 
const KAY = { kok: [0, .20, 0], kokQ: qx(qe(Z, -.42), qe(X, -.78)), egil: [.42, 0, .10], el: { sol: { p: [.52, .05, -.42], kutup: [.8, .3, -.9], yon: [.72, -.15, -.6], ic: [0, -1, 0] }, sag: { p: [-.62, .92, .10], kutup: [-.6, -.7, -.5], yon: [-.62, .70, .2], ic: [.2, -.2, 1] } },
  ayak: { sag: { p: [-.13, .15, .82], q: qx(qe(Y, -.25), qe(X, -.95)), kutup: [-.25, 1, .15], parmak: 0 }, sol: { p: [.16, .12, .20], q: qx(qe(Z, -1.05), qx(qe(Y, -.75), qe(X, .75))), kutup: [1, .12, .75], parmak: 0 } } };
const OTUR = { kok: [0, .13, -.04], kokQ: qx(qe(Z, -.05), qe(X, -.34)), egil: [.62, 0, 0], el: { sol: { p: [.36, .06, -.34], kutup: [.7, .3, -1], yon: [.55, -.25, -.8], ic: [0, -1, 0] }, sag: { p: [-.38, .06, -.30], kutup: [-.7, .3, -1], yon: [-.60, -.25, -.75], ic: [0, -1, 0] } },
  ayak: { sag: { p: [-.17, .11, .66], q: qx(qe(Y, -.25), qe(X, -.35)), kutup: [-.25, 1, .15], parmak: 0 }, sol: { p: [.17, .105, .40], q: qe(Y, .22), kutup: [.35, 1, .25], parmak: 0 } } };
const m3 = (v) => [-v[0], v[1], v[2]], mq = (q) => [q[0], -q[1], -q[2], q[3]], mE = (e) => ({ p: m3(e.p), kutup: m3(e.kutup), yon: m3(e.yon), ic: m3(e.ic) }), mA = (a) => ({ ...a, p: m3(a.p), q: mq(a.q), kutup: m3(a.kutup) });
const ayna = (r) => ({ kok: m3(r.kok), kokQ: mq(r.kokQ), egil: [r.egil[0], -r.egil[1], -r.egil[2]], el: { sol: mE(r.el.sag), sag: mE(r.el.sol) }, ayak: { sol: mA(r.ayak.sag), sag: mA(r.ayak.sol) } });
const ara = (a, b, u) => { const K = (p, q) => karis(p, q, u), o = { kok: K(a.kok, b.kok), kokQ: qara(a.kokQ, b.kokQ, u), egil: K(a.egil, b.egil), el: {}, ayak: {} }; for (const y of ['sol', 'sag']) { const e = a.el[y], f = b.el[y], c = a.ayak[y], d = b.ayak[y]; o.el[y] = { p: K(e.p, f.p), kutup: bir(K(e.kutup, f.kutup)), yon: bir(K(e.yon, f.yon)), ic: bir(K(e.ic, f.ic)) }; o.ayak[y] = { p: K(c.p, d.p), q: qara(c.q, d.q, u), kutup: bir(K(c.kutup, d.kutup)), parmak: 0 }; } return o; };
 
export function pozKaris(a, b, w) {
  const G = a.G.map((q, i) => qara(q, b.G[i], w)), P = [karis(a.P[0], b.P[0], w)]; const diz = () => { for (let i = 1; i < 22; i++) P[i] = top3(P[UST[i]], qv(G[UST[i]], KEMIK[i])); }; diz(); let al = enAlt({ P, G }); for (const i of [9, 17, 13, 21]) al = Math.min(al, P[i][1] - (i > 17 || i === 13 ? .002 : .03)); if (al < 0) { P[0] = [P[0][0], P[0][1] - al, P[0][2]]; diz(); } return { G, P };
}
export function kaymaKur({ iz, bas, yon, taraf = 1, goz, otur = 1e9, inis = .24 }) {
  const S = taraf > 0 ? KAY : ayna(KAY), O = taraf > 0 ? OTUR : ayna(OTUR), Q = qe(Y, yon), dunya = (r, p, bak) => { const D = (v) => { const q = qv(Q, v); return [q[0] + p[0], q[1], q[2] + p[1]]; }, V = (v) => qv(Q, v), w = { kok: D(r.kok), kokQ: qx(Q, r.kokQ), egil: r.egil, bak, el: {}, ayak: {} }; for (const y of ['sol', 'sag']) { const e = r.el[y], a = r.ayak[y]; w.el[y] = { p: D(e.p), kutup: V(e.kutup), yon: V(e.yon), ic: V(e.ic) }; w.ayak[y] = { p: D(a.p), q: qx(Q, a.q), kutup: V(a.kutup), parmak: 0, bas: false }; } let c = coz(w); const al = enAlt(c); if (Math.abs(al) > .004) { w.kok = [w.kok[0], w.kok[1] - al + .002, w.kok[2]]; c = coz(w); } return c; };
  return { bas, al(t, once = null) {
    if (t < bas) return null; const p = iz(t), u = t - bas, tit = .018 * Math.sin(u * 23) * Math.exp(-Math.max(0, u - .15) * 4), r = ara(S, O, T3((t - otur) / .75)), b = goz(t); r.kok = [r.kok[0], r.kok[1] + tit, r.kok[2]]; r.el[taraf > 0 ? 'sag' : 'sol'].p[1] -= .30 * T3((u - .30) / .5) * (1 - T3((t - otur) / .75)); const c = dunya(r, p, t > otur + .4 ? karis(b, top3([p[0], .1, p[1]], qv(Q, [0, 0, 1.6])), T3((t - otur - .4) / .7)) : b); return once && u < inis ? pozKaris(once, c, T3(u / inis)) : { G: c.G, P: c.P };
  } };
}
