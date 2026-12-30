/* SOZLER (DOM'suz, sinanabilir): ekrana cikan butun sozler tek yerde. Oyunun uzun ipucu cumlesini tek emre cevirir: en cok 4 sozcuk + tek tus + istenirse sayi.
   Tus, cumledeki eski harfe gore degil, o anda KODUN YAPTIGINA gore yazilir (dunya.js girdi): nisan acikken W hizlanir, S yavaslatir. Pistte, tekerler acikken, egitimde, gosteride ve gercek ucusta W ve S burnu oynatir;
   orada gazi fare tekerlegi verir (dunya.js "wheel"), bu her durumda dogrudur.
   Kullanim: SOZ.emir(cumle, {dok, nisan, tuzak}) -> {y: yazi, t: tus yazisi, ne: tusun isi, n: sayi, tur: "tehlike" | "is" | "iyi" | "zafer" | "bilgi"} ; sinama: bir-sifir/olcum/6/soz6.mjs */
(function (kok) {
  "use strict";
  /* KUMANDA EKIBI nisani Gercek ucusta da acinca bu satir "" yapilir, ayarlardaki uyari kalkar */
  var NISAN_GERCEK = "";
  /* KUMANDA EKIBI W ve S'yi pistte, egitimde ve gercek ucusta da gaza baglarsa bu satir true yapilir: butun tus yazilari birlikte duzelir */
  var tekDuz = function () { try { return !!window.DUNYA.tekDuz(); } catch (e) { return false; } };

  /* ---- tuslar ---- */
  function klv() { try { return window.DUNYA.KL.kum === "klavye"; } catch (e) { return false; } }
  function ok(y) { return y ? "↑" : "↓"; }
  function tus(ne, d) {
    if (ne && klv() && !(d && d.dok)) { var trs = window.DUNYA.KL.ters, kt = { burunYukari: ok(!trs), burunAsagi: ok(trs), fare: "Oklar", ates: "Boşluk", fuze: "F", sol: "←", sag: "→", yana: "← / →" }[ne]; if (kt) return kt; }
    if (!ne) return ""; d = d || {}; if (d.dok) return ""; var ws = d.nisan || tekDuz();
    switch (ne) {
      case "gaz": return ws ? "W" : "Fare tekerleği ↑"; case "yavas": return ws ? "S" : "Fare tekerleği ↓"; case "hiz": return ws ? "W / S" : "Fare tekerleği"; case "ates": return "Sol tık"; case "fuze": return "Sağ tık"; case "tuzak": return d.nisan ? "E" : "B";
      case "sert": return d.nisan ? "Q" : "A / D"; case "burunYukari": return ws ? "" : "S"; case "burunAsagi": return ws ? "" : "W"; case "sol": return "A"; case "sag": return "D"; case "yana": return "A / D";
      case "teker": return "U"; case "motor": return "Z"; case "toparla": return "T"; case "atla": return "J"; case "onar": return "O"; case "bak": return "C"; case "bomba": return "Boşluk"; case "fare": return "Fare";
    } return "";
  }
  /* telefonda tusun yerine ilgili dugme parlar */
  var DUGME = { gaz: "gazTut", yavas: "gazTut", ates: "atesTus", bomba: "atesTus", fuze: "fuzeTus", tuzak: "tuzakTus", teker: "isTus", motor: "isTus", toparla: "isTus", atla: "isTus", onar: "isTus", akro: "harTus" };

  var T = "tehlike", I = "is", Y = "iyi", B = "bilgi", SN = /(?:· |: )(\d+)(?: sn)?$/;
  var son = function (m, r) { var k = r.exec(m); return k ? k[1] : ""; };
  /* [cumle, kisa soz, tusun isi, tur, sayi] ; ilk tutan gecerlidir */
  var K = [
    /* tehlike */
    [/^ÇEK/, "Yukarı çek", "burunYukari", T],
    [/^Vuruldun.*(J:|Atla)/, "Paraşütle atla", "atla", T], [/^Vuruldun/, "Vuruldun", "", T],
    [/^ŞİMDİ Q/, "Şimdi sert dön", "sert", T, SN], [/^ŞİMDİ (B|tuzak)/, "Şimdi tuzak at", "tuzak", T, SN], [/^ŞİMDİ sert/, "Şimdi sert dön", "sert", T, SN],
    [/^Füze geliyor! (E|B|Tuzak)/, "Füze! Tuzak at", "tuzak", T, SN], [/^Füze geliyor! Q/, "Füze! Sert dön", "sert", T, SN], [/^Füze geliyor/, "Yaklaşınca sert dön", "sert", T, SN],
    [/yükseliyor ·/, "Uçak kendisi yükseliyor", "", T], [/^Dalıştan çık/, "Dalıştan çık", "burunYukari", T], [/^(Suya|Yere) yaklaşıyorsun/, function (m, k) { return k[1] + " yakınsın, yüksel"; }, "burunYukari", T],
    [/(ateş ediyor|vuruyor)! (Sağa|Sola) sert dön/, function (m, k) { return k[2] + " sert dön"; }, "", T],
    [/^Arkanda! Sert dön/, "Arkanda! Sert dön", "sert", T], [/^Füze vurdu/, "Uçağın hasarlı", "", T], [/^Hızlı alçalıyorsun/, "Burnu kaldır", "burunYukari", T],
    [/^Alçal: radar/, "Alçal, radar görüyor", "", T, SN], [/^Kanat yetmiyor/, "Kanat yetmiyor, hızlan", "gaz", T], [/^Motor yanıyor/, "Motor yanıyor, yavaşla", "yavas", T], [/^Kanadın yarısı/, "Kanadın yarısı koptu", "", T], [/^Motor durdu/, "Motor durdu, süzül", "", T],
    [/^Çok yavaş: burnu/, "Çok yavaşsın, hızlan", "gaz", T], [/^İHA sana çarptı/, "İHA sana çarptı", "", T], [/İHA sana geliyor/, null, "", T], [/^Denizden ateş/, "Denizden ateş ediliyor", "", T], [/^Gövde yere sürttü/, "Burnu kaldır", "burunYukari", T],
    [/^Yakıt bitti/, "Yakıt bitti, süzül", "", T], [/^Yakıt (bitiyor|hızla)/, "Yakıt azaldı, piste dön", "", T], [/^Yakıt azaldı/, "Yakıt azaldı, yavaşla", "yavas", I], [/^(?:Füzen ve mermin|Cephane) bitti/, "Cephane bitti, piste dön", "", I],
    [/^Görüşün kararıyor/, "Dönüşü gevşet", "", I],
    /* motor, kalkis */
    [/^Gaz ver$/, "Gaz ver", "gaz", I], [/^Erken gaz/, "Motoru yeniden çalıştır", "motor", I], [/otoru çalıştır/, "Motoru çalıştır", "motor", I], [/^Motor dönüyor/, "Motor dönüyor, bekle", "", B, /(%\d+)/], [/^Motor canlanıyor/, "Motor canlanıyor, bekle", "", B, /(%\d+)/], [/motor ateşlensin/, "Gaz ver", "gaz", I], [/^Motor hazır/, "Tam gaz ver", "gaz", I],
    [/^(Shift: hızlan, X: yavaşla|W \/ S: hızlan)/, "Hızlan ya da yavaşla", "hiz", I], [/^(Shift: hızlan|Hızlan) ·/, "Hızlan", "gaz", I, /· (.+?)(?: km\/sa)?$/], [/^(?:S|Yukarı ok|Aşağı ok|Fareyi ileri it|Fareyi geri çek|Sol çubuğu ileri it|Sol çubuğu geri çek): burnu kaldır|^Parmağını (yukarı|aşağı) çek: burnu kaldır/, function (m, k) { return k[1] ? "Parmağını " + k[1] + " çek" : "Burnu kaldır"; }, "burunYukari", I],
    [/ekerlekleri topla/, "Tekerlekleri topla", "teker", I], [/^Burnu hafif yukarıda/, "Burnu hafif yukarıda tut", "", I], [/önce 400 metreye/, "400 metreye tırman", "", I], [/^Yavaşça tırman/, "Yavaşça tırman", "", I], [/^Kalkış yardımı/, "Kalkış yardımı açık", "", B], [/^Kanatları düzelt/, "Kanatları düzelt", "yana", I],
    [/toparla|^Toparla/, "Uçağı toparla", "toparla", I], [/^Toparlanıyor|^Uçak toparlanıyor/, "Uçak toparlanıyor", "", B], [/T'ye bas|Toparla'ya bas/, "Uçağı toparla", "toparla", I],
    /* onarim, yer */
    [/^Uçağın onarıldı/, "Onarıldı", "", Y], [/hasarlı: piste dön/, "Hasarlısın, piste dön", "", T], [/^Uçak onarıldı/, "Onarıldı, gaz ver", "gaz", Y], [/onar/i, "Uçağı onar", "onar", I], [/^Gövde üstünde/, "Gövde üstünde kayıyorsun", "", B], [/^Pist dışı/, "Pistin dışındasın", "", B],
    [/Haritanın kenarı: uçak/, "Uçak geri dönüyor", "", B], [/Haritanın kenarı/, "Harita bitti, geri dön", "", I],
    /* savas */
    [/^Füze düğmesine/, "Füze düğmesine bas", "fuze", I], [/^Ateş düğmesine/, "Ateş düğmesine bas", "ates", I], [/^Yana (çek|yatır|yat ve çek): (füzeden )?kaç/, function (m, k) { return k[1] === "çek" ? "Yana çek, kaç" : k[1] === "yatır" ? "Yana yatır, kaç" : "Yana yat, çek"; }, "", T], [/^Sağdaki çubuk/, "Sağdaki çubuk: hız", "gaz", I],
    /* once nisan: tus degil fare. Artı halkaya girince oyun "ŞİMDİ ateş et" der, o zaman tus yazar */ [/^Artıyı sarı/, "Artıyı halkaya getir", "fare", I], [/^ŞİMDİ ateş/, "Ateş et", "ates", I], [/^Kilitlendi|^Kilit var( ·|: füze)/, "Kilitlendi, füze at", "fuze", I], [/^Kilit var: yaklaş/, "Kilit var, yaklaş", "", I], [/^Kilit var: arkasına/, "Kilit var, arkasına geç", "", I], [/^Kilit yok/, "Kilit yok, önüne al", "", I], [/^Kilitleniyor/, "Kilitleniyor, önünde tut", "", I],
    [/^Füze yolda/, "Füze yolda", "", B, SN], [/^Füze bitti/, "Füze bitti, top kullan", "ates", I], [/^Mermi bitti/, "Mermi bitti, füze kullan", "fuze", I], [/^\d+ metrenin altında kal/, function (m) { return m; }, "", I], [/^Düşmanı önüne al/, "Düşmanı önüne al", "", I], [/^Parmağını yana çek: uçak/, "Parmağını yana çek, dön", "fare", I], [/^Telefonu yana yatır/, "Telefonu yana yatır, dön", "", I], [/^Fareyle hedefi|^Ok tuşlarıyla hedefi|^Ok tuşlarıyla hedefi|^Ok tuşlarıyla hedefi|^Parmağınla hedefe/, "Hedefe dön", "fare", I], [/^Vurdun/, "Düşman düştü", "", "zafer"],
    [/^Uzakta kaldın/, "Uzakta kaldın, hızlan", "gaz", I], [/^Çok hızlısın/, "Çok hızlısın, yavaşla", "yavas", I], [/^Yavaşladın|^Çok yavaşladın|^Çok yavaş: /, "Çok yavaşsın, hızlan", "gaz", I], [/^Hızın düştü/, "Dönüşü geniş tut", "", I],
    [/^(Sağa|Sola) yat: işaret/, function (m, k) { return k[1] + " yat"; }, function (m, k) { return k[1] === "Sağa" ? "sag" : "sol"; }, I], [/^Şimdi çek/, "Şimdi çek", "burunYukari", I], [/^İşarete dön|[:,] işarete dön/, "İşarete dön", "", I], [/^Düşmanı bul/, "İşareti izle", "", I], [/^Isı tuzağıyla kurtuldu/, "Düşman tuzakla kurtuldu", "", B],
    [/^Füze ısı tuzağına kandı|^Füzeden kaçtın/, "Füzeden kurtuldun", "", Y], [/^Isı tuzağı bitti/, "Isı tuzağı bitti", "", B],
    [/^(?:Telsiz, )?(Gölge|Pençe|Demir|Atmaca|Doğan|Kartal): (.+)$/, function (m, k) { return k[1] + ": " + k[2]; }, "", B],   /* hatirlayan rakip (ani.js): sozu kesilmez */
    [/^Telsiz: (\S+) (.+) yaklaşıyor/, function (m, k) { return (k[1] === "füze" ? "Füze " : "İHA ") + k[2].charAt(0).toLocaleLowerCase("tr") + k[2].slice(1) + " yaklaşıyor"; }, "", B], [/^(.+) ulaştı: savunma %?(\d+)/, function (m, k) { return k[1] + " ulaştı"; }, "", T, function (m, k) { return "%" + k[2]; }],
    [/^Pilot kaçmak/, "Pilot kaçmak üzere", "", I, /(\d+)/], [/^Kaçıyor/, "Kaçıyor! Son atış", "", I], [/^(\d+)\. düşman geliyor: ([^ ]+)(.*yaklaşık)?/, function (m, k) { return k[1] + ". düşman geliyor"; }, "", B, function (m, k) { return k[2] + (k[3] ? " · yaklaşık" : ""); }],
    /* dalga basliklari (akin.js) */
    [/İHA'ları köprüden/, "İHA'ları düşür", "", I], [/^Seyir füzesi/, "Seyir füzesine yetiş", "", I], [/^Düşman uçağı: arkana/, "Düşman uçağını düşür", "", I], [/^Sürü ve koruma/, "Sürü ve koruma uçağı", "", I], [/^Temiz/, "Temiz! Cephane yenilendi", "", Y],
    /* inis */
    [/^Yan rüzgâr: (D |parmağını sağa)/, "Yan rüzgâr: ortada tut", "sag", I], [/^Yan rüzgâr: (A |parmağını sola)/, "Yan rüzgâr: ortada tut", "sol", I], [/^Yan rüzgâr: çubukla/, "Yan rüzgâr: çubukla ortada tut", "", I],
    [/^(X: fren|Gazı kes: fren|Fren yap)/, "Fren yap", "yavas", I], [/^Burnu biraz indir/, "Burnu biraz indir", "burunAsagi", I], [/^(X: yavaşla|Yavaşla) ·/, "Yavaşla", "yavas", I, /· (.+?)(?: km\/sa)?$/], [/^Dönerek yavaşla/, "Dönerek yavaşla", "", I, /· (.+?)(?: km\/sa)?$/], [/ekerlekleri aç$/, "Tekerlekleri aç", "teker", I],
    [/yeniden gel$/, "İşareti izle, yeniden gel", "", I], [/^Önce uzaklaş/, "Önce uzaklaş", "", I], [/^Piste dön/, "Piste dön", "", I], [/^Böyle kal/, "Böyle kal", "", Y], [/^Pist (sağda|solda)/, function (m, k) { return "Pist " + k[1]; }, "", I], [/^Yüksektesin/, "Yüksektesin, alçal", "", I], [/^Alçaktasın/, "Alçaktasın, yüksel", "", I], [/^İyi gidiyor/, "İyi, böyle devam", "", Y],
    /* Bogaz gecisi, serbest ucus, yaris */
    [/^(Birinci|İkinci|Üçüncü) köprü: altından/, "Köprünün altından geç", "", I], [/^(Üstünden|Köprünün üstünden) geçtin/, "Üstünden geçtin", "", B, function (m) { return "+" + son(m, /(\d+) saniye/) + " sn"; }], [/^(Köprüyü|Kapıyı) kaçırdın/, function (m, k) { return k[1] + " kaçırdın"; }, "", B, function (m) { return "+" + son(m, /(\d+) saniye/) + " sn"; }],
    [/^Serbest uçuş/, "İstediğin yere uç", "", I], [/^Düz bir yer/, "Düz yer bul, in", "", I], [/^Denizin 40/, "Denize yakın uç", "", I, function () { return "40 metre"; }], [/^(.+) tamam: (\d+\/\d+)/, function (m, k) { return k[1] + " tamam"; }, "", Y, function (m, k) { return k[2]; }],
    [/^(.+) ile yarışıyorsun/, function (m, k) { return k[1] + "'ı geç"; }, "", I], [/^En iyi uçuşun/, "En iyi uçuşunu geç", "", I], [/köprünün üstünden geç$/, "Köprünün üstünden geç", "", I], [/^Köprünün altından geç$/, "Köprünün altından geç", "", I], [/^Kapılardan sırayla/, "Kapılardan sırayla geç", "", I], [/^Süre başladı/, "Süre başladı", "", Y], [/^(.+) · ([\d,]+) saniye (öndesin|geridesin)/, function (m, k) { return k[1]; }, "", B, function (m, k) { return (k[3] === "öndesin" ? "−" : "+") + k[2]; }], [/^(.+) · başa baş/, function (m, k) { return k[1]; }, "", B, function () { return "başa baş"; }],
    /* gosteri */
    [/^Bu ".+" oldu, sıradaki: (.+)/, function (m, k) { return "Sıradaki: " + k[1]; }, "", B], [/^(.+): (\d+) puan/, function (m, k) { return k[1]; }, "", Y, function (m, k) { return "+" + k[2]; }], [/^(.+) olmadı, sıradakine/, function (m, k) { return k[1] + " olmadı"; }, "", B], [/^Halka yarım/, "Halka yarım kaldı", "", B], [/^Tur yarım/, "Tur yarım kaldı", "", B],
    [/^(.+?): .*R (?:basılı )?\+ (\S)/, function (m, k) { return k[1]; }, function (m, k) { return "=R + " + k[2]; }, I], [/^(.+?): Akrobasi düğmesine bas/, function (m, k) { return k[1]; }, "akro", I],
    /* deniz atisi */
    [/bombayı hazırla/, "Bombayı hazırla", "bomba", I], [/ırak!$/, "Bombayı bırak", "bomba", I], [/^(Çok yakın|Iskaladın): (.+)/, function (m, k) { return k[1]; }, "", B, function (m, k) { return k[2].replace(" metre", " m"); }], [/^Çok alçak(sın|tın): \d+ metrenin/, "Çok alçaksın, yüksel", "", I], [/^Yana kaydın/, "Uzaklaş, yeniden gel", "", I], [/^Uzaklaş: işareti/, "İşareti izle", "", I], [/^Hedefe dön/, "Hedefe dön", "", I], [/^Hazır · düz uç/, "Düz uç", "", I, SN], [/^Hazır · işareti/, "İşareti ortala", "", I],
    /* egitim */
    [/^Eğitmen uçağı (bozuyor|yükseltiyor)/, "Elini çek, bekle", "", I],
    [/^(Shift|Sağdaki çubuğu yukarı)/, "Hızlan", "gaz", I], [/^(X'e basılı|Çubuğu aşağı)/, "Yavaşla", "yavas", I], [/^(Sağa|Sola) (\d+)° yat/, function (m, k) { return k[1] + " yat"; }, function (m, k) { return k[1] === "Sağa" ? "sag" : "sol"; }, I, function (m, k) { return k[2] + "°"; }], [/^Çok yattın/, "Çok yattın, düzelt", "", I], [/^Alçalıyorsun: burnu/, "Burnu hafif kaldır", "burunYukari", I], [/^Güzel: böyle/, "Böyle devam et", "", Y], [/uçak düz gidiyor/, "Uçak düz gidiyor", "", Y],
    [/^A'ya basılı/, "Kanatları düzelt", "sol", I], [/^D'ye basılı/, "Kanatları düzelt", "sag", I], [/^W'ye bas/, "Burnu indir", "burunAsagi", I], [/^S'ye basılı/, "Burnu kaldır", "burunYukari", I], [/^Parmağını (sola|sağa|yukarı|aşağı) çek:/, function (m, k) { return "Parmağını " + k[1] + " çek"; }, "", I],
    /* hasar, haberler */
    [/^(Sol|Sağ) kanat çok zayıf/, function (m, k) { return k[1] + " kanat çok zayıf"; }, "", T], [/^Motor zaten/, "Motor zaten çalışıyor", "", B], [/^((?:Sol kanat|Sağ kanat|Kuyruk|Motor|Gövde) \S+)[: ]/, function (m, k) { return /^\S+ çok$|^\S+ \S+ çok$/.test(k[1]) ? m.split(":")[0] : k[1]; }, "", T], [/^Yangın söndü/, "Yangın söndü", "", Y],
    [/^Etrafına bak/, "Etrafına bak", "bak", B], [/^(Kolay|Gerçek) uçuş:/, function (m, k) { return k[1] + " uçuş"; }, "", B], [/^Paraşüt açık/, "Paraşüt açık, yön ver", "yana", I], [/önce tekerlekleri topla/i, "Tekerlekleri topla", "teker", I],
    [/^.+: (hızın az|çok alçaksın|düşman önünde değil)$/, function (m, k) { return k[1].charAt(0).toLocaleUpperCase("tr") + k[1].slice(1); }, "", B]
  ];
  var sozcuk = function (s) { return (s || "").trim().split(/\s+/).filter(function (x) { return /[0-9A-Za-zÇĞİÖŞÜçğıöşü]/.test(x); }).length; };
  function yaz(x, m, k) { return typeof x === "function" ? x(m, k) : x; }
  function kur(y, ne, tur, n, d) { ne = ne || ""; var t = ne.charAt(0) === "=" ? (d && d.dok ? "" : ne.slice(1)) : tus(ne, d); return { y: y, t: t, ne: ne.charAt(0) === "=" ? "akro" : ne, n: n || "", tur: tur, dugme: d && d.dok ? DUGME[ne.charAt(0) === "=" ? "akro" : ne] || "" : "" }; }
  function emir(m, d) {
    if (m && typeof m === "object") { var o = kur(m.yazi || m.y || "", "", m.tur || I, m.sayi || m.n || "", d); if (!(d && d.dok)) o.t = m.tus || m.t || ""; return o; }
    m = (m || "").trim(); if (!m) return null;
    for (var i = 0; i < K.length; i++) { var a = K[i], k = a[0].exec(m); if (!k) continue; var y = a[1] === null ? m : yaz(a[1], m, k), n = a[4] ? a[4] instanceof RegExp ? son(m, a[4]) : a[4](m, k) : ""; return kur(y.replace(/ \((sağ|sol)\)/, "").replace(/[!.:]$/, ""), yaz(a[2], m, k), a[3], n, d); }
    /* baska parcalardan gelen "TUS: soz" bicimi */
    var g = /^(Sol tık|Sağ tık|Boşluk|Fare(?: tekerleği)?|[A-Z](?: ?(?:\/|ya da|ve) ?[A-Z])?)(?: basılı)?\s*[:·]\s*(.+)$/.exec(m); if (g) { var r = kur(kirp(g[2].charAt(0).toLocaleUpperCase("tr") + g[2].slice(1)), "", I, "", d); if (!(d && d.dok)) r.t = g[1].replace(/ ?(ya da|ve) ?/, " / "); return r; }
    return kur(kirp(m), "", B, "", d);
  }
  /* tabloda olmayan cumle: ilk anlamli parca; hicbiri 4 sozcuge inmiyorsa oldugu gibi kalir (sinama yakalar) */
  function kirp(m) { m = m.replace(/ \((sağ|sol)\)/, "").replace(/[!.:]$/, ""); if (sozcuk(m) <= 4) return m; var P = m.split(/\s*[:·!]\s*/); for (var i = 0; i < P.length; i++) if (P[i] && sozcuk(P[i]) <= 4) return P[i]; return m; }

  /* kosedeki durum satiri (egitim, gorevler, Bogaz savunmasi): yalniz ne oldugunu soyler. "Sunu yap" diyen her parca atilir ya da duruma cevrilir; yapilacak isi emir soyler.
     Kural: alt(alt(x)) === alt(x), yoksa arayuz.js dinleyicisi durmaz (sinama: olcum/6/alt6.mjs) */
  var DURUM = [
    [/^(Elini çek, )?bekle$/i, "Eğitmen uçuruyor"], [/^(Uçak kanatlarını ve burnunu düzeltir|.*basarsan uçak kendi düzelir|Frene bas.*)$/, ""], [/^Füze gelirse .*/, "Bu düşman füze atar"],
    [/ · (?:X: |S: )?(?:yavaşla|gazı kıs), dar dön$/, " · çok hızlı"], [/ · (?:Shift: |W: )?(?:gaz ver|hızlan)$/, " · çok yavaş"], [/ · kanatları düzelt/, ""], [/(sola|sağa): öbür yana yat$/, "$1"],
    [/^Oldu · .*/, "Oldu"], [/: (düz tut|işareti ufkun .*|önce düzelt.*|bir daha dene|bu durum yeniden|yeniden|eğitmen yeniden başlatıyor)$/, ""], [/hedef (\d+) km\/sa/, "hedef $1"], [/^Boğaz · .* · pilot (\d+) sn sonra kaçar$/, "Pilot kaçıyor · $1 sn"]
  ];
  function alt(m) { m = m || ""; DURUM.forEach(function (x) { m = m.replace(x[0], x[1]); }); return m; }

  /* ---- tus listesi: durum = "kalkis" | "ucus" | "inis" | "hepsi"; d.nisan yoksa pist ve gercek ucus tuslari ---- */
  function tuslar(durum, d) {
    d = d || {}; var ws = d.nisan || tekDuz();
    if (d.dok) return { baslik: "Kumanda", L: [["Dön", "Solda parmağını yana çek"], ["Tırman, alçal", "Solda parmağını yukarı ya da aşağı çek"], ["Gaz", "Kolay uçuşta kendiliğinden, sağdaki çubukla da değişir"], ["Etrafa bak", "Sağda parmağını sürükle"], ["Yakınlaştır", "Sağa iki kez dokun, basılı tut"], ["Akrobasi", "Düğmeye dokun ya da bir yöne çek"]] };
    if (durum === "kalkis") return { baslik: "Kalkış", L: [["Motoru çalıştır", "Z"], ["Gaz", ws ? "W" : "Fare tekerleği ↑"], ["Burnu kaldır", (window.DUNYA && window.DUNYA.kaldirYaz ? window.DUNYA.kaldirYaz() : "S")], ["Sağa, sola dön", "D, A"], ["Tekerlekleri topla", "U"]] };
    if (durum === "inis") return { baslik: "İniş", L: [["Yavaşla", ws ? "S" : "Fare tekerleği ↓"], ["Tekerlekleri aç", "U"], ["Yönlendir", klv() ? "Ok tuşları" : "Fare"], ["Hızlan", ws ? "W" : "Fare tekerleği ↑"], ["Yerde fren", ws ? "S" : "Fare tekerleği ↓"]] };
    var L = d.nisan ? [["Yönlendir", "Fare ya da ok tuşları"], ["Ateş", "Sol tık ya da Boşluk"], ["Füze", "Sağ tık ya da F"], ["Hızlan, yavaşla", "W, S"], ["Sert dönüş", "Q"], ["Isı tuzağı", "E"], ["Yuvarlan", "A, D"], ["Etrafa bak", "C basılı"], ["Hedefe bak", "Tab basılı"], ["Akrobasi", "R"], ["Duraklat", "Esc"]]
      : [["Yönlendir", ws ? "Fare ya da ok tuşları" : "Fare ya da W, A, S, D"], ["Ateş", "Sol tık ya da Boşluk"], ["Füze", "Sağ tık ya da F"], ["Hızlan, yavaşla", ws ? "W, S" : "Fare tekerleği"], ["Isı tuzağı", "B"], ["Uçağı toparla", "T"], ["Etrafa bak", "C basılı"], ["Hedefe bak", "Tab basılı"], ["Akrobasi", "R"], ["Duraklat", "Esc"]];
    /* KLAVYE LISTESI */ if (klv()) { var kl = { "Yönlendir": "Ok tuşları ya da A, D", "Ateş": "Boşluk", "Füze": "F" }; L = L.filter(function (x) { return x[0] !== "Yuvarlan"; }).map(function (x) { return [x[0], kl[x[0]] || x[1]]; }); }
    return { baslik: "Uçuş", L: L };
  }
  var DIGER = [["Kamera", "C'ye kısa bas"], ["Kokpit", "G"], ["Yakınlaştır", "Y basılı"], ["Kolay ya da gerçek uçuş", "K"], ["Paraşütle atla", "J"], ["Gösteri dumanı", "N"], ["Kurtarmayı durdur", "V basılı"], ["Sesi kapat", "M"], ["İpuçlarını kapat", "Enter"], ["Bu liste", "H"]];

  /* ---- sayilar ---- */
  function say(x) { return typeof x === "number" ? x.toLocaleString("tr-TR", { maximumFractionDigits: 2 }) : String(x); }   /* 9.144 -> 9,14 ; 13757 -> 13.757 */
  function bin(x) { var s = String(x); return /^\d{4,}$/.test(s) ? s.replace(/\B(?=(\d{3})+$)/g, ".") : s; }

  kok.SOZ = { emir: emir, alt: alt, tus: tus, tuslar: tuslar, DIGER: DIGER, bin: bin, say: say, sozcuk: sozcuk, DUGME: DUGME, NISAN_GERCEK: NISAN_GERCEK,
    /* sabit ekran sozleri */
    E: { uc: "UÇ", hazirNeden: "Şehre gelen saldırıyı durdur.", ilkAd: "Boğaz savunması", meydanAd: "Meydan okuma", kolay: "Uçak gösterdiğin yere uçar, bırakınca düzelir.", kolayDok: "Parmağını ne kadar çekersen uçak o kadar yatar, bırakınca düzelir.", gercek: "Uçak bıraktığın yatışta kalır, ters de uçar.",
      kayitAlindi: "Kaydın dosyaya alındı.", kayitYuklendi: "Kaydın geri yüklendi. Sayfa yenileniyor.", kayitOlmadi: "Kayıt okunamadı.", siradaki: "Sıradaki", hedef: "Sıradaki hedef", ucusYok: "Daha uçuş yok. İlk uçuşundan sonra rekorların burada durur.", birDaha: "Bir daha", cagir: "Meydan oku", kopyalandi: "Bağlantı kopyalandı", kopyalanmadi: "Kopyalanamadı" } };
})(typeof window !== "undefined" ? window : globalThis);
