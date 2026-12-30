// Gündelik işler: hatırlatıcı, alışveriş listesi, gün hesabı, dünya saati, küçük oyunlar. Kayıtlar yalnız bu telefonda durur.
// Y: beyin.js'in araçları. Döner: cevap ya da null (bu dosyanın işi değil).
import { cep, gundelik } from './bilgi.js';
import { ucuncu } from './tur3.js'; import { dorduncu } from './tur4.js'; import { besinci } from './tur5.js'; import { altinci } from './tur6.js'; import { yedinci } from './tur7.js'; import { sekizinci } from './tur8.js'; import { dokuzuncu } from './tur9.js';
const IL = 'adana adıyaman afyonkarahisar afyon ağrı aksaray amasya ankara antalya ardahan artvin aydın balıkesir bartın batman bayburt bilecik bingöl bitlis bolu burdur bursa çanakkale çankırı çorum denizli diyarbakır düzce edirne elazığ erzincan erzurum eskişehir gaziantep antep giresun gümüşhane hakkari hatay ığdır ısparta istanbul izmir kahramanmaraş maraş karabük karaman kars kastamonu kayseri kırıkkale kırklareli kırşehir kilis kocaeli izmit konya kütahya malatya manisa mardin mersin muğla muş nevşehir niğde ordu osmaniye rize sakarya adapazarı samsun siirt sinop sivas şanlıurfa urfa şırnak tekirdağ tokat trabzon tunceli uşak van yalova yozgat zonguldak kadıköy üsküdar beşiktaş bakırköy taksim menemen bornova karşıyaka çiğli aliağa foça bergama buca bodrum marmaris alanya kuşadası çeşme'.split(' ');
const ILLER = new Set(IL);
// "vana" → van, "hataya" → hatay, "kadıköye" → kadıköy, "meydanına" → meydanı
export function yerAdi(x) {
  const L = x.replace(/ ?'[yn]?[ae]$| [yn]?[ae]$/, '').split(' '), w = L.pop(), k = [w, w.replace(/[ae]$/, ''), w.replace(/y[ae]$/, '')]; let y = k.find((a) => ILLER.has(a));
  if (!y) y = x.includes("'") ? w : /(köy|saray|koy|bey|çay|tay)[ae]$/.test(w) ? k[1] : /[ıiuü]n[ae]$/.test(w) && w.length > 5 ? w.slice(0, -2) : /[aeıioöuü]y[ae]$/.test(w) ? k[2] : /[^aeıioöuüy][ae]$/.test(w) && w.length > 4 ? k[1] : w;
  return [...L, y].join(' ');
}
const TEMEL = 'sıfır bir iki üç dört beş altı yedi sekiz dokuz on yirmi otuz kırk elli altmış yetmiş seksen doksan yüz bin milyon'.split(' ').sort((a, b) => b.length - a.length);
const BIRAK = /^(on(u|un|a|da|dan)|bir(i|de|den|ine|ini|inin)|yüz(ü|de|den|üne|ünü)|bin(i|di|de|iş)|altın|elli?ler)$/;
// Ek almış sayı sözü yalın hâline döner: "on beşi" → "on beş", "iki yüzün" → "iki yüz". Yalnız hesapta kullanılır
export function ekAt(s) { const L = s.split(' '), sayi = (k) => TEMEL.includes(k) || /^\d/.test(k || ''); return L.map((k, i) => { const x = k.replace(/^dörd/, 'dört'); if (TEMEL.includes(k) || k === 'yüzde' || BIRAK.test(k) && !(sayi(L[i - 1]) || L[i - 1] === 'yüzde' || k === 'yüzü' && /^(böl|çarp)/.test(L[i + 1] || '') || k === 'yüzü' && sayi((L[i + 1] || '').replace(/[ea]$/, '')))) return k; const t = TEMEL.find((a) => x.startsWith(a)); return t && /^'?(?:s[ıi]n?|[ıiuü]n?|[ıiuü]n[ıiuü]?|n[ıiuü]n|y[ıiuüea]|[ea]|[dt][ea]n?|s[ıi]n[ıi])$/.test(x.slice(t.length)) ? t : k; }).join(' '); }

// "yüzü beşe böl", "yirmiden sekizi çıkar", "beşle yediyi çarp": iki sayı ekten ayrılır. null = bu kalıp değil
export function ikiSayi(s, rakam) {
  const L = s.split(' '), is = L.pop(); if (!/^(böl|çarp|topla|çıkar)$/.test(is) || L.length < 2) return null; const G = [[]], ek = [];
  for (const k of L) { if (k === 'ile' || k === 've') { if (G.at(-1).length) { ek.push('ile'); G.push([]); } continue; } const x = k.replace(/^dörd/, 'dört'), t = /^\d/.test(k) ? k.match(/^\d+(?:[.,]\d+)?/)[0] : TEMEL.find((a) => x.startsWith(a)); if (!t) return null; const e = x.slice(t.length).replace("'", ''); if (e && !/^(y?[ıiuü]|y?[ea]|[dt][ea]n|y?l[ea])$/.test(e)) return null; G.at(-1).push(t); if (e) { ek.push(e); G.push([]); } }
  const S = G.filter((x) => x.length).map((x) => rakam(x.join(' '))); if (S.length !== 2 || S.some((x) => !/^\d+([.,]\d+)?$/.test(x))) return null; const [a, b] = S.map((x) => +x.replace(',', '.')), den = ek.findIndex((e) => /^[dt][ea]n$/.test(e)), ye = ek.findIndex((e) => /^y?[ea]$/.test(e));
  if (is === 'çarp') return a * b; if (is === 'topla') return a + b; if (is === 'çıkar') return den === 0 ? a - b : den === 1 ? b - a : null; const [x, y] = ye === 0 ? [b, a] : [a, b]; return ye < 0 ? null : y ? x / y : NaN;
}

const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'], GUNLER = ['pazar', 'pazartesi', 'salı', 'çarşamba', 'perşembe', 'cuma', 'cumartesi'];
const gunEkle = (n, b = new Date()) => new Date(b.getFullYear(), b.getMonth(), b.getDate() + n);
const google = (q) => ['Google’da ara', 'https://www.google.com/search?q=' + encodeURIComponent(q)];

// Söylenen malzemeler: virgül, "ve" ya da yan yana. "tuvalet kağıdı", "iki kilo domates", "beyaz peynir" bölünmez
export const YALIN = /^(su|kivi|mantı|un|turşu|halı|silgi|bisküvi|havlu|çakı|jöle|kahvaltı|gofreti|ayı|nivea|tülü|hindi|enginar|pastırma|leblebi|limonlu|zeytinyağı|ayçiçek yağı|sıvı yağ|tereyağı|yağ|kedi maması|çöp torbası)$/;
const SIFAT = /^(kırmızı|yeşil|beyaz|siyah|sarı|kuru|taze|küçük|büyük|acı|tatlı|light|yarım|kaşar|tam|az|diş|tuvalet|bulaşık|çamaşır|kağıt|ıslak|sıvı|toz|maden)$/, BIRIM = /^(kilo|kg|gram|litre|paket|tane|adet|kutu|şişe|demet|dilim|koli|düzine|ekmek arası)$/;
export function bol(y) {
  y = y.replace(/(^|\s)(?:bir|bi) de(?=\s)/g, ' ve').replace(/^ ve /, '');
  if (/,| ve /.test(y)) return y.split(/,| ve /).map((x) => x.trim()).filter(Boolean).flatMap((x) => bol(x));
  const L = y.split(' '), G = []; let yapis = false; for (const k of L) { if (G.length && (yapis || k.length > 3 && /[ıiuü]$/.test(k) && !SIFAT.test(k) && !YALIN.test(k))) G[G.length - 1] += ' ' + k; else G.push(k); yapis = SIFAT.test(k) || BIRIM.test(k) || /^\d/.test(k) || TEMEL.includes(k); } return G;
}
const kume = (s) => new Set(s.split(' '));
const NAD = kume('hasan sinan kenan canan adnan orhan gökhan erhan serhan ayhan beyhan ceyhan reyhan nurhan burhan cihan erkan serkan volkan gürkan okan hakan atakan kaan can ercan özcan alican ahmetcan mertcan emirhan batuhan oğuzhan metehan kağan doğan turan osman süleyman numan selman teoman yaman arman aslan arslan kahraman ilhan perihan neslihan nazan suzan handan nalan gülcan şaban ramazan ceren eren gülşen nurşen şen şükran birsen ersen evren seren yaren ekin engin metin çetin yasin tekin emin ergin sezgin aydın yalçın hüseyin muhsin nesrin şirin pelin selin yasemin nermin ülkin aygün ergün gülgün özgün altun helin zeren rıdvan ayten nurten gülten türkan kaptan imran ferman tarkan furkan altan sultan erdoğan ozan ogün egemen didem elçin gülin aylin melin tülin nilgün songün üstün bilgin taylan ceylan kaplan şahin yeşin müdürün hayrettin nurettin fahrettin sabahattin alaaddin selahattin  eymen yiğitcan efekan berkan alperen sencan tuncan tunahan alphan'),
  VAD = kume('ali veli nuri fevzi sabri şükrü hakkı lütfi lütfü naci necmi remzi rıfkı vehbi zeki hilmi bahri avni fahri hayri kadri ruhi sırrı suphi şevki vasfi hadi gazi mehdi ebru duygu arzu banu ahu burcu kutlu mutlu cansu sezai nazlı hüsnü rafi sami selami hami rami yeni nebi sadri zihni fikri rüştü  rüzgarlı abi dayı kapıcı komşu bakkalcı berberi  su köprülü tatlı       '),
  AAD = kume('ayşe fatma esra büşra emine hatice zehra hülya ayla leyla sema seda eda ece gamze merve kübra rabia tuğba derya melisa mustafa musa isa yahya rıza ziya mirza kaya tolga berke efe ege emre ata tuna bora atilla talha taha hamza ilke anne baba abla teyze hala  usta hoca yenge nene dede babaanne anneanne kanka  sıla beyza feyza ceyda selma suna sena semra şeyma asya defne mine nisa ela lara elisa rana arda buğra mete  tuba sevda  belma emma hira ayça tuana azra  esma sümeyye  neşe jale lale nazife şule bade  gülse gülfiye amine cemile adile naciye saniye nuriye şükriye zeliha züleyha meliha süreyya');
const SESLI = /[aeıioöuü]$/;
export function adSade(x, tur) {
  if (x.includes("'")) return x.replace(/'\S*$/, ''); const L = x.split(' '), w = L.pop(); let y = w; const a = w.slice(0, -1), b = w.slice(0, -2), c = w.slice(0, -3), var_ = (k) => NAD.has(k) || VAD.has(k) || AAD.has(k);
  if (var_(w)) y = w;
  else if (tur === 'in') { if (/[ıiuü]n$/.test(w)) y = NAD.has(b) ? b : /n[ıiuü]n$/.test(w) && (var_(c) || SESLI.test(c)) ? c : !SESLI.test(b) && b.length > 1 ? b : w; }
  else if (tur === 'i') { if (/[ıiuü]$/.test(w)) y = /[aeıioöuü]y.$/.test(w) ? b : !SESLI.test(a) && a.length > 1 ? a : w; }
  else if (/[ae]$/.test(w)) y = NAD.has(a) ? a : /[aeıioöuü]y.$/.test(w) ? b : !SESLI.test(a) && a.length > 1 ? a : w;
  if (y !== w) y = y.replace(/hmed$/, 'hmet').replace(/hmud$/, 'hmut').replace(/^(zeyne|rece|galı|edi|eyü|yaku|mehta)b$/, '$1p'); return [...L, y].join(' ');
}
const BILMECE = [['Çarşıdan aldım bir tane, eve geldim bin tane.', 'nar'], ['Yer altında sakallı dede.', 'pırasa'], ['Uzaktan baktım hiç yok, yakından baktım pek çok.', 'karınca'], ['Mavi atlas, iğne batmaz, makas kesmez, terzi biçmez.', 'gökyüzü'], ['El üstünde kaydırmaca.', 'sabun'], ['Dışı var, içi yok, tekme yer, suçu yok.', 'top']];
const KISA = [
  [/^(bana )?(bir )?masal (anlat|oku)/, 'Bir varmış bir yokmuş. Küçük bir telefon varmış, herkes ona bağırırmış. Bir gün biri fısıldamış: “Yoruldun mu?” Telefon o gece hiç donmamış. Gökten üç elma düşmüş, biri sana, biri bana, biri de şarjı unutmayana.'],
  [/^(bana )?(bir )?şiir (oku|söyle|yaz)/, 'Gece iner sokağa, lambalar yanar bir bir. Bir ses sorar usulca: “Reğis, günün nasıldır?” Sen gülersen o akşam, bütün şehir ısınır.'],
  [/^(kalbim (çok )?(kırıldı|kırık)|çok üzgünüm|üzgünüm|ağladım|ağlıyorum)/, 'Üzüldüm reğis. Anlatmak istersen dinlerim, güvendiğin birine de anlat.', 'uzgun'],
  [/^(annem|babam|öğretmenim|hocam|abim|ablam)( bana)?( çok)? kızdı/, 'Biraz bekle, sonra sakin sakin konuş. Çoğu kızgınlık merakından olur.', 'uzgun'],
  [/^(hiç )?arkadaşım yok|^(çok )?yalnızım/, 'Ben buradayım reğis. Okulda ya da sevdiğin bir uğraşta biriyle konuşmayı da dene.', 'uzgun'],
  [/^(bugün )?(çok )?(mutluyum|sevindim|iyiyim)( ben)?$/, 'Ne güzel, ben de sevindim reğis.', 'mutlu'], [/^(ben )?seni (çok )?özledim/, 'Ben hep buradayım reğis.', 'utan'],
  [/^aşık oldum|birinden hoşlan/, 'Vay reğis, hayırlısı. Acele etme, önce arkadaş ol.', 'utan'],
  [/^(uykum yok|uyuyamıyorum|uyku tutmuyor)/, 'Ekranı bırakıp ışığı kıs, biraz kitap oku. Çoğu zaman işe yarar.'],
  [/(sınav|yazılı|not)\S* .*(kötü|düşük|zayıf)|sınıfta kal/, 'Canın sağ olsun reğis, bir sınav seni anlatmaz. Takıldığın konuyu yarın öğretmenine sor.', 'uzgun'],
  [/(robot|insan|gerçek|yapay zeka) ?(mısın|misin|musun|mi|mı)|sen (robot|insan|gerçek)/, 'İnsan değilim, bir programım. Ama seni dinlerim.'],
  [/^bana ingilizce öğret|ingilizce öğren/, 'Ders anlatamam ama kelime çeviririm. “Elma ingilizcesi” de.'], [/isim öner|(kızım|kızımız|kızıma)\S* .*isim/, 'Kız için Defne, Elif, Zeynep, Duru; erkek için Aras, Kerem, Emir, Yiğit. Kediyse Duman.'], [/(oğlum|oğluma|bebeğim|bebeğime|çocuğum|çocuğuma)\S* .*isim/, 'Erkek için Aras, Kerem, Emir, Yiğit; kız için Defne, Elif, Zeynep, Duru.'],
  [/beni sev(iyor|er) m[iu]/, 'Severim tabii reğis.', 'utan'],
  [/kilo\S* .*boy|boy\S* .*kilo|kaç kilo olmalı/, 'Bunu tek sayıdan söylersem yanlış olur. Büyüme çağında doktor yaşına göre bakar.'],
  [/(çok )?(acıktım|açım)$/, 'Afiyet olsun şimdiden. Alacağın varsa listene yazayım.'], [/^susadım/, 'Bir bardak su iç reğis.'],
  [/^(hastayım|hasta oldum|başım ağrıyor|karnım ağrıyor|midem bulanıyor)/, 'Geçmiş olsun reğis. Evdekilere söyle; çok kötüyse 112’yi aramak için “ambulans” de.', 'uzgun'],
  [/^(kızgınım|sinirliyim|çok sinirlendim)/, 'Derin bir nefes al. Anlatmak istersen dinlerim.'], [/^(yoruldum|çok yorgunum|yorgunum)/, 'Biraz uzan reğis. On beş dakika sonra haber vereyim mi?', '', ['15 dakika süre tut']],
];
const DERT = [[/telefon\S* .*(ısın|sıcak)|çok ısınıyor/, 'Oyunu kapat, kılıfını çıkar, şarjdan çek. Soğuyunca düzelir.'], [/(şarj|pil)\S* .*(çabuk|hızlı|hemen) (bit|git)|(şarj|pil)\S* dayanmıyor/, 'Ekran ışığını kıs, kullanmadığın uygulamaları kapat. En çok harcayanı pil ayarında görürsün.', 'Pil ayarını aç', 'android.intent.action.POWER_USAGE_SUMMARY'], [/telefon\S* .*(yavaş|kasıyor|donuyor|takılıyor)|^telefon(um)? kas/, 'Açık uygulamaları kapatıp telefonu yeniden başlat. Hafızan doluysa biraz yer aç.', 'Depolamayı aç', 'android.settings.INTERNAL_STORAGE_SETTINGS'], [/(hafıza|depolama|bellek)\S* .*(dol|yok|bitti)|yer kalmadı/, 'En çok yeri videolar ve oyunlar kaplar. Depolamada büyükten küçüğe bakıp sil.', 'Depolamayı aç', 'android.settings.INTERNAL_STORAGE_SETTINGS'], [/ekran (görüntüsü|resmi)|ekranı kaydet|(^|\s)ss(?=\s|$)/, 'Güç düğmesiyle ses kısma düğmesine aynı anda bas.'], [/telefon\S* (bul|kayboldu|çalındı|nerede)/, 'Google’ın telefon bulma sayfası burada. Kendi hesabınla girersen yerini gösterir.', 'Telefonu bul', 'https://www.google.com/android/find']];

export function gunluk(s, ham, android, d, Y, once) {
  let m; const q = Y.rakam(s); s = s.replace(/^youtube'?da (?=.* (?:müzik|müziği|şarkı|şarkısı|türkü)\S* (?:aç|çal)$)/, '');
  { const r = dokuzuncu(s, d, Y, once) || yedinci(s, ham, android, d, Y, once) || sekizinci(s, ham, android, d, Y, once) || dorduncu(s, ham, d, Y, once) || (!once && besinci(s, android, d, Y)) || ((!once || once.tur === 'tahmin') && altinci(s, ham, android, d, Y, once)); if (r) return r; }
  if (once?.tur === 'tkm' && (m = s.match(/taş|kağıt|kagıt|makas/))) { const L = ['taş', 'kağıt', 'makas'], a = L.indexOf(m[0].replace('kagıt', 'kağıt')), b = Y.rasgele(3), r = (a - b + 3) % 3; Y.bekle({ tur: 'tkm' }); return { soz: `Ben ${L[b]}. ${r === 0 ? 'Berabere.' : r === 1 ? 'Sen kazandın.' : 'Ben kazandım.'}`, secenek: ['Taş', 'Kağıt', 'Makas'] }; }
  if (once?.tur === 'bilmece' && !/^(bilmece|yeni|başka)/.test(s)) { const [, c] = BILMECE[once.n]; if (s.includes(c)) return { soz: `Bildin, ${c}. Aferin reğis.`, secenek: ['Bilmece sor'], duygu: 'mutlu' }; if (/bilmiyorum|bilemed|bulamad|bilmem|cevab|söyle|pes|ne/.test(s)) return { soz: `Cevap: ${c}.`, secenek: ['Bilmece sor'] }; if (s.split(' ').length < 3 && !/ (aç|ara|kur)$/.test(s)) { Y.bekle(once); return { soz: 'Değil. Bir daha dene ya da “cevabı söyle” de.', secenek: ['Cevabı söyle'] }; } }
  if (once?.tur === 'hatir' && s.split(' ').length < 6 && Y.saatParca(s.replace(/(\d)$/, '$1 de'))) return Y.coz(`${s.replace(/(\d)$/, '$1 de')} ${once.y} hatırlat`);
  if (/^(tekrar|bir daha|yeniden|tekrardan) ?(söyle|et|de|oku)?$|^(tekrarla|(?:en son |az önce |demin )?ne (?:dedin|demiştin)|ne diyorsun|duymadım|efendim)$/.test(s) ) return { soz: Y.son() || 'Daha bir şey söylemedim reğis.' };
  if ((m = s.match(/^(?:benim )?ad(?:ım)?ı (.+?) (?:olarak )?(?:kaydet|yap|yaz|bil)$/))) { d.ad = m[1]; Y.yaz(d); return { soz: `Tamam, adın ${Y.buyuk(m[1])}. Yalnız bu telefonda durur.` }; }

  if ((m = s.match(/^(?:alışveriş )?(?:listeyi|listemi) (\S+[ae]) (?:gönder|yolla|at)$/))) return d.liste.length ? Y.coz(`${m[1]} mesaj at ${d.liste.join(', ')}`) : { soz: 'Alışveriş listen boş. “Listeye süt ekle” de.' };
  if (/^(bana|bir|bi) .*söyle$|^isim söyle$|^ras(t)?gele |(fotoğraf|resim|video|belge|dosya|konum|ses kaydı)\S* (gönder|yolla|at)$|^(mail|e-?posta) at|^\S+[ae] (mail|e-?posta) at$/.test(s)) { const r = (/^ras/.test(s) && ucuncu(s, android, d, Y, { yerAdi, ekAt, il: (k) => ILLER.has(k) })) || gundelik(s, android, d, Y); if (r) return r; }
  if (/^(not (al|et)|bunu |şunu |aklında tut)|(^|\s)not (al|et)$|(^|\s)(yaz|mesaj at|gönder|mesaj yaz|de|söyle|not et|diye sor\S*)$/.test(s) && !/^(saati|saat|vakti) /.test(s) || /^\S+[ae] (de ki|söyle|yaz|mesaj)(?=\s)/.test(s)) return null;          // not ve mesajın içindeki söz komut değildir
  // hatırlatıcı
  if (/hatırlatma(larım|lar|ları)|neyi hatırlat/.test(s) && !/kur|ekle/.test(s)) return { soz: d.not.length ? 'Kurduğun hatırlatmalar telefonun saatinde ve takviminde. Notların da burada.' : 'Kurduğun hatırlatmalar telefonun saatinde ve takviminde durur.', liste: d.not.slice(-8).map((n) => n.y) };
  { const r = ucuncu(s, android, d, Y, { yerAdi, ekAt, il: (k) => ILLER.has(k) }) || gundelik(s, android, d, Y); if (r) return r; }
  if ((m = s.match(/^(.+) ne demek (türkçesi|ingilizcesi)$/))) return { soz: 'Çeviriyi hazırladım, bas açılsın.', hemen: true, ac: ['Çeviriyi aç', `https://translate.google.com/?sl=auto&tl=${m[2][0] === 't' ? 'tr' : 'en'}&text=${encodeURIComponent(m[1])}`] };


  // gün ve saat
  if (/ezan|iftar|sahur|namaz(ı)? (saat|vakit|kaçta)|imsak/.test(s) && !/aç$|çal$/.test(s)) return { soz: 'Vakitler şehre göre değişir, ezbere söylemem. Güncelini Google’da göstereyim.', hemen: true, ac: google((d.sehir ? d.sehir + ' ' : '') + s) };
  if ((m = s.match(/^doğum günüm (.+)$/)) && !/kaç gün|ne kadar/.test(s) && Y.gunBul(m[1])) { const g = Y.gunBul(m[1]); d.dogum = `${g.getDate()} ${AYLAR[g.getMonth()].toLocaleLowerCase('tr')}`; Y.yaz(d); return { soz: `Tamam, ${g.getDate()} ${AYLAR[g.getMonth()]}. Yalnız bu telefonda durur.` }; }
  if (/(kaç gün|ne kadar) (kaldı|var)|kaç gün sonra(?=$| \d)/.test(s)) {
    let g = Y.gunBul(s), ad = ''; if (/doğum günüm/.test(s) && !g) { if (!d.dogum) return { soz: 'Doğum gününü bilmiyorum. “Doğum günüm 5 Mayıs” dersen aklımda tutarım.' }; g = Y.gunBul(d.dogum); }
    else if (/(^|\s)yaz(a|ın gelmesine)(?=\s|$)/.test(s)) { g = Y.gunBul('1 haziran'); ad = '1 Haziran’a '; } else if (/(^|\s)kışa(?=\s|$)/.test(s)) { g = Y.gunBul('1 aralık'); ad = '1 Aralık’a '; } else if (/(^|\s)bahara|ilkbahara/.test(s)) { g = Y.gunBul('1 mart'); ad = '1 Mart’a '; } else if (!g && /hafta sonu/.test(s)) { const b = new Date().getDay(); if (b === 6 || !b) return { soz: 'Bugün zaten hafta sonu.' }; g = gunEkle(6 - b); } 
    if (g) { const n = Math.round((g - gunEkle(0)) / 864e5); return { soz: n === 0 ? 'O gün bugün.' : `${ad}${n} gün kaldı.` }; }
  }

  // dükkân, müzik, güncel bilgi
  if ((m = s.match(/^(trendyol|hepsiburada|amazon|n11)'? ?[dt][ae]n? (.+?)(?: (?:ara|bul|aç|göster|bak))?$/))) return { soz: `${Y.buyuk(m[2])} hazır, bas açılsın.`, hemen: true, ac: [`${Y.buyuk(m[1])}’da ara`.replace('n11', 'N11'), { trendyol: 'https://www.trendyol.com/sr?q=', hepsiburada: 'https://www.hepsiburada.com/ara?q=', amazon: 'https://www.amazon.com.tr/s?k=', n11: 'https://www.n11.com/arama?q=' }[m[1]] + encodeURIComponent(m[2])] };
  if ((m = s.match(/^(netflix|trendyol|hepsiburada|amazon|disney plus|exxen|sahibinden|yemek ?sepeti|getir)(?:'?[yn]?[ıiuüae])? (?:aç|gir)$/))) { const U = { netflix: 'https://www.netflix.com/', trendyol: 'https://www.trendyol.com/', hepsiburada: 'https://www.hepsiburada.com/', amazon: 'https://www.amazon.com.tr/', 'disney plus': 'https://www.disneyplus.com/', exxen: 'https://www.exxen.com/', sahibinden: 'https://www.sahibinden.com/', getir: 'https://getir.com/' }; return { soz: `${Y.buyuk(m[1])} hazır, bas açılsın.`, hemen: true, ac: [`${Y.buyuk(m[1])} aç`, U[m[1]] || 'https://www.yemeksepeti.com/'] }; }
  if ((m = s.match(/^(?:bana |bize )?(?:bir |bi |biraz )?(.+?)(?:'?[dt][ae]n)? (?:bir ?şey(?:ler)?|bi ?şey(?:ler)?|bişe|müzik|müziği|müzikleri|şarkıları|türkü|türküsü)(?:'?[yn]?[ıiuü])? (?:aç|çal|dinlet|koy)$/)) && !/^(bana|bize|bir|bi|biraz|youtube|spotify|başka|yeni)$/.test(m[1]) || (m = s.match(/^(?:şarkı|müzik) aç (?!da |de )(.+)$/)) || (m = s.match(/^(sesli kitap|belgesel|çizgi film|dizi|film)(?:'?[yn]?[ıiuü])? aç$/))) { const k = /müzi|türkü|şey|bişe/.test(s) && !/türkü/.test(m[1]) ? `${m[1]} ${/türkü/.test(s) ? 'türkü' : 'müzik'}` : m[1]; return { soz: `${Y.buyuk(m[1])} hazır, bas açılsın.`, hemen: true, ac: ['YouTube’da aç', 'https://www.youtube.com/results?search_query=' + encodeURIComponent(k)] }; }
  if (/nöbetçi eczane/.test(s)) return { soz: 'Nöbetçi eczaneler her gün değişir, bugünkü burada.', hemen: true, ac: google((d.sehir ? d.sehir + ' ' : '') + 'nöbetçi eczane') };
  if (/^(eve|evime|evin) (yol|nasıl|git|götür)|^eve dön/.test(s)) return { soz: 'Evinin yerini bilmiyorum. Haritada “Ev” yazan yere basarsın.', hemen: true, ac: ['Haritayı aç', 'https://www.google.com/maps'] };
  if (/(^|\s)(maç|maçı|maçta|maçlar|skor|puan durumu|fikstür|kaç kaç|deprem|trafik|haber(ler)?(i)?|manşet|yayın akışı|gündem|burcum|burçlar|(?:koç|boğa|ikizler|yengeç|aslan|başak|terazi|akrep|yay|oğlak|kova|balık) burcu|vizyondaki)(?=\s|$)/.test(s) && !/ (aç|çal|izle|ara)$/.test(s) && !/haber (ver|et)|^ne haber|hatırlat|youtube|unutturma/.test(s)) return { soz: 'Bunun günceli Google’da, bas açılsın.', hemen: true, ac: google(s) };

  // oyun ve sohbet
  if (/taş ?(,)? ?ka[ğg]ıt/.test(s)) { Y.bekle({ tur: 'tkm' }); return { soz: 'Hazırım, seç.', secenek: ['Taş', 'Kağıt', 'Makas'] }; }
  if (/bilmece|^bana (bir )?soru sor$/.test(s)) { const n = Y.rasgele(BILMECE.length); Y.bekle({ tur: 'bilmece', n }); return { soz: BILMECE[n][0], secenek: ['Cevabı söyle'] }; }
  if (/(şifre|parola) (üret|oluştur|öner|yap|bul)/.test(s)) { const A = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789-_!'; return { soz: 'Güçlü bir şifre hazırladım, sesli okumuyorum. Ben saklamam, sen sakla.', liste: [Array.from({ length: 16 }, () => A[Y.rasgele(A.length)]).join('')] }; }
  for (const [x, soz, duygu, secenek] of KISA) if (x.test(s)) return { soz, ...(duygu ? { duygu } : {}), ...(secenek ? { secenek } : {}) };
  for (const [x, soz, ad, e] of DERT) if (x.test(s)) return { soz, ...(ad && (android || /^http/.test(e)) ? { ac: [ad, /^http/.test(e) ? e : Y.eylem(e)] } : {}) };
  return cep(s, android, Y);
}

