

import { sutYolu } from '../../js/sut-yolu.js?v=216523512479917';
const TER = 'dl9-gol-an', V = new URL(import.meta.url).search; let kap = null, cer = null, hal = 'yok', agir = false, bekci = 0, SIRA = [];
const oku = () => { try { return localStorage.getItem(TER); } catch { return null; } };
 
const AGR = 'dl9-gol-agir', agirNot = () => { try { return localStorage.getItem(AGR) === '1'; } catch { return false; } };
const gucYeter = () => { if (agirNot()) return false; if (navigator.brave) return true; const b = navigator.deviceMemory, c = navigator.hardwareConcurrency || 0; return c >= 8 && (b === undefined || b >= 8); };
export const guclu = () => matchMedia('(pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches && gucYeter();
export const golAnAcik = () => { const v = oku(); return v === '1' || (v !== '0' && guclu()); };
export const golAnSec = (a) => { try { localStorage.setItem(TER, a ? '1' : '0'); } catch {   } if (!a) golAnBit(); };
export const uyar = (o) => !!o && o.tip === 'gol' && !o.kk && !o.kafa && (!!o.pen || o.cins === 'acik' || o.cins === 'kontra' || (o.cins === 'serbest' && !!o.asistId));  
export const uyarKurtaris = (o) => !!o && o.tip === 'kurtaris' && !o.kafa && (o.cins === 'acik' || o.cins === 'kontra');
export const uyarAut = (o) => !!o && o.tip === 'disari' && !o.kafa && (o.cins === 'acik' || o.cins === 'kontra');
 
const TERA = 'dl9-gol-atak';
export const golAtakAcik = () => { let v = null; try { v = localStorage.getItem(TERA); } catch {   } return v === '1' || (v !== '0' && guclu()); };
export const golAtakSec = (a) => { try { localStorage.setItem(TERA, a ? '1' : '0'); } catch {   } };
export const uyarAtak = (o) => !!o && o.tip === 'gol' && !o.kk && !o.kafa && !o.pen && !!o.asistId && (o.cins === 'acik' || o.cins === 'kontra');

 
export function golAnHedef(o) {
  const sag = o.s === 0, q = sutYolu({ sn: o.sn, x: o.x, y: o.y, vucut: o.kafa ? 'kafa' : null, sonuc: { kurtaris: 'kurtaris', disari: 'auta' }[o.tip] || 'gol' }, sag), gx = sag ? 105 : 0, dx = Math.max(.6, Math.abs(gx - o.x)), uz = Math.abs(q.x - o.x), pay = Math.min(1, dx / Math.max(dx, uz)), Y = o.y + (q.y - o.y) * pay, u = (1.3 - Math.sqrt(1.69 - 1.2 * pay)) / .6, z = pay < 1 ? q.z0 + (q.z - q.z0) * u + 4.905 * q.T * q.T * u * (1 - u) : q.z;
  return { x: +(sag ? Y - 34 : 34 - Y).toFixed(2), y: +z.toFixed(2) };
}
 
export const EN_COK = 3, ESIK = .16;
export function golAnSec3(L, { esik = ESIK, enCok = EN_COK, olur = null } = {}) {
  const A = L.filter((o) => (uyarKurtaris(o) || uyarAut(o)) && o.xg >= esik && o.id && typeof o.x === 'number' && !L.some((q) => q !== o && q.yr === o.yr && q.xg !== undefined && q.sn > o.sn && q.sn - o.sn < 10)).sort((a, b) => b.xg - a.xg || a.t - b.t), S = [];
  for (const o of A) { if (S.length >= enCok) break; if (S.some((q) => Math.abs(q.t - o.t) < 4)) continue; if (olur && !olur(o)) continue; S.push(o); } return new Set(S);
}
 
const gonder = () => { try { if (hal === 'hazir' && SIRA.length) cer.contentWindow.sirada(SIRA); } catch (h) { console.warn('gol sahnesi:', h); } };
export const golAnSira = (L) => { SIRA = L; gonder(); };
export const golAnHal = () => hal;
 
export function golAnKur(al) {
  golAnBit(); if (agir || !golAnAcik()) return; const x = al(0); hal = 'kuruluyor';
  kap = document.createElement('div'); kap.className = 'gol-an'; kap.setAttribute('aria-hidden', 'true'); kap.style.cssText = 'position:fixed;inset:0;z-index:69;background:#000;opacity:0;pointer-events:none;transition:opacity .16s linear';
  cer = document.createElement('iframe'); cer.title = 'Gol sahnesi'; cer.tabIndex = -1; cer.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;pointer-events:none';
  const buCer = cer; cer.golAn = { ...x, haber: (m) => { if (cer !== buCer) return; if (m.hata) { console.warn('gol sahnesi:', m.hata); if (hal !== 'hazir') golAnBit(); } else if (m.hazir) { hal = 'hazir'; clearTimeout(bekci); gonder(); } } };
  cer.src = new URL('./gol-an/index.html' + V, import.meta.url).href; kap.appendChild(cer); document.body.appendChild(kap); bekci = setTimeout(() => { if (hal !== 'hazir') golAnBit(); }, 45000);
}
export function golAnBit() { SIRA = []; clearTimeout(bekci); if (kap) kap.remove(); kap = cer = null; hal = 'yok'; }
 
export async function golAnOynat(gec, kisi) {
  if (hal !== 'hazir' || document.hidden) return false; const k = kap, w = cer.contentWindow; if (!w || !w.oyna) return false; try { if (w.olur && !(await w.olur(kisi))) return false; } catch (h) { console.warn('gol sahnesi:', h); return false; } if (k !== kap || hal !== 'hazir' || document.hidden || (gec && gec())) return false;  
  k.style.opacity = '1'; k.style.pointerEvents = 'auto'; let gecti = false, gizli = false; const dokun = () => { gecti = true; }; k.addEventListener('click', dokun); const nob = setInterval(() => { if (gecti || (gec && gec()) || document.hidden) { if (document.hidden) gizli = true; w.dur(); } }, 60), gz = () => { if (document.hidden) { gizli = true; w.dur(); } }, son = setTimeout(() => w.dur(), 15000);
  document.addEventListener('visibilitychange', gz); let r = null, asili = false, em = 0; try { r = await Promise.race([w.oyna(kisi), new Promise((ok) => { em = setTimeout(() => { asili = true; ok(null); }, 16500); })]); } catch (h) { asili = true; console.warn('gol sahnesi:', h); } clearTimeout(em); document.removeEventListener('visibilitychange', gz); clearInterval(nob); clearTimeout(son); k.removeEventListener('click', dokun); k.style.opacity = '0'; k.style.pointerEvents = 'none';
  if (asili && !gizli) setTimeout(golAnBit, 200); if (r && !gecti && !gizli && r.ms > 1200 && r.kare / (r.ms / 1000) < 18) { agir = true; try { localStorage.setItem(AGR, '1'); } catch {   } setTimeout(golAnBit, 200); }   window.__golAn = r; return !!r;
}
