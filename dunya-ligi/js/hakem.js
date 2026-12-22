/* HAKEM KIMLIGI (K-G2, kullanici karari 25 Kas 2026; KAPALI baslar: simulasyon.hakemKimligi). Adsiz: titiz / dengeli / sakin.
   Hakemler gercekten farkli (log SS 0,10-0,20 turetme, 171 hakem, G-025); takim kayirma YOK. Carpanlarin ortalamasi 1: lig kart ortalamasi degismez.
   Tohumlu: ayni mac hep ayni hakem; mac zarini degistirmez (kapaliyken skorlar birebir ayni). */
import { uretec, tohumla } from './simulasyon.js?v=1797972897';

export const HAKEM_TIPLERI = [['titiz', 0.25, 1.2], ['dengeli', 0.5, 1], ['sakin', 0.25, 0.8]];
export const hakemAcikMi = kurallar => !!((kurallar || {}).simulasyon || {}).hakemKimligi;
/** @returns {{tip:string, kat:number}} */
export function hakemSec(sezon, hafta, ev, dep) {
  let r = uretec(tohumla('hakem|' + [sezon, hafta, ev, dep].join('|')))();
  for (const [tip, pay, kat] of HAKEM_TIPLERI) { if (r < pay) return { tip, kat }; r -= pay; }
  return { tip: 'dengeli', kat: 1 };
}
/** Kart orani bu macin hakemiyle carpilmis kural KOPYASI (asil kural degismez). */
export function hakemliKural(kurallar, h) {
  const s = (kurallar || {}).simulasyon || {}; return Object.assign({}, kurallar, { simulasyon: Object.assign({}, s, { kartOrani: (Number.isFinite(Number(s.kartOrani)) ? Number(s.kartOrani) : 2.2) * h.kat }) });
}
