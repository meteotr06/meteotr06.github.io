

import { kosanKur, kosanPoz } from './kosu.js?v=95791071350724';
import { yerel, qv, top3, kis } from './iskelet.js?v=95791071350724';
import { kol } from './vuran.js?v=95791071350724';
import { KARSILA } from './hareket.js?v=95791071350724';
export const KOL8 = [6, 7, 8, 9, 14, 15, 16, 17];
const K0 = kosanKur(0, 0, 0, 0), bir = (v) => { const n = Math.hypot(...v) || 1; return v.map((q) => q / n); }, T3 = (u) => { u = kis(u, 0, 1); return u * u * (3 - 2 * u); };
const iki = (f) => (t) => (G, k) => ({ sol: f(1, 'sol', G, k, t), sag: f(-1, 'sag', G, k, t) }), el = (p, kutup, yon, ic) => ({ p, kutup: bir(kutup), yon: bir(yon), ic: bir(ic) });
 
const J = {
  belde: { sabit: 1, eller: iki((s, a, G, k) => el([s * .200, k[1] + .085, .035], [s * .90, -.05, -.42], [-s * .52, -.50, .69], [-s * .75, -.40, -.50])) },
  arkada: { sabit: 1, eller: iki((s, a, G, k) => el([s * .070, k[1] + .055, -.195], [s * .80, -.10, -.55], [-s * .78, -.60, -.10], [s * .10, .10, 1])) },
  dizde: { sabit: 1, egil: .74, comel: .075, eller: iki((s, a, G) => kol(a, [44, 13, 9], G)) },
  alkis: { eller: iki((s, a, G, k, t) => { const c = .5 + .5 * Math.cos(t * 14.5); return el(top3(G.p, qv(G.g, [s * (.042 + .105 * c), -.045 + .02 * c, .315])), [s * .62, -.78, -.05], [-s * (.10 + .20 * (1 - c)), .72, .62], [-s, .05, .05]); }) },
  isaret: { eller: (t) => (G) => { const u = .5 + .5 * Math.sin(t * 7.2 - 1.2); return { sol: kol('sol', [8, 12, 26], G), sag: kol('sag', [62 + 26 * u, 16 - 6 * u, 46 - 38 * u], G) }; } },
  cikin: { eller: (t) => (G) => { const u = .5 - .5 * Math.cos(t * 8.2); return { sol: kol('sol', [10, 14, 34], G), sag: kol('sag', [96 + 34 * u, 24 - 8 * u, 62 - 46 * u], G) }; } },
  yumruk: { eller: iki((s, a, G, k, t) => { const u = .5 - .5 * Math.cos(t * 13); return kol(a, [44 + 22 * u, 24, 104 - 26 * u], G); }) },
  acik: { eller: iki((s, a, G, k, t) => { const u = .5 + .5 * Math.sin(t * 5.5); return kol(a, [30 + 10 * u, 34 + 8 * u, 58 - 12 * u], G); }) },
   
  karsila: { sabit: 1, eller: iki((s, a, G) => kol(a, s > 0 ? [40, 20, 44] : [46, 8, 36], G)) },
  ovus: { sabit: 1, eller: iki((s, a, G, k) => el([s * .145, k[1] - .115, .115], [s * .55, .10, -.85], [-s * .10, -.98, .15], [-s * .95, 0, -.30])) }
};
const HAZIR = {};
 
export function jest(ad, t = 0) { const j = J[ad]; if (j.sabit && HAZIR[ad]) return HAZIR[ad]; const r = { q: yerel(kosanPoz(K0, { eller: j.sabit ? j.eller(0) : j.eller(t) })), egil: j.egil || 0, comel: j.comel || 0 }; if (j.sabit) HAZIR[ad] = r; return r; }
{ const k = jest('karsila'); KARSILA.L = KOL8; KARSILA.q = k.q; }
export const JESTLER = Object.keys(J);
 
export const jestPay = (t, sure, gir = .30, cik = .40) => T3(t / gir) * (1 - T3((t - sure) / cik));
export { K0 as DURAN };
