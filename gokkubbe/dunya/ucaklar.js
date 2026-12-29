/* OYUNCUNUN UCAGI (DOM'suz, sinanabilir): dort kart, secim, govde kurma, uzaklik kademesi ve ucus cekirdeginin tipe gore yonlendirilmesi. window.UCAKLAR
   index.html'de ucus, f4, typhoon, hareket, nisan, kumanda ve inis betiklerinden SONRA yuklenir.
   F-16'nin yolu hic degismez: u.tip yoksa sarilan islevler asil isleve aynen gider (olcum/3/ayni.mjs: bayt bayt ayni). Yayimlanmis sayilarin kaynagi SAYI'da, sayinin yaninda; kaynagi olmayan "veri yok". */
(function (kok) {
  "use strict";
  var AD = "canoyun_dunya_ucak", YOK = "veri yok", F = kok.UCUS;
  /* kaynaklar: ARASTIRMA-F16-FIZIK-23ARA.md (GE ve USAF sayfalari), NASA TM-2003-212145, NASA TP-1538, sldinfo EF_TecGuide 2013, FlightGear typhoon-yasim.xml ve f4-set.xml */
  var SAYI = {
    f16: { boy: [15.03, "m", "USAF bilgi sayfası"], aciklik: [9.144, "m", "NASA TP-1538 (30 ft; uç füze rayları hariç)"], alan: [27.87, "m²", "NASA TP-1538"], kutle: [8936, "kg boş", "Shaw Hava Üssü (USAF) künyesi, 19.700 lb; öteki yayınlar 18.238 ve 18.725 lb. Uçuş modelinde pilot ve topla 9.000 kg"], kuru: [76.3, "kN", "GE F110-GE-129"], art: [129, "kN", "GE F110-GE-129"], g: [9, "g", "USAF bilgi sayfası"], don: [21.9, "saniye", "hız kaybetmeden tam dönüş; bu oyunun uçuş modelinde ölçüldü, yarım yakıt"], yuv: [1.4, "saniye", "bu oyunun uçuş modelinde ölçüldü, yarım yakıt"] },
    f4: { boy: [19.2, "m", "USAF Müzesi, F-4 (63 ft)"], aciklik: [11.71, "m", "NASA TM-2003-212145"], alan: [50.01, "m²", "NASA TM-2003-212145"], kutle: [13757, "kg boş", "boş 30.328 lb, FGAddon F-4 uçuş dosyası (Wikipedia'ya dayanır); dolu 38.924 lb NASA TM-2003-212145"], kuru: [105.9, "kN", "2 × 11.905 lb, FGAddon F-4 uçuş dosyası (Wikipedia'ya dayanır)"], art: [158.8, "kN", "2 × 17.845 lb, FGAddon F-4 uçuş dosyası (Wikipedia'ya dayanır)"], g: [7.5, "g (tahmin)", "oyun kararı; yayımlanmış sınır: veri yok"], don: [27.9, "saniye", "hız kaybetmeden tam dönüş; bu oyunun uçuş modelinde ölçüldü, yarım yakıt"], yuv: [3.2, "saniye", "bu oyunun uçuş modelinde ölçüldü, yarım yakıt"] },
    typhoon: { boy: [15.96, "m", "sldinfo EF_TecGuide 2013"], aciklik: [10.95, "m", "sldinfo EF_TecGuide 2013"], alan: [51.2, "m²", "sldinfo EF_TecGuide 2013"], kutle: [11150, "kg boş", "typhoon-yasim.xml, 24.581 lb (rehber 11.000 kg)"], kuru: [120, "kN", "2 × 13.490 lb, typhoon-yasim.xml (rehber 60 kN sınıfı)"], art: [180, "kN", "2 × 20.230 lb, typhoon-yasim.xml (rehber 90 kN sınıfı)"], g: [9, "g", "sldinfo EF_TecGuide 2013"], don: [21.2, "saniye", "hız kaybetmeden tam dönüş; bu oyunun uçuş modelinde ölçüldü, yarım yakıt"], yuv: [2, "saniye", "bu oyunun uçuş modelinde ölçüldü, yarım yakıt"] },
    gripen: { boy: [14.1, "m", "aerospaceweb.org, JAS 39A"], aciklik: [8.4, "m", "aerospaceweb.org"], alan: [30, "m²", "globalmilitary.net (aerospaceweb.org 25,54 der)"], kutle: [6620, "kg boş", "aerospaceweb.org, JAS 39A, 14.600 lb"], kuru: [54, "kN", "aerospaceweb.org"], art: [80.5, "kN", "aerospaceweb.org"], g: [9, "g", "aerospaceweb.org"], don: [26.2, "saniye", "hız kaybetmeden tam dönüş; bu oyunun uçuş modelinde ölçüldü, yarım yakıt"], yuv: [2, "saniye", "bu oyunun uçuş modelinde ölçüldü, yarım yakıt"] }
  };
  /* veri: "ölçülü" yalniz kuvvet tablosu VE motoru kendi olcumunden gelen ucak. F-4'un kuvvet tablosu NASA olcumu ama itki egrisi, yakit akisi, g ve yatis siniri tahmin: "yaklaşık" */
  var K = [
    { ad: "f16", tip: "f16", baslik: "F-16", veri: "ölçülü", kokpit: true, soz: "Hafif ve çevik. En hızlı o yuvarlanır." },
    { ad: "f16_gosteri", tip: "f16", baslik: "F-16 gösteri boyası", veri: "ölçülü", kokpit: true, boya: "boya_g", soz: "Aynı F-16, kırmızı beyaz boya. Uçuşu birebir aynıdır." },
    { ad: "f4", tip: "f4", baslik: "F-4 Phantom", veri: "yaklaşık", kokpit: true, soz: "Ağır, iki motorlu. Yatışı yavaş, geniş döner: dönmeden önce hızını topla." },
    { ad: "typhoon", tip: "typhoon", baslik: "Eurofighter Typhoon", veri: "yaklaşık", kokpit: true, soz: "Büyük kanatlı, çok güçlü. Yavaş uçarken F-16'dan daha dar döner." },
    { ad: "gripen", tip: "gripen", baslik: "JAS 39 Gripen", veri: "yaklaşık", kokpit: true, soz: "Küçük ve hafif, tek motorlu. F-16'dan daha yavaş uçarken de havada kalır." }
  ];
  var KA = {}; K.forEach(function (k) { KA[k.ad] = k; });
  /* izlerin, alevin, fuzelerin govdedeki yeri (m; sag +x, yukari +y, arka +z). F-16 degerleri dunya.js'te yazili olanlarin aynisi */
  var YER = {
    f16: { alev: [[0, 0, 6.24]], ucu: [4.72, 0, 2.6], iz: [0, .1, 26], duman: [0, -.2, 7.5], far: [0, -1.25, -3.3], teker: [1.17, -1.8, 1.1], yangin: [0, .2, 4], kam: 1, kamI: 1 },
    f4: { alev: [[-.60, -0.35, 4.03], [.60, -0.35, 4.03]], ucu: [5.8, -.17, 4.2], iz: [0, -.2, 24], duman: [0, -.5, 5.6], far: [0, -1.58, -6.2], teker: [2.75, -2.18, 1.2], yangin: [0, -.1, 3], kam: 1.30, kamI: 1.42 },
    typhoon: { alev: [[-.54, .10, 5.95], [.54, .10, 5.95]], ucu: [5.42, -.32, 3.1], iz: [0, .1, 26], duman: [0, -.2, 7], far: [0, -1.2, -4.0], teker: [2.03, -1.8, .63], yangin: [0, .1, 3.5], kam: 1.15, kamI: 1.15 },
    gripen: { alev: [[0, .045, 5.26]], ucu: [4.0, -.13, 2.9], iz: [0, .05, 24], duman: [0, -.1, 6.4], far: [0, -1.2, -4.3], teker: [1.134, -1.92, .61], yangin: [0, .1, 3.2], kam: .95, kamI: 1 }
  };
  function kart(ad) { return KA[ad] || KA.f16; }
  /* KABUL: on iki maddelik kabulu gecenler. Gecmeyen ucak yayinda menude gorunmez ve eski kayittan da secilmez */
  var KABUL = { f16: 1, f16_gosteri: 1, f4: 1, typhoon: 1, gripen: 1 }, HEPSI = false; try { HEPSI = /[?&]ucaklar=hepsi/.test(kok.location.search); } catch (e) { HEPSI = false; }
  function uculur(k) { return !!(F && F.TIP[k.tip]) && (HEPSI || !!KABUL[k.ad]); }
  function liste() { return K.filter(function (k) { return HEPSI || KABUL[k.ad]; }).map(function (k) { return { ad: k.ad, baslik: k.baslik, veri: k.veri, uculur: uculur(k), kokpit: !!k.kokpit, soz: k.soz, not: "Uçuş verisi: " + k.veri, sayilar: SAYI[k.tip] }; }); }
  var bellek = null;
  function secili() { var a = bellek; if (a === null) { try { a = kok.localStorage.getItem(AD); } catch (e) { a = null; } } return KA[a] && uculur(KA[a]) ? a : "f16"; }
  function sec(ad) { var a = KA[ad] && uculur(KA[ad]) ? ad : "f16"; bellek = a; try { kok.localStorage.setItem(AD, a); } catch (e) { /* kayit kapaliysa bu oturumda hatirlanir */ } if (kok.UCAKLAR.degisti) kok.UCAKLAR.degisti(a); return a; }
  function tip(ad) { var t = kart(ad || secili()).tip; return t === "f16" ? undefined : t; }
  function yer(ad) { return YER[kart(ad || secili()).tip]; }
  /* takip kamerasinin uzakligi F-16'ninkinin kac kati: buyuk ucak ekrani kaplamasin, kuyrugu nisana degmesin (olcum/3/kamera.mjs). ink: inis kamerasina gecis payi 0-1 */
  function kam(ad, ink) { var y = yer(ad); return y.kam + (y.kamI - y.kam) * (ink || 0); }
  /* rakip govdesinin yerleri: F govde nesnesi; F.ad yoksa F-16 */
  function yerG(F) { return YER[F && YER[F.ad] ? F.ad : "f16"]; }
  function ucak(ad) { return F.TIP[kart(ad || secili()).tip].UCAK; }
  /* GOVDE: yalniz secilen ucagin dosyasi iner. o: { az, f16Kur, dusmanKur } (dunya.js'in elindeki islevler). Ag hatasinda F-16'ya doner */
  function kur(ad, o) {
    var k = kart(ad || secili()), f16 = function () { return o.f16Kur(k.boya ? { az: o.az, boya: k.boya } : { az: o.az }); }, adla = function (a) { return function (F) { F.ucAd = a; return F; }; };
    if (k.boya) return f16().catch(function () { return o.f16Kur({ az: o.az }); }).then(adla(k.ad)); if (k.tip === "f16") return f16().then(adla(k.ad));
    return o.dusmanKur(k.tip, { oyuncu: true, az: o.az }).then(adla(k.ad), function () { bellek = "f16"; return o.f16Kur({ az: o.az }).then(adla("f16")); });
  }
  /* ucusun baslangici: secilen ucagin tipi; pistte baslayan ucagin tekeri yere tam oturur (kayitli yukseklik F-16'nin). F-16'da o'nun aynisi doner */
  function bas(o, ad) { var t = tip(ad), b = {}, x; for (x in o) b[x] = o[x]; b.poz = o.poz.slice(); if (t) { b.tip = t; if (o.yerde) b.poz[1] += F.TIP[t].UCAK.takimBoy - F.TIP.f16.UCAK.takimBoy; } return b; }
  /* yaklasma hizi (m/sn): durma hizinin 1,3 kati (olcum/3/fark.mjs, tekerlek acik, yarim yakit), agirligin karekokuyle degisir. F-16'da eski kural aynen: kolay 0 (inis.js kendi 80'ini kullanir), gercek hucumHiz */
  var INV = { f4: [81, 15706], typhoon: [77, 13070], gripen: [75, 7755] };
  function inisHizi(u, kolay) { var t = u && u.tip, A = F.TIP[t || "f16"].UCAK, v = INV[t]; return v ? v[0] * Math.sqrt((A.kutleBos + u.yakit) / v[1]) : kolay ? 0 : kok.INIS.hucumHiz(A.kutleBos + u.yakit); }

  /* ---- UCUS CEKIRDEGI: kumanda, nisan ve hareket sinirlari F.UCAK'tan cagri aninda okur; F.gazTut hep F-16'nindi. Baska tipte cagri suresince o tipin sayilari gorunur, sonra geri konur. Rakip (savas.js) etkilenmez */
  /* nisanin ucaga gore payi: agir ucak daha gec doner, kol daha erken geri alinir. F-16 icin yazili degil: onun sayilari nisan.js'te, degismez. Olcum: olcum/3/nisan.mjs */
  var NIS = { f4: { kp: 1.4, on: .7 }, typhoon: { kp: 1.4, on: .7 }, gripen: { kp: 1.4, on: .7 } };
  if (F && !F.ucakYon) {
    F.ucakYon = true; var u16 = F.UCAK, gt = F.gazTut;
    F.gazTut = function (u) { return u && u.tip && F.TIP[u.tip] ? F.TIP[u.tip].gazTut(u) : gt.apply(this, arguments); };
    var sar = function (M, ad, no) { if (!M || !M[ad]) return; var f = M[ad]; M[ad] = function () { var u = arguments[no], T = u && u.tip && F.TIP[u.tip]; if (!T) return f.apply(this, arguments); var once = F.UCAK; F.UCAK = T.UCAK; var A = kok.NISAN && kok.NISAN.A, n = NIS[u.tip], x, e = {}; if (A && n) for (x in n) { e[x] = A[x]; A[x] = n[x]; } try { return f.apply(this, arguments); } finally { F.UCAK = once; for (x in e) A[x] = e[x]; } }; };
    sar(kok.KUMANDA, "uygula", 1); sar(kok.KUMANDA, "tahmin", 0); sar(kok.HAREKET, "adim", 1); sar(kok.HAREKET, "neden", 1); sar(kok.HAREKET, "basla", 1); sar(kok.NISAN, "uc", 1);
    F.UCAK = u16;
  }

  /* ---- UZAKLIK KADEMESI: 1.200 m otesinde hafif govde. Gecis yeri 100 m paylidir, sinirda titremez. F: f16Kur ya da dusmanKur ciktisi; o.hafifKur: dusman.js'ten */
  var UZAK = 1200, istek = {};
  function kademe(Fg, uzaklik, o) {
    if (!Fg || !Fg.grup) return false; var h = Fg.uzakG, ac = uzaklik > UZAK - (Fg.uzakAc ? 100 : 0);
    if (ac && !h && !Fg.uzakI && o && o.hafifKur) { Fg.uzakI = true; var ad = Fg.ad || "f16"; (istek[ad + !!o.az] || (istek[ad + !!o.az] = o.hafifKur(ad, { az: o.az }))).then(function (g) { Fg.uzakG = g.clone(); Fg.uzakG.visible = false; if (Fg.grup.parent) Fg.grup.parent.add(Fg.uzakG); }).catch(function () { delete istek[ad + !!o.az]; Fg.uzakI = false; }); }
    var P = Fg.grup.parent; if (P && P.uzakSon && P.uzakSon !== h) P.uzakSon.visible = false; if (P && h) P.uzakSon = h;   /* rakip baska govdeye gecince eskisinin hafifi kalmasin */
    ac = !!(ac && h && !(o && o.tam)); if (h) { if (h.parent !== Fg.grup.parent && Fg.grup.parent) Fg.grup.parent.add(h); h.visible = ac && Fg.uzakGor !== false; } Fg.grup.visible = !ac; Fg.uzakAc = ac; return ac;
  }
  kok.UCAKLAR = { AD: AD, KOKPITSIZ: "Bu uçağın kokpiti hazır değil", bas: bas, inisHizi: inisHizi, degisti: null, SAYI: SAYI, YOK: YOK, UZAK: UZAK, liste: liste, secili: secili, sec: sec, tip: tip, yer: yer, yerG: yerG, kam: kam, ucak: ucak, kart: function (ad) { var a = ad || secili(); return liste().filter(function (k) { return k.ad === a; })[0] || liste()[0]; }, kur: kur, kademe: kademe, NIS: NIS };
})(typeof window !== "undefined" ? window : this);
