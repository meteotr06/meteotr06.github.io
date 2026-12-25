

import { KAYIT, S } from './motor.js?v=95791071350724';

const DURUM = 'dl7-durum-v1';
export const DIS = new Set(['dl7-lig-bozuk', 'dl7-durum-bozuk', 'dl7-lig-ozgun-yedek', 'dl7-giris', 'dl7-yeni']), DOSYA_SURUM = 1;
export function kariyerPaketi() {  
  const anahtar = {};
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('dl7-') && !DIS.has(k)) anahtar[k] = localStorage.getItem(k); }
  if (!anahtar[KAYIT] || !anahtar[DURUM]) throw new Error('kayıt yok');
  return { oyun: 'dunya-ligi', surum: DOSYA_SURUM, z: Date.now(), ad: S.takim.ad, sezon: S.sezon, hafta: S.hafta, anahtar };
}
