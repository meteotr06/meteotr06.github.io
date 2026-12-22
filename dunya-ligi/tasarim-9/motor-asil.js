/* Dünya Ligi · tasarim-7 · ASIL MOTOR KÖPRÜSÜ — ekranlar motor.js'ten ne istiyorsa aynı adlarla verir; sayıları js/ altındaki asıl oyun üretir.
   Burada maç, puan, reyting ya da moral HESAPLANMAZ; çağrılır ve biçimi çevrilir. Plan: BAGLANTI-PLANI.md. Açılışı: ?kopru=1 (index.html). */
import * as ESKI from './motor.js?saf'; /* yalnız biçim ve görsel yardımcılar; soru işaretli adres import map'e takılmaz */

export const KOPRU = true;
/* bütün js/ modülleri tek damgayla gelmeli: damga farklıysa tarayıcı ikinci bir kopya açar ve maç ayrıntısı (m2Tam) boş kalır */
const DAMGA = /\?v=(\d+)/.exec(await (await fetch('../js/motor2-kopru.js', { cache: 'no-store' })).text())[1];
const al = ad => import(`../js/${ad}.js?v=${DAMGA}`);
const [L, KU, VE, DI, UY, MO, KO, CE, ME, BE, GK, HO, MK, SI, TA, PR, AN, KI, KB, EK, SZ, GE, M2, MD, TM, TR, AR, WA, YT, DT, SO, GT, OS, RK, AL, SP, RZ, KR, SD, HP, AT, KP, HS, SL, KS, OT, OE, LD] = await Promise.all(['lig', 'kurallar', 'veri', 'dizilis', 'uyum', 'moral', 'kondisyon', 'ceza', 'merkez', 'beklenti', 'gelenkutusu', 'hafta-ozeti', 'motor2-kopru', 'simulasyon', 'tavir', 'prim', 'antrenman', 'kisilik', 'kabuk-ciz', 'ekonomi', 'sezon-zinciri', 'gelisim', 'motor2', 'mac-depo', 'transfer-masasi', 'transfer', 'arama', 'waiver', 'yapay-transfer', 'deger-takvimi', 'soz', 'gelen-teklif', 'oyun-stili', 'rakiplik', 'anlatim', 'sezonprimi', 'riza', 'karar', 'soyunma', 'haftaplan', 'artirma', 'kupa', 'hastalik', 'sozlesme', 'keskinlik', 'oyuncu-tarzi', 'oyuncu-egilim', 'lig-duzeltme'].map(al));
export const ANLATIM = AL.BANKA; /* onaylı cümle bankası (spiker.js) */
const kopya = x => JSON.parse(JSON.stringify(x));
const kur = kopya(KU.VARSAYILAN_KURALLAR), BEN = 'ben';

/* ---------- biçim ve görsel adlar (eski motordan aynen) ---------- */
export const { DEKUPE, DILIM, GUC_K, HAT, HAT_RENK, HAT_SIRA, MAC_TEMPO_K, MEVKI_AD, ROL_ASIST, ROL_GOL, ROL_KART, TABAN, UI, ULKE, VERI, avYaz, basHarf, deger, esc, fotoUrl, gamma, isaret, kirp, kisaAd, lum, renkFark, rng, secAgirlik, sinif, tr1, tr2, ulke } = ESKI;
export const { karakter, kisilikEtiketleri, kisilikKaynagi } = KI;
KI.gercekKisilikYukle(await fetch('gercek/kisilik.json', { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).then(j => j && j.oyuncu).catch(() => null));
/* OYUNCU TARZI (22 Ara, js/oyuncu-tarzi.js): yalnız yerel gerçek veriden; yoksa kimsenin tarzı yok */
OT.tarzYukle(await fetch('gercek/tarz.json', { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).catch(() => null));
export const tarz = (p, slot) => OT.tarzAl(p, slot);
/* OYUNCU EĞİLİMİ (22 Ara, js/oyuncu-egilim.js): gerçek gol/asist/kart eğilimi; yalnız yerel veri, kural simulasyon.gercekEgilim. Yoksa herkes 1 */
OE.egilimYukle(await fetch('gercek/egilim.json', { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).catch(() => null));
LD.duzeltmeYukle(await fetch('gercek/lig-duzeltme.json', { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).catch(() => null)); /* 22 Ara: lig düzeltmesi verisi (yalnız yerel; yoksa havuz AYNEN) */
HAT.OOS = 'OS'; MEVKI_AD.OOS = 'Ofansif orta saha'; ROL_GOL.OOS ??= .5;

/* ---------- özgün kalıp (yayın): kullanıcının takımı + 17 özgün kulüp; adlar uydurmadır. 21 Ara: armaları gorsel.js armaS şablonundan (eski nakış A001… arşivde) ---------- */
const KULUPLER = [
  ['Sarpkaya', 'SRP', '#16264D', '#C4622D', 0], ['Kıyı Işığı', 'KIY', '#0E5A52', '#E0533B', 1], ['Geceyurdu', 'GCY', '#5A1F45', '#D9A93C', 2], ['Çamdoruk', 'ÇAM', '#1D5233', '#F2F0E8', 3],
  ['Taşhisar', 'THS', '#A8202B', '#1E2126', 4], ['Rüzgarkoy', 'RÜZ', '#4FA6DC', '#F4F6F7', 5], ['Meşedağı', 'MEŞ', '#55702C', '#F0E4C6', 6], ['Dörtnal', 'DÖR', '#6A3522', '#EADFC6', 7],
  ['Çarkspor', 'ÇRK', '#D9682C', '#2F5078', 8], ['Kutupyıldızı', 'KTP', '#1F47A0', '#7A1B2C', 9], ['Ulukemer', 'ULU', '#DDAA42', '#1B4672', 10], ['Kalem Akademi', 'KLM', '#131B3A', '#D8A64A', 11],
  ['Kızılnar', 'NAR', '#D0303C', '#F3EDE0', 12], ['Dalgakıran', 'DLG', '#5B6B78', '#C4602F', 14], ['Altınanahtar', 'ANH', '#1B1E22', '#2458C5', 16], ['Zeytinlik', 'ZYT', '#F1EAD6', '#5D7030', 17], ['Karaşah', 'ŞAH', '#1B1E22', '#EFE7D8', 18],
];
/* GERÇEK KULÜPLER (15 Ara, kullanıcı: "logoların aynısını koyacaksın", "yalnız futbolcular değişecek"): ad, logo, forma rengi gerçek; kadrolar oyunun.
   YALNIZ YEREL: gercek/kulup yayın izin listesinde yok; dosya yoksa özgün kulüplere düşülür. Kalıp seçimi ?kalip=dunya|TR1|GB1|ES1|IT1|L1|FR1|ozgun */
const kalipAl = u => fetch(u, { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).catch(() => null), [KK, DK] = await Promise.all([kalipAl('gercek/kulup/kaliplar.json'), kalipAl('gercek/kulup/dunya-kaliplar.json')]);
/* DÜNYA LİGLERİ (16 Ara, dunya_kalip.py): 219 lig, Wikipedia ad/arma/forma; v.dunya işaretli, seçim listesinde ayrı (dunyaKaliplari). Ligde 17'den az gerçek kulüp varsa boş yer özgün kulüp kalır (tekrar yok) */
export const KULUP_KALIP = KK || DK ? { ...(KK || {}), ...(DK || {}) } : null;
export const KULUP_BILGI = new Map(Object.values(KULUP_KALIP || {}).flatMap(v => [...v.kulupler, ...(v.yedek || [])].map(c => [c.id, c])));
/* 21 Ara KULLANICI KARARI (AskUserQuestion "Gerçek kulüp olsun"; 16 Ara'daki "özgün ad + özgün arma" kararı DEĞİŞTİ): çevrimdışı rakipler GERÇEK kulüp
   (gerçek ad + gerçek logo + gerçek renk), kadrolar dünyadan karışık ve dengeli ('esit' bütçe), botlar transfer yapmaz. Gerçek logo yalnız yerel.
   Varsayılan 'dunya'. ?kalip=ozgun özgün kulüpleri, ?kalip=TR1... tek ülke kalıbını verir (ölçüm). */
const kalipSec = () => { const q = new URLSearchParams(location.search).get('kalip') || 'dunya'; return q !== 'ozgun' && KULUP_KALIP?.[q] ? q : null; };
/* en güçlü kadro en büyük kulübe gider: kalıptaki sıra kadro değeri sırasıdır (Transfermarkt) */
/* t.ozgun: kulübün ilk (özgün) kimliği bir kez saklanır; 'Yeni kulüpler' seçilince geri gelir. Oyuncunun kendi seçtiği gerçek kulüp rakiplere verilmez (yedekten sıradaki gelir) */
const ozgunSakla = t => t.ozgun || (t.ozgun = { ad: t.ad, kisa: t.kisa, renk1: t.renk1, renk2: t.renk2 });
const kimlikYaz = (t, c) => Object.assign(t, c ? { ad: c.ad, kisa: c.kisa, renk1: c.renk[0], renk2: c.renk[1], kulup: c.id, desen: c.desen } : { ...t.ozgun, kulup: null, desen: null });
/* aynı kulüp iki kimlikle gelebilir: TM listesi (ör. '11') ve dünya kalıbı (w-..., c.tm = '11'); çakışma ikisine birden bakar (16 Ara: iki Arsenal ölçüldü) */
const ayniKulup = (c, id) => !!(c && id && (c.id === id || c.tm === id));
/* iki kimlik no AYNI kulüp mü (TM '11' = dünya 'w-arsenal…' tm:'11'); takım kurmadaki ad hakkı denetimi de bunu kullanır (16 Ara gece: iki Arsenal ad hakkına takılıyordu) */
export const ayniKulupNo = (a, b) => !!(a && b && (a === b || ayniKulup(KULUP_BILGI.get(a), b) || ayniKulup(KULUP_BILGI.get(b), a)));
function kimlikPlani(takimlar, kalip, benKulup = S?.takim?.kulup) {
  const g = t => t.kadro.map(p => Number(p.reyting) || 0).sort((a, b) => b - a).slice(0, 11).reduce((a, b) => a + b, 0), rak = takimlar.filter(t => t.id !== BEN).sort((a, b) => g(b) - g(a));
  if (kalip === 'ozgun') return rak.map(t => [t, null]);
  const v = KULUP_KALIP[kalip], C = [...v.kulupler, ...(v.yedek || [])].filter(c => !ayniKulup(c, benKulup)); return rak.map((t, i) => [t, v.dunya ? C[i] || null : C[i % C.length]]);
}
function kimlikVer(takimlar, kalip) { for (const [t, c] of kimlikPlani(takimlar, kalip)) { ozgunSakla(t); kimlikYaz(t, c); } }
const kacis = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/* kayıttaki yazılarda (gelen kutusu, teklifler, geçmiş) eski kulüp adı yenisiyle değişir. TEK GEÇİŞ: A->B ve B->C aynı anda doğru yapılır.
   Bizim takımın nesnesi ve saklanan özgün kimlikler atlanır */
function metinYenile(degis) {
  const M_ = new Map(degis.filter(([a, b]) => a && a !== b)); if (!M_.size) return 0; let n = 0;
  const re = new RegExp('(?<![\\p{L}])(' + [...M_.keys()].sort((a, b) => b.length - a.length).map(kacis).join('|') + ')(?![\\p{L}])', 'gu'), ben = lig.takimlar.find(t => t.id === BEN);
  const yap = s => s.replace(re, x => { n++; return M_.get(x); }), gez = o => { if (o === ben) return; for (const k of Object.keys(o)) { if (k === 'ozgun' || k === 'kulup') continue;   /* 16 Ara: oyuncunun GERÇEK kulübü ("Real Madrid") yazı değildir, değişmez — ölçüldü: 324 oyuncudan 23'ü 'Ulukemer' oluyordu. Takımda kulup = kimlik no, ad değil */ const v = o[k]; if (typeof v === 'string') o[k] = yap(v); else if (v && typeof v === 'object') gez(v); } };
  gez(lig); return n;
}
/* 21 Ara: 16-21 Ara arasında ÖZGÜN kulüplerle kurulmuş kayıt, henüz maç oynanmadıysa gerçek kulüplere geçer (ad, kısa ad, renk, logo; yazılarda da).
   Maç oynanmışsa dokunulmaz (geçmiş yazılar ve tablo bozulmasın). ?kalip=... verilmişse (ölçüm) dokunulmaz. Kullanıcının kendi seçtiği gerçek kulüp rakibe verilmez. */
function gercegeDon(benKulup) {
  if (!lig || lig.ligKalibi !== 'ozgun' || new URLSearchParams(location.search).get('kalip') || !kalipDegisebilir() || !KULUP_KALIP?.dunya) return false;
  const P = kimlikPlani(lig.takimlar, 'dunya', benKulup); if (!P.length || P.some(([, c]) => !c)) return false;
  P.forEach(([t]) => ozgunSakla(t)); metinYenile(P.map(([t, c]) => [t.ad, c.ad])); P.forEach(([t, c]) => kimlikYaz(t, c)); lig.ligKalibi = 'dunya'; ligKirli = true; return true;
}
/* LİG KALIBI: yalnız kariyerin başında (maç oynanmadan) değişir */
export const kaliplar = () => [...Object.entries(KULUP_KALIP || {}).filter(([, v]) => !v.dunya).map(([k, v]) => ({ k, ad: v.ad, ornek: v.kulupler.slice(0, 3).map(c => c.id) })), { k: 'ozgun', ad: 'Yeni kulüpler', ornek: [] }];
export const dunyaKaliplari = () => Object.entries(KULUP_KALIP || {}).filter(([, v]) => v.dunya).map(([k, v]) => ({ k, ad: v.ad, ulke: v.ulke, konf: v.konf, n: v.kulupler.length, ornek: v.kulupler.slice(0, 3).map(c => c.id) }));
export const ligKalibi = () => lig.ligKalibi || 'ozgun';
export const kalipDegisebilir = () => !(Number(lig.oynananHafta) > 0) && !(lig.sonuclar || []).length;
export function ligKalibiSec(k) {
  if (!kalipDegisebilir() || (k !== 'ozgun' && !KULUP_KALIP?.[k]) || ligKalibi() === k) return false;
  const P = kimlikPlani(lig.takimlar, k); P.forEach(([t]) => ozgunSakla(t)); metinYenile(P.map(([t, c]) => [t.ad, c ? c.ad : t.ozgun.ad])); P.forEach(([t, c]) => kimlikYaz(t, c));
  lig.ligKalibi = k; kadroDegisti(); return true;
}
/* oyuncu kendi takımına gerçek kulüp seçti: o kulüp ligde rakipse, rakibin yerine kalıptan boştaki sıradaki kulüp gelir (adı yazılarda da değişir) */
export function benKulupSec(id) {
  const kal = lig.ligKalibi, v = KULUP_KALIP?.[kal], cak = id && lig.takimlar.find(t => t.id !== BEN && (t.kulup === id || ayniKulup(KULUP_BILGI.get(t.kulup), id))); if (!cak || !v) return null;
  const dolu = new Set(lig.takimlar.map(t => t.kulup)), c = [...v.kulupler, ...(v.yedek || [])].find(x => !ayniKulup(x, id) && !dolu.has(x.id));
  /* boşta gerçek kulüp yoksa (yedeksiz dünya ligi) rakip özgün kimliğine döner; eskiden null dönüyor, ligde aynı kulüp iki kez kalıyordu (16 Ara) */
  if (!c) { ozgunSakla(cak); metinYenile([[cak.ad, cak.ozgun.ad]]); kimlikYaz(cak, null); ligKirli = true; gorunumKur(); return cak.ad; }
  ozgunSakla(cak); metinYenile([[cak.ad, c.ad]]); kimlikYaz(cak, c); ligKirli = true; gorunumKur(); return c.ad; /* ekrandaki kulüp listesi hemen yenilenir (yoksa yenileyene kadar iki aynı kulüp görünüyordu) */
}
/* eski kayıt: özgün kulüpler gerçek kimliğe geçer; kadro, puan, geçmiş aynen kalır. Önce kayıt kenara kopyalanır; kopyalanamazsa geçiş YAPILMAZ */
/* forma verisi güncellenince (15 Ara: 99 kulüp kaynaktan) kayıttaki rakipler yeni formayı alır; bizim takım (0) kullanıcınındır, dokunulmaz */
function formaTazele() {
  let d = false;
  lig.takimlar.forEach((t, i) => { const kb = i && KULUP_BILGI.get(t.kulup); if (!kb) return; if (t.renk1 !== kb.renk[0] || t.renk2 !== kb.renk[1] || (t.desen ?? null) !== kb.desen) { t.renk1 = kb.renk[0]; t.renk2 = kb.renk[1]; t.desen = kb.desen; d = true; } });
  return d;
}
function gercegeGecir() {
  if (lig.ligKalibi === undefined) lig.ligKalibi = 'ozgun'; return false;   /* 16 Ara: gerçek kulüplere geçiş KAPALI (kullanıcı: gerçek lig takımı olmaz). Eski kod aşağıda, çalışmaz. */
  if (lig.ligKalibi !== undefined || !KULUP_KALIP?.dunya) return false;
  const rak = lig.takimlar.filter(t => t.id !== BEN); if (!rak.every(t => KULUPLER.some(k => k[0] === t.ad))) { lig.ligKalibi = 'ozgun'; return false; }
  try { if (!localStorage.getItem('dl7-lig-ozgun-yedek')) localStorage.setItem('dl7-lig-ozgun-yedek', JSON.stringify(lig)); } catch (e) { console.warn('kayıt kopyalanamadı, gerçek kulüplere geçilmedi:', e); return false; }
  const eski = new Map(rak.map(t => [t.id, t.ad])); kimlikVer(lig.takimlar, 'dunya');
  let s = JSON.stringify(lig); for (const t of rak) s = s.replace(new RegExp('(?<![\\p{L}])' + kacis(eski.get(t.id)) + '(?![\\p{L}])', 'gu'), t.ad);
  lig = JSON.parse(s); lig.ligKalibi = 'dunya'; ligKirli = true; return true;
}
export const K = [], OYUNCU = new Map();
export let N = 18, HAFTA_SAYI = 34, FIK = [];
export const KAYIT = 'dl7-lig-v1'; const DURUM = 'dl7-durum-v1';
export let S = null; export const setS = x => (S = x);
let lig = null, bekleyen = null, ligKirli = false;
const ki = id => kiB.get(id); let kiB = new Map();
export const parlak = i => { const [a, b] = K[i].renk, v = lum(a) > lum(b) ? a : b; return lum(v) < .06 ? '#e9eef6' : v; };

async function havuzAl() { /* veri.js'in havuzuYukle'si göreli adresle arar ve bulamazsa sessizce 40 kişilik örneğe düşer: burada açıkça çekilir, eksikse durur */
  const y = await fetch(`../veri/oyuncular.json?v=${DAMGA}`); if (!y.ok) throw new Error('Oyuncu havuzu bulunamadı: veri/oyuncular.json');
  const h = await y.json(); h.oyuncular.forEach((o, i) => { if (!o.id) o.id = 'o' + i; }); if (h.oyuncular.length < 20000) throw new Error('Oyuncu havuzu eksik: ' + h.oyuncular.length);
  const m = await fetch(`../veri/havuz-yama.json?v=${DAMGA}`); if (m.ok) VE.yamayiUygula(h, await m.json());
  /* K-052 (kullanıcı 21 Ara: 'Yalnız yaşı bilinenler'): doğum tarihi bilinmeyen, yaşı lig dağılımından çekilmiş oyuncular dünyaya girmez (yeni dünya paketi,
     rakip kadroları, dünya pazarı, sezon arası gençler). Kayıt oyuncunun tamamını tuttuğu için kayıtlı kadrolardakiler kalır. Kural: havuz.yasiTahminiOyuncular */
  if (!(kur.havuz && kur.havuz.yasiTahminiOyuncular === true)) h.oyuncular = h.oyuncular.filter(o => !o.yasTahmini);
  return h;
}
let havuzB = null; /* tam havuz yalnız kurulumda ve sezon arasında gerekir */
/* LİG DÜZELTMESİ (22 Ara 2026, js/lig-duzeltme.js): YENİ dünyada kural açıksa havuz düzeltilir ve lig damgalanır; eski kayıtta yalnız lig damgalıysa
   (damgasız eski kayıt AYNEN kalır: kadrosundaki sayılar kayıt ortasında değişmez). Havuz her yüklemede taze okunur, düzeltme bir kez uygulanır. */
async function havuzHazir(yeni) {
  if (havuzB && !yeni) return havuzB;
  /* 22 Ara (denetim): eski kayıt KENDİ tablosuyla (lig.ligDuzeltmeVeri) açılır, damgası değiştirilmez; tablo yoksa yalnız aynı imzalı veriyle */
  const h = await havuzAl(), ac = yeni ? kur.simulasyon.ligDuzeltme === true : !!(lig && lig.ligDuzeltme);
  const r = LD.havuzuDuzelt(h, Object.assign({}, kur, { simulasyon: Object.assign({}, kur.simulasyon, { ligDuzeltme: ac }) }), yeni ? undefined : LD.kayitVerisi(lig));
  /* 22 Ara (ikinci denetim, c3_ld_dolgu.py): tablosuz damgalı kayıt aynı imzalı veriyle düzeltildiyse tablo KAYDA geri yazılır; yoksa veri bir gün
     yeniden üretilince bu kayıt karışık ölçeğe düşerdi (kadro +1/+2, dünya 0). */
  if (!yeni && r.uygulandi && lig && !(lig.ligDuzeltmeVeri && lig.ligDuzeltmeVeri.imza === lig.ligDuzeltme)) { const dv = LD.duzeltmeVerisi(); if (dv && dv.imza === lig.ligDuzeltme) { lig.ligDuzeltmeVeri = dv; ligKirli = true; } }
  if (!yeni && ac && !r.uygulandi) { const v = globalThis.DL_LIGDUZ; console.warn('Lig düzeltmesi: kayıt damgalı (' + lig.ligDuzeltme + ') ama uygulanamadı: ' + (lig.ligDuzeltmeVeri ? r.sebep : v ? 'kayıtta tablo yok, yüklü veri başka imzalı (' + v.imza + ')' : 'kayıtta tablo yok, veri yüklenemedi') + '; dünya havuzu ham.'); }
  return (havuzB = h);
}
/* BAŞLANGIÇ PAKETİ (kullanıcı 16 Ara 2026: "FIFA'nın rastgele çok kötü oyuncu vermesiyle başla"; "tamamen gerçek hayat").
   FUT başlangıç paketi 21 oyuncu = 4 altın + 6 gümüş + 11 bronz (fifauteam.com FC 26 ilk gün rehberi); kademe: bronz ≤64, gümüş 65-74, altın 75+ (fifplay sözlüğü).
   Bizim 18 kişilik kadroya oranla 3 altın + 5 gümüş + 10 bronz. Kademe yuvalara rastgele düşer, oyuncu o mevki ve kademeden rastgele seçilir (gerçek, 2025'te oynayan).
   Kulüp/ülke sınırı kadroCek ile aynı kural. Tuz her yeni kariyerde farklı (?sifirla: sabit, ?tuz= ile seçilir). Ölçüm: ENVANTER-BASLANGIC-KADRO.md (ilk 11 ≈ 68-70, ligin sonu).
   Rakipler bilerek değişmez: kötü başlayan yalnız biziz, gelişerek yükseliriz. */
const PAKET = [['A', 75, 999, 3], ['G', 65, 74, 5], ['B', 0, 64, 10]], PAKET_YUVA = ['KL', 'KL', 'STP', 'STP', 'STP', 'SLB', 'SGB', 'DOS', 'DOS', 'OS', 'OS', 'OOS', 'SLK', 'SGK', 'SNT', 'SNT'], PAKET_EK = ['STP', 'SLB', 'SGB', 'OS', 'SLK', 'SGK', 'SNT', 'OOS'];
function paketCek(havuz, alinan, rast) {
  const k = kur.kadro, ku = {}, ul = {}, kad = [], yuva = [...PAKET_YUVA], kd = PAKET.flatMap(([a, , , n]) => Array(n).fill(a)), sec = l => l[Math.floor(rast() * l.length)];
  while (yuva.length < k.toplam) yuva.push(sec(PAKET_EK));
  for (let i = kd.length - 1; i > 0; i--) { const j = Math.floor(rast() * (i + 1)); [kd[i], kd[j]] = [kd[j], kd[i]]; }
  const kul = o => String(o.kulup || '').toLocaleLowerCase('tr-TR').trim(), ulk = o => String(o.ulke || '').toLocaleLowerCase('tr-TR').trim();
  const uygun = (o, m, alt, ust) => !o.pasif && !alinan.has(o.id) && o.mevki === m && o.reyting >= alt && o.reyting <= ust && !(k.enCokAyniKulupten > 0 && kul(o) && (ku[kul(o)] || 0) >= k.enCokAyniKulupten) && !(k.enCokAyniUlkeden > 0 && ulk(o) && (ul[ulk(o)] || 0) >= k.enCokAyniUlkeden);
  /* 22 Ara akşam (kullanıcı: "gerçek dünya yapıyoruz"; soruya cevap: "tanınan, fotoğraflı oyunculardan kur"): pakete önce FOTOĞRAFI OLAN (yerel kesik
     portre ya da asıl fotoğraf) ve gücü/yaşı TAHMİN OLMAYAN oyuncu girer; o mevki-kademede yoksa yalnız tahminsiz, o da yoksa eski kural.
     Ölçüm: _olcum-22ara/karisiklik/paket_olc.py (8 kariyer, önce: 144 oyuncunun 41'i fotoğrafsız, 24'ü tahmini). */
  const yuz = o => DEKUPE.has(o.id) || (!!o.foto && !String(o.foto).startsWith('default')), tahminsiz = o => !o.reytingTahmini && !o.yasTahmini;
  yuva.forEach((m, i) => {
    const [, alt, ust] = PAKET.find(x => x[0] === kd[i]), ilk = havuz.filter(o => uygun(o, m, alt, ust)); let l = ilk.filter(o => tahminsiz(o) && yuz(o));
    if (!l.length) l = ilk.filter(tahminsiz); if (!l.length) l = ilk;
    if (!l.length) l = havuz.filter(o => uygun(o, m, 0, 999)); /* o mevkide o kademeden kimse kalmadıysa (çok küçük olasılık) mevkiye sadık kal */
    const o = sec(l); kad.push(o); alinan.add(o.id); if (kul(o)) ku[kul(o)] = (ku[kul(o)] || 0) + 1; if (ulk(o)) ul[ulk(o)] = (ul[ulk(o)] || 0) + 1;
  });
  return kad;
}
async function ligiKur() {
  const h = await havuzHazir(true), n = KULUPLER.length + 1, alinan = new Set(), q = new URLSearchParams(location.search), tz = q.get('tuz') ?? (q.has('sifirla') ? '' : Array.from(crypto.getRandomValues(new Uint8Array(6)), x => (x % 36).toString(36)).join(''));
  const ben = paketCek(h.oyuncular, alinan, SI.uretec(SI.tohumla('tasarim7-paket|' + tz)));
  const dilim = VE.havuzDilimi(h.oyuncular, kur, n), rast = SI.uretec(SI.tohumla(`lig-${kur.sezon}-${n}`)), carpan = L.duzenCarpanlari('esit', n - 1,   /* 16 Ara: 'gercekci' (2×…0,55×) → 'esit': kullanıcı rakipler dengeli olsun dedi */ `${kur.sezon}|${n}`);
  const T = [{ id: BEN, ad: 'Takımım', kisa: 'BEN', renk1: '#0B6E5B', renk2: '#F2C14E', renk3: '#ffffff', kullanici: true, kadro: ben }];
  KULUPLER.forEach(([ad, kisa, r1, r2], i) => { /* ligKur'un yolu: aynı harcama şekilleri, aynı bütçe çarpanı */
    const kt = { ...kur, ekonomi: { ...kur.ekonomi, butce: (Number(kur.ekonomi.butce) || 0) * carpan[i] } };
    T.push({ id: 'r' + i, ad, kisa, renk1: r1, renk2: r2, renk3: '#ffffff', kullanici: false, kadro: L.kadroCek(dilim, alinan, kt, rast, L.HARCAMA_SEKILLERI[L.HARCAMA_SIRASI[i % L.HARCAMA_SIRASI.length]].agirlik) });
  });
  const renk = T.map(t => [t.renk1, t.renk2, t.renk3]); lig = L.ligiTamamla(T, kur); lig.ligDuzeltme = h._ligDuzeltme || null; if (lig.ligDuzeltme) lig.ligDuzeltmeVeri = LD.duzeltmeVerisi(); lig.takimlar.forEach((t, i) => { [t.renk1, t.renk2, t.renk3] = renk[i]; }); const ks = kalipSec(); if (ks) kimlikVer(lig.takimlar, ks); lig.ligKalibi = ks || 'ozgun'; if (tz) lig.macTuzu = tz; /* her yeni oyun ayrı sonuç yaşar (tuz yokken bütün oyunlar birebir aynıydı); sınama ?sifirla ile sabit kalır, ?tuz= ile seçilir */ /* palet ayırma kulübün rengini değiştirmesin; çakışmayı macKiti çözer */
  hedefYaz();
}
/* ilk gün özeti (karşılama kartı): kadro kademesi paketle aynı eşiklerden (altın 75+, gümüş 65-74), beklenen sıra yönetim mektubuyla aynı hesaptan */
export function baslangicOzet() { const b = BE.sezonBeklentisiniKur(lig, kur), bz = lig.takimlar.find(t => t.id === BEN); if (!bz) return null; const s = b ? lig.takimlar.map(t => t.id).sort((x, y) => b.puan[y] - b.puan[x]) : null, y = s ? s.indexOf(BEN) + 1 : null, r = o => Number(o.reyting) || 0;
  return { A: bz.kadro.filter(o => r(o) >= 75).length, G: bz.kadro.filter(o => r(o) >= 65 && r(o) < 75).length, B: bz.kadro.filter(o => r(o) < 65).length, n: lig.takimlar.length, sira: y, hedef: y ? hedef(y) : null, kasa: bz.kasa ?? null }; }
function hedefYaz() { /* sezon başı mektubu: hedef, motorun güçlerden çıkardığı beklenen puan sırasıdır */
  const b = BE.sezonBeklentisiniKur(lig, kur);
  if (b) { const s = lig.takimlar.map(t => t.id).sort((x, y) => b.puan[y] - b.puan[x]), y = s.indexOf(BEN) + 1; GK.kutuyaEkle(lig, [{ tur: 'yonetim', gonderen: 'Yönetim kurulu', onem: 1, hafta: 1, baslik: `Sezon hedefi: ${hedef(y)}`, metin: `Kadromuzun gücüne göre beklenen ${tr1(b.puan[BEN])} puan; bu, ligde ${y}. sıra demek. Yönetim bu sezon ${bekler(y)} bekliyor.` }]); }
}

/* ---------- görünüm: lig gerçektir, ekranların okuduğu K ve S ondan her değişiklikte yeniden kurulur ---------- */
let surum = 0; /* önbelleklerin anahtarı: lig ya da karar değişince artar */
function kulupleriKur() {
  OYUNCU.clear(); kiB = new Map(); K.length = 0; N = lig.takimlar.length; HAFTA_SAYI = lig.fikstur.length;
  lig.takimlar.forEach((t, i) => {
    kiB.set(t.id, i);   /* 21 Ara: nakış arma kalktı; logosu olmayan kulübün arması gorsel.js armaS (sıra no şablonu) */
    const kb = KULUP_BILGI.get(t.kulup); K.push({ id: t.id, ad: t.ad, kisa: t.kisa, renk: [t.renk1, t.renk2], kadro: t.kadro, kulup: kb ? t.kulup : null, desen: t.desen ?? null, koyu: !!kb?.koyu, buyuk: !!kb?.buyuk });
    t.kadro.forEach(p => { Object.defineProperty(p, 'ki', { value: i, writable: true, configurable: true, enumerable: false }); OYUNCU.set(p.id, p); });
  });
  if (S?.takim) Object.assign(K[0], S.takim, { renk: [...S.takim.renk] });
  FIK = lig.fikstur.map(h => h.maclar.map(m => [ki(m.ev), ki(m.dep)]));
}
const satir = (id, T) => { const r = T.find(x => x.id === id); return { o: r.O, g: r.G, b: r.B, m: r.M, a: r.A, y: r.Y, p: r.P, form: ME.form(lig, id, 5).map(x => (typeof x === 'string' ? x : x.s || x.sonuc)) }; };
const puanT = () => L.puanDurumu(lig, kur);
function gorunumKur() {
  kulupleriKur(); surum++; const T = puanT();
  S.sezon = lig.sezon; S.tablo = lig.takimlar.map(t => satir(t.id, T)); S.sonuclar = {};
  lig.sonuclar.forEach(m => { (S.sonuclar[m.hafta] ||= []).push({ ev: ki(m.ev), dep: ki(m.dep), eg: m.evGol, dg: m.depGol }); });
  const oy = Number(lig.oynananHafta) || 0;
  S.oncekiSira = oy > 1 ? L.puanDurumu({ ...lig, sonuclar: lig.sonuclar.filter(m => m.hafta < oy) }, kur).map(r => ki(r.id)) : null;
  const sm = lig.sonuclar.filter(m => m.ev === BEN || m.dep === BEN).pop(); S.sonMac = sm ? sonMacYap(sm) : null;
  /* 21 Ara (kupa_kalan.py ölçtü): kupa maçı lig.sonuclar'a yazılmaz; Merkez'de kupa maçından sonra hâlâ 34. hafta görünüyordu. Kupa ligden sonra oynanır: varsa bizim son kupa maçımız */
  const k = lig.kupa; if (k && k.sezon === lig.sezon) { const kb = k.turlar.flat().filter(x => x.sonMac).pop(); if (kb) S.sonMac = { ...kb.sonMac, ev: ki(kb.ev), dep: ki(kb.dep) }; }
}
/* 22 Ara (avcı B4): ilk yarı uzatmasındaki olay kayıtta 45 yazılı, kaçıncı uzatma dakikası olduğu ilkYariEk alanında (js/motor2-kopru.js); canlı akıştaki gibi 45+n yazılır.
   Eski kayıttaki maçlarda bu alan yok: onlar 45 kalır */
const dkYaz = (d, taban = 90, ek = 0) => (ek > 0 ? `${d}+${ek}'` : d > taban ? `${taban}+${d - taban}'` : `${d}'`);
function sonMacYap(m) {
  const b = m.ev === BEN ? 0 : 1, sk = [m.evGol, m.depGol];
  return { hafta: m.hafta, ev: ki(m.ev), dep: ki(m.dep), skor: sk, sonuc: sk[b] > sk[1 - b] ? 'G' : sk[0] === sk[1] ? 'B' : 'M', olaylar: m.olaylar.filter(o => o.tur === 'gol' || o.tur === 'kirmizi').map(o => ({ s: o.takim === m.ev ? 0 : 1, tip: o.tur, ad: o.oyuncu, lab: dkYaz(o.dakika, 90, o.ilkYariEk), pen: o.cins === 'penalti' })) };
}
/* gelen kutusu: maç raporu zaten "son maç" satırında; iki haftadan eski iletiler kendiliğinden okunur */
const TUR = { sakatlik: 'saglik', iyilesme: 'saglik' };
const bagla = t => String(t || '').replace(/ (?=₺)/g, '\u00a0'); /* tutar ile para birimi iki satıra bölünmez */
function mesajKur(kalan) {
  const oy = Number(lig.oynananHafta) || 0;
  S.mesajlar = GK.kutuyuAl(lig).filter(i => { if (i.okundu) return false; const tut = i.tur !== 'mac' && (i.sezon === lig.sezon ? i.hafta >= oy - 1 : !oy) && (!kalan || kalan.has(i.kimlik)); if (!tut) i.okundu = true; return tut; })
    .map(i => ({ id: i.kimlik, tur: TUR[i.tur] || i.tur, kim: i.gonderen, baslik: bagla(i.baslik), metin: bagla(i.metin), secenek: [{ ad: 'Anlaşıldı', ana: 1 }] }));
  const a = lig.kararDefteri?.acik; if (a && a.hafta === oy && S.asama === 'hazirlik') S.mesajlar.unshift({ id: 'krr-' + a.kod, tur: a.tur, kim: a.kim, oid: a.o, baslik: a.baslik, metin: a.metin, secenek: a.sec.map((ad, i) => ({ ad, ana: !i, etki: 'karar:' + i })) });
}
/* HAFTANIN KARARI (js/karar.js): basın, yönetim, oyuncu, taraftar ve sağlık tek motorda; etki lig kaydına yazılır */
const donenler = () => { const h = Number(lig.oynananHafta) || 0, ad = new Set(GK.kutuyuAl(lig).filter(i => i.tur === 'iyilesme' && i.hafta === h && i.sezon === lig.sezon).map(i => String(i.baslik).replace(/ iyileşti$/, ''))); return { donen: benT().kadro.filter(p => ad.has(p.ad)).map(p => p.id) }; };
function kararIsle() { if (S.asama !== 'hazirlik') return; const D = lig.kararDefteri, h = Number(lig.oynananHafta) || 0, acik = (D?.siklik || 'normal') !== 'kapali'; let sd = { istek: null };
  if (MO.moralAcikMi(kur)) { const ilk = lig.soyunma?.hafta !== h, dur = (hz = { an: '' }, hazir().G.moralDefteri || {}).durumlar || {}; sd = SD.haftayiIsle(lig, id => Number((dur[id] || {}).moral) || RAHAT_M, acik);
    if (ilk) { const H = SD.hiyerarsi(lig), ust = new Set([H.kaptan, ...H.lider]), L = Object.entries(lig.soyunma.kisi).filter(([, x]) => x.b === 3).flatMap(([id]) => [[[id], -2, 1], ...(ust.has(id) ? [[benT().kadro.map(p => p.id).filter(i => i !== id), -1, 1]] : [])]); if (L.length) KR.etkiEkle(lig, L); hz = { an: '' }; } }
  const k = KR.haftaninKarari(lig, kur, { ...donenler(), istek: sd.istek }); if (k.istek) SD.soruldu(lig, k.acik.o); if (!D || k.acik || k.biten.length) ligKirli = true; if (k.biten.length) GK.kutuyaEkle(lig, k.biten.map(b => ({ tur: 'kulup', gonderen: 'Soyunma odası', onem: 3, hafta: h, baslik: b.baslik, metin: b.metin }))); }
const RAHAT_M = 60;
/* SOYUNMA ODASI (js/soyunma.js): kaptan, liderler, gruplar, huzursuzluk basamakları */
/* kisi: yalnız şu an kadroda olanlar. Satılan oyuncunun kaydı hafta işlenene kadar defterde kalıyor, listede 'ayrılmak istiyor' görünüyordu (denetim 15 Ara) */
export const soyunma = { hal: () => SD.hiyerarsi(lig), kisi: () => { const v = new Set(benT().kadro.map(p => p.id)); return Object.fromEntries(Object.entries(lig.soyunma?.kisi || {}).filter(([id]) => v.has(id))); }, AD: SD.BASAMAK, ESIK: SD.ESIK, RAHAT: SD.RAHAT, gecmis: () => lig.soyunma?.gecmis || [], kaptanYap(id) { const r = SD.kaptanYap(lig, id); if (r.tamam) { KR.etkiEkle(lig, [[[r.yeni], 6, 3], ...(r.eski ? [[[r.eski], -6, 3]] : [])]); kadroDegisti(); } return r; } };
/* HAFTANIN ANTRENMANI (js/haftaplan.js): haftada tek karar, secilmezse etkisi yok */
export const antrenman = {
  PLAN: HP.PLAN, OZ: HP.OZELLIK, OZ_KAT: AN.OZ_KAT, acik: () => AN.antrenmanAcikMi(kur), hak: () => AN.antrenmanAyari(kur).haftalikSeans, maliyet: () => AN.antrenmanAyari(kur).kondisyonMaliyeti,
  hal: () => ({ sec: HP.planOku(lig)?.sec || null, kisi: HP.seanslar(lig, BEN).filter(s => benT().kadro.some(p => p.id === s.oyuncuId)).map(s => ({ id: s.oyuncuId, oz: s.ozellik })), gecmis: lig.haftaPlani?.sezon === (lig.sezon || null) ? lig.haftaPlani.gecmis || [] : [] }), /* yeni sezonda geçen sezonun sayısı görünmesin */
  aralik: id => { const t = benT(), o = t.kadro.find(x => x.id === id); return o ? AN.kazancAraligi(lig, t, o, kur) : null; },
  rapor: () => { const r = lig.antrenmanDefteri?.sonRapor; return r && r.hafta >= lig.oynananHafta - 1 ? r.satirlar.filter(s => s.takimId === BEN && s.tur === 'gelisim') : []; },
  sec(kod, kisi) { const r = HP.planSec(lig, BEN, kod, kur, kisi); hz = { an: '' }; kadroDegisti(); return r; },
  dene(fn) { const once = denemede; denemede = true; try { return fn(); } finally { denemede = once; if (!once) kadroDegisti(); } } };
export const olaylar = { siklik: () => lig.kararDefteri?.siklik || 'normal', yaz(s) { if (!KR.siklikYaz(lig, s)) return false; ligKirli = true; mesajKur(); kaydet(); return true; }, defter: () => lig.kararDefteri };
export function mesajEkle(m) { GK.kutuyaEkle(lig, [{ tur: m.tur, gonderen: m.kim, baslik: m.baslik, metin: m.metin, hafta: Number(lig.oynananHafta) || 0 }]); ligKirli = true; mesajKur(); }

/* ---------- kayıt: lig ayrı, küçük durum ayrı (lig sezon sonunda 2 milyon harfi geçer, her dokunuşta yazılmaz). Asıl oyunun anahtarlarına dokunulmaz ---------- */
function yaz(k, v) { if (k.startsWith('dunyaligi.')) throw new Error('Asıl oyunun kaydına yazılmaz: ' + k); localStorage.setItem(k, v); }
let uyarildi = false; const E_YAZMA = () => !!UI.yazma; /* kariyer değişirken sayfa kapanışı eski kaydı geri yazmasın */
export function kaydet() {
  if (!S || !lig || E_YAZMA()) return;
  const b = lig.takimlar[0]; if (S.takim && (b.ad !== S.takim.ad || b.kisa !== S.takim.kisa || b.renk1 !== S.takim.renk[0] || b.renk2 !== S.takim.renk[1])) { Object.assign(b, { ad: S.takim.ad, kisa: S.takim.kisa, renk1: S.takim.renk[0], renk2: S.takim.renk[1] }); ligKirli = true; }
  const m = new Set(S.mesajlar.map(x => x.id)); GK.kutuyuAl(lig).forEach(i => { if (!m.has(i.kimlik)) i.okundu = true; });
  try {
    if (ligKirli) { yaz(KAYIT, JSON.stringify(lig)); ligKirli = false; }
    yaz(DURUM, JSON.stringify({ no: lig.kurulus, hafta: S.hafta, asama: S.asama, sezonNo: S.sezonNo, takt: S.takt, elle: S.elle || null, takim: S.takim, takimKuruldu: !!S.takimKuruldu, z: Date.now(), hiz: S.hiz, macSure: S.macSure || undefined, karsilandi: S.karsilandi ? 1 : undefined, gorunum: S.gorunum || undefined, skorGizli: S.skorGizli ? 1 : undefined, dinlen: S.dinlen || undefined, imzaSay: S.imzaSay || undefined, harita: S.harita || undefined, soylenti: S.soylenti || undefined, t: S.canli && !S.canli.bitti ? S.canli.t : null, emir: S.canli && !S.canli.bitti && S.canli.emirler.length ? S.canli.emirler : undefined, mesaj: [...m], onceki: S.onceki || null }));
  } catch (e) { console.error('kayıt:', e); if (!uyarildi) { uyarildi = true; UI.kayitHatasi?.(e); } }
  surum++;
}
const bosS = () => ({ surum: 7, tohum: 0, sezon: lig.sezon, sezonNo: 0, hafta: 1, asama: 'hazirlik', biz: 0, takt: { diz: '4-2-3-1', anlayis: 1, pres: 1, tempo: 1 }, tablo: [], oncekiSira: null, sonuclar: {}, oy: {}, mesajlar: [], sonMac: null, canli: null, hiz: 1, elle: null });
export function yukle() { /* okuma açılışta yapılır (aşağıda); app.js'in beklediği ad burada durur */ return S; }
export const yeniOyun = () => S;

/* ---------- maça hazır lig: moral, form, kondisyon, prim, tavır çarpanları maçtaki zincirle bir kez kurulur ---------- */
const kod = diz => diz.replace(/-/g, ''), dizAd = DI.DIZILISLER.map(d => d.ad);
/* yalnız çizim yerleri (motorun yuvaları aynen kalır): aynı sıradaki formalar komşusunun ad etiketini örtmesin */
const ARKA4 = [[50, 92], [13, 70], [37, 75], [63, 75], [87, 70]], ARKA3 = [[50, 92], [25, 75], [50, 76], [75, 75]];
const GOR = {
  '4-4-2': [...ARKA4, [12, 43], [37, 50], [63, 50], [88, 43], [36, 15], [64, 15]], '4-3-3': [...ARKA4, [27, 44], [50, 57], [73, 44], [17, 21], [50, 13], [83, 21]],
  '4-2-3-1': [...ARKA4, [34, 56], [66, 56], [15, 32], [50, 36.4], [85, 32], [50, 12.2]], '3-5-2': [...ARKA3, [12, 52], [31, 42], [50, 56], [69, 42], [88, 52], [36, 15], [64, 15]],
  '5-3-2': [[50, 92], [10, 63], [29, 74], [50, 77], [71, 74], [90, 63], [28, 43], [50, 55], [72, 43], [36, 15], [64, 15]], '3-4-3': [...ARKA3, [13, 49], [37, 53], [63, 53], [87, 49], [18, 22], [50, 14], [82, 22]],
};
export const DIZ = Object.fromEntries(DI.DIZILISLER.map(d => [d.ad, d.yuvalar.map((y, i) => [y.ad, ...(GOR[d.ad]?.[i] || [y.x, y.y])])]));
export const DIZ_ETKI = {}, UYUM = Object.fromEntries(DI.DIZILISLER.flatMap(d => d.yuvalar.map(y => [y.ad, y.ister])));
function onbirYaz(G) { const b = G.takimlar.find(t => t.id === BEN); b.sabitOnbir = DI.damgaliOnbir(b.kadro, kod(S.takt.diz), bizXI().map(s => (s.p ? s.p.id : null))); return G; }
let hz = { an: '' };
/* 22 Ara (denetim K2): kupa turları lig.oynananHafta'yı ilerletmez (34'te kalır); önbellek anahtarına kupa evresi girer, yoksa kupa boyunca kondisyon/keskinlik/ceza ekranı bayat kalıyordu */
const kupaEvre = () => { const k = lig && lig.kupa; return k && k.sezon === lig.sezon ? k.turlar.length + ':' + k.turlar.flat().filter(x => x && x.sonuc).length : '-'; };
const planAn = () => { const p = HP.planOku(lig); return p?.sec ? p.sec + (p.sec === 'gelisim' ? HP.seanslar(lig, BEN).map(s => s.oyuncuId).join() : '') : '-'; };
function hazir() { /* karar değişmedikçe bir kez: lig + prim + tavır. İlk 11 kadro çarpanlarını değiştirmez */
  const an = [lig.kurulus, lig.sezon, lig.oynananHafta, kupaEvre(), TA.tavirSecimi(lig, BEN), PR.primSozu(lig, BEN)?.kademe || '-', planAn()].join('|');
  if (hz.an !== an) { const G = kopya(lig); L.moralHazirla(G, kur); hz = { an, G, kat: new Map(), xi: new Map(), bek: new Map() }; }
  return hz;
}
function katlar(p) { /* anlikReytingler'in aynı çarpanları (uyum hariç: o, sahadaki yere bağlıdır) */
  const H = hazir(); if (!H.kat.has(p.id)) {
    const t = H.G.takimlar[p.ki], mk = L.macaHazirla(H.G, t, kur), dur = (H.G.moralDefteri || {}).durumlar || {}, var_ = new Map((mk.kadro || []).filter(Boolean).map(o => [o.id, o]));
    t.kadro.forEach(o => { const m = var_.get(o.id), d = dur[o.id] || null; H.kat.set(o.id, { var: !!m, kond: m ? Number(m.kondisyonCarpani) || 1 : KO.kondisyonCarpani(KO.kondisyonAl(H.G, o, kur), kur), kes: m ? Number(m.keskinlikCarpani) || 1 : KS.keskinlikCarpani(H.G, o, kur), guc: d ? Number(d.gucCarpani) || 1 : 1, d }); });
  } return H.kat.get(p.id);
}
const taban = p => Number(p.reyting) || 0;
export function dokum(p) { /* çarpanlar toplanabilir paylara ayrılır: taban + form + moral + ek (prim, tavır) + kondisyon + keskinlik = ham */
  const k = katlar(p), b = taban(p), d = k.d, m = { ...MO.VARSAYILAN_MORAL, ...(kur.moral || {}) }, mf = d ? MO.gucCarpani(d, kur) : 1, f = d ? (Number(d.form) - Number(m.formTaban)) / 100 * Number(m.formGucEtkisi) || 0 : 0;
  const ks = Number(k.kes) || 1, ham = b * k.kond * ks * k.guc, form = b * f, moral = b * (mf - 1 - f), ek = b * (k.guc - mf), kond = b * k.guc * (k.kond - 1), kes = b * k.guc * k.kond * (ks - 1);
  return { taban: b, form, moral, ek, kond, kes, ham, anlik: Math.round(ham) };
}
/* geçen maça göre reyting değişimi ve payları; yalnız bir önceki haftanın sayıları elde varsa */
export function degisim(p) { const x = S.onceki, hf = (Number(lig.oynananHafta) || 0) + 1, e = x && x.h === hf && x.o[p.id]; if (!e) return null; const d = dokum(p); return { once: e[0], simdi: d.anlik, fark: d.anlik - e[0], pay: [['taban', d.taban - e[1]], ['form', d.form - e[2]], ['moral', d.moral - e[3]], ['prim ve tavır', d.ek - e[4]], ['kondisyon', d.kond - e[5]], ['keskinlik', d.kes - (e[6] ?? d.kes)]].map(([a, v]) => [a, Math.round(v * 10) / 10]).filter(y => y[1]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])) }; }
/* 22 Ara (denetim K1): keskinlik de çarpılır — maç (kondisyonluKadro, anlikReytingler) onu kullanıyor; ekrandaki 'o anki' = maçtaki (dokum ile aynı) */
export const anlikHam = p => { const k = katlar(p); return taban(p) * k.kond * (Number(k.kes) || 1) * k.guc; };
/* 22 Ara (Opus ölçümü): takım gücü anlikHam ile toplanır. Tam sayıya yuvarlanmış oyuncu gücüyle ortalama, motorun 0,1 hassasiyetli sayısından 0,2 kadar sapıyordu (kayit-5h: ekran 63,3, motor 63,13). Oyuncu kartında tam sayı kalır. */
export const anlik = p => Math.round(anlikHam(p));
/* sezon sayıları: maç kayıtlarından sayılır */
let syB = { an: '' };
function sezonSay() { const an = lig.kurulus + lig.sezon + lig.oynananHafta; if (syB.an !== an) { const m = new Map(), al_ = id => { if (!m.has(id)) m.set(id, { mac: 0, gol: 0, asist: 0 }); return m.get(id); };
  lig.sonuclar.forEach(s => { for (const dk of [s.evDakika, s.depDakika]) for (const id in dk || {}) if (dk[id] > 0) al_(id).mac++; s.olaylar.forEach(o => { if (o.tur !== 'gol') return; if (o.oyuncuId) al_(o.oyuncuId).gol++; if (o.asistId) al_(o.asistId).asist++; }); }); syB = { an, m }; } return syB.m; }
/* TEK PUAN DİLİ: motorun oyuncu puanı (0–10). Maç puanı, sezon ortalaması, haftanın 11'i, ayın ve sezonun oyuncusu hep bu kayıttan çıkar */
let pnB = { an: '' };
function puanDef() { const an = [lig.kurulus, lig.sezon, lig.oynananHafta].join('|'); if (pnB.an !== an) { const m = new Map();
  lig.sonuclar.forEach(s => MD.ozetAc(s.m2)?.oyuncular.forEach(o => { if (o.puan == null) return; const ev = o.taraf === 'ev'; if (!m.has(o.id)) m.set(o.id, []); m.get(o.id).push({ h: s.hafta, ki: ki(ev ? s.ev : s.dep), rk: ki(ev ? s.dep : s.ev), ic: ev, v: o.puan, dk: o.ist.dk, gol: o.ist.gol, asist: o.ist.asist }); })); pnB = { an, m }; } return pnB.m; }
export const macPuanlari = id => puanDef().get(id) || [];
const ortP = L => Math.round(L.reduce((t, x) => t + x.v, 0) / L.length * 100) / 100, topl = (L, a) => L.reduce((t, x) => t + x[a], 0);
export const sezonPuani = id => { const L = macPuanlari(id); return L.length ? { n: L.length, ort: ortP(L) } : null; };
const siraP = (x, y) => y.v - x.v || y.gol - x.gol || y.asist - x.asist || (x.p.id < y.p.id ? -1 : 1);
/* 22 Ara (denetim odalar B2): gol ve asist puanı olmayan maçtan da sayılır. Motor çok kısa oynayana puan vermez; adaylar eskiden gol/asisti yalnız puanlı
   maçtan topluyordu ("Sezonun en iyileri" kDep: 91. dakikadaki asist düşüyordu; son: 3 gol, 10 asist eksik). Kaynak sezonSay ile aynı (maç kaydının
   dakikası ve olayları = oyuncu sayfasındaki "Bu sezon"). n (puanlı maç), puan ortalaması ve en az maç şartı yine yalnız puanlı maçlardan */
let ktB = { an: '' };
function katkiDef() { const an = [lig.kurulus, lig.sezon, lig.oynananHafta].join('|'); if (ktB.an !== an) { const m = new Map();
  lig.sonuclar.forEach(s => { const r = new Map(), al_ = id => { if (!r.has(id)) r.set(id, { h: s.hafta, dk: 0, gol: 0, asist: 0 }); return r.get(id); };
    for (const dk of [s.evDakika, s.depDakika]) for (const id in dk || {}) if (dk[id] > 0) al_(id).dk = dk[id];
    s.olaylar.forEach(o => { if (o.tur !== 'gol') return; if (o.oyuncuId) al_(o.oyuncuId).gol++; if (o.asistId) al_(o.asistId).asist++; });
    r.forEach((x, id) => { if (!m.has(id)) m.set(id, []); m.get(id).push(x); }); }); ktB = { an, m }; } return ktB.m; }
const adaylar = (al, enAz) => { const KT = katkiDef(); return [...puanDef()].map(([id, L]) => [OYUNCU.get(id), L.filter(al), KT.get(id) || []]).filter(([p, L]) => p && L.length >= enAz).map(([p, L, T]) => { const G = T.filter(al); return { p, ki: L.at(-1).ki, n: L.length, v: ortP(L), gol: topl(G, 'gol'), asist: topl(G, 'asist') }; }).sort(siraP); };
export const haftanin11 = h => { const L = adaylar(x => x.h === h && x.dk >= 45, 1); return [['HUC', 3], ['OS', 3], ['DEF', 4], ['KL', 1]].map(([g, n]) => L.filter(x => HAT[x.p.mevki] === g).slice(0, n)); };
export const enAzMac = () => Math.max(1, Math.ceil((Number(lig.oynananHafta) || 0) / 2));
export const sezonEnIyi = (n = 10) => adaylar(() => true, enAzMac()).slice(0, n);
function ayinYaz(i) { /* asıl oyunun ay sonu mektubu: oyuncu, maç puanı ortalamasıyla seçilir (en az 2 maç) */
  const ay = h => { const d = KB.haftaTarihi(lig.sezon, h); return d.getFullYear() + '-' + d.getMonth(); }, b = adaylar(x => ay(x.h) === i.kanit.ay, 2)[0]; if (!b) return i;
  /* 22 Ara (B2 ile aynı kök): gol/asist ayın bütün maçlarından; maç sayısı puanın ortalandığı maçlardır, öyle yazılır (kDep Ağustos: 4 puanlı, 5 oynadığı maç) */
  return { ...i, kanit: { ...i.kanit, oyuncuId: b.p.id }, baslik: i.baslik.replace(/: .*/, ': ' + b.p.ad), metin: `${K[b.ki].ad} · ${b.n} maçta puan, ${b.gol} gol, ${b.asist} asist · maç puanı ortalaması ${tr2(b.v)}.` };
}
const cezaHafta = id => (CE.cezaliMi(lig, id) ? Number(lig.cezaDefteri[id].kalanMac) || 0 : 0);
/* rol sözü: durumu motorun kendi hesabından (js/soz.js); kartta yalnız süren söz etiketlenir */
const sozHal = p => { const s = p.ki === 0 && p.soz ? SO.sozDurumu(lig, BEN, p, kur) : null; return { soz: s?.durum === 'suruyor', sozHal: s }; };
/* piyasa değerinin geçmişi: sezon başı + her güncelleme (js/deger-takvimi.js) */
export const degerGecmisi = id => DT.degerGecmisi(lig, id);
export const degerHaftalari = () => DT.pencereler(lig.fikstur.length);
function degerleriIsle() {
  const r = DT.degerleriGuncelle(lig, id => macPuanlari(id)); if (!r) return; const L = r.satir.filter(x => x.takim === BEN && x.yeni !== x.eski), art = L.filter(x => x.yeni > x.eski).sort((a, b) => b.yeni / b.eski - a.yeni / a.eski), dus = L.filter(x => x.yeni < x.eski).sort((a, b) => a.yeni / a.eski - b.yeni / b.eski), ya = l => l.slice(0, 3).map(x => `${x.ad} ${deger(x.eski)} → ${deger(x.yeni)}`).join(', ');
  GK.kutuyaEkle(lig, [{ tur: 'transfer', gonderen: 'Piyasa', onem: 3, hafta: r.hafta, baslik: `Piyasa değerleri güncellendi: ${art.length} arttı, ${dus.length} düştü`, metin: [art.length && `Artanlar: ${ya(art)}.`, dus.length && `Düşenler: ${ya(dus)}.`, 'Oyunun tahminidir: maç puanı, oynadığı maç ve yaş.'].filter(Boolean).join(' ') }]);
}
export function durum(p) {
  const d = katlar(p).d || MO.bosDurum(kur, p), y = sezonSay().get(p.id) || { mac: 0, gol: 0, asist: 0 }, sk = KO.sakatlikKalanHafta(lig, p.id), cz = cezaHafta(p.id);
  return { moral: Number(d.moral), form: Number(d.form), kond: KO.kondisyonAl(lig, p, kur), sakat: sk || cz, ceza: sk ? 0 : cz, hasta: HS.hastaDurumu(lig, p.id), kes: KS.keskinlikAl(lig, p, kur), oyn: 0, ...y, ...sozHal(p), sonUyari: -99 };   /* hasta: 22 Ara, tek durum çipi (Sakat > Hasta > Cezalı > Yorgun > Hazır) */
}
export const sakat = p => durum(p).sakat > 0;
/* SÖZLEŞME (22 Ara, js/sozlesme.js): okuma ve uzatma tek kapıdan; moral durum()'dan (moral.js tek defter). Yalnız bizim oyuncular. */
const benO = id => (lig.takimlar.find(t => t.id === BEN)?.kadro || []).find(o => o.id === id);
export const sozlesme = p => { const o = benO(p.id); return o ? SL.sozlesmeAl(lig, o, kur) : null; };
export const uzatmaIstegi = p => { const o = benO(p.id); return o ? SL.uzatmaIstegi(lig, o, kur, { moral: durum(p).moral }) : null; };
export function sozlesmeUzat(p, sure) { const r = SL.sozlesmeUzat(lig, BEN, p.id, +sure, kur, { moral: durum(p).moral }); if (r.tamam) { ligKirli = true; kaydet(); } return r; }
export const bitecekler = () => SL.bitecekler(lig, BEN, kur);
export const maasYaz = v => EK.maasYaz(v, kur.ekonomi);
export const sozlesmeUyariHaftasi = () => SL.sozlesmeAyar(kur).uyariHafta;

/* ---------- ilk 11 ---------- */
const ogren = (id, mevki) => AN.mevkiIlerlemesi(lig, id, mevki);
function uyumK(p, yuva) { return UY.uyumKatsayisi(UY.gercekMevki(p), yuva, kur, undefined, ogren(p.id, (yuva.ister || [yuva.ad])[0])).kat; }
export function uyum(slot, mevki, i, p) { const Y = DI.dizilisBul(kod(S.takt.diz)).yuvalar, y = (i !== undefined && Y[i]?.ad === slot ? Y[i] : null) || Y.find(q => q.ad === slot) || { ad: slot, ister: UYUM[slot] || [slot] }; return p ? uyumK(p, y) : UY.uyumKatsayisi(mevki, y, kur).kat; }
const yuvaSatir = (d, i, p) => { const [slot, x, y] = DIZ[d.ad][i]; return { slot, x, y, p: p || null, k: p ? uyumK(p, d.yuvalar[i]) : 0 }; };
const oynar = p => p && !KO.sakatMi(lig, p.id) && !cezaHafta(p.id);
export function ilk11(i, diz, an = anlik, zorunlu = null) {
  const d = DI.dizilisBul(kod(diz)), kd = K[i].kadro.filter(oynar); let id;
  if (zorunlu && S.elle) id = DI.dizilisiTasi(kd, S.elle.ids, kod(S.elle.diz), d.kod); /* diziliş değişince kurulan 11 taşınır, sıfırlanmaz */
  else id = DI.otomatikOnbir(kd.map(p => ({ id: p.id, mevki: p.mevki, reyting: an(p) })), d).map(s => s.oyuncu?.id || null);
  const x = doldur(id, d, kd, an); return zorunlu && S.elle ? x : iyilestir(x, d, kd, an);
}
/* otomatik 11 sırayla seçer, bazen iki kişiyi yabancı yere koyar: yer değiştirmek ya da yedeği almak takımı güçlendiriyorsa yapılır (en çok 20 adım, en az 0,25 puan kazanç) */
function iyilestir(x, d, kd, an) {
  const M_ = new Map(kd.map(p => [p.id, d.yuvalar.map(y => an(p) * uyumK(p, y))])), L11 = x.map(s => s.p), v = (p, i) => (p ? M_.get(p.id)[i] : 0);
  for (let n = 0; n < 20; n++) {
    let en = .25, is = null; const ic = new Set(L11.filter(Boolean).map(p => p.id));
    for (let i = 0; i < 11; i++) { for (let j = i + 1; j < 11; j++) { const f = v(L11[j], i) + v(L11[i], j) - v(L11[i], i) - v(L11[j], j); if (f > en) { en = f; is = [i, L11[j], j, L11[i]]; } }
      for (const q of kd) if (!ic.has(q.id)) { const f = v(q, i) - v(L11[i], i); if (f > en) { en = f; is = [i, q]; } } }
    if (!is) break; L11[is[0]] = is[1]; if (is.length > 2) L11[is[2]] = is[3];
  }
  return L11.map((p, i) => yuvaSatir(d, i, p));
}
function doldur(id, d, kd, an) { /* boş yer en iyi uyanla dolar */
  const kul = new Set(), L11 = d.yuvalar.map((_, i) => { const p = OYUNCU.get(id[i]); if (!p || kul.has(p.id) || !kd.includes(p)) return null; kul.add(p.id); return p; });
  d.yuvalar.forEach((y, i) => { if (L11[i]) return; const a = kd.filter(p => !kul.has(p.id)).sort((p, q) => an(q) * uyumK(q, y) - an(p) * uyumK(p, y))[0]; if (a) { L11[i] = a; kul.add(a.id); } });
  return d.yuvalar.map((_, i) => yuvaSatir(d, i, L11[i]));
}
let bxB = { an: '' };
export function bizXI() {
  const an = JSON.stringify([S.takt.diz, S.elle, lig.oynananHafta, kupaEvre(), lig.sezon, lig.kurulus, TA.tavirSecimi(lig, BEN), planAn()]); if (bxB.an !== an) bxB = { an, xi: S.elle && S.elle.diz === S.takt.diz ? doldur(S.elle.ids, DI.dizilisBul(kod(S.takt.diz)), K[0].kadro.filter(oynar), anlik) : ilk11(0, S.takt.diz) };
  return bxB.xi;
}
/* bu maçın sakatlanma ihtimali: hafta oynanırken maça verilen sayının aynısı (js/lig.js haftaOynat → js/kondisyon.js macSakatlikRiskleri) */
let rkB = { an: '' };
export const risk = {
  tumu() {
    const an = JSON.stringify([bizXI().map(s => s.p && s.p.id), lig.oynananHafta, kupaEvre(), S.hafta, lig.sezon, lig.kurulus, TA.tavirSecimi(lig, BEN), lig.antrenmanDefteri?.seanslar, planAn()]); if (rkB.an === an) return rkB.r;
    const G = onbirYaz(kopya(lig)), kt = S.hafta > HAFTA_SAYI ? kupaTuru() : null, h = G.fikstur[G.oynananHafta] || (kt && kt.ben ? { maclar: kt.T } : null);   /* kupa haftasında risk kupa eşleşmelerinden */ return (rkB = { an, r: (h && KO.macSakatlikRiskleri(G, kur, [].concat(...h.maclar.map(m => [m.ev, m.dep])).map(id => (SI.onbirSec(L.macaHazirla(G, G.takimlar.find(t => t.id === id), kur), kur) || []).map(o => o && o.id).filter(Boolean)))) || {} }).r;
  },
  onbir() { /* ilk 11, riski yüksekten düşüğe; neden = en büyük çarpan */
    const R = this.tumu(); return bizXI().filter(s => s.p).map(s => { const d = KO.sakatlikOlasiligi(lig, s.p, kur, 11), N = [['kond', d.kondisyonKat], ['yas', d.yasKat], ['nuks', d.nuksKat], ['yapi', d.yatkinlikKat], ['ant', d.antrenmanKat]].sort((a, b) => b[1] - a[1]); return { p: s.p, slot: s.slot, r: R[s.p.id] || 0, neden: N[0][1] > 1.02 ? N[0][0] : 'yok', yorgun: d.kondisyon < 75, nuks: d.nuksKat > 1 }; }).sort((a, b) => b.r - a.r || a.p.id.localeCompare(b.p.id));
  },
  ort() { const L = this.onbir(); return L.reduce((t, x) => t + x.r, 0) / (L.length || 1); },
  yerine(id) { /* riski daha düşük, o yerde en güçlü yedek */
    const xi = bizXI(), i = xi.findIndex(s => s.p && s.p.id === id); if (i < 0) return null; const R = this.tumu(), kul = new Set(xi.map(s => s.p && s.p.id)), y = DI.dizilisBul(kod(S.takt.diz)).yuvalar[i], kl = xi[i].slot === 'KL';
    return K[0].kadro.filter(p => oynar(p) && !kul.has(p.id) && (p.mevki === 'KL') === kl && R[p.id] < R[id]).map(p => ({ p, i, g: anlik(p) * uyumK(p, y) })).sort((a, b) => b.g - a.g)[0] || null;
  },
  dinlendir(id) {
    if (S.asama !== 'hazirlik') return null; const y = this.yerine(id); if (!y) return null; const once = this.tumu()[id], ids = bizXI().map(s => (s.p ? s.p.id : null)); ids[y.i] = y.p.id; const eski = S.dinlen && JSON.stringify(S.elle) === S.dinlen.sonra ? S.dinlen.once : S.elle || null; S.elle = { diz: S.takt.diz, ids }; S.dinlen = { once: eski, sonra: JSON.stringify(S.elle) }; kaydet(); return { cikan: OYUNCU.get(id), giren: y.p, once, sonra: this.tumu()[y.p.id] };
  },
};
export function elleKur() { if (!S.elle || S.elle.diz !== S.takt.diz) S.elle = { diz: S.takt.diz, ids: bizXI().map(x => (x.p ? x.p.id : null)) }; }
export const aiMemo = { clear() { hz = { an: '' }; } };
export function aiXI(i) { /* rakip: motorun maçta süreceği 11 ve dizeceği yerler */
  const H = hazir(); if (!H.xi.has(i)) { const mk = L.macaHazirla(H.G, H.G.takimlar[i], kur), on = L.motorOnbiri ? SI.onbirSec(mk, kur) : [], d = UY.motorDizilisi(on, kur), R = UY.sahayaDiz(on, kur, undefined, mk._ogrenme);
    H.xi.set(i, R.filter(r => r.oyuncu).map(r => { const g = d && DIZ[d.ad] && r.yuvaIndeksi !== null ? DIZ[d.ad][r.yuvaIndeksi] : [r.yuva.ad, r.yuva.x, r.yuva.y]; return { slot: g[0], x: g[1], y: g[2], p: OYUNCU.get(r.oyuncu.id), k: r.kat, diz: d && d.ad }; })); }
  return H.xi.get(i);
}
export function guc(xi, an) { let t = 0; xi.forEach(s => { if (s.p) t += an(s.p) * s.k; }); return t / 11; }
export function beklenen(ev, dep) { /* asıl motorun zar çekmeden verdiği gol beklentisi */
  const H = hazir(), an = [ev, dep, ev === 0 || dep === 0 ? bxB.an || bizXI() && bxB.an : ''].join('|');
  if (!H.bek.has(an)) { const G = onbirYaz({ ...H.G, takimlar: H.G.takimlar.map(t => ({ ...t })) }), o = SI.macOnizleme(L.macaHazirla(G, G.takimlar[ev], kur), L.macaHazirla(G, G.takimlar[dep], kur), kur); H.bek.set(an, { lev: o.evGucBeklenen, ldep: o.depGucBeklenen, hat: [o.ev, o.dep] }); }
  const sk = OS.stilKati(stilOf(ev), stilOf(dep)), hm = H.bek.get(an); /* oyun stili: maç motorunun okuduğu aynı çarpan */
  const xe = ev === 0 ? bizXI() : aiXI(ev), xd = dep === 0 ? bizXI() : aiXI(dep); return { ...hm, lev: hm.lev * sk[0].gol, ldep: hm.ldep * sk[1].gol, ge: guc(xe, anlikHam), gd: guc(xd, anlikHam), xe, xd };
}
/* maç kararları: asıl motorda karşılığı olan iki düğme. Pres ve tempo yok (motorda etkisi olmayan ayar gösterilmez) */
export const ANLAYIS = [{ ad: 'Savunma' }, { ad: 'Dengeli' }, { ad: 'Hücum' }], PRES = [{ ad: 'Düşük' }, { ad: 'Orta' }, { ad: 'Yüksek' }], TEMPO = [{ ad: 'Yavaş' }, { ad: 'Normal' }, { ad: 'Hızlı' }];
export const carpanlar = () => ({ hucum: 1, savunma: 1, top: 0, kond: 0, gecYorgun: 1 });
/* OYUN STİLİ (js/oyun-stili.js): bizimki S.takt.stil'de, rakiplerinki kadrolarından. Ölçü: ligdeki bütün en iyi 11'ler */
let stB = { an: '' };
const stilH = () => { const an = surum + '|' + lig.takimlar.map(t => t.kadro.length).join(); if (stB.an !== an) { const d = DI.dizilisBul('4231'), T = lig.takimlar.map(t => DI.otomatikOnbir(t.kadro, d).map(s => s.oyuncu).filter(Boolean)), olcu = OS.stilOlcusu(T.flat()); stB = { an, olcu, ai: T.map((l, i) => (i ? OS.yapayStil(l, olcu, `${lig.kurulus}|${lig.sezon}|${lig.takimlar[i].id}`) : null)) }; } return stB; };
const bizKol = () => OS.kolTemizle(S.takt.stil), bizOn = () => bizXI().filter(s => s.p).map(s => s.p);
export function stilOf(i) { const H = stilH(); if (i) return H.ai[i]; const k = bizKol(), u = OS.takimUyumu(bizOn(), k, H.olcu); return { ...k, tip: OS.TIPLER[S.takt.stil?.tip] ? S.takt.stil.tip : 'dengeli', kod: OS.stilKodu(k), uyum: u.pay, n: u.n }; }
function stilleriYaz(G) { G.takimlar.forEach(t => { t.oyunStili = stilOf(ki(t.id)); }); return G; }
export const stil = {
  KOLLAR: OS.KOLLAR, STILLER: OS.STILLER, TIPLER: OS.TIPLER, ben: () => stilOf(0), rakip: i => stilOf(i),
  kartlar: () => { const H = stilH(), on = bizOn(); return Object.entries(OS.STILLER).map(([kod, s]) => { const u = OS.takimUyumu(on, s.kol, H.olcu); return { kod, ad: s.ad, kisa: s.kisa, kol: s.kol, n: u.n, toplam: u.toplam }; }); },
  uyanlar: () => OS.takimUyumu(bizOn(), bizKol(), stilH().olcu),
  sec(kod) { if (OS.STILLER[kod]) this.yaz(OS.STILLER[kod].kol); }, sifirla() { this.yaz(OS.BOS_KOL); },
  yaz(k) { S.takt.stil = { ...bizKol(), tip: stilOf(0).tip, ...k }; kaydet(); },
  savunma: () => { const o = OS.savunmaOnerileri(S.takt.diz), t = stilOf(0).tip; return Object.entries(o).map(([tip, diz]) => ({ tip, diz, ad: OS.TIPLER[tip].ad, secili: tip === t, a: Math.round((Math.exp(OS.TIPLER[tip].a) - 1) * 100), b: Math.round((Math.exp(OS.TIPLER[tip].b) - 1) * 100), yer: OS.SAVUNMA[diz].yer })); },
  diz: (xi, kod) => OS.savunmayaDiz(xi.map(s => ({ x: s.x, y: s.y, ad: s.slot, kaleci: s.slot === 'KL' })), kod || OS.savunmaOnerileri(S.takt.diz)[stilOf(0).tip]),
  /* maç yayını: takım top rakipteyken savunma dizilişine iner, hattı ve genişliği stiline göre kayar (gösterim) */
  sahne: (i, xi) => { const s = stilOf(i), d = i ? (aiXI(i)[0] || {}).diz || '4-4-2' : S.takt.diz; return { hat: s.hat, pres: s.pres, gen: s.genislik, sav: OS.savunmayaDiz(xi.map(q => ({ x: q.x, y: q.y, ad: q.slot, kaleci: q.slot === 'KL' })), OS.savunmaOnerileri(d)[s.tip]) }; },
  uyari: () => OS.uyari(bizKol()), ozet: r => OS.stilOzeti(stilOf(0), r == null ? null : stilOf(r)), kat: (ev, dep) => OS.stilKati(stilOf(ev), stilOf(dep)),
};
export const kararlar = {
  tavir: () => ({ secili: TA.tavirSecimi(lig, BEN), hak: TA.tavirKalanHak(lig, BEN, kur), ayar: TA.tavirAyari(kur), liste: Object.entries(TA.TAVIRLAR).map(([k, v]) => ({ kod: k, ad: v.ad })) }),
  tavirSec: k => { const r = TA.tavirSec(lig, BEN, k, kur); if (r.tamam) { ligKirli = true; kaydet(); } return r; },
  prim: () => PR.primDokumu(lig, BEN, kur),
  primSec: k => { const r = PR.primSozVer(lig, BEN, k, kur); if (r.tamam) { ligKirli = true; kaydet(); } return r; },
  kasa: () => Number(lig.takimlar[0].kasa) || 0, para: v => EK.paraYaz(v, kur.ekonomi),
};

/* ---------- sıralama, sıradaki maç ---------- */
export function siralama(tablo = S.tablo) { /* ekranın hesapladığı alt tablolar (iç saha, son beş…) aynı ölçütlerle sıralanır; tam tabloda sıra asıl motorundur */
  if (tablo === S.tablo) return puanT().map(r => ki(r.id));
  return K.map((k, i) => i).sort((a, b) => { const x = tablo[a], y = tablo[b]; return y.p - x.p || (y.a - y.y) - (x.a - x.y) || y.a - x.a || K[a].ad.localeCompare(K[b].ad, 'tr'); });
}
export const siraNo = i => siralama().indexOf(i) + 1;
export function siradaki() { const h = S.asama === 'bitti' ? S.hafta + 1 : S.hafta; if (S.asama === 'sezonsonu') return null;
  if (h > HAFTA_SAYI) { const tr = kupaTuru(); if (!tr || !tr.ben) return null; const ev = ki(tr.ben.ev), dep = ki(tr.ben.dep), ad = KUPA_TUR(tr.T.length); return { h, ev, dep, rakip: ev === 0 ? dep : ev, ic: ev === 0, kupa: ad, hAd: 'Kupa · ' + ad }; }
  const f = FIK[h - 1].find(([a, b]) => a === 0 || b === 0); return f ? { h, ev: f[0], dep: f[1], rakip: f[0] === 0 ? f[1] : f[0], ic: f[0] === 0, hAd: h + '. hafta' } : null; }
/* ---------- KUPA (kullanıcı kararı 16 Ara 2026: sezon sonu, ligin ilk 8'i; kura, uzatma ve penaltı js/kupa.js).
   Maçlar asıl motorda, ligin ATILAN kopyasına eklenen bir "kupa haftası" olarak oynanır: lig.sonuclar ve puan tablosu
   DEĞİŞMEZ; lig.kupa yazılır. Kasaya yalnız kupa ödülü girer (KUPA_ODUL, aşağıda). Kondisyon/sakatlık kupadan lige işlenir (sakatlanan sonraki turu kaçırır; yeni sezon zaten sıfırlar);
   KART kupaya özeldir: kupa kendi ceza defteriyle oynar, ligin cezası lig.kupa.ligCeza'da bekler, kupa bitince aynen döner (16 Ara denetimi: eskiden ligden gelen ceza her turda yeniden işliyordu). Sezon kapanışı (gelişim, ödül, arşiv) kupadan SONRA. ---------- */
/* KUPA ÖDÜLÜ (kullanıcı 16 Ara: "para ödülü"; gerçek oran). FA Cup tur ödülleri, £ milyon (thefa.com/competitions/thefacup/prize-fund, 16 Ara açıldı):
   5. tur galibi 0,2385 (= çeyrek finale kalan, bizde katılım) · çeyrek final galibi 0,477 · yarı final galibi 1,06 / yenik 0,53 · final galibi 2,12 / yenik 1,06.
   Ölçek: Premier Lig şampiyonluk (merit) payı 2023-24 £56,4m (football365 "prize money table", 16 Ara açıldı) = bizim sıralama tavanı (ekonomi.siralamaGeliri).
   Sonuç (tavan 12): şampiyon toplam ≈ 0,83 · finalist ≈ 0,61 · yarı finalist ≈ 0,26 · çeyrek finalist ≈ 0,05. Gerçekte de kupa, lig sırasının yanında küçük paradır. */
const KUPA_ODUL = { taban: 56.4, giris: .2385, tur: { 4: [.477, 0], 2: [1.06, .53], 1: [2.12, 1.06] } };
function kupaOde(id, gbp) {
  const e = kur.ekonomi, tv = Number(e?.siralamaGeliri) || 0; if (!e?.acik || !tv || !gbp) return 0;
  const v = Math.round(gbp * tv / KUPA_ODUL.taban * 1000) / 1000, t = lig.takimlar.find(x => x.id === id); if (!t || !v) return 0;
  t.kasa = Math.round(((t.kasa || 0) + v) * 1000) / 1000; const o = lig.kupa.odul ||= {}; o[id] = Math.round(((o[id] || 0) + v) * 1000) / 1000; return v;
}
const kupaOdulSay = gbp => { const tv = Number(kur.ekonomi?.siralamaGeliri) || 0; return kur.ekonomi?.acik && tv ? Math.round(gbp * tv / KUPA_ODUL.taban * 1000) / 1000 : 0; };
function KUPA_TUR(n) { return n === 1 ? 'Final' : n === 2 ? 'Yarı final' : n === 4 ? 'Çeyrek final' : `Son ${n * 2}`; }   /* function: TDZ yok (yükleme sırasında çağrılsa da) */
function kupaAktif() { const k = lig.kupa; return k && k.sezon === lig.sezon && !k.bitti ? k : null; }
function kupaTuru() { const k = kupaAktif(); if (!k) return null; const i = k.turlar.length - 1, T = k.turlar[i]; if (!T || T.every(m => m.sonuc)) return null; return { k, i, T, ben: T.find(m => m.ev === BEN || m.dep === BEN) || null }; }
function takimAd(id) { return lig.takimlar.find(t => t.id === id)?.ad || id; }
function kupaKur() {
  if (lig.kupa && lig.kupa.sezon === lig.sezon) return lig.kupa; const ka = kur.kupa || {}; if (ka.acik === false) return null;
  const tab = puanT(), n = tab.length >= 8 ? 8 : tab.length >= 4 ? 4 : 0; if (!n) return null;
  const T = tab.slice(0, n), tohum = [lig.sezon, 'kupa', lig.kurulus || ''].join('|'), k = KP.kuraCek(T.map((r, i) => ({ id: r.id, sira: i + 1 })), tohum);
  lig.kupa = { sezon: lig.sezon, tohum, katilan: T.map(r => r.id), turlar: [k.eslesme.map(([ev, dep]) => ({ ev, dep }))], bitti: false, sampiyon: null, finalist: null };
  lig.kupa.ligCeza = lig.cezaDefteri || {}; lig.cezaDefteri = {}; T.forEach(r => kupaOde(r.id, KUPA_ODUL.giris));
  const b = lig.kupa.turlar[0].find(m => m.ev === BEN || m.dep === BEN);
  GK.kutuyaEkle(lig, [{ tur: 'yonetim', gonderen: 'Federasyon', onem: 1, hafta: lig.oynananHafta, baslik: b ? `Kupa kurası: ${KUPA_TUR(n / 2).toLocaleLowerCase('tr-TR')}de rakibimiz ${takimAd(b.ev === BEN ? b.dep : b.ev)}` : 'Kupa bizsiz oynanacak',
    metin: b ? `Ligi ilk ${n}'${n === 4 ? 'te' : 'de'} bitiren kulüpler sezon sonu kupasında eleme usulü oynar. Berabere biten maç uzatmaya, uzatmada da eşitlik bozulmazsa penaltılara gider. Kupa maçları lig tablosunu etkilemez. ${kupaOdulSay(KUPA_ODUL.giris) ? `Ödül kasaya girer: katılım ${EK.paraYaz(kupaOdulSay(KUPA_ODUL.giris), kur.ekonomi)}, kupayı kazanana toplam ${EK.paraYaz(Math.round([KUPA_ODUL.giris, ...(n === 8 ? [KUPA_ODUL.tur[4][0]] : []), KUPA_ODUL.tur[2][0], KUPA_ODUL.tur[1][0]].reduce((t, g) => t + kupaOdulSay(g), 0) * 1000) / 1000, kur.ekonomi)}. ` : ''}Kupada sakatlanan oyuncu sonraki turları kaçırabilir; kupada görülen kart yalnız kupada cezaya döner, ligdeki cezalar gelecek sezona kalır.` : `Sezon sonu kupasına yalnız ligi ilk ${n}'${n === 4 ? 'te' : 'de'} bitiren kulüpler katılır.` }]);
  return lig.kupa;
}
/* bir kupa turunu ligin ATILAN kopyasında, lig haftasıyla aynı motorla oynatır (tohum lig haftası gibi: aynı karar aynı maçı verir) */
function kupaTuruOyna(emir, tr) {
  const C = onbirYaz(kopya(lig)), bz = C.takimlar.find(t => t.id === BEN); if (emir?.length) bz.canliEmir = emir; stilleriYaz(C); BE.sezonBeklentisiniKur(C, kur);
  C.fikstur = [...C.fikstur, { hafta: lig.fikstur.length + 1 + tr.i, maclar: tr.T.map(x => ({ ev: x.ev, dep: x.dep })) }]; C.oynananHafta = lig.fikstur.length;
  /* antrenman kupada da işler (denetim 16 Ara: seans kopyada harcanıyor, kazanç atılıyordu; kondisyon bedeli gerçekte ödenmişti). Seansı olan oyuncuların gelişim kaydı geri yazılır */
  const antOnce = JSON.parse(JSON.stringify(C.antrenmanDefteri?.seanslar || {}));
  const h = L.haftaOynat(C, kur), ort = id => { const r = (C.takimlar.find(t => t.id === id)?.kadro || []).map(p => Number(p.reyting) || 0).sort((a, b) => b - a).slice(0, 11); return r.length ? r.reduce((a, b) => a + b, 0) / r.length : 0; };
  const sonuc = h.sonuclar.map(m => { const ist = m.istatistik || {}, s = KP.kupaMaciBitir({ evGol: m.evGol, depGol: m.depGol }, { ev: ist.evBeklenen, dep: ist.depBeklenen }, { ev: ort(m.ev), dep: ort(m.dep) }, [lig.kupa.tohum, tr.i, m.ev, m.dep].join('|')); return { ev: m.ev, dep: m.dep, ...s }; });
  const m = h.sonuclar.find(x => x.ev === BEN || x.dep === BEN) || null; const gel = {}; Object.values(antOnce).flat().forEach(x => { const v = C.gelisimDefteri?.oyuncular?.[x?.oyuncuId]; if (v) gel[x.oyuncuId] = v; });
  return { h, m, m2: m && L.m2Tam.get(m), sonuc, tr, kond: C.kondisyonDefteri, kes: C.keskinlikDefteri || null, ceza: C.cezaDefteri, ant: C.antrenmanDefteri || null, gel };   /* kes: 22 Ara, kupa maçı da keskinlik kazandırır */
}
function kupaOzet(b) { const s = b.sonuc.find(x => x.ev === BEN || x.dep === BEN); return s ? { tur: KUPA_TUR(b.tr.T.length), s } : null; }
/* turun sonuçlarını yazar, sonraki turu kurar ya da kupayı bitirir; bizim maçımızın mektubu */
function kupaSonucYaz(b) {
  const k = lig.kupa, ad = KUPA_TUR(b.tr.T.length); if (b.kond) lig.kondisyonDefteri = b.kond; if (b.kes) lig.keskinlikDefteri = b.kes; if (b.ceza) lig.cezaDefteri = b.ceza; if (b.ant) lig.antrenmanDefteri = b.ant; if (b.gel && Object.keys(b.gel).length) { const g = (lig.gelisimDefteri ||= {}); g.oyuncular ||= {}; Object.assign(g.oyuncular, b.gel); }
  /* kupa maçındaki sakatlık / iyileşme / ceza mektupları (denetim 16 Ara: lig haftasında iletileriUret yazıyordu, kupada hiç yazılmıyordu; defterler geri yazıldığı halde kullanıcı nedenini göremiyordu). Maç, kasa, olay mektupları kopyanın işi değil: süzülür. Hafta = gerçek oynanan hafta (35+ yazılmaz) */
  try { const IL = GK.iletileriUret(b.h, BEN, lig).filter(x => x.tur === 'sakatlik' || x.tur === 'iyilesme' || x.tur === 'ceza').map(x => ({ ...x, hafta: Number(lig.oynananHafta) || 0, kupa: 1, ...(x.tur === 'ceza' ? { metin: [x.metin, 'kupa cezası, lige taşınmaz'].filter(Boolean).join(' · ') } : {}) })); if (IL.length) GK.kutuyaEkle(lig, IL); } catch (e) { console.error('kupa mektupları:', e); }
  b.tr.T.forEach(x => { const s = b.sonuc.find(y => y.ev === x.ev && y.dep === x.dep); if (!s) return; x.sonuc = { evGol: s.evGol, depGol: s.depGol, uzatma: s.uzatma, penalti: s.penalti ? { ev: s.penalti.ev, dep: s.penalti.dep } : null, kazanan: s.kazanan }; x.gecen = s.kazanan === 'ev' ? x.ev : x.dep; const od = KUPA_ODUL.tur[b.tr.T.length]; if (od) { x.odul = [kupaOde(x.gecen, od[0]), kupaOde(x.gecen === x.ev ? x.dep : x.ev, od[1])]; } });
  const ben = b.tr.T.find(x => x.ev === BEN || x.dep === BEN);
  if (ben && b.m) { const s = ben.sonuc, uz = s.uzatma, sm = sonMacYap(b.m); sm.skor = [s.evGol + (uz ? uz.ev : 0), s.depGol + (uz ? uz.dep : 0)]; sm.sonuc = ben.gecen === BEN ? 'G' : 'M'; sm.etiket = `Kupa · ${ad}${s.penalti ? ` · penaltılar ${s.penalti.ev}–${s.penalti.dep}` : uz ? ' · uzatmada' : ''}`; delete sm.ev; delete sm.dep; ben.sonMac = sm; }   /* son maç kartı için (kimlik no gösterimde çevrilir) */
  if (b.tr.T.length > 1) k.turlar.push(KP.sonrakiTur(b.tr.T.map(x => x.gecen), k.tohum, b.tr.i + 1).map(([ev, dep]) => ({ ev, dep })));
  else { k.bitti = true; if ('ligCeza' in k) { lig.cezaDefteri = k.ligCeza; delete k.ligCeza; } k.sampiyon = ben ? ben.gecen : b.tr.T[0].gecen; k.finalist = b.tr.T[0].gecen === b.tr.T[0].ev ? b.tr.T[0].dep : b.tr.T[0].ev; }
  if (ben) { const s = ben.sonuc, biz = ben.ev === BEN, rk = takimAd(biz ? ben.dep : ben.ev), a = s.evGol + (s.uzatma ? s.uzatma.ev : 0), d = s.depGol + (s.uzatma ? s.uzatma.dep : 0), sk = biz ? `${a}–${d}` : `${d}–${a}`, ek = s.penalti ? ` (penaltılar ${biz ? s.penalti.ev + '–' + s.penalti.dep : s.penalti.dep + '–' + s.penalti.ev})` : s.uzatma ? ' (uzatmada)' : '', gec = ben.gecen === BEN;
    GK.kutuyaEkle(lig, [{ tur: 'yonetim', gonderen: 'Federasyon', onem: 1, hafta: lig.oynananHafta, baslik: gec ? (ad === 'Final' ? 'KUPA BİZİM!' : `Kupada ${KUPA_TUR(b.tr.T.length / 2).toLocaleLowerCase('tr-TR')}deyiz`) : `Kupaya ${ad.toLocaleLowerCase('tr-TR')}de veda ettik`, metin: `${ad}: ${rk} karşısında ${sk}${ek}.${ben.odul?.[gec ? 0 : 1] ? ` Tur ödülü ${EK.paraYaz(ben.odul[gec ? 0 : 1], kur.ekonomi)} kasaya girdi; kupadan toplam ${EK.paraYaz(lig.kupa.odul?.[BEN] || 0, kur.ekonomi)}.` : ''}` }]); }
}
/* bizim maçımızın olmadığı turlar (ilk 8 dışı ya da elendik) sessiz oynanır; kupa bitince sonuç mektubu */
function kupaIlerle() {
  let tr; while ((tr = kupaTuru()) && !tr.ben) kupaSonucYaz(kupaTuruOyna([], tr));
  const k = lig.kupa; if (k && k.sezon === lig.sezon && k.bitti && !k.duyuru) { k.duyuru = true; if (k.sampiyon !== BEN) GK.kutuyaEkle(lig, [{ tur: 'yonetim', gonderen: 'Federasyon', onem: 2, hafta: lig.oynananHafta, baslik: `Kupayı ${takimAd(k.sampiyon)} kazandı`, metin: `Finalde ${takimAd(k.finalist)} yenildi.` }]); }
}
/* lig ekranı için kupa ağacı (dizinler ekran takım dizini) */
export function kupaGorunum() { const k = lig.kupa; if (!k || k.sezon !== lig.sezon) return null; return { bitti: k.bitti, sampiyon: k.sampiyon != null ? ki(k.sampiyon) : null, turlar: k.turlar.map(T => ({ ad: KUPA_TUR(T.length), maclar: T.map(x => ({ ev: ki(x.ev), dep: ki(x.dep), s: x.sonuc || null, gecen: x.gecen != null ? ki(x.gecen) : null })) })) }; }
export const mutlakHafta = () => S.sezonNo * 100 + S.hafta, tohumHafta = () => 0;
export const ortMoral = () => { const k = K[0].kadro; return k.reduce((t, p) => t + durum(p).moral, 0) / k.length; };
/* maçın günü: asıl oyunun takvimi */
export const macTarihi = h => KB.haftaTarihi(lig.sezon, h);
export const moralAd = v => MO.moralYazisi({ moral: v }, kur);
export const formAd = v => MO.formYazisi({ form: v }, kur);
export function hedef(s) { return s === 1 ? 'şampiyonluk' : s <= 4 ? 'ilk dört' : s <= 9 ? 'ilk dokuz' : 'ligde kalmak'; }
const bekler = s => ({ 'şampiyonluk': 'şampiyonluk', 'ilk dört': 'ilk dörde girmemizi', 'ilk dokuz': 'ilk dokuza girmemizi', 'ligde kalmak': 'ligde kalmamızı' })[hedef(s)];
export const gucSirasi = () => K.map((_, i) => ({ i, g: guc(i ? aiXI(i) : bizXI(), anlik) })).sort((a, b) => b.g - a.g).findIndex(x => x.i === 0) + 1;
export const sezonHedefi = () => {};
/* rakibin en tehlikelisi: bu sezon attığı gol; henüz gol yoksa hücum gücü */
export function tehlikeli(i) { const y = sezonSay(), xi = aiXI(i).filter(s => s.p && HAT[s.slot] !== 'KL').map(s => s.p), g = xi.slice().sort((a, b) => (y.get(b.id)?.gol || 0) - (y.get(a.id)?.gol || 0) || b.hucum - a.hucum)[0], n = y.get(g.id)?.gol || 0; return { p: g, n: n || g.hucum, alt: n ? 'gol bu sezon' : 'hücum gücü' }; }

/* ---------- PAZAR: arama ve transfer masası. Kural ve para asıl oyunundur (js/transfer-masasi.js, js/waiver.js); burada yalnız liste çıkarılır ---------- */
const para = v => bagla(EK.paraYaz(v, kur.ekonomi)), benT = () => lig.takimlar.find(t => t.id === BEN);
let dunyaB = null, dunyaS = null;
function kadroDegisti() { ligKirli = true; hz = { an: '' }; bxB = { an: '' }; syB = { an: '' }; pnB = { an: '' }; const v = new Set(benT().kadro.map(p => p.id)); if (S.elle) S.elle.ids = S.elle.ids.map(i => (v.has(i) ? i : null));
  /* takımdan giden oyuncunun gelişim seansı kalıyordu: antrenman ekranı açılmıyordu (denetim 15 Ara). Seans silinir, kondisyon bedeli iade edilir */
  for (const s of HP.seanslar(lig, BEN).slice()) if (!v.has(s.oyuncuId)) AN.seansSil(lig, BEN, s.oyuncuId, kur); if (denemede) return; gorunumKur(); mesajKur(); kaydet(); }
/* antrenman ekranı üç seçeneği sırayla dener: her deneme kaydı baştan yazıyordu (20. haftada 5 yazma, 7,8 MB, denetim 15 Ara). Deneme sırasında çizim ve kayıt bekler, sonunda bir kez yapılır */
let denemede = false;
/* hafta açılırken bir kez: rakiplerin alışverişi (sezon başı ve yarısı) ve bırakılan oyuncuların bekleme listesi. Asıl oyunun hafta öncesi sırası (uygulama.js waiveriIsle) */
function pencereIsle() {
  const an = lig.sezon + '|' + (Number(lig.oynananHafta) || 0); if (S.asama !== 'hazirlik' || lig.pencere7 === an || S.hafta > HAFTA_SAYI) return; lig.pencere7 = an;   /* kupa haftalarında pencere işlemez: kupasız sezonla aynı sayıda transfer turu */
  const once = new Map([...(lig.dusen7 || []), ...lig.takimlar.flatMap(t => t.kadro)].map(p => [p.id, p])), y = YT.yapayTransferleriIsle(lig, kur), ad = id => lig.takimlar.find(t => t.id === id)?.ad;
  { const z = lig.artirma7; if (z && z.durum === 'acik' && z.an !== an && z.o) { z.rakipler = artRakipler(z.o, z.an); const a = AT.artirmaAc({ oyuncuId: z.o.id, acilis: z.acilis }); artUygula(z, a, AT.yapayCoz(a, z.rakipler, 0), true); } }   /* önceki haftanın artırması (sen katılmadıysan) yapay kulüpler arasında biter; 'once' kurulduktan SONRA: bırakılan oyuncu bekleme listesinde nesnesiz kalmasın */
  if (kur.waiver?.acik) { const h = { oyuncular: [...once.values()] }; if (kur.transfer?.yapayTransfer !== false) WA.yapayTalepleriYaz(lig, h, kur); WA.waiverIsle(lig, h, kur);   /* 21 Ara: bot takım waiver'dan da oyuncu ALMAZ (16 Ara kararı: pazara karışmaz; tekil_oyuncu.py + tasarım denetimi buldu) */ } else { lig.waiverListesi = []; lig.waiverTalepleri = []; }
  lig.dusen7 = (lig.waiverListesi || []).map(w => once.get(w.oyuncuId)).filter(Boolean);
  if (y.length) GK.kutuyaEkle(lig, [{ tur: 'transfer', gonderen: 'Transfer haberi', onem: 3, hafta: Number(lig.oynananHafta) || 0, baslik: `Ligde ${y.length} transfer oldu`, metin: y.map(x => `${ad(x.alan)} ${x.gelen} oyuncusunu ${ad(x.satan)} kulübünden aldı (karşılığında ${x.giden}${x.nakit ? ` ve ${EK.paraYaz(x.nakit, kur.ekonomi)}` : ''}).`).join(' ') }]);
  const g = GT.gelenTeklifleriIsle(lig, kur), oy = id => lig.takimlar.flatMap(t => t.kadro).find(p => p.id === id)?.ad || 'Oyuncun';
  if (g.cekilen.length) GK.kutuyaEkle(lig, g.cekilen.map(k => ({ tur: 'transfer', gonderen: ad(k.kime), onem: 3, hafta: Number(lig.oynananHafta) || 0, baslik: `${ad(k.kime)} teklifini geri çekti`, metin: `${oy(k.y)} için verdikleri teklif düştü. ${k.sebep}` })));
  kararIsle(); ligKirli = true;
}
/* SÖYLENTİ için önizleme: karar kodu (yapay-transfer.js, gelen-teklif.js) ligin KOPYASINDA ileriki haftanın tarihiyle koşar; asıl lige dokunmaz */
export const onizle = {
  yari: () => Math.floor((lig.fikstur || []).length / 2), hafta: () => Number(lig.oynananHafta) || 0,
  kopya(h) { const k = kopya({ ...lig, transferler: [] }); k.oynananHafta = h; return k; },
  /* beş etken: ihtiyaç (güç farkı), bütçe, oyuncunun isteği, kulübünde yedek mi */
  etken(al, st, y, x, pay) { const t = i => lig.takimlar.find(q => q.id === i), A = t(al), B = t(st), Y = B.kadro.find(o => o.id === y), X = A.kadro.find(o => o.id === x), kd = A.kadro.filter(o => o.mevki === Y.mevki).sort((a, b) => a.reyting - b.reyting)[0], r = (X || kd || Y).reyting; return { fark: Y.reyting - r, xr: r, kasa: Math.round(Math.max(0, SP.harcanabilirKasa(lig, A)) * pay * 100) / 100, ilgi: RZ.ilgi(RZ.rizaGirdisi(lig, Y, B, A, kur)).kademe, yedek: !SI.ilkOnbir(B.kadro, 11).some(o => o.id === y) }; },
  yeri: y => lig.takimlar.find(t => t.kadro.some(o => o.id === y))?.id || null,
  rakipler() { const k = this.kopya(this.yari()); k.yapayTransferDefteri = []; YT.yapayTransferleriIsle(k, kur); return (k.transferler || []).filter(t => t.yapay).map(t => ({ al: t.kimdenId, st: t.kimeId, y: t.gelenId[0], x: t.gidenId[0], nakit: t.nakit, z: this.etken(t.kimdenId, t.kimeId, t.gelenId[0], t.gidenId[0], YT.KASA_PAYI) })); },
  bize(n) { const k = this.kopya(this.hafta()), o = []; for (let i = 1; i <= n; i++) { k.oynananHafta = this.hafta() + i; GT.gelenTeklifleriIsle(k, kur).yeni.forEach(x => o.push({ d: i, al: x.kime, st: BEN, y: x.y, x: x.x, nakit: x.nakit, z: this.etken(x.kime, BEN, x.y, x.x, GT.AYAR.kasaPayi) })); } return o; },
  olan: () => ({ t: (lig.transferler || []).filter(t => t.yapay), g: (lig.gelenTeklif?.l || []).map(x => ({ no: x.no, h: x.hafta, kime: x.kime, y: x.y, d: x.durum })), kurulus: lig.kurulus }),
};
/* 22 Ara (denetim takim-gucu #1 + odalar #1): pazarın "en iyi 11 taban gücü" ekranın 11 kurucusuyla AYNI yoldan kurulur: otomatik seçim + doldur + iyilestir,
   puan = taban reyting x uyum (form/moral/kondisyon yok, sakat dahil: kalıcı kadro gücü). Eskiden yalnız açgözlü seçim vardı: oyunculer yanlış yerde kalıyor,
   oyuncu EKLEMEK bile gücü düşürmüş görünüyordu ("son" kaydında 50 adayın 11'inde). Sonraki değer iki yoldan kurulur, iyisi alınır:
   sıfırdan ve ŞİMDİKİ 11'den (aday da seçilebilir; iyilestir yalnız kazançlı adım atar). Bırakılan yoksa sonraki değer öncekinden düşük olamaz. */
const tabanAn = p => p.reyting;
const tabanTop = x => x.reduce((a, s) => a + (s.p ? s.p.reyting * s.k : 0), 0) / 11;
const tabanXI = (kd, d, bas = null) => { const id = bas || DI.otomatikOnbir(kd.map(({ id, mevki, reyting }) => ({ id, mevki, reyting })), d).map(s => s.oyuncu?.id || null); return iyilestir(doldur(id, d, kd, tabanAn), d, kd, tabanAn); };
const tabanGucu = kd => tabanTop(tabanXI(kd, DI.dizilisBul(kod(S.takt.diz))));
const tabanOnceSonra = (kd, yeni) => { const d = DI.dizilisBul(kod(S.takt.diz)), x = tabanXI(kd, d), ys = new Set(yeni.map(p => p.id)), bas = x.map(s => (s.p && ys.has(s.p.id) ? s.p.id : null));
  return [tabanTop(x), Math.max(tabanTop(tabanXI(yeni, d)), tabanTop(tabanXI(yeni, d, bas)))]; };
/* ---------- AÇIK ARTIRMA (16 Ara 2026; kurallar js/artirma.js, kaynaklı) ----------
   Haftada bir serbest oyuncu artırmaya çıkar (dünya listesi açılınca seçilir). İlgilenen yapay kulüp: oyuncu, ilk 11'indeki aynı mevkinin en zayıfından
   en az 2 iyi, kadro kuralı izin veriyor, kasası eksi değil. Gizli tavan = fiyat × [0,75 … 1,25) × ihtiyaç (tohumlu). Kazanan serbest alım kapısından
   geçer (WA.serbestAl, bedel = artırma fiyatı): kasa, kadro, borç, ülke sınırı aynen. Sen katılmazsan lot sonraki hafta başında yapay kulüpler arasında biter. */
const YD = 'yd', YD_AD = 'Yurt dışından bir kulüp';
const artAn = () => lig.sezon + '|' + (Number(lig.oynananHafta) || 0), artAcik = () => kur.transfer?.acik !== false && kur.ekonomi?.acik !== false;
function artRakipler(o, an) {
  const R = [];
  /* 21 Ara: bot takım artırmaya GİRMEZ (16 Ara kararı: pazara karışmaz; ölçümde artırmayı r7/r12 kazanıyordu). Rakipsiz artırma yıldızı açılış fiyatına
     (değerin yarısı) verirdi; onun yerine tek rakip "yurt dışından bir kulüp": ligdeki hiçbir takım değil, gizli tavanı değerin 0,79-1,31 katı (tohumlu).
     Kazanırsa oyuncu ligden ayrılır (lig.yurtdisi7), kimsenin kadrosuna girmez. Çevrimiçinde rakipler gerçek kullanıcılardır. */
  if (kur.transfer?.yapayTransfer === false) { const f = EK.fiyat(o, kur.ekonomi); R.push({ kulup: YD, ad: YD_AD, tavan: AT.yapayTavan(f, YD, o.id, an, 1.05), azami: Math.round(f * 2 * 1000) / 1000, birak: null }); return R; }
  for (const t of lig.takimlar) {
    if (t.id === BEN || t.kullanici || t.donuk || (Number(t.kasa) || 0) < 0) continue;
    const ayni = (t.kadro || []).filter(q => q.mevki === o.mevki).sort((x, y) => x.reyting - y.reyting || (x.id < y.id ? -1 : 1)), xi = SI.ilkOnbir(t.kadro || [], 11).filter(q => q.mevki === o.mevki).sort((x, y) => x.reyting - y.reyting);
    const w = xi[0] || ayni[0], birak = ayni[0]; if (!w || !birak || o.reyting < w.reyting + 2 || WA.kadroyaSigarMi(o, t.kadro.filter(q => q.id !== birak.id), kur)) continue;
    const azami = Math.round((Math.max(0, SP.harcanabilirKasa(lig, t)) + EK.serbestSatisFiyati(birak, kur.ekonomi)) * 1000) / 1000;
    R.push({ kulup: t.id, ad: t.ad, tavan: AT.yapayTavan(EK.fiyat(o, kur.ekonomi), t.id, o.id, an, 1 + Math.min(0.3, (o.reyting - w.reyting) / 30)), azami, birak: birak.id });
  }
  return R;
}
function artLot() {
  const an = artAn(), z = lig.artirma7; if (z && z.an === an) return z;
  if (!dunyaB || S.asama !== 'hazirlik' || !artAcik()) return null;
  const bekl = new Set((lig.waiverListesi || []).map(w => w.oyuncuId)), r = SI.uretec(SI.tohumla(['artirma7', lig.kurulus || '', an].join('|')));
  /* DENGE (16 Ara, ÖLÇÜLDÜ artirma_denge.py 12 oyun): lot en iyi 12 serbest oyuncudan seçilince hiçbir yapay kasa fiyata yetmiyor, artırma hep ~28'de,
     liste fiyatının %68'inde (serbest alışın %59'u) bitiyordu: yıldızı sabit fiyattan %41 ucuza almak. Artık lot, en az iki kulübün kasasının fiyatın %90'ına
     yettiği oyunculardan seçilir; rekabet gerçek, fiyat değer çevresinde oluşur. */
  const kasaUst = lig.takimlar.filter(t => t.id !== BEN && !t.kullanici && !t.donuk).map(t => Math.max(0, SP.harcanabilirKasa(lig, t)) + Math.max(0, ...(t.kadro || []).map(q => EK.serbestSatisFiyati(q, kur.ekonomi)))).sort((x, y) => y - x), esik = kur.transfer?.yapayTransfer === false ? ART.azamiIle(null) * 0.85 : (kasaUst[1] || 0) / 0.9;   /* 21 Ara: botsuz düzende artırmaya yalnız sen girersin; lot senin kasanın yetebileceği oyunculardan (değer ≤ harcanabilir × 0,85), yoksa her hafta 'kasan yetmiyor' çıkıyordu (tekil_oyuncu.py: Saka 36, kasa 16) */
  const gecer = o => artRakipler(o, an).filter(x => x.azami >= EK.fiyat(o, kur.ekonomi) * 0.9).length >= (kur.transfer?.yapayTransfer === false ? 1 : 2), aday = [];   /* 21 Ara: botsuz düzende tek rakip yurt dışı */
  for (const p of WA.serbestOyuncular(lig, dunyaB).filter(p => !p.pasif && !bekl.has(p.id) && EK.fiyat(p, kur.ekonomi) <= esik).sort((x, y) => y.reyting - x.reyting || (x.id < y.id ? -1 : 1))) { if (gecer(p)) aday.push(p); if (aday.length >= 12) break; }
  lig.artirma7 = { an, durum: 'yok' };
  for (const o of aday.map(p => [r(), p]).sort((x, y) => x[0] - y[0]).map(x => x[1]).slice(0, 1)) { lig.artirma7 = { an, o: kopya(o), acilis: Math.max(0.1, Math.round(EK.fiyat(o, kur.ekonomi) * 5) / 10), durum: 'acik' }; break; }
  ligKirli = true; kaydet(); return lig.artirma7;
}
/* sonuç: kazanan serbest alım kapısından geçer; sessiz = hafta başı (pencereIsle), kayıt ve görünüm çağıranda */
function artUygula(z, a, s, sessiz) {
  const ad = id => (id === BEN ? 'Sen' : id === YD ? YD_AD : lig.takimlar.find(t => t.id === id)?.ad || id), para = v => EK.paraYaz(v, kur.ekonomi), o = z.o;
  let r = { tamam: false, sebep: 'Teklif gelmedi.' };
  const bid = s.kazanan ? (s.kazanan === BEN ? z.birak : (z.rakipler || []).find(x => x.kulup === s.kazanan)?.birak) || undefined : undefined, bo = bid && lig.takimlar.find(t => t.id === s.kazanan)?.kadro.find(q => q.id === bid);
  if (s.kazanan === YD) { r = { tamam: true }; lig.yurtdisi7 = [...new Set([...(lig.yurtdisi7 || []), o.id])]; }   /* oyuncu ligden ayrıldı: serbest listeden düşer (js/waiver.js serbestOyuncular) */
  else if (s.kazanan) r = WA.serbestAl(lig, s.kazanan, o, bid, kur, undefined, s.fiyat);
  if (r.tamam && bo) lig.dusen7 = [...(lig.dusen7 || []), bo];   /* serbestAl sarmalayıcısıyla aynı: bırakılan bekleme listesinde nesnesiyle durur */
  z.sonuc = { ...s, tamam: r.tamam, sebep: r.tamam ? '' : r.sebep || '' }; z.durum = 'bitti'; z.teklifler = a.teklifler.slice(-12).map(x => ({ kulup: x.kulup, tutar: x.tutar }));
  const baslik = !s.kazanan ? `${o.ad} açık artırmada satılmadı` : !r.tamam ? `${o.ad} için açık artırma sonuçsuz kaldı` : s.kazanan === BEN ? `${o.ad} artık senin` : s.kazanan === YD ? `${o.ad} yurt dışına gitti` : `${o.ad} açık artırmada ${ad(s.kazanan)} kulübüne gitti`;
  const metin = !s.kazanan ? `Açılış fiyatı ${para(z.acilis)} idi, teklif gelmedi.` : `${s.teklifSayisi} teklif verildi, son fiyat ${para(s.fiyat)}.${r.tamam ? '' : ` Transfer olmadı: ${r.sebep}`}`;
  GK.kutuyaEkle(lig, [{ tur: 'transfer', gonderen: 'Açık artırma', onem: 3, hafta: Number(lig.oynananHafta) || 0, baslik, metin }]);
  ligKirli = true; if (!sessiz) { if (r.tamam) kadroDegisti(); else kaydet(); }
  return z.sonuc;
}
let artC = null; /* canlı artırma: { a, t0 } — yalnız bellekte; sayfa kapanırsa artırma yapay kulüpler arasında biter */
const ART = {
  lot: () => artLot(), canli: () => !!artC,
  ilgi() { const z = lig.artirma7; return z?.o && z.durum === 'acik' ? artRakipler(z.o, z.an).length : 0; },
  zaman: () => (artC ? (performance.now() - artC.t0) / 1000 : 0),
  azami() { return this.azamiIle(lig.artirma7?.birak); },
  azamiIle(birak) { const b = birak && benT().kadro.find(q => q.id === birak); return Math.round((Math.max(0, SP.harcanabilirKasa(lig, benT())) + (b ? EK.serbestSatisFiyati(b, kur.ekonomi) : 0)) * 1000) / 1000; },
  /* katılmadan önce kapıyı ligin KOPYASINDA dener (açılış fiyatıyla): kadro kuralı, borç, kasa */
  baslat(birak) {
    const z = artLot(); if (!z || z.durum !== 'acik' || artC) return { tamam: false, sebep: 'Bu hafta açık artırma yok.' };
    const d = WA.serbestAl(kopya(lig), BEN, z.o, birak || undefined, kur, undefined, z.acilis); if (!d.tamam) return d;
    z.birak = birak || null; z.rakipler = artRakipler(z.o, z.an); artC = { a: AT.artirmaAc({ oyuncuId: z.o.id, acilis: z.acilis, zaman: 0 }), t0: performance.now() }; return { tamam: true };
  },
  durum() { const a = artC?.a; if (!a) return null; const t = this.zaman(); return { fiyat: a.fiyat, lider: a.lider, enAz: AT.sonrakiEnAz(a), kalan: Math.max(0, a.bitis - t), azami: this.azami(), teklifler: a.teklifler.slice(-8), bitti: t >= a.bitis }; },
  teklif(tutar) { return artC ? AT.teklifVer(artC.a, { kulup: BEN, tutar, zaman: this.zaman(), azami: this.azami() }) : { tamam: false, sebep: 'Açık artırma başlamadı.' }; },
  yapay() { return artC && !artC.a.kapali && this.zaman() < artC.a.bitis ? AT.yapayTur(artC.a, lig.artirma7.rakipler, this.zaman()) : null; },
  /* hizli: kalan teklifleri beklemeden yapay kulüpler bitirir (en yüksek teklif geri alınamaz: lider sensen ve geçen olmazsa kazanırsın) */
  bitir(hizli) { if (!artC) return null; const a = artC.a, z = lig.artirma7, s = hizli ? AT.yapayCoz(a, z.rakipler, this.zaman()) : AT.kapat(a, this.zaman()); if (!s) return null; artC = null; return artUygula(z, a, s); },
  ad: id => (id === BEN ? 'Sen' : id === YD ? YD_AD : lig.takimlar.find(t => t.id === id)?.ad || id),
};
export const pazar = {
  /* transfer DÖNEMİ (js/transfer.js pencereDurumu, kullanıcı kararı 16 Ara): ekran ve ret sebebi aynı metin. Ad "pencere" DEĞİL: aşağıda pencere() söylenti anahtarı var, sonraki anahtar öncekini sessizce ezer (16 Ara ölçüldü) */
  donem() { const d = TR.pencereDurumu(lig, kur); return Object.assign({}, d, { metin: TR.pencereMetni(d) }); },
  /* rakiplerin bizim oyuncumuza verdiği teklifler (js/gelen-teklif.js) */
  gelen: {
    liste: () => GT.acikGelenler(lig, kur), tavan: no => (GT.acikGelenler(lig, kur).some(x => x.no === no) ? GT.istenebilir(lig, kur, no) : 0), /* oyuncusu az önce giden teklif */
    iste(no, n) { const r = GT.dahaIste(lig, kur, no, n); ligKirli = true; kaydet(); return r; },
    reddet(no) { const r = GT.reddet(lig, no); ligKirli = true; kaydet(); return r; },
    /* yalnız para veren teklifte ikna edilecek oyuncu yoktur: kabul = imza */
    kabul(no) { const r = GT.kabulEt(lig, kur, no); if (r.tamam && !r.istenen) { const i = TM.imzala(lig, kur); if (!i.tamam) { TM.vazgec(lig); r.tamam = false; r.sebep = i.sebep; } else r.imza = true; } if (r.imza) kadroDegisti(); else { ligKirli = true; kaydet(); } return r; },
    etki(Y, X) { const kd = benT().kadro; return tabanOnceSonra(kd, [...kd.filter(q => q.id !== Y.id), ...(X ? [X] : [])]); },
    /* ele geçen net para: kulübün ödediğinden vergi düşülür (motorun kendi hesabı) */
    net(no, n) { const k = GT.acikGelenler(lig, kur).find(x => x.no === no); if (!k) return 0; const e = TR.transferKasaEtkisi({ kimden: BEN, kime: k.al.id, verilen: [k.Y], istenen: k.X ? [k.X] : [], nakit: -(n ?? k.nakit) }, lig, kur).veren; return Math.round((e.sonra - e.once) * 1000) / 1000; },
  },
  para, kasa: () => Number(benT().kasa) || 0, sinir: () => ({ toplam: kur.kadro.toplam, simdi: benT().kadro.length }),
  fiyat: p => EK.fiyat(p, kur.ekonomi), bedel: p => EK.serbestAlisFiyati(p, kur.ekonomi),
  async dunyaAc() { if (!dunyaB) { const h = await havuzHazir(false); GE.giydir(h.oyuncular, lig, kur); dunyaB = h; AR.aramayiIsit(h.oyuncular); } return true; },
  dunyaHazir: () => !!dunyaB,
  /* süzgeç: {q, kaynak: 'lig'|'dunya', hat, yas, enCok (₺M), sirala: 'guc'|'yas'|'fiyat'|'uygun'} */
  liste({ q = '', kaynak = 'lig', hat = '', yas = 0, enCok = 0, sirala = 'guc' } = {}, adet = 250) {
    const ara = AR.oyuncuSuzgeci(q), dn = kaynak === 'dunya'; let L;
    if (dn) { if (!dunyaB) return { toplam: 0, satir: [] }; const an = lig.sezon + lig.oynananHafta + (lig.transferler || []).length + '|' + (lig.yurtdisi7 || []).length + '|' + lig.takimlar.map(t => t.kadro.length).join();   /* 21 Ara: yurt dışına giden oyuncu önbellekte serbest görünüyordu (tekil_oyuncu.py) */ if (dunyaS?.an !== an) dunyaS = { an, L: WA.serbestOyuncular(lig, dunyaB) }; L = dunyaS.L; }
    else L = K.slice(1).flatMap(k => k.kadro);
    const f = p => (dn ? this.bedel(p) : this.fiyat(p)), y = L.filter(p => (!hat || HAT[p.mevki] === hat) && (!yas || p.yas <= yas) && (!ara || ara(p)) && (!enCok || f(p) <= enCok));
    const s = { guc: (a, b) => b.reyting - a.reyting || a.yas - b.yas, yas: (a, b) => a.yas - b.yas || b.reyting - a.reyting, fiyat: (a, b) => f(a) - f(b) || b.reyting - a.reyting }[sirala];
    return { toplam: y.length, satir: y.sort((a, b) => s(a, b) || (a.id < b.id ? -1 : 1)).slice(0, adet).map(p => ({ p, ki: dn ? null : p.ki, fiyat: f(p) })) };
  },
  artirma: ART,
  bul: id => OYUNCU.get(id) || dunyaB?.oyuncular.find(p => p.id === id) || null,
  ilgi: id => TM.oyuncuIlgisi(lig, kur, id), ilgiAd: k => ({ reddediyor: 'Gelmek istemiyor', isteksiz: 'İsteksiz', kararsiz: 'Kararsız', istekli: 'İstekli', cokIstekli: 'Çok istekli' })[k] || k,
  /* yerine kim gider: aynı hattaki en zayıf yedek önerilir */
  oneri(p) { const xi = new Set(bizXI().map(s => s.p?.id)), L = benT().kadro.filter(q => q.mevki !== 'KL' === (p.mevki !== 'KL')); return (L.filter(q => HAT[q.mevki] === HAT[p.mevki] && !xi.has(q.id)).concat(L.filter(q => !xi.has(q.id)), L)).sort((a, b) => (HAT[b.mevki] === HAT[p.mevki]) - (HAT[a.mevki] === HAT[p.mevki]) || xi.has(a.id) - xi.has(b.id) || a.reyting - b.reyting)[0]?.id; },
  denetle(x) { const t = TM.masaTeklifi(lig, x); return t ? TR.teklifiDenetle(t, lig, kur) : ['Oyuncu artık o kulüpte değil.']; },
  acik(x) { const t = TM.masaTeklifi(lig, x); return t ? TM.acikGorusme(lig, kur, t) : null; },
  teklif(x) { const r = TM.teklifVer(lig, kur, x); ligKirli = true; kaydet(); return r; },
  /* kulübün ilk isteği: masaya oturmadan da sorulabilir, sabır yemez */
  ilkIstek(x) { const t = TM.masaTeklifi(lig, { ...x, nakit: 0 }); return t ? TM.ilkIstek(lig, kur, t) : { tamam: false, sebep: 'Oyuncu artık o kulüpte değil.' }; },
  yakin(x) { const t = TM.masaTeklifi(lig, x); return t ? TM.yakinlik(lig, kur, t) : null; },
  /* en iyi 11'in taban gücü: bu oyuncu gelirse, seçilenler giderse */
  katki(p, birak = []) { const kd = benT().kadro; return tabanOnceSonra(kd, [...kd.filter(q => !birak.includes(q.id)), p]); },
  serbestOzet(p, birak) { const b = benT().kadro.find(q => q.id === birak), bedel = this.bedel(p), satis = b ? EK.serbestSatisFiyati(b, kur.ekonomi) : 0; return { bedel, satis, once: this.kasa(), sonra: Math.round((this.kasa() - bedel + satis) * 1000) / 1000, sozlesme: SL.imzaSecenekleri(lig, p, kur) }; },   /* 22 Ara: imzada sözleşme süresi seçenekleri (maaş motorun kapısından) */
  pencere: () => lig.sezon + '|' + lig.oynananHafta,
  bekleyen: () => TM.bekleyen(lig, kur), acikSayi: () => Object.values(lig.pazarliklar || {}).filter(z => z.durum === 'acik' && z.tur && z.hafta === (Number(lig.oynananHafta) || 0)).length + (TM.bekleyen(lig, kur) ? 1 : 0), secenek: o => TM.iknaSecenekleri(lig, kur, o),
  ikna(x) { const r = TM.iknaDene(lig, kur, x); ligKirli = true; kaydet(); return r; },
  ozet: () => TM.imzaOzeti(lig, kur), imzala(bitis) { const r = TM.imzala(lig, kur, { bitis }); if (r.tamam) kadroDegisti(); else { ligKirli = true; kaydet(); } return r; },
  vazgec() { TM.vazgec(lig); ligKirli = true; kaydet(); },
  /* 22 Ara (sözleşme süresi P7): seçilen bitiş WA.serbestAl'dan ÖNCE denetlenir, kadroya girince yazılır (waiver.js sozlesme.js'i içe aktarmaz: döngü olurdu) */
  serbestAl(id, birak, son) { const o = this.bul(id), g = benT().kadro.find(q => q.id === birak); if (son != null) { const sc = o && SL.imzaSecenekleri(lig, o, kur); if (!sc || !sc.secenek.some(q => q.son === Number(son))) return { tamam: false, sebep: 'Bu sözleşme bitişi sunulmadı.' }; }
    const r = WA.serbestAl(lig, BEN, o, birak, kur); if (r.tamam && son != null) r.sozlesme = SL.imzaSozlesmesiYaz(lig, BEN, id, Number(son), kur); if (r.tamam) { if (g) lig.dusen7 = [...(lig.dusen7 || []), g]; if (birak) { const k = birak + '|' + BEN; lig.rizaHafizasi = lig.rizaHafizasi || {}; lig.rizaHafizasi[k] = { ...lig.rizaHafizasi[k], reddedildim: true }; } kadroDegisti(); } return r; },
  gecmis: () => (lig.transferler || []).filter(t => t.kimdenId === BEN || t.kimeId === BEN).slice(-10).reverse().map(t => { const s = t.tur === 'serbest', g = s || t.kimdenId === BEN; return { hafta: (Number(t.etkiHafta) || 1) - 1, sezon: t.sezon, alinan: (g ? t.gelen : t.giden) || [], verilen: (g ? t.giden : t.gelen) || [], tutar: s ? (t.alis || 0) - (t.satis || 0) : (g ? 1 : -1) * (t.nakit || 0), artirma: !!t.artirma, alis: t.alis || 0 }; }),
};
/* ---------- maç: bütün hafta asıl motorda lig KOPYASINDA oynanır; ekran o kaydı dakika dakika geri oynatır; bitince kopya ligin yerine geçer ---------- */
function haftaOyna(emir) { const tr = S.hafta > HAFTA_SAYI ? kupaTuru() : null; if (tr && tr.ben) { const b = kupaTuruOyna(emir, tr); return { G: lig, h: b.h, m: b.m, m2: b.m2, kupa: b }; } const G = onbirYaz(kopya(lig)), bz = G.takimlar.find(t => t.id === BEN); if (emir?.length) bz.canliEmir = emir; stilleriYaz(G); BE.sezonBeklentisiniKur(G, kur); const h = L.haftaOynat(G, kur); delete bz.canliEmir; G.takimlar.forEach(t => { delete t.oyunStili; }); const m = h.sonuclar.find(x => x.ev === BEN || x.dep === BEN); return { G, h, m, m2: L.m2Tam.get(m) }; }
const TOPLU = new Set(['pas', 'calim', 'kapma', 'kesme', 'hava', 'uzaklastirma', 'topKaybi', 'sut']);
/* oyuncu dosyasındaki harita: kendi oyuncularımızın son beş maçı, hep sağa hücum edecek biçimde saklanır. Dokunuşlar 21×14 ızgarada */
function haritaYaz(c) {
  const s = c.ev === S.biz ? 0 : c.dep === S.biz ? 1 : -1; if (s < 0 || !c.dok) return; const H = S.harita || {}, cv = (x, y) => (s ? [105 - x, 68 - y] : [x, y]), L = {}; const al_ = id => (L[id] ||= { h: c.h, sz: S.sezonNo, rk: s ? c.ev : c.dep, s: [], i: {} });
  c.dok.filter(d => d[1] === s).forEach(([, , id, x, y]) => { const [a, b] = cv(x, y), k = kirp(b / 68 * 14 | 0, 0, 13) * 21 + kirp(a / 105 * 21 | 0, 0, 20), q = al_(id).i; q[k] = (q[k] || 0) + 1; });
  c.ol.filter(o => o.s === s && o.id && o.x != null && ['gol', 'kurtaris', 'direk', 'disari', 'sut0', 'penkacti'].includes(o.tip)).forEach(o => { const [a, b] = cv(o.x, o.y); al_(o.id).s.push([Math.round(a * 10) / 10, Math.round(b * 10) / 10, o.xg, o.tip, c.dak[o.t]]); });
  const ben = new Set(K[S.biz].kadro.map(p => p.id)); S.harita = {}; ben.forEach(id => { const x = [...(H[id] || []), ...(L[id] ? [L[id]] : [])].slice(-5); if (x.length) S.harita[id] = x; });
}
export const harita = id => ((S.harita || {})[id] || []).map(m => ({ h: m.h, sz: m.sz, rk: m.rk, s: m.s.map(([x, y, xg, tip, dk]) => ({ x, y, xg, tip, dk })), i: Object.entries(m.i).map(([k, n]) => [(k % 21 + .5) * 5, ((k / 21 | 0) + .5) * 68 / 14, n]) }));
function canliYap({ m, m2, kupa }) {
  const ev = ki(m.ev), dep = ki(m.dep), [u1, u2] = m2.uzatma, b1 = 45 + u1, SON = b1 + 45 + u2, dak = [], kova = [];
  for (let i = 1; i <= 45; i++) { dak.push(i + "'"); kova.push(i <= 15 ? 0 : i <= 30 ? 1 : 2); } for (let i = 1; i <= u1; i++) { dak.push(`45+${i}'`); kova.push(2); }
  for (let i = 46; i <= 90; i++) { dak.push(i + "'"); kova.push(i <= 60 ? 3 : i <= 75 ? 4 : 5); } for (let i = 1; i <= u2; i++) { dak.push(`90+${i}'`); kova.push(5); }
  const tN = e => (e.yari === 1 ? Math.min(b1 - 1, Math.floor(e.sn / 60)) : Math.min(SON - 1, b1 + Math.floor(e.sn / 60))), yan = id => (id === m2.ev ? 0 : 1), ol = [{ t: 0, tip: 'basla', akis: 1, onem: 1 }], iz = dak.map(() => null), topS = dak.map(() => [0, 0]);
  const kl = id => m2.oyuncular.find(o => o.id === id)?.ad || null; let son = null, sonPas = null, orta = 0, sonSut = null, onD = null; const dok = [], dokEkle = (t, s, id, x, y) => { if (!id || x == null) return; if (onD && onD[2] === id && Math.hypot(onD[3] - x, onD[4] - y) < 4) return; dok.push(onD = [t, s, id, Math.round(x * 10) / 10, Math.round(y * 10) / 10]); }; /* ısı haritası: motorun kaydettiği pas, çalım, kazanma, şut yerleri; aynı yerde alıp vermek tek dokunuş */ /* sahne için: şut ortadan mı geldi */
  const sahneIcin = (e, pen) => ({ x: e.x ?? null, y: e.y ?? null, cins: e.cins, kafa: e.vucut === 'kafa' ? 1 : 0, orta: pen ? 0 : orta });
  m2.olaylar.forEach(e => {
    const t = tN(e), s = e.takim ? yan(e.takim) : undefined, ek = o => ol.push({ t, s, yr: e.yari, sn: e.sn, ...o }); /* yr/sn: 2B saha olayı saniyesinde oynatır */
    if (TOPLU.has(e.tur)) { dokEkle(t, s, e.id, e.x, e.y); if (e.tur === 'pas' && e.iyi) dokEkle(t, s, e.digerId, e.x2, e.y2); }
    if (e.tur === 'pas') {
      sonPas = e; if (e.x != null) { topS[t][s]++; iz[t] = [e.x2 ?? e.x, e.y2 ?? e.y, s, iz[t]?.[3] || 0]; }
    } else if (e.tur === 'korner') { ek({ tip: 'korner' }); if (iz[t]) iz[t][3] = 1;
    } else if (e.tur === 'sut') {
      const pen = e.cins === 'penalti', g = e.sonuc === 'gol' || e.sonuc === 'kendiKalesine', k = e.sonuc === 'kurtaris'; iz[t] = [e.x, e.y, s, 1]; sonSut = e; orta = sonPas && sonPas.iyi && sonPas.takim === e.takim && sonPas.cins === 'orta' && sonPas.digerId === e.id ? 1 : 0;
      if (!g) ek({ tip: pen ? 'penkacti' : { kurtaris: 'kurtaris', direk: 'direk', auta: 'disari', blok: 'sut0' }[e.sonuc] || 'sut0', ad: e.ad, id: e.id, kl: k ? kl(e.digerId) : null, isb: k ? 1 : 0, xg: e.xg, ...sahneIcin(e, pen), pas: pen || !e.asistId ? null : kl(e.asistId), akis: e.sonuc === 'blok' && !pen ? 0 : 1, onem: pen || e.sonuc === 'direk' || (k && e.xg >= .15) ? 1 : 0 });
    } else if (e.tur === 'gol') { const kk = !!e.kendiKalesine; iz[t] = [s === 0 ? 103 : 2, 34, s, 1]; ek({ tip: 'gol', ad: kk ? `${e.ad} (kendi kalesine)` : e.ad, id: kk ? null : e.id, kk: kk ? 1 : 0, isb: kk ? 0 : 1, asist: e.asist || null, asistId: e.asistId || null, pen: e.cins === 'penalti', ...(kk ? { cins: 'acik', x: sonSut?.x ?? null, y: sonSut?.y ?? null } : sahneIcin(e, e.cins === 'penalti')), pas: e.asist || null, xg: e.xg, sk: e.skor.split('-').map(Number), akis: 1, onem: 1 }); }
    else if (e.tur === 'faul') ek({ tip: 'faul', ad: e.ad, id: e.id });
    else if (e.tur === 'sari') ek({ tip: 'sari', ad: e.ad, id: e.id, akis: 1 });
    else if (e.tur === 'kirmizi') ek({ tip: 'kirmizi', ad: e.ad, id: e.id, ikinci: e.ikinciSari ? 1 : 0, akis: 1, onem: 1 });
    else if (e.tur === 'sakatlik' && !e.devam) ek({ tip: 'sakat', ad: e.ad, id: e.id, akis: 1, onem: 1 });
    else if (e.tur === 'degisiklik' && e.girenId) ek({ tip: 'degisiklik', ad: e.giren, id: e.girenId, cikan: e.cikan, cikanId: e.cikanId, neden: e.neden || null, akis: 1 });
    else if (e.tur === 'devre') ol.push({ t: b1 - 1, tip: 'devre', sk: e.skor.split('-').map(Number), akis: 1, onem: 1 });
    else if (e.tur === 'bitis') ol.push({ t: SON - 1, tip: 'bitis', sk: e.skor.split('-').map(Number), akis: 1, onem: 1 });
  });
  const topIz = iz.map(q => { const r = q || son || [52.5, 34, 0, 0]; son = [r[0], r[1], r[2], 0]; return [+(r[0] / 105).toFixed(3), +(r[1] / 68).toFixed(3), r[2], q ? r[3] : 0]; });
  const bk = m2.baski, mom = dak.map((_, t) => (t < 45 ? bk[t] : t < b1 ? bk[45] : bk[Math.max(46, 45 + t - b1)]) / 100 || 0);
  return { kupa: kupa ? kupaOzet(kupa) : null, ev, dep, dak, b1, kova, skor: [m.evGol, m.depGol], ol: ol.map((o, i) => [o, i]).sort((a, b) => a[0].t - b[0].t || a[1] - b[1]).map(x => x[0]), topIz, topS, dok, mom, xg: [m2.takim.ev.xg, m2.takim.dep.xg],
    ist: { top: [m2.takim.ev.topla, m2.takim.dep.topla], korner: [m2.takim.ev.korner, m2.takim.dep.korner] }, puan: m2.oyuncular.filter(o => o.puan != null).map(o => ({ id: o.id, ki: ki(o.takim), ad: o.ad, mv: o.mevki, v: o.puan, gol: o.ist.gol || 0, asist: o.ist.asist || 0 })).sort((a, b) => b.v - a.v || b.gol - a.gol), h: m.hafta, t: -1, hiz: S.hiz || 1, bitti: false };
}
export function istatAn(c, t) { /* olaylardan sayılır; maç sonunda topa sahip olma motorun süreden ölçtüğü sayıdır */
  const r = { sut: [0, 0], isabet: [0, 0], korner: [0, 0], faul: [0, 0], sari: [0, 0], kirmizi: [0, 0], top: [0, 0], xg: [0, 0] }, son = t >= c.dak.length - 1;
  for (const o of c.ol) { if (o.t > t || o.s === undefined) continue; const s = o.s; if (o.xg !== undefined) { r.sut[s]++; r.isabet[s] += o.isb || 0; r.xg[s] += o.xg; } else if (r[o.tip]) r[o.tip][s]++; }
  if (son) r.top = c.ist.top.slice(); else for (let i = 0; i <= t; i++) { r.top[0] += c.topS[i][0]; r.top[1] += c.topS[i][1]; } return r;
}
/* aynı anda öbür sahalar: aynı hafta, aynı motor; gol bizim maçın saati o dakikaya gelince görünür. Maçımız bitince hepsi biter */
let oburB = { b: null, L: [] };
export function oburMaclar(t = S.canli ? S.canli.t : -1) {
  const c = S.canli; if (!c || !bekleyen) return []; if (oburB.b !== bekleyen) oburB = { b: bekleyen, L: bekleyen.h.sonuclar.filter(x => x !== bekleyen.m).map(x => { const m2 = L.m2Tam.get(x); return { ev: ki(x.ev), dep: ki(x.dep), son: [x.evGol, x.depGol], gol: m2 ? m2.olaylar.filter(e => e.tur === 'gol').map(e => { const dk = Math.floor(e.sn / 60) + 1, y2 = e.yari !== 1; return { y2, n: dk, yazi: (y2 ? dk > 45 ? `90+${dk - 45}` : 45 + dk : dk > 45 ? `45+${dk - 45}` : dk) + "'", s: e.takim === m2.ev ? 0 : 1, ad: e.ad, kk: !!e.kendiKalesine, sk: e.skor.split('-').map(Number) }; }) : [] }; }) };
  const bit = c.bitti || t >= c.dak.length - 1, y2 = t >= c.b1, n = y2 ? t - c.b1 + 1 : t + 1;
  return oburB.L.map(x => { const g = bit ? x.gol : x.gol.filter(q => (q.y2 ? y2 && q.n <= n : y2 || q.n <= n)); return { ev: x.ev, dep: x.dep, gol: g, skor: bit ? x.son : g.length ? g.at(-1).sk : [0, 0], bit }; });
}
/* maçın önemi → özetin uzunluğu. Etkenler kayıttan: rakiplik (geçmiş maçlar), puan farkı, kalan hafta, o dakikadaki skor farkı */
let onemB = null;
export function onem(c = S.canli, t = c ? c.t : -1) {
  if (!c) return null; const an = S.sezonNo + '|' + c.h + '|' + c.ev + '|' + c.dep;
  if (onemB?.an !== an) { const [a, b] = [c.ev, c.dep].map(i => S.tablo[i]), pf = Math.abs(a.p - b.p), kal = HAFTA_SAYI - c.h, id = i => lig.takimlar.find(q => ki(q.id) === i)?.id; let der = false; try { der = RK.derbiMi(lig, id(c.ev), id(c.dep)); } catch (e) { /* rakiplik okunamadı: etken sayılmaz */ } onemB = { an, pf, kal, der, L: c.kupa ? ['eleme maçı'] : [der && 'rakiplik maçı', c.h > 3 && pf <= 3 && (pf ? `puan farkı ${pf}` : 'puanlar eşit'), kal < 6 && (kal ? `bitime ${kal} hafta` : 'son hafta')].filter(Boolean) }; }
  const sk = skorAn(c, t), f = Math.abs(sk[0] - sk[1]), son = t >= c.b1 + 30 && f <= 1;
  return f >= 3 ? { duzey: 0, ad: 'Kısa özet', neden: `fark ${f}`, f } : f <= 1 && (onemB.L.length || son) ? { duzey: 2, ad: 'Uzun özet', neden: onemB.L[0] || 'skor yakın, son çeyrek', f } : { duzey: 1, ad: 'Normal özet', neden: f ? `fark ${f}` : 'skor eşit', f };
}
/* anlık puan durumu: hafta öncesi tablo + bütün sahalardaki o anki skor */
export function canliSira(t = S.canli ? S.canli.t : -1) {
  const c = S.canli; if (!c || c.bitti || c.kupa) return null; /* kupa maçı lig tablosunu etkilemez: anlık sıra yok */ const T = S.tablo.map(r => ({ ...r })), isle = (ev, dep, [a, b]) => { T[ev].a += a; T[ev].y += b; T[dep].a += b; T[dep].y += a; T[ev].p += a > b ? 3 : a === b ? 1 : 0; T[dep].p += b > a ? 3 : a === b ? 1 : 0; }; isle(c.ev, c.dep, skorAn(c, t)); oburMaclar(t).forEach(x => isle(x.ev, x.dep, x.skor)); const s = siralama(T); return { sira: s.indexOf(S.biz) + 1, puan: T[S.biz].p, once: S.tablo[S.biz].o ? siraNo(S.biz) : null, L: s.map(i => ({ ki: i, p: T[i].p, av: T[i].a - T[i].y })) };
}
export const skorAn = (c, t) => { let s = [0, 0]; c.ol.forEach(o => { if (o.tip === 'gol' && o.t <= t) s = o.sk; }); return s; };
export const momentumHesap = c => c.mom;

let saat = null;
function macaGir(emir = []) { bekleyen = haftaOyna(emir); S.canli = Object.assign(canliYap(bekleyen), { emirler: emir }); }
/* ---------- maç sırasında karar (js/motor2.js g.emir): hafta AYNI tohumla yeniden oynanır; ekranda görülen dakikalar değişmez, sonrası karara göre oynanır ---------- */
export const TEMPOLAR = { savunma: { ad: 'Geri çekil', kat: [M2.SAYI2.planSavKendi, M2.SAYI2.planSavRakip] }, dengeli: { ad: 'Planda kal', kat: [1, 1] }, hucum: { ad: 'Yüklen', kat: [M2.SAYI2.planHucumKendi, M2.SAYI2.planHucumRakip] } };
const macAni = c => (c.t < 0 ? { yari: 1, sn: 0 } : c.t < c.b1 - 1 ? { yari: 1, sn: (c.t + 1) * 60 } : { yari: 2, sn: (c.t - c.b1 + 1) * 60 }); /* görülen dakikanın sonu */
let sonDene = null;
export const mudahale = {
  durum() {
    const c = S.canli; if (!c || c.bitti) return null; const b = c.ev === 0 ? 0 : 1, y = DI.dizilisBul(kod(S.takt.diz)).yuvalar, kul = new Set(), pen = new Set(); let hak = 5;
    const saha = bizXI().map((s, i) => ({ ...s, i, sari: 0, yok: '' })); saha.forEach(s => s.p && kul.add(s.p.id));
    for (const o of c.ol) { if (o.t > c.t || o.s !== b) continue; const s = saha.find(x => x.p && x.p.id === (o.tip === 'degisiklik' ? o.cikanId : o.id));
      if (o.tip === 'sari' && s) s.sari = 1; else if (o.tip === 'kirmizi' && s) s.yok = 'atıldı'; else if (o.tip === 'sakat' && s) s.yok = 'sakatlandı';
      else if (o.tip === 'degisiklik') { hak--; kul.add(o.id); if (!['sakat', 'devre arasi'].includes(o.neden) && o.t !== c.b1) pen.add(o.t); if (s) { const p = OYUNCU.get(o.id); Object.assign(s, { p, k: uyumK(p, y[s.i]), sari: 0, yok: '', yeni: 1 }); } } }
    return { tempo: c.emirler.filter(e => TEMPOLAR[e.eylem]).pop()?.eylem || 'dengeli', oto: c.emirler.filter(e => e.eylem === 'otomatik').pop()?.ac !== false, hak, pencere: Math.max(0, 3 - pen.size), saha, dk: c.t < 0 ? 'Maç başı' : c.t === c.b1 - 1 ? 'Devre arası' : c.dak[c.t],
      yedek: i => K[0].kadro.filter(p => oynar(p) && !kul.has(p.id) && (p.mevki === 'KL') === (saha[i].slot === 'KL')).map(p => ({ p, slot: saha[i].slot, k: uyumK(p, y[i]) })).sort((x, z) => anlik(z.p) * z.k - anlik(x.p) * x.k) };
  },
  dene(k) { /* sonucu uygulamadan hesaplar; etki motorun kendi sayısıdır */
    const c = S.canli; if (!c || c.bitti) return { oldu: false, neden: 'maç bitti' };
    const e = { no: c.emirler.length, ...macAni(c), ...k }, l = [...c.emirler, e], b = haftaOyna(l), y = canliYap(b), gor = x => JSON.stringify(x.ol.filter(o => o.t <= c.t)), r = b.m2.emir?.[c.ev === 0 ? 'ev' : 'dep'].rapor.find(x => x.no === e.no);
    if (gor(c) !== gor(y)) { console.error('canlı karar geçmişi değiştirdi', k); return { oldu: false, neden: 'karar işlenemedi' }; }
    sonDene = { an: JSON.stringify([k, c.t, c.emirler.length]), l, b, y, r: r || { oldu: false, neden: 'maç bitti' } }; return sonDene.r;
  },
  uygula(k) {
    const c = S.canli, r = sonDene?.an === JSON.stringify([k, c?.t, c?.emirler?.length]) ? sonDene.r : this.dene(k); if (!r.oldu) return r;
    const { t, hiz } = c; bekleyen = sonDene.b; Object.assign(c, sonDene.y, { t, hiz, emirler: sonDene.l }); sonDene = null; kaydet(); return r;
  },
};
export function macaCik(sessiz) { if (!siradaki() || S.asama !== 'hazirlik') return; macaGir(); S.asama = 'canli'; S.mesajlar = S.mesajlar.filter(x => !x.id.startsWith('krr-')); /* cevapsız soru maçla birlikte düşer */ kaydet(); if (sessiz !== true) UI.odaAc('mac', true); basla(); }
/* MAÇ SÜRESİ (kullanıcı 16 Ara 2026: "ayarlanabilir 3/5/10/90 dk, varsayılan 5"). 90 dakika + uzatmalar seçilen gerçek sürede oynanır; hız düğmesi bunu böler.
   Eskiden dakika başına sabit 420 ms idi (90 dk ≈ 40 sn). ?macsure=x yalnız ölçüm içindir (kesirli olabilir). TEK KAPI: saat ve 2B saha süreyi buradan okur. */
export const MAC_SURE = [3, 5, 10, 90];
export function macSure() { const q = parseFloat(new URLSearchParams(location.search).get('macsure')); return q > 0 ? q : MAC_SURE.includes(S.macSure) ? S.macSure : 5; }
export const dakikaMs = (c = S.canli) => Math.max(40, Math.round(macSure() * 60000 / Math.max(1, c?.dak?.length || 95) / (c?.hiz || 1)));
/* 2B SAHA İZİ (16 Ara): js/hareket2.js motorun olay günlüğünden 22 oyuncu + top türetir. Kurulum ağır (maç başına ~0,4-1,2 sn), bir kez yapılır;
   maç içi karar maçı yeniden oynatınca (bekleyen değişir) yeniden kurulur. Yalnız görünüş, kayda girmez. */
let izB = null, HR2 = null;
export async function sahaIz(hz = 4) { const b = bekleyen; if (!b?.m2) return null; if (izB?.b === b) return izB; HR2 ||= await al('hareket2'); if (bekleyen !== b) return null; if (izB?.b !== b) izB = { b, h: HR2.hareketKur(b.m2, { hz }), m2: b.m2 }; return izB; }
export const sahaIzBayat = () => !!bekleyen && izB?.b !== bekleyen;
export function basla() { clearInterval(saat); const c = S.canli; if (!c || c.bitti) return; if (UI.duvar?.()) { saat = setInterval(UI.duvarAdim, 250); return; } /* gerçek saatli maç: macsaati.js */ saat = setInterval(adim, dakikaMs(c)); }
export function adim(zor) {
  const c = S.canli; if (!c || c.bitti) { clearInterval(saat); return; } if (UI.perde && zor !== true) return;
  if (c.t >= c.dak.length - 1) { bitir(); return; } c.t++;
  const yeni = c.ol.filter(o => o.t === c.t); UI.adim(yeni); const g = yeni.find(o => o.tip === 'gol'); if (g) UI.gol(g, c); if (c.t % 6 === 0) kaydet();
}
export function sonucaAtla() { const c = S.canli; if (!c || c.bitti) return; clearInterval(saat); bitir(); }
export function bitir() {
  const c = S.canli; if (!c || c.bitti) return; clearInterval(saat); c.t = c.dak.length - 1; c.bitti = true; haritaYaz(c);
  S.onceki = { h: S.hafta + 1, o: Object.fromEntries(K[0].kadro.map(p => [p.id, dokum(p)]).map(([id, d]) => [id, ['anlik', 'taban', 'form', 'moral', 'ek', 'kond', 'kes'].map(a => Math.round(d[a] * 10) / 10)])) };
  if (bekleyen.kupa) { const b = bekleyen; bekleyen = null; kupaSonucYaz(b.kupa); kupaIlerle(); if (!kupaAktif()) { sezonBitir(); DT.degerleriTasi(lig, true); } ligKirli = true; S.asama = 'bitti'; gorunumKur(); mesajKur(); kaydet(); UI.bitti(); return; }
  const { G, h } = bekleyen; bekleyen = null; lig = G; GK.birimAyarla((kur.ekonomi || {}).birim); GK.kutuyaEkle(lig, GK.iletileriUret(h, BEN, lig)); kulupleriKur(); GK.kutuyaEkle(lig, HO.ayIletileri(lig, kur, KB.haftaTarihi).map(ayinYaz));
  degerleriIsle(); if (lig.oynananHafta >= lig.fikstur.length) { kupaKur(); kupaIlerle(); if (!kupaAktif()) { sezonBitir(); DT.degerleriTasi(lig, true); } }
  ligKirli = true; S.asama = 'bitti'; gorunumKur(); mesajKur(); kaydet(); UI.bitti();
}
export function sonrakiHafta() { if (S.asama !== 'bitti') return; S.hafta++; S.canli = null; if (S.dinlen && S.asama === 'bitti') { if (JSON.stringify(S.elle) === S.dinlen.sonra) S.elle = S.dinlen.once; S.dinlen = null; } /* dinlenme tek maçlık: 11'i sen değiştirmediysen eski haline döner */ S.asama = S.hafta > HAFTA_SAYI && !kupaTuru()?.ben ? 'sezonsonu' : 'hazirlik'; pencereIsle(); if (ligKirli) kadroDegisti(); else kaydet(); UI.hafta(); }
/* sezon sonu: gelişim, sıralama ödülü ve özet mektupları. Zincir asıl oyunla aynı kapıdan (js/sezon-zinciri.js) */
const isr = v => (v > 0 ? '+' : '−') + Math.abs(v);
function sezonBitir() {
  const z = SZ.sezonuKapat(lig, kur), y = z.tablo.findIndex(r => r.id === BEN), b = z.tablo[y], o = z.gelir && !z.gelir.atlandi && (z.gelir.dagitim || []).find(x => x.takim === BEN), L = [];
  L.push({ tur: 'yonetim', gonderen: 'Yönetim kurulu', onem: 1, hafta: lig.oynananHafta, baslik: `Sezonu ${y + 1}. sırada bitirdik`, metin: `${b.P} puan, ${b.G} galibiyet, ${b.B} beraberlik, ${b.M} mağlubiyet. ${BE.sezonHedefCumlesi(lig, BEN, kur)}${o ? ` Sıralama ödülü ${EK.paraYaz(o.gelir, kur.ekonomi)}${o.gider > 0 ? `, tesis ve altyapı gideri ${EK.paraYaz(o.gider, kur.ekonomi)}` : ''}; kasada ${EK.paraYaz(o.kasa, kur.ekonomi)} var.` : ''}${(() => { const f = taraftarOzet(); return f && f.sezonForma > 0 ? ` Forma satışından bu sezon ${EK.paraYaz(f.sezonForma, kur.ekonomi)} geldi; taraftar ilgisi ${Math.round(f.v)}/100, ligde ${f.sira}. sırada.` : ''; })()}` });
  const g = (z.gelisim?.satirlar || []).filter(x => x.takim === BEN).map(x => ({ ...x, f: x.yeniReyting - x.eskiReyting })).filter(x => x.f), art = g.filter(x => x.f > 0).sort((p, q) => q.f - p.f), dus = g.filter(x => x.f < 0).sort((p, q) => p.f - q.f), ya = l => l.slice(0, 4).map(x => `${x.ad} ${x.eskiReyting} → ${x.yeniReyting}`).join(', ') + (l.length > 4 ? ` ve ${l.length - 4} oyuncu daha` : '');
  if (g.length) L.push({ tur: 'gelisim', gonderen: 'Teknik ekip', onem: 2, hafta: lig.oynananHafta, baslik: `Gelişim raporu: ${art.length} yükseldi, ${dus.length} düştü`, metin: [art.length && `Yükselenler: ${ya(art)}.`, dus.length && `Düşenler: ${ya(dus)}.`].filter(Boolean).join(' ') });
  GK.kutuyaEkle(lig, L);
}
let acilan = false;
export async function yeniSezon() {
  if (S.asama !== 'sezonsonu' || acilan) return;
  if (kupaAktif()) { kupaIlerle(); const tr = kupaTuru(); if (tr && tr.ben) { S.hafta = HAFTA_SAYI + 1 + tr.i; S.asama = 'hazirlik'; ligKirli = true; gorunumKur(); mesajKur(); kaydet(); UI.hafta(); return; } sezonBitir(); DT.degerleriTasi(lig, true); }   /* sigorta: kupa yarımken sezon açılmaz; sezon kapanışı (gelişim, ödül) atlanmasın */
  acilan = true;
  try {
    const h = await havuzHazir(false); GE.giydir(h.oyuncular, lig, kur); /* havuzdaki oyuncular da geçen sezonlar kadar yaşlanmış olmalı */
    SZ.yeniSezonuAc(lig, kur, { havuz: h }); DT.degerleriTasi(lig, false); hedefYaz(); Object.assign(S, { sezonNo: S.sezonNo + 1, hafta: 1, asama: 'hazirlik', canli: null }); pencereIsle(); ligKirli = true; gorunumKur(); mesajKur(); kaydet(); UI.hafta();
  } catch (e) { console.error('yeni sezon:', e); UI.kayitHatasi?.(e); } finally { acilan = false; }
}

/* ---------- ekranın çağırmadığı eski adlar (aynı adları dışa vermek için) ---------- */
const yok = ad => () => { throw new Error(`${ad}: köprüde yok`); };
export const macUret = yok('macUret'), tabloIsle = yok('tabloIsle'), fikstur = yok('fikstur'), basinMesaji = yok('basinMesaji'), formaIsteyen = () => {};
export function ikiRenk(ev, dep) { const a = parlak(ev); let b = parlak(dep); if (renkFark(a, b) < 120) b = renkFark(a, '#e9eef6') >= 120 ? '#e9eef6' : '#ff6b6b'; return [a, b]; }
export function etkiUygula(e) { const [tur, i] = String(e || '').split(':'); if (tur !== 'karar') return ''; const r = KR.kararVer(lig, Number(i), donenler()); if (!r) return ''; ligKirli = true; hz = { an: '' }; gorunumKur(); mesajKur(); return r.ozet; }
export const _ic = { KR, SD, HP, AN, OS, stilleriYaz, lig: () => lig, kur, L, UY, SI, MO, KO, CE, DI, BE, haftaOyna, canliYap, hazir, onbirYaz, DAMGA }; /* yalnız ölçüm için */

/* ---------- açılış: kayıt varsa oradan, yoksa dünya kurulur ---------- */
const P = new URLSearchParams(location.search); if (P.has('sifirla')) { localStorage.removeItem(KAYIT); localStorage.removeItem(DURUM); }
{
  let d = null; try { const l = JSON.parse(localStorage.getItem(KAYIT)); if (l && Array.isArray(l.takimlar) && l.takimlar[0]?.id === BEN && l.fikstur?.length) { lig = l; d = JSON.parse(localStorage.getItem(DURUM)); if (d && d.no !== lig.kurulus) d = null; } } catch (e) { console.error('kayıt okunamadı:', e); lig = null; }
  const gecti = lig ? (gercegeGecir() || gercegeDon(d?.takim?.kulup)) : false, tazelendi = lig ? formaTazele() : false;
  if (!lig) { const ham = localStorage.getItem(KAYIT); if (ham) try { localStorage.setItem('dl7-lig-bozuk', ham); } catch { /* yer yok */ } } /* okunamayan kayıt silinmez, kenara konur */
  let yeniT = null; if (!lig) try { yeniT = JSON.parse(localStorage.getItem('dl7-yeni')); } catch { /* yok */ } /* yeni kariyer: önceki takımın adı ve renkleri kurma ekranında hazır gelir */
  let onceki = null; if (!lig && !yeniT && !P.has('sifirla')) try { const e = JSON.parse(localStorage.getItem('dl-tasarim7-v1')); if (e?.takimKuruldu && e.takim?.ad) onceki = e.takim; } catch { /* yok */ } /* ilk taslakta kurulan takımın adı, renkleri ve arması sürer */
  if (!lig) { await ligiKur(); lig.kurulus = Date.now(); ligKirli = true; }
  kur.sezon = lig.sezon;
  S = bosS(); if (d) { S.takt = { ...S.takt, ...d.takt }; S.elle = d.elle; S.hiz = d.hiz || 1; S.macSure = d.macSure || null; S.karsilandi = !!d.karsilandi; S.gorunum = d.gorunum || null; S.skorGizli = !!d.skorGizli; S.dinlen = d.dinlen || null; S.imzaSay = d.imzaSay || null; S.harita = d.harita || null; S.soylenti = d.soylenti || null; S.sezonNo = d.sezonNo || 0; S.takim = d.takim || undefined; S.takimKuruldu = d.takimKuruldu; S.sonOynama = d.z || 0; S.onceki = d.onceki || null; } else if (yeniT) { S.takim = yeniT; } else if (onceki) { S.takim = onceki; S.takimKuruldu = true; }
  S.tohum = lig.kurulus; const oy = Number(lig.oynananHafta) || 0;
  if (d && d.asama === 'bitti' && d.hafta === oy && oy) { S.hafta = oy; S.asama = 'bitti'; }
  else if (d && oy >= lig.fikstur.length && d.hafta > oy && lig.kupa && lig.kupa.sezon === lig.sezon) { S.hafta = d.hafta; S.asama = d.asama === 'bitti' ? 'bitti' : kupaTuru()?.ben ? 'hazirlik' : 'sezonsonu'; }   /* KUPA evresi (16 Ara, ölçümle bulundu): hafta lig kaydından türetilince 35 > 34 'sezonsonu' sanılıyor, kupa maçı kayboluyordu; kupada kayıtlı hafta ve aşama geçerli (canlı maç aşağıda aynı tohumla geri gelir) */
  else { S.hafta = oy + 1; S.asama = S.hafta > lig.fikstur.length ? 'sezonsonu' : 'hazirlik'; }
  gorunumKur(); mesajKur(d && d.mesaj ? new Set(d.mesaj) : null);
  if (d && d.asama === 'canli' && S.asama === 'hazirlik' && d.hafta === S.hafta) { macaGir(Array.isArray(d.emir) ? d.emir : []); S.canli.t = Math.min(d.t ?? -1, S.canli.dak.length - 2); S.asama = 'canli'; } /* aynı tohum: maç aynen geri gelir, kaldığı dakikadan sürer */
  else { pencereIsle(); if (ligKirli) { gorunumKur(); mesajKur(); } }
  if (gecti || tazelendi) kaydet(); /* gerçek kulüplere geçiş ve forma tazeleme hemen kayda yazılır */
}
export async function sinama() { const r = await import('./olcum/kopru-sinama.js').catch(() => null); if (r) r.kos(); }
/* 22 Ara 2026 (kullanıcı: forma ve arma "oyunda işe yaramıyor"): taraftar ilgisi + forma satışı özeti. js/lig.js kasayiIsle her hafta
   t.taraftar ve hareket[].forma yazar; burada yalnız okunur. Taraftar 5-100 arası endeks (kişi sayısı değil). */
export function taraftarOzet() {
  const t = lig.takimlar.find(x => x.id === BEN); if (!t) return null;
  if (!Number.isFinite(Number(t.taraftar)) && EK.taraftarHazirla) EK.taraftarHazirla(lig.takimlar, kur.ekonomi);   /* eski kayıt: ilk hafta işlenmeden de görünsün (kasayiIsle de aynı değeri verirdi) */
  if (!Number.isFinite(Number(t.taraftar))) return null;
  const D = lig.kasaDefteri || [], bu = x => (x && (x.hareket || []).find(y => y.takim === BEN)) || {}, sz = lig.sezon || null;
  const son = D.slice(-1)[0], once = D.slice(-2, -1)[0], sezonForma = D.filter(x => (x.sezon || null) === sz).reduce((a, x) => a + (Number(bu(x).forma) || 0), 0);
  const sira = [...lig.takimlar].sort((a, b) => (Number(b.taraftar) || 0) - (Number(a.taraftar) || 0)).findIndex(x => x.id === BEN) + 1;
  const ov = Number(bu(once).taraftar);
  return { v: Number(t.taraftar), fark: Number.isFinite(ov) ? Math.round((Number(t.taraftar) - ov) * 10) / 10 : 0, sira, n: lig.takimlar.length,
    haftaForma: Number(bu(son).forma) || 0, sezonForma: Math.round(sezonForma * 1000) / 1000 };
}
/* 22 Ara 2026 (kullanıcı: "başarıyla açılan armalar"): oyun içi lig şampiyonluğu sayısı; formanın göğsünde armanın üstünde yıldız olur
   (gerçek kulüplerdeki şampiyonluk yıldızı gibi, ama yalnız BU oyunda kazanılan lig). */
export const sampiyonluk = id => (lig.sezonArsivi || []).filter(s => s && s.sampiyon === id).length;
/* 22 Ara 2026: en uzun galibiyet serisi (arma ödülü 'Defne' için). lig.sonuclar düz ya da hafta hafta dizi olabilir; sezon + hafta sırasıyla. */
export function enUzunSeri(id) {
  const L = [], gez = x => { if (Array.isArray(x)) x.forEach(gez); else if (x && typeof x === 'object' && (x.ev === id || x.dep === id) && Number.isFinite(Number(x.evGol)) && Number.isFinite(Number(x.depGol))) L.push(x); };
  gez(lig.sonuclar || []); L.sort((a, b) => (Number(a.sezon) || 0) - (Number(b.sezon) || 0) || (Number(a.hafta) || 0) - (Number(b.hafta) || 0));
  let en = 0, s = 0; for (const m of L) { const g = m.ev === id ? Number(m.evGol) > Number(m.depGol) : Number(m.depGol) > Number(m.evGol); s = g ? s + 1 : 0; if (s > en) en = s; }
  return en;
}
