// TEKNIK DIREKTOR
//
// KULLANICININ KARARI (13 Kasim 2026):
//   "oyunculara basta kucuk bir para verilmeli, KULUP YONETICISI olacak,
//    kullanici TEKNIK DIREKTOR TUTMALI"
// Yani kullanici artik saha kenarindaki adam degil, kulubun baskani.
// Teknik direktoru TUTAR, MAASINI ODER, isine yaramazsa KOVAR.
//
// MAAS BUYUKLUGU UYDURMA DEGIL — Borussia Dortmund'un resmi yillik
// raporundan olculdu: kadro disi personel / profesyonel kadro maasi
//   67.125 / 201.171 = %33,4
// Yani kadro maasinin ucte biri, gercek futbolun UST siniri. Uc kademe
// bunun altinda duruyor: 0,10 · 0,20 · 0,33.
// Bizim sayilarimizla (haftalik maas 1,42): 0,142 / 0,284 / 0,468
// haftalik, sezonda 1,99 / 3,97 / 6,55.
// Pahali TD, 15 birimlik baslangic kasasinin **%44'unu** yer — gercek
// bir karar, otomatik tercih degil.
//
// TD NE YAPAR: antrenman gelisimini carpar (`antrenman.gelisimAdim`).
// Bu nokta motorda ZATEN vardi, TD oraya baglandi; yeni bir carpan yolu
// acilmadi. Kademeler 0,90 / 1,00 / 1,15.
// FIYAT-FAYDA (turetildi, OLCULMEDI): 14 hafta x 0,25 adim = en cok 3,5
// reyting; %15'i = 0,525. Fiyat egrisi 2^(rey/6) oldugu icin bu, 97,8'lik
// bir kadroda 2^(0,525/6) = +%6,2 → +6,1 birim deger. Pahali TD'nin sezon
// maliyeti 6,55. Yani ust kademe ancak teorik kazancin NEREDEYSE TAMAMI
// gerceklesirse kendini oder — gelisim potansiyele yaklastikca eridigi ve
// haftada yalniz 3 seans oldugu icin gercek kazanc daha az olacak.
// Bu bilincli: "pahali TD her zaman dogru" olmamali.
// `tdOlcumu()` bunu gercekten olcer.

import { uretec, tohumla } from './simulasyon.js?v=1797931339';
import { haftalikMaas, paraYaz } from './ekonomi.js?v=1797931339';
import { harcanabilirKasa } from './sezonprimi.js?v=1797931339';

/* KISA VADELI ETKI EKLENDI — 13 Kas 2026, OLCULEREK.

   NE YANLISTI: TD yalnizca `antrenman.gelisimAdim`i carpiyordu ve
   gelisim bir GENCLIK mekanigi (28 yas ustunde potansiyel bandi SIFIR).
   Olculdu: dort kademede de TD net ZARARDI — en iyi halde bile
   (genc kadro, ort. yas 16,5) hoca +1,55 deger uretip 0,55 maas yiyor,
   ama o deger nakde donerken 0,70 satis carpani ve %10 vergi yiyor.
   Yani TD tek sezonda ASLA kendini odemiyordu, yani "tut" dugmesi
   her zaman yanlis karardi. Bir secenek hep yanlissa o bir karar degil.

   COZUM: TD'ye motorda ZATEN VAR OLAN iki noktada kisa vadeli etki:
     `sakatlikKat`   -> kondisyon.js/sakatlikOlasiligi carpanlarina
     `toparlanmaEk`  -> haftalik dinlenme kazancina
   Yeni sistem yok, yeni carpan yolu yok; var olan iki carpana biniyor.
   TD yoksa 1 ve 0 doner, tek sayi degismez.

   BUYUKLUKLER: dinlenme kazanci 25, mac dususu 12 (kondisyon.js:66-67).
   Hocanin +3'u, bir haftalik dinlenmenin %12'si — hissedilir ama
   mac oynamanin yerini tutmaz. Sakatlik 0,88 = %12 daha az risk;
   antrenman seansinin riski artirdigi carpan 1,25, yani hoca onun
   yaklasik yarisini geri aliyor.
   OLCULDU 24 Kas 2026 aksam (olcut onceden sabit, ayar denenmedi; iki bagimsiz havuz x 105 sezon, eslesmis kopya, hocasiz fark 0;
   antrenman seansi YOK, yani gelisim etkisi bu olcumde yok): Buyuk hoca sakatlik -%10,8 ve -%13,6 · puan +0,15 +- 0,23 ve
   -0,01 +- 0,26 (olculebilir puan kazanci YOK). Cirak sakatlik +%4,9 ve +%5,2. DIKKAT: bu etki S-1 duzeltmesine (24 Kas aksam)
   kadar maca HIC ulasmiyordu; haftalik cekilis hocayi gormuyordu. */
import { potansiyel as potansiyelHesapla, gelisimProfili } from './gelisim.js?v=1797931339';

export const KADEMELER = [
  { kod: 'cirak',  ad: 'Çırak',      maasOrani: 0.10, gelisimKat: 0.90,
    sakatlikKat: 1.05, toparlanmaEk: 0, yargiHatasi: 0.12,
    aciklama: 'Ucuz. Gelişimi yavaşlatır, sakatlık riskini biraz artırır.' },
  { kod: 'usta',   ad: 'Usta',       maasOrani: 0.20, gelisimKat: 1.00,
    sakatlikKat: 0.96, toparlanmaEk: 1, yargiHatasi: 0.06,
    aciklama: 'Dengeli. Gelişime dokunmaz, sakatlığı biraz azaltır.' },
  { kod: 'hoca',   ad: 'Büyük hoca', maasOrani: 0.33, gelisimKat: 1.15,
    sakatlikKat: 0.88, toparlanmaEk: 3, yargiHatasi: 0.00,
    aciklama: 'Pahalı. Gelişimi hızlandırır, sakatlığı %12 azaltır, '
      + 'kondisyon toparlanmasını hızlandırır.' },
];

export const VARSAYILAN_TD = {
  acik: true,
  adaySayisi: 3,
  /* Kovma tazminati: kalan sezonun degil, SABIT iki haftalik maas.
     Neden sabit: sezonun kacinci haftasinda oldugumuza bagli bir tazminat
     "hafta 13'te kovmak bedava" gibi bir sömürü kapisi acardi. */
  kovmaHaftasi: 2,
};

export function tdAyari(kurallar) {
  return Object.assign({}, VARSAYILAN_TD, (kurallar && kurallar.td) || {});
}

export function kademe(kod) {
  return KADEMELER.find(k => k.kod === kod) || null;
}

/* ==========================================================================
   AD URETIMI — tohumlu, ayni sezonda ayni adaylar cikar.
   ========================================================================== */

const AD = ['Hakan', 'Serkan', 'Volkan', 'Tolga', 'Ümit', 'Bülent', 'Cengiz',
  'Fatih', 'Levent', 'Mesut', 'Okan', 'Rıdvan', 'Sinan', 'Tayfun', 'Yılmaz',
  'Zafer', 'Burak', 'Erdem', 'Gökhan', 'Hüseyin', 'İlhan', 'Kemal', 'Murat',
  'Necati', 'Oğuz', 'Polat', 'Selim', 'Tarık', 'Uğur', 'Vedat'];
const SOYAD = ['Aydın', 'Barut', 'Ceylan', 'Demirtaş', 'Eroğlu', 'Fidan',
  'Güneş', 'Hoca', 'Irmak', 'Kaplan', 'Löker', 'Mutlu', 'Nalbant', 'Okur',
  'Pamuk', 'Reis', 'Sarıca', 'Tuna', 'Ulaş', 'Varol', 'Yalçın', 'Zengin',
  'Akkaya', 'Bozkurt', 'Çelebi', 'Dalkıran', 'Ergin', 'Fırat', 'Gülsoy'];

/* GERCEK KISI ADI VERILMEZ (26 Kas 2026, olculdu): 30 x 29 = 870 birlesimin 4u havuzdaki gercek bir futbolcunun adi
   (veri/oyuncular.json, 50.034 ad). Bu adlar hoca adi olarak cikmaz; sinamasi rakip-hoca olcumunde havuza karsi. */
export const GERCEK_KISI = new Set(['Tolga Zengin', 'Burak Kaplan', 'Murat Ceylan', 'Oğuz Aydın']);
export const HOCA_AD_PARCALARI = { AD, SOYAD };

function adUret(rast, yasak) {
  for (let i = 0; i < 200; i++) {
    const a = AD[Math.floor(rast() * AD.length)] + ' '
      + SOYAD[Math.floor(rast() * SOYAD.length)];
    if (!yasak.has(a) && !GERCEK_KISI.has(a)) { yasak.add(a); return a; }
  }
  throw new Error('Teknik direktör adı üretilemedi.');
}

/** Rakip kulup hocasi adi (DERINLIK 15). KENDI tohumu (lig zarini cekmez); yasak kumesindeki ve gercek kisi adi verilmez.
 *  200 denemede bos ad cikmazsa sirayla ilk bos birlesim; hepsi doluysa null. Verilen ad yasak kumesine eklenir. */
export function hocaAdiUret(tohum, yasak) {
  const rast = uretec(tohumla(String(tohum)));
  try { return adUret(rast, yasak); } catch (e) { /* asagida sirayla */ }
  for (const x of AD) for (const y of SOYAD) { const a = x + ' ' + y; if (!yasak.has(a) && !GERCEK_KISI.has(a)) { yasak.add(a); return a; } }
  return null;
}

/* ==========================================================================
   ADAYLAR
   ========================================================================== */

/**
 * Bir takim icin aday listesi uretir. TOHUMLU: ayni sezon + ayni takim
 * + ayni hafta = ayni adaylar. Kullanici sayfayi yenileyince liste
 * degismez (yoksa "yenile yenile iyi hoca cikana kadar bekle" somurusu).
 *
 * @returns {Array<{ad, kademe, kademeAdi, haftalikMaas, sezonMaliyeti, gelisimKat}>}
 */
export function adaylar(lig, takimId, kurallar) {
  const a = tdAyari(kurallar);
  if (!a.acik) return [];
  const t = (lig.takimlar || []).find(x => x.id === takimId);
  if (!t) return [];
  const ek = (kurallar && kurallar.ekonomi) || {};
  const maas = haftalikMaas(t.kadro, ek);
  const toplamHafta = (lig.fikstur || []).length || 14;

  const rast = uretec(tohumla('td|' + (lig.sezon || '') + '|' + takimId));
  const yasak = new Set();
  const liste = [];
  for (let i = 0; i < a.adaySayisi; i++) {
    /* Her kademeden EN AZ BIR aday olsun ki secim gercekten secim olsun;
       uc adayda ucu de farkli kademe. Fazlasi rastgele dagitilir. */
    const k = KADEMELER[i % KADEMELER.length];
    const haftalik = Math.round(maas * k.maasOrani * 1000) / 1000;
    liste.push({
      ad: adUret(rast, yasak),
      kademe: k.kod,
      kademeAdi: k.ad,
      aciklama: k.aciklama,
      haftalikMaas: haftalik,
      sezonMaliyeti: Math.round(haftalik * toplamHafta * 100) / 100,
      gelisimKat: k.gelisimKat,
      sakatlikKat: k.sakatlikKat,
      toparlanmaEk: k.toparlanmaEk,
      yargiHatasi: k.yargiHatasi,
    });
  }
  return liste;
}

/* ==========================================================================
   TUTMA / KOVMA
   ========================================================================== */

/**
 * Teknik direktor tutar. Kasa yetmiyorsa SESSIZ KALMAZ, reddeder.
 * @returns {{tamam:boolean, sebep?:string, td?:object}}
 */
export function tdTut(lig, takimId, adayAdi, kurallar) {
  const a = tdAyari(kurallar);
  if (!a.acik) return { tamam: false, sebep: 'Teknik direktör kapalı.' };
  const t = (lig.takimlar || []).find(x => x.id === takimId);
  if (!t) return { tamam: false, sebep: 'Takım bulunamadı.' };
  const liste = adaylar(lig, takimId, kurallar);
  const aday = liste.find(x => x.ad === adayAdi);
  if (!aday) return { tamam: false, sebep: 'Aday listede yok.' };

  /* Mevcut TD varsa once KOVULMALI — sessizce degistirmek tazminati
     atlatirdi. Kullanici ne odeyecegini bilerek karar versin. */
  if (t.td) {
    return { tamam: false, sebep: 'Önce ' + t.td.ad + ' ile yollarını ayırmalısın.' };
  }
  const kasa = harcanabilirKasa(lig, t);   // Ö-23: sezon primi blokaji dusulur
  if (aday.haftalikMaas > kasa) {
    return { tamam: false,
      /* TURKCE PARA BICIMI (24 Kas 2026): toFixed nokta birakiyordu ve birim yoktu. */
      sebep: 'Kasanda ' + paraYaz(kasa, (kurallar || {}).ekonomi) + ' var; ' + aday.ad
        + ' haftada ' + paraYaz(aday.haftalikMaas, (kurallar || {}).ekonomi) + ' istiyor.' };
  }
  const kdm = kademe(aday.kademe) || {};
  t.td = {
    ad: aday.ad, kademe: aday.kademe, kademeAdi: aday.kademeAdi,
    haftalikMaas: aday.haftalikMaas, gelisimKat: aday.gelisimKat,
    sakatlikKat: Number(kdm.sakatlikKat) || 1,
    toparlanmaEk: Number(kdm.toparlanmaEk) || 0,
    yargiHatasi: Number(kdm.yargiHatasi) || 0,
    baslamaHaftasi: Number(lig.oynananHafta) || 0,
  };
  return { tamam: true, td: t.td };
}

/**
 * Teknik direktoru kovar. Tazminat SABIT iki haftalik maas.
 * @returns {{tamam:boolean, sebep?:string, tazminat?:number}}
 */
export function tdKov(lig, takimId, kurallar) {
  const a = tdAyari(kurallar);
  const t = (lig.takimlar || []).find(x => x.id === takimId);
  if (!t) return { tamam: false, sebep: 'Takım bulunamadı.' };
  if (!t.td) return { tamam: false, sebep: 'Teknik direktörün yok.' };
  const tazminat = Math.round(t.td.haftalikMaas * (Number(a.kovmaHaftasi) || 0) * 1000) / 1000;
  const kasa = harcanabilirKasa(lig, t);   // Ö-23 (OLCULDU: 9u bloke 10 kasadan 4 tazminat odenebiliyordu)
  if (tazminat > kasa) {
    return { tamam: false, tazminat,
      sebep: 'Tazminat ' + paraYaz(tazminat, (kurallar || {}).ekonomi) + ', harcanabilir kasan ' + paraYaz(kasa, (kurallar || {}).ekonomi) + '. Kovamazsın.' };
  }
  const giden = t.td.ad;
  t.kasa = Math.round(((Number(t.kasa) || 0) - tazminat) * 1000) / 1000;
  delete t.td;
  return { tamam: true, tazminat, giden };
}

/* ==========================================================================
   ETKI ve MALIYET
   ========================================================================== */

/** Takimin antrenman gelisim carpani. TD yoksa 1 — yani hicbir sey degismez. */
export function tdGelisimKati(takim) {
  const td = takim && takim.td;
  if (!td) return 1;
  const k = Number(td.gelisimKat);
  return Number.isFinite(k) && k > 0 ? k : 1;
}

/** Takimin sakatlik carpani. TD yoksa 1 — hicbir sey degismez. */
export function tdSakatlikKati(takim) {
  const td = takim && takim.td;
  const k = td && Number(td.sakatlikKat);
  return Number.isFinite(k) && k > 0 ? k : 1;
}

/** Takimin haftalik ek toparlanmasi. TD yoksa 0. */
export function tdToparlanmaEki(takim) {
  const td = takim && takim.td;
  const k = td && Number(td.toparlanmaEk);
  return Number.isFinite(k) ? k : 0;
}

/**
 * TD'nin OYUNCU DEGERLENDIRME HATASI. 0 = kusursuz yargi.
 *
 * DUZELTME (24 Kas 2026 aksam): asagidaki '-%12, olculdu' cumlesi sakatlikOlasiligi() islevi icin dogruydu (EKRAN), ama
 * haftalik cekilis sahte lig kullandigi icin hocayi gormuyordu; etki maca S-1 ile ulasti.
 * NEDEN BU EKLENDI (olculdu 13 Kas 2026): TD'nin sakatlik ve toparlanma
 * etkileri DOGRU calisiyordu (sakatlik olasiligi -%12, olculdu) ama
 * sezon sonucuna hic yansimiyordu: dort kademede de puan 13, sira 8.
 * Sebep aritmetik -- taban sakatlik olasiligi haftada %1,3, sezonda
 * beklenen sakatlik 2,7; bunun %12'si 0,3 sakatlik, tek kosuda gorunmez.
 * Carpani buyutmek cozum degil, buyuklugu uydurmak olurdu.
 * TD'nin HER MAC isleyen bir etkisi olmaliydi.
 *
 * COZUM: TD ilk 11'i kurarken oyuncunun etkinligini ne kadar DOGRU
 * olctugu. Kotu hoca yanlis 11'i kurar -- gercek futbolda da hocanin
 * en gorunur isi budur. Hata TOHUMLU: ayni hafta ayni karar, yani
 * "yenile yenile iyi 11 cikana kadar bekle" somurusu yok.
 * Kullanici KENDI 11'ini dizdiyse bu hic calismaz; TD yalniz BOS
 * birakilan yuvalari doldurur. Kontrol kullanicidan ALINMAZ.
 */
export const TD_YOK_YARGI_HATASI = 0.15;

export function tdYargiHatasi(takim) {
  const td = takim && takim.td;
  const h = td && Number(td.yargiHatasi);
  if (Number.isFinite(h) && h >= 0) return h;
  /* TD YOKSA EN KOTU YARGI — ilk olcumde bunu kacirdim ve kendi
     tasarim hatami urettim: TD yokken hata 0 donuyordu, yani hoca
     tutmayan takim KUSURSUZ yargiya sahip oluyordu.
     Olculdu: "TD yok" 13 puan, "buyuk hoca" 13 puan — ikisi ayni,
     ustelik hoca 6,79 maas yiyordu. Yani hoca tutmak hep yanlis karar
     kaliyordu, duzeltmek istedigim sorunun ta kendisi.
     Merdiven artik dogru: TD yok 0,15 > Cirak 0,12 > Usta 0,06 >
     Buyuk hoca 0,00. Hoca tutmak HER ZAMAN yargiyi duzeltir; ne kadar
     duzelttigi ne kadar odedigine bagli. */
  return TD_YOK_YARGI_HATASI;
}

/**
 * POTANSIYEL TAHMINI — antrenor PRIM vermez, TAHMIN verir.
 *
 * ARASTIRMA BULGUSU (EA FC 27): antrenorler artik nitelik primi
 * VERMIYOR; antrenorun kalitesi yalnizca potansiyel TAHMININI ne kadar
 * dogru okudugunu belirliyor. Kotu antrenor sana YANLIS tavan
 * gosteriyor.
 *
 * Bizde `yargiHatasi` ZATEN vardi (TD yok 0,15 > Cirak 0,12 >
 * Usta 0,06 > Buyuk hoca 0,00) ama yalniz kadro seciminde
 * kullaniliyordu. Burada ikinci ise kosuluyor — YENI bir carpan yolu
 * acilmiyor, var olan sayi okunuyor.
 *
 * NEDEN ARALIK, NEDEN TEK SAYI DEGIL: tek sayi gostermek yalan olur;
 * oyuncu ona kesinmis gibi guvenir. Aralik belirsizligin KENDISINI
 * gosterir. Gercek deger HER ZAMAN araligin icindedir (kayma yari
 * genisligin yarisini gecemez) — yani ekran yanlis soylemez, yalniz
 * NE KADAR BILDIGINI soyler.
 *
 * TOHUMLU: ayni oyuncu + ayni antrenor her zaman ayni tahmini verir.
 * Yoksa her cizimde sayi oynar ve kullanici motora guvenmez.
 *
 * @returns {{alt:number, ust:number, kesin:boolean, hata:number, genislik:number}}
 */
export function potansiyelTahmini(oyuncu, kurallar, takim) {
  let gercek = Number(oyuncu && oyuncu.potansiyel);
  if (!Number.isFinite(gercek)) {
    try { gercek = Number(potansiyelHesapla(oyuncu, kurallar)); }
    catch (e) { gercek = NaN; }
  }
  if (!Number.isFinite(gercek)) {
    return { alt: NaN, ust: NaN, kesin: false, hata: 1, genislik: NaN };
  }
  const hata = tdYargiHatasi(takim);
  if (!(hata > 0)) {
    return { alt: gercek, ust: gercek, kesin: true, hata: 0, genislik: 0 };
  }
  /* 0,15 -> +/-6 puan · 0,12 -> +/-4,8 · 0,06 -> +/-2,4. TASARIM SECIMI. */
  const yari = hata * 40;
  const tdKimlik = (takim && takim.td && (takim.td.kod || takim.td.kademe)) || 'tdyok';
  const r = uretec(tohumla('tahmin|' + String(oyuncu && oyuncu.id) + '|' + tdKimlik))();
  const kayma = (r * 2 - 1) * yari * 0.5;   // merkez kayar, ama taşmaz
  /* KUSUR, OLCULDU 13 Kas 2026: sinir konmadigi icin 90 reytingli
     oyuncuda tahmin "90,3 - 102,3" cikti. Reyting tavani 94; 102
     IMKANSIZ bir sayi ve ekranda durmasi motoru guvenilmez yapar.
     Ust sinir reyting tavanina, alt sinir oyuncunun MEVCUT reytingine
     kirpilir (tavan bugunkunden dusuk olamaz).
     Kirpma "gercek deger her zaman aralikta" ozelligini BOZMAZ:
     gercek potansiyel zaten bu iki sinirin arasindadir. */
  const g = (kurallar && kurallar.gelisim) || {};
  const ustSinir = Number(g.reytingTavan) || 94;
  const simdiki = Number(oyuncu && oyuncu.reyting);
  const altSinir = Number.isFinite(simdiki) ? simdiki : 0;
  /* P-6 (25 Kas): tahmin ondalikli yazilmaz (5.004 oyuncunun yuzde 89unda '83,2 - 89,0' sahte kesinlikti). Alt asagi, ust yukari: gercek deger hep araligin icinde. */
  /* G-10 (25 Kas 2026, OLCULDU 4.609 oyuncu): alt sinir bugunku reytinge kirpilirken ust yari ACIK kaliyordu. Hocasiz 30+ yasta kalan gelisim 0,00
     iken aralik 6,5 puan genis ve ortasi gercegin 3,2 puan ustundeydi. Alt kirpilinca ust da kalan paya gore daralir: ortanin sapmasi her yasta
     en cok 0,5; gercek hep icinde; genc oyuncuda aralik eskisi gibi genis (hoca farki durur). */
  const alt0 = gercek + kayma - yari, altK = Math.max(altSinir, alt0);
  const r2 = uretec(tohumla('tahmin2|' + String(oyuncu && oyuncu.id) + '|' + tdKimlik))();
  const ust0 = altK > alt0 ? gercek + Math.min(yari + kayma, Math.max(0, gercek - altK) * (0.5 + 0.6 * r2)) : gercek + kayma + yari;
  const y1 = Math.floor(altK + 1e-9);
  const y2 = Math.ceil(Math.min(ustSinir, ust0) - 1e-9);
  return { alt: y1, ust: y2, kesin: y1 === y2, hata: hata,
    genislik: Math.round((y2 - y1) * 10) / 10 };
}

/**
 * GELISIM PROFILI de antrenorun bilgisine baglidir.
 *
 * Potansiyel gibi: kotu hoca oyuncunun nasil bir egri izleyecegini
 * OKUYAMAZ. Profil YANLIS soylenmez — ya dogru soylenir ya da
 * "henuz belli degil" denir. Yanlis profil soylemek kullaniciyi
 * aldatmak olurdu; bilmedigini soylemek durust.
 *
 * Esik 0,06: Usta ve Buyuk hoca okur, Cirak ve hocasiz okuyamaz.
 * TASARIM SECIMI.
 */
export function profilYazisi(oyuncu, takim) {
  let pr = null;
  try { pr = gelisimProfili(oyuncu); } catch (e) { pr = null; }
  if (!pr) return '';
  return tdYargiHatasi(takim) <= 0.06 ? pr.ad : 'henüz belli değil';
}

/** Profilin aciklamasi — yalniz okunabiliyorsa doner. */
export function profilAciklamasi(oyuncu, takim) {
  if (tdYargiHatasi(takim) > 0.06) return '';
  try { return gelisimProfili(oyuncu).aciklama || ''; } catch (e) { return ''; }
}

/** Ekranda gosterilecek metin. Kesinse tek sayi, degilse aralik. */
export function potansiyelYazisi(oyuncu, kurallar, takim) {
  const t = potansiyelTahmini(oyuncu, kurallar, takim);
  if (!Number.isFinite(t.alt)) return 'bilinmiyor';
  const bic = x => String(Math.round(x));
  return t.kesin ? bic(t.alt) : bic(t.alt) + ' - ' + bic(t.ust);
}

/** Takimin haftalik TD maasi. TD yoksa 0. */
export function tdMaasi(takim) {
  const td = takim && takim.td;
  if (!td) return 0;
  return Number(td.haftalikMaas) || 0;
}

/** Ekran icin dokum. */
export function tdDokumu(lig, takimId, kurallar) {
  const t = (lig.takimlar || []).find(x => x.id === takimId);
  if (!t) return null;
  const a = tdAyari(kurallar);
  const ek = (kurallar && kurallar.ekonomi) || {};
  const maas = haftalikMaas(t.kadro, ek);
  const toplamHafta = (lig.fikstur || []).length || 14;
  return {
    acik: a.acik,
    td: t.td || null,
    kasa: Number(t.kasa) || 0,
    kadroMaasi: Math.round(maas * 1000) / 1000,
    tazminat: t.td
      ? Math.round(t.td.haftalikMaas * (Number(a.kovmaHaftasi) || 0) * 1000) / 1000
      : 0,
    kalanHafta: Math.max(0, toplamHafta - (Number(lig.oynananHafta) || 0)),
    adaylar: t.td ? [] : adaylar(lig, takimId, kurallar),
  };
}

/* ==========================================================================
   SINAMA
   ========================================================================== */

export function tdSinamasi(kurallar) {
  const sonuc = [];
  const ok = (ad, kosul, ayrinti) => sonuc.push({ ad, gecti: !!kosul, ayrinti });
  const ku = kurallar || {};

  const oyuncu = i => ({ id: 'p' + i, ad: 'O' + i, mevki: 'OS', yas: 24,
    reyting: 70, potansiyel: 80, hucum: 60, orta: 70, defans: 55,
    kaleci: 10, hiz: 64, deger: 5 });
  const yeniLig = () => ({
    sezon: '2026-27', oynananHafta: 0,
    fikstur: Array.from({ length: 14 }, (_, i) => ({ hafta: i + 1, maclar: [] })),
    takimlar: [{ id: 'ben', ad: 'Benim', kasa: 20,
      kadro: Array.from({ length: 15 }, (_, i) => oyuncu(i)) }],
  });

  // 1) Adaylar
  const lig = yeniLig();
  const liste = adaylar(lig, 'ben', ku);
  ok('üç aday üretildi', liste.length === 3, liste.length + '');
  ok('üç aday üç AYRI kademeden',
    new Set(liste.map(x => x.kademe)).size === 3,
    liste.map(x => x.kademe).join(','));
  ok('adlar benzersiz', new Set(liste.map(x => x.ad)).size === 3,
    liste.map(x => x.ad).join(' · '));

  // 2) Tohumlu: ayni lig ayni adaylar
  const liste2 = adaylar(yeniLig(), 'ben', ku);
  ok('aday listesi tohumlu (yenileyince değişmez)',
    liste.map(x => x.ad).join('|') === liste2.map(x => x.ad).join('|'));

  // 3) Maas buyuklukleri
  const kadroMaasi = haftalikMaas(lig.takimlar[0].kadro, ku.ekonomi || {});
  const hoca = liste.find(x => x.kademe === 'hoca');
  ok('büyük hoca maaşı kadro maaşının %33ü',
    Math.abs(hoca.haftalikMaas - kadroMaasi * 0.33) < 0.002,
    hoca.haftalikMaas + ' / ' + (kadroMaasi * 0.33).toFixed(3));
  ok('sezon maliyeti 14 hafta',
    Math.abs(hoca.sezonMaliyeti - hoca.haftalikMaas * 14) < 0.02,
    hoca.sezonMaliyeti + '');

  // 4) Tutma
  const r1 = tdTut(lig, 'ben', hoca.ad, ku);
  ok('TD tutuldu', r1.tamam, r1.sebep || '');
  ok('gelişim çarpanı 1,15', tdGelisimKati(lig.takimlar[0]) === 1.15,
    tdGelisimKati(lig.takimlar[0]) + '');
  ok('TD maaşı okunuyor', tdMaasi(lig.takimlar[0]) === hoca.haftalikMaas);

  // 5) Ikinci TD tutulamaz
  const r2 = tdTut(lig, 'ben', liste[0].ad, ku);
  ok('ikinci TD doğrudan tutulamaz', !r2.tamam && /yollarını ayırmalısın/.test(r2.sebep || ''),
    r2.sebep || '');

  // 6) Kovma ve tazminat
  const kasaOnce = lig.takimlar[0].kasa;
  const r3 = tdKov(lig, 'ben', ku);
  ok('TD kovuldu', r3.tamam, r3.sebep || '');
  ok('tazminat iki haftalık maaş',
    Math.abs(r3.tazminat - hoca.haftalikMaas * 2) < 0.002, r3.tazminat + '');
  ok('kasa tazminat kadar düştü',
    Math.abs((kasaOnce - lig.takimlar[0].kasa) - r3.tazminat) < 0.002,
    (kasaOnce - lig.takimlar[0].kasa).toFixed(3));
  ok('TD yokken çarpan 1', tdGelisimKati(lig.takimlar[0]) === 1);

  // 7) Kasa yetmezse tutulamaz
  const fakir = yeniLig();
  fakir.takimlar[0].kasa = 0.01;
  const r4 = tdTut(fakir, 'ben', adaylar(fakir, 'ben', ku).find(x => x.kademe === 'hoca').ad, ku);
  ok('kasa yetmezse TD tutulamaz', !r4.tamam && /istiyor/.test(r4.sebep || ''),
    r4.sebep || '');

  // 8) Kovma parasi yoksa kovamaz
  const sikisik = yeniLig();
  tdTut(sikisik, 'ben', adaylar(sikisik, 'ben', ku).find(x => x.kademe === 'hoca').ad, ku);
  sikisik.takimlar[0].kasa = 0.01;
  const r5 = tdKov(sikisik, 'ben', ku);
  ok('tazminat yoksa kovulamaz', !r5.tamam && /Kovamazsın/.test(r5.sebep || ''),
    r5.sebep || '');

  // 9) Dokum
  const d = tdDokumu(yeniLig(), 'ben', ku);
  ok('dökümde TD yokken aday listesi var', d && d.adaylar.length === 3);
  ok('dökümde kalan hafta doğru', d && d.kalanHafta === 14, d ? d.kalanHafta + '' : '');

  /* G-10: araligin ortasi gercege yakin, gercek hep icinde, gelisimi bitmis oyuncuda tek sayi */
  { const g10 = { gelisim: { reytingTavan: 94 } }; let dis = 0; const sap = {};
    for (let i = 0; i < 1200; i++) { const kalan = [0, 0, .4, 1.6, 4.5, 8][i % 6], rt = 62 + i % 20, t = potansiyelTahmini({ id: 'g10-' + i, reyting: rt, potansiyel: rt + kalan, yas: 25 }, g10, null); if (t.alt > rt + kalan + 1e-9 || t.ust < rt + kalan - 1e-9) dis++; const q = sap[kalan] = sap[kalan] || [0, 0]; q[0] += (t.alt + t.ust) / 2 - rt - kalan; q[1]++; }
    const en = Object.entries(sap).map(([k, q]) => [k, Math.round(q[0] / q[1] * 100) / 100]);
    ok('G-10 aralığın ortası her kalan gelişimde en çok 0,6 sapar, gerçek hep içinde', dis === 0 && en.every(x => Math.abs(x[1]) <= .6), JSON.stringify([dis, en]));
    const z = potansiyelTahmini({ id: 'g10-son', reyting: 80, potansiyel: 80, yas: 33 }, g10, null); ok('G-10 gelişimi bitmiş oyuncuda tek sayı', z.alt === 80 && z.ust === 80 && z.kesin); }

  return { toplam: sonuc.length, gecen: sonuc.filter(x => x.gecti).length, sonuc };
}
