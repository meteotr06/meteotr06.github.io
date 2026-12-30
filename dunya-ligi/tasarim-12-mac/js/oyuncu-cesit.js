 
const T3 = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, ara = (a, b, t) => a + (b - a) * t;
export const tohum = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; return () => { h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489917) >>> 0; h = (h ^ (h >>> 16)) >>> 0; return h / 4294967296; }; };

 
export const KITLER = {
  ev: { ad: 'Kızılören', govde: '#b3101f', desen: 5, desenN: 5, desenR: '#8f0b18', kol: '#b3101f', yaka: '#f2f1ec', manset: '#14213f', yan: '#14213f', serit: '#f2f1ec', sort: '#14213f', sortYan: '#b3101f', corap: '#b3101f', corapB: '#f2f1ec', yazi: '#f7f6f2', kontur: '#14213f', eldiven: '#ffffff' },
  dep: { ad: 'Gölbaşı', govde: '#eceff0', desen: 4, desenN: 5, desenR: '#1c86b8', kol: '#eceff0', yaka: '#1c86b8', manset: '#1c86b8', yan: '#eceff0', serit: '#1c86b8', sort: '#eceff0', sortYan: '#1c86b8', corap: '#eceff0', corapB: '#1c86b8', yazi: '#0d2540', kontur: '#ffffff', eldiven: '#ffffff' },
  evKaleci: { ad: 'kaleci', govde: '#0fa3a0', desen: 6, desenN: 5, desenR: '#0a5f6b', kol: '#0a5f6b', yaka: '#0b2a33', manset: '#0b2a33', yan: '#0b2a33', serit: '#0b2a33', sort: '#0b2a33', sortYan: '#0fa3a0', corap: '#0fa3a0', corapB: '#0b2a33', yazi: '#f7f6f2', kontur: '#0b2a33', eldiven: '#f4f5f3', eldivenB: '#0fa3a0' },
  depKaleci: { ad: 'kaleci', govde: '#e6d21c', desen: 6, desenN: 5, desenR: '#c79f12', kol: '#e6d21c', yaka: '#17191c', manset: '#17191c', yan: '#17191c', serit: '#17191c', sort: '#17191c', sortYan: '#e6d21c', corap: '#e6d21c', corapB: '#17191c', yazi: '#17191c', kontur: '#f5e87a', eldiven: '#f2f3ee', eldivenB: '#e2551f' },
  hakem: { ad: 'hakem', govde: '#17181b', desen: 0, desenN: 5, desenR: '#17181b', kol: '#17181b', yaka: '#d8dde0', manset: '#d8dde0', yan: '#2b2d31', serit: '#d8dde0', sort: '#121316', sortYan: '#2b2d31', corap: '#17181b', corapB: '#d8dde0', yazi: '#17181b', kontur: '#17181b', eldiven: '#ffffff' }
};

 
const YUZ = { en: [-.080, .085], uz: [-.006, .011], cene: [-.09, .15], burun: [-.0045, .0075], burunEn: [-.16, .28], alin: [-.005, .008], kas: [-.0036, .0046], kasEg: [-.0024, .0022], gozAra: [-.0021, .0024], agizEn: [-.12, .10], agizY: [-.0026, .0026], elmacik: [-.0035, .0045], ceneUc: [-.0045, .0065] }, BEDEN = { gogus: [-.085, .10], kalin: [-.09, .12], kol: [-.14, .13], bacak: [-.10, .13], bol: [.03, .10] };
const TENLER = [[.25, .17, .13], [.40, .295, .235], [.62, .48, .39], [.80, .70, .61], [.93, .88, .83], [1.04, 1.03, 1.02]];    
export const tenRengi = (t) => { const x = Math.min(.9999, Math.max(0, t)) * (TENLER.length - 1), i = Math.floor(x), a = TENLER[i], b = TENLER[i + 1]; return a.map((v, k) => ara(v, b[k], x - i)); };
const SACLAR = { siyah: [.34, .30, .28], koyu: [.62, .56, .52], kahve: [.80, .77, .76], kumral: [1.22, 1.22, 1.16], sari: [2.5, 2.0, 1.28], kir: [1.15, 1.2, 1.28] };
const KAFA_NO = { '02': 0, '05': 1, '08': 2, 10: 3, 12: 4, 13: 5 }, KRAMPON = ['#f2f4f5', '#111316', '#e8451d', '#cfe22b', '#19a5c9', '#d9267a', '#f2f4f5', '#1a1c20', '#f0b41c', '#e9ecee', '#3d6df0'];
 
const KARISIM = [[.88, '08', 'koyu'], [.72, '02', 'siyah'], [.20, '12', 'siyah'], [.95, '13', 'koyu'], [.62, '05', 'koyu'], [.80, '10', 'siyah'], [.98, '08', 'sari'], [.50, '05', 'siyah'], [.08, '12', 'siyah'], [.90, '02', 'kahve'], [.76, '08', 'kahve'], [.32, '12', 'siyah'], [.84, '08', 'kumral'], [.68, '10', 'koyu'], [.93, '02', 'kumral']];
export const boySiniri = (m, kal) => (kal ? [1.035, 1.07] : /STP|DEF|SAV/i.test(m || '') ? [1.0, 1.055] : /FRV|GOL/i.test(m || '') ? [.985, 1.045] : [.935, 1.015]);
 
const SAC_DOKU = { '02': [.013, .008, .005], '05': [.018, .010, .006], '08': [.056, .026, .014], 10: [.014, .009, .005], 12: [.009, .007, .005], 13: [.038, .017, .009] }, SAC_HEDEF = { siyah: [.009, .0072, .006], koyu: [.021, .0135, .009], kahve: [.046, .027, .016], kumral: [.105, .066, .037], sari: [.23, .15, .07], kir: [.11, .11, .11] };  
const fotoSac = (k, kafa) => SAC_HEDEF[k.sac].map((v, i) => Math.min(9, v / SAC_DOKU[kafa][i]));


const YENI_SAC = [.042, .023, .012];
export const KAFALAR = { '02': { oran: .26, kalkik: .10 }, '05': { oran: .36 }, '08': { oran: 1, kalkik: .055, goz: true }, 10: { oran: .28, renk: [.92, .90, 1.38], kalkik: .06 }, 12: { oran: .2, kalkik: .03 }, 13: { oran: .68, goz: true },
  '04': { oran: .83, kalkik: .03 }, '09': { oran: .83 }, 11: { oran: .83, goz: true }, 16: { oran: .83, goz: true }, 20: { oran: .83, goz: true }, B2: { oran: .83, kalkik: .05 }, S1: { oran: .83, goz: true }, S3: { oran: .83, kalkik: .08 } };
for (const a of ['04', '09', '11', '16', '20', 'B2', 'S1', 'S3']) SAC_DOKU[a] = YENI_SAC;
 
const SAKALLI = ['04', '05', 'S1', 'S3'];
export function uyanKafalar(k, ten, var_) {
  const t = k.tip, buklu = ['kivir', 'orgu', 'orta', 'uzun'].includes(t); let E = ten < .42 ? (buklu ? ['04', '12', 'S3'] : t ? ['12', '05'] : ['12', '04', '05', 'S3']) : t === 'kel' ? ['13'] : t === 'sifir' ? ['05', '08', '11', 'S1'] : ['orta', 'uzun'].includes(t) ? ['02', '10', '09', '20', 'S3'] : t === 'orgu' ? ['S3', '09', '02'] : t === 'kivir' ? ['02', '10'] : t === 'kisa' ? ['08', '05', '11', '16', '20', 'B2', 'S1', '10'] : ['02', '05', '08', '10', '13', '09', '11', '16', '20', 'B2', 'S1', 'S3'];
  if (ten >= .42 && ten < .66 && (t === 'kivir' || !t)) E = [...new Set([...E, '04', '05'])];    
  if (ten >= .66) E = E.filter((a) => a !== '04');
  if (k.tip && k.sakal != null) { const S = E.filter((a) => (k.sakal < .15 ? !SAKALLI.includes(a) : k.sakal >= .4 ? SAKALLI.includes(a) || a === '08' : true)); if (S.length > 1) E = S; }
  const V = E.filter((a) => var_.includes(a)); return V.length ? V : ['08'];
}
 
const ES_KAFA = { '02': ['02', '10'], '08': ['08', '10'], '05': ['05', '08'] }, esKafa = (kafa, ten, sac, S) => { const E = ten < .42 || sac === 'sari' || sac === 'kir' ? null : ES_KAFA[kafa]; const q = E ? E.reduce((a, b) => ((S[b] || 0) < (S[a] || 0) ? b : a)) : kafa; S[q] = (S[q] || 0) + 1; return q; };
const fotoKafa = (k, ten) => (ten < .42 ? '12' : k.tip === 'kel' ? '13' : k.sac === 'sari' ? '08' : ['orta', 'uzun', 'kivir', 'orgu'].includes(k.tip) ? '02' : k.sakal >= .4 && ten < .72 ? '05' : '08');
const esSec = (kafa, ten, sac, u) => { const E = ten < .42 || sac === 'sari' || sac === 'kir' ? null : ES_KAFA[kafa]; return E ? E[Math.floor(u * E.length)] : kafa; };
const kendi = (id) => { const r = tohum('yuz' + id), sec = (O) => Object.fromEntries(Object.entries(O).map(([a, v]) => [a, ara(v[0], v[1], r())])); return { yuz: sec(YUZ), beden: sec(BEDEN), sac: ara(.66, 1.18, r()), boy: r(), ton: ara(-.06, .06, r()), sk: ara(-.55, .75, r()), kr: Math.floor(r() * KRAMPON.length), mix: Math.floor(r() * KARISIM.length), kd: r(), es: r() * .9999, kir: r() }; };
 
export function cesitle(L, var_ = null) {
  const ek = new Map(); L.forEach((k, i) => { const t = k.takim || 'ev'; if (!ek.has(t)) ek.set(t, []); ek.get(t).push(i); }); const S = new Array(L.length);
  let bas = 0; for (const [t, I] of ek) {
    const n = I.length, r = tohum(t + I.map((i) => (L[i].ad || '') + L[i].no).join('|')), karis = () => { const s = I.map((_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [s[i], s[j]] = [s[j], s[i]]; } return s; }, dag = ([a, b]) => karis().map((q) => ara(a, b, (q + .5 + (r() - .5) * .5) / n));
    const y = Object.fromEntries(Object.entries(YUZ).map(([a, v]) => [a, dag(v)])), b = Object.fromEntries(Object.entries(BEDEN).map(([a, v]) => [a, dag(v)])), sac = dag([.66, 1.18]), boy = dag([0, 1]), ton = dag([-.06, .06]), sk = dag([-.55, .75]), kr = karis(), kd = karis(), mix = karis(), sayac = {};
    I.forEach((ix, i) => { const k = L[ix], z = k.tohum ? kendi(k.tohum) : null;   if (z) { for (const a in y) y[a][i] = z.yuz[a]; for (const a in b) b[a][i] = z.beden[a]; sac[i] = z.sac; boy[i] = z.boy; ton[i] = z.ton; sk[i] = z.sk; kr[i] = z.kr - bas * 5 + 5 * KRAMPON.length; mix[i] = z.mix - bas * 4 + 4 * KARISIM.length; kd[i] = z.kd * n - .5; }
      const g = KARISIM[(mix[i] + bas * 4) % KARISIM.length], ten = k.ten ?? Math.min(1, Math.max(0, g[0] + ton[i] * .5)), kafa = k.kafaTur || (k.tip ? (z ? esSec(fotoKafa(k, ten), ten, k.sac, z.es) : esKafa(fotoKafa(k, ten), ten, k.sac, sayac)) : k.ten == null ? g[1] : ten < .42 ? '12' : ten < .66 ? '05' : ['08', '02', '13'][z ? Math.floor(z.es * 3) : i % 3]), [b0, b1] = boySiniri(k.mevki, k.kaleci);
       
      let kf = kafa; if (var_ && !k.kafaTur && (z || k.tip)) { const E = uyanKafalar(k, ten, var_); kf = z ? E[Math.floor(z.es * E.length)] : E.reduce((a, c) => ((sayac[c] || 0) < (sayac[a] || 0) ? c : a)); if (!z) sayac[kf] = (sayac[kf] || 0) + 1; }
      S[ix] = { ...k, ten, tenR: tenRengi(ten).map((v) => v * (1 + ton[i])), kafaTur: kf, kafaNo: KAFA_NO[kf], sacR: (k.tip && SAC_HEDEF[k.sac] ? fotoSac(k, kf) : SACLAR[k.sac] || SACLAR[g[2]]).map((v) => v * (1 + ton[i])), uzun: k.uzun || ara(b0, b1, boy[i]), krampon: k.krampon || KRAMPON[(kr[i] + bas * 5) % KRAMPON.length], sakal: k.sakal ?? Math.max(0, sk[i]), sacOlc: k.sacOlc ?? sac[i], sacKes: ten < .42 ? .42 : undefined,
        gozR: KAFALAR[kf].goz ? (ten > .82 ? [1, 1, 1] : [.55, .32, .18]) : [1, 1, 1], kafa: { ...Object.fromEntries(Object.keys(y).map((a) => [a, y[a][i]])), ...(ten < .42 ? { dudak: .7 } : {}), ...(k.kafa || {}) }, beden: { ...Object.fromEntries(Object.keys(b).map((a) => [a, b[a][i]])), ...(k.kaleci ? { gogus: Math.max(b.gogus[i], .03) } : {}), ...(k.beden || {}) }, corapBoy: ((kd[i] + .5) / n - .5) * .05, kirisik: z ? z.kir * 40 : r() * 40 }; });
    bas++;
  } return S;
}
 
export function fark(a, b) { const d = (x, y, o) => ((x - y) / o) ** 2; let s = d(a.uzun, b.uzun, .04) + d(a.ten, b.ten, .15) + (a.kafaTur === b.kafaTur ? 0 : 2) + d(a.sakal, b.sakal, .4) + d(a.sacOlc, b.sacOlc, .3) + (a.krampon === b.krampon ? 0 : .5); for (const k in BEDEN) s += d(a.beden[k], b.beden[k], .10); for (const k of ['en', 'cene', 'burunEn', 'agizEn']) s += d(a.kafa[k], b.kafa[k], .09); for (const k of ['gozAra', 'elmacik', 'ceneUc']) s += d(a.kafa[k], b.kafa[k], .004); return Math.sqrt(s); }

 
const OMUZ = [.2104, 1.4281, -.0254], DIRSEK = [.4162, 1.2299, -.0192], BILEK = [.5877, 1.0456, .0809];
function eksene(p, a, b, w) { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = d[0] * d[0] + d[1] * d[1] + d[2] * d[2], t = ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1] + (p[2] - a[2]) * d[2]) / L; for (let i = 0; i < 3; i++) p[i] += (p[i] - a[i] - d[i] * t) * w; }
 
export function bedenle(P, bas, son, b, S = null) {
  if (!b) return; for (let v = bas; v < son; v++) {
    const i = v * 3, s = P[i] < 0 ? -1 : 1, p = [P[i] * s, P[i + 1], P[i + 2]], ko = (p[0] - OMUZ[0]) * .7212 - (p[1] - OMUZ[1]) * .6929, kl = T3(.19, .12, Math.abs((p[0] - OMUZ[0]) * .6929 + (p[1] - OMUZ[1]) * .7212)), gv = 1 - kl * T3(-.02, .13, ko);
    if (kl > 0 && ko > .02) { const u = ko < .286; eksene(p, u ? OMUZ : DIRSEK, u ? DIRSEK : BILEK, (b.kol || 0) * kl * T3(.05, .16, ko) * T3(.50, .40, ko)); }
    else if (p[1] < .84 && p[0] < .26) { const w = T3(.84, .70, p[1]) * T3(.12, .24, p[1]), x = p[1] > .497 ? .1095 - (p[1] - .497) * .053 : .117 - (p[1] - .1) * .019; p[0] = x + (p[0] - x) * (1 + (b.bacak || 0) * w * T3(0, .045, p[0])); p[2] *= 1 + (b.bacak || 0) * w; }
    if (p[1] > .86) { const w = T3(.90, 1.08, p[1]) * T3(1.44, 1.32, p[1]) * gv; p[0] *= 1 + (b.gogus || 0) * w; p[2] = -.008 + (p[2] + .008) * (1 + (b.kalin || 0) * w); }
    const bol = b.bol || 0; if (bol) { const g = T3(1.24, .98, p[1]) * T3(.80, .85, p[1]) * gv; p[0] *= 1 + bol * g; p[2] = -.008 + (p[2] + .008) * (1 + bol * 1.15 * g); if (S && S[(v - bas) * 4] === 2) { const h = T3(.80, .62, p[1]) * bol * 1.1; p[0] = .105 + (p[0] - .105) * (1 + h * (p[0] > .105 ? 1 : .2)); p[2] *= 1 + h; } }
    P[i] = p[0] * s; P[i + 1] = p[1]; P[i + 2] = p[2];
  }
}
 
export const sakalPay = (x, y, z, tur = 0) => { x = Math.abs(x); const biyik = T3(.034, .022, x) * T3(1.606, 1.612, y) * T3(1.626, 1.619, y) * T3(.085, .10, z), keci = T3(.034, .021, x) * T3(1.594, 1.586, y) * T3(1.532, 1.548, y) * T3(.045, .075, z); if (tur === 2) return biyik; if (tur === 1) return Math.max(biyik * .9, keci); const yanak = T3(1.655, 1.612, y) * T3(-.02, .03, z), favori = T3(.052, .066, x) * T3(1.715, 1.66, y) * T3(-.01, .02, z) * T3(.09, .06, z), dudak = T3(.030, .020, x) * T3(1.588, 1.594, y) * T3(1.616, 1.609, y) * T3(.10, .115, z), burun = T3(.026, .016, x) * T3(1.622, 1.632, y); const tam = Math.max(yanak, favori) * (1 - dudak * .85) * (1 - burun) * T3(1.525, 1.55, y); return tur === 3 ? tam * Math.max(T3(1.592, 1.576, y), T3(.050, .060, x)) : tam; };
export function yuzle(P, bas, son, k, sac = false, sacHacim = 0) {
  const f = k.kafa || {}, hc = Math.min(.98, k.sacKes ?? k.sacOlc ?? .98); for (let v = bas; v < son; v++) {
    const i = v * 3; let x = P[i], y = P[i + 1], z = P[i + 2]; const w = T3(1.53, 1.57, y); if (sac) { y = 1.755 + (y - 1.755) * hc; x *= 1 + (hc - 1) * .25; z = .02 + (z - .02) * (1 + (hc - 1) * .15); }
    const cene = T3(1.545, 1.575, y) * T3(1.645, 1.60, y), on = T3(.03, .09, z), burun = T3(.024, .010, Math.abs(x)) * T3(1.63, 1.65, y) * T3(1.685, 1.665, y) * T3(.118, .135, z);
    x *= 1 + (f.en || 0) * w + (f.cene || 0) * cene; y -= (f.uz || 0) * T3(1.612, 1.57, y) * on * w; z += (f.burun || 0) * burun; x *= 1 + (f.burunEn || 0) * T3(.028, .012, Math.abs(x)) * T3(1.628, 1.64, y) * T3(1.675, 1.66, y) * on; y += (f.alin || 0) * T3(1.70, 1.80, y);
    if (!sac) { const ax = Math.abs(x), s = x < 0 ? -1 : 1;
      x += s * (f.gozAra || 0) * T3(.006, .024, ax) * T3(.066, .046, ax) * T3(1.655, 1.676, y) * T3(1.735, 1.708, y) * on;
      const ag = T3(.046, .028, ax) * T3(1.575, 1.590, y) * T3(1.630, 1.616, y) * on; x *= 1 + (f.agizEn || 0) * ag; y += (f.agizY || 0) * ag;
      const el = T3(.026, .048, ax) * T3(.080, .062, ax) * T3(1.615, 1.645, y) * T3(1.690, 1.662, y) * T3(.01, .06, z); x += s * (f.elmacik || 0) * el * .7; z += (f.elmacik || 0) * el * .7;
      z += (f.ceneUc || 0) * T3(.036, .012, ax) * T3(1.548, 1.560, y) * T3(1.588, 1.572, y) * on; }
    if (!sac) { const ax = Math.abs(x); y += ((f.kas || 0) + (f.kasEg || 0) * (ax - .034) / .022) * T3(1.690, 1.703, y) * T3(1.738, 1.716, y) * T3(.068, .056, ax) * on; if (f.dudak) { const d = f.dudak * T3(.034, .020, ax) * T3(1.580, 1.590, y) * T3(1.626, 1.614, y) * T3(.095, .112, z); y = 1.602 + (y - 1.602) * (1 + .38 * d); z += .0035 * d; } }
    if (sacHacim) { const h = sacHacim * T3(1.715, 1.775, y + (.03 - z) * .35); x *= 1 + h; z = .01 + (z - .01) * (1 + h); y = 1.70 + (y - 1.70) * (1 + h * 1.6); }    
    P[i] = x; P[i + 1] = y; P[i + 2] = z;
  }
}

 
const cik = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], boyu = (a) => Math.hypot(a[0], a[1], a[2]), birim = (a) => { const n = boyu(a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; }, ic = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const qx = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const donus = (a, b) => { const c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], w = 1 + ic(a, b), n = Math.hypot(c[0], c[1], c[2], w) || 1; return [c[0] / n, c[1] / n, c[2] / n, w / n]; };
const TOPUK = .102, BACAK = [[10, 11, 12, 13], [18, 19, 20, 21]];
export function boyVer(c, u) {
  if (!u || Math.abs(u - 1) < 1e-4) return c; const R = c.P[0], P = c.P.map((p) => [R[0] + (p[0] - R[0]) * u, p[1] * u, R[2] + (p[2] - R[2]) * u]), G = c.G.slice(), H = BACAK.map((b) => { const a = c.P[b[2]], t = c.P[b[3]]; return { A: [a[0], a[1] + (u - 1) * TOPUK, a[2]], L1: boyu(cik(c.P[b[1]], c.P[b[0]])) * u, L2: boyu(cik(a, c.P[b[1]])) * u, t }; });
  let in_ = 0; BACAK.forEach((b, i) => { const h = H[i], d = cik(P[b[0]], h.A), en = (h.L1 + h.L2) * .9995, y = d[0] * d[0] + d[2] * d[2]; if (boyu(d) > en) in_ = Math.max(in_, d[1] - Math.sqrt(Math.max(0, en * en - y))); }); if (in_ > 0) { in_ = Math.min(in_, .12); for (const p of P) p[1] -= in_; }
  BACAK.forEach((b, i) => {
    const h = H[i], hp = P[b[0]], d = cik(h.A, hp), D = Math.min(boyu(d), (h.L1 + h.L2) * .99999), e = birim(d), k0 = birim(cik(c.P[b[1]], c.P[b[0]])), e0 = birim(cik(c.P[b[2]], c.P[b[0]])); let n = cik(k0, e0.map((v) => v * ic(k0, e0))); if (boyu(n) < 1e-4) n = [0, 0, 1]; n = cik(n, e.map((v) => v * ic(n, e))); n = birim(n);
    const a = (h.L1 * h.L1 + D * D - h.L2 * h.L2) / (2 * D), y = Math.sqrt(Math.max(0, h.L1 * h.L1 - a * a)), diz = [0, 1, 2].map((q) => hp[q] + e[q] * a + n[q] * y), eskiB = birim(cik(c.P[b[2]], c.P[b[1]]));
    G[b[0]] = qx(donus(k0, birim(cik(diz, hp))), c.G[b[0]]); G[b[1]] = qx(donus(eskiB, birim(cik(h.A, diz))), c.G[b[1]]); P[b[1]] = diz; P[b[2]] = h.A; P[b[3]] = [0, 1, 2].map((q) => h.A[q] + (h.t[q] - c.P[b[2]][q]) * u);
  }); return { P, G, boy: u };
}
