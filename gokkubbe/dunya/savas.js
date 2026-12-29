/* SAVAS cekirdegi (DOM'suz, sinanabilir): rakip pilot, top, gudumlu fuze, hasar. UCUS'a dayanir. Sayilar oyun karari (silah ayrintisina girilmez). */
(function (kok) {
  "use strict";
  var F = kok.UCUS, kis = function (x, a, b) { return x < a ? a : x > b ? b : x; };
  var A = { kopCan: 15, can: 100, mermiHiz: 1000, mermiOmur: 1.5, mermiAra: 0.05, mermiHasar: 17, mermiCap: 8, mermiSay: 480, fuzeSay: 4, fuzeHasar: 100, fuzeIvme: 260, fuzeYanma: 3.5, fuzeAzami: 780, fuzeG: 28, fuzeOmur: 14, fuzeCap: 14,
    kilitAci: 10 * Math.PI / 180, kilitSure: 1.5, yardim: 1.5 * Math.PI / 180, topMenzil: 900, tuzakSay: 10,
    /* rakibin saldirisi (oyun karari): sn = atista vurmaya kalan sure araligi, fark = fuzenin oyuncudan hizi (atis aninda sabitlenir), yanma/sur = motor suresi ve surtunme, g = donus siniri, tuzak = isi tuzaginin saptirma olasiligi */
    kolay: { sn: [3, 12], fark: 230, yanma: 6, sur: 0.0001, g: 6, hasar: 55, tuzak: 0.8, topHasar: 4 }, gercek: { sn: [4, 10], fark: 320, yanma: 6, sur: 0.0001, g: 8, hasar: 100, tuzak: 0.5, topHasar: 7 }, kilitMenzil: 4300, kilitEnAz: 500, botG: 0.5, botAtesAci: 2.2 * Math.PI / 180, botMenzil: 750, botAldatma: 0.3, gorus: 9000 };
  /* PILOT DUZEYI (oneri: ARASTIRMA-DUSMAN-23ARA.md, olcerek ayarlandi): g = cekebildigi en cok g, te = tepki sn (seni bu kadar gec gorur), ha = nisan hatasi (rad), se = seri sn, ar = isabet arayan iki seri arasi, ilk = ilk saldiriya kadar sn, fz = iki fuze arasi sn, kafa = kafa kafayayken ates eder mi, duz = yorulma [donem, sure], far = 1,8 km'den atilan fuzeyi isildakla saptirma olasiligi (yakindan azalir), tz = isildak sayisi */
  var DZ = [null, { g: 3, te: 2, ha: 0.06, se: 0, ar: 99, ilk: 999, fz: 0, duz: [15, 6], far: 0.3, tz: 1 }, { g: 3.6, te: 1.5, ha: 0.05, se: 0.5, ar: 3, ilk: 3, fz: [11, 14], kfz: 1, duz: [15, 7], far: 0.6, tz: 2 }, { g: 6, te: 1, ha: 0.033, se: 0.7, ar: 2, ilk: 3, fz: [10, 13], kfz: 1, duz: [17, 4], far: 0.7, tz: 4 },
    { g: 7.5, te: 0.6, ha: 0.016, se: 1, ar: 1, ilk: 3, fz: [10, 13], kafa: 1, far: 0.65, tz: 3 }, { g: 9, te: 0.35, ha: 0.008, se: 1.2, ar: 0.5, ilk: 1, fz: [9, 11], kafa: 1, far: 0.7, tz: 4 }];
  var fark = function (a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }, boy = function (a) { return Math.hypot(a[0], a[1], a[2]); }, birim = function (a) { var n = boy(a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; }, nok = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; };
  function rast(d) { d.t = (d.t + 0x6D2B79F5) | 0; var t = Math.imul(d.t ^ (d.t >>> 15), 1 | d.t); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  var ileri = function (u) { return F.dondur(u.q, [0, 0, -1]); };
  /* dunya yonunu govdeye cevir: [sag, yukari, ileri] */
  function govdede(u, yon) { var q = u.q, v = F.dondur([-q[0], -q[1], -q[2], q[3]], yon); return [v[0], v[1], -v[2]]; }
  /* burnu istenen yone getir: once yat, sonra cek */
  function yonelt(u, yon, enCok) {
    var b = govdede(u, yon), ac = Math.acos(kis(b[2], -1, 1)), re = Math.atan2(b[0], b[1]), bank = F.acilar(u).yatis * Math.PI / 180, w = kis(ac / 0.14, 0, 1);
    var yunus = kis(ac * Math.cos(re) * 3.2, -0.25, 1); if (Math.abs(re) > 1.2 && ac > 0.2) yunus *= 0.25;
    return { pitch: kis(yunus, -0.25, enCok || 1), roll: kis(w * re * 1.3 + (1 - w) * (-bank * 0.7 + b[0] * 5), -1, 1), yaw: kis(b[0] * 2, -0.4, 0.4) * (1 - w) };
  }
  /* top icin nisan noktasi: mermi oraya vardiginda hedef orada olur */
  function onleme(u, h) { var D = fark(h.poz, u.poz), V = fark(h.v, u.v), t = boy(D) / A.mermiHiz; for (var i = 0; i < 4; i++) t = boy([D[0] + V[0] * t, D[1] + V[1] * t + 4.9 * t * t, D[2] + V[2] * t]) / A.mermiHiz; return { yon: birim([D[0] + V[0] * t, D[1] + V[1] * t + 4.9 * t * t, D[2] + V[2] * t]), t: t }; }

  /* devriye dairesi: merkez x, z, yaricap (Avrupa yakasi ustu) */
  var D0 = [-8000, 3000, 4500];
  function yeni(oyuncu, o) {
    o = o || {}; var z = { t: o.tohum || 7 }, faz = rast(z) * 6.283, yk = 1500 + rast(z) * 1700, r;
    if (o.poz) r = F.yeni({ poz: o.poz, hiz: 230, yon: o.yon || 0, gaz: 0.7 });
    else if (oyuncu.yerde) r = F.yeni({ poz: [D0[0] + Math.cos(faz) * D0[2], yk, D0[1] + Math.sin(faz) * D0[2]], hiz: 230, yon: (faz * 57.2958 + 180) % 360, gaz: 0.7 });
    else if (o.onde) { /* oyuncu arkada baslar: onde metre ileride, hafif yanda, biraz yukarida, ayni yone ucar */
      var i0 = ileri(oyuncu), a0 = Math.atan2(i0[0], -i0[2]), s0 = rast(z) < 0.5 ? -1 : 1, a1 = a0 + s0 * (0.42 + rast(z) * 0.16);   /* 24-33 derece yanda: ilk kilit icin donmek gerekir */ r = F.yeni({ poz: [oyuncu.poz[0] + Math.sin(a1) * o.onde, oyuncu.poz[1] + 40 + rast(z) * 60, oyuncu.poz[2] - Math.cos(a1) * o.onde], hiz: 215, yon: a0 * 57.2958 + s0 * 20, gaz: 0.7 }); }
    else if (o.karsi) { var i2 = ileri(oyuncu), a2 = (o.yonu === undefined ? Math.atan2(i2[0], -i2[2]) : o.yonu) + (rast(z) - 0.5) * 0.5; r = F.yeni({ poz: [oyuncu.poz[0] + Math.sin(a2) * o.karsi, Math.max(900, oyuncu.poz[1] + (rast(z) - 0.4) * 500), oyuncu.poz[2] - Math.cos(a2) * o.karsi], hiz: 230, yon: a2 * 57.2958 + 180, gaz: 0.8 }); }
    else { var i = ileri(oyuncu), a = Math.atan2(i[0], -i[2]) + (rast(z) - .5) * 2.2, m = 7500 + rast(z) * 3000; r = F.yeni({ poz: [oyuncu.poz[0] + Math.sin(a) * m, yk, oyuncu.poz[2] - Math.cos(a) * m], hiz: 230, yon: rast(z) * 360, gaz: 0.7 }); }
    return { duzey: o.duzey || (o.kolay ? 2 : 4), bey: { t: 0, yn: faz > 3.14 ? 1 : -1, hat: [], sonSeri: -99, sonIs: -99, uyari: true, dalis: 0, ters: 0 }, raTuzak: DZ[o.duzey || (o.kolay ? 2 : 4)].tz, kolay: !!o.kolay, sav: 0, sonFuze: 0, tuzak: A.tuzakSay, tuzakT: 0, gelen: null, nisanda: false, t: z.t, faz: faz, yk: yk, zaman: 0, oy: oyuncu, ra: r, can: { oy: A.can, ra: A.can }, mermi: { oy: A.mermiSay }, fuze: A.fuzeSay, mermiler: [], fuzeler: [], kilit: 0, olay: [], bek: { oy: 0, ra: 0 }, botDur: 2, botSeri: 0, tur: 0, zor: o.zor || 1, mesafe: Math.hypot(r.poz[0] - oyuncu.poz[0], r.poz[1] - oyuncu.poz[1], r.poz[2] - oyuncu.poz[2]), aci: 3, vuruldu: 0, bitti: null };
  }
  /* ayni savasta siradaki dusman: oyuncunun cani, mermisi ve fuzesi oldugu gibi kalir */
  function yeniRakip(d, o) {
    var y = yeni(d.oy, { tohum: (d.t >>> 0) % 1e6 + 1, kolay: d.kolay, duzey: o.duzey, karsi: o.karsi, onde: o.onde, yonu: o.yonu, poz: o.poz, yon: o.yon }); ["ra", "raTuzak", "bey", "duzey", "faz", "yk", "mesafe"].forEach(function (k) { d[k] = y[k]; });
    d.can.ra = A.can; d.kilit = d.kilitK = d.sav = d.sonFuze = d.botSeri = d.vuruldu = 0; d.botDur = 2; d.kip = "devriye"; d.cekil = false; d.kacar = false; d.sonSal = d.zaman; d.fuzeler.forEach(function (f) { if (f.hedef === "ra" && !f.hd) f.kor = true; }); return d;
  }
  function atesEt(d, u, kim) { var i = ileri(u); if (kim === "oy" && d.kolay && d.nisanda) i = onleme(u, d.hd || d.ra).yon;   /* kolay: 1,5 derece nisan yardimi */
    var s = kim === "ra" ? 0.0075 : 0.0022, y = birim([i[0] + (rast(d) - .5) * s * 2, i[1] + (rast(d) - .5) * s * 2, i[2] + (rast(d) - .5) * s * 2]); d.mermiler.push({ p: [u.poz[0] + i[0] * 6, u.poz[1] + i[1] * 6, u.poz[2] + i[2] * 6], v: [u.v[0] + y[0] * A.mermiHiz, u.v[1] + y[1] * A.mermiHiz, u.v[2] + y[2] * A.mermiHiz], t: 0, kim: kim }); d.olay.push({ tur: "ates", kim: kim }); }
  function vur(d, kim, h, poz, nere) { nere = nere || poz; var n1 = fark(nere, poz), nb = boy(n1); if (nb > 5) nere = [poz[0] + n1[0] / nb * 5, poz[1] + n1[1] / nb * 5, poz[2] + n1[2] / nb * 5]; if (d.can[kim] <= 0) return; if (kok.HASAR) kok.HASAR.vur(kim === "oy" ? d.oy : d.ra, h / 100, nere); if (kim === "oy") d.vuran = h > 30 ? "fuze" : "top"; var kp = 0; if (kim === "oy" && h > 30 && d.can.oy <= h && !d.oy.kopuk) { var q1 = F.dondur(d.oy.q, [1, 0, 0]), q3 = F.dondur(d.oy.q, [0, 0, 1]), e1 = fark(nere, d.oy.poz), xx = e1[0] * q1[0] + e1[1] * q1[1] + e1[2] * q1[2], zz = e1[0] * q3[0] + e1[1] * q3[1] + e1[2] * q3[2]; if (Math.abs(xx) > 0.3 && Math.abs(xx) > Math.abs(zz) * 0.8) kp = xx > 0 ? 1 : -1; }
    if (kp) { d.oy.kopuk = kp; d.oy.kopO = 0.5; d.can.oy = A.kopCan; if (kok.HASAR) { kok.HASAR.boz(d.oy, kp > 0 ? "sag" : "sol", 1); d.oy.hp.haber.push({ p: "koptu", kat: 9 }); } } else
    d.can[kim] = Math.max(0, d.can[kim] - h); d.olay.push({ tur: d.can[kim] <= 0 ? "dustu" : "isabet", kim: kim, poz: poz.slice(), nere: nere.slice(), h: h }); if (d.can[kim] <= 0) { var u = kim === "oy" ? d.oy : d.ra; u.itki = 0; u.yakit = 0; u.kontrolYok = 1; if (h > 30) { u.kopO = 1; var sg = F.dondur(u.q, [1, 0, 0]); u.kopuk = (nere[0] - u.poz[0]) * sg[0] + (nere[1] - u.poz[1]) * sg[1] + (nere[2] - u.poz[2]) * sg[2] >= 0 ? 1 : -1; } if (kim === "ra") d.vuruldu = d.zaman; } }

  /* RAKIP PILOT: arazi > fuzeden kacma > durum. Oyuncuyu "te" saniye gec gorur; bu surede ne yaptigini bilmez, duz gittigini sanir.
     savun = oyuncu arkada: sert kir · dalis = kurtulamadi, dalip kop · kafa = karsi karsiya · kovala = arkana gecmeye calisir · nefes = yoruldu, gevsek ucar */
  function gorulen(d, B, te) {
    var y = d.oy, H = B.hat; if (!H.length || d.zaman - H[H.length - 1].t >= 0.1) H.push({ t: d.zaman, p: y.poz.slice(), v: y.v.slice(), i: ileri(y) }); while (H.length > 1 && H[1].t <= d.zaman - te) H.shift();
    var k = H[0], z = d.zaman - k.t; return { poz: [k.p[0] + k.v[0] * z, k.p[1] + k.v[1] * z, k.p[2] + k.v[2] * z], v: k.v, i: k.i };
  }
  function rakip(d, dt, zemin) {
    if (kok.KARAR && kok.KARAR.acikMi()) return kok.KARAR.ucur(d, dt, zemin, atesEt);   /* yeni pilot: pilot-zeka.js; kapaliysa asagidaki eski duzen */
    var P = DZ[d.duzey], B = d.bey, u = d.ra, y = gorulen(d, B, P.te), D = fark(y.poz, u.poz), m = boy(D), bd = birim(D), i, yon, tam = (P.g - 1) / (F.UCAK.gAzami - 1), enCok = tam, V = boy(u.v), gaz = V < 235 ? 0.95 : 0.62, alt = 0;
    for (i = 0; i <= 6; i += 1.5) alt = Math.max(alt, zemin(u.poz[0] + u.v[0] * i, u.poz[2] + u.v[2] * i));
    var kacis = d.fuzeler.filter(function (f) { return f.hedef === "ra" && !f.kor && boy(fark(f.p, u.poz)) < 3500; })[0], yer = u.poz[1] - alt, bir = ileri(u);
    var aR = Math.acos(kis(nok(bir, bd), -1, 1)), aO = Math.acos(kis(-nok(y.i, bd), -1, 1)), eski = d.kip; B.t += dt; if (B.dalis > 0) B.dalis -= dt; if (B.ters > 0) B.ters -= dt;
    /* EGITIM dusmani: duz ucar ya da 2,5 g ile genis daire cizer (yalniz egitimin ilk iki adimi) */
    if (d.ders && yer > 500) { var dy = kis((d.dersYuk - u.poz[1]) / 300 - u.v[1] / 60, -0.5, 0.9), hz = Math.hypot(u.v[0], u.v[2]) || 1, vx = u.v[0] / hz, vz = u.v[2] / hz, sg = d.ders === "don" ? 0.9 * B.yn : 0; d.kip = "ders"; var gd = yonelt(u, birim([vx - vz * sg, dy, vz + vx * sg]), d.ders === "don" ? 0.24 : 0.12); gd.gaz = kis(0.5 + (175 - V) * 0.05, 0.05, 1); return gd; }
    if (yer + Math.min(0, u.v[1]) * 6 < 320) { yon = birim([u.v[0], Math.abs(V) * 0.55, u.v[2]]); enCok = 0.7; gaz = 1; d.kip = "yuksel"; B.dalis = 0; }
    else if (kacis) { var L = birim(fark(kacis.p, u.poz)), s = d.tur ? 1 : -1; yon = birim([L[2] * s, 0.05, -L[0] * s]); enCok = Math.min(1, tam + 0.15); gaz = 1; d.kip = "kac"; }
    else if (d.kacar) { yon = birim([-bd[0], 0.06, -bd[2]]); enCok = 0.6; gaz = 1; d.kip = "kacar"; }   /* suresi doldu: uzaklasir, hala vurulabilir */
    else if (d.duzey > 1 && P.fz && m < (B.acil > 0 ? 4000 : 2300) && !d.oy.yerde && d.can.oy > 0 && !d.cekil && (B.acil > 0 || d.zaman - (d.sonSal || 0) > 11)) {   /* 11 sn saldiramadi: kisir daireyi birakir, 1,5 km acilir, donup yeniden saldirir */
      if (!(B.acil > 0)) B.acil = 9; B.acil -= dt; if (m > 1700 && B.acil < 6) B.acil = 0; if (B.acil <= 0) d.sonSal = d.zaman - 6; yon = birim([-bd[0], 0.08, -bd[2]]); enCok = Math.min(1, tam + 0.1); gaz = 1; d.kip = "acil"; }
    else if (m < A.gorus && !d.oy.yerde && d.can.oy > 0 && !d.cekil) {
      var tehdit = (eski === "savun" ? aO < 0.95 : aO < 0.6) && aR > 1.5 && m < (eski === "savun" ? 2300 : 1900), karsi = aR < 0.8 && aO < 0.8, on = onleme(u, y); var Vd = d.duzey < 3 ? 215 : 238; gaz = V > Vd + 17 ? 0.15 : V > Vd ? 0.7 : 1;   /* donus en iyi 230-240 m/s'de: hizli kacip uzaklasmaz, yakinda dovusur */
      if (B.dalis > 0) { d.kip = "dalis"; yon = birim([-bd[0], -0.62, -bd[2]]); gaz = 1; }   /* burnu asagi, oyuncudan uzaga: hiz kazanip kopar */
      else if (tehdit) {
        if (eski !== "savun") { B.t = 0; B.yn = nok(bd, F.dondur(u.q, [1, 0, 0])) >= 0 ? 1 : -1; } d.kip = "savun"; B.sav = (B.sav || 0) + dt;
        if (B.t > 9) { B.t = 0; B.ters = 2.4; B.yn = -B.yn; }                       /* 9 sn ayni daire: yonunu degistir */
        if (B.sav > 15 && yer > 2200 && d.duzey > 2) { B.sav = 0; B.dalis = 5; }
        if (B.ters > 0 || d.duzey < 4) yon = birim([bir[0] - bir[2] * B.yn * 1.2, 0.05, bir[2] + bir[0] * B.yn * 1.2]); else yon = birim([bd[0], kis(bd[1], -0.25, 0.25), bd[2]]);   /* saldirana dogru sert kir; acemi ve orta pilot yatay daire cizer (tirmanip kacmaz) */
      } else {
        B.sav = Math.max(0, (B.sav || 0) - dt * 0.7);
        if (aR > 0.5 && d.duzey > 1 && (m > 1800 || m > 900 && d.zaman - (d.sonSal || 0) > 7)) enCok = Math.max(enCok, 0.68);   /* uzakta oyuncuya geri donerken 6 g: 8 km oteye surunup gitmez */
        if (karsi && m > 650) { d.kip = "kafa"; var ya = kis(220 / m, 0, 0.3); yon = birim([bd[0] - bd[2] * ya * B.yn, bd[1], bd[2] + bd[0] * ya * B.yn]); if (P.kafa && m < 1400) yon = on.yon; }   /* yanindan gecer, carpismaz */
        else if (m < 260) { d.kip = "gecis"; yon = birim([u.v[0], V * 0.25, u.v[2]]); }
        else { d.kip = "kovala"; var vy = birim(y.v), geri = m < 1500 && aR < 1 ? kis((m - 300) / 1200, 0, 1) * 250 : 0;   /* yakinda geri takip: disari tasmaz */
          yon = B.seri > 0 || aR < 0.2 && m < A.botMenzil * 1.3 ? on.yon : m < 2200 && !geri ? on.yon : birim([D[0] - vy[0] * geri, D[1] - vy[1] * geri, D[2] - vy[2] * geri]); }
        var Vh = kis(boy(y.v) + kis((m - 450) * 0.07, -25, 70), 180, Math.max([0, 215, 230, 262, 310, 350][d.duzey], aR < 0.35 && aO > 2.2 && m > 380 ? Math.min(boy(y.v) + 45, 330) : 0)); gaz = V > Vh + 20 ? 0.05 : V > Vh ? 0.35 : 1;   /* oyuncunun hizina uyar: duz kacana da yetisir */
      }
      if (yer < 900 && d.kip !== "dalis") yon = birim([yon[0], Math.max(yon[1], (900 - yer) / 900 * 0.3), yon[2]]);   /* alcakta burnunu asagi vermez */
      if (d.duzey < 4 && u.poz[1] - alt > 2400 && d.kip !== "dalis") yon = birim([yon[0], yon[1] - kis((u.poz[1] - alt - 2400) / 1500, 0, 1) * 0.35, yon[2]]);   /* acemi ve orta pilot alcak irtifada kalir (oyun karari): kalin havada iki ucak da iyi doner, sehir ve Bogaz gorunur */
      if (P.duz && d.can.ra > 0 && d.zaman - (d.sonSal || 0) < 9 && m < 2500 && d.kip !== "dalis" && d.zaman % P.duz[0] > P.duz[0] - P.duz[1]) { enCok = Math.min(enCok, 0.14); d.kip = "nefes"; }   /* pilot yorulur: oyuncuya atis firsati */
      /* top: nisan hatasi yavasca gezer; saldirinin ilk serisi ve iki isabet serisinin arasi 12-25 m yana gider: once izleri gorursun */
      /* nisan oturmasi: arkanda durup sen duz uctukca nisani 10 sn icinde duzelir; sert donus (2,5 g ustu) hemen bozar */
      if (m < A.botMenzil * 1.3 && aR < 0.35 && aO > 2.2 && Math.abs(d.oy.nz) < 2.5) B.otur = Math.min(10, (B.otur || 0) + dt); else B.otur = Math.max(0, (B.otur || 0) - dt * (Math.abs(d.oy.nz) >= 2.5 ? 8 : 1)); var hk = P.ha * (1 - 0.085 * B.otur);
      var hx = hk * Math.sin(d.zaman * 0.83 + d.faz), hy = hk * 0.6 * Math.sin(d.zaman * 1.17 + d.faz * 2), nis = Math.acos(kis(nok(bir, on.yon), -1, 1)), ates = d.kip === "kovala" || (d.kip === "kafa" && P.kafa);
      if (ates && m < A.botMenzil * 1.6 && aR < 0.5) { var ofs = B.uyari ? kis(18 / m, 0.02, 0.06) * B.yn : 0; ofs += hx; var c = yon; yon = birim([c[0] - c[2] * ofs, c[1] + hy, c[2] + c[0] * ofs]); nis = Math.acos(kis(nok(bir, yon), -1, 1)); }
      d.botDur -= dt; if (d.zaman - B.sonSeri > 9) B.uyari = true;
      if (d.botSeri > 0) { d.botSeri -= dt; if ((d.bek.ra -= dt) <= 0) { d.bek.ra = A.mermiAra * 1.6; atesEt(d, u, "ra"); } if (d.botSeri <= 0) { d.botDur = Math.max(1.1, P.ar * 0.5); B.sonSeri = d.zaman; if (!B.uyari) B.sonIs = d.zaman; B.uyari = d.zaman - B.sonIs < P.ar; } }
      else if (ates && P.se && d.botDur <= 0 && d.sav > P.ilk && nis < A.botAtesAci * 0.7 && aR < 0.3 && m < A.botMenzil && m > 120) { d.botSeri = P.se; d.sonSal = d.zaman; }
      B.seri = d.botSeri;
    } else { d.botSeri = 0; var a = Math.atan2(u.poz[2] - D0[1], u.poz[0] - D0[0]) + 0.5, wx = D0[0] + Math.cos(a) * D0[2], wz = D0[1] + Math.sin(a) * D0[2]; yon = birim([wx - u.poz[0], (d.yk - u.poz[1]) * 0.8, wz - u.poz[2]]); enCok = 0.3; d.kip = "devriye"; }
    var g = yonelt(u, yon, enCok); g.gaz = gaz; return g;
  }
  /* rakibin tuzakla kurtulma olasiligi: uzaktan ve onden atilan fuze kolay saptirilir, yakindan ve arkadan atilan zor (oyun karari) */
  function sans(d) { var D = fark(d.ra.poz, d.oy.poz), arka = nok(ileri(d.ra), birim(D)); return d.raTuzak <= 0 ? 0.1 : kis(DZ[d.duzey].far + (d.kip === "nefes" ? -0.25 : 0) + (boy(D) - 1800) / 2400 * 0.8 + (arka < 0 ? 0.15 : 0), 0.1, 0.9); }
  function fuzeAt(d) {
    if (d.fuze <= 0 || d.kilit < 1 || d.can.oy <= 0) return false; d.fuze--; var u = d.oy, i = ileri(u), raf = F.dondur(u.q, (A.raf && A.raf[d.fuze]) || [0, -1.5, -5]);
    d.fuzeler.push({ no: d.fuze, p: [u.poz[0] + raf[0], u.poz[1] + raf[1], u.poz[2] + raf[2]], v: [u.v[0] + i[0] * 20, u.v[1] + i[1] * 20, u.v[2] + i[2] * 20], t: 0, hedef: "ra", yon: i, denendi: !!(d.hd && d.hd.hafif), sans: d.hd && d.hd.hafif ? 0 : sans(d), hd: d.hd && d.hd.hafif ? d.hd : null }); d.tur = rast(d) > .5 ? 1 : 0; d.kilit = 0; d.olay.push({ tur: "fuze" }); return true;
  }
  /* sapan fuze: arkada kalan isildaga doner ve onun yaninda patlar */
  function sapit(d, f, u) { f.kor = true; f.t = Math.max(f.t, A.fuzeOmur - 4); f.yem = { poz: [u.poz[0], u.poz[1] - 3, u.poz[2]], v: u.v.slice() }; if (f.hedef === "oy") { d.kacis = (d.kacis || 0) + 1; d.olay.push({ tur: "kacti", nasil: "tuzak" }); } }
  /* isi tuzagi: gelen fuzeleri buyuk olasilikla saptirir */
  function tuzakAt(d) {
    if (d.tuzak <= 0 || d.tuzakT > 0 || d.can.oy <= 0) return false; d.tuzak--; d.tuzakT = 0.7; var Z = d.kolay ? A.kolay : A.gercek; d.olay.push({ tur: "aldatma", kim: "oy", poz: d.oy.poz.slice() });
    d.fuzeler.forEach(function (f) { if (f.hedef === "oy" && !f.kor && boy(fark(d.oy.poz, f.p)) < 4000 && rast(d) < (d.tuzakP || Z.tuzak)) sapit(d, f, d.oy); }); return true;
  }
  /* HEDEF SECIMI: burna en yakin olan (uzaklik az etkili); secili hedef biraz kayrilir ki kilit oynamasin. Hafif hedef yoksa hep rakip ucak */
  function hedefSec(d) {
    var r = d.ra, L = d.hafif, u = d.oy, i = ileri(u), en = 1e9, sec = null, bak = function (h) { var D = fark(h.poz, u.poz), m = boy(D), p = Math.acos(kis(nok(i, birim(D)), -1, 1)) + m / 9000 - (h === d.hd ? 0.12 : 0); if (h.hafif && d.fuzeler.some(function (f) { return f.hd === h && !f.kor; })) p += 0.7;   /* fuzesi yolda olan hedef sirasini oteki hedefe verir */ if (p < en) { en = p; sec = h; } };
    if (!L || !L.length) sec = r; else { if (d.can.ra > 0 && !r.kaza) bak(r); for (var j = 0; j < L.length; j++) if (L[j].can > 0) bak(L[j]); sec = sec || r; }
    if (sec !== d.hd) { d.hd = sec; d.kilit = 0; d.kilitK = 0; } return sec;
  }
  /* gelen fuzenin varis suresi: motoru yanarken hizlanir, sonra yavaslar. Yalniz o anki hiza bolmek 5 sn'lik fuzeyi 13 sn gosteriyordu */
  function varis(x, yak, S, t, ym, iv, sur, tavan) { var s = S, T = 0, c; while (x > 0 && T < 30) { s += (t < ym ? (s > tavan ? 0 : iv) : -(sur || 0) * s * s) * 0.1; c = yak + s - S; if (c < 30 && t >= ym) return 99; if (c > 0 && c * 0.1 >= x) return T + x / c; x -= c * 0.1; t += 0.1; T += 0.1; } return T >= 30 ? 99 : T; }
  function adim(d, gi, dt, zemin, su) {
    d.zaman += dt; d.tuzakT -= dt; if (d.dolum && d.fuze < A.fuzeSay && d.can.oy > 0 && (d.dolT = (d.dolT || 0) + dt) > d.dolum) { d.dolT = 0; d.fuze++; } var u = d.oy, r = d.ra, i, k, Z = d.kolay ? A.kolay : A.gercek;
    if (gi.ates && d.can.oy > 0 && !u.kaza && !u.yerde && d.mermi.oy > 0) { if ((d.bek.oy -= dt) <= 0) { d.bek.oy = A.mermiAra; d.mermi.oy--; atesEt(d, u, "oy"); } } else d.bek.oy = 0;
    if (!r.kaza) { var g = d.can.ra > 0 ? rakip(d, dt, zemin) : { pitch: 0.05, roll: 0.45, gaz: 0 }; g.su = su; g.vurul = d.can.ra <= 0; F.adim(r, g, dt, zemin); if (r.kaza) d.olay.push({ tur: "yereDustu", kim: "ra", poz: r.poz.slice(), su: r.kaza === "denize" }); if (r.kaza && d.can.ra > 0) { d.can.ra = 0; d.vuruldu = d.zaman; d.olay.push({ tur: "dustu", kim: "ra", kendi: true, poz: r.poz.slice() }); } }
    /* kilit: burnun onundeki hedefe */
    var hdS = hedefSec(d), hdV = hdS.hafif ? hdS.can > 0 : d.can.ra > 0, mR = boy(fark(r.poz, u.poz)), D = fark(hdS.poz, u.poz), m = boy(D), aci = Math.acos(kis(nok(ileri(u), birim(D)), -1, 1));
    d.mesafe = m; d.aci = aci; d.nisanda = hdV && m < A.topMenzil && Math.acos(kis(nok(ileri(u), onleme(u, hdS).yon), -1, 1)) < A.yardim * (d.kolay ? 1 + 1.67 * kis((900 - m) / 600, 0, 1) : 1);   /* kolay kip: 900 m'de 1,5 derece, 300 m'de 4 (oyun karari) */
    /* rakibin fuzesi: kafa kafayayken kolay duzeylerde atmaz */ var Pf = DZ[d.duzey], kf = d.kip === "kafa" && !Pf.kafa && !Pf.kfz;
    if (mR < 6500 && d.can.ra > 0 && d.can.oy > 0 && !u.yerde && !u.kaza && !d.cekil) { d.sav += dt * (d.havaR || 1);   /* havaR: oyuncu bulutun icindeyken dusman da gec nisan alir */ d.sonFuze -= dt; var yv = d.fuzeler.some(function (f) { return f.hedef === "oy"; });
      if (Pf.fz && !kf && !(kok.KARAR && kok.KARAR.acikMi() && !(d.kz && d.kz.fuzeIzni)) && d.sav > Pf.ilk && d.sonFuze <= 0 && !yv && mR < 5500 && nok(ileri(r), birim(fark(u.poz, r.poz))) > 0.77) { var ri = ileri(r), fh = Math.max(470, boy(u.v) + Z.fark), vs = mR / Math.max(60, fh - nok(u.v, birim(fark(u.poz, r.poz)))); if (vs > Z.sn[0] && vs < Z.sn[1]) { d.sonSal = d.zaman; d.sonFuze = Pf.fz[0] + rast(d) * (Pf.fz[1] - Pf.fz[0]); d.fuzeler.push({ no: 2, p: [r.poz[0] + ri[0] * 5, r.poz[1] - 1, r.poz[2] + ri[2] * 5], v: [r.v[0] + ri[0] * 20, r.v[1] + ri[1] * 20, r.v[2] + ri[2] * 20], t: 0, hedef: "oy", yon: ri, denendi: true, hiz: fh }); d.olay.push({ tur: "fuze", kim: "ra", poz: r.poz.slice() }); } } } var uygun = hdV && d.fuze > 0 && !u.yerde && aci < A.kilitAci && m < A.kilitMenzil * (d.havaM || 1) && m > A.kilitEnAz; d.kilitK = uygun ? 0.45 : (d.kilitK || 0) - dt; if (!(d.kilit >= 1 && !uygun && d.kilitK > 0 && hdV && d.fuze > 0)) d.kilit = kis(d.kilit + (uygun ? dt / A.kilitSure * (d.havaK || 1) : -dt * 2), 0, 1);   /* kilit, hedef halkadan kaydiktan 0,45 sn sonra duser: yazi varken F calisir */
    for (k = d.mermiler.length - 1; k >= 0; k--) {
      var b = d.mermiler[k], h = b.kim === "oy" ? r : u, hk = b.kim === "oy" ? "ra" : "oy", e = [b.p[0], b.p[1], b.p[2]]; b.t += dt; b.v[1] -= 9.8 * dt; for (i = 0; i < 3; i++) b.p[i] += b.v[i] * dt;
      /* en yakin gecis: goreli dogru parcasi */
      var ge = fark(e, h.poz), gv = [(b.v[0] - h.v[0]) * dt, (b.v[1] - h.v[1]) * dt, (b.v[2] - h.v[2]) * dt], t = kis(-nok(ge, gv) / (nok(gv, gv) || 1), 0, 1), en = boy([ge[0] + gv[0] * t, ge[1] + gv[1] * t, ge[2] + gv[2] * t]);
      var hafV = false; if (b.kim === "oy" && d.hafif) for (i = 0; i < d.hafif.length && !hafV; i++) { var hh = d.hafif[i]; if (hh.can <= 0) continue; var g1 = fark(e, hh.poz), g2 = [(b.v[0] - hh.v[0]) * dt, (b.v[1] - hh.v[1]) * dt, (b.v[2] - hh.v[2]) * dt], t1 = kis(-nok(g1, g2) / (nok(g2, g2) || 1), 0, 1); if (boy([g1[0] + g2[0] * t1, g1[1] + g2[1] * t1, g1[2] + g2[2] * t1]) < A.mermiCap) { hh.can -= A.mermiHasar; hafV = true; d.olay.push({ tur: "hafifVurus", poz: hh.poz.slice(), v: hh.v.slice() }); } } if (hafV) { d.mermiler.splice(k, 1); continue; }
      if (en < (b.kim === "oy" ? A.mermiCap : 6) && d.can[hk] > 0) { vur(d, hk, b.kim === "oy" ? A.mermiHasar : Z.topHasar * d.zor, h.poz, [h.poz[0] + ge[0] + gv[0] * t, h.poz[1] + ge[1] + gv[1] * t, h.poz[2] + ge[2] + gv[2] * t]); d.mermiler.splice(k, 1); }
      else if (hk === "oy" && en < 150 && !b.uzak && !b.yerden && !(d.zaman - d.yakT < 0.6) && d.can.oy > 0) { b.uzak = 1; d.yakT = d.zaman; d.olay.push({ tur: "yakindan", m: en }); }
      else if (hk === "oy" && en < 70 && !b.gecti && d.can.oy > 0) { b.gecti = 1; d.atesT = d.zaman; d.olay.push({ tur: "siyirdi", m: en }); }
      else if (b.t > (b.om || A.mermiOmur) || b.p[1] < zemin(b.p[0], b.p[2])) { if (b.t <= (b.om || A.mermiOmur)) d.olay.push({ tur: "yereMermi", poz: b.p.slice() }); d.mermiler.splice(k, 1); }
    }
    d.gelen = null; for (k = d.fuzeler.length - 1; k >= 0; k--) {
      var f = d.fuzeler[k]; if (f.yem) { var ys = 1 / (1 + 0.0155 * boy(f.yem.v) * dt); for (i = 0; i < 3; i++) f.yem.v[i] *= ys; f.yem.v[1] -= 9.8 * dt; for (i = 0; i < 3; i++) f.yem.poz[i] += f.yem.v[i] * dt; }
      var S = boy(f.v), dus = f.hedef === "oy", hd = f.yem || (dus ? u : f.hd || r), G1 = dus ? Z.g : A.fuzeG; f.t += dt; var L = fark(hd.poz, f.p), lm = boy(L), gV = fark(hd.v, f.v), yak = -nok(L, gV) / (lm || 1);
      if ((!f.kor || f.yem) && f.t > 0.35) { /* oransal gudum: a = 4 * Vyak * (gorus cizgisi donus hizi) */
        var om = [(L[1] * gV[2] - L[2] * gV[1]) / (lm * lm), (L[2] * gV[0] - L[0] * gV[2]) / (lm * lm), (L[0] * gV[1] - L[1] * gV[0]) / (lm * lm)], y = birim(f.v), ac = [(om[1] * y[2] - om[2] * y[1]) * 4 * Math.max(yak, 200), (om[2] * y[0] - om[0] * y[2]) * 4 * Math.max(yak, 200) + 9.8, (om[0] * y[1] - om[1] * y[0]) * 4 * Math.max(yak, 200)], am = boy(ac), sn = G1 * 9.8 / Math.max(am, G1 * 9.8); for (i = 0; i < 3; i++) f.v[i] += ac[i] * sn * dt;
        if (!f.denendi && lm < 1400) { f.denendi = true; if (rast(d) < f.sans) { sapit(d, f, r); d.raTuzak--; d.olay.push({ tur: "aldatma", poz: r.poz.slice() }); } }
      }
      var yy = birim(f.v), ym = dus ? Z.yanma : A.fuzeYanma, iv = f.t < ym ? A.fuzeIvme : -(dus ? Z.sur : 0.00022) * S * S; if (S > (dus ? f.hiz || 560 : A.fuzeAzami) && iv > 0) iv = 0; if (dus && !f.kor) { f.sn = varis(lm, yak, S, f.t, ym, A.fuzeIvme, Z.sur, f.hiz || 560); if (!d.gelen || f.sn < d.gelen.sn || f.sn === d.gelen.sn && lm < d.gelen.m) d.gelen = { sn: f.sn, m: lm, poz: f.p }; } /* 87: ilk varacak fuze (esitse yakini); poz fuzenin kendi dizisi, ekran onu taniyip ikinci ok cizmez */ if (dus && !f.kor && f.t > 2 && yak < -40) { f.kor = true; f.t = Math.max(f.t, A.fuzeOmur - 2); d.kacis = (d.kacis || 0) + 1; d.olay.push({ tur: "kacti", nasil: "manevra", m: lm }); }   /* yanindan gecti: donup bir daha gelmez */ for (i = 0; i < 3; i++) { f.v[i] += yy[i] * iv * dt; f.p[i] += f.v[i] * dt; } f.v[1] -= f.kor ? 9.8 * dt : 0; f.yon = yy; f.yanik = f.t < ym;
      if (f.hd && f.hd.can <= 0) f.kor = true; if (f.hd && !f.kor && lm < A.fuzeCap + S * dt) { f.hd.can -= A.fuzeHasar; d.olay.push({ tur: "hafifVurus", poz: f.hd.poz.slice(), v: f.hd.v.slice(), fuze: true }); d.fuzeler.splice(k, 1); continue; }
      if (lm < (dus ? 9 : A.fuzeCap) + S * dt && !f.kor && d.can[f.hedef] > 0) { vur(d, f.hedef, dus ? Z.hasar : A.fuzeHasar, hd.poz, f.p); if (dus) d.olay.push({ tur: "fuzeBitti", poz: f.p.slice() }); d.fuzeler.splice(k, 1); }
      else if (f.yem && lm < 12 + S * dt || f.t > A.fuzeOmur || f.p[1] < zemin(f.p[0], f.p[2])) { if (dus && !f.kor && d.can.oy > 0) { d.kacis = (d.kacis || 0) + 1; d.olay.push({ tur: "kacti", nasil: "arazi", m: 9999 }); }   /* tepeye carpti ya da yakiti bitti */ d.olay.push({ tur: "fuzeBitti", poz: f.p.slice() }); d.fuzeler.splice(k, 1); }
    }
    return d;
  }
  kok.SAVAS = { A: A, DZ: DZ, rakip: rakip, yeni: yeni, yeniRakip: yeniRakip, adim: adim, vur: vur, sans: sans, fuzeAt: fuzeAt, tuzakAt: tuzakAt, onleme: onleme, yonelt: yonelt, govdede: govdede, ileri: ileri, boy: boy, fark: fark, birim: birim };
})(typeof window !== "undefined" ? window : this);
