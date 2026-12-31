// "Benim için kurgula"nın kararları. Burada belge ya da tuval yok: ses örnekleri ve küçük kareler girer, kesim listesi çıkar.
// Her şey cihazda hesaplanır; aynı malzeme ve aynı tohum aynı kurguyu verir.
export function fft(re, im, ters) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j |= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } } for (let u = 2; u <= n; u <<= 1) { const a = (ters ? 2 : -2) * Math.PI / u; for (let k = 0; k < u / 2; k++) { const c = Math.cos(a * k), s = Math.sin(a * k); for (let i = k; i < n; i += u) { const j = i + u / 2, x = re[j] * c - im[j] * s, y = re[j] * s + im[j] * c; re[j] = re[i] - x; im[j] = im[i] - y; re[i] += x; im[i] += y; } } } }
const sinir = (x, a, b) => Math.max(a, Math.min(b, x)), dilim = (L, p) => { if (!L.length) return 0; const s = [...L].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const rast = (t) => () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ t >>> 15, 1 | t); x ^= x + Math.imul(x ^ x >>> 7, 61 | x); return ((x ^ x >>> 14) >>> 0) / 4294967296; };

// ---- ses: güçlü başlangıçlar, nefes araları, sessizlikler ve varsa düzenli tempo ----
// ses: { d: tek kanal örnekler, hz }
export function guclu({ d, hz }) {
  const ADIM = Math.round(hz / 100), N = 1 << Math.ceil(Math.log2(hz / 50)), sn = d.length / hz, n = Math.max(0, Math.floor((d.length - N) / ADIM) + 1);
  const F = new Float64Array(n), R = new Float64Array(n), re = new Float64Array(N), im = new Float64Array(N), P = Float64Array.from({ length: N }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / N)); let once = new Float64Array(N / 2), simdi = new Float64Array(N / 2);
  for (let k = 0; k < n; k++) { let e = 0; for (let i = 0; i < N; i++) { const v = d[k * ADIM + i]; e += v * v; re[i] = v * P[i]; im[i] = 0; } R[k] = Math.sqrt(e / N); fft(re, im); let f = 0; for (let i = 1; i < N / 2; i++) { simdi[i] = Math.log1p(20 * Math.hypot(re[i], im[i])); if (simdi[i] > once[i]) f += simdi[i] - once[i]; } F[k] = k ? f : 0; [once, simdi] = [simdi, once]; }
  // Pencerenin ortası anın kendisidir.
  const zaman = (k) => (k * ADIM + N * .5) / hz, sira = (t) => Math.round((t * hz - N * .5) / ADIM), ust = dilim(F, .98) || 1, orta = dilim(R, .5) || 1e-9;
  // Nefes: başlangıçtan hemen önce ses ne kadar düşmüş (0: hiç, 1: tam es).
  const nefes = (k) => { let m = 1e9; for (let j = Math.max(0, k - 35); j < k - 3; j++) m = Math.min(m, R[j]); return m > 1e8 ? 1 : sinir(1 - m / orta, 0, 1); };
  const an = []; for (let k = 2; k < n - 2; k++) { if (F[k] < F[k - 1] || F[k] < F[k + 1]) continue; let t = 0, m = 0; for (let j = Math.max(0, k - 50); j < Math.min(n, k + 50); j++) { t += F[j]; m++; } const g = (F[k] - t / m) / ust; if (g < .12) continue; const x = { t: zaman(k), g: Math.min(1, g), nefes: nefes(k) }, o = an[an.length - 1]; if (o && x.t - o.t < .12) { if (x.g > o.g) an[an.length - 1] = x; } else an.push(x); }
  // Tempo: başlangıç eğrisinin kendisiyle benzeşimi. Zayıfsa (serbest çalış, konuşma) vuruş ızgarası kurulmaz.
  let tempo = null; if (n > 400) { let ort = 0; for (const v of F) ort += v; ort /= n; const benz = (L) => { let t = 0; for (let k = L; k < n; k++) t += (F[k] - ort) * (F[k - L] - ort); return t / (n - L); }, s = benz(0) || 1; let iyi = 0, ig = 0; for (let L = 30; L <= 100; L++) { const v = (benz(L) + .5 * benz(L * 2 < n ? L * 2 : L)) / 1.5 / s; if (v > ig) { ig = v; iyi = L; } }
    if (ig >= .3) { let faz = 0, fv = -1; for (let f = 0; f < iyi; f++) { let t = 0; for (let k = f; k < n; k += iyi) t += F[k]; if (t > fv) { fv = t; faz = f; } } const vurus = []; for (let k = faz; k < n; k += iyi) { const t = zaman(k), y = an.filter((a) => Math.abs(a.t - t) <= .07).sort((a, b) => b.g - a.g)[0]; vurus.push(y ? { ...y } : { t, g: .1, nefes: nefes(k) }); } tempo = { bpm: 6000 / iyi, ara: iyi * ADIM / hz, guven: ig, vurus }; } }
  // Sessizlik: taban ile yüksek düzey birbirine yakınsa (kesintisiz müzik) hiç sessizlik sayılmaz.
  const taban = dilim(R, .05), yuk = dilim(R, .9), sessiz = []; if (yuk > 1e-4 && yuk > taban * 3) { const esik = taban + .12 * (yuk - taban); let a = -1; for (let k = 0; k <= n; k++) { if (k < n && R[k] < esik) { if (a < 0) a = k; } else if (a >= 0) { const x = a ? zaman(a) : 0, y = k < n ? zaman(k) : sn; if (y - x >= .25) sessiz.push([x, y]); a = -1; } } }
  const enerji = []; for (let k = 0; k < n; k += 10) { let t = 0, m = 0; for (let j = k; j < Math.min(n, k + 10); j++) { t += R[j]; m++; } enerji.push(t / m / (yuk || 1)); }
  return { sure: sn, an, tempo, sessiz, enerji };
}
// Müzik videonun başına göre kaydırılır (bas: müziğin kaçıncı saniyesinden başladığı).
export function kaydir(G, bas) { const k = (L) => L.filter((a) => a.t > bas + .05).map((a) => ({ ...a, t: a.t - bas })); return { sure: Math.max(0, G.sure - bas), an: k(G.an), tempo: G.tempo && { ...G.tempo, vurus: k(G.tempo.vurus) }, sessiz: G.sessiz.filter(([, y]) => y > bas).map(([x, y]) => [Math.max(0, x - bas), y - bas]), enerji: G.enerji.slice(Math.max(0, Math.round(bas * 10))) }; }

// ---- kare ölçüleri: kare = { t, w, h, d: RGBA } (en çok 96 piksel) ----
const parlak = (d) => { const Y = new Float32Array(d.length / 4); for (let i = 0; i < Y.length; i++) Y[i] = .299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2]; return Y; };
const kenar = (Y, w, h) => { const E = new Float32Array(w * h); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; E[i] = Math.abs(Y[i + 1] - Y[i - 1]) + Math.abs(Y[i + w] - Y[i - w]); } return E; };
export function puan(kareler) {
  const O = kareler.map((k) => { const Y = parlak(k.d), w = k.w, h = k.h; let t = 0, t2 = 0, m = 0, p = 0; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, l = 4 * Y[i] - Y[i - 1] - Y[i + 1] - Y[i - w] - Y[i + w]; t += l; t2 += l * l; m++; } for (const v of Y) p += v; return { t: k.t, Y, net: t2 / m - (t / m) ** 2, isik: p / Y.length / 255, sars: 0, degisim: false }; });
  for (let i = 1; i < O.length; i++) { const a = O[i - 1].Y, b = O[i].Y; let t = 0; for (let j = 0; j < a.length; j++) t += Math.abs(a[j] - b[j]); O[i].sars = t / a.length; }
  // Netlik ve sarsıntı çekimin kendi ortancasına göre puanlanır. Ani değişim: olağan farkın çok üstünde bir sıçrama.
  const olagan = dilim(O.slice(1).map((o) => o.sars), .5), netOrta = dilim(O.map((o) => o.net), .5) || 1;
  for (let i = 0; i < O.length; i++) { const o = O[i]; o.degisim = i > 0 && o.t - O[i - 1].t <= 1.2 && o.sars > 18 && o.sars > olagan * 2.5; o.not = .5 * Math.min(1, o.net / netOrta / 1.5) + .3 * (1 - Math.min(1, Math.abs(o.isik - .5) * 2)) + .2 * (o.degisim ? 0 : 1 - Math.min(1, o.sars / (olagan * 2 || 1))); delete o.Y; }
  return O;
}
// Zaman içindeki ortanca kare: kıpırdayan su ve kalabalık silinir, duran özne kalır.
export function ortanca(kareler) { const { w, h } = kareler[0], d = new Uint8ClampedArray(w * h * 4), v = new Uint8Array(kareler.length); for (let i = 0; i < d.length; i++) { if (i % 4 === 3) { d[i] = 255; continue; } for (let k = 0; k < kareler.length; k++) v[k] = kareler[k].d[i]; v.sort(); d[i] = v[v.length >> 1]; } return { w, h, d }; }
// Küçük ten lekeleri (yüz, el). Geniş ten rengi alanlar (kaldırım, duvar) sayılmaz.
function ten(k, buyuk = .04) { const { w, h, d } = k, T = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], Y = .299 * r + .587 * g + .114 * b, cb = 128 - .169 * r - .331 * g + .5 * b, cr = 128 + .5 * r - .419 * g - .081 * b; T[i] = cb > 77 && cb < 127 && cr > 135 && cr < 175 && Y > 60 ? 1 : 0; }
  const gor = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) { if (!T[i] || gor[i]) continue; const L = [i]; gor[i] = 1; for (let j = 0; j < L.length; j++) { const p = L[j], x = p % w; for (const q of [p - w, p + w, x ? p - 1 : -1, x < w - 1 ? p + 1 : -1]) if (q >= 0 && q < w * h && T[q] && !gor[q]) { gor[q] = 1; L.push(q); } } if (L.length > w * h * buyuk || L.length < 3) for (const p of L) T[p] = 0; } return T; }
// Öznenin yeri: ayrıntının toplandığı yer (ortaya yakınlık ve ten lekesi ağır basar). cx yatay orta, ust başın üstü (0–1).
export function odak(kare) { const { w, h } = kare, E = kenar(parlak(kare.d), w, h), T = ten(kare), sat = new Float64Array(h); let top = 0, tx = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (E[i] < 40) continue; const u = x / w - .5, a = E[i] * (T[i] ? 4 : 1) * Math.exp(-u * u / .08); sat[y] += a; top += a; tx += a * (x + .5) / w; }
  if (!top) return { cx: .5, ust: .2 }; let t = 0, ust = 0; for (let y = 0; y < h; y++) { t += sat[y]; if (t >= top * .06) { ust = y / h; break; } } return { cx: tx / top, ust }; }
// z kat yakınlaştırmada tuvalin kapla() kaydırması: baş yukarıda biraz boşlukla, özne ortada.
// Yüz bulunamayan çekimde kişinin yeri: ten rengi ayrıntıya, kareler arası hareket duran manzaraya ağır basar. Dar şeritte en dolu yer seçilir.
export function kisiYeri(K) { const { w, h } = K[0], S = new Float64Array(h), M = new Float64Array(h), n = Math.min(K.length, 9), L = Array.from({ length: n }, (_, i) => K[Math.floor(i * (K.length - 1) / Math.max(1, n - 1))]), P = L.map((k) => parlak(k.d)); for (const k of [L[0], L[n >> 1]]) { const T = ten(k); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (T[y * w + x]) { const u = x / w - .5; S[y] += Math.exp(-u * u / .08); } }
  for (let i = 1; i < n; i++) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const f = Math.abs(P[i][y * w + x] - P[i - 1][y * w + x]), u = x / w - .5; if (f > 14) M[y] += Math.exp(-u * u / .08); } const s = S.reduce((a, b) => a + b, 0), m = M.reduce((a, b) => a + b, 0), alan = w * h; return { h, D: S.map((v, y) => (s > alan * .004 ? v / s : 0) + (m > alan * .002 ? 1.5 * M[y] / m : 0)), var: s > alan * .004 || m > alan * .002 }; }
function seritSec(k, yuk) { const n = Math.max(1, Math.round(yuk * k.h)); let t = 0, en = -1, yer = 0; const B = []; for (let y = 0; y < k.h; y++) { t += k.D[y]; if (y >= n) t -= k.D[y - n]; if (y >= n - 1) { B.push(t); en = Math.max(en, t); } } let a = 0, b = 0; B.forEach((v, i) => { if (v > en * .94) { a += i; b++; } }); yer = a / Math.max(1, b); return B.length > 1 ? sinir((yer - n * .06) / (B.length - 1), 0, 1) : .5; }
export function cerceve(o, z, oranKaynak, oranCikis) { const gen = Math.min(1, oranCikis / oranKaynak) / z, yuk = Math.min(1, oranKaynak / oranCikis) / z, px = gen > .999 ? .5 : sinir((o.cx - gen / 2) / (1 - gen), 0, 1), py = yuk > .999 ? .5 : yuk < .5 && o.kisi?.var ? seritSec(o.kisi, yuk) : sinir((o.ust - yuk * .09) / (1 - yuk), 0, 1); return { z: Math.round(z * 1000) / 1000, x: Math.round(px * 1000) / 1000, y: Math.round(py * 1000) / 1000 }; }
// ---- yüzü izleyen kadraj ----
// yuz: [[zaman, sol, üst, en], ...] (kaynak videoda saniye; sol ve en kareye oranlı, kutu piksel olarak karedir).
// Dönen: { z, x, y, yf: 1, yb: [üst, alt] (yüzün çıkan görüntüdeki şeridi), iz: [[zaman, sol, üst], ...] (yalnız yüz kıpırdıyorsa) }.
// Yüz bu aralığın en az beşte ikisinde görünmüyorsa null döner: kadraj eskisi gibi seçilir.
export function yuzKadraj(yuz, a, b, z, gw, gh, oranC, degisim = [], foto = false) {
  const K = new Map(); for (const [t, x, y, en] of yuz) { if (!foto && (t < a - .25 || t > b + .25)) continue; if (!K.has(t)) K.set(t, []); K.get(t).push({ x, y, en, boy: en * gw / gh }); }
  if (!K.size || !foto && K.size < .4 * Math.max(1, Math.floor((b - a) * 2))) return null;
  const T = [...K.keys()].sort((p, q) => p - q), oran = gw / gh, cw = Math.min(1, oranC / oran), ch = Math.min(1, oran / oranC);
  // Baş kutusu: saç ve çene payıyla. Birden çok yüz sığmıyorsa en büyüğü alınır.
  const kutu = (L) => ({ sol: Math.min(...L.map((f) => f.x - .1 * f.en)), sag: Math.max(...L.map((f) => f.x + 1.1 * f.en)), ust: Math.min(...L.map((f) => f.y - .48 * f.boy)), alt: Math.max(...L.map((f) => f.y + 1.1 * f.boy)), boy: Math.max(...L.map((f) => f.boy)) });
  const buyuk = (L) => [L.reduce((p, f) => f.en > p.en ? f : p)];
  const hep = T.map((t) => kutu(K.get(t))), tek = dilim(hep.map((k) => k.sag - k.sol), .5) > cw * .95;
  const B = T.map((t) => kutu(tek ? buyuk(K.get(t)) : K.get(t)));
  const boy = dilim(B.map((k) => k.boy), .5), uy = dilim(B.map((k) => k.alt - k.ust), .8), ux = dilim(B.map((k) => k.sag - k.sol), .8);
  // Yakınlık: baş sığacak ve yüz kadrajın boyunun üçte birini geçmeyecek kadar; yatay videoda yarısına yakın (yan boşluk zaten var).
  const yat = oranC > 1.2 && gw > gh, Z = sinir(Math.min(z, (yat ? .96 : .82) * ch / uy, .95 * cw / ux, (yat ? .44 : .34) * ch / boy), 1, z), W = cw / Z, H = ch / Z;
  const hedef = B.map((k, i) => { const L = tek ? buyuk(K.get(T[i])) : K.get(T[i]), orta = L.reduce((t, f) => t + f.y + f.boy / 2, 0) / L.length;
    let ust = orta - H / 3; ust = Math.max(ust, k.alt - H); ust = Math.min(ust, k.ust - H * .06); return [sinir((k.sol + k.sag) / 2 - W / 2, 0, 1 - W), sinir(ust, 0, 1 - H)]; });
  // Yumuşatma: küçük kıpırtıda kadraj durur; hız saniyede kadraj eninin (boyunun) %11'ini geçmez. İleri ve geri geçişin ortası alınır:
  // kadraj yüzden önce davranır. Kaynakta kesme olan yerde (degisim) yeni yere doğrudan geçilir.
  const yumusat = (V, olcu) => { const n = V.length, orta = V.map((v, i) => [V[Math.max(0, i - 1)], v, V[Math.min(n - 1, i + 1)]].sort((p, q) => p - q)[1]);
    const gec = (S) => { const R = []; let v = orta[S[0]]; R[S[0]] = v; for (let j = 1; j < S.length; j++) { const i = S[j], o = S[j - 1], en = .11 * olcu * Math.abs(T[i] - T[o]), d = orta[i] - v; if (Math.abs(d) > .07 * olcu) v += sinir(d - Math.sign(d) * .02 * olcu, -en, en); R[i] = v; } return R; };
    const R = []; let bas = 0; for (let i = 1; i <= n; i++) if (i === n || degisim.some((t) => t > T[i - 1] + .001 && t <= T[i] + .001)) { const S = []; for (let j = bas; j < i; j++) S.push(j); const f = gec(S), g = gec([...S].reverse()); for (const j of S) R[j] = (f[j] + g[j]) / 2; bas = i; } return R; };
  const X = yumusat(hedef.map((h) => h[0]), W), Y = yumusat(hedef.map((h) => h[1]), H), yuv = (v) => Math.round(v * 10000) / 10000;
  const oynar = Math.max(...X) - Math.min(...X) > .004 || Math.max(...Y) - Math.min(...Y) > .004;
  // Yüzlerin çıkan görüntüde kapladığı dikey şerit (yavaş yaklaşma payıyla): yazı buraya konmaz.
  let y0 = 1, y1 = 0; const YZ = []; T.forEach((t, i) => { for (const f of K.get(t)) { if (f.x + f.en < X[i] || f.x > X[i] + W) continue; const u = (f.y - .15 * f.boy - Y[i]) / H, v = (f.y + 1.08 * f.boy - Y[i]) / H; const ust = Math.min(u, 1 / 3 + (u - 1 / 3) * 1.12), alt = Math.max(v, 1 / 3 + (v - 1 / 3) * 1.12); y0 = Math.min(y0, ust); y1 = Math.max(y1, alt); YZ.push([yuv(T[i]), yuv(sinir(ust, 0, 1)), yuv(sinir(alt, 0, 1))]); } });
  return { z: yuv(Z), x: yuv(W < .999 ? X[0] / (1 - W) : .5), y: yuv(H < .999 ? Y[0] / (1 - H) : .5), yf: 1, ...(y1 > y0 && { yb: [yuv(sinir(y0, 0, 1)), yuv(sinir(y1, 0, 1))], ...(!foto && y1 - y0 > .3 && { yz: YZ }) }), ...(oynar && { iz: T.map((t, i) => [yuv(t), yuv(X[i]), yuv(Y[i])]) }) };
}
// İzdeki yeri zamana göre verir (kayıtlar arasında doğrusal).
export function izYeri(iz, t) { if (t <= iz[0][0]) return iz[0].slice(1); for (let i = 1; i < iz.length; i++) if (t <= iz[i][0]) { const [a, x, y] = iz[i - 1], [b, p, q] = iz[i], u = (t - a) / Math.max(.001, b - a); return [x + (p - x) * u, y + (q - y) * u]; } return iz[iz.length - 1].slice(1); }

// Kurgulanmış kadrajın küçük karesi (yazı yeri, çıkacak görüntüye göre aranır).
export function kirp(kare, k, oranCikis, gen = 54) { const { w, h, d } = kare, oran = w / h, fw = Math.min(1, oranCikis / oran) / k.z, fh = Math.min(1, oran / oranCikis) / k.z, x0 = (1 - fw) * k.x, y0 = (1 - fh) * k.y, W = gen, H = Math.round(gen / oranCikis), c = new Uint8ClampedArray(W * H * 4); for (let y = 0; y < H; y++) { const sy = Math.min(h - 1, Math.floor((y0 + fh * (y + .5) / H) * h)); for (let x = 0; x < W; x++) { const p = (sy * w + Math.min(w - 1, Math.floor((x0 + fw * (x + .5) / W) * w))) * 4, q = (y * W + x) * 4; c[q] = d[p]; c[q + 1] = d[p + 1]; c[q + 2] = d[p + 2]; c[q + 3] = 255; } } return { w: W, h: H, d: c }; }

// Kaynak çözünürlüğüne göre kadraj kademeleri: adım en az 1,25; 1080p'de toplam büyütme en çok 1,4 (4K'da daha fazla). Bulanıklaşacaksa yalnız geniş.
export function kademeler(gw, gh, cikis) { const enCok = Math.min(Math.min(gw, gh) >= 2000 ? 1.8 : 1.4, 1.4 / Math.max(cikis.g / gw, cikis.y / gh)); if (enCok < 1.25) return [1]; return enCok >= 1.75 ? [1, 1.4, enCok] : [1, enCok]; }

// ---- otomatik ışık: olağan görüntüde beyaz dengesi az düzelir (en çok %8); lamba ışığı gibi belirgin renk kaymasında kaymanın yaklaşık yarısı alınır, gölge açılır ----
// yuz: [[t, x, y, en]] — yüz arkasından karanlıksa gölge yüze göre açılır (en çok .5), karenin ortasına göre değil.
export function golge(kare, yuz) { const { w, h, d } = kare; let r = 0, g = 0, b = 0, n = 0, p = 0, m = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, Y = .299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2]; if (Y > 30 && Y < 225) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; } if (x > w * .2 && x < w * .8 && y > h * .12 && y < h * .7) { p += Y; m++; } }
  let k = [1, 1, 1]; if (n) { const ort = (r + g + b) / 3, kay = sinir((Math.max(r, g, b) / (Math.min(r, g, b) || 1) - 1.5) / .5, 0, 1), gc = .3 + .18 * kay; k = [r, g, b].map((v) => sinir(1 + gc * (ort / (v || 1) - 1), .96 - .12 * kay, 1.04 + .21 * kay)); const u = Math.max(...k); k = k.map((v) => Math.round(v / u * 1000) / 1000); }
  const isigi = p / (m || 1) / 255 * (.299 * k[0] + .587 * k[1] + .114 * k[2]), cok = Math.min(...k) < .9; let a = sinir((.62 - (cok ? isigi : p / (m || 1) / 255)) * 2, .16, cok ? .6 : .5);
  const L = (yuz || []).filter((q) => q[3] > .06); if (L.length > 2) { const o = (i) => L.map((q) => q[i]).sort((s, t) => s - t)[L.length >> 1], x0 = o(1) * w, y0 = o(2) * h, R = o(3) * w * .38; let t = 0, s = 0; for (let y = Math.max(0, Math.floor(y0 - R)); y < Math.min(h, y0 + R); y++) for (let x = Math.max(0, Math.floor(x0 - R)); x < Math.min(w, x0 + R); x++) { const i = (y * w + x) * 4; t += .299 * d[i] * k[0] + .587 * d[i + 1] * k[1] + .114 * d[i + 2] * k[2]; s++; } const f = s ? t / s / 255 : 1; if (f < .42) a = Math.max(a, sinir((.42 - f) / (f * (1 - f) || 1), 0, .5)); }
  return { k, a: Math.round(a * 100) / 100 }; }

// ---- yazı yeri: üstte ya da altta en sakin yatay şerit. Yüz ve el (ten), ayrıntı, kıpırtı ve başın durduğu yer cezalıdır. ----
// tavan: üstte yazıya açık ilk yer (dizi başlığı varsa aşağı iner). tercih: eşit sayılacak yerde öteki planlarla aynı yükseklik.
// karart: şeridin parlak yerleri, sarı ya da açık yazıyla 4,5:1 karşıtlık verene kadar koyulaştırılır.
// Çalgının ve çalan ellerin durduğu şerit (yalnız çalıp söyleyenlerde): çenenin biraz altından başlar, boyu yüzün 3 katı kadardır.
export function calgi(yb) { if (!yb) return []; const f = yb[1] - yb[0], a = yb[1] + .5 * f, b = Math.min(1, yb[1] + 3.4 * f); return b - a > .02 ? [[a, b]] : []; }
// Koyuluk: şeridin parlak yerleri, sarı ya da açık yazıyla 4,5:1 karşıtlık verene kadar. KOY: her planın koyuluğunun (ka) ve yer puanının (kc) saklandığı yükseklikler.
export const KOY = [...Array.from({ length: 17 }, (_, i) => Math.round((.205 + i * .03) * 1000) / 1000), .725]; const enYakin = (y) => KOY.reduce((e, v, i) => Math.abs(v - y) < Math.abs(KOY[e] - y) ? i : e, 0);
function koyuluk(kareler, u, h, BOY = .13) { const P = []; for (const k of kareler) { const Y = parlak(k.d); for (let y = Math.max(0, Math.floor(u * h)); y < Math.min(h, Math.ceil((u + BOY) * h)); y++) for (let x = Math.floor(k.w * .12); x < k.w * .88; x++) P.push(Y[y * k.w + x]); } return Math.round(sinir(1 - 92 / (dilim(P, .9) * 1.08 || 1), .25, .72) * 100) / 100; }
// Satır ekrandayken yeri değişmesin: göründüğü bütün planlara birden bakılır, tek yer ve tek koyuluk seçilir.
// L: [{ yy, yk, ka, yb, sure }]. Yüze değmek en ağır cezadır (plan ne kadar kısa olursa olsun); çalgı görünen süreyle tartılır.
export function satirYeri(L, enUst = .205, ek = []) { const T = L.reduce((t, p) => t + p.sure, 0) || 1, A = new Set(L.map((p) => p.yy)); if (A.size > 1 || L.some((p) => p.dar)) for (const y of [...KOY, ...ek]) if (y >= enUst) A.add(y);
  let iyi = null; for (const y of A) { let c = 0; for (const p of L) { if (p.yb) { const o = Math.max(0, Math.min(y + .077, p.yb[1]) - Math.max(y - .077, p.yb[0])) / .13; if (o > 0) c += 1e4 + 1e5 * o; } c += (p.kc ? p.kc[enYakin(y)] : 1000 * Math.abs(y - p.yy)) * p.sure / T; } if (!iyi || c < iyi.c) iyi = { c, y }; }
  return { y: iyi.y, karart: karartYeri(L, iyi.y) }; }
export const karartYeri = (L, y) => Math.max(...L.map((p) => { if (Math.abs(p.yy - y) < .004) return p.yk; if (!p.ka) return Math.max(p.yk, .6); const i = enYakin(y); return Math.max(p.ka[i], p.ka[Math.max(0, Math.min(KOY.length - 1, i + (y > KOY[i] ? 1 : -1)))]); }));
export function yer(kareler, tavan = .14, tercih, yasak = [], hafif = []) { const BOY = .13, h = kareler[0]?.h; if (!h) return { y: .56, ayrinti: 0, karart: .5 };
  // Yasak şeritler [üst, alt]: yazının kapladığı yer bunlara değmesin. Hafif şeritlerden (çalgı) boş yer varsa kaçılır.
  const deger = (u, L = yasak) => L.reduce((t, [a, b]) => t + Math.max(0, Math.min(u + BOY + .012, b) - Math.max(u - .012, a)) / BOY, 0);
  const sat = new Float64Array(h), yuz = new Float64Array(h), kip = new Float64Array(h); let once = null; for (const k of kareler) { const Y = parlak(k.d), E = kenar(Y, k.w, k.h), T = ten(k, .3), x0 = Math.floor(k.w * .1), x1 = Math.ceil(k.w * .9), es = once?.length === Y.length; for (let y = 0; y < h; y++) for (let x = x0; x < x1; x++) { const i = y * k.w + x; sat[y] += E[i] / (x1 - x0) / kareler.length; if (T[i]) yuz[y] += 1 / (x1 - x0) / kareler.length; if (es) kip[y] += Math.abs(Y[i] - once[i]) / (x1 - x0) / kareler.length; } once = Y; }
  // Başın durduğu yer (kare.bas: başın üstü, 0–1) yazıya kapalıdır.
  const basUstu = (u) => kareler.reduce((t, k) => t + (k.bas === undefined ? 0 : Math.max(0, Math.min(u + BOY, k.bas + (k.boy || .2)) - Math.max(u, k.bas)) / BOY), 0) / kareler.length;
  // Yazı alt üçte birde durur ve alttaki %18’lik paya (telefon uygulamalarının düğmeleri) inmez. Orası yüze değiyorsa başka yere bakılır.
  const asil = (u) => u > .654 && u < .671, adaylar = [.655, .66, .665, .67]; for (let u = tavan; u <= Math.max(tavan, .2) + .001; u += .01) adaylar.push(u); for (let u = .2; u < .61; u += .01) adaylar.push(u);
  const maliyet = (u) => { let a = 0, t = 0, q = 0, n = 0; for (let y = Math.floor(u * h); y < Math.min(h, Math.ceil((u + BOY) * h)); y++) { a += sat[y]; t += yuz[y]; q += kip[y]; n++; } const orta = u + BOY / 2, c = a / n + 260 * t / n + .6 * q / n + 60 * basUstu(u) + 10 * Math.abs(orta - .6) + 2000 * deger(u) + 1100 * deger(u, hafif) + (asil(u) ? 0 : 500) - (tercih && Math.abs(orta - tercih) < .03 ? 5 : 0); return [c, a / n]; }; let iyi = null; for (const u of adaylar) { const [c, a] = maliyet(u); if (!iyi || c < iyi.c) iyi = { c, u, y: u + BOY / 2, ayrinti: a }; }
  return { y: Math.round(iyi.y * 1000) / 1000, ayrinti: Math.round(iyi.ayrinti * 10) / 10, karart: koyuluk(kareler, iyi.u, h, BOY), kc: KOY.map((y) => Math.round(maliyet(y - .065)[0])), ka: KOY.map((y) => koyuluk(kareler, y - .065, h, BOY)) }; }

// İki kurgu ne kadar farklı (0–1): yeri değişen kesimlerin oranı ile kadrajı değişen sürenin oranından büyüğü.
export function fark(eski, yeni) { const kes = (P) => { let t = 0; return P.slice(0, -1).map((p) => (t += p.son - p.ic)); }, A = kes(eski), B = kes(yeni); const kesim = B.length ? B.filter((t) => !A.some((a) => Math.abs(a - t) < .25)).length / B.length : 0;
  const z = (P, t) => { let b = 0; for (const p of P) { b += p.son - p.ic; if (t < b) return p.z; } return P[P.length - 1]?.z; }, T = yeni.reduce((t, p) => t + p.son - p.ic, 0); let n = 0, d = 0; for (let t = .1; t < T; t += .25) { n++; if (Math.abs(z(eski, t) - z(yeni, t)) > .1) d++; } return Math.max(kesim, n ? d / n : 0); }

// ---- iyi parça ----
// Çekimin başındaki ve sonundaki işe yaramaz yer: yüz yok ya da merceğe yapışık ve görüntü bulanık. Ortadaki yer kesilmez.
// Yüz araması yarım kaldıysa yuz verilmez: bakılmamış yer yüzsüz sayılmaz, yalnız netliğe bakılır.
// Dış parça ancak karelerinin en az %40'ı açıkça kötüyse atılır; emin olunamayan yer (yüz yok ama görüntü net) kalır. Sonuç yoksa null.
export function iyiAralik({ a, b, notlar = [], yuz }) { const N = notlar.filter((o) => o.t >= a && o.t <= b); if (N.length < 6 || b - a < 6) return null;
  const E = (yuz || []).map((q) => q[3]).sort((x, y) => x - y), en = E[E.length >> 1], yakin = (t) => (yuz || []).filter((q) => Math.abs(q[0] - t) <= .35).map((q) => q[3]), yuzlu = N.filter((o) => yakin(o.t).length), K = yuzlu.length >= 4 ? yuzlu : N, olcu = dilim(K.map((o) => o.net), .75) || 1;
  const durum = N.map((o) => { const Q = yakin(o.t), n = o.net / olcu; if (n < .3 || Q.length && Q.every((e) => e > 2.5 * en)) return -1; return n >= .7 && (K === N || Q.length && Q.every((e) => e <= 1.5 * en)) ? 1 : 0; });
  const i = durum.indexOf(1), j = durum.lastIndexOf(1); if (i < 0) return null; const kotu = (D) => D.length && D.filter((v) => v < 0).length / D.length >= .4;
  const bas = i && kotu(durum.slice(0, i)) ? N[i].t : a, son = j < N.length - 1 && kotu(durum.slice(j + 1)) ? Math.min(b, N[j].t + .25) : b;
  return (bas > a + .3 || son < b - .3) && son - bas >= Math.max(5, .2 * (b - a)) ? { a: bas, b: son } : null; }

// Uzun çekimin en iyi 30-45 saniyesi: yüz olağan yerinde ve boyunda, görüntü net ve sakin, ses dolu. Baş ve son, sesin sustuğu yere denk getirilir.
export function enIyiBolum({ a, b, notlar = [], yuz, ses }) { const N = notlar.filter((o) => o.t >= a && o.t <= b); if (N.length < 12 || b - a <= 60) return null; const orta = (L, p = .5) => dilim(L, p), F = (yuz || []).filter((q) => q[0] >= a && q[0] <= b), yuzVar = F.length > (b - a) * .8, mx = orta(F.map((q) => q[1] + q[3] / 2)), my = orta(F.map((q) => q[2])), en = orta(F.map((q) => q[3])), net = orta(N.map((o) => o.net), .75) || 1, sars = orta(N.map((o) => o.sars), .5) || 1;
  // Yarım saniyelik izler: 1 yüz olağan yerinde, 0 değil.
  const U = []; if (yuzVar) for (let t = a; t < b; t += .5) U.push([t, F.some((q) => Math.abs(q[0] - t) <= .3 && Math.abs(q[1] + q[3] / 2 - mx) < 1.1 * en && Math.abs(q[2] - my) < 1.1 * en && q[3] < 1.35 * en && q[3] > .65 * en) ? 1 : 0]);
  const E = ses?.enerji || [], Eo = orta([...E], .8) || 1, S = ses?.sessiz || [], bas = [...S.map((q) => q[1] - .15), ...(ses?.an || []).filter((c) => c.g > .25).map((c) => c.t - .05)], son = S.map((q) => q[0] + .3); for (let t = a; t < b - 30; t += 1) bas.push(t);
  let iyi = null; for (const x of bas) { if (x < a || x + 30 > b) continue; const Y = [...son.filter((v) => v >= x + 30 && v <= Math.min(b, x + 45)), Math.min(b, x + 40)]; for (const y of Y) { const P = N.filter((o) => o.t >= x && o.t <= y), Q = U.filter((o) => o[0] >= x && o[0] <= y); if (P.length < 4) continue; const o = (L, f) => L.reduce((t, v) => t + f(v), 0) / (L.length || 1), e = E.slice(Math.floor(x * 10), Math.ceil(y * 10));
      const v = o(P, (n) => .5 * Math.min(1, n.net / net) - (n.net < .3 * net ? 2 : 0) - .3 * Math.min(2, n.sars / sars / 2)) + (yuzVar ? 1.5 * o(Q, (n) => n[1]) - (Q.slice(0, 3).some((n) => !n[1]) ? .5 : 0) - (Q.slice(-3).some((n) => !n[1]) ? .5 : 0) : 0) + .3 * o(e, (n) => Math.min(1, n / Eo)) + (S.some((q) => Math.abs(q[1] - .15 - x) < .01) ? .12 : 0) + (son.includes(y) ? .12 : 0); if (!iyi || v > iyi.v) iyi = { v, a: x, b: y }; } }
  return iyi && { a: iyi.a, b: iyi.b }; }

// ---- kesim listesi ----
// medya: [{ k, tur: 'video'|'foto', a, b (kullanılacak aralık), gw, gh, kareler, notlar (puan çıktısı), ses (guclu çıktısı ya da null), yuz (varsa) }]
// ses: dışarıdan eklenen müziğin guclu çıktısı, zamanlar videonun başına göre; yoksa null.
// Aynı çekimden çıkan kurguları karşılaştırır. Yüksek: net ve sakin yerler yakın planda, kesim bir nefese ya da vuruşa denk, plan boyları dengeli.
export function puanla({ plan, anlar }, medya) {
  const M = new Map(medya.map((m) => [m.k, m])), boy = plan.map((p) => p.son - p.ic), T = boy.reduce((t, b) => t + b, 0) || 1; let iyi = 0, kusur = 0;
  plan.forEach((p, i) => { const L = (M.get(p.k)?.notlar || []).filter((n) => n.t >= p.ic - .25 && n.t <= p.son + .25), q = L.length ? L.reduce((t, n) => t + n.not, 0) / L.length : .5; iyi += boy[i] * q * (p.z > 1.1 ? 1.25 : 1); if (boy[i] < 1.4) kusur += 1.4 - boy[i]; if (boy[i] > 7 && plan.length > 1) kusur += Math.min(.6, (boy[i] - 7) * .1);
    const o = plan[i - 1]; if (!o || o.k !== p.k) return; const ayni = Math.max(o.z, p.z) / Math.min(o.z, p.z) < 1.15, surer = Math.abs(o.son - p.ic) < .05; if (ayni) kusur += surer ? .3 : .6; if (surer && !anlar.some((c) => Math.abs(c - p.ic) < .06)) kusur += .5; });
  if (plan.length > 2) { const o = T / plan.length, s = Math.sqrt(boy.reduce((t, b) => t + (b - o) ** 2, 0) / plan.length) / o; if (s < .08) kusur += .4; if (boy[boy.length - 1] < 1.8) kusur += .3; }
  return iyi / T - kusur / Math.max(2, plan.length); }
// kadraj: 'genis' (hep geniş), 'yakin' (hep yakın), 'tek' (hiç kesilmez). sus: her türde uzun susmalar atılır.
// surekli: tek çekim ve sesi kendi içinde (zaman atlanmaz). sabit: yazılar müziğe bağlanmış, baştan kırpılmaz.
export function planla({ medya, ses = null, tur = '', sure = 0, tohum = 1, cikis = { g: 720, y: 1280 }, ritim = 1, surekli = medya.length === 1 && medya[0].tur === 'video' && !ses, sabit = false, kadraj = '', sus = false }) {
  const kad = (m) => { const L = kademeler(m.gw, m.gh, cikis); return kadraj === 'genis' || kadraj === 'tek' ? [1] : kadraj === 'yakin' ? [L[L.length - 1]] : L; };
  const R = rast(tohum * 2654435761 | 0), oranC = cikis.g / cikis.y, konusmaTuru = tur === 'konus' || tur === 'ders';
  let onceki = null; const kademeSec = (m, ilk) => { const L = kad(m); if (ilk) return (onceki = L[tohum % 2 ? L.length - 1 : 0]); const s = L.filter((z) => !onceki || Math.max(z, onceki) / Math.min(z, onceki) >= 1.2); return (onceki = s.length ? s[Math.floor(R() * s.length)] : L[0]); };
  const degisimler = (m) => (m.notlar || []).filter((o) => o.degisim).map((o) => o.t);
  const odakla = (m, a, b) => { if (!m.kareler?.length) return { cx: .5, ust: .2 }; const D = degisimler(m), orta = (a + b) / 2; let x = 0, y = 1e9; for (const t of D) { if (t <= orta + .01) x = Math.max(x, t); else y = Math.min(y, t); } let K = m.kareler.filter((k) => k.t >= x - .001 && k.t < y - .001); if (!K.length) K = [m.kareler.reduce((p, k) => Math.abs(k.t - orta) < Math.abs(p.t - orta) ? k : p)]; return { ...odak(ortanca(K)), kisi: m.gw < m.gh && oranC > .9 ? kisiYeri(K) : null }; };
  const notOrt = (m, a, b) => { const L = (m.notlar || []).filter((o) => o.t >= a - .3 && o.t <= b + .3); return L.length ? L.reduce((t, o) => t + o.not, 0) / L.length : .5; };
  const eOrt = (G, a, b) => { if (!G) return 0; const L = G.enerji.slice(Math.floor(a * 10), Math.ceil(b * 10)); return L.length ? L.reduce((t, v) => t + v, 0) / L.length : 0; };
  const plan = [], anlar = [];
  const ekle = (m, ic, son, z) => { const bol = m.tur !== 'foto' && degisimler(m).find((t) => t > ic + 1 && t < son - 1); if (bol) { ekle(m, ic, bol, z); ekle(m, bol, son, z); return; } /* çekimin içinde sahne değişiyorsa her sahne kendi kadrajını alır */ const yuv = (v) => Math.round(v * 10000) / 10000, yz = m.yuz?.length ? yuzKadraj(m.yuz, ic, son, z, m.gw, m.gh, oranC, degisimler(m), m.tur === 'foto') : null; plan.push({ k: m.k, ic: yuv(ic), son: yuv(son), h: (plan.length + tohum) % 2 ? 1 : -1, ...(yz || cerceve(odakla(m, ic, son), z, m.gw / m.gh, oranC)) }); };
  // Kesim adayları ve plan boyu. Tempo güvenliyse 4–8 vuruş (en güçlü yerde 2); değilse ızgara yok: önce nefes/es sonu, sonra güçlü başlangıç.
  const duzen = (G, konusma) => { if (!G) return { aday: [], boy: () => [2.5, 5] };
    if (G.tempo && !konusma) { const v = G.tempo.ara, az = sinir(4 * v, 2, 4), cok = sinir(8 * v, az + .5, 5), tepe = dilim(G.enerji, .85); return { aday: G.tempo.vurus, boy: (t) => eOrt(G, t, t + 2 * v) >= tepe && t > 1 ? [Math.max(1, 2 * v - .05), Math.max(1.5, 2 * v + .05)] : [az - .05, cok + .05] }; }
    return { aday: G.an.map((c) => { const es = G.sessiz.some(([x, y]) => c.t >= y - .12 && c.t <= y + .15); return { t: c.t, g: es ? c.g + 1.5 : konusma ? c.g * .3 : c.g * .6 + c.nefes }; }), boy: () => [2.2, 5] }; };
  // Bir aralığı kesim noktalarına böler. zorunlu: görüntünün kendiliğinden değiştiği anlar.
  const bol = (a, b, { aday, boy }, zorunlu) => { const N = [a]; let t = a; for (;;) { const [az, cok] = boy(t).map((v) => v * ritim), z = zorunlu.find((z) => z > t + .5 && z < b - .5 && z <= t + cok); if (b - t <= cok + .05 && z === undefined) break;
      const istek = t + az + R() * (cok - az); const sec = (x, y) => { let iyi = null; for (const c of aday) { if (c.t < t + x || c.t > t + y || c.t > b - .9) continue; const v = c.g + R() * .4 - .22 * Math.abs(c.t - istek); if (!iyi || v > iyi.v) iyi = { t: c.t, v }; } return iyi?.t; };
      let s = z; if (z === undefined) { const c = sec(az, cok) ?? sec(Math.min(az, 1.5), 5.8 * Math.max(1, ritim));
        // Kesim yarım kare önden: anın düştüğü kare yeni planın ilk karesi olur.
        if (c !== undefined) { s = c - 1 / 60; anlar.push(c); } else s = Math.min(t + (az + cok) / 2, b - .9); }
      if (s <= t + .2) break; N.push(s); t = s; } if (b - t > 6 * Math.max(1, ritim)) N.push((t + b) / 2); N.push(b); return N; };
  // Müziksiz video ve fotoğraf karışımı: çekimler verilen sırayla bir kez girer, videonun sesi bölünmez, fotoğraf bir kez durur.
  const Vd = medya.filter((m) => m.tur === 'video'), Ft = medya.filter((m) => m.tur === 'foto'), vTop = Vd.reduce((t, m) => t + m.b - m.a, 0), enCok = Math.max(60, medya.length * 2.4);
  const karisik = !ses && Vd.length > 0 && Ft.length > 0 && (konusmaTuru || Vd.every((m) => m.ses) || Ft.some((m) => m.sn) || vTop + Ft.length * 3 * ritim <= enCok); let fotoPay = 0, videoPay = 1e9;
  if (karisik) { const butce = sure || (konusmaTuru ? 1e9 : enCok), sb = Ft.reduce((t, m) => t + (m.sn || 0), 0), np = Ft.filter((m) => !m.sn).length;
    if (np) { fotoPay = sinir((butce - sb - Vd.length * 2) / np, 1, 3 * ritim); if (sure) fotoPay = Math.max(fotoPay, Math.min(10, (sure - sb - vTop) / np)); }
    // Süre yetmiyorsa kısa videolar tam girer, kalan pay uzunlara eşit bölünür.
    let kalan = butce - sb - np * fotoPay; const B = Vd.map((m) => m.b - m.a).sort((x, y) => x - y); if (vTop > kalan) for (let i = 0; i < B.length; i++) { videoPay = Math.max(1, kalan / (B.length - i)); if (B[i] >= videoPay) break; kalan -= B[i]; } }
  if (surekli || karisik || !ses && medya.every((m) => m.tur === 'video' && m.ses)) {
    // Her çekimin sesi kendi içinde akar; yalnız baş, son ve (konuşmada) uzun susmalar atılır.
    let L = [...medya];
    if (L.length > 1 && !konusmaTuru && !karisik) { const g = L.map((m) => eOrt(m.ses, m.a, m.b) + notOrt(m, m.a, m.b) + R() * .1), i = g.indexOf(Math.max(...g)); L.unshift(...L.splice(i, 1)); }
    let hedef = sure || 1e9, toplam = 0; const alinan = {};
    for (const m of L) { if (karisik && m.tur === 'foto') { const boy = m.sn || fotoPay; ekle(m, 0, boy, [1, 1.12][plan.length % 2]); toplam += boy; continue; } if (karisik) { hedef = videoPay; toplam = 0; } const G = m.ses; let P = [[m.a, m.b]];
      if (G && !sabit) { const es = G.sessiz.filter(([x, y]) => y > m.a && x < m.b); let a = m.a, b = m.b; for (const [x, y] of es) { if (x <= m.a + .05 && y - m.a > .5) a = Math.max(a, y - .2); if (y >= m.b - .05 && m.b - x > .8) b = Math.min(b, x + .4); } if (b - a > 1) P = [[a, b]];
        if ((konusmaTuru || sus) && kadraj !== 'tek') { P = []; let t = a; for (const [x, y] of es) if (y - x > .7 && x > t + .3 && y < b - .3) { P.push([t, x + .2]); t = y - .2; } P.push([t, b]); } }
      for (const [x, y] of m.at || []) P = P.flatMap(([p, q]) => y <= p || x >= q ? [[p, q]] : [[p, x], [y, q]].filter(([c, e]) => e - c > .2)); // çıkarılması istenen yerler
      const boy = P.reduce((t, [x, y]) => t + y - x, 0);
      // İstenen süre kısaysa en güçlü pencere seçilir (yazılar bağlıysa baştan).
      if ((medya.length === 1 || karisik) && boy > hedef && !sabit) { let iyi = null; for (const x of [P[0][0], ...(alinan[m.es || m.k] || []).flatMap(([p, q]) => [q, p - hedef]).filter((x) => x > P[0][0]), ...(G?.an || []).filter((c) => c.g > .25 && c.t > P[0][0]).map((c) => c.t - .03)]) { if (x + hedef > m.b) continue; const v = eOrt(G, x, x + 3) * .5 + eOrt(G, x, x + hedef) + notOrt(m, x, x + 3) + notOrt(m, x, x + hedef) + R() * .15 - (alinan[m.es || m.k] || []).reduce((t, [p, q]) => t + Math.max(0, Math.min(q, x + hedef) - Math.max(p, x)), 0) / hedef * 3; if (!iyi || v > iyi.v) iyi = { x, v }; } if (iyi) (alinan[m.es || m.k] ||= []).push([iyi.x, iyi.x + hedef]); if (iyi) P = P.filter(([, y]) => y > iyi.x).map(([x, y]) => [Math.max(x, iyi.x), y]); }
      const D = duzen(G, konusmaTuru || tur !== 'calip' && !G?.tempo), tekKadraj = kad(m).length < 2;
      for (let [a, b] of P) { if (toplam >= hedef - .3) break; b = Math.min(b, a + hedef - toplam); if (b - a < .2) continue;
        // Yakınlaşılamıyorsa (çözünürlük yetmiyor) kesmenin anlamı yok: geniş kalır.
        const N = tekKadraj ? [a, b] : bol(a, b, D, degisimler(m));
        for (let i = 0; i + 1 < N.length; i++) ekle(m, N[i], N[i + 1], kademeSec(m, !plan.length)); toplam += b - a; } }
  } else {
    // Müzik ya da fotoğraflarla derleme: kesim müziğin güçlü anına, görüntü her çekimin en iyi yerine.
    const malzeme = medya.reduce((t, m) => t + (m.tur === 'foto' ? 3 * ritim : m.b - m.a), 0), hepFoto = !ses && medya.every((m) => m.tur === 'foto');
    const T = Math.min(180, ses ? Math.min(ses.sure, sure || sinir(malzeme * 1.2, 12, 45)) : sure || Math.min(Math.max(60, medya.length * 2.4), malzeme));
    // Süresi elle verilen fotoğraf (sn) o kadar durur; kalanlar geri kalan süreyi eşit paylaşır.
    const fotoSinir = () => { const L = medya.filter((m) => m.sn), sabit = L.reduce((t, m) => t + m.sn, 0), o = medya.length - L.length; if (!L.length) return null; const pay = o ? sinir(sure ? (Math.min(180, sure) - sabit) / o : 3 * ritim, 1, 10) : 0; let t = 0; return [0, ...medya.map((m) => t += m.sn || pay)]; };
    const D0 = duzen(ses, false), n0 = medya.length * Math.max(1, Math.ceil(T / medya.length / 10.01)), N = hepFoto ? fotoSinir() ?? Array.from({ length: n0 + 1 }, (_, i) => T * i / n0) : bol(0, T, D0, []), kul = new Map(), kullanilan = medya.map((m) => { const e = m.es || m.k; if (!kul.has(e)) kul.set(e, []); return kul.get(e); });
    const pencere = (i, boy) => { const m = medya[i]; if (m.tur === 'foto') return { x: 0, v: notOrt(m, 0, 1) + R() * .2 }; let iyi = null; const son = Math.max(m.a, m.b - boy); for (let x = m.a; x <= son + .001; x += .25) { const cak = kullanilan[i].reduce((t, [p, q]) => t + Math.max(0, Math.min(q, x + boy) - Math.max(p, x)), 0), v = notOrt(m, x, x + boy) + eOrt(m.ses, x, x + boy) * .3 - cak * .6 - (m.at || []).reduce((t, [p, q]) => t + Math.max(0, Math.min(q, x + boy) - Math.max(p, x)), 0) * 5 - degisimler(m).filter((d) => d > x + .1 && d < x + boy - .1).length + R() * .25; if (!iyi || v > iyi.v) iyi = { x, v }; } return iyi; };
    // Verilen her çekim videoya girer: plan sayısı yetmiyorsa en uzun plan bölünür (müzik varsa vuruşa en yakın yerden). Bir plan 1 saniyeden kısa olmaz.
    while (N.length - 1 < medya.length) { let u = 0; for (let k = 1; k + 1 < N.length; k++) if (N[k + 1] - N[k] > N[u + 1] - N[u] + .01) u = k; const a = N[u], b = N[u + 1]; if (b - a < 1.9) break; const o = (a + b) / 2, y = (D0.aday || []).map((x) => x?.t ?? x).filter((t) => t > a + 1 && t < b - 1).sort((p, q) => Math.abs(p - o) - Math.abs(q - o))[0]; N.splice(u + 1, 0, y !== undefined && Math.abs(y - o) < (b - a) * .3 ? y : o); }
    // İlk plan en güçlü an olabilir (yalnız videoda ve yer varsa); sonra çekimler kullanıcının verdiği sırayla dolaşılır.
    let i = 0, iv = -1e9; medya.forEach((m, j) => { const v = pencere(j, N[1] - N[0]).v; if (v > iv) { iv = v; i = j; } });
    if (medya[i].tur !== 'video' || N.length - 1 <= medya.length) i = 0; const ilk = i;
    for (let s = 0; s + 1 < N.length; s++) { const boy = N[s + 1] - N[s]; let dene = 0; while (medya[i].tur === 'video' && medya[i].b - medya[i].a < boy - .05 && dene++ < medya.length) i = (i + 1) % medya.length; const m = medya[i];
      if (m.tur === 'video') { const u = Math.min(boy, m.b - m.a), p = pencere(i, u); kullanilan[i].push([p.x, p.x + u]); ekle(m, p.x, p.x + u, kademeSec(m, !s)); if (u < boy - .05) N.splice(s + 1, 0, N[s] + u); }
      else ekle(m, 0, boy, [1, 1.12][s % 2]);
      i = !s && ilk ? 0 : (i + 1) % medya.length; }
  }
  return { v: 1, tohum, plan, anlar };
}
