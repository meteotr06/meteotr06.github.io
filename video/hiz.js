// Hız: ses perdesi bozulmadan uzatma/kısaltma (WSOLA). K: kanallar, hz: hız (2 = iki kat hızlı), sr: örnekleme.
export const HIZLAR = [.5, 1, 1.5, 2, 3];
export const hizOku = (v) => { v = +v; return v >= .25 && v <= 4 && Math.abs(v - 1) > .001 ? v : undefined; };
export function uzat(K, hz, sr) {
  const n = K[0].length, N = Math.round(sr * .04) & ~1, H = N / 2, ara = Math.round(sr * .012), cik = Math.max(1, Math.round(n / hz)), Y = K.map(() => new Float32Array(cik)), W = new Float32Array(N); for (let i = 0; i < N; i++) W[i] = .5 - .5 * Math.cos(2 * Math.PI * i / N);
  if (n < N * 2) { for (let c = 0; c < K.length; c++) for (let i = 0; i < cik; i++) Y[c][i] = K[c][Math.min(n - 1, Math.round(i * hz))]; return Y; }
  const M = new Float32Array(n); for (const k of K) for (let i = 0; i < n; i++) M[i] += k[i];
  const uy = (a, b, ad) => { let t = 0, e = 1e-9; for (let i = 0; i < H; i += ad) { const x = M[a + i], y = M[b + i]; t += x * y; e += y * y; } return t / Math.sqrt(e); };
  let p = 0; for (let o = 0, j = 0; o < cik; o += H, j++) {
    if (j) { const hedef = Math.round(o * hz), dogal = p + H; const a = Math.max(0, Math.min(n - N, hedef - ara)), b = Math.max(a, Math.min(n - N, hedef + ara)); if (dogal + H <= n) { let iyi = a, en = -1e9; for (let q = a; q <= b; q += 8) { const v = uy(dogal, q, 6); if (v > en) { en = v; iyi = q; } } const a2 = Math.max(a, iyi - 8), b2 = Math.min(b, iyi + 8); en = -1e9; for (let q = a2; q <= b2; q++) { const v = uy(dogal, q, 2); if (v > en) { en = v; iyi = q; } } p = iyi; } else p = Math.max(a, Math.min(b, hedef)); }
    for (let c = 0; c < K.length; c++) { const x = K[c], y = Y[c]; for (let i = 0; i < N && o + i < cik; i++) y[o + i] += x[p + i] * (!j && i < H ? 1 : W[i]); } }
  return Y; }
// Kurgu ekran süresiyle planlanır: çekimin bütün zamanları hıza bölünür, çıkan plan yeniden çekimin zamanına çevrilir.
const ceyrek = (o, h) => ({ ...o, t: o.t / h }), cift = (L, h) => L?.map((a) => [a[0] / h, a[1] / h]);
export function ekranaCevir(m, h) { if (!h || h === 1 || m.tur !== 'video') return m; const s = m.ses; return { ...m, a: m.a / h, b: m.b / h, at: cift(m.at, h), kareler: m.kareler.map((k) => ceyrek(k, h)), notlar: m.notlar.map((k) => ceyrek(k, h)), yuz: m.yuz?.map((y) => [y[0] / h, ...y.slice(1)]), ses: s && { ...s, sure: s.sure / h, an: s.an.map((k) => ceyrek(k, h)), sessiz: cift(s.sessiz, h), tempo: s.tempo && { ...s.tempo, bpm: s.tempo.bpm * h, ara: s.tempo.ara / h, vurus: s.tempo.vurus.map((k) => ceyrek(k, h)) }, enerji: Array.from({ length: Math.ceil(s.enerji.length / h) }, (_, i) => s.enerji[Math.min(s.enerji.length - 1, Math.round(i * h))]) } }; }
export const kaynagaCevir = (p, h) => !h || h === 1 ? p : { ...p, ic: p.ic * h, son: p.son * h, ...(p.iz && { iz: p.iz.map((z) => [z[0] * h, ...z.slice(1)]) }) };
