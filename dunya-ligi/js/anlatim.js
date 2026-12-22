// MAC ANLATIMI (24 Kasim 2026 gece) — cumleler 10 gorevli + bagimsiz denetmen dalgasindan (ICERIK-TASLAK-24KAS.json), mekanik
// denetimden gecti: kesme yok, yer tutucuya ek yok, uydurma olay yok. Sayilar ve adlar MAC KAYDINDAN; ayni mac hep ayni cumle.

import { uretec, tohumla } from './simulasyon.js?v=1797972897';

export const BANKA = {
  acilis: [
    "{oyuncu} attı, {takim} maçın ilk golünü buldu. Skor {skor}.",
    "Maçın ilk golü {dakika}. dakikada geldi, atan {oyuncu}.",
    "Golsüz eşitlik bozuldu: {oyuncu} ağları buldu, skor {skor}.",
    "İlk golün sahibi {takim}, topu ağlara gönderen {oyuncu}.",
    "İlk gol {takim} hanesine yazıldı: {oyuncu}, {dakika}. dakika.",
    "{takim} {oyuncu} ile öne geçti, tabelada {skor} yazıyor.",
    "Skoru açan isim {oyuncu}, {rakip} geride kaldı.",
    "{dakika}. dakika: {oyuncu} golü buldu, {takim} bir sıfır önde.",
  ],
  beraberlik: [
    "{takim} skora denge getirdi, atan {oyuncu}: {skor}.",
    "Fark silindi: {takim} {oyuncu} ile yeniden eşitliği yakaladı.",
    "{rakip} artık önde değil. {oyuncu} beraberliği getiren golü attı.",
    "{dakika}. dakikada {oyuncu} skoru eşitledi, tabela {skor}.",
    "{takim} geriden gelip eşitliği sağladı, golü {oyuncu} attı.",
    "Beraberlik golünü atan isim {oyuncu}. Skor {skor}.",
    "{oyuncu} fileleri buldu; iki takım yeniden başa baş: {skor}.",
    "Bir gol gerideki {takim} için dengeyi {oyuncu} sağladı.",
  ],
  oneGecme: [
    "{oyuncu} golü attı, {takim} öne geçti. Skor {skor}.",
    "Eşitlik bozuldu: {oyuncu} fileleri buldu, {takim} bir gol önde.",
    "{dakika}. dakikada {oyuncu} dengeyi bozdu, tabela {skor}.",
    "{takim} üstünlüğü ele geçirdi, golü {oyuncu} kaydetti.",
    "{oyuncu} topu ağlara gönderdi; {rakip} geriye düştü.",
    "{takim} iki takımı ayıran golü buldu: {oyuncu}, {dakika}. dakika.",
    "Üstünlük golü {oyuncu} imzalı, skor {skor}.",
    "Önde olan artık {takim}: {oyuncu} golü attı.",
  ],
  artiran: [
    "{takim} bir gol daha buldu, atan {oyuncu}. Skor {skor}.",
    "{takim} üstünlüğünü sürdürdü ve {oyuncu} farkı artırdı.",
    "{dakika}. dakikada {oyuncu} ağları buldu, {rakip} kalesinde bir gol daha gördü.",
    "Fark büyüyor: {oyuncu} attı, tabela {skor}.",
    "{takim} bir gol daha ekledi: {oyuncu}, {dakika}. dakika, skor {skor}.",
    "Öndeki {takim} bir kez daha ağları buldu: {oyuncu}, skor {skor}.",
    "{rakip} gerideyken {oyuncu} farkı bir gol daha açtı.",
  ],
  azaltan: [
    "{takim} farkı azalttı, golün sahibi {oyuncu}. Skor {skor}.",
    "{takim} hâlâ geride ama {oyuncu} farkı bir gol indirdi. Skor {skor}.",
    "{dakika}. dakikada {oyuncu} ağları buldu, {takim} rakibine yaklaştı.",
    "Fark küçüldü: {oyuncu} golü attı, tabela {skor}.",
    "{takim} bir golle karşılık verdi, atan {oyuncu}. Skor {skor}.",
    "Skor {skor}: {oyuncu}, {takim} adına farkı daralttı.",
    "{oyuncu} fileleri buldu, {rakip} yine de önde.",
    "{oyuncu} attı ama {takim} için fark kapanmadı: {skor}.",
  ],
  sonDakika: [
    "Bitime az kala {oyuncu} golü attı. Skor {skor}.",
    "Bitişe doğru {oyuncu} ağları buldu, tabela {skor}.",
    "Son dakikalarda {takim} gole ulaştı: {oyuncu}.",
    "{oyuncu} bitime dakikalar kala attı, skor {skor} oldu.",
    "{dakika}. dakika: {takim} için son bölümde gol, atan {oyuncu}.",
    "Son bölümde {oyuncu} golü buldu, {rakip} karşısında skor {skor}.",
    "Geç gelen golün sahibi {oyuncu}: {dakika}. dakika, skor {skor}.",
    "Süre azalırken {takim} golü attı; {oyuncu} skoru {skor} yaptı.",
  ],
  uzatma: [
    "Uzatma dakikalarında {oyuncu} golü attı. Skor {skor}.",
    "Normal süre bitti ama gol var: {oyuncu}, {dakika}. dakika.",
    "{takim} uzatmada gol buldu, atan {oyuncu}, tabela {skor}.",
    "Hakemin eklediği sürede {oyuncu} ağları buldu: {skor}.",
    "Eklenen dakikalarda {takim} {oyuncu} ile skoru {skor} yaptı.",
    "{oyuncu} uzatmada fileleri buldu. {dakika}. dakikada skor {skor}.",
    "Normal süre dolmuşken {oyuncu} attı, {rakip} karşısında skor {skor}.",
    "Uzatma anlarında gol {takim} cephesinden geldi: {oyuncu}.",
  ],
  asist: [
    "{oyuncu} golü attı. Asist: {asist}. Skor {skor}.",
    "Son pası {asist} verdi, {oyuncu} ağları buldu.",
    "{takim} adına {oyuncu} attı, asist {asist} hanesine yazıldı.",
    "{asist} hazırladı, {oyuncu} tamamladı. {takim} golü buldu.",
    "{dakika}. dakikadaki gol {asist} ve {oyuncu} ortaklığından geldi, skor {skor}.",
    "{takim} skoru {skor} yaptı: {oyuncu} attı, {asist} asist yaptı.",
    "Pasın sahibi {asist}, golün sahibi {oyuncu}.",
  ],
  firsat: [
    "{oyuncu} pozisyona girdi, karşısında {kaleci} vardı. Gol olmadı.",
    "{dakika}. dakikada {takim} fırsat yakaladı, {oyuncu} {kaleci} karşısında sonuca gidemedi.",
    "{oyuncu} şutunu çekti, kalede {kaleci}. Skor değişmedi.",
    "{takim} fırsatı {oyuncu} ile yakaladı, {kaleci} karşısında gol gelmedi.",
    "{oyuncu} gole yaklaştı ama {kaleci} karşısında skoru değiştiremedi.",
    "Kalede {kaleci} varken {oyuncu} şansını denedi, gol çıkmadı.",
    "{dakika}. dakikada {oyuncu} fırsatı kaçırdı, kalede {kaleci} vardı.",
    "Kaçan fırsat: {oyuncu}, karşısındaki kaleci {kaleci}.",
  ],
  sari: [
    "{dakika}. dakikada {oyuncu} sarı kart gördü.",
    "Hakem {oyuncu} için sarı kart çıkardı.",
    "{takim} oyuncusu {oyuncu} bundan sonra sarı kartla oynayacak.",
    "{oyuncu} sarı kartla uyarıldı.",
    "Sarı kart {takim} tarafında: {oyuncu}.",
    "{oyuncu} hakemin defterine yazıldı: sarı kart, {dakika}. dakika.",
    "Sarı kart: {oyuncu} ({takim}), {dakika}. dakika.",
  ],
  kirmizi: [
    "{oyuncu} doğrudan kırmızı kart gördü, {takim} eksik kaldı.",
    "{dakika}. dakikada {oyuncu} kırmızı kartla oyun dışı kaldı.",
    "Hakem {oyuncu} için kırmızı kart gösterdi, {takim} maçı eksik sürdürecek.",
    "Kırmızı kart {takim} tarafında: {oyuncu} sahadan ayrıldı.",
    "{oyuncu} oyundan atıldı, kart doğrudan kırmızı.",
    "{takim} bir oyuncusunu kaybetti: {oyuncu} kırmızı kart aldı.",
    "{oyuncu} için maç bitti, hakem kırmızı kartı çıkardı.",
    "{oyuncu} kırmızıyı gördü, {takim} sahada bir kişi azaldı.",
  ],
  ikinciSari: [
    "{oyuncu} ikinci sarıyı gördü ve oyundan atıldı.",
    "İkinci sarı kart {oyuncu} için kırmızıya döndü, {takim} eksik kaldı.",
    "{dakika}. dakikada {oyuncu} bir sarı daha aldı, iki sarı bir kırmızı etti.",
    "{oyuncu} yeniden sarı gördü, {takim} eksik oynayacak.",
    "Hakem {oyuncu} için ikinci sarıyı gösterdi, oyuncu sahadan ayrıldı.",
    "{takim} oyuncusu {oyuncu} ikinci sarının ardından sahayı terk etti.",
    "Sarı kartı bulunan {oyuncu} bir kart daha görüp oyun dışı kaldı.",
    "{oyuncu} maçı ikinci sarıyla erken bitirdi, {takim} bir kişi azaldı.",
  ],
  /* K-DL17 (28 Kas 2026): motor-2 degisiklik, penalti, ofsayt olaylari kayda girdi; ekran metni KESMESIZ. */
  /* OLAY-KATALOGU-29KAS 1.4: degisikligin NEDENI kayitta var (motor2: 'kaleci atildi', 'sakat'); genel cumle yerine nedeni soyler. */
  degisiklikKaleci: [
    "{takim} kalecisiz kaldı: yedek kaleci {oyuncu} girdi, {cikan} oyundan çıkarıldı.",
    "Kırmızı kartın bedeli: {cikan} kenara geldi, eldivenleri {oyuncu} giydi.",
    "{dakika}. dakika: {takim} kaleye {oyuncu} ile döndü, {cikan} çıktı.",
  ],
  degisiklikSakat: [
    "{cikan} sakatlık nedeniyle devam edemedi, yerine {oyuncu} girdi.",
    "{takim} zorunlu değişiklik yaptı: sakatlanan {cikan} yerine {oyuncu}.",
    "{dakika}. dakikada {cikan} sakatlandı ve çıktı, {oyuncu} oyunda.",
  ],
  /* motor2.js:219 nedenleri: 'skoru koru' (onde, forvet olmayan girer), 'hucum' (geride, forvet girer), 'kartli' (sarili oyuncu cikar), 'devre arasi'. */
  degisiklikSkor: [
    "{takim} skoru korumaya döndü: {cikan} çıktı, {oyuncu} girdi.",
    "{dakika}. dakika: önde olan {takim} savunmayı sağlamlaştırdı, {oyuncu} oyunda.",
    "{takim} önlem aldı: {cikan} yerine daha savunmacı {oyuncu}.",
  ],
  degisiklikHucum: [
    "{takim} skor için risk aldı: {cikan} çıktı, forvet {oyuncu} girdi.",
    "Geride kalan {takim} hücuma yüklendi: {oyuncu} oyunda.",
    "{dakika}. dakikada {takim} bir forvet daha ekledi: {oyuncu}, {cikan} yerine.",
  ],
  degisiklikKart: [
    "Sarı kartı olan {cikan} riske atılmadı, yerine {oyuncu} girdi.",
    "{takim} ikinci sarıdan korktu: {cikan} çıktı, {oyuncu} oyunda.",
    "{dakika}. dakika: kartlı {cikan} kenara alındı, {oyuncu} girdi.",
  ],
  degisiklikDevre: [
    "Devre arasında değişiklik: {takim} tarafında {cikan} yerine {oyuncu}.",
    "İkinci yarıya {oyuncu} ile başlayan {takim}, {cikan} oyuncusunu soyunma odasında bıraktı.",
    "{takim} devre arasında {cikan} yerine {oyuncu} aldı.",
  ],
  degisiklik: [
    "{takim} değişikliğe gitti: {oyuncu} girdi, {cikan} çıktı.",
    "{dakika}. dakikada {cikan} kenara geldi, yerine {oyuncu} oyunda.",
    "Oyuncu değişikliği {takim} tarafında: {cikan} yerine {oyuncu}.",
    "{oyuncu} oyuna dahil oldu, {cikan} kulübeye döndü.",
    "{takim} tazelendi: {cikan} çıktı, {oyuncu} girdi.",
    "{cikan} görevini {oyuncu} ile değiştirdi, {dakika}. dakika.",
  ],
  cikis: [
    "{cikan} oyundan çıktı, {takim} yerine kimseyi sokamadı.",
    "{takim} eksik kaldı: {cikan} çıktı, değişiklik hakkı yoktu.",
    "{dakika}. dakikada {cikan} sahayı terk etti, yerine giren olmadı.",
  ],
  penalti: [
    "{dakika}. dakikada penaltı: {oyuncu} düşürüldü, {takim} için büyük fırsat.",
    "Hakem beyaz noktayı gösterdi, penaltıyı kazandıran {oyuncu}.",
    "{takim} penaltı kazandı, pozisyonun sahibi {oyuncu}.",
    "Ceza sahasında faul: {oyuncu} yerde, penaltı {takim} lehine.",
  ],
  ofsayt: [
    "{oyuncu} ofsayta yakalandı.",
    "Yan hakemin bayrağı kalktı: {oyuncu} ofsayt.",
    "{takim} atağı ofsaytla bitti, {oyuncu} önde kaldı.",
    "{dakika}. dakikada {oyuncu} ofsayt pozisyonunda.",
  ],
};

/** Golun grubu: kayittaki skordan (olaydan SONRAKI ev-dep) ve dakikadan. Oncelik: uzatma > son dakika > acilis/beraberlik/one gecme > azaltan/artiran. */
export function golGrubu(o, mac) {
  const m = /^(\d+)-(\d+)$/.exec(String((o && o.skor) || ''));
  if (!m) return null;
  const evMi = o.takim === mac.ev, A = Number(m[evMi ? 1 : 2]), B = Number(m[evMi ? 2 : 1]);
  const sure = Number((mac.istatistik || {}).macDakika) || 90, dk = Number(o.dakika);
  if (dk > sure) return 'uzatma';
  if (dk >= 85) return 'sonDakika';
  if (A === 1 && B === 0) return 'acilis';
  if (A === B) return 'beraberlik';
  if (A === B + 1) return 'oneGecme';
  return A < B ? 'azaltan' : 'artiran';
}

const NEDEN_GRUBU = { 'kaleci atildi': 'degisiklikKaleci', sakat: 'degisiklikSakat', 'skoru koru': 'degisiklikSkor', hucum: 'degisiklikHucum', kartli: 'degisiklikKart', 'devre arasi': 'degisiklikDevre' };
const grupBul = (o, mac) => o.tur === 'gol' ? golGrubu(o, mac) : o.tur === 'firsat' ? (o.kaleci ? 'firsat' : null) : o.tur === 'sari' ? 'sari'
  : o.tur === 'kirmizi' ? (o.ikinciSari ? 'ikinciSari' : 'kirmizi')
  : o.tur === 'degisiklik' ? (o.oyuncu ? (NEDEN_GRUBU[o.neden] || 'degisiklik') : (o.cikan ? 'cikis' : null)) : o.tur === 'penalti' ? 'penalti' : o.tur === 'ofsayt' ? 'ofsayt' : null;

/* G-057 SEZON DESTESI (25 Kas 2026, OLCULDU 12 sezon): her mac bagimsiz karildigi icin kullanici bir onceki macinin cumlelerinin %36sini yeniden okuyordu, en cok
   gorulen cumle sezonda 11 kez cikiyordu. Kullanicinin maclarinda deste sezon boyunca TEKTIR ve hafta hafta kaldigi yerden dondurulur (adim = macta beklenen kullanim). */
const ADIM = { sari: 4, firsat: 3, degisiklik: 4, ofsayt: 2 };
const onbellek = new WeakMap();
/** Macin butun olaylarinin cumleleri (Map olay -> metin). Grup icinde cumleler bitmeden TEKRAR etmez; tohum macin kendisi. */
export function macAnlatimi(mac, adOf) {
  if (!mac || !Array.isArray(mac.olaylar)) return new Map();
  const hazir = onbellek.get(mac.olaylar);
  if (hazir && hazir.n === mac.olaylar.length) return hazir.m;
  const sira = {}, sonuc = new Map(), kok = 'anlatim|' + mac.hafta + '|' + mac.ev + '|' + mac.dep + '|' + mac.evGol + '-' + mac.depGol;
  const benim = mac.ev === 'ben' || mac.dep === 'ben', hf = Math.max(0, (Number(mac.hafta) || 1) - 1);
  const sirala = g => {
    const r = uretec(tohumla((benim ? 'deste' : kok) + '|' + g)), l = BANKA[g].map(m => [r(), m]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    if (!benim) return l;
    const bas = hf * (ADIM[g] || 1) % l.length; return l.slice(bas).concat(l.slice(0, bas));
  };
  const sure = Number((mac.istatistik || {}).macDakika) || 90;
  mac.olaylar.forEach((o, i) => {
    let g = grupBul(o, mac);
    if (!g) return;
    /* Asist hemen her golde var; cesitlilik icin yalniz farki artiran gollerin yarisinda asist cumlesi. */
    if (g === 'artiran' && o.asist && uretec(tohumla(kok + '|asist|' + i))() < 0.5) g = 'asist';
    const l = sira[g] = sira[g] || { liste: sirala(g), n: 0 };
    const dk = Number(o.dakika), D = { takim: adOf(o.takim), rakip: adOf(o.takim === mac.ev ? mac.dep : mac.ev), oyuncu: o.oyuncu, kaleci: o.kaleci, asist: o.asist, skor: o.skor, cikan: o.cikan, dakika: dk > sure ? sure + '+' + (dk - sure) : dk };
    for (let d = 0; d < l.liste.length; d++) {
      const s = l.liste[l.n++ % l.liste.length];
      const yt = s.match(/\{(\w+)\}/g) || [];
      if (!yt.every(y => { const x = D[y.slice(1, -1)]; return x !== undefined && x !== null && x !== '' && x !== '-'; })) continue;   // alan yoksa baska cumle
      sonuc.set(o, s.replace(/\{(\w+)\}/g, (_, y) => String(D[y])));
      break;
    }
  });
  onbellek.set(mac.olaylar, { n: mac.olaylar.length, m: sonuc });
  return sonuc;
}

/** Tek olayin cumlesi; banka kapsamiyorsa null (cagiran eski metne duser). */
export function anlatimCumlesi(o, mac, adOf) { return macAnlatimi(mac, adOf).get(o) || null; }

/* ───────────────────────── SINAMA ───────────────────────── */
export function anlatimSinamasi() {
  const s = [];
  const ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  const tum = Object.values(BANKA).flat();
  ok('banka: 22 grup (K-DL17 +degisiklik, cikis, penalti, ofsayt; 1.4 +6 neden grubu), en az 125 cumle, kesme/tirnak yok, yer tutucuya ek yok, en cok 110 karakter, tekrar yok', Object.keys(BANKA).length === 22 && tum.length >= 125
    && tum.every(x => !/['’"“”]/.test(x) && x.length <= 110 && !/\}[A-Za-zçğıöşüÇĞİÖŞÜ]/.test(x)) && new Set(tum).size === tum.length, String(tum.length));
  const G = (t, d, sk) => ({ tur: 'gol', takim: t, dakika: d, skor: sk, oyuncu: 'Oyuncu' + String.fromCharCode(65 + d % 26), asist: 'Asistci' });
  const M = ol => ({ hafta: 3, ev: 'a', dep: 'b', evGol: 9, depGol: 9, istatistik: { macDakika: 90 }, olaylar: ol });
  const mac = M([G('a', 5, '1-0'), G('b', 20, '1-1'), G('b', 30, '1-2'), G('b', 40, '1-3'), G('a', 60, '2-3'), G('a', 86, '3-3'), G('b', 93, '3-4')]);
  const gr = mac.olaylar.map(o => golGrubu(o, mac)).join(' ');
  ok('gol gruplari kayittaki skordan (ev ve deplasman dogru okunur)', gr === 'acilis beraberlik oneGecme artiran azaltan sonDakika uzatma', gr);
  const ad = id => ({ a: 'Alfa', b: 'Beta' })[id];
  const an = macAnlatimi(mac, ad);
  ok('her golun cumlesi var, yer tutucu kalmaz, uzatma dakikasi 93 diye yazilmaz', mac.olaylar.every(o => an.get(o) && !/[{}]/.test(an.get(o))) && [...an.values()].every(x => !/\b93\b/.test(x)), [...an.values()].join(' | '));
  const iki = macAnlatimi(JSON.parse(JSON.stringify(mac)), ad);
  ok('ayni mac hep AYNI anlatim (yeniden yukleyince degismez)', JSON.stringify([...an.values()]) === JSON.stringify([...iki.values()]));
  const cok = M(Array.from({ length: 7 }, (_, i) => ({ tur: 'sari', takim: i % 2 ? 'a' : 'b', dakika: 10 + i, oyuncu: 'Kisi' })));
  const cv = [...macAnlatimi(cok, ad).values()].map(x => x.replace(/\d+/g, '').replace(/Alfa|Beta/g, ''));
  ok('yedi sari kartta yedi FARKLI cumle (grup bitmeden tekrar yok)', cv.length === 7 && new Set(cv).size === 7, String(new Set(cv).size));
  { /* G-057: kullanicinin ardisik maclari */
    const benM = h => ({ hafta: h, ev: h % 2 ? 'ben' : 'r1', dep: h % 2 ? 'r2' : 'ben', evGol: 1, depGol: 1, istatistik: { macDakika: 90 }, olaylar: [{ tur: 'gol', takim: 'ben', dakika: 5, skor: h % 2 ? '1-0' : '0-1', oyuncu: 'O' }].concat(Array.from({ length: 4 }, (_, i) => ({ tur: 'sari', takim: 'ben', dakika: 20 + i, oyuncu: 'O' }))) });
    let ilk = 0, ortak = 0; for (let h = 1; h < 14; h++) { const a = [...macAnlatimi(benM(h), () => 'T').values()].map(x => x.replace(/\d+/g, '#')), b = [...macAnlatimi(benM(h + 1), () => 'T').values()].map(x => x.replace(/\d+/g, '#')); if (a[0] === b[0]) ilk++; ortak += b.filter(x => a.includes(x)).length; }
    ok('G-057: ardisik iki macta acilis cumlesi ayni degil, sari kart cumlesinde en cok 1 ortak', ilk === 0 && ortak <= 13, ilk + ' / ' + ortak); }
  const eksik = M([{ tur: 'firsat', takim: 'a', dakika: 9, oyuncu: 'X' }, { tur: 'sakatlik', takim: 'a', dakika: 9, oyuncu: 'Y' }, { tur: 'kirmizi', takim: 'b', dakika: 70, oyuncu: 'Z', ikinciSari: true }]);
  const em = macAnlatimi(eksik, ad);
  ok('kalecisiz firsat ve bilinmeyen tur icin cumle UYDURULMAZ (eski metin); ikinci sari ayri grup', !em.get(eksik.olaylar[0]) && !em.get(eksik.olaylar[1]) && /sarı/i.test(em.get(eksik.olaylar[2]) || ''), em.get(eksik.olaylar[2]));
  { /* K-DL17: yeni turlerin cumlesi; degisiklikte iki ad da gecer, giren yoksa cikis cumlesi, kesme yok */
    const yn = M([{ tur: 'degisiklik', takim: 'a', dakika: 61, oyuncu: 'Giren', cikan: 'Cikan', neden: 'taze guc' }, { tur: 'degisiklik', takim: 'b', dakika: 70, oyuncu: null, cikan: 'Yalniz' }, { tur: 'penalti', takim: 'b', dakika: 75, oyuncu: 'Kazandiran' }, { tur: 'ofsayt', takim: 'a', dakika: 80, oyuncu: 'Onde' }]);
    const ym = macAnlatimi(yn, ad), c = yn.olaylar.map(o => ym.get(o) || '');
    const nd = M([{ tur: 'degisiklik', takim: 'a', dakika: 52, oyuncu: 'Yedekkaleci', cikan: 'Forvet', neden: 'kaleci atildi' }, { tur: 'degisiklik', takim: 'b', dakika: 33, oyuncu: 'Taze', cikan: 'Yarali', neden: 'sakat' }]);
    const nm = macAnlatimi(nd, ad), n0 = nm.get(nd.olaylar[0]) || '', n1 = nm.get(nd.olaylar[1]) || '';
    const ng = M(['skoru koru', 'hucum', 'kartli', 'devre arasi', 'taze guc', 'bilinmeyen'].map((n, i) => ({ tur: 'degisiklik', takim: 'a', dakika: 50 + i, oyuncu: 'G' + i, cikan: 'C' + i, neden: n })));
    const ngm = macAnlatimi(ng, ad), gc = ng.olaylar.map(o => ngm.get(o) || '');
    ok('1.4: skoru koru / hucum / kartli / devre arasi cumleleri nedeni soyler; taze guc ve bilinmeyen neden genel cumle', /koru|savunma|önlem/i.test(gc[0]) && /risk|hücum|forvet/i.test(gc[1]) && /sarı|kart/i.test(gc[2]) && /devre|ikinci yarı/i.test(gc[3]) && gc.every((x, i) => /G\d/.test(x) && x.includes('G' + i)) && gc.every(x => !/[{}'’]/.test(x)), gc.join(' | '));
    ok('1.4: kaleci atilinca ve sakatlikta degisiklik cumlesi NEDENI soyler (kale/eldiven; sakat), iki ad da gecer, kesme yok',
      /kale|eldiven/i.test(n0) && /Yedekkaleci/.test(n0) && /Forvet/.test(n0) && /sakat/i.test(n1) && /Taze/.test(n1) && /Yarali/.test(n1) && ![n0, n1].some(x => /[{}'’]/.test(x)), n0 + ' | ' + n1);
    ok('K-DL17: degisiklik (giren+cikan), cikis (giren yok), penalti, ofsayt cumleleri; yer tutucu ve kesme yok', /Giren/.test(c[0]) && /Cikan/.test(c[0]) && /Yalniz/.test(c[1]) && !/null|undefined/.test(c[1]) && /Kazandiran/.test(c[2]) && /Onde/.test(c[3]) && c.every(x => x && !/[{}'’]/.test(x)), c.join(' | ')); }
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}
