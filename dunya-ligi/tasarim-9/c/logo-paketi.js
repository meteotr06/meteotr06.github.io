

const DEPO = 'dl-logo', RAF = 'p', BOZUK = 'Bu dosya logo dosyası değil.';
const ac = () => new Promise((ok, yok) => { const r = indexedDB.open(DEPO, 1); r.onupgradeneeded = () => r.result.createObjectStore(RAF); r.onsuccess = () => ok(r.result); r.onerror = () => yok(r.error); });
const is = async (kip, f) => { const d = await ac(); try { return await new Promise((ok, yok) => { const t = d.transaction(RAF, kip), q = f(t.objectStore(RAF)); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => yok(t.error || new Error('depo')); }); } finally { d.close(); } };
const LOGO = /^(?:\d{1,8}|[wo]-[\w-]{1,60})$/, FOTO = /^[a-z0-9_-]{2,40}$/i, sayi = (x) => Number.isFinite(x);
export async function paketCoz(dosya) {
  if (!dosya || dosya.size < 12) throw new Error(BOZUK);
  const b = new Uint8Array(await dosya.slice(0, 8).arrayBuffer()); if (String.fromCharCode(...b.slice(0, 4)) !== 'DLP1') throw new Error(BOZUK);
  const n = new DataView(b.buffer).getUint32(4, true), bas = 8 + n; if (n > 4e6 || bas > dosya.size) throw new Error(BOZUK);
  let x; try { x = JSON.parse(await dosya.slice(8, bas).text()); } catch { throw new Error(BOZUK); }
  if (!x || x.tur !== 'dunya-ligi-logo') throw new Error(BOZUK);
  const sec = (o, ad) => { const m = new Map(); for (const [k, v] of Object.entries(o || {})) if (ad.test(k) && Array.isArray(v) && v.every(sayi) && v[0] >= 0 && v[1] > 0 && v[1] < 2e5 && bas + v[0] + v[1] <= dosya.size) m.set(k, v); return m; };
  const L = sec(x.logo, LOGO), F = sec(x.foto, FOTO); const ek = x.ek === 1; if (ek ? !L.size && !F.size : !L.size) throw new Error('Dosyada logo bulunamadı.');
  const adres = new Map(), url = (t, k, m) => { const v = m.get(k); if (!v) return null; let u = adres.get(t + k); if (!u) { u = URL.createObjectURL(dosya.slice(bas + v[0], bas + v[0] + v[1], 'image/webp')); adres.set(t + k, u); } return u; };
  return { ek, nLogo: L.size, nFoto: F.size, varL: (k) => L.has(k), varF: (k) => F.has(k), anahtar: [L, F], logo: (k) => url('l', k, L), foto: (k) => url('f', k, F), hiza: (k) => { const v = F.get(k); return v && v.length > 4 ? v.slice(2, 5) : null; } };
}
 
const birlestir = (a, e) => { if (!a || !e) return a || e || null; const say = (n) => { let t = a.anahtar[n].size; for (const k of e.anahtar[n].keys()) if (!a.anahtar[n].has(k)) t++; return t; };
  return { nLogo: say(0), nFoto: say(1), logo: (k) => (a.varL(k) ? a : e).logo(k), foto: (k) => (a.varF(k) ? a : e).foto(k), hiza: (k) => (a.varF(k) ? a : e).hiza(k) }; };
const al = async (ad) => { try { const d = await is('readonly', (r) => r.get(ad)); return d ? await paketCoz(d) : null; } catch { return null; } };
let okunan = null;
export const paketOku = () => okunan || (okunan = (async () => { if (!globalThis.indexedDB) return null; return Promise.race([Promise.all([al('dosya'), al('ek')]).then(([a, e]) => birlestir(a, e)), new Promise((ok) => setTimeout(() => ok(null), 2500))]); })());
export async function paketYaz(dosya) { if (dosya.size > 9e7) throw new Error('Dosya çok büyük.'); const p = await paketCoz(dosya); await is('readwrite', (r) => r.put(new Blob([dosya]), p.ek ? 'ek' : 'dosya')); return p; }
export const paketSil = () => is('readwrite', (r) => { r.delete('ek'); return r.delete('dosya'); });
