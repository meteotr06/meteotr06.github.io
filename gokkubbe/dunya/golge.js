/* BINA GOLGESI: binalarin yere dusen golgesi. Her 1 km karo icin kose cizgisi gunesin ters yonune, boyu kadar surulup kucuk bir resme basilir (golge boyu = yukseklik / tan(gunes yuksekligi));
   8 x 8 km'lik resim donerek kullanilir (konum mod 8 km), araziyi boyayan kod oradan okur. Kare basina en cok bir karo basilir. */
import * as THREE from "three";
export function golgeKur({ UN, R, bina, kucuk }) {
  const N = kucuk ? 256 : 512, B = 8, M = kucuk ? 2100 : 3000, T = new THREE.DataTexture(new Uint8Array(N * B * N * B * 2), N * B, N * B, THREE.RGFormat); T.wrapS = T.wrapT = THREE.RepeatWrapping; T.magFilter = T.minFilter = THREE.LinearFilter; T.unpackAlignment = 1; T.needsUpdate = true;
  const kay = new THREE.DataTexture(new Uint8Array(N * N * 2), N, N, THREE.RGFormat), yer = new THREE.Vector2(), tv = document.createElement("canvas"); tv.width = tv.height = N; const c = tv.getContext("2d", { willReadFrequently: true }), sahip = new Map(), har = new Map(bina.karo.map((k) => [k.kx + "," + k.kz, k]));
  UN.binaG.value = T; UN.binaGM.value = M;
  const p = [], q = [], uzak = (kx, kz, x, z) => Math.hypot(Math.max(0, Math.abs(x - kx * 1000 - 500) - 500), Math.max(0, Math.abs(z - kz * 1000 - 500) - 500));
  /* komsu karo birazdan kurulacaksa bekle: yoksa ayni resim her komsuda yeniden basilir */
  const bekle = (X, Z, x, z) => { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const k = har.get(X + a + "," + (Z + b)); if (k && !k.mesh && uzak(X + a, Z + b, x, z) < bina.menzil.value) return true; } return false; };
  const imza = (kx, kz) => { let s = kx + "," + kz + ":"; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const k = har.get(kx + a + "," + (kz + b)); s += k && k.mesh ? 1 : 0; } return s; };
  /* 2B dis bukey cerceve (tek zincir): dort koseli evde golge cizgisi tam budur */
  const capraz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  function cerceve(n) { p.length = n; p.sort((a, b) => a[0] - b[0] || a[1] - b[1]); q.length = 0; for (let i = 0; i < n; i++) { while (q.length > 1 && capraz(q[q.length - 2], q[q.length - 1], p[i]) <= 0) q.pop(); q.push(p[i]); } const t = q.length + 1; for (let i = n - 2; i >= 0; i--) { while (q.length >= t && capraz(q[q.length - 2], q[q.length - 1], p[i]) <= 0) q.pop(); q.push(p[i]); } c.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) c.lineTo(q[i][0], q[i][1]); }
  function bas(kx, kz) { for (const it = basA(kx, kz); !it.next().done;); }
  function* basA(kx, kz) { let say = 0;
    const g = UN.gunYon.value, sx = -g.x / Math.max(g.y, .16), sz = -g.z / Math.max(g.y, .16), o = N / 1000, D = kay.image.data; let dolu = false, yol = new Path2D(); c.globalCompositeOperation = "source-over"; c.fillStyle = "#000"; c.fillRect(0, 0, N, N); c.globalCompositeOperation = "lighten"; c.lineJoin = "bevel"; c.beginPath();
    /* kirmizi: golge. Yesil: binanin cevresi (tam: 2,2 m kaldirim, ucte bir: 11 m'ye kadar sokak) */
    const dok = () => { c.fillStyle = "#f00"; c.fill("nonzero"); c.strokeStyle = "#005a00"; c.lineWidth = 22 * o; c.stroke(yol); c.strokeStyle = c.fillStyle = "#0f0"; c.lineWidth = 4.4 * o; c.stroke(yol); c.fill(yol); yol = new Path2D(); c.getImageData(0, 0, 1, 1); /* tarayici cizimi biriktirip en sonda topluca yapar (olculen: tek karede 17 ms); bir nokta okumak o ana kadarkini hemen bitirtir */ c.beginPath(); };
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const k = har.get(kx + a + "," + (kz + b)); if (!k || !k.mesh) continue; const K = k.kutu, P = k.mesh.geometry.attributes.position.array, H = k.mesh.geometry.attributes.taban.array, x0 = kx * 1000, z0 = kz * 1000, ox = k.kx * 1000 + 500 - x0, oz = k.kz * 1000 + 500 - z0;
      for (let i = 0; i < K.length; i += 5) { const v0 = k.kose[i / 5 * 2], n = k.kose[i / 5 * 2 + 1]; if (!n) continue; const h = Math.max(0, P[v0 * 3 + 4] - H[v0]), dx = sx * h, dz = sz * h;
        if (K[i + 1] + Math.max(0, dx) + 11 < x0 || K[i] + Math.min(0, dx) - 11 > x0 + 1000 || K[i + 3] + Math.max(0, dz) + 11 < z0 || K[i + 2] + Math.min(0, dz) - 11 > z0 + 1000) continue; dolu = true; if (++say % 24 === 0) { dok(); yield; }
        for (let e = 0; e < n; e++) { const j = (v0 + e * 2) * 3; yol[e ? "lineTo" : "moveTo"]((P[j] + ox) * o, (P[j + 2] + oz) * o); } yol.closePath();
        if (n <= 5) { for (let e = 0; e < n; e++) { const j = (v0 + e * 2) * 3, x = (P[j] + ox) * o, z = (P[j + 2] + oz) * o; (p[e * 2] = p[e * 2] || [0, 0])[0] = x; p[e * 2][1] = z; (p[e * 2 + 1] = p[e * 2 + 1] || [0, 0])[0] = x + dx * o; p[e * 2 + 1][1] = z + dz * o; } cerceve(n * 2); }
        else for (let e = 0; e < n; e++) { /* girintili bina: her duvarin golgesi ayri dortgen, hepsi ayni yonde (ust uste binince silinmesin) */ const j = (v0 + e * 2) * 3, l = (v0 + (e + 1) * 2) * 3, X = (P[j] + ox) * o, Z = (P[j + 2] + oz) * o, U = (P[l] + ox) * o, W = (P[l + 2] + oz) * o, s = (U - X) * dz - (W - Z) * dx > 0; c.moveTo(X, Z); if (s) { c.lineTo(U, W); c.lineTo(U + dx * o, W + dz * o); c.lineTo(X + dx * o, Z + dz * o); } else { c.lineTo(X + dx * o, Z + dz * o); c.lineTo(U + dx * o, W + dz * o); c.lineTo(U, W); } } } }
    if (dolu) { dok(); yield; const I = c.getImageData(0, 0, N, N).data; yield; for (let i = 0, j = 0; i < D.length; i += 2, j += 4) { D[i] = I[j]; D[i + 1] = I[j + 1]; } yield; } else D.fill(0);
    yer.set(((kx % B) + B) % B * N, ((kz % B) + B) % B * N); R.copyTextureToTexture(kay, T, null, yer);
  }
  /* resim yeri baska karodan kaldiysa hemen silinir: yoksa 8 km otedeki binalarin golgesi pistin ustunde gorunur */
  const bos = new THREE.DataTexture(new Uint8Array(N * N * 2), N, N, THREE.RGFormat), kimin = new Map();
  function sil(x, z) { const kx = Math.floor(x / 1000), kz = Math.floor(z / 1000), L = []; for (let a = -B / 2 + 1; a < B / 2; a++) for (let b = -B / 2 + 1; b < B / 2; b++) { const X = kx + a, Z = kz + b, s = ((X % B) + B) % B + "," + ((Z % B) + B) % B, ad = X + "," + Z; if (kimin.get(s) !== ad) { if (kimin.has(s)) L.push([s, X, Z]); kimin.set(s, ad); sahip.delete(s); } }
    if (L.length > 10) { T.needsUpdate = true; sahip.clear(); su = null; } else for (const [, X, Z] of L) { yer.set(((X % B) + B) % B * N, ((Z % B) + B) % B * N); R.copyTextureToTexture(bos, T, null, yer); } }
  /* yakindan uzaga: resmi eskimis ilk karoyu bas. Doner: is yapildi mi */
  let su = null;
  function guncelle(x, z, hepsi) { if (hepsi) su = null; if (su) { const t0 = performance.now(); while (performance.now() - t0 < 2.5) if (su.next().done) { su = null; break; } return true; }
    const kx = Math.floor(x / 1000), kz = Math.floor(z / 1000); let is = false; for (let r = 0; r < B / 2; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { if (Math.max(Math.abs(a), Math.abs(b)) !== r) continue; const X = kx + a, Z = kz + b; if (uzak(X, Z, x, z) > M) continue; const s = ((X % B) + B) % B + "," + ((Z % B) + B) % B, im = imza(X, Z); if (sahip.get(s) === im) continue; if (!hepsi && bekle(X, Z, x, z)) continue; sahip.set(s, im); if (!hepsi) { su = basA(X, Z); return true; } bas(X, Z); is = true; } return is; }
  /* ekran karti sifirlaninca basilan golgeler gider: hepsi yeniden basilir */ const yenile = () => { T.needsUpdate = true; sahip.clear(); kimin.clear(); su = null; };
  return { guncelle, bas, sil, yenile };
}
