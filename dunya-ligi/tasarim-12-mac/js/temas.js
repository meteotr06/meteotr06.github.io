

import { DUR, UST, BACAK, qx, qt, qe, qv, top3, cik, kat, nokta, boy, bir, capraz, karis, ikiKemik, dizYon } from './iskelet.js?v=233207707890016';
import { boyVer } from './oyuncu-cesit.js?v=233207707890016';
export const TEMAS = { rGovde: .16, rKol: .05, elUc: .07, egim: [4, 7], sarsinti: [2, 4], sarsintiSure: .35, rampa: .4, erken: .25, gec: .15, kayEn: .06, girme: .008, uzak: 1.15, omuz: .48, tur: 7, kolPay: .8, adim: .3, donHiz: 12, kayHiz: .009, son: .07, surUst: [.50, -.84, -.12], surOn: [.42, .05, .90], rakUst: [.05, -.97, -.22], rakOn: [-.3, -.3, .9] };
const RAD = Math.PI / 180, kis = (x, a, b) => (x < a ? a : x > b ? b : x), yum = (x) => { x = kis(x, 0, 1); return x * x * (3 - 2 * x); };
const KEM = DUR.map((d, i) => (UST[i] < 0 ? [0, 0, 0] : cik(d, DUR[UST[i]]))), USTG = [1, 2, 3, 4, 5, 6, 7, 8, 9, 14, 15, 16, 17], ALT = UST.map((_, i) => USTG.filter((j) => { for (let k = j; k >= 0; k = UST[k]) if (k === i) return true; return false; }));
const KOL = { sol: [7, 8, 9], sag: [15, 16, 17] }, UZV = { sol: [10, 11, 12, 13], sag: [18, 19, 20, 21] };
const kopya = (c) => ({ ...c, G: c.G.slice(), P: c.P.slice() });
const yerelQ = (c, j) => qx(qt(c.G[UST[j]]), c.G[j]);
 
function sinirla(a, b, en) { let d = qx(qt(a), b); if (d[3] < 0) d = [-d[0], -d[1], -d[2], -d[3]]; const k = 2 * Math.acos(Math.min(1, d[3])); if (k <= en) return b; const s = Math.hypot(d[0], d[1], d[2]) || 1; return qx(a, qe([d[0] / s, d[1] / s, d[2] / s], en)); }
 
function cevirKemik(c, i, r) { for (const j of ALT[i]) { c.G[j] = qx(r, c.G[j]); if (j !== i) c.P[j] = top3(c.P[UST[j]], qv(c.G[UST[j]], KEM[j])); } }
 
function doneYon(a, b, pay) { const x = capraz(a, b), s = boy(x), k = Math.atan2(s, nokta(a, b)); return s < 1e-6 ? [0, 0, 0, 1] : qe(kat(x, 1 / s), k * pay); }
 
function kaydir(c, dx, dz) {
  if (Math.hypot(dx, dz) < 1e-5) return; const bilek = { sol: c.P[12], sag: c.P[20] }; c.P = c.P.map((p) => [p[0] + dx, p[1], p[2] + dz]);
  for (const y of ['sol', 'sag']) { const [i, j, k, l] = UZV[y], kal = c.P[i], h = bilek[y], yn = bir(cik(h, kal)), dn = cik(c.P[j], kal), diz = bir(dizYon(cik(dn, kat(yn, nokta(dn, yn))), yn, qv(c.G[i], [0, 0, 1]))), uc = qx(qt(c.G[k]), c.G[l]), G2 = c.G[k], r = ikiKemik(BACAK[y], kal, h, diz, .05, .001);
    c.G[i] = r.G1; c.G[j] = r.G2; c.P[j] = top3(kal, qv(r.G1, KEM[j])); c.P[k] = top3(c.P[j], qv(r.G2, KEM[k])); c.G[k] = G2; c.G[l] = qx(G2, uc); c.P[l] = top3(c.P[k], qv(G2, KEM[l])); }
}
 
export function kapsul(c, u = 1) {
  const g = boyVer(c, u), P = g.P, L = [{ ad: 'govde', a: P[1], b: P[4], r: TEMAS.rGovde * u }];
  for (const y of ['sol', 'sag']) { const [i, j, k] = KOL[y], el = top3(P[k], qv(g.G[k], kat(bir(cik(DUR[k], DUR[j])), TEMAS.elUc * u))); L.push({ ad: y + 'Ust', yan: y, kemik: i, a: P[i], b: P[j], r: TEMAS.rKol * u }, { ad: y + 'On', yan: y, kemik: j, a: P[j], b: el, r: TEMAS.rKol * u }); }
  return L;
}
 
export function yakin(p1, q1, p2, q2) {
  const d1 = cik(q1, p1), d2 = cik(q2, p2), r = cik(p1, p2), a = nokta(d1, d1) || 1e-9, e = nokta(d2, d2) || 1e-9, f = nokta(d2, r), c = nokta(d1, r), b = nokta(d1, d2), den = a * e - b * b;
  let s = den > 1e-9 ? kis((b * f - c * e) / den, 0, 1) : 0, t = (b * s + f) / e; if (t < 0) { t = 0; s = kis(-c / a, 0, 1); } else if (t > 1) { t = 1; s = kis((b - c) / a, 0, 1); }
  const x = top3(p1, kat(d1, s)), y = top3(p2, kat(d2, t)); return { x, y, u: boy(cik(x, y)) };
}
 
export function girme(cA, uA, cB, uB) { const A = kapsul(cA, uA), B = kapsul(cB, uB), L = []; for (const a of A) for (const b of B) { const q = yakin(a.a, a.b, b.a, b.b); L.push({ a, b, d: a.r + b.r - q.u, x: q.x, y: q.y }); } return L; }

export function temasKur(A, { guc = () => null } = {}) {
  const liste = (globalThis.TEMAS_KAPALI ? [] : A.J?.temas || []);
  const agir = (q, t) => yum((t - (q.bas - TEMAS.erken)) / TEMAS.rampa) * (1 - yum((t - (q.bitis - TEMAS.gec)) / TEMAS.rampa));
  const DURUM = [];
  const etkin = (t) => liste.map((q) => ({ sur: q.sur, rakip: q.rakip, q, w: agir(q, t) })).filter((e) => e.w > 1e-4);
  function cift(t, e, a, b, st) {
    const asil = [a.c, b.c], cA = kopya(a.c), cB = kopya(b.c), u = [a.u || 1, b.u || 1], ara = Math.hypot(cB.P[0][0] - cA.P[0][0], cB.P[0][2] - cA.P[0][2]), w = e.w * yum((TEMAS.uzak - ara) / .3); const kor = yum((t - (e.q.bas - .7)) / .3) * (1 - yum((t - (e.q.bitis + .45)) / .3)); if (w < 1e-4 && !st.d && kor < 1e-4) return;
    const g = [guc(e.sur) ?? 70, guc(e.rakip) ?? 70], C = [cA, cB], N = [], F = [], S = [];
    for (let i = 0; i < 2; i++) { const c = C[i], o = C[1 - i], n = bir([o.P[0][0] - c.P[0][0], 0, o.P[0][2] - c.P[0][2]]), f = bir([qv(c.G[0], [0, 0, 1])[0], 0, qv(c.G[0], [0, 0, 1])[2]]); N[i] = n; F[i] = f; S[i] = nokta(qv(c.G[0], [1, 0, 0]), n); }
     
    const sarsT = t - (e.q.bas + .08), env = sarsT > 0 && sarsT < TEMAS.sarsintiSure ? yum(sarsT / .09) * (1 - yum((sarsT - .09) / (TEMAS.sarsintiSure - .09))) : 0;
    for (let i = 0; i < 2; i++) { const c = C[i], pay = g[1 - i] / (g[0] + g[1]), egim = kis(5.5 * 2 * pay, TEMAS.egim[0], TEMAS.egim[1]), sars = kis(3 * 2 * pay, TEMAS.sarsinti[0], TEMAS.sarsinti[1]), eks = bir(capraz([0, 1, 0], N[i])), th = (egim * w - sars * env * Math.min(1, w * 2)) * RAD;
      cevirKemik(c, 1, qe(eks, th)); cevirKemik(c, 4, qe(eks, -th * .6)); }
     
    for (let i = 0; i < 2; i++) for (const [s, yon_] of [['sol', 1], ['sag', -1]]) { const pw = w * yum((S[i] * yon_ + .1) / .45); if (pw < 1e-4) continue;  
      const c = C[i], [j, k, l] = KOL[s], n = N[i], f = F[i], hedef = (yn) => bir(top3(top3(kat(n, yn[0]), [0, yn[1], 0]), kat(f, yn[2]))), ust = hedef(i === 0 ? TEMAS.surUst : TEMAS.rakUst), on = hedef(i === 0 ? TEMAS.surOn : TEMAS.rakOn);
      cevirKemik(c, j, doneYon(bir(cik(c.P[k], c.P[j])), ust, TEMAS.kolPay * pw)); cevirKemik(c, k, doneYon(bir(cik(c.P[l], c.P[k])), on, (TEMAS.kolPay - .05) * pw)); }
    

    const kay = [0, 0], oyna = (i, m) => { const y = kis(kay[i] + m, -TEMAS.kayEn, TEMAS.kayEn), d = y - kay[i]; kay[i] = y; kaydir(C[i], N[i][0] * d / u[i], N[i][2] * d / u[i]); };  
    { const g3 = boyVer(cA, u[0]).P[3], h3 = boyVer(cB, u[1]).P[3], h = Math.hypot(g3[0] - h3[0], g3[2] - h3[2]), m = kis(h - TEMAS.omuz, -.2, .2) / 2 * w; oyna(0, m); oyna(1, m); }
    const it_ = (C, adim) => {
      const T = [new Map(), new Map()]; for (const p of girme(cA, u[0], cB, u[1])) { const d = p.d - TEMAS.girme; if (d <= 0) continue; for (const [i, sg, x] of [[0, p.a, p.x], [1, p.b, p.y]]) if (sg.yan) { const o = T[i].get(sg.kemik); if (!o || d > o.d) T[i].set(sg.kemik, { d, x }); } }
      for (let i = 0; i < 2; i++) for (const k of [...T[i].keys()].sort((x, y) => y - x)  ) { const { d, x } = T[i].get(k), o = boyVer(C[i], u[i]).P[k], r = cik(x, o), it = bir(top3(top3(kat(N[i], -1), kat(F[i], i ? -.25 : .25)), [0, i ? -.3 : .3, 0])), eks = capraz(r, it), s = boy(eks); if (s < 1e-6) continue; cevirKemik(C[i], k, qe(kat(eks, 1 / s), Math.min(adim, d * s / Math.max(.02, nokta(r, r))))); }
    };
    for (let tur = 0; tur < TEMAS.tur; tur++) it_(C, TEMAS.adim);
    { let en = 0; for (const p of girme(cA, u[0], cB, u[1])) en = Math.max(en, p.d - TEMAS.girme); if (en > 0) { oyna(0, -en * .6); oyna(1, -en * .6); } }
     
    const dt = st.t == null || t - st.t < -1e-6 || t - st.t > .1 ? null : (t - st.t) * 60, SON = [a, b];
    const yeni = [0, 1].map((i) => { const o = asil[i], c = C[i], d = [], v = [c.P[0][0] - o.P[0][0], c.P[0][2] - o.P[0][2]]; for (const j of USTG) d[j] = qx(qt(yerelQ(o, j)), yerelQ(c, j));
      if (dt != null && st.d) { const e = st.d[i]; for (const j of USTG) d[j] = sinirla(e.d[j], d[j], TEMAS.donHiz * RAD * dt); const x = v[0] - e.v[0], z = v[1] - e.v[1], m = Math.hypot(x, z), en = TEMAS.kayHiz * dt; if (m > en) { v[0] = e.v[0] + x / m * en; v[1] = e.v[1] + z / m * en; } }
      else if (dt == null) {   }
      const s = kopya(o); for (const j of USTG) { const P = UST[j]; s.P[j] = top3(s.P[P], qv(s.G[P], KEM[j])); s.G[j] = qx(s.G[P], qx(yerelQ(o, j), d[j])); } kaydir(s, v[0], v[1]); SON[i].c = s; return { d, v }; });
     
    if (kor > 0) { const S2 = [a.c, b.c]; it_(S2, TEMAS.son * kor); it_(S2, TEMAS.son * kor);   }
    st.t = t; st.d = w < 1e-4 && yeni.every((q) => Math.hypot(...q.v) < 1e-4 && USTG.every((j) => Math.abs(q.d[j][3]) > .99999)) ? null : yeni;
  }
  return { liste, etkin, uygula(t, K) { for (const [k, q] of liste.entries()) { const st = (DURUM[k] ||= { t: null, d: null }), w = agir(q, t); if (w <= 1e-4 && !st.d && !(t > q.bas - .7 && t < q.bitis + .75)) continue; const a = K(q.sur), b = K(q.rakip); if (a?.c && b?.c) cift(t, { sur: q.sur, rakip: q.rakip, q, w }, a, b, st); } } };
}
