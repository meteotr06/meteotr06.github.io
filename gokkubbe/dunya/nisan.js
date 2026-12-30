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
    /* imlec ortaya donunce bakis burna doner: ucak yeni yone dogru surunmez, hemen duzelir */ if (m < 0.03) izle(s, u, dt, (s.iz || 5) * (1 - m / 0.03));
    /* ufku duzeltir; dimdik yukari ya da asagi bakarken karismaz */
    var sg = F.dondur(s.q, [1, 0, 0]), yu = F.dondur(s.q, [0, 1, 0]), b2 = F.dondur(s.q, [0, 0, -1]), dik = Math.hypot(b2[0], b2[2]), r = Math.atan2(sg[1], yu[1]); s.q = birimQ(F.carp(s.q, F.eksen([0, 0, 1], (m > 0.10 && Math.abs(r) > 1.5 ? 0 : 1) * -kis(r, -1, 1) * kis((dik - 0.35) / 0.4, 0, 1) * A.duzel * dt)));
    var cx = Math.sin(x) * Math.cos(y), cy = Math.sin(y); s.n = F.dondur(s.q, [cx, cy, -Math.sqrt(Math.max(0, 1 - cx * cx - cy * cy))]); return s;
  }
  /* bakisi burna dogru ceker (koruma, hareket, kokpit) */
  function izle(s, u, dt, h) { var i = F.dondur(u.q, [0, 0, -1]), b = F.dondur(s.q, [0, 0, -1]), e = car(b, i), l = boy(e), a = Math.atan2(l, nok(b, i)); if (l < 1e-5) return; s.q = birimQ(F.carp(F.eksen([e[0] / l, e[1] / l, e[2] / l], a * Math.min(1, h * dt)), s.q)); }
  /* DUNYAYA SABIT NISAN (fare kilitliyken): yonu yalniz elin hareketi cevirir; el durunca nisan dunyada durur, ucak oraya gider ve orada kalir. Nisan burundan en cok 90 derece uzaklasir, fazlasi atilir.
     Olculen eski kusur: imlecin yeri donus HIZI istiyordu, el durunca ucak hedefi 98-104 derece geciyordu (TARIF-HIS-VE-AKIS-25ARA.md) */
  /* Sinira gelince nisan yana kaymaz, elin itme duzleminde bekler: eski hali nisani burnun sapmasina gore kaydiriyordu, halkanin ikinci yarisinda ucak yana devriliyordu */
  function cevir(s, u, x, y) {
    if (!x && !y) return s; s.el = 0; var n0 = s.n, yu = F.dondur(s.q, [0, 1, 0]), sg = F.dondur(s.q, [1, 0, 0]), i = F.dondur(u.q, [0, 0, -1]), don = function (n, a, b) { return F.dondur(F.eksen(yu, -a), F.dondur(F.eksen(sg, b), n)); };
    var dene = function (a, b) { if (!a && !b) return; var n = don(s.n, a, b), c0 = nok(s.n, i), c = nok(n, i), t = 1, lm = s.lim || 0.01; if (c < lm && c < c0) { var e = 0, u1 = 1; for (var k = 0; k < 12; k++) { t = (e + u1) / 2; if (nok(don(s.n, a * t, b * t), i) < Math.min(lm, c0)) u1 = t; else e = t; } t = e; n = don(s.n, a * t, b * t); } var l = boy(n) || 1; s.n = [n[0] / l, n[1] / l, n[2] / l]; return 1 - t; };
    var kal = dene(x, y); if (kal > 0) { dene(x * kal, 0); dene(0, y * kal); } s.borc = (s.borc || 0) + Math.atan2(boy(car(n0, s.n)), nok(n0, s.n)); return s;
  }
  /* KAMERA (KARAR-GENEL-KARAR-26ARA): elin hareketini DOGRUDAN izler. s.borc: elin actigi, kameranin daha kapatmadigi aci; tau sn icinde erir ve halkayi ekranin pay oranindan disari hic cikarmaz.
     Nisan kendiliginden ziplarsa (Q, izleme, geri donus) o aci borca yazilmaz: kamera ona yumusak ve en cok hEn rad/sn ile gider. Gorus acisi fareden hic degismez. s.en: ekranin yari acilari [yan, dikey] rad; s.qo: bir onceki adimin durusu (cizim araya sokar) */
  var B = { tau: 0.035, pay: 0.5, kp: 5, yum: 0.12, hEn: 2.6, iv: 12 };
  function kamera(s, dt) {
    var b = F.dondur(s.q, [0, 0, -1]), e = car(b, s.n), l = boy(e), a = Math.atan2(l, nok(b, s.n)), E = s.en || [0.76, 0.5], W = s.w || [0, 0, 0]; s.qo = s.q; s.borc = Math.min(s.borc || 0, a);
    if (l < 1e-7) { e = [0, 0, 0]; l = 1; } var ek = [e[0] / l, e[1] / l, e[2] / l], sg = F.dondur(s.q, [1, 0, 0]), yu = F.dondur(s.q, [0, 1, 0]), gm = B.pay / Math.max(Math.abs(nok(ek, yu)) / E[0], Math.abs(nok(ek, sg)) / E[1], 0.5);
    var el = Math.max(s.borc * (1 - Math.exp(-dt / B.tau)), s.borc - gm), oto = Math.max(0, a - s.borc), w = Math.min(B.kp * oto, B.hEn), k = 1 - Math.exp(-dt / B.yum), dW = [(ek[0] * w - W[0]) * k, (ek[1] * w - W[1]) * k, (ek[2] * w - W[2]) * k], dl = boy(dW), kk = dl > B.iv * dt ? B.iv * dt / dl : 1; s.borc -= el;
    W = [W[0] + dW[0] * kk, W[1] + dW[1] * kk, W[2] + dW[2] * kk]; var y = nok(W, b); W = [W[0] - y * b[0], W[1] - y * b[1], W[2] - y * b[2]]; if (oto < 1e-4 && boy(W) < 1e-3) W = [0, 0, 0]; s.w = W;
    var T = [W[0] * dt + ek[0] * el, W[1] * dt + ek[1] * el, W[2] * dt + ek[2] * el]; l = boy(T); if (l > 1e-8) s.q = birimQ(F.carp(F.eksen([T[0] / l, T[1] / l, T[2] / l], l), s.q));
  }
  /* DUZ GIDISIN BURNU: ucak simdiki gidis yonunde duz ucarsa burnun duracagi yer (gidis yonu + 1 g'nin hucum acisi). duzle: Q hareketinden cikiste kalan tirmanma da yumusakca ufka iner. Q hareketi, koruma ya da toparlama bitince nisan buraya birakilir. Eskiden burnun o anki yerinde kaliyordu:
     hucum acisi ve yan kayma daha oturmamisken bu 1-2 derecelik sahte bir hedefti, kanat biter bitmez 20-24 derece yeniden yatiyordu */
  function duzBurun(u, duzle) { var d = kok.KUMANDA.durum(u), V = Math.max(60, d.V), v = [u.v[0] / V, u.v[1] / V, u.v[2] / V], U = F.UCAK, y0 = duzle && Math.abs(v[1]) < 0.25 ? v[1] * 0.2 : v[1], a1 = kis((U.kutleBos + u.yakit) * G / (Math.max(1500, d.Q) * U.S) / 0.0631 / 57.2958 - S.a0, 0, 0.35), b = [v[0] - a1 * v[1] * v[0], y0 + a1 * (1 - v[1] * v[1]), v[2] - a1 * v[1] * v[2]], l = boy(b) || 1; return [b[0] / l, b[1] / l, b[2] / l]; }
  /* KLAVYE. (1) Tus basiliyken nisan burnun en cok ~30 derece onunde gider. (2) Tus birakilinca nisan, ucagin donusu bitirince zaten bakacagi yere gelir (burnun oturacagi yer + donus hizi x toparlanma suresi); kisa dokunusun ince ayari (az) silinmez.
     (3) ISARETTE DURAK: tus isaretin oldugu yana basiliyken donus isarete yetisince nisan "durak" sn orada bekler; tus hala basiliysa surer. Tusa basildiginda isaret obur yandaysa ya da zaten ondeyse karismaz. Sayilar AYAR. ax, ay: -1, 0, 1; hd: isaretin yonu ya da null. Doner: elin bu adimda surecegi eksenler. Sinama: motor/birak78.mjs */
  var T = { lim: 0.866, sure: 0.55, az: 0.09, durak: 1, yakin: 0.175, kur: 0.035, tut: 1.2 };
  function tus(s, u, ax, ay, hd, dt) {
    var k = [ax, ay], k1 = s.k1 || [0, 0], V = Math.max(60, boy(u.v)), b = F.dondur(s.q, [0, 0, -1]), E = [F.dondur(s.q, [1, 0, 0]), F.dondur(s.q, [0, 1, 0])], h = duzBurun(u); s.k1 = k; s.lim = T.lim; s.dr = s.dr || [0, 0]; s.ok = s.ok || [0, 0];
    var bh = nok(h, b), bn = nok(s.n, b), bt = hd ? nok(hd, b) : 0; if (bh < 0.2 || bn < 0.2) { s.dr = [0, 0]; s.ok = [0, 0]; return [1, 1]; }
    var v = [u.v[0] / V, u.v[1] / V, u.v[2] / V], y = F.dondur(u.q, [0, 1, 0]), iv = [y[0] * u.nz, y[1] * u.nz - 1, y[2] * u.nz], d = [0, 0], el = [1, 1], j;
    var H = [0, 0], M = [0, 0], A = null, w = [0, 0]; if (bt > 0.2) A = [0, 0]; for (j = 0; j < 2; j++) { H[j] = Math.atan2(nok(h, E[j]), bh); M[j] = Math.atan2(nok(s.n, E[j]), bn); if (A) A[j] = Math.atan2(nok(hd, E[j]), bt); w[j] = (nok(iv, E[j]) - nok(iv, v) * nok(v, E[j])) * G / V * (j ? T.sure : s.sure || T.sure); }
    for (j = 0; j < 2; j++) {
      if (k[j] && k[j] !== k1[j]) { s.ok[j] = A && (A[j] - H[j]) * k[j] > T.kur ? 1 : 0; s.dr[j] = 0; }
      if (k[j] && s.ok[j] && A && Math.abs(A[1 - j] - M[1 - j]) < T.yakin * 2 && (A[j] - H[j]) * k[j] < Math.max(0.02, w[j] * k[j])) { s.ok[j] = 0; s.dr[j] = T.durak; }
      if (s.dr[j] > 0) { s.dr[j] -= dt; if (!A || Math.abs(A[j] - H[j]) > 0.5 || k[j] && k1[j] && k[j] !== k1[j]) s.dr[j] = 0; else { el[j] = 0; d[j] = A[j] - M[j]; continue; } }
      if (!k[j] && k1[j]) { var f = M[j] - H[j], en = Math.max(T.az, f * w[j] > 0 ? Math.abs(w[j]) : 0); if (Math.abs(f) > en) d[j] = (f > 0 ? en : -en) - f; el[j] = 0; }
    }
    /* DIKEY BIRAKIS: burun donusu bitirip durana kadar nisan onunla gider, sonra orada kalir; hucum acisi kapanirken burun geri dusmez. Tus, durak ya da burnun geri donmesi bitirir (oyun karari, 27 Ara) */
    var bu = F.dondur(u.q, [0, 0, -1]), N1 = Math.atan2(nok(bu, E[1]), Math.max(0.2, nok(bu, b))); if (k[1] || s.dr[1] > 0) s.tut = 0; else if (k1[1]) { s.tut = k1[1]; s.tutT = T.tut; s.tutN = N1; } else if (s.tut && ((s.tutT -= dt) <= 0 || (N1 - s.tutN) * s.tut < -0.004)) s.tut = 0;
    if (s.tut) { if ((N1 - s.tutN) * s.tut > 0) s.tutN = N1; if ((N1 - M[1] - d[1]) * s.tut > 0) d[1] = N1 - M[1]; }
    /* isarete oturuldu: obur eksende tus yoksa ve yakinsa o da duzelir */ for (j = 0; j < 2; j++) if (s.dr[j] > 0 && A && !k[1 - j] && !(s.dr[1 - j] > 0) && Math.abs(A[1 - j] - M[1 - j]) < T.yakin) d[1 - j] = A[1 - j] - M[1 - j];
    if (d[0] || d[1]) { var n = F.dondur(F.eksen(E[1], -d[0]), F.dondur(F.eksen(E[0], d[1]), s.n)), l = boy(n) || 1; s.n = [n[0] / l, n[1] / l, n[2] / l]; } return el;
  }
  /* surer: ucagi nisan mi suruyor? Degilse (yer koruma, hareket, harita kenari) nisan burunda bekler: is bitince ucak eski yone geri donmez */
  function sabit(s, u, dt, surer, har) {
    var i = F.dondur(u.q, [0, 0, -1]); s.el = (s.el || 0) + dt; if (!surer) { s.n = i; s.gec = 0.7; s.dzl = har; } else if (s.gec > 0) { if (s.el <= dt * 1.5) s.gec = 0; /* el oynadi: nisan onundur */ else { s.gec -= dt; var h0 = duzBurun(u, s.dzl), k0 = Math.min(1, 9 * dt), n0 = [s.n[0] + (h0[0] - s.n[0]) * k0, s.n[1] + (h0[1] - s.n[1]) * k0, s.n[2] + (h0[2] - s.n[2]) * k0], l0 = boy(n0) || 1; s.n = [n0[0] / l0, n0[1] / l0, n0[2] / l0]; } } kamera(s, dt);
    /* ufuk: egrilik kucukse hep yumusak; halkadan sonra ancak el durmus ve burun nisana varmisken */ var sg = F.dondur(s.q, [1, 0, 0]), yu = F.dondur(s.q, [0, 1, 0]), b = F.dondur(s.q, [0, 0, -1]), dik = Math.hypot(b[0], b[2]), r = Math.atan2(sg[1], yu[1]), h = 0;
    if (s.el > 0.5 && nok(s.n, i) > 0.985 && dik > 0.28) h = kis(r * 4, -1.05, 1.05); else if (Math.abs(r) < 0.8 && dik > 0.5) h = r * A.duzel; s.uf = (s.uf || 0) + (h - (s.uf || 0)) * (1 - Math.exp(-dt / 0.15)); if (Math.abs(s.uf) > 1e-6) s.q = birimQ(F.carp(s.q, F.eksen([0, 0, 1], -s.uf * dt))); return s;
  }
  /* HIZ KORUMASI: cok yavasken burun yavasca ufkun altina gider, ucak havada asili kalmaz (oyun karari) */
  function hizKoru(d, i, n) { var hf = kis((112 - d.V) / 26, 0, 1); if (hf > 0 && n[1] > -0.25) { var hb = Math.hypot(n[0], n[2]) > 0.05 ? [n[0], n[2]] : [i[0], i[2]], hl = Math.hypot(hb[0], hb[1]) || 1, ye = n[1] + (-0.25 - n[1]) * hf, yt0 = Math.sqrt(1 - ye * ye); n = [hb[0] / hl * yt0, ye, hb[1] / hl * yt0]; } return n; }
  /* DUNYAYA SABIT NISANIN SURUCUSU (ikinci dongu). Burun, gidis yonunun hucum acisi kadar onundedir. Eski surucu (uc) yalniz burna bakiyordu: burun nisana varinca g'yi birakiyor, hucum acisi dusunce burun geri aciliyor (30 sagda 6 derece),
     yana + asagida da "it" ile "ters don cek" arasinda gidip geliyordu (20 sag 10 asagida 9 yatis degisimi). Burada istenen kaldirma TEK vektordur: yercekimi payi + gidis yonunun geri kalan acisi kadar hucum acisi.
     Burun nisana varinca orada tutulur, gidis yonu yetisirken g ve yatis kendiliginden, tek yonde azalir. */
  var S = { a0: 0.0276, kz: 0.85, itA: 0.873, itN: -2.8, fl: 12, f0: 0.8, f1: 0.1, fy: 1.5, iy: 0.3, if: 1.6, io: 0.3, ic: 1.5, kr: 4.4, kd: 0.24, pEn: 4.4, son: 1.5, sh: 0.03, sa: 0.12, st: 0.2 };
  function sur(k, u, d, n, o, c, sert) {
    var i = F.dondur(u.q, [0, 0, -1]), V = Math.max(60, d.V), v = [u.v[0] / V, u.v[1] / V, u.v[2] / V], U = F.UCAK; k.hizAz = d.V < 112 && n[1] > -0.25; n = hizKoru(d, i, n);
    /* g basina hucum acisi ve duz ucus hucumu (rad): kaldirma tablosunun 0-15 derece egimi; a0: kaldirmasiz hucum acisi */
    var QS = Math.max(1500, d.Q) * U.S, kg = (U.kutleBos + u.yakit) * G / QS / 0.0631 / 57.2958, a1 = kis(kg - S.a0, 0, 0.35);
    var up = [-v[1] * v[0], 1 - v[1] * v[1], -v[1] * v[2]], b = [v[0] + a1 * up[0], v[1] + a1 * up[1], v[2] + a1 * up[2]], l = boy(b); b = [b[0] / l, b[1] / l, b[2] / l];
    var e = car(b, n), se = boy(e), ce = nok(b, n), a = Math.atan2(se, ce); if (se < 1e-4) { e = ce > 0 ? [0, 0, 0] : F.dondur(u.q, [1, 0, 0]); se = 1; }
    /* D: yon degistiren ivme (g). Sinirda once yercekimi payi verilir: sert donerken burun dusmez */
    var nE = Math.min(d.nEn, A.gEn), D = car([e[0] / se, e[1] / se, e[2] / se], v), dl = boy(D) || 1, ks = 0.4 + 0.6 * kis(a / 0.05, 0, 1), yP = Math.abs(D[0] * v[2] - D[2] * v[0]) / dl / Math.max(0.2, Math.hypot(v[0], v[2])), kD = o.dt || 1 / 120, m; k.son = (k.son || 0) + (kis(-(k.aH || 0) / S.sh, 0, 1) - (k.son || 0)) * Math.min(1, kD / S.st); /* 92 TOPARLANMA: hata kapanirken kazanc artar, kanat hedefte oyalanmadan duzelir (yalniz yana donuste, yP, ve son birkac derecede, sa: dikeyde burun fazla aciliyordu); hata acilirken eski yumusaklik. Olcum: surum92/olcum/birak.mjs */ m = Math.min(a * S.kz / kg * (ks + Math.max(0, 1 + (S.son - 1) * kis((S.sa - a) / (S.sa * .6), 0, 1) - ks) * k.son * kis((yP - 0.3) / 0.4, 0, 1)), 60);   /* 3 dereceden kucuk hatada yumusak: hizliyken 1 derece icin 25 derece yatmaz */ D = [D[0] / dl, D[1] / dl, D[2] / dl];
    /* 93: hedef yokken fareyi azicik oynatmak ucagi 35-65 derece yatirmaz: yana donuste en cok yatis, donusun buyuklugune (aE) gore (2 derece -> ~22, 5 -> ~48, 10+ -> serbest). Savasta eski hizli hâli */ k.aE = a < 0.008 ? a : Math.max(k.aE || 0, a); if (k.yumF && k.aE < 0.16) m = Math.min(m, Math.tan(0.1 + 8.5 * k.aE) / Math.max(0.1, yP));
    var du = nok(D, up), uu = nok(up, up), en = -du + Math.sqrt(Math.max(0, du * du - uu + nE * nE)); m = Math.min(m, Math.max(0.5, en)); var L = [up[0] + D[0] * m, up[1] + D[1] * m, up[2] + D[2] * m];
    var x = F.dondur(u.q, [1, 0, 0]), y = F.dondur(u.q, [0, 1, 0]), Lx = nok(L, x), Ly = nok(L, y), Lb = Math.hypot(Lx, Ly), f = Math.atan2(Lx, Ly), yg;
    if (uu > 0.06) {   /* dimdik degilken yatis tanimli */
      var h = Math.sqrt(uu), sg = car(v, [up[0] / h, up[1] / h, up[2] / h]), Ls = nok(L, sg), Lu = nok(L, up) / h, fl = m < 0.5 ? 0.8 * h * (1 - 2 * m) : -99, yt; /* az asagi duzeltmede ters yatmaz: hata 6 dereceden kucukken kaldirma yukari sayilir, asagi payi kol iter; 6-14 derece arasinda yumusakca serbest kalir */ if (!k.trs && Math.abs(d.mu) < 1.6) fl = Math.max(fl, S.f0 * h - Math.max(0, a - S.f1) * S.fl - Math.max(0, Math.abs(Ls) - 0.5) * S.fy); yt = Math.atan2(Ls, Math.max(Lu, fl));
      /* el nisani hizla uzaklastirirken itmeye baslamaz: birazdan ters donup cekecekse burun once obur yana kacmasin */ k.aH = (k.aH || 0) + ((a - (k.aO === undefined ? a : k.aO)) / Math.max(1e-4, o.dt || 1 / 120) - (k.aH || 0)) * 0.12; k.aO = a; var itN = S.itN * (1 - 0.75 * kis((k.aH - 1) / 0.8, 0, 1)); /* yalniz asagi ve yakin: ters donmez, kolu iter */ if (a < 0.12 || Lu > 0.6) k.cek = false; k.it = !k.cek && Lu < 0 && a < S.itA * (k.it ? 1.25 : 1) && (k.it || (Math.abs(d.mu) < 0.7 && Math.abs(u.p || 0) < 1.5)) && Math.abs(Ls) < (k.it ? S.ic : S.io) * -Lu; if (Lu < 0 && !k.it && a >= S.itA) k.cek = true; /* sirt ustu cekis bitiyor: kaldirma sifirdan gecerken yon belirsizdir; tek yana, duraksamadan duzelir */ if (Math.abs(d.mu) > 2.5 && Lu > -1.2 && Math.abs(Ls) < 0.4) k.duz = true; else if (Math.abs(d.mu) < 0.5 || Math.abs(Ls) > 1.6 || Lu < -2) k.duz = false;
      if (k.duz) yt = 0; else if (k.it) yt = kis(Math.atan2(-Ls, -Lu), -S.iy, S.iy) * kis((-Lu - 0.1) / S.if, 0, 1); /* iterken kaldirma asagidadir: kanat obur yana hafif yatar, burun hedefe dumduz gider */ else if (Math.abs(d.mu) > 2 && Lu < 0 && Math.abs(Ls) < -0.12 * Lu + 0.2) yt = Math.PI;
      else { var ye = c.enYat || 9; if (c.boy < 250) ye = Math.min(ye, 1.45 + 0.27 * Math.max(kis((c.boy - 60) / 40, 0, 1), kis((v[1] - 0.04) / 0.05, 0, 1)) * kis(1.2 - Lu, 0, 1) * kis((v[1] + 0.05) / 0.05, 0, 1)); /* suya cok yakinken yatis, ucagin o hizdaki g'siyle yuksekligi tutabilecegi kadardir */ if (c.boy < 90) { var vd = Math.max(0, -u.v[1]), yT = Math.acos(kis((1.1 + vd * vd / 19.6 / Math.max(5, c.boy - 28)) / nE, 0.1, 1)); ye = Math.min(ye, yT + 0.6 * Math.max(kis((c.boy - 60) / 45, 0, 1), kis((v[1] - 0.04) / 0.05, 0, 1))); } if (a > 0.25) k.trs = true; else if (Math.abs(d.mu) < 1.6 && a < 0.2) k.trs = false; if (!k.trs) ye = Math.min(ye, 1.45 + Math.max(0, a - 0.08) * 10); yt = kis(yt, -ye, ye); }
      f = Math.atan2(Math.sin(yt - d.mu), Math.cos(yt - d.mu)); Lx = Ls * Math.sin(d.mu) + Lu * Math.cos(d.mu); yg = k.it ? kis(Lx, itN, nE) : k.duz ? kis(Lx, -0.8, nE) : null;
    } else k.it = k.duz = false;
    /* ters donukken hep ayni yana doner */ if (Math.abs(f) > 2.2) { k.nY = k.nY || (f > 0 ? 1 : -1); f = k.nY * Math.abs(f); } else if (Math.abs(f) < 1.2) k.nY = 0;
    if (yg === null || yg === undefined) yg = Math.abs(f) < 1.5 ? kis(fl > -9 && Lu < fl && Math.abs(d.mu) < 1.6 ? Lx : Lb * Math.cos(f), Lu < 0 && a < 0.15 ? S.itN : -0.6, nE) : 0.1;
    /* 6AKTA nisan asagidayken tirmanmaz: cekisin dikey payi istenen paydan buyuk olmaz (yatis tamamlanana kadar g beklenir) */ if (c.boy < 250 && fl > -99 - 1 && Lu < 1.2 && Math.abs(d.mu) < 1.7 && yg > 0) { var cm = Math.cos(d.mu); if (cm > 0.03) yg = Math.min(yg, Math.max(0.2, Lu - v[1] * 6) / cm); }
    /* A/D: yatisi tus verir, cekis surer: nisan uzaktayken 2 g altina inmez */ if (o.nisYat) { yg = kis(Lb * Math.cos(f), 0.3, nE); if (a > 0.12) yg = Math.max(yg, Math.min(2.2, nE)); }
    var pE = sert ? 4.7 : S.pEn, p = kis((f * S.kr - S.kd * (u.p || 0)) * (k.duz ? 1 : kis(Lb / 0.35, 0.15, 1)), -pE, pE), g = kis(yg, U.gAsgari, U.gAzami);
    return { roll: o.nisYat || kis(p / F.pSinir(u), -1, 1), pitch: kis(g >= d.yuk ? (g - d.yuk) / (U.gAzami - d.yuk) : (g - d.yuk) / (d.yuk - U.gAsgari), -1, 1) };
  }
  /* istenen yone giden kol. kol(u, d, yatis, g): kumanda.js'in kolu */
  function uc(k, u, d, n, o, c, kol) {
    var i = F.dondur(u.q, [0, 0, -1]);
    n = hizKoru(d, i, n);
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
  /* 93 DOGRUDAN KUMANDA (parmak ve oyun kolu, kolay kip): kumandanin yeri dogrudan YATIS ve TIRMANIS acisi ister. Eskisi donus hizi istiyordu: parmagin ucte biri ile sonu ayni 80 dereceyi veriyor, yukari cekip birakinca burun tirmanmayi surduruyordu (olcum: surum92/olcum/egri.mjs).
     Istek kritik sonumlu izleyiciden gecer: girerken gir, birakinca bir saniyelik sabit; asma ve basamak yok. yEn, tEn: tam itiste yatis ve tirmanis (rad). Sayilar AYAR, OYUN KARARI */
  var P = { gir: 0.13, bir: 0.32, tGir: 0.24, tBir: 0.42, yEn: 1.43, hedA: 0.36, tEn: 0.72, pH: 2.3, kp: 4.2, kd: 0.9, kg: 1.7 };
  function egri(a) { var m = Math.min(1, Math.abs(a)); return (a < 0 ? -1 : 1) * (0.45 * m + 0.55 * Math.pow(m, 1.6)); }
  /* yatista donus hizi tan(yatis) ile artar: 32 derece yatis saniyede 1,6 derece dondurur, 82 derece 19. Parmagin yarisi da is gorsun diye yatis egrisi dolgun; donus hizi yine parmakla yumusak artar */
  function egriY(a) { var m = Math.min(1, Math.abs(a)); return (a < 0 ? -1 : 1) * Math.pow(m, 0.8); }
  function izci(s, a, h, T, dt, w) { var v = a + "h", o = 1 / T; s[v] = kis(s[v] + (o * o * (h - s[a]) - 2 * o * s[v]) * dt, -w[0], w[1]); s[a] += s[v] * dt; }
  function dogru(k, u, d, x, y, dt, c) {
    var V = Math.max(60, d.V), U = F.UCAK, nE = Math.min(d.nEn, A.gEn), s = k.dg || (k.dg = { b: kis(d.mu, -1.5, 1.5), bh: 0, t: d.gama, th: 0, w: k.takS ? 1 : 0 }), yE = Math.min(P.yEn, Math.acos(1 / Math.max(1.12, 0.94 * nE))), hb = yE * egriY(x), ht = P.tEn * egri(y);
    /* HEDEFE OTURMA (kolay kip, oyun karari): parmak hedefe dogru iterken hedef burna yaklasinca ucagi sinanmis nisan surucusu (sur) devralir ve hedefte tutar; ters yana ya da baska yone cekince birakir. Kumanda bosken yalniz hedef tam ondeyse tutar. 1.400 m'den yakinda eski takip yardimi calisir */
    var w = 0, hz = null; if (c.hed) { var i = F.dondur(u.q, [0, 0, -1]), h = c.hed, ex = Math.atan2(h[2] * i[0] - h[0] * i[2], h[0] * i[0] + h[2] * i[2]), ey = Math.asin(kis(h[1], -1, 1)) - Math.asin(kis(i[1], -1, 1)), a = Math.hypot(ex, ey), m = Math.hypot(x, y), tut = (s.w || 0) > 0.4;
      w = a > P.hedA * (tut ? 1.25 : 1) ? 0 : m < 0.35 && tut ? 1 : m < 0.08 ? (a < 0.08 ? 1 : 0) : a < 0.06 ? (m < 0.75 || (x * ex + y * ey) > 0 || tut && a < 0.03 ? 1 : 0) : (x * ex + y * ey) / (m * a) > (tut ? -0.2 : 0.3) ? 1 : 0; }
    s.w = kis((s.w || 0) + (w - (s.w || 0)) * Math.min(1, dt / 0.12), 0, 1); if (s.w > 0.02 && c.hed) { hz = sur(k, u, d, c.hed, { dt: dt }, { boy: c.boy }, false); s.b += (kis(d.mu, -1.5, 1.5) - s.b) * s.w; s.bh *= 1 - s.w; s.t += (d.gama - s.t) * s.w; s.th *= 1 - s.w; }
    if (c.enAz !== undefined) ht = Math.max(ht, c.enAz); if (d.V < 125) ht = Math.min(ht, 0.012 * (d.V - 95));   /* yavasken dik tirmanmaz */
    izci(s, "b", hb, Math.abs(hb) < Math.abs(s.b) - 0.02 ? P.bir : P.gir, dt, [P.pH, P.pH]); /* ilk tepki de parmakla orantili: cekis siniri parmaga gore 2-8 g; yon degisince eski hiz hemen birakilir, burun artmaz */ var gT = 0.8 + 6.7 * Math.abs(y), wY = Math.max(0.3, Math.min(nE, 8) - 1) * G / V; if ((ht - s.t) * s.th < 0) s.th *= Math.exp(-dt / 0.07); izci(s, "t", ht, Math.abs(ht) < Math.abs(s.t) - 0.01 ? P.tBir : P.tGir, dt, ht < s.t && s.t > 0 && ht > -0.01 ? [3.6 * G / V, wY] : [Math.min(gT, 3.4) * G / V, s.t < 0 && ht <= 0.01 && ht >= -0.01 ? 4 * G / V : Math.min(gT * G / V, wY)]);
    var f = Math.atan2(Math.sin(s.b - d.mu), Math.cos(s.b - d.mu)), p = kis(s.bh + P.kp * f - P.kd * ((u.p || 0) - s.bh), -4.4, 4.4), g = kis((Math.cos(d.gama) + V * (s.th + P.kg * kis(s.t - d.gama, -0.35, 0.35)) / G) / Math.max(0.13, Math.cos(d.mu)), -2.2, nE);
    if (Math.abs(d.mu) > 1.6) g = kis(g, 0, 1.2);
    var ro = kis(p / F.pSinir(u), -1, 1), pi = kis(g >= d.yuk ? (g - d.yuk) / (U.gAzami - d.yuk) : (g - d.yuk) / (d.yuk - U.gAsgari), -1, 1); if (hz) { ro += (hz.roll - ro) * s.w; pi += (hz.pitch - pi) * s.w; } return { roll: ro, pitch: pi };
  }
  kok.NISAN = { P: P, dogru: dogru, A: A, B: B, yeni: yeni, bak: bak, izle: izle, cevir: cevir, tus: tus, T: T, sabit: sabit, uc: uc, sur: sur, S: S };
})(typeof window !== "undefined" ? window : this);
