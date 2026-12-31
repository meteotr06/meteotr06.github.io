// Ses düzeltme: 80 Hz altı kesilir, ses yüksekliği BS.1770 (K ağırlığı, kapılı) ile ölçülüp -14 LUFS'a getirilir,
// tepe ileri bakışlı yumuşak sınırlayıcıyla tutulur. Yalnız 48000 Hz için (katsayılar standarttan).
export const HEDEF = -14;
// AAC yazımı tepeyi biraz yükseltebildiği için sınır -1 dB'nin altında tutulur.
const TAVAN = Math.pow(10, -2 / 20), ILERI = 240, BIRAK = 1 - Math.exp(-1 / (.08 * 48000));

function suz(x, b0, b1, b2, a1, a2, y) { let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = x[i], s = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = s; y[i] = s; } return y; }
function altKes(a) { const w = 2 * Math.PI * 80 / 48000, c = Math.cos(w); for (const Q of [.5411961, 1.3065630]) { const al = Math.sin(w) / (2 * Q), a0 = 1 + al; suz(a, (1 + c) / 2 / a0, -(1 + c) / a0, (1 + c) / 2 / a0, -2 * c / a0, (1 - al) / a0, a); } }
// K ağırlıklı karelerin 100 ms'lik toplamları (kanallar toplanır)
function parcalar(K) { const n = Math.floor(K[0].length / 4800), E = new Float64Array(n), y = new Float32Array(K[0].length); for (const a of K) { suz(a, 1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, .73248077421585, y); suz(y, 1, -2, 1, -1.99004745483398, .99007225036621, y); for (let i = 0; i < n; i++) { let t = 0; for (let j = i * 4800, q = j + 4800; j < q; j++) t += y[j] * y[j]; E[i] += t; } } return E; }
const lufs = (z) => -.691 + 10 * Math.log10(z + 1e-20);
export function olc(K) { const E = parcalar(K), B = []; if (E.length < 4) { let t = 0; for (const v of E) t += v; return lufs(t / Math.max(1, E.length * 4800)); } for (let i = 0; i + 3 < E.length; i++) B.push((E[i] + E[i + 1] + E[i + 2] + E[i + 3]) / 19200);
  const ort = (L) => L.reduce((a, b) => a + b, 0) / L.length, m = B.filter((z) => lufs(z) > -70); if (!m.length) return -Infinity; const esik = lufs(ort(m)) - 10; return lufs(ort(m.filter((z) => lufs(z) > esik))); }
// Gerçek tepe: örnekler arasına düşen tepeler 4 kat sık bakılarak bulunur (12 katsayılı pencereli sinc).
const FAZ = [.25, .5, .75].map((f) => { const h = []; for (let k = -5; k <= 6; k++) { const x = Math.PI * (k - f); h.push(Math.sin(x) / x * (.54 + .46 * Math.cos(x / 6))); } const t = h.reduce((a, b) => a + b, 0); return Float64Array.from(h, (v) => v / t); });
export function tepeler(K) { const n = K[0].length, T = new Float32Array(n); let once = 0; for (const a of K) for (let i = 0; i < n; i++) T[i] = Math.max(T[i], Math.abs(a[i]));
  const A = new Float32Array(n); for (const a of K) for (let i = 5; i < n - 6; i++) { if (T[i] < .05 && T[i + 1] < .05) continue; for (const h of FAZ) { let v = 0; for (let k = 0; k < 12; k++) v += h[k] * a[i - 5 + k]; v = Math.abs(v); if (v > A[i]) A[i] = v; } }
  for (let i = 0; i < n; i++) { const v = Math.max(T[i], A[i], once); once = A[i]; T[i] = v; } return T; }
// g kat kazanç uygulanmış sesi tavanı geçmeyecek biçimde yazar. Kazanç inişi 5 ms önceden başlar.
function sinirla(K, C, T, g) { const n = C[0].length, G = new Float32Array(n); for (let i = 0; i < n; i++) { const t = T[i] * g; G[i] = t > TAVAN ? TAVAN / t : 1; }
  const q = new Int32Array(n), r = new Float32Array(ILERI + 1); let bas = 0, son = 0, j = 0, once = 1, top = 0;
  for (let i = 0; i < n; i++) { while (j < n && j <= i + ILERI) { while (son > bas && G[q[son - 1]] >= G[j]) son--; q[son++] = j++; } while (q[bas] < i) bas++; once = Math.min(G[q[bas]], once + (1 - once) * BIRAK);
    const k = i % (ILERI + 1); if (i > ILERI) top -= r[k]; r[k] = once; top += r[k]; const s = top / Math.min(i + 1, ILERI + 1); for (let c = 0; c < K.length; c++) C[c][i] = K[c][i] * g * s; } }
// Konuşma: 80 Hz altı kesilir, 316 Hz çevresi (200–500 Hz) 3,5 dB kısılır, yumuşak dizli 3:1 sıkıştırma en çok 5 dB iner.
// K: 48000 Hz kanallar; yerinde değişir. Kazanç hiçbir yerde 1 üstüne çıkmaz.
export function konusmaSesi(K) { const n = K[0].length, w = 2 * Math.PI * 316 / 48000, g = Math.pow(10, -3.5 / 40), al = Math.sin(w) / (2 * .8), a0 = 1 + al / g, c = Math.cos(w);
  for (const a of K) { altKes(a); suz(a, (1 + al * g) / a0, -2 * c / a0, (1 - al * g) / a0, -2 * c / a0, (1 - al / g) / a0, a); }
  // Eşik konuşmanın kendi düzeyine göre: duyulan 50 ms parçalarının ortancası.
  const L = []; for (let p = 0; p + 2400 <= n; p += 2400) { let t = 0; for (const a of K) for (let j = p; j < p + 2400; j++) t += a[j] * a[j]; const db = 10 * Math.log10(t / (2400 * K.length) + 1e-12); if (db > -50) L.push(db); }
  if (!L.length) return K; L.sort((a, b) => a - b); const esik = L[Math.floor(L.length * .5)] - 4, DIZ = 6, gir = 1 - Math.exp(-1 / (.008 * 48000)), cik = 1 - Math.exp(-1 / (.15 * 48000)), orta = 1 - Math.exp(-1 / (.01 * 48000));
  let e = 0, ind = 0, db = -120; for (let i = 0; i < n; i++) { let v = 0; for (const a of K) v = Math.max(v, a[i] * a[i]); e += (v - e) * orta; if (!(i % 16)) db = 10 * Math.log10(e + 1e-12); const u = db - esik, h = Math.min(5, u <= -DIZ / 2 ? 0 : u >= DIZ / 2 ? u * 2 / 3 : (u + DIZ / 2) ** 2 / (2 * DIZ) * 2 / 3); ind += (h - ind) * (h > ind ? gir : cik); const k = Math.pow(10, -ind / 20); for (const a of K) a[i] *= k; }
  return K; }
// Çalgı ve şarkı: kaydın kendi tınısı ölçülür, yalnız sapan yeri düzeltilir (her bant en çok 3,5 dB). Ardından 2,2:1 yumuşak toparlama ve çok hafif oda.
// Gürültülü kayıtta tiz açılmaz. K: 48000 Hz, iki kanal; yerinde değişir. Ölçülenleri döndürür.
const tepeSuz = (a, f, Q, db) => { const w = 2 * Math.PI * f / 48000, g = Math.pow(10, db / 40), al = Math.sin(w) / (2 * Q), a0 = 1 + al / g, c = Math.cos(w); suz(a, (1 + al * g) / a0, -2 * c / a0, (1 - al * g) / a0, -2 * c / a0, (1 - al / g) / a0, a); };
const rafSuz = (a, f, db) => { const w = 2 * Math.PI * f / 48000, A = Math.pow(10, db / 40), c = Math.cos(w), al = Math.sin(w) / 2 * Math.SQRT2, k = 2 * Math.sqrt(A) * al, a0 = A + 1 - (A - 1) * c + k; suz(a, A * (A + 1 + (A - 1) * c + k) / a0, -2 * A * (A - 1 + (A + 1) * c) / a0, A * (A + 1 + (A - 1) * c - k) / a0, 2 * (A - 1 - (A + 1) * c) / a0, (A + 1 - (A - 1) * c - k) / a0, a); };
// Bir bandın 50 ms'lik parçalarındaki düzeyleri (dB)
function bant(m, f, Q) { const w = 2 * Math.PI * f / 48000, al = Math.sin(w) / (2 * Q), a0 = 1 + al, c = Math.cos(w), y = suz(m, al / a0, 0, -al / a0, -2 * c / a0, (1 - al) / a0, new Float32Array(m.length)), L = []; for (let p = 0; p + 2400 <= y.length; p += 2400) { let t = 0; for (let j = p; j < p + 2400; j++) t += y[j] * y[j]; L.push(10 * Math.log10(t / 2400 + 1e-12)); } return L; }
const dilimi = (L, q) => [...L].sort((a, b) => a - b)[Math.floor((L.length - 1) * q)], arasi = (v, a, b) => Math.max(a, Math.min(b, v));
export function calgiSesi(K) { const n = K[0].length; if (n < 48000) return null; const m = new Float32Array(n); for (const a of K) for (let i = 0; i < n; i++) m[i] += a[i] / K.length;
  const O = [[130, 1], [300, 1], [900, .8], [3200, .8], [9500, 1]].map(([f, Q]) => bant(m, f, Q)), D = O.map((L) => dilimi(L, .6)), orta = D[2], ses = D.map((v) => v - orta), acik = dilimi(O[4], .6) - dilimi(O[4], .05);
  if (orta < -75) return null; const e = { bas: arasi((8 - ses[0]) * .5, -2, 3.5), boguk: arasi((1 - ses[1]) * .5, -3, 0), parlak: arasi((-9 - ses[3]) * .4, -2, 3), hava: acik < 6 ? 0 : arasi((-22 - ses[4]) * .35, 0, 3) };
  for (const a of K) { tepeSuz(a, 130, 1, e.bas); tepeSuz(a, 300, 1, e.boguk); tepeSuz(a, 3200, .8, e.parlak); rafSuz(a, 9000, e.hava); }
  // Toparlama: eşik sesin kendi düzeyinden; en çok 4 dB iner, iki kanala aynı uygulanır.
  const L = bant(m, 900, .3), esik = dilimi(L, .6) - 2, gir = 1 - Math.exp(-1 / (.015 * 3000)), cik = 1 - Math.exp(-1 / (.2 * 3000)); let ind = 0, k = 1;
  for (let i = 0; i < n; i += 16) { const s = Math.min(n, i + 16); let t = 0; for (let j = Math.max(0, i - 464); j < s; j += 4) t = Math.max(t, Math.abs(m[j])); const u = 20 * Math.log10(t + 1e-6) - 9 - esik, h = arasi(u * .55, 0, 4); ind += (h - ind) * (h > ind ? gir : cik); const y = Math.pow(10, -ind / 20), ad = (y - k) / (s - i); for (let j = i; j < s; j++) { k += ad; for (const a of K) a[j] *= k; } }
  // Oda: sekiz gecikmeli geri besleme ağı, 0,55 sn sönüm; yalnız 250-5000 Hz arası girer, doğrudan sesin 17 dB altında.
  if (K.length > 1) { const B = [1093, 1361, 1613, 1889, 2161, 2437, 2707, 2971], H = B.map((b) => new Float32Array(b)), P = new Int32Array(8), F = new Float64Array(8), S = B.map((b) => Math.pow(10, -3 * b / 48000 / .55)), giris = suz(suz(m, .9771, -1.9542, .9771, -1.9537, .9548, new Float32Array(n)), .0676, .1352, .0676, -1.1422, .4124, new Float32Array(n)), Y = [new Float32Array(n), new Float32Array(n)], v = new Float64Array(8);
    for (let i = 0; i < n; i++) { let t = 0; for (let d = 0; d < 8; d++) { F[d] += (H[d][P[d]] - F[d]) * .62; v[d] = F[d] * S[d]; t += v[d]; } t /= 4; const x = i >= 720 ? giris[i - 720] : 0; for (let d = 0; d < 8; d++) { H[d][P[d]] = v[d] - t + (d & 1 ? -x : x); if (++P[d] === B[d]) P[d] = 0; } Y[0][i] = v[0] + v[2] - v[4] + v[6]; Y[1][i] = v[1] - v[3] + v[5] + v[7]; }
    let ek = 0, ey = 0; for (let i = 0; i < n; i += 3) { ek += m[i] * m[i]; ey += (Y[0][i] * Y[0][i] + Y[1][i] * Y[1][i]) / 2; } const g = ey > 1e-12 ? Math.sqrt(ek / ey) * Math.pow(10, -17 / 20) : 0; for (let c = 0; c < 2; c++) for (let i = 0; i < n; i++) K[c][i] += Y[c][i] * g; }
  return { ...e, acik, ses }; }
export function duzelt(tampon) { const K = []; for (let c = 0; c < tampon.numberOfChannels; c++) { K.push(tampon.getChannelData(c)); altKes(K[c]); }
  const L = olc(K); if (!(L > -65)) return { once: L, sonra: L }; const C = K.map((a) => new Float32Array(a.length)), T = tepeler(K); let db = Math.min(45, HEDEF - L), son = L, eskiDb = null, eski = 0;
  // Sınırlayıcı devredeyken kazancın her dB'si sesi daha az yükseltir; adım son iki ölçümün eğimine göre büyür.
  for (let i = 0; i < 7; i++) { sinirla(K, C, T, Math.pow(10, db / 20)); son = olc(C); if (Math.abs(son - HEDEF) < .2 || i === 6) break; const egim = eskiDb === null ? 1 : Math.max(.3, Math.min(1, (son - eski) / (db - eskiDb || 1))); eskiDb = db; eski = son; db = Math.min(45, db + (HEDEF - son) / egim); }
  C.forEach((a, c) => K[c].set(a)); return { once: L, sonra: son }; }
