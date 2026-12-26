


import { MOTIF } from './arma-motif.js?v=143066390915068';
export const SEKIL = [['yuvarlak', 'Yuvarlak'], ['kalkan', 'Kalkan'], ['yuvarlakDip', 'Yuvarlak dip'], ['sivriDip', 'Sivri dip'], ['omuzlu', 'Omuzlu'], ['kavisli', 'Kavisli'], ['tacli', 'Taçlı'], ['oval', 'Oval'], ['rozet', 'Rozet'], ['altigen', 'Altıgen']];
export const ALAN = [['duz', 'Düz'], ['cubuk', 'Çubuklu'], ['yarim', 'Yarım'], ['ceyrek', 'Dörtlü'], ['kusak', 'Çapraz'], ['bant', 'Bantlı'], ['v', 'Ok'], ['halka', 'Halkalı']];
 
export const SIMGE = [['harf', 'Baş harf'], ['top', 'Top'], ['yildiz', 'Yıldız'], ['tac', 'Taç'], ['kule', 'Kule'], ['capa', 'Çapa'], ['simsek', 'Şimşek'], ['kanat', 'Kanat'], ...Object.entries(MOTIF).filter(([k]) => !['laurel', 'citadel', 'anchor', 'wing'].includes(k)).map(([k, v]) => [k, v[0]])];
const ESKI_SIMGE = { kule: 'citadel', capa: 'anchor', kanat: 'wing' };


export const SIMGE_ODUL = [['kupa', 'Kupa', 'Ligi kazan'], ['defne', 'Defne', '5 maç üst üste kazan']];
export const KENAR = [['altin', 'Altın', '#D4AA4F'], ['gumus', 'Gümüş', '#C3CAD3'], ['beyaz', 'Beyaz', '#F3F3EE'], ['koyu', 'Koyu', '#16191E']];
export const HARF = [['duz', 'Düz harf'], ['klasik', 'Klasik harf']];
export const ARMA_W = 200, ARMA_H = 232;

 
const rgb = h => { let s = String(h || '#888888').replace('#', ''); if (s.length === 3) s = [...s].map(c => c + c).join(''); const n = parseInt(s.slice(0, 6), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const hex = a => '#' + a.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const lumi = h => { const [r, g, b] = rgb(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; };
const kontrast = (a, b) => { const x = lumi(a), y = lumi(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const karis = (a, b, t) => { const A = rgb(a), B = rgb(b); return hex(A.map((v, i) => v + (B[i] - v) * t)); };
const ACIK = '#F4F4EF', KOYU = '#15181D';
const yaziRengi = z => (kontrast(z, ACIK) >= kontrast(z, KOYU) ? ACIK : KOYU);
const kenarHex = k => (KENAR.find(x => x[0] === k) || KENAR[0])[2];

 
const tohum = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const zar = t => () => { t = (t + 0x6D2B79F5) >>> 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const sec = (R, L) => { let u = R() * L.reduce((s, x) => s + x[1], 0); for (const [k, w] of L) if ((u -= w) < 0) return k; return L[L.length - 1][0]; };
const trMi = ad => /[şğıİçöüŞĞÇÖÜ]|spor\b/i.test(String(ad));
export const buyuk = ad => String(ad || '').replace(/\s*\([^)]*\)?/g, '').toLocaleUpperCase(trMi(ad) ? 'tr-TR' : 'en-US');
const KUCUK = new Set(['de', 'del', 'la', 'las', 'los', 'da', 'do', 'das', 'dos', 'di', 'van', 'der', 'den', 'von', 'du', 'le', 'les', 'the', 'of', 'y', 'e', 'i', 'and', 'und', '&', 'al', 'el']);
export function basHarf(ad) {
  const W = String(ad || '').replace(/\s*\([^)]*\)?/g, '').replace(/[.'’"]/g, ' ').split(/[\s\-–/]+/).filter(w => w && !KUCUK.has(w.toLocaleLowerCase('tr-TR')));
  if (!W.length) return '?';
  if (W.length === 1) { const w = W[0]; return buyuk(/^[IJiı]/.test(w) && w.length > 2 ? w.slice(0, 2) : w[0]); }
  return buyuk(W.slice(0, 3).map(w => (/^[A-Z0-9]{2,4}$/.test(w) ? w : w[0])).join('')).slice(0, 4);
}



const DESEN_ALAN = { 1: 'cubuk', 2: 'cubuk', 3: 'yarim', 4: 'kusak', 5: 'bant', 6: 'halka', 7: 'ceyrek', 8: 'v' };
const SEHIR = { Barcelona: ['wavesun', 'kavisli'], Liverpool: ['harbourlight', 'yuvarlakDip'], 'Borussia Dortmund': ['wheel', 'altigen'], Galatasaray: ['bridge', 'omuzlu'], Chelsea: ['riverarch', 'kalkan'], 'RB Leipzig': ['book', 'sivriDip'], 'Manchester City': ['anvil', 'yuvarlak'], 'Atlético Madrid': ['sunburst', 'omuzlu'], 'Real Madrid': ['compassrose', 'yuvarlak'], Sporting: ['sail', 'kalkan'], 'Paris Saint-Germain': ['lotus', 'oval'], 'Fenerbahçe': ['lighthouse', 'yuvarlak'], 'Bayern Münih': ['valley', 'yuvarlak'], Juventus: ['moonpeak', 'sivriDip'], Arsenal: ['acorn', 'yuvarlakDip'], 'Beşiktaş': ['oars', 'kalkan'], Inter: ['kule', 'rozet'] };
const HAVUZ = Object.keys(MOTIF).filter(k => !['laurel', 'ribbonloop', 'quarteredball', 'hourglass'].includes(k)).map(k => ({ citadel: 'kule', anchor: 'capa', wing: 'kanat' })[k] || k);
 
export function ayriSimge(L) { const D = new Set(); return L.map(t => { let s = t.simge; if (s !== 'harf' && D.has(s)) { const i = Math.max(0, HAVUZ.indexOf(s)); for (let j = 1; j < HAVUZ.length; j++) { const y = HAVUZ[(i + j * 7) % HAVUZ.length]; if (!D.has(y)) { s = y; break; } } } D.add(s); return s === t.simge ? t : { ...t, simge: s }; }); }
export function kulupTarif(k) {
  const R = zar(tohum(`${k && k.kulup || ''}|${k && k.ad || ''}`)), sh = SEHIR[k && k.ad];
  const sekil = sec(R, [['yuvarlak', 22], ['kalkan', 18], ['yuvarlakDip', 14], ['sivriDip', 10], ['omuzlu', 11], ['kavisli', 9], ['oval', 6], ['rozet', 5], ['altigen', 5]]);
  const al = sec(R, [['duz', 40], ['bant', 12], ['kusak', 10], ['ceyrek', 10], ['yarim', 14], ['v', 8], ['cubuk', 6]]);
  const simge = R() < .1 ? 'harf' : HAVUZ[Math.floor(R() * HAVUZ.length)];
  const kenar = sec(R, [['beyaz', 60], ['altin', 24], ['gumus', 16]]), harf = R() < .55 ? 'duz' : 'klasik', n = R() < .6 ? 5 : 7;
  return { sekil: sh ? sh[1] : sekil, alan: DESEN_ALAN[k && k.desen] || al, simge: sh ? sh[0] : simge, kenar, harf, n };
}
 
export function tarifTam(t, k) {
  const v = kulupTarif(k), o = t || {}, var_ = (L, x) => L.some(y => y[0] === x);
  return { sekil: var_(SEKIL, o.sekil) ? o.sekil : v.sekil, alan: var_(ALAN, o.alan) ? o.alan : v.alan, simge: var_(SIMGE, o.simge) || var_(SIMGE_ODUL, o.simge) ? o.simge : v.simge,
    kenar: var_(KENAR, o.kenar) ? o.kenar : v.kenar, harf: var_(HARF, o.harf) ? o.harf : v.harf, n: [5, 7].includes(o.n) ? o.n : v.n };
}

 
const SVG = {
  kalkan: 'M14 16 H186 V104 C186 166 150 204 100 226 C50 204 14 166 14 104 Z',
  yuvarlakDip: 'M14 14 H186 V138 C186 190 146 224 100 224 C54 224 14 190 14 138 Z',
  sivriDip: 'M14 14 H186 V160 C186 188 166 197 138 201 C118 204 105 211 100 226 C95 211 82 204 62 201 C34 197 14 188 14 160 Z',
  omuzlu: 'M36 12 Q100 28 164 12 L188 44 Q176 62 180 88 Q190 166 100 226 Q10 166 20 88 Q24 62 12 44 Z',
  kavisli: 'M14 22 Q58 34 100 10 Q142 34 186 22 L182 118 C180 172 146 204 100 226 C54 204 20 172 18 118 Z',
  tacli: 'M20 58 H180 V132 C180 182 146 208 100 226 C54 208 20 182 20 132 Z',
  rozet: 'M42 10 H158 L190 42 V168 L100 226 L10 168 V42 Z',
  altigen: 'M100 7 L191 57 V171 L100 225 L9 171 V57 Z',
};
const halkaMi = s => s === 'yuvarlak' || s === 'oval';
const HALKA = { yuvarlak: [100, 116, 94, 94, 27], oval: [100, 116, 84, 108, 26] };    
const elips = (cx, cy, rx, ry) => { const p = new Path2D(); p.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); return p; };
function yol(s) { if (halkaMi(s)) { const [cx, cy, rx, ry] = HALKA[s]; return elips(cx, cy, rx, ry); } const p = new Path2D(); p.addPath(new Path2D(SVG[s] || SVG.kalkan)); return p; }
 
const YER = { kalkan: [[100, 92, 60], [150, 176, 120]], yuvarlakDip: [[100, 88, 60], [152, 180, 140]], sivriDip: [[100, 88, 60], [154, 182, 152]], omuzlu: [[100, 96, 56], [148, 173, 112]], kavisli: [[100, 96, 56], [150, 176, 116]], tacli: [[100, 116, 48], [166, 188, 104]], rozet: [[100, 88, 60], [146, 173, 136]], altigen: [[100, 98, 56], [152, 178, 126]] };

 
 
const KARSI = new Set(['yarim', 'ceyrek', 'kusak']);
function bolge(a, sy) { const p = new Path2D(); if (a === 'yarim') p.rect(100, -10, 120, 260); else if (a === 'ceyrek') { p.rect(100, -10, 120, sy + 10); p.rect(-10, sy, 110, 260); } else if (a === 'kusak') { p.moveTo(-10, sy - 128); p.lineTo(220, sy + 140); p.lineTo(220, -10); p.lineTo(-10, -10); p.closePath(); } return p; }
function altDesen(g, a, r1, r2, n, y0) {
  g.fillStyle = r1; g.fillRect(0, y0, 200, 240 - y0); g.fillStyle = r2;
  if (a === 'cubuk') { const m = n > 5 ? 9 : 7, s = 176 / m; for (let i = 0; i < m; i += 2) g.fillRect(12 + i * s, y0, s, 240 - y0); }
  else if (a === 'halka') for (let y = y0 + 12; y < 236; y += 24) g.fillRect(0, y, 200, 12);
  else if (a === 'v') { g.strokeStyle = r2; g.lineWidth = 13; g.lineJoin = 'miter'; for (const d of [6, 34, 62]) { g.beginPath(); g.moveTo(-10, y0 + d - 30); g.lineTo(100, y0 + d + 22); g.lineTo(210, y0 + d - 30); g.stroke(); } }
  else g.fillRect(0, y0, 200, 240 - y0);
}

 
const FONT_D = (b, k = 800) => `${k} ${b}px "Big Shoulders", "Big Shoulders Display", Impact, "Arial Narrow", sans-serif`;
 
function halkaYazi(g, metin, cx, cy, rx, ry, boy, enKucuk, renk, alt = false) {
  const N = 360, L = [0], P = t => [cx + rx * Math.cos(t), cy + ry * Math.sin(t)];
  const aci = i => (alt ? Math.PI - (Math.PI * i) / N : -Math.PI + (Math.PI * i) / N);
  for (let i = 1; i <= N; i++) { const [ax, ay] = P(aci(i - 1)), [bx, by] = P(aci(i)); L.push(L[i - 1] + Math.hypot(bx - ax, by - ay)); }
  const yarim = L[N], H = [...metin]; let b = boy, gen, top;
  for (;;) { g.font = FONT_D(b); const ar = b * .1; gen = H.map(h => g.measureText(h).width); top = gen.reduce((s, w) => s + w, 0) + ar * (H.length - 1); if (top <= yarim * .9 || b <= enKucuk) break; b -= 1; }
  if (top > yarim * .97) return false;
  const tAl = s => { let lo = 0, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m] < s) lo = m; else hi = m; } const f = (s - L[lo]) / ((L[hi] - L[lo]) || 1); return aci(lo + f); };
  let s = (yarim - top) / 2; g.fillStyle = renk; g.textAlign = 'center'; g.textBaseline = 'middle';
  H.forEach((h, i) => { const t = tAl(s + gen[i] / 2), [x, y] = P(t), dx = -rx * Math.sin(t), dy = ry * Math.cos(t); g.save(); g.translate(x, y); g.rotate(Math.atan2(dy, dx) + (alt ? Math.PI : 0)); g.fillText(h, 0, b * .04); g.restore(); s += gen[i] + b * .1; });
  return true;
}
function duzYazi(g, metin, cx, cy, en, boy, enKucuk, renk, kenar) {
  let b = boy; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (;;) { g.font = FONT_D(b); if (g.measureText(metin).width <= en || b <= enKucuk) break; b -= 1; }
  const w = g.measureText(metin).width, k = Math.min(1, en / w); g.save(); g.translate(cx, cy + b * .04); g.scale(k, 1);
  if (kenar) { g.lineJoin = 'round'; g.lineWidth = Math.max(2, b * .14); g.strokeStyle = kenar; g.strokeText(metin, 0, 0); }
  g.fillStyle = renk; g.fillText(metin, 0, 0); g.restore(); return b;
}

 
function simgeCiz(g, s, renk, ic, harfMetin, harfTip) {
  const yolu = d => g.fill(new Path2D(d));
  g.fillStyle = renk; g.strokeStyle = renk; g.lineJoin = 'round'; g.lineCap = 'round';
  if (MOTIF[ESKI_SIMGE[s] || s]) { const [, b, ay, x, y, o, kucuk] = MOTIF[ESKI_SIMGE[s] || s], az = g.getTransform().a < 7; g.save(); if (az) { g.scale(1 / 50, 1 / 50); g.translate(-50, -50); g.fill(new Path2D(kucuk), 'evenodd'); } else { g.scale(o / 42, o / 42); g.translate(-x, -y); const p = new Path2D(b); g.fill(p, 'evenodd'); if (ic) { g.clip(p, 'evenodd'); g.fillStyle = karis(renk, ic, .26); g.fill(new Path2D(ay)); } } g.restore(); }
  else if (s === 'yildiz') { g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .42 : 1, t = -Math.PI / 2 + (i * Math.PI) / 5; g.lineTo(r * Math.cos(t), r * Math.sin(t) + .06); } g.closePath(); g.fill(); }
  else if (s === 'top') {
    g.beginPath(); g.arc(0, 0, .92, 0, Math.PI * 2); g.fillStyle = ACIK; g.fill(); g.lineWidth = .09; g.strokeStyle = KOYU; g.stroke();
    g.save(); g.beginPath(); g.arc(0, 0, .9, 0, Math.PI * 2); g.clip(); g.fillStyle = KOYU;
    const bes = (x, y, r, d) => { g.beginPath(); for (let i = 0; i < 5; i++) { const t = d + (i * 2 * Math.PI) / 5; g.lineTo(x + r * Math.cos(t), y + r * Math.sin(t)); } g.closePath(); g.fill(); };
    bes(0, 0, .34, -Math.PI / 2); g.lineWidth = .06; g.strokeStyle = KOYU;
    for (let i = 0; i < 5; i++) { const t = -Math.PI / 2 + (i * 2 * Math.PI) / 5, u = t + Math.PI / 5; g.beginPath(); g.moveTo(.34 * Math.cos(t), .34 * Math.sin(t)); g.lineTo(.62 * Math.cos(t), .62 * Math.sin(t)); g.stroke(); bes(1.02 * Math.cos(u), 1.02 * Math.sin(u), .36, u + Math.PI); }
    g.restore();
  } else if (s === 'tac') {
    yolu('M-.86 .34 L-.98 -.5 L-.46 -.02 L0 -.74 L.46 -.02 L.98 -.5 L.86 .34 Z'); g.fillRect(-.88, .38, 1.76, .3);
    for (const [x, y] of [[-.98, -.56], [0, -.8], [.98, -.56]]) { g.beginPath(); g.arc(x, y, .12, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = ic; for (const x of [-.5, 0, .5]) { g.beginPath(); g.arc(x, .53, .085, 0, Math.PI * 2); g.fill(); }
  } else if (s === 'kule') {
    g.fillRect(-.56, -.36, 1.12, 1.28); for (const x of [-.56, -.14, .28]) g.fillRect(x, -.66, .28, .32);
    g.fillRect(-.7, .82, 1.4, .14); g.fillStyle = ic; g.beginPath(); g.moveTo(-.2, .82); g.lineTo(-.2, .4); g.arc(0, .4, .2, Math.PI, 0); g.lineTo(.2, .82); g.closePath(); g.fill(); g.fillRect(-.06, -.16, .12, .3);
  } else if (s === 'capa') {
    g.lineWidth = .15; g.beginPath(); g.arc(0, -.74, .16, 0, Math.PI * 2); g.stroke(); g.fillRect(-.08, -.58, .16, 1.38); g.fillRect(-.46, -.42, .92, .14);
    g.beginPath(); g.arc(0, .1, .7, Math.PI * .12, Math.PI * .88); g.stroke();
    for (const k of [-1, 1]) { const t = k < 0 ? Math.PI * .88 : Math.PI * .12, x = .7 * Math.cos(t), y = .1 + .7 * Math.sin(t); g.beginPath(); g.moveTo(x + k * .2, y - .2); g.lineTo(x - k * .05, y + .1); g.lineTo(x - k * .12, y - .26); g.closePath(); g.fill(); }
  } else if (s === 'simsek') yolu('M.2 -1 L-.48 .12 L-.02 .12 L-.24 1 L.5 -.2 L.05 -.2 L.4 -1 Z');
  else if (s === 'kupa') {    
    yolu('M-.56 -.72 H.56 C.56 -.12 .32 .16 .12 .22 V.46 H.36 V.68 H-.36 V.46 H-.12 V.22 C-.32 .16 -.56 -.12 -.56 -.72 Z');
    g.lineWidth = .1; for (const y of [-1, 1]) { g.beginPath(); g.ellipse(y * .62, -.42, .2, .26, 0, y < 0 ? Math.PI * .5 : -Math.PI * .5, y < 0 ? Math.PI * 1.5 : Math.PI * .5); g.stroke(); }
    g.fillStyle = ic; g.beginPath(); g.ellipse(0, -.62, .4, .07, 0, 0, Math.PI * 2); g.fill();
  } else if (s === 'defne') {    
    g.lineWidth = .06; for (const y of [1, -1]) { g.save(); g.scale(y, 1); g.beginPath(); g.arc(0, .05, .74, .56 * Math.PI, 1.36 * Math.PI); g.stroke();
      for (let i = 0; i < 7; i++) { const t = (.6 + i * .12) * Math.PI; g.save(); g.translate(.74 * Math.cos(t), .05 + .74 * Math.sin(t)); g.rotate(t + Math.PI / 2 - .55); g.beginPath(); g.ellipse(-.12, 0, .17, .065, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
      g.restore(); }
    g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .17 : .4, t = -Math.PI / 2 + (i * Math.PI) / 5; g.lineTo(r * Math.cos(t), r * Math.sin(t) + .06); } g.closePath(); g.fill();
  } else if (s === 'kanat') {
    const sol = 'M-.12 .3 C-.4 -.18 -.72 -.5 -1 -.66 C-.96 -.32 -.86 -.04 -.64 .12 C-.74 .17 -.8 .26 -.82 .34 C-.62 .3 -.47 .33 -.38 .4 C-.44 .46 -.48 .55 -.48 .63 C-.32 .55 -.2 .46 -.1 .4 Z';
    yolu(sol); g.save(); g.scale(-1, 1); yolu(sol); g.restore(); g.beginPath(); g.arc(0, .26, .22, 0, Math.PI * 2); g.fill(); g.fillStyle = ic; g.beginPath(); g.arc(0, .26, .1, 0, Math.PI * 2); g.fill();
  } else {    
    const m = harfMetin || '?', kl = harfTip === 'klasik'; let b = m.length > 2 ? .9 : m.length > 1 ? 1.15 : 1.5; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (;;) { g.font = kl ? `700 ${b}px Georgia, "Times New Roman", serif` : `900 ${b}px "Big Shoulders", "Big Shoulders Display", Impact, sans-serif`; if (g.measureText(m).width <= 1.7 || b < .4) break; b *= .94; }
    g.fillText(m, 0, kl ? .06 : .08);
  }
}

 
const onB = new Map();
 
export function armaTuval(t, W = 200) {
  const an = JSON.stringify([t.sekil, t.alan, t.simge, t.kenar, t.harf, t.n, t.renk, t.ad, W]); if (onB.has(an)) return onB.get(an);
  const c = document.createElement('canvas'); c.width = Math.round(W); c.height = Math.round(W * ARMA_H / ARMA_W); const g = c.getContext('2d'), s = W / ARMA_W; g.scale(s, s);
  let [r1, r2] = t.renk || ['#1B4F8F', '#F4F4EF']; const uzak = (x, y) => { const A = rgb(x), B = rgb(y); return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]) >= 110; }; if (kontrast(r1, r2) < 1.35 && !uzak(r1, r2)) r2 = lumi(r1) > .45 ? '#1B2A4A' : ACIK;
   
  const [ko, aci] = lumi(r1) <= lumi(r2) ? [r1, r2] : [r2, r1], koyuk = lumi(ko) < .3, z1 = ko, murekkep = koyuk ? (kontrast(aci, ko) >= 4.5 ? aci : ACIK) : KOYU, z2 = koyuk ? aci : kontrast(aci, ko) >= 1.25 ? aci : KOYU;
  const S_ = t.sekil, P = yol(S_), ad = buyuk(t.ad || ''), bh = basHarf(t.ad || ''), hal = halkaMi(S_), A_ = t.alan, sim = t.simge;
  let ac = t.kenar === 'beyaz' ? (kontrast(murekkep, KOYU) >= 3 ? murekkep : ACIK) : kenarHex(t.kenar); const icCiz = kontrast(ac, z1) >= 1.8 ? ac : murekkep;
  const [[sx, sy, sb], serit] = hal ? [[100, A_ === 'cubuk' || A_ === 'halka' || A_ === 'v' ? 100 : 116, S_ === 'oval' ? 40 : 45], null] : YER[S_] || YER.kalkan;
  const az = W < 70, simgeKoy = (renk, ic, k_ = 1, b_ = 1) => { g.save(); g.translate(sx, sy); g.scale(sb * b_ * (az ? 1.18 : 1), sb * b_ * (az ? 1.18 : 1)); simgeCiz(g, sim, renk, k_ < 1 ? karis(renk, ic, k_) : ic, bh, t.harf); g.restore(); };
  if (S_ === 'tacli') { g.save(); g.translate(100, 32); g.scale(44, 28); simgeCiz(g, 'tac', kontrast(ac, KOYU) > 3 ? ac : ACIK, z1); g.restore(); }
  const icP = hal ? elips(HALKA[S_][0], HALKA[S_][1], HALKA[S_][2] - HALKA[S_][4], HALKA[S_][3] - HALKA[S_][4]) : P;
  g.save(); g.clip(icP); g.fillStyle = z1; g.fillRect(0, 0, ARMA_W, ARMA_H);
  if (KARSI.has(A_)) {    
    const y2 = kontrast(z1, z2) >= 1.25 || uzak(z1, z2) ? z2 : ACIK; g.fillStyle = y2; g.fill(bolge(A_, sy)); const o = hal ? .8 : az ? .74 : .62, IC = new Path2D(), M = new DOMMatrix().translate(sx, hal ? sy : sy + 6).scale(o, o * (hal ? 1 : .86)).translate(-100, -116); IC.addPath(hal ? icP : P, M); g.fillStyle = z1; g.fill(IC); g.lineWidth = 3; g.strokeStyle = icCiz; g.stroke(IC); simgeKoy(murekkep, z1, 1, hal ? .84 : .74);
  } else { const dy = hal ? 146 : serit[1]; if (A_ !== 'duz') { altDesen(g, A_, z1, kontrast(z1, z2) >= 1.25 || uzak(z1, z2) ? z2 : murekkep, t.n || 5, A_ === 'bant' && !hal ? serit[0] : dy); if (hal) { g.fillStyle = icCiz; g.fillRect(0, dy - 1.6, ARMA_W, 3.2); } } simgeKoy(murekkep, z1); }
   
  if (serit && !az) { const [b0, b1, en] = serit, sz = A_ === 'bant' ? (kontrast(z2, z1) >= 1.5 ? z2 : KOYU) : koyuk ? karis(z1, '#000000', .28) : KOYU, yr = kontrast(murekkep, sz) >= 4 ? murekkep : yaziRengi(sz); g.font = FONT_D(14); const sig = g.measureText(ad).width <= en * 1.02;
    g.fillStyle = sz; g.fillRect(0, b0, ARMA_W, b1 - b0); g.fillStyle = icCiz; g.fillRect(0, b0 - 1.2, ARMA_W, 2.4); g.fillRect(0, b1 - 1.2, ARMA_W, 2.4); duzYazi(g, sig ? ad : bh, 100, (b0 + b1) / 2, en, b1 - b0 - 6, 14, yr); }
  g.restore();
  if (hal) {    
    const [hx, hy, rx, ry, kk] = HALKA[S_], hz = koyuk ? karis(z1, '#000000', .34) : KOYU, yr = kontrast(murekkep, hz) >= 4 ? murekkep : ACIK, ox = rx - kk / 2, oy = ry - kk / 2, HY = new Path2D(); HY.addPath(P); HY.addPath(icP); g.fillStyle = hz; g.fill(HY, 'evenodd');
    g.save(); g.clip(HY, 'evenodd'); for (let i = -3; i <= 3; i++) { const u = Math.PI / 2 + i * .13; g.beginPath(); g.ellipse(hx, hy, ox, oy, 0, u - .065, u + .066); g.lineWidth = kk + 6; g.strokeStyle = i % 2 ? (kontrast(z2, hz) > 1.4 ? z2 : ACIK) : (kontrast(z1, hz) > 1.25 ? z1 : ACIK); g.stroke(); }
    for (const i of [-1, 1]) { const u = Math.PI / 2 + i * .455; g.beginPath(); g.moveTo(hx + (rx - kk) * Math.cos(u), hy + (ry - kk) * Math.sin(u)); g.lineTo(hx + rx * Math.cos(u), hy + ry * Math.sin(u)); g.lineWidth = 2.6; g.strokeStyle = icCiz; g.stroke(); } g.restore();
    g.lineWidth = 2.6; g.strokeStyle = icCiz; g.stroke(icP); if (!az && !halkaYazi(g, ad, hx, hy, ox - 2.8, oy - 2.8, 20, 13, yr)) halkaYazi(g, bh, hx, hy, ox - 2.8, oy - 2.8, 20, 13, yr);
  }
   
  g.save(); g.clip(P); g.lineJoin = 'round'; if (!hal) { g.lineWidth = 19; g.strokeStyle = icCiz; g.stroke(P); g.lineWidth = 15; g.strokeStyle = z1; g.stroke(P); } g.lineWidth = 9; g.strokeStyle = ac; g.stroke(P); g.restore();
  g.lineWidth = 1.2; g.strokeStyle = 'rgba(10,12,16,.7)'; g.lineJoin = 'round'; g.stroke(P);
  if (onB.size > 300) onB.delete(onB.keys().next().value); onB.set(an, c); return c;
}
