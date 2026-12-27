// Gündelik işler: hatırlatıcı, alışveriş listesi, gün hesabı, dünya saati, küçük oyunlar. Kayıtlar yalnız bu telefonda durur.
// Y: beyin.js'in araçları. Döner: cevap ya da null (bu dosyanın işi değil).
const IL = 'adana adıyaman afyonkarahisar afyon ağrı aksaray amasya ankara antalya ardahan artvin aydın balıkesir bartın batman bayburt bilecik bingöl bitlis bolu burdur bursa çanakkale çankırı çorum denizli diyarbakır düzce edirne elazığ erzincan erzurum eskişehir gaziantep antep giresun gümüşhane hakkari hatay ığdır ısparta istanbul izmir kahramanmaraş maraş karabük karaman kars kastamonu kayseri kırıkkale kırklareli kırşehir kilis kocaeli izmit konya kütahya malatya manisa mardin mersin muğla muş nevşehir niğde ordu osmaniye rize sakarya adapazarı samsun siirt sinop sivas şanlıurfa urfa şırnak tekirdağ tokat trabzon tunceli uşak van yalova yozgat zonguldak kadıköy üsküdar beşiktaş bakırköy taksim menemen bornova karşıyaka çiğli aliağa foça bergama buca bodrum marmaris alanya kuşadası çeşme'.split(' ');
const ILLER = new Set(IL);
// "vana" → van, "hataya" → hatay, "kadıköye" → kadıköy, "meydanına" → meydanı
export function yerAdi(x) {
  const L = x.replace(/ ?'[yn]?[ae]$| [yn]?[ae]$/, '').split(' '), w = L.pop(), k = [w, w.replace(/[ae]$/, ''), w.replace(/y[ae]$/, '')]; let y = k.find((a) => ILLER.has(a));
  if (!y) y = x.includes("'") ? w : /(köy|saray|koy|bey|çay|tay)[ae]$/.test(w) ? k[1] : /[ıiuü]n[ae]$/.test(w) && w.length > 5 ? w.slice(0, -2) : /[aeıioöuü]y[ae]$/.test(w) ? k[2] : /[^aeıioöuüy][ae]$/.test(w) && w.length > 4 ? k[1] : w;
  return [...L, y].join(' ');
}
// Sözde geçen il: "hava nasıl ankarada", "ankara hava durumu". Ordu, van gibi kısa adlar da ek ile tanınır
export function ilBul(s) { for (const k of s.split(' ')) { const a = k.replace(/'.*$/, ''), y = [a, a.replace(/[dt][ae](ki)?$/, ''), a.replace(/(n[ıiuü]n|[ıiuü]n)$/, '')].find((z) => ILLER.has(z)); if (y) return y; } return null; }

// Kişi adının eki: "hasanın" → hasan, "alinin" → ali, "ayşenin" → ayşe, "metine" → metin. n, ı, a ile biten adlar listeden tanınır ki adın kendi harfi ek sanılmasın. tur: 'in' (numarası), 'i' (ara, kaydet), 'e' (yaz)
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

const TEMEL = 'sıfır bir iki üç dört beş altı yedi sekiz dokuz on yirmi otuz kırk elli altmış yetmiş seksen doksan yüz bin milyon'.split(' ').sort((a, b) => b.length - a.length);
const BIRAK = /^(on(u|un|a|da|dan)|bir(i|de|den|ine|ini|inin)|yüz(ü|de|den|üne|ünü)|bin(i|di|de|iş)|altın|elli?ler)$/;
// Ek almış sayı sözü yalın hâline döner: "on beşi" → "on beş", "iki yüzün" → "iki yüz". Yalnız hesapta kullanılır
export function ekAt(s) { const L = s.split(' '), sayi = (k) => TEMEL.includes(k) || /^\d/.test(k || ''); return L.map((k, i) => { const x = k.replace(/^dörd/, 'dört'); if (TEMEL.includes(k) || k === 'yüzde' || BIRAK.test(k) && !(sayi(L[i - 1]) || k === 'yüzü' && /^(böl|çarp)/.test(L[i + 1] || '') || k === 'yüzü' && sayi((L[i + 1] || '').replace(/[ea]$/, '')))) return k; const t = TEMEL.find((a) => x.startsWith(a)); return t && /^'?(?:s[ıi]n?|[ıiuü]n?|[ıiuü]n[ıiuü]?|n[ıiuü]n|y[ıiuüea]|[ea]|[dt][ea]n?|s[ıi]n[ıi])$/.test(x.slice(t.length)) ? t : k; }).join(' '); }

// "yüzü beşe böl", "yirmiden sekizi çıkar", "beşle yediyi çarp": iki sayı ekten ayrılır. null = bu kalıp değil
export function ikiSayi(s, rakam) {
  const L = s.split(' '), is = L.pop(); if (!/^(böl|çarp|topla|çıkar)$/.test(is) || L.length < 2) return null; const G = [[]], ek = [];
  for (const k of L) { if (k === 'ile' || k === 've') { if (G.at(-1).length) { ek.push('ile'); G.push([]); } continue; } const x = k.replace(/^dörd/, 'dört'), t = /^\d/.test(k) ? k.match(/^\d+(?:[.,]\d+)?/)[0] : TEMEL.find((a) => x.startsWith(a)); if (!t) return null; const e = x.slice(t.length).replace("'", ''); if (e && !/^(y?[ıiuü]|y?[ea]|[dt][ea]n|y?l[ea])$/.test(e)) return null; G.at(-1).push(t); if (e) { ek.push(e); G.push([]); } }
  const S = G.filter((x) => x.length).map((x) => rakam(x.join(' '))); if (S.length !== 2 || S.some((x) => !/^\d+([.,]\d+)?$/.test(x))) return null; const [a, b] = S.map((x) => +x.replace(',', '.')), den = ek.findIndex((e) => /^[dt][ea]n$/.test(e)), ye = ek.findIndex((e) => /^y?[ea]$/.test(e));
  if (is === 'çarp') return a * b; if (is === 'topla') return a + b; if (is === 'çıkar') return den === 0 ? a - b : den === 1 ? b - a : null; const [x, y] = ye === 0 ? [b, a] : [a, b]; return ye < 0 ? null : y ? x / y : NaN;
}

const BOLGE = { londra: 'Europe/London', ingiltere: 'Europe/London', paris: 'Europe/Paris', fransa: 'Europe/Paris', berlin: 'Europe/Berlin', almanya: 'Europe/Berlin', münih: 'Europe/Berlin', köln: 'Europe/Berlin', hollanda: 'Europe/Amsterdam', amsterdam: 'Europe/Amsterdam', belçika: 'Europe/Brussels', isviçre: 'Europe/Zurich', avusturya: 'Europe/Vienna', viyana: 'Europe/Vienna', italya: 'Europe/Rome', roma: 'Europe/Rome', ispanya: 'Europe/Madrid', madrid: 'Europe/Madrid', barselona: 'Europe/Madrid', yunanistan: 'Europe/Athens', atina: 'Europe/Athens', moskova: 'Europe/Moscow', bakü: 'Asia/Baku', azerbaycan: 'Asia/Baku', dubai: 'Asia/Dubai', mekke: 'Asia/Riyadh', medine: 'Asia/Riyadh', japonya: 'Asia/Tokyo', tokyo: 'Asia/Tokyo', kore: 'Asia/Seoul', seul: 'Asia/Seoul', çin: 'Asia/Shanghai', pekin: 'Asia/Shanghai', 'new york': 'America/New_York', 'los angeles': 'America/Los_Angeles', sidney: 'Australia/Sydney', türkiye: 'Europe/Istanbul' };
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'], GUNLER = ['pazar', 'pazartesi', 'salı', 'çarşamba', 'perşembe', 'cuma', 'cumartesi'];
const gunYaz = (g) => new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' }).format(g), iki = (n) => String(n).padStart(2, '0');
const gunEkle = (n, b = new Date()) => new Date(b.getFullYear(), b.getMonth(), b.getDate() + n);
const google = (q) => ['Google’da ara', 'https://www.google.com/search?q=' + encodeURIComponent(q)];

// Söylenen gün: kaç gün sonra. Gün geçmiyorsa null. "pazartesi" bugün pazartesiyse gelecek haftadır
export function gunFarki(s, Y, b = new Date()) {
  const q = Y.rakam(s); let m; if (/öbür gün|ertesi gün/.test(s)) return 2; if (/(^|\s)yarın/.test(s)) return 1; if (/(^|\s)(bugün|bu akşam|bu gece)/.test(s)) return 0;
  if ((m = q.match(/(\d+) (gün|hafta) sonra/))) return +m[1] * (m[2] === 'hafta' ? 7 : 1);
  const g = Y.gunBul(s); if (g) return Math.round((g - gunEkle(0, b)) / 864e5);
  for (let i = 0; i < 7; i++) if (new RegExp(`(^|\\s)${GUNLER[i]}(?:'?[yn]?[ıiea])?(?=\\s|$)`).test(s)) return ((i - b.getDay() + 7) % 7 || 7) + (/haftaya/.test(s) && (i - b.getDay() + 7) % 7 && i > b.getDay() && b.getDay() ? 7 : 0);
  return /haftaya/.test(s) ? 7 : null;
}
// Sözün içindeki saat ve geri kalan metin: "iki ekmek almayı beşte" → 5 ve "iki ekmek almayı". Bitiş ekinden (beşte, buçukta, geçe, kala) geriye doğru yalnız saat sözleri alınır
const SAATSOZ = /^(\d{1,2}([.:]\d{2})?|sıfır|bir|iki|üç|dör[td]|beş|altı|yedi|sekiz|dokuz|on|yirmi|otuz|kırk|elli|buçu[kğ]|çeyrek|saat)('?[yn]?[ıiuüae]|'?[dt][ae])?$/;
export function saatAyir(s, Y) {
  const L = s.split(' '), son = L.findLastIndex((k, i) => /^(geçe|kala)$/.test(k) && SAATSOZ.test(L[i - 1] || '') || SAATSOZ.test(k) && !/^saatt?[ea]$/.test(k) && (/'?[dt][ae]$/.test(k) || /^saat$/.test(L[i - 1] || '') && !SAATSOZ.test(L[i + 1] || '') || /[ea]$/.test(k) && /^(hatırlat|kur|uyar|$)/.test(L[i + 1] || '')) || /^\d{1,2}[.:]\d{2}$/.test(k)); if (son < 0) return null;
  let bas = son; while (bas > 0 && SAATSOZ.test(L[bas - 1])) bas--; const z = Y.saatBul(L.slice(bas, son + 1).join(' ').replace(/^saat /, '')); if (!z) return null;
  return { sa: z.sa, dk: z.dk, metin: [...L.slice(0, bas), ...L.slice(son + 1)].join(' ') };
}
const METINDEN = /(^|\s)(bana|beni|bunu|şunu|lütfen|sabahları?|sabah|akşamları?|akşam|öğlen|öğle|öğleden sonra|gece|bu akşam|bu gece|bugün|yarın|öbür gün|ertesi gün|haftaya|günü|diye|hatırlat(ır mısın|sana|ıver)?|unutturma|uyarı?|haber ver|saat)(?=\s|$)/g;
export function hatirlatici(s, ham, android, Y, b = new Date()) {
  const q = Y.rakam(s).replace(/(\d+) buçuk saat/, (_, x) => +x * 60 + 30 + ' dakika'); let m = q.match(/(\d+) ?(dakika|saat)(?: (\d+) dakika)? (?:sonra|içinde)(?:ya)?/), z, metin, gun = null;
  if (m) { const t = new Date(+b + (+m[1] * (m[2] === 'saat' ? 60 : 1) + +(m[3] || 0)) * 6e4); if (t.getSeconds()) t.setMinutes(t.getMinutes() + 1, 0, 0); z = { sa: t.getHours(), dk: t.getMinutes() }; metin = q.replace(m[0], ' '); gun = Math.round((new Date(t).setHours(0, 0, 0, 0) - gunEkle(0, b)) / 864e5); }
  else {
    gun = gunFarki(s, Y, b); const a = saatAyir(s, Y); metin = a ? a.metin : s; if (a) { z = { sa: a.sa, dk: a.dk }; if (/akşam|öğleden sonra|ikindi/.test(s) && z.sa < 12) z.sa += 12; else if (/öğle/.test(s) && z.sa > 0 && z.sa < 6) z.sa += 12; else if (/(^|\s)gece(?=\s|$)/.test(s)) z.sa = z.sa === 12 ? 0 : z.sa >= 7 && z.sa < 12 ? z.sa + 12 : z.sa; else if (!/sabah/.test(s) && z.sa > 0 && z.sa < 12) {          // "beşte": bugün için ilk gelecek beş, başka gün için gündüz saati
          const simdi = b.getHours() * 60 + b.getMinutes(); if (gun ? z.sa < 7 : z.sa * 60 + z.dk <= simdi && (z.sa < 7 || (z.sa + 12) * 60 + z.dk > simdi)) z.sa += 12; } }
  }
  for (const g of GUNLER) metin = metin.replace(new RegExp(`(^|\\s)${g}(?:'?[yn]?[ıiea])?( günü)?(?=\\s|$)`), ' '); metin = Y.rakam(metin).replace(/\d+ (gün|hafta) sonra/, ' ').replace(new RegExp(`\\d{1,2} (${AYLAR.map((x) => x.toLocaleLowerCase('tr')).join('|')})(?:'?[dt][ae])?`), ' '); for (let i = 0; i < 3; i++) metin = metin.replace(METINDEN, ' '); metin = metin.replace(/\s+/g, ' ').trim().replace(/^(?:[dt][ae] )?(?:için )?/, ''); if (!/(elma|dondurma|dolma|sarma|kıyma|yazma)yı$/.test(metin)) metin = metin.replace(/(\S{2,})m[ae][my][ıi]$/, '$1'); metin = metin ? metin[0].toLocaleUpperCase('tr') + metin.slice(1) : 'Hatırlatma';
  if (m && metin === 'Hatırlatma') return null;          // metin yoksa eldeki sayaç yeter
  if (!z && gun === null) return { yok: true, metin };
  if (!z) return { saatsiz: true, metin, gunu: gun === 0 ? 'bugün' : gun === 1 ? 'yarın' : gunYaz(gunEkle(gun, b)) };
  if (gun === null) gun = z.sa * 60 + z.dk > b.getHours() * 60 + b.getMinutes() ? 0 : 1;
  const an = new Date(b.getFullYear(), b.getMonth(), b.getDate() + gun, z.sa, z.dk), saat = iki(z.sa) + '.' + iki(z.dk); if (an <= b && !m) return { soz: `${saat} geçti reğis. Yarın mı hatırlatayım, başka saat mi?` };
  const ne = gun === 0 ? 'bugün' : gun === 1 ? 'yarın' : gunYaz(an), alarm = android && an - b < 864e5;
  if (alarm) return { soz: `“${metin}” için ${ne} ${saat} hazır. Bas, telefonun saatine kurulsun.`, ac: [`${saat} hatırlatmasını kur`, Y.eylem('android.intent.action.SET_ALARM', `i.android.intent.extra.alarm.HOUR=${z.sa};i.android.intent.extra.alarm.MINUTES=${z.dk};S.android.intent.extra.alarm.MESSAGE=${encodeURIComponent(metin)};`)] };
  const D = (t) => `${t.getFullYear()}${iki(t.getMonth() + 1)}${iki(t.getDate())}T${iki(t.getHours())}${iki(t.getMinutes())}00`;
  return { soz: `“${metin}” için ${ne} ${saat} hazır. Takvim açılınca Kaydet’e sen bas.`, ac: ['Takvime ekle', `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(metin)}&dates=${D(an)}/${D(new Date(+an + 18e5))}`] };
}

// Söylenen malzemeler: virgül, "ve" ya da yan yana. "tuvalet kağıdı", "iki kilo domates", "beyaz peynir" bölünmez
const SIFAT = /^(kırmızı|yeşil|beyaz|siyah|sarı|kuru|taze|küçük|büyük|acı|tatlı|light|yarım|kaşar|tam|az|diş|tuvalet|bulaşık|çamaşır|kağıt|ıslak|sıvı|toz|maden)$/, BIRIM = /^(kilo|kg|gram|litre|paket|tane|adet|kutu|şişe|demet|dilim|koli|düzine|ekmek arası)$/, YALIN = /^(su|kivi|mantı|un|turşu|halı)$/;
export function bol(y) {
  if (/,| ve /.test(y)) return y.split(/,| ve /).map((x) => x.trim()).filter(Boolean).flatMap((x) => bol(x));
  const L = y.split(' '), G = []; let yapis = false; for (const k of L) { if (G.length && (yapis || k.length > 3 && /[ıiuü]$/.test(k) && !SIFAT.test(k) && !YALIN.test(k))) G[G.length - 1] += ' ' + k; else G.push(k); yapis = SIFAT.test(k) || BIRIM.test(k) || /^\d/.test(k) || TEMEL.includes(k); } return G;
}
const kok = (x) => x.replace(/'?[yn]?[ıiuü]$/, '');
function liste(s, d, Y) {
  const LI = '(?:alışveriş |market |alınacaklar )?liste(?:si)?(?:m|n)?'; let m; d.liste ??= [];
  const say = (soz) => ({ soz, liste: d.liste.slice() });
  if ((m = s.match(new RegExp(`^${LI}[ey]?[ea]? (.+?)(?: d[ea]| t[ea])?(?: diye)? (?:ekle|yaz|koy|at)$`))) || (m = s.match(new RegExp(`^(.+?) ${LI}[ey]?[ea]? (?:de |da )?(?:ekle|yaz|koy|at)$`)))) {
    const E = bol(m[1]).map((x) => x.replace(/'[yn]?[ıiuü]$/, '').replace(/([aeıioöuü])y[ıiuü]$/, '$1')).map((x) => !x.includes(' ') && !YALIN.test(x) && /[^aeıioöuü][ıiuü]$/.test(x) ? x.slice(0, -1) : x).filter((x) => !d.liste.some((a) => a === x)); d.liste.push(...E); Y.yaz(d); return say(E.length ? `Ekledim: ${E.join(', ')}.` : 'O zaten listende var.'); }
  if (new RegExp(`^${LI}[yi]?[ıi]? (?:temizle|sil|boşalt|sıfırla)$`).test(s)) { const n = d.liste.length; d.liste = []; Y.yaz(d); return { soz: n ? 'Alışveriş listen boşaldı.' : 'Listen zaten boştu.' }; }
  if ((m = s.match(new RegExp(`^(.+?) ${LI}(?:d[ea]n)? (?:çıkar|sil|kaldır)$`))) || (m = s.match(new RegExp(`^${LI}d[ea]n (.+?) (?:çıkar|sil|kaldır)$`))) || d.liste.length && (m = s.match(/^(.+?) aldım$/))) { const a = m[1], i = d.liste.findIndex((x) => x === a || x === kok(a) || kok(x) === kok(a)); if (i < 0) return / aldım$/.test(s) ? null : say('Onu listende bulamadım.'); const [x] = d.liste.splice(i, 1); Y.yaz(d); return say(`${Y.buyuk(x)} çıktı.${d.liste.length ? '' : ' Listen bitti.'}`); }
  if (new RegExp(`^${LI}(?:yi|i|de|da)?(?: (?:ne|neler) var| oku| göster| aç| söyle| ne| yap| hazırla)?$`).test(s) && !/oynatma|çalma/.test(s) || /^(marketten |bakkaldan )?(ne|neler) al(acağım|acaktım|mam lazım|ıcam)$/.test(s)) return say(d.liste.length ? `Listende ${d.liste.length} şey var.` : 'Alışveriş listen boş. “Listeme süt ekle” de.');
  return null;
}

const BILMECE = [['Çarşıdan aldım bir tane, eve geldim bin tane.', 'nar'], ['Yer altında sakallı dede.', 'pırasa'], ['Uzaktan baktım hiç yok, yakından baktım pek çok.', 'karınca'], ['Mavi atlas, iğne batmaz, makas kesmez, terzi biçmez.', 'gökyüzü'], ['El üstünde kaydırmaca.', 'sabun'], ['Dışı var, içi yok, tekme yer, suçu yok.', 'top']];
const KISA = [
  [/^aşık oldum|birinden hoşlan/, 'Vay reğis, hayırlısı. Acele etme, önce arkadaş ol.', 'utan'],
  [/^(uykum yok|uyuyamıyorum|uyku tutmuyor)/, 'Ekranı bırakıp ışığı kıs, biraz kitap oku. Çoğu zaman işe yarar.'],
  [/(sınav|yazılı|not)\S* .*(kötü|düşük|zayıf)|sınıfta kal/, 'Canın sağ olsun reğis, bir sınav seni anlatmaz. Takıldığın konuyu yarın öğretmenine sor.', 'uzgun'],
  [/(robot|insan|gerçek|yapay zeka) ?(mısın|misin|musun|mi|mı)|sen (robot|insan|gerçek)/, 'İnsan değilim, bir programım. Ama seni dinlerim.'],
  [/^bana ingilizce öğret|ingilizce öğren/, 'Ders anlatamam ama kelime çeviririm. “Elma ingilizcesi” de.'], [/isim öner/, 'Erkekse Aras, kızsa Defne, kediyse Duman.'],
  [/beni sev(iyor|er) m[iu]/, 'Severim tabii reğis.', 'utan'],
  [/kilo\S* .*boy|boy\S* .*kilo|kaç kilo olmalı/, 'Bunu tek sayıdan söylersem yanlış olur. Büyüme çağında doktor yaşına göre bakar.'],
  [/(çok )?(acıktım|açım)$/, 'Afiyet olsun şimdiden. Alacağın varsa listene yazayım.'], [/^susadım/, 'Bir bardak su iç reğis.'],
  [/^(hastayım|hasta oldum|başım ağrıyor|karnım ağrıyor|midem bulanıyor)/, 'Geçmiş olsun reğis. Evdekilere söyle; çok kötüyse 112’yi aramak için “ambulans” de.', 'uzgun'],
  [/^(kızgınım|sinirliyim|çok sinirlendim)/, 'Derin bir nefes al. Anlatmak istersen dinlerim.'], [/^(yoruldum|çok yorgunum|yorgunum)/, 'Biraz uzan reğis. On beş dakika sonra haber vereyim mi?', '', ['15 dakika süre tut']],
];
const DERT = [[/telefon\S* .*(ısın|sıcak)|çok ısınıyor/, 'Oyunu kapat, kılıfını çıkar, şarjdan çek. Soğuyunca düzelir.'], [/(şarj|pil)\S* .*(çabuk|hızlı|hemen) (bit|git)|(şarj|pil)\S* dayanmıyor/, 'Ekran ışığını kıs, kullanmadığın uygulamaları kapat. En çok harcayanı pil ayarında görürsün.', 'Pil ayarını aç', 'android.intent.action.POWER_USAGE_SUMMARY'], [/telefon\S* .*(yavaş|kasıyor|donuyor|takılıyor)|^telefon(um)? kas/, 'Açık uygulamaları kapatıp telefonu yeniden başlat. Hafızan doluysa biraz yer aç.', 'Depolamayı aç', 'android.settings.INTERNAL_STORAGE_SETTINGS'], [/(hafıza|depolama|bellek)\S* .*(dol|yok|bitti)|yer kalmadı/, 'En çok yeri videolar ve oyunlar kaplar. Depolamada büyükten küçüğe bakıp sil.', 'Depolamayı aç', 'android.settings.INTERNAL_STORAGE_SETTINGS'], [/ekran (görüntüsü|resmi)|ekranı kaydet|\bss\b/, 'Güç düğmesiyle ses kısma düğmesine aynı anda bas.'], [/telefon\S* (bul|kayboldu|çalındı|nerede)/, 'Google’ın telefon bulma sayfası burada. Kendi hesabınla girersen yerini gösterir.', 'Telefonu bul', 'https://www.google.com/android/find']];

export function gunluk(s, ham, android, d, Y, once) {
  let m; const q = Y.rakam(s);
  if (once?.tur === 'tkm' && (m = s.match(/taş|kağıt|kagıt|makas/))) { const L = ['taş', 'kağıt', 'makas'], a = L.indexOf(m[0].replace('kagıt', 'kağıt')), b = Y.rasgele(3), r = (a - b + 3) % 3; Y.bekle({ tur: 'tkm' }); return { soz: `Ben ${L[b]}. ${r === 0 ? 'Berabere.' : r === 1 ? 'Sen kazandın.' : 'Ben kazandım.'}`, secenek: ['Taş', 'Kağıt', 'Makas'] }; }
  if (once?.tur === 'bilmece' && !/^(bilmece|yeni|başka)/.test(s)) { const [, c] = BILMECE[once.n]; if (s.includes(c)) return { soz: `Bildin, ${c}. Aferin reğis.`, secenek: ['Bilmece sor'], duygu: 'mutlu' }; if (/bilmiyorum|cevab|söyle|pes|ne/.test(s)) return { soz: `Cevap: ${c}.`, secenek: ['Bilmece sor'] }; if (s.split(' ').length < 3 && !/ (aç|ara|kur)$/.test(s)) { Y.bekle(once); return { soz: 'Değil. Bir daha dene ya da “cevabı söyle” de.', secenek: ['Cevabı söyle'] }; } }
  if (once?.tur === 'hatir') { const r = hatirlatici(`${once.y} ${/\d$/.test(s) || !/[dt][ae]$|geçe$|kala$|sonra$/.test(s) ? s.replace(/(?:'?[yn]?[ea])?$/, '') + (/(sabah|akşam|yarın|gün)$/.test(s) ? '' : "'de") : s} hatırlat`, ham, android, Y); if (r && !r.yok && !r.saatsiz) return r; }
  if (/^(tekrar|bir daha|yeniden|tekrardan) ?(söyle|et|de|oku)?$|^(tekrarla|(?:en son |az önce |demin )?ne (?:dedin|demiştin)|ne diyorsun|duymadım|efendim)$/.test(s) ) return { soz: Y.son() || 'Daha bir şey söylemedim reğis.' };
  if ((m = s.match(/^(?:benim )?ad(?:ım)?ı (.+?) (?:olarak )?(?:kaydet|yap|yaz|bil)$/))) { d.ad = m[1]; Y.yaz(d); return { soz: `Tamam, adın ${Y.buyuk(m[1])}. Yalnız bu telefonda durur.` }; }

  { const r = liste(s, d, Y); if (r) return r; }
  if (/^(not (al|et)|bunu |şunu |aklında tut)|(^|\s)not (al|et)$|(^|\s)(yaz|mesaj at|gönder|mesaj yaz|de|söyle|not et)$/.test(s) && !/^(saati|saat|vakti) /.test(s) || /^\S+[ae] (de ki|söyle|yaz|mesaj)(?=\s)/.test(s)) return null;          // not ve mesajın içindeki söz komut değildir
  // hatırlatıcı
  if (/hatırlatma(larım|lar|ları)|neyi hatırlat/.test(s) && !/kur|ekle/.test(s)) return { soz: d.not.length ? 'Kurduğun hatırlatmalar telefonun saatinde ve takviminde. Notların da burada.' : 'Kurduğun hatırlatmalar telefonun saatinde ve takviminde durur.', liste: d.not.slice(-8).map((n) => n.y) };
  if (/(^|\s)(hatırlat\S*|unutturma|uyar)(?=\s|$)|(sonra|[dt][ae]) haber ver$/.test(s)) { const r = hatirlatici(s, ham, android, Y); if (!r) return null; if (r.saatsiz) { d.not.push({ y: `${r.metin} (${r.gunu})`, z: Date.now() }); Y.yaz(d); Y.bekle({ tur: 'hatir', y: s.replace(/(^|\s)(hatırlat\S*|unutturma|uyar)(?=\s|$)/g, ' ').trim() }); return { soz: `Notlarına yazdım: “${r.metin}”, ${r.gunu}. Saat kaçta hatırlatayım?`, secenek: ['Sabah yedide', 'Akşam sekizde'] }; } if (!r.yok) return r; if (r.metin === 'Hatırlatma') { Y.bekle({ tur: 'not' }); return { soz: 'Neyi hatırlatayım? Saatiyle söyle.' }; } d.not.push({ y: r.metin, z: Date.now() }); Y.yaz(d); Y.bekle({ tur: 'hatir', y: r.metin.toLocaleLowerCase('tr') }); return { soz: `“${r.metin}” notlarına yazdım. Saatini söylersen hatırlatma da kurarız.`, secenek: ['Bu akşam sekizde', 'Yarın sabah dokuzda'] }; }
  if (/^kronometre/.test(s)) { Y.bekle({ tur: 'sure' }); return { soz: 'Kronometrem yok, geri sayarım. Ne kadar tutayım?', secenek: ['5 dakika', '10 dakika', '25 dakika'] }; }
  if ((m = s.match(/^(.+) ne demek (türkçesi|ingilizcesi)$/))) return { soz: 'Çeviriyi hazırladım, bas açılsın.', hemen: true, ac: ['Çeviriyi aç', `https://translate.google.com/?sl=auto&tl=${m[2][0] === 't' ? 'tr' : 'en'}&text=${encodeURIComponent(m[1])}`] };

  // gün ve saat
  if ((m = s.match(/^(?:şu an |şimdi )?(.+?)(?:'?[dt][ae])? (?:şu an |şimdi )?saat kaç$/)) && !/^(şu an|şimdi|acaba|peki|bugün)$/.test(m[1])) { const b = BOLGE[m[1]]; return b ? { soz: `${Y.buyuk(m[1])} için saat ${new Intl.DateTimeFormat('tr-TR', { timeZone: b, hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()).replace(':', '.')}.` } : ILLER.has(m[1]) ? { soz: `Saat ${Y.saatYaz(new Date())}.` } : { soz: 'Oranın saatini ezbere bilmiyorum, Google’da göstereyim.', hemen: true, ac: google(s) }; }
  if (/ezan|iftar|sahur|namaz(ı)? (saat|vakit|kaçta)|imsak/.test(s) && !/aç$|çal$/.test(s)) return { soz: 'Vakitler şehre göre değişir, ezbere söylemem. Güncelini Google’da göstereyim.', hemen: true, ac: google((d.sehir ? d.sehir + ' ' : '') + s) };
  if ((m = s.match(/^doğum günüm (.+)$/)) && Y.gunBul(m[1])) { const g = Y.gunBul(m[1]); d.dogum = `${g.getDate()} ${AYLAR[g.getMonth()].toLocaleLowerCase('tr')}`; Y.yaz(d); return { soz: `Tamam, ${g.getDate()} ${AYLAR[g.getMonth()]}. Yalnız bu telefonda durur.` }; }
  if (/(kaç gün|ne kadar) (kaldı|var)|kaç gün sonra(?=$| \d)/.test(s)) {
    let g = Y.gunBul(s), ad = ''; if (/doğum günüm/.test(s)) { if (!d.dogum) return { soz: 'Doğum gününü bilmiyorum. “Doğum günüm 5 Mayıs” dersen aklımda tutarım.' }; g = Y.gunBul(d.dogum); }
    else if (/(^|\s)yaz(a|ın gelmesine)(?=\s|$)/.test(s)) { g = Y.gunBul('1 haziran'); ad = '1 Haziran’a '; } else if (/(^|\s)kışa(?=\s|$)/.test(s)) { g = Y.gunBul('1 aralık'); ad = '1 Aralık’a '; } else if (/(^|\s)bahara|ilkbahara/.test(s)) { g = Y.gunBul('1 mart'); ad = '1 Mart’a '; } else if (!g && /hafta sonu/.test(s)) { const b = new Date().getDay(); if (b === 6 || !b) return { soz: 'Bugün zaten hafta sonu.' }; g = gunEkle(6 - b); } else if (!g) { const n = gunFarki(s, Y); if (n) g = gunEkle(n); }
    if (g) { const n = Math.round((g - gunEkle(0)) / 864e5); return { soz: n === 0 ? 'O gün bugün.' : `${ad}${n} gün kaldı.` }; }
  }
  if (/(hangi gün|ne gün|günlerden ne|ayın kaçı|hangi güne|tarih ne|ne günü)/.test(s)) { let n = /evvelsi gün|önceki gün/.test(s) ? -2 : /(^|\s)dün/.test(s) ? -1 : gunFarki(s, Y); if (n === null && (m = q.match(/(\d+) gün önce/))) n = -m[1]; if (n) { const g = gunEkle(n), T = Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' }).format(g); return { soz: `${n === 1 ? 'Yarın ' : n === -1 ? 'Dün ' : ''}${T}.` }; } }

  // dükkân, müzik, güncel bilgi
  if ((m = s.match(/^(trendyol|hepsiburada|amazon|n11)'? ?[dt][ae]n? (.+?)(?: (?:ara|bul|aç|göster|bak))?$/))) return { soz: `${Y.buyuk(m[2])} hazır, bas açılsın.`, hemen: true, ac: [`${Y.buyuk(m[1])}’da ara`.replace('n11', 'N11'), { trendyol: 'https://www.trendyol.com/sr?q=', hepsiburada: 'https://www.hepsiburada.com/ara?q=', amazon: 'https://www.amazon.com.tr/s?k=', n11: 'https://www.n11.com/arama?q=' }[m[1]] + encodeURIComponent(m[2])] };
  if ((m = s.match(/^(netflix|trendyol|hepsiburada|amazon|disney plus|exxen|sahibinden|yemek ?sepeti|getir)(?:'?[yn]?[ıiuüae])? (?:aç|gir)$/))) { const U = { netflix: 'https://www.netflix.com/', trendyol: 'https://www.trendyol.com/', hepsiburada: 'https://www.hepsiburada.com/', amazon: 'https://www.amazon.com.tr/', 'disney plus': 'https://www.disneyplus.com/', exxen: 'https://www.exxen.com/', sahibinden: 'https://www.sahibinden.com/', getir: 'https://getir.com/' }; return { soz: `${Y.buyuk(m[1])} hazır, bas açılsın.`, hemen: true, ac: [`${Y.buyuk(m[1])} aç`, U[m[1]] || 'https://www.yemeksepeti.com/'] }; }
  if ((m = s.match(/^(?:bana |bize )?(?:bir |bi |biraz )?(.+?)(?:'?[dt][ae]n)? (?:bir ?şey(?:ler)?|bi ?şey(?:ler)?|bişe|müzik|müziği|müzikleri|şarkıları|türkü|türküsü)(?:'?[yn]?[ıiuü])? (?:aç|çal|dinlet|koy)$/)) && !/^(bana|bize|bir|bi|biraz|youtube|spotify|başka|yeni)$/.test(m[1]) || (m = s.match(/^(?:şarkı|müzik) aç (?!da |de )(.+)$/)) || (m = s.match(/^(sesli kitap|belgesel|çizgi film|dizi|film)(?:'?[yn]?[ıiuü])? aç$/))) { const k = /müzi|türkü|şey|bişe/.test(s) && !/türkü/.test(m[1]) ? `${m[1]} ${/türkü/.test(s) ? 'türkü' : 'müzik'}` : m[1]; return { soz: `${Y.buyuk(m[1])} hazır, bas açılsın.`, hemen: true, ac: ['YouTube’da aç', 'https://www.youtube.com/results?search_query=' + encodeURIComponent(k)] }; }
  if (/nöbetçi eczane/.test(s)) return { soz: 'Nöbetçi eczaneler her gün değişir, bugünkü burada.', hemen: true, ac: google((d.sehir ? d.sehir + ' ' : '') + 'nöbetçi eczane') };
  if (/^(eve|evime|evin) (yol|nasıl|git|götür)|^eve dön/.test(s)) return { soz: 'Evinin yerini bilmiyorum. Haritada “Ev” yazan yere basarsın.', hemen: true, ac: ['Haritayı aç', 'https://www.google.com/maps'] };
  if (/(^|\s)(maç|maçı|maçta|maçlar|skor|puan durumu|fikstür|kaç kaç|deprem|trafik|haber(ler)?(i)?|manşet|yayın akışı|gündem|burcum|burçlar|(?:koç|boğa|ikizler|yengeç|aslan|başak|terazi|akrep|yay|oğlak|kova|balık) burcu|vizyondaki)(?=\s|$)/.test(s) && !/ (aç|çal|izle|ara)$/.test(s) && !/haber ver/.test(s)) return { soz: 'Bunun günceli Google’da, bas açılsın.', hemen: true, ac: google(s) };

  // oyun ve sohbet
  if (/taş ?(,)? ?ka[ğg]ıt/.test(s)) { Y.bekle({ tur: 'tkm' }); return { soz: 'Hazırım, seç.', secenek: ['Taş', 'Kağıt', 'Makas'] }; }
  if (/bilmece|^bana (bir )?soru sor$/.test(s)) { const n = Y.rasgele(BILMECE.length); Y.bekle({ tur: 'bilmece', n }); return { soz: BILMECE[n][0], secenek: ['Cevabı söyle'] }; }
  if (/(şifre|parola) (üret|oluştur|öner|yap|bul)/.test(s)) { const A = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789-_!'; return { soz: 'Güçlü bir şifre hazırladım, sesli okumuyorum. Ben saklamam, sen sakla.', liste: [Array.from({ length: 16 }, () => A[Y.rasgele(A.length)]).join('')] }; }
  for (const [x, soz, duygu, secenek] of KISA) if (x.test(s)) return { soz, ...(duygu ? { duygu } : {}), ...(secenek ? { secenek } : {}) };
  for (const [x, soz, ad, e] of DERT) if (x.test(s)) return { soz, ...(ad && (android || /^http/.test(e)) ? { ac: [ad, /^http/.test(e) ? e : Y.eylem(e)] } : {}) };
  return null;
}

// Telefonun alarmı yalnız ilk gelecek saate kurulur. Daha uzak gün istenirse takvim önerilir: yanlış güne sessizce kurulmaz
export function uzakAlarm(s, z, Y, b = new Date()) {
  const n = gunFarki(s, Y, b); if (n === null) return null; const an = new Date(b.getFullYear(), b.getMonth(), b.getDate() + n, z.sa, z.dk); if (an - b < 864e5) return null;
  const D = (t) => `${t.getFullYear()}${iki(t.getMonth() + 1)}${iki(t.getDate())}T${iki(t.getHours())}${iki(t.getMinutes())}00`;
  return { soz: `Telefonun alarmı o kadar ileriye kurulmuyor. ${gunYaz(an)} ${z.yazi} için takvime ekleyelim, Kaydet’e sen bas.`, ac: ['Takvime ekle', `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('Uyan')}&dates=${D(an)}/${D(new Date(+an + 18e5))}`] };
}
