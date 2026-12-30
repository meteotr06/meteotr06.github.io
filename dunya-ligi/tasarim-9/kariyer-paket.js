

import { KAYIT, S } from './motor.js?v=271295938438500';
import { duzDurumMetni, duzLigMetni } from '../js/kayit-oku.js?v=271295938438500';  

const DURUM = 'dl7-durum-v1';
export const DIS = new Set(['dl7-lig-bozuk', 'dl7-durum-bozuk', 'dl7-lig-ozgun-yedek', 'dl7-giris', 'dl7-yeni']), DOSYA_SURUM = 1;
export function kariyerPaketi(metin) {   
  const anahtar = {};
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('dl7-') && !DIS.has(k)) anahtar[k] = localStorage.getItem(k); }
  if (metin) { anahtar[KAYIT] = metin.lig; anahtar[DURUM] = metin.durum; } else { anahtar[KAYIT] = duzLigMetni(anahtar[KAYIT]); anahtar[DURUM] = duzDurumMetni(anahtar[DURUM]); }
  if (!anahtar[KAYIT] || !anahtar[DURUM]) throw new Error('kayıt yok');
  const l = JSON.parse(anahtar[KAYIT]), u = JSON.parse(anahtar[DURUM]);   
  return { oyun: 'dunya-ligi', surum: DOSYA_SURUM, z: Date.now(), ad: u.takim?.ad || S.takim.ad, sezon: l.sezon, hafta: u.hafta, anahtar };
}
