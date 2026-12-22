// LIG durumu: takimlar, fikstur, sonuclar, puan durumu, kralliklar.
// Rakip takimlar simdilik otomatik kurulur; Faz 3'te yerlerini gercek
// kullanicilar alacak. Havuzdan oyuncu CAKISMADAN dagitilir.

import { ulkeAnahtari, kulupAnahtari } from './ulke.js?v=1797972897';
import { haftayiIsle, oynayabilirler } from './ceza.js?v=1797972897';
import { macKadrosu, kondisyonHaftasiniIsle, kondisyonAcikMi, kondisyonGoruntusu, macSakatlikRiskleri, nuksBolgeleri } from './kondisyon.js?v=1797972897';
import { haftaOlayiniIsle } from './olay-motoru.js?v=1797972897';
import { haftaHastaliginiIsle } from './hastalik.js?v=1797972897';
import { keskinlikHaftasiniIsle } from './keskinlik.js?v=1797972897';
import { sozlesmeHazirla } from './sozlesme.js?v=1797972897';
import { mevkiIlerlemesi, haftayiIsle as antrenmanHaftasiniIsle } from './antrenman.js?v=1797972897';
import { fiyat, haftalikMaas, macGeliri, siralamaGeliri, kadroDegeri, dengeliYayinGeliri, yayinGeliriniAl, yayinPaylari, taraftarHazirla, taraftarAdim, formaPaylari, formaPayOrani }
  from './ekonomi.js?v=1797972897';
import { fiksturUret } from './fikstur.js?v=1797972897';
import { macOynat, uretec, tohumla, onbirSec } from './simulasyon.js?v=1797972897';
import { uyumuUygula } from './uyum.js?v=1797972897';   // anlikReytingler: sahadaki 11'in uyumu (macOynat'in AYNI adimi)
import { hakemAcikMi, hakemSec, hakemliKural } from './hakem.js?v=1797972897';
import { macOynat2, motor2Mi } from './motor2-kopru.js?v=1797972897';
import { kisaOzet, tamOzet } from './mac-depo.js?v=1797972897';
import { mevkiGrubu } from './veri.js?v=1797972897';
import { defteriYenile as moralDefteriniYenile, onbiriUygula as moraliUygula, gucCarpani as moralGucCarpani, defterTaze as moralDefterTaze }
  from './moral.js?v=1797972897';
import { primiMoraleIsle, primiOde } from './prim.js?v=1797972897';
import { tdMaasi } from './teknikdirektor.js?v=1797972897';
import { rakipHocaHaftasi } from './rakip-hoca.js?v=1797972897';
import { haftaOdulleriniIsle, odulMoraliniIsle, sezonOdulleri } from './oduller.js?v=1797972897';
import { borcHaftasiniIsle } from './borc.js?v=1797972897';
import { sezonPriminiMoraleIsle, sezonPriminiKapat } from './sezonprimi.js?v=1797972897';
import { sozuMoraleIsle } from './soz.js?v=1797972897';
import { kararMoraliniIsle } from './karar.js?v=1797972897';
import { planGucunuIsle } from './haftaplan.js?v=1797972897';
import { tavirMoraliniIsle, tavirGucunuIsle, tavirHaftasiniKapat, tavirAyari, tavirSecimi } from './tavir.js?v=1797972897';

const RAKIP_ADLARI = [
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

/* HARCAMA SEKILLERI — kusur olculdu 23 Kas 2026.
   kadroCek(havuz, alinan, kurallar, rast, sekil) besinci degiskeni
   bekliyor ve `agirlik()` onunla takim karakterini kuruyor. AMA
   lig.js:63 onu HIC GONDERMIYORDU: `sekil` undefined kaliyor,
   agirlik() hep 1 donuyor ve butun takimlar AYNI sekilde harciyor.
   Olculdu: sekiz yapay takimin kadro ortalamasi 74,8-75,9 arasinda,
   yani 1,1 puan. Lig karaktersiz.

   Sistem yaziImis ama BAGLANMAMISTI. dunya.js:225 gonderiyordu,
   yani dunya simulasyonunda calisiyor, KULLANICININ OYNADIGI LIGDE
   calismiyordu. Hata vermiyordu — tipik tek kapi kusuru.

   Tanim buraya tasindi cunku dunya.js zaten lig.js'i ice aktariyor;
   tersi dongu olurdu. TEK KAYNAK burasidir, dunya.js buradan alir.

   Not: ayni dosyada `SEKILLER` ARMA bicimlerini tutuyor (kalkan,
   daire...). Iki ayri kavram ayni kelimeyi kullaniyor; karistirmamak
   icin bunun adi HARCAMA_SEKILLERI. */
export const HARCAMA_SEKILLERI = {
  yildiz:  { ad: 'Yıldız avcısı',  agirlik: [3, 3, 3].concat(Array(15).fill(0.5)) },
  ikili:   { ad: 'İki süperstar',  agirlik: [4, 4].concat(Array(16).fill(7 / 16)) },
  dengeli: { ad: 'Dengeli',        agirlik: Array(18).fill(1) },
  derin:   { ad: 'Geniş kadro',    agirlik: [0.7, 0.7, 0.7, 0.7, 0.7].concat(Array(13).fill(1.12)) },
};
export const HARCAMA_SIRASI = ['dengeli', 'yildiz', 'derin', 'ikili'];

const SEKILLER = ['kalkan', 'daire', 'altigen', 'kalkanus', 'rozet'];
const DESENLER = ['yok', 'dikey', 'capraz', 'yatay', 'yarim'];

/** Havuzdan, cakismadan, butceye uyan rakip kadrolar kurar. */
/* LIG DUZENI (G4-2, kullanici karari 25 Kas 2026: secenek olsun, varsayilan Esit). Gercekci: yapay kuluplerin butcesi buyukten kucuge 2 - 0,55 kat (kullanici 1);
   hangi kulubun buyuk oldugu lige gore tohumla degisir. Olculdu 14 lig x 6 sezon: puan payi sapmasi 0,124 (gercek 0,116-0,147), iflas yok. Ekonomi kapaliysa etkisiz. */
export const LIG_DUZENI = { esit: 'Eşit kulüpler', gercekci: 'Gerçekçi: büyük, orta, küçük' };
const DUZEN_CARPAN = [2, 1.6, 1.3, 1, 0.85, 0.7, 0.55];
export function duzenCarpanlari(duzen, n, tohum) {
  if (duzen !== 'gercekci') return Array(n).fill(1);
  const c = Array.from({ length: n }, (_, i) => { const x = n > 1 ? i / (n - 1) * (DUZEN_CARPAN.length - 1) : 0, a = Math.floor(x), b = Math.min(DUZEN_CARPAN.length - 1, a + 1); return DUZEN_CARPAN[a] + (DUZEN_CARPAN[b] - DUZEN_CARPAN[a]) * (x - a); });
  const r = uretec(tohumla('duzen|' + tohum)); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; }
  return c;
}
export function ligKur(kullaniciTakim, kullaniciKadro, havuz, kurallar, takimSayisi, secenek) {
  const rast = uretec(tohumla('lig-' + kurallar.sezon + '-' + takimSayisi));
  const alinan = new Set(kullaniciKadro.map(o => o.id));

  const takimlar = [{
    id: 'ben',
    ad: kullaniciTakim.ad || 'Takımım',
    kisa: (kullaniciTakim.kisa || 'BEN').toLocaleUpperCase('tr'),
    renk1: kullaniciTakim.renk1, renk2: kullaniciTakim.renk2,
    renk3: kullaniciTakim.renk3,
    sekil: kullaniciTakim.sekil, desen: kullaniciTakim.desen,
    monogram: kullaniciTakim.monogram, yil: kullaniciTakim.yil,
    yildiz: kullaniciTakim.yildiz,
    kullanici: true,
    kadro: kullaniciKadro.slice(),
  }];

  const n = Math.max(2, Math.min(RAKIP_ADLARI.length + 1, takimSayisi));
  const duzen = secenek && LIG_DUZENI[secenek.duzen] ? secenek.duzen : 'esit', carpan = duzenCarpanlari(duzen, n - 1, kurallar.sezon + '|' + n);
  for (let i = 0; i < n - 1; i++) {
    const [ad, kisa, r1, r2, r3] = RAKIP_ADLARI[i];
    /* Harcama sekli SIRAYLA dagitilir, rastgele degil: 8 takimli
       ligde ikisi dengeli, ikisi yildiz, ikisi derin, ikisi ikili
       olur ve lig her kurulusta ayni karakteri tasir. */
    const harcamaKod = HARCAMA_SIRASI[i % HARCAMA_SIRASI.length];
    const kurT = carpan[i] === 1 ? kurallar : Object.assign({}, kurallar, { ekonomi: Object.assign({}, kurallar.ekonomi, { butce: (Number((kurallar.ekonomi || {}).butce) || 0) * carpan[i] }) });
    const kadro = kadroCek(havuz.oyuncular, alinan, kurT, rast,
      HARCAMA_SEKILLERI[harcamaKod].agirlik);
    takimlar.push({
      id: 'r' + i, ad, kisa,
      renk1: r1, renk2: r2, renk3: r3,
      sekil: SEKILLER[i % SEKILLER.length],
      desen: DESENLER[i % DESENLER.length],
      monogram: kisa.slice(0, 1), yil: 1950 + ((i * 7) % 70), yildiz: 0,
      kullanici: false,
      kadro,
    });
  }

  /* PALETLER BIRBIRINDEN AYRI OLMALI — OLCULDU 17 Kas 2026.
     Kullanicinin kaydinda Magma SK ile Kuzey Kartallari BIREBIR ayni
     uc rengi tasiyordu (uzaklik 0) ve her karsilasmalarinda ikinci
     forma devreye giriyordu. Sebep generator degil: rakip paletleri
     sabit bir listeden geliyor, kullanici da kendi kulubune o
     listedekiyle AYNI rengi secmisti.
     Gercek bir ligde iki kulup ayni formayla sahaya cikmaz. Burada
     rakip takimin rengi, kullanicininkinden ve birbirlerinden
     ayrilana kadar KAYDIRILIR. Kullanicinin kendi rengine ASLA
     dokunulmaz — o onun secimi.
     Kaydirma uydurma degil, mevcut rengin kendi tonundan turetilir:
     ton carki uzerinde sabit adimlarla donulur, doygunluk ve parlaklik
     korunur. Esik `kimlik.enAzRenkFarki` kuralindan okunur. */
  return ligiTamamla(takimlar, kurallar);
}

/** Lig kurulumunun ORTAK sonu (tek kapi): palet ayirma + fikstur + baslangic kasasi + yayin geliri. ligKur (tek oyunculu) ve
 *  insanLigiKur (cevrimici, cevrimici-lig.js) AYNI islevi kullanir (24 Kas aksam, T-4/P0b). */
export function ligiTamamla(takimlar, kurallar) {
  paletleriAyir(takimlar, kurallar);

  const fikstur = fiksturUret(takimlar.map(t => t.id), kurallar.fikstur);

  // Başlangıç kasası ve yayın geliri lig kurulurken BİR KERE yazılır.
  const e = kurallar.ekonomi || {};
  const bas = e.acik ? (Number(e.baslangicKasa) || 0) : 0;
  takimlar.forEach(t => { t.kasa = bas; });

  return {
    sezon: kurallar.sezon, ligAdi: kurallar.ligAdi,
    takimlar, fikstur, sonuclar: [], oynananHafta: 0,
    yayinGeliri: dengeliYayinGeliri(takimlar.map(t => t.kadro), kurallar),
    kasaDefteri: [],
  };
}

/** Kurallara uyan bir kadro ceker (kaleci sarti, kulup siniri, butce). */
/**
 * Kurallara uyan bir kadro ceker.
 * @param {Array} havuz
 * @param {Set} alinan zaten alinmis oyuncu kimlikleri
 * @param {object} kurallar
 * @param {function} rast tohumlu 0..1 uretec
 * @param {Array<number>} [sekil] YUVA AGIRLIKLARI — harcama stratejisi.
 *   Uzunlugu kadro.toplam, ortalamasi 1 olmali. Verilmezse duz dagitim.
 *   Ornek yildiz stratejisi: [3,3,3, 0.5 x12] -> ilk uc yuvaya butcenin
 *   ucte biri, kalanlara ucuz oyuncu. KUSUR 28'in cozumu (asagida).
 */
export function kadroCek(havuz, alinan, kurallar, rast, sekil) {
  const k = kurallar.kadro;
  const kadro = [];
  const kulupSay = {};
  const ulkeSay = {};
  /* KUSUR, olculdu 21 Kas 2026: uygunMu kulup ve ulke sinirini
     denetliyordu ama KALECI SINIRINI denetlemiyordu. Kadro 18e
     cikinca dolgu dongusu serbestce kaleci aliyor ve kadro
     "En cok 2 kaleci alinabilir (su an 4)" diye GECERSIZ cikiyordu;
     lig hic kurulamiyordu. 15 kisilik kadroda daha az bos yuva
     oldugu icin bu kapi fark edilmemis. */
  const kaleciSay = () => kadro.filter(x => x && x.mevki === 'KL').length;
  const enCokKaleci = Number(k && k.enCokKaleci) || 0;

  const uygunMu = o => {
    if (alinan.has(o.id) || o.pasif) return false;   // pasif: bkz. veri.js yamayiUygula
    if (enCokKaleci > 0 && o.mevki === 'KL' && kaleciSay() >= enCokKaleci) {
      return false;
    }
    /* TEK KAPI (ulke.js, 7 Ara): kulubu bos kurgu genc hicbir kulubun kotasina sayilmaz */
    if (k.enCokAyniKulupten > 0 && kulupAnahtari(o.kulup)
        && (kulupSay[kulupAnahtari(o.kulup)] || 0) >= k.enCokAyniKulupten) return false;
    /* ULKE SINIRI — bulgu #29. Ulkesi BILINMEYEN oyuncu sayilmaz:
       ozet havuz `ulke` tasimiyor, yoksa kural herkesi ayni ulkeden
       sanip kadro kurmayi imkansiz hale getirirdi. */
    if (k.enCokAyniUlkeden > 0 && o.ulke
        && (ulkeSay[ulkeAnahtari(o.ulke)] || 0) >= k.enCokAyniUlkeden) return false;
    return true;
  };
  const ekle = o => {
    kadro.push(o); alinan.add(o.id);
    { const ku = kulupAnahtari(o.kulup); if (ku) kulupSay[ku] = (kulupSay[ku] || 0) + 1; }
    if (o.ulke) { const u = ulkeAnahtari(o.ulke); ulkeSay[u] = (ulkeSay[u] || 0) + 1; }
  };

  // Butce ve para olcegi tek yerden okunur (yukaridaki denetim bunu kullanir).
  const ekAyar = (kurallar && kurallar.ekonomi) || {};
  const butceSiniri = ekAyar.acik ? (Number(ekAyar.butce) || 0) : 0;

  // once zorunlu kaleci(ler) + BIR YEDEK
  // NEDEN YEDEK: kondisyon/sakatlik baglanana kadar tek kaleci yetiyordu.
  // Baglandiktan sonra OLCULDU (11 Kas 2026, 8 takim / 14 hafta): tek
  // kalecili bir yapay takimin kalecisi sakatlaninca sahaya kaleci
  // cikmiyor ve simulasyon.takimGucu kalede gucu SESSIZCE 50 sayiyor —
  // puan durumu farkedilmeden yanlisliyor (K-22). Modul uyariyi basiyordu
  // ama kimse uyariya bakmiyordu. Yedek kaleci bu kapiyi kapatir.
  // Kullanicinin `enAzKaleci` kurali DEGISMEDI; bu yalniz yapay takimlarin
  // kadro cekisidir.
  const kaleciler = havuz.filter(o => o.mevki === 'KL' && uygunMu(o));
  karistir(kaleciler, rast);
  // KELEPCE 1 — kullanicinin `enCokKaleci` kuralini ASMA.
  // 11 Kas'ta yedegi eklerken bunu unutmustum: enAzKaleci=3 / enCokKaleci=3
  // yazan kullanicida hedef 4 oluyordu, yani kurallar.js:379'un hata diye
  // bildirdigi kadroyu motor kendisi kuruyordu.
  const kaleciHedef = Math.min(Math.max(1, k.enAzKaleci) + 1,
    Math.max(1, Number(k.enCokKaleci) || 1));
  for (let i = 0; i < kaleciHedef && i < kaleciler.length; i++) {
    ekle(kaleciler[i]);
  }
  // KELEPCE 2 — TAKIM ASLA KALECISIZ KURULMAZ.
  // `uygunMu` kulup sinirini de uyguluyor; havuzdaki kaleciler ayni birkac
  // kulupten geliyorsa suzgecten SIFIR kaleci cikabiliyor ve takim sessizce
  // kalecisiz kuruluyordu. Sonucu: simulasyon.takimGucu kalede gucu 50
  // sayar ve puan durumu farkedilmeden yanlislanir (K-22). Kaleci bulmak
  // kulup siniri konforundan ONEMLIDIR: son care olarak kulup siniri
  // gozardi edilip havuzdan bir kaleci alinir.
  if (!kadro.some(o => o.mevki === 'KL')) {
    const sonCare = havuz.filter(o => o.mevki === 'KL' && !alinan.has(o.id));
    karistir(sonCare, rast);
    if (sonCare.length) ekle(sonCare[0]);
  }
  /* MEVKI ALT SINIRI — OLCULDU 19 Kas 2026.
     KUSUR: kaleci icin zorunluluk vardi, saha oyuncularinda YOKTU.
     Olculdu (8 takim x 15 kisi, taze lig):
       sag bek toplam 2 kisi -> SEKIZ TAKIMIN ALTISINDA sag bek YOK
       sol bek 7 -> iki takimda yok
       santrfor 12 -> Ege Firtinasi butun sezonu FORVETSIZ oynuyor
       orta saha 18 -> Kuzey Kartallari orta sahasiz
       stoper 31 (120 oyuncunun dortte biri)
     Hata vermiyor, oyun calisiyor, sadece gercekci degil. Kulup ve
     ulke siniri vardi, mevki dengesi yoktu.
     Bu bir KURAL: `kurallar.kadro.enAzMevki` ile degistirilebilir.
     Varsayilanlar toplam 7 yuva tutar; kaleci blogu ~2 aldigi icin
     15 kisilik kadroda butce hedeflemesine ~6 yuva kalir. */
  const mevkiEnAz = (k && k.enAzMevki) || {
    /* KUSUR, olculdu 21 Kas 2026: eski taban (STP2 SGB1 SLB1 OS2 SNT1)
       yalniz ALTI mevki garantiliyordu. dizilis.js yuvalari ON mevki
       istiyor; SLK, SGK, DOS ve OOS kadroya HIC girmiyordu. Havuzda
       14.088 tane var (SLK 3294, SGK 3168, DOS 4113, OOS 3513) ama
       secim butce icinde en yuksek reytingi aldigi icin hicbiri
       gelmiyordu. Kanat yuvalarina orta saha oyuncusu dusuyor ve her
       dizilis sahada AYNI sekle donusuyordu. Hata vermiyordu.

       ILK DENEMEM FAZLA GENISTI: on mevkiye de taban koyunca 13 yuva
       zorunlu oldu, butce hedeflemesine 3 yuva kaldi ve kadro HIC
       KURULAMADI (ekranda: butce asildi 105,5 ve 4 kaleci uyarisi).
       Olcup geri aldim. Butce bu projede DENGE ARACIDIR
       (bkz. kurallar.js: kitlik paradan gelir); ac birakilmamali.

       Bu surum iki kanat ekler: 9 zorunlu yuva, kaleci blogu ~2,
       kadro 18 -> butce hedeflemesine 7 yuva kalir. Eskiden 6 idi,
       yani butce dongusu DAHA BOL calisiyor. */
    STP: 2, SLB: 1, SGB: 1,
    OS: 2, SLK: 1, SGK: 1,
    SNT: 1,
  };
  /* TAKIM KARAKTERI — kusur olculdu 23 Kas 2026.
     Zorunlu mevki dongusunu butceye baglayinca kadro ICI ucurum
     kapandi (17 -> 3) AMA butun takimlar birbirinin AYNISI oldu:
     yedi yapay takimin ortalamasi 74,8-75,9 arasinda sikisti,
     yani 1,1 puan. Bu, kodun kendi tarihindeki KUSUR 28 ile ayni
     hata: "butceyi hedeflemek butun takimlari ayni yapti".
     Sebep: benim dongum her yuvaya AYNI fiyati hedefliyordu ve
     takimin harcama SEKLINI (yildiz / dengeli / derin) yok sayiyordu.
     Cozum: ayni agirlik burada da uygulanir. `agirlik` ve yuva
     sayaci bu yuzden YUKARI TASINDI; asagida yeniden tanimlanmiyor. */
  const agirlik = i => {
    if (!Array.isArray(sekil) || !sekil.length) return 1;
    return Number(sekil[Math.min(i, sekil.length - 1)]) || 1;
  };
  let yuvaSayaci = 0;
  /* Kalan butceyi kalan yuvaya SEKLE GORE boler; yuvaHedefi ile ayni
     formul, tek fark burada cagrildigi an. Sondaki carpan takimlarin
     birebir ayni olmamasi icin (tohumlu). */
  const sekilliHedef = () => {
    const kalanButce = butceSiniri - kadroDegeri(kadro, ekAyar);
    const kalanYuva = Math.max(1, k.toplam - kadro.length);
    let toplamAgirlik = 0;
    for (let j = 0; j < kalanYuva; j++) toplamAgirlik += agirlik(yuvaSayaci + j);
    if (toplamAgirlik <= 0) toplamAgirlik = 1;
    const pay = kalanButce * agirlik(yuvaSayaci) / toplamAgirlik;
    return Math.max(0.05, pay * (0.85 + 0.30 * rast()));
  };

  /* mevkiHedefiyleSec: asagidaki dongu artik butce hedefler. */
  for (const mv of Object.keys(mevkiEnAz)) {
    const gerek = Number(mevkiEnAz[mv]) || 0;
    if (gerek <= 0) continue;
    let varOlan = kadro.filter(o => o.mevki === mv).length;
    if (varOlan >= gerek) continue;
    const adaylar = havuz.filter(o => o.mevki === mv && uygunMu(o));
    karistir(adaylar, rast);
    /* KUSUR, olculdu 23 Kas 2026: BU DONGU BUTCEYI HIC GORMUYORDU.
       Adaylari karistirip SIRAYLA aliyordu, yani havuzun ortancasini
       (reyting ~65) getiriyordu. Asagidaki grup dongusu ise butceyi
       hedefleyip ~83 aliyordu. Iki ayri mekanizma, iki ayri kume:
         84 84 84 83 83 83 83 | 66 66 65 64 63 62 62 60 51 51 51
       Arada bosluk. Kullanici bunu gordu: "kadrolari dengeli yap".
       Ayni hedefleme burada da uygulanir; `enUygunu` daha asagida
       tanimli oldugu icin hedef fiyat YERINDE hesaplanir (kod
       tasinmadi, cunku tasimak kaleci blogunun sirasini bozardi).
       Butce kapaliyken (butceSiniri <= 0) ESKI rastgele yol surer. */
    if (butceSiniri > 0) {
      for (let n = 0; n < adaylar.length && varOlan < gerek; n++) {
        if (kadro.length >= k.toplam) break;
        const harcanan = kadroDegeri(kadro, ekAyar);
        const hedefFiyat = sekilliHedef();   // takim seklini uygular
        let enIyi = -1, enIyiFark = Infinity;
        /* Karistirilmis listenin ilk diliminde ara. Dilim genisligi
           grup dongusundekiyle ayni mantikta: pahali hedef nadir
           bulunur, genis tara. */
        const tara = hedefFiyat > 12 ? 4000 : 400;
        const son = Math.min(adaylar.length, tara);
        for (let i = 0; i < son; i++) {
          const o = adaylar[i];
          if (!o || alinan.has(o.id)) continue;
          const f = fiyat(o, ekAyar);
          if (harcanan + f > butceSiniri) continue;   // tavani asma
          const fark = Math.abs(f - hedefFiyat);
          if (fark < enIyiFark) { enIyiFark = fark; enIyi = i; }
        }
        if (enIyi < 0) break;                 // butceye sigan aday yok
        const sec = adaylar[enIyi];
        if (!uygunMu(sec)) continue;          // sinirlar arada dolmus olabilir
        ekle(sec); varOlan++; yuvaSayaci++;
      }
    } else {
      for (let i = 0; i < adaylar.length && varOlan < gerek; i++) {
        if (kadro.length >= k.toplam) break;
        ekle(adaylar[i]); varOlan++;
      }
    }
    /* SON CARE: kulup siniri yuzunden suzgecten sifir aday cikabilir.
       Kalecide ayni ders ogrenildi; mevki bulmak kulup siniri
       konforundan onemli. */
    if (varOlan < gerek) {
      const sonCare = havuz.filter(o => o.mevki === mv && !alinan.has(o.id));
      karistir(sonCare, rast);
      for (let i = 0; i < sonCare.length && varOlan < gerek; i++) {
        if (kadro.length >= k.toplam) break;
        ekle(sonCare[i]); varOlan++;
      }
    }
  }
  /* YUVA BASINA BUTCE HEDEFI.

     KUSUR 27 — OLCULDU 13 Kas 2026. Bu islev adaylari `karistir()` ile
     karistirip SIRAYLA aliyordu; butce denetimi yalniz PAHALIYI
     reddediyor, ucuzdan kacinmiyordu. Sonuc: kadro havuzun ortalamasini
     yansitiyor, butceyi hedeflemiyor.
     Olculdu (300 rastgele 15 kisilik kadro, fiyat egrisiyle):
       havuz 19.106 -> kadro degeri 55,7
       havuz 50.034 -> kadro degeri 39,0        (butce siniri 100)
     Gercekte olculen yapay kadro 37,2; kullanicininki ~100.
     Yani rakipler UCTE BIR gucte ve havuzu buyutmek bunu %30 kotulestirdi.
     Yan etkisi daha da kotuydu: ortalama maas 1,45 yerine 0,54 cikinca
     `dengeliYayinGeliri`in dengeleme terimi negatife dusuyor ve eski
     `Math.max(0,…)` kirpmasi lige her hafta para bastiriyordu (KUSUR 26).

     COZUM: aday havuzdan rastgele SIRAYLA almak yerine, kalan butceyi
     kalan yuvaya bolup o fiyata EN YAKIN adayi secmek. Tohumlu sapma
     (0,70-1,30) korunur ki takimlar birbirinin ayni olmasin.
     Butce kapaliyken (butceSiniri = 0) ESKI davranis aynen surer. */
  const TARAMA = 400;        // her yuvada bakilacak aday sayisi

  /* KUSUR 28 — OLCULDU 13 Kas 2026, butce hedeflemesi eklendikten HEMEN
     sonra. Butceyi hedeflemek kadro degerini 37 -> 99 cikardi, AMA butun
     yapay takimlari BIRBIRININ AYNI yapti:
       sekiz takimin hepsi en iyi 79-80, ortalama 74-76, ilk uc "80/79/79"
     Sebep: "kalan butce / kalan yuva" her yuvada ayni fiyati hedefliyor
     (100/15 = 6,67 -> reyting ~76), sapma da dar. Lig karaktersiz kaliyor
     ve hepsi kullanicinin ortalamasindan (66,5) guclu oluyor.
     COZUM: her takima bir HARCAMA SEKLI verilir (yildiz / dengeli /
     derin). Agirliklarin ortalamasi 1 oldugu icin butce yine harcanir,
     ama NEREYE harcandigi degisir. */
  /* `agirlik` yukari tasindi (takim karakteri kusuru). */

  /* YUVA SAYACI — KALECILERDEN SONRA baslar.
     KUSUR 29, OLCULDU 13 Kas 2026: agirliklar `kadro.length` ile
     indekslenmisti. Kaleciler butce yonetimine girmeden ONCE ekleniyor
     (zorunlu kaleci + yedek), yani kadro.length zaten 2 oluyordu ve
     "iki superstar" seklinin iki adet 4,0 agirligi KALECILERE gidiyordu.
     Olculdu: "Iki superstar" takimi 79/78/78 ile cikti, yani hic yildizi
     yoktu; "Yildiz avcisi" ([3,3,3,...]) uc agirliktan birini kurtardigi
     icin 88 alabilmisti. Sayac artik yalniz butce yonetilen yuvalari
     sayiyor. */
  /* `yuvaSayaci` yukari tasindi. */
  const yuvaHedefi = () => {
    const kalanButce = butceSiniri - kadroDegeri(kadro, ekAyar);
    const kalanYuva = Math.max(1, k.toplam - kadro.length);
    let toplamAgirlik = 0;
    for (let j = 0; j < kalanYuva; j++) toplamAgirlik += agirlik(yuvaSayaci + j);
    if (toplamAgirlik <= 0) toplamAgirlik = 1;
    const pay = kalanButce * agirlik(yuvaSayaci) / toplamAgirlik;
    return pay * (0.85 + 0.30 * rast());
  };
  /** Listeden hedefe en yakin fiyatli, butceyi asmayan adayi secer.
      `kullanildi` SART: ilk yazimda bu kumeyi okumuyordum ve islev ayni
      en-iyi indeksi tekrar tekrar donduruyordu; `uygunMu` o oyuncuyu
      artik reddettigi icin dongu hic ilerlemiyordu. Tarayicida 45 sn
      zaman asimiyla yakalandi (13 Kas 2026) — sessiz degil, kilitleyen
      bir hataydi, yine de ayni ailedendi: isleve verilmemis bilgi. */
  const enUygunu = (liste, bastan, kullanildi) => {
    if (butceSiniri <= 0) return bastan;              // butce yoksa eski yol
    const hedefFiyat = yuvaHedefi();
    const harcanan = kadroDegeri(kadro, ekAyar);
    let enIyi = -1, enIyiFark = Infinity;
    /* PAHALI YUVADA DAHA GENIS TARA. Havuz 50.034 oyuncu ve yuksek
       reytingliler nadir: reyting>=85 orani yaklasik %1. 400'luk
       karistirilmis dilimde ortalama 4 tane cikar, yani "iki superstar"
       hedefi (fiyat ~26,7 -> reyting ~88) cogu zaman bulunamiyordu —
       olculdu: hedef 88 iken secilen 79. Hedef buyudukce tarama buyur. */
    const tara = hedefFiyat > 12 ? TARAMA * 10 : TARAMA;
    const son = Math.min(liste.length, bastan + tara);
    for (let i = bastan; i < son; i++) {
      if (kullanildi.has(i)) continue;
      const f = fiyat(liste[i], ekAyar);
      if (harcanan + f > butceSiniri) continue;       // tavani asma
      const fark = Math.abs(f - hedefFiyat);
      if (fark < enIyiFark) { enIyiFark = fark; enIyi = i; }
    }
    return enIyi;
  };

  // sonra gruplardan dengeli
  const hedef = { DEF: 5, OS: 5, FOR: 4 };
  for (const grup of ['DEF', 'OS', 'FOR']) {
    const adaylar = havuz.filter(o => mevkiGrubu(o.mevki) === grup
      && o.mevki !== 'KL' && uygunMu(o));
    karistir(adaylar, rast);
    let eklenen = 0;
    const kullanildi = new Set();
    let guvenlik = 0;
    // KELEPCE: aday sayisi + 50'den fazla tur asla donmez.
    while (eklenen < hedef[grup] && kadro.length < k.toplam
           && guvenlik++ < adaylar.length + 50) {
      // ilk kullanilmamis adayi bul, oradan TARAMA kadar bak
      let bastan = 0;
      while (bastan < adaylar.length && kullanildi.has(bastan)) bastan++;
      if (bastan >= adaylar.length) break;
      const sec = enUygunu(adaylar, bastan, kullanildi);
      if (sec < 0) break;                 // butceye sigan aday kalmadi
      kullanildi.add(sec);
      const o = adaylar[sec];
      if (!uygunMu(o)) continue;          // kulup/ulke siniri arada dolmus olabilir
      ekle(o); eklenen++; yuvaSayaci++;
    }
    // ESKI YOL (butce kapali) — yukaridaki dongu butcesizken de calisir
    // ama okunurluk icin eski kosul burada korunur.
    for (const o of (butceSiniri > 0 ? [] : adaylar)) {
      if (eklenen >= hedef[grup] || kadro.length >= k.toplam) break;
      // BUTCE DENETIMI — 12 Kas 2026'da OLU oldugu olculdu, duzeltildi.
      // Iki ayri kusur vardi:
      //  (1) `k.butce` yani kadro.butce kuralini bir GOC SILDI
      //      (kurallar.js:346); butce ekonomi.butce'ye tasindi. Kalan
      //      kosul `undefined > 0` = false, yani denetim HIC calismiyordu:
      //      yapay takimlar sinirsiz butceyle kuruluyordu.
      //  (2) Toplam HAM Transfermarkt degerini (MILYON) topluyordu; oysa
      //      oyunun para olcegi fiyat egrisinden gelir (ayni uc oyuncu
      //      ham 60,7 / egride 16,08). Iki ayri birim toplaniyordu.
      // Ekonomi kapaliyken butce diye bir sey yok, denetim de yok.
      if (butceSiniri > 0) {
        const harcanan = kadroDegeri(kadro, ekAyar);
        if (harcanan + fiyat(o, ekAyar) > butceSiniri) continue;
      }
      ekle(o); eklenen++;
    }
  }
  // kalan bosluklari doldur
  if (kadro.length < k.toplam) {
    const kalan = havuz.filter(uygunMu);
    karistir(kalan, rast);
    for (const o of kalan) {
      if (kadro.length >= k.toplam) break;
      const harcanan = kadro.reduce((t, x) => t + (Number(x.deger) || 0), 0);
      if (k.butce > 0 && harcanan + (Number(o.deger) || 0) > k.butce) continue;
      ekle(o);
    }
  }
  return kadro;
}

export function karistir(dizi, rast) {
  for (let i = dizi.length - 1; i > 0; i--) {
    const j = Math.floor(rast() * (i + 1));
    [dizi[i], dizi[j]] = [dizi[j], dizi[i]];
  }
}

/** Takimi maca hazirlar: cezali/sakat dusulur, kondisyon olceklemesi + rotasyon (macKadrosu), antrenman mevki
 *  ogrenmesi, moral/form carpani. haftaOynat ile rakip raporu AYNI islevi kullanir (tek kapi). Davranis 24 Kas oncesiyle ayni. */
export function macaHazirla(lig, t, kurallar) {
    const temel = Object.assign({}, t, {
      kadro: oynayabilirler(lig, t.kadro),
      sabitOnbir: Array.isArray(t.sabitOnbir)
        ? oynayabilirler(lig, t.sabitOnbir) : null,
    });
    /* ANTRENMAN — mevki ogrenmesini maca tasir. Islev VERILIR,
       deger okunmaz: boylece antrenman defteri yoksa maliyet sifir. */
    temel._ogrenme = (oyuncuId, mevki) => mevkiIlerlemesi(lig, oyuncuId, mevki);
    const mk = macKadrosu(lig, temel, kurallar);
    /* MORAL/FORM GUC CARPANI — kondisyon olceklemesinin USTUNE biner.
       ONEMLI: kadro ve sabitOnbir AYNI kumeden olcekli olmak zorunda
       (kondisyon.js:905'teki tuzak). Bu yuzden ikisine de uygulaniyor,
       birine degil. `onbiriUygula` kendi `formluKopya` damgasiyla iki
       kez carpmayi zaten engelliyor. Kopyalar maca ozeldir, lig
       nesnesine YAZILMAZ. */
    const dur = (lig.moralDefteri || {}).durumlar || null;
    if (dur) {
      try {
        mk.kadro = moraliUygula(mk.kadro || [], dur, kurallar);
        if (Array.isArray(mk.sabitOnbir)) {
          mk.sabitOnbir = moraliUygula(mk.sabitOnbir, dur, kurallar);
        }
      } catch (e) { console.error('moraliUygula:', e); }
    }
    return Object.assign(temel, mk);
  }

/**
 * MAC ONCESI MORAL ZINCIRI (Ö-7n: haftaOynat'tan tasindi, sira ve icerik AYNI). Lige YAZAR; onizleme kopyada kosar.
 * @returns {object|null} prim etkisi
 */
export function moralHazirla(lig, kurallar) {
  try { moralDefteriniYenile(lig, kurallar); }
  catch (e) { console.error('moralDefteri:', e); }
  /* ROL SOZU (24 Kas 2026, T-2): bozulan sozun moral cezasi — defter tazelendikten
     SONRA, primlerden ONCE (prim tabani yeni moralden kurar; sira sabit). */
  try { sozuMoraleIsle(lig, kurallar); }
  catch (e) { console.error('sozuMoraleIsle:', e); }
  /* MACIN OYUNCUSU: gecen haftanin odul morali bu haftanin macina (oduller.js odulMoraliniIsle). */
  try { odulMoraliniIsle(lig, kurallar); }
  catch (e) { console.error('odulMoraliniIsle:', e); }
  /* MAC TAVRI (24 Kas 2026): gecen maclarin tavir morali (Sezonun maci sonrasi yorgunluk, Rahat oyna sonrasi dinlenme). */
  try { tavirMoraliniIsle(lig, kurallar); }
  catch (e) { console.error('tavirMoraliniIsle:', e); }
  /* KARARLAR (15 Ara 2026, karar.js): basin, yonetim ve oyuncu cevaplarinin morali. Defter yoksa hicbir sey yapmaz. */
  try { kararMoraliniIsle(lig, kurallar); }
  catch (e) { console.error('kararMoraliniIsle:', e); }

  /* PRIM SOZU morale islenir — maclardan ONCE, defter tazelendikten SONRA.
     Kullanici: "mac basina primler vererek performans arttirabilir".
     Tek uygulama yolu: prim yalnizca `moralDefteri.durumlar[...].gucCarpani`
     degerini degistirir; `onbiriUygula` disinda ikinci bir carpan yolu
     acilmaz. */
  let primEtkisi = null;
  try { primEtkisi = primiMoraleIsle(lig, kurallar); }
  catch (e) { console.error('primiMoraleIsle:', e); }
  /* SEZON PRIMI blokajda oldugu surece morali yukseltir. Mac priminden
     SONRA: ikisi de ayni `gucCarpani` alanina biner, sira sabit kalsin. */
  try { sezonPriminiMoraleIsle(lig, kurallar); }
  catch (e) { console.error('sezonPrimi:', e); }
  /* MAC TAVRI GUCU — primlerden SONRA son carpan (primler tabani yeniden kurdugu icin once olursa silinirdi). */
  try { tavirGucunuIsle(lig, kurallar); }
  catch (e) { console.error('tavirGucunuIsle:', e); }
  /* HAFTANIN ANTRENMANI: mac hazirligi (haftaplan.js). Plan yoksa hicbir sey yapmaz. */
  try { planGucunuIsle(lig); }
  catch (e) { console.error('planGucunuIsle:', e); }
  return primEtkisi;
}

/**
 * BAYAT DEFTER KAPISI (8 Ara 2026; SIRA DUSUK 08.12 20:35). Ekran (takim havasi, oyuncu duygusu) lig.moralDefteri'ni okur.
 * Defter haftasi ligle uyusmuyorsa ya da kural imzasi degistiyse (or. rehavet ayari) ekran GECEN MACIN moralini ciziyordu
 * (hafta7 altin kayit: takim morali 62,5 gorunur, taze 56,1). Burada mac zinciri (moralHazirla) bir kez kosar: sonraki macin
 * kendi moralHazirla'si zaten ayni seyi yapar, yani mac sonucu degismez (anlik-reyting-sinama.js olcer). Defter disina yazmaz.
 * @returns {boolean} tazeledi mi
 */
export function moralDefteriniTazeTut(lig, kurallar) {
  if (!lig || !Array.isArray(lig.takimlar) || !lig.takimlar.length) return false;
  let taze = true;
  try { taze = !!moralDefterTaze(lig, kurallar).taze; } catch (e) { console.error('defterTaze:', e); return false; }
  if (taze) return false;
  moralHazirla(lig, kurallar);
  return true;
}

/**
 * Motorun bu takim icin sahaya surecegi 11 — mac aninin KENDI zinciri (macaHazirla + onbirSec). Hicbir sey YAZMAZ.
 * Kondisyon ACIKKEN 11 moralden ONCE kesinlesir (rotasyonOnbiri); KAPALIYKEN bos yuvalar moralli reytingle secilir,
 * o yuzden moral zinciri lig KOPYASINDA kosulur.
 */
export function motorOnbiri(lig, takim, kurallar) {
  let L = lig;
  if (!kondisyonAcikMi(kurallar)) { L = JSON.parse(JSON.stringify(lig)); moralHazirla(L, kurallar); }
  return onbirSec(macaHazirla(L, takim, kurallar), kurallar);
}

/**
 * KARAR A (8 Ara 2026, kullanici: oyuncu kartinda BUYUK sayi = o anki seviye, HEPSI DAHIL: kondisyon, moral, form, prim,
 * sezon primi, mac tavri). SIRADAKI mac icin; mac aninin KENDI zinciri (moralHazirla + macaHazirla) lig KOPYASINDA kosar,
 * hicbir sey YAZMAZ. Kayittaki moral defteri GECEN macin defteridir (hafta7 kaydinda 15 oyuncunun 14'unde farkli sayi verirdi,
 * olculdu) -> okunmaz, yeniden kurulur. Motorun kullandigi alanlar (hucum/orta/defans/kaleci) taban x kondisyon x gucCarpani ile
 * carpilir (olculdu 8 Ara, fark yalniz 0,1 yuvarlama) -> anlik = taban x kondisyon x gucCarpani x uyum. Uyum yalniz motorun sahaya
 * surecegi 11'e biner (onbirde: true); yedekte 1.
 * Sakat/cezali oyuncu macKadrosu'nda yok -> sonucta yok (ekran taban gosterir).
 * @returns {Object<string,{taban:number, onbirde:boolean, etkenler:{kondisyon,moralForm,prim,sezonPrimi,tavir,uyum}, anlik:number}>}
 */
export function anlikReytingler(lig, takimId, kurallar) {
  if (!lig || !Array.isArray(lig.takimlar)) return {};
  const L = JSON.parse(JSON.stringify(lig));
  try { moralHazirla(L, kurallar); } catch (e) { console.error('anlikReytingler moral:', e); }
  const t = L.takimlar.find(x => x.id === takimId);
  if (!t) return {};
  const taban = new Map((t.kadro || []).filter(Boolean).map(o => [o.id, Number(o.reyting) || 0]));
  const mk = macaHazirla(L, t, kurallar), dur = (L.moralDefteri || {}).durumlar || {};
  /* UYUM: macOynat'taki gibi onbirSec + uyumuUygula; yalniz sahadaki 11'e biner (olculdu 8 Ara: bu kayitta 5 oyuncuda 0,97/0,90). */
  const uyum = new Map((uyumuUygula(onbirSec(mk, kurallar) || [], kurallar, undefined, mk._ogrenme) || []).filter(Boolean).map(o => [o.id, o._uyum ? (Number(o._uyum.kat) || 1) : 1]));
  const ta = tavirAyari(kurallar), tv = tavirSecimi(L, takimId);
  const r = {};
  for (const o of mk.kadro || []) {
    if (!o || !taban.has(o.id)) continue;
    const d = dur[o.id] || null, kc = Number(o.kondisyonCarpani) || 1, ks = Number(o.keskinlikCarpani) || 1, g = d ? (Number(d.gucCarpani) || 1) : 1;
    const tavir = d && d.tavirGucIslendi ? (tv === 'sezonunMaci' ? 1 + ta.sezonunMaciGuc : tv === 'rahat' ? 1 - ta.rahatGuc : 1) : 1;
    const onbirde = uyum.has(o.id), uk = onbirde ? uyum.get(o.id) : 1;
    r[o.id] = { taban: taban.get(o.id), onbirde,
      etkenler: { kondisyon: kc, keskinlik: ks, moralForm: d ? moralGucCarpani(d, kurallar) : 1, prim: d ? (Number(d.primGucEk) || 1) : 1, sezonPrimi: d ? (Number(d.sezonPrimGucEk) || 1) : 1, tavir, uyum: uk },
      anlik: Math.round(taban.get(o.id) * kc * ks * g * uk * 10) / 10 };
  }
  return r;
}

/** Bu oturumda oynanan motor-2 maclarinin tam hali (kayda yazilmaz): sonuc nesnesi -> mac2. */
export const m2Tam = new WeakMap();

/** Bir haftayi oynatir ve sonuclari lige yazar. */
export function haftaOynat(lig, kurallar) {
  const hafta = lig.fikstur[lig.oynananHafta];
  if (!hafta) return null;
  try { sozlesmeHazirla(lig, kurallar); } catch (e) { console.error('sozlesme:', e); }   /* 22 Ara: kullanıcı oyuncusunun sözleşmesi yazılı olsun (bot takımlara yazılmaz) */

  /* MORAL DEFTERI — maclardan ONCE tazelenir, cunku bu haftanin
     formu GECEN haftalarin sonuclarindan gelir.

     NEDEN BURAYA EKLENDI (olculdu 13 Kas 2026): `js/moral.js` 1.706 satir,
     19 disa acik islev, kendi sinamasi 21/23 geciyor — ve HICBIR YERDEN
     IMPORT EDILMIYORDU. `grep "from './moral.js?v=1797972897"` sifir sonuc veriyordu.
     Dahasi `onbiriUygula`nin kendi yorumu "lig.js hem moral.onbiriUygula
     hem uyum.uyumuUygula cagiriyor" diyordu — lig.js onu cagirmiyordu.
     Yorum var olmayan kodu anlatiyordu.
     `kurallar.js:444` bunu rozetlemis: "hicbir yerden cagrilmiyor, bu
     yuzden bu sayi motora hic ulasmiyor". Artik ulasiyor.
     Kullanicinin istegi dogrudan buna baglaniyor: "mac basina primler
     vererek performans arttirabilir" — prim moral'i, moral gucu etkiler. */
  const primEtkisi = moralHazirla(lig, kurallar);   // Ö-7n: mac oncesi moral zinciri tek islevde (onizleme de onu kosar)
  const bul = id => lig.takimlar.find(t => t.id === id);
  /* DENETIM 17: motor-2 sakatligi lig defterinin riskiyle uretir (haftanin on birleri normalize carpani icin bir kez secilir). */
  const m2Risk = motor2Mi(kurallar) ? macSakatlikRiskleri(lig, kurallar, [].concat(...hafta.maclar.map(m => [m.ev, m.dep])).map(id => (onbirSec(macaHazirla(lig, bul(id), kurallar), kurallar) || []).map(o => o && o.id).filter(Boolean))) : undefined;
  const sonuclar = hafta.maclar.map(m => {
    const ev = bul(m.ev), dep = bul(m.dep);
    // Cezali oyuncular sahaya cikamaz: kadroyu suzup motora oyle veriyoruz.
    // KONDISYON: macKadrosu() hem kadroyu hem 11'i AYNI olcekli kopya
    // kumesinden verir. Kendi basina Object.assign etmek yetmez — kadro
    // olcekli, 11 olceksiz olursa sahada iki ayri olcek karisir
    // (kondisyon.js:905'teki ikinci tuzak). Kopyalar lig nesnesine
    // YAZILMAZ, yalniz bu mac icin yasar.
    const suz = t => macaHazirla(lig, t, kurallar);   // 24 Kas: modul duzeyine tasindi (rakip raporu AYNI hazirligi kullanir)
    const sEv = suz(ev), sDep = suz(dep);
    const hakem = hakemAcikMi(kurallar) ? hakemSec(lig.sezon, hafta.hafta, m.ev, m.dep) : null;   // K-G2 (kapali baslar)
    const mac = (motor2Mi(kurallar) ? macOynat2 : macOynat)(sEv, sDep, hakem ? hakemliKural(kurallar, hakem) : kurallar,
      `${lig.sezon}|${hafta.hafta}|${m.ev}|${m.dep}` + (lig.macTuzu ? '|' + lig.macTuzu : ''), m2Risk, m2Risk ? nuksBolgeleri(lig) : undefined);   // Ö-7b: tuz yalniz cevrimici mac gununde
    // kondisyonHaftasiniIsle bu iki diziyi SART kosuyor: kimin yorulacagi
    // ve kimin toparlanacagi buradan okunuyor. Yoksa modul sessizce
    // erken donuyor ve kondisyon hic islemiyordu.
    const idler = liste => (liste || []).map(o => o && o.id).filter(Boolean);
    const ortCarpan = liste => { const d = (lig.moralDefteri || {}).durumlar || null; const l = (liste || []).filter(o => o && o.id);
      if (!d || !l.length) return null; return Math.round(l.reduce((t, o) => t + (Number((d[o.id] || {}).gucCarpani) || 1), 0) / l.length * 10000) / 10000; };
    const eksikler = (t, sz) => { const var_ = new Set(idler(sz && sz.kadro)); return idler(t && t.kadro).filter(id => !var_.has(id)); };
    /* FORMA RENKLERI KAYDA YAZILIYOR (17 Kas 2026).
       KUSUR: mac kaydinda renk YOKTU. Mac sahnesi forma cakismasini
       ve "ikinci formasini giydi" cumlesini her acilista takimlarin
       BUGUNKU renklerinden uretiyordu. Kullanici renklerini
       degistirince haftalar once oynanmis macin anlatisi GERIYE
       DONUK degisiyordu: o gun cakismayan macta "ikinci formasini
       giydi" yazabiliyor, o gun cakisan macta hic yazmayabiliyordu.
       Artik renkler macin KENDI anina ait olarak saklanir. Eski
       kayitlarda bu alan yok; orada sahne bugunku renge duser ve
       cumle bunu ACIKCA soyler, gecmise ait gibi sunmaz. */
    const renkAl = t => (t ? { renk1: t.renk1, renk2: t.renk2, renk3: t.renk3 } : null);
    const sonuc = {
      hafta: hafta.hafta, ev: m.ev, dep: m.dep,
      evGol: mac.evGol, depGol: mac.depGol,
      olaylar: mac.olaylar, istatistik: mac.istatistik,
      evOnbirId: idler(mac.evOnbir), depOnbirId: idler(mac.depOnbir),
      /* EKSIKLER (24 Kas 2026, rol sozu T-2b): o mac sakat/cezali oldugu icin sahaya
         CIKAMAYACAK oyuncular. Rol sozu bu maclari saymaz — oynatamadigin mac sozu bozmaz. */
      evEksikId: eksikler(ev, sEv), depEksikId: eksikler(dep, sDep),
      /* MORAL+PRIM+TAVIR CARPANI (24 Kas 2026, neden satirlari v2): ilk on birin mac anindaki ortalama guc carpani,
         defterden (zar cekilmez). Eski kayitta yok -> satir uretilmez. */
      evGucCarpani: ortCarpan(mac.evOnbir), depGucCarpani: ortCarpan(mac.depOnbir),
      evRenk: renkAl(ev), depRenk: renkAl(dep),
    };
    /* MOTOR-2 KAYDI (25 Kas 2026): kullanicinin macinda tam ozet, otekilerde kisa ozet (mac-depo.js). Olaylarin tamami kayda GIRMEZ;
       yeni arayuz m2Tam'dan alip ayri depoya (IndexedDB, mac-depo.gunlukYaz) yazacak; BUGUN yazan ekran yok. Motor-1'de bu alan hic olusmaz. */
    if (hakem) sonuc.hakem = hakem.tip;
    if (mac.evDakika) { sonuc.evDakika = mac.evDakika; sonuc.depDakika = mac.depDakika; if (mac.sakatlar) sonuc.sakatlar = mac.sakatlar; }   // DENETIM 16: oyuna sonradan girenler dahil oynanan dakika
    if (mac.m2) { sonuc.m2 = (m.ev === 'ben' || m.dep === 'ben' || (ev && ev.kullanici && ev.kaynak) || (dep && dep.kullanici && dep.kaynak)) ? tamOzet(mac.m2) : kisaOzet(mac.m2); m2Tam.set(sonuc, mac.m2); }
    return sonuc;
  });
  lig.sonuclar = lig.sonuclar.concat(sonuclar);
  lig.oynananHafta++;
  try { tavirHaftasiniKapat(lig, sonuclar, kurallar); } catch (e) { console.error('tavirKapat:', e); }
  const kondisyonOncesi = kondisyonGoruntusu(lig, kurallar);   // Ö-7h: antrenman kazanci yazilmadan once
  const antrenmanSonuc = antrenmanHaftasiniIsle(lig, kurallar);
  const yeniCezalar = haftayiIsle(lig, kurallar, sonuclar);
  const kasaAn = () => new Map(lig.takimlar.map(t => [t.id, Number(t.kasa)])), an = [kasaAn()];   // DUNYA-1: kalemler kasanin GERCEK farkindan olculur
  const kasaHareketi = kasayiIsle(lig, kurallar, sonuclar); an.push(kasaAn());
  /* PRIM ODEMESI kasa isleminden SONRA: haftalik satir zaten yazildi,
     prim AYRI kalem olarak dusuluyor ki kullanici neyin ne oldugunu
     gorebilsin. Galibiyette tam, beraberlikte ucte bir, maglubiyette sifir. */
  let primOdemesi = [];
  try { primOdemesi = primiOde(lig, kurallar, sonuclar); }
  catch (e) { console.error('primiOde:', e); }
  an.push(kasaAn());

  /* ODULLER — kullanici: "macin oyuncusu, para filan".
     Kasa isleminden SONRA: odul parasi ayri kalem olarak eklenir.
     Secilen oyuncunun MORALI da yukselir, yani odul gercekten bir
     sonuc uretir (moral maca etki ediyor). */
  let odulSonucu = null;
  try { odulSonucu = haftaOdulleriniIsle(lig, kurallar, sonuclar); }
  catch (e) { console.error('oduller:', e); }
  an.push(kasaAn());

  /* BORC KADEMELERI — EN SON. Odul ve prim odendikten sonra kasanin
     SON hali ile bakilir; yoksa bir takim once "zorunlu satis" cezasi
     alir, sonra odul parasi gelip kurtarirdi. */
  let borcSonucu = null;
  try { borcSonucu = borcHaftasiniIsle(lig, kurallar); }
  catch (e) { console.error('borc:', e); }
  an.push(kasaAn());
  kasaKalemleriniYaz(lig, kasaHareketi, an);
  for (const k of kasaHareketi || []) { const t = lig.takimlar.find(x => x.id === k.takim); if (t) k.kasaSon = t.kasa; }   // EKONOMI-3: prim, odul ve borc SONRASI gercek kasa
  // Ceza ile AYNI anda: once yorgunluk/iyilesme, sonra yeni sakatliklar.
  // Modul ayni haftayi iki kez islemez (defter.islenenHaftalar).
  const kondisyon = kondisyonHaftasiniIsle(lig, kurallar, sonuclar, kondisyonOncesi);
  /* OLAY MOTORU (OLAY-KATALOGU-29KAS, Kusak 2.2): kural acikken planli haftada kullanicinin kulubune dunya olayi; kapaliyken hicbir sey. */
  let olay = null; try { olay = haftaOlayiniIsle(lig, kurallar, Number(lig.oynananHafta) || 0, kondisyon); } catch (e) { console.error('olay:', e); }
  /* HASTALIK (22 Ara, js/hastalik.js): butun takimlara ayni oran; vakalar kondisyon.yeniSakatlar'a bant 'hastalık' ile yazilir. */
  /* hafta anahtarı kondisyon ve keskinlikle AYNI kapı (22 Ara ölçüldü: kupa kopyasında oynananHafta her turda 35 kalıyordu; kondisyon 35-36-37'yi işlerken hastalık yalnız 35'i işliyordu) */
  try { haftaHastaliginiIsle(lig, kurallar, (sonuclar && sonuclar[0] && Number(sonuclar[0].hafta)) || Number(lig.oynananHafta) || 0, kondisyon); } catch (e) { console.error('hastalik:', e); }
  /* MAÇ KESKİNLİĞİ (22 Ara, js/keskinlik.js): oynayan yükselir, oynamayan düşer; bütün takımlar */
  try { keskinlikHaftasiniIsle(lig, kurallar, sonuclar); } catch (e) { console.error('keskinlik:', e); }

  /* SAKATLIK MAC ANLATIMINA GIRIYOR (14 Kas 2026).
     NE EKSIKTI: sakatliklar maclardan SONRA, hafta islenirken
     cekiliyor; bu yuzden bir oyuncu sakatlaniyor ama macin
     anlatiminda o anin KARSILIGI yoktu. Kullanici oyuncusunun
     sakatlandigini ancak kadro ekraninda goruyordu.
     NE YAPILMADI: sakatlik cekilisi MOTORA TASINMADI. O cekilis
     olculup kalibre edilmis (takim basina mac basina 0,40) ve
     yerinden oynatmak o sayiyi riske atardi. Burada yalnizca
     ZATEN KARARLASMIS sakatliga bir DAKIKA veriliyor ve olay
     listesine yaziliyor; oran, sure, hic biri degismiyor.
     Dakika tohumla uretilir (hafta + oyuncu kimligi), yani ayni
     kayit her acildiginda ayni dakikayi verir. Yalnizca
     "macta sakatlandi" olanlar yazilir; antrenmanda olanin macta
     bir ani yoktur, uydurulmaz. */
  try {
    const yeni = (kondisyon && kondisyon.yeniSakatlar) || [];
    for (const sk of yeni) {
      if (!sk || sk.sebep !== 'maçta sakatlandı') continue;
      const mac = (sonuclar || []).find(m => m && (m.ev === sk.takim || m.dep === sk.takim));
      if (!mac || !Array.isArray(mac.olaylar) || Array.isArray(mac.sakatlar)) continue;   // motor-2: olay kendi dakikasiyla zaten yazili (DENETIM 17)
      /* DAKIKA UYDURULMUYOR (duzeltildi 16 Kas 2026).
         Dun buraya tohumla bir dakika cekip "23' Sakatlik" diye
         yaziyordum. ChatGPT maç sunumu tesliminde bunu dogru bicimde
         elestirdi: "mac sonrasi toplu sakatligi RASTGELE DAKIKAYA
         YERLESTIRME". Hakli — sakatligin ANI motorda modellenmiyor;
         tohumlu olmasi onu belirlenimli yapar ama DOGRU yapmaz.
         Bu, "kacan firsata kurtaris demeyiz" kuralinin aynisi:
         bilmedigimiz seyi bilmis gibi yazmayiz.
         Olay KALIYOR (kullanici sakatligi maçta gormeli) ama dakikasi
         macin sonuna konur ve `dakikaBilinmiyor` ile isaretlenir;
         ekran dakika yerine "mac sonu" yazar. */
      const temel = Number(mac.istatistik && mac.istatistik.macDakika)
        || Number((kurallar.simulasyon || {}).macDakika) || 90;
      const uzatma = Number(mac.istatistik && mac.istatistik.uzatmaDk) || 0;
      mac.olaylar.push({
        dakika: temel + uzatma, dakikaBilinmiyor: true,
        tur: 'sakatlik', takim: sk.takim,
        oyuncu: sk.ad, oyuncuId: sk.id,
      });
      mac.olaylar.sort((x, y) => x.dakika - y.dakika);
    }
  } catch (e) { console.error('sakatlik olayi:', e); }

  /* MORAL-2 (avci dalgasi): ekran haftadan sonra BAYAT defteri okuyordu (mac oncesi hali). Zincir kayittan bastan kurulur, sonraki macin
     moralHazirla'si ayni sonucu verir (olculdu: 2 sezon skorlari birebir). */
  try { moralHazirla(lig, kurallar); } catch (e) { console.error('moral (hafta sonu):', e); }
  /* RAKIP HOCA (26 Kas 2026, DERINLIK 15): butun maclar ve moral bittikten SONRA; yalniz lig.hocaDefteri yazar, zar cekmez (skor bit ayni, olculdu). */
  let hocaDegisimi = [];
  try { hocaDegisimi = rakipHocaHaftasi(lig, kurallar, hafta.hafta); } catch (e) { console.error('rakip hoca:', e); }
  return { hafta: hafta.hafta, sonuclar, yeniCezalar, kasaHareketi, kondisyon,
    primEtkisi, primOdemesi, odulSonucu, borcSonucu, hocaDegisimi, olay };
}

/** Puan durumu - siralama olcutleri kurallar.puan.siralama'dan gelir. */
export function puanDurumu(lig, kurallar) {
  const p = kurallar.puan;
  const tablo = {};
  for (const t of lig.takimlar) {
    tablo[t.id] = { id: t.id, ad: t.ad, kisa: t.kisa, kullanici: t.kullanici,
      O: 0, G: 0, B: 0, M: 0, A: 0, Y: 0, AV: 0, P: 0 };
  }
  for (const s of lig.sonuclar) {
    const e = tablo[s.ev], d = tablo[s.dep];
    if (!e || !d) continue;
    e.O++; d.O++;
    e.A += s.evGol; e.Y += s.depGol;
    d.A += s.depGol; d.Y += s.evGol;
    if (s.evGol > s.depGol) { e.G++; d.M++; e.P += p.galibiyet; d.P += p.maglubiyet; }
    else if (s.evGol < s.depGol) { d.G++; e.M++; d.P += p.galibiyet; e.P += p.maglubiyet; }
    else { e.B++; d.B++; e.P += p.beraberlik; d.P += p.beraberlik; }
  }
  const liste = Object.values(tablo);
  liste.forEach(t => { t.AV = t.A - t.Y; });

  /* İKİLİ AVERAJ ALT KÜMEDE (16 Ara 2026, tarama #104, ARASTIRMA-ESLESMELI-MODLAR.md): eskiden ikiliAveraj Array.sort içinde İKİŞERLİ
     karşılaştırıcıydı. 3+ takım önceki ölçütlerde eşit ve aralarındaki maçlar döngüyse (A>B, B>C, C>A) karşılaştırıcı geçişsizdi; sıra
     tarayıcının sıralama algoritmasına kalıyordu (sessiz ve belirsiz). Şimdi ölçütler sırayla uygulanır, eşit kalan grup bir sonraki ölçüte
     gider; ikiliAveraj o GRUBUN kendi aralarındaki maçlardan (mini lig gol farkı) hesaplanır. İki takımda eskisiyle birebir aynı.
     Kural SIRASI DEĞİŞMEDİ (kurallar.puan.siralama). */
  const olcutler = p.siralama || ['puan', 'averaj', 'attigiGol'];
  const anahtar = (olcut, grup) => {
    if (olcut === 'puan') return t => t.P;
    if (olcut === 'averaj') return t => t.AV;
    if (olcut === 'attigiGol') return t => t.A;
    if (olcut === 'ikiliAveraj') {
      const ic = new Set(grup.map(t => t.id)), gf = Object.fromEntries(grup.map(t => [t.id, 0]));
      for (const s of lig.sonuclar) if (ic.has(s.ev) && ic.has(s.dep) && s.ev !== s.dep) { gf[s.ev] += s.evGol - s.depGol; gf[s.dep] += s.depGol - s.evGol; }
      return t => gf[t.id];
    }
    return () => 0;
  };
  const diz = (grup, i) => {
    if (grup.length < 2) return grup;
    if (i >= olcutler.length) return grup.slice().sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
    const f = anahtar(olcutler[i], grup), g = grup.slice().sort((a, b) => f(b) - f(a)), out = [];
    for (let j = 0; j < g.length;) { let k = j + 1; while (k < g.length && f(g[k]) === f(g[j])) k++; out.push(...diz(g.slice(j, k), i + 1)); j = k; }
    return out;
  };
  return diz(liste, 0);
}

/** Gol kralligi ve asist kralligi. */
export function kralliklar(lig) {
  const gol = {}, asist = {}, kart = {};
  for (const s of lig.sonuclar) {
    for (const o of s.olaylar) {
      if (o.tur === 'gol') {
        if (o.oyuncuId) {
          /* KIMLIK SATIRIN ICINDE DE DURUR (17 Kas 2026, olculdu).
             KUSUR: kimlik yalniz haritanin ANAHTARIYDI; `sirala()`
             `Object.values()` donduruyor, anahtar kayboluyordu. Sonra
             oduller.js `ekle(g.oyuncuId || g.ad, ...)` diyor ve ADA
             dusuyordu; "macin oyuncusu" sayaci ise GERCEK KIMLIK
             kullaniyor. Ayni oyuncu odul tablosunda IKI SATIR oluyor,
             "Yilin Oyuncusu" puani eksik cikiyordu. Hata vermiyordu. */
          gol[o.oyuncuId] = gol[o.oyuncuId]
            || { oyuncuId: o.oyuncuId, ad: o.oyuncu, takim: o.takim, n: 0 };
          gol[o.oyuncuId].n++;
          /* N-6h (24 Kas aksam): takim = EN COK gol attigi takim (sezon icinde transfer olan oyuncu ilk takimina yaziliyordu). */
          { const g = gol[o.oyuncuId]; g._t = g._t || {}; g._t[o.takim] = (g._t[o.takim] || 0) + 1;
            if (g._t[o.takim] >= (g._t[g.takim] || 0)) g.takim = o.takim; }
        }
        if (o.asistId) {
          asist[o.asistId] = asist[o.asistId]
            || { oyuncuId: o.asistId, ad: o.asist, takim: o.takim, n: 0 };
          asist[o.asistId].n++;
          { const g = asist[o.asistId]; g._t = g._t || {}; g._t[o.takim] = (g._t[o.takim] || 0) + 1;
            if (g._t[o.takim] >= (g._t[g.takim] || 0)) g.takim = o.takim; }
        }
      } else if (o.tur === 'sari' || o.tur === 'kirmizi') {
        if (o.oyuncuId) {
          kart[o.oyuncuId] = kart[o.oyuncuId]
            || { oyuncuId: o.oyuncuId, ad: o.oyuncu, takim: o.takim, sari: 0, kirmizi: 0 };
          if (o.tur === 'sari') kart[o.oyuncuId].sari++;
          else kart[o.oyuncuId].kirmizi++;
        }
      }
    }
  }
  /* Ö-38 (24 Kas, OLCULDU): gol kralligi 40 sezonun 12sinde esitti; birinciyi 'ilk golu kim atti' (nesneye giris sirasi) seciyordu ve
     odul parasi ona gidiyordu. Esitlikte: gol icin cok asist, asist icin cok gol; o da esitse kimlik sirasi (belirlenimci).
     Ö-39: 'tum' = kesilmemis listeler. sezonOdulleri ilk 12ye kesilmis listeden topluyor, 40 sezonun 13unde puan, 9unda kazanan yanlisti. */
  const sirala = (o, oteki) => Object.values(o).sort((a, b) => (b.n - a.n) || (((oteki[b.oyuncuId] || {}).n || 0) - ((oteki[a.oyuncuId] || {}).n || 0)) || String(a.oyuncuId).localeCompare(String(b.oyuncuId)));
  for (const g of [...Object.values(gol), ...Object.values(asist)]) delete g._t;       // yardimci alan ciktiya tasinmaz
  const golT = sirala(gol, asist), asistT = sirala(asist, gol);
  return { gol: golT.slice(0, 12), asist: asistT.slice(0, 12), kart: Object.values(kart), tum: { gol: golT, asist: asistT } };
}


/**
 * Haftalik kasa hareketi: mac geliri eksi oyuncu maaslari.
 * Maas REYTINGE bagli (alis fiyatina degil): draftta kelepir bulan
 * sonsuza kadar bedava oynamasin, guclu kadro kendi kendine fren olsun.
 */
/* DUNYA-1 (25 Kas 2026): Kasa ekraninda net ile kasanin gercek degisimi TUTMUYORDU (prim, odul, borc, transfer ayri satir degildi). Simdi her kalem
   kasanin adim adim farkindan olculur; 'diger' = onceki haftanin sonundan bu haftanin basina kadar olan degisim (transfer, hoca, sezon odulu).
   Tanim geregi kalemlerin toplami = kasanin degisimi. an = [kasa oncesi, kasa islendi, prim, odul, borc]. */
function kasaKalemleriniYaz(lig, hareket, an) {
  if (!hareket) return;
  const y = x => Math.round(x * 1000) / 1000, defter = lig.kasaDefteri || [], once = defter[defter.length - 2] || {}, onceki = (once.sezon === undefined || once.sezon === (lig.sezon || null)) && Number(lig.oynananHafta) > 1 ? once.hareket || [] : [];   // DENETIM 3: gecen sezonun satiri bu sezonun ilk haftasina karismaz
  for (const k of hareket) {
    const f = i => y((an[i].get(k.takim) || 0) - (an[i - 1].get(k.takim) || 0)), eski = onceki.find(x => x.takim === k.takim);
    k.prim = f(2); k.odul = f(3); k.borc = f(4);
    k.diger = eski && Number.isFinite(Number(eski.kasaSon)) && Number.isFinite(an[0].get(k.takim)) ? y(an[0].get(k.takim) - Number(eski.kasaSon)) : 0;
  }
}

/** DENETIM 2: kasa defterinin YALNIZ bu sezona ait, 1..n haftalari eksiksiz satirlari; degilse null. Eski kayitta sezon alani yok: hafta numaralari 1..n olmali. */
export function sezonKasaSatirlari(lig) {
  const n = Number(lig && lig.oynananHafta) || 0, d = (lig && lig.kasaDefteri) || []; if (!n) return null;
  const s = lig.sezon || null, l = d.filter(x => x && (x.sezon === undefined || x.sezon === s)).slice(-n);
  return l.length === n && l.every((x, i) => Number(x.hafta) === i + 1) ? l : null;
}

/** Bu sezonun gelir-gider tablosu. Satirlar toplami = kasa farki (satirToplami - fark = 0). Kaydi olmayan haftada null (uydurulmaz). */
export function kasaTablosu(lig, takimId) {
  const l = sezonKasaSatirlari(lig); if (!l) return null;
  const n = l.length, d = l.map(x => (x.hareket || []).find(h => h.takim === takimId)).filter(Boolean);
  if (d.length < n || d.some(h => h.kasaSon === undefined || h.prim === undefined)) return null;
  const top = f => Math.round(d.reduce((t, h) => t + (Number(f(h)) || 0), 0) * 1000) / 1000;
  const satirlar = [[top(h => h.yayin) < 0 ? 'Lig payı' : 'Yayın geliri', top(h => h.yayin)], ...(top(h => h.forma || 0) ? [['Forma satışı', top(h => h.forma || 0)]] : []), ['Maç geliri', top(h => h.gelir - h.yayin - (h.forma || 0))], ['Oyuncu maaşları', -top(h => h.oyuncuMaasi)], ['Teknik direktör', -top(h => h.tdGider)], ['Yuvarlama', top(h => h.net - (h.gelir - h.oyuncuMaasi - h.tdGider))], ['Prim', top(h => h.prim)], ['Ödül', top(h => h.odul)], ['Borç', top(h => h.borc)], ['Transfer ve diğer', top(h => h.diger)], ['Sıralama ve sezon ödülü', top(h => h.sezonSonu || 0)], ['Tesis ve altyapı gideri', -top(h => h.kulupGideri || 0)]].filter(x => Math.abs(x[1]) >= .0005 || x[0] === 'Oyuncu maaşları');
  const ilk = d[0], bas = Math.round((ilk.kasaSon - ilk.net - ilk.prim - ilk.odul - ilk.borc - ilk.diger - (ilk.sezonSonu || 0) + (ilk.kulupGideri || 0)) * 1000) / 1000;
  return { satirlar, toplam: Math.round(satirlar.reduce((t, x) => t + x[1], 0) * 1000) / 1000, fark: Math.round((d[d.length - 1].kasaSon - bas) * 1000) / 1000, bas, son: d[d.length - 1].kasaSon, hafta: d.length };
}

export function kasayiIsle(lig, kurallar, haftaSonuclari) {
  const e = kurallar.ekonomi;
  if (!e || !e.acik) return null;

  const hareket = [];
  /* K-DL18 B: yayin havuzu guncel siraya, gecmis sampiyonluga ve ilk ucte bire gore dagilir (toplam korunur). Havuz eksi ise
     (lig payi) esit kalir. Sira bu haftanin sonuclari islendikten SONRAKI tablodan. */
  const yayinOrt = yayinGeliriniAl(lig, kurallar);
  let yayinPayi = null;
  if (yayinOrt > 0) {
    try {
      const tb = puanDurumu(lig, kurallar) || [], sira = {}, unvan = {};
      tb.forEach((x, i) => { if (x && x.id) sira[x.id] = i + 1; });
      for (const s of lig.sezonArsivi || []) if (s && s.sampiyon) unvan[s.sampiyon] = (unvan[s.sampiyon] || 0) + 1;
      yayinPayi = yayinPaylari(yayinOrt, lig.takimlar.map(x => x.id), id => sira[id], id => unvan[id], e);
    } catch (x) { yayinPayi = null; }
  }
  /* 22 Ara 2026 FORMA SATIŞI + TARAFTAR (ekonomi.js): önce herkesin taraftarı bu haftanın sonucuyla güncellenir, sonra yayın havuzunun
     formaPay kadarı taraftara/yıldıza göre paylaşılır. Para nötr; yayın havuzu eksi (lig payı) ise forma satışı yok. */
  let tSira = {};
  try { (puanDurumu(lig, kurallar) || []).forEach((x, i) => { if (x && x.id) tSira[x.id] = i + 1; }); } catch (x) { tSira = {}; }
  const sonucBul = id => { let r = null; for (const s of (haftaSonuclari || [])) { if (s.ev === id) r = s.evGol > s.depGol ? 'G' : (s.evGol < s.depGol ? 'M' : 'B'); else if (s.dep === id) r = s.depGol > s.evGol ? 'G' : (s.depGol < s.evGol ? 'M' : 'B'); } return r; };
  taraftarHazirla(lig.takimlar, e);
  for (const t of lig.takimlar) t.taraftar = taraftarAdim(t, sonucBul(t.id), tSira[t.id], lig.takimlar.length, e);
  const fp = yayinOrt > 0 ? formaPayOrani(e) : 0, formaPayi = fp > 0 ? formaPaylari(yayinOrt * lig.takimlar.length * fp, lig.takimlar, e) : null;
  for (const t of lig.takimlar) {
    if (t.kasa === undefined || t.kasa === null) {
      t.kasa = Number(e.baslangicKasa) || 0;
    }
    let sonuc = null;
    for (const s of (haftaSonuclari || [])) {
      if (s.ev === t.id) sonuc = s.evGol > s.depGol ? 'G' : (s.evGol < s.depGol ? 'M' : 'B');
      else if (s.dep === t.id) sonuc = s.depGol > s.evGol ? 'G' : (s.depGol < s.evGol ? 'M' : 'B');
    }
    const yayinTam = yayinPayi && Number.isFinite(yayinPayi[t.id]) ? yayinPayi[t.id] : yayinOrt;
    const yayin = fp > 0 ? Math.round(yayinTam * (1 - fp) * 1000) / 1000 : yayinTam;
    const forma = formaPayi && Number.isFinite(formaPayi[t.id]) ? formaPayi[t.id] : 0;
    const gelir = Math.round(((sonuc ? macGeliri(sonuc, e) : 0) + yayin + forma) * 1000) / 1000;
    /* GIDER = oyuncu maasi + TEKNIK DIREKTOR maasi.
       TD yoksa tdMaasi() 0 doner ve hicbir sayi degismez. */
    const oyuncuMaasi = haftalikMaas(t.kadro, e);
    const tdGider = tdMaasi(t);
    const gider = Math.round((oyuncuMaasi + tdGider) * 1000) / 1000;
    const net = Math.round((gelir - gider) * 1000) / 1000;
    t.kasa = Math.round((t.kasa + net) * 1000) / 1000;
    hareket.push({ takim: t.id, ad: t.ad, sonuc, gelir, gider, net,
      yayin, forma, taraftar: t.taraftar, kasa: t.kasa, oyuncuMaasi, tdGider });
  }

  lig.kasaDefteri = (lig.kasaDefteri || []).concat([{
    hafta: lig.oynananHafta, sezon: lig.sezon || null, hareket,
  }]).slice(-Math.max(30, (lig.fikstur || []).length));   // D2-7: 30 haftadan uzun sezonda Merkez sezon neti kayboluyordu
  return hareket;
}

/** Sezon sonu siralama geliri. */
export function sezonGeliriDagit(lig, kurallar, siraliTablo) {
  const e = kurallar.ekonomi;
  if (!e || !e.acik) return null;

  /* SEZON PRIMI HESAPLASMASI — siralama geliri dagitilirken, AYNI
     tabloyla. Hedef tuttuysa odenir, tutmadiysa blokaj cozulur.
     Burada cagriliyor cunku "sezon bitti ve siralama kesin" bilgisi
     ilk kez burada var; ayri bir yerde cagirmak iki dogru kaynak
     yaratirdi. */
  let sezonPrimiSonucu = [];
  try { sezonPrimiSonucu = sezonPriminiKapat(lig, kurallar, siraliTablo); }
  catch (err) { console.error('sezonPrimiKapat:', err); }
  if (sezonPrimiSonucu.length) lig._sonSezonPrimi = sezonPrimiSonucu;

  /* AYNI SEZON IKI KEZ ODENMEZ — koruma 12 Kas 2026.
     NE YANLISTI: bu islev yazilmis, uygulama.js icine import EDILMIS, ama
     HICBIR YERDEN CAGRILMIYORDU. Yani sezon sonu siralama parasi kimseye
     odenmiyordu. OLCULDU (kullanicinin ligi, 8 takim, siralamaGeliri 12):
     sampiyon 12 · 2. 10,29 · 3. 8,57 · 4. 6,86 · 5. 5,14 · 6. 3,43 ·
     7. 1,71 · 8. 0 — toplam 48 dagitilmamis. Kullanici 7. bitirmis, yani
     kasasi 8,372 iken alacagi 1,71 (yaklasik %20) hic gelmemis.
     KORUMA NEDEN BURADA: cagiran yer sezonSonuGoster() ve o islev Lig
     sekmesi HER ACILDIGINDA kosuyor. Korumasiz cagri, sekmeye her basista
     para basardi — kusurdan daha kotusu. Defter burada tutuluyor ki hangi
     cagiran olursa olsun ayni sezon iki kez odenmesin (sakatMi dersi:
     tek bogaz). */
  const anahtar = String(lig.sezon || kurallar.sezon || '0');
  if (!lig.sezonGeliriDefteri) lig.sezonGeliriDefteri = {};
  /* DEFTERE DAGITIMIN KENDISI YAZILIR, yalniz bir bayrak degil — olculdu
     12 Kas 2026. NE YANLISTI: ilk hali yalniz `true` yaziyordu ve sezon
     sonu karti mesaji BU CAGRININ donusunden okuyordu. Ama kart uygulama
     acilirken de bir kez ciziliyor; odeme o GORUNMEZ cizimde yapilip
     mesaj da orada tukeniyordu. Kullanici Lig sekmesine bastiginda
     `atlandi` donuyor ve "Siralama parasi yatirildi" satiri HIC
     gorunmuyordu — parayi aliyor, aldigini hic ogrenmiyordu.
     Artik dagitim defterde duruyor ve kart her acilista onu okuyabiliyor. */
  const eski = lig.sezonGeliriDefteri[anahtar];
  if (eski) {
    return { atlandi: true, sezon: anahtar,
             dagitim: (eski && Array.isArray(eski.dagitim)) ? eski.dagitim : [], oduller: (eski && Array.isArray(eski.oduller)) ? eski.oduller : [] };
  }

  const n = siraliTablo.length;
  const dagitim = siraliTablo.map((x, i) => {
    const t = lig.takimlar.find(y => y.id === x.id);
    const gelir = siralamaGeliri(i + 1, n, e);
    if (t) t.kasa = Math.round(((t.kasa || 0) + gelir) * 1000) / 1000;
    return { takim: x.id, ad: x.ad, sira: i + 1, gelir, kasa: t ? t.kasa : 0 };
  });
  /* EKONOMI-1 (avci dalgasi 24 Kas, OLCULDU): Altin Ayakkabi ve Yilin Oyuncusu odulu ekranda yaziyor, kimseye odenmiyordu. Defter ayni sezonu iki kez odetmez. */
  const oduller = [];
  try {
    const so = sezonOdulleri(lig, kurallar, siraliTablo);
    for (const [ad, o] of [['Altın Ayakkabı', so && so.altinAyakkabi], ['Yılın Oyuncusu', so && so.yilinOyuncusu]]) {
      const t = o && o.odul > 0 ? lig.takimlar.find(y => y.id === o.takim) : null;
      if (!t) continue;
      t.kasa = Math.round(((Number(t.kasa) || 0) + o.odul) * 1000) / 1000;
      oduller.push({ odul: ad, takim: t.id, oyuncu: o.ad, tutar: o.odul });
      const dg = dagitim.find(x => x.takim === t.id); if (dg) dg.kasa = t.kasa;
    }
  } catch (err) { console.error('sezonOdulleri:', err); }
  /* K-G2-3 PARA SISMESI (kullanici karari 25 Kas 2026). KIRMIZI: lig toplam kasasi 120 -> 413 (5 sezon) -> 713 (10). Sabit gider zengini etkilemez; yuzdeli gider
     her asamada calisir: kasasi kurulus kasasinin USTUNDE olan kulup aradaki farkin kulupGideriOrani kadarini sezon sonunda tesis ve altyapiya harcar.
     Kurulus kasasinin altindaki kulup HIC odemez (fakir batmaz). 0 = kapali. Insan ve yapay kulup ayni kural. */
  const gOran = Math.max(0, Math.min(1, Number(e.kulupGideriOrani === undefined ? 0.25 : e.kulupGideriOrani) || 0)), gEsik = Number(e.baslangicKasa) || 0, gider = {};
  for (const dg of dagitim) { const t = lig.takimlar.find(y => y.id === dg.takim); if (!t) continue; const g = gOran > 0 ? Math.round(Math.max(0, (Number(t.kasa) || 0) - gEsik) * gOran * 1000) / 1000 : 0; if (g > 0) { t.kasa = Math.round((t.kasa - g) * 1000) / 1000; gider[t.id] = g; dg.kasa = t.kasa; } dg.gider = g; }
  /* DENETIM 3: siralama geliri ve sezon odulu KAZANILDIGI sezonun son satirina ayri kalem olarak yazilir (ertesi sezonun 'diger'ine kaymaz). */
  const sonSatir = (lig.kasaDefteri || [])[(lig.kasaDefteri || []).length - 1];
  if (sonSatir && (sonSatir.sezon === undefined || sonSatir.sezon === (lig.sezon || null))) for (const h of sonSatir.hareket || []) { const t = lig.takimlar.find(y => y.id === h.takim); if (t && h.kasaSon !== undefined) { const g = gider[h.takim] || 0; h.sezonSonu = Math.round((t.kasa + g - h.kasaSon) * 1000) / 1000; if (g) h.kulupGideri = g; h.kasaSon = t.kasa; } }
  lig.sezonGeliriDefteri[anahtar] = { odendi: true, dagitim, oduller };
  return { atlandi: false, sezon: anahtar, dagitim, oduller };
}

/* ---------------------------------------------------------- PALET AYIRMA */
function hexRgb(h) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(h || ''));
  if (!m) return null;
  const v = parseInt(m[1], 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}
function rgbHex(c) {
  return '#' + c.map(x => Math.max(0, Math.min(255, Math.round(x)))
    .toString(16).padStart(2, '0')).join('').toUpperCase();
}
function rgbHsl(c) {
  const r = c[0] / 255, g = c[1] / 255, b = c[2] / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0;
  if (d) {
    if (mx === r) h = ((g - b) / d) % 6;
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
  }
  h = (h * 60 + 360) % 360;
  const l = (mx + mn) / 2;
  const sat = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  return [h, sat, l];
}
function hslRgb(x) {
  const h = ((x[0] % 360) + 360) % 360, s = x[1], l = x[2];
  const c = (1 - Math.abs(2 * l - 1)) * s, m = l - c / 2;
  const hp = h / 60, k = c * (1 - Math.abs((hp % 2) - 1));
  let r = 0, g = 0, b = 0;
  if (hp < 1) { r = c; g = k; } else if (hp < 2) { r = k; g = c; }
  else if (hp < 3) { g = c; b = k; } else if (hp < 4) { g = k; b = c; }
  else if (hp < 5) { r = k; b = c; } else { r = c; b = k; }
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}
function renkUzak(a, b) {
  const x = hexRgb(a), y = hexRgb(b);
  if (!x || !y) return 999;
  return Math.sqrt((x[0] - y[0]) ** 2 + (x[1] - y[1]) ** 2 + (x[2] - y[2]) ** 2);
}

/**
 * Rakip takimlarin ana rengini, kullanicininkinden ve birbirlerinden
 * ayrilana kadar ton carkinda kaydirir. Kullanicinin rengi sabittir.
 * @returns {number} kac takimin rengi degisti
 */
export function paletleriAyir(takimlar, kurallar) {
  if (!Array.isArray(takimlar) || takimlar.length < 2) return 0;
  const esik = Math.max(12,
    Number((kurallar && kurallar.kimlik && kurallar.kimlik.enAzRenkFarki)) || 12) * 4;
  const sabit = [];
  takimlar.forEach(t => { if (t && t.kullanici && t.renk1) sabit.push(t.renk1); });
  let degisen = 0;
  takimlar.forEach(t => {
    if (!t || t.kullanici || !t.renk1) return;
    let renk = t.renk1;
    const yakinMi = r => sabit.some(x => renkUzak(x, r) < esik);
    if (!yakinMi(renk)) { sabit.push(renk); return; }
    const taban = hexRgb(renk);
    if (!taban) { sabit.push(renk); return; }
    const hsl = rgbHsl(taban);
    /* 11 adim, 360/11 derece: carkin tamamini dolasir ve ayni adimi
       iki kez denemez. Bulamazsa RENGE DOKUNULMAZ (uydurma yok). */
    for (let i = 1; i <= 11; i++) {
      const deneme = rgbHex(hslRgb([hsl[0] + i * (360 / 11), hsl[1], hsl[2]]));
      if (!yakinMi(deneme)) { renk = deneme; break; }
    }
    if (renk !== t.renk1) { t.renk1 = renk; degisen++; }
    sabit.push(renk);
  });
  return degisen;
}

/* ---------------------------------------------------------------- SINAMA */
export function ligSinamasi() {
  const s = [];
  const ok = (ad, sart, not) => s.push({ ad: ad, gecti: !!sart, not: not || '' });
  const uz = (a, b) => {
    const h = x => [1, 3, 5].map(i => parseInt(String(x).slice(i, i + 2), 16));
    const p = h(a), q = h(b);
    return Math.sqrt((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2);
  };
  const k = { kimlik: { enAzRenkFarki: 12 } };

  const t = [
    { id: 'ben', kullanici: true, renk1: '#8B1E2D' },
    { id: 'r0', renk1: '#8B1E2D' },   // BIREBIR ayni
    { id: 'r1', renk1: '#0E6B63' },   // uzak
    { id: 'r2', renk1: '#8C1F2E' },   // cok yakin
  ];
  const once = t.map(x => x.renk1);
  const degisen = paletleriAyir(t, k);

  ok('kullanicinin rengine DOKUNULMADI', t[0].renk1 === once[0], t[0].renk1);
  ok('birebir ayni olan degisti', t[1].renk1 !== once[1], once[1] + ' -> ' + t[1].renk1);
  ok('cok yakin olan degisti', t[3].renk1 !== once[3], once[3] + ' -> ' + t[3].renk1);
  ok('zaten uzak olana dokunulmadi', t[2].renk1 === once[2]);
  ok('degisen sayisi dogru', degisen === 2, degisen);
  const esik = 12 * 4;
  let enYakin = 999;
  for (let i = 0; i < t.length; i++) {
    for (let j = i + 1; j < t.length; j++) enYakin = Math.min(enYakin, uz(t[i].renk1, t[j].renk1));
  }
  ok('hicbir cift esigin altinda degil', enYakin >= esik,
     'en yakin cift ' + Math.round(enYakin) + ' / esik ' + esik);
  ok('uretilen renkler gecerli hex', t.every(x => /^#[0-9A-F]{6}$/i.test(x.renk1)),
     t.map(x => x.renk1).join(','));
  ok('bos listede cokmez', paletleriAyir([], k) === 0 && paletleriAyir(null, k) === 0);

  /* KRALLIK SATIRLARI KIMLIK TASIYOR MU — odul puanlari bu kimlikle
     birlestiriliyor. Tasimazsa ayni oyuncu iki satira bolunur ve
     "Yilin Oyuncusu" puani eksik cikar (17 Kas 2026 bulgusu). */
  const sahteLig = { sonuclar: [{ olaylar: [
    { tur: 'gol', oyuncuId: 'p1', oyuncu: 'Ali', asistId: 'p2', asist: 'Veli', takim: 'ben' },
    { tur: 'gol', oyuncuId: 'p1', oyuncu: 'Ali', takim: 'ben' },
    { tur: 'sari', oyuncuId: 'p3', oyuncu: 'Can', takim: 'ben' },
  ] }] };
  const kr = kralliklar(sahteLig);
  ok('gol satirinda oyuncuId var', !!(kr.gol[0] && kr.gol[0].oyuncuId),
     String(kr.gol[0] && kr.gol[0].oyuncuId));
  ok('asist satirinda oyuncuId var', !!(kr.asist[0] && kr.asist[0].oyuncuId),
     String(kr.asist[0] && kr.asist[0].oyuncuId));
  ok('kart satirinda oyuncuId var',
     !!(kr.kart && kr.kart[0] && kr.kart[0].oyuncuId));
  ok('gol sayisi dogru', !!kr.gol[0] && kr.gol[0].n === 2,
     String(kr.gol[0] && kr.gol[0].n));
  const G = (id, as, n) => Array.from({ length: n }, () => ({ tur: 'gol', oyuncuId: id, oyuncu: id, asistId: as, asist: as, takim: 'T' }));
  const es = kralliklar({ sonuclar: [{ olaylar: [...G('erken', 'x', 3), ...G('gec', 'x', 3), ...G('x', 'gec', 1)] }] });
  ok('Ö-38: gol esitliginde asisti cok olan birinci (once atan degil)', es.gol[0].oyuncuId === 'gec', es.gol.map(x => x.oyuncuId).join());
  const cok = kralliklar({ sonuclar: [{ olaylar: Array.from({ length: 20 }, (_, i) => G('p' + i, 'a' + i, 1)).flat() }] });
  ok('Ö-39: ekran listesi 12, odul hesabi icin liste KESILMEMIS (20)', cok.gol.length === 12 && cok.tum.gol.length === 20 && cok.tum.asist.length === 20);
  /* #104 ikili averaj alt kümede (16 Ara 2026) */
  const pk = { puan: { galibiyet: 3, beraberlik: 1, maglubiyet: 0, siralama: ['puan', 'averaj', 'attigiGol', 'ikiliAveraj'] } };
  const ta = ad => ({ id: ad, ad, kisa: ad });
  const sn = (ev, dep, e, d) => ({ ev, dep, evGol: e, depGol: d, olaylar: [] });
  const dongu = [sn('Ca', 'Ab', 1, 0), sn('Ab', 'Bc', 1, 0), sn('Bc', 'Ca', 1, 0)];
  const perm = [['Ab', 'Bc', 'Ca'], ['Ca', 'Bc', 'Ab'], ['Bc', 'Ca', 'Ab'], ['Ab', 'Ca', 'Bc'], ['Bc', 'Ab', 'Ca'], ['Ca', 'Ab', 'Bc']];
  const sonuc = new Set(perm.flatMap(o => [dongu, dongu.slice().reverse()].map(S => puanDurumu({ takimlar: o.map(ta), sonuclar: S }, pk).map(t => t.id).join())));
  ok('#104: üçlü döngüde (A>B>C>A) sıra girdi düzeninden bağımsız ve tek (mini lig eşit -> ad)', sonuc.size === 1 && [...sonuc][0] === 'Ab,Bc,Ca', [...sonuc].join(' | '));
  const iki = puanDurumu({ takimlar: ['Ab', 'Bc', 'Dd'].map(ta), sonuclar: [sn('Ab', 'Bc', 0, 2), sn('Bc', 'Dd', 0, 2), sn('Dd', 'Ab', 0, 2)] }, pk).map(t => t.id).join();
  ok('#104: üçlü döngü 2 farkla da geçişli (hepsi 3 puan, 0 averaj, 2 gol -> mini lig 0 -> ad)', iki === 'Ab,Bc,Dd', iki);
  /* Zz 1-0 Aa, Ww 1-0 Zz, Aa 1-0 Xx: Zz ve Aa 3 puan, AV 0, A 1 (eşit); Ww 3 puan AV +1 önde; Xx 0 puan. Eşitlik ikili maçla: Zz önde. */
  const ikili = puanDurumu({ takimlar: ['Xx', 'Aa', 'Zz', 'Ww'].map(ta), sonuclar: [sn('Zz', 'Aa', 1, 0), sn('Ww', 'Zz', 1, 0), sn('Aa', 'Xx', 1, 0)] }, pk).map(t => t.id).join();
  ok('#104: iki takım eşit -> aralarındaki maç (Zz 1-0 Aa) belirler, ad sırası değil', ikili === 'Ww,Zz,Aa,Xx', ikili);
  return s;
}
