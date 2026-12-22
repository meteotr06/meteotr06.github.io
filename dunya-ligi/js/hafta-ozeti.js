// HAFTANIN 11'I + HAFTALIK LIG GAZETESI — ARASTIRMA-EN-IYILER ilk 10'un 7. maddesi. 24 Kas 2026.
// Kural (ekran ve sinama ayni kurali okur): oyuncu puani = maçın oyuncusu puanlamasi (oduller.js odulAyari: gol, asist, kart,
// galibiyet bonusu) + TEMIZ KALE (kaleci +2, savunmaci +1; yalniz o macta ilk on birdeyse). Dizilis 1-4-4-2; esitlikte gol,
// sonra reyting, sonra kimlik (rastgelelik YOK). Gazete: her cumle o haftanin mac kaydindan; kart/paket/sans YOK.
// Ekran metninde kesme isareti yok ("X'den" yerine "Kırmızı kart: Y (X)").

import { oynananDk, oynayanlar } from './mac-oynayan.js?v=1797972897';
import { odulAyari } from './oduller.js?v=1797972897';
import { paraYaz } from './ekonomi.js?v=1797972897';
import { puanDurumu } from './lig.js?v=1797972897';
import { DIZILISLER } from './dizilis.js?v=1797972897';
import { haberSirala, haberKes } from './haber-masasi.js?v=1797972897';
import { macBeklentisi } from './gelenkutusu.js?v=1797972897';
import { haftaninHocaDegisimleri, HOCA_AYAR } from './rakip-hoca.js?v=1797972897';
import { haberKapisi } from './haber-kapisi.js?v=1797972897';

export const OZET_AYAR = { temizKaleKaleci: 2, temizKaleSavunma: 1, dizilis: { KL: 1, DEF: 4, OS: 4, FOR: 2 }, sonDakika: 85 };
const DEF = new Set(['STP', 'SLB', 'SGB']), OS = new Set(['OS', 'DOS', 'SLK', 'SGK']);   // OOS bilerek FOR: oyunun 4-4-2 dizilisinde SNT yuvasinin ikinci tercihi (N-6c)
const grup = m => m === 'KL' ? 'KL' : DEF.has(m) ? 'DEF' : OS.has(m) ? 'OS' : 'FOR';

function oyuncuBul(lig) {
  const h = {};
  for (const t of lig.takimlar || []) for (const o of t.kadro || []) if (o) h[o.id] = { o, takim: t.id, takimAd: t.ad };
  /* C: kadrodan cikan (waiver a birakilan) oyuncu birakma kaydindan; mevkisi bilinmeyen eski kayit eklenmez. */
  for (const w of lig.waiverListesi || []) if (w && w.oyuncuId && !h[w.oyuncuId] && w.oyuncuMevki)
    h[w.oyuncuId] = { o: { id: w.oyuncuId, ad: w.oyuncuAd, mevki: w.oyuncuMevki, reyting: w.oyuncuReyting }, takim: w.eskiTakim, takimAd: w.eskiTakim };
  return h;
}

/** Haftanin oyuncu puanlari (yalniz o hafta ilk on birde oynayanlar). */
export function haftaPuanlari(lig, hafta, kurallar) {
  const a = odulAyari(kurallar), oz = OZET_AYAR, kim = oyuncuBul(lig);
  /* N-6c: takim adi MAC KAYDINDAKI taraftan (oyuncu sonradan transfer olduysa bugunku kadrosu baska takim). */
  const takimAdi = id => ((lig.takimlar || []).find(t => t.id === id) || {}).ad || id;
  const puan = {};
  for (const m of (lig.sonuclar || []).filter(x => x.hafta === hafta)) {
    const kazanan = m.evGol > m.depGol ? m.ev : m.depGol > m.evGol ? m.dep : null;
    for (const [takim, onbir, yenilen, trf] of [[m.ev, oynayanlar(m, 'ev'), m.depGol, 'ev'], [m.dep, oynayanlar(m, 'dep'), m.evGol, 'dep']]) {
      for (const id of onbir || []) {
        const k = kim[id]; const mev = k ? k.o.mevki : null;
        if (!k) continue;   // C: hicbir yerde bilinmeyen oyuncunun mevkisi uydurulmaz (eskiden 'FOR' sayiliyordu)
        const p = puan[id] = puan[id] || { oyuncuId: id, ad: k ? k.o.ad : id, takim, takimAd: takimAdi(takim), grup: grup(mev), reyting: k ? Number(k.o.reyting) || 0 : 0, gol: 0, asist: 0, sari: 0, kirmizi: 0, temizKale: false, puan: 0 };
        const dk = oynananDk(m, trf, id);   // galibiyet ve temiz kale payi oynanan dakikaya bagli (yedek 5 dakikayla tam pay almaz)
        if (kazanan === takim) p.puan += a.kazananBonusu * Math.min(1, dk / 60);
        if (yenilen === 0 && dk >= 60 && (p.grup === 'KL' || p.grup === 'DEF')) { p.temizKale = true; p.puan += p.grup === 'KL' ? oz.temizKaleKaleci : oz.temizKaleSavunma; }
      }
    }
    for (const o of m.olaylar || []) {
      if (o.tur === 'gol') { if (puan[o.oyuncuId]) { puan[o.oyuncuId].gol++; puan[o.oyuncuId].puan += a.golPuani; } if (o.asistId && puan[o.asistId]) { puan[o.asistId].asist++; puan[o.asistId].puan += a.asistPuani; } }
      if (o.tur === 'sari' && puan[o.oyuncuId]) { puan[o.oyuncuId].sari++; puan[o.oyuncuId].puan -= a.sariCezasi; }
      if (o.tur === 'kirmizi' && puan[o.oyuncuId]) { puan[o.oyuncuId].kirmizi++; puan[o.oyuncuId].puan -= a.kirmiziCezasi; }
    }
  }
  return Object.values(puan).map(p => Object.assign(p, { puan: Math.round(p.puan * 100) / 100 }));
}

export function haftaninOnbiri(lig, hafta, kurallar) {
  const liste = haftaPuanlari(lig, hafta, kurallar);
  const sira = (x, y) => (y.puan - x.puan) || (y.gol - x.gol) || (y.reyting - x.reyting) || String(x.oyuncuId).localeCompare(String(y.oyuncuId));
  const secilen = [];
  for (const [g, n] of Object.entries(OZET_AYAR.dizilis)) secilen.push(...liste.filter(x => x.grup === g).sort(sira).slice(0, n));
  return secilen;
}

/* AYIN OYUNCUSU (OLAY-KATALOGU-29KAS 1.7, yalniz gosterim): bir takvim ayinda oynanan haftalarin haftaPuanlari TOPLAMI; en az 2 macta
   ilk 11. Para ve moral YOK (ekonomi degismez). Esitlikte gol, reyting, kimlik (belirlenimci). */
export function ayinOyuncusu(lig, haftalar, kurallar, enAzMac) {
  const n = Number.isFinite(Number(enAzMac)) ? Number(enAzMac) : 2, top = {};
  for (const h of haftalar || []) for (const p of haftaPuanlari(lig, h, kurallar)) {
    const t = top[p.oyuncuId] = top[p.oyuncuId] || { oyuncuId: p.oyuncuId, ad: p.ad, reyting: p.reyting, mac: 0, gol: 0, asist: 0, puan: 0 };
    t.mac++; t.gol += p.gol; t.asist += p.asist; t.puan += p.puan; t.takim = p.takim; t.takimAd = p.takimAd;
  }
  const l = Object.values(top).filter(x => x.mac >= n).map(x => Object.assign(x, { puan: Math.round(x.puan * 100) / 100 }));
  l.sort((x, y) => (y.puan - x.puan) || (y.gol - x.gol) || (y.reyting - x.reyting) || String(x.oyuncuId).localeCompare(String(y.oyuncuId)));
  return l[0] || null;
}

const AY_ADI = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
/** Tamamlanan her takvim ayi icin BIR KEZ ayin oyuncusu iletisi (lig.ayinOyuncusuDefteri tekrar onler). tarih(sezon, hafta) -> Date
    (uygulamada kabuk-ciz.js haftaTarihi). Icinde bulunulan ay sezon bitmedikce tamamlanmis sayilmaz. */
export function ayIletileri(lig, kurallar, tarih) {
  if (!lig || typeof tarih !== 'function') return [];
  const oyn = Number(lig.oynananHafta) || 0, top = Array.isArray(lig.fikstur) ? lig.fikstur.length : 0;
  if (!oyn) return [];
  const anahtar = d => d.getFullYear() + '-' + d.getMonth(), ay = {};
  for (let h = 1; h <= oyn; h++) {
    const d = tarih(lig.sezon, h);
    if (!(d instanceof Date) || isNaN(d.getTime())) return [];
    (ay[anahtar(d)] = ay[anahtar(d)] || { ay: d.getMonth(), haftalar: [] }).haftalar.push(h);
  }
  const bitti = top > 0 && oyn >= top, simdiki = anahtar(tarih(lig.sezon, oyn));
  const defter = Array.isArray(lig.ayinOyuncusuDefteri) ? lig.ayinOyuncusuDefteri : [];
  const yapildi = new Set(defter.filter(x => x && x.sezon === (lig.sezon || null)).map(x => x.ay)), out = [];
  for (const [k, a] of Object.entries(ay)) {
    if (yapildi.has(k) || (k === simdiki && !bitti)) continue;
    const o = ayinOyuncusu(lig, a.haftalar, kurallar);
    defter.push({ sezon: lig.sezon || null, ay: k, oyuncuId: o ? o.oyuncuId : null });
    if (!o) continue;
    out.push({ tur: 'ayin', gonderen: 'Lig Yönetimi', onem: 3, hafta: a.haftalar[a.haftalar.length - 1], kanit: { ay: k, oyuncuId: o.oyuncuId },
      baslik: AY_ADI[a.ay] + ' ayının oyuncusu: ' + o.ad,
      metin: (o.takimAd || '') + ' · ' + o.mac + ' maç, ' + o.gol + ' gol, ' + o.asist + ' asist · ' + String(o.puan).replace('.', ',') + ' puan (haftanın puanları toplamı).' });
  }
  lig.ayinOyuncusuDefteri = defter.slice(-40);
  return out;
}

export function haftaGazetesi(lig, hafta, kurallar) {
  const maclar = (lig.sonuclar || []).filter(x => x.hafta === hafta);
  if (!maclar.length) return [];
  const ad = id => ((lig.takimlar || []).find(t => t.id === id) || {}).ad || id;
  const h = [];
  // 1) haftanin skoru (en buyuk fark; esitse cok gol; sonra ev kimligi)
  const enBuyuk = maclar.slice().sort((x, y) => (Math.abs(y.evGol - y.depGol) - Math.abs(x.evGol - x.depGol)) || ((y.evGol + y.depGol) - (x.evGol + x.depGol)) || String(x.ev).localeCompare(String(y.ev)))[0];
  // 1b) SURPRIZ (26 Kas 2026, DERINLIK-PLANI 1b / G-265 D1): mac oncesi Poisson hukmu (gelenkutusu.macBeklentisi AYNEN, ikinci tanim yok)
  //     Beklenmedik ya da Buyuk surpriz ise. Ayni mac haftanin skoru da ise skor satiri yazilmaz (iki satir ayni mac olmasin).
  const surprizler = new Set();
  for (const m of maclar) {
    const b = macBeklentisi(m, m.ev); if (!b || !/^(Beklenmedik|Büyük)/.test(b.hukum)) continue;
    const kaz = m.evGol > m.depGol ? m.ev : m.depGol > m.evGol ? m.dep : null, p = kaz === m.ev ? b.kazan : kaz ? b.kaybet : b.berabere;
    surprizler.add(m);
    h.push({ tur: 'surpriz', kanit: { i: lig.sonuclar.indexOf(m) }, metin: b.hukum.replace(/\.$/, '') + ': ' + ad(m.ev) + ' ' + m.evGol + '-' + m.depGol + ' ' + ad(m.dep) + '; maç öncesi ' + (kaz ? ad(kaz) + ' için kazanma' : 'beraberlik') + ' ihtimali %' + Math.round(p * 100) + ' idi.' });
  }
  if (enBuyuk && enBuyuk.evGol !== enBuyuk.depGol && !surprizler.has(enBuyuk)) {
    const [k, kb, kg, yg] = enBuyuk.evGol > enBuyuk.depGol ? [enBuyuk.ev, enBuyuk.dep, enBuyuk.evGol, enBuyuk.depGol] : [enBuyuk.dep, enBuyuk.ev, enBuyuk.depGol, enBuyuk.evGol];
    h.push({ tur: 'skor', kanit: { i: lig.sonuclar.indexOf(enBuyuk) }, metin: 'Haftanın skoru: ' + ad(k) + ' ' + kg + '-' + yg + ' ' + ad(kb) + '.' });
  }
  // 2) hat-trick
  for (const m of maclar) {
    const say = {};
    for (const o of m.olaylar || []) if (o.tur === 'gol' && o.oyuncuId) { say[o.oyuncuId] = say[o.oyuncuId] || { n: 0, ad: o.oyuncu, takim: o.takim }; say[o.oyuncuId].n++; }
    for (const [id, x] of Object.entries(say)) if (x.n >= 3) h.push({ tur: 'hattrick', kanit: { i: lig.sonuclar.indexOf(m), o: id }, metin: x.ad + ' ' + x.n + ' gol attı (' + ad(m.ev) + ' ' + m.evGol + '-' + m.depGol + ' ' + ad(m.dep) + ').' });
  }
  // 3) son dakika: kazanan tarafin son golu >= sonDakika ve o golden once skor esit ya da gerideydi
  for (const m of maclar) {
    if (m.evGol === m.depGol) continue;
    const kaz = m.evGol > m.depGol ? m.ev : m.dep;
    const goller = (m.olaylar || []).filter(o => o.tur === 'gol').sort((x, y) => x.dakika - y.dakika);
    let e = 0, d = 0, karar = null;
    for (const g of goller) { const once = kaz === m.ev ? e - d : d - e; if (g.takim === m.ev) e++; else d++; const sonra = kaz === m.ev ? e - d : d - e; if (once <= 0 && sonra > 0) karar = g; }
    if (karar && karar.dakika >= OZET_AYAR.sonDakika) h.push({ tur: 'sonDakika', kanit: { i: lig.sonuclar.indexOf(m) }, metin: karar.oyuncu + ', ' + karar.dakika + '. dakikada kazandırdı (' + ad(kaz) + ').' });   // G-193: baslik en cok ~60 karakter (olculdu: ortanca 66 idi)
  }
  // 4) kirmizi kartlar
  { /* 1c (26 Kas): ayni haftada birden cok kirmizi TEK satir (200 sezonda ayni haftada uc ayri 'Kirmizi kart' satiri goruldu) */
    const kk = []; for (const m of maclar) (m.olaylar || []).forEach((o, j) => { if (o && o.tur === 'kirmizi') kk.push([m, j, o]); });
    const parca = x => x[2].oyuncu + ' (' + ad(x[2].takim) + ', ' + x[2].dakika + '. dakika)';
    if (kk.length === 1) h.push({ tur: 'kart', kanit: { i: lig.sonuclar.indexOf(kk[0][0]), j: kk[0][1] }, metin: 'Kırmızı kart: ' + parca(kk[0]) + '.' });
    else if (kk.length > 1) h.push({ tur: 'kart', kanit: { liste: kk.map(x => [lig.sonuclar.indexOf(x[0]), x[1]]) }, metin: 'Kırmızı kartlar: ' + kk.map(parca).join(', ') + '.' }); }
  // 4b) TRANSFER DUYURUSU (arastirma 17. madde): bu haftadan once yapilan transferler, tutar KAYITTAKI nakit (tek kasa hesabi)
  for (const t of (lig.transferler || []).filter(x => x && x.tur !== 'serbest' && Number(x.etkiHafta) === hafta && (!x.sezon || !lig.sezon || x.sezon === lig.sezon))) {
    const e = (kurallar && kurallar.ekonomi) || {};
    const gelen = (t.gelen || []).join(', '), giden = (t.giden || []).join(', ');
    const nakit = Number(t.nakit) || 0;
    if (!gelen) continue;
    h.push({ tur: 'transfer', kanit: { i: lig.transferler.indexOf(t) }, metin: 'Transfer: ' + (t.kimden || '?') + ', ' + (t.kime || '?') + ' takımından ' + gelen + ' aldı'
      + (giden ? ' (karşılığında ' + giden + (nakit > 0 ? ' ve ' + paraYaz(nakit, e) : '') + ')' : (nakit > 0 ? ' (' + paraYaz(nakit, e) + ')' : ''))
      + (nakit < 0 ? ' ve ' + paraYaz(-nakit, e) + ' aldı' : '') + '.' });
  }
  // 4b) RAKIP HOCA DEGISIMI (DERINLIK 15): neden kayittan (son donem maclari, guc beklentisi); kesme isareti yok
  for (const d of haftaninHocaDegisimleri(lig, hafta)) {
    const s = d.eski.son; if (!s || !Number.isInteger(s.n) || !Number.isFinite(Number(s.beklenen))) continue;
    h.push({ tur: 'hoca', kanit: { takim: d.takim, j: d.j }, metin: 'Hoca değişti · ' + ad(d.takim) + ': ' + d.eski.ad + ' gitti, ' + d.yeni.ad + ' geldi (' + (s.tur === 'sezon' ? 'bu sezon ' : 'son ') + s.n + ' maçta ' + s.alinan + ' puan, beklenen '
      + Number(s.beklenen).toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ').' });
  }
  // 5) lider (bu haftaya kadarki tablo) ve lider degisimi
  const kadar = n => Object.assign({}, lig, { sonuclar: (lig.sonuclar || []).filter(x => x.hafta <= n) });
  const simdi = puanDurumu(kadar(hafta), kurallar)[0], once = hafta > 1 ? puanDurumu(kadar(hafta - 1), kurallar)[0] : null;
  /* 1c (26 Kas): lider ve puani gecen haftayla ayniysa satir yok (200 sezonda ayni lider satiri 3 hafta ust uste 2 kez cikti; yeni bilgi yok). */
  if (simdi && !(once && once.id === simdi.id && once.P === simdi.P)) h.push({ tur: 'lider', kanit: { id: simdi.id }, metin: (once && once.id !== simdi.id ? 'Yeni lider: ' : 'Lider: ') + simdi.ad + ' (' + simdi.P + ' puan).' });
  /* HABER KAPISI (26 Kas 2026, DERINLIK-PLANI 1a): her cumle kayittan ikinci yoldan denetlenir; tutmayan cikmaz. */
  /* HABER MASASI (DERINLIK-PLANI 1b): aykirilik x onem ile siralanir, kapidan gecer, manset + en cok 4 uydu kalir. */
  return haberKes(haberKapisi(haberSirala(h, lig, hafta, kurallar, 'ben'), lig, { hafta, kurallar, sonDakika: OZET_AYAR.sonDakika, hoca: Object.assign({}, HOCA_AYAR, (kurallar && kurallar.rakipHoca) || {}) }, 'gazete'));
}

/* ───────────────────────── SINAMA ───────────────────────── */
export function haftaOzetiSinamasi() {
  const s = [];
  const ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  const kur = { puan: { galibiyet: 3, beraberlik: 1, maglubiyet: 0 } };
  const MEV = ['KL', 'STP', 'STP', 'SLB', 'SGB', 'OS', 'OS', 'OS', 'DOS', 'SNT', 'SNT'];
  const kd = on => MEV.map((m, j) => ({ id: on + j, ad: on.toUpperCase() + j, mevki: m, reyting: 70 + j }));
  const A = { id: 'A', ad: 'Alfa', kadro: kd('a') }, B = { id: 'B', ad: 'Beta', kadro: kd('b') };
  const ids = t => t.kadro.map(o => o.id);
  const L = { takimlar: [A, B], sonuclar: [
    { hafta: 1, ev: 'A', dep: 'B', evGol: 4, depGol: 0, evOnbirId: ids(A), depOnbirId: ids(B), olaylar: [
      { tur: 'gol', oyuncuId: 'a9', oyuncu: 'A9', takim: 'A', dakika: 10, asistId: 'a5' }, { tur: 'gol', oyuncuId: 'a9', oyuncu: 'A9', takim: 'A', dakika: 30 },
      { tur: 'gol', oyuncuId: 'a9', oyuncu: 'A9', takim: 'A', dakika: 60 }, { tur: 'gol', oyuncuId: 'a10', oyuncu: 'A10', takim: 'A', dakika: 88 },
      { tur: 'kirmizi', oyuncuId: 'b2', oyuncu: 'B2', takim: 'B', dakika: 70 }] },
    { hafta: 2, ev: 'B', dep: 'A', evGol: 2, depGol: 1, evOnbirId: ids(B), depOnbirId: ids(A), olaylar: [
      { tur: 'gol', oyuncuId: 'a9', oyuncu: 'A9', takim: 'A', dakika: 20 }, { tur: 'gol', oyuncuId: 'b9', oyuncu: 'B9', takim: 'B', dakika: 50 },
      { tur: 'gol', oyuncuId: 'b10', oyuncu: 'B10', takim: 'B', dakika: 90 }] }] };
  const on1 = haftaninOnbiri(L, 1, kur);
  const say = g => on1.filter(x => x.grup === g).length;
  ok('haftanin 11i 1-4-4-2 (11 oyuncu)', on1.length === 11 && say('KL') === 1 && say('DEF') === 4 && say('OS') === 4 && say('FOR') === 2, on1.map(x => x.ad + ':' + x.grup).join(' '));
  const a9 = on1.find(x => x.oyuncuId === 'a9');
  ok('hat-trick yapan forvet ilk sirada ve puani kurala gore (3 gol + galibiyet)', a9 && on1.filter(x => x.grup === 'FOR')[0].oyuncuId === 'a9' && a9.puan === 10, JSON.stringify(a9));
  { const hp = haftaPuanlari(L, 1, kur), b = i => hp.find(x => x.oyuncuId === i) || {}; ok('elle hesap: a9 3x3+1 = 10, a0 galibiyet 1 + temiz kale 2 = 3, b0 gol yedi temiz kale yok 0, b2 kirmizi -3 (denetim 23)', b('a9').puan === 10 && b('a0').puan === 3 && b('b0').puan === 0 && !b('b0').temizKale && b('b2').puan === -3, ['a9', 'a0', 'b0', 'b2'].map(i => i + ':' + b(i).puan + ':' + b(i).temizKale).join(' ')); }
  ok('temiz kale: A kalecisi temiz kale aldi, B kalecisi almadi', on1.some(x => x.oyuncuId === 'a0' && x.temizKale), on1.filter(x => x.grup === 'KL').map(x => x.ad).join(','));
  ok('ayni hafta ayni 11 (belirlenimci)', JSON.stringify(haftaninOnbiri(L, 1, kur)) === JSON.stringify(on1));
  { /* AYIN OYUNCUSU (elle): a9 1. hafta 3 gol + galibiyet = 10, 2. hafta 1 gol, maglubiyet = 3 -> 13 puan, 2 mac, 4 gol, 0 asist */
    const agu = () => new Date(2026, 7, 10), agEy = (s, h) => new Date(2026, h <= 1 ? 7 : 8, 10);
    const bitmis = Object.assign({}, L, { sezon: 's', oynananHafta: 2, fikstur: [{}, {}] }), i1 = ayIletileri(bitmis, kur, agu), i2 = ayIletileri(bitmis, kur, agu);
    ok('ayin oyuncusu: sezon bitince Agustos duyurulur, sayilar elle hesapla ayni; ikinci cagri tekrar etmez',
      i1.length === 1 && i1[0].baslik === 'Ağustos ayının oyuncusu: A9' && i1[0].metin === 'Alfa · 2 maç, 4 gol, 0 asist · 13 puan (haftanın puanları toplamı).' && i2.length === 0, JSON.stringify(i1));
    const suren = Object.assign({}, L, { sezon: 's', oynananHafta: 2, fikstur: [{}, {}, {}] });
    ok('ayin oyuncusu: icinde bulunulan ay sezon surerken duyurulmaz', ayIletileri(suren, kur, agu).length === 0);
    const ikiAy = Object.assign({}, L, { sezon: 's', oynananHafta: 2, fikstur: [{}, {}, {}] }), i3 = ayIletileri(ikiAy, kur, agEy);
    ok('ayin oyuncusu: tek maci olan aday (en az 2) secilmez, ay yine de deftere islenir', i3.length === 0 && ikiAy.ayinOyuncusuDefteri.length === 1 && ikiAy.ayinOyuncusuDefteri[0].oyuncuId === null);
    ok('ayin oyuncusu: tarih yoksa ya da mac yoksa bos', ayIletileri(bitmis, kur, null).length === 0 && ayIletileri(Object.assign({}, L, { oynananHafta: 0 }), kur, agu).length === 0); }
  const g1 = haftaGazetesi(L, 1, kur).map(x => x.metin), g2 = haftaGazetesi(L, 2, kur).map(x => x.metin);
  ok('gazete 1. hafta: skor 4-0, hat-trick (3 gol), kirmizi kart, lider', /Haftanın skoru: Alfa 4-0 Beta\./.test(g1.join(' ')) && /A9 3 gol attı/.test(g1.join(' ')) && /Kırmızı kart: B2/.test(g1.join(' ')) && /Lider: Alfa \(3 puan\)/.test(g1.join(' ')), g1.join(' | '));
  ok('son dakika: 90. dakika golu Beta ya galibiyeti getirdi; 88. dakika golu (zaten 3-0) son dakika SAYILMAZ', /B10, 90\. dakikada kazandırdı \(Beta\)/.test(g2.join(' ')) && !/A10, 88|88\. dakikada kazandırdı/.test(g1.join(' ')), g2.join(' | '));
  L.transferler = [{ etkiHafta: 2, hafta: 1, kimden: 'Alfa', kime: 'Beta', gelen: ['B7'], giden: ['A6'], nakit: 1.5, sezon: undefined }];
  const g2t = haftaGazetesi(L, 2, kur).map(x => x.metin).join(' | ');
  ok('transfer duyurusu: o haftadan once yapilan transfer, tutar kayittaki nakit (1,50)', /Transfer: Alfa, Beta takımından B7 aldı \(karşılığında A6 ve 1,50/.test(g2t) && !/Transfer/.test(haftaGazetesi(L, 1, kur).map(x => x.metin).join(' ')), g2t);
  ok('gazete (transfer cumlesi dahil) ve 11 metinlerinde kesme yok', g1.concat(g2, g2t, on1.map(x => [x.ad, x.takimAd, x.takim, x.grup].join(' '))).every(x => x.indexOf("'") < 0));

  /* C (aksam denetimi, 3 mercek): o hafta oynayip sonra kadrodan cikan (waiver a birakilan) oyuncu: ad yerine kimlik, grup 'FOR',
     temiz kale puani kayboluyordu. Birakma kaydi mevki/reyting tasir; hicbir yerde bilinmeyen oyuncu 11 e konmaz (mevki uydurulmaz). */
  {
    const L5 = JSON.parse(JSON.stringify(L));
    const a3 = L5.takimlar[0].kadro.splice(3, 1)[0];   // SLB, 1. hafta temiz kale
    L5.waiverListesi = [{ oyuncuId: a3.id, oyuncuAd: a3.ad, eskiTakim: 'A', dusenHafta: 1, oyuncuMevki: a3.mevki, oyuncuReyting: a3.reyting }];
    const L6 = JSON.parse(JSON.stringify(L5)); L6.waiverListesi = [];
    const p5 = haftaPuanlari(L5, 1, kur).find(x => x.oyuncuId === a3.id), p6 = haftaPuanlari(L6, 1, kur).find(x => x.oyuncuId === a3.id);
    ok('C: birakilan oyuncu adi ve mevkisiyle (DEF, temiz kale) yazilir; hicbir yerde yoksa 11 e konmaz', p5 && p5.ad === a3.ad && p5.grup === 'DEF' && p5.temizKale && !p6,
      JSON.stringify({ p5: p5 && [p5.ad, p5.grup, p5.temizKale], p6: p6 && [p6.ad, p6.grup] }));
  }
  /* N-6c (24 Kas ogle denetimi): (a) TAKIM: oyuncu sonradan transfer olunca gecmis haftanin 11inde YENI takimi yaziliyordu
     (takim adi bugunku kadrodan). Mac kaydindaki taraf esas. (b) MEVKI: denetim "motordan farkli" dedi — oyunun KENDI 4-4-2si
     (dizilis.js) orta sahaya SLK-OS-OS-SGK koyar, SNT yuvasi ikinci tercih OOS alir; gruplama buna uymali (kaymasin diye sinama). */
  {
    const L2 = JSON.parse(JSON.stringify(L));
    const a9 = L2.takimlar[0].kadro.splice(9, 1)[0]; L2.takimlar[1].kadro.push(a9);   // a9 1. haftadan sonra Beta ya gecti
    const p = haftaPuanlari(L2, 1, kur).find(x => x.oyuncuId === 'a9');
    ok('N-6c: transfer olan oyuncu gecmis haftada OYNADIGI takimla yazilir (Alfa, Beta degil)', p && p.takim === 'A' && p.takimAd === 'Alfa', JSON.stringify(p && [p.takim, p.takimAd]));
    const d442 = DIZILISLER.find(d => d.kod === '442');
    const hat = y => y.ad === 'KL' ? 'KL' : y.y >= 65 ? 'DEF' : y.y >= 40 ? 'OS' : 'FOR';
    const uymayan = [];
    for (const yv of d442.yuvalar) for (const m of yv.ister) { const beklenen = hat(d442.yuvalar.find(z => z.ister[0] === m) || yv); if (grup(m) !== beklenen) uymayan.push(m + ':' + grup(m) + '≠' + beklenen); }
    ok('N-6c: mevki gruplari oyunun kendi 4-4-2 yuvalariyla ayni (SLK/SGK orta saha, OOS forvet yedegi)', uymayan.length === 0, uymayan.join(' ') || 'hepsi uyuyor');
  }
  { const K3 = JSON.parse(JSON.stringify(L)); delete K3.transferler; K3.sonuclar[0].olaylar.push({ tur: 'kirmizi', oyuncuId: 'a3', oyuncu: 'A3', takim: 'A', dakika: 80 });
    const g = haftaGazetesi(K3, 1, kur).map(x => x.metin).join(' | ');
    ok('1c: ayni haftada iki kirmizi tek satir, sirayla ve dakikalariyla', /Kırmızı kartlar: B2 \(Beta, 70\. dakika\), A3 \(Alfa, 80\. dakika\)\./.test(g) && (g.match(/Kırmızı kart/g) || []).length === 1, g); }
  /* HABER KAPISI (26 Kas 2026, DERINLIK-PLANI 1a): bozuk kayittan gazete cumlesi cikmaz, cokme yok. */
  {
    const K2 = JSON.parse(JSON.stringify(L)); delete K2.transferler;
    const kopya = f => { const x = JSON.parse(JSON.stringify(K2)); f(x); return x; };
    const yaz = (lg, hf) => { try { return haftaGazetesi(lg, hf, kur).map(x => x.metin).join(' | '); } catch (e) { return 'COKTU ' + e.message; } };
    const b1 = yaz(kopya(x => { x.sonuclar[0].evGol = '4'; }), 1), b2 = yaz(kopya(x => { delete x.sonuclar[0].olaylar[4].dakika; }), 1), b3 = yaz(kopya(x => { x.sonuclar[0].olaylar[4].oyuncu = '-'; }), 1);
    const b4 = yaz(kopya(x => { x.transferler = [{ etkiHafta: 2, kime: 'Beta', gelen: ['B7'], nakit: 'abc' }]; }), 2), b5 = yaz(kopya(x => { delete x.takimlar[1].ad; }), 1), temiz = yaz(K2, 1);
    ok('5 bozuk kayit: bozuk skor hic cumle vermez; dakikasiz ya da adsiz kirmizi, kimsiz transfer, adsiz takim cumlesi cikmaz; temiz kayit dort cumle',
      b1 === '' && !/Kırmızı|COKTU/.test(b2) && /Haftanın skoru/.test(b2) && !/Kırmızı|COKTU/.test(b3) && !/Transfer|COKTU/.test(b4) && !/Haftanın skoru|gol attı|Kırmızı|COKTU/.test(b5) && /Lider: Alfa/.test(b5) && temiz.split(' | ').length === 4,
      [b1, b2, b3, b4, b5, temiz].join(' || '));
  }
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}
