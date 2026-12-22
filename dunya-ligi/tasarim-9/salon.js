/* SALON — kavisli ışık duvarı, cilalı zemin. Görsel bizim: arac/salon.html'de ışık izlenerek üretildi (dosyanın üst yarısı duvarın ışığı; alt yarısı tavan lambaları, yazının arkasına düştüğü için kullanılmıyor).
   Duvar kulübün rengini yakar: renk burada, bir kez boyanır ve --salon olarak bütün odalara verilir. */
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
function hsl([r, g, b]) { const u = Math.max(r, g, b), a = Math.min(r, g, b), d = u - a, l = (u + a) / 2; return [d ? (u === r ? ((g - b) / d + 6) % 6 : u === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 : 0, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l]; }
function geri([h, s, l]) { const f = n => { const k = (n + h / 30) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return [f(0), f(8), f(4)]; }
/* ana renk yeterince renkliyse o; siyah, beyaz, gri ise ikinci renk; ikisi de renksizse çelik mavisi */
export function isikRengi([a, b]) {
  const puan = x => { const [, s, l] = hsl(rgb(x)); return s * (1 - Math.abs(2 * l - 1)) ; }, x = puan(a) > .14 || puan(a) >= puan(b) ? a : b; let [h, s, l] = hsl(rgb(x)); if (s * (1 - Math.abs(2 * l - 1)) < .1) [h, s] = [212, .42];
  const c = geri([h, Math.min(.82, Math.max(.4, s)), .36]), y = .2126 * c[0] + .7152 * c[1] + .0722 * c[2], k = Math.min(1.5, Math.max(.62, .3 / (y + .06))); /* sarı da lacivert de aynı parlaklıkta yansın */
  return c.map(v => Math.min(.95, v * Math.pow(k, .6)));
}
const onalti = c => '#' + c.map(v => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('');
let an = '', url = '', resim = {};
export async function salonBoya(renk) {
  const genis = innerWidth >= 1000 && innerWidth >= innerHeight, ad = genis ? 'desktop' : 'mobile', c = isikRengi(renk), k = ad + onalti(c), kok = document.documentElement.style; kok.setProperty('--led', onalti(c)); kok.setProperty('--ledk', onalti(c.map((v, i) => v * .22 + [.012, .03, .045][i]))); if (k === an) return; an = k;
  try {
    const i = resim[ad] ||= await new Promise((t, r) => { const x = new Image(); x.onload = () => t(x); x.onerror = r; x.src = `gercek/mekan/salon-${ad}.webp`; });
    const W = i.naturalWidth, H = i.naturalHeight / 2, al = y => { const t = document.createElement('canvas'); t.width = W; t.height = H; const g = t.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, y, W, H, 0, 0, W, H); return [t, g, g.getImageData(0, 0, W, H)]; };
    const [t, g, L] = al(0), D = L.data, DUR = [0, .22, .58, 1], R = [0, 1, 2].map(n => [[.01, .0175, .03][n], (c[n] * .34 + [.0075, .034, .0975][n]) * .6, c[n] * .688 + [.0015, .0068, .0195][n], (c[n] * .8 + [.14, .2, .184][n]) * .92]);
    const T = R.map(q => Float32Array.from({ length: 256 }, (_, v) => { const x = v / 255; let j = 0; while (j < 2 && x > DUR[j + 1]) j++; const o = (x - DUR[j]) / (DUR[j + 1] - DUR[j]); return (q[j] + (q[j + 1] - q[j]) * o) * 255; }));
    let s = 1; for (let p = 0; p < D.length; p += 4) { const v = D[p] ; s = (s * 16807) % 2147483647; const n = s / 2147483647 - .5; D[p] = T[0][v] + n; D[p + 1] = T[1][v] + n; D[p + 2] = T[2][v] + n; }
    g.putImageData(L, 0, 0); const bl = await new Promise(r => t.toBlob(r, 'image/webp', .93)); if (k !== an) return; const eski = url; url = URL.createObjectURL(bl); kok.setProperty('--salon', `url(${url})`); if (eski) setTimeout(() => URL.revokeObjectURL(eski), 1500);
  } catch (e) { if (k === an) an = ''; /* görsel yoksa düz renk geçişi kalır */ }
}
