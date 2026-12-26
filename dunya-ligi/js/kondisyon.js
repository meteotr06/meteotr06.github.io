 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 

import { oynananDk, oynayanlar } from './mac-oynayan.js?v=143066390915068';
import { keskinlikCarpani } from './keskinlik.js?v=143066390915068';
import { cezaliMi } from './ceza.js?v=143066390915068';
import { tdSakatlikKati, tdToparlanmaEki, tdYargiHatasi } from './teknikdirektor.js?v=143066390915068';
import { tavirAyari, yorgunlukPayi, tavirSecimi, tavirAcikMi } from './tavir.js?v=143066390915068';
import { ilkOnbir, takimGucu, uretec, tohumla } from './simulasyon.js?v=143066390915068';



export const VARSAYILAN_KONDISYON = {
  acik: true,

   
  baslangic: 100,           
  taban: 40,                
  tavan: 100,
   
   
   
   
   
  macDususu: 12,
  dinlenmeArtisi: 25,
  

  oynayanToparlanma: 10,
  yasliEsik: 31,            
  yasliEkDusus: 3,          
  gencEsik: 21,             
  gencEkDinlenme: 4,        

   
   
   
   
   
   
   
  etkiTaban: 0.85,
   
   
   
  etkilenenOzellikler: ['hucum', 'orta', 'defans', 'kaleci', 'hiz'],

   
   
   
  kondisyonRiskKat: 1.0,    
                            
  yasRiskEsik: 29,          
  yasRiskKat: 0.06,         
   
   
   
   
  yatkinlikBandi: 0.5,      
  nuksHaftasi: 3,           
  nuksKat: 1.5,             
  nuksSureKat: 1.3,         
  oyuncuTavani: 0.5,        
                            
                            
                            
   
   
   
  antrenmanOrani: 0,
  

  antrenmanSakatlikOrani: 0.0168,
  

  antrenmanSureKat: 0.85,

   
   
   
   
  sureDagilimi: [
    { ad: 'hafif', pay: 0.60, enAz: 1, enCok: 1 },    
    { ad: 'orta',  pay: 0.28, enAz: 2, enCok: 4 },    
    { ad: 'buyuk', pay: 0.12, enAz: 5, enCok: 8 },    
  ],
  

  sakatlikKondisyonu: 50,   
  sakatDinlenmeOrani: 0.5,  
  donusKondisyonu: 60,      
  

  hastalikDonusKondisyonu: 75,    

   
   
   
   
   
   
   
   
   
   
   
   
   
   
  otomatikRotasyon: true,   
  dinlendirmeEsigi: 55,     
                            
                            
                            
                            
                            
  dinlendirmeFarkTavani: 0,  
                            
                            

   
   
   
   
   
   
   
   
   
   
   
   
   
   
   
   
   
   
   
   
   
  tabanNormalize: true,
   
   
   
   
  rotasyonKapaliOrtKondisyon: 54.7,   
  rotasyonAcikOrtKondisyon: 75,       
                                      
                                      
                                      
};



function ayar(kurallar) {
  const k = (kurallar && kurallar.kondisyon) || {};
  return Object.assign({}, VARSAYILAN_KONDISYON, k);
}



function sayi(x, varsayilan) {
  const v = Number(x);
  return Number.isFinite(v) ? v : varsayilan;
}



function onbirKurali(kurallar) {
  return Math.max(1, Math.round(sayi(((kurallar || {}).kadro || {}).ilkOnbir, 11)));
}



function yasCarpani(yas, a) {
  return 1 + sayi(a.yasRiskKat, 0)
    * Math.max(0, sayi(yas, 25) - sayi(a.yasRiskEsik, 99));
}



function baslangicKondisyonu(kurallar) {
  const a = ayar(kurallar);
  return kirp(sayi(a.baslangic, 100), a);
}



function kimlikSirasi(x, y) {
  const a = String(x), b = String(y);
  return a < b ? -1 : a > b ? 1 : 0;
}



export function sakatlikTabani(kurallar) {
  const s = (kurallar && kurallar.simulasyon) || {};
  const x = Number(s.sakatlikOrani);
  return Number.isFinite(x) && x >= 0 ? x : 0.18;
}



export function kondisyonAcikMi(kurallar) {
  return !!ayar(kurallar).acik;
}



export function kondisyonDefteriHazirla(lig) {
  if (!lig) return { oyuncu: {}, islenenHaftalar: {} };
  lig.kondisyonDefteri = lig.kondisyonDefteri || {};
  const d = lig.kondisyonDefteri;
  d.oyuncu = d.oyuncu || {};             
  d.islenenHaftalar = d.islenenHaftalar || {};   
   
   
   
   
  if (d.tohum === undefined || d.tohum === null) d.tohum = ligTohumuUret(lig);
  return d;
}



function ligTohumuUret(lig) {
  const parcalar = [String((lig && lig.sezon) || '')];
  for (const t of ((lig && lig.takimlar) || [])) {
    parcalar.push(String(t.id));
    for (const o of (t.kadro || [])) if (o && o.id) parcalar.push(String(o.id));
  }
  return tohumla(parcalar.join('|'));
}



function kayit(lig, oyuncu, kurallar) {
  const d = kondisyonDefteriHazirla(lig);
  const id = oyuncu && oyuncu.id;
  if (!id) return null;
  if (!d.oyuncu[id]) {
    d.oyuncu[id] = {
       
      kondisyon: baslangicKondisyonu(kurallar),
      kalanHafta: 0,           
      nuksKalan: 0,            
      sakatlikSayisi: 0,
      kacirilanHafta: 0,
      bant: '',
      ad: oyuncu.ad || '',
    };
  }
  if (oyuncu.ad) d.oyuncu[id].ad = oyuncu.ad;
  return d.oyuncu[id];
}



export function kondisyonAl(lig, oyuncu, kurallar) {
  const a = ayar(kurallar);
  const id = typeof oyuncu === 'string' ? oyuncu : (oyuncu && oyuncu.id);
  const k = ((lig && lig.kondisyonDefteri && lig.kondisyonDefteri.oyuncu) || {})[id];
   
   
   
  if (!k) return baslangicKondisyonu(kurallar);
  return kirp(sayi(k.kondisyon, 100), a);
}

 
function kirp(v, a) {
  const alt = sayi(a.taban, 0);
  const ust = sayi(a.tavan, 100);
  return Math.max(alt, Math.min(ust, sayi(v, alt)));
}



export function kondisyonCarpani(kondisyonDegeri, kurallar) {
  const a = ayar(kurallar);
  if (!a.acik) return 1;
  const t = Math.max(0, Math.min(1, sayi(a.etkiTaban, 0.85)));
  const tavan = sayi(a.tavan, 100);
  const oran = Math.max(0, Math.min(1, sayi(kondisyonDegeri, 0) / tavan));
  return Math.round((t + (1 - t) * oran) * 10000) / 10000;
}



export function sakatMi(lig, oyuncuId) {
  const k = ((lig && lig.kondisyonDefteri && lig.kondisyonDefteri.oyuncu) || {})[oyuncuId];
  return !!(k && k.kalanHafta > 0);
}



export function sakatlikKalanHafta(lig, oyuncuId) {
  const k = ((lig && lig.kondisyonDefteri && lig.kondisyonDefteri.oyuncu) || {})[oyuncuId];
  const n = k && Number(k.kalanHafta);
  return Number.isFinite(n) && n > 0 ? n : 0;
}



export function sakatOlmayanlar(lig, kadro) {
  if (!lig || !lig.kondisyonDefteri) return kadro || [];
  return (kadro || []).filter(o => !sakatMi(lig, o && o.id));
}



export function sahayaCikabilirler(lig, kadro) {
  return (kadro || []).filter(o => o && !cezaliMi(lig, o.id) && !sakatMi(lig, o.id));
}



export function rotasyonOnbiri(lig, kadro, kurallar, adet, kaleciGerek = true) {
  const a = ayar(kurallar);
  const n = Math.max(1, sayi(adet, 0) || onbirKurali(kurallar));
  const uygun = sahayaCikabilirler(lig, kadro);
   
   
   
  if (!a.acik || !a.otomatikRotasyon || uygun.length <= n)
    return ilkOnbir(uygun, n, kaleciGerek);

  const esik = Number(a.dinlendirmeEsigi);
  if (!Number.isFinite(esik)) return ilkOnbir(uygun, n, kaleciGerek);
  const rey = o => Number(o && o.reyting) || 0;
  const kon = o => kondisyonAl(lig, o, kurallar);

  

  let tdHata = 0;
  if (lig && Array.isArray(lig.takimlar) && uygun.length) {
    const ilk = uygun[0];
    for (const t of lig.takimlar) {
      if ((t.kadro || []).some(o => o && ilk && o.id === ilk.id)) {
        tdHata = tdYargiHatasi(t); break;
      }
    }
  }
  const tohumMetni = String((lig && lig.sezon) || '') + '|td11|'
    + String((lig && lig.oynananHafta) || 0);
  const sapma = o => {
    if (!tdHata || !o || !o.id) return 1;
    const r = uretec(tohumla(tohumMetni + '|' + o.id))();
    return 1 + (r * 2 - 1) * tdHata;         
  };
  const etkin = o => rey(o) * kondisyonCarpani(kon(o), kurallar) * sapma(o);

  const taze = uygun.filter(o => kon(o) >= esik);
  const yorgun = uygun.filter(o => kon(o) < esik).sort((x, y) => etkin(y) - etkin(x));

   
   
   
   
  const fark = sayi(a.dinlendirmeFarkTavani, 0);
  const tazeEnIyi = taze.length ? Math.max.apply(null, taze.map(rey)) : -Infinity;

  const havuz = taze.slice();
  for (const o of yorgun) {
    if (fark > 0 && tazeEnIyi < rey(o) - fark) havuz.push(o);
  }
   
   
   
  if (kaleciGerek && !havuz.some(o => o.mevki === 'KL')) {
    const kl = yorgun.find(o => o.mevki === 'KL');
    if (kl && !havuz.includes(kl)) havuz.push(kl);
  }
  for (const o of yorgun) {
    if (havuz.length >= n) break;
    if (!havuz.includes(o)) havuz.push(o);
  }

   
   
   
  const olcek = havuz.map(o => Object.assign({}, o, { reyting: etkin(o) }));
  const secilen = ilkOnbir(olcek, n, kaleciGerek).map(x => x.id);
  const sira = new Map(secilen.map((id, i) => [id, i]));
  return havuz.filter(o => sira.has(o.id))
    .sort((x, y) => sira.get(x.id) - sira.get(y.id));
}



export function sakatlar(lig, takimId) {
  const t = (lig && lig.takimlar || []).find(x => x.id === takimId);
  if (!t) return [];
  const d = (lig.kondisyonDefteri || {}).oyuncu || {};
  return (t.kadro || [])
    .filter(o => o && d[o.id] && d[o.id].kalanHafta > 0)
    .map(o => ({
      id: o.id, ad: o.ad, mevki: o.mevki,
      kalanHafta: d[o.id].kalanHafta,
      toplamHafta: d[o.id].toplamHafta || d[o.id].kalanHafta,
      bant: d[o.id].bant || '',
      kondisyon: Math.round(d[o.id].kondisyon),
    }))
    .sort((a, b) => b.kalanHafta - a.kalanHafta);
}



export function yatkinlik(oyuncu, kurallar) {
  const a = ayar(kurallar);
  const band = Math.max(0, Math.min(0.95, sayi(a.yatkinlikBandi, 0)));
  const id = String(typeof oyuncu === 'string' ? oyuncu : (oyuncu && oyuncu.id) || '');
  if (!id) return 1;
  const u = uretec(tohumla('yatkinlik|' + id))();
  return Math.round(((1 - band) + 2 * band * u) * 10000) / 10000;
}



export function sakatlikOlasiligi(lig, oyuncu, kurallar, sahadakiSayi, normalizeKat) {
  const a = ayar(kurallar);
  const n = Math.max(1, sayi(sahadakiSayi, onbirKurali(kurallar)));
  const taban = sakatlikTabani(kurallar);
   
   
   
   
  const nk = (a.tabanNormalize && sayi(normalizeKat, 0) > 0) ? sayi(normalizeKat, 1) : 1;
  const kisiTaban = taban / n / nk;

  const kon = kondisyonAl(lig, oyuncu, kurallar);
  const tavan = sayi(a.tavan, 100);
  const kondisyonKat = 1 + sayi(a.kondisyonRiskKat, 0)
    * Math.max(0, 1 - kon / tavan);

  const yas = sayi(oyuncu && oyuncu.yas, 25);
  const yasKat = yasCarpani(yas, a);

  const yatkinlikKat = yatkinlik(oyuncu, kurallar);

  const kay = ((lig && lig.kondisyonDefteri && lig.kondisyonDefteri.oyuncu) || {})[oyuncu && oyuncu.id];
  const nuksKat = (kay && kay.nuksKalan > 0) ? sayi(a.nuksKat, 1) : 1;

  

  let antrenmanKat = 1;
  const ant = (kurallar && kurallar.antrenman) || {};
  if (ant.acik !== false && oyuncu && oyuncu.id) {
    const ad = lig && lig.antrenmanDefteri;
    

    for (const seanslar of [ad && ad.seanslar]) {
      if (!seanslar || antrenmanKat > 1) continue;
      for (const tid in seanslar) {
        const liste = seanslar[tid];
        if (Array.isArray(liste) && liste.some(x => x && x.oyuncuId === oyuncu.id)) {
          antrenmanKat = Math.max(1, sayi(ant.sakatlikRiskiCarpani, 1));
          break;
        }
      }
    }
  }

  

  let tdKat = 1, takimi = null;
  if (lig && Array.isArray(lig.takimlar) && oyuncu && oyuncu.id) {
    for (const t of lig.takimlar) {
      if ((t.kadro || []).some(o => o && o.id === oyuncu.id)) {
        tdKat = tdSakatlikKati(t); takimi = t; break;
      }
    }
  }

  

  const onl = ant.onleme;
  const onlemeKat = (onl && onl.acik === true && ant.acik !== false && takimi && takimi.kullanici) ? onlemeKatsayisi(lig, takimi.id, onl) : 1;

  const ham = kisiTaban * kondisyonKat * yasKat * yatkinlikKat * nuksKat
    * antrenmanKat * tdKat * onlemeKat;
  const kelepce = Math.max(0, Math.min(1, sayi(a.oyuncuTavani, 1)));
  const p = Math.max(0, Math.min(kelepce, ham));
  return {
    p, ham, taban, kisiTaban, bolen: n, kondisyon: kon,
    antrenmanKat: yuvarla(antrenmanKat), tdKat: yuvarla(tdKat), onlemeKat: yuvarla(onlemeKat),
    kondisyonKat: yuvarla(kondisyonKat), yasKat: yuvarla(yasKat),
    yatkinlikKat: yuvarla(yatkinlikKat), nuksKat: yuvarla(nuksKat),
    normalizeKat: yuvarla(nk),
     
     
    kelepcelendi: ham > kelepce,
  };
}

function yuvarla(x) { return Math.round((Number(x) || 0) * 10000) / 10000; }



export function onlemeKatsayisi(lig, takimId, onl) { return onlemeUyumu(lig, takimId, onl).kat; }
 
export function onlemeUyumu(lig, takimId, onl) {
  const o = onl || {}, P = Math.max(1, Math.round(sayi(o.pencere, 6))), U = Math.max(1, Math.round(sayi(o.tamUyum, 5))), tk = Math.min(1, Math.max(0, sayi(o.tamKat, 0.75)));
  const d = lig && lig.antrenmanDefteri, l = d && d.onleme && d.onleme[takimId];
  if (!Array.isArray(l) || !onl) return { k: 0, P, U, kat: 1 };
  const ref = Number(lig.oynananHafta) || 0, sz = lig.sezon || null;
  const k = new Set(l.filter(x => x && (x.sezon || null) === sz && Number(x.hafta) > ref - P && Number(x.hafta) <= ref).map(x => Number(x.hafta))).size;
  return { k, P, U, kat: k >= U ? tk : k === U - 1 ? 1 - (1 - tk) / 2 : 1 };
}





export function nuksSuresi(hafta, nuksKalan, a, rast) {
  const h = Math.max(1, Math.round(Number(hafta) || 1)), nk = Number(nuksKalan) > 0 ? Math.max(1, sayi(a && a.nuksSureKat, 1)) : 1;
  if (nk <= 1) return h;
  const ham = h * nk; return Math.max(1, Math.floor(ham) + (rast() < ham - Math.floor(ham) ? 1 : 0));
}

function sureCek(kurallar, rast) {
  const a = ayar(kurallar);
  const bantlar = (Array.isArray(a.sureDagilimi) && a.sureDagilimi.length)
    ? a.sureDagilimi : VARSAYILAN_KONDISYON.sureDagilimi;
  let toplam = 0;
  for (const b of bantlar) toplam += Math.max(0, sayi(b.pay, 0));
  if (!(toplam > 0)) return { hafta: 1, bant: 'hafif' };
  let x = rast() * toplam;
  for (const b of bantlar) {
    x -= Math.max(0, sayi(b.pay, 0));
    if (x <= 0) {
      const en = Math.max(1, Math.round(sayi(b.enAz, 1)));
      const ec = Math.max(en, Math.round(sayi(b.enCok, en)));
      return { hafta: en + Math.floor(rast() * (ec - en + 1)), bant: b.ad || '' };
    }
  }
  return { hafta: 1, bant: bantlar[0].ad || 'hafif' };
}



 
export function kondisyonGoruntusu(lig, kurallar) {
  const g = {};
  for (const t of (lig && lig.takimlar) || []) for (const o of t.kadro || []) if (o && o.id) g[o.id] = kondisyonAl(lig, o, kurallar);
  return g;
}

export function kondisyonHaftasiniIsle(lig, kurallar, haftaSonuclari, macOncesi) {
  const bos = { hafta: 0, yeniSakatlar: [], iyilesenler: [], tekrar: false, uyarilar: [] };
  const a = ayar(kurallar);

  

  if (!a.acik) {
    const defter = ((lig && lig.kondisyonDefteri && lig.kondisyonDefteri.oyuncu) || {});
    const acilan = [];
    const oyuncuBul = id => {
      for (const t of ((lig && lig.takimlar) || [])) {
        const o = (t.kadro || []).find(x => x && x.id === id);
        if (o) return { ad: o.ad, takim: t.id };
      }
      return { ad: id, takim: null };
    };
    for (const id of Object.keys(defter)) {
      const kayit = defter[id];
      if (kayit && Number(kayit.kalanHafta) > 0) {
        kayit.kalanHafta = 0;
        const bilgi = oyuncuBul(id);
        acilan.push({ id, ad: bilgi.ad, takim: bilgi.takim, sebep: 'modül kapalı' });
      }
    }
    return Object.assign({}, bos, { iyilesenler: acilan, kapaliBosaltildi: acilan.length });
  }

  if (!lig || !Array.isArray(haftaSonuclari) || !haftaSonuclari.length) return bos;

  const d = kondisyonDefteriHazirla(lig);
  const hafta = Number(haftaSonuclari[0].hafta) || (Number(lig.oynananHafta) || 0);
  if (d.islenenHaftalar[hafta]) {
     
     
    return Object.assign({}, bos, { hafta, tekrar: true });
  }
   
   
   
   
   
   

  const uyarilar = [];
   
   
   
   
   
   
   
   
   
   
  const oynayan = new Set();
  const bolen = {};
  let kayitliOnbirVar = false;
   
  const sahaPayi = {};
  for (const s of haftaSonuclari) {
    const sure = Number(s && s.istatistik && s.istatistik.macDakika) || Number((kurallar.simulasyon || {}).macDakika) || 90;
    for (const o of (s && s.olaylar) || []) if (o && o.tur === 'kirmizi' && o.oyuncuId && Number.isFinite(Number(o.dakika))) sahaPayi[String(o.oyuncuId)] = Math.max(0, Math.min(1, Number(o.dakika) / sure));
    for (const alan of ['evOnbirId', 'depOnbirId']) {
      const liste = s && s[alan];
      if (Array.isArray(liste) && liste.length) {
        kayitliOnbirVar = true;
        const bu = Math.max(1, liste.length), trf = alan === 'evOnbirId' ? 'ev' : 'dep', dkVar = !!s[trf + 'Dakika'];
        (dkVar ? oynayanlar(s, trf) : liste).forEach(id => {
          if (!id) return;
          oynayan.add(String(id));
          bolen[String(id)] = bu;
          if (dkVar) sahaPayi[String(id)] = Math.max(0, Math.min(1, oynananDk(s, trf, id) / 90));    
        });
      }
    }
  }
  if (!kayitliOnbirVar) {
     
     
     
     
    uyarilar.push('Maç sonuçlarında evOnbirId/depOnbirId yok: '
      + 'kondisyon ve sakatlık işlenemedi (lig.js yaması uygulanmamış).');
    return Object.assign({}, bos, { hafta, uyarilar });
  }
   
   
  const onbirKural = onbirKurali(kurallar);

   
  const macaCikanTakim = new Set();
   
  const m2Takim = new Set(), m2Sakat = {};
  for (const s of haftaSonuclari) {
    macaCikanTakim.add(s.ev); macaCikanTakim.add(s.dep);
    if (Array.isArray(s.sakatlar)) { m2Takim.add(s.ev); m2Takim.add(s.dep); for (const x of s.sakatlar) if (x && x.id && !m2Sakat[x.id]) m2Sakat[x.id] = x; }
  }

   
   
   
  const tumOyuncular = [];
  for (const t of (lig.takimlar || [])) {
    for (const o of (t.kadro || [])) {
      if (o && o.id) tumOyuncular.push({ o, takim: t });
    }
  }
   
   
   
   
  tumOyuncular.sort((x, y) => kimlikSirasi(x.o.id, y.o.id));

  const iyilesenler = [];
  

  const iyilesmeyiGeriAl = id => { const i = iyilesenler.findIndex(x => x.id === id); if (i < 0) return false; iyilesenler.splice(i, 1); return true; };
   
   
  const nuksluBaslayan = [];
   
  const macOncesiKondisyon = {};
  for (const { o } of tumOyuncular) {
     
    const g = macOncesi && Number(macOncesi[o.id]);
    macOncesiKondisyon[o.id] = Number.isFinite(g) ? g : kondisyonAl(lig, o, kurallar);
  }

  

  const tvA = tavirAyari(kurallar);
  const rahatTakim = new Set();
  if (tavirAcikMi(kurallar)) for (const m of haftaSonuclari || []) {    
    if (m && m.evTavir && m.evTavir.tavir === 'rahat') rahatTakim.add(m.ev);
    if (m && m.depTavir && m.depTavir.tavir === 'rahat') rahatTakim.add(m.dep);
  }
   
  const adf = lig.antrenmanDefteri, isl = adf && adf.islenenSeanslar && adf.islenenSeanslar.hafta === (Number(lig.oynananHafta) || 0) ? adf.islenenSeanslar.seanslar : null;
  const cekilisAntrenmani = isl ? Object.assign({}, adf, { seanslar: isl }) : adf;
  const rahatYor = Math.min(1, Math.max(0, sayi(tvA.rahatYorgunlukAzaltma, 0)));
  const rahatSak = Math.min(1, Math.max(0, sayi(tvA.rahatSakatlikAzaltma, 0)));

   
  const stilYor = new Map(); for (const m of haftaSonuclari || []) { const q = m && m.istatistik && m.istatistik.stil; if (q) { stilYor.set(m.ev, Number(q.ev && q.ev.yor) || 1); stilYor.set(m.dep, Number(q.dep && q.dep.yor) || 1); } }

   
  for (const { o, takim } of tumOyuncular) {
    const k = kayit(lig, o, kurallar);
    if (!k) continue;
    const yas = sayi(o.yas, 25);

    if (k.kalanHafta > 0) {
      k.kalanHafta--;
      k.kacirilanHafta = (k.kacirilanHafta || 0) + 1;
       
      k.kondisyon = kirp(k.kondisyon
        + sayi(a.dinlenmeArtisi, 0) * sayi(a.sakatDinlenmeOrani, 0), a);
      if (k.kalanHafta === 0) {
         
         
        k.kondisyon = kirp(Math.min(k.kondisyon, k.bant === 'hastalık' ? sayi(a.hastalikDonusKondisyonu, sayi(a.donusKondisyonu, 60)) : sayi(a.donusKondisyonu, 60)), a);
         
        if (k.bant !== 'hastalık') { k.nuksKalan = Math.max(0, Math.round(sayi(a.nuksHaftasi, 0)));
        if (k.bolge) k.bolgeKalan = 8; }
        iyilesenler.push({ id: o.id, ad: o.ad, takim: takim.id,
          kondisyon: Math.round(k.kondisyon), sure: Number.isInteger(k.toplamHafta) && k.toplamHafta > 0 ? k.toplamHafta : undefined });    
      }
      continue;    
    }

     
     
     
     
     
     
     
     
    nuksluBaslayan.push({ o, k });

    if (oynayan.has(String(o.id))) {
      const ek = yas >= sayi(a.yasliEsik, 99) ? sayi(a.yasliEkDusus, 0) : 0;
      const rahatKat = rahatTakim.has(takim.id) ? 1 - rahatYor * yorgunlukPayi(macOncesiKondisyon[o.id], tvA) : 1;    
      k.kondisyon = kirp(k.kondisyon - (sayi(a.macDususu, 0) + ek) * rahatKat * (stilYor.get(takim.id) ?? 1) * (sahaPayi[String(o.id)] ?? 1) + sayi(a.oynayanToparlanma, 0), a);    
    } else {
      const ek = yas <= sayi(a.gencEsik, 0) ? sayi(a.gencEkDinlenme, 0) : 0;
      

      const tdEk = tdToparlanmaEki(takim);
      k.kondisyon = kirp(k.kondisyon + sayi(a.dinlenmeArtisi, 0) + ek + tdEk, a);
    }
  }

   
   
   
   
   
   
   
   
   
   
  const yeniSakatlar = [];
  const antrenman = Math.max(0, sayi(a.antrenmanOrani, 0));
   
  const antOran = Math.max(0, sayi(a.antrenmanSakatlikOrani, 0)) * sakatlikTabani(kurallar) / 0.40;

   
   
   
   
  const normalizeKat = a.tabanNormalize
    ? haftaOrtalamaKat(lig, kurallar, tumOyuncular, oynayan, macOncesiKondisyon)
    : 0;

  for (const { o, takim } of tumOyuncular) {
    const k = kayit(lig, o, kurallar);
    if (!k || k.kalanHafta > 0) continue;         
    const sahada = oynayan.has(String(o.id));
    const macOynadi = sahada && macaCikanTakim.has(takim.id);
    

    if (!macOynadi && (antrenman <= 0 || (antOran > 0 && macaCikanTakim.has(takim.id)))) continue;
    if (macOynadi && m2Takim.has(takim.id)) {
      const x = m2Sakat[o.id], sr = x ? sakatlikHaftasi(x, kurallar) : null; if (!sr || !sr.hafta) continue;
      

      let dk2; try { dk2 = sakatlikOlasiligi(Object.assign({}, lig, { antrenmanDefteri: cekilisAntrenmani, kondisyonDefteri: Object.assign({}, d, { oyuncu: Object.assign({}, d.oyuncu, { [o.id]: Object.assign({}, k, { kondisyon: macOncesiKondisyon[o.id] }) }) }) }), { id: o.id, ad: o.ad, yas: o.yas }, kurallar, bolen[String(o.id)] || onbirKural, normalizeKat); } catch (e) { dk2 = undefined; }
      k.kalanHafta = k.toplamHafta = sr.hafta; k.bant = sr.bant; k.sakatlikSayisi = (k.sakatlikSayisi || 0) + 1;
      k.kondisyon = kirp(Math.min(k.kondisyon, sayi(a.sakatlikKondisyonu, 50)), a);
      k.bolge = x.bolge; k.bolgeCins = x.cins; k.bolgeKalan = 0;    
      yeniSakatlar.push({ id: o.id, ad: o.ad, mevki: o.mevki, takim: takim.id, hafta: sr.hafta, bant: sr.bant, sebep: 'maçta sakatlandı', gun: x.gun, dakika: x.dk, bolge: x.bolge, nuks: x.nuks || undefined, olasilik: dk2 ? dk2.p : undefined, dokum: dk2 });
      continue;
    }

     
    const gecici = { id: o.id, ad: o.ad, yas: o.yas };
    

    const sahteLig = Object.assign({}, lig, { antrenmanDefteri: cekilisAntrenmani, kondisyonDefteri: Object.assign({}, d, { oyuncu: Object.assign({}, d.oyuncu, {
      [o.id]: Object.assign({}, k, { kondisyon: macOncesiKondisyon[o.id] }),
    }) }) });
     
    const kisiBolen = bolen[String(o.id)] || onbirKural;
    const dokum = sakatlikOlasiligi(sahteLig, gecici, kurallar, kisiBolen, normalizeKat);
    const p = macOynadi ? dokum.p * (sahaPayi[String(o.id)] ?? 1) * (rahatTakim.has(takim.id) ? 1 - rahatSak * yorgunlukPayi(macOncesiKondisyon[o.id], tvA) : 1) : dokum.p * antrenman;    

    const rast = uretec(tohumla('sakatlik|' + d.tohum + '|' + (lig.sezon || '') + '|' + hafta + '|' + o.id + (lig.macTuzu ? '|' + lig.macTuzu : '')));    
    if (rast() < p) {
      const sure = sureCek(kurallar, rast);
      

      k.kalanHafta = nuksSuresi(sure.hafta, k.nuksKalan, a, rast);
      k.toplamHafta = k.kalanHafta;
      k.bant = sure.bant;
      k.sakatlikSayisi = (k.sakatlikSayisi || 0) + 1;
      k.kondisyon = kirp(Math.min(k.kondisyon, sayi(a.sakatlikKondisyonu, 50)), a);
      

      k.bolge = null; k.bolgeCins = null; k.bolgeKalan = 0;
      const donus = iyilesmeyiGeriAl(o.id);
      yeniSakatlar.push({
        id: o.id, ad: o.ad, mevki: o.mevki, takim: takim.id,
        hafta: k.kalanHafta, bant: sure.bant,
        sebep: macOynadi ? 'maçta sakatlandı' : 'antrenmanda sakatlandı',
        olasilik: dokum.p, dokum, donusHaftasi: donus || undefined,
      });
    }
  }

   
   
  

   
  if (antOran > 0) {
    const antKat = Math.max(0, sayi(a.antrenmanSureKat, 0.85));
    const ant = (kurallar && kurallar.antrenman) || {}, onl = ant.onleme, tdK = new Map();
    for (const { o, takim } of tumOyuncular) {
      if (!macaCikanTakim.has(takim.id)) continue;
      const k = kayit(lig, o, kurallar);
      if (!k || k.kalanHafta > 0) continue;
      if (!tdK.has(takim.id)) tdK.set(takim.id, sayi(tdSakatlikKati(takim), 1) * ((onl && onl.acik === true && ant.acik !== false && takim.kullanici) ? onlemeKatsayisi(lig, takim.id, onl) : 1));
      const nK = k.nuksKalan > 0 ? sayi(a.nuksKat, 1) : 1;
      const p = Math.min(sayi(a.oyuncuTavani, 0.5), antOran * yatkinlik(o, kurallar) * nK * tdK.get(takim.id));
      const rast = uretec(tohumla('antrenmanSakatlik|' + d.tohum + '|' + (lig.sezon || '') + '|' + hafta + '|' + o.id + (lig.macTuzu ? '|' + lig.macTuzu : '')));
      if (rast() >= p) continue;
       
      const y = rast(); let gun = y < 0.15 ? 1 + Math.floor(rast() * 3) : y < 0.37 ? 4 + Math.floor(rast() * 4) : y < 0.81 ? 8 + Math.floor(rast() * 21) : 29 + Math.floor(-Math.log(1 - rast()) * 34);
      gun = Math.round(gun * antKat); if (gun <= 3) continue;
      const sure = sakatlikHaftasi({ gun }, kurallar);
      k.kalanHafta = nuksSuresi(sure.hafta, k.nuksKalan, a, rast);
      k.toplamHafta = k.kalanHafta; k.bant = sure.bant; k.sakatlikSayisi = (k.sakatlikSayisi || 0) + 1;
      k.kondisyon = kirp(Math.min(k.kondisyon, sayi(a.sakatlikKondisyonu, 50)), a);
      k.bolge = null; k.bolgeCins = null; k.bolgeKalan = 0;    
      const donus = iyilesmeyiGeriAl(o.id);    
      yeniSakatlar.push({ id: o.id, ad: o.ad, mevki: o.mevki, takim: takim.id, hafta: k.kalanHafta, bant: sure.bant,
        sebep: 'antrenmanda sakatlandı', antrenman: true, gun, olasilik: yuvarla(p), donusHaftasi: donus || undefined });
    }
  }

   
   
   
   
   
  for (const { k } of nuksluBaslayan) {
    if (k.kalanHafta > 0) continue;
    if (k.nuksKalan > 0) k.nuksKalan--;
    if (k.bolgeKalan > 0) k.bolgeKalan--;
  }

   
  for (const t of (lig.takimlar || [])) {
    const u = eksikDenetle(lig, t, kurallar);
    u.forEach(x => uyarilar.push(t.ad + ': ' + x));
  }

   
   
  d.islenenHaftalar[hafta] = true;

  return { hafta, yeniSakatlar, iyilesenler, tekrar: false, uyarilar,
    normalizeKat: yuvarla(normalizeKat) };
}



function haftaOrtalamaKat(lig, kurallar, tumOyuncular, oynayan, macOncesiKondisyon) {
  const a = ayar(kurallar);
  const tavan = sayi(a.tavan, 100);
  let toplam = 0, adet = 0;
  for (const { o } of tumOyuncular) {
    if (!oynayan.has(String(o.id))) continue;
    const kon = sayi(macOncesiKondisyon[o.id], sayi(a.baslangic, 100));
    const kKat = 1 + sayi(a.kondisyonRiskKat, 0) * Math.max(0, 1 - kon / tavan);
    toplam += kKat * yasCarpani(sayi(o.yas, 25), a) * yatkinlik(o, kurallar);
    adet++;
  }
  return adet ? toplam / adet : 0;
}



export function macSakatlikRiskleri(lig, kurallar, onbirler) {
  if (!kondisyonAcikMi(kurallar)) return null;
  const a = ayar(kurallar);
  const tum = []; for (const t of (lig.takimlar || [])) for (const o of (t.kadro || [])) if (o && o.id) tum.push({ o, takim: t });
  const kon = {}; for (const { o } of tum) kon[o.id] = kondisyonAl(lig, o, kurallar);
  const oynayan = new Set([].concat(...(onbirler || [])).map(String)), nk = a.tabanNormalize ? haftaOrtalamaKat(lig, kurallar, tum, oynayan, kon) : 0;
  const tv = tavirAyari(kurallar), tvAcik = tavirAcikMi(kurallar), rahat = Math.min(1, Math.max(0, sayi(tv.rahatSakatlikAzaltma, 0))), n = onbirKurali(kurallar), r = {};    
  for (const { o, takim } of tum) r[o.id] = sakatlikOlasiligi(lig, o, kurallar, n, nk).p * (tvAcik && tavirSecimi(lig, takim.id) === 'rahat' ? 1 - rahat * yorgunlukPayi(kon[o.id], tv) : 1);
  return r;
}

 
export function nuksBolgeleri(lig) {
  const d = ((lig || {}).kondisyonDefteri || {}).oyuncu || {}, r = {};
  for (const id in d) if (d[id] && d[id].bolge && d[id].bolgeKalan > 0) r[id] = [d[id].bolge, d[id].bolgeCins];
  return r;
}

 
export function sakatlikHaftasi(x, kurallar) {
  const a = ayar(kurallar), g = sayi(x && x.gun, 0); if (!(g > 0) || (x && x.devam)) return { hafta: 0, bant: '' };
  const b = ((Array.isArray(a.sureDagilimi) && a.sureDagilimi.length) ? a.sureDagilimi : VARSAYILAN_KONDISYON.sureDagilimi).slice().sort((p, q) => sayi(p.enCok, 1) - sayi(q.enCok, 1));
  const hafta = Math.max(1, Math.ceil(g / 7));
  return { hafta, bant: (b.find(z => hafta <= sayi(z.enCok, 1)) || b[b.length - 1]).ad || '' };
}



export function kondisyonluKadro(lig, kadro, kurallar) {
  const a = ayar(kurallar);
  if (!a.acik) return (kadro || []).slice();
  const alanlar = Array.isArray(a.etkilenenOzellikler) && a.etkilenenOzellikler.length
    ? a.etkilenenOzellikler : VARSAYILAN_KONDISYON.etkilenenOzellikler;
  return (kadro || []).map(o => {
    if (!o) return o;
    const kon = kondisyonAl(lig, o, kurallar);
    const c = kondisyonCarpani(kon, kurallar);
     
    const ks = keskinlikCarpani(lig, o, kurallar);
    const kopya = Object.assign({}, o, { kondisyon: Math.round(kon), kondisyonCarpani: c, keskinlikCarpani: ks });
    for (const alan of alanlar) {
      const v = Number(o[alan]);
      if (Number.isFinite(v)) kopya[alan] = Math.round(v * c * ks * 10) / 10;
    }
    return kopya;
  });
}



export function macKadrosu(lig, takim, kurallar) {
  const a = ayar(kurallar);
  const n = onbirKurali(kurallar);
  const hamKadro = (takim && takim.kadro) || [];
  const hamOnbir = Array.isArray(takim && takim.sabitOnbir) ? takim.sabitOnbir : null;
  const uygun = sahayaCikabilirler(lig, hamKadro);

   
   
  if (!a.acik) {
     
    const kadroId = new Set(hamKadro.map(o => o && o.id));
    return { kadro: uygun, sabitOnbir: hamOnbir ? sahayaCikabilirler(lig, hamOnbir.filter(o => o && kadroId.has(o.id))) : null };
  }

   
   
  let secilenler;
  if (hamOnbir && hamOnbir.length) {
    const kullanici = sahayaCikabilirler(lig, hamOnbir);
    const varOlan = new Set(kullanici.map(o => o && o.id));
    const eksik = n - kullanici.length;
     
    const kaleciVar = kullanici.some(o => o && o.mevki === 'KL');
    const tamamlayici = eksik > 0
      ? rotasyonOnbiri(lig, uygun.filter(o => !varOlan.has(o.id)), kurallar,
          eksik, !kaleciVar)
      : [];
    secilenler = kullanici.concat(tamamlayici).slice(0, n);
  } else {
    secilenler = rotasyonOnbiri(lig, uygun, kurallar, n);
  }

   
  const olcekli = kondisyonluKadro(lig, uygun, kurallar);
  const harita = new Map(olcekli.map(o => [o.id, o]));
   
   
   
   
  const sabitOnbir = secilenler.map(o => {
    const oo = harita.get(o && o.id);
    if (!oo) return null;
     
    return (o && o._yuva) ? Object.assign({}, oo, { _yuva: o._yuva }, o._dizilisKod ? { _dizilisKod: o._dizilisKod } : {}) : oo;
  }).filter(Boolean);
  return { kadro: olcekli, sabitOnbir };
}



export function onbirKondisyonu(lig, onbir, kurallar) {
  const liste = (onbir || []).filter(Boolean);
  if (!liste.length) {
    return { ortalama: 0, carpan: 1, enCokEtkilenen: '', ortCarpan: 1,
      duzCarpan: 1, hucumOran: 1, ortaOran: 1, defansOran: 1, kaleciOran: 1,
      genelOran: 1, genelEtkilenmez: true, enDusuk: null, sayi: 0 };
  }
  let toplam = 0, duzToplam = 0, enDusuk = null;
  for (const o of liste) {
    const k = kondisyonAl(lig, o, kurallar);
    toplam += k;
    duzToplam += kondisyonCarpani(k, kurallar);
    if (!enDusuk || k < enDusuk.kondisyon) {
      enDusuk = { id: o.id, ad: o.ad, kondisyon: Math.round(k) };
    }
  }

   
  const s = (kurallar || {}).simulasyon;
  const tam = takimGucu(liste, s);
  const kisik = takimGucu(kondisyonluKadro(lig, liste, kurallar), s);
  const oran = (x, y) => (Number(y) > 0
    ? Math.round((Number(x) / Number(y)) * 1000) / 1000 : 1);
  const hucumOran = oran(kisik.hucum, tam.hucum);
  const ortaOran = oran(kisik.orta, tam.orta);
  const defansOran = oran(kisik.defans, tam.defans);
  const kaleciOran = oran(kisik.kaleci, tam.kaleci);
  const genelOran = oran(kisik.genel, tam.genel);

   
  const alanlar = [
    { ad: 'hücum', oran: hucumOran }, { ad: 'orta', oran: ortaOran },
    { ad: 'defans', oran: defansOran }, { ad: 'kaleci', oran: kaleciOran },
  ];
  let enKotu = alanlar[0];
  for (const x of alanlar) if (x.oran < enKotu.oran) enKotu = x;

  return {
    ortalama: Math.round((toplam / liste.length) * 10) / 10,
    carpan: enKotu.oran,
    enCokEtkilenen: enKotu.ad,
     
    ortCarpan: Math.round(((hucumOran + ortaOran + defansOran + kaleciOran) / 4)
      * 1000) / 1000,
     
     
    duzCarpan: Math.round((duzToplam / liste.length) * 1000) / 1000,
    hucumOran, ortaOran, defansOran, kaleciOran, genelOran,
    genelEtkilenmez: true,
    enDusuk, sayi: liste.length,
  };
}



export function kondisyonDokumu(lig, takimId, kurallar) {
  const t = ((lig && lig.takimlar) || []).find(x => x.id === takimId);
  if (!t) return [];
  const d = ((lig.kondisyonDefteri || {}).oyuncu) || {};
  return (t.kadro || []).filter(Boolean).map(o => {
    const k = d[o.id] || {};
    const kon = kondisyonAl(lig, o, kurallar);
    return {
      id: o.id, ad: o.ad, mevki: o.mevki, yas: o.yas,
      kondisyon: Math.round(kon),
      carpan: kondisyonCarpani(kon, kurallar),
      sakat: (k.kalanHafta || 0) > 0,
      kalanHafta: k.kalanHafta || 0,
      bant: k.bant || '',
      nuksKalan: k.nuksKalan || 0,
      sakatlikSayisi: k.sakatlikSayisi || 0,
      yatkinlik: yatkinlik(o, kurallar),
    };
  }).sort((a, b) => (Number(b.sakat) - Number(a.sakat)) || (a.kondisyon - b.kondisyon));
}



export function eksikDenetle(lig, takim, kurallar) {
  const u = [];
  if (!takim) return u;
  const gerekli = onbirKurali(kurallar);
  const cikabilir = sahayaCikabilirler(lig, takim.kadro || []);
  if (cikabilir.length < gerekli) {
    u.push('sahaya çıkabilecek ' + gerekli + ' oyuncu yok (' + cikabilir.length + ').');
  }
  if (!cikabilir.some(o => o.mevki === 'KL')) {
    u.push('çıkabilecek kaleci yok — kalede güç varsayılan 50 sayılır.');
  }
  return u;
}



export function beklenenSakatlik(kurallar, varsayim) {
  const a = ayar(kurallar);
  const v = varsayim || {};
  const lig = v.lig || null;
  const tavan = sayi(a.tavan, 100);
  const taban = sakatlikTabani(kurallar);
  const onbir = onbirKurali(kurallar);
  const kadroToplam = Math.max(onbir,
    sayi(((kurallar || {}).kadro || {}).toplam, 15));
  const antrenman = Math.max(0, sayi(a.antrenmanOrani, 0));
  const notlar = [];

   
  let takimSayisi, haftaSayisi, takimMac, bayVar = false, takimMacKaynak;
  if (lig && Array.isArray(lig.fikstur) && lig.fikstur.length) {
    takimSayisi = ((lig.takimlar) || []).length;
    haftaSayisi = lig.fikstur.length;
    takimMac = lig.fikstur.reduce(
      (t, h) => t + (((h || {}).maclar) || []).length * 2, 0);
    bayVar = takimMac < takimSayisi * haftaSayisi;
    takimMacKaynak = 'fikstür';
  } else {
    takimSayisi = Math.max(1, Math.round(sayi(v.takimSayisi, 8)));
    haftaSayisi = Math.max(0, Math.round(sayi(v.haftaSayisi, 14)));
    bayVar = takimSayisi % 2 === 1;
    takimMac = (bayVar ? takimSayisi - 1 : takimSayisi) * haftaSayisi;
    takimMacKaynak = 'varsayım';
  }
  if (bayVar) {
    notlar.push('Tek sayıda takım: her hafta bir takım BAY kalıyor, '
      + 'takım-maç sayısı buna göre düşürüldü.');
  }

   
   
   
   
   
   
  let sahadakiler = null, yedekler = null;
  const defterVar = !!(lig && lig.kondisyonDefteri
    && lig.kondisyonDefteri.oyuncu
    && Object.keys(lig.kondisyonDefteri.oyuncu).length);
  if (lig && Array.isArray(lig.takimlar) && lig.takimlar.length) {
    sahadakiler = []; yedekler = [];
    for (const t of lig.takimlar) {
      const uygun = sahayaCikabilirler(lig, t.kadro || []);
      const onbiri = rotasyonOnbiri(lig, uygun, kurallar, onbir);
      const secili = new Set(onbiri.map(o => o && o.id));
      for (const o of onbiri) if (o) sahadakiler.push(o);
      for (const o of uygun) if (o && !secili.has(o.id)) yedekler.push(o);
    }
  }

   
  let ortKondisyon, ortKondisyonKaynak;
  if (Number.isFinite(Number(v.ortKondisyon))) {
    ortKondisyon = Number(v.ortKondisyon);
    ortKondisyonKaynak = 'verilen';
  } else if (defterVar && sahadakiler && sahadakiler.length) {
    let t = 0;
    for (const o of sahadakiler) t += kondisyonAl(lig, o, kurallar);
    ortKondisyon = t / sahadakiler.length;
    ortKondisyonKaynak = 'defter';
  } else if (a.otomatikRotasyon) {
    ortKondisyon = sayi(a.rotasyonAcikOrtKondisyon, 75);
    ortKondisyonKaynak = 'varsayım · rotasyon AÇIK · ÖLÇÜLMEDİ';
    notlar.push('Ortalama kondisyon ölçülmedi: rotasyon açıkken kullanılan '
      + ortKondisyon + ' değeri bir TAHMİN. Lig verilirse defterden ölçülür.');
  } else {
    ortKondisyon = sayi(a.rotasyonKapaliOrtKondisyon, 54.7);
    ortKondisyonKaynak = 'varsayım · rotasyon KAPALI · ÖLÇÜLDÜ';
  }

  const kondisyonKatHesap = kon => 1 + sayi(a.kondisyonRiskKat, 0)
    * Math.max(0, 1 - kon / tavan);
  const kondisyonKat = kondisyonKatHesap(ortKondisyon);

   
  let yasKat, yasKatKaynak;
  if (sahadakiler && sahadakiler.length) {
    yasKat = sahadakiler.reduce((s, o) => s + yasCarpani(sayi(o.yas, 25), a), 0)
      / sahadakiler.length;
    yasKatKaynak = 'sahadaki kadro';
  } else if (Array.isArray(v.yaslar) && v.yaslar.length) {
    yasKat = v.yaslar.reduce((s, y) => s + yasCarpani(sayi(y, 0), a), 0)
      / v.yaslar.length;
    yasKatKaynak = 'verilen yaşlar';
  } else {
    yasKat = yasCarpani(Number.isFinite(Number(v.ortYas)) ? Number(v.ortYas) : 26, a);
    yasKatKaynak = 'tek ortalama yaş (az gösterir)';
  }

   
   
   
  let ortKat;
  if (sahadakiler && sahadakiler.length) {
    let t = 0;
    for (const o of sahadakiler) {
      t += kondisyonKatHesap(kondisyonAl(lig, o, kurallar))
        * yasCarpani(sayi(o.yas, 25), a) * yatkinlik(o, kurallar);
    }
    ortKat = t / sahadakiler.length;
  } else {
     
     
     
     
    ortKat = kondisyonKat * yasKat;
  }
  const normalizeKat = (a.tabanNormalize && ortKat > 0) ? ortKat : 1;
  const kisiTaban = taban / onbir / normalizeKat;

   
   
   
  const band = Math.max(0, Math.min(0.95, sayi(a.yatkinlikBandi, 0)));
  const kelepce = Math.max(0, Math.min(1, sayi(a.oyuncuTavani, 1)));
  const kelepceliBeklenti = (A) => {
    if (!(A > 0)) return { p: 0, kesilen: 0 };
    const lo = 1 - band, hi = 1 + band;
    if (!(hi > lo)) return { p: Math.min(kelepce, A), kesilen: A > kelepce ? 1 : 0 };
    if (A * hi <= kelepce) return { p: A, kesilen: 0 };
    if (A * lo >= kelepce) return { p: kelepce, kesilen: 1 };
    const ys = kelepce / A;                        
    const p = (A * (ys * ys - lo * lo) / 2 + kelepce * (hi - ys)) / (hi - lo);
    return { p, kesilen: (hi - ys) / (hi - lo) };
  };

   
  let kisiBeklenti, kesilenOran;
  if (sahadakiler && sahadakiler.length) {
    let tp = 0, tk = 0;
    for (const o of sahadakiler) {
      const A = kisiTaban * kondisyonKatHesap(kondisyonAl(lig, o, kurallar))
        * yasCarpani(sayi(o.yas, 25), a);
      const r = kelepceliBeklenti(A);
      tp += r.p; tk += r.kesilen;
    }
    kisiBeklenti = tp / sahadakiler.length;
    kesilenOran = tk / sahadakiler.length;
  } else {
    const r = kelepceliBeklenti(kisiTaban * kondisyonKat * yasKat);
    kisiBeklenti = r.p;
    kesilenOran = r.kesilen;
  }
  const onbirKatkisi = kisiBeklenti * onbir;

   
   
   
  let yedekSayisi, yedekKisiBeklenti;
  if (yedekler && takimSayisi > 0 && yedekler.length) {
    yedekSayisi = yedekler.length / takimSayisi;
    let tp = 0;
    for (const o of yedekler) {
      const A = kisiTaban * kondisyonKatHesap(kondisyonAl(lig, o, kurallar))
        * yasCarpani(sayi(o.yas, 25), a);
      tp += kelepceliBeklenti(A).p;
    }
    yedekKisiBeklenti = tp / yedekler.length;
  } else {
    yedekSayisi = Math.max(0, kadroToplam - onbir);
     
     
     
    yedekKisiBeklenti = kisiBeklenti;
    if (antrenman > 0) {
      notlar.push('Yedek katkısı YAKLAŞIK: yedeklerin kondisyonu sahadakinden '
        + 'yüksek olduğu için gerçek sayı bundan biraz DÜŞÜK olur (ÖLÇÜLMEDİ).');
    }
  }
  const yedekKatkisi = yedekSayisi * yedekKisiBeklenti * antrenman;

  const macBasina = onbirKatkisi + yedekKatkisi;

   
  const bantlar = (Array.isArray(a.sureDagilimi) && a.sureDagilimi.length)
    ? a.sureDagilimi : VARSAYILAN_KONDISYON.sureDagilimi;
  let payT = 0, sureT = 0;
  for (const b of bantlar) {
    const pay = Math.max(0, sayi(b.pay, 0));
    const en = Math.max(1, sayi(b.enAz, 1));
    const ec = Math.max(en, sayi(b.enCok, en));
    payT += pay; sureT += pay * (en + ec) / 2;
  }
  const ortalamaSure = payT > 0 ? sureT / payT : 1;
  const toplam = macBasina * takimMac;

  const kelepceIsledi = kesilenOran > 0;
  if (kelepceIsledi) {
    notlar.push('Güvenlik kelepçesi (oyuncuTavani = ' + kelepce + ') işliyor: '
      + 'oyuncuların yaklaşık %' + Math.round(kesilenOran * 100)
      + "'inde olasılık üst sınıra takılıyor, beklenen sayı bu yüzden "
      + 'kelepçesiz hesaptan DÜŞÜK.');
  }
  const etiketSapmasi = taban > 0 ? macBasina / taban : 0;
  if (taban > 0 && Math.abs(etiketSapmasi - 1) > 0.02) {
    notlar.push('Kural ekranında "Sakatlık oranı" ' + taban + ' yazıyor, oyun '
      + (Math.round(macBasina * 1000) / 1000) + ' teslim ediyor (x'
      + (Math.round(etiketSapmasi * 100) / 100) + '). Etiketi eşitlemek için '
      + 'kondisyon.tabanNormalize açılabilir.');
  }
  notlar.push('Nüks çarpanı (nuksKat) bu hesaba GİRMİYOR: kaç oyuncunun o an '
    + 'nüks penceresinde olduğu lige bağlı. Gerçekleşen sayı bu yüzden '
    + 'beklenenin biraz ÜSTÜNDE çıkar (ÖLÇÜLMEDİ).');

  return {
    takimMac, takimMacKaynak, bayVar, takimSayisi, haftaSayisi,
    taban,
    etiketOran: taban,
    etiketSapmasi: Math.round(etiketSapmasi * 1000) / 1000,
    ortKondisyon: Math.round(ortKondisyon * 10) / 10,
    ortKondisyonKaynak,
    kondisyonKat: yuvarla(kondisyonKat),
    yasKat: yuvarla(yasKat),
    yasKatKaynak,
    normalizeKat: yuvarla(normalizeKat),
    kisiTaban: Math.round(kisiTaban * 1000000) / 1000000,
    kelepceIsledi,
    kelepcelenenOran: Math.round(kesilenOran * 1000) / 1000,
    onbirKatkisi: Math.round(onbirKatkisi * 1000) / 1000,
    yedekKatkisi: Math.round(yedekKatkisi * 1000) / 1000,
    yedekSayisi: Math.round(yedekSayisi * 100) / 100,
    macBasina: Math.round(macBasina * 1000) / 1000,
    toplam: Math.round(toplam * 10) / 10,
    ortalamaSure: Math.round(ortalamaSure * 100) / 100,
    kacirilanHafta: Math.round(toplam * ortalamaSure * 10) / 10,
     
    haftaBasinaSakat: takimMac > 0
      ? Math.round((toplam * ortalamaSure / takimMac) * 100) / 100 : 0,
    notlar,
  };
}



export function sakatlikSayaci(lig) {
  const d = ((lig && lig.kondisyonDefteri) || {});
  const o = d.oyuncu || {};
  let sakatlikSayisi = 0, kacirilanHafta = 0, suAnSakat = 0;
  for (const id of Object.keys(o)) {
    sakatlikSayisi += sayi(o[id].sakatlikSayisi, 0);
    kacirilanHafta += sayi(o[id].kacirilanHafta, 0);
    if ((o[id].kalanHafta || 0) > 0) suAnSakat++;
  }
  const g = d.gecmis || {};
  return {
    sakatlikSayisi, kacirilanHafta, suAnSakat,
    islenenHafta: Object.keys(d.islenenHaftalar || {}).length,
    gecmisSakatlik: sayi(g.sakatlikSayisi, 0),
    gecmisKacirilanHafta: sayi(g.kacirilanHafta, 0),
  };
}



export function sezonuSifirla(lig, kurallar) {
  const d = kondisyonDefteriHazirla(lig);
  const bas = baslangicKondisyonu(kurallar);
  d.gecmis = d.gecmis || { sakatlikSayisi: 0, kacirilanHafta: 0, sezon: 0 };
  for (const id of Object.keys(d.oyuncu)) {
    const k = d.oyuncu[id];
    d.gecmis.sakatlikSayisi += sayi(k.sakatlikSayisi, 0);
    d.gecmis.kacirilanHafta += sayi(k.kacirilanHafta, 0);
    k.kondisyon = bas;
    k.kalanHafta = 0;
    k.nuksKalan = 0;
    k.sakatlikSayisi = 0;
    k.kacirilanHafta = 0;
    k.toplamHafta = 0;
    k.bant = '';
    delete k.hasta;    
  }
  d.gecmis.sezon = sayi(d.gecmis.sezon, 0) + 1;
  d.islenenHaftalar = {};
}



export function kondisyonSinamasi() {
  const satirlar = [];
  let gecti = 0, basarisiz = 0;

   
   
  function esit(b, g) {
    if (typeof b === 'number' && typeof g === 'number') {
      return Number.isFinite(b) && Number.isFinite(g) && Math.abs(b - g) < 1e-4;
    }
    return JSON.stringify(b) === JSON.stringify(g);
  }
  function bak(ad, beklenen, gercek, not) {
    const olur = esit(beklenen, gercek);
    if (olur) gecti++; else basarisiz++;
    satirlar.push({ ad, beklenen, gercek, gecti: olur, not: not || '' });
  }
   
  const ekle = (ad, beklenen, gercek, not) => bak(ad, beklenen, gercek,
    not || 'Düzeltilmiş kusurun koruması; beklenti modül yorumundaki elle hesaptan (DUZELTME-SONUCU.md).');
   
  const dene = (f) => { try { return f(); } catch (e) { return 'PATLADI: ' + (e && e.message); } };

  const kural = (ek, sakatlikOrani) => ({
    kadro: { toplam: 15, ilkOnbir: 11 },
    simulasyon: { sakatlikOrani: sakatlikOrani === undefined ? 0.18 : sakatlikOrani,
      yildizAgirligi: 0.62 },
    kondisyon: Object.assign({}, VARSAYILAN_KONDISYON, ek || {}),
  });
   
  const oyn = (id, ek) => Object.assign({ id, ad: id, mevki: 'OS', yas: 25,
    reyting: 70, hucum: 70, orta: 70, defans: 70, hiz: 70, kaleci: 20, deger: 5 }, ek || {});
   
  const ligKur = (harita) => {
    const oyuncu = {};
    for (const id of Object.keys(harita || {})) {
      const v = harita[id];
      oyuncu[id] = Object.assign({ kondisyon: 100, kalanHafta: 0, nuksKalan: 0,
        sakatlikSayisi: 0, kacirilanHafta: 0, bant: '', ad: id },
      typeof v === 'object' ? v : { kondisyon: v });
    }
    return { sezon: 1, takimlar: [], kondisyonDefteri: { oyuncu, islenenHaftalar: {}, tohum: 1 } };
  };
  const K = kural({});
  const idler = (l) => (Array.isArray(l) ? l.map(o => o && o.id) : l);    

   
   
  const k0 = kural({ yasRiskEsik: 0 });
  ekle('yasRiskEsik=0 işliyor (0 || 99 tuzağı)', 2.5,
    sakatlikOlasiligi(null, { id: 'a1', yas: 25 }, k0, 11).yasKat);

   
  const kBas = kural({ baslangic: 0 });
  const ligBas = ornekLig(1, 15);
  const once = kondisyonAl(ligBas, ligBas.takimlar[0].kadro[0], kBas);
  kondisyonDefteriHazirla(ligBas);
  haftaIsleYardimci(ligBas, kBas, 1);    
  const sonra = kondisyonAl(ligBas, ligBas.takimlar[0].kadro[0], kBas);
  ekle('baslangic=0: defter öncesi = taban', 40, once);
  ekle('baslangic=0: defter sonrası aynı kapıdan', true, sonra >= 40);
  const kTavan = kural({ baslangic: 120 });
  ekle('baslangic=120 tavana kırpılır', 100,
    kondisyonAl(ornekLig(1, 15), { id: 'yok' }, kTavan));

   
  const k1 = kural({});
  ekle('bölen 11 verilince kisiTaban', Math.round((0.18 / 11) * 1e6) / 1e6,
    Math.round(sakatlikOlasiligi(null, { id: 'b1', yas: 25 }, k1, 11).kisiTaban * 1e6) / 1e6);
  ekle('bölen 8 verilince kisiTaban', Math.round((0.18 / 8) * 1e6) / 1e6,
    Math.round(sakatlikOlasiligi(null, { id: 'b1', yas: 25 }, k1, 8).kisiTaban * 1e6) / 1e6);
   
   
   
  const duzSira = sakatIdleri(1, false);
  const tersSira = sakatIdleri(1, true);
   
   
  ekle('sıra sınaması boş değil (sakatlanan var)', true, duzSira.length > 0);
  ekle('maç sırası sonucu değiştirmiyor', duzSira, tersSira);
   
   
  ekle('kadro sırası sonucu değiştirmiyor', duzSira, sakatIdleri(1, false, true));
   
   
   
   
   
  const digerleri = s => s.split(',').filter(x => x && x.indexOf('T0-') !== 0).join(',');
  ekle('kendi 11ini değiştirmek diğer takımları etkilemiyor',
    digerleri(duzSira), digerleri(sakatIdleri(1, false, false, true)));

   
  const kDamga = kural({});
  const ligD = ornekLig(2, 15);
  const yamasiz = kondisyonHaftasiniIsle(ligD, kDamga,
    [{ hafta: 1, ev: 'T0', dep: 'T1' }]);               
  ekle('yama yoksa uyarı döner', true, yamasiz.uyarilar.length > 0);
  ekle('yama yoksa hafta damgalanmaz', 0, sakatlikSayaci(ligD).islenenHafta);
  const yamali = haftaIsleYardimci(ligD, kDamga, 1);    
  ekle('sonradan uygulanan yama işliyor', false, yamali.tekrar);
  ekle('işlenen hafta artık damgalı', 1, sakatlikSayaci(ligD).islenenHafta);
  ekle('aynı hafta ikinci kez işlenmiyor', true,
    haftaIsleYardimci(ligD, kDamga, 1).tekrar);

   
  const kN = kural({ nuksHaftasi: 3 });
  const ligN = ornekLig(2, 15);
  kondisyonDefteriHazirla(ligN);
  const hedef = ligN.takimlar[0].kadro[12];             
  ligN.kondisyonDefteri.oyuncu[hedef.id] = { kondisyon: 100, kalanHafta: 0,
    nuksKalan: 1, sakatlikSayisi: 0, kacirilanHafta: 0, bant: '', ad: hedef.ad };
  ekle('nuksKalan=1 iken motor riski 1,5 sayıyor', 1.5,
    sakatlikOlasiligi(ligN, hedef, kN, 11).nuksKat);
  haftaIsleYardimci(ligN, kN, 1);
  ekle('nuksKalan hafta sonunda 1 azalır', 0,
    ligN.kondisyonDefteri.oyuncu[hedef.id].nuksKalan);

   
  const kO = kural({});
  const ligO = ornekLig(1, 15);
  kondisyonDefteriHazirla(ligO);
  const onbir = ilkOnbir(ligO.takimlar[0].kadro, 11);
  const enIyi = onbir.slice().sort((x, y) => y.reyting - x.reyting)[0];
  for (const o of onbir) {
    ligO.kondisyonDefteri.oyuncu[o.id] = { kondisyon: o.id === enIyi.id ? 40 : 100,
      kalanHafta: 0, nuksKalan: 0, sakatlikSayisi: 0, kacirilanHafta: 0, ad: o.ad };
  }
  const ok = onbirKondisyonu(ligO, onbir, kO);
  ekle('alan alan çözünürlük: hücum etkilendi', true, ok.hucumOran < 1);
   
   
   
   
  ekle('alan alan çözünürlük: orta hücumdan AZ etkilendi', true,
    ok.ortaOran > ok.hucumOran && ok.ortaOran < 1);
  ekle('ekrandaki sayı EN COK etkilenen alan', ok.hucumOran, ok.carpan);
  ekle('reyting tabanlı genel güç kondisyonu göstermez', 1, ok.genelOran);

   
   
   
   
  const ligY = ornekLig(1, 15);
  kondisyonDefteriHazirla(ligY);
  const yildizOnbir = [];
  for (let i = 0; i < 11; i++) {
    const mevki = i === 0 ? 'KL' : (i < 4 ? 'STP' : (i < 9 ? 'OS' : 'SNT'));
    const yildiz = i === 9;
    yildizOnbir.push({ id: 'Y-' + i, ad: 'Y' + i, mevki, yas: 25,
      reyting: yildiz ? 93 : 60, hucum: yildiz ? 93 : 60, orta: 60,
      defans: 60, hiz: yildiz ? 93 : 60, kaleci: i === 0 ? 60 : 20, deger: 5 });
    ligY.kondisyonDefteri.oyuncu['Y-' + i] = { kondisyon: yildiz ? 40 : 100,
      kalanHafta: 0, nuksKalan: 0, sakatlikSayisi: 0, kacirilanHafta: 0,
      ad: 'Y' + i };
  }
  const oy = onbirKondisyonu(ligY, yildizOnbir, kO);
  ekle('yıldız yorgun: düz ortalama etkiyi gizliyor', true, oy.duzCarpan > 0.99);
  ekle('yıldız yorgun: gerçek hücum düşüşü daha büyük', true,
    oy.hucumOran < oy.duzCarpan);
  ekle('yıldız yorgun: dört alan ortalaması da gizliyor', true,
    oy.ortCarpan > oy.hucumOran);

   
  const ligU = ornekLig(1, 15);
  kondisyonDefteriHazirla(ligU);
  const onbirU = ilkOnbir(ligU.takimlar[0].kadro, 11);
  for (const o of onbirU) {
    ligU.kondisyonDefteri.oyuncu[o.id] = { kondisyon: 40, kalanHafta: 0,
      nuksKalan: 0, sakatlikSayisi: 0, kacirilanHafta: 0, ad: o.ad };
  }
  const ou = onbirKondisyonu(ligU, onbirU, kO);
  ekle('hepsi yorgun: carpan taban carpanına eşit', 0.91, ou.carpan);
  ekle('hepsi yorgun: düz ortalama da aynı', 0.91, ou.duzCarpan);

   
  const ligM = ornekLig(1, 15);
  kondisyonDefteriHazirla(ligM);
  for (const o of ligM.takimlar[0].kadro) {
    ligM.kondisyonDefteri.oyuncu[o.id] = { kondisyon: 40, kalanHafta: 0,
      nuksKalan: 0, sakatlikSayisi: 0, kacirilanHafta: 0, ad: o.ad };
  }
  ligM.takimlar[0].sabitOnbir = ilkOnbir(ligM.takimlar[0].kadro, 11);
  const mk = macKadrosu(ligM, ligM.takimlar[0], kural({}));
  ekle('macKadrosu 11 döndürür', 11, mk.sabitOnbir.length);
   
  { const tk = ligM.takimlar[0], giden = tk.kadro[3];
    const mkK = macKadrosu(ligM, Object.assign({}, tk, { kadro: tk.kadro.filter(o => o.id !== giden.id), sabitOnbir: tk.kadro.slice(0, 11) }), kural({ acik: false }));
    ekle('macKadrosu kondisyon KAPALI: kadroda olmayan oyuncu 11de kalmaz', 'yok/10', (mkK.sabitOnbir.some(o => o.id === giden.id) ? 'var' : 'yok') + '/' + mkK.sabitOnbir.length); }
  ekle('kullanıcının 11i de ölçekli', true,
    mk.sabitOnbir.every(o => o.kondisyonCarpani === 0.91));
  ekle('kadro ile 11 aynı kopyalardan', true,
    mk.sabitOnbir.every(o => mk.kadro.indexOf(o) >= 0));

   
  const bs9 = beklenenSakatlik(kural({}), { takimSayisi: 9, haftaSayisi: 16 });
  ekle('9 takım x 16 hafta takım-maç', 128, bs9.takimMac);
  ekle('BAY bildiriliyor', true, bs9.bayVar);
  ekle('8 takım x 14 hafta takım-maç', 112,
    beklenenSakatlik(kural({}), { takimSayisi: 8, haftaSayisi: 14 }).takimMac);

   
  const kK = { kadro: { toplam: 15, ilkOnbir: 11 },
    simulasyon: { sakatlikOrani: 10 },
    kondisyon: Object.assign({}, VARSAYILAN_KONDISYON) };
  const bsK = beklenenSakatlik(kK, { takimSayisi: 8, haftaSayisi: 14 });
  ekle('kelepçe işlediği bildiriliyor', true, bsK.kelepceIsledi);
  ekle('maç başına kelepçe üstüne çıkmıyor', true, bsK.macBasina <= 11 * 0.5);

   
  const acik = beklenenSakatlik(kural({ otomatikRotasyon: true }),
    { takimSayisi: 8, haftaSayisi: 14 });
  const kapali = beklenenSakatlik(kural({ otomatikRotasyon: false }),
    { takimSayisi: 8, haftaSayisi: 14 });
  ekle('rotasyon açıkken ayrı varsayım', true,
    acik.ortKondisyon !== kapali.ortKondisyon);
  ekle('kaynak bildiriliyor', true, /rotasyon/.test(acik.ortKondisyonKaynak));
   
   
   
  const kapaliNorm = beklenenSakatlik(
    kural({ otomatikRotasyon: false, tabanNormalize: false }),
    { takimSayisi: 8, haftaSayisi: 14 });
  ekle('normalize KAPALI: etiket sapması bildiriliyor', true,
    kapaliNorm.etiketSapmasi > 1);
  ekle('normalize AÇIK: etiket ile gerçekleşen eşit', true,
    Math.abs(kapali.etiketOran - kapali.macBasina) < 0.005);

   
  const ligS = ornekLig(2, 15);
  kondisyonDefteriHazirla(ligS);
  const biri = ligS.takimlar[0].kadro[1];
  ligS.kondisyonDefteri.oyuncu[biri.id] = { kondisyon: 50, kalanHafta: 2,
    nuksKalan: 0, sakatlikSayisi: 4, kacirilanHafta: 7, bant: 'büyük', ad: biri.ad };
  sezonuSifirla(ligS, kural({}));
  const say = sakatlikSayaci(ligS);
  ekle('sezon sayacı sıfırlandı', 0, say.sakatlikSayisi);
  ekle('kaçırılan hafta sıfırlandı', 0, say.kacirilanHafta);
  ekle('geçmiş ayrı tutuluyor', 4, say.gecmisSakatlik);
  ekle('işlenen hafta sıfırlandı', 0, say.islenenHafta);

   
  const bir = sakatIdleri(3, false);
  ekle('belirlenimcilik sınaması boş değil', true, bir.length > 0);
  ekle('aynı tohum aynı sonuç', bir, sakatIdleri(3, false));

   
   
   

   
   
   
  bak('carpan · kondisyon 100 (tavan) -> 1', 1, kondisyonCarpani(100, K),
    'Formül: 0,85 + 0,15 x 1 = 1,00. VARSAYILAN_KONDISYON.etkiTaban yorumu "kondisyon 100 -> x1,00".');
  bak('carpan · kondisyon 40 (taban) -> 0,91', 0.91, kondisyonCarpani(40, K),
    'Yorum: "kondisyon 40 (taban) -> x0,91". Elle: 0,85 + 0,15 x 0,4.');
  bak('carpan · ortadaki deger 70 -> 0,955', 0.955, kondisyonCarpani(70, K),
    'Elle: 0,85 + 0,15 x 0,7 = 0,955.');
  bak('carpan · kondisyon 0 bile oyuncuyu sifirlamaz -> 0,85', 0.85, kondisyonCarpani(0, K),
    'Dosya basi: "tukenmis oyuncu kotulesir ama ISE YARAMAZ OLMAZ". oran 0 -> etkiTaban.');
  bak('carpan · tavanin ustu (250) 1i gecmez', 1, kondisyonCarpani(250, K),
    'Oran [0,1] araligina kirpilir; carpan 1den buyuk olursa tazelik bedava guc verir.');
  bak('carpan · negatif kondisyon 0,85in altina inmez', 0.85, kondisyonCarpani(-30, K),
    'Oyuncu asla sifirlanmaz (ESMS mantigi, dosya basi).');
  bak('carpan · undefined kondisyon makul aralikta', true,
    (() => { const c = dene(() => kondisyonCarpani(undefined, K)); return typeof c === 'number' && c >= 0.85 && c <= 1; })(),
    'Girdi bozuksa bile carpan [etkiTaban,1] icinde kalmali; NaN ekrana sizarsa sessiz yanlis sayi olur.');
  bak('carpan · kondisyon kapaliyken her sey 1', 1, kondisyonCarpani(10, kural({ acik: false })),
    'Dosya basi: "Kapaliyken bu modulun hicbir sayisi oyuna girmez".');
  bak('carpan · kurallar null -> varsayilanla 0,91', 0.91, dene(() => kondisyonCarpani(40, null)),
    'ayar() dokumani: "hicbir zaman undefined donmez"; kural yoksa varsayilan kural gecerli.');

   
  bak('kondisyonAl · lig null -> baslangic 100', 100, dene(() => kondisyonAl(null, oyn('a'), K)),
    'Defter yok -> baslangicKondisyonu = VARSAYILAN baslangic 100.');
  bak('kondisyonAl · defteri olmayan lig -> 100', 100, dene(() => kondisyonAl({ takimlar: [] }, oyn('a'), K)),
    'kondisyonDefteri hic olusmamis lig de baslangic degerini vermeli.');
  bak('kondisyonAl · defterde bilinmeyen oyuncu -> 100', 100,
    dene(() => kondisyonAl(ligKur({ x: 70 }), oyn('bilinmeyen'), K)),
    'Kaydi olmayan oyuncu ilk haftaya baslangic degeriyle girer (kayit() ile ayni kapi).');
  bak('kondisyonAl · normal durum, defterdeki 63', 63, kondisyonAl(ligKur({ x: 63 }), oyn('x'), K),
    'Defterde 63 yaziyor, [40,100] icinde -> aynen 63.');
  bak('kondisyonAl · id metni de calisir', 63, kondisyonAl(ligKur({ x: 63 }), 'x', K),
    'Imza: oyuncu nesnesi YA DA id (JSDoc).');
  bak('kondisyonAl · defterdeki 5 tabana (40) kirpilir', 40, kondisyonAl(ligKur({ x: 5 }), oyn('x'), K),
    'taban = 40: "bundan asagi dusmez".');
  bak('kondisyonAl · defterdeki 250 tavana (100) kirpilir', 100, kondisyonAl(ligKur({ x: 250 }), oyn('x'), K),
    'tavan = 100.');
  bak('kondisyonAl · oyuncu undefined patlamaz, 100 doner', 100,
    dene(() => kondisyonAl(ligKur({ x: 63 }), undefined, K)),
    'Uc durum: kimliksiz girdi baslangic degerini vermeli, hata atmamali.');

   
  const ligS1 = ligKur({ s2: { kalanHafta: 2 }, s0: { kalanHafta: 0 } });
  bak('sakatMi · kalanHafta 2 -> sakat', true, sakatMi(ligS1, 's2'), 'Tanim: kalanHafta > 0.');
  bak('sakatMi · kalanHafta 0 -> sakat degil', false, sakatMi(ligS1, 's0'), 'Tanim: kalanHafta > 0.');
  bak('sakatMi · kayitsiz oyuncu sakat degil', false, sakatMi(ligS1, 'yok'), 'Kaydi olmayan oyuncu saglam sayilir.');
  bak('sakatMi · lig null patlamaz, false', false, dene(() => sakatMi(null, 'a')), 'Uc durum: null lig.');
  bak('sakatOlmayanlar · bos kadro -> bos', [], dene(() => sakatOlmayanlar(ligS1, [])), 'Bos girdi bos cikti.');
  bak('sakatOlmayanlar · tek saglam oyuncu', ['s0'],
    idler(dene(() => sakatOlmayanlar(ligS1, [oyn('s0')]))), 'Tek oyuncu, saglam -> kalir.');
  bak('sakatOlmayanlar · tek sakat oyuncu elenir', [],
    idler(dene(() => sakatOlmayanlar(ligS1, [oyn('s2')]))), 'Sakat sahaya cikamaz.');
  bak('sakatOlmayanlar · hepsi sakat -> bos', [],
    idler(dene(() => sakatOlmayanlar(ligKur({ a: { kalanHafta: 1 }, b: { kalanHafta: 3 } }), [oyn('a'), oyn('b')]))),
    'Hepsi sakat durumu: kimse kalmamali, hata da atilmamali.');
  bak('sakatOlmayanlar · karisik kadro sirayi korur', ['s0', 'z'],
    idler(dene(() => sakatOlmayanlar(ligS1, [oyn('s0'), oyn('s2'), oyn('z')]))),
    'Suzgec sakat olani atar, kalanlarin sirasi degismez.');
  bak('sakatOlmayanlar · kadro null -> bos', [], dene(() => sakatOlmayanlar(ligS1, null)),
    'Imza: (kadro || []).');
  bak('sahayaCikabilirler · bos kadro -> bos', [], dene(() => sahayaCikabilirler(ligS1, [])), 'Bos girdi.');
  bak('sahayaCikabilirler · tek saglam oyuncu', ['s0'],
    idler(dene(() => sahayaCikabilirler(ligS1, [oyn('s0')]))), 'Saglam ve cezasiz -> cikar.');
  bak('sahayaCikabilirler · hepsi sakat -> bos', [],
    idler(dene(() => sahayaCikabilirler(ligS1, [oyn('s2'), oyn('s2')]))), 'Sakat cikamaz.');
  bak('sahayaCikabilirler · cezali da elenir', [],
    idler(dene(() => sahayaCikabilirler(
      Object.assign(ligKur({}), { cezaDefteri: { c1: { kalanMac: 1 } } }), [oyn('c1')]))),
    'Dokumantasyon: "Hem cezali hem sakat olanlari birlikte suzer".');
  bak('sahayaCikabilirler · lig null patlamaz', ['a'],
    idler(dene(() => sahayaCikabilirler(null, [oyn('a')]))),
    'Uc durum (null lig): sakatMi null ligde false veriyor, ayni kapidan gecen sahayaCikabilirler de '
    + 'saglam oyuncuyu vermeli. Gercekte ceza.js cezaliMi(lig) null ligde lig.cezaDefteri okurken TypeError atar: '
    + 'kusur cezaliMi cagrisinda (sahayaCikabilirler ortak kapisi) — ANA OTURUM duzeltecek.');

   
  const yats = [];
  for (let i = 0; i < 400; i++) yats.push(yatkinlik('oyuncu-' + i, K));
  bak('yatkinlik · 400 kimlikte hepsi [0,50 ; 1,50] icinde', true,
    yats.every(v => v >= 0.5 && v <= 1.5), 'VARSAYILAN yatkinlikBandi 0,5: carpan [1-band, 1+band].');
  bak('yatkinlik · ortalama 1e yakin (+-0,08)', true,
    Math.abs(yats.reduce((t, v) => t + v, 0) / yats.length - 1) < 0.08,
    'Duzgun dagilim [0,5;1,5] ortalamasi 1: ortalama 1den uzaksa sakatlik tabani sessizce kayar.');
  bak('yatkinlik · yayilim var (hepsi ayni degil)', true,
    new Set(yats.map(v => v.toFixed(4))).size > 300, '400 farkli kimlik 300den fazla farkli deger vermeli.');
  bak('yatkinlik · ayni oyuncu hep ayni', yatkinlik('abc', K), yatkinlik('abc', K), 'Dokumantasyon: "ayni oyuncu icin hep ayni cikar".');
  bak('yatkinlik · nesne ile id ayni sonuc', yatkinlik('abc', K), yatkinlik(oyn('abc'), K),
    'Imza: oyuncu nesnesi ya da id.');
  bak('yatkinlik · yas degeri sonucu etkilemez (15 ve 45)', yatkinlik(oyn('abc', { yas: 15 }), K),
    yatkinlik(oyn('abc', { yas: 45 }), K), 'Yatkinlik yalniz ID tohumundan turetilir.');
  bak('yatkinlik · yasi olmayan oyuncu patlamaz', 'sayi',
    typeof dene(() => yatkinlik({ id: 'abc' }, K)) === 'number' ? 'sayi' : 'degil', 'Uc durum.');
  bak('yatkinlik · kimliksiz/undefined oyuncu -> 1', 1, dene(() => yatkinlik(undefined, K)),
    'Kimlik yoksa kisiye ozgu bir sey turetilemez, notr carpan 1.');
  bak('yatkinlik · band 0 -> her oyuncu tam 1', 1, yatkinlik('abc', kural({ yatkinlikBandi: 0 })),
    'carpan [1-0, 1+0] = [1,1].');
  bak('yatkinlik · band 0,2 -> [0,8 ; 1,2] icinde', true,
    (() => { const k2 = kural({ yatkinlikBandi: 0.2 }); let ok = true;
      for (let i = 0; i < 100; i++) { const v = yatkinlik('q' + i, k2); if (v < 0.8 || v > 1.2) ok = false; }
      return ok; })(), 'Band kuraldan okunur, sabit 0,5 degil.');

   
  bak('sakatlikTabani · simulasyon.sakatlikOrani okunuyor (0,3)', 0.3,
    sakatlikTabani({ simulasyon: { sakatlikOrani: 0.3 } }), 'Dosya basi: olu kural diriltildi, taban ORADAN okunur.');
  bak('sakatlikTabani · kurallar yoksa 0,18', 0.18, sakatlikTabani(undefined), 'Kod yorumu ve belge: varsayilan 0,18.');
  bak('sakatlikTabani · negatif gecersiz -> 0,18', 0.18,
    sakatlikTabani({ simulasyon: { sakatlikOrani: -1 } }), 'Negatif olasilik anlamsiz; varsayilana doner.');
  bak('sakatlikTabani · kullanicinin yazdigi 0 korunur', 0,
    sakatlikTabani({ simulasyon: { sakatlikOrani: 0 } }), '"Sakatlik olmasin" demek gecerli bir tercih: 0 -> 0 (0 || tuzagi olmamali).');
  bak('kondisyonAcikMi · varsayilan acik', true, kondisyonAcikMi(K), 'VARSAYILAN acik: true.');
  bak('kondisyonAcikMi · acik:false kapali', false, kondisyonAcikMi(kural({ acik: false })), 'Kural aynen okunur.');
  bak('kondisyonAcikMi · kurallar null -> acik', true, dene(() => kondisyonAcikMi(null)), 'ayar() varsayilanla tamamlar.');

   
  const ref = (kat) => 0.18 / 11 * kat;    
  const tek = (id, kon, ek) => sakatlikOlasiligi(ligKur({ [id]: kon }), oyn(id, ek), K, 11);
  bak('olasilik · kondisyon 100 (tavan) -> kondisyonKat 1', 1, tek('f1', 100).kondisyonKat,
    'Formul: 1 + kondisyonRiskKat(1,0) x (1 - kon/tavan) = 1.');
  bak('olasilik · kondisyon 40 (taban) -> kondisyonKat 1,6', 1.6, tek('f1', 40).kondisyonKat,
    'Yorum: "kondisyon 40\'ta x1,60".');
  bak('olasilik · kondisyon 70 -> kondisyonKat 1,3', 1.3, tek('f1', 70).kondisyonKat, 'Elle: 1 + 0,3.');
  bak('olasilik · defterde 0 yazsa da tabana kirpilir (1,6)', 1.6, tek('f1', 0).kondisyonKat,
    'Kondisyon [40,100] kirpilir; 0 degeri 60 puan fazla risk yazmamali.');
  bak('olasilik · saglam yas 25, kon 100 -> p = 0,18/11 x yatkinlik', ref(1) * yatkinlik('f1', K),
    tek('f1', 100).p, 'Dosya yorumu: p = taban/11 x kondisyon x yas x yatkinlik x nuks.');
  bak('olasilik · yas 29 (esik) -> yasKat 1', 1, tek('f1', 100, { yas: 29 }).yasKat, 'yasRiskEsik 29: esikte ve altinda carpan 1.');
  bak('olasilik · yas 30 (esigin hemen ustu) -> 1,06', 1.06, tek('f1', 100, { yas: 30 }).yasKat,
    'yasRiskKat 0,06: 29 ustu her yil +%6.');
  bak('olasilik · yas 28 (esigin altinda) -> 1', 1, tek('f1', 100, { yas: 28 }).yasKat, 'Esigin altinda 1.');
  bak('olasilik · yas 35 -> 1,36', 1.36, tek('f1', 100, { yas: 35 }).yasKat,
    'Yorum: "35 yasinda x1,36" (1 + 0,06 x 6).');
  bak('olasilik · yas 45 -> 1,96', 1.96, tek('f1', 100, { yas: 45 }).yasKat, 'Elle: 1 + 0,06 x 16.');
  bak('olasilik · yas 15 -> 1', 1, tek('f1', 100, { yas: 15 }).yasKat, 'Genc oyuncuya yas cezasi yok.');
  bak('olasilik · yasi olmayan oyuncu -> 25 sayilir, yasKat 1', 1,
    dene(() => sakatlikOlasiligi(ligKur({ f1: 100 }), { id: 'f1' }, K, 11).yasKat), 'Kod varsayimi yas 25 < esik 29.');
  const sifir = dene(() => sakatlikOlasiligi(ligKur({ f1: 100 }), oyn('f1'), K, 0));
  bak('olasilik · sahadakiSayi 0: sifira bolme yok, p sonlu', true,
    typeof sifir === 'object' && Number.isFinite(sifir.p) && sifir.p >= 0 && sifir.p <= 0.5,
    'Bolen 0 -> Infinity olursa kelepceye takilip 0,5 doner ve tum kadro sakatlanir.');
  bak('olasilik · sahadakiSayi 0: bolen en az 1', true,
    typeof sifir === 'object' && sifir.bolen >= 1, 'Dokumantasyon: bolen oyuncunun macindaki sayi, en az 1 olmali.');
  bak('olasilik · sahadakiSayi negatif patlamaz', true,
    (() => { const r = dene(() => sakatlikOlasiligi(ligKur({}), oyn('f1'), K, -5)); return typeof r === 'object' && Number.isFinite(r.p); })(),
    'Uc durum.');
  bak('olasilik · bolen 11 -> 8 kisiye kayinca p 11/8 kati artar', ref(1) * 11 / 8 * yatkinlik('f1', K),
    sakatlikOlasiligi(ligKur({ f1: 100 }), oyn('f1'), K, 8).p, 'p taban/bolen ile ters orantili (dosya yorumu).');
  const kel = sakatlikOlasiligi(ligKur({ f1: 40 }), oyn('f1'), kural({}, 10), 11);
  bak('olasilik · taban 10: kelepce p = 0,5', 0.5, kel.p, 'VARSAYILAN oyuncuTavani 0,5: tek macta olasilik bunu gecmez.');
  bak('olasilik · taban 10: kelepcelendi bildirilir', true, kel.kelepcelendi, 'Dokum alani: ekran nedenini gostermeli.');
  bak('olasilik · taban 0,18: kelepce bosuna islemez', false, tek('f1', 40).kelepcelendi, '0,018 x 1,6 x 1,5 << 0,5.');
  bak('olasilik · nuksKalan 2 -> nuksKat 1,5', 1.5,
    sakatlikOlasiligi(ligKur({ f1: { kondisyon: 100, nuksKalan: 2 } }), oyn('f1'), K, 11).nuksKat, 'VARSAYILAN nuksKat 1,5.');
  bak('olasilik · nuksKalan 0 -> nuksKat 1', 1, tek('f1', 100).nuksKat, 'Nuks penceresi disinda carpan yok.');
  bak('olasilik · tabanNormalize acik, normalizeKat 2 -> kisiTaban yarilanir', ref(1) / 2,
    sakatlikOlasiligi(ligKur({}), oyn('f1'), kural({ tabanNormalize: true }), 11, 2).kisiTaban,
    'Dokumantasyon: kisiTaban bu ortalama carpana BOLUNUR.');
  bak('olasilik · tabanNormalize kapaliyken normalizeKat etkisiz', ref(1),
    sakatlikOlasiligi(ligKur({}), oyn('f1'), kural({ tabanNormalize: false }), 11, 2).kisiTaban,
    'Kapali dal ACIKCA veriliyor; varsayilan artik ACIK oldugu icin K ile sinanamaz.');
  bak('olasilik · oyuncu undefined patlamaz, p sonlu', true,
    (() => { const r = dene(() => sakatlikOlasiligi(null, undefined, K, 11)); return typeof r === 'object' && Number.isFinite(r.p) && r.p >= 0 && r.p <= 0.5; })(),
    'Uc durum: null lig + undefined oyuncu.');
  bak('olasilik · taban 0 ise p 0', 0, sakatlikOlasiligi(ligKur({}), oyn('f1'), kural({}, 0), 11).p,
    'Kullanici "sakatlik yok" derse hicbir carpan olasiligi 0dan yukari cikaramaz.');

   
  const ligR = () => ornekLig(1, 15);
  const kadroR = ligR().takimlar[0].kadro;
  bak('rotasyon · 15 taze oyuncu -> tam 11', 11, rotasyonOnbiri(ligR(), kadroR, K).length,
    'Kural: n = kadro.ilkOnbir = 11.');
  bak('rotasyon · 11 secilen birbirinden farkli', 11,
    new Set(idler(rotasyonOnbiri(ligR(), kadroR, K))).size, 'Ayni oyuncu iki yuvaya girmemeli.');
  bak('rotasyon · taze kadroda en iyi forvet (T0-14) oynar', true,
    idler(rotasyonOnbiri(ligR(), kadroR, K)).indexOf('T0-14') >= 0, 'Herkes tazeyken secim reytinge gore (kural 4).');
  bak('rotasyon · her zaman bir kaleci var', true,
    rotasyonOnbiri(ligR(), kadroR, K).some(o => o.mevki === 'KL'), 'Kural 3: kaleci garantisi.');
  const ligY1 = ligKur({ 'T0-14': 20 });
  bak('rotasyon · yorgun yildiz (kon 20 < esik 55) dinlendirilir', false,
    idler(rotasyonOnbiri(ligY1, kadroR, K)).indexOf('T0-14') >= 0, 'Kural 2 + VARSAYILAN dinlendirmeEsigi 55; yerine 3 yedek daha var.');
  bak('rotasyon · dinlendirilince yine 11 oyuncu', 11, rotasyonOnbiri(ligY1, kadroR, K).length, 'Rotasyon sayiyi azaltmaz.');
   
   
  const kadro99 = kadroR.map(o => o.id === 'T0-14' ? Object.assign({}, o, { reyting: 99, hucum: 99 }) : o);
  bak('rotasyon · kondisyon tam esikte (55) dinlendirilmez', true,
    idler(rotasyonOnbiri(ligKur({ 'T0-14': 55 }), kadro99, K)).indexOf('T0-14') >= 0,
    'Tanim: "esigin ALTINA dusen" dinlendirilir; 55 altinda degil. Etkin deger 99 x 0,9325 hala en yuksek.');
  bak('rotasyon · kondisyon 54 (esigin alti) dinlendirilir', false,
    idler(rotasyonOnbiri(ligKur({ 'T0-14': 54 }), kadro99, K)).indexOf('T0-14') >= 0, 'Esigin hemen alti; ayni 99luk yildiz bu kez disarida.');
  bak('rotasyon · tek kaleci yorgun olsa da oynar', true,
    idler(rotasyonOnbiri(ligKur({ 'T0-00': 10 }), kadroR, K)).indexOf('T0-00') >= 0,
    'Kural 3: takimGucu kaleciyi bulamazsa SESSIZCE kotu sayiyor; yorgun kaleci yine de oynamali.');
  bak('rotasyon · sakat yildiz hic secilmez', false,
    idler(rotasyonOnbiri(ligKur({ 'T0-14': { kalanHafta: 2 } }), kadroR, K)).indexOf('T0-14') >= 0, 'Kural 1.');
  bak('rotasyon · cezali yildiz hic secilmez', false,
    idler(rotasyonOnbiri(Object.assign(ligKur({}), { cezaDefteri: { 'T0-14': { kalanMac: 1 } } }), kadroR, K)).indexOf('T0-14') >= 0,
    'Kural 1.');
  bak('rotasyon · otomatikRotasyon kapaliyken yorgun yildiz oynar', true,
    idler(rotasyonOnbiri(ligY1, kadroR, kural({ otomatikRotasyon: false }))).indexOf('T0-14') >= 0,
    'VARSAYILAN otomatikRotasyon yorumu: kapaliyken secim salt reytinge gore.');
  bak('rotasyon · kondisyon kapaliyken yorgun yildiz oynar', true,
    idler(rotasyonOnbiri(ligY1, kadroR, kural({ acik: false }))).indexOf('T0-14') >= 0, 'Kapali modul hicbir sayiya karismaz.');
  bak('rotasyon · kadro 8 kisi (11den az) -> 8', 8,
    dene(() => rotasyonOnbiri(ligR(), kadroR.slice(0, 8), K).length), 'Olmayan oyuncu uretilemez; eldekilerin hepsi oynar.');
  bak('rotasyon · kadro tam 11 -> hepsi oynar', 11, rotasyonOnbiri(ligY1, kadroR.slice(0, 11), K).length,
    'Yerine cikacak kimse yok; yorgun olsa da 11 oyuncu sahaya cikar.');
  bak('rotasyon · kadro tam 11 ve bir kisi sakat -> 10', 10,
    rotasyonOnbiri(ligKur({ 'T0-03': { kalanHafta: 1 } }), kadroR.slice(0, 11), K).length, 'Sakat cikamaz, yerine yedek yok.');
  const yorgun12 = {}; for (let i = 0; i < 12; i++) yorgun12['T0-' + (i < 10 ? '0' + i : i)] = 20;
  bak('rotasyon · 12 yorgun + 3 taze -> yine 11 ve benzersiz', 11,
    new Set(idler(rotasyonOnbiri(ligKur(yorgun12), kadroR, K))).size, 'Taze yetmezse yorgunlar tamamlar (kod: havuz < n dongusu).');
  bak('rotasyon · adet 5 verilirse 5', 5, rotasyonOnbiri(ligR(), kadroR, K, 5).length, 'Imza: adet kurala baskindir.');
  bak('rotasyon · bos kadro -> bos', [], idler(dene(() => rotasyonOnbiri(ligR(), [], K))), 'Bos girdi.');
  bak('rotasyon · kadro null -> bos', [], idler(dene(() => rotasyonOnbiri(ligR(), null, K))), 'Uc durum.');

   
  const ligKL = ligKur({ a: 40, b: 100 });
  const kadroKL = [oyn('a', { reyting: 51, hucum: 51 }), oyn('b', { reyting: 94, hucum: 94 })];
  const kk = dene(() => kondisyonluKadro(ligKL, kadroKL, K));
  bak('kopya · kon 40 olan 51luk: hucum 51 x 0,91 = 46,4', 46.4, kk[0].hucum, 'Elle: 51 x 0,91 = 46,41; 1 haneye yuvarlanir.');
  bak('kopya · kon 100 olan 94luk degismez', 94, kk[1].hucum, 'Carpan 1.');
  bak('kopya · reyting KORUNUR (maas/fiyat buna bagli)', [51, 94], kk.map(o => o.reyting), 'Dokumantasyon: reyting ve deger degismez.');
  bak('kopya · kondisyonCarpani alani eklenir', 0.91, kk[0].kondisyonCarpani, 'Dokumantasyon: ek alan {kondisyon, kondisyonCarpani}.');
  bak('kopya · orijinal nesne DEGISMEZ', 51, kadroKL[0].hucum, 'Kopya donmeli; kalici yazim 0,91^n erimesi yapar (macKadrosu yorumu).');
  bak('kopya · bos kadro -> bos', [], dene(() => kondisyonluKadro(ligKL, [], K)), 'Bos girdi.');
  bak('kopya · null kadro -> bos', [], dene(() => kondisyonluKadro(ligKL, null, K)), 'Uc durum.');
  bak('kopya · kapaliyken degerler aynen', 51, kondisyonluKadro(ligKL, kadroKL, kural({ acik: false }))[0].hucum, 'Kapaliyken dokunmaz.');
  bak('kopya · lig null: herkes taze, degisiklik yok', 51, dene(() => kondisyonluKadro(null, kadroKL, K))[0].hucum,
    'Defter yok -> kondisyon 100 -> carpan 1.');
  bak('kopya · listede undefined oyuncu patlamaz', true,
    (() => { const r = dene(() => kondisyonluKadro(ligKL, [undefined, kadroKL[0]], K)); return Array.isArray(r) && r.length === 2; })(),
    'Uc durum.');

  const ligB = ornekLig(1, 15);
  const ilk11 = ilkOnbir(ligB.takimlar[0].kadro, 11);
  const bosOk = dene(() => onbirKondisyonu(ligB, [], K));
  bak('onbirKondisyonu · bos giris: sayi 0', 0, bosOk.sayi, 'Bos 11 hesaplanamaz.');
  bak('onbirKondisyonu · bos giris: carpan 1 (kayip uydurulmaz)', 1, bosOk.carpan, 'Olmayan oyuncuya kayip yazilmamali.');
  bak('onbirKondisyonu · bos giris: enDusuk null', null, bosOk.enDusuk, 'Kimse yok.');
  bak('onbirKondisyonu · null giris patlamaz', 0, dene(() => onbirKondisyonu(ligB, null, K)).sayi, 'Uc durum.');
  const hep100 = onbirKondisyonu(ligB, ilk11, K);
  bak('onbirKondisyonu · hepsi taze: carpan 1', 1, hep100.carpan, 'Defter yok -> 100 -> kayip yok.');
  bak('onbirKondisyonu · hepsi taze: ortalama 100', 100, hep100.ortalama, 'Elle.');
  const yarim = {}; ilk11.forEach((o, i) => { yarim[o.id] = i < 5 ? 40 : 100; });
  const ligYr = ligKur(yarim);
  const yr = dene(() => onbirKondisyonu(ligYr, ilk11, K));
  bak('onbirKondisyonu · 5 yorgun (40) 6 taze (100): ortalama 72,7', 72.7, yr.ortalama, 'Elle: (5x40 + 6x100)/11 = 72,727.');
  bak('onbirKondisyonu · enDusuk kondisyonu 40', 40, yr.enDusuk && yr.enDusuk.kondisyon, 'En yorgun oyuncu 40.');
  bak('onbirKondisyonu · sayi 11', 11, yr.sayi, '11 oyuncu verildi.');
  bak('onbirKondisyonu · carpan <= 1 ve > 0,85', true, yr.carpan <= 1 && yr.carpan > 0.85,
    'En kotu durum bile etkiTaban 0,85in altina inemez (hucum/defans oranlari).');
  bak('onbirKondisyonu · null elemanlar elenir', 11, dene(() => onbirKondisyonu(ligB, [null].concat(ilk11, [undefined]), K)).sayi,
    'Kod: filter(Boolean).');

   
   
  const vars = { takimSayisi: 8, haftaSayisi: 14, ortKondisyon: 100, ortYas: 25 };
  const b1 = beklenenSakatlik(K, vars);
  bak('beklenen · carpansiz durumda macBasina = taban 0,18', 0.18, b1.macBasina,
    'Elle: kisiTaban 0,18/11 x 11 oyuncu x carpan 1.');
  bak('beklenen · takimMac 8 x 14 = 112', 112, b1.takimMac, 'Cift sayida takim, bay yok.');
  bak('beklenen · toplam = 0,18 x 112 = 20,2', 20.2, b1.toplam, 'Elle 20,16; 1 haneye yuvarlanir.');
   
  const kapaliK = kural({ tabanNormalize: false });
  const b2k = beklenenSakatlik(kapaliK, Object.assign({}, vars, { ortKondisyon: 40 }));
  const b1k = beklenenSakatlik(kapaliK, vars);
  bak('normalize KAPALI · ortKondisyon 40: macBasina 0,288', 0.288, b2k.macBasina,
    'kondisyonKat 1,6 -> 0,18 x 1,6.');
  bak('normalize KAPALI · yorgun lig daha cok sakatlanir', true, b2k.toplam > b1k.toplam,
    'Kapaliyken toptan yorgunluk TOPLAMI buyutur.');
   
   
   
   
  const b2 = beklenenSakatlik(K, Object.assign({}, vars, { ortKondisyon: 40 }));
  bak('normalize ACIK · toptan yorgunluk lig ortalamasini kaydirmaz', 0.18, b2.macBasina,
    'Normalizasyon kondisyon carpanini boler; etiket ne yaziyorsa o teslim edilir.');
  const b3 = beklenenSakatlik(K, Object.assign({}, vars, { haftaSayisi: 28 }));
  bak('beklenen · hafta sayisi iki kat -> toplam iki kat', 40.3, b3.toplam, 'Elle: 0,18 x 224 = 40,32.');
  const b4k = beklenenSakatlik(kapaliK, Object.assign({}, vars, { ortYas: 35 }));
  bak('normalize KAPALI · ortYas 35: macBasina 0,18 x 1,36 = 0,2448', 0.245, b4k.macBasina,
    'Yas carpani 1,36 (yorum); modul 3 haneye yuvarlar.');
  const b4 = beklenenSakatlik(K, Object.assign({}, vars, { ortYas: 35 }));
  bak('normalize ACIK · yasli lig ortalamasi yine etikete esit', 0.18, b4.macBasina,
    'Normalizasyon butun ortalama carpanlari boler; yas da dahil.');
  const b5 = beklenenSakatlik(kural({ antrenmanOrani: 0.5 }), vars);
  bak('beklenen · antrenmanOrani 0,5: yedek katkisi eklenir', 0.213, b5.macBasina,
    'Elle: 0,18 + 4 yedek x (0,18/11) x 0,5 = 0,2127; modul 3 haneye yuvarlar.');
  const b6 = beklenenSakatlik(kural({ tabanNormalize: true }), Object.assign({}, vars, { ortKondisyon: 40 }));
  bak('beklenen · tabanNormalize: etiket ile gercek esitlenir (0,18)', 0.18, b6.macBasina,
    'Yorum: normalize acikken kisi tabani ortalama carpana (1,6) bolunur -> teslim edilen = etiket.');
  const b7 = beklenenSakatlik(K, { takimSayisi: 8, haftaSayisi: 0, ortKondisyon: 100 });
  bak('beklenen · 0 hafta: toplam 0, NaN yok', [0, 0], [b7.toplam, b7.haftaBasinaSakat], 'Mac yok -> sakatlik yok.');
  bak('beklenen · sakatlikOrani 0: macBasina 0', 0, beklenenSakatlik(kural({}, 0), vars).macBasina, 'Taban 0.');
  bak('beklenen · kurallar undefined patlamaz, sonlu', true,
    (() => { const r = dene(() => beklenenSakatlik(undefined, vars)); return typeof r === 'object' && Number.isFinite(r.macBasina); })(),
    'Uc durum.');
  bak('beklenen · varsayim hic verilmezse sonlu', true,
    (() => { const r = dene(() => beklenenSakatlik(K)); return typeof r === 'object' && Number.isFinite(r.toplam) && r.takimMac === 112; })(),
    'Varsayilan 8 takim x 14 hafta = 112 (kod yorumu).');

   
  const ligZ = ornekLig(1, 15);
  kondisyonDefteriHazirla(ligZ);
  const tohum0 = ligZ.kondisyonDefteri.tohum;
  ligZ.kondisyonDefteri.oyuncu['T0-01'] = { kondisyon: 50, kalanHafta: 3, nuksKalan: 2,
    sakatlikSayisi: 4, kacirilanHafta: 7, toplamHafta: 5, bant: 'orta', ad: 'x' };
  ligZ.kondisyonDefteri.islenenHaftalar = { 1: true, 2: true };
  sezonuSifirla(ligZ, K);
  const zk = ligZ.kondisyonDefteri.oyuncu['T0-01'];
  bak('sifirla · kondisyon baslangica (100) doner', 100, zk.kondisyon, 'Dokumantasyon: "kondisyon baslangica doner".');
  bak('sifirla · sakatlik silinir', [0, 0], [zk.kalanHafta, zk.nuksKalan], 'Dokumantasyon: "sakatliklar silinir".');
  bak('sifirla · sezon sayaclari sifir', [0, 0, 0, ''], [zk.sakatlikSayisi, zk.kacirilanHafta, zk.toplamHafta, zk.bant],
    'Dokumantasyon: sakatlikSayisi/kacirilanHafta/toplamHafta/bant sifirlanir.');
  bak('sifirla · eski sezon toplami gecmise tasinir', [4, 7], [sakatlikSayaci(ligZ).gecmisSakatlik, sakatlikSayaci(ligZ).gecmisKacirilanHafta],
    'Toplam kaybolmasin diye d.gecmis (dokumantasyon).');
  bak('sifirla · islenen haftalar bosalir', 0, sakatlikSayaci(ligZ).islenenHafta, 'Yeni sezonda 1. hafta yeniden islenebilmeli.');
  bak('sifirla · tohum korunur', tohum0, ligZ.kondisyonDefteri.tohum, 'Dokumantasyon: "Tohum BILEREK korunur".');
  sezonuSifirla(ligZ, K);
  bak('sifirla · ikinci kez cagirinca gecmis cift sayilmaz', 4, sakatlikSayaci(ligZ).gecmisSakatlik,
    'Sayaclar sifirlanmisti; tekrar eklenen 0 olmali (yoksa gecmis sismeye baslar).');
  const ligZ2 = ornekLig(1, 15);
  kondisyonDefteriHazirla(ligZ2);
  ligZ2.kondisyonDefteri.oyuncu['T0-01'] = { kondisyon: 50, kalanHafta: 0, nuksKalan: 0 };
  sezonuSifirla(ligZ2, kural({ baslangic: 80 }));
  bak('sifirla · baslangic=80 kuralina uyar', 80, ligZ2.kondisyonDefteri.oyuncu['T0-01'].kondisyon, 'baslangicKondisyonu tek kapi.');
  bak('sifirla · lig null patlamaz', 'tamam', dene(() => { sezonuSifirla(null, K); return 'tamam'; }), 'Uc durum.');

   
   
  const K0 = kural({}, 0);
  const ligH = ornekLig(2, 15);
  kondisyonDefteriHazirla(ligH);
  const kd = (id, k, ek) => { ligH.kondisyonDefteri.oyuncu[id] = Object.assign({ kondisyon: k, kalanHafta: 0,
    nuksKalan: 0, sakatlikSayisi: 0, kacirilanHafta: 0, bant: '', ad: id }, ek || {}); };
   
  ligH.takimlar[0].kadro[14].yas = 35; kd('T0-14', 100);    
  ligH.takimlar[0].kadro[13].yas = 25; kd('T0-13', 100);    
  ligH.takimlar[0].kadro[1].yas = 15;  kd('T0-01', 50);     
  ligH.takimlar[0].kadro[5].yas = 30;  kd('T0-05', 50);     
  kd('T0-06', 50, { kalanHafta: 2 });                       
  kd('T0-10', 50, { kalanHafta: 1 });                       
  kd('T1-01', 90, { kalanHafta: 1, bant: 'hastalık' });    
  kd('T1-05', 90, { kalanHafta: 1 });                       
  haftaIsleYardimci(ligH, K0, 1);
  const dh = ligH.kondisyonDefteri.oyuncu;
  bak('hafta · 25 yasinda oynayan: 100 -> 98 (K-DL18)', 98, dh['T0-13'].kondisyon, 'macDususu 12 - oynayanToparlanma 10 = net 2 (K-DL18, eski kural 100 -> 88).');
  bak('hafta · 35 yasinda oynayan: 100 -> 95 (K-DL18)', 95, dh['T0-14'].kondisyon, 'macDususu 12 + yasliEkDusus 3 - oynayanToparlanma 10 = net 5 (yasliEsik 31).');
  bak('hafta · 15 yasinda yedek: 50 -> 79', 79, dh['T0-01'].kondisyon, 'dinlenmeArtisi 25 + gencEkDinlenme 4 (gencEsik 21).');
  bak('hafta · 30 yasinda yedek: 50 -> 75', 75, dh['T0-05'].kondisyon, 'dinlenmeArtisi 25, ek yok.');
  bak('hafta · sakat yedek: kalan 2 -> 1', 1, dh['T0-06'].kalanHafta, 'Her hafta bir azalir.');
  bak('hafta · sakat yedek yarim toparlanir: 50 -> 62,5', 62.5, dh['T0-06'].kondisyon, 'sakatDinlenmeOrani 0,5 x 25.');
  bak('hafta · iyilesen: sakatlik biter', 0, dh['T0-10'].kalanHafta, 'kalan 1 -> 0.');
  bak('hafta · iyilesen donus kondisyonu 60 ile doner', 60, dh['T0-10'].kondisyon,
    'min(50+12,5=62,5 ; donusKondisyonu 60) = 60.');
  bak('hafta · iyilesen nuks penceresi 3 hafta', 3, dh['T0-10'].nuksKalan, 'VARSAYILAN nuksHaftasi 3.');
  bak('hafta · hastaliktan iyilesen 75 ile doner', 75, dh['T1-01'].kondisyon, 'min(90+12,5 -> 100 ; hastalikDonusKondisyonu 75) = 75.');
  bak('hafta · ayni kondisyonda sakatliktan iyilesen 60 ile doner', 60, dh['T1-05'].kondisyon, 'min(100 ; donusKondisyonu 60) = 60.');
  bak('hafta · hastaliktan iyilesende nuks penceresi acilmaz', 0, dh['T1-01'].nuksKalan, 'hastalik sakatlik degil (22 Ara).');
  bak('hafta · sakatlik orani 0 iken kimse sakatlanmaz', 0, sakatlikSayaci(ligH).sakatlikSayisi,
    'p = 0 -> rast() < 0 hicbir zaman dogru degil.');
  bak('hafta · ayni hafta ikinci kez islenmez (kondisyon iki kat yorulmaz)', 98,
    (() => { haftaIsleYardimci(ligH, K0, 1); return ligH.kondisyonDefteri.oyuncu['T0-13'].kondisyon; })(),
    'Dokumantasyon: ayni hafta ikinci kez islenirse 12 puan daha dusmemeli.');
  bak('hafta · kondisyon taban 40in altina inmez', 40,
    (() => { const l = ornekLig(2, 15); kondisyonDefteriHazirla(l);
      l.kondisyonDefteri.oyuncu['T0-14'] = { kondisyon: 42, kalanHafta: 0, nuksKalan: 0 };
      haftaIsleYardimci(l, K0, 1); return l.kondisyonDefteri.oyuncu['T0-14'].kondisyon; })(),
    'Elle: 42 - 12 (- yas 34 icin 3) <= 30 -> taban 40a kirpilir.');
  bak('hafta · haftaSonuclari bos dizi patlamaz', 'tamam',
    dene(() => { kondisyonHaftasiniIsle(ornekLig(2, 15), K0, []); return 'tamam'; }), 'Uc durum (bos dizi).');
  bak('hafta · lig null patlamaz', 'tamam',
    dene(() => { kondisyonHaftasiniIsle(null, K0, [{ hafta: 1 }]); return 'tamam'; }), 'Uc durum (null lig).');
  bak('hafta · kondisyon kapaliyken hicbir sey islenmez', 0,
    (() => { const l = ornekLig(2, 15); haftaIsleYardimci(l, kural({ acik: false }), 1); return sakatlikSayaci(l).islenenHafta; })(),
    'Dosya basi: kapaliyken modulun hicbir sayisi oyuna girmez.');

   
  const ligE = ornekLig(1, 15);
  bak('eksik · 15 saglam oyuncu -> uyari yok', [], dene(() => eksikDenetle(ligE, ligE.takimlar[0], K)), 'Sorun yok = bos dizi.');
  const az10 = Object.assign({}, ligE.takimlar[0], { kadro: ligE.takimlar[0].kadro.slice(0, 10) });
  bak('eksik · 10 oyuncu -> "11 oyuncu yok" uyarisi', true,
    (dene(() => eksikDenetle(ligE, az10, K)) || []).some(x => /11 oyuncu yok \(10\)/.test(x)), 'Kadro kuralin altinda.');
  const klsiz = Object.assign({}, ligE.takimlar[0], { kadro: ligE.takimlar[0].kadro.slice(1) });
  bak('eksik · kaleci yok -> kaleci uyarisi', true,
    (dene(() => eksikDenetle(ligE, klsiz, K)) || []).some(x => /kaleci/.test(x)), 'takimGucu kaleciyi sessizce 50 sayar (dokumantasyon).');
  bak('eksik · takim null -> bos', [], dene(() => eksikDenetle(ligE, null, K)), 'Uc durum.');
  const ligSk = ornekLig(1, 15);
  kondisyonDefteriHazirla(ligSk);
  ligSk.kondisyonDefteri.oyuncu['T0-02'] = { kondisyon: 50, kalanHafta: 1, sakatlikSayisi: 1, kacirilanHafta: 0, bant: 'hafif' };
  ligSk.kondisyonDefteri.oyuncu['T0-07'] = { kondisyon: 50, kalanHafta: 4, sakatlikSayisi: 2, kacirilanHafta: 3, bant: 'orta' };
  bak('sakatlar · uzun sakatlik basta', ['T0-07', 'T0-02'], idler(sakatlar(ligSk, 'T0')), 'Siralama: kalanHafta azalan.');
  bak('sakatlar · bilinmeyen takim -> bos', [], sakatlar(ligSk, 'YOK'), 'Takim yoksa liste yok.');
  bak('sakatlar · lig null -> bos', [], dene(() => sakatlar(null, 'T0')), 'Uc durum.');
  bak('sakatlikSayaci · toplam 3 sakatlik, 2 su an sakat, 3 kacirilan', [3, 2, 3],
    (() => { const r = sakatlikSayaci(ligSk); return [r.sakatlikSayisi, r.suAnSakat, r.kacirilanHafta]; })(), 'Elle toplam: 1+2, kalan>0 olan 2, 0+3.');
  bak('sakatlikSayaci · lig null -> hepsi 0', [0, 0, 0],
    (() => { const r = dene(() => sakatlikSayaci(null)); return [r.sakatlikSayisi, r.suAnSakat, r.islenenHafta]; })(), 'Uc durum.');
  const dokum = dene(() => kondisyonDokumu(ligSk, 'T0', K));
  bak('dokum · 15 oyuncu', 15, dokum.length, 'Kadro kadar satir.');
  bak('dokum · sakatlar once gelir', [true, true, false], dokum.slice(0, 3).map(r => r.sakat), 'Siralama: sakat olan once.');
  bak('dokum · bilinmeyen takim -> bos', [], dene(() => kondisyonDokumu(ligSk, 'YOK', K)), 'Takim yoksa satir yok.');

   
  const uclar = [
    ['reyting 51', oyn('u1', { reyting: 51, hucum: 51, orta: 51, defans: 51, hiz: 51 })],
    ['reyting 94', oyn('u2', { reyting: 94, hucum: 94, orta: 94, defans: 94, hiz: 94 })],
    ['yas 15', oyn('u3', { yas: 15 })],
    ['yas 45', oyn('u4', { yas: 45 })],
  ];
  for (const [ad, o] of uclar) {
    const ligU = ligKur({ [o.id]: 40 });
    const p = dene(() => sakatlikOlasiligi(ligU, o, K, 11));
    bak('uc · ' + ad + ': sakatlik olasiligi makul (0..0,5)', true,
      typeof p === 'object' && p.p >= 0 && p.p <= 0.5 && Number.isFinite(p.ham), 'Olasilik [0, oyuncuTavani] disina cikamaz.');
    const c = dene(() => kondisyonluKadro(ligU, [o], K));
    bak('uc · ' + ad + ': kondisyon kopyasi alanlari 0..100 arasi', true,
      Array.isArray(c) && c[0].hucum >= 0 && c[0].hucum <= 100 && c[0].kondisyonCarpani === 0.91,
      'Carpan 0,91 (kon 40), alanlar 0..100 kalmali.');
    const l15 = ornekLig(1, 15);
    const kad = l15.takimlar[0].kadro.map(x => Object.assign({}, x, { reyting: o.reyting, hucum: o.hucum, yas: o.yas }));
    const r = dene(() => rotasyonOnbiri(l15, kad, K));
    bak('uc · ' + ad + ': rotasyon 11 oyuncu verir', 11, Array.isArray(r) ? r.length : r, 'Herkes ayni reyting/yas da olsa 11 secilir.');
  }
  bak('uc · yas 15 oyuncu yedekteyken fazla toparlanir (79)', 79, dh['T0-01'].kondisyon, 'Yukaridaki hafta sinamasi: genc ek dinlenme.');
  bak('uc · null lig + bos kadro: rotasyon bos', [], idler(dene(() => rotasyonOnbiri(null, [], K))),
    'Bos kadroda cezaliMi hic cagrilmaz, lig null olsa da patlamamali.');
  bak('uc · undefined oyuncu: kondisyonAl/kondisyonCarpani/yatkinlik/sakatMi birlikte patlamaz', true,
    (() => { try { kondisyonAl(null, undefined, K); kondisyonCarpani(undefined, K); yatkinlik(undefined, K);
      sakatMi(null, undefined); return true; } catch (e) { return false; } })(), 'Uc durum.');
  bak('uc · kurallar null: tum okuyucular varsayilanla calisir', true,
    (() => { try { return Number.isFinite(sakatlikOlasiligi(null, oyn('a'), null, 11).p)
      && Number.isFinite(kondisyonAl(null, 'a', null)) && kondisyonluKadro(null, [oyn('a')], null).length === 1; }
    catch (e) { return false; } })(), 'ayar(): "hicbir zaman undefined donmez".');

   
  { let cekildi = 0; const zar = x => () => { cekildi++; return x; }, A = { nuksSureKat: 1.3 };
    bak('nuks suresi: pencerede 2 hafta -> 3 (zar 0,5) ya da 2 (zar 0,7); 4 hafta -> 5 ya da 6', [nuksSuresi(2, 1, A, zar(0.5)), nuksSuresi(2, 1, A, zar(0.7)), nuksSuresi(4, 2, A, zar(0.1)), nuksSuresi(4, 2, A, zar(0.3))], [3, 2, 6, 5]);
    cekildi = 0; const d = [nuksSuresi(3, 0, A, zar(0)), nuksSuresi(3, 1, { nuksSureKat: 1 }, zar(0)), nuksSuresi(3, 1, {}, zar(0))];
    bak('nuks suresi: pencere disi, kat 1 ve kat yokken sure ayni ve zar CEKILMEZ (oteki sakatliklar bit ayni)', [d, cekildi], [[3, 3, 3], 0]);
    let top = 0; const r = uretec(tohumla('nuks-sure-sinama')); for (let i = 0; i < 4000; i++) top += nuksSuresi(2, 1, A, r);
    bak('nuks suresi: 4.000 cekimde ortalama 2 x 1,3 = 2,6 (+-0,03)', Math.abs(top / 4000 - 2.6) < 0.03, true, String(top / 4000)); }
   
  { const antHafta = (ek, so, haftaSay, tohum) => { const L = ornekLig(4, 18); L.tohum = tohum || 'ant-sinama'; kondisyonDefteriHazirla(L); const y = [];
      for (let h = 1; h <= haftaSay; h++) { const r = haftaIsleYardimci(L, kural(ek, so), h); y.push(...((r && r.yeniSakatlar) || [])); } return y; };
    const kapali = antHafta({ antrenmanSakatlikOrani: 0 }, 0.18, 20), acik = antHafta({ antrenmanSakatlikOrani: 0 + 0.3 }, 0.18, 6);
    bak('antrenman · oran 0 iken 20 haftada antrenman sakatligi yok', 0, kapali.filter(s => s.antrenman).length, 'antrenmanSakatlikOrani 0 = kapali.');
    const ant = acik.filter(s => s.antrenman);
    bak('antrenman · acikken sebep "antrenmanda sakatlandı" ve gun 3 ten buyuk', true, ant.length > 0 && ant.every(s => s.sebep === 'antrenmanda sakatlandı' && s.gun > 3), String(ant.length));
    const L1 = ornekLig(4, 18); const onbir = new Set(ilkOnbir(L1.takimlar[0].kadro, 11).map(o => o.id).concat(ilkOnbir(L1.takimlar[1].kadro, 11).map(o => o.id)));
    bak('antrenman · macta oynayan da antrenmanda sakatlanabilir (yalniz yedek degil)', true, ant.some(s => onbir.has(s.id)) && ant.some(s => !onbir.has(s.id)), ant.length + ' vaka');
    const m0 = antHafta({ antrenmanSakatlikOrani: 0 }, 3, 1, 'ant-bit'), m1 = antHafta({ antrenmanSakatlikOrani: 0.3 }, 3, 1, 'ant-bit');
    bak('antrenman · ilk haftanin mac sakatliklari acik/kapali bit ayni (ayri tohum)', m0.filter(s => !s.antrenman).map(s => s.id + ':' + s.hafta).join(), m1.filter(s => !s.antrenman).map(s => s.id + ':' + s.hafta).join());
    const sifir = antHafta({ antrenmanSakatlikOrani: 0.3 }, 0, 6);
    bak('antrenman · sakatlik orani ayari 0 iken antrenmanda da kimse sakatlanmaz', 0, sifir.filter(s => s.antrenman).length, 'simulasyon.sakatlikOrani butun sakatliklari olcekler.');
    const kisa = antHafta({ antrenmanSakatlikOrani: 0.3, antrenmanSureKat: 0.3 }, 0.18, 6).filter(s => s.antrenman), uzun = antHafta({ antrenmanSakatlikOrani: 0.3, antrenmanSureKat: 1.5 }, 0.18, 6).filter(s => s.antrenman);
    const ort = l => l.reduce((x, s) => x + s.gun, 0) / Math.max(1, l.length);
    bak('antrenman · sure kati: 1,5 kat ile ortalama gun 0,3 kattakinden uzun', true, ort(uzun) > ort(kisa) * 2, ort(kisa).toFixed(1) + ' / ' + ort(uzun).toFixed(1)); }
  return { tumu: basarisiz === 0, gecti, basarisiz, satirlar };
}



function ornekLig(takimAdet, kadroAdet) {
  const takimlar = [];
  for (let t = 0; t < takimAdet; t++) {
    const kadro = [];
    for (let i = 0; i < kadroAdet; i++) {
      const mevki = i === 0 ? 'KL' : (i < 5 ? 'STP' : (i < 10 ? 'OS' : 'SNT'));
      const iki = i < 10 ? '0' + i : String(i);
      kadro.push({
        id: 'T' + t + '-' + iki, ad: 'Oyuncu ' + t + '-' + i, mevki,
        yas: 20 + (i % 13), reyting: 60 + i, hucum: 60 + i, orta: 60 + i,
        defans: 60 + i, hiz: 60 + i, kaleci: i === 0 ? 70 : 20, deger: 5,
      });
    }
    takimlar.push({ id: 'T' + t, ad: 'Takım ' + t, kisa: 'T' + t,
      kadro, sabitOnbir: null });
  }
  return { sezon: 1, oynananHafta: 0, takimlar, sonuclar: [] };
}



function haftaIsleYardimci(lig, kurallar, hafta, ters, t0Kaydir) {
  const n = onbirKurali(kurallar);
  const maclar = [];
  const t = lig.takimlar;
  for (let i = 0; i + 1 < t.length; i += 2) {
     
     
    const az = i > 0 ? n - 3 : n;
    let evOnbirId = ilkOnbir(t[i].kadro, n).map(o => o.id);
    if (t0Kaydir && i === 0) {
       
       
       
       
      evOnbirId = evOnbirId.slice(0, Math.max(1, n - 1));
    }
    maclar.push({
      hafta, ev: t[i].id, dep: t[i + 1].id,
      evOnbirId,
      depOnbirId: ilkOnbir(t[i + 1].kadro, az).map(o => o.id),
    });
  }
  if (!maclar.length) {
    maclar.push({ hafta, ev: t[0].id, dep: t[0].id,
      evOnbirId: ilkOnbir(t[0].kadro, n).map(o => o.id),
      depOnbirId: [] });
  }
  return kondisyonHaftasiniIsle(lig, kurallar,
    ters ? maclar.slice().reverse() : maclar);
}



function sakatIdleri(hafta, ters, kadroTers, t0Kaydir) {
  const kurallar = {
    kadro: { toplam: 15, ilkOnbir: 11 },
    simulasyon: { sakatlikOrani: 3 },
    kondisyon: Object.assign({}, VARSAYILAN_KONDISYON),
  };
  const lig = ornekLig(4, 15);
   
   
  kondisyonDefteriHazirla(lig);
  if (kadroTers) for (const t of lig.takimlar) t.kadro.reverse();
  const r = haftaIsleYardimci(lig, kurallar, hafta, ters, t0Kaydir);
  return r.yeniSakatlar.map(x => x.id).sort(kimlikSirasi).join(',');
}
