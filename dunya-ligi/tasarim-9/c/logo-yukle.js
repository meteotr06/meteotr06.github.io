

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

const HATA_BOS = 'Resimde görünen bir şey kalmadı. Başka bir resim seç.';


function kaynakKur(im, W, H, pay) {
  const o = Math.min(1, 640 / Math.max(W, H)), w = Math.max(1, Math.round(W * o)), h = Math.max(1, Math.round(H * o)), [c, g] = tuval(w, h);
  g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, w, h);
  const D = g.getImageData(0, 0, w, h), beyaz = pay > 0 && beyazZemin(D.data, w, h), ham = { c, k: pay ? kutu(D.data, w, h) : [0, 0, w, h] }; let silik = null;
  if (!ham.k) throw new Error(HATA_BOS);
  return { beyaz, pay, yuz(sil) {
    if (!beyaz || !sil) return ham;
    if (!silik) { const [c2, g2] = tuval(w, h), D2 = g.getImageData(0, 0, w, h); zeminSil(D2.data, w, h); g2.putImageData(D2, 0, 0); silik = { c: c2, k: kutu(D2.data, w, h) }; }
    if (!silik.k) throw new Error(HATA_BOS);
    return silik;
  } };
}

 
export async function logoAc(dosya) {
  if (!dosya || !/^image\//.test(dosya.type)) throw new Error('Bu dosya bir resim değil. PNG, JPG ya da WebP bir resim seç.');
  if (dosya.size > 20e6) throw new Error('Resim çok büyük. 20 MB’tan küçük bir resim seç.');
  const im = await resimAc(dosya), W = im.naturalWidth || 512, H = im.naturalHeight || 512;
  if (Math.min(W, H) < 32) throw new Error('Resim çok küçük, bulanık görünür. En az 32 piksellik bir resim seç.');
  return kaynakKur(im, W, H, 4);
}
 
export const GOMULU = /^data:image\/(?:webp|png);base64,[A-Za-z0-9+/]+=*$/;
export const logoKayitli = (r) => new Promise((ok, yok) => {
  if (!GOMULU.test(String(r))) { yok(new Error(HATA_BOS)); return; }
  const i = new Image(); i.onload = () => { try { ok(kaynakKur(i, i.naturalWidth, i.naturalHeight, 0)); } catch (e) { yok(e); } }; i.onerror = () => yok(new Error(HATA_BOS)); i.src = r;
});

 
export const EN_AZ = .5, EN_COK = 3;
 
export function logoSinir(q, a) {
  const k = q.yuz(a.sil).k, m = Math.max(k[2], k[3]); a.o = Math.max(EN_AZ, Math.min(EN_COK, a.o));
  for (const [e, n] of [['x', 2], ['y', 3]]) { const u = (k[n] / m) * a.o, s = (u + 1) / 2 - .25 * Math.min(1, u); a[e] = Math.max(-s, Math.min(s, a[e])); }
  return a;
}
 
export function logoCiz(g, N, q, a) {
  const { c, k } = q.yuz(a.sil), s = (N - q.pay) / Math.max(k[2], k[3]) * a.o;
  g.imageSmoothingQuality = 'high';
  g.drawImage(c, k[0], k[1], k[2], k[3], (N - k[2] * s) / 2 + a.x * N, (N - k[3] * s) / 2 + a.y * N, k[2] * s, k[3] * s);
}
 
export function logoKes(q, a) {
  for (const N of [256, 200, 160, 128]) for (const nit of [.92, .82, .7]) {
    const [b, bg] = tuval(N, N); logoCiz(bg, N, q, a);
    if (N === 256 && nit === .92 && !kutu(bg.getImageData(0, 0, N, N).data, N, N)) throw new Error(HATA_BOS);
    let u = b.toDataURL('image/webp', nit); if (!u.startsWith('data:image/webp')) u = b.toDataURL('image/png');  
    if (u.length <= EN_BUYUK) return u;
  }
  throw new Error('Bu resim çok ayrıntılı, kayda sığmadı. Daha sade bir logo seç.');
}
 
export async function logoHazirla(dosya, sil = true) { const q = await logoAc(dosya); return { resim: logoKes(q, { sil, o: 1, x: 0, y: 0 }), beyaz: q.beyaz }; }
