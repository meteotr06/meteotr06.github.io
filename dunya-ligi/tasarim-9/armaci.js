/* Dünya Ligi · tasarim-9 · ÖZGÜN ARMA (22 Ara akşam, Opus). Kullanıcı: "forma armalar çok kötü, az ve işlevsiz; benzersiz olmalı, gerçek olmalı" → "PC'de gerçek, telefonda yeni".
   Gerçek kulüp armasına BENZEYEN, hiçbirinin kopyası olmayan arma: kulübün kendi renkleri, adı (halkada, bantta ya da kurdelede) ve baş harfleri.
   Biçim, zemin, simge ve kenar kulübün adından türetilir: her açılışta aynı, kulüpten kulübe farklı. Eski nakış yamaları (21 Ara "logolar çöp") izci yaması gibiydi:
   adı, rengi, harfi yoktu; bunda üçü de var. Kullanım: yayında (telefon) bütün kulüpler; yerelde gerçek logosu olmayan kulüp ve kendi takımımız (Takımını kur > Arma).
   Tuval eşzamanlı çizilir, forma göğsüne de basılır. Ölçüm: _olcum-22ara/karisiklik/arma_ozgun_olc.py */

export const SEKIL = [['yuvarlak', 'Yuvarlak'], ['kalkan', 'Kalkan'], ['yuvarlakDip', 'Yuvarlak dip'], ['sivriDip', 'Sivri dip'], ['tacli', 'Taçlı'], ['oval', 'Oval'], ['rozet', 'Rozet'], ['altigen', 'Altıgen']];
export const ALAN = [['cubuk', 'Çubuklu'], ['yarim', 'Yarım'], ['kusak', 'Kuşaklı'], ['ceyrek', 'Dörtlü'], ['bant', 'Bantlı'], ['duz', 'Düz'], ['v', 'Ok'], ['halka', 'Halkalı']];
export const SIMGE = [['harf', 'Baş harf'], ['top', 'Top'], ['yildiz', 'Yıldız'], ['tac', 'Taç'], ['kule', 'Kule'], ['capa', 'Çapa'], ['simsek', 'Şimşek'], ['kanat', 'Kanat']];
/* 22 Ara 2026 (kullanıcı: "başarıyla açılan armalar"): oyunda kazanılan simgeler. Rakiplerin rastgele armasında YOK (kulupTarif değişmez);
   kilit takim.js'te (motor: sampiyonluk / enUzunSeri). [anahtar, ad, nasıl açılır] */
export const SIMGE_ODUL = [['kupa', 'Kupa', 'Ligi kazan'], ['defne', 'Defne', '5 maç üst üste kazan']];
export const KENAR = [['altin', 'Altın', '#D4AA4F'], ['gumus', 'Gümüş', '#C3CAD3'], ['beyaz', 'Beyaz', '#F3F3EE'], ['koyu', 'Koyu', '#16191E']];
export const HARF = [['duz', 'Düz harf'], ['klasik', 'Klasik harf']];
export const ARMA_W = 200, ARMA_H = 232;

/* ---------- renk ---------- */
const rgb = h => { let s = String(h || '#888888').replace('#', ''); if (s.length === 3) s = [...s].map(c => c + c).join(''); const n = parseInt(s.slice(0, 6), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const hex = a => '#' + a.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const lumi = h => { const [r, g, b] = rgb(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; };
const kontrast = (a, b) => { const x = lumi(a), y = lumi(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const karis = (a, b, t) => { const A = rgb(a), B = rgb(b); return hex(A.map((v, i) => v + (B[i] - v) * t)); };
const ACIK = '#F4F4EF', KOYU = '#15181D';
const yaziRengi = z => (kontrast(z, ACIK) >= kontrast(z, KOYU) ? ACIK : KOYU);
const kenarHex = k => (KENAR.find(x => x[0] === k) || KENAR[0])[2];

/* ---------- kulübün adından: tohum, baş harf, büyük harf ---------- */
const tohum = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const zar = t => () => { t = (t + 0x6D2B79F5) >>> 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const sec = (R, L) => { let u = R() * L.reduce((s, x) => s + x[1], 0); for (const [k, w] of L) if ((u -= w) < 0) return k; return L[L.length - 1][0]; };
const trMi = ad => /[şğıİçöüŞĞÇÖÜ]|spor\b/i.test(String(ad));
export const buyuk = ad => String(ad || '').toLocaleUpperCase(trMi(ad) ? 'tr-TR' : 'en-US');
const KUCUK = new Set(['de', 'del', 'la', 'las', 'los', 'da', 'do', 'das', 'dos', 'di', 'van', 'der', 'den', 'von', 'du', 'le', 'les', 'the', 'of', 'y', 'e', 'i', 'and', 'und', '&', 'al', 'el']);
export function basHarf(ad) {
  const W = String(ad || '').replace(/[.'’"]/g, ' ').split(/[\s\-–/]+/).filter(w => w && !KUCUK.has(w.toLocaleLowerCase('tr-TR')));
  if (!W.length) return '?';
  if (W.length === 1) { const w = W[0]; return buyuk(/^[IJiı]/.test(w) && w.length > 2 ? w.slice(0, 2) : w[0]); }
  return buyuk(W.slice(0, 3).map(w => (/^[A-Z0-9]{2,4}$/.test(w) ? w : w[0])).join('')).slice(0, 4);
}

/* kulübün tarifi: kit deseni zemine geçer (çubuklu forma çubuklu arma), gerisi addan */
const DESEN_ALAN = { 1: 'cubuk', 2: 'cubuk', 3: 'yarim', 4: 'kusak', 5: 'bant', 6: 'halka', 7: 'ceyrek', 8: 'v' };
export function kulupTarif(k) {
  const R = zar(tohum(`${k && k.kulup || ''}|${k && k.ad || ''}`));
  const sekil = sec(R, [['yuvarlak', 26], ['kalkan', 20], ['yuvarlakDip', 13], ['sivriDip', 10], ['tacli', 8], ['oval', 8], ['rozet', 8], ['altigen', 7]]);
  const al = sec(R, [['duz', 30], ['bant', 16], ['kusak', 16], ['ceyrek', 12], ['yarim', 12], ['v', 8], ['cubuk', 6]]);
  const simge = sec(R, [['harf', 46], ['top', 8], ['kule', 9], ['yildiz', 9], ['kanat', 8], ['simsek', 7], ['tac', 7], ['capa', 6]]);
  const kenar = sec(R, [['altin', 45], ['beyaz', 28], ['gumus', 17], ['koyu', 10]]), harf = R() < .55 ? 'duz' : 'klasik', n = R() < .6 ? 5 : 7;
  return { sekil, alan: DESEN_ALAN[k && k.desen] || al, simge, kenar, harf, n };
}
/* kullanıcının seçimi (S.takim.arma) bozuk ya da eksikse kulübün tarifiyle tamamlanır */
export function tarifTam(t, k) {
  const v = kulupTarif(k), o = t || {}, var_ = (L, x) => L.some(y => y[0] === x);
  return { sekil: var_(SEKIL, o.sekil) ? o.sekil : v.sekil, alan: var_(ALAN, o.alan) ? o.alan : v.alan, simge: var_(SIMGE, o.simge) || var_(SIMGE_ODUL, o.simge) ? o.simge : v.simge,
    kenar: var_(KENAR, o.kenar) ? o.kenar : v.kenar, harf: var_(HARF, o.harf) ? o.harf : v.harf, n: [5, 7].includes(o.n) ? o.n : v.n };
}

/* ---------- biçimler (200 x 232 kutuda) ---------- */
const SVG = {
  kalkan: 'M12 16 Q100 4 188 16 L188 100 C188 168 150 204 100 226 C50 204 12 168 12 100 Z',
  yuvarlakDip: 'M14 14 L186 14 L186 136 C186 190 146 224 100 224 C54 224 14 190 14 136 Z',
  sivriDip: 'M14 14 L186 14 L186 160 C186 188 166 197 138 201 C118 204 105 211 100 226 C95 211 82 204 62 201 C34 197 14 188 14 160 Z',
  tacli: 'M20 66 L180 66 L180 132 C180 182 146 208 100 226 C54 208 20 182 20 132 Z',
  rozet: 'M42 10 L158 10 L190 42 L190 168 L100 226 L10 168 L10 42 Z',
  altigen: 'M100 7 L191 57 L191 171 L100 225 L9 171 L9 57 Z',
};
const halkaMi = s => s === 'yuvarlak' || s === 'oval';
const HALKA = { yuvarlak: [100, 116, 93, 93, 27], oval: [100, 116, 82, 106, 25] };   /* cx, cy, rx, ry, halka kalınlığı */
function yol(s) { const p = new Path2D(); if (halkaMi(s)) { const [cx, cy, rx, ry] = HALKA[s]; p.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); } else p.addPath(new Path2D(SVG[s] || SVG.kalkan)); return p; }
function icYol(s) { const p = new Path2D(), [cx, cy, rx, ry, k] = HALKA[s]; p.ellipse(cx, cy, rx - k, ry - k, 0, 0, Math.PI * 2); return p; }
/* bant (ad yazılır) ve simge yeri */
const YER = {
  yuvarlak: { simge: [100, 116, 76] }, oval: { simge: [100, 116, 72] },
  kalkan: { bant: [16, 62], simge: [100, 128, 82] }, yuvarlakDip: { bant: [14, 60], simge: [100, 134, 86] }, sivriDip: { bant: [14, 60], simge: [100, 128, 82] },
  rozet: { bant: [10, 56], simge: [100, 126, 80] }, altigen: { bant: [146, 182], simge: [100, 96, 76] }, tacli: { kurdele: [190, 222], simge: [100, 128, 72] },
};

/* ---------- zemin desenleri (o anki kırpma içinde) ---------- */
function zemin(g, a, r1, r2, ac, n, [x0, y0, x1, y1], p) {
  const w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  g.fillStyle = r1; g.fillRect(x0, y0, w, h); g.fillStyle = r2;
  if (a === 'cubuk') { const s = w / n; for (let i = 1; i < n; i += 2) g.fillRect(x0 + i * s, y0, s, h); }
  else if (a === 'halka') { const s = h / n; for (let i = 1; i < n; i += 2) g.fillRect(x0, y0 + i * s, w, s); }
  else if (a === 'yarim') g.fillRect(cx, y0, w / 2, h);
  else if (a === 'ceyrek') { g.fillRect(cx, y0, w / 2, cy - y0); g.fillRect(x0, cy, w / 2, y1 - cy); }
  else if (a === 'kusak' || a === 'bant' || a === 'v') {
    const serit = (P, kal) => { g.save(); g.lineCap = 'butt'; g.lineJoin = 'miter'; g.strokeStyle = ac; g.lineWidth = kal + 6; g.stroke(P); g.strokeStyle = r2; g.lineWidth = kal; g.stroke(P); g.restore(); };
    const P = new Path2D();
    if (a === 'kusak') { P.moveTo(x0 - 20, y0 - 10); P.lineTo(x1 + 20, y1 + 10); serit(P, 44); }
    else if (a === 'bant') { P.moveTo(x0 - 10, cy); P.lineTo(x1 + 10, cy); serit(P, 40); }
    else { P.moveTo(x0 - 10, y0 + h * .18); P.lineTo(cx, y0 + h * .62); P.lineTo(x1 + 10, y0 + h * .18); serit(P, 34); }
  } else if (a === 'duz' && p) { g.save(); g.strokeStyle = r2; g.lineWidth = 16; g.stroke(p); g.restore(); }
}

/* ---------- yazı ---------- */
const FONT_D = (b, k = 800) => `${k} ${b}px "Big Shoulders Display", Impact, "Arial Narrow", sans-serif`;
/* elips üstünde yazı (üst yarı soldan sağa, alt yarı soldan sağa okunur); sığmazsa küçülür, en küçükte bile sığmazsa false */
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

/* ---------- simgeler (birim kutuda, -1..1) ---------- */
function simgeCiz(g, s, renk, ic, harfMetin, harfTip) {
  const yolu = d => g.fill(new Path2D(d));
  g.fillStyle = renk; g.strokeStyle = renk; g.lineJoin = 'round'; g.lineCap = 'round';
  if (s === 'yildiz') { g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .42 : 1, t = -Math.PI / 2 + (i * Math.PI) / 5; g.lineTo(r * Math.cos(t), r * Math.sin(t) + .06); } g.closePath(); g.fill(); }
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
  else if (s === 'kupa') {   /* şampiyonluk kupası: gövde + kulplar + ayak */
    yolu('M-.56 -.72 H.56 C.56 -.12 .32 .16 .12 .22 V.46 H.36 V.68 H-.36 V.46 H-.12 V.22 C-.32 .16 -.56 -.12 -.56 -.72 Z');
    g.lineWidth = .1; for (const y of [-1, 1]) { g.beginPath(); g.ellipse(y * .62, -.42, .2, .26, 0, y < 0 ? Math.PI * .5 : -Math.PI * .5, y < 0 ? Math.PI * 1.5 : Math.PI * .5); g.stroke(); }
    g.fillStyle = ic; g.beginPath(); g.ellipse(0, -.62, .4, .07, 0, 0, Math.PI * 2); g.fill();
  } else if (s === 'defne') {   /* defne çelengi: iki dal, ortada yıldız */
    g.lineWidth = .06; for (const y of [1, -1]) { g.save(); g.scale(y, 1); g.beginPath(); g.arc(0, .05, .74, .56 * Math.PI, 1.36 * Math.PI); g.stroke();
      for (let i = 0; i < 7; i++) { const t = (.6 + i * .12) * Math.PI; g.save(); g.translate(.74 * Math.cos(t), .05 + .74 * Math.sin(t)); g.rotate(t + Math.PI / 2 - .55); g.beginPath(); g.ellipse(-.12, 0, .17, .065, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
      g.restore(); }
    g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .17 : .4, t = -Math.PI / 2 + (i * Math.PI) / 5; g.lineTo(r * Math.cos(t), r * Math.sin(t) + .06); } g.closePath(); g.fill();
  } else if (s === 'kanat') {
    const sol = 'M-.12 .3 C-.4 -.18 -.72 -.5 -1 -.66 C-.96 -.32 -.86 -.04 -.64 .12 C-.74 .17 -.8 .26 -.82 .34 C-.62 .3 -.47 .33 -.38 .4 C-.44 .46 -.48 .55 -.48 .63 C-.32 .55 -.2 .46 -.1 .4 Z';
    yolu(sol); g.save(); g.scale(-1, 1); yolu(sol); g.restore(); g.beginPath(); g.arc(0, .26, .22, 0, Math.PI * 2); g.fill(); g.fillStyle = ic; g.beginPath(); g.arc(0, .26, .1, 0, Math.PI * 2); g.fill();
  } else {   /* baş harf */
    const m = harfMetin || '?', kl = harfTip === 'klasik'; let b = m.length > 2 ? .9 : m.length > 1 ? 1.15 : 1.5; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (;;) { g.font = kl ? `700 ${b}px Georgia, "Times New Roman", serif` : `900 ${b}px "Big Shoulders Display", Impact, sans-serif`; if (g.measureText(m).width <= 1.7 || b < .4) break; b *= .94; }
    g.fillText(m, 0, kl ? .06 : .08);
  }
}

/* ---------- çizim ---------- */
const onB = new Map();
/* t: {sekil, alan, simge, kenar, harf, n, renk:[r1, r2], ad}; W: piksel genişlik. Dönen tuval W x W*1.16 */
export function armaTuval(t, W = 200) {
  const an = JSON.stringify([t.sekil, t.alan, t.simge, t.kenar, t.harf, t.n, t.renk, t.ad, W]); if (onB.has(an)) return onB.get(an);
  const c = document.createElement('canvas'); c.width = Math.round(W); c.height = Math.round(W * ARMA_H / ARMA_W); const g = c.getContext('2d'), s = W / ARMA_W; g.scale(s, s);
  let [r1, r2] = t.renk || ['#1B4F8F', '#F4F4EF']; if (kontrast(r1, r2) < 1.35) r2 = lumi(r1) > .45 ? '#1B2A4A' : ACIK;
  let ac = kenarHex(t.kenar); if (kontrast(ac, r1) < 1.5) ac = t.kenar === 'altin' ? KOYU : kenarHex('altin');
  const S_ = t.sekil, P = yol(S_), Y = YER[S_] || YER.kalkan, ad = buyuk(t.ad || ''), bh = basHarf(t.ad || '');
  const golge = () => { g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 3; g.shadowOffsetY = 1.2; }, golgeYok = () => { g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0; };
  /* taç (taçlı kalkanın üstünde) */
  if (S_ === 'tacli') { g.save(); g.translate(100, 38); g.scale(48, 34); g.lineWidth = .06; golge(); simgeCiz(g, 'tac', ac, r2); g.restore(); golgeYok(); }
  /* zemin: halkalıda iç daire, kalkanda bütün biçim */
  g.save(); g.clip(halkaMi(S_) ? icYol(S_) : P);
  const [cx, cy] = halkaMi(S_) ? HALKA[S_] : [100, 116], kutu = halkaMi(S_) ? [cx - HALKA[S_][2], cy - HALKA[S_][3], cx + HALKA[S_][2], cy + HALKA[S_][3]] : [0, 0, ARMA_W, ARMA_H];
  zemin(g, t.alan, r1, r2, ac, t.n || 5, kutu, halkaMi(S_) ? icYol(S_) : P);
  /* simge: desenli zeminde yuvarlak madalyon içinde, düz zeminde doğrudan */
  const [sx, sy, sb] = Y.simge, madalyon = t.alan !== 'duz';
  if (madalyon) { const rr = sb * .52; golge(); g.beginPath(); g.arc(sx, sy, rr, 0, Math.PI * 2); g.fillStyle = ACIK; g.fill(); golgeYok(); g.lineWidth = 4; g.strokeStyle = ac; g.stroke(); g.lineWidth = 1.4; g.strokeStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.arc(sx, sy, rr + 2.4, 0, Math.PI * 2); g.stroke(); }
  const zr = madalyon ? ACIK : r1, sr = [r1, r2, KOYU].find(x => kontrast(x, zr) >= 2.4) || yaziRengi(zr), ic = sr === r1 ? (kontrast(r2, sr) >= 2 ? r2 : ACIK) : (kontrast(r1, sr) >= 2 ? r1 : ACIK);
  g.save(); g.translate(sx, sy); const k = madalyon ? sb * .36 : sb * .5; g.scale(k, k); if (!madalyon) golge(); simgeCiz(g, t.simge, sr, ic, bh, t.harf); g.restore(); golgeYok();
  /* bant: kalkanlarda ad */
  if (Y.bant) { const [b0, b1] = Y.bant, bz = madalyon || t.alan === 'duz' ? r2 : KOYU; g.fillStyle = bz; g.fillRect(0, b0, ARMA_W, b1 - b0); g.fillStyle = ac; g.fillRect(0, b0 - 1.5, ARMA_W, 3); g.fillRect(0, b1 - 1.5, ARMA_W, 3);
    const yr = yaziRengi(bz), en = S_ === 'rozet' ? 128 : S_ === 'altigen' ? 160 : 150; g.font = FONT_D(15); const sigmaz = g.measureText(ad).width > en / .8; duzYazi(g, sigmaz ? bh : ad, 100, (b0 + b1) / 2, en, 30, 15, yr); }
  g.restore();
  /* halka ve ad */
  if (halkaMi(S_)) {
    const [hx, hy, rx, ry, kk] = HALKA[S_], hr = madalyon ? KOYU : r2, hz = kontrast(hr, r1) < 1.3 ? KOYU : hr;
    const HY = new Path2D(); HY.addPath(P); HY.addPath(icYol(S_)); g.fillStyle = hz; g.fill(HY, 'evenodd');   /* halka: dış ile iç arası (içteki zemin silinmez) */
    g.lineWidth = 3; g.strokeStyle = ac; g.stroke(icYol(S_));
    const yr = yaziRengi(hz) === ACIK ? (kontrast(ac, hz) >= 3 && t.kenar !== 'beyaz' ? ac : ACIK) : KOYU, orta = [rx - kk / 2, ry - kk / 2];
    if (!halkaYazi(g, ad, hx, hy, orta[0], orta[1], 24, 13, yr)) halkaYazi(g, bh, hx, hy, orta[0], orta[1], 24, 13, yr);
    g.fillStyle = yr; for (const t_ of [Math.PI / 2, Math.PI / 2 - .34, Math.PI / 2 + .34]) { const x = hx + orta[0] * Math.cos(t_), y = hy + orta[1] * Math.sin(t_), r = t_ === Math.PI / 2 ? 5.2 : 3.2; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4 - Math.PI / 2, u = i % 2 ? r * .42 : r; g.lineTo(x + u * Math.cos(q), y + u * Math.sin(q)); } g.closePath(); g.fill(); }
  }
  /* parlaklık ve kenar */
  g.save(); g.clip(P); const pr = g.createLinearGradient(0, 0, 0, ARMA_H); pr.addColorStop(0, 'rgba(255,255,255,.2)'); pr.addColorStop(.42, 'rgba(255,255,255,0)'); pr.addColorStop(.75, 'rgba(0,0,0,0)'); pr.addColorStop(1, 'rgba(0,0,0,.16)'); g.fillStyle = pr; g.fillRect(0, 0, ARMA_W, ARMA_H); g.restore();
  g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = 'rgba(12,14,18,.92)'; g.stroke(P); g.lineWidth = 5; g.strokeStyle = ac; g.stroke(P);
  /* kurdele: taçlıda ad, kalkanın altından taşar */
  if (Y.kurdele) { const [k0, k1] = Y.kurdele, kz = r2 === ACIK || lumi(r2) > .8 ? r2 : karis(r2, '#000', .05), ky = karis(kz, '#000', .35);
    g.fillStyle = ky; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(100 + d * 78, k0 + 10); g.lineTo(100 + d * 98, k0 + 6); g.lineTo(100 + d * 90, (k0 + k1) / 2 + 6); g.lineTo(100 + d * 98, k1 + 6); g.lineTo(100 + d * 78, k1 + 2); g.closePath(); g.fill(); }
    const K_ = new Path2D(`M14 ${k0} Q100 ${k0 + 12} 186 ${k0} L186 ${k1 - 4} Q100 ${k1 + 8} 14 ${k1 - 4} Z`); golge(); g.fillStyle = kz; g.fill(K_); golgeYok(); g.lineWidth = 2.5; g.strokeStyle = ac; g.stroke(K_);
    const yr = yaziRengi(kz), y_ = (k0 + k1) / 2 + 4; g.font = FONT_D(12); const sigmaz = g.measureText(ad).width > 150 / .8; duzYazi(g, sigmaz ? bh : ad, 100, y_, 150, 22, 12, yr); }
  if (onB.size > 300) onB.delete(onB.keys().next().value); onB.set(an, c); return c;
}
