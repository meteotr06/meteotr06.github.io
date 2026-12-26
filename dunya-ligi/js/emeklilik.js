

import { ilkOnbir, uretec, tohumla } from './simulasyon.js?v=143066390915068';
import { serbestAlisFiyati } from './ekonomi.js?v=143066390915068';
import { harcanabilirKasa } from './sezonprimi.js?v=143066390915068';
import { ulkeSiniri, kulupSayisi } from './ulke.js?v=143066390915068';

 
export const GENC_YAS = [20, 22, 24, 27];
 
export const HEDEF_FARK = 0;
 
export const KASA_PAYI = 0.3;

export function emeklilikAyari(kurallar) {
  const g = (kurallar && kurallar.gelisim) || {}, y = Number(g.emeklilikYasi);
  return { acik: g.acik !== false && g.emeklilikUygula !== false && (Number.isFinite(y) ? y > 0 : true), yas: Number.isFinite(y) && y > 0 ? y : 38, yedekYas: Number.isFinite(Number(g.emeklilikYedekYasi)) ? Number(g.emeklilikYedekYasi) : 35, cikis: g.ligCikisi === true };    
}



export const CIKIS_YASI = { saha: [30.5, 4.7], kaleci: [33.3, 5.1] };
function normalBirikimli(z) { const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z / 2); return z >= 0 ? (1 + y) / 2 : (1 - y) / 2; }
export function cikisOlasiligi(yas, kaleciMi) {
  const [m, s] = kaleciMi ? CIKIS_YASI.kaleci : CIKIS_YASI.saha, F = a => normalBirikimli((a - m) / s), a = Number(yas);
  if (!Number.isFinite(a)) return 0;
  const kalan = 1 - F(a); return kalan <= 1e-9 ? 1 : Math.max(0, Math.min(1, (F(a + 1) - F(a)) / kalan));
}
const cikiyorMu = o => uretec(tohumla('cikis|' + o.id + '|' + Number(o.yas)))() < cikisOlasiligi(o.yas, o.mevki === 'KL');



function ayrilacaklar(t, a) {
  const on = new Set(ilkOnbir(t.kadro || [], Math.min(11, (t.kadro || []).length)).map(o => o.id));
  return (t.kadro || []).filter(o => Number(o.yas) >= a.yas || (a.yedekYas > 0 && Number(o.yas) >= a.yedekYas && !on.has(o.id)) || (a.cikis && cikiyorMu(o)));
}
const insanMi = t => !!t && (t.id === 'ben' || !!t.kullanici);

 
export function emekliOlacaklar(lig, kurallar) {
  const a = emeklilikAyari(kurallar), l = []; if (!a.acik) return l;
  for (const t of (lig && lig.takimlar) || []) if (!insanMi(t)) for (const o of ayrilacaklar(t, a)) l.push({ takim: t.id, takimAd: t.ad, id: o.id, ad: o.ad, yas: o.yas });
  return l;
}



export function emeklilikIsle(lig, havuz, kurallar, disSahip) {
  const a = emeklilikAyari(kurallar), sonuc = { degisen: [], kalan: 0 };
  if (!a.acik || !lig || !havuz || !Array.isArray(havuz.oyuncular)) return sonuc;
  lig.emeklilikDefteri = lig.emeklilikDefteri || [];
  if (lig.emeklilikDefteri.some(x => x && x.sezon === (lig.sezon || null))) return sonuc;       
  const e = (kurallar && kurallar.ekonomi) || {}, paraVar = e.acik !== false;
  const sahipli = new Set(disSahip || []); for (const t of lig.takimlar) for (const o of t.kadro || []) sahipli.add(o.id);
  const eski = new Set(); for (const x of lig.emeklilikDefteri) for (const y of x.degisen || []) eski.add(y.giden.id);
  const bos = havuz.oyuncular.filter(o => o && !sahipli.has(o.id) && !eski.has(o.id) && !o.pasif && Number(o.yas) <= GENC_YAS[GENC_YAS.length - 1]);
  const mevki = {}; for (const o of bos) (mevki[o.mevki] = mevki[o.mevki] || []).push(o);
  const alinan = new Set();
  

  const gk = (kurallar && kurallar.gelisim) || {}, ozelKademe = Array.isArray(gk.emeklilikKademe) && gk.emeklilikKademe.length && gk.emeklilikKademe.every(Number.isFinite) ? gk.emeklilikKademe.slice().sort((x, y) => x - y) : null;
  const kademe = gk.emeklilikSecim === 'uyum' ? [GENC_YAS[GENC_YAS.length - 1]] : ozelKademe || GENC_YAS;    
  const capaAcik = ((kurallar && kurallar.gelisim) || {}).emeklilikHedefCapa === true;
  const butcesiz = ((kurallar && kurallar.gelisim) || {}).emeklilikButcesiz === true;    
  const kasaPayi = Number(((kurallar && kurallar.gelisim) || {}).emeklilikKasaPayi) > 0 ? Number(kurallar.gelisim.emeklilikKasaPayi) : KASA_PAYI;    
  const cikisBedeli = Number(((kurallar && kurallar.gelisim) || {}).emeklilikCikisBedeli) || 0;        
  for (const t of lig.takimlar) {
    if (insanMi(t) || t.donuk) continue;
    if (capaAcik && !Number.isFinite(Number(t.emeklilikCapa)) && (t.kadro || []).length) t.emeklilikCapa = t.kadro.reduce((s, x) => s + (Number(x.reyting) || 0), 0) / t.kadro.length;
    for (const o of ayrilacaklar(t, a).sort((x, y) => (Number(y.yas) - Number(x.yas)) || (String(x.id) < String(y.id) ? -1 : 1))) {
      const gelir = (cikisBedeli > 0 && paraVar && Number(o.yas) < 33 && Number(o.deger) > 0) ? cikisBedeli * Number(o.deger) : 0;
      const kadro = t.kadro.filter(x => x.id !== o.id), hedef = (capaAcik ? Number(t.emeklilikCapa) : t.kadro.reduce((s, x) => s + (Number(x.reyting) || 0), 0) / t.kadro.length) + (Number.isFinite(Number((kurallar.gelisim || {}).emeklilikHedef)) ? Number(kurallar.gelisim.emeklilikHedef) : HEDEF_FARK);
      const kasa = (paraVar && !butcesiz) ? Math.max(0, harcanabilirKasa(lig, t)) * kasaPayi + gelir : Infinity, kulupSinir = Number((kurallar.kadro || {}).enCokAyniKulupten) || 0;
      let sec = null;
      for (let i = 0; i < kademe.length && !sec; i++) {
        let enIyi = Infinity;
        for (const y of mevki[o.mevki] || []) {
          if (alinan.has(y.id) || Number(y.yas) > kademe[i] || (i > 0 && Number(y.yas) <= kademe[i - 1])) continue;
          const f = Math.abs((Number(y.reyting) || 0) - hedef); if (f > enIyi || (f === enIyi && sec && String(y.id) > String(sec.id))) continue;
          if (paraVar && serbestAlisFiyati(y, e) > kasa) continue;
          if (kulupSinir > 0 && kulupSayisi(kadro, y.kulup) >= kulupSinir) continue;    
          if (ulkeSiniri(y, kadro, kurallar)) continue;
          enIyi = f; sec = y;
        }
      }
      if (!sec) { sonuc.kalan++; continue; }    
      if (gelir) t.kasa = Math.round(((Number(t.kasa) || 0) + gelir) * 1000) / 1000;
      const bedel = paraVar ? serbestAlisFiyati(sec, e) : 0;
      if (bedel) t.kasa = Math.round(((Number(t.kasa) || 0) - bedel) * 1000) / 1000;
      alinan.add(sec.id); t.kadro = kadro.concat([sec]);
      if (Array.isArray(t.sabitOnbir)) t.sabitOnbir = t.sabitOnbir.filter(x => x && x.id !== o.id);
      sonuc.degisen.push({ takim: t.id, giden: { id: o.id, ad: o.ad, yas: o.yas, reyting: o.reyting, mevki: o.mevki }, gelen: { id: sec.id, ad: sec.ad, yas: sec.yas, reyting: sec.reyting }, bedel });
    }
  }
  lig.emeklilikDefteri = lig.emeklilikDefteri.concat([{ sezon: lig.sezon || null, degisen: sonuc.degisen, kalan: sonuc.kalan }]).slice(-20);
  return sonuc;
}
