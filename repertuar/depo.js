/* depo.js — Repertuar veri kapisi
   Sinamasi: sinama.html · grup 3 (http ile ac — K-95)

   K-102: deger nereden GIRIYOR, nerede SAKLANIYOR? Sarki verisi uygulamaya
   SADECE buradan girer. Dogrulama arayuze kopyalanmaz; kapi tektir.

   Iki ayri sey karistirilmaz:
     - okunamayan kaydi EKRANDA GOSTERMEMEK  -> dogru
     - okunamayan kaydi DISKTEN SILMEK       -> yanlis, kullanici verisidir
   Bozuk kayitlar ayri listede doner, yazarken oldugu gibi geri yazilir. */

'use strict';

var DEPO_ANAHTAR = 'repertuar.v1';
var DEPO_YEDEK_ANAHTAR = 'repertuar.bozuk';
var DEPO_SURUM = 1;

var SARKI_YAZIMLARI = ['tutulan', 'duyulan'];
var SARKI_CALGILARI = ['gitar', 'ukulele', 'piyano'];

/* Gecerliyse null, degilse SEBEBI doner. Sebep ekranda gosterilir (K-89). */
function sarkiDogrula(sarki) {
  if (!sarki || typeof sarki !== 'object' || Array.isArray(sarki)) return 'kayıt bozuk';
  if (typeof sarki.ad !== 'string' || sarki.ad.trim() === '') return 'şarkının adı boş';
  if (SARKI_YAZIMLARI.indexOf(sarki.yazim) === -1) return 'yazım “tutulan” ya da “duyulan” olmalı';
  if (!Number.isInteger(sarki.kapo) || sarki.kapo < 0) return 'kapo 0 ya da daha büyük bir tam sayı olmalı';
  if (SARKI_CALGILARI.indexOf(sarki.calgi) === -1) return 'çalgı gitar, ukulele ya da piyano olmalı';
  if (typeof sarki.govde !== 'string') return 'sözler metin olmalı';
  return null;
}

/* Kullanicinin yazdigi metni TAM SAYI olarak okur; okuyamazsa NaN doner.
   NIYE parseInt yetmez: parseInt("3,5") = 3 ve parseInt("3abc") = 3 doner.
   Yani kullanici "3,5" yazar, uygulama sessizce 3 kaydeder ve kimse fark
   etmez. Burada once yazimin TAMAMI rakam mi diye bakilir.
   (Ayrica ev kurali: sayi kutusu type="number" olmaz -- Turkce yazimi bozar.) */
function tamSayiOku(metin) {
  var t = String(metin === null || metin === undefined ? '' : metin).trim();
  if (!/^\d+$/.test(t)) return NaN;
  return parseInt(t, 10);
}

/* SET (sahne sirasi). Ayni sarki birden fazla kez olabilir — bir sarki
   iki kez calinabilir, bu hata degil. */
function setDogrula(set) {
  if (!set || typeof set !== 'object' || Array.isArray(set)) return 'set bozuk';
  if (typeof set.ad !== 'string' || set.ad.trim() === '') return 'setin adı boş';
  if (!Array.isArray(set.sarkiIdleri)) return 'setin şarkı listesi bozuk';
  for (var i = 0; i < set.sarkiIdleri.length; i++) {
    if (typeof set.sarkiIdleri[i] !== 'string' || !set.sarkiIdleri[i]) return 'setteki bir şarkı bozuk';
  }
  return null;
}

function yeniSet(alanlar) {
  var s = {
    id: 'set' + Date.now() + '-' + Math.floor(Math.random() * 1e6),
    ad: '',
    sarkiIdleri: [],
    olusturuldu: new Date().toISOString()
  };
  if (alanlar) for (var k in alanlar) s[k] = alanlar[k];
  return s;
}

/* Yeni sarki iskeleti — varsayilanlar burada, arayuzde degil. */
function yeniSarki(alanlar) {
  var s = {
    id: 's' + Date.now() + '-' + Math.floor(Math.random() * 1e6),
    ad: '',
    sanatci: '',
    yazim: 'duyulan',        // kagitta yazan akorlar ne anlama geliyor
    kapo: 0,
    calgi: 'gitar',
    akort: 'standart',       // calgiya ozgu akort/duzen
    ton: '',
    tempo: null,
    sure: null,           // saniye — otomatik kaydirma bunu kullanir
    etiketler: [],
    govde: '',
    notlar: '',
    eklendi: new Date().toISOString()
  };
  if (alanlar) for (var k in alanlar) s[k] = alanlar[k];
  return s;
}

/* ---------- IKI SEKME (24.11.2026) ----------
   Olculdu (iki gercek sekme): ikinci sekmede sarki sozu yazildi, birinci
   sekmede YALNIZ kapo degistirildi; soz uyarisiz eski haline dondu. Ikinci
   sekmede silinen set, birinci sekmede Kaydet ile geri geldi.

   Yazmadan once diski okumak YETMIYORDU: baska sarkilar korunuyor ama acik
   sarkinin ekrandaki BAYAT KOPYASI butun alanlariyla geri yaziliyordu.

   Cozum: ekran acildigi andaki hal (taban) saklanir. Kaydederken yalniz BU
   sekmede degisen alan, diskteki guncel kaydin ustune konur. Ayni alan iki
   yerde birden degistiyse `cakisan` listesine girer; karari kullanici verir. */

function ayniMi(a, b) {
  return JSON.stringify(a === undefined ? null : a) === JSON.stringify(b === undefined ? null : b);
}

function kopyala(x) { return JSON.parse(JSON.stringify(x)); }

/* diskteki: depodaki guncel kayit · benim: formdaki kayit
   degisenler: bu sekmede degisen alan adlari · taban: form acildigindaki kayit */
function kayitBirlestir(diskteki, benim, degisenler, taban) {
  var sonuc = kopyala(diskteki), cakisan = [];
  for (var i = 0; i < degisenler.length; i++) {
    var alan = degisenler[i];
    if (!ayniMi(diskteki[alan], taban[alan]) && !ayniMi(diskteki[alan], benim[alan])) cakisan.push(alan);
    if (benim[alan] === undefined) delete sonuc[alan];
    else sonuc[alan] = kopyala(benim[alan]);
  }
  return { kayit: sonuc, cakisan: cakisan };
}

function setBirlestir(diskteki, benim, taban) {
  var degisen = ['ad', 'sarkiIdleri'].filter(function (a) { return !ayniMi(benim[a], taban[a]); });
  return kayitBirlestir(diskteki, benim, degisen, taban);
}

/* ---------- ESKI SURUMLU SEKME YAZARSA SOYLENSIN ----------
   Yayindan sonra acik kalan eski sekme, duzenledigi tek sarkiyi butun
   alanlariyla yazmaya devam eder; eski koda denetim eklenemez. Kayit anahtari
   BILEREK degistirilmedi (kullanicinin sarki kitapligini goc ettirmek, dar bir
   kazanc icin genis bir risk). Ama sessiz kalan sinir, kusurdur.

   Iz: yeni surum her yazista `yazanIz` = `yazildi` koyar. Eski kod bilmedigi
   alanlari korur, yalniz `yazildi`yi tazeler; ikisi ayrismissa eski surum
   yazmistir. Iz hic yoksa (ilk yukseltme) hukum verilmez. */
function izKoy(paket) {
  paket.yazildi = new Date().toISOString();
  paket.yazanIz = paket.yazildi;
}

function eskiYazimIzi(paket) {
  return paket && paket.yazanIz && paket.yazildi !== paket.yazanIz ? String(paket.yazildi) : null;
}

function depoKur(saklama) {

  var sonEskiIz = null;      // kendi yazisimiz izi silmeden once burada saklanir
  function eskiyeBak(paket) { var iz = eskiYazimIzi(paket); if (iz) sonEskiIz = iz; }

  function yedekle(ham) {
    try { saklama.setItem(DEPO_YEDEK_ANAHTAR, ham); } catch (h) { /* yedek de alinamadi */ }
  }

  function oku() {
    var ham;
    try {
      ham = saklama.getItem(DEPO_ANAHTAR);
    } catch (h) {
      return { sarkilar: [], bozuklar: [{ ham: null, sebep: 'kayıt yeri okunamadı: ' + h.message }] };
    }
    if (ham === null || ham === '') return { sarkilar: [], bozuklar: [] };

    var paket;
    try {
      paket = JSON.parse(ham);
    } catch (h) {
      yedekle(ham);                       // SILME — yedege al
      return { sarkilar: [], bozuklar: [{ ham: ham, sebep: 'kayıt okunamadı' }] };
    }

    if (!paket || !Array.isArray(paket.sarkilar)) {
      yedekle(ham);
      return { sarkilar: [], bozuklar: [{ ham: ham, sebep: 'şarkı listesi yok' }] };
    }

    var iyi = [], bozuk = [];
    for (var i = 0; i < paket.sarkilar.length; i++) {
      var sebep = sarkiDogrula(paket.sarkilar[i]);
      if (sebep) bozuk.push({ ham: paket.sarkilar[i], sebep: sebep });
      else iyi.push(paket.sarkilar[i]);
    }
    return { sarkilar: iyi, bozuklar: bozuk, surum: paket.surum, paket: paket };
  }

  /* Gecerli sarkilari yazar. `bozuklar` verilirse oldugu gibi geri yazilir —
     ekranda gosterilmeyen kayit diskten SILINMEZ. */
  function yaz(sarkilar, bozuklar) {
    for (var i = 0; i < sarkilar.length; i++) {
      var sebep = sarkiDogrula(sarkilar[i]);
      if (sebep) return { tamam: false, sebep: 'kayıt ' + i + ': ' + sebep };
    }

    var hepsi = sarkilar.slice();
    if (bozuklar) {
      for (var j = 0; j < bozuklar.length; j++) {
        if (bozuklar[j] && bozuklar[j].ham !== undefined && bozuklar[j].ham !== null) {
          hepsi.push(bozuklar[j].ham);
        }
      }
    }

    // Var olan paketin BILMEDIGIMIZ alanlarini dusurme: sadece degistirdigimiz
    // alanlari yaz. (Ornegin `tohumlandi` bayragi burada korunur.)
    var paket = {};
    try {
      var eski = saklama.getItem(DEPO_ANAHTAR);
      if (eski) {
        var c = JSON.parse(eski);
        if (c && typeof c === 'object') paket = c;
      }
    } catch (h) { paket = {}; }

    eskiyeBak(paket);
    paket.surum = DEPO_SURUM;
    izKoy(paket);
    paket.sarkilar = hepsi;

    try {
      saklama.setItem(DEPO_ANAHTAR, JSON.stringify(paket));
    } catch (h) {
      // Kota dolu / gizli sekme: ESKI VERIYE DOKUNULMADI.
      return { tamam: false, sebep: 'kayıt yerine yazılamadı: ' + h.message };
    }
    return { tamam: true, yazilan: sarkilar.length, korunanBozuk: hepsi.length - sarkilar.length };
  }

  function ekle(sarki) {
    var sebep = sarkiDogrula(sarki);
    if (sebep) return { tamam: false, sebep: sebep };
    var o = oku();
    o.sarkilar.push(sarki);
    return yaz(o.sarkilar, o.bozuklar);
  }

  function guncelle(sarki) {
    var sebep = sarkiDogrula(sarki);
    if (sebep) return { tamam: false, sebep: sebep };
    var o = oku();
    var bulundu = false;
    for (var i = 0; i < o.sarkilar.length; i++) {
      if (o.sarkilar[i].id === sarki.id) { o.sarkilar[i] = sarki; bulundu = true; break; }
    }
    if (!bulundu) return { tamam: false, sebep: 'şarkı bulunamadı: ' + sarki.id };
    return yaz(o.sarkilar, o.bozuklar);
  }

  function sil(id) {
    var o = oku();
    var kalan = o.sarkilar.filter(function (s) { return s.id !== id; });
    if (kalan.length === o.sarkilar.length) return { tamam: false, sebep: 'şarkı bulunamadı: ' + id };
    return yaz(kalan, o.bozuklar);
  }

  /* --- SETLER --- ayni pakette durur; sarki yazmak setleri dusurmez. */

  function paketiAl() {
    try {
      var ham = saklama.getItem(DEPO_ANAHTAR);
      if (!ham) return {};
      var c = JSON.parse(ham);
      return (c && typeof c === 'object') ? c : {};
    } catch (h) { return {}; }
  }

  function setleriOku() {
    var paket = paketiAl();
    if (!Array.isArray(paket.setler)) return { setler: [], bozuklar: [] };
    var iyi = [], bozuk = [];
    for (var i = 0; i < paket.setler.length; i++) {
      var sebep = setDogrula(paket.setler[i]);
      if (sebep) bozuk.push({ ham: paket.setler[i], sebep: sebep });
      else iyi.push(paket.setler[i]);
    }
    return { setler: iyi, bozuklar: bozuk };
  }

  function setleriYaz(setler, bozuklar) {
    for (var i = 0; i < setler.length; i++) {
      var sebep = setDogrula(setler[i]);
      if (sebep) return { tamam: false, sebep: 'set ' + i + ': ' + sebep };
    }
    var hepsi = setler.slice();
    if (bozuklar) {
      for (var j = 0; j < bozuklar.length; j++) {
        if (bozuklar[j] && bozuklar[j].ham) hepsi.push(bozuklar[j].ham);
      }
    }
    var paket = paketiAl();
    eskiyeBak(paket);
    paket.surum = DEPO_SURUM;
    izKoy(paket);
    paket.setler = hepsi;
    if (!Array.isArray(paket.sarkilar)) paket.sarkilar = [];   // sarkilari dusurme
    try {
      saklama.setItem(DEPO_ANAHTAR, JSON.stringify(paket));
    } catch (h) {
      return { tamam: false, sebep: 'kayıt yerine yazılamadı: ' + h.message };
    }
    return { tamam: true, yazilan: setler.length };
  }

  function setKaydet(set) {
    var sebep = setDogrula(set);
    if (sebep) return { tamam: false, sebep: sebep };
    var o = setleriOku();
    var bulundu = false;
    for (var i = 0; i < o.setler.length; i++) {
      if (o.setler[i].id === set.id) { o.setler[i] = set; bulundu = true; break; }
    }
    if (!bulundu) o.setler.push(set);
    return setleriYaz(o.setler, o.bozuklar);
  }

  function setSil(id) {
    var o = setleriOku();
    var kalan = o.setler.filter(function (s) { return s.id !== id; });
    if (kalan.length === o.setler.length) return { tamam: false, sebep: 'set bulunamadı: ' + id };
    return setleriYaz(kalan, o.bozuklar);
  }

  /* Ornek repertuar SADECE ilk acilista ekilir. Kullanici hepsini silerse
     geri gelmez — silinen sey geri gelmemeli. */
  function tohumlandiMi() {
    try {
      var ham = saklama.getItem(DEPO_ANAHTAR);
      if (!ham) return false;
      var c = JSON.parse(ham);
      return !!(c && c.tohumlandi);
    } catch (h) { return false; }
  }

  function tohumla(ornekler) {
    var sonuc = yaz(ornekler, []);
    if (!sonuc.tamam) return sonuc;
    try {
      var c = JSON.parse(saklama.getItem(DEPO_ANAHTAR));
      c.tohumlandi = true;
      saklama.setItem(DEPO_ANAHTAR, JSON.stringify(c));
    } catch (h) { /* bayrak yazilamadi; en fazla ornek bir kez daha gelir */ }
    return sonuc;
  }

  /* Diskteki ham metin: baska sekme yazdi mi diye karsilastirmak icin.
     Okunamazsa undefined doner ("kayit yok" olan null ile karismasin). */
  function imza() {
    try { return saklama.getItem(DEPO_ANAHTAR); } catch (h) { return undefined; }
  }

  /* Eski surumlu sekmenin son yaziminin izi; yoksa null. */
  function eskiIz() { eskiyeBak(paketiAl()); return sonEskiIz; }

  return { eskiIz: eskiIz, imza: imza, oku: oku, yaz: yaz, ekle: ekle, guncelle: guncelle, sil: sil,
           setleriOku: setleriOku, setleriYaz: setleriYaz,
           setKaydet: setKaydet, setSil: setSil,
           tohumlandiMi: tohumlandiMi, tohumla: tohumla, anahtar: DEPO_ANAHTAR };
}

/* Gercek tarayici deposu. localStorage kapaliysa (gizli sekme, izin yok)
   uygulama COKMEZ: bellekte calisir ve bunu SOYLER (K-89). */
function depoAc() {
  try {
    var d = '__repertuar_deneme__';
    window.localStorage.setItem(d, '1');
    window.localStorage.removeItem(d);
    return { depo: depoKur(window.localStorage), kalici: true };
  } catch (h) {
    var bellek = {};
    return {
      depo: depoKur({
        getItem: function (a) { return (a in bellek) ? bellek[a] : null; },
        setItem: function (a, v) { bellek[a] = String(v); },
        removeItem: function (a) { delete bellek[a]; }
      }),
      kalici: false,
      sebep: h.message
    };
  }
}
