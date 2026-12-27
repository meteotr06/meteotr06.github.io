/* SEFER (DOM'suz, sinanabilir): siradaki tek is, ucus defteri, rutbe, kaldigin tur. Ekrana kutu cizmez; metin verir.
   Kayit tek anahtardadir: canoyun_dunya_sefer. Eski canoyun_dunya_* anahtarlari yalniz ilk aciliste OKUNUR, hicbiri yazilmaz.
   Rutbe yalniz beceriyle (yildiz) yukselir, hic dusmez. Sahte sure, kaybetme korkusu, sans kutusu yoktur: ucus sayisi ve sure yalniz defterde gorunur, rutbeye katilmaz.
   Kullanim: her karede SEFER.kare(dt) (oyunu window.DUNYA'dan izler, kendisi bir sey degistirmez; yalniz Kule Yarisi ve Hasarli Donus'un ucagini kurar) · SEFER.sonraki() -> {ad, neden, bas, gorev} · SEFER.sonuc() -> son ucusun yazisi · SEFER.defter() -> {satirlar, ...}
   Yildiz ve rutbe esikleri OYUN KARARI. Sinama: bir-sifir/olcum/1/sefer1.mjs, kayit1.mjs, donus1.mjs */
(function (kok) {
  "use strict";
  var AD = "canoyun_dunya_sefer", kis = function (x, a, b) { return x < a ? a : x > b ? b : x; }, say = function (x, e) { x = +x; return x > 0 && isFinite(x) ? x : e || 0; }, ond = function (x) { return x.toFixed(1).replace(".", ","); };
  var tr = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, "."); }, sure = function (s) { s = Math.round(s); var m = Math.floor(s / 60); return m ? m + " dakika " + s % 60 + " saniye" : s + " saniye"; };
  /* az: kucuk deger daha iyi. bas: DUNYA.basla'ya verilen ad */
  var GOREV = {
    alarm: { ad: "Boğaz Alarmı", bas: "akin", ilk: "Boğaz'a saldırı var: ilk sen kalk" },
    yaris: { ad: "Kule Yarışı", bas: "yaris", az: true, ilk: "Boğaz temiz: şimdi hızını göster" },
    savunma: { ad: "Boğaz savunması", bas: "akin", ilk: "Düşman kalabalık dönüyor: beş dalga" },
    hava: { ad: "Hava dövüşü", bas: "hava", az: true, ilk: "Üç düşman uçağı sırayla geliyor" },
    donus: { ad: "Hasarlı Dönüş", bas: "donus", ilk: "Uçağın yaralı: onu eve getir" },
    bogaz: { ad: "Boğaz geçişi", bas: "bogaz", az: true, ilk: "Üç köprünün altından alçak geç" },
    gosteri: { ad: "Gösteri uçuşu", bas: "gosteri", ilk: "On iki hareketi sırayla yap" },
    atis: { ad: "Deniz atışı", bas: "atis", ilk: "Dört mavna, sekiz bomba: isabet ettir" } }, SIRA = Object.keys(GOREV);
  /* bir sonraki yildiz icin ne gerek: [0 yildizdan, 1'den, 2'den, 3 yildizdayken] */
  var DAHA = {
    alarm: ["Köprüleri ayakta tut", "Boğaz'ı daha az hasarla koru", "Seriyi bozma: As pilot ol", "Kendi puanını geç"],
    yaris: ["Bronz için kapı kaçırma", "Gümüş için dönüşleri daralt", "Altın için gazı kesme", "Hayaletin seni bekliyor: geç onu"],
    savunma: null,
    hava: ["Üçünü de düşür", "Daha çabuk bitir: iki yıldız", "Üçünü daha da hızlı düşür", "Kendi süreni geç"],
    donus: ["Yakıt bitmeden piste yetiş", "Bu kez daha yumuşak kon", "Tüy gibi kon: üç yıldız", "Aynı yumuşaklıkta bir daha in"],
    bogaz: ["Geçişi tamamla", "Üç köprünün de altından geç", "Radara hiç yakalanma", "Kendi süreni geç"],
    gosteri: ["Kırk puanı geç", "Yetmiş puanı geç", "Doksan beş puanı geç", "Kendi puanını geç"],
    atis: ["Dört mavnayı da vur", "Altı bombayla bitir", "Her mavnaya tek bomba", "Aynısını bir daha yap"] };
  var RUTBE = [[0, "Aday pilot"], [2, "Pilot"], [6, "Kıdemli pilot"], [11, "Usta pilot"], [16, "As pilot"], [21, "Boğaz Kartalı"]];
  var A = { kapali: [], enTur: 20, havaIyi: 240, havaUsta: 150, yazSn: 20, azUcus: 5 };   /* kapali: oyunda gorunmeyen gorev sefere de girmez */

  /* ---- kayit ---- */
  var depo = function () { try { return kok.localStorage || null; } catch (e) { return null; } }, oku = function (a) { try { var d = depo(); return d ? d.getItem(a) : null; } catch (e) { return null; } }, js = function (a) { try { var x = JSON.parse(oku(a) || "{}"); return x && typeof x === "object" && !Array.isArray(x) ? x : {}; } catch (e) { return {}; } };
  function bos() { var k = { v: 1, ucus: 0, inis: 0, dusen: 0, kacis: 0, sn: 0, tur: 1, rutbe: 0, no: 0, g: {}, on: [], simdi: null, son: null, ders: 0, yaris: {}, isim: null, hayalet: 0 }; SIRA.forEach(function (a) { k.g[a] = { n: 0, ok: 0, y: 0, no: 0, kotu: 0, en: {} }; }); return k; }
  function duzelt(x) { /* diskten gelen her sayi sinirdan gecer; bilinmeyen alan atilir */
    var k = bos(); ["ucus", "inis", "dusen", "kacis", "sn", "no", "rutbe", "ders"].forEach(function (a) { k[a] = say(x[a]); }); k.rutbe = kis(Math.floor(k.rutbe), 0, RUTBE.length - 1); k.tur = kis(Math.floor(say(x.tur, 1)), 1, A.enTur);
    SIRA.forEach(function (a) { var g = x.g && x.g[a]; if (!g || typeof g !== "object") return; var h = k.g[a]; h.n = say(g.n); h.ok = say(g.ok); h.y = kis(Math.floor(say(g.y)), 0, 3); h.no = say(g.no); h.kotu = say(g.kotu); ["kolay", "gercek", "eski"].forEach(function (t) { if (g.en && say(g.en[t])) h.en[t] = say(g.en[t]); }); });
    if (Array.isArray(x.on)) k.on = x.on.filter(function (a) { return GOREV[a]; }).slice(-2); if (x.simdi && GOREV[x.simdi.g] && typeof x.simdi.neden === "string") k.simdi = { g: x.simdi.g, neden: x.simdi.neden.slice(0, 60) };
    ["kolay", "gercek"].forEach(function (t) { var y = x.yaris && x.yaris[t]; if (y && say(y.sure) && typeof y.ham === "string" && y.ham.length < 5000 && /^[A-Za-z0-9_-]+$/.test(y.ham)) k.yaris[t] = { sure: say(y.sure), ham: y.ham }; });
    k.hayalet = kis(Math.floor(say(x.hayalet)), 0, 2); if (Array.isArray(x.isim) && x.isim.length === 2) k.isim = x.isim.map(function (n) { return kis(Math.floor(say(n)), 0, 15); }); return k;
  }
  function tasi() { /* ilk acilis: eski rekorlar deftere sayilir. Eski kayitta olmayan bilgi (ucus sayisi, sure) uydurulmaz, sifirdan baslar */
    var k = bos(), a = js("canoyun_dunya_akin"), t = kis(Math.floor(say(a.tur, 1)), 1, A.enTur), z = Math.floor(say(oku("canoyun_dunya_zafer"))), gor = function (g, y, en) { k.g[g].n = k.g[g].ok = 1; k.g[g].y = y; if (en) k.g[g].en = en; }, iki = function (x) { var o = {}; ["kolay", "gercek"].forEach(function (p) { if (say(x[p])) o[p] = say(x[p]); }); return o; }, dolu = function (o) { return o.kolay || o.gercek; };
    k.tur = t; if (t > 1) { gor("alarm", 1, null); gor("savunma", kis(t - 2, 0, 3), null); if (t < 3) k.g.savunma.n = k.g.savunma.ok = 0; } if (say(a.puan)) { k.g[t > 1 ? "savunma" : "alarm"].en.eski = say(a.puan); /* eski kayit puanin hangi kipte alindigini yazmamis: kip uydurulmaz */ k.ders = 1; }
    var s = iki(js("canoyun_dunya_savas")); if (z || dolu(s)) { gor("hava", dolu(s) ? havaY(Math.min(s.kolay || 1e9, s.gercek || 1e9)) : 1, s); k.dusen += z * 3; }
    var b = iki(js("canoyun_dunya_bogaz")); if (dolu(b)) gor("bogaz", 1, b); var g = iki(js("canoyun_dunya_gosteri")); if (dolu(g)) gor("gosteri", gosY(Math.max(g.kolay || 0, g.gercek || 0)), g); var at = iki(js("canoyun_dunya_atis")); if (dolu(at)) gor("atis", atY(Math.max(at.kolay || 0, at.gercek || 0)), at);
    var ac = js("canoyun_dunya_acik"); k.inis = ["pist", "arazi"].filter(function (x) { return ac[x]; }).length; k.rutbe = rutbeNo(k); k.eskiEgitim = 0; k.no = 1; k.simdi = sec(k); return k;
  }
  var K = null, bozuk = false, ham = null, T = null, kop = function (x) { return JSON.parse(JSON.stringify(x)); };   /* ham: diskte son gorulen metin; T: o anki hal */
  function ac() {
    if (K) return K; var h = oku(AD); if (h === null) { K = tasi(); T = kop(K); return K; } ham = h;
    try { var x = JSON.parse(h); if (!x || typeof x !== "object") throw 0; K = duzelt(x); } catch (e) { bozuk = true; try { depo().setItem(AD + "_yedek", h); } catch (e2) { /* olsun */ } K = tasi(); } T = kop(K);
    if (!K.simdi || A.kapali.indexOf(K.simdi.g) >= 0) K.simdi = sec(K); return K;
  }
  function yaz() { ac(); esle(); try { var d = depo(), m = JSON.stringify(K); if (!d) return; d.setItem(AD, m); if (d.getItem(AD) === m) { ham = m; T = JSON.parse(m); } } catch (e) { /* kayit kapali: bu oturumda bellekte yasar */ } }
  /* OYUN IKI YERDE ACIKSA (sekme ve ana ekrana eklenen oyun) hicbiri oburunun kazandigini silmez: okumadan ve yazmadan once diskteki hal alinir, ustune yalniz BURADA degisen kadari konur.
     Sayaclar toplanir, yildiz ve en iyi sonuc buyuk olanda kalir; burada degismeyen her alan diskteki gibi olur (geri yuklenen kayit da boylece ezilmez). K nesnesi ayni kalir */
  function esle() {
    var h = oku(AD), d, ayni = function (a) { return JSON.stringify(K[a]) === JSON.stringify(T[a]); }, art = function (k, d, t, a) { k[a] = Math.max(0, d[a] + k[a] - t[a]); }; if (!K || !T || h === null || h === ham) return;
    try { d = JSON.parse(h); if (!d || typeof d !== "object" || Array.isArray(d)) return; d = duzelt(d); } catch (e) { return; }   /* diskteki bozuk: bizimki yazilir */
    SIRA.forEach(function (a) { var k = K.g[a], b = d.g[a], t = T.g[a]; k.kotu = k.kotu === t.kotu ? b.kotu : k.kotu; k.no = k.no === t.no ? b.no : k.no - T.no + d.no; art(k, b, t, "n"); art(k, b, t, "ok"); k.y = k.y === t.y ? b.y : Math.max(k.y, b.y);
      ["kolay", "gercek", "eski"].forEach(function (p) { var x = k.en[p], y = b.en[p]; if (x === t.en[p]) x = y; else if (y && x) x = GOREV[a].az ? Math.min(x, y) : Math.max(x, y); if (x) k.en[p] = x; else delete k.en[p]; }); });
    ["kolay", "gercek"].forEach(function (p) { var x = K.yaris[p], y = d.yaris[p], t = T.yaris[p]; if (JSON.stringify(x) === JSON.stringify(t) || (y && x && y.sure < x.sure)) x = y; if (x) K.yaris[p] = x; else delete K.yaris[p]; });
    ["tur", "rutbe", "ders"].forEach(function (a) { K[a] = K[a] === T[a] ? d[a] : Math.max(K[a], d[a]); }); ["on", "son", "isim", "hayalet"].forEach(function (a) { if (ayni(a)) K[a] = d[a]; }); var s = ayni("simdi"); ["ucus", "inis", "dusen", "kacis", "sn", "no"].forEach(function (a) { art(K, d, T, a); });
    K.rutbe = Math.max(K.rutbe, rutbeNo(K)); K.simdi = s && d.simdi ? d.simdi : sec(K); if (A.kapali.indexOf(K.simdi.g) >= 0) K.simdi = sec(K); ham = h; T = d;
  }

  /* ---- yildiz ve rutbe ---- */
  function havaY(s) { return s <= A.havaUsta ? 3 : s <= A.havaIyi ? 2 : 1; } function gosY(p) { return p >= 95 ? 3 : p >= 70 ? 2 : p >= 40 ? 1 : 0; } function atY(p) { return p >= 396 ? 3 : p >= 394 ? 2 : p >= 392 ? 1 : 0; }
  function toplam(k) { return SIRA.reduce(function (t, a) { return t + k.g[a].y; }, 0); }
  function rutbeNo(k) { var t = toplam(k), n = 0; RUTBE.forEach(function (r, i) { if (t >= r[0]) n = i; }); return n; }

  /* ---- siradaki tek is ---- */
  function acikMi(k, a) { return A.kapali.indexOf(a) < 0 && (a !== "savunma" || k.tur > 1) && (a !== "alarm" || k.tur < 2 || !k.g.alarm.ok); }
  function neden(k, a, tekrar) {
    var g = k.g[a]; if (cagri && a === "yaris" && !cagri.bitti) return cagri.ad + " seni yarışa çağırdı"; if (tekrar) return { alarm: "Köprüler hâlâ seni bekliyor", savunma: k.tur + ". tur yarım kaldı: tamamla", hava: "Onu tanıdın: şimdi sen vur", donus: "Bu kez piste daha erken dön" }[a] || "Bir daha dene: yolu artık biliyorsun";
    if (!g.ok) return a === "yaris" && !k.g.alarm.ok ? "Silahsız uçuş: kapılardan hızlı geç" : a === "savunma" && k.tur > 2 ? k.tur + ". tur: dalgalar daha kalabalık" : GOREV[a].ilk; if (a === "savunma") return k.tur + ". tur: dalgalar daha kalabalık"; return DAHA[a][g.y];
  }
  /* saf hesap: kayittan tek is. Ust uste iki kez onerilen is ucuncu kez onerilmez */
  function sec(k) {
    var yasak = k.on.length === 2 && k.on[0] === k.on[1] ? k.on[0] : "", son = k.on[k.on.length - 1], L = SIRA.filter(function (a) { return acikMi(k, a) && a !== yasak; }), i, a, kaldi = son && k.son && k.son.g === son && !k.son.ok && L.indexOf(son) >= 0; /* cagri iki ucus boyunca one gecer; gecemeyen oyuncu israr gormez, Kule Yarisi'nda arkadasi yine yanindadir */ if (cagri && !cagri.bitti && (cagri.n || 0) < 2 && yasak !== "yaris" && A.kapali.indexOf("yaris") < 0) return { g: "yaris", neden: neden(k, "yaris") };
    if (kaldi) return { g: son, neden: neden(k, son, true) };   /* yeni yenildi: bir kez daha */
    for (i = 0; i < L.length; i++) if (!k.g[L[i]].ok) { a = L[i]; if (k.g[a].kotu >= 2 && L.some(function (b) { return !k.g[b].ok && k.g[b].kotu < k.g[a].kotu; })) continue; return { g: a, neden: neden(k, a, k.g[a].n > 0) }; }
    /* hepsi bitti: once az yildizli, esitse en uzun suredir ucmadigin; son ucan arka arkaya gelmez */
    L = L.filter(function (b) { return b !== son && !(k.son && k.son.g === b); }).sort(function (x, y) { return k.g[x].y - k.g[y].y || k.g[x].no - k.g[y].no; }); a = L[0] || "alarm"; return { g: a, neden: neden(k, a) };
  }
  function sonraki() { yokla(); var k = ac(); esle(); var s = k.simdi || (k.simdi = sec(k)); return { ad: GOREV[s.g].ad, gorev: s.g, neden: s.neden, bas: GOREV[s.g].bas, tur: s.g === "savunma" || s.g === "alarm" ? k.tur : 0 }; }

  /* ---- ucus sonu ---- */
  /* gorev: GOREV anahtari ya da ekrandaki adi; sonuc: {tamam, yildiz, deger, kip, tur, neden, baslik}. Donus: SEFER.sonuc() ile ayni */
  function bitti(gorev, s) {
    var k = ac(); esle(); var a = GOREV[gorev] ? gorev : SIRA.filter(function (x) { return GOREV[x].ad === gorev; })[0]; s = s || {}; if (!a) return null;
    var g = k.g[a], kip = s.kip === "gercek" ? "gercek" : "kolay", once = g.en[kip], yy = kis(Math.floor(say(s.yildiz)), 0, 3), dg = say(s.deger), rek = false, r0 = k.rutbe, y0 = g.y; g.n++; g.no = ++k.no;
    if (s.tamam) { g.ok++; g.kotu = 0; g.y = Math.max(g.y, yy); } else g.kotu++; if (a === "savunma" && s.tamam) k.g.alarm.y = Math.max(k.g.alarm.y, kis(Math.floor(say(s.alarmY)), 0, 3));   /* alarm bir kez kazanilinca kapanir; eksik yildizi sonraki savunmadaki rutbeyle tamamlanir */
    if (dg && (s.tamam || !GOREV[a].az) && (!once || (GOREV[a].az ? dg < once : dg > once))) { var esk = g.en.eski; g.en[kip] = dg; rek = !!(once || esk) && !(esk && dg <= esk); }
    if ((a === "alarm" || a === "savunma") && s.tamam) k.tur = kis(Math.max(k.tur, say(s.tur, k.tur) + 1), 1, A.enTur); k.rutbe = Math.max(k.rutbe, rutbeNo(k));
    k.son = { g: a, ok: !!s.tamam }; k.on.push((k.simdi || { g: a }).g); k.on = k.on.slice(-2); if (cagri && a === "yaris") { cagri.n = (cagri.n || 0) + 1; if (s.cagri) cagri.bitti = s.tamam; } k.simdi = sec(k); yaz();
    son = { gorev: a, ad: GOREV[a].ad, baslik: s.baslik || (s.tamam ? GOREV[a].ad + " tamam" : "Olmadı"), neden: s.neden || "", yildiz: s.tamam ? yy : 0, yeniYildiz: g.y > y0, rekor: rek, rutbe: k.rutbe > r0 ? "Rütben yükseldi: " + RUTBE[k.rutbe][1] : "", sonraki: sonraki() }; return son;
  }
  var son = null, cagri = null;

  /* ---- defter ---- */
  /* en iyi sonucun yazisi: defter ve gorev kartlari ayni sozu kullanir */
  function deger(a, v) { return a === "yaris" && kok.YARIS ? kok.YARIS.dkSn(v) : a === "donus" ? "saniyede " + ond(v < 90 ? 0 : (1000 - v) / 100) + " metre" : a === "atis" ? Math.ceil(v / 100) + " mavna" : GOREV[a].az ? sure(v) : tr(v) + " puan"; }
  function defter() {
    yokla(); var k = ac(); esle(); var t = toplam(k), s = RUTBE[k.rutbe + 1], L = [["Rütbe", RUTBE[k.rutbe][1] + (s ? " (sonraki için " + Math.max(1, s[0] - t) + " yıldız)" : "")], ["Yıldız", t + " / " + SIRA.filter(function (a) { return A.kapali.indexOf(a) < 0; }).length * 3], ["Uçuş", tr(k.ucus)], ["İniş", tr(k.inis)], ["Düşürülen", tr(k.dusen)], ["Kurtulduğun füze", tr(k.kacis)], ["Uçtuğun süre", sureU(k.sn)], ["Boğaz savunması", k.tur + ". tur"]];
    SIRA.forEach(function (a) { ["kolay", "gercek", "eski"].forEach(function (p) { var v = k.g[a].en[p]; if (v) L.push([GOREV[a].ad + { kolay: ", kolay", gercek: ", gerçek", eski: ", önceki sürümde" }[p], deger(a, v)]); }); });
    return { satirlar: L, rutbe: RUTBE[k.rutbe][1], yildiz: t, ucus: k.ucus, inis: k.inis, dusen: k.dusen, kacis: k.kacis, sn: k.sn, tur: k.tur, enIyi: SIRA.reduce(function (o, a) { o[a] = { yildiz: k.g[a].y, kolay: k.g[a].en.kolay || 0, gercek: k.g[a].en.gercek || 0, ok: k.g[a].ok, yazi: { kolay: k.g[a].en.kolay ? deger(a, k.g[a].en.kolay) : "", gercek: k.g[a].en.gercek ? deger(a, k.g[a].en.gercek) : "" } }; return o; }, {}) };
  }
  function sureU(s) { var d = Math.floor(s / 60), h = Math.floor(d / 60); return h ? h + " saat " + d % 60 + " dakika" : d + " dakika"; }

  /* ---- oyunu izle ---- */
  var W = null;   /* suren ucus */
  function gorevi(D) { if (D.E) return "egitim"; if (D.AKN) return D.AKN.tur < 2 || !ac().g.alarm.ok ? "alarm" : "savunma"; /* ilk savunma hangi turda ucarsa ucsun alarmdir: arkadasin baglantisi 5. turdan baslatabilir */ if (D.BZ) return { yaris: "yaris", donus: "donus", gosteri: "gosteri", atis: "atis", acik: "acik" }[D.BZ.tur] || "bogaz"; return D.G0 && D.G0.dalga >= 0 ? "hava" : "serbest"; }
  /* bitti: gorev sonu; neden: dusunce oyunun yazdigi baslik (kazada bitti bayragi acilmaz) */ var sondu = function (G) { return !!(G && (G.bitti || G.neden)); };
  /* ayrildi: ucus bir kez sayilir ama izlenmeye devam eder; sayfa tarayicinin belleginden donerse ayni ucus yeni sanilmaz */
  function ayrildi() { if (!W || W.sn <= A.azUcus) return; if (!W.sayildi) { W.sayildi = true; ac().ucus++; } yaz(); }
  function kapat() { ayrildi(); W = null; }
  function basla(D) {
    var G = D.G0, B = D.BZ, sv = D.sv; W = { u: D.u, sn: 0, hava: 0, yerde: !!D.u.yerde, dus: G.dusen || 0, kac: G.kacis || 0, vur: 0, yazildi: false, yazT: 0, akn: null, gt: G.t - (kare.dt || 0) }; ac();
    if (B && (B.tur === "yaris" || B.tur === "donus")) { sv.fuze = 0; sv.mermi.oy = 0; if (B.tur === "donus") { DONUS.kur(B, D.u, sv); G.asama = "don"; G.donT = G.t; G.yakU = 1; } }
  }
  function yokla() { var D = kok.DUNYA; if (D && W && D.u !== W.u) kapat();   /* ana ekranda kare donmez: son ucus defter acilirken sayilir */
    if (D && W && D.u === W.u && sondu(D.G0) && !W.yazildi) say1(D, 0); }
  function say1(D, dt) {
    var G = D.G0, u = D.u, k = ac(), d; W.gor = gorevi(D); if (!G.bitti && !u.kaza) W.sn += dt, k.sn += dt; d = (G.kacis || 0) - W.kac; if (d > 0) k.kacis += d; W.kac = G.kacis || 0;
    if (D.AKN) { if (W.akn !== D.AKN) { W.akn = D.AKN; W.vur = 0; } d = D.AKN.vurulan - W.vur; W.vur = D.AKN.vurulan; } else { d = (G.dusen || 0) - W.dus; W.dus = G.dusen || 0; } if (d > 0) k.dusen += d;
    if (!u.yerde) { W.hava += dt; W.yerT = 0; } else if (W.hava > 3 && !u.kaza && !u.kirik && Math.hypot(u.v[0], u.v[1], u.v[2]) < 30) { W.hava = 0; k.inis++; yaz(); }   /* sekme ve teker surtme inis sayilmaz: yavaslayinca */
    if ((W.yazT += dt) > A.yazSn) { W.yazT = 0; yaz(); }
    if (sondu(G) && !W.yazildi) { W.yazildi = true; var s = sonucBul(D, W.gor); if (s) bitti(W.gor, s); else yaz(); }
  }
  function kare(dt) {
    kare.dt = Math.min(0.2, dt || 0); var D = kok.DUNYA; if (!D || !D.u || !D.G0) { kapat(); return; } if (!W || W.u !== D.u) { kapat(); basla(D); } var gt = kis(D.G0.t - W.gt, 0, 0.2) || 0; W.gt = D.G0.t; say1(D, gt); if (kok.ILKDERS) kok.ILKDERS.kare(D, gt);   /* sure oyunun kendi saatinden: duraklatinca durur */
  }
  /* neye carptiysa onu soyler; bos donerse carpma yoktur. Basliktaki "Binaya carptin" ile ayni kaynaktan: u.kaza ve u.kazaNe */
  var CARP = { denize: "Denize düştün: su üstünde alçalmayı erken kes.", binaya: "Binaya çarptın: işaretin altına düşme.", "minareye": "Minareye çarptın: camilerin yanından yüksekten geç.", gemiye: "Gemiye çarptın: gemilerin en az 60 metre üstünden geç.", "park etmiş uçağa": "Park etmiş uçağa çarptın: pistin ortasına nişan al." };
  function carpti(u, G, yaris) {
    var AL = kok.DUNYA && kok.DUNYA.AL; if (AL && AL.on) return "Uçaktan atladın: görev yarım kaldı."; if (!u.kaza || u.kaza === "yok") return ""; if (CARP[u.kaza]) return CARP[u.kaza];
    if (u.kaza === "köprüye") return yaris ? "Köprüye çarptın: iki kulenin ortasından alçak geç." : "Köprüye çarptın: köprülerin üstünden yüksek geç.";
    if (u.kazaNe === "burun") return "Yere burun üstü çarptın: yere yakın burnu kaldır."; if (u.kazaNe === "yatik") return "Yere yan yatık çarptın: önce kanatları düzelt."; if (G && G.son && G.son[0] < 6.5) return "Yamaca çarptın: alçakta önündeki tepeye bak.";
    return yaris ? "Yere çok hızlı çarptın: alçakta burnunu yukarıda tut." : "Yere çok hızlı değdin: alçalmayı yavaşlat.";
  }
  function sonucBul(D, a) { /* oyunun bitirdigi ucusun sonucu */
    var G = D.G0, B = D.BZ, u = D.u, kolay = D.KD && D.KD.kip === "kolay", kip = (B && B.kolayDi !== undefined ? B.kolayDi : D.AKN ? D.AKN.kolay : kolay) ? "kolay" : "gercek", o = { kip: kip }, kar = G.kipOl === null && !B; /* savasta ucus ayari degisti: rekor da, birden cok yildiz da yazilmaz */
    if (a === "alarm" || a === "savunma") { var N = D.AKN, r = kok.AKIN ? kok.AKIN.rutbe(N) : "", y = { "Savunmacı": 1, "Usta": 2, "As pilot": 3, "Efsane": 3 }[r] || 1; o.tamam = !!N.kazandi; o.tur = N.tur; o.deger = kar ? 0 : N.puan; o.alarmY = kar ? 0 : y; o.yildiz = kar ? 1 : a === "alarm" ? y : N.tur >= 4 ? 3 : N.tur >= 3 ? 2 : 1; if (N.meydan) o.tur = Math.min(o.tur, ac().tur - 1); o.baslik = o.tamam ? r : "Hat düştü"; o.neden = o.tamam ? "Boğaz'ın savunması yüzde " + Math.round(N.sehir) + " ayakta." : D.sv && D.sv.can.oy <= 0 ? (D.sv.vuran === "fuze" ? "Füze vurdu: gelince önce sert kaç." : "Mermi vurdu: arkandaysa sert dön.") : u.kaza || u.kirik ? "Çarptın: alçakta burnunu yukarıda tut." : "Boğaz'a çok hedef ulaştı: önce en yakındakini vur."; return o; }
    if (a === "hava") { o.tamam = !!G.zafer; o.deger = o.tamam && !G.devam && !kar ? Math.round(G.t) : 0; o.yildiz = o.deger ? havaY(o.deger) : 1; o.neden = o.tamam ? (G.devam ? "Devam ederek kazandın." : "Süren " + sure(G.t) + ".") : G.dusen ? G.dusen + " düşman düşürdün, üçü gerekiyordu." : "Hiç düşman düşmedi: önce arkasına geç."; return o; }
    if (a === "yaris") { var Y = kok.YARIS; if (!B.bitti || B.sureDoldu || !Y) { o.neden = B.sureDoldu ? "Kapıları kaçırdın: işaretin gösterdiği kapıya dön." : carpti(u, G, true) || (u.suda || u.kirikNe === "su" ? "Denize değdin: su üstünde alçalmayı erken kes." : u.kirik ? "Yere değdin: işaretin altına düşme." : "Yarış yarıda kaldı: baştan bir daha dene."); return o; } var q = Y.sonuc(B); o.tamam = true; o.deger = B.sure; o.yildiz = q.madalya; o.baslik = q.baslik; o.neden = q.neden; o.cagri = !!(B.cagri && B.cagri.kolay === B.kolayDi && B.sure < B.cagri.sure); var e = ac().yaris[kip]; if (B.ham && Y.coz(B.ham).ok && (!e || B.sure < e.sure)) ac().yaris[kip] = { sure: Math.round(B.sure * 100) / 100, ham: B.ham }; return o; }
    if (a === "donus") { o.tamam = !!B.sag; o.yildiz = B.sag ? DONUS.yildiz(B) : 0; o.deger = B.sag ? Math.max(91, Math.round(1000 - B.dik * 100)) : 0; o.baslik = B.sag ? "Uçak evde" : "Dönüş tamamlanmadı"; o.neden = DONUS.neden(B, u, G); return o; }
    if (a === "bogaz") { o.tamam = !!B.bitti; o.deger = o.tamam ? Math.floor(B.sure) : 0; o.yildiz = 1 + (B.alttan === 3 ? 1 : 0) + (B.alttan === 3 && !B.ceza ? 1 : 0); o.neden = o.tamam ? (B.alttan || 0) + " köprünün altından geçtin." : "Çarptın: köprülerde alçal, dönüşte yüksel."; return o; }
    if (a === "gosteri") { o.tamam = !!B.bitti; o.deger = B.top || 0; o.yildiz = gosY(o.deger); o.neden = o.tamam ? "Puanın " + o.deger + "." : "Yere çok yakın döndün: önce yüksel."; return o; }
    if (a === "atis") { var n = B.H.filter(function (h) { return h.sonuc; }).length; o.tamam = n === B.H.length; o.deger = n ? n * 100 - B.atilan : 0; o.yildiz = o.tamam ? atY(o.deger) || 1 : 0; o.neden = n + " mavna vurdun, " + B.atilan + " bomba attın."; return o; }
    return null;
  }

  /* ---- Kule Yarisi icin: en iyi ucus, takma ad, arkadas cagrisi ---- */
  function yarisBas(kolay) { var c = cagri && !cagri.bitti ? cagri : null, e = ac().yaris[(c ? c.kolay : kolay) ? "kolay" : "gercek"], o = { kolay: c ? c.kolay : kolay, rekor: e ? e.sure : 0, hayalet: c ? c.hayalet : e ? e.ham : "" }; if (c) { o.kimin = c.ad; o.cagri = c; } return o; }
  /* baglanti acildiysa bir kez okunur; hatali baglantinin tek cumlesi SEFER.baglanti().neden'dir. Kip yalniz o ucus icindir, ayar degismez */
  function baglanti(metin) { var Y = kok.YARIS; if (!Y) return null; var r = Y.baglantiOku(metin !== undefined ? metin : kok.location ? kok.location.hash : ""); if (r.ok) { cagri = r; ac().simdi = sec(ac()); } return r.yok ? null : r; }
  function isim(a, b) { var k = ac(); if (a !== undefined) { k.isim = [kis(a | 0, 0, 15), kis(b | 0, 0, 15)]; yaz(); } else if (!k.isim) { /* ilk baglantida bir kez secilir ve cihazda kalir: iki arkadas ayni adla gorunmesin. Gercek ad istenmez */ k.isim = [Math.floor(Math.random() * 16), Math.floor(Math.random() * 16)]; yaz(); } return k.isim; }
  function paylas(kolay) { var e = ac().yaris[kolay ? "kolay" : "gercek"]; return e && kok.YARIS ? kok.YARIS.baglantiYaz({ ham: e.ham, sure: e.sure, kolay: kolay, ad: isim() }) : null; }

  /* ---- HASARLI DONUS ---- */
  /* Yarali ucakla (motor ve sol kanat hasarli, yakit siziyor) Ataturk pistine donus. Hasarin etkisi hasar.js ve ucus.js'te, yol rehberi inis.js'te; burasi yalniz kurar, sayar, nedenini soyler. Olculer OYUN KARARI. */
  var DA = { bas: { poz: [-3600, 1150, 2300], hiz: 190, yon: 238, gaz: 0.7 }, motor: 0.45, sol: 0.5, depo: 0.5, yakit: 650, can: 45, durus: 6, yumusak: 1.5, iyi: 3 };
  var DONUS = { A: DA,
    yeni: function (kolay) { return { tur: "donus", kolay: !!kolay, kolayDi: !!kolay, t: 0, yaz: "Motor, sol kanat hasarlı: piste dön", alt: "Motor, sol kanat hasarlı", oran: 0, hedef: null, hedefYazi: "", olay: [], bitti: false, sag: false, dik: 0, enG: 0, m0: 0, kuruldu: false }; },
    kur: function (g, u, sv) { if (g.kuruldu) return; g.kuruldu = true; var H = kok.HASAR; if (H) { H.boz(u, "motor", DA.motor); H.boz(u, "sol", DA.sol); H.boz(u, "depo", DA.depo); H.kur(u).haber.length = 0; } u.yakit = Math.min(u.yakit, DA.yakit); g.yOnce = undefined; if (sv && sv.can) sv.can.oy = Math.min(sv.can.oy, DA.can); },
    adim: function (g, u, dt) {
      if (g.bitti) return g; g.t += dt; var P = kok.DUNYA && kok.DUNYA.PIST, m = P ? Math.hypot(u.poz[0] - P.m[0], u.poz[2] - P.m[1]) : 0, V = Math.hypot(u.v[0], u.v[1], u.v[2]); /* kalan sure: son 12 saniyenin akisi. Hasar kurulmadan onceki yakit sayilmaz */ if (g.kuruldu) { if (g.yOnce !== undefined && dt > 1e-4) g.akis = (g.akis || 2.6) + (kis((g.yOnce - u.yakit) / dt, 0, 15) - (g.akis || 2.6)) * Math.min(1, dt / 12); g.yOnce = u.yakit; } g.akis = g.akis || 2.6; if (!u.yerde) g.enG = Math.max(g.enG, u.nz);
      g.m0 = Math.max(g.m0, m); if (!u.yerde) g.dik0 = Math.max(0, -u.v[1]); if (u.yerde && !g.degdi) { g.degdi = true; g.dik = u.temasDik !== undefined ? u.temasDik : g.dik0; } else if (u.yerde && u.temasDik > g.dik) g.dik = u.temasDik;
      var sn = g.akis > 0.2 ? u.yakit / g.akis : 999; g.oran = kis(1 - m / Math.max(1, g.m0), 0, 1); g.alt = g.t < 4 ? "Motor, sol kanat hasarlı" : g.t < 7 ? "Yakıt sızıyor" : u.yerde ? "Frene bas: dur" : (u.yakit <= 0 ? "Yakıt bitti" : "Yakıt " + (sn >= 90 ? Math.round(sn / 60) + " dakika" : Math.round(sn / 10) * 10 + " saniye") + " yeter"); /* pistin uzakligi yalniz ortadaki inis isaretinde yazar: iki ayri olcu iki ayri sayi gosteriyordu */
      g.yaz = g.t < 3 ? "Motor, sol kanat hasarlı: piste dön" : g.t < 6.5 ? "Piste dön: yumuşak dön, kanat yaralı" : "";   /* sonrasini inis rehberi soyler */
      if (u.yerde && !u.kirik && !u.kaza && V < DA.durus) { g.bitti = g.sag = true; g.pistte = !u.toprak; g.olay.push({ tur: "bitti" }); } return g; },
    yildiz: function (g) { return !g.pistte ? 1 : g.dik < DA.yumusak ? 3 : g.dik < DA.iyi ? 2 : 1; },
    neden: function (g, u, G) {
      if (g.sag) return (g.pistte ? "Piste" : "Pistin dışına") + (g.dik < DA.yumusak ? " tüy gibi" : g.dik < DA.iyi ? " yumuşak" : " sert") + " kondun: saniyede " + ond(g.dik) + " metre."; if (kok.DUNYA && kok.DUNYA.AL && kok.DUNYA.AL.on) return carpti(u, G); if (u.kopuk && !u.kirik) return "Sert döndün, yaralı kanat koptu: daha yumuşak dön."; if (u.yakit <= 0) return "Yakıt yolda bitti: piste daha düz git.";
      if (u.kaza && u.kaza !== "yere") return carpti(u, G); if (u.hp && u.hp.yangin > 0) return "Motor yandı: alev görünce gazı kes."; if (u.kirikNe === "takimsiz") return "Tekerlekler kapalıydı: inmeden önce aç."; if (u.kirikNe === "su" || u.suda) return "Denize indin: pistin çizgisine daha erken gir."; if (u.kirikNe === "toprak") return "Pistin dışına indin: son yolda ortala."; if (u.kirikNe === "yatik") return "Yana yatık kondun: önce kanatları düzelt."; if (u.kirikNe === "burun") return "Burnun önce değdi: son anda hafif kaldır.";
      if (u.kirik) return "Çok sert kondun: yere yakın burnu kaldır."; if (u.kaza) return carpti(u, G); return "Uçağı bıraktın: pist hâlâ seni bekliyor."; } };

  /* eski sonuc kutusu icin iki yazi (yeni arayuz SEFER.sonuc()'u kullanir) */
  function bitis(g, u) { yokla(); var s = son || {}, L = g.tur === "yaris" && kok.YARIS ? kok.YARIS.sonuc(g).satir.concat([s.neden || ""]) : [s.neden || ""]; if (s.rutbe) L.push(s.rutbe); if (s.sonraki) L.push("Sıradaki: " + s.sonraki.ad + ". " + s.sonraki.neden + "."); return { baslik: s.baslik || "Uçuş bitti", satir: L.filter(Boolean) }; }
  try { if (kok.addEventListener) { kok.addEventListener("pagehide", ayrildi); kok.addEventListener("storage", function (e) { if (e.key === AD && K) esle(); }); kok.addEventListener("hashchange", function () { baglanti(); }); } } catch (e) { /* olsun */ }

  kok.DONUS = DONUS;
  kok.SEFER = { A: A, GOREV: GOREV, SIRA: SIRA, RUTBE: RUTBE, sonraki: sonraki, bitti: bitti, defter: defter, sonuc: function () { yokla(); return son; }, bitis: bitis, kare: kare, tur: function () { ac(); esle(); return K.tur; }, ipucu: function () { return kok.ILKDERS ? kok.ILKDERS.ipucu() : ""; }, dersGoruldu: function (y) { var k = ac(); if (y) { k.ders = 1; yaz(); } return !!k.ders; }, yarisBas: yarisBas, baglanti: baglanti, cagri: function () { return cagri && !cagri.bitti ? cagri : null; }, isim: isim, paylas: paylas, /* 0 acik, 1 izsiz, 2 kapali */ hayaletAyar: function (n) { var k = ac(); if (n !== undefined) { k.hayalet = kis(n | 0, 0, 2); yaz(); } return k.hayalet; }, kayitBozuk: function () { ac(); return bozuk; }, _sifirla: function () { K = W = son = cagri = ham = T = null; bozuk = false; } };
})(typeof window !== "undefined" ? window : this);
