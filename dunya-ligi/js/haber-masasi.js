/* ══════════════════════════════════════════════════════════════════
   HABER MASASI SIRASI — 26 Kasim 2026 (DERINLIK-PLANI Sira 1b; G-265 O2)

   NEDEN: Gazete her hafta ayni sirayla (skor, hat-trick, son dakika, kart,
   transfer, lider) ve sinirsiz yaziyordu; onemli olan ile siradan olan
   ayni agirlikta, "Lider: X" her hafta ayni satir.
   KURAL (Helsinki haber degeri): deger = AYKIRILIK x ONEM.
     Aykirilik: degerin AYNI turden degerlerin bu sezonki dagiliminda
     ceyrekler arasi araliga gore uzakligi (1 = siradan; az veri -> 1).
     Surpriz bileseni gelenkutusu.macBeklentisi kuyruk olasiligi AYNEN
     (ikinci surpriz tanimi yok, tek kapi).
     Onem: kendi kulup, derbi, lider, son haftalar (MASA_AYAR.onem).
   Cikti: en yuksek = MANSET (cekirdek); uydu en cok 4 ve cekirdegin
   %20sinin altina inince durur. Zar YOK: ayni kayit ayni sira.
   ══════════════════════════════════════════════════════════════════ */
import { macBeklentisi } from './gelenkutusu.js?v=1797966499';
import { derbiMi, rakiplikleriHesapla } from './rakiplik.js?v=1797966499';
import { puanDurumu } from './lig.js?v=1797966499';

export const MASA_AYAR = { uyduEnCok: 4, uyduEsigi: 0.2, enAzDagilim: 8, sonHaftaSayisi: 3,
  onem: { benim: 3, derbi: 2, lider: 1.5, sonHaftalar: 1.5 },
  turOnemi: { kart: 0.6 },   // 100 sezon olcumu: kirmizi kart haftalarin %14unde mansetti, kendi takimin beklenmedik yenilgisinin bile onunde [KARAR, olculdu]
  lider: { yeni: 2, ayni: 0.5 },
  hoca: 3 };   // DERINLIK 15 (olculdu 40 sezon, 102 degisim): 2 -> gazetede %78 (manset %2) · 3 -> %93 (manset %15, haftalarin %2,7si) · 4 -> %98 (manset %29). 3: cogu gorunur, haftanin mansetini nadiren alir [KARAR]   // "Lider: X" her hafta tekrar eder; yeni lider haberdir [KARAR, olculecek]

/** Dogrusal aradegerli ceyrekler [Q1, Q2, Q3]. */
export function ceyrekler(l) {
  const a = l.slice().sort((x, y) => x - y), q = p => { const i = (a.length - 1) * p, lo = Math.floor(i), hi = Math.ceil(i); return a[lo] + (a[hi] - a[lo]) * (i - lo); };
  return a.length ? [q(.25), q(.5), q(.75)] : [0, 0, 0];
}
/** 1 = siradan; ustu, ortancadan ceyrekler arasi aralik cinsinden uzaklik. Dagilim enAzDagilim altindaysa 1.
 *  enAz: aralik tabani (sezon basinda aralik 0,25 iken 2-0 bes kat sisiyordu; olculdu). */
export function aykirilik(x, dagilim, enAz) {
  if (!Number.isFinite(x)) return 0;
  const d = (dagilim || []).filter(Number.isFinite);
  if (d.length < MASA_AYAR.enAzDagilim) return 1;
  const [a, b, c] = ceyrekler(d);
  return 1 + Math.max(0, (x - b) / (Math.max(c - a, enAz > 0 ? enAz : 0) || 1));
}

const tamMi = m => m && Number.isInteger(m.evGol) && Number.isInteger(m.depGol);
const kuyruk = m => { const b = macBeklentisi(m, m.ev); return b && b.sonuc > 0 ? b : null; };

/**
 * Gazete adaylarini (kanitli) puanlar ve SIRALAR; kesmez (kapi once gecer, sonra haberKes).
 * Her adaya: ayk, onem, deger, mac (lig.sonuclar sirasi ya da null).
 */
export function haberSirala(adaylar, lig, hafta, kurallar, benimId) {
  const ben = benimId || 'ben', A = MASA_AYAR;
  const sezon = (lig.sonuclar || []).filter(m => tamMi(m) && m.hafta <= hafta);
  const fark = sezon.map(m => Math.abs(m.evGol - m.depGol));
  const sasirma = sezon.map(m => { const b = kuyruk(m); return b ? -Math.log(b.sonuc) : NaN; });
  const encok = sezon.map(m => { const n = {}; let e = 0; for (const o of m.olaylar || []) if (o && o.tur === 'gol' && o.oyuncuId) e = Math.max(e, n[o.oyuncuId] = (n[o.oyuncuId] || 0) + 1); return e; });
  const dakika = [].concat(...sezon.map(m => (m.olaylar || []).filter(o => o && o.tur === 'gol' && Number.isFinite(o.dakika)).map(o => o.dakika)));
  const kirmizi = [].concat(...sezon.map(m => [m.ev, m.dep].map(t => (m.olaylar || []).filter(o => o && o.tur === 'kirmizi' && o.takim === t).length)));
  const nakit = (lig.transferler || []).filter(t => t && t.tur !== 'serbest' && (!t.sezon || !lig.sezon || t.sezon === lig.sezon)).map(t => Math.abs(Number(t.nakit) || 0));
  let lider = null, tablo = null;
  try { lider = (puanDurumu(Object.assign({}, lig, { sonuclar: sezon }), kurallar)[0] || {}).id || null; } catch (e) { lider = null; }
  try { tablo = rakiplikleriHesapla(lig); } catch (e) { tablo = null; }
  const adId = ad => ((lig.takimlar || []).find(t => t && t.ad === ad) || {}).id;
  const benimMi = id => id === ben || !!((lig.takimlar || []).find(t => t && t.id === id && t.kullanici));
  const sonHafta = (lig.fikstur || []).length && hafta > (lig.fikstur || []).length - A.sonHaftaSayisi;

  const cikti = adaylar.map((x, sira) => {
    const k = x.kanit || {}, m = Number.isInteger(k.i) && x.tur !== 'transfer' ? (lig.sonuclar || [])[k.i] : null;
    let ayk = 1, takimlar = m ? [m.ev, m.dep] : [];
    if (x.tur === 'skor' && tamMi(m)) ayk = aykirilik(Math.abs(m.evGol - m.depGol), fark, 1);
    else if (x.tur === 'surpriz' && m) { const b = kuyruk(m); ayk = b ? aykirilik(-Math.log(b.sonuc), sasirma, 0.5) : 1; }
    else if (x.tur === 'hattrick' && m) ayk = aykirilik((m.olaylar || []).filter(o => o && o.tur === 'gol' && o.oyuncuId === k.o).length, encok, 1);
    else if (x.tur === 'sonDakika' && m) { const g = (m.olaylar || []).filter(o => o && o.tur === 'gol').map(o => o.dakika); ayk = aykirilik(Math.max(...g), dakika, 15); }
    else if (x.tur === 'kart' && Array.isArray(k.liste)) {   // birden cok kirmizi tek satir: en aykiri kart sayilir
      const l = k.liste.map(z => { const mm = (lig.sonuclar || [])[z[0]], o = mm && (mm.olaylar || [])[z[1]]; return [mm, o]; }).filter(z => z[1]);
      takimlar = [...new Set(l.map(z => z[1].takim))];
      ayk = Math.max(1, ...l.map(([mm, o]) => aykirilik((mm.olaylar || []).filter(z => z && z.tur === 'kirmizi' && z.takim === o.takim).length, kirmizi, 1)));
    }
    else if (x.tur === 'kart' && m) { const o = (m.olaylar || [])[k.j]; takimlar = o ? [o.takim] : takimlar; ayk = aykirilik(o ? (m.olaylar || []).filter(z => z && z.tur === 'kirmizi' && z.takim === o.takim).length : 0, kirmizi, 1); }
    else if (x.tur === 'transfer') { const t = (lig.transferler || [])[k.i] || {}; takimlar = [adId(t.kimden), adId(t.kime)].filter(Boolean); ayk = aykirilik(Math.abs(Number(t.nakit) || 0), nakit, 1); }
    else if (x.tur === 'lider') { takimlar = [k.id]; ayk = /^Yeni lider/.test(x.metin || '') ? A.lider.yeni : A.lider.ayni; }
    else if (x.tur === 'hoca') { takimlar = [k.takim]; ayk = A.hoca; }
    let onem = 1;
    if (takimlar.some(benimMi)) onem *= A.onem.benim;
    if (m && tablo) { try { if (derbiMi(lig, m.ev, m.dep, tablo)) onem *= A.onem.derbi; } catch (e) { /* derbi bilinmiyor */ } }
    if (lider && (x.tur === 'lider' || takimlar.includes(lider))) onem *= A.onem.lider;
    if (sonHafta) onem *= A.onem.sonHaftalar;
    if (A.turOnemi[x.tur]) onem *= A.turOnemi[x.tur];
    return Object.assign({}, x, { ayk: Math.round(ayk * 1000) / 1000, onem, deger: Math.round(ayk * onem * 1000) / 1000, mac: m ? k.i : null, _s: sira });
  });
  cikti.sort((a, b) => b.deger - a.deger || a._s - b._s);
  return cikti.map(x => { const o = Object.assign({}, x); delete o._s; return o; });
}

/** Sirali (kapidan gecmis) listeden manset + en cok 4 uydu; uydu mansetin %20sinin altina inince biter. */
export function haberKes(sirali) {
  const l = (sirali || []).filter(Boolean);
  if (!l.length) return [];
  const ust = l[0].deger, o = [Object.assign({}, l[0], { manset: true })];
  for (const x of l.slice(1)) { if (o.length > MASA_AYAR.uyduEnCok || !(x.deger >= MASA_AYAR.uyduEsigi * ust)) break; o.push(x); }
  return o;
}

/* ─────────────────────────── SINAMA ─────────────────────────── */
export function haberMasasiSinamasi() {
  const s = [], ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  ok('ceyrekler: 1..9 -> 3, 5, 7', JSON.stringify(ceyrekler([9, 1, 5, 3, 7, 2, 8, 4, 6])) === '[3,5,7]');
  ok('aykirilik: siradan 1, ortancanin altinda 1, uc deger buyur; az veri 1', aykirilik(5, [1, 2, 3, 4, 5, 6, 7, 8, 9]) === 1 && aykirilik(2, [1, 2, 3, 4, 5, 6, 7, 8, 9]) === 1 && aykirilik(13, [1, 2, 3, 4, 5, 6, 7, 8, 9]) === 3 && aykirilik(13, [1, 2, 3]) === 1);
  ok('aykirilik: ceyrekler arasi aralik 0 iken 1 ile bolunur (sonsuz yok); aralik tabani dar dagilimda sismeyi keser', aykirilik(1, [0, 0, 0, 0, 0, 0, 0, 0, 0]) === 2 && aykirilik(2, [0, 0, 0, 1, 1, 1, 1, 1, 1, 2], 1) === 2 && aykirilik(2, [0, 0, 0, 1, 1, 1, 1, 1, 1, 2]) > 2.3);
  const kur = { puan: { galibiyet: 3, beraberlik: 1, maglubiyet: 0 } };
  const T = ['ben', 'a', 'b', 'c', 'd', 'e'].map(id => ({ id, ad: id.toUpperCase() + ' Spor', kullanici: id === 'ben' }));
  const mac = (h, ev, dep, eg, dg) => ({ hafta: h, ev, dep, evGol: eg, depGol: dg, olaylar: [] });
  const L = { takimlar: T, fikstur: new Array(10).fill(0), sonuclar: [mac(1, 'a', 'b', 1, 0), mac(1, 'c', 'd', 0, 0), mac(1, 'ben', 'e', 1, 1), mac(2, 'a', 'c', 2, 1), mac(2, 'b', 'd', 1, 1), mac(2, 'e', 'ben', 0, 1), mac(3, 'a', 'd', 1, 0), mac(3, 'b', 'c', 2, 2), mac(3, 'ben', 'e', 4, 0), mac(3, 'c', 'e', 5, 0)] };
  const ad = [{ tur: 'skor', metin: 'x', kanit: { i: 9 } }, { tur: 'skor', metin: 'y', kanit: { i: 8 } }, { tur: 'lider', metin: 'Lider: A Spor (9 puan).', kanit: { id: 'a' } }];
  const r1 = haberSirala(ad, L, 3, kur, 'ben'), r2 = haberSirala(ad, L, 3, kur, 'ben');
  ok('ayni kayit iki kosuda ayni sira ve deger (zar yok)', JSON.stringify(r1) === JSON.stringify(r2));
  ok('kendi kulubun 4-0 i, baskasinin 5-0 inin onunde (onem 3); ayni lider en sonda', r1[0].metin === 'y' && r1[1].metin === 'x' && r1[2].tur === 'lider', r1.map(x => x.tur + ':' + x.metin + ':' + x.ayk + 'x' + x.onem).join(' '));
  ok('mutasyon: ayni lider 0,5, yeni lider 2 aykirilik', r1[2].ayk === 0.5 && haberSirala([{ tur: 'lider', metin: 'Yeni lider: A Spor (9 puan).', kanit: { id: 'a' } }], L, 3, kur, 'ben')[0].ayk === 2, String(r1[2].ayk));
  const k1 = haberKes(r1);
  ok('kesim: manset isaretli, uydu mansetin %20 si altinda kesilir', k1[0].manset === true && k1.every(x => x.deger >= 0.2 * k1[0].deger) && k1.length <= 5, k1.map(x => x.deger).join(' '));
  const cok = Array.from({ length: 9 }, (_, i) => ({ tur: 'lider', deger: 10 - i * 0.1, metin: 'L' + i }));
  ok('kesim: manset + en cok 4 uydu (9 aday -> 5)', haberKes(cok).length === 5 && haberKes([]).length === 0);
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}
