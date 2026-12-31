

import { atakCikar, parcaCikar, sakatCikar } from './baglayici.js?v=27256664412702';
import { akisKur } from './akis12.js?v=27256664412702';
import { akis90 } from './akis90.js?v=27256664412702';
let IZ = null;  
 
const ikinciYari = (m) => ({ ...m, olaylar: m.olaylar.filter((e) => e.yari === 2 || e.tur === 'degisiklik' || e.tur === 'kirmizi').map((e) => (e.yari === 1 ? { ...e, sn: .1 } : e)) });
export async function akisHesapla({ m, sure, hareket, hz = 4, iz = null, bas = null, enSn = 0, anahtar = null }) {
  const a = performance.now(); if (enSn) { if (!IZ || IZ.k !== anahtar) IZ = { k: anahtar, z: (await import(hareket)).hareketKur(m, { hz }) }; const b = performance.now(), A = akis90(m, { atak: (i, o) => atakCikar(m, IZ.z, i, o), pas: (i, o) => parcaCikar(m, IZ.z, i, o) }, { bas, enSn }); return { parca: A.parca, toplam: A.toplam, son: A.son, uc: A.uc, ms: [Math.round(b - a), Math.round(performance.now() - b)] }; }
  const Z = iz || (await import(hareket)).hareketKur(bas && bas.yari === 2 ? ikinciYari(m) : m, { hz }), b = performance.now();
  const A = akisKur(m, (i) => atakCikar(m, Z, i), { sure, bas, parca: (i) => parcaCikar(m, Z, i), sakat: (i) => sakatCikar(m, Z, i) });
  return { parca: A.parca, toplam: A.toplam, son: A.son, ms: [Math.round(b - a), Math.round(performance.now() - b)] };
}
if (typeof self !== 'undefined' && typeof document === 'undefined') self.onmessage = async (e) => { const { no, ...g } = e.data; try { self.postMessage({ no, ...(await akisHesapla(g)) }); } catch (x) { self.postMessage({ no, hata: String((x && x.message) || x) }); } };
