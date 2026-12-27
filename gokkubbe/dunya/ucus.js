/* GERCEK UCUS MODELI (DOM'suz; tarayicida window.UCUS, sinamada da kosar). SI birimleri: m, s, kg, N, rad.
   KAYNAKLAR ve guven: ARASTIRMA-F16-FIZIK-23ARA.md. Kuvvet, moment, sonum, itki, eylemsizlik ve kumanda yuzeyi sinirlari NASA TP-1538 / Stevens & Lewis F-16 tablolarindan.
   Alti serbestlik derecesi: uc kuvvet + uc moment. Ucagi donduren sey kumanda yuzeyleridir; ucus bilgisayari yuzeyleri hareket ettirir, yuzeylerin acisi ve hizi sinirlidir.
   Atmosfer: ISA. Yercekimi 9,80665. "ayar" yazan sayi yayimlanmis veri degildir.
   Eksen: x dogu, y yukari, z guney. Yonelim kuaterniyon q = [x,y,z,w]; govde: ileri -z, sag +x, yukari +y. */
(function (kok) {
  "use strict";
  var G = 9.80665;
  var UCAK = {
    S: 27.87, b: 9.144, c: 3.45, kutleBos: 9000, yakit: 3200,                  /* bos agirlik pilot ve top dahil; yayimlanan 8.273-8.936 kg */
    itkiKuru: 76300, itkiArt: 129000, yakitKuru: 1.71, yakitArt: 6.6,          /* N (GE veri sayfasi, F110-GE-129), kg/s (model ciktisi, guven dusuk) */
    J: [12875, 75674, 85552, 1331], hMotor: 217,                               /* Ixx, Iyy, Izz, Ixz kg m2; motor acisal momentumu */
    elEn: 25, ailEn: 21.5, rudEn: 30, elHiz: 60, ailHiz: 80, rudHiz: 120, eyleyici: 20.2,   /* derece, derece/sn, 1/sn */
    gAzami: 9, gAsgari: -3,
    takimBoy: 1.86, kalkisHiz: 75,
    /* INIS TAKIMI: teker noktalari modelden (dingil arasi 4,0 m, iz 2,3 m). Yay: duruk cokme 12 cm. Sinirlar: tasarim dikey hizi 10 ft/sn = 3,05 m/sn (MIL-A-8862 kara ucagi); kirilma, sekme sonumu ve toprak surtunmesi oyun karari. */
    duruk: 0.12, strok: 0.34, sonum: 3.6, sonumGeri: 8.5, dikKir: 6.5, dikPatla: 25, dikParca: 11, siyir: { dik: 2.5, yy: 0.9, ib: 0.05, hiz: 75, sure: 1.5, hasar: 0.05 }, kopAlan: 0.171, kopCl: 0.0609, kopDum: 0.55, kopSur: 0.03, kayP: 0.20, kayT: 0.38,   /* siyirma ve kayma: oyun karari, kayP olculmus aluminyum degeri */
    govdeBoy: 0.93, anaZ: 1.1, burunZ: -2.93, iz: 1.17
  };
  /* Sutunlar: hucum acisi -10..45 derece (5'er). cx ve cm satirlari: yukselis dumeni -24..24 (12'ser). cl, cn: kayma |0..30| (5'er), isareti kaymanin isareti. dl/dn: kayma -30..30 (10'ar), 20 derece kanatcik / 30 derece dumen icin.
     Itki lbf (F100-PW-200, ucaga takili): satir irtifa 0..50.000 ft (10.000'er), sutun Mach 0..1 (0,2'ser). */
  var AERO = {
    cz: [.770, .241, -.100, -.415, -.731, -1.053, -1.355, -1.646, -1.917, -2.120, -2.248, -2.229],
    cxq: [-.267, -.110, .308, 1.34, 2.08, 2.91, 2.76, 2.05, 1.50, 1.49, 1.83, 1.21],
    cyr: [.882, .852, .876, .958, .962, .974, .819, .483, .590, 1.21, -.493, -1.04],
    cyp: [-.108, -.108, -.188, .110, .258, .226, .344, .362, .611, .529, .298, -2.27],
    czq: [-8.80, -25.8, -28.9, -31.4, -31.2, -30.7, -27.7, -28.2, -29.0, -29.8, -38.3, -35.3],
    clr: [-.126, -.026, .063, .113, .208, .230, .319, .437, .680, .100, .447, -.330],
    clp: [-.360, -.359, -.443, -.420, -.383, -.375, -.329, -.294, -.230, -.210, -.120, -.100],
    cmq: [-7.21, -.540, -5.23, -5.26, -6.11, -6.64, -5.69, -6.00, -6.20, -6.40, -6.60, -6.00],
    cnr: [-.380, -.363, -.378, -.386, -.370, -.453, -.550, -.582, -.595, -.637, -1.02, -.840],
    cnp: [.061, .052, .052, -.012, -.013, -.024, .050, .150, .130, .158, .240, .150],
    cx: [
      [-.099, -.081, -.081, -.063, -.025, .044, .097, .113, .145, .167, .174, .166],
      [-.048, -.038, -.040, -.021, .016, .083, .127, .137, .162, .177, .179, .167],
      [-.022, -.020, -.021, -.004, .032, .094, .128, .130, .154, .161, .155, .138],
      [-.040, -.038, -.039, -.025, .006, .062, .087, .085, .100, .110, .104, .091],
      [-.083, -.073, -.076, -.072, -.046, .012, .024, .025, .043, .053, .047, .040]],
    cm: [
      [.205, .168, .186, .196, .213, .251, .245, .238, .252, .231, .198, .192],
      [.081, .077, .107, .110, .110, .141, .127, .119, .133, .108, .081, .093],
      [-.046, -.020, -.009, -.005, -.006, .010, .006, -.001, .014, .000, -.013, .032],
      [-.174, -.145, -.121, -.127, -.129, -.102, -.097, -.113, -.087, -.084, -.069, -.006],
      [-.259, -.202, -.184, -.193, -.199, -.150, -.160, -.167, -.104, -.076, -.041, -.005]],
    cl: [
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [-.001, -.004, -.008, -.012, -.016, -.022, -.022, -.021, -.015, -.008, -.013, -.015],
      [-.003, -.009, -.017, -.024, -.030, -.041, -.045, -.040, -.016, -.002, -.010, -.019],
      [-.001, -.010, -.020, -.030, -.039, -.054, -.057, -.054, -.023, -.006, -.014, -.027],
      [.000, -.010, -.022, -.034, -.047, -.060, -.069, -.067, -.033, -.036, -.035, -.035],
      [.007, -.010, -.023, -.034, -.049, -.063, -.081, -.079, -.060, -.058, -.062, -.059],
      [.009, -.011, -.023, -.037, -.050, -.068, -.089, -.088, -.091, -.076, -.077, -.076]],
    cn: [
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [.018, .019, .018, .019, .019, .018, .013, .007, .004, -.014, -.017, -.033],
      [.038, .042, .042, .042, .043, .039, .030, .017, .004, -.035, -.047, -.057],
      [.056, .057, .059, .058, .058, .053, .032, .012, .002, -.046, -.071, -.073],
      [.064, .077, .076, .074, .073, .057, .029, .007, .012, -.034, -.065, -.041],
      [.074, .086, .093, .089, .080, .062, .049, .022, .028, -.012, -.002, -.013],
      [.079, .090, .106, .106, .096, .080, .068, .030, .064, .015, .011, -.001]],
    dlda: [
      [-.041, -.052, -.053, -.056, -.050, -.056, -.082, -.059, -.042, -.038, -.027, -.017],
      [-.041, -.053, -.053, -.053, -.050, -.051, -.066, -.043, -.038, -.027, -.023, -.016],
      [-.042, -.053, -.052, -.051, -.049, -.049, -.043, -.035, -.026, -.016, -.018, -.014],
      [-.040, -.052, -.051, -.052, -.048, -.048, -.042, -.037, -.031, -.026, -.017, -.012],
      [-.043, -.049, -.048, -.049, -.043, -.042, -.042, -.036, -.025, -.021, -.016, -.011],
      [-.044, -.048, -.048, -.047, -.042, -.041, -.020, -.028, -.013, -.014, -.011, -.010],
      [-.043, -.049, -.047, -.045, -.042, -.037, -.003, -.013, -.010, -.003, -.007, -.008]],
    dldr: [
      [.005, .017, .014, .010, -.005, .009, .019, .005, .000, -.005, -.011, .008],
      [.007, .016, .014, .014, .013, .009, .012, .005, .000, .004, .009, .007],
      [.013, .013, .011, .012, .011, .009, .008, .005, -.002, .005, .003, .005],
      [.018, .015, .015, .014, .014, .014, .014, .015, .013, .011, .006, .001],
      [.015, .014, .013, .013, .012, .011, .011, .010, .008, .008, .007, .003],
      [.021, .011, .010, .011, .010, .009, .008, .010, .006, .005, .000, .001],
      [.023, .010, .011, .011, .011, .010, .008, .010, .006, .014, .020, .000]],
    dnda: [
      [.001, -.027, -.017, -.013, -.012, -.016, .001, .017, .011, .017, .008, .016],
      [.002, -.014, -.016, -.016, -.014, -.019, -.021, .002, .012, .016, .015, .011],
      [-.006, -.008, -.006, -.006, -.005, -.008, -.005, .007, .004, .007, .006, .006],
      [-.011, -.011, -.010, -.009, -.008, -.006, .000, .004, .007, .010, .004, .010],
      [-.015, -.015, -.014, -.012, -.011, -.008, -.002, .002, .006, .012, .011, .011],
      [-.024, -.010, -.004, -.002, -.001, .003, .014, .006, -.001, .004, .004, .006],
      [-.022, .002, -.003, -.005, -.003, -.001, -.009, -.009, -.001, .003, -.002, .001]],
    dndr: [
      [-.018, -.052, -.052, -.052, -.054, -.049, -.059, -.051, -.030, -.037, -.026, -.013],
      [-.028, -.051, -.043, -.046, -.045, -.049, -.057, -.052, -.030, -.033, -.030, -.008],
      [-.037, -.041, -.038, -.040, -.040, -.038, -.037, -.030, -.027, -.024, -.019, -.013],
      [-.048, -.045, -.045, -.045, -.044, -.045, -.047, -.048, -.049, -.045, -.033, -.016],
      [-.043, -.044, -.041, -.041, -.040, -.038, -.034, -.035, -.035, -.029, -.022, -.009],
      [-.052, -.034, -.036, -.036, -.035, -.028, -.024, -.023, -.020, -.016, -.010, -.014],
      [-.062, -.034, -.027, -.028, -.027, -.027, -.023, -.023, -.019, -.009, -.025, -.010]],
    idle: [
      [1060, 635, 60, -1020, -2700, -3600],
      [670, 425, 25, -170, -1900, -1400],
      [880, 690, 345, -300, -1300, -595],
      [1140, 1010, 755, 350, -247, -342],
      [1500, 1330, 1130, 910, 600, -200],
      [1860, 1700, 1525, 1360, 1100, 700]],
    mil: [
      [12680, 12680, 12610, 12640, 12390, 11680],
      [9150, 9150, 9312, 9839, 10176, 9848],
      [6200, 6313, 6610, 7090, 7750, 8050],
      [3950, 4040, 4290, 4660, 5320, 6100],
      [2450, 2470, 2600, 2840, 3250, 3800],
      [1400, 1400, 1560, 1660, 1930, 2310]],
    max: [
      [20000, 21420, 22700, 24240, 26070, 28886],
      [15000, 15700, 16860, 18910, 21075, 23319],
      [10800, 11225, 12250, 13760, 15975, 18300],
      [7000, 7323, 8154, 9285, 11115, 13484],
      [4000, 4435, 5000, 5700, 6860, 8642],
      [2500, 2600, 2835, 3215, 3950, 5057]],
    cdMach: [[0.81, 0], [1.1, 0.023], [1.8, 0.015]],                            /* JSBSim f16.xml */
    ucgenK: [[0.85, 0], [1, 0.03], [1.2, 0.05], [1.5, 0.15], [2, 0.3], [2.4, 0.42]], /* ses ustunde kaldirmanin ek suruklemesi: dogrusal kuram K = kok(M2-1)/4 eksi ses alti 0,13; 1 Mach cevresi ayar */
    sikisma: [[1.2, 1], [1.6, 0.85], [2, 0.65], [2.4, 0.52]],                    /* ses ustunde kaldirma egimi 4/kok(M2-1) ile azalir */
    sesUstu: [[1, 1], [1.2, 1.069], [1.4, 1.147], [1.6, 1.24], [1.8, 1.35], [2, 1.46], [2.4, 1.6]],   /* itki orani, F100-PW-229.xml (40.000 ft: 1 / 1,06 / 1,13 / 1,22 / 1,33 / 1,45) */
    /* 60 derece hava freni: ek surukleme, her hucum acisinda ruzgara karsi ayni (0,05 x 0,9333). FlightGear F-16 aerodinamik dosyasi (kaynak gosterdigi rapor: NASA TN D-8176; raporun kendisi gorulmedi).
       Onceki tablo NASA TP-1538'den (JSBSim) geliyordu, duz ucusta 0,01 veriyordu; FlightGear'in F-16 gelistiricisi o veriyi hatali diye kapatmis. Tekerlek acikken 43 derecede kalir (JSBSim): x 0,717 */
    fren: 0.0467,
    /* YER ETKISI: kanat yere yaklasinca tasima artar. Sutunlar: yukseklik / kanat veteri, artis orani. Sayilar FlightGear F-16 aerodinamik dosyasindan (NASA TN D-8176'ya dayandirir; raporun kendisi gorulmedi).
       Tablonun "carpan" mi "eklenen katsayi" mi oldugu dogrulanamadi, carpan alindi: tekerler degerken tasima katsayisi 1'e yakin oldugu icin ikisi ayni sonucu verir (+%12); tasiyici cizgi kurami da ayni yukseklikte +%12,6 verir */
    yer: [[0, 0.229], [0.6, 0.105], [1, 0.034], [2, 0]]
  };
  function kur(UCAK, AERO) {
  /* yerde ucarken kanat ucu girdabi zayiflar, enduklenen surukleme azalir. exp(-2,48 (2h/b)^0,768): Hurt'un ders kitabindaki uc deger (h/b 1: %1,4 · 0,25: %23,5 · 0,1: %47,6) bu bagintiyla 1 puan icinde tutuyor */
  function yerSur(h) { return h > 16 ? 0 : Math.exp(-2.48 * Math.pow(2 * Math.max(h, 0.5) / UCAK.b, 0.768)); }
  /* RUZGAR: u.ruz = ucagin oldugu yerdeki hava akimi (m/sn, dunya eksenleri); ruzgar.js verir, yoksa hava durgun. Kanat, motor, gostergeler ve ucus bilgisayari HAVAYA gore hizi gorur; tekerler, arazi ve carpma YERE gore hizi */
  function havaV(u) { var r = u.ruz; return r ? [u.v[0] - r[0], u.v[1] - r[1], u.v[2] - r[2]] : u.v; }
  function hizH(u) { var v = havaV(u); return Math.hypot(v[0], v[1], v[2]); }
  /* gosterge hizi (CAS): pitot basinci -> deniz seviyesindeki karsiligi. 1 Mach ustunde Rayleigh bagintisi. */
  function cas(M, p) {
    var o = M <= 1 ? Math.pow(1 + 0.2 * M * M, 3.5) - 1 : 166.9216 * Math.pow(M, 7) / Math.pow(7 * M * M - 1, 2.5) - 1, k = o * p / 101325 + 1, m = Math.sqrt(5 * (Math.pow(k, 1 / 3.5) - 1));
    if (m > 1) for (var i = 0; i < 8; i++) m = 0.881285 * Math.sqrt(k * Math.pow(1 - 1 / (7 * m * m), 2.5)); return m * 340.294;
  }
  function hava(h) {
    h = Math.max(0, Math.min(20000, h));
    var T = h < 11000 ? 288.15 - 0.0065 * h : 216.65;
    var p = h < 11000 ? 101325 * Math.pow(T / 288.15, 5.25588) : 22632 * Math.exp(-G * (h - 11000) / (287.053 * 216.65));
    return { ro: p / (287.053 * T), ses: Math.sqrt(1.4 * 287.053 * T), T: T, p: p };
  }
  function dondur(q, v) {   /* v'yi q ile dondur */
    var x = q[0], y = q[1], z = q[2], w = q[3], a = v[0], b = v[1], c = v[2];
    var tx = 2 * (y * c - z * b), ty = 2 * (z * a - x * c), tz = 2 * (x * b - y * a);
    return [a + w * tx + y * tz - z * ty, b + w * ty + z * tx - x * tz, c + w * tz + x * ty - y * tx];
  }
  function carp(a, b) { return [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]; }
  function norm(q) { var n = Math.hypot(q[0], q[1], q[2], q[3]) || 1; return [q[0] / n, q[1] / n, q[2] / n, q[3] / n]; }
  function eksen(ax, a) { var s = Math.sin(a / 2); return [ax[0] * s, ax[1] * s, ax[2] * s, Math.cos(a / 2)]; }
  var nok = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; };
  var kis = function (x, a, b) { return x < a ? a : x > b ? b : x; };

  /* tablo okuma: a derece */
  function t1(T, a) { var s = kis(a / 5 + 2, 0, 10.9999), k = s | 0, f = s - k; return T[k] + (T[k + 1] - T[k]) * f; }
  function t2(T, a, y) { var s = kis(y, 0, T.length - 1.0001), k = s | 0, f = s - k, x = t1(T[k], a); return x + (t1(T[k + 1], a) - x) * f; }
  function tm(T, M) { if (M <= T[0][0]) return T[0][1]; for (var i = 1; i < T.length; i++) if (M <= T[i][0]) { var a = T[i - 1], b = T[i]; return a[1] + (b[1] - a[1]) * (M - a[0]) / (b[0] - a[0]); } return T[T.length - 1][1]; }
  function tIt(T, M, h) { var x = kis(h / 3048, 0, 4.9999), y = kis(M / 0.2, 0, 4.9999), i = x | 0, j = y | 0, f = x - i, g = y - j; return (T[i][j] * (1 - g) + T[i][j + 1] * g) * (1 - f) + (T[i + 1][j] * (1 - g) + T[i + 1][j + 1] * g) * f; }
  var DR = Math.PI / 180;
  /* takili itki (N): guc 0 rolanti, 1 azami kuru, 2 tam art yakici. F100-PW-200 tablosu, F110-GE-129'un yayimlanan itkisine oranlanir (17.155 / 14.670 ve 29.000 / 23.830 lb). 1 Mach ustu: sesUstu; sabit hava aliginda dik sok kaybinin yarisi (ayar) */
  function itkiHesap(kuru, art, M, h) {
    var a = tIt(AERO.idle, M, h) * 4.448 * (AERO.rolO || 1), b = tIt(AERO.mil, M, h) * 4.448 * (AERO.kuruO || 1.169), c = tIt(AERO.max, M, h) * 4.448 * (AERO.artO || 1.217);
    var T = art > 0 ? b + (c - b) * art : a + (b - a) * kuru; if (M > 1) { T *= tm(AERO.sesUstu, M); if (M > 1.3) T *= 1 - 0.14 * (M - 1.3) / 0.7; } return T;
  }
  /* normal kuvvet katsayisi (yukari +). flap: takim acikken arka kenar 20 derece iner (ayar: 13 derece hucumda ~134 knot; Code One: 125 knot + her 1.000 lb yuk icin 5) */
  function cnZ(a, el, M, flap) { return -(t1(AERO.cz, a) - (AERO.cnEl || 0.19) * el / 25) * tm(AERO.sikisma, M) + 0.38 * flap; }
  /* g ve hucum siniri (NASA TP-1538): 15 dereceden sonra izin verilen g duser, 25 derecede 1 g. Takim acikken en cok 15 derece. Donen: [hucum acisi, g] */
  function sinir(Q, M, m, tk) {
    var f = function (a) { return Q * UCAK.S * cnZ(a, 0, M, tk) / (m * G); }, L = function (a) { return a < 15 ? UCAK.gAzami : a < 20.4 ? UCAK.gAzami - 0.322 * (a - 15) : UCAK.gAzami - 1.739 - 1.322 * (a - 20.4); }, x = -5, y = 25.2 - 10.2 * tk, i, o;
    if (f(y) <= L(y)) return [y, f(y)]; for (i = 0; i < 14; i++) { o = (x + y) / 2; if (f(o) > L(o)) y = o; else x = o; } return [x, f(x)];
  }
  function nSinir(u) { var H = hava(u.poz[1]), V = hizH(u); return sinir(0.5 * H.ro * V * V, V / H.ses, UCAK.kutleBos + u.yakit, u.takimOran || 0)[1]; }
  /* su anki hizi duz ucusta tutan gaz (0..1): X birakilinca kullanilir */
  function gazTut(u) {
    var H = hava(u.poz[1]), V = hizH(u), M = V / H.ses, QS = 0.5 * H.ro * V * V * UCAK.S, m = UCAK.kutleBos + u.yakit, tk = u.takimOran || 0, x = -3, y = 15 + 10 * (1 - tk), i, a;
    for (i = 0; i < 14; i++) { a = (x + y) / 2; if (QS * cnZ(a, -2, M, tk) > m * G) y = a; else x = a; }
    var CN = cnZ(a, -2, M, tk), D = QS * (CN * Math.sin(a * DR) - t2(AERO.cx, a, -2 / 12 + 2) * Math.cos(a * DR) + tm(AERO.cdMach, M) + tm(AERO.ucgenK, M) * CN * CN + 0.027 * tk + 0.012 * (u.hasar || 0)) / Math.cos(a * DR) / (1 - 0.3 * (u.hasar || 0));
    var r = itkiHesap(0, 0, M, u.poz[1]), k = itkiHesap(1, 0, M, u.poz[1]); if (D <= k) return 0.8 * (0.05 + 0.95 * kis((D - r) / (k - r), 0, 1)); var e = itkiHesap(1, 1, M, u.poz[1]); return 0.8 + 0.2 * kis((D - k) / (e - k), 0, 1);
  }
  /* ucus bilgisayarinin izin verdigi azami yatis hizi (rad/sn): 324 derece/sn; 250 knot altinda ve 15 derece hucumun ustunde azalir; takim acikken 167 (Code One) */
  function pSinir(u) { var V = hizH(u), Q = 0.5 * hava(u.poz[1]).ro * V * V, a = (u.alfa || 0) / DR; return ((AERO.pEn || 324) - 157 * (u.takimOran || 0)) * DR * kis(Q / 10130, 0.06, 1) * (a > 15 ? kis(1 - (a - 15) / 10 * 0.6, 0.4, 1) : 1); }

  function yeni(o) {
    o = o || {};
    var yon = (o.yon || 0) * Math.PI / 180;   /* pusula: 0 kuzey (-z), 90 dogu (+x) */
    var q = eksen([0, 1, 0], -yon), ileri = dondur(q, [0, 0, -1]), hiz = o.hiz || 0;
    return { poz: o.poz || [0, 1000, 0], q: q, v: [ileri[0] * hiz, 0, ileri[2] * hiz], p: 0, qq: 0, rr: 0, el: -2, ail: 0, rud: 0, alfa: 0, beta: 0, nz: 1, gaz: o.gaz === undefined ? 0.6 : o.gaz, itki: 0,
      yakit: UCAK.yakit, takim: !!o.takim, takimOran: o.takim ? 1 : 0, motor: o.soguk ? { devir: 0, jfs: false, ates: false } : null, fren: false, yerde: !!o.yerde, kaza: null, zaman: 0, mach: 0, ias: 0, stall: false };
  }
  /* MOTOR (T.O. 1F-16A-1: JFS RUN isigi 30 sn icinde; gaz %20 devirden SONRA; erken gaz = sicak calisma; rolanti ~%70). Gerisi oyun karari. */
  function motorAdim(u, gi, dt) {
    var M = u.motor; if (!M || M.devir >= 70) return; dt *= M.hizli || 1;   /* kolay kipte bekleme kisalir (oyun karari) */
    if (gi.jfs && !M.jfs) M.jfs = true;
    if (M.jfs && !M.ates && M.devir < 25) M.devir = Math.min(25, M.devir + dt * 25 / 20);
    if (!M.ates && gi.gazArt) { if (M.devir >= 20) M.ates = true; else if (M.jfs && !M.erken) { M.erken = true; M.jfs = false; M.uyari = "Erken gaz: motor sustu. Yeniden çalıştır."; } }
    if (!M.jfs && !M.ates) { M.devir = Math.max(0, M.devir - dt * 6); if (M.devir <= 0) M.erken = false; }
    if (M.ates) { M.devir = Math.min(70, M.devir + dt * 48 / 18); if (M.devir >= 70) M.hazir = true; }
  }
  /* TURBIN: kol -> devir gecikmeli, itki devirle gelir; art yakici ancak devir yukselince kademeli yanar. Gosterge degerleri (sicaklik, yag, lule) oyun karari. */
  function turbin(u, dt) {
    var t = u.tb || (u.tb = { n: Math.pow(kis(u.gaz / 0.8, 0.05, 1), 0.6), a: kis((u.gaz - 0.8) / 0.2, 0, 1), ftit: u.motor ? 20 : 750, yag: u.motor ? 0 : 40, lule: 1, ff: 0, devir: 0 });
    var ck = motorCalisir(u) && u.yakit > 0, hedef = ck ? Math.pow(kis(u.gaz / 0.8, 0.05, 1), 0.6) : 0, y = hedef > t.n ? 0.12 + 0.2 * t.n : 0.3;
    t.n += kis(hedef - t.n, -y * dt, y * dt); var ah = ck && t.n > 0.93 ? kis((u.gaz - 0.8) / 0.2, 0, 1) : 0; t.a += kis(ah - t.a, -dt / 0.35, dt / 1.1);
    var M = u.motor, soguk = M && M.devir < 70; if (soguk) t.n = 0.1657; var isi = soguk ? (M.ates ? 380 + 260 * Math.sin(Math.min(1, (M.devir - 18) / 40) * 2.2) : 20 + M.devir) : ck ? 480 + 430 * Math.pow(t.n, 2.2) + 25 * t.a : 60;
    t.devir = soguk ? M.devir : ck ? 70 + 31 * (t.n - 0.166) / 0.834 + 2 * t.a : Math.max(0, t.devir - dt * 8); t.ftit += (isi - t.ftit) * kis(dt / 0.7, 0, 1); t.yag += (kis(t.devir / 100, 0, 1.1) * 52 - t.yag) * kis(dt / 0.8, 0, 1);
    var lh = !ck ? 1 : t.a > 0.02 ? 0.3 + 0.6 * t.a : (function (ac) { return t.n < 0.5 ? ac : ac - (ac - 0.08) * (t.n - 0.5) / 0.5; })(0.34 + 0.51 * kis(u.takimOran || 0, 0, 1)); /* takim acik rolantide lule acilir: itki az, fren kolay; .34 TAHMIN */ t.lule += kis(lh - t.lule, -dt * 0.9, dt * 0.9); return t;
  }
  /* DENEY F-16'SI (NF-16D MATV, 1993-94): luleden cikan itki 17 dereceye kadar sapar (Code One; f-16.net). Kol uzunlugu 4,6 m: YAKLASIK (agirlik merkezinden luleye). sapma icin gereken an verilir, sinirda kalir */
  var VEK = 17 * DR, VKOL = 4.6;
  function vekAci(Q, M, m, tk, ist) { var f = function (a) { return Q * UCAK.S * cnZ(a, 0, M, tk) / (m * G); }, x = 0, y = Math.min(ist, 83), i, o; var gE = UCAK.gAzami * 0.86;   /* burun hizla acilirken yuk hedefi gecer: pay */ if (f(Math.min(y, 32)) <= gE) return y; y = 32; for (i = 0; i < 12; i++) { o = (x + y) / 2; if (f(o) > gE) y = o; else x = o; } return x; }
  var motorCalisir = function (u) { return !u.motor || u.motor.devir >= 70; };
  /* giris: pitch (+ burun yukari), roll (+ saga), yaw (+ saga) -1..1; gaz 0..1 (0,8 ustu art yakici); fren. zemin(x,z) -> yukseklik */
  function adim(u, gi, dt, zemin) {
    if (u.kaza) return u;
    var U = UCAK, H = hava(u.poz[1]), m = U.kutleBos + u.yakit, va = havaV(u), V = Math.hypot(va[0], va[1], va[2]), VY = Math.hypot(u.v[0], u.v[1], u.v[2]), hy = u.yerH === undefined ? 1e3 : Math.max(0, u.yerH), i;   /* V: havaya gore, VY: yere gore hiz */
    u.zaman += dt; if (gi.gaz !== undefined) u.gaz = kis(gi.gaz, 0, 1); u.fren = !!gi.fren; u.frenO = kis((u.frenO || 0) + (u.fren ? 0.5 : -0.5) * (gi.frenG > 1 ? 3 : 1) * dt, 0, 1); u.frenG = gi.frenG || 1; /* KOLAY kipte fren 3 kat cabuk acilir, 2 kat tutar: OYUN KARARI, gercek kipte 1 */   /* hava freni 2 saniyede acilir ve kapanir (FlightGear F-16) */
   
    u.takimOran = kis(u.takimOran + (u.takim ? dt / 6.5 : -dt / 7.5), 0, 1);
    /* motor: devir gecikmeli, itki devirle gelir; itki hiza ve irtifaya gore tablodan */
    motorAdim(u, gi, dt); var ck = motorCalisir(u), tb = turbin(u, dt), art = ck ? tb.a : 0, kuru = ck ? Math.pow(tb.n, 1 / 0.6) : 0, var_ = ck && u.yakit > 0;
    var M = V / H.ses, Q = 0.5 * H.ro * V * V, Th = var_ ? itkiHesap(kis((kuru - 0.05) / 0.95, 0, 1), art, M, u.poz[1]) : -600 * M;
    u.itki += (Th - u.itki) * kis(dt / 0.15, 0, 1); if (u.kirik) Th = 0, art = 0; var T = (u.kirik ? 0 : 1) * u.itki * (1 - 0.5 * kis((u.ias - 370) / 60, 0, 1)) * (u.hp ? 1 - 0.6 * u.hp.motor - (u.hp.motor >= 1 ? 0.4 : 0) : 1 - 0.3 * (u.hasar || 0)); if (u.hp && u.hp.motor > 0.7) art = 0; u.itkiG = T;   /* 720 knot gosterge hizindan sonra itki kisilir: ucagin yayimlanan 800 knot siniri (ayar) */ u.art = art > 0.02 && u.yakit > 0; u.mach = M; u.ias = cas(M, H.p);
    var oran = kis(itkiHesap(1, art, M, u.poz[1]) / itkiHesap(1, art, 0, 0), 0.05, 2), ak = var_ ? (Math.max(0.06, kuru) * U.yakitKuru + art * (U.yakitArt - U.yakitKuru)) * oran : u.motor && u.motor.ates && !ck ? 0.08 : 0; tb.ff = u.yakit > 0 ? ak : 0; u.yakit = Math.max(0, u.yakit - ak * dt);
    var ileri = dondur(u.q, [0, 0, -1]), yuk = dondur(u.q, [0, 1, 0]), sag = dondur(u.q, [1, 0, 0]);
    var ub = nok(va, ileri), vb = nok(va, sag), wb = -nok(va, yuk), alfa = V > 1 ? Math.atan2(wb, Math.max(ub, 0.1)) : 0, beta = V > 1 ? Math.asin(kis(vb / V, -1, 1)) : 0, al = alfa / DR, be = beta / DR, tk = u.takimOran;
    var p = u.p, qq = u.qq, rr = u.rr, V2 = Math.max(V, 20), cq = U.c * qq / (2 * V2), bv = U.b / (2 * V2), QS = Q * U.S, ab = Math.min(Math.abs(be), 30), sb = be < 0 ? -1 : 1;
    /* KUVVET katsayilari */
    var CN = cnZ(al, u.el, M, tk) * (1 - beta * beta) - cq * t1(AERO.czq, al), CX = t2(AERO.cx, al, u.el / 12 + 2) + cq * t1(AERO.cxq, al), CY = (AERO.cyB || -0.02) * be + (AERO.cyA === undefined ? 0.021 : AERO.cyA) * u.ail / 20 + (AERO.cyR || 0.086) * u.rud / 30 + bv * (t1(AERO.cyr, al) * rr + t1(AERO.cyp, al) * p);
    if (hy < 7) CN *= 1 + tm(AERO.yer, hy / U.c);
    var CD = tm(AERO.cdMach, M) + tm(AERO.ucgenK, M) * CN * CN - (hy < 16 ? yerSur(hy) * CN * CN * U.S / (Math.PI * U.b * U.b) : 0) + 0.027 * tk + AERO.fren * (u.frenG || 1) * u.frenO * (1 - 0.283 * tk) + (u.kopuk ? (u.kopO < 1 ? U.kopSur : 0.11) : 0) + (u.hp ? 0.018 * (u.hp.sol + u.hp.sag) + 0.012 * u.hp.govde : 0.012 * (u.hasar || 0)); if (u.kopuk) CN *= u.kopO < 1 ? 1 - U.kopAlan : 0.5; if (u.hp) CN *= 1 - 0.14 * (u.hp.sol + u.hp.sag); if (u.agir && u.yerde) CN *= 0.25;   /* hasar 0..1: vurulan ucak itki kaybeder, suruklemesi artar (oyun karari) */
    var vh = V > 1 ? [va[0] / V, va[1] / V, va[2] / V] : ileri, a = [0, 0, 0];
    for (i = 0; i < 3; i++) a[i] = (ileri[i] * (T + QS * CX) + yuk[i] * QS * CN + sag[i] * QS * CY - vh[i] * QS * CD) / m;
    u.nz = nok(a, yuk) / G; a[1] -= G; u.alfa = alfa; u.beta = beta;
    /* UCUS BILGISAYARI: kol yuk (g) ve yatis hizi ister. Kol birakilinca burun oldugu yerde kalir (yercekimi bileseni kadar g) */
    var gDuz = yuk[1], gI = kis(gi.pitch || 0, -1, 1), ng = gI >= 0 ? gDuz + gI * (U.gAzami - gDuz) : gDuz + gI * (gDuz - U.gAsgari), nA = Math.max(QS * (cnZ(al + 1, u.el, M, tk) - cnZ(al - 1, u.el, M, tk)) / 2 / (m * G), 0.004);
    var sn = sinir(Q, M, m, tk), elD = u.elD = (u.elD === undefined ? u.el : u.elD) + (u.el - (u.elD === undefined ? u.el : u.elD)) * kis(dt / 0.4, 0, 1), nD = QS * cnZ(al, elD, M, tk) / (m * G), nF = u.nF = kis((u.nF || 0) + (u.nz - nD - (u.nF || 0)) * kis(dt / 0.6, 0, 1), -1, 1), aC = kis(al + (Math.min(ng, U.gAzami) - nD - nF) / nA, -8, sn[0]);   /* istenen g -> hucum acisi: hizli yunus titremesi g olcumune karismasin diye duruk tablo + yavas duzeltme */  if (gi.vek !== undefined && !u.yerde) aC = vekAci(Q, M, m, tk, gi.vek); u.stall = gi.vek === undefined && !u.yerde && Q > 1 && sn[1] < gDuz && ng > sn[1] && gI < 0.3;
    var yolP = V > 5 ? nok(a, yuk) / V : 0, yolY = V > 5 ? nok(a, sag) / V : 0, kQ = kis(Math.sqrt(Q / 14000), 0.3, 1), fark = ((u.kontrolYok && !u.yerde ? 0.012 : aC) - al) * DR * (u.hp ? 1 - 0.45 * u.hp.kuyruk : 1), dA = 0.1 * QS * U.c / U.J[1], qI = (fark < 0 ? -1 : 1) * Math.min(3.2 * kQ * Math.abs(fark), Math.sqrt(0.9 * dA * Math.abs(fark)), 1.1) + yolP + kis((p * Math.cos(alfa) + rr * Math.sin(alfa)) * Math.tan(beta), -0.6, 0.6), sk = u.sok > 0 ? 1 - 0.75 * Math.min(1, u.sok * 1.6) : 1, pI = kis(gi.roll || 0, -1, 1) * sk * pSinir(u) * Math.cos(alfa) * kis(1.6 - Math.abs(be) / 5, 0.3, 1), rI = p * Math.sin(alfa) + yolY + (beta + kis(gi.yaw || 0, -1, 1) * 5 * DR * kis(Q / 6000, 0, 1)) * 2.5;
    if (u.yerde) {
      var qh, rh, betaY, zn = u.zn || [0, 1, 0], ib = nok(ileri, zn), pk = gI;   /* burun: hizliyken kolla tutulur (havayla frenleme), yavaslayinca kendi iner */
      qh = V > U.kalkisHiz * 0.85 ? (pk > 0.05 ? pk * 0.16 : -0.07 + pk * 0.15) : V > 42 && pk > 0.2 ? 0 : -0.2;
      u.p = kis((nok(sag, zn) + (u.kirikYan || 0) * 0.17) * 5, -1.2, 1.2); betaY = VY > 1 ? Math.asin(kis(nok(u.v, sag) / VY, -1, 1)) : 0; rh = (gi.yaw || 0) * kis(VY / 12, 0, 1) * 0.35 * kis(60 / Math.max(VY, 60), 0.2, 1) + betaY * 2.5 * kis(VY / 20, 0, 1) + (beta - betaY) * 0.22 * Q / 3920 * kis(VY / 20, 0, 1);   /* yan ruzgarda burun ruzgara doner: 0,22 lastik ve dumen katsayilarindan kestirildi (80 m/sn hizda 2,8 m/sn yan ruzgar: saniyede 0,45 derece) */
      if (u.kirik) qh = -0.6; if (u.kirikYan) rh = rh * 0.3 + u.kirikYan * 0.3 * kis(VY / 50, 0, 1);   /* surten kanat ucagi kendi yanina cevirir */ if (ib <= 0.002 && qh < 0) qh = ib < -0.004 ? kis(-ib * 6, 0, 1) : 0; if (ib > 0.24 && qh > 0) qh = 0;
      u.qq = qh; u.rr = rh; var yak = function (x, y, h) { return x + kis(y - x, -h * dt, h * dt); }; u.el = yak(u.el, -gI * U.elEn, U.elHiz); u.ail = yak(u.ail, -(gi.roll || 0) * U.ailEn, U.ailHiz); u.rud = yak(u.rud, -(gi.yaw || 0) * U.rudEn, U.rudHiz);
    } else {
      /* MOMENT katsayilari, dumenler ortadayken */
      var cl0 = t2(AERO.cl, al, ab / 5) * sb + bv * (t1(AERO.clr, al) * rr + t1(AERO.clp, al) * p), cn0 = t2(AERO.cn, al, ab / 5) * sb + bv * (t1(AERO.cnr, al) * rr + t1(AERO.cnp, al) * p), cm0 = cq * t1(AERO.cmq, al), by = kis(be, -30, 30) / 10 + 3;
      if (u.kopuk && u.kopO < 1) cl0 += u.kopuk * U.kopCl * CN / (1 - U.kopAlan);   /* eksik kanadin tasimasi: ucak o yana yatmak ister */
      var J = U.J, la = t2(AERO.dlda, al, by) / 20 * (u.kopO < 1 ? U.kopDum : 1), lr = t2(AERO.dldr, al, by) / 30, na = t2(AERO.dnda, al, by) / 20 * (u.kopO < 1 ? U.kopDum : 1), nr = t2(AERO.dndr, al, by) / 30, Lb = QS * U.b, Mc = QS * U.c;
      /* istenen acisal ivmeler -> gereken moment -> dumen acisi */
      if (u.kontrolYok && !u.yerde) { u.kT = (u.kT || 0) + dt; pI = 0; rI -= kis(gi.yaw || 0, -1, 1) * 5 * DR * kis(Q / 6000, 0, 1) * 2.5; if (!(u.kopuk && !(u.kopO < 1))) { var kh = u.hp ? u.hp.sag - u.hp.sol : 0, ky = u.kYan || (u.kYan = Math.abs(kh) > 0.05 ? (kh > 0 ? 1 : -1) : u.p >= 0 ? 1 : -1), kb = kis(u.kT / 7, 0, 1), kq = kis(Q / 9000, 0.2, 1.2);
          pI = ky * (0.25 + 1.75 * kb * kb + 0.35 * Math.sin(u.kT * 1.9)) * kq; qI += (0.16 * Math.sin(u.kT * 3.9 + 0.6)) * kb * kq; rI += 0.07 * Math.sin(u.kT * 3.1) * kb * kq; pI += kis(gi.el || 0, -1, 1) * 0.8 * kq; qI += kis(gi.elp || 0, -1, 1) * 0.10 * kq; } }   /* KUMANDA YOK: yuzeyler bosta; ucak zayif kanada yatar, burnu sallanir */
      if (u.sok > 0) u.sok = Math.max(0, u.sok - dt); var vk = gi.vek !== undefined && T > 0, vM = vk ? T * Math.sin(VEK) * VKOL : 0, dp = kis((pI - p) * 6.5 * sk, -22, 22), dq = kis((qI - qq) * 7 * (vk ? Math.max(kQ, 0.7) : kQ), -dA - vM / J[1], dA + vM / J[1]), drr = kis((rI - rr) * 6, -4, 4);
      var gL = (J[2] - J[1]) * qq * rr - J[3] * p * qq, gM = (J[0] - J[2]) * p * rr + J[3] * (p * p - rr * rr) + U.hMotor * rr, gN = (J[1] - J[0]) * p * qq + J[3] * qq * rr - U.hMotor * qq;
      var eI = 0, aI = 0, rI2 = 0; if (Q > 60) {
        var cI = (J[1] * dq + gM) / Mc - cm0, k, c0 = t1(AERO.cm[0], al), c1; for (k = 0; k < 4; k++) { c1 = t1(AERO.cm[k + 1], al); if (cI > c1 || k === 3) { eI = -24 + 12 * k + 12 * (c0 - cI) / Math.max(c0 - c1, 1e-3); break; } c0 = c1; }
        var x = (J[0] * dp - J[3] * drr + gL) / Lb - cl0, y = (J[2] * drr - J[3] * dp + gN) / Lb - cn0, dt2 = la * nr - lr * na; if (Math.abs(dt2) > 1e-7) { aI = (x * nr - y * lr) / dt2; rI2 = (y * la - x * na) / dt2; } }
      var eyl = function (x, hedef, en, hiz) { return x + kis((kis(hedef, -en, en) - x) * U.eyleyici, -hiz, hiz) * dt; };
      u.el = eyl(u.el, eI, U.elEn, U.elHiz); u.ail = eyl(u.ail, aI, U.ailEn, U.ailHiz); u.rud = eyl(u.rud, rI2, U.rudEn, U.rudHiz);
      /* gercek dumen acisiyla olusan moment ve acisal ivme */
      var Lm = Lb * (cl0 + la * u.ail + lr * u.rud) - gL, Nm = Lb * (cn0 + na * u.ail + nr * u.rud) - gN, Mm = Mc * (cm0 + t2(AERO.cm, al, u.el / 12 + 2)) - gM, dd = J[0] * J[2] - J[3] * J[3];
      if (vk) { var vy = kis(J[1] * dq - Mm, -vM, vM), vs = kis(J[2] * drr - J[3] * dp - Nm, -vM, vM), vt = Math.hypot(vy, vs); if (vt > vM) { vy *= vM / vt; vs *= vM / vt; } Mm += vy; Nm += vs; u.vekA = [vy / Math.max(1, T * VKOL), vs / Math.max(1, T * VKOL)]; for (i = 0; i < 3; i++) a[i] += (-yuk[i] * vy - sag[i] * vs) / (VKOL * m); } else u.vekA = null;   /* kuyrugu asagi iten itki kaldirmadan calar */
      u.p += (J[2] * Lm + J[3] * Nm) / dd * dt; u.rr += (J[3] * Lm + J[0] * Nm) / dd * dt; u.qq += Mm / J[1] * dt;
      if (u.hp && !u.kopuk) { u.p += (u.hp.sag - u.hp.sol) * 0.9 * kis(Q / 9000, 0, 1.3) * dt; u.rr += u.hp.kuyruk * 0.10 * Math.sin(u.zaman * 1.7) * kis(Q / 9000, 0, 1) * dt; }   /* zayif kanat az tasir: ucak o yana yatmak ister; bozuk kuyruk burnu saliniza sokar */
      if (V < 60) { var hf = kis(1 - V / 60, 0, 1) * dt * 1.5; u.p -= u.p * hf; u.rr -= u.rr * hf; }   /* cok yavasken tablolar gecersiz: donme sonumlenir (ayar) */
      if (u.kopuk && u.kopO < 1) { var kz = Math.abs(u.ail) > 0.97 * U.ailEn && u.p * u.kopuk > 0.15; u.kopT = kz ? (u.kopT || 0) + dt : 0; if (u.kopT > 0.25 && u.hp && u.zaman - (u.kopZ || -9) > 4) { u.kopZ = u.zaman; u.hp.haber.push({ p: "kopaz", kat: 1 }); } }
      if (u.kopuk && !(u.kopO < 1)) u.p += (u.kopuk * 4.2 * (1 + 0.35 * u.kopuk * kis(gi.el || 0, -1, 1)) * kis(Q / 9000, 0.15, 1) - u.p) * kis(dt / 0.25, 0, 1);   /* tek kanat: tasiyan taraf kaldirir, ucak kopan yana durmadan doner */
      u.p = kis(u.p, -9, 9); u.qq = kis(u.qq, -3, 3); u.rr = kis(u.rr, -3, 3);
    }
    u.q = norm(carp(u.q, carp(carp(eksen([1, 0, 0], u.qq * dt), eksen([0, 1, 0], -u.rr * dt)), eksen([0, 0, 1], -u.p * dt))));
    for (i = 0; i < 3; i++) { u.v[i] += a[i] * dt; }
    temasAdim(u, gi, dt, zemin, VY);
    for (i = 0; i < 3; i++) u.poz[i] += u.v[i] * dt;
    if (kok.HASAR) kok.HASAR.adim(u, dt);
    if (u.kirik) { if (u.suda && V < 6) u.batis = Math.min(4.2, (u.batis || 0) + 0.12 * dt); var en = (zemin ? zemin(u.poz[0], u.poz[2]) : 0) + U.govdeBoy - 0.05 - (u.batis || 0); if (u.poz[1] < en) u.poz[1] = en; }
    return u;
  }
  /* YERE TEMAS: iki ana teker ayri ayri yaylanir (sekme buradan gelir), burun tekeri acidan. Tekersiz ya da kirik takim: govde ustunde kayar. Patlama yalniz cok sert carpmada. */
  function temasAdim(u, gi, dt, zemin, V) {
    var U = UCAK, zm = function (x, z) { return zemin ? zemin(x, z) : 0; }, x = u.poz[0], z = u.poz[2], z0 = zm(x, z), e = 3; u.sus = u.sus || [0, 0, 0]; u.yerH = u.poz[1] - z0; if (u.suda && u.batis) { u.v[0] = u.v[1] = u.v[2] = 0; u.yerde = true; return; }
    if (u.poz[1] - z0 > 14) { u.yerde = false; u.sus[0] = u.sus[1] = u.sus[2] = 0; return; }
    var n = [zm(x - e, z) - zm(x + e, z), 2 * e, zm(x, z - e) - zm(x, z + e)], nl = Math.hypot(n[0], n[1], n[2]); n = [n[0] / nl, n[1] / nl, n[2] / nl]; u.zn = n;
    var acik = u.kirik ? 0 : kis((u.takimOran - 0.3) / 0.69, 0, 1), boy = U.govdeBoy + (U.takimBoy + U.duruk - U.govdeBoy) * acik, X = [0, 0, 0], N = [[0, -boy, U.burunZ], [-U.iz, -boy, U.anaZ], [U.iz, -boy, U.anaZ]], i;
    for (i = 0; i < 3; i++) { var k = dondur(u.q, N[i]); X[i] = Math.max(0, z0 - (n[0] * k[0] + n[2] * k[2]) / n[1] - (u.poz[1] + k[1])); }
    var ana = (X[1] + X[2]) / 2, dik = -nok(u.v, n), onceYer = u.yerde, degdi = X[0] > 0 || X[1] > 0 || X[2] > 0;
    if (!degdi) { u.yerde = false; if (u.siyT && u.zaman - u.siyZ > 3) u.siyT = 0; u.sus = X; return; }
    var yy = nok(dondur(u.q, [0, 1, 0]), n), ib = nok(dondur(u.q, [0, 0, -1]), n), su = gi.su && gi.su(x, z), pist = !gi.inilir || gi.inilir(x, z);
    /* SU: yavas ve duz degen ucak kayar, durur, yavasca batar. Hizli ya da egik degen parcalanir */
    if (su && !(u.suda || (dik < 5 && yy > 0.93 && ib > -0.05 && ib < 0.35 && V < 100) || (u.kirik && V < 80))) { u.kaza = "denize"; return; }
    if (su && !u.suda) { u.suda = true; u.kirik = "su"; u.kirikNe = "su"; u.kirikDik = dik; u.kirikV = V; u.takim = false; u.takimOran = 0; acik = 0; if (kok.HASAR) kok.HASAR.yere(u, 0.4, 0); }
    /* PATLAMA yalniz cakilmada */
    if (gi.vurul || dik > U.dikPatla || (ib < -0.5 && dik > 8 && V > 60) || (yy < -0.2 && dik > 8)) { u.kaza = "yere"; u.kazaNe = dik > U.dikPatla ? "dik" : ib < -0.5 ? "burun" : "yatik"; return; }
    /* SIYIRMA: tekersiz, yavasca inerek ve hizli degen ucak kivilcim sacar, ucmaya devam eder; uzarsa govde ustunde kaymaya doner */
    var S = U.siyir; if (onceYer) u.siyT = u.siyT || 0; if (!u.kirik && !su && acik < 0.99 && dik < S.dik && yy > S.yy && ib > -S.ib && V > S.hiz && (u.siyT || 0) < S.sure) {
      if (!u.siyT || u.zaman - u.siyZ > 1) u.siyN = (u.siyN || 0) + 1; u.siyT = (u.siyT || 0) + dt; u.siyZ = u.zaman; u.sus = X; u.yerde = false; if (kok.HASAR) kok.HASAR.boz(u, "govde", S.hasar * dt);
      if (dik > 0) for (i = 0; i < 3; i++) u.v[i] += n[i] * dik; var ks = Math.max(0, 1 - (pist ? U.kayP : U.kayT) * G * dt / V); u.v[0] *= ks; u.v[2] *= ks; u.poz[1] = Math.max(u.poz[1], z0 + boy - 0.05); return; }
    /* AGIR KIRILMA: eskiden hemen patlayan degmeler. Takim ve kanat gider, ucak surunur, depo delinir, yanabilir */
    if (!u.agir && !u.suda && (dik > U.dikParca || yy < 0.8 || ib < -0.22 || (acik < 0.99 && V > 125) || (!pist && V > 125))) {
      u.agir = Math.max(dik / U.dikParca, V / 125, (1 - yy) / 0.2 * 0.8, 1); u.kirikNe = dik > U.dikParca ? "dik" : yy < 0.8 ? "yatik" : ib < -0.22 ? "burun" : acik < 0.99 ? "takimsiz" : "toprak"; u.kirik = u.kirikNe === "takimsiz" ? "takimsiz" : "sert"; u.kirikDik = dik; u.kirikV = V; u.takim = false; u.takimOran = 0; acik = 0;
      var egim = nok(dondur(u.q, [1, 0, 0]), n); u.kirikYan = u.kirikYan || (Math.abs(egim) > 0.02 ? (egim < 0 ? 1 : -1) : Math.sin(x * 0.37 + z * 0.21) < 0 ? -1 : 1); if (kok.HASAR) kok.HASAR.yere(u, u.agir, u.kirikYan); if (!onceYer) { u.temasDik = dik; u.temasNo = (u.temasNo || 0) + 1; } }
    if (!onceYer && !u.kirik) { u.temasDik = dik; u.temasNo = (u.temasNo || 0) + 1; }
    if (!u.kirik && (acik < 0.99 || dik > U.dikKir || yy < 0.9 || (X[0] > 0 && ib < -0.05 && dik > 3))) { u.kirik = acik < 0.99 ? "takimsiz" : "sert"; u.kirikNe = acik < 0.99 ? "takimsiz" : dik > U.dikKir ? "dik" : yy < 0.9 ? "yatik" : "burun"; u.kirikDik = dik; u.takim = false; u.takimOran = 0; }
    /* TOPRAK: yumusak zemin tekerlegi yorar (sert degme + hizin karesi); 1'e varinca kirilir ve ucak o yana yatar */
    if (!pist && !u.kirik && V > 12) { u.yorgun = (u.yorgun || 0) + dt * V * V / 4900 * 0.42 * (gi.toprakK || 1) + (onceYer ? 0 : Math.max(0, dik - 1.5) * 0.12);
      if (u.yorgun >= 1) { u.kirik = u.kirikNe = "toprak"; u.kirikDik = dik; u.kirikYan = X[1] === X[2] ? (Math.sin(x * 0.37 + z * 0.21) < 0 ? -1 : 1) : X[1] > X[2] ? -1 : 1; u.kirikV = V; u.takim = false; u.takimOran = 0; } }
    u.yerde = true; u.sus = X; u.toprak = !pist;
    if (u.kirikYan && !u.kopuk && u.kirikV > 50) { u.surtT = (u.surtT || 0) + dt; if (u.surtT > 0.6) u.kopuk = u.kirikYan; }   /* yere surten kanat hizliysa kopar */
    if (u.kirik) {   /* govde ustunde: sekmez, surtunur */
      if (dik > 0) for (i = 0; i < 3; i++) u.v[i] += n[i] * dik * 0.9; var kf = Math.max(0, 1 - (u.suda ? 1.1 : u.agir ? 0.6 : pist ? U.kayP : U.kayT) * G * dt / Math.max(V, 0.05)); if (u.agir) kf *= 1 - 0.10 * Math.max(0, V - 90) / 90 * dt;   /* parcalar koparken hiz daha cabuk duser */ u.v[0] *= kf; u.v[2] *= kf; if (u.v[1] > 0) u.v[1] *= 0.8; if (V < 1) { u.v[0] = u.v[1] = u.v[2] = 0; } u.nz = 1; return;
    }
    /* yay + sonum; strok bitince sert dayanir. Yalniz burun degdiyse yarim kuvvet */
    var c = dik > 0 ? U.sonum : U.sonumGeri, m = Math.max(ana, X[0] * 0.5), F = Math.max(0, G / U.duruk * m + c * dik * kis(m / 0.05, 0, 1) + (m > U.strok && dik > 0 ? (m - U.strok) * 1400 : 0)), yuk = kis(F / G, 0, 1.5);
    for (i = 0; i < 3; i++) u.v[i] += n[i] * F * dt; u.nz += F / G;
    /* tekerler: ileri yonde yuvarlanma/fren, yanda tutunma; ikisi de teker yuku kadar. u.tutus: islak ya da karli pist (havadurum.js), kuruda 1 */
    var il = dondur(u.q, [0, 0, -1]), iy = Math.hypot(il[0], il[2]) || 1, fx = il[0] / iy, fz = il[2] / iy, vi = u.v[0] * fx + u.v[2] * fz, sx = u.v[0] - fx * vi, sz = u.v[2] - fz * vi, sl = Math.hypot(sx, sz), tu = pist ? u.tutus || 1 : 1, fr = (u.fren ? 0.42 * tu : 0.02) + (pist ? 0 : 0.1), kd = kis(0.7 * tu * G * yuk * dt / Math.max(sl, 1e-6), 0, 1), dv = Math.min(Math.abs(vi), fr * G * yuk * dt);
    vi -= Math.sign(vi) * dv; if (V < 0.4 && u.itki < 12000) { vi = 0; kd = 1; } u.v[0] = fx * vi + sx * (1 - kd); u.v[2] = fz * vi + sz * (1 - kd);
  }
  function acilar(u) {
    var i = dondur(u.q, [0, 0, -1]), s = dondur(u.q, [1, 0, 0]), y = dondur(u.q, [0, 1, 0]);
    return { yon: (Math.atan2(i[0], -i[2]) * 180 / Math.PI + 360) % 360, yunus: Math.asin(kis(i[1], -1, 1)) * 180 / Math.PI, yatis: Math.atan2(-s[1], y[1]) * 180 / Math.PI };
  }
  return { UCAK: UCAK, hava: hava, cas: cas, yeni: yeni, adim: adim, acilar: acilar, motorCalisir: motorCalisir, dondur: dondur, carp: carp, nSinir: nSinir, pSinir: pSinir, gazTut: gazTut, hizH: hizH, havaV: havaV, yerSur: yerSur, AERO: AERO, eksen: eksen, G: G };
  }
  /* TIPLER: her ucak kendi sayilariyla ucar; bilinmeyen tip hata verir, F-16'ya dusmez */
  var TIP = { f16: kur(UCAK, AERO) }, U0 = kok.UCUS = Object.assign({}, TIP.f16);
  ["adim", "nSinir", "pSinir"].forEach(function (k) { U0[k] = function (u) { var t = TIP[u.tip || "f16"]; if (!t) throw new Error("bilinmeyen ucak: " + u.tip); return t[k].apply(null, arguments); }; });
  U0.yeni = function (o) { var ad = o && o.tip || "f16"; if (!TIP[ad]) throw new Error("bilinmeyen ucak: " + ad); var u = TIP[ad].yeni.apply(null, arguments); if (ad !== "f16") u.tip = ad; return u; };
  U0.TIP = TIP; U0.ekle = function (ad, UC, AE) { if (TIP[ad]) throw new Error("ucak zaten var: " + ad); return TIP[ad] = kur(UC, AE); };
})(typeof window !== "undefined" ? window : this);
