/* HAVA DURUMU (DOM'suz, sinanabilir): secilen havanin ruzgari, gorus uzakligi, teker tutusu, kilit zorlugu ve bulut tavani. Goruntusu havagor.js'te.
   GERCEK: gorus uzakligi isigin yuzde 2'ye indigi yoldur (3,9 / yogunluk); kapali havada gok, tepesi ufkunun uc kati parlak gri bir kubbedir (CIE kapali gok); islak pistte tutunma azalir.
   OYUN KARARI: butun sayilar (ruzgar, gorus, tutus, kilit) ve kolay kipin hafifligi. F-16'nin yan ruzgar siniri kaynaktan okunmadi, "Gercek" firtina ruzgari buna gore ayarlanmadi.
   ruz: [kolay, gercek] 10 m'de m/sn; pay: dalgalanma carpani; yon: ruzgarin estigi yer (pist 57,5 derece); gor: [kolay, gercek] gorus (m, 0 = saate birak); tut: teker tutusu; kil: kilit dolma hizi; men: kilit menzili; tavan: [taban, tepe] bulut katmani */
(function (kok) {
  "use strict";
  var L = {
    acik:    { ad: "Açık", ruz: [1.5, 4], pay: [0.3, 0.8], yon: 30, gor: [0, 0], tut: [1, 1], kil: [1, 1], men: [1, 1], kap: 0, gun: 1 },
    parcali: { ad: "Parçalı bulut", ruz: [2, 5.5], pay: [0.4, 1], yon: 30, gor: [0, 0], tut: [1, 1], kil: [1, 1], men: [1, 1], kap: 0, gun: 1, bulut: 1 },
    kapali:  { ad: "Kapalı", ruz: [2.2, 6.5], pay: [0.4, 1], yon: 15, gor: [32000, 26000], tut: [1, 1], kil: [1, 1], men: [1, 1], kap: 0.94, gun: 0.12, isik: 0.85, tavan: [1900, 2500] },
    yagmur:  { ad: "Yağmur", ruz: [2.5, 8], pay: [0.5, 1.1], yon: 5, gor: [13000, 8000], tut: [0.8, 0.62], kil: [0.9, 0.75], men: [0.95, 0.85], kap: 1, gun: 0.05, isik: 0.62, isikG: 0.44, duz: 0.5, tavan: [1700, 2600], yag: 1, islak: 1 },
    sis:     { ad: "Sis", ruz: [0.5, 1], pay: [0.2, 0.5], yon: 30, gor: [4200, 2200], tut: [0.92, 0.85], kil: [0.9, 0.7], men: [0.9, 0.75], kap: 0.55, gun: 0.45, isik: 0.95, sis: 260, islak: 0.25 },
    kar:     { ad: "Kar", ruz: [2.2, 6.5], pay: [0.4, 1], yon: 10, gor: [7500, 4200], tut: [0.68, 0.42], kil: [0.9, 0.75], men: [0.95, 0.85], kap: 1, gun: 0.06, isik: 0.95, tavan: [1500, 2300], kar: 1 },
    firtina: { ad: "Fırtına", ruz: [4, 9.5], pay: [0.8, 1.3], yon: 350, gor: [11000, 6000], tut: [0.78, 0.58], kil: [0.85, 0.65], men: [0.9, 0.8], kap: 1, gun: 0.03, isik: 0.42, tavan: [1600, 3200], yag: 1.5, islak: 1, sim: 1, sars: 1 }
  }, KAPALI = ["kapali", "sis", "firtina"] /* 79: sayfada bakilmadi, dugmesi gizli, karisikta gelmez; bakilinca bosalt */, ADLAR = Object.keys(L).filter(function (k) { return KAPALI.indexOf(k) < 0; });
  function al(ad) { return L[ad] || L.parcali; }
  /* secim "karisik" ise: bir oncekiyle ayni gelmez */
  function karistir(son, r) { var k = ADLAR.filter(function (a) { return a !== son; }); return k[Math.min(k.length - 1, Math.floor((r === undefined ? Math.random() : r) * k.length))]; }
  function ruzgar(ad, kolay) { var h = al(ad), i = kolay ? 0 : 1; return { hiz: h.ruz[i], pay: h.pay[i], yon: h.yon }; }
  /* katmanin icinde olma 0..1; tabandan 90 m'de, tepeden 60 m'de yumusar */
  function katman(ad, y) { var t = al(ad).tavan; if (!t) return 0; var a = (y - t[0] + 45) / 90, b = (t[1] + 30 - y) / 60, m = Math.min(a, b); return m <= 0 ? 0 : m >= 1 ? 1 : m * m * (3 - 2 * m); }
  function ustunde(ad, y) { var t = al(ad).tavan; if (!t) return 0; var a = (y - t[1] + 60) / 160; return a <= 0 ? 0 : a >= 1 ? 1 : a * a * (3 - 2 * a); }
  /* kilit: buluttaki ucaga kilitlenmek zorlasir. ic: ucagin bulutun icinde olmasi 0..1 (parcali bulutta bulut.js verir). Bulut tavaninin ustunde hava aciktir */
  function kilit(ad, kolay, y, ic) { var h = al(ad), i = kolay ? 0 : 1, u = ustunde(ad, y), c = Math.max(ic || 0, katman(ad, y)), k = h.kil[i] + (1 - h.kil[i]) * u, m = h.men[i] + (1 - h.men[i]) * u; return { k: k * (1 - c * (kolay ? 0.45 : 0.7)), m: m * (1 - c * (kolay ? 0.2 : 0.4)) }; }
  kok.HAVADURUM = { L: L, ADLAR: ADLAR, al: al, karistir: karistir, ruzgar: ruzgar, katman: katman, ustunde: ustunde, kilit: kilit, tutus: function (ad, kolay) { return al(ad).tut[kolay ? 0 : 1]; }, pus: function (ad, kolay) { var g = al(ad).gor[kolay ? 0 : 1]; return g ? 3.9 / g : 0; } };
})(typeof window !== "undefined" ? window : this);
