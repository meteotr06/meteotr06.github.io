/* KULE YARISI (DOM'suz, sinanabilir): Halic agzi, Galata Kulesi, Kiz Kulesi, iki Bogaz koprusunun alti. Silah yok; 12 kapi, ara sureler, kapi kacirinca ceza.
   Saat birinci kapida baslar: onceki birkac saniye yalniz bakmak ve hizlanmak icindir.
   HAYALET: en iyi ucusun saniyede 2 kaydi; ayni yolda yari saydam ucar, carpismaz. Ayni kayit arkadas baglantisinin icinde gider: #m=surum.gorev.kip.sure.takmaAd.hayalet
   Kopru ayaklari ve kuleler oyunun kendi verisinden (kopru.js, simge.js); kapi olculeri, ceza ve madalya sureleri OYUN KARARI. Sinama: bir-sifir/olcum/1/yaris1.mjs, hayalet1.mjs
   Kullanim: g = YARIS.yeni(o); her karede YARIS.adim(g, u, dt) -> g.yaz, g.alt, g.oran, g.hedef, g.hedefYazi, g.olay, g.bitti, g.sure */
(function (kok) {
  "use strict";
  var D = 180 / Math.PI, kis = function (x, a, b) { return x < a ? a : x > b ? b : x; };
  /* m: kapinin ortasi (x, yukseklik, z), yon: gecis yonu (pusula), en ve boy: yarim genislik ve yarim yukseklik (m), alt: koprunun altindan */
  var KAPI = [
    { ad: "Haliç ağzı", m: [-4700, 150, 6250], yon: 312, en: 150, boy: 110 },
    { ad: "Galata Kulesi", m: [-5800, 190, 5444], yon: 312, en: 120, boy: 90 },
    { ad: "Beyoğlu", m: [-6097, 230, 4159], yon: 22, en: 200, boy: 130 },
    { ad: "Harbiye", m: [-5031, 260, 3440], yon: 90, en: 200, boy: 130 },
    { ad: "Gümüşsuyu", m: [-4035, 210, 4015], yon: 150, en: 200, boy: 130 },
    { ad: "Kız Kulesi", m: [-3140, 125, 5650], yon: 122, en: 120, boy: 85 },
    { ad: "Üsküdar", m: [-2080, 130, 5377], yon: 32, en: 190, boy: 90 },
    { ad: "Birinci köprü", m: [-705, 40, 2995], yon: 51, en: 190, boy: 22, alt: true },
    { ad: "Kuruçeşme", m: [226, 90, 1480], yon: 27, en: 160, boy: 70 },
    { ad: "Bebek", m: [1080, 85, -760], yon: 20, en: 160, boy: 65 },
    { ad: "İkinci köprü", m: [1464, 40, -2129], yon: 10, en: 190, boy: 22, alt: true },
    { ad: "Kanlıca", m: [1540, 110, -3420], yon: 5, en: 200, boy: 100 }];
  var A = { bas: { hiz: 220, yon: 312, gaz: 0.8, geri: 2100 }, ceza: 5, arka: 4, kayitSn: 0.5, enUzun: 240, uzak: 6000, ustten: 175, madalya: { altin: 72, gumus: 80, bronz: 100 }, birim: 0.25, uzunluk: 4200 };
  KAPI.forEach(function (k) { var a = k.yon / D; k.d = [Math.sin(a), 0, -Math.cos(a)]; k.s = [Math.cos(a), 0, Math.sin(a)]; });
  A.bas.poz = [KAPI[0].m[0] - KAPI[0].d[0] * A.bas.geri, KAPI[0].m[1] + 20, KAPI[0].m[2] - KAPI[0].d[2] * A.bas.geri];
  var YOL = 0; for (var i0 = 1; i0 < KAPI.length; i0++) YOL += Math.hypot(KAPI[i0].m[0] - KAPI[i0 - 1].m[0], KAPI[i0].m[2] - KAPI[i0 - 1].m[2]);

  /* ---- yazi ---- */
  var ond = function (x) { return x.toFixed(1).replace(".", ","); }, km = function (m) { return m >= 1000 ? ond(m / 1000) + " km" : Math.round(m / 10) * 10 + " m"; };
  /* sure saniyenin yuzde birinde tutulur. fark: ekranda hicbir zaman 0,0 yazmaz; onda birden kucukse iki basamak */
  function yuz(x) { return Math.round(x * 100) / 100; } function onda(x) { return Math.round(x * 10) / 10; } function farkY(x) { x = Math.abs(x); return x < 0.095 ? Math.max(0.01, x).toFixed(2).replace(".", ",") : ond(x); }
  function saat(s) { s = Math.max(0, Math.round(s * 10) / 10); var dk = Math.floor(s / 60), sn = s - dk * 60; return dk + ":" + (sn < 9.95 ? "0" : "") + ond(sn); }
  function dkSn(s) { s = Math.max(0, Math.round(s * 10) / 10); var dk = Math.floor(s / 60), sn = ond(s - dk * 60); return (dk ? dk + " dakika " : "") + sn + " saniye"; }

  /* ---- kapi hesabi: yarista da hayaletin ara surelerinde de ayni ---- */
  function dik(k, p) { return (p[0] - k.m[0]) * k.d[0] + (p[2] - k.m[2]) * k.d[2]; }
  function yan(k, p) { return (p[0] - k.m[0]) * k.s[0] + (p[2] - k.m[2]) * k.s[2]; }
  function icinde(k, p) { return Math.abs(yan(k, p)) <= k.en && Math.abs(p[1] - k.m[1]) <= k.boy; }
  /* a -> b dogru parcasi kapinin duzlemini gecti mi: null ya da {f: 0..1, ic, poz} */
  function gecis(k, a, b) { var q0 = dik(k, a), q1 = dik(k, b); if (!(q0 < 0 && q1 >= 0)) return null; var f = q0 / (q0 - q1), p = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; return { f: f, ic: icinde(k, p), poz: p }; }

  /* ---- hayalet: yol -> metin -> yol ---- */
  var H64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_", TERS = {}; for (var i1 = 0; i1 < 64; i1++) TERS[H64[i1]] = i1;
  function yazSayi(n, hane) { var s = ""; for (var i = 0; i < hane; i++) { s = H64[n % 64] + s; n = Math.floor(n / 64); } return s; }
  function okuSayi(s, p, hane) { var n = 0; for (var i = 0; i < hane; i++) { var c = TERS[s[p + i]]; if (c === undefined) return NaN; n = n * 64 + c; } return n; }
  function ozet(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h % 262144; }
  var K0 = 131072, K1 = 2048;
  /* P: [[x, y, z] birim cinsinden tam sayi], R: yatis 0..63. Konumun ikinci farki yazilir: 9 g'de bile kucuktur */
  function sikistir(P, R) {
    var n = P.length, s = yazSayi(n, 2), i, j; for (j = 0; j < 3; j++) s += yazSayi(P[0][j] + K0, 3);
    for (i = 1; i < n; i++) for (j = 0; j < 3; j++) s += yazSayi(kis(P[i][j] - 2 * P[i - 1][j] + (i > 1 ? P[i - 2][j] : P[0][j]) + K1, 0, 4095), 2);
    for (i = 0; i < n; i++) s += H64[R[i]]; return s;
  }
  function boyu(n) { return 2 + 9 + (n - 1) * 6 + n; }
  /* donus: {ok, neden, h: {n, P, R}} */
  function coz(s) {
    var n = okuSayi(s, 0, 2), i, j, P, R = [], p; if (!(n >= 2) || n > A.enUzun / A.kayitSn + 2) return { neden: "bozuk" }; if (s.length < boyu(n)) return { neden: "kesik" }; if (s.length > boyu(n)) return { neden: "bozuk" };
    P = [[0, 1, 2].map(function (j) { return okuSayi(s, 2 + j * 3, 3) - K0; })];
    for (i = 1, p = 11; i < n; i++, p += 6) { var y = []; for (j = 0; j < 3; j++) { var f = okuSayi(s, p + j * 2, 2) - K1; y.push(f + 2 * P[i - 1][j] - (i > 1 ? P[i - 2][j] : P[0][j])); } P.push(y); }
    for (i = 0; i < n; i++) R.push(okuSayi(s, p + i, 1));
    for (i = 0; i < n; i++) { if (!(Math.abs(P[i][0]) < 122000 && Math.abs(P[i][2]) < 122000 && P[i][1] > -40 && P[i][1] < 40000 && R[i] >= 0)) return { neden: "yol" }; if (i && Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]) * A.birim > 350) return { neden: "yol" }; }
    return { ok: true, h: { n: n, P: P, R: R } };
  }
  /* s saniyedeki yer: dort noktadan gecen yumusak egri (Catmull-Rom). Yalniz tam sayilardan hesaplanir: her bilgisayarda ayni yol */
  function konum(h, s) {
    var x = kis(s / A.kayitSn, 0, h.n - 1), i = Math.min(h.n - 2, Math.floor(x)), t = x - i, b = h.P[i], c = h.P[i + 1], a = i ? h.P[i - 1] : [2 * b[0] - c[0], 2 * b[1] - c[1], 2 * b[2] - c[2]], d = i + 2 < h.n ? h.P[i + 2] : [2 * c[0] - b[0], 2 * c[1] - b[1], 2 * c[2] - b[2]], p = [], v = [];
    for (var j = 0; j < 3; j++) { var k1 = c[j] - a[j], k2 = 2 * a[j] - 5 * b[j] + 4 * c[j] - d[j], k3 = 3 * b[j] - a[j] - 3 * c[j] + d[j]; p.push((b[j] + 0.5 * t * (k1 + t * (k2 + t * k3))) * A.birim); v.push(0.5 * (k1 + t * (2 * k2 + 3 * t * k3)) * A.birim / A.kayitSn); }
    var r0 = h.R[i] / 64 * 2 * Math.PI, r1 = h.R[i + 1] / 64 * 2 * Math.PI; return { poz: p, v: v, yatis: r0 + Math.atan2(Math.sin(r1 - r0), Math.cos(r1 - r0)) * t, bitti: s > (h.n - 1) * A.kayitSn };
  }
  /* hayaletin kapilari ne zaman gectigi: ara sure farki buradan cikar, baglantidaki sure de bununla karsilastirilir */
  /* sure: ucusun yazilan suresi. Kapinin kenarina 3 metreden yakin gecis, yuvarlanmis yolda obur yanda gorunebilir; o kapinin cezasi yazilan sureye uydurulur */
  function araSure(h, sure) {
    var KN = [], L = [], no = 1, kac = 0, a = konum(h, 0).poz, ad = 0.05, son = (h.n - 1) * A.kayitSn, arkaT = 0;   /* kapinin yanindan dolanip gecen yarista 4 saniye sonra kacirmis sayilir (adim); burada da ayni kural */
    for (var i = 1; i * ad <= son + 1e-6 && no < KAPI.length; i++) { var b = konum(h, i * ad).poz, r = gecis(KAPI[no], a, b); if (r) { var kn = KAPI[no]; if (Math.abs(Math.min(kn.en - Math.abs(yan(kn, r.poz)), kn.boy - Math.abs(r.poz[1] - kn.m[1]))) < 3) KN.push([no, r.ic ? 1 : -1]); if (!r.ic) kac++; L[no] = (i - 1 + r.f) * ad + kac * A.ceza; no++; arkaT = 0; i--; if (no < KAPI.length && gecis(KAPI[no], a, b)) continue; i++; } else { var k = KAPI[no]; arkaT = dik(k, b) > 0 && Math.hypot(b[0] - k.m[0], b[2] - k.m[2]) > 900 ? arkaT + ad : 0; if (arkaT > A.arka - 0.03) { kac++; L[no] = i * ad + kac * A.ceza; no++; arkaT = 0; } } a = b; }
    if (sure && no >= KAPI.length) KN.forEach(function (x) { if ((sure - L[KAPI.length - 1]) * x[1] < A.ceza - 0.6) return; kac += x[1]; for (var j = x[0]; j < KAPI.length; j++) L[j] += x[1] * A.ceza; });
    return { L: L, kac: kac, tam: no >= KAPI.length, son: L[KAPI.length - 1] };
  }

  /* ---- yaris ---- */
  /* o: {kolay, hayalet: hayalet metni (en iyi ucusun ya da arkadasinin), kimin: "Hizli Kartal" (arkadas) ya da "", rekor: en iyi suren} */
  function yeni(o) {
    o = o || {}; var g = { tur: "yaris", kolay: !!o.kolay, kolayDi: !!o.kolay, no: 0, t: 0, bas: null, kac: 0, kaciran: [], ara: [], P: [], R: [], onceki: null, hayalet: null, hAra: null, kimin: o.kimin || "", rekor: o.rekor || 0, cagri: o.cagri || null, not: "", notT: 0, yaz: "", alt: "", oran: 0, hedef: null, hedefYazi: "", olay: [], bitti: false, sure: 0, ucus: 0 };
    if (o.hayalet) { var c = coz(o.hayalet); if (c.ok) { g.hayalet = c.h; g.hAra = araSure(c.h, o.cagri ? o.cagri.sure : o.rekor).L; } } yazilar(g, A.bas.poz); return g;
  }
  function nota(g, y, sn) { g.not = y; g.notT = sn; }
  function kaydet(g, a, b, va, vb, t0, dt, yat) { /* a: karenin basi, b: sonu; araya dusen yarim saniyeler yumusak egriyle bulunur */
    while (g.P.length * A.kayitSn <= t0 + dt + 1e-9 && g.P.length < A.enUzun / A.kayitSn) { var f = dt > 0 ? kis((g.P.length * A.kayitSn - t0) / dt, 0, 1) : 1, f2 = f * f, f3 = f2 * f, p = []; for (var j = 0; j < 3; j++) p.push(Math.round(((2 * f3 - 3 * f2 + 1) * a[j] + (f3 - 2 * f2 + f) * dt * va[j] + (3 * f2 - 2 * f3) * b[j] + (f3 - f2) * dt * vb[j]) / A.birim)); g.P.push(p); g.R.push(Math.round((yat + 2 * Math.PI) / (2 * Math.PI) * 64) % 64); }
  }
  function yatisi(u) { var F = kok.UCUS; return F ? F.acilar(u).yatis / D : 0; }
  function adim(g, u, dt) {
    if (g.bitti) return g; var b = u.poz.slice(), vb = u.v.slice(), o = g.onceki, t0 = g.t, r, k; g.t += dt; g.notT -= dt; if (!g.kolay) { /* kip degistiyse kayit kolay sayilir */ } else g.kolayDi = true;
    if (o) {
      var a = o.p, bsl = 0;
      if (g.bas === null) { k = KAPI[0]; r = gecis(k, a, b); /* baslangic kapisi kacirilmaz: yanindan gecen de baslar, yalniz isaret onu ortaya cagirir */
        if (r) { g.bas = t0 + r.f * dt; g.no = 1; g.ara[0] = 0; bsl = r.f; g.olay.push({ tur: "basla" }); nota(g, "Süre başladı!", 1.6); kaydet(g, r.poz, b, vb, vb, 0, (1 - r.f) * dt, yatisi(u)); } }
      else kaydet(g, a, b, o.v, vb, t0 - g.bas, dt, yatisi(u));
      if (g.bas !== null) for (var tur = 0; tur < 2 && g.no < KAPI.length; tur++) {
        k = KAPI[g.no]; r = gecis(k, a, b); var arka = dik(k, b), uz = Math.hypot(b[0] - k.m[0], b[2] - k.m[2]), son = g.no === KAPI.length - 1;
        g.arkaT = !r && arka > 0 && uz > 900 ? (g.arkaT || 0) + (tur ? 0 : dt) : 0;   /* kapinin otesine dolanan: 4 saniye sonra kacirmis sayilir, oyun kilitlenmez */
        if (!r && !(g.arkaT > A.arka)) break; var an = t0 + (r ? r.f : 1) * dt - g.bas; if (r && an < 0) break;
        var ic = !!r && r.ic; if (!ic) { g.kac++; g.kaciran.push(g.no); } g.arkaT = 0; var s = an + g.kac * A.ceza, f = g.hAra && g.hAra[g.no] !== undefined ? s - g.hAra[g.no] : null; g.ara[g.no] = s;
        g.olay.push({ tur: "kapi", no: g.no, sonuc: ic ? "tam" : "kacti", fark: f }); g.sonFark = f;
        var fy = f === null || Math.abs(f) > 60 ? "" : Math.abs(f) < 0.05 ? " · başa baş" : " · " + ond(Math.abs(f)) + " saniye " + (f < 0 ? "öndesin" : "geridesin");
        nota(g, ic ? k.ad + fy : k.alt && r && b[1] > k.m[1] ? "Köprünün üstünden geçtin: " + A.ceza + " saniye ceza" : "Kapıyı kaçırdın: " + A.ceza + " saniye ceza", 2.6); g.no++;
        if (son) { g.ucus = yuz(an); g.sure = yuz(g.ucus + g.kac * A.ceza); g.bitti = true; bitir(g, b, vb); break; }
      }
      if (!g.bitti && g.bas !== null && g.t - g.bas > A.enUzun) { g.bitti = true; g.sureDoldu = true; g.ucus = g.t - g.bas; g.sure = g.ucus + g.kac * A.ceza; g.olay.push({ tur: "bitti" }); }
    }
    g.onceki = { p: b, v: vb }; yazilar(g, b); return g;
  }
  function bitir(g, b, vb) { /* bitis cizgisinden sonraki ilk yarim saniye de yazilir ki hayalet cizgiyi gecsin */
    var n = g.P.length, bas = g.t - g.bas, T = n * A.kayitSn, p = []; for (var j = 0; j < 3; j++) p.push(Math.round((b[j] + vb[j] * (T - bas)) / A.birim)); g.P.push(p); g.R.push(g.R[n - 1] || 0); g.ham = sikistir(g.P, g.R); g.olay.push({ tur: "bitti" }); }
  function yazilar(g, p) {
    var k = KAPI[Math.min(g.no, KAPI.length - 1)], uz = Math.hypot(k.m[0] - p[0], k.m[1] - p[1], k.m[2] - p[2]), sn = g.bas === null ? 0 : g.bitti ? g.sure : g.t - g.bas + g.kac * A.ceza;
    /* kopruye cok yuksekten gelen: altina dalmak artik tehlikeli, isaret onu ustunden gecirir (ceza yer ama dusmez) */ if (k.alt) { var yz = Math.hypot(k.m[0] - p[0], k.m[2] - p[2]); g.ustT = g.ustNo === g.no || (yz < 1700 && yz > 60 && (p[1] - k.m[1]) / yz > 0.13); if (g.ustT) g.ustNo = g.no; } else g.ustT = false;
    g.hedef = g.bitti ? null : [k.m[0], g.ustT ? A.ustten : k.m[1], k.m[2]]; g.hedefYazi = k.ad + (k.alt && !g.ustT ? " altı " : " ") + km(uz); g.oran = Math.max(0, g.no - 1) / (KAPI.length - 1); g.uzak = uz;
    g.alt = g.bas === null ? "Süre ilk kapıda başlar" : saat(sn) + " · kapı " + Math.max(0, g.no - 1) + "/" + (KAPI.length - 1) + (g.kac ? " · ceza " + g.kac * A.ceza + " saniye" : "") + (g.sonFark != null && Math.abs(g.sonFark) <= 60 ? (Math.abs(g.sonFark) < 0.05 ? " · başa baş" : " · " + (g.sonFark < 0 ? "−" : "+") + ond(Math.abs(g.sonFark))) : "");
    g.yaz = g.notT > 0 ? g.not : g.bas === null ? (g.kimin ? g.kimin + " ile yarışıyorsun: kapılardan geç" : g.hayalet ? "En iyi uçuşun yanında: onu geç" : "Kapılardan sırayla geç") : g.ustT ? "Çok yüksektesin: köprünün üstünden geç" : k.alt && uz < 2600 ? "Köprünün altından geç" : uz > A.uzak ? "Yoldan çıktın: işarete dön" : "";
  }
  /* hayaletin su andaki yeri: yalniz saat islerken ve bitise kadar */
  function hayaletYeri(g) { if (!g || !g.hayalet || g.bas === null || g.bitti) return null; var k = konum(g.hayalet, g.t - g.bas); return k.bitti ? null : k; }
  /* derece, oyuncunun ekranda gordugu sureye (onda bir) gore: 72,0 yaziyorsa altindir */
  function madalya(s) { s = onda(s); return s <= A.madalya.altin ? 3 : s <= A.madalya.gumus ? 2 : s <= A.madalya.bronz ? 1 : 0; }
  var MAD = ["", "Bronz", "Gümüş", "Altın"];
  /* bitis yazisi: gosteren kendi kutusunu cizer. Donus {baslik, satir: [..], neden} */
  function sonuc(g) {
    var m = g.sureDoldu ? 0 : madalya(g.sure), L = []; if (g.sureDoldu) return { baslik: "Süre doldu", satir: ["Yarış en çok " + A.enUzun / 60 + " dakika sürer."], neden: "Kapıları kaçırdın: işaretin gösterdiği kapıya dön.", madalya: 0 };
    L.push("Süren: " + dkSn(g.sure) + (g.kac ? " (" + g.kac * A.ceza + " saniyesi ceza)" : "")); var ck = g.cagri;
    if (ck) { var f = g.sure - ck.sure; L.push(ck.kolay !== g.kolayDi ? "Uçuş ayarını değiştirdin: karşılaştırma sayılmadı." : yuz(f) === 0 ? ck.ad + " ile aynı sürede bitirdin." : f < 0 ? ck.ad + " geride kaldı: " + farkY(f) + " saniye öndesin." : ck.ad + " " + farkY(f) + " saniye önde (arkadaş beyanı)."); }
    else if (g.rekor) L.push(yuz(g.sure - g.rekor) === 0 ? "Rekorunla aynı sürede bitirdin." : g.sure < g.rekor ? "Yeni rekor! Öncekinden " + farkY(g.rekor - g.sure) + " saniye hızlısın." : "Rekoruna " + farkY(g.sure - g.rekor) + " saniye kaldı.");
    var en = 0, no = 0; if (g.hAra) for (var i = 1; i < KAPI.length; i++) { var x = (g.ara[i] - g.ara[i - 1]) - (g.hAra[i] - (g.hAra[i - 1] || 0)); if (x > en) { en = x; no = i; } }
    var neden = g.kac ? KAPI[g.kaciran[0]].ad + (g.kac > 1 ? " ve " + (g.kac - 1) + " kapı daha" : " kapısı") + " sana " + g.kac * A.ceza + " saniyeye mal oldu." : en > 0.4 ? "En çok " + KAPI[no].ad + " yolunda kaybettin: " + ond(en) + " saniye." : m < 3 ? MAD[m + 1] + " için " + ond(onda(g.sure) - [0, A.madalya.bronz, A.madalya.gumus, A.madalya.altin][m + 1]) + " saniye daha hızlı uç." : "Kusursuz: şimdi arkadaşına gönder.";
    return { baslik: m ? MAD[m] + " derece" : "Yarış tamam", satir: L, neden: neden, madalya: m };
  }

  /* ---- arkadas baglantisi ---- */
  var SIFAT = ["Hızlı", "Cesur", "Sakin", "Keskin", "Çevik", "Parlak", "Neşeli", "Dikkatli", "Yorulmaz", "Sessiz", "Mavi", "Kızıl", "Gümüş", "Altın", "Kıvrak", "Yalnız"], ISIM = ["Kartal", "Atmaca", "Martı", "Kırlangıç", "Turna", "Leylek", "Albatros", "Serçe", "Yunus", "Poyraz", "Lodos", "Fırtına", "Şimşek", "Pusula", "Bulut", "Yıldız"];
  function takmaAd(a, b) { return (SIFAT[a] || SIFAT[0]) + " " + (ISIM[b] || ISIM[0]); }
  var SURUM = 1, YEREL = /^(localhost|127\.|0\.0\.0\.0|\[?::1\]?$|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/;
  var HATA = { uzun: "Bağlantı fazla uzun, arkadaşından yeniden iste.", kesik: "Bağlantı eksik kopyalanmış, arkadaşından yeniden iste.", bozuk: "Bağlantı bozulmuş, arkadaşından yeniden iste.", surum: "Bağlantı oyunun başka bir sürümünden, oyunu güncelleyip yeniden dene.", gorev: "Bağlantıdaki görev bu oyunda yok.", yol: "Bağlantıdaki uçuş yarış yoluna uymuyor, arkadaşından yeniden iste." };
  /* o: {ham, sure, kolay, ad: [sifat, isim], konum (yoksa sayfanin adresi)} -> {adres, yazi, uyari}; dogrudan metin olarak da kullanilir */
  function baglantiYaz(o) {
    var y = o.konum || kok.location || { origin: "", pathname: "", hostname: "" }, n = o.ad || [0, 0], gov = SURUM + ".y." + (o.kolay ? "k" : "g") + "." + Math.round(o.sure * 100) + "." + yazSayi(n[0] | 0, 1) + yazSayi(n[1] | 0, 1) + "." + o.ham, m = gov + yazSayi(ozet(gov), 3), yerel = YEREL.test(y.hostname || "") || y.protocol === "file:", ev = /^(localhost|127\.|\[?::1\]?$)/.test(y.hostname || "") || y.protocol === "file:";
    return { metin: m, adres: (y.origin && y.origin !== "null" ? y.origin : (y.protocol || "") + "//" + (y.host || "")) + (y.pathname || "") + "#m=" + m, yazi: takmaAd(n[0], n[1]) + " seni çağırıyor: Kule Yarışı'nı " + dkSn(o.sure) + "de bitirdim. Geçebilir misin?", uyari: ev ? "Bu bağlantı yalnız bu bilgisayarda açılır." : yerel ? "Bu bağlantı yalnız aynı ağdaki cihazlarda açılır." : "", toString: function () { return this.adres; } };
  }
  /* okunan her sayi sinirdan gecer; metin hicbir zaman kod ya da sayfa parcasi olarak kullanilmaz. Donus {ok, neden, yok, gorev, kolay, kip, sure, ad, hayalet, not} */
  function baglantiOku(metin) {
    var hata = function (n) { return { ok: false, yok: n === "yok", neden: HATA[n] || "" }; }; if (typeof metin !== "string") return hata("yok"); var i = metin.indexOf("#"), s = i >= 0 ? metin.slice(i + 1, i + 1 + A.uzunluk + 60) : metin.length > A.uzunluk + 60 ? metin.slice(0, A.uzunluk + 60) : metin, m = /(?:^|&)m=([^&]*)/.exec(s); if (!m) return hata("yok");
    s = m[1]; if (s.length > A.uzunluk) return hata("uzun"); try { if (s.indexOf("%") >= 0) s = decodeURIComponent(s); } catch (e) { return hata("bozuk"); } s = s.replace(/\s+/g, "");
    if (!/^[A-Za-z0-9_.\-]*$/.test(s)) return hata("bozuk"); var L = s.split("."); if (L.length > 6) return hata("bozuk"); if (/^\d{1,3}$/.test(L[0]) && +L[0] !== SURUM) return hata("surum"); if (L[0] !== String(SURUM)) return hata("bozuk"); if (L.length < 6) return hata("kesik");
    if (!/^[a-z]$/.test(L[1])) return hata("bozuk"); if (L[1] !== "y") return hata("gorev"); if (!/^[kg]$/.test(L[2]) || !/^\d{3,6}$/.test(L[3]) || L[4].length !== 2) return hata("bozuk"); if (L[5].length < 12) return hata("kesik");
    var ham = L[5].slice(0, -3), n = okuSayi(ham, 0, 2); if (n >= 2 && n <= A.enUzun / A.kayitSn + 2 && L[5].length < boyu(n) + 3) return hata("kesik"); if (okuSayi(s, s.length - 3, 3) !== ozet(s.slice(0, -3))) return hata("bozuk");
    var c = coz(ham); if (!c.ok) return hata(c.neden); var a = okuSayi(L[4], 0, 1), b = okuSayi(L[4], 1, 1), sr = +L[3] / 100; if (a >= SIFAT.length || b >= ISIM.length) return hata("bozuk");
    var r = araSure(c.h, sr), p0 = konum(c.h, 0).poz; if (Math.abs(dik(KAPI[0], p0)) > 250 || Math.abs(yan(KAPI[0], p0)) > 3000 || !r.tam || Math.abs(r.son - sr) > 0.6) return hata("yol");
    return { ok: true, neden: "", gorev: "yaris", kolay: L[2] === "k", kip: L[2] === "k" ? "kolay" : "gercek", sure: sr, ad: takmaAd(a, b), hayalet: ham, not: "arkadaş beyanı", yazi: takmaAd(a, b) + " seni çağırdı: " + saat(sr) };
  }
  kok.YARIS = { A: A, KAPI: KAPI, YOL: YOL, yeni: yeni, adim: adim, sonuc: sonuc, madalya: madalya, MAD: MAD, hayaletYeri: hayaletYeri, konum: konum, coz: coz, sikistir: sikistir, araSure: araSure, baglantiYaz: baglantiYaz, baglantiOku: baglantiOku, SIFAT: SIFAT, ISIM: ISIM, takmaAd: takmaAd, saat: saat, dkSn: dkSn };
})(typeof window !== "undefined" ? window : this);
