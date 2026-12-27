/* TAKIM (79): tek dusman (ra) yaninda ek pilot listesi. DOM'suz, sinanabilir.
   Her ek pilotun kendi gorus nesnesi (gor) vardir: gor.ra = kendisi, gor.oy = hedefi. Boylece ayni pilot beyni (SAVAS.rakip / pilot-zeka) hepsini ucurur; hafizasi, yorgunlugu ve nisan hatasi ayri kalir.
   Sayilar oyun karari. Gizli guc yok: arkadas da dusman da ayni ucus kuraliyla ucar; arkadas usta pilottur (duzey 5) ve bu oyuncuya acikca yazilir; payi hak ile sinirlidir. Ek dusman yalniz top kullanir; arkadasta 4 fuze vardir. */
(function (kok) {
  "use strict";
  var F = kok.UCUS, S = kok.SAVAS, kis = function (x, a, b) { return x < a ? a : x > b ? b : x; };
  var AY = { pay1: 1 / 3, pay2: 0.5, sabir: 40, yardim: 25,   /* sabir: bu kadar sn hic dusman dusmediyse arkadasa bir hak daha; dovus uzayip bayatlamasin (OYUN KARARI) */
    oyuncuya: 0.5, oyM: 3500, oyAci: 0.7, atisM: 20, onDon: 0.5, ek: 3, fuze: 4, fuzeM: [700, 3200], fuzeAci: 0.96, fuzeKilit: 1.5, fuzeAra: 8, tuzak: 0.5, topM: 900, kovalaM: 5000, seri: 0.6, seriAra: 1.2, dostDuzey: 5, hasar: 17, cap: 7, hedefSn: 1.5, saldiran: 2, arka: 2200, arkaYan: -0.3, burun: -0.75, sesAra: 4, ayniAra: 15, yan: 45, geri: 35, ust: 6, yakin: 70 };
  var AD = ["Atmaca", "Doğan", "Kartal"];
  function rast(T) { T.t = (T.t * 16807) % 2147483647; return T.t / 2147483647; }
  function canli(p) { return p.can > 0 && !p.u.kaza; }
  function mes(a, b) { return S.boy(S.fark(a.poz, b.poz)); }

  function pilot(T, d, taraf, no, o) {
    var y = d.oy, i = S.ileri(y), sg = [-i[2], 0, i[0]], dost = taraf === "dost", s = no % 2 ? -1 : 1, yon = Math.atan2(i[0], -i[2]) * 57.2958, r = d.ra.poz, poz = dost ? [y.poz[0] + sg[0] * s * 48 + i[0] * 65, y.poz[1] + 6, y.poz[2] + sg[2] * s * 48 + i[2] * 65] : [r[0] + sg[0] * s * (500 + 400 * rast(T)), Math.max(900, r[1] + 250 * (rast(T) - 0.3)), r[2] + sg[2] * s * (500 + 400 * rast(T))];
    if (dost && y.yerde) poz = [y.poz[0] + i[0] * 1500 + sg[0] * 600, 700, y.poz[2] + i[2] * 1500 + sg[2] * 600];   /* oyuncu pistteyse arkadas havada bekler */
    var g = S.yeni(dost ? d.ra : y, { poz: poz, yon: dost ? yon : yon + (o.karsi ? 180 : 20 * s), kolay: d.kolay, duzey: dost ? AY.dostDuzey : o.duzey || d.duzey, tohum: Math.floor(rast(T) * 1e6) + 1 });
    var p = { no: no, taraf: taraf, ad: dost ? AD[no % AD.length] : "", u: g.ra, can: 100, gor: g, hedef: null, rol: "", fuze: dost ? AY.fuze : 0, bek: dost ? 4 : rast(T) * AY.hedefSn, izin: true, dusurdu: 0 };
    /* oyuncunun kilidi ve topu dusman ek pilotu "hafif hedef" gibi gorur: savas.js'te ayri kural gerekmez */
    if (!dost) { p.hafif = true; p.ucak = true; } Object.defineProperty(p, "poz", { get: function () { return p.u.poz; } }); Object.defineProperty(p, "v", { get: function () { return p.u.v; } }); return p;
  }
  function kur(d, o) {
    o = o || {}; var T = d.takim = { t: ((o.tohum || 7) * 48271 + 11) % 2147483647, P: [], F: [], mermi: [], olay: [], telsiz: [], sonSes: {}, sesT: -99, emir: "koru", dusen: { oy: 0, dost: 0 }, zaman: 0, ayar: o }, i, nd = o.dusman || 0, n = o.dost || 0;
    for (i = 0; i < n; i++) T.P.push(pilot(T, d, "dost", i, o)); for (i = 0; i < nd; i++) T.P.push(pilot(T, d, "dusman", i + 1, o));
    T.hak = n ? Math.floor((nd + 1) * (n > 1 ? AY.pay2 : AY.pay1) + rast(T)) : 0;   /* arkadas ortalamada dusmanlarin ucte birini dusurur: 2 dusmanda bazen 0, bazen 1 */
    d.hafif = (d.hafif || []).concat(T.P.filter(function (p) { return p.hafif; })); return T;
  }
  /* yeni dusman geldi: dusmus ek dusmanin yerine yenisi (ayni sira numarasi, ayni govde); arkadasin payi da buyur. Dusen arkadas geri gelmez */
  function dalga(d, T) { var n = 0; T.P.forEach(function (p, i) { if (p.taraf !== "dusman" || canli(p)) return; var y = T.P[i] = pilot(T, d, "dusman", p.no, T.ayar); n++; d.hafif = (d.hafif || []).filter(function (h) { return h !== p; }).concat([y]); T.P.forEach(function (q) { if (q.hedef === p) { q.hedef = null; q.bek = 0; } }); }); if (dostlar(d).length) { T.hak = Math.max(T.hak, T.dusen.dost) + Math.floor((n + 1) * (T.P.filter(function (p) { return p.taraf === "dost"; }).length > 1 ? AY.pay2 : AY.pay1) + rast(T)); } }
  function ekDusman(d) { return !!(d.takim && d.takim.P.some(function (p) { return p.taraf === "dusman" && canli(p); })); }
  /* TELSIZ: yalniz gercek olay. Uyari (3) hemen girer; emir cevabi (2) ve durum (1) arasi en az 4 sn, ayni soz 15 sn'de bir */
  function soyle(T, p, yazi, on) { if (T.zaman - (T.sonSes[yazi] === undefined ? -99 : T.sonSes[yazi]) < (on === 2 ? 1 : AY.ayniAra) || on === 1 && T.zaman - T.sesT < AY.sesAra) return false; T.sonSes[yazi] = T.sesT = T.zaman; T.telsiz.push({ t: T.zaman, kim: p ? p.ad : "", yazi: yazi, on: on }); return true; }
  function dusmanlar(d) { var L = d.takim.P.filter(function (p) { return p.taraf === "dusman" && canli(p); }); if (d.can.ra > 0 && !d.ra.kaza) L.unshift(d.ra); return L; }
  function dostlar(d) { return d.takim.P.filter(function (p) { return p.taraf === "dost" && canli(p); }); }
  /* h, u'nun arkasinda mi: ona bakiyor ve kuyruk tarafinda */
  function arkada(u, h) { var D = S.fark(h.poz, u.poz), m = S.boy(D), b = S.birim(D), i = S.ileri(u), k = S.ileri(h.u || h); return m < AY.arka && i[0] * b[0] + i[1] * b[1] + i[2] * b[2] < AY.arkaYan && k[0] * b[0] + k[1] * b[1] + k[2] * b[2] < AY.burun; }
  function emirVer(d, e) { var T = d.takim, p; if (!T || !{ saldir: 1, koru: 1, don: 1 }[e]) return false; p = dostlar(d)[0]; if (!p) return false; if (e === "saldir" && (!d.hd || !dusmanlar(d).some(function (h) { return h === d.hd; }))) { soyle(T, p, "Yapamıyorum, hedef yok", 2); return false; } T.emir = e; T.emirHedef = e === "saldir" ? d.hd : null; if (e === "saldir") T.hak = Math.max(T.hak, T.dusen.dost + 1); T.P.forEach(function (q) { q.bek = 0; }); soyle(T, p, "Anlaşıldı", 2); return true; }

  function hedefBul(d, T, p) {
    var y = d.oy, L, i, h, en = 1e9, sec = null, puan;
    if (p.taraf === "dost") {
      L = dusmanlar(d); if (T.emir === "don" || !L.length) return null;
      var tehdit = L.filter(function (h) { return arkada(y, h); })[0]; if (tehdit && T.emir === "koru") { p.rol = "koru"; return tehdit; }
      if (T.emir === "saldir") { if (L.indexOf(T.emirHedef) >= 0) { p.rol = "saldir"; return T.emirHedef; } T.emir = "koru"; T.emirHedef = null; }
      p.rol = "saldir"; if (d.mesafe < AY.oyM && d.aci < AY.oyAci && !(T.zaman - (T.dsT || 0) > AY.yardim)) L = L.filter(function (h) { return h !== d.hd; }); if (!L.length) return null;   /* oyuncu ugrasiyorsa hedefi ona birakir, yaninda kollar */
      for (i = 0; i < L.length; i++) { h = L[i]; puan = mes(p, h) - (h === p.hedef ? 600 : 0); if (puan < en) { en = puan; sec = h; } } return sec;
    }
    var n = d.can.ra > 0 && !d.ra.kaza ? 1 : 0; T.P.forEach(function (q) { if (q !== p && q.taraf === "dusman" && canli(q) && q.hedef === y && q.izin) n++; });
    L = dostlar(d); p.izin = true; if (!(p.kararT > T.zaman)) { p.kararT = T.zaman + 20 + 10 * rast(T); p.oyuncuya = rast(T) < AY.oyuncuya; }   /* bir hedefe 20-30 sn bagli kalir: her 1,5 sn'de yeniden secince arkadasa hic ates etmiyordu */
    if (p.oyuncuya && L.some(function (q) { return arkada(p.u, q); })) { p.oyuncuya = false; p.kararT = T.zaman + 15; }   /* kuyrugundaki arkadasa doner */
    if (d.can.oy > 0 && !y.kaza && !y.yerde && n < AY.saldiran && (!L.length || p.oyuncuya)) { p.rol = "saldir"; return y; }
    for (i = 0; i < L.length; i++) { puan = mes(p, L[i]); if (puan < en) { en = puan; sec = L[i]; } } if (sec) { p.rol = "saldir"; return sec; }
    p.rol = "bekle"; p.izin = false; return d.can.oy > 0 && !y.kaza && !y.yerde ? y : null;   /* sirasi gelmeyen konum alir, ates etmez */
  }
  /* TOP TAKIBI (yalniz hedef oyuncu degilse; arkadas ve ona saldiran dusman icin ayni kural): hedefin onune nisan alir, nisan noktasinin kayma hizini ve geride kalan aciyi kapatir. hata = pilotun gezen nisan hatasi (DZ.ha) */
  function topTakip(d, T, p, h, dt) {
    var u = p.u, g = p.gor, on = S.onleme(u, h), n = S.ileri(u), m = mes(p, h), a = Math.acos(kis(n[0] * on.yon[0] + n[1] * on.yon[1] + n[2] * on.yon[2], -1, 1)), N = p.nis, i, ha = S.DZ[g.duzey].ha, y;
    if (m > AY.topM || m < 130 || a > (N ? 0.7 : 0.5)) { p.nis = null; return null; } if (!N) N = p.nis = { o: on.yon.slice(), w: [0, 0, 0], e: [0, 0, 0], seri: 0, ara: 0.2 };
    var hx = ha * Math.sin(g.zaman * 0.83 + g.faz), hy = ha * 0.6 * Math.sin(g.zaman * 1.17 + g.faz * 2), f = [on.yon[0] - on.yon[2] * hx, on.yon[1] + hy, on.yon[2] + on.yon[0] * hx];
    for (i = 0; i < 3; i++) { N.w[i] += (kis((on.yon[i] - N.o[i]) / dt, -0.8, 0.8) - N.w[i]) * Math.min(1, dt * 4); N.o[i] = on.yon[i]; N.e[i] = a < 0.3 ? kis(N.e[i] + (f[i] - n[i]) * dt * AY.ek, -0.25, 0.25) : 0; }
    y = S.birim([f[0] + N.e[0] + N.w[0] * AY.onDon, f[1] + N.e[1] + N.w[1] * AY.onDon, f[2] + N.e[2] + N.w[2] * AY.onDon]); g.botSeri = 0; g.botDur = 0.5; N.ara -= dt;
    var iyi = Math.acos(kis(n[0] * f[0] + n[1] * f[1] + n[2] * f[2], -1, 1)) < AY.atisM / m, tut = !p.izin || p.taraf === "dost" && (T.dusen.dost >= T.hak || h === d.hd && d.nisanda); if (N.seri <= 0 && iyi && !tut && N.ara <= 0) { N.seri = AY.seri; N.bek = 0; }
    if (N.seri > 0) { N.seri -= dt; if (tut) N.seri = 0; else if ((N.bek -= dt) <= 0) { N.bek = 0.08; var s = 0.0075, k = S.birim([n[0] + (rast(T) - .5) * s, n[1] + (rast(T) - .5) * s, n[2] + (rast(T) - .5) * s]), M = S.A.mermiHiz; T.mermi.push({ p: [u.poz[0] + n[0] * 6, u.poz[1] + n[1] * 6, u.poz[2] + n[2] * 6], v: [u.v[0] + k[0] * M, u.v[1] + k[1] * M, u.v[2] + k[2] * M], t: 0, kim: p.taraf, p0: p }); } if (N.seri <= 0) N.ara = AY.seriAra; }
    return S.yonelt(u, y, (S.DZ[g.duzey].g - 1) / (F.UCAK.gAzami - 1));
  }
  /* KOVALA: hedefin gittigi yolun biraz arkasina doner (kuyruga gecis), yaklasinca topTakip devralir */
  function kovala(p, h, zemin) {
    var u = p.u, m = mes(p, h), v = S.birim(h.v), r, D, y, yer; if (m > AY.kovalaM) return null; D = S.birim(S.fark(h.poz, u.poz)); r = m < 260 ? 0 : kis(m * 0.3, 60, 420);
    y = m < 200 ? S.birim([u.v[0], S.boy(u.v) * 0.2, u.v[2]]) : S.birim(S.fark([h.poz[0] - v[0] * r, h.poz[1] - v[1] * r, h.poz[2] - v[2] * r], u.poz));
    yer = u.poz[1] + Math.min(0, u.v[1]) * 4 - zemin(u.poz[0] + u.v[0] * 3, u.poz[2] + u.v[2] * 3); if (yer < 600) y = S.birim([y[0], Math.max(y[1], (600 - yer) / 600 * 0.6), y[2]]);
    return S.yonelt(u, y, (S.DZ[p.gor.duzey].g - 1) / (F.UCAK.gAzami - 1));
  }
  function hizAyar(p, h) { var V = S.boy(p.u.v), m = mes(p, h), is = kis(S.boy(h.v) + kis((m - 350) * 0.06, -30, 60), 215, m > 1800 ? 300 : 255); return V > is + 25 ? 0.05 : V > is ? 0.4 : 1; }
  /* ARKADASIN FUZESI: savas.js'in kendi fuzesi (ayni gudum, duman, patlama). 1,5 sn kilit ister; hedefin isildagi yari yariya kurtarir. Oyuncunun nisanindaki ya da fuzesi yoldaki hedefe atmaz */
  function fuzeBak(d, T, p, dt) {
    var h = p.hedef, u = p.u, n, D, m, b, i; p.fuT = (p.fuT || 0) - dt; if (p.taraf !== "dost" || !h || !(p.fuze > 0) || T.dusen.dost >= T.hak || T.F.length || h === d.hd && (d.nisanda || d.kilit > 0.5) || d.fuzeler.some(function (f) { return f.hedef === "ra" && !f.kor && (f.hd || d.ra) === h; })) { p.kilit = 0; return; }
    D = S.fark(h.poz, u.poz); m = S.boy(D); b = S.birim(D); n = S.ileri(u); p.kilit = m > AY.fuzeM[0] && m < AY.fuzeM[1] && n[0] * b[0] + n[1] * b[1] + n[2] * b[2] > AY.fuzeAci ? (p.kilit || 0) + dt : 0; if (p.kilit < AY.fuzeKilit || p.fuT > 0) return;
    p.kilit = 0; p.fuT = AY.fuzeAra; p.fuze--; var f = { no: p.fuze % 4, dost: p, p: [u.poz[0] + n[0] * 5, u.poz[1] - 1.5, u.poz[2] + n[2] * 5], v: [0, 1, 2].map(function (k) { return u.v[k] + n[k] * 20; }), t: 0, hedef: "ra", yon: n, denendi: true, sans: 0, hd: h === d.ra ? null : h }; d.fuzeler.push(f); T.F.push({ f: f, h: h }); T.olay.push({ tur: "fuze", p: p, poz: u.poz.slice() }); soyle(T, p, "Füze yolda", 2);
  }
  function fuzeIzle(d, T) { for (var k = T.F.length - 1; k >= 0; k--) { var x = T.F[k], f = x.f, var_ = d.fuzeler.indexOf(f) >= 0, bitik = x.h === d.ra ? d.can.ra <= 0 : x.h.can <= 0; if (!var_ || f.kor) { if (!var_ && !f.kor && bitik && !x.h.yazildi) { if (x.h === d.ra) T.raYazildi = true; dustu(d, T, x.h, f.dost); } T.F.splice(k, 1); continue; } if (!x.bak && mes({ poz: f.p }, x.h) < 1400) { x.bak = true; if (rast(T) < AY.tuzak) { f.kor = true; T.olay.push({ tur: "aldatma", p: x.h, poz: x.h.poz.slice() }); } } } }
  function kol(d, T, p, dt, zemin) {
    var u = p.u, y = d.oy, g = p.gor, D, m, i, sg, h = p.hedef, L, j, q;
    if (!h && p.taraf === "dost") p.rol = "yaninda";
    /* carpisma: 2,5 sn icinde yakin gecis olacaksa gecis noktasindan disari kirar; yere dogru kacmaz */
    for (j = -2; j < T.P.length; j++) { q = j === -2 ? y : j === -1 ? d.ra : T.P[j]; if (q === p || j === -1 && (d.can.ra <= 0 || d.ra.kaza) || j >= 0 && !canli(q) || p.rol === "yaninda" && q === y && mes(p, y) > 35 && mes(p, y) < 400) continue; D = S.fark(u.poz, q.poz); var W = S.fark(u.v, q.v), w2 = W[0] * W[0] + W[1] * W[1] + W[2] * W[2], tt = kis(-(D[0] * W[0] + D[1] * W[1] + D[2] * W[2]) / (w2 || 1), 0, 2.5), E = [D[0] + W[0] * tt, D[1] + W[1] * tt, D[2] + W[2] * tt], en = S.boy(E); if (en < AY.yakin && S.boy(D) < 1300) { if (en < 1) E = [0, 1, 0], en = 1; var al = u.poz[1] - zemin(u.poz[0] + u.v[0] * 3, u.poz[2] + u.v[2] * 3), V0 = S.boy(u.v), ky = E[1] / en; if (al < 700) ky = Math.max(ky, 0.4); q = S.yonelt(u, S.birim([u.v[0] / V0 + E[0] / en * 0.8, u.v[1] / V0 + ky * 0.8, u.v[2] / V0 + E[2] / en * 0.8]), 1); q.gaz = 0.9; return q; } }
    if (!h) { p.rol = "yaninda"; i = S.ileri(y); sg = F.dondur(y.q, [1, 0, 0]); j = p.no % 2 ? -1 : 1; L = [y.poz[0] + sg[0] * AY.yan * j - i[0] * AY.geri, Math.max(zemin(u.poz[0], u.poz[2]) + 200, y.poz[1] + AY.ust), y.poz[2] + sg[2] * AY.yan * j - i[2] * AY.geri]; D = S.fark(L, u.poz); m = S.boy(D);
      var V = S.boy(y.v), on = kis(m * 0.6, 250, 1200), vy = V > 40 ? S.birim(y.v) : i, yn = S.birim([D[0] + vy[0] * on, D[1] + vy[1] * on, D[2] + vy[2] * on]), ile = D[0] * vy[0] + D[1] * vy[1] + D[2] * vy[2]; q = S.yonelt(u, yn, m > 600 ? 0.6 : 0.4); q.gaz = kis(0.55 + (Math.max(V, 150) + kis(ile * 0.12, -40, 90) - S.boy(u.v)) * 0.04, 0.05, 1); return q; }
    if (h !== y) { g.bey.uyari = false; g.bey.sonSeri = Math.max(g.bey.sonSeri, g.zaman - 3); }   /* bilerek iska gecen uyari serisi yalniz oyuncuya karsidir */
    q = S.rakip(g, dt, zemin); if (h !== y && g.kz && !{ yerKap: 1, yuksel: 1 }[g.kz.ad]) { L = topTakip(d, T, p, h, dt) || kovala(p, h, zemin); if (L) { L.gaz = hizAyar(p, h); L.fren = S.boy(u.v) > S.boy(h.v) + 60 && mes(p, h) < 700; q = L; } } else p.nis = null; return q;
  }
  function vurul(d, T, h, p, poz) {
    var d0; if (h === d.oy) { S.vur(d, "oy", (d.kolay ? S.A.kolay : S.A.gercek).topHasar * d.zor, h.poz, poz); return; }
    if (h === d.ra) { d0 = d.can.ra; S.vur(d, "ra", AY.hasar, h.poz, poz); if (d0 > 0 && d.can.ra <= 0) dustu(d, T, h, p); return; }
    if (h.can <= 0) return; h.can -= AY.hasar; T.olay.push({ tur: "vuruldu", p: h, poz: poz }); if (h.can <= 0) dustu(d, T, h, p); else if (h.taraf === "dost" && h.can <= 50 && !h.soyledi) { h.soyledi = true; soyle(T, h, "Vuruldum, uçmaya devam", 3); }
  }
  function dustu(d, T, h, p) { if (h !== d.ra) { h.yazildi = true; h.can = Math.min(0, h.can); h.u.itki = 0; h.u.yakit = 0; h.u.kontrolYok = 1; T.olay.push({ tur: "dustu", p: h, kim: p ? p.taraf : "oy", poz: h.poz.slice() }); } if (h.taraf === "dost") { soyle(T, h, "Düşüyorum, atlıyorum", 3); return; } if (p && p.taraf === "dost") { p.dusurdu++; T.dusen.dost++; if (h === d.ra) T.raYazildi = true; /* bir ucak iki kisiye yazilmaz */ soyle(T, p, "Vurdum, düşüyor", 2); } else if (!p) T.dusen.oy++; }

  /* SAVAS.adim'dan SONRA cagrilir */
  function adim(d, dt, zemin, su) {
    var T = d.takim, i, k, p, u, g, h; if (!T) return; T.zaman += dt; if (T.raYazildi && d.can.ra > 0) { T.raYazildi = false; dalga(d, T); } { var ds = T.dusen.oy + T.dusen.dost; if (ds !== T.dsO || !dusmanlar(d).length) { T.dsO = ds; T.dsT = T.zaman; } else if (T.zaman - (T.dsT || 0) > AY.sabir) { T.dsT = T.zaman; T.hak = Math.max(T.hak, T.dusen.dost) + 1; } } fuzeIzle(d, T); if (d.can.ra <= 0 && !T.raYazildi) { T.raYazildi = true; if (!T.P.some(function (q) { return q.dusurdu && q.hedef === d.ra; }) && !d.ra.kaza) T.dusen.oy++; }
    for (i = 0; i < T.P.length; i++) {
      p = T.P[i]; u = p.u; g = p.gor; if (u.kaza) continue;
      if (p.can <= 0) { if (!p.yazildi) dustu(d, T, p, null); F.adim(u, { pitch: 0.05, roll: 0.45, gaz: 0, su: su, vurul: true }, dt, zemin); if (u.kaza) T.olay.push({ tur: "yereDustu", p: p, poz: u.poz.slice(), su: u.kaza === "denize" }); continue; }
      if ((p.bek -= dt) <= 0) { p.bek = AY.hedefSn; h = hedefBul(d, T, p); if (h !== p.hedef) { p.hedef = h; if (h) { g.oy = h.u || h; g.bey.hat = []; g.sonSal = g.zaman; g.botSeri = 0; if (p.taraf === "dost") soyle(T, p, p.rol === "koru" ? "Arkandakini alıyorum" : "Ben giriyorum", 1); } } }
      g.zaman += dt; g.can.ra = p.can; g.can.oy = p.hedef ? 100 : 0; if (p.hedef) { g.mesafe = mes(p, p.hedef); if (g.mesafe < 6500) g.sav += dt; }
      var tut = !p.izin || p.taraf === "dost" && (T.dusen.dost >= T.hak || p.hedef === d.hd && d.nisanda); if (tut) { g.botSeri = 0; g.botDur = 0.5; } var c = kol(d, T, p, dt, zemin); { var yk = u.poz[1] - zemin(u.poz[0] + u.v[0] * 3, u.poz[2] + u.v[2] * 3); if (yk + u.v[1] * 4 < 180) { c = S.yonelt(u, S.birim([u.v[0], S.boy(u.v) * 0.6, u.v[2]]), 1); c.gaz = 1; } }   /* yer her seyden once */ c.su = su; F.adim(u, c, dt, zemin); fuzeBak(d, T, p, dt);
      if (g.mermiler.length) { for (k = 0; k < g.mermiler.length; k++) { g.mermiler[k].p0 = p; T.mermi.push(g.mermiler[k]); } g.mermiler.length = 0; } g.olay.length = 0;
      if (u.kaza) { p.can = 0; dustu(d, T, p, null); if (p.taraf === "dusman") T.dusen.oy--; T.olay.push({ tur: "yereDustu", p: p, kendi: true, poz: u.poz.slice(), su: u.kaza === "denize" }); }
    }
    /* uyari: oyuncunun kuyrugunda dusman var; yon, dusmanin geldigi yandan disari */
    if ((T.uyT = (T.uyT || 0) - dt) <= 0) { T.uyT = 0.5; p = dostlar(d)[0]; if (p && d.can.oy > 0 && !d.oy.yerde && T.zaman - (T.uyarT || -99) > 6) { h = dusmanlar(d).filter(function (q) { return arkada(d.oy, q); })[0]; if (h) { T.uyarT = T.zaman; if (p.rol !== "koru") p.bek = 0; var sg = F.dondur(d.oy.q, [1, 0, 0]), D = S.fark(h.poz, d.oy.poz); soyle(T, p, D[0] * sg[0] + D[1] * sg[1] + D[2] * sg[2] < 0 ? "Arkanda biri var, sola kır!" : "Arkanda biri var, sağa kır!", 3); } } }
    for (k = T.mermi.length - 1; k >= 0; k--) {
      var b = T.mermi[k], e = b.p.slice(), H = b.p0.taraf === "dost" ? dusmanlar(d) : dostlar(d).concat(d.can.oy > 0 && !d.oy.kaza ? [d.oy] : []), v = false; b.t += dt; b.v[1] -= 9.8 * dt; for (i = 0; i < 3; i++) b.p[i] += b.v[i] * dt;
      for (i = 0; i < H.length && !v; i++) { h = H[i]; var ge = S.fark(e, h.poz), gv = [(b.v[0] - h.v[0]) * dt, (b.v[1] - h.v[1]) * dt, (b.v[2] - h.v[2]) * dt], n = gv[0] * gv[0] + gv[1] * gv[1] + gv[2] * gv[2] || 1, t = kis(-(ge[0] * gv[0] + ge[1] * gv[1] + ge[2] * gv[2]) / n, 0, 1), en = S.boy([ge[0] + gv[0] * t, ge[1] + gv[1] * t, ge[2] + gv[2] * t]); if (en < AY.cap) { v = true; vurul(d, T, h, b.p0, [h.poz[0] + ge[0] + gv[0] * t, h.poz[1] + ge[1] + gv[1] * t, h.poz[2] + ge[2] + gv[2] * t]); } }
      if (v || b.t > S.A.mermiOmur || b.p[1] < zemin(b.p[0], b.p[2])) T.mermi.splice(k, 1);
    }
    if (T.telsiz.length > 40) T.telsiz.splice(0, 20); return T;
  }
  kok.TAKIM = { AY: AY, kur: kur, adim: adim, emirVer: emirVer, ekDusman: ekDusman, dalga: dalga, dusmanlar: dusmanlar, dostlar: dostlar, arkada: arkada };
})(typeof window !== "undefined" ? window : this);
