

import { uretec, tohumla } from './simulasyon.js?v=143066390915068';

export const HAKEM_TIPLERI = [['titiz', 0.25, 1.2], ['dengeli', 0.5, 1], ['sakin', 0.25, 0.8]];
export const hakemAcikMi = kurallar => !!((kurallar || {}).simulasyon || {}).hakemKimligi;
 
export function hakemSec(sezon, hafta, ev, dep) {
  let r = uretec(tohumla('hakem|' + [sezon, hafta, ev, dep].join('|')))();
  for (const [tip, pay, kat] of HAKEM_TIPLERI) { if (r < pay) return { tip, kat }; r -= pay; }
  return { tip: 'dengeli', kat: 1 };
}
 
export function hakemliKural(kurallar, h) {
  const s = (kurallar || {}).simulasyon || {}; return Object.assign({}, kurallar, { simulasyon: Object.assign({}, s, { kartOrani: (Number.isFinite(Number(s.kartOrani)) ? Number(s.kartOrani) : 2.2) * h.kat }) });
}
