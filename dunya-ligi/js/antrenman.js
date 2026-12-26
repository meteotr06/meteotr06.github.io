 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 

import { oynayanlar } from './mac-oynayan.js?v=143066390915068';
import { uretec, tohumla } from './simulasyon.js?v=143066390915068';
import { antrenmanKazanciniIsle, ozellikKazanci, OZEL_TAVAN, giydir } from './gelisim.js?v=143066390915068';
import { tdGelisimKati } from './teknikdirektor.js?v=143066390915068';
import { potansiyel as potansiyelHesapla, gelisimProfili, gelisimKurallari, egriDegeri } from './gelisim.js?v=143066390915068';

 
export const OZ_KAT = 2;
export const TURLER = {
  kondisyon: {
    ad: 'Kondisyon', kisa: 'KND',
    aciklama: 'Bu haftaki maça biraz yorgun çıkar; maçtan sonra fazlasıyla toparlar.',
  },
  gelisim: {
    ad: 'Gelişim', kisa: 'GLS',
    aciklama: 'Oyuncu potansiyeline doğru ilerler. Genç oyuncuda daha hızlı.',
  },
  mevki: {
    ad: 'Mevki çalışması', kisa: 'MVK',
    aciklama: 'Oyuncuyu yeni bir mevkide çalıştırırsın; o yuvadaki uyum cezası azalır.',
  },
};



export const ONLEME = { ad: 'Önleme', kisa: 'ÖNL', aciklama: 'Takım seansı. Düzenli yapılırsa sakatlık riskini azaltır; haftalık hakkın ikisini alır.' };

export const VARSAYILAN_ANTRENMAN = {
  acik: true,

   
   
  onleme: { acik: false, hak: 2, tamKat: 0.75, pencere: 6, tamUyum: 5 },

   
   
  haftalikSeans: 3,

   
   
   
  kondisyonMaliyeti: 6,       
  kondisyonKazanci: 10,       
  kondisyonTavani: 100,

   
   
   
  gelisimAdim: 0.25,          
  gelisimYasEsigi: 28,        
  gelisimYasliCarpan: 0.35,

  

  oynamaPenceresi: 6,         
  oynamaDipKat: -0.5,         
  oynamaOrtaKat: 1.0,         
  oynamaTepeKat: 1.25,        

   
   
   
   
  mevkiAdim: 0.12,
  

  mevkiEnCok: 0.5,            

   
   
   
   
  sakatlikRiskiCarpani: 1.25,
};

 
export function antrenmanAyari(kurallar) {
  const k = (kurallar && kurallar.antrenman) || {};
  const a = Object.assign({}, VARSAYILAN_ANTRENMAN);
  for (const anahtar in VARSAYILAN_ANTRENMAN) {
    if (k[anahtar] !== undefined && k[anahtar] !== null) a[anahtar] = k[anahtar];
  }
  return a;
}

export function antrenmanAcikMi(kurallar) {
  return !!antrenmanAyari(kurallar).acik;
}



export function defteriHazirla(lig, yazilacakMi) {
  const bos = { hafta: -1, seanslar: {}, mevki: {}, birikim: {} };
  if (!lig) return bos;
  if (lig.antrenmanDefteri) {
    const d = lig.antrenmanDefteri;
    const eksik = !d.seanslar || !d.mevki || !d.birikim
      || typeof d.hafta !== 'number';
    if (!eksik) return d;
    

    const tam = {
      hafta: typeof d.hafta === 'number' ? d.hafta : -1,
      seanslar: d.seanslar || {},
      mevki: d.mevki || {},
      birikim: d.birikim || {},
    };
    if (!yazilacakMi) return tam;
    d.seanslar = tam.seanslar; d.mevki = tam.mevki;
    d.birikim = tam.birikim; d.hafta = tam.hafta;
    return d;
  }
  if (!yazilacakMi) return bos;
  lig.antrenmanDefteri = { hafta: lig.oynananHafta || 0, seanslar: {}, mevki: {}, birikim: {} };
  return lig.antrenmanDefteri;
}

 
export function kullanilanSeans(lig, takimId) {
  const d = defteriHazirla(lig);
  const liste = d.seanslar[takimId];
  return Array.isArray(liste) ? liste.reduce((t, s) => t + (Number(s && s.hak) > 0 ? Number(s.hak) : 1), 0) : 0;    
}

 
export function kalanSeans(lig, takimId, kurallar) {
  const a = antrenmanAyari(kurallar);
  if (!a.acik) return 0;
  const sinir = Number(a.haftalikSeans) || 0;
  if (sinir <= 0) return Infinity;
  return Math.max(0, sinir - kullanilanSeans(lig, takimId));
}



export function mevkiIlerlemesi(lig, oyuncuId, mevkiKodu) {
  const d = defteriHazirla(lig);
  const o = d.mevki[oyuncuId];
  if (!o) return 0;
  const v = Number(o[mevkiKodu]);
  return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0;
}

 
function onlemeYaz(lig, takimId, a) {
  const o = a.onleme || {};
  if (o.acik !== true) return { tamam: false, sebep: 'Önleme çalışması kapalı.' };
  const takim = lig && lig.takimlar && lig.takimlar.find(t => t.id === takimId);
  if (!takim) return { tamam: false, sebep: 'Takım bulunamadı.' };
  const d = defteriHazirla(lig, true);
  if (!Array.isArray(d.seanslar[takimId])) d.seanslar[takimId] = [];
  if (d.seanslar[takimId].some(s => s && s.tur === 'onleme')) return { tamam: false, sebep: 'Bu hafta önleme zaten yazıldı.' };
  const hak = Math.max(1, Math.round(Number(o.hak) || 2)), kalan = kalanSeans(lig, takimId, { antrenman: a });
  if (kalan < hak) return { tamam: false, sebep: 'Önleme için bu hafta ' + hak + ' boş hak gerekir.' };
  d.seanslar[takimId].push({ oyuncuId: null, tur: 'onleme', hak });
  return { tamam: true, kalan: kalan - hak };
}



export function seansYaz(lig, takimId, oyuncuId, tur, kurallar, hedefMevki) {
  const a = antrenmanAyari(kurallar);
  if (!a.acik) return { tamam: false, sebep: 'Antrenman kapalı.' };
  if (tur === 'onleme') return onlemeYaz(lig, takimId, a);
  if (typeof tur !== 'string' || !Object.prototype.hasOwnProperty.call(TURLER, tur)) return { tamam: false, sebep: 'Böyle bir antrenman türü yok.' };    
  if (tur === 'mevki' && !hedefMevki) {
    return { tamam: false, sebep: 'Hangi mevkide çalışacağını seç.' };
  }
  const takim = lig && lig.takimlar && lig.takimlar.find(t => t.id === takimId);
  if (!takim) return { tamam: false, sebep: 'Takım bulunamadı.' };
  const oyuncu = (takim.kadro || []).find(o => o && o.id === oyuncuId);
  if (!oyuncu) return { tamam: false, sebep: 'Bu oyuncu kadronda değil.' };
  if (tur === 'mevki' && oyuncu.mevki === hedefMevki) return { tamam: false, sebep: 'Bu zaten kendi mevkisi; çalışma işe yaramaz.' };    

  const kalan = kalanSeans(lig, takimId, kurallar);
  if (kalan <= 0) {
    return { tamam: false, sebep: 'Bu haftanın antrenman hakkı doldu.' };
  }

  const d = defteriHazirla(lig, true);
  if (!Array.isArray(d.seanslar[takimId])) d.seanslar[takimId] = [];
   
  if (d.seanslar[takimId].some(s => s.oyuncuId === oyuncuId)) {
    return { tamam: false, sebep: 'Bu oyuncu bu hafta zaten çalıştı.' };
  }
   
   
  let dusen = 0;
  if (lig.kondisyonDefteri && lig.kondisyonDefteri.oyuncu
      && lig.kondisyonDefteri.oyuncu[oyuncuId]) {
    const kay = lig.kondisyonDefteri.oyuncu[oyuncuId];
    const simdi = Number(kay.kondisyon);
    if (Number.isFinite(simdi)) {
      const yeni = Math.max(0, simdi - (Number(a.kondisyonMaliyeti) || 0));
      dusen = Math.round((simdi - yeni) * 1000) / 1000;
      kay.kondisyon = yeni;
    }
  }
  d.seanslar[takimId].push({
    oyuncuId, tur, hedefMevki: hedefMevki || null, kondisyonDusen: dusen });

  return { tamam: true, kalan: kalanSeans(lig, takimId, kurallar) };
}

 
export function seansSil(lig, takimId, oyuncuId, kurallar) {
  const d = defteriHazirla(lig);
  const liste = d.seanslar[takimId];
  if (!Array.isArray(liste)) return { tamam: false, sebep: 'Kayıt yok.' };
  const i = liste.findIndex(s => s.oyuncuId === oyuncuId);
  if (i < 0) return { tamam: false, sebep: 'Bu oyuncunun seansı yok.' };
  

  const seans = liste[i];
  const iade = Number(seans && seans.kondisyonDusen) || 0;
  if (iade > 0 && lig.kondisyonDefteri && lig.kondisyonDefteri.oyuncu
      && lig.kondisyonDefteri.oyuncu[oyuncuId]) {
    const a2 = antrenmanAyari(kurallar);
    const kay = lig.kondisyonDefteri.oyuncu[oyuncuId];
    const simdi = Number(kay.kondisyon);
    if (Number.isFinite(simdi)) {
      kay.kondisyon = Math.min(Number(a2.kondisyonTavani) || 100, simdi + iade);
    }
  }
  liste.splice(i, 1);
  return { tamam: true, iade };
}





export function oynamaKati(lig, oyuncuId, kurallar) {
  const a = antrenmanAyari(kurallar);
  const pencere = Math.max(1, Number(a.oynamaPenceresi) || 6);
  const sonuclar = (lig && lig.sonuclar) || [];
  const haftalar = [...new Set(sonuclar.map(m => m && m.hafta).filter(Number.isFinite))]
    .sort((x, y) => y - x).slice(0, pencere);
  if (!haftalar.length) return { kat: 1, oynanan: 0, bakilan: 0, veriVar: false };

  let bakilan = 0;
  let oynanan = 0;
  for (const h of haftalar) {
    const macBu = sonuclar.filter(m => m && m.hafta === h);
     
    const kadroluMaclar = macBu.filter(m =>
      (Array.isArray(m.evOnbirId) && m.evOnbirId.length) ||
      (Array.isArray(m.depOnbirId) && m.depOnbirId.length));
    if (!kadroluMaclar.length) continue;
     
    if (kadroluMaclar.some(m => [].concat(m.evEksikId || [], m.depEksikId || []).some(x => String(x) === String(oyuncuId)))) continue;
    bakilan++;
    const cikti = kadroluMaclar.some(m =>
      [].concat(oynayanlar(m, 'ev') || [], oynayanlar(m, 'dep') || [])
        .some(x => String(x) === String(oyuncuId)));
    if (cikti) oynanan++;
  }
  if (!bakilan) return { kat: 1, oynanan: 0, bakilan: 0, veriVar: false };

  const oran = oynanan / bakilan;
  const dip = Number(a.oynamaDipKat);
  const orta = Number(a.oynamaOrtaKat);
  const tepe = Number(a.oynamaTepeKat);
  

  const kat = oran <= 0.5
    ? dip + (orta - dip) * (oran / 0.5)
    : orta + (tepe - orta) * ((oran - 0.5) / 0.5);
  return { kat: Math.round(kat * 1000) / 1000, oynanan, bakilan, veriVar: true };
}



export function gelisimTemeli(lig, takim, oyuncu, kurallar) {
  const a = antrenmanAyari(kurallar);
  let pot = Number(oyuncu.potansiyel);
  if (!Number.isFinite(pot)) {
    try { pot = Number(potansiyelHesapla(oyuncu, kurallar)); }
    catch (e) { pot = NaN; }
  }
  

  const rey = Number.isFinite(Number(oyuncu.reytingHam))
    ? Number(oyuncu.reytingHam) : Number(oyuncu.reyting);
  if (!Number.isFinite(pot) || !Number.isFinite(rey)) return null;
  const yas = Number(oyuncu.yas) || 25;
  

  let profil = null;
  try { profil = gelisimProfili(oyuncu); } catch (e) { profil = null; }
  const profilHiz = profil ? Number(profil.hizKat) || 1 : 1;
  

  const kayma = Number.isFinite(Number(a.gelisimYasEsigi)) ? Number(a.gelisimYasEsigi) - 28 : 0;
  const esikYas = profil && Number.isFinite(Number(profil.yasEsigi))
    ? Number(profil.yasEsigi) + kayma
    : (Number(a.gelisimYasEsigi) || 28);
  const yasKat = yas > esikYas
    ? (Number(a.gelisimYasliCarpan) || 0.35) : 1;
   
  const kalanPay = Math.max(0, Math.min(1, (pot - rey) / 10));
  

  const tdKat = tdGelisimKati(takim);
  

  const oy = oynamaKati(lig, oyuncu.id, kurallar);
  return { pot, rey, kalanPay, oy, taban0: (Number(a.gelisimAdim) || 0) * tdKat * yasKat * profilHiz };
}
 
export const ozellikHesap = (lig, oyuncu, B, alan, dal) => { const k = ((((lig || {}).gelisimDefteri || {}).oyuncular || {})[oyuncu.id] || {}).ozel || {}; return B.taban0 * OZ_KAT * dal * Math.max(0, B.oy.kat) * Math.max(0, 1 - (Number(k[alan]) || 0) / OZEL_TAVAN); };
const rast2 = (lig, tid, s) => uretec(tohumla([lig.sezon || '', 'ozellik', lig.oynananHafta || 0, tid, s.oyuncuId, s.ozellik, lig.macTuzu || ''].join('|')))();
const kazancHesap = (B, dal, kat) => (kat >= 0 ? B.taban0 * dal * B.kalanPay * kat : B.taban0 * dal * kat);


export function kazancAraligi(lig, takim, oyuncu, kurallar) {
  const h = (Number(lig.oynananHafta) || 0) + 1, dene = l => { const B = gelisimTemeli({ ...lig, sonuclar: [...(lig.sonuclar || []), { hafta: h, ev: takim.id, dep: '-', evOnbirId: l, depOnbirId: [] }] }, takim, oyuncu, kurallar); if (!B) return null; const r = B.pot > B.rey ? [kazancHesap(B, .75, B.oy.kat), kazancHesap(B, 1.25, B.oy.kat)].sort((x, y) => x - y) : [0, 0]; return Object.assign(r, { oz: Object.fromEntries(['hiz', 'hucum', 'orta', 'defans', 'kaleci'].map(a => [a, [ozellikHesap(lig, oyuncu, B, a, .75), ozellikHesap(lig, oyuncu, B, a, 1.25)]])) }); };
  const o = dene([oyuncu.id]); if (!o) return null; return { oynar: o, oynamaz: dene(['-']), pot: gelisimTemeli(lig, takim, oyuncu, kurallar).pot };
}



export function oynamaRozeti(lig, oyuncu, kurallar) {
  if (!lig || !oyuncu) return null;
  const takim = (lig.takimlar || []).find(t => t && (t.kadro || []).some(x => x && x.id === oyuncu.id));
  if (!takim) return null;
  const oy = oynamaKati(lig, oyuncu.id, kurallar);
  if (!oy.veriVar || oy.kat >= 1) return null;
  const o = takim.kadro.find(x => x && x.id === oyuncu.id), a = antrenmanAyari(kurallar);
  const seans = (((lig.antrenmanDefteri || {}).seanslar || {})[takim.id] || []).some(s => s && s.oyuncuId === o.id && s.tur === 'gelisim');
  const agir = oy.kat < 0 && !!a.acik && seans, g = gelisimKurallari(kurallar);
  let ek = '';
  if (agir) ek = ' · antrenmanda geriliyor';
  else if (g.acik !== false && egriDegeri(Number(o.yas) || 24, g, o.mevki === 'KL') > 0) ek = ' · gelişimi yavaş';
  return { yazi: oy.bakilan + ' haftada ' + oy.oynanan + ' maç' + ek, agir, bakilan: oy.bakilan, oynanan: oy.oynanan };
}

export function haftayiIsle(lig, kurallar) {
  const a = antrenmanAyari(kurallar);
  if (!a.acik || !lig) return { islenen: 0, satirlar: [] };
  const d = defteriHazirla(lig);
  const satirlar = [];
  let islenen = 0;

  for (const takimId in d.seanslar) {
    const liste = d.seanslar[takimId];
    if (!Array.isArray(liste) || !liste.length) continue;
    const takim = (lig.takimlar || []).find(t => t.id === takimId);
    if (!takim) continue;

    for (const seans of liste) {
      const oyuncu = (takim.kadro || []).find(o => o && o.id === seans.oyuncuId);
      if (!oyuncu) continue;
      const rast = uretec(tohumla(
        String(lig.sezon || '') + '|antrenman|' + (lig.oynananHafta || 0)
        + '|' + takimId + '|' + seans.oyuncuId + '|' + seans.tur + (lig.macTuzu ? '|' + lig.macTuzu : '')));    

      if (seans.tur === 'kondisyon') {
        const kay = lig.kondisyonDefteri && lig.kondisyonDefteri.oyuncu
          && lig.kondisyonDefteri.oyuncu[seans.oyuncuId];
        if (kay) {
          const once = Number(kay.kondisyon) || 0;
          const tavan = Number(a.kondisyonTavani) || 100;
          kay.kondisyon = Math.min(tavan, once + (Number(a.kondisyonKazanci) || 0));
          satirlar.push({ takimId, oyuncuId: seans.oyuncuId, tur: 'kondisyon',
            ad: oyuncu.ad, once, sonra: kay.kondisyon });
          islenen++;
        } else {
          satirlar.push({ takimId, oyuncuId: seans.oyuncuId, tur: 'kondisyon',
            ad: oyuncu.ad, atlandi: 'Kondisyon defteri yok (modül kapalı).' });
        }

      } else if (seans.tur === 'gelisim') {
        

        const B = gelisimTemeli(lig, takim, oyuncu, kurallar);
        if (B && B.pot > B.rey) {
          const { pot, rey, kalanPay, oy } = B;
          const taban = B.taban0 * (0.75 + rast() * 0.5);    
          

          const kazanc = oy.kat >= 0
            ? taban * kalanPay * oy.kat
            : taban * oy.kat;
          

          if (!d.birikim) d.birikim = {};
          const oncekiBirikim = Number(d.birikim[seans.oyuncuId]) || 0;
          const toplam = oncekiBirikim + kazanc;
          

          const yeni = Math.min(pot,
            Math.max(40, Math.round((rey + toplam) * 10) / 10));
          const uygulanan = Math.round((yeni - rey) * 100) / 100;
          

          const birikimDibi = -2.5;
          d.birikim[seans.oyuncuId] = Math.max(birikimDibi,
            Math.round((toplam - uygulanan) * 10000) / 10000);
          satirlar.push({ takimId, oyuncuId: seans.oyuncuId, tur: 'gelisim',
            ad: oyuncu.ad, once: rey, sonra: yeni, kazanc: uygulanan,
            birikim: d.birikim[seans.oyuncuId] });
          

          const defterSonuc = antrenmanKazanciniIsle(lig, oyuncu, yeni, kurallar);
          if (!defterSonuc.islendi) oyuncu.reyting = yeni;    
           
          satirlar[satirlar.length - 1].ham = Math.round(kazanc * 10000) / 10000;
          islenen++;
        } else {
          satirlar.push({ takimId, oyuncuId: seans.oyuncuId, tur: 'gelisim',
            ad: oyuncu.ad, atlandi: 'Potansiyeline ulaşmış.' });
        }
         
        if (seans.ozellik && B) { const dal = rast2(lig, takimId, seans), ek = ozellikKazanci(lig, oyuncu, seans.ozellik, ozellikHesap(lig, oyuncu, B, seans.ozellik, 0.75 + dal * 0.5), kurallar); Object.assign(satirlar[satirlar.length - 1], { ozellik: seans.ozellik, ozEk: ek }); }

      } else if (seans.tur === 'mevki') {
        const hedef = seans.hedefMevki;
        if (!d.mevki[seans.oyuncuId]) d.mevki[seans.oyuncuId] = {};
        const once = Number(d.mevki[seans.oyuncuId][hedef]) || 0;
        const sonra = Math.min(Number(a.mevkiEnCok) || 1,
          Math.round((once + (Number(a.mevkiAdim) || 0)) * 1000) / 1000);
        d.mevki[seans.oyuncuId][hedef] = sonra;
        satirlar.push({ takimId, oyuncuId: seans.oyuncuId, tur: 'mevki',
          ad: oyuncu.ad, hedefMevki: hedef, once, sonra });
        islenen++;
      }
    }
  }

   
  

   
  for (const tid in d.seanslar) {
    if (!(d.seanslar[tid] || []).some(s => s && s.tur === 'onleme')) continue;
    if (!d.onleme || typeof d.onleme !== 'object') d.onleme = {};
    const l = Array.isArray(d.onleme[tid]) ? d.onleme[tid] : (d.onleme[tid] = []);
    l.push({ sezon: lig.sezon || null, hafta: (lig.oynananHafta || 0) });
    if (l.length > 12) l.splice(0, l.length - 12);
  }
  d.islenenSeanslar = { hafta: (lig.oynananHafta || 0), seanslar: d.seanslar };
  d.seanslar = {};
  d.hafta = (lig.oynananHafta || 0);
  d.sonRapor = { hafta: (lig.oynananHafta || 0), satirlar };    
  return { islenen, satirlar };
}

 
export function antrenmanRaporu(lig, takimId) {
  const r = lig && lig.antrenmanDefteri && lig.antrenmanDefteri.sonRapor;
  if (!r || !Array.isArray(r.satirlar)) return [];
  const bir = x => (Math.round(Number(x) * 10) / 10).toFixed(1).replace('.', ','), yz = x => '%' + Math.round(Number(x) * 100);
  return r.satirlar.filter(s => s.takimId === takimId).map(s => {
    const ek = (metin, bosaGitti) => ({ ad: s.ad, tur: s.tur, hafta: r.hafta, metin, bosaGitti: !!bosaGitti });
    if (s.tur === 'gelisim') {
      if (s.atlandi) return ek('potansiyeline ulaşmış; gelişim çalışması işe yaramadı.', true);
      if (s.kazanc > 0 && bir(s.once) !== bir(s.sonra)) return ek('reyting ' + bir(s.once) + ' → ' + bir(s.sonra) + '.');
      if (s.kazanc < 0) return ek('az oynadığı için geriledi: reyting ' + bir(s.once) + ' → ' + bir(s.sonra) + '.', true);
      return s.kazanc > 0 || s.birikim > 0 ? ek('gelişiyor; kazanç birikti, henüz reytinge yansımadı.') : ek('az oynadığı için gelişmedi.', true);
    }
    if (s.tur === 'kondisyon') {
      if (s.atlandi) return ek('kondisyon çalışması işlenmedi: ' + s.atlandi, true);
      return s.sonra > s.once ? ek('kondisyon ' + Math.round(s.once) + ' → ' + Math.round(s.sonra) + '.') : ek('kondisyonu zaten tavanda; çalışma işe yaramadı.', true);
    }
    return s.sonra > s.once ? ek(s.hedefMevki + ' mevkisine alışma ' + yz(s.once) + ' → ' + yz(s.sonra) + '.') : ek(s.hedefMevki + ' mevkisinde tavana ulaşmış; çalışma işe yaramadı.', true);
  });
}

 
export function antrenmanDokumu(lig, takimId, kurallar) {
  const a = antrenmanAyari(kurallar);
  const d = defteriHazirla(lig);
  const seanslar = Array.isArray(d.seanslar[takimId]) ? d.seanslar[takimId] : [];
  const takim = (lig && lig.takimlar || []).find(t => t.id === takimId);
  const kadro = (takim && takim.kadro) || [];
  const ad = id => {
    const o = kadro.find(x => x && x.id === id);
    return o ? o.ad : id;
  };
  const ilerlemeler = [];
  for (const o of kadro) {
    const m = d.mevki[o.id];
    if (!m) continue;
    for (const kod in m) {
      if (m[kod] > 0) ilerlemeler.push({ oyuncuId: o.id, ad: o.ad, mevki: kod, oran: m[kod] });
    }
  }
  return {
    acik: !!a.acik,
    sinir: Number(a.haftalikSeans) || 0,
    kullanilan: kullanilanSeans(lig, takimId),
    kalan: kalanSeans(lig, takimId, kurallar),
    seanslar: seanslar.map(s => ({ ...s, ad: s.tur === 'onleme' ? 'Takım' : ad(s.oyuncuId), turAd: (TURLER[s.tur] || (s.tur === 'onleme' ? ONLEME : {})).ad })),
    ilerlemeler,
    rapor: antrenmanRaporu(lig, takimId),
  };
}



export function antrenmanSinamasi() {
  const satirlar = [];
  const bak = (ad, beklenen, bulunan, not) => satirlar.push({
    ad, beklenen, bulunan, gecti: JSON.stringify(beklenen) === JSON.stringify(bulunan),
    not: not || '',
  });

  const ligKur = () => ({
    sezon: '2026-27', oynananHafta: 3,
    takimlar: [{ id: 'ben', ad: 'Sınama', kadro: [
      { id: 'p1', ad: 'Genç Oyuncu', reyting: 70, potansiyel: 80, yas: 20, mevki: 'OS' },
      { id: 'p2', ad: 'Yaşlı Oyuncu', reyting: 70, potansiyel: 80, yas: 34, mevki: 'OS' },
      { id: 'p3', ad: 'Tavan Oyuncu', reyting: 80, potansiyel: 80, yas: 24, mevki: 'STP' },
    ] }],
    kondisyonDefteri: { oyuncu: { p1: { kondisyon: 90 }, p2: { kondisyon: 90 }, p3: { kondisyon: 90 } } },
  });
  const k = {};

   
  const okLig = ligKur();
  defteriHazirla(okLig);
  kullanilanSeans(okLig, 'ben');
  antrenmanDokumu(okLig, 'ben', k);
  bak('defter · okuma yolu anahtarı YARATMAZ', 'yok',
    okLig.antrenmanDefteri === undefined ? 'yok' : 'var',
    'gelisim.js aynı hatayı yapıp başka modülü yanıltmıştı.');

   
  const l2 = ligKur();
  bak('başlangıç kalan seans', 3, kalanSeans(l2, 'ben', k));
  seansYaz(l2, 'ben', 'p1', 'gelisim', k);
  seansYaz(l2, 'ben', 'p2', 'gelisim', k);
  seansYaz(l2, 'ben', 'p3', 'gelisim', k);
  bak('üç seans sonrası kalan', 0, kalanSeans(l2, 'ben', k));
  const dorduncu = seansYaz(l2, 'ben', 'p1', 'gelisim', k);
  bak('dördüncü seans REDDEDİLİR', false, dorduncu.tamam, dorduncu.sebep);

   
  const l3 = ligKur();
  seansYaz(l3, 'ben', 'p1', 'gelisim', k);
  const ikinci = seansYaz(l3, 'ben', 'p1', 'kondisyon', k);
  bak('aynı oyuncuya ikinci seans REDDEDİLİR', false, ikinci.tamam, ikinci.sebep);

   
  const l4 = ligKur();
  seansYaz(l4, 'ben', 'p1', 'kondisyon', k);
  const sonrasiAnlik = l4.kondisyonDefteri.oyuncu.p1.kondisyon;
  bak('kondisyon · seans anında düşer', 84, sonrasiAnlik, '90 − 6');
  haftayiIsle(l4, k);
  bak('kondisyon · hafta işlenince artar', 94, l4.kondisyonDefteri.oyuncu.p1.kondisyon, '84 + 10');

   
  const l5 = ligKur();
  seansYaz(l5, 'ben', 'p1', 'gelisim', k);
  seansYaz(l5, 'ben', 'p2', 'gelisim', k);
  seansYaz(l5, 'ben', 'p3', 'gelisim', k);
  const r5 = haftayiIsle(l5, k);
  const genc = r5.satirlar.find(x => x.oyuncuId === 'p1');
  const yasli = r5.satirlar.find(x => x.oyuncuId === 'p2');
  const tavan = r5.satirlar.find(x => x.oyuncuId === 'p3');
  bak('gelişim · genç oyuncu kazandı', true, (genc.kazanc || 0) > 0, 'kazanç: ' + genc.kazanc);
  bak('gelişim · genç > yaşlı', true, genc.kazanc > yasli.kazanc,
    genc.kazanc + ' > ' + yasli.kazanc);
  bak('gelişim · potansiyel tavanında ATLANIR', true, !!tavan.atlandi, tavan.atlandi);

   
  const l6a = ligKur(); seansYaz(l6a, 'ben', 'p1', 'gelisim', k);
  const l6b = ligKur(); seansYaz(l6b, 'ben', 'p1', 'gelisim', k);
  const a6 = haftayiIsle(l6a, k).satirlar[0].sonra;
  const b6 = haftayiIsle(l6b, k).satirlar[0].sonra;
  bak('tohumlu · iki koşum AYNI sonuç', a6, b6, 'çok kişili oyun için şart');

   
  const l7 = ligKur();
  for (let i = 0; i < 12; i++) {
    seansYaz(l7, 'ben', 'p1', 'mevki', k, 'STP');
    haftayiIsle(l7, k);
  }
  const ilerleme = mevkiIlerlemesi(l7, 'p1', 'STP');
  bak('mevki · 12 seans sonrası ilerleme TAVANDA', 0.5, ilerleme,
    'tavan 0,5 — oyun kararı: ceza tamamen kalkmasın');
  bak('mevki · çalışılmayan mevki 0', 0, mevkiIlerlemesi(l7, 'p1', 'SNT'));

   
  bak('hafta kapanınca seans sıfırlanır', 0, kullanilanSeans(l7, 'ben'));
  bak('mevki ilerlemesi KALICI', 0.5, mevkiIlerlemesi(l7, 'p1', 'STP'));

   
  const lYasli = {
    sezon: '2026-27', oynananHafta: 0,
    takimlar: [{ id: 'ben', ad: 'S', kadro: [
      { id: 'y1', ad: 'Yaşlı', reyting: 67, potansiyel: 69, yas: 40, mevki: 'OS' },
    ] }],
    kondisyonDefteri: { oyuncu: { y1: { kondisyon: 90 } } },
  };
  for (let h = 0; h < 14; h++) {
    seansYaz(lYasli, 'ben', 'y1', 'gelisim', k);
    haftayiIsle(lYasli, k);
    lYasli.oynananHafta++;
  }
  

  

  { const lR = { sezon: 'r', oynananHafta: 3, sonuclar: [], takimlar: [{ id: 'ben', ad: 'B', kadro: [
      { id: 'd1', ad: 'Dolu', mevki: 'OS', yas: 30, reyting: 74, potansiyel: 74, hucum: 70, orta: 70, defans: 60, kaleci: 10, hiz: 60 },
      { id: 'd2', ad: 'Genc', mevki: 'OS', yas: 19, reyting: 70, potansiyel: 90, hucum: 70, orta: 70, defans: 60, kaleci: 10, hiz: 60 },
      { id: 'd3', ad: 'Yorgun', mevki: 'OS', yas: 25, reyting: 70, potansiyel: 72, hucum: 70, orta: 70, defans: 60, kaleci: 10, hiz: 60 } ] }],
      kondisyonDefteri: { oyuncu: { d1: { kondisyon: 90 }, d2: { kondisyon: 90 }, d3: { kondisyon: 60 } } } };
    seansYaz(lR, 'ben', 'd1', 'gelisim', k); seansYaz(lR, 'ben', 'd2', 'gelisim', k); seansYaz(lR, 'ben', 'd3', 'kondisyon', k);
    lR.oynananHafta = 4; haftayiIsle(lR, k);
    const dr = (antrenmanDokumu(lR, 'ben', k).rapor || []), bul = ad => dr.find(x => x.ad === ad) || {};
    bak('Ö-8 rapor · potansiyeli dolu oyuncuda calisma ise yaramadi der', true, bul('Dolu').bosaGitti === true && /potansiyeline ulaşmış/.test(bul('Dolu').metin || ''), JSON.stringify(bul('Dolu')));
    bak('Ö-8 rapor · gelisen oyuncu ve kondisyon satiri gercek sayilarla (54 -> 64)', true, bul('Genc').bosaGitti === false && /(reyting|birikti)/.test(bul('Genc').metin || '') && /kondisyon 54 → 64/.test(bul('Yorgun').metin || ''), JSON.stringify([bul('Genc'), bul('Yorgun')]));
    bak('Ö-8 rapor · yalniz o takimin ve yalniz SON haftanin satirlari, kesme isareti yok', true, dr.length === 3 && antrenmanDokumu(lR, 'yok', k).rapor.length === 0 && dr.every(x => x.metin.indexOf("'") < 0), String(dr.length));
    lR.oynananHafta = 5; haftayiIsle(lR, k);
    bak('Ö-8 rapor · ertesi hafta kimse calismadiysa rapor bosalir', 0, antrenmanDokumu(lR, 'ben', k).rapor.length, ''); }
  const yasliO = lYasli.takimlar[0].kadro[0];
  const yasliSonra = Number.isFinite(Number(yasliO.reytingHam))
    ? Number(yasliO.reytingHam) : Number(yasliO.reyting);
  bak('birikim · 40 yaşında 14 hafta çalışan oyuncu GELİŞİR', true, yasliSonra > 67,
    '67 → ' + yasliSonra + ' (düzeltmeden önce tam 0 kazanıyordu)');
  

  const kesirY = Number(lYasli.antrenmanDefteri.birikim.y1);
  bak('birikim · defterde kesir SAKLANIYOR (negatif de olabilir, dip -2,5)', true,
    Number.isFinite(kesirY) && kesirY >= -2.5 && kesirY <= 1,
    'kalan kesir: ' + kesirY);

   
  const lSezon = ligKur();
  seansYaz(lSezon, 'ben', 'p1', 'mevki', k, 'STP');
  haftayiIsle(lSezon, k);                        
  seansYaz(lSezon, 'ben', 'p2', 'gelisim', k);   
  const sz = sezonuSifirla(lSezon);
  bak('sezon · oynanmamış seans SİLİNİR', 1, sz.silinenSeans);
  bak('sezon · kullanılan seans sıfırlandı', 0, kullanilanSeans(lSezon, 'ben'));
  bak('sezon · mevki öğrenmesi KALIR', 0.12, mevkiIlerlemesi(lSezon, 'p1', 'STP'),
    'öğrenilen mevki bir beceridir, unutulmaz');

   
   
  { const L = ligKur(); L.takimlar[0].kadro.push({ id: 'p4', ad: 'Yaşlı', reyting: 70, potansiyel: 70, yas: 34, mevki: 'OS' });
    L.sonuclar = [1, 2, 3].map(h => ({ hafta: h, ev: 'ben', dep: 'x', evOnbirId: ['p3'], depOnbirId: ['z'] }));
    const r = id => oynamaRozeti(L, { id }, { antrenman: { acik: true, haftalikSeans: 3 } });
    bak('rozet · kulüpsüz oyuncuda çıkmaz', 'null', String(r('havuzdan')));
    bak('rozet · hep oynayanda çıkmaz', 'null', String(r('p3')));
    bak('rozet · seansı olmayan genç: gelişimi yavaş, gerileme YAZILMAZ', '3 haftada 0 maç · gelişimi yavaş', (r('p1') || {}).yazi);
    bak('rozet · yaşı geçmiş ve seanssız: yalnız sayı', '3 haftada 0 maç', (r('p4') || {}).yazi);
    L.antrenmanDefteri = { hafta: 3, seanslar: { ben: [{ oyuncuId: 'p1', tur: 'gelisim' }, { oyuncuId: 'p4', tur: 'kondisyon' }] }, mevki: {}, birikim: {} };
    bak('rozet · gelişim seansı olan: antrenmanda geriliyor', '3 haftada 0 maç · antrenmanda geriliyor/true', (r('p1') || {}).yazi + '/' + (r('p1') || {}).agir);
    bak('rozet · kondisyon seansı gerileme sayılmaz', '3 haftada 0 maç', (r('p4') || {}).yazi); }
  const l9 = ligKur();
  const kapali = { antrenman: { acik: false } };
  const red = seansYaz(l9, 'ben', 'p1', 'gelisim', kapali);
  bak('kapalıyken seans REDDEDİLİR', false, red.tamam, red.sebep);
  bak('kapalıyken defter YARATILMAZ', 'yok',
    l9.antrenmanDefteri === undefined ? 'yok' : 'var');


  


   
   
  const lSart1 = {
    sezon: '2026-27', oynananHafta: 0,
    takimlar: [{ id: 'ben', kadro: [
      { id: 's1', ad: 'Test', reyting: 70, potansiyel: 71, yas: 24, mevki: 'OS' }] }],
    kondisyonDefteri: { oyuncu: { s1: { kondisyon: 100 } } },
  };
  for (let h = 0; h < 60; h++) {            
    seansYaz(lSart1, 'ben', 's1', 'mevki', k, 'STP');
    haftayiIsle(lSart1, k);
    lSart1.oynananHafta++;
  }
  const sonIlerleme = mevkiIlerlemesi(lSart1, 's1', 'STP');
  bak('ŞART · sınırsız çalışmada bile ilerleme TAVANI AŞMAZ', true, sonIlerleme <= 1,
    '60 hafta sonra: ' + sonIlerleme);
  bak('ŞART · ceza tamamen kalkmasın — tavan birin ALTINDA', true, sonIlerleme < 1,
    'kullanıcının kararı: doğal mevki hep bir anlam taşısın. Tavan: ' + sonIlerleme);

   
   
   
  const lSart2 = {
    sezon: '2026-27', oynananHafta: 0,
    takimlar: [{ id: 'ben', kadro: [
      { id: 'g1', ad: 'Genç', reyting: 62, potansiyel: 67, yas: 20, mevki: 'OS' }] }],
    kondisyonDefteri: { oyuncu: { g1: { kondisyon: 100 } } },
  };
  for (let h = 0; h < 14; h++) {
    seansYaz(lSart2, 'ben', 'g1', 'gelisim', k);
    haftayiIsle(lSart2, k);
    lSart2.oynananHafta++;
  }
  const sezonKazanci = Math.round((lSart2.takimlar[0].kadro[0].reyting - 62) * 100) / 100;
  bak('ŞART · bir sezon çalışan genç oyuncu GELİŞİR', true, sezonKazanci > 0,
    'sezon kazancı: +' + sezonKazanci);
  bak('ŞART · gelişim ABARTILI değil (sezonda < 5 reyting)', true, sezonKazanci < 5,
    'kullanıcı +1,4 görüp onayladı; 5 üstü dengeyi bozar. Ölçülen: +' + sezonKazanci);

   
   
   
  const yaslar = [20, 28, 34, 40];
  const bosaGidenler = [];
  for (const yas of yaslar) {
    const l = {
      sezon: '2026-27', oynananHafta: 0,
      takimlar: [{ id: 'ben', kadro: [
        { id: 'y', ad: 'Y' + yas, reyting: 67, potansiyel: 69, yas, mevki: 'OS' }] }],
      kondisyonDefteri: { oyuncu: { y: { kondisyon: 100 } } },
    };
    for (let h = 0; h < 14; h++) {
      seansYaz(l, 'ben', 'y', 'gelisim', k); haftayiIsle(l, k); l.oynananHafta++;
    }
    const oY = l.takimlar[0].kadro[0];
    const ulasilan = Number.isFinite(Number(oY.reytingHam))
      ? Number(oY.reytingHam) : Number(oY.reyting);
    if (ulasilan <= 67) bosaGidenler.push(yas);
  }
  bak('ŞART · hiçbir yaşta çalışma BOŞA GİTMEZ', 0, bosaGidenler.length,
    'kusur 20: 40 yaşında 14 hafta çalışıp 0 kazanıyordu. Boşa giden yaşlar: '
    + (bosaGidenler.join(', ') || 'yok'));

   
   
  const kos = () => {
    const l = {
      sezon: '2026-27', oynananHafta: 5,
      takimlar: [{ id: 'ben', kadro: [
        { id: 't1', ad: 'T', reyting: 70, potansiyel: 80, yas: 22, mevki: 'OS' }] }],
      kondisyonDefteri: { oyuncu: { t1: { kondisyon: 88 } } },
    };
    seansYaz(l, 'ben', 't1', 'gelisim', k);
    haftayiIsle(l, k);
    return l.takimlar[0].kadro[0].reyting;
  };
  bak('ŞART · tohumlu — çok kişili oyun için', kos(), kos(),
    'aynı girdi, iki ayrı koşum');


  


   
  const eskiKayit = {
    sezon: '2026-27', oynananHafta: 2,
    takimlar: [{ id: 'ben', kadro: [
      { id: 'e1', ad: 'E', reyting: 70, potansiyel: 80, yas: 24, mevki: 'OS' }] }],
    kondisyonDefteri: { oyuncu: { e1: { kondisyon: 90 } } },
    antrenmanDefteri: { seanslar: {} },       
  };
  const eskiOnce = JSON.stringify(eskiKayit);
  defteriHazirla(eskiKayit);
  kullanilanSeans(eskiKayit, 'ben');
  antrenmanDokumu(eskiKayit, 'ben', k);
  bak('kusur21 · EKSİK defterde bile okuma yolu YAZMAZ',
    eskiOnce.length, JSON.stringify(eskiKayit).length,
    'eski kayıtta salt okuma çağrıları defteri büyütüyordu');

   
  const lIade = {
    sezon: '2026-27', oynananHafta: 2,
    takimlar: [{ id: 'ben', kadro: [
      { id: 'i1', ad: 'I', reyting: 70, potansiyel: 80, yas: 24, mevki: 'OS' }] }],
    kondisyonDefteri: { oyuncu: { i1: { kondisyon: 100 } } },
  };
  for (let i = 0; i < 10; i++) {
    seansYaz(lIade, 'ben', 'i1', 'gelisim', k);
    seansSil(lIade, 'ben', 'i1', k);
  }
  bak('kusur22 · 10 kez yaz-sil kondisyonu TÜKETMEZ', 100,
    lIade.kondisyonDefteri.oyuncu.i1.kondisyon,
    'düzeltmeden önce 100 → 40 düşüyordu');

   
  const lTaban = {
    sezon: '2026-27', oynananHafta: 2,
    takimlar: [{ id: 'ben', kadro: [
      { id: 't1', ad: 'T', reyting: 70, potansiyel: 80, yas: 24, mevki: 'OS' }] }],
    kondisyonDefteri: { oyuncu: { t1: { kondisyon: 3 } } },    
  };
  seansYaz(lTaban, 'ben', 't1', 'gelisim', k);
  seansSil(lTaban, 'ben', 't1', k);
  bak('kusur22b · tabandaki oyuncuda iade TAM, fazla DEĞİL', 3,
    lTaban.kondisyonDefteri.oyuncu.t1.kondisyon,
    '3 → 0 düştü, 3 iade edilmeli; sabit +6 olsaydı 6 olurdu');

  

  const lSaha = {
    sezon: '2026-27', oynananHafta: 1,
    takimlar: [{ id: 'ben', ad: 'Saha', kadro: [
      { id: 'sh1', ad: 'Saha Oyuncusu', mevki: 'OS', yas: 22,
        reyting: 70, hucum: 60, orta: 65, defans: 55, kaleci: 9, hiz: 70,
        potansiyel: 85, deger: 5 },
    ] }],
  };
  const oSaha = lSaha.takimlar[0].kadro[0];
  const kSaha = { gelisim: { acik: true } };
  const rSaha = antrenmanKazanciniIsle(lSaha, oSaha, 74, kSaha);
  bak('antrenman sahaya cikiyor · hucum da buyur', [true, 64],
      [rSaha.islendi, oSaha.hucum],
      'reyting 70->74 ise hucum 60->64 olmali; motor hucumu okuyor, reytingi DEGIL');
  bak('antrenman sahaya cikiyor · defans da buyur', 59, oSaha.defans,
      '55 + 4 = 59');
  bak('antrenman sahaya cikiyor · saha oyuncusunun kaleciligi SABIT', 9,
      oSaha.kaleci, 'kaleci yalniz KL mevkisinde hareket eder');

   
  const kSaha2 = lSaha.gelisimDefteri.oyuncular.sh1, ilkAnt = kSaha2.antrenmanSezon; antrenmanKazanciniIsle(lSaha, oSaha, 75.25, kSaha); const ikiAnt = kSaha2.antrenmanSezon; antrenmanKazanciniIsle(lSaha, oSaha, 74, kSaha);
  bak('G2-1 antrenman kazanci defterde birikir', [4, 5.25, 4], [ilkAnt, ikiAnt, kSaha2.antrenmanSezon], 'geri alinan da dusulur; taban + satirlar + antrenman = reytingHam');
  

  const yenile = giydir(lSaha.takimlar[0].kadro, lSaha, kSaha);
  bak('antrenman kazanci sayfa yenilemesinde YASIYOR', [74, 64, 59],
      [oSaha.reyting, oSaha.hucum, oSaha.defans],
      'giydir() sonrasi ayni kalmali; eskiden 70/60/55e donuyordu · '
      + 'giydirilen ' + yenile.giydirilen);

  return {
    satirlar,
    gecen: satirlar.filter(x => x.gecti).length,
    toplam: satirlar.length,
  };
}



export function sezonuSifirla(lig) {
  if (!lig || !lig.antrenmanDefteri) {
    return { silinenSeans: 0, kalanMevki: 0, kalanBirikim: 0 };
  }
  const d = lig.antrenmanDefteri;
  let silinen = 0;
  for (const t in (d.seanslar || {})) {
    silinen += (d.seanslar[t] || []).length;
  }
  d.seanslar = {};
  d.hafta = 0;
  d.sonRapor = null;    
  return {
    silinenSeans: silinen,
    kalanMevki: Object.keys(d.mevki || {}).length,
    kalanBirikim: Object.keys(d.birikim || {}).length,
  };
}
