/* AKROBASI (DOM'suz, sinanabilir): tek komutla yapilan hareketler. Ucagi FIZIK ucurur: burasi yalniz kol, gaz ve hava freni verir, aciyi yazmaz.
   Yapilis sirasi CNATRA egitim kitaplarindan (ARASTIRMA-KACIS-AKROBASI-23ARA.md); hiz, g ve sureler oyun karari, F-16 icin yayimlanmis hareket tablosu bulunamadi. Kobra yok: uretim F-16'si yapamaz. */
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
    yavas: { ad: "Yavaş geçiş", tus: "X", sayfa: 2, enHiz: 75, boy: function () { return 200; } }
  };
  /* yapilabilir mi: "" ya da neden */
  function neden(ad, u, boy) { var L = LISTE[ad], V = F.hizH(u);   /* havaya gore hiz: ruzgara karsi ve ruzgarla ayni kural */ if (u.yerde || (u.takimOran || 0) > 0.05) return "Önce tekerlekleri topla"; if (V * Math.min(1, Math.sqrt(F.hava(u.poz[1]).ro / 1.112)) < L.enHiz) return "Hızın az";   /* 1.000 m ustunde hava seyreldikce daha cok hiz ister */ if (boy < L.boy(V)) return "Çok alçaksın"; return ""; }
  function basla(ad, u) {
    var i = F.dondur(u.q, [0, 0, -1]), n = Math.hypot(i[0], i[2]) || 1, H = [i[0] / n, 0, i[2] / n], V = Math.hypot(u.v[0], u.v[1], u.v[2]);
    return { ad: ad, yon: LISTE[ad].yon || 1, t: 0, e: 0, eT: 0, H: H, N: [-H[2], 0, H[0]], h0: u.poz[1], V0: V, don: 0, tet: Math.asin(kis(u.v[1] / V, -1, 1)), yol: Math.atan2(u.v[0], -u.v[2]), top: 0 };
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
      else { kal = 2 * Math.PI - h.don; o.roll = h.yon * cr(kis(kal * 4.5, 0.25, 9)); if (kal < 4 * R || h.eT > 6) return true; }
    } else if (h.ad === "halka" || h.ad === "yukari") {
      o.gaz = V > 235 ? 0.35 : h.tet < Math.PI ? 1 : 0.7; o.roll = hizala(u, h.N);   /* cok hizliyken gaz kisilir, daha sert cekilir: daire kucuk kalsin (320 m/sn'de 3,4 km yukseliyordu) */
      if (h.e === 0) {
        if (h.tet < Math.PI) { h.gN = h.gN || kis(5.5 + (h.V0 - 200) * 0.03, 5.5, 7.3); n = Math.min(h.t < 1.4 ? 1 + (h.gN - 1) * h.t / 1.4 : h.gN, en); }   /* 1,2 sn'de 5,5 g: ani yuklenme gorusu karartir */
        else { var Rg = Math.max(60, (u.poz[1] - h.h0) / Math.max(0.05, 1 - Math.cos(h.tet))); n = kis(V * V / (G * Rg) + Math.cos(h.tet), 1.2, Math.min(7.5, en)); }   /* inis yarisi: basladigi yukseklikte bitecek kadar cek */
        o.pitch = yukle(u, n); if (h.ad === "yukari" && h.tet > 170 * R) { evre(h); h.don = 0; h.yon = 1; } if (h.tet > 354 * R) return true; if (h.tet < -40 * R || h.t > 45) return true;
      } else { kal = Math.PI - h.don; o.pitch = yukle(u, 0.4); o.roll = cr(kis(kal * 3.5, 0.2, 9)); o.gaz = 1; if (kal < 4 * R || h.eT > 5) return true; }
    } else if (h.ad === "dalis") {
      o.gaz = 0.25; o.fren = V > 200;
      if (h.e === 0) { kal = Math.PI - h.don; o.pitch = yukle(u, 0.3); o.roll = cr(kis(kal * 3.5, 0.2, 9)); if (kal < 6 * R || h.eT > 4) evre(h); }
      else { o.roll = hizala(u, [-h.N[0], 0, -h.N[2]]); o.pitch = yukle(u, Math.min(7, en)); if (nok(u.v, h.H) < 0 && gam > -3 * R || h.t > 30) return true; }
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
    } else if (h.ad === "dikey") {   /* DIK TIRMANIS: 6 g ile dikey, dikeyde bir tam tur, sirt ustu tepeden asip yarim yuvarlanma: ters yonde, cok daha yuksekte */
      o.gaz = 1;
      if (h.e === 0) { o.roll = hizala(u, h.N); o.pitch = yukle(u, Math.min(h.t < 1 ? 1 + 5 * h.t : 6, en)); if (h.tet > 84 * R) { evre(h); h.don = 0; } if (h.t > 14) return true; }
      else if (h.e === 1) { kal = 2 * Math.PI - h.don; cizgi(u, o, [0, 1, 0], en); o.yaw = 0; o.roll = cr(kis(kal * 3.5, 0.2, 2.6)); if (kal < 4 * R || h.eT > 6) evre(h); }
      else if (h.e === 2) { o.roll = hizala(u, h.N); o.pitch = yukle(u, kis(4, 0.5, en)); if (h.tet > 172 * R || h.eT > 14) { evre(h); h.don = 0; h.yon = 1; } }
      else { kal = Math.PI - h.don; o.pitch = yukle(u, 0.4); o.roll = cr(kis(kal * 3.5, 0.2, 9)); if (kal < 4 * R || h.eT > 5) return true; }
    } else if (h.ad === "sekiz") {   /* SEKIZ: iki kez "halkanin 5/8'i + 45 derece dalista yarim yuvarlanma"; giris yonunde ve yuksekliginde biter */
      var Hk = h.ikinci ? [-h.H[0], 0, -h.H[2]] : h.H, Nk = h.ikinci ? [-h.N[0], 0, -h.N[2]] : h.N, tk = h.ikinci ? Math.PI - h.tet : h.tet, Rp;   /* ikinci halka ters yone ciktigi icin aci geri sayar */ o.gaz = V > 235 ? 0.35 : tk < Math.PI ? 1 : 0.75; h.gN = h.gN || kis(5.5 + (h.V0 - 200) * 0.03, 5.5, 7.3);
      if (h.e === 0) { o.roll = hizala(u, Nk); o.pitch = yukle(u, tk < Math.PI ? Math.min(h.eT < 1.4 ? 1 + (h.gN - 1) * h.eT / 1.4 : h.gN, en) : Math.min(4.5, en)); if (tk > 221 * R) { evre(h); h.don = 0; h.yon = 1; } if (h.eT > 40) return true; }
      else if (h.e === 1) { var vy = yonAl([-Hk[0], 0, -Hk[2]], -45 * R); cizgi(u, o, vy, Math.min(2, en)); o.yaw = 0; kal = Math.PI - h.don; o.roll = h.eT < 0.7 ? hizala(u, Nk) : cr(kis(kal * 3.5, 0.2, 5)); if (h.eT < 0.7) h.don = 0; if (kal < 4 * R || h.eT > 6) evre(h); }
      else { Rp = V * V / (G * 3.6); o.roll = hizala(u, [-Nk[0], 0, -Nk[2]]); if (u.poz[1] - h.h0 > Rp * (1 - Math.cos(gam)) + 25 && gam < -10 * R) { cizgi(u, o, yonAl([-Hk[0], 0, -Hk[2]], -45 * R), en); o.yaw = 0; o.gaz = V > h.V0 ? 0.4 : 0.9; } else { o.pitch = yukle(u, Math.min(4.6, en)); if (gam > -3 * R) { if (h.ikinci) return true; h.ikinci = true; h.e = 0; h.eT = 0; } } if (h.eT > 25) return true; }
    }
    return false;
  }
  kok.HAREKET = { LISTE: LISTE, neden: neden, basla: basla, adim: adim };
})(typeof window !== "undefined" ? window : this);
