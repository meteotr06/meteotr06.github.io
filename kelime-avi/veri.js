if(![].at)Object.defineProperty(Array.prototype,"at",{value(n){n=Math.trunc(n)||0;return this[n<0?n+this.length:n]},writable:true,configurable:true});          // iPhone 15.0-15.3
// 5 yer, 5 kelime. Anlamlar TDK'dan denetlendi (22.12.2026); BENGÜ TDK'da "bengi" maddesindedir. Ekran metninde kesme isareti ’ (U+2019).
// sez: balondaki iki secenek (ilki dogru). yanlis: Hatirla icin ayni turden yanlis karsiliklar. esya: ana kelimenin sahnedeki yeri (metre) - dokununca bilgisi yeniden acilir.
const SAHNELER=[
 {ad:"metro", yer:"Metro", git:"Metroya in", icin:"metroda", kelime:"PAYİDAR", bugun:"kalıcı", balon:["Payidar mı?","“Türkiye Cumhuriyeti ilelebet payidar kalacaktır.” Nasıl kalacak?"], sez:["Kalıcı","Geçici"],
  anlam:"Hiç yok olmayacak, sonsuza kadar yaşayacak olan; kalıcı.", cumle:"Türkiye Cumhuriyeti ilelebet <b>payidar</b> kalacaktır.",
  kullanim:"Atatürk bu sözü 1926’da, İzmir’de kendisine hazırlanan suikast ortaya çıkınca söyledi. “İlelebet” sonsuza kadar demektir.", yanlis:["geçici","yeni","uzak"], esya:{x:.29,y:.05,w:.6,h:.24}},
 {ad:"okul", yer:"Okul koridoru", git:"Okula git", icin:"okulda", kelime:"İSTİBDAT", bugun:"baskı yönetimi", balon:["İstibdat mı?","İstibdatta gazeteler susturulmuş. Ne demek?"], sez:["Baskı","Özgürlük"],
  anlam:"Tek kişinin, halka hak ve özgürlük tanımadan sürdürdüğü baskı yönetimi.", cumle:"<b>İstibdat</b> Dönemi’nde gazeteler sansürlenirdi.",
  kullanim:"Tarih dersinde “İstibdat Dönemi”, Osmanlı Meclisinin kapalı kaldığı 1878-1908 yıllarını anlatır. Mehmet Âkif’in bu adda bir şiiri vardır.", yanlis:["seçim kampanyası","savaş hazırlığı","halk oylaması"], esya:{x:.36,y:2.05,w:2.05,h:1.12}},
 {ad:"sokak", yer:"Sokak", git:"Sokağa çık", icin:"sokakta", kelime:"BENGÜ", bugun:"sonsuz", balon:["Bengü mü?","Taşa kazınan söz bengü kalırmış. Ne demek?"], sez:["Sonsuz","Kısa ömürlü"],
  anlam:"Hiç bitmeyecek, hep var olacak olan.", cumle:"Taşa kazınan söz <b>bengü</b> kalır.",
  kullanim:"Göktürkler sözleri silinmesin diye taşa kazımış, bu taşlara “bengü taş” demiştir. Bugünkü sözlükte “bengi” diye yazılır.", yanlis:["kısa","eski","güzel"], esya:{x:-.117,y:2.487,w:1.46,h:.42}},
 {ad:"otobus", yer:"Otobüs", git:"Durağa git", icin:"durakta", kelime:"HODBİN", bugun:"bencil", balon:["Hodbin…","Hodbin insan paylaşmazmış. Ne demek?"], sez:["Bencil","Cömert"],
  anlam:"Bencil, yalnız kendini düşünen.", cumle:"<b>Hodbin</b> insan paylaşmayı bilmez.",
  kullanim:"İnsanlar için söylenir, olumsuzdur. Bugün buna daha çok “bencil” deriz.", yanlis:["cömert","utangaç","çalışkan"], esya:{x:-.2,y:1.66,w:1.34,h:.36}},
 {ad:"ev", yer:"Ev", git:"Eve dön", icin:"evde", kelime:"SERENCAM", bugun:"başından geçenler", balon:["Serencam mı?","Dedem serencamını anlattı: çocukluk, askerlik… Ne demek?"], sez:["Başından geçenler","Verdiği öğütler"],
  anlam:"Bir kişinin başından geçenler. Bir işin sonu için de söylenir.", cumle:"Dedem bize gençliğinin <b>serencamını</b> anlattı.",
  kullanim:"Eski romanlarda ve anılarda geçer.", yanlis:["okul arkadaşları","en sevdiği oyunlar","aldığı öğütler"], esya:{x:1.93,y:1.86,w:.8,h:.53}}
];
