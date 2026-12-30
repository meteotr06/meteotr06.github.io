 
 
 

import { ulkeAnahtari, ulkeAdi, kulupSayimi } from './ulke.js?v=135816678838984';
import { VARSAYILAN_EKONOMI, kadroDegeri, paraYaz } from './ekonomi.js?v=135816678838984';
import { VARSAYILAN_GELISIM } from './gelisim.js?v=135816678838984';
import { VARSAYILAN_UYUM } from './uyum.js?v=135816678838984';
import { VARSAYILAN_KONDISYON } from './kondisyon.js?v=135816678838984';
import { VARSAYILAN_ANTRENMAN } from './antrenman.js?v=135816678838984';
import { veriTemizle } from './guvenli-veri.js?v=135816678838984';



export const MAC_KURALI = 1;
 
export function ligeMacKuraliBas(lig) { if (lig) lig.macKurali = MAC_KURALI; return lig; }
 
export function macKuraliYaz(kurallar, lig) { if (kurallar && kurallar.simulasyon) kurallar.simulasyon.macKurali = Math.max(0, Math.min(MAC_KURALI, Math.floor(Number(lig && lig.macKurali) || 0))); return kurallar; }

export const VARSAYILAN_KURALLAR = {
  surum: 1,
  ligAdi: 'Dünya Ligi',
  sezon: '2026-27',

  kadro: {
    

    

    toplam: 18,             
    ilkOnbir: 11,
    enAzKaleci: 1,
    enCokKaleci: 2,
    enCokAyniKulupten: 3,   
             
    enCokAyniUlkeden: 0,    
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
     
     
     
     
    evSahibiAvantaji: 0.26,
    

  },

   
   
  ekonomi: VARSAYILAN_EKONOMI,
  gelisim: VARSAYILAN_GELISIM,
  uyum: VARSAYILAN_UYUM,
   
   
   
   
  kondisyon: VARSAYILAN_KONDISYON,
  

  antrenman: VARSAYILAN_ANTRENMAN,

   
   
   
   
   
   
   
   
   
   
   
  havuz: {
    mod: 'yok',               
    orantiliCarpan: 4,        
    enIyiN: 600,
    reytingEnAz: 78,
    

    yasiTahminiOyuncular: false,
  },

  draft: {
    acik: true,
     
     
     
     
     
    butceKullan: true,
    yapayGecikmeMs: 420,      
    siraTersDoner: true,      
  },

  waiver: {
    mod: 'rolling',           
    acik: true,
  },

  transfer: {
    acik: true,
    

    yapayTransfer: false,     
    yapayTeklif: false,       
    oyuncuArasi: true,        
    sezonIciPencere: true,    
     
    pencere: { acik: true, yaz: 0.12, ara: 0.06 },
    enCokTransfer: 0,         
    onayGerekir: true,        
    

    degerlendirme: {
      prim: 1.05,              
      oynaklik: 0.08,          
      ihtiyacTavan: 0.10,      
      fazlaOyuncuOrani: 0.6,   
      grupEnAz: { DEF: 4, OS: 3, FOR: 2 },   
    },
    

    rolSozu: {
      acik: true,
      kontrolMac: 5,         
      enAzIlkOnbir: 3,       
      cezaMoral: 15,         
      cezaMac: 6,            
      takimCezaMoral: 3,     
    },
  },

   
  borc: { acik: true, kademe2Hafta: 4, kademe3Hafta: 8, sureHafta: 2, zorlaSatisCarpani: 0.70 },

   
  tavir: { acik: true, sezonunMaciGuc: 0.10, sezonunMaciMoral: 5, sezonunMaciMac: 3, sezonunMaciHak: 2,
    rahatGuc: 0.04, rahatMoral: 7, rahatMac: 2, rahatYorgunlukAzaltma: 1.0, rahatSakatlikAzaltma: 0.3, rahatYorgunEsik: 95, rahatYorgunAralik: 30 },

  

  moral: { acik: true, rehavetAcik: true, rehavetEsik: 85, rehavetKat: 3, rehavetProfesyonellik: 0.5 },

  

  prim: { acik: true },
  sezonPrimi: { acik: true },
  odul: { acik: true },

  simulasyon: {
    

    kirmiziGolKati: 0.65, kirmiziRakipGolKati: 1.5,
     
    kartDeplasman: 0.12, kartSkor: 0.05, kirmiziSkor: 0.10, kirmiziDeplasman: 0.12,
     
     
    eksikOyuncuUssu: 1,
     
     
    yildizAgirligi: 0.62,
    

    beklentiKati: 1.10,
    motor: 2,    
    macDakika: 90,
    

    

    

    golOrani: 1.11,           
    uzatmaEnAz: 3, uzatmaEnCok: 9,    
    golZamanEgimi: 0.26,      
    

    kartZamanEgimi: 1.3,      
    

    

    

    kartOrani: 4.6,           
    kirmiziOrani: 0.08,
    

    ikinciSariOrani: 0.15,    
    

    firsatEsigi: 0.32,    
    

    sakatlikOrani: 0.40,
    hakemKimligi: false,    
    formEtkisi: 0.12,
    surpriz: 0.22,            
    ligDuzeltme: true,        
    macKurali: 0,             
    kafaBoy: 0.007,           
    gercekEgilim: 1,          
    gucEgimi: 0.04,           
    asistsizPay: 0.32,        
    kaleciEtkisi: 160,        
                              
    kartMevkiAgirligi: { KL: 0.2, DEF: 1.6, OS: 1.4, FOR: 1.0 },
    

    kartMizacEtkisi: 0.2,
    uzatma: true,
     
     
     
     
     
     
    bosGrupTabani: 35,
  },

  ceza: {
    

    sariKartSinir: 5,         
    kirmiziCezaMac: 1,
  },

  

  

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
    mod: 'sayac',           
    gun: 6,                 
    saat: '20:00',          
    kadroKilidiDk: 0,       
  },

  puanTablosuSutunlari: ['O', 'G', 'B', 'M', 'A', 'Y', 'AV', 'P'],
};




 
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



export const KURAL_BILGI = {
  

  'gelisim.acik': { ad: "Gelişim açık", tur: "evetHayir", aciklama: "Açıkken sezon sonunda oyuncular yaşa göre gelişir ya da yaşlanır. Kapatırsan yeni sezonda reyting değişmez; önceki sezonların sonucu silinmez." },    
  'gelisim.egri': { ad: "Yaş eğrisi tablosu", aciklama: "Her yaş için sezon sonunda reytinge eklenen ham puan: artı gelişme, eksi yaşlanma. Değerleri büyütürsen o yaşta kazanç ya da kayıp artar. Salt okunur." },    
  'gelisim.egriCarpan': { ad: "Eğri çarpanı", tur: "sayi", adim: 0.05, enAz: 0, enCok: 3, aciklama: "Bütün yaş eğrisini ölçekler: 1,2 = kazanç ve kayıplar yüzde 20 büyür, potansiyel bandı da. Büyütürsen herkes daha hızlı gelişip erir; 0 = kimse değişmez." },    
  'gelisim.yaslanmaCarpani': { ad: "Yaşlanma çarpanı", tur: "sayi", adim: 0.1, enAz: 0, enCok: 3, aciklama: "Yalnız eksi yaş değerlerini (yaşlanmayı) ölçekler. Büyütürsen yaşlılar daha çabuk erir; 1,5 = düşüş yarı kadar dikleşir; 0 = kimse yaşlanmaz. ÖLÇÜLMEDİ." },    
  'gelisim.kaleciYasKaymasi': { ad: "Kaleci yaş kayması (yıl)", tur: "sayi", adim: 1, enAz: 0, enCok: 10, aciklama: "Kaleciler yaş eğrisini bu kadar yıl geç yaşar (3 = eğride 3 yıl daha genç sayılır). Büyütürsen kaleci daha geç gelişir ve yaşlanır. 0 = kapalı. ÖLÇÜLMEDİ." },    
  'gelisim.kaleciKaymasiBanda': { ad: "Kaleci kayması potansiyele de işlesin", tur: "evetHayir", aciklama: "Açıkken kaleci yaş kayması potansiyel bandına da girer; genç kaleciler saha oyuncusundan çok daha fazla potansiyel kazanır. Kapalıyken yalnız yıllık eğri kayar." },    
  'gelisim.oynamaTabani': { ad: "Hiç oynamayanın gelişim payı", tur: "sayi", adim: 0.05, enAz: 0, enCok: 1, aciklama: "Sezon boyunca hiç oynamayan, yaş eğrisindeki kazancın bu kadarını alır (0,15 = yüzde 15). Büyütürsen yedeklerin gelişimi hızlanır; 1 = oynamak fark yaratmaz." },    
  'gelisim.oynamaVarsayilani': { ad: "Ölçülemeyen oynama payı", tur: "sayi", adim: 0.05, enAz: 0, enCok: 1, aciklama: "Maç kadro kaydı olmayan oyuncu için kullanılan oynama payı (0,70 = yüzde 70). Büyütürsen bu oyuncular daha çok gelişir; sonuç tahmin diye işaretlenir." },    
  'gelisim.oynamaDususeEtkisi': { ad: "Oynamamak yaşlanmayı da etkilesin", tur: "evetHayir", aciklama: "Açıkken az oynayan yaşlı oyuncunun düşüşü de oynama payıyla küçülür. Kapalıyken yedek kalan da oynayan kadar hızlı erir." },    
  'gelisim.sapmaEgimi': { ad: "Yetenek dağılım eğimi", tur: "sayi", adim: 0.1, enAz: 0.1, enCok: 5, aciklama: "Gencin potansiyele ne kadar yaklaşacağını belirler. Büyütürsen çoğu genç vasat kalır, azı patlar; 1 = pay eşit dağılır. ÖLÇÜLMEDİ, bir tercih." },    
  'gelisim.frenBandi': { ad: "Potansiyel freni (puan)", tur: "sayi", adim: 0.5, enAz: 0.5, enCok: 10, aciklama: "Reyting potansiyele bu kadar puan kala gelişim yavaşlamaya başlar (3 = son 3 puan). Büyütürsen yavaşlama erken başlar, oyuncu potansiyeline geç ulaşır." },    
  'gelisim.reytingTavan': { ad: "En yüksek reyting", tur: "sayi", adim: 1, enAz: 50, enCok: 99, aciklama: "Gelişimle çıkılabilecek en yüksek reyting; potansiyel de bunu geçmez, teknik direktör tahmin aralığı da bunu kullanır. Büyütürsen yıldızlar daha yükseğe çıkar." },    
  'gelisim.reytingTaban': { ad: "En düşük reyting", tur: "sayi", adim: 1, enAz: 20, enCok: 90, aciklama: "Yaşlanan oyuncunun reytingi bunun altına inmez. Küçültürsen yaşlılar daha çok erir; büyütürsen düşüş bu seviyede durur." },    
  'gelisim.yillikSapmaOrani': { ad: "Yıllık rastgele sapma", tur: "sayi", adim: 0.05, enAz: 0, enCok: 1, aciklama: "Her oyuncunun yıllık değişimi şansla bu orana kadar artıp azalır (0,35 = artı eksi yüzde 35). Büyütürsen aynı yaştakiler ayrışır; 0 = herkes eğriyi izler." },    
  'gelisim.hizGelisimAgirligi': { ad: "Hız kazanç ağırlığı", tur: "sayi", adim: 0.1, enAz: 0, enCok: 3, aciklama: "Reyting artınca hız özelliği artışın bu katı kadar artar (0,6 = yüzde 60). Büyütürsen gelişen oyuncular daha çok hızlanır; 0 = hız hiç artmaz." },    
  'gelisim.hizDususAgirligi': { ad: "Hız kayıp ağırlığı", tur: "sayi", adim: 0.1, enAz: 0, enCok: 3, aciklama: "Reyting düşünce hız özelliği düşüşün bu katı kadar düşer (1,5 = bir buçuk kat). Büyütürsen yaşlanınca hız daha çabuk erir; 0 = hız hiç düşmez." },    
  'gelisim.ozellikTaban': { ad: "Özellik tabanı", tur: "sayi", adim: 1, enAz: 1, enCok: 20, aciklama: "Gelişimi işlenen oyuncuda hücum, orta, defans, kaleci ve hız bu değerin altına inmez; altında olanlar da buna çekilir. Büyütürsen zayıf özellikler yükselir." },    
  'gelisim.ozellikTavan': { ad: "Özellik tavanı", tur: "sayi", adim: 1, enAz: 60, enCok: 100, aciklama: "Gelişimi işlenen oyuncuda hücum, orta, defans, kaleci ve hız bu değeri aşmaz; üstünde olanlar da buna çekilir. Küçültürsen yıldız özellikler kırpılır." },    
  'gelisim.degerGuncelle': { ad: "Piyasa değeri gelişimle değişsin", tur: "evetHayir", aciklama: "Açıkken oyuncunun değeri reytingi ve yaşıyla birlikte değişir (reyting artınca artar, yaşlanınca düşer). Kapalıyken değer havuzdaki değerde sabit kalır." },    
  'gelisim.degerKatPuan': { ad: "Değerin iki katına çıktığı puan", tur: "sayi", adim: 0.5, enAz: 0.5, enCok: 20, aciklama: "Reyting bu kadar puan artınca oyuncunun değeri iki katına çıkar (3 = her 3 puanda). Küçültürsen reyting değişimi değere daha çok yansır." },    
  'gelisim.degerYasDususYasi': { ad: "Değerin düşmeye başladığı yaş", tur: "sayi", adim: 1, enAz: 20, enCok: 45, aciklama: "Oyuncunun yaşı bu yaşı (ve havuzdaki yaşını) geçtikçe her yıl değeri düşer. Küçültürsen değer daha erken düşmeye başlar." },    
  'gelisim.degerYasKaybi': { ad: "Yaşa bağlı yıllık değer kaybı", tur: "sayi", adim: 0.01, enAz: 0, enCok: 0.9, aciklama: "Eşik yaşı geçen her yıl değer bu oranda azalır (0,11 = yüzde 11). Büyütürsen yaşlı oyuncular daha çok ucuzlar; 0 = yaş değeri etkilemez." },    
  'gelisim.degerTaban': { ad: "En düşük değer (milyon avro)", tur: "sayi", adim: 0.01, enAz: 0, enCok: 5, aciklama: "Erimiş oyuncunun değeri bunun altına düşmez ama oyuncunun havuzdaki değerini de aşmaz. Büyütürsen çok ucuzlayan oyuncular biraz daha pahalı kalır." },    
  'gelisim.gecmisTut': { ad: "Saklanan geçmiş sezon sayısı", tur: "sayi", adim: 1, enAz: 1, enCok: 40, aciklama: "Her oyuncunun gelişim geçmişinde son bu kadar sezon tutulur. Büyütürsen kayıt daha çok yer kaplar; gelişimin kendisini değiştirmez." },    
  'gelisim.tohumOneki': { ad: "Gelişim tohum öneki", tur: "metin", aciklama: "Yıllık rastgele sapmanın zarını belirler. Değiştirirsen oyuncuların sapma şansı yer değiştirir, aynı sezon başka sonuç verir. Bilerek değiştirmediysen dokunma." },    
  'uyum.acik': { ad: "Mevki uyumu açık", tur: "evetHayir", aciklama: "Açıkken ilk on bir yuvalara dizilir ve yanlış mevkideki oyuncunun gücü uyum katsayısıyla düşer. Kapalıyken herkes tam güçte oynar, mevki fark etmez." },    
  'uyum.tamUyum': { ad: "Tam uyum katsayısı", tur: "sayi", adim: 0.01, enAz: 0.05, enCok: 1, aciklama: "Oyuncu yuvanın ilk istediği mevkideyse gücü bu çarpanla çarpılır (1 = ceza yok). Küçültürsen doğru mevkideki herkes de zayıflar." },    
  'uyum.ikinciMevki': { ad: "İkinci mevki katsayısı", tur: "sayi", adim: 0.01, enAz: 0.05, enCok: 1, aciklama: "Yuva oyuncunun mevkisini ikinci seçenek sayıyorsa gücü bu çarpanla çarpılır (0,97). Küçültürsen ikinci seçenek mevkide oynayanlar daha çok zayıflar." },    
  'uyum.yakinMevki': { ad: "Komşu mevki katsayısı", tur: "sayi", adim: 0.01, enAz: 0.05, enCok: 1, aciklama: "Komşu mevkide (uzaklık yakın eşiğin altında) oynayanın gücü bu çarpanla çarpılır (0,9). Küçültürsen komşu mevkiye kaydırmak daha pahalı olur." },    
  'uyum.uzakMevki': { ad: "Uzak mevki katsayısı", tur: "sayi", adim: 0.01, enAz: 0.05, enCok: 1, aciklama: "Uzak mevkide (örneğin stoper santraforda) oynayanın gücü bu çarpanla çarpılır (0,78). Küçültürsen uzak mevkiye kaydırmak daha çok güç kaybettirir." },    
  'uyum.kaleciDisi': { ad: "Kaleci mevki dışı katsayısı", tur: "sayi", adim: 0.01, enAz: 0.05, enCok: 1, aciklama: "Kaleci sahada ya da saha oyuncusu kalede oynarsa gücü bu çarpanla çarpılır (0,55). Küçültürsen bu hata çok daha pahalı olur." },    
  'uyum.yakinEsik': { ad: "Komşu mevki eşiği", tur: "sayi", adim: 0.25, enAz: 0, enCok: 3, aciklama: "Mevki uzaklığı bu değer ve altındaysa komşu sayılır (1 = bir hat ya da iki kanat farkı). Büyütürsen daha çok mevki komşu olur; 0 = komşu mevki yok." },    
  'uyum.enAzKat': { ad: "En düşük uyum katsayısı", tur: "sayi", adim: 0.01, enAz: 0, enCok: 1, aciklama: "Hiçbir uyum katsayısı bunun altına inmez (0,05). Büyütürsen en kötü mevki cezası hafifler; bütün katsayılar bu sınıra çekilir." },    
  'uyum.enCokKat': { ad: "En yüksek uyum katsayısı", tur: "sayi", adim: 0.01, enAz: 0.05, enCok: 1, aciklama: "Hiçbir uyum katsayısı bunun üstüne çıkmaz (1). Küçültürsen doğru mevkideki oyuncular da bu seviyeye çekilir, herkes zayıflar." },    
  'uyum.etkilenenAlanlar': { ad: "Uyumdan etkilenen özellikler", tur: "liste", aciklama: "Mevki katsayısıyla çarpılan özellikler (virgülle yaz). Alan eklersen o özellik de ceza alır, çıkarırsan etkilenmez. Boş bırakırsan varsayılan liste gelir." },    
  'uyum.mevkiYuvadanGelir': { ad: "Mevki sahadaki yuvadan gelsin", tur: "evetHayir", aciklama: "Açıkken oyuncu dizildiği yuvanın mevkisinde sayılır (stoper santraforda forvet hattından sayılır). Kapalıyken kendi mevkisinde sayılır, yalnız gücü düşer." },    
  'uyum.grupDisiEkKat': { ad: "Hat değiştirene ek çarpan", tur: "sayi", adim: 0.01, enAz: 0, enCok: 1, aciklama: "Hat değiştiren (savunma, orta saha, forvet) oyuncunun katsayısı bu çarpanla bir kez daha çarpılır. 1 = kapalı. Küçültürsen hat değiştirmek çok pahalı olur." },    
  'uyum.enAzAtamaKat': { ad: "En düşük atama katsayısı", tur: "sayi", adim: 0.05, enAz: 0, enCok: 1, aciklama: "Otomatik yerleştirmede oyuncu yuvaya ancak katsayısı bunu geçerse konur, yoksa yuva boş kalır. 0 = kapalı. Büyütürsen yamuk yerleşim yerine boş yuva çıkar." },    
  'uyum.yuvasizKat': { ad: "Yuvasız oyuncu katsayısı", tur: "sayi", adim: 0.01, enAz: 0.05, enCok: 1, aciklama: "Dizilişte yeri kalmayan fazla oyuncuya uygulanan çarpan (1 = ceza yok). Küçültürsen yeri olmayan oyuncu zayıf sayılır. Normal onbirde yuvasız oyuncu çıkmaz." },    
  'uyum.otoDizilis': { ad: "Varsayılan diziliş", tur: "secim", secenekler: [["442", "4-4-2"], ["433", "4-3-3"], ["4231", "4-2-3-1"], ["352", "3-5-2"], ["532", "5-3-2"], ["343", "3-4-3"]], aciklama: "Dizilişi belirsiz ilk on bir bu dizilişe oturtulur. Otomatik diziliş seçimi açıksa en uygun diziliş denenir, bu değer yalnız yedek kalır." },    
  'uyum.otoDizilisSec': { ad: "Otomatik diziliş seçimi", tur: "evetHayir", aciklama: "Açıkken dizilişi belli olmayan ilk on bir için bütün dizilişler denenir, en yüksek toplam uyum seçilir. Kapalıyken hep varsayılan diziliş kullanılır." },    
  'kondisyon.etkilenenOzellikler': { ad: "Kondisyondan etkilenen özellikler", tur: "liste", aciklama: "Yorgunluk çarpanıyla çarpılan özellikler (virgülle yaz). Alan eklersen yorgun oyuncu o alanda da zayıflar. Reyting ve değer bilerek yok (maaş bozulmasın)." },    
  'kondisyon.antrenmanOrani': { ad: "Yedek sakatlık oranı", tur: "sayi", adim: 0.1, enAz: 0, enCok: 1, aciklama: "Antrenman sakatlığı açıkken yedek her maç haftası onunla sakatlanabilir. Bu ayar yalnız takımın maçı olmayan haftada (ya da o kural 0 iken) maça çıkmayana ek risk verir: maça çıkanınkinin bu katı." },        
  'kondisyon.antrenmanSakatlikOrani': { ad: "Antrenman sakatlığı", tur: "sayi", adim: 0.001, enAz: 0, enCok: 0.05, aciklama: "Her oyuncunun bir haftalık antrenmanda sakatlanma olasılığı (maçta oynayan da, yedek de antrenman yapar). 0,0168 gerçek elit futboldan: 1000 antrenman saatinde 3,4 sakatlık, haftada yaklaşık 5 saat. 3 gün ve altı süren hafif sakatlık maç kaçırtmaz, sayılmaz. Gerçekte sakatlıkların %43 ü antrenmanda olur. 0 = antrenmanda kimse sakatlanmaz. Bütün takımlara aynı kural." },    
  'kondisyon.antrenmanSureKat': { ad: "Antrenman sakatlığı süre katı", tur: "sayi", adim: 0.05, enAz: 0.1, enCok: 2, aciklama: "Antrenman sakatlığının süresi, maç sakatlığı süresinin bu katıdır. Gerçekte 0,85 (antrenmanda ortalama 18, maçta 21 gün kayıp)." },    
  'kondisyon.sureDagilimi': { ad: "Sakatlık süresi bantları", aciklama: "Sakatlığın kaç hafta süreceğini belirleyen bantlar (ad, pay, en az, en çok hafta). Payı büyük banda kaydırırsan o süre sık çıkar. Ekranda salt okunur." },    
  'kondisyon.rotasyonKapaliOrtKondisyon': { ad: "Rotasyonsuz ortalama kondisyon", tur: "sayi", adim: 0.1, enAz: 0, enCok: 100, aciklama: "Beklenen sakatlık tahmininde rotasyon kapalıyken varsayılan ortalama kondisyon. Yalnız o tahmin işlevinde okunur; maçı değiştirmez. Ölçüldü (8 takım, 14 hafta)." },    
  'kondisyon.rotasyonAcikOrtKondisyon': { ad: "Rotasyonlu ortalama kondisyon", tur: "sayi", adim: 0.5, enAz: 0, enCok: 100, aciklama: "Beklenen sakatlık tahmininde rotasyon açıkken varsayılan ortalama kondisyon. Yalnız o tahmin işlevinde okunur; maçı ve ekranı değiştirmez. ÖLÇÜLMEDİ." },    
  'antrenman.oynamaPenceresi': { ad: "Oynama bakış penceresi (hafta)", tur: "sayi", adim: 1, enAz: 1, enCok: 20, aciklama: "Gelişim antrenmanında oyuncunun oynamasına son bu kadar hafta bakılır. Büyütürsen daha uzun döneme bakılır, forma kaybına ya da kazancına tepki yavaşlar." },    
  'antrenman.oynamaDipKat': { ad: "Hiç oynamayanın çarpanı", tur: "sayi", adim: 0.05, enAz: -2, enCok: 2, aciklama: "Pencerede hiç oynamayan oyuncunun antrenman kazancı bu çarpanla çarpılır; eksi değer reytingi geriletir (-0,5). Küçültürsen yedekler daha çok geriler." },    
  'antrenman.oynamaOrtaKat': { ad: "Yarısında oynayanın çarpanı", tur: "sayi", adim: 0.05, enAz: 0, enCok: 3, aciklama: "Pencerenin yarısında ilk on birde olan oyuncunun antrenman kazancı bu çarpanla çarpılır (1 = normal hız). Büyütürsen yarı yarıya oynayanlar da hızlanır." },    
  'antrenman.oynamaTepeKat': { ad: "Hep oynayanın çarpanı", tur: "sayi", adim: 0.05, enAz: 0, enCok: 3, aciklama: "Pencerede her maçta ilk on birde olan oyuncunun antrenman kazancı bu çarpanla çarpılır (1,25 = yüzde 25 hızlı). Büyütürsen hep oynayanlar daha çok gelişir." },    
  'simulasyon.ikinciSariOrani': { ad: "İkinci sarı kart olasılığı", tur: "sayi", adim: 0.01, enAz: 0, enCok: 1, aciklama: "Sarısı olan oyuncuya yeni kart çıkınca bu olasılıkla verilir ve kırmızıya döner, yoksa kart yazılmaz (0,15). Büyütürsen ikinci sarıdan atılma artar." },    
  'macGunu.mod': { ad: "Maç günü kipi", tur: "secim", secenekler: [["sayac", "Sayaç: herkes hazır olunca oynanır"], ["sabit", "Sabit: her hafta belirli gün ve saat"]], aciklama: "Sabitte maç günü ve saati hesaplanır, geri sayım ve kadro kilidi çalışır. Sayaçta takvim yoktur, hafta herkes hazır olunca oynanır." },    
  'macGunu.gun': { ad: "Maç günü (0 = Pazar)", tur: "sayi", adim: 1, enAz: 0, enCok: 6, aciklama: "Sabit kipte maç günü: 0 Pazar, 1 Pazartesi ... 6 Cumartesi. Değiştirirsen geri sayım ve kadro kilidi başka güne kayar. Sayaç kipinde etkisi yoktur." },    
  'macGunu.saat': { ad: "Maç saati (SS:DD)", tur: "metin", aciklama: "Sabit kipte maç saati, 24 saat biçiminde (20:00). Daha geç bir saat yazarsan geri sayım ve kadro kilidi daha geç başlar. Sayaç kipinde etkisi yoktur." },    
  'macGunu.kadroKilidiDk': { ad: "Kadro kilidi (maçtan kaç dk önce)", tur: "sayi", adim: 5, enAz: 0, enCok: 1440, aciklama: "Sabit kipte maçtan kaç dakika önce kadro ve transfer kilitlenir (0 = tam maç saatinde). Büyütürsen kilit erken başlar. Sayaç kipinde etkisi yoktur." },    
  

  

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
      + 'ceza yarıya iner ve tamamen kalkmaz (komşu mevkide ×0,90 → ×0,95).' },    
  'antrenman.mevkiEnCok': { ad: 'Mevki öğrenme tavanı', tur: 'sayi',
    adim: 0.05, enAz: 0, enCok: 1, olculdu: false,
    aciklama: 'Oyun kararı: 0,5 — ceza EN FAZLA YARIYA iner, '
      + 'tamamen kalkmaz. ×0,90 → ×0,95. Doğal mevki hep bir anlam taşır.' },
  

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
    aciklama: 'Yaşlı eşiğindeki ve üstündeki oyuncu her maçta bu kadar fazla yorulur; yaş büyüdükçe artmaz. ÖLÇÜLDÜ 22 Ara 2026 (Oyuncu oyuncu, iki kayıtlı lig kopyası, 8 sezonluk koşular): her hafta 90 dakika oynayanın haftalık net değişimi 30 yaş ve altında −2, 31 yaş ve üstünde görülen her yaşta (41 dahil) −5 (en sık değer, oyuncu-haftaların yüzde 95 ve üstü); ek düşüş yaştan bağımsız, sabit.' },    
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
    aciklama: 'Açıkken yorgunluk, yaş ve yatkınlık riski haftanın ortalamasına bölünür: maçtaki sakatlanmalar Sakatlık oranına yakın kalır, maç kaçırtanlar altıda bir az. Kapatırsan sakatlık beşte bir kadar artar.' },    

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
    aciklama: 'Kapalıyken (varsayılan) bot kulüpler senin oyuncuna teklif göndermez; açık teklifler kapanır. Transfer yalnız gerçek kullanıcıyla ya da serbest oyuncu açık artırmasıyla.' },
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
  'simulasyon.kartDeplasman': { ad: 'Deplasman takımı daha çok kart görür', tur: 'sayi', adim: 0.02, enAz: 0, enCok: 1, aciklama: 'Yalnız Klasik motorda: sıfırda iki takım aşağı yukarı eşit kart görür. 0,12 ile sarıların yüzde 52 kadarı deplasman takımına çıkar (gerçek liglerde yüzde 53). Oyuncu oyuncu motoru (varsayılan) bu ayarı okumaz; orada deplasman payı sabittir, yüzde 52-53. ÖLÇÜLDÜ 22 Ara 2026 (Klasik, iki kayıtlı lig kopyası, eşli 3.456 maç): 0 ile pay 0,485 ve 0,500, 0,12 ile 0,511 ve 0,528; Oyuncu oyuncu 0,527 ve 0,525 (ayar 0 ya da 0,5 iken 54 maç birebir aynı).' },    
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
      + 'artık tutmuyor; Oyuncu oyuncu maçta 1,13 ve 1,12, ayar 0,25 ya da 0,40 iken 54 maç birebir aynı.' },    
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
      + '(simulasyon.ikinciSariOrani). ÖLÇÜLDÜ 28 Kasım 2026 (3.920 maç): 0,08 ile toplam kırmızı 0,177 (ikinci sarıdan 0,089). Gerçek: 5 büyük lig 0,18, Premier Lig 0,12–0,15.' },    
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
  'simulasyon.macKurali': { gizli: true, ad: 'Maç kuralı damgası', tur: 'sayi', adim: 1, enAz: 0, enCok: 1, aciklama: 'Ligin hangi maç kurallarıyla oynandığı. Lig kurulurken ya da yeni sezonda yazılır; başlamış sezonun maçı yarıda değişmez.' },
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
    aciklama: 'Yalnız Klasik motorda: mizacı yüksek (çabuk parlayan) oyuncu kartı daha sık görür; kart sayısı değişmez, yalnız kartın kime gittiği. 0 iken mizacın etkisi yok. Oyuncu oyuncu motoru bu ayarı okumaz.' },    
  'simulasyon.kartMevkiAgirligi.KL': { ad: 'Kart ağırlığı — kaleci', tur: 'sayi', adim: 0.1 },
  'simulasyon.kartMevkiAgirligi.DEF': { ad: 'Kart ağırlığı — defans', tur: 'sayi', adim: 0.1 },
  'simulasyon.kartMevkiAgirligi.OS': { ad: 'Kart ağırlığı — orta saha', tur: 'sayi', adim: 0.1 },
  'simulasyon.kartMevkiAgirligi.FOR': { ad: 'Kart ağırlığı — forvet', tur: 'sayi', adim: 0.1 },
  'simulasyon.uzatmaEnAz': { ad: 'Uzatma en az (dakika)', tur: 'sayi', adim: 1, enAz: 0, enCok: 15, aciklama: 'Yalnız Klasik motorda: uzatma en az bu kadar dakika sürer. Gerçek liglerde ikinci yarı uzatması 5 ile 8 dakika arasıdır. Oyuncu oyuncu motoru (varsayılan) bu ayarı okumaz: uzatmayı o yarıdaki gol, kart, sakatlık ve oyuncu değişikliğinden hesaplar (ikinci yarı 2 ile 12, ilk yarı 1 ile 12 dakika). ÖLÇÜLDÜ 22 Ara 2026 (Oyuncu oyuncu, iki kayıtlı lig kopyası, her biri 8 sezon): ikinci yarı ortalama 5,72 ve 5,69, ilk yarı 3,12 ve 3,06 dakika; ayar 6-6 ya da 0-15 iken 54 maçın hiçbiri değişmedi; Klasik motorda 6-6 ile hep 6, 0-15 ile 0 ile 15 arası çekildi.' },    
  'simulasyon.uzatmaEnCok': { ad: 'Uzatma en çok (dakika)', tur: 'sayi', adim: 1, enAz: 0, enCok: 20, aciklama: 'Yalnız Klasik motorda: uzatma en çok bu kadar dakika sürer. Toplam gol ve kart değişmez; yalnız daha geç dakikalara yayılır. Oyuncu oyuncu motoru (varsayılan) bu ayarı okumaz, uzatmayı maçtaki olaylardan hesaplar. ÖLÇÜLDÜ 22 Ara 2026 (Klasik, iki kayıtlı lig kopyası, eşli 3.456 maç, 3-9 yerine 0-15): gol 2,72 → 2,73 ve 2,68 → 2,68, kart 4,36 → 4,37 ve 4,29 → 4,31, uzatmadaki gol payı yüzde 6,0 → 8,1 ve 7,0 → 8,7.' },    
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



export const KURAL_KISA = {
  'havuz.yasiTahminiOyuncular': 'Kapalıyken yaşı tahmin edilen oyuncular yeni dünyaya ve pazara gelmez; kayıtlı kadrolar değişmez.',
  'simulasyon.golOrani': 'Takım başına maçta beklenen gol. 1,11 ile maç başına toplam yaklaşık 3,0 gol olur (Gerçekçi lig; Eşit ligde güç farkı küçük olduğu için yaklaşık 2,8); gerçek ligler 2,75 ile 2,95 arası.',            
  'simulasyon.sakatlikOrani': 'Sakatlık sıklığı. 0,40 ile ölçülen: maçta takım başına 0,35 (üç maçta bir), antrenmanda haftada 0,22; ortalama 4 hafta.',
  'fikstur.evSahibiAvantaji': 'Ev sahibinin güç payı. 0,26 ile ev sahibi maçların yüzde 46 kadarını kazanır (Gerçekçi lig); Premier Ligde tüm zamanlar yüzde 46, son üç sezon yüzde 43.',        
  'antrenman.gelisimYasEsigi': 'Bu yaştan sonra antrenman kazancı düşer. Her oyuncunun kendi eşiği vardır; ayar hepsini aynı miktarda kaydırır.',
  'simulasyon.kartZamanEgimi': 'Kartların maç sonuna doğru yoğunlaşması. 0 ise kartlar bütün dakikalara eşit dağılır; kart sayısı değişmez.',
  'simulasyon.uzatma': 'Açıkken her maça uzatma dakikaları eklenir. Kapalıyken maç tam 90 dakika sürer.',
  'simulasyon.uzatmaEnAz': 'Yalnız Klasik motorda: uzatma en az bu kadar dakika sürer. Oyuncu oyuncu motoru (varsayılan) bu ayarı okumaz; uzatmayı maçtaki olaylardan hesaplar, ikinci yarıda ortalama 5,7 dakika.',    
  'simulasyon.uzatmaEnCok': 'Yalnız Klasik motorda: uzatma en çok bu kadar dakika sürer; toplam gol değişmez, gollerin yeri değişir. Oyuncu oyuncu motoru (varsayılan) bu ayarı okumaz.',    
  'tavir.rahatYorgunlukAzaltma': 'Rahat oynanan maçta yorgun oyuncular en çok bu oranda az yorulur. Kondisyonu 95 ve üstü olana faydası yok, 65 ve altında tam.',
  'simulasyon.golZamanEgimi': 'Gollerin maç sonuna doğru yoğunlaşması. 0 ise goller eşit dağılır; toplam gol değişmez.',
  'simulasyon.motor': 'Klasik: yalnız gol, kart ve net fırsat üretir. Oyuncu oyuncu: her pas, şut, faul, değişiklik ve sakatlık ayrı olaydır. Takımların gücü ikisinde de aynı hesaplanır.',
  'simulasyon.kartDeplasman': 'Yalnız Klasik motorda: 0 iken kartlar iki takıma aşağı yukarı eşit dağılır, 0,12 ile sarıların yüzde 52 kadarı deplasmana çıkar. Oyuncu oyuncu motoru bu ayarı okumaz; orada pay sabit, yüzde 52-53.',            
  'simulasyon.kartSkor': 'Her gol farkı, kartın geride kalan takıma çıkma olasılığını bu kadar artırır.',
  'simulasyon.kirmiziSkor': 'Geride olan takımda kart her gol için bu kadar daha kolay kırmızıya döner.',
  'simulasyon.kirmiziDeplasman': 'Deplasman takımında kart bu kadar daha kolay kırmızıya döner.',
  'simulasyon.kirmiziGolKati': 'Kırmızı kart gören takımın kalan dakikalardaki gol olasılığı bu katla çarpılır (0,65 = yüzde 35 az).',
  'simulasyon.firsatEsigi': 'Yalnız Klasik motorda: gol olasılığı bu değeri aşan ama gole dönmeyen şut anlatıma kaçan fırsat diye yazılır; skoru değiştirmez. Oyuncu oyuncu motorunda eşik sabittir: maçta 1,1 kadar fırsat.',    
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
  'kondisyon.yasliEkDusus': 'Yaşlı eşiğindeki ve üstündeki oyuncu her maçta bu kadar fazla yorulur; yaşla artmaz (varsayılanla her hafta 90 dakika oynayan eşiğin altında haftada net 2, eşikte ve üstünde net 5 düşer).',    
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
    listeleriOnar(k, VARSAYILAN_KURALLAR);    
     
     
     
    if (k.kadro && k.kadro.butce !== undefined) {
      if (!k.ekonomi) k.ekonomi = {};
      if (k.ekonomi.butce === undefined) k.ekonomi.butce = k.kadro.butce;
      delete k.kadro.butce;
    }
    

    const kullaniciSecmis = Number(k._kuralSurumu) >= 2;

     
     
     
     
    

    if (!kullaniciSecmis && k.fikstur && k.fikstur.evSahibiAvantaji !== undefined
        && !k.fikstur._evAvantajGoc) {
      const eski = Number(k.fikstur.evSahibiAvantaji);
      if (Number.isFinite(eski)) {
        k.fikstur.evSahibiAvantaji = Math.round(eski * 0.3 * 1000) / 1000;
      }
      k.fikstur._evAvantajGoc = true;
    }
    

    if (!kullaniciSecmis && k.simulasyon && !k.simulasyon._golOraniGoc) {
      if (Number(k.simulasyon.golOrani) === 1.17) {
        k.simulasyon.golOrani = VARSAYILAN_KURALLAR.simulasyon.golOrani;
      }
      if (Number(k.simulasyon.kartOrani) === 2.2) {
        k.simulasyon.kartOrani = VARSAYILAN_KURALLAR.simulasyon.kartOrani;
      }
      

      if (Number(k.simulasyon.kirmiziOrani) === 0.12) {
        k.simulasyon.kirmiziOrani = VARSAYILAN_KURALLAR.simulasyon.kirmiziOrani;
      }
      k.simulasyon._golOraniGoc = true;
    }
    

    if (!kullaniciSecmis && k.simulasyon && !k.simulasyon._kartGoc2311) {
      const vs = VARSAYILAN_KURALLAR.simulasyon;
      if ([2.2, 2.35].includes(Number(k.simulasyon.kartOrani))) k.simulasyon.kartOrani = vs.kartOrani;
      if ([0.12, 0.045].includes(Number(k.simulasyon.kirmiziOrani))) k.simulasyon.kirmiziOrani = vs.kirmiziOrani;
      if (Number(k.simulasyon.ikinciSariOrani) === 0.42) k.simulasyon.ikinciSariOrani = vs.ikinciSariOrani;
      if (k.ceza && Number(k.ceza.sariKartSinir) === 4) k.ceza.sariKartSinir = VARSAYILAN_KURALLAR.ceza.sariKartSinir;
      k.simulasyon._kartGoc2311 = true;
    }
    

    if (!kullaniciSecmis && k.fikstur && !k.fikstur._evAvantajGoc2) {
      if (Number(k.fikstur.evSahibiAvantaji) === 0.105
          || Number(k.fikstur.evSahibiAvantaji) === 0.25) {
        k.fikstur.evSahibiAvantaji = VARSAYILAN_KURALLAR.fikstur.evSahibiAvantaji;
      }
      k.fikstur._evAvantajGoc2 = true;
    }
    

    if (!kullaniciSecmis && k.simulasyon && !k.simulasyon._karneGoc2411) {
      const vs = VARSAYILAN_KURALLAR.simulasyon;
      if (Number(k.simulasyon.golOrani) === 1.04) k.simulasyon.golOrani = vs.golOrani;
      if (Number(k.simulasyon.kartZamanEgimi) === 0.8) k.simulasyon.kartZamanEgimi = vs.kartZamanEgimi;
      k.simulasyon._karneGoc2411 = true;
    }
     
    if (!kullaniciSecmis && k.simulasyon && !k.simulasyon._golGoc2811) {
      if (Number(k.simulasyon.golOrani) === 1.19) k.simulasyon.golOrani = VARSAYILAN_KURALLAR.simulasyon.golOrani;
      k.simulasyon._golGoc2811 = true;
    }
    

    if (k.simulasyon && !k.simulasyon._motor2Goc2811) {
      if (Number(k.simulasyon.motor) === 1) k.simulasyon.motor = 2;
      k.simulasyon._motor2Goc2811 = true;
    }
     
     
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



export const KURAL_SURUMU = 3;



let _sonYazmaHatasi = null;

 
export function sonYazmaHatasi() { return _sonYazmaHatasi; }

export function kurallariYaz(k) {
  try {
    const paket = Object.assign({}, k, { _kuralSurumu: KURAL_SURUMU });
     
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
  try { localStorage.removeItem(ANAHTAR); } catch (e) {   }
  return yapisalKopya(VARSAYILAN_KURALLAR);
}

 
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
    

    const say = kulupSayimi(kadro);
    for (const kulup of Object.keys(say)) {
      if (say[kulup] > k.enCokAyniKulupten) {
        hatalar.push(`${kulup} kulübünden en çok ${k.enCokAyniKulupten} oyuncu `
          + `alınabilir (şu an ${say[kulup]}).`);
      }
    }
  }
  

  if (k.enCokAyniUlkeden > 0) {
    const say = {};
    let bilinmeyen = 0;
    for (const o of kadro) {
      const u = ulkeAnahtari(o && o.ulke);    
      if (!u) { bilinmeyen++; continue; }
      say[u] = (say[u] || 0) + 1;
    }
    for (const ulke of Object.keys(say)) {
      if (say[ulke] > k.enCokAyniUlkeden) {
        hatalar.push(`${ulkeAdi(ulke)} ülkesinden en çok ${k.enCokAyniUlkeden} oyuncu `
                   + `alınabilir (şu an ${say[ulke]}).`);
      }
    }
     
    if (bilinmeyen && bilinmeyen === kadro.length) {
      hatalar.push(`${bilinmeyen} oyuncunun ülkesi henüz yüklenmedi; `
                 + `ülke sınırı onlar için uygulanamıyor.`);
    }
  }
   
  const e = kurallar.ekonomi;
  if (e && e.acik) {
    const harcanan = kadroDegeri(kadro, e);
    if (harcanan > e.butce) {
      hatalar.push('Bütçe aşıldı: ' + paraYaz(harcanan, e) + ' / '
                   + paraYaz(e.butce, e) + '.');
    }
  } else {
    const harcanan = kadro.reduce((t, o) => t + (Number(o.deger) || 0), 0);
    

    const kapaliButce = Number((kurallar.ekonomi || {}).butce);
    if (Number.isFinite(kapaliButce) && harcanan > kapaliButce) {
      

      hatalar.push('Bütçe aşıldı: ' + paraYaz(harcanan)
                   + ' / ' + paraYaz(kapaliButce) + '.');
    }
  }
  return hatalar;
}

function yapisalKopya(o) {
  return JSON.parse(JSON.stringify(o));
}

 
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
   
  if (fark === 0 && t.getTime() <= simdiki.getTime()) fark = 7;
  t.setDate(t.getDate() + fark);

  const kilitDk = Math.max(0, Number(m.kadroKilidiDk) || 0);
  const kilit = new Date(t.getTime() - kilitDk * 60000);
  const GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  const ss = String(sa).padStart(2, '0') + ':' + String(dk).padStart(2, '0');
  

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

  

  const adsiz = girdiler.filter(([, b]) => b && !b.gizli && !b.ad).map(([k]) => k);
  ok('her kuralin adi var', adsiz.length === 0, adsiz.slice(0, 5).join(', '));

  const secimsiz = girdiler
    .filter(([, b]) => b && b.tur === 'secim' && !(b.secenekler || []).length)
    .map(([k]) => k);
  ok('secim turunde secenek listesi var', secimsiz.length === 0, secimsiz.join(', '));

  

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
  

  const gocKos = kayit => {
    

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
   
  { const oku = (o, y) => y.split('.').reduce((x, k2) => (x == null ? undefined : x[k2]), o); const yalan = [];
    for (const y of Object.keys(KURAL_BILGI)) { const m = String(KURAL_BILGI[y].aciklama || '').match(/(\d+[.,]\d+|\d+)\s*(?:se[çc]ildi|se[çc]ti)/i);
      if (m && Number(m[1].replace(',', '.')) !== Number(oku(VARSAYILAN_KURALLAR, y))) yalan.push(y + ' metin ' + m[1] + ' varsayilan ' + oku(VARSAYILAN_KURALLAR, y)); }
    ok('aciklama metnindeki secilmis deger varsayilanla AYNI (bayat metin yok)', yalan.length === 0, yalan.join(' · ')); }
  return s;
}



export function macGunuSinamasi() {
  const s = [];
  const ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  const simdi = new Date(2026, 10, 24, 21, 0, 0);                
  const kur = sa => ({ macGunu: { mod: 'sabit', gun: simdi.getDay(), saat: sa, kadroKilidiDk: 0 } });
  const ikiGunOnce = simdi.getTime() - 2 * 86400000;
  const a = macGunuBilgisi(kur('20:00'), simdi, ikiGunOnce);      
  ok('mac saati gecti, hafta oynanmadi -> KILITLI (kilit dakikasi 0 iken de)', a.kilitlendiMi === true, JSON.stringify({ k: a.kilitlendiMi, b: a.bekleyenMac }));
  const b = macGunuBilgisi(kur('20:00'), simdi, simdi.getTime() - 30 * 60000);    
  ok('hafta mac saatinden sonra oynandiysa kilit KALKAR', b.kilitlendiMi === false, String(b.kilitlendiMi));
  const c = macGunuBilgisi(kur('20:00'), simdi);                  
  ok('son oynama zamani bilinmiyorsa gecmis-mac kilidi UYGULANMAZ (eski kayit kilitlenmez)', c.kilitlendiMi === false, String(c.kilitlendiMi));
  const d = macGunuBilgisi({ macGunu: { mod: 'sabit', gun: simdi.getDay(), saat: '21:30', kadroKilidiDk: 60 } }, simdi, ikiGunOnce);
  ok('maca 30 dk var, kilit 60 dk once -> KILITLI (eski davranis korunur)', d.kilitlendiMi === true, String(d.kilitlendiMi));
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}
