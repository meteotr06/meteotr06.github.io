// Konu blokları: "#ad|başka ad", sonra "soru|başka soru=>cevap". Üreten: kaynak/veri_yap.py
export const VERI = `
#ahtapot|ahtapotlar
nedir|nasıl bir hayvan=>Ahtapot denizde yaşayan, sekiz kollu, omurgasız bir yumuşakçadır.
kaç kalbi var|kalp sayısı=>Ahtapotun üç kalbi vardır.
kanı neden mavi|kanı ne renk=>Ahtapotun kanındaki hemosiyanin bakır içerir ve oksijen bağlayınca mavi görünür.
nasıl saklanır|renk değiştirir mi=>Ahtapot derisindeki renk hücreleriyle rengini hızla değiştirip çevresine uyum sağlar.
neden mürekkep püskürtür|mürekkep ne işe yarar=>Ahtapot düşmanının görüşünü bozup kaçmak için mürekkep püskürtür.
iskeleti var mı|kemiği var mı=>Ahtapotun kemiği yoktur; bu yüzden çok dar aralıklardan geçebilir.

#yunus|yunuslar|yunus balığı
nedir|balık mı memeli mi=>Yunus balık değil, suda yaşayan bir memelidir.
nasıl nefes alır|solungacı var mı=>Yunus akciğerleriyle solur; başının üstündeki delikten hava almak için yüzeye çıkar.
yolunu nasıl bulur|karanlıkta nasıl avlanır=>Yunus ses dalgaları yayar ve yankılarını dinleyerek cisimlerin yerini bulur.
nasıl ürer|yumurtlar mı=>Yunus doğurarak ürer ve yavrusunu sütle besler.
nasıl uyur|uyurken boğulmaz mı=>Yunusun beyninin bir yarısı uyurken öteki yarısı uyanık kalır.
nasıl haberleşir|konuşur mu=>Yunuslar ıslık ve tık sesleriyle haberleşir.

#balina|balinalar
nedir|balık mı memeli mi=>Balina denizde yaşayan bir memelidir, balık değildir.
en büyüğü hangisi|en büyük türü=>En büyük tür mavi balinadır; bugün yaşayan en büyük hayvandır.
ne yer|nasıl beslenir=>Dişsiz balinalar sudan küçük canlıları süzer, dişli türler çoğunlukla balık ve mürekkep balığı avlar.
nasıl nefes alır|neden su fışkırtır=>Balina akciğerle solur; yüzeyde verdiği nemli hava su fışkırması gibi görünür.
neden üşümez|soğukta nasıl yaşar=>Balinanın derisinin altındaki kalın yağ tabakası ısı kaybını azaltır.
nasıl ürer|yavrusunu nasıl besler=>Balina doğurarak ürer ve yavrusunu sütle besler.

#köpek balığı|köpekbalığı
nedir|nasıl bir balık=>Köpek balığı iskeleti kıkırdaktan oluşan bir balıktır; çoğu türü yırtıcıdır.
kemiği var mı|iskeleti neyden=>Köpek balığının kemik yerine kıkırdaktan oluşan bir iskeleti vardır.
dişi düşünce ne olur|dişleri yenilenir mi=>Köpek balığının düşen dişlerinin yerine arkadaki sıralardan yenileri gelir.
nasıl solur|nasıl nefes alır=>Köpek balığı solungaçlarıyla sudaki çözünmüş oksijeni alır.
memeli mi=>Hayır, köpek balığı memeli değil balıktır.
avını nasıl bulur|koku alır mı=>Köpek balığı güçlü koku duyusunu kullanır; canlıların zayıf elektrik sinyallerini de algılar.

#yarasa|yarasalar
nedir|kuş mu memeli mi=>Yarasa kuş değil, uçabilen bir memelidir.
karanlıkta nasıl görür|yolunu nasıl bulur=>Çoğu yarasa çok tiz sesler çıkarır ve yankıdan engellerin yerini anlar.
kör mü|gözü görür mü=>Hayır, yarasalar kör değildir.
nasıl uyur|neden baş aşağı durur=>Yarasa baş aşağı asılı dinlenir; kendini bırakınca kolayca uçuşa geçer.
ne yer|kan içer mi=>Çoğu yarasa böcek ya da meyve yer; yalnız birkaç tür kanla beslenir.
kışın ne yapar|kış uykusuna yatar mı=>Soğuk bölgelerdeki birçok yarasa türü kış uykusuna yatar.

#arı|arılar|bal arısı
nedir|nasıl bir hayvan=>Arı, çiçeklerden beslenen ve tozlaşmaya yardım eden bir böcektir.
kovanda kimler var|kaç çeşidi var kovanda=>Bal arısı kovanında bir ana arı, işçi arılar ve erkek arılar bulunur.
balı nasıl yapar|bal nasıl oluşur=>İşçi arılar çiçek özünü toplar, enzim katar ve suyunu uçurarak bala çevirir.
nasıl haberleşir|neden dans eder=>Bal arıları dans ederek besinin yönünü ve uzaklığını bildirir.
soktuktan sonra ölür mü|iğnesine ne olur=>İşçi bal arısı insanı sokunca iğnesi deride kalır ve arı ölür.
peteği neden altıgen|petek şekli=>Altıgen gözler boşluk bırakmaz ve az balmumuyla çok yer sağlar.

#karınca|karıncalar
nedir|nasıl bir hayvan=>Karınca, koloni hâlinde yaşayan sosyal bir böcektir.
kaç bacağı var|bacak sayısı=>Karıncanın altı bacağı vardır.
yolunu nasıl bulur|neden sıra halinde yürür=>Karıncalar yere bıraktıkları koku izlerini takip ederler.
ne kadar güçlü|kendinden ağır taşır mı=>Evet, karınca kendi ağırlığının kat kat fazlasını taşıyabilir.
koloniyi kim yönetir|kraliçe ne yapar=>Kraliçenin ana görevi yumurtlamaktır; işleri işçi karıncalar yürütür.
nasıl solur|akciğeri var mı=>Karıncanın akciğeri yoktur; vücudundaki trake borularıyla solunum yapar.

#örümcek|örümcekler
nedir|böcek mi=>Örümcek böcek değil, eklem bacaklıların örümceğimsiler sınıfındandır.
kaç bacağı var|bacak sayısı=>Örümceğin sekiz bacağı vardır.
ağını nasıl yapar|ipi nereden çıkar=>Örümcek, karnının ucundaki ağ memelerinden protein yapılı ipek salgılar.
kendi ağına neden yapışmaz|ağa takılmaz mı=>Örümcek yapışkan olmayan iplere basar; bacaklarındaki kıllar da yapışmayı azaltır.
böcekten farkı ne|farkı=>Örümceğin sekiz bacağı vardır ve anteni yoktur; böceğin altı bacağı bulunur.
nasıl beslenir|avını nasıl yer=>Örümcek avına sindirim sıvısı verir ve sıvılaşan besini emer.

#kurbağa|kurbağalar
nedir|hangi gruba girer=>Kurbağa, hem suda hem karada yaşayabilen kuyruksuz bir iki yaşamlıdır.
nasıl solur|derisiyle nefes alır mı=>Kurbağa yavruyken solungaçla, erginken akciğer ve derisiyle solunum yapar.
nasıl gelişir|yavrusuna ne denir=>Yumurtadan çıkan iribaş, başkalaşım geçirerek ergin kurbağaya dönüşür.
neden derisi nemli|derisi neden ıslak=>Kurbağanın nemli derisi gaz alışverişini kolaylaştırır.
soğukkanlı mı|vücut ısısı=>Evet, kurbağanın vücut sıcaklığı çevreye göre değişir.
neden vıraklar|ses çıkarma sebebi=>Erkek kurbağalar çoğunlukla eş çağırmak ve alan belirtmek için vıraklar.

#yılan|yılanlar
nedir|hangi gruba girer=>Yılan, bacakları olmayan, pullu bir sürüngendir.
neden dilini çıkarır|nasıl koku alır=>Yılan diliyle havadaki koku taneciklerini toplayıp damağındaki koku organına taşır.
neden deri değiştirir|gömlek değiştirme=>Yılan büyüdükçe dar gelen ve yıpranan üst derisini atar.
büyük avı nasıl yutar|ağzı nasıl açılır=>Yılanın çene kemikleri esnek bağlandığı için başından geniş avı yutabilir.
bacağı yokken nasıl ilerler|nasıl sürünür=>Yılan kaslarını kasıp gevşetir ve karın pullarıyla zemine tutunarak ilerler.
hepsi zehirli mi=>Hayır, yılan türlerinin çoğu insan için tehlikeli zehir taşımaz.

#bukalemun|bukalemunlar
nedir|nasıl bir hayvan=>Bukalemun, birçok türü renk değiştirebilen ve çoğunlukla ağaçlarda yaşayan bir sürüngendir.
neden renk değiştirir|rengi ne zaman değişir=>Bukalemunun renk değişimi en çok haberleşme, ısı ayarı ve ruh hâliyle ilgilidir.
nasıl renk değiştirir=>Bukalemunun derisindeki boya hücreleri ve ışığı yansıtan kristaller değişerek rengi belirler.
avını nasıl yakalar|dili ne işe yarar=>Bukalemun uzun ve yapışkan dilini hızla fırlatarak böcek yakalar.
gözleri nasıl|iki yana bakar mı=>Bukalemun gözlerini birbirinden bağımsız hareket ettirebilir.

#penguen|penguenler
nedir|kuş mu=>Penguen uçamayan ama çok iyi yüzen bir kuştur.
neden uçamaz=>Penguenin kanatları yüzgeç gibi kısa ve sertleşmiştir; uçmaya değil yüzmeye uygundur.
nerede yaşar|kuzey kutbunda var mı=>Penguenler çoğunlukla Güney Yarım Küre’de yaşar; Kuzey Kutbu çevresinde bulunmaz.
neden üşümez|soğuğa nasıl dayanır=>Penguenin sık tüyleri, yağ tabakası ve toplu durma davranışı ısısını korur.
ne yer|beslenme=>Penguen balık, mürekkep balığı ve küçük kabuklularla beslenir.
imparator türünde yumurtaya kim bakar|kuluçkaya kim yatar=>İmparator penguende erkek, yumurtayı ayaklarının üstünde tutup ısıtır.

#deve|develer
nedir|nasıl bir hayvan=>Deve, kurak bölgelere uyum sağlamış otçul bir memelidir.
hörgücünde ne var|su mu depolar=>Devenin hörgücünde su değil, yağ depolanır.
susuzluğa nasıl dayanır=>Deve az terler, yoğun idrar çıkarır ve su bulunca bir seferde çok içer.
kuma neden batmaz|ayakları nasıl=>Devenin geniş ve yumuşak tabanlı ayakları ağırlığını geniş alana yayar.
kum fırtınasında ne yapar=>Devenin uzun kirpikleri gözünü korur; burun deliklerini de kapatabilir.
tek hörgüçlü nerede|çift hörgüçlü nerede=>Tek hörgüçlü deve Arabistan ve Afrika’da, çift hörgüçlü Orta Asya’da yaygındır.

#zürafa|zürafalar
nedir|nasıl bir hayvan=>Zürafa, Afrika’da yaşayan, çok uzun boyunlu, otçul bir memelidir.
boynunda kaç omur var|boyun kemiği sayısı=>Zürafanın insandaki gibi yedi boyun omuru vardır.
ne yer|uzun boynu ne işe yarar|boynu neden uzun=>Zürafa uzun boynuyla yüksek ağaçların, özellikle akasyaların yapraklarına ulaşır.
boyu ne kadar|en uzun hayvan mı=>Zürafa karadaki en uzun boylu hayvandır; erkekleri yaklaşık 5 metreyi bulur.
kanı başına nasıl çıkar|kalbi nasıl=>Zürafanın güçlü kalbi yüksek kan basıncı oluşturarak kanı beynine ulaştırır.
lekeleri aynı mı=>Hayır, her zürafanın leke deseni kendine özgüdür.

#fil|filler|fil hayvanı
nedir|nasıl bir hayvan=>Fil, karada yaşayan en büyük hayvan olan otçul bir memelidir.
hortumu ne işe yarar=>Fil hortumuyla koklar, nefes alır, su çeker ve cisimleri tutar.
kulakları neden büyük=>Filin büyük kulakları, damarlar üzerinden ısı atarak serinlemeye yardım eder.
dişlerine ne denir|fildişi nedir=>Filin uzamış üst kesici dişlerine fildişi denir.
afrika ile asya farkı|farkı ne=>Afrika filinin kulakları daha büyüktür; Asya fili genellikle daha küçüktür.
gebelik ne kadar sürer=>Filin gebeliği yaklaşık 22 ay sürer.

#kelebek|kelebekler
nedir|nasıl bir hayvan=>Kelebek, kanatları minik pullarla kaplı bir böcektir.
nasıl oluşur|hangi aşamalardan geçer=>Kelebek yumurta, tırtıl, pupa ve ergin aşamalarından geçer.
tırtıl nasıl dönüşür|pupada ne olur=>Pupa evresinde dokular yeniden düzenlenir ve ergin kelebek oluşur.
ne yer|nasıl beslenir=>Ergin kelebeklerin çoğu hortum gibi ağız yapısıyla çiçek özü emer.
neyle tat alır=>Birçok kelebek ayaklarındaki alıcılarla tat alır.
kanatları neden renkli=>Kelebeğin renkleri, kanat pullarındaki boyalardan ve ışığın yansımasından oluşur.

#kartal|kartallar
nedir|nasıl bir kuş=>Kartal, iri yapılı yırtıcı bir kuştur.
gözleri ne kadar iyi|uzaktan görür mü=>Kartal çok keskin görür; avını insandan çok daha uzaktan fark edebilir.
ne yer|neyle beslenir=>Türüne göre küçük memeliler, kuşlar, sürüngenler ya da balık avlar.
kanat çırpmadan nasıl uçar=>Kartal yükselen sıcak hava akımlarından yararlanarak süzülür.
nasıl yakalar|gagası neden kıvrık=>Kartal güçlü pençeleriyle yakalar, kıvrık gagasıyla eti parçalar.

#kaplumbağa|kaplumbağalar
nedir|hangi gruba girer=>Kaplumbağa, vücudu kabukla korunan bir sürüngendir.
kabuğundan çıkabilir mi=>Hayır. Kabuk omurga ve kaburgalarla kaynaşmıştır, vücudunun bir parçasıdır.
dişi var mı|nasıl ısırır=>Kaplumbağanın dişi yoktur; sert, gaga benzeri çeneleriyle besinini koparır.
nasıl ürer|yumurtasını nereye bırakır=>Yumurtlayarak ürer; deniz kaplumbağaları yumurtalarını kumsala gömer.
yavrunun cinsiyeti neye bağlı=>Birçok türde yumurtaların geliştiği sıcaklık yavrunun cinsiyetini belirler.
nasıl solur|suda nefes alır mı=>Kaplumbağa akciğerleriyle solur, bu yüzden havaya çıkması gerekir.

#kalp|insan kalbi
nedir|ne işe yarar=>Kalp, kanı vücuda pompalayan kaslı bir organdır.
kaç odacığı var=>İki kulakçık ve iki karıncık olmak üzere dört odacığı vardır.
kas türü ne|istemli mi=>Kalp kası çizgili görünür ama istemsiz çalışır.
dakikada kaç atar|nabız kaç olur=>Dinlenen bir yetişkinde dakikada yaklaşık 60 ile 100 kez atar.
temiz kan hangi tarafta=>Oksijence zengin kan kalbin sol tarafında bulunur.
kulakçık karıncık farkı=>Kulakçıklar kanı toplar, karıncıklar kanı kalpten dışarı pompalar.

#akciğer|akciğerler
nedir|ne işe yarar=>Akciğer, kana oksijen geçiren ve karbondioksiti atan solunum organıdır.
gaz değişimi nerede olur|alveol ne=>Gaz değişimi, alveol denen küçük hava keseciklerinde olur.
kaç lobu var|sağ sol farkı=>Sağ akciğer üç, sol akciğer iki lobludur.
nefes nasıl alınır|diyafram ne yapar=>Diyafram kasılıp aşağı iner, göğüs hacmi artar ve hava içeri dolar.
neden alveol çok|yüzeyi neden geniş=>Çok sayıda alveol, gaz alışverişi için geniş bir yüzey sağlar.

#böbrek|böbrekler
nedir|ne işe yarar=>Böbrekler kanı süzerek atık maddeleri ve fazla suyu idrarla uzaklaştırır.
süzme birimi ne|nefron nedir=>Böbreğin işlev birimi nefrondur.
kaç tane var|nerede=>Genellikle iki tanedir ve karın boşluğunun arka kısmında, belin üst yanlarındadır.
idrar nasıl oluşur=>İdrar; süzülme, geri emilim ve salgılama aşamalarıyla oluşur.
idrar nereye gider=>Üreter adlı borulardan idrar kesesine gider.
başka ne yapar=>Su ve tuz dengesiyle kan basıncının düzenlenmesine yardım eder.

#karaciğer
nedir|ne işe yarar=>Karaciğer, birçok kimyasal işlevi olan büyük bir iç organdır.
safra nerede üretilir|safrayı kim yapar=>Safra karaciğerde üretilir, safra kesesinde depolanır.
safra ne işe yarar=>Yağları küçük damlacıklara ayırarak sindirimi kolaylaştırır.
şeker depolar mı|glikojen=>Fazla glikozu glikojen olarak depolar, gerektiğinde kana verir.
kendini yeniler mi=>Evet, kendini yenileme yeteneği yüksek bir organdır.
zararlı maddelere ne yapar=>Birçok zararlı maddeyi daha az zararlı ve atılabilir hâle getirir.

#beyin|insan beyni
nedir|ne işe yarar=>Beyin; düşünme, duyu, hareket ve hafızayı yöneten organdır.
nasıl korunur=>Kafatası, beyin zarları ve beyin omurilik sıvısı beyni korur.
beyincik ne yapar=>Beyincik dengeyi ve kas hareketlerinin uyumunu sağlar.
omurilik soğanı ne yapar=>Solunum ve dolaşım gibi yaşamsal istemsiz olayları denetler.
kaç yarım küre|sağ sol ne=>Büyük beyin iki yarım küreden oluşur; her biri çoğunlukla karşı vücut yarısını yönetir.
hangi hücrelerden oluşur=>Sinir hücreleri olan nöronlar ve onları destekleyen glia hücrelerinden oluşur.

#kan|kan dokusu
nedir|ne işe yarar=>Kan; oksijen, besin, hormon ve atık taşıyan sıvı bir dokudur.
nelerden oluşur|içinde ne var=>Kan; plazma, alyuvar, akyuvar ve kan pulcuklarından oluşur.
neden kırmızı=>Alyuvarlardaki demirli hemoglobin kana kırmızı rengi verir.
akyuvar ne yapar=>Akyuvarlar vücudu mikroplara karşı savunur.
pıhtılaşmayı ne sağlar=>Kan pulcukları ve plazmadaki pıhtılaşma proteinleri sağlar.
kaç litre|ne kadar kan var=>Yetişkin bir insanda yaklaşık 5 litre kan bulunur.

#iskelet|iskelet sistemi
nedir|ne işe yarar=>İskelet vücuda destek olur, organları korur ve hareketi sağlar.
kaç kemik var=>Yetişkin insanda yaklaşık 206 kemik bulunur.
bebekte neden daha fazla=>Bebekteki bazı ayrı kemik parçaları büyüdükçe birbiriyle kaynaşır.
en uzun kemik|en büyük hangisi=>En uzun kemik uyluk kemiğidir.
en küçük kemik=>En küçük kemik, orta kulaktaki üzengi kemiğidir.
kemik iliği ne yapar=>Kırmızı kemik iliği kan hücreleri üretir.

#hücre|hücreler
nedir|canlının en küçük birimi=>Hücre, canlılığın en küçük yapı ve görev birimidir.
bitki ile hayvan farkı|farkı ne=>Bitki hücresinde hücre duvarı ve kloroplast vardır; hayvan hücresinde yoktur.
prokaryot ökaryot farkı=>Prokaryotta zarla çevrili çekirdek yoktur, ökaryotta vardır.
çekirdek ne yapar=>Çekirdek kalıtım maddesini taşır ve hücre olaylarını yönetir.
zarı ne işe yarar=>Hücre zarı seçici geçirgendir; madde giriş çıkışını denetler.
protein nerede yapılır=>Proteinler ribozomlarda üretilir.

#mitokondri
nedir|ne işe yarar=>Mitokondri, oksijenli solunumla ATP üreten organeldir.
kaç zarı var=>İki zarı vardır; iç zar kıvrımlıdır.
iç zardaki kıvrımlara ne denir=>Krista denir; bunlar yüzey alanını artırır.
kendi dna sı var mı=>Evet, kendine ait DNA ve ribozomları vardır.
hangi hücrede çok=>Kas gibi enerji ihtiyacı yüksek hücrelerde sayısı fazladır.
alyuvarda var mı=>Olgun insan alyuvarında mitokondri bulunmaz.

#mide
nedir|ne işe yarar=>Mide, besinlerin bir süre depolanıp sindirildiği kaslı bir organdır.
hangi asit var=>Mide öz suyunda hidroklorik asit bulunur.
neyin sindirimi başlar=>Proteinlerin kimyasal sindirimi midede başlar.
neden kendini sindirmez=>Mideyi kaplayan mukus tabakası, iç yüzeyi asit ve enzimlerden korur.
besin sonra nereye gider=>Mideden çıkan besin ince bağırsağa geçer.
hangi enzim=>Midedeki pepsin enzimi proteinleri daha küçük parçalara ayırır.

#güneş
nedir|yıldız mı=>Evet, Güneş, Güneş sisteminin merkezindeki orta büyüklükte bir yıldızdır.
enerjisini nasıl üretir=>Çekirdeğinde hidrojen çekirdekleri birleşip helyuma dönüşür; buna füzyon denir.
ışığı kaç dakikada gelir=>Güneş ışığı Dünya’ya yaklaşık 8 dakikada ulaşır.
ne kadar uzakta=>Dünya’dan ortalama yaklaşık 150 milyon kilometre uzaktadır.
neyden oluşur=>Büyük bölümü hidrojen ve helyumdan oluşur.
sonunda ne olacak=>Milyarlarca yıl sonra kırmızı deve, ardından beyaz cüceye dönüşecek.

#ay uydusu|dünyanın uydusu
nedir|yıldız mı=>Hayır, Ay yıldız değil, Dünya’nın tek doğal uydusudur.
kendi ışığı var mı|neden parlar=>Kendi ışığı yoktur; Güneş ışığını yansıtır.
evreleri neden olur|şekli neden değişir=>Ay Dünya çevresinde dolanırken aydınlık yüzünü farklı açılardan görürüz.
neden hep aynı yüzü görünür=>Kendi çevresindeki dönüşü ile Dünya çevresinde dolanışı aynı sürededir.
ne kadar uzakta=>Dünya’ya ortalama yaklaşık 384.000 kilometre uzaktadır.
yer çekimi ne kadar=>Yüzey çekimi Dünya’nınkinin yaklaşık altıda biridir.

#mars|kızıl gezegen
nedir|kaçıncı gezegen=>Mars, Güneş’e uzaklıkta dördüncü gezegendir.
neden kırmızı=>Yüzeyindeki demir oksitli toz kızıl renk verir.
kaç uydusu var=>Phobos ve Deimos adlı iki uydusu vardır.
atmosferi nasıl=>Atmosferi çok incedir ve çoğunlukla karbondioksitten oluşur.
bir günü ne kadar=>Bir Mars günü yaklaşık 24 saat 37 dakikadır.
su var mı=>Kutuplarında ve yer altında su buzu bulunur.

#jüpiter
nedir|kaçıncı gezegen=>Jüpiter, Güneş’ten beşinci gezegen ve sistemin en büyük gezegenidir.
neyden oluşur|katı yüzeyi var mı=>Çoğunlukla hidrojen ve helyumdan oluşan bir gaz devidir; belirgin katı yüzeyi yoktur.
büyük kırmızı leke ne=>Atmosferinde uzun süredir devam eden dev bir fırtınadır.
bir günü ne kadar=>Yaklaşık 10 saatte bir kendi çevresinde döner.
halkası var mı=>Evet, soluk bir halka sistemi vardır.
bir yılı ne kadar=>Güneş çevresindeki bir turu yaklaşık 12 Dünya yılı sürer.

#satürn
nedir|kaçıncı gezegen=>Satürn, Güneş’ten altıncı gezegen olan bir gaz devidir.
halkaları neyden=>Halkaları çoğunlukla buz parçaları ile kaya ve tozdan oluşur.
suda yüzer mi|yoğunluğu=>Ortalama yoğunluğu sudan küçüktür.
en büyük uydusu=>En büyük uydusu Titan’dır.
bir yılı ne kadar=>Güneş çevresindeki bir turu yaklaşık 29 Dünya yılı sürer.

#merkür
nedir|kaçıncı gezegen=>Merkür, Güneş’e en yakın ve sistemin en küçük gezegenidir.
uydusu var mı=>Merkür’ün doğal uydusu yoktur.
en sıcak mı=>Hayır, Güneş’e en yakın olsa da en sıcak gezegen Venüs’tür.
gece neden çok soğuk=>Kayda değer atmosferi olmadığı için ısıyı tutamaz.
bir yılı ne kadar=>Merkür, Güneş çevresindeki turunu yaklaşık 88 Dünya gününde tamamlar.
yüzeyi nasıl=>Yüzeyi kayalıktır ve çok sayıda çarpma krateriyle kaplıdır.

#venüs|çoban yıldızı
nedir|kaçıncı gezegen=>Venüs, Güneş’e uzaklıkta ikinci gezegendir.
neden en sıcak=>Venüs’ün yoğun karbondioksit atmosferi güçlü sera etkisiyle ısıyı tutar.
yıldız mı=>Yıldız değil gezegendir; Güneş ışığını yansıttığı için parlak görünür.
hangi yöne döner=>Kendi çevresinde çoğu gezegenin tersi yönde döner.
uydusu var mı=>Doğal uydusu yoktur.
bulutları neyden=>Kalın bulutları büyük ölçüde sülfürik asit damlacıklarından oluşur.

#kara delik|kara delikler
nedir=>Kara delik, çekimi ışığın bile kaçamayacağı kadar güçlü olan uzay bölgesidir.
nasıl oluşur=>Çok büyük kütleli bir yıldızın çekirdeği kendi üzerine çökünce oluşabilir.
olay ufku ne=>Geçildikten sonra geri dönülemeyen sınıra olay ufku denir.
görülebilir mi|nasıl bulunur=>Doğrudan ışık vermez; çevresindeki madde ve yıldızlara etkisinden anlaşılır.
samanyolunda var mı|galaksinin ortasında ne var=>Samanyolu’nun merkezinde çok büyük kütleli bir kara delik vardır.

#samanyolu|samanyolu galaksisi
nedir=>Samanyolu, Güneş sistemini de içine alan galaksidir.
şekli ne|hangi tür=>Samanyolu çubuklu sarmal bir galaksidir.
güneş neresinde=>Güneş, merkezden uzakta, sarmal kollardan birinin bölgesindedir.
neden gökte şerit gibi=>Disk şeklindeki galaksiye içinden baktığımız için ışıklı bir şerit görünür.
en yakın büyük komşusu=>En yakın büyük komşu galaksi Andromeda’dır.
kaç yıldız var=>Yaklaşık 100 ile 400 milyar yıldız içerdiği tahmin edilir.

#kuyruklu yıldız|kuyrukluyıldız
nedir|yıldız mı=>Yıldız değil; buz, toz ve kayadan oluşan küçük bir gök cismidir.
kuyruğu nasıl oluşur=>Güneş’e yaklaşınca buzları gaza dönüşür, gaz ve toz kuyruk oluşturur.
kuyruğu ne yöne bakar=>Kuyruk genellikle Güneş’in ters yönüne uzanır.
nereden gelir=>Çoğu Güneş sisteminin dış bölgelerindeki Kuiper Kuşağı ve Oort Bulutu kaynaklıdır.
göktaşından farkı|meteordan farkı ne=>Kuyruklu yıldız buzlu bir cisimdir; göktaşı ise uzaydan gelip yere ulaşan kaya ya da metal parçasıdır.

#yer çekimi|kütle çekimi
nedir=>Yer çekimi, Dünya’nın cisimleri kendine çekmesidir; bütün kütleler birbirini çeker.
uzaklaşınca ne olur|neye bağlı=>Çekim kuvveti kütleler büyüdükçe artar, aradaki uzaklık büyüdükçe azalır.
ivmesi kaç|g kaç=>Dünya yüzeyinde çekim ivmesi yaklaşık 9,8 metre bölü saniye karedir.
ağır cisim hızlı mı düşer=>Hava direnci yoksa bütün cisimler aynı ivmeyle düşer.
kütle ağırlık farkı=>Kütle madde miktarıdır ve değişmez; ağırlık ise cisme etkiyen çekim kuvvetidir.
her yerde aynı mı=>Hayır, yer çekimi kutuplarda ekvatora göre biraz daha büyüktür.

#sürtünme|sürtünme kuvveti
nedir=>Sürtünme, temas eden yüzeyler arasında kaymayı zorlaştıran kuvvettir.
yönü ne tarafa=>Yüzeylerin birbirine göre hareketine ya da hareket eğilimine zıt yöndedir.
neye bağlı=>Yüzeyin cinsine ve cismi yüzeye bastıran dik kuvvete bağlıdır.
temas alanı etkiler mi=>Katı yüzeylerde basit modele göre temas alanına bağlı değildir.
statik mi kinetik mi büyük=>En büyük statik sürtünme genellikle kinetik sürtünmeden büyüktür.
yararı ne=>Sürtünme yürümeyi, fren yapmayı ve cisimleri tutmayı sağlar.

#basınç
nedir|nasıl bulunur=>Basınç, birim yüzeye dik etkiyen kuvvettir; kuvvet alana bölünür.
birimi ne=>Basıncın birimi pascaldır.
bıçak neden keskin|yüzey küçülünce ne olur=>Aynı kuvvette yüzey küçüldükçe basınç artar.
sıvıda neye bağlı=>Sıvı basıncı derinliğe, sıvının yoğunluğuna ve çekim ivmesine bağlıdır.
açık hava ne kadar=>Deniz düzeyinde yaklaşık 101.000 pascaldır.
yükseğe çıkınca ne olur=>Üstteki hava azaldığı için açık hava basıncı düşer.

#yoğunluk|özkütle
nedir|nasıl hesaplanır=>Yoğunluk birim hacimdeki kütledir; kütle hacme bölünerek bulunur.
birimi ne=>Gram bölü santimetreküp ya da kilogram bölü metreküp kullanılır.
suyun kaç=>Suyun yoğunluğu yaklaşık 1 gram bölü santimetreküptür.
neden bazı cisimler yüzer|ne yüzer=>Ortalama yoğunluğu sıvıdan küçük olan cisim yüzer.
buz neden yüzer=>Buzun yoğunluğu sıvı sudan küçüktür.
madde bölününce değişir mi|ayırt edici mi=>Aynı koşullarda saf maddenin yoğunluğu miktara bağlı değildir ve ayırt edicidir.

#enerji
nedir=>Enerji, iş yapabilme yeteneğidir.
birimi ne=>Enerjinin birimi jouledür.
yok olur mu|korunumu ne=>Enerji yoktan var edilemez, yok edilemez; yalnız dönüşür.
kinetik neye bağlı=>Hareket enerjisi kütleye ve süratin karesine bağlıdır.
potansiyel neye bağlı|yükseklik enerjisi=>Yer çekimi potansiyel enerjisi ağırlık ve yüksekliğe bağlıdır.
sürtünmede nereye gider=>Kinetik enerjinin bir bölümü ısıya ve sese dönüşür.

#atom|atomlar
nedir=>Atom, bir elementin kimyasal özelliklerini taşıyan temel birimidir.
nelerden oluşur=>Çekirdekte proton ve nötron, çevresinde elektronlar bulunur. Yalnız sıradan hidrojende nötron yoktur.
yükleri ne=>Proton artı, elektron eksi yüklüdür; nötron yüksüzdür.
atom numarası ne=>Çekirdekteki proton sayısıdır.
kütle numarası ne=>Proton ve nötron sayılarının toplamıdır.
izotop nedir=>Proton sayısı aynı, nötron sayısı farklı atomlara izotop denir.
kütle nerede toplanır=>Kütlenin neredeyse tamamı çekirdektedir.

#kimyasal bağ|kimyasal bağlar
nedir=>Atomları ya da iyonları bir arada tutan güçlü etkileşimdir.
iyonik nasıl oluşur=>Elektron alışverişiyle oluşan zıt yüklü iyonlar birbirini çeker.
kovalent nasıl oluşur=>Ametal atomları elektron çiftlerini ortaklaşa kullanır.
metalik ne=>Metal iyonları ile serbest hareket eden elektronlar arasındaki çekimdir.
neden bağ yapar=>Atomlar çoğunlukla daha düşük enerjili, kararlı bir yapıya ulaşmak için bağ yapar.
tuzda hangisi var=>Sofra tuzunda sodyum ve klorür iyonları arasında iyonik bağ vardır.

#asit|asitler
nedir=>Asit, suda hidrojen iyonu veren maddedir.
ph kaç olur=>25 °C sıcaklıkta asidik çözeltilerin pH değeri 7’den küçüktür.
turnusolu ne yapar|turnusol rengi=>Mavi turnusol kâğıdını kırmızıya çevirir.
tadı nasıl=>Ekşidir; ancak bilinmeyen maddeler asla tadılmaz.
bazla karışınca ne olur=>Nötrleşme tepkimesiyle çoğunlukla tuz ve su oluşur.
örnek ne|hangi besinde var=>Limonda sitrik asit, sirkede asetik asit bulunur.

#baz|bazlar
nedir=>Baz, suda hidroksit iyonu oluşturan maddedir.
ph kaç olur=>25 °C sıcaklıkta bazik çözeltilerin pH değeri 7’den büyüktür.
turnusol ne renk olur=>Kırmızı turnusol kâğıdını maviye çevirir.
tadı ve hissi nasıl=>Bazların tadı acıdır ve kaygan his verir; bilinmeyen madde tadılmaz ve ellenmez.
örnek ne=>Sodyum hidroksit ve amonyak çözeltisi bazlara örnektir.
asitle ne olur=>Asitle nötrleşerek çoğunlukla tuz ve su oluşturur.

#ışık
nedir=>Işık, gözle görülebilen bir elektromanyetik dalgadır.
boşlukta yayılır mı=>Evet, yayılmak için maddesel ortama ihtiyaç duymaz.
kırılma nedir=>Işığın başka bir ortama geçerken hız değiştirmesidir; eğik gelirse yön de değiştirir.
beyaz ışık nelerden oluşur=>Farklı renkteki ışıkların karışımıdır ve prizmada renklerine ayrılır.
cisimler neden renkli=>Cismin rengi, büyük ölçüde hangi ışıkları yansıttığına bağlıdır.

#ses dalgası|ses dalgaları
nedir|nasıl oluşur=>Titreşen cisimlerin ortamda oluşturduğu mekanik dalgadır.
boşlukta yayılır mı|uzayda duyulur mu=>Hayır, ses yayılmak için maddesel ortam ister.
havada hızı kaç=>Ses, oda sıcaklığındaki havada saniyede yaklaşık 340 metre yol alır.
en hızlı nerede|suda mı hızlı=>Genellikle katılarda sıvılardan, sıvılarda gazlardan daha hızlıdır.
ince kalın neye bağlı=>Sesin inceliği frekansa bağlıdır; frekans arttıkça ses incelir.
şiddet neye bağlı=>Başlıca titreşimin genliğine ve kaynağa uzaklığa bağlıdır.
yankı nedir=>Sesin bir engelden yansıyıp geri duyulmasıdır.

#elektrik akımı
nedir=>Elektrik akımı, elektrik yüklerinin yönlü hareketidir.
birimi ne|neyle ölçülür=>Birimi amperdir ve devreye seri bağlanan ampermetreyle ölçülür.
metallerde ne taşır=>Metallerde akımı serbest elektronlar taşır.
yönü ne tarafa=>Kabul edilen akım yönü artıdan eksiye doğrudur; elektronlar ters yönde ilerler.
ohm yasası ne=>Sıcaklık sabitken bir metal iletkende gerilim akımla doğru orantılıdır; oranları dirençtir.
iletken yalıtkan farkı=>İletkende yükler kolay hareket eder, yalıtkanda kolay hareket edemez.

#deprem|depremler
nedir|neden olur=>Deprem, yer kabuğunda biriken enerjinin aniden boşalıp yeri sarsmasıdır.
fay ne=>Kayaçların kırılıp birbirine göre hareket ettiği kırığa fay denir.
odak ile merkez üssü farkı=>Odak kırılmanın yer altında başladığı noktadır; merkez üssü onun yüzeydeki izdüşümüdür.
neyle ölçülür=>Sarsıntılar sismografla kaydedilir.
büyüklük şiddet farkı=>Büyüklük açığa çıkan enerjiyle, şiddet ise yerdeki etkilerle ilgilidir.
türkiyede en uzun fay hangisi|hangi fay hattı var=>En uzun ve etkin hatlardan biri Kuzey Anadolu Fayı’dır.
önceden bilinir mi=>Depremin günü ve saati bugün güvenilir biçimde tahmin edilemez.
sırasında ne yapmalı=>İçerideyken sağlam bir eşyanın yanında çök, kapan, tutun; pencereden uzak dur.

#yanardağ|volkan|yanardağlar
nedir=>Yanardağ; magmanın, gazların ve parçaların yeryüzüne çıktığı yerdir.
neden patlar=>Magmada sıkışan gazların basıncı artınca püskürme olur.
magma lav farkı=>Yer altındaki erimiş kayaca magma, yüzeye çıkana lav denir.
en çok nerede|ateş çemberi ne=>Levha sınırlarında yaygındır; Büyük Okyanus çevresine Ateş Çemberi denir.
türkiyede var mı=>Ağrı, Erciyes, Hasan ve Nemrut dağları volkanik dağlardır.
faydası var mı=>Volkanik topraklar verimli olabilir ve bölgede jeotermal enerji bulunabilir.

#tsunami
nedir=>Tsunami, büyük miktarda suyun aniden yer değiştirmesiyle oluşan dev dalga dizisidir.
neden olur=>Tsunami çoğunlukla deniz dibindeki depremden; heyelan ve volkan patlamasından da doğabilir.
açık denizde fark edilir mi=>Açık denizde dalga yüksekliği küçüktür, bu yüzden zor fark edilir.
kıyıda neden yükselir=>Sığ suda yavaşlar ve dalgalar sıkışıp yükselir.
hızı ne kadar=>Derin okyanusta yolcu uçağına yakın hızla ilerleyebilir.
belirtisi ne|ne yapmalı=>Güçlü sarsıntı ya da denizin ani çekilmesi uyarıdır; hemen yüksek yere çıkılmalıdır.

#gökkuşağı
nedir|nasıl oluşur=>Gökkuşağı, güneş ışığının su damlalarında kırılıp yansıyarak renklerine ayrılmasıdır.
kaç renk=>Geleneksel olarak yedi renk sayılır; renkler aslında kesintisiz geçiş yapar.
renk sırası=>Ana gökkuşağında dıştan içe kırmızı, turuncu, sarı, yeşil, mavi, lacivert, mordur.
güneş nerede olmalı|ne zaman görülür=>Güneş arkanda, su damlaları önünde olduğunda görülür.
neden yay şeklinde=>Aynı rengi gönderen damlalar gözümüze göre aynı açıda, bir çember üzerinde bulunur.
çift olunca ne olur=>Damla içinde iki kez yansıma olur; ikinci yayın renk sırası terstir.

#yıldırım|şimşek
nedir|nasıl oluşur=>Yıldırım ve şimşek, bulutlarda biriken elektrik yüklerinin ani boşalmasıdır.
şimşekle farkı ne=>Buluttan yere olan boşalmaya yıldırım, bulutlar arasında ya da içinde olana şimşek denir.
gök gürültüsü neden olur=>Boşalma havayı aniden ısıtıp genleştirir ve gürültü oluşturur.
neden önce ışık görülür=>Işık sesten çok daha hızlı yayılır.
paratoner ne yapar=>Yıldırımın yükünü iletkenle güvenli biçimde toprağa aktarır.
fırtınada nereye sığınmalı=>Kapalı bir bina ya da araç uygundur; tek ağaç altında durulmamalıdır.

#rüzgar|rüzgâr
nedir|nasıl oluşur=>Rüzgâr, havanın basınç farkı nedeniyle yer değiştirmesidir.
hangi yöne eser=>Yüksek basınç alanından alçak basınç alanına doğru eser.
basınç farkı neden olur=>Yeryüzünün farklı ısınması hava basıncında farklar oluşturur.
neyle ölçülür=>Hızı anemometreyle ölçülür.
gündüz denizden mi eser|meltem=>Kıyıda gündüz denizden karaya, gece karadan denize meltem eser.
neden sapar=>Dünya’nın dönüşü rüzgârı kuzeyde sağa, güneyde sola saptırır.

#mevsimler|mevsim
neden oluşur|neden olur=>Dünya’nın eksen eğikliği ve Güneş çevresinde dolanması mevsimleri oluşturur.
güneşe uzaklık etkiler mi=>Mevsimlerin asıl nedeni uzaklık değil, güneş ışınlarının geliş açısıdır.
güney yarımkürede nasıl=>İki yarım kürede mevsimler terstir.
yazın neden sıcak=>Işınlar daha dik gelir ve gündüzler daha uzundur.
en uzun gün ne zaman=>Kuzey Yarım Küre’de 21 Haziran dolaylarındadır.
gece gündüz ne zaman eşit=>21 Mart ve 23 Eylül dolaylarındaki ekinokslarda yaklaşık eşittir.

#su döngüsü
nedir=>Su döngüsü, suyun yeryüzü ile atmosfer arasında sürekli dolaşmasıdır.
aşamaları ne=>Başlıca aşamalar buharlaşma, yoğuşma, yağış ve akıştır.
enerjiyi ne sağlar=>Döngünün başlıca enerji kaynağı Güneş’tir.
bulut nasıl oluşur=>Yükselen su buharı soğuyup yoğuşarak küçük damlacık ve buz kristalleri oluşturur.
terleme ne|bitkinin payı=>Bitkiler yapraklarından su buharı vererek döngüye katılır.
yağan su nereye gider=>Bir bölümü yer altına sızar, bir bölümü akarsulara karışır, bir bölümü buharlaşır.

#fotosentez
nedir=>Bitkilerin, alglerin ve bazı bakterilerin ışık enerjisiyle besin üretmesidir.
ne alır ne verir=>Bitkiler karbondioksit ve su kullanır, glikoz üretir ve oksijen verir.
nerede olur=>Fotosentez bitkilerde kloroplastlarda gerçekleşir.
yaprak neden yeşil=>Klorofil yeşil ışığın çoğunu soğurmayıp yansıtır ve geçirir.
oksijen nereden gelir=>Açığa çıkan oksijen suyun parçalanmasından gelir.
hızını ne etkiler=>Işık, karbondioksit miktarı, sıcaklık ve su hızını etkiler.
gece olur mu=>Işık olmayınca fotosentez sürmez; bitkinin solunumu ise gece de devam eder.

#kaktüs|kaktüsler
nedir|nasıl bir bitki=>Kaktüs, kurak yerlere uyum sağlamış, su depolayan bir bitkidir.
dikenleri aslında ne=>Dikenleri değişime uğramış yapraklardır.
suyu nerede depolar=>Suyu kalın gövdesinde depolar.
fotosentezi neresi yapar=>Yeşil gövdesi fotosentez yapar.
gözenekleri ne zaman açar=>Çoğu kaktüs su kaybını azaltmak için gözeneklerini gece açar.
kökleri nasıl=>Birçoğunun yüzeye yakın ve yayvan kökleri yağmur suyunu hızla alır.

#malazgirt savaşı|malazgirt
nedir|ne oldu=>1071’de Büyük Selçuklu Devleti ile Bizans arasında yapılan meydan savaşı. Selçuklular kazandı.
ne zaman|hangi yıl|kaçta oldu=>Savaş 26 Ağustos 1071 tarihinde yapıldı.
kim kazandı|komutanı kim=>Savaşı Sultan Alp Arslan komutasındaki Selçuklu ordusu kazandı.
kime karşı yapıldı|rakip kimdi=>Selçuklular, İmparator Romen Diyojen komutasındaki Bizans ordusuyla savaştı.
sonucu ne|önemi nedir=>Anadolu’nun kapıları Türklere açıldı ve Türklerin Anadolu’ya yerleşmesi hızlandı.
nerede yapıldı=>Bugün Muş iline bağlı olan Malazgirt yakınlarında yapıldı.

#istanbul’un fethi|istanbul fethi
nedir|ne oldu=>Osmanlı ordusunun Bizans’ın başkenti İstanbul’u almasıdır.
ne zaman|hangi yıl=>İstanbul 29 Mayıs 1453 tarihinde fethedildi.
kim fethetti|padişah kimdi=>Şehri Sultan II. Mehmet fethetti. Bu yüzden ona Fatih unvanı verildi.
sonucu ne|önemi nedir=>Bizans İmparatorluğu sona erdi ve İstanbul Osmanlı Devleti’nin başkenti oldu.
çağ açısından önemi ne|hangi çağ bitti=>Genellikle Orta Çağ’ın sonu, Yeni Çağ’ın başlangıcı kabul edilir.
gemiler neden karadan yürütüldü=>Haliç’in girişi zincirle kapalı olduğu için gemiler karadan Haliç’e indirildi.

#osmanlı devleti|osmanlı imparatorluğu
nedir=>Anadolu’da kurulup üç kıtaya yayılan bir Türk devletidir.
ne zaman kuruldu|kuruluş tarihi=>Devletin kuruluş yılı genellikle 1299 kabul edilir.
kurucusu kim|kim kurdu=>Devleti Osman Bey kurdu. Devlet adını da ondan alır.
nerede kuruldu=>Devlet, Söğüt ve Domaniç çevresinde kuruldu.
ne zaman yıkıldı|nasıl sona erdi=>1922’de saltanatın kaldırılmasıyla Osmanlı Devleti resmen sona erdi.
en uzun tahtta kalan padişah kim=>En uzun süre tahtta kalan padişah Kanuni Sultan Süleyman’dır.

#kurtuluş savaşı|milli mücadele
nedir|ne oldu=>Türk milletinin işgalci güçlere karşı verdiği bağımsızlık mücadelesidir.
ne zaman başladı=>Mücadelenin başlangıcı olarak genellikle 19 Mayıs 1919 kabul edilir.
lideri kim|kim önderlik etti=>Mücadeleye Mustafa Kemal Paşa önderlik etti.
hangi antlaşmayla bitti|sonucu ne=>Mücadele zaferle sonuçlandı ve 1923’te Lozan Barış Antlaşması imzalandı.
hangi cephelerde savaşıldı=>Doğu, Güney ve Batı cephelerinde savaşıldı.
neden başladı=>Mondros Ateşkesi’nden sonra yurdun işgal edilmeye başlanması mücadeleyi başlattı.

#lozan barış antlaşması|lozan antlaşması|lozan
nedir=>Yeni Türk devletinin bağımsızlığını ve sınırlarını uluslararası alanda tanıtan barış antlaşmasıdır.
ne zaman imzalandı=>Antlaşma 24 Temmuz 1923 tarihinde imzalandı.
nerede imzalandı=>Antlaşma İsviçre’nin Lozan şehrinde imzalandı.
türkiyeyi kim temsil etti|başdelege kimdi=>Türk heyetine İsmet Paşa başkanlık etti.
kapitülasyonlar ne oldu=>Kapitülasyonlar bu antlaşmayla tamamen kaldırıldı.

#cumhuriyetin ilanı
nedir|ne oldu=>Türkiye’nin yönetim biçiminin cumhuriyet olarak açıklanmasıdır.
ne zaman|hangi tarih=>Cumhuriyet 29 Ekim 1923 tarihinde ilan edildi.
ilk cumhurbaşkanı kim=>İlk cumhurbaşkanı Mustafa Kemal Atatürk’tür.
ilk başbakan kim=>Cumhuriyetin ilk başbakanı İsmet İnönü’dür.
kim ilan etti|nerede ilan edildi=>Cumhuriyet, Ankara’da Türkiye Büyük Millet Meclisi tarafından ilan edildi.

#tbmm’nin açılışı|türkiye büyük millet meclisi
nedir=>Milletin egemenliğini temsil eden yasama organıdır.
ne zaman açıldı=>Meclis 23 Nisan 1920 tarihinde açıldı.
nerede açıldı=>Meclis Ankara’da açıldı.
ilk başkanı kim=>Meclisin ilk başkanı Mustafa Kemal Paşa’dır.
açıldığı gün hangi bayram oldu=>23 Nisan, Ulusal Egemenlik ve Çocuk Bayramı olarak kutlanır.

#çanakkale savaşı|çanakkale cephesi
nedir|ne oldu=>Birinci Dünya Savaşı’nda İtilaf Devletleri’nin Boğazları geçme girişimine karşı verilen savunmadır.
ne zaman=>Savaş 1915 yılında başladı ve Ocak 1916’da sona erdi.
kim kazandı|sonucu ne=>Osmanlı ordusu kazandı. İtilaf güçleri geri çekilmek zorunda kaldı.
deniz zaferi ne zaman=>Çanakkale Deniz Zaferi 18 Mart 1915’te kazanıldı.
neden yapıldı|amaç neydi=>İtilaf Devletleri İstanbul’u almak ve Rusya’ya yardım ulaştırmak istiyordu.
mustafa kemal nerede savaştı=>Mustafa Kemal, Anafartalar ve Conkbayırı savunmalarıyla öne çıktı.

#birinci dünya savaşı|1. dünya savaşı
nedir=>İtilaf ve İttifak blokları arasında yapılan dünya çapında bir savaştır.
ne zaman=>Savaş 1914 ile 1918 yılları arasında sürdü.
neden çıktı=>Sömürge yarışı, silahlanma ve bloklaşma savaşa yol açtı.
başlatan olay ne|kıvılcım neydi=>Avusturya-Macaristan veliahdının 1914’te Saraybosna’da öldürülmesi savaşı başlattı.
kim kazandı=>Savaşı İtilaf Devletleri kazandı.
osmanlı hangi taraftaydı=>Osmanlı Devleti, Almanya’nın yanında İttifak bloğunda savaştı.

#ikinci dünya savaşı|2. dünya savaşı
nedir=>Müttefik ve Mihver devletleri arasında yapılan, tarihin en yıkıcı savaşıdır.
ne zaman=>Savaş 1939 ile 1945 yılları arasında sürdü.
nasıl başladı=>Almanya’nın 1 Eylül 1939’da Polonya’ya saldırmasıyla başladı.
kim kazandı=>Savaşı Müttefik Devletler kazandı.
türkiye savaşa girdi mi=>Türkiye savaşın büyük bölümünde tarafsız kaldı ve fiilen çatışmaya girmedi.
atom bombası nereye atıldı=>ABD, 1945’te Japonya’nın Hiroşima ve Nagazaki şehirlerine atom bombası attı.

#fransız ihtilali|fransız devrimi
nedir=>Fransa’da mutlak monarşiye karşı gerçekleşen büyük halk hareketidir.
ne zaman=>İhtilal 1789 yılında başladı.
neden çıktı=>Ekonomik sıkıntılar, ağır vergiler ve sınıflar arası eşitsizlik etkili oldu.
hangi fikirler yayıldı=>Özgürlük, eşitlik, adalet ve milliyetçilik düşünceleri yayıldı.
osmanlıyı nasıl etkiledi=>Milliyetçilik akımı, Osmanlı’daki farklı halkların isyanlarını artırdı.
bastille baskını ne zaman=>Bastille Hapishanesi 14 Temmuz 1789’da basıldı.

#coğrafi keşifler
nedir=>Avrupalıların 15. ve 16. yüzyıllarda yeni yollar ve kıtalar bulmasıdır.
neden yapıldı=>Avrupalılar Doğu’nun zenginliklerine yeni yollardan ulaşmak istiyordu.
amerikayı kim keşfetti=>Kristof Kolomb 1492’de Amerika kıtasına ulaştı.
ümit burnunu kim geçti=>Ümit Burnu’nu 1488’de ilk kez Bartolomeu Dias dolaştı.
hindistana deniz yolunu kim buldu=>Vasco da Gama 1498’de deniz yoluyla Hindistan’a ulaştı.
ilk dünya turunu kim yaptı=>Macellan’ın başlattığı sefer, onun ölümünden sonra 1522’de tamamlandı.
sonuçları ne=>Yeni sömürgeler kuruldu ve İpek ile Baharat yollarının önemi azaldı.

#rönesans
nedir=>Avrupa’da bilim ve sanatta yaşanan yeniden doğuş dönemidir.
nerede başladı=>Rönesans İtalya’da başladı.
ne zaman=>Genellikle 14. ve 16. yüzyıllar arasındaki dönem olarak kabul edilir.
temel düşüncesi ne=>İnsanı merkeze alan hümanizm düşüncesi öne çıktı.
önemli sanatçıları kim=>Leonardo da Vinci, Michelangelo ve Raffaello en bilinen sanatçılardır.

#reform hareketleri
nedir=>16. yüzyılda Katolik Kilisesi’ne karşı başlayan dinde yenilik hareketidir.
kim başlattı=>Hareketi Almanya’da Martin Luther 1517’de başlattı.
neden çıktı=>Kilisenin zenginleşmesi ve para karşılığı günah bağışlaması tepki çekti.
sonucu ne=>Protestanlık doğdu ve Kilise’nin gücü zayıfladı.
nerede başladı=>Reform hareketleri Almanya’da başladı.

#sanayi devrimi|sanayi inkılabı
nedir=>El üretiminden makineli fabrika üretimine geçiştir.
nerede başladı=>Sanayi Devrimi İngiltere’de başladı.
ne zaman=>18. yüzyılın ikinci yarısında başladı.
hangi buluş etkili oldu=>Buhar makinesinin geliştirilmesi en önemli adımlardan biridir.
sonuçları ne=>Üretim arttı, şehirler büyüdü ve ham madde ile pazar arayışı hızlandı.

#tanzimat fermanı|gülhane hattı hümayunu
nedir=>Osmanlı’da hukuk ve yönetim alanında yenilikler başlatan fermandır.
ne zaman ilan edildi=>Ferman 3 Kasım 1839’da ilan edildi.
hangi padişah döneminde=>Sultan Abdülmecit döneminde ilan edildi.
kim okudu=>Fermanı Mustafa Reşit Paşa Gülhane Parkı’nda okudu.
ne getirdi=>Can, mal ve namus güvenliği ile vergide ve askerlikte düzen vadetti.

#kavimler göçü
nedir=>Hunların batıya ilerlemesiyle başlayan büyük halk göçleridir.
ne zaman=>Göç genellikle 375 yılında başladı kabul edilir.
neden oldu=>Hunların baskısı, Germen kavimlerini batıya itti.
sonucu ne=>Roma İmparatorluğu 395’te ikiye ayrıldı ve 476’da Batı Roma yıkıldı.
avrupaya etkisi ne=>Avrupa’da yeni devletler kuruldu ve feodalite zamanla ortaya çıktı.

#göktürkler|göktürk devleti|köktürk devleti
nedir=>Orta Asya’da kurulan ve Türk adını devlet adında kullanan bir devlettir.
ne zaman kuruldu=>Devlet 552 yılında kuruldu.
kurucusu kim=>Göktürk Devleti’ni Bumin Kağan kurdu.
yazıtları nedir|hangi yazıtları bıraktılar=>Orhun Yazıtları, Türk tarihinin ve dilinin önemli ilk yazılı belgelerindendir.
hangi alfabeyi kullandı=>Göktürkler kendilerine ait Göktürk alfabesini kullandı.

#orhun yazıtları|göktürk kitabeleri|orhun abideleri
nedir=>İkinci Göktürk Devleti döneminde dikilen Türkçe taş yazıtlardır.
nerede=>Moğolistan’dadır. Bilge Kağan ve Kül Tigin yazıtları Orhun Vadisi’nde, Tonyukuk yazıtı daha doğudadır.
kimler adına dikildi=>En bilinen yazıtlar Bilge Kağan, Kül Tigin ve Tonyukuk adına dikildi.
kim çözdü|kim okudu=>Yazıtları 1893’te Danimarkalı bilgin Vilhelm Thomsen çözdü.
önemi ne=>Türk adının geçtiği en önemli ilk Türkçe metinler arasındadır.

#büyük selçuklu devleti|büyük selçuklu
nedir=>Oğuzların Kınık boyundan gelen hanedanın kurduğu Türk devletidir.
kurucusu kim=>Devletin kurucusu Tuğrul Bey’dir.
hangi savaşla kuruldu=>1040 Dandanakan Savaşı’ndan sonra devlet resmen kurulmuş sayılır.
en parlak dönemi ne zaman=>En parlak dönem Sultan Melikşah zamanıdır.
ünlü veziri kim=>Devletin en ünlü veziri Nizamülmülk’tür.

#türkiyenin coğrafi konumu|türkiyenin konumu
nedir=>Türkiye, Asya ile Avrupa arasında köprü konumunda bir ülkedir.
hangi enlemler arasında=>Yaklaşık 36 ve 42 derece kuzey enlemleri arasındadır.
hangi boylamlar arasında=>Yaklaşık 26 ve 45 derece doğu boylamları arasındadır.
kaç coğrafi bölgesi var=>Türkiye’nin yedi coğrafi bölgesi vardır.
kaç ili var=>Türkiye’de 81 il vardır.
komşuları hangileri=>Yunanistan, Bulgaristan, Gürcistan, Ermenistan, Azerbaycan, İran, Irak ve Suriye’dir.

#ağrı dağı
nedir=>Türkiye’nin en yüksek dağıdır ve volkanik bir dağdır.
yüksekliği ne|kaç metre=>Yüksekliği yaklaşık 5.137 metredir.
nerede=>Doğu Anadolu’da, İran ve Ermenistan sınırlarına yakın yerdedir.
nasıl oluştu=>Volkanik patlamalarla çıkan malzemenin birikmesiyle oluştu.
küçük ağrı nedir=>Büyük Ağrı’nın yanında yer alan daha alçak volkan konisidir.

#kızılırmak
nedir=>Türkiye topraklarından doğup denize dökülen en uzun akarsudur.
nerede doğar=>Sivas’ın doğusundaki Kızıldağ çevresinden doğar.
nereye dökülür=>Bafra Ovası’ndan geçerek Karadeniz’e dökülür.
deltası hangi ova=>Irmağın döküldüğü yerde Bafra Deltası oluşmuştur.
neden adı kızıl=>Geçtiği yerlerden aşındırdığı kırmızımsı toprak suya renk verir.

#van gölü
nedir=>Türkiye’nin en büyük gölüdür.
nerede=>Doğu Anadolu Bölgesi’nde, Van ve Bitlis illeri arasındadır.
suyu nasıl|tatlı mı=>Suyu sodalı ve tuzludur.
nasıl oluştu=>Çukurluğun önü Nemrut Dağı’nın lavlarıyla kapanınca oluşmuş bir set gölüdür.
hangi balık yaşar=>Gölde inci kefali adlı balık yaşar.

#akdeniz iklimi
nedir=>Yazları sıcak ve kurak, kışları ılık ve yağışlı geçen iklim tipidir.
bitki örtüsü ne=>Doğal bitki örtüsü makidir.
nerede görülür=>Akdeniz çevresinde, Türkiye’de Akdeniz ve Ege kıyılarında görülür.
en çok yağış ne zaman=>En fazla yağış kış mevsiminde düşer.
maki nedir=>Kuraklığa dayanıklı, her zaman yeşil kalan kısa boylu çalılardır.

#karadeniz iklimi
nedir=>Her mevsimi yağışlı, yazları serin ve kışları ılık olan iklimdir.
neden çok yağışlı=>Denizden gelen nemli hava, kıyıya paralel dağlarda yükselip yağış bırakır.
bitki örtüsü ne=>Doğal bitki örtüsü ormandır.
en çok yağış alan il hangisi=>Türkiye’nin en çok yağış alan illerinden biri Rize’dir.
hangi ürünler yetişir=>Çay, fındık ve mısır bu iklimde yaygın olarak yetiştirilir.

#karasal iklim
nedir=>Yazları genellikle sıcak ve kurak, kışları soğuk ve karlı geçen iklimdir.
bitki örtüsü ne=>Bitki örtüsü çoğunlukla bozkırdır; Erzurum ve Kars’ın yüksek yerlerinde çayırlar görülür.
nerede görülür=>Türkiye’de İç, Doğu ve Güneydoğu Anadolu’da yaygındır.
neden sıcaklık farkı büyük=>Denizden uzaklık ve nem azlığı gece gündüz ile yaz kış farkını büyütür.
bozkır nedir=>İlkbaharda yeşerip yazın kuruyan ot topluluğudur.

#ekvator
nedir=>Dünya’yı Kuzey ve Güney yarım küreye ayıran en uzun paraleldir.
kaç derece|enlemi kaç=>Ekvatorun enlemi 0 derecedir.
gece gündüz süresi nasıl=>Ekvatorda gece ve gündüz yıl boyunca yaklaşık eşittir.
uzunluğu ne kadar=>Ekvatorun uzunluğu yaklaşık 40.075 kilometredir.
iklimi nasıl=>Ekvator çevresinde yıl boyunca sıcak ve bol yağışlı iklim görülür.

#meridyen|boylam
nedir=>Kutupları birleştiren hayali yarım dairelere meridyen denir.
başlangıç meridyeni nerede=>Başlangıç meridyeni İngiltere’de Greenwich’ten geçer.
kaç tane=>Birer derece aralıkla toplam 360 meridyen vardır.
iki meridyen arası zaman farkı ne=>Ardışık iki meridyen arasında 4 dakikalık yerel saat farkı vardır.
paralelden farkı ne=>Meridyenler kutuplarda birleşir, paraleller ise ekvatora paraleldir.

#amazon nehri
nedir=>Güney Amerika’da akan, su miktarı bakımından dünyanın en büyük nehridir.
nereye dökülür=>Atlas Okyanusu’na dökülür.
nerede doğar=>Kaynağını Peru’daki And Dağları’ndan alır.
çevresinde ne var=>Havzasında dünyanın en geniş tropikal yağmur ormanı bulunur.
önemi ne=>Havzasındaki yağmur ormanı çok sayıda bitki ve hayvan türüne ev sahipliği yapar.

#istanbul boğazı
nedir=>İstanbul’da Asya ile Avrupa’yı birbirinden ayıran su yoludur.
hangi denizleri bağlar=>Karadeniz’i Marmara Denizi’ne bağlar.
nasıl oluştu=>Eski bir akarsu vadisinin deniz suları altında kalmasıyla oluştu.
kıyı tipi ne|ne tür boğaz=>Vadinin sular altında kalmasıyla oluşan bu kıyı tipine ria denir.
ilk köprü ne zaman açıldı=>Boğaz üzerindeki ilk köprü 1973 yılında açıldı.
önemi ne=>Karadeniz’e kıyısı olan ülkelerin açık denizlere çıkış yolu üzerindedir.

#yunus emre
kimdir|kim=>13. ve 14. yüzyıllarda yaşamış, sade Türkçeyle yazan mutasavvıf halk şairidir.
hangi konuları işledi=>Allah aşkı, insan sevgisi ve hoşgörü konularını işledi.
eserleri neler=>Başlıca eserleri Divan ve Risaletü’n Nushiyye’dir.
hangi ölçüyü kullandı=>Şiirlerinde çoğunlukla hece ölçüsünü, bazen de aruzu kullandı.
önemi ne=>Halk diliyle tasavvuf şiirinin en güçlü temsilcilerinden biridir.

#mevlana|mevlana celaleddin rumi
kimdir=>13. yüzyılda Konya’da yaşamış düşünür, şair ve mutasavvıftır.
eserleri neler=>En bilinen eserleri Mesnevi ve Divan-ı Kebir’dir.
hangi dilde yazdı=>Eserlerinin çoğunu Farsça yazdı.
nerede doğdu=>Bugünkü Afganistan sınırlarındaki Belh şehrinde doğduğu genellikle kabul edilir.
öldüğü geceye ne denir=>Ölüm gecesi Şeb-i Arus, yani düğün gecesi olarak anılır.

#ömer seyfettin
kimdir=>Milli Edebiyat Dönemi’nin önde gelen hikâye yazarıdır.
eserleri neler=>Kaşağı, Forsa, Pembe İncili Kaftan ve Yüksek Ökçeler bilinen hikâyeleridir.
dil konusunda ne savundu=>Sade Türkçeyi savunan Yeni Lisan hareketinin öncülerindendir.
hangi dergide yazdı=>Yeni Lisan düşüncesi Selanik’te çıkan Genç Kalemler dergisinde yayımlandı.
hikâye türü ne=>Olay hikâyesi türünün Türk edebiyatındaki önemli temsilcisidir.

#reşat nuri güntekin|reşat nuri
kimdir=>Cumhuriyet Dönemi’nin tanınmış roman ve tiyatro yazarıdır.
en ünlü romanı ne=>En ünlü romanı Çalıkuşu’dur.
çalıkuşu kimin hikayesi=>Feride adlı genç bir öğretmenin Anadolu’daki yaşamını anlatır.
diğer eserleri neler=>Yaprak Dökümü, Acımak ve Yeşil Gece diğer önemli romanlarıdır.
yaprak dökümü neyi anlatır=>Yanlış batılılaşma yüzünden dağılan bir aileyi anlatır.

#namık kemal
kimdir=>Tanzimat Dönemi’nin vatan ve hürriyet şairi olarak bilinen yazarıdır.
eserleri neler=>Vatan yahut Silistre, İntibah ve Cezmi başlıca eserlerindendir.
ilk edebi roman hangisi=>İntibah, Türk edebiyatının ilk edebî romanı kabul edilir.
ilk tarihi roman hangisi=>Cezmi, Türk edebiyatının ilk tarihî romanı sayılır.
vatan yahut silistre türü ne=>Bu eser bir tiyatro oyunudur.

#shakespeare|william shakespeare
kimdir=>İngiliz şair ve oyun yazarıdır. 1564’te doğup 1616’da öldü.
eserleri neler=>Hamlet, Macbeth, Othello, Kral Lear ve Romeo ve Juliet en bilinen oyunlarıdır.
hamlet konusu ne=>Danimarka prensi Hamlet’in babasının intikamını alma çabasını anlatır.
romeo ve juliet konusu ne=>Düşman iki ailenin çocuklarının aşkını ve acı sonunu anlatır.
nerede doğdu=>İngiltere’de Stratford-upon-Avon kasabasında doğdu.

#roman türü
nedir|roman ne demek=>Olayları geniş bir zaman ve yer içinde anlatan uzun kurgu yazı türüdür.
hikayeden farkı ne=>Roman daha uzundur ve daha çok kişi ile olay içerir.
unsurları neler=>Olay, kişi, yer ve zaman temel unsurlardır.
ilk türk romanı hangisi=>Şemsettin Sami’nin Taaşşuk-ı Talat ve Fitnat adlı eseri ilk yerli roman kabul edilir.
dünyada ilk modern roman hangisi=>Cervantes’in Don Kişot’u genellikle ilk modern roman kabul edilir.

#masal türü
nedir|masal ne demek=>Olağanüstü kişi ve olaylarla kurulan, ağızdan ağıza aktarılan anlatıdır.
destandan farkı ne=>Masal hayal ürünüdür, destan ise tarihî izler taşıyan uzun bir anlatıdır.
nasıl başlar=>Genellikle tekerleme denilen kalıplaşmış sözlerle başlar.
yer ve zaman nasıl=>Yer ve zaman belirsizdir.
sonu nasıl biter=>Çoğunlukla iyiler kazanır ve kötüler cezalandırılır.

#teşbih|benzetme sanatı
nedir|ne demek=>Aralarında ortak özellik bulunan iki şeyden zayıf olanı güçlü olana benzetmektir.
örnek ver=>Aslan gibi güçlü adam sözünde kişi aslana benzetilmiştir.
ögeleri neler=>Benzeyen, benzetilen, benzetme yönü ve benzetme edatıdır.
teşbihi beliğ nedir=>Yalnız benzeyen ve benzetilenle yapılan benzetmedir.
istiareden farkı ne=>Teşbihte iki temel öge bulunur, istiarede yalnız biri söylenir.

#kişileştirme|teşhis sanatı
nedir|ne demek=>İnsana özgü özellikleri insan dışındaki varlıklara vermektir.
örnek ver=>Rüzgâr kapıda ağladı cümlesinde rüzgâra insan özelliği verilmiştir.
intaktan farkı ne=>Kişileştirmede özellik verilir, intakta ise varlık konuşturulur.
intak nedir=>İnsan olmayan varlıkları konuşturma sanatıdır.
en çok hangi türde görülür=>Fabllarda kişileştirme ve konuşturma sık kullanılır.

#mübalağa|abartma sanatı
nedir|ne demek=>Bir durumu olduğundan çok büyük ya da küçük gösterme sanatıdır.
örnek ver=>Ağlamaktan gözyaşı sel oldu cümlesinde abartma vardır.
neden kullanılır=>Anlatıma güç ve etki kazandırmak için kullanılır.
diğer adı ne=>Bu sanata abartma da denir.
destanlarda görülür mü=>Destanlarda kahramanların gücü sıkça abartılarak anlatılır.

#fabl
nedir=>Kahramanları çoğunlukla hayvanlar olan, ders veren kısa anlatıdır.
amacı ne=>Okuyana bir ahlak dersi vermeyi amaçlar.
ünlü yazarları kim=>Ezop, La Fontaine ve Beydeba en bilinen adlardır.
hangi sanatlar kullanılır=>Kişileştirme ve konuşturma sanatları yoğun kullanılır.
bölümleri neler=>Genellikle serim, düğüm, çözüm ve ders bölümlerinden oluşur.

#sıfat|ön ad
nedir|sıfat ne demek=>İsimleri niteleyen ya da belirten sözcüklere sıfat denir.
çeşitleri neler=>Niteleme ve belirtme sıfatları olarak ikiye ayrılır.
belirtme sıfatları neler=>İşaret, sayı, belgisiz ve soru sıfatlarıdır.
zamirden farkı ne=>Sıfat bir ismin önünde bulunur, zamir ise ismin yerini tutar.
örnek ver=>Kırmızı elma tamlamasında kırmızı sözcüğü sıfattır.

#zamir|adıl
nedir|zamir ne demek=>İsmin yerini tutan sözcük ya da eklere zamir denir.
çeşitleri neler=>Kişi, işaret, belgisiz, soru ve ilgi zamirleri başlıcalarıdır.
kişi zamirleri neler=>Ben, sen, o, biz, siz ve onlar sözcükleridir.
dönüşlülük zamiri nedir=>Kendi sözcüğü ve çekimli biçimleri dönüşlülük zamiridir.
ilgi zamiri nedir=>Bir ismin yerini tutan ve bitişik yazılan ki ekidir.

#fiil|eylem
nedir|fiil ne demek=>İş, oluş ya da durum bildiren sözcüklere fiil denir.
mastar eki ne=>Fiillerin mastar biçimi mek veya mak ekiyle yapılır.
kaç grupta incelenir=>Anlamlarına göre iş, oluş ve durum fiilleri olarak ayrılır.
kip nedir=>Fiilin zaman ya da dilek anlamı veren biçimine kip denir.
haber kipleri neler=>Görülen geçmiş, öğrenilen geçmiş, şimdiki, gelecek ve geniş zamandır.

#zarf|belirteç
nedir|zarf ne demek=>Fiilleri, sıfatları ya da başka zarfları anlamca etkileyen sözcüktür.
çeşitleri neler=>Durum, zaman, yer-yön, miktar ve soru zarfları vardır.
örnek ver=>Hızlı koştu cümlesinde hızlı sözcüğü zarftır.
sıfattan farkı ne=>Sıfat ismi niteler, zarf ise çoğunlukla fiili etkiler.
durum zarfı nasıl bulunur=>Fiile nasıl sorusu sorularak bulunur.

#cümlenin ögeleri
nedir=>Cümleyi oluşturan görevli sözcük ve sözcük gruplarıdır.
temel ögeler neler=>Yüklem ve özne temel ögelerdir.
yardımcı ögeler neler=>Nesne, dolaylı tümleç ve zarf tümleci yardımcı ögelerdir.
önce hangi öge bulunur=>Önce yüklem bulunur, sonra diğer ögeler ona sorulan sorularla aranır.
özne nasıl bulunur=>Yükleme kim ya da ne soruları sorularak bulunur.
nesne nasıl bulunur=>Yükleme ne, neyi ya da kimi soruları sorulur.

#büyük ünlü uyumu
nedir=>Sözcükteki ünlülerin kalınlık ve incelik bakımından uyumlu olmasıdır.
kalın ünlüler hangileri=>A, ı, o ve u kalın ünlülerdir.
ince ünlüler hangileri=>E, i, ö ve ü ince ünlülerdir.
örnek ver=>Okullar kalın, çiçekler ince ünlülü uyumlu sözcüklerdir.
uymayan sözcük var mı=>Elma, anne ve kardeş gibi bazı Türkçe sözcükler bu kurala uymaz.

#ünsüz benzeşmesi|ünsüz sertleşmesi
nedir|ne demek=>Sert ünsüzle biten sözcüğe gelen ekin sert ünsüzle başlamasıdır.
sert ünsüzler hangileri=>F, s, t, k, ç, ş, h ve p sert ünsüzlerdir.
örnek ver=>Kitap sözcüğüne gelen da eki ta olur ve kitapta yazılır.
hangi harfler değişir=>C, d ve g ile başlayan ekler ç, t ve k ile başlar.
nasıl hatırlanır=>Fıstıkçı Şahap sözündeki ünsüzler sert ünsüzlerdir.

#ünsüz yumuşaması
nedir=>Sözcük sonundaki p, ç, t, k sesinin ünlüyle başlayan ek alınca yumuşamasıdır.
hangi harfler neye dönüşür=>P b olur, ç c olur, t d olur, k ise ğ ya da g olur.
örnek ver=>Kitap sözcüğü ek alınca kitabı biçimine girer.
özel isimlerde olur mu=>Özel isimlerde yazımda yumuşama gösterilmez.
tek heceli sözcüklerde nasıl=>Tek heceli birçok sözcükte yumuşama görülmez. Top ve saç buna örnektir.

#mimar sinan
kimdir=>16. yüzyılda yaşamış en büyük Osmanlı mimarıdır.
en önemli eserleri neler=>Şehzade, Süleymaniye ve Selimiye camileri en önemli eserlerindendir.
ustalık eserim dediği yapı hangisi=>Sinan, Edirne’deki Selimiye Camii’ni ustalık eseri saymıştır.
çıraklık eseri hangisi=>İstanbul’daki Şehzade Camii çıraklık eseri olarak bilinir.
kalfalık eseri hangisi=>Süleymaniye Camii kalfalık eseri kabul edilir.

#leonardo da vinci|da vinci
kimdir=>İtalyan Rönesansı’nın ressam, mucit ve bilim insanıdır.
en ünlü tablosu ne=>En ünlü tablosu Mona Lisa’dır.
mona lisa nerede=>Mona Lisa, Paris’teki Louvre Müzesi’nde sergilenir.
başka eserleri neler=>Son Akşam Yemeği duvar resmi de en bilinen eserlerindendir.
nerede doğdu=>İtalya’da, Vinci kasabası yakınlarında 1452’de doğdu.

#istiklal marşı
nedir=>Türkiye Cumhuriyeti’nin ulusal marşıdır.
kim yazdı|şairi kim=>Sözlerini Mehmet Akif Ersoy yazdı.
kim besteledi|bestecisi kim=>Bugünkü bestesi Osman Zeki Üngör’e aittir.
ne zaman kabul edildi=>Marşın sözleri 12 Mart 1921’de TBMM’de kabul edildi.
kaç kıta=>Marş on kıtadan oluşur. Törenlerde ilk iki kıtası söylenir.

#beethoven|ludwig van beethoven
kimdir=>Alman besteci ve piyanisttir. 1770’te doğup 1827’de öldü.
en ünlü eserleri neler=>9. Senfoni, 5. Senfoni ve Für Elise en bilinen eserlerindendir.
sağır mıydı=>İlerleyen yaşlarında işitme duyusunu büyük ölçüde kaybetti ama beste yapmayı sürdürdü.
nerede doğdu=>Almanya’nın Bonn şehrinde doğdu.
hangi dönemin bestecisi=>Klasik dönemden Romantik döneme geçişin öncüsü kabul edilir.

#futbol kuralları|ofsayt
nedir=>İki takımın topu rakip kaleye atmaya çalıştığı bir takım oyunudur.
kaç kişiyle oynanır=>Her takımda kaleci dahil sahada on bir oyuncu bulunur.
maç kaç dakika=>Maç 45 dakikalık iki devreden, toplam 90 dakikadan oluşur.
kaleci dışında el kullanılır mı=>Kaleci dışındaki oyuncular topa elle oynayamaz. Taç atışı bu kuralın dışındadır.
ofsayt nedir=>Pas anında rakip yarıda, topun ve sondan ikinci rakibin önünde olan oyuncu ofsayt konumundadır. Oyuna karışırsa ceza verilir.
penaltı kaç metreden=>Penaltı noktası kale çizgisine 11 metre uzaklıktadır.

#basketbol kuralları
nedir=>İki takımın topu potaya atarak sayı almaya çalıştığı bir oyundur.
kaç kişiyle oynanır=>Her takımda sahada beş oyuncu bulunur.
kim buldu=>Oyunu 1891’de James Naismith bulmuştur.
maç kaç dakika=>FIBA kurallarında maç 10’ar dakikalık dört periyottan oluşur.
üçlük nedir=>Üç sayı çizgisinin gerisinden atılan isabetli şut üç sayı değerindedir.

#şarj çabuk bitiyor|pil çabuk bitiyor|şarjım dayanmıyor|pil ömrü
neden bu kadar çabuk bitiyor|hemen bitiyor=>Ayarlar, Pil bölümünde en çok harcayan uygulamaya bakabilirsin. Parlak ekran da pili hızlı tüketir.
nasıl daha uzun gider|az harcasın diye=>Parlaklığı kısmak, ekran süresini kısaltmak ve pil tasarrufunu açmak işe yarar.
uygulamaları kapatmak işe yarar mı|arkadakileri sileyim mi=>Hepsini sürekli kapatmak pek gerekmez. Pil listesinde çok harcayan birini kısıtlamak daha faydalı olur.
pil tasarrufu nerede|tasarruf kipi=>Çoğu Android telefonda ekranı yukarıdan aşağı çekince çıkar. Yoksa Ayarlar, Pil bölümüne bakabilirsin.
pil bozulmuş olabilir mi|değiştirmek gerekir mi=>Aniden kapanıyor ya da arkası şişmişse kullanmayı bırakıp evdekilere söyle. Yetkili bir servise göstermek gerekir.
gece şarjda kalsa olur mu|sabaha kadar takılı dursun mu=>Yeni telefonlar dolunca şarjı kendisi yönetir. Yine de yastık ya da battaniye altında şarj etme.

#telefon yavaşladı|telefon kasıyor|telefonum donuyor|telefon ağırlaştı
neden böyle oldu|sürekli takılıyor=>Dolu depolama, eski yazılım ya da arkada çalışan çok uygulama yavaşlatabilir. Önce boş yere bakmak iyi olur.
nasıl hızlandırırım|ne yapsam düzelir=>Yeniden başlatmak, kullanmadığın uygulamaları kaldırmak ve güncellemeleri yapmak çoğu zaman rahatlatır.
tamamen donarsa|hiç tepki vermiyor=>Güç tuşuna uzunca basınca çoğu telefon yeniden başlar. Bazı modellerde ses kısma tuşuyla birlikte basmak gerekir.
hızlandırıcı uygulama yükleyeyim mi|temizleyici indirsem mi=>Genelde pek gerekmez, bazıları reklamla daha da yorar. Telefonun kendi depolama araçları yeterlidir.
tek bir uygulama kasıyor|sadece oyunda takılıyor=>O uygulamayı güncelleyebilir, Ayarlar’dan önbelleğini temizleyebilirsin. Oyunsa grafik ayarını düşürmek de yardımcı olur.
sıfırlarsam düzelir mi|fabrika ayarına dönsem=>Düzeltebilir ama her şeyi siler. Önce yedek al, hesap bilgilerini bildiğinden emin ol ve bir büyüğe danış.

#depolama dolu|hafıza dolu|depolama alanı|telefonda yer yok
nasıl boşaltırım|dolu ne yapayım=>Ayarlar, Depolama’ya girip en çok yer tutana bakabilirsin. Çoğunlukla videolar ve mesaj uygulaması dosyaları olur.
neyi silsem|en çok ne yer tutuyor=>Kullanmadığın uygulamalar, eski indirilenler ve aynı videonun kopyaları iyi başlangıçtır.
silmeden nasıl yedeklerim|bulutta mı saklasam=>Fotoğrafları bulut hesabına ya da bilgisayara kopyalayabilirsin. Kopyanın açıldığını görmeden telefondan silme.
önbellek ne demek|önbelleği silsem olur mu=>Uygulamanın geçici dosyalarıdır, silmek genelde zararsızdır. Verileri temizle seçeneği ise oturumu ve kayıtları silebilir.
silince yer açılmadı|hâlâ dolu görünüyor=>Silinenler çöp kutusunda bekliyor olabilir. Galeri ve dosya uygulamasındaki çöp kutusuna bakabilirsin.
hafıza kartı takabilir miyim|sd kart olur mu=>Her telefonda kart yuvası yoktur. Kutusundan ya da model özelliklerinden kontrol edebilirsin.

#wifi bağlanmıyor|kablosuz ağ|modeme bağlanamıyorum|wifi çekmiyor
bağlanmıyor ne yapayım|neden olmuyor=>Wifi’yi kapatıp aç, telefonu yeniden başlat. Başka cihazlar da bağlanamıyorsa sorun büyük ihtimalle modemdedir.
bağlı ama internet yok|ünlem işareti çıkıyor=>Modemi fişten çekip yarım dakika sonra takmak işe yarayabilir. Bunu yapmadan evdekilere haber ver.
şifre yanlış diyor|kabul etmiyor=>Büyük küçük harfe dikkat ederek yeniden yazabilirsin. Kayıtlı ağı unut deyip baştan bağlanmak da işe yarar.
odamda çekmiyor|uzakta yavaşlıyor=>Duvarlar ve mesafe sinyali azaltır. Modemin açık, yüksek bir yerde durması genelde daha iyi olur.
yine olmazsa|hiçbiri işe yaramadı=>Evdeki bir büyükle internet sağlayıcısının destek hattını arayabilirsiniz. Sorun hat tarafında olabilir.

#mobil veri|internet paketi|internetim çabuk bitiyor|kotam bitiyor
ne yiyor bu kadar|nereye gidiyor=>Ayarlar’da veri kullanımı bölümü hangi uygulamanın ne kadar harcadığını gösterir. Genelde videolar öndedir.
nasıl az harcarım|yetmiyor bana=>Veri tasarrufunu açmak, videoları düşük kalitede izlemek ve büyük indirmeleri wifi’ye bırakmak yardımcı olur.
arka planda harcamasın|kullanmadan bitiyor=>Uygulamanın veri ayarından arka plan kullanımını kapatabilirsin. Otomatik güncellemeyi de yalnız wifi’ye alabilirsin.
açık ama çalışmıyor|sayfalar açılmıyor=>Uçak modunu açıp kapatmayı dene. Paketin bitmiş de olabilir, operatör uygulamasından bakılabilir.
sınır koyabilir miyim|uyarı versin istiyorum=>Çoğu Android telefonda veri kullanımı ayarında uyarı ve sınır belirlenebilir.

#bluetooth|kulaklık bağlanmıyor|kablosuz kulaklık|hoparlör eşleşmiyor
eşleşmiyor|telefon görmüyor=>Kulaklığı şarj edip eşleştirme kipine al, telefonda yeni cihaz ara. Çoğunda düğmeyi uzun basınca ışık yanıp söner.
bağlı ama ses gelmiyor|ses telefondan çıkıyor=>Medya sesinin açık olduğuna bak. Cihazı unut deyip yeniden eşleştirmek de çoğu zaman düzeltir.
ses kesiliyor|sürekli kopuyor=>Telefonu kulaklığa yakın tutmayı ve şarjlarını kontrol etmeyi dene. Kalabalık sinyalli yerlerde de kopabilir.
tek taraftan ses geliyor|biri çalışmıyor=>İkisini kutuya koyup kapağı kapatabilir, sonra yeniden çıkarabilirsin. Temas noktalarının temiz olması da önemli.
yüksek sesle dinlemek zararlı mı|ne kadar açsam=>Uzun süre yüksek ses işitmeye zarar verebilir. Orta seste dinleyip ara vermek iyi olur.

#ekran görüntüsü|ekran kaydı|ekran fotoğrafı
nasıl alınır|hangi tuşla=>Çoğu Android telefonda güç ve ses kısma tuşlarına aynı anda kısa basınca alınır.
nereye kaydedildi|bulamıyorum=>Galeride ekran görüntüleri adlı albüme bakabilirsin.
uzun sayfayı tek seferde|kaydırarak alınır mı=>Bazı telefonlarda görüntüyü alınca kaydırmalı yakalama seçeneği çıkar. Yoksa parça parça alabilirsin.
video olarak kaydetmek|ekranı çekeceğim=>Yukarıdan inen hızlı ayarlarda ekran kaydı düğmesi olabilir. Başkasının konuşmasını izinsiz kaydetme.
bir yerini karalamak istiyorum|kırpabilir miyim=>Galeride düzenle düğmesiyle kırpabilir, kişisel bilgilerin üstünü kapatıp öyle paylaşabilirsin.

#telefon güncellemesi|yazılım güncellemesi|sistem güncellemesi|uygulama güncelleme
yapmalı mıyım|gerekli mi=>Genelde evet, güvenlik açıklarını ve hataları giderir. Öncesinde önemli dosyalarını yedeklemek iyi olur.
ne kadar sürer|çok bekletir mi=>Telefona ve güncellemenin boyutuna göre değişir. Acil işin yokken ve şarjın yeterliyken başlatmak rahat olur.
inmiyor|yüklenmiyor=>Boş yerin, wifi bağlantın ve şarjın yeterli mi bak. Sonra telefonu yeniden başlatıp bir daha deneyebilirsin.
yarıda kapatsam olur mu|bekleyemiyorum=>Yükleme sırasında telefonu kapatmamak gerekir. İndirme aşamasındaysa genelde sonra devam eder.
nereden bakılır|yeni sürüm var mı=>Ayarlar’daki arama kutusuna güncelleme yazınca çıkar. Uygulamalar için uygulama mağazasına bakabilirsin.

#telefon ısınıyor|cihaz ısınıyor|telefonum yanıyor gibi
neden ısınıyor|çok sıcak oldu=>Oyun, uzun video, güneş ve şarjdayken kullanmak ısıtır. Biraz dinlendirmek çoğu zaman yeter.
nasıl soğutur|hemen ne yapayım=>Şarjdan çıkar, ağır uygulamaları kapat, kılıfı çıkarıp gölgeye koy. Buzdolabına koymak zarar verebilir.
tehlikeli mi|patlar mı=>Aşırı sıcak, şişme ya da yanık kokusu varsa şarjdan uzak tut ve hemen bir büyüğe söyle.
oyun oynarken oluyor|oyunda kızışıyor=>Grafik ayarını düşürüp ara vermek yardımcı olur. Oynarken şarja takmamak da iyi olur.
boşta bile sıcak|hiç kullanmıyorum ama=>Arkada bir uygulama çalışıyor olabilir, pil listesine bakabilirsin. Sürerse servise göstermek gerekir.

#telefon suya düştü|telefon ıslandı|su kaçtı telefona
ne yapayım hemen|açılır mı=>Hemen sudan çıkar, kapat ve şarja takma. Dışını kurulayıp bir büyüğe haber ver.
pirince koysam mı|fön tutsam mı=>Pirinç pek işe yaramaz, sıcak hava da zarar verebilir. Kuru, hava alan bir yerde bekletmek daha iyidir.
ne kadar beklemeliyim|ne zaman açayım=>En az bir iki gün beklemek iyi olur. İçinde nem kaldığından şüpheleniyorsan açmadan servise götür.
şarj girişi ıslak uyarısı|kablo takma diyor=>Girişin kendiliğinden kurumasını bekle, içine peçete ya da çubuk sokma.
tuzlu suya girdi|denize düşürdüm=>Tuz içeride aşınma yapabilir, vakit kaybetmeden servise götürmek iyi olur. Açmaya ve şarj etmeye çalışma.

#şifre unuttum|ekran kilidi|parolamı hatırlamıyorum|desenimi unuttum
nasıl geri alırım|giremiyorum hesaba=>Giriş ekranındaki şifremi unuttum seçeneğiyle kayıtlı e-posta ya da telefona kod gelir. Kodu kimseyle paylaşma.
ekran kilidini unuttum|telefon açılmıyor=>Deneme yaptıkça bekleme uzar. Bir büyükle üreticinin resmî desteğine bakın, sıfırlama telefondaki verileri silebilir.
güçlü şifre nasıl olur|ne koysam=>Uzun olsun, adın ya da doğum tarihin olmasın. Birkaç ilgisiz kelimeyi birleştirmek akılda kalır.
hepsine aynısını koysam|aklımda tutamıyorum=>Aynısını kullanmak riskli, biri çalınırsa hepsi açılır. Telefonun şifre yöneticisi hatırlamana yardım edebilir.
arkadaşım biliyor|birine söylemiştim=>Hemen değiştirmen iyi olur. Mümkünse iki adımlı doğrulamayı da açabilirsin.

#dolandırıcılık mesajı|şüpheli link|hesabım çalındı|tanımadığım mesaj
bu link güvenli mi|tıklayayım mı=>Tanımadığın birinden ya da acele ettiren bir mesajdan geldiyse tıklama. Emin değilsen bir büyüğe göster.
tıkladım ne olacak|yanlışlıkla açtım=>Sayfaya hiçbir bilgi yazma, kapat. Bir şey indiyse açma ve bir büyüğe haber ver.
kod istiyor|gelen kodu soruyor=>O kodu kimseye verme, arkadaşın gibi görünse bile. Arkadaşını telefonla arayıp doğrulayabilirsin.
hediye kazandın diyor|ödül çıktı yazıyor=>Katılmadığın bir çekilişten ödül çıkması büyük ihtimalle tuzaktır. Silip engelleyebilirsin.
hesabım ele geçmiş|benden mesaj gidiyor=>Girebiliyorsan şifreni değiştir ve diğer oturumları kapat. Giremiyorsan uygulamanın resmî destek yolunu kullan ve evdekilere söyle.
biri beni tehdit ediyor|fotoğrafımı yayacakmış=>Bu senin suçun değil. Cevap verme, ekran görüntüsü al ve hemen güvendiğin bir büyüğe söyle.

#bilgisayar yavaş|bilgisayar kasıyor|bilgisayar donuyor|laptop yavaşladı
neden yavaş|açılması uzun sürüyor=>Açılışta çok program başlaması ve dolu disk sık nedenlerdir. Görev yöneticisinden neyin yorduğuna bakabilirsin.
nasıl hızlandırırım|ne yapsam=>Kullanmadığın programları kaldırmak, açılış listesini sadeleştirmek ve yeniden başlatmak yardımcı olur.
dondu kaldı|fare oynamıyor=>Ctrl Shift Esc ile görev yöneticisini açmayı dene. Hiç tepki yoksa güç tuşunu basılı tutmak son çaredir, kaydedilmeyenler gider.
fan çok ses yapıyor|çok ısınıyor=>Sert ve düz bir yerde kullan, hava deliklerini kapatma. İçini açmak gerekiyorsa bir büyüğe ya da servise bırak.
virüs olabilir mi|garip reklamlar çıkıyor=>Güvenlik programıyla tam tarama yapabilirsin. Tanımadığın programı bir büyüğe gösterip kaldırmak iyi olur.

#dosya kayboldu|dosyamı bulamıyorum|ödevim silindi|yanlışlıkla sildim
geri gelir mi|kurtarabilir miyim=>Önce geri dönüşüm kutusuna ya da çöp klasörüne bak. Bulut kullanıyorsan oradaki çöpü de kontrol et.
nereye kaydettim bilmiyorum|nerede olabilir=>Dosya gezgininde adından bir parça aratabilir, İndirilenler ve Belgeler klasörlerine bakabilirsin.
kaydetmeden kapattım|yazdıklarım gitti=>Programı yeniden açınca kurtarılan sürüm çıkabilir. Bulutta yazdıysan sürüm geçmişine de bak.
bir daha olmasın|nasıl korunurum=>Sık sık Ctrl S ile kaydet ve önemli dosyanın bir kopyasını bulutta ya da flash bellekte tut.
telefonda sildim|fotoğraf gitti=>Galerinin çöp kutusu silinenleri bir süre saklayabilir. Bulut yedeğine de bakmayı unutma.

#ders programı|çalışma planı|ders çalışma düzeni
nasıl hazırlarım|nereden başlasam=>Boş saatlerini yaz, sonra zorlandığın derslere kısa ve düzenli yerler ayır. Küçük başlamak daha kolay sürdürülür.
günde kaç saat|ne kadar çalışmalı=>Herkese uyan tek bir sayı yok. Aralıksız uzun oturmak yerine molalı ve düzenli çalışmak daha verimli olur.
uyamıyorum|hep bozuluyor=>Plan fazla sıkı olabilir. Yarısına indirip boş bir telafi günü bırakmayı deneyebilirsin.
hangi derse öncelik|zor olan önce mi=>Zihnin en açık olduğu saate zor dersi koymak iyi olur. Yakın sınavı olan da öne geçebilir.
hafta sonu da çalışayım mı|tatilde ne olacak=>Kısa bir tekrar yeter, dinlenmek de planın parçası. En az bir yarım günü boş bırakabilirsin.

#ders çalışamıyorum|odaklanamıyorum|dikkatim dağılıyor|derse başlayamıyorum
bir türlü oturamıyorum|hep erteliyorum=>Sadece on dakika çalışacağım diye başlayabilirsin. Başlamak çoğu zaman en zor kısmıdır.
telefona bakıp duruyorum|elim hep gidiyor=>Telefonu başka odaya koymak en kolay çözüm. Bildirimleri kapatmak da yardımcı olur.
mola ne zaman|ne sıklıkla ara vereyim=>25 dakika çalışıp 5 dakika ara vermeyi deneyebilirsin. Sana uymazsa süreleri değiştir.
müzik açsam olur mu|sessizlik mi iyi=>Kişiden kişiye değişir. Sözlü müzik okurken dağıtabilir, sözsüz ya da sessiz ortamı deneyip karşılaştır.
çok sıkılıyorum|hiç içimden gelmiyor=>Konuyu küçük parçalara bölüp bitenin üstünü çiz. Arkadaşla soru sormaca da havayı değiştirir.
uzun süredir böyle|hiçbir şey yapasım yok=>Bu haftalardır sürüyor ve her şeyi etkiliyorsa bir büyüğe ya da okul rehberlik servisine anlatman iyi olur.

#sınav kaygısı|sınav stresi|sınavdan korkuyorum|sınavda heyecanlanıyorum
nasıl sakinleşirim|elim ayağım titriyor=>Burnundan yavaşça nefes al, daha uzun ver ve bunu birkaç kez tekrarla. Sonra bildiğin bir sorudan başla.
aklım boşalıyor|bildiğimi unutuyorum=>O soruyu işaretleyip geç, sonra dön. Diğerlerini çözerken çoğu zaman hatırlarsın.
gece uyuyamıyorum|sabaha kadar çalışsam mı=>Uykusuz kalmak hatırlamayı zorlaştırır. Akşam kısa bir tekrar yapıp yatmak daha iyi olur.
ya kötü geçerse|ailem kızacak=>Tek sınav seni anlatmaz. Kaygını bir büyüğünle ya da rehber öğretmeninle konuşmak yükü hafifletir.
sınav sabahı ne yapayım|girmeden önce=>Hafif bir şeyler ye, malzemelerini kontrol et ve erken çık. Kapıda cevap karşılaştırmak gerebilir.

#ingilizce|yabancı dil|kelime ezberlemek
nasıl öğrenirim|neyle başlasam=>Her gün kısa süre ayırmak iyi bir başlangıç. Seviyene uygun hikâye okumak ve dinlemek çok yardımcı olur.
kelimeler aklımda kalmıyor|sürekli unutuyorum=>Kelimeyi cümle içinde yaz ve aralıklarla tekrar et. Küçük kartlar bu iş için pratiktir.
konuşamıyorum|utanıyorum söylerken=>Kendi kendine günlük işlerini anlatarak başlayabilirsin. Hata yapmak öğrenmenin parçası.
dinlediğimi anlamıyorum|çok hızlı geliyor=>Kısa bir parçayı önce altyazıyla, sonra altyazısız dinle. Hızı biraz düşürmek de olur.
dil bilgisi karışıyor|zamanları ayıramıyorum=>Her zamanı kendi hayatından iki örnek cümleyle yaz. Karşılaştırmalı küçük bir tablo da yardımcı olur.

#ödev|ödevlerim birikti|proje ödevi|performans ödevi
yetişmeyecek|nasıl bitiririm=>Teslim tarihine göre sırala, en yakın olanı parçalara böl. Yetişmeyecekse öğretmenine önceden söylemek iyi olur.
konu bulamıyorum|ne seçsem=>Merak ettiğin ve kaynağına ulaşabileceğin dar bir konu seç. Üç fikir yazıp birini elemekle başlayabilirsin.
internetten aynen alsam|kopyalasam olur mu=>Aynen almak kopya sayılabilir. Okuyup kendi cümlelerinle yaz ve kaynağını belirt.
kaynak nasıl yazılır|nereden aldığımı nasıl gösteririm=>Yazar, başlık, yayın yeri ve tarihi yaz, internetse adresi ve eriştiğin günü ekle. Öğretmenin istediği biçim öncelikli.
yapmayı unuttum|getirmedim yarın ne diyeyim=>Dürüstçe söyleyip ne zaman getirebileceğini sormak en iyisi.

#not tutma|defter tutmak|özet çıkarma
nasıl tutmalıyım|her şeyi yazayım mı=>Her cümleyi değil ana fikri, örneği ve öğretmenin vurguladığını yaz.
yetişemiyorum|hoca çok hızlı=>Kısaltma kullan, boşluk bırak ve teneffüste arkadaşınla tamamla.
dersten sonra ne yapayım|bakmıyorum bir daha=>Aynı gün beş dakika göz atıp üç maddelik bir özet yazmak hatırlamayı artırır.
renkli kalem şart mı|süslemeli miyim=>Şart değil. Bir iki renk başlık ve önemli yerleri bulmayı kolaylaştırır.
derse gelemedim|eksikleri nasıl tamamlarım=>Bir arkadaşından not iste, anlamadığın yeri öğretmenine sor.

#sunum|sınıfta anlatmak|tahtaya çıkmak
nasıl hazırlanırım|ne koyayım içine=>Giriş, iki üç ana nokta ve kısa bir sonuç yeter. Her sayfaya az yazı koymak iyi olur.
çok heyecanlanıyorum|sesim titriyor=>İlk iki cümleni iyi prova et ve yavaş konuş. Bir arkadaş yüzüne bakarak anlatmak rahatlatır.
ne kadar sürmeli|uzun olur mu=>Öğretmenin verdiği süreye uy. Saat tutarak bir iki prova yaparsan uzunluğu görürsün.
soru sorarlarsa|cevabını bilmezsem=>Bilmiyorum, bakıp söyleyeyim demek gayet normal. Uydurmaktan iyidir.
ezberlesem mi|kâğıttan okusam mı=>Ezber yerine anahtar kelimelerden oluşan küçük bir kart kullanmak daha doğal olur.

#okulda arkadaş|yeni okul|arkadaş edinemiyorum|arkadaşımla küstük
nasıl tanışırım|kimseyi tanımıyorum=>Yanındakine dersle ilgili küçük bir soru sorabilirsin. Bir kulübe ya da takıma katılmak da işi kolaylaştırır.
konuşacak şey bulamıyorum|ne desem=>Açık uçlu sorular sor, örneğin boş zamanında ne yaptığını. Dinlemek de sohbetin yarısı.
kavga ettik|barışmak istiyorum=>İkiniz sakinleşince yüz yüze konuşabilirsin. Suçlamak yerine ne hissettiğini söylemek iyi olur.
dışlanıyorum|beni aralarına almıyorlar=>Bu üzücü, senin değerini göstermez. Güvendiğin bir büyüğe ya da rehber öğretmene anlatman iyi olur.
biri sürekli uğraşıyor|zorbalık yapıyorlar=>Bunu tek başına taşımak zorunda değilsin. Ne olduğunu not et ve öğretmenine ya da ailene hemen söyle.

#öğretmenle konuşmak|hocaya soru sormak|not itirazı
sormaya çekiniyorum|nasıl derim=>Ders sonunda hocam şurayı anlamadım, bir daha bakabilir miyiz diyebilirsin.
notum yanlış gibi|az vermiş=>Kâğıdını görmek istediğini kibarca söyle. Hata olduğunu düşünürsen okulun itiraz süresini müdür yardımcısından öğren.
mesaj atsam ne yazarım|akşam yazılır mı=>Selam verip adını, sınıfını ve sorunu kısaca yaz. Uygun saatte göndermek iyi olur.
bana kızgın sanki|arayı nasıl düzeltirim=>Sakin bir anda açıkça sorabilir, hatan varsa özür dileyebilirsin.
rehberliğe gidilir mi|kiminle konuşsam=>Evet, ders, kaygı ya da arkadaş konusu için gidilebilir. Teneffüste uğrayıp randevu isteyebilirsin.

#sabah uyanamıyorum|okula geç kalıyorum|alarmı duymuyorum
nasıl kalkacağım|alarmı kapatıp uyuyorum=>Alarmı yataktan uzağa koy ve perdeyi açıp ışık al. Hep aynı saatte kalkmak zamanla kolaylaştırır.
erken yatamıyorum|gece uykum gelmiyor=>Yatmadan önce ekranı bırakmak ve her gün benzer saatte yatmak yardımcı olabilir.
hafta sonu öğlene kadar uyusam|telafi olur mu=>Çok geç kalkmak düzeni kaydırır. Hafta içinden en fazla biraz geç kalkmak daha iyidir.
sabah çok acele oluyor|hiç vaktim yok=>Çantanı ve kıyafetini akşamdan hazırlamak sabahı rahatlatır.
uyusam da yorgunum|hep uykum var=>Uzun süredir böyleyse evdekilere söyle ve bir doktora görünün.

#düşük not|sınavım kötü geçti|zayıf aldım|karnem kötü
çok üzgünüm|moralim bozuk=>Üzülmen normal. Tek bir not seni anlatmaz, biraz dinlenip sonra kâğıda birlikte bakabiliriz.
aileme nasıl söylerim|kızacaklar=>Saklamadan, sakin bir anda söyle ve ne yapmayı düşündüğünü de anlat.
nasıl yükseltirim|düzelir mi=>Yanlışlarını konu konu ayır ve en çok puan kaybettiğin yerden başla.
herkes iyi almış|ben aptal mıyım=>Hayır. Herkesin öğrenme hızı ve zorlandığı konu farklı, kendini geçen haftanla kıyasla.
sınıfta kalır mıyım|ortalama yeter mi=>Bu, notların tamamına ve okulun kurallarına bağlı. Rehberlik servisine sorarsan net bilgi alırsın.

#resim çizmek|karakalem|çizim yapmak
nasıl başlarım|hiç bilmiyorum=>Kalem ve boş kâğıt yeter. Evdeki basit eşyalara bakarak daire, kutu gibi şekillerle başlayabilirsin.
kötü oluyor|benzetemiyorum=>Kafandakini değil gördüğünü çizmeye çalış ve sık sık karşılaştır. Eski çizimlerini sakla, gelişimi görürsün.
el çizemiyorum|yüz nasıl yapılır=>Önce büyük şekilleri hafifçe yerleştir, ayrıntıyı sona bırak. Kendi elin iyi bir modeldir.
gölgeyi nasıl veririm|düz duruyor=>Işığın nereden geldiğine karar ver, karşı tarafı kademeli koyulaştır. Cismin altına gölge de ekle.
malzeme pahalı mı|ne almalıyım=>Başlamak için normal bir kurşun kalem ve silgi yeter. Devam etmek istersen farklı sertlikte kalemler ekleyebilirsin.

#gitar|bağlama öğrenmek|piyano|flüt
nasıl öğrenirim|kendim yapabilir miyim=>Temel duruşla ve birkaç basit sesle başlayabilirsin. Videolar yardımcı olur, bir öğretmen yanlışları erken yakalar.
parmaklarım acıyor|uçları sızlıyor=>Telli çalgıda başta normaldir, kısa çalışıp ara ver. Yara ya da uyuşma olursa dinlen.
ne kadar çalışmalı|her gün mü=>Haftada bir uzun çalışmak yerine her gün on beş yirmi dakika daha iyi sonuç verir.
akort nasıl yapılır|sesi bozuk çıkıyor=>Telli çalgılarda akort uygulaması ya da cihazı kullanabilirsin. Teli yavaş sık, koparsa yüzüne gelmesin.
ritim tutturamıyorum|hızlanıyorum=>Metronomla yavaş başla, temiz çalınca hızı biraz artır.

#minecraft
ilk gece ne yapayım|hava kararıyor=>Ağaç kes, çalışma masası ve alet yap, sonra kapalı bir sığınak kur. Meşale ışığı canavar çıkmasını azaltır.
elmas nerede|bulamıyorum=>Derinlerde, dünyanın alt katmanlarında aranır. Demir kazmayla git, lava için yanında su kovası taşı.
ne yapsam sıkıldım|amaç kalmadı=>Bir köy kurmayı, büyük bir çiftlik yapmayı ya da uzak yerleri keşfetmeyi deneyebilirsin.
ev fikri|güzel nasıl yaparım=>Düz duvar yerine köşelere kütük koy, çatıyı taşır ve iki üç uyumlu blok kullan.
arkadaşla nasıl oynarım|aynı dünyaya girelim=>Aynı sürümde olmanız gerekir, aynı ağdaysanız dünyayı ağa açabilirsiniz. Tanımadığın sunuculara bilgi verme.
eklenti indirmek güvenli mi|mod nasıl kurulur=>Yalnız bilinen kaynaklardan indir ve oyun sürümüne uyduğuna bak. Önce dünyanın yedeğini al, bir büyüğe de danış.

#satranç
nasıl öğrenirim|taşlar nasıl gidiyor=>Önce taşların hareketini, sonra şah, mat ve rok kuralını öğren. Basit bir bilgisayar rakibiyle deneyebilirsin.
açılışta ne oynamalı|ilk hamle=>Merkeze bir piyon sür, at ve filleri çıkar, sonra rokla şahını güvene al.
hep yeniliyorum|nasıl gelişirim=>Hamleden önce rakibin neyi tehdit ettiğine bak. Oyun bitince kaybettiğin anı bulup incele.
vezir erken çıkar mı|hemen saldırsam=>Erken çıkan vezir kovalanıp zaman kaybettirir. Önce diğer taşlarını geliştirmek daha iyi.
pat ne demek|neden berabere oldu=>Sırası gelen oyuncunun şahı tehdit altında değil ama kurallı hamlesi yoksa pat olur, oyun berabere biter.

#fotoğraf çekmek|fotoğrafçılık
nasıl güzel çekerim|hep kötü çıkıyor=>Merceği sil, ışığı arkana ya da yana al ve telefonu sabit tut.
gece bulanık çıkıyor|karanlıkta net değil=>Telefonu bir yere dayayıp gece kipini dene. Az ışıkta el titremesi daha çok belli olur.
nereye koymalıyım konuyu|ortada mı dursun=>Izgarayı açıp konuyu çizgilerin kesiştiği yere koymayı dene. Bazen tam orta da güzel durur.
yakın çekim|küçük şeyler netleşmiyor=>Biraz uzaklaşıp ekranda konuya dokunarak netle. Yaklaştırmayı sonra kırparak da yapabilirsin.
arkadaşımı paylaşabilir miyim|izinsiz koysam=>Paylaşmadan önce ona sormak iyi olur. İstemiyorsa koyma.

#kitap okumak|kitap öner|roman
ne okusam|bana bir şey seç=>Sevdiğin bir film ya da oyunun türünden başlayabilirsin. Kütüphanecine ya da öğretmenine ilgini anlatman da iyi olur.
okuyamıyorum sıkılıyorum|yarıda bırakıyorum=>İnce bir kitapla ve günde birkaç sayfayla başla. Sana göre değilse bırakıp başkasını seçmek serbest.
okuduğumu anlamıyorum|aklım başka yere gidiyor=>Her bölüm sonunda ne olduğunu tek cümleyle söylemeyi dene. Sessiz bir yer de yardımcı olur.
kitap almadan nasıl|param yok=>Okul ya da halk kütüphanesinden ödünç alabilir, arkadaşlarınla değiş tokuş yapabilirsin.
ne zaman okuyayım|vakit bulamıyorum=>Yatmadan önce ya da yolda on dakika ayırabilirsin. Kitabı çantanda taşımak işe yarar.

#film seçme|film izleyelim|dizi izlemek
ne izlesek|karar veremiyoruz=>Önce tür ve süre seçin, herkes bir aday söylesin, sonra oylayın.
ailece izlenecek|küçük kardeş de var=>Yaş işaretine bakıp en küçüğe uygun olanı seçmek iyi olur.
korkunç mu|yaşıma uygun mu=>Afişteki ya da platformdaki yaş ve içerik işaretlerine bakabilirsin. Emin değilsen bir büyüğe sor.
bir bölüm daha diyorum|kendimi durduramıyorum=>Başlamadan bölüm sayısını belirle ve otomatik oynatmayı kapat.
altyazılı mı dublaj mı|hangisi iyi=>Zevke bağlı. Dil geliştirmek istiyorsan altyazılı izlemek yardımcı olabilir.

#origami|kâğıt katlama|el işi
kolay ne yapılır|ilk ne denesem=>Kayık, uçak ya da kurbağa iyi başlangıçtır. Kare kâğıt kullanmak çoğu modelde işi kolaylaştırır.
tutmuyor bozuluyor|kenarlar kayıyor=>Her katı tırnağınla iyice bastır ve köşeleri tam üst üste getir.
kare kâğıdım yok|nasıl kare yaparım=>Dikdörtgen kâğıdın bir köşesini karşı kenara katla, artan şeridi ayır. Elle de dikkatlice yırtabilirsin.
ne işe yarar bunlar|nerede kullanırım=>Kitap ayracı, hediye süsü ya da oda süsü yapabilirsin.
yapıştırıcı gerekir mi|kesmek lazım mı=>Klasik origamide genelde gerekmez. Başka el işinde maket bıçağı kullanacaksan bir büyükle yap.

#bulmaca|sudoku|yapboz|zeka küpü
nasıl çözülür|nereden başlayayım=>Sudokuda en dolu satır ve kutudan, yapbozda kenar parçalarından başlamak kolaylaştırır.
takıldım|ilerlemiyorum=>Kısa bir ara verip yeniden bak. Başka bir bölgeden devam etmek de yardımcı olur.
küpü çözemiyorum|tek yüz oluyor=>Katman katman çözme yöntemini öğrenebilirsin. Renkleri değil parçaların yerini düşünmek gerekir.
daha zorunu istiyorum|bu kolay geldi=>Bir üst seviyeye geç ya da süre tutup kendi rekorunu kır.
tahminle yazsam|sallasam olur mu=>Sudokuda tahmin zinciri bozabilir. Önce tek seçeneği kalan kutuları ara.

#hikaye yazmak|şiir yazmak|günlük tutmak
nasıl başlarım|ilk cümle gelmiyor=>Gördüğün küçük bir olayı beş cümleyle yaz. İlk cümlenin güzel olması şart değil.
konu aklıma gelmiyor|ne yazsam=>Ya şöyle olsaydı sorusunu sor, örneğin bir sabah herkesin sesi kaybolsaydı.
yarım kalıyor|bitiremiyorum=>Sonunu baştan kabaca belirle ve kısa bir metin hedefle.
beğenmiyorum yazdığımı|saçma oluyor=>İlk taslak böyle olabilir. Bir gün bekleyip sesli okursan düzelecek yerler belli olur.
biri okusa|paylaşmalı mıyım=>Güvendiğin birine gösterebilirsin. İstemezsen kendine saklamak da tamam.

#bilgisayar oyunu|telefon oyunu|oyun süresi
çok oynuyorum galiba|bırakamıyorum=>Başlamadan bir bitiş saati koyup alarm kurabilirsin. Uyku ve ders aksıyorsa bir büyükle konuşmak iyi olur.
annem kızıyor|ailem izin vermiyor=>Sorumluluklarını bitirdikten sonrası için birlikte belli bir süre kararlaştırmayı önerebilirsin.
kaybedince sinirleniyorum|elim ayağım titriyor=>Üst üste kaybedince kısa bir ara ver. Kalkıp su içmek çoğu zaman yeter.
oyunda para harcayayım mı|kostüm almak istiyorum=>Ödemeyi ailene sormadan yapma. Oyun içi alışveriş küçük küçük birikip büyüyebilir.
tanımadığım biri ekledi|sohbette bilgi istiyor=>Adres, okul, fotoğraf gibi bilgileri verme. Rahatsız ederse engelle ve bir büyüğe söyle.

#dans|dans öğrenmek|halk oyunları
nasıl başlarım|hiç bilmiyorum=>Sevdiğin bir müzikle birkaç temel adımı yavaşça deneyebilirsin. Okul ya da halk eğitim kursu da olur.
ritmi tutturamıyorum|müziğe uyamıyorum=>Önce sadece el çırparak vuruşları say, sonra adımları ekle.
utanıyorum|herkes bakacak=>Önce odanda ya da güvendiğin bir arkadaşla çalışabilirsin. Kursta herkes öğrenmek için orada.
adımları unutuyorum|karıştırıyorum=>Hareketi küçük parçalara böl, her parçayı birkaç kez tekrar edip sonra birleştir.
evde yer az|nerede çalışayım=>Kaymayan bir zeminde, çevrendeki eşyaları kenara çekerek çalışabilirsin. Çorapla kaymamaya dikkat et.

#oda toplama|odam dağınık|dolap düzeni
nereden başlayayım|her yer karışık=>Önce çöpleri, sonra kirli çamaşırları topla. Geriye kalanı köşe köşe yerleştirebilirsin.
hemen dağılıyor|nasıl düzenli kalır=>Her şeyin belli bir yeri olsun ve akşam beş dakika toparla.
neyi atsam|kıyamıyorum=>Uzun süredir kullanmadığını ayrı kutuya koy. İşine yarar olanları ailenle konuşup birine verebilirsin.
ne kadar sürer|bütün gün mü gider=>Dağınıklığa göre değişir. On beş dakika tutup tek bir bölüme başlamak gözünü korkutmaz.
dolaba sığmıyor|kıyafetler taşıyor=>Mevsimi geçenleri ayır ve katlayıp dik dizmeyi dene. Böylece hepsini görürsün.

#yumurta pişirmek|yumurta haşlama|yumurta kırmak
nasıl yapılır|ilk kez yapacağım=>Ocak kullanacaksan yanında bir büyük olsun. Tavayı az yağla kısık ateşte ısıtıp yumurtayı kır, pişene kadar bekle.
haşlama kaç dakika|katı olsun istiyorum=>Kaynadıktan sonra katı için yaklaşık 10 dakika yeter. Sıcak suyu bir büyüğün yardımıyla boşalt.
kayısı kıvam|sarısı akışkan olsun=>Kaynar suda yaklaşık 6 dakika tutup soğuk suya alabilirsin. Boyuta göre süre biraz değişir.
tavaya yapışıyor|dibi tutuyor=>Ateşi kıs ve yumurtadan önce tavayı hafifçe yağla.
bozuk mu nasıl anlarım|kokuyor gibi=>Kötü kokuyorsa ya da kabuğu çatlak ve sızmışsa kullanma. Çiğ yumurtaya dokununca elini yıka.

#makarna
nasıl yapılır|kendim pişireceğim=>Bir büyük yanındayken bol suyu kaynat, tuzla ve makarnayı at. Ara sıra karıştır.
kaç dakika|piştiğini nasıl anlarım=>Paketin üstündeki süreye bak ve bir tane tadıp kontrol et.
birbirine yapıştı|lapa oldu=>Daha bol su kullan, ilk dakikalarda karıştır ve fazla pişirme.
süzerken korkuyorum|sıcak su nasıl dökülür=>Bunu bir büyüğe yaptırmak en güvenlisi. Kaynar su ve buhar ciddi yakar.
sosu ne yapayım|sade kaldı=>Biraz yağ ya da yoğurtla karıştırabilirsin. Domates sosu yapacaksan bir büyükle kısık ateşte pişir.

#pilav
ölçüsü ne|ne kadar su=>Sık kullanılan oran bir ölçü pirince bir buçuk ölçü sıcak sudur. Pirincin türüne göre değişebilir.
lapa oluyor|tane tane olmuyor=>Pirinci suyu berraklaşana kadar yıka, fazla su koyma ve pişerken karıştırma.
nasıl yapılır|ilk defa=>Bir büyükle yap. Pirinci yağda biraz çevirip sıcak su ve tuz ekle, kısık ateşte suyunu çekene kadar pişir.
dibi tuttu|yanık koktu=>Ocağı kapat ve dibini kazımadan üstteki sağlam kısmı başka kaba al.
demlenmesi ne|hemen yenir mi=>Ocak kapanınca kapağın altına bez ya da kâğıt havlu koyup on dakika kadar bekletmek iyi olur.

#kahvaltı hazırlamak|kolay yemek|sandviç yapmak
ne hazırlasam|ocaksız bir şey=>Peynirli sandviç, yoğurtlu meyve ya da domates salatalık tabağı hazırlayabilirsin.
aileme sürpriz|onlar uyurken=>Ocak ve su ısıtıcısı istemeyen bir sofra kur. Sıcak bir şey istersen bir büyüğün kalkmasını bekle.
vaktim az|çabuk olsun=>Ekmek arası peynir ve bir meyve birkaç dakikada hazır olur. Akşamdan malzemeyi ayırabilirsin.
domates doğrayacağım|bıçak kullansam=>Bir büyüğün yanında kesme tahtası kullan ve parmak uçlarını içeri kıvır.
beslenmeye ne koyayım|okula götüreceğim=>Sandviç, meyve ve su iyi bir seçim. Çabuk bozulan yiyecekleri sıcakta bekletme.

#bulaşık|bulaşık makinesi
nasıl daha çabuk biter|çok birikti=>Artıkları sıyır, bardaklardan başlayıp yağlı tencereleri sona bırak.
tencere yapışmış|yanık çıkmıyor=>Ilık suya biraz deterjan koyup bekletmek işini kolaylaştırır.
makineye nasıl dizilir|yerleştiremiyorum=>Tabakları aynı yöne, bardakları ağzı aşağı koy. Pervanenin dönmesini engelleyen bir şey olmasın.
makineye ne konmaz|tahta kaşık atılır mı=>Tahta ve makineye uygun olmayan narin eşyaları elde yıkamak daha iyi.
bardak kırıldı|cam parçaları var=>Elinle toplama, bir büyüğü çağır. Terliğini giy ve küçük kardeşi uzak tut.

#çamaşır yıkama|çamaşır makinesi|kıyafetim lekelendi
nasıl çalıştırılır|ilk kez yıkayacağım=>Bir büyükle renkleri ayır, etiketlere bak ve programı birlikte seçin.
renkler karışır mı|beyazla atsam=>Beyazları koyulardan ayrı yıkamak boya geçmesini önler. Yeni ve koyu parçaları ilk seferde ayrı tut.
leke çıkmıyor|üstüme yemek döküldü=>Bekletmeden soğuk suyla ıslatıp biraz sabunla hafifçe ovabilirsin. Leke çıkmadan ütüleme.
etiketteki işaretler|kaç derecede=>Leğen işareti yıkamayı, içindeki sayı en yüksek sıcaklığı gösterir. Emin değilsen düşük sıcaklık seç.
küçüldü kazağım|çekmiş=>Sıcak su ve kurutucu bazı kumaşları çektirir. Bir dahakine etikete bakıp serin yıkamak iyi olur.

#ev temizliği|süpürge|toz alma|banyo temizliği
hangi sırayla|nereden başlanır=>Önce toplamak, sonra toz almak, en son yerleri süpürüp silmek pratik olur.
anneme yardım edeceğim|ne yapabilirim=>Masayı silmek, yeri süpürmek ya da çöpü çıkarmak iyi başlangıç. Ona neye ihtiyacı olduğunu da sorabilirsin.
ayna iz kalıyor|camlar lekeli=>Hafif nemli bezle silip hemen kuru bezle parlat. Yüksek camlara tırmanma.
temizlik ürünlerini karıştırsam|daha iyi temizlesin=>Hiç karıştırma, zehirli gaz çıkabilir. Kimyasal kullanırken bir büyüğe danış ve camı aç.
toza alerjim var gibi|hapşırıp duruyorum=>Nemli bezle toz almak daha az kaldırır. Sık oluyorsa evdekilere söyle, doktora görünün.

#valiz hazırlama|tatile gidiyoruz|yolculuk çantası
ne koyayım|unutmaktan korkuyorum=>Gün gün kıyafet, iç çamaşırı, diş fırçası, şarj aleti ve kimliği içeren bir liste yap.
sığmıyor|çok yer kaplıyor=>Kıyafetleri rulo yap, birbiriyle uyan parçalar seç ve ağır olanları alta koy.
sırt çantama ne alayım|yanımda ne dursun=>Su, atıştırmalık, ince bir üst, şarj aleti ve gerekli evraklar elinin altında olsun.
uçağa ne alınmaz|sıvı götürebilir miyim=>Kesici aletler kabine alınmaz, sıvılarda sınır var. Güncel kuralı havayolunun sayfasından kontrol edin.
dönüşte bir şey kalmasın|otelde unuturum=>Çıkmadan çekmecelere, banyoya, prizlere ve yatağın altına bak.

#otobüs yolculuğu|uzun yol|araba tutması
midem bulanıyor|yolda fena oluyorum=>Uzağa bak, ekrana ve yazıya bakma, hava al. Sık oluyorsa yola çıkmadan evdekilere söyle.
canım sıkılıyor|yol bitmiyor=>Müzik ya da sesli kitap indirebilir, yanındakiyle kelime oyunu oynayabilirsin.
tek başıma gideceğim|ilk kez yalnız=>Ailenle saat ve karşılayacak kişiyi netleştir, telefonun şarjlı olsun. Eşyanı gözünün önünde tut.
yanlış durakta indim|kayboldum=>Aydınlık ve kalabalık bir yerde dur, aileni ara. Durak görevlisinden ya da esnaftan yardım isteyebilirsin.
molada ne yapayım|otobüsü kaçırırım diye korkuyorum=>Plakayı ve kalkış saatini not et, uzaklaşma ve erken dön.

#gezilecek yer|hafta sonu gezisi|müze gezmek
nereye gitsek|evde sıkıldık=>Yakındaki bir park, müze, sahil ya da tarihi çarşı olabilir. Herkes bir fikir söylesin, sonra seçin.
az parayla|bedava bir şey=>Parkta yürüyüş, piknik ve kütüphane ücretsiz seçenekler. Bazı müzelerde öğrenci indirimi olabilir.
müzede sıkılıyorum|neye bakayım=>Her şeyi görmeye çalışma, merak ettiğin üç eşyayı seç ve hikâyesini oku.
pikniğe ne götürelim|yanımıza ne alalım=>Su, sandviç, meyve, örtü ve çöp torbası iyi olur. Ateş yakılacaksa yalnız büyükler ve izinli yerde yapsın.
arkadaşlarla gideceğim|izin verirler mi=>Nereye, kiminle, nasıl gidip kaçta döneceğini net anlatırsan konuşmak kolaylaşır.

#harçlık|para biriktirme|kumbara
nasıl biriktiririm|hemen bitiyor=>Harçlığı alınca küçük bir kısmını baştan ayır. Harcadıklarını bir hafta yazmak da nereye gittiğini gösterir.
bir şey almak istiyorum|kaç haftada olur=>İstediğin şeyin tutarını haftada ayırabildiğine böl, çıkan sayı kaç hafta süreceğini gösterir.
dayanamayıp harcıyorum|elimde durmuyor=>Biriktirdiğini ayrı bir yerde tut ve almak istediğinde bir gün bekle.
harçlığım az|artmasını istesem=>Giderlerini yazıp uygun bir zamanda ailenle sakince konuşabilirsin.
arkadaşım borç istedi|vermeli miyim=>Geri gelmese seni zorlayacaksa verme. Hayır demek ayıp değil, verirsen tutarı ve tarihi konuşun.

#alışveriş|market listesi|indirim
listeyi nasıl yapayım|hep bir şey unutuyorum=>Dolaba bakıp yaz ve reyonlara göre grupla. Listeyi telefonda tutabilirsin.
indirim gerçek mi|ucuz görünüyor=>Birim fiyatına ve başka yerdeki fiyata bak. İhtiyacın değilse indirim de tasarruf sayılmaz.
tarihi nasıl okurum|bozulmuş mu=>Son tüketim tarihi geçmiş ürünü alma. Şişmiş ya da yırtık paketi de bırak.
para üstü kontrolü|eksik verdi galiba=>Kasadan ayrılmadan sayıp fişle karşılaştır, eksikse kibarca söyle.
internetten alsam|sipariş vermek istiyorum=>Bunu bir büyükle yap. Satıcıyı, yorumları ve iade koşulunu birlikte kontrol edin.

#hediye seçme|doğum günü hediyesi
ne alsam|fikrim yok=>Onun sevdiği bir uğraşı düşün ve son zamanlarda neye ihtiyacı olduğunu hatırla.
param yok|kendim yapsam=>El yapımı kart, birlikte çekilmiş fotoğraflardan albüm ya da sevdiği bir tatlı güzel olur.
anneme ne yapayım|babama sürpriz=>İçten bir not yazıp bir işini sen üstlenebilirsin. Küçük ama düşünülmüş şeyler sevilir.
karta ne yazayım|kutlama mesajı=>İyi ki varsın diye başlayıp onunla yaşadığın güzel bir anıyı eklemek sıcak olur.
beğenmezse|yanlış seçersem=>Değiştirilebilen bir şey seçip fişini sakla. Niyetin de en az hediye kadar önemli.

#koşu|koşmaya başlamak|tempolu yürüyüş
nasıl başlarım|hiç koşmadım=>Yürüyüşle ısın, sonra bir dakika hafif koşu ve iki dakika yürüyüşü birkaç kez tekrarla.
hemen yoruluyorum|nefesim kesiliyor=>Yavaşla, konuşabileceğin bir hız iyidir. Göğüs ağrısı, baygınlık ya da zor nefes olursa dur ve bir büyüğe söyle.
haftada kaç gün|her gün mü=>Başta haftada iki üç gün ve aralarda dinlenme günü iyi olur.
yan tarafım ağrıyor|karnıma sancı giriyor=>Yavaşlayıp derin nefes al. Koşudan hemen önce ağır yememek de yardımcı olur.
ne giyeyim|ayakkabı önemli mi=>Ayağını sıkmayan rahat bir spor ayakkabı ve havaya uygun kıyafet yeter.

#futbol|basketbol|voleybol
nasıl gelişirim|iyi oynayamıyorum=>Temel hareketi her gün kısa süre tekrar et, örneğin pas, şut ya da servis. Okul takımı antrenmanı da yardımcı olur.
takıma girmek istiyorum|seçmeye gideceğim=>Beden eğitimi öğretmenine sor, düzenli çalış ve seçmede takım oyununa önem ver.
ısınmak şart mı|direkt oynasam=>Birkaç dakika hafif koşu ve hareketle ısınmak sakatlık riskini azaltabilir.
bileğim burkuldu|ayağım şişti=>Oynamayı bırak, dinlendir ve beze sarılı buz koy. Basamıyorsan ya da çok şiştiyse büyüğüne söyle, doktora gidin.
takımda pas vermiyorlar|hep yedek kalıyorum=>Koçuna neyi geliştirmen gerektiğini sorabilirsin. Boşa kaçıp seslenmek de fark ettirir.

#bisiklet
nasıl öğrenilir|sürmeyi bilmiyorum=>Düz ve araçsız bir alanda, kask takarak ve bir büyükle başla. Önce ayakla itip dengeyi dene.
düşmekten korkuyorum|denge kuramıyorum=>Seleyi ayakların yere değecek kadar indir ve yere değil ileriye bak.
zincir çıktı|pedal boşa dönüyor=>Bisikleti durdurup bir büyükle takın. Parmaklarını zincir ve dişli arasından uzak tut.
yola çıkabilir miyim|caddede sürsem=>Ailene sormadan trafiğe çıkma. Kask tak ve mümkünse bisiklet yolunu kullan.
fren tutmuyor|ses geliyor=>Düzelene kadar binme. Bir büyüğe ya da tamirciye kontrol ettir.

#yüzme
nasıl öğrenirim|hiç bilmiyorum=>En güvenlisi eğitmenli bir kurs. Tek başına suya girme.
korkuyorum sudan|başımı sokamıyorum=>Sığ suda, yanında bilen biri varken yüzünü kısa süre suya değdirip nefesini vererek alışabilirsin.
derine gitsem|açılsam olur mu=>Cankurtaranın gördüğü ve izin verilen alanda kal. Yorulunca geri dönecek gücün kalsın.
bacağıma kramp girdi|kasıldı suda=>Sakin kal, sırt üstü dur ve hemen yardım iste. Kıyıya yakın yüzmek bu yüzden iyidir.
yemekten sonra girilir mi|hemen yüzsem=>Ağır bir yemeğin üstüne biraz beklemek daha rahat olur.

#esneme|duruş bozukluğu|sırtım tutuldu|boynum ağrıyor
ne yapabilirim|uzun oturunca oluyor=>Ara ara kalkıp omuzlarını çevir ve hafifçe esne. Ekranı göz hizasına yaklaştır.
nasıl oturmalıyım|kambur duruyorum=>Ayakların yere bassın, sırtın desteklensin. En iyi duruş bile uzun sürmesin, ara ver.
esnerken acıyor|zorlasam olur mu=>Zorlamadan, hafif gerginlik hissedene kadar uzan ve yaylanma.
geçmiyor|günlerdir ağrıyor=>Uzun sürüyor, uyuşma varsa ya da düşmeden sonra başladıysa evdekilere söyle, doktora gidin.
çanta ağır|omzum çöküyor=>İki askıyı da kullan ve gereksiz kitapları çıkar. Ağır olanlar sırta yakın dursun.

#su içmek|su içmeyi unutuyorum
nasıl hatırlarım|gün boyu aklıma gelmiyor=>Masanda bir şişe dursun, her teneffüste birkaç yudum alabilirsin.
ne kadar içmeliyim|kaç bardak=>Kişiye, havaya ve harekete göre değişir. Susamayı beklemeden gün içine yaymak iyi olur.
sade su sevmiyorum|tadı yok=>İçine limon, salatalık ya da nane koymayı deneyebilirsin.
spor yaparken|sıcakta ne yapayım=>Önce, sırasında ve sonrasında azar azar iç, gölgede dinlen. Baş dönerse dur ve bir büyüğe söyle.
sürekli susuyorum|çok içiyorum yine yetmiyor=>Bu yeni ve uzun sürüyorsa evdekilere söyle, bir doktora görünün.

#ekran süresi|telefon bağımlılığı|gözlerim yoruluyor
nasıl azaltırım|elimden bırakamıyorum=>Ayarlar’daki dijital denge bölümünden süreye bakıp uygulama sınırı koyabilirsin.
yatmadan bakıyorum|gece uykum kaçıyor=>Yatmadan bir süre önce telefonu odanın uzağında şarja koymayı dene.
gözlerim yanıyor|kuruyor=>Yirmi dakikada bir uzağa yirmi saniye bak ve gözünü kırp. Sürerse bir göz doktoruna görünün.
yerine ne yapayım|telefonsuz sıkılıyorum=>Kısa bir yürüyüş, çizim, kitap ya da evdekilerle bir oyun deneyebilirsin.
ailem sürekli bakıyor diyor|tartışıyoruz=>Yemek ve uyku saatleri için birlikte telefonsuz kural koymayı önerebilirsin.

#diş fırçalama|diş bakımı|diş ağrısı|diş teli
günde kaç kez|ne zaman fırçalayayım=>Sabah ve yatmadan önce, iki dakika kadar fırçalamak iyi bir alışkanlık.
unutuyorum|üşeniyorum=>Her gün yaptığın bir işe bağla, örneğin pijamayı giyince hemen fırçala.
kanıyor|fırçalarken kan geliyor=>Sert bastırmadan fırçalamayı dene. Sık oluyorsa evdekilere söyle, diş hekimine gidin.
çok ağrıyor|zonkluyor=>Beklemeden bir büyüğüne söyle, diş hekimine gitmek gerekir.
fırça ne zaman değişir|eskidi mi=>Kılları yayıldıysa ya da yaklaşık üç ay olduysa değiştirmek iyi olur.
tel taktım yemek takılıyor|nasıl temizlenir=>Yemekten sonra fırçalayıp diş hekiminin önerdiği ara yüz fırçasını kullanabilirsin.
`;
