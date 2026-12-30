// On birinci tur (29.12.2026): hızlı ve yanlış yazılmış sözü düzeltir ("alrm kur 7 ye", "cnm sıkılıyo"). Düzeltilen söz ekranda gösterilir, saklı kalmaz.
// Mesajın, notun ve hatırlatmanın içi, kişi adı ve sil/gönder işleri düzeltilmez: orada kullanıcının yazdığı geçerlidir.
import { ORNEK } from './tur10.js';
const EK = `kaç kaçta kaçıncı ne neden nasıl nerede nereye kim kimsin hangi hangisi neler saat dakika saniye gün hafta ay yıl bugün yarın dün şimdi sonra önce akşam sabah gece öğlen zaman
alarm alarmı kur süre tut say sayaç hatırlat hatırlatıcı kronometre aç açık kapat kapa çal durdur başlat bitir göster oku söyle anlat bul öner yap at kıs yükselt artır azalt ekle çıkar çevir hesapla ara yaz
hava yağmur yağacak yağıyor kar sıcak soğuk rüzgâr derece şemsiye dolar euro sterlin altın gram çeyrek lira kuruş para döviz kur borsa
youtube instagram whatsapp tiktok spotify telegram discord google netflix twitter facebook gmail chrome harita haritalar kamera kamerayı galeri fener feneri müzik müziği ses sesi sesini ekran parlaklık bluetooth internet wifi ayar ayarlar takvim hesap makinesi makinesini rehber tarayıcı oyun uygulama
annem anneme annemi babam babama babamı abim abime abimi ablam ablama ablamı kardeşim kardeşime dedem ninem teyzem halam amcam dayım arkadaşım hocam
canım sıkılıyor sıkıldı sıkıldım üzgünüm mutluyum yorgunum açım acıktım susadım uykum uyuyamıyorum stresliyim korkuyorum moralim bozuk yalnızım
başım karnım midem dişim dizim elim kolum bacağım ayağım gözüm burnum boğazım sırtım belim parmağım ağrıyor ağrım ağrısı kanıyor yandı şişti kestim kesildi ateşim öksürük grip baş karın mide diş diz bel sırt var yok
nasılsın naber napıyorsun yapıyorsun yapabilirsin yapabiliyorsun selam merhaba günaydın geceler akşamlar günler iyi teşekkürler teşekkür ederim sağol görüşürüz hoşça kal adın adım yaşındasın yaşın benim senin sen bana beni sana seni
fıkra şaka bilmece hikâye masal şiir film dizi kitap şarkı yemek tarifi menemen makarna pilav çorba omlet krep kek yumurta patates tavuk tost salata pişirsem yesem içsem izlesem okusam
anlamadım tekrar et devam yavaş hızlı konuş konuşma sus dur dinle yanlış doğru
çarpı kere artı eksi bölü karekök yüzde indirim ortalama toplam çevre alan üçgen kare daire dikdörtgen formülü
ingilizce ingilizcesi almanca türkçe türkçesi demek kelime çeviri elma kitap
matematik fizik kimya biyoloji tarih coğrafya edebiyat ders dersi programı programım sınav sınavı sınavım ödev ödevi okul okullar kapanıyor açılıyor tatil bayram ramazan yılbaşı yılbaşına kaldı takdir teşekkür karne
galatasaray fenerbahçe beşiktaş trabzonspor maç maçı maçlar puan durumu skor
türkiye türkiyenin fransanın almanyanın italyanın ispanyanın japonyanın başkenti başkent nüfusu istanbul ankara izmir istanbulun fethedildi kuruldu kurdu atatürk doğdu öldü osmanlı cumhuriyet
aşk aşkı aşkım ömür ölüm küs küstük taktı arar yazar açar kurar söyler gösterir kapatır kısar bulur okur anlatır çevirir çalar tutar tarar getirir araştırır mısın misin musun müsün eczane eczaneyi hastane market durak durağı yakın nöbetçi nerede yol tarif gidilir giderim konum neredeyim trafik deprem haber haberler
not notlar notlarım notlarımı liste liste̓yi listeyi listesi listesine listemi alışveriş yapılacaklar harcama harcamalarımı ekmek süt motive rapor raporu günlük pil şarj şarjı telefon yazı tura zar`.replace(/̓/g, '').split(/\s+/);
const SAYILAR = 'bir iki üç dört beş altı yedi sekiz dokuz on yirmi otuz kırk elli altmış yetmiş seksen doksan yüz bin milyon milyar buçuk yarım çeyrek'.split(' ');          // sayı sözü yanlış yazılmış sayılmaz ("iki" → "iyi" olmuştu)
const KISA = { kc: 'kaç', kç: 'kaç', zmn: 'zaman', zmnn: 'zaman', cnm: 'canım', bnm: 'benim', snn: 'senin', tmm: 'tamam', nsl: 'nasıl', nsıl: 'nasıl', hva: 'hava', bgn: 'bugün', yrn: 'yarın', ykn: 'yakın', nrde: 'nerede', nrd: 'nerede', nerde: 'nerede', dgl: 'değil', dğl: 'değil', gnydn: 'günaydın', ing: 'ingilizce', matmatik: 'matematik', krat: 'kere', kat: 'kat', napıyosn: 'napıyorsun', napıyosun: 'napıyorsun', sıkılıyo: 'sıkılıyor', açm: 'açım', siir: 'şiir', saka: 'şaka', hikye: 'hikâye', hikaye: 'hikâye', zr: 'zar', şka: 'şaka', flm: 'film', onr: 'öner', yapabiliyosun: 'yapabilirsin', yapabiliyorsun: 'yapabilirsin', yapıyosn: 'yapıyorsun', yapıyosun: 'yapıyorsun', kanıyo: 'kanıyor', ağrıyo: 'ağrıyor', agrıyo: 'ağrıyor', agrım: 'ağrım', dogdu: 'doğdu', kapanıyo: 'kapanıyor', açılıyo: 'açılıyor', uyuyamıyom: 'uyuyamıyorum', yourube: 'youtube', selm: 'selam', anlt: 'anlat' };
const UNLU = /[aeıioöuüâîû]/, BIRIM = /^(tl|kg|gr|mg|km|cm|mm|lt|ml|dk|sn|tv|pc|gb|mb|kdv|pdf|sms|tyt|ayt|lgs|yks|ptt|tdk|wp|slm|mrb|tşk|nbr|vb|vs)$/;
let S = null, KOK = null;
function kur() { S = new Set([...ORNEK.join(' ').split(/\s+/), ...EK, ...SAYILAR].filter((w) => /^[a-zçğıöşüâ]+$/.test(w))); KOK = [...S].filter((w) => w.length > 2); }
const duz = (w) => w.replace(/[ıîi]/g, 'i').replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/[öo]/g, 'o').replace(/[üu]/g, 'u').replace(/â/g, 'a');
function uzak(a, b, en) {          // yer değiştirme de tek yanlış sayılır
  if (Math.abs(a.length - b.length) > en) return 9; const D = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]); for (let j = 1; j <= b.length; j++) D[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) D[i][j] = Math.min(D[i][j], D[i - 2][j - 2] + 1); }
  return D[a.length][b.length];
}
// Türkçede olmayan ses dizilişi: ünlüsüz söz, yan yana üç ünsüz, sonda söylenmeyen ikili. Böyle bir söz kesin yanlış yazılmıştır
export const bozuk = (w) => /^[a-zçğıöşüâ]{2,}$/.test(w) && !BIRIM.test(w) && (!UNLU.test(w) || /[^aeıioöuüâ]{4}|[aeıioöuüâ](?![lnr][tkçpsc]|r[fmdbj]|l[mfp]|[sşfkp]t|ks|ps|n[dgsk]|rs|ht|vr|str)[^aeıioöuüâ]{3}[aeıioöuüâ]|[bcçdgğhjklmnpqrsştvyz](?:[^aeıioöuüâ])$/.test(w) && !/(?:[lnr][tkçpsc]|rf|rm|lm|lf|st|şt|ft|kt|ks|ps|pt|nd|ng|rs|ns|ht|ff|ss|ll|rz|rd|rb|rj|lp|vk|yt|ym|kk|tt|zm|hr|br|kr|tr|yn|yl|sm|ık)$/.test(w) || /[^aeıioöuüâ]{3}(?=$)/.test(w));
function bul(w, siki) {
  const tek = w.replace(/([a-zçğıöşü])\1{2,}/g, '$1'); if (tek !== w) return bul(tek, siki) || tek;
  if (KISA[w]) return KISA[w]; if (S.has(w) || BIRIM.test(w) || !/^[a-zçğıöşüâ]+$/.test(w)) return null;
  const dw = duz(w), ayni = KOK.filter((x) => duz(x) === dw); if (ayni.length) return ayni[0]; if (w.length < 3) return null;
  if (/^(?:bir|iki|üç|dört|beş|altı|yedi|sekiz|dokuz|on|yirmi|otuz|kırk|elli|altmış|yetmiş|seksen|doksan|yüz|bin)(?:'?[ıiuüaeyn]|[dt][ae]n?|[yns][ıiuüae]n?|l[ıiuü]k|ş[ae]r|[ıiuü]nc[ıiuü])*$/.test(w)) return null; const en = w.length > 6 && !siki && (bozuk(w) || w.length > 8) ? 2 : 1;          // iki harf birden değişecekse söz kesin bozuk olmalı ("kurstan" → "kurban" olmuştu)
  let iyi = [], e = en + 1;
  for (const x of KOK) { const dx = duz(x); if (dx[0] !== dw[0] && !(w.length > 4 && dx.at(-1) === dw.at(-1))) continue; const u = uzak(dw, dx, en) + (dx[0] === dw[0] ? 0 : .3) + (dx.at(-1) === dw.at(-1) ? 0 : .15) + (dw.length < dx.length ? 0 : .1); if (u < e - .01) { e = u; iyi = [x]; } else if (Math.abs(u - e) <= .01) iyi.push(x); }
  if (!iyi.length || w.length === 3 && !bozuk(w) && siki) return null; return iyi.length === 1 || new Set(iyi.map((x) => x.slice(0, 4))).size === 1 ? iyi[0] : null;
}
const ICERIK = /^(not al|not et|yapılacak|şunu yaz)|(^|\s)(mesaj|yaz|dersem|deyince|adım|ismim|numarası|öğret|çevir|sil|gönder)(?=\s|$)|\d{5,}|[“”"]/;
// siki: söz anlaşılmadan ÖNCE; yalnız kesin bozuk kelimeler düzelir. gevşek: söz anlaşılmadıysa; sözlükte olmayan her kelime denenir
export function yazim(s, siki) {
  if (s.length > 90 || ICERIK.test(s)) return null; if (!S) kur(); const K = s.split(' '); let n = 0;
  const L = K.map((w, i) => { if (/^\d/.test(w) || (siki && !bozuk(w) && !KISA[w] && !/(.)\1\1/.test(w))) return w; if (siki && i < K.length - 1 && /^(ara|arasana)$/.test(K.at(-1)) && !bozuk(w)) return w; const y = bul(w, siki); if (y && y !== w) { n++; return y; } return w; });
  return n ? L.join(' ') : null;
}
