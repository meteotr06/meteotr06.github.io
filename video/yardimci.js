// Yardımcı: yazılan isteği uygulamanın bilinen ayarlarına çevirir. Cihazda çalışır, internete bir şey göndermez.
// anla(metin) → { is: [[ayar, değer, açıklama]], anlasilmayan: [parça] }. Yalnız istenen ayar döner; anlaşılmayan söz uydurulmaz.
const sade = (s) => s.toLocaleLowerCase('tr').replace(/[’'`]/g, '').replace(/[çğıöşüâî]/g, (c) => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i' })[c]).replace(/\s+/g, ' ').trim();
const SAYI = { bir: 1, iki: 2, on: 10, 'on bes': 15, yirmi: 20, 'yirmi bes': 25, otuz: 30, 'kirk bes': 45, kirk: 40, elli: 50, altmis: 60, doksan: 90, yarim: .5, bucuk: 1.5 };
// Olumsuzluk: "olmasın", "istemiyorum", "kaldır", "kapat", "-sız".
const YOK = /\b(olmasin|istemiyorum|istemem|kaldir\w*|kapat\w*|sil\w*|cikar\w*|yok|gerek yok|gitsin|durmasin|gorunmesin|yapma)\b/;
export function anla(metin) {
  const is = [], anlasilmayan = [], koy = (a, d, n) => { const i = is.findIndex((x) => x[0] === a); if (i >= 0) is.splice(i, 1); is.push([a, d, n]); };
  // Başlık tırnakla ya da "başlık … olsun" diye verilir; metni olduğu gibi alınır.
  let ham = metin.trim(); const b = ham.match(/(?:başlı[kğ]\S*|adı(?:nı)?|ismi(?:ni)?)\s*[:,]?\s*["“”«]([^"“”»]{1,60})["“”»](?:\s*(?:olsun|yaz|koy|yap)\S*)?/iu) || ham.match(/(?:başlık|başlığı|başlığa)\s*:?\s+(?!olmasın|istemiyorum|kaldır|sil|yok|kapat|büyü|küçü)(.{1,60}?)\s+(?:olsun|yaz|koy|yap)(?=$|[\s,.!])/iu);
  if (b) { koy('baslik', b[1].trim(), `Başlık “${b[1].trim()}” oldu`); ham = ham.replace(b[0], ' '); }
  for (const p0 of ham.split(/[,.;!\n]+|\s+(?:ve|ama|ayrıca|bir de|birde)\s+/iu)) { const p = sade(p0); if (!p || /^(lutfen|tamam|merhaba|selam|tesekkur\w*|olsun|bir|de|da)$/.test(p)) continue; const once = is.length, say = JSON.stringify(is), yok = YOK.test(p); let m;
    // süre
    if (/\b(tamami\w*|hepsi\w*|butunu\w*)\b/.test(p) && !yok) koy('tam', true, 'Çekimin tamamı kullanılıyor');
    else if ((m = p.match(/(\d+(?:[.,]\d+)?|on bes|yirmi bes|kirk bes|on|yirmi|otuz|kirk|elli|altmis|doksan|bir|iki|yarim|bir bucuk)\s*(saniye|sn|dakika|dk)/))) { const n = m[1] === 'bir bucuk' ? 1.5 : SAYI[m[1]] ?? +m[1].replace(',', '.'), s = Math.round(n * (/^d/.test(m[2]) ? 60 : 1)); if (s >= 5 && s <= 180) koy('sure', s, `Süre ${s} saniye`); else { anlasilmayan.push(`${p0.trim()} (süre 5 ile 180 saniye arası olabilir)`); continue; } }
    else if (/\b(kisalt\w*|daha kisa|kisa olsun)\b/.test(p)) koy('sureKat', .6, 'Video kısaldı'); else if (/\b(uzat\w*|daha uzun|uzun olsun)\b/.test(p)) koy('sureKat', 1.6, 'Video uzadı');
    // biçim
    if (/\b(dik|dikey|reels|story|hikaye|tiktok|shorts)\b/.test(p) && !yok) koy('bicim', '916', 'Video dik'); else if (/\bkare\b/.test(p) && !yok) koy('bicim', '11', 'Video kare'); else if (/\b(yatay|youtube|genis ekran|televizyon)\b/.test(p) && !yok) koy('bicim', '169', 'Video yatay');
    // kalite
    if (/\b(1080|tam kalite|yuksek kalite|kalite\w* (artir|artsin|yuksek)\w*|daha (kaliteli|net))\b/.test(p)) koy('kalite', 1080, 'Kalite 1080'); else if (/\b(720|hizli hazirla\w*|dosya\w* kucuk\w*)\b/.test(p)) koy('kalite', 720, 'Kalite 720');
    // hız ve geçiş
    if (/\b(cok hizli|fazla hizli|daha yavas|(?<!cok )yavas\w*|sakin\w*|agir agir)\b/.test(p)) koy('ritim', 'sakin', 'Geçişler sakinleşti'); else if (/\b(cok yavas|daha hizli|hizlan\w*|hizli\w*|hareketli|canli gecis\w*|enerjik)\b/.test(p) && !/hizli hazirla/.test(p)) koy('ritim', 'hizli', 'Geçişler hızlandı');
    if (/\bgecis\w*\b/.test(p) && /\b(yumusak|yumusat\w*)\b/.test(p)) koy('gecis', 'yumusak', 'Geçişler yumuşak'); else if (/\bgecis\w*\b/.test(p) && /\b(sert|kesme|duz)\b/.test(p)) koy('gecis', 'kesme', 'Geçişler kesme');
    // renk
    if (/\b(siyah beyaz|siyahbeyaz|renksiz)\b/.test(p)) koy('renk', yok ? 'kendi' : 'sb', yok ? 'Renk kendi hâlinde' : 'Görüntü siyah beyaz'); else if (/\b(film gibi|film hava\w*|film efekt\w*|filme benze\w*|sinema\w*|sinematik)\b|^film$/.test(p)) koy('renk', yok ? 'kendi' : 'film', yok ? 'Film havası kalktı' : 'Film havası verildi'); else if (/(?<!ses\w* )\b(dogal|kendi reng\w*|renk\w* (olmasin|elleme|bozma)|filtre\w* (olmasin|kaldir|istemiyorum))\b/.test(p)) koy('renk', 'kendi', 'Renk kendi hâlinde'); else if (/\b(canli renk\w*|renk\w* canli\w*|canlandir\w*|parlak renk\w*)\b/.test(p)) koy('renk', 'canli', 'Renkler canlandı'); else if (/\b(sicak renk\w*|sicak ton\w*|renk\w* sicak\w*)\b/.test(p)) koy('renk', 'sicak', 'Renkler ısındı');
    if (/\b(karanlik|aydinlat\w*|isig\w* (ac|duzelt)\w*|turuncu|sari duruyor)\b/.test(p)) koy('isik', true, 'Işık düzeltiliyor'); else if (/\bisi[kg]\w*\b/.test(p) && (yok || /\b(elleme|dokunma|duzeltme)\b/.test(p))) koy('isik', false, 'Işığa dokunulmuyor');
    // yazı ve ses
    if (/\b(yazi\w*|baslik\w*|basligi\w*|soz\w*|altyazi\w*)\b/.test(p) && yok) { if (/\bbasli[kg]\w*\b/.test(p)) koy('baslik', '', 'Başlık kalktı'); else if (/\b(soz\w*|altyazi\w*)\b/.test(p)) koy('soz', false, 'Sözler kalktı'); else { koy('baslik', '', 'Başlık kalktı'); koy('soz', false, 'Sözler kalktı'); } }
    if (/\bmuzi[kg]\w*\b/.test(p)) { if (/\b(kis\w*|azalt\w*|alcak|cok yuksek|cok sesli)\b/.test(p)) koy('muzDuz', 'kisik', 'Müzik kısıldı'); else if (/\b(yukselt\w*|artir\w*|ac|acik|duyulmuyor)\b/.test(p)) koy('muzDuz', 'acik', 'Müzik yükseldi'); }
    else if (/\bses\w*\b/.test(p) && /\b(oldugu gibi|dogal|elleme|dokunma|ham|isleme)\b/.test(p)) koy('duzelt', false, 'Ses çekimdeki gibi'); else if (/\bses\w*\b/.test(p) && /\b(dolgun\w*|duzelt\w*|guzellestir\w*|temizle\w*|zengin\w*|gur|guclu|guclendir\w*|iyilestir\w*)\b/.test(p)) koy('duzelt', true, 'Ses düzeltiliyor');
    else if (/\b(ses\w*|videonun sesi)\b/.test(p)) { if (yok || /\bsessiz\b/.test(p)) koy('klipSes', false, 'Çekimin sesi kapandı'); else if (/\b(ac\w*|gelsin|duyulsun)\b/.test(p)) koy('klipSes', true, 'Çekimin sesi açıldı'); }
    if (is.length === once && JSON.stringify(is) === say) anlasilmayan.push(p0.trim()); }
  return { is, anlasilmayan }; }
