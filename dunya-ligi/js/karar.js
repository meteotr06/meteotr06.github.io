

import { gucCarpani, moralAcikMi } from './moral.js?v=216523512479917';
import { karakter } from './kisilik.js?v=216523512479917';
import { dkHarita } from './soyunma.js?v=216523512479917';
import { uretec, tohumla } from './simulasyon.js?v=216523512479917';
import { rakiplikleriHesapla, derbiMi } from './rakiplik.js?v=216523512479917';
import { aniYaz, konusmaAnisi, guven } from './hatira.js?v=216523512479917';
import { AYAR as BASIN, toplantiAc, toplantiCevap } from './basin.js?v=216523512479917';



export const CESIT = { kural: 2, kisiKod: 2, istekAra: 3, istekPay: 0.25 };
 
const YENI_TUR = new Set(['derbi', 'derbiSonra', 'dolu', 'donusSans', 'gencSans', 'gencYuk', 'ikinciMac', 'kaptanSoz', 'kaptanYedek', 'kaptanYeni', 'rakipDip', 'revir', 'sabir']);


const toplantiVar = lig => !!lig.kurulus;
export const SIKLIK = { kapali: 0, az: 0.2, normal: 0.55 };    
const YUK = 14, DUS = 7, yv = x => Math.round(x * 100) / 100;

 
export function durumOku(lig, ek) {
  const ben = (lig.takimlar || []).find(t => t && t.id === 'ben'); if (!ben) return null;
  const h = Number(lig.oynananHafta) || 0, def = (lig.kondisyonDefteri || {}).oyuncu || {};
  const mac = (lig.sonuclar || []).filter(m => m.ev === 'ben' || m.dep === 'ben').sort((a, b) => a.hafta - b.hafta).map(m => {
    const e = m.ev === 'ben', a = e ? m.evGol : m.depGol, y = e ? m.depGol : m.evGol;
    return { m, e, a, y, s: a > y ? 'G' : a < y ? 'M' : 'B', r: e ? m.dep : m.ev, dk: dkHarita(m, e ? 'ev' : 'dep') };
  });
  const seri = f => { let n = 0; for (let i = mac.length - 1; i >= 0 && f(mac[i]); i--) n++; return n; }, ad = id => ((lig.takimlar || []).find(t => t.id === id) || {}).ad || '';
  const puan = new Map((lig.takimlar || []).map(t => [t.id, { p: 0, av: 0, ag: 0 }]));
  for (const m of lig.sonuclar || []) {
    const a = puan.get(m.ev), b = puan.get(m.dep); if (!a || !b) continue;
    a.p += m.evGol > m.depGol ? 3 : m.evGol === m.depGol ? 1 : 0; b.p += m.depGol > m.evGol ? 3 : m.evGol === m.depGol ? 1 : 0;
    a.av += m.evGol - m.depGol; b.av += m.depGol - m.evGol; a.ag += m.evGol; b.ag += m.depGol;
  }
  const tab = [...puan].sort((x, y) => y[1].p - x[1].p || y[1].av - x[1].av || y[1].ag - x[1].ag).map(x => x[0]), sira = id => tab.indexOf(id) + 1;
  const hf = (lig.fikstur || [])[h], gel = (Array.isArray(hf) ? hf : (hf && hf.maclar) || []).find(m => m && (m.ev === 'ben' || m.dep === 'ben')), rid = gel ? (gel.ev === 'ben' ? gel.dep : gel.ev) : null;
  const gol = {}, kir = [], kac = [], son = mac[mac.length - 1] || null;
  for (const x of mac) for (const o of x.m.olaylar || []) {
    if (o.takim !== 'ben' || !o.oyuncuId) continue;
    if (o.tur === 'gol') gol[o.oyuncuId] = (gol[o.oyuncuId] || 0) + 1;
    if (x === son && o.tur === 'kirmizi') kir.push(o.oyuncuId);
    if (x === son && o.tur === 'firsat' && o.cins === 'penalti') kac.push(o.oyuncuId);
  }
  const K = (ben.kadro || []).filter(Boolean).map(o => {
    const d = def[o.id] || {};
    return { id: o.id, ad: o.ad, mevki: o.mevki, yas: Number(o.yas) || 26, guc: Number(o.reyting) || 0, kond: Number.isFinite(Number(d.kondisyon)) ? Number(d.kondisyon) : 100, sakat: Number(d.kalanHafta) > 0, k: karakter(o),
      gol: gol[o.id] || 0, son3: mac.slice(-3).filter(x => x.dk[o.id] > 0).length, sonDk: son ? son.dk[o.id] || 0 : 0, kacti: mac.length >= 2 && !(mac[mac.length - 1].dk[o.id] > 0) && !(mac[mac.length - 2].dk[o.id] > 0) };
  });
  const kd = (lig.kasaDefteri || []).slice(-1)[0], hr = kd && (kd.hareket || []).find(x => x.takim === 'ben');
   
  let drb = false, sonDrb = false; try { const R = rid || son ? rakiplikleriHesapla(lig) : null; drb = !!rid && derbiMi(lig, 'ben', rid, R); sonDrb = !!son && derbiMi(lig, 'ben', son.r, R); } catch {   }
  const bn = puan.get('ben') || { p: 0 }, us = h && sira('ben') > 1 ? tab[sira('ben') - 2] : null, ilk = rid ? mac.filter(x => x.r === rid).pop() : null;
  const kpt = lig.soyunma && lig.soyunma.sezon === (lig.sezon || null) ? lig.soyunma.kaptan || null : null;
  return { puanFark: us ? { ust: puan.get(us).p - bn.p, ad: ad(us) } : null, ilkMac: ilk ? { a: ilk.a, y: ilk.y, s: ilk.s } : null,
    yeniler: (ben.kadro || []).filter(o => o && Number(o.katildigiHafta) > h - 6 && (o.katildigiSezon || null) === (lig.sezon || null)).map(o => o.id), derbi: drb, sonDerbi: sonDrb, kaptan: kpt, h, kalan: (lig.fikstur || []).length - h, N: tab.length, K, kasa: Number(ben.kasa) || 0, gider: Math.max(.2, Number(hr && hr.gider) || .5), son, sonRakip: son ? ad(son.r) : '',
    galSeri: seri(x => x.s === 'G'), yenSeri: seri(x => x.s === 'M'), galsiz: seri(x => x.s !== 'G'), gyeme: seri(x => !x.y), golsuz: seri(x => !x.a), sira: h ? sira('ben') : 0, rakip: rid ? ad(rid) : '', rs: rid && h ? sira(rid) : 0, ev: !!(gel && gel.ev === 'ben'),
    kondOrt: K.length ? K.reduce((t, o) => t + o.kond, 0) / K.length : 100, kir, kac, donen: [], ...(ek || {}) };
}
const bul = (K, f, s) => K.filter(f).sort((a, b) => s(b) - s(a) || (a.id < b.id ? -1 : 1))[0], sag = o => !o.sakat;

 
const T = (kod, tur, kos, baslik, metin, a, b, ek) => ({ kod, tur, kos, baslik, metin, sec: [a, b], ...(ek || {}) });
const C = (ad, ...e) => ({ ad, e });
const KEZ = d => (d.kez > 1 ? ` Bu sezon ${d.kez}. kez geliyor.` : '');
export const KARARLAR = [
   
  T('hedef', 'basin', d => d.h === 2, () => 'Sezon hedefi', () => 'İki hafta oynandı. Gazeteciler bu takımın nereye oynayacağını soruyor.',
    C('Yukarıya oynuyoruz', ['moral', 'hirs+', 6, 3], ['moral', 'hirs-', -3, 3]), C('Adım adım gideceğiz', ['moral', 'prof+', 4, 3], ['moral', 'mizac+', 2, 2])),
  T('galseri', 'basin', d => d.galSeri >= 3, d => `${d.galSeri} maçtır kazanıyorsunuz`, d => `Son galibiyet ${d.sonRakip} karşısında geldi. Gazeteciler serinin nereye varacağını merak ediyor.`,
    C('Daha da iyisini yapacağız', ['bahis', { iyi: [['moral', 'hepsi', 4, 2]], kotu: [['moral', 'hepsi', -4, 2]] }]), C('Maç maç bakıyoruz', ['moral', 'prof+', 4, 2], ['moral', 'hirs+', 1, 2])),
  T('galsiz', 'basin', d => d.galsiz >= 3, d => `${d.galsiz} maçtır galibiyet yok`, d => `Son maç ${d.son.a}-${d.son.y} bitti. Basın bu gidişin sorumlusunu soruyor.`,
    C('Sorumluluk benim', ['moral', 'mizac+', 5, 2], ['moral', 'sadik+', 3, 2], ['moral', 'hirs+', -1, 2]), C('Oyuncular daha fazlasını vermeli', ['moral', 'prof+', 5, 2], ['moral', 'hirs+', 4, 2], ['moral', 'mizac+', -6, 2])),
  T('agir', 'basin', d => d.son && d.son.y - d.son.a >= 3, d => `${d.son.a}-${d.son.y} yenilgi`, d => `${d.sonRakip} karşısındaki ağır yenilgi konuşuluyor. Gazeteciler oyuncularına ne söylediğini soruyor.`,
    C('Unuttuk, önümüze bakıyoruz', ['moral', 'hepsi', 2, 1], ['moral', 'mizac+', 3, 2]), C('Bu skorun hesabını soracağım', ['moral', 'hirs+', 6, 2], ['moral', 'prof+', 3, 2], ['moral', 'mizac+', -5, 2]), { once: 1 }),
  T('fark', 'basin', d => d.son && d.son.a - d.son.y >= 3, d => `${d.son.a}-${d.son.y} galibiyet`, d => `${d.sonRakip} karşısında farklı kazandınız. Takıma izin verip vermeyeceğin soruluyor.`,
    C('İki gün izin verdim', ['kond', 'hepsi', 2], ['moral', 'prof+', -3, 2]), C('Rehavete yer yok', ['moral', 'hirs+', 4, 3], ['moral', 'hirs-', -2, 2])),
  T('lider', 'basin', d => d.h >= 5 && d.sira === 1, () => 'Zirvedesiniz', d => `${d.h} hafta sonunda lidersiniz. Basın şampiyonluk sözü duymak istiyor.`,
    C('Bu yarışı biz bitireceğiz', ['moral', 'hirs+', 6, 3], ['moral', 'mizac+', -3, 3]), C('Önümüzde çok maç var', ['moral', 'mizac+', 3, 3], ['moral', 'prof+', 2, 3])),
  T('alt', 'basin', d => d.h >= 6 && d.sira >= d.N - 3, d => `Puan durumunda ${d.sira}. sıradasınız`, () => 'Takım ligin alt sıralarında. Gazeteciler çıkış planını soruyor.',
    C('Söz veriyorum, düzelecek', ['bahis', { iyi: [['moral', 'hepsi', 5, 3]], kotu: [['moral', 'hepsi', -4, 2]] }]), C('Zamana ihtiyacımız var', ['moral', 'sadik+', 4, 3], ['moral', 'mizac+', 2, 2], ['moral', 'hirs+', -3, 2])),
  T('zor', 'basin', d => d.h >= 4 && d.rs >= 1 && d.rs <= 3 && d.sira - d.rs >= 3, d => `Sırada ${d.rakip} var`, d => `Ligin ${d.rs}. sırasındaki ${d.rakip} ile oynayacaksınız. Maçın favorisi soruluyor.`,
    C('Onlardan çekinmiyoruz', ['moral', 'hirs+', 3, 1], ['bahis', { iyi: [['moral', 'hepsi', 5, 2]], kotu: [['moral', 'hepsi', -4, 2]] }]), C('Favori onlar', ['moral', 'hepsi', 3, 1], ['moral', 'hirs+', -2, 1])),
  T('kolay', 'basin', d => d.h >= 4 && d.rs >= d.N - 2 && d.rs - d.sira >= 5, d => `${d.rakip} maçı öncesi`, d => `Rakip ligin ${d.rs}. sırasında. Basın bu maçı kolay görüyor.`,
    C('Kazanıp geçeceğiz', ['bahis', { iyi: [['moral', 'hepsi', 3, 2]], kotu: [['moral', 'hepsi', -5, 2]] }]), C('Kolay maç yoktur', ['moral', 'prof+', 4, 2], ['moral', 'hirs-', -2, 1])),
  T('yari', 'basin', d => d.h === 17, () => 'İlk yarının karnesi', d => `Ligin yarısı bitti, ${d.sira}. sıradasınız. İkinci yarıda ne değişeceği soruluyor.`,
    C('Daha çok isteyeceğiz', ['moral', 'hirs+', 5, 3], ['moral', 'prof+', 2, 2], ['moral', 'mizac+', -3, 2]), C('Aynı yolda devam', ['moral', 'sadik+', 4, 3], ['moral', 'mizac+', 3, 2], ['moral', 'hirs+', -1, 2]), { once: 1 }),
  T('golcu', 'basin', d => !!(d.o = bul(d.K, o => o.gol >= 6 && sag(o), o => o.gol)), d => `${d.o.ad} durmuyor`, d => `${d.o.gol} gole ulaştı. Takımın onun etrafında kurulup kurulmayacağı soruluyor.`,
    C('Takım ona çalışacak', ['moral', 'o', 10, 3], ['moral', 'hirs+', -3, 2]), C('Önce takım', ['moral', 'prof+', 4, 2], ['moral', 'o', -4, 2])),
  T('kale', 'basin', d => d.gyeme >= 3 && !!(d.o = bul(d.K, o => o.mevki === 'KL' && o.son3 >= 2, o => o.son3)), d => `${d.gyeme} maçtır gol yemediniz`, d => `Kalede ${d.o.ad} var. Basın övgüyü kime yazacağını soruyor.`,
    C('Kalecimiz maç kazandırıyor', ['moral', 'o', 10, 3], ['moral', 'hirs+', -2, 2]), C('Bütün takım savunuyor', ['moral', 'STP', 3, 2], ['moral', 'o', -3, 2])),
  T('golsuz', 'basin', d => d.golsuz >= 2, d => `${d.golsuz} maçtır gol yok`, d => `Takım son ${d.golsuz} maçta gol atamadı. Forvetler tartışılıyor.`,
    C('Forvetlerime güveniyorum', ['moral', 'SNT', 7, 2], ['moral', 'prof+', -2, 2]), C('Golü herkes düşünecek', ['moral', 'OS', 3, 2], ['moral', 'hirs+', 3, 2], ['moral', 'SNT', -4, 2])),
  T('kirmizi', 'basin', d => !!(d.o = d.K.find(o => o.id === d.kir[0])), d => `${d.o.ad} kırmızı kart gördü`, d => `${d.sonRakip} maçındaki kart konuşuluyor. Oyuncuna arka çıkıp çıkmayacağın soruluyor.`,
    C('Oyuncumun arkasındayım', ['moral', 'o', 9, 3], ['moral', 'sadik+', 2, 2], ['moral', 'prof+', -3, 2]), C('Takımı zor durumda bıraktı', ['moral', 'prof+', 5, 2], ['moral', 'o', -8, 3]), { once: 1 }),
  T('genc', 'basin', d => !!(d.o = bul(d.K, o => o.yas <= 21 && o.sonDk >= 60, o => o.guc)), d => `${d.o.ad} konuşuluyor`, d => `${d.o.yas} yaşında ve son maçta ${Math.round(d.o.sonDk)} dakika oynadı. Gazeteciler onun için ne düşündüğünü soruyor.`,
    C('Geleceğimiz o', ['moral', 'o', 10, 3], ['moral', 'tecrube', -2, 2]), C('Daha çok çalışması lazım', ['moral', 'tecrube', 3, 2], ['moral', 'o', -5, 2])),
   
  T('zemin', 'yonetim', d => d.h >= 6 && d.kasa > d.gider * 3, () => 'Antrenman sahası bozuldu', () => 'Saha görevlisi zeminin yenilenmesini öneriyor. Bozuk zemin oyuncuları daha çok yorar.',
    C('Hemen yenileyin', ['kasa', -.6], ['kond', 'hepsi', 4]), C('Sezon sonunu beklesin', ['kond', 'hepsi', -2], ['zincir', 'zemin2', 4])),
  T('zemin2', 'yonetim', () => true, () => 'Zemin daha da kötü', () => 'Haftalar önce ertelediğin saha artık çalışmayı bozuyor. Onarım eskisinden pahalı.',
    C('Yenileyin', ['kasa', -1], ['kond', 'hepsi', 5]), C('Başka sahada çalışırız', ['kond', 'hepsi', -2], ['moral', 'prof+', -4, 2]), { zincir: true }),
  T('reklam', 'yonetim', d => d.h >= 3, () => 'Reklam çekimi', () => 'Bir firma oyuncularla iki günlük çekim istiyor. Takım o günlerde çalışamaz.',
    C('Kabul', ['kasa', .7], ['kond', 'xi', -4], ['moral', 'prof+', -3, 1]), C('Antrenman daha önemli', ['moral', 'prof+', 4, 2], ['kond', 'xi', 2])),
  T('ozelmac', 'yonetim', d => d.h >= 4 && d.kondOrt >= 80, () => 'Özel maç daveti', () => 'Hafta içi özel maç teklifi geldi. Yedekler oynar, kulüp para kazanır.',
    C('Oynayalım', ['kasa', .5], ['moral', 'yedek', 6, 3], ['kond', 'hepsi', -4]), C('Dinlenmeyi seçiyorum', ['kond', 'hepsi', 3], ['moral', 'yedek', -2, 1])),
  T('kamp', 'yonetim', d => d.h >= 3 && d.kondOrt < 86 && d.kasa > d.gider * 2, () => 'Hafta içi kamp', d => `Kadronun ortalama kondisyonu %${Math.round(d.kondOrt)}. Ekibin kamp öneriyor, oyuncular evde kalmak istiyor.`,
    C('Kampa giriyoruz', ['kasa', -.3], ['kond', 'hepsi', 6], ['moral', 'hepsi', -2, 1]), C('Evlerinde dinlensinler', ['moral', 'hepsi', 3, 2], ['kond', 'hepsi', 1])),
  T('prim', 'yonetim', d => d.galSeri >= 2 && d.kasa > d.gider * 3, () => 'Oyuncular prim bekliyor', d => `Arka arkaya ${d.galSeri} galibiyet geldi. Takım ödül soruyor.`,
    C('Primi ödeyin', ['kasa', -.6], ['moral', 'hepsi', 4, 3]), C('Sezon sonunda konuşuruz', ['moral', 'hirs+', -4, 2], ['moral', 'sadik+', 2, 2])),
  T('bilet', 'taraftar', d => d.h >= 3 && d.kalan >= 6, () => 'Bilet fiyatı', () => 'Yönetim bilet fiyatını sana bıraktı. Ucuz bilet tribünü, pahalı bilet kasayı doldurur.',
    C('İndirim yapalım', ['kasa', -.4], ['moral', 'hepsi', 4, 4]), C('Fiyat artsın', ['kasa', .5], ['moral', 'sadik+', -3, 2], ['zincir', 'tribun', 3])),
  T('tribun', 'taraftar', () => true, () => 'Taraftar fiyattan şikâyetçi', () => 'Haftalar önce bilet fiyatını artırdın. Dernekler fiyatın düşmesini istiyor.',
    C('Eski fiyata dönelim', ['kasa', -.4], ['moral', 'hepsi', 3, 3]), C('Fiyat kalsın', ['moral', 'sadik+', -5, 3]), { zincir: true }),
  T('beslenme', 'saglik', d => d.h >= 5 && d.kasa > d.gider * 2, () => 'Yeni beslenme programı', () => 'Sağlık ekibi yemek düzenini değiştirmek istiyor. Bazı oyuncular alışkanlıklarından vazgeçmek istemiyor.',
    C('Program başlasın', ['kasa', -.2], ['kond', 'hepsi', 4], ['moral', 'prof-', -4, 3]), C('Herkes bildiği gibi yesin', ['moral', 'prof-', 4, 2], ['moral', 'prof+', -2, 2])),
  T('yuk', 'saglik', d => d.kondOrt < 82 && d.h >= 3, () => 'Kadro yoruldu', d => `Ortalama kondisyon %${Math.round(d.kondOrt)}. Kondisyoner bu hafta yükün düşmesini istiyor.`,
    C('Yükü azaltalım', ['kond', 'hepsi', 5], ['moral', 'hirs+', -4, 2]), C('Tempoyu bozmam', ['moral', 'hirs+', 6, 3], ['moral', 'prof+', 4, 3], ['kond', 'hepsi', -1])),
  T('acik', 'taraftar', d => d.h >= 4 && d.sira <= Math.ceil(d.N / 2), () => 'Taraftar antrenmana gelmek istiyor', () => 'Dernekler kapıların bir günlüğüne açılmasını istiyor. O gün çalışma kısa sürer.',
    C('Kapıları açın', ['moral', 'hepsi', 3, 2], ['kond', 'hepsi', -3]), C('Çalışma kapalı kalacak', ['moral', 'prof+', 4, 2], ['kond', 'hepsi', 2])),
  T('tepki', 'taraftar', d => d.yenSeri >= 3, () => 'Tribün tepkili', d => `Üst üste ${d.yenSeri} yenilgi geldi. Taraftar temsilcileri takımla konuşmak istiyor.`,
    C('Takım onlarla buluşsun', ['moral', 'sadik+', 6, 3], ['moral', 'mizac+', -4, 2]), C('Takımı uzak tutarım', ['moral', 'mizac+', 5, 2], ['moral', 'sadik+', -4, 2]), { once: 1 }),
  T('deplasman', 'taraftar', d => d.h >= 2 && !d.ev && !!d.rakip && d.kasa > d.gider * 2, d => `${d.rakip} deplasmanı`, () => 'Taraftar grubu deplasman otobüsleri için destek istiyor.',
    C('Otobüsler bizden', ['kasa', -.2], ['moral', 'hepsi', 4, 1]), C('Bütçe ayıramayız', ['moral', 'sadik+', -3, 1], ['moral', 'prof+', 2, 2])),
   
  T('izin', 'oyuncu', d => !!(d.o = bul(d.K, o => o.kond < 78 && o.son3 >= 2 && sag(o), o => 100 - o.kond)), d => `${d.o.ad} dinlenmek istiyor`, d => `Kondisyonu %${Math.round(d.o.kond)}. Son üç maçın ${d.o.son3 === 3 ? 'hepsinde' : 'ikisinde'} oynadı, iki gün izin istiyor.`,
    C('İzin ver', ['kond', 'o', 14], ['moral', 'prof+', -2, 1]), C('Sana ihtiyacım var', ['moral', 'o', 7, 2], ['moral', 'hirs+', 1, 2], ['kond', 'o', -2])),
  T('forma', 'oyuncu', d => d.h >= 4 && !!(d.o = bul(d.K, o => !o.son3 && sag(o) && o.mevki !== 'KL', o => o.guc)), d => `${d.o.ad} forma istiyor`, () => 'Son üç maçta hiç oynamadı. Seninle konuşmak istiyor.',
    C('Sıradaki maçta oynatırım', ['moral', 'o', 5, 1], ['bahis', { tip: 'oyna', iyi: [['moral', 'o', 8, 3]], kotu: [['moral', 'o', -12, 4], ['moral', 'sadik+', -3, 2]] }]), C('Sıranı bekle', ['moral', 'o', -4, 2], ['moral', 'prof+', 1, 1])),
  T('penalti', 'oyuncu', d => !!(d.o = d.K.find(o => o.id === d.kac[0])), d => `${d.o.ad} penaltı kaçırdı`, d => `${d.sonRakip} maçındaki atışı konuşuluyor. Sıradaki penaltıyı kimin atacağını soruyor.`,
    C('Yine sen atacaksın', ['moral', 'o', 9, 3], ['moral', 'hirs+', -3, 2]), C('Biraz başkası denesin', ['moral', 'SNTd', 4, 2], ['moral', 'o', -5, 2]), { once: 1 }),
  T('abi', 'oyuncu', d => d.h >= 3 && d.K.some(o => o.yas <= 21) && !!(d.o = bul(d.K, o => o.yas >= 32 && sag(o), o => o.k.profesyonellik * 10 + o.yas)), d => `${d.o.ad} gençlere yardım etmek istiyor`, d => `${d.o.yas} yaşında. Antrenmandan sonra genç oyuncularla çalışmayı öneriyor.`,
    C('Harika fikir', ['moral', 'genc', 6, 4], ['moral', 'o', 3, 3], ['kond', 'o', -8]), C('Kendini yorma', ['kond', 'o', 5], ['moral', 'tecrube', 2, 2])),
  T('kaptan', 'oyuncu', d => d.h >= 3 && d.galsiz >= 2 && !!(d.o = bul(d.K, o => o.son3 >= 2, o => o.k.sadakat * 10 + o.yas)), d => `${d.o.ad} toplantı istiyor`, d => `Galibiyetsiz geçen ${d.galsiz} maçtan sonra oyuncular kendi aralarında konuşmak istiyor.`,
    C('Toplantıyı siz yapın', ['moral', 'sadik+', 6, 3], ['moral', 'sadik-', -2, 2]), C('Ben konuşacağım', ['moral', 'prof+', 5, 2], ['moral', 'hirs+', 2, 2], ['moral', 'mizac+', -3, 2])),
  T('yedekler', 'oyuncu', d => d.h >= 5 && d.K.filter(o => !o.son3 && sag(o)).length >= 3, () => 'Yedekler süre istiyor', d => `${d.K.filter(o => !o.son3 && sag(o)).length} oyuncu son üç maçta hiç oynamadı. Hazırlık maçı istiyorlar.`,
    C('Maçı ayarlayın', ['moral', 'yedek', 6, 3], ['kond', 'yedek', -8], ['kasa', -.1]), C('Formayı antrenmanda alın', ['moral', 'hirs+', 3, 2], ['moral', 'yedek', -3, 2])),
  T('donus', 'oyuncu', d => !!(d.o = d.K.find(o => d.donen.includes(o.id) && sag(o))), d => `${d.o.ad} döndü`, () => 'Sakatlığı geçti, hemen oynamak istiyor. Sağlık ekibi bir hafta ek çalışma öneriyor.',
    C('Hazırsan oyna', ['moral', 'o', 9, 3], ['kond', 'o', -4]), C('Bir hafta daha çalış', ['kond', 'o', 12], ['moral', 'o', -4, 2]), { once: 1 }),
   
  T('derbi', 'taraftar', d => d.h >= 3 && d.derbi && !!d.rakip, d => `${d.rakip} ile hesap var`, d => `Bu iki takımın maçları sert geçiyor. Taraftar ${d.ev ? 'maçtan önce antrenmana gelip takımı görmek' : 'takımı otobüste uğurlamak'} istiyor.`,
    C('Taraftarla buluşalım', ['moral', 'hirs+', 7, 1], ['moral', 'sadik+', 5, 1], ['kond', 'hepsi', -2]), C('Kapıları kapatıp çalışalım', ['moral', 'prof+', 6, 1], ['kond', 'hepsi', 2], ['moral', 'sadik+', -3, 1]), { once: 1 }),
  T('derbiSonra', 'basin', d => d.sonDerbi && d.son && d.son.s !== 'B', d => (d.son.s === 'G' ? `${d.sonRakip} yenildi` : `${d.sonRakip} maçı kaybedildi`), d => `Skor ${d.son.a}-${d.son.y}. Gazeteciler rakip için söyleyeceğini bekliyor.`,
    C('Saygılı konuşurum', ['moral', 'mizac+', 5, 2], ['moral', 'prof+', 2, 2]), C('Hak eden konuşur', ['moral', 'hirs+', 6, 2], ['moral', 'mizac+', -3, 2]), { once: 1 }),
  T('ikinciMac', 'personel', d => d.h >= 17 && !!d.ilkMac && d.ilkMac.s === 'M', d => `${d.rakip} ile ikinci maç`, d => `İlk maçı ${d.ilkMac.a}-${d.ilkMac.y} kaybettiniz. Ekibin o maçı takıma izletmek istiyor.`,
    C('İzleyelim, ders alalım', ['moral', 'prof+', 7, 1], ['moral', 'mizac+', -4, 1]), C('Eski defteri kapatın', ['moral', 'mizac+', 5, 1], ['moral', 'prof+', -2, 1]), { once: 1 }),
  T('gencSans', 'oyuncu', d => d.h >= 4 && !!(d.o = bul(d.K, o => o.yas <= 21 && !o.son3 && sag(o) && o.mevki !== 'KL', o => o.guc)), d => `${d.o.ad} şans bekliyor`, d => `${d.o.yas} yaşında, son üç maçta süre almadı. Altyapı hocası oynamaya hazır olduğunu söylüyor.`,
    C('Bu hafta oynatacağım', ['moral', 'o', 6, 1], ['bahis', { tip: 'oyna', iyi: [['moral', 'o', 9, 4], ['moral', 'genc', 3, 2]], kotu: [['moral', 'o', -10, 3]] }]), C('Önce antrenmanda pişsin', ['kond', 'o', 6], ['moral', 'tecrube', 2, 2], ['moral', 'o', -3, 2])),
  T('gencYuk', 'saglik', d => !!(d.o = bul(d.K, o => o.yas <= 20 && o.son3 === 3 && sag(o) && o.kond < 90, o => 100 - o.kond)), d => `${d.o.ad} için yük uyarısı`, d => `${d.o.yas} yaşında, son üç maçın hepsinde oynadı, kondisyonu %${Math.round(d.o.kond)}. Doktor bir ara dinlenmesini istiyor.`,
    C('Doktoru dinliyorum', ['kond', 'o', 12], ['moral', 'o', -4, 2]), C('Formdayken durmaz', ['moral', 'o', 6, 2], ['kond', 'o', -3])),
  T('donusSans', 'saglik', d => !!(d.o = d.K.find(o => d.donen.includes(o.id) && sag(o) && o.kond < 92)), d => `${d.o.ad} için plan`, d => `Sakatlıktan döndü, kondisyonu %${Math.round(d.o.kond)}. Fizyoterapist ayrı çalışmasını öneriyor.`,
    C('Takımla çalışsın', ['moral', 'o', 8, 2], ['kond', 'o', -3]), C('Ayrı program yapsın', ['kond', 'o', 10], ['moral', 'o', -3, 2]), { once: 1 }),
  T('revir', 'saglik', d => d.K.filter(o => o.sakat).length >= 3 && d.kasa > d.gider * 2, d => `Revirde ${d.K.filter(o => o.sakat).length} oyuncu var`, () => 'Sağlık ekibi sakatlıklar için ek cihaz kiralamak istiyor. Kalan oyuncuların yükü de azalır.',
    C('Kiralayın', ['kasa', -.4], ['kond', 'hepsi', 5]), C('Eldekiyle idare edelim', ['moral', 'prof+', 3, 2], ['kond', 'hepsi', -1])),
  T('kaptanYedek', 'kaptan', d => !!d.kaptan && !!(d.o = d.K.find(o => o.id === d.kaptan && o.kacti && sag(o))), d => `Kaptan ${d.o.ad} iki maçtır yok`, () => 'Son iki maçta oynamadı. Soyunma odası kaptanın yerini soruyor.',
    C('Kaptanım o, değişmez', ['moral', 'o', 8, 3], ['moral', 'sadik+', 3, 2], ['moral', 'hirs+', -3, 2]), C('Formayı hak eden giyer', ['moral', 'hirs+', 5, 2], ['moral', 'o', -7, 3]), { once: 1 }),
  T('kaptanYeni', 'kaptan', d => d.h >= 3 && !!d.kaptan && !!(d.o = bul(d.K, o => o.id === d.kaptan && o.son3 >= 2, () => 1)) && d.K.some(o => d.yeniler.includes(o.id)), d => `${d.o.ad} yemek düzenlemek istiyor`, d => `Kaptan, yeni gelen ${d.K.filter(o => d.yeniler.includes(o.id)).length} oyuncu için bir akşam yemeği öneriyor. Ertesi günkü çalışma kısa sürer.`,
    C('Güzel fikir', ['moral', 'hepsi', 3, 3], ['moral', 'o', 3, 2], ['kond', 'hepsi', -2]), C('Çalışma kısalmasın', ['moral', 'prof+', 4, 2], ['kond', 'hepsi', 1], ['moral', 'o', -2, 1])),
  T('kaptanSoz', 'kaptan', d => d.h >= 6 && !!d.kaptan && d.yenSeri >= 2 && !!(d.o = d.K.find(o => o.id === d.kaptan && sag(o))), d => `Kaptan ${d.o.ad} söz almak istiyor`, d => `Üst üste ${d.yenSeri} yenilgiden sonra maç öncesi son konuşmayı kendisi yapmak istiyor.`,
    C('Söz senin', ['moral', 'o', 6, 2], ['moral', 'sadik+', 5, 2], ['moral', 'sadik-', -4, 2]), C('Bu hafta ben konuşacağım', ['moral', 'mizac+', 5, 2], ['moral', 'hirs+', 3, 1], ['moral', 'o', -4, 2])),
  T('dolu', 'taraftar', d => d.ev && d.galSeri >= 2, () => 'Tribün seni istiyor', d => `${d.galSeri} maçtır kazanıyorsunuz. Taraftar maçtan sonra takımın tribüne gelmesini istiyor.`,
    C('Maçtan sonra gideriz', ['moral', 'sadik+', 5, 3], ['kond', 'xi', -2]), C('Dinlenmek daha önemli', ['kond', 'xi', 3], ['moral', 'sadik+', -3, 2])),
  T('sabir', 'taraftar', d => d.ev && d.galsiz >= 3 && d.kasa > d.gider * 2, () => 'Taraftarın sabrı azalıyor', d => `${d.galsiz} maçtır galibiyet yok. Yönetim bu maç için bedava çocuk bileti öneriyor.`,
    C('Tribün dolsun', ['kasa', -.25], ['moral', 'hepsi', 4, 1]), C('Sessiz bir maç daha iyi', ['moral', 'mizac+', 5, 1], ['moral', 'sadik+', -3, 1])),
  T('rakipDip', 'basin', d => d.h >= 8 && d.puanFark && d.puanFark.ust > 0 && d.puanFark.ust <= 3 && d.sira > 1, d => `Bir üst sıra ${d.puanFark.ust} puan ötede`, d => `${d.sira}. sıradasınız, üstünüzdeki takım ${d.puanFark.ad}. Gazeteciler gözünün orada olup olmadığını soruyor.`,
    C('Bu hafta geçeriz', ['bahis', { iyi: [['moral', 'hepsi', 4, 2]], kotu: [['moral', 'hirs+', -5, 2]] }]), C('Tabloya bakmıyorum', ['moral', 'mizac+', 3, 2], ['moral', 'prof+', 2, 2])),
   
  T('huzurSure', 'oyuncu', () => true, d => `${d.o.ad} konuşmak istiyor`, d => `Son ${d.nd.mac} maçın ${d.nd.oyn ? d.nd.oyn + ' tanesinde' : 'hiçbirinde'} ${d.nd.oyn ? 'oynadı' : 'oynamadı'}. ${d.hf} haftadır mutsuz, daha çok süre istiyor.${KEZ(d)}`,
    C('Sıradaki maçta oynatırım', ['moral', 'o', 6, 1], ['bahis', { tip: 'oyna', iyi: [['moral', 'o', 9, 3]], kotu: [['moral', 'o', -12, 4], ['moral', 'sadik+', -3, 2]] }]), C('Sıranı bekle', ['moral', 'o', -4, 2], ['moral', 'prof+', 1, 1]), { zincir: true }),
  T('huzur', 'oyuncu', () => true, d => `${d.o.ad} konuşmak istiyor`, d => (d.nd.kod === 'sonuc' ? `Son ${d.nd.mac} maçta ${d.nd.g ? d.nd.g + ' galibiyet var' : 'galibiyet yok'}. Takımın gidişinden ${d.hf} haftadır mutsuz.` : `Morali ${d.nd.moral}, ${d.hf} haftadır böyle. Seni dinlemek istiyor.`) + KEZ(d),
    C('Sana güveniyorum', ['moral', 'o', 11, 3], ['moral', 'hirs+', -3, 2]), C('Herkese aynı davranırım', ['moral', 'prof+', 4, 2], ['moral', 'o', -4, 2]), { zincir: true }),
  T('ayril', 'oyuncu', () => true, d => `${d.o.ad} ayrılmak istiyor`, d => `${d.hf} haftadır mutsuz ve konuşmanızdan sonra durum değişmedi. İyi bir teklif gelirse gitmek istiyor.${KEZ(d)}`,
    C('Teklif gelirse bakarız', ['moral', 'o', 9, 4], ['moral', 'sadik+', -3, 2]), C('Burada kalıyorsun', ['moral', 'prof+', 4, 2], ['moral', 'o', -5, 3]), { zincir: true }),
   
  T('video', 'personel', d => d.h >= 3 && !!d.rakip && d.rs > 0 && d.rs <= 8, d => `${d.rakip} analizi`, () => 'Analiz ekibi rakibin bütün maçlarını izletmek istiyor. Uzun toplantı bazı oyuncuları sıkar.',
    C('Hepsini izleyelim', ['moral', 'prof+', 8, 1], ['moral', 'hirs+', 3, 1], ['moral', 'prof-', -3, 1]), C('On dakikada özetleyin', ['moral', 'prof-', 3, 1], ['moral', 'mizac+', 2, 1])),
  T('tempo', 'personel', d => d.h >= 6 && d.kondOrt >= 90, () => 'Kadro dinç', d => `Ortalama kondisyon %${Math.round(d.kondOrt)}. Antrenörlerin ek bir çalışma öneriyor.`,
    C('Ek çalışma yapalım', ['moral', 'prof+', 6, 3], ['moral', 'hirs+', 5, 3], ['kond', 'hepsi', -3]), C('Dinç kalsınlar', ['moral', 'mizac+', 4, 2], ['kond', 'hepsi', 1])),
  T('son5', 'personel', d => d.kalan === 5, () => 'Son beş hafta', d => `${d.sira}. sıradasınız ve beş maç kaldı. Ekibin takıma nasıl yaklaşacağını soruyor.`,
    C('Her maç final', ['moral', 'hirs+', 7, 3], ['moral', 'mizac+', -3, 2]), C('Keyif alarak oynayalım', ['moral', 'mizac+', 4, 3], ['moral', 'hirs-', 2, 3], ['moral', 'hirs+', -2, 2]), { once: 1 }),
];
const TUR_AD = { basin: 'Gazeteciler', yonetim: 'Yönetim', taraftar: 'Taraftarlar', saglik: 'Sağlık ekibi', personel: 'Teknik ekip', kaptan: 'Kaptan' };
 
export const KONU = { galseri: 'seri', galsiz: 'seri', golsuz: 'seri', agir: 'seri', fark: 'seri', prim: 'seri', kale: 'seri', derbi: 'derbi', derbiSonra: 'derbi', ikinciMac: 'derbi', zor: 'derbi', genc: 'genç', abi: 'genç', gencSans: 'genç', donus: 'dönüş', donusSans: 'dönüş', kaptan: 'kaptan', kaptanYedek: 'kaptan', kaptanYeni: 'kaptan', kaptanSoz: 'kaptan',
  hedef: 'basın', lider: 'basın', alt: 'basın', kolay: 'basın', yari: 'basın', golcu: 'basın', kirmizi: 'basın', rakipDip: 'basın', bilet: 'taraftar', tribun: 'taraftar', acik: 'taraftar', tepki: 'taraftar', deplasman: 'taraftar', dolu: 'taraftar', sabir: 'taraftar', beslenme: 'sağlık', yuk: 'sağlık', izin: 'sağlık', gencYuk: 'sağlık', revir: 'sağlık',
  zemin: 'kulüp', zemin2: 'kulüp', reklam: 'kulüp', ozelmac: 'kulüp', kamp: 'kulüp', forma: 'süre', penalti: 'süre', yedekler: 'süre', huzur: 'soyunma', huzurSure: 'soyunma', ayril: 'soyunma', video: 'ekip', tempo: 'ekip', son5: 'ekip' };
const konusu = kod => KONU[kod] || 'kulüp';

 
const NIT = { 'hirs+': k => k.hirs >= YUK, 'hirs-': k => k.hirs <= DUS, 'prof+': k => k.profesyonellik >= YUK, 'prof-': k => k.profesyonellik <= DUS, 'mizac+': k => k.mizac >= YUK, 'sadik+': k => k.sadakat >= YUK, 'sadik-': k => k.sadakat <= DUS };
 
const HATLAR = { STP: ['STP', 'SLB', 'SGB'], OS: ['DOS', 'OS', 'OOS'], SNT: ['SNT', 'SLK', 'SGK'] };
export function kimler(d, kime, o) {
  const n = NIT[kime], f = kime === 'hepsi' ? () => true : kime === 'o' ? x => x.id === o : kime === 'SNTd' ? x => x.mevki === 'SNT' && x.id !== o : n ? x => n(x.k) : kime === 'genc' ? x => x.yas <= 21 : kime === 'tecrube' ? x => x.yas >= 30 : kime === 'xi' ? x => x.sonDk > 0 : kime === 'yedek' ? x => !x.son3 : x => (HATLAR[kime] || [kime]).includes(x.mevki);
  return d.K.filter(x => f(x) && (kime === 'o' || kime === 'hepsi' || x.id !== o)).map(x => x.id);    
}

function defter(lig) {
  const D = lig.kararDefteri = lig.kararDefteri || { siklik: 'normal' };
  if (D.sezon !== (lig.sezon || null) || !D.etki) Object.assign(D, { sezon: lig.sezon || null, hafta: -1, acik: null, bahis: [], zincir: [], gecmis: [], etki: [], kural: CESIT.kural });
  return D;
}
const bak = kod => KARARLAR.find(x => x.kod === kod), haftasi = lig => Number(lig.oynananHafta) || 0;

 
function istekSirasi(D, ist, h) {
  if (D.kural !== CESIT.kural) return true; const g = D.gecmis, I = g.filter(x => konusu(x.kod) === 'soyunma');
  return g.filter(x => x.kod === ist.kod && x.o === ist.o).length < CESIT.kisiKod && !I.some(x => h - x.hafta < CESIT.istekAra) && I.length < Math.max(1, Math.floor((g.length + 1) * CESIT.istekPay));
}
 
export function haftaninKarari(lig, kurallar, ek) {
  const yok = { acik: null, biten: [] }; if (!lig || !(lig.takimlar || []).some(t => t && t.id === 'ben')) return yok;
  const D = defter(lig), h = haftasi(lig); if (D.hafta === h) return { acik: D.acik, biten: [] };
  D.hafta = h; D.acik = null; const d = durumOku(lig, ek), biten = []; if (!d) return yok;
  for (const b of D.bahis.filter(x => x.hafta < h)) {
    const s = d.son, p = d.K.find(o => o.id === b.o); if (!s || (b.tip === 'oyna' && !p)) continue;
    const iyi = b.tip === 'oyna' ? s.dk[b.o] > 0 : s.s === 'G', ozet = isle(lig, d, iyi ? b.iyi : b.kotu, b.o, h, true); if (b.tip === 'oyna') aniYaz(lig, b.o, 'soz', { h: b.hafta, iyi });    
    biten.push({ kod: b.kod, iyi, baslik: iyi ? 'Sözün tuttu' : 'Sözün tutmadı', metin: (b.tip === 'oyna' ? `${p.ad} ${iyi ? 'söz verdiğin gibi oynadı.' : 'söz verdiğin maçta oynamadı.'}` : `“${b.ad}” demiştin. ${d.sonRakip} maçı ${s.a}-${s.y} bitti.`) + ' ' + ozet.join('. ') + (ozet.length ? '.' : '') });
  }
  D.bahis = D.bahis.filter(x => x.hafta >= h);
  const p = D.siklik in SIKLIK ? SIKLIK[D.siklik] : SIKLIK.normal; if (!p || !moralAcikMi(kurallar) || h < 1 || d.kalan < 1) return { acik: null, biten };
  const od = lig.olayDefteri; if (od && od.sezon === (lig.sezon || null) && (od.gecmis || []).some(x => x.hafta === h)) return { acik: null, biten };    
  if (toplantiVar(lig)) { const a = toplantiAc(lig, D, d, D.siklik); if (a) { D.acik = a; D.gecmis.push({ kod: a.kod, tur: a.tur, hafta: h, o: a.o, sec: null }); return { acik: a, biten }; } }    
  const r = uretec(tohumla(['karar', lig.sezon, h, lig.macTuzu || ''].join('|'))), z = D.zincir.find(x => x.hafta <= h), zar = r(), ist = d.istek && d.K.some(o => o.id === d.istek.o) && istekSirasi(D, d.istek, h) ? d.istek : null; if (!z && !ist && zar >= p * (toplantiVar(lig) ? BASIN.digerKat : 1)) return { acik: null, biten };
  let sec = null;
  if (ist) sec = { x: bak(ist.kod), v: { ...d, ...ist.v, o: d.K.find(o => o.id === ist.o) } };    
  else if (z) { D.zincir = D.zincir.filter(x => x !== z); sec = { x: bak(z.kod), v: d }; }
  else {
    const cikti = new Set(D.gecmis.map(x => x.kod)), son2 = D.gecmis.slice(-2).map(x => x.tur), kisi = new Set(D.gecmis.filter(x => h - x.hafta < 8 && x.o).map(x => x.o)), L = [];
    for (const x of KARARLAR) {
      if (x.zincir || (x.tur === 'basin' && toplantiVar(lig)) || cikti.has(x.kod) || (D.kural !== CESIT.kural && YENI_TUR.has(x.kod))) continue; const v = { ...d }; let ok = false; try { ok = !!x.kos(v); } catch (e) { console.error('karar kosulu:', x.kod, e); }
      if (ok && !(v.o && kisi.has(v.o.id))) L.push({ x, v, w: (son2.includes(x.tur) ? .35 : 1) * (x.once ? 3 : 1) });
    }
    if (D.kural === CESIT.kural) { const n = {}; for (const g of D.gecmis) n[konusu(g.kod)] = (n[konusu(g.kod)] || 0) + 1; const son = D.gecmis.length ? konusu(D.gecmis[D.gecmis.length - 1].kod) : null; for (const q of L) { const k = konusu(q.x.kod); q.w *= (k === son ? .2 : 1) / Math.pow(1 + (n[k] || 0), 2); } }    
    let a = r() * L.reduce((t, q) => t + q.w, 0); sec = L.find(q => (a -= q.w) < 0) || null;
  }
  if (!sec || !sec.x) return { acik: null, biten };
  const { x, v } = sec, o = v.o ? v.o.id : null;
  D.acik = { kod: x.kod, tur: x.tur, hafta: h, kim: x.tur === 'oyuncu' && v.o ? v.o.ad : TUR_AD[x.tur] || 'Kulüp', o, baslik: x.baslik(v), metin: x.metin(v) + (ist && o ? konusmaAnisi(lig, o, x.kod) : ''), sec: x.sec.map(s => s.ad) };
  D.gecmis.push({ kod: x.kod, tur: x.tur, hafta: h, o, sec: null }); return { acik: D.acik, biten, istek: !!ist };
}

 
const KIM = { hepsi: 'Bütün takım', SNTd: 'Öbür forvetler', 'hirs+': 'Hırslılar', 'hirs-': 'Sakin oyuncular', 'prof+': 'Profesyoneller', 'prof-': 'Rahatına düşkünler', 'mizac+': 'Duygusallar', 'sadik+': 'Kulübe bağlılar', 'sadik-': 'Kulübe uzak duranlar', genc: 'Gençler', tecrube: 'Tecrübeliler', xi: 'Son maçta oynayanlar', yedek: 'Yedekler', KL: 'Kaleciler', STP: 'Savunmacılar', OS: 'Orta sahalar', SNT: 'Hücum oyuncuları' };
const im = v => (v > 0 ? '+' : '−') + String(Math.abs(v)).replace('.', ',');
function isle(lig, d, E, o, h, sonuc) {
  const D = lig.kararDefteri, t = [], def = (lig.kondisyonDefteri || {}).oyuncu || {}, kayit = [], ad = a => (a === 'o' ? (d.K.find(x => x.id === o) || {}).ad || '' : KIM[a]);
  const gv = o && !sonuc ? guven(lig, o) : { k: 1, not: '' };    
  for (const [tur, a, b0, c] of E) {
    const b = tur === 'moral' && a === 'o' && b0 > 0 ? Math.max(1, Math.round(b0 * gv.k)) : b0;
    if (tur === 'moral') { const ids = kimler(d, a, o); if (!ids.length) continue; kayit.push({ ids, d: b, mac: c }); t.push(`${ad(a)}${a === 'o' || a === 'hepsi' ? '' : ` (${ids.length} oyuncu)`}: moral ${im(b)}, ${c} maç${b !== b0 && gv.not ? ` (${gv.not})` : ''}`); }
    else if (tur === 'kond') {
      let n = 0, top = 0; for (const id of kimler(d, a, o)) { const k = def[id]; if (!k) continue; const e = Number.isFinite(Number(k.kondisyon)) ? Number(k.kondisyon) : 100; k.kondisyon = Math.max(Math.min(30, e), Math.min(100, yv(e + b))); top += k.kondisyon - e; n++; }
      if (n) t.push(`${ad(a)}: kondisyon ${Math.abs(top / n) < .05 ? 'zaten tam' : (a === 'o' ? '' : 'ort. ') + im(Math.round(top / n * 10) / 10)}`);
    }
    else if (tur === 'kasa') { const v = yv(a * d.gider), tk = lig.takimlar.find(x => x.id === 'ben'); tk.kasa = Math.round((Number(tk.kasa) + v) * 1000) / 1000; t.push(`Kasa: ${im(v)} ₺M`); }
    else if (tur === 'bahis') { D.bahis.push({ ...a, o, hafta: h }); t.push(a.tip === 'oyna' ? 'Sözün sıradaki maçta ölçülecek' : 'Sıradaki maçı kazanırsanız moral artacak, kazanamazsanız düşecek'); }
    else if (tur === 'zincir') D.zincir.push({ kod: a, hafta: h + b });
  }
  if (kayit.length) D.etki.push({ hafta: h, m: kayit });
  return t;
}

 
export function kararVer(lig, i, ek) {
  const D = lig && lig.kararDefteri, a = D && D.acik; if (a && a.basin) { if (a.hafta !== haftasi(lig)) return null; const d = durumOku(lig, ek); return d && toplantiCevap(lig, D, d, i, (E, o) => isle(lig, d, E, o, a.hafta)); }
  const x = a && bak(a.kod), s = x && x.sec[i]; if (!s || a.hafta !== haftasi(lig)) return null;
  const ozet = isle(lig, durumOku(lig, ek), s.e.map(e => (e[0] === 'bahis' ? ['bahis', { ...e[1], kod: a.kod, ad: s.ad }] : e)), a.o, a.hafta), k = D.gecmis.filter(q => q.kod === a.kod).pop();
  if (k) { k.sec = i; k.ad = s.ad; k.baslik = a.baslik; k.ozet = ozet; } D.acik = null;     return { ad: s.ad, ozet };
}
export function siklikYaz(lig, s) { if (!(s in SIKLIK)) return false; const D = defter(lig); D.siklik = s; if (s === 'kapali') D.acik = null; return true; }

 
export function etkiEkle(lig, L) { const D = defter(lig); D.etki.push({ hafta: haftasi(lig), m: L.map(([ids, d, mac]) => ({ ids, d, mac })) }); }

 
export function kararMoraliniIsle(lig, kurallar) {
  const D = lig && lig.kararDefteri, dur = lig && lig.moralDefteri && lig.moralDefteri.durumlar; if (!D || !dur || D.sezon !== (lig.sezon || null) || !(D.etki || []).length || !moralAcikMi(kurallar)) return 0;
  const M = (kurallar || {}).moral || {}, az = Number(M.moralEnAz) || 25, cok = Number(M.moralEnCok) || 95, top = new Map(), oy = (lig.sonuclar || []).filter(m => m && (m.ev === 'ben' || m.dep === 'ben')).map(m => Number(m.hafta) || 0);
  

  const K = new Set((((lig.takimlar || []).find(t => t && t.id === 'ben') || {}).kadro || []).map(o => o && o.id)); let n = 0;
  for (const g of D.etki) { const k = oy.filter(x => x > g.hafta).length; for (const e of g.m) if (k < e.mac && e.d) for (const id of e.ids) { const d = dur[id]; if (!d || !K.has(id) || d.kararIslendi) continue; top.set(id, Math.max(az, Math.min(cok, Math.round(((top.has(id) ? top.get(id) : Number(d.moral) || 60) + e.d) * 10) / 10))); } }
  for (const [id, m] of top) {
    const d = dur[id];
    d.moral = m;
    d.gucCarpani = Math.round(gucCarpani(d, kurallar) * (Number(d.primGucEk) || 1) * (Number(d.sezonPrimGucEk) || 1) * 10000) / 10000; d.kararIslendi = true; n++;
  }
  return n;
}



export function kararSinamasi() {
  const s = []; const t = (ad, ok, ay) => s.push({ ad, gecti: !!ok, ayrinti: ay === undefined ? '' : String(ay) }); const J = x => JSON.stringify(x);
  const eskiG = globalThis.DL_KISILIK_GERCEK;
  try {
    globalThis.DL_KISILIK_GERCEK = {
      kt1: { hirs: 15, sadakat: 15, profesyonellik: 10, mizac: 5 }, kt2: { hirs: 5, sadakat: 14, profesyonellik: 15, mizac: 15 }, kt3: { hirs: 14, sadakat: 7, profesyonellik: 6, mizac: 14 },
      kt4: { hirs: 7, sadakat: 8, profesyonellik: 14, mizac: 13 }, kt5: { hirs: 13, sadakat: 6, profesyonellik: 7, mizac: 20 } };
    const d90 = (...ids) => Object.fromEntries(ids.map(i => [i, 90]));
     
    const mk = o => {
      o = o || {};
      return { sezon: '2030-31', oynananHafta: 4, macTuzu: 'tz' + (o.tuz === undefined ? 0 : o.tuz),
        takimlar: [{ id: 'ben', ad: 'Ben FK', kasa: 10, kadro: [
          { id: 'kt1', ad: 'Bir', mevki: 'SNT', yas: 28, reyting: 80 }, { id: 'kt2', ad: 'Iki', mevki: 'STP', yas: 30, reyting: 75 }, { id: 'kt3', ad: 'Uc', mevki: 'OS', yas: 24, reyting: 72 },
          { id: 'kt4', ad: 'Dort', mevki: 'KL', yas: 20, reyting: 70 }, { id: 'kt5', ad: 'Bes', mevki: 'SLB', reyting: 68 }] },
          { id: 'r1', ad: 'Bir FK' }, { id: 'r2', ad: 'Iki FK' }, { id: 'r3', ad: 'Uc FK' }],
        sonuclar: [
          { hafta: 1, ev: 'ben', dep: 'r1', evGol: 0, depGol: 1, evDakika: d90('kt1', 'kt2', 'kt3', 'kt4'), olaylar: [{ takim: 'ben', oyuncuId: 'kt2', tur: 'kirmizi' }] },
          { hafta: 2, ev: 'ben', dep: 'r2', evGol: 2, depGol: 0, evDakika: d90('kt1', 'kt2', 'kt3', 'kt4'), olaylar: [{ takim: 'ben', oyuncuId: 'kt1', tur: 'gol' }, { takim: 'ben', oyuncuId: 'kt1', tur: 'gol' }] },
          { hafta: 3, ev: 'r1', dep: 'ben', evGol: 0, depGol: 3, depDakika: { kt1: 90, kt3: 90, kt4: 90, kt5: 20 }, olaylar: [{ takim: 'ben', oyuncuId: 'kt3', tur: 'gol' }, { takim: 'r1', oyuncuId: 'zz', tur: 'gol' }] },
          { hafta: 4, ev: 'ben', dep: 'r3', evGol: o.son ? o.son[0] : 1, depGol: o.son ? o.son[1] : 0, evDakika: { kt1: 90, kt3: 90, kt4: 90, kt5: 75 },
            olaylar: [{ takim: 'ben', oyuncuId: 'kt1', tur: 'gol' }, { takim: 'ben', oyuncuId: 'kt3', tur: 'kirmizi' }, { takim: 'ben', oyuncuId: 'kt5', tur: 'firsat', cins: 'penalti' }] }],
        fikstur: [[], [], [], [], o.fiksObj ? { maclar: [{ ev: 'ben', dep: 'r3' }] } : [{ ev: 'r2', dep: 'ben' }], { maclar: [] }],
        kondisyonDefteri: { oyuncu: o.kond || { kt1: { kondisyon: 80 }, kt2: { kondisyon: 60, kalanHafta: 2 }, kt3: { kondisyon: 'abc' }, kt5: { kondisyon: 0 } } },
        kasaDefteri: o.kasaYok ? [] : [{ hareket: [{ takim: 'ben', gider: o.gider === undefined ? 2 : o.gider }] }] };
    };
    const hazir = (L, ek) => { L.kararDefteri = Object.assign({ siklik: 'normal', sezon: L.sezon, hafta: -1, acik: null, bahis: [], zincir: [], gecmis: [], etki: [] }, ek || {}); return L; };
    const ids = (L, f) => L.takimlar[0].kadro.filter(f).map(o => o.id);

     
    t('durumOku: benim takimim yoksa null', durumOku({ takimlar: [{ id: 'x' }] }) === null && durumOku({}) === null);
    const d = durumOku(mk());
    t('durumOku: seriler (3 galibiyet, 0 yenilgi, 3 maçtır gol yemedi, golsüz 0)', d.galSeri === 3 && d.yenSeri === 0 && d.galsiz === 0 && d.gyeme === 3 && d.golsuz === 0, J([d.galSeri, d.yenSeri, d.galsiz, d.gyeme, d.golsuz]));
    t('durumOku: sıra 1, takım sayısı 4, kalan 2 hafta', d.sira === 1 && d.N === 4 && d.kalan === 2 && d.h === 4, J([d.sira, d.N, d.kalan, d.h]));
    t('durumOku: rakip r2 deplasmanda, rakip sırası 4 (av tie-break)', d.rakip === 'Iki FK' && d.rs === 4 && d.ev === false, J([d.rakip, d.rs, d.ev]));
    const dO = durumOku(mk({ fiksObj: true }));
    t('durumOku: fikstür {maclar} biçimi de okunur (rakip r3, ev sahibi, sıra 3)', dO.rakip === 'Uc FK' && dO.ev === true && dO.rs === 3, J([dO.rakip, dO.ev, dO.rs]));
    t('durumOku: son maç ve rakibi', d.son.s === 'G' && d.son.a === 1 && d.son.y === 0 && d.sonRakip === 'Uc FK', J([d.son.s, d.son.a, d.son.y, d.sonRakip]));
    const k = id => d.K.find(o => o.id === id);
    t('durumOku: oyuncu golleri (kt1 3 gol, kt3 1 gol; rakip golü sayılmaz)', k('kt1').gol === 3 && k('kt3').gol === 1 && k('kt2').gol === 0, J([k('kt1').gol, k('kt3').gol, k('kt2').gol]));
    t('durumOku: kırmızı ve kaçan penaltı yalnız SON maçtan (h1 kırmızısı kt2 girmez)', J(d.kir) === '["kt3"]' && J(d.kac) === '["kt5"]', J([d.kir, d.kac]));
    t('durumOku: son3 / sonDk / kaçtı', k('kt1').son3 === 3 && k('kt2').son3 === 1 && k('kt5').son3 === 2 && k('kt5').sonDk === 75 && k('kt2').sonDk === 0 && k('kt2').kacti === true && k('kt5').kacti === false, J(d.K.map(o => [o.id, o.son3, o.sonDk, o.kacti])));
    t('durumOku: kondisyon (kayıt yok ya da sayı değil 100, sakat işareti, 0 geçerli)', k('kt1').kond === 80 && k('kt3').kond === 100 && k('kt4').kond === 100 && k('kt5').kond === 0 && k('kt2').sakat === true && k('kt1').sakat === false, J(d.K.map(o => [o.id, o.kond, o.sakat])));
    t('durumOku: kondisyon ortalaması (80+60+100+100+0)/5 = 68', d.kondOrt === 68, d.kondOrt);
    t('durumOku: yaşı yazılmayan oyuncu 26 sayılır', k('kt5').yas === 26 && k('kt1').yas === 28);
    t('durumOku: gider son kasa kaydından (2); kayıt yok 0,5; gider 0,1 ise 0,2 tabanı (0 ya da yok = 0,5)', d.gider === 2 && durumOku(mk({ kasaYok: true })).gider === 0.5 && durumOku(mk({ gider: 0.1 })).gider === 0.2, J([d.gider, durumOku(mk({ kasaYok: true })).gider, durumOku(mk({ gider: 0.1 })).gider]));
    t('durumOku: ek değerler üzerine yazar (donen)', J(durumOku(mk(), { donen: ['kt1'] }).donen) === '["kt1"]' && d.donen.length === 0);

     
    const dd = durumOku(mk());
    t('kimler: hepsi 5 kişi, o ise yalnız o', kimler(dd, 'hepsi', 'kt1').length === 5 && J(kimler(dd, 'o', 'kt1')) === '["kt1"]');
    t('kimler: hırslı >= 14 (kt1 15, kt3 14 girer; kt5 13 girmez); konusu olan gruptan çıkar', J(kimler(dd, 'hirs+', null)) === '["kt1","kt3"]' && J(kimler(dd, 'hirs+', 'kt1')) === '["kt3"]', J([kimler(dd, 'hirs+', null), kimler(dd, 'hirs+', 'kt1')]));
    t('kimler: sakin <= 7 (kt2 5, kt4 7 girer)', J(kimler(dd, 'hirs-', null)) === '["kt2","kt4"]', J(kimler(dd, 'hirs-', null)));
    t('kimler: profesyonel >= 14 ve rahatına düşkün <= 7', J(kimler(dd, 'prof+', null)) === '["kt2","kt4"]' && J(kimler(dd, 'prof-', null)) === '["kt3","kt5"]', J([kimler(dd, 'prof+', null), kimler(dd, 'prof-', null)]));
    t('kimler: duygusal >= 14, kulübe bağlı >= 14, bağsız <= 7 (kt4 8 girmez)', J(kimler(dd, 'mizac+', null)) === '["kt2","kt3","kt5"]' && J(kimler(dd, 'sadik+', null)) === '["kt1","kt2"]' && J(kimler(dd, 'sadik-', null)) === '["kt3","kt5"]', J([kimler(dd, 'mizac+', null), kimler(dd, 'sadik+', null), kimler(dd, 'sadik-', null)]));
    t('kimler: mevki grupları (SLB savunmacı, SNT/KL/OS)', J(kimler(dd, 'STP', null)) === '["kt2","kt5"]' && J(kimler(dd, 'OS', null)) === '["kt3"]' && J(kimler(dd, 'SNT', null)) === '["kt1"]' && J(kimler(dd, 'KL', null)) === '["kt4"]');
    const dm = { K: ['DOS', 'OOS', 'SGB', 'SLK', 'SGK', 'SLB', 'STP', 'SNT', 'KL'].map((m, i) => ({ id: 'm' + (i + 1), mevki: m, k: {} })) };
    t('kimler: hat grupları bekleri, 6 numarayı, kanatları da kapsar', J(kimler(dm, 'STP', null)) === '["m3","m6","m7"]' && J(kimler(dm, 'OS', null)) === '["m1","m2"]' && J(kimler(dm, 'SNT', null)) === '["m4","m5","m8"]' && J(kimler(dm, 'KL', null)) === '["m9"]', J([kimler(dm, 'STP', null), kimler(dm, 'OS', null), kimler(dm, 'SNT', null)]));
    t('kimler: öbür forvetler yalnız SNT mevkiinden, konusu olanı hariç tutar', J(kimler(dm, 'SNTd', 'm8')) === '[]' && J(kimler(dm, 'SNTd', 'yok')) === '["m8"]' && J(kimler(dd, 'SNTd', 'kt1')) === '[]');
    const dy = { K: [{ id: 'y21', yas: 21, sonDk: 1, son3: 0, mevki: 'OS', k: {} }, { id: 'y22', yas: 22, sonDk: 0, son3: 1, mevki: 'OS', k: {} }, { id: 'y29', yas: 29, sonDk: 0, son3: 2, mevki: 'OS', k: {} }, { id: 'y30', yas: 30, sonDk: 0, son3: 0, mevki: 'OS', k: {} }] };
    t('kimler: genç <= 21, tecrübeli >= 30, son maçta oynayan, yedek (son3 = 0)', J(kimler(dy, 'genc', null)) === '["y21"]' && J(kimler(dy, 'tecrube', null)) === '["y30"]' && J(kimler(dy, 'xi', null)) === '["y21"]' && J(kimler(dy, 'yedek', null)) === '["y21","y30"]', J([kimler(dy, 'genc', null), kimler(dy, 'tecrube', null), kimler(dy, 'xi', null), kimler(dy, 'yedek', null)]));

     
    const bakK = kod => KARARLAR.find(x => x.kod === kod);
    const KIMLER = ['hepsi', 'o', 'SNTd', 'hirs+', 'hirs-', 'prof+', 'prof-', 'mizac+', 'sadik+', 'sadik-', 'genc', 'tecrube', 'xi', 'yedek', 'KL', 'STP', 'OS', 'SNT'];
    const bozuk = []; const kodlar = new Set();
    for (const x of KARARLAR) {
      if (kodlar.has(x.kod)) bozuk.push('çift kod ' + x.kod); kodlar.add(x.kod);
      if (!Array.isArray(x.sec) || x.sec.length !== 2) bozuk.push(x.kod + ': iki cevap yok');
      for (const c of x.sec || []) for (const e of c.e) {
        if (['moral', 'kond'].includes(e[0]) && !KIMLER.includes(e[1])) bozuk.push(x.kod + ': tanımsız kime ' + e[1]);
        if (e[0] === 'zincir' && !(bakK(e[1]) && bakK(e[1]).zincir)) bozuk.push(x.kod + ': zincir hedefi yok ' + e[1]);
        if (!['moral', 'kond', 'kasa', 'bahis', 'zincir'].includes(e[0])) bozuk.push(x.kod + ': bilinmeyen etki ' + e[0]);
      }
    }
    t('katalog: kodlar tekil, her kararda iki cevap, etki türleri ve kime anahtarları tanımlı, zincir hedefleri var', bozuk.length === 0 && KARARLAR.length >= 30, bozuk.length ? bozuk.join('; ') : KARARLAR.length + ' karar');
    const kosul = (kod, v) => { try { return !!bakK(kod).kos({ ...v }); } catch (e) { return 'HATA ' + e.message; } };
    const dogru = ['galseri', 'kale', 'kirmizi', 'genc', 'penalti', 'prim', 'kamp', 'yuk', 'acik', 'deplasman', 'video', 'izin', 'reklam'];
    const yanlis = ['galsiz', 'agir', 'fark', 'lider', 'alt', 'zor', 'kolay', 'yari', 'golcu', 'golsuz', 'tepki', 'hedef', 'tempo', 'ozelmac', 'bilet', 'son5', 'forma', 'abi', 'kaptan', 'yedekler', 'donus', 'zemin', 'beslenme'];
    t('koşullar: elle hesaplanan durumda çıkması gerekenler çıkar', dogru.every(c => kosul(c, dd) === true), J(dogru.filter(c => kosul(c, dd) !== true)));
    t('koşullar: elle hesaplanan durumda çıkmaması gerekenler çıkmaz', yanlis.every(c => kosul(c, dd) === false), J(yanlis.filter(c => kosul(c, dd) !== false)));
    t('koşul sınırları: hedef yalnız 2. haftada, yarı yalnız 17., son5 tam 5 kalanda', kosul('hedef', { ...dd, h: 2 }) === true && kosul('hedef', { ...dd, h: 3 }) === false && kosul('yari', { ...dd, h: 17 }) === true && kosul('yari', { ...dd, h: 16 }) === false && kosul('son5', { ...dd, kalan: 5 }) === true && kosul('son5', { ...dd, kalan: 4 }) === false);
    t('koşul sınırları: galibiyet serisi 3, galibiyetsiz 3, ağır yenilgi farkı 3', kosul('galseri', { ...dd, galSeri: 2 }) === false && kosul('galsiz', { ...dd, galsiz: 3 }) === true && kosul('galsiz', { ...dd, galsiz: 2 }) === false && kosul('agir', { ...dd, son: { a: 0, y: 3 } }) === true && kosul('agir', { ...dd, son: { a: 1, y: 3 } }) === false && kosul('fark', { ...dd, son: { a: 4, y: 1 } }) === true);
    const dB = durumOku(mk({ son: [0, 3] }));
    t('koşullar: 0-3 yenilgide ağır yenilgi çıkar, galibiyet serisi biter', dB.galSeri === 0 && dB.yenSeri === 1 && dB.golsuz === 1 && kosul('agir', dB) === true && kosul('golsuz', dB) === false && kosul('galseri', dB) === false, J([dB.galSeri, dB.yenSeri, dB.golsuz]));
    const render = [];
    for (const x of KARARLAR) {
      for (const v of [dd, dB]) {
        const vv = { ...v, o: v.K[0], nd: { kod: 'sure', oyn: 1, mac: 5, g: 1, moral: 40 }, hf: 3, kez: 2 };
        let ok = false; try { ok = !!x.kos(vv); } catch (e) { render.push(x.kod + ' kos: ' + e.message); continue; }
        if (!ok) continue;
        let b = '', m = ''; try { b = x.baslik(vv); m = x.metin(vv); } catch (e) { render.push(x.kod + ' metin: ' + e.message); continue; }
        if (typeof b !== 'string' || typeof m !== 'string' || /undefined|NaN|\[object/.test(b + m) || !b || !m) render.push(x.kod + ': ' + b + ' | ' + m);
        const sade = [...x.sec[0].e, ...x.sec[1].e];
        if (sade.some(e => (e[1] === 'o' || e[1] === 'SNTd') && ['moral', 'kond'].includes(e[0])) && !vv.o) render.push(x.kod + ': o gerekli ama yok');
      }
    }
    t('metinler: koşulu tutan her kararın başlık ve metni dolu, undefined/NaN yok', render.length === 0, J(render));
    const kay = k => KARARLAR.find(x => x.kod === k);
    t('metin: galibiyet serisi lig kaydından kurulur', kay('galseri').baslik(dd) === '3 maçtır kazanıyorsunuz' && kay('galseri').metin(dd).includes('Uc FK'), kay('galseri').baslik(dd));
    const ddk = { ...dd }; kosul('kale', ddk); const vk = { ...dd }; bakK('kale').kos(vk);
    t('metin: kale kararı kaleciyi ve seriyi yazar', bakK('kale').baslik(vk) === '3 maçtır gol yemediniz' && bakK('kale').metin(vk).includes('Dort'), bakK('kale').metin(vk));
    const hv = (nd, hf, kez) => ({ ...dd, o: dd.K[0], nd, hf, kez });
    t('metin: huzur (sonuç) galibiyet yok / 2 galibiyet / kez eki', kay('huzur').metin(hv({ kod: 'sonuc', mac: 5, g: 0 }, 3, 1)) === 'Son 5 maçta galibiyet yok. Takımın gidişinden 3 haftadır mutsuz.' && kay('huzur').metin(hv({ kod: 'sonuc', mac: 5, g: 2 }, 3, 2)) === 'Son 5 maçta 2 galibiyet var. Takımın gidişinden 3 haftadır mutsuz. Bu sezon 2. kez geliyor.', kay('huzur').metin(hv({ kod: 'sonuc', mac: 5, g: 0 }, 3, 1)));
    t('metin: huzur (moral) ve huzurSure (hiç oynamadı / 2 maçta oynadı)', kay('huzur').metin(hv({ kod: 'moral', moral: 40 }, 3, 1)) === 'Morali 40, 3 haftadır böyle. Seni dinlemek istiyor.' && kay('huzurSure').metin(hv({ kod: 'sure', oyn: 0, mac: 5 }, 3, 1)) === 'Son 5 maçın hiçbirinde oynamadı. 3 haftadır mutsuz, daha çok süre istiyor.' && kay('huzurSure').metin(hv({ kod: 'sure', oyn: 2, mac: 5 }, 4, 1)) === 'Son 5 maçın 2 tanesinde oynadı. 4 haftadır mutsuz, daha çok süre istiyor.', kay('huzurSure').metin(hv({ kod: 'sure', oyn: 2, mac: 5 }, 4, 1)));

     
    t('haftaninKarari: lig yok / benim takımım yok sessizce boş döner', J(haftaninKarari(null)) === '{"acik":null,"biten":[]}' && J(haftaninKarari({ takimlar: [{ id: 'x' }] })) === '{"acik":null,"biten":[]}');
    const A = hazir(mk(), { zincir: [{ kod: 'tribun', hafta: 1 }] });
    const r1 = haftaninKarari(A), DA = A.kararDefteri;
    t('zincir: vadesi gelen karar çıkar (tribun), tükenir, geçmişe yazılır', r1.acik && r1.acik.kod === 'tribun' && r1.acik.hafta === 4 && r1.acik.kim === 'Taraftarlar' && r1.acik.sec.length === 2 && DA.zincir.length === 0 && DA.gecmis.length === 1 && DA.hafta === 4, J(r1.acik));
    const r2 = haftaninKarari(A);
    t('aynı hafta ikinci çağrı aynı kararı verir, yeni karar ya da geçmiş kaydı eklemez', r2.acik === r1.acik && r2.biten.length === 0 && DA.gecmis.length === 1);
    const Az = hazir(mk(), { zincir: [{ kod: 'tribun', hafta: 9 }] }); const rz = haftaninKarari(Az);
    t('zincir: vadesi gelmemiş karar erken çıkmaz ve silinmez', (!rz.acik || rz.acik.kod !== 'tribun') && Az.kararDefteri.zincir.length === 1, J(rz.acik && rz.acik.kod));
    const Ao = hazir(mk(), { zincir: [{ kod: 'tribun', hafta: 1 }] }); Ao.olayDefteri = { sezon: Ao.sezon, gecmis: [{ hafta: 4 }] };
    t('dünya olayı olan haftada karar çıkmaz (zincir de beklemede kalır)', haftaninKarari(Ao).acik === null && Ao.kararDefteri.zincir.length === 1);
    const Ak = hazir(mk(), { siklik: 'kapali', zincir: [{ kod: 'tribun', hafta: 1 }] });
    t('sıklık kapalıysa hiç karar çıkmaz', haftaninKarari(Ak).acik === null);
    const Am = hazir(mk(), { zincir: [{ kod: 'tribun', hafta: 1 }] });
    t('moral kuralı kapalıysa hiç karar çıkmaz', haftaninKarari(Am, { moral: { acik: false } }).acik === null);
    const A0 = hazir(mk(), { zincir: [{ kod: 'tribun', hafta: 0 }] }); A0.oynananHafta = 0;
    const A5 = hazir(mk(), { zincir: [{ kod: 'tribun', hafta: 1 }] }); A5.oynananHafta = 6;
    t('hafta 0 ve sezonun son haftası (kalan 0) karar çıkmaz', haftaninKarari(A0).acik === null && haftaninKarari(A5).acik === null);
    const oran = sik => { let n = 0; for (let i = 0; i < 200; i++) { const L = hazir(mk({ tuz: i }), { siklik: sik }); if (haftaninKarari(L).acik) n++; } return n; };
    const nN = oran('normal'), nA = oran('az'), nK = oran('kapali');
    t('sıklık: normal ~%55 (200 hafta 85-135), az ~%20 (20-65), kapalı 0', nN >= 85 && nN <= 135 && nA >= 20 && nA <= 65 && nK === 0 && nA < nN, J([nN, nA, nK]));
    const dizi = () => { const o = []; for (let i = 0; i < 60; i++) { const L = hazir(mk({ tuz: i })); const r = haftaninKarari(L); o.push(r.acik ? r.acik.kod : null); } return o; };
    const dz1 = dizi(), dz2 = dizi();
    t('tohumlu: aynı lig kaydı aynı kararı verir (60 tohum iki kez)', J(dz1) === J(dz2) && new Set(dz1.filter(Boolean)).size >= 3, [...new Set(dz1.filter(Boolean))].join(','));
    t('rastgele havuzda zincir kararları (tribun, zemin2, huzur..) kendiliğinden çıkmaz', dz1.every(c => c === null || !bakK(c).zincir), J(dz1.filter(c => c && bakK(c).zincir)));
    let ilk = null; for (let i = 0; i < 200 && !ilk; i++) { const L = hazir(mk({ tuz: i })); const r = haftaninKarari(L); if (r.acik) ilk = { i, kod: r.acik.kod }; }
    const Lk = hazir(mk({ tuz: ilk ? ilk.i : 0 }), { gecmis: [{ kod: ilk ? ilk.kod : 'x', tur: 'basin', hafta: 1, o: null, sec: 0 }] });
    const rk = haftaninKarari(Lk);
    t('aynı karar aynı sezonda ikinci kez çıkmaz (geçmişteki kod havuzdan düşer)', ilk && (!rk.acik || rk.acik.kod !== ilk.kod), J([ilk, rk.acik && rk.acik.kod]));
    let kirm = 0, kirmTekrar = 0;
    for (let i = 0; i < 400; i++) { const L = hazir(mk({ tuz: i })); const r = haftaninKarari(L); if (r.acik && r.acik.kod === 'kirmizi') { kirm++; const L2 = hazir(mk({ tuz: i }), { gecmis: [{ kod: 'baska', tur: 'oyuncu', hafta: 3, o: 'kt3', sec: 0 }] }); const r2b = haftaninKarari(L2); if (r2b.acik && r2b.acik.kod === 'kirmizi') kirmTekrar++; } }
    t('aynı oyuncuyla ilgili karar 8 hafta içinde tekrar çıkmaz (kt3 kırmızı kartı)', kirm > 0 && kirmTekrar === 0, J([kirm, kirmTekrar]));
    const Ai = hazir(mk()); const ri = haftaninKarari(Ai, undefined, { istek: { kod: 'huzur', o: 'kt2', v: { nd: { kod: 'moral', moral: 40 }, hf: 3, kez: 1 } } });
    t('soyunma isteği: sıklık zarına bakmadan çıkar, kişi adı ve metin kurulur', ri.istek === true && ri.acik && ri.acik.kod === 'huzur' && ri.acik.o === 'kt2' && ri.acik.kim === 'Iki' && ri.acik.metin === 'Morali 40, 3 haftadır böyle. Seni dinlemek istiyor.' && ri.acik.sec[0] === 'Sana güveniyorum', J(ri.acik));
    const Ak2 = hazir(mk(), { siklik: 'kapali' });
    t('sıklık kapalıyken soyunma isteği de soru sormaz', haftaninKarari(Ak2, undefined, { istek: { kod: 'huzur', o: 'kt2', v: { nd: { kod: 'moral', moral: 40 }, hf: 3, kez: 1 } } }).acik === null);
    const Ay = hazir(mk(), { siklik: 'normal' }); const ry = haftaninKarari(Ay, undefined, { istek: { kod: 'huzur', o: 'yok', v: { nd: { kod: 'moral', moral: 40 }, hf: 3, kez: 1 } } });
    t('kadroda olmayan oyuncunun isteği yok sayılır', !ry.acik || ry.acik.kod !== 'huzur', J(ry.acik && ry.acik.kod));

     
    const bh = ek => hazir(mk(ek && ek.mk), { bahis: ek.bahis, siklik: 'kapali' });
    const BG = bh({ bahis: [{ kod: 'galseri', ad: 'Daha da iyisini yapacağız', hafta: 3, iyi: [['moral', 'hepsi', 4, 2]], kotu: [['moral', 'hepsi', -4, 2]] }, { kod: 'zor', ad: 'x', hafta: 4, iyi: [], kotu: [] }] }); const rg = haftaninKarari(BG);
    t('bahis: son maç kazanıldıysa söz tutar (+4, 2 maç), metin sonucu yazar, bu haftanın bahsi açık kalır', rg.biten.length === 1 && rg.biten[0].iyi === true && rg.biten[0].baslik === 'Sözün tuttu' && rg.biten[0].metin.includes('Uc FK maçı 1-0 bitti') && J(BG.kararDefteri.etki) === J([{ hafta: 4, m: [{ ids: ['kt1', 'kt2', 'kt3', 'kt4', 'kt5'], d: 4, mac: 2 }] }]) && BG.kararDefteri.bahis.length === 1 && BG.kararDefteri.bahis[0].hafta === 4, J([rg.biten, BG.kararDefteri.etki]));
    const BK = bh({ mk: { son: [0, 2] }, bahis: [{ kod: 'galseri', ad: 'Daha da iyisini yapacağız', hafta: 3, iyi: [['moral', 'hepsi', 4, 2]], kotu: [['moral', 'hepsi', -4, 2]] }] }); const rkk = haftaninKarari(BK);
    t('bahis: son maç kaybedildiyse söz tutmaz (−4), "tutmadı" yazar', rkk.biten.length === 1 && rkk.biten[0].iyi === false && rkk.biten[0].baslik === 'Sözün tutmadı' && BK.kararDefteri.etki[0].m[0].d === -4, J(rkk.biten));
    const BB = bh({ mk: { son: [1, 1] }, bahis: [{ kod: 'galseri', ad: 'a', hafta: 3, iyi: [['moral', 'hepsi', 4, 2]], kotu: [['moral', 'hepsi', -4, 2]] }] }); haftaninKarari(BB);
    t('bahis: beraberlik kazanmak değildir (söz tutmaz)', BB.kararDefteri.etki[0].m[0].d === -4);
    const BO = bh({ bahis: [{ kod: 'forma', tip: 'oyna', o: 'kt5', ad: 'a', hafta: 3, iyi: [['moral', 'o', 9, 3]], kotu: [['moral', 'o', -12, 4], ['moral', 'sadik+', -3, 2]] }] }); const ro = haftaninKarari(BO);
    t('oyna bahsi: oyuncu son maçta oynadıysa tutar (kt5 75 dk, +9 ve 3 maç)', ro.biten[0].iyi === true && ro.biten[0].metin.startsWith('Bes söz verdiğin gibi oynadı.') && J(BO.kararDefteri.etki[0].m) === J([{ ids: ['kt5'], d: 9, mac: 3 }]), J(ro.biten));
    const BN = bh({ bahis: [{ kod: 'forma', tip: 'oyna', o: 'kt2', ad: 'a', hafta: 3, iyi: [['moral', 'o', 9, 3]], kotu: [['moral', 'o', -12, 4], ['moral', 'sadik+', -3, 2]] }] }); const rn = haftaninKarari(BN);
    t('oyna bahsi: oynamadıysa tutmaz (kt2 −12, 4 maç; bağlılar −3 ama kt2 grubun dışında)', rn.biten[0].iyi === false && rn.biten[0].metin.startsWith('Iki söz verdiğin maçta oynamadı.') && J(BN.kararDefteri.etki[0].m) === J([{ ids: ['kt2'], d: -12, mac: 4 }, { ids: ['kt1'], d: -3, mac: 2 }]), J(BN.kararDefteri.etki[0].m));
    const BY = bh({ bahis: [{ kod: 'forma', tip: 'oyna', o: 'yok', ad: 'a', hafta: 3, iyi: [['moral', 'o', 9, 3]], kotu: [['moral', 'o', -12, 4]] }] }); const rby = haftaninKarari(BY);
    t('oyna bahsi: oyuncu kadrodan gitmişse sessizce kapanır, etki yazılmaz', rby.biten.length === 0 && BY.kararDefteri.etki.length === 0 && BY.kararDefteri.bahis.length === 0);

     
    const aç = (kod, ek, mkEk) => { const L = mk(mkEk); const x = bakK(kod); hazir(L, { hafta: 4, acik: { kod, tur: x.tur, hafta: 4, o: (ek && ek.o) || null, baslik: '', metin: '', sec: x.sec.map(q => q.ad) }, gecmis: [{ kod, tur: x.tur, hafta: 4, o: (ek && ek.o) || null, sec: null }] }); return L; };
    const Z = aç('zemin2'); const rv = kararVer(Z, 0), T = Z.takimlar[0], KO = Z.kondisyonDefteri.oyuncu;
    t('kararVer: kasa gider katıyla (−1 x gider 2 = −2; 10 → 8)', T.kasa === 8 && rv && rv.ad === 'Yenileyin' && rv.ozet[0] === 'Kasa: −2 ₺M', J([T.kasa, rv && rv.ozet]));
    t('kararVer: kondisyon +5 tavan 100, kaydı olmayan oyuncuya yazmaz; tabanda 0 → 5', KO.kt1.kondisyon === 85 && KO.kt2.kondisyon === 65 && KO.kt3.kondisyon === 100 && KO.kt5.kondisyon === 5 && !KO.kt4 && rv.ozet[1] === 'Bütün takım: kondisyon ort. +3,8', J([KO, rv.ozet]));
    t('kararVer: açık karar kapanır, seçim geçmişe yazılır, ikinci kez cevap verilemez', Z.kararDefteri.acik === null && Z.kararDefteri.gecmis[0].sec === 0 && kararVer(Z, 0) === null);
    const Z98 = aç('zemin2', null, { kond: { kt1: { kondisyon: 98 } } }); kararVer(Z98, 0);
    t('kararVer: kondisyon 98 + 5 = 100 (tavanı aşmaz)', Z98.kondisyonDefteri.oyuncu.kt1.kondisyon === 100);
    const Zc = aç('zemin2', null, { kond: { kt1: { kondisyon: 25 }, kt2: { kondisyon: 31 }, kt3: { kondisyon: 50 } } }); kararVer(Zc, 1);
    t('kararVer: kondisyon cezası (−2) 30 tabanının altına indirmez; zaten 30 altındaki aynı kalır', Zc.kondisyonDefteri.oyuncu.kt1.kondisyon === 25 && Zc.kondisyonDefteri.oyuncu.kt2.kondisyon === 30 && Zc.kondisyonDefteri.oyuncu.kt3.kondisyon === 48, J(Zc.kondisyonDefteri.oyuncu));
    const Zk = aç('zemin2', null, { kasaYok: true }); kararVer(Zk, 0);
    t('kararVer: gider kaydı yoksa 0,5 ile (−1 x 0,5 → kasa 9,5)', Zk.takimlar[0].kasa === 9.5, Zk.takimlar[0].kasa);
    const Zb = aç('zemin'); kararVer(Zb, 1);
    t('kararVer: zincir etkisi 4 hafta sonraya yazılır (zemin2, hafta 8)', J(Zb.kararDefteri.zincir) === '[{"kod":"zemin2","hafta":8}]', J(Zb.kararDefteri.zincir));
    const Zm = aç('tribun'); const rm = kararVer(Zm, 1);
    t('kararVer: moral etkisi kime-kaç maç olarak deftere yazılır (kulübe bağlılar kt1,kt2 −5, 3 maç) ve özet sayıyı yazar', J(Zm.kararDefteri.etki) === J([{ hafta: 4, m: [{ ids: ['kt1', 'kt2'], d: -5, mac: 3 }] }]) && rm.ozet[0] === 'Kulübe bağlılar (2 oyuncu): moral −5, 3 maç', J([Zm.kararDefteri.etki, rm.ozet]));
    const Zg = aç('galseri'); const rgg = kararVer(Zg, 0);
    t('kararVer: bahis cevabı bahis kuyruğuna yazılır (kod, söz, hafta); özet bunu söyler', Zg.kararDefteri.bahis.length === 1 && Zg.kararDefteri.bahis[0].kod === 'galseri' && Zg.kararDefteri.bahis[0].ad === 'Daha da iyisini yapacağız' && Zg.kararDefteri.bahis[0].hafta === 4 && Zg.kararDefteri.etki.length === 0 && rgg.ozet[0].startsWith('Sıradaki maçı kazanırsanız'), J(Zg.kararDefteri.bahis));
    const Zf = aç('forma', { o: 'kt5' }); const rf = kararVer(Zf, 0);
    t('kararVer: forma sözü hem hemen moral verir hem "oyna" bahsi açar (o = kt5)', J(Zf.kararDefteri.etki[0].m) === J([{ ids: ['kt5'], d: 5, mac: 1 }]) && Zf.kararDefteri.bahis[0].tip === 'oyna' && Zf.kararDefteri.bahis[0].o === 'kt5' && rf.ozet.includes('Sözün sıradaki maçta ölçülecek'), J([Zf.kararDefteri.bahis, rf.ozet]));
    const Zh = aç('huzur', { o: 'kt2' }); kararVer(Zh, 0);
    t('kararVer: huzur cevabı konusu olan oyuncuya +11, hırslılara −3 (konusu olan hariç)', J(Zh.kararDefteri.etki[0].m) === J([{ ids: ['kt2'], d: 11, mac: 3 }, { ids: ['kt1', 'kt3'], d: -3, mac: 2 }]), J(Zh.kararDefteri.etki[0].m));
    const Zo = aç('zemin2'); Zo.oynananHafta = 5;
    t('kararVer: açık karar eski haftadansa (hafta ilerlediyse) cevap işlenmez; geçersiz sıra ve açık karar yoksa null', kararVer(Zo, 0) === null && kararVer(aç('zemin2'), 2) === null && kararVer(mk(), 0) === null && kararVer(null, 0) === null && Zo.kararDefteri.acik !== null);

     
    let patla = '', ikili = 0, cikan = 0, sinir = 0; const sn = [];
    for (let i = 0; i < 40; i++) {
      const L = hazir(mk({ tuz: i })), kd = [];
      try {
        for (let h = 1; h <= 5; h++) { L.oynananHafta = h; const r = haftaninKarari(L); if (r.acik) { kd.push(r.acik.kod); const rr = kararVer(L, (i + h) % 2); if (!rr) { sinir++; sn.push('cevapsiz ' + r.acik.kod + ' h' + h); } } }
      } catch (e) { patla = e && e.message; break; }
      if (new Set(kd).size !== kd.length) ikili++; cikan += kd.length;
      for (const q of Object.values(L.kondisyonDefteri.oyuncu)) if (Number.isFinite(Number(q.kondisyon)) && !(q.kondisyon >= 0 && q.kondisyon <= 100)) { sinir++; sn.push('kond ' + q.kondisyon); }
      if (!Number.isFinite(L.takimlar[0].kasa)) { sinir++; sn.push('kasa'); }
    }
    t('sezon boyu (40 lig x 5 hafta): hata yok, aynı karar iki kez çıkmaz, her açık karar cevaplanır, kondisyon 0-100 ve kasa sonlu kalır', !patla && ikili === 0 && sinir === 0 && cikan >= 20, J([patla, ikili, sinir, cikan, sn.slice(0, 4)]));

     
    const S = hazir(mk(), { acik: { kod: 'tribun' } });
    t('siklikYaz: geçersiz değer reddedilir; kapalı açık kararı siler; az/normal yazılır', siklikYaz(S, 'zz') === false && S.kararDefteri.siklik === 'normal' && S.kararDefteri.acik !== null && siklikYaz(S, 'kapali') === true && S.kararDefteri.acik === null && S.kararDefteri.siklik === 'kapali' && siklikYaz(S, 'az') === true && S.kararDefteri.siklik === 'az');
    etkiEkle(S, [[['kt1'], 3, 2], [['kt2', 'kt3'], -2, 1]]);
    t('etkiEkle: dış etki bu haftanın adıyla deftere biner', J(S.kararDefteri.etki.slice(-1)[0]) === J({ hafta: 4, m: [{ ids: ['kt1'], d: 3, mac: 2 }, { ids: ['kt2', 'kt3'], d: -2, mac: 1 }] }), J(S.kararDefteri.etki));

     
    const mkM = (nMac, bas, ekMac) => {
      const L = { sezon: '2030-31', oynananHafta: 1 + nMac, takimlar: [{ id: 'ben', kadro: ['ks1', 'ks2', 'ks3', 'ks4', 'ks5'].map(id => ({ id })) }],
        sonuclar: Array.from({ length: nMac }, (_, i) => ({ hafta: (bas || 2) + i, ev: 'ben', dep: 'x', evGol: 0, depGol: 0 })).concat(ekMac || []),
        moralDefteri: { durumlar: { ks1: { id: 'ks1', moral: 60, form: 50 }, ks2: { id: 'ks2', moral: 94, form: 50, primGucEk: 1.1 }, ks3: { id: 'ks3', moral: 27, form: 50 }, ks4: { id: 'ks4', moral: 25, form: 50 }, zz: { id: 'zz', moral: 60, form: 50 } } } };
      hazir(L, { hafta: 1, etki: [{ hafta: 1, m: [{ ids: ['ks1'], d: 6, mac: 3 }, { ids: ['ks2'], d: 6, mac: 3 }, { ids: ['ks3'], d: -6, mac: 3 }, { ids: ['ks4'], d: -10, mac: 3 }, { ids: ['ks4'], d: 4, mac: 3 }, { ids: ['zz'], d: 5, mac: 3 }, { ids: ['ks5'], d: 5, mac: 3 }, { ids: ['ks1'], d: 0, mac: 3 }] }] });
      return L;
    };
    const M1 = mkM(2, 2, [{ hafta: 4, ev: 'a', dep: 'b' }, { hafta: 5, ev: 'a', dep: 'b' }]), du = M1.moralDefteri.durumlar, n1 = kararMoraliniIsle(M1);
    t('morale işleme: etki penceresi içinde 2 maç geçti (<3): +6 → 66, kırpmalar 95 ve 25, kadro dışı ve kayıtsız atlanır, sayı 4', n1 === 4 && du.ks1.moral === 66 && du.ks2.moral === 95 && du.ks3.moral === 25 && du.zz.moral === 60 && !du.ks5, J([n1, du.ks1.moral, du.ks2.moral, du.ks3.moral, du.zz.moral]));
    t('morale işleme: SIRAYLA kırpma — taban 25te −10 yutulur, sonra +4 → 29 (toplayıp kırpsa 25 çıkardı)', du.ks4.moral === 29, du.ks4.moral);
    t('morale işleme: güç çarpanı yeni moralle yeniden yazılır, prim katsayısı ile çarpılır', du.ks1.gucCarpani === Math.round(gucCarpani(du.ks1) * 1 * 1 * 10000) / 10000 && du.ks2.gucCarpani === Math.round(gucCarpani(du.ks2) * 1.1 * 1 * 10000) / 10000 && du.ks1.kararIslendi === true, J([du.ks1.gucCarpani, du.ks2.gucCarpani]));
    t('morale işleme: aynı defter ikinci kez işlenmez (0 döner, moral aynı)', kararMoraliniIsle(M1) === 0 && du.ks1.moral === 66 && du.ks4.moral === 29);
    const M3 = mkM(3, 2), n3 = kararMoraliniIsle(M3);
    t('morale işleme: 3 maç geçince etki biter (mac = 3 → artık uygulanmaz)', n3 === 0 && M3.moralDefteri.durumlar.ks1.moral === 60, J([n3, M3.moralDefteri.durumlar.ks1.moral]));
    const Mb = mkM(3, 1), nb = kararMoraliniIsle(Mb);
    t('morale işleme: etki haftasındaki maç sayılmaz (maçlar h1,h2,h3 → 2 maç geçti, hâlâ sürer)', nb === 4 && Mb.moralDefteri.durumlar.ks1.moral === 66, J([nb, Mb.moralDefteri.durumlar.ks1.moral]));
    const Mk = mkM(2, 2); const nk = kararMoraliniIsle(Mk, { moral: { acik: false } });
    const Ms = mkM(2, 2); Ms.kararDefteri.sezon = '2029-30'; const Md = mkM(2, 2); delete Md.moralDefteri; const Mn = mkM(2, 2); delete Mn.kararDefteri;
    t('morale işleme: moral kapalı / sezon farklı / moral defteri yok / karar defteri yok → 0, hiçbir şey değişmez', nk === 0 && Mk.moralDefteri.durumlar.ks1.moral === 60 && kararMoraliniIsle(Ms) === 0 && Ms.moralDefteri.durumlar.ks1.moral === 60 && kararMoraliniIsle(Md) === 0 && kararMoraliniIsle(Mn) === 0 && kararMoraliniIsle(null) === 0);
    const Mbos = mkM(2, 2); Mbos.moralDefteri.durumlar.ks1.moral = 'x';
    kararMoraliniIsle(Mbos);
    t('morale işleme: sayı olmayan moral 60 sayılır (60 + 6 = 66)', Mbos.moralDefteri.durumlar.ks1.moral === 66, Mbos.moralDefteri.durumlar.ks1.moral);
  } catch (e) {
    t('sınama kendi içinde çöktü', false, e && (e.stack || e.message));
  } finally {
    if (eskiG === undefined) delete globalThis.DL_KISILIK_GERCEK; else globalThis.DL_KISILIK_GERCEK = eskiG;
  }
  return s;
}
