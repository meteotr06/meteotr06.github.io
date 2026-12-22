// KONDISYON, YORGUNLUK ve SAKATLIK
//
// NEDEN VAR: kadro 15 kisi, sahaya 11 cikiyor. Yani 4 yedek var ve su an
// o 4 yedegin HICBIR islevi yok — draftta onlari secmek bos hamle.
// Kondisyon, para sistemine dokunmadan rotasyon baskisi ve draft derinligi
// uretir. (belge/OYUN-SISTEMLERI.md, "Yorgunluk: ESMS'in carpan modelinin
// ucuz hali" maddesi.)
//
// AYRICA BIR OLU KURALI DIRILTIR: kurallar.simulasyon.sakatlikOrani (0,18)
// hicbir yerde okunmuyordu — kullanici kaydirsa hicbir sey degismiyordu
// (belge/OYUN-SISTEMLERI.md:86). Bu modul sakatlik tabanini ORADAN okur,
// kendi icinde ikinci bir sayi TUTMAZ. Ayni sayinin iki yerde durmasi
// sessiz yanlis sayinin en bilinen kaynagi.
//
// MODEL — mac ici degil SEZON ici:
//   · Her oyuncuda kondisyon 0-100 (varsayilan baslangic 100).
//   · O hafta sahaya cikan dusre, cikmayan toparlar, [taban, tavan] arasinda kirpilir.
//   · Guc carpani = etkiTaban + (1-etkiTaban) * (kondisyon / tavan)
//     Yani tukenmis oyuncu kotulesir ama ISE YARAMAZ OLMAZ (ESMS mantigi:
//     orada da yorgunluk tabani 0,10'a kirpilir, oyuncu asla sifirlanmaz).
//   · Sakatlik olasiligi OYUNCU BASINA cekilir: taban/11 x kondisyon x yas
//     x yatkinlik x nuks. Boylece bir takim-macinin beklenen sakatlik sayisi
//     tam olarak  sakatlikOrani x (ortalama carpan)  olur — ekranda
//     gosterilen sayi elle dogrulanabilir (bkz. beklenenSakatlik).
//
// RASTGELELIK: her sey TOHUMLU. Math.random() bu dosyada YOK ve olmayacak.
// Haftanin tohumu 'kondisyon|<ligTohumu>|<hafta>'; oyuncu yatkinligi
// 'yatkinlik|<oyuncuId>'. Sakatlik gecisi oyuncular ID'ye gore SIRALI
// dolasilarak yapilir, boylece kadro dizisinin sirasi (transfer/waiver
// kadroyu yeniden siralayabilir) sonucu degistirmez.
//
// ÖLÇÜLDÜ — ve ilk halinde YANLISTI: tohum once 'kondisyon|<sezon>|<hafta>'
// idi. Sezon ve hafta butun liglerde ayni oldugu icin 30 ayri lig KURUP
// 30'unda da tipatip 23 sakatlik cikti. O 23 sayisi BOZUK TOHUM SURUMUNUN
// ciktisidir; BUGUNKU kodun beklentisi DEGIL. Bugunku beklenti
// beklenenSakatlik() ile hesaplanir ve varsayilanlarla 23'ten yukaridir —
// iki sayiyi karistirmayin. "Tohumlu" olmak yetmiyor, tohumun
// AYIRT EDICI olmasi gerekiyor. Bu yuzden ligTohumu ilk islemede ligin
// butun oyuncu kimliklerinden turetilip deftere YAZILIR: ayni lig yeniden
// oynatilinca ayni sonuc cikar, baska lig baska sonuc alir.
//
// DURUST SINIR: asagidaki sayilarin cogu OLCULMEDI. Hangisinin olculdugu,
// hangisinin tahmin oldugu her satirda yazili. Kaynak ölçek:
// FM18'de takim basina mac basina 0,6-0,75 sakatlik, %10-15'i 28+ gun
// (belge/TARAMA-MENAJER-OYUNLARI.md). Biz o oranda DEGILIZ ve bilerek
// degiliz: 15 kisilik kadroda 0,6/mac kadroyu bitirir, projenin kendi
// notu da "0,15-0,20 tarafinda kalin" diyor (belge/OYUN-SISTEMLERI.md:552).

import { oynananDk, oynayanlar } from './mac-oynayan.js?v=1797966499';
import { keskinlikCarpani } from './keskinlik.js?v=1797966499';
import { cezaliMi } from './ceza.js?v=1797966499';
import { tdSakatlikKati, tdToparlanmaEki, tdYargiHatasi } from './teknikdirektor.js?v=1797966499';
import { tavirAyari, yorgunlukPayi, tavirSecimi, tavirAcikMi } from './tavir.js?v=1797966499';
import { ilkOnbir, takimGucu, uretec, tohumla } from './simulasyon.js?v=1797966499';

/**
 * kurallar.js icindeki VARSAYILAN_KURALLAR'a `kondisyon:` anahtari olarak
 * eklenecek blok. Buradaki her sayi arayuzden degistirilebilir olmak zorunda.
 * Sakatlik TABANI burada YOK — o kurallar.simulasyon.sakatlikOrani'dir.
 */
export const VARSAYILAN_KONDISYON = {
  acik: true,

  // --- KONDISYON SEVIYESI ---
  baslangic: 100,          // sezon basi / yeni oyuncu
  taban: 40,               // bundan asagi dusmez (ESMS: oyuncu asla sifirlanmaz)
  tavan: 100,
  // ÖLÇÜLMEDI (tasarim secimi, ESMS'ten olcek alindi: orada ortalama oyuncu
  // 90 dakikada ~30 kondisyon puani kaybediyor). Bizde bir hafta = bir mac
  // oldugu icin dusus 12 / toparlanma 25 secildi: surekli oynayan oyuncu
  // 100-88-76-64-52-40 ile 5 macta tabana iner, bir hafta dinlenen 25
  // geri alir. Yani "her hafta ayni 11" cezalanir, rotasyon odullenir.
  macDususu: 12,
  dinlenmeArtisi: 25,
  /* K-DL18 (kullanici, 28 Kas 2026: "kondisyon gercek gibi"): maci oynayan oyuncu da hafta icinde toparlanir. Kaynak: mac sonrasi kas
     hasari 72 saate kadar surer (Carling 2015; ARASTIRMA-DUNYA8-TAKVIM-28KAS.md), haftada bir macta oyuncu buyuk olcude toparlanir;
     dinlenme toplam kosu mesafesini degistirmez (Julian 2021, g 0,12). 10 ile her hafta 90 dk oynayan net 2 duser, 31 yas ustu net 5:
     uzun seride ve yaslida rotasyon yine anlamli. ÖLÇÜLMEDİ: 10 tasarim secimi, sakatlik ve tavir dengesi bu degerle yeniden olculur. */
  oynayanToparlanma: 10,
  yasliEsik: 31,           // ÖLÇÜLMEDI
  yasliEkDusus: 3,         // 31+ her macta bu kadar FAZLA duser — ÖLÇÜLMEDI
  gencEsik: 21,            // ÖLÇÜLMEDI
  gencEkDinlenme: 4,       // 21 ve alti dinlenirken bu kadar FAZLA toparlar — ÖLÇÜLMEDI

  // --- KONDISYONUN GUCE ETKISI ---
  // carpan = etkiTaban + (1 - etkiTaban) * (kondisyon / tavan)
  // 0,85 ile: kondisyon 100 -> x1,00 · kondisyon 40 (taban) -> x0,91
  // Yani en yorgun oyuncu %9 daha kotu. ÖLÇÜLMEDI — kasten KUCUK tutuldu:
  // 11'inci adamla 12'nci adam arasindaki reyting farki genelde %9'dan
  // buyuktur, bu yuzden rotasyon "bedava" olmasin, bir TERCIH olsun.
  // Bu bandin dogru olup olmadigi olcumPlani'nin 3. maddesinde sinanacak.
  etkiTaban: 0.85,
  // Kondisyon carpaninin uygulandigi ozellikler. reyting ve deger BILEREK
  // YOK: maas ve fiyat reytingten hesaplaniyor (ekonomi.js), reytingi
  // oynatsak kasa sessizce degisirdi — sessiz yanlis sayi.
  etkilenenOzellikler: ['hucum', 'orta', 'defans', 'kaleci', 'hiz'],

  // --- SAKATLIK OLASILIGI ---
  // Taban: kurallar.simulasyon.sakatlikOrani (takim basina mac basina).
  // Oyuncu basina olasilik = taban / sahadakiSayi x asagidaki carpanlar.
  kondisyonRiskKat: 1.0,   // risk x (1 + bu x (1 - kondisyon/tavan));
                           // kondisyon 40'ta x1,60 — ÖLÇÜLMEDI
  yasRiskEsik: 29,         // ÖLÇÜLMEDI
  yasRiskKat: 0.06,        // 29 ustu her yil icin +%6; 35 yasinda x1,36 — ÖLÇÜLMEDI
  // FM'de gizli "sakatliga yatkinlik" ozelligi var (1-20, 14+ riskli).
  // Bizim havuzda boyle bir alan YOK ve uydurup havuza yazmayacagiz;
  // onun yerine oyuncunun ID'sinden TOHUMLU turetiyoruz: ayni oyuncu
  // hep ayni yatkinlikta, hicbir yere kaydetmek gerekmiyor.
  yatkinlikBandi: 0.5,     // carpan [1-band, 1+band] = [0,50; 1,50] — ÖLÇÜLMEDI
  nuksHaftasi: 3,          // sakatliktan donduken sonra kac hafta riskli — ÖLÇÜLMEDI
  nuksKat: 1.5,            // o haftalarda risk carpani — ÖLÇÜLDÜ 22 Ara (tasarim-7/olcum/donus_risk_olc.py, 8 lig-sezon): donusten sonra 1. mac RR 2,00 (1,66-2,40), 2. mac 1,35, 3. mac 1,69; kaynak ilk mac 1,87 (ECIS Bengtsson 2020) — donus kondisyonu tavaniyla birlikte tutuyor
  nuksSureKat: 1.3,        // DERINLIK 12 (26 Kas 2026): nuks penceresinde yeniden sakatlanan klasik motorda bu kadar uzun disarida (kaynak 24/18 gun = 1,33; olculen eski oran 1,006)
  oyuncuTavani: 0.5,       // GUVENLIK KELEPCESI: bir oyuncunun tek macta
                           // sakatlanma olasiligi bunu gecmez. Kullanici
                           // sakatlikOrani'ni 10 yaparsa kadro tek haftada
                           // bitmesin diye var — ÖLÇÜLMEDI, sadece korkuluk.
  // FM'de sakatliklarin ~%60'i antrenmanda oluyor. Bizde antrenman EKRANI
  // YOK, o yuzden 0 = kapali. Kural burada dursun ki ileride acilabilsin;
  // kapaliyken hicbir sayiya dokunmuyor.
  antrenmanOrani: 0,
  /* ANTRENMAN SAKATLIGI (22 Ara 2026; ARASTIRMA-22ARA/antrenman-sakatlik-hakem.md, iki bagimsiz kaynak + hakem):
     antrenman sakatlik sikligi 3,4 / 1000 sa (ECIS 18 sezon 3,4, FA Ingiltere 3,6, Bundesliga 3,4, Katar 3,1) = mac sikliginin
     0,13-0,15 i (ECIS 0,143, FA 0,145). Oyuncu basina haftada ~4,9 sa antrenman (Isvec 262 sa/sezon, ECIS turetme 4,9-5,2).
     3,4 x 4,9 / 1000 = 0,0168: HER OLAY dahil (1-3 gunluk hafifler de). Mac motoru da ayni: motor2 olaylarinin %15 i 1-3 gun
     ve "devam" sayilip deftere yazilmaz; yazilan mac sikligi 20,7 = hepsi 24,4 (ECIS 24). Antrenmanda da 3 gun ve alti yazilmaz.
     Herkes antrenman yapar: macta oynayan da, yedek de; butun takimlara ayni kural. 0 = kapali. Mac cekilisi BIT AYNI kalir (ayri tohum).
     Seans katsayisi (antrenman.sakatlikRiskiCarpani) burada YOK: o zaten mac riskine biniyor, iki kez sayilmasin. */
  antrenmanSakatlikOrani: 0.0168,
  /* Gun dagilimi mac motoruyla AYNI (motor2.js sakatlikBak, S08 paylari 15/22/43/20), sure bu katla kisalir:
     ECIS ortalama kayip antrenman 18 / mac 21 gun = 0,857; FA 29+ gun antrenman %29 / mac %35. */
  antrenmanSureKat: 0.85,

  // --- SAKATLIK SURESI (HAFTA) ---
  // Bir hafta = bir mac. Paylar normalize edilir, toplami 1 olmak zorunda degil.
  // Kaynak: FM18 "kucuk sakatlik 4-7 gun, %10-15'i 28+ gun"
  // (belge/TARAMA-MENAJER-OYUNLARI.md). Bantlarin kendisi TASARIM SECIMI.
  sureDagilimi: [
    { ad: 'hafif', pay: 0.60, enAz: 1, enCok: 1 },   // 4-7 gun ~ 1 mac
    { ad: 'orta',  pay: 0.28, enAz: 2, enCok: 4 },   // 1-4 hafta
    { ad: 'buyuk', pay: 0.12, enAz: 5, enCok: 8 },   // 28+ gun; FM'in %10-15 bandi
  ],
  /* UCU DE TAVAN, SABIT DEGER DEGIL — `Math.min(mevcut, deger)`.
     ÖLÇÜLDÜ 13 Kas 2026: 38 haftalik sezon, 304 takim-mac, 122
     sakatlik (kaydin KOPYASI uzerinde; kullanicinin kaydina
     dokunulmadi, bayt sayisi once ve sonra ayni).
       sakatlanirken kondisyon ortalamasi  41,2  (tavan 50)
       donuste kondisyon ortalamasi        56,1  (tavan 60)
     Ortalamalar tavanin ALTINDA, cunku zaten 50'nin altinda olan
     yorgun oyuncu oraya CEKILMEZ, oldugu yerde kalir. Sayi dogru;
     ESKI YORUM YANILTICIYDI ("buna CEKILIR" sabit deger ima
     ediyordu). Kural ekranindaki aciklama da duzeltildi. */
  sakatlikKondisyonu: 50,  // sakatlanan oyuncunun kondisyon TAVANI — ÖLÇÜLDÜ (ort. 41,2)
  sakatDinlenmeOrani: 0.5, // sakat haftada normalin yarisi toparlar — ÖLÇÜLDÜ (50 -> 62,5)
  donusKondisyonu: 60,     // iyilesen oyuncunun kondisyon TAVANI — ÖLÇÜLDÜ (ort. 56,1)
  /* K-024 (22 Ara, Opus): hastaliktan donus AYRI tavan. Hastalik sakatlik degildir (nuks ve bolge zaten acilmiyor); 60 tavani hastaliktan
     donenlerin 88/90'inda kondisyonu tam 60'a kesiyordu (~35 puan kayip, YUKSEK dogrulayicisi). 75 TAHMIN: kaynakli olcum yok. */
  hastalikDonusKondisyonu: 75,   // hastaliktan iyilesen oyuncunun kondisyon TAVANI — TAHMİN

  // --- ROTASYON ---
  // ÖLÇÜLDÜ: simulasyon.js/ilkOnbir() kondisyonu GORMUYOR — kendi icinde
  // reytinge gore siraliyor, girdinin sirasini onemsemiyor (iki farkli
  // siralamayla cagirildi, ikisi de ayni 11'i verdi). Yani otomatik secim
  // yorgun yildizi sonsuza kadar oynatir, kondisyon tabana iner ve orada
  // kalir (olculen sahadaki ortalama kondisyon: 54,7).
  // ÖLÇÜLDÜ 2: carpan bandi tek basina rotasyon URETMIYOR. etkiTaban 0,85
  // ile kondisyonu 40 olan 81'lik oyuncu 73,7 eder ve tazeyken 70 olan
  // yedegi yine yener. Esik hesabi: 81 x (t + (1-t)*0,4) < 70 ancak
  // t < 0,7737 ise saglanir. Yorumda eskiden 0,80 yaziyordu ve YANLISTI:
  // t = 0,80'de 81 x 0,88 = 71,28 > 70, yani kosul SAGLANMIYOR. Sonuc
  // degismiyor ama ekranda bu sayiyi dogrulamaya kalkan kullanici
  // tutmadigini gorurdu. Yani rotasyonu carpanla zorlamak icin bandi
  // iki katina cikarmak gerekirdi — bunun yerine ACIK bir esik koyduk.
  otomatikRotasyon: true,  // yapay takimlar ve "otomatik 11" bu esige uyar
  dinlendirmeEsigi: 55,    // kondisyonu bunun ALTINA dusen oyuncu, yerine
                           // cikabilecek biri varsa otomatik secimde dinlendirilir.
                           // 55 secildi cunku dusus 12 ile seri 100-88-76-64-52:
                           // besinci macta esigin altina iner, bir hafta
                           // dinlenip 77'ye doner. Boylece her yedek duzenli
                           // oynar. ÖLÇÜLMEDI (sahadaki etkisi olcumPlani 3).
  dinlendirmeFarkTavani: 0, // 0 = sinir yok. >0 ise yedek, dinlendirilecek
                           // oyuncudan en cok bu kadar reyting dusuk olabilir;
                           // aksi halde yorgun oyuncu oynamaya devam eder. ÖLÇÜLMEDI

  // --- ETIKET ILE GERCEGIN ESITLENMESI ---
  // SORUN: kural ekraninda simulasyon.sakatlikOrani "takim basina mac basina
  // sakatlik" diye duruyor (varsayilan 0,18), ama carpanlar tabanin UZERINE
  // biniyor. Varsayilanlarla gerceklesen 0,18 degil ~0,26 (hesap:
  // 0,18 x kondisyonKat 1,453 = 0,2615) — projenin kendi korkulugu
  // "0,15-0,20'de kalin" diyor, oyun bandin %30 ustunu teslim ediyor.
  // tabanNormalize ACIK iken kisi tabani o haftanin GERCEK ortalama
  // carpanina bolunur, boylece etiket ile gerceklesen esitlenir.
  // VARSAYILAN KAPALI: acmak sakatlik sayisini dusurur ve bunun sahadaki
  // etkisi OLCULMEDI. Kapaliyken davranis eskisiyle birebir ayni;
  // beklenenSakatlik() her iki durumda da gerceklesen macBasina degerini
  // ve etiketSapmasi oranini AYRICA dondurur.
  // ACIK (degistirildi 11 Kas 2026). Sebep: KAPALIYKEN kural ekraninda
  // "Sakatlik orani 0,18" yaziyordu ama oyun 0,225 teslim ediyordu (x1,25).
  // Ekranda yazan sayi ile oyunun kullandigi sayi AYNI olmak zorunda;
  // aksi halde kullanici 0,18 yazip %25 fazlasini aliyor ve bunu hicbir
  // yerde goremiyor. Bugun ayni sinif uc hata cikti: butce alani okunmayan
  // yere yaziyordu, forma numarasi olculmeyen renkle ciziliyordu,
  // kalecisiz takim icin uc ayri yerde uc farkli sayi vardi.
  // NOT: acmak sakatlik SAYISINI dusurur; modul bagli olmadigi icin
  // bozulacak olculmus bir taban YOK. Baglanirken yeniden olculecek.
  tabanNormalize: true,
  // beklenenSakatlik() lig verilmediginde kullandigi ortalama kondisyon
  // varsayimlari. Iki ayri sabit, cunku tek sabit YANLIS KURAL SETI icin
  // olculmustu: 54,7 "rotasyon YOKKEN" olculdu ama otomatikRotasyon
  // varsayilani TRUE — dogrulama islevi kendi varsayilaninda yaniliyordu.
  rotasyonKapaliOrtKondisyon: 54.7,  // ÖLÇÜLDÜ (8 takim x 14 hafta, 54,6-55,1)
  rotasyonAcikOrtKondisyon: 75,      // ÖLÇÜLMEDI — kaba tahmin (rotasyonla
                                     // seri 100-88-76-64-[dinlen]-77-65).
                                     // Lig verilirse bu sayi KULLANILMAZ,
                                     // deftere bakilir.
};

/** Kurallardan kondisyon blogunu, eksik anahtarlari varsayilanla tamamlayarak alir.
 *  @param {object} kurallar tum kural agaci
 *  @returns {object} kondisyon kurallari (hicbir zaman undefined donmez) */
function ayar(kurallar) {
  const k = (kurallar && kurallar.kondisyon) || {};
  return Object.assign({}, VARSAYILAN_KONDISYON, k);
}

/**
 * Sayisal kural okuma — kullanicinin yazdigi 0 degerini KORUR.
 *
 * NE YANLISTI: butun dosya `Number(x) || varsayilan` kalibini kullaniyordu.
 * 0 "yanlis" (falsy) oldugu icin kullanici 0 yazdiginda sessizce varsayilana
 * donuyordu — bazi yerlerde de kurali TERSINE ceviriyordu: `yasRiskEsik = 0`
 * yazan kullanici "yas riski her yastan islesin" demek isterken
 * `0 || 99` -> 99 cikiyor, yani riski ACMAK isterken KAPATIYORDU.
 * NEDEN BOYLE: ayar() zaten VARSAYILAN_KONDISYON ile birlestirdigi icin
 * anahtar HER ZAMAN var; denetlenmesi gereken tek sey sayisal gecerlilik,
 * dogruluk (truthiness) degil.
 * @param {*} x kuraldaki ham deger
 * @param {number} varsayilan sayiya cevrilemezse donecek deger
 * @returns {number}
 */
function sayi(x, varsayilan) {
  const v = Number(x);
  return Number.isFinite(v) ? v : varsayilan;
}

/** Kadro kuralindaki ilk 11 sayisi — tek kapidan okunur.
 *  @param {object} kurallar @returns {number} en az 1 */
function onbirKurali(kurallar) {
  return Math.max(1, Math.round(sayi(((kurallar || {}).kadro || {}).ilkOnbir, 11)));
}

/** Yas risk carpani: 1 + yasRiskKat x (yas - yasRiskEsik); esigin altinda 1.
 *  TEK KAYNAK: sakatlikOlasiligi (motor) ve beklenenSakatlik (ekran) ayni
 *  formulu buradan okur. OLCUM ile MOTOR ayni kaynaktan gelmek zorunda —
 *  forma.js'te tam bu ayrisma "24/24 gecti" yazdirip 24/24 kalmasina yol acti.
 *  @param {number} yas @param {object} a kondisyon kurallari @returns {number} */
function yasCarpani(yas, a) {
  return 1 + sayi(a.yasRiskKat, 0)
    * Math.max(0, sayi(yas, 25) - sayi(a.yasRiskEsik, 99));
}

/**
 * Baslangic kondisyonu — TEK KAYNAK (yazan yer ile okuyan yer ayni).
 *
 * NE YANLISTI: kayit() deftere `Number(baslangic) || 100` yaziyordu (kirpma
 * YOK), kondisyonAl() ise defterde kayit yokken ayni kurali okuyup kirp()'ten
 * geciriyordu. `baslangic = 0` yazildiginda defterde kaydi OLMAYAN oyuncu
 * 40 (taban) gorunuyor, ilk hafta islenince deftere 100 yaziliyordu: oyuncunun
 * gucu hic mac oynanmadan, hicbir kural degismeden sessizce %10 artiyordu.
 * Ayni ayrisma baslangic tavanin ustunde (ornek 120) yazilinca da olusuyordu.
 * @param {object} kurallar
 * @returns {number} [taban, tavan] arasina kirpilmis baslangic degeri
 */
function baslangicKondisyonu(kurallar) {
  const a = ayar(kurallar);
  return kirp(sayi(a.baslangic, 100), a);
}

/**
 * Yerelden BAGIMSIZ kimlik karsilastirmasi.
 *
 * NE YANLISTI: `String(x).localeCompare(String(y))` kullaniliyordu.
 * localeCompare tarayicinin yerel ayarina ve ICU surumune bagli; Turkce
 * ayarli tarayici i/I/i kimliklerini Ingilizce ayarlidan BASKA siralar.
 * "Ayni lig yeniden oynatilinca ayni sonuc cikar" sozu makine disina
 * tasindiginda bozuluyordu. Artik ham kod noktasi karsilastirmasi.
 * @param {*} x @param {*} y @returns {number} -1 / 0 / 1
 */
function kimlikSirasi(x, y) {
  const a = String(x), b = String(y);
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Sakatlik tabani SADECE burada okunur: kurallar.simulasyon.sakatlikOrani.
 *  @param {object} kurallar
 *  @returns {number} takim basina mac basina beklenen sakatlik sayisi */
export function sakatlikTabani(kurallar) {
  const s = (kurallar && kurallar.simulasyon) || {};
  const x = Number(s.sakatlikOrani);
  return Number.isFinite(x) && x >= 0 ? x : 0.18;
}

/** Kondisyon acik mi? Kapaliyken bu modulun hicbir sayisi oyuna girmez.
 *  @param {object} kurallar
 *  @returns {boolean} */
export function kondisyonAcikMi(kurallar) {
  return !!ayar(kurallar).acik;
}

/**
 * Lig icinde kondisyon/sakatlik defterini hazirlar.
 * Defter oyuncu NESNESINE degil lig'e yazilir: oyuncu nesneleri havuzdan
 * geliyor ve birden fazla yerde ayni referansla duruyor; uzerine yazsak
 * kim kirletti belli olmazdi. cezaDefteri ile ayni kalip.
 * @param {object} lig
 * @returns {object} {oyuncu: {...}, islenenHaftalar: {...}}
 */
export function kondisyonDefteriHazirla(lig) {
  if (!lig) return { oyuncu: {}, islenenHaftalar: {} };
  lig.kondisyonDefteri = lig.kondisyonDefteri || {};
  const d = lig.kondisyonDefteri;
  d.oyuncu = d.oyuncu || {};            // oyuncuId -> kayit
  d.islenenHaftalar = d.islenenHaftalar || {};  // hafta -> true (cift islemeye karsi)
  // `!d.tohum` idi: tohumla() FNV-1a sonucu 0 donerse (h >>> 0 sifir
  // olabilir) tohum HER cagrida yeniden uretilirdi — kadro degistiginde
  // gecmis haftalar yeniden yazilabilir hale gelirdi. Olasilik 2^-32 ama
  // bedeli sessiz. Artik yalnizca "hic yazilmamis" durumu denetlenir.
  if (d.tohum === undefined || d.tohum === null) d.tohum = ligTohumuUret(lig);
  return d;
}

/**
 * Lige ozgu, DEGISMEZ tohum. Bir kere uretilir ve deftere yazilir.
 * Sezon + takim kimlikleri + butun oyuncu kimliklerinden turetilir:
 * iki ayri draft iki ayri oyuncu kumesi verir, dolayisiyla iki ayri tohum.
 * Yazildiktan sonra transfer kadrolari degistirse de tohum DEGISMEZ —
 * yoksa her transfer gecmis haftalari yeniden yazardi.
 * @param {object} lig
 * @returns {number} 32 bitlik tohum
 */
function ligTohumuUret(lig) {
  const parcalar = [String((lig && lig.sezon) || '')];
  for (const t of ((lig && lig.takimlar) || [])) {
    parcalar.push(String(t.id));
    for (const o of (t.kadro || [])) if (o && o.id) parcalar.push(String(o.id));
  }
  return tohumla(parcalar.join('|'));
}

/**
 * Bir oyuncunun defter kaydi; yoksa olusturur.
 * @param {object} lig
 * @param {object} oyuncu havuz oyuncusu
 * @param {object} kurallar
 * @returns {{kondisyon:number, kalanHafta:number, nuksKalan:number,
 *            sakatlikSayisi:number, kacirilanHafta:number, ad:string}}
 */
function kayit(lig, oyuncu, kurallar) {
  const d = kondisyonDefteriHazirla(lig);
  const id = oyuncu && oyuncu.id;
  if (!id) return null;
  if (!d.oyuncu[id]) {
    d.oyuncu[id] = {
      // kirpilmis TEK KAYNAK — kondisyonAl() ile ayni sayiyi uretir.
      kondisyon: baslangicKondisyonu(kurallar),
      kalanHafta: 0,          // sakatligin kalan hafta sayisi
      nuksKalan: 0,           // donusten sonra riskli hafta sayisi
      sakatlikSayisi: 0,
      kacirilanHafta: 0,
      bant: '',
      ad: oyuncu.ad || '',
    };
  }
  if (oyuncu.ad) d.oyuncu[id].ad = oyuncu.ad;
  return d.oyuncu[id];
}

/**
 * Oyuncunun su anki kondisyonu (0-100). Defterde yoksa baslangic degeri.
 * @param {object} lig
 * @param {object|string} oyuncu oyuncu nesnesi ya da id
 * @param {object} kurallar
 * @returns {number}
 */
export function kondisyonAl(lig, oyuncu, kurallar) {
  const a = ayar(kurallar);
  const id = typeof oyuncu === 'string' ? oyuncu : (oyuncu && oyuncu.id);
  const k = ((lig && lig.kondisyonDefteri && lig.kondisyonDefteri.oyuncu) || {})[id];
  // Defterde kayit yoksa baslangic degeri AYNI kapidan okunur (bkz.
  // baslangicKondisyonu): yazan ile okuyan ayrisirsa oyuncunun gucu
  // ilk hafta islenirken sessizce ziplar.
  if (!k) return baslangicKondisyonu(kurallar);
  return kirp(sayi(k.kondisyon, 100), a);
}

/** Kondisyonu kurallarin [taban, tavan] araligina kirpar. */
function kirp(v, a) {
  const alt = sayi(a.taban, 0);
  const ust = sayi(a.tavan, 100);
  return Math.max(alt, Math.min(ust, sayi(v, alt)));
}

/**
 * Kondisyonun guce etkisi. carpan = etkiTaban + (1-etkiTaban)*(kondisyon/tavan)
 * @param {number} kondisyonDegeri 0-100
 * @param {object} kurallar
 * @returns {number} 0-1 arasi carpan (varsayilanla 0,91 - 1,00)
 */
export function kondisyonCarpani(kondisyonDegeri, kurallar) {
  const a = ayar(kurallar);
  if (!a.acik) return 1;
  const t = Math.max(0, Math.min(1, sayi(a.etkiTaban, 0.85)));
  const tavan = sayi(a.tavan, 100);
  const oran = Math.max(0, Math.min(1, sayi(kondisyonDegeri, 0) / tavan));
  return Math.round((t + (1 - t) * oran) * 10000) / 10000;
}

/** Oyuncu su an sakat mi?
 *  @param {object} lig @param {string} oyuncuId @returns {boolean} */
export function sakatMi(lig, oyuncuId) {
  const k = ((lig && lig.kondisyonDefteri && lig.kondisyonDefteri.oyuncu) || {})[oyuncuId];
  return !!(k && k.kalanHafta > 0);
}

/**
 * Sakatligin KALAN HAFTASI. Rozet "Sakat" demek yetmiyor: kullanici
 * rotasyon ve transfer kararini SURE'ye gore veriyor. Veri zaten
 * defterde duruyordu, ekrana hic cikmamisti.
 * @param {object} lig
 * @param {string} oyuncuId
 * @returns {number} kalan hafta; sakat degilse 0
 */
export function sakatlikKalanHafta(lig, oyuncuId) {
  const k = ((lig && lig.kondisyonDefteri && lig.kondisyonDefteri.oyuncu) || {})[oyuncuId];
  const n = k && Number(k.kalanHafta);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/**
 * Sakat oyuncular sahaya cikamaz — kadroyu suzer.
 * ceza.js'teki oynayabilirler() ile BIREBIR ayni kalip ve ayni sozlesme.
 * @param {object} lig
 * @param {Array} kadro
 * @returns {Array} sakat olmayanlar
 */
export function sakatOlmayanlar(lig, kadro) {
  if (!lig || !lig.kondisyonDefteri) return kadro || [];
  return (kadro || []).filter(o => !sakatMi(lig, o && o.id));
}

/**
 * Hem cezali hem sakat olanlari birlikte suzer — motora verilecek kadro bu.
 * Ceza ve sakatlik AYRI defterler, ama sahaya cikamama tek kapidan gecer.
 * @param {object} lig
 * @param {Array} kadro
 * @returns {Array}
 */
export function sahayaCikabilirler(lig, kadro) {
  return (kadro || []).filter(o => o && !cezaliMi(lig, o.id) && !sakatMi(lig, o.id));
}

/**
 * ROTASYONLU ILK 11 — kondisyonu gozeten otomatik secim.
 *
 * NEDEN AYRI BIR ISLEV: simulasyon.js/ilkOnbir() kondisyonu gormuyor
 * (olculdu, dosya basindaki nota bak), reytinge gore siraliyor. Onu
 * degistirmeden rotasyon uretmenin yolu, secimi BURADA yapip lig.js'in
 * zaten destekledigi `sabitOnbir` yoluna vermek.
 *
 * Kurallar:
 *  1. Cezali ve sakat olanlar hic listede yok.
 *  2. Kondisyonu `dinlendirmeEsigi` altinda olan, yerine cikacak biri
 *     varsa dinlendirilir.
 *  3. KALECI GARANTISI: havuzda kaleci kalmazsa yorgun kaleci yine oynar.
 *     Cunku takimGucu kaleciyi bulamazsa gucu SESSIZCE 50 sayiyor.
 *  4. Siralama etkin degere gore: reyting x kondisyon carpani.
 * @param {object} lig
 * @param {Array} kadro
 * @param {object} kurallar
 * @param {number} [adet] varsayilan kurallar.kadro.ilkOnbir
 * @returns {Array} gercek oyuncu nesneleri (kondisyon carpani UYGULANMAMIS)
 */
export function rotasyonOnbiri(lig, kadro, kurallar, adet, kaleciGerek = true) {
  const a = ayar(kurallar);
  const n = Math.max(1, sayi(adet, 0) || onbirKurali(kurallar));
  const uygun = sahayaCikabilirler(lig, kadro);
  // kaleciGerek=false -> bu bir TAMAMLAMA; sahadaki on kisinin kalecisi var.
  // Olculdu 12 Kas 2026: bu bayrak olmadan tek bos yuvaya HER ZAMAN yedek
  // kaleci giriyordu (bkz. simulasyon.js/ilkOnbir notu).
  if (!a.acik || !a.otomatikRotasyon || uygun.length <= n)
    return ilkOnbir(uygun, n, kaleciGerek);

  const esik = Number(a.dinlendirmeEsigi);
  if (!Number.isFinite(esik)) return ilkOnbir(uygun, n, kaleciGerek);
  const rey = o => Number(o && o.reyting) || 0;
  const kon = o => kondisyonAl(lig, o, kurallar);

  /* TEKNIK DIREKTORUN YARGISI — 13 Kas 2026.
     TD ilk 11'i kurarken oyuncunun etkinligini ne kadar DOGRU olcuyor?
     Kotu hoca yanilir ve yanlis 11'i kurar. Hata TOHUMLU (sezon + hafta
     + oyuncu kimligi), yani ayni hafta hep ayni karar -- "yenile yenile
     iyi 11 cikana kadar bekle" somurusu yok.
     TD yoksa hata 0 ve bu blok HICBIR SEYI degistirmez. */
  let tdHata = 0;
  if (lig && Array.isArray(lig.takimlar) && uygun.length) {
    const ilk = uygun[0];
    for (const t of lig.takimlar) {
      if ((t.kadro || []).some(o => o && ilk && o.id === ilk.id)) {
        tdHata = tdYargiHatasi(t); break;
      }
    }
  }
  const tohumMetni = String((lig && lig.sezon) || '') + '|td11|'
    + String((lig && lig.oynananHafta) || 0);
  const sapma = o => {
    if (!tdHata || !o || !o.id) return 1;
    const r = uretec(tohumla(tohumMetni + '|' + o.id))();
    return 1 + (r * 2 - 1) * tdHata;        // -tdHata .. +tdHata
  };
  const etkin = o => rey(o) * kondisyonCarpani(kon(o), kurallar) * sapma(o);

  const taze = uygun.filter(o => kon(o) >= esik);
  const yorgun = uygun.filter(o => kon(o) < esik).sort((x, y) => etkin(y) - etkin(x));

  // Fark tavani: yerine gececek oyuncu cok zayifsa yorgun oyuncu oynar.
  // YAKLASIK: "yerine gececek oyuncu" yerine en iyi TAZE oyuncuya bakilir;
  // tam eslesme icin 11 yuvanin tamami cozulmeliydi, o kadar incelik
  // bu olcekte kazanc getirmiyor. 0 = sinir yok (varsayilan).
  const fark = sayi(a.dinlendirmeFarkTavani, 0);
  const tazeEnIyi = taze.length ? Math.max.apply(null, taze.map(rey)) : -Infinity;

  const havuz = taze.slice();
  for (const o of yorgun) {
    if (fark > 0 && tazeEnIyi < rey(o) - fark) havuz.push(o);
  }
  // KALECI GARANTISI yalniz TAM onbir kurarken gecerlidir. Tamamlamada
  // sahada zaten kaleci var; yorgun kaleciyi havuza zorlamak bos yuvaya
  // onun girmesine yol aciyordu.
  if (kaleciGerek && !havuz.some(o => o.mevki === 'KL')) {
    const kl = yorgun.find(o => o.mevki === 'KL');
    if (kl && !havuz.includes(kl)) havuz.push(kl);
  }
  for (const o of yorgun) {
    if (havuz.length >= n) break;
    if (!havuz.includes(o)) havuz.push(o);
  }

  // Siralamayi ilkOnbir'e yaptiralim ki mevki asgarileri (1 KL, 3 DEF,
  // 3 OS, 2 FOR) aynen korunsun — ama reytingi ETKIN degerle degistirip
  // veriyoruz, boylece yorgun oyuncu kendiliginden geri siraya duser.
  const olcek = havuz.map(o => Object.assign({}, o, { reyting: etkin(o) }));
  const secilen = ilkOnbir(olcek, n, kaleciGerek).map(x => x.id);
  const sira = new Map(secilen.map((id, i) => [id, i]));
  return havuz.filter(o => sira.has(o.id))
    .sort((x, y) => sira.get(x.id) - sira.get(y.id));
}

/** Bir takimin sakat oyuncu listesi (ekran icin).
 *  @param {object} lig @param {string} takimId @returns {Array} */
export function sakatlar(lig, takimId) {
  const t = (lig && lig.takimlar || []).find(x => x.id === takimId);
  if (!t) return [];
  const d = (lig.kondisyonDefteri || {}).oyuncu || {};
  return (t.kadro || [])
    .filter(o => o && d[o.id] && d[o.id].kalanHafta > 0)
    .map(o => ({
      id: o.id, ad: o.ad, mevki: o.mevki,
      kalanHafta: d[o.id].kalanHafta,
      toplamHafta: d[o.id].toplamHafta || d[o.id].kalanHafta,
      bant: d[o.id].bant || '',
      kondisyon: Math.round(d[o.id].kondisyon),
    }))
    .sort((a, b) => b.kalanHafta - a.kalanHafta);
}

/**
 * Oyuncunun sakatliga yatkinligi — ID'den TOHUMLU turetilir, hicbir yere
 * kaydedilmez, ayni oyuncu icin hep ayni cikar. Havuza yeni alan eklemeden
 * FM'in gizli "injury proneness" ozelliginin ucuz hali.
 * @param {object|string} oyuncu
 * @param {object} kurallar
 * @returns {number} carpan, varsayilanla [0,50; 1,50]
 */
export function yatkinlik(oyuncu, kurallar) {
  const a = ayar(kurallar);
  const band = Math.max(0, Math.min(0.95, sayi(a.yatkinlikBandi, 0)));
  const id = String(typeof oyuncu === 'string' ? oyuncu : (oyuncu && oyuncu.id) || '');
  if (!id) return 1;
  const u = uretec(tohumla('yatkinlik|' + id))();
  return Math.round(((1 - band) + 2 * band * u) * 10000) / 10000;
}

/**
 * Bir oyuncunun BU MAC icin sakatlanma olasiligi ve dokumu.
 *
 * Dokumu geri donduruyoruz ki ekranda carpanlar tek tek yazilabilsin ve
 * kullanici sayiyi bagimsiz dogrulayabilsin. ORNEK (elle hesapladim):
 *   0,18/11 = 0,016364 · x1,47 = 0,024054 · x1,06 = 0,025497
 *   · x0,92 = 0,023457  ->  p = 0,0235
 * NE YANLISTI: bu ornek eskiden "0,018 = 0,18/11 x 1,47 x 1,06 x 0,92"
 * yaziyordu; o carpim 0,0235 veriyor. Yani ekranda sayiyi dogrulamaya
 * kalkan kullanici %30 sapma gorup motorun bozuk oldugunu sanacakti.
 *
 * BOLEN (sahadakiSayi): oyuncunun KENDI macinda sahaya cikan sayi olmak
 * zorunda. Eskiden butun lig icin TEK sayi vardi ve o sayi haftanin SON
 * islenen mac listesinin uzunlugundan kaliyordu (bkz. kondisyonHaftasiniIsle
 * notu) — 10 kisiyle cikan tek bir takim butun ligin riskini kaydiriyordu.
 *
 * @param {object} lig
 * @param {object} oyuncu
 * @param {object} kurallar
 * @param {number} [sahadakiSayi] o oyuncunun macinda sahaya cikan sayi;
 *   verilmezse kurallar.kadro.ilkOnbir
 * @param {number} [normalizeKat] yalnizca kondisyon.tabanNormalize acikken
 *   kullanilir: kisiTaban bu ortalama carpana BOLUNUR, boylece
 *   simulasyon.sakatlikOrani etiketi gerceklesen oranla esitlenir
 * @returns {{p:number, ham:number, taban:number, kisiTaban:number, bolen:number,
 *            kondisyon:number, kondisyonKat:number, yasKat:number,
 *            yatkinlikKat:number, nuksKat:number, normalizeKat:number,
 *            kelepcelendi:boolean}}
 */
export function sakatlikOlasiligi(lig, oyuncu, kurallar, sahadakiSayi, normalizeKat) {
  const a = ayar(kurallar);
  const n = Math.max(1, sayi(sahadakiSayi, onbirKurali(kurallar)));
  const taban = sakatlikTabani(kurallar);
  // tabanNormalize: varsayilan KAPALI (OLCULMEDI). Acikken kisiTaban
  // haftanin gercek ortalama carpanina bolunur; boylece kural ekraninda
  // gorunen 0,18 ile oyunun teslim ettigi oran AYNI sayi olur. Kapaliyken
  // davranis eskisiyle birebir ayni kalir — olculmus hicbir sayi oynamaz.
  const nk = (a.tabanNormalize && sayi(normalizeKat, 0) > 0) ? sayi(normalizeKat, 1) : 1;
  const kisiTaban = taban / n / nk;

  const kon = kondisyonAl(lig, oyuncu, kurallar);
  const tavan = sayi(a.tavan, 100);
  const kondisyonKat = 1 + sayi(a.kondisyonRiskKat, 0)
    * Math.max(0, 1 - kon / tavan);

  const yas = sayi(oyuncu && oyuncu.yas, 25);
  const yasKat = yasCarpani(yas, a);

  const yatkinlikKat = yatkinlik(oyuncu, kurallar);

  const kay = ((lig && lig.kondisyonDefteri && lig.kondisyonDefteri.oyuncu) || {})[oyuncu && oyuncu.id];
  const nuksKat = (kay && kay.nuksKalan > 0) ? sayi(a.nuksKat, 1) : 1;

  /* ANTRENMAN RISKI — kullanicinin karari (12 Kas 2026): antrenman
     sakatlik riskini artirsin. Kural `kurallar.antrenman
     .sakatlikRiskiCarpani`. Bu hafta SEANS YAZILMIS oyuncu riskli.
     Defter DOGRUDAN okunuyor, `antrenman.js` import EDILMIYOR —
     modul bagimliligi eklemeden calisiyor ve antrenman kapaliysa
     ya da defter yoksa carpan 1 kalir (davranis DEGISMEZ). */
  let antrenmanKat = 1;
  const ant = (kurallar && kurallar.antrenman) || {};
  if (ant.acik !== false && oyuncu && oyuncu.id) {
    const ad = lig && lig.antrenmanDefteri;
    /* S-1c (24 Kas aksam, OZ DENETIM): yalniz VERILEN ligin seanslari. Ekran gercek lig ile bekleyeni gorur; haftalik cekilis
       (kondisyonHaftasiniIsle) sahte lige o haftanin ISLENMIS seanslarini koyar. Once ikisi birden okunuyordu -> hafta bitince ekran
       gecen haftanin egitilenini riskli gosteriyordu. */
    for (const seanslar of [ad && ad.seanslar]) {
      if (!seanslar || antrenmanKat > 1) continue;
      for (const tid in seanslar) {
        const liste = seanslar[tid];
        if (Array.isArray(liste) && liste.some(x => x && x.oyuncuId === oyuncu.id)) {
          antrenmanKat = Math.max(1, sayi(ant.sakatlikRiskiCarpani, 1));
          break;
        }
      }
    }
  }

  /* TEKNIK DIREKTOR CARPANI (13 Kas 2026) — var olan carpan zincirine
     binen tek sayi. TD yoksa 1 doner ve hicbir deger degismez.
     Oyuncunun takimi lig icinde aranir; bulunamazsa 1. */
  let tdKat = 1, takimi = null;
  if (lig && Array.isArray(lig.takimlar) && oyuncu && oyuncu.id) {
    for (const t of lig.takimlar) {
      if ((t.kadro || []).some(o => o && o.id === oyuncu.id)) {
        tdKat = tdSakatlikKati(t); takimi = t; break;
      }
    }
  }

  /* ONLEME CALISMASI (26 Kas 2026, DERINLIK 13b): YALNIZ kural aciksa (varsayilan KAPALI) ve YALNIZ kullanici kulubunde.
     Uyum = bu sezon son `pencere` haftanin kacinda takim onleme yapti (antrenman defteri `onleme`). Kapaliyken carpan tam 1. */
  const onl = ant.onleme;
  const onlemeKat = (onl && onl.acik === true && ant.acik !== false && takimi && takimi.kullanici) ? onlemeKatsayisi(lig, takimi.id, onl) : 1;

  const ham = kisiTaban * kondisyonKat * yasKat * yatkinlikKat * nuksKat
    * antrenmanKat * tdKat * onlemeKat;
  const kelepce = Math.max(0, Math.min(1, sayi(a.oyuncuTavani, 1)));
  const p = Math.max(0, Math.min(kelepce, ham));
  return {
    p, ham, taban, kisiTaban, bolen: n, kondisyon: kon,
    antrenmanKat: yuvarla(antrenmanKat), tdKat: yuvarla(tdKat), onlemeKat: yuvarla(onlemeKat),
    kondisyonKat: yuvarla(kondisyonKat), yasKat: yuvarla(yasKat),
    yatkinlikKat: yuvarla(yatkinlikKat), nuksKat: yuvarla(nuksKat),
    normalizeKat: yuvarla(nk),
    // Ekran "bu sayi ust sinira takildi" yazabilsin: kelepce isledigi anda
    // beklenen ile gerceklesen ayrisir ve kullanici nedenini gormeli.
    kelepcelendi: ham > kelepce,
  };
}

function yuvarla(x) { return Math.round((Number(x) || 0) * 10000) / 10000; }

/** ONLEME uyum carpani (DERINLIK 13b). k = bu sezon son `pencere` hafta icinde onleme yapilan hafta sayisi (oynananHafta dahil).
 *  k >= tamUyum -> tamKat · k = tamUyum - 1 -> etkinin yarisi · daha az -> 1 (dusuk uyumda etki yok; FIFA 11+ uyum sarti). */
export function onlemeKatsayisi(lig, takimId, onl) { return onlemeUyumu(lig, takimId, onl).kat; }
/** Uyum sayaci (ekran ve motor AYNI islevi okur): {k, P, U, kat}. Defter yoksa k 0, kat 1. */
export function onlemeUyumu(lig, takimId, onl) {
  const o = onl || {}, P = Math.max(1, Math.round(sayi(o.pencere, 6))), U = Math.max(1, Math.round(sayi(o.tamUyum, 5))), tk = Math.min(1, Math.max(0, sayi(o.tamKat, 0.75)));
  const d = lig && lig.antrenmanDefteri, l = d && d.onleme && d.onleme[takimId];
  if (!Array.isArray(l) || !onl) return { k: 0, P, U, kat: 1 };
  const ref = Number(lig.oynananHafta) || 0, sz = lig.sezon || null;
  const k = new Set(l.filter(x => x && (x.sezon || null) === sz && Number(x.hafta) > ref - P && Number(x.hafta) <= ref).map(x => Number(x.hafta))).size;
  return { k, P, U, kat: k >= U ? tk : k === U - 1 ? 1 - (1 - tk) / 2 : 1 };
}

/**
 * Sakatlik suresini (hafta) kurallardaki bant dagilimindan ceker.
 * Paylar normalize edilir; kullanici paylari sifirlarsa 1 hafta doner
 * (sessizce 0 hafta "sakat ama oynayabilir" durumu olusmasin).
 * @param {object} kurallar @param {Function} rast tohumlu uretec
 * @returns {{hafta:number, bant:string}}
 */
/** DERINLIK 12 (26 Kas 2026): nuks penceresinde (nuksKalan > 0) yeniden sakatlanma suresi = hafta x nuksSureKat; kesir tohumlu zarla
 *  yuvarlanir (beklenen tam carpim). Pencere disinda ya da kat 1 iken zar CEKILMEZ (oteki sakatliklar bit ayni). a: kondisyon ayari. */
export function nuksSuresi(hafta, nuksKalan, a, rast) {
  const h = Math.max(1, Math.round(Number(hafta) || 1)), nk = Number(nuksKalan) > 0 ? Math.max(1, sayi(a && a.nuksSureKat, 1)) : 1;
  if (nk <= 1) return h;
  const ham = h * nk; return Math.max(1, Math.floor(ham) + (rast() < ham - Math.floor(ham) ? 1 : 0));
}

function sureCek(kurallar, rast) {
  const a = ayar(kurallar);
  const bantlar = (Array.isArray(a.sureDagilimi) && a.sureDagilimi.length)
    ? a.sureDagilimi : VARSAYILAN_KONDISYON.sureDagilimi;
  let toplam = 0;
  for (const b of bantlar) toplam += Math.max(0, sayi(b.pay, 0));
  if (!(toplam > 0)) return { hafta: 1, bant: 'hafif' };
  let x = rast() * toplam;
  for (const b of bantlar) {
    x -= Math.max(0, sayi(b.pay, 0));
    if (x <= 0) {
      const en = Math.max(1, Math.round(sayi(b.enAz, 1)));
      const ec = Math.max(en, Math.round(sayi(b.enCok, en)));
      return { hafta: en + Math.floor(rast() * (ec - en + 1)), bant: b.ad || '' };
    }
  }
  return { hafta: 1, bant: bantlar[0].ad || 'hafif' };
}

/**
 * HAFTA ISLEME — hafta oynandiktan SONRA calisir (ceza.js/haftayiIsle ile ayni an).
 * Sirasi onemli:
 *   1. Ayni hafta iki kez islenmesin (defter.islenenHaftalar).
 *   2. Sakatlik sayaclari bir azalir, iyilesenler donus kondisyonuyla doner.
 *   3. Sahaya cikanlar yorulur, cikmayanlar toparlanir.
 *   4. YENI sakatliklar cekilir (olasilik 3. adimdan SONRAKI kondisyonla
 *      degil, maca GIRERKENKI kondisyonla hesaplanir — oyuncu o maci o
 *      kondisyonla oynadi).
 * @param {object} lig
 * @param {object} kurallar
 * @param {Array} haftaSonuclari lig.haftaOynat'in o hafta urettigi sonuclar;
 *   her sonucta evOnbirId / depOnbirId dizileri BULUNMALI (lig.js yamasi)
 * @returns {{hafta:number, yeniSakatlar:Array, iyilesenler:Array,
 *            tekrar:boolean, uyarilar:Array}}
 */
/** Ö-7h: mac oncesi kondisyon goruntusu (oyuncuId -> sayi). haftaOynat antrenmani islemeden ONCE alir. */
export function kondisyonGoruntusu(lig, kurallar) {
  const g = {};
  for (const t of (lig && lig.takimlar) || []) for (const o of t.kadro || []) if (o && o.id) g[o.id] = kondisyonAl(lig, o, kurallar);
  return g;
}

export function kondisyonHaftasiniIsle(lig, kurallar, haftaSonuclari, macOncesi) {
  const bos = { hafta: 0, yeniSakatlar: [], iyilesenler: [], tekrar: false, uyarilar: [] };
  const a = ayar(kurallar);

  /* MODUL KAPALIYKEN SAKATLIK DEFTERI BOSALTILIR — olculdu 12 Kas 2026.
     NE YANLISTI: sakatMi() kurallari HIC okumuyor, yalniz deftere bakiyor;
     bu islev ise kapaliyken en basta donuyordu. Yani kullanici Kurallar >
     Kondisyon > Acik secenegini KAPATINCA kalanHafta hic azalmiyor, ama
     sahaya cikma kapisi hala kapali kaliyordu: zaten sakat olan oyuncu
     SONSUZA KADAR oynayamaz hale geliyordu. Geri donusu de yoktu.
     OLCUM (ayni defter, 4 hafta ust uste islendi):
       acik = true  -> kalanHafta 2, 1, 0, 0 · sonunda sakatMi false
       acik = false -> kalanHafta 2, 2, 2, 2 · her hafta sakatMi TRUE
     Bir modulu kapatmak onu YOK SAYMAK demektir, DONDURMAK degil.
     DUZELTME: kapaliyken defterdeki sakatlar iyilesmis sayilir, kapi
     acilir. sakatMi() imzasi degismiyor — tek bogaz burasi, ve her hafta
     lig.js/haftaOynat icinden kosulsuz cagriliyor. */
  if (!a.acik) {
    const defter = ((lig && lig.kondisyonDefteri && lig.kondisyonDefteri.oyuncu) || {});
    const acilan = [];
    const oyuncuBul = id => {
      for (const t of ((lig && lig.takimlar) || [])) {
        const o = (t.kadro || []).find(x => x && x.id === id);
        if (o) return { ad: o.ad, takim: t.id };
      }
      return { ad: id, takim: null };
    };
    for (const id of Object.keys(defter)) {
      const kayit = defter[id];
      if (kayit && Number(kayit.kalanHafta) > 0) {
        kayit.kalanHafta = 0;
        const bilgi = oyuncuBul(id);
        acilan.push({ id, ad: bilgi.ad, takim: bilgi.takim, sebep: 'modül kapalı' });
      }
    }
    return Object.assign({}, bos, { iyilesenler: acilan, kapaliBosaltildi: acilan.length });
  }

  if (!lig || !Array.isArray(haftaSonuclari) || !haftaSonuclari.length) return bos;

  const d = kondisyonDefteriHazirla(lig);
  const hafta = Number(haftaSonuclari[0].hafta) || (Number(lig.oynananHafta) || 0);
  if (d.islenenHaftalar[hafta]) {
    // Ayni hafta ikinci kez islenirse kondisyon iki kat duserdi; sessiz
    // yanlis sayinin ta kendisi. Bir kere isler, bir daha dokunmaz.
    return Object.assign({}, bos, { hafta, tekrar: true });
  }
  // NOT — DAMGA BURADA BASILMAZ. Eskiden `d.islenenHaftalar[hafta] = true`
  // tam bu satirdaydi, yani IS BITMEDEN damga basiliyordu: lig.js'in
  // evOnbirId yamasi uygulanmamissa asagidaki erken donus calisiyor, hafta
  // "islendi" sayiliyor ve yama sonradan uygulansa bile o haftanin
  // yorgunlugu/sakatligi KALICI olarak kayboluyordu. Damga artik basarili
  // islemenin SONUNDA (return'den hemen once) basiliyor.

  const uyarilar = [];
  // --- O hafta kimler sahaya cikti? ---
  // BOLEN HARITASI: her oyuncu icin KENDI macinda sahaya cikan sayi.
  // NE YANLISTI: burada `onbirSayisi` adinda TEK bir degisken vardi ve dongu
  // her mac listesinde onu ustune yaziyordu; donguden cikan deger haftanin
  // SON islenen macinin uzunlugu oluyor ve butun ligin sakatlik boleni o
  // sayi olarak kullaniliyordu. 10 kisiyle cikan tek bir takim, tam 11 ile
  // cikan saglikli takimlarin riskini de %10 yukari kaydiriyordu; 7 kisi
  // kalan bir takim varsa sapma %57'ye ciikiyordu. Ustelik hangi macin son
  // islendigi FIKSTUR SIRASINA bagliydi — yani sayi fikstur sirasindan
  // etkileniyordu. Artik bolen oyuncu basina, kendi macindan.
  const oynayan = new Set();
  const bolen = {};
  let kayitliOnbirVar = false;
  /* HARITA-10 (24 Kas 2026): kirmizi goren oyuncu tam mac yoruluyor ve tam mac sakatlik riski tasiyordu. Pay = kartin dakikasi / mac suresi. */
  const sahaPayi = {};
  for (const s of haftaSonuclari) {
    const sure = Number(s && s.istatistik && s.istatistik.macDakika) || Number((kurallar.simulasyon || {}).macDakika) || 90;
    for (const o of (s && s.olaylar) || []) if (o && o.tur === 'kirmizi' && o.oyuncuId && Number.isFinite(Number(o.dakika))) sahaPayi[String(o.oyuncuId)] = Math.max(0, Math.min(1, Number(o.dakika) / sure));
    for (const alan of ['evOnbirId', 'depOnbirId']) {
      const liste = s && s[alan];
      if (Array.isArray(liste) && liste.length) {
        kayitliOnbirVar = true;
        const bu = Math.max(1, liste.length), trf = alan === 'evOnbirId' ? 'ev' : 'dep', dkVar = !!s[trf + 'Dakika'];
        (dkVar ? oynayanlar(s, trf) : liste).forEach(id => {
          if (!id) return;
          oynayan.add(String(id));
          bolen[String(id)] = bu;
          if (dkVar) sahaPayi[String(id)] = Math.max(0, Math.min(1, oynananDk(s, trf, id) / 90));   // DENETIM 16: yuk oynanan dakika kadar
        });
      }
    }
  }
  if (!kayitliOnbirVar) {
    // lig.js yamasi uygulanmadiysa KIMSE oynamamis gorunur ve butun kadro
    // dinlenmis sayilir: yorgunluk hic olusmaz, sakatlik hic cikmaz.
    // Sessizce devam etmek yerine uyari dondurur — ve DAMGA BASILMADAN
    // doner ki yama uygulandiktan sonra bu hafta yeniden islenebilsin.
    uyarilar.push('Maç sonuçlarında evOnbirId/depOnbirId yok: '
      + 'kondisyon ve sakatlık işlenemedi (lig.js yaması uygulanmamış).');
    return Object.assign({}, bos, { hafta, uyarilar });
  }
  // Sahaya cikmayan (antrenman yolundan sakatlanabilen) oyuncunun boleni
  // kural degeridir: o hafta kendi macinda 11 kisi oynamis sayilir.
  const onbirKural = onbirKurali(kurallar);

  // O hafta sahaya cikan takimlar (sadece onlar icin sakatlik cekilir)
  const macaCikanTakim = new Set();
  /* TEK DEFTER (DENETIM 17): motor-2 sakatligi macin icinde kendisi uretir; o takimlarda mac cekilisi yapilmaz, macin kaydi deftere yazilir. */
  const m2Takim = new Set(), m2Sakat = {};
  for (const s of haftaSonuclari) {
    macaCikanTakim.add(s.ev); macaCikanTakim.add(s.dep);
    if (Array.isArray(s.sakatlar)) { m2Takim.add(s.ev); m2Takim.add(s.dep); for (const x of s.sakatlar) if (x && x.id && !m2Sakat[x.id]) m2Sakat[x.id] = x; }
  }

  // Butun kadrolar — ID'ye gore SIRALI dolasilir. Kadro dizisinin sirasi
  // transfer/waiver ile degisebilir; sirali gezmek tohumun ayni sonucu
  // vermesini kadro sirasindan bagimsiz kilar.
  const tumOyuncular = [];
  for (const t of (lig.takimlar || [])) {
    for (const o of (t.kadro || [])) {
      if (o && o.id) tumOyuncular.push({ o, takim: t });
    }
  }
  // localeCompare KALDIRILDI: yerel ayara ve ICU surumune bagliydi, ayni
  // tohum farkli tarayicida farkli sira -> farkli sakatlar veriyordu.
  // Artik hem sira yerelden bagimsiz, hem de cekilisler oyuncu basina
  // tohumlu (asagiya bak), yani sira sonucu HIC etkilemiyor.
  tumOyuncular.sort((x, y) => kimlikSirasi(x.o.id, y.o.id));

  const iyilesenler = [];
  /* 22 Ara (B3, donus haftasi): 2. adimda iyilesen oyuncu (kalanHafta 0) ayni hafta 4. adimin eski yolunda ya da 4b antrenman
     cekilisinde yeniden sakatlanabiliyor; iki celisen ileti cikiyordu ('X iyilesti · kondisyon 60' + 'X sakatlandi · N hafta yok',
     gercek kondisyon 50). Yeniden sakatlanan iyilesme listesinden cikar, sakatlik kaydi donusHaftasi ile isaretlenir. Zar ve olasilik ayni. */
  const iyilesmeyiGeriAl = id => { const i = iyilesenler.findIndex(x => x.id === id); if (i < 0) return false; iyilesenler.splice(i, 1); return true; };
  // Bu hafta SAGLAM baslayip nuks sayaci tasiyan oyuncular; sayaclari
  // sakatlik cekilisinden SONRA azaltilir (asagidaki 5. adim).
  const nuksluBaslayan = [];
  // Olasilik hesabi maca GIRERKENKI kondisyonla yapilacak; once sakla.
  const macOncesiKondisyon = {};
  for (const { o } of tumOyuncular) {
    /* Ö-7h: antrenman kazanci (+10) bu islevden once yazilir; mac o kondisyonla OYNANMADI. Goruntu varsa o kullanilir. */
    const g = macOncesi && Number(macOncesi[o.id]);
    macOncesiKondisyon[o.id] = Number.isFinite(g) ? g : kondisyonAl(lig, o, kurallar);
  }

  /* R-1 RAHAT OYNA (24 Kas aksam): o macta rahat oynayan takim mac kaydindan (tavir.js tavirHaftasiniKapat, bu islevden
     ONCE yazar). Tavir kapaliyken etki yok. Oynayanlarin mac yorgunlugu ve mac ici sakatlik riski azalir. */
  const tvA = tavirAyari(kurallar);
  const rahatTakim = new Set();
  if (tavirAcikMi(kurallar)) for (const m of haftaSonuclari || []) {   // SM/TV-MORAL: tek kapi (moral kapaliyken tavir yok)
    if (m && m.evTavir && m.evTavir.tavir === 'rahat') rahatTakim.add(m.ev);
    if (m && m.depTavir && m.depTavir.tavir === 'rahat') rahatTakim.add(m.dep);
  }
  /* S-1c: bu haftanin islenmis seanslari (antrenman.haftayiIsle bu islevden ONCE calisir ve bekleyeni temizler). */
  const adf = lig.antrenmanDefteri, isl = adf && adf.islenenSeanslar && adf.islenenSeanslar.hafta === (Number(lig.oynananHafta) || 0) ? adf.islenenSeanslar.seanslar : null;
  const cekilisAntrenmani = isl ? Object.assign({}, adf, { seanslar: isl }) : adf;
  const rahatYor = Math.min(1, Math.max(0, sayi(tvA.rahatYorgunlukAzaltma, 0)));
  const rahatSak = Math.min(1, Math.max(0, sayi(tvA.rahatSakatlikAzaltma, 0)));

  /* OYUN STILI (15 Ara 2026): pres yorar, beklemek dinlendirir; kat mac kaydindan okunur (motor2-kopru istatistik.stil). Stil yoksa 1. */
  const stilYor = new Map(); for (const m of haftaSonuclari || []) { const q = m && m.istatistik && m.istatistik.stil; if (q) { stilYor.set(m.ev, Number(q.ev && q.ev.yor) || 1); stilYor.set(m.dep, Number(q.dep && q.dep.yor) || 1); } }

  // --- 2) sakatlik sayaclari + 3) yorulma/toparlanma ---
  for (const { o, takim } of tumOyuncular) {
    const k = kayit(lig, o, kurallar);
    if (!k) continue;
    const yas = sayi(o.yas, 25);

    if (k.kalanHafta > 0) {
      k.kalanHafta--;
      k.kacirilanHafta = (k.kacirilanHafta || 0) + 1;
      // Sakat oyuncu daha yavas toparlar.
      k.kondisyon = kirp(k.kondisyon
        + sayi(a.dinlenmeArtisi, 0) * sayi(a.sakatDinlenmeOrani, 0), a);
      if (k.kalanHafta === 0) {
        // Iyilesen oyuncu TAM FIT donmez ve bir sure nuks riski tasir.
        /* K-024: hastaliktan donen AYRI tavanla (hastalikDonusKondisyonu); sakatliktan donen donusKondisyonu ile */
        k.kondisyon = kirp(Math.min(k.kondisyon, k.bant === 'hastalık' ? sayi(a.hastalikDonusKondisyonu, sayi(a.donusKondisyonu, 60)) : sayi(a.donusKondisyonu, 60)), a);
        /* 22 Ara: hastalik sakatlik degildir — nuks ve bolge riski acilmaz (hastalik.js) */
        if (k.bant !== 'hastalık') { k.nuksKalan = Math.max(0, Math.round(sayi(a.nuksHaftasi, 0)));
        if (k.bolge) k.bolgeKalan = 8; }
        iyilesenler.push({ id: o.id, ad: o.ad, takim: takim.id,
          kondisyon: Math.round(k.kondisyon), sure: Number.isInteger(k.toplamHafta) && k.toplamHafta > 0 ? k.toplamHafta : undefined });   // 26 Kas: gelen kutusu 'N hafta sonra' (motor etkisi 0)
      }
      continue;   /* sakat oyuncu ne oynadi ne dinlendi. 22 Ara (B3): hala sakat olan (kalanHafta > 0) 4. adimda cekilmez; bu hafta iyilesen (0) antrenman cekilisine girer, yeniden sakatlanirsa iyilesmeyiGeriAl */
    }

    // NUKS SAYACI BURADA AZALTILMIYOR — bilerek. Eskiden tam burada
    // `if (k.nuksKalan > 0) k.nuksKalan--;` vardi, yani sayac YENI
    // SAKATLIK CEKILISINDEN ONCE dusuyordu: nuksHaftasi = 3 kurali fiilen
    // 2 hafta isliyordu (W+3'te cekilis nuksKat 1,0 ile yapiliyordu) ve
    // nuksKalan = 1 olan oyuncu kondisyonDokumu'nde 1 gorunurken risk
    // hesabinda 0 sayiliyordu — EKRAN ile MOTOR ayrisiyordu. Nuks ONCEKI
    // haftanin degil BU haftanin riskini tanimladigi icin azaltma 4.
    // adimdan sonra, ayri bir donguye tasindi.
    nuksluBaslayan.push({ o, k });

    if (oynayan.has(String(o.id))) {
      const ek = yas >= sayi(a.yasliEsik, 99) ? sayi(a.yasliEkDusus, 0) : 0;
      const rahatKat = rahatTakim.has(takim.id) ? 1 - rahatYor * yorgunlukPayi(macOncesiKondisyon[o.id], tvA) : 1;   // R-1/R-2: yorgunluga oranli (mac oncesi kondisyon; Ö-7h)
      k.kondisyon = kirp(k.kondisyon - (sayi(a.macDususu, 0) + ek) * rahatKat * (stilYor.get(takim.id) ?? 1) * (sahaPayi[String(o.id)] ?? 1) + sayi(a.oynayanToparlanma, 0), a);   // K-DL18: hafta icinde oynayan da toparlanir
    } else {
      const ek = yas <= sayi(a.gencEsik, 0) ? sayi(a.gencEkDinlenme, 0) : 0;
      /* TD'nin toparlanma eki — dinlenen oyuncuya. Oynayan oyuncuya
         VERILMEZ: TD yorgunlugu ortadan kaldirmaz, dinlenmeyi iyi
         degerlendirir. TD yoksa 0. */
      const tdEk = tdToparlanmaEki(takim);
      k.kondisyon = kirp(k.kondisyon + sayi(a.dinlenmeArtisi, 0) + ek + tdEk, a);
    }
  }

  // --- 4) yeni sakatliklar ---
  // TOHUM: eskiden haftanin TEK paylasilan akisi vardi
  // (`uretec(tohumla('kondisyon|' + d.tohum + '|' + hafta))`). O akista bir
  // oyuncunun kacinci cekilisi aldigi, kendisinden ONCE kac oyuncunun uygun
  // oldugu ve kacinin sakatlandigina (sureCek iki ek cekilis yapiyor)
  // bagliydi: kullanici ilk 11'ini degistirince BUTUN ligde sakatlananlar
  // degisiyordu. Artik her oyuncu KENDI tohumundan cekiyor
  // ('sakatlik|<ligTohumu>|<hafta>|<oyuncuId>'), yani dolasma sirasi da,
  // komsularin sonucu da hicbir sey degistiremiyor. yatkinlik() zaten
  // oyuncu basina tohum kullaniyordu; ayni kalip.
  const yeniSakatlar = [];
  const antrenman = Math.max(0, sayi(a.antrenmanOrani, 0));
  /* 22 Ara (gizli cift zar): 4b antrenman sakatligi orani 4. adimdan ONCE tanimli; eski yedek yolu da okur (asagida). Formulun aciklamasi 4b basinda. */
  const antOran = Math.max(0, sayi(a.antrenmanSakatlikOrani, 0)) * sakatlikTabani(kurallar) / 0.40;

  // NORMALIZE CARPANI (yalnizca kondisyon.tabanNormalize acikken isler):
  // o hafta sahaya cikanlarin GERCEK ortalama carpani. Haftanin butun
  // cekilislerinden ONCE, mac oncesi kondisyonlardan hesaplanir; yani
  // cekilis sirasindan ve sonuclarindan bagimsizdir.
  const normalizeKat = a.tabanNormalize
    ? haftaOrtalamaKat(lig, kurallar, tumOyuncular, oynayan, macOncesiKondisyon)
    : 0;

  for (const { o, takim } of tumOyuncular) {
    const k = kayit(lig, o, kurallar);
    if (!k || k.kalanHafta > 0) continue;        // zaten sakat
    const sahada = oynayan.has(String(o.id));
    const macOynadi = sahada && macaCikanTakim.has(takim.id);
    /* 22 Ara (gizli cift zar; eski yorum: antrenman kapali, yedek sakatlanmaz): antrenmanOrani > 0 iken yedek bu ESKI yoldan VE 4b den iki ayri zar
       aliyordu, ikisi de antrenmanda sakatlandi yaziyor (antrenmanOrani 1, 12 sezon olcumu: yedek haftada 844/13718 = %6,2, oynayan 1282/93812 = %1,4;
       sonra yedek 212/13901 = %1,5 · _olcum-22ara/kondisyon/olc_kondisyon.py). 4b o oyuncuyu kapsiyorsa
       (takimi o hafta maca cikti, oran > 0) eski yol zar atmaz; yalniz o hafta maci olmayan takimda isler. antrenmanOrani 0 (varsayilan): degisiklik yok. */
    if (!macOynadi && (antrenman <= 0 || (antOran > 0 && macaCikanTakim.has(takim.id)))) continue;
    if (macOynadi && m2Takim.has(takim.id)) {
      const x = m2Sakat[o.id], sr = x ? sakatlikHaftasi(x, kurallar) : null; if (!sr || !sr.hafta) continue;
      /* K-DL17 (28 Kas 2026): motor-2 varsayilan olunca sakatlik kaydinda dokum YOKTU (TD ve antrenman katinin kullanildigi gorunmuyordu;
         risk macSakatlikRiskleri ile ayni sakatlikOlasiligi'ndan geliyor). Dokum mac oncesi kondisyonla, kayit degismeden ONCE hesaplanir. */
      let dk2; try { dk2 = sakatlikOlasiligi(Object.assign({}, lig, { antrenmanDefteri: cekilisAntrenmani, kondisyonDefteri: Object.assign({}, d, { oyuncu: Object.assign({}, d.oyuncu, { [o.id]: Object.assign({}, k, { kondisyon: macOncesiKondisyon[o.id] }) }) }) }), { id: o.id, ad: o.ad, yas: o.yas }, kurallar, bolen[String(o.id)] || onbirKural, normalizeKat); } catch (e) { dk2 = undefined; }
      k.kalanHafta = k.toplamHafta = sr.hafta; k.bant = sr.bant; k.sakatlikSayisi = (k.sakatlikSayisi || 0) + 1;
      k.kondisyon = kirp(Math.min(k.kondisyon, sayi(a.sakatlikKondisyonu, 50)), a);
      k.bolge = x.bolge; k.bolgeCins = x.cins; k.bolgeKalan = 0;   // G-053: ayni bolgede nuks (donusten sonra 8 hafta)
      yeniSakatlar.push({ id: o.id, ad: o.ad, mevki: o.mevki, takim: takim.id, hafta: sr.hafta, bant: sr.bant, sebep: 'maçta sakatlandı', gun: x.gun, dakika: x.dk, bolge: x.bolge, nuks: x.nuks || undefined, olasilik: dk2 ? dk2.p : undefined, dokum: dk2 });
      continue;
    }

    // Olasilik maca girerkenki kondisyonla; yukarida yorulmadan once saklandi.
    const gecici = { id: o.id, ad: o.ad, yas: o.yas };
    /* S-1 (24 Kas aksam, OLCULDU): sahteLig eskiden YALNIZ kondisyonDefteri tasiyordu -> sakatlikOlasiligi icindeki antrenman
       riski (lig.antrenmanDefteri) ve TD sakatlik kati (lig.takimlar) hep 1 cikiyordu: sakatlikRiskiCarpani 1 / 1,25 / 3 ile 10 sezon
       bit bit ayni sonuc. Ekrandaki dokum gercek lig ile hesapladigi icin ekran ile motor ayrisiyordu. Simdi ligin SIG kopyasi;
       yalniz bu oyuncunun kondisyonu mac ONCESI degerle degistirilir (lig nesnesine yazilmaz). */
    const sahteLig = Object.assign({}, lig, { antrenmanDefteri: cekilisAntrenmani, kondisyonDefteri: Object.assign({}, d, { oyuncu: Object.assign({}, d.oyuncu, {
      [o.id]: Object.assign({}, k, { kondisyon: macOncesiKondisyon[o.id] }),
    }) }) });
    // BOLEN oyuncunun KENDI macindan; sahaya cikmayan icin kural degeri.
    const kisiBolen = bolen[String(o.id)] || onbirKural;
    const dokum = sakatlikOlasiligi(sahteLig, gecici, kurallar, kisiBolen, normalizeKat);
    const p = macOynadi ? dokum.p * (sahaPayi[String(o.id)] ?? 1) * (rahatTakim.has(takim.id) ? 1 - rahatSak * yorgunlukPayi(macOncesiKondisyon[o.id], tvA) : 1) : dokum.p * antrenman;   // R-1/R-2

    const rast = uretec(tohumla('sakatlik|' + d.tohum + '|' + (lig.sezon || '') + '|' + hafta + '|' + o.id + (lig.macTuzu ? '|' + lig.macTuzu : '')));   // Ö-7b
    if (rast() < p) {
      const sure = sureCek(kurallar, rast);
      /* DONUS YOLU (26 Kas 2026, DERINLIK-PLANI 12): nuks penceresinde (k.nuksKalan > 0) yeniden sakatlanan daha uzun disarida kalir.
         Kesirli kisim ayni tohumlu akistan zarla yuvarlanir (beklenen sure tam hafta x kat); yalniz bu durumda zar cekilir, oteki sakatliklar bit ayni. */
      k.kalanHafta = nuksSuresi(sure.hafta, k.nuksKalan, a, rast);
      k.toplamHafta = k.kalanHafta;
      k.bant = sure.bant;
      k.sakatlikSayisi = (k.sakatlikSayisi || 0) + 1;
      k.kondisyon = kirp(Math.min(k.kondisyon, sayi(a.sakatlikKondisyonu, 50)), a);
      /* 22 Ara (bayat nuks penceresi): bu yolun sakatligi bolge yazmaz. Eski mac bolgesi kalirsa donuste (2. adim) 8 haftalik pencere
         ESKI bolgeyle yeniden aciliyor, motor-2 orada 'nuks' sayip gunu x1,2 yapiyordu. Motor-2 yolu gibi: son sakatligin bolgesi (burada yok). */
      k.bolge = null; k.bolgeCins = null; k.bolgeKalan = 0;
      const donus = iyilesmeyiGeriAl(o.id);
      yeniSakatlar.push({
        id: o.id, ad: o.ad, mevki: o.mevki, takim: takim.id,
        hafta: k.kalanHafta, bant: sure.bant,
        sebep: macOynadi ? 'maçta sakatlandı' : 'antrenmanda sakatlandı',
        olasilik: dokum.p, dokum, donusHaftasi: donus || undefined,
      });
    }
  }

  // --- 4b) ANTRENMAN SAKATLIGI (22 Ara 2026) — mac cekilisinden SONRA, o hafta macina cikan takimlarin BUTUN kadrosu ---
  // Macta sakatlanan zaten sakat (kalanHafta > 0) ve atlanir. Tohum ayri: mac cekilisinin sonucu bit ayni kalir.
  /* Sakatlik orani ayari (simulasyon.sakatlikOrani) BUTUN sakatliklari olcekler: 0 yazan kimseyi sakatlamasin, 2 kat yazan iki kat gorsun.
     0,0143 varsayilan taban 0,40 ile olculdu (kurallar.js VARSAYILAN_KURALLAR.simulasyon.sakatlikOrani). */
  /* 22 Ara: antOran tanimi 4. adimdan once (yukarida); deger ve formul ayni. */
  if (antOran > 0) {
    const antKat = Math.max(0, sayi(a.antrenmanSureKat, 0.85));
    const ant = (kurallar && kurallar.antrenman) || {}, onl = ant.onleme, tdK = new Map();
    for (const { o, takim } of tumOyuncular) {
      if (!macaCikanTakim.has(takim.id)) continue;
      const k = kayit(lig, o, kurallar);
      if (!k || k.kalanHafta > 0) continue;
      if (!tdK.has(takim.id)) tdK.set(takim.id, sayi(tdSakatlikKati(takim), 1) * ((onl && onl.acik === true && ant.acik !== false && takim.kullanici) ? onlemeKatsayisi(lig, takim.id, onl) : 1));
      const nK = k.nuksKalan > 0 ? sayi(a.nuksKat, 1) : 1;
      const p = Math.min(sayi(a.oyuncuTavani, 0.5), antOran * yatkinlik(o, kurallar) * nK * tdK.get(takim.id));
      const rast = uretec(tohumla('antrenmanSakatlik|' + d.tohum + '|' + (lig.sezon || '') + '|' + hafta + '|' + o.id + (lig.macTuzu ? '|' + lig.macTuzu : '')));
      if (rast() >= p) continue;
      /* gun: mac motorunun dagilimi (motor2.js sakatlikBak) x antrenmanSureKat; 3 gun ve alti mac kacirtmaz, yazilmaz (mac yoluyla ayni) */
      const y = rast(); let gun = y < 0.15 ? 1 + Math.floor(rast() * 3) : y < 0.37 ? 4 + Math.floor(rast() * 4) : y < 0.81 ? 8 + Math.floor(rast() * 21) : 29 + Math.floor(-Math.log(1 - rast()) * 34);
      gun = Math.round(gun * antKat); if (gun <= 3) continue;
      const sure = sakatlikHaftasi({ gun }, kurallar);
      k.kalanHafta = nuksSuresi(sure.hafta, k.nuksKalan, a, rast);
      k.toplamHafta = k.kalanHafta; k.bant = sure.bant; k.sakatlikSayisi = (k.sakatlikSayisi || 0) + 1;
      k.kondisyon = kirp(Math.min(k.kondisyon, sayi(a.sakatlikKondisyonu, 50)), a);
      k.bolge = null; k.bolgeCins = null; k.bolgeKalan = 0;   /* 22 Ara (bayat nuks penceresi): antrenman sakatligi bolgesiz; eski bolgenin penceresi donuste acilmaz */
      const donus = iyilesmeyiGeriAl(o.id);   /* 22 Ara (B3): ayni hafta iyilesen yeniden sakatlandi -> tek ileti */
      yeniSakatlar.push({ id: o.id, ad: o.ad, mevki: o.mevki, takim: takim.id, hafta: k.kalanHafta, bant: sure.bant,
        sebep: 'antrenmanda sakatlandı', antrenman: true, gun, olasilik: yuvarla(p), donusHaftasi: donus || undefined });
    }
  }

  // --- 5) NUKS SAYACLARI — cekilisten SONRA azalir ---
  // Boylece nuksHaftasi = 3 kurali gercekten 3 hafta risk uretir ve
  // kondisyonDokumu'nun gosterdigi nuksKalan ile motorun kullandigi deger
  // ayni kalir. Bu hafta yeni sakatlanan oyuncunun sayaci dokunulmaz:
  // zaten sakat, iyilesince nuksKalan bastan yazilacak.
  for (const { k } of nuksluBaslayan) {
    if (k.kalanHafta > 0) continue;
    if (k.nuksKalan > 0) k.nuksKalan--;
    if (k.bolgeKalan > 0) k.bolgeKalan--;
  }

  // Kadrosu 11'in altina duren takimlari uyari olarak dondur.
  for (const t of (lig.takimlar || [])) {
    const u = eksikDenetle(lig, t, kurallar);
    u.forEach(x => uyarilar.push(t.ad + ': ' + x));
  }

  // DAMGA EN SONDA: is gercekten bittigi icin basiliyor. Yukaridaki erken
  // donus yollarinda (yama yok / kapali / tekrar) damga BASILMAZ.
  d.islenenHaftalar[hafta] = true;

  return { hafta, yeniSakatlar, iyilesenler, tekrar: false, uyarilar,
    normalizeKat: yuvarla(normalizeKat) };
}

/**
 * O hafta sahaya cikanlarin GERCEK ortalama risk carpani
 * (kondisyonKat x yasKat x yatkinlikKat). tabanNormalize acikken
 * sakatlikOlasiligi bu sayiya boler; boylece kural ekranindaki
 * simulasyon.sakatlikOrani etiketi gerceklesen oranla esitlenir.
 *
 * nuksKat BILEREK dahil DEGIL: nuks bir CEZA carpani, ortalamanin parcasi
 * degil. Kelepce (oyuncuTavani) de dahil degil — kelepce isleyen oyuncu
 * zaten ust sinira takiliyor ve bunu dokum.kelepcelendi bildiriyor.
 * @param {object} lig
 * @param {object} kurallar
 * @param {Array<{o:object}>} tumOyuncular
 * @param {Set<string>} oynayan
 * @param {object} macOncesiKondisyon oyuncuId -> mac oncesi kondisyon
 * @returns {number} ortalama carpan; sahaya cikan yoksa 0
 */
function haftaOrtalamaKat(lig, kurallar, tumOyuncular, oynayan, macOncesiKondisyon) {
  const a = ayar(kurallar);
  const tavan = sayi(a.tavan, 100);
  let toplam = 0, adet = 0;
  for (const { o } of tumOyuncular) {
    if (!oynayan.has(String(o.id))) continue;
    const kon = sayi(macOncesiKondisyon[o.id], sayi(a.baslangic, 100));
    const kKat = 1 + sayi(a.kondisyonRiskKat, 0) * Math.max(0, 1 - kon / tavan);
    toplam += kKat * yasCarpani(sayi(o.yas, 25), a) * yatkinlik(o, kurallar);
    adet++;
  }
  return adet ? toplam / adet : 0;
}

/**
 * MAC SAKATLIK RISKLERI (DENETIM 17, 25 Kas 2026) — motor-2 icin. Mactan ONCE, {kimlik: bu mac sakatlanma olasiligi (tam mac)}.
 * Ayni formul (sakatlikOlasiligi): kondisyon, yas, yatkinlik, nuks, antrenman riski, TD, rahat tavir. Haftalik cekilis bu maclarda YAPILMAZ.
 * @param {Array<string[]>} onbirler haftanin sahaya cikan on birleri (kimlik) — normalize carpani icin
 */
export function macSakatlikRiskleri(lig, kurallar, onbirler) {
  if (!kondisyonAcikMi(kurallar)) return null;
  const a = ayar(kurallar);
  const tum = []; for (const t of (lig.takimlar || [])) for (const o of (t.kadro || [])) if (o && o.id) tum.push({ o, takim: t });
  const kon = {}; for (const { o } of tum) kon[o.id] = kondisyonAl(lig, o, kurallar);
  const oynayan = new Set([].concat(...(onbirler || [])).map(String)), nk = a.tabanNormalize ? haftaOrtalamaKat(lig, kurallar, tum, oynayan, kon) : 0;
  const tv = tavirAyari(kurallar), tvAcik = tavirAcikMi(kurallar), rahat = Math.min(1, Math.max(0, sayi(tv.rahatSakatlikAzaltma, 0))), n = onbirKurali(kurallar), r = {};   // TV-MORAL: tek kapi
  for (const { o, takim } of tum) r[o.id] = sakatlikOlasiligi(lig, o, kurallar, n, nk).p * (tvAcik && tavirSecimi(lig, takim.id) === 'rahat' ? 1 - rahat * yorgunlukPayi(kon[o.id], tv) : 1);
  return r;
}

/** G-053: donusten sonraki 8 hafta (60 gun) icinde eski bolge bilgisi {kimlik: [bolge, cins]} — motor-2 nuks icin. */
export function nuksBolgeleri(lig) {
  const d = ((lig || {}).kondisyonDefteri || {}).oyuncu || {}, r = {};
  for (const id in d) if (d[id] && d[id].bolge && d[id].bolgeKalan > 0) r[id] = [d[id].bolge, d[id].bolgeCins];
  return r;
}

/** Gun -> kacirilan hafta (haftada bir mac). Hafif darbe (oyuncu devam etti) 0. Bant: kural bantlarindan, sure hangisine dusuyorsa. */
export function sakatlikHaftasi(x, kurallar) {
  const a = ayar(kurallar), g = sayi(x && x.gun, 0); if (!(g > 0) || (x && x.devam)) return { hafta: 0, bant: '' };
  const b = ((Array.isArray(a.sureDagilimi) && a.sureDagilimi.length) ? a.sureDagilimi : VARSAYILAN_KONDISYON.sureDagilimi).slice().sort((p, q) => sayi(p.enCok, 1) - sayi(q.enCok, 1));
  const hafta = Math.max(1, Math.ceil(g / 7));
  return { hafta, bant: (b.find(z => hafta <= sayi(z.enCok, 1)) || b[b.length - 1]).ad || '' };
}

/**
 * Kondisyon carpani UYGULANMIS kadro KOPYASI dondurur.
 * simulasyon.js'e dokunmadan kondisyonu maca sokmanin yolu bu: motor
 * oyuncunun hucum/orta/defans/kaleci/hiz degerlerini okuyor, biz ona
 * yorgunluga gore kisilmis KOPYALARI veriyoruz.
 *
 * DEGISMEYENLER ve NEDENI: reyting, deger, yas, mevki, id, ad, foto.
 *  · reyting ve deger: maas ve fiyat bunlardan hesaplaniyor (ekonomi.js).
 *    Kissaydik kasa sessizce degisirdi.
 *  · id ve ad: gol/asist/kart olaylari ve ceza defteri bunlara bagli.
 * @param {object} lig
 * @param {Array} kadro
 * @param {object} kurallar
 * @returns {Array} kopyalar; her kopyada ek olarak {kondisyon, kondisyonCarpani}
 */
export function kondisyonluKadro(lig, kadro, kurallar) {
  const a = ayar(kurallar);
  if (!a.acik) return (kadro || []).slice();
  const alanlar = Array.isArray(a.etkilenenOzellikler) && a.etkilenenOzellikler.length
    ? a.etkilenenOzellikler : VARSAYILAN_KONDISYON.etkilenenOzellikler;
  return (kadro || []).map(o => {
    if (!o) return o;
    const kon = kondisyonAl(lig, o, kurallar);
    const c = kondisyonCarpani(kon, kurallar);
    /* MAÇ KESKİNLİĞİ (22 Ara, keskinlik.js): aynı kapıdan, ayrı alan (ekranda ayrı pay) */
    const ks = keskinlikCarpani(lig, o, kurallar);
    const kopya = Object.assign({}, o, { kondisyon: Math.round(kon), kondisyonCarpani: c, keskinlikCarpani: ks });
    for (const alan of alanlar) {
      const v = Number(o[alan]);
      if (Number.isFinite(v)) kopya[alan] = Math.round(v * c * ks * 10) / 10;
    }
    return kopya;
  });
}

/**
 * TEK BAGLAMA KAPISI — lig.js'in suz() kalibina verilecek sey BUDUR.
 *
 * NE YANLISTI: modul iki ayri parca sunuyordu ve dogal baglama SESSIZCE
 * yanlis sonuc veriyordu:
 *   · kondisyonluKadro() yalnizca `kadro` icin olcekli KOPYA uretiyordu;
 *   · rotasyonOnbiri() ise ACIKCA olceklenmemis GERCEK nesneler donduruyordu.
 * lig.js sadece `kadro: kondisyonluKadro(...)` yamasi alsa,
 * simulasyon.js/sec() kullanicinin tam uzunluktaki `sabitOnbir`'ini AYNEN
 * oynatiyordu: KULLANICININ TAKIMI HIC YORULMUYOR, yapay takimlar x0,91'e
 * kadar kisiliyordu. Kullanici 14 hafta boyunca gorunmez bir avantajla
 * oynar ve puan durumu sessizce yanlis olurdu.
 * Ikinci tuzak: eksik uzunlukta bir sabitOnbir verilirse sec() kalani
 * OLCEKSIZ kadrodan tamamliyor, ayni sahada olcekli ve olceksiz oyuncu
 * karisiyordu. Bu kapi hem kadroyu hem 11'i AYNI olcekli kopya kumesinden
 * verir, boylece iki tuzak da kapanir.
 *
 * KOPYALAR LIG NESNESINE YAZILMAZ — yalnizca suz() icinde yasar.
 * ligiKaydet() lig'i JSON.stringify ile diske yaziyor; olcekli kopyalar
 * takim.sabitOnbir'e KALICI yazilirsa carpan her hafta yeniden biner ve
 * degerler 0,91^n diye erir. (gelisim.js:656 ayni tuzagi yasamis.)
 *
 * @param {object} lig
 * @param {object} takim lig.takimlar icindeki takim nesnesi
 * @param {object} kurallar
 * @returns {{kadro:Array, sabitOnbir:Array|null}} suz() ciktisina Object.assign
 *   edilecek alanlar; `sabitOnbir` kural uzunlugunda (yetmezse daha kisa,
 *   o zaman sec() ayni olcekli kadrodan tamamlar)
 */
export function macKadrosu(lig, takim, kurallar) {
  const a = ayar(kurallar);
  const n = onbirKurali(kurallar);
  const hamKadro = (takim && takim.kadro) || [];
  const hamOnbir = Array.isArray(takim && takim.sabitOnbir) ? takim.sabitOnbir : null;
  const uygun = sahayaCikabilirler(lig, hamKadro);

  // Kondisyon KAPALIYKEN eski suz() davranisi birebir korunur: yalnizca
  // cezali/sakat suzgeci, hicbir olcekleme yok, hicbir sayi oynamaz.
  if (!a.acik) {
    /* Ö-7m: kondisyon acikken harita suzgeci zaten kadro disini dusuruyordu; kapaliyken de kadroda olmayan 11de kalmaz (TEK DUNYA). */
    const kadroId = new Set(hamKadro.map(o => o && o.id));
    return { kadro: uygun, sabitOnbir: hamOnbir ? sahayaCikabilirler(lig, hamOnbir.filter(o => o && kadroId.has(o.id))) : null };
  }

  // 1-2) 11'i sec. Kullanici dizdiyse ONUN tercihi korunur; eksik kalan
  // yuvalar rotasyon esigine uyarak tamamlanir.
  let secilenler;
  if (hamOnbir && hamOnbir.length) {
    const kullanici = sahayaCikabilirler(lig, hamOnbir);
    const varOlan = new Set(kullanici.map(o => o && o.id));
    const eksik = n - kullanici.length;
    // Sahada zaten kaleci varsa tamamlama kaleci ISTEMEZ.
    const kaleciVar = kullanici.some(o => o && o.mevki === 'KL');
    const tamamlayici = eksik > 0
      ? rotasyonOnbiri(lig, uygun.filter(o => !varOlan.has(o.id)), kurallar,
          eksik, !kaleciVar)
      : [];
    secilenler = kullanici.concat(tamamlayici).slice(0, n);
  } else {
    secilenler = rotasyonOnbiri(lig, uygun, kurallar, n);
  }

  // 3-4) HEM kadro HEM 11 AYNI olcekli kopya kumesinden; 11 id ile eslenir.
  const olcekli = kondisyonluKadro(lig, uygun, kurallar);
  const harita = new Map(olcekli.map(o => [o.id, o]));
  // `_yuva` DAMGASI KORUNUR. Burada olcekli kopya id ile aliniyordu, yani
  // kullanicinin yuva damgasi (uyum.js/yuvayiIsaretle) DUSUYORDU: kondisyon
  // acikken kullanicinin yerlesimi yine motora ulasmazdi. Damgayi olcekli
  // kopyaya tasiyoruz — tek kopya kumesi korunur, damga da kaybolmaz.
  const sabitOnbir = secilenler.map(o => {
    const oo = harita.get(o && o.id);
    if (!oo) return null;
    /* A (24 Kas aksam denetimi): dizilis kodu damgasi da tasinir (_dizilisKod); yoksa motor yarim diziliste dizilisi tahmin ediyordu. */
    return (o && o._yuva) ? Object.assign({}, oo, { _yuva: o._yuva }, o._dizilisKod ? { _dizilisKod: o._dizilisKod } : {}) : oo;
  }).filter(Boolean);
  return { kadro: olcekli, sabitOnbir };
}

/**
 * Sahaya cikan 11'in ortalama kondisyonu ve GUC uzerindeki GERCEK etkisi.
 *
 * NE YANLISTI: eskiden `carpan`, oyuncu carpanlarinin DUZ ARITMETIK
 * ortalamasiydi. Motor ise hucum ve defansi ZIRVE AGIRLIKLI ortalamadan
 * hesapliyor (simulasyon.takimGucu, yildizAgirligi 0,62): en iyi oyuncu
 * payin ~%62'sini tasiyor. Yalniz en iyi forvet yorgunken (carpan 0,91,
 * diger onu 1,00) ekran "guc x0,992, neredeyse etkisiz" diyordu; gercek
 * hucum dususu bundan cok daha buyuktu. Ters yonde de patliyordu: en KOTU
 * oyuncu yorgunken ekran yine ayni 0,99'u gosteriyor, gercek etki ise
 * neredeyse sifirdi.
 * NEDEN BOYLE DUZELTILDI: gosterilen sayi, motorun gercekten kullandigi
 * sayinin ta kendisi olmali — takimGucu iki kere cagrilip alan alan ORAN
 * olculuyor. (Bugun forma.js'te tam bu ayrisma "24/24 gecti" yazdirip
 * gercekte 24/24 KALMASINA yol acti: olcum ile cizim ayni kaynaktan gelmeli.)
 *
 * `genelOran` BILEREK her zaman 1 cikar: takimGucu.genel reytingten
 * hesaplaniyor ve kondisyonluKadro reytinge DOKUNMUYOR. Yani mac
 * ekranindaki reyting tabanli "guc" sayisi kondisyonu HIC gostermez;
 * ekran bunu `genelEtkilenmez` alaniyla soylemek zorunda, yoksa kullanici
 * "gucum ayniydi ama kaybettim" der.
 *
 * EKRANDAKI TEK SAYI (`carpan`) = EN COK ETKILENEN alanin orani, dort
 * alanin ortalamasi DEGIL. Olcerek gordum (bu dosyadaki kondisyonSinamasi):
 * dort alanin ortalamasi, tek bir yildiz yorgunken 0,997 veriyordu — yani
 * eski duz ortalamadan (0,992) BILE daha kucuk bir etki gosteriyordu,
 * cunku kaleci/orta/defans hic etkilenmemisse ortalama zarari seyreltiyor.
 * Ortalama almak ayni kusurun baska kiligi olurdu. En cok etkilenen alan
 * zarari ASLA eksik gostermez; hangi alan oldugu `enCokEtkilenen` ile
 * bildirilir, dort oran da ayri ayri dondurulur.
 *
 * @param {object} lig @param {Array} onbir @param {object} kurallar
 * @returns {{ortalama:number, carpan:number, enCokEtkilenen:string,
 *            ortCarpan:number, duzCarpan:number,
 *            hucumOran:number, ortaOran:number, defansOran:number,
 *            kaleciOran:number, genelOran:number, genelEtkilenmez:boolean,
 *            enDusuk:object|null, sayi:number}}
 */
export function onbirKondisyonu(lig, onbir, kurallar) {
  const liste = (onbir || []).filter(Boolean);
  if (!liste.length) {
    return { ortalama: 0, carpan: 1, enCokEtkilenen: '', ortCarpan: 1,
      duzCarpan: 1, hucumOran: 1, ortaOran: 1, defansOran: 1, kaleciOran: 1,
      genelOran: 1, genelEtkilenmez: true, enDusuk: null, sayi: 0 };
  }
  let toplam = 0, duzToplam = 0, enDusuk = null;
  for (const o of liste) {
    const k = kondisyonAl(lig, o, kurallar);
    toplam += k;
    duzToplam += kondisyonCarpani(k, kurallar);
    if (!enDusuk || k < enDusuk.kondisyon) {
      enDusuk = { id: o.id, ad: o.ad, kondisyon: Math.round(k) };
    }
  }

  // MOTORUN KENDI HESABI: ayni 11, bir kere ham, bir kere kondisyonla kisik.
  const s = (kurallar || {}).simulasyon;
  const tam = takimGucu(liste, s);
  const kisik = takimGucu(kondisyonluKadro(lig, liste, kurallar), s);
  const oran = (x, y) => (Number(y) > 0
    ? Math.round((Number(x) / Number(y)) * 1000) / 1000 : 1);
  const hucumOran = oran(kisik.hucum, tam.hucum);
  const ortaOran = oran(kisik.orta, tam.orta);
  const defansOran = oran(kisik.defans, tam.defans);
  const kaleciOran = oran(kisik.kaleci, tam.kaleci);
  const genelOran = oran(kisik.genel, tam.genel);

  // Ekranda GOSTERILECEK tek sayi: EN COK ETKILENEN alan (bkz. ustteki not).
  const alanlar = [
    { ad: 'hücum', oran: hucumOran }, { ad: 'orta', oran: ortaOran },
    { ad: 'defans', oran: defansOran }, { ad: 'kaleci', oran: kaleciOran },
  ];
  let enKotu = alanlar[0];
  for (const x of alanlar) if (x.oran < enKotu.oran) enKotu = x;

  return {
    ortalama: Math.round((toplam / liste.length) * 10) / 10,
    carpan: enKotu.oran,
    enCokEtkilenen: enKotu.ad,
    // Dort alanin ortalamasi; BILGI icin, ekranda tek basina GOSTERILMEMELI.
    ortCarpan: Math.round(((hucumOran + ortaOran + defansOran + kaleciOran) / 4)
      * 1000) / 1000,
    // Eski duz oyuncu-carpani ortalamasi; artik yalnizca karsilastirma icin
    // duruyor, ekranda GOSTERILMEMELI.
    duzCarpan: Math.round((duzToplam / liste.length) * 1000) / 1000,
    hucumOran, ortaOran, defansOran, kaleciOran, genelOran,
    genelEtkilenmez: true,
    enDusuk, sayi: liste.length,
  };
}

/**
 * Takim kadrosunun kondisyon dokumu (ekran icin), kondisyonu dusukten baslayarak.
 * @param {object} lig @param {string} takimId @param {object} kurallar
 * @returns {Array<{id,ad,mevki,yas,kondisyon,carpan,sakat,kalanHafta,nuksKalan,yatkinlik}>}
 */
export function kondisyonDokumu(lig, takimId, kurallar) {
  const t = ((lig && lig.takimlar) || []).find(x => x.id === takimId);
  if (!t) return [];
  const d = ((lig.kondisyonDefteri || {}).oyuncu) || {};
  return (t.kadro || []).filter(Boolean).map(o => {
    const k = d[o.id] || {};
    const kon = kondisyonAl(lig, o, kurallar);
    return {
      id: o.id, ad: o.ad, mevki: o.mevki, yas: o.yas,
      kondisyon: Math.round(kon),
      carpan: kondisyonCarpani(kon, kurallar),
      sakat: (k.kalanHafta || 0) > 0,
      kalanHafta: k.kalanHafta || 0,
      bant: k.bant || '',
      nuksKalan: k.nuksKalan || 0,
      sakatlikSayisi: k.sakatlikSayisi || 0,
      yatkinlik: yatkinlik(o, kurallar),
    };
  }).sort((a, b) => (Number(b.sakat) - Number(a.sakat)) || (a.kondisyon - b.kondisyon));
}

/**
 * Takim sahaya 11 kisi cikarabiliyor mu? Cezali + sakat birlikte.
 * Kaleci yoksa takimGucu kaleciyi SESSIZCE 50 kabul ediyor — bu yuzden
 * ozellikle kaleci eksigini ayri uyari olarak dondurur.
 * @param {object} lig @param {object} takim @param {object} kurallar
 * @returns {Array<string>} uyarilar (bos dizi = sorun yok)
 */
export function eksikDenetle(lig, takim, kurallar) {
  const u = [];
  if (!takim) return u;
  const gerekli = onbirKurali(kurallar);
  const cikabilir = sahayaCikabilirler(lig, takim.kadro || []);
  if (cikabilir.length < gerekli) {
    u.push('sahaya çıkabilecek ' + gerekli + ' oyuncu yok (' + cikabilir.length + ').');
  }
  if (!cikabilir.some(o => o.mevki === 'KL')) {
    u.push('çıkabilecek kaleci yok — kalede güç varsayılan 50 sayılır.');
  }
  return u;
}

/**
 * BEKLENEN SAKATLIK SAYISI — ekranda gosterilen sayiyi elle dogrulamak icin.
 *
 * DORT KUSUR DUZELTILDI, hepsi "ekrandaki sayi motorun urettigi sayi degil"
 * sinifindan:
 *  1. ortKondisyon varsayilani 54,7 idi ve bu sayi ACIKCA "rotasyon YOKKEN"
 *     olculmustu — ama otomatikRotasyon varsayilani TRUE. Yani dogrulama
 *     islevi, modulun kendi varsayilan kural setiyle CELISIYORDU. Artik:
 *     lig verilirse DEFTERDEN olculur; verilmezse rotasyonun acik/kapali
 *     olmasina gore iki AYRI sabit kullanilir ve hangisinin kullanildigi
 *     `ortKondisyonKaynak` ile bildirilir.
 *  2. oyuncuTavani KELEPCESI hesaba girmiyordu. sakatlikOrani 1,12'nin
 *     ustune cikinca motor oyuncu basina olasiligi kesmeye basliyor; ekran
 *     kesilmemis sayiyi gosterdigi icin (ornek: 10 girilince ekran 14,5
 *     derken motor en cok 5,5 uretiyor) %164 sapma olusuyordu. Artik
 *     kelepce oyuncu basina, yatkinlik bandi uzerinden KAPALI FORMULLE
 *     uygulanir ve `kelepceIsledi` / `kelepcelenenOran` dondurulur.
 *  3. antrenmanOrani > 0 iken yedekler de sakatlaniyordu ama beklenti hic
 *     artmiyordu. Artik yedek katkisi AYRI terim olarak eklenir.
 *  4. takimMac = takimSayisi x haftaSayisi idi; fikstur TEK SAYIDA takimda
 *     BAY veriyor (fikstur.js), yani o hafta bir takim hic oynamiyor.
 *     9 takimli 16 haftalik ligde 144 yerine 128 takim-mac var: eski hesap
 *     toplami %12,5 FAZLA gosteriyordu. Artik lig verilirse FIKSTURDEN
 *     sayilir, verilmezse tek sayi duzeltmesi uygulanir ve `bayVar` bildirilir.
 *
 * ETIKET SAPMASI: kural ekraninda simulasyon.sakatlikOrani 0,18 yaziyor ama
 * carpanlar tabanin UZERINE bindigi icin gerceklesen daha yukari cikiyor.
 * Bu islev artik `etiketOran` (kullanicinin gordugu) ile `macBasina`
 * (oyunun teslim ettigi) sayisini AYRI AYRI ve `etiketSapmasi` oranini
 * birlikte dondurur; kural ekrani ikisini yan yana yazmak zorunda.
 *
 * @param {object} kurallar
 * @param {object} [varsayim] {lig, takimSayisi, haftaSayisi, ortKondisyon,
 *   ortYas, yaslar}. `lig` verilmesi TERCIH EDILEN YOL: takim-mac sayisi,
 *   ortalama kondisyon ve yas carpani olculur, varsayilmaz.
 * @returns {object} dokum; `notlar` dizisi ekranda aynen yazdirilabilir
 */
export function beklenenSakatlik(kurallar, varsayim) {
  const a = ayar(kurallar);
  const v = varsayim || {};
  const lig = v.lig || null;
  const tavan = sayi(a.tavan, 100);
  const taban = sakatlikTabani(kurallar);
  const onbir = onbirKurali(kurallar);
  const kadroToplam = Math.max(onbir,
    sayi(((kurallar || {}).kadro || {}).toplam, 15));
  const antrenman = Math.max(0, sayi(a.antrenmanOrani, 0));
  const notlar = [];

  // --- TAKIM-MAC SAYISI: varsayimdan degil, mumkunse FIKSTURDEN ---
  let takimSayisi, haftaSayisi, takimMac, bayVar = false, takimMacKaynak;
  if (lig && Array.isArray(lig.fikstur) && lig.fikstur.length) {
    takimSayisi = ((lig.takimlar) || []).length;
    haftaSayisi = lig.fikstur.length;
    takimMac = lig.fikstur.reduce(
      (t, h) => t + (((h || {}).maclar) || []).length * 2, 0);
    bayVar = takimMac < takimSayisi * haftaSayisi;
    takimMacKaynak = 'fikstür';
  } else {
    takimSayisi = Math.max(1, Math.round(sayi(v.takimSayisi, 8)));
    haftaSayisi = Math.max(0, Math.round(sayi(v.haftaSayisi, 14)));
    bayVar = takimSayisi % 2 === 1;
    takimMac = (bayVar ? takimSayisi - 1 : takimSayisi) * haftaSayisi;
    takimMacKaynak = 'varsayım';
  }
  if (bayVar) {
    notlar.push('Tek sayıda takım: her hafta bir takım BAY kalıyor, '
      + 'takım-maç sayısı buna göre düşürüldü.');
  }

  // --- SAHAYA CIKAN ve YEDEK KUMELERI ---
  // Oyuncu oyuncu hesap TERCIH EDILEN YOL. Yas carpani max(0, yas - esik)
  // ile BUKEY oldugu icin "ortalama yasin carpani" ile "carpanlarin
  // ortalamasi" ayni sey DEGIL: 18-32 arasi 15 kisilik kadroda ortalama
  // yas 25 -> 1,000, oyuncu oyuncu ortalama 1,024. Tek ortalama yasla
  // hesaplamak beklenen sakatligi SISTEMATIK OLARAK AZ gosterir.
  let sahadakiler = null, yedekler = null;
  const defterVar = !!(lig && lig.kondisyonDefteri
    && lig.kondisyonDefteri.oyuncu
    && Object.keys(lig.kondisyonDefteri.oyuncu).length);
  if (lig && Array.isArray(lig.takimlar) && lig.takimlar.length) {
    sahadakiler = []; yedekler = [];
    for (const t of lig.takimlar) {
      const uygun = sahayaCikabilirler(lig, t.kadro || []);
      const onbiri = rotasyonOnbiri(lig, uygun, kurallar, onbir);
      const secili = new Set(onbiri.map(o => o && o.id));
      for (const o of onbiri) if (o) sahadakiler.push(o);
      for (const o of uygun) if (o && !secili.has(o.id)) yedekler.push(o);
    }
  }

  // --- ORTALAMA KONDISYON: varsayimdan DEGIL defterden ---
  let ortKondisyon, ortKondisyonKaynak;
  if (Number.isFinite(Number(v.ortKondisyon))) {
    ortKondisyon = Number(v.ortKondisyon);
    ortKondisyonKaynak = 'verilen';
  } else if (defterVar && sahadakiler && sahadakiler.length) {
    let t = 0;
    for (const o of sahadakiler) t += kondisyonAl(lig, o, kurallar);
    ortKondisyon = t / sahadakiler.length;
    ortKondisyonKaynak = 'defter';
  } else if (a.otomatikRotasyon) {
    ortKondisyon = sayi(a.rotasyonAcikOrtKondisyon, 75);
    ortKondisyonKaynak = 'varsayım · rotasyon AÇIK · ÖLÇÜLMEDİ';
    notlar.push('Ortalama kondisyon ölçülmedi: rotasyon açıkken kullanılan '
      + ortKondisyon + ' değeri bir TAHMİN. Lig verilirse defterden ölçülür.');
  } else {
    ortKondisyon = sayi(a.rotasyonKapaliOrtKondisyon, 54.7);
    ortKondisyonKaynak = 'varsayım · rotasyon KAPALI · ÖLÇÜLDÜ';
  }

  const kondisyonKatHesap = kon => 1 + sayi(a.kondisyonRiskKat, 0)
    * Math.max(0, 1 - kon / tavan);
  const kondisyonKat = kondisyonKatHesap(ortKondisyon);

  // --- YAS CARPANI ---
  let yasKat, yasKatKaynak;
  if (sahadakiler && sahadakiler.length) {
    yasKat = sahadakiler.reduce((s, o) => s + yasCarpani(sayi(o.yas, 25), a), 0)
      / sahadakiler.length;
    yasKatKaynak = 'sahadaki kadro';
  } else if (Array.isArray(v.yaslar) && v.yaslar.length) {
    yasKat = v.yaslar.reduce((s, y) => s + yasCarpani(sayi(y, 0), a), 0)
      / v.yaslar.length;
    yasKatKaynak = 'verilen yaşlar';
  } else {
    yasKat = yasCarpani(Number.isFinite(Number(v.ortYas)) ? Number(v.ortYas) : 26, a);
    yasKatKaynak = 'tek ortalama yaş (az gösterir)';
  }

  // --- NORMALIZE CARPANI (motor ile ayni sayi) ---
  // sakatlikOlasiligi, tabanNormalize acikken kisi tabanini o haftanin
  // ortalama carpanina boluyor. Ekran ayni seyi yapmazsa iki sayi ayrisir.
  let ortKat;
  if (sahadakiler && sahadakiler.length) {
    let t = 0;
    for (const o of sahadakiler) {
      t += kondisyonKatHesap(kondisyonAl(lig, o, kurallar))
        * yasCarpani(sayi(o.yas, 25), a) * yatkinlik(o, kurallar);
    }
    ortKat = t / sahadakiler.length;
  } else {
    // yatkinligin ortalamasi 1 KABUL EDILIYOR (OLCULMEDI: yatkinlik()
    // mulberry32'nin FNV-1a tohumundan ILK ciktisini kullaniyor; o ilk
    // ciktinin 19.106 kimlik uzerinde 1,000 +- 0,01 ortalama verdigi
    // olculmedi).
    ortKat = kondisyonKat * yasKat;
  }
  const normalizeKat = (a.tabanNormalize && ortKat > 0) ? ortKat : 1;
  const kisiTaban = taban / onbir / normalizeKat;

  // --- KELEPCE: E[min(tavan, A x yatkinlik)], yatkinlik ~ U[1-band, 1+band] ---
  // Kapali formul; yaklasiklik YOK. Tek varsayim yatkinligin bant icinde
  // DUZGUN dagilmis olmasi (yukaridaki nota bak, OLCULMEDI).
  const band = Math.max(0, Math.min(0.95, sayi(a.yatkinlikBandi, 0)));
  const kelepce = Math.max(0, Math.min(1, sayi(a.oyuncuTavani, 1)));
  const kelepceliBeklenti = (A) => {
    if (!(A > 0)) return { p: 0, kesilen: 0 };
    const lo = 1 - band, hi = 1 + band;
    if (!(hi > lo)) return { p: Math.min(kelepce, A), kesilen: A > kelepce ? 1 : 0 };
    if (A * hi <= kelepce) return { p: A, kesilen: 0 };
    if (A * lo >= kelepce) return { p: kelepce, kesilen: 1 };
    const ys = kelepce / A;                       // kesilmenin basladigi yatkinlik
    const p = (A * (ys * ys - lo * lo) / 2 + kelepce * (hi - ys)) / (hi - lo);
    return { p, kesilen: (hi - ys) / (hi - lo) };
  };

  // --- SAHADAKI 11'IN KATKISI ---
  let kisiBeklenti, kesilenOran;
  if (sahadakiler && sahadakiler.length) {
    let tp = 0, tk = 0;
    for (const o of sahadakiler) {
      const A = kisiTaban * kondisyonKatHesap(kondisyonAl(lig, o, kurallar))
        * yasCarpani(sayi(o.yas, 25), a);
      const r = kelepceliBeklenti(A);
      tp += r.p; tk += r.kesilen;
    }
    kisiBeklenti = tp / sahadakiler.length;
    kesilenOran = tk / sahadakiler.length;
  } else {
    const r = kelepceliBeklenti(kisiTaban * kondisyonKat * yasKat);
    kisiBeklenti = r.p;
    kesilenOran = r.kesilen;
  }
  const onbirKatkisi = kisiBeklenti * onbir;

  // --- YEDEKLERIN ANTRENMAN KATKISI ---
  // Motorda yedegin olasiligi: KELEPCELENMIS p x antrenmanOrani
  // (kondisyonHaftasiniIsle: `p = macOynadi ? dokum.p : dokum.p * antrenman`).
  let yedekSayisi, yedekKisiBeklenti;
  if (yedekler && takimSayisi > 0 && yedekler.length) {
    yedekSayisi = yedekler.length / takimSayisi;
    let tp = 0;
    for (const o of yedekler) {
      const A = kisiTaban * kondisyonKatHesap(kondisyonAl(lig, o, kurallar))
        * yasCarpani(sayi(o.yas, 25), a);
      tp += kelepceliBeklenti(A).p;
    }
    yedekKisiBeklenti = tp / yedekler.length;
  } else {
    yedekSayisi = Math.max(0, kadroToplam - onbir);
    // YAKLASIK (OLCULMEDI): yedekler dinlendigi icin kondisyonu YUKSEK,
    // yani gercek riski buradan DUSUK olmali. Sahadakinin carpani
    // kullanilarak YUKARI yonlu tahmin yapiliyor.
    yedekKisiBeklenti = kisiBeklenti;
    if (antrenman > 0) {
      notlar.push('Yedek katkısı YAKLAŞIK: yedeklerin kondisyonu sahadakinden '
        + 'yüksek olduğu için gerçek sayı bundan biraz DÜŞÜK olur (ÖLÇÜLMEDİ).');
    }
  }
  const yedekKatkisi = yedekSayisi * yedekKisiBeklenti * antrenman;

  const macBasina = onbirKatkisi + yedekKatkisi;

  // Ortalama sure: bantlarin pay-agirlikli ortalamasi
  const bantlar = (Array.isArray(a.sureDagilimi) && a.sureDagilimi.length)
    ? a.sureDagilimi : VARSAYILAN_KONDISYON.sureDagilimi;
  let payT = 0, sureT = 0;
  for (const b of bantlar) {
    const pay = Math.max(0, sayi(b.pay, 0));
    const en = Math.max(1, sayi(b.enAz, 1));
    const ec = Math.max(en, sayi(b.enCok, en));
    payT += pay; sureT += pay * (en + ec) / 2;
  }
  const ortalamaSure = payT > 0 ? sureT / payT : 1;
  const toplam = macBasina * takimMac;

  const kelepceIsledi = kesilenOran > 0;
  if (kelepceIsledi) {
    notlar.push('Güvenlik kelepçesi (oyuncuTavani = ' + kelepce + ') işliyor: '
      + 'oyuncuların yaklaşık %' + Math.round(kesilenOran * 100)
      + "'inde olasılık üst sınıra takılıyor, beklenen sayı bu yüzden "
      + 'kelepçesiz hesaptan DÜŞÜK.');
  }
  const etiketSapmasi = taban > 0 ? macBasina / taban : 0;
  if (taban > 0 && Math.abs(etiketSapmasi - 1) > 0.02) {
    notlar.push('Kural ekranında "Sakatlık oranı" ' + taban + ' yazıyor, oyun '
      + (Math.round(macBasina * 1000) / 1000) + ' teslim ediyor (x'
      + (Math.round(etiketSapmasi * 100) / 100) + '). Etiketi eşitlemek için '
      + 'kondisyon.tabanNormalize açılabilir.');
  }
  notlar.push('Nüks çarpanı (nuksKat) bu hesaba GİRMİYOR: kaç oyuncunun o an '
    + 'nüks penceresinde olduğu lige bağlı. Gerçekleşen sayı bu yüzden '
    + 'beklenenin biraz ÜSTÜNDE çıkar (ÖLÇÜLMEDİ).');

  return {
    takimMac, takimMacKaynak, bayVar, takimSayisi, haftaSayisi,
    taban,
    etiketOran: taban,
    etiketSapmasi: Math.round(etiketSapmasi * 1000) / 1000,
    ortKondisyon: Math.round(ortKondisyon * 10) / 10,
    ortKondisyonKaynak,
    kondisyonKat: yuvarla(kondisyonKat),
    yasKat: yuvarla(yasKat),
    yasKatKaynak,
    normalizeKat: yuvarla(normalizeKat),
    kisiTaban: Math.round(kisiTaban * 1000000) / 1000000,
    kelepceIsledi,
    kelepcelenenOran: Math.round(kesilenOran * 1000) / 1000,
    onbirKatkisi: Math.round(onbirKatkisi * 1000) / 1000,
    yedekKatkisi: Math.round(yedekKatkisi * 1000) / 1000,
    yedekSayisi: Math.round(yedekSayisi * 100) / 100,
    macBasina: Math.round(macBasina * 1000) / 1000,
    toplam: Math.round(toplam * 10) / 10,
    ortalamaSure: Math.round(ortalamaSure * 100) / 100,
    kacirilanHafta: Math.round(toplam * ortalamaSure * 10) / 10,
    // Her takim her hafta ortalama kac oyuncusu sakat olacak
    haftaBasinaSakat: takimMac > 0
      ? Math.round((toplam * ortalamaSure / takimMac) * 100) / 100 : 0,
    notlar,
  };
}

/**
 * GERCEKLESEN sakatlik sayaci — beklenenle karsilastirmak icin.
 * Sessiz yanlis sayiya karsi tek savunma: ekrandaki sayinin yanina
 * gerceklesen sayiyi koymak.
 *
 * SEZON AYRIMI: sayaclar artik YALNIZCA icinde bulunulan sezonu sayar.
 * Onceki sezonlarin toplami sezonuSifirla() tarafindan d.gecmis'e tasinir
 * ve burada `gecmisSakatlik` / `gecmisKacirilanHafta` olarak AYRI
 * dondurulur. NE YANLISTI: sezonuSifirla kondisyon/kalanHafta/nuksKalan ve
 * islenenHaftalar'i sifirlarken sakatlikSayisi ve kacirilanHafta
 * sayaclarini BIRAKIYORDU; 2. sezonun 3. haftasinda ekran "3 haftada 35
 * sakatlik" diyor, beklenen ise ~6 oluyordu. Kullanici orani 6 kat yuksek
 * gorup tabani asagi ceker ve oyunu yanlis yone kalibre ederdi.
 * @param {object} lig
 * @returns {{sakatlikSayisi:number, kacirilanHafta:number, suAnSakat:number,
 *            islenenHafta:number, gecmisSakatlik:number,
 *            gecmisKacirilanHafta:number}}
 */
export function sakatlikSayaci(lig) {
  const d = ((lig && lig.kondisyonDefteri) || {});
  const o = d.oyuncu || {};
  let sakatlikSayisi = 0, kacirilanHafta = 0, suAnSakat = 0;
  for (const id of Object.keys(o)) {
    sakatlikSayisi += sayi(o[id].sakatlikSayisi, 0);
    kacirilanHafta += sayi(o[id].kacirilanHafta, 0);
    if ((o[id].kalanHafta || 0) > 0) suAnSakat++;
  }
  const g = d.gecmis || {};
  return {
    sakatlikSayisi, kacirilanHafta, suAnSakat,
    islenenHafta: Object.keys(d.islenenHaftalar || {}).length,
    gecmisSakatlik: sayi(g.sakatlikSayisi, 0),
    gecmisKacirilanHafta: sayi(g.kacirilanHafta, 0),
  };
}

/**
 * Yeni sezona gecis: kondisyon baslangica doner, sakatliklar silinir,
 * SEZON SAYACLARI da sifirlanir.
 *
 * NE YANLISTI: eskiden yalnizca kondisyon/kalanHafta/nuksKalan ve
 * islenenHaftalar sifirlaniyordu; sakatlikSayisi, kacirilanHafta,
 * toplamHafta ve bant OLDUGU GIBI kaliyordu. Boylece beklenen-gerceklesen
 * karsilastirmasi sezon degisince KALICI olarak bozuluyordu. Simdi bu dort
 * alan sifirlanir, sezon toplami kaybolmasin diye d.gecmis'e TASINIR.
 * Tohum (d.tohum) BILEREK korunur: ayni lig ayni tohumla devam etmeli.
 * @param {object} lig @param {object} kurallar
 */
export function sezonuSifirla(lig, kurallar) {
  const d = kondisyonDefteriHazirla(lig);
  const bas = baslangicKondisyonu(kurallar);
  d.gecmis = d.gecmis || { sakatlikSayisi: 0, kacirilanHafta: 0, sezon: 0 };
  for (const id of Object.keys(d.oyuncu)) {
    const k = d.oyuncu[id];
    d.gecmis.sakatlikSayisi += sayi(k.sakatlikSayisi, 0);
    d.gecmis.kacirilanHafta += sayi(k.kacirilanHafta, 0);
    k.kondisyon = bas;
    k.kalanHafta = 0;
    k.nuksKalan = 0;
    k.sakatlikSayisi = 0;
    k.kacirilanHafta = 0;
    k.toplamHafta = 0;
    k.bant = '';
    delete k.hasta;   /* 22 Ara (denetim H1): hastalık kaydı sezona aittir; kalırsa sonraki sezon aynı haftada hayalet 'Hasta' çıkıyordu */
  }
  d.gecmis.sezon = sayi(d.gecmis.sezon, 0) + 1;
  d.islenenHaftalar = {};
}

/**
 * BAGIMSIZ SINAMA (K-22). Tarayici konsolunda kosturulur:
 *   import('./js/kondisyon.js?v=1797966499').then(m => console.table(m.kondisyonSinamasi().satirlar))
 *
 * DONUS: { tumu, gecti, basarisiz, satirlar } — js/gelisim.js gelisimiSina
 * ile AYNI bicim. Her satir { ad, beklenen, gercek, gecti, not }.
 *
 * KURAL: beklenen degerler KODDAN TURETILMEZ. Her satirin `not` alani
 * beklentinin nereden geldigini soyler (modul yorumu, VARSAYILAN_KONDISYON
 * sabiti ya da elle hesap). Bir islev yanlis davraniyorsa sinama DOGRU
 * beklentiyle yazilmis ve `gecti:false` donmustur; ne yanlis oldugu `not`ta.
 * "Ne donuyorsa o dogrudur" diye yazilan sinama hatayi KORUR.
 * Math.random ve Date.now YOK; modul tohumlu, sonuc her kosuda ayni.
 *
 * @returns {{tumu:boolean, gecti:number, basarisiz:number,
 *            satirlar:Array<{ad:string, beklenen:*, gercek:*, gecti:boolean, not:string}>}}
 */
export function kondisyonSinamasi() {
  const satirlar = [];
  let gecti = 0, basarisiz = 0;

  // Eslestirme: iki sayi 1e-4 icinde ayni sayilir (modul 4 haneye yuvarliyor);
  // geri kalan her sey (dizi, nesne, bool, metin) JSON olarak birebir.
  function esit(b, g) {
    if (typeof b === 'number' && typeof g === 'number') {
      return Number.isFinite(b) && Number.isFinite(g) && Math.abs(b - g) < 1e-4;
    }
    return JSON.stringify(b) === JSON.stringify(g);
  }
  function bak(ad, beklenen, gercek, not) {
    const olur = esit(beklenen, gercek);
    if (olur) gecti++; else basarisiz++;
    satirlar.push({ ad, beklenen, gercek, gecti: olur, not: not || '' });
  }
  // Eski sinamalarin kisa yolu (belge/DUZELTME-SONUCU.md olumcul maddeleri).
  const ekle = (ad, beklenen, gercek, not) => bak(ad, beklenen, gercek,
    not || 'Düzeltilmiş kusurun koruması; beklenti modül yorumundaki elle hesaptan (DUZELTME-SONUCU.md).');
  // Patlayan islev SINAMAYI durdurmasin: patlama kendisi bir bulgudur.
  const dene = (f) => { try { return f(); } catch (e) { return 'PATLADI: ' + (e && e.message); } };

  const kural = (ek, sakatlikOrani) => ({
    kadro: { toplam: 15, ilkOnbir: 11 },
    simulasyon: { sakatlikOrani: sakatlikOrani === undefined ? 0.18 : sakatlikOrani,
      yildizAgirligi: 0.62 },
    kondisyon: Object.assign({}, VARSAYILAN_KONDISYON, ek || {}),
  });
  // Tek oyuncu uretir (ornekLig'in disinda, tam kontrollu).
  const oyn = (id, ek) => Object.assign({ id, ad: id, mevki: 'OS', yas: 25,
    reyting: 70, hucum: 70, orta: 70, defans: 70, hiz: 70, kaleci: 20, deger: 5 }, ek || {});
  // Defteri elle kurulmus lig: harita id -> kondisyon | {kondisyon,kalanHafta,nuksKalan,...}
  const ligKur = (harita) => {
    const oyuncu = {};
    for (const id of Object.keys(harita || {})) {
      const v = harita[id];
      oyuncu[id] = Object.assign({ kondisyon: 100, kalanHafta: 0, nuksKalan: 0,
        sakatlikSayisi: 0, kacirilanHafta: 0, bant: '', ad: id },
      typeof v === 'object' ? v : { kondisyon: v });
    }
    return { sezon: 1, takimlar: [], kondisyonDefteri: { oyuncu, islenenHaftalar: {}, tohum: 1 } };
  };
  const K = kural({});
  const idler = (l) => (Array.isArray(l) ? l.map(o => o && o.id) : l);   // patlama metni aynen gecer

  // --- 1) Kullanicinin yazdigi 0 KORUNUYOR mu? (olumcul 9) ---
  // yasRiskEsik = 0 -> 25 yasinda yasKat = 1 + 0,06 x 25 = 2,5
  const k0 = kural({ yasRiskEsik: 0 });
  ekle('yasRiskEsik=0 işliyor (0 || 99 tuzağı)', 2.5,
    sakatlikOlasiligi(null, { id: 'a1', yas: 25 }, k0, 11).yasKat);

  // --- 2) kayit() ile kondisyonAl() ayni baslangici veriyor mu? (olumcul 10) ---
  const kBas = kural({ baslangic: 0 });
  const ligBas = ornekLig(1, 15);
  const once = kondisyonAl(ligBas, ligBas.takimlar[0].kadro[0], kBas);
  kondisyonDefteriHazirla(ligBas);
  haftaIsleYardimci(ligBas, kBas, 1);   // defteri yazar
  const sonra = kondisyonAl(ligBas, ligBas.takimlar[0].kadro[0], kBas);
  ekle('baslangic=0: defter öncesi = taban', 40, once);
  ekle('baslangic=0: defter sonrası aynı kapıdan', true, sonra >= 40);
  const kTavan = kural({ baslangic: 120 });
  ekle('baslangic=120 tavana kırpılır', 100,
    kondisyonAl(ornekLig(1, 15), { id: 'yok' }, kTavan));

  // --- 3) Bolen oyuncunun KENDI macindan mi? (olumcul 1) ---
  const k1 = kural({});
  ekle('bölen 11 verilince kisiTaban', Math.round((0.18 / 11) * 1e6) / 1e6,
    Math.round(sakatlikOlasiligi(null, { id: 'b1', yas: 25 }, k1, 11).kisiTaban * 1e6) / 1e6);
  ekle('bölen 8 verilince kisiTaban', Math.round((0.18 / 8) * 1e6) / 1e6,
    Math.round(sakatlikOlasiligi(null, { id: 'b1', yas: 25 }, k1, 8).kisiTaban * 1e6) / 1e6);
  // DAVRANIS SINAMASI: haftanin maclarinin SIRASI sonucu degistirmemeli.
  // Eski kodda hem tek global bolen hem paylasilan cekilis akisi vardi;
  // mac sirasi degisince butun ligde sakatlananlar degisiyordu.
  const duzSira = sakatIdleri(1, false);
  const tersSira = sakatIdleri(1, true);
  // Once sinamanin BOS OLMADIGINI dogrula: karsilastirilan iki metin bos
  // olsaydi "gecti" der ama hicbir sey olcmezdi.
  ekle('sıra sınaması boş değil (sakatlanan var)', true, duzSira.length > 0);
  ekle('maç sırası sonucu değiştirmiyor', duzSira, tersSira);
  // Kadro dizisinin sirasi da degistirmemeli (localeCompare yerine
  // oyuncu basina tohum).
  ekle('kadro sırası sonucu değiştirmiyor', duzSira, sakatIdleri(1, false, true));
  // AKIS BAGIMSIZLIGI: kullanici KENDI 11'ini degistirdiginde BASKA
  // takimlarin sakatlari degismemeli. Eskiden haftanin tek paylasilan
  // cekilis akisi vardi; bir oyuncunun kacinci cekilisi aldigi kendisinden
  // once kac oyuncunun uygun oldugua ve kacinin sakatlandigina bagliydi,
  // yani kullanici dizilisini degistirince butun ligin sakatlari degisiyordu.
  const digerleri = s => s.split(',').filter(x => x && x.indexOf('T0-') !== 0).join(',');
  ekle('kendi 11ini değiştirmek diğer takımları etkilemiyor',
    digerleri(duzSira), digerleri(sakatIdleri(1, false, false, true)));

  // --- 4) Hafta damgasi IS BITMEDEN basiliyor mu? (olumcul 11) ---
  const kDamga = kural({});
  const ligD = ornekLig(2, 15);
  const yamasiz = kondisyonHaftasiniIsle(ligD, kDamga,
    [{ hafta: 1, ev: 'T0', dep: 'T1' }]);              // evOnbirId YOK
  ekle('yama yoksa uyarı döner', true, yamasiz.uyarilar.length > 0);
  ekle('yama yoksa hafta damgalanmaz', 0, sakatlikSayaci(ligD).islenenHafta);
  const yamali = haftaIsleYardimci(ligD, kDamga, 1);   // simdi yama var
  ekle('sonradan uygulanan yama işliyor', false, yamali.tekrar);
  ekle('işlenen hafta artık damgalı', 1, sakatlikSayaci(ligD).islenenHafta);
  ekle('aynı hafta ikinci kez işlenmiyor', true,
    haftaIsleYardimci(ligD, kDamga, 1).tekrar);

  // --- 5) Nuks sayaci cekilisten SONRA mi azaliyor? (olumcul 6) ---
  const kN = kural({ nuksHaftasi: 3 });
  const ligN = ornekLig(2, 15);
  kondisyonDefteriHazirla(ligN);
  const hedef = ligN.takimlar[0].kadro[12];            // sahaya cikmayan yedek
  ligN.kondisyonDefteri.oyuncu[hedef.id] = { kondisyon: 100, kalanHafta: 0,
    nuksKalan: 1, sakatlikSayisi: 0, kacirilanHafta: 0, bant: '', ad: hedef.ad };
  ekle('nuksKalan=1 iken motor riski 1,5 sayıyor', 1.5,
    sakatlikOlasiligi(ligN, hedef, kN, 11).nuksKat);
  haftaIsleYardimci(ligN, kN, 1);
  ekle('nuksKalan hafta sonunda 1 azalır', 0,
    ligN.kondisyonDefteri.oyuncu[hedef.id].nuksKalan);

  // --- 6) onbirKondisyonu motorun sayisini mi gosteriyor? (olumcul 13) ---
  const kO = kural({});
  const ligO = ornekLig(1, 15);
  kondisyonDefteriHazirla(ligO);
  const onbir = ilkOnbir(ligO.takimlar[0].kadro, 11);
  const enIyi = onbir.slice().sort((x, y) => y.reyting - x.reyting)[0];
  for (const o of onbir) {
    ligO.kondisyonDefteri.oyuncu[o.id] = { kondisyon: o.id === enIyi.id ? 40 : 100,
      kalanHafta: 0, nuksKalan: 0, sakatlikSayisi: 0, kacirilanHafta: 0, ad: o.ad };
  }
  const ok = onbirKondisyonu(ligO, onbir, kO);
  ekle('alan alan çözünürlük: hücum etkilendi', true, ok.hucumOran < 1);
  // Orta da bir parca etkilenir ama DAHA AZ: etkilenenOzellikler listesi
  // oyuncunun `orta` degerini de olcekliyor, forvetin orta degeri de
  // takimGucu.orta teriminde (0,15 agirlikla) sayiliyor. Yorgun oyuncu
  // forvet oldugu icin asil dusus hucumda olmali.
  ekle('alan alan çözünürlük: orta hücumdan AZ etkilendi', true,
    ok.ortaOran > ok.hucumOran && ok.ortaOran < 1);
  ekle('ekrandaki sayı EN COK etkilenen alan', ok.hucumOran, ok.carpan);
  ekle('reyting tabanlı genel güç kondisyonu göstermez', 1, ok.genelOran);

  // YILDIZ TESTI: 93'luk forvet yorgun, diger onu 60 ve taze.
  // Duz ortalama 0,992 ("neredeyse etkisiz") der; motorun zirve agirlikli
  // hucum terimi bundan belirgin daha fazla duser. Eski kodun yanlis
  // gosterdigi tam bu durum.
  const ligY = ornekLig(1, 15);
  kondisyonDefteriHazirla(ligY);
  const yildizOnbir = [];
  for (let i = 0; i < 11; i++) {
    const mevki = i === 0 ? 'KL' : (i < 4 ? 'STP' : (i < 9 ? 'OS' : 'SNT'));
    const yildiz = i === 9;
    yildizOnbir.push({ id: 'Y-' + i, ad: 'Y' + i, mevki, yas: 25,
      reyting: yildiz ? 93 : 60, hucum: yildiz ? 93 : 60, orta: 60,
      defans: 60, hiz: yildiz ? 93 : 60, kaleci: i === 0 ? 60 : 20, deger: 5 });
    ligY.kondisyonDefteri.oyuncu['Y-' + i] = { kondisyon: yildiz ? 40 : 100,
      kalanHafta: 0, nuksKalan: 0, sakatlikSayisi: 0, kacirilanHafta: 0,
      ad: 'Y' + i };
  }
  const oy = onbirKondisyonu(ligY, yildizOnbir, kO);
  ekle('yıldız yorgun: düz ortalama etkiyi gizliyor', true, oy.duzCarpan > 0.99);
  ekle('yıldız yorgun: gerçek hücum düşüşü daha büyük', true,
    oy.hucumOran < oy.duzCarpan);
  ekle('yıldız yorgun: dört alan ortalaması da gizliyor', true,
    oy.ortCarpan > oy.hucumOran);

  // UYUMLULUK: butun 11 ayni kondisyondaysa her alan ayni orani verir.
  const ligU = ornekLig(1, 15);
  kondisyonDefteriHazirla(ligU);
  const onbirU = ilkOnbir(ligU.takimlar[0].kadro, 11);
  for (const o of onbirU) {
    ligU.kondisyonDefteri.oyuncu[o.id] = { kondisyon: 40, kalanHafta: 0,
      nuksKalan: 0, sakatlikSayisi: 0, kacirilanHafta: 0, ad: o.ad };
  }
  const ou = onbirKondisyonu(ligU, onbirU, kO);
  ekle('hepsi yorgun: carpan taban carpanına eşit', 0.91, ou.carpan);
  ekle('hepsi yorgun: düz ortalama da aynı', 0.91, ou.duzCarpan);

  // --- 7) macKadrosu: kullanicinin 11'i de olcekleniyor mu? (olumcul 7) ---
  const ligM = ornekLig(1, 15);
  kondisyonDefteriHazirla(ligM);
  for (const o of ligM.takimlar[0].kadro) {
    ligM.kondisyonDefteri.oyuncu[o.id] = { kondisyon: 40, kalanHafta: 0,
      nuksKalan: 0, sakatlikSayisi: 0, kacirilanHafta: 0, ad: o.ad };
  }
  ligM.takimlar[0].sabitOnbir = ilkOnbir(ligM.takimlar[0].kadro, 11);
  const mk = macKadrosu(ligM, ligM.takimlar[0], kural({}));
  ekle('macKadrosu 11 döndürür', 11, mk.sabitOnbir.length);
  /* Ö-7m (gece denetimi): kondisyon KAPALIYKEN sabitOnbir yalniz ceza/sakatlikla suzuluyordu; kadrodan cikmis oyuncu oynuyordu. */
  { const tk = ligM.takimlar[0], giden = tk.kadro[3];
    const mkK = macKadrosu(ligM, Object.assign({}, tk, { kadro: tk.kadro.filter(o => o.id !== giden.id), sabitOnbir: tk.kadro.slice(0, 11) }), kural({ acik: false }));
    ekle('macKadrosu kondisyon KAPALI: kadroda olmayan oyuncu 11de kalmaz', 'yok/10', (mkK.sabitOnbir.some(o => o.id === giden.id) ? 'var' : 'yok') + '/' + mkK.sabitOnbir.length); }
  ekle('kullanıcının 11i de ölçekli', true,
    mk.sabitOnbir.every(o => o.kondisyonCarpani === 0.91));
  ekle('kadro ile 11 aynı kopyalardan', true,
    mk.sabitOnbir.every(o => mk.kadro.indexOf(o) >= 0));

  // --- 8) BAY: tek sayida takimda takim-mac sayisi (olumcul 8) ---
  const bs9 = beklenenSakatlik(kural({}), { takimSayisi: 9, haftaSayisi: 16 });
  ekle('9 takım x 16 hafta takım-maç', 128, bs9.takimMac);
  ekle('BAY bildiriliyor', true, bs9.bayVar);
  ekle('8 takım x 14 hafta takım-maç', 112,
    beklenenSakatlik(kural({}), { takimSayisi: 8, haftaSayisi: 14 }).takimMac);

  // --- 9) Kelepce hesaba giriyor mu? (olumcul 4) ---
  const kK = { kadro: { toplam: 15, ilkOnbir: 11 },
    simulasyon: { sakatlikOrani: 10 },
    kondisyon: Object.assign({}, VARSAYILAN_KONDISYON) };
  const bsK = beklenenSakatlik(kK, { takimSayisi: 8, haftaSayisi: 14 });
  ekle('kelepçe işlediği bildiriliyor', true, bsK.kelepceIsledi);
  ekle('maç başına kelepçe üstüne çıkmıyor', true, bsK.macBasina <= 11 * 0.5);

  // --- 10) ortKondisyon kaynagi bildiriliyor mu? (olumcul 3) ---
  const acik = beklenenSakatlik(kural({ otomatikRotasyon: true }),
    { takimSayisi: 8, haftaSayisi: 14 });
  const kapali = beklenenSakatlik(kural({ otomatikRotasyon: false }),
    { takimSayisi: 8, haftaSayisi: 14 });
  ekle('rotasyon açıkken ayrı varsayım', true,
    acik.ortKondisyon !== kapali.ortKondisyon);
  ekle('kaynak bildiriliyor', true, /rotasyon/.test(acik.ortKondisyonKaynak));
  // tabanNormalize ACIK (varsayilan): etiket ile gerceklesen ESIT olmali.
  // KAPALI: sapma bildirilmeli. Iki dal da sinanir — tek dal sinansaydi
  // bayragin calistigini degil o dalin calistigini bilirdik (madde 5).
  const kapaliNorm = beklenenSakatlik(
    kural({ otomatikRotasyon: false, tabanNormalize: false }),
    { takimSayisi: 8, haftaSayisi: 14 });
  ekle('normalize KAPALI: etiket sapması bildiriliyor', true,
    kapaliNorm.etiketSapmasi > 1);
  ekle('normalize AÇIK: etiket ile gerçekleşen eşit', true,
    Math.abs(kapali.etiketOran - kapali.macBasina) < 0.005);

  // --- 11) sezonuSifirla sayaclari da sifirliyor mu? (olumcul 12) ---
  const ligS = ornekLig(2, 15);
  kondisyonDefteriHazirla(ligS);
  const biri = ligS.takimlar[0].kadro[1];
  ligS.kondisyonDefteri.oyuncu[biri.id] = { kondisyon: 50, kalanHafta: 2,
    nuksKalan: 0, sakatlikSayisi: 4, kacirilanHafta: 7, bant: 'büyük', ad: biri.ad };
  sezonuSifirla(ligS, kural({}));
  const say = sakatlikSayaci(ligS);
  ekle('sezon sayacı sıfırlandı', 0, say.sakatlikSayisi);
  ekle('kaçırılan hafta sıfırlandı', 0, say.kacirilanHafta);
  ekle('geçmiş ayrı tutuluyor', 4, say.gecmisSakatlik);
  ekle('işlenen hafta sıfırlandı', 0, say.islenenHafta);

  // --- 12) Belirlenimcilik: ayni lig iki kere ayni sonuc ---
  const bir = sakatIdleri(3, false);
  ekle('belirlenimcilik sınaması boş değil', true, bir.length > 0);
  ekle('aynı tohum aynı sonuç', bir, sakatIdleri(3, false));

  // ================================================================
  // YENI SINAMALAR — her biri ayri bir islevi GERCEKTEN kosturur.
  // ================================================================

  // --- A) kondisyonCarpani ---
  // Kaynak: dosya basi "Guc carpani = etkiTaban + (1-etkiTaban)*(kondisyon/tavan)",
  // VARSAYILAN etkiTaban 0,85, tavan 100. Elle: 0,85 + 0,15 x oran.
  bak('carpan · kondisyon 100 (tavan) -> 1', 1, kondisyonCarpani(100, K),
    'Formül: 0,85 + 0,15 x 1 = 1,00. VARSAYILAN_KONDISYON.etkiTaban yorumu "kondisyon 100 -> x1,00".');
  bak('carpan · kondisyon 40 (taban) -> 0,91', 0.91, kondisyonCarpani(40, K),
    'Yorum: "kondisyon 40 (taban) -> x0,91". Elle: 0,85 + 0,15 x 0,4.');
  bak('carpan · ortadaki deger 70 -> 0,955', 0.955, kondisyonCarpani(70, K),
    'Elle: 0,85 + 0,15 x 0,7 = 0,955.');
  bak('carpan · kondisyon 0 bile oyuncuyu sifirlamaz -> 0,85', 0.85, kondisyonCarpani(0, K),
    'Dosya basi: "tukenmis oyuncu kotulesir ama ISE YARAMAZ OLMAZ". oran 0 -> etkiTaban.');
  bak('carpan · tavanin ustu (250) 1i gecmez', 1, kondisyonCarpani(250, K),
    'Oran [0,1] araligina kirpilir; carpan 1den buyuk olursa tazelik bedava guc verir.');
  bak('carpan · negatif kondisyon 0,85in altina inmez', 0.85, kondisyonCarpani(-30, K),
    'Oyuncu asla sifirlanmaz (ESMS mantigi, dosya basi).');
  bak('carpan · undefined kondisyon makul aralikta', true,
    (() => { const c = dene(() => kondisyonCarpani(undefined, K)); return typeof c === 'number' && c >= 0.85 && c <= 1; })(),
    'Girdi bozuksa bile carpan [etkiTaban,1] icinde kalmali; NaN ekrana sizarsa sessiz yanlis sayi olur.');
  bak('carpan · kondisyon kapaliyken her sey 1', 1, kondisyonCarpani(10, kural({ acik: false })),
    'Dosya basi: "Kapaliyken bu modulun hicbir sayisi oyuna girmez".');
  bak('carpan · kurallar null -> varsayilanla 0,91', 0.91, dene(() => kondisyonCarpani(40, null)),
    'ayar() dokumani: "hicbir zaman undefined donmez"; kural yoksa varsayilan kural gecerli.');

  // --- B) kondisyonAl ---
  bak('kondisyonAl · lig null -> baslangic 100', 100, dene(() => kondisyonAl(null, oyn('a'), K)),
    'Defter yok -> baslangicKondisyonu = VARSAYILAN baslangic 100.');
  bak('kondisyonAl · defteri olmayan lig -> 100', 100, dene(() => kondisyonAl({ takimlar: [] }, oyn('a'), K)),
    'kondisyonDefteri hic olusmamis lig de baslangic degerini vermeli.');
  bak('kondisyonAl · defterde bilinmeyen oyuncu -> 100', 100,
    dene(() => kondisyonAl(ligKur({ x: 70 }), oyn('bilinmeyen'), K)),
    'Kaydi olmayan oyuncu ilk haftaya baslangic degeriyle girer (kayit() ile ayni kapi).');
  bak('kondisyonAl · normal durum, defterdeki 63', 63, kondisyonAl(ligKur({ x: 63 }), oyn('x'), K),
    'Defterde 63 yaziyor, [40,100] icinde -> aynen 63.');
  bak('kondisyonAl · id metni de calisir', 63, kondisyonAl(ligKur({ x: 63 }), 'x', K),
    'Imza: oyuncu nesnesi YA DA id (JSDoc).');
  bak('kondisyonAl · defterdeki 5 tabana (40) kirpilir', 40, kondisyonAl(ligKur({ x: 5 }), oyn('x'), K),
    'taban = 40: "bundan asagi dusmez".');
  bak('kondisyonAl · defterdeki 250 tavana (100) kirpilir', 100, kondisyonAl(ligKur({ x: 250 }), oyn('x'), K),
    'tavan = 100.');
  bak('kondisyonAl · oyuncu undefined patlamaz, 100 doner', 100,
    dene(() => kondisyonAl(ligKur({ x: 63 }), undefined, K)),
    'Uc durum: kimliksiz girdi baslangic degerini vermeli, hata atmamali.');

  // --- C) sakatMi / sakatOlmayanlar / sahayaCikabilirler ---
  const ligS1 = ligKur({ s2: { kalanHafta: 2 }, s0: { kalanHafta: 0 } });
  bak('sakatMi · kalanHafta 2 -> sakat', true, sakatMi(ligS1, 's2'), 'Tanim: kalanHafta > 0.');
  bak('sakatMi · kalanHafta 0 -> sakat degil', false, sakatMi(ligS1, 's0'), 'Tanim: kalanHafta > 0.');
  bak('sakatMi · kayitsiz oyuncu sakat degil', false, sakatMi(ligS1, 'yok'), 'Kaydi olmayan oyuncu saglam sayilir.');
  bak('sakatMi · lig null patlamaz, false', false, dene(() => sakatMi(null, 'a')), 'Uc durum: null lig.');
  bak('sakatOlmayanlar · bos kadro -> bos', [], dene(() => sakatOlmayanlar(ligS1, [])), 'Bos girdi bos cikti.');
  bak('sakatOlmayanlar · tek saglam oyuncu', ['s0'],
    idler(dene(() => sakatOlmayanlar(ligS1, [oyn('s0')]))), 'Tek oyuncu, saglam -> kalir.');
  bak('sakatOlmayanlar · tek sakat oyuncu elenir', [],
    idler(dene(() => sakatOlmayanlar(ligS1, [oyn('s2')]))), 'Sakat sahaya cikamaz.');
  bak('sakatOlmayanlar · hepsi sakat -> bos', [],
    idler(dene(() => sakatOlmayanlar(ligKur({ a: { kalanHafta: 1 }, b: { kalanHafta: 3 } }), [oyn('a'), oyn('b')]))),
    'Hepsi sakat durumu: kimse kalmamali, hata da atilmamali.');
  bak('sakatOlmayanlar · karisik kadro sirayi korur', ['s0', 'z'],
    idler(dene(() => sakatOlmayanlar(ligS1, [oyn('s0'), oyn('s2'), oyn('z')]))),
    'Suzgec sakat olani atar, kalanlarin sirasi degismez.');
  bak('sakatOlmayanlar · kadro null -> bos', [], dene(() => sakatOlmayanlar(ligS1, null)),
    'Imza: (kadro || []).');
  bak('sahayaCikabilirler · bos kadro -> bos', [], dene(() => sahayaCikabilirler(ligS1, [])), 'Bos girdi.');
  bak('sahayaCikabilirler · tek saglam oyuncu', ['s0'],
    idler(dene(() => sahayaCikabilirler(ligS1, [oyn('s0')]))), 'Saglam ve cezasiz -> cikar.');
  bak('sahayaCikabilirler · hepsi sakat -> bos', [],
    idler(dene(() => sahayaCikabilirler(ligS1, [oyn('s2'), oyn('s2')]))), 'Sakat cikamaz.');
  bak('sahayaCikabilirler · cezali da elenir', [],
    idler(dene(() => sahayaCikabilirler(
      Object.assign(ligKur({}), { cezaDefteri: { c1: { kalanMac: 1 } } }), [oyn('c1')]))),
    'Dokumantasyon: "Hem cezali hem sakat olanlari birlikte suzer".');
  bak('sahayaCikabilirler · lig null patlamaz', ['a'],
    idler(dene(() => sahayaCikabilirler(null, [oyn('a')]))),
    'Uc durum (null lig): sakatMi null ligde false veriyor, ayni kapidan gecen sahayaCikabilirler de '
    + 'saglam oyuncuyu vermeli. Gercekte ceza.js cezaliMi(lig) null ligde lig.cezaDefteri okurken TypeError atar: '
    + 'kusur cezaliMi cagrisinda (sahayaCikabilirler ortak kapisi) — ANA OTURUM duzeltecek.');

  // --- D) yatkinlik ---
  const yats = [];
  for (let i = 0; i < 400; i++) yats.push(yatkinlik('oyuncu-' + i, K));
  bak('yatkinlik · 400 kimlikte hepsi [0,50 ; 1,50] icinde', true,
    yats.every(v => v >= 0.5 && v <= 1.5), 'VARSAYILAN yatkinlikBandi 0,5: carpan [1-band, 1+band].');
  bak('yatkinlik · ortalama 1e yakin (+-0,08)', true,
    Math.abs(yats.reduce((t, v) => t + v, 0) / yats.length - 1) < 0.08,
    'Duzgun dagilim [0,5;1,5] ortalamasi 1: ortalama 1den uzaksa sakatlik tabani sessizce kayar.');
  bak('yatkinlik · yayilim var (hepsi ayni degil)', true,
    new Set(yats.map(v => v.toFixed(4))).size > 300, '400 farkli kimlik 300den fazla farkli deger vermeli.');
  bak('yatkinlik · ayni oyuncu hep ayni', yatkinlik('abc', K), yatkinlik('abc', K), 'Dokumantasyon: "ayni oyuncu icin hep ayni cikar".');
  bak('yatkinlik · nesne ile id ayni sonuc', yatkinlik('abc', K), yatkinlik(oyn('abc'), K),
    'Imza: oyuncu nesnesi ya da id.');
  bak('yatkinlik · yas degeri sonucu etkilemez (15 ve 45)', yatkinlik(oyn('abc', { yas: 15 }), K),
    yatkinlik(oyn('abc', { yas: 45 }), K), 'Yatkinlik yalniz ID tohumundan turetilir.');
  bak('yatkinlik · yasi olmayan oyuncu patlamaz', 'sayi',
    typeof dene(() => yatkinlik({ id: 'abc' }, K)) === 'number' ? 'sayi' : 'degil', 'Uc durum.');
  bak('yatkinlik · kimliksiz/undefined oyuncu -> 1', 1, dene(() => yatkinlik(undefined, K)),
    'Kimlik yoksa kisiye ozgu bir sey turetilemez, notr carpan 1.');
  bak('yatkinlik · band 0 -> her oyuncu tam 1', 1, yatkinlik('abc', kural({ yatkinlikBandi: 0 })),
    'carpan [1-0, 1+0] = [1,1].');
  bak('yatkinlik · band 0,2 -> [0,8 ; 1,2] icinde', true,
    (() => { const k2 = kural({ yatkinlikBandi: 0.2 }); let ok = true;
      for (let i = 0; i < 100; i++) { const v = yatkinlik('q' + i, k2); if (v < 0.8 || v > 1.2) ok = false; }
      return ok; })(), 'Band kuraldan okunur, sabit 0,5 degil.');

  // --- E) sakatlikTabani / kondisyonAcikMi ---
  bak('sakatlikTabani · simulasyon.sakatlikOrani okunuyor (0,3)', 0.3,
    sakatlikTabani({ simulasyon: { sakatlikOrani: 0.3 } }), 'Dosya basi: olu kural diriltildi, taban ORADAN okunur.');
  bak('sakatlikTabani · kurallar yoksa 0,18', 0.18, sakatlikTabani(undefined), 'Kod yorumu ve belge: varsayilan 0,18.');
  bak('sakatlikTabani · negatif gecersiz -> 0,18', 0.18,
    sakatlikTabani({ simulasyon: { sakatlikOrani: -1 } }), 'Negatif olasilik anlamsiz; varsayilana doner.');
  bak('sakatlikTabani · kullanicinin yazdigi 0 korunur', 0,
    sakatlikTabani({ simulasyon: { sakatlikOrani: 0 } }), '"Sakatlik olmasin" demek gecerli bir tercih: 0 -> 0 (0 || tuzagi olmamali).');
  bak('kondisyonAcikMi · varsayilan acik', true, kondisyonAcikMi(K), 'VARSAYILAN acik: true.');
  bak('kondisyonAcikMi · acik:false kapali', false, kondisyonAcikMi(kural({ acik: false })), 'Kural aynen okunur.');
  bak('kondisyonAcikMi · kurallar null -> acik', true, dene(() => kondisyonAcikMi(null)), 'ayar() varsayilanla tamamlar.');

  // --- F) sakatlikOlasiligi ---
  const ref = (kat) => 0.18 / 11 * kat;   // elle: taban / bolen x carpanlar
  const tek = (id, kon, ek) => sakatlikOlasiligi(ligKur({ [id]: kon }), oyn(id, ek), K, 11);
  bak('olasilik · kondisyon 100 (tavan) -> kondisyonKat 1', 1, tek('f1', 100).kondisyonKat,
    'Formul: 1 + kondisyonRiskKat(1,0) x (1 - kon/tavan) = 1.');
  bak('olasilik · kondisyon 40 (taban) -> kondisyonKat 1,6', 1.6, tek('f1', 40).kondisyonKat,
    'Yorum: "kondisyon 40\'ta x1,60".');
  bak('olasilik · kondisyon 70 -> kondisyonKat 1,3', 1.3, tek('f1', 70).kondisyonKat, 'Elle: 1 + 0,3.');
  bak('olasilik · defterde 0 yazsa da tabana kirpilir (1,6)', 1.6, tek('f1', 0).kondisyonKat,
    'Kondisyon [40,100] kirpilir; 0 degeri 60 puan fazla risk yazmamali.');
  bak('olasilik · saglam yas 25, kon 100 -> p = 0,18/11 x yatkinlik', ref(1) * yatkinlik('f1', K),
    tek('f1', 100).p, 'Dosya yorumu: p = taban/11 x kondisyon x yas x yatkinlik x nuks.');
  bak('olasilik · yas 29 (esik) -> yasKat 1', 1, tek('f1', 100, { yas: 29 }).yasKat, 'yasRiskEsik 29: esikte ve altinda carpan 1.');
  bak('olasilik · yas 30 (esigin hemen ustu) -> 1,06', 1.06, tek('f1', 100, { yas: 30 }).yasKat,
    'yasRiskKat 0,06: 29 ustu her yil +%6.');
  bak('olasilik · yas 28 (esigin altinda) -> 1', 1, tek('f1', 100, { yas: 28 }).yasKat, 'Esigin altinda 1.');
  bak('olasilik · yas 35 -> 1,36', 1.36, tek('f1', 100, { yas: 35 }).yasKat,
    'Yorum: "35 yasinda x1,36" (1 + 0,06 x 6).');
  bak('olasilik · yas 45 -> 1,96', 1.96, tek('f1', 100, { yas: 45 }).yasKat, 'Elle: 1 + 0,06 x 16.');
  bak('olasilik · yas 15 -> 1', 1, tek('f1', 100, { yas: 15 }).yasKat, 'Genc oyuncuya yas cezasi yok.');
  bak('olasilik · yasi olmayan oyuncu -> 25 sayilir, yasKat 1', 1,
    dene(() => sakatlikOlasiligi(ligKur({ f1: 100 }), { id: 'f1' }, K, 11).yasKat), 'Kod varsayimi yas 25 < esik 29.');
  const sifir = dene(() => sakatlikOlasiligi(ligKur({ f1: 100 }), oyn('f1'), K, 0));
  bak('olasilik · sahadakiSayi 0: sifira bolme yok, p sonlu', true,
    typeof sifir === 'object' && Number.isFinite(sifir.p) && sifir.p >= 0 && sifir.p <= 0.5,
    'Bolen 0 -> Infinity olursa kelepceye takilip 0,5 doner ve tum kadro sakatlanir.');
  bak('olasilik · sahadakiSayi 0: bolen en az 1', true,
    typeof sifir === 'object' && sifir.bolen >= 1, 'Dokumantasyon: bolen oyuncunun macindaki sayi, en az 1 olmali.');
  bak('olasilik · sahadakiSayi negatif patlamaz', true,
    (() => { const r = dene(() => sakatlikOlasiligi(ligKur({}), oyn('f1'), K, -5)); return typeof r === 'object' && Number.isFinite(r.p); })(),
    'Uc durum.');
  bak('olasilik · bolen 11 -> 8 kisiye kayinca p 11/8 kati artar', ref(1) * 11 / 8 * yatkinlik('f1', K),
    sakatlikOlasiligi(ligKur({ f1: 100 }), oyn('f1'), K, 8).p, 'p taban/bolen ile ters orantili (dosya yorumu).');
  const kel = sakatlikOlasiligi(ligKur({ f1: 40 }), oyn('f1'), kural({}, 10), 11);
  bak('olasilik · taban 10: kelepce p = 0,5', 0.5, kel.p, 'VARSAYILAN oyuncuTavani 0,5: tek macta olasilik bunu gecmez.');
  bak('olasilik · taban 10: kelepcelendi bildirilir', true, kel.kelepcelendi, 'Dokum alani: ekran nedenini gostermeli.');
  bak('olasilik · taban 0,18: kelepce bosuna islemez', false, tek('f1', 40).kelepcelendi, '0,018 x 1,6 x 1,5 << 0,5.');
  bak('olasilik · nuksKalan 2 -> nuksKat 1,5', 1.5,
    sakatlikOlasiligi(ligKur({ f1: { kondisyon: 100, nuksKalan: 2 } }), oyn('f1'), K, 11).nuksKat, 'VARSAYILAN nuksKat 1,5.');
  bak('olasilik · nuksKalan 0 -> nuksKat 1', 1, tek('f1', 100).nuksKat, 'Nuks penceresi disinda carpan yok.');
  bak('olasilik · tabanNormalize acik, normalizeKat 2 -> kisiTaban yarilanir', ref(1) / 2,
    sakatlikOlasiligi(ligKur({}), oyn('f1'), kural({ tabanNormalize: true }), 11, 2).kisiTaban,
    'Dokumantasyon: kisiTaban bu ortalama carpana BOLUNUR.');
  bak('olasilik · tabanNormalize kapaliyken normalizeKat etkisiz', ref(1),
    sakatlikOlasiligi(ligKur({}), oyn('f1'), kural({ tabanNormalize: false }), 11, 2).kisiTaban,
    'Kapali dal ACIKCA veriliyor; varsayilan artik ACIK oldugu icin K ile sinanamaz.');
  bak('olasilik · oyuncu undefined patlamaz, p sonlu', true,
    (() => { const r = dene(() => sakatlikOlasiligi(null, undefined, K, 11)); return typeof r === 'object' && Number.isFinite(r.p) && r.p >= 0 && r.p <= 0.5; })(),
    'Uc durum: null lig + undefined oyuncu.');
  bak('olasilik · taban 0 ise p 0', 0, sakatlikOlasiligi(ligKur({}), oyn('f1'), kural({}, 0), 11).p,
    'Kullanici "sakatlik yok" derse hicbir carpan olasiligi 0dan yukari cikaramaz.');

  // --- G) rotasyonOnbiri ---
  const ligR = () => ornekLig(1, 15);
  const kadroR = ligR().takimlar[0].kadro;
  bak('rotasyon · 15 taze oyuncu -> tam 11', 11, rotasyonOnbiri(ligR(), kadroR, K).length,
    'Kural: n = kadro.ilkOnbir = 11.');
  bak('rotasyon · 11 secilen birbirinden farkli', 11,
    new Set(idler(rotasyonOnbiri(ligR(), kadroR, K))).size, 'Ayni oyuncu iki yuvaya girmemeli.');
  bak('rotasyon · taze kadroda en iyi forvet (T0-14) oynar', true,
    idler(rotasyonOnbiri(ligR(), kadroR, K)).indexOf('T0-14') >= 0, 'Herkes tazeyken secim reytinge gore (kural 4).');
  bak('rotasyon · her zaman bir kaleci var', true,
    rotasyonOnbiri(ligR(), kadroR, K).some(o => o.mevki === 'KL'), 'Kural 3: kaleci garantisi.');
  const ligY1 = ligKur({ 'T0-14': 20 });
  bak('rotasyon · yorgun yildiz (kon 20 < esik 55) dinlendirilir', false,
    idler(rotasyonOnbiri(ligY1, kadroR, K)).indexOf('T0-14') >= 0, 'Kural 2 + VARSAYILAN dinlendirmeEsigi 55; yerine 3 yedek daha var.');
  bak('rotasyon · dinlendirilince yine 11 oyuncu', 11, rotasyonOnbiri(ligY1, kadroR, K).length, 'Rotasyon sayiyi azaltmaz.');
  // Esik sinamasi icin yildiz 99 reytingli: 55 kondisyonda bile etkin degeri
  // (99 x 0,9325 = 92,3) herkesten buyuk, yani YALNIZ esik kurali onu disarda birakabilir.
  const kadro99 = kadroR.map(o => o.id === 'T0-14' ? Object.assign({}, o, { reyting: 99, hucum: 99 }) : o);
  bak('rotasyon · kondisyon tam esikte (55) dinlendirilmez', true,
    idler(rotasyonOnbiri(ligKur({ 'T0-14': 55 }), kadro99, K)).indexOf('T0-14') >= 0,
    'Tanim: "esigin ALTINA dusen" dinlendirilir; 55 altinda degil. Etkin deger 99 x 0,9325 hala en yuksek.');
  bak('rotasyon · kondisyon 54 (esigin alti) dinlendirilir', false,
    idler(rotasyonOnbiri(ligKur({ 'T0-14': 54 }), kadro99, K)).indexOf('T0-14') >= 0, 'Esigin hemen alti; ayni 99luk yildiz bu kez disarida.');
  bak('rotasyon · tek kaleci yorgun olsa da oynar', true,
    idler(rotasyonOnbiri(ligKur({ 'T0-00': 10 }), kadroR, K)).indexOf('T0-00') >= 0,
    'Kural 3: takimGucu kaleciyi bulamazsa SESSIZCE kotu sayiyor; yorgun kaleci yine de oynamali.');
  bak('rotasyon · sakat yildiz hic secilmez', false,
    idler(rotasyonOnbiri(ligKur({ 'T0-14': { kalanHafta: 2 } }), kadroR, K)).indexOf('T0-14') >= 0, 'Kural 1.');
  bak('rotasyon · cezali yildiz hic secilmez', false,
    idler(rotasyonOnbiri(Object.assign(ligKur({}), { cezaDefteri: { 'T0-14': { kalanMac: 1 } } }), kadroR, K)).indexOf('T0-14') >= 0,
    'Kural 1.');
  bak('rotasyon · otomatikRotasyon kapaliyken yorgun yildiz oynar', true,
    idler(rotasyonOnbiri(ligY1, kadroR, kural({ otomatikRotasyon: false }))).indexOf('T0-14') >= 0,
    'VARSAYILAN otomatikRotasyon yorumu: kapaliyken secim salt reytinge gore.');
  bak('rotasyon · kondisyon kapaliyken yorgun yildiz oynar', true,
    idler(rotasyonOnbiri(ligY1, kadroR, kural({ acik: false }))).indexOf('T0-14') >= 0, 'Kapali modul hicbir sayiya karismaz.');
  bak('rotasyon · kadro 8 kisi (11den az) -> 8', 8,
    dene(() => rotasyonOnbiri(ligR(), kadroR.slice(0, 8), K).length), 'Olmayan oyuncu uretilemez; eldekilerin hepsi oynar.');
  bak('rotasyon · kadro tam 11 -> hepsi oynar', 11, rotasyonOnbiri(ligY1, kadroR.slice(0, 11), K).length,
    'Yerine cikacak kimse yok; yorgun olsa da 11 oyuncu sahaya cikar.');
  bak('rotasyon · kadro tam 11 ve bir kisi sakat -> 10', 10,
    rotasyonOnbiri(ligKur({ 'T0-03': { kalanHafta: 1 } }), kadroR.slice(0, 11), K).length, 'Sakat cikamaz, yerine yedek yok.');
  const yorgun12 = {}; for (let i = 0; i < 12; i++) yorgun12['T0-' + (i < 10 ? '0' + i : i)] = 20;
  bak('rotasyon · 12 yorgun + 3 taze -> yine 11 ve benzersiz', 11,
    new Set(idler(rotasyonOnbiri(ligKur(yorgun12), kadroR, K))).size, 'Taze yetmezse yorgunlar tamamlar (kod: havuz < n dongusu).');
  bak('rotasyon · adet 5 verilirse 5', 5, rotasyonOnbiri(ligR(), kadroR, K, 5).length, 'Imza: adet kurala baskindir.');
  bak('rotasyon · bos kadro -> bos', [], idler(dene(() => rotasyonOnbiri(ligR(), [], K))), 'Bos girdi.');
  bak('rotasyon · kadro null -> bos', [], idler(dene(() => rotasyonOnbiri(ligR(), null, K))), 'Uc durum.');

  // --- H) kondisyonluKadro / onbirKondisyonu ---
  const ligKL = ligKur({ a: 40, b: 100 });
  const kadroKL = [oyn('a', { reyting: 51, hucum: 51 }), oyn('b', { reyting: 94, hucum: 94 })];
  const kk = dene(() => kondisyonluKadro(ligKL, kadroKL, K));
  bak('kopya · kon 40 olan 51luk: hucum 51 x 0,91 = 46,4', 46.4, kk[0].hucum, 'Elle: 51 x 0,91 = 46,41; 1 haneye yuvarlanir.');
  bak('kopya · kon 100 olan 94luk degismez', 94, kk[1].hucum, 'Carpan 1.');
  bak('kopya · reyting KORUNUR (maas/fiyat buna bagli)', [51, 94], kk.map(o => o.reyting), 'Dokumantasyon: reyting ve deger degismez.');
  bak('kopya · kondisyonCarpani alani eklenir', 0.91, kk[0].kondisyonCarpani, 'Dokumantasyon: ek alan {kondisyon, kondisyonCarpani}.');
  bak('kopya · orijinal nesne DEGISMEZ', 51, kadroKL[0].hucum, 'Kopya donmeli; kalici yazim 0,91^n erimesi yapar (macKadrosu yorumu).');
  bak('kopya · bos kadro -> bos', [], dene(() => kondisyonluKadro(ligKL, [], K)), 'Bos girdi.');
  bak('kopya · null kadro -> bos', [], dene(() => kondisyonluKadro(ligKL, null, K)), 'Uc durum.');
  bak('kopya · kapaliyken degerler aynen', 51, kondisyonluKadro(ligKL, kadroKL, kural({ acik: false }))[0].hucum, 'Kapaliyken dokunmaz.');
  bak('kopya · lig null: herkes taze, degisiklik yok', 51, dene(() => kondisyonluKadro(null, kadroKL, K))[0].hucum,
    'Defter yok -> kondisyon 100 -> carpan 1.');
  bak('kopya · listede undefined oyuncu patlamaz', true,
    (() => { const r = dene(() => kondisyonluKadro(ligKL, [undefined, kadroKL[0]], K)); return Array.isArray(r) && r.length === 2; })(),
    'Uc durum.');

  const ligB = ornekLig(1, 15);
  const ilk11 = ilkOnbir(ligB.takimlar[0].kadro, 11);
  const bosOk = dene(() => onbirKondisyonu(ligB, [], K));
  bak('onbirKondisyonu · bos giris: sayi 0', 0, bosOk.sayi, 'Bos 11 hesaplanamaz.');
  bak('onbirKondisyonu · bos giris: carpan 1 (kayip uydurulmaz)', 1, bosOk.carpan, 'Olmayan oyuncuya kayip yazilmamali.');
  bak('onbirKondisyonu · bos giris: enDusuk null', null, bosOk.enDusuk, 'Kimse yok.');
  bak('onbirKondisyonu · null giris patlamaz', 0, dene(() => onbirKondisyonu(ligB, null, K)).sayi, 'Uc durum.');
  const hep100 = onbirKondisyonu(ligB, ilk11, K);
  bak('onbirKondisyonu · hepsi taze: carpan 1', 1, hep100.carpan, 'Defter yok -> 100 -> kayip yok.');
  bak('onbirKondisyonu · hepsi taze: ortalama 100', 100, hep100.ortalama, 'Elle.');
  const yarim = {}; ilk11.forEach((o, i) => { yarim[o.id] = i < 5 ? 40 : 100; });
  const ligYr = ligKur(yarim);
  const yr = dene(() => onbirKondisyonu(ligYr, ilk11, K));
  bak('onbirKondisyonu · 5 yorgun (40) 6 taze (100): ortalama 72,7', 72.7, yr.ortalama, 'Elle: (5x40 + 6x100)/11 = 72,727.');
  bak('onbirKondisyonu · enDusuk kondisyonu 40', 40, yr.enDusuk && yr.enDusuk.kondisyon, 'En yorgun oyuncu 40.');
  bak('onbirKondisyonu · sayi 11', 11, yr.sayi, '11 oyuncu verildi.');
  bak('onbirKondisyonu · carpan <= 1 ve > 0,85', true, yr.carpan <= 1 && yr.carpan > 0.85,
    'En kotu durum bile etkiTaban 0,85in altina inemez (hucum/defans oranlari).');
  bak('onbirKondisyonu · null elemanlar elenir', 11, dene(() => onbirKondisyonu(ligB, [null].concat(ilk11, [undefined]), K)).sayi,
    'Kod: filter(Boolean).');

  // --- I) beklenenSakatlik ---
  // Elle: ortKondisyon 100, yas 25 -> tum carpanlar 1 -> macBasina = 11 x 0,18/11 = 0,18.
  const vars = { takimSayisi: 8, haftaSayisi: 14, ortKondisyon: 100, ortYas: 25 };
  const b1 = beklenenSakatlik(K, vars);
  bak('beklenen · carpansiz durumda macBasina = taban 0,18', 0.18, b1.macBasina,
    'Elle: kisiTaban 0,18/11 x 11 oyuncu x carpan 1.');
  bak('beklenen · takimMac 8 x 14 = 112', 112, b1.takimMac, 'Cift sayida takim, bay yok.');
  bak('beklenen · toplam = 0,18 x 112 = 20,2', 20.2, b1.toplam, 'Elle 20,16; 1 haneye yuvarlanir.');
  // NORMALIZE KAPALI: toptan yorgun lig daha cok sakatlanir.
  const kapaliK = kural({ tabanNormalize: false });
  const b2k = beklenenSakatlik(kapaliK, Object.assign({}, vars, { ortKondisyon: 40 }));
  const b1k = beklenenSakatlik(kapaliK, vars);
  bak('normalize KAPALI · ortKondisyon 40: macBasina 0,288', 0.288, b2k.macBasina,
    'kondisyonKat 1,6 -> 0,18 x 1,6.');
  bak('normalize KAPALI · yorgun lig daha cok sakatlanir', true, b2k.toplam > b1k.toplam,
    'Kapaliyken toptan yorgunluk TOPLAMI buyutur.');
  // NORMALIZE ACIK (varsayilan): lig ORTALAMASI kullanicinin yazdigi sayida
  // KALIR. Yorgunluk kaybolmaz, KIMIN sakatlanacagini belirler — herkes ayni
  // olcude yorgunsa ortalama degismemeli. Kullanicinin yazdigi sayi tutsun
  // diye boyle: 0,18 yazip 0,288 almak sessiz yanlis sayidir.
  const b2 = beklenenSakatlik(K, Object.assign({}, vars, { ortKondisyon: 40 }));
  bak('normalize ACIK · toptan yorgunluk lig ortalamasini kaydirmaz', 0.18, b2.macBasina,
    'Normalizasyon kondisyon carpanini boler; etiket ne yaziyorsa o teslim edilir.');
  const b3 = beklenenSakatlik(K, Object.assign({}, vars, { haftaSayisi: 28 }));
  bak('beklenen · hafta sayisi iki kat -> toplam iki kat', 40.3, b3.toplam, 'Elle: 0,18 x 224 = 40,32.');
  const b4k = beklenenSakatlik(kapaliK, Object.assign({}, vars, { ortYas: 35 }));
  bak('normalize KAPALI · ortYas 35: macBasina 0,18 x 1,36 = 0,2448', 0.245, b4k.macBasina,
    'Yas carpani 1,36 (yorum); modul 3 haneye yuvarlar.');
  const b4 = beklenenSakatlik(K, Object.assign({}, vars, { ortYas: 35 }));
  bak('normalize ACIK · yasli lig ortalamasi yine etikete esit', 0.18, b4.macBasina,
    'Normalizasyon butun ortalama carpanlari boler; yas da dahil.');
  const b5 = beklenenSakatlik(kural({ antrenmanOrani: 0.5 }), vars);
  bak('beklenen · antrenmanOrani 0,5: yedek katkisi eklenir', 0.213, b5.macBasina,
    'Elle: 0,18 + 4 yedek x (0,18/11) x 0,5 = 0,2127; modul 3 haneye yuvarlar.');
  const b6 = beklenenSakatlik(kural({ tabanNormalize: true }), Object.assign({}, vars, { ortKondisyon: 40 }));
  bak('beklenen · tabanNormalize: etiket ile gercek esitlenir (0,18)', 0.18, b6.macBasina,
    'Yorum: normalize acikken kisi tabani ortalama carpana (1,6) bolunur -> teslim edilen = etiket.');
  const b7 = beklenenSakatlik(K, { takimSayisi: 8, haftaSayisi: 0, ortKondisyon: 100 });
  bak('beklenen · 0 hafta: toplam 0, NaN yok', [0, 0], [b7.toplam, b7.haftaBasinaSakat], 'Mac yok -> sakatlik yok.');
  bak('beklenen · sakatlikOrani 0: macBasina 0', 0, beklenenSakatlik(kural({}, 0), vars).macBasina, 'Taban 0.');
  bak('beklenen · kurallar undefined patlamaz, sonlu', true,
    (() => { const r = dene(() => beklenenSakatlik(undefined, vars)); return typeof r === 'object' && Number.isFinite(r.macBasina); })(),
    'Uc durum.');
  bak('beklenen · varsayim hic verilmezse sonlu', true,
    (() => { const r = dene(() => beklenenSakatlik(K)); return typeof r === 'object' && Number.isFinite(r.toplam) && r.takimMac === 112; })(),
    'Varsayilan 8 takim x 14 hafta = 112 (kod yorumu).');

  // --- J) sezonuSifirla ---
  const ligZ = ornekLig(1, 15);
  kondisyonDefteriHazirla(ligZ);
  const tohum0 = ligZ.kondisyonDefteri.tohum;
  ligZ.kondisyonDefteri.oyuncu['T0-01'] = { kondisyon: 50, kalanHafta: 3, nuksKalan: 2,
    sakatlikSayisi: 4, kacirilanHafta: 7, toplamHafta: 5, bant: 'orta', ad: 'x' };
  ligZ.kondisyonDefteri.islenenHaftalar = { 1: true, 2: true };
  sezonuSifirla(ligZ, K);
  const zk = ligZ.kondisyonDefteri.oyuncu['T0-01'];
  bak('sifirla · kondisyon baslangica (100) doner', 100, zk.kondisyon, 'Dokumantasyon: "kondisyon baslangica doner".');
  bak('sifirla · sakatlik silinir', [0, 0], [zk.kalanHafta, zk.nuksKalan], 'Dokumantasyon: "sakatliklar silinir".');
  bak('sifirla · sezon sayaclari sifir', [0, 0, 0, ''], [zk.sakatlikSayisi, zk.kacirilanHafta, zk.toplamHafta, zk.bant],
    'Dokumantasyon: sakatlikSayisi/kacirilanHafta/toplamHafta/bant sifirlanir.');
  bak('sifirla · eski sezon toplami gecmise tasinir', [4, 7], [sakatlikSayaci(ligZ).gecmisSakatlik, sakatlikSayaci(ligZ).gecmisKacirilanHafta],
    'Toplam kaybolmasin diye d.gecmis (dokumantasyon).');
  bak('sifirla · islenen haftalar bosalir', 0, sakatlikSayaci(ligZ).islenenHafta, 'Yeni sezonda 1. hafta yeniden islenebilmeli.');
  bak('sifirla · tohum korunur', tohum0, ligZ.kondisyonDefteri.tohum, 'Dokumantasyon: "Tohum BILEREK korunur".');
  sezonuSifirla(ligZ, K);
  bak('sifirla · ikinci kez cagirinca gecmis cift sayilmaz', 4, sakatlikSayaci(ligZ).gecmisSakatlik,
    'Sayaclar sifirlanmisti; tekrar eklenen 0 olmali (yoksa gecmis sismeye baslar).');
  const ligZ2 = ornekLig(1, 15);
  kondisyonDefteriHazirla(ligZ2);
  ligZ2.kondisyonDefteri.oyuncu['T0-01'] = { kondisyon: 50, kalanHafta: 0, nuksKalan: 0 };
  sezonuSifirla(ligZ2, kural({ baslangic: 80 }));
  bak('sifirla · baslangic=80 kuralina uyar', 80, ligZ2.kondisyonDefteri.oyuncu['T0-01'].kondisyon, 'baslangicKondisyonu tek kapi.');
  bak('sifirla · lig null patlamaz', 'tamam', dene(() => { sezonuSifirla(null, K); return 'tamam'; }), 'Uc durum.');

  // --- K) hafta isleme davranisi (yorgunluk/toparlanma/iyilesme) ---
  // sakatlikOrani 0: cekilis rastgeleligi sinamayi bulandirmasin.
  const K0 = kural({}, 0);
  const ligH = ornekLig(2, 15);
  kondisyonDefteriHazirla(ligH);
  const kd = (id, k, ek) => { ligH.kondisyonDefteri.oyuncu[id] = Object.assign({ kondisyon: k, kalanHafta: 0,
    nuksKalan: 0, sakatlikSayisi: 0, kacirilanHafta: 0, bant: '', ad: id }, ek || {}); };
  // T0'da ilk 11: T0-00,04,03,02,09,08,07,14,13,12,11. Yedekler: 01,05,06,10.
  ligH.takimlar[0].kadro[14].yas = 35; kd('T0-14', 100);   // sahada, yasli
  ligH.takimlar[0].kadro[13].yas = 25; kd('T0-13', 100);   // sahada, orta yas
  ligH.takimlar[0].kadro[1].yas = 15;  kd('T0-01', 50);    // yedek, genc
  ligH.takimlar[0].kadro[5].yas = 30;  kd('T0-05', 50);    // yedek, orta yas
  kd('T0-06', 50, { kalanHafta: 2 });                      // yedek, sakat
  kd('T0-10', 50, { kalanHafta: 1 });                      // yedek, sakat, bu hafta iyilesir
  kd('T1-01', 90, { kalanHafta: 1, bant: 'hastalık' });   // K-024: hasta, bu hafta iyilesir
  kd('T1-05', 90, { kalanHafta: 1 });                      // K-024 karsilastirma: ayni kondisyonda sakat, bu hafta iyilesir
  haftaIsleYardimci(ligH, K0, 1);
  const dh = ligH.kondisyonDefteri.oyuncu;
  bak('hafta · 25 yasinda oynayan: 100 -> 98 (K-DL18)', 98, dh['T0-13'].kondisyon, 'macDususu 12 - oynayanToparlanma 10 = net 2 (K-DL18, eski kural 100 -> 88).');
  bak('hafta · 35 yasinda oynayan: 100 -> 95 (K-DL18)', 95, dh['T0-14'].kondisyon, 'macDususu 12 + yasliEkDusus 3 - oynayanToparlanma 10 = net 5 (yasliEsik 31).');
  bak('hafta · 15 yasinda yedek: 50 -> 79', 79, dh['T0-01'].kondisyon, 'dinlenmeArtisi 25 + gencEkDinlenme 4 (gencEsik 21).');
  bak('hafta · 30 yasinda yedek: 50 -> 75', 75, dh['T0-05'].kondisyon, 'dinlenmeArtisi 25, ek yok.');
  bak('hafta · sakat yedek: kalan 2 -> 1', 1, dh['T0-06'].kalanHafta, 'Her hafta bir azalir.');
  bak('hafta · sakat yedek yarim toparlanir: 50 -> 62,5', 62.5, dh['T0-06'].kondisyon, 'sakatDinlenmeOrani 0,5 x 25.');
  bak('hafta · iyilesen: sakatlik biter', 0, dh['T0-10'].kalanHafta, 'kalan 1 -> 0.');
  bak('hafta · iyilesen donus kondisyonu 60 ile doner', 60, dh['T0-10'].kondisyon,
    'min(50+12,5=62,5 ; donusKondisyonu 60) = 60.');
  bak('hafta · iyilesen nuks penceresi 3 hafta', 3, dh['T0-10'].nuksKalan, 'VARSAYILAN nuksHaftasi 3.');
  bak('hafta · hastaliktan iyilesen 75 ile doner (K-024)', 75, dh['T1-01'].kondisyon, 'min(90+12,5 -> 100 ; hastalikDonusKondisyonu 75) = 75.');
  bak('hafta · ayni kondisyonda sakatliktan iyilesen 60 ile doner', 60, dh['T1-05'].kondisyon, 'min(100 ; donusKondisyonu 60) = 60.');
  bak('hafta · hastaliktan iyilesende nuks penceresi acilmaz', 0, dh['T1-01'].nuksKalan, 'hastalik sakatlik degil (22 Ara).');
  bak('hafta · sakatlik orani 0 iken kimse sakatlanmaz', 0, sakatlikSayaci(ligH).sakatlikSayisi,
    'p = 0 -> rast() < 0 hicbir zaman dogru degil.');
  bak('hafta · ayni hafta ikinci kez islenmez (kondisyon iki kat yorulmaz)', 98,
    (() => { haftaIsleYardimci(ligH, K0, 1); return ligH.kondisyonDefteri.oyuncu['T0-13'].kondisyon; })(),
    'Dokumantasyon: ayni hafta ikinci kez islenirse 12 puan daha dusmemeli.');
  bak('hafta · kondisyon taban 40in altina inmez', 40,
    (() => { const l = ornekLig(2, 15); kondisyonDefteriHazirla(l);
      l.kondisyonDefteri.oyuncu['T0-14'] = { kondisyon: 42, kalanHafta: 0, nuksKalan: 0 };
      haftaIsleYardimci(l, K0, 1); return l.kondisyonDefteri.oyuncu['T0-14'].kondisyon; })(),
    'Elle: 42 - 12 (- yas 34 icin 3) <= 30 -> taban 40a kirpilir.');
  bak('hafta · haftaSonuclari bos dizi patlamaz', 'tamam',
    dene(() => { kondisyonHaftasiniIsle(ornekLig(2, 15), K0, []); return 'tamam'; }), 'Uc durum (bos dizi).');
  bak('hafta · lig null patlamaz', 'tamam',
    dene(() => { kondisyonHaftasiniIsle(null, K0, [{ hafta: 1 }]); return 'tamam'; }), 'Uc durum (null lig).');
  bak('hafta · kondisyon kapaliyken hicbir sey islenmez', 0,
    (() => { const l = ornekLig(2, 15); haftaIsleYardimci(l, kural({ acik: false }), 1); return sakatlikSayaci(l).islenenHafta; })(),
    'Dosya basi: kapaliyken modulun hicbir sayisi oyuna girmez.');

  // --- L) eksikDenetle / sakatlar / kondisyonDokumu / sakatlikSayaci ---
  const ligE = ornekLig(1, 15);
  bak('eksik · 15 saglam oyuncu -> uyari yok', [], dene(() => eksikDenetle(ligE, ligE.takimlar[0], K)), 'Sorun yok = bos dizi.');
  const az10 = Object.assign({}, ligE.takimlar[0], { kadro: ligE.takimlar[0].kadro.slice(0, 10) });
  bak('eksik · 10 oyuncu -> "11 oyuncu yok" uyarisi', true,
    (dene(() => eksikDenetle(ligE, az10, K)) || []).some(x => /11 oyuncu yok \(10\)/.test(x)), 'Kadro kuralin altinda.');
  const klsiz = Object.assign({}, ligE.takimlar[0], { kadro: ligE.takimlar[0].kadro.slice(1) });
  bak('eksik · kaleci yok -> kaleci uyarisi', true,
    (dene(() => eksikDenetle(ligE, klsiz, K)) || []).some(x => /kaleci/.test(x)), 'takimGucu kaleciyi sessizce 50 sayar (dokumantasyon).');
  bak('eksik · takim null -> bos', [], dene(() => eksikDenetle(ligE, null, K)), 'Uc durum.');
  const ligSk = ornekLig(1, 15);
  kondisyonDefteriHazirla(ligSk);
  ligSk.kondisyonDefteri.oyuncu['T0-02'] = { kondisyon: 50, kalanHafta: 1, sakatlikSayisi: 1, kacirilanHafta: 0, bant: 'hafif' };
  ligSk.kondisyonDefteri.oyuncu['T0-07'] = { kondisyon: 50, kalanHafta: 4, sakatlikSayisi: 2, kacirilanHafta: 3, bant: 'orta' };
  bak('sakatlar · uzun sakatlik basta', ['T0-07', 'T0-02'], idler(sakatlar(ligSk, 'T0')), 'Siralama: kalanHafta azalan.');
  bak('sakatlar · bilinmeyen takim -> bos', [], sakatlar(ligSk, 'YOK'), 'Takim yoksa liste yok.');
  bak('sakatlar · lig null -> bos', [], dene(() => sakatlar(null, 'T0')), 'Uc durum.');
  bak('sakatlikSayaci · toplam 3 sakatlik, 2 su an sakat, 3 kacirilan', [3, 2, 3],
    (() => { const r = sakatlikSayaci(ligSk); return [r.sakatlikSayisi, r.suAnSakat, r.kacirilanHafta]; })(), 'Elle toplam: 1+2, kalan>0 olan 2, 0+3.');
  bak('sakatlikSayaci · lig null -> hepsi 0', [0, 0, 0],
    (() => { const r = dene(() => sakatlikSayaci(null)); return [r.sakatlikSayisi, r.suAnSakat, r.islenenHafta]; })(), 'Uc durum.');
  const dokum = dene(() => kondisyonDokumu(ligSk, 'T0', K));
  bak('dokum · 15 oyuncu', 15, dokum.length, 'Kadro kadar satir.');
  bak('dokum · sakatlar once gelir', [true, true, false], dokum.slice(0, 3).map(r => r.sakat), 'Siralama: sakat olan once.');
  bak('dokum · bilinmeyen takim -> bos', [], dene(() => kondisyonDokumu(ligSk, 'YOK', K)), 'Takim yoksa satir yok.');

  // --- M) UC DURUMLAR: reyting 51/94, yas 15/45, bos, null, undefined ---
  const uclar = [
    ['reyting 51', oyn('u1', { reyting: 51, hucum: 51, orta: 51, defans: 51, hiz: 51 })],
    ['reyting 94', oyn('u2', { reyting: 94, hucum: 94, orta: 94, defans: 94, hiz: 94 })],
    ['yas 15', oyn('u3', { yas: 15 })],
    ['yas 45', oyn('u4', { yas: 45 })],
  ];
  for (const [ad, o] of uclar) {
    const ligU = ligKur({ [o.id]: 40 });
    const p = dene(() => sakatlikOlasiligi(ligU, o, K, 11));
    bak('uc · ' + ad + ': sakatlik olasiligi makul (0..0,5)', true,
      typeof p === 'object' && p.p >= 0 && p.p <= 0.5 && Number.isFinite(p.ham), 'Olasilik [0, oyuncuTavani] disina cikamaz.');
    const c = dene(() => kondisyonluKadro(ligU, [o], K));
    bak('uc · ' + ad + ': kondisyon kopyasi alanlari 0..100 arasi', true,
      Array.isArray(c) && c[0].hucum >= 0 && c[0].hucum <= 100 && c[0].kondisyonCarpani === 0.91,
      'Carpan 0,91 (kon 40), alanlar 0..100 kalmali.');
    const l15 = ornekLig(1, 15);
    const kad = l15.takimlar[0].kadro.map(x => Object.assign({}, x, { reyting: o.reyting, hucum: o.hucum, yas: o.yas }));
    const r = dene(() => rotasyonOnbiri(l15, kad, K));
    bak('uc · ' + ad + ': rotasyon 11 oyuncu verir', 11, Array.isArray(r) ? r.length : r, 'Herkes ayni reyting/yas da olsa 11 secilir.');
  }
  bak('uc · yas 15 oyuncu yedekteyken fazla toparlanir (79)', 79, dh['T0-01'].kondisyon, 'Yukaridaki hafta sinamasi: genc ek dinlenme.');
  bak('uc · null lig + bos kadro: rotasyon bos', [], idler(dene(() => rotasyonOnbiri(null, [], K))),
    'Bos kadroda cezaliMi hic cagrilmaz, lig null olsa da patlamamali.');
  bak('uc · undefined oyuncu: kondisyonAl/kondisyonCarpani/yatkinlik/sakatMi birlikte patlamaz', true,
    (() => { try { kondisyonAl(null, undefined, K); kondisyonCarpani(undefined, K); yatkinlik(undefined, K);
      sakatMi(null, undefined); return true; } catch (e) { return false; } })(), 'Uc durum.');
  bak('uc · kurallar null: tum okuyucular varsayilanla calisir', true,
    (() => { try { return Number.isFinite(sakatlikOlasiligi(null, oyn('a'), null, 11).p)
      && Number.isFinite(kondisyonAl(null, 'a', null)) && kondisyonluKadro(null, [oyn('a')], null).length === 1; }
    catch (e) { return false; } })(), 'ayar(): "hicbir zaman undefined donmez".');

  /* DERINLIK 12 (26 Kas 2026): nuks suresi (elle: 2 x 1,3 = 2,6 -> zar 0,5 < 0,6 ise 3, 0,7 ise 2; pencere disi ve kat 1 zar cekmez) */
  { let cekildi = 0; const zar = x => () => { cekildi++; return x; }, A = { nuksSureKat: 1.3 };
    bak('nuks suresi: pencerede 2 hafta -> 3 (zar 0,5) ya da 2 (zar 0,7); 4 hafta -> 5 ya da 6', [nuksSuresi(2, 1, A, zar(0.5)), nuksSuresi(2, 1, A, zar(0.7)), nuksSuresi(4, 2, A, zar(0.1)), nuksSuresi(4, 2, A, zar(0.3))], [3, 2, 6, 5]);
    cekildi = 0; const d = [nuksSuresi(3, 0, A, zar(0)), nuksSuresi(3, 1, { nuksSureKat: 1 }, zar(0)), nuksSuresi(3, 1, {}, zar(0))];
    bak('nuks suresi: pencere disi, kat 1 ve kat yokken sure ayni ve zar CEKILMEZ (oteki sakatliklar bit ayni)', [d, cekildi], [[3, 3, 3], 0]);
    let top = 0; const r = uretec(tohumla('nuks-sure-sinama')); for (let i = 0; i < 4000; i++) top += nuksSuresi(2, 1, A, r);
    bak('nuks suresi: 4.000 cekimde ortalama 2 x 1,3 = 2,6 (+-0,03)', Math.abs(top / 4000 - 2.6) < 0.03, true, String(top / 4000)); }
  /* ANTRENMAN SAKATLIGI (22 Ara 2026): kapaliyken hic yok; acikken oynayan da yedek de sakatlanir; mac cekilisi bit ayni; sure kati isler. */
  { const antHafta = (ek, so, haftaSay, tohum) => { const L = ornekLig(4, 18); L.tohum = tohum || 'ant-sinama'; kondisyonDefteriHazirla(L); const y = [];
      for (let h = 1; h <= haftaSay; h++) { const r = haftaIsleYardimci(L, kural(ek, so), h); y.push(...((r && r.yeniSakatlar) || [])); } return y; };
    const kapali = antHafta({ antrenmanSakatlikOrani: 0 }, 0.18, 20), acik = antHafta({ antrenmanSakatlikOrani: 0 + 0.3 }, 0.18, 6);
    bak('antrenman · oran 0 iken 20 haftada antrenman sakatligi yok', 0, kapali.filter(s => s.antrenman).length, 'antrenmanSakatlikOrani 0 = kapali.');
    const ant = acik.filter(s => s.antrenman);
    bak('antrenman · acikken sebep "antrenmanda sakatlandı" ve gun 3 ten buyuk', true, ant.length > 0 && ant.every(s => s.sebep === 'antrenmanda sakatlandı' && s.gun > 3), String(ant.length));
    const L1 = ornekLig(4, 18); const onbir = new Set(ilkOnbir(L1.takimlar[0].kadro, 11).map(o => o.id).concat(ilkOnbir(L1.takimlar[1].kadro, 11).map(o => o.id)));
    bak('antrenman · macta oynayan da antrenmanda sakatlanabilir (yalniz yedek degil)', true, ant.some(s => onbir.has(s.id)) && ant.some(s => !onbir.has(s.id)), ant.length + ' vaka');
    const m0 = antHafta({ antrenmanSakatlikOrani: 0 }, 3, 1, 'ant-bit'), m1 = antHafta({ antrenmanSakatlikOrani: 0.3 }, 3, 1, 'ant-bit');
    bak('antrenman · ilk haftanin mac sakatliklari acik/kapali bit ayni (ayri tohum)', m0.filter(s => !s.antrenman).map(s => s.id + ':' + s.hafta).join(), m1.filter(s => !s.antrenman).map(s => s.id + ':' + s.hafta).join());
    const sifir = antHafta({ antrenmanSakatlikOrani: 0.3 }, 0, 6);
    bak('antrenman · sakatlik orani ayari 0 iken antrenmanda da kimse sakatlanmaz', 0, sifir.filter(s => s.antrenman).length, 'simulasyon.sakatlikOrani butun sakatliklari olcekler.');
    const kisa = antHafta({ antrenmanSakatlikOrani: 0.3, antrenmanSureKat: 0.3 }, 0.18, 6).filter(s => s.antrenman), uzun = antHafta({ antrenmanSakatlikOrani: 0.3, antrenmanSureKat: 1.5 }, 0.18, 6).filter(s => s.antrenman);
    const ort = l => l.reduce((x, s) => x + s.gun, 0) / Math.max(1, l.length);
    bak('antrenman · sure kati: 1,5 kat ile ortalama gun 0,3 kattakinden uzun', true, ort(uzun) > ort(kisa) * 2, ort(kisa).toFixed(1) + ' / ' + ort(uzun).toFixed(1)); }
  return { tumu: basarisiz === 0, gecti, basarisiz, satirlar };
}

/** Sinama icin sentetik lig — gercek havuza ihtiyac duymaz.
 *  @param {number} takimAdet @param {number} kadroAdet @returns {object} lig */
function ornekLig(takimAdet, kadroAdet) {
  const takimlar = [];
  for (let t = 0; t < takimAdet; t++) {
    const kadro = [];
    for (let i = 0; i < kadroAdet; i++) {
      const mevki = i === 0 ? 'KL' : (i < 5 ? 'STP' : (i < 10 ? 'OS' : 'SNT'));
      const iki = i < 10 ? '0' + i : String(i);
      kadro.push({
        id: 'T' + t + '-' + iki, ad: 'Oyuncu ' + t + '-' + i, mevki,
        yas: 20 + (i % 13), reyting: 60 + i, hucum: 60 + i, orta: 60 + i,
        defans: 60 + i, hiz: 60 + i, kaleci: i === 0 ? 70 : 20, deger: 5,
      });
    }
    takimlar.push({ id: 'T' + t, ad: 'Takım ' + t, kisa: 'T' + t,
      kadro, sabitOnbir: null });
  }
  return { sezon: 1, oynananHafta: 0, takimlar, sonuclar: [] };
}

/** Sinama icin bir haftayi isler: onbir kimliklerini kendisi uretir.
 *  @param {object} lig @param {object} kurallar @param {number} hafta
 *  @param {boolean} [ters] mac listesini ters sirada ver
 *  @returns {object} kondisyonHaftasiniIsle ciktisi */
function haftaIsleYardimci(lig, kurallar, hafta, ters, t0Kaydir) {
  const n = onbirKurali(kurallar);
  const maclar = [];
  const t = lig.takimlar;
  for (let i = 0; i + 1 < t.length; i += 2) {
    // Ikinci mac BILEREK eksik kadroyla oynanir: eski kodda bu, butun
    // ligin sakatlik bolenini kaydiriyordu.
    const az = i > 0 ? n - 3 : n;
    let evOnbirId = ilkOnbir(t[i].kadro, n).map(o => o.id);
    if (t0Kaydir && i === 0) {
      // T0 KENDI dizilisini degistiriyor: bir adam EKSIK cikiyor. Eksik
      // cikmak hem sahadaki sayiyi hem cekilis adedini degistirir; eski
      // PAYLASILAN akista bu, butun ligin sakatlarini kaydiriyordu
      // (olctum: paylasilan akis geri konunca bu sinama KALIYOR).
      evOnbirId = evOnbirId.slice(0, Math.max(1, n - 1));
    }
    maclar.push({
      hafta, ev: t[i].id, dep: t[i + 1].id,
      evOnbirId,
      depOnbirId: ilkOnbir(t[i + 1].kadro, az).map(o => o.id),
    });
  }
  if (!maclar.length) {
    maclar.push({ hafta, ev: t[0].id, dep: t[0].id,
      evOnbirId: ilkOnbir(t[0].kadro, n).map(o => o.id),
      depOnbirId: [] });
  }
  return kondisyonHaftasiniIsle(lig, kurallar,
    ters ? maclar.slice().reverse() : maclar);
}

/** Sinama yardimcisi: dort takimli ligde bir haftayi isleyip sakatlananlarin
 *  kimliklerini SIRALI metin olarak dondurur.
 *  SAKATLIK ORANI BILEREK 3 (gercekci degil): 0,18 ile dort takimli tek
 *  haftada cogu zaman HIC sakatlik cikmiyor ve sinama BOS iki metni
 *  karsilastirip "gecti" diyordu — yani hicbir sey olcmuyordu. Yuksek oranla
 *  her kosuda onlarca sakatlik cikiyor, sira bagimsizligi gercekten olculuyor.
 *  @param {number} hafta @param {boolean} ters mac sirasini tersle
 *  @param {boolean} [kadroTers] kadro dizilerini tersle
 *  @returns {string} */
function sakatIdleri(hafta, ters, kadroTers, t0Kaydir) {
  const kurallar = {
    kadro: { toplam: 15, ilkOnbir: 11 },
    simulasyon: { sakatlikOrani: 3 },
    kondisyon: Object.assign({}, VARSAYILAN_KONDISYON),
  };
  const lig = ornekLig(4, 15);
  // Tohum butun oyuncu kimliklerinden turedigi icin kadro sirasi tohumu
  // DEGISTIRMESIN diye defter once hazirlanir.
  kondisyonDefteriHazirla(lig);
  if (kadroTers) for (const t of lig.takimlar) t.kadro.reverse();
  const r = haftaIsleYardimci(lig, kurallar, hafta, ters, t0Kaydir);
  return r.yeniSakatlar.map(x => x.id).sort(kimlikSirasi).join(',');
}
