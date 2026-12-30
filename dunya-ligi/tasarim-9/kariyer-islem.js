

import * as M from './motor.js?v=167955233660272';
import { DIS, DOSYA_SURUM, kariyerPaketi } from './kariyer-paket.js?v=167955233660272';
import { duzDurumMetni, duzLigMetni } from '../js/kayit-oku.js?v=167955233660272';
const { KAYIT, HAFTA_SAYI } = M, DURUM = 'dl7-durum-v1', iki = n => String(n).padStart(2, '0');
export const depo = (kip, f) => new Promise((ok, no) => { const a = indexedDB.open('dl7', 1); a.onupgradeneeded = () => a.result.createObjectStore('kariyer'); a.onerror = () => no(a.error); a.onsuccess = () => { const t = a.result.transaction('kariyer', kip), r = f(t.objectStore('kariyer')); t.oncomplete = () => { a.result.close(); ok(r.result); }; t.onerror = t.onabort = () => { a.result.close(); no(t.error); }; }; });
const depoda = () => ({ lig: duzLigMetni(localStorage.getItem(KAYIT)), durum: duzDurumMetni(localStorage.getItem(DURUM)) });
const simdiki = () => ({ ...(M.kayitMetni?.() || depoda()), ad: M.S.takim.ad, hafta: M.S.hafta, sezon: M.S.sezon, z: Date.now() });   
const oncekiGeri = o => depo('readwrite', d => (o ? d.put(o, 'onceki') : d.delete('onceki'))).catch(e => console.error('önceki kariyer:', e));
 


function yerineYaz(lig, durum, oburleri = {}) {
  const B = globalThis.DL_BEKCI, once = Object.fromEntries(Object.keys(oburleri).map(k => [k, localStorage.getItem(k)])), geri = () => { for (const [k, v] of Object.entries(once)) try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch {   } };
  if (B) B.kati = true;
  try { for (const [k, v] of Object.entries(oburleri)) localStorage.setItem(k, v); localStorage.setItem(KAYIT, lig); localStorage.setItem(DURUM, durum); }
  catch (e) { geri(); throw e; } finally { if (B) B.kati = false; }
}
export const kariyerVar = () => !!M.S.takimKuruldu && M.kayitUyari !== 'kilit';
export const haftaAd = h => (h > HAFTA_SAYI ? 'sezon sonu kupası' : `${h}. hafta`);
export const oncekiBilgi = () => depo('readonly', s => s.get('onceki')).then(o => (o && o.lig ? o : null)).catch(() => null);
const ascii = t => String(t ?? '').replace(/[çÇğĞıİöÖşŞüÜ]/g, c => ({ ç: 'c', Ç: 'C', ğ: 'g', Ğ: 'G', ı: 'i', İ: 'I', ö: 'o', Ö: 'O', ş: 's', Ş: 'S', ü: 'u', Ü: 'U' })[c]).replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase() || 'kariyer';
export function kariyerDosyasi() { M.kaydet(); return kariyerPaketi(M.kayitMetni?.()); }
 
export function indir() {
  const d = kariyerDosyasi(), t = new Date(d.z), ad = `dunya-ligi-${ascii(d.ad)}-${String(d.sezon).replace(/[^0-9-]/g, '')}-h${d.hafta}-${t.getFullYear()}${iki(t.getMonth() + 1)}${iki(t.getDate())}-${iki(t.getHours())}${iki(t.getMinutes())}.json`;
  const u = URL.createObjectURL(new Blob([JSON.stringify(d)], { type: 'application/json' })), a = document.createElement('a');
  a.href = u; a.download = ad; a.hidden = true; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); return ad;
}
export function kariyerDogrula(d) {
  if (!d || typeof d !== 'object' || d.oyun !== 'dunya-ligi' || !d.anahtar || typeof d.anahtar !== 'object') throw new Error('Bu bir Dünya Ligi kariyer dosyası değil.');
  if (!(d.surum >= 1)) throw new Error('Dosyanın sürümü okunamadı.');
  if (d.surum > DOSYA_SURUM) throw new Error('Dosya oyunun daha yeni bir sürümünden. Önce oyunu güncelle.');
  const A = {}; for (const [k, v] of Object.entries(d.anahtar)) if (/^dl7-[a-z0-9-]+$/.test(k) && !DIS.has(k) && typeof v === 'string') A[k] = v;
  let l, u; try { l = JSON.parse(A[KAYIT]); u = JSON.parse(A[DURUM]); } catch { throw new Error('Dosyadaki kariyer eksik ya da bozuk.'); }
  if (!(l && Array.isArray(l.takimlar) && l.takimlar[0]?.id === 'ben' && l.fikstur?.length)) throw new Error('Dosyadaki lig eksik.');    
  if (!u || u.no !== l.kurulus) throw new Error('Dosyadaki lig ile kariyer durumu birbirini tutmuyor.');
  return A;
}
 
export const dosyaSec = () => new Promise((coz, at) => {
  const g = document.createElement('input'); g.type = 'file'; g.accept = '.json,application/json'; g.hidden = true; document.body.append(g);
  g.addEventListener('cancel', () => { g.remove(); coz(null); });
  g.addEventListener('change', async () => {
    const f = g.files?.[0]; g.remove(); if (!f) { coz(null); return; }
    try { if (f.size > 25e6) throw new Error('Dosya bir kariyer dosyası için fazla büyük.'); const d = JSON.parse(await f.text()); coz({ d, A: kariyerDogrula(d) }); }
    catch (e) { at(e instanceof SyntaxError ? new Error('Dosya okunamadı; bir kariyer dosyası değil.') : e); }
  });
  g.click();
});
const hata = (kod, e) => Object.assign(new Error(kod), { kod, asil: e });
 
export async function yukle(A) {
  let o, saklandi = false;
  if (kariyerVar()) try { o = await depo('readonly', d => d.get('onceki')); M.kaydet(); const s = simdiki(); if (s.lig && s.durum) { await depo('readwrite', d => d.put(s, 'onceki')); saklandi = true; } } catch (e) { throw hata('sakla', e); }
  const { [KAYIT]: lig, [DURUM]: durum, ...oburleri } = A;
  try { yerineYaz(lig, durum, oburleri); } catch (e) { if (saklandi) await oncekiGeri(o); throw hata('yer', e); }
  localStorage.removeItem('dl7-yeni');
}
export async function yeniKariyer() {
  if (M.kayitUyari === 'kilit') throw hata('sakla');
  const o = await depo('readonly', d => d.get('onceki')); M.kaydet(); const s = simdiki(); if (!s.lig || !s.durum) throw hata('sakla'); await depo('readwrite', d => d.put(s, 'onceki'));
  const { nolar, ...t } = M.S.takim; try { localStorage.setItem('dl7-yeni', JSON.stringify(t)); } catch (e) { await oncekiGeri(o); throw hata('yer', e); } localStorage.removeItem(KAYIT); localStorage.removeItem(DURUM); globalThis.DL_BEKCI?.durak(); localStorage.removeItem('dl7-ipucu');
}
 
export async function oncekine() {
  const o = await depo('readonly', s => s.get('onceki')); if (!o?.lig) throw hata('yok'); const var_ = kariyerVar(); if (var_) M.kaydet(); const s = simdiki();
  if (var_) { if (!s.lig || !s.durum) throw hata('sakla'); await depo('readwrite', d => d.put(s, 'onceki')); }
  try { yerineYaz(o.lig, o.durum); } catch (e) { await depo('readwrite', d => d.put(o, 'onceki')); throw hata('yer', e); }
  if (!var_) await depo('readwrite', d => d.delete('onceki')); localStorage.removeItem('dl7-yeni');
}
