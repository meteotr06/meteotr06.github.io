/* MOTOR, RUZGAR VE YANDAN GECEN UCAK SESI (ses.js kullanir). Her motor dort katman: emis (tiz fan), lule (kalin gurleme), art yakici, ugultu (pes).
   Doku: kisa kayittan dakikaya yakin, tekrar etmeyen ses kurulur; parcalar dalga bicimi en iyi uyan yerden eklenir, bu yuzden ek duyulmaz ve ayni bolum esit arayla geri gelmez.
   Kazanc, perde ve suzgec sayilari oyun ayaridir; olculmus motor tayfi degildir. */
export const rastgele = (t) => () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const kis = (x, a, b) => Math.max(a, Math.min(b, x)), dB = (d) => Math.pow(10, d / 20), kar = (a, b, t) => a + (b - a) * t;

/* parcanin sonuna en iyi uyan yer: iki kademeli arama (seyrek, sonra sik) */
function uyum(y, a, d, b, n, adim) { let s = 0, e = 1e-9, f = 1e-9; for (let i = 0; i < n; i += adim) { const p = y[a + i], q = d[b + i]; s += p * q; e += p * p; f += q * q; } return s / Math.sqrt(e * f); }
function enIyi(y, a, d, b0, b1, n) { let iy = b0, en = -2; for (let b = b0; b < b1; b += 3) { const u = uyum(y, a, d, b, n, 5); if (u > en) { en = u; iy = b; } } const o = iy; en = -2; for (let b = Math.max(b0, o - 3); b <= Math.min(b1, o + 3); b++) { const u = uyum(y, a, d, b, n, 2); if (u > en) { en = u; iy = b; } } return [iy, kis(en, 0, 1)]; }
const ekle = (y, a, d, b, n, r) => { for (let i = 0; i < n; i++) { const t = (i + .5) / n, p = Math.cos(t * 1.5708), q = Math.sin(t * 1.5708), k = 1 / Math.sqrt(1 + 2 * p * q * r); y[a + i] = (y[a + i] * p + d[b + i] * q) * k; } };
/* d: kayit, sr: ornek hizi, sn: istenen sure. Donen dizi bastan basa dongudur (son ek de ayni yolla kapanir) */
export function doku(d, sr, sn, tohum, tane = .5, gec = .07) {
  const R = rastgele(tohum), g = Math.min(Math.round(gec * sr), d.length >> 3), ara = Math.min(Math.round(sr * .02), d.length >> 4), T = Math.min(Math.round(tane * sr), d.length - 2 * g - ara - 2), N = Math.round(sn * sr), y = new Float32Array(N + T * 2 + g * 2 + ara); let son = d.length;
  let p = 0, b = Math.floor(R() * (d.length - T - g)); y.set(d.subarray(b, b + T + g), 0); p = T; const bosB = d.length - T - g - ara; let onceki = b;
  while (p < N + g + ara) { let h; for (let i = 0; i < 6; i++) { h = Math.floor(R() * bosB); if (Math.abs(h - onceki - T) > T * .3 && Math.abs(h - onceki) > T * .3 || bosB < T) break; } const [iy, r] = enIyi(y, p, d, h, h + ara, g), t = Math.min(Math.round(T * (.6 + .4 * R())), d.length - iy - g); ekle(y, p, d, iy, g, r); y.set(d.subarray(iy + g, iy + t + g), p + g); p += t; onceki = iy; }
  const [k, r] = enIyi(y, 0, y, N, Math.min(N + ara, p), g); /* y[k..] ile y[0..] ayni yere gelir */ for (let i = 0; i < g; i++) { const t = (i + .5) / g, a = Math.cos(t * 1.5708), c = Math.sin(t * 1.5708), q = 1 / Math.sqrt(1 + 2 * a * c * r); y[i] = (y[k + i] * a + y[i] * c) * q; }
  return y.slice(0, k);
}
/* gecis kaydinda ucak uzaklasir, ses 20 dB kisilir: yavas zarfa bolunup duzlenir */
const duzle = (d, sr) => { const n = d.length, e = new Float32Array(n), k = 1 / (.12 * sr); let x = 0; for (let i = 0; i < n; i++) x += d[i] * d[i] / n; let a = x * 4; for (let i = 0; i < n; i++) { a += (d[i] * d[i] - a) * k; e[i] = a; } for (let i = n - 1; i >= 0; i--) { a += (e[i] - a) * k; e[i] = a; } return d.map((v, i) => v / Math.sqrt(e[i] + x * .001)); };
/* ruzgar gurultusu: agir agir kabaran, tekrari yarim dakikadan uzun; ek yeri dokunun kendisiyle kapanir */
export function hava(sr, sn, tohum, renk) { const R = rastgele(tohum), n = Math.round(sn * sr), g = Math.round(.25 * sr), y = new Float32Array(n + g); let x = 0, z = 0, k = 1, h = 1; for (let i = 0; i < n + g; i++) { if (i % 2048 === 0) h = .72 + .56 * R(); k += (h - k) * 6e-5 * 44100 / sr; const b = R() * 2 - 1; x += (b - x) * renk; z += (x - z) * renk * .8; y[i] = k * (z * 1.6 + x * .35); } for (let i = 0; i < g; i++) { const t = (i + .5) / g; y[i] = y[i] * Math.sin(t * 1.5708) + y[n + i] * Math.cos(t * 1.5708); } return y.slice(0, n); }
/* dongu en duz yerinden baslatilir: bas ile son arasinda sicrama olmaz */
export function cevir(y) { let k = 0, en = 9; const m = Math.min(y.length, 4000), z = new Float32Array(y.length); for (let i = 1; i < m; i++) { const f = Math.abs(y[i] - y[i - 1]) + Math.abs((y[i + 1] || 0) - 2 * y[i] + y[i - 1]); if (f < en) { en = f; k = i; } } z.set(y.subarray(k)); z.set(y.subarray(0, k), y.length - k); return z; }
export const esitle = (y, rms, tepe = .97) => { let e = 0, m = 0; for (let i = 0; i < y.length; i++) { e += y[i] * y[i]; const a = Math.abs(y[i]); if (a > m) m = a; } const k = Math.min(rms / Math.sqrt(e / y.length || 1), tepe / (m || 1)); for (let i = 0; i < y.length; i++) y[i] *= k; return y; };

/* Pervaneli IHA (kucuk pistonlu motor) ve fuze atesi: uygun kayit yok, uretilir */
function pervane(sr, sn, tohum) { const R = rastgele(tohum), n = Math.round(sn * sr), y = new Float32Array(n); let f = 0, x = 0, k = 1; const T = Math.round(sr / 92); for (let i = 0, j = 0, s = 0, a = 1, b = T; i < n; i++, j++) { if (j >= b) { j = 0; s++; a = .75 + .5 * R(); b = Math.round(T * (.985 + .03 * R())); } const p = j / b; f = Math.exp(-p * 7) * Math.sin(p * 19) * a + .5 * Math.sin(p * 6.283 * 2 + 1) * (s % 2 ? 1 : .8); x += ((R() * 2 - 1) - x) * .3; k += ((.8 + .4 * R()) - k) * 1e-4; y[i] = k * (f * .7 + x * .35 * (1 - p)); } const g = T * 2; for (let i = 0; i < g; i++) { const t = i / g; y[i] = y[i] * t + y[n - g + i] * (1 - t); } return y.slice(0, n - g); }

/* TIP: emis/lule/art/ugultu = [doku, hiz rolanti, hiz tam, kazanc dB (tam kuru guc), suzgec turu, frekans rolanti, frekans tam] */
export const TIP = {
  f16: { emis: ["motor", .78, 1.1, -7, "highpass", 1200, 1500], lule: ["motor", .62, .92, -1.5, "lowpass", 500, 1150], art: ["gecis", .95, 1.08, .5, "lowpass", 2200, 3000], ugultu: [.9, 1.12, -4], cift: 0 },
  f4: { emis: ["f4emis", .42, .66, -11, "lowpass", 1100, 2400], lule: ["lule", .5, .72, 1, "lowpass", 300, 520], art: ["art", .36, .43, 3.5, "lowpass", 480, 640], ugultu: [.72, .92, -1], cift: 1.019 },   /* iki J79: iki ayri fan, aralarinda agir bir dalgalanma */
  typhoon: { emis: ["tyemis", .82, 1.18, -3.5, "highpass", 900, 1100], lule: ["lule", 1.05, 1.6, -3, "lowpass", 1100, 2600], art: ["art", 1.08, 1.2, .5, "lowpass", 3200, 4600], ugultu: [1.15, 1.4, -8], cift: 0 }
};
export const tipBul = (ad) => { const a = String(ad || "").toLowerCase().replace(/[^a-z0-9]/g, ""); return /phantom|f4/.test(a) ? "f4" : /typhoon|tayfun|eurofighter/.test(a) ? "typhoon" : "f16"; };
/* gucun sesi: rolantide -17 dB, tam kuru guc 0 dB, art yakicida lule 2 dB daha acilir */
const gucdB = (n) => -17 + 17 * Math.pow(kis(n, 0, 1), 1.15);
/* hava, tiz sesi yutar: bu uzaklikta 10 dB kisilan frekans (ses.js'teki patlama ile ayni egri, ISO 9613-1) */
export const havaSuz = (m) => kis(2100 * Math.pow(1000 / Math.max(60, m), .95), 260, 15000);

/* YAYILMA: ses, kaynagin SIMDI durdugu yerden degil, ses yola ciktigi andaki yerinden gelir. Kayitli yolda geriye bakilir; uzaklik = ses hizi x gecen sure olan an bulunur.
   Kaynak sesten hizliysa o an, ok ucu dalgasi dinleyiciye varana dek YOKTUR: once sessizlik, sonra vurus. */
export function yolKur() { const T = [], P = [], V = []; return { T, P, V, yaz(t, p, v) { const n = T.length; if (n && t - T[n - 1] < 1 / 45) { return; } T.push(t); P.push([p[0], p[1], p[2]]); V.push([v[0], v[1], v[2]]); if (n > 420) { T.shift(); P.shift(); V.shift(); } } }; }
export function gelen(Y, simdi, p, v, L, tL, c) {   /* simdi: kaynagin en son bilinen ani (p, v); tL: dinleme ani (biraz ileride olabilir). Donen: { r, te, p, v } ya da null */
  const uz = (q) => Math.hypot(q[0] - L[0], q[1] - L[1], q[2] - L[2]); let t1 = simdi, p1 = p, v1 = v, g1 = uz(p) - c * (tL - simdi);
  if (g1 <= 0) { const s = tL - simdi, q = [p[0] + v[0] * s, p[1] + v[1] * s, p[2] + v[2] * s]; return { r: uz(q), te: tL, p: q, v }; }
  for (let i = Y.T.length - 1; i >= -1; i--) { let t0, p0, v0; if (i >= 0) { t0 = Y.T[i]; if (t0 >= t1) continue; p0 = Y.P[i]; v0 = Y.V[i]; } else { t0 = t1 - 14; v0 = v1; p0 = [p1[0] - v1[0] * 14, p1[1] - v1[1] * 14, p1[2] - v1[2] * 14]; }   /* kayittan onceki yol: ayni hizla duz geldigi varsayilir */
    const al = (k) => [kar(p1[0], p0[0], k), kar(p1[1], p0[1], k), kar(p1[2], p0[2], k)], G = (k) => uz(al(k)) - c * (tL - kar(t1, t0, k)); let a = 0, b = 1, ga = g1;
    const g0 = uz(p0) - c * (tL - t0); if (g0 > 0) { let en = 1, eg = g0; const adim = i >= 0 ? 0 : 64; for (let j = 1; j < adim; j++) { const q = G(j / adim); if (q < eg) { eg = q; en = j / adim; } if (q <= 0) break; } if (eg > 0) { t1 = t0; p1 = p0; v1 = v0; g1 = g0; continue; } b = en; }
    for (let j = 0; j < 40; j++) { const o = (a + b) / 2; if (G(o) > 0) a = o; else b = o; } const q = al(b); return { r: uz(q), te: kar(t1, t0, b), p: q, v: [kar(v1[0], v0[0], b), kar(v1[1], v0[1], b), kar(v1[2], v0[2], b)] }; }
  return null;
}
/* perde katsayisi: (c - vL.n) / (c - vS.n); n kaynaktan dinleyiciye */
export function perde(G, L, vL, c) { const r = G.r || 1, n = [(L[0] - G.p[0]) / r, (L[1] - G.p[1]) / r, (L[2] - G.p[2]) / r], s = G.v[0] * n[0] + G.v[1] * n[1] + G.v[2] * n[2], l = vL[0] * n[0] + vL[1] * n[1] + vL[2] * n[2]; return Math.max(.05, (c - l) / Math.max(12, Math.abs(c - s))); }
/* ses duvari vurusunda iki vurusun arasi: ucak boyu / hiz, uzadikca dalga acilir (uzakligin dortte bir kuvveti); 0,05-0,2 sn */
export const ciftAra = (boy, hiz, m) => kis(boy / hiz * (.8 + .75 * Math.pow(Math.max(1, m / boy), .25)), .05, .2);

export function motorKur({ A, motorG, etkiG, dokular, vurus }) {
  const B = {}; let K = null, tip = "f16", gecis = [], KA = null; const S = {};
  const buf = (y, sr) => { const z = cevir(y); let b; try { b = A.createBuffer(1, z.length, sr); } catch (e) { const w = new Float32Array(z.length * 2); for (let i = 0; i < z.length; i++) { w[2 * i] = z[i]; w[2 * i + 1] = (z[i] + z[(i + 1) % z.length]) / 2; } b = A.createBuffer(1, w.length, sr * 2); b.getChannelData(0).set(w); return b; } /* eski Safari 22050'nin altini acmaz */ b.getChannelData(0).set(z); return b; };
  S.TIP = TIP; S.sesler = () => gecis; S.banka = B; S.hazirla = async (bekle) => {   /* dokular sirayla kurulur, aralarda tarayiciya nefes verilir */
    const D = dokular, yap = async (ad, f) => { if (!B[ad]) B[ad] = f(); if (bekle) await bekle(); }, dk = (ad, sn, t, tane, rms) => () => { const [d, sr] = D[ad]; return buf(esitle(doku(d, sr, sn, t, tane), rms), sr); };
    await yap("motor", dk("motor", 46, 11, .9, .17)); await yap("ugultu", dk("ugultu", 46, 23, .9, .2)); await yap("art", dk("art", 40, 17, .6, .2)); await yap("gecis", () => { const [d, sr] = D.gecis; return buf(esitle(doku(duzle(d, sr), sr, 38, 37, .6), .2), sr); }); await yap("lule", dk("lule", 54, 13, .7, .2));
    await yap("ruzP", () => buf(esitle(hava(11025, 37, 5, .14), .2), 11025)); await yap("ruzT", () => buf(esitle(hava(22050, 41, 9, .5), .2), 22050));
    S.hazir = true; if (bekle) await bekle(); await yap("f4emis", dk("f4emis", 38, 19, .45, .17)); await yap("tyemis", dk("tyemis", 40, 29, .7, .17)); await yap("iha", () => buf(esitle(pervane(22050, 32, 31), .2), 22050));
  };
  const dongu = (b, tur, f, hedef) => { const s = A.createBufferSource(), q = A.createBiquadFilter(), g = A.createGain(); s.buffer = b; s.loop = true; q.type = tur; q.frequency.value = f; g.gain.value = 0; s.connect(q).connect(g).connect(hedef); s.start(0, Math.random() * b.duration * .8); return { s, q, g }; };
  const birak = (k, sn = .25) => { k.g.gain.setTargetAtTime(0, A.currentTime, sn / 4); try { k.s.stop(A.currentTime + sn); } catch (e) { /* durmus */ } };
  function kur() { if (K) for (const k in K) birak(K[k], .5); const X = TIP[tip]; K = {}; for (const a of ["emis", "lule", "art"]) K[a] = dongu(B[X[a][0]] || B.motor, X[a][4], X[a][5], motorG); K.ug = dongu(B.ugultu, "lowpass", 190, motorG); if (X.cift) K.emis2 = dongu(B[X.emis[0]] || B.motor, X.emis[4], X.emis[5], motorG); }
  function ruzKur() { KA = { p: dongu(B.ruzP, "lowpass", 300, motorG), t: dongu(B.ruzT, "bandpass", 1200, motorG) }; KA.t.q.Q.value = .5; }
  S.tip = (ad) => { if (ad !== undefined) { const y = tipBul(ad); if (y !== tip) { tip = y; if (K && S.hazir) kur(); } } return tip; };
  S.durum = () => ({ tip, katman: K && Object.fromEntries(Object.entries(K).map(([a, k]) => [a, [+k.g.gain.value.toFixed(3), +k.s.playbackRate.value.toFixed(2)]])), gecis: gecis.map((x) => x.tur) });

  /* n: turbin devri 0..1, a: art yakici 0..1; yon: +1 kamera burnun onunde, -1 arkada; m: kameranin ucaga uzakligi */
  S.guc = (u) => { const t = u.tb; let n = t && t.n !== undefined ? t.n : Math.pow(kis((u.itki || 0) / 79000, .02, 1), .6), a = t && t.a !== undefined ? t.a : u.art ? 1 : 0; if (u.motor && u.motor.devir < 70) n = u.motor.devir / 70 * .16; if (!u.art) a = 0; return [n, a]; };
  S.adim = (u, ic, bf, fren, ek, kam) => {
    if (!S.hazir) return; if (!K) kur(); if (!KA) ruzKur(); const t = A.currentTime, y = (p, v, s) => p.setTargetAtTime(v, t, s || .1), X = TIP[tip], c = u.kaza || u.kirik ? 0 : 1; let [n, a] = S.guc(u), yon = -1, m = 0;
    if (u.motor && u.motor.devir < 1) n = -9; if (u.yakit <= 0) { n *= .25; a = 0; } const hp = u.hp ? u.hp.motor || 0 : 0, titre = hp > .25 ? 1 - .45 * hp * Math.max(0, Math.sin(t * 23) + Math.sin(t * 37.3)) * .5 : 1;
    if (!ic && kam && u.q) { const d = [kam[0] - u.poz[0], kam[1] - u.poz[1], kam[2] - u.poz[2]], q = u.q, bz = [-2 * (q[0] * q[2] + q[3] * q[1]), -2 * (q[1] * q[2] - q[3] * q[0]), -(1 - 2 * (q[0] * q[0] + q[1] * q[1]))]; m = Math.hypot(...d); yon = m > 1 ? (d[0] * bz[0] + d[1] * bz[1] + d[2] * bz[2]) / m : -1; }
    const uz = c * (n < 0 ? 0 : 1) * titre * (m > 45 ? 45 / m : 1) * (ic ? 1 - .4 * kis(((u.mach || 0) - .97) / .1, 0, 1) : 1) /* ses hizinin ustunde motor geride kalir, kokpitte 4,4 dB kisilir (ayar) */, G = n < 0 ? 0 : dB(gucdB(n)), hs = havaSuz(m), on = (1 + yon) / 2, nn = kis(n, 0, 1), ar = kis(a, 0, 1), hv = kis(1 - ((u.mach || 0) - .95) / .1, 0, 1), ku = ic ? 0 : 1;
    const kat = (k, x, gz, l, dt) => { y(k.s.playbackRate, kar(x[1], x[2], nn) * (dt || 1), .12); y(k.g.gain, uz * gz, .1); y(k.q.frequency, x[4] === "highpass" ? kar(x[5], x[6], nn) : Math.min(hs, kar(x[5], x[6], nn) * l), .1); };
    /* kokpitte: tiz kisim camdan gecemez, govdeden gelen pes kisim kalir. Onden: fan one cikar, lule kisilir. Sesten hizliyken disari cikan motor sesi geride kalir, govdeden gelen duyulur */
    const eG = G * dB(X.emis[3]) * (ku ? kar(.42, 2.1, on) : .4), lG = Math.pow(G, 1.15) * dB(X.lule[3]) * (ku ? kar(1.15, .45, on) : .55) * (1 + .26 * ar);
    kat(K.emis, X.emis, eG * (X.cift ? .72 : 1), ku ? 1 : .5); if (K.emis2) kat(K.emis2, X.emis, eG * .72, ku ? 1 : .5, X.cift); if (!ku && X.emis[4] === "highpass") { y(K.emis.g.gain, uz * eG * .8, .1); }
    if (!ku) { y(K.lule.s.playbackRate, kar(X.lule[1], X.lule[2], nn), .12); y(K.lule.g.gain, uz * lG, .1); y(K.lule.q.frequency, Math.max(420, kar(X.lule[5], X.lule[6], nn) * .6), .1); } else kat(K.lule, X.lule, lG, 1); y(K.art.s.playbackRate, kar(X.art[1], X.art[2], ar), .15); y(K.art.g.gain, uz * dB(X.art[3]) * Math.pow(ar, .5) * (ku ? kar(1.05, .5, on) : .5), .12); y(K.art.q.frequency, Math.min(hs, kar(X.art[5], X.art[6], ar) * (ku ? 1 : .4)), .1);
    y(K.ug.s.playbackRate, kar(X.ugultu[0], X.ugultu[1], nn), .15); y(K.ug.g.gain, uz * dB(X.ugultu[2]) * (G * .8 + .9 * ar) * (ku ? kar(1, .5, on) : .55), .12);
    /* RUZGAR: gosterge hizinin karesiyle; hucum acisi ve hava freni kabartir, titremede dokuz-on dort vurusluk sarsinti; ses hizina yaklasirken kabarir (ts), ustunde pesler ama kisilmaz (ayar) */
    const v = Math.min(1.25, (u.ias || 0) / 330), al = kis((Math.abs(u.alfa || 0) * 57.3 - 8) / 17, 0, 1) * Math.min(1, v * 1.8), te = kis(u.takimOran || 0, 0, 1), us = 1 - hv, ts = Math.exp(-Math.pow(((u.mach || 0) - .98) / .045, 2)), k0 = u.kaza ? 0 : 1, sar = 1 + .5 * kis(bf + al * .6, 0, 1) * Math.sin(t * (58 + 22 * al)) , hz = Math.min(1, (u.ias || 0) / 160);
    y(KA.p.g.gain, k0 * sar * (.42 * v * v + .34 * al + .3 * bf + (.34 * fren + .16 * te) * hz + ek * .8 + .16 * ts) * (ic ? .85 : 1), .04); y(KA.p.q.frequency, (170 + (u.ias || 0) * .9 + 160 * fren * hz) * (1 - .3 * al) * (1 - .35 * us), .1); y(KA.p.s.playbackRate, .85 + .3 * v, .2);
    y(KA.t.g.gain, k0 * (.55 * Math.pow(v, 2.2) + .12 * al + .2 * fren * hz + ek * .25 + .09 * ts) * (ic ? .5 : .8), .09); y(KA.t.q.frequency, (500 + (u.ias || 0) * 5) * (ic ? .55 : 1) * (1 + .25 * fren) * (1 - .4 * us), .1); y(KA.t.s.playbackRate, .8 + .45 * v, .2);
  };
  S.sus = () => { const t = A.currentTime; for (const X of [K, KA]) if (X) for (const k in X) X[k].g.gain.setTargetAtTime(0, t, .08); for (const g of gecis) { for (const k of g.k) birak(k, .3); } gecis = []; };

  /* YANDAN GECENLER. kay: [{ nes, tur: "f16"|"f4"|"typhoon"|"iha"|"seyir"|"fuze", p, v, guc }]; en yakin 3'u seslenir */
  const TUR = { jet: { m: 75, g: 1.5, boy: 15, us: .55 }, iha: { m: 16, g: .75, boy: 0 }, seyir: { m: 28, g: .9, boy: 0 }, fuze: { m: 26, g: 1, boy: 3 } }, yollar = new WeakMap(); let sonT = 0, hh = 1 / 60;
  const jetMi = (t) => t === "f16" || t === "f4" || t === "typhoon";
  /* yon: kameranin sagi (birim) verilirse gecen ucak kulaktan kulaga gecer */
  const kaynakKur = (x, etkiG) => { const J = TIP[x.tur]; if (J) return [dongu(B[J.lule[0]] || B.motor, "lowpass", 900, etkiG), dongu(B[J.emis[0]] || B.motor, "lowpass", 3000, etkiG)]; if (x.tur === "iha") return [dongu(B.iha || B.ugultu, "lowpass", 3000, etkiG)]; if (x.tur === "seyir") return [dongu(B.tyemis || B.motor, "lowpass", 2600, etkiG)]; return [dongu(B.art, "lowpass", 4000, etkiG)]; };
  S.gecenler = (kay, L, vL, c, sag) => {
    if (!S.hazir) return; const t = A.currentTime; if (t <= sonT) return; hh = kis(kar(hh, t - sonT, .3), 1 / 240, .05); sonT = t; const tL = t + hh + .006, tR = t + hh /* sikistirici sesi 6 ms geciktirir: hesap o kadar ilerisi icin yapilir */, h2 = hh + .006, L2 = [L[0] + vL[0] * h2, L[1] + vL[1] * h2, L[2] + vL[2] * h2], aday = [];
    for (const x of kay) { let Y = yollar.get(x.nes); if (!Y || (Y.T.length && t - Y.T[Y.T.length - 1] > .6)) { Y = yolKur(); yollar.set(x.nes, Y); } const G = gelen(Y, t, x.p, x.v, L2, tL, c), J = TUR[jetMi(x.tur) ? "jet" : x.tur]; Y.yaz(t, x.p, x.v); const hiz = G && Math.hypot(...G.v), onc = Y.duy; if (G) Y.duy = 1; else if (onc !== 0 && Math.hypot(...x.v) > c) Y.duy = 0;   /* 0: dalga daha gelmedi */
      if (G && onc === 0 && hiz > c * .97 && J.boy && !(t - Y.vurT < 1.2)) { Y.vurT = t; Y.vurM = G.r; Y.vurAra = ciftAra(J.boy, hiz, G.r); if (G.r < 9000) vurus(G.r, Y.vurAra, J.boy > 5 ? 1 : .35, G); }
      if (!G) continue; const g = J.g * Math.min(1.25, J.m / Math.max(8, G.r)) * (x.guc === undefined ? 1 : x.guc); if (g > .012) aday.push({ x, G, J, g, Y }); }
    aday.sort((a, b) => (b.g * (gecis.some((q) => q.nes === b.x.nes) ? 1.4 : 1)) - (a.g * (gecis.some((q) => q.nes === a.x.nes) ? 1.4 : 1))); aday.length = Math.min(3, aday.length);
    gecis = gecis.filter((q) => { if (aday.some((a) => a.x.nes === q.nes && a.x.tur === q.tur)) return true; for (const k of q.k) birak(k); return false; });
    for (const a of aday) { let q = gecis.find((z) => z.nes === a.x.nes); const yeni = !q; if (yeni) { const pan = sag && A.createStereoPanner ? A.createStereoPanner() : null; if (pan) pan.connect(etkiG); q = { nes: a.x.nes, tur: a.x.tur, pan, k: kaynakKur(a.x, pan || etkiG) }; gecis.push(q); }
      if (q.pan && sag) q.pan.pan.setTargetAtTime(kis(((a.G.p[0] - L2[0]) * sag[0] + (a.G.p[1] - L2[1]) * sag[1] + (a.G.p[2] - L2[2]) * sag[2]) / (a.G.r || 1), -1, 1) * .8, t, .02);
      const f = perde(a.G, L2, vL, c), n0 = Math.hypot(...a.G.v) || 1, on = ((L2[0] - a.G.p[0]) * a.G.v[0] + (L2[1] - a.G.p[1]) * a.G.v[1] + (L2[2] - a.G.p[2]) * a.G.v[2]) / (n0 * (a.G.r || 1)), hs = havaSuz(a.G.r), J = TIP[a.x.tur], hz = J ? [J.lule[2], J.emis[2]] : [a.x.tur === "iha" ? 1 : a.x.tur === "seyir" ? .7 : 1.1]; q.perde = f; q.r = a.G.r;
      const ses = J ? [a.g * 1.3 * kar(1.15, .5, (1 + on) / 2), a.g * dB(J.emis[3] + 2) * kar(.35, 1.3, (1 + on) / 2)] : [a.g];
      q.k.forEach((k, i) => { const p = k.s.playbackRate, w = k.g.gain; if (yeni) { p.setValueAtTime(hz[i] * f, t); w.setValueAtTime(0, t); w.linearRampToValueAtTime(ses[i], t + .03); q.don = t + .03; } else { p.linearRampToValueAtTime(hz[i] * f, tR); if (tR > q.don) w.linearRampToValueAtTime(ses[i], tR); } k.q.frequency.setTargetAtTime(Math.min(hs, (J ? [J.lule[6] * 1.6, 9000][i] : a.x.tur === "iha" ? 4200 : 5200) * Math.max(.7, Math.min(3, f))), t, .02); }); }
    return gecis;
  };
  return S;
}
