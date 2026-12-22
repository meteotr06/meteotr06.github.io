/* STAT — ev sahibinin renkleri gerçek stat görüntüsüne basılır: seyirci (gercek/tribun.webp maskesi, kişi kişi iki renk) ve ışıklı reklam panosu. */
import { K, lum } from './motor.js';
import { gozFark } from './gorsel.js';

const yuk = s => { const i = new Image(); i.src = s; return i; }, YAYIN = yuk('gercek/yayin.webp'), TRB = yuk('gercek/tribun.webp'), RW = 2600, TH = 290, P0 = 286, P1 = 330;
const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, cs = c => `rgb(${c.map(v => Math.round(Math.max(0, Math.min(255, v)))).join()})`;
const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
let gecici = null;
export const statHazir = () => Promise.all([YAYIN, TRB].map(i => i.decode().catch(() => 0)));
/* pano rengi: kulübün rengi; yazı, üstünde okunan öbür renk */
export function panoRengi(ki) { const [a, b] = K[ki].renk, z = lum(a) > .78 && lum(b) < .6 ? b : a, y = [b, a, '#F5F7F7', '#14171A'].find(x => x !== z && gozFark(x, z) >= 45) || (lum(z) > .4 ? '#14171A' : '#F5F7F7'); return [z, y]; }
function pano(g, ki, yazi) { /* kaynak ölçüsünde çizer: 2600 × 44 şerit */
  const [z, y] = panoRengi(ki), H = P1 - P0, ad = (yazi || K[ki].ad).toLocaleUpperCase('tr-TR'), zem = cs(rgb(z).map(v => v * .8 + 4)); g.save(); g.beginPath(); g.rect(0, P0, RW, H); g.clip(); g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = `900 ${H * .84}px "Big Shoulders Display",Impact,sans-serif`; if ('letterSpacing' in g) g.letterSpacing = '2px';
  const w1 = Math.max(250, g.measureText(ad).width + 74), w2 = yazi ? 0 : 248, per = w1 + w2, n = Math.ceil(RW / 2 / per) + 1;
  for (let i = -n; i <= n; i++) { const x = RW / 2 + i * per - w1 / 2; g.fillStyle = zem; g.fillRect(x, P0, w1 + .5, H); g.fillStyle = y; g.fillText(ad, x + w1 / 2 + 1, P0 + H * .54); if (w2) { g.fillStyle = '#070a0d'; g.fillRect(x + w1, P0, w2 + .5, H); g.fillStyle = '#c9d1d4'; g.fillText('DÜNYA LİGİ', x + w1 + w2 / 2 + 1, P0 + H * .54); } }
  if ('letterSpacing' in g) g.letterSpacing = '0px'; g.fillStyle = 'rgba(0,0,0,.2)'; for (let q = P0; q < P1; q += 3) g.fillRect(0, q, RW, 1); /* ışıklı pano satırları */
  const l = g.createLinearGradient(0, P0, 0, P1); l.addColorStop(0, 'rgba(0,0,0,.35)'); l.addColorStop(.16, 'rgba(0,0,0,0)'); l.addColorStop(.86, 'rgba(0,0,0,0)'); l.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = l; g.fillRect(0, P0, RW, H);
  const k = g.createRadialGradient(RW / 2, P0, RW * .22, RW / 2, P0, RW * .56); k.addColorStop(0, 'rgba(0,0,0,0)'); k.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = k; g.fillRect(0, P0, RW, H); g.restore();
  g.save(); g.globalCompositeOperation = 'screen'; const p = g.createLinearGradient(0, P1, 0, P1 + 34), c = rgb(z).map(v => v * .3); p.addColorStop(0, cs(c)); p.addColorStop(1, 'rgb(0,0,0)'); g.fillStyle = p; g.fillRect(RW * .1, P1, RW * .8, 34); g.restore(); /* çime vuran ışık */
}
/* görüntünün (sx, sy, sw, sh) parçasını g'ye ev sahibinin renkleriyle çizer */
export function statCiz(g, ki, sx, sy, sw, sh, dw, dh) {
  if (!YAYIN.naturalWidth) return false; const q = dw / sw; g.drawImage(YAYIN, sx, sy, sw, sh, 0, 0, dw, dh);
  if (TRB.naturalWidth && sy < TH) { const h = TH - sy, W = Math.round(dw), H = Math.round(h * q); if (!gecici) gecici = tuval(W, H); if (gecici.width !== W || gecici.height !== H) { gecici.width = W; gecici.height = H; } const t = gecici.getContext('2d');
    [0, 1].forEach(i => { let c = rgb(K[ki].renk[i]).map(v => v * .95 + 12); const en = Math.max(...c); if (en < 120) c = c.map(v => v * 120 / en); t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, W, H); t.drawImage(TRB, sx, sy + i * TH, sw, h, 0, 0, W, H); t.globalCompositeOperation = 'source-in'; t.fillStyle = cs(c); t.fillRect(0, 0, W, H); g.save(); g.globalCompositeOperation = 'screen'; g.drawImage(gecici, 0, 0); g.restore(); }); }
  if (sy + sh > P0) { g.save(); g.scale(q, dh / sh); g.translate(-sx, -sy); pano(g, ki); g.restore(); } return true;
}
/* maç yayını: bütün zemin, ev sahibi için bir kez boyanır */
let son = { an: '', c: null };
export const statAn = ki => [K[ki].ad, K[ki].renk, TRB.naturalWidth ? 1 : 0].join();
export function statZemin(resim, ki) { if (!YAYIN.naturalWidth) return resim; const an = statAn(ki); if (son.an === an) return son.c; const c = son.c || tuval(RW, YAYIN.naturalHeight); statCiz(c.getContext('2d'), ki, 0, 0, RW, YAYIN.naturalHeight, RW, YAYIN.naturalHeight); son = { an, c }; return c; }
/* gol anında pano: yalnız şerit, kaynak ölçüsünde ayrı tuval */
let gp = { an: '', c: null };
export function golPanosu(ki) { const an = statAn(ki); if (gp.an === an) return gp.c; const c = tuval(RW, P1 - P0), g = c.getContext('2d'); g.translate(0, -P0); pano(g, ki, 'Gol'); gp = { an, c }; return c; }
export const PANO = { y: P0, h: P1 - P0 };
