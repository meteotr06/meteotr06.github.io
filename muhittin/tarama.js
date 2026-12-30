// İnternet taraması (30.12.2026): "yapay zekayla ilgili haberleri getir". Telefonda ve bilgisayarda AYNI dosyadır (telefon-tek/tarama.js = sayfa/tarama.js; sına_tarama.py denetler).
// Kaynakların herkese açık haber listesi doğrudan okunur. Aranan konu HİÇBİR YERE gönderilmez: eleme burada yapılır. Yalnız başlık, kaynak adı ve bağlantı gösterilir; hiçbir şey saklanmaz.
// Söylenen her sayı gerçekten sayılmıştır. Yalnız kullanıcı isteyince çalışır; tarama bitince çizim durur.
// Kaynaklar 30.12.2026'da kullanım koşulları okunarak seçildi. Bağlantı vermeyi ya da izinsiz kullanımı yasaklayanlar (Cumhuriyet, Sabah, Sözcü) ve koşulu okunamayanlar (DW) bilerek yok.
const HAB = 'https://rss.haberler.com/rssnew.aspx';
export const KAYNAK = [
  ['Haberler.com', HAB, 'güncel'], ['Haberler.com', HAB + '?kategori=dunya', 'dünya'], ['Haberler.com', HAB + '?kategori=ekonomi', 'ekonomi'], ['Haberler.com', HAB + '?kategori=spor', 'spor'], ['Haberler.com', HAB + '?kategori=teknoloji', 'teknoloji'],
  ['Haberler.com', HAB + '?kategori=saglik', 'sağlık'], ['Haberler.com', HAB + '?kategori=kultur-sanat', 'kültür'], ['CNN Türk', 'https://www.cnnturk.com/feed/rss/all/news', 'güncel'], ['ShiftDelete', 'https://shiftdelete.net/feed', 'teknoloji'],
];
const H = 'a-zçğıöşü', SURE = 8000, GUN = 864e5, EN_COK = 24;
export const kucult = (s) => String(s).toLocaleLowerCase('tr').replace(/[âîû]/g, (c) => ({ â: 'a', î: 'i', û: 'u' })[c]).replace(/[’‘`´]/g, "'");
const sade = (s) => kucult(s).replace(new RegExp(`[^${H}0-9' ]`, 'g'), ' ').replace(/\s+/g, ' ').trim();

// ---------------------------------------------------------------- söz: konu ('' = genel gündem) ya da null
const EKLE = '(?: (?:son|yeni|güncel|bugünkü|önemli|bütün|tüm))*', FIIL = '(?:tara|getir|topla|bul|göster|ara|araştır|incele|listele|çıkar)', RICA = '(?:s[ae]na|[ıiuü]?r m[ıi]s[ıi]n|[aeıi]r m[ıi]s[ıi]n|ır mısın|)';
const HB = 'haber(?:ler)?(?:i|e|in|ini|ine)?', SOR = '(?:oku|anlat|özetle|söyle|neler|ne var|var mı|ne|neymiş|nedir)';
const KALIP = [
  [new RegExp(`^(?:internet(?:te|ten)? )?(.+?)(?:'?y?l[ae]| ile) (?:ilgili|alakalı)(?: internet(?:te|ten))?${EKLE} ${HB}(?: ${FIIL}${RICA}| ${SOR})?$`)],
  [new RegExp(`^(?:internet(?:te|ten)? )?(.+?) (?:hakkında(?:ki)?|konusunda(?:ki)?|üzerine|konulu)(?: internet(?:te|ten))?${EKLE} ${HB}(?: ${FIIL}${RICA}| ${SOR})?$`)],
  [new RegExp(`^(?:internet(?:te|ten)? )?(.+?) ${HB} ${FIIL}${RICA}$`)],
  [new RegExp(`^internet(?:te|ten|i) (.+?)(?:'?y?[ıiuü])? (?:tara|araştır)${RICA}$`)],
];
const GENEL = new RegExp(`^(?:interneti tara${RICA}|(?:internetten |bana )*(?:son |günün |bugünün |bugünkü |yeni |güncel |önemli |bütün )*(?:haberleri|haberler|gündemi) (?:tara|getir|topla|bul|göster|incele)${RICA}|internette ne(?:ler)? var)$`);
const GENIS = new RegExp(`^(?:(?:son |günün |bugünün |bugünkü |yeni |güncel |son dakika )*(?:haberler|haberleri|gündem|manşetler)(?: ${SOR}| oku)?|(?:bugün )?(?:gündemde|haberlerde|dünyada|türkiye'?de|ülkede) (?:bugün )?(?:ne|neler) (?:var|oluyor|oldu|olmuş)|(?:son|yeni) haber(?:ler)? (?:var mı|ne|neler))$`);
const DOLGU = /(?:^| )(?:bana|bize|şu|bu|bi|bir|son|yeni|güncel|bugünkü|günün|en|dakika|internette|internetten|muhittin|hey|lütfen|şimdi|biraz|hemen|tüm|bütün)(?= |$)/g, BIZIM = /(?:^| )(?:oyunlar\S*|ofis\S*|ekip\S*|bizim|senden|benden|ondan)(?= |$)/;
const kacis = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// "uzayla": ek "la", sondaki y sözcüğün kendisinin. "korona-y-la" gibi kaynaştırmadan bu listeyle ayrılır
const YLI = /(?:^|[ -])(?:uza|galatasara|sara|ola|kola|hala|ça|a|ra|tramva|hata|hokke|hoke|ko|bo|so|to|be|kovbo|kö|re|pla|displa|o|alba|halka|suba|dolmabahçe sara|tokatköy|kadıkö|bakırkö|erenkö)$/, yTamam = (c, s) => (YLI.test(c) && new RegExp(`${kacis(c)}yl[ae](?= )`).test(s) ? c + 'y' : c);
export function taramaKonu(soz, genis = false) {
  const s = sade(soz).replace(/^(?:(?:hey|ya|muhittin|reğis|lütfen) )+|(?: (?:muhittin|lütfen|reğis|bakalım|hadi))+$/g, ''); if (s.length > 80 || /haber (?:ver|et)|hatırlat|^ne haber/.test(s)) return null;
  if (GENEL.test(s) || (genis && GENIS.test(s))) return '';
  for (const [k] of KALIP) { const m = k.exec(s); if (!m || BIZIM.test(m[1])) continue; const c = m[1].replace(DOLGU, ' ').replace(DOLGU, ' ').replace(/\s+/g, ' ').trim(); return c.split(' ').length > 6 ? null : yTamam(c, s); }
  if (genis) { const m = new RegExp(`^(.+?)(?:'?l[ae] ilgili)? ${HB}(?: ${SOR}| oku)?$`).exec(s); if (m && !BIZIM.test(m[1])) { const c = m[1].replace(DOLGU, ' ').replace(DOLGU, ' ').replace(/\s+/g, ' ').trim(); if (c.split(' ').length < 5) return c; } }
  return null;
}

// ---------------------------------------------------------------- eleme
// AGIR: yetenek/gundem.py içindeki süzgecin aynısı (JS sınırlarıyla). Kullanıcı o konuyu açıkça sorarsa açılır; SERT hiç açılmaz.
const AGIR = /(?<![a-zçğıöşü0-9])(?:öl(?:dü|en|üm|ü(?![a-zçğıöşü0-9])|üsü|dür|mü)|(?:hayatını|yaşamını) (?:kaybe|yitir)|can (?:kayb|verdi|aldı|pazarı)|vefat et|hayata veda|acı (?:haber|kayıp)|toprağa ver|yaral|şehi[td]|cinayet|katil|katlet|katlia|kaza(?:da|sı[a-zçğıöşü0-9]*|lar[a-zçğıöşü0-9]*|ya|yı|nın|dan)?(?![a-zçğıöşü0-9])|çarpı[şl]|çarptı|devril|yangın|alev|patla|bomba|saldır|silah|bıça[kğ]|kurşun|vurul|vurdu|savaş|çatışma|ateşkes|füze|mühimmat|mayın|terör|deprem|heyelan|sel(?:de|i|ler|den)?(?![a-zçğıöşü0-9])|toprak kay|enkaz|çök(?:en|tü|me)|boğul|intihar|taciz|tecavüz|istismar|şiddet|işkence|rehin|kaçır(?:ıl|dı)|gözaltı|tutuklu?|operasyon|suç|şüpheli|sanık|uyuşturucu|zehir|ceset|cesed|cenaze|taziye|idam|infaz|yakalan|aranan|soruşturma|rüşvet|örgüt|mahsur|facia|felaket|kayboldu|kayıp (?:kişi|çocuk)|kurtar(?:ma|ıl)|hastane(?:lik|ye kaldır)|hırsız|dolandır|gasp|darp|kavga|dehşet|vahşet|kanlı|hapis|cezaevi|müebbet|infilak|roketli|kuşat|çığ (?:düş|alt)|düşürül|(?:uçağı?|helikopter|asansör) düş|kontrolden çık|zorunlu iniş|gazze|işgal|soykırım|tehdi[td])/;
const SERT = /(?<![a-zçğıöşü])(?:cinayet|katil|katlet|katlia|intihar|taciz|tecavüz|istismar|cinsel|ceset|cesed|bıçakl|kurşunla|infaz|uyuşturucu|işkence|parçalan|dehşet|vahşet|boğaz(?:ını|ından) kes|silahlı saldır|fuhuş|müstehcen|escort|kumar|bahis)/;
const AGIR_OZET = /(?<![a-zçğıöşü0-9])(?:öl(?:dü|en|üm|ü(?![a-zçğıöşü0-9])|dür)|(?:hayatını|yaşamını) (?:kaybe|yitir)|can kayb|yaral|cinayet|katlet|saldırı|terör|tutukla|gözaltı|cinsel|intihar|bıçakla|tecavüz|istismar|son (?:görüntü|anlar|mesaj)|acı gün|feci|kahreden|öldür)/;
// Haber değil: dizi tanıtımı, "kaçıncı bölüm", "hangi kanalda" gibi arama tuzağı başlıklar
const DOLDUR = /fragman|\d\. bölüm|son bölüm|canlı izle|hangi kanalda|kim kazandı|kim elendi|kimdir|kaç yaşında|sorgulama|burç yorum|şans topu|sayısal loto|çekiliş sonuç|analiz *-|teknik bülten|teknik analiz/;
const YAKIN = { 'yapay zeka': 'chatgpt|openai|gemini|claude|copilot|deepseek|grok', korona: 'koronavirüs|covid|kovid', koronavirüs: 'korona|covid|kovid', futbol: 'süper lig|galatasaray|fenerbahçe|beşiktaş|trabzonspor|şampiyonlar ligi|milli takım', uzay: 'nasa|spacex|roket|astronot|gezegen|uydu', telefon: 'iphone|galaxy|xiaomi|android', oyun: 'playstation|xbox|steam|epic games|nintendo|valorant', deprem: 'afad|kandilli|artçı', ekonomi: 'borsa|enflasyon|faiz|dolar|altın|merkez bankası', hava: 'meteoroloji|sağanak|kar yağışı|fırtına', okul: 'öğrenci|lise|meb|karne|eğitim', eğitim: 'öğrenci|lise|meb|karne|okul', sinema: 'film|gişe|netflix', teknoloji: 'yapay zeka|robot|çip' };
const BOLUM = { spor: /\/(?:spor|futbol|basketbol)/, teknoloji: /\/(?:teknoloji|bilim)/, ekonomi: /\/(?:ekonomi|finans)/, dünya: /\/dunya/, sağlık: /\/saglik/, eğitim: /\/egitim/, magazin: /\/magazin/, 'kültür sanat': /\/kultur|\/sanat/, bilim: /\/(?:bilim|teknoloji)/ };
function kok(w) {          // "zeka" -> zeka, zekayı, zekanın; "kitap" -> kitabı. Üç harf ve altı yalnız kendisi ya da kesmeli eki
  const g = `(?<![${H}0-9])`; if (w.length <= 3) return `${g}${kacis(w)}(?:'[${H}]+)?(?![${H}0-9])`;
  const y = { k: '[kğg]', ç: '[çc]', t: '[td]', p: '[pb]' }[w.at(-1)]; return g + (y ? kacis(w.slice(0, -1)) + y : kacis(w)) + `[${H}']{0,9}(?![${H}])`;
}
const obek = (k) => k.split(' ').filter((w) => w.length > 1).map((w) => new RegExp(kok(w)));
export function uyar(konu) {          // haber -> 2 doğrudan, 1 yakın konu, 0 değil
  if (!konu) return () => 2; const A = obek(konu), Y = (YAKIN[konu] || '').split('|').filter(Boolean).map(obek), b = BOLUM[konu];
  return (h) => { const m = kucult(h.baslik + ' ' + h.ozet); if (A.length && A.every((r) => r.test(kucult(h.baslik)))) return 3; return A.length && A.every((r) => r.test(m)) || b?.test(h.adr) || (h.kaynak === 'ShiftDelete' && konu === 'teknoloji') ? 2 : Y.some((L) => L.every((r) => r.test(kucult(h.baslik)))) ? 1 : 0; };
}
const BOS = new Set('ortaya çıktı oldu yaptı büyük açıklama açıkladı türkiye türkiyede bugün yarın aralık ocak 2026 2027 ilk önemli dikkat flaş belli geliyor geldi başladı için gibi daha kadar sonra önce oldu olan olarak neden nasıl yeni son bir iki ile artık'.split(' '));
export const anahtar = (t) => new Set(sade(t).replace(/'[a-zçğıöşü]+/g, '').split(' ').filter((w) => (w.length > 3 || /^\d{3}$/.test(w)) && !BOS.has(w)).map((w) => w.slice(0, 6)));
// Aynı olay: başlıkların ikisinde de geçen üç SEYREK sözcük (kısa başlığın yüzde 40'ı) ya da iki seyrek sözcük (yüzde 60'ı) ve en çok üç gün ara. Yanlış eşlemektense eşlememek yeğdir: "iki kaynak vermiş" sözü sayıdır. Sık sözcükler ("kamera", "ortaya çıktı") eşlemez.
export function olayla(L) {          // aynı olayı veren kaynaklar bir araya gelir; bir kaynaktan bir başlık
  const say = new Map(), O = []; for (const h of L) for (const w of h.k = anahtar(h.baslik)) say.set(w, (say.get(w) || 0) + 1); const cok = Math.max(4, L.length * .012);
  const ayni = (a, b) => { let n = 0; for (const x of a.k) if (b.k.has(x) && say.get(x) <= cok) n++; const m = Math.min(a.k.size, b.k.size); return (n > 2 ? n >= .4 * m : n > 1 && n >= .6 * m) && Math.abs(a.an - b.an) < 3 * GUN; };
  for (const h of L) { const o = O.find((o) => ayni(o.H[0], h)); if (!o) O.push({ H: [h], guc: h.guc }); else { if (!o.H.some((x) => x.kaynak === h.kaynak)) o.H.push(h); o.guc = Math.max(o.guc, h.guc); } } return O;
}

// ---------------------------------------------------------------- okuma
const cozucu = typeof DOMParser === 'undefined' ? null : new DOMParser();
const duz = (s) => { let t = String(s || ''); for (let i = 0; i < 2 && /[<&]/.test(t); i++) t = cozucu.parseFromString(t.replace(/<(?=\s|\d)/g, '&lt;'), 'text/html').body.textContent || ''; return t.replace(/https?:\/\/\S+/g, ' ').replace(/[\p{C}\s]+/gu, ' ').trim(); };
export function coz(metin, ad, bolum, simdi) {
  const X = cozucu.parseFromString(metin.trim(), 'text/xml'); let L = [...X.getElementsByTagName('item')]; if (!L.length) return [];
  const al = (i, a) => i.getElementsByTagName(a)[0]?.textContent || '', R = [];
  for (const i of L) {
    const adr = al(i, 'link').trim(), an = Date.parse(al(i, 'pubDate') || al(i, 'dc:date')), baslik = duz(al(i, 'title')).slice(0, 220); let u; try { u = new URL(adr); } catch { continue; }
    if (u.protocol !== 'https:' || !baslik || !an) continue; R.push({ kaynak: ad, bolum, adr: u.href, an, baslik, ozet: duz(al(i, 'description')).slice(0, 400) });
  }
  if (R.some((h) => h.an > simdi + 12e4)) for (const h of R) h.an -= 108e5;          // saatini "GMT" yazıp Türkiye saati veren kaynak: üç saat geri
  return R.filter((h) => h.an <= simdi + 12e4 && simdi - h.an < 10 * GUN);
}
// Her liste 100 kB kadar: konu hangi bölüme aitse o okunur, telefonun interneti boşa gitmez. Bilinmeyen konuda hepsine bakılır.
const YER = { spor: 'futbol|basketbol|voleybol|spor|maç|transfer|galatasaray|fenerbahçe|beşiktaş|trabzonspor|lig|şampiyon|tenis|formula', teknoloji: 'yapay zeka|teknoloji|telefon|iphone|android|oyun|playstation|xbox|bilgisayar|uzay|nasa|robot|internet|bilim|elektrikli', ekonomi: 'ekonomi|dolar|euro|altın|borsa|enflasyon|zam|maaş|asgari|faiz|vergi|benzin|elektrikli|yapay zeka', sağlık: 'sağlık|korona|koronavirüs|grip|hastalık|virüs|aşı|beslenme|obezite', kültür: 'kültür|sanat|sinema|film|tiyatro|müze|müzik|konser|kitap|sergi', dünya: 'dünya|avrupa|amerika|abd|rusya|ukrayna|almanya|fransa|çin|japonya|uzay|nasa' };
function secKaynak(konu) { const B = Object.keys(YER).filter((b) => (' ' + konu + ' ').match(new RegExp(`(?<![${H}])(?:${YER[b]})(?![${H}])`))); return KAYNAK.filter(([ad, , b]) => (ad !== 'Haberler.com' ? true : !konu ? b === 'güncel' || b === 'dünya' : !B.length || b === 'güncel' || B.includes(b))); }
async function getir([ad, adr, bolum], simdi) {
  const d = new AbortController(), t = setTimeout(() => d.abort(), SURE); try { const y = await fetch(adr, { signal: d.signal, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store' }); if (!y.ok) throw 0; const b = await y.text(); if (b.length > 3e6) throw 0; return coz(b, ad, bolum, simdi); } finally { clearTimeout(t); }
}
export const once = (an, simdi = Date.now()) => { const d = Math.max(0, Math.round((simdi - an) / 6e4)); return d < 2 ? 'şimdi' : d < 60 ? d + ' dk önce' : d < 1440 ? Math.floor(d / 60) + ' saat önce' : Math.floor(d / 1440) + ' gün önce'; };
const SOZDUR = /^[^:]{0,80}(?<!\p{L})(?:bakan[ıi]?|başkan[ıi]?|cumhurbaşkan[ıi]|sözcü\p{L}*|vali|milletvekili|rektör|müdür\p{L}*|chp|ak parti|mhp|dem|iyi parti)(?!\p{L})[^:]{0,60}:/iu, KISI = /^(?:\p{Lu}[\p{L}'’.-]*\s*){1,3}:/u;          // "Bakan X: …" haber değil, sözdür (gundem.py ile aynı kural): silinmez, aşağıda kalır
const BAGIRAN = (b) => SOZDUR.test(kucult(b)) || KISI.test(b) || /\?$/.test(b) || (b.match(/(?<!\p{L})\p{Lu}{3,}(?!\p{L})/gu) || []).length > 3;          // "… MI, NE KADAR?" türü başlık aşağıda kalır
export async function topla(konu, haber = () => {}, K = secKaynak(konu)) {          // haber(kaynak no, tamam mı, başlık sayısı): her kaynak gelince
  const t0 = performance.now(), simdi = Date.now(), uy = uyar(konu), T = [], VAR = new Set(), gor = new Set();
  await Promise.all(K.map(async (k, i) => { try { const L = await getir(k, simdi); if (!L.length) throw 0; VAR.add(k[0]); for (const h of L) if (!gor.has(h.adr)) { gor.add(h.adr); T.push(h); } haber(i, true, T.length, VAR.size); } catch { haber(i, false, T.length, VAR.size); } }));
  const sorulanAgir = !!konu && AGIR.test(kucult(konu)); let atlanan = 0; const S = [];
  for (const h of T) { h.guc = uy(h); if (!h.guc) continue; const b = kucult(h.baslik); if (SERT.test(b) || SERT.test(kucult(h.ozet)) || (!sorulanAgir && (AGIR.test(b) || AGIR_OZET.test(b + ' ' + kucult(h.ozet))))) { atlanan++; continue; } if (DOLDUR.test(b) && !DOLDUR.test(konu)) continue; if (BAGIRAN(h.baslik)) h.guc -= .5; S.push(h); }
  S.sort((a, b) => b.an - a.an); const O = olayla(S); O.sort((a, b) => b.guc - a.guc || b.H.length - a.H.length || b.H[0].an - a.H[0].an);
  return { konu, kaynak: VAR.size, liste: K.length, baslik: T.length, bulunan: S.length, olay: O, atlanan, sn: (performance.now() - t0) / 1000 };
}
const temiz = (t) => t.replace(/["“”]/g, '').replace(/\s*[:;]\s+|\s+[-–—|]\s+/g, ', ').replace(/[.!…\s]+$/, '');
export function ozetle(r) {
  const K = r.konu ? `“${r.konu}”` : '', bas = `${r.kaynak} kaynakta ${r.baslik} başlığa baktım`;
  if (!r.kaynak) return { soz: 'Haber kaynaklarına ulaşamadım. İnternet bağlantına bakıp bir daha söyle.' };
  if (!r.olay.length) return { soz: `${bas}. ${K ? K + ' ile ilgili' : 'Gösterecek'} yeni bir haber yok.${r.atlanan ? ` Ağır içerikli ${r.atlanan} haberi göstermedim.` : ''}`, secenek: r.konu ? [`${r.konu} nedir`] : [] };
  const o = r.olay[0], n = o.H.length, b = temiz(o.H[0].baslik), ask = /\?$/.test(b) ? ' ' : '. '; if (!r.konu) return { soz: `${bas}. ${n > 1 ? `En çok yazılan haber: ${b}${ask}${n} kaynak vermiş.` : `En yenisi: ${b}${ask}`}`.trim() };
  return { soz: `${bas}, ${r.olay.length} haber buldum. ${n > 1 ? `En çok yazılanı: ${b}${ask}${n} kaynak vermiş.` : `En yenisi: ${b}${ask}`}`.trim() };
}

// ---------------------------------------------------------------- ekran
const CSS = `#tarama{--c:#7fd6ff;--ic:rgba(127,214,255,.2);position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;background:#050a14;color:#eaf2fb;font:16px/1.4 system-ui,-apple-system,Roboto,"Segoe UI",sans-serif;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);animation:tr-gel .22s cubic-bezier(.2,.7,.2,1)}
#tarama *{box-sizing:border-box;margin:0}#tarama button{font:inherit;color:inherit;background:none;border:0;text-align:inherit;cursor:pointer;touch-action:manipulation}#tarama :focus-visible{outline:2px solid var(--c);outline-offset:2px}
#tarama>header{display:flex;align-items:center;gap:12px;height:56px;padding:0 6px 0 18px;border-bottom:1px solid var(--ic);flex:none;position:static;grid-template-columns:none}#tarama h2{flex:1;min-width:0;font-size:18px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:0;text-align:left}#tr-kapat{width:48px;height:48px;display:grid;place-items:center;flex:none}#tr-kapat svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round}
#tr-ust{display:flex;align-items:center;gap:18px;padding:14px 18px;flex:none}#tr-kure{width:108px;height:108px;flex:none}#tr-say{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 16px;flex:1}#tr-say b{display:block;font-size:24px;font-weight:500;line-height:1.1;font-variant-numeric:tabular-nums}#tr-say span{font-size:14px;color:#9fb3c8}
#tr-kaynak{display:flex;flex-wrap:wrap;gap:6px 14px;padding:0 18px 12px;font-size:14px;color:#8398ad;flex:none}#tr-kaynak i{font-style:normal;display:flex;align-items:center;gap:6px;transition:color .2s}#tr-kaynak i::before{content:"";width:6px;height:6px;border-radius:50%;background:#33465a}#tr-kaynak .var{color:#cfe3f5}#tr-kaynak .var::before{background:var(--c)}#tr-kaynak .yok{text-decoration:line-through;opacity:.7}
#tr-liste{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;border-top:1px solid var(--ic);padding:4px 18px 24px}.tr-kart{border-bottom:1px solid rgba(127,214,255,.13);animation:tr-dus .34s cubic-bezier(.2,.7,.2,1) both}.tr-kart>button{display:block;width:100%;padding:14px 0;min-height:48px}.tr-kart b{display:block;font-weight:500;font-size:17px;line-height:1.35;text-wrap:pretty}.tr-kart small{display:block;margin-top:5px;font-size:14px;color:#9fb3c8}.tr-kart small em{font-style:normal;color:var(--c)}
.tr-kars{padding:0 0 14px 14px;border-left:1px solid var(--c);margin:0 0 14px}.tr-kars li{list-style:none;padding:8px 0}.tr-kars small{margin:0}.tr-kars mark{background:none;color:var(--c)}#tarama .tr-kars{list-style:none}#tarama a{color:var(--c);display:inline-flex;align-items:center;min-height:44px;font-size:15px;text-underline-offset:3px}.tr-not{color:#9fb3c8;font-size:14px;padding:14px 0}
@keyframes tr-gel{from{opacity:0}}@keyframes tr-dus{from{opacity:0;transform:translateY(-14px)}}@media(prefers-reduced-motion:reduce){#tarama,.tr-kart{animation:none}}
@media(min-width:820px){#tarama{inset:auto;left:50%;top:50%;width:min(1040px,calc(100vw - 48px));height:min(720px,calc(100vh - 48px));margin:0;transform:translate(-50%,-50%);border:1px solid var(--ic);border-radius:14px;box-shadow:0 30px 90px rgba(0,0,0,.6)}#tr-govde{display:grid!important;grid-template-columns:300px minmax(0,1fr)}#tr-yan{border-right:1px solid var(--ic)}#tr-ust{flex-direction:column;align-items:flex-start}#tr-kure{width:220px;height:220px;align-self:center}#tr-kaynak{flex-direction:column}#tr-liste{border:0}}
@media(max-height:480px) and (max-width:1000px){#tr-govde{display:grid!important;grid-template-columns:250px minmax(0,1fr)}#tr-ust{padding:10px 14px}#tr-kure{width:72px;height:72px}#tr-say b{font-size:19px}#tr-liste{border-top:0;border-left:1px solid var(--ic)}#tr-yan{overflow-y:auto}}
#tr-govde{flex:1;min-height:0;display:flex;flex-direction:column}#tr-govde[hidden]{display:none}@media(hover:hover){.tr-kart>button:hover b{color:var(--c)}}`;
const el = (t, s, m) => { const e = document.createElement(t); if (s) e.className = s; if (m != null) e.textContent = m; return e; };
function kureCiz(tuval, hal) {          // ince çizgili dünya: yalnız tararken döner, bitince son kare kalır
  const o = Math.min(2, devicePixelRatio || 1), n = tuval.clientWidth || 108, c = tuval.getContext('2d'), r = n / 2 - 6; tuval.width = tuval.height = n * o; const sakin = matchMedia('(prefers-reduced-motion:reduce)').matches; let don = 0, son = 0, bitti = false;
  const nokta = (bo, en) => { const x = Math.cos(en) * Math.sin(bo), y = -Math.sin(en), z = Math.cos(en) * Math.cos(bo), e = .35; return [n / 2 + r * x, n / 2 + r * (y * Math.cos(e) + z * Math.sin(e) * .4), z]; };
  const ciz = () => {
    c.setTransform(o, 0, 0, o, 0, 0); c.clearRect(0, 0, n, n); c.lineWidth = .8; c.strokeStyle = 'rgba(127,214,255,.55)'; c.beginPath(); c.arc(n / 2, n / 2, r, 0, 7); c.stroke();
    c.strokeStyle = 'rgba(127,214,255,.24)'; c.beginPath(); for (let i = 0; i < 6; i++) { const w = r * Math.cos(don + i * Math.PI / 6); c.moveTo(n / 2 + Math.abs(w), n / 2); c.ellipse(n / 2, n / 2, Math.abs(w), r, 0, 0, 7); } for (const k of [-.5, 0, .5]) { const w = r * Math.sqrt(1 - k * k); c.moveTo(n / 2 + w, n / 2 + r * k); c.ellipse(n / 2, n / 2 + r * k, w, w * .14, 0, 0, 7); } c.stroke();
    hal.forEach((v, i) => { const [x, y, z] = nokta(don + i * 2.4, Math.asin(1 - 2 * (i + .5) / hal.length) * .8); if (z < -.1 || v < 0) return; c.fillStyle = v ? '#7fd6ff' : 'rgba(127,214,255,.35)'; c.beginPath(); c.arc(x, y, v ? 3 : 1.8, 0, 7); c.fill(); if (v) { c.strokeStyle = 'rgba(127,214,255,.35)'; c.beginPath(); c.arc(x, y, 6.5, 0, 7); c.stroke(); } });
  };
  const adim = (t) => { if (bitti || !tuval.isConnected) return; if (t - son > 32) { don += Math.min(60, t - (son || t)) * .0011; son = t; ciz(); } requestAnimationFrame(adim); }; ciz(); if (!sakin) requestAnimationFrame(adim); return () => { bitti = true; ciz(); };
}
function karsilastir(o) {          // aynı olay, kaynak kaynak: yalnız o kaynağın kullandığı sözcük renkli
  const L = el('ul', 'tr-kars'), S = o.H.map((h) => anahtar(h.baslik));
  o.H.forEach((h, i) => { const li = el('li'), p = el('p'); for (const w of h.baslik.split(/(\s+)/)) { const a = [...anahtar(w)][0]; p.append(o.H.length > 1 && a && !S.some((s, j) => j !== i && s.has(a)) ? el('mark', '', w) : w); } const a = el('a', '', `Haberi ${h.kaynak} sayfasında aç`); a.href = h.adr; a.target = '_blank'; a.rel = 'noopener noreferrer'; o.H.length > 1 ? li.append(el('small', '', `${h.kaynak} · ${once(h.an)}`), p, a) : li.append(a); L.append(li); });
  return L;
}
export const ILGILI = /haber|gündem|manşet|internet|neler? (?:var|oluyor|oldu|olmuş)/i, KAPATSOZ = /^(?:muhittin )?(?:taramayı |haberleri |bunu |ekranı )?(?:kapat|kapa|geri dön|çık|tamam(?: kapat)?)(?: muhittin| lütfen)?[.!]?$/i;
let acik = null, sira = 0; export const acikMi = () => !!acik;
export function kapat() { acik?.(); acik = null; sira++; }
export async function tara(konu) { const K = secKaynak(konu);          // ekranı açar, tarar, {soz, secenek} döndürür. Yarıda kapatılırsa null
  kapat(); const no = sira, once_ = document.activeElement; if (!document.getElementById('tr-stil')) { const s = el('style'); s.id = 'tr-stil'; s.textContent = CSS; document.head.append(s); }
  const Y = el('section'); Y.id = 'tarama'; Y.setAttribute('role', 'dialog'); Y.setAttribute('aria-modal', 'true'); Y.setAttribute('aria-label', 'İnternet taraması'); const bas = el('header'), h2 = el('h2', '', konu ? `“${konu}” haberleri` : 'Günün haberleri'), k = el('button'); k.id = 'tr-kapat'; k.type = 'button'; k.setAttribute('aria-label', 'Taramayı kapat'); k.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'; bas.append(h2, k);
  const G = el('div'), yan = el('div'), ust = el('div'), tuval = el('canvas'), say = el('div'), kay = el('div'), liste = el('div'); G.id = 'tr-govde'; yan.id = 'tr-yan'; ust.id = 'tr-ust'; tuval.id = 'tr-kure'; tuval.setAttribute('aria-hidden', 'true'); say.id = 'tr-say'; kay.id = 'tr-kaynak'; liste.id = 'tr-liste'; liste.tabIndex = -1;
  const S = ['kaynak', 'başlık', 'haber', 'saniye'].map((a) => { const d = el('div'), b = el('b', '', '0'); d.append(b, el('span', '', a)); say.append(d); return b; }), I = K.map(([a, , b]) => { const i = el('i', '', a === 'Haberler.com' ? `${a} ${b}` : a); kay.append(i); return i; });
  ust.append(tuval, say); yan.append(ust, kay); G.append(yan, liste); Y.append(bas, G); document.body.append(Y); k.focus({ preventScroll: true });
  const hal = K.map(() => 0), dur = kureCiz(tuval, hal), t0 = performance.now(), saat = setInterval(() => { S[3].textContent = ((performance.now() - t0) / 1000).toFixed(1).replace('.', ','); }, 100);
  const tus = (e) => { if (e.key === 'Escape') { e.stopPropagation(); kapat(); } }; addEventListener('keydown', tus, true); acik = () => { clearInterval(saat); dur(); removeEventListener('keydown', tus, true); Y.remove(); once_?.isConnected && once_.focus?.({ preventScroll: true }); }; k.onclick = kapat;
  const r = await topla(konu, (i, iyi, n, k) => { hal[i] = iyi ? 1 : -1; I[i].className = iyi ? 'var' : 'yok'; if (!iyi) I[i].title = 'Cevap vermedi'; S[0].textContent = k; S[1].textContent = n; }, K);
  if (no !== sira) return null; clearInterval(saat); dur(); S[2].textContent = r.olay.length; S[3].textContent = r.sn.toFixed(1).replace('.', ',');
  const kart = (o, i) => { const d = el('div', 'tr-kart'), b = el('button'), s = el('small'); b.type = 'button'; b.setAttribute('aria-expanded', 'false'); s.append(el('em', '', o.H.length > 1 ? `${o.H.length} kaynak` : o.H[0].kaynak), ` · ${once(o.H[0].an)}`); b.append(el('b', '', o.H[0].baslik), s); d.style.animationDelay = Math.min(i, 9) * 55 + 'ms'; let a = null; b.onclick = () => { if (a) { a.remove(); a = null; } else d.append(a = karsilastir(o)); b.setAttribute('aria-expanded', String(!!a)); }; d.append(b); return d; };
  liste.append(...r.olay.slice(0, EN_COK).map(kart)); if (r.olay.length > EN_COK) { const d = el('button', 'tr-not', `Kalan ${r.olay.length - EN_COK} haberi göster`); d.type = 'button'; d.style.minHeight = '48px'; d.onclick = () => d.replaceWith(...r.olay.slice(EN_COK, 120).map((o) => kart(o, 0))); liste.append(d); }
  if (!r.olay.length) liste.append(el('p', 'tr-not', r.kaynak ? 'Bu konuda yeni haber bulamadım.' : 'Kaynakların hiçbiri cevap vermedi.')); if (r.atlanan) liste.append(el('p', 'tr-not', `Ağır içerikli ${r.atlanan} haber gösterilmedi.`));
  return { ...ozetle(r), olcu: r };
}
