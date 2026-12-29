// Onuncu tur (29.12.2026): anlamadığı sözü bildiği işlerin en yakınıyla karşılaştırır ve SORAR; kendiliğinden yapmaz. "Evet" denirse yapar ve öğrenir.
// Arama, mesaj, silme ve para işi bu listeye GİRMEZ: yanlış tahmin bunlarda pahalıdır.
export const ORNEK = `hava nasıl|yarın hava nasıl|yağmur yağacak mı|hava durumu ankara|rüzgâr var mı|kar yağacak mı|şemsiye alayım mı
saat kaç|bugün günlerden ne|bugün ayın kaçı|yılbaşına kaç gün kaldı|okullar ne zaman kapanıyor|yarıyıl tatili ne zaman|ramazan ne zaman|kurban bayramı ne zaman
sabah 7ye alarm kur|10 dakika süre tut|kronometre başlat|pomodoro başlat|yarın 9da ödevi hatırlat|hatırlatıcılarımı göster|alarmları göster
dolar kaç lira|euro kaç lira|sterlin kaç lira|altın kaç lira|gram altın ne kadar|100 dolar kaç lira|döviz kurları
notlarımı oku|not al|alışveriş listesini oku|yapılacaklar listesini göster|harcamalarımı göster|bugün ne kadar harcadım
youtube aç|instagram aç|whatsapp aç|kamerayı aç|fotoğraf çek|galeriyi aç|haritayı aç|spotify aç|ayarları aç|hesap makinesini aç|takvimi aç|tarayıcıyı aç|play store aç
feneri aç|feneri kapat|wifi ayarlarını aç|bluetooth ayarlarını aç|parlaklık ayarını aç|ses ayarını aç|pil durumu ne|pilim yüzde kaç|telefonun şarjı kaç|interneti aç|telefonu sessize al|karanlık modu aç|ekran görüntüsü nasıl alınır|depolama alanı ne kadar|uçak modunu aç
en yakın eczane nerede|nöbetçi eczane|en yakın hastane nerede|en yakın market nerede|en yakın otobüs durağı nerede|neredeyim|eve yol tarifi
bana film öner|dizi öner|kitap öner|şarkı öner|oyun öner|yemek öner|bugün ne pişirsem|menemen nasıl yapılır|makarna nasıl yapılır|pilav nasıl yapılır|kek tarifi
şaka yap|fıkra anlat|bilmece sor|bir bilgi ver|canım sıkılıyor|beni güldür|yazı tura at|zar at|rastgele sayı söyle|sayı tahmin oyunu oynayalım|taş kağıt makas oynayalım|şiir oku|hikâye anlat|motive et beni
yüzde hesapla|yüzde 20 indirim hesapla|kdv hesapla|ortalama hesapla|hesabı kişi sayısına böl|takdir teşekkür kaç puan|kaç kalori|boy kilo endeksi hesapla|yaşımı hesapla
üçgenin alanı nasıl bulunur|dairenin alanı nasıl bulunur|dikdörtgenin çevresi|pisagor teoremi|kinetik enerji formülü|hız formülü|kuvvet formülü|suyun formülü|fotosentez nedir|mitoz nedir|fiilimsi nedir|osmanlı ne zaman kuruldu|istanbul ne zaman fethedildi|cumhuriyet ne zaman kuruldu|türkiyenin en yüksek dağı|dünyanın en büyük okyanusu|fransanın başkenti
elma ingilizcesi ne|ingilizce günaydın nasıl denir|almanca teşekkür ederim|bunu ingilizceye çevir
başım ağrıyor|elim yandı|burnum kanıyor|karnım ağrıyor|parmağımı kestim|acil numaralar|düştüm dizim kanıyor|uyuyamıyorum|çok stresliyim|üzgünüm
galatasaray maçı ne zaman|fenerbahçe maçı ne zaman|beşiktaş maçı ne zaman|puan durumu|maç sonuçları
günlük raporu oku|neler yapabilirsin|adın ne|nasılsın|seni kim yaptı|neler öğrendin|neyi bilmiyorsun|sesini değiştir|daha yavaş konuş|son haberler|trafik nasıl|deprem oldu mu|müzik aç|ders programı|tekrar et`.split(/[|\n]/);
const IPTAL = /^(bir|bu|şu|o|de|da|mi|mı|ne|ve|ile|için|bana|beni|ya|çok|daha|şey|var|yok|et|yap|hadi|lütfen)$/;
function parca(s) { const m = new Map(); for (const w of s.replace(/[^a-zçğıöşüâ0-9 ]/g, ' ').split(/\s+/).filter((w) => w && !IPTAL.test(w))) { const x = `^${w.slice(0, 9)}$`; for (let n = 2; n <= 4; n++) for (let i = 0; i + n <= x.length; i++) { const p = x.slice(i, i + n); m.set(p, (m.get(p) || 0) + (i === 0 ? 1.6 : 1)); } } return m; }
let D = null;
function kur() { const v = ORNEK.map((s) => [s, parca(s)]), df = new Map(); for (const [, m] of v) for (const k of m.keys()) df.set(k, (df.get(k) || 0) + 1); const idf = (k) => Math.log(1 + ORNEK.length / (1 + (df.get(k) || 0))); D = { idf, v: v.map(([s, m]) => { let t = 0; for (const [k, a] of m) { const w = a * idf(k); m.set(k, w); t += w * w; } return [s, m, Math.sqrt(t)]; }) }; }
export function benzer(s) {          // → { soz, puan, ara } : ara, ikinciyle farkı
  if (!D) kur(); const q = parca(s); let t = 0; for (const [k, a] of q) { const w = a * D.idf(k); q.set(k, w); t += w * w; } t = Math.sqrt(t); if (!t) return null;
  const P = D.v.map(([x, m, u]) => { let c = 0; for (const [k, a] of q) { const b = m.get(k); if (b) c += a * b; } return [c / t / u, x]; }).sort((a, b) => b[0] - a[0]);
  return { soz: P[0][1], puan: P[0][0], ikinci: P[1][1], p2: P[1][0] };
}
export function tahmin(s) {
  if (s.length > 60 || s.split(' ').length > 9 || /(^|\s)(sil|gönder|mesaj|şifre|para gönder|satın)\S*/.test(s)) return null;
  const b = benzer(s); return b && b.puan >= .4 ? [b.soz, ...(b.p2 > b.puan * .82 ? [b.ikinci] : [])] : null;
}
