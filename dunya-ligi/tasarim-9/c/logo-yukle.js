

export const EN_BUYUK = 40000;
const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
const beyazMi = (d, i) => d[i * 4 + 3] > 200 && Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) > 232;

 
export function zeminSil(d, w, h) {
  const gor = new Uint8Array(w * h), S = []; let n = 0;
  const at = (i) => { if (!gor[i] && beyazMi(d, i)) { gor[i] = 1; S.push(i); } };
  for (let x = 0; x < w; x++) { at(x); at((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { at(y * w); at(y * w + w - 1); }
  while (S.length) {
    const i = S.pop(), x = i % w; n++;
    if (x) at(i - 1);
    if (x < w - 1) at(i + 1);
    if (i >= w) at(i - w);
    if (i < w * (h - 1)) at(i + w);
  }
  for (let i = 0; i < gor.length; i++) if (gor[i]) d[i * 4 + 3] = 0;
  return n;
}

 
export const beyazZemin = (d, w, h) => [0, w - 1, (h - 1) * w, h * w - 1].every((i) => beyazMi(d, i));

 
export function kutu(d, w, h) {
  let a = w, b = h, c = -1, e = -1;
  for (let i = 0; i < w * h; i++) if (d[i * 4 + 3] > 12) {
    const x = i % w, y = (i - x) / w;
    if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > e) e = y;
  }
  return c < 0 ? null : [a, b, c - a + 1, e - b + 1];
}

const resimAc = (dosya) => new Promise((ok, yok) => {
  const u = URL.createObjectURL(dosya), i = new Image();
  i.onload = () => { URL.revokeObjectURL(u); ok(i); };
  i.onerror = () => { URL.revokeObjectURL(u); yok(new Error('Bu dosya açılamadı. PNG, JPG ya da WebP bir resim seç.')); };
  i.src = u;
});

 
export async function logoHazirla(dosya, sil = true) {
  if (!dosya || !/^image\//.test(dosya.type)) throw new Error('Bu dosya bir resim değil. PNG, JPG ya da WebP bir resim seç.');
  if (dosya.size > 20e6) throw new Error('Resim çok büyük. 20 MB’tan küçük bir resim seç.');
  const im = await resimAc(dosya), W = im.naturalWidth || 512, H = im.naturalHeight || 512;
  if (Math.min(W, H) < 32) throw new Error('Resim çok küçük, bulanık görünür. En az 32 piksellik bir resim seç.');
  const o = Math.min(1, 640 / Math.max(W, H)), w = Math.max(1, Math.round(W * o)), h = Math.max(1, Math.round(H * o)), [c, g] = tuval(w, h);
  g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, w, h);
  const D = g.getImageData(0, 0, w, h), beyaz = beyazZemin(D.data, w, h);
  if (beyaz && sil) { zeminSil(D.data, w, h); g.putImageData(D, 0, 0); }
  const k = kutu(D.data, w, h); if (!k) throw new Error('Resimde görünen bir şey kalmadı. Başka bir resim seç.');
  for (const N of [256, 200, 160, 128]) for (const q of [.92, .82, .7]) {
    const [b, bg] = tuval(N, N), s = (N - 4) / Math.max(k[2], k[3]);
    bg.imageSmoothingQuality = 'high';
    bg.drawImage(c, k[0], k[1], k[2], k[3], (N - k[2] * s) / 2, (N - k[3] * s) / 2, k[2] * s, k[3] * s);
    let u = b.toDataURL('image/webp', q); if (!u.startsWith('data:image/webp')) u = b.toDataURL('image/png');  
    if (u.length <= EN_BUYUK) return { resim: u, beyaz };
  }
  throw new Error('Bu resim çok ayrıntılı, kayda sığmadı. Daha sade bir logo seç.');
}
