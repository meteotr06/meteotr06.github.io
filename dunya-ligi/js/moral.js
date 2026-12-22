// FORM ve MORAL — oyuncunun "bugünkü hali"
//
// Kaynak: Top Eleven rehberleri (mevki dışı oynatmak morali ve formu düşürür) ve
// Soccer Manager Worlds (moral düşünce oyuncunun DEĞERİ de düşer).
// Sıraya girişi: belge/FARK-VE-KARAR.md · "4. ALINACAKLAR" 4. madde.
//
// ----------------------------------------------------------------------------
// ÜÇ TASARIM KARARI ve SEBEPLERİ
//
// 1) FORM "son maçlardaki gol/asist" DEĞİLDİR.
//    Öyle olsaydı gol atmayan bir stoper sürekli dipte kalırdı — görevde
//    adı geçen tuzak tam olarak bu. Burada form, oyuncunun maç katkısının
//    KENDİ MEVKİ GRUBUNUN lig ortalamasına göre nerede durduğudur: stoper
//    stoperle, kaleci kaleciyle kıyaslanır.
//    Dahası: "bir stoper bir maçta ne kadar katkı yapar" sayısı TAHMİN
//    EDİLMİYOR, ligin kendisinden ÖLÇÜLÜYOR. Böylece kullanıcı golOrani,
//    kartOrani ya da kaleciEtkisi'ni değiştirdiğinde form kendiliğinden
//    yeniden ayarlanır; elle yazılmış bir "beklenen katkı" sayısı bayatlamaz.
//
// 2) HER SAYI YENİDEN HESAPLANIR, BİRİKTİRİLMEZ.
//    ceza.js bir defter tutup her hafta üzerine yazıyor (sayaç modeli).
//    Burası onun tersi: durumlar her çağrıda lig.sonuclar'dan SIFIRDAN
//    hesaplanır. Sebep: aynı hafta iki kez işlenirse sayaç modeli sessizce
//    yanlış sayı üretir, yeniden hesaplama üretemez. Fonksiyon idempotenttir.
//
// 3) KAPALIYKEN MOTOR BUGÜNKÜYLE AYNI DAVRANIR.
//    kurallar.moral.acik = false iken onbiriUygula() gelen diziyi aynen geri
//    verir (kopya bile üretmez) VE defteriYenile() lig.moralDefteri'ni
//    null'a çeker. İkincisi 11.11.2026 denetiminde eklendi: defter yazılı
//    kaldığı sürece piyasa.js (piyasa.js:404) defteri görüp kendi performans
//    terimini 0 işliyordu; moral'in çarpanı da 1 olduğu için performansın
//    fiyata etkisi TAMAMEN sıfırlanıyordu ve ekranda hiçbir yanlış sayı
//    görünmüyordu. Yani "kapalı" ayarı başka bir modülü sessizce kapatıyordu.
//
// ----------------------------------------------------------------------------
// HİÇBİR YERDE Math.random() YOK. Form ve moral tamamen lig.sonuclar'ın
// fonksiyonudur; maçlar tohumlu olduğu için bunlar da tohumlu sayılır.
// Aynı ligi yeniden kurup oynatınca aynı formlar çıkar.
// ----------------------------------------------------------------------------
//
// DÜZELTME GÜNLÜĞÜ — 11.11.2026 denetimi (belge/DENETIM-SONUCU.md · js/moral.js)
// Aşağıdaki dokuz ölümcül kusurun yerleri kodda "DÜZELTME n" diye işaretlendi:
//  1  Yuva eşlemesi artık KİMLİKTEN gelir, dizideki SIRADAN değil.
//  2  Saha bilgisi hiç yoksa takimOzeti SAYI DEĞİL null döner ('—' basılsın).
//  3  acik=false iken defter yazılmaz (piyasa kanalı sessizce kapanmasın).
//  4  Kural değeri sayı değilse uç sınır değil AÇIK VARSAYILAN kullanılır.
//  5  Pencere oyuncunun katıldığı haftadan başlar (yeni gelen ceza almasın).
//  6  Form ölçek tabanı ORANA bağlandı: katkı puanlarını topluca ölçeklemek
//     artık formu değiştirmiyor (eski mutlak taban değiştiriyordu).
//  7  Moral paydası her zaman ağırlıkların TOPLAMI: eksik bileşen kalanları
//     büyütmüyor, yapay takım ile kullanıcı takımı aynı seriden aynı morali
//     alıyor.
//  8  Deftere kural imzası yazılıyor; kural değişince defter BAYAT sayılır.
//  9  takimOzeti yalnız ÖLÇÜLEN kayıtları ortalıyor, iki ayrı bayrak dönüyor.
// Ayrıca: tanınmayan diziliş kodu artık 4-4-2 sanılmıyor, bant cetveli sıraya
// sokuluyor, ara sayılar Object.keys sırasına bağlı değil (dizi).
// Her düzeltmenin sınaması aşağıdaki kendiSinamasi() içinde.
// ----------------------------------------------------------------------------

import { mevkiGrubu } from './veri.js?v=1797931339';
import { dizilisBul } from './dizilis.js?v=1797931339';
import { karakter } from './kisilik.js?v=1797931339';

/** Grup uzaklığı için sıra: kaleciden forvete. */
const GRUP_SIRA = ['KL', 'DEF', 'OS', 'FOR'];

/**
 * FORM ve MORAL KURALLARI.
 * kurallar.js içine `moral: VARSAYILAN_MORAL` olarak eklenir; buradaki her
 * sayı arayüzden değiştirilebilir olmak zorunda (kullanıcı kuralı).
 *
 * Yanında "ÖLÇÜLDÜ" yazmayan her sayı TAHMİNDİR — bu projede hiçbir form/moral
 * ölçümü henüz koşulmadı. Ölçüm tarifi dosyanın sonundaki DENETIM bölümünde.
 */
export const VARSAYILAN_MORAL = {
  // false iken motor, piyasa ve ekran bugünkü haliyle çalışır (bkz. karar 3).
  acik: true,

  // --- pencere ve sönme ---------------------------------------------------
  // Son kaç maç "son maçlar" sayılır. 6 seçildi çünkü 14 haftalık sezonda
  // 6 maç sezonun ~%43'ü: ne tek maçla zıplayacak kadar kısa, ne sezon
  // ortalamasına dönüşecek kadar uzun. ÖLÇÜLMEDİ.
  pencere: 6,
  // Ağırlık = sonmeKat^i (i=0 en son maç). 0,70'te en son maç toplam
  // ağırlığın %34'ü, altıncı maç %6'sı olur. simulasyon.js'teki zirve
  // ağırlığıyla (k^i) aynı kalıp, bilerek. ÖLÇÜLMEDİ.
  sonmeKat: 0.70,
  // Az maçta form/moral ölçülemez. guven = n / (n + guvenK); sapma bu
  // güvenle çarpılır. guvenK=2 → 1 maçta %33, 5 maçta %71, 14 maçta %88.
  // Yani lig kurulduğunda bütün formlar tam 50, bütün moraller tam 60 olur
  // ve iki çarpan da tam 1,000'dir. Bu DOĞRULANABİLİR bir kimliktir.
  guvenK: 2,

  // --- form ölçeği --------------------------------------------------------
  formTaban: 50,       // grubunun tam ortalamasındaki oyuncunun formu
  formYayilim: 30,     // bir standart sapma kadar iyi olan +30 alır → 80
  // Sert sınır. DİKKAT (denetimde bulundu): z [-1,1] ve guven < 1 olduğu için
  // formülün doğal aralığı (20, 80)'dir — yani 15 ve 95'e ASLA ulaşılmaz.
  // Bu iki sayı bugün ÖLÜ; denetim()'in "sert sınıra dayandı" maddesi de bu
  // yüzden hiçbir şey yakalamaz. Bunu bilerek bırakıyorum (kullanıcı
  // formYayilim'ı büyütürse sınır gerçekten iş görür), ama denetim() artık
  // "bu sınır erişilemez, o madde ölü" diye AÇIKÇA yazıyor.
  formEnAz: 15,
  formEnCok: 95,
  // Ölçek tabanı: bir grupta herkes birbirinin aynısıysa standart sapma ~0
  // olur ve küçük bir fark sonsuz z üretir. Taban bunu keser.
  // DÜZELTME 6 — 'oran' kipi eklendi ve VARSAYILAN YAPILDI. Eski tek yol olan
  // MUTLAK taban (enAzSapma) yüzünden "katkı puanlarının mutlak büyüklüğü
  // sonucu değiştirmez" iddiası YANLIŞTI: bütün katkı puanları 100'e
  // bölündüğünde grup sapması 0,002'ye düşüyor, 0,15'lik mutlak taban devreye
  // giriyor ve 120 oyuncunun formu 50,0-50,4 arasında eziliyordu. 'oran'
  // kipinde taban = enAzSapmaOrani × (grubun ortalama |katkı| büyüklüğü),
  // yani katkı puanlarını k ile çarpmak hem sapmayı hem tabanı k ile çarpar;
  // z değişmez. İki sayı da ÖLÇÜLMEDİ (0,15 eski mutlak tabanla aynı rakam,
  // ama ANLAMI farklı: artık oran).
  enAzSapmaKipi: 'oran',   // 'oran' | 'mutlak'
  enAzSapmaOrani: 0.15,
  enAzSapma: 0.15,         // yalnız 'mutlak' kipinde kullanılır
  // Bir mevki grubunda en az bu kadar oynamış oyuncu yoksa o grubun formu
  // "ölçülemedi" sayılır (hepsi tabanda kalır). 8 takım × 1 kaleci = 8.
  // DÜZELTME: eski yorum sorunu görüp çözmeyen sayıyı seçiyordu — 2 takımlık
  // ligde kaleci sayısı 2 < 3 olduğu için KL grubunun formu HİÇ ölçülemiyordu.
  // Artık etkin eşik max(2, min(bu sayı, takım sayısı)): 8 takımda 3, 2
  // takımda 2. Eşiğin kendisi ÖLÇÜLMEDİ.
  enAzGrupOyuncu: 3,

  // --- maç katkı puanları -------------------------------------------------
  // Bu puanların MUTLAK büyüklüğü sonucu DEĞİŞTİRMEZ — ama yalnız
  // enAzSapmaKipi 'oran' iken. 'mutlak' kipte taban sabit kaldığı için bütün
  // puanları topluca küçültmek formları 50 civarına ezer, büyütmek de açar
  // (11.11.2026 denetiminde bulundu). Bir grup İÇİNDEKİ oranlar her iki kipte
  // de önemlidir. Hepsi ÖLÇÜLMEDİ.
  katkiPuanlari: {
    gol: 1.00,
    asist: 0.60,
    sari: -0.25,
    kirmizi: -1.00,
    galibiyet: 0.50,
    beraberlik: 0.20,
    maglubiyet: 0.00,
    // Gol yememek kaleci ve defans için gol atmak kadar değerlidir.
    temizKale: { KL: 1.00, DEF: 0.70, OS: 0.20, FOR: 0.00 },
    // Yenen her gol için. Forvetin yenen golde payı yok sayılıyor.
    yenenGol: { KL: -0.35, DEF: -0.25, OS: -0.08, FOR: 0.00 },
  },

  // --- moral --------------------------------------------------------------
  moralTaban: 60,      // nötr moral; yeni ligde herkes buradadır
  moralYayilim: 35,    // sapma ±1 iken moral 25 ↔ 95'e gider
  moralEnAz: 25,
  moralEnCok: 95,
  // Üç bileşenin ağırlığı. Toplamları 1 olmak ZORUNDA DEĞİL; kod kendini
  // mevcut bileşenlere göre normalleştirir (veri olmayan bileşen düşer).
  agirliklar: { sonuc: 0.45, mevkiUyumu: 0.30, oynamaSuresi: 0.25 },
  // Ölçülebilen bileşenlerin ağırlık payı bunun altındaysa moral HESAPLANMAZ,
  // tabanda bırakılır ve ekranda '—' görünür.
  // ÖLÇÜLDÜ (11.11.2026, bu dosyanın denetim koşusu): saha bilgisi olmayan
  // ESKİ kayıtlarda yalnız 'sonuc' ölçülebiliyor (pay 0,45). O hâlde üç maç
  // kazanan takımın ON BEŞ oyuncusunun hepsi moral 81 ve güç çarpanı 1,0126
  // çıkıyordu — tanımın üçte biriyle üretilmiş, ekranda hatasız görünen bir
  // sayı. 0,60 eşiği bunu kesiyor: 'sonuc' tek başına yetmez, 'sonuc+sure'
  // (0,70) ya da 'sonuc+uyum' (0,75) yeter.
  // NOT (DÜZELTME 7'den sonra): 81,0 sayısı ESKİ paydanın (yalnız ölçülen
  // ağırlıklar) sonucuydu. Payda artık ağırlıkların toplamı olduğu için aynı
  // hâlde sayı 69,5 olurdu — yine de eşik devrede, yine kesiliyor. Eşiğin
  // kendisi değişmedi; ÖLÇÜLDÜ iddiası "eşik bu durumu keser"e aittir.
  enAzBilesenAgirligi: 0.60,
  // Oyuncu pencere içindeki maçların bu kadarında oynarsa moral açısından
  // tatmin olmuş sayılır. 15 kişilik kadrodan 11'i sahaya çıkıyor, yani
  // 4 oyuncu zorunlu olarak yedek; 0,55 rotasyona yer bırakır ama hiç
  // oynamayanı da cezalandırır. ÖLÇÜLMEDİ.
  oynamaBeklentisi: 0.55,
  // Mevki uyumu puanları (1 = kendi mevkisi). Bunlar MORAL içindir;
  // dizilis.js'te otomatik onbir için AYRI bir ceza cetveli var
  // (0/4/13/20/35 reyting puanı). İki cetvelin işi farklı, ikisi de
  // ÖLÇÜLMEDİ; biri değişirse diğeri kendiliğinden değişmez.
  uyumPuanlari: { tam: 1.00, ikincil: 0.85, komsu: 0.45, yabanci: 0.20, kaleci: 0.00 },
  // DÜZELTME 7 — VARSAYILAN true'dan FALSE'a çevrildi.
  // true: maçın saha bilgisi yoksa mevki uyumunun ağırlığı PAYDADAN da düşer,
  //       yani kalan bileşenler büyür. Ölçtüm: üç maç kazanan kullanıcı takımı
  //       moral 69,5 (payda 1,00) alırken, dizilişi bilinmeyen yapay takım
  //       aynı üç galibiyetten 73,5 (payda 0,70) alıyordu; üç mağlubiyette de
  //       50,5'e karşı 46,5. Yani yapay takımların morali 1,43 kat daha oynak
  //       oluyordu — iyi giden yapay takım fazladan güçleniyor, kötü giden
  //       fazladan zayıflıyordu. (Hesap kendiSinamasi'nda yeniden koşuyor.)
  // false: eksik bileşen payda içinde KALIR, sapması 0 sayılır; ölçülen pay
  //       yine yalnız gerçekten ölçülen ağırlıklardan sayılır, yani
  //       enAzBilesenAgirligi eşiği aynen iş görür.
  // true değeri yalnız eski davranışı geri almak için duruyor.
  uyumVeriYoksaDus: false,
  // Mevki uyumunun SAHİBİ hangi modül? (sessiz çift sayımı önleyen kural;
  // piyasa.js'in 'performansKaynagi' kalıbının aynısı.)
  //   'oto'   : kurallar.uyum.acik varsa uyum.js sahiptir → buradaki ağırlık 0
  //   'kendi' : her zaman moral.js işler
  //   'uyum'  : her zaman uyum.js'e bırakılır → buradaki ağırlık 0
  //   'yok'   : mevki uyumu hiç işlenmez
  // SEBEP: uyum.js (uyum.js:412 uyumuUygula) mevki uyumsuzluğunu doğrudan
  // özelliklere uyguluyor; moral.js aynı uyumsuzluğu uyumPuanlari → moral →
  // gucCarpani → AYNI özellikler yolundan ikinci kez cezalandırıyordu.
  // Ekranda tek bir yanlış sayı görünmüyor, ceza iki kat iniyordu.
  uyumKaynagi: 'oto',

  // --- güce etkisi --------------------------------------------------------
  // Çarpan = 1 + (form-50)/100 × formGucEtkisi + (moral-60)/100 × moralGucEtkisi
  // 0,12 sayısı uydurulmadı: kurallar.simulasyon.formEtkisi zaten 0,12 olarak
  // yazılmıştı ama hiçbir yerde OKUNMUYORDU (ölü anahtar). Kullanıcının
  // yazdığı niyet korunuyor. "Uydurulmadı" DEMEK "ölçüldü" DEMEK DEĞİL: bu
  // motorda ne üreteceği ÖLÇÜLMEDİ.
  // DÜZELTME (yanlış sayı): eski yorum "Uçta +%5,4, dipte −%4,2" yazıyordu;
  // hem rakamlar hem asimetrinin YÖNÜ yanlıştı. Gerçek uçlar — form (20, 80),
  // moral (25, 75,75; çünkü sapma yukarıda en çok +0,45, aşağıda −1,00):
  //   en çok  1 + 0,30×0,12 + 0,1575×0,06 = 1,04545 → +%4,5
  //   en az   1 − 0,30×0,12 − 0,3500×0,06 = 0,9430  → −%5,7
  // Yani aşağı taraf daha büyük; bu, dosyanın kendi asimetri gerekçesiyle
  // (moral kazanmaktan çok kaybetmeye açıktır) uyumlu. gucCarpanEnAz 0,88 ve
  // EnCok 1,12 bu yüzden bugün ERİŞİLEMEZ — denetim() bunu artık yazıyor.
  // Sayılar kendiSinamasi()'nın 'carpanAraligi' satırında yeniden üretiliyor.
  formGucEtkisi: 0.12,
  moralGucEtkisi: 0.06,
  gucCarpanEnAz: 0.88,   // sert sınır: form/moral bir oyuncuyu yok edemez
  gucCarpanEnCok: 1.12,

  // --- REHAVET / TATLI NOKTA (8 Ara 2026, kullanıcı kararı: "Moralde tatlı nokta eklensin") ---
  // Kaynak fikir: EA FC 25 kariyer modu — moral çok yükselince oyuncu rehavete girer, performansı düşer.
  // Moral, oyuncunun tatlı noktasına (Ep) kadar eskisi gibi güç verir; üstünde ETKİN moral geri çekilir:
  //   Ep    = rehavetEsik + (profesyonellik − 10) × rehavetProfesyonellik   (profesyonellik kisilik.js, 1-20)
  //   etkin = moral ≤ Ep ? moral : max(moralEnAz, Ep − (moral − Ep) × rehavetKat)
  // Varsayılanda Ep 80,5 (profesyonellik 1) ile 90 (20) arasıdır. Maç sonuçlarından gelen doğal moralin
  // formül tavanı (uclar()): uyum uyum.js'teyken (VARSAYILAN, kurallar.uyum.acik) 60 + 35 × 0,45/0,70 = 82,5;
  // moral.js'teyken 75,75. Yani doğal yoldan yalnız profesyonelliği 1-4 olan oyuncu, 80,5-82,5 arasında ve
  // en çok −%0,5 rehavete girebilir (6 sezonda ölçülen doğal en yüksek moral 79,9: pratikte hiç).
  // Rehavete asıl prim, ödül, söz ve tavır EKLERİ sokar — parayı fazla basan yönetici karşılığını alamaz.
  // Örnek: profesyonellik 10, moral 95, form 50 → etkin 55 → güç 0,997.
  // YALNIZ güç; piyasa değeri (degerCarpani) rehavetten etkilenmez.
  // Üç sayı da TAHMİN, ÖLÇÜLMEDİ. rehavetAcik=false iken güç eski formülle BİT BİT aynıdır (moral-rehavet-sinama.js).
  rehavetAcik: true,
  rehavetEsik: 85,
  rehavetKat: 3,
  rehavetProfesyonellik: 0.5,
  ozellikTavan: 99,      // çarpılan özellik bu değeri geçmez

  // --- piyasa değerine etkisi --------------------------------------------
  // Bu modül SADECE çarpanı üretir; fiyatı piyasa modülü hesaplar.
  // Güce etkisinden ~2,5 kat büyük: piyasa performansa güçten daha çok
  // tepki verir (Soccer Manager Worlds kalıbı). ÖLÇÜLMEDİ — 2,5 oranının
  // dayanağı yok, yalnız bir kalıp.
  // Gerçek uçlar (yukarıdaki form/moral uçlarıyla): en çok 1,1215, en az
  // 0,8400. Yani degerCarpanEnAz 0,80 ve EnCok 1,25 da bugün ERİŞİLEMEZ.
  // UYARI: piyasa.js aynı iki sayıyı (0,80 / 1,25) kendi bandında da
  // tutuyor (piyasa.js:453-460); biri değişirse diğeri değişmez. Tek sahip
  // seçilene kadar bu iki yerde aynı sayı duruyor — ekranda ikisi de görünürse
  // kullanıcı hangisini düzenlediğini bilemez.
  formDegerEtkisi: 0.30,
  moralDegerEtkisi: 0.20,
  degerCarpanEnAz: 0.80,
  degerCarpanEnCok: 1.25,

  // --- ekrandaki yazılar --------------------------------------------------
  // [enAzDeger, yazi] — sıra önemli DEĞİL: bant() cetveli büyükten küçüğe
  // kendisi sıralıyor. (Eskiden sıralı varsayıyordu; kullanıcı artan sırada
  // girerse ilk eşleşen [0,...] olup HERKES 'Dipte'/'İsyanda' görünüyordu.)
  formBantlari: [[80, 'Uçuşta'], [62, 'İyi'], [42, 'Normal'], [28, 'Düşük'], [0, 'Dipte']],
  moralBantlari: [[85, 'Coşkulu'], [70, 'Mutlu'], [52, 'Normal'], [38, 'Küskün'], [0, 'İsyanda']],
};

/**
 * DÜZELTME 4 — Bir kural değerini sayıya çevirir; SONLU DEĞİLSE açıkça
 * verilen varsayılanı döner.
 *
 * NE YANLIŞTI: eski sinirla() sonlu olmayan girdide sessizce `enAz`
 * döndürüyordu, yani bir yazım hatası hataya değil MAKUL GÖRÜNEN UÇ BİR
 * SAYIYA dönüşüyordu. Kural kutusuna Türkçe ondalık yazmak yetiyordu:
 * Number('0,70') = NaN → sönme katı 0,01 → ekranda "pencere 6" yazılı
 * dururken form yalnızca son maçtan hesaplanıyordu (son maçın payı %99) ve
 * denetim() boş dönüyordu. Aynı tipo oynamaBeklentisi'nde oynamama cezasını
 * tamamen öldürüyor, formTaban'da çarpanı 0,88'e indirip her oyuncuyu
 * sessizce %12 zayıflatıyordu.
 * @param {*} deger kuraldan okunan değer
 * @param {number} varsayilan sonlu değilse dönecek sayı
 * @returns {number}
 */
function sayi(deger, varsayilan) {
  const v = Number(deger);
  if (isFinite(v)) return v;
  const y = Number(varsayilan);
  return isFinite(y) ? y : 0;
}

/**
 * Sayıyı iki sınır arasına sıkıştırır.
 * @param {*} x sıkıştırılacak değer
 * @param {number} enAz alt sınır
 * @param {number} enCok üst sınır
 * @param {number} yedek x sonlu değilse kullanılacak değer (DÜZELTME 4)
 * @returns {number}
 */
function sinirla(x, enAz, enCok, yedek) {
  let v = Number(x);
  if (!isFinite(v)) v = Number(yedek);
  if (!isFinite(v)) v = Number(enAz);
  if (!isFinite(v)) return 0;
  const a = Number(enAz), b = Number(enCok);
  if (!isFinite(a) || !isFinite(b)) return v;
  // Sınırlar ters girilmişse (enAz > enCok) eskiden HERKES enAz'a (örn. 95'e)
  // oturuyordu. min/max ile sıra önemsiz; ters giriş denetim()'de bildirilir.
  const alt = Math.min(a, b), ust = Math.max(a, b);
  return v < alt ? alt : (v > ust ? ust : v);
}

/** 1e-6'ya yuvarlar. Ölçek bağımsızlığı için 1e-3 yerine bu kullanılıyor. */
function yuvarla6(v) { return Math.round(v * 1e6) / 1e6; }
/** 1e-3'e yuvarlar (ekranda gösterilen ara sayılar). */
function yuvarla3(v) { return Math.round(v * 1000) / 1000; }

/** kurallar.moral'ı güvenle getirir; yoksa varsayılan. */
function kuralAl(kurallar) {
  const m = (kurallar || {}).moral;
  if (!m || typeof m !== 'object') return VARSAYILAN_MORAL;
  // Eksik anahtar varsa varsayılandan tamamla (kurallar.js birleştirmesi
  // çalışmazsa bile sayı 'undefined' olarak ekrana sızmasın).
  return Object.assign({}, VARSAYILAN_MORAL, m);
}

/** TEK KAPI (8 Ara 2026): moral acik mi — defteriYenile ile AYNI olcut. Prim, sezon primi gibi yalniz moral
    uzerinden etki eden ozellikler buna bakar; moral kapaliyken etkisiz soz verilmez, para odenmez. */
export function moralAcikMi(kurallar) { return !!kuralAl(kurallar).acik; }

/**
 * Mevki uyumunu KİM işliyor? (sessiz çift sayımı önleyen sahiplik kuralı)
 * @param {object} kurallar tüm kurallar (kurallar.uyum'a da bakar)
 * @param {object} m kuralAl(kurallar) çıktısı
 * @returns {'kendi'|'uyum'|'yok'}
 */
function uyumSahibi(kurallar, m) {
  const k = (m || VARSAYILAN_MORAL).uyumKaynagi || 'oto';
  if (k === 'kendi') return 'kendi';
  if (k === 'uyum') return 'uyum';
  if (k === 'yok') return 'yok';
  // 'oto': uyum.js bağlıysa ve açıksa sahip O'dur.
  const u = (kurallar || {}).uyum;
  return (u && typeof u === 'object' && u.acik) ? 'uyum' : 'kendi';
}

/**
 * Deftere yazılan KURAL PARMAK İZİ (DÜZELTME 8).
 * Anahtar sırasından bağımsız, tohumlu (rastgelelik yok) kısa bir imza.
 * NE YANLIŞTI: defterin bayatlığı YALNIZCA haftaya bakıyordu. Kullanıcı aynı
 * hafta içinde formGucEtkisi'ni 0,12'den 0,40'a çıkarıp "Haftayı oynat"a
 * basınca onbiriUygula defterde SAKLI eski çarpanı uyguluyordu: ekranda yeni
 * kural yazılı, maç eski kuralla oynanıyordu ve denetim() "defter taze" diyordu.
 * Uyum sahipliği de imzaya giriyor, çünkü kurallar.uyum.acik değişince
 * moral'in uyum ağırlığı da değişir.
 * @param {object} kurallar
 * @returns {string} 8 haneli onaltılık imza
 */
export function kuralImzasi(kurallar) {
  const m = kuralAl(kurallar);
  const metin = duzenliJson({ m, uyumSahibi: uyumSahibi(kurallar, m) });
  let h = 0x811c9dc5;                                  // FNV-1a 32 bit
  for (let i = 0; i < metin.length; i++) {
    h ^= metin.charCodeAt(i);
    h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
  }
  return ('0000000' + h.toString(16)).slice(-8);
}

/** Anahtarları sıralayarak JSON üretir (imza anahtar sırasına bağlı olmasın). */
function duzenliJson(d) {
  if (Array.isArray(d)) return '[' + d.map(duzenliJson).join(',') + ']';
  if (d && typeof d === 'object') {
    return '{' + Object.keys(d).sort()
      .map(k => JSON.stringify(k) + ':' + duzenliJson(d[k])).join(',') + '}';
  }
  return JSON.stringify(d === undefined ? null : d);
}

/**
 * Diziliş kodunun yuva cetveli; KOD TANINMIYORSA null.
 * NE YANLIŞTI: dizilis.js'in dizilisBul() işlevi tanımadığı kodda İLK dizilişi
 * (4-4-2) döndürüyor. Eski kod bunu olduğu gibi kabul ediyordu, yani '433'
 * yazım hatasıyla bozulsa bile uyum 4-4-2 yuvalarıyla ÖLÇÜLÜYOR görünüyordu.
 * @param {string} kod
 * @returns {Array|null}
 */
function dizilisYuvalari(kod) {
  if (!kod) return null;
  const d = dizilisBul(kod);
  if (!d || d.kod !== kod || !Array.isArray(d.yuvalar) || !d.yuvalar.length) return null;
  return d.yuvalar;
}

/**
 * DÜZELTME 1 — Maç kaydındaki onbiri çözümler: kimlikler VE kimlik→yuva eşlemesi.
 *
 * NE YANLIŞTI: eski kod "onbir dizisindeki sıra = diziliş yuvasının sırası"
 * varsayıyordu (`kimlikler.indexOf(id)` → `yuvalar[o indis]`). Bu sırayı bugün
 * ÜRETEN kod yolu yok: simulasyon.js:112 eksik kalan sabit onbiri
 * `concat(yedek)` ile DİZİNİN SONUNA ekliyor, ceza.js cezalıyı diziden
 * çıkarıyor, ilkOnbir() ise yuva sırasıyla hiç ilgisi olmayan bir sıra veriyor.
 * Somut: 4-4-2'de 3. yuvadaki stoper cezalı olunca indis 3-9 bir kaydı, indis
 * 10 yabancı oluyor; sağ bek SLK yuvasında, kanat OS yuvasında sayılıyor,
 * hepsi kendi mevkisinde oynadığı hâlde uyum 1,00 yerine 0,45/0,20 çıkıyor ve
 * 15 oyuncunun morali bir maçta düşüyordu. Üstelik `y.length === kimlikler
 * .length` (11=11) tuttuğu için denetim() hiçbir şey bildirmiyordu.
 *
 * Artık yuva YALNIZCA kimlikle gelir:
 *   · {id, yuva:{ister:[...]}} ya da {id, _yuva:{...}} (uyum.js'in biçimi)
 *   · {id, yuvaIndis:n} ya da {id, yuva:n} + maçın diziliş kodu
 * Hiçbir kayıt yuva taşımıyorsa uyum O MAÇ İÇİN ÖLÇÜLEMEDİ sayılır; sıradan
 * TAHMİN EDİLMEZ.
 * @param {Array} liste kimlik dizgisi ya da oyuncu/çift nesnesi dizisi
 * @param {string} dizilisKodu maç kaydındaki ev/dep diziliş kodu
 * @returns {{kimlikler:Array<string>, yuvalar:object, yuvaBilgisi:boolean}|null}
 */
function onbirCozumle(liste, dizilisKodu) {
  if (!Array.isArray(liste) || !liste.length) return null;
  const cetvel = dizilisYuvalari(dizilisKodu);
  const kimlikler = [];
  const yuvalar = {};          // oyuncuId → yuva nesnesi (ya da yok)
  let yuvaSayisi = 0;
  for (const x of liste) {
    if (x && typeof x === 'object') {
      const id = x.id;
      kimlikler.push(id);
      let y = null;
      const dogrudan = x._yuva || x.yuva;
      if (dogrudan && typeof dogrudan === 'object' && Array.isArray(dogrudan.ister)) {
        y = dogrudan;
      } else {
        const i = Number(x.yuvaIndis !== undefined ? x.yuvaIndis
          : (typeof x.yuva === 'number' ? x.yuva : NaN));
        if (isFinite(i) && cetvel && i >= 0 && i < cetvel.length) y = cetvel[i];
      }
      if (y && id !== undefined && id !== null) { yuvalar[id] = y; yuvaSayisi++; }
    } else {
      kimlikler.push(x);
    }
  }
  return { kimlikler, yuvalar, yuvaBilgisi: yuvaSayisi > 0 };
}

/**
 * Oyuncunun bir yuvaya moral açısından uyumu (0-1).
 * @param {object} oyuncu
 * @param {object} yuva dizilis.js yuvası ({ister:[...]} )
 * @param {object} m kurallar.moral
 * @returns {number|null} yuva tanınmazsa null
 */
export function yuvaUyumu(oyuncu, yuva, m) {
  const u = (m || VARSAYILAN_MORAL).uyumPuanlari || VARSAYILAN_MORAL.uyumPuanlari;
  if (!oyuncu || !yuva || !Array.isArray(yuva.ister) || !yuva.ister.length) return null;
  const i = yuva.ister.indexOf(oyuncu.mevki);
  if (i === 0) return Number(u.tam);
  if (i > 0) return Number(u.ikincil);
  const a = mevkiGrubu(oyuncu.mevki);
  const b = mevkiGrubu(yuva.ister[0]);
  // Kaleci yer değiştiremez: ya kalede kaleci oynar ya moral çöker.
  if (a === 'KL' || b === 'KL') return Number(u.kaleci);
  const mesafe = Math.abs(GRUP_SIRA.indexOf(a) - GRUP_SIRA.indexOf(b));
  return mesafe <= 1 ? Number(u.komsu) : Number(u.yabanci);
}

/**
 * Bir oyuncunun TEK maçtaki ham katkısı.
 * Mutlak büyüklüğü önemli değil (form grup ortalamasına normalleniyor),
 * bir grup içindeki oranlar önemli.
 * @param {object} mac lig.sonuclar kaydı
 * @param {object} oyuncu
 * @param {boolean} evMi oyuncu ev sahibi tarafta mı oynadı
 * @param {object} m kurallar.moral
 * @returns {number}
 */
export function macHamKatkisi(mac, oyuncu, evMi, m) {
  const p = (m || VARSAYILAN_MORAL).katkiPuanlari || VARSAYILAN_MORAL.katkiPuanlari;
  const grup = mevkiGrubu(oyuncu.mevki);
  const benim = evMi ? Number(mac.evGol) || 0 : Number(mac.depGol) || 0;
  const rakip = evMi ? Number(mac.depGol) || 0 : Number(mac.evGol) || 0;

  let ham = benim > rakip ? Number(p.galibiyet) || 0
    : (benim < rakip ? Number(p.maglubiyet) || 0 : Number(p.beraberlik) || 0);

  for (const o of (mac.olaylar || [])) {
    if (o.tur === 'gol') {
      if (o.oyuncuId === oyuncu.id) ham += Number(p.gol) || 0;
      if (o.asistId === oyuncu.id) ham += Number(p.asist) || 0;
    } else if (o.oyuncuId === oyuncu.id) {
      if (o.tur === 'sari') ham += Number(p.sari) || 0;
      else if (o.tur === 'kirmizi') ham += Number(p.kirmizi) || 0;
    }
  }

  if (rakip === 0) ham += Number((p.temizKale || {})[grup]) || 0;
  else ham += rakip * (Number((p.yenenGol || {})[grup]) || 0);

  // DÜZELTME 6'nın ikinci yarısı: eskiden 0,001'e yuvarlanıyordu. Katkı
  // puanlarını topluca 100'e bölen kullanıcıda ham katkılar 0,01 düzeyine
  // iner ve yuvarlama farkları ÖLÇEĞİ bozardı. 1e-6 ile ölçek bağımsızlığı
  // pratikte korunuyor (tam değil: çok uç ölçeklerde yuvarlama hâlâ konuşur).
  return yuvarla6(ham);
}

/** Form/moral yoksa kullanılacak nötr durum. Çarpanları tam 1,000'dir. */
export function bosDurum(kurallar, oyuncu) {
  const m = kuralAl(kurallar);
  return {
    id: oyuncu ? oyuncu.id : null,
    ad: oyuncu ? oyuncu.ad : '',
    takim: null,
    mevki: oyuncu ? oyuncu.mevki : null,
    grup: oyuncu ? mevkiGrubu(oyuncu.mevki) : null,
    form: sayi(m.formTaban, VARSAYILAN_MORAL.formTaban), formTemel: true,
    moral: sayi(m.moralTaban, VARSAYILAN_MORAL.moralTaban), moralTemel: true,
    oynanan: 0, pencereMac: 0, katildigiHafta: null,
    ortHam: null, grupOrt: null, grupSapma: null, formOlcek: null,
    z: 0, formGuven: 0,
    sonucBileseni: null, uyumBileseni: null, sureBileseni: null,
    uyumOlculdu: false, uyumSahibi: 'kendi',
    moralSapma: 0, moralGuven: 0, bilesenPayi: 0, moralPaydasi: null,
    gucCarpani: 1, degerCarpani: 1,
  };
}

/**
 * Oyuncunun güç çarpanı: hücum/orta/defans/kaleci/hız/reyting bununla çarpılır.
 * form 50 ve moral 60 iken TAM 1 döner (doğrulanabilir kimlik).
 * @param {object} durum durumlariHesapla çıktısındaki bir kayıt
 * @param {object} kurallar
 * @returns {number}
 */
export function gucCarpani(durum, kurallar) {
  const m = kuralAl(kurallar);
  if (!m.acik || !durum) return 1;
  // DÜZELTME 4: sonlu olmayan bir girdide (bozuk kural, NaN form) eskiden
  // gucCarpanEnAz (0,88) dönüyordu — her oyuncu sessizce %12 zayıf. Artık
  // yedek değer 1, yani "etkisi yok" tarafına düşüyor.
  const f = (sayi(durum.form, m.formTaban) - sayi(m.formTaban, VARSAYILAN_MORAL.formTaban)) / 100;
  // REHAVET: tatlı noktanın üstünde moralin yerine ETKİN moral girer (altında aynı sayı, eski formül).
  const o = (rehavetHam(durum, m).etkin - sayi(m.moralTaban, VARSAYILAN_MORAL.moralTaban)) / 100;
  const c = 1 + f * sayi(m.formGucEtkisi, 0) + o * sayi(m.moralGucEtkisi, 0);
  return Math.round(sinirla(c,
    sayi(m.gucCarpanEnAz, VARSAYILAN_MORAL.gucCarpanEnAz),
    sayi(m.gucCarpanEnCok, VARSAYILAN_MORAL.gucCarpanEnCok), 1) * 10000) / 10000;
}

/* Profesyonellik (1-20) kimlikten, kisilik.js ile AYNI kapı. Kimlik yoksa 10 (nötr). karakter() tohumlu
   (aynı kimlik hep aynı sayı); gucCarpani sık çağrıldığı için önbellekte tutulur. */
const _profOnbellek = new Map();
function profesyonellikOku(id) {
  if (id === null || id === undefined) return 10;
  const k = String(id);
  let p = _profOnbellek.get(k);
  if (p === undefined) {
    p = Number(karakter({ id }).profesyonellik) || 10;
    if (_profOnbellek.size > 60000) _profOnbellek.clear();
    _profOnbellek.set(k, p);
  }
  return p;
}

/* Ham rehavet hesabı (yuvarlamasız): {acik, esik, moral, etkin, rehavette}. m = kuralAl() çıktısı. */
function rehavetHam(durum, m) {
  const moral = sayi(durum && durum.moral, m.moralTaban);
  const esik = sayi(m.rehavetEsik, VARSAYILAN_MORAL.rehavetEsik)
    + (profesyonellikOku(durum && durum.id) - 10) * sayi(m.rehavetProfesyonellik, VARSAYILAN_MORAL.rehavetProfesyonellik);
  const acik = !!m.acik && !!m.rehavetAcik && !!durum;
  if (!acik || !(moral > esik)) return { acik, esik, moral, etkin: moral, rehavette: false };
  const kat = Math.max(0, sayi(m.rehavetKat, VARSAYILAN_MORAL.rehavetKat));
  const etkin = Math.max(sayi(m.moralEnAz, VARSAYILAN_MORAL.moralEnAz), esik - (moral - esik) * kat);
  return { acik, esik, moral, etkin, rehavette: true };
}

/**
 * REHAVET BİLGİSİ — ekran ve duygu için TEK KAPI (gucCarpani aynı hesabı kullanır).
 * @returns {{rehavette:boolean, esik:number, moral:number, etkinMoral:number}} esik = bu oyuncunun tatlı noktası
 */
export function rehavetBilgisi(durum, kurallar) {
  const r = rehavetHam(durum, kuralAl(kurallar));
  const y2 = v => Math.round(v * 100) / 100;
  return { rehavette: r.rehavette, esik: y2(r.esik), moral: y2(r.moral), etkinMoral: y2(r.etkin) };
}

/**
 * Oyuncunun PİYASA DEĞERİ çarpanı. Bu modül fiyat HESAPLAMAZ, sadece çarpanı
 * üretir; piyasa modülü bunu kendi fiyatıyla çarpar.
 *
 * UYARI (sessiz yanlış sayı riski): bu çarpan ekonomi.fiyat()'ın kadro değeri
 * hesabına GİRMEMELİ. Girerse hiç oyuncu almayan bir takım, sırf kötü
 * oynadığı için 5. haftada "bütçe aşıldı" uyarısı alır. Çarpan transfer ve
 * satış fiyatı içindir.
 * @param {object} durum
 * @param {object} kurallar
 * @returns {number}
 */
export function degerCarpani(durum, kurallar) {
  const m = kuralAl(kurallar);
  if (!m.acik || !durum) return 1;
  // DÜZELTME 4: sonlu olmayan girdide eskiden 0,80 dönüyordu, yani bozuk bir
  // kural yüzünden her oyuncu sessizce %20 ucuzluyordu. Yedek artık 1.
  const f = (sayi(durum.form, m.formTaban) - sayi(m.formTaban, VARSAYILAN_MORAL.formTaban)) / 100;
  const o = (sayi(durum.moral, m.moralTaban) - sayi(m.moralTaban, VARSAYILAN_MORAL.moralTaban)) / 100;
  const c = 1 + f * sayi(m.formDegerEtkisi, 0) + o * sayi(m.moralDegerEtkisi, 0);
  return Math.round(sinirla(c,
    sayi(m.degerCarpanEnAz, VARSAYILAN_MORAL.degerCarpanEnAz),
    sayi(m.degerCarpanEnCok, VARSAYILAN_MORAL.degerCarpanEnCok), 1) * 10000) / 10000;
}

/**
 * FORMÜLÜN GERÇEKTEN ULAŞABİLDİĞİ UÇLAR.
 * Kuralların yanındaki "+%5,4 / −%4,2" gibi yorumların ekrandan bağımsız
 * doğrulanabilmesi için var: sayıyı yorumdan değil BURADAN okuyun.
 * Uçlar AÇIK uçtur — guven her zaman 1'den küçük olduğu için formül bu
 * değerlere yaklaşır, tam değmez.
 * @param {object} kurallar
 * @returns {{formEnAz:number, formEnCok:number, moralEnAz:number,
 *            moralEnCok:number, gucEnAz:number, gucEnCok:number,
 *            degerEnAz:number, degerEnCok:number}}
 */
export function uclar(kurallar) {
  const m = kuralAl(kurallar);
  const ag = m.agirliklar || VARSAYILAN_MORAL.agirliklar;
  const s = Math.max(0, sayi(ag.sonuc, 0));
  const uy = uyumSahibi(kurallar, m) === 'kendi' ? Math.max(0, sayi(ag.mevkiUyumu, 0)) : 0;
  const sr = Math.max(0, sayi(ag.oynamaSuresi, 0));
  const hepsi = s + uy + sr;
  const fT = sayi(m.formTaban, VARSAYILAN_MORAL.formTaban);
  const fY = sayi(m.formYayilim, VARSAYILAN_MORAL.formYayilim);
  const mT = sayi(m.moralTaban, VARSAYILAN_MORAL.moralTaban);
  const mY = sayi(m.moralYayilim, VARSAYILAN_MORAL.moralYayilim);
  // Moral sapması YUKARI yönde yalnız 'sonuc' bileşeninden gelebilir: uyum ve
  // süre bileşenlerinin nötr noktası 1'dir, yani sapmaları [-1, 0]'dır.
  const sapmaEnCok = hepsi > 0 ? s / hepsi : 0;
  const formEnAz = fT - fY, formEnCok = fT + fY;
  const moralEnAz = mT - mY, moralEnCok = mT + mY * sapmaEnCok;
  const d4 = v => Math.round(v * 10000) / 10000;
  const c = (form, moral, fa, ma) => d4(1
    + (form - fT) / 100 * sayi(m[fa], 0)
    + (moral - mT) / 100 * sayi(m[ma], 0));
  // REHAVET (8 Ara 2026): güç uçları ETKİN moralden. Tatlı nokta profesyonelliğe göre [eAlt, eUst] aralığında;
  // etkin moral tatlı noktada tepe yapar, üstünde düşer → en çok = min(moralEnCok, eUst), en az = iki ucun küçüğü (eAlt ile).
  // Varsayılanda uçlar DEĞİŞMEZ: doğal tavan 82,5 (ya da 75,75) ≤ eUst 90 ve etkin(82,5; 80,5) = 74,5 > moralEnAz.
  // Değer uçları rehavetten etkilenmez.
  let gMoralEnCok = moralEnCok, gMoralEnAz = moralEnAz;
  if (m.acik && m.rehavetAcik) {
    const rE = sayi(m.rehavetEsik, VARSAYILAN_MORAL.rehavetEsik), rP = sayi(m.rehavetProfesyonellik, VARSAYILAN_MORAL.rehavetProfesyonellik);
    const rK = Math.max(0, sayi(m.rehavetKat, VARSAYILAN_MORAL.rehavetKat)), taban = sayi(m.moralEnAz, VARSAYILAN_MORAL.moralEnAz);
    const eUst = Math.max(rE + 10 * rP, rE - 9 * rP), eAlt = Math.min(rE + 10 * rP, rE - 9 * rP);
    const etkin = (x, E) => x <= E ? x : Math.max(taban, E - (x - E) * rK);
    gMoralEnCok = Math.min(moralEnCok, eUst);
    gMoralEnAz = Math.min(etkin(moralEnAz, eAlt), etkin(moralEnCok, eAlt));
  }
  return {
    formEnAz: d4(formEnAz), formEnCok: d4(formEnCok),
    moralEnAz: d4(moralEnAz), moralEnCok: d4(moralEnCok),
    gucEnAz: c(formEnAz, gMoralEnAz, 'formGucEtkisi', 'moralGucEtkisi'),
    gucEnCok: c(formEnCok, gMoralEnCok, 'formGucEtkisi', 'moralGucEtkisi'),
    degerEnAz: c(formEnAz, moralEnAz, 'formDegerEtkisi', 'moralDegerEtkisi'),
    degerEnCok: c(formEnCok, moralEnCok, 'formDegerEtkisi', 'moralDegerEtkisi'),
  };
}

/**
 * LİGİN BÜTÜN OYUNCULARININ form ve moralini SIFIRDAN hesaplar.
 * lig.sonuclar'ın saf fonksiyonudur: iki kez çağırmak aynı sonucu verir,
 * hiçbir şeyi biriktirmez, lig nesnesini DEĞİŞTİRMEZ.
 *
 * @param {object} lig {takimlar:[{id,kadro}], sonuclar:[...], oynananHafta}
 * @param {object} kurallar
 * @returns {{hafta:number, durumlar:object, gruplar:object, eksik:object,
 *            notlar:Array<string>, uyumSahibi:string, kuralImza:string}}
 *   durumlar: oyuncuId → durum kaydı (her ara sayı içinde, elle denetlenebilir)
 */
export function durumlariHesapla(lig, kurallar) {
  const m = kuralAl(kurallar);
  const sahip = uyumSahibi(kurallar, m);
  const imza = kuralImzasi(kurallar);
  const bos = {
    hafta: 0, durumlar: {}, gruplar: {},
    eksik: { onbirYok: 0, uyumYok: 0, maclar: 0, cifteKayit: 0 },
    notlar: [], uyumSahibi: sahip, kuralImza: imza, acik: !!m.acik,
  };
  if (!lig || !Array.isArray(lig.takimlar)) return bos;

  const sonuclar = (lig.sonuclar || []).slice()
    .sort((a, b) => (Number(a.hafta) || 0) - (Number(b.hafta) || 0));
  const eksik = { onbirYok: 0, uyumYok: 0, maclar: sonuclar.length, cifteKayit: 0 };
  const notlar = [];
  if (sahip !== 'kendi') {
    notlar.push('Mevki uyumu bu modülde İŞLENMEDİ (uyumKaynagi="' + (m.uyumKaynagi || 'oto')
      + '" → sahip: ' + sahip + '). Sebep: uyum.js aynı uyumsuzluğu doğrudan '
      + 'özelliklere uyguluyor; ikisi birden işlese ceza iki kat inerdi.');
  }
  // DÜZELTME 4: hepsi açık varsayılanla korunuyor; '0,70' gibi bir girdi artık
  // sessizce 0,01'e düşmüyor.
  const pencere = Math.max(1, Math.round(sayi(m.pencere, VARSAYILAN_MORAL.pencere)));
  const kat = sinirla(m.sonmeKat, 0.01, 1, VARSAYILAN_MORAL.sonmeKat);
  const guvenK = Math.max(0, sayi(m.guvenK, VARSAYILAN_MORAL.guvenK));

  // 1) Her takımın maçları, eskiden yeniye.
  const takimMaclari = {};
  for (const t of lig.takimlar) takimMaclari[t.id] = [];
  for (const s of sonuclar) {
    if (takimMaclari[s.ev]) takimMaclari[s.ev].push({ mac: s, evMi: true });
    if (takimMaclari[s.dep]) takimMaclari[s.dep].push({ mac: s, evMi: false });
  }

  // 2) Oyuncu başına ham ortalama, oynama payı, uyum payı.
  //    ara bir DİZİ (eskiden kimlikle anahtarlanmış nesneydi): Object.keys
  //    sırasına bağlı kalmak tohum riskiydi — havuz kimlikleri bir gün
  //    '12345' gibi sayısal olursa JS anahtarları sayısal sıraya sokar ve
  //    grup toplamının kayan nokta sırası değişir.
  const ara = [];
  const goruldu = new Set();
  for (const t of lig.takimlar) {
    const macesi = takimMaclari[t.id] || [];
    // Maç-takım başına BİR KEZ çözülür: kimler sahadaydı, hangi yuvada.
    // (Eksik sayaçları da burada artıyor; oyuncu döngüsünün içinde artarsa
    //  "6 maçta bilgi yok" yerine "90 maçta bilgi yok" yazar — denetim
    //  mesajının kendisi yanlış sayı olur.)
    // DÜZELTME 5: pencere BURADA kesilmiyor. Pencere oyuncuya göre değişiyor
    // (sezon ortasında gelen oyuncu, gelmediği maçlardan sorumlu değil), o
    // yüzden takımın bütün maçları çözülüp kesme oyuncu döngüsüne bırakıldı.
    const cozumlu = macesi.map(kayit => {
      const mac = kayit.mac;
      const kod = kayit.evMi ? mac.evDizilis : mac.depDizilis;
      /* ALAN ADI UYUSMAZLIGI — OLCULDU 13 Kas 2026.
         Bu modul `mac.evOnbir` / `mac.depOnbir` okuyordu; motorun kendisi
         (`lig.js/haftaOynat`) ise sonuca `evOnbirId` / `depOnbirId` yaziyor
         (duz kimlik dizisi). Isimler tutmadigi icin 52 macin 104 mac-takim
         kaydinin HEPSINDE `onbirYok` sayaci artiyordu ve FORM hic
         hesaplanamiyordu: 120 oyuncunun 120'sinde form tam 50 (`formTemel`),
         yani form motora hic ulasmiyordu.
         `onbirCozumle` duz kimlik listesini ZATEN kabul ediyor (satir 413),
         bu yuzden tek eksik alan adiydi. Ikisi de okunuyor; once nesneli
         bicim, yoksa kimlik dizisi. */
      const onbirKaydi = kayit.evMi
        ? (mac.evOnbir || mac.evOnbirId)
        : (mac.depOnbir || mac.depOnbirId);
      const c = onbirCozumle(onbirKaydi, kod);
      if (!c) eksik.onbirYok++;
      else if (!c.yuvaBilgisi) eksik.uyumYok++;
      const benim = kayit.evMi ? Number(mac.evGol) || 0 : Number(mac.depGol) || 0;
      const rakip = kayit.evMi ? Number(mac.depGol) || 0 : Number(mac.evGol) || 0;
      return {
        mac, evMi: kayit.evMi, hafta: Number(mac.hafta) || 0,
        kimlikler: c ? c.kimlikler : null,
        // Yuva eşlemesi KİMLİKTEN gelir; hiçbir kayıt yuva taşımıyorsa null.
        yuvalar: (c && c.yuvaBilgisi) ? c.yuvalar : null,
        sonucPuani: benim > rakip ? 1 : (benim < rakip ? 0 : 0.5),
      };
    });
    for (const oyuncu of (t.kadro || [])) {
      if (!oyuncu || oyuncu.id === undefined || oyuncu.id === null) continue;
      // "Bir oyuncu lig genelinde tek takımda" kuralı: ikinci kayıt sessizce
      // birincinin üzerine yazılmasın, sayılsın ve denetimde bildirilsin.
      if (goruldu.has(oyuncu.id)) { eksik.cifteKayit++; continue; }
      goruldu.add(oyuncu.id);

      // DÜZELTME 5 — pencere oyuncunun KULÜBE KATILDIĞI haftadan başlar.
      // NE YANLIŞTI: pencere oyuncuya değil TAKIMA bakıyordu. 10. haftada
      // alınan oyuncunun penceresine takımın 5-10. haftaları giriyor; sure
      // payı 0,347'ye, oran 0,631'e düşüyor (süre bileşeni −0,369) ve
      // gelmediği 5 maçın sonuç puanı da ona yazılıyordu. pencereMac 6
      // olduğu için güven 0,75 ile neredeyse tam güven uygulanıyor, oyuncu
      // kulübe geldiği GÜN moral ~55 ve ekranda 'Küskün' görünüyordu.
      // Bilgi yoksa (katildigiHafta yazılmamışsa) oyuncu lig kurulurken
      // kadroya girmiş sayılır — draft yolu için DOĞRU olan budur; transfer
      // ve waiver yollarının bu alanı yazması gerekiyor (yamalar listesinde).
      /* S5 (24 Kas 2026 gece, 8097'de kirmizi): katildigiHafta duz hafta
         numarasi; yeni sezonda oynananHafta sifirlaninca gecen sezonun 10.
         haftasinda gelen oyuncunun yeni sezondaki ilk 9 haftasi pencereden
         dusuyordu (oynadigi halde pencereMac 0). Suzgec yalniz AYNI SEZONDA
         uygulanir; sezonu yazilmamis eski kayitta katilim haftasi henuz
         gelmemis bir haftaysa kayit gecen sezondan kalmistir, yok sayilir. */
      const katildiHam = Number(oyuncu.katildigiHafta);
      const sezonUyar = !oyuncu.katildigiSezon || !lig.sezon || oyuncu.katildigiSezon === lig.sezon;
      const gelecekte = isFinite(katildiHam) && katildiHam > (Number(lig.oynananHafta) || 0) + 1;
      const katildi = (sezonUyar && !gelecekte) ? katildiHam : NaN;
      const uygun = (isFinite(katildi) && katildi > 0)
        ? cozumlu.filter(k => k.hafta >= katildi) : cozumlu;
      const son = uygun.slice(-pencere).reverse();   // [0] = en son maç

      let hamTop = 0, hamPay = 0;        // form: sadece OYNADIĞI maçlar
      let sureTop = 0, surePay = 0;      // oynama süresi payı
      let uyumTop = 0, uyumPay = 0;      // mevki uyumu
      let sonucTop = 0, sonucPay = 0;    // sonuç serisi (oynamasa da sayar)
      let oynanan = 0;

      son.forEach((kayit, i) => {
        const w = Math.pow(kat, i);
        const mac = kayit.mac;

        // sonuç serisi: kadrodaysa sayar (yedek de kazanmanın tadını alır)
        sonucTop += w * kayit.sonucPuani;
        sonucPay += w;

        // Eski kayıt: kimin sahada olduğu bilinmiyor. Form ve süre bu maçtan
        // ÖLÇÜLEMEZ; uydurmak yerine maç atlanır.
        if (!kayit.kimlikler) return;
        /* Ö-45a (24 Kas, OLCULDU): sakat ya da cezali oldugu mac 'forma bulamadi' sayiliyordu; 4 mactir sakat oyuncunun morali 41,6ya
           dusuyordu. Mac kaydinda eksik yazili oyuncu icin sure OLCULMEZ (soz.js ile ayni kural). */
        const eksikL = kayit.evMi ? mac.evEksikId : mac.depEksikId;
        if (Array.isArray(eksikL) && eksikL.indexOf(oyuncu.id) >= 0) return;
        surePay += w;
        if (kayit.kimlikler.indexOf(oyuncu.id) < 0) return;   // o hafta oynamadı

        oynanan++;
        sureTop += w;
        hamTop += w * macHamKatkisi(mac, oyuncu, kayit.evMi, m);
        hamPay += w;

        // DÜZELTME 1 — mevki uyumu: yuva KİMLİKTEN okunuyor, dizideki
        // SIRADAN değil. Eşleme yoksa bu maç için uyum ölçülemedi sayılır.
        if (!kayit.yuvalar) return;
        const yuva = kayit.yuvalar[oyuncu.id];
        if (!yuva) return;
        const u = yuvaUyumu(oyuncu, yuva, m);
        if (u === null) return;
        uyumTop += w * u;
        uyumPay += w;
      });

      ara.push({
        oyuncu, id: oyuncu.id, takim: t.id, grup: mevkiGrubu(oyuncu.mevki),
        pencereMac: son.length, oynanan,
        katildigiHafta: (isFinite(katildi) && katildi > 0) ? katildi : null,
        ortHam: hamPay > 0 ? yuvarla6(hamTop / hamPay) : null,
        sonuc: sonucPay > 0 ? sonucTop / sonucPay : null,
        sure: surePay > 0 ? sureTop / surePay : null,
        uyum: uyumPay > 0 ? uyumTop / uyumPay : null,
      });
    }
  }

  // 3) Grup ortalaması ve standart sapması — formun sıfır noktası BURADAN
  //    ölçülür, elle yazılmaz.
  const gruplar = {};
  // Etkin eşik takım sayısına bağlı: 2 takımlık ligde 2 kaleci var, sabit 3
  // eşiği KL grubunun formunu HİÇ ölçülemez yapıyordu.
  const takimSayisi = lig.takimlar.length || 2;
  const enAzGrup = Math.max(2, Math.min(
    Math.round(sayi(m.enAzGrupOyuncu, VARSAYILAN_MORAL.enAzGrupOyuncu)), takimSayisi));
  for (const grup of GRUP_SIRA) {
    const d = ara.filter(x => x.grup === grup && x.ortHam !== null).map(x => x.ortHam);
    if (d.length < enAzGrup) {
      gruplar[grup] = { n: d.length, enAz: enAzGrup, ort: null, sapma: null,
        olcekTabani: null, olculdu: false };
      continue;
    }
    const ort = d.reduce((a, b) => a + b, 0) / d.length;
    const vary = d.reduce((a, b) => a + (b - ort) * (b - ort), 0) / d.length;
    // DÜZELTME 6 — ölçek tabanı için grubun büyüklük ölçüsü: ortalama |katkı|.
    // Katkı puanları k ile çarpılınca bu da k ile çarpılır, yani taban da
    // ölçekle büyür/küçülür ve z değişmez.
    const olcekTabani = d.reduce((a, b) => a + Math.abs(b), 0) / d.length;
    gruplar[grup] = {
      n: d.length, enAz: enAzGrup,
      ort: yuvarla6(ort),
      sapma: yuvarla6(Math.sqrt(vary)),
      olcekTabani: yuvarla6(olcekTabani),
      olculdu: true,
    };
  }

  // 4) Form ve moral.
  const durumlar = {};
  const ag = m.agirliklar || VARSAYILAN_MORAL.agirliklar;
  const beklenti = sinirla(m.oynamaBeklentisi, 0.01, 1, VARSAYILAN_MORAL.oynamaBeklentisi);
  // Etkin ağırlıklar: uyumun sahibi başka modülse buradaki ağırlığı 0 işlenir
  // (sessiz çift sayımı önleyen sahiplik kuralı).
  const agEtkin = {
    sonuc: Math.max(0, sayi(ag.sonuc, 0)),
    mevkiUyumu: sahip === 'kendi' ? Math.max(0, sayi(ag.mevkiUyumu, 0)) : 0,
    oynamaSuresi: Math.max(0, sayi(ag.oynamaSuresi, 0)),
  };
  const agHepsi = agEtkin.sonuc + agEtkin.mevkiUyumu + agEtkin.oynamaSuresi;
  const esik = sayi(m.enAzBilesenAgirligi, 0);

  for (const x of ara) {
    const g = gruplar[x.grup] || { olculdu: false };
    const d = bosDurum(kurallar, x.oyuncu);
    d.takim = x.takim;
    d.oynanan = x.oynanan;
    d.pencereMac = x.pencereMac;
    d.katildigiHafta = x.katildigiHafta;
    d.uyumSahibi = sahip;
    d.ortHam = x.ortHam;                  // zaten 1e-6'ya yuvarlı
    d.grupOrt = g.ort === undefined ? null : g.ort;
    d.grupSapma = g.sapma === undefined ? null : g.sapma;

    // --- FORM ---
    if (x.ortHam !== null && g.olculdu) {
      // DÜZELTME 6: ölçek tabanı kipe göre. 'oran' kipinde taban grubun
      // büyüklüğüyle birlikte ölçeklenir, 'mutlak' kipinde sabittir.
      const kipOran = (m.enAzSapmaKipi || VARSAYILAN_MORAL.enAzSapmaKipi) !== 'mutlak';
      const taban = kipOran
        ? Math.abs(sayi(m.enAzSapmaOrani, VARSAYILAN_MORAL.enAzSapmaOrani)) * g.olcekTabani
        : Math.abs(sayi(m.enAzSapma, VARSAYILAN_MORAL.enAzSapma));
      // 1e-9: grubun tamamı tam tam aynı katkıyı yaptıysa hem sapma hem taban
      // 0 olur; 0/0 = NaN olmasın diye. Bu durumda pay da 0 olduğu için z 0.
      const olcek = Math.max(g.sapma, taban, 1e-9);
      const z = sinirla((x.ortHam - g.ort) / olcek, -1, 1, 0);
      const guven = (x.oynanan + guvenK) > 0 ? x.oynanan / (x.oynanan + guvenK) : 0;
      d.formOlcek = yuvarla6(olcek);
      d.z = yuvarla3(z);
      d.formGuven = yuvarla3(guven);
      d.form = Math.round(sinirla(
        sayi(m.formTaban, VARSAYILAN_MORAL.formTaban)
        + sayi(m.formYayilim, VARSAYILAN_MORAL.formYayilim) * z * guven,
        sayi(m.formEnAz, VARSAYILAN_MORAL.formEnAz),
        sayi(m.formEnCok, VARSAYILAN_MORAL.formEnCok),
        sayi(m.formTaban, VARSAYILAN_MORAL.formTaban)) * 10) / 10;
      d.formTemel = false;
    }

    // --- MORAL ---
    // Her bileşen KENDİ nötr noktasından sapma olarak ölçülür:
    //   sonuç  : nötr 0,5 (beraberlik) → iki yönlü, [-1, +1]
    //   uyum   : nötr 1   (kendi mevkisi NORMALDİR, ödül değil) → [-1, 0]
    //   süre   : nötr 1   (oynamak normaldir) → [-1, 0]
    // Sonuç: moral kazanmaktan çok kaybetmeye açıktır (en çok ~+76, en az 25).
    // Bu bilerek asimetrik; doğru asimetri olup olmadığı ÖLÇÜLMEDİ.
    const bilesen = [];   // [agirlik, sapma] — YALNIZ gerçekten ölçülenler
    if (x.sonuc !== null) {
      bilesen.push([agEtkin.sonuc, (x.sonuc - 0.5) / 0.5]);
      d.sonucBileseni = yuvarla3(x.sonuc);
    }
    if (x.uyum !== null) {
      // Sahip başka modülse ağırlık 0'dır: sayı ekranda görünür (teşhis için)
      // ama morali oynatmaz.
      bilesen.push([agEtkin.mevkiUyumu, x.uyum - 1]);
      d.uyumBileseni = yuvarla3(x.uyum);
      d.uyumOlculdu = true;
    }
    if (x.sure !== null) {
      const oran = Math.min(1, x.sure / beklenti);
      bilesen.push([agEtkin.oynamaSuresi, oran - 1]);
      d.sureBileseni = yuvarla3(x.sure);
    }
    // DÜZELTME 7 — PAYDA ile PAY ayrıldı.
    //   olculenAg : gerçekten ölçülen bileşenlerin ağırlık toplamı → EŞİK buna
    //               bakar, yani enAzBilesenAgirligi aynen iş görür.
    //   payda     : sapmanın bölündüğü sayı. Artık agHepsi, yani eksik bileşen
    //               kalanları BÜYÜTMÜYOR. Eski davranış (uyumVeriYoksaDus=true)
    //               yapay takımın moralini 1,43 kat daha oynak yapıyordu.
    const olculenAg = bilesen.reduce((a, b) => a + b[0], 0);
    const payda = m.uyumVeriYoksaDus ? olculenAg : agHepsi;
    const pay = agHepsi > 0 ? olculenAg / agHepsi : 0;
    d.bilesenPayi = yuvarla3(pay);
    d.moralPaydasi = yuvarla3(payda);
    if (olculenAg > 0 && payda > 0 && pay >= esik) {
      const sapma = sinirla(
        bilesen.reduce((a, b) => a + b[0] * b[1], 0) / payda, -1, 1, 0);
      const macN = x.pencereMac;
      const guven = macN > 0 ? macN / (macN + guvenK) : 0;
      d.moralSapma = yuvarla3(sapma);
      d.moralGuven = yuvarla3(guven);
      d.moral = Math.round(sinirla(
        sayi(m.moralTaban, VARSAYILAN_MORAL.moralTaban)
        + sayi(m.moralYayilim, VARSAYILAN_MORAL.moralYayilim) * sapma * guven,
        sayi(m.moralEnAz, VARSAYILAN_MORAL.moralEnAz),
        sayi(m.moralEnCok, VARSAYILAN_MORAL.moralEnCok),
        sayi(m.moralTaban, VARSAYILAN_MORAL.moralTaban)) * 10) / 10;
      d.moralTemel = macN === 0;
    }

    d.gucCarpani = gucCarpani(d, kurallar);
    d.degerCarpani = degerCarpani(d, kurallar);
    durumlar[x.id] = d;
  }

  if (eksik.cifteKayit > 0) {
    notlar.push(eksik.cifteKayit + ' oyuncu birden fazla kadroda görünüyor '
      + '("bir oyuncu tek takımda" kuralı kırılmış); ilk kadro kullanıldı.');
  }
  return {
    hafta: Number(lig.oynananHafta) || 0, durumlar, gruplar, eksik, notlar,
    uyumSahibi: sahip, kuralImza: imza, acik: !!m.acik,
  };
}

/**
 * Durumları hesaplar ve lig.moralDefteri'ne yazar (ekran ve kayıt için).
 * Hesap sıfırdan yapıldığı için iki kez çağrılması zararsızdır.
 *
 * DÜZELTME 3 — kurallar.moral.acik = false ise defter YAZILMAZ, var olan
 * defter de SİLİNİR. Sebep: piyasa.js:404 `lig.moralDefteri.durumlar`ı görünce
 * performansKaynagi'nı 'oto'dan 'moral'e çeviriyor ve KENDİ performans terimini
 * 0 işliyor. Moral kapalıyken çarpan da 1 olduğundan performansın fiyata etkisi
 * TAMAMEN sıfırlanıyordu; ekranda yanlış bir sayı görünmüyordu, sadece bütün
 * piyasa performansı sessizce kayboluyordu. Defter silinince piyasa 'kendi'ye
 * düşer ve "kapalı" gerçekten bugünküyle aynı davranır.
 * @param {object} lig
 * @param {object} kurallar
 * @returns {object} defter ({kapali:true} ise moral kapalı)
 */
export function defteriYenile(lig, kurallar) {
  const m = kuralAl(kurallar);
  if (!m.acik) {
    if (lig) lig.moralDefteri = null;
    return {
      hafta: Number((lig || {}).oynananHafta) || 0, durumlar: null, gruplar: {},
      eksik: { onbirYok: 0, uyumYok: 0, maclar: 0, cifteKayit: 0 },
      notlar: ['kurallar.moral.acik = false: defter yazılmadı, lig.moralDefteri '
        + 'silindi (piyasa.js kendi performans terimini kullanmaya devam etsin).'],
      kapali: true, acik: false, surum: 2, kuralImza: kuralImzasi(kurallar),
    };
  }
  const defter = durumlariHesapla(lig, kurallar);
  defter.surum = 2;
  if (lig) lig.moralDefteri = defter;
  return defter;
}

/**
 * Defter TAZE mi? (hafta VE kural imzası)
 * haftaOynat, maçlardan ÖNCE bunu sorup gerekirse defteriYenile çağırmalı:
 * defter bayatsa aynı tohum farklı skor üretir.
 * @param {object} lig
 * @param {object} kurallar
 * @returns {{taze:boolean, sebep:string}}
 */
export function defterTaze(lig, kurallar) {
  const m = kuralAl(kurallar);
  const defter = (lig || {}).moralDefteri;
  if (!m.acik) {
    return defter
      ? { taze: false, sebep: 'moral kapalı ama defter yazılı duruyor.' }
      : { taze: true, sebep: 'moral kapalı, defter yok — doğru hâl.' };
  }
  if (!defter || !defter.durumlar) return { taze: false, sebep: 'defter yok.' };
  const hafta = Number((lig || {}).oynananHafta) || 0;
  if (Number(defter.hafta) !== hafta) {
    return { taze: false, sebep: 'defter ' + defter.hafta + '. haftaya ait, lig '
      + hafta + '. haftada.' };
  }
  const imza = kuralImzasi(kurallar);
  if (defter.kuralImza !== imza) {
    return { taze: false, sebep: 'kurallar değişti (imza ' + defter.kuralImza
      + ' ≠ ' + imza + '): defterdeki çarpanlar ESKİ kuralla hesaplanmış.' };
  }
  return { taze: true, sebep: 'hafta ve kural imzası uyuyor.' };
}

/**
 * Tek oyuncunun durumu. Defter yoksa ya da oyuncu defterde yoksa NÖTR döner
 * (çarpan 1) — uydurma sayı üretmez.
 */
export function oyuncuDurumu(lig, oyuncuId, kurallar, oyuncu) {
  const d = ((lig || {}).moralDefteri || {}).durumlar || {};
  return d[oyuncuId] || bosDurum(kurallar, oyuncu);
}

/**
 * Onbire form/moral etkisini uygular.
 *
 * Gelen oyuncuları DEĞİŞTİRMEZ; özellikleri çarpılmış SIĞ KOPYA döner.
 * Kapalıyken ya da defter yokken gelen diziyi AYNEN döndürür — böylece
 * kurallar.moral.acik=false iken simülasyon bugünküyle bit bit aynıdır.
 *
 * UYARI: dönen kopyaların reyting'i de çarpılmıştır. Bu kopyalar
 * ekonomi.fiyat() / maas() gibi PARA hesaplarına GİRMEMELİ; yalnızca
 * macOynat'ın içinde kullanılır. Kopya `formluKopya: true` ile işaretlidir.
 *
 * @param {Array} onbir sahaya çıkan oyuncular
 * @param {object} durumlar defter.durumlar (oyuncuId → durum)
 * @param {object} kurallar
 * @returns {Array} aynı uzunlukta dizi
 */
export function onbiriUygula(onbir, durumlar, kurallar) {
  const m = kuralAl(kurallar);
  if (!m.acik || !durumlar || !Array.isArray(onbir) || !onbir.length) return onbir;
  // İKİ KEZ UYGULAMA KALKANI: lig.js hem moral.onbiriUygula hem
  // uyum.uyumuUygula çağırıyor; biri diğerinin çıktısını yeniden çarparsa
  // katlar birbirine biner ve sonuç çağrı sırasına bağlı olur. uyum.js de
  // aynı kalıbı `_uyum` işaretiyle kullanıyor (uyum.js:418).
  if (onbir.every(o => o && o.formluKopya)) return onbir;
  const tavan = sayi(m.ozellikTavan, VARSAYILAN_MORAL.ozellikTavan);
  const olcekle = (v, c) => {
    const x = Number(v);
    if (!isFinite(x)) return v;
    return Math.round(Math.min(tavan, Math.max(1, x * c)) * 10) / 10;
  };
  return onbir.map(o => {
    const d = o ? durumlar[o.id] : null;
    const c = d ? sayi(d.gucCarpani, 1) : 1;
    if (!o || c === 1) return o;
    return Object.assign({}, o, {
      hucum: olcekle(o.hucum, c),
      orta: olcekle(o.orta, c),
      defans: olcekle(o.defans, c),
      kaleci: olcekle(o.kaleci, c),
      hiz: olcekle(o.hiz, c),
      reyting: olcekle(o.reyting, c),
      formluKopya: true,
      formCarpani: c,
      hamReyting: Number(o.reyting) || 0,
    });
  });
}

/**
 * Bant yazısı. Veri yoksa '—' döner (sahte sayı göstermemek için).
 * NE YANLIŞTI: cetvelin büyükten küçüğe SIRALI olduğu varsayılıyordu ama
 * sıra denetlenmiyordu. Kullanıcı artan sırada girerse ilk eşleşen [0, ...]
 * oluyor ve HERKES 'Dipte'/'İsyanda' görünüyordu — tam sessiz yanlış ekran.
 * Artık bant() kopyayı kendisi büyükten küçüğe sıralıyor.
 */
function bant(deger, bantlar, temelMi) {
  if (temelMi) return '—';
  const v = Number(deger);
  if (!isFinite(v)) return '—';
  const cetvel = (Array.isArray(bantlar) ? bantlar : [])
    .filter(b => Array.isArray(b) && b.length >= 2 && isFinite(Number(b[0])))
    .slice().sort((a, b) => Number(b[0]) - Number(a[0]));
  for (const [enAz, yazi] of cetvel) {
    if (v >= Number(enAz)) return yazi;
  }
  return '—';
}

/** Formun ekrandaki adı: 'Uçuşta' … 'Dipte', veri yoksa '—'. */
export function formYazisi(durum, kurallar) {
  const m = kuralAl(kurallar);
  if (!durum) return '—';
  return bant(Number(durum.form), m.formBantlari, durum.formTemel);
}

/** Moralin ekrandaki adı: 'Coşkulu' … 'İsyanda', veri yoksa '—'. */
export function moralYazisi(durum, kurallar) {
  const m = kuralAl(kurallar);
  if (!durum) return '—';
  return bant(Number(durum.moral), m.moralBantlari, durum.moralTemel);
}

/**
 * Takımın form/moral özeti — kadro ortalaması ve uçlar.
 *
 * DÜZELTME 2 ve 9 — NE YANLIŞTI (iki ayrı sessiz yanlış sayı):
 *  (a) Ortalama ÖLÇÜLEN ve ÖLÇÜLMEYEN sayıları karıştırıyordu: 11 oyuncu
 *      oynadı (form ~70), 4 yedek hiç oynamadı (form tabanda 50) iken ekranda
 *      "Takım formu 64,7" yazıyordu; oysa sahaya çıkan onbirin formu 70, o
 *      dört sayı ise hiç ÖLÇÜLMEMİŞ.
 *  (b) `olculdu` bayrağı yalnız FORMA bakıyordu. Bütün moraller tabanda
 *      kalsa bile (moralTemel true) ortMoral tam 60,0 yazıyor ve bayrak form
 *      üzerinden TRUE dönüyordu — ekran bunu ölçülmüş bir sayı sanıyordu.
 *      Bugünkü uygulamada maç kaydına onbir YAZILMADIĞI için tam bu hâl
 *      geçerli: modül hiçbir şey ölçemiyor, ekrana 50,0/60,0 basılıyordu.
 * Artık her ortalama yalnız kendi bayrağı false olan kayıtlardan alınıyor,
 * ölçülen yoksa SAYI DEĞİL null dönüyor (ekran '—' basabilsin) ve kaç kaydın
 * ortalamaya girdiği (nForm/nMoral) ayrıca bildiriliyor.
 * @param {object} lig
 * @param {string} takimId
 * @param {object} kurallar
 * @returns {{n:number, nForm:number, nMoral:number, ortForm:number|null,
 *            ortMoral:number|null, enDusukMoral:object|null,
 *            enYuksekForm:object|null, formOlculdu:boolean,
 *            moralOlculdu:boolean, olculdu:boolean, defterVar:boolean}}
 */
export function takimOzeti(lig, takimId, kurallar) {
  const t = ((lig || {}).takimlar || []).find(x => x.id === takimId);
  const defter = (lig || {}).moralDefteri || {};
  const d = defter.durumlar || {};
  const liste = ((t || {}).kadro || []).map(o => o && d[o.id]).filter(Boolean);
  const bos = {
    n: 0, nForm: 0, nMoral: 0, ortForm: null, ortMoral: null,
    enDusukMoral: null, enYuksekForm: null,
    formOlculdu: false, moralOlculdu: false, olculdu: false,
    defterVar: !!defter.durumlar,
  };
  if (!liste.length) return bos;

  const formlu = liste.filter(x => !x.formTemel);
  const moralli = liste.filter(x => !x.moralTemel);
  const ort = (kayitlar, alan) => kayitlar.length
    ? Math.round(kayitlar.reduce((a, x) => a + sayi(x[alan], 0), 0) / kayitlar.length * 10) / 10
    : null;
  // Uçlar da yalnız ÖLÇÜLEN kayıtlardan: yoksa "en düşük moral" olarak
  // ölçülmemiş bir taban (60) gösterilebiliyordu.
  const enKucuk = moralli.length
    ? moralli.slice().sort((a, b) => sayi(a.moral, 0) - sayi(b.moral, 0))[0] : null;
  const enBuyuk = formlu.length
    ? formlu.slice().sort((a, b) => sayi(b.form, 0) - sayi(a.form, 0))[0] : null;
  return {
    n: liste.length,
    nForm: formlu.length,
    nMoral: moralli.length,
    ortForm: ort(formlu, 'form'),
    ortMoral: ort(moralli, 'moral'),
    enDusukMoral: enKucuk,
    enYuksekForm: enBuyuk,
    formOlculdu: formlu.length > 0,
    moralOlculdu: moralli.length > 0,
    olculdu: formlu.length > 0 || moralli.length > 0,
    defterVar: !!defter.durumlar,
  };
}

/**
 * KURAL BİÇİMİ DENETİMİ — lig GEREKTİRMEZ, yalnız kurallara bakar.
 * Arayüz bunu kural ekranında, kutuların yanında gösterebilir.
 *
 * Ayrı bir işlev olmasının sebebi: bu maddeler lige değil AYARA bağlı ve
 * varsayılan ayarda bile dolu dönüyor (sert sınırlar erişilemez). denetim()
 * içinde kalsalardı "boş dizi = geçti" işareti hiçbir zaman boş olmazdı.
 * @param {object} kurallar
 * @returns {Array<string>}
 */
export function kuralDenetimi(kurallar) {
  const m = kuralAl(kurallar);
  const uyari = [];

  // 1) Kural değerleri gerçekten SAYI mı? (DÜZELTME 4'ün denetim yüzü)
  //    Türkçe ondalık ('0,70') yazmak Number() ile NaN verir; eskiden bu
  //    sessizce uç bir sınıra dönüşüyordu, şimdi varsayılana düşüyor — ama
  //    kullanıcı yazdığı sayının İŞLEMEDİĞİNİ bilmek zorunda.
  const sayiAlanlari = ['pencere', 'sonmeKat', 'guvenK', 'formTaban', 'formYayilim',
    'formEnAz', 'formEnCok', 'enAzSapma', 'enAzSapmaOrani', 'enAzGrupOyuncu',
    'moralTaban', 'moralYayilim', 'moralEnAz', 'moralEnCok', 'enAzBilesenAgirligi',
    'oynamaBeklentisi', 'formGucEtkisi', 'moralGucEtkisi', 'gucCarpanEnAz',
    'gucCarpanEnCok', 'ozellikTavan', 'formDegerEtkisi', 'moralDegerEtkisi',
    'degerCarpanEnAz', 'degerCarpanEnCok', 'rehavetEsik', 'rehavetKat', 'rehavetProfesyonellik'];
  const bozuk = sayiAlanlari.filter(a => !isFinite(Number(m[a])));
  if (bozuk.length) {
    uyari.push('Şu kural değerleri SAYI DEĞİL, varsayılanları kullanıldı: '
      + bozuk.join(', ') + '. (Ondalık ayırıcı virgül mü yazıldı? Number("0,70") '
      + 'NaN verir.)');
  }
  const agir = m.agirliklar || {};
  for (const a of ['sonuc', 'mevkiUyumu', 'oynamaSuresi']) {
    if (!isFinite(Number(agir[a]))) {
      uyari.push('moral.agirliklar.' + a + ' sayı değil: 0 işlendi.');
    }
  }
  const ters = [['formEnAz', 'formEnCok'], ['moralEnAz', 'moralEnCok'],
    ['gucCarpanEnAz', 'gucCarpanEnCok'], ['degerCarpanEnAz', 'degerCarpanEnCok']]
    .filter(p => Number(m[p[0]]) > Number(m[p[1]]));
  if (ters.length) {
    uyari.push('Sınırlar ters girilmiş: ' + ters.map(p => p[0] + ' > ' + p[1]).join(', ')
      + '. Değerler yine [küçük, büyük] aralığına sıkıştırılıyor (eskiden HERKES '
      + 'üst sınıra oturuyordu) ama kullanıcı niyeti belirsiz.');
  }
  if (!isFinite(Number(m.enAzSapmaOrani)) || Number(m.enAzSapmaOrani) < 0) {
    uyari.push('moral.enAzSapmaOrani negatif ya da sayı değil.');
  }
  if (['oran', 'mutlak'].indexOf(m.enAzSapmaKipi) < 0) {
    uyari.push('moral.enAzSapmaKipi "' + m.enAzSapmaKipi + '": tanınmayan kip, '
      + '"oran" gibi davranılıyor. Geçerli: oran | mutlak.');
  }
  if (m.enAzSapmaKipi === 'mutlak') {
    uyari.push('moral.enAzSapmaKipi = "mutlak": katkiPuanlari\'nı topluca '
      + 'ölçeklemek (hepsini 100\'e bölmek gibi) formları DEĞİŞTİRİR, çünkü '
      + 'taban sapma sabit kalır. Ölçekten bağımsızlık için "oran" kipi.');
  }
  if (['oto', 'kendi', 'uyum', 'yok'].indexOf(m.uyumKaynagi || 'oto') < 0) {
    uyari.push('moral.uyumKaynagi "' + m.uyumKaynagi + '": tanınmayan değer, '
      + '"oto" gibi davranılıyor. Geçerli: oto | kendi | uyum | yok.');
  }
  if (m.uyumVeriYoksaDus) {
    uyari.push('moral.uyumVeriYoksaDus = true (eski davranış): dizilişi '
      + 'bilinmeyen takımların morali daha oynak olur — aynı seriden kullanıcı '
      + 'takımı ile yapay takım FARKLI moral alır.');
  }

  // 2) Sert sınırların KENDİSİ ölü mü? Sınır erişilemezse denetim()'in sınır
  //    maddeleri hiçbir şey yakalamaz ve "temiz" sanılır (yanlış güven).
  const u = uclar(kurallar);
  if (Number(m.formEnAz) < u.formEnAz && Number(m.formEnCok) > u.formEnCok) {
    uyari.push('formEnAz/formEnCok (' + m.formEnAz + '/' + m.formEnCok
      + ') formülün doğal aralığının (' + u.formEnAz + ' – ' + u.formEnCok
      + ') dışında: bu iki sınıra ASLA dayanılmaz, denetim()\'in form sınırı '
      + 'maddesi ölü. (Eski yorumdaki +%5,4/−%4,2 de bu yüzden yanlıştı.)');
  }
  if (Number(m.gucCarpanEnAz) < u.gucEnAz && Number(m.gucCarpanEnCok) > u.gucEnCok) {
    uyari.push('gucCarpanEnAz/EnCok (' + m.gucCarpanEnAz + '/' + m.gucCarpanEnCok
      + ') gerçek çarpan aralığının (' + u.gucEnAz + ' – ' + u.gucEnCok
      + ') dışında: erişilemez sınır, çarpan sınırı maddesi ölü.');
  }
  if (Number(m.degerCarpanEnAz) < u.degerEnAz && Number(m.degerCarpanEnCok) > u.degerEnCok) {
    uyari.push('degerCarpanEnAz/EnCok (' + m.degerCarpanEnAz + '/' + m.degerCarpanEnCok
      + ') gerçek değer çarpanı aralığının (' + u.degerEnAz + ' – ' + u.degerEnCok
      + ') dışında: erişilemez sınır. piyasa.js aynı iki sayıyı kendi bandında '
      + 'da tutuyor — tek sahip seçilmeli.');
  }

  // 3) Bant cetvelleri. bant() artık kendisi sıralıyor, ama kullanıcının
  //    girdiği sıra ile ekranın gösterdiği sıra farklıysa bunu bilmeli.
  for (const [ad, cetvel] of [['formBantlari', m.formBantlari],
    ['moralBantlari', m.moralBantlari]]) {
    if (!Array.isArray(cetvel) || !cetvel.length) {
      uyari.push('moral.' + ad + ' boş ya da dizi değil: bantlarda "—" görünür.');
      continue;
    }
    const sirali = cetvel.every((b, i) => i === 0
      || Number(cetvel[i - 1][0]) > Number(b[0]));
    if (!sirali) {
      uyari.push('moral.' + ad + ' büyükten küçüğe sıralı değil; bant() kendisi '
        + 'sıralayarak kullanıyor (eskiden HERKES en alt bantta görünürdü), '
        + 'ama cetveli düzeltmek gerekir.');
    }
    if (!cetvel.some(b => Number(b[0]) <= 0)) {
      uyari.push('moral.' + ad + ' cetvelinde en alt bant (0) yok: eşiğin '
        + 'altındaki değerler "—" görünür.');
    }
  }
  return uyari;
}

/**
 * KENDİ KENDİNİ DENETLEME — "ekrandaki her sayı bağımsız doğrulanabilir olsun"
 * kuralının buradaki hali. Bulduğu her sorunu Türkçe cümle olarak döndürür;
 * boş dizi "bu denetimlerden geçti" demektir (kapsam garantisi DEĞİL).
 * Kural BİÇİMİ maddeleri ayrı işlevde: kuralDenetimi(kurallar).
 *
 * TARAYICIDA NASIL KOŞULUR:
 *   import('./js/moral.js?v=1797931339').then(M => console.table(
 *     M.denetim(JSON.parse(localStorage.getItem('dunyaligi.lig')),
 *               JSON.parse(localStorage.getItem('dunyaligi.kurallar') || '{}'))));
 *
 * @returns {Array<string>}
 */
export function denetim(lig, kurallar) {
  const m = kuralAl(kurallar);
  const uyari = [];
  if (!lig) return ['Lig yok: denetlenecek bir şey bulunamadı.'];

  const defter = durumlariHesapla(lig, kurallar);
  const durumlar = Object.values(defter.durumlar);

  if (!durumlar.length) uyari.push('Hiçbir oyuncunun durumu hesaplanamadı (kadrolar boş?).');

  // 1) Lig henüz oynanmadıysa her şey tam nötr olmak ZORUNDA.
  if ((Number(lig.oynananHafta) || 0) === 0) {
    const sapan = durumlar.filter(d =>
      d.form !== Number(m.formTaban) || d.moral !== Number(m.moralTaban)
      || d.gucCarpani !== 1 || d.degerCarpani !== 1);
    if (sapan.length) {
      uyari.push('Hafta 0 olmasına rağmen ' + sapan.length
        + ' oyuncunun formu/morali nötr değil (form ' + m.formTaban
        + ', moral ' + m.moralTaban + ', çarpanlar 1 olmalıydı).');
    }
  }

  // 2) Sert sınıra DEĞMEK bir hata işaretidir: formül oraya varmamalı.
  const sinirdaForm = durumlar.filter(d =>
    d.form === Number(m.formEnAz) || d.form === Number(m.formEnCok));
  if (sinirdaForm.length) {
    uyari.push(sinirdaForm.length + ' oyuncunun formu sert sınıra dayandı ('
      + m.formEnAz + '/' + m.formEnCok + '); formülün oraya ulaşmaması gerekir.');
  }
  const sinirdaCarpan = durumlar.filter(d =>
    d.gucCarpani === Number(m.gucCarpanEnAz) || d.gucCarpani === Number(m.gucCarpanEnCok));
  if (sinirdaCarpan.length) {
    uyari.push(sinirdaCarpan.length + ' oyuncunun güç çarpanı sınıra dayandı; '
      + 'formGucEtkisi/moralGucEtkisi sınırların dışına taşıyor.');
  }
  // 3) Ölçülemeyen bölgeler açıkça yazılır — "temiz" sanılmasın.
  if (defter.eksik.onbirYok > 0) {
    uyari.push(defter.eksik.onbirYok + ' maç-takım kaydında saha bilgisi (evOnbir/'
      + 'depOnbir) yok: o maçlarda form ve oynama süresi ÖLÇÜLEMEDİ. '
      + 'lig.js yaması uygulanmadıysa ya da lig eski kayıttan geldiyse normaldir.');
  }
  const moralYok = durumlar.filter(d => d.moralTemel && d.pencereMac > 0);
  if (moralYok.length) {
    uyari.push(moralYok.length + ' oyuncunun morali ölçülemedi (bileşen payı '
      + m.enAzBilesenAgirligi + ' eşiğinin altında), tabanda bırakıldı — '
      + 'ekranda sayı yerine "—" görünmeli.');
  }
  if (defter.eksik.uyumYok > 0) {
    uyari.push(defter.eksik.uyumYok + ' maç-takımda diziliş bilgisi yok: mevki '
      + 'uyumu ÖLÇÜLEMEDİ. Yapay takımların dizilişi olmadığı için onlar mevki '
      + 'uyumundan moral kaybetmez — kullanıcıyla yapay takım arasında eşitsizlik.');
  }
  // Hiç maç oynanmadıysa hiçbir grup ölçülemez; bu bir kusur DEĞİL, bu yüzden
  // hafta 0'da bu maddeler susar (yoksa yeni ligde denetim asla boş dönmez ve
  // "boş dizi = geçti" işareti anlamını yitirir).
  for (const grup of (defter.eksik.maclar > 0 ? GRUP_SIRA : [])) {
    const g = defter.gruplar[grup];
    if (g && !g.olculdu) {
      uyari.push(grup + ' grubunda yeterli oynamış oyuncu yok (' + g.n + ' < '
        + g.enAz + '): bu grubun formu tabanda bırakıldı.');
    } else if (g && g.olculdu) {
      // Ölçek tabandan mı geliyor? Kipe göre taban farklı hesaplanır.
      const kipOran = (m.enAzSapmaKipi || VARSAYILAN_MORAL.enAzSapmaKipi) !== 'mutlak';
      const taban = kipOran
        ? Math.abs(sayi(m.enAzSapmaOrani, VARSAYILAN_MORAL.enAzSapmaOrani)) * g.olcekTabani
        : Math.abs(sayi(m.enAzSapma, VARSAYILAN_MORAL.enAzSapma));
      if (g.sapma < taban) {
        uyari.push(grup + ' grubunun katkı sapması (' + g.sapma + ') ölçek tabanının ('
          + yuvarla3(taban) + ', kip: ' + (kipOran ? 'oran' : 'mutlak')
          + ') altında: formlar birbirine çok yakın, ölçek tabandan geliyor.');
      }
    }
  }
  if (defter.eksik.cifteKayit > 0) {
    uyari.push(defter.eksik.cifteKayit + ' oyuncu birden fazla kadroda görünüyor: '
      + '"bir oyuncu lig genelinde tek takımda" kuralı kırılmış.');
  }

  // 4) Ağırlıkların hepsi sıfırsa moral hiç oynamaz ama ekranda sayı durur.
  const ag = m.agirliklar || {};
  if (((Number(ag.sonuc) || 0) + (Number(ag.mevkiUyumu) || 0)
      + (Number(ag.oynamaSuresi) || 0)) <= 0) {
    uyari.push('moral.agirliklar toplamı sıfır: moral hiçbir zaman değişmez.');
  }
  // 4b) Mevki uyumunun sahibi başka modülse bunu EKRAN da bilmeli: kullanıcı
  //     mevkiUyumu ağırlığını değiştirip hiçbir şeyin değişmediğini görür.
  if (defter.uyumSahibi !== 'kendi' && (Number(ag.mevkiUyumu) || 0) > 0) {
    uyari.push('moral.agirliklar.mevkiUyumu = ' + ag.mevkiUyumu + ' yazılı ama '
      + 'uyum sahibi "' + defter.uyumSahibi + '": bu ağırlık 0 işleniyor '
      + '(uyum.js aynı cezayı zaten uyguluyor, çift sayım olmasın). Ekranda '
      + 'kutunun yanında bu not görünmeli.');
  }

  // 5) Defter bayat mı? (DÜZELTME 8: hafta YA DA kural imzası)
  //    NE YANLIŞTI: bayatlık yalnız haftaya bakıyordu. Aynı hafta içinde
  //    formGucEtkisi 0,12'den 0,40'a çıkarılıp maç oynatılınca onbiriUygula
  //    defterde SAKLI eski çarpanı uyguluyor, denetim() "taze" diyordu.
  //    (Defter HİÇ yoksa bu bir bayatlık değil: henüz hiç yenilenmemiş. Ama
  //    maç oynanmışsa ekranda ölçülmüş bir sayı olamayacağı söylenir.)
  if (lig.moralDefteri) {
    const taze = defterTaze(lig, kurallar);
    if (!taze.taze) uyari.push('lig.moralDefteri BAYAT: ' + taze.sebep
      + ' Maçlardan önce defteriYenile() çağrılmalı.');
  } else if (m.acik && defter.eksik.maclar > 0) {
    uyari.push('lig.moralDefteri hiç yazılmamış (' + defter.eksik.maclar
      + ' maç oynanmış): ekranda form/moral ölçülmüş olarak görünemez, '
      + 'defteriYenile() çağrılmalı.');
  }
  if (!m.acik && lig.moralDefteri) {
    uyari.push('kurallar.moral.acik = false ama lig.moralDefteri yazılı: '
      + 'piyasa.js defteri görüp kendi performans terimini 0 işler ve '
      + 'performansın fiyata etkisi TAMAMEN kaybolur. defteriYenile() çağrılmalı '
      + '(defteri siler).');
  }

  // 6) Modülün kendi notları (uyum sahipliği, çifte kayıt vb.)
  for (const n of (defter.notlar || [])) uyari.push('Not: ' + n);

  return uyari;
}

// ---------------------------------------------------------------------------
// KENDİ SINAMASI — düzeltmelerin İŞE YARADIĞINI kanıtlayan tohumlu sınamalar.
//
// Lig, kayıt ya da localStorage GEREKTİRMEZ: kendi küçük ligini kendi kuruyor,
// içinde Math.random/Date.now yok, aynı girdi her zaman aynı sonucu veriyor.
//
// TARAYICIDA NASIL KOŞULUR:
//   import('./js/moral.js?v=1797931339').then(M => { const r = M.kendiSinamasi();
//     console.log(r.gecti ? 'HEPSİ GEÇTİ' : 'KALAN VAR'); console.table(r.satirlar); });
//
// Her satır: ne sınandı · BEKLENEN · ÇIKAN. 'bilgi' satırları geçer/kalır
// demez, ölçülen sayıyı yazar (yorumdaki sayıları buradan doğrulayın).
// ---------------------------------------------------------------------------

/** Sınama kadrosu: 4-4-2'nin on bir yuvasına TAM uyan 11 oyuncu + 4 yedek. */
const SINAMA_MEVKILER = ['KL', 'SLB', 'STP', 'STP', 'SGB', 'SLK', 'OS', 'OS',
  'SGK', 'SNT', 'SNT', 'KL', 'DOS', 'OOS', 'STP'];

/**
 * Sınama takımı: 15 kişilik, bütün sayıları eşit kadro.
 * @param {string} id takım kimliği
 * @returns {object}
 */
function sinamaTakimi(id) {
  return {
    id, ad: 'Takım ' + id,
    kadro: SINAMA_MEVKILER.map((mevki, i) => ({
      id: id + (i + 1), ad: id + ' oyuncu ' + (i + 1), mevki,
      yas: 24, deger: 5, reyting: 70,
      hucum: 60, orta: 60, defans: 60, hiz: 60, kaleci: 50,
    })),
  };
}

/**
 * Sınama onbiri.
 * @param {object} takim
 * @param {object} sec {kaydir:number, yuvaYok:boolean}
 *   kaydir: yuva bilgisini TAŞIYARAK dizi sırasını kaydırır — eski indis
 *   eşlemesi tam burada yanlış yuva veriyordu.
 *   yuvaYok: düz kimlik dizisi döner (yapay takım / eski kayıt hâli).
 * @returns {Array}
 */
function sinamaOnbiri(takim, sec) {
  const s = sec || {};
  let c = takim.kadro.slice(0, 11).map((o, i) => ({ id: o.id, yuvaIndis: i }));
  if (s.kaydir) c = c.slice(s.kaydir).concat(c.slice(0, s.kaydir));
  return s.yuvaYok ? c.map(x => x.id) : c;
}

/**
 * Sınama maç kaydı — lig.js'in yazması gereken biçim.
 * @returns {object}
 */
function sinamaMaci(hafta, ev, dep, evGol, depGol, sec) {
  const s = sec || {};
  return {
    hafta, ev: ev.id, dep: dep.id, evGol, depGol,
    olaylar: s.olaylar || [],
    evOnbir: s.evOnbirYok ? null
      : sinamaOnbiri(ev, { kaydir: s.kaydir, yuvaYok: s.evYuvaYok }),
    depOnbir: s.depOnbirYok ? null
      : sinamaOnbiri(dep, { kaydir: s.kaydir, yuvaYok: s.depYuvaYok }),
    evDizilis: s.dizilis || '442',
    depDizilis: s.dizilis || '442',
  };
}

/**
 * Katkı puanlarının HEPSİNİ k ile çarpar (ölçek bağımsızlığı sınaması için).
 * @returns {object}
 */
function katkiOlcekle(p, k) {
  const y = {};
  for (const a of Object.keys(p)) {
    const v = p[a];
    y[a] = (v && typeof v === 'object') ? katkiOlcekle(v, k) : Number(v) * k;
  }
  return y;
}

/**
 * MODÜLÜN KENDİ SINAMASI. Dışa açık; ana oturum tarayıcıda koşturur.
 * @returns {{gecti:boolean, satirlar:Array<object>}}
 */
export function kendiSinamasi() {
  const satirlar = [];
  const ekle = (ad, gecti, beklenen, cikan, not) => satirlar.push({
    sinama: ad,
    sonuc: gecti === null ? 'bilgi' : (gecti ? 'GEÇTİ' : 'KALDI'),
    beklenen: String(beklenen), cikan: String(cikan), not: not || '',
  });
  const dort = () => ['A', 'B', 'C', 'D'].map(sinamaTakimi);
  const yakin = (a, b, tol) => isFinite(a) && isFinite(b)
    && Math.abs(a - b) <= (tol === undefined ? 1e-9 : tol);
  const gol = (t, dk) => ({ tur: 'gol', dk, oyuncuId: t.kadro[9].id, asistId: t.kadro[6].id });

  // --- 0) S5: KATILIM HAFTASI YENI SEZONDA BAYATLAMAZ (24 Kas 2026 gece) -------
  {
    const oyS = (id, m) => ({ id, ad: 'S5' + id, reyting: 70, mevki: m || 'OS', kulup: 'K', yas: 26 });
    const A = Array.from({ length: 16 }, (_, j) => oyS('a' + j, j < 2 ? 'KL' : 'OS'));
    const B = Array.from({ length: 16 }, (_, j) => oyS('b' + j, j < 2 ? 'KL' : 'OS'));
    const ligS = { sezon: '2027-28', oynananHafta: 1, takimlar: [{ id: 'a', ad: 'A', kadro: A }, { id: 'b', ad: 'B', kadro: B }],
      fikstur: Array.from({ length: 14 }, () => []),
      sonuclar: [{ hafta: 1, ev: 'a', dep: 'b', evGol: 1, depGol: 0, olaylar: [],
        evOnbirId: A.slice(1, 12).map(o => o.id), depOnbirId: B.slice(1, 12).map(o => o.id) }] };
    A[5].katildigiHafta = 10; A[5].katildigiSezon = '2026-27';       // gecen sezon gelmis
    A[6].katildigiHafta = 10;                                         // eski kayit: sezon alani yok
    A[7].katildigiHafta = 2; A[7].katildigiSezon = '2027-28';         // bu sezon, 2. haftada gelecek
    const dS = durumlariHesapla(ligS, {}).durumlar;
    const ok5 = dS.a5 && dS.a5.pencereMac === 1 && dS.a6 && dS.a6.pencereMac === 1 && dS.a7 && dS.a7.pencereMac === 0;
    ekle('S5: katilim haftasi yeni sezonda bayatlamaz (gecen sezon / eski kayit / bu sezon)', ok5,
      'pencere 1 · 1 · 0', [dS.a5, dS.a6, dS.a7].map(x => x ? x.pencereMac : '?').join(' · '));
  }

  // --- 1) NÖTR KİMLİK (hafta 0) -------------------------------------------
  const lig1 = { sezon: '2026-27', oynananHafta: 0, takimlar: dort(), sonuclar: [] };
  const d1 = Object.values(durumlariHesapla(lig1, {}).durumlar);
  const notr = d1.length === 60 && d1.every(x => x.form === 50 && x.moral === 60
    && x.gucCarpani === 1 && x.degerCarpani === 1 && x.formTemel && x.moralTemel);
  ekle('nötr kimlik (hafta 0)', notr, '60 oyuncu · form 50 · moral 60 · çarpan 1,0000',
    d1.length + ' oyuncu · ' + (notr ? 'hepsi nötr' : 'SAPAN VAR'));
  const den1 = denetim(lig1, {});
  ekle('hafta 0 durum denetimi boş', den1.length === 0, '0 uyarı',
    den1.length + ' uyarı', den1.join(' | '));

  // --- 2) DÜZELTME 1: yuva eşlemesi KİMLİKTEN ------------------------------
  const t2 = dort();
  const lig2 = { sezon: 's', oynananHafta: 1, takimlar: t2,
    sonuclar: [sinamaMaci(1, t2[0], t2[2], 2, 0, { kaydir: 3, depYuvaYok: true })] };
  const d2 = durumlariHesapla(lig2, {});
  const on2 = t2[0].kadro.slice(0, 11).map(o => d2.durumlar[o.id]);
  const tamSayi = on2.filter(x => x.uyumOlculdu && x.uyumBileseni === 1).length;
  ekle('DÜZELTME 1 · yuva sırası 3 kaydırıldı', tamSayi === 11,
    '11/11 oyuncunun uyumu 1,000',
    tamSayi + '/11 tam · en küçük '
      + Math.min.apply(null, on2.map(x => Number(x.uyumBileseni))),
    'Eski indis eşlemesinde bu sayılar 0,45/0,20 çıkıyordu (sessiz moral kaybı).');

  // --- 2b) Yuva bilgisi YOKSA uyum TAHMİN EDİLMEZ --------------------------
  const t2b = dort();
  const lig2b = { sezon: 's', oynananHafta: 1, takimlar: t2b,
    sonuclar: [sinamaMaci(1, t2b[0], t2b[2], 2, 0, { evYuvaYok: true, depYuvaYok: true })] };
  const d2b = durumlariHesapla(lig2b, {});
  const on2b = t2b[0].kadro.slice(0, 11).map(o => d2b.durumlar[o.id]);
  ekle('eşleme yoksa uyum ÖLÇÜLEMEDİ',
    on2b.every(x => !x.uyumOlculdu) && d2b.eksik.uyumYok === 2,
    'uyumOlculdu false · eksik.uyumYok 2',
    'ölçülen ' + on2b.filter(x => x.uyumOlculdu).length + ' · uyumYok ' + d2b.eksik.uyumYok);

  // --- 2c) TANINMAYAN diziliş kodu 4-4-2 sanılmaz --------------------------
  const t2c = dort();
  const lig2c = { sezon: 's', oynananHafta: 1, takimlar: t2c,
    sonuclar: [sinamaMaci(1, t2c[0], t2c[2], 2, 0, { dizilis: 'boyle-bir-kod-yok' })] };
  const d2c = durumlariHesapla(lig2c, {});
  const on2c = t2c[0].kadro.slice(0, 11).map(o => d2c.durumlar[o.id]);
  ekle('tanınmayan diziliş kodu', on2c.every(x => !x.uyumOlculdu),
    'uyum ölçülemedi (dizilisBul 4-4-2 döndürse bile)',
    'ölçülen ' + on2c.filter(x => x.uyumOlculdu).length + '/11');

  // --- 3) DÜZELTME 4: Türkçe ondalık tuzağı -------------------------------
  const ligOndalik = () => {
    const t = dort();
    return { sezon: 's', oynananHafta: 3, takimlar: t, sonuclar: [
      sinamaMaci(1, t[0], t[2], 2, 0, { olaylar: [gol(t[0], 20), gol(t[0], 60)] }),
      sinamaMaci(2, t[0], t[3], 0, 2, { olaylar: [gol(t[3], 30), gol(t[3], 70)] }),
      sinamaMaci(3, t[0], t[2], 1, 1, { olaylar: [gol(t[0], 10), gol(t[2], 80)] }),
      sinamaMaci(1, t[1], t[3], 1, 0, { olaylar: [gol(t[1], 25)] }),
      sinamaMaci(2, t[1], t[2], 1, 0, { olaylar: [gol(t[1], 35)] }),
      sinamaMaci(3, t[1], t[3], 2, 0, { olaylar: [gol(t[1], 45), gol(t[1], 85)] }),
    ] };
  };
  const formlari = (lig, k) => {
    const d = durumlariHesapla(lig, k).durumlar;
    return Object.keys(d).sort().map(id => d[id].form);
  };
  const lig3 = ligOndalik();
  const f3dogru = formlari(lig3, { moral: { sonmeKat: 0.70 } });
  const f3tipo = formlari(lig3, { moral: { sonmeKat: '0,70' } });
  const ondalikAyni = JSON.stringify(f3dogru) === JSON.stringify(f3tipo);
  ekle('DÜZELTME 4 · sonmeKat "0,70" (virgüllü)', ondalikAyni,
    '0,70 ile birebir aynı formlar', ondalikAyni ? 'aynı' : 'FARKLI',
    'Eskiden sinirla() NaN girdide 0,01 veriyordu: form yalnız son maçtan geliyordu.');
  const kd3 = kuralDenetimi({ moral: { sonmeKat: '0,70' } });
  const kd3Var = kd3.some(s => s.indexOf('sonmeKat') >= 0);
  ekle('bozuk kural değeri bildiriliyor', kd3Var,
    'kuralDenetimi, sonmeKat alanını yazar', kd3Var ? 'yazdı' : 'YAZMADI');

  // --- 4) DÜZELTME 7: kullanıcı ↔ yapay takım eşitliği --------------------
  const esitlikLigi = () => {
    const t = dort();
    return { sezon: 's', oynananHafta: 3, takimlar: t, sonuclar: [
      // A = dizilişi BİLİNEN (kullanıcı) takım
      sinamaMaci(1, t[0], t[2], 2, 0, { depYuvaYok: true }),
      sinamaMaci(2, t[0], t[3], 1, 0, { depYuvaYok: true }),
      sinamaMaci(3, t[0], t[2], 2, 1, { depYuvaYok: true }),
      // B = dizilişi BİLİNMEYEN (yapay) takım, AYNI seri: üç galibiyet
      sinamaMaci(1, t[1], t[3], 2, 0, { evYuvaYok: true, depYuvaYok: true }),
      sinamaMaci(2, t[1], t[2], 1, 0, { evYuvaYok: true, depYuvaYok: true }),
      sinamaMaci(3, t[1], t[3], 2, 1, { evYuvaYok: true, depYuvaYok: true }),
    ] };
  };
  const lig4 = esitlikLigi();
  const d4yeni = durumlariHesapla(lig4, {});
  const mA = d4yeni.durumlar[lig4.takimlar[0].kadro[0].id];
  const mB = d4yeni.durumlar[lig4.takimlar[1].kadro[0].id];
  ekle('DÜZELTME 7 · aynı seri → aynı moral', mA.moral === mB.moral,
    'kullanıcı morali = yapay morali',
    'kullanıcı ' + mA.moral + ' · yapay ' + mB.moral,
    'payda ' + mA.moralPaydasi + ' / ' + mB.moralPaydasi);
  const d4eski = durumlariHesapla(lig4, { moral: { uyumVeriYoksaDus: true } });
  const eA = d4eski.durumlar[lig4.takimlar[0].kadro[0].id];
  const eB = d4eski.durumlar[lig4.takimlar[1].kadro[0].id];
  ekle('eski davranış (uyumVeriYoksaDus=true) farkı', null,
    'kusur ölçülüyor', 'kullanıcı ' + eA.moral + ' · yapay ' + eB.moral,
    'Fark ' + yuvarla3(eB.moral - eA.moral) + ' puan; düzeltmenin kapattığı makas bu.');

  // --- 5) DÜZELTME 3: kapalıyken defter yazılmaz --------------------------
  const lig5 = esitlikLigi();
  defteriYenile(lig5, {});
  const vardi = !!(lig5.moralDefteri && lig5.moralDefteri.durumlar);
  const d5 = defteriYenile(lig5, { moral: { acik: false } });
  const piyasaGorur = !!(lig5.moralDefteri && lig5.moralDefteri.durumlar);
  ekle('DÜZELTME 3 · acik=false → defter silinir',
    vardi && !piyasaGorur && d5.kapali === true,
    'önce defter var, acik=false sonrası YOK',
    'önce ' + vardi + ' · sonra ' + piyasaGorur + ' · kapali ' + d5.kapali,
    'piyasa.js:404 koşulu artık false → performansKaynagi "kendi"ye düşer.');

  // --- 6) DÜZELTME 6: ölçek bağımsızlığı ----------------------------------
  const lig6 = ligOndalik();
  const fNormal = formlari(lig6, {});
  const kucuk = { moral: { katkiPuanlari: katkiOlcekle(VARSAYILAN_MORAL.katkiPuanlari, 0.01) } };
  const fKucuk = formlari(lig6, kucuk);
  const enBuyukFark = Math.max.apply(null, fNormal.map((v, i) => Math.abs(v - fKucuk[i])));
  ekle('DÜZELTME 6 · katkı puanları 100 kat küçültüldü', enBuyukFark <= 0.1,
    'formlar 0,1 duyarlıkla AYNI', 'en büyük fark ' + yuvarla3(enBuyukFark),
    'Ölçek tabanı orana bağlandığı için z değişmiyor.');
  const mutlakKural = Object.assign({}, kucuk.moral, { enAzSapmaKipi: 'mutlak' });
  const fMutlak = formlari(lig6, { moral: mutlakKural });
  const mutlakFark = Math.max.apply(null, fNormal.map((v, i) => Math.abs(v - fMutlak[i])));
  ekle('"mutlak" kipinde ölçek formu değiştirir', null, 'kusur ölçülüyor',
    'en büyük fark ' + yuvarla3(mutlakFark) + ' puan',
    'Eski tek davranış buydu; kuralDenetimi bu kipte uyarı yazıyor.');

  // --- 7) DÜZELTME 2 ve 9: takimOzeti ------------------------------------
  const lig7 = esitlikLigi();
  defteriYenile(lig7, {});
  const oz7 = takimOzeti(lig7, 'A', {});
  const o7 = lig7.takimlar[0].kadro.slice(0, 11)
    .map(o => lig7.moralDefteri.durumlar[o.id].form);
  const elle = Math.round(o7.reduce((a, b) => a + b, 0) / o7.length * 10) / 10;
  ekle('DÜZELTME 9 · ortalama yalnız ÖLÇÜLENLERDEN',
    oz7.nForm === 11 && oz7.ortForm === elle, '11 kayıt · ortForm ' + elle,
    oz7.nForm + ' kayıt · ortForm ' + oz7.ortForm,
    'Eskiden hiç oynamayan 4 yedeğin tabanı (50) da ortalamaya giriyordu.');
  const lig7b = { sezon: 's', oynananHafta: 1, takimlar: dort(), sonuclar: [] };
  lig7b.sonuclar = [sinamaMaci(1, lig7b.takimlar[0], lig7b.takimlar[2], 1, 0,
    { evOnbirYok: true, depOnbirYok: true })];
  defteriYenile(lig7b, {});
  const oz7b = takimOzeti(lig7b, 'A', {});
  ekle('DÜZELTME 2 · saha bilgisi yoksa SAYI YOK',
    oz7b.ortForm === null && oz7b.ortMoral === null && oz7b.olculdu === false,
    'ortForm/ortMoral null (ekran "—" basar)',
    'ortForm ' + oz7b.ortForm + ' · ortMoral ' + oz7b.ortMoral,
    'Bugünkü uygulamada tam bu hâl: eskiden 50,0 / 60,0 yazıyordu.');

  // --- 8) DÜZELTME 8: kural imzası ---------------------------------------
  const lig8 = esitlikLigi();
  defteriYenile(lig8, {});
  const tazeAyni = defterTaze(lig8, {}).taze;
  const kDegisti = { moral: { formGucEtkisi: 0.40 } };
  const tazeDegisik = defterTaze(lig8, kDegisti).taze;
  const den8 = denetim(lig8, kDegisti);
  ekle('DÜZELTME 8 · kural değişince defter bayat',
    tazeAyni === true && tazeDegisik === false
      && den8.some(s => s.indexOf('BAYAT') >= 0),
    'aynı kural: taze · değişik kural: BAYAT',
    'aynı ' + tazeAyni + ' · değişik ' + tazeDegisik + ' · denetim '
      + den8.length + ' uyarı',
    'Eskiden yalnız haftaya bakıyordu: maç, ekranda yazmayan ESKİ çarpanla oynanıyordu.');

  // --- 9) DÜZELTME 5: sezon içi gelen oyuncu -----------------------------
  const yeniLig = (yaz) => {
    const t = dort();
    const A = t[0], C = t[2];
    if (yaz) A.kadro[12].katildigiHafta = 3;
    const onbirA = (yeniVar) => {
      const c = A.kadro.slice(0, 11).map((o, i) => ({ id: o.id, yuvaIndis: i }));
      if (yeniVar) c[10] = { id: A.kadro[12].id, yuvaIndis: 10 };
      return c;
    };
    const mac = (hafta, yeniVar) => ({
      hafta, ev: A.id, dep: C.id, evGol: 1, depGol: 0, olaylar: [],
      evOnbir: onbirA(yeniVar), depOnbir: sinamaOnbiri(C, {}),
      evDizilis: '442', depDizilis: '442',
    });
    return { sezon: 's', oynananHafta: 3, takimlar: t,
      sonuclar: [mac(1, false), mac(2, false), mac(3, true)] };
  };
  const ligYeni = yeniLig(true);
  const dYeni = durumlariHesapla(ligYeni, {}).durumlar[ligYeni.takimlar[0].kadro[12].id];
  const ligEski = yeniLig(false);
  const dEski = durumlariHesapla(ligEski, {}).durumlar[ligEski.takimlar[0].kadro[12].id];
  ekle('DÜZELTME 5 · 3. haftada gelen oyuncu',
    dYeni.pencereMac === 1 && dYeni.sureBileseni === 1,
    'pencereMac 1 · süre payı 1,000',
    'pencereMac ' + dYeni.pencereMac + ' · süre ' + dYeni.sureBileseni
      + ' · moral ' + dYeni.moral,
    'katildigiHafta yazılmazsa: pencereMac ' + dEski.pencereMac + ' · süre '
      + dEski.sureBileseni + ' · moral ' + dEski.moral + ' — gelmediği maçlar da '
      + 'hesaba giriyor; buradaki seride yön yukarı çıktı, kötü seride aşağı iner.');

  // --- 10) Bant cetveli sırası -------------------------------------------
  const artan = VARSAYILAN_MORAL.formBantlari.slice().reverse();
  const yazi = formYazisi({ form: 85, formTemel: false }, { moral: { formBantlari: artan } });
  ekle('bant cetveli artan sırada girildi', yazi === 'Uçuşta',
    '"Uçuşta"', '"' + yazi + '"',
    'Eskiden ilk eşleşen [0,...] oluyordu: HERKES "Dipte" görünüyordu.');

  // --- 11) Ters sınır ----------------------------------------------------
  const ligTers = ligOndalik();
  const kTers = { moral: { formEnAz: 95, formEnCok: 15 } };
  const fTers = formlari(ligTers, kTers);
  const fDuz = formlari(ligTers, {});
  const tersAyni = JSON.stringify(fTers) === JSON.stringify(fDuz);
  ekle('sınırlar ters girildi (95 / 15)',
    tersAyni && kuralDenetimi(kTers).some(s => s.indexOf('ters') >= 0),
    'formlar değişmez + kuralDenetimi uyarır',
    tersAyni ? 'değişmedi' : 'DEĞİŞTİ',
    'Eskiden sinirla(x, 95, 15) herkese 95 veriyordu.');

  // --- 12) Tohumluluk: iki kez çağırmak aynı ------------------------------
  const lig12 = ligOndalik();
  const a12 = JSON.stringify(durumlariHesapla(lig12, {}));
  const b12 = JSON.stringify(durumlariHesapla(lig12, {}));
  ekle('etkisiz-tekrarlanabilir (idempotent)', a12 === b12,
    'iki çağrı birebir aynı', a12 === b12 ? 'aynı' : 'FARKLI');

  // --- 13) onbiriUygula iki kez katlamaz ---------------------------------
  const lig13 = ligOndalik();
  const d13 = defteriYenile(lig13, {}).durumlar;
  const bir = onbiriUygula(lig13.takimlar[0].kadro.slice(0, 11), d13, {});
  const iki = onbiriUygula(bir, d13, {});
  const r1 = bir.map(o => o.reyting).join(',');
  const r2 = iki.map(o => o.reyting).join(',');
  ekle('onbiriUygula iki kez uygulanmaz', r1 === r2,
    'ikinci çağrı reytingleri değiştirmez', r1 === r2 ? 'aynı' : 'KATLANDI',
    'uyum.js de aynı kalıbı (_uyum) kullanıyor; sıra lig.js yamasında sabitlenecek.');

  // --- 14) Yorumdaki uç sayılar doğru mu? --------------------------------
  const u = uclar({});
  const ucDogru = yakin(u.gucEnCok, 1.0455, 1e-9) && yakin(u.gucEnAz, 0.943, 1e-9)
    && yakin(u.degerEnCok, 1.1215, 1e-9) && yakin(u.degerEnAz, 0.84, 1e-9);
  ekle('çarpan aralığı (yorumdaki sayılar)', ucDogru,
    'güç 0,9430 – 1,0455 · değer 0,8400 – 1,1215',
    'güç ' + u.gucEnAz + ' – ' + u.gucEnCok + ' · değer ' + u.degerEnAz
      + ' – ' + u.degerEnCok,
    'Eski yorum "+%5,4 / −%4,2" yazıyordu: hem rakam hem asimetri yönü yanlıştı.');

  // --- 15) Uyum sahipliği (çift sayım kalkanı) ---------------------------
  const lig15 = esitlikLigi();
  const d15 = durumlariHesapla(lig15, { uyum: { acik: true } });
  const k15 = d15.durumlar[lig15.takimlar[0].kadro[0].id];
  ekle('uyum.js açıkken sahiplik devredilir',
    d15.uyumSahibi === 'uyum' && d15.notlar.length > 0,
    'sahip "uyum" · ekrana not',
    'sahip "' + d15.uyumSahibi + '" · ' + d15.notlar.length + ' not',
    'Aksi hâlde aynı mevki cezası hem uyum.js hem moral üzerinden İKİ KEZ inerdi; '
      + 'oyuncunun uyum sayısı teşhis için yine görünüyor (' + k15.uyumBileseni + ').');

  // --- 16) İki takımlık lig: kaleci grubu ölçülebiliyor mu? --------------
  const t16 = ['A', 'B'].map(sinamaTakimi);
  const lig16 = { sezon: 's', oynananHafta: 1, takimlar: t16,
    sonuclar: [sinamaMaci(1, t16[0], t16[1], 2, 1, { olaylar: [gol(t16[0], 10)] })] };
  const g16 = durumlariHesapla(lig16, {}).gruplar.KL;
  ekle('2 takımlık ligde KL grubu', g16.olculdu === true,
    'KL ölçüldü (eşik 2 olur)',
    'KL n=' + g16.n + ' eşik=' + g16.enAz + ' ölçüldü=' + g16.olculdu,
    'Sabit 3 eşiğiyle 2 kaleci < 3 olduğu için KL formu HİÇ ölçülemiyordu.');

  return { gecti: satirlar.every(s => s.sonuc !== 'KALDI'), satirlar };
}
