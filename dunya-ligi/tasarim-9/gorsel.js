/* Dünya Ligi · tasarim-7 · GÖRSEL — gerçek kumaş forma (21 Ara: parça başına renk); takım kimliği forma (logolar kalktı). Kumaş, kıvrım ve saha gercek/ klasöründeki görsellerden gelir; renk, desen, ad ve numara burada basılır. */
import { HAT, K, S, anlik, esc, lum, renkFark, sampiyonluk } from './motor.js';
import { YAYIN } from './yayin.js';
import { ARMA_H, ARMA_W, armaTuval, kulupTarif, tarifTam } from './armaci.js';

const im = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
const [TABAN, PARCA, SAHA_IZ] = await Promise.all([im('gercek/forma/taban.webp'), im('gercek/forma/parca.webp'), fetch('gercek/saha.json').then(r => r.json())]);
/* 22 Ara gece (kullanıcı: "kumaş daha gerçek olsun"; Poly Haven Cotton Jersey, CC0, kumas/KUNYE.json): gerçek örgü fotoğrafı gövdeye parlaklık
   çarpanı olarak biner. Doku ortalaması 128 (nötr) → takım rengi korunur; saydamlık (forma şekli) hiç değişmez. Ölçek gerçeğe yakın:
   doku 30 cm = 1024 px, forma ~55 cm = 540 px → 0,29. Dosya yoksa forma eskisi gibi. o.orguYok ölçüm içindir. */
const ORGU = await im('kumas/orgu.webp').catch(() => null), ORGU_OLCEK = 0.5, ORGU_GUC = 0.2;   /* 0,29 (tam gerçek ölçek) gözle seçilemedi (fark std 0,6-2); 0,5 + parlaklık çarpanı yan yana bakılarak seçildi (orgu-dene.png) */
let orguV = null;
function orguUygula(g) {
  if (!ORGU) return;
  if (!orguV) { const [c, k] = tuval(FW, FH), p = k.createPattern(ORGU, 'repeat'); p.setTransform(new DOMMatrix().scale(ORGU_OLCEK)); k.fillStyle = p; k.fillRect(0, 0, FW, FH); const d = k.getImageData(0, 0, FW, FH).data; orguV = new Float32Array(FW * FH); for (let i = 0; i < orguV.length; i++) orguV[i] = d[i * 4] / 255; }
  const v = g.getImageData(0, 0, FW, FH), d = v.data;
  for (let i = 0, j = 0; i < d.length; i += 4, j++) { if (!d[i + 3]) continue; const f = 1 + ORGU_GUC * (2 * orguV[j] - 1); for (let k = 0; k < 3; k++) d[i + k] = Math.max(0, Math.min(255, Math.round(d[i + k] * f))); }   /* parlaklık çarpanı: beyaz formada da görünür (soft-light beyazda sönüyordu) */
  g.putImageData(v, 0, 0);
}
await Promise.race([Promise.all([document.fonts.load('900 60px "Big Shoulders Display"', 'ĞŞİ8'), document.fonts.load('700 14px "Plus Jakarta Sans"', 'ĞŞİ')]), new Promise(r => setTimeout(r, 1500))]).catch(() => 0);

/* ---------- saha izdüşümü: oyuncu, görüntüdeki çizgilerle aynı yere basar ---------- */
export function iz(x, y, ad = 'saha-dik') { const m = SAHA_IZ[ad], q = m[2][0] * x + m[2][1] * y + m[2][2]; return [(m[0][0] * x + m[0][1] * y + m[0][2]) / q, (m[1][0] * x + m[1][1] * y + m[1][2]) / q, 1 / q]; }

/* ---------- FORMA (21 Ara 2026 SIFIRDAN; kullanıcı: "formaları sil yeniden yap"). Kumaş ve kıvrım gerçek fotoğraf tabanından (taban.webp).
   Parçalar ayrı renk alır: kol (parca.webp kırmızı), yaka (yeşil), manşet (mavi), yan panel (gövde kenarı, satır satır ölçülür).
   Desen artık çizilmiş atlas değil: gövde koordinatında hesaplanır ve kumaşın kıvrımına göre kayar (tabanın bulanık parlaklık eğimi), çizgi kıvrımla bükülür.
   Eski {a,b,ds} her yerde geçer (maç sahnesi, 2B saha, renk ayrımı): a gövde, b desen ya da ayrıntı rengi, ds eski desen no. Yeni forma ayrıca p (parçalar) taşır. */
export const FDESEN = [['duz', 'Düz', 0], ['cubuk', 'Çubuklu', 1], ['ince', 'İnce çizgili', 2], ['yarim', 'Yarım', 3], ['kusak', 'Kuşak', 4], ['bant', 'Göğüs bandı', 5], ['halka', 'Halkalı', 6], ['ceyrek', 'Dörtlü', 7], ['v', 'V bandı', 8], ['orta', 'Orta şerit', 10], ['omuz', 'Omuz', 11], ['ikiz', 'İkiz şerit', 10], ['yatay', 'İnce yatay', 6], ['dama', 'Damalı', 7], ['gecis', 'Geçişli', 3], ['kenar', 'Yan şeritler', 1]];
/* eski 12 desen (deplasman seçimi, rakipler, eski kayıtlar): adları ve numaraları aynı, çizimi yeni */
export const FORMA_DESEN = ['Düz', 'Çubuklu', 'İnce çizgili', 'Yarım', 'Çapraz', 'Göğüs bandı', 'Halkalı', 'Dörtlü', 'V', 'Renkli kol', 'Orta şerit', 'Omuz'];
const ESKI_DS = ['duz', 'cubuk', 'ince', 'yarim', 'kusak', 'bant', 'halka', 'ceyrek', 'v', 'duz', 'orta', 'omuz'];
const KULUP_DESEN = [3, 1, 1, 1, 1, 0, 5, 9, 11, 0, 8, 10, 1, 0, 3, 0, 1, 10];
const FW = TABAN.width / 2, FH = TABAN.height, rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const oku = (i, x, y, w, h, W = w, H = h) => { const [, g] = tuval(W, H); g.drawImage(i, x, y, w, h, 0, 0, W, H); return g.getImageData(0, 0, W, H).data; };
const kumas = [0, 1].map(i => oku(TABAN, i * FW, 0, FW, FH)), parca = [0, 1].map(i => oku(PARCA, i * FW, 0, FW, FH));
/* kıvrım gölgesi: ad ve numaranın üstüne de düşer */
const golge = [0, 1].map(i => { const [c, g] = tuval(FW, FH), d = g.createImageData(FW, FH), k = kumas[i]; for (let p = 0; p < d.data.length; p += 4) { const s = k[p] / 255 * 1.15; d.data[p + 3] = Math.max(0, Math.min(255, (1 - Math.pow(s, 1.25)) * 290)); } g.putImageData(d, 0, 0); return c; });
/* takımın forma tarifi (S.takim.fm): renk '1' / '2' takım rengine bağlıdır (Takım bölümünde renk değişince forma da değişir), '#…' sabittir; kol null = desen kollarda da sürer */
const coz = (r, R) => (r === '1' ? R[0] : r === '2' ? R[1] : r || null);
export const FM_VARSAYILAN = { desen: 'duz', n: 5, govde: '1', dr: '2', kol: null, yaka: '2', manset: '2', yan: null };
export function formaP(fm, R) { const f = { ...FM_VARSAYILAN, ...fm }; return { desen: FDESEN.some(d => d[0] === f.desen) ? f.desen : 'duz', n: [3, 5, 7, 9].includes(f.n) ? f.n : 5, govde: coz(f.govde, R) || R[0], dr: coz(f.dr, R) || R[1], kol: f.kol == null ? null : coz(f.kol, R), yaka: coz(f.yaka, R) || R[1], manset: coz(f.manset, R) || R[1], yan: f.yan ? coz(f.yan, R) : null }; }
/* eski kayıt (renk + 12 desen no) yeni tarife: renkler takıma bağlı kalır */
export const eskidenFm = ds => ({ ...FM_VARSAYILAN, desen: ESKI_DS[ds] || 'duz', kol: ds === 9 ? '2' : null });
export function pKit(p) { const d = FDESEN.find(x => x[0] === p.desen) || FDESEN[0], kr = !!p.kol && gozFark(p.kol, p.govde) >= 18, ds = d[2] === 0 && kr ? 9 : d[2]; return { a: p.govde, b: d[2] === 0 ? (kr ? p.kol : p.yaka) : p.dr, ds, p }; }
/* 22 Ara akşam (kullanıcı: "gerçek formaya benzesin, bu sezonki"): ligdeki gerçek kulüpler 2026-27 iç saha formasını parça parça giyer (forma-2627.json: gövde, desen,
   yaka, manşet, kol, yan panel; kaynaklı). Listede olmayan kulüp eskisi gibi iki renk + desen. Bizim takım kendi tarifini giyer. */
const FORMA_GERCEK = await fetch('forma-2627.json', { cache: 'no-cache' }).then(r => (r.ok ? r.json() : {})).catch(() => ({}));
export function kit(ki, kl = false) {
  if (!kl && ki === S.biz && K[ki].fm) return pKit(formaP(K[ki].fm, K[ki].renk));
  const gf = !kl && ki !== S.biz && K[ki].kulup && FORMA_GERCEK[K[ki].kulup]; if (gf && gf.fm) return pKit(formaP(gf.fm, K[ki].renk));
  const [a, b] = K[ki].renk, ds = ki === S.biz ? K[ki].forma ?? 9 : K[ki].desen ?? KULUP_DESEN[ki % 18];
  if (!kl) return { a, b, ds }; const A = KALECI.slice().sort((x, y) => Math.min(renkFark(y, a), renkFark(y, b)) - Math.min(renkFark(x, a), renkFark(x, b)))[0]; return { a: A, b: '#15191d', ds: 0 };
}
const parcaKit = kt => kt.p || { desen: ESKI_DS[kt.ds] || 'duz', n: 5, govde: kt.a, dr: kt.b, kol: kt.ds === 9 ? kt.b : null, yaka: kt.b, manset: kt.b, yan: null };
const KALECI = ['#c8dc3a', '#f07d2e', '#25a7b8', '#8f9aa3', '#c9418a', '#7b5bd0'];
/* Pay: ikinci rengin formadaki ölçülen alanı; dörtte birden az yer kaplayan renk ayırt etmede sayılmaz. Fark: Lab uzaklığı (göze göre), eşik 28 */
const PAY = { 1: .56, 3: .51, 4: .28, 6: .51, 7: .52 }, labB = {};
export const ESIK = 28;
const lab = h => labB[h] || (labB[h] = (() => { const [r, g, b] = rgb(h).map(v => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }), f = t => (t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116), x = f((.4124 * r + .3576 * g + .1805 * b) / .95047), y = f(.2126 * r + .7152 * g + .0722 * b), z = f((.0193 * r + .1192 * g + .9505 * b) / 1.08883); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; })());
export const gozFark = (a, b) => { const x = lab(a), y = lab(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
const renkler = k => (PAY[k.ds] ? [k.a, k.b] : [k.a]);
export const formaFark = (k, l) => Math.min(...renkler(k).flatMap(x => renkler(l).map(y => gozFark(x, y))));

/* ---------- deplasman forması: kulübün renklerinden önerilir. Koşul: iç saha formasından gözle ayrılmak; sıra: kaç rakibin formasından ayrıldığı + kulüp renginde kalma ---------- */
export function depOneri(ki) {
  const H = kit(ki), { a, b } = H, ac = lum(a) > lum(b) ? a : b, ky = ac === a ? b : a, tek = PAY[H.ds] ? 9 : H.ds, can = [a, b].find(x => { const [, u, v] = lab(x); return Math.hypot(u, v) > 25; }) || a;
  const L = [['Renkler yer değişir', b, a, tek, 4], ['Açık zemin', '#F5F7F7', lum(can) > .72 ? ky : can, 11, 3], ['Koyu zemin', '#14171A', lum(can) < .05 ? ac : can, 5, 3], ['Koyu kulüp rengi', koyult(can, -.62), ac, 9, 1.5], ['Açık kulüp rengi', koyult(can, .62), ky, 8, 1], ['Gök', '#7CC7EE', '#12306B', 10, 0], ['Sarı', '#F6D13A', '#14171A', 9, 0], ['Mercan', '#FF6F59', '#14171A', 11, 0], ['Gri', '#9AA6AB', '#14171A', 5, 0]]
    .map(([ad, x, y, ds, ek]) => { const k = { a: x, b: y, ds, ad }; k.fark = formaFark(H, k); k.n = K.filter((t, i) => i !== ki && formaFark(kit(i), k) >= ESIK).length; k.puan = k.n * .5 + ek + Math.min(0, gozFark(x, y) - 30) * .4; return k; }).filter(k => k.fark >= ESIK).sort((x, y) => y.puan - x.puan);
  const R = []; for (const k of L) if (R.length < 3 && R.every(q => gozFark(q.a, k.a) >= 22)) R.push(k); return R.length ? R : [{ a: lum(a) > .4 ? '#14171A' : '#F5F7F7', b: ky, ds: 0, ad: 'Düz', n: 0, fark: 99, puan: 0 }];
}
const koyult = (h, k) => '#' + rgb(h).map(v => Math.round(Math.max(0, Math.min(255, k < 0 ? v * (1 + k) : v + (255 - v) * k))).toString(16).padStart(2, '0')).join('').toUpperCase();
const depB = new Map();
export function depKit(ki) { const d = ki === S.biz && K[ki].dep; if (d) return { a: d.a, b: d.b, ds: d.ds }; const an = [ki, K.map(k => k.renk).join(), K[S.biz].forma].join(); if (!depB.has(an)) { if (depB.size > 60) depB.clear(); depB.set(an, depOneri(ki)[0]); } return depB.get(an); }
/* maç günü: iç sahadaki takım kendi formasıyla çıkar. Bizim takım deplasmanda deplasman formasını giyer; rakipler yalnız renkler karışırsa değiştirir.
   Hiçbiri ayrılmazsa üçüncü forma. Dönen dizide .kl = iki kalecinin forması (dört sahadaki renkten ve birbirinden ayrı) */
const macB = new Map();
/* sahada uzaktan ayrılmalı: kâğıtta 28 fark yeter ama sarı-altın, kırmızı-bordo, beyaz-açık yeşil sahada karışır (15 Ara, gerçek kulüplerle 306 eşleşmenin 41'i). Maç seçimi 45 ister */
const MAC_ESIK = 45;
export function macKiti(ev, dep) {
  const e = kit(ev), d = kit(dep), r = depKit(dep), an = JSON.stringify([e, d, r.a, r.b, r.ds]); if (macB.has(an)) return macB.get(an); const [a, b] = [d.a, d.b], duz = (x, y) => ({ a: x, b: y, ds: 9 });
  const L = [...(dep === S.biz ? [r, d] : [d, r]), ...depOneri(dep), { a: b, b: a, ds: d.ds }, duz(a, b), duz(b, a), duz('#f1f3f1', lum(a) > .6 ? b : a), duz('#1a2026', lum(a) < .03 ? b : a), duz('#3aa0dc', '#f1f3f1'), duz('#f2c230', '#1a2026')];
  const R = [e, L.find(k => formaFark(e, k) >= MAC_ESIK) || L.slice().sort((x, y) => formaFark(e, y) - formaFark(e, x))[0]], al = []; R.kl = [0, 1].map(s => { const u = x => Math.min(...[...R.flatMap(renkler), ...al].map(y => gozFark(x, y))), c = KALECI.slice().sort((x, y) => u(y) - u(x))[0]; al.push(c); return { a: c, b: '#15191d', ds: 0 }; });
  if (macB.size > 80) macB.clear(); macB.set(an, R); return R;
}
/* skor bandı ve radar, sahadaki formayla aynı rengi taşır; koyu zeminde görünmeyen renk yerine formanın öbür rengi */
export function macRenk(ev, dep) {
  const G = macKiti(ev, dep).map(k => { const r = [k.a, k.b].filter(x => lum(x) > .045); return r.length ? r : ['#e9eef6']; }), C = G[0].flatMap(x => G[1].map(y => [x, y])); /* önce ana renkler */
  return C.find(([x, y]) => gozFark(x, y) >= ESIK) || [G[0][0], gozFark(G[0][0], '#e9eef6') >= ESIK ? '#e9eef6' : '#ff6b6b'];
}
/* kumaş katmanları: ışık çarpanı, parlama, parça payları, yan panel ve kıvrım kayması bir kez hesaplanır; her renk değişimi yalnız çarpar */
const katB = {}, KAT = (ar, W, H) => katB[[ar, W]] || (katB[[ar, W]] = (() => {
  const t = W === FW ? kumas[ar] : oku(TABAN, ar * FW, 0, FW, FH, W, H), p = W === FW ? parca[ar] : oku(PARCA, ar * FW, 0, FW, FH, W, H), n = W * H;
  const ss = new Float32Array(n), ek = new Float32Array(n), al = new Uint8Array(n), kl = new Uint8Array(n), yk = new Uint8Array(n), mn = new Uint8Array(n), yn = new Uint8Array(n), dx = new Float32Array(n), dy = new Float32Array(n), ix = [];
  const bw = Math.max(8, Math.round(W / 9)), bh = Math.max(8, Math.round(H * bw / W)), [bc, bg] = tuval(bw, bh); bg.imageSmoothingQuality = 'high'; bg.drawImage(TABAN, ar * FW, 0, FW, FH, 0, 0, bw, bh);
  const [, ug] = tuval(W, H); ug.imageSmoothingQuality = 'high'; ug.drawImage(bc, 0, 0, W, H); const L = ug.getImageData(0, 0, W, H).data, r = Math.max(1, Math.round(W / 60)), KUV = 12;   /* 22 Ara (K-057 desen eriyor): 46 iken kayma 34 px oluyor, desen gövdenin yüzde 2,97 pikselinde kendi üstüne katlanıyordu (ince ve yatay çizgi kopuk, ada); 12 iken iç bölgede katlanma 0, kayma en çok 9 px (_olcum-22ara/orta-k3-gorsel/olc_desen.py) */
  for (let i = 0; i < n; i++) { const j = i * 4; if (!t[j + 3]) continue; const s = t[j] / 255 * 1.15; ss[i] = Math.pow(s, 1.25); ek[i] = Math.max(0, s - .93) * 140 + 5 * (1 - s); al[i] = t[j + 3]; kl[i] = p[j]; yk[i] = p[j + 1]; mn[i] = p[j + 2]; ix.push(i);
    const x = i % W, y = (i / W) | 0, xa = Math.max(0, x - r), xb = Math.min(W - 1, x + r), ya = Math.max(0, y - r), yb = Math.min(H - 1, y + r);
    dx[i] = (L[(y * W + xb) * 4] - L[(y * W + xa) * 4]) / 255 * KUV; dy[i] = (L[(yb * W + x) * 4] - L[(ya * W + x) * 4]) / 255 * KUV; }
  /* yan panel: koltuk altından aşağı, gövdenin iki kenarından içeri bant (her satırda ortadan dışa doğru gövde biter: saydam ya da kol).
     22 Ara (K-060 yan panel): kenar tam sayı pikselle değil kaplama toplamıyla (kesirli) bulunur ve satırlar arasında yumuşatılır, iç kenar merdiven olmaz;
     bant başı saydamlıktan belirmez (koltuk altında silik leke), genişliği sıfırdan açılır: üst uç keskin, kol dikişine eğriyle iner. Kol dikişi eskisi gibi (kol pikseline panel boyanmaz). */
  const bant = W * .052, y0 = Math.round(H * .3), y1 = Math.round(H * .34), EL = new Float32Array(H).fill(NaN), ER = new Float32Array(H).fill(NaN), YS = Math.max(2, Math.round(H / 90)), kap = (sat, x) => (x < 0 || x >= W ? 0 : Math.min(1, t[(sat + x) * 4 + 3] / 255) * (1 - p[(sat + x) * 4] / 255));
  for (let y = y0; y < H; y++) { const sat = y * W, gv = x => t[(sat + x) * 4 + 3] > 40 && p[(sat + x) * 4] < 128, m = W >> 1; if (!gv(m)) continue; let a = m, b = m; while (a > 0 && gv(a - 1)) a--; while (b < W - 1 && gv(b + 1)) b++;
    let sa = 0, sb = 0; for (let k = -3; k <= 2; k++) { sa += kap(sat, a + k); sb += kap(sat, b - k); } EL[y] = a + 3 - sa; ER[y] = b - 2 + sb; }
  for (let y = y0; y < H; y++) { if (EL[y] !== EL[y]) continue; let ua = 0, ub = 0, na = 0, nb = 0; for (let k = Math.max(y0, y - YS); k <= Math.min(H - 1, y + YS); k++) { if (EL[k] !== EL[k]) continue; if (Math.abs(EL[k] - EL[y]) <= 4) { ua += EL[k]; na++; } if (Math.abs(ER[k] - ER[y]) <= 4) { ub += ER[k]; nb++; } }
    const ea = ua / na, eb = ub / nb, u = Math.min(1, (y - y0) / Math.max(1, y1 - y0)), w = bant * u * u * (3 - 2 * u), sat = y * W;
    for (let x = Math.max(0, Math.floor(ea) - 2); x <= Math.min(W - 1, Math.ceil(eb) + 2); x++) { const d = Math.min(x + .5 - ea, eb - x - .5); yn[sat + x] = Math.round(Math.max(0, Math.min(1, w - d + .5)) * Math.min(1, w) * (p[(sat + x) * 4] < 128) * 255); } }
  return { ss, ek, al, kl, yk, mn, yn, dx, dy, ix: Int32Array.from(ix) }; })());
/* desen örtüsü (0-255): kumaş koordinatında (540 x 624 ölçeğinde) hesaplanır, kıvrım kaymasıyla; kenar yumuşatma bir piksel */
const mB = new Map();
function MASKE(P, ar, W, H) {
  const an = [P.desen, P.n, ar, W].join(); if (mB.has(an)) return mB.get(an); const { dx, dy, ix } = KAT(ar, W, H), s = W / FW, q = new Uint8Array(W * H), sx = ar ? -1 : 1, cx = FW / 2, n = P.n || 5;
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
  if (P.desen !== 'duz') for (let k = 0; k < ix.length; k++) { const i = ix[k]; q[i] = Math.round(f((i % W) / s + dx[i], ((i / W) | 0) / s + dy[i]) * 255); }
  if (mB.size > 40) mB.delete(mB.keys().next().value); mB.set(an, q); return q;
}
const govde = new Map();
const kar = (o, R, w) => { o[0] += (R[0] - o[0]) * w; o[1] += (R[1] - o[1]) * w; o[2] += (R[2] - o[2]) * w; };
function govdeCiz(kt, arka, W = FW, H = FH) {
  const P = parcaKit(kt), an = JSON.stringify(P) + arka + W; if (govde.has(an)) return govde.get(an);
  const [c, g] = tuval(W, H), d = g.createImageData(W, H), o = d.data, { ss, ek, al, ix, kl, yk, mn, yn } = KAT(arka, W, H), m = MASKE(P, arka, W, H);
  const G = rgb(P.govde), D = rgb(P.dr || P.govde), KL = P.kol ? rgb(P.kol) : null, Y = rgb(P.yaka || P.govde), M = rgb(P.manset || P.yaka || P.govde), YN = P.yan ? rgb(P.yan) : null, v = [0, 0, 0];
  for (let k = 0; k < ix.length; k++) { const i = ix[k], j = i * 4, q = m[i] / 255; v[0] = G[0] + (D[0] - G[0]) * q; v[1] = G[1] + (D[1] - G[1]) * q; v[2] = G[2] + (D[2] - G[2]) * q;
    if (YN && yn[i]) kar(v, YN, yn[i] / 255); if (KL && kl[i]) kar(v, KL, kl[i] / 255); if (mn[i]) kar(v, M, mn[i] / 255); if (yk[i]) kar(v, Y, yk[i] / 255);
    const z = ss[i], e = ek[i]; o[j] = v[0] * z + e; o[j + 1] = v[1] * z + e; o[j + 2] = v[2] * z + e; o[j + 3] = al[i]; }
  g.putImageData(d, 0, 0); if (govde.size > 60) govde.delete(govde.keys().next().value); govde.set(an, c); return c;
}
export const formaKucuk = (kt, W, arka = 0) => govdeCiz(kt, arka, W, Math.round(FH * W / FW));
/* numara rengi: kullanıcının seçtiği renk, formanın üstünde okunuyorsa; yoksa kendiliğinden */
const OKU = 42;
export const numaraOkunur = (kt, r) => Math.min(...(PAY[kt.ds] || [2, 10, 8].includes(kt.ds) ? [kt.a, kt.b] : [kt.a]).map(x => gozFark(x, r))) >= OKU;
function baskiRengi(kt, ist) { const { a, b, ds } = kt; /* numara, altındaki bütün renklerden ayrışan renk */
  const alt = [5, 9, 11].includes(ds) || !ds ? [a] : [a, b]; let en = '#fff', ed = -1; if (ist && numaraOkunur(kt, ist)) { en = ist; ed = Math.min(...alt.map(x => renkFark(x, ist))); } else for (const r of ['#ffffff', '#11161a', b, a]) { const u = Math.min(...alt.map(x => renkFark(x, r))) + (r === b ? 25 : 0); if (u > ed) { ed = u; en = r; } } return [en, alt.length > 1 || ed < 200 ? (lum(en) > .4 ? 'rgba(8,12,16,.85)' : 'rgba(255,255,255,.9)') : null];
}
export const NUMARA_TIP = ['Dolu', 'Kenarlı', 'Çizgili', 'Gölgeli'];
function yaz(g, t, x, y, boy, renk, kon, en, egri = 0, tip = 0, iki = null) {
  g.font = `900 ${boy}px "Big Shoulders Display",Impact,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(t).width, k = Math.min(1, en / w); const L = [...t]; let cx = x - w * k / 2, dol = renk;
  const cizgili = r => { const d = g.createLinearGradient(0, -boy * .36, 0, boy * .36), e = .004; d.addColorStop(0, r); for (let i = 0; i < 7; i++) { const a = .30 + i * .1, b = a + .014 + i * .0065; d.addColorStop(a - e, r); d.addColorStop(a, 'rgba(0,0,0,0)'); d.addColorStop(Math.min(1, b), 'rgba(0,0,0,0)'); d.addColorStop(Math.min(1, b + e), r); } return d; }; if (tip === 2) { dol = cizgili(renk); if (kon) kon = cizgili(kon); } /* aşağıya doğru kalınlaşan boşluklar */
  L.forEach(h => { const hw = g.measureText(h).width * k, mx = cx + hw / 2, u = (mx - x) / (en / 2 || 1); g.save(); g.translate(mx, y + egri * u * u); g.rotate(egri * u * 2 / (en / 2 || 1)); g.scale(k, 1); g.lineJoin = 'round'; if (tip === 3) { g.fillStyle = iki; g.fillText(h, boy * .045, boy * .045); } if (tip === 1) { g.lineWidth = boy * .15; g.strokeStyle = iki; g.strokeText(h, 0, 0); } else if (kon) { g.lineWidth = boy * .11; g.strokeStyle = kon; g.strokeText(h, 0, 0); } g.fillStyle = dol; g.fillText(h, 0, 0); g.restore(); cx += hw; });
}
const onbellek = new Map();
/* o: {arka, ad, no, kl, w, kol:false} */
function formaBoya(ki, kt, o) {
  const ar = o.arka ? 1 : 0, nm = ki === S.biz && !o.kl && K[ki].numara || {}, [c, g] = tuval(FW, FH); g.drawImage(govdeCiz(kt, ar), 0, 0); if (!o.orguYok) orguUygula(g); const [t, h] = tuval(FW, FH), [renk, kon] = baskiRengi(kt, nm.renk), tip = nm.tip || 0, iki = !tip ? null : [kt.b, kt.a, '#14171A', '#F5F7F7'].find(x => gozFark(x, renk) >= OKU && gozFark(x, kt.a) >= 20) || (lum(renk) > .4 ? '#14171A' : '#F5F7F7');
  if (ar) { if (o.ad) yaz(h, o.ad.toLocaleUpperCase(o.dil === 'en' ? 'en-US' : 'tr-TR'), FW / 2, 138, 54, renk, kon, 232, 9); if (o.no) yaz(h, String(o.no), FW / 2, o.ad ? 282 : 262, o.ad ? 226 : 268, renk, kon, 250, 0, tip, iki); }
  else { if (o.no) yaz(h, String(o.no), FW / 2, 282, 120, renk, kon, 160);
    /* 22 Ara akşam (kullanıcı: "göğüste arma olsun"): sol göğüs (bakana göre sağ), yakanın altı. Kıvrım gölgesi aşağıda üstüne düşer. Gerçek logo kare (60), özgün arma 56 x 65 */
    const a = o.armaYok ? null : gogus(ki, kt); if (a) { const w = (a.en === 1 ? 60 : 56) * (a.olcek || 1), y = 160; h.save(); h.shadowColor = 'rgba(0,0,0,.28)'; h.shadowBlur = 2; h.shadowOffsetY = 1; h.drawImage(a.im, 362 - w / 2, y - w * a.en / 2, w, w * a.en); h.restore(); const ys = yildizSay(ki, o); if (ys) yildizCiz(h, ys, 362, y - w * a.en / 2 - 11); } }
  h.globalCompositeOperation = 'source-atop'; h.globalAlpha = .9; h.drawImage(golge[ar], 0, 0); g.drawImage(t, 0, 0); return c;
}
/* canlı önizleme: kodlama yok, doğrudan verilen tuvale */
export function formaTuval(cv, ki, o = {}) { const c = formaBoya(ki, o.kt || kit(ki, o.kl), o), w = o.w || FW, h = Math.round(FH * w / FW); if (cv.width !== w) { cv.width = w; cv.height = h; } const g = cv.getContext('2d'); g.clearRect(0, 0, w, h); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, w, h); return cv; }
export function formaUrl(ki, o = {}) {
  const kt = o.kt || kit(ki, o.kl), ar = o.arka ? 1 : 0, w = o.w || 320, nm = ki === S.biz && K[ki].numara, an = [ki, kt.a, kt.b, kt.ds, kt.p ? JSON.stringify(kt.p) : '', ar, o.ad || '', o.no || '', w, nm ? nm.tip + (nm.renk || '') : '', ar || o.armaYok ? '' : gogusAn(ki)].join('|'); if (onbellek.has(an)) return onbellek.get(an);
  const c = formaBoya(ki, kt, o);
  const oH = Math.round(FH * w / FW), [s, z] = tuval(w, oH); z.imageSmoothingQuality = 'high'; if (w < FW / 2.2) { const [u, v] = tuval(FW / 2, FH / 2); v.imageSmoothingQuality = 'high'; v.drawImage(c, 0, 0, FW / 2, FH / 2); z.drawImage(u, 0, 0, w, oH); } else z.drawImage(c, 0, 0, w, oH);
  const url = s.toDataURL('image/webp', .9); if (onbellek.size > 260) onbellek.delete(onbellek.keys().next().value); onbellek.set(an, url); return url;
}
export const forma = (ki, o = {}, cls = '') => `<img class="forma ${cls}" src="${formaUrl(ki, o)}" alt="" draggable="false" width="${FW}" height="${FH}">`;

/* forma numarası: yalnız BİZİM takımda; gerçek kulüplerin oyuncularına numara uydurulmaz. Bir kez verilen numara oyuncuda kalır (S.takim.nolar), yeni gelen boş numarayı alır */
let noAn = '', noL = null;
export function numaralar() {
  const kd = K[S.biz].kadro, T = S.takim || (S.takim = {}), an = kd.map(x => x.id).join(); if (an === noAn && noL === T.nolar && noL) return noL; noAn = an; const E = T.nolar || {}, Y = {}, bos = new Set(Array.from({ length: 99 }, (_, i) => i + 1)), ist = { KL: [1], SGB: [2], SLB: [3], STP: [4, 5], DOS: [6], SGK: [7], OS: [8], SNT: [9], OOS: [10], SLK: [11] };
  const ver = (x, n) => { Y[x.id] = n; bos.delete(n); }, L = kd.slice().sort((a, b) => b.reyting - a.reyting || (a.id < b.id ? -1 : 1)); L.forEach(x => { const n = E[x.id]; if (n && bos.has(n)) ver(x, n); });
  L.forEach(x => { if (Y[x.id]) return; const n = (ist[x.mevki] || []).find(v => bos.has(v)); if (n) ver(x, n); }); const ust = [...bos].filter(n => n > 11); L.forEach(x => { if (!Y[x.id]) ver(x, ust.shift()); }); noL = T.nolar = Y; return Y;
}
export const numara = p => (p.ki !== S.biz ? 0 : numaralar()[p.id] || 0);
/* numara değiştir: doluysa iki oyuncu değiş tokuş eder */
export function numaraVer(id, n) { const L = { ...numaralar() }, eski = L[id], o = Object.keys(L).find(k => L[k] === n); if (o === id) return null; if (o) L[o] = eski; L[id] = n; S.takim.nolar = noL = L; return o || null; }
export const klMi = p => HAT[p.mevki] === 'KL';

/* ---------- KİMLİK (21 Ara gece). Kullanıcı: "logolar çöp, hepsini sil" → üçü de kalktı (çizilen armalar, gerçek kulüp logoları, oyunun logosu);
   dosyalar ham-indirme/eski-gorunus-21ara/ altında. Logo olan her yerde TAKIMIN İÇ SAHA FORMASI görünür (kullanıcı seçti). Göğüste arma yok.
   Logolar sonra yeniden ve çok sayıda yapılacak (karar: "100000 tane de olsa yenisini ekle, kusursuz"). */
/* ---------- ARMA (22 Ara akşam, kullanıcı: "PC'de gerçek, telefonda yeni"; "takımları tanıtmıyor") ----------
   Yerel oyunda kulübün GERÇEK logosu: Transfermarkt kimlikli kulüp arma-gercek/<id>.webp (793 kulüp, arşivden geri: ham-indirme/eski-gorunus-21ara/
   logo-kaldirma-oncesi/kulup-logolari), dünya kulübü ('w-…') arma-dunya/<w- sonrası>.png. Yayında (telefon) gerçek logo YOK (telif, yayin.js; kullanıcı kararı):
   orada özgün arma gelene kadar forma. Logosu olmayan (kendi takımımız gerçek kulüp seçmediyse, eksik dosya) yine forma.
   Yayın paketi arma-gercek/ ve arma-dunya/ almaz (araclar/yayin-paketi-9.py YASAK). Ölçüm: _olcum-22ara/karisiklik/arma_olc.py */
const [LOGO_TM, LOGO_W] = YAYIN ? [new Set(), new Set()] : await Promise.all([
  fetch('arma-gercek/liste.json', { cache: 'no-cache' }).then(r => (r.ok ? r.json() : [])).then(L => new Set(L.map(String))).catch(() => new Set()),
  fetch('arma-gercek/dunya.json', { cache: 'no-cache' }).then(r => (r.ok ? r.json() : [])).then(L => new Set(L.map(x => `${x}.png`))).catch(() => new Set())]);   /* arma-dunya/liste.json 443 KB yerine 47 KB'lık ad listesi */
export const logoUrl = ki => {
  if (YAYIN) return null; const id = String(K[ki]?.kulup || '');
  if (/^\d+$/.test(id)) return LOGO_TM.has(id) ? `arma-gercek/${id}.webp` : null;
  if (id.startsWith('w-')) { const f = `${id.slice(2)}.png`; return LOGO_W.has(f) ? `arma-dunya/${f}` : null; }
  return null;
};
/* ÖZGÜN ARMA (armaci.js): kendi takımımız Takımını kur > Arma'da seçtiğini (S.takim.arma → K[biz].arma), öbür kulüpler adlarından türeyen tarifi taşır.
   Yayında bütün kulüpler; yerelde gerçek logosu olmayanlar. Forma resmi artık kimlik değil (kullanıcı: "telefonda yeni arma"). */
export const armaTarif = ki => { const k = K[ki]; return { ...(ki === S.biz ? tarifTam(k.arma, k) : kulupTarif(k)), renk: [...k.renk], ad: k.ad }; };
const ozB = new Map();
export const ozgunUrl = (ki, w = 220) => { const T = armaTarif(ki), an = JSON.stringify([T, w]); let u = ozB.get(an); if (!u) { u = armaTuval(T, w).toDataURL('image/webp', .92); if (ozB.size > 240) ozB.delete(ozB.keys().next().value); ozB.set(an, u); } return u; };
export const armaUrl = ki => logoUrl(ki) || ozgunUrl(ki);
export const arma = (ki, cls = '') => { const u = logoUrl(ki); return `<img class="arma kimlik ${u ? 'logo' : 'ozgun'} ${cls}" src="${u || ozgunUrl(ki)}" alt="${esc(K[ki].ad)}" draggable="false"${u ? ' decoding="async"' : ''}>`; };
/* göğüs arması: gerçek logo resmi bir kez yüklenir (açılışta ligdeki takımlar önceden, en çok 1,2 sn beklenir); geç gelirse 'dl-arma' olayı ekranı yeniden çizdirir (app.js).
   Yüklenemeyen logo yerine özgün arma basılır. */
const LOGO_IM = new Map(); let logoT = 0;
const logoYukle = u => new Promise(ok => { if (LOGO_IM.has(u)) return ok(); LOGO_IM.set(u, 1); const i = new Image(); i.decoding = 'async';
  i.onload = () => { LOGO_IM.set(u, i); clearTimeout(logoT); logoT = setTimeout(() => dispatchEvent(new Event('dl-arma')), 80); ok(); }; i.onerror = () => { LOGO_IM.set(u, 2); ok(); }; i.src = u; });
/* logonun boyalı piksellerinin üçte birinden çoğu formanın göğüs rengine yakınsa (ölçüm: Liverpool kırmızı kuşu kırmızı formada kayboluyordu, fark 1) logo
   ince açık ya da koyu kontur alır, yama gibi; gerçek formalarda da aynı renkli zeminde arma çerçeveli basılır */
const KONTUR = new Map();
function konturlu(im, kt) {
  const R = PAY[kt.ds] ? [kt.a, kt.b] : [kt.a], an = `${im.src}|${R.join()}`; if (KONTUR.has(an)) return KONTUR.get(an);
  const N = 64, [, g] = tuval(N, N); g.drawImage(im, 0, 0, N, N); const d = g.getImageData(0, 0, N, N).data; let top = 0, yak = 0;
  for (let j = 0; j < d.length; j += 4) { if (d[j + 3] < 128) continue; top++; const h = '#' + [d[j], d[j + 1], d[j + 2]].map(v => v.toString(16).padStart(2, '0')).join(''); if (Math.min(...R.map(r => gozFark(h, r))) < 45) yak++; }   /* eşik 22 → 45: 2026-27 bordo Liverpool formasında kuşun kırmızısı (#DE1A23, Lab farkı ortanca 43,6) ince çizgili logoda silik kalıyordu (göğüs farkı 1,9; ölçüm arma_gogus_olc) */
  let son = null; if (top && yak / top > .33) { const B = 168, m = 9, [o, og] = tuval(B, B), [sl, sg] = tuval(B, B); sg.drawImage(im, m, m, B - 2 * m, B - 2 * m); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = lum(kt.a) > .45 ? '#14171A' : '#F5F7F7'; sg.fillRect(0, 0, B, B);
    for (let i = 0; i < 16; i++) { const t = i * Math.PI / 8; og.drawImage(sl, Math.cos(t) * 5.5, Math.sin(t) * 5.5); } og.drawImage(im, m, m, B - 2 * m, B - 2 * m); son = { im: o, en: 1, olcek: B / (B - 2 * m) }; }
  if (KONTUR.size > 80) KONTUR.delete(KONTUR.keys().next().value); KONTUR.set(an, son); return son;
}
function gogus(ki, kt) {
  const u = logoUrl(ki); if (u) { const v = LOGO_IM.get(u); if (v instanceof HTMLImageElement) return (kt && konturlu(v, kt)) || { im: v, en: 1 }; if (v === undefined) logoYukle(u); if (v !== 2) return null; }
  return { im: armaTuval(armaTarif(ki), 150), en: ARMA_H / ARMA_W };
}
const gogusAn = ki => { const ys = '|y' + yildizSay(ki), u = logoUrl(ki); if (!u) return JSON.stringify(armaTarif(ki)) + ys; const v = LOGO_IM.get(u); return u + (v instanceof HTMLImageElement ? '+' : v === 2 ? 'x' : '-') + ys; };
/* ŞAMPİYONLUK YILDIZI (22 Ara): oyun içi lig şampiyonluğu başına bir altın yıldız, en çok 5; o.yildiz ölçüm içindir (formaTuval). */
const yildizSay = (ki, o) => (o && o.yildiz != null ? o.yildiz : Math.min(5, Number(K[ki] && sampiyonluk(K[ki].id)) || 0));
function yildizCiz(h, n, x, y) { const r = 8, ara = 20; h.save(); h.fillStyle = '#D9B24C'; h.strokeStyle = 'rgba(48,32,6,.6)'; h.lineWidth = 1.3; h.shadowColor = 'rgba(0,0,0,.3)'; h.shadowBlur = 1.5; h.shadowOffsetY = 1;
  for (let i = 0; i < n; i++) { const cx = x + (i - (n - 1) / 2) * ara; h.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * 0.45 : r; h.lineTo(cx + Math.cos(a) * q, y + Math.sin(a) * q); } h.closePath(); h.fill(); h.stroke(); } h.restore(); }
if (!YAYIN) await Promise.race([Promise.all(K.map((_, ki) => { const u = logoUrl(ki); return u ? logoYukle(u) : 0; })), new Promise(r => setTimeout(r, 1200))]).catch(() => 0);
