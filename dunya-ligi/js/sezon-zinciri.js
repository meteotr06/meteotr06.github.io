/* SEZON ZINCIRI — TEK KAPI (15 Ara 2026). Sezon kapanisi ve yeni sezona gecis eskiden uygulama.js icinde, ekran kodunun arasinda duruyordu;
   yeni arayuz (tasarim-7) ayni zinciri ikinci kez yazsaydi iki kopya zamanla ayrisirdi. Sira ve korumalar AYNEN tasindi (sezon_gecis.py ile
   gercek sezon sonu kayitlarinda once/sonra ayni cikti). DOM'a dokunmaz, depoya yazmaz. */
import { puanDurumu, sezonGeliriDagit } from './lig.js?v=1797972897';
import { sezonuIsle, ligiGiydir } from './gelisim.js?v=1797972897';
import { sezonuSifirla as kondisyonSezonuSifirla } from './kondisyon.js?v=1797972897';
import { sezonuSifirla as antrenmanSezonuSifirla } from './antrenman.js?v=1797972897';
import { sezonuSifirla as cezaSezonuSifirla } from './ceza.js?v=1797972897';
import { siraySifirla } from './waiver.js?v=1797972897';
import { sezonuArsivle, sonrakiSezonAdi } from './kulup-tarihi.js?v=1797972897';
import { emeklilikIsle } from './emeklilik.js?v=1797972897';
import { kutuyaEkle, emeklilikIletisi } from './gelenkutusu.js?v=1797972897';
import { gelirleriYaz } from './katilim.js?v=1797972897';
import { fiksturUret } from './fikstur.js?v=1797972897';
import { sozlesmeHazirla, sozlesmeSezonu, sozlesmeIletisi } from './sozlesme.js?v=1797972897';
import { keskinlikSezonuSifirla } from './keskinlik.js?v=1797972897';

/** Son hafta oynandiktan sonra bir kez: gelisim islenir ve oyunculara giydirilir, siralama odulu dagitilir. Ikinci cagri bir sey yapmaz (iki islev de sezonu damgalar). */
export function sezonuKapat(lig, kurallar) {
  let gelisim = null, gelir = null;
  try { gelisim = sezonuIsle(lig, kurallar, { sezon: lig.sezon || kurallar.sezon }); ligiGiydir(lig, kurallar); } catch (e) { gelisim = { hata: String(e && e.message ? e.message : e) }; console.warn('gelisim islenemedi:', e); }
  const tablo = puanDurumu(lig, kurallar);
  try { gelir = sezonGeliriDagit(lig, kurallar, tablo); } catch (e) { console.warn('sezon geliri dagitilamadi:', e); }
  return { gelisim, gelir, tablo };
}

/** Kadrolar kalir; fikstur, sonuclar, sayaclar yenilenir. kurallar.sezon yeni sezon adini alir.
    secenek.havuz: bu sezona GIYDIRILMIS tam havuz (yoksa emeklilik islenmez); secenek.disSahip: baska liglerin oyunculari. */
export function yeniSezonuAc(lig, kurallar, { havuz = null, disSahip = null, sezon = null } = {}) {
  /* N-6g (24 Kas aksam): ad lig + arsiv + gelisim defterinden (kurallar sifirlaninca eski bir sezon adi tekrar cikiyordu). */
  try { sozlesmeHazirla(lig, kurallar); } catch (e) { console.error('sozlesmeHazirla:', e); }   /* 22 Ara: biten sezonun yılıyla yazılmamış sözleşmeler yazılır */
  kurallar.sezon = sezon || sonrakiSezonAdi(lig, kurallar);
  // Sakatlik/kondisyon sayaclari sifirlanir; sezon toplami defterin gecmis alanina tasinir (kondisyon.js).
  kondisyonSezonuSifirla(lig, kurallar);
  try { keskinlikSezonuSifirla(lig, kurallar); } catch (e) { console.error('keskinlik sezon:', e); }   /* 22 Ara: hazırlık maçları, herkes başlangıçta */
  // ANTRENMAN: oynanmamis seanslar silinir, ogrenme ve birikim KALIR.
  antrenmanSezonuSifirla(lig);
  // puan durumunun TERSI yeni waiver siralamasi (sonuncu ilk hak)
  siraySifirla(lig, puanDurumu(lig, kurallar));
  /* KULUP TARIHI (24 Kas 2026, OLCULDU: lig.sonuclar = [] biten sezonu HICBIR YERE yazmadan siliyordu; sampiyonluk,
     siralar, krallar kayboluyordu). Sonuclar silinmeden ONCE kisa ozet arsivlenir (kulup-tarihi.js). */
  try { sezonuArsivle(lig, kurallar); } catch (e) { console.error('sezonuArsivle:', e); }
  /* T6 (24 Kas gece): sezonu yazilmamis eski transfer kayitlari BITEN sezona damgalanir; boylece yeni sezonda "4. hafta oncesi"
     diye gorunmezler ve kullanicinin bu sezonki eski kayitlari yanlislikla "onceki" sayilmaz. */
  { const biten = lig.sezon || null; (lig.transferler || []).forEach(x => { if (x && !x.sezon) x.sezon = biten; }); }
  lig.sezon = kurallar.sezon;
  lig.sonuclar = [];
  lig.oynananHafta = 0;
  /* Ö-45 (24 Kas, bagimsiz denetim + olcum): sezon gecisinde tazelenmesi gerekenler. */
  try { cezaSezonuSifirla(lig); } catch (e) { console.error('cezaSezon:', e); }             // sari kart birikimi
  if (lig.sezonPrimi && lig.sezonPrimi.sozler) lig.sezonPrimi.sozler = {};                      // biten sezonun blokaji yeni sezona tasinmaz
  /* K-G2-2 EMEKLILIK: yapay kulupler yasi geleni birakir, havuzdan genc alir. Yalniz TAM havuzla ve havuz bu sezona giydirilmisken. */
  if (havuz) try { emeklilikIsle(lig, havuz, kurallar, new Set(disSahip || [])); try { kutuyaEkle(lig, emeklilikIletisi(lig)); } catch (e) { console.error('veda:', e); } } catch (e) { console.error('emeklilik:', e); }   /* OLAY-KATALOGU 1.6 */
  try { gelirleriYaz(lig, kurallar); } catch (e) { console.error('yayinGeliri:', e); }          // Ö-27: maaslar buyurken yayin geliri donuk kaliyordu
  lig.waiverListesi = [];
  lig.waiverTalepleri = [];
  lig.waiverGecmisi = [];
  /* SÖZLEŞME (22 Ara, js/sozlesme.js): süresi biten kullanıcı oyuncusu ayrılır ve YENİ sezonun waiver listesine düşer (bu yüzden waiver sıfırlamasından SONRA). */
  try { const sz = sozlesmeSezonu(lig, kurallar); lig.sozlesmeSonuc = sz; kutuyaEkle(lig, sozlesmeIletisi(lig, sz)); } catch (e) { console.error('sozlesme:', e); }
  lig.fikstur = fiksturUret(lig.takimlar.map(t => t.id), kurallar.fikstur);
  return lig;
}

/** SINAMA (22 Ara 2026): sentetik 8 takımlı lig bir sezon oynar, kapanır, yeni sezon açılır; zincirin sırası ve korumaları ölçülür.
    Önce yalnız tarayıcı ölçümü (sezon_gecis.py) vardı; ana sınamada hiç koşmuyordu. */
export async function sezonZinciriSinamasi() {
  const s = [], ok = (ad, g, ayrinti) => s.push({ ad, gecti: !!g, ayrinti: String(ayrinti == null ? '' : ayrinti) });
  const { sentetikHavuz } = await import('./prim-olcum.js?v=1797972897');
  const { VARSAYILAN_KURALLAR } = await import('./kurallar.js?v=1797972897');
  const { ligKur, kadroCek, haftaOynat } = await import('./lig.js?v=1797972897');
  const { uretec, tohumla } = await import('./simulasyon.js?v=1797972897');
  const havuz = sentetikHavuz('sezon-zinciri');
  const kur = JSON.parse(JSON.stringify(VARSAYILAN_KURALLAR)); kur.sezon = '2026-27';
  const lig = ligKur({ ad: 'Sinama FK', kisa: 'SIN' }, kadroCek(havuz.oyuncular, new Set(), kur, uretec(tohumla('sz-ben'))), havuz, kur, 8);
  const T = lig.takimlar.length, H = lig.fikstur.length;
  for (let h = 0; h < H; h++) haftaOynat(lig, kur);
  ok('bir sezon tam oynandı (takım/2 maç x hafta)', lig.sonuclar.length === H * T / 2, lig.sonuclar.length + ' / ' + (H * T / 2));
  const k1 = sezonuKapat(lig, kur);
  ok('kapanış tablosu tüm takımlar, puana göre sıralı', k1.tablo.length === T && k1.tablo.every((t, i) => !i || k1.tablo[i - 1].P >= t.P), k1.tablo.map(t => t.P).join(','));
  ok('kapanışta gelişim işlendi', k1.gelisim && !k1.gelisim.hata, JSON.stringify(k1.gelisim || null).slice(0, 80));
  const izi = () => JSON.stringify(lig.takimlar.map(t => [t.id, Math.round((Number(t.kasa) || 0) * 100), (t.kadro || []).map(o => o.id + ':' + o.reyting).join('|')]));
  const once = izi(); sezonuKapat(lig, kur);
  ok('ikinci kapanış hiçbir şey değiştirmez (kasa, reyting)', izi() === once, once === izi() ? 'aynı' : 'DEĞİŞTİ');
  const eskiSezon = lig.sezon, eskiAdlar = Object.fromEntries(lig.takimlar.map(t => [t.id, (t.kadro || []).map(o => o.id).sort().join(',')]));
  lig.transferler = (lig.transferler || []).concat([{ oyuncuId: 'sinama-x', tur: 'sinama' }]);
  lig.sezonPrimi = { sozler: { a: 1 } }; lig.waiverListesi = [{ id: 'w' }];
  const ilkTablo = k1.tablo.map(t => t.id);
  yeniSezonuAc(lig, kur);
  ok('yeni sezon adı ilerledi, lig ve kural aynı adı taşır', lig.sezon === kur.sezon && lig.sezon !== eskiSezon, eskiSezon + ' -> ' + lig.sezon);
  ok('sonuçlar ve oynanan hafta sıfırlandı', lig.sonuclar.length === 0 && lig.oynananHafta === 0, lig.sonuclar.length + ' / ' + lig.oynananHafta);
  ok('biten sezon arşive bir kez yazıldı', (lig.sezonArsivi || []).filter(x => x.sezon === eskiSezon).length === 1, (lig.sezonArsivi || []).length);
  ok('fikstür yeniden üretildi (aynı hafta sayısı)', lig.fikstur.length === H && lig.fikstur.every(h => (h.maclar || []).length === T / 2), lig.fikstur.length);
  ok('waiver sırası biten sezon tablosunun tersi (sonuncu ilk hak)', JSON.stringify(lig.waiverSirasi) === JSON.stringify(ilkTablo.slice().reverse()), (lig.waiverSirasi || []).join(','));
  { const ayr = ((lig.sozlesmeSonuc || {}).ayrilan || []).map(x => x.id).sort().join(','), wl = (lig.waiverListesi || []).map(x => x && (x.id || x.oyuncuId || (x.oyuncu && x.oyuncu.id))).sort().join(',');
    ok('eski waiver listesi silindi; yeni listede yalnız sözleşmesi biten oyuncular', !wl.split(',').includes('w') && wl === ayr, 'liste [' + wl + '] ayrılan [' + ayr + ']'); }
  ok('sezonu yazılmamış transfer biten sezona damgalandı', (lig.transferler.find(x => x.oyuncuId === 'sinama-x') || {}).sezon === eskiSezon, (lig.transferler.find(x => x.oyuncuId === 'sinama-x') || {}).sezon);
  ok('sezon primi sözleri sıfırlandı', lig.sezonPrimi && Object.keys(lig.sezonPrimi.sozler).length === 0, JSON.stringify(lig.sezonPrimi));
  const ayrilan = new Set(((lig.sozlesmeSonuc || {}).ayrilan || []).map(x => x.id));
  const kadroTutar = lig.takimlar.every(t => (t.kadro || []).map(o => o.id).sort().join(',') === String(eskiAdlar[t.id] || '').split(',').filter(id => id && !ayrilan.has(id)).join(','));
  ok('havuz verilmeden kadrolar aynen kalır (yalnız sözleşmesi biten ayrılır)', kadroTutar, 'ayrılan ' + ayrilan.size);
  const ark = lig.sezonArsivi.length; yeniSezonuAc(lig, kur);
  ok('maç oynanmadan ikinci açılış arşivi çoğaltmaz', lig.sezonArsivi.length === ark, ark + ' -> ' + lig.sezonArsivi.length);
  haftaOynat(lig, kur);
  ok('yeni sezonun ilk haftası oynanır', lig.sonuclar.length === T / 2 && lig.oynananHafta === 1, lig.sonuclar.length + ' maç, hafta ' + lig.oynananHafta);
  return s;
}
