

import { alinanPuan, beklenenPuan } from './beklenti.js?v=143066390915068';
import { hocaAdiUret, HOCA_AD_PARCALARI, GERCEK_KISI } from './teknikdirektor.js?v=143066390915068';
import { haberKapisi } from './haber-kapisi.js?v=143066390915068';

export const HOCA_AYAR = { acik: true, esik: -1.0, ustUste: 2, pencere: 6, enAz: 4, sezonEsik: -0.2, sezonEnAz: 8 };



function ayar(kurallar) { return Object.assign({}, HOCA_AYAR, (kurallar && kurallar.rakipHoca) || {}); }
function puanKurali(kurallar) {
  const p = kurallar && kurallar.puan, G = p && Number(p.galibiyet), B = p && Number(p.beraberlik), M = p && Number(p.maglubiyet);
  return [G, B, M].every(Number.isFinite) ? { G, B, M } : null;
}
const tamMi = m => m && Number.isInteger(m.evGol) && Number.isInteger(m.depGol);
const sezonu = lig => (lig && lig.sezon) || null;

 
function donemde(m, basla, sezon) { return !basla || (basla.sezon || null) !== sezon || Number(m.hafta) > Number(basla.hafta); }

 
export function donemFarki(lig, id, kurallar, hafta, basla, pencere, enAz) {
  const p = puanKurali(kurallar), A = Object.assign(ayar(kurallar), pencere ? { pencere } : {}, enAz ? { enAz } : {}); if (!p || !lig) return null;
  const sz = sezonu(lig);
  const l = (lig.sonuclar || []).filter(m => tamMi(m) && (m.ev === id || m.dep === id) && Number(m.hafta) <= hafta && donemde(m, basla, sz))
    .sort((a, b) => Number(a.hafta) - Number(b.hafta)).map(m => [alinanPuan(m, id, p), beklenenPuan(m, id, p)]).filter(x => x[1] !== null).slice(-A.pencere);
  if (l.length < A.enAz) return null;
  const alinan = l.reduce((t, x) => t + x[0], 0), beklenen = l.reduce((t, x) => t + x[1], 0);
  return { n: l.length, alinan, beklenen, fark: (alinan - beklenen) / l.length };
}

 
function kullanilanAdlar(lig) {
  const s = new Set();
  for (const l of Object.values(lig.hocaDefteri || {})) for (const e of Array.isArray(l) ? l : []) if (e && e.ad) s.add(e.ad);
  for (const t of lig.takimlar || []) if (t && t.td && t.td.ad) s.add(t.td.ad);
  return s;
}



export function rakipHocaHaftasi(lig, kurallar, hafta) {
  const A = ayar(kurallar);
  if (!A.acik || !lig || !Array.isArray(lig.takimlar) || !Number.isInteger(hafta)) return [];
  if (lig.buyukMu) return [];    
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
    const g = sonKotu ? f : fs;    
    su.son = { tur: sonKotu ? 'son' : 'sezon', n: g.n, alinan: g.alinan, beklenen: Math.round(g.beklenen * 10) / 10 };
    l.push({ ad: yeni, basla: { sezon: sz, hafta } });
    degisen.push({ takim: t.id, j: l.length - 2 });
  }
  return degisen;
}

 
export function haftaninHocaDegisimleri(lig, hafta) {
  const o = [], sz = sezonu(lig);
  for (const [takim, l] of Object.entries((lig && lig.hocaDefteri) || {})) {
    if (!Array.isArray(l)) continue;
    l.forEach((e, j) => { if (e && e.cikis && e.cikis.hafta === hafta && (e.cikis.sezon || null) === sz && l[j + 1]) o.push({ takim, j, eski: e, yeni: l[j + 1] }); });
  }
  return o;
}

 
export function hocaSatiri(lig, takimId) {
  const l = lig && lig.hocaDefteri && lig.hocaDefteri[takimId];
  const su = Array.isArray(l) && l.length ? l[l.length - 1] : null;
  if (!su || !su.ad) return '';
  const b = su.basla, sz = sezonu(lig);
  const ne = !b ? '' : (b.sezon || null) === sz ? ' · ' + b.hafta + '. haftadan beri' : (b.sezon ? ' · ' + b.sezon + ' sezonundan beri' : '');
  const once = l.length > 1 ? ' · bu kulüpte ' + l.length + '. hoca' : '';
  return 'Hocası ' + su.ad + ne + once;
}

 
export function rakipHocaSinamasi() {
  const s = [], ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  const kur = { puan: { galibiyet: 3, beraberlik: 1, maglubiyet: 0 } };
   
  const mac = (h, ev, dep, eg, dg, e, q) => ({ hafta: h, ev, dep, evGol: eg, depGol: dg, istatistik: { evGucBeklenen: e, depGucBeklenen: q } });
  const kurL = () => ({ sezon: '2030-31', takimlar: [{ id: 'A', ad: 'Aslanlar' }, { id: 'B', ad: 'Boğalar' }, { id: 'C', ad: 'Ceylanlar', kullanici: true, td: { ad: 'Hakan Barut' } }], sonuclar: [] });
  const L = kurL();
  const sonuc = [];
  for (let h = 1; h <= 8; h++) { L.sonuclar.push(mac(h, 'A', 'B', 0, 1, 3, 0.5)); sonuc.push(rakipHocaHaftasi(L, kur, h)); }
  const dA = L.hocaDefteri.A, dB = L.hocaDefteri.B;
  ok('kullanici kulubune hoca yazilmaz; yapay kuluplere ilk hoca (baslangici bilinmiyor) yazilir', !L.hocaDefteri.C && dB.length === 1 && dB[0].basla === null && !dB[0].cikis);
   
  ok('iki hafta ust uste esigin altinda: ilk degisim 5. haftada (4 mac gorulmeden yok)', sonuc[3].length === 0 && sonuc[4].length === 1 && sonuc[4][0].takim === 'A' && dA[0].cikis.hafta === 5 && dA[1].basla.hafta === 5, JSON.stringify(sonuc.map(x => x.length)));
  ok('yeni hoca donemi sifirdan: 4 mac (6..9) gormeden yeniden degismez', !dA[1].cikis && dA.length === 2);
  ok('ayrilan hocanin son kaydi: 5 mac, 0 puan, beklenen kayittan', dA[0].son.n === 5 && dA[0].son.alinan === 0 && dA[0].son.beklenen > 10, JSON.stringify(dA[0].son));
  ok('adlar: ligde tekrar yok, kullanicinin hocasi verilmez, gercek kisi adi verilmez', new Set([...dA, ...dB].map(e => e.ad)).size === 3 && ![...dA, ...dB].some(e => e.ad === 'Hakan Barut' || e.ad === 'Tolga Zengin'));
   
  const L2 = kurL(); for (let h = 1; h <= 8; h++) { L2.sonuclar.push(mac(h, 'A', 'B', 0, 1, 3, 0.5)); rakipHocaHaftasi(L2, kur, h); }
  ok('belirlenimci: ayni kayit ayni defter (zar yok)', JSON.stringify(L2.hocaDefteri) === JSON.stringify(L.hocaDefteri));
   
  const L3 = kurL();
  [[0, 1], [0, 1], [3, 0], [0, 1], [3, 0], [3, 0], [3, 0]].forEach(([a, b], i) => { L3.sonuclar.push(mac(i + 1, 'A', 'B', a, b, 1.4, 1.2)); rakipHocaHaftasi(L3, kur, i + 1); });
  ok('tek hafta esik alti sonra toparlanma: degisim yok, sayac sifirlanir', L3.hocaDefteri.A.length === 1 && !('alt' in L3.hocaDefteri.A[0]));
   
  const L4 = kurL(); for (let h = 1; h <= 8; h++) { L4.sonuclar.push(mac(h, 'A', 'B', 0, 1, 3, 0.5)); rakipHocaHaftasi(L4, Object.assign({}, kur, { rakipHoca: { acik: false } }), h); }
  ok('kural kapali: defter yok', !('hocaDefteri' in L4));
  const Lb = Object.assign(kurL(), { buyukMu: true }); for (let h = 1; h <= 8; h++) { Lb.sonuclar.push(mac(h, 'A', 'B', 0, 1, 3, 0.5)); rakipHocaHaftasi(Lb, kur, h); }
  ok('Buyuk Lig (kulup kopyalari): defter yazilmaz, ayni kulube ikinci hoca adi cikmaz', !('hocaDefteri' in Lb));
   
  const L5 = kurL(); for (let h = 1; h <= 8; h++) { L5.sonuclar.push({ hafta: h, ev: 'A', dep: 'B', evGol: 0, depGol: 5 }); rakipHocaHaftasi(L5, kur, h); }
  ok('beklenti kaydi olmayan mac sayilmaz (uydurulmaz)', L5.hocaDefteri.A.length === 1);
   
  { const hepsi = []; for (const a of HOCA_AD_PARCALARI.AD) for (const b of HOCA_AD_PARCALARI.SOYAD) hepsi.push(a + ' ' + b);
    const serbest = hepsi.filter(a => !GERCEK_KISI.has(a)), bosAd = serbest[serbest.length - 1];
    const Ld = kurL(); Ld.hocaDefteri = { Z: serbest.filter(a => a !== bosAd).map(ad => ({ ad, basla: null, cikis: { sezon: 'eski', hafta: 1 } })) };
    rakipHocaHaftasi(Ld, kur, 1);
    const Lt = kurL(); Lt.hocaDefteri = { Z: serbest.map(ad => ({ ad, basla: null, cikis: { sezon: 'eski', hafta: 1 } })) }; rakipHocaHaftasi(Lt, kur, 1);
    const verilen = [Ld.hocaDefteri.A, Ld.hocaDefteri.B].filter(Boolean).map(l => l[0].ad);
    ok('ad alani dolarken eski hoca adi ve gercek kisi adi verilmez; ad kalmazsa hoca yazilmaz (uydurma tekrar yok)', verilen.length === 1 && verilen[0] === bosAd && !Lt.hocaDefteri.A && !Lt.hocaDefteri.B, verilen.join() + ' | ' + bosAd); }
   
  const g = haftaninHocaDegisimleri(L, 5);
  ok('gazete kaynagi: 5. hafta A, eski ve yeni ad', g.length === 1 && g[0].takim === 'A' && g[0].eski.ad === dA[0].ad && g[0].yeni.ad === dA[1].ad && haftaninHocaDegisimleri(L, 6).length === 0);
  const sa = hocaSatiri(L, 'A'), sb = hocaSatiri(L, 'B');
  ok('dosya satiri: yeni hoca bu sezon 5. haftadan beri, 2. hoca; ilk hocada yalniz ad; kayit yoksa bos', sa === 'Hocası ' + dA[1].ad + ' · 5. haftadan beri · bu kulüpte 2. hoca' && sb === 'Hocası ' + dB[0].ad && hocaSatiri(L, 'C') === '' && hocaSatiri(null, 'A') === '' && sa.indexOf("'") < 0, sa + ' | ' + sb);
   
  { const s0 = dA[0].son, b = s0.beklenen.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    const cumle = (n, al, bk, eski, yeni) => ({ tur: 'hoca', kanit: { takim: 'A', j: 0 }, metin: 'Hoca değişti · Aslanlar: ' + eski + ' gitti, ' + yeni + ' geldi (son ' + n + ' maçta ' + al + ' puan, beklenen ' + bk + ').' });
    const ctx = (h, a) => ({ hafta: h, kurallar: kur, hoca: Object.assign({}, HOCA_AYAR, a || {}) }), gec = (x, h, a) => haberKapisi([x], L, ctx(h || 5, a), 'gazete').length === 1;
    const iyi = cumle(s0.n, s0.alinan, b, dA[0].ad, dA[1].ad);
    ok('haber kapisi: dogru hoca cumlesi gecer; yanlis mac sayisi, puan, beklenen, ad, hafta ya da tutmayan esik ATILIR',
      gec(iyi) && !gec(cumle(s0.n + 1, s0.alinan, b, dA[0].ad, dA[1].ad)) && !gec(cumle(s0.n, s0.alinan + 1, b, dA[0].ad, dA[1].ad)) && !gec(cumle(s0.n, s0.alinan, '1,0', dA[0].ad, dA[1].ad))
      && !gec(cumle(s0.n, s0.alinan, b, dB[0].ad, dA[1].ad)) && !gec(iyi, 6) && !gec(iyi, 5, { esik: -3 }) && !gec(iyi, 5, { ustUste: 3 }), [s0.n, s0.alinan, b].join('/')); }
   
  { const Ls = JSON.parse(JSON.stringify(L)); Ls.sezon = '2031-32'; Ls.sonuclar = []; const r = [];
    for (let h = 1; h <= 5; h++) { Ls.sonuclar.push(mac(h, 'A', 'B', 0, 1, 3, 0.5)); r.push(rakipHocaHaftasi(Ls, kur, h).length); }
    const l = Ls.hocaDefteri.A;
    ok('sezon gecisi: yeni sezonda 4 mac sonra degerlendirilir, 5. haftada degisir (gecen sezonun 5. haftasi sinir sayilmaz)', r.join() === '0,0,0,0,1' && l.length === 3 && l[1].cikis.sezon === '2031-32' && l[1].cikis.hafta === 5 && l[2].basla.sezon === '2031-32', r.join() + ' / ' + l.length); }
   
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
