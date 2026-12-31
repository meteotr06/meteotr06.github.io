// Yüz bulma: Google BlazeFace kısa mesafe (Apache-2.0) için küçük çalıştırıcı. Yalnız yüzün yerini verir, kişiyi tanımaz.
// Ağırlıklar arac/yuz.bin dosyasında (float16). Aynı dosya hem işçi olarak hem de içe aktarılarak çalışır.
export function hazirla(tampon) {
  const v = new DataView(tampon), n = v.getUint32(4, true), B = JSON.parse(new TextDecoder().decode(new Uint8Array(tampon, 8, n))), W = {};
  const yari = new Uint16Array(tampon.slice(8 + n));
  const f32 = (h) => { const s = h & 0x8000 ? -1 : 1, e = (h >> 10) & 31, m = h & 1023; return e ? (e === 31 ? s * Infinity : s * 2 ** (e - 15) * (1 + m / 1024)) : s * m * 2 ** -24; };
  for (const [i, [p, s]] of Object.entries(B.w)) { const d = new Float32Array(s.reduce((a, b) => a * b, 1)); for (let k = 0; k < d.length; k++) d[k] = f32(yari[p / 2 + k]); W[i] = { d, s }; }
  return { B, W };
}
// Gerilimler: { d, h, w, c } (NHWC, tek örnek). Telefonda hız için: dolgu önce eklenir (iç döngüde sınır bakılmaz),
// 1x1 ve 5x5 evrişimde dört çıkış kanalı birlikte toplanır, 3x3 derinlik evrişimi açık yazılır.
function dolgu(g, ust, sol, H, E) { const C = g.c, d = new Float32Array(H * E * C), I = g.d, n = g.w * C; for (let y = 0; y < g.h; y++) { let o = ((y + ust) * E + sol) * C, i = y * n; for (const son = i + n; i < son; i++) d[o++] = I[i]; } return { d, h: H, w: E, c: C }; }
function evrisim(g, W, bias, adim, ayni, relu, derin) {
  const [a, kh, kw, b] = W.s, C = derin ? b : a, H = ayni ? Math.ceil(g.h / adim) : Math.floor((g.h - kh) / adim) + 1, E = ayni ? Math.ceil(g.w / adim) : Math.floor((g.w - kw) / adim) + 1;
  if (ayni) { const th = Math.max(0, (H - 1) * adim + kh - g.h), tw = Math.max(0, (E - 1) * adim + kw - g.w); if (th || tw) g = dolgu(g, th >> 1, tw >> 1, g.h + th, g.w + tw); }
  const d = new Float32Array(H * E * C), I = g.d, K = W.d, G = g.c, S = g.w * G;
  if (derin) {
    if (kh !== 3 || kw !== 3) throw new Error('cekirdek');
    for (let y = 0; y < H; y++) for (let x = 0; x < E; x++) { const p = y * adim * S + x * adim * G, q = p + S, r = q + S, o = (y * E + x) * C;
      for (let c = 0; c < C; c++) { const u = p + c, v = q + c, z = r + c; d[o + c] = bias[c] + I[u] * K[c] + I[u + G] * K[C + c] + I[u + 2 * G] * K[2 * C + c] + I[v] * K[3 * C + c] + I[v + G] * K[4 * C + c] + I[v + 2 * G] * K[5 * C + c] + I[z] * K[6 * C + c] + I[z + G] * K[7 * C + c] + I[z + 2 * G] * K[8 * C + c]; } }
  } else {
    const boy = kh * kw * G;
    for (let y = 0; y < H; y++) for (let x = 0; x < E; x++) { const p = y * adim * S + x * adim * G, o = (y * E + x) * C; let c = 0;
      for (; c + 3 < C; c += 4) { let s0 = bias[c], s1 = bias[c + 1], s2 = bias[c + 2], s3 = bias[c + 3], k = c * boy;
        for (let ky = 0; ky < kh; ky++) for (let i = p + ky * S, son = i + kw * G; i < son; i++, k++) { const v = I[i]; s0 += v * K[k]; s1 += v * K[k + boy]; s2 += v * K[k + 2 * boy]; s3 += v * K[k + 3 * boy]; }
        d[o + c] = s0; d[o + c + 1] = s1; d[o + c + 2] = s2; d[o + c + 3] = s3; }
      for (; c < C; c++) { let s0 = bias[c], k = c * boy; for (let ky = 0; ky < kh; ky++) for (let i = p + ky * S, son = i + kw * G; i < son; i++, k++) s0 += I[i] * K[k]; d[o + c] = s0; } }
  }
  if (relu) for (let i = 0; i < d.length; i++) if (d[i] < 0) d[i] = 0;
  return { d, h: H, w: E, c: C };
}
// giris: 128x128x3 Float32Array [-1,1]. Dönen: [kutular 896x16, puanlar 896].
export function calistir({ B, W }, giris) {
  const T = { [B.giris]: { d: giris, h: 128, w: 128, c: 3 } };
  for (const o of B.ops) { const [tur, x, c] = o, g = T[x];
    if (tur === 'C' || tur === 'D') T[c] = evrisim(g, W[o[3]], W[o[4]].d, o[5], o[6], o[7], tur === 'D');
    else if (tur === 'R') { const d = g.d; for (let i = 0; i < d.length; i++) if (d[i] < 0) d[i] = 0; T[c] = g; }
    else if (tur === 'A') { const e = T[o[3]].d, d = new Float32Array(g.d.length); for (let i = 0; i < d.length; i++) { const v = g.d[i] + e[i]; d[i] = o[4] && v < 0 ? 0 : v; } T[c] = { ...g, d }; }
    else if (tur === 'P') { const [a, u, s, z, p, q] = o[3], H = g.h + a + u, E = g.w + s + z, C = g.c + p + q, d = new Float32Array(H * E * C); for (let y = 0; y < g.h; y++) for (let i = 0; i < g.w; i++) d.set(g.d.subarray((y * g.w + i) * g.c, (y * g.w + i + 1) * g.c), ((y + a) * E + i + s) * C + p); T[c] = { d, h: H, w: E, c: C }; }
    else if (tur === 'M') { const H = g.h >> 1, E = g.w >> 1, C = g.c, d = new Float32Array(H * E * C), I = g.d, s = g.w * C; for (let y = 0; y < H; y++) for (let i = 0; i < E; i++) { const p = (y * 2 * g.w + i * 2) * C, q = (y * E + i) * C; for (let k = 0; k < C; k++) d[q + k] = Math.max(I[p + k], I[p + C + k], I[p + s + k], I[p + s + C + k]); } T[c] = { d, h: H, w: E, c: C }; }
    else if (tur === 'S') { const [n, m] = o[3]; T[c] = { d: g.d, h: 1, w: n, c: m }; }
    else { const e = T[o[3]], d = new Float32Array(g.d.length + e.d.length); d.set(g.d); d.set(e.d, g.d.length); T[c] = { d, h: 1, w: g.w + e.w, c: g.c }; }
  }
  return B.cikis.map((i) => T[i].d);
}
// Karenin bir bölgesini oranını koruyarak 128x128'e sığdırır (alan ortalaması; boş kalan yer siyah).
export function hazirGiris({ w, d }, x0, y0, bw, bh) {
  const g = new Float32Array(128 * 128 * 3).fill(-1), adim = Math.max(bw, bh) / 128, px = (128 - bw / adim) / 2, py = (128 - bh / adim) / 2;
  for (let y = 0; y < 128; y++) { const a = Math.max(0, (y - py) * adim), b = Math.min(bh, (y + 1 - py) * adim); if (b <= a) continue;
    for (let x = 0; x < 128; x++) { const s = Math.max(0, (x - px) * adim), t = Math.min(bw, (x + 1 - px) * adim); if (t <= s) continue; let r = 0, yes = 0, m = 0, n = 0;
      for (let v = Math.floor(a); v < b; v++) for (let u = Math.floor(s); u < t; u++) { const p = ((y0 + v) * w + x0 + u) * 4; r += d[p]; yes += d[p + 1]; m += d[p + 2]; n++; }
      const i = (y * 128 + x) * 3; g[i] = r / n / 127.5 - 1; g[i + 1] = yes / n / 127.5 - 1; g[i + 2] = m / n / 127.5 - 1; } }
  return { g, adim, px, py };
}
const CAPA = []; for (const [n, kat] of [[16, 2], [8, 6]]) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (let k = 0; k < kat; k++) CAPA.push([(x + .5) / n, (y + .5) / n]);
// Üst üste binme: ortak alanın birleşime ve küçük kutuya oranı.
const ortus = (a, b) => { const k = Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1])); return [k / (a[2] * a[3] + b[2] * b[3] - k), k / Math.min(a[2] * a[3], b[2] * b[3])]; };
function ayikla(L) { L.sort((a, b) => b[4] - a[4]); const S = []; while (L.length) { const a = L.shift(), grup = [a]; for (let i = L.length - 1; i >= 0; i--) { const [iou, ic] = ortus(a, L[i]); if (iou > .3 || ic > .6) grup.push(...L.splice(i, 1)); }
    const yakin = grup.filter((g) => ortus(a, g)[0] > .3), t = yakin.reduce((s, g) => s + g[4], 0); S.push([0, 1, 2, 3].map((i) => yakin.reduce((s, g) => s + g[i] * g[4], 0) / t).concat(a[4])); } return S; }
// Bölgedeki yüzler, kare pikseliyle: [sol, üst, en, boy, puan].
function bolge(M, kare, x0, y0, bw, bh, esik) { const { g, adim, px, py } = hazirGiris(kare, x0, y0, bw, bh), [K, P] = calistir(M, g), L = [];
  for (let i = 0; i < CAPA.length; i++) { const p = 1 / (1 + Math.exp(-Math.max(-80, Math.min(80, P[i])))); if (p < esik) continue; const cx = K[i * 16] + CAPA[i][0] * 128, cy = K[i * 16 + 1] + CAPA[i][1] * 128, en = K[i * 16 + 2], boy = K[i * 16 + 3]; L.push([x0 + (cx - en / 2 - px) * adim, y0 + (cy - boy / 2 - py) * adim, en * adim, boy * adim, p]); }
  return L; }
// Karedeki yüzler: [sol, üst, en, puan], sol ve en karenin enine, üst boyuna oranlı. Kutu karedir.
// Kısa mesafe modeli uzaktaki yüzü tüm karede kaçırır: yüz yoksa ya da küçükse kare örtüşen dört parçada da aranır.
// onceki (bir önceki karenin yüzleri) verilirse önce yalnız onların çevresine bakılır: tek yüzde tek çalıştırma.
export function bul(M, kare, { esik = .6, onceki = null, parca = true } = {}) {
  const { w, h } = kare; let L = [];
  if (onceki?.length && onceki.length <= 2) for (const [x, y, en] of onceki) { const k = Math.max(en * w * 4, .4 * Math.max(w, h)), bw = Math.round(Math.min(w, k)), bh = Math.round(Math.min(h, k)), x0 = Math.round(Math.max(0, Math.min(w - bw, (x + en / 2) * w - bw / 2))), y0 = Math.round(Math.max(0, Math.min(h - bh, y * h + en * w / 2 - bh / 2))); const B = bolge(M, kare, x0, y0, bw, bh, esik); if (!B.length) { L = []; break; } L.push(...B); }
  if (!L.length) { L = bolge(M, kare, 0, 0, w, h, esik);
    if (parca && (!L.length || Math.max(...L.map((a) => a[2])) < .15 * Math.max(w, h))) { const bw = Math.round(w * .6), bh = Math.round(h * .6); for (const [x, y] of [[0, 0], [w - bw, 0], [0, h - bh], [w - bw, h - bh]]) L.push(...bolge(M, kare, x, y, bw, bh, Math.max(esik, .7))); } }
  const yuv = (v) => Math.round(v * 1000) / 1000;
  // Güçlü bir yüz varken zayıf ikinciler (el, desen) atılır.
  return ayikla(L).filter((a, i, A) => !i || a[4] >= Math.min(.75, A[0][4] - .05)).map(([x, y, en, boy, p]) => { const kenar = (en + boy) / 2; return [yuv((x + en / 2 - kenar / 2) / w), yuv((y + boy / 2 - kenar / 2) / h), yuv(kenar / w), yuv(p)]; });
}
// İşçi: ilk kareyle model yüklenir.
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  // Her malzeme ilk:true ile başlar. Üç karede bir yine tüm kareye bakılır; art arda boş çıkan malzemede parçalar seyrek aranır.
  let M = null, sira = Promise.resolve(), onceki = null, no = 0, bos = 0;
  self.onmessage = (e) => { sira = sira.then(async () => { const { id, w, h, d, ilk } = e.data; try { M ||= fetch(new URL('arac/yuz.bin', import.meta.url)).then((r) => { if (!r.ok) throw new Error('model'); return r.arrayBuffer(); }).then(hazirla); const m = await M, t = performance.now();
    if (ilk) { onceki = null; no = 0; bos = 0; }
    const yuzler = bul(m, { w, h, d: new Uint8ClampedArray(d) }, { onceki: no % 6 ? onceki : null, parca: bos < 4 || no % 4 === 0 }); no++; onceki = yuzler; bos = yuzler.length ? 0 : bos + 1;
    self.postMessage({ id, yuzler, ms: performance.now() - t }); } catch (h2) { M = null; self.postMessage({ id, hata: String(h2) }); } }); };
}
