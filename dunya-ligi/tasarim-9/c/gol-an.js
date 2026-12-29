

const TER = 'dl9-gol-an', V = new URL(import.meta.url).search; let kap = null, cer = null, hal = 'yok', agir = false, bekci = 0, SIRA = [];
const oku = () => { try { return localStorage.getItem(TER); } catch { return null; } };
export const guclu = () => matchMedia('(pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches && (navigator.deviceMemory || 0) >= 8 && (navigator.hardwareConcurrency || 0) >= 8;
export const golAnAcik = () => { const v = oku(); return v === '1' || (v !== '0' && guclu()); };
export const golAnSec = (a) => { try { localStorage.setItem(TER, a ? '1' : '0'); } catch {   } if (!a) golAnBit(); };
export const uyar = (o) => !!o && o.tip === 'gol' && !o.kk && !o.kafa && (!!o.pen || o.cins === 'acik' || o.cins === 'kontra' || (o.cins === 'serbest' && !!o.asistId));  
export const uyarKurtaris = (o) => !!o && o.tip === 'kurtaris' && !o.kafa && (o.cins === 'acik' || o.cins === 'kontra');
 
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
  k.style.opacity = '1'; k.style.pointerEvents = 'auto'; let gecti = false, gizli = false; const dokun = () => { gecti = true; }; k.addEventListener('click', dokun); const nob = setInterval(() => { if (gecti || (gec && gec()) || document.hidden) { if (document.hidden) gizli = true; w.dur(); } }, 60), gz = () => { if (document.hidden) { gizli = true; w.dur(); } }, son = setTimeout(() => w.dur(), 9000);
  document.addEventListener('visibilitychange', gz); let r = null, asili = false, em = 0; try { r = await Promise.race([w.oyna(kisi), new Promise((ok) => { em = setTimeout(() => { asili = true; ok(null); }, 10500); })]); } catch (h) { asili = true; console.warn('gol sahnesi:', h); } clearTimeout(em); document.removeEventListener('visibilitychange', gz); clearInterval(nob); clearTimeout(son); k.removeEventListener('click', dokun); k.style.opacity = '0'; k.style.pointerEvents = 'none';
  if (asili && !gizli) setTimeout(golAnBit, 200); if (r && !gecti && !gizli && r.ms > 1200 && r.kare / (r.ms / 1000) < 18) { agir = true; setTimeout(golAnBit, 200); }   window.__golAn = r; return !!r;
}
