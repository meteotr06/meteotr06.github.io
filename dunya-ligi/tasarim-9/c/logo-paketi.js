

const DEPO = 'dl-logo', RAF = 'p', BOZUK = 'Bu dosya logo dosyası değil.';
const ac = () => new Promise((ok, yok) => { const r = indexedDB.open(DEPO, 1); r.onupgradeneeded = () => r.result.createObjectStore(RAF); r.onsuccess = () => ok(r.result); r.onerror = () => yok(r.error); });
const is = async (kip, f) => { const d = await ac(); try { return await new Promise((ok, yok) => { const t = d.transaction(RAF, kip), q = f(t.objectStore(RAF)); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => yok(t.error || new Error('depo')); }); } finally { d.close(); } };
const LOGO = /^(?:\d{1,8}|w-[\w-]{1,60})$/, FOTO = /^[a-z0-9_-]{2,40}$/i, sayi = (x) => Number.isFinite(x);
export async function paketCoz(dosya) {
  if (!dosya || dosya.size < 12) throw new Error(BOZUK);
  const b = new Uint8Array(await dosya.slice(0, 8).arrayBuffer()); if (String.fromCharCode(...b.slice(0, 4)) !== 'DLP1') throw new Error(BOZUK);
  const n = new DataView(b.buffer).getUint32(4, true), bas = 8 + n; if (n > 4e6 || bas > dosya.size) throw new Error(BOZUK);
  let x; try { x = JSON.parse(await dosya.slice(8, bas).text()); } catch { throw new Error(BOZUK); }
  if (!x || x.tur !== 'dunya-ligi-logo') throw new Error(BOZUK);
  const sec = (o, ad) => { const m = new Map(); for (const [k, v] of Object.entries(o || {})) if (ad.test(k) && Array.isArray(v) && v.every(sayi) && v[0] >= 0 && v[1] > 0 && v[1] < 2e5 && bas + v[0] + v[1] <= dosya.size) m.set(k, v); return m; };
  const L = sec(x.logo, LOGO), F = sec(x.foto, FOTO); if (!L.size) throw new Error('Dosyada logo bulunamadı.');
  const adres = new Map(), url = (t, k, m) => { const v = m.get(k); if (!v) return null; let u = adres.get(t + k); if (!u) { u = URL.createObjectURL(dosya.slice(bas + v[0], bas + v[0] + v[1], 'image/webp')); adres.set(t + k, u); } return u; };
  return { nLogo: L.size, nFoto: F.size, logo: (k) => url('l', k, L), foto: (k) => url('f', k, F), hiza: (k) => { const v = F.get(k); return v && v.length > 4 ? v.slice(2, 5) : null; } };
}
let okunan = null;
export const paketOku = () => okunan || (okunan = (async () => { try { if (!globalThis.indexedDB) return null; const d = await Promise.race([is('readonly', (r) => r.get('dosya')), new Promise((ok) => setTimeout(ok, 2500))]); return d ? await paketCoz(d) : null; } catch { return null; } })());
export async function paketYaz(dosya) { if (dosya.size > 9e7) throw new Error('Dosya çok büyük.'); const p = await paketCoz(dosya); await is('readwrite', (r) => r.put(new Blob([dosya]), 'dosya')); return p; }
export const paketSil = () => is('readwrite', (r) => r.delete('dosya'));
