/* =====================================================================
   ARSA REHBERİ, ARAYÜZ (29.12.2026'da baştan kuruldu)
   ---------------------------------------------------------------------
   Burada HESAP YOK. Hesap `cekirdek.js` ve `mevzuat.js` içinde.
   Akış: iki sayı (alan, fiyat) -> canlı sonuç -> tek tek kontrol soruları.
   Seçim soruları gizli <select>'te durur (kimlikler ve taslak biçimi eski
   sürümle AYNI); ekrandaki büyük düğmeler onları sürer.
   ===================================================================== */
(function () {
'use strict';

var C = window.Cekirdek;
var M = window.Mevzuat;

var DEPO_ANAHTAR = 'arsa-rehberi-defter';
var TEMA_ANAHTAR = 'arsa-rehberi-tema';
var SEKME_ANAHTAR = 'arsa-rehberi-sekme';
var RENK_ANAHTAR = 'arsa-rehberi-renk';
var GORULEN_ANAHTAR = 'arsa-rehberi-gorulen';
var TASLAK_ANAHTAR = 'arsa-rehberi-taslak';

function $(id) { return document.getElementById(id); }
function el(etiket, sinif, metin) {
    var d = document.createElement(etiket);
    if (sinif) d.className = sinif;
    if (metin !== undefined) d.textContent = metin;
    return d;
}
/* Uzun tire ekranda kullanılmaz; motor ve eski kayıt metinleri burada süzülür. */
function duz(s) { return String(s === null || s === undefined ? '' : s).split(' — ').join(', '); }
function simge(ad) {
    var k = document.createElement('span');
    k.innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-' + ad + '"/></svg>';
    return k.firstChild;
}
/* Türkçede nokta binlik ayracıdır. Biçimleyici bir kez kurulur: her sayıda
   yeniden kurmak zayıf telefonda raporu geciktiriyordu (ölçüldü). */
var bicimci = {};
function yaz_tr(x, en_cok, en_az) {
    var a = en_cok + '/' + (en_az || 0);
    if (!bicimci[a]) bicimci[a] = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: en_cok, minimumFractionDigits: en_az || 0 });
    return bicimci[a].format(Number(x));
}
function olmaz(x) { return x === null || x === undefined || x === '' || !isFinite(x); }
function tl(x) { return isFinite(x) ? yaz_tr(x, 0) + ' ₺' : '–'; }
function m2(x) { return olmaz(x) ? '–' : yaz_tr(x, 1) + ' m²'; }
function metre(x) { return olmaz(x) ? '–' : yaz_tr(x, 2, 2) + ' m'; }
function yuzde(x, isaretli) {          /* işaret yüzdenin ÖNÜNE gelir: "-%45" */
    if (olmaz(x)) return '–';
    var n = Number(x);
    return isaretli ? (n > 0 ? '+' : n < 0 ? '-' : '') + '%' + yaz_tr(Math.abs(n), 1) : '%' + yaz_tr(n, 1);
}
function ondalik(x) { return olmaz(x) ? '–' : yaz_tr(x, 1); }

/* Yazım ortasındaki "620," geçici olarak sayı sayılır; gerisi çekirdeğin işi. */
function sayi(x) { return C.sayi_oku(String(x === null || x === undefined ? '' : x).replace(/,$/, '')); }

/* ---------------------------------------------------------------------
   1. TANIMLAR
   ------------------------------------------------------------------- */
/* Eğim: K7 tablosu yüzde ister, çarpan motoru kategori ister.
   Tek soruyla ikisini de beslemek için eşleme tablosu. */
var EGIM_SECENEK = [
    { deger: '5',  ad: 'Düz (%0–10)',           kategori: 'duz' },
    { deger: '15', ad: 'Hafif meyilli (%11–20)', kategori: 'hafif' },
    { deger: '25', ad: 'Meyilli (%21–30)',       kategori: 'dik' },
    { deger: '35', ad: 'Dik (%31–40)',           kategori: 'dik' },
    { deger: '45', ad: 'Çok dik (%41–50)',       kategori: 'dik' },
    { deger: '60', ad: 'Uçurum gibi (%50+)',     kategori: 'dik' }
];

/* Fiziki bölümde sorulacaklar. Kaynağı motor olanlar `duzeltme` ile
   işaretli; onların seçenekleri koddan üretilir. */
var FIZIKI_ALANLAR = [
    { id: 'gYolaCephe', duzeltme: 'yola_cephe', etiket: 'Yola cephe', yardim: 'yolacephe' },
    { id: 'gAltyapi',   duzeltme: 'altyapi',    etiket: 'Altyapı' },
    { id: 'gKonum',     duzeltme: 'konum',      etiket: 'Yerleşim içindeki konum' },
    { id: 'gGeometri',  duzeltme: 'geometri',   etiket: 'Parsel şekli' },
    { id: 'gEgim', etiket: 'Eğim', secenekler: EGIM_SECENEK },
    { id: 'gAdaIci', etiket: 'Ada içindeki konum', secenekler: [
        { deger: 'kose', ad: 'Köşe parsel (iki yola cepheli)' },
        { deger: 'bas',  ad: 'Baş parsel' },
        { deger: 'ara',  ad: 'Ara parsel' }
    ]},
    { id: 'gBaki', etiket: 'Bakı (hangi yöne bakıyor)', secenekler: [
        { deger: 'guney',      ad: 'Güney' },
        { deger: 'guneydogu',  ad: 'Güneydoğu' },
        { deger: 'guneybati',  ad: 'Güneybatı' },
        { deger: 'bati',       ad: 'Batı' },
        { deger: 'dogu',       ad: 'Doğu' },
        { deger: 'kuzeydogu',  ad: 'Kuzeydoğu' },
        { deger: 'kuzeybati',  ad: 'Kuzeybatı' },
        { deger: 'kuzey',      ad: 'Kuzey' },
        { deger: 'duz',        ad: 'Düz arazi, bakısı yok' }
    ]},
    { id: 'gZemin', etiket: 'Zemin durumu', secenekler: [
        { deger: 'saglam',  ad: 'Sağlam zemin' },
        { deger: 'orta',    ad: 'Orta' },
        { deger: 'alüvyon', ad: 'Alüvyon / gevşek' },
        { deger: 'sorunlu', ad: 'Sorunlu (heyelan, dolgu, taşkın)' }
    ]},
    { id: 'gDeprem', etiket: 'Deprem bölgesi', secenekler: [
        { deger: '5', ad: '5. derece (en düşük risk)' },
        { deger: '4', ad: '4. derece' },
        { deger: '3', ad: '3. derece' },
        { deger: '2', ad: '2. derece' },
        { deger: '1', ad: '1. derece (en yüksek risk)' }
    ]},
    { id: 'gManzara', etiket: 'Manzara', secenekler: [
        { deger: 'var', ad: 'Manzarası var' },
        { deger: 'yok', ad: 'Manzarası yok' }
    ]}
];

var MESAFE_ALANLAR = [
    { id: 'gAnaCadde',  etiket: 'Ana caddeye',     anahtar: 'ana_cadde_m' },
    { id: 'gMerkez',    etiket: 'Merkeze',         anahtar: 'merkez_m' },
    { id: 'gEgitim',    etiket: 'Okula',           anahtar: 'egitim_m' },
    { id: 'gYesilAlan', etiket: 'Parka / yeşile',  anahtar: 'yesil_alan_m' },
    { id: 'gSaglik',    etiket: 'Sağlık ocağına',  anahtar: 'saglik_m' }
];

var YARDIM = {
    tavan: {
        baslik: '2025 emlak vergi değeri neden soruluyor?',
        metin: '<p>2025 yılının sonunda çıkan <b>7566 sayılı Kanun</b> ' +
               '(EVK geçici md. 23) emlak vergisine bir <b>tavan</b> ' +
               'koydu: <b>2026 vergi değeri, 2025 vergi değerinizin üç ' +
               'katını geçemez.</b></p>' +
               '<p><b>Kanun "iki kat fazlası" diyor, bu üç kat demek.</b> ' +
               'Tebliğin örneği tartışmayı kapatıyor: 2025 değeri ' +
               '900.000 TL olan bir arsada tavan ' +
               '<b>900.000 + (900.000 × 2) = 2.700.000 TL</b>. Aynı örnekte ' +
               'metrekare değeri de 600 TL iken tavan 1.800 TL oluyor.</p>' +
               '<p><b>Bu neden önemli?</b> Belediyelerin 2026 rayiç ' +
               'cetvelleri <b>Haziran 2025 tarihinde</b>, yani bu kanundan ' +
               '<b>önce</b> hazırlandı. Cetveldeki metrekare değeri ham ' +
               'takdir değeridir; bazı yerlerde 2025 değerinin on katına çıktı. ' +
               'Tavan uygulandığında ödeyeceğiniz vergi çok daha ' +
               'düşük olabilir.</p>' +
               '<p><b>Sınır sadece vergiye değil</b>, bu değerlere dayanan ' +
               '<b>harçlara</b> da işler, tapu harcının alt sınırı olan ' +
               'emlak vergi değeri de tavana tabidir.</p>' +
               '<p><b>Nereden öğrenirim?</b> 2025 emlak vergisi ' +
               'tahakkukunuzda yazar. Elinizde yoksa belediyenin emlak ' +
               'servisinden veya belediyenin e-belediye sayfasından ' +
               'öğrenebilirsiniz.</p>' +
               '<p><b>Boş bırakırsanız</b> hiçbir şey bozulmaz; sadece ' +
               'tavanı hesaplayamayız ve raporda "ölçülemedi" yazarız. ' +
               'Tahmini bir sayıyla tavan hesaplamayız, yanlış bir ' +
               'vergi rakamı, hiç rakam olmamasından kötüdür.</p>' +
               '<p>Sınır 2026-2029 arası geçerlidir ve sonraki yıllar bu ' +
               'sınırlı değerler üzerinden yürür.</p>'
    },

    dak: {
        baslik: 'Değer artışı kazancı vergisi nedir?',
        metin: '<p>Bir arsayı satın aldıktan sonra <b>5 yıl dolmadan</b> ' +
               'satarsanız, elde ettiğiniz <b>kâr</b> üzerinden gelir ' +
               'vergisi ödersiniz. Adı <b>değer artışı kazancı</b> ' +
               '(GVK mükerrer md. 80).</p>' +
               '<p><b>5 yıl dolduktan sonra satarsanız bu vergi ' +
               'doğmaz.</b> Süre, tapudaki iktisap tarihinden başlar, ' +
               'sözleşme tarihinden değil.</p>' +
               '<p><b>Miras veya bağış</b> yoluyla edindiğiniz bir ' +
               'taşınmazı satarken de bu vergi doğmaz, kaç yıl sonra ' +
               'sattığınıza bakılmaksızın.</p>' +
               '<p><b>Kâr nasıl bulunur?</b> Satış bedeli eksi alış ' +
               'bedeli eksi satış giderleri (tapu harcı, emlakçı ' +
               'komisyonu, ilan). Kalandan <b>istisna</b> düşülür; ' +
               'kalanı vergilendirilir.</p>' +
               '<p><b>Enflasyon düzeltmesi:</b> alış ile satış arasındaki ' +
               'Yİ-ÜFE artışı %10 veya üzerindeyse alış bedeliniz ' +
               'endekslenir ve vergi düşer (GVK mükerrer md. 81). ' +
               'Bu uygulama endeksleme için gereken Yİ-ÜFE sayılarını ' +
               'içermiyor; hesap endekslemesiz yapılıyor, yani gerçek ' +
               'vergi <b>daha düşük</b> çıkabilir.</p>' +
               '<p><b>Ne zaman beyan edilir?</b> Satışın ertesi yılı ' +
               'Mart ayında yıllık gelir vergisi beyannamesiyle.</p>'
    },

    mucavir: {
        baslik: 'Mücavir alan ne demek, nereden öğrenirim?',
        metin: '<p><b>Mücavir alan</b>, belediye sınırının hemen dışında ' +
               'kalan ama belediyenin imar ve altyapı yetkisinin sürdüğü ' +
               'kuşaktır. Kısacası: "belediye sınırı dışında" olmak, ' +
               '"belediyeyle ilgisi yok" demek değildir.</p>' +
               '<p><b>Neden bu kadar önemli?</b> Sınırın içinde olmak, ' +
               'taşınmazın <b>arsa</b> mı <b>arazi</b> mi sayılacağını ' +
               'belirleyen ilk ölçüt. Arazi vasfındaki bir taşınmazın değeri ' +
               'arsaya göre kat kat düşüktür. Bu yüzden tahmin etmiyoruz: ' +
               'bilmiyorsanız <b>"Bilmiyorum"</b> bırakın, değer aralığı ' +
               'geniş kalsın, yanlış bir kesinlikten iyidir.</p>' +
               '<p><b>Nereden öğrenirim?</b></p>' +
               '<ul><li>İlgili <b>belediyenin imar müdürlüğüne</b> ada/parsel ' +
               'numarasını söyleyip sorun, telefonla da cevap verirler.</li>' +
               '<li><b>İmar durum belgesi (çap)</b> isterseniz zaten yazar.</li>' +
               '<li>Tapu kaydındaki <b>mevkii/niteliği</b> alanı da fikir ' +
               'verir ("tarla", "bağ" gibi bir nitelik güçlü bir işarettir).</li></ul>' +
               '<p>Satıcının "burası arsa" demesi <b>belge değildir</b>.</p>'
    },

    emsal: {
        baslik: 'Emsal birim fiyat nedir?',
        metin: '<p>Yakınınızdaki benzer bir arsanın <b>metrekare fiyatı</b>. ' +
               'Emlakçıya "buralarda arsanın metrekaresi kaça gidiyor" diye ' +
               'sorabilir, ya da yakın zamanda satılan bir parselin fiyatını ' +
               'kullanabilirsiniz.</p>' +
               '<p><b>Neden biz vermiyoruz?</b> Çünkü arsa fiyatı mahalleden ' +
               'mahalleye değişiyor ve bunun bilimsel karşılığı var: hakemli ' +
               'bir çalışmada tek bir şehirde mahalleler arası fark %5,5 ile ' +
               '%20,6 arasında ölçülmüş. Türkiye geneli tek bir fiyat listesi ' +
               'kurmak dürüst olmaz.</p>' +
               '<p>Bizim yaptığımız şey: <b>sizin verdiğiniz rakamı</b>, ' +
               'parselin özelliklerine göre yukarı veya aşağı düzeltmek.</p>'
    },

    kaks: {
        baslik: 'KAKS / Emsal nedir, nereden bulurum?',
        metin: '<p><b>Ne demek:</b> Arsanın kaç <b>katı</b> toplam inşaat ' +
               'yapılabileceği. 500 m² arsada KAKS 1,50 ise toplam ' +
               '<b>750 m²</b> inşaat hakkınız var demektir.</p>' +
               '<p><b>Nerede yazar:</b> Belediyeden alınan <b>İmar Durumu ' +
               'Belgesi</b>nde (halk arasında “çap”), <b>“Emsal (E)”</b> ya ' +
               'da <b>“KAKS”</b> satırında. Belgeyi belediyenin <b>İmar ve ' +
               'Şehircilik Müdürlüğü</b> verir; çoğu belediyede e-belediye ' +
               'üzerinden de sorgulanabiliyor.</p>' +
               '<p><b>Yanınıza alın:</b> ada ve parsel numarası. İkisi de ' +
               'tapu senedinizde yazar.</p>' +
               '<p><b>Karıştırmayın:</b> “emsal” bu uygulamada iki ayrı yerde ' +
               'geçiyor. Burada <b>yapılaşma katsayısı</b> kastediliyor; ' +
               '“emsal birim fiyat” ise komşu parselin metrekare fiyatıdır.</p>'
    },
    taks: {
        baslik: 'TAKS nedir, nereden bulurum?',
        metin: '<p><b>Ne demek:</b> Arsanın yüzde kaçının üstüne ' +
               '<b>oturulabileceği</b>, yani binanın zemindeki ayak izi. ' +
               '500 m² arsada TAKS 0,30 ise taban en fazla <b>150 m²</b> olur.</p>' +
               '<p><b>Nerede yazar:</b> KAKS ile aynı belgede, <b>İmar Durumu ' +
               'Belgesi</b>, <b>“TAKS”</b> satırı.</p>' +
               '<p>TAKS binanın <b>genişliğini</b>, KAKS <b>toplam inşaatı</b> ' +
               'sınırlar. İkisi birlikte kaç kat çıkabileceğinizi belirler.</p>'
    },
    fonksiyon: {
        baslik: 'İmar fonksiyonu nedir, nereden bulurum?',
        metin: '<p><b>Ne demek:</b> Parselin imar planında <b>ne için</b> ' +
               'ayrıldığı: konut, ticaret, sanayi, turizm, tarım…</p>' +
               '<p><b>Nerede yazar:</b> <b>İmar Durumu Belgesi</b>nin üst ' +
               'kısmında <b>“Plan Fonksiyonu”</b> ya da <b>“Kullanım ' +
               'Kararı”</b> olarak geçer. Belediyenin <b>imar planı ' +
               'paftasında</b> da rengiyle bellidir (konut sarı, ticaret ' +
               'kırmızı, yeşil alan yeşil).</p>' +
               '<p><b>Önemli:</b> Parsel <b>yol, park veya kamu alanına</b> ' +
               'isabet ediyorsa bu, değer değil <b>ruhsat</b> meselesidir; ' +
               'raporun risk bölümünde ayrıca çıkar.</p>'
    },
    tapu: {
        baslik: 'Tapu müstakil mi hisseli mi, nereden anlarım?',
        metin: '<p><b>Nerede yazar:</b> <b>Tapu senedinde</b> “Hisse” ' +
               'sütununa bakın. <b>1/1</b> yazıyorsa tapu tek başına ' +
               'sizindir (müstakil). <b>1/4, 3/8</b> gibi bir kesir varsa ' +
               '<b>hisseli</b>dir.</p>' +
               '<p><b>Elinizde tapu yoksa:</b> e-Devlet → <b>Tapu ve Kadastro ' +
               'Genel Müdürlüğü</b> → “Tapu Bilgilerim”.</p>' +
               '<p><b>Neden önemli:</b> Hisseli tapuda parselin belirli bir ' +
               'yeri size ait değildir; satış, ipotek ve inşaat için diğer ' +
               'hissedarların onayı gerekir. Piyasada ciddi iskonto görür.</p>'
    },
    yolacephe: {
        baslik: 'Yola cephe: hangi yol sayılır?',
        metin: '<p><b>Ne demek:</b> Parselin <b>imar planındaki bir yola</b> ' +
               'değip değmediği. Ruhsat için belirleyicidir.</p>' +
               '<p><b>Nerede görülür:</b> Belediyenin <b>imar planı ' +
               'paftasında</b>, parselin sınırının imar yoluna değip ' +
               'değmediğine bakılır. İmar müdürlüğünde okutabilirsiniz.</p>' +
               '<p><b>Dikkat:</b> <b>Kadastro yolu</b> ile <b>imar yolu</b> ' +
               'aynı şey değildir. Araçla gidebiliyor olmanız, o yolun imar ' +
               'planında yol olduğu anlamına gelmez. İmar yoluna cephesi ' +
               'olmayan parselde kural olarak <b>inşaat ruhsatı alınamaz</b>.</p>' +
               '<p><b>Peki ne yapılabilir?</b> Planlı Alanlar İmar ' +
               'Yönetmeliği iki yol tanımlıyor:</p>' +
               '<p><b>1) Tevhit (birleştirme).</b> Yola cephesi olan ' +
               'komşu bir parselle birleştirilir. Diğer hükümler ' +
               'uygulanamıyorsa bu <b>zorunludur</b>, yani komşuyla ' +
               'anlaşmak tek yol olabilir.</p>' +
               '<p><b>2) Geçit hakkı.</b> Ruhsat verilebilmesi için üç ' +
               'koşulun <b>birlikte</b> sağlanması gerekir: parsel ' +
               'yönetmelikten <b>önce</b> oluşmuş olmalı, bitişiğinde ' +
               'boş parsel <b>bulunmamalı</b>, ve komşu parsellerden ' +
               '<b>sınırsız</b> geçit hakkı alınıp <b>tapuya şerh</b> ' +
               'edilmiş olmalı. Sözlü izin ya da fiilen kullanılan yol ' +
               'yetmez.</p>' +
               '<p class="kucuk">Bu bir hukuki görüş değildir; kesin ' +
               'durumu belediyenin imar müdürlüğü söyler.</p>'
    }
};

/* KONTROL SORULARI. Sıra: sonucu en çok değiştirenden aza.
   sec: tek seçim · onay: işaretlenenler · sayi: yazılanlar */
var GRUPLAR = [
    { ad: 'Tapu', kart: [
        { ad: 'Belediye sınırı', soru: 'Belediye sınırları içinde mi?', sec: 'gBelediye', yardim: 'mucavir',
          alt: 'Mücavir alan da sayılır. Sınırda olmak tek başına “arsa” demek değildir.' },
        { ad: 'Hizmetler', soru: 'Hangi belediye hizmetleri geliyor?', alt: 'Gelenlerin hepsini işaretleyin.', hizmet: true },
        { ad: 'Tapu kaydı', soru: 'Bunlardan hangileri doğru?', alt: 'Hiçbiri değilse geçin.', onay: [
            ['gImarPlani', 'İmar planı içinde', 'Belediyeden çap alınabiliyor'],
            ['gTakyidat', 'Tapuda şerh, ipotek ya da haciz var', ''],
            ['gKamulastirma', 'Yol, park ya da kamu alanına denk geliyor', 'İmar planına göre']] },
        { ad: 'Tapu türü', soru: 'Tapu müstakil mi, hisseli mi?', sec: 'gTapuTuru', yardim: 'tapu' } ] },
    { ad: 'İmar', kart: [
        { ad: 'İmar fonksiyonu', soru: 'İmar planında ne olarak görünüyor?', sec: 'gFonksiyon', yardim: 'fonksiyon' },
        { ad: 'KAKS ve TAKS', soru: 'KAKS ve TAKS kaç?', alt: 'Belediyenin verdiği imar durum belgesinde (çap) yazar.', sayi: [
            ['gKaks', 'KAKS / Emsal', '', 'örn. 1,50', 'oran', 'kaks'],
            ['gTaks', 'TAKS', '', 'örn. 0,30', 'oran', 'taks']] } ] },
    { ad: 'Parsel', kart: [] },
    { ad: 'Mesafe', kart: [
        { ad: 'Mesafeler', soru: 'Yaklaşık kaç metre uzakta?', alt: 'Bildiklerinizi yazın. Boş kalan hesaba katılmaz.', sayi: [] } ] },
    { ad: 'Vergi', kart: [
        { ad: 'Vergi değeri', soru: '2025 emlak vergi değeri kaç?', yardim: 'tavan',
          alt: 'Emlak vergisi tahakkukunda yazar. 2026 değeri bunun üç katını geçemez, tavanı hesaplarız.',
          sayi: [['gVergiDegeri2025', 'Vergi değeri', '(₺)', 'örn. 900.000']] },
        { ad: 'Alış bilgisi', soru: 'Arsa zaten sizinse ne zaman, kaça aldınız?', yardim: 'dak',
          alt: 'Satışta vergi doğup doğmadığını hesaplarız. Almayı düşünüyorsanız boş bırakın.',
          sayi: [['gAlisTarihi', 'Alış tarihi', '', '', 'tarih'],
                 ['gAlisBedeli', 'Alış bedeli', '(₺)', 'örn. 1.200.000'],
                 ['gSatisGiderleri', 'Satış giderleri', '(₺)', 'harç, emlakçı, ilan']],
          onay: [['gBedelsiz', 'Miras ya da bağışla edindim', 'Bedel ödemedim']],
          son: 'Gider yazmazsanız 0 sayılır ve vergi olduğundan yüksek çıkar.' } ] }
];
var SORU_METNI = {
    gYolaCephe: 'İmar yoluna cephesi var mı?', gAltyapi: 'Elektrik, su, kanalizasyon geliyor mu?',
    gKonum: 'Yerleşimin neresinde?', gGeometri: 'Parselin şekli nasıl?', gEgim: 'Arazi düz mü, meyilli mi?',
    gAdaIci: 'Ada içinde nerede duruyor?', gBaki: 'Hangi yöne bakıyor?', gZemin: 'Zemin nasıl?',
    gDeprem: 'Kaçıncı derece deprem bölgesi?', gManzara: 'Manzarası var mı?'
};
var KISA_AD = { gKonum: 'Konum', gAdaIci: 'Ada konumu', gBaki: 'Bakı' };
var PUSULA = ['kuzeybati', 'kuzey', 'kuzeydogu', 'bati', 'duz', 'dogu', 'guneybati', 'guney', 'guneydogu'];

var KARTLAR = [];            /* düz liste: {grup, kart, kutu} */
var simdiki = 0;
var gecilen = {};            /* bu oturumda "bilmiyorum" deyip geçilenler */
var genis = window.matchMedia('(min-width: 1000px)');

/* ---------------------------------------------------------------------
   2. SORU KARTLARI
   ------------------------------------------------------------------- */
function yardim_dugmesi(anahtar, ad) {
    var b = el('button', 'yardim');
    b.type = 'button';
    b.setAttribute('aria-label', ad + ' hakkında bilgi');
    b.appendChild(simge('bilgi'));
    b.onclick = function (e) { e.preventDefault(); yardim_ac(YARDIM[anahtar].baslik, YARDIM[anahtar].metin); };
    return b;
}

/* "Köşe parsel - iki yola cepheli" -> kalın ad + küçük açıklama */
function secenek_icerik(b, ad) {
    var m = duz(ad).match(/^(.+?)(?: - (.+)| \((.+)\))$/);
    var s = el('span', null, m ? m[1] : ad);
    if (m) s.appendChild(el('small', null, m[2] || m[3]));
    b.appendChild(s);
}

function kucuk_cizim(id, deger) {
    var c = null;
    if (!deger) return null;
    if (id === 'gEgim') {                    /* çizgi gerçek eğimde: %60 = 0,60 */
        var y = 26 - 38 * Number(deger) / 100;
        c = '<path d="M3 26H41L41 ' + y.toFixed(1) + 'Z" fill="currentColor" stroke="none" opacity=".3"/><path d="M3 26L41 ' + y.toFixed(1) + '"/>';
    } else if (id === 'gGeometri') {
        c = '<path d="' + { duzgun: 'M8 4h28v20H8z', duzensiz: 'M6 9l14-6 18 7-5 15H11z', dar: 'M17 2h9v24h-9z' }[deger] + '"/>';
    }
    if (!c) return null;
    var k = document.createElement('span');
    k.innerHTML = '<svg class="i cizim" viewBox="0 0 44 28" aria-hidden="true">' + c + '</svg>';
    return k.firstChild;
}

function secim_kutusu(id, degerler) {
    var sel = document.createElement('select');
    sel.id = id; sel.hidden = true; sel.setAttribute('data-alan', '');
    degerler.concat([['', 'Bilmiyorum']]).forEach(function (d) {
        var o = document.createElement('option');
        o.value = d[0]; o.textContent = d[1];
        sel.appendChild(o);
    });
    sel.value = '';
    var kap = el('div', 'secenekler' + (id === 'gBaki' ? ' pusula' : ''));
    kap.appendChild(sel);
    degerler.concat([['', 'Bilmiyorum']]).forEach(function (d) {
        var b = el('button', 'secenek' + (d[0] ? '' : ' bilmem'));
        b.type = 'button'; b.dataset.deger = d[0];
        var c = kucuk_cizim(id, d[0]);
        if (c) b.appendChild(c);
        secenek_icerik(b, d[1]);
        b.onclick = function () {
            sel.value = d[0];
            if (!d[0]) gecilen[id] = true;
            sel.dispatchEvent(new Event('change', { bubbles: true }));
            if (!genis.matches) setTimeout(function () { soru_ilerle(1); }, 150);
        };
        kap.appendChild(b);
    });
    return kap;
}

function onay_satiri(id, ad, alt, hizmet) {
    var l = el('label', 'onay'), i = document.createElement('input'), s = el('span', null, ad);
    i.type = 'checkbox'; i.id = id; i.setAttribute('data-alan', '');
    if (hizmet) i.dataset.hizmet = hizmet;
    l.htmlFor = id;
    if (alt) s.appendChild(el('small', null, alt));
    l.appendChild(i); l.appendChild(s);
    return l;
}

function sayi_alani(a) {      /* [id, ad, birim, örnek, tür, yardım] */
    var l = el('label', 'alan'), e = el('span', 'etiket', a[1]), i = document.createElement('input');
    l.htmlFor = a[0];
    if (a[2]) e.appendChild(el('i', null, a[2]));
    if (a[5]) e.appendChild(yardim_dugmesi(a[5], a[1]));
    i.id = a[0]; i.setAttribute('data-alan', ''); i.autocomplete = 'off';
    if (a[4] === 'tarih') i.type = 'date';
    else {
        i.type = 'text'; i.inputMode = 'decimal'; i.placeholder = a[3];
        if (a[4] === 'oran') i.dataset.tur = 'oran';
    }
    l.appendChild(e); l.appendChild(i);
    return l;
}

function ekrani_kur() {
    function motordan(anahtar) {
        var s = C.DUZELTME[anahtar].secenek;
        return Object.keys(s).map(function (k) { return [k, s[k].ad]; });
    }
    var SECENEK = {
        gBelediye: [['evet', 'Evet, içinde'], ['hayir', 'Hayır, dışında']],
        gTapuTuru: motordan('tapu_turu'), gFonksiyon: motordan('imar_fonksiyon')
    };
    FIZIKI_ALANLAR.forEach(function (a) {
        SECENEK[a.id] = a.duzeltme ? motordan(a.duzeltme)
            : a.secenekler.map(function (s) { return [s.deger, s.ad]; });
        GRUPLAR[2].kart.push({ ad: KISA_AD[a.id] || a.etiket, soru: SORU_METNI[a.id], sec: a.id, yardim: a.yardim });
    });
    SECENEK.gBaki.sort(function (a, b) { return PUSULA.indexOf(a[0]) - PUSULA.indexOf(b[0]); });
    MESAFE_ALANLAR.forEach(function (a) {
        GRUPLAR[3].kart[0].sayi.push([a.id, a.etiket, '(m)', 'örn. 300']);
    });

    var liste = $('soruListe'), sekme = $('grupSekme');
    GRUPLAR.forEach(function (g, gi) {
        var b = el('button', null, g.ad);
        b.type = 'button'; b.setAttribute('role', 'tab');
        b.onclick = function () {
            for (var i = 0; i < KARTLAR.length; i++) if (KARTLAR[i].grup === gi) { soru_goster(i); break; }
            liste.scrollTop = 0;
        };
        sekme.appendChild(b);

        g.kart.forEach(function (k, ki) {
            var d = el('div', 'soru'), ust = el('div', 'soru-ad'), h = el('h2', null, k.soru);
            h.tabIndex = -1;
            ust.appendChild(h);
            if (k.yardim) ust.appendChild(yardim_dugmesi(k.yardim, k.ad));
            d.appendChild(ust);
            if (k.alt) d.appendChild(el('p', 'soru-alt', k.alt));
            if (gi === 0) {                   /* vasıf, cevaplar değiştikçe canlı */
                var v = el('div', 'vasif-kutu'); v.hidden = true;
                if (ki !== 1) d.appendChild(v);
            }
            if (k.sayi) {
                var a = el('div', 'alanlar');
                k.sayi.forEach(function (s) { a.appendChild(sayi_alani(s)); });
                d.appendChild(a);
            }
            if (k.son) d.appendChild(el('p', 'soru-alt', k.son));
            if (k.sec) d.appendChild(secim_kutusu(k.sec, SECENEK[k.sec]));
            if (k.hizmet || k.onay) {
                var o = el('div', 'secenekler');
                if (k.hizmet) C.BELEDIYE_HIZMETLERI.forEach(function (x) {
                    o.appendChild(onay_satiri('hizmet-' + x, C.HIZMET_ADI[x], '', x));
                });
                (k.onay || []).forEach(function (x) { o.appendChild(onay_satiri(x[0], x[1], x[2])); });
                d.appendChild(o);
            }
            liste.appendChild(d);
            KARTLAR.push({ grup: gi, kart: k, kutu: d });
        });
    });
    $('emsalMetin').innerHTML = YARDIM.emsal.metin;
}

function kart_dolu(k) {
    return Array.prototype.some.call(k.kutu.querySelectorAll('[data-alan]'), function (e) {
        return e.type === 'checkbox' ? e.checked : e.value !== '';
    });
}
function kart_kimlik(k) { return k.kart.sec || k.kart.ad; }
function siradaki_kart() {
    for (var i = 0; i < KARTLAR.length; i++) {
        if (!kart_dolu(KARTLAR[i]) && !gecilen[kart_kimlik(KARTLAR[i])]) return i;
    }
    return -1;
}

function soru_goster(i, geriden) {
    simdiki = i;
    var g = KARTLAR[i].grup;
    KARTLAR.forEach(function (k, j) {
        k.kutu.classList.toggle('simdi', j === i);
        k.kutu.classList.toggle('geriden', !!geriden);
        k.kutu.classList.toggle('grupta', k.grup === g);
    });
    Array.prototype.forEach.call($('grupSekme').children, function (b, j) {
        var secili = j === g, yeni = secili && b.getAttribute('aria-selected') !== 'true';
        b.setAttribute('aria-selected', secili ? 'true' : 'false');
        if (yeni) b.scrollIntoView({ block: 'nearest', inline: 'nearest' });     /* büyük yazıda sekme şeridi kayar */
    });
    if (!genis.matches) {        /* boşlukta kroki: cevap verdikçe çizim değişir */
        var kap = KARTLAR[i].kutu, sec = kap.querySelector('.secenekler'), kr = $('soruKroki');
        if (sec && !KARTLAR[i].kart.sayi) { kap.insertBefore(kr, sec); kr.hidden = false; if (kr.clientHeight < 90) kr.hidden = true; }
        else kr.hidden = true;
    }
    $('soruSayac').textContent = (i + 1) + ' / ' + KARTLAR.length;
    $('soruIleri').textContent = i === KARTLAR.length - 1 ? 'Raporu gör' : 'Sonraki';
}

function soru_ac(i, alanKimligi) {
    soru_goster(i);
    var k = KARTLAR[i].kutu;
    if (genis.matches) {
        k.scrollIntoView({ block: 'nearest' });
        k.classList.add('vurgulu');
        setTimeout(function () { k.classList.remove('vurgulu'); }, 1800);
    } else {
        $('sSoru').classList.add('acik');
        soru_goster(i);
        gecmise_yaz();
    }
    $('soruListe').scrollTop = genis.matches ? $('soruListe').scrollTop : 0;
    var o = alanKimligi && $(alanKimligi);
    if (!o || o.hidden) o = k.querySelector('h2');
    try { o.focus({ preventScroll: true }); } catch (e) {}
}
function soru_kapat() { $('sSoru').classList.remove('acik'); $('asilBtn').focus({ preventScroll: true }); }
function soru_ilerle(yon) {
    if (yon > 0 && !kart_dolu(KARTLAR[simdiki])) gecilen[kart_kimlik(KARTLAR[simdiki])] = true;
    var i = simdiki + yon;
    if (i < 0) { soru_kapat(); return; }
    if (i >= KARTLAR.length) { ozet_ciz(girdi_topla()); soru_kapat(); sekme_ac('sRapor'); return; }
    soru_goster(i, yon < 0);
    $('soruListe').scrollTop = 0;
    KARTLAR[i].kutu.querySelector('h2').focus({ preventScroll: true });
    ozet_ciz(girdi_topla());
}
function alana_git(id) {
    var o = $(id), i;
    for (i = 0; i < KARTLAR.length; i++) if (o && KARTLAR[i].kutu.contains(o)) { soru_ac(i, id); return; }
    sekme_ac('sParsel');
    if (o) o.focus();
}

/* ---------------------------------------------------------------------
   3. RAKAM YAZIMI: 1.234,56 yazarken bozulmaz, imleç yerinde kalır
   ------------------------------------------------------------------- */
function bicimle(d) {
    var s = yaz_tr(d, 10);
    /* "620,125" çekirdekte binlik okunur; sona 0 eklenince ondalık kalır. */
    if (s.indexOf(',') > 0 && C.sayi_oku(s) !== d) s += '0';
    return s;
}
function grupla(t) { return t.replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }

function rakam_yaz(e) {
    var a = e.target;
    if (!a.matches || !a.matches('input[inputmode]')) return;
    var ham = a.value, tur = e.inputType || '', imlec = a.selectionStart;
    if (a.dataset.tur === 'oran') {
        if (ham.indexOf('.') >= 0 && ham.indexOf(',') < 0) {
            a.value = ham.replace('.', ',');
            a.setSelectionRange(imlec, imlec);
        }
        return;
    }
    if (!/^(insert(Text|CompositionText)|delete)/.test(tur) || (tur === 'insertText' && e.data && e.data.length > 1)) {   /* yapıştırma, tamamlama */
        var d = C.sayi_oku(ham);
        if (d !== null && d >= 0) a.value = bicimle(d);
        a._duz = a.value.split('.').join('');
        return;
    }
    if (/^insert/.test(tur) && e.data === '.') {                   /* noktalı tuş takımı: ondalık niyeti */
        var bas = ham.slice(0, imlec - 1), son = ham.slice(imlec);
        if ((bas + son).indexOf(',') < 0) ham = bas + ',' + son;
        else { ham = bas + son; imlec--; }
    }
    if (/[^\d.,]/.test(ham)) { a._duz = null; return; }            /* harf: uyarı görünsün, düzeltme yok */
    var sol = ham.slice(0, imlec).split('.').join('').length;
    var duzMetin = ham.split('.').join('');
    if (duzMetin === a._duz) {                                     /* yalnız bizim nokta silindi */
        if (tur === 'deleteContentBackward' && sol > 0) { duzMetin = duzMetin.slice(0, sol - 1) + duzMetin.slice(sol); sol--; }
        else if (tur === 'deleteContentForward') duzMetin = duzMetin.slice(0, sol) + duzMetin.slice(sol + 1);
    }
    var v = duzMetin.indexOf(','), tam = v < 0 ? duzMetin : duzMetin.slice(0, v);
    var kes = v < 0 ? null : duzMetin.slice(v + 1).split(',').join('');
    /* "2,800" çekirdekte 2800'dür: ekranda da hemen 2.800 olsun, ikisi ayrışmasın. */
    if (kes !== null && kes.length === 3 && /^[1-9]\d{0,2}$/.test(tam)) {
        if (sol > tam.length) sol--;
        tam += kes; kes = null;
    }
    var sifir = (tam.match(/^0+(?=\d)/) || [''])[0].length;
    if (sifir) { tam = tam.slice(sifir); sol = Math.max(0, sol - sifir); }
    a._duz = tam + (kes === null ? '' : ',' + kes);
    var yeni = grupla(tam) + (kes === null ? '' : ',' + kes), p = 0, n = 0;
    while (n < sol && p < yeni.length) { if (yeni.charAt(p) !== '.') n++; p++; }
    if (a.value !== yeni) a.value = yeni;
    a.setSelectionRange(p, p);
}
function rakam_bitir(a) {
    if (!a.matches || !a.matches('input[inputmode]')) return;
    var s = a.value.replace(/,\s*$/, ''), oran = a.dataset.tur === 'oran';
    var d = C.sayi_oku(s, oran ? 'oran' : null);
    if (d === null || d < 0) return;
    a.value = oran ? s.trim().replace('.', ',') : bicimle(d);
    a._duz = a.value.split('.').join('');
}
function rakamlari_bitir() { Array.prototype.forEach.call(document.querySelectorAll('input[inputmode]'), rakam_bitir); }

/* ---------------------------------------------------------------------
   4. GİRDİ TOPLAMA (eski sürümle birebir aynı)
   ------------------------------------------------------------------- */
function girdi_topla() {
    var g = {};

    /* Eksi ya da sifir alan ve fiyat YAZILMAMIS sayilir: motor eksi alanda
       toplam uretmez, ozet kutusu orada takiliyordu (29.12.2026). */
    var _arti = function (x) { return x > 0 ? x : null; };
    g.alan = _arti(sayi($('gAlan').value));
    g.emsal_birim_fiyat = _arti(sayi($('gEmsalFiyat').value));
    /* Emsal fiyat RESMI TABAN degerden mi geldi? Rapor bunu yazmali. */
    g.emsal_koken = $('gEmsalFiyat').dataset.koken || null;

    /* YASAL TAVAN icin gereken TEK sayi (EVK gecici md. 23). Bos ise
       undefined kalir; motor "olculemedi" der, hicbir sey sinirlanmaz. */
    g.vergi_degeri_2025 = sayi($('gVergiDegeri2025').value);

    /* DEGER ARTIS KAZANCI — hepsi istege bagli. Bos birakilirsa hesap
       yapilmaz, sadece 5 yil kurali anlatilir. */
    g.alis_tarihi = $('gAlisTarihi').value || null;
    g.alis_bedeli = sayi($('gAlisBedeli').value);
    g.bedelsiz_iktisap = $('gBedelsiz').checked;
    g.satis_giderleri = sayi($('gSatisGiderleri').value);

    /* UC HAL: bos secenek = CEVAPLANMADI (undefined). Onay kutusu
       ucuncu hali tasiyamadigi icin liste yapildi -- isaretsiz kutu
       "hayir" sayiliyor ve cevaplanmamis soru %78 deger kaybina yol
       aciyordu (29.08.2026 olcumu). */
    var _bel = $('gBelediye').value;
    g.belediye_icinde = _bel === 'evet' ? true : _bel === 'hayir' ? false : undefined;
    g.imar_plani_var = $('gImarPlani').checked;
    g.takyidat_var = $('gTakyidat').checked;
    g.kamulastirma_riski = $('gKamulastirma').checked;

    g.hizmetler = {};
    document.querySelectorAll('[data-hizmet]').forEach(function (i) {
        if (i.checked) g.hizmetler[i.dataset.hizmet] = true;
    });

    g.tapu_turu = $('gTapuTuru').value || undefined;
    g.imar_fonksiyon = $('gFonksiyon').value || undefined;
    g.yola_cephe = $('gYolaCephe').value || undefined;
    g.altyapi = $('gAltyapi').value || undefined;
    g.konum = $('gKonum').value || undefined;
    g.geometri = $('gGeometri').value || undefined;

    /* Eğim tek soruyla iki motoru birden besler. */
    var egimDeger = $('gEgim').value;
    if (egimDeger) {
        g.egim_yuzde = Number(egimDeger);
        var esles = EGIM_SECENEK.filter(function (s) { return s.deger === egimDeger; })[0];
        if (esles) g.egim = esles.kategori;
    }

    g.ada_ici_konum = $('gAdaIci').value || undefined;
    g.baki = $('gBaki').value || undefined;
    g.zemin = $('gZemin').value || undefined;
    var dep = $('gDeprem').value;
    if (dep) g.deprem_bolgesi = Number(dep);
    var manz = $('gManzara').value;
    if (manz) g.manzara = (manz === 'var');

    MESAFE_ALANLAR.forEach(function (a) {
        var v = sayi($(a.id).value);
        if (v !== null) g[a.anahtar] = v;
    });

    /* TAKS ve KAKS ORAN alanidir: "1,500" burada 1,5 demektir, 1500 degil.
       Ayni dizi fiyat alaninda 1500 TL demek — bu yuzden tur bildiriliyor. */
    g.taks = C.sayi_oku($('gTaks').value, 'oran');
    g.kaks = C.sayi_oku($('gKaks').value, 'oran');

    /* Nominal modül parsel şeklini `sekil` adıyla bekliyor. */
    if (g.geometri) {
        g.sekil = (g.geometri === 'duzgun') ? 'dortgen'
                : (g.geometri === 'duzensiz') ? 'cokgen' : 'ucgen';
    }

    /* Hukuki vasfı kullanıcıya ayrıca sormuyoruz — belediye/plan/hizmet
       cevaplarından Yargıtay ölçütüyle ZATEN çıkıyor. Değer motoruna da
       oradan besliyoruz ki "vasıf bilinmiyor" diye bant boşuna genişlemesin. */
    /* HER ZAMAN hesapla. Once "belediye kutusu isaretliyse" sartina baglıydi
       ve koy tarlasi senaryosunda su celiski cikti: rapor ustte "ARAZI" yazip
       altta "hukuki vasif bilgisi eksik" diyordu. Ayni raporda hem biliyor
       hem bilmiyordu. Kutunun BOS olmasi da bir bilgidir (belediye disinda). */
    /* Vasif BILINMIYORSA nitelik ATANMAZ. Boylece motorun kendi
       duzenegi devreye girer: bilinmeyen faktor `eksik`e duser,
       duzeltme atlanir, bant genisler ve kullaniciya "bu soruyu
       cevaplarsan aralik daralir" denir. Uydurma bir carpan
       koymaktan iyidir. */
    var _vasif = C.vasif_belirle(g);
    if (_vasif.kod !== 'bilinmiyor') g.nitelik = _vasif.kod;

    return g;
}

/* Bilgi kapsamı: kullanıcı ne kadar doldurdu? Kesinlik taklidine karşı
   en basit araç — kullanıcı eksiğini GÖRÜR. */
var KAPSAM_ALANLARI = [
    'alan', 'emsal_birim_fiyat', 'tapu_turu', 'imar_fonksiyon', 'yola_cephe',
    'altyapi', 'konum', 'geometri', 'egim_yuzde', 'ada_ici_konum', 'baki',
    'zemin', 'deprem_bolgesi', 'manzara', 'taks', 'kaks',
    'ana_cadde_m', 'merkez_m', 'egitim_m', 'yesil_alan_m', 'saglik_m'
];

function kapsam_hesapla(g) {
    var dolu = 0;
    KAPSAM_ALANLARI.forEach(function (k) {
        var v = g[k];
        if (v !== undefined && v !== null && v !== '') dolu++;
    });
    /* Belediye hizmetleri tek bir kalem sayılır. */
    var toplam = KAPSAM_ALANLARI.length + 1;
    if (Object.keys(g.hizmetler || {}).length > 0) dolu++;
    return Math.round(dolu / toplam * 100);
}

/* ---------------------------------------------------------------------
   5. CANLI ÖZET
   ------------------------------------------------------------------- */
var olculen = null;          /* haritadan "Alanı kullan": {koseler, dogruluk, alan} */

function analiz(g) { return g.alan && g.emsal_birim_fiyat ? C.deger_analizi(emsal_kur(g), g) : null; }

function guncelle() {
    var g = girdi_topla();
    dugmeleri_isaretle();
    vasif_goster(g);
    ozet_ciz(g);
    if (genis.matches || document.body.dataset.ekran !== 'sParsel') rapor_yenile();
}
var raporBekle = 0;
function rapor_yenile() { clearTimeout(raporBekle); raporBekle = setTimeout(function () { rapor_ciz(); }, 120); }

function dugmeleri_isaretle() {
    Array.prototype.forEach.call(document.querySelectorAll('.secenekler > select'), function (s) {
        Array.prototype.forEach.call(s.parentNode.querySelectorAll('.secenek'), function (b) {
            var bos = b.dataset.deger === '';
            b.setAttribute('aria-pressed', (s.value === b.dataset.deger && (!bos || !!gecilen[s.id])) ? 'true' : 'false');
        });
    });
}

function vasif_goster(g) {
    var gizli = g.belediye_icinde === undefined && Object.keys(g.hizmetler || {}).length === 0;
    var v = C.vasif_belirle(g);
    Array.prototype.forEach.call(document.querySelectorAll('#soruListe .vasif-kutu'), function (k) {
        k.hidden = gizli;
        k.className = 'vasif-kutu ' + (v.kod === 'arsa' ? 'arsa' : v.kod === 'arazi' ? 'arazi' : '');
        k.innerHTML = '';
        k.appendChild(el('p', 'vasif-sonuc', 'Hukuken: ' + v.sonuc));
        k.appendChild(el('p', null, duz(v.gerekce)));
    });
}

function olcek(b) {
    var o = el('span', 'olcek'), i = el('i'), u = el('u');
    i.style.left = (b.ust > 0 ? b.alt / b.ust * 100 : 0) + '%';
    u.style.left = (b.ust > 0 ? b.orta / b.ust * 100 : 0) + '%';
    o.appendChild(i); o.appendChild(u);
    return o;
}
function uclar(an) {
    var s = el('span', 'uclar');
    s.appendChild(el('b', null, tl(an.birim_fiyat.alt)));
    s.appendChild(el('span', null, '±' + yuzde(an.bant_yuzde)));
    s.appendChild(el('b', null, tl(an.birim_fiyat.ust)));
    return s;
}

function ozet_ciz(g) {
    var o = $('ozet'), an = analiz(g), y = kapsam_hesapla(g), sira = siradaki_kart();
    o.innerHTML = '';
    o.hidden = !g.alan;
    $('kapsamKutu').hidden = !g.alan;
    $('krokiHarita').hidden = !g.alan || !!g.emsal_birim_fiyat;
    $('fiyatYok').hidden = !!g.emsal_birim_fiyat;
    $('bosNot').hidden = !!(g.alan && g.emsal_birim_fiyat);
    $('bosNot').textContent = g.alan ? 'Metrekare fiyatını yazınca değer aralığı çıkar. Tuzakları şimdiden kontrol edebilirsiniz.'
        : 'Alanı ve çevrede konuşulan metrekare fiyatını yazın. İmar, yol ve tapu risklerine birlikte bakalım.';
    kroki_ciz($('kroki'), g, kroki_koseleri(g));
    if (!genis.matches) kroki_ciz($('soruKroki').firstElementChild, g, kroki_koseleri(g));

    var canli = '';
    if (g.alan) {
        /* ENGEL, SAYIDAN ÖNCE. Kritik yoksa cevaplanmış uyarıların sayısı. */
        var r = C.risk_tara(g), krt = r.bulgular.filter(function (b) { return b.seviye === 'kritik'; });
        if (krt.length || (r.uyari_sayisi && r.vasif.kod !== 'bilinmiyor')) {
            var e = el('span', 'ozet-engel' + (krt.length ? '' : ' uyari'));
            e.appendChild(simge(krt.length ? 'kritik' : 'uyari'));
            e.appendChild(el('span', null, krt.length
                ? krt.length + ' kritik engel: ' + krt.map(function (b) { return duz(b.baslik).replace('Bu taşınmaz hukuken ARSA değil, ARAZİ', 'Arsa değil, arazi'); }).join(', ')
                : r.uyari_sayisi + ' uyarı var'));
            o.appendChild(e);
        }
        if (an && !an.hata) {
            if (an.aralik_kapsamiyor) {
                o.appendChild(el('span', 'ozet-top', 'Tek bir aralık verilemiyor'));
                o.appendChild(el('span', 'ince', 'İki yöntem çok farklı sonuç verdi. İkisi de raporda.'));
                canli = 'Tek aralık yok';
            } else {
                var ust = el('span', 'ozet-ust'), b = el('span', 'buyuk', tl(an.birim_fiyat.orta)), t = el('span', 'ozet-top', tl(an.toplam_deger.orta));
                b.appendChild(el('small', null, '/m²'));
                t.insertBefore(el('small', null, 'Toplam '), t.firstChild);
                ust.appendChild(b); ust.appendChild(t);
                o.appendChild(ust);
                o.appendChild(olcek(an.birim_fiyat));
                o.appendChild(uclar(an));
                canli = tl(an.birim_fiyat.orta) + ' ±' + yuzde(an.bant_yuzde);
            }
            o.appendChild(el('span', 'ince', 'Yazdığınız fiyata göre'));
        } else if (an && an.hata) {
            o.appendChild(el('span', 'ince', duz(an.hata)));
        }
        o.hidden = !o.firstChild;
    }
    $('soruCanli').textContent = canli;

    $('kapsamYuzde').textContent = yuzde(y) + ' dolu';
    $('kapsamDolgu').style.transform = 'scaleX(' + y / 100 + ')';
    $('kapsamNot').textContent = y < 35 ? 'Az bilgi var, aralık geniş' : y < 70 ? 'Doldurdukça aralık daralır' : 'Bilgi iyi, aralık daraldı';

    $('ikincilBtn').textContent = g.alan ? 'Kaydet' : 'Örnek gör';
    $('ikincilBtn').onclick = g.alan ? kaydet_ac : ornek_goster;
    var a = $('asilBtn');
    if (!g.alan) { a.textContent = 'Haritadan ölç'; a.onclick = harita_ac; }
    else if (genis.matches || sira < 0) {
        a.textContent = sira < 0 ? 'Raporu gör' : 'Sıradaki: ' + KARTLAR[sira].kart.ad;
        a.onclick = sira < 0 ? function () { sekme_ac('sRapor'); } : function () { soru_ac(sira); };
    } else {
        a.textContent = 'Sıradaki: ' + KARTLAR[sira].kart.ad;
        a.onclick = function () { soru_ac(sira); };
    }
}

/* KROKİ: cevapların çizimi. Zemin rengi imar planı gösterimidir (konut sarı,
   ticaret kırmızı, sanayi mor, turizm turuncu, yeşil alan yeşil); taban
   izi TAKS oranındadır; eş yükselti çizgisi eğimle sıklaşır. */
var PLAN_RENK = { konut: '#f3d95a', ticari: '#e8806f', turizm: '#f2ab5e', sanayi: '#b79dd6', tarim: '#c3d99b', kamu: '#84c184' };
var SEKIL = {
    duzgun: [[110, 38], [250, 38], [250, 116], [110, 116]],
    duzensiz: [[104, 54], [172, 32], [258, 46], [242, 116], [118, 116]],
    dar: [[152, 26], [208, 26], [208, 116], [152, 116]]
};
var krokiNo = 0;
function kroki_koseleri(g) {
    if (olculen && g.alan === olculen.alan) return olculen.koseler;
    var k = acik_kayit();
    return k && C.kayit_koseleri_saglam(k) && k.girdi && Math.round(k.girdi.alan * 100) === Math.round(g.alan * 100) ? k.koseler : null;
}
function kroki_ciz(svg, g, koseler, mini) {
    var p = SEKIL[g.geometri] || SEKIL.duzgun, yol = g.yola_cephe, s = '', id = 'kr' + (++krokiNo);
    if (koseler) {               /* gerçek köşeler: kuzey yukarı, orantılı */
        var o = Math.cos(koseler[0].lat * Math.PI / 180);
        var x = koseler.map(function (k) { return k.lng * o; }), y = koseler.map(function (k) { return -k.lat; });
        var x0 = Math.min.apply(0, x), y0 = Math.min.apply(0, y), w = Math.max.apply(0, x) - x0, h = Math.max.apply(0, y) - y0;
        var q = Math.min(170 / (w || 1e-9), 84 / (h || 1e-9));
        p = x.map(function (v, i) { return [180 + (v - x0 - w / 2) * q, 76 + (y[i] - y0 - h / 2) * q]; });
    } else if (yol === 'yok') p = p.map(function (n) { return [n[0], n[1] - 12]; });
    var nokta = p.map(function (n) { return n[0].toFixed(1) + ',' + n[1].toFixed(1); }).join(' ');
    if (!koseler && !mini) {
        s += '<g stroke="var(--arazi-cizgi)" stroke-width="1.5" fill="none"><path d="M-200 38H560M20 38V116M-70 38V116M320 38V116M420 38V116M64 -40V38M196 -40V38M300 -40V38"/></g>';
        s += yol === 'yok' ? '<path d="M-200 116H560" stroke="var(--arazi-cizgi)" stroke-width="1.500"/>'
            : '<path d="M-200 118H560V190H-200z" fill="var(--' + (yol === 'kadastro' ? 'toprak' : 'yol') + ')"' + (yol ? '' : ' opacity=".35"') + '/>' +
              (yol && yol !== 'kadastro' ? '<path d="M-200 136H560" stroke="#fff" stroke-width="2.500" stroke-dasharray="14 10"/>' : '');
        if (yol === 'kose') s += '<path d="M252 -40h30V118h-30z" fill="var(--yol)"/><path d="M267 -40V118" stroke="#fff" stroke-width="2" stroke-dasharray="12 9"/>';
    }
    var renk = PLAN_RENK[g.imar_fonksiyon];
    s += '<clipPath id="' + id + '"><polygon points="' + nokta + '"/></clipPath>';
    s += '<polygon points="' + nokta + '" fill="' + (renk || 'var(--zemin)') + '"/>';
    var cizgi = Math.round((g.egim_yuzde || 0) / 7), i;
    if (cizgi > 0 && !mini) {
        s += '<g clip-path="url(#' + id + ')" fill="none" stroke="#7a4a22" stroke-width="1.300" opacity=".65">';
        for (i = 0; i < cizgi; i++) { var yy = 30 + (i + .5) * 92 / cizgi; s += '<path d="M90 ' + yy + 'q45 -14 90 0t90 0"/>'; }
        s += '</g>';
    }
    if (g.taks > 0 && g.taks <= 1 && !mini) {
        var mx = 0, my = 0, t = Math.sqrt(g.taks);
        p.forEach(function (n) { mx += n[0] / p.length; my += n[1] / p.length; });
        s += '<polygon points="' + p.map(function (n) { return (mx + (n[0] - mx) * t).toFixed(1) + ',' + (my + (n[1] - my) * t).toFixed(1); }).join(' ') +
             '" fill="#211713" fill-opacity=".16" stroke="#211713" stroke-width="1.500" stroke-dasharray="5 3"/>';
    }
    s += '<polygon points="' + nokta + '" fill="none" stroke="var(--vurgu)" stroke-width="' + (mini ? 5 : 3) + '" stroke-linejoin="round"' + (g.geometri || koseler || mini ? '' : ' stroke-dasharray="9 6"') + '/>';
    if (!mini) {
        p.forEach(function (n) { s += '<circle cx="' + n[0].toFixed(1) + '" cy="' + n[1].toFixed(1) + '" r="4" fill="var(--zemin)" stroke="var(--vurgu)" stroke-width="2.500"/>'; });
        if (g.alan) {
            var yazi = m2(Math.round(g.alan)), kutu = { x: 0, y: 0 };
            p.forEach(function (n) { kutu.x += n[0] / p.length; kutu.y += n[1] / p.length; });
            s += '<text x="' + kutu.x.toFixed(1) + '" y="' + (kutu.y + 6).toFixed(1) + '" text-anchor="middle" font-size="' + (g.geometri === 'dar' && !koseler ? 13 : 18) + '" font-weight="700" fill="' + (renk ? '#211713' : 'var(--yazi)') + '" stroke="' + (renk || 'var(--zemin)') + '" stroke-width="4" paint-order="stroke">' + yazi + '</text>';
        }
        svg.setAttribute('aria-label', koseler ? 'Haritada ölçtüğünüz arsanın çizimi' : 'Arsanın temsilî çizimi');
        $('krokiNot').textContent = koseler ? 'Ölçtüğünüz köşeler' : 'Temsilî';
    }
    svg.innerHTML = s;
}

/* ---------------------------------------------------------------------
   6. RAPOR
   ------------------------------------------------------------------- */
var ALAN_ESLEME = {
    nitelik: 'gBelediye', imar_fonksiyon: 'gFonksiyon', kaks: 'gKaks', yola_cephe: 'gYolaCephe', altyapi: 'gAltyapi',
    konum: 'gKonum', tapu_turu: 'gTapuTuru', egim: 'gEgim', geometri: 'gGeometri'
};

function kart(baslik) {
    var k = el('div', 'kart-blok');
    if (baslik) k.appendChild(el('h2', null, baslik));
    return k;
}
function satir_ekle(kap, ad, deger, sinif) {
    var s = el('div', 'satir');
    s.appendChild(el('span', 'ad', ad));
    s.appendChild(el('span', 'deger' + (sinif ? ' ' + sinif : ''), deger));
    kap.appendChild(s);
    return s;
}
/* Uzun açıklama bir dokunuş geride; kâğıtta hepsi açılır. */
function ayrinti(kap, baslik, metinler) {
    var d = el('details', 'ayrinti');
    d.appendChild(el('summary', null, baslik));
    metinler.forEach(function (m) { if (m) d.appendChild(el('p', null, duz(m))); });
    kap.appendChild(d);
    return d;
}

function engel_bandi(r) {
    var kritikler = r.bulgular.filter(function (b) { return b.seviye === 'kritik'; });
    var d = el('div', 'engel-bandi'), b = el('p', 'engel-baslik');
    b.appendChild(simge('kritik'));
    b.appendChild(document.createTextNode(kritikler.length === 1 ? 'Bu parselde kritik bir engel var'
        : 'Bu parselde ' + kritikler.length + ' kritik engel var'));
    d.appendChild(b);
    var liste = el('ul', 'engel-liste');
    kritikler.forEach(function (b) { liste.appendChild(el('li', null, duz(b.baslik))); });
    d.appendChild(liste);
    d.appendChild(el('p', 'engel-not',
        'Aşağıdaki değer, bu engeller giderilebilirse geçerlidir. Giderilemezse parsel bu fiyata alıcı bulmayabilir.'));
    return d;
}

/* Uc soru cevaplansa bant ne olurdu? Emsalle AYNI cevap varsayilir:
   oran 1 olur, katsayi belirsizligi bulasmaz -- yani bu, cevaplamanin
   getirebilecegi EN IYI durum. Kullaniciya "en az bu kadar" diyoruz. */
function bant_ne_olurdu(emsal, hedef, anahtarlar) {
    var deneme = {};
    Object.keys(hedef).forEach(function (a) { deneme[a] = hedef[a]; });
    anahtarlar.forEach(function (a) {
        if (deneme[a] === undefined && emsal[a] !== undefined) deneme[a] = emsal[a];
    });
    var an = C.deger_analizi(emsal, deneme);
    return an && !an.hata ? an.bant_yuzde : null;
}

function daraltan_sorular(an, emsal, g) {
    var eksik = (an.carpan && an.carpan.eksik_bilgi) || [];
    if (!eksik.length) return null;
    var sirali = eksik.map(function (e) {
        return { anahtar: e.anahtar, ad: e.ad, soru: e.soru, etki: C.etki_araligi(e.anahtar) || 1 };
    }).sort(function (a, b) { return b.etki - a.etki; });
    var ilk3 = sirali.slice(0, 3);
    var hepsi = bant_ne_olurdu(emsal, g, sirali.map(function (x) { return x.anahtar; }));

    var d = el('div', 'daraltan');
    d.appendChild(el('div', 'alt-baslik', 'Aralığı daraltın'));
    d.appendChild(el('p', 'daraltan-not', hepsi !== null && hepsi < an.bant_yuzde
        ? 'Eksik ' + eksik.length + ' cevabı da verirseniz aralık ±\u2060' + yuzde(an.bant_yuzde) + ' yerine ±\u2060' + yuzde(hepsi) + ' olur. Fiyatı en çok bunlar değiştirir:'
        : 'Fiyatı en çok bunlar değiştirir:'));
    ilk3.forEach(function (x) {
        var b = el('button', 'daraltan-git'), s = el('span', null, x.ad);
        b.type = 'button';
        s.appendChild(el('small', null, x.soru));
        b.appendChild(s);
        if (x.etki > 1.05) b.appendChild(el('span', 'daraltan-etki', ondalik(x.etki) + ' kata kadar'));
        b.appendChild(simge('ileri'));
        b.onclick = function () { alana_git(ALAN_ESLEME[x.anahtar]); };
        d.appendChild(b);
    });
    return d;
}

function deger_karti(an, g, ek_kutu) {
    var k = kart('Değer tahmini');
    if (an.hata) { k.appendChild(el('p', 'alt-not', duz(an.hata))); return k; }

    if (an.aralik_kapsamiyor) {      /* kendi tahminlerini kapsamayan aralık gösterilmez */
        var uy = el('div', 'bant aralik-yok');
        uy.appendChild(el('div', 'orta', 'Tek bir aralık veremiyoruz'));
        uy.appendChild(el('p', 'alt-not', duz(an.aralik_sebep)));
        k.appendChild(uy);
    } else {
        var b = el('div', 'bant'), or = el('div', 'orta buyuk', tl(an.birim_fiyat.orta)), ar = el('div', 'aralik');
        or.appendChild(el('small', null, '/m²'));
        b.appendChild(or);
        b.appendChild(olcek(an.birim_fiyat));
        ar.innerHTML = '<b>' + tl(an.birim_fiyat.alt) + '</b> ile <b>' + tl(an.birim_fiyat.ust) + '</b> arasında (±' + yuzde(an.bant_yuzde) + ')';
        b.appendChild(ar);
        k.appendChild(b);
    }

    if (an.toplam_deger && an.aralik_kapsamiyor) {
        if (an.yontemler.carpan !== null) satir_ekle(k, m2(g.alan) + ' · emsal düzeltme', tl(Math.round(an.yontemler.carpan * an.alan)));
        if (an.yontemler.nominal !== null) satir_ekle(k, m2(g.alan) + ' · nominal puanlama', tl(Math.round(an.yontemler.nominal * an.alan)));
    } else if (an.toplam_deger) {
        satir_ekle(k, m2(g.alan) + ' için toplam', tl(an.toplam_deger.orta)).classList.add('asil');
    }

    /* Taban değer emsal diye yazıldıysa rapor da söyler. */
    if (g.emsal_koken === 'rayic') {
        k.appendChild(el('p', 'alt-not vurgulu',
            'Dikkat: yazdığınız fiyat belediyenin emlak vergisine esas ASGARİ (taban) değeridir, piyasa fiyatı değildir. ' +
            'Gerçek satış fiyatları genellikle bunun ÜSTÜNDEDİR. Aralığın alt ucu taban değerin de altına iner; ' +
            'bunu pazarlık hedefi saymayın. Piyasa fiyatını biliyorsanız onu yazın.'));
    }

    if (ek_kutu) k.appendChild(ek_kutu);

    var etkili = ((an.carpan && an.carpan.duzeltmeler) || []).filter(function (d) { return d.etki_yuzde !== 0; });
    if (etkili.length) {
        k.appendChild(el('div', 'alt-baslik', 'Farkı yaratanlar'));
        etkili.sort(function (a, b) { return Math.abs(b.etki_yuzde) - Math.abs(a.etki_yuzde); });
        etkili.forEach(function (d) {
            var s = satir_ekle(k, d.ad, yuzde(d.etki_yuzde, true), d.etki_yuzde > 0 ? 'artis' : 'azalis');
            var kisa = { mevzuat: 'mevzuat', olculdu: 'ölçüldü', kalibre: 'kalibre', baslangic: 'tahmin' }[d.guven];
            if (kisa) {
                var e = el('span', 'etiket-kucuk ' + d.guven, kisa);
                e.title = duz(d.guven_etiket + (d.kaynak ? ' — ' + d.kaynak : ''));
                s.querySelector('.ad').appendChild(e);
            }
        });
    }

    var d2 = ayrinti(k, 'Nasıl hesaplandı?', []);
    if (an.yontem_sayisi === 2) {
        satir_ekle(d2, 'Yöntem 1, emsal düzeltme', tl(an.yontemler.carpan) + '/m²');
        satir_ekle(d2, 'Yöntem 2, nominal puanlama', tl(an.yontemler.nominal) + '/m²');
        satir_ekle(d2, 'İki yöntem arası fark', yuzde(an.ayrisma_yuzde));
        d2.appendChild(el('p', null, 'İkinci yöntemin ağırlıkları 87 yapısız arsa parselinden türetildi (Çanakkale Merkez, ' +
            'Esenler Mahallesi, 15 SPK lisanslı uzman). Başka bölgeler için yayımlanmış setler de hesaba katılır; aralarındaki ' +
            'fark tipik olarak %4-6, en fazla %18’dir ve yukarıdaki aralığın içinde kalır.'));
    }
    if (an.carpan && an.carpan.eksik_bilgi && an.carpan.eksik_bilgi.length) {
        d2.appendChild(el('p', null, 'Şu bilgiler eksik olduğu için aralık genişledi: ' +
            an.carpan.eksik_bilgi.map(function (e) { return e.ad; }).join(', ') + '.'));
    }
    d2.appendChild(el('p', null, 'Yazdığınız fiyat “standart iyi parsel” fiyatı kabul edildi: imar yoluna cepheli, altyapısı tam, ' +
        'müstakil tapulu, düz. Fiyatınız böyle bir parsele aitse sonuç daha isabetli olur.'));
    d2.appendChild(el('p', null, duz(an.guven_notu)));
    return k;
}

function risk_karti(r) {
    var parca = [];
    if (r.kritik_sayisi) parca.push(r.kritik_sayisi + ' kritik');
    if (r.uyari_sayisi) parca.push(r.uyari_sayisi + ' uyarı');
    if (r.bilgi_sayisi) parca.push(r.bilgi_sayisi + ' bilgi');
    var k = kart('Riskler' + (parca.length ? ': ' + parca.join(', ') : ''));
    if (!r.bulgular.length) {
        k.appendChild(el('p', 'alt-not', 'Girdiğiniz bilgilerde bilinen bir tuzak görünmüyor. Yine de tapu kaydının tam ' +
            'örneğini ve belediyeden imar durum belgesini almadan para vermeyin.'));
        return k;
    }
    r.bulgular.forEach(function (b) {
        var d = el('details', 'bulgu ' + b.seviye), s = el('summary'), y = el('div', 'yapilacak');
        d.open = b.seviye === 'kritik';
        s.appendChild(simge(b.seviye));
        s.appendChild(el('span', 'bulgu-baslik', duz(b.baslik)));
        s.appendChild(el('em', null, { kritik: 'Kritik', uyari: 'Uyarı', bilgi: 'Bilgi' }[b.seviye]));
        d.appendChild(s);
        d.appendChild(el('p', null, duz(b.aciklama)));
        y.appendChild(el('b', null, 'Ne yapmalı?'));
        y.appendChild(document.createTextNode(duz(b.ne_yapmali)));
        d.appendChild(y);
        k.appendChild(d);
    });
    return k;
}

function yerine(id, icerik) { var k = $(id); k.innerHTML = ''; if (icerik) k.appendChild(icerik); }

/* Yalnız AÇIK bölüm ve yalnız girdi değiştiyse çizilir: zayıf telefonda
   sekme değiştirmek beklemesin. Gün değişince tarihli hesap da yenilenir. */
var cizilen = {};
function rapor_ciz(bolum) {
    clearTimeout(raporBekle);
    var g = girdi_topla(), var_mi = !!g.alan;
    if (bolum !== 'sImar' && bolum !== 'sRapor') bolum = document.querySelector('#sImar.aktif') ? 'sImar' : 'sRapor';
    var imza = JSON.stringify(g) + g.alis_bedeli + g.emsal_koken + new Date().toDateString();
    if (cizilen[bolum] === imza) return var_mi;
    cizilen[bolum] = imza;
    $('raporBos').hidden = $('imarBos').hidden = var_mi;
    $('raporIcerik').hidden = $('imarIcerik').hidden = !var_mi;
    if (!var_mi) return false;

    var acik = {};                 /* açık bırakılan ayrıntı, yeniden çizilince açık kalsın */
    Array.prototype.forEach.call(document.querySelectorAll('#sag .ayrinti[open] > summary'), function (s) { acik[s.textContent] = true; });

    if (bolum === 'sImar') imar_ciz(g); else deger_ciz(g);
    Array.prototype.forEach.call(document.querySelectorAll('#sag .ayrinti > summary'), function (s) { if (acik[s.textContent]) s.parentNode.open = true; });
    return true;
}

function deger_ciz(g) {
    var r = C.risk_tara(g), v = r.vasif, kd = el('div');
    if (r.kritik_sayisi > 0) kd.appendChild(engel_bandi(r));
    if (!g.emsal_birim_fiyat) {
        var uk = kart('Değer tahmini'), ub = el('button', 'ikincil dar', 'Metrekare fiyatını yaz');
        uk.appendChild(el('p', 'alt-not', 'Metrekare fiyatı yazılmadığı için değer aralığı yok.'));
        ub.type = 'button'; ub.style.marginTop = '.5rem';
        ub.onclick = function () { alana_git('gEmsalFiyat'); };
        uk.appendChild(ub);
        kd.appendChild(uk);
    } else {
        var emsal = emsal_kur(g), an = C.deger_analizi(emsal, g);
        kd.appendChild(deger_karti(an, g, daraltan_sorular(an, emsal, g)));
    }
    yerine('rDeger', kd);

    var kv = kart('Hukuki durum'), vk = el('div', 'vasif-kutu ' + (v.kod === 'arsa' ? 'arsa' : v.kod === 'arazi' ? 'arazi' : ''));
    vk.appendChild(el('p', 'vasif-sonuc', v.sonuc));
    vk.appendChild(el('p', 'vasif-gerekce', duz(v.gerekce)));
    if (v.eksik_hizmetler.length && v.kod !== 'bilinmiyor') vk.appendChild(el('p', null, 'Gelmeyen hizmetler: ' + v.eksik_hizmetler.join(', ')));
    kv.appendChild(vk);
    ayrinti(kv, 'Dayanağı', [v.kaynak]);
    yerine('rVasif', kv);
    yerine('rRisk', risk_karti(r));

    /* Yıl geçtiyse önce onu söyle: 2026 oranları 2027'de sessizce eskimesin. */
    var gu = M.guncellik(), gk = $('rGuncellik'), gm = gu && !gu.olculemedi ? [gu.metin, gu.rayic_metin].filter(Boolean).join(' ') : '';
    gk.textContent = duz(gm);
    gk.hidden = !gm;
    $('rUyari').innerHTML = '<b>Bu bir değerleme raporu değildir.</b> Uygulama bilgilendirme amaçlıdır; gayrimenkul değerleme ' +
        'Türkiye’de SPK lisansına tabi bir faaliyettir. Kesin değer için SPK lisanslı değerleme uzmanına, hukuki sorunlar için avukata başvurun.';
}

/* Emsal, "standart iyi parsel" kabul edilir; rapor bunu söyler. */
function emsal_kur(g) {
    return {
        birim_fiyat: g.emsal_birim_fiyat,
        nitelik: 'arsa',
        imar_fonksiyon: 'konut',
        kaks: g.kaks || 1.0,
        yola_cephe: 'imar_yolu',
        altyapi: 'tam',
        konum: 'orta',
        tapu_turu: 'mustakil',
        egim: 'duz',
        geometri: 'duzgun',
        hizmetler: { yol:1, su:1, elektrik:1, ulasim:1, cop:1, kanalizasyon:1, aydinlatma:1 },
        deprem_bolgesi: g.deprem_bolgesi,
        zemin: 'saglam',
        egim_yuzde: 5,
        ada_ici_konum: 'ara',
        sekil: 'dortgen',
        baki: 'guney',
        manzara: false,
        ana_cadde_m: 100, merkez_m: 500, egitim_m: 300,
        yesil_alan_m: 300, saglik_m: 500
    };
}

/* ---------------------------------------------------------------------
   7. İMAR, HARÇ, VERGİ
   ------------------------------------------------------------------- */
function imar_ciz(g) {
    var im = C.imar_hesapla(g), k1 = kart('Bu arsaya ne yapabilirsiniz');
    if (im.hata) {
        var kb = el('button', 'ikincil dar', 'KAKS ve TAKS yaz');
        k1.appendChild(el('p', 'alt-not', duz(im.hata) + ' İkisi de belediyeden alınan imar durum belgesinde yazar.'));
        kb.type = 'button'; kb.style.marginTop = '.5rem';
        kb.onclick = function () { alana_git('gKaks'); };
        k1.appendChild(kb);
        yerine('iCekme'); yerine('iMaliyet');
    } else {
        /* Kat adedi ekranda da mesafede de AYNI tam sayıdır. */
        var kat = Math.round(im.tahmini_kat_adedi || 0), vs = C.vasif_belirle(g).kod;
        /* İmar planı olmayan yerde bu sayılar hak değildir: önce o söylenir */
        if (vs !== 'arsa' && vs !== 'bilinmiyor') k1.appendChild(el('p', 'uyari-satir', 'İşaretlediklerinize göre burada imar planı yok, bugün inşaat yapılamaz. Sayılar yalnız yazdığınız KAKS ve TAKS onaylanırsa geçerlidir.'));
        satir_ekle(k1, 'Zeminde kaplanabilecek alan', im.taban_alani ? m2(im.taban_alani) : '–');
        satir_ekle(k1, 'Toplam inşaat alanı', m2(im.toplam_insaat_alani));
        satir_ekle(k1, 'Tahmini kat adedi', kat > 0 ? String(kat) : '–');
        satir_ekle(k1, 'Tahmini daire sayısı', im.tahmini_daire_sayisi + ' adet (' + m2(im.brut_daire_alani) + ' brüt)');
        im.uyari.forEach(function (u) { k1.appendChild(el('p', 'alt-not', duz(u))); });
        ayrinti(k1, 'Bu sayılar ne kadar kesin?', [im.not]);

        var k2 = kart('Bahçe (çekme) mesafeleri');
        if (kat > 0) {
            var c = M.cekme_mesafeleri({ kat_adedi: kat });
            satir_ekle(k2, 'Ön bahçe', metre(c.on));
            satir_ekle(k2, 'Yan bahçe', metre(c.yan));
            satir_ekle(k2, 'Arka bahçe', metre(c.arka));
            ayrinti(k2, 'Hangi kurala göre?', [c.gerekce]);
        } else k2.appendChild(el('p', 'alt-not', 'Kat adedi hesaplanamadı; TAKS girin.'));
        yerine('iCekme', k2);

        var k3 = kart('İnşaat maliyeti'), sinif = M.konut_sinifi({ kat_adedi: kat });
        if (sinif.hata) k3.appendChild(el('p', 'alt-not', duz(sinif.hata)));
        else {
            var mal = M.insaat_maliyeti(im.toplam_insaat_alani, sinif.sinif, { kdv_orani: 0.20 });
            satir_ekle(k3, 'KDV %20 dahil', tl(mal.kdv_dahil)).classList.add('asil');
            satir_ekle(k3, 'KDV hariç', tl(mal.kdv_haric));
            satir_ekle(k3, 'Birim maliyet', tl(mal.birim_maliyet) + '/m²');
            satir_ekle(k3, 'Yapı sınıfı', sinif.sinif);
            ayrinti(k3, 'Neler dahil? 2026 resmî fiyatları', [sinif.gerekce, sinif.uyari, mal.dahil, mal.dahil_degil, 'Kaynak: ' + mal.kaynak]);
        }
        yerine('iMaliyet', k3);
    }
    yerine('iYapilabilir', k1);

    if (!g.emsal_birim_fiyat) {
        var kf = kart('Harç ve vergi');
        kf.appendChild(el('p', 'alt-not', 'Metrekare fiyatını yazınca hesaplanır.'));
        yerine('iVergi', kf); yerine('iSatis');
        return;
    }

    /* Harç ve vergi BEYAN bedelinden: yazılan fiyat × alan. Büyükşehir
       bilinmediği için iki tutar da gösterilir, tahmin edilmez. */
    var bedel = g.emsal_birim_fiyat * g.alan, k4 = kart('Harç ve vergi');
    var h = M.tapu_harci({ beyan_bedeli: bedel });
    var evN = M.emlak_vergisi({ vergi_degeri: bedel, tur: 'arsa', buyuksehir: false });
    var evB = M.emlak_vergisi({ vergi_degeri: bedel, tur: 'arsa', buyuksehir: true });
    satir_ekle(k4, 'Tapu harcı (alıcı payı)', tl(h.alici_harci));
    satir_ekle(k4, 'Yıllık emlak vergisi, büyükşehirde', tl(evB.toplam));
    satir_ekle(k4, 'Yıllık emlak vergisi, büyükşehir dışında', tl(evN.toplam));
    k4.appendChild(el('p', 'alt-not', 'Vergiler %10 katkı payı dahildir. Yazdığınız fiyat × alan üzerinden (' + tl(bedel) + ') hesaplandı.'));
    ayrinti(k4, 'Bu tutarlar neyi içeriyor?', [
        'Emlak vergisi verginin kendisi (' + tl(evN.yillik_vergi) + ' / ' + tl(evB.yillik_vergi) + ') artı %10 taşınmaz kültür ' +
        'varlıklarını koruma katkı payıdır (2863 s.K. md. 12). Katkı payı emlak vergisiyle birlikte tahakkuk eder.',
        'İkisi de gösteriliyor çünkü uygulama parselin hangi belediyede olduğunu bilmiyor. Büyükşehir sınırındaysa oran iki ' +
        'katıdır (İzmir, Ankara, İstanbul ve diğer 27 büyükşehir dahil).',
        'Harç ve vergi beyan bedeline göre alınır; rapordaki değer tahmini ayrı bir sayıdır.']);

    /* YASAL TAVAN (EVK geçici md. 23): beyan bedelini kırpmaz, kendi adıyla durur. */
    var tav = M.deger_tavani({ hesaplanan: bedel, onceki: g.vergi_degeri_2025, ad: 'vergi değeri' });
    k4.appendChild(el('div', 'alt-baslik', '2026 yasal tavanı'));
    var KURAL = 'EVK geçici md. 23 (7566 s.K.): 2026 vergi değeri, 2025 değerinin ÜÇ KATINI geçemez. Kanun “iki kat fazlası” ' +
        'diyor; tebliğin örneği bunu 900.000 + (900.000 × 2) = 2.700.000 ₺ diye hesaplıyor. ';
    if (!tav.hata && tav.kapsamda && !tav.olculemedi) {
        satir_ekle(k4, 'Vergi değeri en çok', tl(tav.tavan));
        satir_ekle(k4, 'Tavandaki vergi, büyükşehirde', tl(M.emlak_vergisi({ vergi_degeri: tav.tavan, tur: 'arsa', buyuksehir: true }).toplam));
        satir_ekle(k4, 'Tavandaki vergi, büyükşehir dışında', tl(M.emlak_vergisi({ vergi_degeri: tav.tavan, tur: 'arsa', buyuksehir: false }).toplam));
        k4.appendChild(el('p', 'alt-not', tav.sinirlandi
            ? 'Beyan bedeliniz (' + tl(bedel) + ') tavanın ÜSTÜNDE. Belediye tavanı aşan bir vergi değeri uygularsa itiraz edebilirsiniz.'
            : 'Beyan bedeliniz tavanın altında kalıyor.'));
        ayrinti(k4, 'Tavan kuralı', ['Girdiğiniz 2025 vergi değeri ' + tl(tav.onceki_2025) + '. ' + KURAL +
            'Bu sınır 2026 yılı için TEK SEFERLİKTİR: 2027-2029 yıllarında vergi, bu sınırlı 2026 değerine yeniden değerleme ' +
            'oranı eklenerek hesaplanır (89 No.lu EVK Genel Tebliği md. 7/2). Aynı sınır, bu değerlere dayanan harçlara da işler.',
            'Kaynak: ' + M.MEVZUAT_KAYNAK.M7]);
    } else {
        var tb = el('button', 'ikincil dar', '2025 değerini yaz');
        k4.appendChild(el('p', 'alt-not', 'Ölçülemedi: 2025 emlak vergi değeriniz yazılmadı. 2026 değeri onun üç katını geçemez.'));
        tb.type = 'button'; tb.style.marginTop = '.5rem';
        tb.onclick = function () { alana_git('gVergiDegeri2025'); };
        k4.appendChild(tb);
        ayrinti(k4, 'Tavan kuralı', [KURAL + 'Belediyelerin 2026 cetvelleri bu kanundan ÖNCE, Haziran 2025 tarihinde hazırlandı; ' +
            'oradaki sayı ham takdir değeridir ve tavan uygulanmamış olabilir.']);
    }
    yerine('iVergi', k4);

    /* DEĞER ARTIŞ KAZANCI (GVK mük. md. 80): boşsa kural, doluysa hesap. */
    var k5 = kart('Satarsanız: değer artışı kazancı vergisi');
    if (g.alis_tarihi && (isFinite(g.alis_bedeli) || g.bedelsiz_iktisap)) {
        var b = new Date();
        var dak = M.deger_artis_kazanci({
            alis_bedeli: g.bedelsiz_iktisap ? 0 : g.alis_bedeli, satis_bedeli: bedel, alis_tarihi: g.alis_tarihi,
            satis_tarihi: b.getFullYear() + '-' + ('0' + (b.getMonth() + 1)).slice(-2) + '-' + ('0' + b.getDate()).slice(-2),
            giderler: g.satis_giderleri, bedelsiz_iktisap: g.bedelsiz_iktisap });
        if (dak.hata) k5.appendChild(el('p', 'alt-not', duz(dak.hata)));
        else if (!dak.vergi_var_mi) {
            satir_ekle(k5, 'Durum', 'Vergi DOĞMAZ');
            k5.appendChild(el('p', 'alt-not', duz(dak.gerekce)));
            if (dak.elde_tutma_yili != null) k5.appendChild(el('p', 'alt-not', 'Elde tutma süresi: ' + ondalik(dak.elde_tutma_yili) + ' yıl.'));
        } else {
            satir_ekle(k5, 'ÖDENECEK VERGİ', tl(dak.vergi)).classList.add('asil');
            satir_ekle(k5, 'Elde tutma süresi', ondalik(dak.elde_tutma_yili) + ' yıl');
            satir_ekle(k5, 'Satış bedeli (beyan)', tl(dak.satis_bedeli));
            satir_ekle(k5, 'Alış bedeli', tl(dak.alis_bedeli));
            if (dak.endekslenmis_maliyet !== dak.alis_bedeli) satir_ekle(k5, 'Endekslenmiş maliyet', tl(dak.endekslenmis_maliyet));
            satir_ekle(k5, 'Düşülen giderler', tl(dak.giderler));
            satir_ekle(k5, 'İstisna (2026)', tl(dak.istisna));
            ayrinti(k5, 'Vergi neden değişebilir?', [dak.endeks_notu, dak.istisna_notu,
                'Satış bedeli olarak yazdığınız fiyat × alan (' + tl(bedel) + ') alındı. Gerçek satış bedeliniz farklıysa vergi ' +
                'de değişir. Beyanname, satışın ertesi yılı Mart ayında verilir.']);
        }
    } else {
        k5.appendChild(el('p', 'alt-not', 'Arsayı aldıktan sonra ' + M.DAK_YIL_SINIRI + ' YIL DOLMADAN satarsanız kârınız üzerinden ' +
            'gelir vergisi ödersiniz. ' + M.DAK_YIL_SINIRI + ' yıl dolunca, ya da miras ve bağışta bu vergi DOĞMAZ.'));
        var sb = el('button', 'ikincil dar', 'Arsa benim, hesapla');
        sb.type = 'button'; sb.style.marginTop = '.5rem';
        sb.onclick = function () { alana_git('gAlisTarihi'); };
        k5.appendChild(sb);
        ayrinti(k5, 'İstisna ne kadar?', ['2026 istisnası ' + tl(M.DAK_ISTISNA) + '; kârın bu tutarı aşan kısmı vergilendirilir (GVK mükerrer md. 80).']);
    }
    k5.appendChild(el('p', 'kaynak-liste', 'Kaynak: ' + duz(M.MEVZUAT_KAYNAK.M4)));
    yerine('iSatis', k5);
}

/* ---------------------------------------------------------------------
   8. RAPORU DIŞARI ÇIKARMA
   ------------------------------------------------------------------- */
function rapor_metni() {
    var kok = $('raporIcerik');
    if (!kok || kok.hidden) return '';
    var satir = [];
    satir.push('ARSA REHBERİ: PARSEL ÖN DEĞERLENDİRMESİ');
    satir.push(new Date().toLocaleDateString('tr-TR', {
        year: 'numeric', month: 'long', day: 'numeric' }));
    satir.push('');

    var bant = kok.querySelector('.engel-bandi');
    if (bant) {
        satir.push('!! ' + bant.querySelector('.engel-baslik').textContent.trim());
        Array.prototype.forEach.call(bant.querySelectorAll('li'), function (li) {
            satir.push('   - ' + li.textContent.trim());
        });
        satir.push('');
    }

    var vasif = kok.querySelector('.vasif-sonuc');
    if (vasif) {
        satir.push('HUKUKİ DURUM: ' + vasif.textContent.trim());
        var ger = kok.querySelector('.vasif-gerekce');
        if (ger) satir.push(ger.textContent.trim());
        satir.push('');
    }

    var orta = kok.querySelector('.bant .orta');
    var aralik = kok.querySelector('.bant .aralik');
    if (orta) {
        satir.push('DEĞER TAHMİNİ');
        satir.push('  ' + orta.textContent.trim());
        if (aralik) satir.push('  ' + aralik.textContent.replace(/\s+/g, ' ').trim());
    }

    Array.prototype.forEach.call(kok.querySelectorAll('.kart-blok .satir'), function (s) {
        var ad = s.querySelector('.ad'), dg = s.querySelector('.deger');
        if (!ad || !dg) return;
        var etiket = ad.querySelector('.etiket-kucuk');
        var adMetni = (ad.childNodes[0] ? ad.childNodes[0].textContent : ad.textContent).trim();
        satir.push('  ' + adMetni + ': ' + dg.textContent.trim() +
                   (etiket ? '  [' + etiket.textContent.trim() + ']' : ''));
    });
    satir.push('');

    var risk = kok.querySelector('#rRisk');
    if (risk && risk.textContent.trim()) {
        satir.push('RİSK TARAMASI');
        Array.prototype.forEach.call(risk.querySelectorAll('.bulgu'), function (b) {
            var bas = b.querySelector('.bulgu-baslik') || b.querySelector('b');
            if (bas) satir.push('  - ' + bas.textContent.trim());
        });
        satir.push('');
    }

    var uyari = $('rUyari');
    if (uyari) satir.push(uyari.textContent.replace(/\s+/g, ' ').trim());
    return satir.join('\n');
}

/* Tarih yazdırma OLAYINA bağlı: Ctrl+P de tarihli kâğıt verir. */
var kapaliydi = [];
window.addEventListener('beforeprint', function () {
    rapor_ciz('sRapor');
    $('rTarih').textContent = new Date().toLocaleDateString('tr-TR', { year: 'numeric', month: 'long', day: 'numeric' });
    kapaliydi = Array.prototype.slice.call(document.querySelectorAll('#sRapor details:not([open])'));
    kapaliydi.forEach(function (d) { d.open = true; });
});
window.addEventListener('afterprint', function () { kapaliydi.forEach(function (d) { d.open = false; }); kapaliydi = []; });

function rapor_eylemleri_bagla() {
    $('yazdirBtn').onclick = function () { window.print(); };
    $('kopyalaBtn').onclick = function () {
        var metin = rapor_metni(), durum = $('kopyaDurum');
        function soyle(ok) {
            durum.textContent = ok ? 'Kopyalandı.' : 'Kopyalanamadı, metni elle seçin.';
            setTimeout(function () { durum.textContent = ''; }, 3000);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(metin).then(function () { soyle(true); }, function () { soyle(false); });
        } else {
            var ta = document.createElement('textarea'), ok = false;
            ta.value = metin; ta.style.position = 'fixed'; ta.style.opacity = '0';
            document.body.appendChild(ta); ta.select();
            try { ok = document.execCommand('copy'); } catch (e) {}
            ta.remove(); soyle(ok);
        }
    };
}

/* ---------------------------------------------------------------------
   9. DEFTER: kayıtlar yalnız bu cihazda
   ------------------------------------------------------------------- */
function defter_oku() {
    try {
        var d = JSON.parse(localStorage.getItem(DEPO_ANAHTAR) || '[]');
        return Array.isArray(d) ? d : [];
    } catch (e) { return []; }
}

/* OKUNAMAYAN VERIYI SESSIZCE EZME.
   Depodaki deger bozulmussa defter "bos" gorunur. Sorun su ki bir
   sonraki kayit o bozuk degerin USTUNE yazar ve icinde ne varsa
   kurtarma sansi biter. Kullanicinin kaydettigi parseller, bu
   uygulamada onun EMEGIDIR. Uzerine yazmadan once bir kenara
   koyuyoruz; yer kaplamiyor ve bir daha ele gecmeyecek veriyi
   kurtarilabilir birakiyor. */
function defter_bozuksa_yedekle() {
    var ham;
    try { ham = localStorage.getItem(DEPO_ANAHTAR); } catch (e) { return; }
    if (!ham) return;
    var saglam = false;
    try { saglam = Array.isArray(JSON.parse(ham)); } catch (e) { saglam = false; }
    if (saglam) return;
    try {
        if (!localStorage.getItem(DEPO_ANAHTAR + '-bozuk')) {
            localStorage.setItem(DEPO_ANAHTAR + '-bozuk', ham);
        }
    } catch (e) {}
}

function defter_yaz(liste) {
    defter_bozuksa_yedekle();
    try { localStorage.setItem(DEPO_ANAHTAR, JSON.stringify(liste)); }
    catch (e) { uyar('Kayıt yapılamadı; tarayıcı depolamaya izin vermiyor.'); }
}

function kayit_kimligi(k) { return k ? (k.kimlik || (k.tarih + '|' + k.ad)) : ''; }
function kayit_yeri(l, kimlik) {
    for (var i = 0; i < l.length; i++) if (l[i] && kimlik && kayit_kimligi(l[i]) === kimlik) return i;
    return -1;
}
function acik_kayit() {
    var kimlik = $('gKayit').value;
    if (!kimlik) return null;
    var l = defter_oku(), i = kayit_yeri(l, kimlik);
    return i < 0 ? null : l[i];
}

function kaydet_ac() {
    if (!girdi_topla().alan) { yardim_ac('Önce alan', '<p>Kaydetmek için arsa alanını yazın.</p>'); return; }
    var k = acik_kayit();
    $('kayitAd').value = k ? duz(k.ad) : '';
    $('kayitAd').placeholder = k ? '' : 'Parsel ' + (defter_oku().length + 1);
    $('kaydetBtn').textContent = k ? 'Üstüne kaydet' : 'Kaydet';
    $('kaydetYeni').hidden = !k;
    pencere_ac('kaydetPencere');
}

function defter_ekle(uzerine) {
    var g = girdi_topla(), liste = defter_oku(), eski = uzerine ? acik_kayit() : null;
    if (!g.alan) return;
    var ad = $('kayitAd').value.trim();
    /* HER KAYDIN KENDİ KİMLİĞİ OLUR; silme ve açma dizine değil kimliğe bakar. */
    var kayit = { kimlik: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
                  ad: ad || (eski ? eski.ad : 'Parsel ' + (liste.length + 1)), girdi: g,
                  tarih: new Date().toISOString() };
    if (g.emsal_birim_fiyat) {
        var an = C.deger_analizi(emsal_kur(g), g);
        if (!an.hata) kayit.ozet = { birim: an.birim_fiyat.orta, toplam: an.toplam_deger ? an.toplam_deger.orta : null, bant: an.bant_yuzde };
    }
    var r = C.risk_tara(g);
    kayit.risk = { kritik: r.kritik_sayisi, uyari: r.uyari_sayisi, vasif: r.vasif.sonuc };
    if (eski) {
        if (eski.kimlik) kayit.kimlik = eski.kimlik;
        if (eski.koseler) { kayit.koseler = eski.koseler; kayit.olcum = eski.olcum; }
        var yer = kayit_yeri(liste, kayit_kimligi(eski));
        liste[yer] = kayit;
    } else {
        if (olculen && olculen.alan === g.alan) {
            kayit.koseler = olculen.koseler;
            kayit.olcum = { kaynak: 'harita', dogruluk: olculen.dogruluk || null, kesisiyor: false };
        }
        liste.unshift(kayit);
    }
    defter_yaz(liste);
    $('gKayit').value = kayit.kimlik;
    taslak_kaydet();
    defter_ciz();
    pencere_kapat('kaydetPencere');
    ozet_ciz(g);
    bildir('“' + duz(kayit.ad) + '” deftere kaydedildi.', 'Yeni arsa', yeni_arsa);
}

window.defter_haritadan_ekle = function (noktalar, dogruluk) {
    var t = new Date();
    var etiket = t.toLocaleDateString('tr-TR') + ' ' +
                 t.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
    var kimlik = 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

    /* KAYDI CEKIRDEK URETIYOR, BURASI YALNIZCA DEPOLUYOR. Boylece
       uretimin dogrulugu (alan, kimlik, gecerlilik) tarayici acmadan
       sinanabiliyor; eskiden bu kod arayuzun icindeydi ve supurme
       sinamasi ona hic ulasamiyordu. */
    var sonuc = C.harita_kaydi_olustur(noktalar || [], dogruluk,
                                       t.toISOString(), etiket, kimlik);
    if (sonuc.hata) { return { tamam: false, mesaj: sonuc.hata }; }

    /* KENDI URETTIGIMIZ KAYDI DA KAPIDA DENETLIYORUZ.
       Uretecin dondurdugu sey bir gun defterin kabul etmedigi bicime
       kayarsa, kullanicinin arazide yuruyerek olctugu parsel defterde
       "okunamayan kayit" olarak gorunur -- calisan ama sessizce ise
       yaramayan bir dugme. Kaydetmeden once soruyoruz. */
    if (!C.defter_kayit_saglam(sonuc.kayit)) {
        return { tamam: false,
                 mesaj: 'Kayıt oluşturuldu ama defter biçimine uymuyor; ' +
                        'kaydedilmedi. Lütfen bunu bildirin.' };
    }

    var liste = defter_oku();
    liste.unshift(sonuc.kayit);
    defter_yaz(liste);
    defter_ciz();
    return { tamam: true, ad: sonuc.kayit.ad, alan: sonuc.kayit.girdi.alan,
             kimlik: kimlik };
};

/* Haritada gösterilebilecek kayıtlar. Süzgeçten geçemeyen kayıt
   DEPODA KALIR; burada yalnızca çizilmez. */
window.defter_koseli_kayitlar = function () {
    var c = [], liste = defter_oku(), i;
    for (i = 0; i < liste.length; i++) {
        if (C.kayit_koseleri_saglam(liste[i])) { c.push(liste[i]); }
    }
    return c;
};

/* Kimliğe göre sil. Dizine göre silmek, başka bir sekme araya kayıt
   eklediğinde BAŞKA kaydı siler — bu hata 29.08.2026'da ölçüldü. */
window.defter_sil_kimlikle = function (kimlik) {
    if (!kimlik) return false;
    var l = defter_oku(), i;
    for (i = 0; i < l.length; i++) {
        if (l[i] && l[i].kimlik === kimlik) {
            l.splice(i, 1);
            defter_yaz(l);
            defter_ciz();
            return true;
        }
    }
    return false;                 /* bulamadiysak HICBIR SEY silmeyiz */
};

/* Metni HTML'e gömerken kaçır. Kullanıcının verdiği ad şu an
   kendiliğinden konuyor ama defterde DEĞİŞTİRİLEBİLİR; içinde `<` olan
   bir ad, harita balonunda çalışan biçimlendirmeye dönüşürdü. */
/* NIYE REGEX DEGIL de split/join: `.replace(/"/g, ...)` yazmistim ve
   yazim nobetcisi 18 YALAN BULGU uretti. Sebep: `metin_yuruyucu.py`
   duzenli ifadeyi tanimiyor, icindeki cift tirnagi DIZGI BASI saniyor
   ve oradan sonraki butun kodu tek bir dev "metin" olarak topluyor.
   Aracin koru; ayni tuzak baska dosyada yine kurulabilir, o yuzden
   `yazim_sinama.py` icine "dizgi icinde satir sonu varsa yuruyucu
   kaymistir" denetimi eklendi. Buradaki yazim ise tuzagi hic kurmuyor. */
function metniKacir(s) {
    return String(s === null || s === undefined ? '' : s)
        .split('&').join('&amp;')
        .split('<').join('&lt;')
        .split('>').join('&gt;')
        .split('"').join('&quot;');
}
window.metniKacir = metniKacir;

function defter_kayit_saglam(k) { return C.defter_kayit_saglam(k); }

/* KAYDI FORMDA AÇ: kayıttaki `girdi`, girdi_topla'nın tersidir. */
function kayit_ac(k) {
    var g = k.girdi, v = {}, onceki = form_degerleri(), oncekiOlculen = olculen;
    function koy(id, x) { if (x !== undefined && x !== null && x !== '') v[id] = x; }
    function s(id, x, oran) { if (typeof x === 'number' && isFinite(x)) v[id] = oran ? String(x).replace('.', ',') : bicimle(x); }
    s('gAlan', k.olcum && !k.ozet ? Math.round(g.alan * 100) / 100 : g.alan);
    s('gEmsalFiyat', g.emsal_birim_fiyat); koy('gKoken', g.emsal_koken);
    s('gVergiDegeri2025', g.vergi_degeri_2025);
    koy('gAlisTarihi', g.alis_tarihi); s('gAlisBedeli', g.alis_bedeli); s('gSatisGiderleri', g.satis_giderleri);
    if (g.bedelsiz_iktisap) v.gBedelsiz = true;
    if (typeof g.belediye_icinde === 'boolean') v.gBelediye = g.belediye_icinde ? 'evet' : 'hayir';
    if (g.imar_plani_var) v.gImarPlani = true;
    if (g.takyidat_var) v.gTakyidat = true;
    if (g.kamulastirma_riski) v.gKamulastirma = true;
    Object.keys(g.hizmetler || {}).forEach(function (h) { if (g.hizmetler[h]) v['hizmet-' + h] = true; });
    koy('gTapuTuru', g.tapu_turu); koy('gFonksiyon', g.imar_fonksiyon); koy('gYolaCephe', g.yola_cephe);
    koy('gAltyapi', g.altyapi); koy('gKonum', g.konum); koy('gGeometri', g.geometri);
    koy('gEgim', g.egim_yuzde && String(g.egim_yuzde)); koy('gAdaIci', g.ada_ici_konum); koy('gBaki', g.baki);
    koy('gZemin', g.zemin); koy('gDeprem', g.deprem_bolgesi && String(g.deprem_bolgesi));
    if (typeof g.manzara === 'boolean') v.gManzara = g.manzara ? 'var' : 'yok';
    MESAFE_ALANLAR.forEach(function (a) { s(a.id, g[a.anahtar]); });
    s('gTaks', g.taks, true); s('gKaks', g.kaks, true);
    v.gKayit = kayit_kimligi(k);
    olculen = null; gecilen = {};
    form_yaz(v);
    sekme_ac('sParsel');
    bildir('“' + duz(k.ad) + '” açıldı.', 'Geri al', function () { olculen = oncekiOlculen; form_yaz(onceki); });
}

var yanYana = false;
function defter_ciz() {
    var kap = $('defterListe'), liste = defter_oku();
    var saglam = liste.filter(defter_kayit_saglam);
    kap.innerHTML = '';
    $('yanYanaBtn').hidden = saglam.length < 2;
    $('defterYeni').hidden = !liste.length;
    if (saglam.length < 2) yanYana = false;
    $('yanYanaBtn').setAttribute('aria-pressed', yanYana ? 'true' : 'false');
    $('yanYanaBtn').textContent = yanYana ? 'Liste' : 'Yan yana';

    if (!liste.length) {
        var b = el('div', 'bos-durum'), bb = el('button', 'birincil', 'Bir arsa yaz');
        b.appendChild(el('p', null, 'Baktığınız her arsayı kaydedin, hangisinin daha iyi olduğunu yan yana görün.'));
        bb.type = 'button'; bb.onclick = function () { sekme_ac('sParsel'); $('gAlan').focus(); };
        b.appendChild(bb);
        kap.appendChild(b);
        return;
    }
    if (yanYana) { kap.appendChild(yan_yana_tablo(saglam)); return; }

    liste.forEach(function (k) {
        if (!defter_kayit_saglam(k)) {        /* uydurma sayı yerine durumu söyle */
            var bz = el('div', 'defter-bozuk'), bs = el('button', 'ikincil dar', 'Sil');
            bz.appendChild(el('p', 'kayit-ad', (k && typeof k.ad === 'string' && k.ad.trim()) ? duz(k.ad) : 'Adsız kayıt'));
            bz.appendChild(el('p', 'alt-not', 'Bu kaydın bilgileri okunamıyor, o yüzden sayı göstermiyoruz. Diğer kayıtlarınız etkilenmedi.'));
            bs.type = 'button'; bs.style.marginTop = '.5rem';
            bs.onclick = function () { onayla('Bu okunamayan kayıt silinsin mi?', function () { if (k && k.kimlik) window.defter_sil_kimlikle(k.kimlik); }); };
            bz.appendChild(bs);
            kap.appendChild(bz);
            return;
        }
        var d = el('details', 'kayit'), s = el('summary'), ic = el('div', 'kayit-ic');
        var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '92 18 176 112'); svg.setAttribute('class', 'mini'); svg.setAttribute('aria-hidden', 'true');
        kroki_ciz(svg, k.girdi, C.kayit_koseleri_saglam(k) ? k.koseler : null, true);
        s.appendChild(svg);
        var ad = el('span', 'kayit-ad', duz(k.ad)), alt = el('small', null, m2(k.girdi.alan) + ' · ' + (k.risk ? k.risk.vasif : '–'));
        ad.appendChild(alt);
        if (k.risk && k.risk.kritik) ad.appendChild(el('small', 'krt', k.risk.kritik + ' kritik engel'));
        s.appendChild(ad);
        var t = el('span', 'kayit-tutar', k.ozet && k.ozet.toplam ? tl(k.ozet.toplam) : 'Fiyatsız');
        if (k.ozet) t.appendChild(el('small', null, tl(k.ozet.birim) + '/m²'));
        s.appendChild(t);
        d.appendChild(s);

        satir_ekle(ic, 'Kayıt tarihi', new Date(k.tarih).toLocaleDateString('tr-TR'));
        satir_ekle(ic, 'Alan', m2(k.girdi.alan));
        satir_ekle(ic, 'Hukuki durum', k.risk ? k.risk.vasif : '–');
        if (k.ozet) {
            satir_ekle(ic, 'Tahmini birim', tl(k.ozet.birim) + '/m² (±' + yuzde(k.ozet.bant) + ')');
            if (k.ozet.toplam) satir_ekle(ic, 'Tahmini toplam', tl(k.ozet.toplam));
        }
        if (k.risk) satir_ekle(ic, 'Risk', k.risk.kritik + ' kritik / ' + k.risk.uyari + ' uyarı');
        var y = el('div', 'yan-yana'), sil = el('button', 'ikincil', 'Sil'), ac = el('button', 'birincil', 'Bu arsayı aç');
        sil.type = ac.type = 'button';
        sil.onclick = function () {
            onayla('“' + duz(k.ad) + '” defterden silinsin mi?', function () {
                if (!window.defter_sil_kimlikle(kayit_kimligi(k))) {
                    defter_ciz();
                    bildir('Bu kayıt bulunamadı, başka bir sekmede silinmiş olabilir. Defter yenilendi.');
                }
            });
        };
        ac.onclick = function () { kayit_ac(k); };
        y.appendChild(sil); y.appendChild(ac);
        ic.appendChild(y);
        d.appendChild(ic);
        kap.appendChild(d);
    });
}

function yan_yana_tablo(l) {
    var kap = el('div', 'tablo-kap'), t = el('table', 'tablo'), th = el('thead'), tb = el('tbody'), tr = el('tr');
    tr.appendChild(el('td'));
    l.forEach(function (k) { var h = el('th', null, duz(k.ad)); h.scope = 'col'; tr.appendChild(h); });
    th.appendChild(tr); t.appendChild(th);
    [['Alan', function (k) { return m2(k.girdi.alan); }],
     ['Toplam', function (k) { return k.ozet && k.ozet.toplam ? tl(k.ozet.toplam) : '–'; }],
     ['Metrekare', function (k) { return k.ozet ? tl(k.ozet.birim) : '–'; }],
     ['Aralık', function (k) { return k.ozet ? '±' + yuzde(k.ozet.bant) : '–'; }],
     ['Hukuki', function (k) { return k.risk ? k.risk.vasif : '–'; }],
     ['Kritik', function (k) { return k.risk ? String(k.risk.kritik) : '–'; }],
     ['Uyarı', function (k) { return k.risk ? String(k.risk.uyari) : '–'; }]].forEach(function (s) {
        var r = el('tr'), h = el('th', null, s[0]); h.scope = 'row';
        r.appendChild(h);
        l.forEach(function (k) { r.appendChild(el('td', null, s[1](k))); });
        tb.appendChild(r);
    });
    t.appendChild(tb); kap.appendChild(t); kap.tabIndex = 0;
    return kap;
}

/* ---------------------------------------------------------------------
   10. EKRANLAR, PENCERELER, GERİ TUŞU
   ------------------------------------------------------------------- */
function sekme_ac(hedef) {
    document.body.dataset.ekran = hedef;
    var sag = hedef === 'sParsel' ? 'sRapor' : hedef;
    if (hedef === 'sDefter') defter_ciz();
    else if (hedef !== 'sParsel' || genis.matches) rapor_ciz(sag);
    Array.prototype.forEach.call(document.querySelectorAll('.sayfa'), function (s) {
        if (s.classList.contains('aktif') && s.id !== sag) s.scrollTop = 0;
        s.classList.toggle('aktif', s.id === sag);
    });
    Array.prototype.forEach.call(document.querySelectorAll('.dilim button'), function (b) {
        b.setAttribute('aria-selected', b.dataset.hedef === sag ? 'true' : 'false');
    });
    Array.prototype.forEach.call(document.querySelectorAll('.alt button'), function (b) {
        if (b.dataset.hedef === (hedef === 'sImar' ? 'sRapor' : hedef)) b.setAttribute('aria-current', 'page');
        else b.removeAttribute('aria-current');
    });
    try { localStorage.setItem(SEKME_ANAHTAR, hedef); } catch (e) {}
}

/* Telefonun geri tuşu önce açık katmanı kapatır, uygulamadan çıkarmaz. */
var gecmisVar = false;
function gecmise_yaz() {
    if (gecmisVar) return;
    try { history.pushState({ katman: 1 }, ''); gecmisVar = true; } catch (e) {}
}
window.addEventListener('popstate', function () {
    gecmisVar = false;
    var p = document.querySelectorAll('dialog[open]');
    if (p.length) p[p.length - 1].close();
    else if ($('sSoru').classList.contains('acik')) soru_kapat();
    else { history.back(); return; }
    if (document.querySelector('dialog[open]') || $('sSoru').classList.contains('acik')) gecmise_yaz();
});

function pencere_ac(id) {
    var d = $(id);
    if (d.open) return;
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
    var g = d.querySelector('.p-govde'); if (g) g.scrollTop = 0;
    gecmise_yaz();
}
function pencere_kapat(id) { var d = $(id); if (d.close) d.close(); else d.removeAttribute('open'); }
window.ArsaPencere = { ac: pencere_ac, kapat: pencere_kapat };

function yardim_ac(baslik, metin) {
    $('yardimBaslik').textContent = duz(baslik);
    $('yardimMetin').innerHTML = metin;
    pencere_ac('yardimPencere');
}
function uyar(metin) { yardim_ac('Bilgi', '<p>' + metin + '</p>'); }

function onayla(metin, evet) {
    $('onayMetin').textContent = metin;
    $('onayEvet').onclick = function () { pencere_kapat('onayPencere'); evet(); };
    pencere_ac('onayPencere');
}
window.arsaOnayla = onayla;

var bildirimSaat = 0;
function bildir(metin, dugme, is) {
    var b = $('bildirim');
    clearTimeout(bildirimSaat);
    b.innerHTML = '';
    b.appendChild(el('span', null, metin));
    if (dugme) {
        var d = el('button', null, dugme);
        d.type = 'button';
        d.onclick = function () { b.hidden = true; is(); };
        b.appendChild(d);
    }
    b.hidden = false;
    bildirimSaat = setTimeout(function () { b.hidden = true; }, 6000);
}

function harita_ac() { pencere_ac('haritaPencere'); }

/* RENKLER: kayıtlı eski seçimler (kiremit dahil) aynen çalışır. */
var RENKLER = [
    ['varsayilan', 'Tuğla', '#9c3414'], ['mavi', 'Mavi', '#1c5fd6'], ['okyanus', 'Okyanus', '#036e8c'],
    ['firuze', 'Firuze', '#047269'], ['orman', 'Orman', '#00752b'], ['zeytin', 'Zeytin', '#3b7204'],
    ['toprak', 'Toprak', '#8f4700'], ['gunbatimi', 'Gün batımı', '#b03400'], ['nar', 'Nar', '#c00010'],
    ['kiremit', 'Kiremit', '#c01a00'], ['erik', 'Erik', '#b80074'], ['lavanta', 'Lavanta', '#8410ec'], ['gece', 'Gece', '#3a4afd']
];
function renk_uygula(r, yaz) {
    if (r && r !== 'varsayilan') document.documentElement.setAttribute('data-renk', r);
    else { document.documentElement.removeAttribute('data-renk'); r = 'varsayilan'; }
    if (yaz) { try { localStorage.setItem(RENK_ANAHTAR, r); } catch (e) {} }
    Array.prototype.forEach.call(document.querySelectorAll('.renk-nokta'), function (b) {
        b.setAttribute('aria-pressed', b.dataset.renk === r ? 'true' : 'false');
    });
}
function tema_isaretle() {
    var t = null;
    try { t = localStorage.getItem(TEMA_ANAHTAR); } catch (e) {}
    Array.prototype.forEach.call($('temaSec').children, function (b) {
        b.setAttribute('aria-pressed', b.dataset.temaSec === (t || '') ? 'true' : 'false');
    });
}

/* ---------------------------------------------------------------------
   11. FORM, TASLAK, ÖRNEK
   ------------------------------------------------------------------- */
var ORNEK = {
    gAlan: '620', gEmsalFiyat: '2800',
    gBelediye: true, gImarPlani: false,
    hizmetler: ['yol', 'elektrik'],
    gTapuTuru: 'hisseli', gYolaCephe: 'kadastro', gAltyapi: 'kismi',
    gKonum: 'kenar', gGeometri: 'duzensiz', gEgim: '25', gAdaIci: 'ara',
    gBaki: 'kuzeybati', gZemin: 'orta', gDeprem: '2', gManzara: 'yok',
    gAnaCadde: '450', gMerkez: '1800', gEgitim: '700',
    gYesilAlan: '600', gSaglik: '850',
    gTaks: '0.30', gKaks: '1.20', gFonksiyon: 'konut'
};

function taslak_alanlari() { return Array.prototype.slice.call(document.querySelectorAll('[data-alan]')); }
function form_degerleri() {
    var v = {};
    $('gKoken').value = $('gEmsalFiyat').dataset.koken || '';
    taslak_alanlari().forEach(function (e) {
        if (e.type === 'checkbox') { if (e.checked) v[e.id] = true; }
        else if (e.value !== '') v[e.id] = e.value;
    });
    return v;
}
/* Formu verilen değerlerle doldurur; adı geçmeyen alan boşalır. */
function form_yaz(v, kaydetme) {
    var n = 0;
    taslak_alanlari().forEach(function (e) {
        var x = v[e.id];
        if (e.type === 'checkbox') e.checked = !!x; else e.value = x === undefined ? '' : x;
        if (x !== undefined && e.type !== 'hidden') n++;
    });
    if (v.gKoken) $('gEmsalFiyat').dataset.koken = v.gKoken; else delete $('gEmsalFiyat').dataset.koken;
    rakamlari_bitir();
    girdileri_denetle();
    if (!kaydetme) taslak_kaydet();
    guncelle();
    return n;
}
function yeni_arsa() {
    var onceki = form_degerleri(), oo = olculen, bos = !Object.keys(onceki).length;
    olculen = null; gecilen = {};
    form_yaz({});
    taslakNotu_kaldir();
    soru_goster(0);
    sekme_ac('sParsel');
    if (!bos) bildir('Form temizlendi.', 'Geri al', function () { olculen = oo; form_yaz(onceki); });
}
function taslakNotu_kaldir() { var n = $('taslakNotu'); if (n) n.remove(); }

function ornek_goster() {
    var v = {};
    Object.keys(ORNEK).forEach(function (k) {
        if (k === 'hizmetler') ORNEK[k].forEach(function (h) { v['hizmet-' + h] = true; });
        else if (k === 'gBelediye') v[k] = 'evet';
        else if (ORNEK[k] !== false) v[k] = ORNEK[k];
    });
    var onceki = form_degerleri(), oo = olculen;
    olculen = null; gecilen = {};
    form_yaz(v);
    taslakNotu_kaldir();
    sekme_ac('sParsel');
    bildir('Örnek arsa dolduruldu.', 'Geri al', function () { olculen = oo; form_yaz(onceki); });
}

/* TASLAK SEKMENİNDİR: iki sekme birbirinin formunu ezmesin. Sekmenin kendi
   taslağı sessionStorage'da, kapatıp açma için kalıcı kopya localStorage'da. */
var SEKME_TASLAK = TASLAK_ANAHTAR + '-sekme';
var sekmeKimligi = null;

function sekme_taslagi_oku() {
    try {
        var k = JSON.parse(sessionStorage.getItem(SEKME_TASLAK) || 'null');
        return k && k.v && k.s ? k : null;
    } catch (e) { return null; }
}

function sekme_taslagi_yaz(kayit) {
    try { sessionStorage.setItem(SEKME_TASLAK, JSON.stringify(kayit)); } catch (e) {}
}

function kalici_taslak_oku() {
    try {
        var k = JSON.parse(localStorage.getItem(TASLAK_ANAHTAR) || 'null');
        return k && k.v ? k : null;
    } catch (e) { return null; }
}

/* Kalıcı taslağı yalnız bu sekmeninse sil. */
function kalici_taslak_birak() {
    var k = kalici_taslak_oku();
    if (k && k.s && k.s !== sekmeKimligi) return;
    localStorage.removeItem(TASLAK_ANAHTAR);
}

function taslak_kaydet() {
    try {
        var v = form_degerleri();
        var kayit = { s: sekmeKimligi, t: Date.now(), v: v };
        sekme_taslagi_yaz(kayit);
        if (!Object.keys(v).length) { kalici_taslak_birak(); return; }
        localStorage.setItem(TASLAK_ANAHTAR, JSON.stringify(kayit));
        taslakHatasi = 0;
    } catch (e) {
        /* SESSİZ KALMASIN.

           Bu işlevin tek amacı "yarım kalan formun kaybolmasın".
           Sessizce başarısız olursa tam da önlemek için yazıldığı
           kaybı gizlemiş olur: kullanıcı işinin güvende olduğunu
           sanır, sayfa yenilenince her şey gider.

           Defter kaydı zaten söylüyor ("Kayıt yapılamadı..."); burada
           söylememek tutarsızdı.

           HER TUŞTA UYARMIYORUZ: bu işlev `input` olayına bağlı,
           yani saniyede birkaç kez çağrılabiliyor. Üst üste üç
           başarısızlıkta bir kez uyarıyoruz. */
        taslakHatasi++;
        if (taslakHatasi === 3 && !taslakUyarisiVerildi) {
            taslakUyarisiVerildi = true;
            uyar('Girdikleriniz <b>kaydedilemiyor</b>: cihazın depolama alanı '
               + 'dolu olabilir ya da tarayıcı site verilerini engelliyor. '
               + 'Hesaplama çalışmaya devam eder, ama sayfayı yenilerseniz '
               + 'form boşalır. Deftere kayıt da yapılamaz.');
        }
    }
}

var taslakHatasi = 0;
var taslakUyarisiVerildi = false;

function taslak_yukle() {
    var kayit = sekme_taslagi_oku();
    if (kayit) {
        sekmeKimligi = kayit.s;               // bu sekmenin yenilenmesi
    } else {
        sekmeKimligi = 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
        kayit = kalici_taslak_oku();          // yeni sekme: son taslağı devral
        if (kayit) {
            kayit = { s: sekmeKimligi, t: kayit.t, v: kayit.v };
            try { localStorage.setItem(TASLAK_ANAHTAR, JSON.stringify(kayit)); } catch (e) {}
        }
        sekme_taslagi_yaz(kayit || { s: sekmeKimligi, t: Date.now(), v: {} });
    }
    if (!kayit) return;
    var n = form_yaz(kayit.v, true);
    if (!n) return;

    /* TAKVİM GÜNÜ, geçen 24 saat değil; eski taslağı taze göstermesin. */
    var tarih = new Date(kayit.t), saat = tarih.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
    var gunBasi = function (z) { var d = new Date(z); d.setHours(0, 0, 0, 0); return d.getTime(); };
    var gecen = Math.round((gunBasi(Date.now()) - gunBasi(kayit.t)) / 86400000);
    var ne = gecen === 0 ? 'bugün ' + saat : gecen === 1 ? 'dün ' + saat : tarih.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });
    var k = acik_kayit(), kutu = el('div', 'serit'), b = el('button', 'bag', 'Yeni arsa');
    kutu.id = 'taslakNotu';
    kutu.appendChild(el('p', null, k ? 'Açık kayıt: ' + duz(k.ad) : 'Kaldığınız arsa, ' + ne));
    b.type = 'button'; b.onclick = yeni_arsa;
    kutu.appendChild(b);
    var yer = document.querySelector('#sParsel .kaydir');
    yer.insertBefore(kutu, $('yenilikNotu').nextSibling);
}

/* ---------------------------------------------------------------------
   12. NE DEĞİŞTİ ŞERİDİ (K-44): sürüm, yüklü betiğin damgasından okunur
   ------------------------------------------------------------------- */
function yenilik_goster() {
    if (typeof DEGISIKLIKLER === 'undefined' || !DEGISIKLIKLER.length) return;

    var b = document.querySelector('script[src*="arayuz.js"]');
    var m = b && (b.getAttribute('src') || '').match(/[?&]v=(\d+)/);
    var damga = m ? parseInt(m[1], 10) : 0;
    if (!damga) return;

    var onceki = gorulen_oku();

    /* İŞARETİ YOK AMA YENİ DEĞİL.

       Ölçüldü: defteri ve teması olan bir kullanıcı — yani uygulamayı
       zaten kullanan biri — işaret anahtarı bulunmadığı için "ilk
       ziyaret" sayılıyordu ve "neler değişti" şeridini HİÇ görmüyordu.
       Yani bildirim, en çok gerektiği anda (geçişte) tam hedef
       kitlesini ıskalıyordu.

       Aynı hata 05 Göz Molası'nda bulunup düzeltilmişti; buraya
       kendiliğinden geçmemişti (K-28). Bir sınıfın bir projede
       kapatılması, diğerlerinde kapandığı anlamına gelmiyor.

       Kaydı olan ama işareti olmayan kişi ESKİ kullanıcıdır. */
    if (!onceki) {
        var izVar = false;
        try {
            izVar = !!(localStorage.getItem(DEPO_ANAHTAR)
                    || localStorage.getItem(TEMA_ANAHTAR)
                    || localStorage.getItem(TASLAK_ANAHTAR));
        } catch (e) { izVar = false; }
        if (izVar) onceki = 1;          // eski kullanıcı: her kaydı görsün
    }

    /* Gerçekten ilk ziyaret: hiçbirini görmemiş, "şunları düzelttik"
       demek anlamsız. Sadece işaretle, sus. */
    if (!onceki) { gorulen_yaz(damga); return; }

    /* Damgaya EŞİT kayıt aramıyoruz. Damga her yayında artıyor (bir
       yazım düzeltmesi bile), kayıt yalnızca anlatılacak bir şey
       olunca yazılıyor. Eşitlik arayan kod, ikisi ayrışır ayrışmaz
       sessizce hiç çıkmaz. */
    var yeniler = [];
    for (var i = 0; i < DEGISIKLIKLER.length; i++) {
        if (DEGISIKLIKLER[i].surum > onceki) yeniler.push(DEGISIKLIKLER[i]);
    }
    if (!yeniler.length) { gorulen_yaz(damga); return; }

    var kayit = yeniler[0];
    var not = document.getElementById('yenilikNotu');
    var metin = document.getElementById('yenilikMetin');
    if (!not || !metin) return;

    /* EKRANDA "undefined" YAZIYORDU — canli, hem de ILK EKRANDA.
       Bu kod `kayit.ozet` okuyor ama 18 kaydin 16'sinda `ozet` alani
       HIC YOK; yalnizca `baslik` ve `maddeler` var. Yani geri donen
       kullanici neredeyse her seferinde su cumleyi goruyordu:
           "undefined Daha once sonuc aldiysaniz, sonucunuzu bir kez
            daha alin."
       Ustelik tam da "neden tekrar hesaplamalisin" sorusunun cevabinin
       durmasi gereken yerde. K-44 sozunun (ne degistigini SOYLE)
       sessizce bos donmesi.

       Neden hic fark edilmedi: `undefined` gecerli bir JS degeri,
       hata firlatmiyor; sayfa calisiyor, sinamalar geciyor, konsol
       temiz. Yalnizca EKRANA BAKAN goruyor -- 6 uygulamayi telefon
       boyutunda olcen denetim yakaladi.

       Cozum: `ozet` varsa onu kullan, yoksa `baslik`a dus. Ikisi de
       yoksa cumleyi hic kurma -- bos bir serit, "undefined" yazan
       seritten iyidir. */
    var govde = kayit.ozet || kayit.baslik || '';
    if (kayit.hesapDuzeltmesi) {
        govde = (govde ? govde + ' ' : '') +
                'Daha önce sonuç aldıysanız, sonucunuzu bir kez daha alın.';
    }
    if (!govde) { gorulen_yaz(damga); return; }
    metin.textContent = govde;

    /* İKİ BİLDİRİM ÜST ÜSTE BİNMESİN.
       `taslakNotu` — "yarım kalan parseliniz geri yüklendi" — daha
       acil: kullanıcının emeği söz konusu ve yanlış parseli hesaplama
       riski var. O çıkıyorsa yenilik bir sonraki açılışa kalır.

       Bir tik erteliyoruz çünkü `taslak_yukle()` bu işlevden SONRA
       koşuyor; şimdi baksak kutu daha DOM'da olmaz ve kural hiç
       işlemezdi. Anahtar adına değil kutuya bakıyoruz: soru
       "taslak GÖRÜNÜYOR mu", "kayıtlı taslak var mı" değil. */
    setTimeout(function () {
        var taslak = document.getElementById('taslakNotu');
        if (taslak && !taslak.hidden) return;   // işaretlemeden çık

        not.hidden = false;
        /* İşaret ANCAK gösterdikten sonra yazılıyor. Göstermeden önce
           yazsaydık, ertelenen açılışta kullanıcı değişiklikleri HİÇ
           görmeyecekti — bugün üç kez çıkan "sessizce hiç görünmeyen
           bildirim" sınıfının aynısı. */
        gorulen_yaz(damga);
    }, 0);

    var kapat = document.getElementById('yenilikKapat');
    if (kapat) {
        kapat.addEventListener('click', function () { not.hidden = true; });
    }
}

function gorulen_oku() {
    try { return parseInt(localStorage.getItem(GORULEN_ANAHTAR), 10) || 0; }
    catch (e) { return 0; }
}

function gorulen_yaz(s) {
    try { localStorage.setItem(GORULEN_ANAHTAR, String(s)); } catch (e) {}
}

/* Okunamayan girdi görünür olsun; o bilgi GİRİLMEMİŞ sayılıyor. */
function girdileri_denetle() {
    Array.prototype.forEach.call(document.querySelectorAll('input[inputmode]'), function (a) {
        var ham = (a.value || '').trim().replace(/,$/, ''), sebep = null, kap = a.closest('label');
        var eski = document.getElementById('uyari-' + a.id);
        if (ham !== '') {
            var d = C.sayi_oku(ham, a.dataset.tur || null);
            if (d === null || !isFinite(d)) sebep = 'Bu sayı okunamadı, girilmemiş sayılıyor. Örnek: 1.500,50';
            else if (d < 0) sebep = 'Eksi değer olamaz.';
        }
        a.classList.toggle('gecersiz', !!sebep);
        if (!sebep) {
            a.removeAttribute('aria-invalid');
            if (eski) { eski.remove(); a.removeAttribute('aria-describedby'); }
            return;
        }
        a.setAttribute('aria-invalid', 'true');
        if (!eski) {
            eski = el('span', 'girdi-uyari');
            eski.id = 'uyari-' + a.id;
            kap.appendChild(eski);
        }
        eski.textContent = sebep;
        a.setAttribute('aria-describedby', eski.id);
    });
}

function baglantilari_kur() {
    document.addEventListener('input', rakam_yaz, true);      /* önce biçim, sonra herkes okur */
    document.addEventListener('focusout', function (e) { rakam_bitir(e.target); if (e.target.matches('input[inputmode]')) girdileri_denetle(); });
    taslak_alanlari().forEach(function (i) {
        ['input', 'change'].forEach(function (t) {
            i.addEventListener(t, function () { girdileri_denetle(); taslak_kaydet(); guncelle(); });
        });
    });
    $('gAlan').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); $('gEmsalFiyat').focus(); } });
    $('gEmsalFiyat').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); this.blur(); } });

    Array.prototype.forEach.call(document.querySelectorAll('[data-hedef]'), function (b) { b.onclick = function () { sekme_ac(b.dataset.hedef); }; });
    Array.prototype.forEach.call(document.querySelectorAll('[data-git]'), function (b) { b.onclick = function () { sekme_ac('sParsel'); $('gAlan').focus(); }; });
    Array.prototype.forEach.call(document.querySelectorAll('dialog'), function (d) {
        d.addEventListener('click', function (e) {
            if (e.target === d || (e.target.closest && e.target.closest('[data-kapat]'))) pencere_kapat(d.id);
        });
    });

    $('ayarBtn').onclick = function () { tema_isaretle(); pencere_ac('ayarPencere'); };
    $('sifirlaBtn').onclick = function () { pencere_kapat('ayarPencere'); yeni_arsa(); };
    $('ornekBtn').onclick = function () { pencere_kapat('ayarPencere'); ornek_goster(); };
    $('tabanBtn').onclick = function () { pencere_kapat('ayarPencere'); taban_ac(); };
    $('fiyatYok').onclick = taban_ac;
    $('krokiHarita').onclick = harita_ac;
    $('haritaBtn').onclick = function () { pencere_kapat('ayarPencere'); harita_ac(); };
    $('kapsamKutu').onclick = function () {
        for (var i = 0; i < KARTLAR.length; i++) if (!kart_dolu(KARTLAR[i])) break;
        soru_ac(i % KARTLAR.length);
    };
    $('ozet').onclick = function () { sekme_ac('sRapor'); };
    $('defterYeni').onclick = yeni_arsa;
    $('yanYanaBtn').onclick = function () { yanYana = !yanYana; defter_ciz(); };
    $('kaydetForm').onsubmit = function (e) { e.preventDefault(); defter_ekle(true); };
    $('kaydetYeni').onclick = function () { defter_ekle(false); };
    $('soruKapat').onclick = soru_kapat;
    $('soruGeri').onclick = function () { soru_ilerle(-1); };
    $('soruIleri').onclick = function () { soru_ilerle(1); };
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && $('sSoru').classList.contains('acik') && !document.querySelector('dialog[open]')) soru_kapat();
    });
    Array.prototype.forEach.call($('temaSec').children, function (b) {
        b.onclick = function () {
            try { if (b.dataset.temaSec) localStorage.setItem(TEMA_ANAHTAR, b.dataset.temaSec); else localStorage.removeItem(TEMA_ANAHTAR); } catch (e) {}
            if (window.temaUygula) window.temaUygula();
            tema_isaretle();
        };
    });
    RENKLER.forEach(function (r) {
        var b = el('button', 'renk-nokta'), y = el('span', 'yuvar');
        b.type = 'button'; b.dataset.renk = r[0]; y.style.background = r[2];
        b.appendChild(y); b.appendChild(document.createTextNode(r[1]));
        b.onclick = function () { renk_uygula(r[0], true); };
        $('renkListe').appendChild(b);
    });
    var renk = null;
    try { renk = localStorage.getItem(RENK_ANAHTAR); } catch (e) {}
    renk_uygula(renk || 'varsayilan', false);

    /* Yeni sürüm düğmesi ayarların içinde: geldiğinde simgede nokta yanar.
       Kurulum tarifi sayfada açılır; pencere üstünü örtmesin diye kapanır. */
    var yer = document.querySelector('[data-kurulum-yeri]');
    new MutationObserver(function () { $('ayarNokta').hidden = !yer.querySelector('.guncelle-kapi'); }).observe(yer, { childList: true });
    yer.addEventListener('click', function (e) { if (e.target.closest('.kurulum-kapi')) pencere_kapat('ayarPencere'); }, true);

    var degisti = function () { sekme_ac(document.body.dataset.ekran); $('sSoru').classList.remove('acik'); guncelle(); };
    if (genis.addEventListener) genis.addEventListener('change', degisti);
    rapor_eylemleri_bagla();
}
function taban_ac() { pencere_ac('resmiTaban'); if (window.RayicHazirla) window.RayicHazirla(); }

function baslat() {
    ekrani_kur();
    baglantilari_kur();
    soru_goster(0);
    yenilik_goster();
    taslak_yukle();
    rakamlari_bitir();
    guncelle();
    defter_ciz();

    /* KALDIĞI YER: rapor ancak alan yazılıysa yeniden açılır. */
    var h = null;
    try { h = localStorage.getItem(SEKME_ANAHTAR); } catch (e) {}
    if (!h || !$(h) || h === 'sSoru' || (h !== 'sDefter' && !girdi_topla().alan)) h = 'sParsel';
    sekme_ac(h);

    /* Öteki sekme yazınca defter burada da tazelensin. */
    window.addEventListener('storage', function (o) { if (o.key === DEPO_ANAHTAR) defter_ciz(); });

    /* ?sekme=defter manifest kısayolu, ?ornek=1 mağaza görüntüsü için. */
    var par = new URLSearchParams(location.search), s = par.get('sekme');
    if (par.get('ornek')) { ornek_goster(); $('bildirim').hidden = true; }
    var adres = { parsel: 'sParsel', rapor: 'sRapor', imar: 'sImar', defter: 'sDefter' };
    if (s && adres[s]) sekme_ac(adres[s]);
}

window.arsaBildir = bildir;

/* Haritadan gelen ölçü: alan yazılır, köşeler krokide görünür. */
window.arsaAlanYaz = function (koseler, dogruluk, alan, kimlik) {
    olculen = { koseler: koseler, dogruluk: dogruluk || null, alan: alan };
    $('gKayit').value = kimlik || '';      /* haritada kaydedildiyse aynı kaydı sürdür */
    $('gAlan').value = bicimle(alan);
    $('gAlan').dispatchEvent(new Event('input', { bubbles: true }));
    pencere_kapat('haritaPencere');
    sekme_ac('sParsel');
    bildir('Ölçtüğünüz alan yazıldı.');
};

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', baslat); else baslat();

/* SINAMA YÜZEYİ, yalnız okuma: panoya çıkan metin sınanabilsin. */
window.ArayuzSinama = { rapor_metni: rapor_metni, girdi: girdi_topla };
})();

/* =====================================================================
   HARİTADAN ÖLÇ: yer seçimi + uydu görüntüsünde köşe işaretleme
   Leaflet yerelden ve ancak harita istenince yüklenir. Döşemeler internet
   ister; internet yoksa uygulamanın geri kalanı bozulmaz.
   ===================================================================== */
(function () {
'use strict';
if (typeof Yer === 'undefined') return;
var C = window.Cekirdek;
var metniKacir = window.metniKacir;
function $(id) { return document.getElementById(id); }
function el(etiket, sinif, metin) {
    var d = document.createElement(etiket);
    if (sinif) d.className = sinif;
    if (metin !== undefined) d.textContent = metin;
    return d;
}
function duz(s) { return String(s || '').split(' — ').join(', '); }
function sayiYaz(x, basamak) {
    return x.toLocaleString('tr-TR', { minimumFractionDigits: basamak, maximumFractionDigits: basamak });
}

/* ---------- Yer seçimi ---------- */
var sIl = $('pIl'), sIlce = $('pIlce'), sMah = $('pMahalle'), btn = $('pGetir'), sonuc = $('pSonuc'), yuklendi = false;

function bosalt(sec, metin) {
    sec.innerHTML = '';
    var o = el('option', null, metin);
    o.value = '';
    sec.appendChild(o);
}
function doldur(sec, liste) {
    bosalt(sec, 'Seçin');
    liste.forEach(function (v) {
        var o = el('option', null, typeof v === 'object' ? v.a + (v.t === 'k' ? ' (köy)' : '') : v);
        o.value = typeof v === 'object' ? v.a : v;
        sec.appendChild(o);
    });
    sec.disabled = false;
}
function durum(metin, sinif) { sonuc.innerHTML = ''; if (metin) sonuc.appendChild(el('p', sinif || 'ince', metin)); }
function dugmeDurumu() { btn.disabled = !(sIl.value && sIlce.value && sMah.value); }

/* Bilgisayarda kimse arsanın başında değildir: yer seçme açık gelir */
if (matchMedia('(min-width: 900px) and (hover: hover)').matches) $('parselKutu').open = true;
$('parselKutu').addEventListener('toggle', function () {
    if (!this.open || yuklendi) return;
    yuklendi = true;
    durum('Liste bir kez iner, sonra çevrimdışı da çalışır…');
    Yer.iller().then(function (l) { doldur(sIl, l); durum(''); }).catch(function (e) {
        yuklendi = false;
        durum('Yerleşim listesi yüklenemedi (' + (e.message || 'ağ hatası') + '). Alanı elle yazabilirsiniz.', 'uyari-satir');
    });
});
sIl.addEventListener('change', function () {
    bosalt(sIlce, sIl.value ? 'Seçin' : 'Önce il'); sIlce.disabled = true;
    bosalt(sMah, 'Önce ilçe'); sMah.disabled = true;
    dugmeDurumu();
    if (sIl.value) Yer.ilceler(sIl.value).then(function (l) { doldur(sIlce, l); });
});
sIlce.addEventListener('change', function () {
    bosalt(sMah, sIlce.value ? 'Seçin' : 'Önce ilçe'); sMah.disabled = true;
    dugmeDurumu();
    if (sIlce.value) Yer.yerlesimler(sIl.value, sIlce.value).then(function (l) { doldur(sMah, l); });
});
sMah.addEventListener('change', dugmeDurumu);
btn.addEventListener('click', function () {
    btn.disabled = true;
    durum('Haritada aranıyor…');
    Yer.konumBul(sIl.value, sIlce.value, sMah.value).catch(function () { return null; }).then(function (k) {
        btn.disabled = false;
        if (!k) { durum('Bu mahalle haritada bulunamadı. İnternet bağlantınızı kontrol edin ya da “Buradayım” deyin.', 'uyari-satir'); return; }
        durum('');
        goster(k, sMah.value, null);
    });
});

/* "BURADAYIM": liste seçtirmeden haritayı durulan yerde açar. Koordinat
   telefonda; bu yol dış servise yer adı sormaz. */
$('pBurada').addEventListener('click', function () {
    var b = this, d = $('pBuradaDurum'), engel = konumDestegi();
    if (engel) { d.textContent = engel; return; }
    b.disabled = true;
    d.textContent = 'Konumunuz alınıyor…';
    navigator.geolocation.getCurrentPosition(function (p) {
        b.disabled = false;
        d.textContent = '';
        var a = p.coords.accuracy;
        goster({ enlem: p.coords.latitude, boylam: p.coords.longitude }, 'Bulunduğunuz yer',
               { dogruluk: typeof a === 'number' && isFinite(a) ? a : null });
    }, function (h) { b.disabled = false; d.textContent = konumHatasi(h); },
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
});
$('yerDegis').addEventListener('click', function () { haritaGizle(true); });

/* Sessiz düğme, bozuk düğmeden ayırt edilemez: her ret sebebiyle yazılır. */
    function konumDestegi() {
        if (!navigator.geolocation) {
            return 'Bu tarayıcı konum özelliğini desteklemiyor.';
        }
        /* isSecureContext yoksa (cok eski tarayici) protokole bakiyoruz. */
        var guvenli = (typeof window.isSecureContext === 'boolean')
            ? window.isSecureContext
            : (location.protocol === 'https:' || location.hostname === 'localhost');
        if (!guvenli) {
            return 'Konum yalnızca güvenli bağlantıda (https) çalışır. ' +
                   'Uygulamayı adres çubuğundan açtıysanız köşeleri ' +
                   'haritaya dokunarak işaretleyebilirsiniz.';
        }
        return null;
    }

    function konumHatasi(h) {
        if (!h) { return 'Konum alınamadı.'; }
        if (h.code === 1) {
            return 'Konum izni verilmedi. Tarayıcının adres çubuğundaki ' +
                   'kilit simgesinden izin verebilir ya da köşeleri ' +
                   'haritaya dokunarak işaretleyebilirsiniz.';
        }
        if (h.code === 2) {
            return 'Konum alınamadı (uydu sinyali yok). Açık alana çıkıp ' +
                   'yeniden deneyin.';
        }
        if (h.code === 3) {
            return 'Konum zaman aşımına uğradı. Yeniden deneyin.';
        }
        return 'Konum alınamadı.';
    }

/* ---------- Harita ---------- */
var hazir = false, bekleyen = null, harita = null;
function leafletYukle() {
    if (hazir) return Promise.resolve();
    if (bekleyen) return bekleyen;
    bekleyen = new Promise(function (c, h) {
        var css = document.createElement('link'), s = document.createElement('script');
        css.rel = 'stylesheet'; css.href = 'leaflet/leaflet.css';
        document.head.insertBefore(css, document.head.querySelector('link[rel="stylesheet"]'));
        s.src = 'leaflet/leaflet.js';
        s.onload = function () { hazir = true; c(); };
        s.onerror = function () { bekleyen = null; s.remove(); h(new Error('harita kitaplığı yüklenemedi')); };
        document.head.appendChild(s);
    });
    return bekleyen;
}
function haritaGizle(gizli) {
    $('haritaKap').hidden = gizli;
    $('yerSec').hidden = !gizli;
    $('yerDegis').hidden = gizli;
}

function goster(konum, ad, konumdan) {      /* konumdan: {dogruluk} ya da null */
    haritaGizle(false);
    var kap = $('haritaKap');
    if (harita) { harita.remove(); harita = null; }
    kap.innerHTML = '<p class="p-govde">Harita yükleniyor…</p>';
    leafletYukle().then(function () {
        kap.innerHTML = '';
        var kutu = el('div', 'parsel-harita');
        kap.appendChild(kutu);
        harita = L.map(kutu).setView([konum.enlem, konum.boylam], konumdan ? 18 : 15);
        /* Karo koşulları: OSM adresi alt alan adsız, atıf bağlantılı ve görünür. */
        var uydu = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
            { maxZoom: 19, attribution: 'Uydu: Esri, Maxar, Earthstar Geographics' });
        var sokak = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',
            { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> katkıcıları' });
        harita.attributionControl.setPrefix('Leaflet');
        uydu.addTo(harita);
        L.control.layers({ 'Uydu': uydu, 'Sokak': sokak }, null, { collapsed: false }).addTo(harita);
        /* circleMarker: resim dosyası istemez, çevrimdışı da çizilir. */
        L.circleMarker([konum.enlem, konum.boylam], { radius: 8, weight: 3, color: '#fff', fillColor: '#9c3414', fillOpacity: 1 })
            .addTo(harita).bindPopup('<b>' + metniKacir(ad || '') + '</b><br>' + (konumdan ? 'Telefonunuzun bulduğu konum' : 'Mahalle merkezi'));
        if (konumdan && konumdan.dogruluk > 0) {      /* "buradayım" nokta değil, dairedir */
            L.circle([konum.enlem, konum.boylam], { radius: konumdan.dogruluk, color: '#4da3ff', weight: 1, fillOpacity: .08, interactive: false }).addTo(harita);
        }
        olcumKur(harita, kap, konumdan);
        setTimeout(function () { if (harita) harita.invalidateSize(); }, 60);
    }).catch(function () {
        kap.innerHTML = '';
        kap.appendChild(el('p', 'p-govde', 'Harita yüklenemedi, internet gerekiyor. Alanı elle yazabilirsiniz.'));
    });
}

function mesafe(a, b) { return C.nokta_mesafesi(a, b); }
/* Köşedeki konum hatası d ise alan en çok çevre × d kadar oynar. */
function alanBelirsizligi(noktalar, d) {
    var cev = d > 0 ? C.parsel_cevresi(noktalar, true) : null;
    return cev === null ? null : cev * d;
}

function olcumKur(harita, kap, konumdan) {
    var noktalar = [], isaretler = [], dogruluklar = [], cizim = null, kayitKatmani = [], kaydedildi = false;
    var panel = el('div', 'harita-panel'), satir1 = el('div', 'harita-olcum'), satir2 = el('div', 'harita-olcum');
    var sonucKutu = el('p', 'harita-olcum-sonuc'), durumKutu = el('p', 'ince');
    [sonucKutu, durumKutu].forEach(function (x) { x.setAttribute('role', 'status'); x.setAttribute('aria-live', 'polite'); });
    function soyle(m) { durumKutu.textContent = m || ''; }
    function dugme(yer, sinif, metin, is) {
        var b = el('button', sinif, metin);
        b.type = 'button'; b.addEventListener('click', is);
        yer.appendChild(b);
        return b;
    }
    function enBuyuk() { return Math.max.apply(null, [0].concat(dogruluklar)); }

    var burada = dugme(satir1, 'ikincil', 'Köşedeyim, ekle', function () {
        var engel = konumDestegi();
        if (engel) { soyle(engel); return; }
        burada.disabled = true;
        soyle('Konum alınıyor…');
        navigator.geolocation.getCurrentPosition(function (k) {
            burada.disabled = false;
            var d = typeof k.coords.accuracy === 'number' && isFinite(k.coords.accuracy) ? k.coords.accuracy : 0;
            koseEkle(L.latLng(k.coords.latitude, k.coords.longitude), d);
            harita.setView([k.coords.latitude, k.coords.longitude], Math.max(harita.getZoom(), 18));
            soyle(d ? 'Köşe eklendi. Konum doğruluğu ±' + sayiYaz(d, 0) + ' m.' : 'Köşe eklendi.');
        }, function (h) { burada.disabled = false; soyle(konumHatasi(h)); },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
    });
    var geri = dugme(satir1, 'ikincil', 'Geri al', function () {
        if (!noktalar.length) return;
        noktalar.pop(); dogruluklar.pop(); harita.removeLayer(isaretler.pop());
        ciz();
    });
    var temizle = dugme(satir1, 'ikincil', 'Temizle', function () {
        noktalar.length = dogruluklar.length = 0;
        isaretler.forEach(function (m) { harita.removeLayer(m); });
        isaretler.length = 0;
        ciz();
    });
    var kaydet = dugme(satir2, 'ikincil', 'Kaydet', function () {
        var s = window.defter_haritadan_ekle(noktalar, enBuyuk());     /* tek kapı: çekirdek denetler */
        if (!s.tamam) { soyle(duz(s.mesaj)); return; }
        kaydedildi = s.kimlik;
        soyle('“' + duz(s.ad) + '” deftere kaydedildi.');
        kayitlariCiz(); tazele();
    });
    var kullan = dugme(satir2, 'birincil', 'Bu alanı kullan', function () {
        window.arsaAlanYaz(noktalar.map(function (n) { return { lat: n.lat, lng: n.lng }; }), enBuyuk(), Math.round(C.parsel_alani(noktalar)), kaydedildi || '');
    });

    var kayitlar = el('details', 'ayrinti'), kayitBas = el('summary'), kayitListe = el('div');
    kayitlar.appendChild(kayitBas); kayitlar.appendChild(kayitListe);

    var not = el('details', 'ayrinti');
    not.appendChild(el('summary', null, 'Resmî sınır değildir'));
    not.appendChild(el('p', null, 'Bu ölçü, haritada SİZİN işaretlediğiniz köşelere göre hesaplanır. Tapu ve kadastro ölçüsü için ' +
        'TKGM Parsel Sorgu kaydı esastır: ada ve parsel numaranızla resmî alanı görüp “Arsa alanı” kutusuna yazın.'));
    not.appendChild(el('p', null, konumdan
        ? 'İşaret telefonunuzun bulduğu konumu, mavi çember o konumun ne kadar şaşabileceğini gösterir.'
        : 'İşaret mahallenin MERKEZİNİ gösterir, arsanızı değil. Haritayı yakınlaştırıp kendi arsanızı bulun.'));
    not.appendChild(el('p', null, 'Harita döşemeleri OpenStreetMap ve Esri sunucularından gelir; bu istekler baktığınız konumu o ' +
        'sunuculara bildirir. Harita internet ister, hesaplar ve defteriniz çevrimdışı çalışır.'));
    not.appendChild(el('p', null, duz(Yer.KAYNAK)));
    var tkgm = el('a', 'bag', 'Tapudaki resmî alan: TKGM Parsel Sorgu');
    tkgm.href = Yer.tkgm_adresi(); tkgm.target = '_blank'; tkgm.rel = 'noopener noreferrer';

    function tazele() {
        var gecerli = noktalar.length >= 3 && !C.alan_kendini_kesiyor(noktalar) && C.parsel_alani(noktalar) > 0;
        kaydet.disabled = !gecerli || kaydedildi;         /* aynı çizim iki kez kaydedilmesin */
        kaydet.textContent = kaydedildi ? 'Kaydedildi' : 'Kaydet';
        kullan.disabled = !gecerli;
        geri.disabled = temizle.disabled = !noktalar.length;
    }
    function koseEkle(ll, d) {
        noktalar.push(ll); dogruluklar.push(d || 0);
        isaretler.push(L.circleMarker(ll, { radius: 6, color: '#fff', weight: 2, fillColor: '#ff2d9b', fillOpacity: 1, interactive: false }).addTo(harita));
        ciz();
    }
    function ciz() {
        kaydedildi = false;
        if (cizim) { harita.removeLayer(cizim); cizim = null; }
        if (noktalar.length === 2) cizim = L.polyline(noktalar, { color: '#ff2d9b', weight: 3, interactive: false }).addTo(harita);
        else if (noktalar.length > 2) cizim = L.polygon(noktalar, { color: '#ff2d9b', weight: 3, fillOpacity: .18, interactive: false }).addTo(harita);
        tazele(); yaz(); soyle('');
    }
    function yaz() {
        var n = noktalar.length, s = sonucKutu, ek;
        s.textContent = '';
        if (n < 2) { s.textContent = n ? 'Bir köşe işaretlendi, devam edin.' : 'Arsanın köşelerine sırayla dokunun.'; return; }
        if (n === 2) {
            var d = mesafe(noktalar[0], noktalar[1]);
            s.textContent = d === null ? 'Mesafe ölçülemedi.' : 'Mesafe: ' + sayiYaz(d, 1) + ' m';
            return;
        }
        var alan = C.parsel_alani(noktalar), cev = C.parsel_cevresi(noktalar, true);
        if (alan === null || cev === null) { s.textContent = 'Alan ölçülemedi.'; return; }
        /* Kendini kesen çokgende sayı YAZILMAZ: yanlış olduğu bilinen sayı ekranda durmaz. */
        if (C.alan_kendini_kesiyor(noktalar)) {
            s.textContent = 'Kenarlar kesişiyor, alan hesaplanmadı.';
            s.appendChild(el('small', null, 'Köşeleri arsanın çevresini dolaşır gibi sırayla işaretleyin.'));
            return;
        }
        s.textContent = sayiYaz(alan, 0) + ' m² (' + sayiYaz(alan / 1000, 2) + ' dönüm)';
        ek = 'Çevre ' + sayiYaz(cev, 0) + ' m, ' + n + ' köşe.';
        var bel = alanBelirsizligi(noktalar, enBuyuk());
        if (bel !== null && alan > 0) ek += ' Konum hatasıyla alan en çok ±' + sayiYaz(bel, 0) + ' m² (±%' + sayiYaz(bel / alan * 100, 0) + ') oynayabilir.';
        s.appendChild(el('small', null, ek));
    }

    /* Kayıtlı arsalar mavi, şimdiki çizim pembe: karışmasın. */
    function kayitlariCiz() {
        kayitKatmani.forEach(function (k) { harita.removeLayer(k); });
        kayitKatmani.length = 0;
        kayitListe.innerHTML = '';
        var l = window.defter_koseli_kayitlar();
        kayitlar.hidden = !l.length;
        kayitBas.textContent = 'Kayıtlı arsalarım (' + l.length + ')';
        l.forEach(function (k) {
            var a = C.parsel_alani(k.koseler), am = a === null ? 'alan okunamadı' : sayiYaz(a, 0) + ' m²';
            var p = L.polygon(k.koseler.map(function (n) { return [n.lat, n.lng]; }), { color: '#4da3ff', weight: 2, fillOpacity: .1 }).addTo(harita);
            p.bindPopup('<b>' + metniKacir(duz(k.ad)) + '</b><br>' + am);
            kayitKatmani.push(p);
            var r = el('div', 'harita-kayit-satir');
            r.appendChild(el('span', null, duz(k.ad) + ', ' + am));
            dugme(r, 'ikincil dar', 'Göster', function () { harita.fitBounds(p.getBounds(), { padding: [30, 30] }); });
            dugme(r, 'ikincil dar', 'Sil', function () {
                window.arsaOnayla('“' + duz(k.ad) + '” kaydı silinsin mi? Geri alınamaz.', function () {
                    window.defter_sil_kimlikle(k.kimlik);
                    kayitlariCiz();
                    soyle('“' + duz(k.ad) + '” silindi.');
                });
            });
            kayitListe.appendChild(r);
        });
    }

    [sonucKutu, durumKutu, satir1, satir2, kayitlar, not, tkgm].forEach(function (x) { panel.appendChild(x); });
    kap.appendChild(panel);
    kayitlariCiz(); tazele(); yaz();
    harita.on('click', function (o) { koseEkle(o.latlng, 0); });
}
})();
