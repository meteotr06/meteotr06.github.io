// KULUP TARIHI + KUPA DOLABI — ARASTIRMA-EN-IYILER ilk 10'un 6. maddesi (Football Chairman Pro 2 emsali). 24 Kas 2026.
// OLCULEN KUSUR (24 Kas): yeni sezona gecerken `lig.sonuclar = []` yapiliyordu ve biten sezon HICBIR YERE yazilmiyordu —
// sampiyonluklar, siralar, krallar her sezon sonunda kayboluyordu. Bu modul biten sezonun KISA OZETINI arsivler
// (butun maclar degil: kayit sismesin) ve kupa dolabi / kulup tarihi / rekorlar bu arsivden URETILIR.
// SAF: ozet yalniz lig.sonuclar + puan tablosundan; ayni sonuclar = ayni ozet (sil -> uret -> ayni). Ekran GPT'nin (K-108).

import { ciftOzeti } from './rakiplik.js?v=1797931339';
import { puanDurumu, kralliklar } from './lig.js?v=1797931339';
import { macBeklentisi } from './gelenkutusu.js?v=1797931339';

/** Biten sezonun ozeti (henuz arsivlemez). */
export function sezonOzeti(lig, kurallar) {
  const tablo = puanDurumu(lig, kurallar);
  const kr = kralliklar(lig);
  const takimlar = {};
  tablo.forEach((t, i) => { takimlar[t.id] = { sira: i + 1, ad: t.ad, O: t.O, G: t.G, B: t.B, M: t.M, A: t.A, Y: t.Y, P: t.P, enBuyukGalibiyet: null, enUzunGalibiyetSerisi: 0 }; });
  /* DERINLIK 2 (26 Kas): sezon basi beklenen puan arsive (yalniz bu sezonun hedefi varsa; eski kayitta alan yok) */
  const bk = lig.beklenti && lig.beklenti.sezon === (lig.sezon || null) ? lig.beklenti.puan || {} : {};
  for (const id in takimlar) if (Number.isFinite(Number(bk[id]))) takimlar[id].beklenen = Number(bk[id]);
  // Rekorlar: takim basina en buyuk galibiyet ve en uzun galibiyet serisi (hafta sirasiyla)
  const maclar = (lig.sonuclar || []).slice().sort((a, b) => (Number(a.hafta) || 0) - (Number(b.hafta) || 0));
  const seri = {};
  for (const m of maclar) {
    for (const [id, b, r, rakip] of [[m.ev, m.evGol, m.depGol, m.dep], [m.dep, m.depGol, m.evGol, m.ev]]) {
      const t = takimlar[id]; if (!t) continue;
      if (b > r) {
        seri[id] = (seri[id] || 0) + 1; t.enUzunGalibiyetSerisi = Math.max(t.enUzunGalibiyetSerisi, seri[id]);
        const fark = b - r, eb = t.enBuyukGalibiyet;
        if (!eb || fark > eb.fark || (fark === eb.fark && b > eb.atilan)) t.enBuyukGalibiyet = { fark, atilan: b, yenilen: r, rakip: (takimlar[rakip] || {}).ad || rakip, hafta: m.hafta };
      } else seri[id] = 0;
    }
  }
  const ilk = x => x && x[0] ? { oyuncuId: x[0].oyuncuId, ad: x[0].ad, takim: x[0].takim, n: x[0].n } : null;
  return { sezon: lig.sezon || null, macSayisi: maclar.length, sampiyon: tablo[0] ? tablo[0].id : null,
    golKrali: ilk(kr.gol), asistKrali: ilk(kr.asist), takimlar,
    /* sezon sonu kupası (16 Ara 2026; tasarim-7 motor-asil.js): bittiyse şampiyon ve finalist arşive */
    kupa: lig.kupa && lig.kupa.sezon === (lig.sezon || null) && lig.kupa.bitti ? { sampiyon: lig.kupa.sampiyon, finalist: lig.kupa.finalist } : null };
}

/* SONRAKI SEZON ADI (N-6g, 24 Kas aksam). */
/* Eskiden btnYeniSezon yalniz kurallar.sezon'dan turetiyordu; kurallar sifirlaninca ad geri gidiyor ve ARSIVDEKI bir sezonla
   cakisiyordu. Simdi: lig sezonu, kurallar sezonu, arsiv ve gelisim defterindeki BUTUN yillarin en buyugu + 1. */
export function sonrakiSezonAdi(lig, kurallar) {
  const yillar = [(lig && lig.sezon), (kurallar && kurallar.sezon)]
    .concat(((lig && lig.sezonArsivi) || []).map(x => x && x.sezon))
    .concat((((lig && lig.gelisimDefteri) || {}).islenenSezonlar) || [])
    .map(x => Number(String(x || '').slice(0, 4))).filter(y => Number.isFinite(y) && y > 1900);
  const yil = yillar.length ? Math.max.apply(null, yillar) : 2026;
  return (yil + 1) + '-' + String(yil + 2).slice(2);
}

/** Yeni sezona GECMEDEN once cagrilir. Ayni sezon iki kez arsivlenmez. */
export function sezonuArsivle(lig, kurallar) {
  if (!lig || !(lig.sonuclar || []).length) return { arsivlendi: false, sebep: 'oynanmış maç yok' };
  lig.sezonArsivi = lig.sezonArsivi || [];
  const sezon = lig.sezon || null;
  if (lig.sezonArsivi.some(x => x.sezon === sezon)) return { arsivlendi: false, sebep: 'bu sezon zaten arşivde' };
  const oz = sezonOzeti(lig, kurallar);
  oz.ciftler = ciftOzeti(lig);   // DUNYA-5: rakiplik sezonlar arasi yasar (28 cift ~2 KB)
  const ani = kulupSezonAni(lig, 'ben'); if (ani) oz.benim = ani;
  try { const mz = sezonMuzesi(lig, 'ben', kurallar); if (mz.length) oz.muze = mz; } catch (e) { /* muze yazilamazsa arsiv yine yazilir */ }
  lig.sezonArsivi.push(oz);
  for (const t of lig.takimlar || []) for (const o of (t && t.kadro) || []) if (o) o.ks = t.id + ':' + ((kadrodaKacSezon(o, t.id) || 0) + 1);   // KAYIT TOHUMU: kadroda kac sezon (takim degisince kendiliginden gecersiz)
  return { arsivlendi: true, ozet: oz };
}

/** KAYIT TOHUMU (26 Kas 2026): kulubun o sezonki anisi (<= 320 karakter). Yalniz kayittan; bilinmeyen alan YAZILMAZ. */
export function kulupSezonAni(lig, id) {
  const t = ((lig && lig.takimlar) || []).find(x => x && x.id === id); if (!t) return null;
  const maclar = (lig.sonuclar || []).filter(m => m && (m.ev === id || m.dep === id) && Number.isFinite(Number(m.evGol)) && Number.isFinite(Number(m.depGol))); if (!maclar.length) return null;
  const gol = new Map(), oy = new Map(), ad = new Map((t.kadro || []).filter(Boolean).map(o => [o.id, o.ad])); let doruk = null;
  for (const m of maclar) {
    const ev = m.ev === id, a = Number(ev ? m.evGol : m.depGol), y = Number(ev ? m.depGol : m.evGol), r = ev ? m.dep : m.ev;
    if (a > y && (!doruk || a - y > doruk[1] - doruk[2] || (a - y === doruk[1] - doruk[2] && a > doruk[1]))) doruk = [r, a, y, m.hafta];
    for (const e of m.olaylar || []) if (e && e.tur === 'gol' && e.takim === id && e.oyuncuId) { gol.set(e.oyuncuId, (gol.get(e.oyuncuId) || 0) + 1); if (e.oyuncu) ad.set(e.oyuncuId, e.oyuncu); }
    for (const k of (ev ? m.evOnbirId : m.depOnbirId) || []) oy.set(k, (oy.get(k) || 0) + 1);
  }
  const ust = m => { const l = [...m].sort((x, y) => y[1] - x[1] || (String(x[0]) < String(y[0]) ? -1 : 1))[0]; return l && ad.get(l[0]) ? [ad.get(l[0]), l[1]] : undefined; };
  const s = maclar[maclar.length - 1], sev = s.ev === id, o = {};
  const g = ust(gol), n = ust(oy); if (g) o.g = g; if (n) o.o = n; if (doruk) o.d = doruk;
  o.s = [sev ? s.dep : s.ev, Number(sev ? s.evGol : s.depGol), Number(sev ? s.depGol : s.evGol)];
  if (t.td && t.td.ad) o.h = String(t.td.ad).slice(0, 40); const rk = [t.renk1, t.renk2, t.renk3].filter(x => /^#[0-9a-f]{6}$/i.test(String(x || ''))); if (rk.length) o.r = rk;
  return JSON.stringify(o).length <= 320 ? o : Object.assign({}, o, { h: undefined });
}
/** Oyuncu bu kulupte en az kac sezon bitirdi; bilinmiyorsa null. */
export function kadrodaKacSezon(oyuncu, takimId) { const m = /^(.+):(\d+)$/.exec(String((oyuncu && oyuncu.ks) || '')); return m && m[1] === String(takimId) ? Number(m[2]) : null; }

/** Kupa dolabi: sampiyonluklar + kulubun oyuncusunun gol/asist kralliklari. */
export function kupaDolabi(lig, takimId) {
  const k = [];
  for (const s of (lig && lig.sezonArsivi) || []) {
    if (s.sampiyon === takimId) k.push({ tur: 'sampiyonluk', sezon: s.sezon, metin: s.sezon + ' lig şampiyonu' });
    if (s.kupa && s.kupa.sampiyon === takimId) k.push({ tur: 'kupa', sezon: s.sezon, metin: s.sezon + ' sezon sonu kupası şampiyonu' });
    if (s.golKrali && s.golKrali.takim === takimId) k.push({ tur: 'golKrali', sezon: s.sezon, metin: s.sezon + ' gol kralı: ' + s.golKrali.ad + ' (' + s.golKrali.n + ')' });
    if (s.asistKrali && s.asistKrali.takim === takimId) k.push({ tur: 'asistKrali', sezon: s.sezon, metin: s.sezon + ' asist kralı: ' + s.asistKrali.ad + ' (' + s.asistKrali.n + ')' });
  }
  return k;
}

/** Kulup tarihi: sezon sezon sira/puan/G-B-M ve tum zamanlar rekorlari. */
export function kulupTarihi(lig, takimId) {
  const satirlar = [], rek = { enIyiSira: null, enBuyukGalibiyet: null, enUzunGalibiyetSerisi: 0 };
  for (const s of (lig && lig.sezonArsivi) || []) {
    const t = s.takimlar && s.takimlar[takimId]; if (!t) continue;
    satirlar.push({ sezon: s.sezon, sira: t.sira, P: t.P, G: t.G, B: t.B, M: t.M, A: t.A, Y: t.Y, muze: takimId === 'ben' && Array.isArray(s.muze) ? s.muze : [] });
    if (rek.enIyiSira === null || t.sira < rek.enIyiSira) rek.enIyiSira = t.sira;
    if (t.enBuyukGalibiyet && (!rek.enBuyukGalibiyet || t.enBuyukGalibiyet.fark > rek.enBuyukGalibiyet.fark)) rek.enBuyukGalibiyet = Object.assign({ sezon: s.sezon }, t.enBuyukGalibiyet);
    rek.enUzunGalibiyetSerisi = Math.max(rek.enUzunGalibiyetSerisi, t.enUzunGalibiyetSerisi || 0);
  }
  return { satirlar, rekorlar: rek };
}

/* ══════════════════════════════════════════════════════════════════
   SEZON HIKAYESI VE MUZE (26 Kas 2026, DERINLIK-PLANI 7; G-265 O3, O5)
   Sezon bitince kulubun o sezondan EN COK 2 ani arsive (sezonArsivi[].muze) yazilir; Kulup tarihi kartinda okunur.
   Desenler YALNIZ kayittan (sonuclar, olaylar, kasaDefteri, beklenti, arsiv); bilinmeyen desen yazilmaz.
   Secim: onem x nadirlik. Nadirlik yalniz karsilastirilacak en az 20 olay varsa hesaplanir (yoksa 1) — StU: az eslesmeli desen zayif.
   Motor etkisi 0: zar yok, yalniz arsive yazar.
   ══════════════════════════════════════════════════════════════════ */
export const MUZE_AYAR = { enCokAn: 2, surprizEsik: 0.30, seriEnAz: 3, yenilmezEnAz: 5, farkEnAz: 3, golEnAz: 5, beklentiFark: 6, nadirEnAz: 20,
  onem: { surpriz: 3, seri: 2, yenilmez: 1.5, doruk: 2, golcu: 1.5, kasa: 2, rekor: 4, beklenti: 2.5 } };   // [KARAR, olculecek]

const yuzde = p => Math.round(p * 100);
const tamSkor = m => m && Number.isInteger(m.evGol) && Number.isInteger(m.depGol);
const virgul1 = x => Number(x).toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** Bu sezonun kulup anlari (aday listesi, secimsiz). Her biri {tur, veri, metin, onem, nadirlik, deger}. */
export function sezonAnlari(lig, takimId, kurallar) {
  const A = MUZE_AYAR, o = [], id = takimId;
  const ad = x => ((lig.takimlar || []).find(t => t && t.id === x) || {}).ad || null;
  const yon = (m, t) => { const ev = m.ev === t, a = ev ? m.evGol : m.depGol, y = ev ? m.depGol : m.evGol; return { a, y, r: ev ? m.dep : m.ev, h: m.hafta, s: a > y ? 'G' : a === y ? 'B' : 'M', m }; };
  const l = (lig.sonuclar || []).filter(m => tamSkor(m) && (m.ev === id || m.dep === id)).sort((a, b) => a.hafta - b.hafta).map(m => yon(m, id));
  if (!l.length) return o;
  // 1) SURPRIZ: kazanilan maclar icinde mac oncesi en dusuk kazanma ihtimali (tek kapi: macBeklentisi)
  const kaz = l.filter(x => x.s === 'G').map(x => ({ x, b: macBeklentisi(x.m, id) })).filter(z => z.b && Number.isFinite(z.b.kazan));
  if (kaz.length) {
    const en = kaz.slice().sort((p, q) => p.b.kazan - q.b.kazan || p.x.h - q.x.h)[0];
    if (en.b.kazan < A.surprizEsik && ad(en.x.r)) {
      const tum = [];
      for (const m of (lig.sonuclar || []).filter(tamSkor)) for (const t of [m.ev, m.dep]) { const z = yon(m, t); if (z.s === 'G') { const b = macBeklentisi(m, t); if (b && Number.isFinite(b.kazan)) tum.push(b.kazan); } }
      const nad = tum.length >= A.nadirEnAz ? 1 + (1 - tum.filter(p => p <= en.b.kazan).length / tum.length) * 2 : 1;
      o.push({ tur: 'surpriz', onem: A.onem.surpriz, nadirlik: nad, veri: { h: en.x.h, r: ad(en.x.r), a: en.x.a, y: en.x.y, p: yuzde(en.b.kazan) },
        metin: en.x.h + '. hafta ' + ad(en.x.r) + ' ' + en.x.a + '-' + en.x.y + ': maç öncesi kazanma ihtimali %' + yuzde(en.b.kazan) + ' idi.' });
    }
  }
  // 2) SERI ve 3) YENILMEZLIK (hafta sirasiyla; bay haftasi seriyi bozmaz)
  const seri = f => { let en = { n: 0 }, c = 0, bas = null; for (const x of l) { if (f(x)) { if (!c) bas = x.h; c++; if (c > en.n) en = { n: c, bas, son: x.h }; } else c = 0; } return en; };
  const g = seri(x => x.s === 'G'), yn = seri(x => x.s !== 'M');
  if (g.n >= A.seriEnAz) o.push({ tur: 'seri', onem: A.onem.seri * g.n / A.seriEnAz, nadirlik: 1, veri: g, metin: g.n + ' maç üst üste galibiyet (' + g.bas + '-' + g.son + '. hafta).' });
  if (yn.n >= A.yenilmezEnAz && yn.n > g.n) o.push({ tur: 'yenilmez', onem: A.onem.yenilmez * yn.n / A.yenilmezEnAz, nadirlik: 1, veri: yn, metin: yn.n + ' maç yenilmezlik (' + yn.bas + '-' + yn.son + '. hafta).' });
  // 4) DORUK: en farkli galibiyet
  const d = l.filter(x => x.s === 'G').sort((p, q) => (q.a - q.y) - (p.a - p.y) || q.a - p.a || p.h - q.h)[0];
  if (d && d.a - d.y >= A.farkEnAz && ad(d.r)) o.push({ tur: 'doruk', onem: A.onem.doruk * (d.a - d.y) / A.farkEnAz, nadirlik: 1, veri: { h: d.h, r: ad(d.r), a: d.a, y: d.y }, metin: 'En farklı galibiyet: ' + d.a + '-' + d.y + ' ' + ad(d.r) + ' (' + d.h + '. hafta).' });
  // 5) GOLCU: kulubun bu sezonki golcusu (olaylardan)
  const gol = new Map(), adi = new Map();
  for (const x of l) for (const e of x.m.olaylar || []) if (e && e.tur === 'gol' && e.takim === id && e.oyuncuId) { gol.set(e.oyuncuId, (gol.get(e.oyuncuId) || 0) + 1); if (e.oyuncu) adi.set(e.oyuncuId, e.oyuncu); }
  const gk = [...gol].sort((p, q) => q[1] - p[1] || (String(p[0]) < String(q[0]) ? -1 : 1))[0];
  if (gk && gk[1] >= A.golEnAz && adi.get(gk[0])) o.push({ tur: 'golcu', onem: A.onem.golcu * gk[1] / A.golEnAz, nadirlik: 1, veri: { ad: adi.get(gk[0]), n: gk[1] }, metin: adi.get(gk[0]) + ' sezonu ' + gk[1] + ' golle bitirdi.' });
  // 6) KASA DONUMU: bu sezon kasa eksiden artiya ilk dondugu hafta
  const kd = (lig.kasaDefteri || []).filter(k => k && (k.sezon === undefined || k.sezon === (lig.sezon || null))).sort((a, b) => a.hafta - b.hafta);
  let once = null;
  for (const k of kd) {
    const h = (k.hareket || []).find(z => z && z.takim === id); if (!h || !Number.isFinite(Number(h.kasa))) continue;
    const v = Number(h.kasa); if (once !== null && once < 0 && v >= 0) { o.push({ tur: 'kasa', onem: A.onem.kasa, nadirlik: 1, veri: { h: k.hafta }, metin: 'Kasa ' + k.hafta + '. haftada artıya döndü.' }); break; }
    once = v;
  }
  // 7) KULUP REKORU ve 8) BEKLENTININ COK USTU (puan tablosundan)
  try {
    const tb = puanDurumu(lig, kurallar), ben = tb.find(t => t.id === id);
    const arsiv = (lig.sezonArsivi || []).map(s => s && s.takimlar && s.takimlar[id]).filter(Boolean), oncekiEn = arsiv.length ? Math.max(...arsiv.map(t => Number(t.P) || 0)) : null;
    if (ben && oncekiEn !== null && ben.P > oncekiEn) o.push({ tur: 'rekor', onem: A.onem.rekor, nadirlik: 1, veri: { P: ben.P, once: oncekiEn }, metin: 'Kulüp rekoru: ' + ben.P + ' puan (önceki en iyi ' + oncekiEn + ').' });
    const bk = lig.beklenti && lig.beklenti.sezon === (lig.sezon || null) && lig.beklenti.puan ? Number(lig.beklenti.puan[id]) : NaN;
    if (ben && Number.isFinite(bk) && ben.P - bk >= A.beklentiFark) o.push({ tur: 'beklenti', onem: A.onem.beklenti * (ben.P - bk) / A.beklentiFark, nadirlik: 1, veri: { P: ben.P, bk }, metin: 'Sezon başında beklenen ' + virgul1(bk) + ' puan, alınan ' + ben.P + '.' });
  } catch (e) { /* tablo kurulamadi: bu iki desen yazilmaz */ }
  return o.map(x => Object.assign(x, { deger: Math.round(x.onem * x.nadirlik * 1000) / 1000 }));
}

/** Muzeye girecek en cok 2 an (her turden en cok bir). Arsive yalniz {tur, metin, veri} yazilir. */
export function sezonMuzesi(lig, takimId, kurallar) {
  return sezonAnlari(lig, takimId, kurallar).sort((a, b) => b.deger - a.deger || (a.tur < b.tur ? -1 : 1)).slice(0, MUZE_AYAR.enCokAn).map(x => ({ tur: x.tur, metin: x.metin, veri: x.veri }));
}

/* ───────────────────────── SINAMA ───────────────────────── */
export function kulupTarihiSinamasi() {
  const s = [];
  const ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  const kur = { puan: { galibiyet: 3, beraberlik: 1, maglubiyet: 0 } };
  const mk = (h, ev, dep, eg, dg, olaylar) => ({ hafta: h, ev, dep, evGol: eg, depGol: dg, olaylar: olaylar || [] });
  const L = { sezon: '2026-27', takimlar: [{ id: 'A', ad: 'Alfa' }, { id: 'B', ad: 'Beta' }, { id: 'C', ad: 'Gama' }],
    sonuclar: [mk(1, 'A', 'B', 3, 0, [{ tur: 'gol', oyuncuId: 'a9', oyuncu: 'Ali', takim: 'A' }, { tur: 'gol', oyuncuId: 'a9', oyuncu: 'Ali', takim: 'A' }]),
      mk(2, 'C', 'A', 0, 1), mk(3, 'B', 'C', 2, 2), mk(4, 'A', 'C', 1, 1), mk(5, 'B', 'A', 0, 5)] };
  const o1 = sezonOzeti(L, kur), o2 = sezonOzeti(JSON.parse(JSON.stringify(L)), kur);
  ok('ozet kayittan yeniden uretilir (ayni sonuclar = ayni ozet)', JSON.stringify(o1) === JSON.stringify(o2));
  const A = o1.takimlar.A;
  ok('sezon toplami = mac toplamlari (A: 4 mac, 3G 1B, 10-1, 10 puan, sampiyon)', A.O === 4 && A.G === 3 && A.B === 1 && A.A === 10 && A.Y === 1 && A.P === 10 && o1.sampiyon === 'A',
     JSON.stringify(A));
  ok('rekorlar: en buyuk galibiyet 5-0 (Beta), en uzun seri 2 (4. haftadaki beraberlik keser)', A.enBuyukGalibiyet && A.enBuyukGalibiyet.fark === 5 && A.enBuyukGalibiyet.rakip === 'Beta' && A.enUzunGalibiyetSerisi === 2,
     JSON.stringify(A.enBuyukGalibiyet) + ' seri ' + A.enUzunGalibiyetSerisi);
  const r1 = sezonuArsivle(L, kur), r2 = sezonuArsivle(L, kur);
  ok('arsivlenir, ayni sezon iki kez arsivlenmez', r1.arsivlendi && !r2.arsivlendi && L.sezonArsivi.length === 1);
  L.sezon = '2027-28'; L.sonuclar = [mk(1, 'B', 'A', 2, 0)]; sezonuArsivle(L, kur);
  const d = kupaDolabi(L, 'A'), tr = kulupTarihi(L, 'A');
  ok('kupa dolabi: 2026-27 sampiyonlugu + gol krali (Ali 2)', d.length === 2 && d[0].tur === 'sampiyonluk' && /Ali \(2\)/.test(d[1].metin), JSON.stringify(d));
  ok('kulup tarihi iki sezon, en iyi sira 1, rekor sezonlar arasi korunur', tr.satirlar.length === 2 && tr.rekorlar.enIyiSira === 1 && tr.rekorlar.enBuyukGalibiyet.fark === 5,
     JSON.stringify(tr));
  { /* KAYIT TOHUMLARI */
    const c = L.sezonArsivi[0].ciftler, top = Object.values(c).reduce((x, k) => x + k[3][0] + k[3][1] + k[3][2], 0), g = Object.entries(c).reduce((x, [a, k]) => x + k[3][3] + k[3][4], 0);
    ok('tohum: ciftlerde G+B+M toplami = mac sayisi, gol toplami = maclardaki gol', top === Object.values(c).reduce((x, k) => x + k[1], 0) && g === 2 * 0 + [...Object.values(L.sezonArsivi[0].takimlar)].reduce((x, t) => x + t.A, 0), top + ' / ' + g);
    const bm = { sezon: 's', takimlar: [{ id: 'ben', ad: 'Ben', renk1: '#112233', renk2: 'kirmizi', td: { ad: 'Hoca Bey' }, kadro: [{ id: 'p', ad: 'Pele' }, { id: 'q', ad: 'Kemal' }] }, { id: 'x', ad: 'X', kadro: [{ id: 'z', ad: 'Z' }] }], sonuclar: [{ hafta: 1, ev: 'ben', dep: 'x', evGol: 3, depGol: 0, evOnbirId: ['p', 'q'], olaylar: [{ tur: 'gol', takim: 'ben', oyuncuId: 'p', oyuncu: 'Pele' }, { tur: 'gol', takim: 'ben', oyuncuId: 'p' }, { tur: 'gol', takim: 'x', oyuncuId: 'z' }] }, { hafta: 2, ev: 'x', dep: 'ben', evGol: 2, depGol: 1, depOnbirId: ['q'], olaylar: [] }] };
    const a = kulupSezonAni(bm, 'ben'); ok('tohum: ani yalniz kayittan (golcu Pele 2, en cok oynayan Kemal 2, doruk 3-0, son mac 1-2, bozuk renk yazilmaz)', JSON.stringify(a) === JSON.stringify({ g: ['Pele', 2], o: ['Kemal', 2], d: ['x', 3, 0, 1], s: ['x', 1, 2], h: 'Hoca Bey', r: ['#112233'] }), JSON.stringify(a));
    ok('tohum: macsiz ya da takimsiz ani yok; ani 320 karakteri asmaz', kulupSezonAni({ takimlar: [{ id: 'ben' }], sonuclar: [] }, 'ben') === null && kulupSezonAni(null, 'ben') === null && JSON.stringify(a).length <= 320);
    const q0 = { id: 'q', ks: 'ben:2' }; ok('tohum: kadroda kac sezon; takim degisince bilinmez, bozuk kayit null', kadrodaKacSezon(q0, 'ben') === 2 && kadrodaKacSezon(q0, 'x') === null && kadrodaKacSezon({ ks: 'bozuk' }, 'ben') === null && kadrodaKacSezon(null, 'ben') === null);
    const oz2 = sezonuArsivle(bm, kur); ok('tohum: arsivlenince her oyuncuya kulubuyle 1, ikinci sezonda 2; transfer olana yeniden 1', oz2.arsivlendi && bm.takimlar[0].kadro[0].ks === 'ben:1' && bm.sezonArsivi[0].benim.g[0] === 'Pele' && (() => { bm.sezon = 't'; const p = bm.takimlar[0].kadro.shift(); bm.takimlar[1].kadro.push(p); sezonuArsivle(bm, kur); return p.ks === 'x:1' && bm.takimlar[0].kadro[0].ks === 'ben:2'; })()); }
  ok('bos sezon arsivlenmez', !sezonuArsivle({ sezon: 'x', takimlar: [], sonuclar: [] }, kur).arsivlendi);
  ok('metinlerde kesme yok', d.every(x => x.metin.indexOf("'") < 0));
  /* N-6g: kurallar sifirlaninca (kurallar.sezon varsayilana doner) yeni sezon ESKI bir adi aliyordu -> arsiv, gelisim
     (islenenSezonlar), tavir hakki, odul anahtari sezon adiyla calisir ve sessizce atlar. Ad lig + arsivden turemeli. */
  /* N-6h: gol krali takimi ILK golunu attigi takimdan geliyordu; sezon icinde transfer olan oyuncu eski takimina yaziliyordu.
     En cok gol attigi takim esas (esitlikte son gol attigi). */
  const Lk = { sezon: 'S', takimlar: [{ id: 'A', ad: 'Alfa' }, { id: 'B', ad: 'Beta' }], sonuclar: [
    mk(1, 'A', 'B', 1, 0, [{ tur: 'gol', oyuncuId: 'p', oyuncu: 'Pel', takim: 'A' }]),
    mk(2, 'B', 'A', 2, 0, [{ tur: 'gol', oyuncuId: 'p', oyuncu: 'Pel', takim: 'B' }, { tur: 'gol', oyuncuId: 'p', oyuncu: 'Pel', takim: 'B' }])] };
  const gk = sezonOzeti(Lk, kur).golKrali;
  ok('N-6h: sezon icinde transfer olan gol krali EN COK gol attigi takima yazilir (A 1, B 2 -> B)', gk && gk.takim === 'B' && gk.n === 3, JSON.stringify(gk));
  const Ls = { sezon: '2028-29', sezonArsivi: [{ sezon: '2026-27' }, { sezon: '2027-28' }], gelisimDefteri: { islenenSezonlar: ['2026-27', '2027-28'] } };
  const yeni = sonrakiSezonAdi(Ls, { sezon: '2026-27' });
  ok('N-6g: kurallar sifirlansa da yeni sezon adi ONCEKILERDEN biriyle cakismaz (2028-29 -> 2029-30)', yeni === '2029-30', yeni);
  ok('N-6g: normal gecis bozulmaz (2026-27 -> 2027-28) ve kayitsiz lig 2026 dan baslar', sonrakiSezonAdi({ sezon: '2026-27' }, { sezon: '2026-27' }) === '2027-28' && sonrakiSezonAdi({}, {}) === '2027-28',
    sonrakiSezonAdi({ sezon: '2026-27' }, { sezon: '2026-27' }) + ' / ' + sonrakiSezonAdi({}, {}));
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}
