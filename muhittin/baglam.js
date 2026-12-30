import { genel, unut2 } from './baglam2.js'; import { once4, unut4 } from './baglam4.js'; import { konu3 } from './baglam3.js'; import { dagarcik, unutD } from './dagarcik.js';
// Konuşma hafızası: bir önceki söze bağlı kısa sözler ("yarım saat geç olsun", "bunun yarısı", "bi de ekmek", "ondan iki gün sonra", "bi tane daha") ve süren dertleşme. Yalnız bellekte durur, sayfa kapanınca gider.
//   onceki(s, d, rakam, simdi) → null | yeniden yazılmış söz | cevap ({yaz: true} depoyu yazdırır) | {iki, soz}      sonrasi(s, r, d, simdi): her cevaptan sonra      unutBaglam()
let is = null, eskiIs = null, dert = null, soru = null, ilkU = null, oner = null;
export const unutBaglam = () => { is = eskiIs = dert = soru = ilkU = oner = null; unut2(); unut4(); unutD(); };
const OMUR = 10 * 6e4, AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'], GUN = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const kk = (x) => String(x).toLocaleLowerCase('tr'), buyuk = (x) => x && x[0].toLocaleUpperCase('tr') + x.slice(1), sayi = (x) => +String(x).replace(/\./g, '').replace(',', '.');
const tam = (x) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-6;
const goster = (n) => new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 }).format(n), iki = (n) => String(n).padStart(2, '0'), sec = (L, a) => { let n = Math.floor(Math.random() * L.length); if (L.length > 1 && L[n] === sec[a]) n = (n + 1) % L.length; return (sec[a] = L[n]); };
const YAZI = '(?:bir|iki|üç|dört|beş|altı|yedi|sekiz|dokuz|on|yirmi|otuz|kırk|elli|altmış|yetmiş|seksen|doksan|yüz|bin)', EKLI = new RegExp(`(^|\\s)(${YAZI}|dörd)(y?l[ae]|y?[ae]|[ıiuü]n?[ıiuü]?|s[ıiuü]n?[ıiuü]?)(?=\\s|$)`, 'g');
const ayir = (s) => s.replace(EKLI, (t, a, k, e) => `${a}${k === 'dörd' ? 'dört' : k} ${e}`);          // "üçe böl" → "üç e böl", "onunu" → "on unu"
const SURE = '(yarım saat|çeyrek saat|çeyrek|bir buçuk saat|\\d+ (?:dakika|saat|saniye))', saniye = (x) => x === 'yarım saat' ? 1800 : /^çeyrek/.test(x) ? 900 : x === 'bir buçuk saat' ? 5400 : parseInt(x) * (/saat/.test(x) ? 3600 : /dakika/.test(x) ? 60 : 1);
const sureSoz = (sn) => sn % 3600 === 0 && sn >= 3600 ? `${sn / 3600} saat` : sn >= 60 ? `${Math.round(sn / 60)} dakika` : `${Math.round(sn)} saniye`;
const VAZGEC = /^(?:(?:tamam|neyse|yok|ya|aman|boş ver|boşver) )*(?:(?:onu|bunu|şunu) )?(?:vazgeçtim|iptal|iptal et|sil|sil gitsin|kapat|durdur|kurma|gerek kalmadı|gerek yok|istemiyorum)(?: (?:onu|bunu|şunu|sil|sil gitsin|gitsin|iptal et|kurma|gerek yok|ya|artık))*$/;

// ---- gün
const gunYaz = (D, y) => `${D.getDate()} ${AY[D.getMonth()]}${y ? ' ' + D.getFullYear() : ''} ${GUN[D.getDay()]}`, gunFark = (a, b) => Math.round((Date.UTC(a.getFullYear(), a.getMonth(), a.getDate()) - Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())) / 864e5);
const OZEL = [['yılbaşı', 0, 1], ['sevgililer günü', 1, 14], ['23 nisan', 3, 23], ['19 mayıs', 4, 19], ['15 temmuz', 6, 15], ['30 ağustos', 7, 30], ['29 ekim', 9, 29], ['10 kasım', 10, 10], ['1 mayıs', 4, 1]];
function gunBul(s, z) {
  const g = (n) => new Date(z.getFullYear(), z.getMonth(), z.getDate() + n); let m;
  if (/(^|\s)(öbür gün|yarından sonra)(?=\s|$)/.test(s)) return g(2); if (/(^|\s)yarın/.test(s)) return g(1); if (/(^|\s)bugün/.test(s) && !/haftaya/.test(s)) return g(0); if (/(^|\s)dün/.test(s)) return g(-1); if (/haftaya bugün/.test(s)) return g(7);
  for (const [a, ay, gun] of OZEL) if (s.includes(a)) { const D = new Date(z.getFullYear(), ay, gun); return D < g(0) ? new Date(z.getFullYear() + 1, ay, gun) : D; }
  if ((m = s.match(new RegExp(`(\\d{1,2}) (${AY.map(kk).join('|')})`)))) { const ay = AY.findIndex((a) => kk(a) === m[2]), D = new Date(z.getFullYear(), ay, +m[1]); return D.getMonth() !== ay ? null : D < g(0) ? new Date(z.getFullYear() + 1, ay, +m[1]) : D; }
  const n = GUN.map(kk).findIndex((a) => new RegExp(`(^|\\s)${a}(?=\\s|$)`).test(s)); return n >= 0 ? g(((n - z.getDay() + 7) % 7) || 7) : null;
}
// ---- ülke parası (yerleşik, kesin bilinenler)
const PARA = { japonya: 'Japon yeni', 'güney kore': 'Güney Kore wonu', 'kuzey kore': 'Kuzey Kore wonu', çin: 'yuan (renminbi)', hindistan: 'Hindistan rupisi', rusya: 'Rus rublesi', ukrayna: 'grivna', ingiltere: 'sterlin', 'birleşik krallık': 'sterlin', amerika: 'Amerikan doları', abd: 'Amerikan doları', kanada: 'Kanada doları', meksika: 'Meksika pesosu', brezilya: 'real', arjantin: 'Arjantin pesosu', şili: 'Şili pesosu', isviçre: 'İsviçre frangı', isveç: 'İsveç kronu', norveç: 'Norveç kronu', danimarka: 'Danimarka kronu', izlanda: 'İzlanda kronu', polonya: 'zloti', macaristan: 'forint', romanya: 'Romanya leyi', çekya: 'Çek korunası', sırbistan: 'Sırp dinarı', arnavutluk: 'lek', gürcistan: 'lari', azerbaycan: 'manat', ermenistan: 'dram', iran: 'İran riyali', ırak: 'Irak dinarı', 'suudi arabistan': 'riyal', mısır: 'Mısır lirası', fas: 'Fas dirhemi', israil: 'şekel', kazakistan: 'tenge', özbekistan: 'som', tayland: 'baht', endonezya: 'rupiah', avustralya: 'Avustralya doları', 'yeni zelanda': 'Yeni Zelanda doları', 'güney afrika': 'rand', pakistan: 'Pakistan rupisi', türkiye: 'Türk lirası', ...Object.fromEntries('almanya fransa italya ispanya portekiz hollanda belçika avusturya yunanistan irlanda finlandiya slovakya slovenya estonya letonya litvanya malta hırvatistan lüksemburg'.split(' ').map((x) => [x, 'avro'])) };
const DIL = { japonya: 'Japonca', 'güney kore': 'Korece', 'kuzey kore': 'Korece', çin: 'Çince (Mandarin)', rusya: 'Rusça', ukrayna: 'Ukraynaca', ingiltere: 'İngilizce', amerika: 'İngilizce', abd: 'İngilizce', kanada: 'İngilizce, bir de Fransızca', meksika: 'İspanyolca', brezilya: 'Portekizce', arjantin: 'İspanyolca', şili: 'İspanyolca', isviçre: 'En çok Almanca. Fransızca, İtalyanca ve Romanşça da resmî dil', isveç: 'İsveççe', norveç: 'Norveççe', danimarka: 'Danca', polonya: 'Lehçe', macaristan: 'Macarca', romanya: 'Rumence', yunanistan: 'Yunanca', gürcistan: 'Gürcüce', azerbaycan: 'Azerbaycan Türkçesi', iran: 'Farsça', mısır: 'Arapça', 'suudi arabistan': 'Arapça', almanya: 'Almanca', avusturya: 'Almanca', fransa: 'Fransızca', italya: 'İtalyanca', ispanya: 'İspanyolca', portekiz: 'Portekizce', hollanda: 'Felemenkçe', finlandiya: 'En çok Fince', avustralya: 'İngilizce', türkiye: 'Türkçe' };
const yalinUlke = (x) => { x = x.trim().replace(/'/g, ''); if (PARA[x]) return x; for (const n of [3, 2]) { const y = x.slice(0, -n); if (PARA[y] && /^n?[ıiuü]n$/.test(x.slice(-n))) return y; } return null; };

// ---- topluca oynananlar: [ad, en az, en çok, nasıl]
const TOPLU = [['Sessiz sinema', 4, 20, 'İki takım olun, filmi konuşmadan anlatın.'], ['Tabu', 4, 12, 'İkişer kişi eş olun, yasak kelimeleri söylemeden anlatın.'], ['İsim şehir', 2, 10, 'Kâğıt kalem yeter, bir harf seçin.'], ['Ben kimim', 3, 12, 'Alnınıza bir ad yapıştırın, evet hayır sorusuyla bulun.'], ['Vampir köylü', 6, 20, 'Biri anlatıcı olsun, vampirleri bulmaya çalışın.'], ['Kulaktan kulağa', 5, 20, 'Bir cümleyi fısıldayarak dolaştırın.'], ['İki doğru bir yalan', 3, 12, 'Herkes kendi hakkında üç şey söylesin, yalanı bulun.'], ['Pişti', 2, 4, 'Bir deste kâğıt yeter.'], ['Okey', 4, 4, 'Kaybeden çayları koysun.']];
function oyunVer(I) { const L = TOPLU.filter(([a, x, y]) => !I.verilen.includes(a) && (!I.kisi || (I.kisi >= x && I.kisi <= y))); if (!L.length) return { soz: 'Aklımdakiler bitti. En çok hangisi hoşunuza gitti?', baglam: 1 }; const [a, , , n] = I.kisi || I.verilen.length ? L[Math.floor(Math.random() * L.length)] : L[0]; I.verilen.push(a); return { soz: `${I.kisi ? `${I.kisi} kişiye ` : ''}${I.kisi ? kk(a[0]) + a.slice(1) : a} ${I.kisi ? 'uyar' : 'iyi gider'}. ${n}`, baglam: 1 }; }

// ---- dertleşme: konu, ayrıntılar ve sıradaki söz
const DERS = '(matematik|fizik|kimya|biyoloji|tarih|coğrafya|edebiyat|ingilizce|almanca|felsefe|din|geometri)', SPOR = '(voleybol|basketbol|futbol|hentbol|yüzme|atletizm|satranç|tenis|masa tenisi|güreş|judo|tiyatro|koro)';
const ZAMAN = new RegExp(`((?:${YAZI}|\\d+|bir kaç|birkaç|kaç)(?: ${YAZI})? (?:gün|hafta|ay|yıl|saat|sene))`), LIK = (z) => z.replace(/^kaç/, 'birkaç');
const DEN = { matematik: 'matematikten', fizik: 'fizikten', kimya: 'kimyadan', biyoloji: 'biyolojiden', tarih: 'tarihten', coğrafya: 'coğrafyadan', edebiyat: 'edebiyattan', ingilizce: 'İngilizceden', almanca: 'Almancadan', felsefe: 'felsefeden', din: 'dinden', geometri: 'geometriden' };
const SAKA = [[/boy/, 'boy'], [/kilo/, 'kilo'], [/burn/, 'burun'], [/saç/, 'saç'], [/not(?:u|ları)/, 'not'], [/aile|anne|baba/, 'aile'], [/kız arkadaş|erkek arkadaş|sevgili/, 'sevgili'], [/ses/, 'ses'], [/konuşma/, 'konuşma']];
const de = (soz, duygu, ek) => ({ soz, sohbet: 'dert', baglam: 1, ...(duygu ? { duygu } : {}), ...ek });
function dertBasla(s, q) {
  let m; const ders = s.match(new RegExp(`(^|\\s)${DERS}`))?.[2];
  if ((m = q.match(/(?:^|\s)(\d{1,3}) (?:aldım|almışım|geldi|gelmiş)/)) && +m[1] < 55 && (ders || /sınav|yazılı|not/.test(s))) { dert = { konu: 'sinav', ders, not: m[1] }; return de(ders ? `${buyuk(DEN[ders])} ${m[1]} gelmesi can sıkar tabii. Çalışmış mıydın, hazırlıksız mı yakalandın?` : `${m[1]} görmek can sıkar tabii. Hangi dersti?`, 'uzgun'); }
  if (/(?:en yakın |yakın )?arkadaş\S*/.test(s) && /yazmıyo|konuşmuyo|aramıyo|cevap vermiyo|bakmıyo|küstü|küs(?:tük)?$|trip/.test(s)) { const z = s.match(ZAMAN)?.[1]; dert = { konu: 'arkadas', z }; return de(/küs|trip/.test(s) ? 'Küsmesi üzmüştür seni. Haksızsan kısa bir özür, haklıysan “konuşalım mı” demek yeter. Ne oldu aranızda?' : `${z ? `${buyuk(LIK(z))}dür ses` : 'Ses'} çıkmayınca insan kafasında kuruyor. Son konuştuğunuzda aranızda bir şey oldu mu?`, 'uzgun'); }
  if (/(?:takım|kadro|okul|sınıf|yarışma|koro|kulüb|kurs)\S* .*(?:seçildim|alındım|girdim|kabul edildim)|birinci oldum|yarışmayı kazandım|madalya (?:aldım|kazandım)/.test(s)) { const sp = s.match(new RegExp(SPOR))?.[1]; dert = { konu: 'sevinc', sp, ne: /takım|kadro/.test(s) ? 'takım' : 'iş' }; return de(dert.ne === 'takım' ? `Tebrikler reğis! ${sp ? `${buyuk(sp)} takımına` : 'Okul takımına'} seçilmek kolay değil. ${sp ? 'Seçmeler nasıldı?' : 'Hangi spor?'}` : 'Tebrikler reğis! Çok sevindim. Nasıl oldu, anlat.', 'mutlu'); }
  if (/(?:^|\s)(?:vurdu|dövdü|tokat|dövüyor|intihar|ölmek|kendime zarar)/.test(s)) return null;          // güvenlik sözleri asıl kurallarda
  if (/(?:^|\s)(?:annem|babam|bizimkiler|annemler)\S*(?:\s|$)/.test(s) && /tartış|kavga|bağır|birbirine gir/.test(s)) { const ara = /annem\S* .*babam|babam\S* .*annem|bizimkiler|annemler/.test(s) && !/bana|benimle|bağırdı/.test(s); dert = { konu: 'aile', ara }; return de(ara ? 'Onlar tartışınca ev ağırlaşır, arada kalan da sen olursun. Sen o sırada ne yaptın?' : 'Evde tartışınca insanın içi sıkışır. Konu neydi?', 'uzgun'); }
  if (/sınav|yazılı|sözlü|sunum/.test(s) && /geril|geriyor|heyecan|kork|stres|panik/.test(s)) { dert = { konu: 'heyecan', ders }; const ne = /sunum/.test(s) ? 'Sunum' : /sözlü/.test(s) ? 'Sözlü' : `${ders ? buyuk(ders) + ' sınavı' : 'Sınav'}`, soz = `${ne}${/yarın/.test(s) ? ' yarın olunca' : ' yaklaşınca'} gerilmek normal. Bir konudan mı korkuyorsun, hepsinden mi?`; return ders && /yarın|\d|pazar|salı|çarşamba|perşembe|cuma/.test(s) && !/sunum|sözlü/.test(s) ? { iki: `${/yarın/.test(s) ? 'yarın' : s.match(/pazartesi|salı|çarşamba|perşembe|cuma/)?.[0] || 'yarın'} ${ders} sınavım var`, soz } : de(soz); }
  if (/(?:^|\s)sır(?:r\S*|lar\S*)?(?=\s|$)/.test(s) && /arkadaş|ona|birine|kıza|çocuğa|herkes/.test(s) && /söyle|anlat|ver|yay/.test(s)) { dert = { konu: 'sir' }; return de(/herkes|yay/.test(s) ? 'Bu gerçekten kırıcı, güvenini boşa çıkarmış. Onunla konuştun mu?' : 'Sır vermek güven ister. Ne oldu, saklamadı mı?', 'uzgun'); }
  if (/(?:hoşlan|aşık|beğen)\S*(?:\s|$)/.test(s) && /kız|çocuk|biri|ona|ondan|sınıf/.test(s) && /(?:hoşlanıyor|aşık|beğeniyor|konuşam|diyem|söyleyem|açılam)/.test(s)) { dert = { konu: 'hoslanma' }; return de('Olur öyle, çoğu kişi ilk cümlede takılır. Büyük bir şey söyleme, “ödev neydi” gibi küçük bir soruyla başla. Aynı sınıfta mısınız?'); }
  if (/(?:öğretmen|hoca)\S*(?:\s|$)/.test(s) && /bağır|kızdı|azar|rezil|haksız|taktı|laf söyle/.test(s)) { dert = { konu: 'ogretmen', herkes: /önünde/.test(s) }; return de(`${/önünde/.test(s) ? 'Herkesin önünde olması daha da kötü hissettirir.' : 'Can sıkıcı olmuş.'} Ne olmuştu, neye kızdı?`, 'uzgun'); }
  if (/(?:kardeş|ab(?:im|la)|ağabey)\S*(?:\s|$)/.test(s) && /kavga|tartış|küs|vur|bozuş/.test(s)) { dert = { konu: 'kardes' }; return de('Kardeş kavgası çabuk parlar, çabuk söner. Neden çıktı?', 'uzgun'); }
  if (/maç\S*(?:\s|$)/.test(s) && /kaybet|yenildik|kötü oyna/.test(s) && /(?:dik|tik|dık|duk|dım|dim)(?=\s|$)/.test(s) && !/fener|galatasaray|beşiktaş|trabzon|milli/.test(s)) { dert = { konu: 'mac' }; return de('Kaybetmek yakar, hele kötü oynadığını biliyorsan. Sen nerede oynadın, ne aksadı?', 'uzgun'); }
  if (/yeni (?:bir )?(telefon|bilgisayar|tablet|bisiklet|ayakkabı|gitar|kulaklık|oyun)\S* .*(?:aldım|aldık|geldi)|(?:telefon|bilgisayar|tablet|bisiklet)\S* (?:aldım|geldi) .*mutlu/.test(s)) { const e = s.match(/telefon|bilgisayar|tablet|bisiklet|ayakkabı|gitar|kulaklık|oyun/)[0]; dert = { konu: 'yeni', e }; return de(`Güle güle kullan! Yeni ${e} heyecanı başka. En çok nesini sevdin?`, 'mutlu'); }
  if (/uyuyam|uykum (?:yok|gelmiyor|kaçtı)|uyku tutm/.test(s) && !/alarm|hatırlat/.test(s)) { dert = { konu: 'uyku' }; return de('Uyuyamamak sinir bozar. Kafan mı dolu, uykun mu hiç gelmedi?'); }
  if (/(?:güzel|iyi|süper|harika|müthiş) (?:bir )?haber/.test(s) && !/oku|aç|göster/.test(s)) { dert = { konu: 'haber' }; return de('Hadi söyle, ne haberi?', 'mutlu'); }
  if ((m = q.match(/(?:^|\s)(\d{2,3}) (?:aldım|almışım|geldi|gelmiş)/)) && +m[1] >= 80 && +m[1] <= 100 && (ders || /sınav|yazılı|not/.test(s)) && !/ortalama|kaç|toplam/.test(s)) { dert = { konu: 'haber', not: m[1], ders }; return de(`${m[1]} mı, helal! Çalışmanın karşılığı bu. ${ders ? 'Evdekilere söyledin mi?' : 'Hangi dersti?'}`, 'mutlu'); }
  if (/^(?:ya |of |çok )?(?:canım (?:çok |acayip |o kadar )?sıkılı?yo?r?|çok sıkıldım|sıkıldım|sıkılıyorum|sıkılıyom)(?: ya| be| çok)?$/.test(s)) { dert = { konu: 'sikinti' }; return null; }
  return null;
}
function dertSur(s, q) {
  const D = dert; let m; const z = s.match(ZAMAN)?.[1];
  if (D.konu === 'sinav') {
    if (!D.ders && (m = s.match(new RegExp(`^(?:\\S+ )?${DERS}(?:t[ıi]|ydi|ydı|di|dı)?(?: \\S+)?$`)))) { D.ders = m[1]; return de(`${buyuk(m[1])}, zor ders. Çalışmış mıydın, hazırlıksız mı yakalandın?`); }
    if (/(bab|ann|aile|bizimki|ev)\S* .*(?:söyle|söyli|anlat|nasıl)|nasıl söyl/.test(s)) { const kim = /bab/.test(s) ? 'Baba, ' : /ann/.test(s) ? 'Anne, ' : ''; const p = [`${D.ders ? DEN[D.ders] + ' ' : 'sınavdan '}${D.not} aldım.`, D.emek ? `${buyuk(D.emek)} çalışmıştım${D.yer ? `, ${D.yer} takıldım` : ''}.` : D.yer ? `${buyuk(D.yer)} takıldım.` : 'İyi hazırlanamamıştım.', 'Her gün beş soru çözüp açığı kapatacağım.']; return de(`Şöyle de: “${kim}${kim ? p[0] : buyuk(p[0])} ${p[1]} ${p[2]}” Karneyi bekleme, bugün sen söyle.`); }
    if (/kız(?:ar|acak|ıyo)/.test(s)) return de('Kızabilir, ama kendin söylersen daha kısa sürer. Yanında ne yapacağını da söyle, konu nottan çıkıp plana döner.');
    if (/çalışmamıştım|çalışmadım|hazırlanmadım/.test(s)) { D.emek = null; return de('En azından sebebi belli, bu düzelir. Bir dahakine sınavdan üç gün önce başlayalım mı? İstersen hatırlatma yazarım.'); }
    if (/çalış(?:mıştım|tım)|uğraş|hazırlan(?:mıştım|dım)/.test(s)) { D.emek = z || 'o kadar'; return de(`${z ? buyuk(LIK(z)) : 'O kadar'} çalışıp bunu görmek daha çok dokunur. O emek boşa gitmedi, konunun bir kısmı sende. En çok nerede takıldın?`, 'uzgun'); }
    if (/takıldım|yapamadım|anlamadım|zorlandım|karıştırdım|zor geldi/.test(s)) { const y = s.match(/(\S+?(?:[dt][ae]|y[ıiuü]|[ıiuü]))(?: \S+)? (?:takıldım|yapamadım|anlamadım|zorlandım|karıştırdım)/)?.[1]; if (y) D.yer = y; return de(/problem/.test(s) ? 'Problemde önce soruyu kendi cümlenle yaz, sonra istenene x de. Bu akşam yalnız beş soru çöz, yanlışını öğretmenine sor.' : 'O konudan bu akşam yalnız beş soru çöz. Takıldığın ilk soruyu yarın öğretmenine götür, gerisi açılır.'); }
  }
  if (D.konu === 'arkadas') {
    if (/ne (?:yazayım|yazsam|yazabilirim|diyeyim|desem|yazıcam|yazacağım)|nasıl (?:yazayım|özür)|mesaj(?:ı)? (?:yaz|hazırla)/.test(s)) return de(`“${D.saka ? `Geçen günkü ${D.saka === 'saka' ? 'şakam' : D.saka + ' şakam'} yersizdi, kırdıysam özür dilerim.` : 'Birkaç gündür konuşmadık, istemeden kırdıysam özür dilerim.'} Konuşalım mı?” Bu kadarı yeter. Adını söylersen mesajı hazırlarım.`);
    if (/şaka|dalga geç|takıldım ona/.test(s)) { const k = SAKA.find(([r]) => r.test(s))?.[1]; D.saka = k || 'saka'; return de(k ? sakaSoz(k) : 'Alınmış olabilir. Sana şaka gelen şey ona ağır gelmiştir belki. Ne hakkındaydı?', 'uzgun'); }
    if (D.saka && (m = SAKA.find(([r]) => r.test(s)))) { D.saka = m[1]; return de(sakaSoz(m[1])); }
    if (/kavga|tartıştık|bağırdım|laf söyledim|kırdım|kalbini/.test(s)) return de('Demek sebebi belli. İlk adımı atmak seni küçültmez. Ona ne yazacağını birlikte bulalım mı?');
    if (/hayır|yok|bilmiyorum|bir şey olmadı|olmadı/.test(s) && s.split(' ').length < 6) return de('O zaman seninle ilgisi olmayabilir, evde bir derdi vardır belki. “İyi misin, merak ettim” yaz, üstüne gitme.');
    if (/^(?:yazdım|gönderdim|attım)/.test(s)) return de('İyi ettin. Cevabı hemen bekleme, telefonu bir kenara koy.');
  }
  if (D.konu === 'sevinc') {
    if (/heyecan|gergin|korku|stres|ilk maç|ilk gün|yarışma/.test(s)) { const n = /haftaya/.test(s) ? 'Haftaya ' : /yarın/.test(s) ? 'Yarın ' : ''; return de(`${n ? n + 'ilk' : 'İlk'} ${D.sp ? D.sp + ' ' : ''}${/maç/.test(s) || D.ne === 'takım' ? 'maçında' : 'gününde'} heyecan normal, işi önemsediğini gösterir. Önceki gece iyi uyu, ısınırken derin nefes al. İlk ${/voleybol|basket|futbol|hentbol|tenis/.test(D.sp || '') ? 'topta' : 'dakikada'} geçer.`, 'mutlu'); }
    if ((m = s.match(new RegExp(SPOR)))) { D.sp = m[1]; return de(`${buyuk(m[1])} ha, ne güzel. ${/voleybol|basket|futbol|hentbol/.test(m[1]) ? 'Hangi mevkide oynuyorsun?' : 'Ne kadar zamandır uğraşıyorsun?'}`, 'mutlu'); }
    if (/uğraş|çalış|hazırlan|beklen|bekliyo/.test(s)) return de(`${z ? buyuk(LIK(z)) + ' uğraşıp' : 'Bu kadar uğraşıp'} karşılığını almak başka güzel. Hak etmişsin. Evdekiler duydu mu?`, 'mutlu');
  }
  if (D.konu === 'hoslanma') {
    if (/redded|reddet|istemezse|hayır der|gülerse|rezil/.test(s)) return de('Olabilir, can sıkar ama utanılacak bir şey değil. Sormadan durmak daha uzun yorar. Yine de acele etme, önce arkadaş olun.');
    if (/garip|saçma|komik|cümle|ne (?:desem|diyeyim|söylesem|yazayım|yazsam)|nasıl başla/.test(s)) return de('Kısa ve sıradan olsun: “Fizik ödevini yaptın mı, ben üçüncüde takıldım.” Garip durmaz, cevabı da kolay.');
    if (/dilim|tutul|heyecan|kalbim|titr|kızar|konuşama/.test(s)) return de('Heyecandan olur, o da fark etse kötü bulmaz. Tek cümleyi önceden hazırla, söyleyip geç. İkincisi daha kolay gelir.');
    if (/aynı sınıf|evet|yan sınıf|okul/.test(s)) return de('O zaman her gün fırsatın var. Yarın yalnız selam ver, öbür gün bir şey sor.');
  }
  if (D.konu === 'ogretmen') {
    if (/ne yaz|nasıl yaz|mesaj/.test(s)) return de('“Hocam merhaba, derste olanlarla ilgili uygun olduğunuz bir zamanda sizinle konuşmak isterim. Teşekkür ederim.” Kısa ve saygılı, gerisini yüz yüze anlat.');
    if (/annem|babam|aile/.test(s) && /konuş|söyle|anlat|lazım|gerek/.test(s)) return de('Evet, anlat. Olanı sırasıyla söyle, abartma. Gerekirse öğretmenle birlikte konuşursunuz.');
    if (/yapmamış|yapmadım|haksız|suçum|yanlış|boş yere/.test(s)) return de('Haksızlık daha çok dokunur. Dersten sonra yalnızken “Hocam, ben o değildim, bilmenizi istedim” de. Sınıfın önünde tartışma.', 'uzgun');
  }
  if (D.konu === 'kardes') {
    if (/ne yaz|ne desem|ne diyeyim|nasıl barış|özür/.test(s)) return de('“Ben de sert konuştum, kusura bakma. Barışalım mı?” Kısa tut, kim başlattı diye girme.');
    if (/konuşmuyor|küs|odasın|yüzüme/.test(s)) return de('Biraz soğusun. Akşam yemeğinde ya da bir şey ikram ederken konuşmak kolay olur.');
    if (/laf|o başlat|önce o|ben de|cevap ver|bağırdım/.test(s)) return de('İkiniz de parlamışsınız. Büyük olan değil, önce sakinleşen kazanır. Şimdi konuşuyor mu seninle?');
  }
  if (D.konu === 'mac') {
    if (/hatam|benim yüzüm|ben kaçır|suçlu/.test(s)) return de('Bir gol tek kişinin işi değil, top ona gelene kadar on kişi daha var. Pozisyonu bir kez düşün, dersini al, bırak.');
    if (/herkes|takım|ekip|arkadaş/.test(s) && /kız|küs|suçla|laf/.test(s)) return de('Maç sıcağında herkes birine kızar, yarın geçer. Sen “hatam vardı, düzelteceğim” dersen konu kapanır.');
    if (/ne yap|yarın|antrenman|düzelt/.test(s)) return de('Antrenmana on dakika erken git, aksayan hareketi yirmi kere tekrarla. Konuşmaktan çok bu görülür.');
  }
  if (D.konu === 'yeni') {
    if (/kamera|foto/.test(s) && /ayar|nasıl|çek/.test(s)) return de('Otomatik kipte bırak, HDR açık olsun, merceği sil. Işığı arkana al, ekranda yüze dokunup çek.');
    if (/pil|şarj/.test(s)) return de('Yeni pilin ilk hafta dalgalanması normal. Ekran parlaklığını otomatik yap, kullanmadığın uygulamaların arka planını kapat. Şarjı yirmi ile seksen arası tutmak iyi gelir.');
    if (/daha iyi|güzel|hızlı|kamera|ekran/.test(s)) return de('Ne güzel, farkı görmek keyifli. İlk ne yaptın onunla?', 'mutlu');
  }
  if (D.konu === 'aile') {
    if (/ne yap(?:malıyım|ayım|acağım|abilirim|sam|ıcam)/.test(s)) return de(`Kavga sürerken araya girme, odana geç. Ortalık durulunca ${D.bana ? '“bana bağırınca üzülüyorum”' : '“siz tartışınca üzülüyorum”'} de. Sık oluyorsa rehber öğretmenine de anlat.`);
    if (/bağır|kız(?:dı|ıyor)|laf söyle/.test(s)) { D.bana = true; return de('Sana bağırması haklı olduğu anlamına gelmez, siniri sana taşmış. Şimdi nasılsın, konuşabileceğin biri var mı evde?', 'uzgun'); }
    if (/ortada|arada|sessiz|karışmadım|odama|bir şey (?:yapmadım|demedim)/.test(s)) return de('Sessiz kalman yanlış değil. Onların kavgası senin suçun da değil, çözmek de senin işin değil.', 'uzgun');
    if (/barış|düzeldi|geçti/.test(s)) return de('Buna sevindim. Sen de biraz rahatla.', 'mutlu');
  }
  if (D.konu === 'heyecan') {
    if (/mide|kalbim|elim|ellerim|titr|nefes|terl|bulan/.test(s)) return de('Heyecan bedene vurur, zararı yok, geçer. Dört sayıda burnundan al, altı sayıda ver, beş kere yap. Sonra bir bardak su iç.');
    if (/çalışama|yetiş(?:mez|tirem|mey)|yapamaz|kötü geç|bilemez|unut/.test(s)) return de('Hepsi yetişmese de olur. Öğretmenin en çok üstünde durduğu iki konuyu seç, yirmişer dakika ayır. İstersen süreyi ben tutayım.');
    if (/sakin|rahatla|iyiyim|tamam|toparla/.test(s)) return de('Güzel. Bir saat çalış, sonra bırak. Bu gece iyi uyumak son tekrardan daha çok işe yarar.', 'mutlu');
    if (/hepsi|hiçbir|bilmiyorum/.test(s)) return de('Hepsi deyince büyük geliyor. Bir kâğıda konuları yaz, bildiğinin üstünü çiz. Kalan sandığından azdır.');
  }
  if (D.konu === 'sir') {
    if (/herkes|bütün sınıf|yaymış|duymuş|biliyor|anlatmış/.test(s)) return de('Bu gerçekten kırıcı, güvenini boşa çıkarmış. Birkaç güne başka şey konuşurlar ama ona söylemen lazım. Konuştun mu onunla?', 'uzgun');
    if (/kimseye|güvenme(?:mel|yeceğ|m)/.test(s)) return de('Herkes aynı değil. Bundan sonra önce küçük bir şey anlat, saklıyorsa büyüğünü söylersin.');
    if (/ne (?:yap|di|de)\S*|nasıl/.test(s)) return de('Yalnızken sor: “Bunu sana güvenip söylemiştim, neden anlattın?” Bağırmadan. Sınıfta soran olursa “özel konu” de, geç.');
  }
  if (D.konu === 'uyku') {
    if (/ne yap|nasıl uyu|uyurum/.test(s)) return de('Odayı karart, sırtüstü yat. Dört sayıda al, altı sayıda ver, yirmi kere say. Yarım saatte olmazsa kalk, sıkıcı bir şey oku.');
    if (/telefon|ekran|video|oyun/.test(s)) return de('Işık uykuyu kaçırır. Beni kapat, telefonu yatağın uzağına koy, alarmı oradan da duyarsın.');
    if (/kafam|aklım|düşün|yarın|sınav|dert/.test(s)) return de('Aklındakini bir kâğıda yaz, sabah bakarsın. Gece çözülecek bir şey yok, sabah kafan daha açık olur.');
  }
  if (D.konu === 'haber') {
    if ((m = q.match(/(?:^|\s)(\d{2,3}) (?:aldım|almışım|geldi|gelmiş)/)) && +m[1] >= 70 && +m[1] <= 100) { D.not = m[1]; return de(`${m[1]} mı, helal! Çalışmanın karşılığı bu. ${ders_(s) ? 'Evdekilere söyledin mi?' : 'Hangi dersti?'}`, 'mutlu'); }
    if (/(?:söyle|haber ver|anlat)/.test(s) && /annem|babam|ona|onlara/.test(s)) return de('Hemen söyle, böyle haber bekletilmez. İstersen mesajını hazırlayayım.', 'mutlu');
    if (/sen de sevin|sevindin mi|sevinsene/.test(s)) return de('Sevinmez miyim, keyfim yerine geldi. Bugünü küçük bir ödülle kapat, hak ettin.', 'mutlu');
    if (D.not && ders_(s) && s.split(' ').length < 4) return de(`${buyuk(ders_(s))}, kolay ders değil. Bravo sana. Evdekilere söyledin mi?`, 'mutlu');
  }
  if (D.konu === 'sikinti') {
    if ((m = s.match(/resim|çizer|çizim|çizsem|gitar|piyano|bağlama|yemek yap|kek|kitap|yazı yaz|hikaye|hikâye|lego|puzzle|yapboz/))) return de(/resim|çiz/.test(m[0]) ? 'Çok iyi fikir, el unutmaz. Pencereden gördüğün ilk şeyi çiz, on dakika yeter. Bitince anlat bana.' : /gitar|piyano|bağlama/.test(m[0]) ? 'Al eline o zaman. En sevdiğin şarkının yalnız girişini çal, gerisi gelir.' : /yemek|kek/.test(m[0]) ? 'Güzel olur. Dolapta ne varsa söyle, ona göre bir şey bulalım.' : /kitap/.test(m[0]) ? 'Olur, on sayfa oku, sarmazsa bırak. Elinde ne var?' : 'Güzel, hemen başla. On dakika uğraş, sıkılırsan başka şey buluruz.', 'mutlu');
    if (/dışarı\S*.*(?:çıkasım yok|çıkmak istemi|canım istemi|soğuk|çıkamam)/.test(s)) return de('Çıkma o zaman, ev de olur. Bir tarif dene, bir şeyler çiz ya da bana bir soru sor. Hangisi?');
    if (/herkes|kimse|arkadaş|yalnız/.test(s) && /git|yok|kaldım|meşgul/.test(s)) return de('Herkes gidince günler uzuyor, haklısın. Birine “ne yapıyorsun” diye bir fotoğraf at, bir de kendine küçük bir iş bul. Ne yapmayı seversin?');
  }
  return null;
}
const ders_ = (s) => s.match(new RegExp(`(^|\\s)${DERS}`))?.[2];
const DINLE = ['Dinliyorum. Seni en çok hangisi yoruyor?', 'Haklısın, kolay değil. Sonra ne oldu?', 'Buradayım, acele etme. Devam et.'];
export const dertDinle = (s, simdi = new Date()) => (dert && simdi - dert.t < 5 * 6e4 && !/(?:^|\s)(?:kaç|kim|nedir|nerede|hangi|ne zaman|nasıl|aç|ara|kur|yaz|göster|bul|çal|öner)(?=\s|$)|m[ıiuü](?:sın|sin|sun|sün)?$/.test(s) ? de(/haber|sevinc|yeni/.test(dert.konu) ? sec(['Ne güzel, anlat biraz daha.', 'Keyfin sesinden belli. Sonra ne oldu?'], 'i') : sec(DINLE, 'd')) : null);
const sakaSoz = (k) => `${buyuk(k)} şakası çoğu insana dokunur, belki hep duyuyordur. Kısa bir özür iyi gelir. Ne yazacağını birlikte bulalım mı?`;

// ---- giriş: önceki işe bağlı mı
export function onceki(s, d, rakam, simdi = new Date()) {
  { const o4 = once4(s, rakam(s), simdi, konu3, unut2); if (o4) { unutD(); return o4; } }
  const n = +simdi; if (is && n - is.t > OMUR) is = null; if (eskiIs && n - eskiIs.t > OMUR * 2) eskiIs = null; if (dert && n - dert.t > OMUR * 2) dert = null; if (soru && n - soru.t > OMUR) soru = null;
  s = s.replace(/(^|\s)bi(?=\s)/g, '$1bir').replace(/yo(?=\s|$)/g, 'yor').replace(/(\S)ıcam|(\S)icem/g, (t) => t).trim(); let m; const q = rakam(ayir(s)), I = is;
  { const g = genel(s, q, simdi); if (g) { if (g.sayi) is = { tur: 'sayi', t: n, ...g.sayi }; if (g.duygu || /hasta|disla/.test(g.soz)) dert = null; return g; } }
  { const g = dagarcik(s, +simdi); if (g) { unut4(); is = dert = soru = null; return g; } }
  // konuya dönüş
  if (/(?:ona|oraya|o konuya|konuya|asıl konuya|bizim konuya|oyuna|öneriye) (?:geri )?dön(?:elim|sek|eyim)|nerede kalmıştık|ne diyorduk/.test(s)) { const g = I?.tur === 'oneri' ? I : eskiIs?.tur === 'oneri' ? eskiIs : null; if (g) { is = g; g.t = n; if ((m = q.match(/(\d+) kişi/))) g.kisi = +m[1]; return oyunVer(g); } if (dert) return de({ sinav: `${dert.ders ? buyuk(dert.ders) + ' sınavını' : 'Sınavı'} konuşuyorduk. Seni en çok ne zorluyor?`, arkadas: 'Arkadaşını konuşuyorduk. Ona yazmaya karar verdin mi?', sevinc: 'Güzel haberini konuşuyorduk. Sonra ne oldu?', sikinti: 'Sıkıldığını söylüyordun. Bir şey bulabildin mi?' }[dert.konu] || 'Anlattığın şeyde kalmıştık. Şimdi nasıl oldu?'); }
  // birlikte oynanan oyun
  if (/(?:arkadaş\S*|yılbaşı\S*|toplu|kalabalık|kuzen\S*|ailece|evde) .*(?:ne oyna|oyun (?:söyle|öner|bul))|ne oynasak|kaç kişilik oyun|\d+ kişi(?:lik|yiz)? .*(?:oyun|oyna)/.test(q) && !/telefon|bilgisayar|sizin|senin/.test(s)) { eskiIs = is; is = { tur: 'oneri', t: n, verilen: [], kisi: +(q.match(/(\d+) kişi/)?.[1] || 0) }; return oyunVer(is); }
  if (I?.tur === 'oneri') { if ((m = q.match(/^(?:biz )?(\d+) kişi(?:yiz|yiz biz)?(?: .*)?$/))) { I.kisi = +m[1]; return oyunVer(I); } if (/^(?:bir tane daha|bir daha|başka|daha|sonraki|onu bil\S*|onu biliyoruz|onu oynadık|olmaz o)(?: (?:söyle|var mı|öner|bir şey|bir tane|ver|başka))*$/.test(s)) return oyunVer(I); }
  if ((m = s.match(/(?:^|\s)(film|dizi|yemek|yemeği|kitap|müzik|şarkı|fıkra|bilmece|oyun) (öner|söyle|anlat|bul)(?:ir misin|sene)?$/)) && s.split(' ').length < 9 && !/şarkı söyle/.test(s)) { const a = m[1].replace('yemeği', 'yemek'); oner = { t: n, duz: s.split(' ').length < 3, komut: `${a} ${/fıkra/.test(a) ? 'anlat' : /bilmece/.test(a) ? 'sor' : 'öner'}` }; if (oner.komut !== s && !/^(?:korku|komedi|aksiyon|bilim|romantik|aile|türk|yabancı|animasyon|macera|\S+l[ıiuü])$/.test(s.split(' ').at(-3) || '')) return oner.komut; }
  else if (oner && n - oner.t < OMUR && !(oner.duz && /^(?:başka|bir tane daha)/.test(s)) && /^(?:(?:yok|hayır|ya|peki) )*(?:başka|bir tane daha|başka bir şey|onu (?:izledim|okudum|dinledim|yedim|biliyorum|gördüm|sevmem|sevmiyorum)|bunu (?:izledim|okudum|biliyorum|sevmem)|izledim(?: onu)?|sevmedim|beğenmedim|olmaz)(?: (?:onu|bunu|söyle|öner|var mı|bir şey|başka|bir tane|olsun|zaten|ya))*$/.test(s)) { oner.t = n; return oner.komut; }
  if ((m = q.match(/(\d+) (sayfa|soru|kelime|konu|kilometre)(?:lık|lik)? .*?(?:her gün|günde) (\d+)(?: \S+)? .*(?:kaç gün|ne zaman bit|ne kadar sür)/)) && +m[3]) { is = { tur: 'sayi', t: n, v: Math.ceil(m[1] / m[3]), birim: 'gün', kume: +m[1], kumeAd: m[2] }; return { soz: `${is.v} günde biter.`, baglam: 1 }; }
  if ((m = q.match(/^((?:\d+|yarım) (?:dakika|saat|saniye))(?:lık|lik|luk|lük)? (?:bir )?(?:süre|sayaç|zamanlayıcı) (?:başlat|kur|tut|say) .+$/))) return `${m[1]} süre tut`;
  if (/(?:^|\s)kaç (?:tane )?alarm|alarmlarım(?:ı)? (?:neler|göster|say|söyle)|hangi alarm/.test(s)) return { soz: I?.tur === 'alarm' ? `Son konuştuğumuz ${iki(Math.floor(I.dk / 60))}.${iki(I.dk % 60)}. Telefonun saatindekileri göremem.` : 'Telefonun saatindeki alarmları göremem, saat uygulamasında hepsi yazar.', baglam: 1 };
  if (is?.tur === 'gun' && n - is.t < OMUR && /^(?:peki |ya )?(?:o güne|oraya|o tarihe)(?: kadar)? kaç gün (?:var|kaldı|kalıyor)$/.test(s)) { const f = gunFark(is.g, simdi); return { soz: f >= 0 ? `${f} gün var.` : `${-f} gün geçti.`, baglam: 1 }; }
  if (/alarm/.test(s) && (m = q.match(/(\d{1,2})(?:[.: ](\d\d))? ?'?(?:y?[ıiuü]|s[ıiuü]) (\d{1,2})(?:[.: ](\d\d)| (buçuk))? ?'?y?[ae] (?:çevir|al|çek|değiştir|yap)/)) && +m[3] < 24) return `${/yarın/.test(s) ? 'yarın ' : ''}${iki(m[3])}.${m[4] || (m[5] ? '30' : '00')} alarm kur`;          // "7'yi 8'e çevir": yeni saat ikincisidir
  { const P = [...q.replace(/(\d)\.(?=\d{3})/g, '$1').matchAll(/(\d+(?:,\d+)?) (?:lira|tl)(?=\s|$)/g)].map((x) => sayi(x[1])); if (P.length > 1 && /toplam|hepsi|ne eder|ne tuttu|kaç eder/.test(s) && !/yüzde|kişi|üst|verdim|taksit|indirim| kala?n/.test(s)) { const v = P.reduce((a, b) => a + b, 0); is = { tur: 'sayi', t: n, v, birim: 'lira', kalem: P }; return { soz: `Toplam ${goster(v)} lira.`, baglam: 1 }; } }
  if ((m = q.match(/(?:^|\s)(\d+) (gün|hafta|ay) (sonra|önce)(?:s[ıi])? (?:hangi gün|günlerden ne|ne gün|ayın kaçı|hangi tarih|hangi güne)/)) && !/(?:^|\s)(?:ondan|o günden|o tarihten|oradan)\s/.test(s)) { const D = new Date(simdi.getFullYear(), simdi.getMonth(), simdi.getDate()), b = /(?:'?[dt][ae]n|yarından|yılbaşından) \d+ (?:gün|hafta|ay)/.test(q) ? gunBul(q, simdi) : null, X = b || D, a = (m[3] === 'önce' ? -1 : 1) * m[1]; m[2] === 'ay' ? X.setMonth(X.getMonth() + a) : X.setDate(X.getDate() + a * (m[2] === 'hafta' ? 7 : 1)); eskiIs = is; is = { tur: 'gun', t: n, g: X }; return { soz: `${gunYaz(X, X.getFullYear() !== simdi.getFullYear())}.`, baglam: 1 }; }
  if ((m = q.match(/(\d{1,2} \S+|yılbaşı\S*|yarın) (?:ile|la|le) (?:bugün|bu gün) arasında (?:kaç|ne kadar) (gün|hafta)/)) || (m = q.match(/bugün(?:le| ile) (\d{1,2} \S+|yılbaşı\S*) arasında (?:kaç|ne kadar) (gün|hafta)/))) { const D = gunBul(m[1], simdi); if (D) { const f = Math.abs(gunFark(D, simdi)); return { soz: m[2] === 'hafta' ? (f % 7 ? `${f} gün, yani ${Math.floor(f / 7)} hafta ${f % 7} gün.` : `Tam ${f / 7} hafta.`) : `${f} gün var.`, baglam: 1 }; } }
  if ((m = q.match(/(?:^|\s)(\d[\d.,]*)(?: ?\S{1,2})? (\d[\d.,]*)(?: ?\S{1,2})? (eklersem|eklesem|çıkarırsam|çıkarsam) (\d[\d.,]*) m[ıiuü] (?:çıkıyor|eder|oluyor|yapar)/))) { const x = /ekle/.test(m[3]) ? sayi(m[1]) + sayi(m[2]) : sayi(m[1]) - sayi(m[2]); return { soz: x === sayi(m[4]) ? `Evet, ${goster(x)} eder.` : `Hayır, ${goster(x)} eder.`, baglam: 1 }; }
  // alarm ve süre
  if (I?.tur === 'alarm') {
    const sr = q.match(new RegExp('(?:^|\\s)' + SURE + '(?=\\s)')), kay = /(?:^|\s)(geç|ileri|sonra|sonraya|ertele)(?=\s|$)/.test(s) ? 1 : /(?:^|\s)(erken|öne|önce|önceye|geri)(?=\s|$)/.test(s) ? -1 : 0, yeni = (dk) => { let x = (dk % 1440 + 1440) % 1440; return `${I.gun ? I.gun + ' ' : ''}${iki(Math.floor(x / 60))}.${iki(x % 60)} alarm kur`; };
    if (sr && kay && !/uyandır|hatırlat|alarm kur/.test(s)) return yeni(I.dk + kay * Math.round(saniye(sr[1]) / 60));
    if ((m = q.match(/(\d{1,2})(?:[.: ](\d\d)| (buçuk))?(?:'?[dae]*)? (?:değil(?: de)?|yerine) (\d{1,2})(?:[.: ](\d\d)| (buçuk))?/)) && +m[4] < 24) return yeni(m[4] * 60 + +(m[5] || (m[6] ? 30 : 0)));
    if (/(?:her gün|hafta içi|hafta sonu|haftanın|tekrar\S*)/.test(s) && /tekrarla|her gün|kapalı|çalmasın|olsun|sadece|yalnız/.test(s) && s.split(' ').length < 8) return { soz: 'Tekrarı ben kuramıyorum. Saat uygulamasında alarma dokun, günleri oradan seç.', baglam: 1 };
    if (VAZGEC.test(s) || /^(?:o |şu |bu )?alarmı? ?(?:kaldır|sil|iptal|kapat|boş ?ver|vazgeç)/.test(s)) { is = null; return { soz: `Tamam, ${iki(Math.floor(I.dk / 60))}.${iki(I.dk % 60)} alarmını bıraktım. Telefonun saatine kurduysan oradan da sil.`, alarmSil: true, baglam: 1 }; }
    if ((m = q.match(/^(?:yok |hayır |ya |aslında |sen onu |onu |ama )*(\d{1,2})(?:[.: ](\d\d)| (buçuk))? ?(?:'?y?[ae])? ?(?:olsun|yap|al|çek|kur)$/)) && +m[1] < 24) return yeni(m[1] * 60 + +(m[2] || (m[3] ? 30 : 0)));
  }
  if (I?.tur === 'sure') {
    const kalan = I.durdu ? I.sn : Math.max(0, I.sn - Math.round((n - I.bas) / 1000)), yuv = kalan > I.sn - 30 ? I.sn : kalan, sr = q.match(new RegExp('(?:^|\\s)' + SURE + '(?=\\s)')), kur = (sn, soz) => ({ iki: `${sn % 60 ? sn + ' saniye' : sn / 60 + ' dakika'} süre tut`, soz });
    if (sr && !I.durdu && /(?:daha )?(?:ekle|uzat|koy|ver)(?:sene)?$|daha$/.test(s) && !/listeye|nota/.test(s)) { const y = yuv + saniye(sr[1]); return kur(y, `Uzattım, ${sureSoz(y)} oldu.`); }
    if (sr && !I.durdu && /(?:kısalt|azalt|çıkar|düş)$/.test(s) && yuv - saniye(sr[1]) > 0) { const y = yuv - saniye(sr[1]); return kur(y, `Kısalttım, ${sureSoz(y)} kaldı.`); }
    if ((m = q.match(/^(?:süreyi |onu |sayacı )?(\d+)(?: dakika)?(?: ?y?[ae])? (?:çıkar|yap|indir|düşür|getir)$/)) && m[1] > 0) return kur(m[1] * 60, `Süre ${m[1]} dakika oldu.`);
    if (/(?:hala|hâlâ|hâla) .*(?:çalış|sür|işl)|sürüyor mu|çalışıyor mu|bitti mi/.test(s)) return { soz: I.durdu ? 'Hayır, durdurdum.' : kalan ? `Evet, yaklaşık ${sureSoz(kalan)} kaldı.` : 'Bitti.', baglam: 1 };
    if (!I.durdu && (VAZGEC.test(s) || /^(?:şimdi |süreyi |sayacı )+(?:iptal et|iptal|durdur|kapat|bitir)$/.test(s))) return 'süreyi durdur';
    if (/(?:^|\s)(yine|yeniden|tekrar|bir daha|aynısını)(?=\s|$)/.test(s) && /kur|başlat|tut|say|olsun/.test(s)) { const y = Math.round(/yarısı/.test(s) ? I.sn / 2 : /iki katı/.test(s) ? I.sn * 2 : I.sn); return kur(y, `${sureSoz(y)} başladı.`); }
    if (!I.durdu && kalan > 0 && /^(?:ne kadar|kaç dakika|kaç dk) (?:kaldı|var)$/.test(s)) return { soz: `Yaklaşık ${sureSoz(kalan)} kaldı.`, baglam: 1 };
  }
  // liste ve not
  if (I?.tur === 'liste') {
    const L = d.liste || [];
    if ((m = s.match(/^(?:(?:ilk |önceki |az önceki )?(?:söylediklerimden|onlardan|içinden|oradan) |yok |aslında )*(\S+?)(?:(?:y|n)?[ıiuü])? (?:çıkar|sil|at|kaldır)(?: .*)?$/)) && m[1].length > 1 && !/^(?:hepsi|bütün|tüm)/.test(m[1])) { const k = m[1], uy = L.filter((x) => kk(x).split(' ').some((w) => w === k || (w.length > 2 && (w.startsWith(k.slice(0, -1)) || k.startsWith(w))))); if (uy.length === 1) { d.liste = L.filter((x) => x !== uy[0]); return { soz: 'Listeden çıkardım.', liste: d.liste, yaz: true, baglam: 1 }; } if (!uy.length && /çıkar|kaldır/.test(s)) return { soz: 'O listede yok.', liste: L, baglam: 1 }; }
    if (/^(?:şimdi |peki )?(?:ne kaldı|neler kaldı|ne var|neler var|ne oldu liste|oku|bir oku|kaç tane oldu|say)(?: .*)?$/.test(s)) return 'listemi oku';
    if ((m = s.match(/^(?:bir de|birde|ha bir de|ayrıca|ha|sonra) (.+?)(?: (?:ekle|yaz|al|koy|lazım|olsun))?$/)) || (m = s.match(/^((?:\S+ ){0,2}\S+) (?:da|de)(?: (?:ekle|yaz|al|koy|olsun))?$/))) if (m[1].split(' ').length < 5 && !/(?:^|\s)(?:ne|kaç|kim|nasıl|mı|mi|mu|mü|ben|sen|var|yok|alarm|ara)(?=\s|$)|(?:yor|dım|dim|dum|düm|tım|tim|acağım|eceğim)(?:um)?(?=\s|$)/.test(m[1])) return `listeye ${m[1]} ekle`;
  }
  if (I?.tur === 'not' && d.not?.length) {
    const N = d.not.at(-1);
    if ((m = s.match(/^(?:(?:o |bu )?not(?:un|umun) )?(?:altına|yanına|sonuna|ona|oraya|nota|içine|bir de|ha bir de)(?: da| de)? (.+?)(?: diye)?(?: (?:de|da))? (?:ekle|yaz|koy)$/))) { N.y = `${N.y.replace(/[.,;]+$/, '')}, ${m[1]}`; return { soz: `Ekledim: “${N.y}”.`, yaz: true, baglam: 1 }; }
    { const Z = /(\d{1,2})(?:[.: ]\d\d)?(?='?(?: ?[dt][ae])(?:\s|$))/, y = q.match(/(?:saat |saati )?(\d{1,2})(?:[.: ](\d\d)| (buçuk))? ?(?:olsun|olacak|yap|ymış|miş|müş|mış)$/) || q.match(/saat(?:i)? (\d{1,2})(?:[.: ](\d\d))?/), Q = rakam(kk(N.y)), e = Q.match(Z); if (y && e && +y[1] < 24 && /düzelt|değiştir|yanlış|olsun|olacak|aslında|mış|miş/.test(s)) { N.y = buyuk(Q.slice(0, e.index) + y[1] + (y[2] ? '.' + y[2] : y[3] ? '.30' : '') + Q.slice(e.index + e[0].length).replace(/^('? ?)[dt][ae](?=\s|$)/, (t, a) => a + (y[2] || y[3] ? t.slice(a.length) : { 0: +y[1] === 20 ? 'de' : 'da', 3: 'te', 4: 'te', 5: 'te', 6: 'da', 9: 'da' }[y[1] % 10] || 'de'))); return { soz: `Düzelttim: “${N.y}”.`, yaz: true, baglam: 1 }; } }
    if (/yanlış|karıştır|değil|aslında|pardon|yok|düzelt|değiştir|olsun/.test(s) || /(?:mış|miş|muş|müş)$/.test(s)) {
      const G = GUN.map(kk), var1 = [...G].sort((a, b) => b.length - a.length).find((g) => new RegExp(`(^|\\s)${g}`).test(kk(N.y))), yeni = [...s.matchAll(new RegExp(`(?:^|\\s)(${[...G].sort((a, b) => b.length - a.length).join('|')})(?=ymış|ymiş|ye|ya|\\s|$)`, 'g'))].map((x) => x[1]).filter((g) => g !== var1).at(-1);
      if (var1 && yeni) { const i = kk(N.y).indexOf(var1); N.y = N.y.slice(0, i) + (/[A-ZÇĞİÖŞÜ]/.test(N.y[i]) ? buyuk(yeni) : yeni) + N.y.slice(i + var1.length); return { soz: `Düzelttim: “${N.y}”.`, yaz: true, baglam: 1 }; }
      if ((m = s.match(/(\S+) değil (?:de )?(\S+?)(?:ymış|ymiş|mış|miş|muş|müş|ydı|ydi)?(?: olacak| yaz| olsun)?$/)) && kk(N.y).includes(m[1])) { const i = kk(N.y).indexOf(m[1]); N.y = N.y.slice(0, i) + m[2] + N.y.slice(i + m[1].length); return { soz: `Düzelttim: “${N.y}”.`, yaz: true, baglam: 1 }; }
    }
    if (/^(?:peki |şimdi |hadi )?(?:bir |onu |geri |notu |o notu |notumu |bana )*(?:oku|okusana|okur musun|göster)(?: bakalım| bana| bakayım)?$|^ne yazdın/.test(s)) return { soz: `“${N.y}”`, baglam: 1 };
    if (VAZGEC.test(s)) { d.not.pop(); is = null; return { soz: `“${N.y}” notunu sildim.`, yaz: true, baglam: 1 }; }
  }
  // sayı: sonucu sürdürme
  if (I?.tur === 'sayi' || I?.tur === 'gun') {
    const r = s.replace(/^(?:(?:peki|şimdi|sonra|e|tamam|bir de|ha|yok|yani)\s)+/, ''), r2 = r.replace(/^(?:onu|bunu|şunu|sonucu|çıkanı|hepsini|onun|bunun|şunun|sonucun|ondan|bundan|şundan|içinden|oradan|o günden|o tarihten|üstüne|üzerine|ona|buna)(?: da| de)?(?=\s)\s*/, ''), bagli = r !== r2, k = rakam(ayir(r2)).replace(/\s+(?:şimdi|peki|bakalım|bakayım|sonra|kaç|ne|eder|yapar|olur|ediyor|çıkar mı)(?=\s|$)/g, '').trim(), v = I.v, son = (x, b) => { if (b) I.birim = b; const y = { soz: `${tam(x) ? '' : 'Yaklaşık '}${goster(x)} ${I.birim ? I.birim + ' ' : ''}eder.`, baglam: 1 }; I.v = x; I.t = n; return y; };
    if (I.tur === 'sayi' && (m = q.match(/(\d+) kişi(?:yiz|yik)?(?: .*)?(?:böl|kişi başı|düşer|düşüyor|bölüş)/)) && !/\d+ (?:lira|tl)/.test(q) && +m[1]) { const top = I.bolen ? I.toplam : v; I.bolen = +m[1]; const y = top / m[1]; I.toplam = top; I.v = y; I.t = n; return { soz: `Kişi başı ${tam(y) ? '' : 'yaklaşık '}${goster(y)} ${I.birim || 'lira'}.`, baglam: 1 }; }
    if (I.tur === 'sayi' && (m = q.match(/(?:^|\s)(\d{1,2}) taksit/)) && +m[1] > 1 && !/\d+ (?:lira|tl)/.test(q)) { const y = v / m[1]; is = { tur: 'sayi', t: n, v: y, birim: 'lira', taksit: true }; return { soz: `Farksızsa ayda ${tam(y) ? '' : 'yaklaşık '}${goster(y)} lira.`, baglam: 1 }; }
    if (I.tur === 'sayi' && /faiz|vade farkı|peşin fiyat/.test(s) && /var mı|m[ıi](?:\s|$)|ne kadar/.test(s)) return { soz: 'Onu mağaza ve kart belirler, ben bilemem. Ödemeden önce toplam tutarı sor, peşin fiyatla karşılaştır.', baglam: 1 };
    if (I.tur === 'sayi' && I.kalem && (m = q.match(/(\d+) (?:lira|tl)\S* .*(?:ben ödedim|onu düş|onu çıkar|hariç).*?(\d+) kişi/)) && +m[2]) { const top = I.toplam || v, k2 = top - m[1]; if (k2 >= 0) { I.v = k2 / m[2]; I.t = n; return { soz: `Kalan ${goster(k2)} lira, kişi başı ${goster(I.v)} lira.`, baglam: 1 }; } }
    if (I.tur === 'sayi' && I.kalem && /(?:toplam\S*|hesab\S*) .*(?:kontrol|doğru|yanlış|emin)|(?:kontrol|bir daha|tekrar) .*topla/.test(s)) { const top = I.kalem.reduce((a, b) => a + b, 0); return { soz: `${I.kalem.map(goster).join(' + ')} = ${goster(top)}. Doğru.`, baglam: 1 }; }
    if (I.tur === 'sayi' && (m = q.match(/yüzde (\d+)(?: \S{1,5})?(?: daha)?(?: bir)? (indirim|zam|artış|kdv)/)) && /üstüne|bir de|o fiyata|indirimli|buna|ona|daha|gelse|yapsa/.test(s) && !/\d+ (?:lira|tl)/.test(q)) { I.bas ??= I.v; return son(v * (1 + (m[2] === 'indirim' ? -1 : 1) * m[1] / 100)); }
    if (I.tur === 'sayi' && I.ilk && /(?:baştan|toplam\S*|toplamda) .*yüzde kaç/.test(s) && I.ilk > 0) { const y = (1 - v / I.ilk) * 100; return { soz: y >= 0 ? `Toplam yüzde ${goster(y)} indirim.` : `Toplam yüzde ${goster(-y)} artış.`, baglam: 1 }; }
    if (I.tur === 'sayi') { const T = q.replace(/(\d)\.(?=\d{3})/g, '$1');
      if ((m = T.match(/^(?:bir de |üstüne |yanına |sonra )?(\d+) (?:lira|tl)\S*(?: \S+){0,4} (?:aldım|alsam|alırsam|ekledim|harcadım|ödedim)?(?: .*)?(?:toplam|hepsi)/)) && !/yüzde/.test(T)) return son(v + +m[1], 'lira');
      if ((m = T.match(/(\d+) (?:lira |tl )?(?:verdim|versem|uzattım|verirsem).*(?:üst|geri|kalan|kaç|ne)/)) && +m[1] >= v && !/ve \d/.test(T)) { const u = m[1] - v; I.v = u; I.t = n; I.birim = 'lira'; return { soz: `Para üstü ${goster(u)} lira.`, baglam: 1 }; }
      if (I.kume && (m = T.match(/(?:ilk )?(\d+) gün.*?(\d+)(?: \S+)? (?:oku|çöz|yap|bit|gez|koş)\S*.*(?:kal|kaç)/)) && m[1] * m[2] <= I.kume) { I.gecen = +m[1]; I.kume -= m[1] * m[2]; I.v = I.kume; I.t = n; return { soz: `${goster(I.kume)} ${I.kumeAd} kaldı.`, baglam: 1 }; }
      if (I.kume && (m = T.match(/(?:kalan\S*|gerisini|bundan sonra) .*?(\d+)(?: \S+)? .*(?:kaç gün|ne kadar sür|ne zaman bit)/)) && +m[1]) { const g = Math.ceil(I.kume / m[1]); I.v = g; I.birim = 'gün'; I.t = n; return { soz: `${g} günde biter.`, baglam: 1 }; }
      if (I.gecen && I.birim === 'gün' && /toplam .*kaç gün|kaç gün .*toplam/.test(s)) { I.v += I.gecen; I.gecen = 0; return { soz: `Toplam ${I.v} gün.`, baglam: 1 }; } }
    if (I.tur === 'sayi' && k.split(' ').length < 7) {
      if ((m = k.match(/^yüzde (\d+)(?: \S{1,5})?(?: de| da)?(?: zam)? (?:ekle|koy|bindir|yap)$/))) return son(v * (1 + m[1] / 100)); if ((m = k.match(/^yüzde (\d+)(?: \S{1,5})?(?: indirim)? (?:düş|çıkar|indir|eksilt|yap)$/))) return son(v * (1 - m[1] / 100)); if ((m = k.match(/^yüzde (\d+)(?: \S{1,5})?$/)) && (bagli || / (?:kaç|ne)/.test(s))) return son(v * m[1] / 100);
      if (/^yarısı(?:nı)?(?: al)?$/.test(k)) return son(v / 2); if (/^çeyreği(?:ni)?(?: al)?$/.test(k)) return son(v / 4); if ((m = k.match(/^(\d+) ?(?:kat[ıi]|misli)$/))) return son(v * m[1]); if (/^karesi(?:ni)?$/.test(k)) return son(v * v); if (/^karekökü$/.test(k) && v >= 0) return son(Math.sqrt(v)); if ((m = k.match(/^(\d+)(?: t[ea])? (\d+)(?: [ıiuü]| s[ıi])?$/)) && /[dt][ea] /.test(r2) && +m[1]) return son(v * m[2] / m[1]);
      if ((m = k.match(/^(\d[\d.,]*)(?: (?:lira|tl|dakika|tane))?(?: \S{1,3})?(?: daha)? (?:ekle|koy|topla|artı)$/)) || (m = k.match(/^(\d[\d.,]*)(?: (?:lira|tl))? daha$/))) return son(v + sayi(m[1])); if ((m = k.match(/^(\d[\d.,]*)(?: (?:lira|tl|dakika|tane))?(?: \S{1,3})? (?:çıkar|çıkart|düş|eksilt|çıkarırsak|gitti|harcadım)$/))) return son(v - sayi(m[1]));
      if ((m = k.match(/^(\d[\d.,]*)(?: ?\S{1,2})?(?: kişiye| kişi)? (?:böl|bölersek|bölüş|bölsek|bölsene)$/)) && sayi(m[1])) return son(v / sayi(m[1])); if ((m = k.match(/^(\d[\d.,]*)(?: ?\S{1,3})? (?:çarp|çarparsak|çarpsana)$/))) return son(v * sayi(m[1]));
    }
    if (I.tur === 'gun') {
      if ((m = rakam(ayir(r2)).match(/^(\d+) (gün|hafta|ay) (sonra|önce)/)) && (bagli || /^(?:peki|ya) /.test(s))) { const D = new Date(I.g), a = (m[3] === 'önce' ? -1 : 1) * m[1]; m[2] === 'ay' ? D.setMonth(D.getMonth() + a) : D.setDate(D.getDate() + a * (m[2] === 'hafta' ? 7 : 1)); I.g = D; I.t = n; return { soz: `${gunYaz(D)}.`, baglam: 1 }; }
      if (/^(?:peki |bugünden |şimdi )*(?:(?:oraya|o güne|ona|buna|o tarihe) )?(?:daha )?(?:kaç gün|ne kadar) (?:var|kaldı|kalıyor)$/.test(s)) { const f = gunFark(I.g, simdi); return { soz: f > 0 ? `${gunYaz(I.g)} gününe ${f} gün var.` : f ? `${gunYaz(I.g)} ${-f} gün önceydi.` : 'O gün bugün.', baglam: 1 }; }
      if ((m = s.match(/^(?:peki|ya|e) (.+)$/)) && m[1].split(' ').length < 4 && !/hava|ders|sınav/.test(s)) { const D = gunBul(rakam(m[1]), simdi); if (D) { I.g = D; I.t = n; return { soz: `${buyuk(m[1].replace(/ (?:hangi gün|günlerden ne|ne gün)$/, ''))} ${gunYaz(D, D.getFullYear() !== simdi.getFullYear())}.`, baglam: 1 }; } }
    }
  }
  // bilgi: özne taşınır
  if ((m = s.match(/^(?:peki )?(.+?) (?:para(?:sının|nın|ları\S*)? (?:adı|birimi)|parası) (?:ne|nedir|neydi)(?: \S+)?$/)) || (m = s.match(/^(?:peki )?(?:para(?:sının|larının)? (?:adı|birimi)|parası) (?:ne|nedir)(?: (?:onların|onun|oranın))?$/))) { const u = m[1] && !/^(?:onun|onların|oranın|orada)$/.test(m[1]) ? yalinUlke(m[1]) : soru?.ulke; if (u) { soru = { t: n, ulke: u, ne: 'para', ozne: u }; return { soz: `${buyuk(PARA[u])}.`, baglam: 1 }; } }
  if ((m = s.match(/^(?:benim )?ilk (?:sorduğum|dediğim|söylediğim) ülkenin (.+)$/)) && ilkU) { soru = { t: n, ulke: ilkU, ozne: ilkU, ne: m[1] }; return /para/.test(m[1]) ? { soz: `${buyuk(PARA[ilkU])}.`, baglam: 1 } : `${ilkU} ${m[1]}`; }
  if (soru?.ulke && /(?:^|\s)(?:orada|oranın|onların|o ülkenin|o ülkede|ülkenin)(?=\s|$)/.test(s)) { const u = soru.ulke; if (/para/.test(s) && !/karşılı|kaç|eder/.test(s)) return { soz: `${buyuk(PARA[u])}.`, baglam: 1 }; if (/dil/.test(s) && DIL[u]) return { soz: `${DIL[u]}.`, baglam: 1 }; }
  if (/(?:o|onun|bu) para(?:nın|sının)?(?:\s|$).*(?:dolar|lira|karşılı|kaç|eder)/.test(s) && soru?.ulke) return { soz: `${buyuk(PARA[soru.ulke])} kurunu bilmiyorum, uydurmayayım. Google’da günceli yazar.`, ac: ['Kura bak', 'https://www.google.com/search?q=' + encodeURIComponent(`1 dolar kaç ${PARA[soru.ulke]}`)], baglam: 1 };
  if (soru?.ulke && (m = s.match(/^(?:peki |ya )(\S+(?: \S+)?)(?: (?:ne|nasıl))?$/))) { const u = yalinUlke(m[1]); if (u) { const ne = soru.ne; soru = { t: n, ulke: u, ne, ozne: u }; if (ne === 'para') return { soz: `${buyuk(PARA[u])}.`, baglam: 1 }; return `${u} ${ne}`; } }
  if (soru?.ozne) { const o = soru.ozne; if ((m = s.match(/^(?:peki )?(?:onun|onların|oranın|orası?nın) (.+)$/))) { if (soru.ulke) soru = { ...soru, ne: m[1] }; return `${o} ${m[1]}`; } if ((m = s.match(/^(?:peki )?(?:o )?((?:nerede|nereli|ne zaman|kaç yaşında|kaç yılında|kaç|hangi) .+?|nereli)(?: (?:o|peki|acaba))*$/)) && /doğ|öl|yaş|nobel|ödül|evlen|çocuk|kitap|film|icat|bul|yaz|nereli|nüfus|büyük|kur/.test(m[1])) return `${o} ${m[1].replace(/doğmuş/, 'doğdu').replace(/ölmüş/, 'öldü')}`; }
  if (/(?:kimdi|kimmiş|neydi|neresiydi|(?:yaşı|boyu|nüfusu|yılı) kaçtı)$/.test(s) && s.split(' ').length > 2 && !/(?:^|\s)(?:adım|şifre\S*|numara\S*|sen|ben|benim|en son|az önce|dün|arayan|yazan)(?=\s|$)/.test(s)) return s.replace(/(kim|ne|neresi|kaç)(?:di|miş|ydi|tı)$/, '$1');
  if (!soru?.ozne && /^(?:peki )?(?:(?:nerede|ne zaman|kaç yaşında|kaç yılında) (?:doğ|öl)\S* o|onun .*(?:kaç|nerede|ne zaman|hangi)\S*(?: .*)?)$/.test(s) && !/numara|doğum günü/.test(s)) return { soz: 'Kimi soruyorsun, adını söyler misin?', baglam: 1 };
  if ((m = s.match(/^(?:bu arada|ha bu arada|unutmadan|konu dışı) (.{4,})$/))) return onceki(m[1], d, rakam, simdi) || m[1];
  // dertleşme
  if (dert) { const c = dertSur(s, q); if (c) { dert.t = n; return c; } } const b = /\?$/.test(s) ? null : dertBasla(s, q); if (dert && !dert.t) dert.t = n; if (b) return b;
  return null;
}
// ---- çıkış: bu cevap neye bağlanabilir
export function sonrasi(s, r, d, simdi = new Date()) {
  if (!r?.soz) return; const t = +simdi, koy = (x) => { if (is && is.tur !== x.tur) eskiIs = is; is = { ...x, t }; }; let m;
  if (r.alarm && !r.alarmSil) return koy({ tur: 'alarm', dk: r.alarm.sa * 60 + r.alarm.dk, gun: /Yarın/i.test(r.kart?.gun || '') ? 'yarın' : /Bugün/i.test(r.kart?.gun || '') ? '' : kk(r.kart?.gun || '') });
  if (r.sayac) return koy({ tur: 'sure', sn: r.sayac, bas: t }); if (r.durdur && is?.tur === 'sure') { is.durdu = true; is.t = t; return; }
  if (r.baglam) { if (is) is.t = t; return; }
  if (r.liste && /liste/i.test(r.soz + s) && !/not/.test(s)) return koy({ tur: 'liste' }); const N = d?.not?.at?.(-1); if (N && /^(?:Yazdım|Notlarına yazdım)/.test(r.soz)) return koy({ tur: 'not' });
  if (!r.bilmedi && !r.sohbet && (m = r.soz.match(/^(?:Kişi başı |Para üstü |Yaklaşık |Toplam |Haftada |Ayda )?(-?\d[\d.]*(?:,\d+)?)(?: (lira|dolar|avro|dakika|gün|kilo|gram|metre))?(?: (?:eder|çıkar|ediyor|ödersin))?\.(?:\s|$)/))) return koy({ tur: 'sayi', v: sayi(m[1]), birim: m[2] || '', ilk: +(s.match(/(?:^|\s)(\d+) (?:lira|tl)?\S* ?.*yüzde \d+ .*(?:indirim|zam)/)?.[1] || 0) || null });
  if (/gün|tarih|yarın|yılbaşı/.test(s) && (!r.sohbet || r.sohbet === 'gun') && !r.kart && (m = r.soz.match(new RegExp(`(\\d{1,2}) (${AY.join('|')})(?: (\\d{4}))?`)))) { const D = new Date(+(m[3] || simdi.getFullYear()), AY.indexOf(m[2]), +m[1]); if (!m[3] && gunFark(D, simdi) < -1) D.setFullYear(D.getFullYear() + 1); koy({ tur: 'gun', g: D }); }
  const q = s.replace(/^peki /, ''); if ((m = q.match(/^(\S+(?: \S+)?) (başkenti|nüfusu|yüzölçümü|resmi dili|dili|bayrağı|en \S+ \S+) (.+)$/)) && yalinUlke(m[1])) { const u = yalinUlke(m[1]); ilkU ??= u; soru = { t, ulke: u, ozne: u, ne: `${m[2]} ${m[3]}` }; return; }
  if (r.kaynak && !r.bilmedi && !r.sohbet) { if (/(?:^|\s)kim$|kimdi$/.test(q) && !/^\S+ \S+ kim$/.test(q) && (m = r.soz.match(/^([A-ZÇĞİÖŞÜ][\wçğıöşüÇĞİÖŞÜ.-]+(?: [A-ZÇĞİÖŞÜ][\wçğıöşüÇĞİÖŞÜ.-]+){0,3})/))) soru = { t, ozne: kk(m[1]) }; else if ((m = q.match(/^(.+?)(?:'?n?[ıiuü]n)? (?:kimdir|kim|ne zaman|nerede|nereli|kaç|hangi)(?= |$)/)) && !/^(?:o|bu|şu)$/.test(m[1])) soru = { t, ozne: m[1] }; }
}
