/* NISAN UCUSU (DOM'suz, sinanabilir): oyuncu bir YON gosterir (imlec, parmak ya da kol), ucak o yone her yone sinirsiz doner. Halka, ters dalis, tam donus ayri tus istemez: yukari goster, halka atar.
   Bakis (kamera) dunyada durur, ucagin yatisina uymaz; imlec ortadan uzaklastikca bakis o yana akar. Ucagin fizigi degismez: burasi yalniz kol verir. Oranlar OYUN KARARI. Sinama: motor/nisan76.mjs */
(function (kok) {
  "use strict";
  var F = kok.UCUS, G = F.G, kis = function (x, a, b) { return x < a ? a : x > b ? b : x; }, nok = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }, car = function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }, boy = function (a) { return Math.hypot(a[0], a[1], a[2]); };
  var A = { hiz: 2.5, onde: 0.25, yavas: 0.15, duzel: 1.4, kp: 2.4, on: 0.42, gEn: 8.6, donEn: 9 };
  function birimQ(q) { var n = Math.hypot(q[0], q[1], q[2], q[3]) || 1; return [q[0] / n, q[1] / n, q[2] / n, q[3] / n]; }
  /* s.q: bakisin durusu (kamera), s.n: istenen yon */
  function yeni(u) { var i = F.dondur(u.q, [0, 0, -1]), y = Math.atan2(-i[0], -i[2]), p = Math.asin(kis(i[1], -1, 1)); return { q: birimQ(F.carp(F.eksen([0, 1, 0], y), F.eksen([1, 0, 0], p))), n: i, el: 0 }; }
  /* x, y: imlecin ortadan acisi (rad, saga ve yukari); duy: duyarlilik 0,5..2 */
  function bak(s, u, x, y, dt, duy) {
    var i = F.dondur(u.q, [0, 0, -1]), b = F.dondur(s.q, [0, 0, -1]), g = Math.acos(kis(nok(i, b), -1, 1)), m = Math.hypot(x, y), hz = A.hiz * (duy || 1);
    /* bakis ucagin en cok ~14 derece onunde gider: kamera hep ucagin arkasinda kalir: ucak yetisemiyorsa bekler, ekran basibos donmez */
    if (m > 1e-4) { var yon = F.dondur(s.q, [x / m, y / m, 0]), ileri = nok(yon, [b[0] - i[0], b[1] - i[1], b[2] - i[2]]) > 0, w = Math.min(hz * m, A.donEn) * (ileri ? kis((A.onde - g) / A.yavas, 0, 1) : 1) * dt; s.q = birimQ(F.carp(s.q, F.eksen([y / m, -x / m, 0], w))); }
    /* imlec ortaya donunce bakis burna doner: ucak yeni yone dogru surunmez, hemen duzelir */ if (m < 0.03) izle(s, u, dt, 5 * (1 - m / 0.03));
    /* ufku duzeltir; dimdik yukari ya da asagi bakarken karismaz */
    var sg = F.dondur(s.q, [1, 0, 0]), yu = F.dondur(s.q, [0, 1, 0]), b2 = F.dondur(s.q, [0, 0, -1]), dik = Math.hypot(b2[0], b2[2]), r = Math.atan2(sg[1], yu[1]); s.q = birimQ(F.carp(s.q, F.eksen([0, 0, 1], (m > 0.10 && Math.abs(r) > 1.5 ? 0 : 1) * -kis(r, -1, 1) * kis((dik - 0.35) / 0.4, 0, 1) * A.duzel * dt)));
    var cx = Math.sin(x) * Math.cos(y), cy = Math.sin(y); s.n = F.dondur(s.q, [cx, cy, -Math.sqrt(Math.max(0, 1 - cx * cx - cy * cy))]); return s;
  }
  /* bakisi burna dogru ceker (koruma, hareket, kokpit) */
  function izle(s, u, dt, h) { var i = F.dondur(u.q, [0, 0, -1]), b = F.dondur(s.q, [0, 0, -1]), e = car(b, i), l = boy(e), a = Math.atan2(l, nok(b, i)); if (l < 1e-5) return; s.q = birimQ(F.carp(F.eksen([e[0] / l, e[1] / l, e[2] / l], a * Math.min(1, h * dt)), s.q)); }
  /* DUNYAYA SABIT NISAN (fare kilitliyken): yonu yalniz elin hareketi cevirir; el durunca nisan dunyada durur, ucak oraya gider ve orada kalir. Nisan burundan en cok 90 derece uzaklasir, fazlasi atilir.
     Olculen eski kusur: imlecin yeri donus HIZI istiyordu, el durunca ucak hedefi 98-104 derece geciyordu (TARIF-HIS-VE-AKIS-25ARA.md) */
  function cevir(s, u, x, y) {
    if (!x && !y) return s; s.el = 0; var yu = F.dondur(s.q, [0, 1, 0]), sg = F.dondur(s.q, [1, 0, 0]), n = F.dondur(F.eksen(yu, -x), F.dondur(F.eksen(sg, y), s.n)), i = F.dondur(u.q, [0, 0, -1]), c = nok(n, i);
    if (c < 0.01) { n = [n[0] - (c - 0.01) * i[0], n[1] - (c - 0.01) * i[1], n[2] - (c - 0.01) * i[2]]; } var l = boy(n) || 1; s.n = [n[0] / l, n[1] / l, n[2] / l]; return s;
  }
  function yone(s, n, k) { var b = F.dondur(s.q, [0, 0, -1]), e = car(b, n), l = boy(e), a = Math.atan2(l, nok(b, n)); if (l > 1e-6) s.q = birimQ(F.carp(F.eksen([e[0] / l, e[1] / l, e[2] / l], a * k), s.q)); }
  /* surer: ucagi nisan mi suruyor? Degilse (yer koruma, hareket, harita kenari) nisan burunda bekler: is bitince ucak eski yone geri donmez */
  function sabit(s, u, dt, surer) {
    var i = F.dondur(u.q, [0, 0, -1]); s.el = (s.el || 0) + dt; if (!surer) s.n = i; yone(s, s.n, 1 - Math.exp(-8 * dt));
    /* ufuk: egrilik kucukse hep yumusak; halkadan sonra ancak el durmus ve burun nisana varmisken */ var sg = F.dondur(s.q, [1, 0, 0]), yu = F.dondur(s.q, [0, 1, 0]), b = F.dondur(s.q, [0, 0, -1]), dik = Math.hypot(b[0], b[2]), r = Math.atan2(sg[1], yu[1]), h = 0;
    if (s.el > 0.5 && nok(s.n, i) > 0.985 && dik > 0.28) h = kis(r * 4, -1.05, 1.05); else if (Math.abs(r) < 0.8 && dik > 0.5) h = r * A.duzel; if (h) s.q = birimQ(F.carp(s.q, F.eksen([0, 0, 1], -h * dt))); return s;
  }
  /* istenen yone giden kol. kol(u, d, yatis, g): kumanda.js'in kolu */
  function uc(k, u, d, n, o, c, kol) {
    var i = F.dondur(u.q, [0, 0, -1]);
    /* HIZ KORUMASI: cok yavasken burun yavasca ufkun altina gider, ucak havada asili kalmaz (oyun karari) */ var hf = kis((112 - d.V) / 26, 0, 1); if (hf > 0 && n[1] > -0.25) { var hb = Math.hypot(n[0], n[2]) > 0.05 ? [n[0], n[2]] : [i[0], i[2]], hl = Math.hypot(hb[0], hb[1]) || 1, ye = n[1] + (-0.25 - n[1]) * hf, yt0 = Math.sqrt(1 - ye * ye); n = [hb[0] / hl * yt0, ye, hb[1] / hl * yt0]; }
    var e = car(i, n), se = boy(e), ce = nok(i, n), a = Math.atan2(se, ce), V = Math.max(60, d.V), vb = [u.v[0] / V, u.v[1] / V, u.v[2] / V];
    if (se < 1e-3) { e = ce > 0 ? [0, 0, 0] : F.dondur(u.q, [1, 0, 0]); se = ce > 0 ? 1 : boy(e); }
    /* burnun su anki donusu hesaba katilir: hedefi asmaz */ if (k.nI) { var dn = nok(e, car(k.nI, i)) / se / Math.max(1e-4, o.dt || 1 / 120); k.nW = (k.nW || 0) + (kis(dn, -3, 3) - (k.nW || 0)) * 0.25; } k.nI = i; var a2 = Math.max(-0.25, a - (k.nW || 0) * A.on * kis(a / 0.15, 0.4, 1));
    /* hedefe donus hizi: uzakta sonuna kadar, yakinda yumusak iner */
    var nE = Math.min(d.nEn, A.gEn), wEn = (nE + 0.6) * G / V, w = Math.min(A.kp * a2, wEn * 1.15), L = car([e[0] / se * w, e[1] / se * w, e[2] / se * w], u.v); L[1] += G;
    var sg = car(vb, [0, 1, 0]), sn = boy(sg), al = c.boy;
    if (sn < 0.25) { var s1 = F.dondur(u.q, [1, 0, 0]), y1 = F.dondur(u.q, [0, 1, 0]), yan = nok(L, s1), yuk = nok(L, y1), f = Math.atan2(yan, yuk); return kol(u, { yat: 0, yuk: d.yuk }, a < 0.05 ? 0 : f, Math.min(Math.hypot(yan, yuk) / G, nE) * kis(1.4 - Math.abs(f), 0.12, 1)); }   /* dimdik: yatis tanimsiz, ucagin kendi eksenleri */
    sg = [sg[0] / sn, sg[1] / sn, sg[2] / sn]; var yu = car(sg, vb), Ls = nok(L, sg), Ly = nok(L, yu), tav = nE * G; if (a < 0.9 && a > 0.3 && Ly > 0 && Ls * Ls + Ly * Ly > tav * tav) { Ly = Math.min(Ly, tav * 0.97); Ls = (Ls < 0 ? -1 : 1) * Math.min(Math.abs(Ls), Math.sqrt(tav * tav - Ly * Ly)); }   /* once yukseklik: sert donerken burun dusmez */ var yt = Math.atan2(Ls, Ly);
    var az = a < (k.nT ? 0.16 : 0.42); k.nT = !az; if (az && Ly < 0.25 * G) { var ob = kis((-Ly - Math.abs(Ls)) / (0.6 * G), 0, 1); yt = Math.atan2(Ls, 0.25 * G + Math.max(0, -Ly) * 0.4) * (1 - ob) + kis(Math.atan2(-Ls, -Ly + 0.1), -0.6, 0.6) * ob; }   /* az asagi: ters donmez, kolu iter; yana kayma ters yatisla duzelir */ if (a < 0.10) yt = kis(yt, -1.35, 1.35) * (0.08 + 9.2 * a);   /* kucuk duzeltmede ters donmez, kanat duz kalir */
    if (al < 250) yt = kis(yt, -1.45, 1.45); if (c.enYat) yt = kis(yt, -c.enYat, c.enYat);
    var su = F.dondur(u.q, [1, 0, 0]), yp = car(su, vb), f2 = Math.atan2(Math.sin(yt - d.mu), Math.cos(yt - d.mu)), fk = 0, n2 = Ls * Math.sin(d.mu) / G + Ly * Math.cos(d.mu) / G; if (!az) n2 = Math.hypot(Ls, Ly) / G * Math.max(0, Math.cos(f2)) + (Math.cos(f2) < 0.3 ? 0.2 : 0);
    /* ters donukken hep ayni yana doner, ortada kararsiz kalmaz; donerken cekmez */ if (Math.abs(f2) > 2.2) { k.nY = k.nY || (f2 > 0 ? 1 : -1); yt = d.mu + k.nY * 2.6; } else if (Math.abs(f2) < 1.2) k.nY = 0; if (az && Math.abs(d.mu) > 1.6) n2 = kis(n2, -0.8, 0.6);
    return kol(u, { yat: d.mu, yuk: d.yuk }, yt, kis(n2, -1.2, nE));
  }
  kok.NISAN = { A: A, yeni: yeni, bak: bak, izle: izle, cevir: cevir, sabit: sabit, uc: uc };
})(typeof window !== "undefined" ? window : this);
