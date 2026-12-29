// Dokuzuncu tur (29.12.2026): konuşma dilini düzeltir, önceki söze bağlar, harcama defteri. Kaydedilen not ve mesajın içi değişmez.
const GUN = 'pazartesi|salı|çarşamba|perşembe|cuma|cumartesi|pazar', para = (n) => new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 }).format(n), sayi = (x) => +x.replace(/\.(?=\d{3}(?:\D|$))/g, '').replace(',', '.');
const ISTEK = /(^|\s)(al|aç|çal|yaz|kur|ara|bul|sor|yap|söyle|anlat|göster|kapat|başlat|durdur|ekle|sil|oku|tut|ver|at|bak|çevir|hatırlat|dürt|uyandır|söndür|yak|koy|gönder|öner|öğret|hesapla)s[ae]n[ae]( ya| bana| bi)?$/;
export function duzelt(ham, once, kucuk, rakam) {
  let s = kucuk(ham), m; const ilk = s;
  if (/^\S+[ae] .+ (yaz|de|söyle|gönder|at)$/.test(s) && !/takvim|yapılacak/.test(s)) return ham;          // mesajın içi kullanıcınındır
  s = s.replace(/(^|\s)(?:dakka|dakika)l[ıi]k(?=\s|$)/g, '$1dakika').replace(/(^|\s)dakka(?=\s|$)/g, '$1dakika').replace(/(\d|yarım|bir|iki|üç) saatlik (?=süre|sayaç|sayac)/, '$1 saat ');
  s = s.replace(ISTEK, '$1$2').replace(/ (?:kurar|alır|açar|yapar|yazar|başlatır|hatırlatır|çalar|söyler) ?m[ıi]s[ıi]n$/, (t) => ' ' + { kurar: 'kur', alır: 'al', açar: 'aç', yapar: 'yap', yazar: 'yaz', başlatır: 'başlat', hatırlatır: 'hatırlat', çalar: 'çal', söyler: 'söyle' }[t.trim().split(' ')[0].replace(/m[ıi]s[ıi]n$/, '')]);
  s = s.replace(/^(?:beni )?(?:bi |bir )?(.+? (?:dakika|saat) sonra) (?:beni )?dürt$/, '$1 haber ver').replace(/^(?:bana )?(.+?) (?:dakika)? ?(?:sayaç|sayac|sayacı|geri sayım) (?:başlat|kur|aç|tut)$/, (t, a) => (/\d/.test(rakam(a)) ? a.replace(/ dakika$/, '') + ' dakika süre tut' : t)).replace(/^(?:bir |bi )?pomodoro(?: kur| başlat| yap| aç)?$/, '25 dakika ders çalış');
  s = s.replace(/^bura(?:dan|ya) (.+?)(?:y[ae]|[ae])? (?:kaç (?:dakika|saat|kilometre|km)|ne kadar)(?: sürer| tutar| uzak)?$/, (t, a) => a + (/[aeıioöuü]$/.test(a) ? 'y' : '') + (/[aıou][^aeıioöuü]*$/.test(a) ? 'a' : 'e') + ' nasıl giderim');
  if ((m = s.match(new RegExp(`^((?:bugün|yarın|öbür gün|bu |haftaya |${GUN}).*) (?:takvime|takvimime) (?:yaz|ekle|kaydet)$`))) || (m = s.match(/^(?:takvime|takvimime) (.+) (?:yaz|ekle|kaydet)$/))) s = m[1].replace(/(^|\s)(pazartesi|salı|çarşamba|perşembe|cuma|cumartesi|pazar) günü/, '$1$2').replace(/ var$/, '') + ' hatırlat';
  if ((m = s.match(/^(?:yapılacaklar(?: listesin?[ea]| listem[ea])?|yapılacaklara) (.+?)(?:y?[ıiuü])? (?:ekle|yaz|koy)$/)) || (m = s.match(/^(.+?) (?:yapılacaklar(?: listesin?[ea])?|yapılacaklara) (?:ekle|yaz|koy)$/))) s = 'not al ' + m[1].replace(/m[ae]y$/, (t) => (t[1] === 'a' ? 'mak' : 'mek'));
  s = s.replace(/^(.*\S )?(atm|eczane|market|hastane|durak|benzinlik|cami|kafe) (?:nerde|nerede|nerdedir)(?: burada| buralarda)?$/, 'en yakın $2').replace(/^alışveriş listesini (sil|temizle|boşalt)$/, 'listeyi $1').replace(/^(?:en )?sonuncuyu (?:sil|çıkar)$/, 'son ekleneni sil');
  s = s.replace(/^(?:sen )?(?:az önce )?ne (?:dedin|diyorsun)(?: (?:anlamadım|duymadım|anlayamadım))+$|^(?:anlamadım|duymadım) (?:ne dedin|bir daha söyle|tekrar et|tekrarla)$|^tekrar et(?:er misin)?$/, 'tekrarla');
  if (once) {
    const e = once.s, son = once.soz.match(/^(-?\d[\d.]*(?:,\d+)?) (?:eder|yapar)/)?.[1], q = rakam(s), eq = rakam(e);
    if (son && /yüzde|%/.test(e) && /indirim\S*|kaça gelir|geriye ne kalır|kalan ne/.test(s) && (m = eq.match(/(\d[\d.,]*) ?(?:lira|tl|nin|nın|nun|nün|in|ın|un|ün)/))) s = `${m[1]} eksi ${son.replace(/\./g, '')}`;
    else if (son && (m = q.match(/^(?:bundan|ondan|şundan) (\d[\d.,]*)\S* (?:çıkar|düş)$/))) s = `${son.replace(/\./g, '')} eksi ${m[1]}`;
    else if (son && (m = q.match(/^(\d+) (?:tanesi|tane)(?: ne kadar| kaç| kaça)?$/)) && !/yüzde|\S+m? listesi/.test(e)) s = `${son.replace(/\./g, '')} çarpı ${m[1]}`;
    else if (/^(?:peki )?(?:onu )?kim kurdu$/.test(s) && /cumhuriyet/.test(e)) s = 'cumhuriyeti kim kurdu';
    else if (/^(?:peki )?nerede (?:yapılır|olur|gerçekleşir)$/.test(s) && (m = e.match(/^(\S+) (?:nedir|ne|ne demek|nasıl olur)$/))) s = `${m[1]} nerede olur`;
    else if (/^(?:peki )?(?:kaç dakikada|ne kadar sürede|ne kadarda) (?:olur|pişer|hazır olur)$/.test(s) && (m = e.match(/^(?:bana )?(\S+(?: \S+)?) (?:nasıl yapılır|tarifi.*|nasıl pişer)$/))) s = `${m[1]} kaç dakikada olur`;
    else if (/^(?:peki )?(?:o )?ne zamandı(?: o)?$|^(?:o )?hangi gündü$/.test(s) && /not (al|et)|(^|\s)var$/.test(e)) s = 'notlarımı oku';
    else if (/^(?:bunu |onu )?(?:bir )?cümle(?:de| içinde)? (?:kullan|kur)|örnek cümle/.test(s) && (m = e.match(/^(\S+) ingilizce/))) s = `${m[1]} ingilizce cümle`;
    else if (/^(?:yok|hayır|dur|pardon) \S/.test(s) && /alarm|uyandır|kaldır/.test(e) && /\d|bir|iki|üç|dört|beş|altı|yedi|sekiz|dokuz|on/.test(s)) s = s.replace(/^(?:yok|hayır|dur|pardon) /, '');
    else if (/^(?:geriye )?ne kaldı$/.test(s) && /liste/.test(e + once.soz.toLocaleLowerCase('tr'))) s = 'listede ne var';
  }
  return s === ilk ? ham : s;
}
const TUTAR = '(\\d[\\d.,]*) ?(?:lira|tl|₺)';
export function dokuzuncu(s, d, Y, once) {
  if (once) return null; let m; const q = Y.rakam(s), H = d.harcama ??= [], bas = (n) => { const g = new Date(); g.setHours(0, 0, 0, 0); g.setDate(g.getDate() - n); return +g; }, top = (t) => H.filter((x) => x.z >= t).reduce((a, x) => a + x.t, 0);
  // harcama defteri: yalnız bu telefonda
  if ((m = q.match(new RegExp(`^(?:harcama(?:ya|lara|larıma)? (?:yaz|ekle|not al)|harcama) (?:${TUTAR} (.+)|(.+) ${TUTAR})$`))) || (m = q.match(new RegExp(`^(?:bugün )?(?:${TUTAR}\\S* (.+)|(.+?)(?:y?[ae])? ${TUTAR}) (?:harcadım|verdim|ödedim|harcama yaz|harcamaya yaz|harcamaya ekle|harcamalara ekle|harcama ekle)$`)))) {
    const t = sayi(m[1] || m[4]), n = (m[2] || m[3] || '').replace(/(?:^| )(?:harcama(?:ya|lara)?|için|bugün)(?= |$)/g, '').replace(/(\S{3,}?)(?:y[ae]|[ae])$/, (a, b) => (/^(ekmeğ|ekmek|yemeğ|döner|kahve|market|otobüs|taksi|oyun|kitap|kitab|çiçeğ|bisküvi)$/.test(b) ? b.replace(/ğ$/, 'k').replace(/^kitab$/, 'kitap') : a)).trim().replace(/(^|\s)(ekme|yeme|çiçe|böre|çöre|kab)ğ$/, '$1$2k').replace(/(^|\s)kitab$/, '$1kitap');
    if (t > 0 && t < 1e7 && !/para ?üstü/.test(s)) { H.push({ t, n, z: Date.now() }); if (H.length > 400) H.splice(0, H.length - 400); Y.yaz(d); return { soz: `${para(t)} lira yazıldı${n ? ', ' + n : ''}. Bugün toplam ${para(top(bas(0)))} lira.`, secenek: ['Bugün ne kadar harcadım', 'Son harcamayı sil'] }; } }
  if (/(ne kadar|kaç (?:lira|para)|toplam) (?:para )?harca(dım|mışım|dık)|harcamalarım|harcama(larımı)? (oku|göster|listele)/.test(s)) { const t = /dün/.test(s) ? null : /bu ay|aylık/.test(s) ? new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime() : /hafta/.test(s) ? bas((new Date().getDay() + 6) % 7) : bas(0), L = t === null ? H.filter((x) => x.z >= bas(1) && x.z < bas(0)) : H.filter((x) => x.z >= t), ad = t === null ? 'Dün' : /bu ay|aylık/.test(s) ? 'Bu ay' : /hafta/.test(s) ? 'Bu hafta' : 'Bugün'; return L.length ? { soz: `${ad} toplam ${para(L.reduce((a, x) => a + x.t, 0))} lira.`, liste: L.slice(-6).map((x) => `${para(x.t)} lira${x.n ? ' · ' + x.n : ''}`) } : { soz: `${ad} yazdığın harcama yok. “Harcama yaz 85 lira döner” de, tutayım.` }; }
  if (/^son harcama(yı|mı)? (sil|çıkar)$/.test(s)) { const x = H.pop(); Y.yaz(d); return { soz: x ? `${para(x.t)} lira${x.n ? ', ' + x.n : ''} silindi.` : 'Yazılı harcama yok.' }; }
  if (/^son ekleneni sil$/.test(s)) { const x = d.liste.pop(); if (x) { Y.yaz(d); return { soz: `${x[0].toLocaleUpperCase('tr') + x.slice(1)} listeden çıktı.`, liste: d.liste }; } return { soz: 'Listen boş.' }; }
  if (/alarm\S* .*(kaça|kaçta|kaç)\S* .*(kur|ayarla)\S*(muş|dı|tı)|kurulu alarm|alarmlarım(ı)?( göster| neler| aç)?$|^alarmlar(ı göster)?$/.test(s)) return { soz: 'Alarmların telefonun saatinde yazar.', hemen: true, ac: ['Alarmları aç', Y.eylem('android.intent.action.SHOW_ALARMS')] };
  if (/(son |gelen )?(mesaj|whatsapp)\S* (oku|göster)$|kimden mesaj/.test(s) && !/^\S+[ae] /.test(s)) return { soz: 'Mesajlarını göremem, açınca kendin okursun.', ac: ['WhatsApp’ı aç', 'https://wa.me/'] };
  if ((m = s.match(/^(\S+) ingilizce cümle$/))) return { soz: 'Örnek cümleler burada, bas açılsın.', hemen: true, ac: ['Örneklere bak', 'https://tatoeba.org/tr/sentences/search?from=tur&to=eng&query=' + encodeURIComponent(m[1])] };
  return null;
}

// ---- Yanlışından öğrenme. Üç gerçek yol: düzeltme ("hayır, euro kaç dedim"), doğrusunu söyleme ("doğrusu 1923"), bilemediklerini biriktirme.
// Hiçbir şey sorulmadan öğrenilmez; öğrenilen her şey bu telefonda durur ve “neler öğrendin” deyince görünüp silinebilir.
const YANLIS = /^(?:hayır |yok |ya |sen |bu |o |ama )*(?:çok )?(?:yanlış(?: (?:anladın|anlıyorsun|söyledin|söylüyorsun|oldu|bu|cevap|bilgi|biliyorsun|yaptın))?|öyle (?:değil|demedim)|onu (?:demedim|sormadım|istemedim)|bunu (?:demedim|sormadım|istemedim)|alakası yok|ne alaka|saçma(?:ladın|lama|lıyorsun)?|mantıksız(?: konuşuyorsun| oldu)?|(?:beni )?(?:hiç )?anlamadın|anlamıyorsun|yanlışsın|doğru değil(?: bu)?|böyle bir şey istemedim)$/;
export function duzeltme(s, onc) {          // onc: bir önceki söz ve cevap
  let m;
  if (YANLIS.test(s)) return { tur: 'yanlis' };
  if ((m = s.match(/^(?:hayır |yok |ya |pardon |öyle değil )+(?:ben )?(.+?) (?:dedim|demek istedim|demek istemiştim|demiştim|diyorum|sordum)$/)) || (m = s.match(/^(?:ben )(.+?) (?:demek istedim|demek istemiştim|demiştim|dedim|sordum)$/)) || (m = s.match(/^(\S+(?: \S+){0,4}) (?:demek istedim|demek istemiştim)$/))) return m[1].length > 1 && !/^(öyle|onu|bunu|şey|yok|hayır|ne|bir şey)$/.test(m[1]) ? { tur: 'aslinda', soz: m[1] } : { tur: 'yanlis' };
  if (onc && (m = s.match(/^(?:hayır |yok |yanlış |o yanlış )*(?:doğrusu|doğru cevap|cevabı|aslında doğrusu)(?: şu| ise)? (.{2,120})$/))) return { tur: 'dogrusu', soz: m[1] };
  if ((m = s.match(/^(.{3,80}?) (?:diye )?(?:sorarsam|sorunca|sorduğumda|sorarlarsa) (?:bana )?(.{2,120}?) (?:de|dersin|diye cevap ver|söyle)$/))) return { tur: 'bilgi', soru: m[1], soz: m[2] };
  return null;
}
export const eksikYaz = (d, s) => { if (s.length < 4 || s.length > 90 || /\d{6,}/.test(s)) return; const L = d.eksik ??= [], x = L.find((k) => k.s === s); if (x) { x.n++; x.z = Date.now(); } else L.push({ s, n: 1, z: Date.now() }); if (L.length > 60) L.splice(0, L.length - 60); };
export function gelisim(s, d, bilir) {          // bilir(söz): bu söz artık yanıtlanabiliyor mu
  const D = Object.entries(d.ders || {}), B = Object.entries(d.bilgim || {}), E = d.eksik || [];
  if (/^(?:sen )?(?:bugün |şimdiye kadar |benden )?(?:neler|ne|neleri) (?:öğrendin|biliyorsun artık)|^öğrendiklerin(?:i)?(?: göster| neler| say)?$|^ne kadar geliştin$/.test(s)) {
    const yeni = E.filter((x) => bilir(x.s)); const L = [...D.map(([a, b]) => `“${a}” → ${b}`), ...B.map(([a, b]) => `${a}: ${b}`), ...yeni.map((x) => `Artık biliyorum: ${x.s}`)];
    if (yeni.length) d.eksik = E.filter((x) => !yeni.includes(x));
    return { yaz: yeni.length > 0, soz: L.length ? `Senden ${D.length + B.length} şey öğrendim${yeni.length ? `, eskiden bilemediğim ${yeni.length} şeyi de artık biliyorum` : ''}.` : 'Daha bir şey öğretmedin. Yanıldığımda “yanlış anladın” de, oradan başlayalım.', liste: L.slice(-8), secenek: ['Neyi bilmiyorsun', ...(D.length + B.length ? ['Son öğrendiğini unut'] : [])] }; }
  if (/^son öğrendiğini (?:unut|sil)$/.test(s)) { const a = d.sonDers; if (a && (Object.hasOwn(d.ders, a) || Object.hasOwn(d.bilgim || {}, a))) { delete d.ders[a]; if (d.bilgim) delete d.bilgim[a]; d.sonDers = null; return { yaz: true, soz: `“${a}” için öğrendiğimi unuttum.` }; } return { soz: 'Unutacak yeni bir şey yok.' }; }
  if (/^(?:sen )?(?:neyi|neleri|ne) (?:bilmiyorsun|bilemedin|bilemiyorsun|yapamıyorsun)|^bilemediklerin(?:i)?(?: göster| neler)?$|^eksiklerin(?:i)?(?: göster| neler| ne)?$|en çok nerede yanıl/.test(s)) { const L = [...E].sort((a, b) => b.n - a.n).slice(0, 8); return L.length ? { soz: `Bilemediğim ${E.length} söz birikti. Hepsi ayarlarda, “Bilemediklerim” bölümünde. Birini bana öğretebilirsin.`, liste: L.map((x) => (x.n > 1 ? `${x.s} · ${x.n} kez` : x.s)), secenek: L.slice(0, 2).map((x) => `“${x.s}” öğret`) } : { soz: 'Şimdilik bilemediğim bir söz birikmedi.' }; }
  if (/(?:kendini|kendi kendini|kendin) .*(?:geliştir|düzelt|öğren|güncelle)|kendi kendine (?:öğren|geliş)|^(?:daha )?(?:zeki|akıllı) ol$|^hatalarını düzelt$|^(?:öğreniyor|gelişiyor) musun$|^nasıl (?:öğreniyorsun|gelişiyorsun)$/.test(s)) return { soz: `Kendi kodumu yazamam, yazarım dersem yalan olur. Ama yanlışımı söyleyince doğrusunu öğrenirim, bilemediklerimi de biriktiririm. Şu an öğrendiğim ${D.length + B.length}, bilemediğim ${E.length} söz var.`, secenek: ['Neler öğrendin', 'Neyi bilmiyorsun'] };
  if (/^(?:neden|niye|niçin) (?:bilmiyorsun|bilemedin|anlamıyorsun|anlamadın)$/.test(s)) return { soz: 'Yalnız bana yazılmış konuları bilirim, internette senin gibi düşünemem. Cevabı söylersen bir dahakine bilirim.', secenek: ['Sana öğreteyim', 'Neyi bilmiyorsun'] };
  return null;
}
