 
 
 
 
 
 
 
 
 
 
 
 

import { gucCarpani, defteriYenile, moralAcikMi } from './moral.js?v=143066390915068';
import { maas, piyasaMaasi, haftalikMaas, haftalikPiyasaMaasi, nakitDenetle, VARSAYILAN_EKONOMI } from './ekonomi.js?v=143066390915068';

export const VARSAYILAN_SOZ = {
  acik: true,
  kontrolMac: 5,       
  enAzIlkOnbir: 3,     
  cezaMoral: 15,       
  cezaMac: 6,          
  

  takimCezaMoral: 3,
};

export function sozAyari(kurallar) {
  const k = (kurallar && kurallar.transfer && kurallar.transfer.rolSozu) || {};
  return Object.assign({}, VARSAYILAN_SOZ, k);
}



export function sozSayilari(kurallar) {
  const a = sozAyari(kurallar);
   
  const sayi = (x, v) => { const n = Number(x); return Number.isFinite(n) ? Math.round(n) : v; };
  const N = Math.max(1, sayi(a.kontrolMac, VARSAYILAN_SOZ.kontrolMac));
  const K = Math.max(1, Math.min(N, sayi(a.enAzIlkOnbir, VARSAYILAN_SOZ.enAzIlkOnbir)));
  return { N, K };
}

 
export function sozMetni(kurallar) {
  const { N, K } = sozSayilari(kurallar);
  return 'ilk ' + N + ' maçın en az ' + K + ' tanesinde ilk on birde';
}

 
export function sozKaydi(lig, takimId, oyuncu, kurallar) {
  const hafta = Number(oyuncu && oyuncu.katildigiHafta) || ((Number(lig && lig.oynananHafta) || 0) + 1);
  const { N, K } = sozSayilari(kurallar);
  return { tur: 'ilkOnbir', takim: takimId, sezon: (lig && lig.sezon) || null, hafta, mac: N, enAz: K };
}

const kimlikListesi = liste => Array.isArray(liste) && liste.length
  ? liste.map(x => (x && typeof x === 'object') ? x.id : x) : null;



export function sozDurumu(lig, takimId, oyuncu, kurallar) {
  const s = oyuncu && oyuncu.soz;
  if (!s || s.tur !== 'ilkOnbir' || s.takim !== takimId) return null;
  if (s.sezon && lig && lig.sezon && s.sezon !== lig.sezon) return null;    
   
   
  if (oyuncu.katildigiHafta !== undefined && oyuncu.katildigiHafta !== null && Number(oyuncu.katildigiHafta) !== Number(s.hafta)) return null;
  const a = sozAyari(kurallar);
  const ss = sozSayilari(kurallar);
  const N = Math.max(1, Number.isFinite(Number(s.mac)) ? Math.round(Number(s.mac)) : ss.N);
  const K = Math.max(1, Math.min(N, Number.isFinite(Number(s.enAz)) ? Math.round(Number(s.enAz)) : ss.K));
  const maclar = ((lig && lig.sonuclar) || [])
    .filter(m => (m.ev === takimId || m.dep === takimId) && (Number(m.hafta) || 0) >= (Number(s.hafta) || 0))
    .sort((x, y) => (Number(x.hafta) || 0) - (Number(y.hafta) || 0));
  let gozlenen = 0, ilk = 0, karar = -1, durum = 'suruyor';
  for (let i = 0; i < maclar.length; i++) {
    const m = maclar[i];
    const ids = kimlikListesi(m.ev === takimId ? (m.evOnbir || m.evOnbirId) : (m.depOnbir || m.depOnbirId));
    if (!ids) continue;                        
     
    const eksik = m.ev === takimId ? m.evEksikId : m.depEksikId;
    if (Array.isArray(eksik) && eksik.indexOf(oyuncu.id) >= 0) continue;
    if (durum !== 'suruyor') continue;
    gozlenen++;
    if (ids.indexOf(oyuncu.id) >= 0) ilk++;
    if (ilk >= K) { durum = 'tutuldu'; karar = i; }
    else if (ilk + (N - gozlenen) < K) { durum = 'bozuldu'; karar = i; }
  }
  let cezaKalan = 0;
  if (durum === 'bozuldu') {
    const sonra = maclar.length - 1 - karar;    
    cezaKalan = Math.max(0, a.cezaMac - sonra);
  }
  return { durum, gozlenen, ilk, gereken: K, kalanMac: Math.max(0, N - gozlenen), cezaAktif: cezaKalan > 0, cezaKalan };
}



export function sozuMoraleIsle(lig, kurallar) {
  const a = sozAyari(kurallar);
  const bos = { islenen: 0, ayrinti: [] };
  if (!a.acik || !lig || !lig.moralDefteri || !lig.moralDefteri.durumlar) return bos;
  const durumlar = lig.moralDefteri.durumlar;
  const enAz = Number(((kurallar || {}).moral || {}).moralEnAz) || 25;
  const ayrinti = [];
  const dus = (d, miktar) => {
    d.moral = Math.max(enAz, Math.round(((Number(d.moral) || 60) - miktar) * 10) / 10);
    const taban = gucCarpani(d, kurallar);
    const ek = (Number(d.primGucEk) || 1) * (Number(d.sezonPrimGucEk) || 1);
    d.gucCarpani = Math.round(taban * ek * 10000) / 10000;
  };
  for (const t of lig.takimlar || []) {
    const bozuk = new Set();
    for (const o of t.kadro || []) {
      if (!o || !o.soz) continue;
      const d = durumlar[o.id];
      const st = sozDurumu(lig, t.id, o, kurallar);
      if (!d || !st) continue;
      d.sozDurumu = st.durum;
      if (!st.cezaAktif) continue;
      bozuk.add(o.id);
      if (d.sozIslendi) continue;
      dus(d, a.cezaMoral);
      d.sozIslendi = true;
      ayrinti.push({ takim: t.id, oyuncu: o.id, moral: d.moral });
    }
     
    const tc = Math.max(0, Number(a.takimCezaMoral) || 0) * Math.min(2, bozuk.size);
    if (tc > 0) {
      for (const p of t.kadro || []) {
        const d = p && durumlar[p.id];
        if (!d || bozuk.has(p.id) || d.takimSozIslendi) continue;
        dus(d, tc);
        d.takimSozIslendi = true;
      }
    }
  }
  return { islenen: ayrinti.length, ayrinti };
}

 
 
export function sozBozukRozetMetni(st, kurallar) {
  return '◇ Söz bozuldu' + (moralAcikMi(kurallar) ? ' · oyuncu ve takım morali düşük, ' + ((st && st.cezaKalan) || 0) + ' maç' : '');
}

export function sozSinamasi() {
  const s = [];
  const ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  const kur = { kadro: { ilkOnbir: 11 } };
  const YAPI = ['KL', 'STP', 'STP', 'STP', 'STP', 'OS', 'OS', 'OS', 'OS', 'SNT', 'SNT', 'KL', 'STP', 'OS', 'SNT'];
  const kadro = onek => YAPI.map((m, j) => ({ id: onek + j, ad: onek + j, mevki: m, reyting: 70, yas: 26, kulup: 'K' }));
   
  const kur2 = (onbirIcinde, haftaSayisi, sezon) => {
    const ben = { id: 'ben', kadro: kadro('b') }, r = { id: 'r', kadro: kadro('r') };
    ben.kadro[14].katildigiHafta = 1; ben.kadro[14].katildigiSezon = '2026-27';
    ben.kadro[14].soz = { tur: 'ilkOnbir', takim: 'ben', sezon: sezon || '2026-27', hafta: 1, mac: 5, enAz: 3 };
    const sonuclar = [];
    for (let h = 1; h <= haftaSayisi; h++) {
      const onbir = ben.kadro.slice(0, 11).map(x => x.id);
      if (onbirIcinde(h)) { onbir.pop(); onbir.push('b14'); }
      sonuclar.push({ hafta: h, ev: h % 2 ? 'ben' : 'r', dep: h % 2 ? 'r' : 'ben', evGol: 1, depGol: 1,
        evOnbirId: h % 2 ? onbir : r.kadro.slice(0, 11).map(x => x.id),
        depOnbirId: h % 2 ? r.kadro.slice(0, 11).map(x => x.id) : onbir });
    }
    return { takimlar: [ben, r], sonuclar, oynananHafta: haftaSayisi, sezon: '2026-27' };
  };
  const o = l => l.takimlar[0].kadro[14];
   
  let l = kur2(h => h <= 3, 5);
  let st = sozDurumu(l, 'ben', o(l), kur);
  ok('soz tutuldu: 5 macin 3unde ilk on bir -> tutuldu, ceza yok', st && st.durum === 'tutuldu' && !st.cezaAktif, JSON.stringify(st));
   
  l = kur2(() => false, 3);
  st = sozDurumu(l, 'ben', o(l), kur);
  ok('soz bozuldu ERKEN fark edilir (3 macta 0, kalan 2 yetmez)', st && st.durum === 'bozuldu' && st.cezaAktif, JSON.stringify(st));
  l = kur2(() => false, 2);
  st = sozDurumu(l, 'ben', o(l), kur);
  ok('2 macta 0 ilk on bir: henuz SURUYOR (kalan 3 macla tutulabilir)', st && st.durum === 'suruyor', JSON.stringify(st));
   
  l = kur2(() => false, 8); st = sozDurumu(l, 'ben', o(l), kur);
  const st9 = sozDurumu(kur2(() => false, 9), 'ben', o(kur2(() => false, 9)), kur);
  ok('ceza 6 mac surer, sonra kalkar', st.cezaAktif && st.cezaKalan === 1 && !st9.cezaAktif, JSON.stringify([st.cezaKalan, st9.cezaKalan]));
   
  l = kur2(() => false, 5, '2025-26');
  ok('gecen sezonun sozu yok sayilir', sozDurumu(l, 'ben', o(l), kur) === null);
  ok('oyuncu baska takimdaysa soz yok sayilir', sozDurumu(l, 'r', o(l), kur) === null);
   
  l = kur2(() => false, 5);
  l.sonuclar.forEach((m, i) => { if (i < 3) { if (m.ev === 'ben') m.evEksikId = ['b14']; else m.depEksikId = ['b14']; } });
  st = sozDurumu(l, 'ben', o(l), kur);
  ok('T-2b: sakat/cezaliyken oynatamadigin 3 mac sozu bozmaz (sayilmaz)', st && st.durum === 'suruyor' && st.gozlenen === 2, JSON.stringify(st));
   
  l = kur2(() => false, 5); o(l).katildigiHafta = 4;
  ok('satilip geri gelen oyuncuda eski soz canlanmaz', sozDurumu(l, 'ben', o(l), kur) === null);
   
  l = kur2(() => false, 5); l.sonuclar.forEach(m => { delete m.evOnbirId; delete m.depOnbirId; });
  st = sozDurumu(l, 'ben', o(l), kur);
  ok('ilk on bir kaydi olmayan mac sayilmaz (uydurma yok)', st && st.durum === 'suruyor' && st.gozlenen === 0, JSON.stringify(st));
   
  l = kur2(() => false, 4);
  defteriYenile(l, kur);
  const d14 = Object.assign({}, l.moralDefteri.durumlar.b14), d13 = Object.assign({}, l.moralDefteri.durumlar.b13);
  const r1 = sozuMoraleIsle(l, kur);
  const e14 = l.moralDefteri.durumlar.b14, e13 = l.moralDefteri.durumlar.b13;
  ok('bozulan soz: oyuncunun morali 15, sozsuz takim arkadasinin morali takim cezasi kadar (3) duser',
     r1.islenen === 1 && Math.abs((d14.moral - e14.moral) - Math.min(15, d14.moral - 25)) < 0.05 && Math.abs((d13.moral - e13.moral) - 3) < 0.05,
     d14.moral + ' -> ' + e14.moral + ' · kontrol ' + d13.moral + ' -> ' + e13.moral);
  ok('bozulan soz: guc carpani da duser (maca ulasir)', e14.gucCarpani < d14.gucCarpani || d14.gucCarpani === gucCarpani(e14, kur),
     d14.gucCarpani + ' -> ' + e14.gucCarpani);
  const m2 = e14.moral; sozuMoraleIsle(l, kur);
  ok('iki kez islenince ceza iki kez inmez', l.moralDefteri.durumlar.b14.moral === m2, String(l.moralDefteri.durumlar.b14.moral));
   
  l = kur2(() => false, 4); defteriYenile(l, kur);
  const once1 = Object.assign({}, l.moralDefteri.durumlar.b1);
  sozuMoraleIsle(l, kur); const sonra1 = l.moralDefteri.durumlar.b1;
  sozuMoraleIsle(l, kur);
  ok('TAKIM CEZASI: bozuk soz surerken ilk on birdeki arkadasin morali 3 duser, guc carpani da duser, iki kez islenmez',
     Math.abs((once1.moral - sonra1.moral) - 3) < 0.05 && sonra1.gucCarpani < once1.gucCarpani && l.moralDefteri.durumlar.b1.moral === sonra1.moral,
     once1.moral + ' -> ' + sonra1.moral + ' · guc ' + once1.gucCarpani + ' -> ' + sonra1.gucCarpani);
  l = kur2(h => h <= 3, 5); defteriYenile(l, kur);
  const tut1 = l.moralDefteri.durumlar.b1.moral; sozuMoraleIsle(l, kur);
  ok('TAKIM CEZASI: tutulan sozde arkadasin morali degismez', l.moralDefteri.durumlar.b1.moral === tut1, String(tut1));
  ok('0 TUZAGI: kural 0 yazilinca motor da ekran da 1 der (varsayilana donmez)',
     sozSayilari({ transfer: { rolSozu: { kontrolMac: 5, enAzIlkOnbir: 0 } } }).K === 1 && /en az 1 /.test(sozMetni({ transfer: { rolSozu: { kontrolMac: 5, enAzIlkOnbir: 0 } } })));
   
  l = kur2(h => h <= 3, 5); defteriYenile(l, kur);
  const t0 = l.moralDefteri.durumlar.b14.moral; sozuMoraleIsle(l, kur);
  ok('tutulan soz morali degistirmez', l.moralDefteri.durumlar.b14.moral === t0 && l.moralDefteri.durumlar.b14.sozDurumu === 'tutuldu', String(t0));
   
  const kirp = sozMetni({ transfer: { rolSozu: { kontrolMac: 3, enAzIlkOnbir: 9 } } });
  ok('DENETIM: soz metni motorun kirptigi sayiyi yazar (en az > mac ise en az = mac)', /ilk 3 maçın en az 3 /.test(kirp), kirp);
  const mt = sozMetni({ transfer: { rolSozu: { kontrolMac: 6, enAzIlkOnbir: 4 } } });
  ok('soz metni ayardan gelir ve kesme icermez', /6/.test(mt) && /4/.test(mt) && mt.indexOf("'") < 0, mt);
   
  const e = Object.assign({}, VARSAYILAN_EKONOMI, { acik: true });
  let fark = 0;
  for (let i = 0; i < 1000; i++) {
    const x = { id: 'mz' + i, reyting: 55 + (i % 40), yas: 18 + (i % 18), katildigiHafta: i % 7, katildigiSezon: '2026-27' };
    if (maas(x, e) !== piyasaMaasi(x, e)) fark++;
  }
  ok('T-3: zamsiz 1.000 oyuncuda maas = piyasa maasi (ekonomi degismedi)', fark === 0, String(fark));
  const z = { id: 'z1', reyting: 80, yas: 26, katildigiHafta: 3, katildigiSezon: '2026-27', maasZammi: { carpan: 1.25, hafta: 3, sezon: '2026-27' } };
  ok('T-3: zam kendi katilisinda islenir (x1,25)', Math.abs(maas(z, e) - Math.round(piyasaMaasi(z, e) * 1.25 * 1000) / 1000) < 1e-9 && maas(z, e) > piyasaMaasi(z, e),
     piyasaMaasi(z, e) + ' -> ' + maas(z, e));
  const z2 = Object.assign({}, z, { katildigiHafta: 7 });
  const z3 = Object.assign({}, z, { katildigiSezon: '2027-28' });
  ok('T-3: kulup degisince (yeni katilis) zam duser, yeni kulup piyasa maasi oder', maas(z2, e) === piyasaMaasi(z2, e) && maas(z3, e) === piyasaMaasi(z3, e));
  const kd = [z, { id: 'q1', reyting: 70, yas: 25 }, { id: 'q2', reyting: 66, yas: 30 }];
  const beklenenH = Math.round((maas(z, e) + piyasaMaasi(kd[1], e) + piyasaMaasi(kd[2], e)) * 1000) / 1000;
  ok('T-3: haftalik maas zammi icerir (kasa bunu oder)', haftalikMaas(kd, e) === beklenenH && haftalikMaas(kd, e) > haftalikPiyasaMaasi(kd, e),
     haftalikPiyasaMaasi(kd, e) + ' -> ' + haftalikMaas(kd, e));
  const kdz = kd.map(o => Object.assign({}, o, { maasZammi: undefined }));
  const tav = n => nakitDenetle(n, kd, { ekonomi: e }).tamam, tavz = n => nakitDenetle(n, kdz, { ekonomi: e }).tamam;
  const sinir = haftalikPiyasaMaasi(kd, e) * e.transferTavaniOrani;
  ok('T-3: zam nakit tavanini SISIRMEZ (tavan piyasa maasindan)', tav(sinir * 0.999) === tavz(sinir * 0.999) && tav(sinir * 1.001) === false && tavz(sinir * 1.001) === false,
     'tavan ' + Math.round(sinir * 1000) / 1000);
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}
