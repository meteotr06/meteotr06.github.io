import * as T from '../../lib/three.module.min.js';
const T_ = globalThis.INSAAT_RESIM, NET = /_[nm]\.jpg$/;
export function yol(ad) { let y = ad; if (T_ && /\.(jpg|png|webp)$/.test(ad) && !ad.includes('gurultu')) { const b = ad.split('/').pop(); y = T_ + '/' + (NET.test(b) ? b : b.replace(/\.(jpg|png)$/, '.webp')); } return new URL('../../varlik/' + y, import.meta.url).href; }
export async function oku(ad) { if (T_ && typeof DecompressionStream === 'function') { const c = await fetch(yol(ad + '.gz')); if (c.ok) return new Response(c.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); } const c = await fetch(yol(ad)); if (!c.ok) throw new Error('yok: ' + ad); return c.arrayBuffer(); }
const SON = new Set(globalThis.INSAAT_SONRA || []), yukl = new T.TextureLoader(), kuyruk = [];
export const resim = (ad, tamam, hata) => { const u = yol(ad), son = SON.has(u.split('/').pop()); return yukl.load(u, t => { if (son) kuyruk.push([t, u.replace(/(\.\w+)$/, '_tam$1')]); tamam(t); }, undefined, hata); };
export async function sonraIndir(say = 2) {
  const im = new T.ImageLoader(), bek = ms => new Promise(c => setTimeout(c, ms)); let inen = 0, olmaz = 0;
  const isci = async () => { while (kuyruk.length) { const [t, u] = kuyruk.shift(); let g = null; for (let k = 0; k < 3 && !g; k++) try { g = await im.loadAsync(u); } catch { await bek(1500 * (k + 1)); } if (!g) { olmaz++; continue; } if (g.decode) await Promise.race([g.decode().catch(() => 0), bek(3000)]); t.dispose(); t.image = g; t.needsUpdate = true; inen++; await bek(120); } };
  await Promise.all(Array.from({ length: say }, isci)); return { inen, olmaz };
}
