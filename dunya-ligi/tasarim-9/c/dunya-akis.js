

import { ek as dilEk, para as paraYaz, metin as yazi } from './dil.js?v=163160239982226';
 
const YAKIN = { 'ć': 'ç', 'č': 'ç', 'š': 'ş', 'ś': 'ş', 'ș': 'ş', 'ł': 'l', 'đ': 'd', 'ð': 'd', 'ß': 's', 'ű': 'ü', 'ő': 'ö', 'ý': 'i' }, TANIR = /[a-zçğıöşüáàâãåäæéèêëíìîïóòôõøœúùû\s\d’'.&-]/i;
const ek = (ad, tur) => { const t = String(ad), d = [...t].map((c) => (TANIR.test(c) || c === 'İ' ? c : YAKIN[c.toLowerCase()] || c.normalize('NFD')[0])).join(''); return t + dilEk(d, tur).slice(d.length); };

export const AYAR = { enCok: 3, ara: 10 };
const BEN = 'ben';
const YUVA = { sonuc: 'Öbür maçlar', golluMac: 'Öbür maçlar', surpriz: 'Sürpriz', seri: 'Seri', yenilmez: 'Seri', dusus: 'Kötü gidiş', susuz: 'Kötü gidiş', seriBitti: 'Seri bitti', zirve: 'Zirve', zirveFark: 'Zirve', dip: 'Alt sıralar', cikis: 'Puan durumu', golKral: 'Gol krallığı', golBin: 'Gol krallığı', hatTrick: 'Haftanın oyuncusu', haftaOyuncu: 'Haftanın oyuncusu', kale: 'Kaleciler',
  benSeri: 'Senin takımın', benSusuz: 'Senin takımın', benSira: 'Senin takımın', benSonDk: 'Senin takımın', benIlkGol: 'Senin takımın', benGolcu: 'Senin takımın', benKale: 'Senin takımın', benKirmizi: 'Senin takımın', benSakat: 'Sakatlık', genc: 'Genç oyuncu',
  rkGolcu: 'Sıradaki rakip', rkForm: 'Sıradaki rakip', rkIlk: 'Sıradaki rakip', rkGecmis: 'Sıradaki rakip', rkKirmizi: 'Sıradaki rakip', rkSakat: 'Sıradaki rakip', hoca: 'Teknik direktör', gelen: 'Transferin', giden: 'Transferin', gidenGol: 'Eski oyuncun', gelenGol: 'Transferin', degerArt: 'Sezon değeri', degerDus: 'Sezon değeri', degerLig: 'Sezon değeri',
  karar: 'Kararının sonucu', soylenti: 'Söylenti', soylentiSon: 'Söylentinin sonu', hafta: 'Haftanın özeti', kupa: 'Kupa', kupaBen: 'Kupa', gecenSezon: 'Geçen sezon' };



const da = (ad, e) => `${ad} d${e(ad, 'de').slice(-1)}`;    
const T = {
  sonuc: [
    ['s1', 0, (v) => `${v.K} farka koştu`, (v, e) => `${v.L} karşısında ${v.a}–${v.b} kazandılar. Haftanın en farklı skoru bu.`],
    ['s2', (v) => v.ikinci >= 2, (v) => `${v.L} dağıldı`, (v, e) => `${v.K} sahadan ${v.a}–${v.b} galip ayrıldı; gollerinin ${v.ikinci} tanesi ikinci yarıda geldi.`],
    ['s3', (v) => v.isim >= 3, (v) => `${v.K} durdurulamadı`, (v, e) => `${v.isim} farklı oyuncu gol attı, ${v.L} maçı ${v.a}–${v.b} bitti.`],
    ['s4', (v, q) => q.ilkAtan, (v, e) => `${e(v.L, 'in')} kötü haftası`, (v, e) => `Kalelerinde ${v.a} gol gördüler. ${v.K} kapıyı ${v.ilk}. dakikada açtı.`],
    ['s5', (v) => v.yildizGol >= 2 && v.yildizGol === v.a, (v) => `${v.yildiz} maçı tek başına çözdü`, (v, e) => `${v.yildizGol} gol birden attı; ${v.K}, ${v.L} önünde ${v.a}–${v.b} güldü.`],
    ['s7', (v, q) => v.yildizGol >= 2 && v.yildizGol < v.a && q.tekYildiz, (v) => `${v.yildiz} ${v.yildizGol} golle öne çıktı`, (v, e) => `${v.K}, ${v.L} karşısında ${v.a}–${v.b} kazandı.`],
    ['s6', (v) => !v.b, (v) => `${v.K} acımadı`, (v, e) => `Rakibi ${v.L} ${v.a} gol yedi ve hiç karşılık veremedi.`],
  ],
  golluMac: [
    ['g1', 0, (v) => `${v.E} ile ${v.D} gol yağdırdı`, (v) => `Tek maçta ${v.top} gol: ${v.a}–${v.b}.`],
    ['g2', (v, q) => q.tek, (v) => `Haftanın en gollü maçı`, (v) => `${v.E} ${v.a}–${v.b} ${v.D}. Savunmalar o gün ortada yoktu, top ağlara ${v.top} kez gitti.`],
    ['g3', (v) => v.sonGol >= 80 && Math.abs(v.a - v.b) <= 1, (v) => `Son ana kadar nefes nefese`, (v) => `${v.E} ile ${v.D} maçının son golü ${v.sonGol}. dakikada geldi, skor ${v.a}–${v.b}.`],
    ['g4', 0, (v) => `Seyircisi biletin hakkını aldı`, (v) => `${v.E} sahasında ${v.D} ile oynanan maçta ${v.top} gol vardı: ${v.a}–${v.b}.`],
  ],
  surpriz: [
    ['u1', 0, (v) => `${v.K} tabloyu dinlemedi`, (v) => `Haftaya ${v.ks}. sırada girdiler ve ${v.ls}. sıradaki ${v.L} takımını ${v.a}–${v.b} yendiler.`],
    ['u2', 0, (v) => `${v.L} beklenmedik yerde takıldı`, (v) => `${v.ks}. sıradaki ${v.K} karşısında ${v.a}–${v.b} kaybettiler.`],
    ['u3', (v, q) => q.tek, (v, e) => `Haftanın sürprizi ${e(v.K, 'den')}`, (v) => `İki takım arasında ${v.fark} basamak vardı, kazanan alttaki oldu: ${v.a}–${v.b}. Yenilen takım ${v.L}.`],
    ['u4', (v) => v.dep, (v) => `${v.K} deplasmanda ders verdi`, (v) => `Ev sahibi ${v.L} ${v.ls}. sıradaydı, ${v.a}–${v.b} yenildi.`],
    ['u5', 0, (v) => `Kimse bunu beklemiyordu`, (v) => `${v.K} ${v.a}–${v.b} ${v.L}. Kazanan takım maça ${v.ks}. sırada çıkmıştı.`],
  ],
  seri: [
    ['r1', 0, (v) => `${v.K} üst üste ${v.n} maç kazandı`, (v) => `Son rakipleri ${v.R} idi: ${v.a}–${v.b}.`],
    ['r2', 0, (v) => `${v.K} hız kesmiyor`, (v) => `Galibiyet serisi ${v.n} maça çıktı, bu dönemde ${v.atilan} gol attılar.`],
    ['r3', 0, (v, e) => `${e(v.K, 'i')} durduran yok`, (v) => `${v.n} maç, ${v.n} galibiyet. Tablodaki yerleri ${v.sira}. sıra.`],
    ['r4', (v, q) => q.enSeri, (v) => `Ligin en sıcak takımı ${v.K}`, (v) => `En son ne zaman puan kaybettiklerini hatırlayan az: ${v.n} maçtır hep kazanıyorlar.`],
  ],
  yenilmez: [
    ['y1', (v) => v.g > 0, (v) => `${v.K} yenilmeyi unuttu`, (v) => `${v.n} maçtır mağlubiyetleri yok; bunun ${v.g} tanesi galibiyet.`],
    ['y2', 0, (v, e) => `${e(v.K, 'i')} yenmek kolay değil`, (v, e) => `Bu hafta ${da(v.R, e)} başaramadı. Yenilmezlik ${v.n} maça ulaştı.`],
    ['y3', 0, (v) => `${v.n} maçtır ayakta: ${v.K}`, (v) => `Son sonuç ${v.a}–${v.b}, rakip ${v.R}. Takım ${v.sira}. sırada.`],
  ],
  dusus: [
    ['d1', 0, (v, e) => `${e(v.K, 'de')} kan kaybı sürüyor`, (v) => `Üst üste ${v.n} yenilgi aldılar. Son darbe ${v.R} maçında geldi: ${v.a}–${v.b}.`],
    ['d2', 0, (v, e) => `${e(v.K, 'de')} işler ters gidiyor`, (v) => `${v.n} maçtır puan alamıyorlar, bu maçlarda kalelerinde ${v.yenen} gol gördüler.`],
    ['d3', 0, (v) => `${v.K} çıkış arıyor`, (v) => `Kaybetme serisi ${v.n} maça uzadı, sıra ${v.sira}.`],
  ],
  susuz: [
    ['z1', (v, q) => q.kazandi, (v) => `${v.K} kazanmayı bekliyor`, (v) => `Son galibiyetlerinin üstünden ${v.n} maç geçti.`],
    ['z2', 0, (v, e) => `Galibiyet ${e(v.K, 'e')} uğramıyor`, (v) => `${v.n} maçta ${v.ber} beraberlik çıkardılar, hiç kazanamadılar.`],
    ['z3', 0, (v) => `${v.K} için uzun bir bekleyiş`, (v) => `${v.R} maçı da çare olmadı: ${v.a}–${v.b}. Kazanmadan geçen maç sayısı ${v.n}.`],
  ],
  seriBitti: [
    ['b1', 0, (v, e) => `${e(v.K, 'in')} serisi sona erdi`, (v) => `${v.n} maçtır yenilmiyorlardı. ${v.R} ${v.a}–${v.b} ile buna son verdi.`],
    ['b2', 0, (v) => `${v.R} seriyi bozdu`, (v) => `${v.K} ${v.n} maç sonra ilk kez kaybetti, skor ${v.a}–${v.b}.`],
    ['b3', 0, (v) => `${v.K} sonunda yenildi`, (v) => `${v.R}, ${v.n} maçlık yenilmezliği ${v.a}–${v.b} ile bitirdi.`],
  ],
  zirve: [
    ['l1', 0, (v) => `Yeni lider ${v.K}`, (v) => `${v.p} puana ulaştılar ve ${v.E} takımını geçtiler.`],
    ['l2', 0, (v) => `Zirve el değiştirdi`, (v) => `${v.E} indi, ${v.K} çıktı. Liderin ${v.p} puanı var.`],
    ['l3', 0, (v) => `${v.K} koltuğa oturdu`, (v) => `${v.R} maçından sonra ilk sıradalar. Peşlerinde ${v.ik} var.`],
    ['l4', 0, (v, e) => `Liderlik artık ${e(v.K, 'de')}`, (v) => `${v.E} haftayı ${v.es}. sırada kapattı, tepede ${v.p} puan yazıyor.`],
    ['l5', 0, () => `Lider sensin`, (v) => `${v.p} puanla ${v.E} takımının önüne geçtin.`],
    ['l6', 0, () => `Zirveye çıktın`, (v) => `Haftayı ${v.p} puanla ilk sırada kapattın. Peşinde ${v.ik} var.`],
    ['lA', 0, () => `Tablonun tepesinde sen varsın`, (v) => `${v.E} ${v.es}. sıraya indi, senin ${v.p} puanın var.`],
    ['lC', 0, () => `Ligin ilk sırası senin`, (v) => `Toplam puanın ${v.p}. İkinci sırada ${v.ik} var.`],
    ['l7', 0, (v) => `Liderliği ${v.K} aldı`, (v) => `${v.es}. sıraya indin. Yeni liderin ${v.p} puanı var.`],
    ['l8', 0, () => `Zirveyi kaptırdın`, (v) => `${v.K} ${v.p} puanla ilk sıraya çıktı, sen ${v.es}. sıradasın.`],
    ['lD', 0, () => `Liderlikten düştün`, (v) => `İlk sırada artık ${v.K} var. Sen ${v.es}. sıradasın.`],
    ['l9', 0, () => `İlk sıra elden gitti`, (v) => `Artık ${v.es}. sıradasın, önündeki lider ${v.K}.`],
  ],
  zirveFark: [
    ['f1', (v, q) => v.fark >= 6 && q.artti, (v) => `${v.K} arayı açıyor`, (v) => `En yakın takipçileri ${v.ik} ile aralarında ${v.fark} puan var.`],
    ['f2', (v) => v.fark >= 6, (v) => `Zirvede yalnız bir takım`, (v) => `${v.K} ${v.p} puanla önde. İkinci sıradaki ${v.ik} ${v.fark} puan geride.`],
    ['f3', (v) => !v.fark, (v) => `Zirvede puanlar eşit`, (v) => `${v.K} ve ${v.ik} ${v.p} puanda buluştu. Şimdilik averaj konuşuyor.`],
    ['f4', (v) => v.fark === 1, (v) => `Bir puanlık yarış`, (v) => `${v.K} önde, ${v.ik} hemen arkasında. Liderin puanı ${v.p}.`],
    ['f5', (v) => v.fark > 0, () => `Liderliğin sürüyor`, (v) => `${v.p} puanın var. En yakın takipçin ${v.ik}, ${v.fark} puan geride.`],
    ['f6', (v) => v.fark >= 6, () => `Takipçilerin uzakta kaldı`, (v) => `${v.ik} ile aranda ${v.fark} puan var.`],
    ['f7', (v) => !v.fark, () => `Zirvede puanlar eşit, önde sen varsın`, (v) => `Sen de ${v.ik} de ${v.p} puandasınız.`],
    ['f8', (v) => v.fark > 0, () => `Herkes senin peşinde`, (v) => `Lig tablosunun başında ${v.p} puanla sen varsın. İkinci sırada ${v.ik} var.`],
    ['T1', (v) => v.fark > 0, () => `Şampiyon sensin`, (v) => `Ligi ${v.p} puanla birinci bitirdin. İkinci ${v.ik}, ${v.fark} puan geride kaldı.`],
    ['T2', (v) => !v.fark, () => `Şampiyon sensin`, (v) => `Ligi ${v.p} puanla birinci bitirdin. ${v.ik} aynı puanla ikinci oldu.`],
    ['T3', (v, q) => v.fark > 0 && !q.ikBen, (v) => `Şampiyon ${v.K}`, (v) => `Ligi ${v.p} puanla birinci bitirdiler. İkinci ${v.ik}, ${v.fark} puan geride kaldı.`],
    ['T4', (v, q) => !v.fark && !q.ikBen, (v) => `Şampiyon ${v.K}`, (v) => `Ligi ${v.p} puanla birinci bitirdiler. ${v.ik} aynı puanla ikinci oldu.`],
    ['T5', (v, q) => q.ikBen, (v) => `Şampiyon ${v.K}, ikinci sen`, (v) => (v.fark ? `Ligi ${v.p} puanla birinci bitirdiler, aranızda ${v.fark} puan kaldı.` : `İkiniz de ligi ${v.p} puanla bitirdiniz.`)],
  ],
  dip: [
    ['k1', 0, (v) => `Son sıra artık ${v.K}`, (v) => `${v.p} puanda kaldılar. ${v.E} ise son sıradan çıktı.`],
    ['k2', 0, (v) => `${v.E} son sıradan kurtuldu`, (v) => `Yerini ${v.K} aldı; tablonun sonundaki takımın ${v.p} puanı var.`],
    ['k3', 0, (v, e) => `${e(v.K, 'in')} yeri değişti, haber iyi değil`, (v) => `Haftayı ${v.p} puanla ligin sonunda bitirdiler.`],
    ['k4', 0, () => `Son sıraya düştün`, (v) => `Haftayı ${v.p} puanla kapattın. ${v.E} senin üstüne çıktı.`],
    ['k5', 0, () => `Son sıradan kurtuldun`, (v) => `Artık son sırada ${v.p} puanla ${v.K} var.`],
  ],
  cikis: [
    ['c1', 0, (v) => `${v.K} bir haftada ${v.fark} sıra çıktı`, (v) => `${v.R} galibiyeti onları ${v.eski}. sıradan ${v.sira}. sıraya taşıdı.`],
    ['c2', (v, q) => q.tek, (v) => `Haftanın yükseleni ${v.K}`, (v) => `${v.eski}. sıradaydılar, şimdi ${v.sira}. sıradalar.`],
    ['c3', 0, (v) => `${v.K} basamakları ikişer ikişer çıkıyor`, (v) => `${v.a}–${v.b} biten maçtan sonra ${v.sira}. sıraya yerleştiler, bir hafta önce ${v.eski}. sıradaydılar.`],
  ],
  golKral: [
    ['o1', 0, (v) => `Gol krallığında yeni lider: ${v.o}`, (v) => `${v.K} oyuncusu ${v.n} gole ulaştı.`],
    ['o2', (v, q) => q.tekIk, (v) => `${v.o} listenin başına geçti`, (v) => `${v.n} golü var. En yakın rakibi ${v.ik} ${v.in} golde.`],
    ['o3', 0, (v) => `Golcülerde tahta yeni isim çıktı`, (v) => `${v.o} bu haftaki golüyle tek başına önde: ${v.n} gol. Forması ${v.K}.`],
  ],
  golBin: [
    ['n1', 0, (v) => `${v.o} ${v.n} gole ulaştı`, (v) => `${v.K} formasıyla ${v.mac}. haftada geldi. Gol krallığında ${v.sira}. sırada.`],
    ['n2', 0, (v, e) => `${e(v.o, 'in')} gol defteri kabarıyor`, (v) => `Sezonun ${v.n}. golünü ${v.R} ağlarına gönderdi.`],
    ['n3', (v, q) => q.hepsi, (v) => `${v.K} golcüsüyle yürüyor`, (v) => `Takımın ${v.takim} golünün ${v.n} tanesini ${v.o} attı.`],
  ],
  hatTrick: [
    ['h1', 0, (v) => `${v.o} maçın topunu eve götürdü`, (v) => `${v.R} karşısında ${v.n} gol attı. Maç ${v.a}–${v.b} bitti.`],
    ['h2', 0, (v) => `Tek maçta ${v.n} gol: ${v.o}`, (v) => `${v.K} formasıyla ${v.dk}. dakikalarda gol buldu.`],
    ['h3', 0, (v, e) => `${e(v.o, 'in')} gecesi`, (v) => `${v.R} savunması onu ${v.n} kez kaçırdı, ${v.K} ${v.a}–${v.b} kazandı.`],
    ['h4', (v, q) => q.tek, (v) => `Haftanın golcüsü tartışmasız`, (v) => `${v.o}, ${v.R} maçında ${v.n} gol birden yazdırdı.`],
  ],
  haftaOyuncu: [
    ['w1', 0, (v) => `Haftanın en yüksek puanı ${v.o}`, (v) => `${v.K} oyuncusu bu hafta ${v.puan} aldı.`],
    ['w2', 0, (v) => `${v.o} haftaya damga vurdu`, (v) => `Maç puanı ${v.puan}, bu haftanın en iyisi. Kulübü ${v.K}.`],
    ['w3', 0, (v) => `Bu haftanın yıldızı belli oldu`, (v) => `${v.K} formasıyla ${v.puan} alan ${v.o}, ligde herkesin önünde.`],
    ['w4', 0, (v, e) => `En iyi oyun ${e(v.K, 'den')} çıktı`, (v) => `${v.o} sahadan ${v.puan} ile ayrıldı, ondan yükseği yok.`],
  ],
  kale: [
    ['q1', 0, (v) => `${v.K} kalesini kapattı`, (v) => `${v.n} maçtır gol yemiyorlar.`],
    ['q2', 0, (v) => `${v.n} maç, sıfır gol`, (v) => `${v.K} savunması bu hafta da geçit vermedi; denemesi sonuçsuz kalan takım ${v.R}.`],
    ['q3', 0, (v, e) => `${e(v.K, 'e')} gol atmak zor iş`, (v) => `Kalelerini gole kapattıkları maç sayısı üst üste ${v.n} oldu. Kaleci ${v.kl}.`],
  ],
  benSeri: [
    ['B1', 0, (v) => `${v.n} maçtır kazanıyorsun`, (v, e) => `${da(v.R, e)} çözüm bulamadı: ${v.a}–${v.b}. Sıran ${v.sira}.`],
    ['B2', 0, (v) => `Seri sürüyor, sayı ${v.n}`, (v) => `Bu galibiyetlerde ${v.atilan} gol attın, ${v.yenen} gol yedin.`],
    ['B3', 0, (v) => `Lig seni konuşuyor`, (v) => `Üst üste ${v.n}. galibiyet ${v.R} karşısında geldi.`],
    ['B4', (v) => v.once >= 3, (v) => `Bekleyiş bitti, galibiyet geldi`, (v) => `Kazanmadan geçen ${v.once} maçın ardından ${v.R} yenildi: ${v.a}–${v.b}.`],
    ['B5', (v) => v.once >= 3, (v) => `Sonunda derin bir nefes`, (v) => `${v.a}–${v.b} biten ${v.R} maçı, ${v.once} maçlık suskunluğu kapattı.`],
  ],
  benSusuz: [
    ['C1', 0, (v) => `Galibiyetsiz ${v.n} maç oldu`, (v) => `${v.R} maçı ${v.a}–${v.b} bitti. Bu sürede ${v.atilan} gol attın.`],
    ['C2', 0, (v) => `Takım kazanma yolunu arıyor`, (v) => `Son ${v.n} maçta alınan puan ${v.puan}. Sıran ${v.sira}.`],
    ['C3', 0, (v) => `Suskunluk uzuyor`, (v) => `${v.n} maçtır sahadan galip ayrılamadın; son engel ${v.R} oldu.`],
  ],
  benSira: [
    ['D1', (v) => v.sira < v.eski, (v) => `${v.fark} sıra birden yükseldin`, (v) => `${v.eski}. sıradan ${v.sira}. sıraya geldin, puanın ${v.p}.`],
    ['D2', (v) => v.sira < v.eski, (v) => `Tablo yüzüne güldü`, (v) => `Haftayı ${v.sira}. sırada kapattın; geçen hafta ${v.eski}. sıradaydın.`],
    ['D3', (v) => v.sira > v.eski, (v) => `${v.fark} sıra geriledin`, (v) => `${v.eski}. sıradan ${v.sira}. sıraya indin, ${v.p} puandasın.`],
    ['D4', (v) => v.sira > v.eski, (v) => `Tabloda geriye düştün`, (v) => `${v.sira}. sıraya kaydın. Bir hafta önceki yerin ${v.eski}. sıraydı.`],
  ],
  benSonDk: [
    ['E1', (v) => v.s === 'G', (v) => `${v.dk}. dakikada gelen zafer`, (v) => `${v.o} attı, ${v.R} maçı ${v.a}–${v.b} bitti.`],
    ['E2', (v) => v.s === 'G', (v) => `Son sözü ${v.o} söyledi`, (v) => `${v.R} karşısındaki galibiyet golü ${v.dk}. dakikada geldi.`],
    ['E3', (v) => v.s === 'B', (v) => `Bir puanı son anda kurtardın`, (v) => `${v.o} ${v.dk}. dakikada eşitledi: ${v.a}–${v.b}.`],
    ['E4', (v) => v.s === 'M', (v) => `Son dakikada yıkıldın`, (v) => `${v.R} golü ${v.dk}. dakikada buldu, atan ${v.o}. Skor ${v.a}–${v.b}.`],
    ['E5', (v) => v.s === 'M', (v) => `Maçın sonu acı oldu`, (v) => `${v.dk}. dakikada ${v.o} ağları buldu ve ${v.R} güldü: ${v.a}–${v.b}.`],
  ],
  benIlkGol: [
    ['F1', 0, (v) => `${v.o} siftah yaptı`, (v) => `Sezonun ilk golünü ${v.R} maçının ${v.dk}. dakikasında attı.`],
    ['F2', 0, (v, e) => `${e(v.o, 'den')} ilk gol geldi`, (v) => `${v.dk}. dakikada ${v.R} kalesini geçti.`],
    ['F3', (v) => v.kac > 1, (v) => `Golcü listene bir isim daha eklendi`, (v) => `${v.o} bu sezon ilk kez ağları havalandırdı; rakip ${v.R}.`],
    ['F4', (v) => v.kac > 1, (v) => `${v.o} golle tanıştı`, (v) => `Bu sezon takımında gol atan ${v.kac}. oyuncu oldu.`],
  ],
  benGolcu: [
    ['G1', 0, (v) => `En golcün ${v.o}`, (v) => `${v.n} gole çıktı. Takımının ${v.takim} golü var.`],
    ['G2', (v, q) => q.hepsi, (v) => `${v.o} yükü sırtladı`, (v) => `${v.R} ağlarına giden top, onun sezondaki ${v.n}. golüydü.`],
    ['G3', (v, q) => q.hepsi, (v, e) => `Rakipler ${e(v.o, 'i')} durduramıyor`, (v) => `${v.n} golle ligin golcü listesinde ${v.sira}. sırada.`],
  ],
  benKale: [
    ['H1', 0, (v) => `Kalen ${v.n} maçtır kapalı`, (v) => `Bu hafta kalede ${v.kl} vardı, rakip ${v.R} idi.`],
    ['H2', 0, (v) => `Savunman geçit vermiyor`, (v) => `Gol yemediğin üst üste ${v.n}. maç ${v.a}–${v.b} bitti.`],
  ],
  benKirmizi: [
    ['I1', 0, (v) => `${v.o} takımını eksik bıraktı`, (v) => `${v.R} maçının ${v.dk}. dakikasında kırmızı kart gördü.`],
    ['I2', (v, q) => q.tek, (v, e) => `Kırmızı kart ${e(v.o, 'e')} çıktı`, (v) => `${v.dk}. dakikadan sonra on kişi oynadın, skor ${v.a}–${v.b} oldu.`],
    ['I3', (v, q) => q.macVar, (v) => `Hakem ${v.dk}. dakikada karar verdi`, (v) => `${v.o} oyundan atıldı. Sıradaki maçta onsuz hazırlan.`],
  ],
  benSakat: [
    ['J1', 0, (v) => `${v.o} sakatlandı`, (v) => `${v.R} maçının ${v.dk}. dakikasında oyundan çıktı.${v.kalan ? ` En az ${v.kalan} hafta yok.` : ''}`],
    ['J2', 0, (v) => `Kötü haber ${v.dk}. dakikada geldi`, (v) => `${v.o} yerde kaldı ve devam edemedi.${v.kalan ? ` Beklenen süre ${v.kalan} hafta.` : ''}`],
    ['J3', 0, (v) => `Sağlık ekibi ${v.o} için çalışıyor`, (v) => `Sakatlığı ${v.R} karşısında yaşadı.${v.kalan ? ` Dönüşüne ${v.kalan} hafta var.` : ''}`],
    ['J4', 0, (v, e) => `Kadroda bir eksik: ${v.o}`, (v) => `${v.dk}. dakikadaki sakatlık planını değiştirebilir.${v.kalan ? ` ${v.kalan} hafta onsuzsun.` : ''}`],
  ],
  genc: [
    ['K1', 0, (v) => `${v.yas} yaşında, ${v.n} golü var`, (v) => `${v.K} forması giyen ${v.o} bu hafta ${v.R} ağlarını havalandırdı.`],
    ['K2', (v, q) => q.tek, (v) => `Gençlerin en golcüsü ${v.o}`, (v) => `Henüz ${v.yas} yaşında ve ${v.n} gole ulaştı. Kulübü ${v.K}.`],
    ['K3', 0, (v) => `${v.o} yaşına bakmıyor`, (v) => `${v.yas} yaşındaki oyuncu sezonun ${v.n}. golünü attı, rakip ${v.R}.`],
  ],
  rkGolcu: [
    ['L1', 0, (v) => `${v.o} dikkat istiyor`, (v) => `Sıradaki rakibin ${v.R} takımının en golcüsü: ${v.n} gol.`],
    ['L2', 0, (v, e) => `${e(v.R, 'in')} silahı belli`, (v) => `${v.o} bu sezon ${v.n} kez gol sevinci yaşadı. Bu hafta karşında.`],
    ['L3', 0, (v) => `Savunmanın ödevi ${v.o}`, (v) => `${v.R} takımının attığı ${v.takim} golün ${v.n} tanesi onun.`],
  ],
  rkForm: [
    ['M1', (v) => v.g >= 3, (v) => `${v.R} formda geliyor`, (v) => `Son ${v.n} maçlarının ${v.g} tanesini kazandılar.`],
    ['M2', (v) => v.g >= 3, (v) => `Karşında iyi giden bir takım var`, (v) => `${v.R} son ${v.n} maçta ${v.puan} puan topladı ve ${v.sira}. sırada.`],
    ['M3', (v) => !v.g, (v) => `${v.R} galibiyete hasret`, (v) => `Son ${v.n} maçta hiç kazanamadılar. Sıraları ${v.sira}.`],
    ['M4', (v) => !v.g, (v) => `Rakip puan toplamakta zorlanıyor`, (v) => `${v.R} son ${v.n} maçtan yalnız ${v.puan} puan çıkardı.`],
  ],
  rkIlk: [
    ['N1', (v) => v.s === 'M', (v) => `${v.R} ile görülecek hesap`, (v) => `Sezondaki ilk maçınızı ${v.a}–${v.b} kaybetmiştin. Şimdi ikinci perde.`],
    ['N2', (v) => v.s === 'M', (v) => `Rövanş haftası`, (v) => `${v.R} ilk maçta ${v.b} gol atıp kazanmıştı, skor ${v.a}–${v.b}.`],
    ['N3', (v) => v.s === 'G', (v) => `${v.R} intikam peşinde`, (v) => `İlk maçta onları ${v.a}–${v.b} yenmiştin.`],
    ['N4', (v) => v.s === 'G', (v) => `Bir kez yaptın, yine yapabilirsin`, (v) => `${v.R} karşısındaki ilk maç ${v.a}–${v.b} senindi.`],
    ['N5', (v) => v.s === 'B', (v) => `${v.R} ile yarım kalan iş`, (v) => `İlk maç ${v.a}–${v.b} berabere bitmişti.`],
  ],
  rkGecmis: [
    ['O1', 0, (v) => `${v.R} ile eski defter`, (v) => `Önceki sezonlarda ${v.mac} kez oynadınız: ${v.g} galibiyet, ${v.ber} beraberlik, ${v.m} yenilgi.`],
    ['O2', 0, (v) => `Bu eşleşmenin geçmişi var`, (v) => `${v.R} ile önceki ${v.mac} maçta ${v.at} gol attın, ${v.ye} gol yedin.`],
  ],
  rkKirmizi: [
    ['P1', 0, (v) => `${v.R} geçen maçı eksik bitirdi`, (v) => `${v.o} ${v.dk}. dakikada kırmızı kart gördü.`],
    ['P2', 0, (v) => `Rakipte kart derdi`, (v) => `${v.R} oyuncusu ${v.o} son maçta oyundan atıldı.`],
  ],
  rkSakat: [
    ['Q1', 0, (v) => `${v.R} takımında sakatlık`, (v) => `${v.o} son maçta ${v.dk}. dakikada oyunu bıraktı.`],
    ['Q2', 0, (v) => `Rakibinin canı sıkkın`, (v) => `${v.R} son maçında ${v.o} sakatlandı.`],
    ['Q3', 0, (v, e) => `${e(v.R, 'de')} revir kapısı açıldı`, (v) => `Son maçın ${v.dk}. dakikasında yerde kalan isim ${v.o} idi.`],
  ],
  hoca: [
    ['R1', 0, (v) => `${v.K} teknik direktörünü değiştirdi`, (v) => `${v.eski} gitti, yerine ${v.yeni} geldi. Takım ${v.sira}. sırada.`],
    ['R2', 0, (v, e) => `${e(v.K, 'de')} yeni dönem`, (v) => `Takımı artık ${v.yeni} çalıştıracak. ${v.eski} ile yollar ayrıldı.`],
    ['R3', 0, (v) => `${v.eski} koltuğunu kaybetti`, (v) => `${v.K} ${v.sira}. sıradayken karar verdi. Yeni isim ${v.yeni}.`],
  ],
  gelen: [
    ['S1', (v) => v.nakit > 0, (v) => `${v.o} artık senin oyuncun`, (v) => `${v.K} kulübünden geldi, ödediğin bedel ${v.para}.`],
    ['S2', 0, (v) => `Kadroya yeni yüz: ${v.o}`, (v) => `Eski kulübü ${v.K}. İlk maçı ${v.etki}. haftada olabilir.`],
    ['S3', 0, (v) => `İmzalar atıldı`, (v) => `${v.o} ${v.K} formasını çıkardı, seninkini giydi.`],
    ['S4', 0, (v) => `Kadroya serbest oyuncu: ${v.o}`, (v) => `Bedeli ${v.para}. İlk maçı ${v.etki}. haftada olabilir.`],
    ['S5', 0, (v, e) => `${e(v.o, 'le')} anlaştın`, (v) => `Serbest oyuncuydu, bedeli ${v.para}.`],
  ],
  giden: [
    ['U1', (v) => v.nakit > 0, (v, e) => `${v.o} ${e(v.K, 'e')} gitti`, (v) => `Kasana vergi düşülmeden ${v.para} yazıldı.`],
    ['U2', 0, (v) => `${v.o} ile vedalaştın`, (v) => `Yeni adresi ${v.K}. ${v.etki}. haftadan itibaren rakibin.`],
    ['U3', 0, (v) => `Kadronda bir dolap boşaldı`, (v) => `${v.o} bundan sonra ${v.K} için oynayacak.`],
  ],
  gidenGol: [
    ['V1', 0, (v) => `Sattığın ${v.o} gol attı`, (v) => `${v.K} formasıyla ${v.R} karşısında ağları buldu.`],
    ['V2', (v) => v.n > 1, (v) => `${v.o} yeni evinde gülüyor`, (v) => `${v.K} için attığı gol sayısı ${v.n} oldu.`],
    ['V3', 0, (v) => `Eski oyuncundan selam var`, (v) => `${v.o} bu hafta ${v.dk}. dakikada golünü attı, forması ${v.K}.`],
  ],
  gelenGol: [
    ['X1', (v, q) => q.para, (v) => `${v.o} parasını çıkarmaya başladı`, (v) => `Senin formanla ilk golünü ${v.R} maçında attı.`],
    ['X2', 0, (v) => `Transferin golle açıldı`, (v) => `${v.o} ${v.dk}. dakikada ağları buldu, bu senin takımındaki ilk golü.`],
  ],
  degerArt: [
    ['W1', 0, (v, e) => `${e(v.o, 'in')} değeri arttı`, (v) => `${v.eski} idi, şimdi ${v.yeni}. ${v.neden}`],
    ['W2', 0, (v) => `Kadrondaki en büyük yükseliş ${v.o}`, (v) => `Yeni değeri ${v.yeni}, artış ${v.fark}.`],
    ['W3', 0, (v) => `Pazarda gözler ${v.o} üstünde`, (v) => `Değer listesi yenilendi: ${v.eski} yerine ${v.yeni}.`],
    ['W4', 0, (v) => `${v.o} pahalandı`, (v) => `Son güncellemede ${v.fark} birden kazandı ve ${v.yeni} oldu.`],
  ],
  degerDus: [
    ['Y1', 0, (v) => `${v.o} değer kaybetti`, (v) => `${v.eski} olan değeri ${v.yeni} oldu. ${v.neden}`],
    ['Y2', 0, (v, e) => `Pazar ${e(v.o, 'e')} soğuk baktı`, (v) => `Kaybı ${v.fark}, yeni değeri ${v.yeni}.`],
  ],
  degerLig: [
    ['Z1', 0, (v) => `Ligin en çok değerlenen oyuncusu ${v.o}`, (v) => `${v.K} oyuncusunun değeri ${v.eski} iken ${v.yeni} oldu.`],
    ['Z2', 0, (v, e) => `${v.K} hazine buldu`, (v) => `${v.o} son güncellemede ${v.fark} değer kazandı, ligde ondan çok artan yok.`],
    ['Z3', 0, (v) => `Değer listesinde haftanın sıçraması`, (v) => `${v.o} (${v.K}) ${v.yeni} oldu, artış ${v.fark}.`],
  ],
  karar: [
    ['a1', (v) => v.o && v.dk >= 45 && v.gol, (v) => `${v.o} cevabını golle verdi`, (v) => `“${v.sec}” demiştin. ${v.R} maçında ${v.gol} gol attı.`],
    ['a2', (v) => v.o && v.dk >= 45, (v) => `${v.o} ${v.dk} dakika sahadaydı`, (v) => `Maçtan önceki sözün “${v.sec}” idi. ${v.R} maçı ${v.a}–${v.b} bitti.`],
    ['a3', (v) => v.o && v.dk >= 45, (v) => `Konuştuğun ${v.o} oynadı`, (v) => `Ona “${v.sec}” demiştin; maçta ${v.dk} dakika kaldı, takım ${v.a}–${v.b} ile ayrıldı.`],
    ['a4', (v) => v.o && v.dk >= 45, (v) => `Kararının ardından ${v.o}`, (v) => `“${v.sec}” cevabından sonra ${v.R} karşısında ${v.dk} dakika forma giydi.`],
    ['a5', (v) => v.o && v.dk > 0 && v.dk < 45, (v) => `${v.o} kısa süre aldı`, (v) => `“${v.sec}” dediğin oyuncu ${v.R} maçında ${v.dk} dakika oynadı.`],
    ['a6', (v) => v.o && !v.dk, (v) => `${v.o} kenarda kaldı`, (v) => `“${v.sec}” demiştin, ${v.R} maçında hiç süre almadı.`],
    ['a7', (v) => v.o && !v.dk, (v, e) => `Tribün ${e(v.o, 'i')} göremedi`, (v) => `Verdiğin cevap “${v.sec}” idi. Maç onsuz ${v.a}–${v.b} bitti.`],
    ['a8', (v) => v.o && !v.dk, (v) => `${v.o} hâlâ sırasını bekliyor`, (v) => `Aranızdaki konuşma “${v.sec}” diye kapanmıştı, bu hafta sahaya çıkmadı.`],
    ['aA', (v) => !v.o && v.s === 'G', (v) => `“${v.sec}” dedin, galibiyet geldi`, (v) => `${v.R} maçı ${v.a}–${v.b} bitti. ${v.etki}`],
    ['aB', (v) => !v.o && v.s === 'G', (v) => `Kararından sonra üç puan`, (v) => `Konu “${v.konu}” idi, cevabın “${v.sec}”. Skor ${v.a}–${v.b}.`],
    ['aC', (v) => !v.o && v.s === 'G', (v) => `Kararın üstüne bir galibiyet`, (v) => `“${v.sec}” cevabından sonraki ilk maçta ${v.R} ${v.a}–${v.b} yenildi. ${v.etki}`],
    ['aD', (v) => !v.o && v.s === 'G', (v) => `Haftayı doğru kapattın`, (v) => `Önce “${v.sec}” dedin, sonra ${v.R} karşısında kazandın. ${v.etki}`],
    ['aE', (v) => !v.o && v.s === 'B', (v) => `“${v.sec}” sonrası bir puan`, (v) => `${v.R} ile ${v.a}–${v.b} berabere kaldın. ${v.etki}`],
    ['aF', (v) => !v.o && v.s === 'B', (v) => `Karar verildi, maç berabere`, (v) => `“${v.konu}” için “${v.sec}” demiştin. ${v.R} maçında puanlar paylaşıldı.`],
    ['aG', (v) => !v.o && v.s === 'B', (v) => `Ne iyi ne kötü bir hafta`, (v) => `Cevabın “${v.sec}” olmuştu, sahadan ${v.a}–${v.b} çıktı. ${v.etki}`],
    ['aH', (v) => !v.o && v.s === 'M', (v) => `“${v.sec}” dedin, maç kayıp`, (v) => `${v.R} ${v.b}–${v.a} kazandı. ${v.etki}`],
    ['aI', (v) => !v.o && v.s === 'M', (v) => `Karar başka, sonuç başka`, (v) => `“${v.konu}” sorusuna “${v.sec}” demiştin; ${v.R} karşısında yenildin.`],
    ['aJ', (v) => !v.o && v.s === 'M', (v) => `Seçimin yenilgiye çare olmadı`, (v) => `“${v.sec}” cevabından sonraki maç ${v.a}–${v.b} bitti. ${v.etki}`],
    ['aK', (v) => !v.o && v.s === 'M', (v) => `Zor haftanın ardından`, (v) => `Takıma “${v.sec}” demiştin, ${v.R} maçında puan çıkmadı. ${v.etki}`],
    ['aL', (v) => !v.o, (v) => `Cevabın kulüpte yankı buldu`, (v) => `“${v.konu}” başlığında “${v.sec}” dedin. ${v.etki}`],
    ['aM', (v) => v.o, (v) => `${v.o} ile konuşmanın izi`, (v) => `Sözün “${v.sec}” idi. ${v.etki}`],
    ['aN', 0, (v) => `Maçtan önceki kararın`, (v) => `“${v.konu}” demişlerdi, “${v.sec}” demiştin. Sonraki maç ${v.a}–${v.b} bitti.`],
    ['aO', 0, (v) => `Verdiğin söz unutulmadı`, (v) => `“${v.sec}” cevabının üstünden bir maç geçti: ${v.R}, ${v.a}–${v.b}.`],
  ],
  soylenti: [
    ['p1', 0, (v) => `${v.K} ${v.o} ile ilgileniyor`, (v) => `Satışa koyduğun oyuncu için konuşuyorlar. ${v.gerekce}`],
    ['p2', 0, (v, e) => `${e(v.o, 'in')} adı ${v.K} ile anılıyor`, (v) => `Listene bakan kulüp ciddi. ${v.gerekce}`],
    ['p3', 0, (v) => `Satış listen ses getirdi`, (v) => `${v.K}, ${v.o} için kapını çaldı. ${v.gerekce}`],
    ['p4', 0, (v) => `${v.K} teklif masasında`, (v) => `İstedikleri oyuncu ${v.o}. ${v.gerekce}`],
    ['p5', 0, (v) => `${v.o} için bir talip var`, (v) => `Talip ${v.K}. ${v.gerekce}`],
    ['p6', 0, (v) => `Vitrindeki oyuncun ${v.o}`, (v) => `${v.K} onu kadrosuna katmak istiyor. ${v.gerekce}`],
  ],
  soylentiSon: [
    ['t1', (v) => v.durum === 'satildi', (v) => `${v.o} söylentisi gerçek oldu`, (v) => `Anlaşma tamam, yeni kulübü ${v.K}.`],
    ['t2', (v) => v.durum === 'olmadi', (v) => `${v.o} söylentisi boş çıktı`, (v) => `${v.K} ile anlaşma olmadı, oyuncu kadronda.`],
    ['t3', (v) => v.durum === 'olmadi', (v, e) => `${e(v.K, 'den')} ses kesildi`, (v) => `${v.o} için konuşulanlar sonuçsuz kaldı.`],
  ],
  hafta: [
    ['e1', (v) => v.evg > 0, (v) => `Haftada ${v.gol} gol atıldı`, (v) => `${v.mac} maçın ${v.evg} tanesini ev sahipleri kazandı.`],
    ['e2', 0, (v) => `Haftanın dökümü`, (v) => `${v.mac} maç, ${v.gol} gol, ${v.ber} beraberlik. En erken gol ${v.erken}. dakikada geldi.`],
    ['e3', (v) => v.depg > v.evg, (v) => `Deplasmanlar bu hafta konuştu`, (v) => `Konuk takımlar ${v.depg} maç kazandı, ev sahipleri ${v.evg}.`],
    ['e4', 0, (v) => `Kartlar ve goller`, (v) => `${v.mac} maçta ${v.sari} sarı, ${v.kir} kırmızı kart çıktı; toplam ${v.gol} gol var.`],
    ['e5', 0, (v) => `Lig bu hafta böyle geçti`, (v) => `Gol sayısı ${v.gol}, berabere biten maç ${v.ber}. En erken gol: ${v.erken}. dakika.`],
    ['e6', 0, (v) => `Rakamlarla bu hafta`, (v) => `Ev sahibi galibiyeti ${v.evg}, konuk galibiyeti ${v.depg}, beraberlik ${v.ber}.`],
    ['e7', (v) => v.ber > 0, (v) => `Ağlar ${v.gol} kez havalandı`, (v) => `Hakemler ${v.sari} sarı kart gösterdi, ${v.ber} maçın kazananı çıkmadı.`],
    ['e8', (v) => v.depg > 0, (v) => `Bir haftanın ardından`, (v) => `Oynanan ${v.mac} maçtan ${v.depg} tanesi deplasman takımının oldu.`],
    ['e9', 0, (v) => `Kısa kısa lig`, (v) => `İlk gol ${v.erken}. dakikada, toplam gol ${v.gol}, kırmızı kart ${v.kir}.`],
    ['eA', 0, (v) => `Haftayı sayılar anlatıyor`, (v) => `${v.evg} ev sahibi, ${v.depg} konuk galibiyeti; ${v.gol} gol.`],
    ['eB', 0, (v) => `Sahalarda neler oldu`, (v) => `${v.gol} golün yanında ${v.sari} sarı ve ${v.kir} kırmızı kart vardı.`],
  ],
  kupa: [
    ['x1', (v) => v.pen, (v) => `${v.tur} turunda penaltılar konuştu`, (v) => `${v.E} ile ${v.D} maçını penaltılarla ${v.K} kazandı.`],
    ['x2', 0, (v) => `Kupada ${v.tur} tamam`, (v) => `Tur atlayanlardan biri ${v.K}; elenen ${v.L}.`],
    ['x3', 0, (v) => `${v.K} kupada yoluna devam ediyor`, (v) => `${v.L} takımını ${v.tur} turunda geride bıraktı.`],
    ['x4', (v) => v.son, (v) => `Kupa ${v.K} müzesinde`, (v) => `Finalde ${v.L} yenildi.`],
  ],
  kupaBen: [
    ['v1', (v) => v.gecti && !v.son && v.tur !== 'yarı final', (v) => `Kupada bir tur daha`, (v) => `${v.R} elendi, ${v.tur} geride kaldı.`],
    ['v4', (v) => v.gecti && v.tur === 'yarı final', () => `Kupada finaldesin`, (v) => `Yarı finalde ${v.R} elendi. Kupaya tek maç kaldı.`],
    ['v2', (v) => v.gecti && v.son, (v) => `Kupa senin`, (v) => `Finalde ${v.R} karşısında kazandın.`],
    ['v3', (v) => !v.gecti && !v.son, (v) => `Kupaya veda ettin`, (v) => `${v.tur === 'yarı final' ? 'Yarı finalde' : v.tur === 'çeyrek final' ? 'Çeyrek finalde' : `${v.tur} turunda`} ${v.R} seni eledi.`],
    ['v5', (v) => !v.gecti && v.son, () => `Kupa finalini kaybettin`, (v) => `Kupayı ${v.R} kaldırdı.`],
  ],
  gecenSezon: [
    ['m1', (v, q) => !q.ben, (v) => `Son şampiyon ${v.K}`, (v) => `${v.sezon} sezonunu ${v.p} puanla ilk sırada bitirdiler. Sen ${v.sira}. oldun.`],
    ['m2', (v) => v.gk && v.gkn, (v) => `Geçen sezonun gol kralı ${v.gk}`, (v) => `${v.gkn} gol attı. Bu sezon tahtına talip çok.`],
    ['m3', (v, q) => q.ben, () => `Geçen sezonun şampiyonu sensin`, (v) => `${v.sezon} sezonunu ${v.p} puanla ilk sırada bitirdin. Şimdi unvanını koruma zamanı.`],
  ],
};
export const KALIP_SAYISI = Object.values(T).reduce((t, l) => t + l.length, 0);

 
const bu = (lig) => lig.sezon || null;
const kirpAd = (s) => String(s || '').trim();
function hafizaAc(lig) {
  const ids = lig.takimlar.map((t) => t.id);
  return { seq: Object.fromEntries(ids.map((i) => [i, []])), gol: new Map(), golT: new Map(), zf: null, benLider: false, kim: new Map(), takimGol: Object.fromEntries(ids.map((i) => [i, 0])), sira: null, lider: null, son: null, kral: null, golAtan: new Set(), yeniGol: {}, kul: new Map(), sonTur: [], konu: new Map() };
}
const say = (l, f) => { let n = 0; for (let i = l.length - 1; i >= 0 && f(l[i]); i--) n++; return n; };
const zar = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };

 
function adaylar(lig, kur, L, H, w, ar) {
  const ad = (id) => (H.dz.T.get(id) || {}).ad || '', mac = H.dz.W[w] || [], A = [];
  const kapandi = w < (lig.fikstur || []).length && (((lig.gelisimDefteri || {}).islenenSezonlar) || []).includes(bu(lig)), yasi = (o) => o.yas - (kapandi ? 1 : 0);    
  const kaleci = (xi) => { const i = (xi || [])[0], x = i && oyn(i), ad = x ? (x.o.mevki === 'KL' ? x.o.ad : '') : H.dz.A.get(i); return ad ? { id: i, ad } : null; };    
  const pusu = (tur, onem, v, kaynak, ek_ = {}) => A.push({ tur, onem, v, kaynak: { alan: 'sonuclar', hafta: w, ...kaynak }, ...ek_ });
  const oncekiSira = H.sira;
  const oyn = (id) => H.dz.O.get(id) || null;
   
  const yildiz = [];
  for (const m of mac) {
    const G = (m.olaylar || []).filter((o) => o.tur === 'gol');
    for (const [id, r, a, b] of [[m.ev, m.dep, m.evGol, m.depGol], [m.dep, m.ev, m.depGol, m.evGol]]) { if (!H.seq[id]) continue; H.seq[id].push({ w, r, a, b, s: a > b ? 'G' : a < b ? 'M' : 'B', ev: id === m.ev }); H.takimGol[id] += a; }
    const say1 = {}; for (const o of G) if (o.oyuncuId) { H.gol.set(o.oyuncuId, (H.gol.get(o.oyuncuId) || 0) + 1); H.golT.set(o.oyuncuId + '|' + o.takim, (H.golT.get(o.oyuncuId + '|' + o.takim) || 0) + 1); H.kim.set(o.oyuncuId, { ad: o.oyuncu, takim: o.takim }); (say1[o.oyuncuId] = say1[o.oyuncuId] || []).push(o); }
    for (const [id, l] of Object.entries(say1)) yildiz.push({ id, l, m });
  }
  const tablo = L.puanDurumu({ ...lig, sonuclar: H.dz.W.slice(0, w + 1).flat() }, kur), sira = Object.fromEntries(tablo.map((r, i) => [r.id, i + 1])), P = Object.fromEntries(tablo.map((r) => [r.id, r]));
  const kral = [...H.gol].filter(([id]) => H.kim.get(id)).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)), kralSira = (id) => 1 + kral.filter((x) => x[1] > (H.gol.get(id) || 0)).length;
  const tGol = (id, t) => H.golT.get(id + '|' + t) || 0, enGolcu = (t) => { let e = null, n = 0; for (const [k, x] of H.golT) { const j = k.lastIndexOf('|'); if (k.slice(j + 1) !== t) continue; if (!e || x > e[1]) { e = [k.slice(0, j), x]; n = 1; } else if (x === e[1]) n++; } return n === 1 ? e : null; };
  const golDk = (m, id) => (m.olaylar || []).filter((o) => o.tur === 'gol' && (!id || o.takim === id));
   
  const dis = mac.filter((m) => m.ev !== BEN && m.dep !== BEN), fark = (m) => Math.abs(m.evGol - m.depGol);
  const enF = mac.length ? Math.max(...mac.map(fark)) : 0, F = dis.filter((m) => fark(m) === enF)[0];
  if (F && enF >= 3 && mac.filter((m) => fark(m) === enF).length === 1) { const k = F.evGol > F.depGol ? 'ev' : 'dep', K = F[k], X = k === 'ev' ? F.dep : F.ev, g = golDk(F, K), c = {}; g.forEach((o) => { if (o.oyuncuId) c[o.oyuncuId] = [(c[o.oyuncuId] || [0])[0] + 1, o.oyuncu]; }); const y = Object.values(c).sort((p, q) => q[0] - p[0])[0] || [0, ''];
    if (g.length) pusu('sonuc', 44 + enF * 8, { K: ad(K), L: ad(X), a: Math.max(F.evGol, F.depGol), b: Math.min(F.evGol, F.depGol), ilk: Math.min(...g.map((o) => o.dakika)), ikinci: g.filter((o) => o.dakika > 45).length, isim: Object.keys(c).length, yildizGol: y[0], yildiz: y[1] }, { ev: F.ev, dep: F.dep }, { ki: [K, X], q: { tekYildiz: Object.values(c).filter((x) => x[0] === y[0]).length === 1, ilkAtan: Math.min(...g.map((o) => o.dakika)) < Math.min(Infinity, ...golDk(F, X).map((o) => o.dakika)) } }); }
  const Y = dis.slice().sort((a, b) => b.evGol + b.depGol - a.evGol - a.depGol)[0];
  if (Y && Y.evGol + Y.depGol >= 6 && Y !== F && mac.every((m) => m.evGol + m.depGol <= Y.evGol + Y.depGol)) pusu('golluMac', 40 + (Y.evGol + Y.depGol) * 4, { E: ad(Y.ev), D: ad(Y.dep), a: Y.evGol, b: Y.depGol, top: Y.evGol + Y.depGol, sonGol: Math.max(0, ...golDk(Y).map((o) => o.dakika)) }, { ev: Y.ev, dep: Y.dep }, { ki: [Y.ev, Y.dep], q: { tek: mac.filter((m) => m.evGol + m.depGol === Y.evGol + Y.depGol).length === 1 } });
  if (oncekiSira && w >= 5) { const sf = (m) => { const K = m.evGol > m.depGol ? m.ev : m.dep; return oncekiSira[K] - oncekiSira[K === m.ev ? m.dep : m.ev]; }, s = dis.filter((m) => m.evGol !== m.depGol).map((m) => { const K = m.evGol > m.depGol ? m.ev : m.dep, X = K === m.ev ? m.dep : m.ev; return { m, K, X, f: oncekiSira[K] - oncekiSira[X] }; }).sort((a, b) => b.f - a.f)[0];
    if (s && s.f >= 8) pusu('surpriz', 42 + s.f * 3, { K: ad(s.K), L: ad(s.X), a: Math.max(s.m.evGol, s.m.depGol), b: Math.min(s.m.evGol, s.m.depGol), ks: oncekiSira[s.K], ls: oncekiSira[s.X], fark: s.f, dep: s.K === s.m.dep }, { ev: s.m.ev, dep: s.m.dep }, { ki: [s.K, s.X], q: { tek: mac.filter((m) => m.evGol !== m.depGol && sf(m) >= s.f).length === 1 } }); }
   
  const kazS = lig.takimlar.map((t) => say(H.seq[t.id], (x) => x.s === 'G')), enS = Math.max(0, ...kazS), enSTek = kazS.filter((x) => x === enS).length === 1;
  for (const t of lig.takimlar) {
    if (t.id === BEN) continue; const l = H.seq[t.id], s = l[l.length - 1]; if (!s || s.w !== w) continue; const kaz = say(l, (x) => x.s === 'G'), yen = say(l, (x) => x.s !== 'M'), kay = say(l, (x) => x.s === 'M'), siz = say(l, (x) => x.s !== 'G'), ks = say(l, (x) => !x.b), on = say(l.slice(0, -1), (x) => x.s !== 'M');
    const o = { K: t.ad, R: ad(s.r), a: s.a, b: s.b, sira: sira[t.id] }, kay_ = { takim: t.id }, ki = { ki: [t.id] };
    if (kaz >= 4) pusu('seri', 34 + kaz * 6, { ...o, n: kaz, atilan: l.slice(-kaz).reduce((q, x) => q + x.a, 0) }, kay_, { ...ki, q: { enSeri: kaz === enS && enSTek } });
    else if (yen >= 8) pusu('yenilmez', 26 + yen * 3, { ...o, n: yen, g: l.slice(-yen).filter((x) => x.s === 'G').length }, kay_, ki);
    if (kay >= 4) pusu('dusus', 30 + kay * 6, { ...o, n: kay, yenen: l.slice(-kay).reduce((q, x) => q + x.b, 0) }, kay_, ki);
    else if (siz >= 7) pusu('susuz', 24 + siz * 3, { ...o, n: siz, ber: l.slice(-siz).filter((x) => x.s === 'B').length }, kay_, { ...ki, q: { kazandi: siz < l.length } });
    if (s.s === 'M' && on >= 6) pusu('seriBitti', 40 + on * 3, { ...o, n: on, a: s.b, b: s.a }, kay_, { ki: [t.id, s.r] });
    if (ks >= 3) { const m = mac.find((x) => x.ev === t.id || x.dep === t.id), xi = (m.ev === t.id ? m.evOnbirId : m.depOnbirId) || [], kl = kaleci(xi); if (kl) pusu('kale', 26 + ks * 6, { ...o, n: ks, kl: kl.ad }, kay_, ki); }
  }
   
  const bir = tablo[0], iki = tablo[1], dipte = tablo[tablo.length - 1];
  if (oncekiSira && w >= 4 && bir) {
     
    const eski = H.lider, benB = bir.id === BEN, zf = bir.P - iki.P, zk = { alan: 'puanDurumu', takim: bir.id }, zq = { q: { artti: !!H.zf && H.zf.id === bir.id && zf > H.zf.fark, ikBen: iki.id === BEN } }, zv = { K: bir.ad, ik: iki.ad, p: bir.P, fark: zf }; if (!benB) H.benLider = false;
    if (w >= (lig.fikstur || []).length) pusu('zirveFark', benB ? 98 : 88, zv, zk, { ki: [bir.id, iki.id], ...zq, yuva: 'Şampiyon', sart: true, sec: benB ? ['T1', 'T2'] : ['T3', 'T4', 'T5'] });
    else if (eski && eski !== bir.id) pusu('zirve', benB ? 190 : eski === BEN ? 180 : 74, { K: bir.ad, E: ad(eski), p: bir.P, ik: iki.ad, es: sira[eski], R: ad(H.seq[bir.id].slice(-1)[0].r) }, { ...zk, eski }, { ki: [bir.id, eski], benZ: benB, sart: benB || eski === BEN, sec: benB ? ['l5', 'l6', 'lA', 'lC'] : eski === BEN ? ['l7', 'l8', 'l9', 'lD'] : ['l1', 'l2', 'l3', 'l4'] });
    else if (benB) pusu('zirveFark', H.benLider ? 38 : 76, zv, zk, { ki: [BEN, iki.id], ...zq, benZ: true, sec: ['f5', 'f6', 'f7', 'f8'] });
    else if (w >= 10) pusu('zirveFark', zf === 0 ? 40 : 30, zv, zk, { ki: [bir.id, iki.id], ...zq, sec: ['f1', 'f2', 'f3', 'f4'] });
    if (H.son && H.son !== dipte.id && w >= 8) { const bd = dipte.id === BEN || H.son === BEN; pusu('dip', bd ? 68 : 40, { K: dipte.ad, E: ad(H.son), p: dipte.P }, { alan: 'puanDurumu', takim: dipte.id, eski: H.son }, { ki: bd ? [dipte.id, H.son] : [dipte.id], sec: dipte.id === BEN ? ['k4'] : H.son === BEN ? ['k5'] : ['k1', 'k2', 'k3'] }); }
    const c = tablo.filter((r) => r.id !== BEN).map((r) => ({ id: r.id, f: oncekiSira[r.id] - sira[r.id] })).sort((a, b) => b.f - a.f)[0], cs = c && H.seq[c.id].slice(-1)[0]; if (c && c.f >= 4 && cs && cs.w === w && cs.s === 'G' && w >= 5) pusu('cikis', 26 + c.f * 5, { K: ad(c.id), fark: c.f, eski: oncekiSira[c.id], sira: sira[c.id], R: ad(cs.r), a: cs.a, b: cs.b }, { alan: 'puanDurumu', takim: c.id }, { ki: [c.id], q: { tek: tablo.filter((r) => oncekiSira[r.id] - sira[r.id] >= c.f).length === 1 } });
  }
   
  const tekKral = kral.length > 1 && kral[0][1] > kral[1][1] ? kral[0][0] : null, takimOf = (id) => H.kim.get(id).takim;
  if (tekKral && H.kral && H.kral !== tekKral && w >= 5) pusu('golKral', 66, { o: H.kim.get(tekKral).ad, K: ad(takimOf(tekKral)), n: kral[0][1], ik: H.kim.get(kral[1][0]).ad, in: kral[1][1] }, { oyuncu: tekKral, ikinci: kral[1][0] }, { oid: tekKral, ki: [takimOf(tekKral)], q: { tekIk: !kral[2] || kral[2][1] < kral[1][1] } });
  if (tekKral) H.kral = tekKral;
  for (const { id, l, m } of yildiz.slice().sort((a, b) => b.l.length - a.l.length || (a.id < b.id ? -1 : 1))) {
    const t = l[0].takim, r = t === m.ev ? m.dep : m.ev, a = t === m.ev ? m.evGol : m.depGol, b = t === m.ev ? m.depGol : m.evGol, n = H.gol.get(id), o = l[0].oyuncu, kay_ = { oyuncu: id, ev: m.ev, dep: m.dep }, g = { oid: id, ki: [t] };
    if (l.length >= 3 && a > b) pusu('hatTrick', 60 + l.length * 6 + (t === BEN ? 15 : 0), { o, K: ad(t), R: ad(r), n: l.length, a, b, dk: l.map((x) => x.dakika).join(', ').replace(/, ([^,]*)$/, ' ve $1') }, kay_, { ...g, q: { tek: yildiz.filter((x) => x.l.length >= l.length).length === 1 } });
    if (t !== BEN && [10, 15, 20, 25, 30].some((q) => n >= q && n - l.length < q)) pusu('golBin', 38 + n, { o, K: ad(t), R: ad(r), n, mac: w, sira: kralSira(id), takim: H.takimGol[t] }, kay_, { ...g, q: { hepsi: tGol(id, t) === n } });
    const s = oyn(id); if (s && yasi(s.o) <= 20 && n >= 3 && t !== BEN) pusu('genc', 24 + n * 2, { o, K: ad(t), R: ad(r), n, yas: yasi(s.o) }, kay_, { ...g, q: { tek: kral.filter(([i, x]) => x >= n && oyn(i) && yasi(oyn(i).o) <= 20).length === 1 } });
  }
   
  { const en = ar.macinOyuncusu && mac.map((m) => ar.macinOyuncusu(m, kur)).filter(Boolean).sort((a, b) => b.macPuani - a.macPuani); if (en && en.length && Number.isFinite(Number(en[0].macPuani)) && (en.length < 2 || en[0].macPuani > en[1].macPuani)) pusu('haftaOyuncu', 34 + (en[0].takim === BEN ? 22 : 0), { o: en[0].ad, K: ad(en[0].takim), puan: String(en[0].macPuani).replace('.', ',') }, { alan: 'odulDefteri', oyuncu: en[0].oyuncuId }, { oid: en[0].oyuncuId, ki: [en[0].takim] }); }
   
  const bl = H.seq[BEN] || [], bs = bl[bl.length - 1], bm = mac.find((m) => m.ev === BEN || m.dep === BEN);
  if (bs && bs.w === w && bm) {
    const o = { R: ad(bs.r), a: bs.a, b: bs.b, sira: sira[BEN] }, k = { takim: BEN }, ki = { ki: [BEN] }, kaz = say(bl, (x) => x.s === 'G'), siz = say(bl, (x) => x.s !== 'G'), once = say(bl.slice(0, -1), (x) => x.s !== 'G'), ks = say(bl, (x) => !x.b);
    if (kaz >= 3 || (kaz === 1 && once >= 3)) { const d = bl.slice(-kaz); pusu('benSeri', 58 + (kaz >= 3 ? kaz * 5 : once * 2), { ...o, n: kaz, once: kaz === 1 ? once : 0, atilan: d.reduce((q, x) => q + x.a, 0), yenen: d.reduce((q, x) => q + x.b, 0) }, k, { ...ki, sec: kaz >= 3 ? ['B1', 'B2', 'B3'] : ['B4', 'B5'] }); }
    if (siz >= 4) { const d = bl.slice(-siz); pusu('benSusuz', 40 + siz * 2, { ...o, n: siz, atilan: d.reduce((q, x) => q + x.a, 0), puan: d.filter((x) => x.s === 'B').length }, k, ki); }
    if (oncekiSira && w >= 3 && Math.abs(oncekiSira[BEN] - sira[BEN]) >= 3) pusu('benSira', 46 + Math.abs(oncekiSira[BEN] - sira[BEN]) * 3, { eski: oncekiSira[BEN], sira: sira[BEN], fark: Math.abs(oncekiSira[BEN] - sira[BEN]), p: P[BEN].P }, { alan: 'puanDurumu', takim: BEN }, ki);
    const gl = golDk(bm).filter((x) => x.oyuncuId).sort((x, y) => x.dakika - y.dakika), sg = golDk(bm).sort((x, y) => x.dakika - y.dakika).pop();
    if (sg && sg.dakika >= 85 && sg.oyuncuId && ((bs.s === 'B' && sg.takim === BEN) || (Math.abs(bs.a - bs.b) === 1 && (sg.takim === BEN) === (bs.s === 'G')))) pusu('benSonDk', 72, { ...o, s: bs.s, dk: sg.dakika, o: sg.oyuncu }, { ev: bm.ev, dep: bm.dep, oyuncu: sg.oyuncuId }, { oid: sg.oyuncuId, ki: [BEN] });
    let kac = H.golAtan.size; for (const g of gl.filter((x) => x.takim === BEN && x.oyuncuId)) { if (!H.golAtan.has(g.oyuncuId)) { H.golAtan.add(g.oyuncuId); kac++; const tf = (lig.transferler || []).find((x) => x.kimdenId === BEN && (x.sezon || null) === bu(lig) && (x.gelenId || []).includes(g.oyuncuId)); pusu(tf ? 'gelenGol' : 'benIlkGol', tf ? 60 : 36, { ...o, o: g.oyuncu, dk: g.dakika, kac }, { ev: bm.ev, dep: bm.dep, oyuncu: g.oyuncuId, ...(tf ? { transfer: tf.hafta } : {}) }, { oid: g.oyuncuId, ki: [BEN], q: { para: !!tf && Number(tf.nakit) > 0 } }); } }
    const en = enGolcu(BEN); if (en && en[1] >= 4 && gl.some((x) => x.oyuncuId === en[0] && x.takim === BEN)) pusu('benGolcu', 42 + en[1], { ...o, o: H.kim.get(en[0]).ad, n: en[1], takim: H.takimGol[BEN], sira: kralSira(en[0]) }, { oyuncu: en[0], ev: bm.ev, dep: bm.dep }, { oid: en[0], ki: [BEN], q: { hepsi: H.gol.get(en[0]) === en[1] } });
    if (ks >= 2) { const kl = kaleci(bm.ev === BEN ? bm.evOnbirId : bm.depOnbirId); if (kl) pusu('benKale', 40 + ks * 7, { ...o, n: ks, kl: kl.ad }, k, { oid: kl.id, ki: [BEN] }); }
    for (const x of (bm.olaylar || []).filter((q) => q.takim === BEN && q.oyuncu && (q.tur === 'kirmizi' || q.tur === 'sakatlik'))) {
      const d = w === Number(lig.oynananHafta) ? ((lig.kondisyonDefteri || {}).oyuncu || {})[x.oyuncuId] : null;
      pusu(x.tur === 'kirmizi' ? 'benKirmizi' : 'benSakat', x.tur === 'kirmizi' ? 56 : 54, { ...o, o: x.oyuncu, dk: x.dakika, ...(x.tur === 'sakatlik' ? { kalan: d && d.kalanHafta > 0 ? d.kalanHafta : 0 } : {}) }, { ev: bm.ev, dep: bm.dep, oyuncu: x.oyuncuId, olay: x.tur }, { oid: x.oyuncuId, ki: [BEN], q: { tek: (bm.olaylar || []).filter((q) => q.takim === BEN && q.tur === 'kirmizi').length === 1, macVar: w < (lig.fikstur || []).length } });
    }
     
    for (const tf of (lig.transferler || []).filter((x) => x.kimdenId === BEN && (x.sezon || null) === bu(lig) && Number(x.etkiHafta) <= w)) for (const id of tf.gidenId || []) { const y = yildiz.find((q) => q.id === id && q.l[0].takim === tf.kimeId); if (y) { const n = (H.yeniGol[id] = (H.yeniGol[id] || 0) + y.l.length); pusu('gidenGol', 58, { o: y.l[0].oyuncu, K: tf.kime, R: ad(y.m.ev === tf.kimeId ? y.m.dep : y.m.ev), n, dk: y.l[0].dakika }, { ev: y.m.ev, dep: y.m.dep, oyuncu: id, transfer: tf.hafta }, { oid: id, ki: [tf.kimeId] }); } }
     
    const D = lig.kararDefteri; if (D && D.sezon === bu(lig)) for (const g of (D.gecmis || []).filter((q) => q.hafta === w - 1 && q.sec != null && q.ad)) {
      const dkl = (bm.ev === BEN ? bm.evDakika : bm.depDakika) || {}, p = g.o && ((oyn(g.o) || {}).o || (H.dz.A.get(g.o) ? { ad: H.dz.A.get(g.o) } : null)), dk = p ? Math.round(Number(dkl[g.o]) || 0) : null; if (g.o && !p) continue;
      pusu('karar', 64, { ...o, s: bs.s, sec: g.ad, konu: String(g.baslik || '').replace(/\d+-\d+/, (x) => x.replace('-', '–')), etki: (g.ozet || []).filter((x) => !/^Sözün|^Sıradaki/.test(x)).slice(0, 1).map((x) => yazi(x) + '.').join(''), o: p ? p.ad : '', dk, gol: p ? golDk(bm, BEN).filter((x) => x.oyuncuId === g.o).length : 0 }, { alan: 'kararDefteri', kararHafta: g.hafta, kod: g.kod, oyuncu: g.o || null, ev: bm.ev, dep: bm.dep }, { oid: g.o || null, ki: [BEN], sart: true });
    }
  }
   
  const hf = (lig.fikstur || [])[w], gm = (Array.isArray(hf) ? hf : (hf && hf.maclar) || []).find((m) => m && (m.ev === BEN || m.dep === BEN)), rid = gm && (gm.ev === BEN ? gm.dep : gm.ev);
  if (rid && H.seq[rid]) {
    const R = ad(rid), l = H.seq[rid], k = { takim: rid }, ki = { ki: [rid] }, en = enGolcu(rid), sm = mac.find((m) => m.ev === rid || m.dep === rid);
    if (en && en[1] >= 3) pusu('rkGolcu', 36 + en[1] * 1.5, { R, o: H.kim.get(en[0]).ad, n: en[1], takim: H.takimGol[rid] }, { ...k, oyuncu: en[0] }, { oid: en[0], ...ki });
    if (l.length >= 5) { const d = l.slice(-5), g = d.filter((x) => x.s === 'G').length; if (g >= 3 || !g) pusu('rkForm', 34 + (g ? g * 3 : 8), { R, n: 5, g, puan: g * 3 + d.filter((x) => x.s === 'B').length, sira: sira[rid] }, k, ki); }
    const il = bl.filter((x) => x.r === rid).pop(); if (il) pusu('rkIlk', il.s === 'M' ? 56 : 46, { R, a: il.a, b: il.b, s: il.s }, { ...k, ilkHafta: il.w }, ki);
    if (ar && ar.ciftFormu) { const f = ar.ciftFormu({ ...lig, sonuclar: [] }, BEN, rid); if (f && f.mac && !f.eksik && !il) pusu('rkGecmis', 50, { R, mac: f.mac, g: f.g, ber: f.b, m: f.m, at: f.attigi, ye: f.yedigi }, { alan: 'sezonArsivi', takim: rid }, ki); }
    for (const x of ((sm && sm.olaylar) || []).filter((q) => q.takim === rid && q.oyuncu && (q.tur === 'kirmizi' || q.tur === 'sakatlik'))) pusu(x.tur === 'kirmizi' ? 'rkKirmizi' : 'rkSakat', x.tur === 'kirmizi' ? 48 : 40, { R, o: x.oyuncu, dk: x.dakika }, { ev: sm.ev, dep: sm.dep, oyuncu: x.oyuncuId, olay: x.tur }, { oid: x.oyuncuId, ...ki });
  }
   
  for (const [t, l] of Object.entries(lig.hocaDefteri || {})) (Array.isArray(l) ? l : []).forEach((e, i) => { const y = l[i + 1]; if (e.cikis && e.cikis.sezon === bu(lig) && e.cikis.hafta === w && y && t !== BEN) pusu('hoca', 50 + (t === rid ? 10 : 0), { K: ad(t), eski: e.ad, yeni: y.ad, sira: sira[t] }, { alan: 'hocaDefteri', takim: t, j: i }, { ki: [t] }); });
   
  { const S = (((lig.degerDefteri || {}).g) || {}), D = []; for (const [id, l] of Object.entries(S)) { const i = l.findIndex((x) => x[0] === bu(lig) && x[1] === w); if (i > 0 && l[i][2] !== l[i - 1][2]) { const t = H.dz.kulup(id, w), s = t && { t, o: (oyn(id) || {}).o || { ad: H.dz.A.get(id) || '' } }; if (s && s.o.ad) D.push({ id, s, e: l[i - 1][2], y: l[i][2], n: l[i][3], sayi: l[i][4] }); } }
    const yz = (x) => ({ o: x.s.o.ad, K: x.s.t.ad, eski: ar.para(x.e), yeni: ar.para(x.y), fark: ar.para(Math.round(Math.abs(x.y - x.e) * 1000) / 1000), neden: ar.neden(x.n, x.sayi) }), k = (x) => ({ alan: 'degerDefteri', oyuncu: x.id }), b = D.filter((x) => x.s.t.id === BEN).sort((p, q) => q.y - q.e - (p.y - p.e)), g = D.filter((x) => x.s.t.id !== BEN).sort((p, q) => q.y - q.e - (p.y - p.e))[0], u = b[0], d = b[b.length - 1];
    if (u && u.y > u.e) pusu('degerArt', 62, yz(u), k(u), { oid: u.id, ki: [BEN] }); if (d && d.y < d.e) pusu('degerDus', 48, yz(d), k(d), { oid: d.id, ki: [BEN] }); if (g && g.y > g.e && (!u || g.y - g.e > u.y - u.e)) pusu('degerLig', 45, yz(g), k(g), { oid: g.id, ki: [g.s.t.id] }); }
   
  if (mac.length) { const g = mac.flatMap((m) => golDk(m)), ks = (t) => mac.reduce((q, m) => q + (m.olaylar || []).filter((o) => o.tur === t).length, 0); if (g.length) pusu('hafta', 12, { mac: mac.length, gol: mac.reduce((q, m) => q + m.evGol + m.depGol, 0), evg: mac.filter((m) => m.evGol > m.depGol).length, depg: mac.filter((m) => m.evGol < m.depGol).length, ber: mac.filter((m) => m.evGol === m.depGol).length, sari: ks('sari'), kir: ks('kirmizi'), erken: Math.min(...g.map((o) => o.dakika)) }, {}, {}); }
  H.sira = sira; H.lider = bir && bir.id; H.son = dipte && dipte.id;
  return A;
}
 
function pazarAdaylari(lig, w, ar) {
  const A = [], soy = [], biten = [], s = bu(lig);
  for (const t of lig.transferler || []) {
    if ((t.sezon || null) !== s || Number(t.hafta) !== w || (t.kimdenId !== BEN && t.kimeId !== BEN)) continue;
    if (t.tur === 'serbest') { (t.gelenId || []).forEach((id, i) => A.push({ tur: 'gelen', onem: 82, v: { o: t.gelen[i], para: ar.para(Number(t.alis) || 0), etki: t.etkiHafta }, kaynak: { alan: 'transferler', hafta: w, transfer: lig.transferler.indexOf(t) }, oid: id, ki: [BEN], sec: ['S4', 'S5'] })); continue; }
    const ben = t.kimdenId === BEN, gel = ben ? t.gelen : t.giden, gelId = ben ? t.gelenId : t.gidenId, git = ben ? t.giden : t.gelen, gitId = ben ? t.gidenId : t.gelenId, K = ben ? t.kime : t.kimden, kid = ben ? t.kimeId : t.kimdenId, net = (ben ? 1 : -1) * (Number(t.nakit) || 0), k = { alan: 'transferler', hafta: w, transfer: lig.transferler.indexOf(t) };
    (gelId || []).forEach((id, i) => A.push({ tur: 'gelen', onem: 82, v: { o: gel[i], K, nakit: Math.max(0, net), para: ar.para(Math.max(0, net)), etki: t.etkiHafta }, kaynak: k, oid: id, ki: [BEN, kid], sec: ['S1', 'S2', 'S3'] }));
    (gitId || []).forEach((id, i) => A.push({ tur: 'giden', onem: 82, v: { o: git[i], K, nakit: Math.max(0, -net), para: ar.para(Math.max(0, -net)), etki: t.etkiHafta }, kaynak: k, oid: id, ki: [kid] }));
  }
   
  const satis = (q) => (lig.transferler || []).find((t) => (t.sezon || null) === s && Number(t.hafta) >= q.h && ((t.kimdenId === BEN && (t.gidenId || []).includes(q.y)) || (t.kimeId === BEN && (t.tur === 'serbest' ? t.gidenId || [] : t.gelenId || []).includes(q.y))));
  const L = lig.satilik7; if (L && L.sezon === s) for (const q of L.iz || []) {
    const st = satis(q), sh = st ? Number(st.hafta) : Infinity;
    const v = { o: q.ad, K: q.kulup, gerekce: q.gerekce };
    if (q.h === w) soy.push({ tur: 'soylenti', onem: 78, v, kaynak: { alan: 'satilik7', hafta: w, no: q.no }, oid: q.y, ki: [q.kime], bitti: sh === w || !!(q.son && q.son.h === w) });
    if (q.son && q.son.h === w && q.son.durum === 'olmadi' && sh >= w && !L.iz.some((z) => z !== q && z.h === w && z.y === q.y && z.kime === q.kime))    
      biten.push({ tur: 'soylentiSon', onem: 60, v: { ...v, durum: 'olmadi' }, kaynak: { alan: 'satilik7', hafta: w, no: q.no }, oid: q.y, ki: [q.kime], bitti: sh === w });
  }
  return { is: A, soy, biten };
}
 
function pazarHaberi(H, lig, w, ar, tohum) {
  const { is, soy, biten } = pazarAdaylari(lig, w, ar), st = H.sonTur;
  const ilki = (kal) => { while (kal.length) { H.sonTur = st; const k = sec(H, kal, w, tohum)[0]; if (!k) return []; if (!kal.find((x) => x.kaynak === k.kaynak).bitti) return [k]; kal = kal.filter((x) => x.oid !== k.oid); } return []; };
  const a = ilki(soy), b = ilki(biten); let c = [];
   
  for (const n of [...new Set(is.map((x) => x.kaynak.transfer))].sort((x, y) => x - y)) { H.sonTur = st; c = sec(H, is.filter((x) => x.kaynak.transfer === n), w, tohum); if (c.length) break; } H.sonTur = st;
  return [...a, ...c, ...(c.length ? [] : b.filter((x) => !a.some((z) => z.oid === x.oid)))];
}
 
function birlestir(M_, Z) {
  const S = M_.filter((x) => x.sart), p = Z.slice(0, Math.max(1, AYAR.enCok - S.length)), kisi = new Set(p.map((x) => x.oid)), gerisi = M_.filter((x) => !x.sart && !kisi.has(x.oid));
  return [...S, ...p, ...gerisi].slice(0, AYAR.enCok).sort((a, b) => b.onem - a.onem).map((x, i) => ({ ...x, buyuk: i === 0 }));
}

 
function sec(H, A, w, tohum) {
  const once = new Set(H.sonTur), cik = [], tur = new Set(), konu = new Set();
  A.forEach((a, i) => { a.sn = i; a.puan = a.onem - (once.has(a.yuva || YUVA[a.tur]) && !a.sart ? 14 : 0) - (w - (H.konu.get(a.oid || (a.ki || [])[0]) ?? -99) <= 2 && a.oid && !a.sart ? 10 : 0) + (a.sart ? 1 : 0); });
  A.sort((a, b) => b.puan - a.puan || (a.sn < b.sn ? -1 : 1));
  const dene = (a) => {
    const yv = a.yuva || YUVA[a.tur], ob = [a.oid, ...(a.ki || []).filter((x) => x !== BEN)].filter(Boolean); if (cik.length >= AYAR.enCok || tur.has(yv) || ob.some((x) => konu.has(x))) return;    
    const L = T[a.tur].filter(([k, f]) => (!a.sec || a.sec.includes(k)) && (!f || f(a.v, a.q || {})) && !(w - (H.kul.get(k) ?? -99) < AYAR.ara)); if (!L.length) return;
     
    const D = a.tur === 'karar' ? L.filter(([k]) => !/^a[LMNO]$/.test(k)) : L, Z = D.length ? D : L, [k, , b, m] = Z[Math.floor(zar(`${tohum}|${w}|${a.tur}`) * Z.length)];
    const metin = String(m(a.v, ek)).replace(/ {2,}/g, ' ').replace(/'/g, '’').trim(), bas = kirpAd(b(a.v, ek)).replace(/'/g, '’');     if (!metin || !bas || /undefined|NaN|null/.test(bas + metin)) { console.warn('haber atlandı, kaydı eksik:', k); return; }    
    if (a.benZ) H.benLider = true; H.kul.set(k, w); tur.add(yv); ob.forEach((x) => konu.add(x)); H.konu.set(a.oid || (a.ki || [])[0], w);
    cik.push({ h: w, tur: a.tur, yuva: yv, kalip: k, baslik: bas, metin, onem: a.puan, sart: !!a.sart, oid: a.oid || null, ki: a.ki || [], deger: a.v, kaynak: a.kaynak });
  };
   
  const S = A.filter((a) => a.sart), D = A.filter((a) => !a.sart); S.forEach(dene); D.forEach(dene);
  cik.sort((a, b) => b.onem - a.onem); cik.forEach((x, i) => { x.buyuk = i === 0; }); H.sonTur = cik.map((x) => x.yuva); return cik;
}
 
function kupaAdaylari(lig, i) {
  const k = lig.kupa; if (!k || k.sezon !== bu(lig)) return null; const tr = (k.turlar || [])[i]; if (!tr || !tr.length || !tr.every((m) => m.sonuc && m.gecen)) return null;
  const ad = (id) => (lig.takimlar.find((t) => t.id === id) || {}).ad || '', turAd = { 1: 'final', 2: 'yarı final', 4: 'çeyrek final', 8: 'son 16' }[tr.length] || `${i + 1}. tur`, son = tr.length === 1, A = [];
  for (const m of tr) { const K = m.gecen, X = K === m.ev ? m.dep : m.ev, s = m.sonuc, kay = { alan: 'kupa', hafta: null, tur: i, ev: m.ev, dep: m.dep }; if (m.ev === BEN || m.dep === BEN) A.push({ tur: 'kupaBen', onem: 90, v: { R: ad(m.ev === BEN ? m.dep : m.ev), gecti: K === BEN, tur: turAd, son }, kaynak: kay, ki: [BEN], sart: true }); else A.push({ tur: 'kupa', onem: son ? 85 : s.penalti ? 60 : 50, v: { E: ad(m.ev), D: ad(m.dep), K: ad(K), L: ad(X), pen: !!s.penalti, tur: turAd, son }, kaynak: kay, ki: [K, X], ...(son ? { sec: ['x4'] } : { sec: ['x1', 'x2', 'x3'] }) }); }
  return A;
}

 
function dizin(lig) { const T_ = new Map(), O = new Map(), W = [], A = new Map(), G = []; for (const [id, x] of Object.entries((lig.kondisyonDefteri || {}).oyuncu || {})) if (x && x.ad) A.set(id, x.ad);   for (const t of lig.transferler || []) { (t.gidenId || []).forEach((id, i) => A.set(id, (t.giden || [])[i])); (t.gelenId || []).forEach((id, i) => A.set(id, (t.gelen || [])[i])); if ((t.sezon || null) === bu(lig)) G.push(t); }
 for (const t of lig.takimlar) { T_.set(t.id, t); for (const o of t.kadro || []) if (o) O.set(o.id, { o, t }); } for (const m of lig.sonuclar) (W[Number(m.hafta)] ||= []).push(m); for (let i = 0; i < W.length; i++) W[i] ||= [];
   
  const sonKulup = (id) => { let h = -1, k = null; for (let w = W.length - 1; w >= 0 && !k; w--) for (const m of W[w]) { if ((m.evDakika || {})[id] != null || (m.evOnbirId || []).includes(id)) { h = w; k = m.ev; break; } if ((m.depDakika || {})[id] != null || (m.depOnbirId || []).includes(id)) { h = w; k = m.dep; break; } }
    const g = G.filter((t) => t.tur !== 'serbest' && Number(t.hafta) >= h && ((t.gidenId || []).includes(id) || (t.gelenId || []).includes(id))).pop(); if (g) k = (g.gidenId || []).includes(id) ? g.kimeId : g.kimdenId; return (k && T_.get(k)) || null; };
   
  const kulup = (id, w) => { const g = G.find((t) => Number(t.hafta) >= w && ((t.gidenId || []).includes(id) || (t.gelenId || []).includes(id))); if (!g) return (O.get(id) || {}).t || sonKulup(id); const cikan = (g.gidenId || []).includes(id); return g.tur === 'serbest' ? (cikan ? T_.get(g.kimeId) || null : null) : T_.get(cikan ? g.kimdenId : g.kimeId) || null; };
  return { T: T_, O, W, A, kulup }; }
const kopyaH = (H) => ({ ...H, dz: null, seq: Object.fromEntries(Object.entries(H.seq).map(([k, v]) => [k, v.slice()])), gol: new Map(H.gol), golT: new Map(H.golT), kim: new Map(H.kim), takimGol: { ...H.takimGol }, golAtan: new Set(H.golAtan), yeniGol: { ...H.yeniGol }, kul: new Map(H.kul), konu: new Map(H.konu), sonTur: H.sonTur.slice() });

 
export function sezonHaberleri(lig, kur, L, ar, bel) {
  const h = Number(lig.oynananHafta) || 0, tohum = `${lig.kurulus || ''}|${bu(lig)}`, B = bel && bel.tohum === tohum && bel.w <= h ? bel : { tohum, w: 0, H: hafizaAc(lig), cik: {} }, dz = dizin(lig), once = (lig.sezonArsivi || []).slice(-1)[0];
  for (const k of Object.keys(B.cik)) if (Number(k) >= B.w) delete B.cik[k];
   
  let H = null;
  for (let w = B.w; w <= h; w++) {
    H = kopyaH(B.H); H.dz = dz;
    const A = w ? adaylar(lig, kur, L, H, w, ar) : [];
    if (!w && once && once.sampiyon) { const b = (once.takimlar || {})[BEN], sp = (once.takimlar || {})[once.sampiyon], ad = (dz.T.get(once.sampiyon) || {}).ad, gk = once.golKrali; if (ad && sp && (b || (gk && gk.ad && gk.n))) A.push({ tur: 'gecenSezon', onem: 40, v: { K: ad, sezon: once.sezon, p: sp.P, sira: b ? b.sira : 0, gk: gk && gk.ad ? gk.ad : '', gkn: gk ? Number(gk.n) || 0 : 0 }, kaynak: { alan: 'sezonArsivi', hafta: 0, sezon: once.sezon }, ki: [once.sampiyon], q: { ben: once.sampiyon === BEN }, sec: b ? undefined : ['m2'] }); }
    const mh = A.length ? sec(H, A, w, tohum) : [], st = H.sonTur, pz = pazarHaberi(H, lig, w, ar, tohum); H.sonTur = [...(A.length ? st : []), ...pz.map((x) => x.yuva)]; if (mh.length || pz.length) B.cik[w] = birlestir(mh, pz); if (w < h) { B.H = H; B.w = w + 1; }
  }
  if (h && h >= (lig.fikstur || []).length) { const lig34 = B.cik[h] || [], samp = lig34.filter((x) => x.yuva === 'Şampiyon'); let veda = null, benKupa = false; for (let i = 0; i < 6; i++) { const A = kupaAdaylari(lig, i); if (!A) break; const k0 = sec(H, A, h + 1 + i, tohum); benKupa = benKupa || k0.some((x) => x.tur === 'kupaBen'); const kr = benKupa ? [] : lig34.filter((x) => x.tur === 'karar'), k = [...(veda ? [veda] : []), ...k0].slice(0, AYAR.enCok - kr.length - samp.length); veda = veda || k0.find((x) => x.tur === 'kupaBen' && !x.deger.gecti) || null;    
    B.cik[h + 1 + i] = [...k, ...samp, ...kr, ...lig34.filter((x) => !samp.includes(x) && !kr.includes(x))].slice(0, AYAR.enCok).map((x, j) => ({ ...x, buyuk: j === 0 })); } }    
  return B;
}

 
export function kur(M) {
  const C = window.C, L = M._ic.L; let on = { an: '', B: null }, RK = null, OD = null;
  const hazir = Promise.all(['rakiplik', 'oduller'].map((x) => import(`../../js/${x}.js?v=${M._ic.DAMGA}`))).then(([x, y]) => { RK = x; OD = y; on = { an: '', B: null }; }).catch((e) => console.warn('rakiplik:', e));
   
  const NEDEN = { puan: (n) => `Maç puanı ortalaması ${String(n).replace('.', ',')}.`, sure: (n) => (n ? `Bu dönemde yalnız ${n} maç oynadı.` : 'Bu dönemde hiç oynamadı.'), yas: (n) => `${n} yaşında olması hesaba girdi.` };
  const ar = {   para: (v) => (C.paraRakam && C.paraRakam() ? C.paraSayi(v) : paraYaz(Math.abs(v) >= 10 && Math.abs(v) < 1000 ? `${String(Math.round(v * 100) / 100).replace('.', ',')} ₺M` : M.kararlar.para(v))), neden: (k, n) => (NEDEN[k] ? NEDEN[k](n) : ''), get ciftFormu() { return RK && RK.ciftFormu; }, get macinOyuncusu() { return OD && OD.macinOyuncusu; } };
  const imza = (l) => [l.kurulus, l.sezon, l.oynananHafta, (l.sonuclar || []).length, (l.transferler || []).length, JSON.stringify((l.satilik7 || {}).iz || []).length, ((l.kararDefteri || {}).gecmis || []).filter((x) => x.sec != null).length, ((l.kupa || {}).turlar || []).filter((t) => t.every((m) => m.sonuc)).length, !!RK].join('|');
  const D = C.dunya = C.dunya || {};
  D.hepsi = () => { const l = M._ic.lig(); if (!l || !Array.isArray(l.sonuclar)) return {}; const a = imza(l); if (on.an !== a) { try { on.B = sezonHaberleri(l, M._ic.kur, L, ar, on.B); } catch (e) { console.error('haberler:', e); on.B = null; } on.an = a; } return on.B ? on.B.cik : {}; };
  

  D.haberler = (n = 3, h = null) => { const H = D.hepsi(), k = Object.keys(H).map(Number), w = h == null ? Math.max(-1, ...k) : h; return (H[w] || []).slice(0, Math.max(0, Math.min(AYAR.enCok, n))).map((x) => ({ ...x, takim: x.ki.map((i) => M.K.findIndex((q) => q.id === i)).filter((i) => i >= 0) })); };
   
  D.oyuncuIzi = (id) => { const l = M._ic.lig(), K = l && l.kararDefteri; if (!K || K.sezon !== (l.sezon || null)) return null; const g = (K.gecmis || []).filter((x) => x.o === id && x.sec != null && x.ad).pop(); if (!g) return null; const e = (g.ozet || []).filter((x) => !/^Sözün|^Sıradaki/.test(x))[0] || ''; return { hafta: g.hafta + 1, soz: g.ad, etki: e.replace(/^[^:]+: /, ''), baslik: g.baslik || '' }; };
  D.hazir = hazir; return D;
}
