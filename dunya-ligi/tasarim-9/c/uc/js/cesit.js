

const T3 = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const tohum = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; return () => { h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489917) >>> 0; h = (h ^ (h >>> 16)) >>> 0; return h / 4294967296; }; };
 
const YUZ = { en: [-.065, .065], uz: [-.004, .010], cene: [-.05, .12], burun: [-.003, .005], burunEn: [-.12, .28], alin: [-.003, .006], kas: [-.0042, .0046], kasEg: [-.0034, .0034] }, BEDEN = { gogus: [-.09, .10], kalin: [-.10, .13], kol: [-.14, .26], bacak: [-.11, .17] };
 
 
const KOYU = { burunEn: .46, dudak: 1, en: .012 };
function baslar(L) { let s = 0; return L.map((k) => k.bas || (k.ten === 'sari' ? '10' : k.ten === 'koyu' ? '12' : k.ten === 'esmer' ? '05' : k.sacOlc === 0 ? '13' : ['08', '02'][s++ % 2])); }
 
const uzunluk = (k, i) => { const r = ((i * 3 + (k.no || 0)) % 6) / 5; return /DEF|STP|SAV/i.test(k.mevki || '') ? 1 + .04 * r : .965 + .07 * r; };
export function cesitle(L) {
  const n = L.length, r = tohum(L.map((k) => k.ad + k.no).join('|')), dag = ([a, b]) => { const s = L.map((_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [s[i], s[j]] = [s[j], s[i]]; } return s.map((q) => a + (b - a) * (q + .5 + (r() - .5) * .5) / n); };
  const y = Object.fromEntries(Object.entries(YUZ).map(([a, v]) => [a, dag(v)])), b = Object.fromEntries(Object.entries(BEDEN).map(([a, v]) => [a, dag(v)])), sac = dag([.62, 1.22]);
  const B = baslar(L); return L.map((k, i) => ({ ...k, bas: B[i], uzun: k.uzun || uzunluk(k, i), kafa: { ...Object.fromEntries(Object.keys(y).map((a) => [a, y[a][i]])), ...(k.ten === 'koyu' && B[i] !== '12' ? KOYU : {}), ...(k.kafa || {}) }, sacOlc: k.sacOlc ?? sac[i], ...(k.ten === 'koyu' ? { sacKes: .42 } : {}), beden: { ...Object.fromEntries(Object.keys(b).map((a) => [a, b[a][i]])), ...(k.beden || {}) } }));
}
 
const OMUZ = [.2104, 1.4281, -.0254], DIRSEK = [.4162, 1.2299, -.0192], BILEK = [.5877, 1.0456, .0809];
function eksene(p, a, b, k, w) { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = d[0] * d[0] + d[1] * d[1] + d[2] * d[2], t = ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1] + (p[2] - a[2]) * d[2]) / L; w *= k; for (let i = 0; i < 3; i++) p[i] += (p[i] - a[i] - d[i] * t) * w; }
export function bedenle(P, bas, son, b) {
  if (!b) return; for (let v = bas; v < son; v++) {
    const i = v * 3, s = P[i] < 0 ? -1 : 1, p = [P[i] * s, P[i + 1], P[i + 2]], ko = (p[0] - OMUZ[0]) * .7212 - (p[1] - OMUZ[1]) * .6929;                           
    const kl = T3(.19, .12, Math.abs((p[0] - OMUZ[0]) * .6929 + (p[1] - OMUZ[1]) * .7212)), gv = 1 - kl * T3(-.02, .13, ko);    
    if (kl > 0 && ko > .02) { const u = ko < .286; eksene(p, u ? OMUZ : DIRSEK, u ? DIRSEK : BILEK, b.kol || 0, kl * T3(.05, .16, ko) * T3(.50, .40, ko)); }
    else if (p[1] < .84 && p[0] < .26) { const w = T3(.84, .70, p[1]) * T3(.12, .24, p[1]), x = p[1] > .497 ? .1095 - (p[1] - .497) * .053 : .117 - (p[1] - .1) * .019; p[0] = x + (p[0] - x) * (1 + (b.bacak || 0) * w * T3(0, .045, p[0]));     p[2] *= 1 + (b.bacak || 0) * w; }
    if (p[1] > .86) { const w = T3(.90, 1.08, p[1]) * T3(1.44, 1.32, p[1]) * gv; p[0] *= 1 + (b.gogus || 0) * w; p[2] = -.008 + (p[2] + .008) * (1 + (b.kalin || 0) * w); }
    P[i] = p[0] * s; P[i + 1] = p[1]; P[i + 2] = p[2];
  }
}
