/* KAVURGA: DIL KATMANI (Turkce varsayilan, Ingilizce)
   Tek sayfa, tek sozluk. Dile bagli olan: metin, sayi okuma
   (C.dilAyarla), sayi yazma (Dil.yerel). PARA BIRIMI dile bagli
   DEGILDIR; hic secilmemisse dilden turetilir ve turetilen deger
   diske YAZILMAZ. Defterde KOD durur, ekrana ceviri cikar (veri.js).

   Bazi anahtarlar degiskenle cagrilir (gecmis*, kiyas*, h_*):
   duz aramada "kullanilmiyor" gorunurler, SILMEYIN. */
(function (global) {
    'use strict';

    var ANAHTAR_DIL = 'kahve-dil';
    var ANAHTAR_PARA = 'kahve-para';

    /* ---------------- PARA BİRİMLERİ ----------------
       Simge ve KONUM ayrı: Türkçe'de "500,00 ₺", İngilizce'de
       "$500.00". Simgeyi hep sona koysaydık İngilizce yanlış olurdu. */
    var PARALAR = {
        TL:  { simge: '₺', once: false },
        USD: { simge: '$', once: true },
        EUR: { simge: '€', once: true },
        GBP: { simge: '£', once: true }
    };

    /* ================= SÖZLÜK =================
       Anahtar adları TÜRKÇE ve anlamlıdır; `sinama.html` her ikisinin
       de dolu olduğunu denetler. Boş bırakılan bir çeviri, ekranda
       BOŞLUK olarak görünür -- sessiz kusur. */
    var S = {
        renkBaslik: { tr: 'Renk', en: 'Colour' },
        dilBaslik: { tr: 'Dil', en: 'Language' },
        paraBaslik: { tr: 'Para birimi', en: 'Currency' },
        paraNot: { tr: 'Para birimi dilden ayrıdır; değiştirince sayılar aynı kalır, yalnız simge değişir.', en: 'Currency is separate from language; changing it only changes the symbol, not the numbers.' },
        sayfaBasligi: { tr: 'Kavurga — kavurma firesi, maliyet, harman, defter', en: 'Kavurga — roast loss, cost, blend and roast log' },
        sekmeler: { tr: 'Bölümler', en: 'Sections' },
        tMaliyet: { tr: 'Maliyet', en: 'Cost' },
        tHarman: { tr: 'Harman', en: 'Blend' },
        tDemleme: { tr: 'Demleme', en: 'Brewing' },
        tEnvanter: { tr: 'Envanter', en: 'Inventory' },
        tDefter: { tr: 'Defter', en: 'Log' },
        fireAciklama: { tr: 'Kaç kilo koydunuz, kaç kilo çıktı? Aradaki kayıp <strong>firedir</strong>. Her partiyi tartınca kendi makinenizin gerçek firesini öğrenirsiniz.', en: 'How much went in, how much came out? The gap is <strong>roast loss</strong>. Weigh every batch and you learn your own machine’s real loss.' },
        fGirisEt: { tr: 'Giren yeşil', en: 'Green in' },
        fCikisEt: { tr: 'Çıkan kavrulmuş', en: 'Roasted out' },
        fireKaydet: { tr: 'Deftere kaydet', en: 'Save to log' },
        hFireEt: { tr: 'Fire oranı', en: 'Loss rate' },
        hYesilEt: { tr: 'Yeşil koyacağım', en: 'Green I will load' },
        hHedefEt: { tr: 'Kavrulmuş istiyorum', en: 'Roasted I want' },
        maliyetAciklama: { tr: 'Yeşil kahvenin kilo fiyatı, kavrulmuşun maliyeti <strong>değildir</strong>. Fire yüzünden 1 kilo kavrulmuş için daha fazla yeşil gerekir. Bu farkı atlayan zararına satar.', en: 'The price of green coffee per kilo is <strong>not</strong> the cost of roasted. Because of roast loss, 1 kg of roasted needs more green. Miss this and you sell at a loss.' },
        mFiyatEt: { tr: 'Yeşil kahve', en: 'Green coffee' },
        mFireEt: { tr: 'Fire', en: 'Loss' },
        mPartiEt: { tr: 'Parti büyüklüğü', en: 'Batch size' },
        mEnerjiEt: { tr: 'Enerji', en: 'Energy' },
        mIscilikEt: { tr: 'İşçilik', en: 'Labour' },
        mPaketEt: { tr: 'Paket', en: 'Bag' },
        mAmbalajEt: { tr: 'Ambalaj', en: 'Packaging' },
        mFincanEt: { tr: 'Fincan', en: 'Cup' },
        birimGram: { tr: 'gram', en: 'grams' },
        birimParti: { tr: '/ parti', en: '/ batch' },
        birimPaket: { tr: '/ paket', en: '/ bag' },
        birimKg: { tr: '/ kg', en: '/ kg' },
        maliyetAlt: { tr: 'kavrulmuş kahvenin kilo maliyeti', en: 'cost per kilo of roasted coffee' },
        harmanAciklama: { tr: 'Oranları yazın; her çekirdekten kaç kilo <strong>yeşil</strong> gerektiğini fire dahil bulur.', en: 'Enter the ratios; it finds how many kilos of <strong>green</strong> you need from each bean, loss included.' },
        bHedefEt: { tr: 'Hedef kavrulmuş', en: 'Target roasted' },
        bEkle: { tr: 'Çekirdek ekle', en: 'Add bean' },
        harmanAlt: { tr: 'toplam yeşil kahve', en: 'total green coffee' },
        demlemeAciklama: { tr: 'Kaç ml su için kaç gram kahve? <strong>Oranlar tariftir</strong>, zevkinize göre değiştirin.', en: 'How many grams for how much water? <strong>Ratios are recipes</strong>; adjust them to taste.' },
        dYontemEt: { tr: 'Yöntem', en: 'Method' },
        dSuEt: { tr: 'Su', en: 'Water' },
        dOranEt: { tr: 'Oran', en: 'Ratio' },
        envanterAciklama: { tr: '<strong>Yeşil ve kavrulmuş ayrı depodur.</strong> 10 kg yeşil düşer, %15 fireyle 8,5 kg kavrulmuş artar; aradaki 1,5 kg uçup gider. Bu yüzden kavrulmuşun kilosu yeşilinkinden pahalıdır.', en: '<strong>Green and roasted are separate stores.</strong> 10 kg of green leaves and, at 15% loss, 8.5 kg of roasted arrives; the other 1.5 kg is gone. That is why roasted costs more per kilo than green.' },
        hareketEkle: { tr: 'Hareket ekle', en: 'Add movement' },
        nTurEt: { tr: 'Ne oldu?', en: 'What happened?' },
        turAlim: { tr: 'Aldım', en: 'Bought' },
        turKavurma: { tr: 'Kavurdum', en: 'Roasted' },
        turSatis: { tr: 'Sattım', en: 'Sold' },
        turZayi: { tr: 'Zayi', en: 'Lost' },
        nTarihEt: { tr: 'Tarih', en: 'Date' },
        nCesitEt: { tr: 'Çeşit', en: 'Variety' },
        nCesitYer: { tr: 'örn. Brezilya', en: 'e.g. Brazil' },
        nKgEt: { tr: 'Ağırlık', en: 'Weight' },
        nKgKavurma: { tr: 'Kavurmaya giren', en: 'Loaded into roast' },
        nKgKavurmaAlt: { tr: 'kg yeşil', en: 'kg green' },
        nFiyatEt: { tr: 'Kilo fiyatı', en: 'Price per kilo' },
        nFireEt: { tr: 'Fire', en: 'Loss' },
        nNeredeEt: { tr: 'Hangi depodan', en: 'From which store' },
        depoKavrulmus: { tr: 'Kavrulmuş', en: 'Roasted' },
        depoYesil: { tr: 'Yeşil', en: 'Green' },
        nCikisEt: { tr: 'Çıkan ağırlık', en: 'Output weight' },
        nCikisAlt: { tr: 'kg, fire yerine', en: 'kg, instead of loss' },
        nEkle: { tr: 'Kaydet', en: 'Save' },
        hareketlerBaslik: { tr: 'Hareketler', en: 'Movements' },
        defterAciklama: { tr: 'Her parti deftere yazılır. Uygulama <strong>sizin ortalamanızı</strong> ve partiler arası oynamayı gösterir. Gelişim oranı için “doğru” bir aralık yazmayız; makineye ve çekirdeğe göre değişir.', en: 'Every batch goes in the log. The app shows <strong>your own average</strong> and the spread between batches. We do not print a “correct” range for development; it depends on the machine and the bean.' },
        partiFormBaslik: { tr: 'Not ve ayrıntılar', en: 'Notes and details' },
        pMenseEt: { tr: 'Menşe', en: 'Origin' },
        pIslemeEt: { tr: 'İşleme', en: 'Processing' },
        pTurEt: { tr: 'Çekirdek türü', en: 'Bean species' },
        pVaryeteEt: { tr: 'Varyete', en: 'Variety' },
        pDereceEt: { tr: 'Kavurma derecesi', en: 'Roast level' },
        pToplamEt: { tr: 'Toplam süre', en: 'Total time' },
        pToplamAlt: { tr: 'dakika:saniye', en: 'minutes:seconds' },
        pCatlakEt: { tr: 'İlk çatlak', en: 'First crack' },
        pCatlakAlt: { tr: 'dakika:saniye', en: 'minutes:seconds' },
        pSarjEt: { tr: 'Şarj sıcaklığı', en: 'Charge temperature' },
        pCikisIsiEt: { tr: 'Çıkış sıcaklığı', en: 'Drop temperature' },
        pNotEt: { tr: 'Not', en: 'Note' },
        pNotAlt: { tr: 'tat, koku, gözlem', en: 'taste, aroma, observation' },
        pNotYer: { tr: 'örn. çikolata, fındık; ikinci çatlak duyulmadı', en: 'e.g. chocolate, hazelnut; no second crack heard' },
        bosSecim: { tr: 'Belirtilmedi', en: 'Not specified' },
        bosSecin: { tr: 'Seçin', en: 'Choose' },
        girdiCikti: { tr: '{0} girdi, {1} çıktı, {2} kayıp.', en: '{0} in, {1} out, {2} lost.' },
        etiketKavrulmus: { tr: 'kavrulmuş {0}', en: 'roasted {0}' },
        etiketKayip: { tr: 'kayıp {0}', en: 'lost {0}' },
        duyurFire: { tr: 'Fire yüzde {0}. {1} kavrulmuş kahve çıkar.', en: 'Roast loss {0} percent. {1} of roasted coffee comes out.' },
        cevirCikar: { tr: 'kavrulmuş çıkar, {0} kayıp', en: 'of roasted comes out, {0} lost' },
        cevirKoymali: { tr: 'yeşil kahve koymalısınız', en: 'of green coffee you must load' },
        ciftYesilPayi: { tr: 'yeşil kahve payı', en: 'green coffee share' },
        ciftGiderPayi: { tr: 'enerji + işçilik payı', en: 'energy + labour share' },
        maliyetFark: { tr: 'Yeşil kahveye <strong>{0}</strong> veriyorsunuz, ama kavrulmuşun kilosu size <strong>{1}</strong>. Aradaki <strong>{2}</strong> fire yüzünden. Bu farkı hesaba katmayan zararına satar.', en: 'You pay <strong>{0}</strong> for green, but a kilo of roasted costs you <strong>{1}</strong>. The <strong>{2}</strong> gap is roast loss. Anyone who ignores it sells at a loss.' },
        girilmedi: { tr: 'Boş bıraktıklarınız hesaba katılmadı: {0}', en: 'Left blank, so not counted: {0}' },
        cekirdekEt: { tr: 'Çekirdek', en: 'Bean' },
        cekirdekN: { tr: 'Çekirdek {0}', en: 'Bean {0}' },
        oranEt: { tr: 'Oran', en: 'Ratio' },
        duyurHarman: { tr: 'Toplam {0} yeşil kahve gerekiyor.', en: '{0} of green coffee needed in total.' },
        hareketIslenmedi: { tr: 'Hareket işlenmedi: {0}', en: 'Movement not recorded: {0}' },
        hareketIslendi: { tr: 'Hareket işlendi.', en: 'Movement recorded.' },
        kaydedilemedi: { tr: 'Kaydedilemedi. Tarayıcı site verilerini engelliyor olabilir; sayfayı kapatırsanız yazdıklarınız kaybolur.', en: 'Could not save. The browser may be blocking site data; close the page and your entries are gone.' },
        kaydedilemediKisa: { tr: 'Kaydedilemedi. Tarayıcı site verilerini engelliyor olabilir.', en: 'Could not save. The browser may be blocking site data.' },
        hesaplanamadi: { tr: 'Kayıtlı hareketler hesaplanamadı: {0}', en: 'Recorded movements could not be calculated: {0}' },
        depoBos: { tr: 'Depo boş. Aldığınız yeşil kahveyi yazın, kalanı ve kilosunu biz tutalım.', en: 'Stock is empty. Enter the green coffee you bought; we track what is left and its cost.' },
        kavrulmusEk: { tr: '{0} kavrulmuş', en: '{0} roasted' },
        depoOzet: { tr: '{0} yeşil bekliyor · depodaki para {1}', en: '{0} of green waiting · value in stock {1}' },
        fireNotTek: { tr: 'Kavrulmuş stok %{0} fireyle hesaplandı.', en: 'Roasted stock calculated at {0}% loss.' },
        fireNotAralik: { tr: '{0} kavurma, fire %{1} ile %{2} arasında', en: '{0} roasts, loss between {1}% and {2}%' },
        etiketYesil: { tr: 'yeşil', en: 'green' },
        etiketKavrulmusKisa: { tr: 'kavrulmuş', en: 'roasted' },
        cikanKg: { tr: 'çıkan {0} kg (fire ölçüldü)', en: '{0} kg out (loss measured)' },
        depodan: { tr: '{0} depodan', en: 'from the {0} store' },
        partiYok: { tr: 'Defter boş. İlk partiyi kaydedin, kendi fire ortalamanız burada oluşsun.', en: 'The log is empty. Save your first batch and your own average builds up here.' },
        enDusuk: { tr: 'en düşük', en: 'lowest' },
        enYuksek: { tr: 'en yüksek', en: 'highest' },
        partiDuyur: { tr: '{0}, fire yüzde {1}. Ayrıntı için dokunun.', en: '{0}, roast loss {1} percent. Tap for details.' },
        okunamadi: { tr: 'Girilen değer sayı olarak okunamadı.', en: 'The value entered could not be read as a number.' },
        suOranPozitif: { tr: 'Su ve oran sıfırdan büyük olmalı.', en: 'Water and ratio must be greater than zero.' },
        demlemeAlt2: { tr: '{0} ml su için, 1:{1} oranında', en: 'for {0} ml of water, at a 1:{1} ratio' },
        dtrKutu: { tr: 'Gelişim oranı <strong>%{0}</strong>. İlk çatlaktan sonra {1} geçmiş.', en: 'Development ratio <strong>{0}%</strong>. {1} elapsed after first crack.' },
        temaKoyu: { tr: 'Koyu', en: 'Dark' },
        temaAcik: { tr: 'Açık', en: 'Light' },
        depolamaKapali: { tr: 'Tarayıcınız site verilerini engelliyor. Hesaplar çalışır ama defter ve depo KAYDEDİLEMEZ.', en: 'Your browser is blocking site data. The calculators work, but the log and stock CANNOT be saved.' },
        ciftPaket: { tr: 'paket maliyeti', en: 'packaging cost' },
        ciftFincan: { tr: 'fincan maliyeti', en: 'cost per cup' },
        duyurMaliyet: { tr: 'Kilo maliyeti {0}', en: 'Cost per kilo {0}' },
        turAdiAlim: { tr: 'Alım', en: 'Purchase' },
        turAdiKavurma: { tr: 'Kavurma', en: 'Roast' },
        turAdiSatis: { tr: 'Satış', en: 'Sale' },
        turAdiZayi: { tr: 'Zayi', en: 'Loss' },
        bilinmiyor: { tr: 'bilinmiyor', en: 'unknown' },
        kilosu: { tr: 'kilosu {0}', en: '{0} per kilo' },
        fireYuzde: { tr: 'fire %{0}', en: 'loss {0}%' },
        silDugme: { tr: 'sil', en: 'delete' },
        hareketSilindi: { tr: 'Hareket silindi.', en: 'Movement deleted.' },
        partiKaydedildi: { tr: 'Parti deftere kaydedildi.', en: 'Batch saved to the log.' },
        partiSilindi: { tr: 'Parti silindi.', en: 'Batch deleted.' },
        ortalamaFire: { tr: '{0} partide ortalama fireniz', en: 'your average loss over {0} batches' },
        oynama: { tr: 'oynama', en: 'spread' },
        bFiyatEt: { tr: 'Yeşil fiyatı', en: 'Green price' },
        harmanMaliyetBaslik: { tr: 'Bu harmanın kilo maliyeti', en: 'Cost per kilo of this blend' },
        harmanYesilOrt: { tr: 'yeşil ortalaması', en: 'green average' },
        harmanFiyatEksik: { tr: 'Kilo maliyeti için şunların yeşil fiyatı gerekiyor: {0}', en: 'To get the cost per kilo, these still need a green price: {0}' },
        mSatisEt: { tr: 'Satış fiyatım', en: 'My selling price' },
        yer750: { tr: 'örn. 750', en: 'e.g. 750' },
        satisKar: { tr: 'kilo başına kârınız', en: 'your profit per kilo' },
        satisZarar: { tr: 'kilo başına ZARARINIZ', en: 'your LOSS per kilo' },
        ciftMarj: { tr: 'Kâr marjı (satışın yüzdesi)', en: 'Margin (share of the selling price)' },
        ciftMarkup: { tr: 'Kâr oranı (maliyetin üstüne)', en: 'Markup (added on top of cost)' },
        ciftBasabas: { tr: 'Başabaş fiyat', en: 'Break-even price' },
        satisZararNot: { tr: 'Bu fiyat maliyetinizin altında. Başabaş için en az {0} gerekiyor.', en: 'This price is below your cost. You need at least {0} to break even.' },
        kayitAtlandi: { tr: '{0} kayıt okunamadı, hesaba katılmadı.', en: '{0} records could not be read and were left out.' },
        kayitAtlandiTek: { tr: '1 kayıt okunamadı, hesaba katılmadı.', en: '1 record could not be read and was left out.' },
        gecmisYok: { tr: 'Kaydettikçe kendi ortalamanız burada çıkacak.', en: 'Your own average will appear here as you save.' },
        gecmisOrt: { tr: '{0} partide ortalamanız', en: 'your average over {0} batches' },
        gecmisTek: { tr: '1 partilik kaydınız', en: 'from your 1 saved batch' },
        gecmisUstunde: { tr: 'Bu ölçüm ortalamanızın <b>{0} puan üstünde</b>.', en: 'This one is <b>{0} points above</b> your average.' },
        gecmisAltinda: { tr: 'Bu ölçüm ortalamanızın <b>{0} puan altında</b>.', en: 'This one is <b>{0} points below</b> your average.' },
        gecmisAyni: { tr: 'Bu ölçüm ortalamanızla <b>aynı</b>.', en: 'This one is <b>the same</b> as your average.' },
        kiyasOlagan: { tr: '{0} önceki partiye göre olağan · ort. {1}', en: 'usual for your {0} earlier batches · avg {1}' },
        kiyasYuksek: { tr: '{0} önceki partiye göre YÜKSEK · ort. {1}', en: 'HIGH vs your {0} earlier batches · avg {1}' },
        kiyasDusuk: { tr: '{0} önceki partiye göre DÜŞÜK · ort. {1}', en: 'LOW vs your {0} earlier batches · avg {1}' },
        kiyasAralik: { tr: 'aralık {0} ile {1}', en: 'range {0} to {1}' },
        kiyasDtr: { tr: 'gelişim ort. {0} ({1} partide)', en: 'avg development {0} (over {1} batches)' },
        kiyasDtrTek: { tr: 'gelişim ort. {0} (1 partide)', en: 'avg development {0} (over 1 batch)' },
        kiyasAz: { tr: 'Kıyas için aynı çekirdek ve derecede en az 2 önceki parti gerekiyor ({0} var).', en: 'Comparison needs at least 2 earlier batches of the same bean and roast ({0} found).' },
        kiyasKunye: { tr: 'Menşe ve kavurma derecesini yazarsanız bu partiyi öncekilerle kıyaslayabiliriz.', en: 'Add the origin and roast level and we can compare this batch with earlier ones.' },
        puan: { tr: '{0} puan', en: '{0} points' },
        duyurDemleme: { tr: '{0} gram kahve gerekiyor.', en: '{0} grams of coffee needed.' },
        renkKahve: { tr: 'Kahve', en: 'Coffee' },
        renkKiraz: { tr: 'Kiraz', en: 'Cherry' },
        renkYesil: { tr: 'Yeşil', en: 'Green' },
        renkOkyanus: { tr: 'Okyanus', en: 'Ocean' },
        renkMor: { tr: 'Mor', en: 'Purple' },
        dilDegisti: { tr: 'Dil Türkçe olarak ayarlandı.', en: 'Language set to English.' },
        makineBaslik: { tr: 'Kavurma makinesi', en: 'Coffee roaster' },
        makineOzet: { tr: 'Huniye {0} yeşil girdi, tepsiye {1} kavrulmuş çıktı; aradaki {2} buharlaştı.', en: '{0} of green went into the hopper, {1} of roasted came out to the tray; the {2} between them evaporated.' },
        makineSekmeBaslik: { tr: 'Kavurma makinesi', en: 'The roaster' },
        makine3dYukleniyor: { tr: 'Üç boyutlu makine yükleniyor…', en: 'Loading the 3D machine…' },
        makine3dOlmadi: { tr: 'Üç boyutlu görünüm açılamadı. Fotoğrafın üzerinden devam edebilirsiniz.', en: 'The 3D view could not start. You can keep using the photo.' },
        makineFotoAlt: { tr: 'Tamburlu kahve kavurma makinesi: üstte hazne, ortada tambur kapağı, önde soğutma teknesi.', en: 'Drum coffee roaster: hopper on top, drum door in the middle, cooling tray in front.' },
        makineTepsi: { tr: 'Soğutma teknesi: dokununca ne kadar kahve çıktığını söyler', en: 'Cooling tray: tap to see how much coffee came out' },
        makDurTepsiBos: { tr: 'Tekne henüz boş. Önce kavurun, sonra boşaltın.', en: 'The tray is still empty. Roast first, then discharge.' },
        makineHazneKol: { tr: 'Hazne kolu: çekince çekirdek tambura dökülür', en: 'Hopper lever: pull to drop the beans into the drum' },
        makineKasik: { tr: 'Kontrol kaşığı: çekince o anki çekirdek görünür', en: 'Trier: pull it out to see the beans right now' },
        makineBosaltKol: { tr: 'Boşaltma kolu: aşağı çekince kahve soğutma teknesine dökülür', en: 'Discharge lever: pull down to drop the coffee into the cooling tray' },
        makineEtHazne: { tr: 'Hazne', en: 'Hopper' },
        makineEtBosalt: { tr: 'Boşaltma kolu', en: 'Discharge lever' },
        makineEtKasik: { tr: 'Kontrol kaşığı', en: 'Trier' },
        makineEtTepsi: { tr: 'Soğutma teknesi', en: 'Cooling tray' },
        makDurHazir: { tr: 'Hazne dolu, fireniz {0}. Hazneye dokunun.', en: 'Hopper loaded, your loss is {0}. Tap the hopper.' },
        makDurOlcumYok: { tr: 'Henüz tartı girmediniz; makine çalışır ama kilo yazmaz. Hazneye dokunun.', en: 'No weights yet; the machine works but shows no kilos. Tap the hopper.' },
        makDurDokuluyor: { tr: 'Kapak açıldı, {0} yeşil çekirdek tambura dökülüyor.', en: 'Gate open, {0} of green coffee is dropping into the drum.' },
        makDurDokulOlcumsuz: { tr: 'Kapak açıldı, çekirdek tambura dökülüyor.', en: 'Gate open, beans are dropping into the drum.' },
        makDurSarjTamam: { tr: 'Tambur dönüyor, alev açık. Şimdi kontrol kaşığını çekin.', en: 'The drum is turning and the flame is on. Now pull the trier.' },
        makDurOnceSarj: { tr: 'Tambur boş. Önce hazneye dokunun.', en: 'The drum is empty. Tap the hopper first.' },
        makDurKasik: { tr: 'Kaşıktaki renk, ölçtüğünüz {0} firenin rengidir.', en: 'The colour on the trier matches your measured {0} loss.' },
        makDurKasikOlcumsuz: { tr: 'Kaşık boş görünüyor; renk ancak ölçtüğünüz fireden gelir.', en: 'The trier looks empty; the colour only comes from a loss you measured.' },
        makDurKasikGirdi: { tr: 'Kaşık yerine girdi.', en: 'Trier back in.' },
        makDurBosaliyor: { tr: 'Kapak açıldı, kahve soğutma teknesine akıyor.', en: 'Door open, the coffee is flowing into the cooling tray.' },
        makDurBosaldi: { tr: 'Teknede {0} kavrulmuş kahve var; {1} kabuk ve nem olarak gitti.', en: '{0} of roasted coffee in the tray; {1} left as chaff and moisture.' },
        makDurBosaldiOlcumsuz: { tr: 'Boşaltıldı. Kiloları görmek için Kavur ekranında tartınızı girin.', en: 'Discharged. Enter your weights on the Roast screen to see the kilos.' },
        makineFotoEt: { tr: 'Fotoğraf:', en: 'Photo:' },
        makineSifirla: { tr: 'Baştan', en: 'Start over' },
        makineParcaBaslik: { tr: 'Parçalar ne işe yarar', en: 'What the parts do' },
        parcaHuni: { tr: 'Hazne', en: 'Hopper' },
        parcaHuniAcik: { tr: 'Yeşil kahve buraya dökülür.', en: 'Green coffee goes in here.' },
        parcaTambur: { tr: 'Tambur', en: 'Drum' },
        parcaTamburAcik: { tr: 'Çekirdek burada döner ve kavrulur; nem atar, ağırlık kaybeder.', en: 'The beans turn and roast here; they lose moisture and weight.' },
        parcaTepsi: { tr: 'Soğutma teknesi', en: 'Cooling tray' },
        parcaTepsiAcik: { tr: 'Kavrulan kahve buraya boşalır ve soğur.', en: 'The roasted coffee drops here and cools.' },
        parcaPanel: { tr: 'Kumanda paneli', en: 'Control panel' },
        parcaPanelAcik: { tr: 'Sıcaklığı ve süreyi gösterir.', en: 'Shows temperature and time.' },
        parcaKavuz: { tr: 'Kavuz haznesi', en: 'Chaff collector' },
        parcaKavuzAcik: { tr: 'Çekirdeğin kabuğu buraya toplanır; kaybolan ağırlığın bir kısmıdır.', en: 'The bean skins collect here; part of the weight you lose.' },
        yer10: { tr: 'örn. 10', en: 'e.g. 10' },
        yer100: { tr: 'örn. 100', en: 'e.g. 100' },
        yer12: { tr: 'örn. 12', en: 'e.g. 12' },
        yer15: { tr: 'örn. 15', en: 'e.g. 15' },
        yer195: { tr: 'örn. 195', en: 'e.g. 195' },
        yer212: { tr: 'örn. 212', en: 'e.g. 212' },
        yer250: { tr: 'örn. 250', en: 'e.g. 250' },
        yer5: { tr: 'örn. 5', en: 'e.g. 5' },
        yer500: { tr: 'örn. 500', en: 'e.g. 500' },
        yer60: { tr: 'örn. 60', en: 'e.g. 60' },
        yer7: { tr: 'örn. 7', en: 'e.g. 7' },
        yer85: { tr: 'örn. 8,5', en: 'e.g. 8.5' },
        kurBaslik: { tr: 'Uygulama olarak kur', en: 'Install as an app' },
        kurMetin: { tr: 'Ana ekranınıza ekleyin, internetsiz de çalışsın', en: 'Add it to your home screen; it works offline too' },
        kurKapi: { tr: 'Uygulamayı yükle', en: 'Install app' },
        kurKapat: { tr: 'Tamam', en: 'OK' },
        guncelMetin: { tr: 'Yeni sürüm hazır', en: 'New version ready' },
        guncelBtn: { tr: 'Yenile', en: 'Refresh' },
        kurBtn: { tr: 'Kur', en: 'Install' },
        kurSonra: { tr: 'Şimdi değil', en: 'Not now' },
        kurNasil: { tr: 'Nasıl?', en: 'How?' },
        kurIos: { tr: 'Safari’de paylaş düğmesine (kutudan çıkan ok) dokunun, sonra “Ana Ekrana Ekle” deyin.', en: 'In Safari, tap the share button (the box with an arrow), then choose “Add to Home Screen”.' },
        kurDiger: { tr: 'Tarayıcı menüsünü açın ve “Uygulamayı yükle” ya da “Ana ekrana ekle” seçeneğini seçin.', en: 'Open the browser menu and choose “Install app” or “Add to Home screen”.' },
        ayarlar: { tr: 'Ayarlar', en: 'Settings' },
        kapat: { tr: 'Kapat', en: 'Close' },
        geri: { tr: 'Geri', en: 'Back' },
        geriAl: { tr: 'Geri al', en: 'Undo' },
        yeniSurumVar: { tr: 'Ayarlar: yeni sürüm hazır', en: 'Settings: new version ready' },
        tKavur: { tr: 'Kavur', en: 'Roast' },
        tDepo: { tr: 'Depo', en: 'Stock' },
        tHesap: { tr: 'Hesap', en: 'Costs' },
        kIpucu: { tr: 'Yeşil kahveyi tartın, Başlat’a basın. Süreyi biz tutalım.', en: 'Weigh the green coffee and press Start. We keep the time.' },
        kMenseEt: { tr: 'Çekirdek', en: 'Bean' },
        kBaslat: { tr: 'Başlat', en: 'Start' },
        kTart: { tr: 'Süre tutmadan tartı gir', en: 'Enter weights without timing' },
        kSonBaslik: { tr: 'Son kavurmalar', en: 'Latest roasts' },
        kAyni: { tr: 'Aynısını kavur', en: 'Roast this again' },
        cBirak: { tr: 'Kavurmayı bırak', en: 'Abandon roast' },
        cBirakildi: { tr: 'Kavurma bırakıldı.', en: 'Roast abandoned.' },
        cSure: { tr: 'Geçen süre', en: 'Elapsed time' },
        cIsi: { tr: 'Sıcaklık', en: 'Temperature' },
        cEksi: { tr: 'Sıcaklığı azalt', en: 'Lower temperature' },
        cArti: { tr: 'Sıcaklığı artır', en: 'Raise temperature' },
        cCatlak: { tr: 'İlk çatlak', en: 'First crack' },
        cCatlakOldu: { tr: 'Çatlak {0}', en: 'Crack {0}' },
        cGelisim: { tr: 'gelişim {0} · {1}', en: 'development {0} · {1}' },
        cBitir: { tr: 'Kavurmayı bitir', en: 'Finish roast' },
        cGecenHepsi: { tr: 'Son kavurmada çatlak {0}, bitiş {1}', en: 'Last roast: crack {0}, end {1}' },
        cGecenBitis: { tr: 'Son kavurma {0} sürdü', en: 'Last roast took {0}' },
        sBitti: { tr: 'Kavurma bitti', en: 'Roast finished' },
        sTart: { tr: 'Tartı gir', en: 'Enter weights' },
        sDevam: { tr: 'Süreye dön', en: 'Back to timer' },
        sVazgecildi: { tr: 'Kayıt bırakıldı.', en: 'Entry discarded.' },
        sIpucu: { tr: 'Kahve soğuyunca tartın, çıkan ağırlığı yazın.', en: 'Weigh the coffee once it cools and enter the output.' },
        sSure: { tr: 'Süre', en: 'Time' },
        sGelisim: { tr: 'Gelişim', en: 'Development' },
        fireBasligi: { tr: 'fire', en: 'loss' },
        cevirKisa: { tr: 'Kaç kilo?', en: 'How many kg?' },
        cevirIpucu: { tr: 'Fireyi yazın, sonra iki ağırlıktan birini. Ötekini biz buluruz.', en: 'Enter the loss, then one of the two weights. We find the other.' },
        ortKullan: { tr: 'Ortalamam {0}', en: 'My average {0}' },
        mDahaBaslik: { tr: 'Gider, paket ve fincan ekle', en: 'Add running costs, bag and cup' },
        maliyetIpucu: { tr: 'Yeşil fiyatını ve fireyi yazın, kilo maliyeti burada çıksın.', en: 'Enter the green price and the loss; the cost per kilo appears here.' },
        bSil: { tr: 'Çekirdeği çıkar', en: 'Remove bean' },
        bSilindi: { tr: 'Çekirdek çıkarıldı.', en: 'Bean removed.' },
        hareketKayitNo: { tr: '{0}. kayıt', en: 'no. {0}' },
        ilkKavurma: { tr: 'İlk kavurmayı başlat', en: 'Start your first roast' },
        partiSil: { tr: 'Partiyi sil', en: 'Delete batch' },
        gorunumBaslik: { tr: 'Görünüm', en: 'Appearance' },
        temaOto: { tr: 'Telefona uy', en: 'Match device' },
        veriNot: { tr: 'Defter ve depo yalnız bu cihazda durur. Telefonu değiştirmeden önce yedek dosyası al.', en: 'Your logbook and stock stay on this device only. Take a backup file before you change phones.' },
        yedekBaslik: { tr: 'Yedek', en: 'Backup' },
        yedekAl: { tr: 'Yedek dosyası al', en: 'Save backup file' },
        yedekYukle: { tr: 'Yedeği yükle', en: 'Load backup' },
        yedekBos: { tr: 'Henüz yedeklenecek kayıt yok.', en: 'There is nothing to back up yet.' },
        yedekAlindi: { tr: '{0} kavurma ve {1} depo hareketi dosyaya yazıldı. Dosyayı indirilenlerde bulursun.', en: 'Saved to a file: {0} roasts and {1} stock entries. Look in your downloads.' },
        yedekOlmaz: { tr: 'Bu dosya Kavurga yedeği değil. Hiçbir kayıt değişmedi.', en: 'This is not a Kavurga backup. Nothing was changed.' },
        yedekAyni: { tr: 'Yedekteki kayıtların hepsi zaten burada.', en: 'Everything in this backup is already here.' },
        yedekGeldi: { tr: '{0} kavurma ve {1} depo hareketi eklendi.', en: 'Added {0} roasts and {1} stock entries.' },
        yedekDepo: { tr: 'Depo hareketleri buradakilerle tutmadığı için eklenmedi.', en: 'Stock entries did not fit the ones here, so they were not added.' },
        yedekAtla: { tr: '{0} bozuk kayıt atlandı.', en: 'Skipped {0} broken entries.' },
        bilgiBaslik: { tr: 'Bilgi', en: 'Info' },
        makine3dAc: { tr: 'Üç boyutlu göster', en: 'Show in 3D' },
        h_satir: { tr: 'Satır {0}: ', en: 'Row {0}: ' },
        h_sayi_okunamadi: { tr: '', en: 'The value entered could not be read as a number.' },
        h_giris_sifir: { tr: '', en: 'The green weight must be greater than zero.' },
        h_cikis_sifir: { tr: '', en: 'The roasted weight must be greater than zero.' },
        h_cikis_giristen_buyuk: { tr: '', en: 'The output cannot weigh more than the input. Check the scale or the unit.' },
        h_agirlik_sifir: { tr: '', en: 'The weight must be greater than zero.' },
        h_fire_negatif: { tr: '', en: 'Roast loss cannot be negative.' },
        h_fire_yuz: { tr: '', en: 'Roast loss cannot be 100% or more.' },
        h_fiyat_negatif: { tr: '', en: 'The price cannot be negative.' },
        h_bilesen_yok: { tr: '', en: 'Add at least one bean.' },
        h_oran_negatif: { tr: '', en: 'A ratio cannot be negative.' },
        h_oran_toplami: { tr: '', en: 'The ratios must add up to 100%; they add up to {0}% now.' },
        h_sure_sifir: { tr: '', en: 'Total time must be greater than zero.' },
        h_sure_negatif: { tr: '', en: 'Time cannot be negative.' },
        h_catlak_gec: { tr: '', en: 'First crack cannot come after the total time.' },
        h_cesit_yok: { tr: '', en: 'The variety cannot be empty.' },
        h_kg_sifir: { tr: '', en: 'The weight must be greater than zero.' },
        h_fiyat_yok: { tr: '', en: 'The purchase price is missing.' },
        h_fiyat_eksi: { tr: '', en: 'The price cannot be negative.' },
        h_fire_yok: { tr: '', en: 'A roast needs either the loss or the output weight.' },
        h_yesil_yetmez: { tr: '', en: 'Only {0} kg of green is in stock; this roast needs more.' },
        h_stok_yetmez: { tr: '', en: 'Only {0} kg is in stock; this needs more.' },
        h_tur_bilinmiyor: { tr: '', en: 'Unknown movement type.' },
        h_satis_sifir: { tr: '', en: 'The selling price must be greater than zero.' },
        h_maliyet_yok: { tr: '', en: 'Work out the cost per kilo first.' },
    };

    /* ================= MOTOR ================= */

    var ETKIN = 'tr';

    function diskten(anahtar) {
        try { return localStorage.getItem(anahtar); } catch (e) { return null; }
    }
    function diske(anahtar, deger) {
        try { localStorage.setItem(anahtar, deger); return true; } catch (e) { return false; }
    }

    /** Kullanıcının SEÇİMİ yoksa tarayıcının diline bakılır.
        TÜRETİLEN DEĞER DİSKE YAZILMAZ -- yazsaydık ilk açılışta donar,
        kullanıcı tarayıcı dilini değiştirse bile bir daha dinlenmezdi.
        (Tema için de aynı kural uygulanıyor; index.html başındaki
        betiğe bakın.) */
    function ilkDil() {
        var secim = diskten(ANAHTAR_DIL);
        if (secim === 'tr' || secim === 'en') return secim;
        var t = (global.navigator && (navigator.language || navigator.userLanguage)) || 'tr';
        return String(t).toLowerCase().indexOf('tr') === 0 ? 'tr' : 'en';
    }

    function oku() { return ETKIN; }

    /** Etkin dilin sayı yereli. Sayfada GÖRÜNEN her sayı bundan geçer.
        Sabit 'tr-TR' bırakılsaydı İngilizce arayüzde 1.500,50 yazardı;
        kullanıcı 1,5 sanabilirdi. */
    function yerel() { return ETKIN === 'en' ? 'en-US' : 'tr-TR'; }

    /** Etkin para birimi kodu. Seçim yoksa DİLDEN türetilir ve
        türetilmiş değer diske YAZILMAZ. */
    function paraKodu() {
        var secim = diskten(ANAHTAR_PARA);
        if (secim && PARALAR[secim]) return secim;
        return ETKIN === 'en' ? 'USD' : 'TL';
    }
    function paraSimge() { return PARALAR[paraKodu()].simge; }

    /** Biçimlenmiş sayıya para birimini DOĞRU YANDAN ekler. */
    function paraYaz(bicimliSayi) {
        var p = PARALAR[paraKodu()];
        return p.once ? p.simge + bicimliSayi : bicimliSayi + ' ' + p.simge;
    }

    function paraAyarla(kod) {
        if (!PARALAR[kod]) return false;
        diske(ANAHTAR_PARA, kod);
        return true;
    }

    /** Çeviri. `{0}`, `{1}` ... yerine sırayla argümanlar konur.

        ANAHTAR BULUNAMAZSA anahtarın KENDİSİ döner, boş dize değil.
        Boş dönseydi ekranda boşluk olurdu ve eksik çeviri GÖRÜNMEZDİ --
        tam da sessiz kusur. Anahtar adı görününce hemen fark edilir. */
    function T(anahtar) {
        var girdi = S[anahtar];
        var metin = girdi ? (girdi[ETKIN] || girdi.tr) : anahtar;
        if (arguments.length > 1) {
            var yerler = Array.prototype.slice.call(arguments, 1);
            metin = metin.replace(/\{(\d+)\}/g, function (tam, n) {
                return yerler[+n] === undefined ? tam : yerler[+n];
            });
        }
        return metin;
    }

    /** Sayfadaki duran metinleri çevirir.

        Dört öznitelik:
          data-i18n        -> textContent
          data-i18n-html   -> innerHTML  (içinde <strong> geçenler)
          data-i18n-yer    -> placeholder
          data-i18n-baslik -> title + aria-label

        `innerHTML` YALNIZ sözlükten gelen metne uygulanır; kullanıcı
        girdisi buraya hiç uğramaz. */
    function uygula(kok) {
        kok = kok || document;
        kok.querySelectorAll('[data-i18n]').forEach(function (o) {
            o.textContent = T(o.getAttribute('data-i18n'));
        });
        kok.querySelectorAll('[data-i18n-html]').forEach(function (o) {
            o.innerHTML = T(o.getAttribute('data-i18n-html'));
        });
        kok.querySelectorAll('[data-i18n-yer]').forEach(function (o) {
            o.setAttribute('placeholder', T(o.getAttribute('data-i18n-yer')));
        });
        kok.querySelectorAll('[data-i18n-baslik]').forEach(function (o) {
            var m = T(o.getAttribute('data-i18n-baslik'));
            o.setAttribute('title', m);
            o.setAttribute('aria-label', m);
        });
    }

    /** Dili değiştirir. ÜÇ YERE birden bildirir:
          1. `<html lang>`  -- ekran okuyucu doğru sesle okusun.
          2. `C.dilAyarla`  -- sayı OKUMA kuralı değişsin ("1,500").
          3. dinleyiciler   -- arayüz kendini yeniden çizsin.
        Biri atlanırsa arayüz İngilizce görünür ama sayıyı Türkçe
        okur; kullanıcı 1500 yazar, uygulama 1,5 anlar. Sessiz ve
        BİN KAT hata. */
    var dinleyiciler = [];
    function ayarla(d, kaydet) {
        ETKIN = (d === 'en') ? 'en' : 'tr';
        if (kaydet !== false) diske(ANAHTAR_DIL, ETKIN);
        try { document.documentElement.setAttribute('lang', ETKIN); } catch (e) {}
        if (global.C && global.C.dilAyarla) global.C.dilAyarla(ETKIN);
        try { uygula(); } catch (e) {}
        dinleyiciler.forEach(function (f) { try { f(ETKIN); } catch (e) {} });
        return ETKIN;
    }

    function dinle(f) { if (typeof f === 'function') dinleyiciler.push(f); }

    /** Açılışta çağrılır. Seçim yoksa tarayıcıdan türetir ve
        TÜRETİLMİŞ DEĞERİ DİSKE YAZMAZ (`kaydet: false`). */
    function baslat() {
        var secim = diskten(ANAHTAR_DIL);
        ayarla(ilkDil(), secim === 'tr' || secim === 'en');
    }

    global.Dil = {
        S: S,
        T: T,
        oku: oku,
        ayarla: ayarla,
        baslat: baslat,
        uygula: uygula,
        dinle: dinle,
        yerel: yerel,
        PARALAR: PARALAR,
        paraKodu: paraKodu,
        paraSimge: paraSimge,
        paraYaz: paraYaz,
        paraAyarla: paraAyarla
    };

    /* KENDINI HEMEN KURAR. Betik <body> sonunda yuklendigi icin DOM
       hazirdir. Boylece bu satirdan sonraki HER sey -- arayuz.js de,
       index.html'in sonundaki satir ici betikler de -- dogru dilde
       calisir. `baslat()` yeniden cagrilabilir; ikinci cagri zararsizdir. */
    try { baslat(); } catch (e) {}
})(typeof window !== 'undefined' ? window : this);
