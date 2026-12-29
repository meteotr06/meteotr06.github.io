// Sekizinci tur (29.12.2026): sık sorulup bilinmeyenler. Ders, birikim, sağlık, spor, sohbet, telefon.
const say = (n) => new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 }).format(n), S = (x) => +String(x).replace(/\.(?=\d{3}(?:\D|$))/g, '').replace(',', '.');
const google = (q) => ({ soz: 'Bunu kesin söyleyemem, Google’da güncelini gör.', hemen: true, ac: ['Google’da ara', 'https://www.google.com/search?q=' + encodeURIComponent(q)] });
const MUZIK = { soz: 'Başka uygulamadaki müziği ben yönetemem. Ekranı yukarıdan çek, düğmeler bildirim çubuğunda.' };
const ELEMENT = 'hidrojen helyum lityum berilyum bor karbon azot oksijen flor neon sodyum magnezyum alüminyum silisyum fosfor kükürt klor argon potasyum kalsiyum'.split(' ');
const Ad = (x) => x[0].toLocaleUpperCase('tr-TR') + x.slice(1);
const DUNYA = '^(?:peki )?(?:dünyanın |dünyadaki |yeryüzünün |yeryüzündeki )?', SON = '(?: (?:hangisi(?:dir)?|hangi \\S+|neresi(?:dir)?|ne(?:dir)?))?$';
const COGRAFYA = [
  ['en büyük okyanus(?:u)?', 'Büyük Okyanus, yani Pasifik.'], ['en küçük okyanus(?:u)?', 'Arktik, yani Kuzey Buz Okyanusu.'],
  ['en büyük kıta(?:sı)?', 'Asya.'], ['en küçük kıta(?:sı)?', 'Avustralya.'],
  ['en derin göl(?:ü)?', 'Rusya’daki Baykal Gölü, yaklaşık 1.640 metre.'], ['en derin (?:yer(?:i)?|nokta(?:sı)?|çukur(?:u)?)', 'Büyük Okyanus’taki Mariana Çukuru, yaklaşık 11 kilometre.'],
  ['en büyük göl(?:ü)?', 'Hazar Gölü, büyüklüğünden Hazar Denizi denir.'], ['en büyük ada(?:sı)?', 'Grönland.'],
  ['en büyük çöl(?:ü)?', 'Antarktika, soğuk bir çöldür. Sıcak çöllerin en büyüğü Sahra.'], ['en küçük ülke(?:si)?', 'Vatikan.']].map(([x, y]) => [new RegExp(DUNYA + x + SON), y]);
const TAKIM = { futbol: 11, basketbol: 5, voleybol: 6, hentbol: 7 };
const SAAT = { dört: 4, beş: 5, altı: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10 };
// [kalıp, söz, ek alanlar]; kalıplar sözün bütününe ya da belli bir derde bakar
const SOZLER = [
  [/^mol kütlesi(ni)? .*(bulun|hesapla|bulur|buluy)\S*|^mol kütlesi nasıl\S*( \S+)?$/, 'Formüldeki her atomun atom kütlesini sayısıyla çarpıp topla. Su için 2 × 1 + 16 = 18 gram bölü mol.'],
  [/^(peki )?(türkiye )?(cumhuriyet(i|ini)? )?kim kurdu( cumhuriyeti)?$|^(türkiye )?cumhuriyet(i|ini) kim kurdu$|^kim kurdu (türkiye )?cumhuriyetini?$/, 'Mustafa Kemal Atatürk’ün önderliğinde kuruldu. Cumhuriyet 29 Ekim 1923’te ilan edildi.', { tam: /cumhuriyet/ }],
  [/^fotosentez (olayı )?(bitkinin )?(nerede|neresinde|hangi organelde) ?(olur|yapılır|gerçekleşir)?$/, 'Daha çok yapraklarda, hücrelerin kloroplast denen bölümünde olur. Işığı klorofil tutar.'],
  [/^mercimek (çorbası )?tarifi( ver| söyle)?$/, 'Bir bardak kırmızı mercimeği soğan ve havuçla altı bardak suda yumuşayana kadar pişir. Blenderdan geçir, tuzunu at; üstüne naneli yağ yakışır.'],
  [/(^|\s)tost(ta|un)? (kaç kalori|kalorisi)/, 'Kaşarlı bir tost kabaca 250-400 kalori. Ekmeğe, peynire ve yağa göre değişir.'],
  [/gece .*(atıştır|acık)\S*/, 'Yoğurt, bir meyve ya da bir avuç kuruyemiş yeter. Yatmaya yakın ağır ve çok şekerli yeme.'],
  [/kahve.*(uyu|uyku)|(öğleden sonra|akşam|gece|yatmadan) .*kahve.*(içilir|içsem|içmeli|olur)/, 'Öğleden sonra kahve içme. Kafein saatlerce etkili kalır, uykunu kaçırabilir.'],
  [/günde (kaç (bardak|litre)|ne kadar) su|su (ne kadar|kaç bardak) içmeli/, 'Günde yaklaşık 8 bardak iyi bir hedef. Sıcakta ve sporda artır.'],
  [/burnum (tıkandı|tıkalı|tıkanık)/, 'Tuzlu suyla burnunu temizle, ılık bir şeyler iç, başını yüksekte tut. Bir haftada geçmezse doktora görün.', { duygu: 'uzgun' }],
  [/diz(imi|im) .*(çarptım|vurdum|şişti)|^dizimi (çarptım|vurdum)/, 'Dizini dinlendir, beze sarılı buzu 15 dakika tut. Üstüne basamıyorsan ya da şişlik geçmezse doktora görün.', { duygu: 'uzgun' }],
  [/göz(üm|lerim) .*(yanıyo|ağrıyo|yoruldu|acıyo)\S* .*(ekran|telefon|bilgisayar)|(ekran|telefon|bilgisayar)\S* .*göz(üm|lerim) (yan|ağrı|yorul|acı)\S*/, '20-20-20 yap: 20 dakikada bir, 20 saniye 6 metre uzağa bak. Geçmezse ya da bulanık görürsen göz doktoruna görün.'],
  [/(sırtım|belim|boynum) ağrı\S* .*otur|otur\S* .*(sırtım|belim|boynum) ağrı/, 'Yarım saatte bir kalkıp yürü ve gerin, ekran göz hizasında olsun. Geçmezse doktora görün.', { duygu: 'uzgun' }],
  [/^boyum (daha |hâlâ |hala )?(uzar|uzayacak) m[ıi]( \S+)?$/, 'Ergenlikte uzama çoğu kişide sürer, kızlarda genelde erkeklerden önce durur. Kesin cevabı doktor büyüme eğrine bakarak verir.'],
  [/^şınav nasıl (çek|yap)\S*$/, 'Eller omuz genişliğinde, vücudun düz; göğsün yere yaklaşana kadar in ve kalk. Zorsa dizlerini yere koyarak başla.'],
  [/^karın kası (için )?(ne yapayım|ne yapmalıyım|nasıl (yaparım|olur|çıkar))$/, 'Mekik, plank ve bacak kaldırmayı haftada üç gün yap. Kasın görünmesi için düzenli beslenme de gerekir.', { secenek: ['Günde kaç tane'] }],
  [/^günde kaç tane( yapayım| yapmalıyım)?$|^kaç tane (yapayım|yapmalıyım)$|^(günde )?kaç (tane )?(şınav|mekik) \S*(yim|yım|meliyim|malıyım)$/, 'Şınav ve mekikte zorlanmadan yapabildiğin sayıyla üç tur başla, her hafta biraz artır. Ağrı olursa bırak.'],
  [/^(benim )?canım çok sıkkın( ya)?$/, 'Üzüldüm. Anlatmak istersen dinlerim, güvendiğin birine de anlat.', { duygu: 'uzgun' }],
  [/sınav stresi|sınav(dan| için)? çok (korkuyorum|heyecanlıyım|stresliyim)/, 'Heyecanlanman önemsediğini gösterir. Dört sayarak nefes al, altı sayarak ver; beş kez yap.', { secenek: ['Nefes egzersizi yaptır'] }],
  [/^(bana )?(bir )?nefes (egzersizi|çalışması) (yaptır\S*|yapalım)( bana)?$/, 'Rahat otur, burnundan dört say al, ağzından altı say yavaşça ver. Bunu beş kez tekrarla.'],
  [/^(yarın )?(ben )?okula (gitmek istemiyorum|gidesim yok)$/, 'Öyle günler olur. Seni sıkan bir şey varsa anlat, güvendiğin bir büyüğe de söyle.', { duygu: 'uzgun' }],
  [/^bugün(üm)? (çok )?güzel(di| geçti)$/, 'Buna sevindim, böyle günler iyi gelir.', { duygu: 'mutlu' }],
  [/^(sence )?(ben )?başarabilir miyim( sence)?$/, 'Düzenli çalışırsan şansın çok artar. Küçük bir hedef seç ve bugün başla.'],
  [/^(çok )?güzelmiş$/, 'Beğendiğine sevindim.', { duygu: 'mutlu' }],
  [/^(muhittin )?sen (çok )?(akıllı|zeki) m[ıi]s[ıi]n$/, 'Bazı işlerde iyiyim ama her şeyi bilmem. Emin değilsem söylerim.'],
  [/^(gece|karanlık|koyu) (modu?|tema)\S* nasıl\S*( \S+)?$/, 'Ekranı yukarıdan iki kez çek, karanlık mod düğmesine bas. Yoksa ayarlarda Ekran bölümüne bak.'],
  [/^konum(um|umu|u)?( \S+[ae])? (nasıl (gönder|atar|atıl|yolla)\S*( \S+)?|gönder|yolla|at)$/, 'WhatsApp’ta kişiyi aç, ataş işaretine bas. Konum’u seçip gönder.', { gonder: 1 }]];

export function sekizinci(s, ham, android, d, Y, once) {
  if (once || /(^|\s)(youtube|video|harita)/.test(s)) return null;
  let m;
  const son = /^(not|bunu|şunu|aklında|hatırlat)(?=\s)|(^|\s)(yaz|not al|not et|hatırlat|mesaj at|gönder|diye sor\S*)$/.test(s);
  for (const [x, y, ek] of SOZLER) if (x.test(s) && (!son || ek?.gonder) && (!ek?.tam || ek.tam.test(s))) { const { tam, gonder, ...e } = ek || {}; return { soz: y, ...e }; }
  if (son) return null;
  const q = Y.rakam(s);
  // takdir, teşekkür
  if (/(^|\s)(takdir|teşekkür)/.test(s) && /ortalama|puan|belge|kaçtan|kaçla|kaç ile/.test(s)) {
    const n = (m = q.match(/(\d+(?:[.,]\d+)?)(?= (?:ortalama|puan|ile|la|le))/)) ? S(m[1]) : null;
    if (n !== null && n <= 100 && /alır|alabil|olur|geliyo|gelir/.test(s)) return { soz: n >= 85 ? `${say(n)} ortalama takdire yeter; takdir 85’ten başlar.` : n >= 70 ? `${say(n)} ortalama teşekkür aralığında; takdir 85’ten başlar.` : `${say(n)} ortalama belgeye yetmiyor; teşekkür 70’ten başlar.` };
    return { soz: 'Teşekkür 70’ten, takdir 85’ten başlar. Devamsızlık gibi ek şartları okuluna sor.' };
  }
  // ağırlık
  if (/newton/.test(s) && (m = q.match(/(\d+(?:[.,]\d+)?) ?(?:kg|kilo|kilogram)(?:luk|lık)?(?=\s).*newton/)) && !/kuvvet|ivme/.test(s)) { const k = S(m[1]); return { soz: `Yer çekimi ivmesini 10 alırsak ${say(k * 10)} newton.` }; }
  for (const [x, y] of COGRAFYA) if (x.test(s)) return { soz: y };
  if (/^(?:peki )?türkiyenin en küçük (ili|şehri)( hangisi| neresi)?$/.test(s)) return { soz: 'Yüzölçümünde en küçük il Yalova.' };
  // atom numarası
  if ((m = q.match(/^atom numarası (\d+) olan(?: element)?(?: (?:ne|nedir|hangisi))?$/))) return ELEMENT[+m[1] - 1] ? { soz: `${Ad(ELEMENT[+m[1] - 1])}.` } : google(s);
  if ((m = s.match(/^(?:peki )?(\S+?)(?:[ıiuü]n|n[ıiuü]n)? atom numarası(?: (?:kaç\S*|ne|nedir))?$/))) { const w = s.replace(/^peki /, '').split(' ')[0], i = ELEMENT.findIndex((e) => w === e || w.startsWith(e) && /^n?[ıiuü]n$/.test(w.slice(e.length))); return i < 0 ? google(s) : { soz: `${Ad(ELEMENT[i])} elementinin atom numarası ${i + 1}.` }; }
  if ((m = q.match(/^(?:fahrenhayt|fahrenheit) (\d+(?:[.,]\d+)?) (?:kaç )?(?:derece|santigrat)(?: (?:eder|yapar))?$/))) return { soz: `${say(Math.round((S(m[1]) - 32) * 50 / 9) / 10)} santigrat derece eder.` };
  // birikim ve harçlık
  { const a = q.match(/(ayda|haftada|günde) (\d[\d.,]*) (?:lira |tl )?(?:biriktir|kenara|ayır|koy)/), h = q.match(/(\d[\d.,]*) (?:lira|tl)(?:ya|ye|yı|lık)?(?: için)? (?:kaç (ayda|haftada|günde)|(?=(?:ayda|haftada|günde) \d))/), b = q.match(/kaç (ayda|haftada|günde)/);
    if (a && h && b && a[1] === b[1] && !/faiz/.test(s)) { const p = S(a[2]), t = S(h[1]); if (p > 0 && t > 0) return { soz: `${say(Math.ceil(t / p))} ${{ ayda: 'ayda', haftada: 'haftada', günde: 'günde' }[b[1]]} olur.` }; } }
  if ((m = q.match(/^(haftalık|aylık) harçlığım (\d[\d.,]*)(?: lira| tl)? günde (?:ne kadar|kaç)/))) { const g = m[1] === 'haftalık' ? 7 : 30, n = S(m[2]); return { soz: `${g} güne bölersen günde yaklaşık ${say(Math.floor(n / g))} lira.` }; }
  // kaçta yatayım: 14-17 yaş 8-10 saat
  if (/kaçta (yat|uyu)/.test(s) && (m = q.match(/(?:^|\s)(\d{1,2}|dört|beş|altı|yedi|sekiz|dokuz|on)( buçuk)?(?:[dt][ea]| de| da| te| ta)? (?:\S+ )?(?:kalk|uyan)/))) {
    const h = SAAT[m[1]] ?? +m[1], dk = m[2] ? '30' : '00', yat = (u) => `${String((h - u + 24) % 24).padStart(2, '0')}.${dk}`;
    if (h >= 4 && h <= 11) return { soz: `${yat(10)} ile ${yat(8)} arasında uyumuş ol. 14-17 yaşta 8-10 saat uyku gerekir.` };
  }
  // takım
  if (/kaç (kişi|oyuncu)/.test(s) && (m = s.match(/(futbol|basketbol|voleybol|hentbol)/)) && !/salon|plaj|halı/.test(s)) return { soz: `Sahada her takımdan ${TAKIM[m[1]]} oyuncu olur${m[1] === 'futbol' || m[1] === 'hentbol' ? ', kaleci dahil' : ''}.` };
  if (/dünya kupasını .*kim (aldı|kazandı)|son dünya kupası/.test(s)) return google(s);
  // telefon
  if (/^(durdur|durdur şunu|şunu durdur|devam et|sıradaki|(sıradaki|sonraki|önceki) şarkı)$/.test(s)) return MUZIK;
  if (/^(karanlık|koyu) mod(a|u)? (al|geç)\S*$/.test(s)) return Y.coz('karanlık modu aç');
  if (/^(telefonu )?uçak moduna (al|geç)\S*( telefonu)?$/.test(s)) return Y.coz('uçak modu aç');
  if (/^dizi tavsiyesi( ver)?( bana)?$/.test(s)) return Y.coz('bana dizi öner');
  return null;
}
