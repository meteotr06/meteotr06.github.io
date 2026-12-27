// Telefonda tek başına çalışan Muhittin'in beyni: kurallar ve hesap. Ağ yalnız hava, kur ve ansiklopedi için kullanılır. Kişiler, notlar ve düzeltmeler yalnız bu telefonda durur.
export const kucuk = (s) => s.toLocaleLowerCase('tr').replace(/[’'`´]/g, "'").replace(/[.!?,;:…]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim();
const DEPO = 'muhittin-telefon', BOS = { kisi: {}, not: [], ders: {}, sehir: null, sayac: { tam: 0, bilmedi: 0 } };
export function depo() { try { return { ...structuredClone(BOS), ...JSON.parse(localStorage.getItem(DEPO) || '{}') }; } catch { return structuredClone(BOS); } }
export function yaz(d) { try { localStorage.setItem(DEPO, JSON.stringify(d)); return true; } catch { return false; } }

const paket = (p, web) => `intent://#Intent;action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;package=${p};${web ? 'S.browser_fallback_url=' + encodeURIComponent(web) + ';' : ''}end`;
const eylem = (a, ek = '') => `intent:#Intent;action=${a};${ek}end`;
// ad kalıbı, görünen ad, Android adresi, düz site adresi
export const UYG = [
  [/whats ?app|vatsap|watsap|wp\b/, 'WhatsApp', 'https://wa.me/', 'https://wa.me/'],
  [/youtube müzik|yt music/, 'YouTube Müzik', 'https://music.youtube.com/', 'https://music.youtube.com/'],
  [/you ?tube|yutub|yutup/, 'YouTube', 'https://www.youtube.com/', 'https://www.youtube.com/'],
  [/insta(gram)?\b/, 'Instagram', 'https://www.instagram.com/', 'https://www.instagram.com/'],
  [/tik ?tok/, 'TikTok', 'https://www.tiktok.com/', 'https://www.tiktok.com/'],
  [/spoti(fy|fay)|spotifay/, 'Spotify', 'https://open.spotify.com/', 'https://open.spotify.com/'],
  [/discord|diskort/, 'Discord', 'https://discord.com/app', 'https://discord.com/app'],
  [/telegram/, 'Telegram', paket('org.telegram.messenger', 'https://web.telegram.org/'), 'https://web.telegram.org/'],
  [/harita|maps/, 'Haritalar', 'https://www.google.com/maps', 'https://www.google.com/maps'],
  [/g ?mail|e-?posta|mailler/, 'Gmail', paket('com.google.android.gm', 'https://mail.google.com/'), 'https://mail.google.com/'],
  [/play store|oyun mağazası/, 'Play Store', 'https://play.google.com/store', 'https://play.google.com/store'],
  [/eba\b/, 'EBA', 'https://www.eba.gov.tr/', 'https://www.eba.gov.tr/'],
  [/e-?okul/, 'e-Okul', 'https://eokulyd.meb.gov.tr/', 'https://eokulyd.meb.gov.tr/'],
  [/kamera/, 'Kamera', eylem('android.media.action.STILL_IMAGE_CAMERA'), ''],
  [/kablosuz|wi-?fi|vay ?fay|internet ayar/, 'Wi-Fi ayarı', eylem('android.settings.WIFI_SETTINGS'), ''],
  [/bluetooth|bulutut/, 'Bluetooth ayarı', eylem('android.settings.BLUETOOTH_SETTINGS'), ''],
  [/ses ayar|(sesi|zili) (aç|kıs|kapat)/, 'Ses ayarı', eylem('android.settings.SOUND_SETTINGS'), ''],
  [/ekran ayar|parlaklık/, 'Ekran ayarı', eylem('android.settings.DISPLAY_SETTINGS'), ''],
  [/pil|şarj/, 'Pil ayarı', eylem('android.intent.action.POWER_USAGE_SUMMARY'), ''],
  [/ayarlar/, 'Ayarlar', eylem('android.settings.SETTINGS'), ''],
  [/dünya ligi|futbol oyunu/, 'Dünya Ligi', '/dunya-ligi/', '/dunya-ligi/'],
  [/gök ?kubbe|uçak oyunu/, 'GÖKKUBBE', '/gokkubbe/', '/gokkubbe/'],
  [/dilimizin zenginlikleri|kelime avı|türkçe oyun/, 'Dilimizin Zenginlikleri', '/kelime-avi/', '/kelime-avi/'],
  [/hesap (makinesi|araçları)/, 'Hesap Araçları', '/hesap/', '/hesap/'],
  [/hava durumu uygulama/, 'Hava Durumu', '/mobil/', '/mobil/'],
  [/repertuar|akor/, 'Repertuar', '/repertuar/', '/repertuar/'],
  [/oyunlar(ımız|ı)?\b/, 'Oyunlar', '/oyunlar/', '/oyunlar/'],
];

const SAYI = { sıfır: 0, bir: 1, iki: 2, üç: 3, dört: 4, beş: 5, altı: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10, yirmi: 20, otuz: 30, kırk: 40, elli: 50, altmış: 60, yetmiş: 70, seksen: 80, doksan: 90 };
export function rakam(s) {          // "yirmi beş" -> 25, "iki yüz on" -> 210
  const L = s.split(' '), c = []; let top = null, bin = 0;
  const bos = () => { if (top !== null) { c.push(String(bin + top)); top = null; bin = 0; } };
  for (const k of L) {
    if (k in SAYI) top = (top ?? 0) + SAYI[k];
    else if (k === 'yüz') top = top ? Math.floor(top / 100) * 100 + (top % 100 || 1) * 100 : 100;
    else if (k === 'bin') { bin = (top || 1) * 1000; top = 0; }
    else { bos(); c.push(k); }
  } bos(); return c.join(' ');
}
export const sayiYaz = (n) => (Number.isFinite(n) ? new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 6 }).format(Number(n.toPrecision(12))) : null);

export function hesap(s) {          // eval yok: küçük çözümleyici. null = hesap değil, NaN = sıfıra bölme
  let y = rakam(s).replace(/(\d)\.(?=\d{3}(?:\D|$))/g, '$1').replace(/(\d),(\d)/g, '$1.$2');
  let m = y.match(/(?:yüzde|%) ?(\d+(?:\.\d+)?)/); const t = y.match(/(\d+(?:\.\d+)?) ?(?:'?[nysdt]?[iıuüae]n?|lira(?:nın)?|tl(?:'?nin)?)? *(?:sayısının )?(?:yüzde|%)/);
  if (m && t) return +t[1] * +m[1] / 100;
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
const AGYOK = 'Şu an internete ulaşamadım. Bağlantına bakıp bir daha söyle.';

async function hava(s) {
  const d = depo(), m = s.match(/([a-zçğıöşüâ]+)(?:'?[dt][ea])(?:ki)? (?:yarın |bugün )?hava/); let sehir = m && !/^(bugün|şu|ora|bura|dışarı)/.test(m[1]) ? m[1] : d.sehir;
  if (!sehir) return { soz: 'Hangi şehirdesin? Söylersen aklımda tutarım.', bekle: 'sehir' };
  const g = (await al('https://geocoding-api.open-meteo.com/v1/search?count=1&language=tr&countryCode=TR&name=' + encodeURIComponent(sehir))).results?.[0];
  if (!g) return { soz: `${sehir} diye bir yer bulamadım. Şehri bir daha söyler misin?`, bekle: 'sehir' };
  if (!d.sehir) { d.sehir = g.name; yaz(d); }
  const h = await al(`https://api.open-meteo.com/v1/forecast?latitude=${g.latitude}&longitude=${g.longitude}&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=2`);
  const i = /yarın/.test(s) ? 1 : 0, D = h.daily, R = Math.round, ad = HAVA[i ? D.weather_code[1] : h.current.weather_code] || 'değişken', y = D.precipitation_probability_max[i];
  return { soz: i ? `${g.name} yarın ${ad}. En yüksek ${R(D.temperature_2m_max[1])}, en düşük ${R(D.temperature_2m_min[1])} derece. Yağış ihtimali yüzde ${y}.` : `${g.name} şu an ${R(h.current.temperature_2m)} derece ve ${ad}. Bugün en yüksek ${R(D.temperature_2m_max[0])}, en düşük ${R(D.temperature_2m_min[0])}. Yağış ihtimali yüzde ${y}.`, kaynak: 'open-meteo.com' };
}
async function kur(s) {
  const k = /euro|avro/.test(s) ? ['EUR', 'Euro'] : /sterlin/.test(s) ? ['GBP', 'Sterlin'] : ['USD', 'Dolar'], o = await al(`https://api.frankfurter.dev/v1/latest?base=${k[0]}&symbols=TRY`);
  return { soz: `${k[1]} ${sayiYaz(Math.round(o.rates.TRY * 100) / 100)} lira. ${tarih(new Date(o.date + 'T12:00')).replace(/ \d{4}/, '')} günkü resmî kur.`, kaynak: 'frankfurter.dev (Avrupa Merkez Bankası)' };
}
async function bilgi(k) {
  const a = await al('https://tr.wikipedia.org/w/api.php?action=query&list=search&srlimit=1&format=json&origin=*&srsearch=' + encodeURIComponent(k)), b = a.query?.search?.[0]?.title; if (!b) return null;
  const o = await al('https://tr.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(b)); if (!o.extract || o.type === 'disambiguation') return null;
  const c = o.extract.match(/[^.!?]+(?:[.!?](?!\s|$)[^.!?]*)*[.!?]?/g) || [o.extract]; let y = ''; for (const p of c) { if (y && (y + p).length > 260) break; y += p; } return { soz: y.trim(), kaynak: 'Vikipedi: ' + b, ac: ['Devamını oku', o.content_urls?.mobile?.page || o.content_urls?.desktop?.page] };
}

const numara = (s) => { const r = s.replace(/\D/g, ''); return r.length === 10 && r[0] === '5' ? '90' + r : r.length === 11 && r.startsWith('05') ? '9' + r : r.length === 12 && r.startsWith('90') ? r : null; };
const EK = "(?:'?(?:y|n)?[ıiuüae])";
export function kisiBul(ad, K) { const a = kucuk(ad).replace(/'.*$/, ''); return Object.keys(K).find((k) => k === a) || Object.keys(K).filter((k) => k.length > 2).sort((x, y) => y.length - x.length).find((k) => a.startsWith(k) && a.length - k.length < 4) || null; }
const sec = (L) => L[Math.floor(Math.random() * L.length)], buyuk = (a) => a.replace(/(^|\s)(\S)/g, (_, b, h) => b + h.toLocaleUpperCase('tr'));

let bekle = null;
export const sifirla = () => { bekle = null; };
// Döner: { soz, ac: [düğme yazısı, adres], kaynak, sayac: sn, ad }. Adres kendiliğinden AÇILMAZ; düğmeye kullanıcı basar (arama ve gönderme son dokunuşu hep onundur).
export async function sor(ham, android = true) {
  const d = depo(), r = await coz(ham, android, d).catch(() => ({ soz: AGYOK })), y = depo(); y.sayac[r.bilmedi ? 'bilmedi' : 'tam']++; yaz(y); return r;
}
async function coz(ham, android, d) {
  let s = kucuk(ham), m; const once = bekle; bekle = null; if (!s) return { soz: 'Buyur.' };
  if (/^(boş ?ver|vazgeç|iptal|yok bir şey)$/.test(s)) return { soz: 'Tamam.' };
  if (d.ders[s]) s = kucuk(d.ders[s]);
  if (once?.tur === 'sehir' && !/hava|kaç|(?:^|\s)aç(?=\s|$)/.test(s) && s.split(' ').length < 4) { d.sehir = null; yaz(d); const r = await hava(s.replace(/'?[dt][ea](yim|yız)?$/, '') + "'de hava"); if (r.bekle) bekle = { tur: 'sehir' }; return r; }
  if (once?.tur === 'numara') { const n = numara(rakam(s)); if (n) { d.kisi[once.ad] = n; yaz(d); return { ...(once.is === 'ara' ? aramak(once.ad, n) : mesaj(once.ad, n, once.metin, android)) }; } }
  if (once?.tur === 'not' ) { d.not.push({ y: ham.trim(), z: Date.now() }); yaz(d); return { soz: 'Yazdım.' }; }

  // öğretme ve düzeltme
  if ((m = s.match(/^(.+?) (?:dersem|dediğimde|deyince) (.+?)(?: (?:yap|demek istiyorum|anla))?$/))) { d.ders[m[1]] = m[2]; yaz(d); return { soz: `Tamam, “${m[1]}” deyince “${m[2]}” yapacağım.` }; }
  if (/^öğrettiklerimi (unut|sil)/.test(s)) { d.ders = {}; yaz(d); return { soz: 'Öğrettiklerini unuttum.' }; }

  // kişi, arama, mesaj
  if ((m = s.match(/^(.+?)(?:'?[ıiuün]*n)? (?:numarası|telefonu)(?:nı)? (?:kaydet )?([+\d][\d ()+-]{8,})/)) || (m = s.match(/^([a-zçğıöşü ]+?)(?:'?[ıiuüy]+)? kaydet ([+\d][\d ()+-]{8,})/))) {
    const n = numara(m[2]), ad = m[1].trim(); if (!n) return { soz: 'Numara eksik ya da fazla geldi. Beş ile başlayan on haneyi söyle.' }; d.kisi[ad] = n; yaz(d); return { soz: `${buyuk(ad)} kaydedildi. Artık “${buyuk(ad)} ara” diyebilirsin.` };
  }
  if ((m = s.match(/^(.+?) (?:numarasını|kişisini) (?:unut|sil)$/))) { const k = kisiBul(m[1], d.kisi); if (!k) return { soz: 'Bende böyle bir kişi yok.' }; delete d.kisi[k]; yaz(d); return { soz: `${buyuk(k)} silindi.` }; }
  if ((m = s.match(/^(?:telefonla )?(.+?) (?:telefonla )?ara(?:r mısın|sana|yalım)?$/)) && !/google|internette|youtube|you tube/.test(s)) {
    const n = numara(rakam(m[1])); if (n) return aramak('', n); const k = kisiBul(m[1], d.kisi); if (k) return aramak(k, d.kisi[k]);
    const ad = m[1].replace(new RegExp(EK + '$'), '').replace(/'$/, ''); bekle = { tur: 'numara', ad, is: 'ara' }; return { soz: `${buyuk(ad)} kayıtlı değil. Numarasını söyle, bir kere yeter.` };
  }
  if ((m = s.match(/^(?:whats ?app'?(?:tan|dan|ta) )?(.+?)(?:'?[yn]?[ae])? (?:whats ?app'?(?:tan|dan|ta) )?(?:mesaj )?(?:mesaj at|yaz|mesaj gönder|mesaj yaz|de ki|söyle)(?: ki)?(?: (.+))?$/)) && !/^(bana|not|şunu|bunu)\b/.test(s)) {
    let ad = m[1], metin = m[2] || ''; const L = ad.split(' '); let k = kisiBul(L[0], d.kisi); if (k && L.length > 1 && !metin) metin = L.slice(1).join(' '); if (!k) k = kisiBul(ad, d.kisi);
    if (metin) { const i = kucuk(ham).indexOf(metin); if (i >= 0) metin = ham.trim().slice(i).replace(/\s*(mesaj at|yaz|gönder)[.!]*$/i, '') || metin; }
    if (k) return mesaj(k, d.kisi[k], metin, android); if (L.length <= 2) { bekle = { tur: 'numara', ad: L[0], is: 'mesaj', metin }; return { soz: `${buyuk(L[0])} kayıtlı değil. Numarasını söyle, bir kere yeter.` }; }
  }
  if (/kimler kayıtlı|kişilerim/.test(s)) { const K = Object.keys(d.kisi).map(buyuk); return { soz: K.length ? 'Kayıtlı olanlar: ' + K.join(', ') + '.' : 'Henüz kimse kayıtlı değil. “Annem’in numarası 5…” diye söyle.' }; }

  // not
  if ((m = s.match(/^(?:not al|not et|şunu not et|aklında tut|bunu unutma)(?: (.+))?$/))) { if (!m[1]) { bekle = { tur: 'not' }; return { soz: 'Söyle, yazıyorum.' }; } const i = kucuk(ham).indexOf(m[1]); d.not.push({ y: ham.trim().slice(Math.max(0, i)), z: Date.now() }); yaz(d); return { soz: 'Yazdım.' }; }
  if (/notlarım|notları (oku|göster)|ne not/.test(s) && !/sil|temizle/.test(s)) return { soz: d.not.length ? `${d.not.length} notun var.` : 'Hiç notun yok.', liste: d.not.slice(-8).map((n) => n.y) };
  if (/son notu sil/.test(s)) { const n = d.not.pop(); yaz(d); return { soz: n ? 'Son not silindi.' : 'Hiç notun yok.' }; }

  // süre ve alarm
  const q = rakam(s);
  if ((m = q.match(/(\d+) ?(saniye|dakika|saat)(?: ?(\d+) ?dakika)?(?:lık|lik|luk|lük)?.*(?:sayaç|geri say|süre tut|haber ver|hatırlat|say\b|kur\b)/)) && !/alarm/.test(q)) { const sn = +m[1] * { saniye: 1, dakika: 60, saat: 3600 }[m[2]] + (+(m[3] || 0)) * 60; if (sn > 0 && sn <= 86400) { const r = { soz: `${m[1]} ${m[2]}${m[3] ? ' ' + m[3] + ' dakika' : ''} başladı.` }; return android ? { soz: 'Süre hazır. Bas, telefonun saati kursun.', ac: ['Süreyi başlat', `intent:#Intent;action=android.intent.action.SET_TIMER;i.android.intent.extra.alarm.LENGTH=${sn};B.android.intent.extra.alarm.SKIP_UI=true;end`] } : { ...r, sayac: sn }; } }
  if (/alarm|uyandır/.test(s)) {
    const q = rakam(s.split(' ').map((k) => SAATE[k.replace(/'?(?:y[ea]|[ea]|de|da|te|ta)$/, (x) => (k in SAATE ? x : ''))] || SAATE[k] || k.replace(/^(bir|iki|üç|dört|beş|altı|yedi|sekiz|dokuz|on)[dt][ea]$/, '$1')).join(' '));
    if ((m = q.match(/(?:saat )?(\d{1,2})(?:[.: ](\d{2})|( buçu[kğ]\w*))?/))) { let sa = +m[1], dk = m[3] ? 30 : +(m[2] || 0); if (/akşam|öğleden sonra/.test(q) && sa < 12) sa += 12; if (sa < 24 && dk < 60) { const z = String(sa).padStart(2, '0') + '.' + String(dk).padStart(2, '0'); return android ? { soz: `Alarm ${z} için hazır. Bas, kurulsun.`, ac: [`${z} alarmını kur`, `intent:#Intent;action=android.intent.action.SET_ALARM;i.android.intent.extra.alarm.HOUR=${sa};i.android.intent.extra.alarm.MINUTES=${dk};end`] } : { soz: 'Bu telefonda alarmı buradan kuramıyorum, saat uygulamasından kurman gerekiyor.' }; } }
    return { soz: 'Saat kaça kurayım? “Yediye alarm kur” gibi söyle.' };
  }

  // hesap
  const h = hesap(s); if (h !== null) return { soz: Number.isNaN(h) ? 'Sıfıra bölünmez, bunun cevabı yok.' : `${sayiYaz(h)} eder.` };

  // zaman
  if (/saat kaç|saati söyle/.test(s)) return { soz: `Saat ${saatYaz(new Date())}.` };
  if ((m = s.match(/^(.+?)(?:'?[yn]?[ae])? kaç gün (?:kaldı|var)/))) { const g = gunBul(m[1]); if (g) { const n = Math.round((g - new Date(new Date().setHours(0, 0, 0, 0))) / 864e5); return { soz: n === 0 ? 'O gün bugün.' : `${n} gün kaldı.` }; } }
  if (/bugün (günlerden )?ne(yin)?\b|bugün hangi gün|ayın kaçı|tarih ne|günlerden ne/.test(s)) return { soz: `Bugün ${tarih(new Date())}.` };
  if (/yarın (günlerden )?ne\b|yarın hangi gün/.test(s)) return { soz: `Yarın ${GUN[(new Date().getDay() + 1) % 7]}.` };

  if (/\bhava\b|yağmur (var|yağ)|kar yağ|şemsiye/.test(s) && !/hava durumu uygulama/.test(s)) { const r = await hava(s); if (r.bekle) bekle = { tur: 'sehir' }; return r; }
  if (/(dolar|euro|avro|sterlin).*(kaç|ne kadar|kur)|kaç.*(dolar|euro|avro)$/.test(s)) return kur(s);

  // arama, video, şarkı, yol
  if ((m = s.match(/^(?:youtube'?da|you tube'?da|youtube'?dan) (.+?)(?: (?:ara|aç|bul|çal|izle|oynat))?$/)) || (m = s.match(/^(.+?) (?:videosu|şarkısı|şarkısını|videosunu|klibi|klibini)(?:nı)? (?:aç|çal|oynat|bul|izle)$/)) || (m = s.match(/^(.+?) (?:çal|oynat)$/))) return { soz: `${buyuk(m[1])} hazır, bas açılsın.`, ac: ['YouTube’da aç', 'https://www.youtube.com/results?search_query=' + encodeURIComponent(m[1])] };
  if ((m = s.match(/^(.+?)(?:'?[yn]?[ae])? (?:nasıl giderim|yol tarifi|yol tarif et|nasıl gidilir|götür beni)$/))) return { soz: `${buyuk(m[1])} için yol hazır.`, ac: ['Yolu göster', 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(m[1])] };
  if ((m = s.match(/^(?:google'?da|internette) (.+?)(?: (?:ara|bul|araştır))?$/)) || (m = s.match(/^(.+?)(?:'?[yn]?[ıiuü])? (?:araştır|google'?da ara|internette ara)$/))) { const b = await bilgi(m[1]).catch(() => null), u = 'https://www.google.com/search?q=' + encodeURIComponent(m[1]); return b ? { ...b, ac: ['Google’da ara', u] } : { soz: 'Aramayı hazırladım, bas açılsın.', ac: ['Google’da ara', u] }; }

  // uygulama ve ayar
  if (/(?:^|\s)(aç|açsana|açar mısın|açalım|gir|kıs|kapat|başlat)(?=\s|$)/.test(s)) {
    if (/(el feneri|feneri|flaş)/.test(s)) return { soz: 'Feneri buradan açamıyorum. Ekranı yukarıdan aşağı çekince fener düğmesi çıkar.' };
    const u = UYG.find(([k]) => k.test(s)); if (u) { const a = android ? u[2] : u[3]; return a ? { soz: sec([`${u[1]} hazır, bas açılsın.`, `${u[1]} burada.`, `Tamam, ${u[1]}.`]), ac: [`${u[1]} aç`, a] } : { soz: `${u[1]} bu telefonda buradan açılmıyor.` }; }
    if ((m = s.match(/^(.+?)(?:'?[yn]?[ıiuü])? (?:aç|açsana|açar mısın|açalım|başlat)$/))) return { soz: `${buyuk(m[1])} listemde yok. Mağazada bakabilirsin.`, ac: ['Play Store’da ara', 'https://play.google.com/store/search?c=apps&q=' + encodeURIComponent(m[1])] };
  }

  // sohbet
  if (/^(selam|merhaba|naber|ne haber|günaydın|iyi akşamlar|selamün aleyküm|sa)\b/.test(s) && s.split(' ').length < 5) return { soz: /naber|ne haber/.test(s) ? 'İyiyim reğis, sen nasılsın?' : /günaydın/.test(s) ? 'Günaydın reğis.' : /aleyküm|^sa$/.test(s) ? 'Aleykümselam reğis.' : sec(['Selam reğis, buyur.', 'Merhaba reğis.', 'Selam reğis, ne yapıyoruz?']) };
  if (/nasılsın|iyi misin/.test(s)) return { soz: 'İyiyim, sen nasılsın?' }; if (/^(iyiyim|iyi|fena değil)\b/.test(s)) return { soz: 'Sevindim.' };
  if (/teşekkür|sağ ?ol|eyvallah/.test(s)) return { soz: sec(['Rica ederim.', 'Ne demek reğis.']) }; if (/görüşürüz|hoşça ?kal|iyi geceler/.test(s)) return { soz: 'Görüşürüz reğis.', bitir: true };
  if (/adın ne|kimsin/.test(s)) return { soz: 'Ben Muhittin Palabıyık. Telefonunda bilgisayarsız çalışan halimim.' };
  if (/neler yap(abil)?|ne yapabil|yardım/.test(s)) return { soz: 'Bunları yaparım.', liste: ['“Annem ara” · “Ahmet’e geliyorum yaz”', '“Yediye alarm kur” · “On dakika süre tut”', '“YouTube aç” · “Wi-Fi ayarını aç”', '“Yarın hava nasıl” · “Dolar kaç lira”', '“125 çarpı 48” · “200’ün yüzde 15’i”', '“Not al …” · “Notlarımı oku”', '“Kara delik nedir”', '“Film gecesi dersem YouTube aç”'] };
  if (/canım sıkkın|üzgünüm|moralim bozuk|canım sıkıldı|sıkıldım/.test(s)) return { soz: /sıkıldım|sıkıldı/.test(s) ? 'Bir oyun açalım mı? “Oyunlar aç” de.' : 'Üzüldüm. Anlatmak istersen dinlerim. Bazen güvendiğin birini aramak da iyi gelir.' };

  // bilgi
  if ((m = s.match(/^(.+?) (?:nedir|ne demek|kimdir|nerededir|nerede|kim|ne)$/)) || (m = s.match(/^(.+?)(?:'?[yn]?[ıiuü])? (?:anlat|açıkla)$/)) || (m = s.match(/^(.+?) hakkında (?:bilgi ver|ne biliyorsun|bilgi)$/))) { const b = await bilgi(m[1]); if (b) return b; }
  return { soz: 'Bunu tek başıma bilemedim. Google’a bakalım mı?', ac: ['Google’da ara', 'https://www.google.com/search?q=' + encodeURIComponent(ham.trim())], bilmedi: true };
}
function aramak(ad, n) { return { soz: ad ? `${buyuk(ad)} hazır. Bas, arama ekranı gelsin.` : 'Numara hazır. Bas, arama ekranı gelsin.', ac: [ad ? `${buyuk(ad)} kişisini ara` : 'Ara', 'tel:+' + n] }; }
function mesaj(ad, n, metin) { return { soz: metin ? `${buyuk(ad)} için hazır: “${metin}”. WhatsApp açılınca Gönder’e sen basacaksın.` : `${buyuk(ad)} sohbeti hazır.`, ac: ['WhatsApp’ta aç', `https://wa.me/${n}` + (metin ? '?text=' + encodeURIComponent(metin) : '')] }; }
const SAATE = { bire: 'bir', ikiye: 'iki', üçe: 'üç', dörde: 'dört', beşe: 'beş', altıya: 'altı', yediye: 'yedi', sekize: 'sekiz', dokuza: 'dokuz', ona: 'on' };
const AY = ['ocak', 'şubat', 'mart', 'nisan', 'mayıs', 'haziran', 'temmuz', 'ağustos', 'eylül', 'ekim', 'kasım', 'aralık'];
export function gunBul(s, b = new Date()) {
  const q = rakam(s).replace(/ocağ/g, 'ocak').replace(/aralığ/g, 'aralık'); if (/yılbaşı|yeni yıl/.test(q)) return new Date(b.getFullYear() + (b.getMonth() || b.getDate() > 1 ? 1 : 0), 0, 1);
  const m = q.match(new RegExp('(\\d{1,2}) (' + AY.join('|') + ')')); if (!m) return null; const a = AY.indexOf(m[2]), g = new Date(b.getFullYear(), a, +m[1]); if (g.getMonth() !== a) return null; if (g < new Date(b.getFullYear(), b.getMonth(), b.getDate())) g.setFullYear(g.getFullYear() + 1); return g;
}
