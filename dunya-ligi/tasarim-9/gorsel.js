 
import { HAT, K, S, anlik, esc, lum, renkFark, sampiyonluk } from './motor.js?v=256832584814684';
import { YAYIN } from './yayin.js?v=256832584814684';
import { paketOku } from './c/logo-paketi.js?v=256832584814684';
import { ARMA_H, ARMA_W, armaTuval, kulupTarif, tarifTam, ayriSimge } from './armaci.js?v=256832584814684';

const im = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
const [TABAN, PARCA, SAHA_IZ] = await Promise.all([im('kumas/forma-taban.webp'), im('kumas/forma-parca.webp'), fetch('gercek/saha.json').then(r => r.json())]);


const ORGU = await im('kumas/orgu.webp').catch(() => null), ORGU_OLCEK = 0.5, ORGU_GUC = 0.2;    
let orguV = null;
const bitir = (u) => { let r; do r = u.next(); while (!r.done); return r.value; };
function orguUygula(g) { return bitir(orguUret(g)); }
function* orguUret(g) {
  if (!ORGU) return;
  if (!orguV) { const [c, k] = tuval(FW, FH), p = k.createPattern(ORGU, 'repeat'); p.setTransform(new DOMMatrix().scale(ORGU_OLCEK)); k.fillStyle = p; k.fillRect(0, 0, FW, FH); const d = k.getImageData(0, 0, FW, FH).data; orguV = new Float32Array(FW * FH); for (let i = 0; i < orguV.length; i++) orguV[i] = d[i * 4] / 255; }
  const v = g.getImageData(0, 0, FW, FH), d = v.data;
  for (let i = 0, j = 0; i < d.length; i += 4, j++) { if (!(j & 16383)) yield; if (!d[i + 3]) continue; const f = 1 + ORGU_GUC * (2 * orguV[j] - 1); for (let k = 0; k < 3; k++) d[i + k] = Math.max(0, Math.min(255, Math.round(d[i + k] * f))); }    
  g.putImageData(v, 0, 0);
}
await Promise.race([Promise.all([document.fonts.load('900 60px "Big Shoulders"', 'ĞŞİ8A'), document.fonts.load('800 24px "Big Shoulders"', 'ĞŞİ8A'), document.fonts.load('900 60px "Big Shoulders Display"', 'ĞŞİ8'), document.fonts.load('700 14px "Plus Jakarta Sans"', 'ĞŞİ')]), new Promise(r => setTimeout(r, 1500))]).catch(() => 0);

 
export function iz(x, y, ad = 'saha-dik') { const m = SAHA_IZ[ad], q = m[2][0] * x + m[2][1] * y + m[2][2]; return [(m[0][0] * x + m[0][1] * y + m[0][2]) / q, (m[1][0] * x + m[1][1] * y + m[1][2]) / q, 1 / q]; }



export const FDESEN = [['duz', 'Düz', 0], ['cubuk', 'Çubuklu', 1], ['ince', 'İnce çizgili', 2], ['yarim', 'Yarım', 3], ['kusak', 'Kuşak', 4], ['bant', 'Göğüs bandı', 5], ['halka', 'Halkalı', 6], ['ceyrek', 'Dörtlü', 7], ['v', 'V bandı', 8], ['orta', 'Orta şerit', 10], ['omuz', 'Omuz', 11], ['ikiz', 'İkiz şerit', 10], ['yatay', 'İnce yatay', 6], ['dama', 'Damalı', 7], ['gecis', 'Geçişli', 3], ['kenar', 'Yan şeritler', 1]];
 
export const FORMA_DESEN = ['Düz', 'Çubuklu', 'İnce çizgili', 'Yarım', 'Çapraz', 'Göğüs bandı', 'Halkalı', 'Dörtlü', 'V', 'Renkli kol', 'Orta şerit', 'Omuz'];
const ESKI_DS = ['duz', 'cubuk', 'ince', 'yarim', 'kusak', 'bant', 'halka', 'ceyrek', 'v', 'duz', 'orta', 'omuz'];
const KULUP_DESEN = [3, 1, 1, 1, 1, 0, 5, 9, 11, 0, 8, 10, 1, 0, 3, 0, 1, 10];
const FW = TABAN.width / 2, FH = TABAN.height, rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const oku = (i, x, y, w, h, W = w, H = h) => { const [, g] = tuval(W, H); g.drawImage(i, x, y, w, h, 0, 0, W, H); return g.getImageData(0, 0, W, H).data; };
const kumas = [0, 1].map(i => oku(TABAN, i * FW, 0, FW, FH)), parca = [0, 1].map(i => oku(PARCA, i * FW, 0, FW, FH));
 
const golge = [0, 1].map(i => { const [c, g] = tuval(FW, FH), d = g.createImageData(FW, FH), k = kumas[i]; for (let p = 0; p < d.data.length; p += 4) { const s = k[p] / 255 * 1.15; d.data[p + 3] = Math.max(0, Math.min(255, (1 - Math.pow(s, 1.25)) * 290)); } g.putImageData(d, 0, 0); return c; });
 
const coz = (r, R) => (r === '1' ? R[0] : r === '2' ? R[1] : r || null);
export const FM_VARSAYILAN = { desen: 'duz', n: 5, govde: '1', dr: '2', kol: null, yaka: '2', manset: '2', yan: null };
export function formaP(fm, R) { const f = { ...FM_VARSAYILAN, ...fm }; return { desen: FDESEN.some(d => d[0] === f.desen) ? f.desen : 'duz', n: [3, 5, 7, 9].includes(f.n) ? f.n : 5, govde: coz(f.govde, R) || R[0], dr: coz(f.dr, R) || R[1], kol: f.kol == null ? null : coz(f.kol, R), yaka: coz(f.yaka, R) || R[1], manset: coz(f.manset, R) || R[1], yan: f.yan ? coz(f.yan, R) : null, ...(f.yt ? { yt: f.yt } : {}), ...(f.dk != null ? { dk: f.dk } : {}) }; }
 
export const eskidenFm = ds => ({ ...FM_VARSAYILAN, desen: ESKI_DS[ds] || 'duz', kol: ds === 9 ? '2' : null });
export function pKit(p) { const d = FDESEN.find(x => x[0] === p.desen) || FDESEN[0], kr = !!p.kol && gozFark(p.kol, p.govde) >= 18, ds = d[2] === 0 && kr ? 9 : d[2]; return { a: p.govde, b: d[2] === 0 ? (kr ? p.kol : p.yaka) : p.dr, ds, p }; }


const FORMA_GERCEK = await fetch('forma-2627.json', { cache: 'no-cache' }).then(r => (r.ok ? r.json() : {})).catch(() => ({}));


 
const HRT = (YAYIN ? null : await fetch('forma-harita.json', { cache: 'no-cache' }).then(r => (r.ok ? r.json() : null)).catch(() => null)) || { F: {}, K: {} };
 
const VEK = (YAYIN ? null : await fetch('forma-vektor.json', { cache: 'no-cache' }).then(r => (r.ok ? r.json() : null)).catch(() => null)) || {}, vekB = new Map();
function vekOku(an, arka, W, H, kol = 0) {  
  const k = `${an}|${arka ? 1 : 0}|${W}|${kol}`; if (vekB.has(k)) return vekB.get(k); const v = VEK[an], [, g] = tuval(W, H), renk = h => css(kumasRenk(h)); g.setTransform(arka ? -W / 540 : W / 540, 0, 0, H / 624, arka ? W : 0, 0);
  for (const [r, yol, on] of v.c) { if (on === 1 ? arka : on === 2 ? !kol : on === 3 && !arka) continue; if (Array.isArray(r)) { const q = g.createLinearGradient(0, r[2], 0, r[3]); q.addColorStop(0, renk(r[0])); q.addColorStop(1, renk(r[1])); g.fillStyle = q; } else g.fillStyle = renk(r); g.fill(new Path2D(yol)); }
  const d = g.getImageData(0, 0, W, H).data; if (vekB.size > 40) vekB.delete(vekB.keys().next().value); vekB.set(k, d); return d;
}
const HW = 38, HH = 53, harC = new Map();
function harCoz(an) {
  if (harC.has(an)) return harC.get(an); const f = HRT.F[an]; let o = null;
  if (f) { const ix = new Uint8Array(HW * HH); let y = 0; for (const s of f.m ? f.m.split('/') : ['a38*53']) { const [t, n = 1] = s.split('*'), sat = []; for (const [, h, k] of t.matchAll(/([a-z])(\d*)/g)) for (let i = 0; i < (+k || 1); i++) sat.push(h.charCodeAt(0) - 97); for (let i = 0; i < +n; i++) ix.set(sat, HW * y++); } o = { f, ix, pal: f.r.map(kumasRenk) }; }
  harC.set(an, o); return o;
}
 
const harB = new Map();
function harBuyuk(an, S) {
  const k = an + S; if (harB.has(k)) return harB.get(k); const H = harCoz(an); if (!H) return null;
  const W = HW * S, Y = HH * S, d = new Uint8ClampedArray(W * Y * 3), n = H.pal.length, p = new Float32Array(n), bs = t => [(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t * t + 4) / 6, (-3 * t ** 3 + 3 * t * t + 3 * t + 1) / 6, t ** 3 / 6], T = Array.from({ length: S }, (_, i) => { const u = (i + .5) / S - .5; return [u < 0 ? -1 : 0, bs(u < 0 ? u + 1 : u)]; });
  for (let y = 0; y < Y; y++) { const yy = (y / S) | 0, [oy, wy] = T[y % S]; for (let x = 0; x < W; x++) { const xx = (x / S) | 0, [ox, wx] = T[x % S]; let ilk = -1, tek = true; p.fill(0);
    for (let a = 0; a < 4; a++) { const r = Math.max(0, Math.min(HH - 1, yy + oy + a - 1)) * HW; for (let b = 0; b < 4; b++) { const c = H.ix[r + Math.max(0, Math.min(HW - 1, xx + ox + b - 1))]; if (ilk < 0) ilk = c; else if (c !== ilk) tek = false; p[c] += wy[a] * wx[b]; } }
    const j = (y * W + x) * 3; if (tek) { const c = H.pal[ilk]; d[j] = c[0]; d[j + 1] = c[1]; d[j + 2] = c[2]; continue; }
    let t = 0, r = 0, g = 0, m = 0; for (let c = 0; c < n; c++) if (p[c]) { const w = p[c] ** 7; t += w; r += w * H.pal[c][0]; g += w * H.pal[c][1]; m += w * H.pal[c][2]; } d[j] = r / t; d[j + 1] = g / t; d[j + 2] = m / t; } }
  const o = { W, Y, d }; if (harB.size > 70) harB.delete(harB.keys().next().value); harB.set(k, o); return o;
}
 
const vekAna = vk => (typeof vk.c[0][0] === 'string' ? vk.c[0][0] : vk.c[0][0][0]);
export function kulupKit(id, dep = 0) { const an = (HRT.K[id] || [])[dep ? 1 : 0], va = `${id}|${dep ? 1 : 0}`, vk = VEK[va], H = (an && harCoz(an)) || (vk ? { f: { r: [vekAna(vk)] } } : null); if (!H) return null;   const f = vk ? { ...H.f, y: vk.y || H.f.y, s: vk.s || null, k: null, v: vk.v || 0, so: vk.so || (vk ? null : H.f.so), co: vk.co || (vk ? null : H.f.co) } : H.f; return pKit({ desen: FDESEN[f.d | 0] ? FDESEN[f.d | 0][0] : 'duz', n: f.n || 5, govde: f.r[0], dr: f.b || f.r[1] || f.y || f.r[0], kol: f.k || null, yaka: f.y || f.r[0], manset: f.s || f.k || f.y || f.r[0], yan: null, yt: f.v ? 'v' : 'bisiklet', dk: 0, harita: an || null, ...(vk ? { vek: va } : {}), ...(f.so ? { sort: f.so } : {}), ...(f.co ? { corap: f.co } : {}) }); }
 
export function kulupFormaUrl(id, dep = 0, w = 200) { const kt = kulupKit(id, dep); if (!kt) return null; const an = `kf|${id}|${dep}|${w}`; if (onbellek.has(an)) return onbellek.get(an); const [c, g] = tuval(FW, FH); g.drawImage(govdeCiz(kt, 0, FW, FH), 0, 0); yakaCiz(g, kt, kt.p.yt); orguUygula(g); const h = Math.round(FH * w / FW), [s, z] = tuval(w, h); z.imageSmoothingQuality = 'high'; z.drawImage(c, 0, 0, w, h); const u = s.toDataURL('image/webp', .9); if (onbellek.size > 260) onbellek.delete(onbellek.keys().next().value); onbellek.set(an, u); return u; }
 
export const kendiKit = dep => { const k = K[S.biz], g = k.giy; k.giy = null; try { return dep ? depKit(S.biz) : kit(S.biz); } finally { k.giy = g; } };
export const haritaVar = id => (id ? !!HRT.K[id] : Object.keys(HRT.K).length > 0);
 
const logB = new Map(), logoAl = u => { if (!logB.has(u)) logB.set(u, new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = u; })); return logB.get(u); };
export async function kulupFormaTuval(cv, id, { w = FW, dep = 0, arka = false, no = 0, ad = '', dil = 'tr' } = {}) {
  const kt = kulupKit(id, dep) || kulupKit(id); if (!kt) return; const is = cv._is = (cv._is || 0) + 1, u = !arka && logoYol(id), im = u ? await logoAl(u) : null; if (cv._is !== is) return;
  const [c, g] = tuval(FW, FH), ar = arka ? 1 : 0; g.drawImage(govdeCiz(kt, ar, FW, FH), 0, 0); if (!ar) yakaCiz(g, kt, kt.p.yt); orguUygula(g); const [t, h] = tuval(FW, FH);
  if (ar && no) { const [renk, kon] = baskiRengi(kt, null, 1); if (ad) yaz(h, ad.toLocaleUpperCase(dil === 'en' ? 'en-US' : 'tr-TR'), FW / 2, 138, 54, renk, kon, 232, 9); yaz(h, String(no), FW / 2, ad ? 282 : 262, ad ? 226 : 268, renk, kon, 250); }
  if (im) { const o = Math.min(60 / im.width, 60 / im.height), a = im.width * o, b = im.height * o; h.save(); h.shadowColor = 'rgba(0,0,0,.28)'; h.shadowBlur = 2; h.shadowOffsetY = 1; h.imageSmoothingQuality = 'high'; h.drawImage(im, 362 - a / 2, 160 - b / 2, a, b); h.restore(); }
  h.globalCompositeOperation = 'source-atop'; h.globalAlpha = .9; h.drawImage(golge[ar], 0, 0); g.drawImage(t, 0, 0);
  const y = Math.round(FH * w / FW), z = cv.getContext('2d'); if (cv.width !== w || cv.height !== y) { cv.width = w; cv.height = y; } z.clearRect(0, 0, w, y); z.imageSmoothingQuality = 'high'; z.drawImage(c, 0, 0, w, y);
}
 
export function haritaTuval(kt) { const an = kt && kt.p && kt.p.harita; if (kt && kt.p && VEK[kt.p.vek]) { const o = vekOku(kt.p.vek, 0, 540, 624), [c, g] = tuval(304, 604 * 304 / 300 | 0), [q, z] = tuval(540, 624); z.putImageData(new ImageData(new Uint8ClampedArray(o), 540, 624), 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(q, 120, 14, 300, 596, 0, 0, c.width, c.height); return c; } const b = an && harBuyuk(an, 8); if (!b) return null; const [c, g] = tuval(b.W, b.Y), d = g.createImageData(b.W, b.Y); for (let i = 0, j = 0; j < d.data.length; i += 3, j += 4) { d.data[j] = b.d[i]; d.data[j + 1] = b.d[i + 1]; d.data[j + 2] = b.d[i + 2]; d.data[j + 3] = 255; } g.putImageData(d, 0, 0); return c; }
 
const dokunulmadi = k => !k.fm || JSON.stringify(k.fm) === JSON.stringify(eskidenFm(k.forma ?? 9));
export function kit(ki, kl = false) {
  if (!kl && ki === S.biz && K[ki].giy) { const h = kulupKit(K[ki].giy); if (h) return h; }  
  if (!kl && K[ki].kulup && (ki !== S.biz || dokunulmadi(K[ki]))) { const h = kulupKit(K[ki].kulup); if (h) return h; }
  if (!kl && ki === S.biz && K[ki].fm) return pKit(formaP(K[ki].fm, K[ki].renk));
  const gf = !kl && ki !== S.biz && K[ki].kulup && FORMA_GERCEK[K[ki].kulup]; if (gf && gf.fm) return pKit(formaP(gf.fm, K[ki].renk));
  const [a, b] = K[ki].renk, ds = ki === S.biz ? K[ki].forma ?? 9 : K[ki].desen ?? KULUP_DESEN[ki % 18];
  if (!kl) return { a, b, ds }; const A = KALECI.slice().sort((x, y) => Math.min(renkFark(y, a), renkFark(y, b)) - Math.min(renkFark(x, a), renkFark(x, b)))[0]; return { a: A, b: '#15191d', ds: 0 };
}
 
export const YAKA_TIP = [['bisiklet', 'Bisiklet yaka'], ['v', 'V yaka'], ['polo', 'Polo yaka']], DOKU_TIP = ['Düz', 'Ok ucu', 'Çapraz', 'İnce şerit', 'Üçgen'];
const adTohum = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return (h ^ (h >>> 13)) >>> 0; };
export const formaYT = (ki, kt) => ekParca(ki, kt);
const ekParca = (ki, kt) => { const p = kt.p || {}, k = K[ki], kay = p.harita || (k && ki !== S.biz && k.kulup && FORMA_GERCEK[k.kulup]); if (kay || !k) return { yt: p.yt || 'bisiklet', dk: p.dk || 0 }; const h = adTohum(`${k.kulup || ''}|${k.ad}`); return { yt: p.yt || ['bisiklet', 'v', 'bisiklet', 'polo', 'v'][h % 5], dk: p.dk != null ? p.dk : (h >>> 5) % 5 }; };
export const parcaKit = kt => kt.p || { desen: ESKI_DS[kt.ds] || 'duz', n: 5, govde: kt.a, dr: kt.b, kol: kt.ds === 9 ? kt.b : null, yaka: kt.b, manset: kt.b, yan: null };
const KALECI = ['#c8dc3a', '#f07d2e', '#25a7b8', '#8f9aa3', '#c9418a', '#7b5bd0'];
 
const PAY = { 1: .56, 3: .51, 4: .28, 6: .51, 7: .52 }, labB = {};
export const ESIK = 28;
const lab = h => labB[h] || (labB[h] = (() => { const [r, g, b] = rgb(h).map(v => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }), f = t => (t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116), x = f((.4124 * r + .3576 * g + .1805 * b) / .95047), y = f(.2126 * r + .7152 * g + .0722 * b), z = f((.0193 * r + .1192 * g + .9505 * b) / 1.08883); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; })());
export const gozFark = (a, b) => { const x = lab(a), y = lab(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
const renkler = k => (PAY[k.ds] ? [k.a, k.b] : [k.a]);
export const formaFark = (k, l) => Math.min(...renkler(k).flatMap(x => renkler(l).map(y => gozFark(x, y))));

 
export function depOneri(ki) {
  const H = kit(ki), { a, b } = H, ac = lum(a) > lum(b) ? a : b, ky = ac === a ? b : a, tek = PAY[H.ds] ? 9 : H.ds, can = [a, b].find(x => { const [, u, v] = lab(x); return Math.hypot(u, v) > 25; }) || a;
  const L = [['Renkler yer değişir', b, a, tek, 4], ['Açık zemin', '#F5F7F7', lum(can) > .72 ? ky : can, 11, 3], ['Koyu zemin', '#14171A', lum(can) < .05 ? ac : can, 5, 3], ['Koyu kulüp rengi', koyult(can, -.62), ac, 9, 1.5], ['Açık kulüp rengi', koyult(can, .62), ky, 8, 1], ['Gök', '#7CC7EE', '#12306B', 10, 0], ['Sarı', '#F6D13A', '#14171A', 9, 0], ['Mercan', '#FF6F59', '#14171A', 11, 0], ['Gri', '#9AA6AB', '#14171A', 5, 0]]
    .map(([ad, x, y, ds, ek]) => { const k = { a: x, b: y, ds, ad }; k.fark = formaFark(H, k); k.n = K.filter((t, i) => i !== ki && formaFark(kit(i), k) >= ESIK).length; k.puan = k.n * .5 + ek + Math.min(0, gozFark(x, y) - 30) * .4; return k; }).filter(k => k.fark >= ESIK).sort((x, y) => y.puan - x.puan);
  const R = []; for (const k of L) if (R.length < 3 && R.every(q => gozFark(q.a, k.a) >= 22)) R.push(k); return R.length ? R : [{ a: lum(a) > .4 ? '#14171A' : '#F5F7F7', b: ky, ds: 0, ad: 'Düz', n: 0, fark: 99, puan: 0 }];
}
const koyult = (h, k) => '#' + rgb(h).map(v => Math.round(Math.max(0, Math.min(255, k < 0 ? v * (1 + k) : v + (255 - v) * k))).toString(16).padStart(2, '0')).join('').toUpperCase();
const depB = new Map();
export function depKit(ki) { const gy = ki === S.biz && K[ki].giy && kulupKit(K[ki].giy, 1); if (gy && formaFark(kit(ki), gy) >= ESIK) return gy; const d = ki === S.biz && K[ki].dep; if (d) return { a: d.a, b: d.b, ds: d.ds }; const hd = K[ki].kulup && (ki !== S.biz || dokunulmadi(K[ki])) && kulupKit(K[ki].kulup, 1); if (hd && formaFark(kit(ki), hd) >= ESIK) return hd; const an = [ki, K.map(k => k.renk).join(), K[S.biz].forma].join(); if (!depB.has(an)) { if (depB.size > 60) depB.clear(); depB.set(an, depOneri(ki)[0]); } return depB.get(an); }


const macB = new Map();
 
const MAC_ESIK = 45;
export function macKiti(ev, dep) {
  const e = kit(ev), d = kit(dep), r = depKit(dep), an = JSON.stringify([e, d, r.a, r.b, r.ds]); if (macB.has(an)) return macB.get(an); const [a, b] = [d.a, d.b], duz = (x, y) => ({ a: x, b: y, ds: 9 });
  const L = [...(dep === S.biz ? [r, d] : [d, r]), ...depOneri(dep), { a: b, b: a, ds: d.ds }, duz(a, b), duz(b, a), duz('#f1f3f1', lum(a) > .6 ? b : a), duz('#1a2026', lum(a) < .03 ? b : a), duz('#3aa0dc', '#f1f3f1'), duz('#f2c230', '#1a2026')];
  const R = [e, L.find(k => formaFark(e, k) >= MAC_ESIK) || L.slice().sort((x, y) => formaFark(e, y) - formaFark(e, x))[0]], al = []; R.kl = [0, 1].map(s => { const u = x => Math.min(...[...R.flatMap(renkler), ...al].map(y => gozFark(x, y))), c = KALECI.slice().sort((x, y) => u(y) - u(x))[0]; al.push(c); return { a: c, b: '#15191d', ds: 0 }; });
  if (macB.size > 80) macB.clear(); macB.set(an, R); return R;
}
 
export function macRenk(ev, dep) {
  const G = macKiti(ev, dep).map(k => { const r = [k.a, k.b].filter(x => lum(x) > .045); return r.length ? r : ['#e9eef6']; }), C = G[0].flatMap(x => G[1].map(y => [x, y]));  
  return C.find(([x, y]) => gozFark(x, y) >= ESIK) || [G[0][0], gozFark(G[0][0], '#e9eef6') >= ESIK ? '#e9eef6' : '#ff6b6b'];
}
 
const katB = {}, KAT = (ar, W, H) => katB[[ar, W]] || (katB[[ar, W]] = bitir(katUret(ar, W, H)));
function* katUret(ar, W, H) {
  const t = W === FW ? kumas[ar] : oku(TABAN, ar * FW, 0, FW, FH, W, H), p = W === FW ? parca[ar] : oku(PARCA, ar * FW, 0, FW, FH, W, H), n = W * H;
  const ss = new Float32Array(n), ek = new Float32Array(n), al = new Uint8Array(n), kl = new Uint8Array(n), yk = new Uint8Array(n), mn = new Uint8Array(n), yn = new Uint8Array(n), dx = new Float32Array(n), dy = new Float32Array(n), ex = new Float32Array(n), ey = new Float32Array(n), ix = [];
  const bw = Math.max(8, Math.round(W / 9)), bh = Math.max(8, Math.round(H * bw / W)), [bc, bg] = tuval(bw, bh); bg.imageSmoothingQuality = 'high'; bg.drawImage(TABAN, ar * FW, 0, FW, FH, 0, 0, bw, bh);
  const [, ug] = tuval(W, H); ug.imageSmoothingQuality = 'high'; ug.drawImage(bc, 0, 0, W, H); const L = ug.getImageData(0, 0, W, H).data, r = Math.max(1, Math.round(W / 60)), KUV = 12;    
  for (let i = 0; i < n; i++) { if (!(i & 8191)) yield; const j = i * 4; if (!t[j + 3]) continue; const s = t[j] / 255 * 1.15; ss[i] = Math.pow(s, 1.25); ek[i] = Math.max(0, s - .93) * 140 + 5 * (1 - s); al[i] = t[j + 3]; kl[i] = p[j]; yk[i] = p[j + 1]; mn[i] = p[j + 2]; ix.push(i);
    const x = i % W, y = (i / W) | 0, xa = Math.max(0, x - r), xb = Math.min(W - 1, x + r), ya = Math.max(0, y - r), yb = Math.min(H - 1, y + r);
    dx[i] = (L[(y * W + xb) * 4] - L[(y * W + xa) * 4]) / 255 * KUV; dy[i] = (L[(yb * W + x) * 4] - L[(ya * W + x) * 4]) / 255 * KUV;
      const o0 = i * 4, al4 = (k) => (t[k * 4 + 3] > 200 ? L[k * 4] : L[o0]); ex[i] = (al4(y * W + xb) - al4(y * W + xa)) / 255 * KUV; ey[i] = (al4(yb * W + x) - al4(ya * W + x)) / 255 * KUV; }
  

  const bant = W * .052, y0 = Math.round(H * .3), y1 = Math.round(H * .34), EL = new Float32Array(H).fill(NaN), ER = new Float32Array(H).fill(NaN), YS = Math.max(2, Math.round(H / 90)), kap = (sat, x) => (x < 0 || x >= W ? 0 : Math.min(1, t[(sat + x) * 4 + 3] / 255) * (1 - p[(sat + x) * 4] / 255));
  for (let y = y0; y < H; y++) { const sat = y * W, gv = x => t[(sat + x) * 4 + 3] > 40 && p[(sat + x) * 4] < 128, m = W >> 1; if (!gv(m)) continue; let a = m, b = m; while (a > 0 && gv(a - 1)) a--; while (b < W - 1 && gv(b + 1)) b++;
    let sa = 0, sb = 0; for (let k = -3; k <= 2; k++) { sa += kap(sat, a + k); sb += kap(sat, b - k); } EL[y] = a + 3 - sa; ER[y] = b - 2 + sb; }
  yield; for (let y = y0; y < H; y++) { if (EL[y] !== EL[y]) continue; let ua = 0, ub = 0, na = 0, nb = 0; for (let k = Math.max(y0, y - YS); k <= Math.min(H - 1, y + YS); k++) { if (EL[k] !== EL[k]) continue; if (Math.abs(EL[k] - EL[y]) <= 4) { ua += EL[k]; na++; } if (Math.abs(ER[k] - ER[y]) <= 4) { ub += ER[k]; nb++; } }
    const ea = ua / na, eb = ub / nb, u = Math.min(1, (y - y0) / Math.max(1, y1 - y0)), w = bant * u * u * (3 - 2 * u), sat = y * W;
    for (let x = Math.max(0, Math.floor(ea) - 2); x <= Math.min(W - 1, Math.ceil(eb) + 2); x++) { const d = Math.min(x + .5 - ea, eb - x - .5); yn[sat + x] = Math.round(Math.max(0, Math.min(1, w - d + .5)) * Math.min(1, w) * (p[(sat + x) * 4] < 128) * 255); } }
   
  const px = new Float32Array(n), py = new Float32Array(n), sk = W / FW, orta = FW / 2; { let h0 = 0; const HW = new Float32Array(H); for (let y = 0; y < H; y++) if (EL[y] === EL[y]) { HW[y] = (ER[y] - EL[y]) / 2 / sk; h0 = h0 || HW[y]; } for (let y = 0; y < H; y++) if (!HW[y]) HW[y] = h0; { let yl = H - 1; while (yl > 0 && EL[yl] !== EL[yl]) yl--; const yb = Math.max(1, yl - Math.round(34 * sk)); for (let y = yb; y < H; y++) HW[y] = HW[yb]; } for (let t_ = 0; t_ < 3; t_++) for (let y = 1; y < H - 1; y++) HW[y] = (HW[y - 1] + HW[y] + HW[y + 1]) / 3;
    const ux = -.249, uy = .968, SIN = Math.asin(.93); let sa_ = 0; for (const i of ix) { if (!(++sa_ & 8191)) yield; const x = (i % W) / sk + dx[i], yy = (i / W) | 0, y = yy / sk + dy[i], g = x < orta ? -1 : 1; if (p[i * 4] > 127 || p[i * 4 + 2] > 127) { const X = (g < 0 ? x : FW - x) - 100, Y = y - 80; px[i] = orta + g * (150 - (X * uy - Y * ux) * 1.0); py[i] = 80 + X * ux + Y * uy; } else { const u = Math.max(-1, Math.min(1, (x - orta) / HW[yy])); px[i] = orta + 150 * Math.asin(u * .93) / SIN; py[i] = y; } } }
  return { ss, ek, al, kl, yk, mn, yn, px, py, ex, ey, ix: Int32Array.from(ix) }; }
 
 
const GOVDEDE = new Set(['bant', 'v', 'kusak', 'orta', 'ikiz', 'kenar']);
const mB = new Map();
function MASKE(P, ar, W, H) { return bitir(maskeUret(P, ar, W, H)); }
function* maskeUret(P, ar, W, H) {
  const an = [P.desen, P.n, ar, W].join(); if (mB.has(an)) return mB.get(an); const { px, py, kl, mn, ix } = KAT(ar, W, H), s = W / FW, q = new Uint8Array(W * H), sx = ar ? -1 : 1, cx = FW / 2, n = P.n || 5;
  const c = d => (d * s >= .5 ? 0 : d * s <= -.5 ? 1 : .5 - d * s), tri = (v, per) => Math.abs(v / per - Math.round(v / per)) * per, kare = (v, per) => Math.max(-1, Math.min(1, Math.sin(Math.PI * v / per) * per / Math.PI * s));
  const F = {
    duz: () => 0,
    cubuk: x => { const pr = 330 / n; return c(tri(x - cx, pr) - pr / 4); },
    ince: x => c(tri(x - cx + 15, 30) - 2.2),
    yarim: x => c((cx - x) * sx),
    kusak: (x, y) => { const X = cx + (x - cx) * sx, ux = 330, uy = 590; return c(Math.abs(((X - (cx - 175)) * uy - (y - 20) * ux) / Math.hypot(ux, uy)) - 46); },
    bant: (x, y) => c(Math.abs(y - 236) - 42),
    halka: (x, y) => { const pr = 600 / (n + .5); return c(tri(y - 236, pr) - pr / 4); },
    ceyrek: (x, y) => { const a = c((cx - x) * sx), b = c(y - 300); return a * (1 - b) + (1 - a) * b; },
    v: (x, y) => c(Math.abs(y - (268 - Math.abs(x - cx) * .8)) - 22),
    orta: x => c(Math.abs(x - cx) - 38),
    omuz: (x, y) => c(y - 136 + Math.abs(x - cx) * .1),
    ikiz: x => c(Math.abs(Math.abs(x - cx) - 42) - 13),
    yatay: (x, y) => c(tri(y, 24) - 2.6),
    dama: (x, y) => .5 - .5 * kare(x - cx, 60) * kare(y - 236, 60),
    gecis: (x, y) => { const u = Math.max(0, Math.min(1, (y - 140) / 440)); return u * u * (3 - 2 * u); },
    kenar: x => c(Math.abs(Math.abs(x - cx) - 134) - 12),
  }, f = F[P.desen] || F.duz;
  if (P.desen !== 'duz') for (let k = 0; k < ix.length; k++) { if (!(k & 8191)) yield; const i = ix[k]; if (GOVDEDE.has(P.desen) && (kl[i] > 127 || mn[i] > 127)) continue; if (ar && kl[i] < 128 && SIRTLIK.has(P.desen) && Math.abs((i % W) / s - cx) < 108 && ((i / W) | 0) / s > 92 && ((i / W) | 0) / s < 412) continue; q[i] = Math.round(f(px[i], py[i]) * 255); }
  if (mB.size > 40) mB.delete(mB.keys().next().value); mB.set(an, q); return q;
}
const govde = new Map();


const kumB = new Map(), KUM_S = [[0, .19], [29, .2], [60, .17], [100, .17], [145, .16], [200, .12], [264, .15], [310, .17], [360, .19]];
export function kumasRenk(h) {
  if (kumB.has(h)) return kumB.get(h); const [r, g, b] = rgb(h).map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }), k = Math.cbrt;
  const l = k(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = k(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = k(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  const L = .2104542553 * l + .793617785 * m - .0040720468 * s; let A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s; const C = Math.hypot(A, B), ton = (Math.atan2(B, A) * 180 / Math.PI + 360) % 360, j = KUM_S.findIndex(x => x[0] >= ton) || 1, [t0, s0] = KUM_S[j - 1], [t1, s1] = KUM_S[j], sinir = s0 + (s1 - s0) * (ton - t0) / (t1 - t0), y = C <= sinir ? C : sinir + (C - sinir) * .25, LK = L - (C - y) * 1.3;
  if (y < C) { A *= y / C; B *= y / C; } const p = (LK + .3963377774 * A + .2158037573 * B) ** 3, q = (LK - .1055613458 * A - .0638541728 * B) ** 3, t = (LK - .0894841775 * A - 1.291485548 * B) ** 3;
  const R = y >= C ? rgb(h) : [4.0767416621 * p - 3.3077115913 * q + .2309699292 * t, -1.2684380046 * p + 2.6097574011 * q - .3413193965 * t, -.0041960863 * p - .7034186147 * q + 1.707614701 * t].map(v => { v = Math.max(0, Math.min(1, v)); return Math.round((v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055) * 255); });
  if (kumB.size > 200) kumB.clear(); kumB.set(h, R); return R;
}
const kar = (o, R, w) => { o[0] += (R[0] - o[0]) * w; o[1] += (R[1] - o[1]) * w; o[2] += (R[2] - o[2]) * w; };
 
const DOKU = [null, (x, y) => (((y + Math.abs(((x + 1e4) % 44) - 22) * .8) % 22 + 22) % 22 < 11 ? 1 : -1), (x, y) => (((x + y * .6 + 1e4) % 26) < 13 ? 1 : -1), x => (((x + 1e4) % 15) < 3 ? 1.3 : -.3), (x, y) => { const a = Math.floor(y / 26), u = ((x + (a % 2) * 15 + 1e4) % 30) / 30, v = y / 26 - a; return Math.abs(u - .5) * 2 < v ? 1 : -1; }];
function govdeCiz(kt, arka, W = FW, H = FH, ek_ = null) { return bitir(govdeUret(kt, arka, W, H, ek_)); }
function* govdeUret(kt, arka, W = FW, H = FH, ek_ = null) {
  const P = { ...parcaKit(kt), ...ek_ }, an = JSON.stringify(P) + arka + W; if (govde.has(an)) return govde.get(an);
  if (!katB[[arka, W]]) { const K0 = yield* katUret(arka, W, H); katB[[arka, W]] ||= K0; yield; }
  const [c, g] = tuval(W, H), d = g.createImageData(W, H), o = d.data, { ss, ek, al, ix, kl, yk, mn, yn, px, py, ex, ey } = KAT(arka, W, H), dok = DOKU[P.dk | 0], az = 1 / 255, VT = P.vek && VEK[P.vek] ? [vekOku(P.vek, arka, W, H), vekOku(P.vek, arka, W, H, 1)] : null, vx = W / FW, B = P.harita && !VT ? harBuyuk(P.harita, Math.max(2, Math.min(10, Math.round(9 * W / FW)))) : null, m = yield* maskeUret(B || VT ? { desen: 'duz', n: 5 } : P, arka, W, H);
  const G = kumasRenk(P.govde), D = kumasRenk(P.dr || P.govde), KL = P.kol ? kumasRenk(P.kol) : null, Y = kumasRenk(P.yaka || P.govde), M = kumasRenk(P.manset || P.yaka || P.govde), YN = P.yan ? kumasRenk(P.yan) : null, v = [0, 0, 0];
  for (let k = 0; k < ix.length; k++) { if (!(k & 4095)) yield; const i = ix[k], j = i * 4, q = m[i] / 255; v[0] = G[0] + (D[0] - G[0]) * q; v[1] = G[1] + (D[1] - G[1]) * q; v[2] = G[2] + (D[2] - G[2]) * q;
    if (VT) {   const fx = Math.max(0, Math.min(W - 1.001, i % W + ex[i] * vx)), fy = Math.max(0, Math.min(H - 1.001, ((i / W) | 0) + ey[i] * vx)), x = fx | 0, y = fy | 0, a = fx - x, b = fy - y, t = (y * W + x) * 4, u = t + W * 4, q = Math.max(kl[i], mn[i]) / 255, A = VT[0], C = VT[1], ara = (S, h) => (S[t + h] * (1 - a) + S[t + 4 + h] * a) * (1 - b) + (S[u + h] * (1 - a) + S[u + 4 + h] * a) * b;   for (let h = 0; h < 3; h++) { const p = ara(A, h); v[h] = q ? p + (ara(C, h) - p) * q : p; } }
    if (B && kl[i] < 255) {  
      const X = (px[i] - 120) / 300, Y0 = (py[i] - 14) / 596, ya = arka && Math.abs(X - .5) < .27 ? Math.max(Y0, .3) : Y0;
      { const t = (Math.max(0, Math.min(B.Y - 1, (ya * B.Y) | 0)) * B.W + Math.max(0, Math.min(B.W - 1, ((arka ? 1 - X : X) * B.W) | 0))) * 3; v[0] = B.d[t]; v[1] = B.d[t + 1]; v[2] = B.d[t + 2]; } }
    if (YN && yn[i]) kar(v, YN, yn[i] / 255); if (KL && kl[i]) kar(v, KL, B ? Math.min(1, kl[i] / 70) : kl[i] / 255);   if (mn[i] && !(VT && !VEK[P.vek].s)) kar(v, M, mn[i] / 255); if (yk[i]) kar(v, Y, yk[i] / 255);
    const z = ss[i] * (dok && !yk[i] && !mn[i] ? 1 + .045 * dok(px[i], py[i]) : 1), e = ek[i], gz = z < 1 ? (1 - z) * .55 : 0;  
    o[j] = v[0] * z * (1 - gz * (1 - v[0] * az)) + e; o[j + 1] = v[1] * z * (1 - gz * (1 - v[1] * az)) + e; o[j + 2] = v[2] * z * (1 - gz * (1 - v[2] * az)) + e; o[j + 3] = al[i]; }
  g.putImageData(d, 0, 0); if (govde.size > 60) govde.delete(govde.keys().next().value); govde.set(an, c); return c;
}
export const formaKucuk = (kt, W, arka = 0) => govdeCiz(kt, arka, W, Math.round(FH * W / FW));
 
const OKU = 42;
export const numaraOkunur = (kt, r) => Math.min(...(PAY[kt.ds] || [2, 10, 8].includes(kt.ds) ? [kt.a, kt.b] : [kt.a]).map(x => gozFark(x, r))) >= OKU;
const SIRTLIK = new Set(['cubuk', 'ince', 'halka', 'yatay', 'dama']);    
function baskiRengi(kt, ist, ar) { const { a, b, ds } = kt;  
  const P = parcaKit(kt), alt = P.harita && SIRTLIK.has(P.desen) ? [a, P.dr || b] : [5, 9, 11].includes(ds) || !ds || (ar && SIRTLIK.has(P.desen)) ? [a] : [a, b]; let en = '#fff', ed = -1; if (ist && numaraOkunur(kt, ist)) { en = ist; ed = Math.min(...alt.map(x => renkFark(x, ist))); } else for (const r of ['#ffffff', '#11161a', b, a]) { const u = Math.min(...alt.map(x => renkFark(x, r))) + (r === b ? 25 : 0); if (u > ed) { ed = u; en = r; } } return [en, alt.length > 1 || ed < 200 ? (lum(en) > .4 ? 'rgba(8,12,16,.85)' : 'rgba(255,255,255,.9)') : null];
}
export const NUMARA_TIP = ['Dolu', 'Kenarlı', 'Çizgili', 'Gölgeli'];
function yaz(g, t, x, y, boy, renk, kon, en, egri = 0, tip = 0, iki = null) {
  g.font = `900 ${boy}px "Big Shoulders","Big Shoulders Display",Impact,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(t).width, k = Math.min(1, en / w); const L = [...t]; let cx = x - w * k / 2, dol = renk;
   
  const iceri = (h, hw) => { const B = Math.ceil(Math.max(boy * 1.3, hw / k * 1.3)); for (const [kal, r] of [[.15, iki], [.215, renk]]) { const [q, z] = tuval(B, B); z.font = g.font; z.textAlign = 'center'; z.textBaseline = 'middle'; z.lineJoin = 'round'; z.fillStyle = r; z.fillText(h, B / 2, B / 2); z.globalCompositeOperation = 'destination-out'; z.lineWidth = boy * kal; z.strokeText(h, B / 2, B / 2); g.drawImage(q, -B / 2, -B / 2); } };
  L.forEach(h => { const hw = g.measureText(h).width * k, mx = cx + hw / 2, u = (mx - x) / (en / 2 || 1); g.save(); g.translate(mx, y + egri * u * u); g.rotate(egri * u * 2 / (en / 2 || 1)); g.scale(k, 1); g.lineJoin = 'round'; if (tip === 3) { g.fillStyle = iki; g.fillText(h, boy * .045, boy * .045); } if (tip === 1) { g.lineWidth = boy * .15; g.strokeStyle = iki; g.strokeText(h, 0, 0); } else if (kon) { g.lineWidth = boy * .11; g.strokeStyle = kon; g.strokeText(h, 0, 0); } g.fillStyle = dol; g.fillText(h, 0, 0); if (tip === 2 && iki) iceri(h, hw); g.restore(); cx += hw; });
}
 
const css = (r, k = 1, a = 1) => `rgba(${r.map(v => Math.round(Math.max(0, Math.min(255, v * k)))).join()},${a})`;
function yakaCiz(g, kt, yt) {
  if (yt !== 'v' && yt !== 'polo') return; const P = parcaKit(kt), G = kumasRenk(P.govde), Y = kumasRenk(P.yaka || P.govde), cx = 273, yol = (L, kapa) => { const q = new Path2D(); L.forEach((n, i) => (i ? (n.length === 4 ? q.quadraticCurveTo(...n) : q.lineTo(...n)) : q.moveTo(...n))); if (kapa) q.closePath(); return q; };
  g.save(); g.globalCompositeOperation = 'source-atop'; g.lineJoin = 'round'; g.lineCap = 'round';
  const dip = yt === 'v' ? 116 : 84, ac = yol([[cx - 63, 24], [cx - 58, 52, cx - 40, 74], [cx, dip], [cx + 40, 74], [cx + 58, 52, cx + 63, 24], [cx, 40, cx - 63, 24]], true), gr = g.createLinearGradient(0, 18, 0, dip); gr.addColorStop(0, css(G, .34)); gr.addColorStop(.45, css(G, .5)); gr.addColorStop(1, css(G, .36));
  g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 5; g.shadowOffsetY = 2; g.fillStyle = gr; g.fill(ac); g.shadowColor = 'transparent';
  if (yt === 'v') { const ke = yol([[cx - 69, 20], [cx - 64, 54, cx - 44, 77], [cx, 122], [cx + 44, 77], [cx + 64, 54, cx + 69, 20]]); g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 18; g.stroke(ke); g.strokeStyle = css(Y, .93); g.lineWidth = 14.5; g.stroke(ke); g.strokeStyle = css(Y, 1.1, .5); g.lineWidth = 5; g.stroke(yol([[cx - 71, 20], [cx - 66, 54, cx - 46, 78], [cx, 124]])); g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 1.1; g.setLineDash([3, 2]); g.stroke(yol([[cx - 76, 24], [cx - 71, 58, cx - 50, 82], [cx, 131], [cx + 50, 82], [cx + 71, 58, cx + 76, 24]])); }
  else {
    const pat = yol([[cx - 13, 76], [cx + 13, 76], [cx + 12, 150], [cx - 12, 150]], true); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 4; g.shadowOffsetX = 1.5; g.fillStyle = css(Y, .9); g.fill(pat); g.shadowColor = 'transparent'; g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 1; g.stroke(pat); for (const y of [98, 128]) { g.beginPath(); g.arc(cx, y, 3.6, 0, 7); g.fillStyle = 'rgba(245,246,244,.95)'; g.fill(); g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = .9; g.stroke(); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(cx - 1.4, y - .6, .9, .9); g.fillRect(cx + .6, y - .6, .9, .9); }
    for (const s of [-1, 1]) { const k = yol([[cx + s * 66, 12], [cx + s * 84, 34, cx + s * 80, 56], [cx + s * 40, 108], [cx + s * 5, 78], [cx + s * 48, 52, cx + s * 58, 16]], true), h = g.createLinearGradient(cx + s * 80, 20, cx, 100); h.addColorStop(0, css(Y, 1.02)); h.addColorStop(.6, css(Y, .92)); h.addColorStop(1, css(Y, .78)); g.shadowColor = 'rgba(0,0,0,.42)'; g.shadowBlur = 7; g.shadowOffsetX = 1; g.shadowOffsetY = 3; g.fillStyle = h; g.fill(k); g.shadowColor = 'transparent'; g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 1; g.stroke(k); }
  }
  g.restore();
}
const onbellek = new Map();
 
function formaBoya(ki, kt, o) { return bitir(formaUret(ki, kt, o)); }
function* formaUret(ki, kt, o) {
  const ar = o.arka ? 1 : 0, nm = ki === S.biz && !o.kl && K[ki].numara || {}, [c, g] = tuval(FW, FH), EP = ekParca(ki, kt); g.drawImage(yield* govdeUret(kt, ar, FW, FH, EP), 0, 0); yield; if (!ar) yakaCiz(g, kt, EP.yt); if (!o.orguYok) yield* orguUret(g); yield; const [t, h] = tuval(FW, FH), [renk, kon] = baskiRengi(kt, nm.renk, ar), tip = nm.tip || 0, iki = !tip ? null : [kt.b, kt.a, '#14171A', '#F5F7F7'].find(x => gozFark(x, renk) >= OKU && gozFark(x, kt.a) >= 20) || (lum(renk) > .4 ? '#14171A' : '#F5F7F7');
  if (ar) { if (o.ad) yaz(h, o.ad.toLocaleUpperCase(o.dil === 'en' ? 'en-US' : 'tr-TR'), FW / 2, 138, 54, renk, kon, 232, 9); if (o.no) yaz(h, String(o.no), FW / 2, o.ad ? 282 : 262, o.ad ? 226 : 268, renk, kon, 250, 0, tip, iki); }
  else { if (o.no) yaz(h, String(o.no), FW / 2, 282, 120, renk, kon, 160);
     
    const a = o.armaYok ? null : gogus(ki, kt); if (a) { const w = (a.en === 1 ? 60 : 56) * (a.olcek || 1), y = 160; h.save(); h.shadowColor = 'rgba(0,0,0,.28)'; h.shadowBlur = 2; h.shadowOffsetY = 1; h.drawImage(a.im, 362 - w / 2, y - w * a.en / 2, w, w * a.en); h.restore(); const ys = yildizSay(ki, o); if (ys) yildizCiz(h, ys, 362, y - w * a.en / 2 - 11); } }
  h.globalCompositeOperation = 'source-atop'; h.globalAlpha = .9; h.drawImage(golge[ar], 0, 0); g.drawImage(t, 0, 0); return c;
}
 
export function formaTuval(cv, ki, o = {}) { const c = formaBoya(ki, o.kt || kit(ki, o.kl), o), w = o.w || FW, h = Math.round(FH * w / FW); if (cv.width !== w) { cv.width = w; cv.height = h; } const g = cv.getContext('2d'); g.clearRect(0, 0, w, h); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, w, h); return cv; }
const formaAn = (ki, o) => {
  const kt = o.kt || kit(ki, o.kl), ar = o.arka ? 1 : 0, w = o.w || 320, nm = ki === S.biz && K[ki].numara, an = [ki, kt.a, kt.b, kt.ds, kt.p ? JSON.stringify(kt.p) : '', ar, o.ad || '', o.no || '', w, nm ? nm.tip + (nm.renk || '') : '', ar || o.armaYok ? '' : gogusAn(ki)].join('|'); return [an, kt, w]; };
function formaBitir(c, w, an, sonra) {
  const oH = Math.round(FH * w / FW), [s, z] = tuval(w, oH); z.imageSmoothingQuality = 'high'; if (w < FW / 2.2) { const [u, v] = tuval(FW / 2, FH / 2); v.imageSmoothingQuality = 'high'; v.drawImage(c, 0, 0, FW / 2, FH / 2); z.drawImage(u, 0, 0, w, oH); } else z.drawImage(c, 0, 0, w, oH);
  const sakla = (url) => { if (onbellek.size > 260) onbellek.delete(onbellek.keys().next().value); onbellek.set(an, url); return url; };
  if (!sonra) return sakla(s.toDataURL('image/webp', .9));
  return new Promise((ok) => s.toBlob((b) => { const f = new FileReader(); f.onload = () => ok(sakla(f.result)); f.readAsDataURL(b); }, 'image/webp', .9));  
}
export function formaUrl(ki, o = {}) { const [an, kt, w] = formaAn(ki, o); if (onbellek.has(an)) return onbellek.get(an); return formaBitir(formaBoya(ki, kt, o), w, an); }
export const formaVar = (ki, o = {}) => onbellek.get(formaAn(ki, o)[0]) || null;
 
const kanal = new MessageChannel(), bekleyen = []; kanal.port1.onmessage = () => { const f = bekleyen.shift(); if (f) f(); };
const nefes = () => new Promise((r) => { bekleyen.push(r); setTimeout(() => kanal.port2.postMessage(0), 0); });
let sirada = Promise.resolve();
export function formaHazirla(ki, o = {}) { const s = sirada.then(() => hazirla(ki, o)); sirada = s.catch(() => {}); return s; }
async function hazirla(ki, o) {
  const [an, kt, w] = formaAn(ki, o); if (onbellek.has(an)) return onbellek.get(an);
  const u = formaUret(ki, kt, o); let r, t = performance.now(); for (;;) { r = u.next(); if (r.done) break; if (performance.now() - t > 12) { await nefes(); t = performance.now(); } }
  await nefes(); return onbellek.get(an) || formaBitir(r.value, w, an, true);
}
export const forma = (ki, o = {}, cls = '') => `<img class="forma ${cls}" src="${formaUrl(ki, o)}" alt="" draggable="false" width="${FW}" height="${FH}">`;

 
let noAn = '', noL = null;
export function numaralar() {
  const kd = K[S.biz].kadro, T = S.takim || (S.takim = {}), an = kd.map(x => x.id).join(); if (an === noAn && noL === T.nolar && noL) return noL; noAn = an; const E = T.nolar || {}, Y = {}, bos = new Set(Array.from({ length: 99 }, (_, i) => i + 1)), ist = { KL: [1], SGB: [2], SLB: [3], STP: [4, 5], DOS: [6], SGK: [7], OS: [8], SNT: [9], OOS: [10], SLK: [11] };
  const ver = (x, n) => { Y[x.id] = n; bos.delete(n); }, L = kd.slice().sort((a, b) => b.reyting - a.reyting || (a.id < b.id ? -1 : 1)); L.forEach(x => { const n = E[x.id]; if (n && bos.has(n)) ver(x, n); });
  L.forEach(x => { if (Y[x.id]) return; const n = (ist[x.mevki] || []).find(v => bos.has(v)); if (n) ver(x, n); }); const ust = [...bos].filter(n => n > 11); L.forEach(x => { if (!Y[x.id]) ver(x, ust.shift()); }); noL = T.nolar = Y; return Y;
}
export const numara = p => (p.ki !== S.biz ? 0 : numaralar()[p.id] || 0);
 
export function numaraVer(id, n) { const L = { ...numaralar() }, eski = L[id], o = Object.keys(L).find(k => L[k] === n); if (o === id) return null; if (o) L[o] = eski; L[id] = n; S.takim.nolar = noL = L; return o || null; }
export const klMi = p => HAT[p.mevki] === 'KL';





 
export const LOGO_PAKET = YAYIN ? await paketOku() : null;
const [LOGO_TM, LOGO_W] = YAYIN ? [new Set(), new Set()] : await Promise.all([
  fetch('arma-gercek/liste.json', { cache: 'no-cache' }).then(r => (r.ok ? r.json() : [])).then(L => new Set(L.map(String))).catch(() => new Set()),
  fetch('arma-gercek/dunya.json', { cache: 'no-cache' }).then(r => (r.ok ? r.json() : [])).then(L => new Set(L.map(x => `${x}.png`))).catch(() => new Set())]);    
 
export const logoYol = kimlik => {
  const id = String(kimlik || ''); if (YAYIN) return LOGO_PAKET ? LOGO_PAKET.logo(id) : null;
  if (/^\d+$/.test(id)) return LOGO_TM.has(id) ? `arma-gercek/${id}.webp` : null;
  if (id.startsWith('w-')) { const f = `${id.slice(2)}.png`; return LOGO_W.has(f) ? `arma-dunya/${f}` : null; }
  return null;
};
const KL_ = /^data:image\/(?:webp|png);base64,[A-Za-z0-9+/]+=*$/; let klB = ['', null];
 
const kendiLogo = ki => { const r = ki === S.biz && K[ki] && K[ki].arma && K[ki].arma.resim; if (!r) return null; if (klB[0] !== r) klB = [r, typeof r === 'string' && r.length <= 60000 && KL_.test(r) ? r : null]; return klB[1]; };
export const logoUrl = ki => kendiLogo(ki) || (ki === S.biz && K[ki]?.kendi ? null : logoYol(K[ki]?.kulup));    


let tarB = ['', []];
const ligTarif = () => { const an = K.map(k => `${k.kulup || ''}|${k.ad}|${k.desen}`).join() + S.biz + JSON.stringify(K[S.biz].arma || 0); if (tarB[0] !== an) tarB = [an, (o => [S.biz, ...K.keys()].filter((x, i) => !i || x !== S.biz).reduce((r, ki, i) => (r[ki] = o[i], r), []))(ayriSimge([S.biz, ...K.keys()].filter((x, i) => !i || x !== S.biz).map(ki => (ki === S.biz ? tarifTam(K[ki].arma, K[ki]) : kulupTarif(K[ki])))))]; return tarB[1]; };
 
export const armaTarif = ki => { const k = K[ki], hr = ki !== S.biz && k.kulup && kulupKit(k.kulup), f = hr ? { desen: hr.p.desen, govde: hr.a, dr: hr.p.dr } : ki !== S.biz && k.kulup && FORMA_GERCEK[k.kulup] && FORMA_GERCEK[k.kulup].fm, iki = f && f.desen !== 'duz' && [f.govde, f.dr].every(x => x && x[0] === '#') && gozFark(f.govde, f.dr) >= 28; return { ...ligTarif()[ki], renk: iki ? [f.govde, f.dr] : [...k.renk], ad: k.ad }; };
const ozB = new Map();
export const ozgunUrl = (ki, w = 220) => { const T = armaTarif(ki), an = JSON.stringify([T, w]); let u = ozB.get(an); if (!u) { u = armaTuval(T, w).toDataURL('image/webp', .92); if (ozB.size > 240) ozB.delete(ozB.keys().next().value); ozB.set(an, u); } return u; };
export const armaUrl = ki => logoUrl(ki) || ozgunUrl(ki);
 
export function armaHazirla(ki, w = 220) {
  if (logoUrl(ki)) return Promise.resolve(); const T = armaTarif(ki), an = JSON.stringify([T, w]); if (ozB.has(an)) return Promise.resolve();
  const cv = armaTuval(T, w);
  return new Promise((ok) => cv.toBlob((b) => { const f = new FileReader(); f.onload = () => { if (!ozB.has(an)) { if (ozB.size > 240) ozB.delete(ozB.keys().next().value); ozB.set(an, f.result); } ok(); }; f.readAsDataURL(b); }, 'image/webp', .92));
}
export const arma = (ki, cls = '') => { const u = logoUrl(ki); return `<img class="arma kimlik ${u ? 'logo' : 'ozgun'} ${cls}" src="${u || ozgunUrl(ki)}" alt="${esc(K[ki].ad)}" draggable="false"${u ? ' decoding="async"' : ''}>`; };


const LOGO_IM = new Map(); let logoT = 0;
const logoYukle = u => new Promise(ok => { if (LOGO_IM.has(u)) return ok(); LOGO_IM.set(u, 1); const i = new Image(); i.decoding = 'async';
  i.onload = () => { LOGO_IM.set(u, i); clearTimeout(logoT); logoT = setTimeout(() => dispatchEvent(new Event('dl-arma')), 80); ok(); }; i.onerror = () => { LOGO_IM.set(u, 2); ok(); }; i.src = u; });


const KONTUR = new Map();
function konturlu(im, kt) {
  const R = PAY[kt.ds] ? [kt.a, kt.b] : [kt.a], an = `${im.src}|${R.join()}`; if (KONTUR.has(an)) return KONTUR.get(an);
  const N = 64, [, g] = tuval(N, N); g.drawImage(im, 0, 0, N, N); const d = g.getImageData(0, 0, N, N).data; let top = 0, yak = 0;
  for (let j = 0; j < d.length; j += 4) { if (d[j + 3] < 128) continue; top++; const h = '#' + [d[j], d[j + 1], d[j + 2]].map(v => v.toString(16).padStart(2, '0')).join(''); if (Math.min(...R.map(r => gozFark(h, r))) < 45) yak++; }    
  let son = null; if (top && yak / top > .33) { const B = 168, m = 9, [o, og] = tuval(B, B), [sl, sg] = tuval(B, B); sg.drawImage(im, m, m, B - 2 * m, B - 2 * m); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = lum(kt.a) > .45 ? '#14171A' : '#F5F7F7'; sg.fillRect(0, 0, B, B);
    for (let i = 0; i < 16; i++) { const t = i * Math.PI / 8; og.drawImage(sl, Math.cos(t) * 5.5, Math.sin(t) * 5.5); } og.drawImage(im, m, m, B - 2 * m, B - 2 * m); son = { im: o, en: 1, olcek: B / (B - 2 * m) }; }
  if (KONTUR.size > 80) KONTUR.delete(KONTUR.keys().next().value); KONTUR.set(an, son); return son;
}
function gogus(ki, kt) {
  const u = logoUrl(ki); if (u) { const v = LOGO_IM.get(u); if (v instanceof HTMLImageElement) return (kt && konturlu(v, kt)) || { im: v, en: 1 }; if (v === undefined) logoYukle(u); if (v !== 2) return null; }
  return { im: armaTuval(armaTarif(ki), 150), en: ARMA_H / ARMA_W };
}
const gogusAn = ki => { const ys = '|y' + yildizSay(ki), u = logoUrl(ki); if (!u) return JSON.stringify(armaTarif(ki)) + ys; const v = LOGO_IM.get(u); return u + (v instanceof HTMLImageElement ? '+' : v === 2 ? 'x' : '-') + ys; };
 
const yildizSay = (ki, o) => (o && o.yildiz != null ? o.yildiz : Math.min(5, Number(K[ki] && sampiyonluk(K[ki].id)) || 0));
function yildizCiz(h, n, x, y) { const r = 8, ara = 20; h.save(); h.fillStyle = '#D9B24C'; h.strokeStyle = 'rgba(48,32,6,.6)'; h.lineWidth = 1.3; h.shadowColor = 'rgba(0,0,0,.3)'; h.shadowBlur = 1.5; h.shadowOffsetY = 1;
  for (let i = 0; i < n; i++) { const cx = x + (i - (n - 1) / 2) * ara; h.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * 0.45 : r; h.lineTo(cx + Math.cos(a) * q, y + Math.sin(a) * q); } h.closePath(); h.fill(); h.stroke(); } h.restore(); }
if (!YAYIN || LOGO_PAKET || kendiLogo(S.biz)) await Promise.race([Promise.all(K.map((_, ki) => { const u = logoUrl(ki); return u ? logoYukle(u) : 0; })), new Promise(r => setTimeout(r, 1200))]).catch(() => 0);
