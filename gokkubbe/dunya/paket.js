/* KUCUK INDIRME: dosyalar sikistirilmis durur (hazirla_sikistir.py), tarayicida kayipsiz acilir. Tarayici acamiyorsa ham dosya istenir. */
const sakla = new Map();
const iste = async (yol) => { const r = await fetch(yol); if (!r.ok) throw new Error(yol + " " + r.status); return r.arrayBuffer(); };
const ac = async (b) => { const u = new Uint8Array(b, 0, 2); return u[0] === 31 && u[1] === 139 ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer() : b; };   /* sunucu kendisi acip verdiyse oldugu gibi */
export const acar = typeof DecompressionStream === "function";
/* ayni dosya iki kez istenirse (iki ucak) bir kez iner. Icerigi ayni olan iki ad da (f16_dis.bin ile f16_dis_k.bin) bir kez: surum.json'daki ozetler karsilastirilir */
const tekAd = (ad) => { const k = ad.replace(/\.bin$/, "_k.bin"); try { return OZET["veri/" + k + ".gz"] && OZET["veri/" + k + ".gz"] === OZET["veri/" + ad + ".gz"] ? k : ad; } catch (e) { return ad; } };
export function getir(ad) { ad = tekAd(ad); if (!sakla.has(ad)) { const is = acar ? iste("veri/" + ad + ".gz").then(ac) : iste("veri/" + ad); sakla.set(ad, is); is.catch(() => { if (sakla.get(ad) === is) sakla.delete(ad); }); } return sakla.get(ad); }   /* 87: inmeyen dosya saklanmaz, sonraki istek yeniden dener */
export const unut = () => sakla.clear();

/* bina.paket -> bina.bin ile ayni bayt dizisi */
export async function binaGetir() {
  if (!acar) return iste("veri/bina.bin"); const b = await ac(await iste("veri/bina.paket.gz")), g = new DataView(b), boy = g.getUint32(0, true), gov = g.getUint32(4, true), n = g.getUint32(8, true), m = g.getUint32(12, true), K = new Uint8Array(b), o = new Uint8Array(boy), d = new DataView(o.buffer);
  o.set(K.subarray(16, 16 + gov)); const h = 16 + gov, a = h + 8 * n, f = a + 4 * n, s16 = (x, y, i) => (K[x + i] | K[x + y + i] << 8) << 16 >> 16; let p = gov, j = 0;
  for (let i = 0; i < n; i++) {
    for (let c = 0; c < 8; c++) o[p + c] = K[h + c * n + i]; const k = o[p]; let x = s16(a, n, i), z = s16(a + 2 * n, n, i); p += 8;
    for (let q = 0; ; q++) { d.setInt16(p, x, true); d.setInt16(p + 2, z, true); p += 4; if (q === k - 1) break; x += s16(f, m, j); z += s16(f + 2 * m, m, j); j++; }
  }
  return o.buffer;
}
/* gok.paket -> { W, H, satir(y, sc) }: RGBE satirlari; saklanmayan alt satirlar son satirin kopyasi */
export async function gokGetir(kucuk) {   /* kucuk: telefonda 1024 x 512 (87) */
  if (!acar) return null; const b = await ac(await iste(kucuk ? "veri/gok_k.paket.gz" : "veri/gok.paket.gz")), g = new DataView(b), W = g.getUint32(0, true), H = g.getUint32(4, true), K = g.getUint32(8, true), u = new Uint8Array(b, 12);
  return { W, H, satir(y, sc) { if (y >= K) return; for (let c = 0; c < 4; c++) { let t = 0, p = (c * K + y) * W; for (let x = 0, q = c; x < W; x++, q += 4) sc[q] = t = t + u[p++] & 255; } } };
}
