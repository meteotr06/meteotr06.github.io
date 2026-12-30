// Telefonda tek başına çalışan Muhittin'in beyni: kurallar ve hesap. Ağ yalnız hava, kur ve ansiklopedi için kullanılır. Kişiler, notlar ve düzeltmeler yalnız bu telefonda durur.
import { sozleAyar, oku as ayarOku } from './ayar.js';
import { harfle } from './harf.js'; import { dertDinle, onceki as baglamdan, sonrasi, unutBaglam } from './baglam.js'; import { gunluk13 } from './tur13.js'; import { adaylar, kisiSoz, onceki } from './tur6.js'; import { duzelt, duzeltme, eksikYaz, gelisim } from './tur9.js'; import { yedinci } from './tur7.js'; import { sekizinci } from './tur8.js'; import { benzer, tahmin } from './tur10.js'; import { yazim } from './tur11.js'; import { onikinci, okulOzet } from './tur12.js';
import { sohbet as sohbetIc, sohbetMi, gordu, unut, acikSohbet } from './sohbet.js';
import { aranan, basliklar, bilinen, cevapBul, veriCevap, veriMadde, veriSor } from './cevap.js';
import { gunluk, ekAt, ikiSayi, yerAdi, adSade, bol, YALIN } from './gunluk.js';
export const kucuk = (s) => s.toLocaleLowerCase('tr').replace(/[’'`´]/g, "'").replace(/[.!?,;:…]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim();
// Gündelik yazım: harf eksikleri, kısaltmalar, bitişik soru ekleri. Yalnız komutu anlamak için; kaydedilen söz kullanıcının yazdığı gibi kalır
const HARF = { ac: 'aç', acsana: 'aç', açsana: 'aç', açsan: 'aç', açıver: 'aç', kac: 'kaç', bugun: 'bugün', yarin: 'yarın', dk: 'dakika', dak: 'dakika', dakka: 'dakika', dakkaya: 'dakika', dakkada: 'dakikada', sn: 'saniye', cal: 'çal', nbr: 'naber', slm: 'selam', mrb: 'merhaba', nasil: 'nasıl', nasilsin: 'nasılsın', nasılsn: 'nasılsın', sagol: 'sağol', tesekkurler: 'teşekkürler', tşk: 'teşekkürler', arasana: 'ara', yazsana: 'yaz', kursana: 'kur', kapa: 'kapat', kis: 'kıs', goster: 'göster', muzik: 'müzik', sarki: 'şarkı', şarki: 'şarkı', fotograf: 'fotoğraf', simdi: 'şimdi', havasi: 'havası', olcak: 'olacak', yagmur: 'yağmur', ne_kadar: 'ne kadar', nekadar: 'ne kadar', buyut: 'büyüt', kucult: 'küçült', yavas: 'yavaş', hizli: 'hızlı', konus: 'konuş', turkiye: 'türkiye', havva: 'hava', öbürgün: 'öbür gün', alarımı: 'alarmı', alarım: 'alarm', çaldır: 'ara', çaldırsana: 'ara', rüzgâr: 'rüzgar', noldu: 'ne oldu', arıyalım: 'ara', arayalım: 'ara', giriver: 'aç', instaya: 'instagram', instayı: 'instagram', unutturma: 'hatırlat', ışığını: 'parlaklığını', makinası: 'makinesi', makinasını: 'makinesini', blutut: 'bluetooth', blututu: 'bluetooth', blutudu: 'bluetooth', foto: 'fotoğraf', selfi: 'selfie' };
export function anla(s) {
  let y = s.replace(/^(?:hey |ya |hadi |abi |lan |oğlum )?muhittin(?:im)?,? (?=\S)(?!ayar)/, '').replace(/^(?:hadi|lütfen|ya|bi|bir zahmet) (?=\S)/, '').replace(/(^|\s)bu gün(?=\s|$)/g, '$1bugün').split(' ').map((k, i, L) => k === 'havva' && /^ar/.test(L[i + 1]) ? k : HARF[k] || k).join(' ').replace(/ bir? (?=(?:ara|aç|çal|yaz|söyle)\S*$)/, ' ').replace(/(.) (?:bi|bakim|hele)$/, '$1').replace(/^(karanlık yap ekranı|ekranı (karart|karanlık yap))$/, 'karanlık mod aç');
  y = y.replace(/(^|\s)(aç|çal|ara|yaz|kur|söyle|göster|kapat|kıs|bul|oku|tut|anlat|çevir)(?:ar|er|ır|ir|ur|r|y?[ae]bilir)? ?m[ıiuü]s[ıiuü]n[ıiuü]?z?(?=\s|$)/g, '$1$2').replace(/ (?:lütfen|hadi|artık|bakalım|bakayım|ya|be|reğis|muhittin|la|abi)$/, '').replace(/ bir? (?=(?:ara|aç|çal|yaz|söyle)$)/, ' ').replace(/ mesajı (?=(?:at|yaz|gönder|yolla)$)/, ' mesaj ');
  return y.replace(/yarım saat/g, '30 dakika').replace(/çeyrek saat/g, '15 dakika').trim();
}
const rasgele = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
const DEPO = 'muhittin-telefon', BOS = { kisi: {}, not: [], liste: [], ders: {}, sehir: null, sayac: { tam: 0, bilmedi: 0 } };
export function depo() { try { return { ...structuredClone(BOS), ...JSON.parse(localStorage.getItem(DEPO) || '{}') }; } catch { return structuredClone(BOS); } }
export function yaz(d) { try { localStorage.setItem(DEPO, JSON.stringify(d)); return true; } catch { return false; } }

const paket = (p, web) => `intent://#Intent;action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;package=${p};${web ? 'S.browser_fallback_url=' + encodeURIComponent(web) + ';' : ''}end`;
const YOK = (n) => 'S.browser_fallback_url=' + encodeURIComponent((globalThis.location?.origin || '') + (globalThis.location?.pathname || '/') + '?yok=' + n) + ';';
const eylem = (a, ek = '') => `intent:#Intent;action=${a};${ek}${YOK(/ALARM/.test(a) ? 'alarm' : /TIMER/.test(a) ? 'sure' : /CAMERA/.test(a) ? 'kamera' : 'ayar')}end`;
const ayr = (a) => eylem('android.settings.' + a), GOOGLE = (x) => 'https://www.google.com/search?q=' + encodeURIComponent(x), TUBE = (x) => ['YouTube’da aç', 'https://www.youtube.com/results?search_query=' + encodeURIComponent(x)];
// ad kalıbı, görünen ad, Android adresi, site adresi (yoksa aynısı)
export const UYG = [
  [/whats ?ap|[vw]atsa[pb]|(^|\s)wp(\s|$)/, 'WhatsApp', 'https://wa.me/'],
  [/youtube müzik|yt music/, 'YouTube Müzik', 'https://music.youtube.com/'],
  [/you ?tube|yutub|yutup/, 'YouTube', 'https://www.youtube.com/'],
  [/insta/, 'Instagram', 'https://www.instagram.com/'],
  [/tik ?tok/, 'TikTok', 'https://www.tiktok.com/'],
  [/spoti(fy|fay)|spotifay/, 'Spotify', 'https://open.spotify.com/'],
  [/discord|diskort/, 'Discord', 'https://discord.com/app'],
  [/telegram/, 'Telegram', paket('org.telegram.messenger', 'https://web.telegram.org/'), 'https://web.telegram.org/'],
  [/^google(yi|ı|i)? /, 'Google', 'https://www.google.com/'],
  [/harita|maps/, 'Haritalar', 'https://www.google.com/maps'],
  [/g ?mail|e-?posta|mailler/, 'Gmail', paket('com.google.android.gm', 'https://mail.google.com/'), 'https://mail.google.com/'],
  [/play store|oyun mağazası/, 'Play Store', 'https://play.google.com/store'],
  [/eba\b/, 'EBA', 'https://www.eba.gov.tr/'],
  [/e-?okul/, 'e-Okul', 'https://eokulyd.meb.gov.tr/'],
  [/kamera|fotoğraf çek|resim çek|selfie/, 'Kamera', eylem('android.media.action.STILL_IMAGE_CAMERA'), ''],
  [/internetim (yok|gitti|çekmiyor)|kablosuz|wi-?fi|vay ?fay|vifi|internet ayar|^internet(i|e)? (aç|kapat|gir)/, 'Wi-Fi ayarı', ayr('WIFI_SETTINGS'), ''],
  [/bluetooth|bulutut/, 'Bluetooth ayarı', ayr('BLUETOOTH_SETTINGS'), ''],
  [/uçak modu/, 'Uçak modu ayarı', ayr('AIRPLANE_MODE_SETTINGS'), ''],
  [/konum|gps/, 'Konum ayarı', ayr('LOCATION_SOURCE_SETTINGS'), ''],
  [/depolama|hafıza|yer kalmadı/, 'Depolama ayarı', ayr('INTERNAL_STORAGE_SETTINGS'), ''],
  [/bildirim/, 'Bildirim ayarı', ayr('NOTIFICATION_SETTINGS'), ''],
  [/klavye/, 'Klavye ayarı', ayr('INPUT_METHOD_SETTINGS'), ''],
  [/mobil veri|hücresel/, 'Mobil veri ayarı', ayr('DATA_ROAMING_SETTINGS'), ''],
  [/yüklü uygulamalar|uygulama ayar/, 'Uygulama ayarları', ayr('APPLICATION_SETTINGS'), ''],
  [/metin okuma|konuşma sesi/, 'Metin okuma ayarı', eylem('com.android.settings.TTS_SETTINGS'), ''],
  [/ses ayar|(sesi|zili|telefon\S* sesini) (aç|kıs|kapat|fulle|yükselt|azalt|düşür|artır)/, 'Ses ayarı', ayr('SOUND_SETTINGS'), ''],
  [/ekran ayar|parlakl|karanlık mod|koyu mod/, 'Ekran ayarı', ayr('DISPLAY_SETTINGS'), ''],
  [/pil|şarj/, 'Pil ayarı', eylem('android.intent.action.POWER_USAGE_SUMMARY'), ''],
  [/ayarlar/, 'Ayarlar', ayr('SETTINGS'), ''],
  [/dünya ligi|futbol/, 'Dünya Ligi', '/dunya-ligi/'],
  [/gök ?kubbe|uçak oyunu/, 'GÖKKUBBE', '/gokkubbe/'],
  [/inşaat|kepçe|çukurdan/, 'Çukurdan Çatıya', '/insaat-yeni/'],
  [/galeri|fotoğraflar/, 'Google Fotoğraflar', 'https://photos.google.com/'],
  [/takvim/, 'Takvim', 'https://calendar.google.com/'],
  [/çeviri|translate/, 'Google Çeviri', 'https://translate.google.com/?sl=auto&tl=tr'],
  [/dilimizin zenginlikleri|kelime avı|türkçe oyun/, 'Dilimizin Zenginlikleri', '/kelime-avi/'],
  [/hesap (makinesi|araçları)/, 'Hesap Araçları', '/hesap/'],
  [/hava durumu uygulama/, 'Hava Durumu', '/mobil/'],
  [/repertuar|akor/, 'Repertuar', '/repertuar/'],
  [/oyunlar(ımız|ı)?\b/, 'Oyunlar', '/oyunlar/'],
];
const OYUN = { minecraft: 'com.mojang.minecraftpe', roblox: 'com.roblox.client', pubg: 'com.tencent.ig', 'brawl stars': 'com.supercell.brawlstars', 'clash royale': 'com.supercell.clashroyale', efootball: 'jp.konami.pesam' };          // başka uygulamayı doğrudan açtıramıyoruz: mağaza sayfasında “Aç” düğmesi var

const SAYI = { sıfır: 0, bir: 1, iki: 2, üç: 3, dört: 4, beş: 5, altı: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10, yirmi: 20, otuz: 30, kırk: 40, elli: 50, altmış: 60, yetmiş: 70, seksen: 80, doksan: 90 };
export function rakam(s) {          // "yirmi beş" -> 25, "iki yüz on" -> 210
  const L = s.split(' '), c = []; let top = null, bin = 0;
  const bos = () => { if (top !== null) { c.push(String(bin + top)); top = null; bin = 0; } };
  for (let i = 0; i < L.length; i++) {
    const k = L[i];
    if (/^\d+(?:,\d+)?$/.test(k) && /^(yüz|bin|milyon|milyar|buçuk)$/.test(L[i + 1] || '') && (L[i + 1] !== 'buçuk' || /^(bin|milyon|milyar)$/.test(L[i + 2] || ''))) top = +k.replace(',', '.');
    else if (k === 'buçuk' && top !== null && /^(bin|milyon|milyar)$/.test(L[i + 1] || '')) top += .5;
    else if (k === 'bir' && /^(de|şey|şeyler|yere|kenara|köşeye|an)$/.test(L[i + 1] || '')) { bos(); c.push(k); }          // "seksen beş bir de doksan": oradaki "bir" sayı değil
    else if (k in SAYI) { if (top !== null && (SAYI[k] < 10 ? top % 10 : top % 100)) bos(); top = (top ?? 0) + SAYI[k]; }          // "kırk iki on yedi" iki ayrı sayıdır, 59 değil
    else if (k === 'yüz') top = top ? Math.floor(top / 100) * 100 + (top % 100 || 1) * 100 : 100;
    else if (k === 'bin') { bin += (top || 1) * 1000; top = 0; }
    else if (k === 'milyar') { bin += (top || 1) * 1e9; top = 0; }
    else if (k === 'milyon') { bin += (top || 1) * 1e6; top = 0; }
    else { bos(); c.push(k); }
  } bos(); return c.join(' ');
}
export const sayiYaz = (n) => (Number.isFinite(n) ? new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 6 }).format(Number(n.toPrecision(12))) : null);

export function hesap(s) {          // eval yok: küçük çözümleyici. null = hesap değil, NaN = sıfıra bölme
  const isl = / (böl|çarp|topla|çıkar)(?=\s|$)/.test(s); if (isl) { const v = ikiSayi(s, rakam); if (v !== null) return v; }
  let y = rakam(isl ? s : ekAt(s)).replace(/(\d+) buçuk/g, '$1,5').replace(/(^|\s)yarım(?=\s|$)/g, '$10,5').replace(/(\d)\.(?=\d{3}(?:\D|$))/g, '$1').replace(/(\d),(\d)/g, '$1.$2').replace(/(\d) ?x ?(?=\d)/g, '$1 * ');
  let m = y.match(/(?:yüzde|%) ?(\d+(?:\.\d+)?)/); const t = y.match(/(\d+(?:\.\d+)?) ?(?:'?[nysdt]?[iıuüae]n?|lira(?:nın)?|tl(?:'?nin)?)? *(?:sayısının )?(?:yüzde|%)/);
  if (m && /indirim|zam|kdv|fazlası|eksiği/.test(y)) {
    const N = t || y.replace(m[0], ' ').match(/(\d+(?:\.\d+)?)/); if (!N) return null; const n = +N[1], p = +m[1] / 100;
    if (/kdv/.test(y)) { if (/kdv ?dahil \d/.test(y)) return /kdv ?'?siz|hariç/.test(y) ? n / (1 + p) : /kdv ?'?(si|sini|tutarı)(?=\s|$)/.test(y) ? n - n / (1 + p) : null; return /kdv ?'?(si|sini|tutarı)(?=\s|$)/.test(y) ? n * p : /dahil|ekle|hariç/.test(y) ? n * (1 + p) : null; }
    if (/(kaç|ne kadar) (lira )?indirim|indirim (tutarı|miktarı)|zam (tutarı|miktarı)/.test(y)) return n * p; return Number((n * (1 + (/indirim|eksiği/.test(y) ? -p : p))).toPrecision(12));
  }
  if (m && t) return +t[1] * +m[1] / 100;
  if (m && !/olan|kaçı|kalan|başarı/.test(y)) { const k = y.replace(m[0], ' ').replace(/(?:^|\s)(kaç|eder|ne|kadar|yapar|lira|liranın|tl|'?[sınuü]+)(?=\s|$)/g, ' ').trim(); if (/^\d+(\.\d+)?(?:'?[a-zıüç]{1,3})?$/.test(k)) return parseFloat(k) * +m[1] / 100; }
  if ((m = y.match(/^(\d+(?:\.\d+)?) ?'?([a-zığüşöç]{0,4}) (\d+(?:\.\d+)?) ?'?([a-zığüşöç]{0,4}) (böl|çarp|topla|çıkar)\S*(?: (?:kaç|ne)\S*)*$/))) {          // "12 yi 4 e böl", "100 den 37 çıkar": hangisinin hangisinden olduğu ekten anlaşılır
    const a = +m[1], b = +m[3], den = /^[dt][ae]n$/, ye = /^y?[ae]$/, ters = den.test(m[4]) || ye.test(m[2]) && !ye.test(m[4]); if (m[5] === 'çarp') return a * b; if (m[5] === 'topla') return a + b; if (m[5] === 'böl') return ters ? (a ? b / a : NaN) : b ? a / b : NaN; return den.test(m[2]) || den.test(m[4]) ? (ters ? b - a : a - b) : null;
  }
  if ((m = y.match(/^(\d+(?:\.\d+)?) ?(?:'?[nys]?[ıiuüae]n|lira(?:nın)?|tl(?:'?nin)?)? ?(yarısı|çeyreği|(\d+) katı)(?: (?:kaç|ne)\S*| eder)*$/))) return m[3] ? m[1] * m[3] : m[1] / (m[2] === 'yarısı' ? 2 : 4);
  if ((m = y.match(/(\d+(?:\.\d+)?)(?: ?'?[ıiuü]n)? karekökü|karekök (\d+(?:\.\d+)?)/))) return Math.sqrt(+(m[1] || m[2]));
  if ((m = y.match(/(\d+(?:\.\d+)?)(?: ?'?[ıiuünysae]+)? karesi/))) return (+m[1]) ** 2;
  y = y.replace(/çarpı|kere|\bx\b|×/g, '*').replace(/bölü|÷/g, '/').replace(/artı/g, '+').replace(/eksi/g, '-').replace(/üzeri|üssü/g, '^').replace(/kaç(?: eder| yapar)?|eder|yapar|hesapla|nedir|sonucu|=/g, ' ').trim();
  if (!/^[\d.+\-*/^() ]+$/.test(y) || !/\d *[+\-*/^] *[\d(-]/.test(y)) return null;
  const T = y.match(/\d+(?:\.\d+)?|[+\-*/^()]/g); let i = 0;
  const temel = () => { const k = T[i++]; if (k === '(') { const v = topla(); if (T[i++] !== ')') throw 0; return v; } if (k === '-') return -us(); if (k == null || isNaN(k)) throw 0; return +k; };
  const us = () => { const a = temel(); if (T[i] === '^') { i++; return a ** us(); } return a; };
  const carp = () => { let a = us(); while (T[i] === '*' || T[i] === '/') { const o = T[i++], b = us(); a = o === '*' ? a * b : b === 0 ? NaN : a / b; } return a; };
  const topla = () => { let a = carp(); while (T[i] === '+' || T[i] === '-') { const o = T[i++], b = carp(); a = o === '+' ? a + b : a - b; } return a; };
  try { const v = topla(); return i === T.length ? v : null; } catch { return null; }
}

const GUN = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const tarih = (d) => new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' }).format(d);
export const saatYaz = (d) => String(d.getHours()).padStart(2, '0') + '.' + String(d.getMinutes()).padStart(2, '0');
const HAVA = { 0: 'açık', 1: 'az bulutlu', 2: 'parçalı bulutlu', 3: 'kapalı', 45: 'sisli', 48: 'sisli', 51: 'çiseli', 53: 'çiseli', 55: 'çiseli', 61: 'hafif yağmurlu', 63: 'yağmurlu', 65: 'kuvvetli yağmurlu', 71: 'hafif karlı', 73: 'karlı', 75: 'yoğun karlı', 77: 'karlı', 80: 'sağanaklı', 81: 'sağanaklı', 82: 'kuvvetli sağanaklı', 85: 'karlı', 86: 'karlı', 95: 'gök gürültülü', 96: 'dolulu fırtınalı', 99: 'dolulu fırtınalı' };
async function al(u) { const k = new AbortController(), z = setTimeout(() => k.abort(), 8000); try { const r = await fetch(u, { signal: k.signal, referrerPolicy: 'no-referrer' }); if (!r.ok) throw new Error(r.status); return await r.json(); } finally { clearTimeout(z); } }
export const AGYOK = 'Şu an internete ulaşamadım. Bağlantına bakıp bir daha söyle.';

const sade = (x) => kucuk(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i'), GUNLER = GUN.map((x) => x.toLocaleLowerCase('tr'));
const KISA = { urfa: 'şanlıurfa', antep: 'gaziantep', maraş: 'kahramanmaraş', afyon: 'afyonkarahisar', sakarya: 'adapazarı', kocaeli: 'izmit', hatay: 'antakya', kadıköy: 'istanbul' };
// Aynı adlı köy büyük yerin önüne geçmesin: önce ad birebir, sonra nüfus; benzer adlı küçük yer kabul edilmez
const yerAra = async (a) => { const k = kucuk(a), q = KISA[k] || k, R = ((await al('https://geocoding-api.open-meteo.com/v1/search?count=10&language=tr&countryCode=TR&name=' + encodeURIComponent(q))).results || []).sort((x, y) => (y.population || 0) - (x.population || 0)); return R.find((x) => sade(x.name) === sade(q)) || R.find((x) => q.length > 3 && x.population > 2e4 && sade(x.name).startsWith(sade(q))); };
const YERDEGIL = new RegExp(`^(?:(?:hava|nasıl|bugün|yarın|akşam|sabah|gece|öğle|hafta|sonra|gün(?:ler)?|derece|yağmur|yağış|yağ[ıa]|rüzgar|şemsiye|sıca|soğu|bulut|güneş|durum|dışar|üşü|mont|ceket|giy|ol[ua]|alma|alay|lazım|gerek|çık|gid|için|acaba|söyle|göster|tahmin|${GUNLER.join('|')})\\S*|m[ıiuü](?:y[ıiuü][mz]|s[ıiuü]n)?|(?:o|bu|şu)(?:ra\\S*)?|dün|an|anda|şuan\\S*|şimdi|son\\S?|önce\\S*|geçen|evvelsi|öbür|ertesi|gelecek|önümüzdeki|\\d\\S*|kar|kaç|var|yok|ne|bana|bize|bak(?:sana|ar)?|peki|ev(?:de|den)?|okul\\S*|ben|biz|çok|az|daha|bir|raporu|saat\\S*|genel|şehir\\S*)$`);
// Şehir sözün neresinde olursa olsun bulunur. Bulunamayan şehrin yerine sessizce kayıtlı şehir konmaz: yer olduğu belli olan söz ("izmirde", "ankara hava") bulunamazsa sorulur
async function yerBul(s, kayitli) {
  const W = s.split(' '), dene = async (L, kesin) => { let ilk = null; for (const a of new Set(L)) { const g = a.length > 1 && await yerAra(a); if (g && sade(g.name) === sade(KISA[a] || a) && (kesin || g.population > 2e4)) return g; if (kesin) ilk ??= g; } return ilk; };
  const aday = (k) => { const T = [k], b = k.match(/^(.{2,}?)'?[dt][ae](?:ki|yım|yim|yız|yiz)?$/); if (b) { T.push(b[1], b[1].replace(/([ıiuü])n$/, '$1')); if (!/^(niğde|isparta|gerede)$|ada$/.test(k)) T.push(T.shift()); } for (const e of [/'?[ıiuü]n$/, /'?n[ıiuü]n$/, /'?[ae]$/, /'?[yn][ae]$/]) if (e.test(k)) T.push(k.replace(e, '')); return T.map((x) => x.replace(/'$/, '')); };
  const i = W.findIndex((k, i) => !YERDEGIL.test(k) && (/^.{2,}'?[dt][ae](ki)?$/.test(k) || /^hava/.test(W[i + 1] || ''))); if (i >= 0) return { ad: W[i], g: await dene(aday(W[i]), true) };
  const Z = W.filter((k) => k.length > 2 && !YERDEGIL.test(k)); if (Z.length < 3) for (const k of Z) { const g = await dene(aday(k)); if (g) return { ad: k, g }; }
  return kayitli ? { ad: kayitli, g: await yerAra(kayitli), ev: true } : {};
}
async function hava(s) {
  const d = depo(), z = new Date(), bugun = z.getDay(), i = gunFark(s, z);
  if (i < 0) return { soz: 'Geçmiş günlerin havasına bakamıyorum, bugünü ve sonrasını söyleyebilirim.' }; if (i > 8) return { soz: 'O kadar uzağın havasını bilemem, en çok sekiz gün sonrasını söylerim.' };
  const { ad: sehir, g, ev } = await yerBul(s, d.sehir); if (!sehir) return { soz: 'Hangi şehirdesin? Söylersen aklımda tutarım.', bekle: 'sehir', secenek: SEHIRLER };
  if (!g) return { soz: `${sehir} diye bir yer bulamadım. Şehri bir daha söyler misin?`, bekle: 'sehir', secenek: SEHIRLER };
  if (!d.sehir) { d.sehir = g.name; yaz(d); } const il = (g.admin1 || '').replace(/ İli$/, ''), yer = ev || !il || sade(il) === sade(g.name) ? g.name : `${g.name} (${il})`;
  const h = await al(`https://api.open-meteo.com/v1/forecast?latitude=${g.latitude}&longitude=${g.longitude}&current=temperature_2m,weather_code,wind_speed_10m&daily=wind_speed_10m_max,weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=9`);
  const D = h.daily, R = Math.round, kaynak = 'open-meteo.com', ad = (k) => HAVA[k] || 'değişken', gunAd = (n) => n === 0 ? 'Bugün' : n === 1 ? 'Yarın' : GUN[(bugun + n) % 7];
  if (/bu hafta|haftalık|hafta boyu/.test(s) && !/sonu/.test(s)) return { soz: `${yer} için yedi gün burada.`, liste: [0, 1, 2, 3, 4, 5, 6].map((n) => `${gunAd(n)}: ${ad(D.weather_code[n])}, ${R(D.temperature_2m_min[n])} ile ${R(D.temperature_2m_max[n])} derece`), kart: { tur: 'hafta', gun: [0, 1, 2, 3, 4, 5, 6].map((n) => ({ ad: gunAd(n), kod: D.weather_code[n], dus: R(D.temperature_2m_min[n]), yuk: R(D.temperature_2m_max[n]), yag: D.precipitation_probability_max[n] })) }, kaynak };
  const y = D.precipitation_probability_max[i], ek = (y == null ? '' : ` Yağış ihtimali yüzde ${y}.`) + (/rüzg/.test(s) && D.wind_speed_10m_max ? ` Rüzgâr ${i ? '' : `şu an saatte ${R(h.current.wind_speed_10m)}, gün içinde `}en çok saatte ${R(D.wind_speed_10m_max[i])} kilometre.` : '');
  const isi = i ? R(D.temperature_2m_max[i]) : R(h.current.temperature_2m), not = /şemsiye/.test(s) && y != null ? (y >= 50 ? 'Şemsiyeni al.' : y >= 30 ? 'Şemsiye yanında dursun.' : 'Şemsiyeye gerek görünmüyor.') : /mont|ne giy|kalın|hırka|ceket/.test(s) ? (isi < 12 ? 'Montunu giy, hava serin.' : isi < 19 ? 'İnce bir ceket yeter.' : 'Monta gerek yok.') : '', ruz = / Rüzgâr .*/.exec(ek)?.[0].trim() || '';
  const karKod = i ? D.weather_code[i] : h.current.weather_code, karGun = [71, 73, 75, 77, 85, 86].includes(D.weather_code[i]), karSoz = /(^|\s)kar (var|yağ\S*)/.test(s) ? ([71, 73, 75, 77, 85, 86].includes(karKod) && !i ? 'Evet, şu an kar yağıyor. ' : karGun ? (i ? 'Kar bekleniyor. ' : 'Şu an yok, gün içinde kar bekleniyor. ') : 'Kar görünmüyor. ') : '';
  const kart = { tur: 'hava', yer, gun: i === 0 ? 'şu an' : gunAd(i).toLocaleLowerCase('tr') + ' en yüksek', simdi: !i, kod: i ? D.weather_code[i] : h.current.weather_code, ad: ilk(ad(i ? D.weather_code[i] : h.current.weather_code)), ana: isi, yuk: R(D.temperature_2m_max[i]), dus: R(D.temperature_2m_min[i]), yag: y, not: [not, ruz].filter(Boolean).join(' ') };
  return { kart, soz: karSoz + (not ? not + ' ' : '') + (i ? `${yer} ${i === 1 ? 'yarın' : i === 7 ? 'haftaya bugün' : gunAd(i).toLocaleLowerCase('tr')} ${ad(D.weather_code[i])}. En yüksek ${R(D.temperature_2m_max[i])}, en düşük ${R(D.temperature_2m_min[i])} derece.${ek}` : `${yer} şu an ${R(h.current.temperature_2m)} derece ve ${ad(h.current.weather_code)}. Bugün en yüksek ${R(D.temperature_2m_max[0])}, en düşük ${R(D.temperature_2m_min[0])}.${ek}`), kaynak };
}
export function havaGunu(s, bugun) {          // bugünden kaç gün sonra; geçmiş -1, gün söylenmemişse 0
  const u = s.match(/(\d+) gün sonra/); if (u) return +u[1]; if (/(^|\s)(dün|evvelsi|geçen)/.test(s)) return -1; if (/öbür gün|ertesi gün/.test(s)) return 2; if (/yarın/.test(s)) return 1; if (/hafta sonu/.test(s)) return bugun === 6 || bugun === 0 ? 0 : 6 - bugun;
  const n = GUNLER.reduce((a, x, i) => new RegExp('(^|\\s)' + x + "(?=\\s|$|'|[ysnae])").test(s) ? i : a, -1), ileri = /haftaya|(gelecek|önümüzdeki) hafta/.test(s); if (n >= 0) return ileri ? 7 - (bugun || 7) + (n || 7) : (n - bugun + 7) % 7 || (/bugün/.test(s) ? 0 : 7); return ileri ? 7 : 0;
}
const gunFark = (s, z = new Date()) => { const g = /\d/.test(rakam(s)) && gunBul(s, z); return g ? Math.round((g - new Date(z).setHours(0, 0, 0, 0)) / 864e5) : havaGunu(rakam(s), z.getDay()); };
const gunSoz = (n) => { const g = new Date(); g.setDate(g.getDate() + n); return tarih(g).replace(/ \d{4}/, ''); };
const PARA = [[/^dolar/, 'USD', 'dolar'], [/^(euro|avro)/, 'EUR', 'euro'], [/^sterlin/, 'GBP', 'sterlin']];
async function kur(s) {
  const y = rakam(s).replace(/(\d)\.(?=\d{3}(?:\D|$))/g, '$1').replace(/(\d),(\d)/g, '$1.$2'), W = y.split(' '), L = []; W.forEach((k, i) => { const p = PARA.find(([r]) => r.test(k)); if (p) L.push({ p, n: +(/^\d/.test(W[i - 1] || '') ? W[i - 1] : 0) }); }); if (!L.length) L.push({ p: PARA[0], n: 0 });
  const dun = /(^|\s)dün/.test(s), g0 = new Date(); g0.setDate(g0.getDate() - 1); const O = []; for (const { p } of L) O.push(await al(`https://api.frankfurter.dev/v1/${dun ? `${g0.getFullYear()}-${String(g0.getMonth() + 1).padStart(2, '0')}-${String(g0.getDate()).padStart(2, '0')}` : 'latest'}?base=${p[1]}&symbols=TRY`));
  const o = O[0], g = tarih(new Date(o.date + 'T12:00')).replace(/ \d{4}/, ''), kaynak = 'frankfurter.dev (Avrupa Merkez Bankası)', iki = (n) => sayiYaz(Math.round(n * 100) / 100), lira = y.match(/(\d+(?:\.\d+)?) ?(?:lira|tl)/);
  if (lira && L.every((x) => !x.n)) return { soz: `${sayiYaz(+lira[1])} lira, ${L.map((x, i) => `${iki(+lira[1] / O[i].rates.TRY)} ${x.p[2]}`).join(' ya da ')} eder. ${g} günkü kurla.`, kaynak };
  if (L.every((x) => x.n)) return { soz: `${L.map((x) => `${sayiYaz(x.n)} ${x.p[2]}`).join(' ve ')}, ${L.length > 1 ? 'toplam ' : ''}${iki(L.reduce((a, x, i) => a + x.n * O[i].rates.TRY, 0))} lira eder. ${g} günkü kurla.`, kart: { tur: 'sayi', satir: [[L.map((x) => `${sayiYaz(x.n)} ${x.p[2]}`).join(' + '), `${iki(L.reduce((a, x, i) => a + x.n * O[i].rates.TRY, 0))} ₺`]], not: `${g} günkü kurla` }, kaynak };
  return { soz: `${L.map((x, i) => `${buyuk(x.p[2])} ${iki(O[i].rates.TRY)} lira.`).join(' ')} ${g} günkü resmî kur.`, kart: { tur: 'sayi', satir: L.map((x, i) => [`1 ${x.p[2]}`, `${iki(O[i].rates.TRY)} ₺`]), not: `${g} günkü resmî kur` }, kaynak };
}
// Bilgi sorusu: yalnız konu aranır, cevap maddenin giriş metninden seçilir (cevap.js). Emin değilse null; soru olduğu gibi Google'a kalır
async function bilgiCevap(s) {
  const h = bilinen(s); if (h) return { soz: h }; const k = aranan(s); if (k.length < 2) return null; const Y = 'https://tr.wikipedia.org/w/api.php?action=query&format=json&origin=*&prop=extracts|pageprops&ppprop=wikibase_item&exintro=1&explaintext=1&exlimit=5&', bas = basliklar(s); let a = bas ? await al(Y + 'redirects=1&titles=' + encodeURIComponent(bas)) : null;
  if (!Object.values(a?.query?.pages || {}).some((p) => p.extract)) a = await al(Y + 'generator=search&gsrlimit=5&gsrsearch=' + encodeURIComponent(k));
  const L = Object.values(a.query?.pages || {}).filter((p) => p.title).sort((x, y) => (x.index || 0) - (y.index || 0)).map((p) => [p.title, (p.extract || '').slice(0, 2500), p.pageprops?.wikibase_item]), v = veriSor(s), nufus = v && v[1][0] === 'P1082', veri = async () => { const m = v && veriMadde(s, L); if (!m || !/^Q\d+$/.test(m[2])) return null; for (const p of v[1]) { const w = await al(`https://www.wikidata.org/w/api.php?action=wbgetclaims&entity=${m[2]}&property=${p}&format=json&origin=*`).catch(() => null), y = w && veriCevap(s, m[0], w.claims); if (y) return { ...y, veri: true }; } return null; };
  const n = nufus ? await veri() : null, c = n?.yil > new Date().getFullYear() - 5 && n || cevapBul(s, L) || n || !nufus && await veri() || null;          // nüfus eskir: yeni tarihli veri metinden önce
  return c && { soz: c.soz, kaynak: (c.veri ? 'Wikidata: ' : 'Vikipedi: ') + c.baslik, ac: ['Devamını oku', 'https://tr.m.wikipedia.org/wiki/' + encodeURIComponent(c.baslik.replace(/ /g, '_'))] };
}
const SORULU = /(^|\s)(ne|kim|nedir|kimdir|kaç|kaçta|nerede|nerde|neresi|nerededir|hangi|hangisi|ne kadar)(?=\s|$)/;
async function bilgi(k) {
  const a = await al('https://tr.wikipedia.org/w/api.php?action=query&list=search&srlimit=1&format=json&origin=*&srsearch=' + encodeURIComponent(k)), b = a.query?.search?.[0]?.title; if (!b) return null;
  const o = await al('https://tr.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(b)); if (!o.extract || o.type === 'disambiguation') return null;
  const c = o.extract.match(/[^.!?]+(?:[.!?](?!\s|$)[^.!?]*)*[.!?]?/g) || [o.extract]; let y = ''; for (const p of c) { if (y && (y + p).length > 260) break; y += p; } return { soz: y.trim(), kaynak: 'Vikipedi: ' + b, ac: ['Devamını oku', o.content_urls?.mobile?.page || o.content_urls?.desktop?.page] };
}

const numara = (s) => { const r = s.replace(/\D/g, ''); return r.length === 10 && r[0] === '5' ? '90' + r : r.length === 11 && r.startsWith('05') ? '9' + r : r.length === 12 && r.startsWith('90') ? r : null; };
const EK = "(?:'?(?:y|n)?[ıiuüae])";
// Kişi yalnız adın kendisi ya da işe uyan ekiyle bulunur: "aliyi ara" Ali'dir, "alican ara" ve "aliye ara" değildir. Emin olunmayan söz başka birine arama ya da mesaj götürmesin diye benzeri seçilmez
const UNVAN = 'abi|abla|amca|teyze|dayı|hala|hoca|usta|yenge|enişte|öğretmen';
export function kisiBul(ad, K, tur = 'ara') {
  const a = kucuk(ad), kes = a.replace(/'.*$/, ''), ek = tur === 'mesaj' ? '(?:y|n)?[ae]' : tur === 'sil' ? '(?:y|n)?[ıiuü]n?' : '(?:y|n)?[ıiuü]', uyar = (k, x) => {
    if (x === k || k === x + 'm') return true; const G = [k, ...(/t$/.test(k) ? [k.slice(0, -1) + 'd'] : [])]; return G.some((g) => x.startsWith(g) && new RegExp(`^(?:${/[aeıioöuü]$/.test(g) ? 'm' : '(?!)'})?(?:c[iıuü][mğ][iıuü]?m?)?(?:${ek})?$`).test(x.slice(g.length))); };
  const L = Object.keys(K); let r = L.find((k) => k === a) || (a !== kes ? L.find((k) => k === kes || k === kes + 'm') : L.find((k) => uyar(k, a))); if (r) return r;
  const u = a.match(new RegExp(`^(.+?) (${UNVAN})(m)?(?:'?${ek})?$`)); return u ? L.find((k) => k === `${u[1]} ${u[2]}` || k === u[1]) || null : null;
}
const sec = (L) => L[Math.floor(Math.random() * L.length)], ilk = (a) => a[0].toLocaleUpperCase('tr') + a.slice(1), buyuk = (a) => a.replace(/(^|\s)(\S)/g, (_, b, h) => b + h.toLocaleUpperCase('tr'));

// Kişi adına gelen ek: akrabada "annemi", "babama"; özel adda "Ahmet’i", "Ayşe’ye", "Işık’ı". Ek ünlü uyumuna göre seçilir, ünlüyle biten ada y ya da n girer.
// Emin olunmayan adda (unvan, meslek, yabancı ad, "Meral" gibi iki türlü söylenen) null döner; çağıran o zaman ek istemeyen cümle kurar.
const AKRABA = /^(anne|baba|abla|abi|ağabey|kardeş|babaanne|anneanne|dede|nine|teyze|hala|dayı|amca|yenge|enişte|yeğen|kuzen|hoca|öğretmen|kanka|arkadaş|komşu|oğl|kız|eş)([ıiuü]?m)?$/;
const INCE = /(?:^|\s)(?:kemal|cemal|celal|bilal|hilal|nihal|zuhal|şevval|ikbal|iclal|nebahat|melahat|sebahat)$/, KALIN = /(?:^|\s)(?:vural|ünal|önal|erdal|göksal|kartal|tuncal|ertuğrul|tuğrul|serhat|ferhat|nihat|cihat|mithat)$/;
const EKSUPHE = new RegExp(`[^a-zçğıöşü ]|[qwx]|sh|ch|th|ph|ck|oo|(?:^|\\s)[^aeıioöuü]*(?:\\s|$)|(?:^|\\s)\\S(?:\\s|$)|[^aeıioöuü ]y$|[aiou]e$|(?<!bur|ha)[cç][ıiuü]$|(?:kat|aat)$|(?:^|\\s)(?:${UNVAN}|usta|bey|hanım|baş|ev|iş|okul|taksi|servis|doktor|kuaför|berber|eczane|market|site|güvenlik|avukat|hastane|banka|muhtar|bakkal|kasap|terzi|veteriner|dershane|kurs|yurt|müdür|sekreter|şoför|kargo|patron|sevgilim|aşkım|canım|hayatım)(?:\\s|$)`);
export function ekli(ad, hal) {
  const k = kucuk(ad), ak = k.match(AKRABA); if (ak ? ak[1] === 'oğl' && !ak[2] : EKSUPHE.test(k) || k.split(' ').some((x) => AKRABA.test(x)) || /(?:[au]l|hat)$/.test(k) && !INCE.test(k) && !KALIN.test(k)) return null;
  if (!ak && /[^aeıioöuü]{2}$/.test(k) && !/(?:nt|rt|rk|lk|nç|rç|rs|lt|st|ft|nk|rp|şk|sk|vk|yt|ht)$/.test(k)) return null;
  const u = INCE.test(k) ? 'i' : k.match(/[aeıioöuü](?=[^aeıioöuü]*$)/)[0], acik = /[aeıioöuü]$/.test(k), dar = { a: 'ı', ı: 'ı', o: 'u', u: 'u', e: 'i', i: 'i', ö: 'ü', ü: 'ü' }[u], genis = /[aıou]/.test(u) ? 'a' : 'e';
  return (ak ? k : buyuk(k) + '’') + (acik ? (hal === 'in' ? 'n' : 'y') : '') + (hal === 'e' ? genis : hal === 'in' ? dar + 'n' : dar);
}
const araSoz = (ad) => ilk((ekli(ad, 'i') || `${buyuk(ad)} kişisini`) + ' ara'), yazSoz = (ad) => ilk((ekli(ad, 'e') || `${buyuk(ad)} kişisine`) + ' mesaj at');
const kaydettim = (ad) => { const e = ekli(ad, 'i'); return `${buyuk(ad)} kaydedildi. ${e ? `Artık “${e} ara” diyebilirsin.` : 'Artık arama ve mesaj için adını söylemen yeter.'}`; };
// "annem" bana göre "annen": kullanıcıya seslenirken "Annenin numarası bende yok". Ad söylenirken kurulmuşsa eki kestirilemez, ek istemeyen cümle kurulur
const numaraYok = (ad) => { const ak = kucuk(ad).match(AKRABA); return ak ? `${ilk(ak[2] ? senin(ad) : ekli(ad, 'in'))} numarası bende yok.` : `${buyuk(ad)} kayıtlı değil.`; };
const senin = (ad) => { const k = kucuk(ad).replace(/m$/, 'n'), u = k.match(/[aeıioöuü](?=[^aeıioöuü]*$)/)[0]; return k + { a: 'ı', ı: 'ı', o: 'u', u: 'u', e: 'i', i: 'i', ö: 'ü', ü: 'ü' }[u] + 'n'; };
const numaraSor = (ad, is, metin) => { const y = numaraYok(ad); return { soz: `${y} ${/bende yok/.test(y) ? 'Söyle ya da yaz' : 'Numarasını söyle'}, bir kere yeter.`, kisiForm: { ad: buyuk(ad), is, metin } }; };
const KISIEKLE = (is) => ({ soz: 'Adını ve numarasını yaz. Yalnız bu telefonda durur.', kisiForm: { ad: '', is } }), SEHIRLER = ['İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya'];
// Karttaki "Kaydet": ad ve numara burada denetlenir. Kayıttan sonra yarım kalan iş (arama ya da mesaj) düğmesiyle gelir, kendiliğinden açılmaz
export function kisiYaz(ad, no, is, metin) {
  const a = kucuk(ad).replace(/[^\p{L}\p{N} ]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 30), n = numara(no); if (a.length < 2) return { hata: 'Adını yaz.', yer: 'ad' }; if (!n) return { hata: 'Numara 5 ile başlar, on hanedir.', yer: 'no' };
  const d = depo(); d.kisi[a] = n; if (!yaz(d)) return { hata: 'Telefon kaydetmeye izin vermedi.' }; bekle = null; if (is) { const r = is === 'ara' ? aramak(a, n) : mesaj(a, n, metin || ''); return { ...r, soz: 'Kaydettim. ' + r.soz }; } return { soz: kaydettim(a), secenek: [araSoz(a), yazSoz(a)] };
}
let son6 = null; let bekle = null, sonSoz = "", sonAndroid = true, iz = null;          // iz: bir önceki sözün konusu (hava ya da liste). "peki izmirde" ona bağlanır, bir söz sonra unutulur
export const sifirla = () => { unut(); unutBaglam(); onc = null; bekle = null; sonSoz = ''; iz = null; son6 = null; };
const ARAC = { uygulamaMi: (s) => !!yakin(s, ORNEK.filter((x) => / aç$/.test(x))), araSoz: (a) => araSoz(a), yazSoz: (a) => yazSoz(a), rakam, yaz, saatYaz, eylem, rasgele, buyuk: (a) => buyuk(a), gunBul: (s) => gunBul(s), saatBul: (s) => saatBul(s), bekle: (b) => { bekle = b; }, son: () => sonSoz, iz: () => iz, izKoy: (x) => { iz = x; }, saatParca: (s) => saatParca(s), coz: (s) => coz(s, sonAndroid, depo(), 1) };
// Döner: { soz, ac: [düğme yazısı, adres], kaynak, sayac: sn, ad }. hemen: istenen uygulama ya da sayfa, dokunuş tazeyse kendiliğinden açılır. Arama ve mesajda hemen YOKTUR: son dokunuş hep kullanıcının.
let bilinmeyen = null;
const EMIR = /(?:^|\s)(aç|kur|tut|ara|yaz|çal|kıs|kapat|çek|oku|göster|söyle|konuş|büyüt|küçült)$/;
export function parcala(s) {
  const ilk = s.split(' ')[0]; if (/(yaz|de|mesaj at|not al|not et)$/.test(s) && /[ae]$/.test(ilk) && !UYG.some(([k]) => k.test(ilk)) || /^(not |bunu |şunu |aklında )/.test(s)) return [s];          // "youtube aç sonra 10 dakika süre tut" -> iki iş. "10 dakika sonra" bölünmez
  const P = s.split(/ (?:ve )?(?:sonra|ardından)(?: da)? | ve (?=\S+ )/).map((x) => x.trim()).filter(Boolean); return P.length > 1 && P.length < 6 && P.every((x) => EMIR.test(anla(x))) ? P : [s];
}
async function calis(ham, android, derin = 0) {
  if (derin > 3) return { soz: 'Bu komut dönüp kendini çağırıyor. Öğrettiklerimden birini sil.' };
  const s = kucuk(ham), P = depo().ders[s] || /^.+ (dersem|dediğimde|deyince) /.test(s) || bekle ? [ham] : parcala(s); if (P.length === 1) return coz(ham, android, depo(), derin);
  const R = []; for (const p of P) R.push(await coz(p, android, depo(), derin + 1)); bekle = null; const bil = R.find((r) => r.bilmedi); if (bil) return bil;
  return { soz: R.map((r) => r.soz).join(' '), aclar: R.flatMap((r) => r.aclar || (r.ac ? [r.ac] : [])), sayac: R.find((r) => r.sayac)?.sayac, sayacAd: R.find((r) => r.sayac)?.sayacAd, sayacNot: R.find((r) => r.sayac)?.sayacNot };
}
// Bilmediğini önce kendi komutlarında arar, sonra ansiklopedide; ikisi de olmazsa kullanıcıdan öğrenir. Kendiliğinden öğrenmez: "evet" ya da "öğreteyim" denmeden hiçbir şey kaydedilmez
const ORNEK = ['youtube aç', 'whatsapp aç', 'instagram aç', 'spotify aç', 'tiktok aç', 'kamera aç', 'saat kaç', 'bugün günlerden ne', 'hava nasıl', 'yarın hava nasıl', 'dolar kaç lira', 'euro kaç lira', 'notlarımı oku', 'neler yapabilirsin', 'oyunlar aç', 'dünya ligi aç', 'gökkubbe aç', 'yazıları büyüt', 'yazıları küçült', 'daha yavaş konuş', 'daha hızlı konuş', 'sesini kapat', 'sesini aç', 'wifi aç', 'bluetooth aç', 'müzik aç', 'şarjım kaç', 'yazı tura at', 'zar at', 'fıkra anlat', 'ayarlarını aç', 'kimler kayıtlı'];
export function uzak(a, b) { let o = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const y = [i]; for (let j = 1; j <= b.length; j++) y[j] = Math.min(o[j] + 1, y[j - 1] + 1, o[j - 1] + (a[i - 1] !== b[j - 1])); o = y; } return o[b.length]; }
const yakin = (s, L) => { let e = null, k = 9; for (const x of L) { const u = uzak(s, x); if (u < k) { k = u; e = x; } } return e && s.length > 4 && k <= Math.max(1, Math.floor(s.length * .22)) ? e : null; };
async function arastir(ham, r) {
  const kesin = bilinen(kucuk(ham)); if (kesin && !bekle) return { soz: kesin };
  if (!bekle) { const h = await sohbet(ham, { sor: ic, sonSoz }); if (h) return h; }          // bilinmeyen söz önce sohbet mi diye bakılır; ansiklopedide aranmaz
  const s = kucuk(ham), y = yakin(anla(s), [...ORNEK, ...Object.keys(depo().ders)]); bilinmeyen = s;
  if (y) { bekle = { tur: 'onay', ne: y, asil: s }; return { soz: `“${y}” mi demek istedin?`, secenek: ['Evet', 'Hayır'], bilmedi: true }; }
  if (!sohbetMi(s) && !EMIR.test(anla(s)) && s.split(' ').length < 8 && !/maç|(^|\s)(ben|sen|bana|sana|beni|seni)(?=\s|$)|\S[ıiuü]m (var|yok|lazım)|giy|yes|sil$|durdur|ekle$|ver$|geliştir|çok|(^|\s)m[ıiuü](?=\s|$)|m[ıiuü]y[ıiuü]m/.test(s)) {          // yalnız konu adı sözün içinde geçen madde gösterilir; ilgisiz madde cevap sayılmaz
    let yogun = false; const soru = SORULU.test(s); if (soru) { const c = await bilgiCevap(s).catch((e) => { yogun = e.message === '429'; return null; }); if (c) { const { ac, ...k } = c; return { ...k, soz: (c.kaynak ? 'Araştırdım. ' : '') + c.soz, aclar: [ac, r.ac].filter(Boolean) }; } }
    if (yogun) return { ...r, soz: 'Bilgi kaynağı şu an çok yoğun. Bir dakika sonra yine sor ya da Google’da bak.', secenek: [ilk(s)] };
    const b = soru ? null : await bilgi(s).catch(() => null), K = b ? kucuk(b.kaynak.replace('Vikipedi: ', '')).split(' ').filter((x) => x.length > 2) : []; if (K.length && K.every((x) => s.includes(x.slice(0, 5)))) { const { ac, ...k } = b; return { ...k, soz: 'Araştırdım. ' + b.soz, aclar: [ac, r.ac].filter(Boolean) }; }
  }
  if (s.split(' ').length > 1 && /(^|\s)(ne|neden|niye|niçin|kim|kimin|kimdir|nedir|nasıl|kaç|kaçta|nerede|nerde|hangi|hangisi|m[ıiuü])(?=\s|$)/.test(s) && !/(^|\s)(ben|sen|bana|sana|beni|seni)(?=\s|$)|s[ae]m(?=\s|$)|[ae]y[ıi]m(?=\s|$)/.test(s)) return { ...r, soz: 'Bunu ben bilmiyorum, cevabı Google’da. Bas, açılsın.', hemen: true, secenek: ['Sana öğreteyim'] };
  return { ...r, soz: 'Bunu henüz bilmiyorum. Google’da bakabiliriz ya da bana öğretebilirsin.', secenek: ['Sana öğreteyim'] };
}
// Döner: { soz, ac: [düğme yazısı, adres], aclar, secenek: [söylenecek söz], kaynak, sayac: sn }. hemen: istenen uygulama ya da sayfa, dokunuş tazeyse kendiliğinden açılır. Arama ve mesajda hemen YOKTUR: son dokunuş hep kullanıcının.
let onc = null;          // bir önceki söz ve cevabı: düzeltme buna bağlanır
const bilirMi = (s) => { try { const Y = { rakam, rasgele: () => 0, coz: () => ({ soz: '1' }), eylem: () => '', bekle: () => {}, yaz: () => {} }, d = structuredClone(BOS); return !!(yedinci(s, s, true, d, Y, null) || sekizinci(s, s, true, d, Y, null)); } catch { return false; } };
async function ogrenme(ham, android) {
  const s = kucuk(ham).replace(/^muhittin,? (?=\S)/, ''), d = depo(); let m;
  if (bekle?.tur === 'neydi') { const o = bekle; bekle = null; if (/^(boş ?ver|vazgeç|iptal|hiç|tamam|yok|hayır)$/.test(s)) return { soz: 'Tamam.' }; const D = duzeltme(s, null), x = D?.soz && D.tur === 'aslinda' ? D.soz : ham.trim(), r = await calis(x, android).catch(() => null);
    if (r && !r.bilmedi) { if (kucuk(x) !== o.asil && !bekle) { bekle = { tur: 'dersonay', asil: o.asil, ne: kucuk(x) }; r.secenek = ['Evet, hep böyle yap', 'Hayır, bir seferlik']; r.soz += ` Bundan sonra “${o.asil}” deyince de bunu yapayım mı?`; } return r; }
    d.bilgim ??= {}; bekle = { tur: 'bilgionay', asil: o.asil, ne: ham.trim() }; return { soz: `“${o.asil}” deyince “${ham.trim()}” diye mi cevap vereyim?`, secenek: ['Evet', 'Hayır'] }; }
  if ((bekle?.tur === 'dersonay' || bekle?.tur === 'bilgionay')) { const o = bekle; if (/^(evet|he|tabi+|olur|aynen|doğru)(?=\s|$)/.test(s)) { bekle = null; if (o.tur === 'dersonay') d.ders[o.asil] = o.ne; else (d.bilgim ??= {})[o.asil] = o.ne; d.sonDers = o.asil; if (d.eksik) d.eksik = d.eksik.filter((x) => x.s !== o.asil); if (!yaz(d)) return { soz: 'Telefon kaydetmeye izin vermedi.' }; return { soz: 'Öğrendim.', duygu: 'mutlu', secenek: ['Neler öğrendin'] }; } bekle = null; if (/^(hayır|yok|istemem|gerek yok|bir seferlik)(?=\s|$)/.test(s)) return { soz: 'Tamam, bir seferlikti.' }; }
  if (bekle?.tur === 'benzer') { const o = bekle, sec = [o.ne, o.iki].filter(Boolean).find((x) => kucuk(x) === s) || (/^(evet|he|tabi+|olur|aynen|doğru|hı hı)(?=\s|$)/.test(s) ? o.ne : null); bekle = null;
    if (sec) { const r = await calis(sec, android).catch(() => null); if (r && !r.bilmedi) { d.ders[o.asil] = sec; d.sonDers = o.asil; if (d.eksik) d.eksik = d.eksik.filter((x) => x.s !== o.asil); const y = depo(); y.ders = d.ders; y.sonDers = o.asil; y.eksik = d.eksik; yaz(y); r.ogrendi = o.asil; } return r; }
    if (/^(hayır|yok|değil|öyle değil)(?=\s|$)/.test(s) && s.split(' ').length < 3) { bekle = { tur: 'neydi', asil: o.asil }; return { soz: 'Peki ne demek istemiştin? Başka türlü söyle, öğreneyim.', secenek: ['Vazgeç'] }; } }
  if (bekle) return null;
  if (/^(evet|hayır|he|aynen)$/.test(s) && !acikSohbet()) return { soz: s === 'hayır' ? 'Tamam.' : 'Neye evet dediğini anlamadım, işi söyler misin?' };
  if (d.bilgim && Object.hasOwn(d.bilgim, s)) return { soz: d.bilgim[s][0].toLocaleUpperCase('tr') + d.bilgim[s].slice(1) + '.', kaynak: 'Senden öğrendim' };
  if ((m = s.match(/^[“"](.+)[”"] öğret$/))) { bekle = { tur: 'neydi', asil: m[1] }; return { soz: `“${m[1]}” deyince ne yapayım ya da ne diyeyim?` }; }
  const D = duzeltme(s, onc);
  if (D?.tur === 'yanlis') { if (!onc) return { soz: 'Neyi yanlış yaptım? Söyle, düzelteyim.' }; bekle = { tur: 'neydi', asil: onc.s }; return { soz: `Kusura bakma. “${onc.s}” derken ne istemiştin? Bir işse söyle yapayım, bir bilgiyse doğrusunu söyle.`, secenek: ['Vazgeç'], duygu: 'uzgun' }; }
  if (D?.tur === 'aslinda') { const o = onc; let r = await calis(D.soz, android).catch(() => null); if ((!r || r.bilmedi) && o) { const w = o.s.split(' '); for (let n = 1; n <= Math.min(3, w.length - 1) && (!r || r.bilmedi); n++) { bekle = null; r = await calis(`${D.soz} ${w.slice(n).join(' ')}`, android).catch(() => null); } } if (!r || r.bilmedi) return { soz: `“${D.soz}” sözünü de bilmiyorum. Yapabildiğim bir işle anlatır mısın?`, bilmedi: true }; if (o?.bilmedi && !bekle) { bekle = { tur: 'dersonay', asil: o.s, ne: D.soz }; r.secenek = ['Evet, hep böyle yap', 'Hayır, bir seferlik']; r.soz += ` “${o.s}” deyince hep bunu yapayım mı?`; } return r; }
  if (D?.tur === 'dogrusu' || D?.tur === 'bilgi') { const a = D.soru || onc.s, ne = kucuk(ham).includes(D.soz) ? ham.trim().slice(kucuk(ham).indexOf(D.soz)).slice(0, D.soz.length) : D.soz; (d.bilgim ??= {})[a] = ne; d.sonDers = a; yaz(d); return { soz: `Öğrendim. “${a}” deyince böyle söylerim: ${ne}.`, duygu: 'mutlu', secenek: ['Son öğrendiğini unut'] }; }
  const g = gelisim(s, d, bilirMi); if (g) { if (g.yaz) yaz(d); return g; }
  return null;
}
const Y_OLMAZ = /listemde yok|kayıtlı değil|kişi yok|bende yok|Söylemedin ki/;
async function yazimli(ham, android) {          // yanlış yazılmış söz: kesin bozuk kelime baştan düzelir; söz anlaşılmazsa öbür kelimeler de denenir. Düzeltme ekranda yazar
  const s = kucuk(ham), bos = !bekle, ders = Object.hasOwn(depo().ders || {}, s), a = bos && !ders ? yazim(s, true) : null, sade = (y) => y.replace(/yor?(?=\s|$)/g, 'yor').replace(/ner[e]?de/g, 'nerde'), de = (r, x) => { if (sade(x) !== sade(s) && !s.startsWith(x + ' ')) r.kaynak = [`“${x}” diye anladım`, r.kaynak].filter(Boolean).join(' · '); r.yazim = x; return r; };
  const once = son6; if (a) for (const x of [a, yazim(a, false)].filter(Boolean)) { const r = await sorIc(x, android); if (!r.bilmedi && !Y_OLMAZ.test(r.soz)) return de(r, x); bekle = null; son6 = once; }
  const r = await sorIc(ham, android); if (ders || !(r.bilmedi || bos && Y_OLMAZ.test(r.soz))) return r;
  if (!bos && r.bilmedi && !bekle) { const y = await sorIc(ham, android); if (!y.bilmedi && !Y_OLMAZ.test(y.soz)) return y; }          // yarım kalan soru sözü yuttuysa baştan dinlenir
  const son = s.replace(/ (çok|yaa*|off*|ayy*|işte|valla)$/, ''), b = yazim(son, false) || (son !== s ? son : null); if (!b) return r; const e = bekle; bekle = null; son6 = once; const y = await sorIc(b, android); if (!y.bilmedi && (!Y_OLMAZ.test(y.soz) || /numarası bende yok/.test(y.soz) && /^(anne|baba|abi|abla|kardeş|dede)/.test(b))) return de(y, b); bekle = e; return r;
}
const ic = (x) => sorIc(x, true);
const sohbet = (h, o) => sohbetIc(h, o).catch(() => null);          // sohbet bozulursa eski yol cevap verir, Muhittin susmaz
export async function sor(ham, android = true) { { const k = kucuk(ham), d = depo(); if (!Object.hasOwn(d.ders || {}, k) && !Object.hasOwn(d.bilgim || {}, k)) ham = harfle(ham, Object.keys(d.kisi || {}).flatMap((a) => a.split(' '))).replace(/(^|\s)([Kk])ac(?=ta|a|\s|$|ıncı|inci|ar)/g, '$1$2aç'); } let r = await sorAsil(ham, android); if (r.bilmedi) r = dertDinle(kucuk(ham)) || r; sonrasi(kucuk(ham), r, depo(), new Date()); return r; }
async function sorAsil(ham, android = true) { const s = kucuk(ham), ders = depo(); const ozel = bekle || Object.hasOwn(ders.ders || {}, s) || Object.hasOwn(ders.bilgim || {}, s); let g13 = ozel ? null : baglamdan(s, ders, rakam, new Date()) ?? gunluk13(s, ders, rakam); const cevrildi = typeof g13 === 'string'; if (cevrildi) { ham = g13; g13 = null; } else if (g13?.iki) { const r1 = await sorIc(g13.iki, android), r2 = g13.sonra ? await sorIc(g13.sonra, android) : null; g13 = r2 ? { ...r2, soz: `${r1.soz} ${r2.soz}` } : { ...r1, soz: g13.soz || r1.soz }; } if (g13?.yaz) { yaz(ders); delete g13.yaz; }          // iki işli söz: ikisi de yapılır
  const e = ozel || cevrildi ? null : g13 || await sohbet(ham, { erken: true, sor: ic, sonSoz }); const o = e || await ogrenme(ham, android); const r = o || await yazimli(ham, android); if (o) { sonSoz = o.soz; const h = ayarOku().hitap; if (h !== 'reğis') o.soz = o.soz.replace(/reğis/g, h); } if (r.bilmedi) { const d = depo(); eksikYaz(d, s); yaz(d); const T = !bekle && !o ? tahmin(yazim(s, false) || s) : null; if (T && (/henüz bilmiyorum/.test(r.soz) || benzer(yazim(s, false) || s).puan >= .55)) { r.soz = `Tam anlamadım. “${T[0]}” mi demek istedin?`; r.secenek = ['Evet', ...(T[1] ? [T[1]] : []), 'Hayır']; r.ac = null; r.aclar = null; bekle = { tur: 'benzer', asil: s, ne: T[0], iki: T[1] }; } } if (!o || !/^(yanlış|öyle değil)/.test(s)) onc = { s, soz: r.soz, bilmedi: !!r.bilmedi }; gordu(r.asil || ham, r); return r; }
async function sorIc(ham, android = true) {
  if (!bekle) ham = duzelt(ham, son6, kucuk, rakam);
  ham = kisiSoz(ham.replace(/^(.+?) kişisin[ie] (?=(?:ara|mesaj at)[.!]?\s*$)/i, '$1 '), kucuk, depo().kisi); const eski = iz, s6 = son6; let r = await calis(onceki(kucuk(ham), s6) || ham, android).catch(() => ({ soz: AGYOK })); if (iz === eski) iz = !r.rapor && / en yüksek -?\d/i.test(r.soz) ? { tur: 'hava', s: kucuk(ham) } : r.liste && /liste/i.test(r.soz + ham) && !/^(not|hatırlat|öğret)/.test(kucuk(ham)) ? { tur: 'liste' } : null; if (r.bilmedi && !/diye|mesaj/.test(kucuk(ham))) for (const x of adaylar(kucuk(ham), s6, ARAC)) {          // konuşma dili ya da önceki söze bağlı kısa söz: bilinen bir biçime çevrilir. İş yarım kalan (kişi, numara, şehir soran) sonuç kabul edilmez
    const e = iz; bekle = null; const y = await calis(x, android).catch(() => null); if (y && !y.bilmedi && !/Vikipedi/.test(y.kaynak || '') && !/listemde yok|kayıtlı değil|kişi yok|bende yok/.test(y.soz) && bekle?.tur !== 'numara' && bekle?.tur !== 'kime') { r = y; const uz = y.soz.match(/^(-?[\d.]+,\d{5,}) eder\.$/); if (uz) r.soz = `Yaklaşık ${sayiYaz(Math.round(+uz[1].replace(/\./g, '').replace(',', '.') * 100) / 100)} eder.`; if (/ en yüksek -?\d/i.test(y.soz)) iz = { tur: 'hava', s: x }; break; } iz = e; bekle = null; }
  if (r.bilmedi) r = await arastir(ham, r); else son6 = { s: anla(kucuk(ham)).split(' ').length < 3 && s6 && !/ (aç|ara|kapat)$/.test(kucuk(ham)) ? s6.s : anla(kucuk(ham)), soz: r.soz }; r = globalThis.MuhittinSon?.(r) || r; if (!/^(Tamam|Buyur)\.$/.test(r.soz)) sonSoz = r.soz; const y = depo(); y.sayac[r.bilmedi ? 'bilmedi' : 'tam']++; yaz(y);
  { const k = kucuk(ham); r.duygu ??= (DUYGU.find(([, x]) => x.test(k)) || [r.bilmedi ? 'saskin' : ''])[0]; } const h = ayarOku().hitap; if (h !== 'reğis') r.soz = r.soz.replace(/reğis/g, h); return r;
}
// Günlük rapor: yalnız bilineni söyler; şehir yoksa ya da ağ yoksa o parça atlanır
async function rapor(d) {
  const z = new Date(), sa = z.getHours(), L = [], h = d.sehir ? await hava('hava').catch(() => null) : null, k = await al('https://api.frankfurter.dev/v1/latest?base=USD&symbols=TRY').catch(() => null);
  const yag = +(h?.soz.match(/ihtimali yüzde (\d+)/) || [])[1]; if (k?.rates?.TRY) L.push(`Dolar ${sayiYaz(Math.round(k.rates.TRY * 100) / 100)} lira (resmî kur, ${tarih(new Date(k.date + 'T12:00')).replace(/ \d{4}/, '')})`); L.unshift(...okulOzet(d, z)); if (d.not.length) L.push(...d.not.slice(-4).map((n) => 'Notun: ' + n.y));
  return { soz: `${sa >= 4 && sa < 12 ? 'Günaydın' : sa < 18 && sa > 4 ? 'Merhaba' : 'İyi akşamlar'} reğis. Bugün ${tarih(z)}. ${h && !h.bekle ? h.soz + (yag >= 50 ? ' Şemsiyeni al.' : '') : d.sehir ? 'Havaya şu an bakamadım.' : 'Şehrini söylersen havayı da eklerim.'}`, liste: L, kaynak: h?.kaynak, rapor: true, duygu: 'mutlu', ...(d.sehir ? {} : { secenek: ['Hava nasıl'] }) };
}
const DUYGU = [['utan', /seni seviyorum|aferin|süpersin|adamsın|harikasın|bravo|yakışıklı|tatlısın|canımsın|(çok )?(iyi|güzel|zeki|akıllı)sin|helal|(^|\s)(utan|utandın|kızar)(?=\s|$)/], ['kizgin', /salak|aptal|gerizeka|kötüsün|beceriksiz|işe yaramaz/], ['uzgun', /üzgünüm|moralim|ağlı|canım sık/], ['mutlu', /teşekkür|sağ ?ol|eyvallah|fıkra|iyiyim|sevindim|yaşasın/]];
// "anneme sms at": aynı yol, WhatsApp yerine telefonun mesaj uygulaması. Göndermek yine kullanıcının
const smsYap = (r) => { const u = r?.ac?.[1] || '', m = u.match(/^https:\/\/wa\.me\/(\d+)(?:\?text=(.*))?$/); return m ? { ...r, soz: r.soz.replace('WhatsApp', 'Mesajlar'), ac: ['Mesajı aç', `sms:+${m[1]}${m[2] ? '?body=' + m[2] : ''}`] } : r; };
async function coz(ham, android, d, derin = 0) {
  if (derin < 2 && /^\s*(\S+(?: \S+)?[ae] )?(sms|kısa mesaj)(?=\s)/i.test(ham) && !/\s(aç|oku|göster)$/i.test(ham.trim())) { const r = smsYap(await coz(ham.replace(/(^|\s)(sms|kısa mesaj)(?=\s)/i, '$1mesaj'), android, d, derin + 1)); if (bekle) bekle.sms = true; return r; }
  ham = ham.replace(/^(\s*\S+[ae]) whats ?app'?(?:tan|dan|ta) (?=.*(?:yaz|gönder|yolla|at|de|söyle)[.!]?\s*$)/i, '$1 ').replace(/^(\s*\S+[ae] .+) de[.!]?\s*$/i, (t, a) => (/^\s*(bana|sana|ona|bize|nerede)\s/i.test(a) || !kisiBul(kucuk(a).split(' ')[0], d.kisi, 'mesaj') ? t : a + ' yaz'));
  ham = ham.replace(/ mesajı (at|yaz|gönder|yolla)([.!]?\s*)$/i, ' mesaj $1$2'); let s = kucuk(ham).replace(/youtube'?dan(?=\s)/, 'youtubeda'), m; const once = bekle; bekle = null; if (!s) return { soz: 'Buyur.' }; if (/^(yeni )?(kişi|numara) (ekle|kaydet)$/.test(s)) return KISIEKLE(once?.tur === 'kime' ? once.is : '');
  if ((m = s.match(/^(\S+[ae]) sor (.+)$/)) && !/^(bana|sana|bize|nerede)$/.test(m[1]) && (kisiBul(m[1], d.kisi, 'mesaj') || /^(ann|bab|ab[il]|kardeş|dede|nine|teyze|hala|amca|dayı|hoca)/.test(m[1]))) { ham = ham.trim().replace(/^(\S+) sor (.+?)[.!?]*$/i, '$1 $2 yaz'); s = kucuk(ham); }
  if ((m = s.match(/^(?:bana )?(.+) söyle$/)) && !kisiBul(m[1].split(' ')[0], d.kisi, 'mesaj') && (m[1] = m[1].match(/(^|\s)(hava|dolar|euro|avro|sterlin|altın|döviz|kur|not|liste|tarih|gün|sıcaklı)(\S*)(?: (durum|kur|fiyat)\S*)?$/) && m[1])) { const t = m[1];
    ham = /(^|\s)not/.test(t) ? 'notlarımı oku' : /(^|\s)liste/.test(t) ? 'listemi oku' : /(^|\s)(tarih|gün)\S*$/.test(t) ? 'bugün ayın kaçı' : /(hava|sıcaklı)\S*( durum\S*)?$/.test(t) ? t.replace(/yarınki/, 'yarın').replace(/bugünkü/, 'bugün').replace(/(hava|sıcaklı)\S*( durum\S*)?$/, 'hava nasıl') : /(^|\s)(döviz|kur)\S*$/.test(t) ? 'dolar kaç lira' : t.replace(/ (kur|fiyat)\S*$/, '').replace(/(dolar|euro|avro|sterlin|altın)\S*$/, '$1') + ' kaç lira'; s = kucuk(ham); }
  if (!once && globalThis.MuhittinCihaz) { const c = globalThis.MuhittinCihaz(rakam(anla(s))); if (c) return c; }          // yalnız Android uygulamasında: cihaz işleri
  if (/^(boş ?ver|vazgeç|iptal|yok bir şey|hayır|yok|(ya )?(bi )?sus(sana|ar mısın)?|tamam)$/.test(s)) return { soz: 'Tamam.' };
  if (once?.tur === 'onay' && /^(evet|he|hı hı|aynen|doğru|tabi|tabii|olur)$/.test(s)) { d.ders[once.asil] = once.ne; yaz(d); const r = await calis(once.ne, android, derin + 1); return { ...r, soz: r.soz }; }
  if (once?.tur === 'liste' && /^(evet|he|tabi+|olur|sil)$/.test(s)) { d.liste = []; yaz(d); return { soz: 'Liste boşaldı.' }; }
  if (once?.tur === 'ogret') { const r = await calis(ham, android, derin + 1); if (r.bilmedi) { bekle = once; return { soz: 'Onu da bilmiyorum. Yapabildiğim bir işle anlat, “YouTube aç” gibi. İstemezsen “vazgeç” de.' }; } if (kucuk(ham) === once.asil) return r; const y = depo(); y.ders[once.asil] = ham.trim(); yaz(y); return { ...r, soz: `Öğrendim, “${once.asil}” deyince bunu yapacağım. ${r.soz}` }; }
  if (/^(sana )?öğret(eyim|iyim|ebilir miyim|icem|eceğim)$/.test(s)) { if (!bilinmeyen) return { soz: 'Şöyle öğret: “Film gecesi dersem YouTube aç”.' }; bekle = { tur: 'ogret', asil: bilinmeyen }; return { soz: `“${bilinmeyen}” deyince ne yapayım?` }; }
  if (d.ders[s]) return calis(d.ders[s], android, derin + 1);
  if ((once?.tur === 'sehir' || once?.tur === 'kime') && !(once.tur === 'kime' && kisiBul(s, d.kisi, once.is))) { const r = await coz(ham, android, d, derin + 1); if (!r.bilmedi || s.split(' ').length > 3) return r; bekle = null; }
  if (once?.tur === 'sehir') { d.sehir = null; yaz(d); const r = await hava(s.replace(/'?[dt][ea](yim|yız)?$/, '') + "'de hava " + (once.asil || '').replace(/(^|\s)hava(?=\s|$)/, ' ')); if (r.bekle) bekle = { tur: 'sehir', asil: once.asil }; return r; }
  if (once?.tur === 'numara') { const n = numara(rakam(s)); if (n) { d.kisi[once.ad] = n; yaz(d); return { ...(once.is === 'ara' ? aramak(once.ad, n) : once.sms ? smsYap(mesaj(once.ad, n, once.metin, android)) : mesaj(once.ad, n, once.metin, android)) }; } }
  if (once?.tur === 'alarm' && saatBul(s)) return coz(s + ' alarm kur', android, d, derin + 1);
  if (once?.tur === 'sure' && /\d|(^|\s)(bir|iki|üç|dört|beş|on|yirmi|otuz|yarım|çeyrek|kırk)(?=\s)/.test(s) && /saniye|dakika|dakka|dk|saat/.test(s)) return coz(s + ' süre tut', android, d, derin + 1);
  if (once?.tur === 'kime') return coz(once.is === 'ara' ? s + ' ara' : s + ' mesaj yaz', android, d, derin + 1);
  if (once?.tur === 'not' ) { d.not.push({ y: ham.trim(), z: Date.now() }); yaz(d); return { soz: 'Yazdım.' }; }

  // öğretme ve düzeltme
  if (/^öğrettiklerim(i)?( neler| göster| oku)?$|ne öğrettim/.test(s)) { const K = Object.entries(d.ders); return { soz: K.length ? 'Bana öğrettiklerin bunlar.' : 'Daha bir şey öğretmedin.', liste: K.map(([a, b]) => `${a} → ${b}`) }; }
  if ((m = s.match(/^(.+?) (?:dersem|dediğimde|deyince) (.+?)(?: (?:yap|demek istiyorum|anla))?$/))) { d.ders[m[1]] = m[2]; yaz(d); return { soz: `Tamam, “${m[1]}” deyince “${m[2]}” yapacağım.` }; }
  if (/^öğrettiklerimi (unut|sil)/.test(s)) { d.ders = {}; yaz(d); return { soz: 'Öğrettiklerini unuttum.' }; }

  s = anla(s); if (d.ders[s]) return calis(d.ders[s], android, derin + 1);
  { const a = sozleAyar(s); if (a) { if (a.sesSec === 'erkek' && android) a.ac = ['Ses ayarını aç', eylem('com.android.settings.TTS_SETTINGS')]; return a; } }
  { const g = await onikinci(s, ham, android, d, ARAC, once); if (g) return g; }
  { const g = gunluk(s, ham, android, d, ARAC, once); if (g) return g; }
  if ((m = s.match(/^(?:şehrim|yaşadığım yer|ben) (\S+?)(?:'?[dt][ae](?:yım|yim|yaşıyorum| yaşıyorum))?$/)) && /^(şehrim|yaşadığım)|yaşıyorum$/.test(s)) { d.sehir = m[1]; yaz(d); return { soz: `Tamam, hava deyince ${buyuk(m[1])} için bakarım.` }; }
  if (/^(birini |telefonla )?ara$|^(whatsapp )?mesaj (at|yaz|gönder)$/.test(s)) { const a = /ara$/.test(s), K = Object.keys(d.kisi).slice(-5).reverse().map(buyuk); bekle = { tur: 'kime', is: a ? 'ara' : 'mesaj' }; return { soz: a ? 'Kimi arayayım?' : 'Kime yazayım?', secenek: [...K, 'Kişi ekle'], ekleSon: K.length > 0 }; }
  if (/^beni ara$/.test(s)) return { soz: 'Ben kimseyi çaldıramam reğis, telefon sende.' };
  if ((m = s.match(/^(?:adım|benim adım|ismim) (\S+(?: \S+)?)$/)) && !/^ne/.test(m[1])) { d.ad = m[1]; yaz(d); return { soz: `Tamam, adın ${buyuk(m[1])}. Yalnız bu telefonda durur.` }; }
  if (/(adım|ismim) ne|ben kimim/.test(s)) return { soz: d.ad ? `Adın ${buyuk(d.ad)}.` : 'Söylemedin ki. “Adım …” dersen aklımda tutarım.' };
  if (/şifre|parola/.test(s) && !/^not al /.test(s)) return { soz: 'Şifreni bilmem, bana da söyleme.' };
  if (/^(polis|itfaiye|jandarma)\S* (ara|çağır)$/.test(s)) return aramak('', '', '112');
  if ((m = s.match(/^(?:görüntülü )?(.+?) (?:whats ?app\S*|görüntülü) ara$/)) || (m = s.match(/^(?:whats ?app\S*|görüntülü) (?:ara )?(.+?)(?: ara)?$/)) && /ara/.test(s)) { const k = kisiBul(m[1], d.kisi); if (k) return { ...mesaj(k, d.kisi[k], '', android), soz: `${buyuk(k)} sohbeti hazır. Aramayı WhatsApp’ta üstteki telefondan başlatırsın.` }; s = m[1] + ' ara'; }
  if ((m = s.match(/^(tiktok|spotify|instagram)\S*?(?:'?[dt][ae]n?) (.+?)(?: (?:aç|ara|bul|çal|göster))?$/))) return m[1] === 'instagram' ? { soz: 'Instagram’da aramayı içeriden yapman gerekiyor, açıyorum.', hemen: true, ac: ['Instagram aç', 'https://www.instagram.com/explore/'] } : { soz: `${buyuk(m[2])} hazır, bas açılsın.`, hemen: true, ac: [m[1] === 'tiktok' ? 'TikTok’ta aç' : 'Spotify’da aç', (m[1] === 'tiktok' ? 'https://www.tiktok.com/search?q=' : 'https://open.spotify.com/search/') + encodeURIComponent(m[2])] };
  if (/^(112|155|156|110|122|158)?'?[a-zıiuüğ]* ?(ara|çağır)$/.test(s) && /^1/.test(s)) return aramak('', '', s.slice(0, 3));
  if (/ambulans|imdat|acil (servis|yardım|durum)/.test(s)) return aramak('', '', '112');

  { const a = liste(s, d); if (a) return a; }
  // kişi, arama, mesaj
  s = s.replace(/^(.+?) (?:diye|adında|isminde|adlı) bir(?:in)?i(?:ni)? (?:kaydet|ekle)/, '$1 numarası').replace(/ kaydet (?:numarası|numara|telefonu) (?=[+\d])/, ' kaydet ').replace(/^(?:numara |kişi )?kaydet (\D+?) ([+\d][\d ()+-]{8,})$/, '$1 kaydet $2');
  if ((m = s.match(/^(.+?)(?: telefon)? numaras[ıi](?:n[ıi])?(?: ne(?:ydi|dir)?| kaç\S*| söyle| göster| ver)?$/) && !/atom|plaka|okul numara|oda numara|kapı numara|sınıf numara|forma/.test(s) && s.match(/^(.+?)(?: telefon)? numaras[ıi](?:n[ıi])?(?: ne(?:ydi|dir)?| kaç\S*| söyle| göster| ver)?$/) || s.match(/^(.+?[ıiuü]n) telefonu(?:n[uı])? (?:ne\S*|kaç\S*|söyle|ver|göster)$/)) && !/\d/.test(rakam(s))) { const k = kisiBul(m[1], d.kisi, 'sil'); return { soz: k ? `${buyuk(k)}: 0${d.kisi[k].slice(2).replace(/(...)(...)(..)(..)/, '$1 $2 $3 $4')}` : numaraYok(m[1].replace(/'?[yn]?[ıiuü]n$/, '')) }; }
  if ((m = s.match(/^(.+?) (?:numarası|telefonu)(?:nı)? (?:kaydet )?([+\d][\d ()+-]{8,})/)) || (m = s.match(/^([a-zçğıöşü' ]+?) kaydet ([+\d][\d ()+-]{8,})/))) {
    const n = numara(m[2]), ad = adSade(m[1].trim(), / kaydet [+\d]/.test(s) && !/numarası|telefonu/.test(s) ? 'i' : 'in'); if (!n) return { soz: 'Numara eksik ya da fazla geldi. Beş ile başlayan on haneyi söyle.' }; d.kisi[ad] = n; yaz(d); return { soz: kaydettim(ad), secenek: [araSoz(ad), yazSoz(ad)] };
  }
  if ((m = s.match(/^(.+?) (?:numarasını|kişisini) (?:unut|sil)$/))) { const k = kisiBul(m[1], d.kisi, 'sil'); if (!k) return { soz: 'Bende böyle bir kişi yok.' }; delete d.kisi[k]; yaz(d); return { soz: `${buyuk(k)} silindi.` }; }
  if ((m = s.match(/^(?:telefonla )?(.+?) (?:telefonla )?ara(?:r mısın|sana|yalım)?$/)) && !/google|internette|youtube|you tube/.test(s)) {
    const n = numara(rakam(m[1])); if (n) return aramak('', n); const k = kisiBul(m[1], d.kisi); if (k) return aramak(k, d.kisi[k]);
    if (m[1].split(' ').length > 1 && !/(abi|abla|amca|teyze|dayı|hala|hoca|usta|öğretmen)\S*$/.test(m[1])) return { soz: `${buyuk(m[1])} diye bir kişi kayıtlı değil, Google’da arayalım. Kişiyse önce “${buyuk(m[1])} numarası 5…” diye söyle.`, ac: ['Google’da ara', GOOGLE(m[1])] };
    const ad = adSade(m[1], 'i'); bekle = { tur: 'numara', ad, is: 'ara' }; return numaraSor(ad, 'ara');
  }
  if ((m = s.match(/^(\S+[ae]) (.+) (?:de|diye (?:yaz|sor|söyle)|diye mesaj at)$/)) && !/^(bana|sana|ona|bize|nerede|nasıl)$/.test(m[1])) { if (/diye sor$/.test(s)) ham = ham.replace(/ diye sor\S*$/i, ' yaz'); s = `${m[1]} ${m[2]} yaz`; }
  if ((m = s.match(/^(?:whats ?app'?(?:tan|dan|ta) )?(.+?)(?:'?[yn]?[ae])? (?:whats ?app'?(?:tan|dan|ta) )?(?:mesaj )?(?:mesaj at|yaz|mesaj gönder|mesaj yolla|mesaj yaz|de ki|söyle)(?: ki)?(?: (.+))?$/)) && !/^(bana|not|şunu|bunu|saati|şarkı|şiir|hava|harcama\S*|başka|daha|yine|tekrar|deftere|takvime|pazartesi|salı|çarşamba|perşembe|cuma|cumartesi|pazar|bugün|yarın|sonra|kısaca|yavaşça|sesli\S*|örneğe|cevaba)(?=\s|$)/.test(s) && !/(dakika|saniye|saat) sonra\S* (söyle|haber)/.test(s)) {
    let ad = m[1], metin = m[2] || ''; const L = ad.split(' '); if (L[1] && new RegExp(`^(${UNVAN})m?(?:y|n)?[ae]?$`).test(L[1])) L.splice(0, 2, L[0] + ' ' + L[1]); let k = kisiBul(L[0], d.kisi, 'mesaj'); if (k && L.length > 1 && !metin) metin = L.slice(1).join(' '); if (!k) k = kisiBul(ad, d.kisi, 'mesaj');
    if (metin) { const i = kucuk(ham).indexOf(metin); if (i >= 0) metin = ham.trim().slice(i).replace(/\s*(?:diye )?(mesaj (at|yolla|yaz)|yaz|gönder|söyle)[.!]*$/i, '').replace(/([ae]c[ae]ğ[ıi]m)[ıi]$/, '$1').replace(/([dt][ıiuü])ğ[ıiuü]m[ıiuü]$/, '$1m') || metin; }
    if (k) return mesaj(k, d.kisi[k], metin, android); if (L.length <= 2 || /[ae]$/.test(L[0]) && L.length < 12) { const ad = L.length > 1 || /mesaj/.test(s) ? adSade(L[0], 'e') : L[0]; if (L.length > 1 && !metin) metin = L.slice(1).join(' '); bekle = { tur: 'numara', ad, is: 'mesaj', metin }; return numaraSor(ad, 'mesaj', metin); }
  }
  if (/kimler kayıtlı|kişilerim/.test(s)) { const K = Object.keys(d.kisi).map(buyuk); return { soz: K.length ? 'Kayıtlı olanlar: ' + K.join(', ') + '.' : 'Henüz kimse kayıtlı değil. “Annemin numarası 5…” diye söyle ya da buradan ekle.', secenek: ['Kişi ekle'] }; }

  // not
  if ((m = s.match(/^(?:bunu |şunu )(?:not (?:al|et)|yaz) (.+)$/)) || (m = s.match(/^not (?:yaz|düş|defter\S* yaz) (.+)$/)) || (m = s.match(/^(.+?) (?:diye )?not (?:al|et)$/)) || (m = s.match(/^(.+) (?:notlarıma|notlara) (?:ekle|yaz)$/))) { d.not.push({ y: buyuk(m[1][0]) + m[1].slice(1), z: Date.now() }); yaz(d); return { soz: 'Yazdım.' }; }
  if (/^(bütün |tüm )?not(lar|ları|larımı|ları)( hepsini)? (sil|temizle)/.test(s)) return { soz: d.not.length ? 'Notların ayarlarda duruyor, istemediğinin yanındaki Sil’e bas.' : 'Hiç notun yok.', ayarAc: d.not.length > 0 };
  if ((m = s.match(/^(?:not al|not et|şunu not et|aklında tut|bunu unutma)(?: (.+))?$/))) { if (!m[1]) { bekle = { tur: 'not' }; return { soz: 'Söyle, yazıyorum.' }; } const i = kucuk(ham).indexOf(m[1]); d.not.push({ y: ham.trim().slice(Math.max(0, i)), z: Date.now() }); yaz(d); return { soz: 'Yazdım.' }; }
  if (/notlarım|(notlar[ıi]|notumu) (oku|göster|söyle)|ne not/.test(s) && !/sil|temizle|ortalam/.test(s)) return { soz: d.not.length ? `${d.not.length} notun var.` : 'Hiç notun yok.', liste: d.not.slice(-8).map((n) => n.y) };
  if (/son notu sil/.test(s)) { const n = d.not.pop(); yaz(d); return { soz: n ? 'Son not silindi.' : 'Hiç notun yok.' }; }

  // süre ve alarm
  if (/^(süreyi|sayacı|süre( tutmayı)?|geri sayım[ıi]?|kronometreyi) (durdur|bırak|iptal|kapat|bitir)( et)?$/.test(s)) return { soz: 'Süreyi durdurdum.', durdur: true };
  if (/^(süre tut|süre başlat|sayaç kur|sayaç aç|süre)$/.test(s)) { bekle = { tur: 'sure' }; return { soz: 'Ne kadar tutayım?', secenek: ['5 dakika', '10 dakika', '25 dakika'] }; }
  const q = rakam(s), sure = /alarm|mesaj|(ara|yaz)$/.test(s) ? null : sureBul(s), konu = /hatırlat|haber (ver|et)|söyle$/.test(s) ? ham.trim().replace(/[.!?]+$/, '').replace(/\s*(?:diye )?(?:bana )?(?:hatırlat\S*|unutturma|haber (?:ver|et)\S*|söyle)(?: bana)?\s*/i, ' ').trim() : '';
  if (/alarm|uyandır/.test(s) && (q.match(/(^|\s)\d{1,2}(?:[.:]\d\d)? ?'?[dt][ea](?=\s|$)/g) || []).length > 1) return { soz: 'Alarmları tek tek kurarım. Önce ilk saati söyle.' };
  if (sure && /sayaç|geri say|süre|haber (ver|et)|hatırlat|say(?=\s|$)|kur(?=\s|$)|uyandır|(^|\s)tut$|kronometre|sonra\S* (söyle|seslen|(beni )?uyar)/.test(s)) { const r = sureKur(sure, android, /hatırlat/.test(s) ? konu : ''); if (r) return r; }
  if (/hatırlat|haber ver/.test(s)) { const p = saatParca(s.replace(GUNSOZ, ' ')), z = p && saatBul(p); if (z && z.sa && z.sa < 7 && !/sabah|gece|\d[.:]\d\d/.test(s)) { z.sa += 12; z.yazi = iki0(z.sa) + '.' + iki0(z.dk); } if (z) return alarmKur(z, s, android, unutma(konuSade(konu))); }
  if (/alarm(lar)?[ıi]?m?[ıi]? (göster|neler|var mı)|hangi alarm|kurulu alarm/.test(s)) return { soz: 'Kurulu alarmları ben göremem, telefonun saat uygulamasında durur.', ...(android ? { ac: ['Alarmları aç', eylem('android.intent.action.SHOW_ALARMS')] } : {}) };
  if (/(süre|sayaç|dakika)\S* .*kaldı(?!r)|ne kadar (süre|kaldı)$/.test(s)) return { soz: 'Kurduğun süre varsa kalanı ekranda yazıyor.' };
  if (/alarm/.test(s) && /iptal|kapat|sil|kaldır/.test(s)) return { soz: 'Kurulu alarmı ben kapatamam, telefonun saat uygulamasından kapatabilirsin.' };
  if (/alarm|uyandır|(?:\d|[a-zıöşü]) ?\S* kaldır( beni)?$/.test(s) || saatParca(s) && /(kalkmam (lazım|gerek)|kalkaca\S*|kalkıca\S*|(^|\s)kur)$/.test(s) && !/kısayol/.test(s)) {
    const f = rakam(s).replace(/(\d+) buçuk saat/, (_, x) => +x * 60 + 30 + ' dakika').match(/(\d+) ?(dakika|saat)(?: (?:(\d+) dakika|(buçuk)))? sonra/); let z; if (f) { const o = new Date(Date.now() + (+f[1] * (f[2] === 'saat' ? 60 : 1) + +(f[3] || 0) + (f[4] ? 30 : 0)) * 6e4); if (+f[1] * (f[2] === 'saat' ? 60 : 1) >= 1440) return { soz: 'Alarm en çok yirmi dört saat sonrasına kurulur.' }; z = { sa: o.getHours(), dk: o.getMinutes(), yazi: saatYaz(o) }; } else z = /gece yarısı/.test(s) ? { sa: 0, dk: 0, yazi: '00.00' } : saatBul(s.replace(GUNSOZ, ' ').trim()); if (z) return alarmKur(z, f ? '' : s, android);
    bekle = { tur: 'alarm' }; return { soz: 'Saat kaça kurayım?', secenek: ['07.00', '07.30', '08.00'] };
  }

  // hesap
  const h = hesap(s); if (h !== null) return { soz: Number.isNaN(h) ? 'Sıfıra bölünmez, bunun cevabı yok.' : `${sayiYaz(h)} eder.` };

  // küçük işler
  if (/yazı ?(mı )?tura/.test(s)) return { soz: rasgele(2) ? 'Yazı geldi.' : 'Tura geldi.' };
  if (/^zar at|zar at$/.test(s)) return { soz: `Zar ${1 + rasgele(6)} geldi.` };
  if ((m = q.match(/(\d+) ?(?:ile|ve|-) ?(\d+) aras/)) && /sayı|tut|seç/.test(q)) { const a = Math.min(m[1], m[2]), b = Math.max(m[1], m[2]); return { soz: `${a + rasgele(b - a + 1)}.` }; }
  if (/şarj(ım)? (yüzde )?(kaç|ne kadar|durumu)|pil(im)? (yüzde )?(kaç|ne kadar|durumu)/.test(s)) { const p = await globalThis.navigator?.getBattery?.().catch(() => null); return p ? { soz: `Şarjın yüzde ${Math.round(p.level * 100)}${p.charging ? ', şu an doluyor' : ''}.` } : { soz: 'Bu tarayıcı pili göstermiyor.' }; }
  { const B = 'milimetre|santimetre|kilometre|mililitre|metre|santim|mil|inç|mm|cm|km|kilogram|kilo|kg|gram|gr|ton|libre|litre|lt|ml|saniye|dakika|saat|gün|hafta|yıl|fahrenhayt|fahrenheit|santigrat|derece'; if ((m = q.replace(/^kaç (\S+) (\d+(?:,\d+)?) (\S+)$/, '$2 $3 kaç $1').replace(/^yarım /, '0,5 ').match(new RegExp(`^(\\d+(?:,\\d+)?)( buçuk)? (${B})(?:de|da|te|ta|n?[ıiuü]n)? (?:kaç|ne kadar) (${B})(?: eder| yapar| var)?$`)))) {
    const n = +m[1].replace(',', '.') + (m[2] ? .5 : 0), T = { mil: ['u', 1609.344], kilometre: ['u', 1000], km: ['u', 1000], metre: ['u', 1], santim: ['u', .01], santimetre: ['u', .01], cm: ['u', .01], milimetre: ['u', .001], mm: ['u', .001], inç: ['u', .0254], kilogram: ['a', 1], kilo: ['a', 1], kg: ['a', 1], gram: ['a', .001], gr: ['a', .001], ton: ['a', 1000], libre: ['a', .45359237], litre: ['h', 1], lt: ['h', 1], mililitre: ['h', .001], ml: ['h', .001], saniye: ['z', 1], dakika: ['z', 60], saat: ['z', 3600], gün: ['z', 86400], hafta: ['z', 604800] }, a = T[m[3]], b = T[m[4]], F = /fahren/, C = /derece|santigrat/;
    if (F.test(m[3]) && C.test(m[4])) return { soz: `${sayiYaz(Math.round((n - 32) / 1.8 * 10) / 10)} derece eder.` }; if (F.test(m[4]) && C.test(m[3])) return { soz: `${sayiYaz(Math.round((n * 1.8 + 32) * 10) / 10)} fahrenhayt eder.` };
    if (m[3] === 'yıl' && /gün|hafta/.test(m[4])) return { soz: m[4] === 'gün' ? `${sayiYaz(n * 365)} gün eder. Artık yıl 366 gündür.` : `Yaklaşık ${sayiYaz(Math.round(n * 52.18))} hafta eder.` }; if (a && b && a[0] === b[0]) { const v = n * a[1] / b[1]; return { soz: `${sayiYaz(v >= 1 ? Math.round(v * 100) / 100 : Number(v.toPrecision(3)))} ${m[4]} eder.` }; } } }
  if (/fıkra|güldür|şaka yap/.test(s)) return { soz: ['Öğretmen sormuş: “Suyun formülü ne?” Çocuk: “H I J K L M N O.” Öğretmen: “O ne öyle?” Çocuk: “Siz dün H’den O’ya kadar demediniz mi?”', 'Doktor: “İlacı yemekten önce mi içtin, sonra mı?” Hasta: “Yemek yerine içtim, tok tutuyor.”', 'Çocuk sınavdan çıkmış. Babası: “Sorular zor muydu?” Çocuk: “Sorular kolaydı baba, cevaplar zordu.”'][rasgele(3)] };
  if ((m = s.match(/^(ingilizce|almanca|türkçe)(?:de)? (.+) (?:nasıl denir|ne demek|nasıl söylenir)$/))) m = [0, m[2], m[1]]; if (m || (m = s.match(/^(.+?)(?:'?[yn]?[ıiuü]n)? (ingilizcesi|almancası|türkçesi)(?: ne(?:dir)?)?$/)) || (m = s.match(/^(.+?)(?:'?[yn]?[ıiuü])? (ingilizce|almanca|türkçe)y?[ea] çevir$/))) return { soz: 'Çeviriyi hazırladım, bas açılsın.', hemen: true, ac: ['Çeviriyi aç', `https://translate.google.com/?sl=auto&tl=${/^ing/.test(m[2]) ? 'en' : /^alm/.test(m[2]) ? 'de' : 'tr'}&text=${encodeURIComponent(m[1])}`] };
  if (/^(kapat|geri|geri git|çık)$/.test(s)) return { soz: 'Açık uygulamayı ben kapatamam. Ekranın altından yukarı kaydır.' };
  if (/hatırlat/.test(s)) { const y = ham.trim().replace(/[.!]+$/, '').replace(/\s*(bana\s+)?(?:hatırlat|unutturma)(\s+bana)?\s*/i, ' ').trim(); if (y) { d.not.push({ y, z: Date.now() }); yaz(d); const n = gunFark(s); bekle = { tur: 'hatir', y: s.replace(/(^|\s)(bana|hatırlat\S*|unutturma)(?=\s|$)/g, ' ').trim() }; return { soz: 'Notlarına yazdım. Saatini söylersen hatırlatma da kurarız.', secenek: ['Akşam sekizde', 'Sabah yedide'], ...(n > 0 ? { ac: takvim(n, null, y) } : {}) }; } }
  if (/ödev|ders çalış|çalışmam lazım|sınavım var/.test(s)) return { soz: 'Yirmi beş dakika odaklanıp beş dakika mola verelim mi?', secenek: ['25 dakika süre tut', 'EBA aç'] };
  if (/yaşın(ız)? kaç|kaç yaşında(sın)/.test(s)) return { soz: 'Aralık 2026’da doğdum, daha yeniyim reğis.' };
  if (/hik[aâ]ye|masal/.test(s) && /anlat|oku/.test(s)) return { soz: 'Hikâyem yok ama fıkram var.', secenek: ['Fıkra anlat'] };
  if (/(yeni )?(özellik|komut|ayar) (ekle|yap|öğren)|kendini geliştir|uygulama yap|kod yaz/.test(s)) { return { soz: 'Kendi kodumu yazamam. Bildiğim işlerden yeni komut öğrenirim, “Film gecesi dersem YouTube aç” de.', secenek: ['Neler öğrendin'] }; }
  if (/(ingilizce|almanca) konuş/.test(s)) return { soz: 'Telefonda yalnız Türkçe konuşuyorum.' }; if (/türkçe konuş/.test(s)) return { soz: 'Zaten Türkçe konuşuyorum reğis.' };
  if (/ses(in|i|)? .*kısık|yüksek sesle|sesin (gelmiyor|çıkmıyor)|duyamıyorum|sesin (çok|fazla)|sesini (biraz|azıcık|bi tık|çok)/.test(s)) return { soz: 'Yandaki ses düğmesine bas, sesim onunla açılır, onunla kısılır.', ...(android ? { ac: ['Ses ayarı aç', ayr('SOUND_SETTINGS')] } : {}) };
  if (/^(ne diyo|anlamadım|ne dedin)/.test(s)) return { soz: 'Bir daha söyle, bu sefer kısa söyle.' };
  if (/^telefon(u|umu)? (kapat|yeniden başlat)/.test(s)) return { soz: 'Telefonu ben kapatamam. Yandaki güç düğmesine uzun bas.' };

  // zaman
  if (/saat(in)? kaç(?!t)|saati söyle/.test(s)) {
    const c = SAATLER.filter(([k]) => k.test(s)), yer = s.match(/(\S+?)'?[dt][ae](?:ki)? saat/)?.[1]; if (c.length) return { soz: c.map(([, z, ad]) => `${ad} saat ${new Intl.DateTimeFormat('tr-TR', { timeZone: z, hour: '2-digit', minute: '2-digit' }).format(new Date()).replace(':', '.')}.`).join(' ') };
    return { soz: `${yer && !/^(şu ?an|bura|şura|ev|türkiye|biz)/.test(yer) ? 'Türkiye’de saat' : 'Saat'} ${saatYaz(new Date())}.` };
  }
  if (/^(?:(?:şu an(?:da)?|şimdi|bugün|biz|peki|acaba|bu|tam olarak) )*hangi (?:ay|yıl|sene)\S*(?: (?:bu|şimdi|şu an|oldu|içindeyiz|ayı|yılı))*$|(^|\s)(ay|yıl)lardan ne/.test(s)) return { soz: `${tarih(new Date()).split(' ')[/hangi ay|aylardan/.test(s) ? 1 : 2]}.` };
  if ((m = s.match(/^(.+?)(?:'?[yn]?[ae])? kaç gün (?:kaldı|var)/))) { const h = GUNLER.some((x) => m[1].startsWith(x) || m[1].endsWith(' ' + x)) ? havaGunu(m[1], new Date().getDay()) : 0, g = h ? new Date(new Date().setHours(0, 0, 0, 0) + h * 864e5) : gunBul(s); if (g) { const n = Math.round((g - new Date(new Date().setHours(0, 0, 0, 0))) / 864e5); return { soz: n === 0 ? 'O gün bugün.' : `${n} gün kaldı.` }; } }
  if (/günlerden|ne günü|hangi gün|ayın kaçı|tarih/.test(s)) { const o = q.match(/(\d+) gün önce/), w = GUNLER.findIndex((x) => s.includes('geçen ' + x + ' ')), n = o ? -o[1] : w >= 0 ? -((new Date().getDay() - w + 7) % 7 || 7) : /evvelsi/.test(s) ? -2 : /geçen/.test(s) ? 0 : gunFark(s); if (n && !(/geçen/.test(s) && w < 0)) return { soz: `${n === 1 ? "Yarın " : ""}${gunSoz(n)}.` }; }
  if (/bugün (günlerden )?ne(yin)?$|bugün hangi gün|ayın kaçı|tarih ne|günlerden ne/.test(s)) return { soz: `Bugün ${tarih(new Date())}.` };
  if (/yarın (günlerden )?ne(?=\s|$)|yarın (hangi|ne) gün/.test(s)) return { soz: `Yarın ${GUN[(new Date().getDay() + 1) % 7]}.` };

  if (/(^|\s)hava(sı|lar|nın)?(?=\s|$)|yağmur (var|yağ)|kar (var|yağ)|rüzgar|yağmur|yağış|şemsiye|dışarı(sı|da)?.*(derece|soğuk|sıcak)|kaç derece|(bugün|yarın|şu an|dışarı\S*) .*(soğuk|sıcak) m[ıiuü]|(soğuk|sıcak) m[ıiuü] (bugün|yarın|şu an)|(^|\s)mont|(^|\s)üşü/.test(s) && !/ne zaman/.test(s) && !/hava durumu uygulama|kaynar|erir|donar|fırın|ateşim|hava(yı|cı| ?limanı)/.test(s)) { const r = await hava(s); if (r.bekle) bekle = { tur: 'sehir', asil: s }; return r; }
  if (/altın/.test(s) && /kaç|ne kadar|fiyat/.test(s)) return { soz: 'Altın fiyatını sağlam bir yerden çekemiyorum, uydurmayayım. Google’da güncelini görürsün.', hemen: true, ac: ['Altın fiyatına bak', 'https://www.google.com/search?q=gram+altın+kaç+lira'] };
  if (/(dolar|euro|avro|sterlin).*(kaç|ne kadar|kur)|kaç.*(dolar|euro|avro|sterlin)/.test(s)) return kur(s);

  // arama, video, şarkı, yol
  s = s.replace(/^(?:bana|bize|bi|bir|biraz) (?=.+ (?:çal|oynat|aç|dinle\S*)$)/, '');
  if (/^(?:bir |bi |biraz )?(?:şarkı|müzik)(?:yi|ği|lar)? ?(?:aç|çal|dinle\S*)( da dinle\S*)?$/.test(s)) return { soz: 'Müzik hazır, bas açılsın. Adını söylersen onu bulurum.', hemen: true, ac: ['YouTube Müzik aç', 'https://music.youtube.com/'] };
  if ((m = s.match(/^(.+?)(?:'?[yn]?[ıiuü])? (?:dinlemek|izlemek) istiyorum$/)) || (m = s.match(/^(.+?)(?:'?[yn]?[ıiuü])? (?:dinleyelim|izleyelim)$/))) return { soz: `${buyuk(m[1])} hazır, bas açılsın.`, hemen: true, ac: TUBE(m[1]) };
  if ((m = s.match(/^(?:(?:you ?tube|yutub|yutup)'?[dt][ae]n?) (.+?)(?: (?:ara|aç|bul|çal|izle|oynat))?$/)) || (m = s.match(/^(.+?) (?:videosu|şarkısı|şarkısını|videosunu|klibi|klibini)(?:nı)? (?:aç|çal|oynat|bul|izle)$/)) || (m = s.match(/^(.+?) (?:çal|oynat)$/))) return { soz: `${buyuk(m[1])} hazır, bas açılsın.`, hemen: true, ac: TUBE(m[1]) };
  if ((m = s.match(/^(?:bana )?(?:en yakın|yakındaki|yakınımdaki) (.+?)(?: (?:nerede|bul|göster|ara|neresi))?$/)) || (m = s.match(/^(?:yakınımda|yakında|buralarda) (.+?) (?:var mı|nerede|bul|ara)$/))) return { soz: `Yakınındaki ${m[1]} için harita hazır.`, hemen: true, ac: ['Haritada göster', 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(m[1])] };
  if ((m = s.match(/^(.+?)(?: ?'?[yn]?[ae])? (?:nasıl giderim|nasıl gideceğim|nasıl gidicem|yol tarifi(?: ver| al| göster)?|yol tarif et|nasıl gidilir|götür beni)$/))) { m[1] = yerAdi(s.replace(/ (?:nasıl gi\S+|yol tarif.*|götür beni)$/, '')); return { soz: `${buyuk(m[1])} için yol hazır.`, hemen: true, ac: ['Yolu göster', 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(m[1])] }; }
  if ((m = s.match(/^(?:google'? ?d[ae]n?|internett?en?|internette) (.+?)(?: (?:ara|bul|araştır))?$/)) || (m = s.match(/^(.+?)(?:'?[yn]?[ıiuü])? (?:araştır|google'?da ara|internette ara)$/))) { const b = await bilgi(m[1]).catch(() => null), u = 'https://www.google.com/search?q=' + encodeURIComponent(m[1]); return b ? { ...b, ac: ['Google’da ara', u] } : { soz: 'Aramayı hazırladım, bas açılsın.', hemen: true, ac: ['Google’da ara', u] }; }

  if (/^(günlük |sabah )?(rapor|özet)(u|i|um|im)?( ver| oku| söyle)?$|günlük (rapor|özet)|^uyandım|^kalktım|günümü özetle|^bugün (neler|ne) var$|^günaydın/.test(s) && s.split(' ').length < 6) { const r = await rapor(d); return /günaydın/.test(s) ? { ...r, soz: r.soz.replace(/^(Merhaba|İyi akşamlar)/, 'Günaydın') } : r; }
  if (/^(utan|kızar|utansana)$/.test(s)) return { soz: 'Yüzüm kızardı reğis, bakma öyle.' };
  if (/salak|aptal|gerizeka|beceriksiz|işe yaramaz/.test(s) && s.split(' ').length < 5) return { soz: 'Kırıldım reğis. Neyi yanlış yaptığımı söyle, düzelteyim.' };
  // uygulama ve ayar
  if (/(^|\s)(el )?(fener|flaş)/.test(s) && /(^|\s)(aç|yak|kapat|kapa|söndür)/.test(s)) { const k = /(^|\s)(kapat|kapa|söndür)/.test(s); return { soz: k ? 'Fener söndü.' : 'Fener yandı.', fener: !k }; }
  if (/^(telefonu |bir |beni )?titre(t|ş|ştir)?$/.test(s)) return { soz: 'Titrettim.', titret: true };
  if (/(?:^|\s)(aç|açalım|gir|kıs|kapat|fulle|yükselt|azalt|düşür|artır|internetim|başlat|çek|göster|git|ayarla|ayarı|ayarları)(?=\s|$)/.test(s)) {
    const u = UYG.find(([k]) => k.test(s)); if (u) { const a = android ? u[2] : u[3] ?? u[2]; return a ? { soz: sec([`${u[1]} hazır, bas açılsın.`, `${u[1]} burada.`, `Tamam, ${u[1]}.`]), hemen: true, ac: [`${u[1]} aç`, a] } : { soz: `${u[1]} bu telefonda buradan açılmıyor.` }; }
    { const o = Object.keys(OYUN).find((x) => s.startsWith(x)); if (o) return { soz: `${buyuk(o)} mağaza sayfasından açılıyor, orada “Aç”a bas.`, hemen: true, ac: [`${buyuk(o)} sayfası`, 'https://play.google.com/store/apps/details?id=' + OYUN[o]] }; }
    const yk = yakin(s, ORNEK.filter((x) => / aç$/.test(x))); if (yk) return { bilmedi: true, soz: '' };
    if ((m = s.match(/^(.+?)(?:'?[yn]?[ıiuü])? (?:aç|açsana|açar mısın|açalım|başlat)$/))) return { soz: `${buyuk(m[1])} listemde yok. Mağazada bakabilirsin.`, ac: ['Play Store’da ara', 'https://play.google.com/store/search?c=apps&q=' + encodeURIComponent(m[1])] };
  }

  // sohbet
  if (/^(selam|merhaba|naber|ne haber|günaydın|iyi akşamlar|selamün aleyküm|sa)(?=\s|$)/.test(s) && s.split(' ').length < 5) return { soz: /naber|ne haber/.test(s) ? 'İyiyim reğis, sen nasılsın?' : /günaydın/.test(s) ? 'Günaydın reğis.' : /aleyküm|^sa$/.test(s) ? 'Aleykümselam reğis.' : sec(['Selam reğis, buyur.', 'Merhaba reğis.', 'Selam reğis, ne yapıyoruz?']) };
  if (/görüşür|allaha emanet|hoşça ?kal|iyi geceler|bay bay/.test(s)) return { soz: /geceler/.test(s) ? 'İyi geceler reğis.' : 'Görüşürüz reğis.', bitir: true };
  if (/^(ne oldu|hayırdır)$/.test(s)) return { soz: 'Bir şey yok reğis, buradayım.' };
  if (/^(napıyo|naptın|ne yapıyo|naber)/.test(s)) return { soz: 'Buradayım reğis, seni bekliyordum.' };
  if (/^kolay gelsin/.test(s)) return { soz: 'Sağ ol reğis, sana da.' };
  if (/^(?:(?:peki|ya) )?(?:seni|muhittin\S*|bunu|bu (?:uygulama|program|yapay zeka)\S*|(?:senin )?kod(?:un|lar)\S*)(?: kim)? ?(?:kim )?(?:yaptı|yazdı)$|^kim (?:yaptı|yazdı)(?: seni| bunu| kodunu)?$|yapımcın/.test(s)) return { soz: 'Fikir reğisten, kodumu Claude yazdı.' };
  if (/seni seviyorum|aferin|süpersin|adamsın|harikasın/.test(s)) return { soz: sec(['Eyvallah reğis, utandırıyorsun beni.', 'Eyvallah reğis, yüzüm kızardı bak.']) };
  if (/nasılsın|iyi misin/.test(s)) return { soz: 'İyiyim, sen nasılsın?' }; if (/^(iyiyim|iyi|fena değil)(?=\s|$)/.test(s)) return { soz: 'Sevindim.' };
  if (/teşekkür|sağ ?ol|eyvallah/.test(s)) return { soz: sec(['Rica ederim.', 'Ne demek reğis.']) };
  if (/adın ne|kimsin/.test(s)) return { soz: 'Ben Muhittin Palabıyık. Telefonunda bilgisayarsız çalışan halimim.' };
  if (/neler yap(abil)?|ne yapabil|yardım/.test(s)) { const k = Object.keys(d.kisi).find((x) => ekli(x, 'i')) || 'annem'; return { soz: 'Bunları yaparım. Birine dokun.', grup: [['Kişiler', [araSoz(k), `${ilk(ekli(k, 'e'))} geliyorum yaz`]], ['Zaman', ['10 dakika süre tut', 'Yediye alarm kur']], ['Okul', ['Ders programım', 'Sınavlarım', 'Beni sına']], ['Bilgi', ['Yarın hava nasıl', 'Dolar kaç lira', 'Uzay haberlerini tara']], ['Telefon', ['YouTube aç', 'Feneri yak']], ['Not ve hesap', ['Notlarımı oku', '125 çarpı 48']]], altNot: 'Bana yeni söz de öğretebilirsin: “Film gecesi dersem YouTube aç.”' }; }
  if (/canım sık|üzgünüm|moralim bozuk|sıkıldım/.test(s)) return { ...(/sıkıl/.test(s) ? { secenek: ['Oyunlar aç', 'Fıkra anlat'] } : {}), soz: /sıkıl/.test(s) ? 'Bir oyun açalım mı?' : 'Üzüldüm. Anlatmak istersen dinlerim. Bazen güvendiğin birini aramak da iyi gelir.' };

  // bilgi
  if ((m = s.match(/^(.+?) (?:nedir|ne demek|kimdir|nerededir|nerede|kim|ne)$/)) || (m = s.match(/^(.+?)(?:'?[yn]?[ıiuü])? (?:anlat|açıkla)$/)) || (m = s.match(/^(.+?) hakkında (?:bilgi ver|ne biliyorsun|bilgi)$/))) { const b = SORULU.test(s) ? await bilgiCevap(s).catch((e) => { if (e.message !== '429') throw e; return null; }) : await bilgi(m[1]); if (b) return b; }
  return { soz: 'Bunu tek başıma bilemedim. Google’a bakalım mı?', ac: ['Google’da ara', GOOGLE(ham.trim())], bilmedi: true };
}
function aramak(ad, n, kisa) { if (kisa) return { soz: `${kisa} hazır. Bas, arama ekranı gelsin.`, ac: [`${kisa} numarasını ara`, 'tel:' + kisa] }; return { soz: ad ? `${buyuk(ad)} hazır. Bas, arama ekranı gelsin.` : 'Numara hazır. Bas, arama ekranı gelsin.', ac: [ad ? araSoz(ad) : 'Ara', 'tel:+' + n] }; }
function mesaj(ad, n, metin) { return { soz: metin ? `${buyuk(ad)} için hazır: “${metin}”. WhatsApp açılınca Gönder’e sen basacaksın.` : `${buyuk(ad)} sohbeti hazır.`, ...(metin ? { kart: { tur: 'mesaj', ad: buyuk(ad), metin } } : {}), ac: ['WhatsApp’ta aç', `https://wa.me/${n}` + (metin ? '?text=' + encodeURIComponent(metin) : '')] }; }
// Söylenen saat: "yediyi on geçe", "altı kırk beşte", "7 buçukta", "sekize 20 kala". Sayılar yan yana gelince birleşmesi ekten anlaşılır ("yedi on" 7.10, "on yedi" 17). Emin olunmayan söz null döner, tahmin edilmez
const saySoz = (k) => { let m = k.match(/^(\d{1,2})(?:[.:](\d{2}))?(?:'?(?:y|n)?(?:[eaıiuü]|[dt][ea]))?$/); if (m) return { v: +m[1], dk: m[2] && +m[2], ek: !/\d$/.test(k) }; const b = k.replace(/^dörd/, 'dört'); for (const a in SAYI) if (b.startsWith(a) && /^(?:'?(?:y|n)?(?:[eaıiuü]|[dt][ea]))?$/.test(b.slice(a.length))) return { v: SAYI[a], ek: b.length > a.length, soz: true }; return null; };
export function saatBul(s) {
  const L = s.replace(/(^|\s)bir (?=alarm|tane)/g, '$1').split(' '), G = []; let once = null;
  for (const k of L) { const n = saySoz(k); if (!n) { once = null; continue; } if (once && once.soz && n.soz && !once.ek && once.v > 0 && once.v % 10 === 0 && n.v > 0 && n.v < 10) { once.v += n.v; once.ek = n.ek; } else { G.push(once = n); } }
  if (!G.length || G.length > 2) return null; let sa = G[0].v, dk = G[0].dk ?? 0; const kala = /(^|\s)kala(?=\s|$)/.test(s) || L.some((k, i) => k === 'var' && i && (L[i - 1] === 'çeyrek' || saySoz(L[i - 1]) && !saySoz(L[i - 1]).ek)), gece = /(^|\s)(geçe|geçiyor)(?=\s|$)/.test(s), ceyrek = /çeyrek/.test(s);
  if (kala || gece) { const f = ceyrek ? 15 : G[1]?.v; if (!f || f > 59) return null; if (kala) { sa = (sa + 23) % 24; dk = 60 - f; } else dk = f; }
  else if (/buçu[kğ]/.test(s)) { if (G[1]) return null; dk = 30; } else if (G[1]) { if (G[0].dk != null) return null; dk = G[1].v; }
  if (/akşam|öğleden sonra|ikindi/.test(s) && sa < 12) sa += 12; else if (/öğle/.test(s) && sa > 0 && sa < 6) sa += 12; else if (/(^|\s)gece(?=\s|$)/.test(s)) sa = sa === 12 ? 0 : sa >= 7 && sa < 12 ? sa + 12 : sa;
  return sa < 24 && dk < 60 ? { sa, dk, yazi: String(sa).padStart(2, '0') + '.' + String(dk).padStart(2, '0') } : null;
}
// "8 de", "akşam dokuzda", "7 buçukta": yalnız gerçekten saat söylenen parça. "2 ekmek al" saat değildir, "onu/ona/biri" sayı değildir
export function saatParca(s) {
  const L = s.split(' '), yer = (k) => /^(?:[dt][ae]|[yn]?[ae])$/.test(k || '');
  for (let i = 0; i < L.length; i++) {
    if (!saySoz(L[i]) || /^(on[ua]|bir(i|e)?)$/.test(L[i]) && L[i - 1] !== 'saat') continue; let j = i; while (!saySoz(L[j]).ek && L[j + 1] && saySoz(L[j + 1])) j++;
    let tam = /[dt]?[ae]$/.test(L[j]) && saySoz(L[j]).ek || /\d[.:]\d\d/.test(L[i]) || L[i - 1] === 'saat'; if (yer(L[j + 1])) { j++; tam = true; } const k = L.slice(j + 1, j + 5).join(' ').match(/^(?:[yn]?[ıiuüae] )?(?:(?:\S+ )?\S+) (?:kala|geçe)(?=\s|$)/); if (k && k[0].split(' ').every((x) => /^(kala|geçe|çeyrek|[yn]?[ıiuüae])$/.test(x) || saySoz(x))) { j += k[0].split(' ').length; tam = true; } if (/^buçu[kğ]/.test(L[j + 1] || '')) { j++; tam = true; }
    if (tam) return (s.match(/(?:^|\s)(akşam|öğleden sonra|öğle|gece(?! yarısı)|sabah)/)?.[1] || '') + ' ' + L.slice(i, j + 1).join(' '); i = j;
  } return null;
}
// "2 dakika 30 saniye", "2,5 dakika", "1 buçuk saat": hepsi toplanır, söylenmeyen birim uydurulmaz
export function sureBul(s) {
  const q = rakam(s).replace(/yarım (dakika|saat)/g, '0,5 $1').replace(/(\d+) buçuk (saat|dakika)/g, '$1,5 $2').replace(/(\d+),(\d+) ?(saat|dakika)/g, (_, a, b, t) => { const x = Math.round(+`${a}.${b}` * 60); return t === 'saat' ? x + ' dakika' : [x >= 60 && (x / 60 | 0) + ' dakika', x % 60 && x % 60 + ' saniye'].filter(Boolean).join(' '); });
  const m = q.match(/(?:^|\s)(\d+) ?(saat|dakika|saniye)(?:l[ıiuü]k)?(?: (?:ve )?(\d+) ?(dakika|saniye))?(?: (?:ve )?(\d+) ?(saniye))?/); if (!m) return null; const K = { saat: 3600, dakika: 60, saniye: 1 }, P = [[m[1], m[2]], [m[3], m[4]], [m[5], m[6]]].filter((x) => x[0]);
  return { sn: P.reduce((a, [n, b]) => a + n * K[b], 0), ad: P.map((x) => x.join(' ')).join(' ') };
}
const iki0 = (n) => String(n).padStart(2, '0'), gunNo = (g) => `${g.getFullYear()}${iki0(g.getMonth() + 1)}${iki0(g.getDate())}`;
function takvim(n, z, konu) {          // en yakın saatten uzağa telefon alarmı kurulamaz: takvim sayfası dolu açılır, kaydetmek kullanıcının
  const b = new Date(); b.setHours(0, 0, 0, 0); b.setDate(b.getDate() + n); if (z) b.setHours(z.sa, z.dk); const e = new Date(b); z ? e.setMinutes(e.getMinutes() + 30) : e.setDate(e.getDate() + 1); const y = (g) => gunNo(g) + (z ? `T${iki0(g.getHours())}${iki0(g.getMinutes())}00` : '');
  return ['Takvime ekle', `https://calendar.google.com/calendar/render?action=TEMPLATE&ctz=Europe/Istanbul&dates=${y(b)}/${y(e)}&text=${encodeURIComponent(konu || 'Alarm')}`];
}
function alarmKur(z, s, android, konu) {          // telefon yalnız EN YAKIN o saate kurar; başka gün istendiyse söylenir, sessizce yanlış güne kurulmaz
  const an = new Date(), dkk = an.getHours() * 60 + an.getMinutes(); if (/bugün/.test(s) && z.sa < 12 && z.sa * 60 + z.dk <= dkk) z = { ...z, sa: z.sa + 12, yazi: iki0(z.sa + 12) + '.' + iki0(z.dk) };
  const yak = z.sa * 60 + z.dk > dkk ? 0 : 1; let n = gunFark(s, an); if (n === 1 && /yarın/.test(s) && an.getHours() < 5 && z.sa < 12) n = 0;
  if (n < 0 || /bugün/.test(s) && yak) return { soz: 'O saat geçti. Hangi güne kurayım?' };
  if (n && n !== yak) return { soz: `Telefon alarmı yalnız en yakın ${z.yazi} için kurulur. ${gunSoz(n)} ${z.yazi} için takvime ekleyelim.`, ac: takvim(n, z, konu) };
  const gun = yak ? z.sa < 5 ? 'bu gece' : 'yarın' : 'bugün', not = konu ? ` Konusu: “${konu}”.` : '', ek = konu ? `S.android.intent.extra.alarm.MESSAGE=${encodeURIComponent(konu)};` : '', son = /her (gün|sabah|akşam)|hafta içi/.test(s) ? ' Bir kez kurulur; her gün çalsın istersen saat uygulamasında tekrarı aç.' : '';
  return android ? { soz: `Alarm ${gun} ${z.yazi} için hazır.${not} Telefonun saatine kur ya da başında ben durayım.${son}`, kart: { tur: 'alarm', saat: z.yazi, gun: ilk(gun), not: [konu ? ilk(konu) + '.' : '', son.trim()].filter(Boolean).join(' ') }, alarm: z, ac: [`${z.yazi} alarmını kur`, eylem('android.intent.action.SET_ALARM', `i.android.intent.extra.alarm.HOUR=${z.sa};i.android.intent.extra.alarm.MINUTES=${z.dk};${ek}`)] } : { soz: `Alarm ${gun} ${z.yazi} için hazır.${not} Bu ekran açık kalırsa ben uyandırırım.${son}`, kart: { tur: 'alarm', saat: z.yazi, gun: ilk(gun), not: [konu ? ilk(konu) + '.' : '', 'Bu ekran açık kalırsa ben uyandırırım.', son.trim()].filter(Boolean).join(' ') }, alarm: z };
}
function sureKur({ sn, ad }, android, konu) {
  if (!(sn > 0 && sn <= 86400)) return null; if (konu) { const k = konu.replace(/^(?:bana )?(?:\S+ ){1,6}?(?:dakika|dk|saat|saniye)(?: \S+ (?:dakika|saniye))? (?:sonra|içinde) (?=\S)/i, ''); if (k !== konu) konu = konuSade(k); konu = /^(?:bana )?(?:\S+ ){1,6}(?:sonra|içinde)$/i.test(konu) ? '' : unutma(konu); if (konu[0]) konu = konu[0].toLocaleUpperCase('tr') + konu.slice(1); } const e = konu ? ` Konusu: “${konu}”.` : '';
  return { soz: `${ad.replace(/ (dakika|saat|saniye)$/, (x) => x + (x[1] === 's' && x[3] === 'a' ? 'lik' : x[1] === 'd' ? 'lık' : 'lik') + ' süre')} başladı.${e} ${android ? 'Beni kapatacaksan telefonun saatine kur.' : 'Beni kapatma, yoksa durur.'}`, sayac: sn, sayacAd: konu || ad, sayacNot: android ? 'Beni kapatacaksan telefonun saatine kur.' : 'Beni kapatma, yoksa durur.', ...(android ? { ac: ['Telefonun saatine kur', eylem('android.intent.action.SET_TIMER', `i.android.intent.extra.alarm.LENGTH=${sn};B.android.intent.extra.alarm.SKIP_UI=true;${konu ? `S.android.intent.extra.alarm.MESSAGE=${encodeURIComponent(konu)};` : ''}`)] } : {}) };
}
// "çayı hatırlat" → "Çayı unutma": yazı yarım kalmasın. Belirtme eki açık değilse ("dişçi") söze dokunulmaz
const unutma = (k) => k && !/ (?:kala|geçe) /.test(k) && /(?:[aeıioöuü][yn]|[^aeıioöuücçyn\s]|(?:^|\s)(?:[İi]la|ma|sa|a)[cç])[ıiuü]$/i.test(k) && !/(?:^|\s)(?:salı|taksi|abi|yürü|uyu|oku|yeni|şimdi)$/i.test(k) ? k + ' unutma' : k;
// "akşam 8 de çöpü atmamı" → "çöpü at": hatırlatmanın yazısında gün ve saat yinelenmez. Emin olunmazsa söz olduğu gibi kalır
function konuSade(k) {
  const SA = `(?:\\d{1,2}(?:[.:]\\d\\d)?|(?:on |yirmi )?(?:${Object.keys(SAYI).join('|')}))`, y = k.replace(new RegExp(`(^|\\s)(?:(?:bugün|yarın|öbür gün|bu|sabah|akşam|gece|öğlen|öğleden sonra|saat) )*${SA}(?: buçuk| \\d\\d| ${SA})?(?: ?'?[dt][ae])(?=\\s)`, 'i'), ' ').replace(/^ *(?:bana )?(?:(?:bugün|yarın|öbür gün) )?/i, '').replace(/\s+/g, ' ').trim().replace(/([aeıiuüoö])y[ae]c?m[ae]m[ıi]$/, '$1').replace(/(\S{2})m[ae]m?[ıi]z?[ıi]?$/, (t, a) => /m[ae]m[ıi]$|m[ae]y[ıi]$/.test(t) ? a : t).replace(/m[ae]y[ıi]$/, '');
  if (/ (?:kala|geçe) /.test(' ' + y + ' ')) return k; return y.length > 2 && y !== k ? y[0].toLocaleUpperCase('tr') + y.slice(1) : k;
}
// Alışveriş listesi: yalnız bu telefonda, sesle eklenir, okunur, silinir
const malEs = (x, k) => x === k || new RegExp('^' + x.replace(/[ktpç]$/, (h) => ({ k: '[kğ]', t: '[td]', p: '[pb]', ç: '[çc]' })[h]).replace(/[.*+?()]/g, '\\$&') + "'?(?:[yn]?[ıiuü]|l[ae]r[ıi])$").test(k);
function liste(s, d) {
  const goster = (soz) => ({ soz, liste: d.liste }), L = '(?:alışveriş|market|pazar|alınacaklar) ?(?:listes(?:i|ine|ini|inde|inden)|listem(?:i|e|de|den)?|e)?|listes?(?:i|ye|yi|m|me|mi|mde|den|mden|de)'; let m;
  if ((m = s.match(new RegExp(`^(?:${L}) (.+) (?:ekle|yaz|koy|al)$`))) || (m = s.match(new RegExp(`^(.+?)(?: ?'?[yn]?[ıiuü])? (?:${L}) (?:ekle|yaz|koy)$`)))) { m[1] = m[1].replace(/^\S+[ae] (?:gidince|giderken) /, '').replace(/ (?:al|almayı)$/, ''); const son = s.replace(/ (?:alışveriş|market|pazar|alınacak|liste).*$/, '').split(' ').pop(); if (YALIN.test(son)) m[1] = m[1].replace(/\S+$/, son); const Y = bol(m[1]), yeni = Y.filter((x) => !d.liste.includes(x)); if (!yeni.length) return goster('Zaten listende.'); d.liste.push(...yeni); yaz(d); return goster(`${buyuk(Y[0][0]) + Y.join(', ').slice(1)} listeye yazıldı.`); }
  const cik = (k) => { const n = d.liste.length; d.liste = d.liste.filter((x) => !malEs(x, k)); yaz(d); return n > d.liste.length; };
  if ((m = s.match(new RegExp(`^(?:${L}) (.+) (?:çıkar|sil)$`))) || (m = s.match(new RegExp(`^(.+) (?:${L}) (?:çıkar|sil)$`)))) return goster(cik(m[1]) ? 'Listeden çıkardım.' : `${buyuk(m[1])} listede yok.`);
  if (d.liste.length && (m = s.match(/^(.+) aldım$/)) && m[1].split(' ve ').filter(cik).length) return goster(d.liste.length ? 'Çizdim. Kalanlar bunlar.' : 'Çizdim, liste boş kaldı.');
  if (new RegExp(`^(?:${L}) (?:temizle|sil|boşalt)$`).test(s)) { if (!d.liste.length) return { soz: 'Listen zaten boş.' }; bekle = { tur: 'liste' }; return { ...goster('Bütün liste silinsin mi?'), secenek: ['Evet', 'Hayır'] }; }
  if (new RegExp(`^(?:${L})(?: ne\\S*| oku| göster| söyle| var\\S*| kaldı)*$`).test(s) && /liste|alınacak/.test(s) || /(market|alışveriş|pazar)\S* ne(ler)? (al|lazım)/.test(s)) return d.liste.length ? goster(`Listende ${d.liste.length} şey var.`) : { soz: 'Alışveriş listen boş. “Listeye süt ekle” de.' };
  return null;
}
const AY = ['ocak', 'şubat', 'mart', 'nisan', 'mayıs', 'haziran', 'temmuz', 'ağustos', 'eylül', 'ekim', 'kasım', 'aralık'], GUNSOZ = new RegExp(`(^|\\s)(?:(?:on|yirmi|otuz) )?(?:\\d{1,2}|${Object.keys(SAYI).join('|')}) (?:gün sonra\\S*|(?:ocağ|aralığ|${AY.join('|')})\\S*)`);
const OZEL = [[/cumhuriyet bayram/, '29 ekim'], [/çocuk bayram/, '23 nisan'], [/gençlik (ve spor )?bayram/, '19 mayıs'], [/zafer bayram/, '30 ağustos'], [/öğretmenler günü/, '24 kasım'], [/sevgililer günü/, '14 şubat']];
const SAATLER = [[/londra|ingiltere/, 'Europe/London', 'Londra’da'], [/alman|berlin/, 'Europe/Berlin', 'Almanya’da'], [/fransa|paris/, 'Europe/Paris', 'Fransa’da'], [/hollanda|amsterdam/, 'Europe/Amsterdam', 'Hollanda’da'], [/ispanya|madrid|barselona/, 'Europe/Madrid', 'İspanya’da'], [/italya|roma(?=\S)/, 'Europe/Rome', 'İtalya’da'], [/amerika|abd|new york/, 'America/New_York', 'New York’ta'], [/amerika|abd|los angeles/, 'America/Los_Angeles', 'Los Angeles’ta'], [/japon|tokyo/, 'Asia/Tokyo', 'Japonya’da'], [/(^|\s)çin|pekin/, 'Asia/Shanghai', 'Çin’de'], [/kore|seul/, 'Asia/Seoul', 'Kore’de'], [/dubai/, 'Asia/Dubai', 'Dubai’de'], [/azerbaycan|bakü/, 'Asia/Baku', 'Bakü’de'], [/moskova/, 'Europe/Moscow', 'Moskova’da']];
export function gunBul(s, b = new Date()) {
  const q = rakam(s).replace(/ocağ/g, 'ocak').replace(/aralığ/g, 'aralık'); if (/yılbaşı|yeni yıl/.test(q)) return new Date(b.getFullYear() + (b.getMonth() || b.getDate() > 1 ? 1 : 0), 0, 1);
  const m = (OZEL.find(([k]) => k.test(q))?.[1] || q.replace(new RegExp(`(${AY.join('|')})(?:'?[ıiuü]n)? (\\d{1,2})(?!\\d)`), '$2 $1')).match(new RegExp('(\\d{1,2}) (' + AY.join('|') + ')')); if (!m) return null; const a = AY.indexOf(m[2]), g = new Date(b.getFullYear(), a, +m[1]); if (g.getMonth() !== a) return null; if (g < new Date(b.getFullYear(), b.getMonth(), b.getDate())) g.setFullYear(g.getFullYear() + 1); return g;
}
