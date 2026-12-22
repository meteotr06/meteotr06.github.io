// MEVKI UYUMU — yanlis mevkide oynamanin bedeli
//
// NEDEN VAR: ilk 11'i kullanici diziyor ama mevki uyumsuzlugunun hicbir
// bedeli yoktu; stoperi santrafor oynatmak BEDAVAYDI. Daha kotusu:
// takimGucu() oyuncuyu KENDI mevkisine gore grupluyor (mevkiGrubu(o.mevki)),
// yani sahada nereye dizdigin motoru hic ilgilendirmiyordu. 11 stoperle
// cikan takim "dev bir defans, yok sayilacak bir hucum" aliyordu ve
// dizilis ekrani sadece suslemeydi.
// Kaynak fikir: FUT kimya sistemi — oradaki sistem uyuma ODUL verir,
// uyumsuzluga ceza vermez (belge/TARAMA-FIFA-EFOOTBALL.md, 17. satir).
// Bu modul TERSINI yapiyor (taban 1, uyumsuzluk duser); karar savunulabilir
// ama KAYNAKTAN GELMIYOR. Atif duzeltildi: "kaynak fikir" yalnizca "mevki
// uyumu sonuca girsin" fikri icin gecerli, KATSAYILAR icin degil.
//
// BU MODUL NE YAPAR:
//   1. Her oyuncuyu dizildigi YUVA ile eslestirir (kullanici dizdiyse onun
//      yuvasi, yapay takimlarda en iyi uyan dizilis secilir).
//   2. Yuva ile gercek mevki arasindaki uzakliga gore 0,05-1 arasi bir
//      uyum katsayisi uretir (taban kuraldan okunur).
//   3. Oyuncunun KOPYASINI olceklenmis niteliklerle dondurur ve mevkisini
//      YUVANIN mevkisi yapar. Asil oyuncu nesnesi DEGISMEZ.
//   4. Cikti YUVA SIRASINDADIR ve her kopyada `_yuvaIndeksi` durur.
//
// RASTGELELIK YOK: tamamen belirlenimci, Math.random() ve Date.now()
// kullanmaz, tohum da istemez. Ayni kadro + ayni kurallar = ayni katsayi.
//
// SAYILAR: katsayilarin HICBIRI sahada olculmedi. Nereden geldikleri tek
// tek yazildi; 14 haftalik acik/kapali karsilastirmasi yapilmadan
// "dengeli" denemez.
//
// ------------------------------------------------------------------------
// 11.11.2026 DUZELTME TURU — denetimde bulunan 8 olumcul kusur
// ------------------------------------------------------------------------
// K1 BOS GRUP / YON (KISMI DUZELTME): 11 stoperle cikan takimin ORTA gucu
//    uyum ACIKKEN ARTIYOR. OLCTUM (bagimsiz yeniden hesapla): orta
//    52,25 -> 58,15, yani %+11,3; kat dagilimi {1:2, 0,97:2, 0,9:2,
//    0,78:4, 0,55:1}, ortalama kat 0,8555. SEBEP BU DOSYADA DEGIL:
//    simulasyon.js takimGucu() icindeki ort([]) BOS gruba 50 sayiyor;
//    mevkiYuvadanGelir oyunculari bos gruba etiketleyince 50 yerine
//    gercek (ama 50'den yuksek) sayi giriyor.
//    BU DOSYADA YAPILAN: (a) ekrandaki "guc bu oranda azalir" cumlesi
//    YALAN oldugu icin kaldirildi; (b) grupDokumu() eklendi ve bos gruba
//    giris/cikis olunca EKRANDA uyari cikiyor; (c) grup degistiren
//    oyuncuya ek kirpma uygulanabilmesi icin uyum.grupDisiEkKat anahtari
//    eklendi — VARSAYILANI 1, yani KAPALI, cunku degeri OLCULMEDI.
//    Kok sebep simulasyon.js + kurallar.js yamasi ister (raporda).
// K2 GREEDY KALECI: adaysiz yuva EN BASA geciyordu, butun saha
//    oyuncularinin kati esit oldugu icin kaleye kadronun EN IYI oyuncusu
//    konuyordu. Duzeltme: adaysiz yuvalar EN SONA alindi; ayrica
//    uyum.enAzAtamaKat esigi eklendi (varsayilan 0 = kapali, OLCULMEDI).
// K3 EKRANA UYDURMA SAYI: "simulasyon.kalecisizKaleci = 25" yaziliyordu,
//    boyle bir kural anahtari YOK. Artik anahtar yoksa SAYI YAZILMIYOR.
// K4 IKI KERE UYGULAMA: koruma every() ile tum diziye bakiyordu, KARISIK
//    dizi gecip ikinci kez carpiliyordu. Artik koruma OYUNCU BASINA.
//    Ayrica dagitim islevleri gercek mevkiyi (_gercekMevki) okuyor.
// K5 CIKTI SIRASI: cikti artik YUVA SIRASINDA ve her kopyada
//    `_yuvaIndeksi` var; yuvaHizaliOnbir() ile bos yuvalar da gorulur.
// K6 BOS KADRO: "%0 uyum" yazip motora hic ceza vermiyordu. Artik
//    kat/yuzde null doner ve ekran sayi yazmaz.
// K7 `|| varsayilan` TUZAGI: yakinEsik = 0 verilirse sessizce 1 oluyordu.
//    Artik her sayi Number.isFinite kalibiyla okunuyor (sayiAl).
// K8 ID'SIZ OYUNCU: `girenler` Set'i id tutuyordu, iki id'siz oyuncudan
//    ikincisi ciktidan SESSIZCE dusuyordu. Artik nesne kimligi tutuluyor.
// ------------------------------------------------------------------------

import { DIZILISLER, dizilisBul } from './dizilis.js?v=1797931339';
import { MEVKILER, mevkiAdi, mevkiGrubu } from './veri.js?v=1797931339';

/**
 * Mevkilerin saha uzerindeki yeri — uzaklik bundan hesaplanir.
 *  hat:   0 kale · 1 savunma · 1,75 defansif orta · 2 orta · 2,25 ofansif
 *         orta · 3 hucum.
 *  kanat: -1 sol · 0 merkez · +1 sag. Kanat farki YARIM sayilir.
 * OLCULMEDI — bu yerlesim futbol bilgisiyle yazildi, sahada sinanmadi.
 * @type {Object<string,{hat:number,kanat:number}>}
 */
export const MEVKI_KONUM = {
  KL:  { hat: 0,    kanat: 0  },
  STP: { hat: 1,    kanat: 0  },
  SLB: { hat: 1,    kanat: -1 },
  SGB: { hat: 1,    kanat: 1  },
  DOS: { hat: 1.75, kanat: 0  },
  OS:  { hat: 2,    kanat: 0  },
  OOS: { hat: 2.25, kanat: 0  },
  SLK: { hat: 3,    kanat: -1 },
  SGK: { hat: 3,    kanat: 1  },
  SNT: { hat: 3,    kanat: 0  },
};

/**
 * Uyum ayarlarinin varsayilani. kurallar.js icine `uyum: VARSAYILAN_UYUM`
 * olarak girer; kullanici her sayiyi degistirebilir.
 *
 * KATSAYILAR NEDEN BU SAYI (hicbiri sahada OLCULMEDI):
 *  ESKI YORUMDA yazan "%2,4 defans bileseni · ~%2 gol beklentisi" ornegi
 *  SILINDI: o hesap yalnizca AYNI GRUP icinde yanlis dizilme icin
 *  gecerliydi; varsayilan mevkiYuvadanGelir=true iken grup DEGISTIREN
 *  oyuncu DEF grubundan tamamen cikiyor ve etki hem buyuk hem YON OLARAK
 *  FARKLI oluyor (olctum, bkz. K1). Ayni sebeple "on biri yanlis
 *  mevkideyse gol beklentisi ~%35 oynar" cumlesi de SILINDI: bekle() bir
 *  ORANDIR, lig genelinde herkes ayni katsayiyla duserse h ve sv birlikte
 *  olceklenir ve gol beklentisi DEGISMEZ. Onemli olan mutlak katsayi degil
 *  RAKIPLE ARASINDAKI FARK. Asagidaki sayilarin dayanagi: futbol sezgisi.
 */
export const VARSAYILAN_UYUM = {
  acik: true,

  // Oyuncu yuvanin ILK istedigi mevkide: bedel yok.
  tamUyum: 1,

  // Yuva zaten o mevkiyi kabul ediyor (ister: ['SLB','STP'] gibi ikinci
  // secenek). Bu bir HATA degil, dizilisin tasarimi. OLCULMEDI.
  ikinciMevki: 0.97,

  // Komsu mevki (uzaklik <= yakinEsik). OLCULMEDI.
  yakinMevki: 0.9,

  // Uzak mevki: stoper -> santrafor. OLCULMEDI.
  uzakMevki: 0.78,

  // Kaleci sahada / sahadaki oyuncu kalede. En buyuk uyumsuzluk. OLCULMEDI.
  kaleciDisi: 0.55,

  // Hangi uzaklik "yakin" sayilir. 0 GECERLI bir degerdir ("yalniz tam
  // ayni mevki yakin sayilsin"); K7'den once `|| 1` yuzunden sessizce
  // 1 oluyordu.
  yakinEsik: 1,

  // Katsayi sinirlari. Belgede "0-1" yaziyordu ama taban 0,05'ti; dogrusu
  // 0,05-1 ve ARTIK KURALDAN OKUNUYOR (K7). OLCULMEDI.
  enAzKat: 0.05,
  enCokKat: 1,

  // Katsayinin carpilacagi alanlar. 'hiz' BILEREK YOK: hiz fiziksel bir
  // ozellik. 'deger' de yok: dizilis oyuncunun fiyatini degistirmez.
  // DIKKAT: ekonomi.js fiyat()/maas() deger+yas+REYTING okuyor ve reyting
  // OLCEKLENIYOR; olceklenmis kopya kadroya/sabitOnbir'e/localStorage'a
  // ASLA yazilmamali, yoksa butun maaslar sessizce duser.
  etkilenenAlanlar: ['hucum', 'orta', 'defans', 'kaleci', 'reyting'],

  // Kopyadaki mevki, YUVANIN mevkisi yapilsin mi?
  // true = takimGucu() gruplamasi sahadaki yeri dinler (asil duzeltme bu).
  mevkiYuvadanGelir: true,

  // K1 DUZELTME KOLU. mevkiYuvadanGelir ile GRUP DEGISTIREN oyuncuya
  // katsayinin UZERINE binen ek kirpma. 1 = kapali (hicbir sayi degismez).
  // NEDEN KAPALI: degeri OLCULMEDI. Olctugum tek sey: 11 stoper 4-4-2'ye
  // dizilince orta gucu %+11,3 ARTIYOR ve bu deger yaklasik 0,878'in
  // altina inerse O ORNEKTE artis kayboluyor — ama tek ornek kural olmaz,
  // kok sebep simulasyon.js'in bos grup varsayilanidir.
  grupDisiEkKat: 1,

  // K2 DUZELTME KOLU. Bir yuvaya atama ancak katsayi bu esigi GECERSE
  // yapilir; gecmezse yuva BOS kalir. 0 = kapali. Denetim 0,6 oneriyor
  // ama OLCULMEDI; adaysiz yuvayi sona alan duzeltme olculen kusuru
  // (yildiz kaleye) tek basina kapatiyor.
  enAzAtamaKat: 0,

  // Dizilisten FAZLA oyuncu kalirsa uygulanan katsayi. 1 = bugunku
  // davranis: yuvasiz oyuncu CEZASIZ gecer. Bu bir bedava gecis kapisidir;
  // 1'den kucuk olmasi savunulabilir ama degeri OLCULMEDI, o yuzden
  // davranis degistirilmedi.
  yuvasizKat: 1,

  // Kullanici dizmediyse hangi dizilis varsayilsin (yedek yol).
  otoDizilis: '442',

  // Yapay takim icin butun dizilisler denenip EN IYI UYANI secilsin mi?
  otoDizilisSec: true,
};

/** Katsayi sinirlarinin kod tarafi yedegi (kural yoksa bunlar gecer). */
const EN_AZ_KAT = 0.05;
const EN_COK_KAT = 1;

/**
 * Sayiyi guvenli okur. `|| varsayilan` kalibi 0'i sessizce yutar (K7);
 * bu islev 0'i GECERLI bir deger sayar.
 * @param {*} v okunan deger
 * @param {number} varsayilan sayi degilse donecek deger
 * @returns {number}
 */
function sayiAl(v, varsayilan) {
  const x = Number(v);
  return Number.isFinite(x) ? x : varsayilan;
}

/**
 * Oyuncunun GERCEK mevkisi. Bir kez olceklenmis oyuncunun `mevki` alani
 * YUVANIN mevkisidir; dagitim/ceza hesaplari gercegi okumak ZORUNDA
 * (K4: eskiden greedyAta ve dizilisSec ustu yazilmis mevkiyi okuyordu).
 * @param {object} o oyuncu ya da olceklenmis kopya
 * @returns {string|undefined} mevki kodu
 */
export function gercekMevki(o) {
  if (!o) return undefined;
  return o._gercekMevki || o.mevki;
}

/**
 * Kalede kimse yokken motorun saydigi kaleci gucu.
 * K3: BU DOSYADA SABIT BIR SAYI YOK. Kural anahtari yoksa null doner ve
 * ekran sayi YAZMAZ. Bugun motorun kendisi farkli degerler kullaniyor
 * (takimGucu() ort([]) = 50, macOynat() cevirimi 55) ve kondisyon.js
 * kullaniciya 50 yaziyor; dordunu tek anahtara baglamadan buraya sayi
 * basmak tam olarak "sessiz yanlis sayi" uretmek olurdu.
 * @param {object} [kurallar]
 * @returns {number|null} kuralda yazan deger, yoksa null (= olculmedi)
 */
export function kalecisizKaleciDegeri(kurallar) {
  const v = Number(((kurallar || {}).simulasyon || {}).kalecisizKaleci);
  return Number.isFinite(v) ? v : null;
}

/**
 * kurallar icinden uyum ayarlarini cikarir; eksik anahtarlari varsayilanla
 * tamamlar. Boylece kurallar.js yamasi henuz girmemisse de calisir.
 * @param {object} [kurallar] kurallariOku() cikisi
 * @returns {object} tam uyum ayari
 */
export function uyumAyari(kurallar) {
  const u = Object.assign({}, VARSAYILAN_UYUM, (kurallar || {}).uyum || {});
  if (!Array.isArray(u.etkilenenAlanlar) || !u.etkilenenAlanlar.length) {
    u.etkilenenAlanlar = VARSAYILAN_UYUM.etkilenenAlanlar.slice();
  }
  return u;
}

/**
 * Katsayiyi kuraldan okunan alt/ust sinira kirpar.
 * @param {*} x kirpilacak deger
 * @param {number} varsayilan sayi degilse kullanilacak deger
 * @param {object} [u] uyum ayari (enAzKat/enCokKat buradan okunur)
 * @returns {number}
 */
/** Ogrenme katsayiyi TAM UYUMA dogru tasir; tavani GECMEZ. */
function ogrenmeyiUygula(kat, tam, ogrenme) {
  const o = Number(ogrenme);
  if (!Number.isFinite(o) || o <= 0) return kat;
  const t = Number.isFinite(tam) ? tam : 1;
  if (kat >= t) return kat;
  return Math.round((kat + (t - kat) * Math.max(0, Math.min(1, o))) * 1000) / 1000;
}

function sinirla(x, varsayilan, u) {
  const enAz = sayiAl((u || {}).enAzKat, EN_AZ_KAT);
  const enCok = sayiAl((u || {}).enCokKat, EN_COK_KAT);
  const alt = Math.min(enAz, enCok), ust = Math.max(enAz, enCok);
  return Math.max(alt, Math.min(ust, sayiAl(x, varsayilan)));
}

/**
 * Iki mevki arasindaki uzaklik.
 *  0        = ayni mevki
 *  0,5      = sadece kanat farki (stoper <-> bek)
 *  1        = bir hat ya da iki kanat farki (sol bek <-> sag bek)
 *  2        = iki hat farki (stoper <-> santrafor)
 *  Infinity = biri kaleci biri degil (en uzak; ayri katsayisi var)
 * @param {string} a oyuncunun gercek mevkisi (MEVKILER anahtari)
 * @param {string} b yuvanin mevkisi
 * @returns {number} uzaklik (kucuk = yakin)
 */
export function mevkiUzakligi(a, b) {
  if (a === b) return 0;
  const A = MEVKI_KONUM[a], B = MEVKI_KONUM[b];
  // Tanimsiz mevki: uzak sayilir (2). Sessizce "tam uyum" demek, bilinmeyen
  // bir koda bedava gec izni verirdi.
  if (!A || !B) return 2;
  if ((a === 'KL') !== (b === 'KL')) return Infinity;
  return Math.abs(A.hat - B.hat) + Math.abs(A.kanat - B.kanat) * 0.5;
}

/**
 * Mevki yakinligi tablosu — ekranda gostermek ve denetlemek icin.
 * @returns {Object<string,Object<string,number>>} mevki -> mevki -> uzaklik
 */
export function yakinlikTablosu() {
  const kodlar = Object.keys(MEVKI_KONUM);
  const t = {};
  for (const a of kodlar) {
    t[a] = {};
    for (const b of kodlar) t[a][b] = mevkiUzakligi(a, b);
  }
  return t;
}

/**
 * Bir mevkinin bir yuvaya uyum katsayisi.
 * @param {string} oyuncuMevki oyuncunun GERCEK mevkisi (gercekMevki() ile al)
 * @param {{ad?:string, ister?:string[]}} yuva dizilis.js yuvasi
 * @param {object} [kurallar]
 * @param {object} [ayar] cozulmus uyum ayari (dongulerde yeniden cozmemek icin)
 * @returns {{kat:number, sinif:string, sebep:string, hedef:string, uzaklik:number}}
 *   sinif: 'kapali' | 'tam' | 'ikincil' | 'yakin' | 'uzak' | 'kaleci'
 */
/**
 * @param {string} oyuncuMevki
 * @param {object} yuva
 * @param {object} kurallar
 * @param {object} [ayar]
 * @param {number} [ogrenme] 0..1 — ANTRENMAN ile kazanilan mevki ogrenmesi.
 *   Katsayiyi TAM UYUMA dogru tasir, asla ustune cikarmaz.
 *   Kullanicinin karari (12 Kas 2026): antrenman mevki uyumunu etkilesin.
 *   `antrenman.js/mevkiIlerlemesi()` uretir.
 */
export function uyumKatsayisi(oyuncuMevki, yuva, kurallar, ayar, ogrenme) {
  const u = ayar || uyumAyari(kurallar);
  const ister = Array.isArray(yuva && yuva.ister) && yuva.ister.length
    ? yuva.ister
    : [(yuva && yuva.ad) || 'OS'];
  const hedef = ister[0];
  const uzaklik = mevkiUzakligi(oyuncuMevki, hedef);

  if (!u.acik) {
    return { kat: 1, sinif: 'kapali', hedef, uzaklik,
      sebep: 'Mevki uyumu kapalı.' };
  }

  const sira = ister.indexOf(oyuncuMevki);
  if (sira === 0) {
    return { kat: sinirla(u.tamUyum, 1, u), sinif: 'tam', hedef, uzaklik,
      sebep: `${mevkiAdi(oyuncuMevki)} kendi yuvasında.` };
  }
  if (sira > 0) {
    return { kat: ogrenmeyiUygula(sinirla(u.ikinciMevki, 0.97, u), sinirla(u.tamUyum, 1, u), ogrenme),
      sinif: 'ikincil', hedef, uzaklik,
      sebep: `${mevkiAdi(oyuncuMevki)}, ${mevkiAdi(hedef)} yuvasının kabul `
           + 'ettiği ikinci mevki.' };
  }
  if (!Number.isFinite(uzaklik)) {
    const kaleciOyuncu = oyuncuMevki === 'KL';
    return { kat: ogrenmeyiUygula(sinirla(u.kaleciDisi, 0.55, u), sinirla(u.tamUyum, 1, u), ogrenme),
      sinif: 'kaleci', hedef, uzaklik,
      sebep: kaleciOyuncu
        ? `Kaleci, ${mevkiAdi(hedef)} yuvasında oynuyor.`
        : `${mevkiAdi(oyuncuMevki)} kaleye geçmiş.` };
  }
  // K7: `|| 1` DEGIL. Kullanici yakinEsik = 0 yazarsa 0 gecerlidir.
  if (uzaklik <= sayiAl(u.yakinEsik, 1)) {
    return { kat: ogrenmeyiUygula(sinirla(u.yakinMevki, 0.9, u), sinirla(u.tamUyum, 1, u), ogrenme),
      sinif: 'yakin', hedef, uzaklik,
      sebep: `${mevkiAdi(oyuncuMevki)}, komşu mevki ${mevkiAdi(hedef)} `
           + `yuvasında (uzaklık ${sayiTR(uzaklik)}).` };
  }
  return { kat: ogrenmeyiUygula(sinirla(u.uzakMevki, 0.78, u), sinirla(u.tamUyum, 1, u), ogrenme),
    sinif: 'uzak', hedef, uzaklik,
    sebep: `${mevkiAdi(oyuncuMevki)}, uzak mevki ${mevkiAdi(hedef)} `
         + `yuvasında (uzaklık ${sayiTR(uzaklik)}).` };
}

/**
 * Kullanicinin sahada dizdigi 11'i, her oyuncuya YUVASINI yazarak
 * isaretler. uygulama.js ilk 11'i lige tasirken bunu cagirir; boylece
 * cezali oyuncu suzulup dizi kaysa bile her oyuncu kendi yuvasini tasir.
 * Asil oyuncu nesneleri DEGISMEZ, siginir kopya uretilir.
 * @param {Array} onbir yuva sirasinda oyuncu dizisi
 * @param {{yuvalar:Array}|Array} dizilis dizilis nesnesi ya da yuva dizisi
 * @returns {Array} `_yuva` alani eklenmis oyuncu kopyalari
 */
export function yuvayiIsaretle(onbir, dizilis) {
  const yuvalar = Array.isArray(dizilis) ? dizilis : ((dizilis || {}).yuvalar || []);
  return (onbir || []).map((o, i) => {
    if (!o) return o;
    const kopya = Object.assign({}, o);
    if (yuvalar[i]) kopya._yuva = yuvalar[i];
    return kopya;
  });
}

/**
 * Onbiri yuvalara dagitir ve her oyuncunun uyumunu hesaplar.
 * `_yuva` tasiyan oyuncu kendi yuvasinda kalir (kullanici dizdi);
 * tasimayanlar bir dizilisin kalan yuvalarina EN IYI UYACAK sekilde
 * yerlestirilir. Tamamen belirlenimci: ayni girdi ayni cikti.
 *
 * K5: CIKTI YUVA SIRASINDADIR. Ilk `yuvalar.length` satir, secilen
 * dizilisin yuva sirasini birebir izler (bos yuva icin oyuncu: null).
 * Dizilise sigmayan damgali oyuncular SONA eklenir (yuvaIndeksi null).
 *
 * @param {Array} onbir oyuncu dizisi (11 olmak zorunda degil)
 * @param {object} [kurallar]
 * @param {object} [dizilis] zorlanacak dizilis; yoksa kurallardan secilir
 * @returns {Array<{yuva:object, oyuncu:(object|null), kat:number,
 *   sinif:string, sebep:string, hedef?:string, uzaklik?:number,
 *   grupDisi?:boolean, yuvaIndeksi:(number|null)}>}
 */
let sonDizilis = null;
/** Motorun bu on bir icin SECECEGI dizilis (sahayaDiz ile AYNI karar; ekran "motor hangi dizilisle cikar" derken bunu okur). */
export function motorDizilisi(onbir, kurallar) { sonDizilis = null; sahayaDiz(onbir, kurallar); return sonDizilis; }

export function sahayaDiz(onbir, kurallar, dizilis, ogrenmeBul) {
  const u = uyumAyari(kurallar);
  const liste = (onbir || []).filter(Boolean);
  const isaretli = liste.filter(o => o._yuva);
  const serbest = liste.filter(o => !o._yuva);
  const isaretliYuvalar = isaretli.map(o => o._yuva);

  // Eksik yuvalar ancak bir dizilis uzerinden bulunabilir. Isaretli yuva
  // varsa ONLARI iceren dizilisi seceriz; yoksa kadroya en iyi uyani.
  /* A (24 Kas aksam denetimi): damga kullanicinin SECTIGI dizilisin kodunu tasir (uygulama.js benimOnbirim, _dizilisKod).
     Kod varsa TAHMIN EDILMEZ; eskiden yarim dizilis esitlikte hep 4-4-2 ye dusuyordu. */
  const damgaKodu = (isaretli.find(o => o && o._dizilisKod) || {})._dizilisKod;
  const d = dizilis
    || (damgaKodu && DIZILISLER.some(x => x.kod === damgaKodu) ? dizilisBul(damgaKodu) : null)
    || (isaretli.length ? isaretiKapsayanDizilis(isaretliYuvalar, u)
                        : dizilisSec(serbest, kurallar, u));
  sonDizilis = d || null;
  const yuvalar = ((d || {}).yuvalar || []).slice();

  // Yuva sirasinda bos iskelet; her satir kendi yuva indeksini tasir.
  const satirlar = yuvalar.map((y, i) => katliSatir(y, null, kurallar, i, u, ogrenmeBul));
  const kullanildi = new Array(yuvalar.length).fill(false);

  // 1) Kullanicinin damgaladigi oyuncu KENDI yuvasina oturur.
  const disari = [];
  for (const o of isaretli) {
    const i = yuvaIndeksiBul(yuvalar, kullanildi, o._yuva);
    if (i < 0) { disari.push(o); continue; }
    kullanildi[i] = true;
    satirlar[i] = katliSatir(yuvalar[i], o, kurallar, i, u, ogrenmeBul);
  }

  // 2) Kalan yuvalara serbest oyuncular greedy ile yerlesir.
  const havuzIndeks = [];
  for (let i = 0; i < yuvalar.length; i++) if (!kullanildi[i]) havuzIndeks.push(i);
  if (serbest.length && havuzIndeks.length) {
    const atama = greedyAta(serbest, havuzIndeks.map(i => yuvalar[i]), kurallar, u);
    for (let j = 0; j < atama.length; j++) {
      if (!atama[j].oyuncu) continue;
      const i = havuzIndeks[j];
      satirlar[i] = katliSatir(yuvalar[i], atama[j].oyuncu, kurallar, i, u, ogrenmeBul);
    }
  }

  // 3) Secilen dizilise sigmayan damgali oyuncular: KENDI yuvalarinin
  //    katsayisini TASIYARAK sona eklenir. Eski kod kalanYuvalar() icinde
  //    "eslesmezse sonuncuyu dus" diyordu; o yol cezayi kaybediyordu.
  for (const o of disari) {
    satirlar.push(katliSatir(o._yuva, o, kurallar, null, u, ogrenmeBul));
  }
  return satirlar;
}

/**
 * Bir damgali yuvanin dizilis icindeki (henuz kullanilmamis) indeksi.
 * Once tam eslesme (ad+x+y), sonra yalniz ad. Bulunamazsa -1.
 */
function yuvaIndeksiBul(yuvalar, kullanildi, yuva) {
  if (!yuva) return -1;
  for (let i = 0; i < yuvalar.length; i++) {
    const h = yuvalar[i];
    if (!kullanildi[i] && h && h.ad === yuva.ad
        && h.x === yuva.x && h.y === yuva.y) return i;
  }
  for (let i = 0; i < yuvalar.length; i++) {
    if (!kullanildi[i] && yuvalar[i] && yuvalar[i].ad === yuva.ad) return i;
  }
  return -1;
}

/** Tek bir yuva-oyuncu satiri (ekran ve motor AYNI katsayiyi buradan alir). */
function katliSatir(yuva, oyuncu, kurallar, yuvaIndeksi, ayar, ogrenmeBul) {
  const u = ayar || uyumAyari(kurallar);
  if (!oyuncu) {
    return { yuva, oyuncu: null, kat: 0, sinif: 'bos', yuvaIndeksi,
      sebep: `${yuva && yuva.ad ? mevkiAdi(yuva.ad) : 'Yuva'} boş.` };
  }
  // K4: _gercekMevki varsa O esastir. Bir kez olceklenmis oyuncunun 'mevki'
  // alani YUVANIN mevkisidir; onu olcut almak cezayi gorunmez kilardi.
  const gercek = gercekMevki(oyuncu);
  /* ANTRENMAN OGRENMESI — kullanicinin karari: "antrenman mevki uyumunu
     etkilesin". `ogrenmeBul(oyuncuId, hedefMevki)` 0..1 dondurur ve
     katsayiyi TAM UYUMA dogru tasir. Verilmezse davranis DEGISMEZ. */
  const hedefMevki = (Array.isArray(yuva && yuva.ister) && yuva.ister[0])
    || (yuva && yuva.ad) || null;
  let ogrenme = 0;
  if (typeof ogrenmeBul === 'function' && oyuncu && oyuncu.id && hedefMevki) {
    try { ogrenme = Number(ogrenmeBul(oyuncu.id, hedefMevki)) || 0; }
    catch (e) { ogrenme = 0; }
  }
  const k = uyumKatsayisi(gercek, yuva, kurallar, u, ogrenme);

  // K1 KOLU: grup degistiren oyuncuya ek kirpma (varsayilan 1 = kapali).
  // Ek kirpma EKRANDA gorunen kat'in icine giriyor, cunku olcum ile cizim
  // ayni kaynaktan gelmek ZORUNDA (bugun forma.js'te yasanan ders).
  let kat = k.kat;
  let grupDisi = false;
  if (u.acik && u.mevkiYuvadanGelir
      && mevkiGrubu(gercek) !== mevkiGrubu(k.hedef)) {
    grupDisi = true;
    const ek = sayiAl(u.grupDisiEkKat, 1);
    if (ek !== 1) kat = sinirla(kat * ek, kat, u);
  }
  return { yuva, oyuncu, kat, sinif: k.sinif, sebep: k.sebep,
    hedef: k.hedef, uzaklik: k.uzaklik, grupDisi, yuvaIndeksi };
}

/**
 * Isaretli yuvalari en cok iceren dizilis. Kullanici 4-4-2 dizdiyse eksik
 * yuva da 4-4-2'den bulunur; esitlikte DIZILISLER sirasi kazanir.
 */
function isaretiKapsayanDizilis(isaretliYuvalar, u) {
  let enIyi = dizilisBul(u.otoDizilis), enSkor = -1;
  for (const d of DIZILISLER) {
    const havuz = d.yuvalar.slice();
    let skor = 0;
    for (const y of isaretliYuvalar) {
      if (!y) continue;
      const i = havuz.findIndex(h => h.ad === y.ad && h.x === y.x && h.y === y.y);
      if (i >= 0) { skor++; havuz.splice(i, 1); }
    }
    if (skor > enSkor) { enSkor = skor; enIyi = d; }
  }
  return enIyi;
}

/** Yapay takim icin en iyi uyan dizilisi secer (belirlenimci). */
function dizilisSec(oyuncular, kurallar, u) {
  if (!u.otoDizilisSec) return dizilisBul(u.otoDizilis);
  let enIyi = dizilisBul(u.otoDizilis), enPuan = -Infinity;
  for (const d of DIZILISLER) {
    let puan = 0;
    for (const s of greedyAta(oyuncular, d.yuvalar, kurallar, u)) {
      if (!s.oyuncu) continue;
      // K4: gercek mevki okunur, ustu yazilmis 'mevki' DEGIL.
      puan += uyumKatsayisi(gercekMevki(s.oyuncu), s.yuva, kurallar, u).kat
            * sayiAl(s.oyuncu.reyting, 50);
    }
    // Esitlikte DIZILISLER sirasi kazanir — sonuc tekrarlanabilir olsun.
    if (puan > enPuan + 1e-9) { enPuan = puan; enIyi = d; }
  }
  return enIyi;
}

/**
 * Oyuncular ile yuvalari aclikla eslestirir.
 *
 * K2 DUZELTMESI — YUVA SIRASI: once ADAYI OLAN yuvalar (adayi AZ olan
 * once, boylece tek kaleci baska yuvaya kapilmaz), ADAYSIZ yuvalar EN
 * SONA. ESKI HALI `.sort((a,b)=>(a.aday-b.aday)||(a.i-b.i))` idi ve adayi
 * SIFIR olan yuvayi EN BASA aliyordu; kaleci yuvasinin adayi 0 oldugu icin
 * ilk o doluyor, butun saha oyuncularinin kati esit (kaleciDisi) oldugu
 * icin kat x reyting kadronun EN IYI oyuncusunu seciyordu — kullanicinin
 * 92'lik santraforu kaleye giriyordu. Adaysiz yuva sona alinca gercek
 * sahipler once yerlesir ve o yuvaya ARTAN oyuncu kalir (ya da hic kalmaz).
 * Esitlik id ile, id yoksa girdi sirasiyla cozulur: sonuc her kosuda ayni.
 *
 * @param {Array} oyuncular yerlestirilecek oyuncular
 * @param {Array} yuvalar bos yuvalar
 * @param {object} [kurallar]
 * @param {object} [ayar] cozulmus uyum ayari
 * @returns {Array<{yuva:object, oyuncu:(object|null)}>} yuva sirasinda
 */
function greedyAta(oyuncular, yuvalar, kurallar, ayar) {
  const u = ayar || uyumAyari(kurallar);
  const kalan = (oyuncular || []).map((o, i) => ({ o, i }));
  const sonuc = (yuvalar || []).map(y => ({ yuva: y, oyuncu: null }));
  const esik = sayiAl(u.enAzAtamaKat, 0);

  const sira = sonuc
    .map((s, i) => {
      const ister = ((s.yuva || {}).ister) || [];
      let aday = 0;
      for (const k of kalan) if (ister.includes(gercekMevki(k.o))) aday++;
      return { i, adaysiz: aday === 0 ? 1 : 0, aday };
    })
    .sort((a, b) => (a.adaysiz - b.adaysiz) || (a.aday - b.aday) || (a.i - b.i))
    .map(x => x.i);

  for (const i of sira) {
    if (!kalan.length) break;
    const y = sonuc[i].yuva;
    let enIyi = null, enPuan = -Infinity, enKat = 0;
    for (const k of kalan) {
      const kat = uyumKatsayisi(gercekMevki(k.o), y, kurallar, u).kat;
      const p = kat * sayiAl(k.o.reyting, 50);
      if (p > enPuan + 1e-9) { enPuan = p; enIyi = k; enKat = kat; }
      else if (Math.abs(p - enPuan) <= 1e-9 && enIyi && dahaKucukKimlik(k, enIyi)) {
        enIyi = k; enKat = kat;
      }
    }
    // K2 ikinci sart: esigi gecmeyen atama yapilmaz, yuva BOS kalir.
    if (enIyi && enKat >= esik) {
      sonuc[i].oyuncu = enIyi.o;
      kalan.splice(kalan.indexOf(enIyi), 1);
    }
  }
  takaslaIyilestir(sonuc, kalan, kurallar, u, esik);
  return sonuc;
}

/* IKILI TAKAS (25 Kas 2026, OLCULDU): aclikla dagitim kanat yuvasina kanat yerine yuksek reytingli stoperi cekiyor, stoper yuvasi bosa dusuyordu.
   96 kulupte 61'i en iyi dizilisten kotuydu (ortalama %0,9, en cok %4 guc kaybi), 49'unda baska dizilis seciliyordu. Aclikla sonuc baslangic alinir;
   iki yuvanin (ya da yuva ile acikta kalanin) oyuncusunu degistirmek toplam katsayi x reytingi artiriyorsa degistirilir, artis kalmayinca durur. Belirlenimci. */
function takaslaIyilestir(sonuc, kalan, kurallar, u, esik) {
  const n = sonuc.length, hepsi = sonuc.map(s => s.oyuncu).concat(kalan.map(k => k.o));
  if (!hepsi.some(Boolean)) return;
  const kat = sonuc.map(s => hepsi.map(o => o ? uyumKatsayisi(gercekMevki(o), s.yuva, kurallar, u).kat : 0));
  const puan = (y, p) => {
    if (y >= n || !hepsi[p]) return 0;
    return kat[y][p] >= esik ? kat[y][p] * sayiAl(hepsi[p].reyting, 50) : -1e6;
  };
  const yer = hepsi.map((_, i) => i);          // yer[konum] = hepsi indeksi; konum >= n acikta kalan
  for (let tur = 0; tur < 30; tur++) {
    let oldu = false;
    for (let a = 0; a < n; a++) for (let b = a + 1; b < yer.length; b++) {
      const kazanc = puan(a, yer[b]) + puan(b, yer[a]) - puan(a, yer[a]) - puan(b, yer[b]);
      if (kazanc > 1e-9) { const x = yer[a]; yer[a] = yer[b]; yer[b] = x; oldu = true; }
    }
    if (!oldu) break;
  }
  for (let i = 0; i < n; i++) sonuc[i].oyuncu = hepsi[yer[i]] || null;
}

/**
 * Esitlik bozucu: once id (metin olarak), id yoksa girdi sirasi.
 * Eskiden yalniz String(o.id) karsilastiriliyordu; id'siz iki oyuncuda
 * ikisi de 'undefined' olup esitlik girdi sirasina GIZLICE bagliydi.
 */
function dahaKucukKimlik(a, b) {
  const ai = a.o.id, bi = b.o.id;
  const aVar = ai !== undefined && ai !== null;
  const bVar = bi !== undefined && bi !== null;
  if (aVar && bVar) {
    if (String(ai) !== String(bi)) return String(ai) < String(bi);
    return a.i < b.i;
  }
  if (aVar !== bVar) return aVar;
  return a.i < b.i;
}

/**
 * MOTORA GIREN ISLEV. Onbiri uyum katsayisiyla olceklenmis KOPYALARA
 * cevirir; takimGucu() ve macOynat() bunu alir.
 *  · uyum.acik false ise girdiyi OLDUGU GIBI dondurur (eski davranis,
 *    tek bir sayi bile degismez).
 *  · Her kopyada `_uyum`, `_gercekMevki` ve `_yuvaIndeksi` durur; boylece
 *    komsu moduller (moral.js vb.) slotu INDEKSLE cozer, SIRAYLA degil.
 *  · mevkiYuvadanGelir acikken kopyanin `mevki` alani YUVANIN mevkisi olur.
 *  · K5: cikti YUVA SIRASINDADIR (bos yuvalar atilir, sira korunur).
 *  · K4: iki kere uygulama korumasi OYUNCU BASINA; karisik dizi de guvenli.
 *  · K8: ciktiya girenler NESNE kimligiyle izlenir; id'siz oyuncu kaybolmaz.
 * @param {Array} onbir sahaya cikan oyuncular
 * @param {object} [kurallar]
 * @param {object} [dizilis] zorlanacak dizilis (olcum icin)
 * @returns {Array} olceklenmis oyuncu kopyalari (yuva sirasinda)
 */
export function uyumuUygula(onbir, kurallar, dizilis, ogrenmeBul) {
  const u = uyumAyari(kurallar);
  if (!u.acik || !Array.isArray(onbir) || !onbir.length) return onbir || [];

  const satirlar = sahayaDiz(onbir, kurallar, dizilis, ogrenmeBul);
  const cikti = [];
  const girenler = new Set();          // K8: id DEGIL, NESNE tutulur
  for (const s of satirlar) {
    if (!s.oyuncu) continue;           // bos yuva: ciktida yer tutmaz
    cikti.push(olcekle(s, u));
    girenler.add(s.oyuncu);
  }
  // Yuvaya sigmayan oyuncu kalirsa (dizilisten FAZLA oyuncu) yuvasizKat
  // ile gecer. Varsayilan 1, yani CEZASIZ — bedava gecis kapisi, degeri
  // OLCULMEDI, o yuzden davranis degistirilmedi.
  const yuvasiz = sinirla(u.yuvasizKat, 1, u);
  for (const o of onbir) {
    if (!o || girenler.has(o)) continue;
    const kopya = Object.assign({}, o);
    kopya._gercekMevki = gercekMevki(o);
    kopya._yuvaIndeksi = null;
    if (!o._uyum && yuvasiz !== 1) {
      for (const alan of u.etkilenenAlanlar) {
        const v = Number(o[alan]);
        if (Number.isFinite(v)) kopya[alan] = Math.round(v * yuvasiz * 10) / 10;
      }
    }
    kopya._uyum = o._uyum || { kat: yuvasiz, sinif: 'yuvasiz',
      sebep: 'Dizilişte yuva kalmadı.', yuva: '?' };
    cikti.push(kopya);
  }
  return cikti;
}

/**
 * Yuva sirasinda, BOS yuvalar icin null tasiyan dizi. Motor null sevmedigi
 * icin uyumuUygula() bos yuvalari atiyor; slotu indeksle cozmek isteyen
 * ekran/modul bunu kullanir.
 * @param {Array} onbir
 * @param {object} [kurallar]
 * @param {object} [dizilis]
 * @returns {Array<object|null>} yuva sayisi kadar uzunlukta
 */
/* ANTRENMAN OGRENMESI EKRANA DA GECER (17 Kas 2026, olculdu).
   KUSUR: motor, antrenmanla kazanilan mevki ogrenmesini uyum
   hesabina katiyordu — `lig.js:373` `temel._ogrenme = ...` yaziyor,
   `simulasyon.js:230` `uyumuUygula(..., evTakim._ogrenme)` ile
   gectiriyor. Ekran yolu ise `sahayaDiz(onbir, kurallar, dizilis)`
   diyordu, yani BESINCI parametre hic verilmiyordu.
   Sonuc: Kadro/Dizilis ekraninda "Takim uyumu %" ve yuvadaki
   katsayi, antrenmanla kazanilan ogrenmeyi YOK SAYIYOR ve gercekten
   DAHA KOTU gorunuyordu. Antrenman ekrani "STP: %48 ogrenildi"
   derken dizilis ekrani sanki hic ogrenilmemis gibi hesapliyordu.
   Hata vermiyordu; iki ekran birbiriyle celisiyordu. */
export function yuvaHizaliOnbir(onbir, kurallar, dizilis, ogrenme) {
  const u = uyumAyari(kurallar);
  const satirlar = sahayaDiz(onbir, kurallar, dizilis, ogrenme);
  return satirlar
    .filter(s => s.yuvaIndeksi !== null)
    .map(s => (s.oyuncu ? olcekle(s, u) : null));
}

function olcekle(satir, u) {
  const o = satir.oyuncu;
  const kopya = Object.assign({}, o);
  kopya._gercekMevki = gercekMevki(o);
  kopya._yuvaIndeksi = satir.yuvaIndeksi;
  // K4 IKI KERE UYGULAMA KORUMASI — OYUNCU BASINA.
  // Eski koruma `onbir.every(o => o._uyum)` idi: 1 olceklenmis + 10 ham
  // oyuncudan olusan KARISIK dizi korumayi gecip ikinci kez carpiliyordu
  // (hucum 80 -> 62,4 -> 48,7; gercek bedel 0,608). Artik olceklenmis
  // oyuncunun sayilari ve _uyum kaydi AYNEN korunur.
  if (o._uyum) return kopya;

  const kat = satir.kat;
  for (const alan of u.etkilenenAlanlar) {
    const v = Number(o[alan]);
    if (Number.isFinite(v)) kopya[alan] = Math.round(v * kat * 10) / 10;
  }
  if (u.mevkiYuvadanGelir) {
    const ister = (satir.yuva || {}).ister;
    kopya.mevki = (Array.isArray(ister) && ister[0]) || (satir.yuva || {}).ad || o.mevki;
  }
  kopya._uyum = { kat, sinif: satir.sinif, sebep: satir.sebep,
    grupDisi: !!satir.grupDisi, yuva: (satir.yuva || {}).ad || '?' };
  return kopya;
}

/**
 * Takimin toplu uyumu — ekranda tek sayi olarak gostermek icin.
 *
 * K6: sahada OYUNCU YOKSA kat/yuzde null doner. Eskiden 0 donuyordu ve
 * ekran "%0 uyum — guc bu oranda azalir" yaziyordu; ayni girdide
 * uyumuUygula([]) girdiyi oldugu gibi donduruyor, motor hic ceza
 * gormuyordu. "Sifir" ile "olculemedi" ayni sayiya basilmaz.
 *
 * @param {Array} onbir
 * @param {object} [kurallar]
 * @param {object} [dizilis]
 * @returns {{kat:(number|null), yuzde:(number|null), bosYuva:number,
 *   oyuncuSayisi:number, sayim:Object<string,number>, satirlar:Array,
 *   grupDisiSayisi:number}}
 */
/** Ekrandaki uyum yuzdesi. 28 Kas 2026 OLCULDU: 10 oyuncu tam + Reyna x0,97 -> ortalama 0,9973 -> Math.round %100 yaziyordu,
 * ayni panel "1 kisi kendi mevkisinde degil" diyordu. Tam uyum yoksa %100 yazilmaz (en cok %99). */
export function uyumYuzdesi(kat) {
  if (kat === null || kat === undefined || !Number.isFinite(kat)) return null;
  const y = Math.round(kat * 100);
  return kat < 1 ? Math.min(99, y) : y;
}

/** K-DL16 A (kullanici karari 28 Kas 2026): uyum GOSTERIMI kart basi 0-3 nokta + takim toplami (27/33 gibi). HESAP DEGISMEZ:
    nokta katsayidan turetilir. Esikler kuraldaki sinif katsayilarinin ORTA noktalari: varsayilan 1 / 0,97 / 0,9 / 0,78
    -> 0,985 / 0,935 / 0,84. Ogrenmeyle tam uyuma yaklasan katsayi esigi gecince nokta da artar (ayni kural). */
export function uyumNoktaEsikleri(kurallar, ayar) {
  const u = ayar || uyumAyari(kurallar);
  const t = sinirla(u.tamUyum, 1, u), i2 = sinirla(u.ikinciMevki, 0.97, u), y = sinirla(u.yakinMevki, 0.9, u), z = sinirla(u.uzakMevki, 0.78, u);
  return [(t + i2) / 2, (i2 + y) / 2, (y + z) / 2];
}
/** @returns {0|1|2|3|null} katsayi sayi degilse null (nokta uydurulmaz) */
export function uyumNoktasi(kat, esik) {
  const k = Number(kat);
  if (kat == null || kat === '' || !Number.isFinite(k)) return null;
  const e = Array.isArray(esik) && esik.length === 3 ? esik : uyumNoktaEsikleri(null);
  return k >= e[0] ? 3 : k >= e[1] ? 2 : k >= e[2] ? 1 : 0;
}
export function noktaYazisi(n) { return n == null ? '' : '●'.repeat(n) + '○'.repeat(3 - n); }

export function takimUyumu(onbir, kurallar, dizilis, ogrenme) {
  const satirlar = sahayaDiz(onbir, kurallar, dizilis, ogrenme);
  const dolu = satirlar.filter(s => s.oyuncu);
  const sayim = { tam: 0, ikincil: 0, yakin: 0, uzak: 0, kaleci: 0, kapali: 0 };
  let toplam = 0, grupDisiSayisi = 0;
  for (const s of dolu) {
    toplam += s.kat;
    if (sayim[s.sinif] !== undefined) sayim[s.sinif]++;
    if (s.grupDisi) grupDisiSayisi++;
  }
  const kat = dolu.length ? toplam / dolu.length : null;
  const esik = uyumNoktaEsikleri(kurallar);
  let nokta = 0;
  for (const s of dolu) { s.nokta = uyumNoktasi(s.kat, esik); nokta += s.nokta || 0; }
  return {
    kat: kat === null ? null : Math.round(kat * 1000) / 1000,
    yuzde: uyumYuzdesi(kat),
    nokta: dolu.length ? nokta : null, noktaEnCok: dolu.length ? 3 * dolu.length : null,   /* K-DL16 A gosterimi */
    bosYuva: satirlar.filter(s => s.yuvaIndeksi !== null && !s.oyuncu).length,
    oyuncuSayisi: dolu.length,
    sayim, satirlar, grupDisiSayisi,
  };
}

/**
 * GRUP DOKUMU (K1'in gorunur kilinmasi). Motorun takimGucu() icinde
 * kullandigi DEF/OS/FOR/KL gruplamasinin uyum KAPALI ve ACIK halini
 * yan yana sayar.
 *
 * NEDEN GEREKLI: takimGucu() BOS bir gruba sabit 50 sayiyor (ort([])).
 * mevkiYuvadanGelir acikken oyuncular bos bir gruba etiketlenince o 50
 * yerine gercek sayi girer ve TAKIM GUCU ARTABILIR — 11 stoperle 4-4-2'de
 * orta gucu 52,25'ten 58,15'e cikiyor (OLCTUM, bagimsiz yeniden hesapla,
 * %+11,3). Bu modul o 50'yi degistiremez (simulasyon.js'te duruyor), ama
 * durumu SAYIYLA gosterebilir ve ekranda yalan soylememeyi saglayabilir.
 *
 * @param {Array} onbir
 * @param {object} [kurallar]
 * @param {object} [dizilis]
 * @returns {{once:Object<string,number>, sonra:Object<string,number>,
 *   bosalan:string[], dolan:string[], yonBelirsiz:boolean}}
 *   bosalan: uyum ACIKKEN bosalan gruplar (motor oraya sabit deger sayar)
 *   dolan:   KAPALIYKEN bos olup ACIKKEN dolan gruplar
 *   yonBelirsiz: ikisinden biri varsa true — guc yonu ONGORULEMEZ
 */
export function grupDokumu(onbir, kurallar, dizilis, ogrenme) {
  const u = uyumAyari(kurallar);
  const bos = () => ({ KL: 0, DEF: 0, OS: 0, FOR: 0 });
  const once = bos(), sonra = bos();
  const satirlar = sahayaDiz(onbir, kurallar, dizilis, ogrenme);
  for (const s of satirlar) {
    if (!s.oyuncu) continue;
    const g1 = mevkiGrubu(gercekMevki(s.oyuncu));
    if (once[g1] !== undefined) once[g1]++;
    const g2 = u.mevkiYuvadanGelir ? mevkiGrubu(s.hedef) : g1;
    if (sonra[g2] !== undefined) sonra[g2]++;
  }
  const bosalan = [], dolan = [];
  for (const g of Object.keys(once)) {
    if (once[g] > 0 && sonra[g] === 0) bosalan.push(g);
    if (once[g] === 0 && sonra[g] > 0) dolan.push(g);
  }
  return { once, sonra, bosalan, dolan,
    yonBelirsiz: bosalan.length > 0 || dolan.length > 0 };
}

/**
 * EKRAN UYARILARI. Eksik mevkiyle ya da yanlis mevkide dizilen takim icin
 * gosterilecek satirlari uretir. Hicbir sey yazmaz, sadece dondurur.
 * @param {Array} onbir sahaya cikacak oyuncular
 * @param {object} [kurallar]
 * @param {object} [dizilis]
 * @returns {{uyariVar:boolean, kat:(number|null), yuzde:(number|null),
 *   ozet:string, satirlar:Array<{tur:string, agirlik:string, metin:string,
 *   kat:number}>}}
 *   tur: 'kapali'|'bos'|'kaleci'|'uzak'|'yakin'|'eksikMevki'|'grupDisi'|'iyi'
 *   agirlik: 'bilgi'|'dikkat'|'agir'
 */
export function uyumUyarilari(onbir, kurallar, dizilis, ogrenme) {
  const u = uyumAyari(kurallar);
  const satirlar = [];
  if (!u.acik) {
    return { uyariVar: false, kat: 1, yuzde: 100,
      ozet: 'Mevki uyumu kapalı: yanlış mevkide oynatmanın bedeli yok.',
      satirlar: [{ tur: 'kapali', agirlik: 'bilgi', kat: 1,
        metin: 'Mevki uyumu kapalı.' }] };
  }

  const t = takimUyumu(onbir, kurallar, dizilis, ogrenme);

  // K6: sahada kimse yoksa SAYI YAZILMAZ.
  if (t.oyuncuSayisi === 0) {
    return { uyariVar: true, kat: null, yuzde: null,
      ozet: 'Sahada oyuncu yok; takım uyumu hesaplanamaz.',
      satirlar: [{ tur: 'bos', agirlik: 'agir', kat: 0,
        metin: 'Sahada oyuncu yok. Önce ilk on biri diz.' }] };
  }

  if (t.bosYuva > 0) {
    satirlar.push({ tur: 'bos', agirlik: 'agir', kat: 0,
      metin: `${t.bosYuva} yer boş; sahaya ${t.oyuncuSayisi} oyuncu çıkıyor.` });
  }

  // Kalede kimse yok mu? (cezali kaleci + yedek kaleci yoksa olur)
  const kalede = t.satirlar.filter(s => s.oyuncu && s.hedef === 'KL');
  if (!kalede.length) {
    // K3: kural anahtari yoksa SAYI YAZILMAZ. Bugun motorun kendisi
    // takimGucu()'nda 50, macOynat() cevirimde 55 kullaniyor; buraya
    // ucuncu bir sayi basmak kullaniciya dort farkli sayi gosterirdi.
    const kk = kalecisizKaleciDegeri(kurallar);
    satirlar.push({ tur: 'kaleci', agirlik: 'agir', kat: 0,
      metin: kk === null
        ? 'Kalede kimse yok. Takımın savunması belirgin biçimde zayıflar.'
        : `Kalede kimse yok. Kaleci gücü ${sayiTR(kk)} sayılır.` });
  }

  // Tek tek yanlis yerde olanlar — en agirdan hafife.
  const sirali = t.satirlar
    .filter(s => s.oyuncu && s.sinif !== 'tam' && s.sinif !== 'ikincil')
    .sort((a, b) => (a.kat - b.kat)
      || String(a.oyuncu.id).localeCompare(String(b.oyuncu.id)));
  for (const s of sirali) {
    /* 28 Kas 2026 (denetim): ogrenme 0,96'ya cikinca kat 0,996 olabiliyor; 'gucu %0 dusuk (x1)' yaziyordu, oyuncu yine uyumsuz sayiliyordu. */
    const kayip = Math.max(1, Math.round((1 - s.kat) * 100));
    satirlar.push({
      tur: s.sinif,
      agirlik: s.sinif === 'kaleci' ? 'agir' : (s.sinif === 'uzak' ? 'dikkat' : 'bilgi'),
      kat: s.kat,
      metin: `${kisaAd(s.oyuncu)} (${mevkiAdi(gercekMevki(s.oyuncu))}) `
           + `${mevkiAdi(s.hedef)} yuvasında: gücü %${kayip} düşük (×${katYazisi(s.kat)}).`,
    });
  }

  // Sahada hic gercek sahibi olmayan yuvalar: "eksik mevki" uyarisi.
  const eksik = {};
  for (const s of t.satirlar) {
    if (!s.oyuncu || !s.hedef) continue;
    if (gercekMevki(s.oyuncu) !== s.hedef) eksik[s.hedef] = (eksik[s.hedef] || 0) + 1;
  }
  for (const mevki of Object.keys(eksik).sort()) {
    const gercekVar = t.satirlar.some(s => s.oyuncu && gercekMevki(s.oyuncu) === mevki);
    if (!gercekVar && MEVKILER[mevki]) {
      satirlar.push({ tur: 'eksikMevki', agirlik: 'dikkat', kat: 1,
        metin: `Gerçek ${mevkiAdi(mevki).toLocaleLowerCase('tr')} yok, yerinde başkası var.` });
    }
  }

  // K1: grup degisimi uyarisi. Motor bos gruba sabit bir deger saydigi
  // icin bu durumda TAKIM GUCUNUN YONU ONGORULEMEZ — artabilir de.
  const gd = grupDokumu(onbir, kurallar, dizilis, ogrenme);
  if (gd.yonBelirsiz) {
    satirlar.push({ tur: 'grupDisi', agirlik: 'dikkat', kat: 1,
      metin: 'Bu dizilişte savunma, orta saha ya da hücumdan biri kendi oyuncusuyla '
           + 'dolu değil. Takımın gücü beklediğin yönde değişmeyebilir.' });
  }

  if (!satirlar.length) {
    satirlar.push({ tur: 'iyi', agirlik: 'bilgi', kat: 1,
      metin: 'Herkes kendi mevkisinde — uyum kaybı yok.' });
  }

  // OZET METNI — K1 DUZELTMESI.
  // ESKI METIN: "Takım uyumu %86 — hücum, orta, defans ve kaleci gücü bu
  // oranda azalır." Bu YALANDI, iki ayri sebeple:
  //  (1) Olctum: 11 stoperle 4-4-2'de orta gucu AZALMIYOR, %11,3 ARTIYOR
  //      (motorun bos gruba saydigi 50 yuzunden).
  //  (2) bekle() bir ORANDIR: lig genelinde herkes ayni katsayiyla duserse
  //      gol beklentisi DEGISMEZ. Onemli olan RAKIPLE ARASINDAKI FARK.
  // Yeni metin yalnizca OLCULEN seyi soyluyor: oyuncu basina carpim.
  const ozet = t.yuzde >= 100
    ? `Takım uyumu ${t.nokta != null ? t.nokta + '/' + t.noktaEnCok : '%' + t.yuzde} — ceza yok.`
    : `Takım uyumu ${t.nokta != null ? t.nokta + '/' + t.noktaEnCok : '%' + t.yuzde}. Yerinde oynamayan oyuncunun hücum, orta, defans, `
      + 'kaleci ve reyting değeri kendi katsayısıyla çarpılır.';

  return { uyariVar: t.yuzde < 100 || t.bosYuva > 0 || gd.yonBelirsiz,
    kat: t.kat, yuzde: t.yuzde, nokta: t.nokta, noktaEnCok: t.noktaEnCok, ozet, satirlar };   /* K-DL16 A: kadro karti nokta toplamini buradan okur */
}

/**
 * BAGIMSIZ SINAMA (K-22). Tarayici konsolunda kosturulur:
 *   import('./js/uyum.js?v=1797931339').then(m => console.table(m.uyumSinamasi()))
 * Ekranda gorunen her katsayi burada elle yazilmis beklenen degerle
 * karsilastirilir; "gecti" sutunu false ise motor degismis demektir.
 * 11.11.2026: sekiz olumcul kusurun her biri icin satir eklendi.
 * @returns {Array<{ad:string, beklenen:string, bulunan:string, gecti:boolean}>}
 */
export function uyumSinamasi() {
  const k = { uyum: Object.assign({}, VARSAYILAN_UYUM) };
  const s = [];
  const ekle = (ad, beklenen, bulunan) => s.push({
    ad, beklenen: String(beklenen), bulunan: String(bulunan),
    gecti: String(beklenen) === String(bulunan),
  });
  const d442 = dizilisBul('442');

  ekle('uzaklik STP-SLB (kanat farki)', 0.5, mevkiUzakligi('STP', 'SLB'));
  ekle('uzaklik SLB-SGB (iki kanat)', 1, mevkiUzakligi('SLB', 'SGB'));
  ekle('uzaklik STP-SNT (iki hat)', 2, mevkiUzakligi('STP', 'SNT'));
  ekle('uzaklik DOS-OS (alt kademe)', 0.25, mevkiUzakligi('DOS', 'OS'));
  ekle('uzaklik KL-SNT (en uzak)', Infinity, mevkiUzakligi('KL', 'SNT'));
  ekle('uzaklik OS-OS (ayni)', 0, mevkiUzakligi('OS', 'OS'));

  ekle('kat STP -> [STP]', VARSAYILAN_UYUM.tamUyum,
    uyumKatsayisi('STP', { ad: 'STP', ister: ['STP'] }, k).kat);
  ekle('kat STP -> [SLB,STP] ikincil', VARSAYILAN_UYUM.ikinciMevki,
    uyumKatsayisi('STP', { ad: 'SLB', ister: ['SLB', 'STP'] }, k).kat);
  ekle('kat STP -> [SLB] yakin', VARSAYILAN_UYUM.yakinMevki,
    uyumKatsayisi('STP', { ad: 'SLB', ister: ['SLB'] }, k).kat);
  ekle('kat STP -> [SNT] uzak', VARSAYILAN_UYUM.uzakMevki,
    uyumKatsayisi('STP', { ad: 'SNT', ister: ['SNT'] }, k).kat);
  ekle('kat KL -> [SNT] kaleci disi', VARSAYILAN_UYUM.kaleciDisi,
    uyumKatsayisi('KL', { ad: 'SNT', ister: ['SNT'] }, k).kat);
  ekle('kat SNT -> [KL] kaleci disi', VARSAYILAN_UYUM.kaleciDisi,
    uyumKatsayisi('SNT', { ad: 'KL', ister: ['KL'] }, k).kat);

  // Stoperi santrafor yuvasina dizersen: hucum 80 -> 62,4 ve mevki SNT olur.
  const stoper = { id: 'x1', ad: 'Sınama Stoper', mevki: 'STP', reyting: 80,
    hucum: 80, orta: 80, defans: 80, kaleci: 10, hiz: 80, deger: 10 };
  const olcek = uyumuUygula(
    [Object.assign({}, stoper, { _yuva: { ad: 'SNT', ister: ['SNT'] } })], k)[0];
  ekle('olcek: hucum 80 x 0,78', 62.4, olcek.hucum);
  ekle('olcek: hiz degismez', 80, olcek.hiz);
  ekle('olcek: deger degismez', 10, olcek.deger);
  ekle('olcek: mevki yuvadan gelir', 'SNT', olcek.mevki);
  ekle('olcek: gercek mevki saklanir', 'STP', olcek._gercekMevki);

  // Kapaliyken tek sayi bile degismemeli.
  const kapali = { uyum: Object.assign({}, VARSAYILAN_UYUM, { acik: false }) };
  const ayni = uyumuUygula([stoper], kapali)[0];
  ekle('kapali: hucum degismez', 80, ayni.hucum);
  ekle('kapali: ayni nesne doner', true, ayni === stoper);

  // Belirlenimcilik: iki kosu ayni katsayi dizisini vermeli.
  const kadro = ornekOnbir();
  const a = uyumuUygula(kadro, k).map(o => o._uyum.kat).join(',');
  const b = uyumuUygula(kadro, k).map(o => o._uyum.kat).join(',');
  ekle('belirlenimci (iki kosu ayni)', a, b);

  // ---- K1: 11 stoper — grup dokumu bos gruba girisi GORMELI ----
  const onbirStoper = [];
  for (let i = 0; i < 11; i++) {
    onbirStoper.push({ id: 'st' + i, ad: 'Stoper ' + i, mevki: 'STP',
      reyting: 80, hucum: 55, orta: 65, defans: 80, kaleci: 10, hiz: 74, deger: 8 });
  }
  const gd = grupDokumu(onbirStoper, k, d442);
  ekle('K1 11 stoper: DEF grubu KAPALIYKEN 11', 11, gd.once.DEF);
  ekle('K1 11 stoper: OS grubu bos -> dolar', true, gd.dolan.indexOf('OS') >= 0);
  ekle('K1 11 stoper: yon belirsiz isareti', true, gd.yonBelirsiz);
  const st442 = uyumUyarilari(onbirStoper, k, d442);
  ekle('K1 ozet "azalir" DEMIYOR', false, /azalır/.test(st442.ozet));
  ekle('K1 grupDisi uyarisi var', true,
    st442.satirlar.some(x => x.tur === 'grupDisi'));
  ekle('K1 grupDisiEkKat varsayilani kapali', 1, uyumAyari(k).grupDisiEkKat);
  const ekKapali = uyumuUygula(onbirStoper, k, d442);
  const ekAcik = uyumuUygula(onbirStoper,
    { uyum: Object.assign({}, VARSAYILAN_UYUM, { grupDisiEkKat: 0.8 }) }, d442);
  ekle('K1 ek kirpma kolu caliyor (0,8)', true,
    ekAcik.some((o, i) => o.orta < ekKapali[i].orta));

  // ---- K2: kalecisiz kadroda YILDIZ KALEYE GIRMEMELI ----
  const kalecisiz = [
    { id: 'p1', ad: 'A Stoper', mevki: 'STP', reyting: 88 },
    { id: 'p2', ad: 'B Stoper', mevki: 'STP', reyting: 85 },
    { id: 'p3', ad: 'C Bek', mevki: 'SLB', reyting: 82 },
    { id: 'p4', ad: 'D Bek', mevki: 'SGB', reyting: 81 },
    { id: 'p5', ad: 'E Orta', mevki: 'OS', reyting: 84 },
    { id: 'p6', ad: 'F Orta', mevki: 'OS', reyting: 83 },
    { id: 'p7', ad: 'G Ofansif', mevki: 'OOS', reyting: 86 },
    { id: 'p8', ad: 'H Kanat', mevki: 'SLK', reyting: 87 },
    { id: 'p9', ad: 'I Kanat', mevki: 'SGK', reyting: 89 },
    { id: 'p10', ad: 'J Santrafor', mevki: 'SNT', reyting: 92 },
  ];
  const kSatir = sahayaDiz(kalecisiz, k, d442);
  const klSatir = kSatir.find(x => x.yuva && x.yuva.ad === 'KL') || {};
  ekle('K2 KL yuvasina yildiz KONMAZ', true,
    !klSatir.oyuncu || klSatir.oyuncu.reyting !== 92);
  ekle('K2 kalecisiz 10 oyuncu: KL yuvasi bos', 'bos',
    klSatir.oyuncu ? String(klSatir.oyuncu.id) : 'bos');
  ekle('K2 SNT 92 kendi yuvasinda (kat 1)', 1,
    (kSatir.find(x => x.oyuncu && x.oyuncu.id === 'p10') || {}).kat);
  ekle('K2 10 oyuncunun 10u yerlesti', 10, kSatir.filter(x => x.oyuncu).length);

  // ---- K3: kural anahtari yoksa ekranda SAYI olmamali ----
  const kalesizUyari = uyumUyarilari(kalecisiz, k, d442);
  const klMetin = (kalesizUyari.satirlar.find(x => x.tur === 'kaleci') || {}).metin || '';
  ekle('K3 kalecisiz metni 25 YAZMIYOR', false, /25/.test(klMetin));
  ekle('K3 kalecisiz metni hic sayi yazmiyor, sade soyluyor', true, /^Kalede kimse yok/.test(klMetin) && !/\d/.test(klMetin));
  ekle('K3 anahtar yoksa deger null', null, kalecisizKaleciDegeri({ simulasyon: {} }));
  ekle('K3 anahtar varsa o deger okunur', 33,
    kalecisizKaleciDegeri({ simulasyon: { kalecisizKaleci: 33 } }));

  // ---- K4: KARISIK dizi ikinci kez olceklenmemeli ----
  const hamStoper = Object.assign({}, stoper, { id: 'mx0' });
  const birKezOlcek = uyumuUygula(
    [Object.assign({}, hamStoper, { _yuva: { ad: 'SNT', ister: ['SNT'] } })], k)[0];
  const karisik = [Object.assign({}, birKezOlcek)];
  for (let i = 1; i < 11; i++) {
    karisik.push({ id: 'mx' + i, ad: 'Ham ' + i, mevki: 'STP', reyting: 70,
      hucum: 70, orta: 70, defans: 70, kaleci: 10, hiz: 70, deger: 5 });
  }
  const ikinciGecis = uyumuUygula(karisik, k, d442);
  const tekrar = ikinciGecis.find(o => o.id === 'mx0') || {};
  ekle('K4 olceklenmis oyuncu TEKRAR carpilmaz', 62.4, tekrar.hucum);
  ekle('K4 sinifi hala uzak', 'uzak', (tekrar._uyum || {}).sinif);
  ekle('K4 dagitim GERCEK mevkiyi okuyor', 'STP', gercekMevki(tekrar));
  ekle('K4 karisik dizi uzunlugu korunur', 11, ikinciGecis.length);

  // ---- K5: cikti YUVA SIRASINDA ----
  const damgali = yuvayiIsaretle(ornekOnbir(), d442);
  const sirali11 = uyumuUygula(damgali, k, d442);
  ekle('K5 cikti yuva sirasinda (11/11)', true,
    sirali11.length === 11 && sirali11.every((o, i) => o._yuvaIndeksi === i
      && o._uyum.yuva === d442.yuvalar[i].ad));
  // 10 damgali (3. yuva bos) + 1 serbest: serbest oyuncu 3. SIRADA olmali
  const eksikDamgali = damgali.filter((o, i) => i !== 3);
  const serbestOyuncu = { id: 'yedek1', ad: 'Yedek Stoper', mevki: 'STP',
    reyting: 75, hucum: 60, orta: 60, defans: 75, kaleci: 10, hiz: 70, deger: 4 };
  const karma = eksikDamgali.concat([serbestOyuncu]);
  const karmaCikti = uyumuUygula(karma, k, d442);
  ekle('K5 serbest oyuncu 3. yuvada (indeks 3)', 'yedek1',
    (karmaCikti[3] || {}).id);
  ekle('K5 karma cikti uzunlugu 11', 11, karmaCikti.length);
  ekle('K5 yuvaHizali bos yuvayi gosterir', null,
    yuvaHizaliOnbir(eksikDamgali, k, d442)[3]);

  // ---- K6: bos kadro sayi YAZMAZ ----
  ekle('K6 bos kadro: kat null', null, takimUyumu([], k).kat);
  ekle('K6 bos kadro: yuzde null', null, takimUyumu([], k).yuzde);
  ekle('K6 bos kadro: ozette yuzde isareti yok', false,
    /%/.test(uyumUyarilari([], k).ozet));

  // ---- K8 (28 Kas 2026): tam uyum yoksa %100 YAZILMAZ ----
  ekle('K8 0,9973 -> %99 (yuvarlama %100 yapmaz)', 99, uyumYuzdesi(0.9973));
  ekle('K8 tam uyum 1 -> %100', 100, uyumYuzdesi(1));
  ekle('K8 0,874 -> %87 (normal yuvarlama surer)', 87, uyumYuzdesi(0.874));
  ekle('K8 null -> null', null, uyumYuzdesi(null));
  ekle('K8 kat yazisi: 0,996 -> 0,99 (1 olmaz)', '0,99', katYazisi(0.996));
  ekle('K8 kat yazisi: 0,9 -> 0,9; 0,75 -> 0,75; 1 -> 1', '0,9|0,75|1', [katYazisi(0.9), katYazisi(0.75), katYazisi(1)].join('|'));

  // ---- K7: yakinEsik 0 SESSIZCE 1 OLMAZ ----
  const esik0 = { uyum: Object.assign({}, VARSAYILAN_UYUM, { yakinEsik: 0 }) };
  ekle('K7 yakinEsik=0 -> STP/SLB uzak', VARSAYILAN_UYUM.uzakMevki,
    uyumKatsayisi('STP', { ad: 'SLB', ister: ['SLB'] }, esik0).kat);
  ekle('K7 yakinEsik=1 -> STP/SLB yakin', VARSAYILAN_UYUM.yakinMevki,
    uyumKatsayisi('STP', { ad: 'SLB', ister: ['SLB'] }, k).kat);
  // enAzKat bir ALT siniridir: kaleciDisi 0,55 oldugu icin esigi 0,55'in
  // USTUNE cikarmak gerekir, yoksa kirpma hicbir sey yapmaz (bu sinamanin
  // ilk hali 0,3 yaziyordu ve kolu DENETLEMIYORDU — sinama kendi yanlisini
  // yakaladi, tarayicida olculdu).
  ekle('K7 enAzKat kuraldan okunur (0,7)', 0.7,
    uyumKatsayisi('SNT', { ad: 'KL', ister: ['KL'] },
      { uyum: Object.assign({}, VARSAYILAN_UYUM, { enAzKat: 0.7 }) }).kat);
  ekle('K7 enCokKat kuraldan okunur (0,8)', 0.8,
    uyumKatsayisi('STP', { ad: 'STP', ister: ['STP'] },
      { uyum: Object.assign({}, VARSAYILAN_UYUM, { enCokKat: 0.8 }) }).kat);
  ekle('K7 reyting 0 artik 50 sayilmaz', true, reytingSifirDenetimi());

  // ---- K8: id'siz oyuncu ciktidan DUSMEZ ----
  const idsiz = [];
  for (let i = 0; i < 12; i++) {
    idsiz.push({ ad: 'Idsiz ' + i, mevki: 'STP', reyting: 70, hucum: 70,
      orta: 70, defans: 70, kaleci: 10, hiz: 70, deger: 5 });
  }
  ekle('K8 12 idsiz oyuncu -> cikti 12', 12, uyumuUygula(idsiz, k, d442).length);

  /* A (24 Kas aksam denetimi, 2 mercek): YARIM DIZILISTE motor kullanicinin SECTIGI dizilisi almiyordu. Damgali yuvalardan
     dizilis TAHMIN ediliyordu (isaretiKapsayanDizilis); 4-4-2 / 4-3-3 / 4-2-3-1 in arka besli ayni koordinatta oldugu icin
     esitlikte hep 4-4-2. Damga artik dizilis kodunu tasir (_dizilisKod), motor onu kullanir. */
  {
    const d433 = dizilisBul('433');
    const MEV = ['KL', 'SLB', 'STP', 'STP', 'SGB', 'OS', 'OS', 'OS', 'SNT', 'SNT', 'SNT', 'OS', 'SNT', 'STP'];
    const kadro = MEV.map((m, i) => ({ id: 'z' + i, ad: 'Z' + i, mevki: m, reyting: 70, hucum: 70, orta: 70, defans: 70, kaleci: m === 'KL' ? 80 : 10, hiz: 70 }));
    const damgali = kadro.slice(0, 5).map((o, i) => Object.assign({}, o, { _yuva: d433.yuvalar[i], _dizilisKod: '433' }));
    const on = damgali.concat(kadro.slice(5, 11));
    const satir = sahayaDiz(on, k);
    const adlar = l => l.map(y => y.ad + '@' + y.x + ',' + y.y).sort().join(' ');
    ekle('A: yarim dizilis (yalniz arka besli damgali) kullanicinin sectigi 4-3-3 yuvalariyla dizilir', adlar(d433.yuvalar), adlar(satir.map(x => x.yuva).filter(Boolean)));
  }

  return s;
}

/**
 * K7 sinama yardimcisi: reytingi 0 olan oyuncu, reytingi 1 olandan ONCE
 * secilmemeli. Eskiden `(Number(o.reyting) || 50)` yuzunden reytingi 0 olan
 * oyuncu 50 SAYILIYOR ve daha iyi oyuncunun onune geciyordu.
 * Olcut: ilk dolan yuva (4-4-2'nin SLB yuvasi, iki oyuncu da ona aday)
 * hangi oyuncuyu aliyor. Dogru davranis: z1 (reyting 1). Kusurlu
 * davranista z0 (reyting 0, 50 sayilan) girerdi.
 */
function reytingSifirDenetimi() {
  const k = { uyum: Object.assign({}, VARSAYILAN_UYUM) };
  const iki = [
    { id: 'z0', ad: 'Sifir', mevki: 'STP', reyting: 0 },
    { id: 'z1', ad: 'Bir', mevki: 'STP', reyting: 1 },
  ];
  /* 25 Kas 2026: ikili takastan sonra tek yuvayla sorulur (4-4-2'de 1 reytinglik oyuncu bos stoper yuvasina gecer, SLB'de kalmaz). */
  const satirlar = sahayaDiz(iki, k, { yuvalar: [{ ad: 'STP', ister: ['STP'] }] });
  return !!satirlar[0].oyuncu && satirlar[0].oyuncu.id === 'z1';
}

/** Sinama icin 11 kisilik basit kadro — 4-4-2 yuva sirasiyla ayni. */
function ornekOnbir() {
  const mevkiler = ['KL', 'SLB', 'STP', 'STP', 'SGB', 'SLK', 'OS', 'OS',
    'SGK', 'SNT', 'SNT'];
  return mevkiler.map((m, i) => ({
    id: 's' + i, ad: 'Sınama ' + i, mevki: m, reyting: 70 + (i % 7),
    hucum: 60 + i, orta: 60 + i, defans: 60 + i,
    kaleci: m === 'KL' ? 75 : 10, hiz: 70, deger: 5,
  }));
}

function kisaAd(o) {
  const ad = String((o && o.ad) || '-');
  const parcalar = ad.split(' ');
  return parcalar[parcalar.length - 1];
}

/** Sayiyi Turkce yazar (ondalik virgul). */
/** Katsayi yazisi: 1'den kucuk kat yuvarlaninca '1' olmaz, en cok '0,99' yazilir (28 Kas 2026, yuvarlama siniri). */
export function katYazisi(kat) {
  const v = Number(kat); if (!Number.isFinite(v)) return '∞';
  const r = Math.round(v * 100) / 100;
  return String(v < 1 && r >= 1 ? 0.99 : r).replace('.', ',');
}

function sayiTR(x) {
  const v = Number(x);
  if (!Number.isFinite(v)) return '∞';
  return (Math.round(v * 100) / 100).toString().replace('.', ',');
}
