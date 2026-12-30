/* BOGAZ SAVUNMASI (DOM'suz, sinanabilir): dalga dalga gelen IHA surusu, seyir fuzesi ve pilotlar. Oyuncu surekli bir seye yetisir; arada kisa nefes ve ikmal vardir.
   Butun sayilar OYUN KARARI. Dusman oyuncudan gizli guc almaz: zorluk yalniz kac tane geldigi, hizi ve pilotun duzeyidir. Sinama: motor/akin76.mjs */
(function (kok) {
  "use strict";
  var kis = function (x, a, b) { return x < a ? a : x > b ? b : x; }, boy = function (a) { return Math.hypot(a[0], a[1], a[2]); }, fark = function (a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; };
  var A = { sehir: 100, seriSn: 9, puan: { iha: 100, seyir: 250, pilot: 500, bot: 150 }, zarar: { iha: 8, seyir: 16 }, yol: { iha: 6000, seyir: 9000 }, can: { iha: 34, seyir: 51, bot: 51 }, hiz: { iha: 82, seyir: 205 }, ger: { sus: 14, ara: 6, avciHiz: 130, botMenzil: 2300, botHiz: 850, sapma: 0.02 }, ara: 5, pilotSn: 100,
    /* hedefler: korunan yerler (oyun koordinati) */
    yer: { kopru: { ad: "15 Temmuz Köprüsü" }, liman: { ad: "Galata Köprüsü" } } };
  /* dalga: g = gelenler [tip, sayi, uzaklik m, yukseklik m], p = pilot duzeyi */
  function dalgalar(tur, kolay) {
    var k = kolay ? 0 : 1, t = Math.min(4, tur - 1), dz = function (n) { return Math.min(5, n + k + Math.min(2, t)); };
    /* ILK TUR (3 dakika): suru oyuncunun yuksekligine yakin (dalmadan vurulur), sonra tek tek tehdit: 27. saniyeden sonra ustune gelen IHA, 38 dolayinda pilot; alcaktan seyir fuzesi; sonda avci */
    if (tur === 1) return [
      { ad: "İHA'ları köprüden önce düşür", g: [["iha", 4, 2300, 1100]], g2: [["iha", 2, 3000, 1100]], g2Sn: 24, p: kolay ? 1 : dz(2), uzak: 1500, arka: true, pGec: kolay ? 38 : 8, sn: 55 },
      { ad: "Seyir füzesi alçaktan geliyor: yetiş", g: [["seyir", 2, 4200, 90]], p: kolay ? 1 : dz(2), uzak: 1500, arka: true, pGec: 1, sn: 45 },
      { ad: "Son dalga: avcı pilot", p: kolay ? 2 : dz(3), p2: kolay ? 1 : dz(2), uzak: 3600, g2: [["iha", 2, 3000, 420]], g2Sn: 20, sn: 75 }];
    return [
      { ad: "İHA sürüsü geliyor", g: [["iha", 4 + t, 2300, 420]] },
      { ad: "Düşman uçağı: arkana geçirme", p: dz(2), uzak: 3600 },
      { ad: "Seyir füzesi alçaktan geliyor: yetiş", g: [["seyir", 2 + (t > 1 ? 1 : 0), 4200, 90]] },
      { ad: "Sürü ve koruma uçağı birlikte", g: [["iha", 5 + t, 3800, 520]], p: dz(2), uzak: 4300, pGec: 11 },
      { ad: "Son dalga: avcı pilot", g: [["seyir", 1 + k, 6500, 110]], p: dz(3), uzak: 5000 }];
  }
  function rast(s) { s.r = (s.r * 48271) % 2147483647; return s.r / 2147483647; }
  /* o: {tur, kolay, hedefler: [[x, z, ad]...], tohum} */
  function yeni(o) { return { tur: o.tur || 1, kolay: !!o.kolay, D: dalgalar(o.tur || 1, o.kolay), i: -1, ara: 1.2, H: [], hedefler: o.hedefler, r: ((o.tohum || 7) % 2147483646) + 1, sehir: A.sehir, puan: 0, seri: 0, seriT: 0, enSeri: 0, vurulan: 0, kacan: 0, pilot: 0, t: 0, olay: [], bitti: false, no: 0, pilotVar: false }; }
  function dogur(s, tip, say, uz, yk, u, yer) {
    var i = kok.UCUS.dondur(u.q, [0, 0, -1]), a = Math.atan2(i[0], -i[2]) + (rast(s) - 0.5) * 0.5, bx = u.poz[0] + Math.sin(a) * uz, bz = u.poz[2] - Math.cos(a) * uz, uygun = s.hedefler.filter(function (e) { return Math.hypot(e[0] - bx, e[1] - bz) >= A.yol[tip]; }), hs = uygun.length ? uygun : s.hedefler, h = hs[Math.floor(rast(s) * hs.length)], yx = h[0] - bx, yz = h[1] - bz, l = Math.hypot(yx, yz) || 1;
    /* suru oyuncunun onunde dogar; hedef, yolu yeterince uzun olanlardan secilir. Yolun en azi: yetisecek sure hep vardir (IHA ~75 sn, seyir fuzesi ~45 sn) */ var yl = A.yol[tip]; if (l < yl) { bx = h[0] - yx / l * yl; bz = h[1] - yz / l * yl; }
    for (var j = 0; j < say; j++) { var sr = Math.ceil(j / 2), yn = j % 2 ? 1 : -1, ax = -yz / l, az = yx / l, g = tip === "iha" ? 55 : 160, p = [bx + ax * yn * sr * g - yx / l * sr * g, 0, bz + az * yn * sr * g - yz / l * sr * g]; p[1] = Math.max(yk, yer(p[0], p[2]) + (tip === "iha" ? 220 : 70)) + (rast(s) - 0.5) * 50;
      s.H.push({ no: s.no++, tip: tip, hafif: true, poz: p, v: [yx / l * A.hiz[tip], 0, yz / l * A.hiz[tip]], can: A.can[tip], h: h, faz: rast(s) * 6.28, yk: yk, yat: 0, yon: Math.atan2(yx, -yz), dalis: false }); }
  }
  /* ---- gerilim yonetmeni ---- */
  function su(yer, x, z) { return yer(x, z) < 0.3 && yer(x + 25, z) < 0.3 && yer(x - 25, z) < 0.3 && yer(x, z + 25) < 0.3 && yer(x, z - 25) < 0.3; }
  function gerildi(s, tur) { s.gerT = s.t; s.gerL = s.gerL || []; s.gerL.push([s.t, tur]); }
  function avci(s, u, yer) { var i = kok.UCUS.dondur(u.q, [0, 0, -1]), yn = rast(s) < 0.5 ? -1 : 1, a = Math.atan2(i[0], -i[2]) + yn * (0.25 + 0.2 * rast(s)), p = [u.poz[0] + Math.sin(a) * 2300, 0, u.poz[2] - Math.cos(a) * 2300], yon = a + Math.PI; p[1] = Math.max(yer(p[0], p[2]) + 200, u.poz[1] - 60);
    s.H.push({ no: s.no++, tip: "iha", hafif: true, ek: true, avci: true, poz: p, v: [Math.sin(yon) * A.ger.avciHiz, 0, -Math.cos(yon) * A.ger.avciHiz], can: A.can.iha, h: s.hedefler[0], faz: 0, yat: 0, yon: yon, dalis: false, en: 1e9 }); s.olay.push({ tur: "avci", yan: yn }); gerildi(s, "avci"); }
  function bot(s, u, yer) { var i = kok.UCUS.dondur(u.q, [0, 0, -1]), a0 = Math.atan2(i[0], -i[2]); for (var n = 0; n < 14; n++) { var a = a0 + (rast(s) - 0.5) * (0.7 + n * 0.08), m = 1700 + rast(s) * 900, x = u.poz[0] + Math.sin(a) * m, z = u.poz[2] - Math.cos(a) * m; if (!su(yer, x, z)) continue;
      var y = a + 1.57; s.H.push({ no: s.no++, tip: "bot", hafif: true, ek: true, poz: [x, 1.2, z], v: [Math.sin(y) * 9, 0, -Math.cos(y) * 9], can: A.can.bot, h: s.hedefler[0], yat: 0, yon: y, om: 0, at: 0, sustu: 1.4 }); s.olay.push({ tur: "bot" }); return true; } return false; }
  function ekAdim(s, d, u, sv, dt, yer) { /* donus: true = sahneden cikti */
    var D = fark(u.poz, d.poz), m = boy(D), j; d.t = (d.t || 0) + dt;
    if (d.tip === "bot") { for (j = 0; j < 3; j += 2) d.poz[j] += d.v[j] * dt; if (!su(yer, d.poz[0] + d.v[0] * 3, d.poz[2] + d.v[2] * 3)) d.v = [0, 0, 0]; d.sustu -= dt;
      if (d.sustu <= 0 && m < A.ger.botMenzil && u.poz[1] > 60 && d.om < 14) { if (d.sustu < -1.1) d.sustu = 1.9; else { d.om += dt; if ((d.at -= dt) <= 0) { d.at = 0.12; var T = m / A.ger.botHiz, e = [D[0] + u.v[0] * T, D[1] + u.v[1] * T + 4.9 * T * T, D[2] + u.v[2] * T], b = boy(e), kolayca = u.poz[1] < 450 && Math.abs(u.nz || 1) < 2 ? 1 : 0, sp0 = A.ger.sapma * (d.om < 2.4 ? 3 : kolayca ? 1 : 2.2) * (s.kolay ? 1.6 : 1), sp = function () { return (rast(s) - 0.5) * 2 * sp0; };   /* ilk iki seri uyari izidir, yandan gecer; sonra yalniz alcakta duz ucana isabet artar */ sv.mermiler.push({ p: [d.poz[0], d.poz[1] + 2.5, d.poz[2]], v: [(e[0] / b + sp()) * A.ger.botHiz, (e[1] / b + sp()) * A.ger.botHiz, (e[2] / b + sp()) * A.ger.botHiz], t: 0, om: 2.8, kim: "ra", yerden: true }); s.olay.push({ tur: "botAtes", poz: d.poz }); if (!s.gerT || s.t - s.gerT > 2) gerildi(s, "bot"); s.gerT = s.t; } } } return d.t > 60 || d.t > 5 && m > 3200; }
    /* ustune gelen IHA: donusu sinirli, onundeki yere gider; 14 m'den yakina girerse patlar (tek vurus), kacirirsa gecer gider */
    var hz = A.ger.avciHiz, T2 = Math.min(4, m / (hz + boy(u.v))), g = [D[0] + u.v[0] * T2, D[1] + u.v[1] * T2, D[2] + u.v[2] * T2], is = Math.atan2(g[0], -g[2]), f = Math.atan2(Math.sin(is - d.yon), Math.cos(is - d.yon)), w = d.gecti ? 0 : kis(f * 1.6, -0.35, 0.35), vy = d.gecti ? 0 : kis(g[1] / Math.max(1, T2), -45, 45);
    d.yon += w * dt; d.yat += (Math.atan(w * hz / 9.8) - d.yat) * Math.min(1, dt * 3); d.v = [Math.sin(d.yon) * hz, d.v[1] + (vy - d.v[1]) * Math.min(1, dt * 2), -Math.cos(d.yon) * hz]; for (j = 0; j < 3; j++) d.poz[j] += d.v[j] * dt; d.poz[1] = Math.max(d.poz[1], yer(d.poz[0], d.poz[2]) + 40); d.en = Math.min(d.en, m);
    if (m < 14 && !d.gecti) { s.olay.push({ tur: "avciCarp", poz: d.poz.slice(), v: d.v.slice() }); kok.SAVAS.vur(sv, "oy", s.kolay ? 12 : 22, u.poz, d.poz); return true; } if (!d.gecti && m > d.en + 25 && d.en < 700) { d.gecti = true; if (d.en < 160) { s.olay.push({ tur: "avciGecti", m: d.en, poz: d.poz.slice() }); gerildi(s, "gecis"); } } return d.gecti && m > 900 || d.t > 28; }
  /* eve donen pilot ne zaman sahneden cikar: oyuncu onu onunde goruyorken ya da fuzesi pesindeyken asla */
  function gozdenUzak(sv, u) { var k = sv.kz, D = fark(sv.ra.poz, u.poz), m = boy(D), c = (D[0] * u.v[0] + D[1] * u.v[1] + D[2] * u.v[2]) / (m * boy(u.v) || 1), ss = sv.zaman - (sv.sonSal || 0); if (!k || k.kip === "gecis" || pesinde(sv, c, m) || sv.gelen) return false; return c < 0.3 && m > 1500 && (ss > 2 && ss < 7 || ss > 12) || sv.zaman - k.cekT > 3 && m > 1200 && (c < 0 || sv.zaman - k.cekT > 6); }   /* gorunmuyorsa: atisini yapti ya da artik saldiramayacak */
  function pesinde(sv, c, m) { return c > 0.7 && m < 4200 || sv.fuzeler.some(function (f) { return f.hedef === "ra" && !f.hd && !f.kor; }); }
  function gorunurde(sv, u) { var D = fark(sv.ra.poz, u.poz), m = boy(D); return pesinde(sv, (D[0] * u.v[0] + D[1] * u.v[1] + D[2] * u.v[2]) / (m * boy(u.v) || 1), m); }
  function esGirer(s, u, sv) { if (s.esI !== s.i) { s.esI = s.i; s.esN = 0; } var D = fark(sv.ra.poz, u.poz), m = boy(D), c = (D[0] * u.v[0] + D[1] * u.v[1] + D[2] * u.v[2]) / (m * boy(u.v) || 1); return s.esN < 4 && sv.can.ra > 0 && s.pilotT > 12 && sv.zaman - (sv.sonSal || 0) > 12 && m > 1500 && sv.can.ra >= 100 && !sv.gelen && !(sv.kz && sv.kz.kip === "gecis") && !(c > 0.5 && m < 2600) && !pesinde(sv, c, m); }
  /* GELIS: her pilotun bir huyu ve huyuna gore gelis yonu var; ayni tur iki kez ayni baslamaz. Kendi zari: dalgalarin zar sirasi bozulmaz */
  var HUY = ["temkinli", "saldirgan", "usta"], GELIS = { temkinli: ["yan", "on"], saldirgan: ["arka", "on"], usta: ["ust", "arka"] };
  function gelZar(s) { if (!s.gz) { s.gz = s.r * 7 % 2147483646 + 1; for (var i = 0; i < 4; i++) s.gz = (s.gz * 48271) % 2147483647; } s.gz = (s.gz * 48271) % 2147483647; return s.gz / 2147483647; }
  function gelis(s) { var a = gelZar(s), b = gelZar(s), c = gelZar(s); s.huy = s.huy === undefined ? Math.floor(a * 3) : (s.huy + (a < 0.5 ? 1 : 2)) % 3; var h = HUY[s.huy], g = GELIS[h][b < 0.6 ? 0 : 1]; if (g === s.sonG) g = GELIS[h][b < 0.6 ? 1 : 0]; s.sonG = g; return { kisi: h, gelis: g, yan: c < 0.5 ? -1 : 1 }; }
  /* gelis yonunu SAVAS.yeniRakip'in anladigi yere cevirir: burnu oyuncunun birkac saniye sonraki yerine donuk */
  function konum(o, u, yer) { var i = kok.UCUS.dondur(u.q, [0, 0, -1]), b = Math.atan2(i[0], -i[2]), G = { arka: [Math.PI, 1400, 0], on: [0.12, 3400, 60], yan: [1.35, 2300, 150], ust: [2.3, 1700, 550] }[o.gelis || (o.arka ? "arka" : "on")], a = b + G[0] * (o.yan || 1), x = u.poz[0] + Math.sin(a) * G[1], z = u.poz[2] - Math.cos(a) * G[1], n = 5, dx = u.poz[0] + u.v[0] * n - x, dz = u.poz[2] + u.v[2] * n - z;
    return { karsi: G[1], poz: [x, Math.max(900, yer(x, z) + 600, Math.min(2600, u.poz[1] + G[2])), z], yon: Math.atan2(dx, -dz) * 57.2958 }; }
  function gerilim(s, u, sv, yer) { if (s.i < 0 || s.ara > 0 || s.sehir <= 0) return; if (s.gerT === undefined) s.gerT = s.t;
    if (sv.gelen || s.pB > 0 && s.pB < 0.5 || sv.zaman - (sv.yakT || -99) < 1) { if (s.t - s.gerT > 2) gerildi(s, "saldiri"); s.gerT = s.t; return; }
    /* telsiz: korunan yere 1.600 m kalan hedef bir kez bildirilir */ for (var i = 0; i < s.H.length; i++) { var d = s.H[i]; if (!d.ek && !d.dendi) { var l = Math.hypot(d.h[0] - d.poz[0], d.h[1] - d.poz[2]); if (l < (d.tip === "seyir" ? 2600 : 1600)) { d.dendi = true; s.olay.push({ tur: "telsiz", tip: d.tip, ad: d.h[2], m: l }); if (s.t - s.gerT > 2) gerildi(s, "telsiz"); s.gerT = s.t; } } }
    if (s.t < (s.tur === 1 && s.kolay ? 27 : 20) || s.t - s.gerT < A.ger.sus || s.H.some(function (d) { return d.ek && !(d.t > 12); }) || s.t - (s.ekT || -99) < A.ger.ara + 8) return; s.ekT = s.t; s.ekN = (s.ekN || 0) + 1; if (s.ekN % 2 || !bot(s, u, yer)) avci(s, u, yer); }
  function adim(s, u, sv, dt, yer) {
    s.t += dt; if (s.bitti) return; gerilim(s, u, sv, yer); if (s.seri > 0 && (s.seriT -= dt) <= 0) { s.seri = 0; }
    for (var k = s.H.length - 1; k >= 0; k--) {
      var d = s.H[k]; if (d.ek) { var cik = ekAdim(s, d, u, sv, dt, yer); if (d.can <= 0) { s.H.splice(k, 1); vuruldu(s, d.tip, d.poz, d.v); gerildi(s, "vurdun"); } else if (cik) s.H.splice(k, 1); continue; }
      var hz = A.hiz[d.tip] * (s.kolay ? 0.85 : 1), dx = d.h[0] - d.poz[0], dz = d.h[1] - d.poz[2], l = Math.hypot(dx, dz) || 1, yak = boy(fark(u.poz, d.poz)), kac = d.tip === "iha" && yak < 900 ? 0.5 : d.tip === "seyir" ? 0.10 : 0.12;
      var is = Math.atan2(dx, -dz) + kac * Math.sin(s.t * (d.tip === "iha" ? 1.3 : 0.7) + d.faz), f = Math.atan2(Math.sin(is - d.yon), Math.cos(is - d.yon)), w = kis(f * 1.4, -0.55, 0.55); d.yon += w * dt; d.yat += (Math.atan(w * hz / 9.8) - d.yat) * Math.min(1, dt * 3);
      var al = 0, on; for (on = 0; on < 4; on++) al = Math.max(al, yer(d.poz[0] + Math.sin(d.yon) * hz * on * 1.2, d.poz[2] - Math.cos(d.yon) * hz * on * 1.2)); var is2 = l < (d.tip === "iha" ? 900 : 500) ? 30 : Math.max(d.yk, al + (d.tip === "iha" ? 160 : 60)), vy = kis((is2 - d.poz[1]) * 0.5, -hz * 0.35, hz * 0.4);
      d.v = [Math.sin(d.yon) * hz, d.v[1] + (vy - d.v[1]) * Math.min(1, dt * 2), -Math.cos(d.yon) * hz]; for (var j = 0; j < 3; j++) d.poz[j] += d.v[j] * dt;
      if (d.can <= 0) { s.H.splice(k, 1); vuruldu(s, d.tip, d.poz, d.v); }
      else if (l < 60) { s.H.splice(k, 1); s.kacan++; s.sehir = Math.max(0, s.sehir - A.zarar[d.tip]); s.seri = 0; s.olay.push({ tur: "gecti", tip: d.tip, ad: d.h[2], poz: d.poz.slice() }); }
    }
    if (s.pilotVar && sv.can.ra <= 0) { s.pilotVar = false; s.pilot++; if ((s.D[s.i] || {}).p2 && s.p2i !== s.i) { s.p2i = s.i; s.pB = 3; }   /* onu dusunce kanat arkadasi arkadan gelir */ vuruldu(s, "pilot", sv.ra.poz, sv.ra.v); }
    if (s.pilotVar && esGirer(s, u, sv)) { s.esN++; s.esS = (s.pS || A.pilotSn) - s.pilotT; s.pilotVar = false; s.pB = 0.01; s.esG = true; s.olay.push({ tur: "pilotKacti", es: true }); }
    if (s.sehir <= 0) { s.bitti = true; s.kazandi = false; s.olay.push({ tur: "bitti" }); return; }
    var D1 = s.D[s.i] || {}, pS = s.pS || A.pilotSn, onT = s.pilotT || 0; s.pilotT = s.pilotVar ? onT + dt : 0;
    if (s.pilotVar && onT <= pS - 20 && s.pilotT > pS - 20) s.olay.push({ tur: "pilotSon" }); if (s.pilotVar && onT <= pS - 12 && s.pilotT > pS - 12) { sv.kacar = true; s.kacH = false; } if (s.pilotVar && sv.kacar) { var gd = !(kok.KARAR && kok.KARAR.acikMi()) || !!sv.kz && sv.kz.cekT !== undefined; if (gd !== s.kacH) { s.kacH = gd; s.olay.push({ tur: gd ? "pilotKacar" : "pilotDondu" }); } }
    if (s.pilotVar && s.pilotT > pS - 12 && (s.pilotT > pS + 14 && !gorunurde(sv, u) || s.pilotT > pS + 45 || gozdenUzak(sv, u) || boy(fark(sv.ra.poz, u.poz)) > 5000)) { s.pilotVar = false; s.pilotT = 0; s.kactiP = (s.kactiP || 0) + 1; s.yokT = 3; s.olay.push({ tur: "pilotKacti" }); }
    /* yedek pilot: dalgada pilot dustu ya da kacti, IHA'lar suruyorsa 5 sn sonra bir pilot daha gelir (dalga basina en cok 2) */ if (!s.pilotVar && D1.p && !(s.pB > 0) && !(s.ara > 0)) { s.yokT = (s.yokT || 0) + dt; if (s.yedI !== s.i) { s.yedI = s.i; s.yedN = 0; } if (s.yokT > 5 && s.yedN < 2 && s.H.some(function (d) { return !d.ek; })) { s.yedN++; s.yokT = 0; s.pB = 0.01; } } else s.yokT = 0;
    /* BOS GOKYUZU (88): suru erken biterse siradaki bekletilmez. Once ikinci suru, o da bittiyse pilot, 2 sn icinde (surum88/olcum/bos.mjs) */ if (s.i >= 0 && !s.H.length && !s.pilotVar && !(s.ara > 0)) { if (s.gB > 2) s.gB = 2; else if (!(s.gB > 0) && s.pB > 2) s.pB = 2; }
    if (s.pB > 0 && (s.pB -= dt) <= 0) { s.pilotVar = true; s.pilotT = 0; s.pS = D1.sn || A.pilotSn; var iki = s.p2i === s.i && D1.p2; s.olay.push({ tur: "pilot", duzey: iki ? D1.p2 : D1.p, uzak: iki ? 1500 : D1.uzak, arka: !!iki || !!D1.arka, i: s.i }); Object.assign(s.olay[s.olay.length - 1], gelis(s), { es: !!s.esG }); if (s.esG) { s.esG = false; s.pS = Math.max(30, s.esS); } } if (s.gB > 0 && (s.gB -= dt) <= 0) D1.g2.forEach(function (g) { dogur(s, g[0], g[1], g[2], g[3], u, yer); }); var so = s.D[s.i + 1], cak = s.pilotT > pS - 5 && !(s.gB > 0) && so && !so.p;   /* pilot uzun surerse siradaki dalga beklemez, ustune gelir */
    if (s.i >= 0 && !s.H.some(function (d) { return !d.ek; }) && !(s.pB > 0) && !(s.gB > 0 && s.pilotVar) && (!s.pilotVar || cak) && s.ara <= 0) { s.ara = A.ara; s.olay.push({ tur: "temiz", i: s.i }); if (s.i >= s.D.length - 1) { s.bitti = true; s.kazandi = true; s.puan += Math.round(s.sehir) * 10; s.olay.push({ tur: "bitti" }); return; } }
    if (s.ara > 0 && (s.ara -= dt) <= 0) { s.i++; var D = s.D[s.i]; s.olay.push({ tur: "dalga", i: s.i, ad: D.ad }); (D.g || []).forEach(function (g) { dogur(s, g[0], g[1], g[2], g[3], u, yer); }); s.gB = D.g2 ? D.g2Sn : 0; s.pB = D.p ? (D.pGec || 0.01) + (D.pGec > 2 ? 4 * gelZar(s) - 2 : 0) : 0; }
  }
  function vuruldu(s, tip, poz, v) { s.seri = s.seriT > 0 ? s.seri + 1 : 1; s.seriT = A.seriSn; s.enSeri = Math.max(s.enSeri, s.seri); s.vurulan++; var kat = Math.min(5, s.seri), p = A.puan[tip] * kat; s.puan += p; s.olay.push({ tur: "vuruldu", tip: tip, puan: p, kat: kat, poz: poz.slice(), v: (v || [0, 0, 0]).slice() }); }
  function rutbe(s) { var p = s.puan / (s.D.reduce(function (a, d) { return a + (d.p ? A.puan.pilot : 0) + (d.g || []).reduce(function (b, g) { return b + g[1] * A.puan[g[0]]; }, 0); }, 0) + 1000); return !s.kazandi ? "Hat düştü" : p > 2.4 ? "Efsane" : p > 1.7 ? "As pilot" : p > 1.1 ? "Usta" : "Savunmacı"; }
  kok.AKIN = { A: A, konum: konum, yeni: yeni, adim: adim, rutbe: rutbe, dalgalar: dalgalar };
})(typeof window !== "undefined" ? window : this);
