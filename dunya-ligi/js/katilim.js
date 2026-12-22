// KATILIM — bir ligin yasam dongusu.
//
// KULLANICININ KARARI (11 Kasim 2026): "takimlari biz kurmayacagiz, her yeni
// gelen kisi kendi fotografini formasini koyacak oyuncular transfer edecek",
// "ilk basta hic takim olmayacak", "herkesce oynanabilinecek", "cevrim ici".
//
// Bu yuzden lig BOS kurulur. Su anki kodda lig kurulurken yedi YAPAY rakip
// (lig.js RAKIP_ADLARI) otomatik yaratiliyor; bu modul o adimi kaldirir ve
// yapay takimi KULLANICININ ISTEDIGI kadar, ISTEDIGI zaman ekler.
//
// Yasam dongusu:
//   katilim  -> lig var, takim yok; insanlar gelir, kulubunu kurar
//   draft    -> (kurallar.draft.acik) yilan draft kosar
//   kadro    -> (draft kapali) herkes havuzdan kendi kadrosunu kurar
//   sezon    -> fikstur oynanir
//   bitti    -> sezon sonu
//
// NEDEN BOYLE AYRILDI: fikstur ve draft sirasi, takim listesi KESINLESTIKTEN
// sonra bir kere uretilir. Lig basladiktan sonra kimse katilamaz; yoksa
// fikstur yeniden uretilmek zorunda kalir ve oynanmis haftalarin puanlari
// sessizce degisir (en tehlikeli hata sinifi: sessiz yanlis sayi).
//
// CEVRIMDISI TEK KISILIK OYUN BOZULMAZ: yerel ligde ilk kurulan insan takimi
// 'ben' kimligini alir (KATILIM_KURALLARI.yerelKullaniciId), yani
// uygulama.js'teki 'ben' varsayimlari calismaya devam eder.
//
// Bu dosyadaki hicbir sayi koda gomulu degildir; hepsi KATILIM_KURALLARI'nda
// ve kurallar.js uzerinden kullanici tarafindan degistirilebilir.
// TOHUM KURALI: Math.random() YOK. Rastgelelik gerektigi yerde
// uretec(tohumla(metin)) kullanilir, boylece ayni girdi ayni sonucu verir.

import { uretec, tohumla } from './simulasyon.js?v=1797966499';
import { fiksturUret } from './fikstur.js?v=1797966499';
import { dengeliYayinGeliri, yayinGeliriniAl } from './ekonomi.js?v=1797966499';

/**
 * Ligin durumlari. Metin degerler localStorage'a ve Firestore'a yazildigi
 * icin DEGISTIRILMEZ (eski kayitlar okunamaz hale gelir).
 * @type {{KATILIM:string, DRAFT:string, KADRO:string, SEZON:string, BITTI:string}}
 */
export const DURUM = {
  KATILIM: 'katilim',
  DRAFT: 'draft',
  KADRO: 'kadro',
  SEZON: 'sezon',
  BITTI: 'bitti',
};

/**
 * Bir yonetici ligi birakirsa kadrosuna ne olur — UC SECENEK.
 * Hangisinin varsayilan oldugu KATILIM_KURALLARI.ayrilmaOnce / ayrilmaSonra
 * ile belirlenir; gerekcesi orada yazili.
 * @type {{HAVUZ:string, DONAR:string, YAPAY:string}}
 */
export const AYRILMA = {
  HAVUZ: 'havuz',   // kadro waiver'a doner, takim hukmen yenik sayilir
  DONAR: 'donar',   // kadro oldugu gibi kalir, transfer/waiver yapamaz
  YAPAY: 'yapay',   // yapay yonetici devralir, takim oynamaya devam eder
};

/**
 * KATILIM KURALLARI — kurallar.js icindeki VARSAYILAN_KURALLAR'a
 * `katilim: KATILIM_KURALLARI` olarak baglanacak (ekonomi nasil baglandiysa).
 * Burada durmasinin tek sebebi: yama uygulanmadan once de modul calissin.
 * Sayilarin GERCEK evi kurallar.js'tir.
 */
export const KATILIM_KURALLARI = {
  acik: true,

  // Lig buyuklugu. 8 secildi cunku bu projedeki butun olcumler (bkz.
  // belge/FARK-VE-KARAR.md 3.1-3.4) 8 takimla kosuldu: 8 x 15 = 120 yuva,
  // 14 haftalik sezon. 2 alt sinir, 16 ust sinir arayuzdeki eski 2-16
  // araligiyla ayni.
  enAzTakim: 2,
  enCokTakim: 8,
  enCokTakimSiniri: 16,     // kullanici enCokTakim'i bunun ustune cikaramaz

  kisiBasiTakim: 1,         // bir kisi bir ligde kac takim yonetebilir

  // Bos kalan yuvalari yapay takim doldurur MU? Kullanici karar verir.
  // 'sor' secildi: kullanici "ilk basta hic takim olmayacak" dedi, yani
  // kendiliginden yapay rakip yaratmak TAM OLARAK reddettigi davranis.
  // 'otomatik' = baslatinca bosluklar yapayla dolar (cevrimdisi tek kisilik
  // oyunu tek tikla kurmak isteyen bunu secer).
  // 'asla' = bos yuva kalirsa lig eksik takimla baslar.
  yapayDoldur: 'sor',       // 'sor' | 'otomatik' | 'asla'

  // Katilim kodu: 6 karakter, 31 harfli alfabe (karisan 0/O, 1/I/L yok).
  // Kombinasyon = 31^6 = 887.503.681. Ayni kodun iki ligde cikma olasiligi
  // N lig icin yaklasik N^2 / (2 * 887.503.681): 1.000 lig icin ~0,00056.
  // UYARI: kod ligin KIMLIGINDEN uretilir (zamandan degil), yani ayni lig
  // kimligi her zaman ayni kodu verir — denetlenebilir olmasi icin boyle.
  kodUzunluk: 6,
  kodAlfabe: 'ABCDEFGHJKMNPQRSTUVWXYZ23456789',
  // DUZELTME 11.11.2026: taban uzunluk KODDA gomuluydu (Math.max(4, ...)).
  // Kullanici kodUzunluk=3 yazinca sessizce 4 kullaniliyor ve ekranda sebebi
  // yazmiyordu. Artik kural. 4 secildi cunku 31^4 = 923.521 (hesaplandi);
  // bundan kisa kodda cakisma gorunur hale gelir. Kullanici davranisina
  // etkisi OLCULMEDI.
  kodEnAzUzunluk: 4,

  // Kulup adi sinirlari. OLCULMEDI — ekran genisligine gore secildi:
  // takimkarti.js ve puan tablosu uzun adlari tasirir.
  adEnAz: 3,
  adEnCok: 24,
  kisaUzunluk: 3,           // puan tablosundaki kisa kod (BEN, KUZ...)

  sahibiBaslatir: true,     // lig dolmadan sahibi baslatabilir
  otoBaslaDolunca: false,   // dolunca kendiliginden baslasin mi
  hazirSarti: false,        // herkes "hazirim" demeden baslamasin mi
                            // OLCULMEDI: cevrim ici oyuncu beklemesi olculmedi

  // AYRILMA — "biri ayrilirsa kadrosuna ne olur" (FARK-VE-KARAR 4.10'daki
  // acik soru). Uc secenek de AYRILMA sabitinde tanimli.
  //
  // LIG BASLAMADAN once: 'havuz'. Gerekce: henuz fikstur ve sonuc yok, yani
  // silinecek bir tarih yok. Tek sahiplik kuralinda birakilmis bir kadro
  // 15 oyuncuyu havuzdan KALICI olarak dusurur, yani herkesin oyununu
  // yoksullastirir.
  ayrilmaOnce: 'havuz',
  //
  // LIG BASLADIKTAN sonra: 'yapay'. Gerekce: fikstur ve puan tablosu
  // geriye donuk DEGISMEMELI. Takimi listeden silmek olculmus bir tuzaga
  // girer — lig.js puanDurumu() tablosunda olmayan kimlige rastlayinca
  // `continue` ediyor, yani ayrilan takimla oynanmis maclar tablodan
  // SESSIZCE dusuyor ve herkesin puani degisiyor.
  // 'donar' da adaletsiz: donmus kadro, sonradan oynayacak rakiplere
  // kolay puan verir, erken oynayanlar gercek kadroyla carpismistir.
  ayrilmaSonra: 'yapay',
  //
  // DRAFT SURERKEN ayrilma AYRI kural. Sebep OLCULDU (kod okundu):
  // uygulama.js draftYapaylariYurut() siradaki takim 'ben' ise zinciri
  // DURDURUYOR ve kullanicinin secmesini bekliyor; cevrim ici ligde her
  // insan takimi ayni sekilde durdurur. Ayrilan takim 'yapay' olmazsa
  // draft.secimSirasi onun haklarini tasimaya devam eder, simdiki ilerlemez,
  // draft ASLA bitmez ve lig kilitlenir. 'yapay' secildi: devralan yapay
  // yonetici kalan secimleri yapar. Lig dengesine etkisi OLCULMEDI.
  ayrilmaDraft: 'yapay',

  // 'havuz' secilip lig BASLAMISSA kalan maclar hukmen yazilir.
  // 3-0: futbolda yaygin hukmen skoru (UEFA/TFF uygulamasi). Bu sayinin
  // lig dengesine etkisi OLCULMEDI.
  hukmenSkor: [3, 0],
  hukmenIkiTaraf: [0, 0],   // iki taraf da ayrildiysa

  // Devralan yapay yoneticinin stratejisi (draft.js STRATEJILER anahtari).
  // DIKKAT: su an devralma kadroyu AYNEN kullanir, transfer/waiver YAPMAZ —
  // o davranis henuz yazilmadi, yani 'yapay' pratikte 'donar' gibi davranir.
  // Bu dosya bunu gizlemez: ayril() raporunda `yapayHenuzOynamiyor: true`
  // doner ki ekranda dogru sey yazilabilsin.
  yapayDevirStrateji: 'dengeli',

  ayrilanaIadeOrani: 0,     // ayrilan takimin kasasindan lige iade — yok

  yerelKullaniciId: 'ben',  // cevrimdisi uyumluluk: ilk insan takiminin kimligi
  yapayOnEki: 'y',          // yapay takim kimlik on eki
  insanOnEki: 't',          // insan takim kimlik on eki
};

/** Kurallardan katilim bolumunu guvenle okur (yama uygulanmamis olabilir). */
function kk(kurallar) {
  const k = (kurallar && kurallar.katilim) || {};
  return Object.assign({}, KATILIM_KURALLARI, k);
}

/** Kadro kurallarini guvenle okur. */
function kadroKurali(kurallar) {
  return (kurallar && kurallar.kadro) || { toplam: 15, ilkOnbir: 11 };
}

// ============================================================
// KUCUK YARDIMCILAR — tek kaynak kurali
// ============================================================
//
// DERS (11.11.2026, forma.js'te yasandi): OLCUM ile CIZIM ayni kaynaktan
// gelmeli. Burada ayni ders kimlik/sayim tarafinda uygulaniyor: kisa kodu
// temizleyen, insan/yapay takimi ayirt eden ve sayiyi guvenle okuyan
// islevler TEK yerde durur; uc ayri yerde uc ayri kural kalmaz.

/**
 * Kisa kodu TEK bir kurala indirir: bosluk at, buyuk harfe cevir, harf ve
 * rakam disindaki her seyi sil.
 * NE YANLISTI: kulupDenetle() `.trim().toUpperCase()` yapiyor, takimNesnesi
 * ve katilmaPlani ise trim ETMIYORDU. Ikinci gelen ' GSK' yazinca denetim
 * 'GSK' goruyor ve gecirityor, depoya ' GSK' yaziliyordu: puan tablosunda
 * ayni kisa kodla IKI satir. Firestore'da da ' GSK' ile 'GSK' iki ayri
 * belge kimligi, yani teklik guvencesi tamamen kaybolur.
 * @param {string} k kullanicinin yazdigi kisa kod
 * @returns {string} orn. 'GSK' (uygun degilse bos metin)
 */
export function kisaDuzelt(k) {
  return String(k == null ? '' : k)
    .trim().toLocaleUpperCase('tr').replace(/[^A-Z0-9ÇĞİÖŞÜ]/g, '');   // D4-1: Turkce harf dusuyordu ('izm' -> 'ZM', 'ŞİŞ' -> '')
}

/**
 * Bir takim SU AN bir insan tarafindan mi yonetiliyor?
 * NE YANLISTI: sayim yalnizca yeni `kisiId` alanina bakiyordu. lig.js
 * ligKur() ve uygulama.js ligKurDrafttan() takimlara SADECE
 * `kullanici: true/false` yaziyor (okudum, dogruladim: lig.js ligKur
 * kullanici takimina `kullanici: true`, rakiplere `kullanici: false`),
 * `kisiId`/`yapay` alanlarini hic yazmiyor. Bu yuzden KAYITLI her ligde
 * insan=0, yapay=0 ve ozet().tutarli=false cikiyordu: uygulama calisir,
 * SAYI yanlistir. Geriye donuk okuma bu yuzden zorunlu.
 * @param {object} t takim nesnesi
 * @returns {boolean}
 */
export function insanMi(t) {
  if (!t || t.ayrildi) return false;
  if (t.kisiId) return true;
  return t.kullanici === true && t.yapay !== true;
}

/**
 * Bir takimi yapay yonetici mi yonetiyor? (bastan yapay + devralinan)
 * Eski kayitlarda `yapay` alani YOK; orada `kullanici === false` yapay
 * demektir (lig.js ligKur bunu boyle yaziyor).
 * @param {object} t
 * @returns {boolean}
 */
export function yapayMi(t) {
  if (!t) return false;
  if (t.yapay === true) return true;
  return t.yapay === undefined && t.kullanici === false;
}

/**
 * Iki sayilik skoru GUVENLE okur (hukmen skorlari icin).
 * NE YANLISTI: `const [g, k] = c.hukmenSkor || [3, 0];` kurali dizi
 * SANIYORDU. Kullanici hukmenSkor = [3] yazarsa k=undefined olup
 * lig.js puanDurumu() icinde `e.A += s.evGol` ile butun tabloyu NaN
 * yapiyordu; hukmenSkor = 3 yazarsa 'number is not iterable' atip haftayi
 * hic oynatmiyordu. Artik dizi/sayi/nesne hepsi kabul, cikti her zaman iki
 * SAYI. Varsayilan [3, 0]: futbolda yaygin hukmen skoru (UEFA/TFF);
 * lig dengesine etkisi OLCULMEDI.
 * @param {*} deger kuraldan gelen deger (dizi, sayi ya da {ev,dep})
 * @param {number[]} varsayilan iki elemanli yedek
 * @returns {number[]} [ilk, ikinci] — ikisi de her zaman sayi
 */
export function ikiSayi(deger, varsayilan) {
  const v = Array.isArray(varsayilan) ? varsayilan : [0, 0];
  const y0 = Number(v[0]) || 0, y1 = Number(v[1]) || 0;
  if (Array.isArray(deger)) {
    const a = Number(deger[0]), b = Number(deger[1]);
    return [Number.isFinite(a) ? a : y0, Number.isFinite(b) ? b : y1];
  }
  if (typeof deger === 'number' && Number.isFinite(deger)) return [deger, y1];
  if (deger && typeof deger === 'object') {
    const a = Number(deger.ev), b = Number(deger.dep);
    return [Number.isFinite(a) ? a : y0, Number.isFinite(b) ? b : y1];
  }
  return [y0, y1];
}

/**
 * Bir metnin UTF-8 BAYT uzunlugu.
 * NE YANLISTI: belgeKimligiGuvenliMi() Firestore'un 1500 BAYT sinirini
 * `.length` ile olcuyordu; `.length` UTF-16 birimi sayar, yani Turkce
 * harfli (iki baytlik) kimlikte EKSIK olcer ve sinirin ustundeki kimligi
 * 'guvenli' sanar. TextEncoder kullanilmadi: tarayicisiz olcum yolunda
 * (cscript/JScript) yok.
 * @param {string} s
 * @returns {number} bayt sayisi
 */
export function utf8Bayt(s) {
  const m = String(s == null ? '' : s);
  let n = 0;
  for (let i = 0; i < m.length; i++) {
    const k = m.charCodeAt(i);
    if (k < 0x80) n += 1;
    else if (k < 0x800) n += 2;
    else if (k >= 0xD800 && k <= 0xDBFF && i + 1 < m.length
             && m.charCodeAt(i + 1) >= 0xDC00 && m.charCodeAt(i + 1) <= 0xDFFF) {
      n += 4; i++;                     // vekil cift = tek 4 baytlik harf
    } else n += 3;
  }
  return n;
}

// ============================================================
// LIG KURMA — hic takim olmadan
// ============================================================

/**
 * BOS lig kurar: takimlar dizisi BOSTUR, tek bir yapay rakip yaratilmaz.
 * @param {{id:string, ad?:string, sezon?:string, sahipKisiId?:string,
 *          cevrimici?:boolean, zaman?:number, tohum?:string}} ayar
 *        `id` zorunlu ve ligler arasinda benzersiz olmali; katilim kodu
 *        bundan uretilir.
 * @param {object} kurallar tam kural nesnesi (kurallariOku() sonucu)
 * @returns {object} lig nesnesi (lig.js'in bekledigi alanlar + katilim alanlari)
 * @throws {Error} `id` ve `tohum` ikisi de yoksa — sessizce ayni kodu
 *         uretmek yerine yuksek sesle durur.
 */
export function bosLigKur(ayar, kurallar) {
  const a = ayar || {};
  const c = kk(kurallar);
  const tohumMetni = a.tohum || a.id;
  if (!tohumMetni) {
    throw new Error('bosLigKur: lig kimligi (id) gerekli — '
      + 'kimliksiz lig her seferinde AYNI katilim kodunu uretir.');
  }
  // DUZELTME: enAzTakim > enCokTakim yazilirsa lig ne DOLABILIYOR ne
  // BASLAYABILIYORDU (katil() 'Lig dolu' der, baslatilabilirMi 'en az N
  // takim gerekiyor' der). Artik taban tavana kirpilir ve kirpildigi
  // LIGE YAZILIR ki ekranda sebebi gosterilebilsin. Kirpma yeni bir sayi
  // uretmiyor, kullanicinin kendi tavanini kullaniyor.
  const enCokHam = Math.min(Number(c.enCokTakim) || 8,
                            Number(c.enCokTakimSiniri) || 16);
  const enCok = Math.max(1, enCokHam);
  const enAzHam = Number(c.enAzTakim) || 2;
  const enAz = Math.min(Math.max(1, enAzHam), enCok);
  return {
    id: a.id || ('lig-' + tohumMetni),
    kod: katilimKodu(tohumMetni, kurallar),
    ligAdi: a.ad || (kurallar && kurallar.ligAdi) || 'Dünya Ligi',
    sezon: a.sezon || (kurallar && kurallar.sezon) || '2026-27',
    durum: DURUM.KATILIM,
    sahip: a.sahipKisiId || null,
    cevrimici: !!a.cevrimici,
    olusma: Number(a.zaman) || 0,     // 0 = zaman verilmedi (olculmedi)
    enCokTakim: enCok,
    enAzTakim: enAz,
    enAzKirpildi: enAz !== enAzHam ? { istenen: enAzHam, uygulanan: enAz } : null,

    takimlar: [],
    fikstur: [],
    sonuclar: [],
    oynananHafta: 0,
    transferler: [],
    kasaDefteri: [],
    yayinGeliri: null,                // sezona gecerken yazilir (bkz. 3.7)
    yayinGeliriKaynagi: null,

    sonrakiTakimNo: 1,                // kimlikler ASLA yeniden kullanilmaz
    gunluk: [],                       // kim ne zaman katildi/ayrildi
  };
}

/**
 * Ligin katilim kodu. Ligin kimliginden uretilir: ayni kimlik -> ayni kod.
 * @param {string} tohumMetni genelde lig kimligi
 * @param {object} [kurallar]
 * @returns {string} orn. 'K7M2PQ'
 */
export function katilimKodu(tohumMetni, kurallar) {
  const c = kk(kurallar);
  const alfabe = String(c.kodAlfabe || KATILIM_KURALLARI.kodAlfabe);
  // DUZELTME: taban 4 kodda gomuluydu; artik kuraldan (kodEnAzUzunluk).
  const taban = Math.max(1, Number(c.kodEnAzUzunluk) || 4);
  const n = Math.max(taban, Number(c.kodUzunluk) || 6);
  const rast = uretec(tohumla('katilim-kodu|' + tohumMetni));
  let s = '';
  for (let i = 0; i < n; i++) {
    s += alfabe.charAt(Math.floor(rast() * alfabe.length));
  }
  return s;
}

/**
 * Kullanicinin yazdigi kodu temizler (kucuk harf, bosluk, tire kabul).
 * @param {string} kod
 * @returns {string} buyuk harfli, bosluksuz kod
 */
export function koduDuzelt(kod) {
  return String(kod || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

// ============================================================
// KATILMA — her gelen kendi kulubunu kurar
// ============================================================

/**
 * Kulup bilgisi kurallara uyuyor mu? Uymayan her sey tek tek yazilir.
 * @param {object} kulup {ad, kisa, renk1..3, sekil, desen, ...}
 * @param {object} lig
 * @param {object} kurallar
 * @returns {string[]} hata metinleri (bos dizi = uygun)
 */
export function kulupDenetle(kulup, lig, kurallar) {
  const c = kk(kurallar);
  const h = [];
  const ad = String((kulup && kulup.ad) || '').trim();
  // DUZELTME: kisa kod artik TEK kurala (kisaDuzelt) gore temizlenir ve
  // DENETLENEN deger ile SAKLANAN deger ayni olur (bkz. kisaDuzelt yorumu).
  const kisaHam = String((kulup && kulup.kisa) || '');
  const kisa = kisaDuzelt(kisaHam);

  if (ad.length < c.adEnAz) {
    h.push(`Kulüp adı en az ${c.adEnAz} harf olmalı.`);
  }
  if (ad.length > c.adEnCok) {
    h.push(`Kulüp adı en çok ${c.adEnCok} harf olabilir (şu an ${ad.length}).`);
  }
  if (kisaHam.trim() !== kisa) {
    h.push('Kısa kodda sadece harf ve rakam olabilir '
      + '(boşluk ve işaret atılır): "' + kisaHam + '" yerine "' + kisa + '".');
  }
  if (kisa.length !== Number(c.kisaUzunluk)) {
    h.push(`Kısa kod ${c.kisaUzunluk} harf olmalı (şu an ${kisa.length}).`);
  }
  const takimlar = (lig && lig.takimlar) || [];
  if (takimlar.some(t => String(t.ad || '').trim().toLocaleLowerCase('tr')
                         === ad.toLocaleLowerCase('tr'))) {
    h.push(`"${ad}" adı bu ligde kullanılıyor.`);
  }
  if (takimlar.some(t => kisaDuzelt(t.kisa) === kisa)) {
    h.push(`"${kisa}" kısa kodu bu ligde kullanılıyor.`);
  }
  return h;
}

/**
 * Ligin doluluk sayilari. Ekranda gosterilen her sayi buradan gelir ki
 * bagimsiz dogrulanabilsin (toplam = insan + yapay + bosluk).
 * @param {object} lig
 * @param {object} kurallar
 * @returns {{yuva:number, insan:number, yapay:number, ayrilan:number,
 *            bosluk:number, bos:number, enAz:number, enCok:number}}
 *   yuva    = tablodaki takim satiri sayisi
 *   insan   = su an bir kisinin yonettigi takim
 *   yapay   = yapay yonetici (bastan yapay + devralinan)
 *   ayrilan = yoneticisi ayrilmis takim (donuk + yapay devir + bosluk)
 *   bosluk  = ayrilip kadrosu havuza donmus, artik hukmen yenik takim
 *   bos     = enCok - yuva (katilabilecek kisi sayisi)
 */
export function doluluk(lig, kurallar) {
  const c = kk(kurallar);
  const t = (lig && lig.takimlar) || [];
  const enCok = Math.max(1, Number((lig && lig.enCokTakim) || c.enCokTakim) || 8);
  // DUZELTME: insan/yapay sayimi GERIYE DONUK okunur (bkz. insanMi/yapayMi).
  // Eskiden yalnizca yeni kisiId/yapay alanlarina bakiliyordu, bu yuzden
  // kayitli her ligde 'katilan 0/8' yaziyordu.
  const insan = t.filter(insanMi).length;
  const yapay = t.filter(yapayMi).length;
  const ayrilan = t.filter(x => x.ayrildi).length;
  const bosluk = t.filter(x => x.ayrildi && x.ayrilmaTuru === AYRILMA.HAVUZ).length;
  // DUZELTME: enAz tavana kirpilir, yoksa lig ne dolar ne baslar.
  const enAz = Math.min(
    Math.max(1, Number((lig && lig.enAzTakim) || c.enAzTakim) || 2), enCok);
  return {
    yuva: t.length, insan, yapay, ayrilan, bosluk,
    bos: Math.max(0, enCok - t.length),
    enAz, enCok,
  };
}

/**
 * Bir kisi lige katilir ve kulubunu kurar.
 * @param {object} lig bosLigKur() ciktisi — YERINDE degistirilir
 * @param {object} kulup {ad, kisa, renk1, renk2, renk3, sekil, desen,
 *                        monogram, yil, yildiz, fDesen, fYaka, sponsor,
 *                        numara, kolRenk, formadaArma, foto}
 * @param {{id:string, ad?:string}} kisi katilan kisi (cevrimdisinda {id:'ben'})
 * @param {object} kurallar
 * @returns {{tamam:boolean, sebep?:string, hatalar?:string[], takim?:object}}
 */
export function katil(lig, kulup, kisi, kurallar, havuzBoyu) {
  const c = kk(kurallar);
  if (!lig) return { tamam: false, sebep: 'Lig yok.' };
  if (lig.durum !== DURUM.KATILIM) {
    return { tamam: false,
      sebep: 'Lig başladı, artık katılım kapalı (durum: ' + lig.durum + ').' };
  }
  const d = doluluk(lig, kurallar);
  if (d.bos <= 0) {
    return { tamam: false,
      sebep: `Lig dolu: ${d.yuva}/${d.enCok} takım.` };
  }
  const kisiId = String((kisi && kisi.id) || '').trim();
  if (!kisiId) return { tamam: false, sebep: 'Katılan kişinin kimliği yok.' };

  const kendi = (lig.takimlar || []).filter(t => t.kisiId === kisiId && !t.ayrildi);
  if (kendi.length >= (Number(c.kisiBasiTakim) || 1)) {
    return { tamam: false,
      sebep: `Bir kişi bu ligde en çok ${c.kisiBasiTakim} takım yönetebilir.` };
  }

  const hatalar = kulupDenetle(kulup, lig, kurallar);
  if (hatalar.length) return { tamam: false, sebep: hatalar[0], hatalar };

  // Kimlik cakismasi SESSIZ olmaz: ayni kimlikle ikinci takim eklenirse
  // fikstur, puan tablosu ve kadro hepsi yanlis takima yazilir.
  const yeniId = takimKimligi(lig, kisiId, false, kurallar);
  if ((lig.takimlar || []).some(t => t.id === yeniId)) {
    // Buraya artik DUSULMEMELI (takimKimligi ilk bos siraya kayiyor).
    // Yine duruyor: dusulurse bu bir IC HATADIR, kullanicinin 'yeniden
    // dene'mesi ise yaramaz — eskiden tam oyle yaziyordu ve kullanici
    // sonsuza kadar deniyordu.
    return { tamam: false,
      sebep: 'İç hata: takım kimliği çakıştı (' + yeniId + '). '
           + 'Yeniden denemek çözmez, ligi kaydedip bildir.' };
  }

  const takim = takimNesnesi(lig, kulup, kisiId, false, kurallar);
  lig.takimlar.push(takim);
  lig.gunluk = (lig.gunluk || []).concat([{
    ne: 'katildi', takim: takim.id, kisi: kisiId, hafta: lig.oynananHafta || 0,
  }]);

  // Dolunca kendiliginden baslama — varsayilan KAPALI, cunku lig sahibinin
  // "herkes gelsin de bakalim" demesi normal.
  // NE YANLISTI: baslat() havuzBoyu VERMEDEN cagriliyordu, yani modulun
  // ozenle yazdigi 'havuz yetiyor mu' denetimi bu yolda HIC kosmuyordu;
  // ustelik baslat() basarisiz olsa bile katil() tamam:true donuyor ve
  // ligin baslamadigini kimse ogrenemiyordu (sessiz yanlis durum).
  let baslatma = null;
  if (c.otoBaslaDolunca && doluluk(lig, kurallar).bos === 0) {
    baslatma = baslat(lig, kurallar, havuzBoyu);
  }
  return { tamam: true, takim, baslatma };
}

/**
 * Yeni takim kimligi.
 * INSAN TAKIMI icin kimlik KISIDEN uretilir ('t_<kisiId>'), sayacdan DEGIL.
 * Sebep: cevrim ici ligde sayac istemcide artarsa iki kisi ayni anda
 * 't3' hesaplar ve biri digerinin takimini EZER. Kisiden ureyen kimlik
 * tanim geregi cakismaz, ustelik tohumlu olcumde de aynisi cikar.
 * Yapay takimlar tek bir yerden eklendigi icin sayac onlara yeter.
 * @param {object} lig
 * @param {string|null} kisiId
 * @param {boolean} yapayDaMi yapay takim mi (modul duzeyindeki yapayMi()
 *        islevini golgelememek icin adi boyle)
 * @param {object} kurallar
 * @returns {string}
 */
export function takimKimligi(lig, kisiId, yapayDaMi, kurallar) {
  const c = kk(kurallar);
  const varOlan = (lig && lig.takimlar) || [];
  const dolu = id => varOlan.some(t => t.id === id);
  if (yapayDaMi) {
    // Sayac kullanilan bir kimlige denk gelirse ileri kayar: kimlik ASLA
    // yeniden kullanilmaz (yoksa eski kadro/sahiplik yanlis takima gider).
    let no = Number((lig && lig.sonrakiTakimNo)) || 1;
    while (dolu(c.yapayOnEki + no)) no++;
    return c.yapayOnEki + no;
  }
  // Cevrimdisi uyumluluk: yerel ligdeki ILK insan takimi 'ben' olur,
  // boylece uygulama.js'teki 'ben' varsayimlari (OLCULDU: uygulama.js'te 33
  // dizgi + draftKadrolar.ben 5 alan erisimi, lig.js'te 1 dizgi) calismaya
  // devam eder ve cevrimdisi tek kisilik oyun bozulmaz.
  const ilkInsan = !varOlan.some(t => t.id === c.yerelKullaniciId);
  if (lig && !lig.cevrimici && ilkInsan) return c.yerelKullaniciId;
  const temiz = String(kisiId || '').replace(/[^A-Za-z0-9_-]/g, '');
  const taban = temiz
    ? c.insanOnEki + '_' + temiz
    : c.insanOnEki + (Number((lig && lig.sonrakiTakimNo)) || 1);
  // NE YANLISTI: kimlik kisi basina TEK uretiliyordu ('t_<kisiId>'), yani
  // kisiBasiTakim = 2 yapildiginda katil() kisi basi denetimini geciyor ama
  // hemen ardindan 'Takim kimligi cakisti' diyordu; mesaj 'yeniden dene'
  // dedigi icin kullanici SONSUZA KADAR deniyordu. Ayrica lig basladiktan
  // sonra ayrilip tekrar katilan kisi de ayni duvara carpiyordu (ayrilan
  // satir ligde kaliyor). NEDEN BOYLE: ilk BOS sira numarasi eklenir, yani
  // kimlik hem cakismaz hem YENIDEN KULLANILMAZ. Tohum bozulmaz: sayac
  // degil, ligdeki varlik sinamasi karar veriyor, ayni girdi ayni kimlik.
  if (!dolu(taban)) return taban;
  let n = 2;
  while (dolu(taban + '_' + n)) n++;
  return taban + '_' + n;
}

/** Yeni takim nesnesi uretir; kimlik sayaci GERI GITMEZ. */
function takimNesnesi(lig, kulup, kisiId, yapayDaMi, kurallar) {
  const c = kk(kurallar);
  const k = kulup || {};
  const id = takimKimligi(lig, kisiId, yapayDaMi, kurallar);
  lig.sonrakiTakimNo = (Number(lig.sonrakiTakimNo) || 1) + 1;

  const ad = String(k.ad || '').trim();
  return {
    id,
    ad,
    // DUZELTME: SAKLANAN kisa kod da kisaDuzelt'ten gecer; eskiden denetim
    // trim'li, kayit trim'siz oldugu icin ' GSK' ile 'GSK' ayni ligde
    // yan yana yasiyordu.
    kisa: kisaDuzelt(k.kisa) || kisaDuzelt(ad.slice(0, 3)),
    renk1: k.renk1 || '#13335C', renk2: k.renk2 || '#FFFFFF',
    renk3: k.renk3 || '#1A1A1A',
    sekil: k.sekil || 'kalkan', desen: k.desen || 'yok',
    monogram: k.monogram || ad.slice(0, 1),
    yil: Number(k.yil) || 2026, yildiz: Number(k.yildiz) || 0,
    fDesen: k.fDesen, fYaka: k.fYaka, sponsor: k.sponsor,
    numara: k.numara, kolRenk: k.kolRenk, formadaArma: k.formadaArma,
    foto: k.foto || '',                 // yoneticinin kendi fotografi
    kullanici: !yapayDaMi,              // lig.js / uygulama.js bu alani okur
    yapay: !!yapayDaMi,
    strateji: yapayDaMi ? (k.strateji || c.yapayDevirStrateji) : null,
    kisiId: yapayDaMi ? null : kisiId,
    hazir: !c.hazirSarti,
    ayrildi: false, ayrilmaTuru: null, ayrilmaHafta: null,
    kadro: [],
    kasa: undefined,                    // baslat() yazar
  };
}

/**
 * Bos yuvalari yapay takimla doldurur. ASLA kendiliginden cagrilmaz —
 * kullanici (ya da kurallar.katilim.yapayDoldur = 'otomatik') ister.
 * @param {object} lig
 * @param {object} kurallar
 * @param {number} [adet] kac yapay takim; verilmezse butun bos yuvalar
 * @returns {{tamam:boolean, sebep?:string, eklenen:object[]}}
 */
export function yapaylarlaDoldur(lig, kurallar, adet) {
  const c = kk(kurallar);
  if (!lig || lig.durum !== DURUM.KATILIM) {
    return { tamam: false, sebep: 'Yapay takım sadece katılım açıkken eklenir.',
             eklenen: [] };
  }
  if (c.yapayDoldur === 'asla') {
    return { tamam: false, sebep: 'Kurallar yapay takıma kapalı '
      + '(katilim.yapayDoldur = "asla").', eklenen: [] };
  }
  // NE YANLISTI: tohum TEK SEFER, cagri basina kuruluyordu. Dort yapayi
  // bir cagrida eklemekle iki+iki eklemek BASKA takimlar uretiyordu
  // (olculdu, lig id 'L1': 4 birden -> Akdeniz, Toros, Van, Trakya;
  // 2+2 -> Akdeniz, Toros, Firat, Marmara). Ayrica sekil/desen/yil cagri
  // ici `i` indeksinden geliyordu, yani bolunmus cagrilarda ayni sekil ve
  // ayni kurulus yili tekrar ediyordu. NEDEN BOYLE DUZELTILDI: tohum artik
  // YUVA NUMARASINDAN uretiliyor, yani kacinci cagrida eklendigi onemsiz.
  // GUVENCE (dar ve dogru): ayni lig kimligi + ayni yuva + ayni var olan
  // adlar = ayni yapay takim. Insan takimlarinin ADI degisirse secim de
  // degisir (adlar o listeden dusuruluyor) — bu kacinilmaz.
  const ligKimlik = String(lig.id || lig.kod || '');
  if (!ligKimlik) {
    // Kimliksiz iki ayri lig ayni yapay kadroyu alirdi ('lig' sabitine
    // dusuyordu); artik yuksek sesle duruyor.
    return { tamam: false, eklenen: [],
      sebep: 'Ligin kimliği yok; yapay takım tohumu kurulamaz.' };
  }
  const d = doluluk(lig, kurallar);
  const n = Math.max(0, Math.min(Number(adet) || d.bos, d.bos));
  const eklenen = [];
  let adBitti = false;
  for (let i = 0; i < n; i++) {
    const yuva = (lig.takimlar || []).length;      // kacinci yuvaya giriyor
    const kalanAdlar = YAPAY_ADLAR.filter(
      x => !(lig.takimlar || []).some(t => t.ad === x[0]));
    if (!kalanAdlar.length) { adBitti = true; break; }
    const rast = uretec(tohumla('yapay-takim|' + ligKimlik + '|' + yuva));
    const j = Math.floor(rast() * kalanAdlar.length);
    const [ad, kisa, r1, r2, r3] = kalanAdlar[j];
    const t = takimNesnesi(lig, {
      ad, kisa, renk1: r1, renk2: r2, renk3: r3,
      sekil: SEKILLER[yuva % SEKILLER.length],
      desen: DESENLER[yuva % DESENLER.length],
      monogram: kisa.slice(0, 1), yil: 1950 + ((yuva * 7) % 70),
      strateji: STRATEJI_SIRASI[yuva % STRATEJI_SIRASI.length],
    }, null, true, kurallar);
    lig.takimlar.push(t);
    eklenen.push(t);
  }
  if (adBitti || eklenen.length < n) {
    return { tamam: true, eklenen,
      sebep: `Hazır yapay takım adı ${YAPAY_ADLAR.length} tane; `
           + `${n} istendi, ${eklenen.length} eklendi.` };
  }
  return { tamam: true, eklenen };
}

// Yapay takim adlari lig.js'teki RAKIP_ADLARI ile AYNI listedir; bu modul
// lig.js'i degistirmedigi icin burada da duruyor. Yama uygulanirken tek
// kaynaga indirilmeli (lig.js RAKIP_ADLARI export edilsin).
const YAPAY_ADLAR = [
  ['Kuzey Kartalları', 'KUZ', '#8B1E2D', '#F2E6C9', '#1A1A1A'],
  ['Ege Fırtınası', 'EGE', '#0E6B63', '#FFFFFF', '#06332F'],
  ['Anadolu Atmacaları', 'AND', '#D97706', '#1A1A1A', '#FFFFFF'],
  ['Marmara United', 'MAR', '#1E3A8A', '#FFFFFF', '#F5C518'],
  ['Toros Aslanları', 'TOR', '#B45309', '#FFF7E6', '#3B1F05'],
  ['Karadeniz FK', 'KRD', '#064E3B', '#A7F3D0', '#022C22'],
  ['Başkent Spor', 'BSK', '#4C1D95', '#EDE9FE', '#2E1065'],
  ['Akdeniz Kalesi', 'AKD', '#0369A1', '#E0F2FE', '#082F49'],
  ['Fırat Gücü', 'FRT', '#7F1D1D', '#FEE2E2', '#450A0A'],
  ['Bozkır Kurtları', 'BOZ', '#374151', '#F3F4F6', '#111827'],
  ['Kapadokya SK', 'KPD', '#9D174D', '#FCE7F3', '#500724'],
  ['Trakya Birlik', 'TRK', '#115E59', '#CCFBF1', '#042F2E'],
  ['Van Yıldızları', 'VAN', '#1D4ED8', '#DBEAFE', '#172554'],
  ['Çukurova FK', 'CUK', '#A16207', '#FEF9C3', '#422006'],
  ['Boğaziçi SK', 'BOG', '#0F172A', '#E2E8F0', '#64748B'],
];
const SEKILLER = ['kalkan', 'daire', 'altigen', 'kalkanus', 'rozet'];
const DESENLER = ['yok', 'dikey', 'capraz', 'yatay', 'yarim'];
const STRATEJI_SIRASI = ['dengeli', 'yildiz', 'kelepir', 'genc'];

// ============================================================
// BASLATMA
// ============================================================

/**
 * Lig baslatilabilir mi? Baslatilamiyorsa SEBEBI ve eksik sayilar doner.
 * @param {object} lig
 * @param {object} kurallar
 * @param {number} havuzBoyu oynanabilir havuzdaki oyuncu sayisi
 *        (veri.js havuzDilimi() ciktisinin uzunlugu)
 * @returns {{tamam:boolean, sebep?:string, eksikTakim:number,
 *            gerekliHavuz:number, havuzBoyu:number, hazirOlmayan:string[],
 *            secenekler:string[]}}
 */
export function baslatilabilirMi(lig, kurallar, havuzBoyu) {
  const c = kk(kurallar);
  const k = kadroKurali(kurallar);
  // NE YANLISTI: `lig.takimlar` null korumasindan ONCE okunuyordu, yani
  // baslatilabilirMi(null, {katilim:{hazirSarti:true}}) TypeError atiyordu
  // (lig silindikten sonra ekran tazelenirken kolayca girilen yol: kart bos
  // gorunmek yerine sayfa yarida kaliyordu). Artik takim listesi EN BASTA
  // ve null-korumali okunuyor.
  const t = (lig && lig.takimlar) || [];
  const d = doluluk(lig, kurallar);
  const gerekliHavuz = d.yuva * (Number(k.toplam) || 15);
  // `hazir === false` STRICT okunuyor: alan HIC YOKSA (eski kayitlar)
  // takim hazir sayilir, yoksa hazirSarti acilinca eski ligler de kilitlenir.
  const hazirOlmayan = c.hazirSarti
    ? t.filter(x => insanMi(x) && x.hazir === false).map(x => x.ad || x.id)
    : [];
  const secenekler = [];
  if (d.bos > 0 && c.yapayDoldur !== 'asla') {
    secenekler.push(`${d.bos} boş yuvayı yapay takımla doldur`);
  }
  const cevap = {
    tamam: false, eksikTakim: Math.max(0, d.enAz - d.yuva),
    gerekliHavuz, havuzBoyu: Number(havuzBoyu) || 0,
    hazirOlmayan, secenekler,
  };
  if (!lig || lig.durum !== DURUM.KATILIM) {
    cevap.sebep = 'Lig zaten başlamış (durum: ' + ((lig || {}).durum) + ').';
    return cevap;
  }
  if (d.yuva < d.enAz) {
    cevap.sebep = `Lig için en az ${d.enAz} takım gerekiyor, ${d.yuva} var.`;
    return cevap;
  }
  if (havuzBoyu !== undefined && Number(havuzBoyu) < gerekliHavuz) {
    cevap.sebep = `Havuz yetmiyor: ${d.yuva} takım × ${k.toplam} oyuncu = `
      + `${gerekliHavuz} gerekiyor, havuzda ${havuzBoyu} var.`;
    return cevap;
  }
  if (hazirOlmayan.length) {
    cevap.sebep = 'Hazır olmayan yönetici var: ' + hazirOlmayan.join(', ');
    return cevap;
  }
  cevap.tamam = true;
  return cevap;
}

/**
 * Bir yonetici "hazirim" (ya da "degilim") der.
 * NE YANLISTI: kurallar.katilim.hazirSarti = true yapildiginda katilan her
 * takim hazir:false doguyordu ve `hazir` alanini true'ya ceviren TEK BIR
 * islev bile yoktu; baslatilabilirMi her cagrida 'Hazir olmayan yonetici
 * var' diyordu, yani lig HIC baslayamiyordu ve kullanici sebebi anlayamiyordu.
 * Yalnizca KATILIM asamasinda ve takimin SAHIBI icin calisir.
 * @param {object} lig YERINDE degistirilir
 * @param {string} takimId
 * @param {boolean} hazirMi
 * @param {object} [kurallar]
 * @param {string} [kisiId] cevrim ici ligde sahiplik denetimi icin
 * @returns {{tamam:boolean, sebep?:string, hazir?:boolean,
 *            hazirSayisi?:number, insan?:number, hepsiHazir?:boolean}}
 */
export function hazirOl(lig, takimId, hazirMi, kurallar, kisiId) {
  if (!lig) return { tamam: false, sebep: 'Lig yok.' };
  if (lig.durum !== DURUM.KATILIM) {
    return { tamam: false,
      sebep: 'Hazır bildirimi sadece katılım açıkken olur (durum: '
             + lig.durum + ').' };
  }
  const t = (lig.takimlar || []).find(x => x.id === takimId);
  if (!t) return { tamam: false, sebep: 'Takım bulunamadı: ' + takimId };
  if (kisiId !== undefined && kisiId !== null && t.kisiId
      && String(t.kisiId) !== String(kisiId)) {
    return { tamam: false, sebep: 'Bu takım senin değil.' };
  }
  t.hazir = !!hazirMi;
  const insanlar = (lig.takimlar || []).filter(insanMi);
  const hazirSayisi = insanlar.filter(x => x.hazir !== false).length;
  return { tamam: true, hazir: t.hazir, hazirSayisi,
    insan: insanlar.length, hepsiHazir: hazirSayisi === insanlar.length };
}

/**
 * Ligi baslatir: katilim kapanir, fikstur BIR KERE uretilir, baslangic
 * kasalari yazilir. Draft acikken sonraki durum 'draft', kapaliyken 'kadro'.
 *
 * FIKSTUR NEDEN BURADA: takim listesi burada kesinlesiyor. Daha sonra
 * uretilirse (orn. draft bitiminde) arada takim degisirse fikstur baska
 * cikar ve oynanmis haftalarin anlami kayar.
 * @param {object} lig YERINDE degistirilir
 * @param {object} kurallar
 * @param {number} [havuzBoyu]
 * @returns {{tamam:boolean, sebep?:string, durum?:string,
 *            takimIdler?:string[], hafta?:number}}
 */
export function baslat(lig, kurallar, havuzBoyu) {
  const d = baslatilabilirMi(lig, kurallar, havuzBoyu);
  if (!d.tamam) return { tamam: false, sebep: d.sebep, secenekler: d.secenekler };

  const e = (kurallar && kurallar.ekonomi) || {};
  const bas = e.acik ? (Number(e.baslangicKasa) || 0) : 0;
  for (const t of lig.takimlar) {
    if (t.kasa === undefined || t.kasa === null) t.kasa = bas;
  }

  lig.fikstur = fiksturUret(lig.takimlar.map(t => t.id),
    (kurallar && kurallar.fikstur) || {});
  lig.sonuclar = [];
  lig.oynananHafta = 0;
  lig.durum = ((kurallar && kurallar.draft) || {}).acik
    ? DURUM.DRAFT : DURUM.KADRO;
  lig.basladi = true;
  lig.gunluk = (lig.gunluk || []).concat([{ ne: 'basladi', durum: lig.durum }]);
  return { tamam: true, durum: lig.durum,
    takimIdler: lig.takimlar.map(t => t.id), hafta: lig.fikstur.length };
}

/**
 * Kadrolar tamamlandiktan sonra sezona gecer.
 * EKSIK KADROYU GECIRMEZ: 11 kisi cikaramayan takimla mac oynatmak
 * ekranda hata vermez, sadece YANLIS skor uretir.
 * @param {object} lig
 * @param {object} kurallar
 * @returns {{tamam:boolean, sebep?:string, eksikler?:Array<{takim:string, kadro:number}>,
 *            yayinGeliri?:number}}
 */
export function sezonaGec(lig, kurallar) {
  if (!lig || (lig.durum !== DURUM.DRAFT && lig.durum !== DURUM.KADRO)) {
    return { tamam: false,
      sebep: 'Sezona ancak draft/kadro aşamasından geçilir (durum: '
             + ((lig || {}).durum) + ').' };
  }
  const k = kadroKurali(kurallar);
  const enAz = Number(k.ilkOnbir) || 11;
  const eksikler = (lig.takimlar || [])
    .filter(t => !(t.ayrildi && t.ayrilmaTuru === AYRILMA.HAVUZ))
    .filter(t => (t.kadro || []).length < enAz)
    .map(t => ({ takim: t.ad || t.id, kadro: (t.kadro || []).length }));
  if (eksikler.length) {
    return { tamam: false, eksikler,
      sebep: `${eksikler.length} takım ilk 11 çıkaramıyor (en az ${enAz} oyuncu).` };
  }
  const g = gelirleriYaz(lig, kurallar);
  lig.durum = DURUM.SEZON;
  lig.gunluk = (lig.gunluk || []).concat([{ ne: 'sezon', yayin: g.yayinGeliri }]);
  return { tamam: true, yayinGeliri: g.yayinGeliri };
}

/**
 * Yayin gelirini yazar VE hesabin girdilerini lige kaydeder.
 * SEBEP OLCULDU (FARK-VE-KARAR 3.7): draftla kurulan lig ayri yoldan
 * gectigi icin kasa null kaliyor, ekranda 0 goruluyordu. ekonomi.js
 * yayinGeliriniAl() de `Number(null) || 0` yaptigi icin eksik yazilan
 * gelir SESSIZCE 0 olur. Girdiyi yanina yazmak sayiyi denetlenebilir yapar.
 * @param {object} lig
 * @param {object} kurallar
 * @returns {{yayinGeliri:number, kaynak:string, kadroSayisi:number}}
 */
export function gelirleriYaz(lig, kurallar) {
  const e = (kurallar && kurallar.ekonomi) || {};
  const kadrolar = (lig.takimlar || []).map(t => t.kadro || []);
  const dolu = kadrolar.filter(x => x.length);
  const otoHesap = dengeliYayinGeliri(kadrolar, kurallar);
  // NE YANLISTI: kural SABIT SAYI verdiginde bile lige OTO hesap
  // yaziliyordu. ekonomi.js yayinGeliriniAl() ise sabit sayiyi kullaniyor,
  // yani EKRAN ile KASAYA GIREN PARA farkli oluyordu (ornek: kural 3 iken
  // lige 0,08 yazilip kasaya 3,00 giriyordu; 14 haftada takim basina
  // 14 x 2,92 = 40,9 birim fark, hicbir hata mesaji yok).
  // DERS (bugun ucuncu kez): YAZILAN yer ile OKUNAN yer ayni olmali.
  // Asagidaki kosul ekonomi.js yayinGeliriniAl() ile BIREBIR AYNI olmak
  // zorunda; o degisirse burasi da degisir.
  const y = e.yayinGeliri;
  const otoMu = (y === 'oto' || y === undefined || y === null || y === '');
  const yururlukte = otoMu ? otoHesap : (Number(y) || 0);
  lig.yayinGeliri = yururlukte;
  lig.yayinGeliriKaynagi = otoMu
    ? `oto · ${dolu.length} kadro üzerinden`
    : `kural · sabit ${yururlukte} (oto olsaydı ${otoHesap})`;
  return { yayinGeliri: yururlukte, kaynak: lig.yayinGeliriKaynagi,
           oto: otoMu, otoHesap, kadroSayisi: dolu.length };
}

/**
 * HAFTA OYNANABILIR MI? — bu modulun EN AGIR kusurunun kapisi.
 *
 * NE YANLISTI: baslat() fiksturu takim listesi kesinlesince uretiyor, ama o
 * anda butun kadrolar BOS ve durum 'draft'/'kadro'. Hafta oynatmayi hicbir
 * sey durdurmuyordu: uygulama.js ligVarMi() yalnizca `lig.fikstur.length`e
 * bakiyor, DURUMU SORMUYOR. Bos kadroyla simulasyon COKMUYOR, sadece
 * tamamen sahte skor uretiyor: simulasyon.js ilkOnbir([]) -> [],
 * takimGucu([]) bos listede ort/zirve 50 donuyor, yani hucum=orta=defans=50
 * ve bekle(65,60) = 1,49 beklenen gol; ekrana 2-1, 1-1 gibi INANDIRICI
 * skorlar yaziliyor, golcu alani '-' ve oyuncuId null. 14 hafta oynanip
 * puan tablosu doluyor, sonra sezonaGec() '8 takim ilk 11 cikaramiyor'
 * diyor ve lig GERI ALINAMIYOR. Tam olarak 'sessiz yanlis sayi' sinifi.
 *
 * NEDEN BOYLE DUZELTILDI: tek kapi, tek kaynak. Ekranin sordugu soru ile
 * motorun sordugu soru ayni islev olmali; ikisi ayri yazilirsa biri
 * degisince digeri sessizce eski kalir.
 *
 * ESKI KAYITLAR BOZULMAZ: `lig.durum` alani olmayan (bu modulden once
 * kurulmus) ligler ESKIDEN OLDUGU GIBI oynatilir — orada fikstur ancak
 * kadrolar dolduktan sonra uretildigi icin bos kadro tuzagi yok.
 * @param {object} lig
 * @param {object} [kurallar]
 * @returns {{tamam:boolean, sebep?:string, durum:string|null,
 *            oynanan:number, hafta:number, bosKadro:string[]}}
 */
export function haftaOynanabilirMi(lig, kurallar) {
  const k = kadroKurali(kurallar);
  const enAz = Number(k.ilkOnbir) || 11;
  const t = (lig && lig.takimlar) || [];
  const f = (lig && lig.fikstur) || [];
  const oynanan = Number((lig && lig.oynananHafta)) || 0;
  const cevap = { tamam: false, durum: (lig && lig.durum) || null,
    oynanan, hafta: f.length, bosKadro: [] };
  if (!lig) { cevap.sebep = 'Lig yok.'; return cevap; }
  if (!f.length) { cevap.sebep = 'Fikstür yok.'; return cevap; }
  if (oynanan >= f.length) {
    cevap.sebep = `Sezon bitti: ${oynanan}/${f.length} hafta oynandı.`;
    return cevap;
  }
  // Durum alani olmayan ESKI lig: eski davranis korunur.
  if (lig.durum !== undefined && lig.durum !== null && lig.durum !== '') {
    if (lig.durum !== DURUM.SEZON) {
      cevap.sebep = lig.durum === DURUM.DRAFT || lig.durum === DURUM.KADRO
        ? 'Kadrolar bitmeden hafta oynanmaz: önce kadroları tamamla, '
          + 'sonra sezona geç (durum: ' + lig.durum + ').'
        : 'Lig sezonda değil (durum: ' + lig.durum + ').';
      return cevap;
    }
  }
  // Son emniyet: sezonda bile kadrosu eksik takim varsa skor sahtedir.
  // Kadrosu havuza donmus (ayrilmis) takim HARIC — onun maclari hukmen.
  cevap.bosKadro = t
    .filter(x => !(x.ayrildi && x.ayrilmaTuru === AYRILMA.HAVUZ))
    .filter(x => (x.kadro || []).length < enAz)
    .map(x => x.ad || x.id);
  if (cevap.bosKadro.length) {
    cevap.sebep = `${cevap.bosKadro.length} takım ilk 11 çıkaramıyor `
      + `(en az ${enAz} oyuncu): ` + cevap.bosKadro.join(', ')
      + '. Bu kadrolarla üretilen skor gerçek değildir.';
    return cevap;
  }
  cevap.tamam = true;
  return cevap;
}

/**
 * Sezonu kapatir. Sezon sonu geliri lig.js sezonGeliriDagit() ile
 * AYRICA dagitilir; bu islev onun yerine gecmez.
 * @param {object} lig
 * @returns {{tamam:boolean, sebep?:string}}
 */
export function sezonuBitir(lig) {
  if (!lig || lig.durum !== DURUM.SEZON) {
    return { tamam: false, sebep: 'Sezon açık değil.' };
  }
  if (lig.oynananHafta < (lig.fikstur || []).length) {
    return { tamam: false,
      sebep: `Oynanmamış hafta var: ${lig.oynananHafta}/${lig.fikstur.length}.` };
  }
  lig.durum = DURUM.BITTI;
  return { tamam: true };
}

// ============================================================
// AYRILMA
// ============================================================

/**
 * Bir yonetici ligi birakir. Uc secenek: 'havuz' | 'donar' | 'yapay'.
 * Secim verilmezse kurallardan gelir (lig basladi mi bakilir).
 *
 * TAKIM LISTEDEN SILINMEZ (lig basladiysa): lig.js puanDurumu() tabloda
 * olmayan kimlige rastlayinca o maci atliyor, yani silinen takimla oynanmis
 * maclar herkesin puanindan SESSIZCE dusuyor.
 * @param {object} lig
 * @param {string} takimId
 * @param {object} kurallar
 * @param {string} [secim] AYRILMA degerlerinden biri
 * @returns {{tamam:boolean, sebep?:string, tur?:string, takim?:string,
 *            havuzaDonen?:string[], hukmenMac?:number, kalanInsan?:number,
 *            sahipsiz?:boolean, yapayHenuzOynamiyor?:boolean}}
 */
export function ayril(lig, takimId, kurallar, secim) {
  const c = kk(kurallar);
  if (!lig) return { tamam: false, sebep: 'Lig yok.' };
  const t = (lig.takimlar || []).find(x => x.id === takimId);
  if (!t) return { tamam: false, sebep: 'Takım bulunamadı: ' + takimId };
  if (t.ayrildi) return { tamam: false, sebep: 'Bu takımın yöneticisi zaten ayrılmış.' };

  const basladi = lig.durum !== DURUM.KATILIM;
  const draftta = lig.durum === DURUM.DRAFT;
  const istenen = secim
    || (basladi ? (draftta ? c.ayrilmaDraft : c.ayrilmaSonra) : c.ayrilmaOnce);
  if (istenen !== AYRILMA.HAVUZ && istenen !== AYRILMA.DONAR
      && istenen !== AYRILMA.YAPAY) {
    return { tamam: false, sebep: 'Bilinmeyen ayrılma türü: ' + istenen };
  }
  // NE YANLISTI (1): lig baslamadan ayrilmada `secim` parametresine HIC
  // bakilmiyordu; kullanici 'kulubum yapay yoneticiyle devam etsin' dese
  // bile takim diziden siliniyor ve rapora tur:'havuz' yaziliyordu. Ekran
  // 'kadron havuza dondu' derken kullanici tam tersini istemisti.
  // NEDEN BOYLE DUZELTILDI: lig baslamadan fikstur/puan YOK, yani yapay
  // devir ya da donma TASIYACAK bir tarih de yok; secim sessizce
  // cevrilmek yerine NET REDDEDILIYOR. Her durumda `istenen` ve
  // `uygulanan` turler AYRI alanlarda doner (rapor artik yalan soylemez).
  let tur = istenen;
  const notlar = [];
  if (!basladi && istenen !== AYRILMA.HAVUZ) {
    return { tamam: false, istenen, uygulanan: null,
      sebep: 'Lig başlamadan yapay devir ya da dondurma yok: takım tamamen '
           + 'silinir. Kadro havuza dönsün diyorsan "havuz" seç.' };
  }
  // NE YANLISTI (2): draft surerken ayrilma drafti KALICI olarak
  // kilitliyordu. draft.secimSirasi ayrilan takimin kalan haklarini
  // tasimaya devam ediyor; takim yapay degilse otomatik secim zinciri o
  // takimda duruyor (uygulama.js draftYapaylariYurut() 'ben' ve her insan
  // takiminda duruyor — kod okundu), draft.simdiki ilerlemiyor, draft ASLA
  // bitmiyor, sezonaGec() hic cagrilamiyor.
  // NEDEN BOYLE DUZELTILDI: draft acikken tur ZORLA kurallardaki
  // ayrilmaDraft'a (varsayilan 'yapay') cevrilir, cunku kadroyu
  // tamamlayacak tek yol devralan yapay yoneticidir; ayrica cagirana
  // `draftTemizligi` doner ki secim sirasini suzebilsin.
  if (draftta && tur !== c.ayrilmaDraft) {
    notlar.push('Draft sürerken ayrılma türü "' + tur + '" yerine "'
      + c.ayrilmaDraft + '" uygulandı: yoksa draft sırası bu takımda '
      + 'durur ve lig kilitlenir.');
    tur = c.ayrilmaDraft;
  }

  // LIG BASLAMADAN: takim tamamen silinir, tarih yok, zarar yok.
  if (!basladi) {
    const donen = (t.kadro || []).map(o => o.id);
    lig.takimlar = lig.takimlar.filter(x => x.id !== takimId);
    lig.gunluk = (lig.gunluk || []).concat([{
      ne: 'ayrildi', takim: takimId, tur: AYRILMA.HAVUZ, hafta: 0,
    }]);
    return { tamam: true, tur: AYRILMA.HAVUZ, istenen,
      uygulanan: AYRILMA.HAVUZ, takim: takimId, silindi: true,
      kisa: t.kisa || null, kisiId: t.kisiId || null,
      havuzaDonen: donen, serbesteDonen: donen, hukmenMac: 0, notlar,
      kalanInsan: doluluk(lig, kurallar).insan };
  }

  // LIG BASLADIKTAN SONRA: satir kalir, tarih korunur.
  t.ayrildi = true;
  t.ayrilmaTuru = tur;
  t.ayrilmaHafta = lig.oynananHafta || 0;
  t.kisiId = null;
  t.hazir = true;

  let havuzaDonen = [];
  let serbesteDonen = [];
  let hukmen = 0;
  if (tur === AYRILMA.HAVUZ) {
    const kadro = (t.kadro || []).slice();
    // NE YANLISTI: hangi asamada olursa olsun kadro lig.waiverListesi'ne
    // atiliyordu. waiver.js serbestOyuncular() waiver'dakileri HARIC
    // tutuyor (okudum: `!waiver.has(o.id)`), waiverIsle() ise yalnizca
    // sezonda kosuyor; sezon hic baslamadiysa o oyuncular KIMSENIN
    // alamadigi bir arafta kaliyordu. NEDEN BOYLE: sezon baslamadan
    // (draft/kadro asamasi) oyuncular DOGRUDAN serbeste doner, waiver
    // sirasi yalnizca sezon ici icindir.
    const sezondaMi = lig.durum === DURUM.SEZON;
    havuzaDonen = kadro.map(o => o.id);
    if (sezondaMi) {
      serbesteDonen = [];
      lig.waiverListesi = (lig.waiverListesi || []).concat(
        kadro.map(o => ({
          oyuncuId: o.id, oyuncuAd: o.ad, eskiTakim: takimId,
          dusenHafta: lig.oynananHafta || 0, ayrilmaIle: true,
        })));
    } else {
      // Sahiplik kadrodan dusuyor, waiver'a girmiyor: oyuncular
      // serbestOyuncular() listesinde hemen gorunur.
      serbesteDonen = kadro.map(o => o.id);
    }
    t.kadro = [];
    t.sabitOnbir = null;
    t.kullanici = false;
    // Kadrosu olmayan takim mac oynayamaz; kalan maclari HUKMEN.
    hukmen = kalanMacSayisi(lig, takimId);
  } else if (tur === AYRILMA.DONAR) {
    t.donuk = true;          // transfer.js / waiver.js bu alani okuyacak (yama)
    t.kullanici = false;
  } else {
    t.yapay = true;
    t.kullanici = false;
    t.strateji = t.strateji || c.yapayDevirStrateji;
  }

  // Takimin kadrosundaki oyuncular ayrilan takimda kaldiysa (donar/yapay)
  // tek sahiplik degismez — bu bilincli: oyuncular havuza donmez.
  lig.gunluk = (lig.gunluk || []).concat([{
    ne: 'ayrildi', takim: takimId, tur, hafta: lig.oynananHafta || 0,
  }]);

  const kalanInsan = doluluk(lig, kurallar).insan;
  return {
    tamam: true, tur, istenen, uygulanan: tur, takim: takimId,
    kisa: t.kisa || null, havuzaDonen, serbesteDonen, hukmenMac: hukmen,
    kalanInsan, sahipsiz: kalanInsan === 0, notlar,
    // Draft acikken cagiran draft.secimSirasi'ni bu takimdan SUZMEK ve
    // draft.simdiki'yi kaydirmak zorunda degildir (takim artik yapay, yani
    // otomatik secim zinciri calisir), ama isterse bu alanla suzebilir.
    draftTemizligi: draftta ? takimId : null,
    // DURUSTLUK: 'yapay' su an kadroyu aynen oynatir, transfer/waiver yapmaz.
    yapayHenuzOynamiyor: tur === AYRILMA.YAPAY,
  };
}

/** Takimin fiksturde oynanmamis mac sayisi. */
function kalanMacSayisi(lig, takimId) {
  let n = 0;
  const f = lig.fikstur || [];
  for (let h = lig.oynananHafta || 0; h < f.length; h++) {
    for (const m of (f[h].maclar || [])) {
      if (m.ev === takimId || m.dep === takimId) n++;
    }
  }
  return n;
}

/**
 * Hukmen mac sonucu uretir (kadrosu havuza donmus takim icin).
 * Skor kurallardan gelir: katilim.hukmenSkor (varsayilan 3-0).
 * @param {object} lig
 * @param {number} hafta
 * @param {string} evId
 * @param {string} depId
 * @param {object} kurallar
 * @returns {object|null} lig.sonuclar bicimindeki sonuc, hukmen degilse null
 */
export function hukmenMac(lig, hafta, evId, depId, kurallar) {
  const c = kk(kurallar);
  const bosMu = id => {
    const t = (lig.takimlar || []).find(x => x.id === id);
    return !!(t && t.ayrildi && t.ayrilmaTuru === AYRILMA.HAVUZ);
  };
  const ev = bosMu(evId), dep = bosMu(depId);
  if (!ev && !dep) return null;
  // NE YANLISTI: `const [g, k] = c.hukmenSkor || [3, 0];` kuralin DIZI
  // oldugunu varsayiyordu. hukmenSkor = [3] yazilirsa k=undefined olup
  // lig.js puanDurumu() icinde butun tabloyu NaN yapiyordu (iki takim da
  // beraberlik puani aliyor, siralama bozuluyor, ekranda NaN); hukmenSkor
  // = 3 yazilirsa 'number is not iterable' atip haftayi hic oynatmiyordu.
  // Kurallar kullanicinin DEGISTIRMESI icin var, o yuzden okuma tarafi
  // bozuk girdiye dayanmak zorunda (bkz. ikiSayi).
  const [g, k] = ikiSayi(c.hukmenSkor, KATILIM_KURALLARI.hukmenSkor);
  const [i1, i2] = ikiSayi(c.hukmenIkiTaraf, KATILIM_KURALLARI.hukmenIkiTaraf);
  let evGol, depGol;
  if (ev && dep) { evGol = i1; depGol = i2; }
  else if (ev) { evGol = k; depGol = g; }
  else { evGol = g; depGol = k; }
  return {
    hafta, ev: evId, dep: depId,
    // Number() ile SABITLENIR: puan tablosuna metin ya da undefined gitmez.
    evGol: Number(evGol) || 0, depGol: Number(depGol) || 0,
    olaylar: [],                      // kralliklar() bu diziyi dolasir
    istatistik: { evSut: 0, depSut: 0, evGuc: 0, depGuc: 0,
                  evBeklenen: 0, depBeklenen: 0, hukmen: true },
    hukmen: true,
    hukmenSebep: (ev && dep) ? 'iki takımın da yöneticisi ayrıldı'
      : 'yöneticisi ayrıldı, kadro havuza döndü',
  };
}

/**
 * O haftanin hukmen yazilacak maclari. haftaOynat() bu maclari
 * simulasyona SOKMAMALI (bos kadro = anlamsiz skor).
 * @param {object} lig
 * @param {object} kurallar
 * @returns {object[]} hukmen sonuclari (bos olabilir)
 */
export function haftaninHukmenleri(lig, kurallar) {
  const h = (lig.fikstur || [])[lig.oynananHafta || 0];
  if (!h) return [];
  return (h.maclar || [])
    .map(m => hukmenMac(lig, h.hafta, m.ev, m.dep, kurallar))
    .filter(Boolean);
}

/**
 * Bu kisinin bu ligdeki takim kimligi.
 * Cevrimdisi uyumluluk: kisi bulunamazsa yerel kullanici kimligi ('ben')
 * ligde varsa o doner — eski kayitlar bozulmasin.
 * @param {object} lig
 * @param {string} kisiId
 * @param {object} [kurallar]
 * @returns {string|null}
 */
export function benimTakimId(lig, kisiId, kurallar) {
  const c = kk(kurallar);
  const t = (lig && lig.takimlar) || [];
  const benim = t.find(x => x.kisiId && x.kisiId === kisiId && !x.ayrildi);
  if (benim) return benim.id;
  // NE YANLISTI: yedek yol KOSULSUZDU. (a) Cevrim ici ligde eski bir 'ben'
  // satiri varsa takimi olmayan HERKESE 'ben' veriliyor, yani baskasinin
  // kadrosunu yonetiyor gorunuyordu. (b) 'ben' takiminin yoneticisi
  // ayrildiktan sonra bile ayni kimlik geri veriliyor, kullanici bos
  // kadroyla hukmen yenilen bir takimi kendi takimi saniyordu.
  // NEDEN BOYLE: yedek yol SADECE cevrimdisi lig icin ve SADECE ayrilmamis
  // takim icin gecerli; cevrim ici ligde sahiplik yalnizca kisiId ile.
  if (!(lig && lig.cevrimici)) {
    const yerel = t.find(x => x.id === c.yerelKullaniciId && !x.ayrildi);
    if (yerel) return yerel.id;
  }
  return null;
}

/**
 * Ekrana yazilacak butun katilim sayilari tek yerde — her biri
 * bagimsiz dogrulanabilsin diye formuluyle birlikte.
 * @param {object} lig
 * @param {object} kurallar
 * @returns {object}
 */
export function ozet(lig, kurallar) {
  const d = doluluk(lig, kurallar);
  const k = kadroKurali(kurallar);
  return {
    durum: (lig || {}).durum || null,
    kod: (lig || {}).kod || null,
    yuva: d.yuva, insan: d.insan, yapay: d.yapay,
    ayrilan: d.ayrilan, bosluk: d.bosluk, bos: d.bos,
    enAz: d.enAz, enCok: d.enCok,
    gerekliHavuz: d.yuva * (Number(k.toplam) || 15),
    hafta: ((lig || {}).fikstur || []).length,
    oynanan: (lig || {}).oynananHafta || 0,
    yayinGeliri: (lig || {}).yayinGeliri,
    yayinGeliriKaynagi: (lig || {}).yayinGeliriKaynagi,
    // Toplam denetimi: yuva = insan + yapay + (yoneticisiz donuk/bosluk).
    // NE YANLISTI: sayimlar yeni alanlara (kisiId/yapay) bakiyor, bu
    // denetim ise eski alana; kayitli HER ligde tutarli:false cikiyor ve
    // modulun kendi alarmi her acilista yanlis caliyordu. Artik ucu de
    // ayni kaynaktan (insanMi/yapayMi) okuyor — DERS: olcum ile cizim
    // ayni kaynaktan gelmeli.
    tutarli: d.yuva === d.insan + d.yapay
      + ((lig || {}).takimlar || []).filter(
          t => t.ayrildi && !yapayMi(t)).length,
  };
}

// ============================================================
// SUNUCU ISLEMLERI (Firestore) — tek sahipligin bel kemigi
// ============================================================
//
// js/sunucu.js'te sahiplik zaten ISLEM (transaction) icinde korunuyor:
// sahipler/{oyuncuId} belgesi VARSA kapma reddediliyor. Katilim ve draft
// icin ayni kalip gerekiyor, cunku cakisma sadece oyuncuda degil:
//   - iki kisi ayni anda SON yuvaya katilabilir      -> 9. takim olusur
//   - iki kisi ayni kisa kodu ('GSK') alabilir       -> tabloda iki GSK
//   - draftta siradaki takim iki oyuncuyu ayni anda alabilir
//   - ayni oyuncuya iki takim ayni anda basabilir    -> cift sahiplik
//
// COZUM: benzersiz olmasi gereken her sey BELGE KIMLIGI olur. Firestore'da
// bir belgenin varligi islem icinde atomik okunur:
//   ligler/{ligId}                        {durum, takimSayisi, enCokTakim}
//   ligler/{ligId}/uyeler/{kisiId}        {takim}       <- kisi basi tek takim
//   ligler/{ligId}/kisalar/{KISA}         {takim}       <- kisa kod tekligi
//   ligler/{ligId}/takimlar/{takimId}     {ad, kisa, ...}
//   ligler/{ligId}/sahipler/{oyuncuId}    {takim}       <- TEK SAHIPLIK
//   ligler/{ligId}/draft/durum            {simdiki, secimSirasi}
//
// Asagidaki islevler bu islemleri VERI olarak uretir. Boylece:
//   1. sunucu.js'e eklenecek tek bir genel `islem(plan)` yetiyor,
//   2. ayni plan cevrimdisinda planiYerelUygula() ile kosuluyor,
//   3. kural dogrulugu TARAYICIDA SUNUCUSUZ olculebiliyor.

/**
 * Sunucudaki LIG belgesi. Plan kosullarindaki butun SINIRLAR buradan
 * okunur, cagiranin verdigi bir nesneden DEGIL.
 * NE YANLISTI: planiYerelUygula() sinirlari cagiranin `baglam`indan
 * okuyabiliyordu (baglam belgeyi EZIYORDU). Ayni kosul bicimi sunucuya
 * tasindiginda istemci KENDI TAVANINI yukseltebilirdi — teklik planlarinin
 * butun amacini bosa cikarir. Artik sinirlar lig belgesinde, lig belgesini
 * de lig kurulurken sunucu yazar.
 * @param {object} lig
 * @param {object} kurallar
 * @returns {object} ligler/{ligId} belgesinin icerigi
 */
export function ligBelgesi(lig, kurallar) {
  const c = kk(kurallar);
  const k = kadroKurali(kurallar);
  const d = doluluk(lig, kurallar);
  return {
    durum: (lig || {}).durum || DURUM.KATILIM,
    sezon: (lig || {}).sezon || null,
    takimSayisi: d.yuva,
    enCokTakim: d.enCok,
    enAzTakim: d.enAz,
    kisiBasiTakim: Math.max(1, Number(c.kisiBasiTakim) || 1),
    kadroToplam: Number(k.toplam) || 15,
    enCokKaleci: Number(k.enCokKaleci) || 2,
    // Butce ekonomi.butce'de yasar (kurallar.js'teki goc notu: eskiden
    // kadro.butce'ye yaziliyordu ama onu HICBIR YER OKUMUYORDU).
    butce: Number(((kurallar || {}).ekonomi || {}).butce) || 0,
    butceKullan: ((kurallar || {}).draft || {}).butceKullan !== false,
    sonrakiTakimNo: Number((lig || {}).sonrakiTakimNo) || 1,
  };
}

/**
 * Lige katilma islemi plani (atomik).
 * @param {object} lig
 * @param {object} kulup
 * @param {{id:string}} kisi
 * @param {object} kurallar
 * @returns {{ad:string, kosullar:object[], yazilar:object[]}}
 */
export function katilmaPlani(lig, kulup, kisi, kurallar) {
  const c = kk(kurallar);
  // DUZELTME: kisa kod TEK kuraldan (eskiden burada trim YOKTU, yani
  // ' GSK' ile 'GSK' iki ayri belge kimligi olup teklik kayboluyordu).
  const kisa = kisaDuzelt((kulup || {}).kisa);
  const kisiId = String((kisi || {}).id || '').trim();
  const takimId = takimKimligi(lig, kisiId, false, kurallar);
  // DUZELTME: belgeKimligiGuvenliMi() yazilmisti ama belge kimligi olarak
  // kullanilan kisiId ve kisa uzerinde UYGULANMIYORDU. '/' iceren bir
  // kisiId Firestore yolunu kaydirir, teklik BASKA bir yere yazilir ve
  // sessizce kaybolur. Artik plan uretilmeden once duruyor.
  for (const [ad, deger] of [['kişi kimliği', kisiId],
                             ['kısa kod', kisa], ['takım kimliği', takimId]]) {
    if (!belgeKimligiGuvenliMi(deger)) {
      return { ad: 'ligeKatil', hata: 'Belge kimliği olarak kullanılamaz ('
        + ad + '): "' + deger + '".', kosullar: [], yazilar: [] };
    }
  }
  const k = kulup || {};
  // DUZELTME: plan takim belgesine yalnizca {kisiId, kisa, ad} yaziyordu;
  // kullanicinin 11 Kasim karari TAM OLARAK "her yeni gelen kisi kendi
  // fotografini formasini koyacak" — renk/sekil/desen/forma/foto sunucuya
  // HIC tasinmiyordu. Ayrica islem 'yaz' (set) oldugu icin sunucu.js
  // takimKaydet()'in yazdigi alanlari SILIYORDU; artik 'birlestir'.
  const takimVeri = {
    id: takimId, kisiId, kisa, ad: String(k.ad || '').trim(),
    renk1: k.renk1, renk2: k.renk2, renk3: k.renk3,
    sekil: k.sekil, desen: k.desen, monogram: k.monogram,
    yil: Number(k.yil) || 0, yildiz: Number(k.yildiz) || 0,
    fDesen: k.fDesen, fYaka: k.fYaka, sponsor: k.sponsor,
    numara: k.numara, kolRenk: k.kolRenk, formadaArma: k.formadaArma,
    foto: k.foto || '',
    kullanici: true, yapay: false, hazir: !c.hazirSarti,
    ayrildi: false, kadro: [],
  };
  return {
    ad: 'ligeKatil',
    kosullar: [
      { yol: ['ligler', lig.id], alan: 'durum', esit: DURUM.KATILIM,
        sebep: 'Lig başladı, katılım kapalı.' },
      { yol: ['ligler', lig.id], alan: 'takimSayisi', kucuk: 'enCokTakim',
        sebep: 'Lig dolu.' },
      // DUZELTME: eski kosul (`uyeler/{kisiId} olmali:'yok'`)
      // kisiBasiTakim kuralini TAMAMEN yok sayiyordu — kural 2 olsa bile
      // ikinci takim reddediliyordu. Artik uye belgesi takim DIZISI tutar
      // ve sinir SUNUCUDAKI lig belgesinden okunur.
      { yol: ['ligler', lig.id, 'uyeler', kisiId], dizi: 'takimlar',
        kucuk: 'kisiBasiTakim', sinirYol: ['ligler', lig.id],
        sebep: 'Bu kişi bu ligde izin verilen takım sayısına ulaştı.' },
      { yol: ['ligler', lig.id, 'kisalar', kisa], olmali: 'yok',
        sebep: `"${kisa}" kısa kodu alınmış.` },
      { yol: ['ligler', lig.id, 'takimlar', takimId], olmali: 'yok',
        sebep: 'İç hata: takım kimliği çakıştı (' + takimId + ').' },
    ],
    yazilar: [
      { yol: ['ligler', lig.id, 'takimlar', takimId], islem: 'birlestir',
        veri: takimVeri },
      { yol: ['ligler', lig.id, 'uyeler', kisiId], islem: 'diziyeEkle',
        dizi: 'takimlar', deger: takimId },
      { yol: ['ligler', lig.id, 'kisalar', kisa], islem: 'yaz',
        veri: { takim: takimId } },
      { yol: ['ligler', lig.id], islem: 'artir',
        alan: 'takimSayisi', deger: 1 },
      { yol: ['ligler', lig.id], islem: 'artir',
        alan: 'sonrakiTakimNo', deger: 1 },
    ],
  };
}

/**
 * Draft secimi islemi plani — tek sahiplik VE sira, ayni islemde.
 * Ikinci tiklayan kisi reddedilir, cunku islem icinde okudugu `simdiki`
 * zaten ilerlemis olur (Firestore islemi cakismada bastan koşar).
 * @param {object} lig
 * @param {{simdiki:number, secimSirasi:Array}} draft
 * @param {string} takimId
 * @param {string} oyuncuId
 * @returns {{ad:string, kosullar:object[], yazilar:object[]}}
 */
export function draftSecimPlani(lig, draft, takimId, oyuncu, kurallar) {
  const sira = Number((draft || {}).simdiki) || 0;
  // Oyuncu hem kimlik (eski cagri bicimi) hem nesne olarak kabul edilir.
  const o = (oyuncu && typeof oyuncu === 'object') ? oyuncu : { id: oyuncu };
  const oyuncuId = String(o.id == null ? '' : o.id);
  if (!belgeKimligiGuvenliMi(oyuncuId)) {
    return { ad: 'draftSecimi', hata: 'Oyuncu kimliği belge kimliği olarak '
      + 'kullanılamaz: "' + oyuncuId + '".', kosullar: [], yazilar: [] };
  }
  const kosullar = [
    { yol: ['ligler', lig.id], alan: 'durum', esit: DURUM.DRAFT,
      sebep: 'Draft açık değil.' },
    { yol: ['ligler', lig.id, 'draft', 'durum'], alan: 'simdiki', esit: sira,
      sebep: 'Sıra ilerledi, seçimin geçersiz — ekranı tazele.' },
    // NE YANLISTI: kosul `draft/durum` belgesinde `siradakiTakim` ALANINI
    // ariyordu; draft.js draftKur() boyle bir alan URETMIYOR (dosyada
    // arayarak dogruladim: {baslangicSirasi, secimSirasi, simdiki,
    // secimler, bitti}). Yerelde v=undefined !== takimId oldugu icin HER
    // secim 'Sira sende degil' ile reddediliyordu, yani cevrim ici draft
    // HIC calismiyordu. NEDEN BOYLE DUZELTILDI: siradaki takim artik
    // `simdiki` uzerinden TUREYOR (secimSirasi[simdiki].takim), yani
    // cekirdek draft.js'in kendi veri bicimi degismeden calisiyor ve
    // sira denetimi sunucuda, tek islemde yapiliyor.
    { yol: ['ligler', lig.id, 'draft', 'durum'], dizi: 'secimSirasi',
      indeksAlan: 'simdiki', altAlan: 'takim', esit: takimId,
      sebep: 'Sıra sende değil.' },
    { yol: ['ligler', lig.id, 'sahipler', oyuncuId], olmali: 'yok',
      sebep: 'Bu oyuncu bir saniye önce başka takıma gitti.' },
    // NE YANLISTI: plan sahiplik ve sirayi koruyor ama KADRO ve PARA
    // kurallarinin hicbirini denetlemiyordu; bayat ya da kotu niyetli bir
    // istemci 16. oyuncuyu, ucuncu kaleciyi ya da butce ustu oyuncuyu
    // sunucuya yazdirabiliyordu. OLCULMUS GERCEK 1 (kitlik PARADAN gelir)
    // sunucu yolunda hic yoktu. Sinirlar lig belgesinden okunur.
    { yol: ['ligler', lig.id, 'takimlar', takimId], dizi: 'kadro',
      kucuk: 'kadroToplam', sinirYol: ['ligler', lig.id],
      sebep: 'Kadro dolu.' },
  ];
  const yazilar = [
    { yol: ['ligler', lig.id, 'sahipler', oyuncuId], islem: 'yaz',
      veri: { takim: takimId, nasil: 'draft', sira } },
    { yol: ['ligler', lig.id, 'draft', 'durum'], islem: 'artir',
      alan: 'simdiki', deger: 1 },
    { yol: ['ligler', lig.id, 'takimlar', takimId], islem: 'kadroyaEkle',
      deger: oyuncuId },
  ];
  // Kaleci sayisi: ancak cagiran oyuncunun kaleci OLUP OLMADIGINI
  // bildirirse denetlenebilir (bu modul veri.js'i import etmiyor).
  // Bildirmezse plan bunu GIZLEMEZ: kaleciDenetimi:false doner.
  const kaleciMi = o.kaleciMi;
  if (kaleciMi === true) {
    kosullar.push({ yol: ['ligler', lig.id, 'takimlar', takimId],
      dizi: 'kaleciler', kucuk: 'enCokKaleci', sinirYol: ['ligler', lig.id],
      sebep: 'Kaleci sınırı dolu.' });
    yazilar.push({ yol: ['ligler', lig.id, 'takimlar', takimId],
      islem: 'diziyeEkle', dizi: 'kaleciler', deger: oyuncuId });
  }
  // Para: harcanan tutar takim belgesinde birikir ve butce ASILMAMIS
  // olmali. DURUSTLUK: bu TAM denetim DEGIL — `fiyat` istemciden geliyor,
  // yani kotu niyetli istemci 0 yazabilir. Tam denetim icin fiyatin
  // sunucuda hesaplanmasi gerekir (sunucu islevi / Firestore kurali);
  // plan bunu `paraDenetimi` alaninda bildirir.
  const fiyat = Number(o.fiyat);
  const butceAcik = ((kurallar || {}).draft || {}).butceKullan !== false;
  const fiyatVar = butceAcik && Number.isFinite(fiyat) && fiyat > 0;
  if (fiyatVar) {
    kosullar.push({ yol: ['ligler', lig.id, 'takimlar', takimId],
      alan: 'harcanan', kucuk: 'butce', sinirYol: ['ligler', lig.id],
      sebep: 'Bütçe doldu.' });
    yazilar.push({ yol: ['ligler', lig.id, 'takimlar', takimId],
      islem: 'artir', alan: 'harcanan', deger: fiyat });
  }
  return { ad: 'draftSecimi', kosullar, yazilar,
    // Cagiranin ekranda dogru sey yazabilmesi icin NE DENETLENDIGI acik:
    kadroDenetimi: true,
    kaleciDenetimi: kaleciMi === true,
    paraDenetimi: fiyatVar ? 'kismi' : false,
    yerelSiradaki: (((draft || {}).secimSirasi || [])[sira] || {}).takim || null,
  };
}

/**
 * Ayrilma islemi plani. 'havuz' turunde butun kadro AYNI islemde serbest
 * kalir; yarisi birakilip yarisi kalirsa kadro kurallara aykiri olur.
 * Firestore islem siniri 500 yazim; 15 kisilik kadro + 2 belge = 17.
 * @param {object} lig
 * @param {string} takimId
 * @param {string} tur AYRILMA degeri
 * @param {string[]} oyuncuIdler takimin kadrosu
 * @returns {{ad:string, kosullar:object[], yazilar:object[]}}
 */
export function ayrilmaPlani(lig, takimId, tur, oyuncuIdler, kurallar) {
  // NE YANLISTI: plan, lig BASLAMADAN ayrilmayi hic ayri ele almiyordu.
  // Yerelde ayril() takimi diziden siliyor (doluluk().bos = 1, ekran '7/8'),
  // plan ise yalnizca takim belgesine ayrildi:true birlestiriyordu:
  // takimSayisi'ni AZALTMIYOR, uyeler/{kisiId} ve kisalar/{KISA}
  // belgelerini SILMIYORDU. Sonuc: ekran bos yuva gosterirken sunucu
  // 'Lig dolu' diyor, ayrilan kisi bir daha katilamiyor ve kisa kodu
  // sonsuza kadar rezerve kaliyordu. EKRAN ile SUNUCU ayni seyi soylemeli.
  //
  // NEDEN BOYLE: lig baslamadan takim satiri SILINIR (tarih yok), yani
  // uyelik ve kisa kod da serbest kalir, takimSayisi -1 olur. Lig
  // basladiktan sonra satir KALIR (lig.js puanDurumu() tabloda olmayan
  // kimlige rastlayinca maci atliyor, yani silmek herkesin puanini
  // sessizce degistirir), dolayisiyla kisa kod da REZERVE KALMALI.
  //
  // DUZELTME: kisa kod ve kisiId plan uretilirken TAKIMDAN okunur,
  // cagirana birakilmaz (cagiran yanlis deger verirse teklik kaybolur).
  const t = ((lig || {}).takimlar || []).find(x => x.id === takimId) || {};
  const kisa = kisaDuzelt(t.kisa);
  const kisiId = String(t.kisiId == null ? '' : t.kisiId).trim();
  const kadro = (oyuncuIdler && oyuncuIdler.length)
    ? oyuncuIdler.slice()
    : (t.kadro || []).map(o => (o && o.id !== undefined ? o.id : o));
  const basladi = (lig || {}).durum !== DURUM.KATILIM;
  const kosullar = [
    { yol: ['ligler', lig.id, 'takimlar', takimId], olmali: 'var',
      sebep: 'Takım yok.' },
    { yol: ['ligler', lig.id, 'takimlar', takimId], alan: 'ayrildi',
      esit: false, sebep: 'Bu takım zaten bırakılmış.' },
  ];
  const yazilar = [];

  if (!basladi) {
    // Takim tamamen silinir; yuva, uyelik ve kisa kod SERBEST kalir.
    yazilar.push({ yol: ['ligler', lig.id, 'takimlar', takimId], islem: 'sil' });
    if (kisa) {
      yazilar.push({ yol: ['ligler', lig.id, 'kisalar', kisa], islem: 'sil' });
    }
    if (kisiId) {
      yazilar.push({ yol: ['ligler', lig.id, 'uyeler', kisiId],
        islem: 'dizidenCikar', dizi: 'takimlar', deger: takimId });
    }
    for (const id of kadro) {
      yazilar.push({ yol: ['ligler', lig.id, 'sahipler', id], islem: 'sil' });
    }
    yazilar.push({ yol: ['ligler', lig.id], islem: 'artir',
      alan: 'takimSayisi', deger: -1 });
    return { ad: 'takimAyril', baslamadan: true, tur: AYRILMA.HAVUZ,
      kisa: kisa || null, kisiId: kisiId || null, kosullar, yazilar };
  }

  yazilar.push({ yol: ['ligler', lig.id, 'takimlar', takimId],
    islem: 'birlestir',
    veri: { ayrildi: true, ayrilmaTuru: tur, kisiId: null,
            kullanici: false, yapay: tur === AYRILMA.YAPAY,
            donuk: tur === AYRILMA.DONAR } });
  if (kisiId) {
    // Uyelik dusurulur: kisi artik bu takimin sahibi degil. KISA KOD
    // rezerve KALIR, cunku takim satiri tabloda duruyor.
    yazilar.push({ yol: ['ligler', lig.id, 'uyeler', kisiId],
      islem: 'dizidenCikar', dizi: 'takimlar', deger: takimId });
  }
  if (tur === AYRILMA.HAVUZ) {
    for (const id of kadro) {
      yazilar.push({ yol: ['ligler', lig.id, 'sahipler', id], islem: 'sil' });
    }
    yazilar.push({ yol: ['ligler', lig.id, 'takimlar', takimId],
      islem: 'birlestir', veri: { kadro: [], kaleciler: [], harcanan: 0 } });
  }
  return { ad: 'takimAyril', baslamadan: false, tur,
    kisa: kisa || null, kisiId: kisiId || null, kosullar, yazilar };
}

/**
 * Bir plani YEREL olarak kosar (cevrimdisi yol + olcum yolu).
 * `depo` duz bir nesne: anahtar 'ligler/x/sahipler/tm3333', deger belge.
 * @param {object} plan katilmaPlani/draftSecimPlani/ayrilmaPlani ciktisi
 * @param {Object<string, object>} depo YERINDE degistirilir
 * @param {object} [baglam] {enCokTakim:number} gibi kosul karsilastirmalari
 * @returns {{tamam:boolean, sebep?:string, yazilanlar?:string[]}}
 */
export function planiYerelUygula(plan, depo, baglam) {
  const anahtar = yol => yol.join('/');
  // Plan uretilirken reddedilmisse (orn. guvensiz belge kimligi) burada
  // da reddedilir; yoksa bos kosul listesi 'her sey uygun' sayilirdi.
  if (plan && plan.hata) return { tamam: false, sebep: plan.hata };
  for (const k of (plan.kosullar || [])) {
    const a = anahtar(k.yol);
    const belge = depo[a];
    if (k.olmali === 'yok' && belge !== undefined) {
      return { tamam: false, sebep: k.sebep || (a + ' dolu.') };
    }
    if (k.olmali === 'var' && belge === undefined) {
      return { tamam: false, sebep: k.sebep || (a + ' yok.') };
    }
    if (k.alan !== undefined && k.esit !== undefined) {
      const v = belge ? belge[k.alan] : undefined;
      // `esit: false` ile tanimsiz alan ayni sayilir (henuz yazilmamis bayrak)
      const ayni = (k.esit === false) ? !v : v === k.esit;
      if (!ayni) return { tamam: false, sebep: k.sebep || (a + '.' + k.alan + ' uymadı.') };
    }
    // Dizi[indeks].alt === esit — 'siradaki takim' gibi TUREYEN kosullar.
    if (k.dizi !== undefined && k.indeksAlan !== undefined) {
      const dizi = (belge || {})[k.dizi];
      const i = Number((belge || {})[k.indeksAlan]);
      const satir = (Array.isArray(dizi) && Number.isFinite(i)) ? dizi[i] : undefined;
      const v = (satir && k.altAlan !== undefined) ? satir[k.altAlan] : satir;
      if (v !== k.esit) {
        return { tamam: false,
          sebep: k.sebep || (a + '.' + k.dizi + '[' + i + '] uymadı.') };
      }
      continue;
    }
    if (k.kucuk !== undefined) {
      // NE YANLISTI: sinir cagiranin verdigi `baglam`dan okunabiliyordu ve
      // baglam BELGEYI EZIYORDU. Ayni kosul bicimi sunucuya tasindiginda
      // istemci KENDI TAVANINI yukseltebilirdi — teklik planlarinin butun
      // amaci bosa cikardi. Artik sinir YALNIZCA sunucu belgesinden okunur
      // (`sinirYol` verilmezse kosulun kendi belgesi).
      const olculen = (k.dizi !== undefined)
        ? ((Array.isArray((belge || {})[k.dizi]) ? belge[k.dizi] : []).length)
        : (Number((belge || {})[k.alan]) || 0);
      const sinirBelge = k.sinirYol ? depo[anahtar(k.sinirYol)] : belge;
      const ham = (sinirBelge || {})[k.kucuk];
      if (ham === undefined || ham === null || ham === '') {
        // Sessizce gecirmek YASAK (sinirsiz yazim), sessizce reddetmek de
        // anlasilmaz: sebebi ADIYLA yaziliyor.
        return { tamam: false, sebep: 'Sınır sunucuda yazılı değil: '
          + (k.sinirYol ? anahtar(k.sinirYol) : a) + '.' + k.kucuk };
      }
      const sinir = Number(ham) || 0;
      if (!(olculen < sinir)) {
        return { tamam: false,
          sebep: k.sebep || (a + ' sınırda (' + olculen + '/' + sinir + ').') };
      }
    }
  }
  void baglam;   // ARTIK SINIR KAYNAGI DEGIL; imza uyumlulugu icin duruyor.
  const yazilanlar = [];
  for (const y of (plan.yazilar || [])) {
    const a = anahtar(y.yol);
    if (y.islem === 'sil') { delete depo[a]; yazilanlar.push('-' + a); continue; }
    const simdiki = depo[a] || {};
    if (y.islem === 'yaz') depo[a] = Object.assign({}, y.veri);
    else if (y.islem === 'birlestir') depo[a] = Object.assign({}, simdiki, y.veri);
    else if (y.islem === 'artir') {
      depo[a] = Object.assign({}, simdiki,
        { [y.alan]: (Number(simdiki[y.alan]) || 0) + (Number(y.deger) || 0) });
    } else if (y.islem === 'kadroyaEkle' || y.islem === 'diziyeEkle') {
      const ad2 = y.dizi || 'kadro';
      const dizi = (Array.isArray(simdiki[ad2]) ? simdiki[ad2] : []).slice();
      if (dizi.indexOf(y.deger) < 0) dizi.push(y.deger);
      depo[a] = Object.assign({}, simdiki, { [ad2]: dizi });
    } else if (y.islem === 'dizidenCikar') {
      const ad3 = y.dizi || 'kadro';
      const dizi = (Array.isArray(simdiki[ad3]) ? simdiki[ad3] : [])
        .filter(x => x !== y.deger);
      depo[a] = Object.assign({}, simdiki, { [ad3]: dizi });
    }
    yazilanlar.push(a);
  }
  return { tamam: true, yazilanlar };
}

/**
 * Oyuncu kimligi belge kimligi olarak guvenli mi?
 * Havuz dosyasi ELLE duzenlenebilir (veri.js); icinde '/' olan bir kimlik
 * Firestore'da BASKA bir yola yazar ve sahiplik sessizce kaybolur.
 * OLCULDU 11.11.2026: veri/oyuncular.json icindeki 19.106 kimlikten
 * 0 tanesi sakincali.
 * @param {string} id
 * @returns {boolean}
 */
export function belgeKimligiGuvenliMi(id) {
  const s = String(id == null ? '' : id);
  // DUZELTME: Firestore siniri 1500 BAYT; `.length` UTF-16 birimi sayar,
  // yani Turkce harfli kimlikte EKSIK olcer ve sinirin ustundeki kimligi
  // 'guvenli' sanardi.
  if (!s || utf8Bayt(s) > 1500) return false;
  if (s === '.' || s === '..') return false;
  if (s.indexOf('/') >= 0) return false;
  if (/^__.*__$/.test(s)) return false;
  return true;
}

/**
 * Havuzdaki butun kimlikleri denetler — lig kurulmadan ONCE kosulmali.
 * @param {Array<{id:string}>} oyuncular
 * @returns {{tamam:boolean, sakincali:string[], sayi:number}}
 */
export function havuzKimlikleriniDenetle(oyuncular) {
  const kotu = [];
  const gorulen = new Set();
  for (const o of (oyuncular || [])) {
    if (!belgeKimligiGuvenliMi(o && o.id)) kotu.push(String((o || {}).id));
    else if (gorulen.has(o.id)) kotu.push(String(o.id) + ' (tekrar)');
    else gorulen.add(o.id);
  }
  // NE YANLISTI: donen nesne {tamam, sakincali:[20 ad], sayi:19106}
  // biciminde idi; `sayi` TOPLAM OYUNCU sayisiydi, kotu kimlik sayisi
  // DEGILDI, liste de 20'de kesiliyordu. 500 kimlik bozulsa ekranda
  // '20 sakincali kimlik' yaziyor, 480'i sessizce kayboluyordu — tam
  // olarak 'sessiz yanlis sayi' sinifi. NEDEN BOYLE: alan ADLARI
  // anlamini soyluyor (kotuSayi / ornekler / toplam), yorumda degil.
  return {
    tamam: kotu.length === 0,
    kotuSayi: kotu.length,
    ornekler: kotu.slice(0, 20),
    ornekSiniri: 20,
    toplam: (oyuncular || []).length,
  };
}
// ============================================================
// DENETIM — bu modulun kendi sinamasi
// ============================================================
//
// NEDEN BURADA: bugun forma.js'te OLCUM ile CIZIM ayri kaynaktan geldigi
// icin "24/24 gecti" yaziyordu, gercekte 24/24 KALIYORDU. O yuzden burada
// her madde, duzeltilen islevin KENDISINI cagirir; ayri bir kopyasini
// degil. Yayin geliri maddesi dogrudan ekonomi.js'in yayinGeliriniAl()
// islevini cagirir, yani "kasaya giren para" ile karsilastirilir.
//
// Tohumlu: Math.random / Date.now yok, zaman disaridan gelir.
// Kosturma (tarayici konsolu):
//   import('./js/katilim.js?v=1797966499').then(m => console.table(m.denetim().satirlar))

/** Denetimde kullanilan asgari kural nesnesi (kurallar.js'e dokunmaz). */
function denetimKurallari(ek) {
  const temel = {
    sezon: '2026-27',
    kadro: { toplam: 15, ilkOnbir: 11, enAzKaleci: 1, enCokKaleci: 2 },
    fikstur: {},
    draft: { acik: true, butceKullan: true },
    ekonomi: { acik: true, butce: 100, yayinGeliri: 'oto', baslangicKasa: 15,
               galibiyetGeliri: 3, beraberlikGeliri: 1, maglubiyetGeliri: 0,
               beraberlikVarsayimi: 0.25, haftalikNetHedef: 0 },
    katilim: {},
  };
  const k = JSON.parse(JSON.stringify(temel));
  for (const ad of Object.keys(ek || {})) {
    k[ad] = Object.assign({}, k[ad], ek[ad]);
  }
  return k;
}

/** Denetim icin kulup nesnesi. */
function denetimKulup(ad, kisa) {
  return { ad, kisa, renk1: '#13335C', renk2: '#FFFFFF', renk3: '#1A1A1A' };
}

/** n oyunculuk yapay kadro (yalnizca sayim icin; deger/reyting yok). */
function denetimKadro(n, onEk) {
  const d = [];
  for (let i = 0; i < n; i++) d.push({ id: (onEk || 'o') + i, ad: 'O' + i });
  return d;
}

/**
 * Modulun kendi denetimi. ANA OTURUM TARAYICIDA KOSTURUR.
 * Her madde: ne beklendigi + ne gorundugu yazilir, "gecti" tek basina
 * yeterli sayilmaz.
 * @returns {{gecen:number, kalan:number, satirlar:Array<{ad:string,
 *           gecti:boolean, beklenen:string, gorulen:string}>}}
 */
export function denetim() {
  const satirlar = [];
  const bak = (ad, beklenen, gorulen) => {
    satirlar.push({ ad, gecti: String(beklenen) === String(gorulen),
      beklenen: String(beklenen), gorulen: String(gorulen) });
  };

  // 1 — EN AGIR KUSUR: bos kadroyla hafta oynatma kapisi
  try {
    const k = denetimKurallari();
    const L = bosLigKur({ id: 'D1' }, k);
    katil(L, denetimKulup('Deneme Bir', 'DB1'), { id: 'ali' }, k);
    katil(L, denetimKulup('Deneme Iki', 'DB2'), { id: 'veli' }, k);
    const b = baslat(L, k, 30);
    bak('1a baslat durumu draft olur', 'draft', b.durum);
    bak('1b fikstur uretildi', true, (L.fikstur || []).length > 0);
    const h = haftaOynanabilirMi(L, k);
    bak('1c bos kadroda hafta OYNANMAZ', false, h.tamam);
    bak('1d sebep yazili', true, !!h.sebep);
    // Kadrolar dolunca sezona gecilir ve hafta oynanir
    for (const t of L.takimlar) t.kadro = denetimKadro(15, t.id + '-');
    const sg = sezonaGec(L, k);
    bak('1e sezona gecis', true, sg.tamam);
    bak('1f dolu kadroda hafta OYNANIR', true, haftaOynanabilirMi(L, k).tamam);
    // Sezon bitince de durur
    L.oynananHafta = L.fikstur.length;
    bak('1g sezon sonunda durur', false, haftaOynanabilirMi(L, k).tamam);
    // ESKI KAYIT (durum alani yok) eskisi gibi oynar
    const eski = { fikstur: [{ hafta: 1, maclar: [] }], oynananHafta: 0,
      takimlar: [{ id: 'ben', kullanici: true, kadro: denetimKadro(15) }] };
    bak('1h durumsuz eski lig oynar', true, haftaOynanabilirMi(eski, k).tamam);
  } catch (e) { bak('1 hafta kapisi', 'hata yok', 'HATA: ' + e.message); }

  // 2 — hukmen skoru bozuk girdide NaN / TypeError vermez
  try {
    const temel = { takimlar: [
      { id: 'a', ayrildi: true, ayrilmaTuru: AYRILMA.HAVUZ },
      { id: 'b' }] };
    const m1 = hukmenMac(temel, 1, 'a', 'b', denetimKurallari(
      { katilim: { hukmenSkor: [3] } }));
    bak('2a eksik dizi: gol sayi', true,
      Number.isFinite(m1.evGol) && Number.isFinite(m1.depGol));
    bak('2b eksik dizi: 0-3', '0-3', m1.evGol + '-' + m1.depGol);
    const m2 = hukmenMac(temel, 1, 'a', 'b', denetimKurallari(
      { katilim: { hukmenSkor: 3 } }));
    bak('2c sayi verildi: coker mu', true,
      Number.isFinite(m2.evGol) && Number.isFinite(m2.depGol));
    const m3 = hukmenMac(temel, 1, 'a', 'b', denetimKurallari(
      { katilim: { hukmenSkor: 'uc sifir' } }));
    bak('2d metin verildi: varsayilana doner', '0-3',
      m3.evGol + '-' + m3.depGol);
    bak('2e ikiSayi nesne kabul eder', '2-1',
      ikiSayi({ ev: 2, dep: 1 }, [3, 0]).join('-'));
  } catch (e) { bak('2 hukmen skoru', 'hata yok', 'HATA: ' + e.message); }

  // 3 — ESKI KAYITLI lig: insan/yapay sayilari ve tutarlilik
  try {
    const k = denetimKurallari();
    const eskiLig = { durum: undefined, enCokTakim: 8, takimlar: [
      { id: 'ben', ad: 'Takımım', kullanici: true, kadro: [] }] };
    for (let i = 1; i <= 7; i++) {
      eskiLig.takimlar.push({ id: 'r' + i, ad: 'R' + i, kullanici: false,
        kadro: [] });
    }
    const d = doluluk(eskiLig, k);
    bak('3a eski ligde insan sayisi', 1, d.insan);
    bak('3b eski ligde yapay sayisi', 7, d.yapay);
    bak('3c yuva', 8, d.yuva);
    bak('3d ozet tutarli', true, ozet(eskiLig, k).tutarli);
    bak('3e bos yuva', 0, d.bos);
  } catch (e) { bak('3 geriye donuk sayim', 'hata yok', 'HATA: ' + e.message); }

  // 4 — yayin geliri: LIGE YAZILAN sayi ile KASAYA GIREN ayni mi
  try {
    const k = denetimKurallari({ ekonomi: { yayinGeliri: 3 } });
    const L = bosLigKur({ id: 'D4' }, k);
    katil(L, denetimKulup('Dort Bir', 'D41'), { id: 'ali' }, k);
    katil(L, denetimKulup('Dort Iki', 'D42'), { id: 'veli' }, k);
    baslat(L, k, 30);
    for (const t of L.takimlar) t.kadro = denetimKadro(15, t.id + '-');
    const g = gelirleriYaz(L, k);
    bak('4a sabit kural: lige yazilan', 3, L.yayinGeliri);
    bak('4b kasaya giren (ekonomi.js)', 3, yayinGeliriniAl(L, k));
    bak('4c ikisi ayni mi', true, L.yayinGeliri === yayinGeliriniAl(L, k));
    bak('4d kaynak sabit oldugunu yazar', true,
      String(g.kaynak).indexOf('sabit') >= 0);
    const k2 = denetimKurallari();
    const g2 = gelirleriYaz(L, k2);
    bak('4e oto kural: ikisi ayni', true,
      L.yayinGeliri === yayinGeliriniAl(L, k2) && g2.oto === true);
  } catch (e) { bak('4 yayin geliri', 'hata yok', 'HATA: ' + e.message); }

  // 5 — ayrilma: secim sessizce cevrilmez, draft kilitlenmez
  try {
    const k = denetimKurallari();
    const L = bosLigKur({ id: 'D5' }, k);
    katil(L, denetimKulup('Bes Bir', 'B51'), { id: 'ali' }, k);
    katil(L, denetimKulup('Bes Iki', 'B52'), { id: 'veli' }, k);
    const r1 = ayril(L, L.takimlar[1].id, k, AYRILMA.YAPAY);
    bak('5a baslamadan yapay devir REDDEDILIR', false, r1.tamam);
    bak('5b istenen tur raporda', AYRILMA.YAPAY, r1.istenen);
    const r2 = ayril(L, L.takimlar[1].id, k, AYRILMA.HAVUZ);
    bak('5c baslamadan havuz: takim silinir', 1, L.takimlar.length);
    bak('5d uygulanan tur dogru', AYRILMA.HAVUZ, r2.uygulanan);
    // Draftta ayrilma: tur zorla yapay olur, lig kilitlenmez
    katil(L, denetimKulup('Bes Uc', 'B53'), { id: 'can' }, k);
    baslat(L, k, 30);
    const r3 = ayril(L, L.takimlar[1].id, k, AYRILMA.HAVUZ);
    bak('5e draftta istenen', AYRILMA.HAVUZ, r3.istenen);
    bak('5f draftta uygulanan', AYRILMA.YAPAY, r3.uygulanan);
    bak('5g takim ligde KALIR', 2, L.takimlar.length);
    bak('5h yapay bayragi', true, L.takimlar[1].yapay === true);
    bak('5i draft temizligi bildirildi', true, !!r3.draftTemizligi);
    bak('5j aciklama notu var', true, (r3.notlar || []).length > 0);
    // Sezonda havuz: waiver listesine girer
    for (const t of L.takimlar) t.kadro = denetimKadro(15, t.id + '-');
    sezonaGec(L, k);
    const r4 = ayril(L, L.takimlar[0].id, k, AYRILMA.HAVUZ);
    bak('5k sezonda havuz -> waiver', 15, (L.waiverListesi || []).length);
    bak('5l sezonda serbeste donen yok', 0, (r4.serbesteDonen || []).length);
  } catch (e) { bak('5 ayrilma', 'hata yok', 'HATA: ' + e.message); }

  // 5m — sezon baslamadan havuz: waiver DEGIL, dogrudan serbest
  try {
    const k = denetimKurallari();
    const L = bosLigKur({ id: 'D5b' }, k);
    katil(L, denetimKulup('Serbest Bir', 'S51'), { id: 'ali' }, k);
    katil(L, denetimKulup('Serbest Iki', 'S52'), { id: 'veli' }, k);
    baslat(L, k, 30);
    L.durum = DURUM.KADRO;                 // draft kapali yol
    L.takimlar[1].kadro = denetimKadro(15, 'x-');
    const r = ayril(L, L.takimlar[1].id, k, AYRILMA.HAVUZ);
    bak('5m kadro asamasi: waiver bos', 0, (L.waiverListesi || []).length);
    bak('5n kadro asamasi: serbeste donen', 15, (r.serbesteDonen || []).length);
  } catch (e) { bak('5m kadro asamasi havuz', 'hata yok', 'HATA: ' + e.message); }

  // 6 — kisa kod tekligi: bosluk ile kirilmiyor
  try {
    const k = denetimKurallari();
    bak('6a kisaDuzelt bosluk atar', 'GSK', kisaDuzelt(' gsk '));
    bak('6b kisaDuzelt isaret atar', 'GSK', kisaDuzelt('G-S.K'));
    const L = bosLigKur({ id: 'D6' }, k);
    katil(L, denetimKulup('Alti Bir', 'GSK'), { id: 'ali' }, k);
    const h = kulupDenetle(denetimKulup('Alti Iki', ' GSK'), L, k);
    bak('6c bosluklu ayni kisa kod REDDEDILIR', true, h.length > 0);
    const r = katil(L, denetimKulup('Alti Iki', ' GSK'), { id: 'veli' }, k);
    bak('6d katilma reddedilir', false, r.tamam);
    bak('6e saklanan kisa kod temiz', 'GSK', L.takimlar[0].kisa);
  } catch (e) { bak('6 kisa kod', 'hata yok', 'HATA: ' + e.message); }

  // 7 — havuz kimlik denetimi: kotu SAYISI dogru
  try {
    const oyuncular = [];
    for (let i = 0; i < 25; i++) oyuncular.push({ id: 'a/b' + i });
    oyuncular.push({ id: 'temiz1' });
    const r = havuzKimlikleriniDenetle(oyuncular);
    bak('7a kotu kimlik sayisi', 25, r.kotuSayi);
    bak('7b ornek listesi 20 ile sinirli', 20, r.ornekler.length);
    bak('7c toplam oyuncu', 26, r.toplam);
    bak('7d tamam yanlis', false, r.tamam);
    bak('7e utf8 bayt olcumu', 2, utf8Bayt('ğ'));
    let uzun = '';
    for (let i = 0; i < 800; i++) uzun += 'ğ';     // 1600 bayt
    bak('7f 1600 baytlik kimlik guvensiz', false, belgeKimligiGuvenliMi(uzun));
    bak('7g 1500 bayt siniri altinda guvenli', true,
      belgeKimligiGuvenliMi('ali_veli-1'));
  } catch (e) { bak('7 havuz kimlikleri', 'hata yok', 'HATA: ' + e.message); }

  // 8 — kisiBasiTakim = 2 GERCEKTEN calisiyor
  try {
    const k = denetimKurallari({ katilim: { kisiBasiTakim: 2 } });
    const L = bosLigKur({ id: 'D8', cevrimici: true }, k);
    const r1 = katil(L, denetimKulup('Sekiz Bir', 'S81'), { id: 'ali' }, k);
    const r2 = katil(L, denetimKulup('Sekiz Iki', 'S82'), { id: 'ali' }, k);
    const r3 = katil(L, denetimKulup('Sekiz Uc', 'S83'), { id: 'ali' }, k);
    bak('8a birinci takim', true, r1.tamam);
    bak('8b ikinci takim (kural 2)', true, r2.tamam);
    bak('8c ucuncu takim reddedilir', false, r3.tamam);
    bak('8d kimlikler farkli', true,
      r1.takim.id !== r2.takim.id);
    bak('8e kimlik bicimi', 't_ali|t_ali_2', r1.takim.id + '|' + r2.takim.id);
    // Sunucu plani da ayni kurali uygular
    const depo = {};
    depo['ligler/D8'] = ligBelgesi(bosLigKur({ id: 'D8', cevrimici: true }, k), k);
    const L2 = bosLigKur({ id: 'D8', cevrimici: true }, k);
    const p1 = planiYerelUygula(
      katilmaPlani(L2, denetimKulup('Plan Bir', 'P81'), { id: 'ali' }, k), depo);
    L2.takimlar.push({ id: 't_ali', kisiId: 'ali', kisa: 'P81' });
    const p2 = planiYerelUygula(
      katilmaPlani(L2, denetimKulup('Plan Iki', 'P82'), { id: 'ali' }, k), depo);
    L2.takimlar.push({ id: 't_ali_2', kisiId: 'ali', kisa: 'P82' });
    const p3 = planiYerelUygula(
      katilmaPlani(L2, denetimKulup('Plan Uc', 'P83'), { id: 'ali' }, k), depo);
    bak('8f plan: birinci kabul', true, p1.tamam);
    bak('8g plan: ikinci kabul', true, p2.tamam);
    bak('8h plan: ucuncu RED', false, p3.tamam);
    bak('8i uyelik dizisi', 2,
      ((depo['ligler/D8/uyeler/ali'] || {}).takimlar || []).length);
    bak('8j takimSayisi', 2, (depo['ligler/D8'] || {}).takimSayisi);
  } catch (e) { bak('8 kisiBasiTakim', 'hata yok', 'HATA: ' + e.message); }

  // 9 — hazirSarti artik ligi kilitlemiyor
  try {
    const k = denetimKurallari({ katilim: { hazirSarti: true } });
    const L = bosLigKur({ id: 'D9' }, k);
    katil(L, denetimKulup('Dokuz Bir', 'D91'), { id: 'ali' }, k);
    katil(L, denetimKulup('Dokuz Iki', 'D92'), { id: 'veli' }, k);
    bak('9a hazir olmadan baslamaz', false, baslatilabilirMi(L, k, 30).tamam);
    const h1 = hazirOl(L, L.takimlar[0].id, true, k);
    const h2 = hazirOl(L, L.takimlar[1].id, true, k);
    bak('9b hazirOl calisti', true, h1.tamam && h2.tamam);
    bak('9c hepsi hazir', true, h2.hepsiHazir);
    bak('9d lig baslatilabilir', true, baslatilabilirMi(L, k, 30).tamam);
    // null lig COKMEZ
    let coktu = false, cevap = null;
    try { cevap = baslatilabilirMi(null, k, 30); } catch (e) { coktu = true; }
    bak('9e null lig coktu mu', false, coktu);
    bak('9f null ligde tamam yanlis', false, (cevap || {}).tamam);
    // ESKI kayit (hazir alani yok) kilitlenmez
    const eski = { durum: DURUM.KATILIM, enCokTakim: 8, takimlar: [
      { id: 'ben', ad: 'T', kullanici: true, kadro: [] },
      { id: 'r1', ad: 'R', kullanici: false, kadro: [] }] };
    bak('9g eski kayit kilitlenmez', true, baslatilabilirMi(eski, k, 30).tamam);
  } catch (e) { bak('9 hazirSarti', 'hata yok', 'HATA: ' + e.message); }

  // 10 — benimTakimId baskasinin takimini vermiyor
  try {
    const k = denetimKurallari();
    const cevrimici = { cevrimici: true, takimlar: [
      { id: 'ben', kullanici: true }, { id: 't_ali', kisiId: 'ali' }] };
    bak('10a cevrimici: yabanciya ben verilmez', null,
      benimTakimId(cevrimici, 'zeynep', k));
    bak('10b cevrimici: sahibine kendi takimi', 't_ali',
      benimTakimId(cevrimici, 'ali', k));
    const yerel = { cevrimici: false, takimlar: [
      { id: 'ben', kullanici: true, ayrildi: true }] };
    bak('10c ayrilmis ben geri verilmez', null, benimTakimId(yerel, 'ali', k));
    const yerel2 = { cevrimici: false, takimlar: [
      { id: 'ben', kullanici: true }] };
    bak('10d cevrimdisi ben korunur', 'ben', benimTakimId(yerel2, 'ali', k));
  } catch (e) { bak('10 benimTakimId', 'hata yok', 'HATA: ' + e.message); }

  // 11 — draft secim plani GERCEKTEN calisiyor (eskiden hepsi reddediliyordu)
  try {
    const k = denetimKurallari();
    const L = { id: 'D11', durum: DURUM.DRAFT };
    const draft = { simdiki: 0, secimSirasi: [
      { tur: 1, takim: 't_ali' }, { tur: 1, takim: 't_veli' }] };
    const depo = {
      'ligler/D11': Object.assign(ligBelgesi(
        { durum: DURUM.DRAFT, takimlar: [], enCokTakim: 8 }, k)),
      'ligler/D11/draft/durum': { simdiki: 0, secimSirasi: draft.secimSirasi },
      'ligler/D11/takimlar/t_ali': { id: 't_ali', kadro: [] },
      'ligler/D11/takimlar/t_veli': { id: 't_veli', kadro: [] },
    };
    const iyi = planiYerelUygula(
      draftSecimPlani(L, draft, 't_ali', { id: 'p1', fiyat: 5 }, k), depo);
    bak('11a siradaki takimin secimi KABUL', true, iyi.tamam);
    bak('11b sahiplik yazildi', 't_ali',
      (depo['ligler/D11/sahipler/p1'] || {}).takim);
    bak('11c simdiki ilerledi', 1,
      (depo['ligler/D11/draft/durum'] || {}).simdiki);
    const kotu = planiYerelUygula(
      draftSecimPlani(L, { simdiki: 1, secimSirasi: draft.secimSirasi },
        't_ali', { id: 'p2', fiyat: 5 }, k), depo);
    bak('11d sirasi olmayan takim RED', false, kotu.tamam);
    bak('11e red sebebi sira', true, String(kotu.sebep).indexOf('Sıra') >= 0);
    // Kadro siniri: 15 dolu takim 16. oyuncuyu alamaz
    depo['ligler/D11/takimlar/t_veli'] = { id: 't_veli',
      kadro: denetimKadro(15).map(o => o.id) };
    const dolu = planiYerelUygula(
      draftSecimPlani(L, { simdiki: 1, secimSirasi: draft.secimSirasi },
        't_veli', { id: 'p3', fiyat: 1 }, k), depo);
    bak('11f kadro dolu: 16. oyuncu RED', false, dolu.tamam);
    // Kaleci siniri
    depo['ligler/D11/takimlar/t_veli'] = { id: 't_veli', kadro: [],
      kaleciler: ['k1', 'k2'] };
    const kaleci = planiYerelUygula(
      draftSecimPlani(L, { simdiki: 1, secimSirasi: draft.secimSirasi },
        't_veli', { id: 'k3', kaleciMi: true }, k), depo);
    bak('11g ucuncu kaleci RED', false, kaleci.tamam);
    // Istemci kendi tavanini YUKSELTEMEZ (baglam artik sinir kaynagi degil)
    depo['ligler/D11/takimlar/t_veli'] = { id: 't_veli',
      kadro: denetimKadro(15).map(o => o.id) };
    const hile = planiYerelUygula(
      draftSecimPlani(L, { simdiki: 1, secimSirasi: draft.secimSirasi },
        't_veli', { id: 'p9' }, k), depo, { kadroToplam: 99 });
    bak('11h baglam ile tavan yukseltilemez', false, hile.tamam);
  } catch (e) { bak('11 draft plani', 'hata yok', 'HATA: ' + e.message); }

  // 12 — ayrilma plani: EKRAN ile SUNUCU ayni seyi soyluyor
  try {
    const k = denetimKurallari();
    const L = bosLigKur({ id: 'D12', cevrimici: true }, k);
    const depo = { 'ligler/D12': ligBelgesi(L, k) };
    for (const [kisi, kisa, ad] of [['ali', 'A12', 'On Iki Bir'],
                                    ['veli', 'V12', 'On Iki Iki']]) {
      const plan = katilmaPlani(L, denetimKulup(ad, kisa), { id: kisi }, k);
      planiYerelUygula(plan, depo);
      katil(L, denetimKulup(ad, kisa), { id: kisi }, k);
    }
    bak('12a sunucu takimSayisi', 2, depo['ligler/D12'].takimSayisi);
    bak('12b yerel yuva', 2, doluluk(L, k).yuva);
    const takimId = L.takimlar[1].id;
    const plan = ayrilmaPlani(L, takimId, AYRILMA.HAVUZ, null, k);
    const u = planiYerelUygula(plan, depo);
    ayril(L, takimId, k, AYRILMA.HAVUZ);
    bak('12c plan uygulandi', true, u.tamam);
    bak('12d sunucu takimSayisi AZALDI', 1, depo['ligler/D12'].takimSayisi);
    bak('12e yerel yuva', 1, doluluk(L, k).yuva);
    bak('12f ikisi ayni mi', true,
      depo['ligler/D12'].takimSayisi === doluluk(L, k).yuva);
    bak('12g kisa kod serbest kaldi', undefined,
      depo['ligler/D12/kisalar/V12']);
    bak('12h uyelik dusuruldu', 0,
      ((depo['ligler/D12/uyeler/veli'] || {}).takimlar || []).length);
    // Ayni kisi yeniden katilabilir
    const yine = planiYerelUygula(
      katilmaPlani(L, denetimKulup('On Iki Uc', 'V12'), { id: 'veli' }, k), depo);
    bak('12i ayrilan kisi yeniden katilabilir', true, yine.tamam);
  } catch (e) { bak('12 ayrilma plani', 'hata yok', 'HATA: ' + e.message); }

  // 12j — lig BASLADIKTAN sonra: satir ve kisa kod KALIR
  try {
    const k = denetimKurallari();
    const L = bosLigKur({ id: 'D12b', cevrimici: true }, k);
    const depo = { 'ligler/D12b': ligBelgesi(L, k) };
    for (const [kisi, kisa, ad] of [['ali', 'A13', 'On Uc Bir'],
                                    ['veli', 'V13', 'On Uc Iki']]) {
      planiYerelUygula(
        katilmaPlani(L, denetimKulup(ad, kisa), { id: kisi }, k), depo);
      katil(L, denetimKulup(ad, kisa), { id: kisi }, k);
    }
    baslat(L, k, 30);
    depo['ligler/D12b'].durum = L.durum;
    const takimId = L.takimlar[1].id;
    planiYerelUygula(ayrilmaPlani(L, takimId, AYRILMA.YAPAY, null, k), depo);
    bak('12j basladiktan sonra takim belgesi KALIR', true,
      !!depo['ligler/D12b/takimlar/' + takimId]);
    bak('12k kisa kod REZERVE kalir', true,
      !!depo['ligler/D12b/kisalar/V13']);
    bak('12l takimSayisi degismez', 2, depo['ligler/D12b'].takimSayisi);
    bak('12m ayrildi bayragi', true,
      depo['ligler/D12b/takimlar/' + takimId].ayrildi);
  } catch (e) { bak('12j basladiktan sonra', 'hata yok', 'HATA: ' + e.message); }

  // 13 — yapay takim tohumu: bolunmus cagri ayni sonucu verir
  try {
    const k = denetimKurallari();
    const A = bosLigKur({ id: 'D13' }, k);
    yapaylarlaDoldur(A, k, 4);
    const B = bosLigKur({ id: 'D13' }, k);
    yapaylarlaDoldur(B, k, 2);
    yapaylarlaDoldur(B, k, 2);
    bak('13a 4 birden = 2+2 (adlar)',
      A.takimlar.map(t => t.ad).join('|'),
      B.takimlar.map(t => t.ad).join('|'));
    bak('13b sekiller ayni',
      A.takimlar.map(t => t.sekil).join('|'),
      B.takimlar.map(t => t.sekil).join('|'));
    bak('13c kurulus yillari ayni',
      A.takimlar.map(t => t.yil).join('|'),
      B.takimlar.map(t => t.yil).join('|'));
    bak('13d ayni lig iki kere kurulunca ayni',
      A.takimlar.map(t => t.ad).join('|'),
      (() => { const C = bosLigKur({ id: 'D13' }, k);
        yapaylarlaDoldur(C, k, 4);
        return C.takimlar.map(t => t.ad).join('|'); })());
    const D = bosLigKur({ id: 'BASKA' }, k);
    yapaylarlaDoldur(D, k, 4);
    bak('13e baska lig baska kadro', true,
      A.takimlar.map(t => t.ad).join('|') !== D.takimlar.map(t => t.ad).join('|'));
    bak('13f yapay kimlikleri benzersiz', 4,
      new Set(A.takimlar.map(t => t.id)).size);
  } catch (e) { bak('13 yapay tohum', 'hata yok', 'HATA: ' + e.message); }

  // 14 — enAzTakim > enCokTakim kilidi
  try {
    const k = denetimKurallari({ katilim: { enAzTakim: 10, enCokTakim: 8 } });
    const L = bosLigKur({ id: 'D14' }, k);
    bak('14a enAz tavana kirpildi', 8, L.enAzTakim);
    bak('14b kirpma bildirildi', true, !!L.enAzKirpildi);
    for (let i = 0; i < 8; i++) {
      katil(L, denetimKulup('Takim ' + i, 'T' + (10 + i)),
        { id: 'k' + i }, k);
    }
    bak('14c lig doldu', 8, doluluk(L, k).yuva);
    bak('14d lig baslatilabilir', true, baslatilabilirMi(L, k, 200).tamam);
  } catch (e) { bak('14 enAz/enCok', 'hata yok', 'HATA: ' + e.message); }

  // 15 — kod uzunlugu kuralda, tohumlu ve kararli
  try {
    const k3 = denetimKurallari({ katilim: { kodUzunluk: 3 } });
    bak('15a kodUzunluk 3 -> taban 4', 4, katilimKodu('x', k3).length);
    const k2 = denetimKurallari({
      katilim: { kodUzunluk: 3, kodEnAzUzunluk: 3 } });
    bak('15b taban kuraldan degistirilebilir', 3, katilimKodu('x', k2).length);
    bak('15c ayni tohum ayni kod',
      katilimKodu('lig-1'), katilimKodu('lig-1'));
  } catch (e) { bak('15 katilim kodu', 'hata yok', 'HATA: ' + e.message); }

  const gecen = satirlar.filter(x => x.gecti).length;
  return { gecen, kalan: satirlar.length - gecen, satirlar };
}
