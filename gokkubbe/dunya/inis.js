/* INIS REHBERI (DOM'suz, sinanabilir). Isaret hicbir zaman pistin kendisine degil, ucagin izleyecegi yolun birkac saniye ilerisine konur; o yol kalkis-inis duzenidir:
   uzak (pistin yanindan, 3,5 km acigindan geriye uc) -> katil (pistin uzantisina 37 derecelik aciyla katil) -> son (3 derecelik suzulus, piste 1,3 km kala tabanca gibi duz).
   GERCEK: 3 derece suzulus, ruzgara karsi inis, teker siniri 300 knot; gercek pilot hizi degil hucum acisini (11 derece) tutar, hiz agirliga gore degisir. OYUN KARARI: desen yuksekligi 500 m, acigi 3,5 km, 10,5 km'ye kadar yavaslama egrisi, kolay kipte 80 m/sn (hucum 7 derece: daha affedici), arkadan esen ruzgarin bedeli.
   Kullanim: I = INIS.yeni(); her karede INIS.adim(I, u, dt, c); c: {PIST, pistte(x,z), yer(x,z), ic(x,z): haritanin icinde mi, v: inis hizi (yoksa 80), ruz: ruzgar vektoru} -> I.yol [x,y,z], I.evre, I.a (piste kalan), I.yan, I.Vh (olmasi gereken hiz), I.sapma (suzulusten fark) */
(function (kok) {
  "use strict";
  var kis = function (x, a, b) { return x < a ? a : x > b ? b : x; };
  var A = { egim: 0.0524, nokta: 330, kapi: 3200, yan: 3500, desen: 500, desenV: 165, tekerV: 146, inisV: 80, dik: 0.105, dal: 0.14, sapSn: 6 };
  function yeni() { return { yon: 0, evre: "katil", taraf: 1, pas: 0, ned: "", a: 0, yan: 0, Vh: 220, yol: null, son: false, sapma: 0, t: 0 }; }
  var suzulus = function (a) { return Math.max(0, a + A.nokta) * A.egim; };
  /* gercek kip: bu agirlikta 3 derece suzuluste 11 derecelik hucum acisinin hizi. Ucus modelinden olculdu (olcum/inis_hesap.cjs): 11,2 tonda 71 m/sn; hiz agirligin karekokuyle degisir */
  var hucumHiz = function (kutle) { return 71 * Math.sqrt(kutle / 11200); };
  /* bu uctan inilebilir mi: yanal ve dikey yer yeterli mi (s: isaretli mesafe, vs: hizin pist boyunca payi) */
  function uygun(yon, p, vs, V, yk, P) {
    var a = p.s * yon - P.esik, l = Math.abs(p.y), R = V * V / 14, uz = Math.max(0, vs * yon + 0.3) * 1.6 * R, aj = a - 1.3 * l - uz, L = Math.max(1, a - A.kapi + 0.6 * l + uz);
    return { a: a, ok: aj > A.kapi && (yk - suzulus(A.kapi)) / L < 0.085, bedel: aj > A.kapi ? a + 0.6 * l + uz : 21000 - a + l * 0.5 + Math.max(0, -vs * yon) * 2000 };
  }
  function adim(I, u, dt, c) {
    var P = c.PIST, p = c.pistte(u.poz[0], u.poz[2]), V = Math.hypot(u.v[0], u.v[2]) || 1, yk = u.poz[1] - P.h, vs = (u.v[0] * P.d[0] + u.v[2] * P.d[1]) / V, vy = (u.v[2] * P.d[0] - u.v[0] * P.d[1]) / V; I.t += dt;
    var ic = function (yon, a, y) { var s = (a + P.esik) * yon, x = P.m[0] + P.d[0] * s - P.d[1] * y, z = P.m[1] + P.d[1] * s + P.d[0] * y; return c.ic ? c.ic(x, z) : Math.max(Math.abs(x), Math.abs(z)) < 28500; };
    var S1 = uygun(1, p, vs, V, yk, P), S2 = uygun(-1, p, vs, V, yk, P), rd = c.ruz ? c.ruz[0] * P.d[0] + c.ruz[2] * P.d[1] : 0, iv = c.v || A.inisV;   /* rd: ruzgarin pist boyunca payi; inis yonu -yon * d. Arkadan esen ruzgar 3 m/sn'yi asarsa obur uc secilir (her m/sn 6 km yol sayilir: oyun karari) */
    if (!I.yon) { var b1 = S1.bedel + (ic(1, 9500, 0) ? 0 : 1e6) + Math.max(0, -rd - 3) * 6000, b2 = S2.bedel + (ic(-1, 9500, 0) ? 0 : 1e6) + Math.max(0, rd - 3) * 6000; I.yon = b1 <= b2 ? 1 : -1; if (!(I.yon > 0 ? S1 : S2).ok) uzaga(I, p, vy, ic); }
    var S = I.yon > 0 ? S1 : S2, a = S.a, l = Math.abs(p.y), va = vs * I.yon, sg = suzulus(a), hz = I.evre === "son";
    I.a = a; I.yan = p.y; I.sapma = yk - sg;
    if (u.yerde) { I.son = true; I.Vh = 0; }
    else if (I.evre === "uzak") { I.uz = (I.uz || 0) + dt; if (S.ok && a > A.kapi + 1500 && (I.uz > 8 || I.t < 1) && (yk - suzulus(A.kapi)) / Math.max(1, a - A.kapi + 0.6 * l) < 0.07) I.evre = "katil"; else if (!ic(I.yon, a + 2500, p.y) && a > 6000) { I.evre = "katil"; I.kenar = true; } }   /* harita bitiyor: yuksek de olsa pistin uzantisina doner, inerken alcalir; piste yaklasinca bir tur daha atar */
    else if (I.evre === "katil") { if (l < 70 + a * 0.035 && va < -0.93 && a < 12000) I.evre = "son"; else { var dar = a < A.kapi + 250 || (a - 0.9 * l < 1500 && !(I.kenar && a > 5000)), cokY = !(I.kenar && a > 5000) && yk - suzulus(A.kapi) > 130 + 0.095 * Math.max(0, a - A.kapi + 0.6 * l); if (dar || cokY) { I.ned = dar ? "yakin" : "yuksek"; uzaga(I, p, vy, ic); } } }
    else if (a < 2600 && a > -900 && yk > 8 && u.ias > I.Vh + 48) { I.pas++; I.ned = "hizli"; uzaga(I, p, vy, ic); }   /* bu hizla pistte duramaz */
    else if ((a < 1500 && a > -200 && l > 45 + Math.max(0, a) * 0.05 && yk > 12) || I.sapma > 90 + Math.max(0, a) * 0.045 || (a < -1300 && yk > 10) || (a < -250 && yk > 40) || l > 400 + a * 0.12) { I.pas++; I.ned = I.sapma > 90 + Math.max(0, a) * 0.045 || (a < -250 && yk > 40) ? "yuksek" : "yan"; uzaga(I, p, vy, ic); }
    I.son = I.evre === "son";
    /* izlenecek nokta: pist cercevesinde (na, ny), yukseklik nh */
    var na, ny, nh, Ld = kis(V * 8, 900, 2000);
    if (I.evre === "uzak") { var dy = kis(I.taraf * A.yan - p.y, -Ld * 0.7, Ld * 0.7); ny = p.y + dy; na = a + Math.sqrt(Ld * Ld - dy * dy); nh = A.desen; }
    else if (I.evre === "katil") { na = Math.max(A.kapi - 700, a - Math.max(Ld, 1.3 * l)); ny = 0; nh = suzulus(na); if (yk < nh) nh = Math.max(Math.min(yk, nh), a > 5000 ? Math.min(300, nh) : nh); }
    else { na = a - kis(V * 5.5, 380, 1200); ny = 0; nh = na > -A.nokta ? suzulus(na) : 0.6; }
    var g = (na + P.esik) * I.yon, x = P.m[0] + P.d[0] * g - P.d[1] * ny, z = P.m[1] + P.d[1] * g + P.d[0] * ny, X = x - u.poz[0], Z = z - u.poz[2], dm = Math.hypot(X, Z) || 1, cs = (X * u.v[0] + Z * u.v[2]) / (dm * V), don = kis((0.92 - cs) / 0.2, 0, 1);
    var ga = kis((nh - yk) / dm, -A.dal, 0.14);
    /* son yol: 3 derece + sapmayi 6 saniyede kapat; 20 m'den asagida palye: inis hizi yukseklikle azalir, piste gelmeden alcaldiysan duz git */
    if (I.evre === "son") { ga = kis(-A.egim - I.sapma / (V * A.sapSn), -A.dik, 0.05); if (yk < 22) ga = Math.max(ga, a > 60 ? 0 : -(0.7 + Math.max(0, yk - 1.5) * 0.17) / V); }
    else { ga *= 1 - don; /* onundeki 2,5 km'de en yuksek yerden 110 m yukarida */ for (var i = 1; i <= 6; i++) { var d = i * 420, k = (1 - don) * d / dm, bx = u.poz[0] + (don > 0.5 ? u.v[0] / V * d : X * d / dm), bz = u.poz[2] + (don > 0.5 ? u.v[2] / V * d : Z * d / dm); if (I.evre === "katil" && a - d < 3500 && l < 600) break; var gg = (c.yer(bx, bz) + 110 - u.poz[1]) / d; if (gg > ga) ga = Math.min(gg, 0.3); } }
    I.yol = [x, u.poz[1] + ga * dm, z];
    /* hiz: yol uzunluguna gore yavaslama egrisi (8 km'den sonra tekerli suzuluste 0,45, oncesinde duz ucusta 1,6 m/sn2; olculen: 0,55 ve 2,3) */
    var yl = I.evre === "uzak" ? 1e5 : I.evre === "katil" ? Math.hypot(a - Math.max(0, na), l) + Math.max(0, na) : Math.max(0, a), v1 = Math.sqrt(iv * iv + 0.9 * kis(yl - 1800, 0, 6200) + 3.2 * Math.max(0, yl - 8000));
    I.Vh = I.evre === "uzak" ? (a > 6500 ? A.desenV : 185) : Math.min(235, v1);
    return I;
  }
  /* pistin yanindan geriye: oldugu yana, tam pistin ustundeyse burnunun baktigi yana */
  function uzaga(I, p, vy, ic) { I.evre = "uzak"; I.uz = 0; I.kenar = false; I.son = false; I.taraf = Math.abs(p.y) > 500 ? (p.y > 0 ? 1 : -1) : vy >= 0 ? 1 : -1; if (!ic(I.yon, 8000, I.taraf * A.yan)) I.taraf = -I.taraf; }
  kok.INIS = { A: A, yeni: yeni, adim: adim, suzulus: suzulus, hucumHiz: hucumHiz };
})(typeof window !== "undefined" ? window : this);
