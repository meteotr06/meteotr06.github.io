

import { yakinGovde } from './duvar.js?v=95791071350724';
import { hedefeVur, kalkis, falsoHizi, gecis, KALE, R, DT, adim, yeniTop, vur } from './fizik.js?v=95791071350724';

const kis = (x, a, b) => (x < a ? a : x > b ? b : x), ara = (a, b, t) => a + (b - a) * t;
const yum = (t) => { t = kis(t, 0, 1); return t * t * (3 - 2 * t); };

export function isin(kam, x, y) {
  const a = (x - kam.W / 2) / kam.f, b = (kam.H / 2 - y) / kam.f, d = [0, 1, 2].map((i) => kam.ileri[i] + a * kam.sag[i] + b * kam.yukari[i]), n = Math.hypot(...d);
  return { o: kam.p, d: d.map((q) => q / n) };
}
export function ekran(kam, P) {
  const r = [P[0] - kam.p[0], P[1] - kam.p[1], P[2] - kam.p[2]], n = (u) => r[0] * u[0] + r[1] * u[1] + r[2] * u[2], z = n(kam.ileri);
  return { x: kam.W / 2 + kam.f * n(kam.sag) / z, y: kam.H / 2 - kam.f * n(kam.yukari) / z, z };
}
 
export function duzlemde(kam, x, y, z = 0) { const r = isin(kam, x, y); if (r.d[2] > -1e-4) return null; const t = (z - r.o[2]) / r.d[2]; return { x: r.o[0] + r.d[0] * t, y: r.o[1] + r.d[1] * t }; }

 
export function zar(tohum) { let a = tohum >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const canEgrisi = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

 
export const FUTBOLCU = { sut: 29, sapma: 0.7, falso: 9.5 };
const ASIRTMA = [0, -2.5, -5];                                 
export const YAVAS = 15, HIZ_ALT = 1.0, HIZ_UST = 7.4;          

 
export function oku(noktalar, kam, topP) {
  const n = noktalar.length; if (n < 2) return { hata: 'kısa' };
  let i0 = 0; while (i0 < n - 1 && Math.hypot(noktalar[i0 + 1].x - noktalar[0].x, noktalar[i0 + 1].y - noktalar[0].y) < 5) i0++;
  const E = noktalar[n - 1]; let i1 = n - 1; while (i1 > i0 + 1 && Math.hypot(noktalar[i1 - 1].x - E.x, noktalar[i1 - 1].y - E.y) < 3) i1--;
  const P = noktalar.slice(i0, i1 + 1); if (P.length < 2) return { hata: 'kısa' };
  const S = P[0], L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y));
  const boy = L[L.length - 1], kx = E.x - S.x, ky = E.y - S.y, kiris = Math.hypot(kx, ky); if (kiris < kam.H * 0.045) return { hata: 'kısa' };
  const b = ekran(kam, topP), m = ekran(kam, [0, KALE.ust / 2, 0]), D0 = Math.hypot(m.x - b.x, m.y - b.y);
  if (kiris < D0 * 0.45 && ky < 0) return { hata: 'uzat' };
   
  const sure = Math.max(0.03, (P[P.length - 1].t - S.t) / 1000); let j = P.length - 1; while (j > 0 && L[j] > boy * 0.5) j--;
  const son = Math.max(0.02, (P[P.length - 1].t - P[j].t) / 1000), hizlik = Math.max(boy / sure, (boy - L[j]) / son * 0.9) / D0, guc = Math.pow(kis((hizlik - HIZ_ALT) / (HIZ_UST - HIZ_ALT), 0, 1), 0.8);
   
  let alan = 0; for (let i = 1; i < P.length; i++) { const x0 = P[i - 1].x - S.x, y0 = P[i - 1].y - S.y, x1 = P[i].x - S.x, y1 = P[i].y - S.y; alan += (x0 * y1 - x1 * y0) / 2; }
  const egri = 1.5 * alan / (kiris * kiris), f = Math.sign(egri) * kis((Math.abs(egri) - 0.028) / (0.17 - 0.028), 0, 1);
   
  const u = duzlemde(kam, E.x, E.y); let hedef, kisa = 0;
  if (u && u.y >= 0) hedef = { x: u.x, y: u.y > KALE.ust ? Math.min(7, KALE.ust + (u.y - KALE.ust) * 0.6) : u.y };
  else {
     
    let q = P.length - 1; while (q > 0 && boy - L[q] < boy * 0.3) q--;
    const tx = E.x - P[q].x, ty = E.y - P[q].y, tn = Math.hypot(tx, ty) || 1; let dx = kx / kiris + tx / tn, dy = ky / kiris + ty / tn; const dn = Math.hypot(dx, dy) || 1; dx /= dn; dy /= dn;
    const a = ekran(kam, [-20, 0, 0]), c = ekran(kam, [20, 0, 0]), cx = c.x - a.x, cy = c.y - a.y, payda = dx * cy - dy * cx; if (Math.abs(payda) < 1e-6) return { hata: 'yön' };
    const s = ((a.x - E.x) * cy - (a.y - E.y) * cx) / payda; if (s < 0 || dy > -0.15) return { hata: 'yön' };
    const g = duzlemde(kam, E.x + dx * s, E.y + dy * s); if (!g) return { hata: 'yön' };
    kisa = s / D0; hedef = { x: kis(g.x, -30, 30), y: ara(0.12, 0.3 + 0.7 * guc, yum(kisa / 0.3)) };
  }
  return { hedef, guc, falso: f, egri, hizlik, kisa, sure, boy, D0 };
}



export function onceden(noktalar, kam, topP) {
  const n = noktalar.length; if (n < 2) return null; const S = noktalar[0], E = noktalar[n - 1], dx = E.x - S.x, dy = E.y - S.y, b = ekran(kam, topP), m = ekran(kam, [0, KALE.ust / 2, 0]), D0 = Math.hypot(m.x - b.x, m.y - b.y); if (Math.hypot(dx, dy) < D0 * 0.30 || dy > -Math.abs(dx) * 0.2) return null;
  const a = ekran(kam, [-20, 1, 0]), c = ekran(kam, [20, 1, 0]), cx = c.x - a.x, cy = c.y - a.y, payda = dx * cy - dy * cx; if (Math.abs(payda) < 1e-6) return null; const s = ((a.x - b.x) * cy - (a.y - b.y) * cx) / payda; if (s <= 0) return null; const g = duzlemde(kam, b.x + dx * s, b.y + dy * s); return g && { x: kis(g.x, -4.2, 4.2) };
}

 
export function tohumla(o, topP) { let h = 2166136261; for (const v of [o.hedef.x, o.hedef.y, o.guc, o.falso, topP[0], topP[2]]) { h ^= Math.round(v * 1000) | 0; h = Math.imul(h, 16777619); h ^= h >>> 13; } return h >>> 0; }

 
function enAzHiz(topP, hedef, hiz, ust, yan, geri) {
  const yon = Math.atan2(hedef.x - topP[0], topP[2]), var_ = (h) => { const g = gecis(topP, kalkis(h, yon, 0.68, yan, geri), 0, 3.5); return !!g && g.y > hedef.y + 0.45; }; if (var_(hiz)) return hiz;
  let a = hiz, b = ust; if (!var_(b)) return hiz; for (let i = 0; i < 9; i++) { const m = (a + b) / 2; if (var_(m)) b = m; else a = m; } return b;
}

 
function barajaCarpar(topP, k, kisiler, pay) {
  const t = yeniTop(topP[0], topP[2]), bos = {}; vur(t, k); let en = 1e9; for (const q of kisiler) en = Math.min(en, q.z); en -= 0.6; for (let i = 0; t.p[2] > en && i < 480; i++) { adim(t, bos, null, DT * 2); if (Math.abs(t.v[0]) + Math.abs(t.v[2]) < 1) return false; for (const g of yakinGovde(kisiler, t.p, t.t) || []) { const d = [g.b[0] - g.a[0], g.b[1] - g.a[1], g.b[2] - g.a[2]], L = d[0] * d[0] + d[1] * d[1] + d[2] * d[2], u = L ? kis(((t.p[0] - g.a[0]) * d[0] + (t.p[1] - g.a[1]) * d[1] + (t.p[2] - g.a[2]) * d[2]) / L, 0, 1) : 0; if (Math.hypot(t.p[0] - g.a[0] - d[0] * u, t.p[1] - g.a[1] - d[1] * u, t.p[2] - g.a[2] - d[2] * u) < g.r + R + pay) return true; } } return false;
}
 
export function vurusYap(okunan, topP, futbolcu = FUTBOLCU, tohum = tohumla(okunan, topP), baski = 0, baraj = null) {
  const { hedef, guc, falso } = okunan, yan = falso * futbolcu.falso; let geri = 1.9 * (1 - Math.abs(falso)), hiz = ara(YAVAS, futbolcu.sut, guc) * falsoHizi(yan); if (hiz < 22) hiz = enAzHiz(topP, hedef, hiz, 24, yan, geri);
   
  let c = hedefeVur(topP, hedef, hiz, yan, geri); for (let i = 0; i < 10 && c.fark > 0.05 && hiz < futbolcu.sut * 0.95; i++) { hiz *= 1.04; c = hedefeVur(topP, hedef, hiz, yan, geri); }
  

  const yolda = (q, h, g, pay) => barajaCarpar(topP, kalkis(h, q.yon, q.dik, yan, g), baraj, pay);
  if (baraj && baraj.length && yolda(c, hiz, geri, 0.06)) asir: for (let h = hiz; h > 16.5; h *= 0.96) for (const g of ASIRTMA) { const q = hedefeVur(topP, hedef, h, yan, g); if (q.fark < 0.08 && !yolda(q, h, g, 0.10)) { c = q; hiz = h; geri = g; break asir; } }
  const r = zar(tohum), s = futbolcu.sapma * (1 + 0.7 * guc * guc * guc + 0.6 * baski) * Math.PI / 180, dy = canEgrisi(r) * s, dd = canEgrisi(r) * s * 0.7;
  return { ...c, k: kalkis(hiz, c.yon + dy, kis(c.dik + dd, 0, 0.9), yan, geri), hedef, guc, falso, sapmaYon: dy, sapmaDik: dd, koni: s, kmsa: hiz * 3.6 };
}
