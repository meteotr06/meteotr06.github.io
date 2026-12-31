// ================= SAYFA YARDIMCILARI =================
// Her araç sayfasının ortak parçaları: üst bar, alt bilgi, tema, sayı kutuları.
// Hesap yok — hesap hesap.js'de. Burada sadece ekran işi var.

const ARACLAR = [
    { yol: "net-maas-hesaplama.html", ad: "Net Maaş", aciklama: "Brütten nete, 12 ayın tamamı", grup: "Maaş ve Çalışma", anahtar: "brüt net maaş bordro sgk gelir vergisi damga kesinti asgari ücret 2026 işçi çalışan" },
    { yol: "butce-hesaplama.html", ad: "Bütçe", aciklama: "Gelir, gider ve kalanla ne yapılır", grup: "Ev ve Yaşam", anahtar: "aylık bütçe gider gelir tasarruf harcama para yönetimi 50 30 20 kural" },
    { yol: "kidem-tazminati-hesaplama.html", ad: "Kıdem Tazminatı", aciklama: "Kıdem + ihbar, tavan dahil", grup: "Maaş ve Çalışma", anahtar: "kıdem ihbar tazminat işten çıkarma ayrılma tavan yıl hizmet" },
    { yol: "kredi-hesaplama.html", ad: "Kredi Taksiti", aciklama: "Aylık taksit ve ödeme planı", grup: "Kredi ve Borç", anahtar: "kredi taksit ihtiyaç konut taşıt faiz annüite ödeme planı kkdf bsmv banka" },
    { yol: "mevduat-faizi-hesaplama.html", ad: "Mevduat Faizi", aciklama: "Vade sonu net getiri", grup: "Birikim", anahtar: "mevduat vadeli hesap faiz getiri stopaj banka birikim tl" },
    { yol: "kdv-hesaplama.html", ad: "KDV", aciklama: "Dahil / hariç ayırma", grup: "Ticaret", anahtar: "kdv katma değer vergisi dahil hariç fatura yüzde 20 10 1 ticaret" },
    { yol: "yakit-maliyeti-hesaplama.html", ad: "Yakıt Maliyeti", aciklama: "Yol kaç lira tutar", grup: "Araç", anahtar: "yakıt benzin mazot motorin lpg yol masrafı km litre araç seyahat tatil" },
    { yol: "elektrik-tuketimi-hesaplama.html", ad: "Elektrik Tüketimi", aciklama: "Cihaz ayda kaç lira", grup: "Ev ve Yaşam", anahtar: "elektrik kwh fatura tüketim cihaz klima kombi buzdolabı watt enerji" },
    { yol: "yuzde-hesaplama.html", ad: "Yüzde Hesaplama", aciklama: "İndirim, zam, değişim", grup: "Genel", anahtar: "yüzde indirim zam artış azalış oran hesaplama kaçtır kaç yüzde" },
    { yol: "tarih-hesaplama.html", ad: "Tarih ve Yaş", aciklama: "İki tarih arası, yaş", grup: "Genel", anahtar: "tarih gün hesaplama yaş kaç gün kaldı iki tarih arası doğum günü" },
    { yol: "vade-farki-hesaplama.html", ad: "Vade Farkı", aciklama: "Peşin mi taksit mi", grup: "Kredi ve Borç", anahtar: "vade farkı peşin taksit hangisi kârlı alışveriş fiyat karşılaştırma" },
    { yol: "vucut-kitle-indeksi-hesaplama.html", ad: "Vücut Kitle İndeksi", aciklama: "BKİ ve ideal kilo", grup: "Sağlık", anahtar: "vki bki kilo boy ideal kilo obezite zayıf fazla kilolu sağlık" },
    { yol: "kalori-ihtiyaci-hesaplama.html", ad: "Kalori İhtiyacı", aciklama: "Günlük kalori ve hedefler", grup: "Sağlık", anahtar: "kalori bmh bazal metabolizma diyet kilo verme alma günlük ihtiyaç" },
    { yol: "net-hesaplama.html", ad: "Sınav Neti", aciklama: "Doğru, yanlış, net", grup: "Okul", anahtar: "net doğru yanlış sınav tyt ayt kpss puan test soru" },
    { yol: "kredi-karti-asgari-odeme-hesaplama.html", ad: "Kart Asgari Ödeme", aciklama: "Borç kaç ayda biter", grup: "Kredi ve Borç", anahtar: "kredi kartı asgari ödeme borç kapatma faiz kart borcu taksit" },
    { yol: "maas-zammi-hesaplama.html", ad: "Maaş Zammı", aciklama: "Zam enflasyonu karşıladı mı", grup: "Maaş ve Çalışma", anahtar: "maaş zam enflasyon reel artış refah payı memur işçi zam oranı" },
    { yol: "altin-hesaplama.html", ad: "Altın Hesaplama", aciklama: "Çeyrek, gram, ayar", grup: "Birikim", anahtar: "altın gram çeyrek yarım tam cumhuriyet ata 22 ayar 14 ayar bilezik milyem" },
    { yol: "kira-artisi-hesaplama.html", ad: "Kira Artışı", aciklama: "Yasal üst sınır (TÜFE)", grup: "Ev ve Yaşam", anahtar: "kira zam artış tüfe yasal sınır ev sahibi kiracı konut oran" },
    { yol: "birikim-hesaplama.html", ad: "Birikim", aciklama: "Bileşik getiri ve reel karşılık", grup: "Birikim", anahtar: "birikim bileşik faiz düzenli yatırım tasarruf gelecek değer reel" },
    { yol: "ne-kadar-kredi-cekebilirim.html", ad: "Kredi Limiti", aciklama: "Gelire göre çekilebilir tutar", grup: "Kredi ve Borç", anahtar: "kredi limiti ne kadar çekebilirim gelir taksit oranı uygunluk" },
    { yol: "fazla-mesai-hesaplama.html", ad: "Fazla Mesai", aciklama: "Saat ücreti ve 1,5 kat", grup: "Maaş ve Çalışma", anahtar: "fazla mesai saat ücreti 1,5 kat ek çalışma hafta tatili bayram" },
    { yol: "yillik-izin-hesaplama.html", ad: "Yıllık İzin", aciklama: "Kaç gün, ne kadar ücret", grup: "Maaş ve Çalışma", anahtar: "yıllık izin kaç gün ücretli izin kıdem yıl izin ücreti" },
    { yol: "bagkur-primi-hesaplama.html", ad: "Bağ-Kur Primi", aciklama: "4/b aylık prim ve 5 puanlık indirim", grup: "Maaş ve Çalışma", anahtar: "bağkur bag-kur 4b esnaf prim sgk beyan kazanç indirim 5 puan serbest meslek şirket ortağı emeklilik" },
    { yol: "askerlik-borclanmasi-hesaplama.html", ad: "Askerlik Borçlanması", aciklama: "Askerlik süresini prim günü saydırma bedeli", grup: "Maaş ve Çalışma", anahtar: "askerlik borçlanma sgk prim günü emeklilik er erbaş yedek subay 5510 41 gün satın alma bedel" },
    { yol: "rapor-parasi-hesaplama.html", ad: "Rapor Parası", aciklama: "SGK geçici iş göremezlik ödeneği", grup: "Maaş ve Çalışma", anahtar: "rapor parası iş göremezlik ödeneği sgk istirahat hastalık iş kazası meslek hastalığı yatarak ayakta tedavi prim gün sağlık raporu" },
    { yol: "emeklilik-sartlari-hesaplama.html", ad: "Emeklilik Şartları", aciklama: "Hangi şart tamam, hangisi ne kadar eksik", grup: "Maaş ve Çalışma", anahtar: "emeklilik eyt sigorta başlangıcı prim gün sigortalılık süresi yaş şartı 4a ssk 5000 7000 7200 kademeli sgk" },
    { yol: "issizlik-maasi-hesaplama.html", ad: "İşsizlik Maaşı", aciklama: "Tutar ve süre", grup: "Maaş ve Çalışma", anahtar: "işsizlik maaşı ödeneği işkur kaç ay ne kadar prim gün" },
    { yol: "birim-cevirme.html", ad: "Birim Çevirme", aciklama: "Uzunluk, ağırlık, sıcaklık, alan", grup: "Genel", anahtar: "birim çevirme dönüştürme inç fit mil libre pound ons dönüm hektar fahrenhayt kelvin galon knot metre kilo" },
    { yol: "sayi-yaziyla-yazma.html", ad: "Sayı Yazıyla", aciklama: "Çek ve senet için tutar yazımı", grup: "Genel", anahtar: "sayı yazıyla rakam yazı çek senet tutar yazımı bin lira kuruş nasıl yazılır" },
    { yol: "not-ortalamasi-hesaplama.html", ad: "Not Ortalaması", aciklama: "Kredili ağırlıklı ortalama", grup: "Okul", anahtar: "not ortalaması ağırlıklı kredi gano ortalama okul üniversite ders dönem" },
    { yol: "boya-fayans-hesaplama.html", ad: "Boya ve Fayans", aciklama: "Oda kaç litre boya, kaç karo", grup: "Ev ve Yaşam", anahtar: "boya litre fayans karo seramik metrekare oda duvar tavan badana tadilat m2" },
    { yol: "alan-cevre-hacim-hesaplama.html", ad: "Alan, Çevre, Hacim", aciklama: "Kare, daire, üçgen, silindir…", grup: "Genel", anahtar: "alan çevre hacim geometri kare dikdörtgen üçgen daire yamuk küp silindir küre koni metrekare metreküp yüzey heron pi yarıçap" },
    { yol: "ortalama-standart-sapma-hesaplama.html", ad: "Ortalama ve Sapma", aciklama: "Medyan, mod, standart sapma", grup: "Okul", anahtar: "ortalama medyan mod standart sapma varyans istatistik çeyrek aykırı değer aritmetik dizi excel" },
    { yol: "saat-sure-hesaplama.html", ad: "Saat ve Süre", aciklama: "Mesai süresi, süre toplama", grup: "Genel", anahtar: "saat süre mesai vardiya çalışma dakika ondalık gece vardiyası mola bordro puantaj zaman fark" },
    { yol: "veraset-vergisi-hesaplama.html", ad: "Veraset Vergisi", aciklama: "Miras ve bağışta vergi, istisna ve taksit", grup: "Ev ve Yaşam", anahtar: "veraset intikal vergisi miras bağış hibe ivazsız istisna füruğ eş kardeş tereke hisse taksit 7338" },
    { yol: "tapu-harci-hesaplama.html", ad: "Tapu Harcı", aciklama: "Alıcı ve satıcı ne kadar öder", grup: "Ev ve Yaşam", anahtar: "tapu harcı ev alım satım gayrimenkul konut arsa devir rayiç döner sermaye binde 20 masraf" },
    { yol: "emlak-vergisi-hesaplama.html", ad: "Emlak Vergisi", aciklama: "Konut, iş yeri, arsa; taksitler", grup: "Ev ve Yaşam", anahtar: "emlak vergisi bina arsa arazi işyeri belediye taksit muafiyet emekli değerli konut vergisi büyükşehir" },
    { yol: "kar-marji-hesaplama.html", ad: "Kâr Marjı", aciklama: "Satış fiyatı, marj ve markup", grup: "Ticaret", anahtar: "kâr marjı markup satış fiyatı maliyet esnaf ticaret e-ticaret komisyon kârlılık fiyatlandırma zarar" },
    { yol: "iskonto-hesaplama.html", ad: "İskonto", aciklama: "Ardışık indirimde gerçek oran", grup: "Ticaret", anahtar: "iskonto indirim ardışık kademeli liste fiyatı net fiyat bayi toptan kampanya ihale teklif" },
    { yol: "dogalgaz-faturasi-hesaplama.html", ad: "Doğalgaz Faturası", aciklama: "m³'ten kWh'a, sayaçtan faturaya", grup: "Ev ve Yaşam", anahtar: "doğalgaz fatura m3 metreküp kwh sayaç ısıl değer kombi ısınma abonelik igdaş başkentgaz" },
    { yol: "dogum-izni-hesaplama.html", ad: "Doğum İzni", aciklama: "24 hafta — yeni düzenleme", grup: "Maaş ve Çalışma", anahtar: "doğum izni analık izni süt izni babalık izni 24 hafta 16 hafta hamile gebe çoğul ücretsiz izin sgk analık ödeneği 7578" },
    { yol: "gecikme-zammi-hesaplama.html", ad: "Gecikme Zammı", aciklama: "Geç ödenen vergi borcunun yükü", grup: "Genel", anahtar: "gecikme zammı faizi vergi borcu geç ödeme vade 6183 vuk 112 ay kesri günlük aylık oran borç" },
    { yol: "damga-vergisi-hesaplama.html", ad: "Damga Vergisi", aciklama: "Kira ve sözleşmede vergi, istisna şartı", grup: "Ev ve Yaşam", anahtar: "damga vergisi kira sözleşmesi kontrat mukavele işyeri konut kefil istisna binde sözleşme bedeli ücret azami 488" },
    { yol: "kira-stopaji-hesaplama.html", ad: "Kira Stopajı", aciklama: "İşyeri kirasında brüt-net ve beyan sınırı", grup: "Ev ve Yaşam", anahtar: "kira stopaj tevkifat işyeri dükkan ofis brüt net kiracı kiraya veren gvk 94 beyan sınırı mahsup vergi" },
    { yol: "kira-geliri-vergisi-hesaplama.html", ad: "Kira Geliri Vergisi", aciklama: "İstisna, götürü/gerçek gider", grup: "Ev ve Yaşam", anahtar: "kira geliri vergisi gmsi beyanname istisna götürü gider gerçek gider ev sahibi mart temmuz taksit hazır beyan stopaj" },
    { yol: "gebelik-haftasi-hesaplama.html", ad: "Gebelik Haftası", aciklama: "Tahmini doğum tarihi", grup: "Sağlık", anahtar: "gebelik haftası hamilelik kaçıncı hafta tahmini doğum tarihi naegele son adet trimester üç ay bebek" },
    { yol: "kiralamak-mi-satin-almak-mi.html", ad: "Kirala mı Al mı", aciklama: "Ev: dürüst karşılaştırma", grup: "Ev ve Yaşam", anahtar: "ev almak kiralamak kira mı taksit mi konut kredisi peşinat fırsat maliyeti yatırım başabaş değer artışı" },
    { yol: "elektrikli-arac-sarj-maliyeti.html", ad: "Şarj Maliyeti", aciklama: "Elektrikli araç vs benzinli", grup: "Araç", anahtar: "elektrikli araç şarj maliyeti kwh 100 km benzinli karşılaştırma ev şarjı istasyon hızlı şarj togg tesla menzil" },
    { yol: "trafik-cezasi-hesaplama.html", ad: "Trafik Cezası", aciklama: "Erken ödeme indirimi ve geciktirmenin bedeli", grup: "Araç", anahtar: "trafik cezası indirim erken ödeme peşin yüzde 25 itiraz tebligat gecikme faizi zammı idari para cezası 2918 115" },
    { yol: "arac-satis-noter-hesaplama.html", ad: "Araç Satış Noteri", aciklama: "Noter harcı, ücret ve toplam masraf", grup: "Araç", anahtar: "noter araç satış devir harç kasko değeri binde 2 asgari galerici yetki belgesi ikinci el" },
    { yol: "mtv-hesaplama.html", ad: "MTV", aciklama: "Motorlu taşıtlar vergisi ve iki taksiti", grup: "Araç", anahtar: "mtv motorlu taşıtlar vergisi araç vergisi otomobil vergi ocak temmuz taksit motor hacmi taşıt değeri yaş tarife trafik" },
    { yol: "araba-masrafi-hesaplama.html", ad: "Araba Masrafı", aciklama: "Değer kaybı dahil gerçek maliyet", grup: "Araç", anahtar: "araba masrafı araç gideri sahip olma maliyeti değer kaybı amortisman mtv kasko sigorta bakım lastik km başına otomobil" },
    { yol: "lpg-donusum-amortisman-hesaplama.html", ad: "LPG Amortismanı", aciklama: "Kaç ayda kendini çıkarır", grup: "Araç", anahtar: "lpg dönüşüm amortisman tasarruf benzin karşılaştırma otogaz tüp montaj kaç ayda amorti başabaş" }
];

// ---------- Rehberler ----------
// İnsanlar tek bir hesapla değil, bir DURUMLA gelir: "işten çıkarıldım".
// Rehber o durumu anlatır ve her adımda doğru hesap aracına yollar.
const REHBERLER = [
    { yol: "isten-cikarildim-haklarim.html", ad: "İşten çıkarıldım, haklarım neler?",
      aciklama: "Kıdem, ihbar, izin, fazla mesai ve işsizlik maaşı — hangi durumda hangisi",
      gruplar: ["Maaş ve Çalışma"],
      anahtar: "işten çıkarıldım kovuldum haklarım kıdem ihbar tazminat işsizlik maaşı istifa ibraname arabuluculuk fesih" },
    { yol: "ev-alirken-rehberi.html", ad: "Ev alırken: baştan sona",
      aciklama: "Bütçe, kredi, tapu harcı, görünmeyen masraflar ve tapuda kontrol listesi",
      gruplar: ["Ev ve Yaşam", "Kredi ve Borç"],
      anahtar: "ev almak konut satın alma tapu masraf ekspertiz emlakçı komisyon dask iskan kat mülkiyeti irtifak düşük beyan peşinat" },
    { yol: "bordro-nasil-okunur.html", ad: "Bordronuzu nasıl okursunuz?",
      aciklama: "Kesintiler, kümülatif matrah ve maaşın yıl içinde neden azaldığı",
      gruplar: ["Maaş ve Çalışma"],
      anahtar: "bordro maaş kesinti sgk işsizlik gelir vergisi damga kümülatif matrah vergi dilimi asgari ücret istisnası işveren maliyeti" }
];

function rehberleriCiz(hedefId) {
    const k = document.getElementById(hedefId);
    if (!k || !REHBERLER.length) return;
    k.innerHTML = `<h2 class="bolum-adi">Rehberler</h2>
        <div class="arac-liste">${REHBERLER.map(r => aracSatiri(r, true)).join("")}</div>`;
}

// ---------- Araç satırı ve arama (ana sayfa ile arama penceresi ortak) ----------
function aracSatiri(a, yalin) {
    return `<a class="arac-satir" href="${a.yol}"><b>${a.gruplar && yalin !== true ? "Rehber: " : ""}${a.ad}</b><span>${a.aciklama}</span></a>`;
}

const SIK_ARACLAR = ["net-maas-hesaplama.html", "kredi-hesaplama.html", "kidem-tazminati-hesaplama.html",
                     "kira-artisi-hesaplama.html", "kdv-hesaplama.html", "butce-hesaplama.html"];

/* Son açılan araçlar: yalnız bu cihazda, yalnız araç adı (bkz. gecmiseEkle). */
function sonAraclar(haric) {
    let g = [];
    try { g = JSON.parse(localStorage.getItem("hesapGecmis") || "[]"); } catch (e) { }
    if (!Array.isArray(g)) return [];
    return g.filter(y => y !== haric).map(y => ARACLAR.find(a => a.yol === y)).filter(Boolean);
}

/* Eşleşenler puanlanır: addaki eşleşme en değerli, anahtar kelime en az.
   3 harften kısa aramada kelime İÇİNDE aranmaz: yoksa "ev" yazan "Mevduat"ı bulur. */
function aracPuani(a, kelimeler, sira) {
    const ad = sadelestir(a.ad), acik = sadelestir(a.aciklama);
    const grup = sadelestir(a.grup), anah = sadelestir(a.anahtar);
    let puan = 0;
    for (const k of kelimeler) {
        const ic = k.length >= 3;
        const basi = (m) => m.split(/\s+/).some(w => w.startsWith(k));
        if (basi(ad)) puan += 100;
        else if (ic && ad.indexOf(k) >= 0) puan += 60;
        else if (basi(acik)) puan += 30;
        else if (ic && acik.indexOf(k) >= 0) puan += 20;
        else if (basi(grup)) puan += 15;
        else if (basi(anah)) puan += 10;
        else if (ic && anah.indexOf(k) >= 0) puan += 5;
        else return 0;   // kelimelerden biri hiç geçmiyorsa eşleşme yok
    }
    // Eşit puanda liste sırası belirler; ARACLAR en çok aranandan başlar.
    return puan * 100 + (ARACLAR.length - sira);
}

/* Rehberler de aranır: "işten çıkarıldım" yazan rehberi bulmalı. */
function aracAra(metin) {
    const kelimeler = sadelestir(metin).trim().split(/\s+/).filter(Boolean);
    if (!kelimeler.length) return [];
    return ARACLAR.concat(REHBERLER)
        .map((a, i) => ({ a: a, p: aracPuani(a, kelimeler, i) }))
        .filter(x => x.p > 0).sort((x, y) => y.p - x.p).map(x => x.a);
}

const ARAMA_BOS = `<p class="arama-bos">Bu aramaya uygun araç bulunamadı.
    <b>Maaş</b>, <b>kredi</b>, <b>kira</b>, <b>altın</b> gibi tek kelime deneyin.</p>`;

/* Hesap sayfasından ayrılmadan başka araca geçiş. Pencere ilk dokunuşta kurulur. */
function aramaPenceresiAc() {
    let d = document.getElementById("aramaPencere");
    if (!d) {
        d = document.createElement("dialog");
        d.id = "aramaPencere";
        d.className = "arama-pencere";
        d.setAttribute("aria-label", "Araç ara");
        d.innerHTML = `<div class="arama-kutu">${SIMGE_ARA}
                <input id="pencereAra" type="search" autocomplete="off" enterkeyhint="go"
                       aria-label="Araç ara" placeholder="Maaş, kredi, kira, KDV" />
                <button type="button" class="arama-kapat" aria-label="Aramayı kapat">${SIMGE_KAPAT}</button></div>
            <div class="arama-sonuc" aria-live="polite"></div>`;
        document.body.appendChild(d);
        const g = d.querySelector("input"), s = d.querySelector(".arama-sonuc");
        const simdiki = location.pathname.split("/").pop();
        d._ciz = () => {
            const b = aracAra(g.value);
            if (g.value.trim()) { s.innerHTML = b.length ? b.slice(0, 12).map(aracSatiri).join("") : ARAMA_BOS; return; }
            const son = sonAraclar(simdiki).slice(0, 3);
            const sik = SIK_ARACLAR.filter(y => y !== simdiki && !son.some(a => a.yol === y))
                .map(y => ARACLAR.find(a => a.yol === y));
            s.innerHTML = (son.length ? `<h2 class="bolum-adi">Son kullandıklarınız</h2>` + son.map(aracSatiri).join("") : "") +
                `<h2 class="bolum-adi">Sık kullanılanlar</h2>` + sik.map(aracSatiri).join("") +
                `<a class="arac-satir" href="index.html"><b>Bütün araçlar (${ARACLAR.length})</b></a>`;
        };
        g.addEventListener("input", d._ciz);
        g.addEventListener("keydown", e => {
            const ilk = s.querySelector("a");
            if (e.key === "Enter" && g.value.trim() && ilk) { e.preventDefault(); ilk.click(); }
        });
        d.querySelector(".arama-kapat").onclick = () => d.close();
        d.addEventListener("click", e => { if (e.target === d) d.close(); });
    }
    d.querySelector("input").value = "";
    d._ciz();
    if (d.showModal) d.showModal(); else d.setAttribute("open", "");
    d.querySelector("input").focus();
}

const KAYIT = "hesapAraclariAyar";

function ayarOku() {
    try { return JSON.parse(localStorage.getItem(KAYIT)) || {}; } catch (e) { return {}; }
}
/* DEGISMEDIYSE YAZMA.
   `dinle()` acilista bir kez hesapliyor, o da `kaydet()`i cagiriyor:
   yani sayfayi ACMAK bile bir yazma uretiyordu. Ayni degeri geri yazmak
   diger sekmelere `storage` olayi gonderip bosuna "baska sekmede
   degisti" uyarisi cikarabilir. Gercekten degisen bir sey yoksa
   dokunmuyoruz. */
/* YUTULAN HATA DA BIR KAYIPTIR.
   `try/catch` cokmeyi onluyor ama basarisiz yazmayi da SESSIZCE yutuyordu.
   Olculdu (28 Agustos 2026, test-depolama.html): kota doluyken kullanici
   butcesini giriyor, uygulama sorunsuz gorunuyor, HICBIR SEY kaydedilmiyor
   ve hicbir sey soylenmiyor. Kullanici bunu ancak geri dondugunde anlar --
   o da "ben girmemis miyim?" diye kendinden suphelenir.
   Cokmeyen hata, cokenden sinsidir.

   Uyari CUKURUN AGZINDA veriliyor: tek tek cagiranlar degil, yazmanin
   kendisi. Boylece bundan sonra eklenecek her kayit da korunuyor. */
let depoUyarisiVerildi = false;
function depoyaYazilamadi() {
    if (depoUyarisiVerildi) return;
    depoUyarisiVerildi = true;
    const ana = document.querySelector("main");
    if (!ana || document.getElementById("depoUyarisi")) return;
    const n = document.createElement("div");
    n.id = "depoUyarisi";
    n.className = "kutu uyari-kutu";
    n.setAttribute("role", "alert");
    n.innerHTML = "<p><b>Bu tarayıcıda kayıt yapılamıyor.</b> Girdikleriniz " +
        "bu sayfadan ayrıldığınızda kaybolur — hesap sonuçları doğru, " +
        "yalnızca saklanmıyor.</p>" +
        '<p class="kucuk">Sebebi genelde gizli/özel pencere ya da tarayıcı ' +
        "deposunun dolu olmasıdır. Sonucu kaybetmemek için " +
        "<b>bağlantıyı kopyalayın</b> ya da ekran görüntüsü alın.</p>";
    ana.insertBefore(n, ana.firstChild);
}

function ayarYaz(a) {
    try {
        const yeni = JSON.stringify(a);
        if (localStorage.getItem(KAYIT) === yeni) return true;
        localStorage.setItem(KAYIT, yeni);
        return true;
    } catch (e) {
        depoyaYazilamadi();
        return false;
    }
}


/* ============================================================
   NELER DEĞİŞTİ — kullanıcıya yaptığımız işi söyle (K-44)

   Bugüne kadar sessizce yayınladık. Yanlış çıkan bir sayıyı
   düzelttiğimizde, o sayıya bakarak karar vermiş kullanıcı bunu hiç
   öğrenmedi. Düzeltmeyi yayınlamak yetmiyor; düzeltildiğini SÖYLEMEK
   gerekiyor.

   `hesapDuzeltmesi: true` olan sürümlerde şerit ayrıca
   "sonucunuzu yeniden hesaplayın" der — çünkü o kullanıcı yanlış bir
   rakamla karar vermiş olabilir.

   Tek kaynak: hem şerit hem "neler-degisti.html" bunu okur.
   ============================================================ */
/* SURUM SAYISI YAYIN DAMGASIYLA AYNI OLMAK ZORUNDA DEGIL.
   Onceki halde serit, `sayfa.js?v=N` damgasini burada TAM ESITLIKLE
   ariyordu. Damgayi merkez yayin aninda basiyor (K-43), bu sayiyi ise
   elle yaziyoruz -- iki sayi kacinilmaz olarak ayrisiyor.

   Olculdu (CANLIDA): damga 61, tek kayit 52 -> eslesme yok -> bildirim
   SESSIZCE hic cikmadi. Ayni hata bu dosyada bugun IKINCI kez oldu:
   sabah kayit 51 / damga 52 diye bulunmus ve SAYILAR HIZALANARAK
   cozulmustu. Sayilari hizalamak cozum degil, tuzagi bir sonraki
   yayina ertelemek. Bedeli somut: bugun eklenen aktarim, kurulum
   daveti, iki sekme uyarisi ve kayit uyarisi -- hicbiri duyurulmadi.

   Artik esitlik degil "kullanicinin gordugunden BUYUK" araniyor.
   Damga her yayinda artabilir; kayit yalniz anlatilacak bir sey olunca
   yazilir; ikisi ayrissa da bildirim calisir. */
const DEGISIKLIKLER = [
    {
        surum: 116,
        tarih: "1 Ocak 2027",
        ozet: "2027 vergi tutarları girildi.",
        maddeler: [
            "<b>Net maaş:</b> 2027 vergi dilimleri. İlk dilim 240.000 ₺ oldu.",
            "<b>MTV:</b> 2027 tarifesi. Araç yaşı da yeni yıla göre hesaplanır.",
            "<b>Araç satışı:</b> en az harç 1.278,30 ₺. <b>Damga vergisi:</b> üst sınır 37.218.933 ₺.",
            "<b>İşyeri kirası:</b> 2027 gelirlerinde beyan sınırı 500.000 ₺.",
            "Veraset, emlak ve tapu tutarları henüz girilmedi; o sayfalar bunu en üstte söyler."
        ],
    },
    {
        surum: 113,
        tarih: "29 Aralık 2026",
        ozet: "2027 asgari ücreti hazır.",
        maddeler: [
            "<b>1 Ocak'ta asgari ücret ve SGK sınırları kendiliğinden 2027'ye geçer:</b> " +
            "brüt 42.966 ₺, net 36.521,10 ₺ (Resmî Gazete, 25 Aralık 2026).",
            "2027 vergi dilimleri henüz yayımlanmadı. Yayımlanana kadar ilgili sayfalar bunu en üstte söyler.",
            "Hangi araç eski yılın rakamını kullanıyorsa artık açıkça yazıyor."
        ],
    },
    {
        surum: 111,
        tarih: "29 Aralık 2026",
        ozet: "Ekranlar baştan düzenlendi.",
        maddeler: [
            "<b>Sonuç artık en üstte duruyor.</b> Siz yazarken değişir, klavye " +
            "açıkken ve aşağı kaydırınca da görünür kalır.",
            "Tutarlar yazarken binlik noktasıyla ayrılıyor: 1.250.000",
            "Her sayfadan bütün araçlarda arama yapılabiliyor.",
            "Hesap yöntemleri ve oranlar değişmedi."
        ],
    },
    {
        surum: 107,
        tarih: "25 Aralık 2026",
        /* "Sonucunuzu yeniden alın" BURAYA YAZILMAZ: hesapDuzeltmesi
           true olunca serit bu cagriyi kendisi ekliyor, iki kez cikiyordu. */
        ozet: "Dokuz araçta yanlış çıkan hesap düzeltildi.",
        hesapDuzeltmesi: true,
        /* Tek satırlık not YALNIZ bu sayfalarda çıkar (bkz. yenilikSeridi). */
        araclar: ["kredi-hesaplama.html", "ne-kadar-kredi-cekebilirim.html",
                  "maas-zammi-hesaplama.html", "birikim-hesaplama.html",
                  "trafik-cezasi-hesaplama.html", "gecikme-zammi-hesaplama.html",
                  "yillik-izin-hesaplama.html", "fazla-mesai-hesaplama.html",
                  "arac-satis-noter-hesaplama.html"],
        maddeler: [
            "<b>Kredi taksiti ve çekilebilecek kredi:</b> faizin üstüne eklenen " +
            "BSMV %5 değil <b>%15</b> alınıyor. Taksitler eskisinden yüksek, " +
            "çekilebilecek tutar düşük çıkar.",
            "<b>Maaş zammı:</b> alım gücü artık brüt zam oranına değil, " +
            "<b>elinize geçen paraya</b> bakılarak hesaplanıyor.",
            "<b>Birikim:</b> getiriniz enflasyonu geçtiği hâlde “alım gücü " +
            "kaybediyorsunuz” yazabiliyordu. Yatırdığınız para da artık " +
            "bugünün parasına çevriliyor.",
            "<b>Trafik cezası:</b> gecikmede aylık %3,7 yerine kanundaki " +
            "<b>aylık %5 faiz</b> uygulanıyor. Başlayan ay tam sayılıyor, " +
            "faiz cezanın iki katını geçmiyor.",
            "<b>Gecikme zammı:</b> 27 Kasım 2026'dan sonraki günler yeni " +
            "oranla (<b>%3,2</b>), öncesi %3,7 ile hesaplanıyor. Vade hafta " +
            "sonuna rastlarsa süre pazartesiye uzuyor.",
            "<b>Yıllık izin:</b> tam 18 ve tam 50 yaşındakiler de en az 20 gün " +
            "hakkını görüyor. İzin ücreti çıplak brüt üzerinden hesaplanıyor.",
            "<b>İzin ücreti ve fazla mesai:</b> gelir vergisi, SGK ve işsizlik " +
            "primi düşüldükten sonra kesiliyor; net tutar eskisinden yüksek. " +
            "Aylık brütü SGK tavanına ulaşanlarda fazladan prim kesilmiyor.",
            "<b>Araç satışı:</b> harç muafiyeti satıcıya değil <b>alıcıya</b> " +
            "bağlı. Doğrulayamadığımız noter ücreti kalemleri kaldırıldı.",
            "<b>Doğalgaz:</b> düzeltme katsayısı kutusu ve iki kademe uyarısı " +
            "eklendi. <b>Kredi</b> araçları yasal vade sınırını söylüyor.",
            "<b>KDV:</b> basılı kitap, gazete ve dergi %1 değil, KDV'den " +
            "istisnadır; açıklama düzeltildi.",
            "<b>Kira artışı</b> artık eski bir oranla açılmıyor; oranı siz " +
            "yazıyorsunuz. <b>Mevduat</b> açılıştaki vadenin doğru stopajıyla " +
            "(%17,5) başlıyor.",
        ],
    },
    {
        surum: 81,
        tarih: "30 Ağustos 2026",
        ozet: "Kopyaladığınız sonuçta ASIL CEVAP eksik kalıyordu — 20 araçta düzeltildi.",
        /* Ekrandaki sayilar YANLIS DEGILDI; panoya giden metin eksikti.
           "Sonucunuzu yeniden alın" uyarısı yanlış hesap içindir, o
           yüzden burada false. Uyarıyı gereksiz yere açmak, gerçekten
           açılması gereken günde inandırıcılığını düşürür. */
        hesapDuzeltmesi: false,
        maddeler: [
            "Araçların çoğu sonucu iki katmanda gösteriyor: en üstte <b>büyük " +
            "cevap</b>, altında dökümü. “Kopyala” düğmesi <b>yalnızca dökümü</b> " +
            "alıyordu; büyük cevap panoya hiç girmiyordu.",
            "Somut olarak: <b>kredi</b> hesabında aylık taksit, <b>kirala mı al " +
            "mı</b> aracında tavsiyenin kendisi (“Satın almak”), <b>vücut kitle " +
            "indeksi</b>nde BKİ değeri, <b>damga vergisi</b>nde verginin kendisi " +
            "kopyalanan metinde <b>yoktu</b>. Yapıştırdığınızda her şey varmış " +
            "gibi duruyor, ama sorunuzun cevabı eksik oluyordu.",
            "<b>53 aracın tamamı tek tek ölçüldü</b>; 20 araç bu durumdaydı, " +
            "hepsi düzeltildi. Büyük cevap artık kopyalanan metnin en başında. " +
            "Zaten dökümde geçen değerler <b>iki kez yazılmıyor</b>.",
            "<b>Ekrandaki sayılar yanlış değildi</b> — daha önce yaptığınız " +
            "hesapları yeniden yapmanız gerekmiyor. Eksik olan yalnızca " +
            "kopyalanan metindi.",
            "<b>Yeni logo:</b> hesap makinesi ekranı ve tuş sırası, eşittir " +
            "ekrandan oyulmuş. Sekmedeki simge ile telefonunuza kurduğunuz " +
            "uygulamanın simgesi artık aynı.",
        ],
    },
    {
        surum: 80,
        tarih: "28 Ağustos 2026",
        ozet: "Yeni araç: emeklilik şartları — ve neden tarih vermediğimiz.",
        hesapDuzeltmesi: false,
        maddeler: [
            "Sigorta başlangıcınıza göre hangi rejimde olduğunuzu, " +
            "sigortalılık sürenizi ve prim gün şartını gösterir: hangisi " +
            "<b>tamam</b>, hangisi <b>ne kadar eksik</b>.",
            "<b>Emeklilik tarihi vermiyoruz — veremeyiz.</b> Borçlanmalar, " +
            "hizmet birleştirmesi ve kademeli yaş tabloları olmadan üretilen " +
            "bir tarih kesin görünür ama yanlıştır; bu da işten ayrılma " +
            "kararını etkiler.",
            "Belirsiz olan yerde <b>tek sayı uydurmuyoruz</b>: EYT'de gereken " +
            "gün 5000–5975 arasında değişiyor, aralığı söyleyip SGK'ya " +
            "yönlendiriyoruz. Üç bilgiden biri eksikse <b>hiç hesaplamıyoruz</b>.",
        ],
    },
    {
        surum: 79,
        tarih: "28 Ağustos 2026",
        ozet: "Yeni araç: trafik cezası indirimi — ve bir gün geç kalmanın bedeli.",
        hesapDuzeltmesi: false,
        maddeler: [
            "Tebliğden itibaren <b>1 ay içinde</b> ödenirse <b>%25 indirim</b> " +
            "var. Bu süre 15 gün değil; 31 Ocak 2024'ten beri bir ay ve birçok " +
            "site hâlâ eskisini yazıyor.",
            "İndirim <b>kısmi değildir</b>: süre dolduğu an tamamen kalkar ve " +
            "üstüne bir aylık faiz eklenir. 10.000 ₺'lik cezada bir gün gecikmek " +
            "<b>3.000 ₺</b> demek. (Bu bilgi sürüm 107'de düzeltildi; önce " +
            "2.512 ₺ yazıyordu.)",
            "<b>Erken ödemek itiraz hakkınızı kaybettirmez</b> (Kabahatler " +
            "Kanunu md.17/6). En yaygın yanlış inanç bu; “itiraz edeceğim, " +
            "ödemeyeyim” demek, itiraz reddedilirse indirimi de kaybetmek.",
        ],
    },
    {
        surum: 78,
        tarih: "28 Ağustos 2026",
        ozet: "Yeni araç: araç satışında noter masrafı.",
        hesapDuzeltmesi: false,
        maddeler: [
            "Noterde araç satarken ödenecek harcı gösterir. (Sürüm 107'de " +
            "düzeltildi: noter ücreti, yazı ve tescil kalemlerini " +
            "doğrulayamadığımız için kaldırdık; noterin ücretini siz yazarsınız.)",
            "En sık yanılgıyı da düzeltir: <b>satış bedelini düşük yazmak " +
            "harcı azaltmaz.</b> Harç, satış bedeli ile <b>kasko değerinden " +
            "büyüğü</b> üzerinden alınır — tapu harcındaki rayiç kuralının " +
            "aynısı.",
            "Matrah 500.000 ₺'nin altındaysa <b>asgari 1.000 ₺</b> devreye " +
            "girer; o eşiğin altında aracın değeri harcı değiştirmez.",
        ],
    },
    {
        surum: 77,
        tarih: "28 Ağustos 2026",
        ozet: "Yeni araç: Bağ-Kur primi — ve 5 puanlık indirimi kaybetmenin bedeli.",
        hesapDuzeltmesi: false,
        maddeler: [
            "Beyan ettiğiniz kazanca göre aylık Bağ-Kur priminizi gösterir " +
            "(2026 oranı <b>%35,75</b>). En düşük beyanla <b>11.808,23 ₺</b>, " +
            "en yüksek beyanla <b>106.274,03 ₺</b>.",
            "Asıl söylediği şey şu: primleri süresinde ödeyenlere <b>5 puan " +
            "indirim</b> var. En düşük beyanda bu <b>yılda 19.818,00 ₺</b> " +
            "eder. Yani bir dönemi geç ödemek yalnızca gecikme zammı değil, " +
            "<b>indirimi de</b> kaybettirebilir.",
        ],
    },
    {
        surum: 76,
        tarih: "28 Ağustos 2026",
        ozet: "Yeni araç: askerlik borçlanması — ve piyasadaki iki yaygın hata.",
        hesapDuzeltmesi: false,
        maddeler: [
            "Askerlikte geçen süreyi prim günü saydırmak, seçtiğiniz günlük " +
            "kazancın <b>%32'si</b> kadar tutar. 360 gün için <b>126.835,20 ₺</b> " +
            "ile <b>1.141.516,80 ₺</b> arasında değişir — ne seçtiğiniz tutarı " +
            "<b>dokuz kata kadar</b> değiştiriyor.",
            "Bu hesabı yapan birçok yer bugün yanlış sayı veriyor: “2026” " +
            "başlığıyla <b>2025 asgari ücretini</b> kullanıyorlar, ve üst sınırı " +
            "hâlâ 7,5 kat sanıyorlar — <b>1 Ocak 2026'dan beri 9 kat</b>.",
        ],
    },
    {
        surum: 75,
        tarih: "28 Ağustos 2026",
        ozet: "Yeni araç: gecikme zammı — ve gecikme faiziyle farkı.",
        hesapDuzeltmesi: false,
        maddeler: [
            "Vergi borcunuzu geç ödeyince ne kadar yükleneceğini gösterir " +
            "(o tarihte aylık <b>%3,7</b>, 27 Kasım 2026'dan beri <b>%3,2</b>). Ama asıl anlattığı şey şu: <b>gecikme zammı</b> " +
            "ile <b>gecikme faizi</b> aynı orana bağlı olsa da <b>gün sayımı " +
            "farklı</b>.",
            "Gecikme zammında ay kesirleri <b>günlük</b> sayılır; gecikme " +
            "faizinde <b>hiç sayılmaz</b>. 29 günlük gecikmede faiz <b>sıfır</b>, " +
            "zam ise 100.000 ₺'lik borçta bugünkü oranla <b>3.094,30 ₺</b> " +
            "(sürüm 107'de düzeltildi). Araç ikisini yan " +
            "yana koyup farkı yazıyor.",
            "Vadesi <b>13.11.2025 öncesi</b> olan borçlarda sayı vermiyoruz: " +
            "o dönemler farklı oranlarla hesaplanır ve tek oranla hesaplamak " +
            "sessizce yanlış olurdu.",
        ],
    },
    {
        surum: 74,
        tarih: "28 Ağustos 2026",
        ozet: "Yeni araç: damga vergisi — kirada matrah ve konut istisnasının şartı.",
        hesapDuzeltmesi: false,
        maddeler: [
            "Kirada damga vergisi <b>aylık kira üzerinden değil</b>, sözleşme " +
            "süresince ödenecek <b>toplam</b> kira üzerinden alınır. Beş yıllık " +
            "sözleşme, bir yıllığın <b>beş katı</b> vergi doğurur.",
            "Konut kirasında istisna <b>üç şarta birden</b> bağlı: konut, " +
            "gerçek kişiler ve <b>kefilsiz</b>. Kefil eklenirse istisna düşer — " +
            "aynı sözleşme 0 ₺ yerine birkaç yüz lira olur. Araç istisnadan " +
            "yararlanıyorsanız <b>istisnanın parasal değerini</b> de yazıyor.",
        ],
    },
    {
        surum: 73,
        tarih: "28 Ağustos 2026",
        ozet: "Yeni araç: veraset ve intikal vergisi — miras ve bağış yan yana.",
        hesapDuzeltmesi: false,
        maddeler: [
            "Aynı para <b>mirasla</b> gelirse %1'den, <b>bağışla</b> gelirse " +
            "%10'dan başlar; istisnalar da çok farklı. Araç ikisini " +
            "<b>yan yana</b> gösteriyor — “sağlığımda devretsem mi?” " +
            "sorusunun sayısal karşılığı.",
            "İstisna <b>herkese değil</b>: yalnızca çocuk/torun ve eş için. " +
            "Kardeş, anne-baba ve diğer mirasçılarda vergi <b>ilk liradan</b> " +
            "başlar — araç bunu ayrıca uyarıyor.",
            "Vergi üç yılda, Mayıs ve Kasım aylarında <b>altı eşit taksitte</b> " +
            "ödenir; taksit tutarı da gösteriliyor.",
        ],
    },
    {
        surum: 72,
        tarih: "28 Ağustos 2026",
        ozet: "Yeni araç: rapor parası (SGK geçici iş göremezlik ödeneği).",
        hesapDuzeltmesi: false,
        maddeler: [
            "Rapor aldığınızda SGK'nın ödeyeceği tutarı hesaplar: yatarak " +
            "tedavide günlük kazancın <b>yarısı</b>, ayakta <b>üçte ikisi</b>.",
            "<b>Hastalıkta ilk iki gün ödenmez</b> — 2 günlük raporda SGK'dan " +
            "hiç para gelmez. İş kazası ve meslek hastalığında ilk günden ödenir. " +
            "Araç hangi durumda olduğunuzu sorup buna göre hesaplıyor.",
            "Hesap <b>son 12 ay</b> üzerinden yapılır. Bu kural 2021'de değişti; " +
            "3 aya göre hesaplayan yerler farklı sayı verir.",
            "90 gün prim şartı tutmuyorsa size <b>“0 ₺” göstermiyoruz</b>, " +
            "hakkın doğmadığını söylüyoruz — ikisi aynı şey değil.",
        ],
    },
    {
        surum: 71,
        tarih: "28 Ağustos 2026",
        ozet: "Yeni araç: işyeri kira stopajı — brüt-net çevrimi ve beyan sınırı.",
        hesapDuzeltmesi: false,
        maddeler: [
            "“Elime 40.000 geçsin” demek, brütün 40.000 <b>olmadığı</b> " +
            "anlamına gelir: brüt 50.000, stopaj 10.000'dir. Netin %20'sini " +
            "almak (8.000) yaygın bir hata; araç iki yönü de gösteriyor ve " +
            "hangisini seçtiğinizi ekranda yazıyor.",
            "Asıl soruyu da cevaplıyor: <b>stopaj kesildi, yine de beyanname " +
            "verecek miyim?</b> Yıllık brüt kira 400.000 ₺'yi aşarsa evet — " +
            "ve o zaman yalnızca aşan kısım değil, <b>tamamı</b> beyan edilir.",
            "Kiracı tevkifat yapmıyorsa sınır 400.000 değil <b>22.000 ₺</b> " +
            "olur; araç bunu kendisi değiştiriyor.",
        ],
    },
    {
        surum: 70,
        tarih: "28 Ağustos 2026",
        ozet: "Yeni araç: MTV (motorlu taşıtlar vergisi) hesaplama.",
        hesapDuzeltmesi: false,
        maddeler: [
            "Motor hacmi, taşıt değeri ve model yılını girin; <b>2026 yıllık " +
            "MTV</b> tutarınızı ve <b>Ocak-Temmuz taksitlerini</b> gösterir. " +
            "Tutarlar resmî tarifeden okunur (MTV Genel Tebliği Seri No: 58).",
            "<b>Taşıt değeri</b>, aracın bugünkü fiyatı değil, ilk " +
            "iktisabındaki KDV matrahıdır — sayfa bunu ayrıca anlatıyor, " +
            "çünkü en sık yapılan hata burada.",
            "1/1/2018 <b>öncesi</b> tescilli taşıtlar farklı tarifeye tabidir " +
            "ve bu araçta o tarife yok: o durumda size <b>sayı göstermiyoruz</b>. " +
            "Yanlış tarifeyle hesaplanmış bir tutar, hiç tutar olmamasından kötüdür.",
        ],
    },
    {
        surum: 69,
        tarih: "28 Ağustos 2026",
        ozet: "Görünüm ayarları eklendi: altı renk, dört yazı boyu ve " +
              "sade görünüm.",
        hesapDuzeltmesi: false,
        maddeler: [
            "Üst bardaki <b>⚙</b> düğmesinden renk seçebilir, yazıyı " +
            "büyütebilir ya da <b>sade görünüme</b> geçebilirsiniz. " +
            "Seçiminiz bu tarayıcıda saklanır.",
            "Sade görünümde açıklama yazıları, sık sorulan sorular ve " +
            "öneriler gizlenir; <b>hesap ve girdiler olduğu gibi kalır</b>.",
            "Her renk ve yazı boyu, <b>okunabilirlik ölçülerek</b> " +
            "seçildi: altı rengin açık ve koyu temadaki hâlleri tek tek " +
            "karşıtlık ölçütünden geçirildi.",
        ],
    },
    {
        surum: 68,
        tarih: "28 Ağustos 2026",
        ozet: "Yavaş bağlantıda çıkan “sayfa yüklenemedi” uyarısı, sayfa " +
              "düzelir düzelmez kalkıyor.",
        hesapDuzeltmesi: false,
        maddeler: [
            "Bağlantı yavaşsa sayfa “bu sayfa tam yüklenemedi” uyarısı " +
            "veriyor. Betikler sonradan gelince uyarı kalkıyordu ama " +
            "<b>birkaç yüz milisaniye geç kalkıyordu</b>: kısa bir an için " +
            "“hiçbir sayıya güvenmeyin” yazısı <b>doğru sayının üstünde</b> " +
            "duruyordu. Artık hesap biter bitmez kalkıyor.",
        ],
    },
    {
        surum: 67,
        tarih: "28 Ağustos 2026",
        ozet: "Kopyalama ya da paylaşma engellendiğinde artık sessizce " +
              "başarısız olmuyor; ne olduğu ekranda yazıyor.",
        hesapDuzeltmesi: false,
        maddeler: [
            "Bazı tarayıcılarda panoya yazma izni yok. Eskiden bu durumda " +
            "düğmeye basılıyor, <b>hiçbir şey olmuyordu</b> — kullanıcı " +
            "kopyaladığını sanıp boş yapıştırıyordu. Artık metin sayfanın " +
            "içinde, seçilebilir bir alanda açılıyor.",
            "“Bağlantıyı paylaş” başarısız olursa panoya kopyalamaya " +
            "geri düşüyor. Paylaşım penceresini siz kapatırsanız hiçbir " +
            "şey yapılmıyor — vazgeçmek ile başarısızlık ayrı şeyler.",
        ],
    },
    {
        surum: 66,
        tarih: "28 Ağustos 2026",
        ozet: "Akşamdan açık bırakılan sayfa, sabah bakıldığında dünkü " +
              "güne göre hesaplanmış sayıyı gösteriyordu; düzeltildi.",
        hesapDuzeltmesi: true,
        maddeler: [
            "“Bugün”e bağlı hesaplar (gebelik haftası, doğuma kalan gün) " +
            "sayfa açık kaldığı sürece yeniden hesaplanmıyordu. Sayfayı " +
            "gece açık bırakıp sabah bakan biri, <b>bir gün eski</b> bir " +
            "sayı görüyor ve bunu anlamanın hiçbir yolu olmuyordu. " +
            "Artık sekmeye her dönüşünde gün değiştiyse hesap tazeleniyor.",
        ],
    },
    {
        /* Sayi yayin damgasiyla AYNI OLMAK ZORUNDA DEGIL; yalnizca
           bir oncekinden buyuk olmasi yeter (bkz. yukaridaki not). */
        surum: 65,
        tarih: "28 Ağustos 2026",
        ozet: "Kira artışında, aynı oran sürerse yıllar içinde ne olacağı " +
              "artık gösteriliyor.",
        hesapDuzeltmesi: false,
        maddeler: [
            "Kira artışı: zam oranları toplanmaz, birbirinin üstüne biner. " +
            "%25'lik bir artış beş yılda %125 değil <b>%205</b> eder. " +
            "Yeni tablo bunu yan yana gösteriyor — bir tahmin değil, " +
            "“bu oran aynı kalsaydı” hesabı.",
        ],
    },
    {
        surum: 61,
        tarih: "28 Ağustos 2026",
        ozet: "Doğum izni ve gebelik hesaplarında tarih, Türkiye dışındaki " +
              "bazı kullanıcılarda bir gün geri çıkıyordu; düzeltildi.",
        /* KAYIT KIMIN YAPTIGINI DEGIL, KULLANICININ NE YAPMASI
           GEREKTIGINI soyler. Bu duzeltmeyi baska bir oturum yapti;
           onemli olan kullanicinin YANLIS BIR TARIHLE is planlamis
           olabilmesi. Olculdu: `new Date("2026-01-15")` UTC gece yarisi
           olarak cozuluyordu, `tarihOku` ise yerel gece yarisi --
           aradaki fark tam UTC farki kadar (burada -3 saat). Turkiye'de
           gun degismiyor; UTC'nin BATISINDA bir gun geri kayiyor. */
        hesapDuzeltmesi: true,
        maddeler: [
            "Doğum izni ve gebelik: girdiğiniz tarih, Türkiye dışındaki " +
            "bazı saat dilimlerinde bir gün geri okunuyordu. Düzeltildi — " +
            "daha önce bu iki hesabı yaptıysanız sonucunuzu yeniden alın.",
            "Başka cihaza taşıma: bütçenizi ve tercihlerinizi kare kodla " +
            "ya da dosyayla başka bir cihaza aktarabilirsiniz. Ne " +
            "değişeceği önce gösteriliyor, onaylamadan hiçbir şey yazılmıyor. " +
            "Aktarım bizim sunucumuzdan geçmiyor.",
            "İki sekme: aynı aracı iki sekmede açıp ikisinde de yazdığınızda, " +
            "eski sekme yenisinin girdiklerini siliyordu. Sildiğiniz bütçe de " +
            "geri gelebiliyordu. Artık çakışma söyleniyor ve kararı siz " +
            "veriyorsunuz.",
            "Kaydedilemeyen veri: tarayıcı deposu doluysa ya da gizli " +
            "pencerede çalışıyorsanız girdikleriniz kaydedilmiyordu ve bu " +
            "size söylenmiyordu. Artık açıkça uyarıyor.",
            "Güvenlik: özel hazırlanmış bir bağlantının sayfada kod " +
            "çalıştırmasına izin veren bir açık kapatıldı.",
            "Sayfa eksik yüklendiğinde artık uyarı çıkıyor — sessizce " +
            "çalışmıyor görünmek yerine durumu söylüyor.",
            "Telefonda klavye açıkken sonucun kaybolması giderildi; cevap " +
            "klavyenin üstündeki şeritte duruyor.",
        ],
    },
    {
        surum: 52,
        tarih: "28 Ağustos 2026",
        ozet: "Dört hesapta eski sonuç ekranda kalıyordu; düzeltildi.",
        hesapDuzeltmesi: true,
        maddeler: [
            "Net maaş, kredi, mevduat ve KDV sayfalarında: tutarı silince " +
            "alttaki döküm ESKİ hesabı göstermeye devam ediyordu. Artık " +
            "birlikte temizleniyor.",
            "Kredi: taksitlerin yarısını ödediğinizde borcunuzun yüzde " +
            "kaçının durduğu yazıyor (24 ayda %61, 60 ayda %76).",
            "Net maaş: maaşınızın yıl içinde NE ZAMAN düştüğü dönem dönem " +
            "gösteriliyor.",
            "Kıdem tazminatı: “kendi isteğinizle istifa ederseniz ödenmez” " +
            "uyarısı artık tutarın hemen altında.",
            "İşsizlik maaşı: 30 günlük başvuru süresi ve geciken her günün " +
            "karşılığı sonuç kutusunda.",
            "Doğalgaz: sayaç okuması ters girildiğinde “sayaç turlamış " +
            "kabul edildi” varsayımı görünür hale getirildi.",
            "Tapu harcı: harç, yazdığınız satış bedeline değil rayiç " +
            "bedele göre hesaplanıyorsa açıkça yazıyor.",
            "Kalori, gebelik ve kira geliri sayfalarında sağlık ve hukuk " +
            "uyarıları okunur boyda.",
            "Ortalama ve standart sapma: listeye yazdığınız değerlerden biri " +
            "okunamıyorsa (yazım hatası, harf) o değer SIFIR sayılıp ortalamaya " +
            "katılıyordu. “12 abc 15” yazan biri ortalama 9 görüyordu; doğrusu " +
            "13,5. Artık okunamayan değer hesaba katılmıyor ve hangisi olduğu " +
            "yazılıyor.",
            "Sayıyı yazıyla yazma (çek ve senet): kutuya sayı olmayan bir şey " +
            "yazıldığında ekranda “SIFIR LİRA” çıkıyordu — çeke geçirilecek " +
            "metin. Boş kutuda da aynısı yazıyordu. Artık sayı üretilmiyor, " +
            "sebebi yazıyor. Gerçekten 0 yazarsanız “Sıfır lira” doğru cevaptır " +
            "ve görünmeye devam eder.",
            "Kalori ihtiyacı: “hızlı kilo verme” hedefi, vücudunuzun hiç hareket " +
            "etmeden harcadığı enerjinin altına inebiliyordu; bazı durumlarda " +
            "sıfır ya da eksi çıkıyordu. Artık o hedefe sayı yazılmıyor, " +
            "sebebi açıklanıyor.",
            "Kirala mı satın al: yıl kutusuna aralık dışı bir sayı yazıldığında " +
            "uygulamanın TAVSİYESİ değişiyordu — “Satın almak” yerine " +
            "“Kiralamak” çıkabiliyordu, hiçbir uyarı olmadan. Artık aralık " +
            "dışı değer uyarı veriyor.",
            "Elektrikli araç şarj maliyeti: evde şarj oranına %100’den büyük " +
            "ya da eksi bir değer yazılabiliyordu ve maliyet ona göre " +
            "değişiyordu. Artık uyarı çıkıyor.",
            "Vücut kitle indeksi: boyunu metre olarak yazan biri (1,75) " +
            "“BKİ 22857” gibi anlamsız bir sonuç görüyordu. Artık girdiğiniz " +
            "ölçü insan ölçülerine uymuyorsa söyleniyor.",
            "Doğum izni: doğum öncesi çalışma haftasına aralık dışı bir değer " +
            "yazıldığında sessizce yasal sınıra çekiliyordu — tarihler " +
            "değişiyor ama bunu bilmiyordunuz. Artık hangi değerle " +
            "hesaplandığı yazıyor.",
            "Tarih hesaplama: çok büyük bir gün sayısı yazıldığında ekran " +
            "donuyor ve ÖNCEKİ hesabın cevabı duruyordu; yeni yazdığınızın " +
            "sonucunu değil, eskisini okuyordunuz. Artık sebebi yazıyor.",
            "Karanlık kip artık telefonunuzun ayarına uyuyor.",
        ],
    },
];

/** Yüklü `sayfa.js?v=N` damgasından sürümü okur.

    ARTIK BILDIRIM BUNA BAKMIYOR. Serit eskiden bu sayiyi
    `DEGISIKLIKLER` kayitlariyla TAM ESITLIKLE karsilastiriyordu ve
    ikisi ayrisinca bildirim sessizce olmustu (damga 61, kayit 52).
    Islev, tanilama ve olcum icin duruyor; kapi olarak KULLANILMAMALI.
    Iki elle yazilan sayinin esitligine dayanan kapi yazilmaz (K-46). */
function surumNo() {
    const s = document.querySelector('script[src*="sayfa.js"]');
    const m = s && (s.getAttribute("src") || "").match(/[?&]v=(\d+)/);
    return m ? parseInt(m[1], 10) : null;
}

/* TEK SATIR, YALNIZ İLGİLİ ARAÇTA (28.12.2026).
   Eskiden dört satırlık kutu her sayfanın en üstünde çıkıyordu; ilk kez
   gelen kişi, hiç yapmadığı bir hesabı "yeniden al" uyarısıyla
   karşılanıyordu. Üç kural:
     1. İlk kez gelene HİÇ gösterilmez; o günkü kayıtlar görülmüş sayılır.
     2. Ana sayfada çıkmaz; yalnız kaydın `araclar` listesindeki sayfada.
     3. Kapatınca yalnız o aracın notu kapanır, öbür aracınki durur. */
function ilkGelisMi() {
    try {
        return localStorage.getItem(KAYIT) === null &&
               localStorage.getItem("hesapGecmis") === null;
    } catch (e) { return true; }
}

function yenilikSeridi(aktifYol, ilkGelis) {
    const sonKayit = Math.max.apply(null, DEGISIKLIKLER.map(d => d.surum));
    if (ilkGelis) {
        /* `ayarYaz` DEĞİL: o, yazamayınca uyarı kutusu açar; kapalı depoda
           her açılışta kutu çıkarırdı. */
        try {
            const a = ayarOku();
            a.gorulenSurum = sonKayit;
            localStorage.setItem(KAYIT, JSON.stringify(a));
        } catch (e) { }
        return;
    }
    const ayar = ayarOku();
    /* `Number(x) || 0` YAZILMAZ: kullanıcı girdisinde hatayı gizleyen
       kalıbın ta kendisi; sınama kalıbı dosya genelinde arıyor. */
    const gorulenHam = Number(ayar.gorulenSurum);
    const gorulen = Number.isFinite(gorulenHam) ? gorulenHam : 0;
    const aracta = (ayar.gorulenArac && Number(ayar.gorulenArac[aktifYol]));
    const esik = Number.isFinite(aracta) ? Math.max(gorulen, aracta) : gorulen;
    const kayit = DEGISIKLIKLER.find(d => d.hesapDuzeltmesi && d.surum > esik &&
        Array.isArray(d.araclar) && d.araclar.indexOf(aktifYol) >= 0);
    if (!kayit) return;

    const c = document.createElement("div");
    c.className = "duzeltme-notu";
    c.setAttribute("role", "status");
    c.innerHTML = '<span>Hesap düzeltildi, sonucu yenileyin.</span>' +
        '<a href="neler-degisti.html">Ayrıntı</a>' +
        '<button type="button" class="ys-kapat" aria-label="Notu kapat">' + SIMGE_KAPAT + '</button>';
    const yerlesti = seritYuvasiIste("duzeltme", function () {
        const ana = document.querySelector("main");
        if (!ana) return null;
        ana.insertBefore(c, ana.querySelector(":scope > .arac-duzen") ||
                            ana.querySelector(":scope > .kutu") || ana.firstChild);
        return c;
    });
    if (!yerlesti) return;
    c.querySelector(".ys-kapat").onclick = function () {
        const a = ayarOku();
        a.gorulenArac = Object.assign({}, a.gorulenArac);
        a.gorulenArac[aktifYol] = kayit.surum;
        ayarYaz(a);
        seritYuvasiBirak("duzeltme");
    };
}

/* ---------- Görünüm ayarları (renk · yazı boyu · sade) ----------
   Renk seçeneği sunmak, okunabilirliği KULLANICININ RİSKİ yapar:
   seçeneği biz koyduysak her seçenekte yazının okunduğunu da biz
   kanıtlarız. Buradaki altı rengin ikisi de (açık/koyu) ölçüldü:
   `sinama-gorunum` 12 birleşimin hepsinde WCAG karşıtlık ölçütünü
   ekrandan doğruluyor. "okyanus" ilk hâlinde açık temada 4,20
   veriyordu (sınır 4,5) ve koyulaştırıldı — yayımlanmadan önce.

   Yazı boyu `html` üzerinden yüzde olarak veriliyor; bütün ölçüler
   `rem` olduğu için sayfa oranlı büyüyor. Yüzde 200'e kadar yatay
   taşma olmadığı ölçüldü. */
const GORUNUM_RENKLER = [
    { deger: "", ad: "Varsayılan" },
    { deger: "okyanus", ad: "Okyanus" },
    { deger: "orman", ad: "Orman" },
    { deger: "gunbatimi", ad: "Günbatımı" },
    { deger: "lavanta", ad: "Lavanta" },
    { deger: "gri", ad: "Gri" }
];
const GORUNUM_BOYLAR = [
    { deger: 100, ad: "Normal" },
    { deger: 115, ad: "Büyük" },
    { deger: 130, ad: "Daha büyük" },
    { deger: 150, ad: "En büyük" }
];

function gorunumUygula(ayar) {
    const kok = document.documentElement;

    const renk = GORUNUM_RENKLER.some(r => r.deger === ayar.renk) ? ayar.renk : "";
    if (renk) kok.dataset.renk = renk; else delete kok.dataset.renk;

    /* Kayıtlı değer bozuksa (elle kurcalanmış depo, eski sürüm) sayfayı
       okunmaz bırakmaktansa normale dön. */
    const boy = GORUNUM_BOYLAR.some(b => b.deger === ayar.yaziBoyu) ? ayar.yaziBoyu : 100;
    kok.style.fontSize = boy === 100 ? "" : boy + "%";

    if (ayar.sade === true) kok.dataset.sade = "1"; else delete kok.dataset.sade;
    return { renk: renk, boy: boy, sade: ayar.sade === true };
}

/* ---------- ŞERİT YUVASI — aynı anda EN FAZLA BİR şerit ----------
   Kullanıcı bildirdi: "bu hesap uygulaması bi kafayı yedi."
   ÖLÇÜLDÜ (390 px telefon, yeni kullanıcı + çevrimdışı):
     çevrimdışı şerit  40 px  (gövdenin başında)
     yenilik şerit    102 px  (gövdenin başında)
     → hesap kutusu 519 px'te başlıyor; kullanıcı geldiği şeyi
       görmek için yarım ekran kaydırıyor.

   Şeritlerin her biri TEK BAŞINA doğruydu. Kimse "kaçı aynı anda
   çıkabilir" diye sormamıştı — bu bizim eklediğimiz bir kusur.

   ERTELEME KAYBETME DEĞİLDİR: ertelenen şerit hiç gösterilmediği
   için "görüldü" durumu da YAZILMAZ; bir sonraki açılışta çıkar.
   (Düzeltme notunda `gorulenArac` yalnızca kapatma düğmesinde
   yazılıyor; gösterilmezse dokunulmuyor.)

   Canlılık uyarısı bu yönetime girmez: o satır içi çalışır ve ancak
   `sayfa.js` hiç yüklenmediğinde görünür — o durumda zaten başka
   şerit yoktur, çakışma imkânsızdır. */
const SERIT_ONCELIK = {
    eskiSurum: 4,    // elindeki kopya eski — eski kopya YANLIŞ SAYI verebilir
    duzeltme: 3,     // "önceki sonucunuz yanlış olabilir"
    cevrimdisi: 2,   // şu anki durum, kullanıcı bir şey yapabilir
    yenilik: 1       // bilgilendirme, ertelenebilir
};
let seritYuva = null;

function seritYuvasiIste(tur, olustur) {
    const yeni = SERIT_ONCELIK[tur] || 0;
    if (seritYuva) {
        if (yeni <= (SERIT_ONCELIK[seritYuva.tur] || 0)) return null;   // ertelendi
        seritYuvasiBirak();
    }
    const el = olustur();
    if (!el) return null;
    seritYuva = { tur: tur, el: el };
    return el;
}

function seritYuvasiBirak(tur) {
    if (!seritYuva) return;
    if (tur && seritYuva.tur !== tur) return;
    if (seritYuva.el && seritYuva.el.parentNode) seritYuva.el.parentNode.removeChild(seritYuva.el);
    seritYuva = null;
}

/* Sınama için: o an hangi şerit yuvada. */
function seritDurumu() { return seritYuva ? seritYuva.tur : null; }

/* ---------- SÜRÜM: GÖSTER, DENETLE, SÖYLE (K-55) ----------
   Kullanıcının kuralı: “eski kopya, yanlış davranan kopyadır.”

   ÖLÇÜLDÜ (28.08.2026): sürüm numarası ekranda hiçbir yerde
   görünmüyordu. `sw.js` `skipWaiting` + `clients.claim` yapıyor, yani
   yeni servis çalışanı hemen devralıyor — ama bu, GÜNLERDİR AÇIK DURAN
   bir sekmeyi ya da ağın bir kez tökezlediği bir açılışı kurtarmaz.

   ASIL SORUN: bayat bir kopya, kendi verisinden bayat olduğunu
   ANLAYAMAZ. Elindeki `DEGISIKLIKLER` de eskidir; “ne kaçırdın”
   sorusunu kendi içinden cevaplayamaz. Denetim AĞDAN gelmeli.

   İKİNCİ SAYI ÜRETMİYORUZ: çalışan sürüm, `sayfa.js?v=NN` damgasından
   okunuyor. Damgayı yayın anında merkez basıyor; elle tutulan ikinci
   bir sabit olsaydı ikisi kaçınılmaz olarak ayrışırdı — bu dosyada
   daha önce tam olarak bu oldu (bkz. DEGISIKLIKLER üstündeki not). */
/* KENDI KOPYAMI YAZMADIM: `surumNo()` bu dosyada zaten var ve aynı
   damgayı okuyor. Bugün ikinci kez aynı tuzağa düşüyordum (ilki
   `ayEkle`ydi); aynı işi ikinci kez yazmak, biri düzeltilip öteki
   unutulacak ikinci bir hata yeri açar.

   K-46 İHLALİ DEĞİL: o kural, ELLE YAZILAN iki sayının eşitliğine
   dayanan kapıyı yasaklıyor. Burada karşılaştırılan şey çalışan
   damga ile YAYINDAN OKUNAN damga — ikincisi elle yazılmıyor,
   ağdan geliyor. */

/* Yayındaki sürümü ağdan öğrenir. `sw.js` zaten damgalı ve küçük;
   yeni bir dosya uydurmak, güncellenmesi unutulacak ikinci bir yer
   açardı. `no-store`: önbellekten okursak hiçbir şey ölçmemiş oluruz. */
async function yayindakiSurum() {
    try {
        const c = await fetch("sw.js", { cache: "no-store" });
        if (!c.ok) return null;
        const t = await c.text();
        const m = t.match(/hesap-v(\d+)/);
        return m ? Number(m[1]) : null;
    } catch (e) { return null; }   /* ağ yoksa BİLMİYORUZ; iddia etmeyiz */
}

function eskiSurumSeridi(calisan, yayinda) {
    const c = document.createElement("div");
    c.className = "yenilik-serit eski-surum-serit";
    c.setAttribute("role", "alert");
    c.innerHTML =
        '<div class="ys-govde"><b>Bu sayfa eski kalmış.</b> ' +
        "Güncel oranlar için yenileyin.</div>" +
        '<button type="button" class="ys-tazele ikincil">Yenile</button>' +
        '<button type="button" class="ys-kapat" aria-label="Kapat">' + SIMGE_KAPAT + '</button>';

    const yerlesti = seritYuvasiIste("eskiSurum", function () {
        document.body.insertBefore(c, document.body.firstChild);
        return c;
    });
    if (!yerlesti) return;

    /* Kendini güncelleyemiyorsa ne yapılacağını YAZMAK yetmez, DÜĞMESİ
       olmalı: önbelleği temizleyip yeniden yükler. */
    c.querySelector(".ys-tazele").onclick = function () {
        const yenile = function () { location.reload(); };
        try {
            if (window.caches && caches.keys) {
                caches.keys().then(function (a) {
                    /* YALNIZ KENDİ ÖNBELLEĞİMİZ: `caches` bütün kardeş
                       uygulamalarla ortak; hepsini silmek onları
                       internetsiz açılamaz yapardı. */
                    return Promise.all(a.filter(function (k) { return k.indexOf("hesap-") === 0; })
                        .map(function (k) { return caches["delete"](k); }));
                }).then(yenile, yenile);
                return;
            }
        } catch (e) { }
        yenile();
    };
    c.querySelector(".ys-kapat").onclick = function () { seritYuvasiBirak("eskiSurum"); };
}

/* Açılışta ve sekmeye her dönüşte denetler. Günlerdir açık duran bir
   sekme, gün dönümü düzeltmesindeki mantığın aynısıyla yakalanıyor. */
function surumDenetle() {
    const calisan = surumNo();
    if (!calisan) return;
    let calisiyor = false;
    const bak = async () => {
        if (calisiyor) return;
        calisiyor = true;
        try {
            const yayinda = await yayindakiSurum();
            if (yayinda && yayinda > calisan && !document.querySelector(".eski-surum-serit"))
                eskiSurumSeridi(calisan, yayinda);
        } finally { calisiyor = false; }
    };
    bak();
    document.addEventListener("visibilitychange", function () { if (!document.hidden) bak(); });
    window.addEventListener("focus", bak);
}

// ---------- Üst bar ve alt bilgi ----------
const SIMGE_ARA = '<svg class="simge" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>';
const SIMGE_GERI = '<svg class="simge" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5L8 12l6.500 6.500"/></svg>';
const SIMGE_KAPAT = '<svg class="simge" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

/* Simgeler çizim olarak: yazı tipine göre değişen, küçük kalan
   işaretler yerine her cihazda aynı görünür. */
const SIMGE_AYAR = '<svg class="simge" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/></svg>';
const SIMGE_AY = '<svg class="simge" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/></svg>';
const SIMGE_GUNES = '<svg class="simge" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600l1.400 1.400M17 17l1.400 1.400M5.600 18.400l1.400-1.400M17 7l1.400-1.400"/></svg>';

/* "2026-12-25" -> "25.12.2026". Yalnız yıl ya da başka biçim gelirse
   olduğu gibi yazılır. */
function trTarih(t) {
    const m = String(t).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    return m ? m[3] + "." + m[2] + "." + m[1] : String(t);
}

function temaYazisi(koyu) { return (koyu ? SIMGE_GUNES + "Açık görünüm" : SIMGE_AY + "Koyu görünüm"); }

function iskeletKur(aktifYol) {
    window.hesapIskeleti = true;
    const ilkGelis = ilkGelisMi();      /* geçmiş yazılmadan ÖNCE sorulur */
    const ayar = ayarOku();
    /* KULLANICI SEÇMEDİYSE İŞLETİM SİSTEMİNE UY.
       Ölçüldü (28.08.2026): telefon karanlık kipteyken sayfa bembeyaz
       açılıyordu (zemin parlaklığı 246/255). Karanlık tema VARDI ve
       düzgün çalışıyordu — yalnızca sorulmuyordu. Kod sadece kayıtlı
       "koyu" değerine bakıyor, ilk ziyarette ayar boş oluyordu.
       Sistem tercihi kullanıcının KARARI değil, VARSAYILANI: açıkça
       seçim yapmışsa seçimi kazanır. */
    const sistemKoyu = window.matchMedia
        && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const koyuMu = ayar.tema === "koyu"
        || (ayar.tema !== "acik" && sistemKoyu);
    if (koyuMu) document.documentElement.dataset.tema = "koyu";
    // Telefonun tarayıcı çubuğu da sayfayla aynı renkte olsun.
    try {
        const tc = document.querySelector('meta[name="theme-color"]');
        if (tc) tc.setAttribute("content", koyuMu ? "#10141d" : "#ffffff");
    } catch (e) { }

    /* Görünüm ayarları tema ile AYNI anda uygulanır; sonraya
       bırakılırsa sayfa önce yanlış boyda çizilip zıplar. */
    const gorunum = gorunumUygula(ayar);

    // ERİŞİLEBİLİRLİK: klavyeyle gezenler menüyü atlayıp doğrudan içeriğe geçebilsin
    const atla = document.createElement("a");
    atla.href = "#icerik";
    atla.className = "atlama-baglantisi";
    atla.textContent = "İçeriğe geç";
    document.body.insertBefore(atla, document.body.firstChild);

    /* Şerit HTML'de hazır gelir (sayfa_yap betiği koyar): betik inene kadar
       boş ekran görünmez, inince de içerik aşağı zıplamaz. Portalda yoksa
       burada kurulur. */
    let ust = document.querySelector("header.ust");
    if (!ust) { ust = document.createElement("header"); ust.className = "ust"; document.body.insertBefore(ust, atla.nextSibling); }
    const anaSayfaMi = aktifYol === "index.html";
    ust.innerHTML = `
        <a href="index.html" class="marka"${anaSayfaMi ? ' aria-current="page"' : ""}>${anaSayfaMi ? "" : SIMGE_GERI}<span>Hesap&nbsp;<span>Araçları</span></span></a>
        <div class="ust-sag">
            ${anaSayfaMi ? "" : `<button id="araBtn" type="button" aria-haspopup="dialog" aria-label="Araç ara">${SIMGE_ARA}<span>Araç ara</span></button>`}
            <div id="gorunumKutu" class="gorunum-kutu">
                <button id="gorunumBtn" type="button"
                        aria-expanded="false" aria-controls="gorunumPanel"
                        aria-label="Görünüm ayarları" title="Görünüm">${SIMGE_AYAR}</button>
                <div class="gorunum-ic" id="gorunumPanel" role="group"
                     aria-label="Görünüm ayarları" hidden>
                    <button id="temaBtn" type="button" aria-label="Açık veya koyu temaya geç">${temaYazisi(koyuMu)}</button>
                    <p class="gorunum-baslik" id="gorunumRenkBaslik">Renk</p>
                    <div class="gorunum-renkler" role="group" aria-labelledby="gorunumRenkBaslik">
                        ${GORUNUM_RENKLER.map(r => `<button type="button" class="renk-sec"
                            data-renk-secim="${r.deger}" aria-pressed="${gorunum.renk === r.deger}"
                            ><span class="renk-benek" data-benek="${r.deger}" aria-hidden="true"></span>${r.ad}</button>`).join("")}
                    </div>
                    <p class="gorunum-baslik" id="gorunumBoyBaslik">Yazı boyu</p>
                    <div class="gorunum-boylar" role="group" aria-labelledby="gorunumBoyBaslik">
                        ${GORUNUM_BOYLAR.map(b => `<button type="button" class="boy-sec"
                            data-boy-secim="${b.deger}" aria-pressed="${gorunum.boy === b.deger}"
                            >${b.ad}</button>`).join("")}
                    </div>
                    <label class="gorunum-sade">
                        <input type="checkbox" id="sadeSecim" ${gorunum.sade ? "checked" : ""} />
                        <span>Sade görünüm: açıklama, sık sorulanlar ve öneriler gizlenir</span>
                    </label>
                </div>
            </div>
        </div>`;
    const araBtn = document.getElementById("araBtn");
    if (araBtn) araBtn.onclick = aramaPenceresiAc;
    /* "/" tuşu aramayı açar; yazı kutusundayken karışmaz. */
    if (!anaSayfaMi) document.addEventListener("keydown", (o) => {
        if (o.key !== "/" || o.ctrlKey || o.metaKey || o.altKey) return;
        const h = document.activeElement;
        if (h && /^(INPUT|TEXTAREA|SELECT)$/.test(h.tagName)) return;
        o.preventDefault(); aramaPenceresiAc();
    });

    /* Araçlar arası bağlantılar altta: üstte dururken ilk ekrandan bir
       satır yiyor ve girişleri aşağı itiyordu. */
    const gez = document.createElement("nav");
    gez.className = "arac-gezinti";
    gez.setAttribute("aria-label", "Hesaplama araçları");
    const ONCELIKLI = ["net-maas-hesaplama.html", "butce-hesaplama.html", "kredi-hesaplama.html",
                       "kira-artisi-hesaplama.html", "kidem-tazminati-hesaplama.html"];
    gez.innerHTML = ARACLAR.filter(a => ONCELIKLI.includes(a.yol) && a.yol !== aktifYol).map(a =>
        `<a href="${a.yol}">${a.ad}</a>`).join("") +
        `<a href="index.html" class="tum-araclar">Tüm araçlar (${ARACLAR.length})</a>`;

    /* YIL DONUNCE SESSIZ KALMA (29.12.2026): 1 Ocak'tan sonra eski yilin rakamiyla hesaplayan
       arac bunu en ustte soyler. Tablonun yili yenilenince yazi kendiliginden kalkar.
       Kira geliri burada yok: 2027'de verilen beyan 2026'nin geliridir. */
    const yy = (o) => Number(o.yil || String(o.guncelleme).slice(0, 4));
    const YILLIK = {
        "net-maas": PARAMETRE, "maas-zammi": PARAMETRE, "fazla-mesai": PARAMETRE, "yillik-izin": PARAMETRE,
        "issizlik-maasi": PARAMETRE, "rapor-parasi": PARAMETRE, "askerlik-borclanmasi": PARAMETRE, "bagkur-primi": PARAMETRE,
        "mtv": MTV_TARIFE, "araba-masrafi": MTV_TARIFE, "arac-satis-noter": NOTER, "damga-vergisi": DAMGA,
        "kira-stopaji": KIRA_STOPAJ, "veraset-vergisi": VERASET, "tapu-harci": TAPU, "emlak-vergisi": EMLAK_TAVAN,
        "trafik-cezasi": TRAFIK
    };
    const yilTablo = YILLIK[aktifYol.replace(/-hesaplama\.html$/, "")], buYil = new Date().getFullYear();
    const dilimEski = PARAMETRE.dilimYili < buYil && yilTablo === PARAMETRE && /^(net-maas|maas-zammi)-/.test(aktifYol);
    if (yilTablo && (yy(yilTablo) < buYil || dilimEski)) {
        const n = document.createElement("p");
        n.className = "uyari yil-uyari"; n.setAttribute("role", "note");
        n.textContent = yy(yilTablo) >= buYil
            ? `Asgari ücret ve SGK sınırları ${buYil} yılının. Vergi dilimleri henüz ${PARAMETRE.dilimYili} yılının; yenisi yayımlanınca yıl içindeki net maaş biraz artabilir.`
            : `Bu araç henüz ${yy(yilTablo)} rakamlarıyla hesaplıyor. ${buYil} tutarları resmî olarak yayımlanınca yenilenecek.`;
        const bas = document.querySelector("main h1"); if (bas) bas.after(n);
    }

    document.querySelectorAll("[data-parametre]").forEach((e) => {
        const v = PARAMETRE[e.dataset.parametre];
        if (e.tagName !== "INPUT") e.textContent = para(v); else if (e.value === e.defaultValue) e.value = String(v);
    });
    const yr = document.getElementById("yilRozet"); if (yr) yr.textContent = PARAMETRE.yil;

    // Ana içerik işareti ve canlı sonuç bildirimi (ekran okuyucular için)
    const anaAlan = document.querySelector("main");
    if (anaAlan) { anaAlan.id = "icerik"; anaAlan.setAttribute("tabindex", "-1"); }
    const sonucAlani = document.getElementById("ozet");
    if (sonucAlani) {
        sonucAlani.setAttribute("role", "status");
        sonucAlani.setAttribute("aria-live", "polite");
    }

    const alt = document.createElement("footer");
    alt.innerHTML = `
        <p><b>Uyarı:</b> Bu araçlar ${PARAMETRE.yil} yılı resmî oranlarıyla hesap yapar ve
        <b>bilgilendirme amaçlıdır</b>. Resmî işlemlerde bordronuzu, banka sözleşmenizi ya da
        mali müşavirinizi esas alın.</p>
        <p class="kucuk">Kullanılan ${PARAMETRE.yil} parametreleri: asgari ücret brüt
        ${para(PARAMETRE.asgariBrut)} · SGK tavanı ${para(PARAMETRE.sgkTavan)} ·
        damga vergisi binde ${sayi(PARAMETRE.damgaOran * 1000, 2)} ·
        gelir vergisi ilk dilim ${para(PARAMETRE.vergiDilimleri[0][0], 0)} (%15, ${PARAMETRE.dilimYili}).
        Son güncelleme: ${trTarih(PARAMETRE.guncelleme)}.</p>
        <p class="kucuk surum-satiri">Sürüm <b>${surumNo() === null ? "bilinmiyor" : surumNo()}</b></p>`;
    if (!anaSayfaMi) alt.insertBefore(gez, alt.firstChild);
    document.body.appendChild(alt);

    document.getElementById("temaBtn").onclick = () => {
        const a = ayarOku();
        /* Kayitli ayara DEGIL ekrandaki duruma bak. Tema sistemden
           geldiyse `a.tema` undefined olur; eski mantik ilk tikta
           "koyu" yazardi ve sayfa ZATEN koyu oldugu icin hicbir sey
           degismezdi - kullanici dugmeyi bozuk sanardi. */
        const suAnKoyu = document.documentElement.dataset.tema === "koyu";
        a.tema = suAnKoyu ? "acik" : "koyu";
        if (a.tema === "koyu") document.documentElement.dataset.tema = "koyu";
        else delete document.documentElement.dataset.tema;
        document.getElementById("temaBtn").innerHTML = temaYazisi(a.tema === "koyu");
        try {
            const tc = document.querySelector('meta[name="theme-color"]');
            if (tc) tc.setAttribute("content", a.tema === "koyu" ? "#10141d" : "#ffffff");
        } catch (e) { }
        /* Tema değişince görünüm ayarları YENİDEN uygulanır.
           Ölçüldü: `data-tema` tek başına değişince, o an ekranda duran
           görünüm panelinin düğmeleri eski temanın rengini tutabiliyor
           (aynı yere konan yeni bir düğme doğru rengi alıyor, eskisi
           almıyor — tarayıcının biçem tazelemesi o öğede takılıyor).
           Kök üzerinde bir yazı boyu tazelemesi tam yeniden hesabı
           zorluyor ve belirsizliği bitiriyor. Ucuz, zararsız ve
           "acaba boyandı mı" sorusunu ortadan kaldırıyor. */
        try { gorunumUygula(a); } catch (e) { }
        ayarYaz(a);
    };
    /* PANEL NEDEN `<details>` DEĞİL.
       Önce `<details>` kullanılmıştı. Sonra ölçümde koyu temada
       1,03 karşıtlık göründü ve bunu `<details>`e yükledim —
       YANLIŞTI: aynı bayat okuma düz bir `<div>` ile de çıkıyordu.
       Gerçek sebep, bir öğenin hesaplanmış biçemini tema
       değişmeden ÖNCE okumak: o öğe eski değerde takılı kalıyor
       (aynı yere konan yeni bir düğme doğru rengi alıyor). Yani
       bulgu ölçüm aletimindi, `<details>`in değil.
       Panel yine de düğme + `hidden` olarak kaldı, ama doğru
       gerekçeyle: `<details>` Esc ile kapanmaz ve dışarı tıklayınca
       kapanmaz. İkisi de burada elle yazıldı ve ölçülüyor.
       Yanlış teşhisi silmiyorum: bir sonraki sefer aynı bayat okuma
       başka bir yerde çıkarsa, aranacak yer burasıdır. */
    const gBtn = document.getElementById("gorunumBtn");
    const gPanel = document.getElementById("gorunumPanel");
    const paneliAc = (ac) => {
        if (!gBtn || !gPanel) return;
        gPanel.hidden = !ac;
        gBtn.setAttribute("aria-expanded", String(!!ac));
    };
    if (gBtn && gPanel) {
        gBtn.onclick = () => paneliAc(gPanel.hidden);
        document.addEventListener("keydown", (o) => {
            if (o.key !== "Escape" || gPanel.hidden) return;
            paneliAc(false);
            gBtn.focus();
        });
        document.addEventListener("click", (o) => {
            if (gPanel.hidden) return;
            if (gPanel.contains(o.target) || gBtn.contains(o.target)) return;
            paneliAc(false);
        });
    }

    /* Görünüm seçimleri. Her seçim hem EKRANA hem DEPOYA yazılır;
       `ayarYaz` başarısız olursa (gizli pencere, dolu depo) kullanıcı
       zaten uyarılıyor — seçimin ekranda çalışması yine de doğru. */
    const gorunumTazele = () => {
        const a = ayarOku();
        const g = gorunumUygula(a);
        document.querySelectorAll("[data-renk-secim]").forEach(d =>
            d.setAttribute("aria-pressed", String(d.dataset.renkSecim === g.renk)));
        document.querySelectorAll("[data-boy-secim]").forEach(d =>
            d.setAttribute("aria-pressed", String(Number(d.dataset.boySecim) === g.boy)));
        const sd = document.getElementById("sadeSecim");
        if (sd) sd.checked = g.sade;
    };
    document.querySelectorAll("[data-renk-secim]").forEach(d => {
        d.onclick = () => {
            const a = ayarOku();
            a.renk = d.dataset.renkSecim;
            ayarYaz(a);
            gorunumTazele();
        };
    });
    document.querySelectorAll("[data-boy-secim]").forEach(d => {
        d.onclick = () => {
            const a = ayarOku();
            a.yaziBoyu = Number(d.dataset.boySecim);
            ayarYaz(a);
            gorunumTazele();
        };
    });
    const sadeKutu = document.getElementById("sadeSecim");
    if (sadeKutu) sadeKutu.onchange = () => {
        const a = ayarOku();
        a.sade = sadeKutu.checked;
        ayarYaz(a);
        gorunumTazele();
    };

    try { surumDenetle(); } catch (e) { }
    cevrimdisiUyari(aktifYol);
    gecmiseEkle(aktifYol);
    try { yenilikSeridi(aktifYol, ilkGelis); } catch (e) { }
    girisKolayliklari();
}

/* Okunamayan girdiler icin sonuc kutusunun BASINA not koyar.
   `textContent` ile yaziliyor: alan adlari sayfadan geliyor ve
   HTML olarak birakilmamali. */
function sonucaOkunamadiNotu(bozukIdler) {
    const kutu = document.getElementById("ozet");
    if (!kutu) return;
    const eski = document.getElementById("okunamadiNotu");
    if (eski) eski.remove();

    const adlar = bozukIdler.map(function (id) {
        const el = document.getElementById(id);
        const etiket = el && el.labels && el.labels[0]
            ? el.labels[0].textContent.replace(/\s+/g, " ").trim()
            : id;
        return etiket.split("(")[0].trim();
    });

    const n = document.createElement("p");
    n.id = "okunamadiNotu";
    n.className = "varsayim";
    n.setAttribute("role", "alert");
    n.textContent = (adlar.length === 1
        ? "“" + adlar[0] + "” alanı sayı olarak okunamadı"
        : adlar.length + " alan sayı olarak okunamadı (" + adlar.join(", ") + ")") +
        " — aşağıdaki sonuç o alanı 0 kabul ederek hesaplandı.";
    kutu.insertBefore(n, kutu.firstChild);
}

// ---------- Sonuç satırları ----------

// Arama icin: buyuk/kucuk ve Turkce harkleri esitler.
// "kidem" yazan "Kıdem"i, "SGK" yazan "sgk"yi bulsun diye.
function sadelestir(metin) {
    return String(metin || "")
        .replace(/İ/g, "i").replace(/I/g, "i").replace(/ı/g, "i")
        .toLowerCase()
        .replace(/ş/g, "s").replace(/ğ/g, "g").replace(/ü/g, "u")
        .replace(/ö/g, "o").replace(/ç/g, "c").replace(/â/g, "a").replace(/î/g, "i");
}

function satir(etiket, deger, sinif) {
    return `<div class="sonuc-satir ${sinif || ""}"><span>${etiket}</span><b>${deger}</b></div>`;
}

// SAYI OLARAK OKUNAMAYAN ALANI GÖRÜNÜR YAP.
//
// Ölçüldü (27.08.2026, canlı sayfada): kredi hesaplamada faiz alanına
// "abc" yazıldığında ekranda **"Toplam faiz 0,00 ₺"** ve %0'lık bir kredi
// çıkıyordu — hiçbir uyarı olmadan. Sebep: `oku()` çözemediği değer için
// 0 döner, sayfalar da `if (!tutar || tutar <= 0)` diye yalnız BAZI
// alanları denetler. Faiz gibi alanlarda **0 meşru bir değerdir**
// (0 faizli kampanya kredisi vardır), o yüzden "0 geldi" ile "kullanıcı
// anlaşılmayan bir şey yazdı" ayırt edilemiyordu.
//
// `sayiGecersizMi()` tam bunun için yazılmıştı ama 47 sayfanın HİÇBİRİ
// çağırmıyordu. Tek tek 47 sayfaya eklemek yerine ortak bağlayıcıya
// koyuldu: her sayfa zaten `dinle()`den geçiyor.
//
// Yalnız SAYISAL alanlara bakılır. İşaret: `inputmode` (185 metin
// alanının 176'sında var; olmayanlar ders adı gibi gerçek metin
// alanları). Tarih, saat, onay kutusu ve açılır liste dışarıda kalır.
//
// Hesabı DURDURMUYORUZ — sayfa akışını değiştirmek 47 sayfayı birden
// etkilerdi. Yapılan: sessiz yanlışı görünür yanlışa çevirmek.
function girdileriDenetle(idler) {
    const bozuklar = [];
    idler.forEach(id => {
        const el = document.getElementById(id);
        if (!el || el.tagName !== "INPUT") return;
        const im = el.getAttribute("inputmode");
        if (!im) return;                       // sayısal alan değil
        const bozuk = typeof sayiGecersizMi === "function" &&
                      sayiGecersizMi(el.value, el.dataset ? el.dataset.tur : undefined) &&
                      /* Süre alanı: "7:30" sayı değildir ama hesap onu okur. */
                      !(el.placeholder.indexOf(":") > 0 && typeof dakikayaCevir === "function" &&
                        dakikayaCevir(el.value) !== null);

        /* OLU `min`/`max`I CANLIYA CEVIR.
           Turkce sayi yazimi icin `type="number"`den kactik ve kutulari
           `type="text"` yaptik. Ustlerindeki `min`/`max` ORADA KALDI ve
           tarayici onlari `text` turunde UYGULAMAZ -- kodu okuyan
           "sinir var" saniyordu. Gorunen bir koruma, olmayan bir
           korumadan tehlikelidir.

           Olculdu (28 Agustos 2026, CANLIDA):
             elektrikli-arac  evOran (0-100) -> "%10000" kabul, 51,48 TL
                                                "-%50"   kabul, 227,70 TL
             kira-geliri      ay (1-12)      -> "-49" -> 0,00 TL, uyari yok
             kiralamak-mi     yil (1-30)     -> aralik disi deger
                                                TAVSIYEYI degistiriyordu
                                                (Satin almak <-> Kiralamak)
           Bildirim zaten HTML'de duruyor; burada okunup uygulaniyor.
           Boylece sinir TEK KAYNAKTAN gelir ve iki yerde ayrisamaz. */
        let aralikDisi = null;
        if (!bozuk && el.value.trim() !== "" && typeof sayiOku === "function") {
            const enAz = el.getAttribute("min"), enCok = el.getAttribute("max");
            if (enAz !== null || enCok !== null) {
                const d = sayiOku(el.value, el.dataset ? el.dataset.tur : undefined);
                if (enAz !== null && d < Number(enAz)) aralikDisi = "en az " + enAz;
                else if (enCok !== null && d > Number(enCok)) aralikDisi = "en fazla " + enCok;
            }
        }

        el.classList.toggle("girdi-bozuk", !!(bozuk || aralikDisi));
        const kap = el.parentNode;
        if (!kap) return;
        // Uyari ALANA bagli aranir, kapsayiciya degil.
        // Kendi sinamam yakaladi: ":scope > .girdi-uyari" ile ararken, ayni
        // kapsayiciyi paylasan GECERLI bir alan, bozuk alanin uyarisini
        // siliyordu (else dalindaki `not.remove()`). Canli sayfalarda her
        // girdi kendi sarmalindaydi, o yuzden gorunmuyordu -- ama sayfa
        // duzeni degistiginde sessizce kaybolurdu.
        let not = kap.querySelector('.girdi-uyari[data-icin="' + el.id + '"]');
        /* EKRAN OKUYUCU ICIN UYARI ALANA BAGLANMALI.
           Olculdu (test-erisilebilirlik.html): uyari ekranda cikiyordu ama
           `aria-invalid` yoktu ve uyarinin `id`si olmadigi icin alana da
           baglanamiyordu. Ekran okuyucu kullanan biri alana geldiginde
           "Brut aylik maas, metin" duyuyor; hangi alanin bozuk oldugunu
           ve NEDEN bozuk oldugunu hic ogrenemiyordu. Uyari GORSEL olarak
           vardi, ISITSEL olarak yoktu.
           `role="alert"` yalniz uyari CIKTIGI ANDA okunur; kullanici
           sonradan alana donerse bir daha duymaz -- bagi kuran sey
           `aria-describedby`. */
        const uyariKimlik = "uyari-" + el.id;
        if (bozuk || aralikDisi) {
            if (!not) {
                not = document.createElement("div");
                not.className = "girdi-uyari";
                not.setAttribute("role", "alert");
                not.setAttribute("data-icin", el.id);
                not.id = uyariKimlik;
                kap.insertBefore(not, el.nextSibling);
            }
            if (!not.id) not.id = uyariKimlik;
            el.setAttribute("aria-invalid", "true");
            bozuklar.push(id);
            const mevcut = (el.getAttribute("aria-describedby") || "").split(/\s+/).filter(Boolean);
            if (mevcut.indexOf(uyariKimlik) < 0) {
                mevcut.push(uyariKimlik);
                el.setAttribute("aria-describedby", mevcut.join(" "));
            }
            not.textContent = bozuk
                ? "Bu alan sayı olarak okunamadı — hesap 0 kabul ediyor."
                : "Bu alan " + aralikDisi + " olmalı. Aşağıdaki sonuç " +
                  "girdiğiniz değerle hesaplandı; aralık dışı olduğu için " +
                  "anlamlı olmayabilir.";
        } else {
            /* TEMIZLEMEK DE ISIN PARCASI. Kalan bir `aria-invalid="true"`,
               duzeltilmis bir alani ekran okuyucuya hala bozuk gosterir --
               ve bu, hic uyarmamaktan daha yaniltici olur. */
            el.removeAttribute("aria-invalid");
            const kalan = (el.getAttribute("aria-describedby") || "")
                .split(/\s+/).filter(function (x) { return x && x !== uyariKimlik; });
            if (kalan.length) el.setAttribute("aria-describedby", kalan.join(" "));
            else el.removeAttribute("aria-describedby");
            if (not) not.remove();
        }
    });
    return bozuklar;
}

// Girdi kutularını dinle: her değişiklikte hesapla
function dinle(idler, isle) {
    // ISTISNA BAYAT SONUC BIRAKMAMALI.
    //
    // Olculdu (28 Agustos 2026, CANLIDA): tarih-hesaplama sayfasinda
    // "999999999" yazilinca `tarihEkle` RangeError firlatti, `hesapla()`
    // yarida kesildi ve ekranda ONCEKI hesabin cevabi kaldi:
    //     girdi 100        -> "100 gun sonrasi · 04.12.2026"
    //     girdi 999999999  -> ekran DEGISMEDI, hala 04.12.2026
    // Kullanici artik girmedigi bir sayinin cevabini okuyor. Cokme yok,
    // uyari yok. `sonucBekliyor` bu sinifi kapatiyordu ama istisna yolu
    // ona hic ugramiyordu.
    //
    // Burasi 42 aracin ORTAK gecidi; korumayi tek tek araclara birakmak
    // 42 kez hatirlamayi gerektirirdi. Bir kez burada durduruluyor.
    const sarmal = () => {
        const bozuklar = girdileriDenetle(idler);
        secenekleriEsitle();
        try {
            isle();
            cevabiOlcekle();
            /* CEKINCE, KARARIN VERILDIGI YERDE DURMALI.
               OLCULDU (29 Agustos 2026, on listenin 70. maddesi):
               `tapu-harci` sayfasinda satis bedeline "abc" yazilinca
               sonuc 122.534 -> 82.534 TL'ye dusuyordu. Uyari VARDI ama
               GIRDININ YANINDAYDI ("bu alan sayi olarak okunamadi --
               hesap 0 kabul ediyor"); sonuca bakan kullanici guvenle
               duran bir sayi goruyordu. Ayni durum `araba-masrafi`da
               19.217 -> 8.091.
               Uyari ekranda vardi ama YANLIS YERDEYDI. Simdi sonucun
               basina da konuyor -- 53 aracin hepsinde, tek yerden. */
            if (bozuklar.length) sonucaOkunamadiNotu(bozuklar);
            /* CANLILIK ISARETI. Sayfanin sonundaki satir ici denetim buna
               bakiyor. YALNIZ basarili hesaptan sonra kalkar: `hesap.js`
               indirilemezse `isle()` firlatir ve isaret KALKMAZ. */
            window.hesapCalisti = true;
        } catch (h) {
            /* Sessizce yutma: kullaniciya bir sey soyle, eski cevabi da
               ekranda birakma. Hangi girdinin kirdigini bilmiyoruz ama
               "eski cevap dogru" demekten iyidir. */
            if (typeof console !== "undefined" && console.error) console.error(h);
            if (typeof sonucBekliyor === "function") {
                sonucBekliyor("Girdiğiniz değerlerle hesap yapılamadı. " +
                              "Sayılar çok büyük ya da beklenmedik olabilir — " +
                              "kontrol edip tekrar deneyin.");
            }
        }
    };
    /* Gun damgasi: her hesapta tazeleniyor (asagidaki gun donumu icin). */
    let sonHesapGunu = new Date().toDateString();
    tutarlariBicimle(idler);
    const hesapla = () => { sonHesapGunu = new Date().toDateString(); sarmal(); };

    idler.forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener("input", hesapla);
        el.addEventListener("change", hesapla);
    });
    hesapla();

    /* GUN DONUNCE EKRANDAKI SAYI BAYATLIYOR.
       Bircok arac "bugun"e bagli: gebelik haftasi, doguma kalan gun,
       calisma suresi. Kullanici sayfayi aksam acip birakirsa, sabah
       DUNKU "bugune" gore hesaplanmis bir sayiya bakiyor -- ve bunu
       anlamasinin hicbir yolu yok.

       Olculdu (28.08.2026, saat sahtelenerek): 23:59'da acilan sayfa
       00:01'de hala "doguma kalan 160 gun" gosteriyordu; dogrusu 159.
       Dokununca duzeliyordu, ama dokunmak gerekiyordu.

       Cozum: gun degistiyse yeniden hesapla. Iki tetik -- sekmeye geri
       donuldugunde ve sayfa geri/ileri onbelleginden geldiginde.
       ZAMANLAYICI KULLANILMIYOR: arka plandaki sekmede zaten kisilir ve
       pil harcar. Kullanicinin BAKMADIGI ekranin tazeligi onemli degil;
       BAKTIGI anin tazeligi onemli. */
    const gunDegistiyseTazele = () => {
        if (new Date().toDateString() === sonHesapGunu) return;
        hesapla();
    };
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) gunDegistiyseTazele();
    });
    window.addEventListener("pageshow", gunDegistiyseTazele);
    window.addEventListener("focus", gunDegistiyseTazele);
}

// NEDEN type="number" KULLANMIYORUZ (ölçüldü, 26 Ağustos 2026):
// Kullanıcı Türkçe biçimde "33.030,00" yazdığında tarayıcı virgülü ATIYOR,
// noktayı ondalık sayıyor ve kutuda "33.03000" kalıyor. Uygulama bunu
// 33,03 TL okuyor ve net maaşı -4.921,47 ₺ diye gösteriyordu. Çökme yok,
// uyarı yok — sadece yanlış. Telefonda daha da kötü: Türkçe klavye virgül
// tuşu veriyor, kutu onu yutuyor.
// Bu yüzden sayı kutuları type="text" + inputmode; biçimi sayiOku çözüyor.
// data-tur="oran" olan alanlarda nokta her zaman ondalıktır (faiz "3.29").
function oku(id) {
    const el = document.getElementById(id);
    if (!el) return 0;
    if (el.type === "number") { const d = parseFloat(el.value); return isFinite(d) ? d : 0; }
    return sayiOku(el.value, el.dataset ? el.dataset.tur : undefined);
}
function isaretli(id) { return document.getElementById(id).checked; }

// ================= GÜVEN VE KOLAYLIK KATMANI =================
// Rakip sitelerin çoğu sadece sonucu verir. Bizim farkımız:
//   1) hesabın adım adım dökümü (kullanıcı doğrulayabilsin)
//   2) paylaşılabilir bağlantı (sonuç linkle gönderilebilsin)
//   3) Google'da zengin sonuç için SSS işaretlemesi
//   4) binlik ayraçlı giriş, kopyala, yazdır gibi küçük kolaylıklar

// ---------- 1) Adım adım hesap dökümü ----------
// "Şu sayı nereden geldi?" sorusunun cevabını satır satır gösterir.
function dokumKur(baslik) {
    return {
        baslik: baslik || "Hesabın adımları",
        adimlar: [],
        ekle: function (aciklama, islem, sonuc) {
            this.adimlar.push({ aciklama: aciklama, islem: islem, sonuc: sonuc });
            return this;
        },
        html: function () {
            if (!this.adimlar.length) return "";
            return `<details class="kutu katlanir dokum">
                <summary><span>${this.baslik}</span><span class="ipuc">adım adım</span></summary>
                <div class="katlanir-ic">
                    <p class="kucuk" style="margin-top:0">Her satır tek bir işlemi gösterir;
                    hesap makinesiyle kontrol edebilirsiniz.</p>
                    <ol class="dokum-liste">${this.adimlar.map(a => `
                        <li>
                            <span class="d-aciklama">${a.aciklama}</span>
                            <code class="d-islem">${a.islem}</code>
                            <b class="d-sonuc">${a.sonuc}</b>
                        </li>`).join("")}</ol>
                </div>
            </details>`;
        }
    };
}

// ---------- 2) Paylaşılabilir bağlantı ----------
/* ⚠️ KAPATILAN GIZLILIK ACIGI (06.09.2026) — DESENI GERI GETIRME.

   ESKI HAL: bu islev her hesaptan sonra girilen degerleri ADRES CUBUGUNA
   yaziyordu (`history.replaceState(null,"","?"+p)`). Sayfada AdSense
   calistigi icin reklam istegi sayfanin TAM ADRESINI Google'a gonderiyor.
   Iki kez, birbirinden bagimsiz olculdu (05.09 canli sitede, 06.09 gecesi
   HTTP uzerinden yerelde):
     .../pagead/ads?...&url=...%2Fnet-maas-hesaplama.html%3Fbrut%3D75000...
   52 arac sayfasi bu islevi cagiriyordu: maas, kredi, kidem tazminati,
   kira geliri, emlak vergisi, mevduat faizi, gebelik tarihi, boy-kilo.
   En kotu hali: paylasilan baglantiyi acan kisi HICBIR SEY YAZMADAN,
   sadece sayfayi okurken o maas Google'a gidiyordu.
   gizlilik.html "Bu baglantiyi SIZ gonderdiginiz surece verileriniz
   kimseye ulasmaz" diyor -- o cumle o hâlde DOGRU DEGILDI.

   DENENDI VE ISE YARAMADI: "?" yerine "#" kullanmak. Parca da gidiyor.
   Ilk olcum "gitmiyor" demisti ama yaniltiyordu: parca sayfa yuklendikten
   SONRA eklenmisti, AdSense ise adresi betik ilk calistigi anda okuyor.

   YENI HAL — iki parcali, ikisi de gerekli:
     1) Degerler adres cubuguna HIC yazilmaz; sekme belleginde (session)
        tutulur. Yenilemede kaybolmama yarari korunur, adres temiz kalir.
        Baglantiyi "Baglantiyi paylas" dugmesi ISTENDIGINDE uretir --
        vaat o zaman gercekten dogru olur: "siz gonderdiginiz surece".
     2) Disaridan `?brut=...` ile GELEN adres, okunduktan hemen sonra
        adres cubugundan silinir (bkz. baglantidanOku). Yalniz 1'i
        yapmak, paylasilan baglantiyi ACAN kisiyi korumazdi.
   Reklam yukleyicisi bosta/ilk dokunusta calisiyor (>=2,5 sn), sayfa
   ilklendirmesi ondan once bitiyor -- silme reklamdan once yetisiyor. */

// Paylasim dugmesinin adresi ISTENDIGINDE uretebilmesi icin, sayfanin
// hangi alanlari paylastigini burada tutuyoruz. Adres cubuguna yazmiyoruz.
let PAYLASIM_ALANLARI = [];

function alanDegerleri(alanlar) {
    const p = new URLSearchParams();
    (alanlar || []).forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        const d = el.type === "checkbox" ? (el.checked ? "1" : "0") : hamDeger(el);
        if (d !== "" && d !== null) p.set(id, d);
    });
    return p;
}

// Sekme bellegi anahtari: sayfa basina ayri. Kalici DEGIL -- sekme
// kapaninca gider. Amac yalnizca "yenileyince deger kaybolmasin".
function tazelemeAnahtari() { return "hesapAlan:" + location.pathname; }

function baglantiyaYaz(alanlar) {
    PAYLASIM_ALANLARI = alanlar || [];
    try {
        sessionStorage.setItem(tazelemeAnahtari(), alanDegerleri(alanlar).toString());
    } catch (e) { /* gizli kip / kota: deger korunmaz, gizlilik yine saglam */ }
}

// Panoya/paylasima giden adres. Adres cubugundan DEGIL, o andaki alan
// degerlerinden uretilir -- cunku adres cubugunda artik deger yok.
function paylasimAdresi() {
    const p = alanDegerleri(PAYLASIM_ALANLARI).toString();
    const kok = location.origin + location.pathname;
    return p ? kok + "?" + p : kok;
}

// Adresteki degerleri okur. ONCE parca (#), sonra ESKI bicim (?).
// Eski bicim neden hala destekleniyor: insanlar "?brut=..." adresleri
// paylasmis olabilir; onlar calismaya devam etmeli.
function baglantiParametreleri() {
    const parca = new URLSearchParams((location.hash || "").replace(/^#/, ""));
    if ([...parca.keys()].length) return parca;
    const arama = new URLSearchParams(location.search);
    if ([...arama.keys()].length) return arama;
    // Adreste bir sey yoksa: bu sayfayi bu sekmede daha once doldurmus
    // olabiliriz (yenileme). Degerler artik adreste degil, sekme belleginde.
    try {
        return new URLSearchParams(sessionStorage.getItem(tazelemeAnahtari()) || "");
    } catch (e) { return new URLSearchParams(""); }
}

/* Disaridan gelen degerleri adres cubugundan SILER.
   Niye: paylasilan `?brut=75000` baglantisini ACAN kisi hicbir sey
   yazmadan o degeri reklam istegiyle Google'a gonderiyordu (olculdu,
   05-06.09.2026). Deger zaten alanlara yazildi; adreste kalmasinin
   kullaniciya faydasi yok, zarari var.
   Reklam yukleyicisi bosta/ilk dokunusta calisiyor (>=2,5 sn); bu silme
   sayfa ilklendirmesinde, yani ondan ONCE oluyor. */
function adresiTemizle() {
    if (!location.search && !location.hash) return;
    try {
        history.replaceState(null, "", location.origin + location.pathname);
    } catch (e) { /* replaceState yoksa: deger adreste kalir, hesap dogru */ }
}

function baglantidanOku(alanlar) {
    const p = baglantiParametreleri();
    adresiTemizle();
    // Hesap yapilmadan da "Baglantiyi paylas" calissin diye alan listesini
    // burada da kaydediyoruz (baglantiyla gelen kullanici hic hesaplamayabilir).
    if (!PAYLASIM_ALANLARI.length) PAYLASIM_ALANLARI = alanlar || [];
    let bulundu = false;
    alanlar.forEach(id => {
        if (!p.has(id)) return;
        const el = document.getElementById(id);
        if (!el) return;
        const gelen = p.get(id);
        if (el.type === "checkbox") { el.checked = gelen === "1"; bulundu = true; return; }

        /* SECIM KUTUSUNA GECERSIZ DEGER YAZILMAZ.
           OLCULDU (28.08.2026): `?tip=ZIRVA` gibi bir adresle gelince
           tarayici `select.value` degerini BOSA cekiyordu; sayfa da
           bos degeri gorup VARSAYILAN dala dusup sayi uretiyordu --
           ustelik acilir liste EKRANDA BOS gorunuyordu. Uc aracta
           birden: kira stopajinda net yerine brut, verasette bagis
           yerine miras, rapor parasinda is kazasi yerine hastalik.
           Kullanicinin secmedigi bir varsayimla hesaplanmis bir sayi,
           tam olarak sessiz yanlis sayidir -- ve bu araclar
           BAGLANTI PAYLASIYOR, yani bozuk adres uzaga gidiyor.
           Tek tek araclarda degil, KAYNAGINDA duzeltildi. */
        if (el.tagName === "SELECT") {
            const gecerli = Array.prototype.some.call(el.options,
                function (o) { return o.value === gelen; });
            if (!gecerli) return;          /* adresteki deger yok sayilir */
        }
        el.value = gelen;
        bulundu = true;
    });
    return bulundu;
}

/* ---------- 3) Sonucu kopyala / paylaş / yazdır ----------
   PAYLASILAN BAGLANTI GIRDILERI TASIYOR — ve bu SOYLENMIYORDU.
   Olculdu (28 Agustos 2026, gercek kullanim turu):
     net-maas   -> ?brut=92.500
     gebelik    -> ?sat=2026-03-15     (son adet tarihi)
     kredi      -> ?tutar=...&faiz=... (borc bilgisi)
     vki        -> ?boy=...&kilo=...
   Adres cubuguna yazmak KASITLI ve yararli: sayfa yenilenince deger
   kayboluyorlardi, boyle korunuyor. Sorun ozellikte degil, SUSMADA:
   dugme "Baglantiyi paylas" diyor, kullanici ARACI paylastigini
   sanabilir. Gebelik tarihini ya da maasini bir gruba yollamak,
   niyet edilmemis bir aciklamadir.
   `sonucMetni` de sona `location.href` ekliyor; yani "Sonucu kopyala"
   diyen de baglantiyi kopyaliyor. Ikisi de kapsandi.
   Ozellik kaldirilmadi -- soylendi. Kullanicinin bilerek paylasmasi
   ile bilmeden paylasmasi arasindaki fark budur.
   Bu, parca sinamalarinin YAKALAYAMADIGI bir sinif: dugmeye basmak
   ve panoya BAKMAK gerekiyordu (K-47). */
// ---------- 3) Sonucu kopyala / paylaş / yazdır ----------
function eylemCubugu(sonucGetir) {
    const c = document.createElement("div");
    c.className = "eylem-cubugu";
    c.setAttribute("role", "group");
    c.setAttribute("aria-label", "Sonuç işlemleri");
    c.innerHTML = `
        <button type="button" id="kopyalaBtn"><svg class="simge" viewBox="0 0 24 24" aria-hidden="true"><rect x="8.500" y="8.500" width="11" height="11.500" rx="2"/><path d="M15.500 8.500V6a2 2 0 0 0-2-2H6.500a2 2 0 0 0-2 2v7.500a2 2 0 0 0 2 2h2"/></svg><span>Kopyala</span></button>
        <button type="button" id="paylasBtn"><svg class="simge" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M8 7.500L12 3.700l4 3.800M5 13v5.500a1.500 1.500 0 0 0 1.500 1.500h11a1.500 1.500 0 0 0 1.500-1.500V13"/></svg><span>Paylaş</span></button>
        <button type="button" id="yazdirBtn"><svg class="simge" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9V4h10v5M7 17H4.500V10.500A1.500 1.500 0 0 1 6 9h12a1.500 1.500 0 0 1 1.500 1.500V17H17M7 14h10v6H7z"/></svg><span>Yazdır</span></button>
        <p class="kucuk eylem-notu">Bağlantı ve kopyalanan metin,
        <b>girdiğiniz değerleri içerir</b>; paylaştığınız kişi onları
        görebilir.</p>`;
    return c;
}

function eylemleriBagla(sonucGetir) {
    /* GERI DUSME PANOSU -- DIYALOG DEGIL, SAYFA ICI.
       Onceki hal pano izni reddedilince `window.prompt` aciyordu.
       Olculdu (28 Agustos 2026): tarayici pes pese diyaloglardan sonra
       prompt'u ENGELLIYOR; o zaman prompt aninda null donuyor ve
       EKRANDA HICBIR IZ KALMIYOR -- kullanici dugmeye basmis, pano bos,
       sayfa aynen duruyor. Sessizce yutulan basarisizlik: kullanici
       kopyaladigini sanip bos yapistiriyor.
       Cozum diyalogu guclendirmek degil, diyalogu birakmak. Sayfanin
       icinde her kosulda gorunen bir alan aciliyor. */
    const elleKopyala = (metin) => {
        const varsa = document.getElementById("elleKopyaKutusu");
        if (varsa) varsa.remove();
        const k = document.createElement("div");
        k.id = "elleKopyaKutusu";
        /* Sayfanin kendi bildirim deyimi (bkz. depoUyarisi). */
        k.className = "kutu uyari-kutu";
        k.setAttribute("role", "alert");
        const b = document.createElement("p");
        b.textContent = "Panoya erişilemedi, tarayıcı izin vermedi. " +
                        "Metni buradan seçip kopyalayabilirsiniz:";
        const a = document.createElement("textarea");
        a.readOnly = true;
        a.rows = 6;
        a.value = metin;
        a.setAttribute("aria-label", "Kopyalanacak metin");
        const kapat = document.createElement("button");
        kapat.type = "button";
        kapat.className = "ikincil";
        kapat.textContent = "Kapat";
        kapat.onclick = () => k.remove();
        k.appendChild(b); k.appendChild(a); k.appendChild(kapat);
        const cubuk = document.querySelector(".eylem-cubugu");
        const yer = (cubuk && cubuk.parentNode) || document.querySelector("main") || document.body;
        yer.appendChild(k);
        try { a.focus(); a.select(); } catch (e) { }
    };

    const kopyala = async (metin, dugme) => {
        try { await navigator.clipboard.writeText(metin); }
        catch (e) { elleKopyala(metin); return false; }
        const yazi = dugme.querySelector("span") || dugme;
        if (!dugme.dataset.ad) dugme.dataset.ad = yazi.textContent;
        yazi.textContent = "Kopyalandı";
        clearTimeout(dugme._geri);
        dugme._geri = setTimeout(() => { yazi.textContent = dugme.dataset.ad; }, 1600);
        return true;
    };

    const kb = document.getElementById("kopyalaBtn");
    if (kb) kb.onclick = () => kopyala(sonucGetir(), kb);

    const pb = document.getElementById("paylasBtn");
    if (pb) pb.onclick = async () => {
        // Adres cubugunda artik deger YOK (gizlilik acigi, 06.09.2026).
        // Paylasilacak baglantiyi o andaki alan degerlerinden uretiyoruz.
        const adres = paylasimAdresi();
        if (navigator.share) {
            try { await navigator.share({ title: document.title, url: adres }); return; }
            catch (e) {
                /* VAZGECME ile BASARISIZLIK ayni sey degil.
                   Kullanici paylasim penceresini kapattiysa (AbortError)
                   susmak DOGRU -- istemedigi bir sey yapmamaliyiz.
                   Baska bir sebeple (izin yok, desteklenmiyor) basarisiz
                   olduysa susmak YANLIS: olculdu, ekranda hicbir iz
                   kalmiyor ve kullanici paylastigini saniyor. O durumda
                   panoya kopyalamaya geri dusuyoruz. */
                if (e && e.name === "AbortError") return;
            }
        }
        kopyala(adres, pb);
    };

    const yb = document.getElementById("yazdirBtn");
    if (yb) yb.onclick = () => window.print();
}

// Ekrandaki sonuç satırlarını düz metne çevirir (kopyalamak için)
function sonucMetni(baslik) {
    const satirlar = [baslik || document.querySelector("h1").innerText.trim(), ""];
    /* Satir DEGERLERI ayrica tutuluyor: asagidaki "bu deger zaten
       yazilmis mi" denetimi ALTDIZGE ile yapilamaz. Olculdu (30
       Agustos 2026): damga vergisinde buyuk cevap "0,00 TL" idi ve
       "240.000,00 TL" satirinin ICINDE altdizge olarak bulunuyordu;
       sonuc: VERGININ KENDISI panoya hic girmiyordu. Kisa degerler
       (birim cevirmede "10") bu tuzagi daha da buyutur. Karsilastirma
       artik TAM DEGER uzerinden. */
    const satirDegerleri = [];
    document.querySelectorAll("#ozet .sonuc-satir").forEach(s => {
        const p = s.innerText.split("\n").filter(Boolean);
        if (p.length >= 2) {
            satirlar.push(p[0] + ": " + p[p.length - 1]);
            satirDegerleri.push(p[p.length - 1].trim());
        }
    });

    /* EKRANDAKI BUYUK CEVAP DA PANOYA GIRER (.one-cikan).
       Araclarin cogu sonucu iki katmanda gosteriyor: ustte tek buyuk
       CEVAP (`.dev-deger` + `.dev-etiket`), altta dokum satirlari.
       Bu islev yalnizca dokum satirlarini okuyordu.

       OLCULDU (30 Agustos 2026, 53 aracin hepsi tarayicida kosuldu):
       19 aracta ekrandaki buyuk cevap panoya HIC GITMIYORDU. Ornekler:
         kredi              -> "6.523,81 TL aylik taksit" yok; panoda
                               kredi tutari, toplam odeme, faiz var ama
                               ASIL SORUNUN CEVABI yok.
         kiralamak-mi-...   -> "Satin almak" TAVSIYESI yok; on satir
                               dokum var, hukum yok.
         vucut-kitle-indeksi-> BKI degerinin kendisi yok.
       Kullanici yapistiriyor, her sey var gibi duruyor, cevap yok.

       ILK DUZELTME BU 19'U KACIRIYORDU: kosul "hic satir yoksa" idi
       (`satirlar.length === 2`). Oysa `satir()` uretecinin cikardigi
       `.sonuc-satir` ogeleri `.one-cikan` kutusunun ICINDE duruyor;
       `#ozet .sonuc-satir` onlari da buluyor, dizi hic bos kalmiyor ve
       kapi acilmiyordu. Yalniz `yuzde-hesaplama` gibi gercekten
       satirsiz araclarda calisiyordu -- yani duzeltme kendi
       olculdugu ornekte dogru, sinifin gerisinde etkisizdi.

       DOGRU KOSUL "satir yok" degil, "BU DEGER ZATEN YAZILMIS MI":
       net-maas'ta buyuk cevap (58.080,27) zaten "Net maas" satirinda
       geciyor, ikinci kez yazilmasi gerekmiyor. Deger metinde varsa
       atlanir, yoksa BASA konur -- cevap en ustte olmali. */
    const basliklar = [];
    document.querySelectorAll("#ozet .one-cikan").forEach(k => {
        const dv = k.querySelector(".dev-deger");
        const et = k.querySelector(".dev-etiket");
        const deger = dv ? dv.innerText.trim() : "";
        if (!deger || satirDegerleri.indexOf(deger) >= 0) return;
        const etiket = et ? et.innerText.trim() : "";
        /* EKRANDAKI SIRA: once buyuk deger, altinda aciklama.
           Panoda da ayni sirada olsun -- "aylik taksit ...: 6.523,81"
           degil "6.523,81 TL -- aylik taksit ...". Oteki satirlar
           "Etiket: Deger" bicimindedir; bu satir onlardan FARKLI
           cunku o bir dokum satiri degil, CEVABIN KENDISI. */
        basliklar.push(etiket ? deger + " — " + etiket : deger);
    });
    if (basliklar.length) satirlar.splice(2, 0, ...basliklar);

    satirlar.push("", paylasimAdresi());   // adres cubugunda deger yok artik
    return satirlar.join("\n");
}

// ---------- 4) Sık sorulan sorular + Google zengin sonuç ----------
// FAQPage işaretlemesi, arama sonucunda sorunun açılır şekilde görünmesini sağlar.
function sssEkle(sorular) {
    const bolum = document.createElement("section");
    bolum.className = "sss";
    bolum.innerHTML = `<h2>Sık sorulan sorular</h2>` + sorular.map(s => `
        <details class="sss-madde">
            <summary>${s.soru}</summary>
            <div class="sss-cevap">${s.cevap}</div>
        </details>`).join("");
    (document.querySelector(".bilgi-yan") || document.querySelector("main")).appendChild(bolum);

    const veri = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": sorular.map(s => ({
            "@type": "Question",
            "name": s.soru,
            "acceptedAnswer": { "@type": "Answer", "text": s.cevap.replace(/<[^>]+>/g, "") }
        }))
    };
    const et = document.createElement("script");
    et.type = "application/ld+json";
    et.textContent = JSON.stringify(veri);
    document.head.appendChild(et);
}

// ---------- 5) Yapısal veri: bu bir hesaplama aracı ----------
function yapisalVeri(ad, aciklama) {
    const yol = location.pathname.split("/").pop() || "index.html";
    const arac = ARACLAR.find(a => a.yol === yol);
    const rehber = (typeof REHBERLER !== "undefined") ? REHBERLER.find(r => r.yol === yol) : null;

    // Rehber bir uygulama değil, MAKALEDİR. Google'a doğru türü söylemek gerekir.
    if (rehber) {
        ldEkle({
            "@context": "https://schema.org",
            "@type": "Article",
            "headline": ad,
            "description": aciklama,
            "inLanguage": "tr-TR",
            "url": "https://meteotr06.github.io/hesap/" + yol,
            "mainEntityOfPage": { "@type": "WebPage", "@id": "https://meteotr06.github.io/hesap/" + yol },
            "image": "https://meteotr06.github.io/hesap/onizleme/" + yol.replace(".html", ".png"),
            "publisher": { "@type": "Organization", "name": "Hesap Araçları",
                           "url": "https://meteotr06.github.io/hesap/" }
        });
        ldEkle({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
                { "@type": "ListItem", "position": 1, "name": "Hesap Araçları",
                  "item": "https://meteotr06.github.io/hesap/" },
                { "@type": "ListItem", "position": 2, "name": "Rehberler" },
                { "@type": "ListItem", "position": 3, "name": rehber.ad,
                  "item": "https://meteotr06.github.io/hesap/" + yol }
            ]
        });
        return;
    }

    // Finans disi araclar da var; kategoriyi grubuna gore ver
    const kategori = !arac ? "UtilitiesApplication"
        : ["Maaş ve Çalışma", "Kredi ve Borç", "Birikim", "Ticaret"].indexOf(arac.grup) >= 0
            ? "FinanceApplication"
        : arac.grup === "Okul" ? "EducationalApplication"
        : arac.grup === "Sağlık" ? "HealthApplication"
        : "UtilitiesApplication";

    const veri = {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        "name": ad,
        "description": aciklama,
        "url": "https://meteotr06.github.io/hesap/" + (yol === "index.html" ? "" : yol),
        "applicationCategory": kategori,
        "operatingSystem": "Tüm cihazlar",
        "inLanguage": "tr-TR",
        "isAccessibleForFree": true,
        "offers": { "@type": "Offer", "price": "0", "priceCurrency": "TRY" },
        "publisher": { "@type": "Organization", "name": "Hesap Araçları",
                       "url": "https://meteotr06.github.io/hesap/" }
    };
    ldEkle(veri);

    // Kırıntı yolu: Google sonuçlarda çıplak adres yerine
    // "Hesap Araçları › Maaş ve Çalışma › Net Maaş" gösterir; tıklanma artar.
    if (arac) {
        ldEkle({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
                { "@type": "ListItem", "position": 1, "name": "Hesap Araçları",
                  "item": "https://meteotr06.github.io/hesap/" },
                { "@type": "ListItem", "position": 2, "name": arac.grup },
                { "@type": "ListItem", "position": 3, "name": arac.ad,
                  "item": "https://meteotr06.github.io/hesap/" + arac.yol }
            ]
        });
    }
}

function ldEkle(veri) {
    const et = document.createElement("script");
    et.type = "application/ld+json";
    et.textContent = JSON.stringify(veri);
    document.head.appendChild(et);
}

// ---------- 6) İlgili araçlar ----------
// Eskiden: ayni gruptan ilk 4. Iki sorunu vardi —
//   1) rehber sayfalarinda grup eslesmedigi icin listenin ilk 4 araci cikiyordu
//   2) arac sayfalarinda rehberler HIC gorunmuyordu; kidem hesaplayan birinin
//      "isten cikarildim" rehberini gormesi lazim.
// Simdi ANAHTAR KELIME ORTAKLIGINA gore puanlaniyor.
function ilgiliAraclar(aktifYol) {
    const rehberler = (typeof REHBERLER !== "undefined") ? REHBERLER : [];
    const hepsi = ARACLAR.concat(rehberler.map(r => Object.assign({ rehberMi: true }, r)));
    const aktif = hepsi.find(a => a.yol === aktifYol);
    if (!aktif) return;

    const kelimeler = (metin) => new Set(sadelestir(metin || "").split(/\s+/).filter(k => k.length > 2));
    const aktifKelime = kelimeler((aktif.anahtar || "") + " " + (aktif.ad || "") + " " + (aktif.aciklama || ""));

    const puanla = (a) => {
        let p = 0;
        if (aktif.grup && a.grup === aktif.grup) p += 40;
        // Rehber, ilgili oldugu gruptaki araclarda grup eslesmesi kadar deger gorsun
        if (a.rehberMi && a.gruplar && aktif.grup && a.gruplar.indexOf(aktif.grup) >= 0) p += 40;
        // Ters yon: rehber sayfasindayken kendi gruplarindaki araclar one ciksin
        if (aktif.rehberMi && aktif.gruplar && a.grup && aktif.gruplar.indexOf(a.grup) >= 0) p += 30;
        const k = kelimeler((a.anahtar || "") + " " + a.ad + " " + a.aciklama);
        k.forEach(x => { if (aktifKelime.has(x)) p += 6; });
        // Rehberler biraz one cikarilsin: durumu anlatan sayfa, tek hesaptan degerli
        if (a.rehberMi) p += 12;
        return p;
    };

    const secilen = hepsi.filter(a => a.yol !== aktifYol)
        .map(a => ({ a: a, p: puanla(a) }))
        .sort((x, y) => y.p - x.p)
        .slice(0, 4)
        .map(x => x.a);

    const b = document.createElement("section");
    /* `ilgili-araclar` sınıfı sade görünümün tutamacı; seçiciyi tahmin
       etmek yerine kaynağında işaretlendi. */
    b.className = "ilgili-araclar";
    b.innerHTML = `<h2 class="kutu-baslik">Bunlar da işinize yarayabilir</h2>
        <div class="arac-liste">${secilen.map(aracSatiri).join("")}</div>`;
    (document.querySelector(".bilgi-yan") || document.querySelector("main")).appendChild(b);
}

// ---------- 7) Giriş kolaylıkları ----------
/* TUTARDA BİNLİK NOKTASI, YAZARKEN.
   Yalnız "(TL" geçen alanlarda ve bütçe kalemlerinde; oran alanlarında ASLA
   (orada nokta ondalıktır). Kural tek: metin ya TAM gruplu yazılır
   (1.250.000,50) ya da hiç dokunulmaz. Yarım gruplu hâl bırakmak tehlikeli:
   "12.345" silinirken "12.34" kalsa sayiOku onu 12,34 okur, sonuç bin kat
   küçülür ve hiçbir uyarı çıkmazdı. */
const GRUPLU_TUTAR = /^[1-9]\d{0,2}(\.\d{3})+(,\d*)?$/;
function gruplaTutar(ham) {
    const m = /^([1-9]\d{3,})(,\d*)?$/.exec(ham);
    return m ? m[1].replace(/\B(?=(\d{3})+$)/g, ".") + (m[2] || "") : ham;
}
function tutarAlaniMi(el) {
    if (!el || el.tagName !== "INPUT" || !el.getAttribute("inputmode") || el.dataset.tur === "oran") return false;
    if (el.dataset.gider) return true;
    const e = el.labels && el.labels[0];
    return !!e && /\([^)]*TL/.test(e.textContent);
}
/* Kayda, paylaşım bağlantısına ve aktarıma giden değer eskisi gibi noktasızdır:
   görünüş değişti, saklanan biçim değişmedi. */
function hamDeger(el) {
    if (el._hazir && el.value === el._hazir[0]) return el._hazir[1];
    return tutarAlaniMi(el) && GRUPLU_TUTAR.test(el.value) ? el.value.replace(/\./g, "") : el.value;
}
function tutarlariBicimle(idler) {
    idler.forEach(id => {
        const el = document.getElementById(id), ilk = el ? el.value : "";
        /* Hazır gelen "2.5" Türkçe yazılır: 2,5. Yalnız okunan sayı aynı kalıyorsa. */
        if (el && el.tagName === "INPUT" && el.getAttribute("inputmode") && /^\d+\.\d{1,2}$/.test(el.value)) {
            const v = el.value.replace(".", ",");
            if (sayiOku(v, el.dataset.tur) === sayiOku(el.value, el.dataset.tur)) el.value = v;
        }
        if (tutarAlaniMi(el)) el.value = gruplaTutar(el.value.trim());
        if (el && el.value !== ilk) el._hazir = [el.value, ilk];
    });
}
function tutarYazildi(e) {
    const el = e.target;
    if (!tutarAlaniMi(el)) return;
    const once = el._onceki || "", yeni = el.value;
    let imlec = el.selectionStart === null ? yeni.length : el.selectionStart;
    let ham = yeni;
    const yapisti = e.inputType === "insertFromPaste" || (e.data && e.data.length > 1 && /[.,]/.test(e.data));
    if (yapisti) {
        /* Yapıştırılan metin kendi başına okunur; "12.34" de "12,34" de doğru kalır. */
        const c = sayiCozumle(yeni);
        if (c.gecerli && c.deger >= 1000 && !/^\d+$/.test(yeni)) ham = String(c.deger).replace(".", ",");
        if (!/^\d+(,\d*)?$/.test(ham)) return;
        imlec = ham === yeni ? imlec : ham.length;
    } else if (GRUPLU_TUTAR.test(once)) {
        /* Buradaki noktalar bizim. Kullanıcının eklediği nokta ise ondalık niyetidir. */
        const noktaEklendi = e.data === "." || (yeni.length === once.length + 1 && yeni.split(".").length === once.split(".").length + 1);
        if (noktaEklendi && yeni.indexOf(",") < 0) { ham = yeni.slice(0, imlec - 1) + "," + yeni.slice(imlec); el._noktadan = true; }
        else if (el._noktadan && yeni.length > once.length && /,\d{3}$/.test(yeni)) {
            /* Nokta sandığımız gibi ondalık değilmiş: "1.234.567" elle yazılıyor. */
            ham = yeni.replace(",", ""); imlec--; el._noktadan = false;
        } else if (yeni.indexOf(",") < 0 || e.data === ",") el._noktadan = false;
        const sol = ham.slice(0, imlec).replace(/\./g, "").length;
        ham = ham.replace(/\./g, "");
        imlec = sol;
    } else if (GRUPLU_TUTAR.test(yeni)) {
        return;                                        // kullanıcı noktaları kendi yazdı
    }
    const son = gruplaTutar(ham);
    /* İmleç, solundaki rakam sayısına göre yerine konur; ortada yazarken atlamaz. */
    let yer = 0, say = 0;
    while (yer < son.length && say < imlec) { if (son[yer] !== ".") say++; yer++; }
    if (e.inputType === "deleteContentForward" && son === once && son[yer] === ".") yer++;
    if (son !== yeni) { el.value = son; }
    if (son !== yeni || el.selectionStart !== yer) { try { el.setSelectionRange(yer, yer); } catch (h) { } }
}

/* AZ SEÇENEKLİ LİSTE = TEK DOKUNUŞ. Asıl <select> yerinde durur (paylaşım,
   adresten okuma ve hesap ona bakar); yanına aynı değerleri gösteren
   düğmeler konur. */
function secenekleriKur() {
    document.querySelectorAll(".form-kutu select").forEach(s => {
        const sec = Array.from(s.options).filter(o => o.value !== "");
        const parca = sec.map(o => {
            const m = o.textContent.trim().match(/^(.*?)\s*(?:—\s*(.+)|\((.+)\))$/);
            return m ? [m[1], m[2] || m[3]] : [o.textContent.trim(), ""];
        });
        if (sec.length < 2 || sec.length > 5 || parca.some(p => p[0].length > (sec.length === 2 ? 19 : 15) || p[1].length > (sec.length === 2 ? 30 : 24)) ||
            parca.reduce((t, p) => t + p[0].length, 0) > 42) return;
        const k = document.createElement("div");
        k.className = "secenekler";
        k.setAttribute("role", "radiogroup");
        const et = s.closest("label");
        if (et) { k.setAttribute("aria-label", et.firstChild.textContent.trim()); et.classList.add("tam", "secenekli"); }
        k.innerHTML = sec.map((o, i) => `<button type="button" role="radio" data-deger="${o.value}">${parca[i][0]}${parca[i][1] ? `<small>${parca[i][1]}</small>` : ""}</button>`).join("");
        k.addEventListener("click", e => {
            const b = e.target.closest("button");
            if (!b || s.value === b.dataset.deger) return;
            s.value = b.dataset.deger;
            s.dispatchEvent(new Event("change", { bubbles: true }));
        });
        k.addEventListener("keydown", e => {
            const y = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
            if (!y) return;
            e.preventDefault();
            const d = Array.from(k.children), n = d[(d.indexOf(document.activeElement) + y + d.length) % d.length];
            n.focus(); n.click();
        });
        s.classList.add("gorsel-gizli");
        s.tabIndex = -1;
        s.setAttribute("aria-hidden", "true");
        s.insertAdjacentElement("afterend", k);
    });
    secenekleriEsitle();
}
function secenekleriEsitle() {
    document.querySelectorAll(".secenekler").forEach(k => {
        const s = k.previousElementSibling, var_ = Array.from(k.children).some(b => b.dataset.deger === s.value);
        Array.from(k.children).forEach((b, i) => {
            const sm = b.dataset.deger === s.value;
            b.setAttribute("aria-checked", String(sm));
            b.tabIndex = sm || (!var_ && i === 0) ? 0 : -1;
        });
    });
}

/* Uzun cevap tek satıra sığsın diye boyu harf sayısından seçilir; ekrandan
   ölçmek her tuşta sayfayı yeniden dizdirirdi. */
function cevabiOlcekle() {
    document.querySelectorAll(".cevap > .dev-deger").forEach(d => {
        const n = d.textContent.trim().length;
        d.classList.toggle("uzun", n > 13 && n <= 18);
        d.classList.toggle("cok-uzun", n > 18);
    });
}

function girisKolayliklari() {
    secenekleriKur();
    document.addEventListener("beforeinput", e => { if (e.target.tagName === "INPUT") e.target._onceki = e.target.value; }, true);
    document.addEventListener("input", tutarYazildi, true);   // hesaptan ÖNCE çalışır
    const form = document.querySelector(".giris");
    if (!form) return;
    /* Örnek değer duran kutuya ilk dokunuşta değer seçilir: silmeden üstüne yazılır. */
    form.addEventListener("focusin", e => {
        const el = e.target;
        if (el.tagName !== "INPUT" || !el.getAttribute("inputmode") || el.dataset.dokunuldu) return;
        el.dataset.dokunuldu = "1";
        if (el.value) setTimeout(() => { if (document.activeElement === el) el.select(); }, 0);
    });
    form.addEventListener("keydown", e => {
        if (e.key !== "Enter" || e.target.tagName !== "INPUT") return;
        const alan = Array.from(form.querySelectorAll("input:not([type=checkbox])")).filter(x => x.offsetParent);
        const n = alan[alan.indexOf(e.target) + 1];
        e.preventDefault();
        if (n) n.focus(); else e.target.blur();
    });
}

// ---------- REKLAM YUKLEYICI: ERTELENMIS ----------
//
// OLCUM (27 Agustos 2026, canli sayfada):
//     show_ads_impl_fy2021.js   166 KB
//     sodar + zrt_lookup         18 KB   -> reklam toplam ~184 KB
//     hesap.js + sayfa.js + css  57 KB   -> butun uygulamamiz
// Reklam makinesi uygulamanin UC KATI. Ustelik AdSense onayi gelmedigi ve
// data-ad-slot olmadigi icin su an hicbir reklam DOLMUYOR: kullanici
// karsiligi sifir olan 184 KB indiriyor. Telefonda mobil veriyle giren
// icin bu gercek bir zarar -- hem veri hem bekleme.
//
// COZUM: betigi silmiyoruz (onay sureci icin sayfada bulunmali), sadece
// SAYFA ACILDIKTAN SONRA yukluyoruz. Kullanici cevabini once goruyor.
// Sahiplik dogrulamasi <meta name="google-adsense-account"> ile yapilir;
// o her sayfada duruyor, bu erteleme onu etkilemez.
//
// ONAY GELINCE: asagidaki ERTELE'yi false yap. Reklam basta yuklenir.
// (O gun ayrica reklam biriminin data-ad-slot'u eklenmeli, bkz. reklamAlani.)
function reklamYukleyiciyiErtele() {
    const ERTELE = true;                       // onay gelince false
    const ADRES = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"
                + "?client=ca-pub-4471538043632173";

    let yuklendi = false;
    const yukle = () => {
        if (yuklendi) return;
        yuklendi = true;
        const b = document.createElement("script");
        b.async = true;
        b.src = ADRES;
        b.crossOrigin = "anonymous";
        document.head.appendChild(b);
    };

    if (!ERTELE) { yukle(); return; }

    // Iki yol: kullanici sayfayla ilgilenirse hemen, ilgilenmezse bosta.
    // Ikincisi Googlebot icin de gecerli -- oturup beklemesi gerekmez.
    ["pointerdown", "keydown", "touchstart", "scroll"].forEach(o =>
        addEventListener(o, yukle, { once: true, passive: true }));

    const bosta = () => {
        if (typeof requestIdleCallback === "function") requestIdleCallback(yukle, { timeout: 4000 });
        else setTimeout(yukle, 2500);
    };
    if (document.readyState === "complete") bosta();
    else addEventListener("load", bosta, { once: true });
}

reklamYukleyiciyiErtele();

// ---------- REKLAM ALANI ----------
// KURAL: Reklam, hesap sonucunun YANINA ya da ARASINA konmaz.
// Kullanıcı cevabını aldıktan sonra, açıklama bölümünden önce gelir.
// Sebebi: finans sayfasında sonucun yanındaki kredi/yatırım reklamı,
// bizim verdiğimiz tavsiye sanılır — güveni bitirir.
function reklamAlani() {
    const anlatim = document.querySelector(".anlatim");
    if (!anlatim) return;
    const k = document.createElement("div");
    k.className = "reklam";
    k.innerHTML = `<span class="reklam-etiket">Reklam</span>
        <!-- ONAY GELINCE: AdSense panelinden "Goruntulu reklam" birimi ac ve
             asagiya data-ad-slot="..." ekle. SLOT OLMADAN MANUEL BIRIM DOLMAZ.
             Slot ID'si ancak hesap onaylandiktan sonra uretilir; simdi eklenecek
             bir deger yok. Ayrinti icin KARARLAR.md madde 13. -->
        <div class="reklam-yuva"><ins class="adsbygoogle"
             style="display:block" data-ad-format="auto"
             data-ad-client="ca-pub-4471538043632173"
             data-full-width-responsive="true"></ins></div>`;
    anlatim.parentNode.insertBefore(k, anlatim);
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) { }
}

// Alt bilgiye gizlilik bağlantısı ekle (AdSense bunu ister, kullanıcı da hak eder)
function gizlilikBaglantisi() {
    const alt = document.querySelector("footer");
    if (!alt || alt.querySelector(".gizlilik-bag")) return;
    const p = document.createElement("p");
    p.className = "kucuk gizlilik-bag";
    /* Aktarim sayfasi buradan ulasilir. Arac listesine KOYULMADI: bir
       hesap araci degil, tasima yolu. Listede olsaydi "42 arac" sayisi
       da yalan olurdu. */
    p.innerHTML = `<a href="gizlilik.html">Gizlilik politikası</a> ·
        <a href="aktarim.html">Başka cihaza taşı</a> ·
        <a href="index.html">Bütün araçlar</a> ·
        Bu sitede Google AdSense reklamları gösterilir.`;
    alt.appendChild(p);
    digerUygulamalar();
    kurulumKapisi();
}

// ================= UYGULAMA OLARAK KURULUM =================
/* ORTAK PARÇA KULLANILIYOR (28.12.2026): kurulum.js, `kendiliginden:false`.
   Kurulum şeridi kendiliğinden ÇIKMAZ; alt bilgide tek düğme durur.
   Dokununca tarayıcının kurulum penceresi, o yoksa kısa tarif açılır.
   Kurulu uygulamada düğme hiç eklenmez. Cevap diske yazılmaz: uygulamayı
   silen kişi yeniden kurabilsin. */
function sayfaDamgasi() {
    /* Damga KENDİ adresinden türetilir; elle yazılsa biri geride kalırdı. */
    const kendi = document.querySelector('script[src*="sayfa.js"]');
    const s = kendi ? (kendi.getAttribute("src") || "") : "";
    const i = s.indexOf("?");
    return i >= 0 ? s.slice(i) : "";
}

function kurulumKapisi() {
    const alt = document.querySelector("footer");
    if (!alt || alt.querySelector("[data-kurulum-yeri]")) return;
    if (!document.querySelector('link[rel="manifest"]')) return;
    const yer = document.createElement("div");
    yer.setAttribute("data-kurulum-yeri", "");
    alt.insertBefore(yer, alt.firstChild);
    const kur = () => {
        try {
            new Kurulum({
                anahtar: "hesap-kurulum-ertelendi",
                kendiliginden: false,
                kapiMetni: "Ana ekrana ekle",
                baslik: "Ana ekrana ekleyin",
                metin: "Simgeden tek dokunuşla açılır, internetsiz de çalışır."
            });
        } catch (e) { }
    };
    if (window.Kurulum) { kur(); return; }
    const betik = document.createElement("script");
    betik.src = "kurulum.js" + sayfaDamgasi();
    betik.onload = kur;
    document.head.appendChild(betik);
}

/* KURULU UYGULAMADA BÜTÜN ARAÇLAR İNTERNETSİZ AÇILIR.
   Eskiden yalnız DAHA ÖNCE açılmış araçlar çalışıyordu: uygulamayı kurup
   yolda ilk kez "Kredi" açan kişi araç listesine düşüyordu. Sayfalar
   (toplam ~1,7 MB, sıkışmış ~300 KB) yalnız KURAN kişide, sayfa boştayken
   bir kez indirilir; tarayıcıdan bakıp geçen ziyaretçiye yük olmaz. */
function butunAraclariSakla() {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.ready.then(k => {
        if (k.active) k.active.postMessage({
            tur: "sayfalariSakla",
            sayfalar: ARACLAR.concat(REHBERLER).map(a => a.yol)
                .concat(["neler-degisti.html", "gizlilik.html", "aktarim.html"])
        });
    }).catch(() => { });
}
window.addEventListener("appinstalled", butunAraclariSakla);
window.addEventListener("load", () => {
    const kurulu = window.navigator.standalone === true ||
        (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);
    if (kurulu) setTimeout(butunAraclariSakla, 3000);
});

// Çevrimdışı katmanını kaydet. Hata olursa site normal çalışmaya devam eder.
function cevrimdisiKur() {
    if (!("serviceWorker" in navigator)) return;
    // Bu dosya kok ana sayfada da yukleniyor (arac aramasi icin). Orada
    // "sw.js" adresi /sw.js'e cozulur, yoktur ve her aciliista bosuna bir
    // istek atilir. Manifest'i olmayan sayfa kurulabilir uygulama degildir;
    // cevrimdisi katmani da orada islevsizdir.
    if (!document.querySelector('link[rel="manifest"]')) return;
    if (location.protocol !== "https:" && location.hostname !== "localhost") return;
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("sw.js").catch(() => { });
        teslimatKur();
    });
}

// ---------- Teslimat: duzeltme KURULU kullaniciya iniyor mu? ----------
// Olculdu (5 · Goz Molasi, 02.09.2026): kurulu uygulamada tarayici yeni
// surumu KENDILIGINDEN sormaz -- gezinme olmadigi icin. Dokuz uygulamanin
// sekizinde bu eksikti. Sonuc: yayin dogru, TESLIMAT yok; kullanici
// suresiz eski surumde kalir ve kimsenin haberi olmaz, cunku yayin
// tarafindaki her olcum "yayinlandi" der.
//
// Modul BURADAN yukleniyor, index.html'den degil: bu uygulamada 60 sayfa
// var ve her birine etiket eklemek 60 yerde tutulan bir deger demek.
// `sayfa.js` zaten hepsinde yuklu.
function teslimatKur() {
    /* `sessiz`: yalnız sorar. Sayfalar ağdan geldiği için ekrandaki sayfa
       çoğunlukla zaten yenidir; gerçekten eski kalan sekmeyi `surumDenetle`
       tek satırla söylüyor. İki ayrı "yeni sürüm" kutusu çıkmaz. */
    const kur = () => { try { new Guncelle({ sessiz: true }); } catch (e) { } };
    if (window.Guncelle) { kur(); return; }
    const betik = document.createElement("script");
    betik.src = "guncelle.js" + sayfaDamgasi();
    betik.onload = kur;
    betik.onerror = () => { };   // modul gelmezse uygulama normal calisir
    document.head.appendChild(betik);
}

cevrimdisiKur();

// ---------- Çevrimdışı uyarısı ----------
// İnternet yokken kayıtlı olmayan bir sayfaya girilirse ana sayfa açılır.
// Adres çubuğu başka sayfayı gösterdiği için kullanıcı şaşırmasın diye söylüyoruz.
function cevrimdisiUyari(aktifYol) {
    const istenen = location.pathname.split("/").pop() || "index.html";
    const yanlisSayfa = istenen !== aktifYol && istenen !== "";

    const goster = (metin, kalici) => {
        let s = document.getElementById("cevrimdisiSerit");
        if (!s) {
            /* Yuva dolu ve oradaki daha acilse (hesap düzeltmesi
               uyarısı) bu şerit çıkmaz. Çevrimdışı olmak bir DURUM;
               "önceki sonucunuz yanlış olabilir" ise bir UYARI. */
            const yerlesti = seritYuvasiIste("cevrimdisi", function () {
                const y = document.createElement("div");
                y.id = "cevrimdisiSerit";
                y.className = "cevrimdisi-serit";
                y.setAttribute("role", "status");
                document.body.insertBefore(y, document.body.firstChild);
                return y;
            });
            if (!yerlesti) return;
            s = yerlesti;
        }
        s.innerHTML = metin;
        s.hidden = false;
        if (!kalici) setTimeout(() => { seritYuvasiBirak("cevrimdisi"); }, 6000);
    };

    if (!navigator.onLine && yanlisSayfa) {
        goster('<b>İnternet yok.</b> Bu sayfa kayıtlı değil, araç listesi açıldı.', true);
    } else if (!navigator.onLine) {
        goster('<b>İnternet yok.</b> Hesap çalışmaya devam ediyor.', true);
    }

    window.addEventListener("offline", () => goster('<b>İnternet kesildi.</b> Bu sayfa çalışmaya devam ediyor.', true));
    window.addEventListener("online", () => goster('İnternet geri geldi.', false));
}

// ---------- Diğer uygulamalar ----------
// Aynı adreste dört uygulama var ama birbirlerini tanıtmıyorlardı.
// Hem ziyaretçi diğerlerini görsün hem de Google iç bağlantıları saysın.
const DIGER_UYGULAMALAR = [
    { ad: "Hava Durumu", adres: "../mobil/", not: "Saatlik ve 7 günlük" },
    { ad: "Kur Pusulası", adres: "../kur-pusulasi/", not: "Döviz, altın ve tahmin" },
    { ad: "Göz Molası", adres: "../goz-molasi/", not: "Ekran başında göz yorgunluğuna" },
    { ad: "Haftalık Planlayıcı", adres: "../planlayici/", not: "Ders ve iş programı" },
    { ad: "Muhasebe", adres: "../muhasebe/", not: "Gelir, gider, kasa ve cari" }
];

function digerUygulamalar() {
    const alt = document.querySelector("footer");
    if (!alt || alt.querySelector(".diger-uygulamalar")) return;
    const k = document.createElement("div");
    k.className = "diger-uygulamalar";
    k.innerHTML = `<h2>Diğer ücretsiz uygulamalarım</h2>
        <div class="diger-izgara">${DIGER_UYGULAMALAR.map(u =>
            `<a class="diger-kart" href="${u.adres}"><b>${u.ad}</b><span>${u.not}</span></a>`).join("")}</div>`;
    alt.insertBefore(k, alt.firstChild);
}

// ---------- Son kullanılanlar geçmişi ----------
// Ana sayfa "Son kullandıklarınız" şeridini bundan doldurur.
// Yalnızca araç yolu tutulur; hiçbir hesap verisi kaydedilmez.
function gecmiseEkle(yol) {
    if (!yol || yol === "index.html" || yol === "gizlilik.html") return;
    try {
        let g = JSON.parse(localStorage.getItem("hesapGecmis") || "[]");
        g = [yol].concat(g.filter(x => x !== yol)).slice(0, 8);
        localStorage.setItem("hesapGecmis", JSON.stringify(g));
    } catch (e) { }
}

// ---------- Boş sonuç durumu ----------
// 31 sayfa eksik girdide SESSİZCE boş kutu gösteriyordu: kullanıcı 0 yazıyor,
// ekranda hiçbir şey olmuyor, neden olmadığını da bilmiyordu.
// Artık ne yapması gerektiğini söylüyoruz.
/* Metni HTML'e gomulebilir hale getirir. AYIKLAMAK degil KACIRMAK:
   ayiklamak kullanicinin yazdigini degistirir, "<5" yazan kisi neden
   uyarildigini anlayamaz. */
function kacir(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
                    .replace(/>/g, "&gt;").replace(/"/g, "&quot;")
                    .replace(/'/g, "&#39;");
}

/* MESAJ HTML DEGIL METINDIR.
   Olculdu (28 Agustos 2026): iki sayfa kullanicinin YAZDIGINI bu mesaja
   koyuyordu -- `sayi-yaziyla-yazma` 20 karakter, `alan-cevre-hacim` 12
   karakter kirparak. Girdiler adres cubugunda tasindigi icin bu metin
   SALDIRGANIN hazirladigi bir baglantidan gelebilir; `innerHTML` ile
   basilinca saldirganin etiketi bizim adresimizde calisirdi: kayitli
   butce okunabilir, sahte sonuc gosterilebilirdi.
   Olculen kanit: `x<b data-sizinti=1>y` yuku `sayi-yaziyla-yazma`
   sayfasinda GERCEK bir dugum olusturdu (test-guvenlik.html).
   Kirpma koruma DEGILDI -- yalnizca uzun yukleri eledi, kisalari gecirdi;
   `alan-cevre-hacim` bu yuzden "temiz" gorunuyordu.
   Cagiranlarin hicbiri isaretleme gondermiyor; mesaj METIN olarak
   yaziliyor, boylece bundan sonraki cagiranlar da kendiliginden korunur. */
function sonucBekliyor(mesaj) {
    const o = document.getElementById("ozet");
    if (o) {
        o.innerHTML = `<div class="kutu one-cikan bekleyen"><div class="cevap">
        <p class="bekleyen-baslik">Sonuç burada görünecek</p>
        <p class="kucuk"></p>
    </div></div>`;
        o.querySelector(".bekleyen .kucuk").textContent = mesaj ||
            "Yukarıdaki alanları doldurun — hesap siz yazarken anında yapılır.";
    }
    // BAYAT SONUC HATASI (27 Agustos 2026): burasi yalnizca #ozet ve #dokum'u
    // temizliyordu. net-maas sayfasinda 12 aylik tablo (#tablo) ONCEKI hesabi
    // gostermeye devam ediyordu: kutu bosaltilinca ustte "Brut maasinizi yazin"
    // yaziyor, altta hala "Ocak 90.251,22 TL" duruyordu. Kullanici artik
    // girmedigi bir maasin dokumunu okuyor -- cokme yok, sadece yalan.
    // Yeni sayfa eklerken sonuc kabina data-sonuc koymak yeterli.
    ["dokum", "tablo", "liste"].forEach(function (kimlik) {
        const k = document.getElementById(kimlik);
        if (k) k.innerHTML = "";
    });
    document.querySelectorAll("[data-sonuc]").forEach(function (k) { k.innerHTML = ""; });
}
