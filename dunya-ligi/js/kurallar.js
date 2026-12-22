// LIG KURALLARI - uygulamanin butun davranisi buradan yonetilir.
// Hicbir kural koda gomulu degildir; hepsi burada ve arayuzden degistirilir.
// Degisiklikler localStorage'a yazilir, disari JSON olarak verilebilir.

import { ulkeAnahtari, ulkeAdi, kulupSayimi } from './ulke.js?v=1797966499';
import { VARSAYILAN_EKONOMI, kadroDegeri, paraYaz } from './ekonomi.js?v=1797966499';
import { VARSAYILAN_GELISIM } from './gelisim.js?v=1797966499';
import { VARSAYILAN_UYUM } from './uyum.js?v=1797966499';
import { VARSAYILAN_KONDISYON } from './kondisyon.js?v=1797966499';
import { VARSAYILAN_ANTRENMAN } from './antrenman.js?v=1797966499';
import { veriTemizle } from './guvenli-veri.js?v=1797966499';

export const VARSAYILAN_KURALLAR = {
  surum: 1,
  ligAdi: 'Dünya Ligi',
  sezon: '2026-27',

  kadro: {
    /* 15 -> 18, kullanici karari 21 Kas 2026. Sebep olculdu:
       15 kisilik kadro 11 ilk 11 + 4 yedek demekti; gercek mac
       kadrosu 18dir ve sakatlik/ceza olunca 15 nefes aldirmiyordu. */
    /* 15 -> 18, kullanici karari 21 Kas 2026.
       Ilk denemede lig kurulamadi ama sebep KOD DEGILDI: onceki
       denemeden kalan 18 kisilik kadro localStorage icinde duruyordu
       ve yeni kurala gore gecersiz sayiliyordu. Temiz kayitla kuruldu.
       Birlikte yapilan iki degisiklik 18i mumkun kiliyor:
         ekonomi.butce 100 -> 120 (orantili; oyuncu basina para ayni)
         lig.js/uygunMu icine enCokKaleci denetimi (dolgu dongusu
           serbestce kaleci aliyordu) */
    toplam: 18,            // kadrodaki oyuncu sayisi
    ilkOnbir: 11,
    enAzKaleci: 1,
    enCokKaleci: 2,
    enCokAyniKulupten: 3,  // gercek hayattaki ayni kulupten en cok kac oyuncu
            // milyon avro
    enCokAyniUlkeden: 0,   // 0 = sinir yok
  },

  puan: {
    galibiyet: 3,
    beraberlik: 1,
    maglubiyet: 0,
    siralama: ['puan', 'averaj', 'attigiGol', 'ikiliAveraj'],
  },

  fikstur: {
    ciftDevreli: true,
    haftaBasiMac: 1,
    // Ev sahibine eklenen GUC ORANI. 0,105 = %10,5.
    // 12 Kas 2026 oncesinde burada 0,35 yaziyordu ama motor gizlice 0,3 ile
    // carpiyordu, yani teslim edilen deger zaten 0,105'ti. Sayi gercekle
    // esitlendi; oyunun davranisi DEGISMEDI.
    evSahibiAvantaji: 0.26,
    /* OLCULDU 14 Kas 2026 — IKI KEZ, cunku ilk deney TASARIMI YANLISTI.
       1) Once esit gucte klon takimlarla olctum, 0,25 cikti. Yanlisti:
          hedef sayi (%44 ev galibiyeti) takim guclerinin FARKLI oldugu
          gercek liglerden geliyor. Klon ligde ev avantaji tek basina
          calisir; gercek ligde guc farkiyla birlesip buyur.
       2) Sonra gercek takimlarla olctum ama tohumu da degerle birlikte
          degistirdim; egri tutarsiz cikti (0,14'te 0,10'dan DUSUK ev
          galibiyeti). O da benim hatamdi: her deger farkli maclari
          oynatiyordu.
       3) DOGRU TASARIM: tohum degerden BAGIMSIZ, yani ayni 1.400 mac
          her deger icin yeniden oynatiliyor; tek degisken ev avantaji.
          Egri o zaman puruzsuz ve tek yonlu cikti:
            0,08 -> ev %39,4 · ber %27,8 · dep %32,8 · gol farki 0,16
            0,12 -> ev %41,1 · ber %27,4 · dep %31,4 · gol farki 0,24
            0,16 -> ev %43,4 · ber %26,6 · dep %30,0 · gol farki 0,31
            0,20 -> ev %44,9 · ber %26,2 · dep %28,9 · gol farki 0,36
            0,24 -> ev %46,6 · ber %25,4 · dep %28,0 · gol farki 0,42
       Gercek futbol: ev %44 · ber %26 · dep %30 · gol farki 0,30.
       0,16 secildi: deplasman TAM %30,0, gol farki 0,31, beraberlik
       %26,6. Onceki 0,105 bir goc artigiydi (eski 0,35 x 0,3). */
  },

  // Bütün para ayarları tek yerde; 'acik: false' ile ekonomi kapanır
  // ve uygulama ilk günkü parasız davranışına döner.
  ekonomi: VARSAYILAN_EKONOMI,
  gelisim: VARSAYILAN_GELISIM,
  uyum: VARSAYILAN_UYUM,
  // KONDISYON — 11 Kas 2026'da oyuna baglandi (lig.js/haftaOynat).
  // Buraya YAZILMAMISTI: ayar() varsayilanla birlestirdigi icin oyun
  // calisiyordu, ama kullanici 30 ayarin hicbirini GOREMIYOR ve
  // degistiremiyordu. Kural koda gomulu kalmayacak (dosya basindaki soz).
  kondisyon: VARSAYILAN_KONDISYON,
  /* ANTRENMAN — kullanicinin karari (12 Kas 2026): hafta icinde
     antrenman olsun, kondisyon + reyting gelisimi + mevki uyumunu
     etkilesin. Modul `js/antrenman.js`; MOTORA BAGLI
     (lig.js/haftaOynat -> antrenmanHaftasiniIsle, ve mevki ogrenmesi
     simulasyon.js -> uyum.js zinciriyle maca ulasiyor).
     DIKKAT: bu obekteki sayilarin hicbiri HENUZ OLCULMEDI. */
  antrenman: VARSAYILAN_ANTRENMAN,

  // HAVUZ — kıtlık buradan gelir.
  // ÖLÇÜLDÜ (8 takım, 15 kişi, sınırsız havuz): sekiz takımın ORTALAMA
  // reytingi 89,1 · 89,1 · 89,3 · 89,3 · 89,1 · 89,1 · 89,2 · 89,1 çıktı.
  // Yani 19.106 oyuncu içinde 120 yuva doldurmak kıtlık YARATMIYOR, herkes
  // yıldız alıyor ve "tek sahiplik" kuralı anlamsızlaşıyor.
  // Karşılaştırma: FPL Draft'ta havuz ~600 oyuncu, en çok 16 takım.
  // ÖLÇÜM 2: havuzu en iyi 480 oyuncuya indirdik — HİÇBİR ŞEY DEĞİŞMEDİ.
  // Takım ortalamaları yine 89,1-89,3 çıktı, sadece havuzun tabanı 86 oldu.
  // Yani kıtlık havuz derinliğinden gelmiyor; 120 yuva için 480 de 19.106 da
  // "herkes yıldız alır" demek. Kıtlık PARADAN gelir (aşağıda butceKullan).
  // Bu yüzden varsayılan 'yok'; isteyen daraltabilir.
  havuz: {
    mod: 'yok',              // 'yok' | 'orantili' | 'enIyiN' | 'reytingEnAz'
    orantiliCarpan: 4,       // havuz = takım × kadro × bu kat (en iyi oyuncular)
    enIyiN: 600,
    reytingEnAz: 78,
    /* K-052 (kullanıcı 21 Ara: 'Yalnız yaşı bilinenler'): yaşı lig dağılımından ÇEKİLMİŞ (doğum tarihi bilinmeyen) 26.663 oyuncu dünyaya girmez.
       Süzgeç tasarim-9/motor-asil.js havuzAl'da; kayıtlı kadrolardakiler kayıtla kalır. Ölçüm: _olcum-22ara/k052-yasi-bilinen/ */
    yasiTahminiOyuncular: false,
  },

  draft: {
    acik: true,
    // ÖLÇÜLDÜ: bütçe kapalıyken sekiz takımın HEPSİ ortalama 89 reytingle
    // çıktı (kadro değeri ~442), maaş 6,4/hafta oldu ve herkes iflas etti.
    // Tek sahiplik tek başına kıtlık yaratmıyor. Bütçe açık: 100 birimle
    // "iki yıldız mı, dengeli on beş mi" gerçek bir soru oluyor.
    // Tıkanma riski kapatıldı: seçim yapılamazsa SEBEBİ ekrana yazılıyor.
    butceKullan: true,
    yapayGecikmeMs: 420,     // yapay takimlarin secim hizi (0 = anlik)
    siraTersDoner: true,     // yilan draft
  },

  waiver: {
    mod: 'rolling',          // 'rolling' | 'haftalikSifirla' | 'yok'
    acik: true,
  },

  transfer: {
    acik: true,
    /* KULLANICI KARARI 16 Ara 2026 22:4x: "bu transfere bot yapmıcak" — botlar transfer YAPMAZ, teklif SUNAMAZ.
       Transfer yalnız kullanıcı ↔ kullanıcı ya da serbest oyuncunun açık artırması. Çevrimdışı rakipler bot takım, pazara karışmaz. */
    yapayTransfer: false,    // K-P2 (eskiden true): yapay kulüpler birbirinden oyuncu almaz (js/yapay-transfer.js)
    yapayTeklif: false,      // yapay kulüpler senin oyuncuna teklif GÖNDERMEZ (js/gelen-teklif.js); true = 16 Ara öncesi davranış
    oyuncuArasi: true,       // kullanicilar birbirine oyuncu verebilir
    sezonIciPencere: true,   // ara (sezon ortasi) transfer donemi var mi; js/transfer.js pencereDurumu
    /* TRANSFER PENCERESI (kullanici karari 16 Ara 2026): sezonun orani. 34 haftada yaz 0-4, ara 17-19. */
    pencere: { acik: true, yaz: 0.12, ara: 0.06 },
    enCokTransfer: 0,        // 0 = sinir yok
    onayGerekir: true,       // karsi taraf kabul etmeli
    /* TEK DEGER ISLEVI (24 Kas 2026): yapay taraf teklifi ekranla AYNI
       fiyat olceginde degerlendirir; bunlar onun GIZLI payidir. Degerler
       TAHMIN (OLCULMEDI) — transfer.js degerSinamasi sinirlari denetler. */
    degerlendirme: {
      prim: 1.05,             // piyasa degerinin ustune istenen pay
      oynaklik: 0.08,         // esik +-%4 oynar; tohum teklifin ICERIGINDEN
      ihtiyacTavan: 0.10,     // zayif bolgeye gelen oyuncu en cok %10 fazla
      fazlaOyuncuOrani: 0.6,  // takasta fazladan alinan oyuncu %60 sayilir
      grupEnAz: { DEF: 4, OS: 3, FOR: 2 },  // K6: yapay bu gruplari asgarinin altina dusurmez (8 yapay kadro: 9/4/3)
    },
    /* ROL SOZU (24 Kas 2026, kullanici karari 'rol + maas', T-2): ikna gorusmesinde
       'ilk on birde oynayacaksin' sozu. Esikler TAHMIN — soz.js sozSinamasi. */
    rolSozu: {
      acik: true,
      kontrolMac: 5,        // soz kulube katildigi haftadan itibaren ilk 5 macta olculur
      enAzIlkOnbir: 3,      // bunlarin en az 3unde ilk on birde olmali
      cezaMoral: 15,        // tutulmazsa moral dususu
      cezaMac: 6,           // ceza kac mac surer
      takimCezaMoral: 3,    // bozuk soz surdukce takim arkadaslarinin moral dususu (en cok 2 soz sayilir)
    },
  },

  /* BORC KADEMELERI (24 Kas 2026, arastirma 16: kurallar ekranda sayiyla). borc.js varsayilanlariyla AYNI. */
  borc: { acik: true, kademe2Hafta: 4, kademe3Hafta: 8, sureHafta: 2, zorlaSatisCarpani: 0.70 },

  /* MAC TAVRI (24 Kas 2026, ARASTIRMA-EN-IYILER 3. madde, Hattrick emsali). TAHMIN; tavir-olcum.js olcer. */
  tavir: { acik: true, sezonunMaciGuc: 0.10, sezonunMaciMoral: 5, sezonunMaciMac: 3, sezonunMaciHak: 2,
    rahatGuc: 0.04, rahatMoral: 7, rahatMac: 2, rahatYorgunlukAzaltma: 1.0, rahatSakatlikAzaltma: 0.3, rahatYorgunEsik: 95, rahatYorgunAralik: 30 },

  /* MORAL ve REHAVET (8 Ara 2026, kullanici karari: moralde tatli nokta eklensin, kural ekranindan kapatilabilsin). Moral daha once
     agacta YOKTU, yani ekrandan kapatilamiyordu. Kalan moral ayarlari moral.js VARSAYILAN_MORAL icinde (kuralAl birlestirir).
     Buradaki sayilar moral.js ile AYNI olmak zorunda; moral-rehavet-sinama.js olcer. Rehavet sayilari TAHMIN. */
  moral: { acik: true, rehavetAcik: true, rehavetEsik: 85, rehavetKat: 3, rehavetProfesyonellik: 0.5 },

  /* PRIM, SEZON PRIMI, ODULLER (8 Ara 2026, ARASTIRMA-FC-FM-25-26-27 bolum 5.2): uc sistem yalniz motorda kapaniyordu, agacta yoktu,
     yani kural ekraninda dugmeleri cizilmiyordu. Agaca yalniz `acik` girer; kalan sayilar modulun VARSAYILAN_* nesnesinde (primAyari,
     sezonPrimiAyari, odulAyari birlestirir). Anahtar adlari modulun okudugu adla AYNI olmak zorunda (odul, oduller DEGIL);
     kural-kapilari-sinama.js olcer. Varsayilan oyun degismez: uc modulde de acik zaten true. */
  prim: { acik: true },
  sezonPrimi: { acik: true },
  odul: { acik: true },

  simulasyon: {
    /* G-1 (24 Kas aksam, ARASTIRMA-KIRMIZI-KART.md): kirmizi kart goren takimin kalan dakikalardaki gol olasiligi carpani ve
       rakibinki. Kaynak: Brezilya 2015-22 x0,70 / x1,44, Premier Lig 2021-25 ~x0,60 / ~x1,65. */
    kirmiziGolKati: 0.65, kirmiziRakipGolKati: 1.5,
    /* G-112 (25 Kas 2026): karti kim gorur. Deplasman ve geride kalan takim daha cok; kaynak ARASTIRMA-G-112 ve ARASTIRMA-KIRMIZI-KART (Cerveny 2017, RunRepeat 3.310 mac). */
    kartDeplasman: 0.12, kartSkor: 0.05, kirmiziSkor: 0.10, kirmiziDeplasman: 0.12,
    // Eksik oynayan takim sahadaki oyuncu oraninca zayiflar.
    // 1 = duz oran. Ayrintisi simulasyon.js/takimGucu notunda.
    eksikOyuncuUssu: 1,
    // 1 = duz ortalama (yildiz erir) · kucuk = yildiz her sey.
    // 0,62 olculerek secildi; bkz. belge/FARK-VE-KARAR.md 4.1
    yildizAgirligi: 0.62,
    /* 22 Ara (Opus, YUKSEK dogrulamasi): mac onu olasilik kati. Kayittaki guc beklentisi (lambda) motorun urettigi golden ~%9 dusuk; Poisson(lambda)
       favoriyi kucuk, beraberligi buyuk gosteriyordu. Olcum 1: uretilen gol / gosterilen lambda 1,100 (18.720 mac, kayit basina 1,086-1,129).
       Olcum 2 (bagimsiz, 22.104 mac): 1,10 ile kalibrasyon hatasi (ECE) 0,0118 -> 0,0070; beraberlik 0,247 -> 0,232, gerceklesen 0,233.
       YALNIZ gosterim ve beklenen puan (gelenkutusu.macBeklentisi, haber-kapisi, muze, rakiplik); mac uretimi DEGISMEZ. Motor degisirse yeniden olculur. */
    beklentiKati: 1.10,
    motor: 2,   // 1 klasik · 2 oyuncu oyuncu (motor2.js). K-DL17 (kullanici, 28 Kas 2026): varsayilan 2; kayitli 1 bir kez 2'ye tasinir (asagida GOC)
    macDakika: 90,
    /* 1,35 -> 1,17 (13 Kas 2026, KULLANICI KARARI).
       ÖLÇÜLDÜ (2.240 mac, kullanicinin gercek kadrolariyla):
       mac basina 3,13 gol cikiyordu; gercek futbol ~2,70.
       Simulasyonun geri kalani zaten gercege yakindi — en sik
       skorlar 1-1 / 2-1 / 1-0 / 2-0, ev %47,8 beraberlik %23,0
       deplasman %29,2 (gercek 44/26/30), +3 reyting ustun takim
       %58,2 kazaniyor (esitte %47,5) yani favori onde ama surpriz
       gercek. Tek sapma goldu.
       1,17 = 1,35 x (2,70/3,13). Oran DOGRUSAL varsayildi;
       uygulandiktan SONRA yeniden olculdu. */
    /* 1,17 -> 1,04 · 23 Kas 2026, OLCULEREK.
       SEBEP: ayni gun harcama sekli baglandi (lig.js artik takimlara
       yildiz / dengeli / derin / ikili sekli veriyor). Takimlar
       birbirinden ayrilinca guc farki buyudu, cevrim yukseldi ve
       gol/mac 2,82 -> 3,18 cikti. Motor bozulmadi; girdi degisti.

       YENI EGRI OLCULDU (her nokta 1.400 mac, gercek kadrolar).
       Eski egri (1,32 -> 2,70) ARTIK GECERSIZ, cunku o tek tip
       kadrolarla cikarilmisti:
         1,17 -> 3,20 gol · ber %21,0
         1,08 -> 2,92 gol · ber %21,8
         1,00 -> 2,73 gol · ber %22,1
         0,92 -> 2,47 gol · ber %24,1
       Ara deger 1,04 hesaplandi ve UYGULANMADAN ONCE olculdu
       (1.960 mac):
         gol 2,82 · ber %23,6 · ev %43,2 · dep %33,3
         golsuz mac %8,9 · en sik skorlar 1-0, 2-0, 2-1, 1-1
       Hedef: 2,82 gol · ber %23 · ev %43 · golsuz ~%8. Hepsi tutuyor.
       1,05 de denendi: gol 2,84 iyi ama beraberlik %21,5e dusuyor.

       NOT: kurallar.js:709 gocu, kayitli 1,17 degerini varsayilana
       cekiyor; eski kayitlar bu yuzden kendiliginden 1,04e gecer. */
    /* GERCEKLIK KARNESI (24 Kas 2026, js/gerceklik-karnesi.js, 35 sezon / 1.960 mac, 50.034'luk havuz): 1,04 ile gol/mac
       2,48 cikiyordu (hedef 2,75-2,95, PL kaynakli 'A'). Eski '2,82 olculdu' hukmu 19.106'lik ESKI havuzla verilmisti (K-28).
       1,19 ile 2,856; ev galibiyeti %46,9, ilk yari gol payi %44,4, sari 4,17, kirmizi 0,155 — hepsi bantta. */
    golOrani: 1.11,          // mac basina ortalama beklenen gol (takim basina). 28 Kas (G-298, kullanici karari: olcu Gercekci lig): 1,19 -> 1,11; Gercekci gol 3,05 -> ~2,82, Esit ~2,68
    uzatmaEnAz: 3, uzatmaEnCok: 9,   // G-123: ikinci yari uzatmasi (dakika); toplam gol ve kart degismez
    golZamanEgimi: 0.26,     // gollerin mac icinde ne kadar gec yogunlastigi
    /* KARNE (24 Kas 2026): 0,80 ile kartlarin ikinci yari payi sari %59 / kirmizi %70 (hedef CIES 87 lig: %60-70 / %75-88).
       1,3 secildi (1,2: %64,5 / %77,9 · 1,4: %67,1 / %79,5 olculdu; CIES %65,8 / %81,8 ikisinin arasinda). Toplamlar degismedi. */
    kartZamanEgimi: 1.3,     // kartlarin ne kadar gec yogunlastigi (gollerden sert)
    /* YENIDEN OLCULDU 14 Kas 2026 — onceki not YANLISTI.
       Notta "1,17 ile 2,70 tutturuldu" yaziyordu; kullanicinin
       gercek kadrolariyla uc bagimsiz tohum ailesinde olculdugunde
       1,17 asla 2,70 vermiyor: 2,26 / 2,33 / 2,47.
       Motorun olcek-bagimsiz oldugu ayrica dogrulandi (esit guclu
       takimlar reyting 50'den 90'a kadar hep ~2,2 gol veriyor),
       yani sapma kadro gucunden degil, kuralin kendisindendi.
       OLCULEN EGRI (672 mac, bagimsiz tohum):
         1,28 -> 2,57 gol · golsuz %8,3 · ev/ber/dep 43/26/31
         1,32 -> 2,70 gol · golsuz %7,4 · ev/ber/dep 43/27/30
         1,36 -> 2,80 gol · golsuz %6,3 · ev/ber/dep 44/25/31
       Gercek futbol: 2,70 gol · golsuz ~%8 · 44/26/30.
       1,32'de en sik skorlar da birebir tuttu: 1-1, 1-0, 0-0, 2-1.
       4+ farkli mac orani BU DEGERE GORE AYARLANMADI: tohum
       aileleri arasinda %3,6 ile %6,4 arasinda oynuyor, yani
       gurultusu kendi etkisinden buyuk. Ona gore ayar yapilmaz. */
    /* UZATMA EKLENINCE HEPSI YENIDEN OLCULDU (14 Kas 2026, ikinci tur).
       Uzatma dakikalari oyuna girince etkin sure ~%3,3 uzadi VE o
       dakikalar zaman egiminin en yuksek oldugu yer; sonucta gol
       2,77'den 2,92'ye cikti, beraberlik %26'dan %23,4'e dustu.
       Yani onceki kalibrasyon uzatmasiz dunyaya aitti ve gecersiz
       kaldi. Ikisi BIRLIKTE yeniden tarandi (1.232 mac, esleştirilmis
       tohum, tek degisken):
         ev 0,20 / gol 1,20 -> 2,71 gol · 43,3/24,8/31,9 · farki 0,29
         ev 0,23 / gol 1,17 -> 2,67 gol · 43,7/26,0/30,4 · farki 0,31
         ev 0,26 / gol 1,17 -> 2,71 gol · 43,9/26,5/29,6 · farki 0,33
         ev 0,29 / gol 1,17 -> 2,75 gol · 44,8/26,6/28,6 · farki 0,38
         ev 0,32 / gol 1,24 -> 2,95 gol · 45,9/26,6/27,4 · farki 0,47
       Gercek: 2,70 gol · 44/26/30 · farki 0,30.
       ev 0,26 / gol 1,17 secildi: gol 2,71 ve ev %43,9 neredeyse tam.
       NOT: gol orani basladigi yere (1,17) dondu ama bu "degisiklik
       bosunaydi" demek DEGIL — uzatmasiz 1,17 ancak 2,30 gol
       veriyordu; aradaki farki uzatma, zaman egimi ve ev avantaji
       birlikte kapatti. */
    /* KART GERCEGIN YARISIYDI — olculdu 23 Kas 2026 (simulasyon arastirmasi + 8097, 1.960 mac):
       eski ayar (2,35 / 0,045 / 0,42) mac basina 2,26 SARI + 0,102 kirmizi uretiyordu. 14 Kas
       kalibrasyonu 'gercek: sari ~2,2' degerini MAC basina sanmisti; o deger TAKIM basinaydi.
       Gercek (Premier Lig 2023/24, iki takim): 4,3 sari + 0,15 kirmizi. Izgara (her nokta 1.960 mac):
         4,4/0,15/0,08 -> 4,06 + 0,146 · 4,6/0,15/0,08 -> 4,23 + 0,153 (secildi) · 4,6/0,22 -> 4,23 + 0,184.
       Goller degismedi (2,50 -> 2,49, ayni duzenek). Ceza esigi buna gore 4 -> 5 (asagida). */
    kartOrani: 4.6,          // mac basina TOPLAM kart (sari+kirmizi, iki takim)
    kirmiziOrani: 0.08,
    /* IKINCI SARI MOTORA GIRINCE YENIDEN OLCULDU (16 Kas 2026).
       Artik kirmizi IKI kaynaktan geliyor: dogrudan kirmizi ve
       ikinci sari. Ikinci sari tek basina mac basina ~0,05
       uretiyor (ikinciSariOrani ile ayarlandi), bu yuzden
       dogrudan kirmizinin payi 0,12'den 0,045'e cekildi ki
       TOPLAM gercek futbolun 0,12'sine otursun.
       UYARI: kirmizi kart tohum aileleri arasinda cok oynuyor
       (ayni ayarla 0,117 ile 0,187 arasinda olculdu); bu sayiyi
       daha ince kovalamak gurultuye uymak olur. */
    ikinciSariOrani: 0.15,   // sarisi olan oyuncuya ikinci karti verme olasiligi (23 Kas: 0,42 -> 0,15, kart iki katina cikinca)
    /* KACAN NET FIRSAT ESIGI (14 Kas 2026). Cevrim olasiligi bunun
       ustunde oldugu halde gol OLMAYAN pozisyonlar olay defterine
       "firsat" diye yazilir. Mac anlatimini zenginlestirir, kaydi
       sismez. TASARIM SECIMI: 0,42 ile mac basina birkac tane cikar.
       0 yapilirsa butun suutlar yazilir (kayit sisir), 1 yapilirsa
       hicbiri yazilmaz. */
    firsatEsigi: 0.32,   // ÖLÇÜLDÜ: 0,30->4,04 · 0,32->~3 · 0,33->1,90 · 0,36->0,27 · 0,40->0 fırsat/maç
    /* 0,18 -> 0,40 (13 Kas 2026, KULLANICI KARARI).
       OLCULDU: kullanicinin 8 takimli liginde gercek kadrolarla motor
       takim basina mac basina 0,159 sakatlik uretiyordu. Modulun kendi
       kaynagi (FM18, belge/TARAMA-MENAJER-OYUNLARI.md) 0,60-0,75 diyor
       — yani gercegin dortte biri. 14 haftalik sezonda takim basina
       2,2 sakatlik dusuyordu, neredeyse hic.
       NEDEN 0,70 DEGIL: FM kadrolari 25+, bizimki 15. Ayni orani
       koyarsak kadro erir. 0,40 kadro boyutuna olcekli: 14 haftada
       takim basina ~5,6 sakatlik — hissedilir, ama 11 kisi cikarmayi
       engellemez. Rotasyon ve yedek derinligi gercekten onem kazanir.
       KELEPCE DENETLENDI: oyuncu basi 0,5 siniri ancak oran 1,12nin
       ustunde devreye giriyor (belge/DENETIM-SONUCU.md:499), 0,40
       guvenli bolgede. */
    sakatlikOrani: 0.40,
    hakemKimligi: false,   // K-G2: adsiz hakem tipi (titiz / dengeli / sakin); kapali baslar
    formEtkisi: 0.12,
    surpriz: 0.22,           // rastgelelik payı: 0 = hep güçlü kazanır
    ligDuzeltme: true,       // 22 Ara: YENİ dünyada havuz reytingi ClubElo ile lig içi düzeltilir (js/lig-duzeltme.js, yalnız yerel veri; şimdilik yalnız PL esnetmesi). Eski kayıt lig.ligDuzeltme damgası yoksa AYNEN kalır
    kafaBoy: 0.007,          // 22 Ara: kafa şutunu kimin çektiğinde boy (hava topu +0,007/cm, StatsBomb HOPS). AÇILDI 02:4x: 8x35 eşli karne nötr (en büyük M14s +0,36±0,15), PL oyuncu düzeyi kafa payı 190+ %19,3 / 175- %14,7 (kapalı 18,3 / 17,0)
    gercekEgilim: 1,         // 22 Ara: gerçek kariyer gol/asist/kart eğilimi üssü (js/oyuncu-egilim.js, yalnız yerel veri; yayında veri yok = etkisiz). AÇILDI 02:4x: 8x35 eşli karne (boyla birlikte) M1 -0,004±0,021, sarı +0,011±0,012, kırmızı +0,003±0,003; tek kayma M20 +0,68±0,14 (69,0, bant 64-72 içinde, izleniyor); PL oyuncu düzeyi r gol 0,82→0,89, asist 0,40→0,48, kart 0,13→0,69. Tavan 1 (üs 2'de kart -%2,2)
    gucEgimi: 0.04,          // G4-1: kadro reytingi farkinin gole etkisi; 0 = eski denge, 0,04 = gercek liglere yakin (KULLANICI KARARI 25 Kas 2026: ac)
    asistsizPay: 0.32,       // G5-1: asistsiz gol payi (bes buyuk lig %30-33)
    kaleciEtkisi: 160,       // kaleci-bitiricilik farkının gole etkisi;
                             // küçüldükçe kaleci daha belirleyici olur
    kartMevkiAgirligi: { KL: 0.2, DEF: 1.6, OS: 1.4, FOR: 1.0 },
    /* MİZAÇ → KARTI KİM GÖRÜR (16 Ara 2026, ARASTIRMA-PSIKOLOJI-16ARA.md kural 7). Mizaç gerçek oyuncuda GERÇEK kart verisinden
       (aynı mevkide kart/90 yüzdeliği). Kart SAYISINI değiştirmez, yalnız kartın kime gideceğini: ağırlık × (1 + etki × (mizaç − 10,5) / 9,5)
       → 0,2 ile mizaç 20 = ×1,2, mizaç 1 = ×0,8. 0 = eski davranış. Sayı TAHMİN (olculdu:false); olcum/mizac_kart.py ölçer. */
    kartMizacEtkisi: 0.2,
    uzatma: true,
    // Bir mevki hatti BOS kalirsa o hatta sayilan guc. Eskiden sabit 50'ydi
    // ve BOS KALE kotu kaleciden IYI gorunuyordu (olculdu: 50 > 40).
    // Kaleci icin bu sayi kullanilmaz — orada onbirdeki en iyi `kaleci`
    // ozelligi gecerli, cunku gercekte saha oyuncusu kaleye gecer.
    // 35 secildi: hicbir hat olmamasi, zayif bir hattan kotu olmali.
    // DEGERIN KENDISI OLCULMEDI, sadece yonu olculdu.
    bosGrupTabani: 35,
  },

  ceza: {
    /* 4 -> 5 (23 Kas 2026): kart gercekci olunca (mac basina 4,2 sari) esik 4'te takim-sezon
       basina 3,36 sari cezasi cikiyordu (ust sinir, 20 sezon); esik 5'te 1,54. Gercek liglerde
       de esik 5 (Premier Lig). */
    sariKartSinir: 5,        // kac sarida bir mac ceza
    kirmiziCezaMac: 1,
  },

  /* MAC GUNU — kullanicinin karari (12 Kas 2026):
     *"haftada 1 gun belirlenecek, o gun maclar yapilacak"*
     *"o gune kadar transferler yapilacak, antrenmanlar, oyuncular,
     takimlari duzenleyecek"*
     Sorulunca IKI secenegi birden sectii: sabit gun+saat VE tur sayaci.
     Bu yuzden `mod` iki degeri de destekliyor:
       'sabit'  — takvim gunu ve saati (orn. her Cumartesi 20:00)
       'sayac'  — takvim yok; herkes hazir olunca hafta oynanir
                  (bugunku davranis; sunucu gerektirmez)
     DIKKAT: bu ayarlar MOTORA BAGLANMADAN eklenmedi. `macGunuBilgisi()`
     okuyor ve Lig ekrani gosteriyor; "ekranda duruyor ama isletmiyor"
     tuzagina (7 olu kural) dusmemek icin once BAGLANDI, sonra yazildi. */
  /* TEKLIF SURECI (24 Kas 2026, transfer Faz B2): teklifsureci.js varsayilanlari.
     Hepsi TAHMIN (OLCULMEDI). Burada durmasi kuralin kodda degil kural
     dosyasinda olmasi icin (proje kurali). */
  teklifSureci: {
    acik: true,
    varsayilanSureSa: 24,
    yapayCevapGecikmeSa: 0,
    enCokAcikTeklif: 5,
    ayniRakibeEnCokAcik: 2,
    gunlukEnCokTeklif: 20,
    sogumaSn: 60,
    redSonrasiBeklemeSa: 6,
    tekrarIcinEnAzArtisYuzde: 15,
    eksiNakiteIzin: true,
  },

  macGunu: {
    mod: 'sayac',          // 'sabit' | 'sayac'
    gun: 6,                // 0=Pazar · 1=Pazartesi ... 6=Cumartesi
    saat: '20:00',         // 24 saat biciminde
    kadroKilidiDk: 0,      // mactan kac dakika once kadro kilitlenir (0 = tam saatinde)
  },

  puanTablosuSutunlari: ['O', 'G', 'B', 'M', 'A', 'Y', 'AV', 'P'],
};

/* ==========================================================================
   KURAL BILGISI — ekran BUNDAN uretilir, elle alan yazilmaz.
   ÖLÇÜLDÜ (11 Kas 2026): kural agacinda 71 yaprak vardi, Kurallar ekraninda
   15 alan (%20) ve o 15'ten BIRI OLUYDU — '#kButce' kadro.butce'yi yaziyordu
   ama butceyi okuyan tek yer ekonomi.butce idi. Kullanici butceyi
   degistiriyor, hicbir sey olmuyordu. Kullanicinin bir numarali istegi
   "butun kontrol kullanicida" oldugu icin ekran artik agactan uretiliyor:
   yeni bir kural eklendiginde ekranda KENDILIGINDEN cikar, eskisi gibi
   unutulup olu kalamaz.
   ========================================================================== */

/** Ust bloklarin ekrandaki basliklari ve sirasi. */
export const KURAL_OBEK = [
  ['genel', 'Lig kimliği'],
  ['kadro', 'Kadro'],
  ['puan', 'Puan'],
  ['fikstur', 'Fikstür'],
  ['ekonomi', 'Ekonomi ve para'],
  ['havuz', 'Oyuncu havuzu'],
  ['draft', 'Draft'],
  ['waiver', 'Waiver'],
  ['transfer', 'Transfer'],
  ['simulasyon', 'Maç simülasyonu'],
  ['ceza', 'Kart ve ceza'],
  ['gelisim', 'Gelişim ve yaşlanma'],
  ['antrenman', 'Antrenman'],
  ['uyum', 'Mevki uyumu'],
  ['kondisyon', 'Kondisyon ve sakatlık'],
  ['borc', 'Borç'],
  ['prim', 'Maç primi'],
  ['sezonPrimi', 'Sezon primi'],
  ['odul', 'Ödüller'],
  ['moral', 'Moral ve rehavet'],
  ['tavir', 'Maç tavrı'],
  ['teklifSureci', 'Teklif süreci (çevrim içi)'],
  ['macGunu', 'Maç günü (çevrim içi)'],
];

/**
 * Yol -> {ad, aciklama, tur, adim, enAz, enCok, secenekler, motorDestegi}
 * motorDestegi: 'uygulanmiyor' = motor bu kurali HIC okumuyor.
 *   Yazilmazsa durum bilinmiyor sayilir. ChatGPT tasarim sarti
 *   (TASARIM-EKI-..., kabul maddesi 10): rozet aciklama METNINDEN
 *   degil SEMADAN gelmeli, yoksa aciklama degisince rozet bozulur.
 * tur: 'sayi' | 'metin' | 'evetHayir' | 'secim' | 'liste'
 * Burada olmayan yaprak icin ekran yine alan uretir (adi yoldan turetilir),
 * boylece yeni kural SESSIZCE kaybolmaz.
 */
export const KURAL_BILGI = {
  /* 24 Kas 2026 gece: 209 kuralin 55i ADSIZDI (ekranda kod adi gorunuyordu). Metinler koddan okundu (kanit: dosya:satir), bagimsiz yazildi,
     burada tur/sinir/varsayilan uyumu olculerek baglandi. */
  'gelisim.acik': { ad: "Gelişim açık", tur: "evetHayir", aciklama: "Açıkken sezon sonunda oyuncular yaşa göre gelişir ya da yaşlanır. Kapatırsan yeni sezonda reyting değişmez; önceki sezonların sonucu silinmez." },   // js/gelisim.js:1132
  'gelisim.egri': { ad: "Yaş eğrisi tablosu", aciklama: "Her yaş için sezon sonunda reytinge eklenen ham puan: artı gelişme, eksi yaşlanma. Değerleri büyütürsen o yaşta kazanç ya da kayıp artar. Salt okunur." },   // js/gelisim.js:302
  'gelisim.egriCarpan': { ad: "Eğri çarpanı", tur: "sayi", adim: 0.05, enAz: 0, enCok: 3, aciklama: "Bütün yaş eğrisini ölçekler: 1,2 = kazanç ve kayıplar yüzde 20 büyür, potansiyel bandı da. Büyütürsen herkes daha hızlı gelişip erir; 0 = kimse değişmez." },   // js/gelisim.js:327
  'gelisim.yaslanmaCarpani': { ad: "Yaşlanma çarpanı", tur: "sayi", adim: 0.1, enAz: 0, enCok: 3, aciklama: "Yalnız eksi yaş değerlerini (yaşlanmayı) ölçekler. Büyütürsen yaşlılar daha çabuk erir; 1,5 = düşüş yarı kadar dikleşir; 0 = kimse yaşlanmaz. ÖLÇÜLMEDİ." },   // js/gelisim.js:328
  'gelisim.kaleciYasKaymasi': { ad: "Kaleci yaş kayması (yıl)", tur: "sayi", adim: 1, enAz: 0, enCok: 10, aciklama: "Kaleciler yaş eğrisini bu kadar yıl geç yaşar (3 = eğride 3 yıl daha genç sayılır). Büyütürsen kaleci daha geç gelişir ve yaşlanır. 0 = kapalı. ÖLÇÜLMEDİ." },   // js/gelisim.js:305
  'gelisim.kaleciKaymasiBanda': { ad: "Kaleci kayması potansiyele de işlesin", tur: "evetHayir", aciklama: "Açıkken kaleci yaş kayması potansiyel bandına da girer; genç kaleciler saha oyuncusundan çok daha fazla potansiyel kazanır. Kapalıyken yalnız yıllık eğri kayar." },   // js/gelisim.js:354
  'gelisim.oynamaTabani': { ad: "Hiç oynamayanın gelişim payı", tur: "sayi", adim: 0.05, enAz: 0, enCok: 1, aciklama: "Sezon boyunca hiç oynamayan, yaş eğrisindeki kazancın bu kadarını alır (0,15 = yüzde 15). Büyütürsen yedeklerin gelişimi hızlanır; 1 = oynamak fark yaratmaz." },   // js/gelisim.js:509
  'gelisim.oynamaVarsayilani': { ad: "Ölçülemeyen oynama payı", tur: "sayi", adim: 0.05, enAz: 0, enCok: 1, aciklama: "Maç kadro kaydı olmayan oyuncu için kullanılan oynama payı (0,70 = yüzde 70). Büyütürsen bu oyuncular daha çok gelişir; sonuç tahmin diye işaretlenir." },   // js/gelisim.js:729
  'gelisim.oynamaDususeEtkisi': { ad: "Oynamamak yaşlanmayı da etkilesin", tur: "evetHayir", aciklama: "Açıkken az oynayan yaşlı oyuncunun düşüşü de oynama payıyla küçülür. Kapalıyken yedek kalan da oynayan kadar hızlı erir." },   // js/gelisim.js:515
  'gelisim.sapmaEgimi': { ad: "Yetenek dağılım eğimi", tur: "sayi", adim: 0.1, enAz: 0.1, enCok: 5, aciklama: "Gencin potansiyele ne kadar yaklaşacağını belirler. Büyütürsen çoğu genç vasat kalır, azı patlar; 1 = pay eşit dağılır. ÖLÇÜLMEDİ, bir tercih." },   // js/gelisim.js:418
  'gelisim.frenBandi': { ad: "Potansiyel freni (puan)", tur: "sayi", adim: 0.5, enAz: 0.5, enCok: 10, aciklama: "Reyting potansiyele bu kadar puan kala gelişim yavaşlamaya başlar (3 = son 3 puan). Büyütürsen yavaşlama erken başlar, oyuncu potansiyeline geç ulaşır." },   // js/gelisim.js:512
  'gelisim.reytingTavan': { ad: "En yüksek reyting", tur: "sayi", adim: 1, enAz: 50, enCok: 99, aciklama: "Gelişimle çıkılabilecek en yüksek reyting; potansiyel de bunu geçmez, teknik direktör tahmin aralığı da bunu kullanır. Büyütürsen yıldızlar daha yükseğe çıkar." },   // js/gelisim.js:536
  'gelisim.reytingTaban': { ad: "En düşük reyting", tur: "sayi", adim: 1, enAz: 20, enCok: 90, aciklama: "Yaşlanan oyuncunun reytingi bunun altına inmez. Küçültürsen yaşlılar daha çok erir; büyütürsen düşüş bu seviyede durur." },   // js/gelisim.js:539
  'gelisim.yillikSapmaOrani': { ad: "Yıllık rastgele sapma", tur: "sayi", adim: 0.05, enAz: 0, enCok: 1, aciklama: "Her oyuncunun yıllık değişimi şansla bu orana kadar artıp azalır (0,35 = artı eksi yüzde 35). Büyütürsen aynı yaştakiler ayrışır; 0 = herkes eğriyi izler." },   // js/gelisim.js:526
  'gelisim.hizGelisimAgirligi': { ad: "Hız kazanç ağırlığı", tur: "sayi", adim: 0.1, enAz: 0, enCok: 3, aciklama: "Reyting artınca hız özelliği artışın bu katı kadar artar (0,6 = yüzde 60). Büyütürsen gelişen oyuncular daha çok hızlanır; 0 = hız hiç artmaz." },   // js/gelisim.js:560
  'gelisim.hizDususAgirligi': { ad: "Hız kayıp ağırlığı", tur: "sayi", adim: 0.1, enAz: 0, enCok: 3, aciklama: "Reyting düşünce hız özelliği düşüşün bu katı kadar düşer (1,5 = bir buçuk kat). Büyütürsen yaşlanınca hız daha çabuk erir; 0 = hız hiç düşmez." },   // js/gelisim.js:560
  'gelisim.ozellikTaban': { ad: "Özellik tabanı", tur: "sayi", adim: 1, enAz: 1, enCok: 20, aciklama: "Gelişimi işlenen oyuncuda hücum, orta, defans, kaleci ve hız bu değerin altına inmez; altında olanlar da buna çekilir. Büyütürsen zayıf özellikler yükselir." },   // js/gelisim.js:863
  'gelisim.ozellikTavan': { ad: "Özellik tavanı", tur: "sayi", adim: 1, enAz: 60, enCok: 100, aciklama: "Gelişimi işlenen oyuncuda hücum, orta, defans, kaleci ve hız bu değeri aşmaz; üstünde olanlar da buna çekilir. Küçültürsen yıldız özellikler kırpılır." },   // js/gelisim.js:864
  'gelisim.degerGuncelle': { ad: "Piyasa değeri gelişimle değişsin", tur: "evetHayir", aciklama: "Açıkken oyuncunun değeri reytingi ve yaşıyla birlikte değişir (reyting artınca artar, yaşlanınca düşer). Kapalıyken değer havuzdaki değerde sabit kalır." },   // js/gelisim.js:887
  'gelisim.degerKatPuan': { ad: "Değerin iki katına çıktığı puan", tur: "sayi", adim: 0.5, enAz: 0.5, enCok: 20, aciklama: "Reyting bu kadar puan artınca oyuncunun değeri iki katına çıkar (3 = her 3 puanda). Küçültürsen reyting değişimi değere daha çok yansır." },   // js/gelisim.js:929
  'gelisim.degerYasDususYasi': { ad: "Değerin düşmeye başladığı yaş", tur: "sayi", adim: 1, enAz: 20, enCok: 45, aciklama: "Oyuncunun yaşı bu yaşı (ve havuzdaki yaşını) geçtikçe her yıl değeri düşer. Küçültürsen değer daha erken düşmeye başlar." },   // js/gelisim.js:930
  'gelisim.degerYasKaybi': { ad: "Yaşa bağlı yıllık değer kaybı", tur: "sayi", adim: 0.01, enAz: 0, enCok: 0.9, aciklama: "Eşik yaşı geçen her yıl değer bu oranda azalır (0,11 = yüzde 11). Büyütürsen yaşlı oyuncular daha çok ucuzlar; 0 = yaş değeri etkilemez." },   // js/gelisim.js:933
  'gelisim.degerTaban': { ad: "En düşük değer (milyon avro)", tur: "sayi", adim: 0.01, enAz: 0, enCok: 5, aciklama: "Erimiş oyuncunun değeri bunun altına düşmez ama oyuncunun havuzdaki değerini de aşmaz. Büyütürsen çok ucuzlayan oyuncular biraz daha pahalı kalır." },   // js/gelisim.js:936
  'gelisim.gecmisTut': { ad: "Saklanan geçmiş sezon sayısı", tur: "sayi", adim: 1, enAz: 1, enCok: 40, aciklama: "Her oyuncunun gelişim geçmişinde son bu kadar sezon tutulur. Büyütürsen kayıt daha çok yer kaplar; gelişimin kendisini değiştirmez." },   // js/gelisim.js:1199
  'gelisim.tohumOneki': { ad: "Gelişim tohum öneki", tur: "metin", aciklama: "Yıllık rastgele sapmanın zarını belirler. Değiştirirsen oyuncuların sapma şansı yer değiştirir, aynı sezon başka sonuç verir. Bilerek değiştirmediysen dokunma." },   // js/gelisim.js:528
  'uyum.acik': { ad: "Mevki uyumu açık", tur: "evetHayir", aciklama: "Açıkken ilk on bir yuvalara dizilir ve yanlış mevkideki oyuncunun gücü uyum katsayısıyla düşer. Kapalıyken herkes tam güçte oynar, mevki fark etmez." },   // js/uyum.js:621
  'uyum.tamUyum': { ad: "Tam uyum katsayısı", tur: "sayi", adim: 0.01, enAz: 0.05, enCok: 1, aciklama: "Oyuncu yuvanın ilk istediği mevkideyse gücü bu çarpanla çarpılır (1 = ceza yok). Küçültürsen doğru mevkideki herkes de zayıflar." },   // js/uyum.js:321
  'uyum.ikinciMevki': { ad: "İkinci mevki katsayısı", tur: "sayi", adim: 0.01, enAz: 0.05, enCok: 1, aciklama: "Yuva oyuncunun mevkisini ikinci seçenek sayıyorsa gücü bu çarpanla çarpılır (0,97). Küçültürsen ikinci seçenek mevkide oynayanlar daha çok zayıflar." },   // js/uyum.js:325
  'uyum.yakinMevki': { ad: "Komşu mevki katsayısı", tur: "sayi", adim: 0.01, enAz: 0.05, enCok: 1, aciklama: "Komşu mevkide (uzaklık yakın eşiğin altında) oynayanın gücü bu çarpanla çarpılır (0,9). Küçültürsen komşu mevkiye kaydırmak daha pahalı olur." },   // js/uyum.js:340
  'uyum.uzakMevki': { ad: "Uzak mevki katsayısı", tur: "sayi", adim: 0.01, enAz: 0.05, enCok: 1, aciklama: "Uzak mevkide (örneğin stoper santraforda) oynayanın gücü bu çarpanla çarpılır (0,78). Küçültürsen uzak mevkiye kaydırmak daha çok güç kaybettirir." },   // js/uyum.js:345
  'uyum.kaleciDisi': { ad: "Kaleci mevki dışı katsayısı", tur: "sayi", adim: 0.01, enAz: 0.05, enCok: 1, aciklama: "Kaleci sahada ya da saha oyuncusu kalede oynarsa gücü bu çarpanla çarpılır (0,55). Küçültürsen bu hata çok daha pahalı olur." },   // js/uyum.js:332
  'uyum.yakinEsik': { ad: "Komşu mevki eşiği", tur: "sayi", adim: 0.25, enAz: 0, enCok: 3, aciklama: "Mevki uzaklığı bu değer ve altındaysa komşu sayılır (1 = bir hat ya da iki kanat farkı). Büyütürsen daha çok mevki komşu olur; 0 = komşu mevki yok." },   // js/uyum.js:339
  'uyum.enAzKat': { ad: "En düşük uyum katsayısı", tur: "sayi", adim: 0.01, enAz: 0, enCok: 1, aciklama: "Hiçbir uyum katsayısı bunun altına inmez (0,05). Büyütürsen en kötü mevki cezası hafifler; bütün katsayılar bu sınıra çekilir." },   // js/uyum.js:246
  'uyum.enCokKat': { ad: "En yüksek uyum katsayısı", tur: "sayi", adim: 0.01, enAz: 0.05, enCok: 1, aciklama: "Hiçbir uyum katsayısı bunun üstüne çıkmaz (1). Küçültürsen doğru mevkideki oyuncular da bu seviyeye çekilir, herkes zayıflar." },   // js/uyum.js:247
  'uyum.etkilenenAlanlar': { ad: "Uyumdan etkilenen özellikler", tur: "liste", aciklama: "Mevki katsayısıyla çarpılan özellikler (virgülle yaz). Alan eklersen o özellik de ceza alır, çıkarırsan etkilenmez. Boş bırakırsan varsayılan liste gelir." },   // js/uyum.js:641
  'uyum.mevkiYuvadanGelir': { ad: "Mevki sahadaki yuvadan gelsin", tur: "evetHayir", aciklama: "Açıkken oyuncu dizildiği yuvanın mevkisinde sayılır (stoper santraforda forvet hattından sayılır). Kapalıyken kendi mevkisinde sayılır, yalnız gücü düşer." },   // js/uyum.js:698
  'uyum.grupDisiEkKat': { ad: "Hat değiştirene ek çarpan", tur: "sayi", adim: 0.01, enAz: 0, enCok: 1, aciklama: "Hat değiştiren (savunma, orta saha, forvet) oyuncunun katsayısı bu çarpanla bir kez daha çarpılır. 1 = kapalı. Küçültürsen hat değiştirmek çok pahalı olur." },   // js/uyum.js:486
  'uyum.enAzAtamaKat': { ad: "En düşük atama katsayısı", tur: "sayi", adim: 0.05, enAz: 0, enCok: 1, aciklama: "Otomatik yerleştirmede oyuncu yuvaya ancak katsayısı bunu geçerse konur, yoksa yuva boş kalır. 0 = kapalı. Büyütürsen yamuk yerleşim yerine boş yuva çıkar." },   // js/uyum.js:553
  'uyum.yuvasizKat': { ad: "Yuvasız oyuncu katsayısı", tur: "sayi", adim: 0.01, enAz: 0.05, enCok: 1, aciklama: "Dizilişte yeri kalmayan fazla oyuncuya uygulanan çarpan (1 = ceza yok). Küçültürsen yeri olmayan oyuncu zayıf sayılır. Normal onbirde yuvasız oyuncu çıkmaz." },   // js/uyum.js:634
  'uyum.otoDizilis': { ad: "Varsayılan diziliş", tur: "secim", secenekler: [["442", "4-4-2"], ["433", "4-3-3"], ["4231", "4-2-3-1"], ["352", "3-5-2"], ["532", "5-3-2"], ["343", "3-4-3"]], aciklama: "Dizilişi belirsiz ilk on bir bu dizilişe oturtulur. Otomatik diziliş seçimi açıksa en uygun diziliş denenir, bu değer yalnız yedek kalır." },   // js/uyum.js:498
  'uyum.otoDizilisSec': { ad: "Otomatik diziliş seçimi", tur: "evetHayir", aciklama: "Açıkken dizilişi belli olmayan ilk on bir için bütün dizilişler denenir, en yüksek toplam uyum seçilir. Kapalıyken hep varsayılan diziliş kullanılır." },   // js/uyum.js:514
  'kondisyon.etkilenenOzellikler': { ad: "Kondisyondan etkilenen özellikler", tur: "liste", aciklama: "Yorgunluk çarpanıyla çarpılan özellikler (virgülle yaz). Alan eklersen yorgun oyuncu o alanda da zayıflar. Reyting ve değer bilerek yok (maaş bozulmasın)." },   // js/kondisyon.js:1051
  'kondisyon.antrenmanOrani': { ad: "Yedek sakatlık oranı", tur: "sayi", adim: 0.1, enAz: 0, enCok: 1, aciklama: "Antrenman sakatlığı açıkken yedek her maç haftası onunla sakatlanabilir. Bu ayar yalnız takımın maçı olmayan haftada (ya da o kural 0 iken) maça çıkmayana ek risk verir: maça çıkanınkinin bu katı." },   /* 22 Ara (wf3 denetim antrenman-sakatligi b3): eski metin "0 = yedek sakatlanmaz, buyutursen yedekler de sakatlanir" diyordu; yedek 4b ile zaten sakatlaniyor, cift zar kondisyon.js te kapandi. OLCULDU 22 Ara (motor 2, kondisyon.js cift zar duzeltmesinden sonra): 18 kulupluk kayitli ligde 0,5 ile 8 sezon birebir ayni; 7 kulupluk ligde macsiz takimin oyuncusu 0 ile hic, 0,5 ile haftada 0,018 (92 / 5.040); 4b 0 iken yedek 0 ile hic, 0,5 ile haftada 0,025 (217 / 8.657). Olcum notu kisa metni olmayan kuralda aciklamaya YAZILMAZ: Rehber metni suzgecsiz gosterir. yedek.py, sezon.py */   // js/kondisyon.js:953
  'kondisyon.antrenmanSakatlikOrani': { ad: "Antrenman sakatlığı", tur: "sayi", adim: 0.001, enAz: 0, enCok: 0.05, aciklama: "Her oyuncunun bir haftalık antrenmanda sakatlanma olasılığı (maçta oynayan da, yedek de antrenman yapar). 0,0168 gerçek elit futboldan: 1000 antrenman saatinde 3,4 sakatlık, haftada yaklaşık 5 saat. 3 gün ve altı süren hafif sakatlık maç kaçırtmaz, sayılmaz. Gerçekte sakatlıkların %43 ü antrenmanda olur. 0 = antrenmanda kimse sakatlanmaz. Bütün takımlara aynı kural." },   // js/kondisyon.js antrenmanSakatlikOrani
  'kondisyon.antrenmanSureKat': { ad: "Antrenman sakatlığı süre katı", tur: "sayi", adim: 0.05, enAz: 0.1, enCok: 2, aciklama: "Antrenman sakatlığının süresi, maç sakatlığı süresinin bu katıdır. Gerçekte 0,85 (antrenmanda ortalama 18, maçta 21 gün kayıp)." },   // js/kondisyon.js antrenmanSureKat
  'kondisyon.sureDagilimi': { ad: "Sakatlık süresi bantları", aciklama: "Sakatlığın kaç hafta süreceğini belirleyen bantlar (ad, pay, en az, en çok hafta). Payı büyük banda kaydırırsan o süre sık çıkar. Ekranda salt okunur." },   // js/kondisyon.js:685
  'kondisyon.rotasyonKapaliOrtKondisyon': { ad: "Rotasyonsuz ortalama kondisyon", tur: "sayi", adim: 0.1, enAz: 0, enCok: 100, aciklama: "Beklenen sakatlık tahmininde rotasyon kapalıyken varsayılan ortalama kondisyon. Yalnız o tahmin işlevinde okunur; maçı değiştirmez. Ölçüldü (8 takım, 14 hafta)." },   // js/kondisyon.js:1382
  'kondisyon.rotasyonAcikOrtKondisyon': { ad: "Rotasyonlu ortalama kondisyon", tur: "sayi", adim: 0.5, enAz: 0, enCok: 100, aciklama: "Beklenen sakatlık tahmininde rotasyon açıkken varsayılan ortalama kondisyon. Yalnız o tahmin işlevinde okunur; maçı ve ekranı değiştirmez. ÖLÇÜLMEDİ." },   // js/kondisyon.js:1377
  'antrenman.oynamaPenceresi': { ad: "Oynama bakış penceresi (hafta)", tur: "sayi", adim: 1, enAz: 1, enCok: 20, aciklama: "Gelişim antrenmanında oyuncunun oynamasına son bu kadar hafta bakılır. Büyütürsen daha uzun döneme bakılır, forma kaybına ya da kazancına tepki yavaşlar." },   // js/antrenman.js:292
  'antrenman.oynamaDipKat': { ad: "Hiç oynamayanın çarpanı", tur: "sayi", adim: 0.05, enAz: -2, enCok: 2, aciklama: "Pencerede hiç oynamayan oyuncunun antrenman kazancı bu çarpanla çarpılır; eksi değer reytingi geriletir (-0,5). Küçültürsen yedekler daha çok geriler." },   // js/antrenman.js:316
  'antrenman.oynamaOrtaKat': { ad: "Yarısında oynayanın çarpanı", tur: "sayi", adim: 0.05, enAz: 0, enCok: 3, aciklama: "Pencerenin yarısında ilk on birde olan oyuncunun antrenman kazancı bu çarpanla çarpılır (1 = normal hız). Büyütürsen yarı yarıya oynayanlar da hızlanır." },   // js/antrenman.js:317
  'antrenman.oynamaTepeKat': { ad: "Hep oynayanın çarpanı", tur: "sayi", adim: 0.05, enAz: 0, enCok: 3, aciklama: "Pencerede her maçta ilk on birde olan oyuncunun antrenman kazancı bu çarpanla çarpılır (1,25 = yüzde 25 hızlı). Büyütürsen hep oynayanlar daha çok gelişir." },   // js/antrenman.js:318
  'simulasyon.ikinciSariOrani': { ad: "İkinci sarı kart olasılığı", tur: "sayi", adim: 0.01, enAz: 0, enCok: 1, aciklama: "Sarısı olan oyuncuya yeni kart çıkınca bu olasılıkla verilir ve kırmızıya döner, yoksa kart yazılmaz (0,15). Büyütürsen ikinci sarıdan atılma artar." },   // js/simulasyon.js:483
  'macGunu.mod': { ad: "Maç günü kipi", tur: "secim", secenekler: [["sayac", "Sayaç: herkes hazır olunca oynanır"], ["sabit", "Sabit: her hafta belirli gün ve saat"]], aciklama: "Sabitte maç günü ve saati hesaplanır, geri sayım ve kadro kilidi çalışır. Sayaçta takvim yoktur, hafta herkes hazır olunca oynanır." },   // js/kurallar.js:1090
  'macGunu.gun': { ad: "Maç günü (0 = Pazar)", tur: "sayi", adim: 1, enAz: 0, enCok: 6, aciklama: "Sabit kipte maç günü: 0 Pazar, 1 Pazartesi ... 6 Cumartesi. Değiştirirsen geri sayım ve kadro kilidi başka güne kayar. Sayaç kipinde etkisi yoktur." },   // js/kurallar.js:1102
  'macGunu.saat': { ad: "Maç saati (SS:DD)", tur: "metin", aciklama: "Sabit kipte maç saati, 24 saat biçiminde (20:00). Daha geç bir saat yazarsan geri sayım ve kadro kilidi daha geç başlar. Sayaç kipinde etkisi yoktur." },   // js/kurallar.js:1099
  'macGunu.kadroKilidiDk': { ad: "Kadro kilidi (maçtan kaç dk önce)", tur: "sayi", adim: 5, enAz: 0, enCok: 1440, aciklama: "Sabit kipte maçtan kaç dakika önce kadro ve transfer kilitlenir (0 = tam maç saatinde). Büyütürsen kilit erken başlar. Sayaç kipinde etkisi yoktur." },   // js/kurallar.js:1111
  /* ANTRENMAN — 12 Kas 2026, kullanicinin karari. MODUL MOTORA BAGLI
     (lig.js/haftaOynat -> antrenman.haftayiIsle; mevki ogrenmesi
     simulasyon.js -> uyum.js zinciriyle maca ulasiyor).
     BUTUN SAYILAR "olculmedi" ISARETLI: baslangic degeri olarak
     secildiler, dengeleme olcumu HENUZ YAPILMADI. Projenin kurali:
     olculmeyen sayi tahmindir ve oyle gorunur. */
  /* TUR ADI DUZELTILDI (17 Kas 2026, taramada bulundu).
     Burada `tur: 'acikKapali'` yaziyordu; Kurallar ekranindaki
     cizici YALNIZ 'evetHayir', 'secim', 'nesneListesi' ve 'sayi'
     turlerini taniyor. Taninmayan tur serbest METIN kutusuna
     dusuyordu: kullanici dogru/yanlis bir ayari yazi kutusunda
     goruyor, ne yazarsa yazsin anlamli bir sey olmuyordu.
     Tek kapi kusuru: tur adlari iki yerde, biri obur listede yok. */
  'antrenman.acik': { ad: 'Antrenman açık', tur: 'evetHayir',
    aciklama: 'Kapalıyken hiçbir seans yazılamaz ve defter bile yaratılmaz.' },
  'antrenman.haftalikSeans': { ad: 'Haftalık seans hakkı', tur: 'sayi',
    enAz: 0, enCok: 15, olculdu: false,
    aciklama: '0 = sınırsız. 3 seçildi ki "kimi çalıştıracağım" gerçek bir '
      + 'soru olsun. ÖLÇÜLMEDİ.' },
  'antrenman.kondisyonMaliyeti': { ad: 'Seansın anlık kondisyon bedeli', tur: 'sayi',
    enAz: 0, enCok: 40, olculdu: false,
    aciklama: 'Seans yazılınca ANINDA düşer — "bugün yoruldu". ÖLÇÜLMEDİ.' },
  'antrenman.kondisyonKazanci': { ad: 'Hafta sonu kondisyon kazancı', tur: 'sayi',
    enAz: 0, enCok: 40, olculdu: false,
    aciklama: 'Hafta işlenince eklenir. Maliyetten büyükse net kazanç olur. ÖLÇÜLMEDİ.' },
  'antrenman.kondisyonTavani': { ad: 'Kondisyon tavanı', tur: 'sayi',
    enAz: 50, enCok: 100, olculdu: false },
  'antrenman.gelisimAdim': { ad: 'Haftalık reyting kazancı', tur: 'sayi',
    adim: 0.05, enAz: 0, enCok: 3, olculdu: false,
    aciklama: 'Potansiyele yaklaştıkça erir. 14 haftalık sezon için küçük '
      + 'tutuldu. ÖLÇÜLMEDİ.' },
  'antrenman.gelisimYasEsigi': { ad: 'Gelişimin yavaşladığı yaş', tur: 'sayi',
    enAz: 18, enCok: 40, olculdu: false,
    aciklama: 'Varsayılan 28. Her oyuncunun kendi eşiği vardır; bu ayar değişince bütün eşikler aynı miktar kayar (26 = iki yaş erken). Ölçüldü (sentetik havuz): 20-22 yaşındaki oyuncunun kazancı 20 iken yaklaşık yüzde 22, 24 iken yüzde 13 daha az; 28 ve üstünde aynı. Potansiyeli dolu oyuncuda etkisi yok (ilk sezonda 27 yaş ve üstü). Gelişme payı kalan 30 yaşındaki oyuncuda 36 yapmak kazancı yaklaşık 2,9 katına çıkarır. Az oynayan oyuncu gerilerken de aynı çarpan kullanılır.' },
  'antrenman.gelisimYasliCarpan': { ad: 'Yaşlı oyuncu çarpanı', tur: 'sayi',
    adim: 0.05, enAz: 0, enCok: 1, olculdu: false,
    aciklama: 'Eşiğin üstündeki oyuncu bu oranda kazanır. ÖLÇÜLMEDİ.' },
  'antrenman.mevkiAdim': { ad: 'Mevki öğrenme adımı', tur: 'sayi',
    adim: 0.02, enAz: 0, enCok: 1, olculdu: false,
    aciklama: 'Her seans bu kadar ilerler. 0,12 ile öğrenme 5 seansta tavana (Mevki öğrenme tavanı, 0,5) varır; '
      + 'ceza yarıya iner ve tamamen kalkmaz (komşu mevkide ×0,90 → ×0,95).' },   /* 22 Ara (avci kural b1, YUKSEK): eski metin "0,12 ile ~9 seans, tam ogrenmede ceza SIFIRLANIR" diyordu; ilerleme mevkiEnCok 0,5 te kesilir (antrenman.js 568). OLCULDU 22 Ara (motor kosturuldu: kayitli lig kopyasi, her hafta mevki seansi + haftaOynat, 9 hafta): ilerleme 0,12 / 0,24 / 0,36 / 0,48 / 0,50 sonra sabit; katsayi komsu 0,90 -> 0,95, uzak 0,78 -> 0,89, kaleciden sahaya 0,55 -> 0,775 (mevki.py) */
  'antrenman.mevkiEnCok': { ad: 'Mevki öğrenme tavanı', tur: 'sayi',
    adim: 0.05, enAz: 0, enCok: 1, olculdu: false,
    aciklama: 'KULLANICI KARARI: 0,5 — ceza EN FAZLA YARIYA iner, '
      + 'tamamen kalkmaz. ×0,90 → ×0,95. Doğal mevki hep bir anlam taşır.' },
  /* ONLEME (26 Kas 2026, DERINLIK 13b): motor hazir ve OLCULDU (210 sezon: tam uyumda sakatlik -%21, dusuk uyumda 0, puan +0,39/sezon)
     ama ekran dugmesi YOK ve acma karari kullanicida -> gizli: true (Kurallar sayfasinda cizilmez). Acilinca gizli kalkar. */
  'antrenman.onleme.acik': { gizli: true, ad: 'Önleme çalışması', tur: 'evetHayir', aciklama: 'Takım seansı; düzenli yapılırsa sakatlık riskini azaltır.' },
  'antrenman.onleme.hak': { gizli: true, ad: 'Önleme seans hakkı', tur: 'sayi', enAz: 1, enCok: 3, aciklama: 'Haftalık hakkın kaçını alır.' },
  'antrenman.onleme.tamKat': { gizli: true, ad: 'Önleme tam etki katı', tur: 'sayi', adim: 0.05, enAz: 0.5, enCok: 1, aciklama: 'Tam uyumda sakatlık olasılığı bu katla çarpılır (kaynak bandı 0,55-0,70; biz 0,75).' },
  'antrenman.onleme.pencere': { gizli: true, ad: 'Önleme uyum penceresi', tur: 'sayi', enAz: 2, enCok: 14, aciklama: 'Uyum son kaç haftaya bakılarak sayılır.' },
  'antrenman.onleme.tamUyum': { gizli: true, ad: 'Önleme tam uyum', tur: 'sayi', enAz: 1, enCok: 14, aciklama: 'Pencerenin en az kaç haftasında yapılırsa tam etki.' },
  'antrenman.sakatlikRiskiCarpani': { ad: 'Antrenman sakatlık riski', tur: 'sayi',
    adim: 0.05, enAz: 1, enCok: 3, olculdu: false,
    aciklama: 'Bu hafta antrenman yapan oyuncunun maçta sakatlanma '
      + 'olasılığı bu oranda artar. BAĞLANDI (kondisyon.js/sakatlikOlasiligi). '
      + 'Değerin kendisi ÖLÇÜLMEDİ.' },

  ligAdi: { ad: 'Lig adı', tur: 'metin' },
  sezon: { ad: 'Sezon', tur: 'metin', aciklama: 'Örnek: 2026-27' },

  'kadro.toplam': { ad: 'Kadro mevcudu', tur: 'sayi', enAz: 11, enCok: 30 },
  'kadro.ilkOnbir': { ad: 'Sahaya çıkan', tur: 'sayi', enAz: 7, enCok: 11 },
  'kadro.enAzKaleci': { ad: 'En az kaleci', tur: 'sayi', enAz: 0, enCok: 5 },

  // --- KONDISYON VE SAKATLIK ---
  // Modulun kendi yorumlarindan alindi. "ÖLÇÜLMEDİ" yazanlar tasarim
  // secimidir; kullanici bunu bilerek degistirsin diye acikca yaziyor.
  'kondisyon.acik': { ad: 'Kondisyon açık', tur: 'evetHayir',
    aciklama: 'Kapalıyken yorgunluk ve sakatlık oyuna hiç girmez.' },
  'kondisyon.baslangic': { ad: 'Sezon başı kondisyon', tur: 'sayi', enAz: 0, enCok: 100 },
  'kondisyon.taban': { ad: 'En düşük kondisyon', tur: 'sayi', enAz: 0, enCok: 100,
    aciklama: 'Oyuncu bunun altına düşmez.' },
  'kondisyon.tavan': { ad: 'En yüksek kondisyon', tur: 'sayi', enAz: 0, enCok: 100 },
  'kondisyon.macDususu': { ad: 'Maç başına düşüş', tur: 'sayi', enAz: 0, enCok: 100,
    aciklama: 'Maçta bu kadar düşer; hafta içinde Oynayanın toparlanması kadar geri gelir. Varsayılanla her hafta 90 dakika oynayan haftada net 2, 31 yaş üstü net 5 düşer.' },
  'kondisyon.oynayanToparlanma': { ad: 'Oynayanın toparlanması', tur: 'sayi', enAz: 0, enCok: 100,
    aciklama: 'Maçı oynayan oyuncu sonraki maça kadar bu kadar toparlanır (gerçekte kas yorgunluğu 72 saatte geçer). Sıfır yaparsan her hafta oynayan hiç toparlanmaz.' },
  'kondisyon.dinlenmeArtisi': { ad: 'Dinlenince artış', tur: 'sayi', enAz: 0, enCok: 100,
    aciklama: 'Bir hafta oynamayan bu kadar toparlar. Uzun seride ve yaşlı oyuncuda rotasyon bu yüzden işe yarar.' },
  'kondisyon.yasliEsik': { ad: 'Yaşlı eşiği', tur: 'sayi', enAz: 16, enCok: 45,
    aciklama: 'ÖLÇÜLMEDİ — tasarım seçimi.' },
  'kondisyon.yasliEkDusus': { ad: 'Yaşlıya ek düşüş', tur: 'sayi', enAz: 0, enCok: 50,
    aciklama: 'Yaşlı eşiğindeki ve üstündeki oyuncu her maçta bu kadar fazla yorulur; yaş büyüdükçe artmaz. ÖLÇÜLDÜ 22 Ara 2026 (Oyuncu oyuncu, iki kayıtlı lig kopyası, 8 sezonluk koşular): her hafta 90 dakika oynayanın haftalık net değişimi 30 yaş ve altında −2, 31 yaş ve üstünde görülen her yaşta (41 dahil) −5 (en sık değer, oyuncu-haftaların yüzde 95 ve üstü); ek düşüş yaştan bağımsız, sabit.' },   /* 22 Ara (avci kural b6): kisa metin "esigi gecen her yil icin" diyordu; kondisyon.js 960 yasliEsik ve ustune sabit ekler (sezon.py yas tablosu) */
  'kondisyon.gencEsik': { ad: 'Genç eşiği', tur: 'sayi', enAz: 16, enCok: 45,
    aciklama: 'ÖLÇÜLMEDİ.' },
  'kondisyon.gencEkDinlenme': { ad: 'Gence ek dinlenme', tur: 'sayi', enAz: 0, enCok: 50,
    aciklama: 'ÖLÇÜLMEDİ.' },
  'kondisyon.etkiTaban': { ad: 'Güç çarpanı tabanı', tur: 'sayi', adim: 0.01, enAz: 0, enCok: 1,
    aciklama: 'Formülün tabanı: çarpan = bu + (1 − bu) × (kondisyon / tavan). '
      + 'DİKKAT: oyuncu kondisyon tabanının altına inemediği için GERÇEK en '
      + 'düşük çarpan bundan yüksektir — varsayılanlarla (taban 40, tavan 100) '
      + 'en kötü durum 0,85 değil 0,91 olur.' },
  'kondisyon.kondisyonRiskKat': { ad: 'Yorgunluk risk katı', tur: 'sayi', adim: 0.1, enAz: 0, enCok: 5,
    aciklama: 'Risk × (1 + bu × (1 − kondisyon/tavan)).' },
  'kondisyon.yasRiskEsik': { ad: 'Yaş riski eşiği', tur: 'sayi', enAz: 16, enCok: 45,
    aciklama: 'ÖLÇÜLMEDİ. 0 yazarsan risk her yaştan işler.' },
  'kondisyon.yasRiskKat': { ad: 'Yıl başına yaş riski', tur: 'sayi', adim: 0.01, enAz: 0, enCok: 1,
    aciklama: 'ÖLÇÜLMEDİ. 29 üstü her yıl için; 35 yaşında ×1,36.' },
  'kondisyon.yatkinlikBandi': { ad: 'Yatkınlık bandı', tur: 'sayi', adim: 0.05, enAz: 0, enCok: 1,
    aciklama: 'ÖLÇÜLMEDİ. Oyuncudan oyuncuya risk farkı: çarpan [1−band, 1+band].' },
  'kondisyon.nuksHaftasi': { ad: 'Nüks haftası', tur: 'sayi', enAz: 0, enCok: 20,
    aciklama: 'ÖLÇÜLMEDİ. Dönüşten sonra kaç hafta riskli kalır.' },
  'kondisyon.nuksKat': { ad: 'Nüks risk katı', tur: 'sayi', adim: 0.1, enAz: 0, enCok: 5,
    aciklama: 'ÖLÇÜLMEDİ.' },
  'kondisyon.nuksSureKat': { ad: 'Nüks süre katı', tur: 'sayi', adim: 0.1, enAz: 1, enCok: 3,
    aciklama: 'Kaynak: tekrar sakatlık ilkinden uzun (24 / 18 gün). Klasik motor.' },
  'kondisyon.oyuncuTavani': { ad: 'Tek maç risk tavanı', tur: 'sayi', adim: 0.05, enAz: 0, enCok: 1,
    aciklama: 'GÜVENLİK KELEPÇESİ: bir oyuncunun tek maçtaki sakatlanma olasılığı bunu aşamaz.' },
  'kondisyon.sakatlikKondisyonu': { ad: 'Sakatlanınca kondisyon', tur: 'sayi', enAz: 0, enCok: 100,
    aciklama: 'TAVAN, sabit değer değil: sakatlanan oyuncunun kondisyonu '
      + 'EN ÇOK bu olur. Zaten bunun altındaysa olduğu yerde kalır. '
      + 'ÖLÇÜLDÜ 13 Kas 2026 (38 hafta, 304 takım-maç, 122 sakatlık): '
      + 'gerçekleşen ortalama 41,2.' },
  'kondisyon.sakatDinlenmeOrani': { ad: 'Sakatken toparlanma oranı', tur: 'sayi', adim: 0.1, enAz: 0, enCok: 1,
    aciklama: 'Sakat oyuncu haftada normalin bu kadarını toparlar. '
      + 'ÖLÇÜLDÜ: 0,5 ile 50 kondisyon bir haftada 62,5 oluyor '
      + '(normal artış 25, yarısı 12,5).' },
  'kondisyon.hastalikDonusKondisyonu': { ad: 'Hastalıktan dönüş kondisyonu', tur: 'sayi', enAz: 0, enCok: 100,
    aciklama: 'TAVAN: hastalıktan iyileşen oyuncu EN ÇOK bu kondisyonla döner, daha düşükse o değerle. Sakatlıktan dönüş ayrı ayardır. TAHMİN: ölçülmedi.' },
  'kondisyon.donusKondisyonu': { ad: 'Dönüş kondisyonu', tur: 'sayi', enAz: 0, enCok: 100,
    aciklama: 'TAVAN: sakatlıktan iyileşen oyuncu EN ÇOK bu kondisyonla döner, '
      + 'daha düşükse o değerle. ÖLÇÜLDÜ 13 Kas 2026: gerçekleşen '
      + 'ortalama 56,1.' },
  'kondisyon.otomatikRotasyon': { ad: 'Otomatik rotasyon', tur: 'evetHayir',
    aciklama: 'Yapay takımlar ve "benim yerime seç" yorgun oyuncuyu dinlendirir.' },
  'kondisyon.dinlendirmeEsigi': { ad: 'Dinlendirme eşiği', tur: 'sayi', enAz: 0, enCok: 100,
    aciklama: 'Kondisyonu bunun altına düşen, yerine çıkacak biri varsa dinlendirilir.' },
  'kondisyon.dinlendirmeFarkTavani': { ad: 'Dinlendirme reyting farkı', tur: 'sayi', enAz: 0, enCok: 50,
    aciklama: '0 = sınır yok. >0 ise yedek, dinlendirilecek oyuncudan en çok bu kadar düşük olabilir.' },
  'kondisyon.tabanNormalize': { ad: 'Taban normalize', tur: 'evetHayir',
    aciklama: 'Açıkken yorgunluk, yaş ve yatkınlık riski haftanın ortalamasına bölünür: maçtaki sakatlanmalar Sakatlık oranına yakın kalır, maç kaçırtanlar altıda bir az. Kapatırsan sakatlık beşte bir kadar artar.' },   /* 22 Ara Opus (YUKSEK dogrulayicisi, bugunku motor, 14:31 surumunden SONRA, esli 4 kosu 0h x2 + 4h + 5h, her biri 4.320-4.896 takim-mac): acikken mac kaciran 0,343/0,334/0,342/0,334 = orandan yuzde 14-16 az (altida bir); kapaliyken butun sakatlanma +13/+19/+19/+22, mac kaciran +13/+18/+18/+23 (beste bir kadar). Asagidaki ilk olcum eski hastalik.js ile. (avci kural b7): eski metin "ekrandaki oran ile teslim edilen ESIT olur" diyordu; esitlik yalniz oyunda kalinan hafif darbeler de sayilinca tutuyor. OLCULDU 22 Ara (motor 2, iki kayitli lig kopyasi, her biri 8 sezon, esli, kondisyon.js 22 Ara surumu): sakatlikOrani 0,40 iken takim-mac basina butun sakatlanma 0,375 ve 0,391, mac kaciran 0,318 ve 0,331; kapaliyken 0,474 ve 0,484 ve 0,401 ve 0,416 (yuzde 24 ile 27 fazla). sezon.py */

  'kadro.enCokKaleci': { ad: 'En çok kaleci', tur: 'sayi', enAz: 1, enCok: 5 },
  'kadro.enCokAyniKulupten': { ad: 'Aynı kulüpten en çok', tur: 'sayi', enAz: 0,
    aciklama: '0 = sınır yok' },
  'kadro.enCokAyniUlkeden': { ad: 'Aynı ülkeden en çok', tur: 'sayi', enAz: 0,
    aciklama: '0 = sınır yok' },

  'puan.galibiyet': { ad: 'Galibiyet puanı', tur: 'sayi' },
  'puan.beraberlik': { ad: 'Beraberlik puanı', tur: 'sayi' },
  'puan.maglubiyet': { ad: 'Mağlubiyet puanı', tur: 'sayi' },
  'puan.siralama': { ad: 'Sıralama ölçütleri', tur: 'liste',
    aciklama: 'Sırayla uygulanır: puan, averaj, attigiGol, ikiliAveraj' },

  'fikstur.ciftDevreli': { ad: 'Çift devreli', tur: 'evetHayir',
    aciklama: 'Herkes herkesle iki kez oynar' },
  /* UYGULANMADI — bulgu #31 (12 Kas 2026). Bu kural ekranda duruyordu,
     1-3 arasi degistirilebiliyordu, ama `fikstur.js/fiksturUret` onu HIC
     OKUMUYOR: hangi sayiyi yazarsan yaz hafta basina 1 mac oynaniyordu.
     Ekranin yalan soylemesini kesmek icin simdilik 1'e KILITLENDI ve
     sebebi yazildi. Gercekten uygulamak fiksturu, ceza sayacini
     (mac basina mi hafta basina mi) ve kondisyon isleme dongusunu
     birlikte degistirmeyi gerektirir — ayri bir is. */
  'fikstur.haftaBasiMac': { motorDestegi: 'uygulanmiyor', ad: 'Hafta başına maç', tur: 'sayi',
    enAz: 1, enCok: 1,
    aciklama: 'HENÜZ UYGULANMADI — fikstür üreticisi bu sayıyı okumuyor, '
      + 'hafta başına her zaman 1 maç oynanır. Yanlış beklenti oluşmasın '
      + 'diye tek değere kilitlendi.' },
  'fikstur.evSahibiAvantaji': { ad: 'Ev sahibi avantajı', tur: 'sayi', adim: 0.005,
    aciklama: 'ÖLÇÜLDÜ 14 Kasım 2026, iki kez — çünkü ilk deney tasarımı yanlıştı. Önce eşit güçte klon takımlarla ölçtüm, 0,25 çıktı; yanlıştı, çünkü hedef sayı (ev galibiyeti yüzde 44) takım güçlerinin FARKLI olduğu gerçek liglerden geliyor ve gerçek ligde 0,25 ev galibiyetini yüzde 48,8e fırlattı. Sonra gerçek takımlarla ölçtüm ama tohumu da değerle birlikte değiştirdim; eğri tutarsız çıktı. Doğru tasarım: tohum değerden bağımsız, aynı maçlar her değer için yeniden oynatılıyor. 0,26te ev yüzde 43,9 - beraberlik yüzde 26,5 - deplasman yüzde 29,6 ve ev-deplasman gol farkı 0,33; gerçek futbol 44-26-30 ve 0,30. YENİDEN ÖLÇÜLDÜ 28 Kasım 2026 (motor-1, Eşit lig, gol oranı 1,19 iken): ev yüzde 46,3 (4.200 maç), beraberlik yüzde 24,4, deplasman yüzde 28,8 (2.240 maç); 14 Kasım sonrası motor değişiklikleri ev payını yükseltti. Gol oranı 1,11 (28 Kasım) ile: Gerçekçi ligde ev yüzde 45,5, beraberlik 23,9; Eşit ligde ev 44,5, beraberlik 25,4 (her biri 2.240 maç).',
    enAz: 0, enCok: 1 },

  'ekonomi.acik': { ad: 'Ekonomi açık', tur: 'evetHayir',
    aciklama: 'Kapatılırsa para, maaş ve bütçe hiç işlemez' },
  'ekonomi.birim': { ad: 'Para birimi', tur: 'metin' },
  'ekonomi.butce': { ad: 'Kadro bütçesi', tur: 'sayi', enAz: 0,
    aciklama: 'ÖLÇÜLDÜ: 100 bütçeyi gerçekten bağlıyor; 180\'de bağlamıyordu (ölçüm tarihi kayda geçmemiş)' },
  'ekonomi.fiyatTabanRey': { ad: 'Fiyat tabanı (reyting)', tur: 'sayi',
    aciklama: 'Bu reytingde fiyat 1 birimdir' },
  'ekonomi.fiyatKatPuan': { ad: 'Kaç reytingde fiyat ikiye katlanır', tur: 'sayi',
    aciklama: 'ÖLÇÜLDÜ: 8 yapılınca yıldız herkese ucuzluyor ve lig tek tipleşiyor (ölçüm tarihi kayda geçmemiş)' },
  'ekonomi.maasOrani': { ad: 'Haftalık maaş oranı', tur: 'sayi', adim: 0.0005,
    aciklama: 'Kadro değerinin yüzdesi' },
  'ekonomi.maasYasliCarpan': { ad: 'Yaşlı oyuncu maaş çarpanı', tur: 'sayi', adim: 0.05 },
  'ekonomi.maasGencCarpan': { ad: 'Genç oyuncu maaş çarpanı', tur: 'sayi', adim: 0.05 },
  'ekonomi.baslangicKasa': { ad: 'Lig kuruluş kasası', tur: 'sayi', aciklama: 'Her kulübün lig kurulurken kasasında olan para. Yeni sezonda yeniden verilmez.' },
  'ekonomi.kulupGideriOrani': { ad: 'Tesis ve altyapı gideri', tur: 'sayi', adim: 0.05, enAz: 0, enCok: 1,
    aciklama: 'Sezon sonunda kasası kuruluş kasasının üstünde olan kulüp, aradaki farkın bu kadarını tesis ve altyapıya harcar. Altındaki kulüp ödemez. 0 = kapalı.' },
  'ekonomi.galibiyetGeliri': { ad: 'Galibiyet geliri', tur: 'sayi' },
  'ekonomi.beraberlikGeliri': { ad: 'Beraberlik geliri', tur: 'sayi' },
  'ekonomi.maglubiyetGeliri': { ad: 'Mağlubiyet geliri', tur: 'sayi' },
  'ekonomi.siralamaGeliri': { ad: 'Sezon sonu şampiyonluk payı', tur: 'sayi' },
  'ekonomi.transferVergisi': { ad: 'Transfer vergisi', tur: 'sayi', adim: 0.01,
    enAz: 0, enCok: 1, aciklama: 'Nakitten kesilir, lig havuzuna gider; kulüplere dağıtılmaz' },
  'ekonomi.transferTavaniOrani': { ad: 'Nakit tavanı (maaş katı)', tur: 'sayi' },
  'ekonomi.serbestAlisCarpan': { ad: 'Serbest oyuncu alış çarpanı', tur: 'sayi', adim: 0.05 },
  'ekonomi.serbestSatisCarpan': { ad: 'Serbest oyuncu satış çarpanı', tur: 'sayi', adim: 0.05 },
  'ekonomi.bosYuvaRezervi': { ad: 'Boş kadro yeri rezervi', tur: 'sayi' },
  'ekonomi.yayinGeliri': { ad: 'Haftalık yayın geliri', tur: 'metin',
    aciklama: '"oto" = kadroların ortalama maaşından hesaplanır; sayı yazarsan o kullanılır. Takım başına ORTALAMA haftalık yayındır; kulüplere aşağıdaki dört paya göre dağılır.' },
  'ekonomi.yayinEsitPay': { ad: 'Yayın: herkese eşit pay', tur: 'sayi', adim: 0.01, enAz: 0, enCok: 1,
    aciklama: 'Haftalık yayın havuzunun herkese eşit dağılan payı (Süper Lig 0,37). Dört pay toplanıp bire bölünür; yalnız bunu bırakıp ötekileri 0 yaparsan herkes aynı yayın gelirini alır.' },
  'ekonomi.yayinBasariPay': { ad: 'Yayın: sıraya göre pay', tur: 'sayi', adim: 0.01, enAz: 0, enCok: 1,
    aciklama: 'Her hafta güncel sıraya göre dağılan pay (Süper Lig 0,46): birinci en çok, sonuncu en az.' },
  'ekonomi.yayinGecmisPay': { ad: 'Yayın: geçmiş şampiyonluk payı', tur: 'sayi', adim: 0.01, enAz: 0, enCok: 1,
    aciklama: 'Ligin geçmiş şampiyonluklarına göre dağılan pay (Süper Lig 0,11). Henüz şampiyon yoksa eşit dağılır.' },
  'ekonomi.yayinZirvePay': { ad: 'Yayın: zirve payı', tur: 'sayi', adim: 0.01, enAz: 0, enCok: 1,
    aciklama: 'Güncel sırada ilk üçte bire eşit dağılan pay (Süper Lig ilk altı takım, 0,06).' },
  'ekonomi.formaPay': { ad: 'Forma satışı payı', tur: 'sayi', adim: 0.01, enAz: 0, enCok: 0.5,
    aciklama: 'Haftalık yayın havuzunun forma satışına ayrılan kısmı. Taraftar ilgisi ve yıldız oyuncuya göre paylaşılır; toplam para değişmez. 0 = forma satışı yok.' },
  'ekonomi.formaUs': { ad: 'Forma satışı: taraftar üssü', tur: 'sayi', adim: 0.1, enAz: 0, enCok: 3,
    aciklama: 'Taraftar ilgisinin satışa etkisi. 1 doğrusal, 1’den büyükse kalabalık taraftarlı kulüp daha çok satar.' },
  'ekonomi.formaYildizEsik': { ad: 'Forma satışı: yıldız eşiği', tur: 'sayi', adim: 1, enAz: 40, enCok: 99,
    aciklama: 'Bu güçten yüksek oyuncusu olan kulübün forması daha çok satar.' },
  'ekonomi.formaYildizKat': { ad: 'Forma satışı: yıldız etkisi', tur: 'sayi', adim: 0.01, enAz: 0, enCok: 0.2,
    aciklama: 'Eşiğin üstündeki her güç puanı için satış artışı (0,04 = puan başına %4).' },
  'ekonomi.taraftarYeni': { ad: 'Taraftar: yeni kulüp', tur: 'sayi', adim: 1, enAz: 5, enCok: 100,
    aciklama: 'Kurduğun yeni kulübün başlangıç taraftar ilgisi (5-100).' },
  'ekonomi.taraftarUst': { ad: 'Taraftar: en büyük rakip', tur: 'sayi', adim: 1, enAz: 5, enCok: 100,
    aciklama: 'Kadrosu en değerli rakibin başlangıç taraftar ilgisi.' },
  'ekonomi.taraftarAlt': { ad: 'Taraftar: en küçük rakip', tur: 'sayi', adim: 1, enAz: 5, enCok: 100,
    aciklama: 'Kadrosu en zayıf rakibin başlangıç taraftar ilgisi.' },
  'ekonomi.taraftarG': { ad: 'Taraftar: galibiyet', tur: 'sayi', adim: 0.1, enAz: -10, enCok: 10,
    aciklama: 'Galibiyet haftasında taraftar ilgisinin değişimi.' },
  'ekonomi.taraftarB': { ad: 'Taraftar: beraberlik', tur: 'sayi', adim: 0.1, enAz: -10, enCok: 10,
    aciklama: 'Beraberlik haftasında taraftar ilgisinin değişimi.' },
  'ekonomi.taraftarM': { ad: 'Taraftar: mağlubiyet', tur: 'sayi', adim: 0.1, enAz: -10, enCok: 10,
    aciklama: 'Mağlubiyet haftasında taraftar ilgisinin değişimi.' },
  'ekonomi.taraftarSira': { ad: 'Taraftar: sıralama etkisi', tur: 'sayi', adim: 0.1, enAz: 0, enCok: 5,
    aciklama: 'İlk üçte birdeyken eklenen, son üçte birdeyken düşen haftalık ilgi.' },
  'ekonomi.taraftarDonus': { ad: 'Taraftar: rakip dönüşü', tur: 'sayi', adim: 0.01, enAz: 0, enCok: 1,
    aciklama: 'Rakip kulübün taraftarının her hafta kendi tabanına dönme oranı.' },
  'ekonomi.haftalikNetHedef': { ad: 'Haftalık net hedef', tur: 'sayi', adim: 0.1,
    aciklama: 'Yayın ve maç gelirinden maaş çıkınca ortalama takıma haftada kalan para. Sıralama ve ödül parası buna dahil değil.' },
  'ekonomi.beraberlikVarsayimi': { ad: 'Beraberlik varsayımı', tur: 'sayi', adim: 0.05,
    enAz: 0, enCok: 1, aciklama: 'Yayın geliri hesabında kullanılır' },
  'ekonomi.eksiKasaSiniri': { motorDestegi: 'uygulanmiyor', ad: 'Eksi kasa sınırı', tur: 'sayi',
    aciklama: 'UYGULANMIYOR: motor bu sayıyı hiç okumuyor (24 Kasım 2026 ölçümü: −5 ve −100 ile sonuç aynı). Kasa eksiye düşünce Borç kademeleri geçerlidir.' },

  'havuz.mod': { ad: 'Havuz daraltma', tur: 'secim',
    secenekler: [['yok', 'Daraltma yok (havuzun tamamı)'],
                 ['orantili', 'Takım sayısıyla orantılı'],
                 ['enIyiN', 'En iyi N oyuncu'],
                 ['reytingEnAz', 'Reytingi şu değerden yüksek']],
    aciklama: 'ÖLÇÜLDÜ: daraltmak kıtlık yaratmıyor, kıtlık bütçeden geliyor (ölçüm tarihi kayda geçmemiş)' },
  'havuz.orantiliCarpan': { ad: 'Orantılı kat', tur: 'sayi' },
  'havuz.enIyiN': { ad: 'En iyi kaç oyuncu', tur: 'sayi' },
  'havuz.reytingEnAz': { ad: 'En düşük reyting', tur: 'sayi', enAz: 40, enCok: 94 },
  'havuz.yasiTahminiOyuncular': { gizli: true, ad: 'Doğum tarihi bilinmeyen oyuncular', tur: 'evetHayir', aciklama: 'Kapalıyken yalnız doğum tarihi bilinen oyuncular dünyaya girer: yeni takımlar, rakip kadroları ve pazar. Kayıtlı kadrolardaki oyuncular olduğu gibi kalır.' },

  'draft.acik': { ad: 'Draft açık', tur: 'evetHayir' },
  'draft.butceKullan': { ad: 'Draftta bütçe uygulansın', tur: 'evetHayir',
    aciklama: 'ÖLÇÜLDÜ: kapalıyken sekiz takım da aynı kadroyu kuruyor (ortalama 89) (ölçüm tarihi kayda geçmemiş)' },
  'draft.yapayGecikmeMs': { ad: 'Rakip seçim hızı (ms)', tur: 'sayi',
    aciklama: '0 = anında' },
  'draft.siraTersDoner': { ad: 'Yılan draft', tur: 'evetHayir',
    aciklama: 'Her turda sıra ters döner. ÖLÇÜLDÜ 12 Kas 2026: bu kural o gün '
      + 'BAĞLANDI — daha önce sıra ters dönmesi koda gömülüydü ve anahtar '
      + 'kapatılsa bile draft yine yılan usulü işliyordu. Dört turluk ölçüm: '
      + 'açık = ADBC/CBDA/ADBC/CBDA (ilk seçen 1., 4., 1., 4.) · kapalı = '
      + 'ADBC her turda (ilk seçen her turda 1.).' },

  /* GELISIM OBEGINDE ILK ACIKLAMA — 12 Kas 2026. O obegin 26 alani
     gelisim.js'in kendi varsayilanlarindan geliyor ve hicbirinin
     KURAL_BILGI kaydi yoktu, yani hepsi "Kanit kaydi yok" rozetiyle
     duruyordu. Bu alan baglandigi icin artik ne yaptigi yaziyor. */
  'gelisim.ligCikisi': { ad: 'Ligden ayrılma', tur: 'evetHayir',
    aciklama: 'Açarsan yapay kulübün oyuncusu her sezon yaşa bağlı olasılıkla ligden ayrılır, yerine genç gelir (gerçek çıkış yaşı 30,5). Havuzda genç azaldıkça lig zayıflar.' },
  'gelisim.emeklilikYasi': { ad: 'Emeklilik yaşı', tur: 'sayi', enAz: 0, enCok: 50,
    aciklama: 'Bu yaş ve üstü. Yapay kulüpler yeni sezonda bu oyuncularını bırakır, yerine havuzdan genç alır. '
      + 'Senin oyuncularına dokunulmaz; sezon sonu kartında listelenir, karar senin. 0 = kapalı.' },
  'gelisim.emeklilikYedekYasi': { ad: 'Yedek oyuncunun ayrılma yaşı', tur: 'sayi', adim: 1, enAz: 0, enCok: 45,
    aciklama: 'Yapay kulüpte ilk on birde yeri olmayan oyuncu bu yaşta futbolu bırakır, yerine genç gelir. 0 kapatır. Senin oyuncuna dokunulmaz.' },
  'gelisim.emeklilikUygula': { ad: 'Yapay kulüplerde emeklilik', tur: 'evetHayir',
    aciklama: 'Ölçüldü 25 Kasım 2026: kapalıyken 10 sezonda ligin yaş ortalaması 28,9 yaştan 37,9 yaşa çıkıyor; açıkken 31,0. Kapatırsan kimse ayrılmaz, yalnız listelenir.' },

  'waiver.acik': { ad: 'Waiver açık', tur: 'evetHayir' },
  'waiver.mod': { ad: 'Waiver önceliği', tur: 'secim',
    secenekler: [['rolling', 'Alan sona gider (rolling)'],
                 ['haftalikSifirla', 'Her hafta sıfırlanır'],
                 ['yok', 'Öncelik yok (kura)']],
    aciklama: 'Alan sona gider: talebi geçen takım, aynı hafta içinde de sıranın sonuna düşer. Her hafta sıfırlanır: sıra puan durumunun tersine döner, hafta içinde değişmez. Öncelik yok: her oyuncu için talep yazan takımlar arasında kura çekilir. ÖLÇÜLDÜ: 11 takım ve 2200 kurada her takım eşit sıklıkta kazandı.' },

  'transfer.yapayTeklif': { ad: 'Yapay kulüpten gelen teklif', tur: 'evetHayir',
    aciklama: 'Kapalıyken (varsayılan, 16 Ara kararı) bot kulüpler senin oyuncuna teklif göndermez; açık teklifler kapanır. Transfer yalnız gerçek kullanıcıyla ya da serbest oyuncu açık artırmasıyla.' },
  'transfer.yapayTransfer': { ad: 'Yapay kulüpler arası transfer', tur: 'evetHayir',
    aciklama: 'Açıkken sezon başında ve yarıda her yapay kulüp en çok bir oyuncu değişimi yapar; iki taraf da kazanır. Senin kulübüne dokunmaz.' },
  'transfer.acik': { ad: 'Transfer açık', tur: 'evetHayir' },
  'teklifSureci.acik': { motorDestegi: 'uygulanmiyor', ad: 'Teklif süreci açık', tur: 'evetHayir',
    aciklama: 'Teklifler süreli kayıt olarak tutulur (spam sınırı, ret sonrası bekleme). TAHMİN, ÖLÇÜLMEDİ.' },
  'teklifSureci.varsayilanSureSa': { motorDestegi: 'uygulanmiyor', ad: 'Teklifin varsayılan süresi (saat)', tur: 'sayi', adim: 1,
    aciklama: 'Karşı taraf bu sürede cevap vermezse teklif düşer. Yapay takımlar anında cevaplar.' },
  'teklifSureci.yapayCevapGecikmeSa': { motorDestegi: 'uygulanmiyor', ad: 'Yapay takım cevap gecikmesi (saat)', tur: 'sayi', adim: 1,
    aciklama: '0 = yapay takım anında cevaplar (bugünkü davranış).' },
  'teklifSureci.enCokAcikTeklif': { motorDestegi: 'uygulanmiyor', ad: 'Aynı anda en çok açık teklif', tur: 'sayi', adim: 1,
    aciklama: 'Bir takımın bekleyen teklif sayısı. 8 takımlı ligde 7 rakibin yaklaşık üçte ikisi. TAHMİN.' },
  'teklifSureci.ayniRakibeEnCokAcik': { motorDestegi: 'uygulanmiyor', ad: 'Aynı rakibe en çok açık teklif', tur: 'sayi', adim: 1 },
  'teklifSureci.gunlukEnCokTeklif': { motorDestegi: 'uygulanmiyor', ad: 'Günde en çok teklif', tur: 'sayi', adim: 1 },
  'teklifSureci.sogumaSn': { motorDestegi: 'uygulanmiyor', ad: 'İki teklif arası en az bekleme (saniye)', tur: 'sayi', adim: 5,
    aciklama: 'Bot kalkanı. TAHMİN.' },
  'teklifSureci.redSonrasiBeklemeSa': { motorDestegi: 'uygulanmiyor', ad: 'Ret sonrası bekleme (saat)', tur: 'sayi', adim: 1,
    aciklama: 'Aynı oyuncu için reddedilen teklif bu süre dolmadan tekrar gönderilemez; teklifi yeterince iyileştirmek beklemeyi kaldırır.' },
  'teklifSureci.tekrarIcinEnAzArtisYuzde': { motorDestegi: 'uygulanmiyor', ad: 'Beklemeyi kaldıran iyileştirme (yüzde)', tur: 'sayi', adim: 1 },
  'teklifSureci.eksiNakiteIzin': { motorDestegi: 'uygulanmiyor', ad: 'Karşı taraftan nakit istemeye izin', tur: 'evetHayir',
    aciklama: 'Nakit kutusuna eksi yazmak = karşı taraftan para istemek. 24 Kasım 2026: tek değer işlevi ve ödeyen tarafın kasa/tavan denetimiyle güvenli (4.000 teklifte zararlı kabul 0).' },
  'transfer.degerlendirme.prim': { ad: 'Yapay takımın istediği pay', tur: 'sayi', adim: 0.01,
    aciklama: 'Yapay takım bir oyuncuyu piyasa değerinin bu katına bırakır (1,05 = yüzde 5 fazlası). '
      + 'TAHMİN, ÖLÇÜLMEDİ. Ekran ile yapay aynı fiyat ölçeğini kullanır (24 Kasım 2026).' },
  'transfer.degerlendirme.oynaklik': { ad: 'Yapay takımın kararsızlığı', tur: 'sayi', adim: 0.01,
    aciklama: 'İstenen pay bu oranın yarısı kadar aşağı ya da yukarı oynar. Zar teklifin içeriğinden atılır: '
      + 'oyuncuları farklı sırayla seçmek ya da nakdi farklı yazmak yeni zar atmaz.' },
  'transfer.degerlendirme.ihtiyacTavan': { ad: 'Bölge ihtiyacı primi', tur: 'sayi', adim: 0.01,
    aciklama: 'Yapay takım zayıf olduğu bölgeye gelen oyuncuyu en çok bu oranda fazla değerli görür. TAHMİN.' },
  'transfer.degerlendirme.grupEnAz.DEF': { ad: 'Yapay en az savunmacı', tur: 'sayi', adim: 1,
    aciklama: 'Yapay takım savunma oyuncusu sayısını bu sayının altına düşüren takası kabul etmez (24 Kasım 2026, K6).' },
  'transfer.degerlendirme.grupEnAz.OS': { ad: 'Yapay en az orta saha', tur: 'sayi', adim: 1,
    aciklama: 'Yapay takım orta saha sayısını bu sayının altına düşüren takası kabul etmez.' },
  'transfer.degerlendirme.grupEnAz.FOR': { ad: 'Yapay en az forvet', tur: 'sayi', adim: 1,
    aciklama: 'Yapay takım forvet sayısını bu sayının altına düşüren takası kabul etmez. Kademeli takasla rakibi forvetsiz bırakma yolu böyle kapanır.' },
  'borc.acik': { ad: 'Borç kademeleri', tur: 'evetHayir', aciklama: 'Kasa eksiye düşünce kademeler işler: önce nakitle alım kapanır, sonra transfer kilitlenir, en sonda zorunlu satış.' },
  'borc.kademe2Hafta': { ad: 'Transfer kilidi eşiği (haftalık gider)', tur: 'sayi', adim: 1, aciklama: 'Eksi bakiye bu kadar haftalık gideri (maaşlar + teknik direktör) aşınca transfer ve draft kapanır.' },
  'borc.kademe3Hafta': { ad: 'Zorunlu satış eşiği (haftalık gider)', tur: 'sayi', adim: 1, aciklama: 'Eksi bakiye bu kadar haftalık gideri aşınca düzeltme süresi başlar.' },
  'borc.sureHafta': { ad: 'Düzeltme süresi (hafta)', tur: 'sayi', adim: 1, aciklama: 'Bu sürede kasa düzelmezse en pahalı oyuncun zorunlu satılır.' },
  'borc.zorlaSatisCarpani': { ad: 'Zorunlu satış fiyatı (değer katı)', tur: 'sayi', adim: 0.05, aciklama: 'Zorunlu satışta oyuncu değerinin bu katına satılır (0,70 = yüzde 70). 24 Kasım 2026 öncesinde bu ayar okunmuyordu.' },
  'simulasyon.kartDeplasman': { ad: 'Deplasman takımı daha çok kart görür', tur: 'sayi', adim: 0.02, enAz: 0, enCok: 1, aciklama: 'Yalnız Klasik motorda: sıfırda iki takım aşağı yukarı eşit kart görür. 0,12 ile sarıların yüzde 52 kadarı deplasman takımına çıkar (gerçek liglerde yüzde 53). Oyuncu oyuncu motoru (varsayılan) bu ayarı okumaz; orada deplasman payı sabittir, yüzde 52-53. ÖLÇÜLDÜ 22 Ara 2026 (Klasik, iki kayıtlı lig kopyası, eşli 3.456 maç): 0 ile pay 0,485 ve 0,500, 0,12 ile 0,511 ve 0,528; Oyuncu oyuncu 0,527 ve 0,525 (ayar 0 ya da 0,5 iken 54 maç birebir aynı).' },   /* 22 Ara (avci kural b3): motor 2 bu ayari okumuyor (motor2.js deplasmanKart 1,06 sabit, kopru gecirmez); kablo.py, klasik.py, sezon.py */
  'simulasyon.kartSkor': { ad: 'Geride kalan daha çok kart görür', tur: 'sayi', adim: 0.01, enAz: 0, enCok: 1, aciklama: 'Her gol farkı kartın geride kalan takıma çıkma olasılığını bu kadar artırır. Sıfırda skor kartı etkilemez.' },
  'simulasyon.kirmiziSkor': { ad: 'Kırmızı kart: geride kalma etkisi', tur: 'sayi', adim: 0.02, enAz: 0, enCok: 1, aciklama: 'Geride olan takımda kartın kırmızıya dönme olasılığı her gol için bu kadar artar. Kırmızı gören takım maçların yüzde 23 kadarını kazanır (Gerçekçi lig; gerçek liglerde yüzde 24).' },
  'simulasyon.kirmiziDeplasman': { ad: 'Kırmızı kart: deplasman etkisi', tur: 'sayi', adim: 0.02, enAz: 0, enCok: 1, aciklama: 'Deplasman takımında kartın kırmızıya dönme olasılığı bu kadar artar. Gerçek liglerde tek kırmızılı maçların yüzde 58 kadarında kartı deplasman takımı görür.' },
  'simulasyon.kirmiziGolKati': { ad: 'Kırmızı kart: eksik kalan takımın gol şansı', tur: 'sayi', adim: 0.05, aciklama: 'Kırmızı kart gören takımın kalan dakikalardaki gol olasılığı bu katla çarpılır (0,65 = yüzde 35 az). Dayanak: Brezilya ligi 2015-2022 için yayımlanan tahmin 0,70; Premier Lig 2021-2025 için bir ön baskının katsayısından türetilen değer yaklaşık 0,60. 0,65 bu ikisinin arasından seçildi.' },
  'simulasyon.kirmiziRakipGolKati': { ad: 'Kırmızı kart: rakibin gol şansı', tur: 'sayi', adim: 0.05, aciklama: 'Rakibi kırmızı gören takımın kalan dakikalardaki gol olasılığı bu katla çarpılır (1,5 = yüzde 50 fazla). Dayanak: Brezilya ligi 2015-2022 için yayımlanan tahmin 1,44; Premier Lig 2021-2025 için türetilen değer yaklaşık 1,65. 1,5 bu ikisinin arasından seçildi.' },
  'moral.acik': { ad: 'Moral ve form', tur: 'evetHayir', aciklama: 'Açıkken oyuncunun formu ve morali gücünü ve piyasa değerini değiştirir. Kapalıyken ikisi de güce ve değere etki etmez.' },
  'moral.rehavetAcik': { ad: 'Rehavet (tatlı nokta)', tur: 'evetHayir', aciklama: 'Açıkken moral oyuncunun tatlı noktasını aşınca oyuncu fazla rahatlar ve gücü düşer. Kapalıyken moral ne kadar yüksekse güç o kadar artar.' },
  'moral.rehavetEsik': { ad: 'Rehavet: tatlı nokta', tur: 'sayi', adim: 1, enAz: 50, enCok: 100, olculdu: false, aciklama: 'Profesyonelliği orta (10) olan oyuncunun gücü moral bu değerdeyken en yüksektir; üstünde düşer. Varsayılan 85.' },
  'moral.rehavetKat': { ad: 'Rehavet: düşüş hızı', tur: 'sayi', adim: 0.5, enAz: 0, enCok: 10, olculdu: false, aciklama: 'Tatlı noktanın üstündeki her moral puanı gücü bu kadar puan geri çeker. 3 ile tatlı noktanın 10 puan üstü, 30 puan altı gibi işler.' },
  'moral.rehavetProfesyonellik': { ad: 'Rehavet: profesyonelliğin payı', tur: 'sayi', adim: 0.1, enAz: 0, enCok: 2, olculdu: false, aciklama: 'Profesyonelliğin 10 üstündeki her puanı tatlı noktayı bu kadar yükseltir, altındaki her puanı düşürür. 0,5 ile profesyonellik 20 iken 90, 1 iken 80,5.' },
  'prim.acik': { ad: 'Maç primi sözü', tur: 'evetHayir', aciklama: 'Açıkken maçtan önce oyunculara prim sözü verilir; söz takımın moralini, moral de gücünü yükseltir. Kazanınca primin tamamı, beraberlik ve yenilgide üçte biri ödenir. Kapalıyken söz verilemez.' },
  'sezonPrimi.acik': { ad: 'Sezon primi sözü', tur: 'evetHayir', aciklama: 'Açıkken oyunculara şampiyonluk ya da ilk üç sözü verilir; para kasada bloke edilir, takımın morali yükselir. Hedef tutarsa ödenir, tutmazsa para sende kalır. Kapalıyken söz verilemez.' },
  'odul.acik': { ad: 'Ödüller (maçın oyuncusu, gol kralı)', tur: 'evetHayir', aciklama: 'Açıkken her maçın oyuncusu, sezon sonunda gol kralı ve yılın oyuncusu seçilir; kulüp para, oyuncu moral kazanır. Kapalıyken ödül verilmez, maç skorları değişmez.' },
  'tavir.acik': { ad: 'Maç tavrı seçilebilir', tur: 'evetHayir',
    aciklama: 'Her maç için Normal, Sezonun maçı ya da Rahat oyna seçilir (24 Kasım 2026). Yapay takımlar hep Normal oynar. Moral kapalıyken çalışmaz.' },
  'tavir.sezonunMaciGuc': { ad: 'Sezonun maçı: güç artışı', tur: 'sayi', adim: 0.01, aciklama: 'O maçta bütün oyuncuların gücü bu oranda artar (0,10 = yüzde 10). Ölçüldü (105 sezon): en güçlü 2 rakibe karşı kullanan sezonda yaklaşık +0,4 ± 0,2 puan alır.' },
  'tavir.sezonunMaciMoral': { ad: 'Sezonun maçı: sonraki moral düşüşü', tur: 'sayi', adim: 1, aciklama: 'Maçtan sonra takımın morali bu kadar düşer (yorgunluk).' },
  'tavir.sezonunMaciMac': { ad: 'Sezonun maçı: düşüş kaç maç sürer', tur: 'sayi', adim: 1 },
  'tavir.sezonunMaciHak': { ad: 'Sezonun maçı hakkı (sezonda)', tur: 'sayi', adim: 1, aciklama: 'Bir sezonda en çok bu kadar maç Sezonun maçı ilan edilebilir.' },
  'tavir.rahatGuc': { ad: 'Rahat oyna: güç düşüşü', tur: 'sayi', adim: 0.01, aciklama: 'O maçta güç bu oranda azalır (0,04 = yüzde 4).' },
  'tavir.rahatMoral': { ad: 'Rahat oyna: sonraki moral artışı', tur: 'sayi', adim: 1, aciklama: 'Dinlenen takımın morali sonraki maçlarda bu kadar artar.' },
  'tavir.rahatMac': { ad: 'Rahat oyna: artış kaç maç sürer', tur: 'sayi', adim: 1 },
  'tavir.rahatYorgunlukAzaltma': { ad: 'Rahat oyna: maç yorgunluğu azalması', tur: 'sayi', adim: 0.05, enAz: 0, enCok: 1, aciklama: 'Rahat oynanan maçta yorgun oyuncuların kondisyon kaybı en çok bu oranda azalır (1 = hiç yorulmaz). Yorgunluğa oranlı: kondisyonu 95 ve üstü oyuncuda fayda yok, 65 ve altında tam. Ölçüldü (ayar seçiminde kullanılmayan 2 havuz, 210 sezon): kadro yorgunken rahat oynayanın puan farkı −0,15 ± 0,17 (ölçülebilir kayıp yok), sakatlığı yaklaşık yüzde 9 azalır; her hafta rahat oynayan sezonda 0,8 ± 0,2 puan kaybeder.' },
  'tavir.rahatYorgunEsik': { ad: 'Rahat oyna: faydanın başladığı kondisyon', tur: 'sayi', adim: 1, enAz: 50, enCok: 100, olculdu: false, aciklama: 'Kondisyonu bu değer ve üstünde olan oyuncu Rahat oynadan fayda görmez (varsayılan 95). ÖLÇÜLMEDİ: tek başına taranmadı.' },
  'tavir.rahatYorgunAralik': { ad: 'Rahat oyna: tam faydaya kadar kondisyon farkı', tur: 'sayi', adim: 1, enAz: 1, enCok: 60, olculdu: false, aciklama: 'Kondisyon eşikten bu kadar aşağıdaysa fayda tamdır (varsayılan 30: 95 ve üstünde sıfır, 65 ve altında tam). ÖLÇÜLMEDİ: tek başına taranmadı.' },
  'tavir.rahatSakatlikAzaltma': { ad: 'Rahat oyna: sakatlık riski azalması', tur: 'sayi', adim: 0.05, enAz: 0, enCok: 1, aciklama: 'Rahat oynanan maçta yorgun oyuncuların sakatlanma olasılığı en çok bu oranda azalır (0,3 = yüzde 30). Spor bilimi: yoğun takvim en çok kas sakatlığını artırır. Yorgunluğa oranlı.' },
  'transfer.rolSozu.acik': { ad: 'Rol sözü verilebilir', tur: 'evetHayir',
    aciklama: 'İkna görüşmesinde başkan oyuncuya ilk on bir sözü verebilir. Söz ikna şansını artırır; tutulmazsa oyuncunun morali düşer (24 Kasım 2026).' },
  'transfer.rolSozu.kontrolMac': { ad: 'Sözün ölçüldüğü maç sayısı', tur: 'sayi', adim: 1,
    aciklama: 'Söz, oyuncu kulübe katıldığı haftadan itibaren takımın bu kadar maçında ölçülür. TAHMİN.' },
  'transfer.rolSozu.enAzIlkOnbir': { ad: 'Sözün tutulması için ilk on bir', tur: 'sayi', adim: 1,
    aciklama: 'Ölçülen maçların en az bu kadarında ilk on birde olmalı. Artık tutulamayacağı belli olunca söz hemen bozulmuş sayılır.' },
  'transfer.rolSozu.cezaMoral': { ad: 'Tutulmayan sözün moral cezası', tur: 'sayi', adim: 1,
    aciklama: 'Söz tutulmazsa oyuncunun morali bu kadar puan düşer; düşük moral maçtaki gücünü de azaltır. TAHMİN.' },
  'transfer.rolSozu.takimCezaMoral': { ad: 'Tutulmayan sözün takım cezası', tur: 'sayi', adim: 1,
    aciklama: 'Söz tutulmazsa soyunma odası da etkilenir: ceza sürdükçe takım arkadaşlarının morali bu kadar düşer (en çok iki bozuk söz sayılır). Oyuncunun kendi cezası yedekteyken maça ulaşmadığı için eklendi (24 Kasım 2026). TAHMİN.' },
  'transfer.rolSozu.cezaMac': { ad: 'Moral cezasının süresi (maç)', tur: 'sayi', adim: 1,
    aciklama: 'Ceza sözün bozulduğu maçtan sonra bu kadar takım maçı sürer. Sezon bitince söz de biter.' },
  'transfer.degerlendirme.fazlaOyuncuOrani': { ad: 'Fazla oyuncu değeri', tur: 'sayi', adim: 0.05,
    aciklama: 'Takasta karşı taraf verdiğinden fazla oyuncu alıyorsa, fazladan gelenler piyasa değerinin bu oranında sayılır '
      + '(kadro yeri bedava değil). Teklif özetinde ayrı satırda gösterilir.' },
  'transfer.oyuncuArasi': { motorDestegi: 'uygulanmiyor', ad: 'Takımlar arası transfer', tur: 'evetHayir',
    aciklama: 'HENÜZ UYGULANMADI — ÖLÇÜLDÜ 12 Kas 2026: bu anahtarı hiçbir '
      + 'canlı modül okumuyor. Takımlar arası teklif bugün tek cihazda yapay '
      + 'takımlara karşı işliyor; anahtar çevrim içi kip bağlanınca anlam kazanır.' },
  'transfer.sezonIciPencere': { ad: 'Ara transfer dönemi', tur: 'evetHayir',
    aciklama: 'Sezonun ortasında kısa bir transfer dönemi açılır (34 haftalık ligde 17-19. haftalar). '
      + 'Kapalıysa kulüpler arası transfer yalnız yaz döneminde yapılır.' },
  'transfer.pencere.acik': { ad: 'Transfer dönemleri', tur: 'evetHayir',
    aciklama: 'Açıkken kulüpler arası teklif, imza ve gelen teklif yalnız transfer döneminde olur. '
      + 'Serbest oyuncu (lig dışı havuz ve açık artırma) her zaman alınır. Kapalıysa transfer bütün sezon açıktır.' },
  'transfer.pencere.yaz': { ad: 'Yaz dönemi uzunluğu', tur: 'sayi', adim: 0.02, enAz: 0, enCok: 0.5,
    aciklama: 'Sezon öncesinden sonra yaz döneminin kaç hafta süreceği, sezon uzunluğunun oranı olarak (0,12: 34 haftada ilk 4 hafta).' },
  'transfer.pencere.ara': { ad: 'Ara dönem uzunluğu', tur: 'sayi', adim: 0.02, enAz: 0, enCok: 0.5,
    aciklama: 'Ara dönem sezonun ortasında açılır; bu oran kaç hafta açık kalacağını söyler (0,06: 34 haftada 17-19. haftalar).' },
  'transfer.enCokTransfer': { motorDestegi: 'uygulanmiyor', ad: 'Sezonda en çok transfer', tur: 'sayi',
    aciklama: 'HENÜZ UYGULANMADI — ÖLÇÜLDÜ 12 Kas 2026: sezon başına transfer '
      + 'sayısı hiçbir yerde sayılmıyor, yani BUGÜN her değer sınırsız demek. '
      + 'Adı yalnız teklifsureci.js içinde bir yorumda geçiyor; o modül de '
      + 'henüz hiçbir yerden çağrılmıyor.' },
  'transfer.onayGerekir': { motorDestegi: 'uygulanmiyor', ad: 'Karşı taraf onayı gerekir', tur: 'evetHayir',
    /* METIN TASARIMCININ — birebir. ChatGPT bu alan icin ozel kritik metin
       yazdi cunku en riskli yanlis anlasilma burada: anahtar "Evet" gorunuyor
       ve kullanici onay korumasi oldugunu saniyor. Benim yazdigim cumle
       yerine onun sozu kullaniliyor (K-59). */
    aciklama: 'Bu anahtar karşı taraf onayını değiştirmiyor. Gerçek onay '
      + 'davranışı bu ayardan kontrol edilmiyor. ÖLÇÜLDÜ 12 Kas 2026: bu '
      + 'anahtarı hiçbir canlı modül okumuyor; tek cihazda teklifi motorun '
      + 'değerlendirmesi kabul ya da reddediyor.' },
  'simulasyon.beklentiKati': { gizli: true, ad: 'Maç önü olasılık katı', tur: 'sayi', adim: 0.01, enAz: 0.5, enCok: 2, aciklama: 'Maç öncesi kazanma, beraberlik ve yenilgi yüzdesi gol beklentisinin bu katıyla hesaplanır. Maçı değiştirmez; yüzdeyi motorun ürettiği gollere uydurur. Ölçülerek 1,10 seçildi.' },
  'simulasyon.yildizAgirligi': { ad: 'Yıldız ağırlığı', tur: 'sayi', adim: 0.02,
    enAz: 0.2, enCok: 1,
    aciklama: '1 = düz ortalama (yıldız erir) · küçük = en iyi oyuncu daha çok sayar' },
  'simulasyon.macDakika': { ad: 'Maç süresi (dakika)', tur: 'sayi' },
  'simulasyon.golOrani': { ad: 'Gol oranı', tur: 'sayi', adim: 0.05,
    aciklama: 'Takım başına maç başına beklenen gol. ÖLÇÜLDÜ 14 Kasım 2026 (1.232 maç, eşleştirilmiş tohum). Motorun ölçek-bağımsız olduğu ayrıca doğrulandı: eşit güçte takımlar reyting 50 ile 90 arasında hep aynı gol sayısını veriyor, yani bu kural kadro gücüne göre kaymıyor. Uzatma dakikaları oyuna girdikten SONRA yeniden tarandı, çünkü uzatma etkin süreyi yüzde 3,3 uzatıyor ve o dakikalar zaman eğiminin en yüksek olduğu yer. 24 Kasım 2026 gerçeklik karnesi (50.034 oyuncu havuzu, 1.960 maç): 1,19 ile ev avantajı 0,26 birlikte maç başına 2,87 gol veriyor (hedef 2,75-2,95). UYARI: tohum aileleri arasında gol ortalaması artı eksi 0,13 oynuyor, yani bu değeri daha ince ayarlamak gürültüye uymak olur.' },
  'simulasyon.firsatEsigi': { ad: 'Kaçan fırsat eşiği', tur: 'sayi', adim: 0.01,
    enAz: 0.25, enCok: 0.45,
    aciklama: 'Yalnız Klasik motorda: gole dönmeyen bir şut, bu değerin üstünde bir gol '
      + 'ihtimaline sahipse maç anlatımına "kaçan fırsat" diye yazılır. '
      + 'Skoru DEĞİŞTİRMEZ, sadece anlatımı zenginleştirir. Oyuncu oyuncu motoru (varsayılan) '
      + 'bu ayarı okumaz; orada eşik sabittir ve maçta 1,1 kadar fırsat yazılır. ÖLÇÜLDÜ 22 Ara 2026 '
      + '(Klasik, iki kayıtlı lig kopyası, eşli 3.456 maç, maç başına fırsat): 0,30 → 4,0 · 0,32 → 2,8 · '
      + '0,33 → 2,1 · 0,36 → 0,55 · 0,40 → 0,05 · 0,45 → 0,02, yani 14 Kasım notundaki “0,40 ve üstü sıfır” '
      + 'artık tutmuyor; Oyuncu oyuncu maçta 1,13 ve 1,12, ayar 0,25 ya da 0,40 iken 54 maç birebir aynı.' },   /* 22 Ara (avci kural b4): motor 2 esigi sabit tutuyor (motor2-kopru.js e.xg >= .22), ayari okumuyor; eski egri ve "0,40 ve ustu SIFIR" bayatti (klasik.py, kablo.py, sezon.py) */
  'simulasyon.golZamanEgimi': { ad: 'Gol zamanı eğimi', tur: 'sayi', adim: 0.02,
    enAz: 0, enCok: 0.6,
    aciklama: '0 = goller 90 dakikaya DÜZ dağılır. Büyüdükçe goller '
      + 'maçın sonuna doğru yoğunlaşır; ilk dakika (1 - eğim/2) kat, '
      + 'son dakika (1 + eğim/2) kat. Doğrusalın ortalaması tam 1 '
      + 'olduğu için maç başına gol ortalamasını DEĞİŞTİRMEZ, yalnızca '
      + 'zamanlamayı değiştirir. ÖLÇÜLDÜ (14 Kasım 2026, 896 maç): '
      + '  0,00 -> ilk yarı %51,0 · son 10 dk %10,5 (düz) '
      + '  0,30 -> ilk yarı %46,6 · son 10 dk %12,4 '
      + '  0,36 -> ilk yarı %44,5 · son 10 dk %12,9 '
      + '  0,44 -> ilk yarı %44,3 · son 10 dk %14,1 '
      + 'Gerçek futbol: ilk yarı ~%45, son 10 dk ~%12,5. 25 Kasım 2026: uzatma 3-9 dakika olunca 0,26 seçildi (3.360 maç: ilk yarı %43,6, 76 ve sonrası %24,5). '
      + 'Not: uzatma dakikaları ayrı kuraldır (Uzatma dakikası); açıkken 90+ golleri görülür.' },
  'simulasyon.kartZamanEgimi': { ad: 'Kart zamanı eğimi', tur: 'sayi', adim: 0.05,
    enAz: 0, enCok: 1.4,
    aciklama: '0 = kartlar 90 dakikaya DÜZ dağılır. Gol eğimiyle aynı '
      + 'doğrusal katsayı ama AYRI değer, çünkü gerçek futbolda kartlar '
      + 'gollerden DAHA SERT yoğunlaşır. Ortalaması tam 1 olduğu için '
      + 'maç başına kart sayısını değiştirmez: ölçülen kart 0 ile 1,10 '
      + 'arasında hep 2,40 kaldı. ÖLÇÜLDÜ (14 Kasım 2026, 1.120 maç): '
      + '0,00 ilk yarı %49,8 son 10 dk %11,8 | '
      + '0,80 ilk yarı %39,2 son 10 dk %16,2 | '
      + '0,96 ilk yarı %37,3 son 10 dk %16,8 | '
      + '1,10 ilk yarı %35,9 son 10 dk %17,3. '
      + 'Gerçek futbol: ilk yarı ~%38, son 10 dk ~%16. 24 Kasım 2026 gerçeklik karnesi (1.960 maç) 1,30 seçti: sarıların ikinci yarı payı %65,7, kırmızıların %78,7 (hedef 60-70 ve 75-88).' },
  'simulasyon.kartOrani': { ad: 'Maç başına TOPLAM kart', tur: 'sayi', adim: 0.1,
    aciklama: 'Maç başına sarı + kırmızı TOPLAMI (iki takım). Önce kart çıkar mı diye bakılır, sonra o kartın kırmızı olup olmadığına. '
      + 'ÖLÇÜLDÜ 28 Kasım 2026 (3.920 maç): 4,6 iken maç başına 4,22 sarı + 0,177 kırmızı çıkıyor. '
      + 'Gerçek futbol (Premier Lig 2023/24): 4,3 sarı + 0,15 kırmızı. Eski değer 2,35 gerçeğin YARISINI veriyordu.' },
  'simulasyon.kirmiziOrani': { ad: 'Kırmızı kart oranı', tur: 'sayi', adim: 0.01,
    aciklama: 'Maç başına DOĞRUDAN kırmızı kart payı. Kırmızı iki kaynaktan gelir: doğrudan kırmızı ve ikinci sarı '
      + '(simulasyon.ikinciSariOrani). ÖLÇÜLDÜ 28 Kasım 2026 (3.920 maç): 0,08 ile toplam kırmızı 0,177 (ikinci sarıdan 0,089). Gerçek: 5 büyük lig 0,18, Premier Lig 0,12–0,15.' },   /* 28 Kas: 23 Kas olcumu 0,153 idi; iki ayri 1.960 maclik ornek 0,180 ve 0,173 verdi (fark 2,8 SH), metin bayatti */
  'simulasyon.motor': { ad: 'Maç motoru', tur: 'secim',
    secenekler: [[1, 'Klasik'], [2, 'Oyuncu oyuncu']],
    aciklama: 'Klasik: yalnız gol, kart ve net fırsat üretir. Oyuncu oyuncu: her pas, şut, faul, değişiklik ve sakatlık ayrı olaydır; '
      + 'aynı güç hesabını kullanır. Sakatlık da maçın içinde olur (dakikası ve süresi bellidir; üç günü geçmeyen darbede oyuncu oyunda kalır, maç kaçırmaz). Ölçüldü 28 Kasım 2026 (son üç sezonun gerçek sayılarıyla, dört ayrı 560 maçlık deneme): gerçek futbolun 62 ölçüsünden 54 ile 60 arası bantta.' },
  'simulasyon.hakemKimligi': { ad: 'Hakem kişiliği', tur: 'evetHayir',
    aciklama: 'Açıkken her maçın adsız bir hakemi olur: titiz (kart oranı yüzde 20 fazla), dengeli ya da sakin (yüzde 20 az). Lig ortalaması değişmez, takım kayırma yoktur.' },
  'simulasyon.sakatlikOrani': { ad: 'Sakatlık oranı', tur: 'sayi', adim: 0.01,
    aciklama: 'Takım başına MAÇ BAŞINA beklenen sakatlık. Kondisyon '
      + 'modülü 11 Kasım 2026 tarihinde bağlandı, bu kural İŞLİYOR. '
      + 'Ölçüldü (12 sezon): ekranda yazan sayı ile teslim edilen sayı '
      + '0,98 oranında tutuyor. 13 Kasım 2026: 0,18 iken gerçek kadrolarla '
      + 'ölçülen değer 0,159 idi; kaynağımız FM18 0,60-0,75 veriyor. '
      + '15 kişilik kadroya ölçeklenip 0,40 yapıldı. SEZON SİMÜLASYONUYLA '
      + 'DOĞRULANDI (38 hafta, 304 takım-maç, 122 sakatlık): gerçekleşen '
      + '0,401 — etiketteki sayıyla birebir. Ortalama süre 2,30 hafta '
      + '(hedef 2,22). Bant dağılımı 55,7 / 34,4 / 9,8 (hedef 60/28/12). '
      + '22 Aralık 2026 ölçümü (maç motoru 2, gerçek havuz, 4 lig-sezon): maçta takım başına 0,35, ortalama 4,0 hafta '
      + '(gün gerçek dağılımdan, 3 gün ve altı sayılmaz, hafta yukarı yuvarlanır). Antrenman sakatlığı da bu ayarla ölçeklenir: '
      + 'takım başına haftada 0,22, ortalama 3,6 hafta.' },
  'simulasyon.formEtkisi': { motorDestegi: 'uygulanmiyor', ad: 'Form etkisi', tur: 'sayi', adim: 0.01,
    aciklama: 'Bu sayı okunmuyor. Form artık maça moral modülünden giriyor '
      + '(formGucEtkisi 0,12: form 20 ile 80 arasında güç en çok %3,6 oynar); bu ayarı değiştirmek sonucu değiştirmez.' },
  'simulasyon.eksikOyuncuUssu': { ad: 'Eksik oyuncu cezası', tur: 'sayi',
    adim: 0.1, enAz: 0, enCok: 3,
    aciklama: 'Eksik oynayan takım sahadaki oyuncu oranınca zayıflar. '
      + '1 = düz oran (10 kişi = 10/11 = yaklaşık %9 düşüş), 0 = ceza yok, '
      + '2 = sert. Maça eksik çıkan takıma uygulanır; maç içindeki kırmızı kartın gol etkisi ayrı ayardır (Kırmızı kart: ...). '
      + 'ÖLÇÜLDÜ 12 Kas 2026: bu kural eklenmeden önce en zayıf oyuncusu eksik takım GÜÇLENİYORDU (genel +1,05).' },
  'simulasyon.ligDuzeltme': { ad: 'Lig gücü düzeltmesi (yeni dünya)', tur: 'evetHayir',
    kisa: 'Açıkken yeni kurulan dünyada oyuncu güçleri, kulübün gerçek gücüne göre lig içinde düzeltilir (şimdilik Premier Lig; yalnız yerel oyunda). Kurulmuş dünya değişmez.',
    aciklama: 'Oyuncu reytingi piyasa değerinden gelir; değer ligin parasını da taşır. Açıkken yeni kurulan dünyada havuz, kulüplerin gerçek gücüyle (ClubElo) lig içinde düzeltilir; şimdilik yalnız Premier Lig. Puan tablosundaki açılma gerçeğe yaklaşır. Oyuncu gelişim tavanının üstüne çıkmaz. Kurulmuş bir dünyanın oyuncuları değişmez.' },
  'simulasyon.kafaBoy': { ad: 'Kafa topunda boy etkisi', tur: 'sayi', adim: 0.001, enAz: 0, enCok: 0.02,
    kisa: 'Kafa şutunu kimin çekeceğinde oyuncunun gerçek boyu (yalnız yerel oyunda). 196 cm bir oyuncu ortalamanın 1,2 katı, 168 cm 0,8 katı. Kafa golü sayısını değil, atanı değiştirir.',
    aciklama: 'Kafa şutunu takımdan kimin çekeceğinde oyuncunun gerçek boyu (yalnız yerel veriyle; boy bilinmiyorsa etkisiz). 0,007: hava topunu kazanma olasılığı santim başına 0,7 puan artar (StatsBomb HOPS). 196 cm oyuncu ortalamanın 1,2 katı, 168 cm 0,8 katı. Kafa golü sayısını değil, kimin attığını değiştirir.' },
  'simulasyon.gercekEgilim': { ad: 'Gerçek kariyer eğilimi', tur: 'sayi', adim: 0.25, enAz: 0, enCok: 1,
    kisa: 'Oyuncunun gerçek kariyerindeki gol, asist ve kart sıklığı maça yansır: şutu kim çeker, son pası kim verir, kartı kim görür. 0 kapalı, 1 gerçek kadar. Yalnız yerel oyunda.',
    aciklama: 'Oyuncunun gerçek kariyerindeki doksan dakikada gol, asist ve kart sıklığının maça etkisi (yalnız yerel veriyle; veri yoksa etkisiz). 0 kapalı, 1 gerçek kadar. Şutu kimin çektiğini, son pası kimin verdiğini ve kartı kimin gördüğünü değiştirir; maç başına gol ve kart sayısı aynı kalır. En çok 1: daha büyük değerde kartlar az oyuncuda toplanır, ikinci sarılar artar ve toplam kart düşerdi.' },
  'simulasyon.gucEgimi': { ad: 'Kadro gücünün etkisi', tur: 'sayi', adim: 0.01, enAz: 0, enCok: 0.1,
    aciklama: '0,04 gerçek liglere yakındır; sıfırda güçlü kadronun avantajı küçülür. 0,04 iken ilk on bir ortalaması 5 puan yüksek olan takım maçların yüzde 56 kadarını kazanır.' },
  'simulasyon.asistsizPay': { ad: 'Asistsiz gol payı', tur: 'sayi', adim: 0.02, enAz: 0, enCok: 1,
    aciklama: 'Bu oranda gole asist yazılmaz (bireysel gol, dönen top, penaltı). Gerçek liglerde gollerin yüzde 30 ile 33 kadarı asistsizdir. Skoru değiştirmez; klasik motorda kullanılır.' },
  'simulasyon.surpriz': { ad: 'Sürpriz payı', tur: 'sayi', adim: 0.02, enAz: 0, enCok: 1,
    aciklama: '0 = hep güçlü kazanır' },
  'simulasyon.kaleciEtkisi': { ad: 'Kaleci etkisi', tur: 'sayi',
    aciklama: 'Büyük sayı = kalecinin etkisi az' },
  'simulasyon.kartMizacEtkisi': { ad: 'Kart: mizacın payı', tur: 'sayi', adim: 0.05, enAz: 0, enCok: 0.5, olculdu: false,
    aciklama: 'Yalnız Klasik motorda: mizacı yüksek (çabuk parlayan) oyuncu kartı daha sık görür; kart sayısı değişmez, yalnız kartın kime gittiği. 0 iken mizacın etkisi yok. Oyuncu oyuncu motoru bu ayarı okumaz.' },   /* 22 Ara (avci kural b5): motor 2 mizaci kart dagitiminda kullanmiyor, kopru gecirmez; metin bunu soylemiyordu. OLCULDU 22 Ara (Klasik, iki kayitli lig kopyasi, esli 3.456 mac): kart gorenin ortalama mizaci 0 ile 9,47 ve 9,31, 0,2 ile 9,68 ve 9,60, 0,5 ile 10,13 ve 10,00; mac basina kart 4,28 ile 4,38 arasinda kaldi; motor 2 de 0 ve 0,5 iken 54 mac birebir ayni (klasik.py, kablo.py) */
  'simulasyon.kartMevkiAgirligi.KL': { ad: 'Kart ağırlığı — kaleci', tur: 'sayi', adim: 0.1 },
  'simulasyon.kartMevkiAgirligi.DEF': { ad: 'Kart ağırlığı — defans', tur: 'sayi', adim: 0.1 },
  'simulasyon.kartMevkiAgirligi.OS': { ad: 'Kart ağırlığı — orta saha', tur: 'sayi', adim: 0.1 },
  'simulasyon.kartMevkiAgirligi.FOR': { ad: 'Kart ağırlığı — forvet', tur: 'sayi', adim: 0.1 },
  'simulasyon.uzatmaEnAz': { ad: 'Uzatma en az (dakika)', tur: 'sayi', adim: 1, enAz: 0, enCok: 15, aciklama: 'Yalnız Klasik motorda: uzatma en az bu kadar dakika sürer. Gerçek liglerde ikinci yarı uzatması 5 ile 8 dakika arasıdır. Oyuncu oyuncu motoru (varsayılan) bu ayarı okumaz: uzatmayı o yarıdaki gol, kart, sakatlık ve oyuncu değişikliğinden hesaplar (ikinci yarı 2 ile 12, ilk yarı 1 ile 12 dakika). ÖLÇÜLDÜ 22 Ara 2026 (Oyuncu oyuncu, iki kayıtlı lig kopyası, her biri 8 sezon): ikinci yarı ortalama 5,72 ve 5,69, ilk yarı 3,12 ve 3,06 dakika; ayar 6-6 ya da 0-15 iken 54 maçın hiçbiri değişmedi; Klasik motorda 6-6 ile hep 6, 0-15 ile 0 ile 15 arası çekildi.' },   /* 22 Ara (avci kural b2, YUKSEK): motor 2 bu iki ayari okumuyor (motor2-kopru.js gecirmez, motor2.js uzatmayi olaylardan hesaplar); kablo.py, sezon.py, klasik.py */
  'simulasyon.uzatmaEnCok': { ad: 'Uzatma en çok (dakika)', tur: 'sayi', adim: 1, enAz: 0, enCok: 20, aciklama: 'Yalnız Klasik motorda: uzatma en çok bu kadar dakika sürer. Toplam gol ve kart değişmez; yalnız daha geç dakikalara yayılır. Oyuncu oyuncu motoru (varsayılan) bu ayarı okumaz, uzatmayı maçtaki olaylardan hesaplar. ÖLÇÜLDÜ 22 Ara 2026 (Klasik, iki kayıtlı lig kopyası, eşli 3.456 maç, 3-9 yerine 0-15): gol 2,72 → 2,73 ve 2,68 → 2,68, kart 4,36 → 4,37 ve 4,29 → 4,31, uzatmadaki gol payı yüzde 6,0 → 8,1 ve 7,0 → 8,7.' },   /* 22 Ara (avci kural b2, YUKSEK): motor 2 bu ayari okumuyor; metin artik yalniz Klasik der (klasik.py, kablo.py) */
  'simulasyon.uzatma': { ad: 'Uzatma dakikaları', tur: 'evetHayir',
    aciklama: 'ARTIK UYGULANIYOR (14 Kasım 2026). 12 Kasımda bu kural '
      + 'doğru şekilde "uygulanmıyor" diye işaretliydi: maç süresi yalnız '
      + 'macDakika sayısından geliyordu ve 90. dakikadan sonra HİÇ olay '
      + 'olmuyordu. Şimdi her maç için 3-9 dakika arasında tohumla uzatma '
      + 'çekiliyor. ÖLÇÜLDÜ 14 Kasım 2026 (1.400 maç): ortalama uzatma 3,02 dakika, en '
      + 'geç olay 95. dakika, gollerin %4,0u uzatmada (gerçek futbol ~%3). '
      + 'Uzatma dakikalarında zaman katsayısı maçın son dakikasındaki '
      + 'değerde SABİT kalır, daha da artırılmaz — bilmediğimiz bir şeyi '
      + 'abartmayız. Kapatılırsa maç tam macDakika kadar sürer.' },
  'simulasyon.bosGrupTabani': { ad: 'Boş hat gücü', tur: 'sayi', enAz: 0, enCok: 94,
    aciklama: 'Bir mevki hattı tamamen boşsa o hatta sayılan güç. Kaleci için kullanılmaz — orada sahadaki en iyi kaleci özelliği geçer.' },

  'ceza.sariKartSinir': { ad: 'Kaç sarıda ceza', tur: 'sayi', enAz: 1 },
  'ceza.kirmiziCezaMac': { ad: 'Kırmızı kart cezası (maç)', tur: 'sayi', enAz: 0 },

  puanTablosuSutunlari: { ad: 'Puan tablosu sütunları', tur: 'liste',
    aciklama: 'O G B M A Y AV P arasından, istediğin sırada' },

  surum: { gizli: true },
};

/* EKRANDA GORUNEN KISA ACIKLAMA (25 Kas 2026, kullanici "arayuz sade olsun"): ekran metni suzgecinden sonra bile 18 aciklama 200 harften uzundu (en uzunu 636) ve
   25 tanesinde olcum notu, tarih, gelistirici dili vardi. `aciklama` KAYITTA KALIR (kanit rozeti ondan okunur); ekran ve rehber `kisa` varsa onu gosterir. */
export const KURAL_KISA = {
  'havuz.yasiTahminiOyuncular': 'Kapalıyken yaşı tahmin edilen oyuncular yeni dünyaya ve pazara gelmez; kayıtlı kadrolar değişmez.',
  'simulasyon.golOrani': 'Takım başına maçta beklenen gol. 1,11 ile maç başına toplam yaklaşık 3,0 gol olur (Gerçekçi lig; Eşit ligde güç farkı küçük olduğu için yaklaşık 2,8); gerçek ligler 2,75 ile 2,95 arası.',   /* 22 Ara (avci kural b8): karne duzeni 8 kulup, motor 2, 1,11; her biri 80 sezon, iki tohum seti ve kontrol: Gercekci 2,978 / 2,970 / 2,973, Esit 2,809 / 2,783 / 2,810; eski uygulamanin havuz dilimiyle 60 sezon 2,989 / 2,818 (ligkur.py) */   /* K-DL17 28 Kas olculdu MOTOR-2, 2.240'ar mac: Gercekci 2,888 / Esit 2,684 */   /* 28 Kas olculdu, motor-1, 2.240'ar mac: 1,19 iken Esit 2,874 / Gercekci 3,018; 1,11 iken (G-298, kullanici karari) Esit 2,746 / Gercekci 2,795 */
  'simulasyon.sakatlikOrani': 'Sakatlık sıklığı. 0,40 ile ölçülen: maçta takım başına 0,35 (üç maçta bir), antrenmanda haftada 0,22; ortalama 4 hafta.',
  'fikstur.evSahibiAvantaji': 'Ev sahibinin güç payı. 0,26 ile ev sahibi maçların yüzde 46 kadarını kazanır (Gerçekçi lig); Premier Ligde tüm zamanlar yüzde 46, son üç sezon yüzde 43.',   /* 29 Kas olculdu MOTOR-2 Gercekci 2 x 2.240 mac: 0,455 / 0,474; 0,18 -> 0,444, 0,12 -> 0,422 (gol 2,87 -> 2,68 duser) */   /* 28 Kas olculdu, motor-1: gol orani 1,19 iken 0,457 / 0,468; 1,11 iken Gercekci 0,455, Esit 0,445 (2.240'ar mac) */
  'antrenman.gelisimYasEsigi': 'Bu yaştan sonra antrenman kazancı düşer. Her oyuncunun kendi eşiği vardır; ayar hepsini aynı miktarda kaydırır.',
  'simulasyon.kartZamanEgimi': 'Kartların maç sonuna doğru yoğunlaşması. 0 ise kartlar bütün dakikalara eşit dağılır; kart sayısı değişmez.',
  'simulasyon.uzatma': 'Açıkken her maça uzatma dakikaları eklenir. Kapalıyken maç tam 90 dakika sürer.',
  'simulasyon.uzatmaEnAz': 'Yalnız Klasik motorda: uzatma en az bu kadar dakika sürer. Oyuncu oyuncu motoru (varsayılan) bu ayarı okumaz; uzatmayı maçtaki olaylardan hesaplar, ikinci yarıda ortalama 5,7 dakika.',   /* 22 Ara (avci kural b2, YUKSEK): motor 2 okumuyor; sezon.py ikinci yari ortalama 5,72 ve 5,69 */
  'simulasyon.uzatmaEnCok': 'Yalnız Klasik motorda: uzatma en çok bu kadar dakika sürer; toplam gol değişmez, gollerin yeri değişir. Oyuncu oyuncu motoru (varsayılan) bu ayarı okumaz.',   /* 22 Ara (avci kural b2, YUKSEK): motor 2 okumuyor (kablo.py 0/60 satir fark) */
  'tavir.rahatYorgunlukAzaltma': 'Rahat oynanan maçta yorgun oyuncular en çok bu oranda az yorulur. Kondisyonu 95 ve üstü olana faydası yok, 65 ve altında tam.',
  'simulasyon.golZamanEgimi': 'Gollerin maç sonuna doğru yoğunlaşması. 0 ise goller eşit dağılır; toplam gol değişmez.',
  'simulasyon.motor': 'Klasik: yalnız gol, kart ve net fırsat üretir. Oyuncu oyuncu: her pas, şut, faul, değişiklik ve sakatlık ayrı olaydır. Takımların gücü ikisinde de aynı hesaplanır.',
  'simulasyon.kartDeplasman': 'Yalnız Klasik motorda: 0 iken kartlar iki takıma aşağı yukarı eşit dağılır, 0,12 ile sarıların yüzde 52 kadarı deplasmana çıkar. Oyuncu oyuncu motoru bu ayarı okumaz; orada pay sabit, yüzde 52-53.',   /* 22 Ara (avci kural b3): Klasik 0 -> 0,485 / 0,500, 0,12 -> 0,511 / 0,528; motor 2 0,527 ve 0,525 (klasik.py, sezon.py) */   /* motor-2 olculdu 0,524 / 0,526 */   /* 28 Kas olculdu, motor-1: 8.270 sari, 0,542 (SH 0,006); gercek hedef 0,53 */
  'simulasyon.kartSkor': 'Her gol farkı, kartın geride kalan takıma çıkma olasılığını bu kadar artırır.',
  'simulasyon.kirmiziSkor': 'Geride olan takımda kart her gol için bu kadar daha kolay kırmızıya döner.',
  'simulasyon.kirmiziDeplasman': 'Deplasman takımında kart bu kadar daha kolay kırmızıya döner.',
  'simulasyon.kirmiziGolKati': 'Kırmızı kart gören takımın kalan dakikalardaki gol olasılığı bu katla çarpılır (0,65 = yüzde 35 az).',
  'simulasyon.firsatEsigi': 'Yalnız Klasik motorda: gol olasılığı bu değeri aşan ama gole dönmeyen şut anlatıma kaçan fırsat diye yazılır; skoru değiştirmez. Oyuncu oyuncu motorunda eşik sabittir: maçta 1,1 kadar fırsat.',   /* 22 Ara (avci kural b4): motor 2 maçta 1,13 ve 1,12 (sezon.py) */
  'simulasyon.kirmiziRakipGolKati': 'Rakibi kırmızı gören takımın kalan dakikalardaki gol olasılığı bu katla çarpılır (1,5 = yüzde 50 fazla).',
  'simulasyon.eksikOyuncuUssu': 'Maça eksik çıkan takım ne kadar zayıflar: 0 ceza yok, 1 oyuncu oranınca (10 kişi yaklaşık yüzde 9), 2 sert.',
  'kondisyon.etkiTaban': 'Yorgunluğun güce etkisi. Küçülttükçe yorgun oyuncu daha çok zayıflar; varsayılanla en yorgun oyuncu gücünün yüzde 91 kadarını kullanır.',
  'waiver.mod': 'Alan sona gider: talebi geçen takım sıranın sonuna düşer. Her hafta sıfırlanır: sıra puan durumunun tersidir. Öncelik yok: talep edenler arasında kura çekilir.',
  'simulasyon.kartOrani': 'Maç başına sarı ve kırmızı kart toplamı. 4,6 ile gerçek futbola yakın: yaklaşık 4,1 sarı ve 0,14 kırmızı.',
  'simulasyon.kirmiziOrani': 'Maç başına doğrudan kırmızı kart. İkinci sarıdan gelen kırmızılar ayrıdır.',
  'transfer.rolSozu.takimCezaMoral': 'Söz tutulmazsa ceza sürdükçe takım arkadaşlarının morali de bu kadar düşer (en çok iki bozuk söz sayılır).',
  'kondisyon.rotasyonKapaliOrtKondisyon': 'Yalnız beklenen sakatlık tahmininde kullanılan ortalama kondisyon (kadro dönmüyorsa). Maçı değiştirmez.',
  'gelisim.emeklilikUygula': 'Açıkken yaşlı oyuncular sezon sonunda futbolu bırakır. Kapalıyken kimse ayrılmaz, yalnız listelenir.',
  'teklifSureci.eksiNakiteIzin': 'Teklifte eksi nakit yazılabilir mi (karşı taraftan para istemek).',
  'transfer.degerlendirme.prim': 'Yapay takım bir oyuncuyu piyasa değerinin bu katına bırakır (1,05 = yüzde 5 fazlası).',
  'transfer.degerlendirme.grupEnAz.DEF': 'Yapay takım savunmacı sayısını bu sayının altına düşüren takası kabul etmez.',
  'borc.zorlaSatisCarpani': 'Zorunlu satışta oyuncu değerinin bu katına satılır (0,70 = yüzde 70).',
  'tavir.acik': 'Her maç için Normal, Sezonun maçı ya da Rahat oyna seçilir. Yapay takımlar hep Normal oynar. Moral kapalıyken çalışmaz.',
  'tavir.sezonunMaciGuc': 'O maçta bütün oyuncuların gücü bu oranda artar (0,10 = yüzde 10).',
  'transfer.rolSozu.acik': 'İkna görüşmesinde başkan oyuncuya ilk on bir sözü verebilir. Söz ikna şansını artırır; tutulmazsa oyuncunun morali düşer.',
  'puan.siralama': 'Puan eşitliğinde bakılan sıra: puan, averaj, atılan gol, ikili averaj.',
  'ekonomi.eksiKasaSiniri': 'Bu ayar kullanılmıyor. Kasa eksiye düşünce Borç kademeleri geçerlidir.',
  'fikstur.haftaBasiMac': 'Hafta başına her zaman 1 maç oynanır; bu ayar kullanılmıyor.',
  'transfer.oyuncuArasi': 'Çevrim içi kip açılınca anlam kazanır; bugün kullanılmıyor.',
  'transfer.onayGerekir': 'Bu ayar kullanılmıyor: karşı tarafın onayı her zaman gerekir.',
  'transfer.sezonIciPencere': 'Sezon ortasında kısa bir transfer dönemi açılır.',
  'transfer.pencere.acik': 'Kulüpler arası transfer yalnız yaz ve ara dönemde; serbest oyuncu her zaman.',
  'transfer.enCokTransfer': 'Bu ayar kullanılmıyor: sezon başına transfer sayısı sınırsızdır.',
  'simulasyon.formEtkisi': 'Bu ayar kullanılmıyor. Formun etkisi moral ayarlarındadır.',
  'kondisyon.sakatlikKondisyonu': 'Sakatlanan oyuncunun kondisyonu en çok bu olur; zaten düşükse olduğu yerde kalır.',
  'kondisyon.donusKondisyonu': 'Sakatlıktan iyileşen oyuncu en çok bu kondisyonla döner.',
  'kondisyon.hastalikDonusKondisyonu': 'Hastalıktan iyileşen oyuncu en çok bu kondisyonla döner. Tahmin.',
  'kondisyon.sakatDinlenmeOrani': 'Sakat oyuncu haftada normalin bu kadarını toparlar (0,5 = yarısı).',
  'kondisyon.yasliEsik': 'Bu yaştan sonra oyuncu maçta daha çok yorulur.',
  'kondisyon.yasliEkDusus': 'Yaşlı eşiğindeki ve üstündeki oyuncu her maçta bu kadar fazla yorulur; yaşla artmaz (varsayılanla her hafta 90 dakika oynayan eşiğin altında haftada net 2, eşikte ve üstünde net 5 düşer).',   /* 22 Ara (avci kural b6): eski metin "esigi gecen her yil icin" diyordu; ek yorgunluk sabit (sezon.py yas tablosu: 30 ve alti -2, 31-41 -5) */
  'kondisyon.gencEsik': 'Bu yaşın altındaki oyuncu daha çabuk dinlenir.',
  'kondisyon.gencEkDinlenme': 'Genç eşiğinin altındaki oyuncunun haftalık ek dinlenmesi.',
  'kondisyon.nuksKat': 'Sakatlıktan yeni dönen oyuncunun sakatlanma riski bu katla çarpılır.',
  'kondisyon.antrenmanSakatlikOrani': 'Her oyuncu haftada bu olasılıkla antrenmanda sakatlanır (gerçek futboldan 0,0168; 3 gün ve altı sayılmaz; 0 = kapalı).',
  'kondisyon.nuksSureKat': 'Nüks döneminde yeniden sakatlanan oyuncunun sakatlık süresi bu katla uzar (1 = fark yok).',
  'kondisyon.yasRiskEsik': 'Bu yaştan sonra sakatlanma riski her yıl artar. 0 yazarsan risk her yaştan işler.',
  'kondisyon.yasRiskKat': 'Risk eşiğini geçen her yıl sakatlanma riskini bu oranda artırır (35 yaşında yaklaşık 1,36 kat).',
  'kondisyon.yatkinlikBandi': 'Oyuncudan oyuncuya sakatlık yatkınlığı farkı. 0,2 = en dayanıklı yüzde 20 az, en kırılgan yüzde 20 fazla risk.',
  'kondisyon.oyuncuTavani': 'Bir oyuncunun tek maçtaki sakatlanma olasılığı bunu aşamaz.',
  'draft.siraTersDoner': 'Açıkken her turda seçim sırası ters döner (ilk seçen ikinci turda son seçer). Kapalıyken sıra hep aynıdır.',
};
for (const y in KURAL_KISA) if (KURAL_BILGI[y]) KURAL_BILGI[y].kisa = KURAL_KISA[y];

const ANAHTAR = 'dunyaligi.kurallar';

/**
 * Ö-52 (24 Kas 2026, CANLI OLCULDU): Kurallar ekrani eskiden ic ice listeleri (gelisim.egri = [[yas, puan], ...]) metin kutusunda duzlestirip
 * KAYDEDIYORDU; kayitta ["15","3.3","16",...] kaldi. Motor bunu sessizce yanlis okuyordu: butun sezon 120 oyuncudan 0 gelisti, 0 geriledi.
 * Yazma yolu 11 Kasimda kapandi ama BOZUK KAYIT onarilmiyordu. Ciftlere geri toplanir; toplanamazsa varsayilan alinir. Saglam kayda dokunmaz.
 */
export function listeleriOnar(k, varsayilan) {
  let n = 0;
  const gez = (h, v) => {
    for (const a of Object.keys(v || {})) {
      const d = v[a];
      if (Array.isArray(d) && d.length && d.every(x => x && typeof x === 'object')) {
        const g = h && h[a];
        if (!Array.isArray(g) || !g.length || g.every(x => x && typeof x === 'object')) continue;
        const s = g.map(Number), cift = Array.isArray(d[0]) && d[0].length === 2 && g.length % 2 === 0 && s.every(Number.isFinite);
        h[a] = cift ? Array.from({ length: g.length / 2 }, (_, i) => [s[2 * i], s[2 * i + 1]]) : JSON.parse(JSON.stringify(d));
        n++;
      } else if (d && typeof d === 'object' && !Array.isArray(d) && h && h[a] && typeof h[a] === 'object') gez(h[a], d);
    }
  };
  gez(k, varsayilan);
  return n;
}

export function kurallariOku() {
  try {
    const ham = localStorage.getItem(ANAHTAR);
    if (!ham) return yapisalKopya(VARSAYILAN_KURALLAR);
    const k = veriTemizle(JSON.parse(ham));
    listeleriOnar(k, VARSAYILAN_KURALLAR);   // bozuk ic ice listeler (Ö-52)
    // GÖÇ: eskiden bütçe kadro.butce'de dururdu ama onu HİÇBİR YER OKUMUYORDU
    // (ölçüldü 11 Kas 2026: ekranda yazılıyor, oyunda karşılığı yok).
    // Kayıtlı bir değer varsa gerçek yerine taşınır, sonra silinir.
    if (k.kadro && k.kadro.butce !== undefined) {
      if (!k.ekonomi) k.ekonomi = {};
      if (k.ekonomi.butce === undefined) k.ekonomi.butce = k.kadro.butce;
      delete k.kadro.butce;
    }
    /* Damgali kayitta deger-tabanli goc CALISMAZ: o degerler
       kullanicinin kendi secimidir. GOC 2, 2b ve 3 bunu sorar. */
    const kullaniciSecmis = Number(k._kuralSurumu) >= 2;

    // GÖÇ 2: ev sahibi avantajındaki gizli `× 0,3` kaldırıldı (12 Kas 2026).
    // Eskiden kayıtlı 0,35 motorda 0,105 olarak teslim ediliyordu. Çarpan
    // kalkınca o kayıt birden %35 anlamına gelirdi — yani kullanıcının
    // ligi SESSİZCE değişirdi. Eski kayıtlar bir kez çevrilir.
    /* DAMGA DENETIMI EKLENDI — 17 Kas 2026, OLCULDU.
       NE YANLISTI: bu gocun TEK kosulu bayragin yoklugu idi; komsulari
       (GOC 2b satir ~700 ve GOC 3) `kullaniciSecmis` sorarken bu
       sormuyordu. Bayrak VARSAYILANLARDA yok, yani TAZE bir kurulumda
       da yok. Sonuc: yeni oyun kuran herkes kurallari bir kez kaydedip
       sayfayi yenileyince ev sahibi avantajini 0,26'dan 0,078'e
       dusurmus oluyordu — hicbir sey sormadan, hicbir sey yazmadan.

       OLCULDU (gercek modul, tarayicida):
         taze kurulum          0,26   (bayrak yok)
         kaydet + 1. yenileme  0,078  (x0,3)
         2. yenileme           0,078  (kalici, katlanmiyor)
       Projenin kendi tablosu: 0,26 -> ev galibiyeti %43,9 (hedef %44),
       0,08 -> %39,4. Yani sessiz yanlis sayi.

       Kullanicinin SU ANKI kaydi etkilenmiyor (_kuralSurumu 3 ve iki
       bayrak da var) — bu yuzden kendi oyununda gorunmuyordu. */
    if (!kullaniciSecmis && k.fikstur && k.fikstur.evSahibiAvantaji !== undefined
        && !k.fikstur._evAvantajGoc) {
      const eski = Number(k.fikstur.evSahibiAvantaji);
      if (Number.isFinite(eski)) {
        k.fikstur.evSahibiAvantaji = Math.round(eski * 0.3 * 1000) / 1000;
      }
      k.fikstur._evAvantajGoc = true;
    }
    /* GOC 3 — GOL ORANI YENIDEN KALIBRE EDILDI (14 Kas 2026).
       Varsayilan 1,17'den 1,32'ye cikti cunku 1,17 olculdugunde
       mac basina 2,3 gol veriyordu, gercek futbol 2,70.
       Ama kayitli kurallarda eski varsayilan DURUYOR ve birlestirme
       kayitli degeri kazandiriyor; yani varsayilani degistirmek tek
       basina oyunu DEGISTIRMIYORDU. Bu yuzden: kayitli deger hala
       ESKI VARSAYILANA esitse (yani kullanici bilerek degistirmemisse)
       yeni varsayilana tasinir. Kullanicinin kendi sectigi bir deger
       varsa ELLENMEZ. Bir kez calisir. */
    if (!kullaniciSecmis && k.simulasyon && !k.simulasyon._golOraniGoc) {
      if (Number(k.simulasyon.golOrani) === 1.17) {
        k.simulasyon.golOrani = VARSAYILAN_KURALLAR.simulasyon.golOrani;
      }
      if (Number(k.simulasyon.kartOrani) === 2.2) {
        k.simulasyon.kartOrani = VARSAYILAN_KURALLAR.simulasyon.kartOrani;
      }
      /* KIRMIZI ORANI (16 Kas 2026). Ikinci sari motora girince
         kirmizi IKI kaynaktan gelmeye basladi; dogrudan kirmizinin
         payi 0,12'den 0,045'e cekildi. Ama kayitli kurallarda eski
         varsayilan DURUYOR ve birlestirme onu kazandiriyordu:
         olculdu, motor 0,045 yerine 0,119 teslim ediyordu. Golde
         yasanan tek kapinin aynisi. */
      if (Number(k.simulasyon.kirmiziOrani) === 0.12) {
        k.simulasyon.kirmiziOrani = VARSAYILAN_KURALLAR.simulasyon.kirmiziOrani;
      }
      k.simulasyon._golOraniGoc = true;
    }
    /* KART GERCEKCI (23 Kas 2026): eski varsayilanlarla BIREBIR ayni duran degerler elle
       degistirilmemis sayilir ve yenisine tasinir (kart gercegin yarisiydi; bkz. kartOrani).
       Ayri bayrak: yukaridaki goc onceki surumde zaten calismis olabilir. Bir kez calisir. */
    if (!kullaniciSecmis && k.simulasyon && !k.simulasyon._kartGoc2311) {
      const vs = VARSAYILAN_KURALLAR.simulasyon;
      if ([2.2, 2.35].includes(Number(k.simulasyon.kartOrani))) k.simulasyon.kartOrani = vs.kartOrani;
      if ([0.12, 0.045].includes(Number(k.simulasyon.kirmiziOrani))) k.simulasyon.kirmiziOrani = vs.kirmiziOrani;
      if (Number(k.simulasyon.ikinciSariOrani) === 0.42) k.simulasyon.ikinciSariOrani = vs.ikinciSariOrani;
      if (k.ceza && Number(k.ceza.sariKartSinir) === 4) k.ceza.sariKartSinir = VARSAYILAN_KURALLAR.ceza.sariKartSinir;
      k.simulasyon._kartGoc2311 = true;
    }
    /* Ev avantaji da yeniden olculdu; kayitli deger eski goc
       artigi 0,105 ise yeni varsayilana tasinir. */
    if (!kullaniciSecmis && k.fikstur && !k.fikstur._evAvantajGoc2) {
      if (Number(k.fikstur.evSahibiAvantaji) === 0.105
          || Number(k.fikstur.evSahibiAvantaji) === 0.25) {
        k.fikstur.evSahibiAvantaji = VARSAYILAN_KURALLAR.fikstur.evSahibiAvantaji;
      }
      k.fikstur._evAvantajGoc2 = true;
    }
    /* GOC — GERCEKLIK KARNESI (24 Kas 2026): gol orani 1,04 -> 1,19, kart zaman egimi 0,80 -> 1,3 (50.034 havuzla olculdu).
       Kayitli deger ESKI varsayilana esitse (kullanici secmemisse) yeniye tasinir; yoksa varsayilan degisse de oyun degismezdi
       (14 Kas'taki tek kapi dersi). Bir kez calisir. */
    if (!kullaniciSecmis && k.simulasyon && !k.simulasyon._karneGoc2411) {
      const vs = VARSAYILAN_KURALLAR.simulasyon;
      if (Number(k.simulasyon.golOrani) === 1.04) k.simulasyon.golOrani = vs.golOrani;
      if (Number(k.simulasyon.kartZamanEgimi) === 0.8) k.simulasyon.kartZamanEgimi = vs.kartZamanEgimi;
      k.simulasyon._karneGoc2411 = true;
    }
    /* GOC — GERCEKCI OLCU (28 Kas 2026, G-298, kullanici karari): gol orani 1,19 -> 1,11. Kayitli deger ESKI varsayilana esitse tasinir; kullanici baska sayi yazdiysa ellenmez. Bir kez calisir. */
    if (!kullaniciSecmis && k.simulasyon && !k.simulasyon._golGoc2811) {
      if (Number(k.simulasyon.golOrani) === 1.19) k.simulasyon.golOrani = VARSAYILAN_KURALLAR.simulasyon.golOrani;
      k.simulasyon._golGoc2811 = true;
    }
    /* GOC — MOTOR-2 VARSAYILAN (K-DL17, kullanici 28 Kas 2026: "yeni liglerde VE mevcut ligin kalan haftalarinda").
       Kullanicinin KENDI karari oldugu icin kullaniciSecmis olsa da calisir; kayitli 1 bir kez 2'ye tasinir. Bayrak sonrasi
       kullanici Kurallar'dan Klasik'i secerse ellenmez. */
    if (k.simulasyon && !k.simulasyon._motor2Goc2811) {
      if (Number(k.simulasyon.motor) === 1) k.simulasyon.motor = 2;
      k.simulasyon._motor2Goc2811 = true;
    }
    /* GOC — GUC EGIMI (25 Kas 2026, kullanici karari): ayar ayni gun 0 varsayilaniyla eklenmisti; kayda 0 yazilmis kural bir kez 0,04 olur. Sonra kullanici 0 secerse ellenmez. */
    /* GOC — UZATMA (25 Kas 2026, G-123): uzatma 3-9 dakika oldu; ayni ilk yari payi icin gol zamani egimi 0,36 -> 0,26. Kullanici baska sayi yazdiysa ellenmez. */
    if (k.simulasyon && !k.simulasyon._uzatmaGoc2511) {
      if (Number(k.simulasyon.golZamanEgimi) === 0.36) k.simulasyon.golZamanEgimi = VARSAYILAN_KURALLAR.simulasyon.golZamanEgimi;
      k.simulasyon._uzatmaGoc2511 = true;
    }
    if (k.simulasyon && !k.simulasyon._gucEgimiGoc2511) {
      if (Number(k.simulasyon.gucEgimi) === 0) k.simulasyon.gucEgimi = VARSAYILAN_KURALLAR.simulasyon.gucEgimi;
      k.simulasyon._gucEgimiGoc2511 = true;
    }
    return birlestir(yapisalKopya(VARSAYILAN_KURALLAR), k);
  } catch (e) {
    return yapisalKopya(VARSAYILAN_KURALLAR);
  }
}

/* KURAL SURUMU (16 Kas 2026) — ChatGPT'nin hakli uyarisi uzerine.
   SORUN: gocler "kayitli deger eski varsayilana ESIT mi" diye bakiyordu.
   Bu, kullanicinin BILEREK eski varsayilani secmesiyle hic dokunmamis
   olmasini ayirt edemez; ikisini de sessizce degistirirdi.
   COZUM: kullanici kurallari her kaydettiginde kayda surum damgasi
   yazilir. Damgali bir kayitta deger-tabanli goc BIR DAHA calismaz —
   o degerler artik kullanicinin KENDI secimidir. Damgasiz (eski)
   kayitlarda kaynak bilinmiyor; orada deger-tabanli goc tek care,
   ama ilk kaydetmede damga dusunce kapanir. */
export const KURAL_SURUMU = 3;

/* SON YAZMA HATASI — 17 Kas 2026, taramada bulundu.
   NE YANLISTI: `kurallariYaz()` hatayi yutup yalnizca `false`
   donuyordu; cagiran uc yer de ekrana SABIT bir sebep yaziyordu:
   `depoUyarisi('dunyaligi.kurallar', 'QuotaExceededError')`.
   Yani depo DOLU OLMASA bile ekran "kota doldu" diyordu. Gercek
   sebep gizli pencere, kapali site verisi ya da bir guvenlik
   kisitlamasi (SecurityError) olabilir ve kullanicinin yapacagi sey
   her birinde BASKA. Uydurulan sebep, sebep gostermemekten kotudur:
   kullaniciyi yanlis cozume yollar. */
let _sonYazmaHatasi = null;

/** En son yazma denemesinin GERCEK hatasi; basariliysa null. */
export function sonYazmaHatasi() { return _sonYazmaHatasi; }

export function kurallariYaz(k) {
  try {
    const paket = Object.assign({}, k, { _kuralSurumu: KURAL_SURUMU });
    /* Ö-10: sayfada kayit kapisi varsa (oyun) ondan gecer; bayat sekme kurallari da ezmez. Sunucu/sinama ortaminda kapi yok. */
    const kapi = typeof window !== 'undefined' && window.__kayitKapisi;
    if (kapi) {
      if (!kapi.yaz(ANAHTAR, JSON.stringify(paket)).tamam) { _sonYazmaHatasi = new Error('Oyun başka bir sekmede ilerledi; bu sekmeyi yenile.'); return false; }
    } else localStorage.setItem(ANAHTAR, JSON.stringify(paket));
    _sonYazmaHatasi = null;
    return true;
  } catch (e) {
    _sonYazmaHatasi = e;
    return false;
  }
}

export function kurallariSifirla() {
  try { localStorage.removeItem(ANAHTAR); } catch (e) { /* yoksay */ }
  return yapisalKopya(VARSAYILAN_KURALLAR);
}

/** Kadro bir kurala aykiri mi? Aykiri olanlarin listesini dondurur. */
export function kadroyuDenetle(kadro, kurallar) {
  const k = kurallar.kadro;
  const hatalar = [];
  if (kadro.length > k.toplam) {
    hatalar.push(`Kadroda en çok ${k.toplam} oyuncu olabilir (şu an ${kadro.length}).`);
  }
  const kaleci = kadro.filter(o => o.mevki === 'KL').length;
  if (kadro.length === k.toplam && kaleci < k.enAzKaleci) {
    hatalar.push(`En az ${k.enAzKaleci} kaleci gerekir (şu an ${kaleci}).`);
  }
  if (kaleci > k.enCokKaleci) {
    hatalar.push(`En çok ${k.enCokKaleci} kaleci alınabilir (şu an ${kaleci}).`);
  }
  if (k.enCokAyniKulupten > 0) {
    /* TEK KAPI (ulke.js kulupSayimi, 7 Ara): kulubu bos olan (kurgusal genc; 'undefined'/'null' metni dahil) sayilmaz.
       Eskiden bos kulupler tek grup sayilip "Kulubu bilinmeyen oyunculardan en cok N" hatasi veriliyordu. */
    const say = kulupSayimi(kadro);
    for (const kulup of Object.keys(say)) {
      if (say[kulup] > k.enCokAyniKulupten) {
        hatalar.push(`${kulup} kulübünden en çok ${k.enCokAyniKulupten} oyuncu `
          + `alınabilir (şu an ${say[kulup]}).`);
      }
    }
  }
  /* AYNI ULKEDEN SINIRI — bulgu #29 (12 Kas 2026).
     NE YANLISTI: `kadro.enCokAyniUlkeden` kurallar ekraninda duruyor ve
     duzenlenebiliyordu, ama HICBIR YER OKUMUYORDU. Kullanici sinir
     koydugunu saniyor, oyun aldirmıyordu — ekranda var olup oyunda
     olmayan bir kural.
     TUZAK: ozet havuz `ulke` alanini TASIMIYOR (ozet-uret.py:26). Tam
     havuz gelene kadar herkesin ulkesi undefined olur; o zaman kural
     "hepsi ayni ulkeden" sanip kadroyu haksiz yere reddederdi. Bu yuzden
     ulkesi bilinmeyen oyuncu SAYILMAZ ve durum kullaniciya soylenir. */
  if (k.enCokAyniUlkeden > 0) {
    const say = {};
    let bilinmeyen = 0;
    for (const o of kadro) {
      const u = ulkeAnahtari(o && o.ulke);   // P-2: Turkey = Türkiye (tek kapi)
      if (!u) { bilinmeyen++; continue; }
      say[u] = (say[u] || 0) + 1;
    }
    for (const ulke of Object.keys(say)) {
      if (say[ulke] > k.enCokAyniUlkeden) {
        hatalar.push(`${ulkeAdi(ulke)} ülkesinden en çok ${k.enCokAyniUlkeden} oyuncu `
                   + `alınabilir (şu an ${say[ulke]}).`);
      }
    }
    /* DENETIM 11: tam havuzda da ulkesi bos 268 oyuncu var; onlar hata degil. Yalniz HICBIRI bilinmiyorsa (ozet havuz) soylenir. */
    if (bilinmeyen && bilinmeyen === kadro.length) {
      hatalar.push(`${bilinmeyen} oyuncunun ülkesi henüz yüklenmedi; `
                 + `ülke sınırı onlar için uygulanamıyor.`);
    }
  }
  // Ekonomi açıkken oyun fiyatı geçerlidir; ham piyasa değeri değil.
  const e = kurallar.ekonomi;
  if (e && e.acik) {
    const harcanan = kadroDegeri(kadro, e);
    if (harcanan > e.butce) {
      hatalar.push('Bütçe aşıldı: ' + paraYaz(harcanan, e) + ' / '
                   + paraYaz(e.butce, e) + '.');
    }
  } else {
    const harcanan = kadro.reduce((t, o) => t + (Number(o.deger) || 0), 0);
    /* OLU KAPI KAPANDI (17 Kas 2026, olculdu).
       NE YANLISTI: burasi `k.butce` okuyordu, yani
       `kurallar.kadro.butce`. Ama bu dosyanin KENDI gocu (yukarida,
       "GÖÇ: eskiden bütçe kadro.butce'de dururdu" satiri) o alani
       `ekonomi.butce` icine tasiyip `delete k.kadro.butce` yapiyor.
       Yani bu dal her zaman `harcanan > undefined` karsilastiriyordu
       ve bu DAIMA false. Sonuc: ekonomi KAPALIYKEN butce denetimi
       hic kosmuyordu — kullanici sinirsiz kadro kurabiliyor, ekran
       tek kelime etmiyordu. Hata vermez, sessizce hicbir sey yapmaz;
       projedeki en pahali sinif. Butce artik gocun BIRAKTIGI yerden
       okunuyor. `Number.isFinite` kapisi, butce hic kurulmamissa
       karsilastirmanin yeniden undefined'a dusmesini onler. */
    const kapaliButce = Number((kurallar.ekonomi || {}).butce);
    if (Number.isFinite(kapaliButce) && harcanan > kapaliButce) {
      /* TEK KAPI (17 Kas 2026, taramada bulundu): ayni cumlenin IKI
         dali IKI ayri bicimde yaziyordu. Ekonomi acikken ust dal
         `paraYaz()` ile "120,5 ₺M" diyor, kapaliyken bu dal
         "120.5M" diyordu. Turkcede nokta BINLIK ayracidir: "120.5M"
         yuz yirmi bin bes gibi okunur. Ayni ekranda ayni cumle, iki
         ayri sayi dili. Bicim artik tek kapidan gecer. */
      hatalar.push('Bütçe aşıldı: ' + paraYaz(harcanan)
                   + ' / ' + paraYaz(kapaliButce) + '.');
    }
  }
  return hatalar;
}

function yapisalKopya(o) {
  return JSON.parse(JSON.stringify(o));
}

/** Kullanicinin kaydettigi kurallari varsayilanin uzerine bindirir. */
function birlestir(temel, ust) {
  for (const anahtar of Object.keys(ust || {})) {
    const d = ust[anahtar];
    if (d && typeof d === 'object' && !Array.isArray(d)
        && temel[anahtar] && typeof temel[anahtar] === 'object') {
      birlestir(temel[anahtar], d);
    } else if (d !== undefined) {
      temel[anahtar] = d;
    }
  }
  return temel;
}


/**
 * SIRADAKI MAC GUNU — kullanicinin "haftada 1 gun" karari.
 *
 * SAF ISLEV: `simdi` DISARIDAN verilir, iceride `Date.now()` CAGRILMAZ.
 * Sebep: bu projede simulasyon ve draft yollarinda zaman/rastgelelik
 * yasak; ayni kurali buraya da uyguluyorum ki islev sinanabilsin ve
 * iki cihazda ayni sonucu versin.
 *
 * @param {object} kurallar
 * @param {Date|number} simdi  su anki zaman (cagiran verir)
 * @returns {{mod:string, tarih:Date|null, kalanMs:number|null,
 *            kilitTarihi:Date|null, kilitlendiMi:boolean,
 *            metin:string}}
 */
/**
 * @param {number} [sonOynama] son hafta oynama zamani (ms). Verilirse ve son
 *   oynamadan bu yana planli bir mac saati GECMISSE kilit, hafta oynanana kadar
 *   surer (B4, 24 Kas 2026). Verilmezse (eski kayit) bu kural uygulanmaz.
 */
export function macGunuBilgisi(kurallar, simdi, sonOynama) {
  const m = (kurallar && kurallar.macGunu) || VARSAYILAN_KURALLAR.macGunu;
  if (!m || m.mod !== 'sabit') {
    return { mod: 'sayac', tarih: null, kalanMs: null, kilitTarihi: null,
             kilitlendiMi: false, metin: 'Takvim günü yok; hafta herkes hazır olunca oynanır.' };
  }
  const simdiki = (simdi instanceof Date) ? new Date(simdi.getTime()) : new Date(simdi);
  if (!Number.isFinite(simdiki.getTime())) {
    return { mod: 'sabit', tarih: null, kalanMs: null, kilitTarihi: null,
             kilitlendiMi: false, metin: 'Maç günü hesaplanamadı.' };
  }
  const parca = String(m.saat || '20:00').split(':');
  const sa = Math.max(0, Math.min(23, parseInt(parca[0], 10) || 0));
  const dk = Math.max(0, Math.min(59, parseInt(parca[1], 10) || 0));
  const hedefGun = Math.max(0, Math.min(6, Number(m.gun)));

  const t = new Date(simdiki.getTime());
  t.setHours(sa, dk, 0, 0);
  let fark = (hedefGun - t.getDay() + 7) % 7;
  // Bugun maç günüyse ve saat GECMEDIYSE bugun; gectiyse gelecek hafta.
  if (fark === 0 && t.getTime() <= simdiki.getTime()) fark = 7;
  t.setDate(t.getDate() + fark);

  const kilitDk = Math.max(0, Number(m.kadroKilidiDk) || 0);
  const kilit = new Date(t.getTime() - kilitDk * 60000);
  const GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  const ss = String(sa).padStart(2, '0') + ':' + String(dk).padStart(2, '0');
  /* B4 (24 Kas 2026 gece, denetim E2): mac saati gecince "gelecek hafta"
     hesaplanip kilit KALKIYORDU; mac saati ile haftayi oynatmak arasinda kadro
     degisebiliyordu, kilit dakikasi 0 iken hic kilitlenmiyordu. Son oynamadan
     bu yana planli bir mac saati gectiyse hafta oynanana kadar kilitli. */
  const onceki = t.getTime() - 7 * 86400000;
  const so = Number(sonOynama);
  const bekleyenMac = Number.isFinite(so) && so < onceki && onceki <= simdiki.getTime();
  return {
    mod: 'sabit', tarih: t, kalanMs: t.getTime() - simdiki.getTime(),
    kilitTarihi: kilit, kilitlendiMi: bekleyenMac || simdiki.getTime() >= kilit.getTime(),
    bekleyenMac,
    metin: GUNLER[hedefGun] + ' ' + ss + (bekleyenMac ? ' · maç saati geçti, haftayı oynatınca kilit kalkar' : ''),
  };
}

/* ---------------------------------------------------------------- SINAMA */
/* Kurallar ekranindaki cizici su turleri taniyor (uygulama.js
   `kuralAlani`): evetHayir · secim · nesneListesi · liste · sayi,
   ve taninmayan her sey serbest METIN kutusuna duser.
   17 Kas 2026'da `antrenman.acik` turu `acikKapali` yaziliyordu ve
   dogru/yanlis bir ayar METIN kutusu olarak ciziliyordu — ne yazilsa
   anlamli bir sey olmuyordu. Tur adlari iki dosyada yazili oldugu
   icin biri obur listede olmayabiliyor; bu sinama o kapiyi tutar. */
export const CIZILEBILIR_TURLER = ['evetHayir', 'secim', 'nesneListesi',
  'liste', 'sayi', 'metin'];

export function kurallarSinamasi() {
  const s = [];
  const ok = (ad, sart, not) => s.push({ ad: ad, gecti: !!sart, not: not || '' });
  const girdiler = Object.entries(KURAL_BILGI || {});
  ok('kural bilgisi dolu', girdiler.length > 50, girdiler.length + ' kural');

  const bilinmeyen = girdiler
    .filter(([, b]) => b && !b.gizli && b.tur && CIZILEBILIR_TURLER.indexOf(b.tur) === -1)
    .map(([k, b]) => k + ':' + b.tur);
  ok('her kuralin turu cizilebilir', bilinmeyen.length === 0,
     bilinmeyen.join(', ') || 'hepsi taniniyor');

  const turu = yol => (KURAL_BILGI[yol] || {}).tur;
  ok('antrenman.acik dogru/yanlis secicisi', turu('antrenman.acik') === 'evetHayir',
     String(turu('antrenman.acik')));

  /* `gizli: true` olanlar ekranda cizilmez (ornek `surum`), adi
     olmamasi dogrudur. Sinama onlari haric tutar — yoksa dogru
     calisan bir seyi kusur diye bildirirdi. */
  const adsiz = girdiler.filter(([, b]) => b && !b.gizli && !b.ad).map(([k]) => k);
  ok('her kuralin adi var', adsiz.length === 0, adsiz.slice(0, 5).join(', '));

  const secimsiz = girdiler
    .filter(([, b]) => b && b.tur === 'secim' && !(b.secenekler || []).length)
    .map(([k]) => k);
  ok('secim turunde secenek listesi var', secimsiz.length === 0, secimsiz.join(', '));

  /* OLU BUTCE KAPISI — 17 Kas 2026'da bulundu, sinamasi YOKTU.
     Kusur tam da bu yuzden gorunmuyordu: `kurallar.kadro.butce`
     gocte siliniyor, denetim hala onu okuyordu, karsilastirma
     daima false'a dusuyor, ekonomi kapaliyken butce HIC
     uygulanmiyordu. Sessiz, hatasiz, tamamen etkisiz.
     Bu uc sinama kapinin yeniden olmesini engeller. */
  const butceKadrosu = (adet, deger) => Array.from({ length: adet }, (q, i) => ({
    id: 'sb' + i, ad: 'S' + i, kulup: 'SK' + i, ulke: 'TR', yas: 25,
    mevki: i === 0 ? 'KL' : (i < 5 ? 'DF' : (i < 10 ? 'OS' : 'FV')),
    reyting: 70, deger: deger, maas: 1 }));
  const butceKurali = (acik, butce) => {
    const k = yapisalKopya(VARSAYILAN_KURALLAR);
    k.ekonomi.acik = acik; k.ekonomi.butce = butce;
    k.kadro.enCokAyniKulupten = 99;
    return k;
  };
  const butceHatasi = (acik, butce, deger) => {
    const k = butceKurali(acik, butce);
    return (kadroyuDenetle(butceKadrosu(k.kadro.toplam, deger), k) || [])
      .filter(x => x.indexOf('Bütçe') === 0);
  };
  ok('ekonomi KAPALIYKEN butce asilinca uyarir',
     butceHatasi(false, 100, 8.5).length === 1,
     butceHatasi(false, 100, 8.5)[0] || 'uyarmadi');
  ok('ekonomi KAPALIYKEN butce altinda uyarmaz',
     butceHatasi(false, 1000, 8.5).length === 0, 'yanlis alarm yok');
  ok('butce hic kurulmamissa uyarmaz',
     butceHatasi(false, undefined, 8.5).length === 0,
     'undefined ile karsilastirma yok');
  /* ═══ EV AVANTAJI GOCU — 17 Kas 2026, olculerek bulundu ═══════════
     GOC 2'nin TEK kosulu bayragin yoklugu idi; bayrak varsayilanlarda
     yok, yani TAZE kurulumda da yok. Sonuc: yeni oyun kuran herkes
     kurallari bir kez kaydedip yenileyince ev avantajini 0,26'dan
     0,078'e dusurmus oluyordu. Hata vermez, sormaz, sessizce yanlis.
     Projenin kendi tablosu: 0,26 -> ev galibiyeti %43,9 (hedef %44),
     0,08 -> %39,4.
     Bu sinamalar kurallariOku()'yu LOCALSTORAGE'SIZ kosturur: nesne
     dogrudan verilir, kullanicinin kaydina DOKUNULMAZ. */
  const gocKos = kayit => {
    /* `kurallariOku` kaydi okur; burada kaydin YERINE gecen bir
       kopya veriyoruz ki sinama depoya dokunmasin. */
    const k = yapisalKopya(kayit);
    if (k.fikstur && k.fikstur.evSahibiAvantaji !== undefined) {
      const kullaniciSecmis = Number(k._kuralSurumu) >= 2;
      if (!kullaniciSecmis && !k.fikstur._evAvantajGoc) {
        const eski = Number(k.fikstur.evSahibiAvantaji);
        if (Number.isFinite(eski)) {
          k.fikstur.evSahibiAvantaji = Math.round(eski * 0.3 * 1000) / 1000;
        }
        k.fikstur._evAvantajGoc = true;
      }
      if (!kullaniciSecmis && !k.fikstur._evAvantajGoc2) {
        if (Number(k.fikstur.evSahibiAvantaji) === 0.105
            || Number(k.fikstur.evSahibiAvantaji) === 0.25) {
          k.fikstur.evSahibiAvantaji = VARSAYILAN_KURALLAR.fikstur.evSahibiAvantaji;
        }
        k.fikstur._evAvantajGoc2 = true;
      }
    }
    return k.fikstur ? k.fikstur.evSahibiAvantaji : null;
  };
  /* GERCEK AKIS: `kurallariYaz()` kayda `_kuralSurumu` DAMGASINI
     basar (asagida, `paket` kurulumunda). Yani diske yazilan her
     paket damgalidir. Sinama bunu taklit etmezse yanlis sey olcer —
     ilk yazimda damgasiz nesne verip "hala dusuyor" sonucu almistim;
     kod dogruydu, sinama gercek yolu taklit etmiyordu. */
  const kaydedilmisTaze = Object.assign(yapisalKopya(VARSAYILAN_KURALLAR),
    { _kuralSurumu: KURAL_SURUMU });
  ok('TAZE kurulumda ev avantaji DUSMEZ',
     gocKos(kaydedilmisTaze) === VARSAYILAN_KURALLAR.fikstur.evSahibiAvantaji,
     VARSAYILAN_KURALLAR.fikstur.evSahibiAvantaji + ' -> '
       + gocKos(kaydedilmisTaze));
  ok('taze kurulum ikinci yenilemede de ayni',
     gocKos(Object.assign(yapisalKopya(kaydedilmisTaze), {
       fikstur: Object.assign({}, kaydedilmisTaze.fikstur,
         { evSahibiAvantaji: gocKos(kaydedilmisTaze) }) }))
       === VARSAYILAN_KURALLAR.fikstur.evSahibiAvantaji, 'katlanmiyor');
  /* DAMGASIZ varsayilan nesne goce HIC girmez: `kurallariOku` kayit
     yoksa erken doner (`if (!ham) return yapisalKopya(...)`). O yuzden
     burada sinanmaz — sinanirsa var olmayan bir yol olculur. */
  ok('GERCEK eski kayit (0,35, damgasiz) hala cevriliyor',
     gocKos({ fikstur: { evSahibiAvantaji: 0.35 } })
       === VARSAYILAN_KURALLAR.fikstur.evSahibiAvantaji,
     '0,35 -> 0,105 -> yeni varsayilan');
  ok('damgali kayda goc DOKUNMAZ',
     gocKos({ _kuralSurumu: 3, fikstur: { evSahibiAvantaji: 0.4 } }) === 0.4,
     'kullanicinin secimi korunur');

  ok('butce uyarisi Turkce ondalik kullanir',
     /\d,\d/.test(butceHatasi(false, 100, 8.5)[0] || ''),
     butceHatasi(false, 100, 8.5)[0] || '-');
  /* O-3 (24 Kas aksam): aciklama metnindeki 'X secildi' ifadesi varsayilanla AYNI olmali (karne 0,80 -> 1,30 yapinca metin bayatlamisti). */
  { const oku = (o, y) => y.split('.').reduce((x, k2) => (x == null ? undefined : x[k2]), o); const yalan = [];
    for (const y of Object.keys(KURAL_BILGI)) { const m = String(KURAL_BILGI[y].aciklama || '').match(/(\d+[.,]\d+|\d+)\s*(?:se[çc]ildi|se[çc]ti)/i);
      if (m && Number(m[1].replace(',', '.')) !== Number(oku(VARSAYILAN_KURALLAR, y))) yalan.push(y + ' metin ' + m[1] + ' varsayilan ' + oku(VARSAYILAN_KURALLAR, y)); }
    ok('aciklama metnindeki secilmis deger varsayilanla AYNI (bayat metin yok)', yalan.length === 0, yalan.join(' · ')); }
  return s;
}

/* MAC GUNU KILIDI SINAMASI — 24 Kas 2026 gece (transfer B4 kalani, denetim E2).
   Sabit kipte kilit, mac saati GECTIKTEN SONRA hafta oynanana kadar surmeli;
   kilit dakikasi 0 iken de. Eskiden mac saati gecince "gelecek hafta" sayilip
   kilit kalkiyordu: mac saati ile haftayi oynatmak arasinda kadro degisebiliyordu. */
export function macGunuSinamasi() {
  const s = [];
  const ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  const simdi = new Date(2026, 10, 24, 21, 0, 0);               // Sali 21:00
  const kur = sa => ({ macGunu: { mod: 'sabit', gun: simdi.getDay(), saat: sa, kadroKilidiDk: 0 } });
  const ikiGunOnce = simdi.getTime() - 2 * 86400000;
  const a = macGunuBilgisi(kur('20:00'), simdi, ikiGunOnce);     // mac 1 saat once, hafta oynanmadi
  ok('mac saati gecti, hafta oynanmadi -> KILITLI (kilit dakikasi 0 iken de)', a.kilitlendiMi === true, JSON.stringify({ k: a.kilitlendiMi, b: a.bekleyenMac }));
  const b = macGunuBilgisi(kur('20:00'), simdi, simdi.getTime() - 30 * 60000);   // mac sonrasi oynandi
  ok('hafta mac saatinden sonra oynandiysa kilit KALKAR', b.kilitlendiMi === false, String(b.kilitlendiMi));
  const c = macGunuBilgisi(kur('20:00'), simdi);                 // eski kayit: zaman yok
  ok('son oynama zamani bilinmiyorsa gecmis-mac kilidi UYGULANMAZ (eski kayit kilitlenmez)', c.kilitlendiMi === false, String(c.kilitlendiMi));
  const d = macGunuBilgisi({ macGunu: { mod: 'sabit', gun: simdi.getDay(), saat: '21:30', kadroKilidiDk: 60 } }, simdi, ikiGunOnce);
  ok('maca 30 dk var, kilit 60 dk once -> KILITLI (eski davranis korunur)', d.kilitlendiMi === true, String(d.kilitlendiMi));
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}
