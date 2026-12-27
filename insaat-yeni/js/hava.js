import { HAVA, HSIRA, HAFIF } from '../veri/hava.js';
import { OLAY } from '../veri/olay.js';
import { olaylar, ILK } from './olay.js';
export const HAVALAR = Object.keys(HAVA);
export function havaSec(tohum) { const n = Math.max(0, (tohum ?? ILK) - ILK); let k = 0, c = 0; for (let i = 0; i < n; i++) olaylar(ILK + i).includes('camur') ? c++ : k++; return olaylar(ILK + n).includes('camur') ? (c % 2 ? 'yagmur' : 'camur') : HSIRA[k % HSIRA.length]; }
export const havaOlay = (L, ad) => { const D = L.filter(a => a !== 'camur'); return ad === 'camur' ? ['camur', ...D] : D; };
export function havaKur(o, ad, hafif = false) {
  if (!HAVA[ad]) ad = 'gunes'; o.havaAdi = ad;   const H = HAVA[ad]; let k = H.kural;
  if (k && hafif) k = { ...k, kayma: k.kayma * HAFIF, yapisan: k.yapisan * HAFIF };
  if (k) o.islat?.(k); else o.kurut?.(); o.kaygan = (H.kayma || 0) * (hafif ? HAFIF : 1);
  return ad;
}
export const havaSoz = ad => HAVA[ad]?.soz || '';
export const havaYarin = tohum => { const a = havaSec(tohum + 1), L = havaOlay(olaylar(tohum + 1), a).map(q => OLAY[q].ad); return (['gunes', 'bulut', 'camur'].includes(a) ? L : [HAVA[a].ad + ' hava', ...L]).join(' ve '); };
