/* Radiance .hdr cozucu: cizici3.js ile ayni kod (oradan kopya) */
import * as THREE from "three";
/* ham .hdr dosyasinin satir okuyucusu */
function hamSatir(tampon) {
  const b = new Uint8Array(tampon); let p = 0;
  const satir = () => { let s = ""; while (p < b.length && b[p] !== 10) s += String.fromCharCode(b[p++]); p++; return s; };
  if (!satir().startsWith("#?")) throw new Error("hdr degil");
  while (satir() !== "") { /* baslik */ }
  const m = satir().match(/-Y (\d+) \+X (\d+)/); if (!m) throw new Error("hdr boyu"); const H = +m[1], W = +m[2];
  return { W, H, satir(y, sc) {
    if (b[p] !== 2 || b[p + 1] !== 2) throw new Error("hdr rle degil");
    p += 4;
    for (let c = 0; c < 4; c++) {
      let x = 0;
      while (x < W) {
        let n = b[p++];
        if (n > 128) { n -= 128; const v = b[p++]; for (let i = 0; i < n; i++) sc[(x++) * 4 + c] = v; }
        else for (let i = 0; i < n; i++) sc[(x++) * 4 + c] = b[p++];
      }
    }
  } };
}
/* RGBE cozumu cetvelden: sayi (256) x us (256) = 65.536 yarim sayi, bir kez hesaplanir. Her noktada us alma ve cevirme yapilmaz; sonuc bit bit ayni (bir-sifir/olcum/7/hdr7.mjs) */
let CET = null; const cetvel = () => { if (CET) return CET; CET = new Uint16Array(65536); for (let e = 1; e < 256; e++) { const f = Math.pow(2, e - 136); for (let s = 0; s < 256; s++) CET[e << 8 | s] = THREE.DataUtils.toHalfFloat(Math.min(65504, s * f)); } return CET; };   /* gunesin ortasi yarim sayiya sigmaz: en buyuk degerde kesilir */
/* g: ham tampon ya da paket.js: gokGetir() */
export function hdrCoz(g) {
  if (!g.satir) g = hamSatir(g);
  const { W, H } = g, out = new Uint16Array(W * H * 4), sc = new Uint8Array(W * 4), C = cetvel(), US = Float64Array.from({ length: 256 }, (_, e) => e ? Math.pow(2, e - 136) : 0), bir = THREE.DataUtils.toHalfFloat(1);
  let enP = -1, enX = 0, enY = 0;
  for (let y = 0; y < H; y++) {
    g.satir(y, sc);
    for (let x = 0; x < W; x++) {
      const p = x * 4, e = sc[p + 3], q = e << 8, o = (y * W + x) * 4, a = sc[p], b = sc[p + 1], c = sc[p + 2];
      out[o] = C[q | a]; out[o + 1] = C[q | b]; out[o + 2] = C[q | c]; out[o + 3] = bir;
      const f = US[e], pp = a * f + b * f + c * f; if (pp > enP) { enP = pp; enX = x; enY = y; }
    }
  }
  /* ufuk rengi: ufkun hemen ustundeki 2 derecelik serit ortalamasi (sis bununla ayni renk olur) */
  let ur = 0, ug = 0, ub = 0, un = 0;
  for (let y = Math.floor(H * 0.47); y < Math.floor(H * 0.495); y++) for (let x = 0; x < W; x += 4) {
    const o = (y * W + x) * 4; ur += THREE.DataUtils.fromHalfFloat(out[o]); ug += THREE.DataUtils.fromHalfFloat(out[o + 1]); ub += THREE.DataUtils.fromHalfFloat(out[o + 2]); un++;
  }
  return { W, H, veri: out, ufuk: [ur / un, ug / un, ub / un], gunes: { u: (enX + 0.5) / W, v: (enY + 0.5) / H, guc: enP } };
}

/* cevre isigi: gokyuzu + alttan yansiyan yer isigi (HDR'nin alt yarisi karanlik kaliyordu) */
export function ortamKur(THREE, R, h, yer = [.34, .335, .31]) {
  const n = h.W * h.H, v = new Uint16Array(h.veri.length); v.set(h.veri); const hf = yer.map((x) => THREE.DataUtils.toHalfFloat(x)), bir = THREE.DataUtils.toHalfFloat(1), o = h.H >> 1; for (let r = o; r < h.H; r++) { const k = Math.min(1, (r - o) / (h.H * .03)); for (let s = 0; s < h.W; s++) { const i = (r * h.W + s) * 4; for (let q = 0; q < 3; q++) v[i + q] = k >= 1 ? hf[q] : THREE.DataUtils.toHalfFloat(Math.min(60000, THREE.DataUtils.fromHalfFloat(v[i + q]) * (1 - k) + yer[q] * k)); v[i + 3] = bir; } }
  const d = new THREE.DataTexture(v, h.W, h.H, THREE.RGBAFormat, THREE.HalfFloatType); d.mapping = THREE.EquirectangularReflectionMapping; d.colorSpace = THREE.LinearSRGBColorSpace; d.magFilter = d.minFilter = THREE.LinearFilter; d.flipY = true; d.needsUpdate = true; const pm = new THREE.PMREMGenerator(R), t = pm.fromEquirectangular(d).texture; pm.dispose(); d.dispose(); return t;
}
