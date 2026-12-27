/* RAKIP PILOTUN ZIHNI (DOM'suz, sinanabilir). window.KARAR. SAVAS'tan once yuklenir, sayilarini SAVAS'tan calisirken okur.
   DUZEN: algi (gorebildigi kadar) -> davranis agaci (oncelikli dallar, dal icinde puan) -> tek davranis -> kol.
     guvenlik > fuze > emir > beden > savunma > arama > saldiri > hazirlik
   Bir davranis eklemek: KARAR.ekle({ad, dal, kip, kosul: [...], puan, yap, neden}). Baska yeri degistirmek gerekmez.
   ADALET: ayni UCUS.adim, ayni 9 g tavani; oyuncuyu ancak goruyorsa ve te saniye gec bilir; arkasi, arazi ve bulut kordur; once isaret verir, sonra atar.
   Hava dovusu kurallari: BOT-ZEKA-ARASTIRMA.md (kose hizi, on/saf/geri takip, yuksek ve alcak yo-yo, kirilma, savunma sarmali, enerji payi). Sayilar oyun karari. */
(function (kok) {
  "use strict";
  var AY = {
    acik: true, gunluk: false,                       /* acik: false = eski pilot. gunluk yayinda kapali */
    taban: 150, guvenli: 420,                        /* m: delinmeyen taban ve ustunde kalinan yukseklik */
    kor: 150 * Math.PI / 180, gorus: 9000,           /* burundan 150 dereceden fazlasi arkasi: goremez */
    kare: 0.012,                                     /* sn: iki dusunme arasi en az */
    enAz: 1.25, dkKarar: 18, bakis: 0.1, hatirla: 14,           /* sn: iki karar arasi, goz kirpma araligi, son yeri unutma */
    isaret: 1.3, isaretOmur: 14,                     /* sn: isaretten atisa en az sure, isaretin gecerligi */
    izSn: 1.3, izYan: 30, izEnCok: 105,               /* uyari serisi: mermi oyuncuya en cok bu kadar sn'de varir (omru 1,5 sn), 30 m yanini hedefler; tahmini gecis izEnCok m'den genisse atmaz (oyun 150 m'ye kadar gecisi duyurur) */
    yorulma: [0, 6, 8, 13, 99, 99],                  /* sn: duzeye gore 4 g ustunde bu kadar cekince yorulur */
    ilkFuze: 3.5,                                    /* sn: 1-3. duzey sahneye cikinca ilk fuzesine kadar en az (eski pilotta 3) */
    caresizSn: 14,                                   /* sn: bu kadar saldiramayan pilot kacmayi birakip oyuncuya doner */
    gecisAra: 20, gosterSn: 2.5,                     /* sn: iki "yanindan gec, onune cik" arasi, oyuncunun onunde duz kalinan sure */
    kirSn: 4.5, kirAra: 9,                           /* sn: kacarken arkadan kilitlenince kirilma suresi ve iki kirilma arasi */
    ucusPay: 1.4,                                    /* sn: acemi ve orta pilot arkadan fuzeyi bu kadar daha uzaktan atar (onden 1,5 kati, yandan 0,3): oyuncuya kacacak zaman kalir */
    yaraSn: 18,                                      /* sn: fuzeden yara alan oyuncuya yeni fuze atmadan once */
    kacSn: 7, geriSn: 14,                            /* sn: kurtulamayan pilotun kacis denemesi ve geri donup dovustugu sure */
    vedaSn: 16,                                      /* sn: suresi dolan pilot en cok bu kadar son bir saldiri kollar, sonra eve doner */
    kapasite: 2, izinSn: 26,                         /* ayni anda saldiran, bir pilotun sirayi en cok tutmasi */
    fuzeAra: [0, 99, 11, 11, 12, 9],                 /* sn: duzeye gore iki fuze arasi en az (savas.js beklemesinin ustune); arada top ve yer kapma */
    kose: 232                                        /* m/sn: en iyi donus hizi (savas.js'teki 230-240 olcusu) */
  };
  /* KISILIKLER: yalniz tercih degisir. Guc, gorus ve tepki DUZEY'den gelir, kisilikten degil. agirlik: davranis puanini carpar */
  var KISI = {
    temkinli: { ad: "temkinli", ara: 1.25, mesafe: 2300, yakin: 1.4, tehdit: 1.25, bekle: 1.15, goze: 2300, agirlik: { kop: 1.7, ayril: 2.4, yerKap: 1.7, tirmanDon: 0.7, dalDon: 0.6, sarmal: 1.2, kafa: 0.3, topTakip: 0.55, makas: 0.5, alcakYoyo: 0.6, yuksekYoyo: 0.9, yandanGec: 1.5 } },
    saldirgan: { ad: "saldirgan", ara: 0.85, mesafe: 1050, yakin: 0.75, tehdit: 0.75, bekle: 0.85, goze: 1200, agirlik: { kop: 0.5, ayril: 0.55, topTakip: 1.7, kafa: 1.8, makas: 1.6, alcakYoyo: 1.35, yuksekYoyo: 0.6, tirmanDon: 0.5, dalDon: 0.5, yerKap: 0.75, toplan: 0.7, yandanGec: 0.6 } },
    usta: { ad: "usta", ara: 1, mesafe: 1550, yakin: 1, tehdit: 1, bekle: 1, goze: 1600, agirlik: { yuksekYoyo: 2.6, alcakYoyo: 1.8, geriTakip: 1.5, tirmanDon: 2.4, dalDon: 2.2, makas: 1.2, kafa: 0.8, kir: 0.9 } }
  };
  var KISI_AD = ["temkinli", "saldirgan", "usta"];

  /* ---- kucuk isler ---- */
  var kis = function (x, a, b) { return x < a ? a : x > b ? b : x; };
  var fark = function (a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; };
  var boy = function (a) { return Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]); };
  var nok = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; };
  var birim = function (a) { var n = boy(a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
  var aci = function (a, b) { return Math.acos(kis(nok(a, b), -1, 1)); };
  var ileri = function (u) { return kok.SAVAS.ileri(u); };
  var yuzde = function (x) { return "%" + Math.round(x); };
  function zar(H) { H.r = (H.r * 48271) % 2147483647; return H.r / 2147483647; }   /* kendi zari: savasin zar sirasini bozmaz */
  /* yatay duzlemde saga cevrilmis yon (o: + sag) */
  function yanaCevir(v, o, dik) { return birim([v[0] - v[2] * o, dik, v[2] + v[0] * o]); }

  /* ---- HAFIZA: her yeni pilotta bastan ---- */
  function hafiza(d) {
    var H = d.kzH; if (H && H.ra === d.ra) return H;
    var no = (d.kzNo === undefined ? Math.floor(d.faz * 477) % 3 : d.kzNo) + 1; d.kzNo = no;   /* arka arkaya gelen pilotlar ayni huyda olmaz */
    H = d.kzH = { ra: d.ra, r: Math.floor(d.faz * 3e8) % 2147483646 + 1, K: kok.ANIM && d.karK ? kok.ANIM.huy(KISI[d.karK], d.karK) : KISI[d.karK] || KISI[KISI_AD[no % 3]], iz: [], bakT: 0, yerT: 0, hatT: 0, hat: true, alt: 0, fz: [], bil: null, yn: d.bey.yn || 1,
      dav: null, t: 0, kararT: 0, son: {}, kapali: {}, donY: 0, donT: -9, savun: 0, yor: 0, birik: 0, kol: null, niyetT: -99, salla: 0, gecT: -99, geriT: -99, fuzS: -99, kirT: -99, bos: 0, fuzeT: -99, onFuze: d.sonFuze, otur: 0, oyI: [0, 0, 0], nisO: null, nisH: [0, 0, 0], ek: [0, 0, 0], gunluk: [] };
    d.kz = { ad: "yaklas", kip: "devriye", sinif: "", kisilik: H.K.ad, fuzeIzni: false, topIzni: false, neden: "" };
    return H;
  }

  /* ---- ALGI: pilot yalniz gozunun gordugunu, gec bilir ---- */
  function gorurMu(d, H, u, zemin) {
    var y = d.oy, D = fark(y.poz, u.poz), m = boy(D); if (m > AY.gorus) return false;
    if (nok(ileri(u), D) / (m || 1) < Math.cos(AY.kor)) return false;
    if (d.zaman >= H.hatT) { H.hatT = d.zaman + 0.4; H.hat = true;
      for (var i = 1; i < 8 && H.hat; i++) { var k = i / 8; if (u.poz[1] + D[1] * k < zemin(u.poz[0] + D[0] * k, u.poz[2] + D[2] * k)) H.hat = false; }
      if (H.hat && d.engel && d.engel(u.poz, y.poz)) H.hat = false; }   /* d.engel: bulut ve bina (dunya.js verir, yoksa bakilmaz) */
    return H.hat;
  }
  function gozle(d, H, P, u, zemin) {
    if (d.zaman >= H.bakT) { H.bakT = d.zaman + AY.bakis; H.gorur = gorurMu(d, H, u, zemin); if (H.gorur) H.iz.push({ t: d.zaman, p: d.oy.poz.slice(), v: d.oy.v.slice(), i: ileri(d.oy) }); }
    var L = H.iz; while (L.length > 1 && L[1].t <= d.zaman - P.te) { var s0 = Math.max(0.05, L[1].t - L[0].t), dv = fark(L[1].v, L[0].v); H.oyG = boy(dv) / s0 / 9.8; for (var j = 0; j < 3; j++) H.oyI[j] += (kis(dv[j] / s0, -70, 70) - H.oyI[j]) * 0.35; L.shift(); }   /* oyI: gordugu donusun ivmesi (gecikmeli ornekten) */
    if (L.length && L[0].t <= d.zaman - P.te) H.bil = L[0];
    /* kilit uyarisi: arkasindan kilitlenen oyuncunun yonunu kabaca duyar (uzakligini degil) */
    if (d.kilit >= 0.7 && (!d.hd || d.hd === u) && !H.gorur) { if (H.kilT === undefined) H.kilT = d.zaman; else if (d.zaman - H.kilT > P.te && (!H.bil || d.zaman - H.bil.t > P.te + 0.6)) { var s = birim(fark(d.oy.poz, u.poz)), h = (zar(H) - 0.5) * 0.5, c = yanaCevir(s, h, s[1]), V = u.v.slice(); H.bil = { t: d.zaman - P.te, p: [u.poz[0] + c[0] * 1400, u.poz[1] + c[1] * 1400, u.poz[2] + c[2] * 1400], v: V, i: [-c[0], -c[1], -c[2]] }; } } else H.kilT = undefined;
  }
  function fuzeSec(d, H, P, u) {   /* gelen fuzeyi tepki suresi kadar gec fark eder */
    var sec = null, en = 3500, i, f, k, m; for (i = H.fz.length - 1; i >= 0; i--) if (H.fz[i].f.kor || d.fuzeler.indexOf(H.fz[i].f) < 0) H.fz.splice(i, 1);
    for (i = 0; i < d.fuzeler.length; i++) { f = d.fuzeler[i]; if (f.hedef !== "ra" || f.kor || f.hd && f.hd !== u) continue; m = boy(fark(f.p, u.poz)); if (m > 3500) continue; for (k = 0; k < H.fz.length && H.fz[k].f !== f; k++); if (k === H.fz.length) H.fz.push({ f: f, t: d.zaman }); if (d.zaman - H.fz[k].t >= Math.max(0.3, P.te * 0.5) && m < en) { en = m; sec = f; } }
    H.fuzeM = en; if (sec) H.fuzeYon = birim(fark(sec.p, u.poz)); return sec;
  }
  /* oyuncu fuzeden yara aldiysa (dumani gorunur) orta pilot ikinci fuzeyi hemen atmaz, topla yaklasir */
  function yaraliBekle(d) { if (!(d.kzC <= d.can.oy)) { if (d.kzC - d.can.oy > 30) d.kzY = d.zaman; } d.kzC = d.can.oy; return (d.kzY === undefined ? -99 : d.kzY) + AY.yaraSn - d.zaman; }
  /* kararlarin baktigi ortak bilgi. Oyuncunun yeri "bil"den: gecikmeli ornek, o andan beri duz gittigi sanilir */
  function algila(d, H, P, u, zemin, A) {
    gozle(d, H, P, u, zemin); var b = H.bil, i;
    if (d.zaman >= H.yerT) { H.yerT = d.zaman + 0.1; var alt = -1e9; for (i = 0; i <= 6; i += 1.5) alt = Math.max(alt, zemin(u.poz[0] + u.v[0] * i, u.poz[2] + u.v[2] * i)); H.alt = alt; }
    A.d = d; A.u = u; A.P = P; A.K = H.K; A.H = H; A.V = boy(u.v); A.bir = ileri(u); A.yer = u.poz[1] - H.alt; A.tam = (P.g - 1) / (kok.UCUS.UCAK.gAzami - 1); A.cevik = Math.max(A.tam, d.duzey > 1 ? 0.68 : 0);
    A.yas = b ? d.zaman - b.t : 999; A.biliyor = A.yas < AY.hatirla; A.taze = A.yas < P.te + 1; A.gorur = !!H.gorur;
    var z = Math.min(A.yas, 5); A.oy = b ? { poz: [b.p[0] + b.v[0] * z, b.p[1] + b.v[1] * z, b.p[2] + b.v[2] * z], v: b.v, i: b.i, I: A.yas < P.te + 0.5 ? H.oyI : [0, 0, 0], z: A.yas } : { poz: [u.poz[0] + u.v[0] * 20, u.poz[1], u.poz[2] + u.v[2] * 20], v: [0, 0, 0], i: [0, 0, 1] };
    A.D = fark(A.oy.poz, u.poz); A.m = boy(A.D); A.bd = birim(A.D); A.aR = aci(A.bir, A.bd); A.aO = b ? Math.acos(kis(-nok(A.oy.i, A.bd), -1, 1)) : 3; A.yak = nok(u.v, A.bd) - nok(A.oy.v, A.bd); A.Vo = boy(A.oy.v);
    A.oynar = !d.oy.yerde && d.can.oy > 0 && !d.cekil; A.fuze = fuzeSec(d, H, P, u); if (A.fuze) H.fuzS = d.zaman; A.salSn = d.zaman - (d.sonSal || 0); A.hazirSn = !P.fz ? 99 : Math.max(d.sonFuze, P.ilk - d.sav, H.fuzeT + AY.fuzeAra[d.duzey] * H.K.ara - d.zaman, d.duzey < 4 ? yaraliBekle(d) : 0, d.duzey < 4 ? AY.ilkFuze - d.sav : 0); A.Z = d.kolay ? kok.SAVAS.A.kolay : kok.SAVAS.A.gercek; A.ucus = A.m / Math.max(60, Math.max(470, A.Vo + A.Z.fark) - nok(A.oy.v, A.bd)); A.fuzem = false; for (i = 0; i < d.fuzeler.length; i++) if (d.fuzeler[i].hedef === "oy" && !d.fuzeler[i].yerden) A.fuzem = true; if (d.sonFuze > H.onFuze + 1) H.fuzeT = d.zaman; H.onFuze = d.sonFuze;   /* savas.js fuzeyi atinca sayacini geri kurar: atis ani buradan anlasilir */
    A.tehdit = A.taze && A.aR > 1.5 && A.aO < (H.savunur ? 0.95 : 0.6) && A.m < (H.savunur ? 2300 : 1900) * A.K.tehdit; H.yor = kis(H.yor + (A.u.nz > 4 ? A.dt : -2.5 * A.dt), 0, 20); H.savunur = A.tehdit; H.savun = A.tehdit ? H.savun + A.dt : Math.max(0, H.savun - A.dt * 0.7);
    return A;
  }

  /* ---- KOSULLAR: her biri tek soru ---- */
  var KOSUL = {
    /* toparlanirken kaybedecegi yukseklik: once kanadini duzeltir (yatik ya da ters ucak daha gec toparlar), sonra ceker (agir ucak daha az g ceker) */
    yereYakin: function (A) { var c = -Math.min(0, A.u.v[1]), s = c / Math.max(60, A.V), g = A.u.tip === "f4" ? 2.8 : 3.6, kay = A.V * A.V / 9.8 / g * (1 - Math.sqrt(Math.max(0, 1 - s * s))); return A.yer - c * (0.9 + 0.5 * yatik(A.u)) - kay < AY.taban + (A.H.dav && A.H.dav.ad === "yuksel" ? 150 : 60); },
    yavas: function (A) { return A.V < (A.H.dav && A.H.dav.ad === "toparla" ? 150 : 118); },
    fuzeVar: function (A) { return !!A.fuze && !(A.H.fuzeM > 900 && KOSUL.seriHazir(A)) && !(A.H.fuzeM > A.K.goze && KOSUL.atmakUzere(A)) && !(KOSUL.caresiz(A) && A.H.fuzeM > 700); },   /* kendi atisi hazirsa ve gelen fuze uzaktaysa once atar, sonra kacar */
    atmakUzere: function (A) { return A.H.dav && (A.H.dav.silah === "fuze" || A.H.dav.silah === "kafa") && A.aR < 1 && A.hazirSn < 1.3 && A.ucus > enAzUcus(A); },
    caresiz: function (A) { var s = A.salSn - AY.caresizSn; return s > 0 && s % 30 < 18 && A.oynar && A.P.fz !== 0; },   /* cok uzun sure kovalandi: 18 sn kacmayi birakip oyuncuya doner, olmazsa 12 sn yeniden savunur */
    seriHazir: function (A) { return A.aO < 0.6 && A.oynar && A.d.duzey > 1 && A.d.duzey < 4 && !!A.d.bey.uyari && A.d.botSeri <= 0 && A.m < 3600 && A.m > 1100 && A.aR < 0.5; },   /* burun buruna uyari serisi elinin altinda */
    sabirli: function (A) { return !KOSUL.caresiz(A); },
    fuzeDibinde: function (A) { return !!A.fuze && A.H.fuzeM < (A.H.dav && A.H.dav.ad === "fuzedenKir" ? 1900 : 1100); },
    ders: function (A) { return !!A.d.ders && A.yer > 500; },
    suresiDoldu: function (A) { if (!A.d.kacar) return false; if (A.H.gidiyor) return !KOSUL.geriDoner(A); if (A.d.zaman - A.H.geriT < AY.geriSn) return false; if (A.H.kacT === undefined) A.H.kacT = A.d.zaman; if (KOSUL.onunde(A) && A.d.zaman - A.H.kacT < AY.vedaSn * 2) return false; return A.salSn < 4 && !KOSUL.fuzesiYeni(A) || KOSUL.burnuEve(A) || A.d.zaman - A.H.kacT > AY.vedaSn && !KOSUL.atmakUzere(A); },
    burnuEve: function (A) { return A.aR > 1.7 && A.salSn > 5; },   /* suresi dolarken burnu zaten disaridaysa geri donup vakit harcamaz, gider: yerine taze pilot gelir */
    /* kaciyor ama oyuncu pesini birakmiyor (kilit uyarisi suruyor): bir kez geri donup dovusur */
    geriDoner: function (A) { return A.H.geriT < 0 && (A.tehdit || A.d.zaman - A.H.fuzS < 5) && !A.fuze && A.m > 900 && A.d.zaman - A.d.kz.cekT > AY.kacSn; },
    geriDonuyor: function (A) { return A.H.dav && A.H.dav.ad === "geriDon" ? A.aR > 0.7 && A.H.t < 9 : !!A.H.gidiyor && KOSUL.geriDoner(A); },
    onunde: function (A) { return A.taze && A.aO < 0.9 && A.m < 3500; },   /* oyuncunun burnu ona donukken sirtini donup kacamaz: once dovusur */
    kirHakki: function (A) { return A.H.dav && A.H.dav.kacarken ? A.H.t < AY.kirSn : A.d.zaman - A.H.kirT > AY.kirAra; },
    dalisPayi: function (A) { return A.yer > 1100; },
    fuzesiYeni: function (A) { return A.H.niyetT > A.d.sonSal; },   /* yeni saldiri isareti verdi: once onu bitirir */
    isiYok: function (A) { return !A.oynar; },
    tehdit: function (A) { return A.tehdit; },
    asiyor: function (A) { return A.m < 750 && A.yak < -A.K.tehdit * 25 || A.H.savun > 6 && A.m < 1200; },   /* oyuncu hizli geliyor: onune gecirt */
    enerjiAz: function (A) { return (A.V < 215 || A.H.savun > 4) && A.yer > 1200; },
    kopabilir: function (A) { return A.m > 550 && (A.V > 175 || A.yer > 1500); },
    kayip: function (A) { return !A.taze; },
    izinli: function (A) { return izinAl(A); },
    silahli: function (A) { return A.d.duzey > 1 && A.d.sav > A.P.ilk - 2; },
    izYetisir: function (A) { return !!A.on && A.on.t < AY.izSn; },
    yonUygun: function (A) { return A.d.duzey > 3 || A.aO > 0.9; },   /* onden gelen fuzeden kacmak zordur: acemi ve orta pilot onden iz mermisiyle girer */
    fuzeYakin: function (A) { return !!A.P.fz && KOSUL.yonUygun(A) && !A.fuzem && A.hazirSn < (2.2 + A.aR * 3) * A.K.bekle && A.m < 5400 && A.aR < 2.2 && A.ucus > enAzUcus(A) + 0.1 && A.ucus < A.Z.sn[1]; },
    /* arkadan geldi, bir seri atti, fuzesine vakit var ve oyuncu duz ucuyor: hizini bosa harcamaz, yanindan gecip onune cikar */
    gecisZamani: function (A) { return A.H.dav && A.H.dav.ad === "onuneGec" ? KOSUL.gecisSurer(A) : A.aO > 1.9 && A.aR < 0.7 && A.m > 250 && A.m < 1400 && A.hazirSn > 3 && !A.fuzem && !!A.d.bey.ilkSeri && A.d.duzey < 5 && !(A.H.oyG > 5) && A.d.zaman - A.H.gecT > AY.gecisAra * A.K.ara; },
    gecisSurer: function (A) { return A.aO > 0.9 ? A.m < 1900 : A.d.zaman - A.H.gectiT < AY.gosterSn; },
    hatTutmadi: function (A) { return A.H.bos >= 2; },
    kuyrukta: function (A) { return A.aO > 1.25 && A.aR < 1.1; },
    burnumUstunde: function (A) { return KOSUL.kuyrukta(A) || A.aR < 0.5 && A.aO > 0.7; },
    topMenzili: function (A) { return !!A.P.se && A.m < (A.d.duzey < 4 && A.d.bey.uyari ? 2300 : 1500) && A.m > 200; },
    burunBuruna: function (A) { return A.aR < 0.8 && A.aO < 0.8 && A.m > 420; },
    cokYakin: function (A) { return A.m < (A.yak > 250 ? 520 : 300); },
    hizliYaklasir: function (A) { return A.yak > 38 && A.m < 1700 && A.V > AY.kose * 0.94 && A.aO > 0.7; },
    geridekalir: function (A) { return (A.V < AY.kose * 0.92 || A.yak < 12) && A.m > 700 && A.m < 3200 && A.yer > 850 && A.aO > 1 && A.aR < 1.2; },
    burnuIceride: function (A) { return A.aR < 1.1; },
    burnuDisarda: function (A) { return A.aR > 0.62; },
    fazlaYakin: function (A) { return A.hazirSn > 2 ? A.m < A.K.mesafe && (A.aR > 0.6 || A.m < 600) : KOSUL.atamayacakKadarYakin(A); },
    atamayacakKadarYakin: function (A) { return !!A.P.fz && A.hazirSn < 2 && A.ucus < enAzUcus(A) && A.salSn > 8 && (A.aR > 0.5 || A.salSn > 16); },
    hizFazla: function (A) { return A.V > AY.kose * 1.03; },
    yukseklikFazla: function (A) { return A.yer > (A.V < 185 ? 900 : 1500); },
    uzerimdeDegil: function (A) { return A.aO > 0.75; },   /* oyuncunun burnu bana donukken sirt donulmez */
    tukendi: function (A) { return A.H.dav && A.H.dav.ad === "yorul" ? A.H.yor > 0.5 : A.H.yor > AY.yorulma[A.d.duzey] && A.m < 2200 && A.salSn < AY.caresizSn && !KOSUL.firsat(A); },
    firsat: function (A) { return A.aR < 0.8 && (A.hazirSn < 2 || !!A.d.bey.uyari && A.m < 2300); },
    yorgun: function (A) { return !!A.P.duz && A.salSn < 10 && A.m < 2600 && A.m > 500 && A.hazirSn > 4 && !KOSUL.firsat(A) && !(KOSUL.kuyrukta(A) && A.m < 1600 && A.salSn > 3) && (A.d.duzey < 4 || A.V < AY.kose * 1.06); },
    yerVar: function (A) { return A.m > 450; }
  };

  /* ---- SALDIRI SIRASI: ortak tablo (filo). Ayni anda en cok 2 pilot saldirir, oteki yer kapar ---- */
  function filo(kap) { return { kapasite: kap || AY.kapasite, izin: [], istek: [] }; }
  function filosu(d) { return d.filo || (d.filo = filo()); }
  /* sira ne zaman bosalir: pilot dustu, yenisi geldi, ya da saldirisi bitti (atisindan 6 sn sonra ve fuzesi havada degilken) */
  function izinBitti(x, t) { var d = x.d; if (d.can.ra <= 0 || d.ra !== x.ra || d.kacar || d.cekil) return true; return !saldiriyor(d) && !fuzesiHavada(d) && t - (d.sonSal || 0) > (t - x.t > AY.izinSn ? 4 : 6); }   /* hala saldiri davranisindaysa yer bosalmaz: ustune ucuncu gelmesin */
  function fuzesiHavada(d) { for (var i = 0; i < d.fuzeler.length; i++) if (d.fuzeler[i].hedef === "oy" && !d.fuzeler[i].kor) return true; return false; }
  function siraPuani(A) { return A.salSn + (A.m < 3500 ? 6 : 0) + (A.aR < 0.8 ? 4 : 0); }   /* cok bekleyen, yakin ve burnu donuk olan once */
  function izinAl(A) {
    var F = filosu(A.d), t = A.d.zaman, i, en = null; for (i = F.izin.length - 1; i >= 0; i--) if (izinBitti(F.izin[i], t)) F.izin.splice(i, 1);
    for (i = 0; i < F.izin.length; i++) if (F.izin[i].d === A.d) return t - F.izin[i].t <= AY.izinSn;   /* suresi dolan saldiriyi birakir */
    for (i = F.istek.length - 1; i >= 0; i--) if (F.istek[i].d === A.d || t - F.istek[i].t > 1.6 || F.istek[i].d.can.ra <= 0) F.istek.splice(i, 1); F.istek.push({ d: A.d, t: t, p: siraPuani(A) });
    if (F.izin.length >= F.kapasite) return false; for (i = 0; i < F.istek.length; i++) if (!en || F.istek[i].p > en.p) en = F.istek[i];
    if (en.d !== A.d) return false; F.izin.push({ d: A.d, ra: A.u, t: t }); return true;
  }
  function saldiriyor(d) { return !!d.kz && (d.kz.fuzeIzni || d.kz.topIzni || d.kz.sinif === "saldiri"); }

  /* ---- DAVRANIS AGACI ---- */
  /* dal: sirayla bakilir, kosulu tutan ilk dal secer. secim "sira" = ilk uygun davranis, "puan" = en iyi puanlilardan biri */
  var AGAC = [
    { ad: "guvenlik", acil: true, secim: "sira", kosul: [], L: [] }, { ad: "fuze", acil: true, secim: "sira", kosul: [KOSUL.fuzeVar], L: [] }, { ad: "emir", secim: "sira", kosul: [], L: [] },
    { ad: "beden", secim: "sira", kosul: [KOSUL.tukendi], L: [] }, { ad: "savunma", secim: "puan", kosul: [KOSUL.tehdit, KOSUL.sabirli], L: [] }, { ad: "arama", secim: "sira", kosul: [KOSUL.kayip], L: [] },
    { ad: "saldiri", secim: "puan", kosul: [KOSUL.silahli], L: [] }, { ad: "hazirlik", secim: "puan", kosul: [], L: [] }];
  var AD = {};
  function ekle(t) { var g = null, i; for (i = 0; i < AGAC.length; i++) if (AGAC[i].ad === t.dal) g = AGAC[i]; if (!g) throw new Error("bilinmeyen dal: " + t.dal); if (AD[t.ad]) throw new Error("davranis zaten var: " + t.ad);
    t.acil = !!g.acil; t.kosul = t.kosul || []; t.enAz = t.enAz || 1.2; t.enCok = t.enCok || 9; AD[t.ad] = t; if (t.once) g.L.unshift(t); else g.L.push(t); return t; }
  function doldu(t, A) { var H = A.H; if (H.dav === t && H.t > t.enCok) H.kapali[t.ad] = A.d.zaman + 3; return H.kapali[t.ad] > A.d.zaman; }   /* suresini asan davranis 3 sn dinlenir: ayni ise takilip kalmaz */
  function tutar(L, A) { for (var i = 0; i < L.length; i++) if (!L[i](A)) return false; return true; }
  /* puan: davranisin kendi puani x kisilik x yenilik (az once yapilan duser) x baglilik (sureni kolay birakmaz) */
  function puanla(t, A) {
    var H = A.H, p = t.puan(A) * (A.K.agirlik[t.ad] || 1), s = H.son[t.ad]; if (H.dav === t) return p * 1.25;
    return s === undefined ? p : p * kis(0.45 + (A.d.zaman - s) / 22, 0.45, 1);
  }
  function daldanSec(g, A) {
    var i, L = [], en = 0, p, t = 0; if (g.secim === "sira") { for (i = 0; i < g.L.length; i++) if (tutar(g.L[i].kosul, A)) return g.L[i]; return null; }
    for (i = 0; i < g.L.length; i++) if (!doldu(g.L[i], A) && tutar(g.L[i].kosul, A)) { p = puanla(g.L[i], A); if (p > 0) { L.push([g.L[i], p]); en = Math.max(en, p); } }
    L = L.filter(function (x) { return x[1] >= en * 0.82; }); if (!L.length) return null; for (i = 0; i < L.length; i++) { if (L[i][0] === A.H.dav) return A.H.dav; t += L[i][1]; }
    t *= zar(A.H); for (i = 0; i < L.length - 1; i++) if ((t -= L[i][1]) <= 0) break; return L[i][0];
  }
  function agaciGez(A, yalnizAcil) { for (var i = 0; i < AGAC.length; i++) { var g = AGAC[i]; if (yalnizAcil && !g.acil) return null; if (!tutar(g.kosul, A)) continue; var t = daldanSec(g, A); if (t) return t; } return AD.don; }

  /* ne zaman karar verilir: acil her an; oteki en erken 0,85 sn sonra ve pilotun kendi temposunda */
  /* son dakikada cok karar degistiyse pilot sakinlesir: siradaki karar daha uzun surer (acil isler beklemez) */
  function cokKarar(d) { var z = d.kararZ; return !!z && z.length >= AY.dkKarar && d.zaman - z[0] < 60; }
  function kararVer(A) {
    var H = A.H, d = A.d, eski = H.dav, y = agaciGez(A, true), z = 0.8 + 0.4 * zar(H);
    if (!y) { if (eski && (H.t < (cokKarar(d) ? AY.enAz * 2.6 : AY.enAz) || d.zaman < H.kararT)) return; H.kararT = d.zaman + AY.enAz * A.K.ara * z; if (eski && !eski.acil && H.t < eski.enAz && tutar(eski.kosul, A) && !A.tehdit) return; y = agaciGez(A, false); }
    if (y === eski) return; if (eski && eski.acil && y.acil && H.t < 0.3) return;
    if (eski) { H.son[eski.ad] = d.zaman; if (eski.silah === "fuze" && y.silah !== "fuze") H.bos = H.fuzeT > d.zaman - H.t - 0.5 ? 0 : H.bos + 1; if (eski.ad === "burunBurunaDon") H.bos = 0; } H.dav = y; H.t = 0; H.ilk = true; (d.kararZ = d.kararZ || []).push(d.zaman); if (d.kararZ.length > AY.dkKarar) d.kararZ.shift();
    var k = d.kz; k.ad = y.ad; k.kip = y.kip; k.sinif = y.acil ? "acil" : y.dal; if (y.gider && k.cekT === undefined) { k.cekT = d.zaman; H.gidiyor = true; }   /* akin.js: eve donen pilot uzaklasinca sahneden cikar */ if (AY.gunluk) { k.neden = y.neden(A); H.gunluk.push({ t: +d.zaman.toFixed(1), ad: y.ad, neden: k.neden }); if (H.gunluk.length > 400) H.gunluk.shift(); if (AY.yaz) AY.yaz("pilot " + d.zaman.toFixed(1) + " sn, " + A.K.ad + ", " + y.ad + ": " + k.neden); }
  }

  var ORTAK = {}, CIK = { yon: [0, 0, -1], g: 0.3, gaz: 1, fren: false };
  /* ---- DAVRANISLAR ---- yap(A, C): C.yon (birim), C.g (0..1), C.gaz (0..1) */
  var arkasi = function (A, r, yuk) { var v = A.Vo > 40 ? birim(A.oy.v) : A.oy.i; return birim([A.D[0] - v[0] * r, A.D[1] - v[1] * r + (yuk || 0), A.D[2] - v[2] * r]); };
  function yatik(u) { return Math.acos(kis(kok.UCUS.dondur(u.q, [0, 1, 0])[1], -1, 1)); }   /* 0 = duz, 3,14 = ters */
  /* uzaga donus: hedef yon arkadaysa ufuk duzleminde don, sirtustu dalip yere yaklasma */
  function duzDon(A, yon) { if (aci(A.bir, yon) < 1.2) return yon; var H = A.H, sag = yon[2] * A.bir[0] - yon[0] * A.bir[2] >= 0 ? 1 : -1; if (H.ilk || !H.uzY) H.uzY = sag; var f = birim([A.bir[0], 0, A.bir[2]]); return yanaCevir([f[0] * 0.35, 0, f[2] * 0.35], H.uzY / 0.35, Math.max(0.02, yon[1])); }
  var yakinYan = function (A) { return A.bd[2] * A.bir[0] - A.bd[0] * A.bir[2] >= 0 ? 1 : -1; };   /* oyuncu burnunun saginda mi (yere gore) */
  /* geri donus: hedef yandaysa ya da arkadaysa ufka yakin duzlemde don (tepetaklak dalip yere yaklasmaz); yon secimi donus boyunca sabit */
  function donusYonu(A, dik) { if (A.aR < 1.25) return birim([A.bd[0], A.bd[1] + dik, A.bd[2]]); var H = A.H, t = A.d.zaman; if (!H.donY || A.aR < 2.5 || t - H.donT > 3) H.donY = yakinYan(A); H.donT = t; var f = birim([A.bir[0], 0, A.bir[2]]); return yanaCevir([f[0] * 0.35, 0, f[2] * 0.35], A.H.donY / 0.35, kis(A.bd[1], -0.2, 0.25) + dik); }
  function kovalaGaz(A) { if (A.V < 200) return 1; var tavan = Math.max([0, 215, 230, 262, 310, 350][A.d.duzey], A.aR < 0.35 && A.aO > 2.2 && A.m > 380 || A.m > 1900 ? Math.min(A.Vo + (A.m > 2600 && A.hazirSn < 6 ? 110 : 60), 350) : 0), ara = A.d.duzey < 4 ? (A.hazirSn > 5 ? 700 : 1350) * A.K.yakin : A.hazirSn < 4 && !A.fuzem ? 1050 : 450, Vh = kis(A.Vo + kis((A.m - ara) * 0.07, ara > 500 ? -45 : -25, 115), 205, tavan);   /* arkada atis mesafesini korur: dibine girip onune gecmez (kural 5) */ if (A.V > Vh + 25) CIK.fren = true; return A.V > Vh + 20 ? 0.05 : A.V > Vh ? 0.35 : 1; }
  function kacisGaz(A) { if (A.d.duzey < 4) return A.V > 270 ? 0.6 : 1; if (A.V > 285) CIK.fren = true; return A.V > 255 ? 0.25 : 1; }   /* usta pilot fuzeden kacarken hizi kose hizinda tutar (donus daralir); acemi gazi kismayi unutur */
  function donusGaz(A) { if (A.V > 262) CIK.fren = true; var v = A.d.duzey < 3 ? 215 : 238; return A.V > v + 17 ? 0.15 : A.V > v ? 0.7 : 1; }
  var kac = function (A) { if (A.salSn > 7 && A.aR > 0.4 && A.hazirSn < 6) { CIK.tamG = A.V > 188; return 0.93; } return A.salSn > 9 ? Math.max(A.cevik, 0.82) : A.m > 900 || A.aR > 0.9 && A.aO > 0.6 ? A.cevik : A.tam; };   /* uzakta ya da uzun sure saldiramayinca 6-7,5 g; yakin dovuste duzeyinin siniri. Tavan oyuncununki: 9 g */
  var mt = function (A) { return Math.round(A.m) + " m"; }, can = function (A) { return "canım " + yuzde(A.d.can.ra); };

  var izPayi = function (A) { return A.d.duzey < 4 && A.d.bey.uyari ? 0.6 : 0; };   /* uyari serisi hazirsa firsati kacirmaz */
  /* guvenlik */
  ekle({ ad: "yuksel", dal: "guvenlik", kip: "yuksel", kosul: [KOSUL.yereYakin], yap: function (A, C) { C.yon = birim([A.u.v[0], A.V * 0.55, A.u.v[2]]); C.g = 0.85; C.gaz = 1; }, neden: function (A) { return "yere " + Math.round(A.yer) + " m kaldı: burnu kaldır"; } });
  ekle({ ad: "toparla", dal: "guvenlik", kip: "yuksel", kosul: [KOSUL.yavas], yap: function (A, C) { C.yon = birim([A.u.v[0], A.yer > 700 ? -A.V * 0.3 : 0, A.u.v[2]]); C.g = 0.15; C.gaz = 1; }, neden: function (A) { return "hızım " + Math.round(A.V) + " m/sn: burnu bırak, hızlan"; } });
  /* fuze: once dibindekine sert kir, uzaktakine dik uc */
  ekle({ ad: "fuzedenKir", dal: "fuze", kip: "kac", kosul: [KOSUL.fuzeDibinde], yap: function (A, C) { var L = A.H.fuzeYon, s = L[2] * A.bir[0] - L[0] * A.bir[2] >= 0 ? 1 : -1; C.yon = birim([L[2] * s + L[0] * 0.35, -0.05, -L[0] * s + L[2] * 0.35]); C.g = Math.min(1, A.tam + 0.15); C.gaz = kacisGaz(A); }, neden: function (A) { return "füze " + Math.round(A.H.fuzeM) + " m: sert kır"; } });
  ekle({ ad: "fuzeyeDik", dal: "fuze", kip: "kac", yap: function (A, C) { var L = A.H.fuzeYon, s = L[2] * A.bir[0] - L[0] * A.bir[2] >= 0 ? 1 : -1; C.yon = birim([L[2] * s, 0.05, -L[0] * s]); C.g = Math.min(1, A.tam + 0.15); C.gaz = kacisGaz(A); }, neden: function (A) { return "füze geliyor, " + Math.round(A.H.fuzeM) + " m: yanımı dön"; } });
  /* emir */
  ekle({ ad: "ders", dal: "emir", kip: "ders", kosul: [KOSUL.ders], yap: function (A, C) { var d = A.d, u = A.u, dy = kis((d.dersYuk - u.poz[1]) / 300 - u.v[1] / 60, -0.5, 0.9), hz = Math.hypot(u.v[0], u.v[2]) || 1, vx = u.v[0] / hz, vz = u.v[2] / hz, sg = d.ders === "don" ? 0.9 * A.H.yn : 0; C.yon = birim([vx - vz * sg, dy, vz + vx * sg]); C.g = d.ders === "don" ? 0.24 : 0.12; C.gaz = kis(0.5 + (175 - A.V) * 0.05, 0.05, 1); }, neden: function () { return "eğitim uçuşu"; } });
  /* kacarken arkadan kilitlenirse duz ucmaz: bir kez kirilir, sonra kacmayi surdurur */
  ekle({ ad: "kacarSarmal", dal: "emir", kip: "dalis", gider: true, kacarken: true, kosul: [KOSUL.suresiDoldu, KOSUL.tehdit, KOSUL.kirHakki, KOSUL.dalisPayi], yap: function (A, C) { if (A.H.ilk) { A.H.yn = zar(A.H) < 0.5 ? 1 : -1; A.H.kirT = A.d.zaman; } C.yon = yanaCevir(A.bir, A.H.yn * 0.8, -0.6); C.g = A.cevik; C.gaz = 1; }, neden: function (A) { return "arkamda düşman, " + can(A) + ": kır ve in"; } });
  ekle({ ad: "kacarKir", dal: "emir", kip: "savun", gider: true, kacarken: true, kosul: [KOSUL.suresiDoldu, KOSUL.tehdit, KOSUL.kirHakki], yap: function (A, C) { if (A.H.ilk) { A.H.yn = zar(A.H) < 0.5 ? 1 : -1; A.H.kirT = A.d.zaman; } C.yon = yanaCevir(A.bir, A.H.yn * (A.H.t < 2.2 ? 1.1 : -1.1), 0.08); C.g = A.cevik; C.tamG = A.V > 175; C.gaz = A.V > 262 ? 0.3 : 1; }, neden: function (A) { return "arkamda düşman, alçaktayım, " + can(A) + ": bir sağa bir sola kır"; } });
  ekle({ ad: "cekil", dal: "emir", kip: "kacar", gider: true, kosul: [KOSUL.suresiDoldu], yap: function (A, C) { C.yon = duzDon(A, birim([-A.bd[0], 0.06, -A.bd[2]])); C.g = 0.6; C.gaz = 1; }, neden: function () { return "sürem doldu: eve dönüyorum"; } });
  ekle({ ad: "devriye", dal: "emir", kip: "devriye", kosul: [KOSUL.isiYok], yap: function (A, C) { var u = A.u, a = Math.atan2(u.poz[2] - 3000, u.poz[0] + 8000) + 0.5; C.yon = birim([-8000 + Math.cos(a) * 4500 - u.poz[0], (A.d.yk - u.poz[1]) * 0.8, 3000 + Math.sin(a) * 4500 - u.poz[2]]); C.g = 0.3; C.gaz = A.V < 235 ? 0.95 : 0.62; }, neden: function () { return "oyuncu savaşmıyor: devriye"; } });
  /* beden: insan surekli yuksek g cekemez; bu birkac saniye oyuncunun atis firsatidir */
  ekle({ ad: "yorul", dal: "beden", kip: "nefes", enAz: 2.5, enCok: 5, yap: function (A, C) { C.yon = birim([A.u.v[0], A.V * 0.03, A.u.v[2]]); C.g = 0.16; C.gaz = A.V < AY.kose ? 1 : 0.5; }, neden: function (A) { return Math.round(A.H.yor) + " sn'dir yüksek g çekiyorum: kolu gevşet, soluklan"; } });
  /* savunma */
  ekle({ ad: "kir", dal: "savunma", kip: "savun", enAz: 2.2, enCok: 11, puan: function (A) { return (A.m < 1300 ? 1 : 0.85) + (A.salSn > 9 ? 0.6 : 0); }, yap: function (A, C) { C.yon = donusYonu(A, 0); C.g = KOSUL.caresiz(A) ? 1 : A.tam; C.tamG = A.V > 175 && A.H.t < 5; C.gaz = donusGaz(A); }, neden: function (A) { return "arkamda düşman, " + mt(A) + ", " + can(A) + ": ona doğru kır"; } });
  ekle({ ad: "makas", dal: "savunma", kip: "savun", enAz: 2, enCok: 4.5, kosul: [KOSUL.asiyor], puan: function (A) { return A.m < 750 ? 1.15 : 0.85; }, yap: function (A, C) { if (A.H.ilk) A.H.yn = -yakinYan(A); C.yon = yanaCevir(A.bir, A.H.yn * 1.1, 0.22); C.g = Math.min(1, A.tam + 0.05); C.gaz = A.V > 190 ? 0.05 : 0.7; }, neden: function (A) { return "hızlı geliyor, " + mt(A) + ": ters dön, önüme geçsin"; } });
  ekle({ ad: "sarmal", dal: "savunma", kip: "dalis", enAz: 2.5, enCok: 5, kosul: [KOSUL.enerjiAz], puan: function () { return 1.05; }, yap: function (A, C) { if (A.H.ilk) A.H.yn = yakinYan(A); C.yon = yanaCevir(A.bir, A.H.yn * 0.8, -0.75); C.g = A.tam; C.gaz = 1; }, neden: function (A) { return "hızım " + Math.round(A.V) + " m/sn, arkamda düşman, " + can(A) + ": kır ve in"; } });
  ekle({ ad: "kop", dal: "savunma", kip: "acil", enAz: 2.5, enCok: 6, kosul: [KOSUL.kopabilir], puan: function (A) { return A.salSn > 9 ? 0.45 : 0.8 + (A.m > 1000 ? 0.2 : 0); }, yap: function (A, C) { if (A.H.ilk) A.H.yn = -yakinYan(A); C.yon = duzDon(A, birim([-A.bd[0] + A.bd[2] * A.H.yn * 0.3, A.yer > 1400 ? -0.12 : 0.05, -A.bd[2] - A.bd[0] * A.H.yn * 0.3])); C.g = A.cevik; C.gaz = 1; }, neden: function (A) { return "kurtulamadım, " + mt(A) + ": hızlan ve kop"; } });
  ekle({ ad: "geriDon", dal: "emir", kip: "kovala", once: true, enAz: 3, kosul: [KOSUL.geriDonuyor], yap: function (A, C) { if (A.H.ilk) { A.H.gidiyor = false; A.H.geriT = A.H.kacT = A.d.zaman; A.d.kz.cekT = undefined; } C.yon = donusYonu(A, 0); C.g = 0.9; C.tamG = A.V > 188; C.gaz = donusGaz(A); }, neden: function (A) { return "peşimi bırakmıyor, " + mt(A) + ", " + can(A) + ": geri dön, burun buruna gir"; } });
  /* arama: goremedigini aramaya cikar */
  ekle({ ad: "ara", dal: "arama", kip: "kovala", enAz: 1, yap: function (A, C) { C.yon = A.biliyor && A.m > 300 ? donusYonu(A, 0) : yanaCevir(A.bir, A.H.bil ? A.H.yn * 0.5 : 0, 0.05); C.g = A.H.bil ? A.cevik : 0.2; C.gaz = A.V < 235 ? 1 : 0.6; }, neden: function (A) { return A.H.bil ? "onu " + A.yas.toFixed(0) + " sn'dir görmüyorum: son yerine dön" : "henüz görmedim: ileri bak"; } });
  /* saldiri: hepsi sira ister, once isaret verir */
  ekle({ ad: "fuzeHatti", dal: "saldiri", kip: "kovala", silah: "fuze", onle: true, enAz: 1.6, enCok: 12, kosul: [KOSUL.fuzeYakin, KOSUL.izinli], puan: function (A) { return 1.9 - A.aR * 0.35; }, yap: function (A, C) { C.yon = donusYonu(A, 0); C.g = kac(A); C.gaz = A.aR > 0.6 ? donusGaz(A) : kovalaGaz(A); }, neden: function (A) { return "füzem hazır, " + mt(A) + ": burnu ona çevir"; } });
  ekle({ ad: "topTakip", onle: true, dal: "saldiri", kip: "kovala", silah: "top", enAz: 1.6, enCok: 9, kosul: [KOSUL.topMenzili, KOSUL.burnumUstunde, KOSUL.izinli], puan: function (A) { return 1.35 - A.aR * 0.5 + izPayi(A); }, yap: function (A, C) { C.yon = A.aR > 0.5 ? donusYonu(A, 0) : A.on.yon; C.g = kac(A); C.gaz = kovalaGaz(A); }, neden: function (A) { return "arkasındayım, " + mt(A) + ": önüne nişan al"; } });
  ekle({ ad: "kafa", onle: true, dal: "saldiri", kip: "kafa", silah: "kafa", enAz: 1.4, enCok: 6, kosul: [KOSUL.burunBuruna, KOSUL.izinli], puan: function (A) { return (A.P.kafa ? 1.3 : 1) + izPayi(A); }, yap: function (A, C) { var ya = kis((A.P.kafa ? 220 : 45) / A.m, 0, 0.3) * A.H.yn, y = A.P.kafa ? A.bd : A.on.yon; C.yon = A.P.kafa && A.m < 1400 ? A.on.yon : birim([y[0] - y[2] * ya, y[1], y[2] + y[0] * ya]); C.g = kac(A); C.gaz = kovalaGaz(A); }, neden: function (A) { return "burun buruna, " + mt(A) + ": yanından geçerek saldır"; } });
  ekle({ ad: "onuneGec", dal: "saldiri", kip: "gecis", kendiYonu: true, enAz: 2.5, enCok: 15, kosul: [KOSUL.gecisZamani, KOSUL.izinli], puan: function () { return 2.6; }, yap: function (A, C) {   /* oyuncunun 80 m yanindan, biraz yukarisindan gecer: birkac saniye onunde kalir, sira oyuncuda */
      var H = A.H; if (H.ilk) { H.yn = -yakinYan(A); H.gecT = A.d.zaman; } var v = A.Vo > 40 ? birim(A.oy.v) : A.oy.i, y = 80 * H.yn; if (A.aO > 0.9) { H.gectiT = A.d.zaman; C.yon = birim([A.D[0] + v[0] * 700 - v[2] * y, A.D[1] + v[1] * 700 + 35, A.D[2] + v[2] * 700 + v[0] * y]); C.gaz = 1; } else { C.yon = birim([v[0] - v[2] * H.yn * 0.12, 0.12, v[2] + v[0] * H.yn * 0.12]); C.gaz = A.V > A.Vo + 25 ? 0.2 : 0.8; } C.g = A.cevik; },
    neden: function (A) { return "hızım fazla, " + mt(A) + ": yanından geçip önüne çık"; } });
  /* hazirlik: bos bekleme yok, her biri sonraki saldiriya yer ve hiz kazandirir */
  ekle({ ad: "yandanGec", dal: "hazirlik", kip: "gecis", enAz: 1, enCok: 3, kosul: [KOSUL.cokYakin], puan: function () { return 3; }, yap: function (A, C) { var s = -yakinYan(A); C.yon = yanaCevir(birim(A.u.v), s * 0.35, 0.28); C.g = A.tam; C.gaz = 0.8; }, neden: function (A) { return "çarpışacağız, " + mt(A) + ": yandan yukarı geç"; } });
  ekle({ ad: "yuksekYoyo", dal: "hazirlik", kip: "kovala", enAz: 2, enCok: 4, kosul: [KOSUL.hizliYaklasir], puan: function (A) { return 1.05 + kis((A.yak - 38) / 120, 0, 0.4); }, yap: function (A, C) { var y = arkasi(A, 250, 0); C.yon = birim([y[0], y[1] + (A.H.t < 2 ? 0.75 : 0.1), y[2]]); C.g = kac(A); C.gaz = 0.6; }, neden: function (A) { return "çok hızlı yaklaşıyorum, +" + Math.round(A.yak) + " m/sn: yukarı çek, geçip gitme"; } });
  ekle({ ad: "alcakYoyo", onle: true, dal: "hazirlik", kip: "kovala", enAz: 2, enCok: 4, kosul: [KOSUL.geridekalir], puan: function (A) { return 0.95 + kis((AY.kose - A.V) / 200, 0, 0.3); }, yap: function (A, C) { var y = A.on.yon; C.yon = birim([y[0], y[1] - (A.H.t < 2 ? 0.4 : 0), y[2]]); C.g = kac(A); C.gaz = 1; }, neden: function (A) { return "geride kalıyorum, hızım " + Math.round(A.V) + " m/sn: alçalıp içeriden kes"; } });
  ekle({ ad: "geriTakip", dal: "hazirlik", kip: "kovala", enAz: 2, enCok: 7, kosul: [KOSUL.kuyrukta, KOSUL.yerVar], puan: function (A) { return (A.m < 1800 ? 1 : 0.6) + (A.hazirSn < 3 && A.ucus < A.Z.sn[0] ? 0.5 : 0); }, yap: function (A, C) { C.yon = arkasi(A, kis((A.m - 300) / 1200, 0, 1) * 350, 0); C.g = kac(A); C.gaz = kovalaGaz(A); }, neden: function (A) { return "arkasındayım, " + mt(A) + ", füzeye " + Math.max(0, A.hazirSn).toFixed(0) + " sn: kuyruğunda kal"; } });
  ekle({ ad: "ayril", dal: "hazirlik", kip: "acil", enAz: 2.5, enCok: 5, kosul: [KOSUL.fazlaYakin, KOSUL.yerVar, KOSUL.uzerimdeDegil, KOSUL.sabirli], puan: function (A) { return KOSUL.atamayacakKadarYakin(A) ? 1.9 + 0.05 * Math.min(20, A.salSn - 8) : A.d.duzey < 4 ? 0.55 : A.hazirSn > 5 ? 0.95 : 0.6; }, yap: function (A, C) { if (A.H.ilk) A.H.yn = -yakinYan(A); C.yon = duzDon(A, birim([-A.bd[0] + A.bd[2] * A.H.yn * 0.6, 0.12, -A.bd[2] - A.bd[0] * A.H.yn * 0.6])); C.g = A.cevik; C.gaz = 1; }, neden: function (A) { return mt(A) + " çok yakın, füzeye " + Math.max(0, A.hazirSn).toFixed(0) + " sn: açıl, dönüp yeniden saldır"; } });
  ekle({ ad: "burunBurunaDon", dal: "hazirlik", kip: "acil", enAz: 2.5, enCok: 7, kosul: [KOSUL.hatTutmadi, KOSUL.yerVar, KOSUL.uzerimdeDegil], puan: function (A) { return A.m < 2300 ? 2.2 : 0; }, yap: function (A, C) { if (A.H.ilk) A.H.yn = -yakinYan(A); C.yon = duzDon(A, birim([-A.bd[0] + A.bd[2] * A.H.yn * 0.4, 0.1, -A.bd[2] - A.bd[0] * A.H.yn * 0.4])); C.g = A.cevik; C.gaz = 1; }, neden: function (A) { return "iki kez hizalanamadım, " + mt(A) + ": açıl, burun buruna dön"; } });
  ekle({ ad: "don", dal: "hazirlik", kip: "kovala", enAz: 1.5, enCok: 6.5, kosul: [KOSUL.burnuDisarda], puan: function (A) { return 0.9 + kis((A.salSn - 6) / 20, 0, 0.6); }, yap: function (A, C) { C.yon = donusYonu(A, 0); C.g = kac(A); C.gaz = donusGaz(A); }, neden: function (A) { return "burnum " + Math.round(A.aR * 57.3) + "° dışarıda, " + mt(A) + ": ona dön"; } });
  ekle({ ad: "tirmanDon", dal: "hazirlik", kip: "kovala", enAz: 2.2, enCok: 5, kosul: [KOSUL.burnuDisarda, KOSUL.hizFazla], puan: function (A) { return (A.aR > 1.6 ? 1.05 : 0.8) + kis((A.salSn - 6) / 25, 0, 0.4); }, yap: function (A, C) { C.yon = donusYonu(A, 0.45); C.g = kac(A); C.gaz = A.V > 262 ? 0.2 : 1; }, neden: function (A) { return "hızım fazla, " + Math.round(A.V) + " m/sn: tırmanarak dön, yükseklik kazan"; } });
  ekle({ ad: "dalDon", dal: "hazirlik", kip: "kovala", enAz: 2.2, enCok: 5, kosul: [KOSUL.burnuDisarda, KOSUL.yukseklikFazla], puan: function (A) { return (A.V < 185 ? 1.6 : A.V < 215 ? 1.1 : 0.75) + kis((A.salSn - 6) / 25, 0, 0.4); }, yap: function (A, C) { C.yon = donusYonu(A, -0.35); C.g = kac(A); C.gaz = 1; }, neden: function (A) { return "yükseğim, " + Math.round(A.yer) + " m: dalarak dön, hız kazan"; } });
  ekle({ ad: "yerKap", dal: "hazirlik", kip: "kovala", enAz: 2, enCok: 8, kosul: [KOSUL.yerVar, KOSUL.burnuIceride], puan: function (A) { return 0.8; }, yap: function (A, C) { if (A.H.ilk) A.H.yk = 120 + 200 * zar(A.H); var v = A.Vo > 40 ? birim(A.oy.v) : A.oy.i, r = A.K.mesafe, y = A.H.yn * r * 0.45; C.yon = birim([A.D[0] - v[0] * r - v[2] * y, A.D[1] - v[1] * r + A.H.yk, A.D[2] - v[2] * r + v[0] * y]); C.g = kac(A); C.gaz = kovalaGaz(A); }, neden: function (A) { return "füzeye " + Math.max(0, A.hazirSn).toFixed(0) + " sn, " + mt(A) + ": arka yanında yer kap"; } });
  ekle({ ad: "toplan", dal: "hazirlik", kip: "nefes", enAz: 3, enCok: 5, kosul: [KOSUL.yorgun], puan: function (A) { return 1 + (A.d.duzey < 3 ? 0.6 : 0.2) - (A.H.son.toplan !== undefined && A.d.zaman - A.H.son.toplan < 14 ? 1 : 0); }, yap: function (A, C) { C.yon = birim([A.u.v[0], A.V * (A.V < AY.kose ? -0.03 : 0.12), A.u.v[2]]); C.g = 0.14; C.gaz = A.V < AY.kose ? 1 : 0.35; }, neden: function (A) { return "yoruldum, hızım " + Math.round(A.V) + " m/sn: kısa süre gevşek uç, hız topla"; } });
  /* duzey 1 hic ates etmez; eskiden sonsuza kadar arkada donuyordu. Simdi hizini alamaz, yandan gecip 6-9 sn onde duz ucar: sira oyuncuda (oyun karari) */
  ekle({ ad: "acemiGec", dal: "hazirlik", kip: "nefes", enAz: 6, enCok: 14, kosul: [function (A) { return A.d.duzey === 1 && A.oynar && A.m < 2600 && (A.H.dav && A.H.dav.ad === "acemiGec" || !(A.d.zaman - A.H.agT < 5)); }], puan: function () { return 2.8; }, yap: function (A, C) {
      var H = A.H; if (H.ilk) H.yn = -yakinYan(A); H.agT = A.d.zaman; var v = A.Vo > 40 ? birim(A.oy.v) : A.oy.i, y = 90 * H.yn; if (A.aO > 0.9) { C.yon = birim([A.D[0] + v[0] * 700 - v[2] * y, A.D[1] + v[1] * 700 + 30, A.D[2] + v[2] * 700 + v[0] * y]); C.g = A.tam; C.gaz = A.V < A.Vo + 70 ? 1 : 0.5; } else { C.yon = birim([A.u.v[0], A.V * 0.02, A.u.v[2]]); C.g = 0.16; C.gaz = A.V > Math.max(175, A.Vo - 15) ? 0.1 : 0.8; } }, neden: function () { return "hızımı alamadım, önüne çıktım"; } });
  ekle({ ad: "kanatBekle", dal: "hazirlik", kip: "kovala", enAz: 3, enCok: 12, kosul: [function (A) { return !!A.d.filo && A.d.filo.izin.length >= A.d.filo.kapasite && A.d.filo.izin.every(function (x) { return x.d !== A.d; }); }], puan: function () { return 1.5; }, yap: function (A, C) { var r = A.m > 2600 ? 0.35 : 0.8; C.yon = birim([-A.bd[2] * A.H.yn + A.bd[0] * (A.m > 3000 ? r + 0.4 : A.m < 2300 ? -r : 0), kis((A.oy.poz[1] + 250 - A.u.poz[1]) / 900, -0.4, 0.4), A.bd[0] * A.H.yn + A.bd[2] * (A.m > 3000 ? r + 0.4 : A.m < 2300 ? -r : 0)]); C.g = 0.45; C.gaz = A.V < 225 ? 1 : 0.55; }, neden: function (A) { return "iki arkadaşım saldırıyor: yanda dön, sıra bekle"; } });

  /* ---- ISARET: saldiridan en az 1,3 sn once kanat sallar ve haber birakir ---- */
  function isaretle(A) {
    var H = A.H, d = A.d; if (!atisDavranisi(A) || !A.taze || d.botSeri > 0 || A.aR > 1.2 || !(H.dav.silah && fuzeAtar(A) || topAtar(A))) return;
    if (d.zaman - H.niyetT > AY.isaretOmur || d.sonSal > H.niyetT) { if (d.zaman - H.niyetT < 3) return; H.niyetT = d.zaman; H.salla = 0.9; d.olay.push(niyetOlayi(d, fuzeAtar(A) ? "fuze" : "top")); }
  }
  /* FIRSAT ATISI: acemi ve orta pilot baska manevradayken de burnu oyuncunun ustunden geciyorsa uyari izi atar (sirasi varsa) */
  function atisDavranisi(A) { return !!A.H.dav.silah || A.d.duzey > 1 && A.d.duzey < 4 && !!A.d.bey.uyari && A.d.sav > A.P.ilk - 2 && !A.H.gidiyor && A.aR < 0.9 && A.oynar && izinAl(A); }
  /* birazdan hangi silahi kullanabilir */
  function fuzeAtar(A) { return !!A.P.fz && KOSUL.yonUygun(A) && A.hazirSn < 1.6 && A.ucus < A.Z.sn[1] * 1.1 && A.ucus > enAzUcus(A); }
  function enAzUcus(A) { return A.Z.sn[0] + (A.d.duzey > 3 ? 0 : A.aO < 0.9 ? AY.ucusPay * 1.5 : A.aO > 2.1 ? AY.ucusPay : 0.3); }
  function topAtar(A) { return !!A.P.se && !!A.on && A.on.t < AY.izSn + 0.5 && A.aR < 0.9; }
  /* ekran icin: pilot oyuncunun neresinde (karara girmez) */
  function niyetOlayi(d, s) { var D = fark(d.ra.poz, d.oy.poz), m = boy(D), i = ileri(d.oy), a = aci(i, birim(D)); return { tur: "niyet", kim: "ra", ne: s, m: m, aci: a, arka: a > 2, yan: D[2] * i[0] - D[0] * i[2] >= 0 ? 1 : -1, poz: d.ra.poz.slice() }; }
  /* saldiri isaretinin yazisi. Pilot onunde ve yakindaysa yazi yok (kanat sallayisi gorunur) */
  function isaretYazi(o) { if (o.aci < 0.6 && o.m < 1500) return null; return (o.aci < 0.6 ? "Önünde" : o.arka ? "Arkanda" : o.yan > 0 ? "Sağında" : "Solunda") + ": saldırıya geçiyor"; }
  function izinler(A) {
    var H = A.H, d = A.d, s = H.dav.silah, f = !s && atisDavranisi(A), t = d.zaman - H.niyetT, uy = !!s && A.hazirSn <= 0 && t >= AY.isaret && t < AY.isaretOmur && (d.sonSal || 0) <= H.niyetT + 1e-6 && A.gorur && A.taze;
    d.kz.fuzeIzni = uy && KOSUL.yonUygun(A) && A.ucus > enAzUcus(A); d.kz.topIzni = (!!s || f) && t >= AY.isaret && t < AY.isaretOmur && A.gorur && A.taze && (s !== "kafa" || !!A.P.kafa || !!d.bey.uyari);   /* burun buruna acemi ve orta pilot yalniz yandan gecen uyari serisi atar */
  }

  /* onlem noktasi: gordugu donusu surdurur (insan da oyle yapar). Oyuncu o arada yon degistirdiyse yanilir ve kacirir */
  function donusluOnlem(u, y) { var o = kok.SAVAS.onleme(u, y), I = y.I, T = Math.min(o.t, 1.5) + y.z, k, c; if (!I) return o; k = 0.5 * T * T; c = o.t * kok.SAVAS.A.mermiHiz; return { t: o.t, yon: birim([o.yon[0] * c + I[0] * k, o.yon[1] * c + I[1] * k, o.yon[2] * c + I[2] * k]) }; }
  /* ---- TOP: nisan hatasi yavas gezer, ilk seri uyari izidir (savas.js'teki ayarli sayilar) ---- */
  function nisanAl(A, C) {
    var H = A.H, d = A.d, P = A.P, SA = kok.SAVAS.A, m = A.m, sert = H.oyG >= 2.5;
    if (m < SA.botMenzil * 1.3 && A.aR < 0.35 && A.aO > 2.2 && !sert) H.otur = Math.min(10, H.otur + A.dt); else H.otur = Math.max(0, H.otur - A.dt * (sert ? 8 : 1));
    var hk = P.ha * (1 - 0.085 * H.otur), hx = hk * Math.sin(d.zaman * 0.83 + d.faz), hy = hk * 0.6 * Math.sin(d.zaman * 1.17 + d.faz * 2), B = d.bey; if (d.zaman - B.sonSeri > (d.duzey < 4 ? 4 : 9)) B.uyari = true;
    if (!A.on || A.on.t > AY.izSn + 0.25 || A.aR > 0.65) { H.ek[0] = H.ek[1] = H.ek[2] = 0; H.nisO = null; H.gecis = 9999; return 9; }
    var iz = B.uyari && d.duzey < 4, o = hx, c = iz ? A.on.yon : C.yon; if (iz) { o = kis(hx, -9 / m, 9 / m) + AY.izYan / m * H.yn; hy = kis(hy, -9 / m, 9 / m); H.gecis = aci(A.bir, A.on.yon) * A.on.t * kok.SAVAS.A.mermiHiz; }   /* gecis: su an atsa mermi oyuncunun kac m yanindan gecer (pilotun kendi tahmini) */
    else if (B.uyari) o += kis(18 / m, 0.02, 0.06) * H.yn;
    var h = birim([c[0] - c[2] * o, c[1] + hy, c[2] + c[0] * o]), nis = aci(A.bir, h), e = H.ek, i;
    if (!H.dav.silah || H.dav.kendiYonu) { H.nisO = null; return 9; }   /* manevrasini bozmaz: yalniz gecisi hesaplar */
    /* donen hedefte burun hep biraz geride kalir: pilot farki birkac saniyede ekleyerek kapatir */
    if (nis < 0.35) for (i = 0; i < 3; i++) e[i] = kis(e[i] + (h[i] - A.bir[i]) * A.dt * 1.4, -0.22, 0.22); else e[0] = e[1] = e[2] = 0;
    /* nisan noktasi kayiyorsa kayma hizi kadar onune doner */
    var W = H.nisH, O = H.nisO; for (i = 0; i < 3; i++) W[i] = O ? W[i] + (kis((h[i] - O[i]) / A.dt, -0.6, 0.6) - W[i]) * Math.min(1, A.dt * 3) : 0; H.nisO = h; C.yon = birim([h[0] + e[0] + W[0] * 0.3, h[1] + e[1] + W[1] * 0.3, h[2] + e[2] + W[2] * 0.3]); return nis;
  }
  function izHazir(A) { return A.d.bey.uyari && A.d.duzey < 4 && KOSUL.izYetisir(A) && A.m > 250 && A.H.gecis > 12 && A.H.gecis < AY.izEnCok * (KOSUL.caresiz(A) || A.aO < 0.7 ? 1.35 : 1); }   /* uyari izi: burnu oyuncunun hemen yanina oturmadan atmaz */
  function topAtesi(A, nis, atesEt) {
    var d = A.d, B = d.bey, SA = kok.SAVAS.A; d.botDur -= A.dt; if (d.botSeri > 0 && !d.kz.topIzni) d.botSeri = 1e-9;   /* davranis degisti: seri yarim kalir */
    if (d.botSeri > 0) { d.botSeri -= A.dt; if ((d.bek.ra -= A.dt) <= 0 && d.botSeri > 0) { d.bek.ra = SA.mermiAra * 1.6; atesEt(d, A.u, "ra"); } if (d.botSeri <= 0) { d.botDur = Math.max(1.1, A.P.ar * 0.5); B.sonSeri = d.zaman; if (!B.uyari) B.sonIs = d.zaman; B.uyari = d.zaman - B.sonIs < A.P.ar; } }
    else if (d.kz.topIzni && A.P.se && d.botDur <= 0 && d.sav > A.P.ilk && A.m > 120 && (nis < SA.botAtesAci * 0.7 && A.aR < 0.3 && A.m < SA.botMenzil && !(B.uyari && d.duzey < 4) || izHazir(A))) { d.botSeri = A.P.se; d.sonSal = d.zaman; if (!B.ilkSeri) B.ilkSeri = d.zaman; }
  }
  /* kose hizinin altinda donus gevser: motorun surdurebilecegi g'nin biraz ustu (230 m/sn'de ~7 g, hizin karesiyle duser). Hiz tukenirse savasamaz (kural 1) */
  function enerjiSuz(A, C) { var n = 7 * A.V * A.V / 52900 * (A.V < 200 ? 0.8 : 1); if (!C.tamG) C.g = Math.max(0.14, Math.min(C.g, (n - 1) / 8 + 0.05)); }   /* tamG: kirilmanin ilk 5 saniyesi, hiz bilerek harcanir (kural 8) */
  /* istenen yonu tabana ve tavana gore yumusat: guvenlik davranisi boylece az gerekir */
  function yukseklikSuz(A, C) {
    var y = C.yon, dy = A.yer, enAsagi = dy < AY.guvenli ? kis((AY.guvenli - dy) / 500, 0, 0.35) : -kis((dy - AY.guvenli) / 1500, 0.02, 0.8); if (y[1] < enAsagi) C.yon = y = birim([y[0], enAsagi, y[2]]);
    if (A.d.duzey < 4 && dy > 2400) C.yon = birim([y[0], y[1] - kis((dy - 2400) / 1500, 0, 1) * 0.35, y[2]]);   /* acemi ve orta pilot alcakta kalir (oyun karari) */
  }

  /* ---- TEK KAPI: savas.js her adimda bunu cagirir, kol (pitch, roll, yaw, gaz) alir ---- */
  function ucur(d, dt, zemin, atesEt) {
    var u = d.ra, P = kok.SAVAS.DZ[d.duzey], H = hafiza(d), A = ORTAK, C = CIK; H.birik += dt; if (H.kol && H.birik < AY.kare) return H.kol; dt = H.birik; H.birik = 0; A.dt = dt;   /* fizik saniyede 120 adim olsa da pilot saniyede 60 kez dusunur, arada kol yerinde kalir */ algila(d, H, P, u, zemin, A); H.t += dt; kararVer(A); A.on = !H.dav.onle && (d.duzey > 3 || !d.bey.uyari || A.aR > 0.9) ? null : A.taze ? donusluOnlem(u, A.oy) : { yon: A.bd, t: 0 }; C.g = A.tam; C.gaz = 1; C.fren = C.tamG = false; H.dav.yap(A, C); H.ilk = false; d.kip = H.dav.kip;
    if (!H.dav.acil && d.kip !== "ders") { isaretle(A); izinler(A); topAtesi(A, H.nis = nisanAl(A, C), atesEt); yukseklikSuz(A, C); enerjiSuz(A, C); } else { d.kz.fuzeIzni = d.kz.topIzni = false; d.botSeri = 0; }
    var g = kok.SAVAS.yonelt(u, C.yon, C.g); g.gaz = C.gaz; g.fren = C.fren; if (d.duzey === 1 && A.aO < 0.7 && A.m > 500 && A.V > 200) { g.gaz = 0.05; g.fren = A.V > 225; }   /* acemi pilot kacarken hizini koruyamaz: arkasindaki oyuncu yetisir (oyun karari) */
    if (H.salla > 0) { H.salla -= dt; if (A.yer > 500) g.roll = kis(g.roll + (Math.floor(H.salla / 0.3) % 2 ? -0.45 : 0.45), -1, 1); } H.kol = g; return g;
  }

  /* ANAHTAR: adrese ?pilot=eski yazilinca (ya da KARAR.AY.acik = false) eski pilot ucar. Gunluk yalniz bu bilgisayarda ve ?pilotgunluk=1 ile acilir */
  var ADR = kok.location; if (ADR && /[?&]pilot=eski(&|$)/.test(ADR.search)) AY.acik = false; if (ADR && /^(127\.0\.0\.1|localhost)$/.test(ADR.hostname) && /[?&]pilotgunluk=1(&|$)/.test(ADR.search)) { AY.gunluk = true; AY.yaz = function (s) { console.log(s); }; }
  kok.KARAR = { AY: AY, KISI: KISI, KOSUL: KOSUL, AGAC: AGAC, AD: AD, ekle: ekle, ucur: ucur, filo: filo, saldiriyor: saldiriyor, isaretYazi: isaretYazi, acikMi: function () { return AY.acik; } };
})(typeof window !== "undefined" ? window : this);
