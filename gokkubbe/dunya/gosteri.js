/* GOSTERI UCUSU (DOM'suz, sinanabilir): pistin ustunde on iki hareket. Hareketi FIZIKTEN tanir: hangi tusa basildigina bakmaz; elle de "Akrobasi" dugmesiyle de yapilir.
   Puan (hareket basina 10): 4 temizlik (yukseklik ve yon ne kadar tuttu) + 3 yer (gosteri alaninin ortasina yakinlik) + 3 el (gercek ucusta kendin ucurduysan). Puanlar, sinirlar ve sira oyun karari.
   Kullanim: g = GOSTERI.yeni(kolay); her adimda GOSTERI.adim(g, u, dt, yardim) -> g.yaz, g.alt, g.oran, g.hedef, g.hedefYazi, g.olay, g.bitti */
(function (kok) {
  "use strict";
  var F = kok.UCUS, D = 180 / Math.PI, kis = function (x, a, b) { return x < a ? a : x > b ? b : x; }, sar = function (x) { return Math.atan2(Math.sin(x), Math.cos(x)); };
  /* orta: Ataturk pistinin ortasi (pist.js PIST.m), yon: pist yonu */
  var A = { orta: [-18294.5, 11605], yer: 25.5, yon: 57.488, alan: 7000, sure: 80, bas: { poz: [-22088, 720, 14024], hiz: 225, yon: 57.488, gaz: 0.75 } };
  /* sira: ad = ekrandaki isim, har = Akrobasi dugmesindeki hareket(ler), el = elle nasil yapilir */
  var LISTE = [
    { k: "tono", ad: "360 yuvarlan", har: ["tonoSag", "tonoSol"], el: "yana yatır, tam tur dön, düzelt" },
    { k: "halka", ad: "Halka", har: ["halka"], el: "burnu çek, tam daire çiz" },
    { k: "ters", ad: "Ters uçuş", har: ["ters"], el: "ters dön, 4 saniye ters git, düzelt" },
    { k: "tam", ad: "Tam dönüş", har: ["tam"], el: "sert yat ve çek, 360 derece dön" },
    { k: "dort", ad: "Dört duruş", har: ["dort"], el: "her çeyrek turda bir an dur" },
    { k: "bicak", ad: "Bıçak sırtı", har: ["bicak"], el: "kanat dik, 3 saniye düz git" },
    { k: "sekiz", ad: "Sekiz çizme", har: ["sekiz"], el: "halka, dalışta yarım tur, bir daha" },
    { k: "hizli", ad: "Hızlı alçak geçiş", har: ["hizli"], ozel: true, el: "150 metrenin altına in, tam gaz 4 saniye geç" },
    { k: "yavas", ad: "Yavaş geçiş", har: ["yavas"], ozel: true, el: "gazı kıs, burnu kaldır, 3 saniye asılı kal" },
    { k: "cikis", ad: "Ters tırmanış", har: ["cikis"], ozel: true, el: "burnu kaldır, sırt üstü dön, 2 saniye tırman" },
    { k: "dikey", ad: "Dik tırmanış", har: ["dikey"], el: "burnu göğe dik, 800 metre çık" },
    { k: "burgu", ad: "Burgulu tırmanış", har: ["burgu"], ozel: true, el: "burnu göğe dik, çıkarken üç tur dön" }
  ];
  function yeni(kolay) { return { tur: "gosteri", kolay: !!kolay, no: 0, t: 0, ht: 0, puan: [], top: 0, sonD: null, d: null, duzT: 0, not: "", notT: 0, yaz: "", alt: "", oran: 0, hedef: null, hedefYazi: "", olay: [], bitti: false, bitT: 0 }; }
  /* duz ucus ani: hareketin baslangic olcusu */
  function duzMu(u, a, gam) { return Math.abs(a.yatis) < 18 && Math.abs(gam) < 14 / D && Math.abs(u.p || 0) < 0.5; }
  function ac(u, yol) { return { t: 0, h0: u.poz[1], H: [Math.sin(yol), -Math.cos(yol)], yol: yol, son: yol, top: 0, tet: 0, tMax: 0, tMin: 0, don: 0, yan: 0, gMax: 0, ters: 0, yanT: 0, yanDon: 0, yanB: 0, dik: 0, dikTop: 0, ust: 0, durT: [0, 0, 0], uz: 0, oto: 0, g: 1, tersTir: 0, alcak: 0, asili: 0, vEn: 0, vAz: 1e9 }; }
  /* olculen hareket hangileri olabilir */
  function tani(d) {
    var n = [];
    if (d.tersTir > 2) n.push("cikis"); if (d.alcak > 4) n.push("hizli"); if (d.asili > 3) n.push("yavas"); if (d.dik > 1 && d.dikTop > 600 && Math.abs(d.don) > 15.7) n.push("burgu");
    var don = Math.abs(d.don) * D, top = Math.abs(d.top) * D, yk = Math.abs(sar(d.son - d.yol)) * D, T = d.tet * D;
    if (don > 290 && don < 430 && d.yan < 0.5 && d.gMax < 40 && yk < 40) { n.push("tono"); if (d.durT[0] > 0.25 && d.durT[1] > 0.25 && d.durT[2] > 0.25) n.push("dort"); }
    if (d.tMax * D > 335 && d.yan < 0.55 && yk < 45) n.push("halka");
    if (d.ters > 4 && yk < 40 && d.gMax < 35) n.push("ters");
    if (d.yanB > 3 && d.gMax < 35 && yk < 40) n.push("bicak");
    if (top > 335 && d.gMax < 35) n.push("tam");
    if (d.tMax * D > 200 && d.tMin * D < -15 && Math.abs(T) < 25 && d.yan < 0.6 && yk < 45) n.push("sekiz");
    if (d.dik > 1.8 && d.dikTop > 800) n.push("dikey");
    return n;
  }
  /* 0-10 puan */
  function puanla(g, d, k) {
    var o = function (x, iyi, kotu) { return kis((kotu - Math.abs(x)) / (kotu - iyi), 0, 1); }, dh = d.h - d.h0, yk = sar(d.son - d.yol) * D, buyuk = k === "halka" || k === "sekiz" || k === "tam", tz;
    if (k === "dikey") tz = kis((d.dikTop - 600) / 900, 0, 1); else if (k === "burgu") tz = kis((Math.abs(d.don) - 14) / 5, 0, 1); else if (k === "hizli") tz = kis((d.vEn - 265) / 45, 0, 1); else if (k === "yavas") tz = kis((130 - d.vAz) / 25, 0, 1); else if (k === "cikis") tz = o(yk, 6, 32); else tz = (o(dh, buyuk ? 90 : 50, buyuk ? 450 : 260) + o(yk, 6, 32)) / 2;
    if (k === "tam") tz *= kis((d.g - 2) / 4, 0.4, 1);   /* genis, gevsek donus az puan */
    var el = g.kolay || d.oto < d.t * 0.3, yr = kis((4800 - d.uz / Math.max(0.1, d.t)) / 3000, 0, 1);
    return { p: Math.max(1, Math.round(4 * tz + 3 * yr + (el ? 3 : 0))), tz: tz, yr: yr, el: el, dh: dh, yk: yk };
  }
  function sonraki(g) { g.no++; g.ht = 0; g.d = null; if (g.no >= LISTE.length) g.bitT = g.t; }
  /* bir andaki ucusu hareketin olcusune ekler */
  function olc(d, u, dt, a, gam, yol, V, agl, al) {
    var vH = u.v[0] * d.H[0] + u.v[2] * d.H[1], vN = -u.v[0] * d.H[1] + u.v[2] * d.H[0], ts = Math.atan2(u.v[1], vH); d.yan = Math.max(d.yan, Math.abs(vN) / V); var hizT = dt > 0 ? sar(ts - d.tet) / dt : 0; d.tet += hizT * dt; d.tMax = Math.max(d.tMax, d.tet); d.tMin = Math.min(d.tMin, d.tet);
    if (Math.abs(gam) < 1.05) { d.top += sar(yol - d.son); d.son = yol; }
    d.don += (u.p || 0) * dt; var yt = Math.abs(a.yatis);
    if (yt > 150 && Math.abs(gam) < 0.35) { d.ters += dt; if (gam > -0.16) d.tersN = (d.tersN || 0) + dt; }
    if (yt > 135 && gam > 0.45 && gam < 1.15) d.tersTir += dt; if (agl < 150 && V > 265 && yt < 15) { d.alcak += dt; if (Math.abs(gam) < 0.09) d.alcN = (d.alcN || 0) + dt; d.vEn = Math.max(d.vEn, V); } if (al > 15 && V < 130 && Math.abs(gam) < 0.25) { d.asili += dt; d.vAz = Math.min(d.vAz, V); }
    if (yt > 65 && yt < 115 && Math.abs(gam) < 0.35 && Math.abs(u.p || 0) < 0.9) { if (!d.yanT) d.yanDon = d.top; d.yanT += dt; if (Math.abs(d.top - d.yanDon) < 0.5) d.yanB = Math.max(d.yanB, d.yanT); } else d.yanT = 0;
    if (gam > 1.2) { if (d.dikH === undefined) d.dikH = u.poz[1]; if (Math.abs(hizT) < 0.07) d.dik += dt; } d.dikTop = Math.max(d.dikTop, d.dikH !== undefined ? u.poz[1] - d.dikH : 0);   /* halkanin dik parcasi sayilmaz: orada yol acisi hizla doner */
    var ad = Math.abs(d.don) * D; for (var i = 0; i < 3; i++) if (Math.abs(ad - 90 * (i + 1)) < 22 && Math.abs(u.p || 0) < 0.8) d.durT[i] += dt;
  }
  /* yardim: "Akrobasi" dugmesiyle yapilan hareket suruyor mu */
  function adim(g, u, dt, yardim) {
    if (g.bitti) return g; var a = F.acilar(u), V = Math.hypot(u.v[0], u.v[1], u.v[2]) || 1, gam = Math.asin(kis(u.v[1] / V, -1, 1)), yol = Math.atan2(u.v[0], -u.v[2]), duz = duzMu(u, a, gam), L = LISTE[g.no], agl = u.poz[1] - A.yer, al = (u.alfa || 0) * D, surer = !!L && (L.k === "hizli" && agl < 150 && V > 265 || L.k === "yavas" && al > 13 && V < 135), uz = Math.hypot(u.poz[0] - A.orta[0], u.poz[2] - A.orta[1]), d = g.d, r;
    g.t += dt; g.notT -= dt; g.uzak = uz;
    if (L) {
      if (!yardim) g.ht += dt;   /* sure yalniz oyuncunun kendi ucusunda isler */
      if (!d) { if (duz && !yardim && !surer) g.sonD = ac(u, yol); else { g.sonD = g.sonD || ac(u, yol); d = g.d = g.sonD; g.sonD = null; g.duzT = 0; } }
      if (d) {
        d.t += dt; d.h = u.poz[1]; d.uz += uz * dt; if (yardim) d.oto += dt; d.g = Math.max(d.g, u.nz || 1); d.gMax = Math.max(d.gMax, Math.abs(gam) * D);
        olc(d, u, dt, a, gam, yol, V, agl, al);
        /* bitti mi: 0,35 sn duz ucus. Sekiz cizmenin ortasinda da kisa sure duz ucilir: orada bitmez */
        var yari = L.k === "sekiz" && d.tMax * D > 200 && d.tMin * D > -15 && Math.abs(d.tet * D - 180) < 40; if (yari) d.yariT = (d.yariT || 0) + dt;
        g.duzT = duz && !yardim && !surer && !(yari && d.yariT < 14) ? g.duzT + dt : 0;
        if (g.duzT > 0.35) {
          var n = tani(d); g.d = null; g.sonD = ac(u, yol);
          if (n.indexOf(L.k) >= 0) { r = puanla(g, d, L.k); g.puan.push({ k: L.k, ad: L.ad, p: r.p, el: r.el, tz: r.tz, yr: r.yr, dh: r.dh, yk: r.yk, t: d.t }); g.top += r.p; g.not = L.ad + ": " + r.p + " puan" + (r.p > 8 ? ", kusursuz!" : r.yr < 0.4 ? ", ortaya daha yakın yap" : r.tz < 0.5 && L.k !== "dikey" && !L.ozel ? (Math.abs(r.dh) > 200 ? ", başladığın yükseklikte bitir" : ", aynı yönde bitir") : ""); g.notT = 3; g.olay.push({ tur: "oldu", k: L.k, p: r.p }); sonraki(g); L = LISTE[g.no]; }
          else if (n.length) { for (var j = 0; j < LISTE.length; j++) if (LISTE[j].k === n[0]) { g.not = "Bu \"" + LISTE[j].ad + "\" oldu, sıradaki: " + L.ad; g.notT = 3; } }
          else if (d.tMax * D > 120 && L.k === "halka") { g.not = "Halka yarım kaldı: tepede de çekmeyi bırakma"; g.notT = 3; }
          else if (Math.abs(d.don) * D > 60 && Math.abs(d.don) * D < 290 && (L.k === "tono" || L.k === "dort") && d.t < 14 && Math.abs(d.top) < 0.6) { g.not = "Tur yarım kaldı: 360 dereceyi tamamla"; g.notT = 3; }
        }
      }
      if (L && (g.ht > A.sure && !(g.d && (g.d.gMax > 40 || Math.abs(g.d.don) > 1)) || g.ht > 2.5 * A.sure)) { g.puan.push({ k: L.k, ad: L.ad, p: 0, el: false, t: 0 }); g.not = L.ad + " olmadı, sıradakine geç"; g.notT = 3; g.olay.push({ tur: "gecti", k: L.k, p: 0 }); sonraki(g); L = LISTE[g.no]; }
    } else if (g.t - g.bitT > 3) { g.bitti = true; }
    /* yazilar */
    g.uzakta = uz > A.alan; g.hedef = L && uz > 1800 && !g.d ? [A.orta[0], Math.max(150, Math.min(u.poz[1], 900)), A.orta[1]] : null; g.hedefYazi = "Gösteri alanı " + (uz / 1000).toFixed(1).replace(".", ",") + " km";
    g.har = L ? L.har : []; g.el = L ? L.el : ""; g.ad = L ? L.ad : "";
    g.yaz = g.notT > 0 ? g.not : !L ? "Gösteri bitti" : g.uzakta && !g.d ? "Uzaklaştın: işarete dön" : g.d && (yardim || g.d.t > 1.5) ? "" : "sira";
    g.oran = Math.min(1, g.no / LISTE.length); g.alt = "Hareket " + Math.min(g.no + 1, LISTE.length) + "/" + LISTE.length + " · " + g.top + " puan";
    return g;
  }
  /* ---- SERBEST UCUS VE SAVAS: ayni taniyici, sirasiz. adim() hareket bitince bir kez {k, ad, puan} verir. Puan yalniz temizlik: 1..10 (basladigin yone ve yukseklige donme, tamlik). Ayni hareket iki kez yazilmaz ---- */
  var EK = { yarim: "Yarım halka", dalis: "Ters dalış" }, ONCE = ["burgu", "sekiz", "dikey", "halka", "cikis", "ters", "dort", "tono", "hizli", "yarim", "dalis", "bicak", "tam", "yavas"], ADLAR = {}; LISTE.forEach(function (l) { ADLAR[l.k] = l.ad; }); for (var ek in EK) ADLAR[ek] = EK[ek];
  function serbestYeni() { return { d: null, son: null, duzT: 0, sabT: 0, yvT: 0, kil: "", sonK: "", sonT: -99, t: 0, cikti: { k: "", ad: "", puan: 0 } }; }
  function yarimMi(d) { var T = d.tMax * D, B = d.tMin * D, yk = Math.abs(sar(d.son - d.yol)) * D, dh = d.h - d.h0; if (yk < 140 || d.yan > 0.6) return ""; return T > 140 && T < 250 && dh > 250 ? "yarim" : B < -140 && B > -250 && dh < -250 ? "dalis" : ""; }
  /* yer: ucagin altindaki zemin (m) */
  function serbestAdim(s, u, dt, yer) {
    if (!(dt > 0)) return null; s.t += dt; var a = F.acilar(u), V = Math.hypot(u.v[0], u.v[1], u.v[2]) || 1, gam = Math.asin(kis(u.v[1] / V, -1, 1)), yol = Math.atan2(u.v[0], -u.v[2]), agl = u.poz[1] - (yer || 0), al = (u.alfa || 0) * D, duz = duzMu(u, a, gam), d = s.d, i, n, k = "", yt = Math.abs(a.yatis), yvs = al > 13 && V < 135, surer = agl < 150 && V > 265 && yt < 15 || yvs && s.yvT < 4 && !(d && d.asili > 12) || !!d && d.asili > 0.3 && d.asili <= 3 && V < 138 && al > 7;   /* yavas geciste hucum acisi salinir: gecis yarida bolunmez */
    if (s.kil && (s.kil === "yavas" ? V > 140 : agl > 220 || V < 240)) s.kil = "";   /* ayni gecis iki kez yazilmaz: once o ucustan cikilir */
    s.yvT = yvs && al <= 15 ? s.yvT + dt : yvs ? 0 : Math.max(0, s.yvT - dt);   /* cok yuksekte yavas ve agir ucus: kayit sonsuza dek acik kalmaz */
    if (!d) { if (duz && !surer) { s.son = ac(u, yol); return null; } d = s.d = s.son || ac(u, yol); s.son = null; s.duzT = 0; }
    d.t += dt; d.h = u.poz[1]; d.g = Math.max(d.g, u.nz || 1); d.gMax = Math.max(d.gMax, Math.abs(gam) * D); olc(d, u, dt, a, gam, yol, V, agl, al); if (s.kil === "yavas") d.asili = 0; else if (s.kil === "hizli") d.alcak = 0;
    var yari = d.tMax * D > 200 && d.tMin * D > -15 && Math.abs(d.tet * D - 180) < 40; if (yari) d.yariT = (d.yariT || 0) + dt; var sakin = Math.abs((u.nz || 1) - 1) < 0.95, yum = Math.abs(a.yatis) < 35 && Math.abs(gam) < 14 / D && Math.abs(u.p || 0) < 0.15; /* elle ucan oyuncu hareketi 20-30 derece yatik bitirebilir: yarim hizla sayilir; hala cekiyorsa hareket surer */ s.duzT = (duz || yum) && sakin && !surer && !(yari && d.yariT < 1.6) ? s.duzT + (duz ? dt : dt * 0.5) : 0;
    /* sabit tirmanis ya da dalis da hareketin sonudur: yoksa kayit acik kalir, sonraki hareket onun icinde kaybolurdu */ s.sabT = yt < 35 && Math.abs(gam) < 0.61 && Math.abs(u.p || 0) < 0.15 && Math.abs((u.nz || 1) - Math.cos(gam)) < 0.3 && !surer && !(yari && d.yariT < 1.6) ? s.sabT + dt : 0;
    if (s.duzT <= 0.35 && s.sabT <= 0.9) { if (d.t > 100 && Math.abs(gam) < 0.5 && yt < 60 && Math.abs(u.p || 0) < 0.3 && !surer || d.t > 160) { s.d = null; s.son = ac(u, yol); s.sabT = 0; } return null; }
    n = tani(d).filter(function (x) { return x === "ters" ? d.tersN > 4 : x === "hizli" ? d.alcN > 3 : true; }); s.sabT = 0;   /* ters cevirip dalisa gecmek "ters ucus", alcaktan bir an gecmek "alcak gecis" degildir */ var ya = yarimMi(d); if (ya) n.push(ya); s.d = null; s.son = ac(u, yol); for (i = 0; i < ONCE.length && !k; i++) if (n.indexOf(ONCE[i]) >= 0) k = ONCE[i]; if (!k) return null;
    if (k === s.sonK && s.t - s.sonT < 1.2) return null; s.sonK = k; s.sonT = s.t; if (k === "yavas" || k === "hizli") s.kil = k;
    var p, r, c = s.cikti; if (EK[k]) p = kis((40 - Math.abs(Math.abs(sar(d.son - d.yol)) * D - 180)) / 34, 0, 1) * 0.6 + kis((0.5 - d.yan) / 0.4, 0, 1) * 0.4; else { r = puanla({ kolay: true }, d, k); p = r.tz; } c.k = k; c.ad = ADLAR[k]; c.puan = Math.max(1, Math.round(10 * p)); return c;
  }
  kok.GOSTERI = { serbest: { yeni: serbestYeni, adim: serbestAdim, ad: ADLAR },  A: A, LISTE: LISTE, yeni: yeni, adim: adim, tani: tani };
})(typeof window !== "undefined" ? window : this);
