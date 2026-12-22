/* ══════════════════════════════════════════════════════════════════
   YASAYAN LIG: RAKIP HOCA DEGISIMI — 26 Kasim 2026 (DERINLIK-PLANI 15; G-257 B1, UC-Z24, Y18)

   NEDEN: Rakip kulupler donuk kuklaydi; hocalari yoktu, hic degismiyordu.
   Gercekte kotu giden kulup hocasini gonderir (Super Lig 2025-26: ilk 17
   haftada 18 kulupten 12si).
   KURAL: Yapay kulup, SU ANKI hocasi doneminde son 6 macinin (en az 4)
     ortalamasi (alinan puan - kayittaki guc beklentisi) esigin (-0,6) altinda
     kalarak IKI HAFTA UST USTE degerlendirilirse hoca degisir. Yeni hocanin
     donemi sifirdan sayilir (en az 4 mac gormeden yeniden degismez).
   TOPARLANMA BONUSU YOK: kovma cogunlukla ortalamaya donustur (van Ours 2025,
     5 buyuk lig; Y18). Yeni hoca gucu, moral, kadro DEGISTIRMEZ.
   `takim.td` YE YAZILMAZ: hocasiz kulup bugun %15 yargi hatasiyla 11 seciyor
     (teknikdirektor.js tdYargiHatasi, kondisyon.js); oraya hoca yazmak rakip
     gucunu degistirirdi. Kayit yalniz lig.hocaDefteri[takimId] = [{ad, basla, cikis, son}].
   Motor etkisi 0: zar cekmez (ad tohumlu, kendi tohumu), skor bit ayni (olculur).
   ══════════════════════════════════════════════════════════════════ */
import { alinanPuan, beklenenPuan } from './beklenti.js?v=1797966499';
import { hocaAdiUret, HOCA_AD_PARCALARI, GERCEK_KISI } from './teknikdirektor.js?v=1797966499';
import { haberKapisi } from './haber-kapisi.js?v=1797966499';

export const HOCA_AYAR = { acik: true, esik: -1.0, ustUste: 2, pencere: 6, enAz: 4, sezonEsik: -0.2, sezonEnAz: 8 };
/* SEZON BOYU HAYAL KIRIKLIGI (26 Kas 2026, G-268): gercekte (van Ours 2025, 5 lig, 264 degisim) degisimlerin %15,5'i son 3 mac
   beklentinin USTUNDEYKEN; yalniz son 6 maca bakan kuralda bu %0,2 idi. Ikinci yol: hocanin bu sezonki BUTUN donemi (en az sezonEnAz mac)
   ortalamada sezonEsik altinda. Iki yoldan biri iki hafta ust uste tutarsa degisim. Esik olculerek secildi (ARASTIRMA-G-268):
   8 ayar x 40 sezon; esik -0,6 / sezon yok -> son 3 ustundeyken %0,2 · -0,6/-0,45/6 -> %1,4 · -0,8/-0,25/6 -> %8,3 (3,63/sezon) ·
   -1,0/-0,2/6 -> %12,7 (3,93) · SECILEN -1,0/-0,2/8 -> %16,1 (2,95/sezon; gercek %15,5). */

function ayar(kurallar) { return Object.assign({}, HOCA_AYAR, (kurallar && kurallar.rakipHoca) || {}); }
function puanKurali(kurallar) {
  const p = kurallar && kurallar.puan, G = p && Number(p.galibiyet), B = p && Number(p.beraberlik), M = p && Number(p.maglubiyet);
  return [G, B, M].every(Number.isFinite) ? { G, B, M } : null;
}
const tamMi = m => m && Number.isInteger(m.evGol) && Number.isInteger(m.depGol);
const sezonu = lig => (lig && lig.sezon) || null;

/** Hocanin donemine ait mac mi: basla yoksa (ilk hoca) ya da baska sezondaysa bu sezonun butun maclari. */
function donemde(m, basla, sezon) { return !basla || (basla.sezon || null) !== sezon || Number(m.hafta) > Number(basla.hafta); }

/** Su anki hocanin doneminde, hafta dahil son `pencere` mac: {n, alinan, beklenen, fark}. En az `enAz` yoksa null. */
export function donemFarki(lig, id, kurallar, hafta, basla, pencere, enAz) {
  const p = puanKurali(kurallar), A = Object.assign(ayar(kurallar), pencere ? { pencere } : {}, enAz ? { enAz } : {}); if (!p || !lig) return null;
  const sz = sezonu(lig);
  const l = (lig.sonuclar || []).filter(m => tamMi(m) && (m.ev === id || m.dep === id) && Number(m.hafta) <= hafta && donemde(m, basla, sz))
    .sort((a, b) => Number(a.hafta) - Number(b.hafta)).map(m => [alinanPuan(m, id, p), beklenenPuan(m, id, p)]).filter(x => x[1] !== null).slice(-A.pencere);
  if (l.length < A.enAz) return null;
  const alinan = l.reduce((t, x) => t + x[0], 0), beklenen = l.reduce((t, x) => t + x[1], 0);
  return { n: l.length, alinan, beklenen, fark: (alinan - beklenen) / l.length };
}

/** Ligdeki butun hoca adlari (her sezon) + kullanicinin hocasi: yeni ad bunlardan biri OLAMAZ. */
function kullanilanAdlar(lig) {
  const s = new Set();
  for (const l of Object.values(lig.hocaDefteri || {})) for (const e of Array.isArray(l) ? l : []) if (e && e.ad) s.add(e.ad);
  for (const t of lig.takimlar || []) if (t && t.td && t.td.ad) s.add(t.td.ad);
  return s;
}

/**
 * Hafta oynandiktan SONRA (haftaOynat icinden) cagrilir. Yapay kulupleri degerlendirir, gerekirse hoca degistirir.
 * Yalniz lig.hocaDefteri yazar. Donus: bu hafta degisen [{takim, j}] (j = gonderilen hocanin defter sirasi).
 */
export function rakipHocaHaftasi(lig, kurallar, hafta) {
  const A = ayar(kurallar);
  if (!A.acik || !lig || !Array.isArray(lig.takimlar) || !Number.isInteger(hafta)) return [];
  if (lig.buyukMu) return [];   // Buyuk Lig kulup KOPYALARIYLA oynar (dunya.js buyukMu, t.kaynak): hoca kulubun kendi liginde; ikinci ad yazilmaz
  if (!lig.hocaDefteri || typeof lig.hocaDefteri !== 'object') lig.hocaDefteri = {};
  const D = lig.hocaDefteri, sz = sezonu(lig), yasak = kullanilanAdlar(lig), degisen = [];
  for (const t of lig.takimlar) {
    if (!t || t.kullanici || !t.id) continue;
    let l = D[t.id];
    if (!Array.isArray(l) || !l.length) {
      const ad = hocaAdiUret('rakip-hoca|' + t.id + '|ilk|' + sz, yasak); if (!ad) continue;
      l = D[t.id] = [{ ad, basla: null }];
    }
    const su = l[l.length - 1], f = donemFarki(lig, t.id, kurallar, hafta, su.basla), fs = donemFarki(lig, t.id, kurallar, hafta, su.basla, 1e9, A.sezonEnAz);
    const sonKotu = !!(f && f.fark <= A.esik + 1e-12), sezonKotu = !!(fs && Number.isFinite(A.sezonEsik) && fs.fark <= A.sezonEsik + 1e-12);
    su.alt = sonKotu || sezonKotu ? (Number(su.alt) || 0) + 1 : 0;
    if (su.alt < A.ustUste) { if (!su.alt) delete su.alt; continue; }
    const yeni = hocaAdiUret('rakip-hoca|' + t.id + '|' + sz + '|' + hafta, yasak); if (!yeni) continue;
    delete su.alt;
    su.cikis = { sezon: sz, hafta };
    const g = sonKotu ? f : fs;   // gerekce: once son maclar (daha somut), tutmuyorsa sezon donemi
    su.son = { tur: sonKotu ? 'son' : 'sezon', n: g.n, alinan: g.alinan, beklenen: Math.round(g.beklenen * 10) / 10 };
    l.push({ ad: yeni, basla: { sezon: sz, hafta } });
    degisen.push({ takim: t.id, j: l.length - 2 });
  }
  return degisen;
}

/** Bu hafta hocasini gonderen kulupler (gazete icin): [{takim, j, eski, yeni}]. */
export function haftaninHocaDegisimleri(lig, hafta) {
  const o = [], sz = sezonu(lig);
  for (const [takim, l] of Object.entries((lig && lig.hocaDefteri) || {})) {
    if (!Array.isArray(l)) continue;
    l.forEach((e, j) => { if (e && e.cikis && e.cikis.hafta === hafta && (e.cikis.sezon || null) === sz && l[j + 1]) o.push({ takim, j, eski: e, yeni: l[j + 1] }); });
  }
  return o;
}

/** Rakip dosyasi satiri: "Hocası Selim Okur · 8. haftadan beri" (bu sezon gelmisse) / "· 2027-28 sezonundan beri" / yalniz ad. Defter yoksa bos. */
export function hocaSatiri(lig, takimId) {
  const l = lig && lig.hocaDefteri && lig.hocaDefteri[takimId];
  const su = Array.isArray(l) && l.length ? l[l.length - 1] : null;
  if (!su || !su.ad) return '';
  const b = su.basla, sz = sezonu(lig);
  const ne = !b ? '' : (b.sezon || null) === sz ? ' · ' + b.hafta + '. haftadan beri' : (b.sezon ? ' · ' + b.sezon + ' sezonundan beri' : '');
  const once = l.length > 1 ? ' · bu kulüpte ' + l.length + '. hoca' : '';
  return 'Hocası ' + su.ad + ne + once;
}

/* ─────────────────────────── SINAMA ─────────────────────────── */
export function rakipHocaSinamasi() {
  const s = [], ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  const kur = { puan: { galibiyet: 3, beraberlik: 1, maglubiyet: 0 } };
  // Sentetik lig: A her mac %90 favori ama hep kaybediyor; B esit, C kullanici.
  const mac = (h, ev, dep, eg, dg, e, q) => ({ hafta: h, ev, dep, evGol: eg, depGol: dg, istatistik: { evGucBeklenen: e, depGucBeklenen: q } });
  const kurL = () => ({ sezon: '2030-31', takimlar: [{ id: 'A', ad: 'Aslanlar' }, { id: 'B', ad: 'Boğalar' }, { id: 'C', ad: 'Ceylanlar', kullanici: true, td: { ad: 'Hakan Barut' } }], sonuclar: [] });
  const L = kurL();
  const sonuc = [];
  for (let h = 1; h <= 8; h++) { L.sonuclar.push(mac(h, 'A', 'B', 0, 1, 3, 0.5)); sonuc.push(rakipHocaHaftasi(L, kur, h)); }
  const dA = L.hocaDefteri.A, dB = L.hocaDefteri.B;
  ok('kullanici kulubune hoca yazilmaz; yapay kuluplere ilk hoca (baslangici bilinmiyor) yazilir', !L.hocaDefteri.C && dB.length === 1 && dB[0].basla === null && !dB[0].cikis);
  // A: 4. haftada ilk kez 4 mac var ve kotu (alt 1), 5. hafta alt 2 -> degisim 5. haftada
  ok('iki hafta ust uste esigin altinda: ilk degisim 5. haftada (4 mac gorulmeden yok)', sonuc[3].length === 0 && sonuc[4].length === 1 && sonuc[4][0].takim === 'A' && dA[0].cikis.hafta === 5 && dA[1].basla.hafta === 5, JSON.stringify(sonuc.map(x => x.length)));
  ok('yeni hoca donemi sifirdan: 4 mac (6..9) gormeden yeniden degismez', !dA[1].cikis && dA.length === 2);
  ok('ayrilan hocanin son kaydi: 5 mac, 0 puan, beklenen kayittan', dA[0].son.n === 5 && dA[0].son.alinan === 0 && dA[0].son.beklenen > 10, JSON.stringify(dA[0].son));
  ok('adlar: ligde tekrar yok, kullanicinin hocasi verilmez, gercek kisi adi verilmez', new Set([...dA, ...dB].map(e => e.ad)).size === 3 && ![...dA, ...dB].some(e => e.ad === 'Hakan Barut' || e.ad === 'Tolga Zengin'));
  // Belirlenim: ayni kayit ayni sonuc
  const L2 = kurL(); for (let h = 1; h <= 8; h++) { L2.sonuclar.push(mac(h, 'A', 'B', 0, 1, 3, 0.5)); rakipHocaHaftasi(L2, kur, h); }
  ok('belirlenimci: ayni kayit ayni defter (zar yok)', JSON.stringify(L2.hocaDefteri) === JSON.stringify(L.hocaDefteri));
  // Tek hafta kotu, sonra iyi: degisim yok
  const L3 = kurL();
  [[0, 1], [0, 1], [3, 0], [0, 1], [3, 0], [3, 0], [3, 0]].forEach(([a, b], i) => { L3.sonuclar.push(mac(i + 1, 'A', 'B', a, b, 1.4, 1.2)); rakipHocaHaftasi(L3, kur, i + 1); });
  ok('tek hafta esik alti sonra toparlanma: degisim yok, sayac sifirlanir', L3.hocaDefteri.A.length === 1 && !('alt' in L3.hocaDefteri.A[0]));
  // Kapali kural: hicbir sey yazilmaz
  const L4 = kurL(); for (let h = 1; h <= 8; h++) { L4.sonuclar.push(mac(h, 'A', 'B', 0, 1, 3, 0.5)); rakipHocaHaftasi(L4, Object.assign({}, kur, { rakipHoca: { acik: false } }), h); }
  ok('kural kapali: defter yok', !('hocaDefteri' in L4));
  const Lb = Object.assign(kurL(), { buyukMu: true }); for (let h = 1; h <= 8; h++) { Lb.sonuclar.push(mac(h, 'A', 'B', 0, 1, 3, 0.5)); rakipHocaHaftasi(Lb, kur, h); }
  ok('Buyuk Lig (kulup kopyalari): defter yazilmaz, ayni kulube ikinci hoca adi cikmaz', !('hocaDefteri' in Lb));
  // Beklenti kaydi olmayan mac sayilmaz
  const L5 = kurL(); for (let h = 1; h <= 8; h++) { L5.sonuclar.push({ hafta: h, ev: 'A', dep: 'B', evGol: 0, depGol: 5 }); rakipHocaHaftasi(L5, kur, h); }
  ok('beklenti kaydi olmayan mac sayilmaz (uydurulmaz)', L5.hocaDefteri.A.length === 1);
  // Ad alani dolarken: ligde kullanilmis her ad (eski hocalar dahil) ve gercek kisi adi atlanir; tek bos ad kalinca o verilir, hic kalmazsa hoca yazilmaz
  { const hepsi = []; for (const a of HOCA_AD_PARCALARI.AD) for (const b of HOCA_AD_PARCALARI.SOYAD) hepsi.push(a + ' ' + b);
    const serbest = hepsi.filter(a => !GERCEK_KISI.has(a)), bosAd = serbest[serbest.length - 1];
    const Ld = kurL(); Ld.hocaDefteri = { Z: serbest.filter(a => a !== bosAd).map(ad => ({ ad, basla: null, cikis: { sezon: 'eski', hafta: 1 } })) };
    rakipHocaHaftasi(Ld, kur, 1);
    const Lt = kurL(); Lt.hocaDefteri = { Z: serbest.map(ad => ({ ad, basla: null, cikis: { sezon: 'eski', hafta: 1 } })) }; rakipHocaHaftasi(Lt, kur, 1);
    const verilen = [Ld.hocaDefteri.A, Ld.hocaDefteri.B].filter(Boolean).map(l => l[0].ad);
    ok('ad alani dolarken eski hoca adi ve gercek kisi adi verilmez; ad kalmazsa hoca yazilmaz (uydurma tekrar yok)', verilen.length === 1 && verilen[0] === bosAd && !Lt.hocaDefteri.A && !Lt.hocaDefteri.B, verilen.join() + ' | ' + bosAd); }
  // Gazete kaynagi ve dosya satiri
  const g = haftaninHocaDegisimleri(L, 5);
  ok('gazete kaynagi: 5. hafta A, eski ve yeni ad', g.length === 1 && g[0].takim === 'A' && g[0].eski.ad === dA[0].ad && g[0].yeni.ad === dA[1].ad && haftaninHocaDegisimleri(L, 6).length === 0);
  const sa = hocaSatiri(L, 'A'), sb = hocaSatiri(L, 'B');
  ok('dosya satiri: yeni hoca bu sezon 5. haftadan beri, 2. hoca; ilk hocada yalniz ad; kayit yoksa bos', sa === 'Hocası ' + dA[1].ad + ' · 5. haftadan beri · bu kulüpte 2. hoca' && sb === 'Hocası ' + dB[0].ad && hocaSatiri(L, 'C') === '' && hocaSatiri(null, 'A') === '' && sa.indexOf("'") < 0, sa + ' | ' + sb);
  // HABER KAPISI: dogru cumle gecer; sayi, ad, esik ya da hafta yalansa cumle cikmaz
  { const s0 = dA[0].son, b = s0.beklenen.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    const cumle = (n, al, bk, eski, yeni) => ({ tur: 'hoca', kanit: { takim: 'A', j: 0 }, metin: 'Hoca değişti · Aslanlar: ' + eski + ' gitti, ' + yeni + ' geldi (son ' + n + ' maçta ' + al + ' puan, beklenen ' + bk + ').' });
    const ctx = (h, a) => ({ hafta: h, kurallar: kur, hoca: Object.assign({}, HOCA_AYAR, a || {}) }), gec = (x, h, a) => haberKapisi([x], L, ctx(h || 5, a), 'gazete').length === 1;
    const iyi = cumle(s0.n, s0.alinan, b, dA[0].ad, dA[1].ad);
    ok('haber kapisi: dogru hoca cumlesi gecer; yanlis mac sayisi, puan, beklenen, ad, hafta ya da tutmayan esik ATILIR',
      gec(iyi) && !gec(cumle(s0.n + 1, s0.alinan, b, dA[0].ad, dA[1].ad)) && !gec(cumle(s0.n, s0.alinan + 1, b, dA[0].ad, dA[1].ad)) && !gec(cumle(s0.n, s0.alinan, '1,0', dA[0].ad, dA[1].ad))
      && !gec(cumle(s0.n, s0.alinan, b, dB[0].ad, dA[1].ad)) && !gec(iyi, 6) && !gec(iyi, 5, { esik: -3 }) && !gec(iyi, 5, { ustUste: 3 }), [s0.n, s0.alinan, b].join('/')); }
  // SEZON GECISI (uygulama.js sezon sonu: sonuclar = [], lig.sezon yeni ad): gecen sezon 5. haftada gelen hocanin donemi yeni sezonun 1. haftasindan sayilir
  { const Ls = JSON.parse(JSON.stringify(L)); Ls.sezon = '2031-32'; Ls.sonuclar = []; const r = [];
    for (let h = 1; h <= 5; h++) { Ls.sonuclar.push(mac(h, 'A', 'B', 0, 1, 3, 0.5)); r.push(rakipHocaHaftasi(Ls, kur, h).length); }
    const l = Ls.hocaDefteri.A;
    ok('sezon gecisi: yeni sezonda 4 mac sonra degerlendirilir, 5. haftada degisir (gecen sezonun 5. haftasi sinir sayilmaz)', r.join() === '0,0,0,0,1' && l.length === 3 && l[1].cikis.sezon === '2031-32' && l[1].cikis.hafta === 5 && l[2].basla.sezon === '2031-32', r.join() + ' / ' + l.length); }
  // SEZON YOLU (G-268): son 6 mac esigin ustunde ama sezon donemi beklentinin altinda -> 9. haftada (KAZANILAN hafta) 'sezon' gerekceli degisim
  { const Lz = kurL(); const des = 'LLWLLWLLW'; const sk = [];
    for (let h = 1; h <= 9; h++) { const w = des[h - 1] === 'W'; Lz.sonuclar.push(mac(h, 'A', 'B', w ? 1 : 0, w ? 0 : 1, 1.6, 1.2)); sk.push(rakipHocaHaftasi(Lz, kur, h).length); }
    const e = Lz.hocaDefteri.A[0], y = Lz.hocaDefteri.A[1];
    ok('sezon yolu: son 6 esigin ustunde, sezon donemi altinda -> kazanilan 9. haftada sezon gerekceli degisim', sk.join() === '0,0,0,0,0,0,0,0,1' && e && e.son && e.son.tur === 'sezon' && e.son.n === 9 && e.son.alinan === 9 && y && y.basla.hafta === 9, sk.join() + ' ' + JSON.stringify(e && e.son));
    if (e && e.son && y) {
      const yz = x => Number(x).toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }), cum = (ara, n, al, bk) => ({ tur: 'hoca', kanit: { takim: 'A', j: 0 }, metin: 'Hoca değişti · Aslanlar: ' + e.ad + ' gitti, ' + y.ad + ' geldi (' + ara + n + ' maçta ' + al + ' puan, beklenen ' + yz(bk) + ').' });
      const ctx = { hafta: 9, kurallar: kur, hoca: HOCA_AYAR }, s6 = donemFarki(Lz, 'A', kur, 9, e.basla);
      const dogru = haberKapisi([cum('bu sezon ', e.son.n, e.son.alinan, e.son.beklenen)], Lz, ctx, 'gazete').length, yanlisEtiket = haberKapisi([cum('son ', s6.n, s6.alinan, s6.beklenen)], Lz, ctx, 'gazete').length;
      ok('kapi: dogru sezon gerekcesi gecer; sayilari dogru ama gerekcesi yanlis (son 6) cumle ATILIR', dogru === 1 && yanlisEtiket === 0, dogru + '/' + yanlisEtiket);
    } }
  const L6 = JSON.parse(JSON.stringify(L)); L6.sezon = '2031-32';
  ok('gecen sezon gelen hoca: sezonundan beri', hocaSatiri(L6, 'A') === 'Hocası ' + dA[1].ad + ' · 2030-31 sezonundan beri · bu kulüpte 2. hoca');
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}
