// YAS EGRISI, GELISIM, YASLANMA
//
// Bu dosya ne yapar: sezon bitince her oyuncunun yasini bir artirir ve
// reytingini YAS EGRISINE gore degistirir. Genc oyuncu gelisir, yaslisi
// erir. Oynama suresi gelisimi hizlandirir; oynatilmayan gencin iyi
// yillari geri gelmez. Her oyuncunun bir POTANSIYELI vardir; havuzda
// yazili DEGILDIR, oyuncunun id'sinden TOHUMLU uretilir, boylece ayni
// oyuncu her ligde ayni potansiyele sahip olur.
//
// NEDEN GEREKLI: "Genc kadro" draft stratejisi, oyuncular yaslanmadigi
// ve gelismedigi icin hicbir sey kazandirmiyordu — stratejinin yarisi
// yoktu. belge/FARK-VE-KARAR.md 4. madde 5: "Yas egrisi ve gelisim.
// Zirve ~24 (23-28), 25-29'dan sonra dusus."
//
// RASTGELELIK TOHUMLU. Math.random() KULLANILMAZ. Ayni oyuncu, ayni
// sezon numarasi -> ayni sonuc. simulasyon.js'teki uretec/tohumla ayni.
//
// ============================================================
// SAYILAR NEREDEN GELDI
// ============================================================
// Havuzun kendisi (veri/oyuncular.json, 19.106 oyuncu) OLCULDU. Yas
// basina reyting kesiti alindi ve p75/p85/p88/p92/p95 yuzdeliklerinin
// ortalamasi yola cevrildi (tek yuzdelik cok gurultuluydu):
//
//   yas  18     19     20     21     22     23     24     25     26
//        67,00  69,80  71,60  75,40  75,80  79,60  80,80  80,60  80,20
//   yas  27     28     29     30     31     32     33     34     35     36
//        80,20  79,40  79,20  78,20  77,00  77,20  76,00  75,60  75,00  72,60
//
// Asagidaki egri bu yola oturtuldu. Dogrulama (Python aynasi ile):
//   18->24 OLCULEN +13,80 · EGRI +13,50
//   19->24 OLCULEN +11,00 · EGRI +10,60
//   28->32 OLCULEN  -2,20 · EGRI  -2,10
//   28->36 OLCULEN  -6,80 · EGRI  -7,40
// Yani egri havuzun kendi olcumune +-0,8 puan icinde oturuyor.
//
// TEK UYUSMAZLIK, durustce: 24->28 araliginda havuz kesiti -1,40 derken
// egri +1,40 diyor. Sebep: egrinin 24-26 arasindaki kucuk artilari SADECE
// potansiyelinin altinda kalmis oyuncuya isler (asagidaki "fren"). Tavanina
// oturmus oyuncu 24-27 arasinda sabit kalir, 28'den sonra erimeye baslar —
// arastirmanin dedigi "zirve ~24, aralik 23-28" boyle cikiyor.
//
// KESITIN SINIRI (bunu bilerek yaziyorum): yas-reyting kesiti SAG KALIM
// YANLISI tasir. Kotu bir 30 yasindaki futbolu birakir ve havuzdan dusar,
// yani hayatta kalanlarin kesiti gercek bireysel dususten DAHA YUMUSAK
// gorunur. Bu yuzden `yaslanmaCarpani` ayri bir kural olarak duruyor:
// 1 = havuzun olctugu dusus, 1,5 = yarisi kadar daha dik. Hangisinin
// dogru oldugu OLCULMEDI.

import { oynananDk, oynayanlar } from './mac-oynayan.js?v=1797972897';
import { uretec, tohumla } from './simulasyon.js?v=1797972897';

/**
 * GELISIM KURALLARI — hicbir sayi koda gomulu degil, hepsi burada.
 * kurallar.js'e `gelisim: VARSAYILAN_GELISIM` olarak eklenecek
 * (bkz. bu dosyanin sonundaki YAMA notu).
 */
export const VARSAYILAN_GELISIM = {
  acik: true,

  // --- YAS EGRISI ---------------------------------------------------
  // [yas, o sezonun sonunda reytinge eklenecek HAM puan]
  // Ara yaslar dogrusal ara degerle bulunur (ondalik yas gelirse).
  // 15-17 arasi OLCULMEDI: havuzda 15 yasinda 1, 16'da 42, 17'de 215
  // oyuncu var — tahmin, egrinin devami olarak uzatildi.
  egri: [
    [15,  3.30], [16,  3.10], [17,  3.00], [18,  2.90], [19,  2.70],
    [20,  2.50], [21,  2.20], [22,  1.80], [23,  1.40], [24,  0.90],
    [25,  0.40], [26,  0.10], [27,  0.00], [28, -0.30], [29, -0.40],
    [30, -0.60], [31, -0.80], [32, -1.00], [33, -1.20], [34, -1.40],
    [35, -1.70], [36, -2.00], [37, -2.30], [38, -2.60], [39, -3.00],
    [40, -3.40],
  ],
  // Butun egriyi olcekler: 1,2 = herkes %20 daha hizli gelisir ve
  // potansiyel bandi da %20 buyur (ikisi ayni tablodan geldigi icin
  // tutarli kalir). 1 = havuza oturtulmus hali.
  egriCarpan: 1.0,
  // SADECE eksi degerleri olcekler. Kesit olcumu sag kalim yanlisi
  // tasidigi icin gercek dusus daha dik olabilir. OLCULMEDI.
  yaslanmaCarpani: 1.0,
  // Kaleci egriyi bu kadar yil GEC yasar: 19 yasindaki kaleci 17
  // yasindaki saha oyuncusu gibi gelisir, 34'unde 32 gibi erir.
  // Kalecilerin daha gec zirve yaptigi futbolun bilinen bir gozlemi,
  // ama bu projede OLCULMEDI. 0 yazilirsa kaleci ayrimi kapanir.
  kaleciYasKaymasi: 3,
  // NE YANLISTI: bu kayma POTANSIYEL BANDINA da giriyordu. Bant
  // "bu yastan sonra egrinin verebilecegi toplam puan" oldugu icin
  // kaleci 3 yil daha fazla arti egri topluyordu: 18 yasinda bant
  // saha 14,90 · kaleci 24,30 (OLCULDU, Python aynasi + havuzun 19.106
  // oyuncusu). 20 yas / 80 reyting / r=0,90'da potansiyel saha 87,9 ·
  // kaleci 94,0 (tavan). Havuzun U23'unde ortalama potansiyel kazanci
  // saha +3,08 · kaleci +6,52 puan = 2,12 KAT. fiyat() egrisi 6
  // reytingde ikiye katlandigi icin bu, tek bir mevkide bedava yildiz
  // ve "en genc iyi kaleciyi al" baskin stratejisi demekti.
  // NEDEN BOYLE DUZELTILDI: OLCULMEMIS bir sayinin ligi tek
  // tiplestirmesine izin verilmez (olculmus gercek 4 ve 5). Kayma
  // artik SADECE yillik egride isler — kaleci gec zirve yapmaya devam
  // eder — ama toplam bandi saha oyuncusuyla ESITTIR.
  // true yazan eski davranisi geri alir (ve yukaridaki 2,12 kati da).
  kaleciKaymasiBanda: false,

  // --- OYNAMA SURESI ------------------------------------------------
  // Hic oynamayan oyuncu egrinin bu kadarini alir. 0,15 OLCULMEDI
  // (bir tercih), ama sonucu olculdu: 19/70 iyi bir yetenek (r=0,75)
  // 10 sezonda tam oynarsa 77,2 · hic oynamazsa 71,5 oluyor —
  // 5,7 reyting = fiyatta yaklasik iki kat fark.
  oynamaTabani: 0.15,
  // Oynama suresi OLCULEMEZSE kullanilir ve sonuc 'tahmin' isaretlenir.
  // Olcum, lig.sonuclar icindeki onbir id listelerinden gelir; o
  // listeler yoksa (eski kayitlar) burasi devreye girer.
  oynamaVarsayilani: 0.70,
  // Dusus oynama suresinden ETKILENMEZ: yedek kalan 34'luk de erir.
  // Gercekte az oynayan yaslinin dususu biraz yavas olabilir, OLCULMEDI.
  oynamaDususeEtkisi: false,

  // --- POTANSIYEL ---------------------------------------------------
  // Potansiyel = bugunku reyting + (yasinin geri kalaninda egrinin
  // verebilecegi EN COK puan) x (0..1 tohumlu yetenek payi).
  // Bant egrinin KENDISINDEN cikiyor; boylece ekranda yazan potansiyel
  // gercekten ULASILABILIR bir sayi oluyor. (Ilk tasarimda bant ayri
  // bir egimden geliyordu ve 19/70 oyuncuya 88 potansiyel yaziyordu
  // ama en iyi durumda 82,3'e cikiyordu — tam da kacindigimiz sessiz
  // yanlis sayi. Bant egriye baglanarak kapatildi.)
  // Yetenek payi = r^sapmaEgimi, r oyuncu id'sinden tohumlu [0,1).
  // Egim 1,6 -> ortalama pay 0,385, medyan 0,330: cogu genc vasat,
  // azi patlar. Bu bir TERCIH, yetenek dagiliminin gercek sekli
  // OLCULMEDI.
  sapmaEgimi: 1.6,
  // Tavana yaklasirken gelisim yavaslar: fren = (potansiyel-reyting)/3,
  // 0 ile 1 arasina kirpilir. 3 secildi cunku daha genis bant (6)
  // oyuncuyu potansiyelinin 2-3 puan altinda birakiyordu, yani ekranda
  // yazan potansiyel yine ulasilmaz oluyordu.
  // DUZELTME: burada "3 ile tam oynayan oyuncu potansiyelinin
  // %93-100'une ulasiyor (olculdu)" yaziyordu; bu sayi YANLISTI.
  // YENIDEN OLCTUM (tarayicida, havuzun 19.106 oyuncusu, bosluk >= 1
  // puan olan U23 saha oyuncularini 27 yasina kadar TAM oynatarak,
  // n = 4644): oran medyan 0,964 · p05 0,669 · p01 0,591. Mutlak olarak
  // ULASILAMAYAN puan: medyan 0,15 · p95 0,84 · en kotu 1,99.
  // Yani ekranda yazan potansiyel, kucuk bir azinlik icin 2 puana kadar
  // ulasilamaz olabiliyor — dosyanin kendi kacindigi sinifin kucugu.
  // Kalecide tablo temiz (p05 0,989 · medyan 1,000).
  // KARAR: frenBandi 3'te KALIYOR (motor, ekrandaki yaziya gore
  // egilmez); gelisimDokumu'nun `bosluk` alani bu yuzden bir UST
  // SINIRDIR, "kesin ulasir" degil.
  frenBandi: 3,
  // Reyting bu araligin disina cikmaz. Tavan 94 OLCULDU: havuzdaki en
  // yuksek reyting 94. Taban 45 tahmin (havuzun en kucugu 51).
  reytingTavan: 94,
  reytingTaban: 45,

  // --- YILLIK SAPMA -------------------------------------------------
  // O sezonun degisiminin yuzde kaci kadar tohumlu gurultu. CARPAN
  // olarak uygulanir (toplama DEGIL): tavanina oturmus oyuncu sifir
  // degisim x gurultu = sifir alir, yani gurultu kimseyi potansiyelinin
  // uzerine tasimaz ve tavanda tek yonlu asagi kayma olusmaz.
  // 0,35 OLCULMEDI.
  yillikSapmaOrani: 0.35,

  // --- OZELLIKLER ---------------------------------------------------
  // Reyting degisince hucum/orta/defans/kaleci AYNI kadar degisir.
  // ZORUNLU: simulasyon.js takimGucu() reytinge degil bu alanlara
  // bakiyor. Sadece reyting guncellenirse ekranda oyuncu gelisir ama
  // sahada hicbir sey degismez — sessiz yanlis sayi.
  // Hiz ayri: yetenekten yavas gelisir, yetenekten hizli kaybolur.
  // 0,6 ve 1,5 OLCULMEDI (futbolun bilinen gozlemi, bu projede
  // olculmedi).
  hizGelisimAgirligi: 0.6,
  hizDususAgirligi: 1.5,
  ozellikTaban: 1,
  ozellikTavan: 99,

  // --- PIYASA DEGERI ------------------------------------------------
  // Ekranda `deger` yaziyor (uygulama.js kadro satiri, transfer karti).
  // Reyting degisip deger yerinde kalirsa ekranda 82 reytingli ama
  // 0,8M degerli oyuncu gorunur — sessiz yanlis sayi. Bu yuzden deger
  // de guncellenir.
  // degerKatPuan 3 OLCULDU: havuzun 19.106 oyuncusunda reytinge gore
  // medyan degerin log2 egimi 0,328 cikti, yani deger her 3,05
  // reytingde ikiye katlaniyor. 3 alindi.
  // Dogrulama: 70 reytingli 0,80M'lik oyuncu 80'e cikinca formul
  // 8,06M diyor, havuzun 80 reyting medyani 8,00M. 85'e cikinca
  // formul 25,60M, havuz medyani 25,00M.
  degerGuncelle: true,
  degerKatPuan: 3,
  // Ayni reytingte yas indirimi. OLCULDU: 74-80 reyting bandinda
  // medyan deger 28-38 arasinda yilda 0,888 kati (yani %11,2 kayip).
  // Veri 30'a kadar duz, sonra dusuyor; esik 30 alindi.
  degerYasDususYasi: 30,
  degerYasKaybi: 0.11,
  degerTaban: 0.05,

  // --- DEFTER / EMEKLILIK -------------------------------------------
  // Her oyuncunun kac sezonu deftere yazilsin (denetim izi).
  gecmisTut: 12,
  // 0 = KAPALI. Bu modul kimseyi silmez, sadece listeler
  // (emekliAdaylari). Emekli olani kadrodan cikarmak / havuza
  // dondurmek ayri bir karar; oyuncuyu sessizce yok etmek en tehlikeli
  // davranis olurdu.
  // NOT: burada `emeklilikUygula: false` diye bir anahtar vardi ve
  // PROJENIN HICBIR YERINDE OKUNMUYORDU. Kurallar ekranina cikinca
  // kullanici anahtari acacak ve hicbir sey olmayacakti — kuralda olan
  // ama hicbir seyi yonetmeyen bir sayi. Kaldirildi; silme davranisi
  // eklenirse o zaman geri gelir.
  emeklilikYasi: 38,
  // K-G2-2 (25 Kas 2026): yapay kulup bu yasa geleni yeni sezonda birakir, yerine havuzdan genc alir (js/emeklilik.js okur).
  emeklilikUygula: true,
  emeklilikYedekYasi: 35,   // G-102: ilk on birde yeri olmayan 35 yas ve ustu yapay kulup oyuncusu ayrilir (0 = kapali)

  // Tohum oneki. Ligin kendi rastgeleligini ayirmak isteyen degistirir;
  // degistirince BUTUN gecmis sapma degerleri degisir.
  tohumOneki: 'gelisim',
};

/* ============================================================
   KURAL OKUMA
   ============================================================ */

/**
 * Yururlukteki gelisim kurallari. kurallar.gelisim yoksa (yama henuz
 * uygulanmadiysa) varsayilanla calisir — modul tek basina kosabilir.
 * @param {object} [kurallar] tam kural nesnesi
 * @returns {object} gelisim kurallari
 */
export function gelisimKurallari(kurallar) {
  const u = (kurallar && kurallar.gelisim) || null;
  if (!u) return VARSAYILAN_GELISIM;
  const g = Object.assign({}, VARSAYILAN_GELISIM, u);
  // Egri tablosu KULLANICININ elinden geliyor (kurallar ekrani, JSON ice
  // aktarma). Burada bir kere duzeltilir; asagidaki hesaplar temiz tablo
  // gorur. Yeni dizi uretildigi icin kurallar nesnesine YAZILMAZ.
  g.egri = egriDuzelt(g.egri);
  return g;
}

/**
 * Egri tablosunu guvenli hale getirir: her satir [sayi, sayi] olur,
 * yasi sayiya cevrilemeyen satir atilir, tablo yasa gore siralanir,
 * ayni yas iki kere yazilmissa son satir kazanir.
 *
 * NE YANLISTI: tablo HAM kullaniliyordu ve SIRALI oldugu varsayiliyordu.
 * (a) `egri: [[18,"2.90"],...]` (string) gelince ara deger hesabi
 *     "2.90" + NaN = NaN uretiyordu; NaN ekranda gorunuyor, kayda
 *     JSON.stringify ile `null` yaziliyor, bir sonraki acilista oyuncu
 *     SESSIZCE havuz reytingine donuyordu — sezonlarca gelisim gorunur
 *     hicbir hata vermeden siliniyordu.
 * (b) Sirasiz tabloda ([[24,0.9],[18,2.9]]) dongu hicbir araliga
 *     girmiyor ve 0 donuyordu: kimse gelismiyor, uyari da yok.
 * NEDEN BOYLE DUZELTILDI: dogrulamayi tek bir kapiya koymak, hesabin
 * 40 ayri yerinde NaN aramaktan guvenli. Tablo zaten duzgunse HIZLI
 * YOL ile ayni dizi doner (yeni nesne uretilmez, hesap yavaslamaz).
 * @param {Array} t ham egri tablosu
 * @returns {Array<[number,number]>} sayisal, sirali tablo
 */
function egriDuzelt(t) {
  if (!Array.isArray(t) || !t.length) return VARSAYILAN_GELISIM.egri;
  /* Ö-52: duzlesmis bozuk kayit (kural nesnesi baska yoldan gelirse): ciftlere topla. */
  if (t.every(p => !Array.isArray(p))) {
    const s = t.map(Number);
    if (t.length % 2 || !s.every(Number.isFinite)) return VARSAYILAN_GELISIM.egri;
    t = Array.from({ length: t.length / 2 }, (_, i) => [s[2 * i], s[2 * i + 1]]);
  }
  let duzgun = true;
  for (let i = 0; i < t.length; i++) {
    const p = t[i];
    if (!Array.isArray(p) || p.length < 2
      || typeof p[0] !== 'number' || !Number.isFinite(p[0])
      || typeof p[1] !== 'number' || !Number.isFinite(p[1])
      || (i > 0 && !(p[0] > t[i - 1][0]))) { duzgun = false; break; }
  }
  if (duzgun) return t;
  const temiz = [];
  for (const p of t) {
    const a = sayi(p && p[0], NaN);
    if (!Number.isFinite(a)) continue;
    temiz.push([a, sayi(p && p[1], 0)]);
  }
  temiz.sort((x, y) => x[0] - y[0]);
  const son = [];
  for (const p of temiz) {
    if (son.length && son[son.length - 1][0] === p[0]) son[son.length - 1] = p;
    else son.push(p);
  }
  return son.length ? son : VARSAYILAN_GELISIM.egri;
}

function sayi(x, varsayilan) {
  const v = Number(x);
  return Number.isFinite(v) ? v : varsayilan;
}

function kirp(x, en, cok) {
  return Math.max(en, Math.min(cok, x));
}

function yuvarla(x, basamak) {
  const k = Math.pow(10, basamak || 0);
  return Math.round(x * k) / k;
}

/* ============================================================
   EGRI
   ============================================================ */

/**
 * Yas egrisinin o yastaki HAM yillik reyting degisimi.
 * Tabloda yas yoksa dogrusal ara deger; tablonun disinda ilk/son deger.
 * @param {number} yas
 * @param {object} g gelisim kurallari (gelisimKurallari ile alin)
 * @param {boolean} [kaleciMi] kaleci egriyi kaleciYasKaymasi kadar gec yasar
 * @returns {number} reyting degisimi (arti = gelisim, eksi = yaslanma)
 */
export function egriDegeri(yas, g, kaleciMi) {
  const t = (g && Array.isArray(g.egri) && g.egri.length)
    ? g.egri : VARSAYILAN_GELISIM.egri;
  const y = sayi(yas, 24) - (kaleciMi ? sayi(g && g.kaleciYasKaymasi, 0) : 0);
  // Tablonun SIRALI oldugunu varsaymiyoruz: y'yi kusatan iki satiri ve
  // tablonun uclarini tek gecisde TARAYARAK buluyoruz. Degerler sayi()
  // ile suzuluyor, yani bozuk satir NaN yayamaz (bkz. egriDuzelt).
  let enK = null, enB = null, alt = null, ust = null;
  for (let i = 0; i < t.length; i++) {
    const a = sayi(t[i] && t[i][0], NaN);
    if (!Number.isFinite(a)) continue;
    const d = sayi(t[i] && t[i][1], 0);
    if (!enK || a < enK[0]) enK = [a, d];
    if (!enB || a > enB[0]) enB = [a, d];
    if (a <= y && (!alt || a > alt[0])) alt = [a, d];
    if (a >= y && (!ust || a < ust[0])) ust = [a, d];
  }
  if (!enK) return 0;                      // tabloda tek gecerli satir yok
  let v;
  if (y <= enK[0]) v = enK[1];
  else if (y >= enB[0]) v = enB[1];
  else if (alt && ust) {
    v = (ust[0] === alt[0]) ? alt[1]
      : alt[1] + (ust[1] - alt[1]) * (y - alt[0]) / (ust[0] - alt[0]);
  } else v = 0;
  v *= sayi(g && g.egriCarpan, 1);
  if (v < 0) v *= sayi(g && g.yaslanmaCarpani, 1);
  return Number.isFinite(v) ? yuvarla(v, 4) : 0;
}

/**
 * Potansiyel bandi: bu yastan itibaren egrinin TOPLAM verebilecegi
 * en cok puan. Potansiyelin ulasilabilir olmasini bu saglar.
 * @param {number} yas
 * @param {object} g
 * @param {boolean} [kaleciMi]
 * @returns {number} en cok kac reyting puani kazanilabilir
 */
export function potansiyelBandi(yas, g, kaleciMi) {
  const t = (g && Array.isArray(g.egri) && g.egri.length)
    ? g.egri : VARSAYILAN_GELISIM.egri;
  // En buyuk yasi TARAYARAK buluyoruz: son satirin en buyuk olmasi
  // tablonun sirali olmasina bagliydi.
  let sonYas = null;
  for (let i = 0; i < t.length; i++) {
    const a = sayi(t[i] && t[i][0], NaN);
    if (Number.isFinite(a) && (sonYas === null || a > sonYas)) sonYas = a;
  }
  if (sonYas === null) return 0;
  // Kaleci kaymasi bantta UYGULANMAZ (kaleciKaymasiBanda varsayilani
  // false): kayma banta girince kaleci 2,12 kat gelisim avantaji
  // aliyordu — bkz. kaleciKaymasiBanda kuralinin yanindaki olcum.
  const kaymaUygula = !!(g && g.kaleciKaymasiBanda) && !!kaleciMi;
  let toplam = 0;
  for (let a = sayi(yas, 24); a <= sonYas; a++) {
    const v = egriDegeri(a, g, kaymaUygula);
    if (v <= 0) break;
    toplam += v;
  }
  return yuvarla(toplam, 4);
}

/**
 * Denetim icin egri tablosu — ekranda gostermek uzere.
 * @param {object} [kurallar]
 * @returns {Array<{yas:number, saha:number, kaleci:number, bant:number}>}
 */
export function egriTablosu(kurallar) {
  const g = gelisimKurallari(kurallar);
  return g.egri.map(([yas]) => ({
    yas,
    saha: egriDegeri(yas, g, false),
    kaleci: egriDegeri(yas, g, true),
    bant: potansiyelBandi(yas, g, false),
  }));
}

/* ============================================================
   TABAN (oyuncunun havuzdaki DOGUM hali)
   ============================================================ */

const TABAN_ALANLAR = ['yas', 'reyting', 'hucum', 'orta', 'defans', 'hiz',
  'kaleci', 'deger'];

/**
 * Oyuncunun havuzdaki ilk hali. Bu modulun butun hesaplari BURADAN
 * baslar, oyuncunun o anki (belki zaten yaslandirilmis) halinden degil.
 * Ilk dokunusta oyuncu nesnesine `gelisimTaban` olarak damgalanir ve
 * BIR DAHA uzerine yazilmaz. Boylece giydir() kac kere cagrilirsa
 * cagrilsin ayni sonucu verir (iki kez uygulanmaz).
 * @param {object} oyuncu
 * @returns {object} {yas, reyting, hucum, orta, defans, hiz, kaleci, deger}
 */
export function tabanAl(oyuncu) {
  if (oyuncu.gelisimTaban) return oyuncu.gelisimTaban;
  const t = {};
  for (const a of TABAN_ALANLAR) t[a] = sayi(oyuncu[a], a === 'yas' ? 24 : 0);
  if (!t.reyting) t.reyting = 60;
  oyuncu.gelisimTaban = t;
  return t;
}

/**
 * Oyuncunun POTANSIYELI. Havuzda YOK — id'den tohumlu uretilir.
 * Ayni oyuncu her ligde, her sezonda ayni potansiyele sahiptir.
 * Hesap oyuncunun TABAN (havuz) yas/reytinginden yapilir; yoksa
 * gelistikce potansiyel de kayar ve sayi anlamsizlasir.
 * @param {object} oyuncu havuz oyuncusu (id, yas, reyting, mevki)
 * @param {object} [kurallar]
 * @returns {number} ulasabilecegi en yuksek reyting (ondalikli)
 */
export function potansiyel(oyuncu, kurallar) {
  const g = gelisimKurallari(kurallar);
  const taban = tabanAl(oyuncu);
  const r = uretec(tohumla('potansiyel|' + String(oyuncu.id)))();
  const bant = potansiyelBandi(taban.yas, g, oyuncu.mevki === 'KL');
  const pay = Math.pow(r, sayi(g.sapmaEgimi, 1.6));
  return yuvarla(Math.min(sayi(g.reytingTavan, 94), taban.reyting + bant * pay), 2);
}

/* ============================================================
   GELISIM PROFILI — ayni yas + ayni potansiyel != ayni oyuncu

   ARASTIRMA BULGUSU (EA FC 27): havuzdaki her oyuncuya dogustan bir
   gelisim profili atanir; profil buyume hizini, zirve yasini ve
   dususun ne zaman basladigini belirler.

   DURUST NOT: arastirmaci "alti profil var deniyor ama ISIMLERI
   hicbir kaynakta YOK" diye isaretledi. Asagidaki alti ad ve sayilar
   BIZIM TASARIM SECIMIMIZ, kaynaktan alinti degil.

   NEDEN DEGERLI: reytingi ve yasi ayni olan iki oyuncu artik ayni
   oyuncu degildir. "Benim buldugum oyuncu" hissinin temeli bu —
   kullanicinin amaci ("bireyleri gelistirmek") dogrudan buraya bakar.

   TOHUMLU: profil oyuncunun kimliginden turetilir, yani ayni oyuncu
   her acilista ayni profili alir. 50.000 oyuncuya elle yazilamazdi.
   ============================================================ */

export const GELISIM_PROFILLERI = [
  /* pay: secilme agirligi. "Duzenli" en sik olmali ki ozel profiller
     GERCEKTEN ozel hissettirsin. */
  { kod: 'duzenli',   ad: 'Düzenli',        pay: 34, hizKat: 1.00, yasEsigi: 28,
    aciklama: 'Beklendiği gibi gelişir.' },
  { kod: 'erken',     ad: 'Erken patlayan', pay: 16, hizKat: 1.35, yasEsigi: 24,
    aciklama: 'Hızlı açılır, erken zirveye ulaşır ve erken yavaşlar.' },
  { kod: 'gec',       ad: 'Geç gelişen',    pay: 16, hizKat: 0.70, yasEsigi: 31,
    aciklama: 'Uzun süre yavaş, sonra geç yaşta açılır.' },
  { kod: 'uzunZirve', ad: 'Uzun zirveli',   pay: 14, hizKat: 1.00, yasEsigi: 33,
    aciklama: 'Normal gelişir ama zirvesini çok uzun korur.' },
  { kod: 'gecOlgun',  ad: 'Geç olgunlaşan', pay: 12, hizKat: 0.85, yasEsigi: 30,
    aciklama: '25 yaşından sonra bile gelişmeye devam eder.' },
  { kod: 'sonen',     ad: 'Çabuk sönen',    pay:  8, hizKat: 1.25, yasEsigi: 22,
    aciklama: 'Çok hızlı açılır ama çok erken durur.' },
];

/**
 * Oyuncunun dogustan gelisim profili. TOHUMLU: ayni oyuncu hep ayni.
 * @returns {{kod,ad,hizKat,yasEsigi,aciklama}}
 */
export function gelisimProfili(oyuncu) {
  const kimlik = String((oyuncu && oyuncu.id) || '');
  const toplam = GELISIM_PROFILLERI.reduce((t, x) => t + x.pay, 0);
  const r = uretec(tohumla('profil|' + kimlik))();
  let esik = r * toplam;
  for (const pr of GELISIM_PROFILLERI) {
    esik -= pr.pay;
    if (esik <= 0) return pr;
  }
  return GELISIM_PROFILLERI[0];
}

/* ============================================================
   BIR OYUNCU, BIR SEZON
   ============================================================ */

/**
 * Tek oyuncunun tek sezonluk gelisimi. SAF islev: oyuncuyu DEGISTIRMEZ,
 * sadece hesabi ve her carpani ayri ayri dondurur. Ekrandaki sayinin
 * nereden geldigi bu dokumle tek tek denetlenebilir.
 *
 *   degisim = egri(yas) x oynamaCarpani x fren x sapmaCarpani
 *   oynamaCarpani = oynamaTabani + (1-oynamaTabani) x oynamaPayi
 *   fren          = kirp((potansiyel - reyting) / frenBandi, 0, 1)
 *   sapmaCarpani  = 1 +- yillikSapmaOrani   (tohumlu)
 * Eksi egride (yaslanma) oynamaCarpani ve fren UYGULANMAZ: dusus
 * oynama suresine ve potansiyele bagli degil.
 *
 * @param {{yas:number, reytingHam:number, hizHam:number, kaleciMi:boolean,
 *          id:string}} durum oyuncunun o anki hali
 * @param {{kurallar?:object, potansiyel:number, oynamaPayi:number,
 *          indeks:number}} secenek
 * @returns {{eski:number, yeni:number, degisim:number, ham:number,
 *            oynamaCarpani:number, fren:number, sapmaCarpani:number,
 *            hizDegisimi:number, yeniHiz:number, yas:number, yeniYas:number}}
 */
export function gelistir(durum, secenek) {
  const g = gelisimKurallari(secenek.kurallar);
  const yas = sayi(durum.yas, 24);
  const eski = sayi(durum.reytingHam, 60);
  const pot = sayi(secenek.potansiyel, eski);
  const ham = egriDegeri(yas, g, !!durum.kaleciMi);

  let oynamaCarpani = 1;
  let fren = 1;
  let degisim;
  if (ham > 0) {
    const taban = kirp(sayi(g.oynamaTabani, 0.15), 0, 1);
    const pay = kirp(sayi(secenek.oynamaPayi, 1), 0, 1);
    oynamaCarpani = taban + (1 - taban) * pay;
    fren = kirp((pot - eski) / Math.max(0.01, sayi(g.frenBandi, 3)), 0, 1);
    degisim = ham * oynamaCarpani * fren;
  } else {
    if (g.oynamaDususeEtkisi) {
      const taban = kirp(sayi(g.oynamaTabani, 0.15), 0, 1);
      oynamaCarpani = taban + (1 - taban) * kirp(sayi(secenek.oynamaPayi, 1), 0, 1);
      degisim = ham * oynamaCarpani;
    } else {
      degisim = ham;
    }
  }

  // Tohumlu sapma: ayni oyuncu + ayni sezon numarasi = ayni sayi.
  let sapmaCarpani = 1;
  const oran = sayi(g.yillikSapmaOrani, 0);
  if (oran > 0) {
    const r = uretec(tohumla(String(g.tohumOneki || 'gelisim') + '|'
      + String(durum.id) + '|' + String(secenek.indeks)))();
    sapmaCarpani = 1 + (r - 0.5) * 2 * oran;
  }
  degisim *= sapmaCarpani;

  // Gelisim tarafinda potansiyelin uzerine cikilamaz. (max(pot, eski):
  // potansiyelinin uzerinde bir oyuncu gelirse zorla asagi cekilmesin.)
  const tavan = ham > 0
    ? Math.min(sayi(g.reytingTavan, 94), Math.max(pot, eski))
    : sayi(g.reytingTavan, 94);
  let yeni = kirp(eski + degisim, sayi(g.reytingTaban, 45), tavan);
  // NE YANLISTI: egri tablosu bozuksa `degisim` NaN oluyordu ve
  // kirp(NaN, 45, 94) = Math.max(45, Math.min(94, NaN)) = NaN donuyordu.
  // Ekranda "NaN" yaziyor, kayda `null` gidiyor, bir sonraki acilista
  // oyuncu SESSIZCE havuz reytingine donuyordu.
  // NEDEN BOYLE DUZELTILDI: tablo kapisi (egriDuzelt) bu yolu zaten
  // kapatiyor; bu ikinci kemer, ileride baska bir yoldan NaN gelirse
  // oyuncunun OLDUGU YERDE kalmasini ve durumun `sayisalHata` bayragi
  // ile YUKARI bildirilmesini saglar. Sessizce kaybolmaz.
  let sayisalHata = false;
  if (!Number.isFinite(yeni)) { yeni = eski; degisim = 0; sayisalHata = true; }
  const gercekDegisim = yeni - eski;
  // Carpimlarin verdigi degisim ile GERCEKLESEN degisim, tavan/taban
  // kirpmasi yuzunden farkli olabilir. Ikisi de dondurulur; denetim
  // dokumu farki gorurse "potansiyel tavaninda kesildi" diye yazar.
  // Yoksa ekranda 2,7 x 1 x 0,373 x 1,261 = +1,12 gibi ELDE
  // DOGRULANAMAYAN bir satir cikiyordu (gercegi +1,27'ydi, tavan kesti).
  const kirpildi = Math.abs(degisim - gercekDegisim) > 0.005;

  // Hiz ayri birikir: gelisirken yavas, erirken hizli.
  const hizAgirlik = gercekDegisim >= 0
    ? sayi(g.hizGelisimAgirligi, 1) : sayi(g.hizDususAgirligi, 1);
  const hizDegisimi = gercekDegisim * hizAgirlik;

  return {
    yas, yeniYas: yas + 1,
    eski: yuvarla(eski, 2), yeni: yuvarla(yeni, 2),
    degisim: yuvarla(gercekDegisim, 2),
    carpimDegisimi: yuvarla(degisim, 2), kirpildi, sayisalHata,
    tavan: yuvarla(tavan, 2),
    ham, oynamaCarpani: yuvarla(oynamaCarpani, 3), fren: yuvarla(fren, 3),
    sapmaCarpani: yuvarla(sapmaCarpani, 3),
    hizDegisimi: yuvarla(hizDegisimi, 2),
    yeniHiz: yuvarla(sayi(durum.hizHam, 0) + hizDegisimi, 2),
  };
}

/**
 * Bir oyuncunun onumuzdeki N sezonu. Hem ekranda "bu oyuncu nereye
 * gider" gostermek icin, hem de sahipsiz oyuncuyu gecmis sezonlar
 * kadar ileri sarmak icin kullanilir.
 *
 * NEREDEN BASLAR (ONEMLI): `lig` verilirse ve oyuncunun defter kaydi
 * varsa oyuncunun BUGUNKU halinden ve kaydin sezon numarasinin
 * DEVAMINDAN baslar. `lig` verilmezse havuz (dogum) halinden ve 1.
 * sezondan baslar; o durumda donus nesnesinde `tabandanBasladi: true`
 * olur ve ekranda "havuz halinden" yazilmalidir.
 *
 * NE YANLISTI: eskiden HER ZAMAN havuz halinden ve 1. sezondan
 * basliyordu. 2 sezon oynamis 24 yasindaki oyuncu icin "onumuzdeki 3
 * sezon" karti, oyuncunun GECMIS 3 sezonunu gosteriyordu (22->23->24)
 * ve 1./2./3. sezon sapma tohumlarini kullaniyordu; gercekte 3./4./5.
 * tohumlar kullanilacakti, yani ileriye dogru da sayilar farkli
 * cikiyordu. NEDEN BOYLE DUZELTILDI: tek dogru kaynak defterdir;
 * ekranda yazan sayi motorun gercekten uretecegi sayi olmali.
 *
 * @param {object} oyuncu havuz oyuncusu (id, mevki, yas, reyting, hiz)
 * @param {number} sezonSayisi kac sezon ilerlesin
 * @param {{kurallar?:object, lig?:object, oynamaPayi?:number,
 *          baslangicIndeks?:number, potansiyel?:number, durum?:object}}
 *        [secenek] oynamaPayi verilmezse 1 (tam oynar); durum ve
 *        baslangicIndeks verilirse defter kaydinin ONUNE gecer
 * @returns {{satirlar:Array, son:{yas:number, reytingHam:number,
 *            hizHam:number}, potansiyel:number, tabandanBasladi:boolean,
 *            baslangicIndeks:number}}
 */
export function onIzle(oyuncu, sezonSayisi, secenek) {
  const s = secenek || {};
  const o = oyuncu || {};
  const kayit = (s.lig && s.lig.gelisimDefteri && s.lig.gelisimDefteri.oyuncular)
    ? s.lig.gelisimDefteri.oyuncular[o.id] : null;
  let durum, bas = null, pot = null, tabandanBasladi = false;

  if (s.durum) {
    durum = Object.assign({}, s.durum);
  } else if (kayit && kayit.taban) {
    durum = {
      id: o.id,
      kaleciMi: (kayit.kaleciMi === undefined) ? (o.mevki === 'KL') : !!kayit.kaleciMi,
      yas: sayi(kayit.yas, sayi(kayit.taban.yas, 24)),
      reytingHam: sayi(kayit.reytingHam, sayi(kayit.taban.reyting, 60)),
      hizHam: sayi(kayit.hizHam, sayi(kayit.taban.hiz, 0)),
    };
    bas = sayi(kayit.sezonSayisi, 0) + 1;
    if (Number.isFinite(Number(kayit.potansiyel))) pot = Number(kayit.potansiyel);
  } else {
    const taban = tabanAl(o);
    durum = {
      id: o.id, kaleciMi: o.mevki === 'KL',
      yas: taban.yas, reytingHam: taban.reyting, hizHam: taban.hiz,
    };
    tabandanBasladi = true;
  }
  // Disaridan verilen potansiyel / baslangic her zaman kazanir.
  if (Number.isFinite(Number(s.potansiyel))) pot = Number(s.potansiyel);
  if (s.baslangicIndeks !== undefined) bas = sayi(s.baslangicIndeks, 1);
  if (pot === null) pot = potansiyel(o, s.kurallar);
  if (bas === null) bas = 1;

  const satirlar = [];
  for (let i = 0; i < Math.max(0, sayi(sezonSayisi, 0)); i++) {
    const a = gelistir(durum, {
      kurallar: s.kurallar, potansiyel: pot,
      oynamaPayi: sayi(s.oynamaPayi, 1), indeks: bas + i,
    });
    satirlar.push(Object.assign({ indeks: bas + i }, a));
    durum.yas = a.yeniYas;
    durum.reytingHam = a.yeni;
    durum.hizHam = a.yeniHiz;
  }
  return { satirlar, son: durum, potansiyel: pot, tabandanBasladi,
    baslangicIndeks: bas };
}

/* ============================================================
   OYNAMA SURESI
   ============================================================ */

/**
 * Bu sezon kim kac mac oynadi. lig.sonuclar icindeki onbir id
 * listelerinden OLCULUR. O listeler yoksa olcum YOK demektir ve
 * kaynak 'tahmin' doner — uydurulmus bir sayi olculmus gibi
 * gosterilmez.
 *
 * NOT: lig.js su an onbiri sonuca yazmiyor; bunun yamasi bu dosyanin
 * sonundaki YAMA 2'de.
 *
 * NE YANLISTI: payin BOLENI butun maclari sayiyordu, PAYI ise sadece
 * onbir kaydi TASIYAN maclardan geliyordu. 14 haftanin son 4'unde kayit
 * varsa her mac oynayan oyuncu icin oynanan=4 / bolen=14 -> pay 0,286
 * cikiyordu; `kaynak` yine 'olculen' donuyor, uyari yazilmiyordu. 19 yas
 * / 70 reytingli oyuncuda oynama carpani 1,000 olmasi gerekirken 0,393
 * oluyor: o sezonun gelisiminin %61'i sessizce kayboluyordu.
 * NEDEN BOYLE DUZELTILDI: bolen de pay da AYNI KAYNAKTAN (onbir kaydi
 * tasiyan maclardan) sayiliyor — bugun forma.js'te ayni sinifta bir
 * hata cikti: olcum ile cizim ayri kaynaktan geliyordu. Kapsam tam
 * degilse kaynak 'kismi' doner ve `uyari` DOLU gelir.
 *
 * @param {object} lig
 * @param {object} [kurallar]
 * @returns {{kaynak:'olculen'|'kismi'|'tahmin', toplamMac:number,
 *            kayitliMac:number, toplamSonuc:number, kapsam:number,
 *            uyari:(string|null), pay:Object<string,number>,
 *            oynanan:Object<string,number>, takimMac:Object<string,number>,
 *            tumTakimMac:Object<string,number>, varsayilan:number}}
 */
export function oynamaPaylari(lig, kurallar) {
  const g = gelisimKurallari(kurallar);
  const oynanan = {};
  /* HARITA-3 (24 Kas 2026): sakat/cezali oldugu mac 'oynamadi' SAYILMAZ (moral.js Ö-45a ile ayni kural); oyuncu basina paydadan duser. */
  const eksikSay = {};
  // takimMac: SADECE onbir kaydi tasiyan maclar (payin boleni).
  // tumTakimMac: butun maclar (kapsam uyarisini yazmak icin).
  // Bolen TAKIM BASINA sayilir, lig.oynananHafta DEGIL: kurallar
  // haftaBasiMac'i 2 yaparsa hafta sayisi mac sayisina esit olmaz ve
  // herkesin payi oldugundan kucuk cikardi.
  const takimMac = {};
  const tumTakimMac = {};
  let kayitliMac = 0, toplamSonuc = 0;
  for (const s of ((lig && lig.sonuclar) || [])) {
    toplamSonuc++;
    tumTakimMac[s.ev] = (tumTakimMac[s.ev] || 0) + 1;
    tumTakimMac[s.dep] = (tumTakimMac[s.dep] || 0) + 1;
    // Iki isim de kabul edilir: lig.js yamasi hangi adi yazarsa calisir
    // (kondisyon.js/gelisim.js `evOnbirId`, piyasa.js `evOnbirIdler`
    // bekliyor; tek isimle yamalanirsa digeri sessizce kapali kalirdi).
    const evL = Array.isArray(s.evOnbirId) ? s.evOnbirId
      : (Array.isArray(s.evOnbirIdler) ? s.evOnbirIdler : null);
    const depL = Array.isArray(s.depOnbirId) ? s.depOnbirId
      : (Array.isArray(s.depOnbirIdler) ? s.depOnbirIdler : null);
    if (!evL && !depL) continue;
    kayitliMac++;
    // Takim basina ayri sayilir: tek tarafin onbiri kayitliysa yalniz o
    // takimin boleni artar, yoksa diger takimin payi dusuk cikardi.
    if (evL) {
      takimMac[s.ev] = (takimMac[s.ev] || 0) + 1;
      for (const id of (s.evDakika ? oynayanlar(s, 'ev') : evL)) oynanan[id] = (oynanan[id] || 0) + (s.evDakika ? Math.min(1, oynananDk(s, 'ev', id) / 90) : 1);
      for (const id of s.evEksikId || []) if (!evL.includes(id)) eksikSay[id] = (eksikSay[id] || 0) + 1;
    }
    if (depL) {
      takimMac[s.dep] = (takimMac[s.dep] || 0) + 1;
      for (const id of (s.depDakika ? oynayanlar(s, 'dep') : depL)) oynanan[id] = (oynanan[id] || 0) + (s.depDakika ? Math.min(1, oynananDk(s, 'dep', id) / 90) : 1);
      for (const id of s.depEksikId || []) if (!depL.includes(id)) eksikSay[id] = (eksikSay[id] || 0) + 1;
    }
  }
  // Oyuncu -> takim: payin boleni oyuncunun KENDI takiminin mac sayisi.
  const oyuncuTakim = {};
  for (const t of ((lig && lig.takimlar) || [])) {
    for (const o of (t.kadro || [])) if (o && o.id) oyuncuTakim[o.id] = t.id;
  }
  const maclar = Object.values(tumTakimMac);
  const toplamMac = maclar.length
    ? Math.max.apply(null, maclar)
    : Math.max(1, sayi((lig || {}).oynananHafta, 1));
  const varsayilan = kirp(sayi(g.oynamaVarsayilani, 0.7), 0, 1);
  const kapsam = toplamSonuc ? yuvarla(kayitliMac / toplamSonuc, 4) : 0;
  if (!kayitliMac) {
    return {
      kaynak: 'tahmin', toplamMac, kayitliMac, toplamSonuc, kapsam,
      oynanan: {}, takimMac, tumTakimMac, pay: {}, varsayilan,
      uyari: 'Oynama süresi ölçülemedi (maç sonuçlarında ilk onbir kaydı '
        + 'yok); herkes için varsayılan ' + varsayilan + ' kullanıldı.',
    };
  }
  // Pay, kaydi OLAN takimlarin BUTUN kadrosu icin yazilir (oynamayana 0).
  // Kaydi olmayan takimin oyuncusu `pay`a hic girmez; payiAl onlara
  // varsayilani verir, cunku o oyuncu icin olcum YOK — 0 yazmak
  // "hic oynamadi" demek olurdu ve bu olculmemis bir iddia olurdu.
  const pay = {};
  for (const t of ((lig && lig.takimlar) || [])) {
    const bolen = sayi(takimMac[t.id], 0);
    if (bolen <= 0) continue;
    for (const o of (t.kadro || [])) {
      if (!o || !o.id) continue;
      const bu = bolen - Math.min(bolen, sayi(eksikSay[o.id], 0));   // butun maclari kacirdiysa pay 0 (gelismez), yoksa yalniz oynayabildigi maclar
      pay[o.id] = bu > 0 ? kirp(sayi(oynanan[o.id], 0) / bu, 0, 1) : 0;
    }
  }
  for (const id of Object.keys(oynanan)) {
    if (pay[id] !== undefined) continue;
    const bolen = Math.max(1, sayi(takimMac[oyuncuTakim[id]], kayitliMac));
    pay[id] = kirp(oynanan[id] / bolen, 0, 1);
  }
  const tam = kayitliMac === toplamSonuc;
  return {
    kaynak: tam ? 'olculen' : 'kismi',
    toplamMac, kayitliMac, toplamSonuc, kapsam,
    oynanan, takimMac, tumTakimMac, pay, varsayilan,
    uyari: tam ? null
      : ('Oynama süresi KISMEN ölçüldü: sezonun ' + toplamSonuc
        + ' maçından ' + kayitliMac + ' tanesinde ilk onbir kaydı var ('
        + Math.round(kapsam * 100) + '%). Pay yalnızca o maçlardan '
        + 'hesaplandı; kaydı hiç olmayan takımın oyuncuları için '
        + 'varsayılan ' + varsayilan + ' kullanıldı.'),
  };
}

/**
 * Bir oyuncunun oynama payi. Olcum YOKSA varsayilan doner — uydurulmus
 * sayi olculmus gibi gosterilmez (gecmis satirina TAHMIN damgasi
 * basilmasi icin `payOlculduMu` ile birlikte kullanilir).
 */
function payiAl(paylar, id) {
  if (!paylar) return 1;
  if (paylar.kaynak === 'tahmin') return sayi(paylar.varsayilan, 0.7);
  const p = paylar.pay ? paylar.pay[id] : undefined;
  if (p === undefined) return sayi(paylar.varsayilan, 0.7);
  return sayi(p, 0);   // olculduyse, listede 0 ise hic oynamadi
}

/** Bu oyuncunun payi gercekten OLCULDU mu (yoksa varsayilan mi)? */
function payOlculduMu(paylar, id) {
  if (!paylar || paylar.kaynak === 'tahmin') return false;
  return !!(paylar.pay && paylar.pay[id] !== undefined);
}

/* ============================================================
   DEFTER
   ============================================================ */

/**
 * Ligin gelisim defteri. TEK DOGRU KAYNAK burasidir.
 * Oyuncu nesneleri her sayfa acilisinda havuzdan tazelendigi icin
 * (uygulama.js: kadro = kadro.map(havuzdan bul)) gelisimi oyuncunun
 * uzerine yazmak YETMEZ — bir sonraki acilista silinir. Defter kalir,
 * giydir() her acilista oyuncuyu defterden yeniden giydirir.
 *
 * Defterde SADECE bir kadroya girmis oyuncular tutulur. 19.106 oyuncu
 * tutulsa localStorage ~2,3MB sisirdi ve kota hatasi butun kaydi
 * sessizce ucurabilirdi. Sahipsiz oyuncu `gecenSezon` sayisindan
 * hesaplanir (oynama payi 0), depolama gerektirmez.
 *
 * NE YANLISTI: bu islev SALT OKUMA yollarinda da (giydir,
 * gelisimDokumu, denetimDokumu) `lig.gelisimDefteri` anahtarini
 * YARATIYORDU. piyasa.js bu anahtarin VARLIGINA bakip "yas etkisinin
 * sahibi gelisim.js" diye kendi yas terimini sifirliyor; yani gelisim
 * KAPALIYKEN bile, hicbir sezon oynanmadan, piyasa degerinden yas
 * etkisi tamamen kayboluyordu. 35 yasindaki 75 reytingli oyuncu ile 25
 * yasindaki 75 reytingli oyuncu ayni fiyata gorunurdu ve iki modul de
 * "benim isim degil" derdi.
 * NEDEN BOYLE DUZELTILDI: yazilan yer ile okunan yer ayni olmali —
 * defter YALNIZCA yazacak olan (sezonuIsle) tarafindan olusturulur.
 * Okuma yolunda liglere baglanmamis bos bir defter doner; `oyuncular`
 * ALANI ayni nesnedir (kopya degil), yani okuma yolundaki duzeltmeler
 * (kaleciMi tamamlama) gercek deftere isler.
 *
 * @param {object} lig
 * @param {boolean} [yazilacakMi] true ise defter lig nesnesine YAZILIR
 * @returns {{gecenSezon:number, islenenSezonlar:string[],
 *            oyuncular:Object<string,object>}}
 */
export function defteriHazirla(lig, yazilacakMi) {
  const bos = { gecenSezon: 0, islenenSezonlar: [], oyuncular: {} };
  if (!lig) return bos;
  if (!lig.gelisimDefteri) {
    if (!yazilacakMi) return bos;
    lig.gelisimDefteri = {};
  }
  const d = lig.gelisimDefteri;
  if (!yazilacakMi) {
    return {
      gecenSezon: Number.isFinite(d.gecenSezon) ? d.gecenSezon : 0,
      islenenSezonlar: Array.isArray(d.islenenSezonlar) ? d.islenenSezonlar : [],
      oyuncular: (d.oyuncular && typeof d.oyuncular === 'object') ? d.oyuncular : {},
    };
  }
  if (!Number.isFinite(d.gecenSezon)) d.gecenSezon = 0;
  if (!Array.isArray(d.islenenSezonlar)) d.islenenSezonlar = [];
  if (!d.oyuncular || typeof d.oyuncular !== 'object') d.oyuncular = {};
  return d;
}

/**
 * Defter kaydindan ekranda gorunecek degerleri hesaplar.
 * Kayitta eksik olan kimlik bilgilerini (kaleciMi, mevki) BURADA
 * tamamlar: kadrodan cikan oyuncunun kaydini sezon sonunda
 * yaslandirabilmek icin kaleci olup olmadigi deftere yazilmali, eski
 * kayitlarda bu alan yok.
 * @returns {object} ayni oyuncu nesnesi (yerinde degistirilir)
 */
function kayittanGiydir(oyuncu, kayit, g) {
  const taban = kayit.taban;
  if (kayit.kaleciMi === undefined) kayit.kaleciMi = (oyuncu.mevki === 'KL');
  if (!kayit.mevki && oyuncu.mevki) kayit.mevki = oyuncu.mevki;
  // Kayitta reyting sayi DEGILSE (ornegin NaN JSON'a `null` olarak
  // yazilmissa) oyuncu havuz reytingine doner. Bu KACINILMAZ — sayi
  // kayitta yok — ama SESSIZ olmamali: bayrak ekrana cikar.
  const bozuk = !Number.isFinite(Number(kayit.reytingHam));
  const delta = sayi(kayit.reytingHam, taban.reyting) - taban.reyting;
  const enAz = sayi(g.ozellikTaban, 1);
  const enCok = sayi(g.ozellikTavan, 99);
  const oz = k => Number(kayit.ozel && kayit.ozel[k]) || 0;   /* haftanin antrenmaninda secilen ozellik (haftaplan.js) */

  oyuncu.gelisimTaban = taban;
  if (bozuk) oyuncu.gelisimBozuk = true;
  else if (oyuncu.gelisimBozuk) delete oyuncu.gelisimBozuk;
  oyuncu.yas = kayit.yas;
  oyuncu.reytingHam = yuvarla(sayi(kayit.reytingHam, taban.reyting), 2);
  oyuncu.reyting = Math.round(oyuncu.reytingHam);
  for (const alan of ['hucum', 'orta', 'defans']) {
    oyuncu[alan] = Math.round(kirp(taban[alan] + delta + oz(alan), enAz, enCok));
  }
  // `kaleci` SADECE kalecide hareket eder. Saha oyuncusunun kaleci
  // degeri havuzda 8-10 civari bir dolgu; ona da delta eklenince
  // ekranda "kaleciligi gelisen santrfor" gorunuyordu (olculdu:
  // taban 8 olan santrfor +0,73 reytingle 9'a cikti). Sahada bir
  // etkisi yok ama ekranda anlamsiz, o yuzden kapatildi.
  oyuncu.kaleci = oyuncu.mevki === 'KL'
    ? Math.round(kirp(taban.kaleci + delta + oz('kaleci'), enAz, enCok))
    : taban.kaleci;
  oyuncu.hizHam = yuvarla(sayi(kayit.hizHam, taban.hiz), 2);
  oyuncu.hiz = Math.round(kirp(oyuncu.hizHam + oz('hiz'), enAz, enCok));
  oyuncu.potansiyel = kayit.potansiyel;
  oyuncu.gelisimSezon = kayit.sezonSayisi;
  if (g.degerGuncelle) {
    oyuncu.deger = degerHesapla(taban.deger, taban.yas, delta, kayit.yas, g);
  }
  return oyuncu;
}

/**
 * Gelismis oyuncunun piyasa degeri.
 * deger = taban x 2^(reytingDegisimi / degerKatPuan) x yas indirimi
 * degerKatPuan 3 OLCULDU (havuzda deger her 3,05 reytingde ikiye
 * katlaniyor). Yas indirimi de OLCULDU (74-80 bandinda yilda %11,2),
 * ama SADECE oyuncunun TABAN yasindan sonra gecen ve esigi asan
 * yillara uygulanir — havuzdaki deger o yasin indirimini zaten
 * icinde tasiyor, iki kere kesilmemeli.
 *
 * NE YANLISTI: `degerTaban` SONUCA degil GIRDIYE uygulaniyordu
 * (`Math.max(degerTaban, tabanDeger)` en basta). Iki yonlu sessiz
 * yanlis sayi uretiyordu:
 *   (a) OLCULDU: havuzda deger = 0,03 olan 3165 oyuncu var (19.106'nin
 *       %16,6'si). giydir() sezon 0'da bile delta = 0 ile cagriliyor ve
 *       max(0,05; 0,03) = 0,05 donuyordu: hic sezon oynatmadan 3165
 *       oyuncunun ekranda yazan degeri 0,03M -> 0,05M (+%67) oluyor ve
 *       havuz JSON'u ile uygulama birbirini tutmuyordu.
 *   (b) Taban bir daha devreye girmedigi icin erimis oyuncunun degeri
 *       tabana takilmayip 0,00'a dusuyordu: degerHesapla(0,05; 30; -8; 36)
 *       = 0,0039 -> ekranda "0,00".
 * NEDEN BOYLE DUZELTILDI: taban SONUCA uygulanir, ama oyuncunun KENDI
 * havuz degerini ASAMAZ. Yani 0,03'luk oyuncu gelisim olmadan 0,03
 * kalir (yukari sicrama yok) ve erirken de 0,03'un altina dusup 0,00
 * gorunmez (asagi kacis yok). Tabani asla gecmeyen bir alt sinir.
 *
 * @param {number} tabanDeger havuzdaki deger (MILYON avro)
 * @param {number} tabanYas havuzdaki yas
 * @param {number} reytingDegisimi
 * @param {number} yas simdiki yas
 * @param {object} g gelisim kurallari
 * @returns {number} milyon avro, iki ondalik
 */
export function degerHesapla(tabanDeger, tabanYas, reytingDegisimi, yas, g) {
  const havuzDeger = Math.max(0, sayi(tabanDeger, 0));
  let d = havuzDeger;
  d *= Math.pow(2, sayi(reytingDegisimi, 0)
    / Math.max(0.5, sayi(g && g.degerKatPuan, 3)));
  const esik = Math.max(sayi(g && g.degerYasDususYasi, 30), sayi(tabanYas, 24));
  const fazla = Math.max(0, sayi(yas, 24) - esik);
  if (fazla > 0) {
    d *= Math.pow(1 - kirp(sayi(g && g.degerYasKaybi, 0), 0, 0.9), fazla);
  }
  if (!Number.isFinite(d)) d = havuzDeger;
  const dip = Math.min(Math.max(0, sayi(g && g.degerTaban, 0.05)), havuzDeger);
  return yuvarla(Math.max(dip, d), 2);
}

/**
 * Oyuncu listesini defterden giydirir: yas, reyting, ozellikler, deger.
 * Deftere girmemis (hic kadroya alinmamis) oyuncu `gecenSezon` kadar
 * sahipsiz yaslandirilir — oynama payi 0.
 *
 * IDEMPOTENT: hesap her zaman `gelisimTaban`dan yapildigi icin iki kez
 * cagrilmasi sonucu bozmaz. Oyuncu nesnelerini YERINDE degistirir
 * (kadro, onbir, transfer ekrani ayni nesneleri paylasiyor).
 *
 * DEFTERI OLUSTURMAZ: defter yoksa oyuncular havuz halinde birakilir
 * (sayisal olarak hicbir sey degismez) ama `lig.gelisimDefteri`
 * anahtari YARATILMAZ — bkz. defteriHazirla'daki not; piyasa.js o
 * anahtarin varligina bakiyor.
 *
 * @param {Array} oyuncular havuz ya da kadro dizisi
 * @param {object} lig
 * @param {object} [kurallar]
 * @returns {{giydirilen:number, defterden:number, sahipsiz:number,
 *            havuzHali:number, bozuk:number}} havuzHali = defterde
 *          olmayan ve henuz sezon gecmedigi icin havuz halinde birakilan
 */
/**
 * ANTRENMAN KAZANCINI GELISIM DEFTERINE ISLER — 17 Kas 2026, olculdu.
 *
 * NE YANLISTI (iki kusur, ikisi de sessiz):
 *
 * 1) `antrenman.js` yalnizca `oyuncu.reyting` yaziyordu. Motorun gol
 *    hesabi reytingi HIC kullanmiyor; `hucum`/`orta`/`defans`/`kaleci`
 *    kullaniyor (simulasyon.js: `bekle(evHucum, depSavunma)`). Olculdu,
 *    +5 reyting verilen santrfor:
 *       genel  84 -> 89   (ekranda yazan sayi)
 *       hucum  83,25 -> 83,25
 *       orta   56 -> 56 · defans 32,85 -> 32,85 · kaleci 15 -> 15
 *    Yani antrenman ekrandaki sayiyi buyutuyor, SAHADA hicbir sey
 *    degistirmiyordu.
 *
 * 2) `giydir()` her acilista oyuncuyu DEFTERDEN giydiriyor. Defterde
 *    antrenman kazanci olmadigi icin reyting geri aliniyordu. Olculdu,
 *    kullanicinin kendi kaydinda (Achraf Hakimi):
 *       90 -> antrenmanla 94 -> sayfa yenilenince TEKRAR 90
 *    Yani kazanc yalniz sahaya degil, EKRANA da kalici gelmiyordu.
 *
 * COZUM YENI MODEL DEGIL: dogru kapi ZATEN burada. `kayittanGiydir()`
 * defterdeki `reytingHam` ile tabanin farkini aliyor ve ayni farki
 * `hucum`/`orta`/`defans`a ekliyor. Antrenman o kapidan gecmiyordu.
 * Artik geciyor: kazanc deftere yazilir, ozellikler AYNI formulle
 * guncellenir. Iki yerde iki ayri hesap YOK.
 *
 * @param {object} lig              yazilacak lig (defter burada durur)
 * @param {object} oyuncu           kadro icindeki oyuncu nesnesi
 * @param {number} yeniReyting      antrenmanin hesapladigi yeni reyting
 * @param {object} kurallar
 * @returns {{islendi:boolean, once:number, sonra:number, delta:number}}
 */
export function antrenmanKazanciniIsle(lig, oyuncu, yeniReyting, kurallar) {
  const bos = { islendi: false, once: 0, sonra: 0, delta: 0 };
  if (!lig || !oyuncu || !oyuncu.id) return bos;
  const yr = Number(yeniReyting);
  if (!Number.isFinite(yr)) return bos;

  const g = gelisimKurallari(kurallar);
  const d = defteriHazirla(lig, true);        // YAZMA yolu: defter kurulabilir
  if (!d || !d.oyuncular) return bos;

  const taban = tabanAl(oyuncu);
  let kayit = d.oyuncular[oyuncu.id];
  if (!kayit || !kayit.taban) {
    /* Oyuncunun defter kaydi yoksa SIMDI kurulur. Taban, oyuncunun
       havuzdaki hali; boylece delta hep ayni yerden olculur. */
    kayit = {
      taban: taban,
      yas: Number.isFinite(Number(oyuncu.yas)) ? Number(oyuncu.yas) : taban.yas,
      reytingHam: taban.reyting,
      hizHam: Number.isFinite(Number(oyuncu.hizHam)) ? Number(oyuncu.hizHam) : taban.hiz,
      /* POTANSIYELI YENIDEN TANIMLAMA — 17 Kas 2026, sinama yakaladi.
         Ilk yamam burada `potansiyel(oyuncu, kurallar)` cagiriyordu;
         `kayittanGiydir()` de onu oyuncuya yaziyor. Sonuc: antrenman
         kapisindan gecen oyuncunun POTANSIYELI degisiyordu. Olculdu,
         potansiyeli 80 olan 28 yasindaki oyuncu 70'e dustu ve
         `Math.min(pot, ...)` her kazanci sildi — antrenmani
         duzeltirken antrenmani baska bir yerden kirmisim.
         Bu kapinin isi reyting kazancini islemek; potansiyel
         `giydir()` ve `sezonuIsle()` tarafindan yonetilir, burada
         DOKUNULMAZ. Oyuncuda gecerli bir potansiyel varsa KORUNUR. */
      potansiyel: Number.isFinite(Number(oyuncu.potansiyel))
        ? Number(oyuncu.potansiyel) : potansiyel(oyuncu, kurallar),
      sezonSayisi: Number(d.gecenSezon) || 0,
    };
    d.oyuncular[oyuncu.id] = kayit;
  }
  const once = Number(kayit.reytingHam);
  kayit.reytingHam = Math.round(yr * 100) / 100;
  /* G2-1 (25 Kas): kazanc sezon satirinda da durur; yoksa buyuk degisim (441de 8) kayittan aciklanamiyordu. */
  { const k2 = Math.round((Number(kayit.antrenmanSezon) || 0) * 100 + (kayit.reytingHam - once) * 100) / 100; if (k2) kayit.antrenmanSezon = Math.round(k2 * 100) / 100; else delete kayit.antrenmanSezon; }
  /* Ozellikleri GIYDIRME ile ayni islev yazar — tek formul. */
  kayittanGiydir(oyuncu, kayit, g);
  return { islendi: true, once: once, sonra: kayit.reytingHam,
    delta: Math.round((kayit.reytingHam - once) * 100) / 100 };
}

/** Secilen ozelligin ek kazanci (kayit.ozel, ozellik basina en cok OZEL_TAVAN). @returns {number} gercekte eklenen */
export const OZEL_TAVAN = 8;
export function ozellikKazanci(lig, oyuncu, alan, miktar, kurallar) {
  const d = defteriHazirla(lig, true), k0 = d && d.oyuncular && oyuncu && d.oyuncular[oyuncu.id]; if (!k0 && miktar > 0) antrenmanKazanciniIsle(lig, oyuncu, Number.isFinite(Number(oyuncu.reytingHam)) ? Number(oyuncu.reytingHam) : Number(oyuncu.reyting), kurallar);
  const k = d && d.oyuncular && d.oyuncular[oyuncu && oyuncu.id]; if (!k || !['hiz', 'hucum', 'orta', 'defans', 'kaleci'].includes(alan) || !(miktar > 0)) return 0;
  if (!k.ozel) k.ozel = {}; const a = Number(k.ozel[alan]) || 0, b = Math.min(OZEL_TAVAN, Math.round((a + miktar) * 1000) / 1000); k.ozel[alan] = b; kayittanGiydir(oyuncu, k, gelisimKurallari(kurallar)); return Math.round((b - a) * 1000) / 1000;
}

/** Sahipsiz oyuncunun yaslandirilacagi sezon sayisi. Kurgusal genc (K-DL19, genc-uretimi.js) havuza `dogumGecen`
    sezon gecmisken girer; ondan onceki sezonlari YASAMAMISTIR. Olmasa 5. sezonda dogan 16 yasindaki genc ilk
    giydir'de 21 yasinda gorunurdu (29 Kas, baglamadan once bulundu). Gercek oyuncuda alan yok -> eski davranis. */
export function sahipsizSezon(o, d) {
  const dogum = Math.max(0, Number(o && o.dogumGecen) || 0);
  return Math.max(0, (Number(d && d.gecenSezon) || 0) - dogum);
}

export function giydir(oyuncular, lig, kurallar) {
  const g = gelisimKurallari(kurallar);
  // DIKKAT: burada `g.acik` denetlenMEZ, bilerek. Defter OLMUS BITMIS
  // sezonlarin kaydidir; kural sonradan kapatilinca o sezonlar geri
  // alinmaz. Kapatmak YENI islemeyi durdurur (sezonuIsle bakar), eskiyi
  // silmez. Aksi halde oyuncu nesneleri lig icinde gelismis, havuzdan
  // tazelenen kadro ise gelismemis gorunur — iki ayri reyting, biri
  // ekranda biri sahada. Sessiz yanlis sayinin tam tanimi.
  if (!lig) {
    return { giydirilen: 0, defterden: 0, sahipsiz: 0, havuzHali: 0, bozuk: 0 };
  }
  const d = defteriHazirla(lig, false);   // SALT OKUMA: defteri yaratma
  // NE YANLISTI: sezon gecmemisken (gecenSezon = 0) butun oyuncular
  // giydirilip hicbiri SAYILMIYORDU: 19.106 oyuncu giydirildikten sonra
  // donus "giydirilen: 0" diyordu. Ekranda yazan sayi yapilan isi
  // tutmali — kucuk de olsa ayni sinif.
  let defterden = 0, sahipsiz = 0, bozuk = 0, havuzHali = 0;
  for (const o of (oyuncular || [])) {
    if (!o || !o.id) continue;
    const kayit = d.oyuncular[o.id];
    if (kayit && kayit.taban) {
      kayittanGiydir(o, kayit, g);
      if (o.gelisimBozuk) bozuk++;
      defterden++;
      continue;
    }
    const taban = tabanAl(o);
    const gecen = sahipsizSezon(o, d);
    if (gecen <= 0) {
      // Henuz sezon gecmedi: oyuncu havuzdaki hali. Daha onceki bir
      // giydir cagrisinin izini temizle.
      kayittanGiydir(o, {
        taban, yas: taban.yas, reytingHam: taban.reyting, hizHam: taban.hiz,
        potansiyel: potansiyel(o, kurallar), sezonSayisi: 0,
      }, g);
      havuzHali++;
      continue;
    }
    const ileri = onIzle(o, gecen, { kurallar, oynamaPayi: 0 });
    kayittanGiydir(o, {
      taban, yas: ileri.son.yas, reytingHam: ileri.son.reytingHam,
      hizHam: ileri.son.hizHam, potansiyel: ileri.potansiyel,
      sezonSayisi: gecen,
    }, g);
    o.gelisimSahipsiz = true;
    sahipsiz++;
  }
  return { giydirilen: defterden + sahipsiz + havuzHali,
    defterden, sahipsiz, havuzHali, bozuk };
}

/**
 * Ligin butun kadrolarini (ve varsa sabit onbirlerini) giydirir.
 * sabitOnbir localStorage'a kadrodan AYRI kopyalandigi icin
 * (JSON.stringify ayni nesneyi iki kere yazar) o da giydirilmeli;
 * yoksa sahaya eski reytingli kopya cikar — sessiz yanlis sayi.
 * @param {object} lig
 * @param {object} [kurallar]
 * @returns {{takim:number, oyuncu:number}}
 */
export function ligiGiydir(lig, kurallar) {
  if (!lig || !Array.isArray(lig.takimlar)) return { takim: 0, oyuncu: 0 };
  let oyuncu = 0;
  for (const t of lig.takimlar) {
    if (Array.isArray(t.kadro)) oyuncu += giydir(t.kadro, lig, kurallar).giydirilen;
    if (Array.isArray(t.sabitOnbir)) giydir(t.sabitOnbir, lig, kurallar);
  }
  if (Array.isArray(lig.serbestHavuz)) giydir(lig.serbestHavuz, lig, kurallar);
  if (Array.isArray(lig.waiverListesi)) giydir(lig.waiverListesi, lig, kurallar);
  return { takim: lig.takimlar.length, oyuncu };
}

/* ============================================================
   SEZONU ISLE
   ============================================================ */

/* KAYIT BOYU (25 Kas 2026, G-131; OLCULDU): gelisim defteri sezonda ~47 bin harf buyuyordu (20 sezonda 0,97 milyon; 16 takimda 8 sezonda 0,77 milyon).
   Dort ligli dunyada tarayici siniri (5,2 milyon harf) ~16. sezonda dolardi. Son iki sezon tam ayrintiyla, daha eskisi ozet (sezon, yas, eski, yeni, degisim)
   saklanir; kadrodan cikanin yalniz son uc sezonu. Reyting, yas, potansiyel ve taban hic degismez. */
export function gecmisiSadelestir(kayit, kadroda, tut) {
  const n = kadroda ? tut : Math.min(tut, 3), tam = kadroda ? 2 : 1, l = (kayit.gecmis || []).slice(-n);
  kayit.gecmis = l.map((x, i) => (i >= l.length - tam || !x || x.ham === undefined) ? x
    : Object.assign({ indeks: x.indeks, sezon: x.sezon, yas: x.yas, eski: x.eski, yeni: x.yeni, degisim: x.degisim }, x.antrenman ? { antrenman: x.antrenman } : {}));
}

/**
 * SEZON SONU: butun kadrolardaki oyuncularin yasi +1, reytingi yas
 * egrisine gore degisir. Defteri yazar ve oyuncu nesnelerini giydirir.
 *
 * BIR SEZON BIR KERE: ayni sezon ikinci kez verilirse islem YAPILMAZ
 * ve {atlandi:true} doner. (draftBitir'in iki kez cagrilmasi daha once
 * lig kurulmamasina yol acmisti; ayni korumayi bastan koyuyoruz.)
 *
 * @param {object} lig
 * @param {object} kurallar
 * @param {{sezon?:string, havuz?:Array}} [secenek] sezon verilmezse
 *        lig.sezon kullanilir; havuz verilirse sahipsizler de giydirilir
 * @returns {{atlandi:boolean, sebep?:string, sezon:string, indeks:number,
 *            oynamaKaynagi:string, satirlar:Array, ozet:object}}
 */
export function sezonuIsle(lig, kurallar, secenek) {
  const g = gelisimKurallari(kurallar);
  const s = secenek || {};
  const sezon = String(s.sezon || (lig && lig.sezon) || '');
  if (!g.acik) {
    return { atlandi: true, sebep: 'Gelişim kuralı kapalı.',
      sezon, indeks: 0, oynamaKaynagi: 'yok', satirlar: [], ozet: {} };
  }
  // TEK YAZMA YERI: defter burada olusturulur (okuma yollari olusturmaz).
  const d = defteriHazirla(lig, true);
  if (sezon && d.islenenSezonlar.indexOf(sezon) >= 0) {
    return { atlandi: true,
      sebep: sezon + ' sezonu için gelişim daha önce işlendi; iki kez uygulanmaz.',
      sezon, indeks: d.gecenSezon, oynamaKaynagi: 'yok', satirlar: [], ozet: {} };
  }

  const paylar = oynamaPaylari(lig, kurallar);
  const indeks = d.gecenSezon + 1;
  const satirlar = [];

  for (const t of (lig.takimlar || [])) {
    for (const o of (t.kadro || [])) {
      if (!o || !o.id) continue;
      const taban = tabanAl(o);
      let kayit = d.oyuncular[o.id];

      // Deftere ilk giris: sahipsiz gecirdigi sezonlari once ileri sar,
      // yoksa ekranda gorunen hali ile defter birbirini tutmaz.
      if (!kayit || !kayit.taban) {
        const pot = potansiyel(o, kurallar);
        let durum = {
          id: o.id, kaleciMi: o.mevki === 'KL',
          yas: taban.yas, reytingHam: taban.reyting, hizHam: taban.hiz,
        };
        const gecen = sahipsizSezon(o, d);
        if (gecen > 0) {
          durum = onIzle(o, gecen,
            { kurallar, oynamaPayi: 0, potansiyel: pot, durum }).son;
        }
        kayit = d.oyuncular[o.id] = {
          taban, potansiyel: pot, sezonSayisi: d.gecenSezon,
          // kaleciMi/mevki deftere YAZILIR: kadrodan cikan oyuncunun
          // kaydini sezon sonunda yaslandirmak icin (asagidaki sahipsiz
          // kayit taramasi) oyuncu nesnesi elimizde olmayacak.
          kaleciMi: o.mevki === 'KL', mevki: o.mevki,
          yas: durum.yas, reytingHam: durum.reytingHam, hizHam: durum.hizHam,
          gecmis: [],
        };
      }

      const pay = payiAl(paylar, o.id);
      const payOlculdu = payOlculduMu(paylar, o.id);
      const a = gelistir({
        id: o.id, kaleciMi: o.mevki === 'KL',
        yas: kayit.yas, reytingHam: kayit.reytingHam, hizHam: kayit.hizHam,
      }, { kurallar, potansiyel: kayit.potansiyel, oynamaPayi: pay, indeks });

      kayit.yas = a.yeniYas;
      kayit.reytingHam = a.yeni;
      kayit.hizHam = a.yeniHiz;
      kayit.sezonSayisi = indeks;
      kayit.gecmis = (kayit.gecmis || []).concat([{
        indeks, sezon, yas: a.yas, eski: a.eski, yeni: a.yeni,
        degisim: a.degisim, carpimDegisimi: a.carpimDegisimi,
        kirpildi: a.kirpildi, tavan: a.tavan,
        ham: a.ham, oynama: a.oynamaCarpani,
        oynamaPayi: yuvarla(pay, 3), fren: a.fren, sapma: a.sapmaCarpani,
        sayisalHata: a.sayisalHata,
        ...(Number(kayit.antrenmanSezon) ? { antrenman: kayit.antrenmanSezon } : {}),   // G2-1: sezon icinde antrenmandan gelen (eski, bu kazancla birlikte okunur)
        // Damga OYUNCU BASINA: kismi kapsamda bir oyuncunun payi
        // olculmus, digerinin payi varsayilan olabilir. Ligin genel
        // kaynagini yazmak o farki gizlerdi.
        oynamaKaynagi: payOlculdu ? paylar.kaynak : 'tahmin',
      }]);
      gecmisiSadelestir(kayit, true, Math.max(1, sayi(g.gecmisTut, 12)));
      delete kayit.antrenmanSezon;

      kayittanGiydir(o, kayit, g);
      satirlar.push({
        takim: t.id, takimAd: t.ad, id: o.id, ad: o.ad, mevki: o.mevki,
        yas: a.yeniYas, eskiReyting: Math.round(a.eski),
        yeniReyting: Math.round(a.yeni), degisim: a.degisim,
        potansiyel: kayit.potansiyel, oynamaPayi: yuvarla(pay, 3),
        payOlculdu, sayisalHata: a.sayisalHata,
        ham: a.ham, fren: a.fren, sapma: a.sapmaCarpani,
      });
    }
  }

  // ---- KADRODAN CIKMIS OYUNCULARIN KAYITLARI --------------------
  // NE YANLISTI: sezonuIsle yalnizca lig.takimlar[].kadro dolasiyordu.
  // Serbest havuza / waiver'a dusen oyuncunun defter kaydi bir daha
  // yaslanmiyordu: 22 yasinda draftta alinip 1. sezon sonu birakilan
  // oyuncu, 5 sezon sonra hala 23 yas / ~71,5 reyting gorunuyordu; hic
  // alinmamis ayni dogum yili ikizi ise 27 yas / ~77 oluyordu. Ekranda
  // ikisini ayirt eden hicbir sey yoktu ve kullanici 5 sezon once
  // birakilmis oyuncuyu bugunku piyasada 4 yas genc satin alabiliyordu.
  // NEDEN BOYLE DUZELTILDI: tek dogru kaynak defter oldugu icin,
  // defterdeki HER kayit bu sezona kadar getirilir. Oynama payi 0 —
  // kadrosuz oyuncu mac oynamaz. Etkisiz-tekrarlanabilir: sezonSayisi
  // zaten `indeks` olan kayda dokunulmaz, tohumlar sezon numarasindan
  // geldigi icin ayni girdi ayni sonucu verir.
  let sahipsizKayit = 0;
  // Eski kayitlarda `kaleciMi` alani YOK (bu alan bu duzeltmeyle
  // eklendi). Kayit giydirilirken tamamlaniyor, ama henuz hic
  // giydirilmemis bir kayit kalirsa mevkisini havuzdan okuyoruz:
  // yoksa kaleci saha oyuncusu egrisiyle yaslanirdi.
  let havuzHaritasi = null;
  const mevkiBul = (id) => {
    if (!Array.isArray(s.havuz)) return undefined;
    if (!havuzHaritasi) {
      havuzHaritasi = new Map();
      for (const x of s.havuz) if (x && x.id) havuzHaritasi.set(String(x.id), x.mevki);
    }
    return havuzHaritasi.get(String(id));
  };
  for (const id of Object.keys(d.oyuncular)) {
    const k = d.oyuncular[id];
    if (!k || !k.taban) continue;
    const gecen = indeks - sayi(k.sezonSayisi, 0);
    if (gecen <= 0) continue;
    if (k.kaleciMi === undefined) {
      const mv = mevkiBul(id);
      if (mv !== undefined) { k.kaleciMi = (mv === 'KL'); if (!k.mevki) k.mevki = mv; }
    }
    const ileri = onIzle({ id, mevki: k.kaleciMi ? 'KL' : (k.mevki || '') }, gecen, {
      kurallar, oynamaPayi: 0, potansiyel: k.potansiyel,
      baslangicIndeks: sayi(k.sezonSayisi, 0) + 1,
      durum: { id, kaleciMi: !!k.kaleciMi, yas: k.yas,
        reytingHam: k.reytingHam, hizHam: k.hizHam },
    });
    const yeniGecmis = ileri.satirlar.map(a => ({
      indeks: a.indeks, sezon: (a.indeks === indeks ? sezon : ''),
      yas: a.yas, eski: a.eski, yeni: a.yeni,
      degisim: a.degisim, carpimDegisimi: a.carpimDegisimi,
      kirpildi: a.kirpildi, tavan: a.tavan, sayisalHata: a.sayisalHata,
      ham: a.ham, oynama: a.oynamaCarpani, oynamaPayi: 0,
      fren: a.fren, sapma: a.sapmaCarpani, oynamaKaynagi: 'kadrosuz',
    }));
    k.yas = ileri.son.yas;
    k.reytingHam = ileri.son.reytingHam;
    k.hizHam = ileri.son.hizHam;
    k.sezonSayisi = indeks;
    k.gecmis = (k.gecmis || []).concat(yeniGecmis);
    gecmisiSadelestir(k, false, Math.max(1, sayi(g.gecmisTut, 12)));
    sahipsizKayit++;
  }

  d.gecenSezon = indeks;
  if (sezon) d.islenenSezonlar = d.islenenSezonlar.concat([sezon]).slice(-60);

  // Kadro disindakiler: defteri sismesin diye kaydedilmez, hesaplanir.
  if (Array.isArray(s.havuz)) giydir(s.havuz, lig, kurallar);
  ligiGiydir(lig, kurallar);

  const gelisen = satirlar.filter(x => x.degisim > 0.05);
  const erisen = satirlar.filter(x => x.degisim < -0.05);
  const sirali = satirlar.slice().sort((a, b) => b.degisim - a.degisim);
  const tahminli = satirlar.filter(x => !x.payOlculdu).length;
  const hatali = satirlar.filter(x => x.sayisalHata).length;
  return {
    atlandi: false, sezon, indeks, oynamaKaynagi: paylar.kaynak,
    satirlar,
    ozet: {
      oyuncu: satirlar.length,
      gelisen: gelisen.length, erisen: erisen.length,
      enCokGelisen: sirali.slice(0, 5),
      enCokErisen: sirali.slice(-5).reverse(),
      ortalamaDegisim: satirlar.length
        ? yuvarla(satirlar.reduce((t, x) => t + x.degisim, 0) / satirlar.length, 2)
        : 0,
      // Kadrodan cikmis oyuncularin kayitlari da bu sezona getirildi.
      kadrosuzKayit: sahipsizKayit,
      // Payi OLCULEMEYEN (varsayilan kullanilan) oyuncu sayisi.
      tahminliOyuncu: tahminli,
      oynamaKapsami: paylar.kapsam,
      // Oynama suresi olculemediyse ya da KISMEN olculduyse bunu EKRANDA
      // yazmak sart: aksi halde tahmini bir pay olculmus gibi gorunur.
      oynamaUyarisi: paylar.uyari || null,
      // Sayi uretilemeyen oyuncu varsa (bozuk egri tablosu) bu da
      // EKRANA cikar; sessiz kalmaz.
      sayisalHataUyarisi: hatali
        ? (hatali + ' oyuncu için gelişim sayısı üretilemedi (eğri tablosu '
          + 'bozuk olabilir); o oyuncular olduğu yerde bırakıldı.')
        : null,
    },
  };
}

/* ============================================================
   EKRAN YARDIMCILARI
   ============================================================ */

/**
 * Bir takimin gelisim dokumu — "kim gelisti, kim eridi, kim tavanina
 * ne kadar yakin".
 * @param {object} lig
 * @param {string} takimId
 * @param {object} [kurallar]
 * @returns {Array<{id, ad, yas, reyting, potansiyel, bosluk, kalanBant,
 *            gelisebilir, gecmis}>}
 */
export function gelisimDokumu(lig, takimId, kurallar) {
  const g = gelisimKurallari(kurallar);
  const d = defteriHazirla(lig, false);   // SALT OKUMA: defteri yaratma
  const t = (lig.takimlar || []).find(x => x.id === takimId);
  if (!t) return [];
  return (t.kadro || []).map(o => {
    const k = d.oyuncular[o.id];
    const pot = k ? k.potansiyel : potansiyel(o, kurallar);
    const rey = k ? sayi(k.reytingHam, o.reyting) : sayi(o.reyting, 0);
    const son = k && k.gecmis && k.gecmis.length ? k.gecmis[k.gecmis.length - 1] : null;
    // BOSLUK yalniz "egrinin DAHA verebilecegi" kadardir. Ham
    // (potansiyel - reyting) farki 35 yasindaki oyuncuda 2,38 cikiyordu;
    // ekranda "2,4 puan gelisebilir" diye okunur ama o oyuncu bir daha
    // gelismez — tam da kacindigimiz sessiz yanlis sayi.
    const kalanBant = potansiyelBandi(sayi(o.yas, 24), g, o.mevki === 'KL');
    return {
      id: o.id, ad: o.ad, mevki: o.mevki, yas: o.yas,
      reyting: Math.round(rey), reytingHam: yuvarla(rey, 2),
      potansiyel: pot,
      kalanBant,
      gelisebilir: kalanBant > 0 && pot > rey,
      bosluk: yuvarla(Math.max(0, Math.min(pot - rey, kalanBant)), 2),
      sonDegisim: son ? son.degisim : 0,
      sonOynamaPayi: son ? son.oynamaPayi : null,
      gecmis: k ? (k.gecmis || []) : [],
    };
  }).sort((a, b) => b.sonDegisim - a.sonDegisim);
}

/**
 * Emeklilik yasina gelenler. Bu modul kimseyi SILMEZ, sadece listeler:
 * oyuncuyu sessizce yok etmek en kotu davranis olur. Kadrodan cikarma
 * / havuza dondurme karari ayri bir sistemin isi.
 * @param {object} lig
 * @param {object} [kurallar]
 * @returns {Array<{takim, id, ad, yas}>}
 */
export function emekliAdaylari(lig, kurallar) {
  const g = gelisimKurallari(kurallar);
  const yas = sayi(g.emeklilikYasi, 0);
  if (!yas) return [];
  const liste = [];
  for (const t of ((lig && lig.takimlar) || [])) {
    for (const o of (t.kadro || [])) {
      if (sayi(o.yas, 0) >= yas) {
        liste.push({ takim: t.id, takimAd: t.ad, id: o.id, ad: o.ad, yas: o.yas });
      }
    }
  }
  return liste.sort((a, b) => b.yas - a.yas);
}

/**
 * DENETIM: bir oyuncunun ekrandaki reytinginin nereden geldigini
 * satir satir yazar. "Ekrandaki her sayi bagimsiz dogrulanabilir
 * olmali" kuralinin bu moduldeki hali.
 * @param {object} lig
 * @param {string} oyuncuId
 * @returns {{bulundu:boolean, taban?:object, potansiyel?:number,
 *            satirlar?:Array<string>}}
 */
export function denetimDokumu(lig, oyuncuId) {
  const d = defteriHazirla(lig, false);   // SALT OKUMA: defteri yaratma
  const k = d.oyuncular[oyuncuId];
  if (!k) {
    return { bulundu: false,
      satirlar: ['Bu oyuncu hiç kadroya girmemiş; sahipsiz olarak '
        + d.gecenSezon + ' sezon yaşlandırıldı (oynama payı 0).'] };
  }
  const satirlar = [
    'Havuzdaki hâli: ' + k.taban.yas + ' yaş, ' + k.taban.reyting + ' reyting.',
    'Potansiyel (id\'den tohumlu): ' + k.potansiyel + '.',
  ];
  for (const s of (k.gecmis || [])) {
    if (s.ham === undefined) {   // ozet satir: carpanlar saklanmadi, uydurulmaz
      satirlar.push(s.indeks + '. sezon (' + (s.sezon || '-') + '): ' + s.yas + ' yaş · ' + s.eski + ' → ' + s.yeni + ' (' + (s.degisim >= 0 ? '+' : '') + s.degisim + ')');
      continue;
    }
    const carpim = (s.carpimDegisimi === undefined) ? s.degisim : s.carpimDegisimi;
    satirlar.push(s.indeks + '. sezon (' + (s.sezon || '-') + '): ' + s.yas
      + ' yaş · eğri ' + (s.ham >= 0 ? '+' : '') + s.ham
      + ' × oynama ' + s.oynama + ' (pay ' + s.oynamaPayi
      + (s.oynamaKaynagi === 'tahmin' ? ', TAHMİN'
        : (s.oynamaKaynagi === 'kismi' ? ', KISMİ ÖLÇÜM'
          : (s.oynamaKaynagi === 'kadrosuz' ? ', KADROSUZ' : '')))
      + ') × fren ' + s.fren + ' × sapma ' + s.sapma
      + ' = ' + (carpim >= 0 ? '+' : '') + carpim
      + (s.kirpildi
          ? ' ama ' + s.tavan + ' tavanında kesildi → ' + (s.degisim >= 0 ? '+' : '')
            + s.degisim
          : '')
      + ' → ' + s.yeni
      + (Number(s.antrenman) ? ' (sezon içinde antrenmandan ' + (s.antrenman >= 0 ? '+' : '') + s.antrenman + ')' : ''));
  }
  satirlar.push('Şimdi: ' + sayi(k.yas, '?') + ' yaş, '
    + yuvarla(sayi(k.reytingHam, sayi(k.taban.reyting, 0)), 2)
    + ' (ekranda ' + Math.round(sayi(k.reytingHam, sayi(k.taban.reyting, 0)))
    + ').');
  if (!Number.isFinite(Number(k.reytingHam))) {
    satirlar.push('UYARI: kayıttaki reyting sayı değil (kayıt bozulmuş); '
      + 'oyuncu havuz reytingine döndü.');
  }
  return { bulundu: true, taban: k.taban, potansiyel: k.potansiyel, satirlar };
}

/* ============================================================
   KENDINI SINAMA
   ============================================================ */

/** Sinama icin sahte oyuncu — havuz oyuncusunun butun alanlari. */
function sinaOyuncu(id, uzer) {
  return Object.assign({
    id, ad: 'Sınama ' + id, mevki: 'OS', yas: 22, reyting: 70,
    hucum: 70, orta: 70, defans: 70, hiz: 70, kaleci: 8, deger: 1.0,
  }, uzer || {});
}

/** Sinama icin tek takimli sahte lig. */
function sinaLig(kadro) {
  return { sezon: 'S0', takimlar: [{ id: 'A', ad: 'A Takımı', kadro: kadro || [] }],
    sonuclar: [], oynananHafta: 0 };
}

/**
 * MODULUN KENDI SINAMASI — tarayici konsolunda kosturulur:
 *   import('./gelisim.js?v=1797972897').then(m => console.table(m.gelisimiSina(kurallar).satirlar))
 *
 * Her satir SOMUT bir girdi -> cikti karsilastirmasidir; beklenen
 * sayilarin yanina nereden geldigi yazilidir. Hicbir satir Math.random
 * ya da tarih kullanmaz, ayni girdi her zaman ayni sonucu verir.
 *
 * @param {object} [kurallar] tam kural nesnesi (yoksa varsayilanlar)
 * @returns {{tumu:boolean, gecti:number, basarisiz:number, satirlar:Array}}
 */
export function gelisimiSina(kurallar) {
  const g = gelisimKurallari(kurallar);
  const satirlar = [];
  let gecti = 0, basarisiz = 0;

  function bak(ad, beklenen, gercek, not) {
    let olur;
    if (typeof beklenen === 'number' && typeof gercek === 'number') {
      olur = Math.abs(beklenen - gercek) < 0.005;
    } else {
      olur = String(beklenen) === String(gercek);
    }
    if (olur) gecti++; else basarisiz++;
    satirlar.push({ ad, beklenen, gercek, gecti: olur, not: not || '' });
  }

  // ---- 1. DEGER TABANI (olumcul 1) -----------------------------
  bak('deger · 0,03M oyuncu, hiç gelişim yok', 0.03,
    degerHesapla(0.03, 24, 0, 24, g),
    'Havuzda 0,03 olan 3165 oyuncu var (OLCULDU). Eski kod 0,05 '
    + 'döndürüyordu: hiç sezon oynatmadan +%67.');
  bak('deger · erimiş oyuncu tabana takılır', 0.05,
    degerHesapla(0.05, 30, -8, 36, g),
    'Eski kod 0,0039 → ekranda "0,00" yazıyordu.');
  bak('deger · 0,80M oyuncu 70→80 reyting', 8.06,
    degerHesapla(0.80, 24, 10, 24, g),
    'Havuzun 80 reyting medyanı 8,00M (OLCULDU) — dayanak var.');
  bak('deger · 0,80M oyuncu 70→85 reyting', 25.60,
    degerHesapla(0.80, 24, 15, 24, g),
    'Havuzun 85 reyting medyanı 25,00M (OLCULDU).');
  bak('deger · 0,03M oyuncu 10 reyting gelişti', 0.30,
    degerHesapla(0.03, 24, 10, 24, g),
    'Taban artık SONUÇTA ve kendi değerini aşmıyor; gelişim işliyor.');

  // ---- 2. KALECI SIMETRISI (olumcul 5) -------------------------
  bak('bant · 18 yaş saha oyuncusu', 14.9, potansiyelBandi(18, g, false),
    'Eğrinin 18-26 arası artı toplamı.');
  bak('bant · 18 yaş KALECI saha ile AYNI', potansiyelBandi(18, g, false),
    potansiyelBandi(18, g, true),
    'Eski kod kaleciye 24,30 bant veriyordu (OLCULDU): 2,12 kat '
    + 'gelişim avantajı ve "en genç iyi kaleciyi al" baskın stratejisi.');
  bak('eğri · kaleci yıllığı GEÇ yaşamaya devam ediyor', 3.3,
    egriDegeri(18, g, true),
    '18 yaşındaki kaleci 15 yaşındaki saha oyuncusu gibi gelişir; '
    + 'kayma yalnızca BANTTAN çıkarıldı.');
  const gBant = gelisimKurallari({ gelisim: Object.assign({}, g,
    { kaleciKaymasiBanda: true }) });
  bak('bant · kaleciKaymasiBanda=true eski hâli geri verir', 24.3,
    potansiyelBandi(18, gBant, true),
    'Eski davranış bir kuralla geri alınabilir (isteyen açar).');
  const kaleciP = sinaOyuncu('sina-kl', { mevki: 'KL', yas: 20, reyting: 80 });
  const sahaP = sinaOyuncu('sina-kl', { mevki: 'OS', yas: 20, reyting: 80 });
  bak('potansiyel · aynı id/yaş/reytingte kaleci = saha',
    potansiyel(sahaP, kurallar), potansiyel(kaleciP, kurallar),
    'Aynı tohum, aynı bant → bire bir aynı sayı. Eski kod: saha 87,9 · '
    + 'kaleci 94,0 (OLCULDU).');

  // ---- 3. BOZUK EGRI TABLOSU (olumcul 6) -----------------------
  const gStr = gelisimKurallari({ gelisim: { egri: [[18, '2.90'], [24, '0.90'],
    [30, '-0.60']] } });
  bak('eğri · string değerli tablo (21 yaş)', 1.9, egriDegeri(21, gStr),
    'Eski kod NaN döndürüyordu; kayda null gidip oyuncu sessizce havuz '
    + 'reytingine dönüyordu.');
  const gSirasiz = gelisimKurallari({ gelisim: { egri: [[24, 0.9], [18, 2.9],
    [30, -0.6]] } });
  bak('eğri · sırasız tablo (21 yaş)', 1.9, egriDegeri(21, gSirasiz),
    'Eski kod 0 döndürüyordu: kimse gelişmiyor, uyarı da yok.');
  bak('bant · sırasız tabloda da çalışır', true,
    potansiyelBandi(21, gSirasiz) > 0, '');
  const gCop = gelisimKurallari({ gelisim: { egri: 'bozuk' } });
  bak('eğri · tablo hiç tablo değilse varsayılana döner', 2.9,
    egriDegeri(18, gCop), 'Sessizce sıfır gelişim üretmez.');

  // ---- 4. OYNAMA PAYI KAPSAMI (olumcul 2) ----------------------
  function payLig(kayitli, kayitsiz, ad2) {
    const l = { takimlar: [
      { id: 'A', ad: 'A', kadro: [sinaOyuncu('p1'), sinaOyuncu('p2')] },
      { id: 'B', ad: 'B', kadro: [sinaOyuncu('p3')] }] , sonuclar: [] };
    for (let i = 0; i < kayitsiz; i++) {
      l.sonuclar.push({ hafta: i + 1, ev: 'A', dep: 'B', evGol: 1, depGol: 0 });
    }
    for (let i = 0; i < kayitli; i++) {
      const m = { hafta: kayitsiz + i + 1, ev: 'A', dep: 'B', evGol: 1, depGol: 0 };
      if (ad2) { m.evOnbirIdler = ['p1']; m.depOnbirIdler = ['p3']; }
      else { m.evOnbirId = ['p1']; m.depOnbirId = ['p3']; }
      l.sonuclar.push(m);
    }
    return l;
  }
  const tam = oynamaPaylari(payLig(14, 0), kurallar);
  bak('oynama · tam kapsam kaynağı', 'olculen', tam.kaynak, '');
  bak('oynama · her maç oynayanın payı', 1, tam.pay.p1, '');
  bak('oynama · hiç oynamayanın payı', 0, tam.pay.p2, '');
  bak('oynama · tam kapsamda uyarı YOK', 'null', String(tam.uyari), '');
  const kismi = oynamaPaylari(payLig(4, 10), kurallar);
  bak('oynama · kısmi kapsam kaynağı', 'kismi', kismi.kaynak,
    'Eski kod "olculen" diyordu, uyarı yazmıyordu.');
  bak('oynama · kısmi kapsamda pay DOĞRU', 1, kismi.pay.p1,
    'Eski kod 4/14 = 0,286 veriyordu: o sezonun gelişiminin %61\'i '
    + 'sessizce kayboluyordu.');
  bak('oynama · kısmi kapsamda uyarı DOLU', true, !!kismi.uyari, '');
  bak('oynama · kapsam oranı', 0.2857, kismi.kapsam, '4/14');
  const hic = oynamaPaylari(payLig(0, 14), kurallar);
  bak('oynama · hiç kayıt yoksa kaynak', 'tahmin', hic.kaynak, '');
  bak('oynama · hiç kayıt yoksa uyarı DOLU', true, !!hic.uyari, '');
  const ikinciAd = oynamaPaylari(payLig(14, 0, true), kurallar);
  bak('oynama · evOnbirIdler adı da okunur', 1, ikinciAd.pay.p1,
    'piyasa.js bu adı yazıyor; tek isimle yamalanırsa sessizce kapalı '
    + 'kalmasın diye iki ad da kabul edilir.');

  // ---- 5. SALT OKUMA DEFTERI YARATMAZ (olumcul 4) --------------
  const okLig = sinaLig([sinaOyuncu('p9')]);
  giydir(okLig.takimlar[0].kadro, okLig, kurallar);
  gelisimDokumu(okLig, 'A', kurallar);
  denetimDokumu(okLig, 'p9');
  ligiGiydir(okLig, kurallar);
  bak('defter · okuma yolları anahtarı YARATMAZ', 'yok',
    okLig.gelisimDefteri === undefined ? 'yok' : 'var',
    'piyasa.js bu anahtarın VARLIĞINA bakıp yaş terimini sıfırlıyor; '
    + 'eski kod gelişim kapalıyken bile defteri yaratıyordu.');
  bak('defter · okuma yolunda değer SICRAMAZ', 1.0,
    okLig.takimlar[0].kadro[0].deger, '');

  // ---- 6. KADRODAN CIKAN OYUNCU YASLANIR (olumcul 3) ----------
  const birakilan = sinaOyuncu('sina-birakilan');
  const ikiz = sinaOyuncu('sina-ikiz');
  const lig2 = sinaLig([birakilan]);
  sezonuIsle(lig2, kurallar, { sezon: 'S1' });
  lig2.takimlar[0].kadro = [];                 // oyuncu birakildi
  sezonuIsle(lig2, kurallar, { sezon: 'S2' });
  sezonuIsle(lig2, kurallar, { sezon: 'S3' });
  sezonuIsle(lig2, kurallar, { sezon: 'S4' });
  const kayit = lig2.gelisimDefteri.oyuncular['sina-birakilan'];
  bak('kadrosuz · defterdeki yaş', 26, kayit.yas,
    'Eski kod 23\'te donuyordu (1. sezon sonu); 4 sezon sonra hâlâ 23.');
  bak('kadrosuz · işlenen sezon sayısı', 4, kayit.sezonSayisi, '');
  giydir([ikiz], lig2, kurallar);
  bak('kadrosuz · hiç alınmamış ikiziyle AYNI yaş', ikiz.yas, kayit.yas,
    'Ekranda ikisi arasında yaş farkı görünmemeli.');
  bak('kadrosuz · özet sayacı', true,
    sezonuIsle(lig2, kurallar, { sezon: 'S5' }).ozet.kadrosuzKayit >= 1, '');

  // ---- 7. IKI KEZ UYGULANMAZ / ETKISIZ-TEKRARLANABILIR --------
  const lig3 = sinaLig([sinaOyuncu('sina-tek')]);
  const ilk = sezonuIsle(lig3, kurallar, { sezon: 'T1' });
  const yine = sezonuIsle(lig3, kurallar, { sezon: 'T1' });
  bak('tekrar · aynı sezon ikinci kez', true, yine.atlandi === true, '');
  const r1 = lig3.takimlar[0].kadro[0].reytingHam;
  giydir(lig3.takimlar[0].kadro, lig3, kurallar);
  giydir(lig3.takimlar[0].kadro, lig3, kurallar);
  bak('tekrar · giydir iki kez = aynı reyting', r1,
    lig3.takimlar[0].kadro[0].reytingHam, 'Hesap daima gelisimTaban\'dan.');
  bak('tekrar · ilk işlem bir oyuncu işledi', 1, ilk.ozet.oyuncu, '');

  // ---- 8. TOHUM BOZULMASI -------------------------------------
  const tp = sinaOyuncu('sina-tohum');
  bak('tohum · potansiyel iki çağrıda aynı', potansiyel(tp, kurallar),
    potansiyel(tp, kurallar), '');
  const i1 = onIzle(tp, 5, { kurallar }).satirlar.map(x => x.yeni).join('|');
  const i2 = onIzle(tp, 5, { kurallar }).satirlar.map(x => x.yeni).join('|');
  bak('tohum · önizleme iki çağrıda aynı', i1, i2, '');

  // ---- 9. ONIZLE NEREDEN BASLIYOR (olumcul 7) -----------------
  const ileriKayit = onIzle(birakilan, 2, { kurallar, lig: lig2 });
  bak('önizleme · defter varsa BUGÜNKÜ yaştan başlar', 27,
    ileriKayit.satirlar[0].yas,
    'Oyuncu defterde 27 yaşında (5 sezon işlendi). Eski kod havuz hâli '
    + '22\'den başlayıp GEÇMİŞİ gösteriyordu.');
  bak('önizleme · sapma tohumu kayıttan devam eder', 6,
    ileriKayit.baslangicIndeks,
    'Eski kod her zaman 1\'den sayıyordu: ileriye dönük sayılar da '
    + 'gürültü kadar farklı çıkıyordu.');
  bak('önizleme · defterden başladı damgası', false,
    ileriKayit.tabandanBasladi, '');
  const ileriTaban = onIzle(birakilan, 2, { kurallar });
  bak('önizleme · lig verilmezse havuz hâlinden', 22,
    ileriTaban.satirlar[0].yas, '');
  bak('önizleme · havuzdan başladı damgası', true,
    ileriTaban.tabandanBasladi,
    'Ekranda "havuz hâlinden" yazılmalı — bu bayrak onun için.');

  return { tumu: basarisiz === 0, gecti, basarisiz, satirlar };
}

/* ============================================================
   YAMALAR — bu modulu bagla (ana oturum uygulayacak)
   ============================================================

   YAMA 1 · js/kurallar.js
     import satirlarina:
       import { VARSAYILAN_GELISIM } from './gelisim.js?v=1797972897';
     VARSAYILAN_KURALLAR icine, `ceza:` blogunun yanina:
       gelisim: VARSAYILAN_GELISIM,

   YAMA 2 · js/lig.js · haftaOynat() icindeki dondurulen mac nesnesi
     Oynama suresi OLCULEBILSIN diye onbir id'leri sonuca yazilmali.
     Su an:
         return {
           hafta: hafta.hafta, ev: m.ev, dep: m.dep,
           evGol: mac.evGol, depGol: mac.depGol,
           olaylar: mac.olaylar, istatistik: mac.istatistik,
         };
     Olacak (DORT satir eklendi — iki ad birden):
         return {
           hafta: hafta.hafta, ev: m.ev, dep: m.dep,
           evGol: mac.evGol, depGol: mac.depGol,
           evOnbirId: mac.evOnbir.map(o => o.id),
           depOnbirId: mac.depOnbir.map(o => o.id),
           evOnbirIdler: mac.evOnbir.map(o => o.id),
           depOnbirIdler: mac.depOnbir.map(o => o.id),
           olaylar: mac.olaylar, istatistik: mac.istatistik,
         };
     NEDEN DORT: kondisyon.js ve bu modul `evOnbirId`, piyasa.js ise
     `evOnbirIdler` bekliyor. Tek isimle yamalanirsa digeri SESSIZCE
     kapali kalir. (Bu modul artik iki adi da okur, ama piyasa.js
     okumuyor.) Yama sezon ORTASINDA uygulanabilir: oynamaPaylari
     kismi kapsami gorur, `kaynak:'kismi'` doner ve ekrana uyari basar.

   YAMA 3 · js/uygulama.js · acilista giydirme
     `kadro = kadro.map(o => havuz.oyuncular.find(x => x.id === o.id) || o);`
     satirindan HEMEN SONRA:
         if (lig) {
           giydir(havuz.oyuncular, lig, kurallar);
           ligiGiydir(lig, kurallar);
           kadro = kadro.map(o => havuz.oyuncular.find(x => x.id === o.id) || o);
         }
     Sirasi onemli: once havuz giydirilir, sonra kadro havuzdan tazelenir.

   YAMA 4 · js/uygulama.js · "Yeni sezona başla" dugmesi
     `kurallariYaz(kurallar);` satirindan SONRA, fikstur yenilenmeden once:
         const gel = sezonuIsle(lig, kurallar, { sezon: biten, havuz: havuz.oyuncular });
     (biten = eski sezon adi; dugmenin basinda
      `const biten = lig.sezon || kurallar.sezon;` olarak alinmali, cunku
      asagida lig.sezon yeni sezona yaziliyor.)
     Sonra `gel.ozet` ekrana basilir; `gel.ozet.oynamaUyarisi` doluysa
     MUTLAKA gosterilir.

   YAMA 5 · js/uygulama.js · import satirlari
         import { sezonuIsle, giydir, ligiGiydir, gelisimDokumu,
                  egriTablosu, denetimDokumu, onIzle, gelisimiSina }
           from './gelisim.js?v=1797972897';
     (surum.py `?v=` damgasini kendisi basar.)
     `onIzle` ekrana baglanirken MUTLAKA `{ kurallar, lig }` verilmeli:
     lig verilmezse kart oyuncunun HAVUZ halinden baslar ve donus
     nesnesinde `tabandanBasladi: true` olur — o durumda ekranda
     "havuz hâlinden" yazilmalidir.

   YAMA 6 · js/uygulama.js · YAYIN GELIRINI TAZELE (olculmus gercek 2)
     `lig.yayinGeliri` SADECE ligKur'da bir kere yaziliyor (js/lig.js:76).
     Maas fiyat() uzerinden reytinge eksponansiyel bagli (6 reytingde iki
     kat). OLCULDU (denetci, 15 kisilik gercek kadrolar, tam oynama):
     genc kadronun (ort 70 / yas 20) haftalik maasi 1 sezonda +%17,2,
     5 sezonda +%63,9 artiyor; yasli kadronun (ort 74 / yas 32) maasi
     5 sezonda -%32,4 dusuyor. Donmus yayin geliri bu makasi
     karsilamiyor: olculmus gercek 2'nin "sekiz takim da iflas etti"
     senaryosu birkac sezon icinde geri doner.
     sezonuIsle cagrisindan HEMEN SONRA:
         lig.yayinGeliri = dengeliYayinGeliri(
           lig.takimlar.map(t => t.kadro), kurallar);
     (`dengeliYayinGeliri` uygulama.js'te ZATEN import edilmis.)
     DIKKAT: katilim.js:604-618'deki `yayinGeliriniTazele` ayni isi
     yapiyor; o modul once baglanirsa IKISINI BIRDEN cagirma.

   BAGLAMA SIRASI KURALI · kondisyon.js ile
     `kondisyonluKadro()` cikisi `giydir`'e VERILMEMELI. kayittanGiydir
     hucum/orta/defans/hiz'i kosulsuz `taban + delta`dan yeniden yaziyor;
     kondisyon.js ise kopya uretip ayni alanlari kondisyon carpaniyla
     olcekliyor. Kopyalar `gelisimTaban`i da tasidigi icin giydir o
     kopyalarda da "calisir" ve kondisyon eksiltmesini SESSIZCE siler.
     SIRA: once giydirme, sonra kondisyon olcekleme; olcekli kopya asla
     giydirilmez.

   KURALLAR EKRANI UYARISI · kadro.butce ile
     `degerGuncelle: true` oldugu icin gelisen bir kadro, kullanici
     hicbir sey yapmadan "Bütçe aşıldı" uyarisi verebilir (kurallar.js
     `kadroyuDenetle` ham `deger` toplamina bakiyor). Kullaniciya neyin
     degistigi yazilmali ya da butce denetimi draft/transfer anina
     baglanmali.
   ============================================================ */
