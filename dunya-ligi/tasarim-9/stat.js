/* STAT — ev sahibinin renkleri gerçek stat görüntüsüne basılır: seyirci (tribün maskesi, kişi kişi iki renk) ve ışıklı reklam panosu.
   Yayın karesi tek yerde, KARE: resim, homografi (macsahne.js kullanır), tribün maskesi, pano yeri, kamera, flaş bandı. */
import { K, lum } from './motor.js';
import { gozFark } from './gorsel.js';

const KARELER = {
  /* 22 Ara (Opus): yapay yayın karesi (gercek/yayin.webp + tribun.webp, ~628 KB) ÇIKARILDI: yeni kare doğrulandı (homografi bağımsız ölçümde ort 2,80 px),
     eski kare adları burada durdukça yayın paketine giriyordu. Geri dönüş: _eski/yayin-karesi-22ara/stat.js.iki-kare-opus (KARELER.eski) */
  /* gerçek fotoğraf: Estádio Nilton Santos 2017 (Phill ad, CC BY-SA 4.0; rötuşlu: koltuk armaları, marka panoları, bando ve pankart silindi).
     H: gercek-s1/saha-yayin-nilton.json (saha çizgilerinden ölçüldü, araç gercek-s1/arac-yayin/olc_homografi.py). Maske: arac-yayin/tribun_nilton.py.
     pano: uzak pistte, taç çizgisinin 2,5 m gerisinde yere basan şerit (alt kenar homografiden: x -1,5 m ve 106,5 m), 22 px.
     kam.pay: uzak taç çizgisinin üstünde kalan (tribün + pist) en çok görüntü payı. onizleme: dışarıdan istenen satırların bu karedeki kayması. */
  nilton: { src: 'gercek-s1/yayin-nilton.webp', trb: 'gercek-s1/tribun-nilton.webp', TH: 500, H: [[0.57870226, -0.30663614, 21.20779596], [-0.02210233, -0.01623966, 52.55576002], [-0.00075072, -0.00442582, 1.0]],
    pano: { x0: 549.7, y0: 543.4, x1: 2241.0, y1: 562.6, h: 22 }, isik: { x0: 550, x1: 2241, h: 18 }, kam: { masa: [.66, .52], tel: [.64, .5], pay: .3 }, flas: [300, 140], onizleme: 222, gok: 0, boy: 1.08 },   /* boy: figür boyu katı (1,84 m × bu × yatay metre). Ölçüldü (Opus 22 Ara, karenin kendisinde): kale direği sağda ~52 px, solda ~47 px; dikey metre yatay metrenin 0,93-1,03 katı.
      Eski kat 1,22 ile kaleci üst direk boyundaydı (1,29 kat büyük, doğrulayıcı); 1,08 ≈ gerçeğin %10 üstü (telefonda seçilebilsin). gok: karenin üstündeki gökyüzü payı; bu karede gök yok (en üst tribün): akşam morluğu ve yağmur yansıması tribüne basılmaz */
};
export const KARE = KARELER.nilton;

const yuk = s => { const i = new Image(); i.src = s; return i; }, YAYIN = yuk(KARE.src), TRB = yuk(KARE.trb), RW = 2600, TH = KARE.TH;
const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, cs = c => `rgb(${c.map(v => Math.round(Math.max(0, Math.min(255, v)))).join()})`;
const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
let gecici = null;
export const statHazir = () => Promise.all([YAYIN, TRB].map(i => i.decode().catch(() => 0)));
/* pano rengi: kulübün rengi; yazı, üstünde okunan öbür renk */
export function panoRengi(ki) { const [a, b] = K[ki].renk, z = lum(a) > .78 && lum(b) < .6 ? b : a, y = [b, a, '#F5F7F7', '#14171A'].find(x => x !== z && gozFark(x, z) >= 45) || (lum(z) > .4 ? '#14171A' : '#F5F7F7'); return [z, y]; }
/* düz şerit (Wp × H): kulüp adı ve DÜNYA LİGİ dilimleri, ışıklı pano satırları, gölgeler. Ölçüler eski 44 px'lik panoya göre, k katıyla */
function serit(ki, yazi, Wp, H) {
  const [z, y] = panoRengi(ki), k = H / 44, ad = (yazi || K[ki].ad).toLocaleUpperCase('tr-TR'), zem = cs(rgb(z).map(v => v * .8 + 4)), c = tuval(Math.ceil(Wp), H), g = c.getContext('2d');
  g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = `900 ${H * .84}px "Big Shoulders Display",Impact,sans-serif`; if ('letterSpacing' in g) g.letterSpacing = `${2 * k}px`;
  const w1 = Math.max(250 * k, g.measureText(ad).width + 74 * k), w2 = yazi ? 0 : 248 * k, per = w1 + w2, n = Math.ceil(Wp / 2 / per) + 1;
  for (let i = -n; i <= n; i++) { const x = Wp / 2 + i * per - w1 / 2; g.fillStyle = zem; g.fillRect(x, 0, w1 + .5, H); g.fillStyle = y; g.fillText(ad, x + w1 / 2 + k, H * .54); if (w2) { g.fillStyle = '#070a0d'; g.fillRect(x + w1, 0, w2 + .5, H); g.fillStyle = '#c9d1d4'; g.fillText('DÜNYA LİGİ', x + w1 + w2 / 2 + k, H * .54); } }
  if ('letterSpacing' in g) g.letterSpacing = '0px'; g.fillStyle = 'rgba(0,0,0,.2)'; for (let q = 0; q < H; q += 3) g.fillRect(0, q, Wp, 1); /* ışıklı pano satırları */
  const l = g.createLinearGradient(0, 0, 0, H); l.addColorStop(0, 'rgba(0,0,0,.35)'); l.addColorStop(.16, 'rgba(0,0,0,0)'); l.addColorStop(.86, 'rgba(0,0,0,0)'); l.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = l; g.fillRect(0, 0, Wp, H);
  const r = g.createRadialGradient(Wp / 2, 0, Wp * .22, Wp / 2, 0, Wp * .56); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = r; g.fillRect(0, 0, Wp, H);
  return [c, z];
}
function pano(g, ki, yazi, isikli = true) { /* kaynak ölçüsünde çizer: şerit KARE.pano'ya oturur (alt kenar yerde, eğim dikey kaydırmayla) */
  const P = KARE.pano, I = KARE.isik, Wp = P.x1 - P.x0, H = P.h, [c, z] = serit(ki, yazi, Wp, H);
  g.save(); g.transform(1, (P.y1 - P.y0) / Wp, 0, 1, P.x0, P.y0 - H); g.drawImage(c, 0, 0);
  if (isikli) { g.globalCompositeOperation = 'screen'; const p = g.createLinearGradient(0, H, 0, H + I.h), q = rgb(z).map(v => v * .3); p.addColorStop(0, cs(q)); p.addColorStop(1, 'rgb(0,0,0)'); g.fillStyle = p; g.fillRect(I.x0 - P.x0, H, I.x1 - I.x0, I.h); } /* çime vuran ışık */
  g.restore();
}
/* görüntünün (sx, sy, sw, sh) parçasını g'ye ev sahibinin renkleriyle çizer */
function ciz(g, ki, sx, sy, sw, sh, dw, dh) {
  if (!YAYIN.naturalWidth) return false; const q = dw / sw; g.drawImage(YAYIN, sx, sy, sw, sh, 0, 0, dw, dh);
  if (TRB.naturalWidth && sy < TH) { const h = TH - sy, W = Math.round(dw), H = Math.round(h * q); if (!gecici) gecici = tuval(W, H); if (gecici.width !== W || gecici.height !== H) { gecici.width = W; gecici.height = H; } const t = gecici.getContext('2d');
    [0, 1].forEach(i => { let c = rgb(K[ki].renk[i]).map(v => v * .95 + 12); const en = Math.max(...c); if (en < 120) c = c.map(v => v * 120 / en); t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, W, H); t.drawImage(TRB, sx, sy + i * TH, sw, h, 0, 0, W, H); t.globalCompositeOperation = 'source-in'; t.fillStyle = cs(c); t.fillRect(0, 0, W, H); g.save(); g.globalCompositeOperation = 'screen'; g.drawImage(gecici, 0, 0); g.restore(); }); }
  if (sy + sh > PANO.y) { g.save(); g.scale(q, dh / sh); g.translate(-sx, -sy); pano(g, ki); g.restore(); } return true;
}
/* dışarıdan (takim.js önizlemesi) istenen satırlar eski karenin düzenindedir: 128-342 = seyirci + pano. Bu karede aynı şerit KARE.onizleme kadar aşağıda */
export const statCiz = (g, ki, sx, sy, sw, sh, dw, dh) => ciz(g, ki, sx, sy + KARE.onizleme, sw, sh, dw, dh);
/* maç yayını: bütün zemin, ev sahibi için bir kez boyanır */
let son = { an: '', c: null };
export const statAn = ki => [K[ki].ad, K[ki].renk, TRB.naturalWidth ? 1 : 0].join();
export function statZemin(resim, ki) { if (!YAYIN.naturalWidth) return resim; const an = statAn(ki); if (son.an === an) return son.c; const c = son.c || tuval(RW, YAYIN.naturalHeight); ciz(c.getContext('2d'), ki, 0, 0, RW, YAYIN.naturalHeight, RW, YAYIN.naturalHeight); son = { an, c }; return c; }
/* gol anında pano: yalnız şerit (eğik şeridi saran satırlar), kaynak ölçüsünde ayrı tuval */
let gp = { an: '', c: null };
export function golPanosu(ki) { const an = statAn(ki); if (gp.an === an) return gp.c; const c = tuval(RW, PANO.h), g = c.getContext('2d'); g.translate(0, -PANO.y); pano(g, ki, 'Gol', false); gp = { an, c }; return c; }
export const PANO = (() => { const P = KARE.pano, y = Math.floor(Math.min(P.y0, P.y1) - P.h); return { y, h: Math.ceil(Math.max(P.y0, P.y1)) - y }; })();
