

import { coz, kapsuller, parmakYeri, bilekYeri, qx, qe, qv, top3, cik, kat, karis, bir, kis } from './iskelet.js?v=49434346209524';
export const KH = 1 / 120;
const G = 9.81, X = [1, 0, 0], Y = [0, 1, 0], T3 = (u) => { u = kis(u, 0, 1); return u * u * (3 - 2 * u); }, L1 = (a, b, t) => a + (b - a) * t;
const herm = (a, va, b, vb, T, t) => { const u = kis(t / T, 0, 1), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * T * va + (-2 * u3 + 3 * u2) * b + (u3 - u2) * T * vb; };

 
function fark(i, tur) {
  const r = (k) => { const s = Math.sin((i + 1) * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }, sv = tur === 'savunma', zip = sv ? L1(.06, .09, r(2)) : L1(.19, .29, r(2)), v = Math.sqrt(2 * G * zip), ti = .02 + L1(-.012, .028, r(3)), tk = ti + .125;
  return { tur, boy: L1(.968, 1.03, r(1)), v, ti, tk, tl: tk + 2 * v / G, ac: sv ? .225 : L1(.115, .160, r(4)), el: L1(-.025, .025, r(5)), egil: L1(-.03, .06, r(6)), faz: r(7) * 6.28, yan: L1(-.10, .10, r(8)), on: sv ? (r(9) > .5 ? 1 : -1) : 0 };
}
const YK = .900;                                                
function rig(t, f, o) {
  const sv = f.tur === 'savunma', ger = Math.max(o.ger || 0, t >= 0 ? T3((t + .03) / .10) : 0), w = t < 0 ? 1 : 1 - T3(t / .08), sal = Math.sin((o.sa || 0) * 1.1 + f.faz) * w, nef = Math.sin((o.sa || 0) * 1.8 + f.faz * 1.7) * w, yB = sv ? .848 : .874, y0 = L1(yB, sv ? .775 : .800, ger) - .003 * (1 + nef);
  let y = y0, dik = 0, u = -1, in_ = 0;
  if (t > f.ti) { if (t < f.tk) { y = herm(y0, 0, YK, f.v, f.tk - f.ti, t - f.ti); dik = .80 * T3((t - f.ti - .02) / (f.tk - f.ti - .02)); } else if (t < f.tl) { const q = t - f.tk; u = q / (f.tl - f.tk); y = YK + f.v * q - G * q * q / 2; } else { const q = t - f.tl; y = q < .13 ? herm(YK, -f.v, .775, 0, .13, q) : L1(.775, yB, T3((q - .13) / .5)); dik = .45 * (1 - T3(q / .10)); in_ = T3(q / .12) * (1 - T3((q - .15) / .5)); } }
  const hv = u < 0 ? 0 : Math.sin(Math.PI * u), kok = [sal * .016, y, -.015 - .03 * ger * (1 - hv)], one = (sv ? .20 : .10) + f.egil + .10 * ger * (1 - hv) + .16 * in_ - .06 * hv, kokQ = qx(qe(Y, f.yan * .4), qe(X, one * .45)), egil = [one * .75 + nef * .012, -sal * .02, f.yan * .3], el = {}, ayak = {};
  for (const s of [1, -1]) {
    const a = s > 0 ? 'sol' : 'sag', q0 = qe(Y, s * (sv ? .26 : .17)), z0 = sv ? s * f.on * .13 - .01 : -.012 + s * f.el * .8, T = parmakYeri([s * f.ac, .102, z0], q0, a), kutup = [s * .16, 0, 1];
    if (u < 0) ayak[a] = { T, q: qx(q0, qe(X, dik)), parmak: dik, bas: true, kutup };
    else { const r0 = cik(bilekYeri(T, qx(q0, qe(X, .80)), a), [0, YK, 0]), r1 = cik(bilekYeri(T, qx(q0, qe(X, .45)), a), [0, YK, 0]); ayak[a] = { p: top3([kok[0], y, 0], top3(karis(r0, r1, T3(u)), [0, -.016 * hv, -.02 * hv])), q: qx(q0, qe(X, L1(.80, .45, T3(u)) + .10 * hv)), parmak: L1(.80, .45, u) * (1 - Math.min(1, hv * 1.6)), kutup }; }
    if (sv) el[a] = { p: top3(kok, qv(kokQ, [s * (.36 + .10 * hv), .03 + .10 * hv + .05 * ger, .02 - .06 * ger])), kutup: [s * .45, -.10, -.88], yon: bir([s * .10, -.86, .42]), ic: bir([-s, -.05, .1]) };
    else el[a] = { p: top3(kok, qv(kokQ, [s * .030, (s > 0 ? -.045 : -.070) + f.el * .4 + .03 * hv, s > 0 ? .150 : .172])), kutup: bir([s * .80, -.15, -.60]), yon: bir([-s * .52, -.84, .10]), ic: [0, -.10, -1] };
  }
  return { kok, kokQ, egil, bak: o.bak || [0, .3, 9], basYat: 0, el, ayak };
}
 
export const kisiKur = (i, x, z, yon, tur = 'baraj') => ({ i, x, z, yon, tur, f: fark(i, tur), on: new Map() });
export const sahadanKisiye = (k, p) => { const c = Math.cos(k.yon), s = Math.sin(k.yon), x = p[0] - k.x, z = p[2] - k.z; return [c * x - s * z, p[1], s * x + c * z]; };
 
function sahaya(c, k) { const q = qe(Y, k.yon), b = k.f.boy; return { P: c.P.map((p) => { const v = qv(q, p); return [v[0] * b + k.x, v[1] * b, v[2] * b + k.z]; }), G: c.G.map((g) => qx(q, g)), boy: b }; }
export const kisiPoz = (k, t, o = {}) => sahaya(coz(rig(t, k.f, o)), k);
 
export function kisiGovde(k, t) {
  const n = Math.max(0, Math.round(t / KH)); if (!k.on.has(n)) { const al = (j) => kapsuller(kisiPoz(k, j * KH, { ger: 1 })), e = al(n - 1), L = al(n); for (let i = 0; i < L.length; i++) for (let j = 0; j < 3; j++) L[i].u[j] = ((L[i].a[j] - e[i].a[j]) + (L[i].b[j] - e[i].b[j])) / 2 / KH; k.on.set(n, L); } return k.on.get(n);
}
 
const YAKIN = 1.15;
export function yakinGovde(L, p, t) { let o = null; for (const k of L) { const dx = p[0] - k.x, dz = p[2] - k.z; if (dx * dx + dz * dz > YAKIN * YAKIN || p[1] > 2.75) continue; const g = kisiGovde(k, t); o = o || []; for (const q of g) o.push({ ...q, kim: k.tur }); } return o; }
