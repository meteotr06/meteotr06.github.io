/* BOGAZ GECISI (DOM'suz, sinanabilir): Karadeniz agzindan Sarayburnu'na alcaktan, uc koprunun altindan.
   YOL gercek kiyi cizgisinden: uydu su maskesinde kiyilara en uzak hat (olcum/bogaz_yol.py), 300 m arayla; en keskin donus yaricapi 1437 m, 230 m/sn'de 3,8 g.
   Oyun karari: tavan, radar suresi, fuze arasi, ceza. Kullanim: g = BOGAZ.yeni(kopruler, kolay); her karede BOGAZ.adim(g, u, dt) -> g.yaz, g.alt, g.oran, g.hedef, g.hedefYazi, g.olay, g.bitti */
(function (kok) {
  "use strict";
  var kis = function (x, a, b) { return x < a ? a : x > b ? b : x; };
  var YOL = [[8146, -19351], [8048, -19067], [7936, -18789], [7814, -18515], [7686, -18244], [7555, -17974], [7419, -17706], [7270, -17446], [7101, -17199], [6914, -16964], [6720, -16735], [6537, -16498], [6379, -16242], [6248, -15973], [6120, -15702], [5976, -15438], [5816, -15185], [5643, -14940], [5463, -14700], [5274, -14466], [5076, -14241], [4870, -14024], [4659, -13810], [4447, -13597], [4235, -13385], [4023, -13173], [3811, -12961], [3599, -12748], [3390, -12533], [3192, -12308], [3021, -12062], [2888, -11793], [2768, -11519], [2616, -11260], [2425, -11029], [2217, -10813], [2011, -10595], [1830, -10356], [1704, -10085], [1644, -9792], [1625, -9492], [1621, -9192], [1620, -8892], [1621, -8592], [1627, -8292], [1651, -7994], [1719, -7702], [1851, -7433], [2029, -7192], [2226, -6965], [2420, -6737], [2586, -6488], [2695, -6209], [2740, -5913], [2741, -5613], [2696, -5317], [2588, -5038], [2420, -4790], [2223, -4564], [2021, -4342], [1832, -4109], [1667, -3859], [1533, -3591], [1439, -3306], [1391, -3010], [1388, -2710], [1414, -2412], [1448, -2113], [1470, -1814], [1470, -1514], [1425, -1218], [1308, -943], [1125, -706], [924, -483], [760, -233], [665, 51], [610, 346], [543, 638], [443, 921], [330, 1199], [226, 1480], [131, 1765], [31, 2048], [-96, 2319], [-265, 2566], [-465, 2790], [-684, 2995], [-917, 3184], [-1162, 3356], [-1413, 3521], [-1663, 3687], [-1911, 3855], [-2160, 4023], [-2403, 4199], [-2633, 4392], [-2852, 4597], [-3063, 4810], [-3262, 5034], [-3430, 5282], [-3538, 5561], [-3584, 5857], [-3597, 6157], [-3600, 6457]];
  var A = { tavan: { kolay: 150, gercek: 100 }, radarSn: 4, fuzeAra: 14, ceza: 10, bas: { poz: [YOL[1][0], 130, YOL[1][1]], hiz: 225, yon: 214, gaz: 0.7 }, disari: 1600 };
  /* 60 m arayla sik hat */
  var P = []; for (var i = 0; i < YOL.length - 1; i++) for (var a = 0; a < 5; a++) { var p0 = YOL[Math.max(0, i - 1)], p1 = YOL[i], p2 = YOL[i + 1], p3 = YOL[Math.min(YOL.length - 1, i + 2)], t = a / 5, c = function (k) { return 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t); }; P.push([c(0), c(1)]); }
  P.push(YOL[YOL.length - 1]);
  var yakin = function (x, z, a, b) { var en = 1e18, k = a; for (var i = Math.max(0, a); i <= Math.min(P.length - 1, b); i++) { var d = (P[i][0] - x) * (P[i][0] - x) + (P[i][1] - z) * (P[i][1] - z); if (d < en) { en = d; k = i; } } return [k, Math.sqrt(en)]; };
  /* ucaktan kopruye duz cizgi hep suyun ustunde mi: aradaki hat noktalari cizgiden en cok 220 m sapar (Bogaz'in en dar yeri 700 m) */
  function duzMu(x, z, T, i0) { var dx = T.m[0] - x, dz = T.m[2] - z, L = Math.hypot(dx, dz) || 1; for (var i = i0 + 2; i < T.i; i += 2) if (Math.abs((P[i][0] - x) * dz - (P[i][1] - z) * dx) / L > 220) return false; return true; }
  /* kopruler: kopru.js KOPRULER (don, yol, yer kurulmus). Gecilecek sira hattaki sira */
  function yeni(kopruler, kolay) {
    var K = kopruler.map(function (k) { var m = k.yer(0, 0, 0), y = yakin(m[0], m[2], 0, P.length); return { ad: { "15": "Birinci köprü", "Fa": "İkinci köprü", "Ya": "Üçüncü köprü" }[k.ad.slice(0, 2)] || k.ad, k: k, i: y[0], m: m, q: null, sonuc: null }; }).sort(function (a, b) { return a.i - b.i; });
    return { t: 0, i: yakin(A.bas.poz[0], A.bas.poz[2], 0, 60)[0], K: K, no: 0, alttan: 0, ceza: 0, radar: 0, fuzeT: 0, fuze: 0, kolay: !!kolay, not: "", notT: 0, yaz: "", alt: "", oran: 0, hedef: null, hedefYazi: "", olay: [], bitti: false, sure: 0 };
  }
  var sure = function (s) { s = Math.max(0, s); var d = Math.floor(s / 60), k = Math.floor(s % 60); return d + ":" + (k < 10 ? "0" : "") + k; }, km = function (m) { return m >= 1000 ? (m / 1000).toFixed(1).replace(".", ",") + " km" : Math.round(m / 10) * 10 + " m"; };
  function adim(g, u, dt) {
    if (g.bitti) return g; g.t += dt; g.notT -= dt; var y = yakin(u.poz[0], u.poz[2], g.i - 15, g.i + 40), tavan = g.kolay ? A.tavan.kolay : A.tavan.gercek; g.i = y[0]; g.yan = y[1];
    /* kopru: tabliyenin hizasini gectigi an altta mi */
    var S = g.K[g.no]; if (S) { var d = S.k.don(u.poz[0], u.poz[2]), yer = Math.abs(d[0]) < S.k.L / 2 + 700; if (S.q !== null && yer && S.q * d[1] < 0) { S.sonuc = Math.abs(d[0]) < S.k.L / 2 && u.poz[1] < S.k.yol(d[0]) ? "alt" : "ust"; if (S.sonuc === "alt") { g.alttan++; g.not = "Altından geçtin!"; } else { g.ceza += A.ceza; g.not = "Üstünden geçtin: " + A.ceza + " saniye ceza"; } g.notT = 2.5; g.no++; g.olay.push({ tur: "kopru", sonuc: S.sonuc }); }
      else if (g.i > S.i + 25) { S.sonuc = "yan"; g.ceza += A.ceza; g.not = "Köprüyü kaçırdın: " + A.ceza + " saniye ceza"; g.notT = 2.5; g.no++; g.olay.push({ tur: "kopru", sonuc: "yan" }); } S.q = d[1]; }
    /* radar: tavanin ustunde kalirsan gorur, 4 sn sonra fuze gelir */
    g.fuzeT -= dt; g.yuksek = u.poz[1] > tavan; if (g.t > 4 && g.yuksek && g.fuzeT <= 0) { g.radar += dt; if (g.radar >= A.radarSn) { g.radar = 0; g.fuzeT = A.fuzeAra; g.fuze++; g.olay.push({ tur: "fuze" }); } } else g.radar = Math.max(0, g.radar - dt * 2);
    /* isaret: hattin 1,2-2,2 km ilerisi; kopru daha yakinsa koprunun acikligi */
    var ileri = Math.min(P.length - 1, g.i + Math.round(kis(Math.hypot(u.v[0], u.v[2]) * 8, 1100, 2200) / 60)), T = g.K[g.no], uz; if (T) uz = Math.hypot(T.m[0] - u.poz[0], T.m[2] - u.poz[2]);
    /* isaret ya koprunun acikliginda durur ve "Köprü" yazar ya da su yolunu gosterir ve "Bu yöne" yazar: ikisi karismaz. Bir kez kopruye oturunca yola geri donmez */
    if (T && !T.gor && (ileri >= T.i || (uz < 5200 && duzMu(u.poz[0], u.poz[2], T, g.i)))) T.gor = true; g.kopruda = !!(T && T.gor);
    g.hedef = g.kopruda ? [T.m[0], 34, T.m[2]] : [P[ileri][0], 45, P[ileri][1]]; g.hedefYazi = g.kopruda ? "Köprü " + km(uz) : T ? "Bu yöne" : "Bitiş " + km((P.length - 1 - g.i) * 60);
    g.dar = !!T && uz < 2400 && u.poz[1] < 135;   /* kolay kipte koprunun altina suzulme yardimi */
    g.oran = g.i / (P.length - 1); g.alt = sure(g.t + g.ceza) + " · köprü " + g.alttan + "/" + g.K.length + " · " + km((P.length - 1 - g.i) * 60) + " kaldı";
    g.yaz = g.radar > 0.3 && g.yuksek ? "Alçal: radar seni görüyor · " + Math.ceil(A.radarSn - g.radar) : g.notT > 0 ? g.not : g.yan > A.disari ? "Boğaz'dan çıktın: işarete dön" : g.kopruda && uz < 3200 ? T.ad + ": altından geç" : g.t < 6 ? tavan + " metrenin altında kal" : "";
    if (g.i >= P.length - 3) { g.bitti = true; g.sure = g.t + g.ceza; }
    return g;
  }
  /* fuzenin cikacagi yer: hattin gerisinde, su ustunde */
  function fuzeYeri(g) { var p = P[Math.max(0, g.i - 62)]; return [p[0], 25, p[1]]; }
  kok.BOGAZ = { A: A, P: P, yeni: yeni, adim: adim, sure: sure, fuzeYeri: fuzeYeri };
})(typeof window !== "undefined" ? window : this);
