 
 
 
 

import { puanDurumu, kralliklar, ligKur, kadroCek, haftaOynat } from './lig.js?v=271295938438500';

const sonuc = (m, id) => { const b = m.ev === id ? m.evGol : m.depGol, r = m.ev === id ? m.depGol : m.evGol; return { b, r, g: b > r, m: b < r, ev: m.ev === id }; };
const maclari = (lig, id) => (lig.sonuclar || []).filter(m => m.ev === id || m.dep === id).sort((a, b) => (Number(a.hafta) || 0) - (Number(b.hafta) || 0));
const seri = (ms, id, kosul) => { let e = 0, c = 0; for (const m of ms) { if (kosul(sonuc(m, id))) { c++; e = Math.max(e, c); } else c = 0; } return e; };

function geriDonus(m, id) {
  if (!sonuc(m, id).g) return false;
  let e = 0, d = 0, geride = false;
  for (const o of (m.olaylar || []).filter(x => x.tur === 'gol').sort((x, y) => x.dakika - y.dakika)) {
    if (o.takim === m.ev) e++; else d++;
    if ((m.ev === id ? e - d : d - e) < 0) geride = true;
  }
  return geride;
}
function sonDakika(m, id, dk) {
  if (!sonuc(m, id).g) return false;
  let e = 0, d = 0, karar = null;
  for (const o of (m.olaylar || []).filter(x => x.tur === 'gol').sort((x, y) => x.dakika - y.dakika)) {
    const once = m.ev === id ? e - d : d - e; if (o.takim === m.ev) e++; else d++; const sonra = m.ev === id ? e - d : d - e;
    if (once <= 0 && sonra > 0) karar = o;
  }
  return !!(karar && karar.dakika >= dk);
}

 
const oncekiSezon = l => { const a = (l.sezonArsivi || []).filter(x => x && x.sezon !== l.sezon); return a[a.length - 1] || null; };

 
export const BASARIMLAR = [
   
  { kod: 'ilkGalibiyet', ad: 'İlk Galibiyet', aciklama: 'Ligde ilk galibiyetini al.', tur: 'baslangic', kontrol: (l, id) => maclari(l, id).some(m => sonuc(m, id).g) },
   
  { kod: 'kaleyiKapat', ad: 'Kaleyi Kapat', aciklama: 'Bir sezonda 4 maçta gol yeme.', tur: 'mac', kontrol: (l, id) => maclari(l, id).filter(m => sonuc(m, id).r === 0).length >= 4 },
  { kod: 'golSagnagi', ad: 'Gol Sağanağı', aciklama: 'Bir maçta en az 5 gol at.', tur: 'mac', kontrol: (l, id) => maclari(l, id).some(m => sonuc(m, id).b >= 5) },
  { kod: 'seri3', ad: 'Üç Üst Üste', aciklama: 'Üst üste 3 maç kazan.', tur: 'mac', kontrol: (l, id) => seri(maclari(l, id), id, x => x.g) >= 3 },
  { kod: 'seri5', ad: 'Durdurulamaz', aciklama: 'Üst üste 5 maç kazan.', tur: 'mac', kontrol: (l, id) => seri(maclari(l, id), id, x => x.g) >= 5 },
  { kod: 'yenilmez6', ad: 'Yenilmez', aciklama: 'Üst üste 6 maç kaybetme.', tur: 'mac', kontrol: (l, id) => seri(maclari(l, id), id, x => !x.m) >= 6 },
  { kod: 'deplasman3', ad: 'Deplasman Fatihi', aciklama: 'Bir sezonda 3 deplasman galibiyeti al.', tur: 'mac', kontrol: (l, id) => maclari(l, id).filter(m => { const s = sonuc(m, id); return s.g && !s.ev; }).length >= 3 },
  { kod: 'geriDonus', ad: 'Geri Dönüş', aciklama: 'Geriye düştüğün bir maçı kazan.', tur: 'mac', kontrol: (l, id) => maclari(l, id).some(m => geriDonus(m, id)) },
  { kod: 'sonDakika', ad: 'Son Dakika', aciklama: '85. dakika ya da sonrasında galibiyet golü at.', tur: 'mac', kontrol: (l, id) => maclari(l, id).some(m => sonDakika(m, id, 85)) },
  { kod: 'hatTrick', ad: 'Hat-trick', aciklama: 'Bir oyuncun tek maçta 3 gol atsın.', tur: 'mac', kontrol: (l, id) => maclari(l, id).some(m => { const say = {}; for (const o of m.olaylar || []) if (o.tur === 'gol' && o.takim === id && o.oyuncuId) say[o.oyuncuId] = (say[o.oyuncuId] || 0) + 1; return Object.values(say).some(n => n >= 3); }) },
  { kod: 'gol25', ad: 'Hücum Hattı', aciklama: 'Bir sezonda en az 25 gol at.', tur: 'mac', kontrol: (l, id) => maclari(l, id).reduce((t, m) => t + sonuc(m, id).b, 0) >= 25 },
  { kod: 'savunma14', ad: 'Demir Savunma', aciklama: 'Bir sezonu en çok 14 gol yiyerek bitir.', tur: 'mac', kontrol: (l, id) => (Number(l.oynananHafta) || 0) >= (l.fikstur || []).length && maclari(l, id).length > 0 && maclari(l, id).reduce((t, m) => t + sonuc(m, id).r, 0) <= 14 },    
  { kod: 'devYikan', ad: 'Dev Avcısı', aciklama: 'O haftaya lider giren takımı yen.', tur: 'mac', kontrol: (l, id, k) => maclari(l, id).some(m => { if (!sonuc(m, id).g) return false; const rakip = m.ev === id ? m.dep : m.ev; const once = puanDurumu(Object.assign({}, l, { sonuclar: (l.sonuclar || []).filter(x => x.hafta < m.hafta) }), k)[0]; return m.hafta > 1 && once && once.id === rakip; }) },
  { kod: 'ilkYariLider', ad: 'Sezon Ortası Lideri', aciklama: 'Sezonun yarısında ligin lideri ol.', tur: 'mac', kontrol: (l, id, k) => { const yari = Math.floor((l.fikstur || []).length / 2); if ((Number(l.oynananHafta) || 0) < yari) return false; const t = puanDurumu(Object.assign({}, l, { sonuclar: (l.sonuclar || []).filter(x => x.hafta <= yari) }), k)[0]; return !!t && t.id === id; } },
  { kod: 'podyum', ad: 'Podyum', aciklama: 'Sezonu ilk üçte bitir.', tur: 'mac', kontrol: (l, id, k) => (Number(l.oynananHafta) || 0) >= (l.fikstur || []).length && puanDurumu(l, k).slice(0, 3).some(t => t.id === id) },
  { kod: 'sampiyon', ad: 'Şampiyon', aciklama: 'Ligi birinci bitir.', tur: 'mac', kontrol: (l, id, k) => (Number(l.oynananHafta) || 0) >= (l.fikstur || []).length && (puanDurumu(l, k)[0] || {}).id === id },
  { kod: 'sezonunMaciZafer', ad: 'Büyük Maç', aciklama: 'Sezonun maçı ilan ettiğin bir maçı kazan.', tur: 'karar', kontrol: (l, id) => maclari(l, id).some(m => { const tv = m.ev === id ? m.evTavir : m.depTavir; return tv && tv.tavir === 'sezonunMaci' && sonuc(m, id).g; }) },
  { kod: 'ikna', ad: 'İkna Ustası', aciklama: 'İsteksiz bir oyuncuyu ikna ederek transfer et.', tur: 'karar', kontrol: (l, id) => (l.transferler || []).some(t => t && t.kimdenId === id && t.kisiselSartlar && Object.keys(t.kisiselSartlar).length) },
   
  { kod: 'kirmizisizSezon', ad: "Kırmızısız Sezon", aciklama: "Sezonu hiç kırmızı kart görmeden bitir.", tur: 'mac', kontrol: (l, id) => (Number(l.oynananHafta) || 0) >= (l.fikstur || []).length && maclari(l, id).length > 0 && !(l.sonuclar || []).some(m => (m.olaylar || []).some(o => o.tur === 'kirmizi' && o.takim === id)) },    
  { kod: 'evdeDort', ad: "Evinde Güçlü", aciklama: "Bir sezonda evinde 4 maç kazan.", tur: 'mac', kontrol: (l, id) => maclari(l, id).filter(m => { const s = sonuc(m, id); return s.g && s.ev; }).length >= 4 },    
  { kod: 'cifteAsist', ad: "Çifte Asist", aciklama: "Bir oyuncun tek maçta 2 asist yapsın.", tur: 'mac', kontrol: (l, id) => maclari(l, id).some(m => { const say = {}; for (const o of m.olaylar || []) if (o.tur === 'gol' && o.takim === id && o.asistId) say[o.asistId] = (say[o.asistId] || 0) + 1; return Object.values(say).some(n => n >= 2); }) },    
  { kod: 'herkesGolcu', ad: "Herkes Golcü", aciklama: "Bir sezonda en az 10 farklı oyuncun gol atsın.", tur: 'mac', kontrol: (l, id) => { const s = {}; for (const m of maclari(l, id)) for (const o of m.olaylar || []) if (o.tur === 'gol' && o.takim === id && o.oyuncuId) s[o.oyuncuId] = 1; return Object.keys(s).length >= 10; } },    
  { kod: 'deplasmanUcFark', ad: "Deplasmanda Üç Fark", aciklama: "Deplasmanda en az 3 farkla kazan.", tur: 'mac', kontrol: (l, id) => maclari(l, id).some(m => { const s = sonuc(m, id); return !s.ev && s.b - s.r >= 3; }) },    
  { kod: 'kale3', ad: "Duvar", aciklama: "Üst üste 3 maçta gol yeme.", tur: 'mac', kontrol: (l, id) => seri(maclari(l, id), id, x => x.r === 0) >= 3 },    
  { kod: 'golZinciri', ad: "Gol Zinciri", aciklama: "Üst üste 8 maçta gol at.", tur: 'mac', kontrol: (l, id) => seri(maclari(l, id), id, x => x.b >= 1) >= 8 },    
  { kod: 'ilkBesUcZafer', ad: "Parlak Başlangıç", aciklama: "Sezonun ilk 5 maçında 3 galibiyet al.", tur: 'mac', kontrol: (l, id) => { const ms = maclari(l, id).slice(0, 5); return ms.length === 5 && ms.filter(m => sonuc(m, id).g).length >= 3; } },    
  { kod: 'sekizZafer', ad: "Sekiz Zafer", aciklama: "Bir sezonda 8 maç kazan.", tur: 'mac', kontrol: (l, id) => maclari(l, id).filter(m => sonuc(m, id).g).length >= 8 },    
  { kod: 'sezonGolcusu6', ad: "Sezon Golcüsü", aciklama: "Tek oyuncun bir sezonda 6 gol atsın.", tur: 'mac', kontrol: (l, id) => { const s = {}; for (const m of maclari(l, id)) for (const o of m.olaylar || []) if (o.tur === 'gol' && o.takim === id && o.oyuncuId) s[o.oyuncuId] = (s[o.oyuncuId] || 0) + 1; return Object.values(s).some(n => n >= 6); } },    
  { kod: 'asistSezonu5', ad: "Pas Ustası", aciklama: "Tek oyuncun bir sezonda 5 asist yapsın.", tur: 'mac', kontrol: (l, id) => { const s = {}; for (const m of maclari(l, id)) for (const o of m.olaylar || []) if (o.tur === 'gol' && o.takim === id && o.asistId) s[o.asistId] = (s[o.asistId] || 0) + 1; return Object.values(s).some(n => n >= 5); } },    
  { kod: 'yariSezonPodyumu', ad: "Yarı Sezon Podyumu", aciklama: "Sezonun yarısında ilk üçte ol.", tur: 'mac', kontrol: (l, id, k) => { const yari = Math.floor((l.fikstur || []).length / 2); if (!yari || (Number(l.oynananHafta) || 0) < yari) return false; const t = puanDurumu(Object.assign({}, l, { sonuclar: (l.sonuclar || []).filter(x => x.hafta <= yari) }), k); return t.findIndex(x => x.id === id) < 3 && t.some(x => x.id === id); } },    
  { kod: 'kale8', ad: "Sekiz Temiz Kale", aciklama: "Bir sezonda 8 maçta gol yeme.", tur: 'mac', kontrol: (l, id) => maclari(l, id).filter(m => sonuc(m, id).r === 0).length >= 8 },    
  { kod: 'fark5', ad: "Beş Farklı Galibiyet", aciklama: "Bir maçı en az 5 farkla kazan.", tur: 'mac', kontrol: (l, id) => maclari(l, id).some(m => { const s = sonuc(m, id); return s.b - s.r >= 5; }) },    
  { kod: 'sonNefes3', ad: "Son Nefes", aciklama: "Bir sezonda 3 maçı 80. dakika ve sonrasındaki golle kazan.", tur: 'mac', kontrol: (l, id) => maclari(l, id).filter(m => sonDakika(m, id, 80)).length >= 3 },    
  { kod: 'zorDevrilen', ad: "Zor Devrilen", aciklama: "Sezonu en çok 1 yenilgiyle bitir.", tur: 'mac', kontrol: (l, id) => (Number(l.oynananHafta) || 0) >= (l.fikstur || []).length && maclari(l, id).length > 0 && maclari(l, id).filter(m => sonuc(m, id).m).length <= 1 },    
  { kod: 'ciftTac', ad: "Çifte Taç", aciklama: "Şampiyon olduğun sezonda gol kralı da senin takımından çıksın.", tur: 'mac', kontrol: (l, id, k) => (Number(l.oynananHafta) || 0) >= (l.fikstur || []).length && (puanDurumu(l, k)[0] || {}).id === id && (kralliklar(l).gol[0] || {}).takim === id },    
   
  { kod: 'ardArda', ad: "Art Arda Şampiyon", aciklama: "Üst üste iki sezon ligi birinci bitir.", tur: 'cokSezon', kontrol: (l, id, k) => { const o = oncekiSezon(l); return !!o && o.sampiyon === id && (Number(l.oynananHafta) || 0) >= (l.fikstur || []).length && (puanDurumu(l, k)[0] || {}).id === id; } },    
  { kod: 'yukselis', ad: "Yükseliş", aciklama: "Ligi 5. ya da daha geride bitir, ertesi sezon ilk ikiye gir.", tur: 'cokSezon', kontrol: (l, id, k) => { const o = oncekiSezon(l), e = o && o.takimlar && o.takimlar[id]; if (!e || !(e.sira >= 5) || !((Number(l.oynananHafta) || 0) >= (l.fikstur || []).length)) return false; const t = puanDurumu(l, k).findIndex(x => x.id === id); return t >= 0 && t < 2; } },    
];



function kazanildigiHafta(lig, takimId, kurallar, b) {
  const simdi = Number(lig.oynananHafta) || 0;
  if (b.tur === 'karar' && b.kod !== 'sezonunMaciZafer') return simdi;
  for (let w = 1; w < simdi; w++) {
    const kopya = Object.assign({}, lig, { oynananHafta: w, sonuclar: (lig.sonuclar || []).filter(x => (Number(x.hafta) || 0) <= w) });
    let ok = false; try { ok = !!b.kontrol(kopya, takimId, kurallar); } catch (e) { ok = false; }
    if (ok) return w;
  }
  return simdi;
}

 
export function basarimlariDenetle(lig, takimId, kurallar) {
  if (!lig) return [];
  lig.basarimDefteri = lig.basarimDefteri || {};
  const d = lig.basarimDefteri[takimId] = lig.basarimDefteri[takimId] || {};
  const yeni = [];
  for (const b of BASARIMLAR) {
    if (d[b.kod]) continue;
    let tamam = false; try { tamam = !!b.kontrol(lig, takimId, kurallar); } catch (e) { tamam = false; }
    if (tamam) { d[b.kod] = { sezon: lig.sezon || null, hafta: kazanildigiHafta(lig, takimId, kurallar, b) }; yeni.push(b); }
  }
  return yeni;
}

 
export function basarimOlcumu(havuz, kurallar, sezonSayisi, uretecMod) {
  const S = sezonSayisi || 20, say = {}; let ts = 0;
  for (let i = 0; i < S; i++) {
    const kur = Object.assign({}, kurallar, { sezon: 'basarim-olc-' + i });
    const rast = uretecMod.uretec(uretecMod.tohumla('basarim-olc-' + i));
    const L = ligKur({ ad: 'Olcum FK', kisa: 'OLC' }, kadroCek(havuz.oyuncular, new Set(), kur, rast), havuz, kur, 8);
    for (let h = 0; h < L.fikstur.length; h++) haftaOynat(L, kur);
    for (const t of L.takimlar) { ts++; for (const b of basarimlariDenetle(L, t.id, kur)) say[b.kod] = (say[b.kod] || 0) + 1; }
  }
  const oran = {}; for (const b of BASARIMLAR.filter(x => x.tur === 'mac')) oran[b.kod] = Math.round((say[b.kod] || 0) / ts * 1000) / 10;
  return { takimSezon: ts, oran };
}

 
export function basarimSinamasi() {
  const s = [];
  const ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  const kur = { puan: { galibiyet: 3, beraberlik: 1, maglubiyet: 0 } };
  const mk = (h, ev, dep, eg, dg, olaylar) => ({ hafta: h, ev, dep, evGol: eg, depGol: dg, olaylar: olaylar || [] });
  const L = { sezon: 'S', oynananHafta: 3, fikstur: [{}, {}, {}, {}], takimlar: [{ id: 'A', ad: 'Alfa' }, { id: 'B', ad: 'Beta' }],
    sonuclar: [mk(1, 'A', 'B', 1, 0), mk(2, 'B', 'A', 1, 2, [{ tur: 'gol', takim: 'B', dakika: 10 }, { tur: 'gol', takim: 'A', dakika: 50 }, { tur: 'gol', takim: 'A', dakika: 88, oyuncuId: 'a9' }]),
      mk(3, 'A', 'B', 6, 0, [1, 2, 3].map(i => ({ tur: 'gol', takim: 'A', oyuncuId: 'a9', dakika: i * 10 })))] };
  const y = basarimlariDenetle(L, 'A', kur).map(b => b.kod);
  ok('kayittan: ilk galibiyet, gol saganagi, uc ust uste, geri donus, son dakika, hat-trick', ['ilkGalibiyet', 'golSagnagi', 'seri3', 'geriDonus', 'sonDakika', 'hatTrick'].every(k => y.includes(k)) && !y.includes('kaleyiKapat'), y.join(','));
  ok('dev avcisi lider KENDISIYKEN verilmez (A zaten liderdi)', !y.includes('devYikan'), y.join(','));
  ok('olmayani vermez: seri5, sampiyon (sezon bitmedi), ikna', !y.includes('seri5') && !y.includes('sampiyon') && !y.includes('ikna'), y.join(','));
  ok('ikinci denetimde ayni basarim tekrar yazilmaz', basarimlariDenetle(L, 'A', kur).length === 0);
  ok('kaybeden tarafa galibiyet basarimi yok', !basarimlariDenetle(L, 'B', kur).some(b => ['ilkGalibiyet', 'seri3'].includes(b.kod)));
  ok('metinlerde kesme yok', BASARIMLAR.every(b => (b.ad + b.aciklama).indexOf("'") < 0));
  

  const mkh = (h, ev, dep, eg, dg) => ({ hafta: h, ev, dep, evGol: eg, depGol: dg, olaylar: [] });
  const L3 = { sezon: 'S', oynananHafta: 3, fikstur: new Array(14).fill({}), takimlar: [{ id: 'A' }, { id: 'B' }],
    sonuclar: [mkh(1, 'A', 'B', 2, 0), mkh(2, 'B', 'A', 1, 1), mkh(3, 'A', 'B', 0, 0)] };
  basarimlariDenetle(L3, 'A', kur);
  const ig = (L3.basarimDefteri.A || {}).ilkGalibiyet;
  ok('N-6h: basarim kazanildigi GERCEK haftaya yazilir (ilk galibiyet 1. hafta; ilk denetim 3. haftada)', ig && ig.hafta === 1, JSON.stringify(ig));
  const L4 = { sezon: 'S', oynananHafta: 3, fikstur: [{}, {}, {}], takimlar: [{ id: 'A' }, { id: 'B' }, { id: 'C' }],
    sonuclar: [mkh(1, 'A', 'B', 1, 0), mkh(2, 'C', 'A', 0, 2), mkh(3, 'B', 'C', 1, 1)] };    
  const ds = BASARIMLAR.find(x => x.kod === 'savunma14');
  ok('N-6h: Demir Savunma BAY li ligde de acilir (sezon bitti, 2 macta 0 gol)', ds.kontrol(L4, 'A', kur) === true);
   
  { const mk2 = (h, ev, dep, eg, dg) => ({ hafta: h, ev, dep, evGol: eg, depGol: dg, olaylar: [{ tur: 'gol', takim: 'A', oyuncuId: 'a1', oyuncu: 'Alp', dakika: 5 }] });
    const T = ['A', 'B', 'C', 'D', 'E', 'F'].map(id => ({ id, ad: id }));
    const C = { sezon: '2027-28', oynananHafta: 1, fikstur: [{}, {}], takimlar: T, sonuclar: [mk2(1, 'A', 'B', 1, 0)], sezonArsivi: [{ sezon: '2026-27', sampiyon: 'A', takimlar: { A: { sira: 5 } } }] };
    const kodlar = id => BASARIMLAR.filter(b => b.kontrol(C, id, kur)).map(b => b.kod);
    const once = kodlar('A'); C.oynananHafta = 2; C.sonuclar.push(mk2(2, 'C', 'A', 0, 1)); const son = kodlar('A');
    ok('cok sezonlu: sezon bitmeden verilmez, son haftada verilir', !once.includes('ardArda') && !once.includes('yukselis') && son.includes('ardArda') && son.includes('yukselis') && son.includes('ciftTac') && son.includes('zorDevrilen'), son.join(','));
    basarimlariDenetle(C, 'A', kur); const de = C.basarimDefteri.A.ardArda;
    ok('cok sezonlu basarim BITEN sezona ve son haftaya yazilir', de && de.sezon === '2027-28' && de.hafta === 2, JSON.stringify(de));
    ok('digerine verilmez; bu sezon arsivlenmisse kendisiyle ard arda sayilmaz', !kodlar('C').includes('ardArda') && !BASARIMLAR.find(b => b.kod === 'ardArda').kontrol(Object.assign({}, C, { sezonArsivi: [{ sezon: '2027-28', sampiyon: 'A', takimlar: {} }] }), 'A', kur)); }
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}
