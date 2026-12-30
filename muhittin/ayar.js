// Ayarlar: hem ayar yüzünden hem sözle değişir ("daha yavaş konuş", "yazıları büyüt"). Yalnız bu telefonda durur; güvenlikle ilgili hiçbir şey burada ayarlanmaz.
const YER = 'muhittin-ayar';
export const VARSAYILAN = { ses: true, hiz: 1.04, kalin: 1, sesAdi: '', yazi: 0, renk: 'mavi', hitap: 'reğis', titre: true, hareket: true, erkekSes: false, kisayol: ['Günlük rapor', 'Haberler', 'Dolar kaç lira', 'Neler yapabilirsin?'] };
export const RENKLER = { limon: '#cee254', mavi: '#7cc4ff', yeşil: '#79dba0', turuncu: '#ffb054', kırmızı: '#ff8f80', mor: '#c5a6ff' };
export function oku() { let a = {}; try { a = JSON.parse(localStorage.getItem(YER) || '{}'); if (!('ses' in a) && localStorage.getItem('muhittin-ses') === '0') a.ses = false; } catch { /* kapalı depo */ } if (a.renk === 'limon' && !a.secti) delete a.renk; return { ...structuredClone(VARSAYILAN), ...a }; }          // 27.12: ana renk mavi oldu; limonu kendi seçen limonda kalır
export function koy(k, v) { const a = oku(); a[k] = v; if (k === 'renk') a.secti = 1; try { localStorage.setItem(YER, JSON.stringify(a)); } catch { /* kapalı depo */ } globalThis.dispatchEvent?.(new Event('muhittin-ayar')); return a; }
export function sifirlaAyar() { try { localStorage.removeItem(YER); localStorage.removeItem('muhittin-ses'); } catch { /* kapalı depo */ } globalThis.dispatchEvent?.(new Event('muhittin-ayar')); }
const sikistir = (v, a, b) => Math.round(Math.min(b, Math.max(a, v)) * 100) / 100;
export function kisayolEkle(y) { const a = oku(), t = y.trim(); if (!t) return 'Neyi ekleyeyim?'; const k = a.kisayol.filter((x) => x.toLocaleLowerCase('tr') !== t.toLocaleLowerCase('tr')); if (k.length >= 6) return 'Altı kısayol var, önce birini kaldır.'; koy('kisayol', [...k, t[0].toLocaleUpperCase('tr') + t.slice(1)]); return `“${t}” açılış ekranına eklendi.`; }

// Söz bir ayarı anlatıyorsa değiştirir ve ne yaptığını söyler; anlatmıyorsa null
export function sozleAyar(s) {
  const a = oku(); let m;
  if (/^(senin |muhittin(?:in)? )?ayarların(ı|a)?( (aç|göster|gir|bak))?$|^muhittin(?:in)? ayarları( aç|nı aç)?$/.test(s)) return { soz: 'Ayarlarım burada.', ayarAc: true };
  if (/^(sesini kapat|sesini kıs|sessiz ol|sesli konuşma|sadece yaz|yazarak cevap ver)$/.test(s)) { koy('ses', false); return { soz: 'Tamam, artık yalnız yazarım. “Sesini aç” dersen yine konuşurum.' }; }
  if (/^(sesini aç|sesli (konuş|cevap ver|söyle))$/.test(s)) { koy('ses', true); return { soz: 'Tamam, sesli konuşuyorum.' }; }
  if (/(yavaş|ağır) (ağır )?konuş(?!uyor)|konuşmanı yavaşlat|çok hızlı konuşuyo/.test(s)) { const h = sikistir(a.hiz - .14, .7, 1.4); koy('hiz', h); return { soz: h === a.hiz ? 'Daha yavaşı yok.' : 'Böyle iyi mi?' }; }
  if (/hızlı konuş(?!uyor)|çok yavaş konuşuyo|konuşmanı hızlandır/.test(s)) { const h = sikistir(a.hiz + .14, .7, 1.4); koy('hiz', h); return { soz: h === a.hiz ? 'Daha hızlısı yok.' : 'Böyle iyi mi?' }; }
  if (/(sesini|sesin) (daha )?(kalın|kalınlaştır)|kalın(laştır| konuş)/.test(s)) { const k = sikistir(a.kalin - .16, .5, 1.5); koy('kalin', k); return { soz: k === a.kalin ? 'Daha kalını yok.' : 'Sesim kalınlaştı.' }; }
  if (/(sesini|sesin) (daha )?(ince|incelt)|incelt|ince konuş/.test(s)) { const k = sikistir(a.kalin + .16, .5, 1.5); koy('kalin', k); return { soz: k === a.kalin ? 'Daha incesi yok.' : 'Sesim inceldi.' }; }
  if (/normal (sesle |hızda )?konuş|sesini normale/.test(s)) { koy('hiz', VARSAYILAN.hiz); koy('kalin', 1); return { soz: 'Normal sesime döndüm.' }; }
  if (/^erkek ses(i|ini)? (seçtim|seçildi|yaptım|ayarladım)$|^sesi (seçtim|ayarladım)$/.test(s)) { koy('erkekSes', true); return { soz: 'Tamam, artık o sesle konuşuyorum. Kalın gelirse “sesini incelt” de.' }; }          // Android sayfaya sesin cinsini söylemez; yoksa erkek ses bir de kalınlaştırılır
  if (/(^| )(ahmet|erkek|adam)( gibi| ses\S*| olsun| yap)/.test(s) && /ses|konuş/.test(s)) return { soz: 'Erkek ses telefonun kendi ayarından seçiliyor. Google’ın yanındaki dişliye bas, Türkçe’yi aç, erkek sesi seç, sonra buraya dön.', sesSec: 'erkek', secenek: ['Erkek sesi seçtim'] };
  if (/kadın ses|^sesin.* kadın/.test(s)) { koy('erkekSes', false); koy('sesAdi', ''); }
  if (/^(sesini|sesin) .*(değiştir|kadın|başka)|(başka|kadın) ses(le|iyle)? konuş/.test(s)) return { soz: 'Sesimi ayarlardan seçebilirsin.', ayarAc: true, sesSec: true };
  if (!/yazı(lar|n)? çok büyük$/.test(s) && /yazı(ları|yı|lar|n|nı)? (daha )?(büyüt|büyük|büyü)|yazı(lar|n)? (çok )?küçük$|okuyamıyorum/.test(s)) { koy('yazi', Math.min(2, a.yazi + 1)); return { soz: a.yazi === 2 ? 'En büyüğü bu.' : 'Yazıları büyüttüm.' }; }
  if (/yazı(ları|yı|lar|n|nı)? (daha )?(küçült|küçül|küçük olsun)|yazı(lar|n)? çok büyük$/.test(s)) { koy('yazi', Math.max(0, a.yazi - 1)); return { soz: a.yazi === 0 ? 'En küçüğü bu.' : 'Yazıları küçülttüm.' }; }
  if ((m = s.match(/(limon|mavi|yeşil|turuncu|kırmızı|mor)(?:ye|ya|e|a|i|ı)? (?:yap|ol|olsun|renk|çevir)/)) && /renk|rengi|^(limon|mavi|yeşil|turuncu|kırmızı|mor)/.test(s)) { koy('renk', m[1]); return { soz: `Rengim ${m[1]} oldu.` }; }
  if (/reng(ini|in|i) (değiştir|başka)/.test(s)) { const L = Object.keys(RENKLER), y = L[(L.indexOf(a.renk) + 1) % L.length]; koy('renk', y); return { soz: `Rengim ${y} oldu.`, secenek: L.filter((x) => x !== y).slice(0, 3).map((x) => `Rengin ${x} olsun`) }; }
  if ((m = s.match(/^bana (?:artık )?(\S+(?: \S+)?) (?:de|diye hitap et|diye seslen)$/))) { koy('hitap', m[1]); return { soz: `Tamam ${m[1]}.` }; }
  if ((m = s.match(/^titreşim(?:i|ini)? (aç|kapat)$/))) { koy('titre', m[1] === 'aç'); return { soz: m[1] === 'aç' ? 'Süre dolunca titreşirim.' : 'Titreşim kapandı.' }; }
  if ((m = s.match(/^(?:animasyon|hareket)(?:ları|leri|i|u|ı)? (aç|kapat|azalt)$/))) { koy('hareket', m[1] === 'aç'); return { soz: m[1] === 'aç' ? 'Hareketler açık.' : 'Hareketleri kapattım, pil de az gider.' }; }
  if ((m = s.match(/^(?:kısayol ekle|kısayola ekle|açılışa ekle) (.+)$/)) || (m = s.match(/^(.+?) (?:kısayolu|kısayolunu|kısayol) (?:ekle|koy)$/)) || (m = s.match(/^(.+?) (?:açılışa|ana sayfaya|kısayola) (?:ekle|koy)$/))) return { soz: kisayolEkle(m[1]) };
  if ((m = s.match(/^(.+?) (?:kısayolunu|kısayolu) (?:sil|kaldır)$/))) { const k = a.kisayol.filter((x) => !x.toLocaleLowerCase('tr').startsWith(m[1])); if (k.length === a.kisayol.length) return { soz: 'Böyle bir kısayol yok.' }; koy('kisayol', k); return { soz: 'Kaldırdım.' }; }
  if (/^ayarları(nı)? sıfırla$/.test(s)) { sifirlaAyar(); return { soz: 'Ayarlarım ilk hâline döndü. Kişilerin ve notların duruyor.' }; }
  return null;
}
