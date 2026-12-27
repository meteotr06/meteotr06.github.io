

import * as M from './motor.js?v=166540622014970';
import { DISK } from './yayin.js?v=166540622014970';
import { kariyerPaketi } from './kariyer-paket.js?v=166540622014970';  
import { kapiBayat } from './kayit-kapisi9.js?v=166540622014970';
import { duzDurumMetni } from '../js/kayit-oku.js?v=166540622014970';

const DURUM = 'dl7-durum-v1', EN_SIK = 60000, BAKIS = 15000;
let sonGiden = null, sonZaman = 0, gidiyor = false, hata = 0;

export async function diskYedekAl(zorla = false) {
  if (!DISK || gidiyor || !M.S?.takimKuruldu || M.UI?.yazma || kapiBayat()) return false;
  let d; try { d = localStorage.getItem(DURUM); } catch { return false; }
  if (!d || d === sonGiden) return false;
  if (!zorla && Date.now() - sonZaman < EN_SIK) return false;
  gidiyor = true;
  try {
    const dolu = globalThis.DL_BEKCI?.durum().depoDolu, p = kariyerPaketi(dolu ? M.kayitMetni?.() : undefined);  
    if (!dolu && p.anahtar[DURUM] !== duzDurumMetni(d)) return false;  
    const r = await fetch('/__yedek', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(p), cache: 'no-store' });
    if (!r.ok) { hata++; sonZaman = Date.now(); if (r.status >= 400 && r.status < 500) sonGiden = d;   return false; }
    sonGiden = d; sonZaman = Date.now(); hata = 0; return true;
  } catch { hata++; sonZaman = Date.now(); return false; } finally { gidiyor = false; }
}

if (DISK) {
  setTimeout(() => diskYedekAl(true), 5000);
  setInterval(() => diskYedekAl(false), BAKIS);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') diskYedekAl(true); });
}
window.DL_DISK = { acik: DISK, al: diskYedekAl, durum: () => ({ sonZaman, hata }) };
