

const AD = 'dl7-ipucu';
const oku = () => { try { const L = JSON.parse(localStorage.getItem(AD)); return Array.isArray(L) ? L : null; } catch { return null; } };
export const basla = () => { try { localStorage.setItem(AD, '[]'); } catch {   } };

export function kur(M, C) {
  { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'c/ilk-gun.css'; document.head.append(l); }
  const ilkHafta = () => { const S = M.S; return !!S.takimKuruldu && !S.sezonNo && S.hafta === 1 && S.asama === 'hazirlik'; };
  const eski = C.haftaAdimi;
   
  const isaret = () => { if (!ilkHafta()) return; const y = document.getElementById('yol'), h = y && y.querySelector('#adim-onu'), s = y && y.querySelector('.adim.simdi'); if (!h || h === s) return; if (s) { s.classList.remove('simdi'); s.classList.add('bekliyor'); } h.classList.remove('bilgi'); h.classList.add('simdi'); };
  C.haftaAdimi = (v) => { const a = eski(v); isaret(); return ilkHafta() && v.siradaki && (a.kod === 'basin' || a.kod === 'antrenman') ? { kod: 'mac', ad: 'İlk maçına çık', alt: `${v.siradaki.rakip} · ${v.siradaki.gun}`, url: 'mac.html?hal=onu' } : a; };

  const t1 = (x) => x.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
   
  const baslangic = () => {
    const g = t1(M.guc(M.bizXI(), M.anlikHam)), s = M.gucSirasi(), n = M.K.length; let p = null; try { p = typeof M.yukselisPlani === 'function' ? M.yukselisPlani() : null; } catch (e) { console.warn(e); }
    const i0 = p && p.isler && p.isler[0], is = i0 && i0.ad ? (i0.tur === 'onbir' ? i0.ad : i0.ad[0].toLocaleLowerCase('tr-TR') + i0.ad.slice(1)) : '', yol = is ? `yükselmek için ${is}, her hafta antrenman yap` : s > n / 2 ? 'her hafta antrenman yap, transferle güçlen, basamak basamak yüksel' : 'her hafta antrenman ve transferle yerini koru';
    return `${s > n / 2 ? 'Zayıf başlıyorsun: ilk' : 'İlk'} 11 gücün ${g}, ligde ${s}. sırada; ${yol}.`;
  };
  const YAZI = {
    merkez: () => (ilkHafta() ? baslangic() : null),
    onu: () => 'Maçı izlersin. İstersen maç sürerken oyun planını değiştirir, oyuncu değişikliği yaparsın.',
    kadro: () => 'İlk 11’in hazır. Bir oyuncuya dokun, yerini değiştir.',
    transfer: () => 'Önerilerdeki sayı, oyuncunun ilk 11 gücüne katkısıdır.',
  };
  const YER = { merkez: ['#yol', 'afterbegin'], onu: ['.sahne-onu', 'afterend'], kadro: ['#kadro-bas', 'beforeend'], transfer: ['#tr-bas', 'beforeend'] };
  let acik = null;  
  const kapat = () => { acik = null; document.querySelectorAll('.ig-ipucu').forEach((e) => e.remove()); yolBoyu(); };
  const yolBoyu = () => { const y = document.getElementById('yol'); if (y && document.body.dataset.sayfa === 'merkez') document.documentElement.style.setProperty('--yol-h', `${y.offsetHeight}px`); };
  const oda = () => { const s = document.body.dataset.sayfa; return s === 'mac' ? (document.body.dataset.hal === 'onu' ? 'onu' : null) : s; };
  function bak() {
    const o = oda(); if (acik && acik !== o) acik = null; const L = oku(); if (!L || !o || !YAZI[o] || document.querySelector('.ig-ipucu')) return; if (L.includes(o) && acik !== o) return;
    const yazi = YAZI[o](), [sec, nere] = YER[o], y = document.querySelector(sec); if (!yazi || !y) return;
    y.insertAdjacentHTML(nere, `<div class="ig-ipucu" role="note"><p>${C.kacis(yazi)}</p><button type="button" aria-label="İpucunu kapat">${C.simge.kapat}</button></div>`);
    if (!L.includes(o)) { try { localStorage.setItem(AD, JSON.stringify([...L, o])); } catch {   } } acik = o; yolBoyu();
    document.querySelector('.ig-ipucu button').addEventListener('click', kapat);
  }
  const hz = C.hazir; C.hazir = () => { hz(); try { isaret(); bak(); } catch (e) { console.warn('ipucu:', e); } };
  addEventListener('hashchange', () => { if (oda() !== acik) acik = null; });
  C.ilkGun = { ilkHafta, basla, kapat, bak };
}
