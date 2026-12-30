 
 
 
 

import { mevkiGrubu } from './veri.js?v=167955233660272';
import { uyumuUygula } from './uyum.js?v=167955233660272';
import { karakter } from './kisilik.js?v=167955233660272';    

 
export function uretec(tohum) {
  let a = tohum >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function tohumla(metin) {
  let h = 2166136261;
  for (let i = 0; i < metin.length; i++) {
    h ^= metin.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}



export function ilkOnbir(kadro, adet = 11, kaleciGerek = true) {
  const kaleciler = kadro.filter(o => o.mevki === 'KL')
    .sort((a, b) => b.reyting - a.reyting);
  const digerleri = kadro.filter(o => o.mevki !== 'KL')
    .sort((a, b) => b.reyting - a.reyting);
  const onbir = [];
  if (kaleciGerek) {
    if (kaleciler.length) onbir.push(kaleciler[0]);
     
     
     
    

    const asgari = { DEF: 3, OS: 3, FOR: 2 };
    const gruplar = ['DEF', 'OS', 'FOR'];
    const havuzlar = {};
    for (const grup of gruplar) {
      havuzlar[grup] = digerleri.filter(o => mevkiGrubu(o.mevki) === grup);
    }
    const enCokTur = Math.max(asgari.DEF, asgari.OS, asgari.FOR);
    for (let tur = 0; tur < enCokTur; tur++) {
      for (const grup of gruplar) {
        if (onbir.length >= adet) break;
        if (tur >= asgari[grup] || tur >= havuzlar[grup].length) continue;
        onbir.push(havuzlar[grup][tur]);
      }
    }
  }
  for (const o of digerleri) {
    if (onbir.length >= adet) break;
    if (!onbir.includes(o)) onbir.push(o);
  }
   
   
  for (const o of kaleciler) {
    if (onbir.length >= adet) break;
    if (!onbir.includes(o)) onbir.push(o);
  }
  return onbir.slice(0, adet);
}



export function takimGucu(onbir, s, gerekli) {
  const k = Math.max(0.2, Math.min(1, Number((s || {}).yildizAgirligi) || 0.62));

  

  const sahada = (onbir || []).length;
  const gerek = Number(gerekli) > 0 ? Number(gerekli) : sahada;
  const us = Number.isFinite(Number((s || {}).eksikOyuncuUssu))
    ? Math.max(0, Number((s || {}).eksikOyuncuUssu)) : 1;
  const eksikKat = (gerek > sahada && sahada > 0)
    ? Math.pow(sahada / gerek, us) : 1;

  

  const bosTaban = Number.isFinite(Number((s || {}).bosGrupTabani))
    ? Number((s || {}).bosGrupTabani) : 35;

  const ort = (liste, alan, bos) => liste.length
    ? liste.reduce((t, o) => t + (Number(o[alan]) || 0), 0) / liste.length
    : (Number.isFinite(Number(bos)) ? Number(bos) : bosTaban);
   
  const zirve = (liste, alan, bos) => {
    if (!liste.length) {
      return Number.isFinite(Number(bos)) ? Number(bos) : bosTaban;
    }
    const d = liste.map(o => Number(o[alan]) || 0).sort((a, b) => b - a);
    let top = 0, pay = 0, w = 1;
    for (const v of d) { top += v * w; pay += w; w *= k; }
    return top / pay;
  };
  const kl = onbir.filter(o => o.mevki === 'KL');
  const def = onbir.filter(o => mevkiGrubu(o.mevki) === 'DEF');
  const os = onbir.filter(o => mevkiGrubu(o.mevki) === 'OS');
  const forv = onbir.filter(o => mevkiGrubu(o.mevki) === 'FOR');

  

  const kaleciYedegi = onbir.length
    ? Math.max(...onbir.map(o => Number(o.kaleci) || 0))
    : bosTaban;

  return {
    hucum: (zirve(forv, 'hucum') * 0.6 + zirve(os, 'hucum') * 0.25
            + ort(onbir, 'hiz') * 0.15) * eksikKat,
    orta: (ort(os, 'orta') * 0.7 + ort(forv, 'orta') * 0.15
            + ort(def, 'orta') * 0.15) * eksikKat,
    defans: (zirve(def, 'defans') * 0.65 + ort(os, 'defans') * 0.2
            + ort(kl, 'kaleci', kaleciYedegi) * 0.15) * eksikKat,
     
     
    kaleci: ort(kl, 'kaleci', kaleciYedegi),
    genel:  ort(onbir, 'reyting') * eksikKat,
    sahada, gerekli: gerek, eksikKat,
  };
}



 
 
const sayiYa = (x, yedek) => (x !== '' && x !== null && x !== undefined && Number.isFinite(Number(x)) ? Number(x) : yedek);

export function onbirSec(t, kurallar) {
  const adet = kurallar.kadro.ilkOnbir;
  if (Array.isArray(t.sabitOnbir) && t.sabitOnbir.length === adet) {
    return t.sabitOnbir;
  }
  if (Array.isArray(t.sabitOnbir) && t.sabitOnbir.length) {
    const varOlan = new Set(t.sabitOnbir.map(o => o.id));
    const kaleciVar = t.sabitOnbir.some(o => o && o.mevki === 'KL');
    const yedek = ilkOnbir(t.kadro.filter(o => !varOlan.has(o.id)),
      adet - t.sabitOnbir.length, !kaleciVar);
    return t.sabitOnbir.concat(yedek).slice(0, adet);
  }
  return ilkOnbir(t.kadro, adet);
}



export const hamReytingOrtalama = liste => { const r = (liste || []).map(o => Number(o && (Number.isFinite(Number(o.hamReyting)) ? o.hamReyting : o.reyting))).filter(Number.isFinite); return r.length ? r.reduce((a, b) => a + b, 0) / r.length : null; };
export function gucEgimKati(evOrt, depOrt, kurallar) {
  const g = Math.min(0.15, Math.max(0, Number(((kurallar || {}).simulasyon || {}).gucEgimi) || 0));
  if (!g || !Number.isFinite(evOrt) || !Number.isFinite(depOrt)) return 1;
  return Math.exp(g * Math.max(-15, Math.min(15, evOrt - depOrt)));
}



export function egimUygula(ev, dep, kat, kurallar) {
  const e = ev * kat, d = dep / kat;
  const p = Math.min(1, Math.max(0, Number(((kurallar || {}).simulasyon || {}).egimToplamKoru) || 0));
  if (!p || kat === 1 || !(e + d > 0)) return [e, d];
  const c = Math.pow((ev + dep) / (e + d), p);
  return [e * c, d * c];
}

 
export function gucBeklenenHesapla(evG, depG, kurallar, ham) {    
  const s = kurallar.simulasyon || {};
  const evAvantaj = 1 + (Number(kurallar.fikstur && kurallar.fikstur.evSahibiAvantaji) || 0);
  const bekle = (h, sv) => Math.max(0.15, sayiYa(s.golOrani, 1.35) * Math.pow(h / Math.max(25, sv), 1.35));
  const kat = gucEgimKati(evG.hamOrt, depG.hamOrt, kurallar);
  const yv = x => (ham ? x : Math.round(x * 100) / 100);
  const [ev, dep] = egimUygula(bekle(evG.hucum * evAvantaj + evG.orta * 0.25, depG.defans + depG.orta * 0.2), bekle(depG.hucum + depG.orta * 0.25, evG.defans + evG.orta * 0.2), kat, kurallar);
  return { ev: yv(ev), dep: yv(dep) };
}

 
export function macOnizleme(evTakim, depTakim, kurallar, bellek) {
  const s = kurallar.simulasyon;
  const diz = t => { let x = bellek && bellek.get(t); if (!x) { const sc = onbirSec(t, kurallar); x = [sc, uyumuUygula(sc, kurallar, undefined, t._ogrenme)]; if (bellek) bellek.set(t, x); } return x; };
  const [evSecilen, evOnbir] = diz(evTakim), [depSecilen, depOnbir] = diz(depTakim);
  const gerekli = (kurallar.kadro || {}).ilkOnbir || 11;
  const evG = takimGucu(evOnbir, s, gerekli), depG = takimGucu(depOnbir, s, gerekli);
  evG.hamOrt = hamReytingOrtalama(evSecilen); depG.hamOrt = hamReytingOrtalama(depSecilen);    
  const b = gucBeklenenHesapla(evG, depG, kurallar);
  const yuvarla = g => ({ hucum: Math.round(g.hucum), orta: Math.round(g.orta), defans: Math.round(g.defans), kaleci: Math.round(g.kaleci) });
  return { evOnbirId: evSecilen.map(o => o.id), depOnbirId: depSecilen.map(o => o.id), ev: yuvarla(evG), dep: yuvarla(depG), evGucBeklenen: b.ev, depGucBeklenen: b.dep };
}

export function macOynat(evTakim, depTakim, kurallar, tohumMetni) {
  const s = kurallar.simulasyon;
  const rast = uretec(tohumla(tohumMetni));
  const rastAd = uretec(tohumla(String(tohumMetni) + '|golcu-v2'));    

   
   
  const sec = t => onbirSec(t, kurallar);    
  

  

  

  const evSecilen = sec(evTakim), depSecilen = sec(depTakim);
  

  const hamReytingOrt = liste => {
    const r = (liste || []).map(o => Number(o && (Number.isFinite(Number(o.hamReyting)) ? o.hamReyting : o.reyting)))
      .filter(Number.isFinite);
    return r.length ? Math.round(r.reduce((a, b) => a + b, 0) / r.length * 10) / 10 : null;
  };
  const evOnbir = uyumuUygula(evSecilen, kurallar, undefined, evTakim._ogrenme);
  const depOnbir = uyumuUygula(depSecilen, kurallar, undefined, depTakim._ogrenme);
   
  const gerekliOnbir = (kurallar.kadro || {}).ilkOnbir || 11;
  const evG = takimGucu(evOnbir, s, gerekliOnbir);
  const depG = takimGucu(depOnbir, s, gerekliOnbir);
  evG.hamOrt = hamReytingOrtalama(evSecilen); depG.hamOrt = hamReytingOrtalama(depSecilen);    

   
  const gurultu = () => 1 + (rast() - 0.5) * 2 * (Number(s.surpriz) || 0);

   
   
   
   
   
   
   
   
   
   
  const evAvantaj = 1 + (Number(kurallar.fikstur.evSahibiAvantaji) || 0);
  const evHucum = evG.hucum * gurultu() * evAvantaj + evG.orta * 0.25;
  const depHucum = depG.hucum * gurultu() + depG.orta * 0.25;
  const evSavunma = evG.defans * gurultu() + evG.orta * 0.2;
  const depSavunma = depG.defans * gurultu() + depG.orta * 0.2;

   
  const bekle = (h, sv) => Math.max(0.15,
    sayiYa(s.golOrani, 1.35) * Math.pow(h / Math.max(25, sv), 1.35));
  const egimKat = gucEgimKati(evG.hamOrt, depG.hamOrt, kurallar);
  const [evBeklenen, depBeklenen] = egimUygula(bekle(evHucum, depSavunma), bekle(depHucum, evSavunma), egimKat, kurallar);

  const dakika = Number(s.macDakika) || 90;
  

  const egim = Number.isFinite(Number(s.golZamanEgimi))
    ? Number(s.golZamanEgimi) : 0.26;
  

  const kartEgim = Number.isFinite(Number(s.kartZamanEgimi))
    ? Number(s.kartZamanEgimi) : 1.3;
  const olaylar = [];
  

  const kartDefteri = { sari: new Set(), kirmizi: new Set() };

  

  const sahadakiler = liste => {
    if (!kartDefteri.kirmizi.size) return liste;
    const kalan = liste.filter(o => !(o && o.id && kartDefteri.kirmizi.has(o.id)));
    return kalan.length ? kalan : liste;    
  };

  let evGol = 0, depGol = 0;
  let evSut = 0, depSut = 0;

  

  const uzatmaVar = s.uzatma !== false;
  

  const uzEnAz = Math.max(0, Math.round(sayiYa(s.uzatmaEnAz, 3))), uzEnCok = Math.max(uzEnAz, Math.round(sayiYa(s.uzatmaEnCok, 9)));
  const uzatmaDk = uzatmaVar ? uzEnAz + Math.floor(rast() * (uzEnCok - uzEnAz + 1)) : 0;
  const uzDuzey = e => uzatmaVar ? (dakika + 3 * (1 + e / 2)) / (dakika + (uzEnAz + uzEnCok) / 2 * (1 + e / 2)) : 1;
  const golDuzey = uzDuzey(egim), kartDuzey = uzDuzey(kartEgim);
  const sonDakika = dakika + uzatmaDk;

  

  const kirmiziKat = Number.isFinite(Number(s.kirmiziGolKati)) ? Math.max(0, Number(s.kirmiziGolKati)) : 0.65;
  const kirmiziRakipKat = Number.isFinite(Number(s.kirmiziRakipGolKati)) ? Math.max(0, Number(s.kirmiziRakipGolKati)) : 1.5;
  const kirmiziSay = { ev: 0, dep: 0 };
   
  let zamanTop = 0; const kartAgir = { ev: 0, dep: 0 };

  for (let d = 1; d <= sonDakika; d++) {
    for (const taraf of ['ev', 'dep']) {
      const beklenen = taraf === 'ev' ? evBeklenen : depBeklenen;
      const onbir = sahadakiler(taraf === 'ev' ? evOnbir : depOnbir);
      const takim = taraf === 'ev' ? evTakim : depTakim;
      

      const zamanKat = 1 - egim / 2
        + egim * (Math.min(d, dakika) - 1) / Math.max(1, dakika - 1);
       
      const netKart = taraf === 'ev' ? kirmiziSay.ev - kirmiziSay.dep : kirmiziSay.dep - kirmiziSay.ev;
      const kartGolKat = netKart > 0 ? Math.pow(kirmiziKat, netKart) : netKart < 0 ? Math.pow(kirmiziRakipKat, -netKart) : 1;
      if (taraf === 'ev') zamanTop += zamanKat;
      kartAgir[taraf] += zamanKat * kartGolKat;
      if (rast() < beklenen / dakika * 3.2 * zamanKat * golDuzey * kartGolKat) {
        if (taraf === 'ev') evSut++; else depSut++;
         
         
        const atan = agirlikliSec(golcuHavuzu(onbir), 'hucum', rast);    
        const golcu = golcuSec(golcuHavuzu(onbir), rastAd) || atan;
        const rakipOnbir = sahadakiler(taraf === 'ev' ? depOnbir : evOnbir);
        const rakipKaleci = rakipOnbir.find(o => o.mevki === 'KL');
        

        const kalecisizGuc = rakipOnbir.length
          ? Math.max(...rakipOnbir.map(o => Number(o.kaleci) || 0))
          : (Number.isFinite(Number(s.bosGrupTabani)) ? Number(s.bosGrupTabani) : 35);
        const kaleciGucu = rakipKaleci
          && Number.isFinite(Number(rakipKaleci.kaleci))
          ? Number(rakipKaleci.kaleci)
          : kalecisizGuc;
        const bitiricilik = atan ? (Number(atan.hucum) || 60) : 60;
        const katsayi = Number(s.kaleciEtkisi) || 160;
        const cevirim = Math.max(0.14, Math.min(0.52,
          0.32 * (1 + (bitiricilik - kaleciGucu) / katsayi)));
        

        const firsatEsigi = Number.isFinite(Number(s.firsatEsigi))
          ? Number(s.firsatEsigi) : 0.32;
        if (rast() < cevirim) {
          agirlikliSec(golcuHavuzu(onbir).filter(o => o !== atan), 'orta', rast);    
          const asistsiz = rastAd() < Math.min(1, Math.max(0, sayiYa(s.asistsizPay, 0.32)));
          const asistci = asistsiz ? null : asistSec(golcuHavuzu(onbir).filter(o => o !== golcu), rastAd);
          if (taraf === 'ev') evGol++; else depGol++;
          olaylar.push({
            dakika: d, tur: 'gol', takim: takim.id,
            oyuncu: golcu ? golcu.ad : '-', oyuncuId: golcu ? golcu.id : null,
            asist: asistci ? asistci.ad : null,
            asistId: asistci ? asistci.id : null,
            skor: `${evGol}-${depGol}`,
          });
        } else if (cevirim >= firsatEsigi && atan) {
          olaylar.push({
            dakika: d, tur: 'firsat', takim: takim.id,
            oyuncu: golcu.ad, oyuncuId: golcu.id,
            kaleci: rakipKaleci ? rakipKaleci.ad : null,
            kaleciId: rakipKaleci ? rakipKaleci.id : null,
          });
        }
      }
    }
    

    const kartKat = 1 - kartEgim / 2
      + kartEgim * (Math.min(d, dakika) - 1) / Math.max(1, dakika - 1);
     
    if (rast() < sayiYa(s.kartOrani, 2.2) / dakika * kartKat * kartDuzey) {
      

      const fark = Math.max(-3, Math.min(3, evGol - depGol));
      const evMi = rast() < 1 / (1 + Math.exp(sayiYa(s.kartDeplasman, 0) + sayiYa(s.kartSkor, 0) * fark));
      const kirmiziHiz = Math.exp(-sayiYa(s.kirmiziSkor, 0) * (evMi ? fark : -fark)) * (evMi ? 1 : Math.exp(sayiYa(s.kirmiziDeplasman, 0)));
      const onbir = evMi ? evOnbir : depOnbir;
      const takim = evMi ? evTakim : depTakim;
       
       
       
      const oyuncu = mevkiyeGoreSec(onbir, s.kartMevkiAgirligi, rast, sayiYa(s.kartMizacEtkisi, 0));
      let kirmizi = rast() < sayiYa(s.kirmiziOrani, 0.12)
        / Math.max(0.2, sayiYa(s.kartOrani, 2.2)) * kirmiziHiz;
      

      const kimlik = oyuncu ? oyuncu.id : null;
      if (kimlik && kartDefteri.kirmizi.has(kimlik)) continue;
      let ikinciSariMi = false;    
      if (kimlik && kartDefteri.sari.has(kimlik) && !kirmizi) {       
        

        if (rast() >= (Number.isFinite(Number(s.ikinciSariOrani))
            ? Number(s.ikinciSariOrani) : 0.15) * kirmiziHiz) continue;
        kirmizi = true; ikinciSariMi = true;
      }
      if (kimlik) {
        if (kirmizi) kartDefteri.kirmizi.add(kimlik);
        else kartDefteri.sari.add(kimlik);
      }
      if (kirmizi) kirmiziSay[evMi ? 'ev' : 'dep']++;    
      olaylar.push({
        dakika: d, tur: kirmizi ? 'kirmizi' : 'sari', takim: takim.id,
        oyuncu: oyuncu ? oyuncu.ad : '-', oyuncuId: kimlik,
        ikinciSari: ikinciSariMi ? true : undefined,
      });
    }
  }

  olaylar.sort((a, b) => a.dakika - b.dakika);
  return {
    evGol, depGol, olaylar, evOnbir, depOnbir,
    istatistik: {
      evSut, depSut, uzatmaDk,
      evAvantaji: Math.round((evAvantaj - 1) * 10000) / 10000,    
       
      ...((kirmiziSay.ev + kirmiziSay.dep) ? { kirmiziKat: [kirmiziKat, kirmiziRakipKat],
        evBeklenenKart: Math.round(evBeklenen * kartAgir.ev / zamanTop * 100) / 100, depBeklenenKart: Math.round(depBeklenen * kartAgir.dep / zamanTop * 100) / 100 } : {}),
      

      macDakika: dakika,
      

      evHamReyting: hamReytingOrt(evSecilen),
      depHamReyting: hamReytingOrt(depSecilen),
      

      evGuc: Math.round(evG.genel), depGuc: Math.round(depG.genel),
      evHucumGuc: Math.round(evG.hucum), depHucumGuc: Math.round(depG.hucum),
      evDefansGuc: Math.round(evG.defans), depDefansGuc: Math.round(depG.defans),
      evKaleciGuc: Math.round(evG.kaleci), depKaleciGuc: Math.round(depG.kaleci),
      evOynayan: evOnbir.length, depOynayan: depOnbir.length,
      evBeklenen: Math.round(evBeklenen * 100) / 100,
      depBeklenen: Math.round(depBeklenen * 100) / 100,
      

      evOrtaGuc: Math.round(evG.orta), depOrtaGuc: Math.round(depG.orta),
      evGucBeklenen: gucBeklenenHesapla(evG, depG, kurallar).ev,
      depGucBeklenen: gucBeklenenHesapla(evG, depG, kurallar).dep,
    },
  };
}

 
function mevkiyeGoreSec(liste, agirliklar, rast, mizacEtki = 0) {
  if (!liste || !liste.length) return null;
  const a = agirliklar || { KL: 0.2, DEF: 1.6, OS: 1.4, FOR: 1.0 };
  const mz = o => { if (!mizacEtki || !o || o.id == null) return 1; const m = Number(karakter(o)?.mizac); return Number.isFinite(m) ? Math.max(0.05, 1 + mizacEtki * (m - 10.5) / 9.5) : 1; };    
  const w = liste.map(o => (a[o.mevki === 'KL' ? 'KL' : mevkiGrubu(o.mevki)] || 1) * mz(o));
  const toplam = w.reduce((x, y) => x + y, 0);
  let x = rast() * toplam;
  for (let i = 0; i < liste.length; i++) {
    x -= w[i];
    if (x <= 0) return liste[i];
  }
  return liste[liste.length - 1];
}



function golcuHavuzu(onbir) {
  if (!Array.isArray(onbir) || !onbir.length) return onbir;
  const sahaOyuncusu = onbir.filter(o => o && o.mevki !== 'KL');
  return sahaOyuncusu.length ? sahaOyuncusu : onbir;
}



const GOL_TABAN = { SNT: 25, SLK: 17.5, SGK: 17.5, OOS: 18.5, MOO: 18.5, OS: 12.5, MO: 12.5, DOS: 5.5, SLB: 2, SGB: 2, STP: 2.4 }, GOL_GRUP = { FOR: 20, OS: 12.5, DEF: 2.2 };
const ASIST_TABAN = { OOS: 1.7, MOO: 1.7, SLK: 1.7, SGK: 1.7, OS: 1, MO: 1, SNT: 1, SLB: 0.45, SGB: 0.45, DOS: 0.6, STP: 0.06 }, ASIST_GRUP = { FOR: 1.4, OS: 1, DEF: 0.25 };
export const GOL_US = 4, ASIST_US = 3;
function mevkiliSec(liste, taban, grupTaban, alan, us, rast) {
  if (!liste || !liste.length) return null;
  const top = {}, say = {}; for (const o of liste) { const g = mevkiGrubu(o.mevki); top[g] = (top[g] || 0) + Math.max(1, Number(o[alan]) || 1); say[g] = (say[g] || 0) + 1; }
  const w = liste.map(o => { const g = mevkiGrubu(o.mevki), t = taban[o.mevki] !== undefined ? taban[o.mevki] : grupTaban[g] !== undefined ? grupTaban[g] : 1; return t * Math.pow(Math.max(1, Number(o[alan]) || 1) / (top[g] / say[g]), us); });
  let x = rast() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < liste.length; i++) { x -= w[i]; if (x <= 0) return liste[i]; }
  return liste[liste.length - 1];
}
export const golcuSec = (liste, rast) => mevkiliSec(liste, GOL_TABAN, GOL_GRUP, 'hucum', GOL_US, rast);
export const asistSec = (liste, rast) => mevkiliSec(liste, ASIST_TABAN, ASIST_GRUP, 'orta', ASIST_US, rast);

 
function agirlikliSec(liste, alan, rast) {
  if (!liste || !liste.length) return null;
  const agirlik = liste.map(o => Math.pow(Math.max(1, Number(o[alan]) || 1), 2.2));
  const toplam = agirlik.reduce((a, b) => a + b, 0);
  let x = rast() * toplam;
  for (let i = 0; i < liste.length; i++) {
    x -= agirlik[i];
    if (x <= 0) return liste[i];
  }
  return liste[liste.length - 1];
}




export async function simulasyonSinamasi(kurallar) {
  const s = [];
  const ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  

  let kur = kurallar || null;
  if (!kur) {
    try { kur = JSON.parse(JSON.stringify((await import('./kurallar.js?v=167955233660272')).VARSAYILAN_KURALLAR)); }
    catch (e) { kur = null; }
  }
  if (!kur || !kur.simulasyon) {
    ok('kurallar verildi', false, 'sinama kurallar ister');
    return { satirlar: s, gecen: 0, toplam: s.length };
  }
  const oy = (id, r, m) => ({ id, ad: 'O' + id, reyting: r, hucum: r, orta: r, defans: r,
    kaleci: m === 'KL' ? r : 20, hiz: r, mevki: m, kulup: 'K' + (id % 7), yas: 26 });
  const mev = ['KL', 'DEF', 'DEF', 'DEF', 'DEF', 'OS', 'OS', 'OS', 'FOR', 'FOR', 'FOR'];
  const moralli = mev.map((m, i) => Object.assign(oy(i + 1, 80, m),
    { reyting: 84, formluKopya: true, formCarpani: 1.05, hamReyting: 80 }));
  const duz = mev.map((m, i) => oy(100 + i, 80, m));
  const ev = { id: 'e', ad: 'Ev', kadro: moralli, onbir: moralli.map(o => o.id) };
  const dep = { id: 'd', ad: 'Dep', kadro: duz, onbir: duz.map(o => o.id) };
  const m = macOynat(ev, dep, kur, 'sinama-ham-reyting');
  const ist = m.istatistik || {};
  ok('ham reyting ortalamasi moral carpanini KARISTIRMAZ', ist.evHamReyting === 80 && ist.depHamReyting === 80,
     'ev ' + ist.evHamReyting + ' · dep ' + ist.depHamReyting + ' (beklenen 80)');
  let mac = 0, sari = 0, kirm = 0, ihlal = 0;
  for (let i = 0; i < 300; i++) {
    const r = macOynat(ev, dep, kur, 'sinama-kart-' + i); mac++;
    const k = new Map();
    for (const o of r.olaylar || []) { if (o.tur === 'sari') sari++; if (o.tur === 'kirmizi') { kirm++; k.set(o.oyuncuId, o.dakika); } }
    for (const o of r.olaylar || []) if (o.oyuncuId && k.has(o.oyuncuId) && o.dakika > k.get(o.oyuncuId)) ihlal++;
  }
  ok('kirmizi goren oyuncuya sonradan olay yazilmaz', ihlal === 0, ihlal + ' ihlal / ' + mac + ' mac');
  ok('sari kart gercek aralikta (3,6-4,9 / mac)', sari / mac >= 3.6 && sari / mac <= 4.9, (sari / mac).toFixed(2));
  ok('kirmizi kart gercek aralikta (0,05-0,30 / mac)', kirm / mac >= 0.05 && kirm / mac <= 0.30, (kirm / mac).toFixed(3));
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}
