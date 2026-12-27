/* AKROBASI (DOM'suz, sinanabilir): tek komutla yapilan hareketler. Ucagi FIZIK ucurur: burasi yalniz kol, gaz ve hava freni verir, aciyi yazmaz.
   Yapilis sirasi CNATRA egitim kitaplarindan (ARASTIRMA-KACIS-AKROBASI-23ARA.md); hiz, g ve sureler oyun karari, F-16 icin yayimlanmis hareket tablosu bulunamadi. Kobra, J donusu ve burun cevirme uretim F-16'sinda YOK (25 derece siniri): yalniz itkisi yonlendirilen deney F-16'si (MATV) secilince (HAREKET.matv). */
(function (kok) {
  "use strict";
  var F = kok.UCUS, G = F.G, R = Math.PI / 180, kis = function (x, a, b) { return x < a ? a : x > b ? b : x; }, nok = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }, sar = function (x) { return Math.atan2(Math.sin(x), Math.cos(x)); };
  /* yer: R basiliyken yon tusu; enHiz: m/s; boy: yerden en az metre (V'ye gore) */
  var LISTE = {
    tonoSag: { ad: "360 yuvarlan (sağ)", tus: "D", yon: 1, enHiz: 120, boy: function () { return 200; } },
    tonoSol: { ad: "360 yuvarlan (sol)", tus: "A", yon: -1, enHiz: 120, boy: function () { return 200; } },
    halka: { ad: "Halka", tus: "W", enHiz: 175, boy: function () { return 500; } },
    yukari: { ad: "Yukarı U dönüşü", tus: "E", enHiz: 165, boy: function () { return 200; } },
    dalis: { ad: "Ters dalış", tus: "S", enHiz: 100, boy: function (V) { return 1400 + Math.max(0, V - 220) * 11.5; } },   /* olculen kayip (olcum/dalis_kayip.cjs, dolu depo): 100-200 m/sn 1.085-1.171 m, 260: 1.613, 300: 2.086, 340: 2.497; ustune ~240 m pay. Eski kural 100 m/sn'de 882 m istiyordu (yere carpardi), 300'de bosuna 5.138 m */
    donSag: { ad: "Sert U dönüşü (sağ)", tus: "C", yon: 1, enHiz: 130, boy: function () { return 200; } },
    donSol: { ad: "Sert U dönüşü (sol)", tus: "Z", yon: -1, enHiz: 130, boy: function () { return 200; } },
    fren: { ad: "Ani fren", tus: "Q", yon: 1, enHiz: 170, boy: function (V) { return 600; } },
    /* sayfa 2: gosteri hareketleri (dort durus, ters ve dik gecis, sekiz: gosteri ucuslarinin bilinen hareketleri; hiz, g ve sureler oyun karari) */
    dikey: { ad: "Dik tırmanış", tus: "W", sayfa: 2, enHiz: 200, boy: function () { return 300; } },
    ficiSag: { ad: "Fıçı (sağ)", tus: "D", sayfa: 2, yon: 1, enHiz: 140, boy: function () { return 250; } },
    ficiSol: { ad: "Fıçı (sol)", tus: "A", sayfa: 2, yon: -1, enHiz: 140, boy: function () { return 250; } },
    ters: { ad: "Ters uçuş", tus: "S", sayfa: 2, yon: 1, enHiz: 140, boy: function () { return 250; } },
    bicak: { ad: "Bıçak sırtı", tus: "Q", sayfa: 2, yon: 1, enHiz: 180, boy: function () { return 250; } },
    dort: { ad: "Dört duruş", tus: "C", sayfa: 2, yon: 1, enHiz: 150, boy: function () { return 250; } },
    sekiz: { ad: "Sekiz çizme", tus: "E", sayfa: 2, enHiz: 190, boy: function () { return 500; } },
    tam: { ad: "Tam dönüş", tus: "Z", sayfa: 2, yon: -1, enHiz: 150, boy: function () { return 200; } },
    /* gosteri ucusunun yavas gecisi: burun yukarida, art yakicinin itkisiyle havada durur gibi. F-16 yapabilir; hucum acisi siniri ucus bilgisayarinin (ucus.js) */
    yavas: { ad: "Yavaş geçiş", tus: "X", sayfa: 2, enHiz: 75, boy: function () { return 200; } },
    burgu: { ad: "Burgulu tırmanış", tus: "F", sayfa: 2, enHiz: 215, boy: function () { return 300; } },
    /* ters tirmanis: 58 derece tirmanirken (kaynak ~60) sirt ustu durur, tepede ters cekip duzelir. hizli: 100 m'ye iner, tam gaz gecer, yukselir */
    cikis: { ad: "Ters tırmanış", tus: "V", sayfa: 2, yon: 1, enHiz: 170, boy: function () { return 200; } },
    hizli: { ad: "Hızlı alçak geçiş", tus: "G", sayfa: 2, enHiz: 150, boy: function () { return 150; } },
    /* savunma sarmali: gaz kesik, hava freni acik, dar ve dik donerek inis. yoyo: dusmana fazla hizli yaklasirken yukari cikip arkasina inis */
    sarmal: { ad: "Kaçış sarmalı", tus: "F", yon: 1, enHiz: 120, boy: function () { return 1500; } },
    yoyo: { ad: "Üstten arkasına", tus: "V", hedef: true, enHiz: 170, boy: function () { return 250; } },
    /* sayfa 3 (26.12.2026, ARASTIRMA-MANEVRA-26ARA.md): it dalasi ve deney ucagi. Hiz, g ve sureler oyun karari */
    kestirme: { ad: "Alttan kestirme", tus: "S", sayfa: 3, hedef: true, enHiz: 140, boy: function (V) { return 700 + Math.max(0, V - 200) * 3; } },
    sarkan: { ad: "Arkasına sarkan fıçı", tus: "D", sayfa: 3, hedef: true, enHiz: 170, boy: function () { return 400; } },
    makas: { ad: "Makas", tus: "A", sayfa: 3, enHiz: 130, boy: function () { return 400; } },
    capraz: { ad: "Çapraz U dönüşü", tus: "E", sayfa: 3, yon: 1, enHiz: 165, boy: function () { return 250; } },
    zikzak: { ad: "Zikzak kaçış", tus: "Z", sayfa: 3, enHiz: 140, boy: function () { return 350; } },
    kuba: { ad: "Yarım Küba", tus: "W", sayfa: 3, enHiz: 180, boy: function () { return 500; } },
    sandel: { ad: "Tırmanan dönüş", tus: "C", sayfa: 3, yon: 1, enHiz: 140, boy: function () { return 200; } },
    burun: { ad: "Burnu rakibe çevir", tus: "Q", sayfa: 3, vek: true, hedef: true, enHiz: 90, boy: function () { return 600; } },
    kobra: { ad: "Kobra", tus: "X", sayfa: 3, vek: true, enHiz: 95, enCok: 185, boy: function () { return 500; } },
    jdon: { ad: "J dönüşü", tus: "F", sayfa: 3, vek: true, yon: 1, enHiz: 100, enCok: 190, boy: function () { return 1100; } }
  };
  /* dusman onde (70 derece icinde) ve 2,5 km'den yakin mi */
  function onde(u, r) { if (!r) return false; var x = [r.poz[0] - u.poz[0], r.poz[1] - u.poz[1], r.poz[2] - u.poz[2]], l = Math.hypot(x[0], x[1], x[2]); return l > 60 && l < 2500 && nok(x, F.dondur(u.q, [0, 0, -1])) > 0.34 * l; }
  /* yapilabilir mi: "" ya da neden */
  function neden(ad, u, boy) { var L = LISTE[ad], V = F.hizH(u);   /* havaya gore hiz: ruzgara karsi ve ruzgarla ayni kural */ if (u.yerde || (u.takimOran || 0) > 0.05) return "Önce tekerlekleri topla"; if (V * Math.min(1, Math.sqrt(F.hava(u.poz[1]).ro / 1.112)) < L.enHiz) return "Hızın az";   /* 1.000 m ustunde hava seyreldikce daha cok hiz ister */ if (L.vek && !kok.HAREKET.matv) return "Yalnız deney F-16'sı yapar"; if (L.enCok && V > L.enCok) return "Önce yavaşla"; if (boy < L.boy(V)) return "Çok alçaksın"; if (L.hedef && !onde(u, kok.HAREKET.hedef)) return "Düşman önünde değil"; return ""; }
  function basla(ad, u) {
    var i = F.dondur(u.q, [0, 0, -1]), n = Math.hypot(i[0], i[2]) || 1, H = [i[0] / n, 0, i[2] / n], V = Math.hypot(u.v[0], u.v[1], u.v[2]);
    return { ad: ad, yon: LISTE[ad].yon || 1, t: 0, e: 0, eT: 0, H: H, N: [-H[2], 0, H[0]], h0: u.poz[1], V0: V, don: 0, tet: Math.asin(kis(u.v[1] / V, -1, 1)), yol: Math.atan2(u.v[0], -u.v[2]), top: 0, hedef: LISTE[ad].hedef ? kok.HAREKET.hedef : null };
  }
  /* istenen g -> kol */
  function yukle(u, n) { var y = F.dondur(u.q, [0, 1, 0])[1], U = F.UCAK; n = kis(n, U.gAsgari, U.gAzami); return kis(n >= y ? (n - y) / (U.gAzami - y) : (n - y) / (y - U.gAsgari), -1, 1); }
  /* kanatlari N dogrultusunda tut (dikey dairede yana kaymasin) */
  function hizala(u, N) { var s = F.dondur(u.q, [1, 0, 0]), y = F.dondur(u.q, [0, 1, 0]); return kis(-Math.atan2(nok(y, N), nok(s, N)) * 2.8 / F.pSinir(u), -1, 1); }
  function evre(h) { h.e++; h.eT = 0; }
  /* istenen gidis yonu vd (birim) ve onun degisme hizi wd -> gereken kaldirma ivmesi (yercekimi dahil), gidis yonune dik */
  function ivme(u, vd, wd, k) { var V = Math.hypot(u.v[0], u.v[1], u.v[2]), e = [u.v[0] / V, u.v[1] / V, u.v[2] / V], L = [0, 1, 2].map(function (i) { return V * ((wd ? wd[i] : 0) + k * (vd[i] - e[i])) + (i === 1 ? G : 0); }), b = nok(L, e); return [L[0] - b * e[0], L[1] - b * e[1], L[2] - b * e[2]]; }
  /* YOL IZLE: kaldirma vektorunu gereken yone cevirir (fici) */
  function izle(u, o, L, en, ps) { var y = F.dondur(u.q, [0, 1, 0]), s = F.dondur(u.q, [1, 0, 0]), a = Math.atan2(nok(L, s), nok(L, y)); o.roll = kis(a * 3.2 / ps, -1, 1); o.pitch = yukle(u, kis(nok(L, y) / G, -1, en)); }
  /* CIZGIDE KAL: yatis ne olursa olsun ayni cizgide gider; dikeyi g ile, yani dumenle (ucak yan kayinca govde yan kuvvet uretir) */
  function cizgi(u, o, vd, en) { var L = ivme(u, vd, null, 0.9), y = F.dondur(u.q, [0, 1, 0]), s = F.dondur(u.q, [1, 0, 0]); o.pitch = yukle(u, kis(nok(L, y) / G, -1.6, en)); o.yaw = kis(1.7 * nok(L, s) / G, -1, 1); }
  /* EGIK DUZLEMDE YAY: gidis yonu, giris yonu H ile C (H'ye dik birim) duzleminde ps kadar doner; w: acisal hiz */
  function yay(h, C, w, dt, son) { h.psi = Math.min(son, (h.psi || 0) + w * dt * kis(h.t / 0.8, 0.15, 1)); var c = Math.cos(h.psi), s = Math.sin(h.psi), dur = h.psi >= son; return [[0, 1, 2].map(function (i) { return h.H[i] * c + C[i] * s; }), [0, 1, 2].map(function (i) { return dur ? 0 : w * (C[i] * c - h.H[i] * s); })]; }
  /* hedefin sn saniye onundeki (eksi: gerisindeki) noktaya yon ve uzaklik */
  function hedefe(u, T, sn) { var X = [0, 1, 2].map(function (i) { return T.poz[i] + (T.v ? T.v[i] : 0) * sn - u.poz[i]; }), l = Math.hypot(X[0], X[1], X[2]) || 1; return [X[0] / l, X[1] / l, X[2] / l, l]; }
  /* DUZEL: kanatlar yatay, yol yatay; bittiyse true */
  function duzel(h, u, o, a, gam, V, en, cr) { o.roll = cr(-a.yatis * R * 3.5); o.pitch = yukle(u, Math.abs(a.yatis) < 55 ? kis(Math.cos(gam) + (0.01 - gam) * V * 1.1 / G, 0.2, Math.min(5, en)) : 1); return Math.abs(a.yatis) < 5 && Math.abs(gam) < 5 * R || h.eT > 9; }
  /* DIKLE: yatis 60 derecenin altina gelmeden kumanda oyuncuya verilmez (ters biten hareket sasirtir) */
  function dikle(h, u, o, a, cr, dt) { h.dT = (h.dT || 0) + dt; o.roll = cr(-a.yatis * R * 4); o.pitch = yukle(u, 1); return Math.abs(a.yatis) < 60 || h.dT > 3; }
  function yonAl(H, g) { var c = Math.cos(g); return [H[0] * c, Math.sin(g), H[2] * c]; }
  /* her adimda: o.pitch, o.roll, o.gaz, o.fren yazilir; bittiyse true */
  function adim(h, u, o, dt) {
    var V = Math.hypot(u.v[0], u.v[1], u.v[2]), en = F.nSinir(u) * 0.95, ps = F.pSinir(u), gam = Math.asin(kis(u.v[1] / V, -1, 1)), a = F.acilar(u), n, kal, ts, cr = function (g) { return kis(g / ps, -1, 1); };
    h.t += dt; h.eT += dt; h.don += (u.p || 0) * dt * h.yon; o.yaw = 0; o.pitch = 0; o.roll = 0; o.fren = false;
    /* yol acisi H-yukari duzleminde: 0 duz, 90 dik yukari, 180 ters yon */
    ts = Math.atan2(u.v[1], nok(u.v, h.H)); h.tet += sar(ts - h.tet);
    var yk = Math.atan2(u.v[0], -u.v[2]); h.top += sar(yk - h.yol); h.yol = yk;
    if (h.ad === "tonoSag" || h.ad === "tonoSol") {
      if (h.e === 0) { o.pitch = yukle(u, Math.min(2.6, en)); o.roll = hizala(u, h.N); if (gam > 6 * R || h.eT > 1.2) { evre(h); h.don = 0; } }
      else { kal = 2 * Math.PI - h.don; if (kal < 1.3) kal = -h.yon * a.yatis * R; o.roll = h.yon * cr(kis(5 * kal - 0.62 * h.yon * (u.p || 0), -9, 9)); if (h.don > 1.6 * Math.PI && Math.abs(a.yatis) < 5 && Math.abs(u.p || 0) < 0.4 || h.eT > 6) return true; }   /* fren payli: eskiden 0 dereceden saniyede 300 dereceyle gecip bitiyordu, kanat 30 derece obur yana savruluyordu */
    } else if (h.ad === "yukari") {   /* YUKARI U: ucagin g sinirinda, tam gazla cekis; ters yonde sirt ustu duzlesirken yuvarlanma. Eski hali 5,5-7,3 g'ye 1,4 saniyede cikiyor, gazi 0,35'e kisiyor ve sonunda bir saniye duzeltiyordu: en kisa sureden %29-40 uzundu */
      o.gaz = 1; if (h.e === 0) { o.roll = hizala(u, h.N); o.pitch = yukle(u, Math.min(1 + 18 * h.t, F.nSinir(u))); /* burun hucum acisi kadar ondedir: gidis yonu 180'e varmadan yuvarlanma baslar, son dereceler yuvarlanirken kapanir */ if (h.tet > 162 * R) { evre(h); h.don = 0; h.yon = 1; } if (h.tet < -40 * R || h.t > 45) return true; }
      else { kal = Math.PI - h.don; if (kal < 1.2) h.duz = true; o.roll = cr(kis(5 * (h.duz ? -a.yatis * R : kal) - 0.6 * (u.p || 0), -9, 9)); o.pitch = yukle(u, h.duz ? kis(Math.cos(gam) - V * gam * 0.8 / G, 0.1, 1.5) : 0.3); if (h.duz && Math.abs(a.yatis) < 5 && Math.abs(u.p || 0) < 0.5 || h.eT > 7) return true; }
    } else if (h.ad === "halka") {
      o.gaz = V > 235 ? 0.35 : h.tet < Math.PI ? 1 : 0.7; o.roll = hizala(u, h.N);   /* cok hizliyken gaz kisilir, daha sert cekilir: daire kucuk kalsin (320 m/sn'de 3,4 km yukseliyordu) */
      if (h.e === 0) {
        if (h.tet < Math.PI) { h.gN = h.gN || kis(5.5 + (h.V0 - 200) * 0.03, 5.5, 7.3); n = Math.min(h.t < 1.4 ? 1 + (h.gN - 1) * h.t / 1.4 : h.gN, en); }   /* 1,2 sn'de 5,5 g: ani yuklenme gorusu karartir */
        else { var Rg = Math.max(60, (u.poz[1] - h.h0) / Math.max(0.05, 1 - Math.cos(h.tet))); n = kis(V * V / (G * Rg) + Math.cos(h.tet), 1.2, Math.min(7.5, en)); }   /* inis yarisi: basladigi yukseklikte bitecek kadar cek */
        o.pitch = yukle(u, n); if (h.ad === "yukari" && h.tet > 170 * R) { evre(h); h.don = 0; h.yon = 1; } if (h.tet > 354 * R) return true; if (h.tet < -40 * R || h.t > 45) return true;
      } else { kal = Math.PI - h.don; o.pitch = yukle(u, 0.4); o.roll = cr(kis(kal * 3.5, 0.2, 9)); o.gaz = 1; if (kal < 12 * R) h.duz = true; if (h.duz) o.roll = cr(-a.yatis * R * 3.5); if (h.duz && Math.abs(a.yatis) < 4 && Math.abs(u.p || 0) < 0.12 || h.eT > 7) return true; }
    } else if (h.ad === "dalis") {
      o.gaz = 0.25; o.fren = V > 200;
      if (h.e === 0) { kal = Math.PI - h.don; o.pitch = yukle(u, 0.3); o.roll = cr(kis(kal * 3.5, 0.2, 9)); if (kal < 6 * R || h.eT > 4) evre(h); }
      else if (h.e === 1) { o.roll = hizala(u, [-h.N[0], 0, -h.N[2]]); o.pitch = yukle(u, F.nSinir(u)); if (nok(u.v, h.H) < 0 && a.yunus > -12 || h.t > 30) evre(h); }
      /* bitis: burun ters yondeki ufukta tutulur, hucum acisi erirken gidis yonu ona yetisir. Eskiden burun ufkun 13-18 derece ustunde kaliyordu */ else { var rb = kok.NISAN.sur(h, u, kok.KUMANDA.durum(u), [-h.H[0], 0, -h.H[2]], o, { boy: 1e4 }); o.roll = rb.roll; o.pitch = rb.pitch; if (-nok(F.dondur(u.q, [0, 0, -1]), h.H) > 0.9976 && gam > -8 * R && Math.abs(a.yatis) < 5 && Math.abs(u.p || 0) < 0.4 || h.eT > 5) return true; }
    } else if (h.ad === "donSag" || h.ad === "donSol" || h.ad === "tam") {
      kal = (h.ad === "tam" ? 2 : 1) * Math.PI - h.top * h.yon; o.gaz = 1; var bn = Math.acos(1 / Math.max(1.2, Math.min(8.2, en))), hedef = h.yon * bn * kis(kal / 0.32, 0, 1), y = a.yatis * R;
      o.roll = cr(sar(hedef - y) * 3); n = (Math.cos(gam) + V * kis((0.01 - gam) * 1.3, -0.15, 0.15) / G) / Math.max(0.12, Math.cos(y)); o.pitch = yukle(u, kis(n, 0.2, en)); if (kal < 3 * R && Math.abs(a.yatis) < 12 || h.t > (h.ad === "tam" ? 50 : 30)) return true;
    } else if (h.ad === "fren") {   /* yuksek g'li fici: gaz kes, hava freni, sonuna kadar cek, 0,7 sn sonra saniyede 75 dereceyle bir tur don. Arkandaki one gecer (olculdu: 250 m/sn ile giris, cikis 177; esit hizdaki takipci 245 m one gecer) */
      o.gaz = 0; o.fren = true; kal = 2 * Math.PI - h.don; if (h.don > 1.5 * Math.PI) kal = Math.max(0, -h.yon * a.yatis * R);   /* son ceyrek: gercek yatisa gore, kanatlar duz biter */
      if (h.e === 0) { o.pitch = yukle(u, en); o.roll = hizala(u, h.N); if (h.eT > 0.7) { evre(h); h.don = 0; } }
      else { o.pitch = yukle(u, en); o.roll = h.yon * cr(kis(kal * 3, 0.3, 75 * R)); if (kal < 6 * R || h.t > 9) return true; }
    } else if (h.ad === "ficiSag" || h.ad === "ficiSol") {   /* FICI: gidis yonu, girisin yanindaki bir noktanin cevresinde koni cizer (16 derece, 3 g merkezcil); kanat kaldirmaya uyar, ucak bir tam tur doner, g hep arti kalir */
      var c = 16 * R, S = [h.N[0] * h.yon, 0, h.N[2] * h.yon], A = [0, 1, 2].map(function (i) { return h.H[i] * Math.cos(c) + S[i] * Math.sin(c); }), S2 = [0, 1, 2].map(function (i) { return S[i] * Math.cos(c) - h.H[i] * Math.sin(c); });
      var w = kis(3 * G / (V * Math.sin(c)), 0.2, 1.1), q; h.psi = (h.psi || 0) + w * dt * kis(h.t / 0.6, 0.15, 1); q = Math.min(h.psi, 2 * Math.PI);
      var vd = [0, 1, 2].map(function (i) { return A[i] * Math.cos(c) + Math.sin(c) * (-S2[i] * Math.cos(q) + (i === 1 ? Math.sin(q) : 0)); }), wd = [0, 1, 2].map(function (i) { return h.psi > 2 * Math.PI ? 0 : Math.sin(c) * w * (S2[i] * Math.sin(q) + (i === 1 ? Math.cos(q) : 0)); });
      o.gaz = V < h.V0 ? 1 : 0.6; if (h.psi < 1.92 * Math.PI) izle(u, o, ivme(u, vd, wd, 1.2), en, ps); else { cizgi(u, o, h.H, en); o.yaw = 0; o.roll = cr(-a.yatis * R * 3.2); } if (h.psi > 2 * Math.PI && Math.abs(a.yatis) < 5 && Math.abs(gam) < 4 * R || h.t > 30) return true;
    } else if (h.ad === "ters" || h.ad === "bicak" || h.ad === "dort") {   /* CIZGIDE YUVARLANMA: burun hafif yukari alinir (kanat yan ya da ters dururken yavasca coker), sonra duraklar */
      var dur = h.ad === "ters" ? [180, 360] : h.ad === "bicak" ? [90, 0] : [90, 180, 270, 360], bek = h.ad === "ters" ? 5 : h.ad === "bicak" ? 4.5 : 0.6, gH = (h.ad === "ters" ? 3 : h.ad === "bicak" ? 14 : 12) / V, son = h.e > dur.length; o.gaz = V < h.V0 + 5 ? 1 : 0.7;
      if (h.e === 0) { cizgi(u, o, yonAl(h.H, gH), Math.min(3, en)); o.yaw = 0; o.roll = hizala(u, h.N); if (gam > gH * 0.8 || h.eT > 1.5) { evre(h); h.don = 0; } }
      else if (!son) { var hd = dur[h.e - 1] * R, sn = (h.e === dur.length && (hd > 6 || hd === 0)); cizgi(u, o, yonAl(h.H, sn ? 0 : gH * 0.7), Math.min(3, en)); kal = hd - h.don; if (Math.abs(kal) < 0.6 && !h.oturdu) h.oturdu = h.eT; o.roll = h.yon * cr(kis(kal * 4.5, -3.6, 3.6)); if (sn && Math.abs(kal) < 0.35) { o.yaw = 0; o.roll = cr(kis(-a.yatis * R * 3.5, -2, 2)); if (Math.abs(a.yatis) < 4) return true; } else if (Math.abs(kal) < 5 * R && (h.bekT = (h.bekT || 0) + dt) > bek) { h.bekT = 0; evre(h); } if (h.eT > 9) return true; }
      else return true;
    } else if (h.ad === "yavas") {   /* yukseklik burunla, hiz gazla: once gaz kesilir ve hava freni acilir, hucum acisi 20 dereceye varinca itki agirligi tasir; 7 sn sonra gaz ve burun asagi */
      var al = (u.alfa || 0) / R, vs = u.v[1], hd = h.h0 - u.poz[1]; o.roll = cr(-a.yatis * R * 3);
      var gt = h.e === 0 ? (V > 122 ? kis(0.2 + (V - 122) * 0.03, 0, 0.75) : 0) : 0;   /* hizliyken once tirmanir: hizi yukseklige cevirmek, duz ucarak frenlemekten cok daha cabuktur */
      if (h.e === 0) h.h0 = u.poz[1]; if (h.e < 2) { o.pitch = yukle(u, h.e === 0 ? kis(Math.cos(gam) + V * kis((gt - gam) * 1.3, -0.12, 0.22) / G, 0.1, Math.min(V > 160 ? 4 : 2.2, en)) : kis(1 + kis(kis(hd * 0.25, -4, 4) - vs, -5, 5) * 0.9, 0.6, 1.5)); if (h.e === 0) { o.gaz = al < 14 ? 0 : 0.8; o.fren = al < 13; if (al > 16 && V < 116 && Math.abs(gam) < 0.12 || h.eT > 30) evre(h); } else { h.gz = kis((h.gz === undefined ? 0.85 : h.gz) + ((al - 19) * 0.06 - (u.p2 || 0)) * dt, 0.5, 1); o.gaz = al > 21.5 ? 1 : h.gz; h.enY = Math.min(h.enY || 1e9, V); if (h.eT > 6) evre(h); } if (u.poz[1] < h.h0 - 60) h.e = 2; }
      else { o.gaz = 1; o.pitch = yukle(u, kis(1 + kis((hd > 0 ? 2 : 0) - vs, -4, 4) * 0.5, 0.4, 1.4)); if (V > 108 || h.eT > 12) return true; }
    } else if (h.ad === "dikey" || h.ad === "burgu") { var bu = h.ad === "burgu";   /* DIK TIRMANIS: 6 g ile dikey, dikeyde bir tam tur, sirt ustu tepeden asip yarim yuvarlanma: ters yonde, cok daha yuksekte */
      o.gaz = 1;
      if (h.e === 0) { o.roll = hizala(u, h.N); o.pitch = yukle(u, Math.min(h.t < 1 ? 1 + 5 * h.t : 6, en)); if (h.tet > 84 * R) { evre(h); h.don = 0; } if (h.t > 14) return true; }
      else if (h.e === 1) { kal = (bu ? 6 : 2) * Math.PI - h.don; cizgi(u, o, [0, 1, 0], en); o.yaw = 0; o.roll = cr(kis(kal * 3.5, 0.2, bu ? 3.6 : 2.6)); if (kal < 4 * R || h.eT > (bu ? 8 : 6)) evre(h); }
      else if (bu && h.e >= 2) { var ust = u.poz[1] - h.h0, cap = V * V / (G * 4); o.gaz = h.tet > 150 * R ? (V > 230 ? 0 : 0.5) : 1; o.fren = h.e > 2 && V > 260;
        if (h.e === 2) { o.roll = hizala(u, h.N); o.pitch = yukle(u, kis(4, 0.5, en)); if (h.tet > 262 * R || h.eT > 30) evre(h); }
        else if (h.e === 3) { cizgi(u, o, [0, -1, 0], Math.min(3, en)); o.yaw = 0; o.roll = 0; if (ust < cap * 1.25 + 120 || h.eT > 25) evre(h); }
        else { o.fren = false; o.roll = hizala(u, h.N); o.pitch = yukle(u, Math.min(5.5, en)); o.gaz = 0.8; if (h.tet > 356 * R || h.eT > 16) return true; } }
      else if (h.e === 2) { o.roll = hizala(u, h.N); o.pitch = yukle(u, kis(4, 0.5, en)); if (h.tet > 172 * R || h.eT > 14) { evre(h); h.don = 0; h.yon = 1; } }
      else { kal = Math.PI - h.don; o.pitch = yukle(u, 0.4); o.roll = cr(kis(kal * 3.5, 0.2, 9)); if (kal < 12 * R) h.duz = true; if (h.duz) o.roll = cr(-a.yatis * R * 3.5); if (h.duz && Math.abs(a.yatis) < 4 && Math.abs(u.p || 0) < 0.12 || h.eT > 7) return true; }
    } else if (h.ad === "sekiz") {   /* SEKIZ: iki kez "halkanin 5/8'i + 45 derece dalista yarim yuvarlanma"; giris yonunde ve yuksekliginde biter */
      var Hk = h.ikinci ? [-h.H[0], 0, -h.H[2]] : h.H, Nk = h.ikinci ? [-h.N[0], 0, -h.N[2]] : h.N, tk = h.ikinci ? Math.PI - h.tet : h.tet, Rp;   /* ikinci halka ters yone ciktigi icin aci geri sayar */ o.gaz = V > 235 ? 0.35 : tk < Math.PI ? 1 : 0.75; h.gN = h.gN || kis(5.5 + (h.V0 - 200) * 0.03, 5.5, 7.3);
      if (h.e === 0) { o.roll = hizala(u, Nk); o.pitch = yukle(u, tk < Math.PI ? Math.min(h.eT < 1.4 ? 1 + (h.gN - 1) * h.eT / 1.4 : h.gN, en) : Math.min(4.5, en)); if (tk > 221 * R) { evre(h); h.don = 0; h.yon = 1; } if (h.eT > 40) return true; }
      else if (h.e === 1) { var vy = yonAl([-Hk[0], 0, -Hk[2]], -45 * R); cizgi(u, o, vy, Math.min(2, en)); o.yaw = 0; kal = Math.PI - h.don; o.roll = h.eT < 0.7 ? hizala(u, Nk) : cr(kis(kal * 3.5, 0.2, 5)); if (h.eT < 0.7) h.don = 0; if (kal < 4 * R || h.eT > 6) evre(h); }
      else { Rp = V * V / (G * 3.6); o.roll = hizala(u, [-Nk[0], 0, -Nk[2]]); if (u.poz[1] - h.h0 > Rp * (1 - Math.cos(gam)) + 25 && gam < -10 * R) { cizgi(u, o, yonAl([-Hk[0], 0, -Hk[2]], -45 * R), en); o.yaw = 0; o.gaz = V > h.V0 ? 0.4 : 0.9; } else { o.pitch = yukle(u, Math.min(4.6, en)); if (gam > -3 * R) { if (h.ikinci) return true; h.ikinci = true; h.e = 0; h.eT = 0; } } if (h.eT > 25) return true; }
    } else if (h.ad === "cikis") {
      o.gaz = 1; var tir = 58 * R;
      if (h.e === 0) { o.roll = hizala(u, h.N); o.pitch = yukle(u, Math.min(4.5, en)); if (gam > tir - 4 * R || h.eT > 6) { evre(h); h.don = 0; } }
      else if (h.e === 1) { kal = Math.PI - h.don; cizgi(u, o, yonAl(h.H, tir), Math.min(3, en)); if (Math.abs(kal) < 0.5) o.yaw = 0; o.roll = Math.abs(kal) > 0.5 ? cr(kis(kal * 4, 0.3, 3.6)) : hizala(u, [-h.N[0], 0, -h.N[2]]); if (Math.abs(kal) < 0.35) h.bekT = (h.bekT || 0) + dt; if (h.bekT > 3 || V < 125 || h.eT > 8) evre(h); }
      else if (h.e === 2) { o.roll = hizala(u, [-h.N[0], 0, -h.N[2]]); o.pitch = yukle(u, Math.min(2.6, en)); if (gam < 7 * R || h.eT > 12) { evre(h); h.don = 0; } }
      else { kal = Math.PI - h.don; o.pitch = yukle(u, 0.4); o.roll = cr(kis(kal * 3.5, 0.2, 9)); if (kal < 12 * R) h.duz = true; if (h.duz) { o.roll = cr(-a.yatis * R * 3.5); o.pitch = yukle(u, kis(1 + (0.02 - gam) * V * 0.6 / G, 0, 3)); } if (h.duz && Math.abs(a.yatis) < 4 && Math.abs(u.p || 0) < 0.12 || h.eT > 7) return true; }
    } else if (h.ad === "hizli") {   /* yukseklik, onundeki 6 saniyenin en yuksek yerine (bina dahil) gore; ucus bilgisayarinin yer korumasi acik kalir */
      var yr = h.yer || function () { return h.zem || 0; }, tb = -1e9, gh; for (var i6 = 0; i6 <= 12; i6++) tb = Math.max(tb, yr(u.poz[0] + h.H[0] * V * i6 * 0.5, u.poz[2] + h.H[2] * V * i6 * 0.5)); var hy = tb + 100; o.gaz = V > 318 ? 0.7 : 1;
      if (h.e < 2) { gh = kis((hy - u.poz[1]) / (V * 3), -18 * R, 14 * R); if (h.e === 0 && Math.abs(u.poz[1] - hy) < 30 || h.eT > 45) evre(h); else if (h.e === 1 && h.eT > 6) evre(h); }
      else { h.ust = h.ust || Math.max(hy + 350, Math.min(h.h0, hy + 1200)); gh = kis((h.ust - u.poz[1]) / (V * 2.5), 0, 28 * R); if (u.poz[1] > h.ust - 40 && gam < 4 * R && Math.abs(a.yatis) < 5 || h.eT > 25) return true; }
      izle(u, o, ivme(u, yonAl(h.H, gh), null, 1.0), Math.min(5, en), ps); if (Math.abs(a.yatis) < 40 && Math.abs(gh - gam) < 0.15) o.roll = cr(-a.yatis * R * 3);
    } else if (h.ad === "sarmal") {   /* gidis yonu 38 derece asagida doner; yere pay kalinca ya da bir tur bitince duzelir */
      var gs = -38 * R * kis(h.t / 2, 0, 1), ws = Math.min(5.5, en) * G * 0.93 / (V * Math.cos(gs)) * kis(h.t / 1.5, 0, 1); h.psi = (h.psi || 0) + ws * dt;
      if (h.e === 0) { var cs = Math.cos(h.psi), ss = Math.sin(h.psi) * h.yon, yt = [h.H[0] * cs + h.N[0] * ss, 0, h.H[2] * cs + h.N[2] * ss], yn = [-h.H[0] * Math.sin(h.psi) + h.N[0] * h.yon * cs, 0, -h.H[2] * Math.sin(h.psi) + h.N[2] * h.yon * cs]; o.gaz = V < 150 ? 0.6 : 0; o.fren = V > 180;
        izle(u, o, ivme(u, yonAl(yt, gs), [yn[0] * ws * Math.cos(gs), 0, yn[2] * ws * Math.cos(gs)], 1.0), en, ps); if (h.psi > 2 * Math.PI || u.poz[1] - (h.zem || 0) < 450 + V * V * (1 - Math.cos(gam)) / (3 * G) + Math.max(0, -u.v[1]) * 1.4) evre(h); }
      else { o.gaz = V < 230 ? 1 : 0.5; o.roll = cr(-a.yatis * R * 3.5); o.pitch = yukle(u, Math.abs(a.yatis) < 50 ? kis(1 + (0.03 - gam) * 14, 0.5, Math.min(5.5, en)) : 1); if (gam > -2 * R && Math.abs(a.yatis) < 8 || h.eT > 12) return true; }
    } else if (h.ad === "yoyo") {   /* once yukari (hiz yukseklige gider, onune dusmezsin), sonra dusmanin bir saniye gerisindeki noktaya iner */
      var T = h.hedef; if (!T) return true; var X = [T.poz[0] - T.v[0] - u.poz[0], T.poz[1] - T.v[1] - u.poz[1], T.poz[2] - T.v[2] - u.poz[2]], lx = Math.hypot(X[0], X[1], X[2]) || 1, yx = Math.hypot(X[0], X[2]) || 1; X = [X[0] / lx, X[1] / lx, X[2] / lx]; o.gaz = V > 240 ? 0.5 : 1;
      if (h.e === 0) { izle(u, o, ivme(u, yonAl([X[0] * lx / yx, 0, X[2] * lx / yx], 42 * R), null, 1.1), Math.min(6, en), ps); if (gam > 32 * R || h.eT > 3.5) evre(h); }
      else { izle(u, o, ivme(u, X, null, 0.9), Math.min(6.5, en), ps); if (h.eT > 1 && nok(X, u.v) / V > 0.985 || lx < 150 || h.eT > 12) return true; }
    } else if (h.ad === "capraz") {   /* PITCHBACK: 40 derece yatik duzlemde yarim daire, sonra kanat duzelir */
      var Cc = [h.N[0] * h.yon * Math.sin(40 * R), Math.cos(40 * R), h.N[2] * h.yon * Math.sin(40 * R)], wc = Math.min(5.5, en) * G / V, yc; o.gaz = V > 240 ? 0.6 : 1;
      if (h.e === 0) { yc = yay(h, Cc, wc, dt, Math.PI); izle(u, o, ivme(u, yc[0], yc[1], 1.1), en, ps); if (h.psi >= Math.PI && nok(u.v, h.H) < -0.97 * V || h.t > 25) evre(h); } else return duzel(h, u, o, a, gam, V, en, cr);
    } else if (h.ad === "sandel") {   /* CHANDELLE: 180 derece donerken yukselir; ilk yarida burun artar, ikinci yarida yatis azalir */
      o.gaz = 0.8; var ws2 = Math.min(4.6, en) * G / V * (h.psi > Math.PI / 2 ? 0.75 : 1), gs2; o.gaz = V > h.V0 ? 0.6 : 1; if (h.e === 0) { h.psi = Math.min(Math.PI, (h.psi || 0) + ws2 * dt * kis(h.t / 1.2, 0.1, 1)); gs2 = 22 * R * Math.sin(Math.min(h.psi, Math.PI * 0.92)); var cs2 = Math.cos(h.psi), ss2 = Math.sin(h.psi) * h.yon, du = h.psi >= Math.PI;
        izle(u, o, ivme(u, yonAl([h.H[0] * cs2 + h.N[0] * ss2, 0, h.H[2] * cs2 + h.N[2] * ss2], gs2), du ? null : [(-h.H[0] * Math.sin(h.psi) + h.N[0] * h.yon * cs2) * ws2, 0, (-h.H[2] * Math.sin(h.psi) + h.N[2] * h.yon * cs2) * ws2], 1.0), en, ps); if (du && nok(u.v, h.H) < -0.96 * V || h.t > 35) evre(h); } else return duzel(h, u, o, a, gam, V, en, cr);
    } else if (h.ad === "kuba") {   /* YARIM KUBA: halkanin 5/8'i, 45 derece inerken yarim yuvarlanma, giris yuksekliginde ters yonde duz */
      o.gaz = V > 235 ? 0.35 : h.tet < Math.PI ? 1 : 0.7; h.gN = h.gN || kis(5.5 + (h.V0 - 200) * 0.03, 5.5, 7.3);
      if (h.e === 0) { o.roll = hizala(u, h.N); o.pitch = yukle(u, h.tet < Math.PI ? Math.min(h.eT < 1.4 ? 1 + (h.gN - 1) * h.eT / 1.4 : h.gN, en) : Math.min(4.5, en)); if (h.tet > 221 * R) { evre(h); h.don = 0; h.yon = 1; } if (h.eT > 40) return true; }
      else if (h.e === 1) { cizgi(u, o, yonAl([-h.H[0], 0, -h.H[2]], -45 * R), Math.min(2, en)); o.yaw = 0; kal = Math.PI - h.don; o.roll = h.eT < 0.7 ? hizala(u, h.N) : cr(kis(kal * 3.5, 0.2, 5)); if (h.eT < 0.7) h.don = 0; if (kal < 4 * R || h.eT > 6) evre(h); }
      else { var Rk = V * V / (G * 3.4); if (h.e === 2 && u.poz[1] - h.h0 > Rk * (1 - Math.cos(gam)) + 25) { cizgi(u, o, yonAl([-h.H[0], 0, -h.H[2]], -45 * R), en); o.yaw = 0; o.roll = cr(-a.yatis * R * 3); if (h.eT > 20) return true; } else { if (h.e === 2) evre(h); return duzel(h, u, o, a, gam, V, en, cr); } }
    } else if (h.ad === "zikzak") {   /* JINK: kisa, rastgele yonlu ve rastgele sureli dort sert cekis; tekduze olursa arkadaki okur */
      o.gaz = 1; if (h.e < 4) { if (!h.sure || h.eT === dt) { h.sure = 0.75 + 0.6 * Math.random(); h.yan = (h.yan ? -h.yan : Math.random() < 0.5 ? 1 : -1); h.yat = h.yan * (55 + 40 * Math.random()) * R; if (u.poz[1] - (h.zem || 0) < 500) h.yat = h.yan * 55 * R; } o.roll = cr(sar(h.yat - a.yatis * R) * 6); o.pitch = yukle(u, Math.abs(sar(h.yat - a.yatis * R)) < 0.6 ? Math.min(6.2, en) : 1.5); if (h.eT > h.sure) { evre(h); h.sure = 0; } } else return duzel(h, u, o, a, gam, V, en, cr);
    } else if (h.ad === "makas") {   /* FLAT SCISSORS: gaz kisik, burun yukarida; dusmana dogru yat, capraz gecince ters don. Yavas ve kisa yol giden geride kalir */
      var Tm = h.hedef || kok.HAREKET.hedef, ya = h.yan; if (Tm) { var Xm = hedefe(u, Tm, 0), sm = Xm[0] * h.N[0] + Xm[2] * h.N[2]; ya = Math.abs(sm) < 0.08 && h.yan ? h.yan : sm > 0 ? 1 : -1; if (Xm[3] > 3000) ya = 0; } if (!h.yan) h.yan = ya || 1; else if (h.eT > 1.6 && ya && ya !== h.yan || h.eT > 3.2) { h.yan = -h.yan; evre(h); }
      if (h.e < 4 && !h.bit) { o.gaz = V < 100 ? 1 : V < 115 ? 0.5 : 0; o.fren = V > 118; var gm = V > 120 ? 22 * R : 4 * R, bm = h.yan * 62 * R; o.roll = cr(sar(bm - a.yatis * R) * 4); o.pitch = yukle(u, kis((Math.cos(gam) + V * (gm - gam) * 0.9 / G) / 0.47, 0.5, Math.min(5.5, en))); if (V < 85 || h.t > 18) h.bit = true, evre(h); } else { o.gaz = 1; return duzel(h, u, o, a, gam, V, en, cr); }
    } else if (h.ad === "kestirme") {   /* LOW YO-YO: burnu alttan icerden kes, yukseklik hiza doner; hedefin altindan yukselerek gel */
      if (!h.hedef) return true; var Xk = hedefe(u, h.hedef, 1.5), yk2 = Math.hypot(Xk[0], Xk[2]) || 1; o.gaz = 1;
      if (h.e === 0) { izle(u, o, ivme(u, yonAl([Xk[0] / yk2, 0, Xk[2] / yk2], Math.min(Math.asin(kis(Xk[1], -1, 1)), 0) - 22 * R), null, 1.1), Math.min(6.5, en), ps); if (h.eT > kis(Xk[3] / 450, 1.6, 3.6) || u.poz[1] - (h.zem || 0) < 350 + Math.max(0, -u.v[1]) * 2.2) evre(h); }
      else { var Xy = hedefe(u, h.hedef, 0.6); izle(u, o, ivme(u, Xy, null, 0.9), Math.min(7, en), ps); if (u.poz[1] - (h.zem || 0) < 260 && Xy[1] < 0) { o.pitch = yukle(u, 4); o.roll = cr(-a.yatis * R * 3); } if (h.eT > 1 && nok(Xy, u.v) / V > 0.985 || Xy[3] < 180 || h.eT > 9) h.dz = 1; if (h.dz) return dikle(h, u, o, a, cr, dt); }
    } else if (h.ad === "sarkan") {   /* LAG ROLL: yukari kaldir, donusun DISINA dogru yuvarlan, hedefin arkasina in: hiz kaybetmeden onune firlama */
      if (!h.hedef) return true; var Xs = hedefe(u, h.hedef, -1.2), ys = Math.hypot(Xs[0], Xs[2]) || 1; o.gaz = V > 250 ? 0.6 : 1;
      if (h.e === 0) { h.yon = h.yon0 || (h.yon0 = h.hedef.v && (h.hedef.v[0] * h.N[0] + h.hedef.v[2] * h.N[2]) > 0 ? -1 : 1); izle(u, o, ivme(u, yonAl([Xs[0] / ys, 0, Xs[2] / ys], 34 * R), null, 1.2), Math.min(6, en), ps); if (gam > 26 * R || h.eT > 3) { evre(h); h.don = 0; } }
      else if (h.e === 1) { kal = 1.5 * Math.PI - h.don; o.pitch = yukle(u, Math.min(3, en)); o.roll = h.yon * cr(kis(kal * 3, 0.5, 2.6)); if (kal < 0.5 || h.eT > 5) evre(h); }
      else { izle(u, o, ivme(u, Xs, null, 1.0), Math.min(6.5, en), ps); if (h.eT > 1 && nok(Xs, u.v) / V > 0.98 || Xs[3] < 150 || h.eT > 10) h.dz = 1; if (h.dz) return dikle(h, u, o, a, cr, dt); }
    } else if (h.ad === "kobra" || h.ad === "burun" || h.ad === "jdon") {   /* DENEY F-16'SI: hucum siniri kalkar, burnu lule tutar; yuk siniri kalkmaz. Bedel: hiz */
      var alf = (u.alfa || 0) / R, bi = F.dondur(u.q, [0, 0, -1]); o.gaz = 1;
      if (h.ad === "kobra") { if (h.e === 0) { o.vek = 80; o.roll = 0; if (alf > 72 || h.eT > 4) evre(h); } else if (h.e === 1) { o.vek = 80; if (h.eT > 0.5) evre(h); } else { o.vek = 4; if (alf < 14 || h.eT > 5) h.ind = true; } }
      else if (h.ad === "burun") { if (!h.hedef) return true; var Xb = hedefe(u, h.hedef, 0.3), dg = nok(Xb, bi), ab2 = Math.acos(kis(nok(Xb, u.v) / V, -1, 1)) / R, sg = F.dondur(u.q, [1, 0, 0]), yg = F.dondur(u.q, [0, 1, 0]);
        if (h.e === 0) { var ro = Math.atan2(nok(Xb, sg), nok(Xb, yg)); if (dg > Math.cos(12 * R)) ro *= 0.5; o.roll = cr(kis(ro * 2.6, -2.2, 2.2)); o.vek = Math.abs(ro) < 0.8 || dg > 0.94 ? kis(ab2, 2, 70) : 8; if (dg > Math.cos(5 * R)) h.tut = (h.tut || 0) + dt; if (h.tut > 1.2 || h.eT > 6 || V < 45) evre(h); } else { o.vek = 4; if (alf < 14 || h.eT > 5) h.ind = true; } }
      else { if (h.e === 0) { o.vek = 70; if (alf > 58 && V < 120 || h.eT > 6) { evre(h); } } else if (h.e === 1) { o.vek = 70; o.roll = h.yon * cr(1.5); if (nok(bi, h.H) < -0.55 && bi[1] < 0.5 || h.eT > 6) evre(h); } else { /* burnu yeni yonde ve 30 derece asagida tut: itki yeni yone hizlandirir, hucum acisi kendiliginden kapanir */ var Xd = yonAl([-h.H[0], 0, -h.H[2]], -30 * R), sd = F.dondur(u.q, [1, 0, 0]), yd = F.dondur(u.q, [0, 1, 0]), rd = Math.atan2(nok(Xd, sd), nok(Xd, yd)), dd = nok(Xd, bi); o.roll = cr(kis(rd * (dd > 0.97 ? 0.4 : 2.2), -1.8, 1.8)); o.vek = Math.abs(rd) < 1 || dd > 0.94 ? kis(Math.acos(kis(nok(Xd, u.v) / V, -1, 1)) / R, 2, 75) : 20; if (nok(u.v, h.H) < 0 && alf < 16 || h.eT > 12) h.ind = true; } }
      if (h.ind) { h.hz = (h.hz || 0) + dt; delete o.vek; o.roll = cr(-a.yatis * R * 2); o.pitch = yukle(u, V < 95 ? kis(0.4 + (-0.35 - gam) * 0.5, 0, 1) : kis(Math.cos(gam) + (0.0 - gam) * V * 0.9 / G, 0.2, Math.min(5, en))); if (V > 105 && gam > -8 * R && Math.abs(a.yatis) < 8 || h.hz > 14) return true; }
    }
    return false;
  }
  kok.HAREKET = { LISTE: LISTE, neden: neden, basla: basla, adim: adim, matv: false };
})(typeof window !== "undefined" ? window : this);
