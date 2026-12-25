/* DENIZ ATISI (DOM'suz, sinanabilir): Marmara'da bos dort hedef mavnasina egitim bombasi. Sehir yok, insan yok.
   GERCEK: BDU-50 egitim bombasi: Mk-82 bicimi, beton dolu, patlamaz; 500 lb (227 kg), cap 273 mm. Kolay kipteki birakma F-16'nin gercek usulu: tetige basinca bilgisayar hesaplanan anda birakir (CCRP);
   gercek kipte halka bombanin dusecegi yeri gosterir, basinca hemen birakilir (CCIP). TAHMIN: surukleme katsayisi 0,13. OYUN KARARI: mavna boyu 60 x 18 m, bomba sayisi, "yakin" siniri, hedeflerin yeri.
   Kullanim: g = ATIS.yeni(kolay); her karede ATIS.adim(g, u, tetik, dt) -> g.yaz, g.alt, g.oran, g.hedef, g.hedefYazi, g.nokta (bombanin dusecegi yer), g.olay, g.bitti */
(function (kok) {
  "use strict";
  var A = { hedef: [[-14000, 20500], [-18500, 25000], [-14000, 29500], [-9500, 25000]], yon: [45, 45, 135, 45], boy: 30, en: 9, bomba: 8, yakin: 40, kaps: 60, yuk: 600, enAz: 250, kut: 227, cap: 0.273, cd: 0.13, bas: { poz: [-7200, 700, 13700], hiz: 200, yon: 225, gaz: 0.6 } };
  var ALAN = Math.PI * A.cap * A.cap / 4, kis = function (x, a, b) { return x < a ? a : x > b ? b : x; };
  function ivme(v, y) { var V = Math.hypot(v[0], v[1], v[2]), k = 0.5 * 1.225 * Math.exp(-Math.max(0, y) / 9000) * A.cd * ALAN / A.kut * V; return [-k * v[0], -9.81 - k * v[1], -k * v[2]]; }
  function yurut(b, dt) { var a = ivme(b.v, b.p[1]); for (var i = 0; i < 3; i++) { b.p[i] += b.v[i] * dt + 0.5 * a[i] * dt * dt; b.v[i] += a[i] * dt; } b.t += dt; }
  /* simdi birakilsa nereye duser: [x, z, sure] */
  function dusus(p, v) { var b = { p: p.slice(), v: v.slice(), t: 0 }, o = 0, q; for (var i = 0; i < 900 && b.p[1] > 0; i++) { q = b.p.slice(); o = b.t; yurut(b, 0.08); } if (b.p[1] > 0) return null; var k = q ? q[1] / (q[1] - b.p[1]) : 0; return [q[0] + (b.p[0] - q[0]) * k, q[2] + (b.p[2] - q[2]) * k, o + 0.08 * k]; }
  /* mavnanin kenarina uzaklik: 0 = isabet */
  function sapma(T, x, z) { var h = T.yon / 57.29578, dx = x - T.x, dz = z - T.z, b = dx * Math.sin(h) - dz * Math.cos(h), e = dx * Math.cos(h) + dz * Math.sin(h); return Math.hypot(Math.max(0, Math.abs(b) - A.boy), Math.max(0, Math.abs(e) - A.en)); }
  function yeni(kolay) { return { tur: "atis", t: 0, kolay: !!kolay, H: A.hedef.map(function (h, i) { return { x: h[0], z: h[1], yon: A.yon[i], sonuc: null, m: null, yolda: 0 }; }), no: 0, bomba: A.bomba, dusen: [], kur: false, once: false, uzak: false, not: "", notT: 0, atilan: 0, top: 0, enIyi: null, yaz: "", alt: "", oran: 0, hedef: null, hedefYazi: "", nokta: null, kalan: null, yana: 0, olay: [], bitti: false }; }
  var sayi = function (g) { return g.H.filter(function (h) { return h.sonuc; }).length; }, ms = function (m) { return Math.round(m) + " metre"; }, km = function (m) { return m >= 1000 ? (m / 1000).toFixed(1).replace(".", ",") + " km" : Math.round(m / 10) * 10 + " m"; };
  function sonraki(g) { for (var i = 1; i <= g.H.length; i++) { var k = (g.no + i) % g.H.length; if (!g.H[k].sonuc && !g.H[k].yolda) { g.no = k; g.uzak = false; return; } } }
  function de(g, y, s) { g.not = y; g.notT = s || 2.6; }
  function birak(g, u) { g.bomba--; g.atilan++; g.kur = false; var T = g.H[g.no], b = { p: u.poz.slice(), v: u.v.slice(), t: 0, sira: g.atilan, no: g.no }; b.p[1] -= 1.2; T.yolda++; g.dusen.push(b); g.olay.push({ tur: "birak", b: b }); g.son = b; de(g, "Bomba bırakıldı", 1.6); sonraki(g); }
  function adim(g, u, tetik, dt) {
    if (g.bitti) return g; g.t += dt; g.notT -= dt; var bas = tetik && !g.once; g.once = !!tetik;
    for (var i = g.dusen.length - 1; i >= 0; i--) { var b = g.dusen[i], e = b.p.slice(); yurut(b, dt); if (b.p[1] > 0) continue; var k = e[1] / (e[1] - b.p[1]), x = e[0] + (b.p[0] - e[0]) * k, z = e[2] + (b.p[2] - e[2]) * k, en = null, m = 1e9; for (var j = 0; j < g.H.length; j++) { var s = sapma(g.H[j], x, z); if (s < m) { m = s; en = g.H[j]; } }
      g.H[b.no].yolda--; g.dusen.splice(i, 1); var tam = m < 0.5, iyi = m <= A.yakin, ilk = iyi && !en.sonuc; if (iyi && (en.m === null || m < en.m)) { en.m = m; en.sonuc = tam ? "tam" : "yakin"; } if (g.enIyi === null || m < g.enIyi) g.enIyi = m;
      de(g, tam ? "Tam isabet!" : iyi ? "Çok yakın: " + ms(m) : "Iskaladın: " + (m < 1000 ? ms(m) : km(m)), 3); g.olay.push({ tur: "vurus", p: [x, 0, z], m: m, tam: tam, hedef: en, ilk: ilk }); }
    var kac = sayi(g), T = g.H[g.no]; if ((T.sonuc || T.yolda) && !g.dusen.length) { sonraki(g); T = g.H[g.no]; }
    if (!g.dusen.length && (kac === g.H.length || g.bomba <= 0)) { g.bekle = (g.bekle || 0) + dt; if (g.bekle > 2.4) g.bitti = true; } else g.bekle = 0;
    var dx = T.x - u.poz[0], dz = T.z - u.poz[2], uz = Math.hypot(dx, dz), Vh = Math.max(1, Math.hypot(u.v[0], u.v[2])), a = (dx * u.v[0] + dz * u.v[2]) / Vh, c = (dx * u.v[2] - dz * u.v[0]) / Vh, D = dusus([u.poz[0], u.poz[1] - 1.2, u.poz[2]], u.v), R = D ? Math.hypot(D[0] - u.poz[0], D[1] - u.poz[2]) : 1e9, bos = !!(T.sonuc || T.yolda);
    g.nokta = D; g.yana = c; g.kalan = a > 0 ? (a - R) / Vh : null; var hiza = Math.abs(c) < A.kaps;
    /* hedefi gectin ya da cok yakinda ters duruyorsun: once acil, sonra don (yoksa hedefin cevresinde daire cizilir) */
    if (!bos && !g.uzak && (a < -200 || (uz < 3200 && (a < uz * 0.8 || (g.kalan !== null && g.kalan < -0.6))))) { g.uzak = true; g.kur = false; } if (g.uzak && uz > 5200) g.uzak = false;
    if (bas && g.bomba > 0 && !bos) { if (!g.kolay) { if (u.poz[1] < A.enAz) de(g, "Çok alçaksın: " + A.enAz + " metrenin üstüne çık"); else birak(g, u); } else if (g.uzak) de(g, "Önce uzaklaş, sonra dön"); else g.kur = true; }
    if (g.kur && g.kalan !== null && g.kalan <= dt * 0.5) { if (!hiza) { g.kur = false; g.uzak = true; de(g, "Yana kaydın: uzaklaş, yeniden gel"); } else if (u.poz[1] < A.enAz) { g.kur = false; g.uzak = true; de(g, "Çok alçaktın: " + A.enAz + " metrenin üstünden bırak"); } else birak(g, u); }
    T = g.H[g.no]; dx = T.x - u.poz[0]; dz = T.z - u.poz[2]; uz = Math.hypot(dx, dz);
    /* isaret: kolayda hedefin 600 m ustu (ucagi suya cekmesin); uzaklasirken duz ileri */
    var yy = g.kolay ? A.yuk : 3; g.hedef = g.uzak ? [u.poz[0] + u.v[0] / Vh * 5000, A.yuk, u.poz[2] + u.v[2] / Vh * 5000] : [T.x, yy, T.z]; g.hedefYazi = g.uzak ? "Uzaklaş" : "Hedef " + km(uz);
    g.oran = kac / g.H.length; g.alt = "Vurulan " + kac + "/" + g.H.length + " · bomba " + g.bomba;
    var kn = g.kalan; g.yaz = g.notT > 0 ? g.not : g.dusen.length && g.dusen[0].t > 1 && (kn === null || kn > 12 || g.uzak) ? "Bomba düşüyor" : g.uzak ? "Uzaklaş: işareti izle" : kn === null || kn > 25 || Math.abs(c) > uz * 0.25 ? "Hedefe dön: işareti izle" : g.kolay ? (g.kur ? (hiza ? "Hazır · düz uç · " + Math.max(1, Math.ceil(kn)) : "Hazır · işareti ortala") : "bas") : hiza && kn < 1.2 ? "bas" : "Halkayı mavnaya getir";
    return g; }
  kok.ATIS = { A: A, yeni: yeni, adim: adim, dusus: dusus, sapma: sapma, sayi: sayi, km: km };
})(typeof window !== "undefined" ? window : this);
