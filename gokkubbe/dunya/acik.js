/* SERBEST UCUS (DOM'suz, sinanabilir): dusman yok, sure yok, istedigin yere in, onar, yeniden kalk. On iki kesif noktasi ucarken kendiliginden sayilir.
   Yerler OpenStreetMap kayitlarindan; uzaklik ve yukseklik sinirlari oyun karari. Kullanim: g = ACIK.yeni(kopruler, kolay, yapilanlar); ACIK.adim(g, u, dt, cev) -> g.yaz, g.alt, g.oran, g.hedef, g.hedefYazi, g.olay */
(function (kok) {
  "use strict";
  var A = { bas: { poz: [3600, 900, -8600], hiz: 230, yon: 200, gaz: 0.7 }, yakin: 380, alcak: 380 };
  var YER = [["galata", "Galata Kulesi", -5706, 5340], ["hisar", "Rumeli Hisarı", 1023, -1401], ["dolma", "Dolmabahçe Sarayı", -3525, 3792], ["camlica", "Büyük Çamlıca Camii", 2351, 4176], ["haydar", "Haydarpaşa Garı", -1815, 8499]];
  var TOPLAM = 12, km = function (m) { return m >= 1000 ? (m / 1000).toFixed(1).replace(".", ",") + " km" : Math.round(m / 10) * 10 + " m"; };
  function yeni(kopruler, kolay, var_) {
    return { tur: "acik", kolay: !!kolay, t: 0, ok: Object.assign({}, var_ || {}), K: (kopruler || []).map(function (k, i) { return { k: k, id: "kopru" + i, ad: { "15": "Birinci köprü", "Fa": "İkinci köprü", "Ya": "Üçüncü köprü" }[k.ad.slice(0, 2)] || k.ad, m: k.yer(0, 0, 0), q: null }; }), suT: 0, durT: 0, indi: "", not: "", notT: 0, yaz: "", alt: "", oran: 0, hedef: null, hedefYazi: "", olay: [], onar: false, sec: null };
  }
  function say(g) { return Object.keys(g.ok).length; }
  function bitir(g, id, ad) { if (g.ok[id]) return; g.ok[id] = 1; g.not = ad + " tamam: " + say(g) + "/" + TOPLAM; g.notT = 3; g.olay.push({ tur: "kesif", id: id }); }
  /* cev: yer(x,z), su(x,z), pist(x,z) */
  function adim(g, u, dt, cev) {
    g.t += dt; g.notT -= dt; var x = u.poz[0], z = u.poz[2], h = u.poz[1] - cev.yer(x, z), V = Math.hypot(u.v[0], u.v[1], u.v[2]), su = cev.su(x, z), i, d;
    for (i = 0; i < g.K.length; i++) { var S = g.K[i]; d = S.k.don(x, z); if (S.q !== null && S.q * d[1] < 0 && Math.abs(d[0]) < S.k.L / 2 && Math.abs(d[1]) < 200 && u.poz[1] < S.k.yol(d[0])) bitir(g, S.id, S.ad); S.q = d[1]; }
    for (i = 0; i < YER.length; i++) if (!u.yerde && h < A.alcak && Math.hypot(x - YER[i][2], z - YER[i][3]) < A.yakin) bitir(g, YER[i][0], YER[i][1]);
    if (!u.yerde && su && h < 40 && V > 130) { g.suT += dt; if (g.suT > 20) bitir(g, "alcak", "Alçak uçuş"); } else g.suT = Math.max(0, g.suT - dt * 3);
    if (u.yerde && V < 2) { g.durT += dt; if (g.durT > 1.2) { var p = cev.pist(x, z); if (!u.kirik) bitir(g, p ? "pist" : "arazi", p ? "Piste iniş" : "Araziye iniş"); g.indi = p ? "pist" : "arazi"; } } else g.durT = 0;
    if (!u.yerde && g.indi && h > 80) { if (g.indi === "arazi") bitir(g, "kalk", "Araziden kalkış"); g.indi = ""; }
    g.onar = g.durT > 1.2 && !!(u.kirik || u.hp || u.yakit < 2500);
    /* isaret: en yakin yapilmamis yer; secilen yer 25 sn'den once degismez */
    var L = YER.map(function (y) { return { id: y[0], ad: y[1], p: [y[2], cev.yer(y[2], y[3]) + 150, y[3]] }; }).concat(g.K.map(function (S) { return { id: S.id, ad: S.ad, p: [S.m[0], S.k.yol(0) * 0.55, S.m[2]] }; })).filter(function (y) { return !g.ok[y.id]; }), uz = function (y) { return Math.hypot(y.p[0] - x, y.p[2] - z); };
    var sc = L.filter(function (y) { return y.id === g.sec; })[0]; if (!sc || g.t - g.secT > 25) { sc = L.sort(function (a, b) { return uz(a) - uz(b); })[0]; g.sec = sc ? sc.id : null; g.secT = g.t; }
    g.hedef = sc && !u.yerde ? sc.p : null; g.hedefYazi = sc ? sc.ad + " · " + km(uz(sc)) : ""; g.oran = say(g) / TOPLAM;
    var n = say(g); g.alt = "Keşif " + n + "/" + TOPLAM + (g.suT > 1.5 && !g.ok.alcak ? " · alçakta " + Math.floor(g.suT) + " / 20 sn" : n >= TOPLAM ? " · hepsi tamam" : "");
    g.yaz = g.notT > 0 ? g.not : u.yerde && V < 2 ? "" : g.t < 6 ? "Serbest uçuş: istediğin yere git, istediğin yere in" : !sc && !g.ok.arazi ? "Düz bir yer bul, tekerlekleri aç, in" : !sc && !g.ok.alcak ? "Denizin 40 metre üstünde 20 saniye uç" : "";
    return g;
  }
  kok.ACIK = { yeni: yeni, adim: adim, A: A, YER: YER, TOPLAM: TOPLAM, say: say };
})(typeof window !== "undefined" ? window : this);
