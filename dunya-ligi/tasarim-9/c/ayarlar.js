

import { golAnAcik, golAnSec, golAtakAcik, golAtakSec } from './gol-an.js?v=233207707890016';
import { yeniSecili as tamMacAcik, yeniSec as tamMacSec } from './mac-yeni.js?v=233207707890016';
import * as SES from '../ses.js?v=233207707890016';
import { YAYIN } from '../yayin.js?v=233207707890016';

const AD = 'dl7-ayar', VARS = { yazi: 1, hareket: 0, para: 'yazi' };
const oku = () => { try { const x = JSON.parse(localStorage.getItem(AD)) || {}; return { yazi: [1, 2, 3].includes(x.yazi) ? x.yazi : 1, hareket: x.hareket ? 1 : 0, para: x.para === 'rakam' ? 'rakam' : 'yazi', ...(x.sure > 0 ? { sure: Number(x.sure) } : {}) }; } catch { return { ...VARS }; } };
let A = oku();
const kok = document.documentElement;
const uygula = () => { kok.dataset.yazi = String(A.yazi); kok.dataset.para = A.para; if (A.hareket) kok.dataset.hareket = 'az'; else delete kok.dataset.hareket; };
uygula();
{ const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'c/ayarlar.css'; document.head.append(l); }

 
const asil = window.matchMedia ? window.matchMedia.bind(window) : null, dinleyen = new Set();
if (asil) window.matchMedia = (q) => {
  const m = asil(q); if (!/prefers-reduced-motion:\s*reduce/.test(q)) return m;
  return { media: m.media, get matches() { return !!(A.hareket || m.matches); }, onchange: null,
    addEventListener(t, f) { dinleyen.add(f); m.addEventListener(t, f); }, removeEventListener(t, f) { dinleyen.delete(f); m.removeEventListener(t, f); }, addListener(f) { this.addEventListener('change', f); }, removeListener(f) { this.removeEventListener('change', f); }, dispatchEvent: () => false };
};

 
export const paraRakam = () => A.para === 'rakam';

const yaz = (x) => { A = { ...A, ...x }; try { localStorage.setItem(AD, JSON.stringify(A)); } catch { return false; } uygula(); return true; };
const DUZEY = [['0', 'Kapalı', 0], ['1', 'Kısık', .4], ['2', 'Orta', 1], ['3', 'Yüksek', 1.7]];
const duzeyVar = () => typeof SES.sesDuzeyiYaz === 'function';
const sesOku = () => { if (!SES.sesAcik()) return '0'; if (!duzeyVar()) return '2'; const v = SES.sesDuzeyi(); return DUZEY.slice(1).sort((a, b) => Math.abs(a[2] - v) - Math.abs(b[2] - v))[0][0]; };
const sesYaz = (k) => { const ac = k !== '0'; if (ac && duzeyVar()) SES.sesDuzeyiYaz(DUZEY[+k][2]); if (SES.sesAcik() !== ac) SES.sesDegis(); if (ac) SES.duduk(1); };
const ipucuAcik = () => { try { return Array.isArray(JSON.parse(localStorage.getItem('dl7-ipucu'))); } catch { return false; } };

export function kur(M, C) {
  let kutu = null, kirli = false, logoSay = 0, fotoSay = 0, logoYazi = '';
  const logoDosyasi = () => { const g = document.createElement('input'); g.type = 'file'; g.multiple = true; g.hidden = true; g.id = 'ay-logo-dosya'; document.getElementById('ay-logo-dosya')?.remove(); document.body.append(g);
    g.onchange = () => { const L = [...g.files]; g.remove(); logoYukle(L); }; g.click(); };
  const logoYukle = async (L) => { if (!L.length || !LP) return; logoYazi = 'Yükleniyor'; if (kutu) ciz(); else C.bildir('Fotoğraf dosyası', 'Yükleniyor.'); try { for (const d of L) await LP.paketYaz(d); M.kaydet(); location.reload(); } catch (h) { logoYazi = h && h.message === 'Failed to fetch' ? 'Dosya okunamadı.' : (h && h.message) || 'Dosya okunamadı.'; if (kutu) ciz(); else ac(); } };
   
  if (YAYIN) { const dosyaMi = (e) => LP && e.dataTransfer && [...e.dataTransfer.types].includes('Files'); addEventListener('dragover', (e) => { if (dosyaMi(e)) e.preventDefault(); }); addEventListener('drop', (e) => { if (dosyaMi(e)) { e.preventDefault(); logoYukle([...e.dataTransfer.files]); } }); }
  let LP = null; if (YAYIN) import('./logo-paketi.js?v=233207707890016').then(async (x) => { LP = x; const p = await x.paketOku(); logoSay = p ? p.nLogo : 0; fotoSay = p ? p.nFoto : 0; });
  C.paraRakam = paraRakam;
   
  if (M.MAC_SURE.includes(A.sure)) M.S.macSure = A.sure; else if (M.MAC_SURE.includes(M.S.macSure)) yaz({ sure: M.S.macSure });
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-sure]'), d = b && Number(b.dataset.sure); if (d && M.MAC_SURE.includes(d)) yaz({ sure: d }); });
  const kapat = () => { const e = kutu; if (!e) return; kutu = null; e.classList.remove('acik'); setTimeout(() => e.remove(), 260); if (kirli) { kirli = false; setTimeout(() => dispatchEvent(new Event('hashchange')), 270); } };  
  const dilim = (ad, kod, L, se) => `<div class="ay-kalem"><span class="ay-ad" id="ay-${kod}">${ad}</span><div class="lg-sec" role="group" aria-labelledby="ay-${kod}">${L.map(([k, x]) => `<button type="button" data-ay="${kod}" data-v="${k}" aria-pressed="${String(k) === String(se)}">${x}</button>`).join('')}</div></div>`;
  const anahtar = (ad, kod, acik, alt) => `<button class="dg-oto ay-kalem" type="button" role="switch" data-ay="${kod}" aria-checked="${acik}"><span><b>${ad}</b>${alt ? `<small>${alt}</small>` : ''}</span><i aria-hidden="true"></i></button>`;
  function ciz() {
     
    const grup = (ad, ic) => `<section class="ay-grup"><h3>${ad}</h3>${ic}</section>`, git = (kod, ad, alt, ek = '') => `<button class="satir dokunur" type="button" ${kod}><span class="satir-orta"><span class="satir-ad">${ad}</span>${alt ? `<span class="satir-alt e13"${ek}>${alt}</span>` : ''}</span><span class="ok-k">${C.simge.ileri}</span></button>`;
    kutu.querySelector('.ay-ic').innerHTML = `<div class="cizgili ay-git">${YAYIN ? git('data-ay="logo"', 'Gerçek logo ve fotoğraflar', logoYazi || (logoSay ? `${logoSay.toLocaleString('tr-TR')} logo${fotoSay ? `, ${fotoSay.toLocaleString('tr-TR')} fotoğraf` : ''} yüklü` : 'Dosyanı seç, yalnız bu cihazda durur'), ' id="ay-logo" role="status"') : ''}${git('data-ay="kariyer"', 'Kariyer ve yedek', C.kacis((M.S.takimKuruldu && C.kayitDurumu && C.kayitDurumu().yazi) || 'Kaydet, yükle, takımı düzenle'))}</div>`
      + grup('Görünüş ve ses', dilim('Ses', 'ses', duzeyVar() ? DUZEY : [['0', 'Kapalı'], ['2', 'Açık']], sesOku()) + dilim('Yazı boyu', 'yazi', [[1, 'Normal'], [2, 'Büyük'], [3, 'En büyük']], A.yazi) + dilim('Para yazımı', 'para', [['yazi', '15 milyon ₺'], ['rakam', '15.000.000 ₺']], A.para) + anahtar('Hareketi azalt', 'hareket', !!A.hareket, 'Geçişler ve canlandırmalar durur'))
      + grup('Maç', dilim('Kaç dakika sürsün', 'sure', M.MAC_SURE.map((d) => [d, d]), M.macSure()) + anahtar('Bütün maç gerçek oyuncularla', 'tammac', tamMacAcik(), 'Güçlü cihaz ister. Kapalıyken maç üstten görünür') + anahtar('Gerçek insanlı gol sahnesi', 'golan', golAnAcik(), 'Güçlü cihaz ister') + anahtar('Golden önceki atak da görünsün', 'golatak', golAtakAcik(), 'Gol sahnesi beş saniye uzar'))
      + grup('Yardım', anahtar('İpuçları', 'ipucu', ipucuAcik(), 'Ekran başına bir kısa not') + `<div class="cizgili ay-git">${git('data-kunye', 'Kaynaklar ve lisanslar')}${YAYIN && logoSay ? '<button class="satir dokunur" type="button" data-ay="logosil"><span class="satir-orta"><span class="satir-ad">Logo ve fotoğrafları kaldır</span></span></button>' : ''}</div>`);
  }
  function sec(kod, v) {
    if (kod === 'tammac') tamMacSec(!tamMacAcik());
    if (kod === 'golan') golAnSec(!golAnAcik());
    if (kod === 'golatak') golAtakSec(!golAtakAcik());
    if (kod === 'ses') sesYaz(v);
    else if (kod === 'yazi') yaz({ yazi: +v });
    else if (kod === 'sure') { M.S.macSure = +v; yaz({ sure: +v }); M.kaydet(); kirli = true; }
    else if (kod === 'para') { yaz({ para: v }); kirli = true; }
    else if (kod === 'hareket') { yaz({ hareket: A.hareket ? 0 : 1 }); if (C.hareket && C.hareket.sec) C.hareket.sec(A.hareket ? 'sade' : null); dinleyen.forEach((f) => { try { f({ matches: !!A.hareket }); } catch (e) { console.warn(e); } }); }
    else if (kod === 'ipucu') { try { if (ipucuAcik()) localStorage.removeItem('dl7-ipucu'); else localStorage.setItem('dl7-ipucu', '[]'); } catch {   } if (!ipucuAcik() && C.ilkGun) C.ilkGun.kapat(); }
  }
  function ac() {
    document.querySelectorAll('.k-kart-kutu').forEach((e) => e.remove()); kirli = false;
    kutu = document.createElement('div'); kutu.className = 'k-kart-kutu ay-kutu';
    kutu.innerHTML = `<div class="k-perde" data-kapat></div><div class="k-kart" role="dialog" aria-modal="true" aria-label="Ayarlar"><div class="k-kart-bas"><span class="satir-orta"><span class="k-kart-ad">Ayarlar</span></span><button class="geri k-kapat" type="button" data-kapat aria-label="Kapat">${C.simge.kapat}</button></div><div class="ay-ic"></div></div>`;
    document.body.append(kutu); ciz();
    kutu.onclick = (e) => {
      if (e.target.closest('[data-kapat]')) { kapat(); return; } const b = e.target.closest('[data-ay]'); if (!b) return; const kod = b.dataset.ay;
      if (kod === 'kariyer') { kutu = null; C.kariyer.ac(); return; }  
      if (kod === 'logo') { if (LP) logoDosyasi(); return; } if (kod === 'logosil') { LP.paketSil().then(() => { M.kaydet(); location.reload(); }); return; }
      sec(kod, b.dataset.v); ciz(); const y = kutu.querySelector(`[data-ay="${kod}"]${b.dataset.v ? `[data-v="${b.dataset.v}"]` : ''}`); if (y) y.focus({ preventScroll: true });
    };
    kutu.onkeydown = (e) => { if (e.key === 'Escape') { e.stopPropagation(); kapat(); } };
    kutu.getBoundingClientRect(); kutu.classList.add('acik'); kutu.querySelector('.k-kapat').focus({ preventScroll: true });
  }
  document.addEventListener('click', (e) => { if (e.target.closest('[data-ayarlar]')) ac(); if (LP && e.target.closest('[data-logosec]')) logoDosyasi(); });
   
  if (YAYIN && new URLSearchParams(location.search).has('logo')) { let n = 0; const z = setInterval(() => { if (++n > 80) clearInterval(z); if (!LP || document.getElementById('c-acilis') || !window.__hazir) return; clearInterval(z); if (logoSay) return; ac(); const y = kutu && kutu.querySelector('[data-ay="logo"]'); if (y) { y.scrollIntoView({ block: 'center' }); y.focus({ preventScroll: true }); } }, 250); }
  C.ayarlar = { ac, kapat, oku: () => ({ ...A, ses: sesOku(), sure: M.macSure(), ipucu: ipucuAcik() }) };
}
