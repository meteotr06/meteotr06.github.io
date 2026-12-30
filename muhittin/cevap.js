// Bilgi sorusunun cevabını ansiklopedi metninin İÇİNDEN bulur: sorunun türüne uyan cümleyi seçer (sayı, tarih, kişi, yer). Emin değilse null döner; ilgisiz madde cevap sayılmaz.
// Ağ ve ekran yok: sayfalar [[başlık, giriş metni], …] olarak verilir, bu yüzden internetsiz sınanır (sina_cevap.mjs).
const kucul = (s) => s.toLocaleLowerCase('tr').replace(/[â]/g, 'a').replace(/[î]/g, 'i').replace(/[û]/g, 'u'), ayir = (s) => kucul(s).replace(/['’‘`].*?(?=[\s,.;:)]|$)/g, '').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const BOS = new Set('ne neden niye niçin nasıl kim kimin kimdir nedir kaç kaçta nerede nerde neresi neresidir nerededir hangi hangisi hangisidir hangisidi mı mi mu mü mıdır midir mudur müdür ve ile bir en ilk zaman yılında yılda yıl tarihte bu şu o da de için kadar daha çok acaba peki bana söyle söyler misin anlat'.split(' '));
const kok = (w) => w.length <= 4 ? w : w.slice(0, w.length <= 6 ? 4 : w.length <= 8 ? 5 : 6), var_ = (L, k) => L.some((x) => x.startsWith(k));
export function cumleler(t) {          // "M.Ö.", "I. Selim", "d. 1470", "yy." cümle sonu değildir
  const L = []; let b = 0; for (const m of t.matchAll(/[.!?](?=\s+["“(]?[A-ZÇĞİÖŞÜÂÎ0-9])/g)) { const once = t.slice(b, m.index); if (/(?:^|[\s(])(?:\p{Lu}|[IVX]+|\d{1,2}|d|ö|bkz|vb|vs|yy|Dr|Prof|Hz|St|M\.?Ö|M\.?S|MÖ|MS|yak|y|krş|No|Alb|Gen|Yrd|Doç|Av)$/u.test(once) && m[0] === '.') continue; L.push((once + m[0]).trim()); b = m.index + 1; } const s = t.slice(b).trim(); if (s) L.push(s); return L;
}
const OLCU = [[/metrekare/, /\d\s*(?:m²|metrekare)/i], [/kilometrekare|yüz ?ölçüm|alanı/, /\d\s*(?:km²|km2|kilometrekare)/i], [/kilometre|\bkm\b|uzunluğu|uzak|mesafe/, /\d\s*(?:bin |milyon |milyar )?(?:km(?!²|2|\/)|kilometre(?!kare))/i], [/metre|yüksekli|boyu/, /\d\s*(?:bin )?(?:m(?![²\p{L}])|metre(?!kare))/iu], [/kilo|kg|ton|ağırlı/, /\d\s*(?:kg|kilo|ton)/i], [/nüfus|kaç kişi/, /nüfus\S*[^.]*?\d|\d[^.]*?(?:nüfus|kişi)/i], [/kaç derece|sıcaklık/, /\d\s*(?:°\s*C?|derece|santigrat)/i], [/kaç yaş/, /\d\s*yaş/i], [/kaç yıl|yıllık|yaşında/, /\d\s*(?:yıl|yaş)|(?:MÖ|M\.Ö\.)[^.]*\d/i], [/kaç gün/, /\d\s*(?:gün|hafta)|(?:iki|üç|dört|beş|altı|yedi|bir)\s+(?:gün|hafta)/i], [/kaç saat/, /\d\s*saat/i], [/kaç kat/, /\d\s*kat/i]];
const FIIL = [[/icat|buluş/, /icat|mucit|mucid|buluş|geliştir|keşf/i], [/buldu|keşf|bulan/, /keşf|keşif|bulmuş|bulan|buluş|bulun(?:du|muş)|icat/i], [/yazdı|yazan|yazarı/, /yaz(?:ar|dı|ıl|mış|an)|roman|eseri|şair/i], [/çizdi|yaptı|ressam|resmetti/, /yap(?:tı|ıl|mış|an)|resmed|resmet|çiz|tablo|mimar/i], [/kurdu|kuran|kurucusu/, /kur(?:du|ul|muş|an|ucu)/i], [/besteledi|besteci/, /beste/i]];
const TARIH = [[/öl(?:dü|üm)|vefat/, 'o'], [/doğ(?:du|um)/, 'd'], [/kurul/, /kurul(?:du|muş|an|arak|ması|up)|kuruluş|ilan ed/i], [/fethedil|alındı/, /feth|alın(?:dı|ması)/i], [/yapıldı|inşa|bitti|açıldı/, /inşa|yapıl|yaptır|tamamla|açıl|kurul/i], [/battı/, /bat(?:tı|an|mış|ışı)/i], [/oldu|başladı|gerçekleşti/, /./]];
const AY = 'Ocak|Şubat|Mart|Nisan|Mayıs|Haziran|Temmuz|Ağustos|Eylül|Ekim|Kasım|Aralık', G = `(?:\\d{1,2}\\s+)?(?:(?:${AY})\\s+)?\\d{3,4}`;
const temiz = (c) => { let y = c, e; do { e = y; y = y.replace(/\s*[([][^()[\]]*[)\]]/g, (m) => /^\s*\([^()]*\d[\d.,]*\s*(?:m|km|kg|metre|kilometre)\b[^()]*\)$/.test(m) && m.length < 30 ? m : ''); } while (y !== e); return y.replace(/\s+([,.;:])/g, '$1').replace(/,\s*,/g, ',').replace(/\s+/g, ' ').trim(); };
const kisalt = (c, en = 260) => { const t = temiz(c); if (t.length <= en) return t; const k = t.slice(0, en), i = Math.max(k.lastIndexOf('; '), k.lastIndexOf(', ')); return (i > 90 ? k.slice(0, i) : k.slice(0, k.lastIndexOf(' '))) + '…'; };
const fiilMi = (w) => /^(öldü|doğdu|kuruldu|yapıldı|battı|icat|etti|buldu|keşfetti|yazdı|yaptı|kurdu|çizdi|oldu|başladı|bitti|ölmüştür|metre|kilometre|kilometrekare|kilo|derece|yıllık|yaşında|kişi|gün|saat|kat|nüfusu|alanı|uzunluğu|yüksekliği|boyu|uzak|sıcaklıkta|yaşar|sürer|demek|besteledi|gerçekleşti|erir|kaynar|donar|erime|büyük|küçük|uzun|yüksek|ağır|hızlı|neden|eserleri|yaptırdı|söyledi|besteledi|vefat|inşa|edildi|açıldı|yazan|bulan|yapan|kuran)$/.test(w);
// aranacak söz: yalnız konu. "everest kaç metre" bütün aranınca "metre" geçen ilgisiz maddeler geliyor (ölçüldü), "everest" aranınca kendisi
// "konyanın nüfusu", "hindistanın yüzölçümü": kesmesiz yazılan ek aramayı bozuyordu. Kök iki türlü olabilir (konya+nın, berlin+in); ikisi de aranır
const SAHIP = /^(?:nüfusu|alanı|yüzölçümü|uzunluğu|yüksekliği|boyu|başkenti|derinliği|ağırlığı)$/;
function konular(soru) {          // → olası konular; ilki kısa kök
  const W = ayir(kucul(soru)), i = W.findIndex((w, n) => n && SAHIP.test(w)), y = i > 0 && !/['’]/.test(soru) ? W[i - 1] : '', a = y.length > 5 && /[aıoöuüei]n[ıiuü]n$/.test(y) ? [y.slice(0, -3), y.slice(0, -2)] : y.length > 4 && /[^aıoöuüei][ıiuü]n$/.test(y) ? [y.slice(0, -2)] : [y];
  return a.map((x) => { const V = W.map((w, n) => n === i - 1 ? x : w), say = V.filter((w) => !BOS.has(w)), K = say.filter((w) => !fiilMi(w) && !SAHIP.test(w)); return K.length ? K : say; });
}
export const aranan = (soru) => konular(soru)[0].join(' ');
// "X'in nüfusu" sorularında madde adıyla istenir ("Konya|Konyan"): aramada ekli yazılış ilgisiz köyleri getiriyordu. Başka soruda boş
export const basliklar = (soru) => { const W = ayir(kucul(soru)); return W.some((w, n) => n && SAHIP.test(w)) ? konular(soru).map((k) => k.map((w) => w[0].toLocaleUpperCase('tr') + w.slice(1)).join(' ')).join('|') : ''; };
const TURLU = /^(?:antik|kent|dağ|göl|nehr|nehir|ırma[ğk]|kule|ada|şehr|devlet|savaş|dil|din)\p{L}{0,4}$/u;          // "Erciyes dağı": ayırt eden söz "erciyes"tir, "dağı" her dağda geçer
const listeMi = (m) => { const L = m.split('\n').filter((x) => x.trim()); return L.length > 2 && L.slice(1).reduce((a, x) => a + x.length, 0) / (L.length - 1) < 90; };          // anlam ayrımı sayfası: kısa satırlar
const duzle = (c) => { let e; do { e = c; c = c.replace(/(\([^()]*)\([^()]*\)/g, '$1'); } while (c !== e); return c; };          // "(26 Nisan 1564 (vaftiz) – 23 Nisan 1616)"
const ozne = (b) => b.replace(/\s*\([^)]*\)$/, '');

// Çok sorulan, değişmeyen bilgiler: internetsiz de söylenir. Buraya yalnız kesin olan yazılır
const BILINEN = [
  [/^telefonu kim (?:icat etti|buldu)/, 'Telefonun patentini 1876’da Alexander Graham Bell aldı.'], [/^radyoyu kim (?:icat etti|buldu)/, 'İlk kullanışlı radyo düzenini Guglielmo Marconi kurdu. Nikola Tesla’nın buluşlarının da payı var.'],
  [/^matbaayı kim (?:icat etti|buldu)/, 'Hareketli harfli baskı önce Çin ve Kore’de kullanıldı. Avrupa’da matbaayı 1450’lerde Johannes Gutenberg kurdu.'], [/^yıldızlı gece(?:yi|\s).*kim/, 'Yıldızlı Gece’yi 1889’da Vincent van Gogh yaptı.'],
  [/^balina(?:lar)? balık m[ıi]/, 'Hayır, balinalar memelidir. Akciğerle soluk alır, yavrusunu emzirir.'], [/^yunus(?:lar)? balık m[ıi]/, 'Hayır, yunuslar memelidir. Soluk almak için yüzeye çıkarlar.'], [/^yarasa(?:lar)? kuş m[uı]/, 'Hayır, yarasalar memelidir. Uçabilen tek memeli grubudur.'],
  [/^güneş(?:in)? (?:dünyaya|dünya'?ya)(?: olan)? (?:ne kadar uzak|uzaklığı|kaç kilometre)|^dünya(?:nın)? güneşe(?: olan)? (?:ne kadar uzak|uzaklığı|kaç kilometre)/, 'Güneş, Dünya’ya ortalama 149,6 milyon kilometre uzaktadır. Işığı bize yaklaşık 8 dakikada gelir.'],
  [/^demir (?:kaç derecede|hangi sıcaklıkta) erir/, 'Demir yaklaşık 1.538 derecede erir.'], [/^eyfel kulesi (?:kaç metre|ne kadar yüksek)/, 'Eyfel Kulesi, anteniyle birlikte 330 metredir.'], [/^en hızlı (?:hayvan|canlı)/, 'Karada çita: saatte 100 kilometreyi aşar. Dalışa geçen gökdoğan ise 300’ü geçer.'],
  [/^cumhuriyet ne zaman (?:ilan edildi|kuruldu)/, 'Cumhuriyet 29 Ekim 1923’te ilan edildi.'], [/^(?:dünya(?: ile| ve)? ay arası|ay(?:ın)? dünyaya(?: olan)?) (?:kaç kilometre|ne kadar|uzaklığı)/, 'Ay, Dünya’ya ortalama 384.400 kilometre uzaktadır.'],
  [/^türkiye(?: cumhuriyeti)? (?:ne zaman|hangi yıl|kaç yılında) kuruldu/, 'Türkiye Cumhuriyeti 29 Ekim 1923’te ilan edildi.'], [/^(?:istanbul|konstantinopolis) (?:ne zaman|hangi yıl|kaç yılında) (?:fethedildi|alındı)/, 'İstanbul 29 Mayıs 1453’te fethedildi.'],
  [/^jüpiter (?:dünyadan|dünya'?dan) kaç kat büyük/, 'Jüpiter’in çapı Dünya’nın yaklaşık 11 katıdır. İçine bin üç yüz kadar Dünya sığar.'], [/^mimar sinan(?:ın)? (?:hangi eserleri yaptı|eserleri)/, 'En bilinenleri Süleymaniye, Selimiye ve Şehzade camileridir. Köprü, hamam ve su kemeri de yaptı.'],
  [/^fırat(?: nehri)? (?:kaç kilometre|ne kadar uzun)/, 'Fırat, Murat koluyla birlikte yaklaşık 2.800 kilometredir.'], [/^kelebek(?:ler)? (?:kaç gün|ne kadar) yaşar/, 'Türüne göre değişir. Çoğu, kelebek olduktan sonra birkaç hafta yaşar; bazıları aylarca.'],
];
export const bilinen = (s) => { const k = kucul(s).replace(/[?!.]+$/, '').trim(); return BILINEN.find(([r]) => r.test(k))?.[1] || null; };

// Sayı soruları (nüfus, alan, yükseklik; uzunluk alınmaz: Nil için orada 2.850 km yazıyor): metinde yoksa Wikidata'nın sayı alanından. Yılı varsa söylenir; birbirini tutmayan sayılar arasında seçim yapılmaz
const BIRIM = { Q11573: ['m', 1], Q828224: ['m', 1000], Q712226: ['k', 1], Q25343: ['k', 1e-6], Q35852: ['k', .01], 1: ['', 1] };
const VERI = [[/nüfus|kaç kişi yaşı/, ['P1082'], '', 'nüfusu', 'kişi'], [/yüz ?ölçüm|alanı|kaç kilometrekare|ne kadar büyük/, ['P2046'], 'k', 'yüzölçümü', 'kilometrekare'], [/yüksekli|kaç metre|ne kadar yüksek|boyu/, ['P2044', 'P2048'], 'm', 'yüksekliği', 'metre']];
const OLUM = [/./, ['P570'], 'gun', 'öldü'], DOGUM = [/./, ['P569'], 'gun', 'doğdu'], AYLAR = 'Ocak|Şubat|Mart|Nisan|Mayıs|Haziran|Temmuz|Ağustos|Eylül|Ekim|Kasım|Aralık'.split('|');
export const veriSor = (s) => { const k = kucul(s); if (/ne zaman|kaç yılında|hangi (?:yıl|tarih)/.test(k)) return /öl(?:dü|üm)|vefat/.test(k) ? OLUM : /doğ(?:du|um)/.test(k) ? DOGUM : null; return /kaç|ne kadar/.test(k) && !/uzak|mesafe|(?:^|\s)en \p{L}/u.test(k) ? VERI.find(([r]) => r.test(k)) || null : null; };
export function veriMadde(soru, sayfalar) {          // yalnız başlığı konunun kendisi olan madde: "Konya (il)" ya da "Konya Ovası" sayısı "konya" diye söylenmez
  const tam = konular(soru).flatMap((k) => [k.join(''), k.filter((w) => !TURLU.test(w)).join('')]); return sayfalar.find(([b, , q]) => q && tam.includes(ayir(b).filter((w) => !BOS.has(w)).join(''))) || null;
}
const sayi = (n) => { if (n < 1e6) return Math.round(n).toLocaleString('tr-TR'); const [b, ad] = n < 1e9 ? [1e6, 'milyon'] : [1e9, 'milyar']; const y = Math.round(n / b * 100) / 100; return `${y.toLocaleString('tr-TR')} ${ad}`; };
const nin = (b) => { const u = kucul(b).match(/[aıoöuüei]/g)?.pop() || 'i', e = { a: 'ı', ı: 'ı', e: 'i', i: 'i', o: 'u', u: 'u', ö: 'ü', ü: 'ü' }[u]; return `${b}’${/[aıoöuüei]$/.test(kucul(b)) ? 'n' : ''}${e}n`; };
export function veriCevap(soru, baslik, C) {          // C: Wikidata iddiaları
  const v = veriSor(soru); if (!v) return null; const [, P, tur, ad, birim] = v;
  if (tur === 'gun') {
    const L = (C?.[P[0]] || []).filter((c) => c.rank !== 'deprecated' && c.mainsnak?.datavalue), T = L.some((c) => c.rank === 'preferred') ? L.filter((c) => c.rank === 'preferred') : L, d = T[0]?.mainsnak.datavalue.value, m = d && /^\+0*(\d{3,4})-(\d\d)-(\d\d)/.exec(d.time); if (!m || d.precision < 9 || T.length > 1 && T.some((c) => c.mainsnak.datavalue.value.time.slice(0, 5) !== d.time.slice(0, 5))) return null;
    return { soz: d.precision < 11 ? `${baslik} ${m[1]} yılında ${ad}.` : `${baslik} ${+m[3]} ${AYLAR[m[2] - 1]} ${m[1]} tarihinde ${ad}.`, baslik };
  }
  for (const p of P) {
    const L = (C?.[p] || []).filter((c) => c.rank !== 'deprecated' && c.mainsnak?.datavalue).map((c) => { const d = c.mainsnak.datavalue.value, u = BIRIM[String(d.unit).split('/').pop()], z = c.qualifiers?.P585?.[0]?.datavalue?.value?.time; return u && u[0] === tur ? { n: +d.amount * u[1], yil: z ? +z.slice(1, 5) : 0, iyi: c.rank === 'preferred', dar: !!(c.qualifiers?.P518 || c.qualifiers?.P1013) } : null; }).filter((x) => x && x.n > 0 && !x.dar); if (!L.length) continue;
    let c; if (p === 'P1082') { c = L.sort((a, b) => b.yil - a.yil || b.iyi - a.iyi)[0]; if (!c.yil) continue; } else { const T = L.some((x) => x.iyi) ? L.filter((x) => x.iyi) : L; if (Math.max(...T.map((x) => x.n)) > Math.min(...T.map((x) => x.n)) * 1.05) continue; c = T[0]; }
    const n = birim === 'kilometre' ? c.n / 1000 : c.n; if (birim === 'kilometre' && n < 1) continue; const yaz = birim === 'metre' && n < 1000 ? (Math.round(n * 10) / 10).toLocaleString('tr-TR') : sayi(n);
    return { yil: c.yil, soz: `${nin(baslik)} ${ad} ${n >= 1e6 ? 'yaklaşık ' : ''}${yaz} ${birim}${c.yil && p === 'P1082' ? ` (${c.yil} verisi)` : ''}.`, baslik };
  }
  return null;
}

// Döner: { soz, baslik } ya da null
export function cevapBul(soru, sayfalar) {
  const s = kucul(soru).replace(/[?!.]+$/, ''), W = ayir(s), ne = (r) => r.test(s); if (!sayfalar?.length || /(?:^|\s)en \p{L}+ .*(?:kim|hangisi|neresi|nerede)/u.test(s) || /(?:başkanı|bakanı|müdürü|direktörü|şampiyonu|kralı|valisi|lideri) kim/.test(s)) return null;          // görevdeki kişi değişir: eski metinden söylenmez
  const olcu = /kaç|ne kadar|hangi sıcaklık/.test(s) && !/kaç yılında|kaçta/.test(s) ? OLCU.find(([r]) => r.test(s)) : null, kim = /(^|\s)kim(?:dir)?(\s|$)/.test(s) && !/kimdir|kim(?:di)?$/.test(s) ? FIIL.find(([r]) => r.test(s)) : null, tar = /ne zaman|kaç yılında|hangi (?:yıl|tarih)/.test(s) ? TARIH.find(([r]) => r.test(s)) : null, yer = ne(/(^|\s)(nerede|nerde|nerededir|hangi (?:ülke|şehir|il)\S*)(\s|$)/), tanim = ne(/nedir|kimdir|ne demek|(^|\s)kim$|neye denir/);
  const KON = konular(soru), say = KON[0].concat(W.filter((w) => !BOS.has(w) && (fiilMi(w) || SAHIP.test(w)))), KH = say.filter((w) => !fiilMi(w) && !SAHIP.test(w)), OZ = KH.filter((w) => !TURLU.test(w)), K = (OZ.length ? OZ : KH).map(kok); if (!K.length) return null;
  const TAM = KON.map((k) => k.join('')), birlesik = TAM[0], kisiSor = tar && (tar[1] === 'o' || tar[1] === 'd');
  const sira = sayfalar.map(([h, m], i) => { const b = ayir(h).filter((w) => !BOS.has(w)); return { h, m, p: (TAM.includes(b.join('')) ? 25 : 0) + K.filter((k) => var_(b, k)).length * 10 - (/\(/.test(h) ? 6 : 0) - (kisiSor ? i * 3 : b.length * 2 + i * .5) }; }).sort((a, b) => b.p - a.p);          // başlığı konuyla aynı olan önce; "Sefiller (film, 1995)" sona
  let kendi = false; for (const { h: ham, m: metin } of sira) {
    if (kendi && !ayir(ham).join('').startsWith(birlesik)) continue;          // konunun kendi maddesi bilmiyor: yalnız adı onunla başlayan maddeye bakılır (Beşiktaş → Beşiktaş JK)
    if (!metin || listeMi(metin) || /anlam ayrımı|\banlamına gelebilir|şu anlamlara/.test(metin.slice(0, 200))) continue; const C = cumleler(metin.replace(/\s+/g, ' ')), b = ayir(ham).filter((w) => !BOS.has(w)), ilk = [...b, ...ayir(C[0] || '')]; const ayni = TAM.includes(b.join('')) || birlesik.startsWith(b.join('')) && b.join('').length > 7; if (!C.length || !ayni && !K.every((k) => var_(ilk, k)) && !(kim && K.every((k) => var_(ayir(metin), k)))) continue;
    const baslikta = ayni || K.some((k) => var_(b, k)), ver = (c) => ({ soz: kisalt(c), baslik: ham }), bul = (r, L = C) => L.find((c) => r.test(c));
    if (kim) {          // yapan kişi cümlede açıkça söylenmeli: "… tarafından" ya da "Reşat Nuri Güntekin'in … romanı". Sıradan özel ad yetmez
      const kisi = /\p{Lu}[\p{L}.’'-]+(?:\s+(?:von|van|da|de|di))?(?:\s+\p{Lu}[\p{L}.’'-]*)*\s+tarafından/u, eser = /\p{Lu}\p{L}+(?:\s+\p{Lu}\p{L}+)+['’]\p{L}+\s[^.]*(?:roman|eser|tablo|şiir|öykü|hikâye|kitap|kitab|yapıt|beste)/u;
      const c = C.find((c) => kim[1].test(c) && (kisi.test(c) || eser.test(c) || /\p{Lu}\p{L}+(?:\s+\p{Lu}\p{L}+)*['’]n?[ıiuü]n\s+(?:kurduğu|yazdığı|bulduğu|yaptığı|icat ettiği|keşfettiği|bestelediği)/u.test(c)) && K.every((k) => var_([...ayir(c), ...(baslikta ? b : [])], k))); if (c && (baslikta || var_(ayir(c.slice(0, 60)), K[0]))) return ver(c); continue; }
    if (!baslikta) { if (!var_(ayir(C[0]), K[0])) continue; }
    if ((tar || olcu || yer) && !ayni && !(K.some((k) => var_(ayir(ham.replace(/\(.*/, '')), k)) && K.every((k) => var_(ayir(C[0]), k)) && !ayir(ham.replace(/\(.*/, '')).some((w) => /^(?:merkez|üniversite|metro|liman|valisi|listesi|başkan|seçim|arması|belediye|dönemi|işgal|kayak|savaş|başbakan|cumhurbaşkan|bakanlı|tepe|taburu|havaliman|festival|saha)/.test(w)))) continue;          // sayı ve tarih yalnız konunun kendi maddesinden: Erciyes sorusuna kayak merkezi cevap olmasın
    if (tar) {
      if (tar[1] === 'o' || tar[1] === 'd') { const p = duzle(C[0] + ' ' + (C[1] || '')).match(new RegExp(`\\(([^()]*\\d{3,4}[^()]*)\\)`)); if (p) { const T = p[1].match(new RegExp(G, 'g')) || [], io = p[1].match(new RegExp(`(?:ö\\.|ölüm:?)[^\\d]*(${G})`, 'i'))?.[1], id = p[1].match(new RegExp(`(?:d\\.|doğum:?)[^\\d]*(${G})`, 'i'))?.[1], cift = /[–—-]/.test(p[1]) && T.length >= 2, g = tar[1] === 'o' ? io || (cift && !id ? T[T.length - 1] : cift ? T[T.length - 1] : null) : id || (cift ? T[0] : null); if (g) return { soz: `${ozne(ham)} ${g.trim()} ${/^\d{3,4}$/.test(g.trim()) ? 'yılında' : 'tarihinde'} ${tar[1] === 'o' ? 'öldü' : 'doğdu'}.`, baslik: ham }; } const c = bul(tar[1] === 'o' ? /öl(?:dü|müş)|vefat|hayatını kaybet/i : /doğ(?:du|muş)/i); if (c && /\d{3,4}/.test(c)) return ver(c); continue; }
      const c = C.find((c) => tar[1].test(c) && /(?<![\d.,])\d{3,4}(?![\d.,]*\d|\s*(?:km|m|metre|kişi))/.test(c)); if (c) { const y = ver(c), a = c.match(/\(([^()]*\d{3,4}[^()]*)\)/); if (/\d{3,4}/.test(y.soz)) return y; if (a && a[1].length < 40 && b.length < 6) return { soz: `${ozne(ham)}: ${a[1].trim()}.`, baslik: ham }; } if (ayni) kendi = true; continue;          // tarihsiz cümle tarih sorusunun cevabı değildir; konunun kendi maddesi bilmiyorsa komşu maddeden tarih söylenmez
    }
    if (olcu) { if (!baslikta) continue; const sart = /metre$|kilometre$/.test(s) && !/kare$/.test(s) ? /yüksek|rakım|zirve|uzunlu|boyu|uzak|mesafe|derinli/i : /./, disla = /nüfus/.test(s) ? /merkez nüfus|ilçe/i : /(?:kadar|kısmının|bölümünün|kolunun)\s+(?:olan\s+)?uzunlu|kıyı uzunlu|(?:kısmı|bölümü|kolu)\s+\d/i, F = say.filter((w) => /^(erir|kaynar|donar|yaşar|uçar|koşar|alanı|yüzölçümü|nüfusu|uzunluğu|uzak|büyük|sürer)$/.test(w)).map((w) => /^uzak/.test(w) ? /uzak|mesafe/i : /^alan|^yüzölç/.test(w) ? /alan|yüz ?ölç/i : /^nüfus/.test(w) ? /nüfus|kişi/i : new RegExp(kok(w), 'i')), c = C.find((c) => olcu[1].test(c.replace(/(\d)[.,](?=\d)/g, '$1')) && sart.test(c) && !disla.test(c) && F.every((f) => f.test(c))); if (c && /\d/.test(kisalt(c))) return ver(c); if (ayni) kendi = true; continue; }
    if (yer) { const c = C.slice(0, 2).find((c) => /\p{L}['’](?:n?[dt][ea]|n[ıiuü]n|[ıiuü]n)|bulun|yer al|ilçesi|şehri|kenti|ülke/u.test(c) && /ilçe|il(?:i|inde)(?=\s|$|,|\.)|şehir|şehr|kent|ülke|dağ|göl|nehir|köy|bölge|kale|ada|sit|höyük|kazı|yer al|bulun/i.test(c) && !/yemek|yemeği|futbol|olayı/i.test(C[0])); if (c && baslikta) return ver(c); continue; }
    if (/başkent/.test(s)) { const c = C.find((c) => /başkent/i.test(c)); if (c && baslikta) return ver(c); continue; }
    if (tanim) { if (/\b(?:roman|film|dizi|albüm|şarkı|müzik grubu|video oyunu)/i.test(C[0]) && b.join('') !== birlesik) continue; const L = C.map((c) => kisalt(c)), y = L[0].length < 110 && L[1] && (L[0] + L[1]).length < 260 ? L[0] + ' ' + L[1] : L[0]; return { soz: y, baslik: ham }; }
    return null;
  }
  return null;
}
