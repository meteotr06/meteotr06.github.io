

(function () {
  const a = document.getElementById('c-acilis'); if (!a) return;
  const $ = (s) => a.querySelector(s), kok = document.documentElement, stat = $('.ac-stat'), kay = $('.ac-kay'), tunel = $('.ac-tunel'), tkay = $('.ac-tkay'), iz = $('.ac-iz'), el = $('.ac-el'), arma = $('.ac-arma'), ad = $('.ac-ad'), alt = $('.ac-alt'), dug = $('#ac-dug'), cizgi = $('.ac-cizgi i');
  const mq = matchMedia('(prefers-reduced-motion: reduce)'), sade = () => mq.matches || kok.classList.contains('hk-sade');
  let bitti = false, hal = '', is = null, cikti = false;

   
  const ti = tunel.querySelector('img'), var1 = () => tunel.classList.add('var'); if (ti.complete && ti.naturalWidth) var1(); else ti.addEventListener('load', var1);

   
  const DOSYA = 150; let p = 0, taban = 0; const gorulen = new Set();
  const oran = (y) => { if (y <= p) return; p = Math.min(1, y); cizgi.style.transform = `scaleX(${p.toFixed(3)})`; for (let i = 1; i < 5; i++) if (p >= i * .22 - .1) a.classList.add('y' + i); };
  let goz = null; try { goz = new PerformanceObserver((l) => { for (const g of l.getEntries()) if (/\.(m?js|json|css|woff2|bin)(\?|$)/.test(g.name)) gorulen.add(g.name.split('?')[0]); if (!taban) oran(Math.min(.86, gorulen.size / DOSYA)); }); goz.observe({ type: 'resource', buffered: true }); } catch {   }
  addEventListener('dl-havuz', (e) => { if (bitti) return; taban = taban || Math.max(p, .4); oran(taban + (.97 - taban) * e.detail.oran); });

   
  let W = 0, H = 0, A = 0, mx = 0, my = 0, x = 0, y = 0, hx = 0, hy = 0, dongu = 0;
  const olc = () => { W = innerWidth; H = innerHeight; const k = tunel.offsetWidth; A = k / 5.596; mx = tunel.offsetLeft + k / 2; my = tunel.offsetTop + tunel.offsetHeight * .4891; hx = x = mx; hy = y = my; ciz(); };
  const sinir = (v, u) => Math.max(-u, Math.min(u, v)), px = (n) => n.toFixed(1) + 'px';
  const ciz = () => { const dx = (x - W / 2) / W, dy = (y - H / 2) / H, s = sade() ? 0 : 1; iz.style.transform = `translate3d(${px(sinir(x - mx, A * .55))}, ${px(sinir(y - my, A * .55))}, 0)`; el.style.transform = `translate3d(${px(x)}, ${px(y)}, 0)`; kay.style.transform = `translate3d(${px(-dx * A * .07 * s)}, ${px(-dy * A * .05 * s)}, 0)`; tkay.style.transform = `translate3d(${px(dx * A * .1 * s)}, ${px(dy * A * .06 * s)}, 0)`; arma.style.translate = `${px(dx * A * .035 * s)} ${px(dy * A * .025 * s)}`; };
  const adim = () => { dongu = 0; if (cikti || document.hidden) return; const k = sade() ? 1 : .17; x += (hx - x) * k; y += (hy - y) * k; const son = Math.abs(hx - x) + Math.abs(hy - y) < .6; if (son) { x = hx; y = hy; } ciz(); if (!son) dongu = requestAnimationFrame(adim); };
  const git = (nx, ny) => { hx = nx; hy = ny; if (!dongu) dongu = requestAnimationFrame(adim); };
  const evine = () => { a.classList.remove('el'); git(mx, my); };

   
  const tribun = (u, v) => u > .6 && u < .99 && v > (u < .76 ? .21 : .28) && v < .455;
  const nokta = (kap, u, v, b) => { const n = document.createElement('i'); n.style.cssText = `left:${(u * 100).toFixed(2)}%;top:${(v * 100).toFixed(2)}%;scale:${b.toFixed(2)}`; kap.append(n); };
  const yer = (u0, v0, r0, r1) => { for (let i = 0; i < 24; i++) { const q = Math.random() * 6.283, d = r0 + Math.random() * (r1 - r0), u = u0 + Math.cos(q) * d * .4, v = v0 + Math.sin(q) * d; if (tribun(u, v)) return [u, v]; } return null; };
  const kat = (s) => { const k = document.createElement('i'); k.className = 'ac-tel ' + s; stat.append(k); return k; };
  const dalga = (cx, cy) => {
    if (sade() || stat.querySelectorAll('.dalga').length > 12) return; const r = stat.getBoundingClientRect();
    let u = Math.max(.66, Math.min(.94, (cx - r.left) / r.width)), v = Math.max(.25, Math.min(.42, (cy - r.top) / r.height));
    for (let i = 0; i < 6; i++) { const k = kat('dalga'); k.style.animationDelay = i * 85 + 'ms'; for (let n = 0; n < 5 + i * 2; n++) { const q = yer(u, v, i * .1, i * .1 + .12); if (q) nokta(k, q[0], q[1], .7 + Math.random() * .7); } k.addEventListener('animationend', () => k.remove()); }
  };

   
  const oyna = (e) => { if (!hal || cikti) return; if (e.pointerType !== 'touch' || e.type !== 'pointerup') { a.classList.add('el'); if (!sade()) a.classList.add('canli'); git(e.clientX, e.clientY); } };
  a.addEventListener('pointermove', oyna, { passive: true });
  a.addEventListener('pointerdown', (e) => { if (!hal || cikti || e.button) return; oyna(e); if (!e.target.closest('button')) dalga(e.clientX, e.clientY); }, { passive: true });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) a.addEventListener(t, (e) => { if (hal && !cikti && (e.pointerType === 'touch' || t === 'pointerleave')) evine(); }, { passive: true });
  a.addEventListener('animationend', (e) => { if (e.animationName === 'ac-lamba') a.classList.remove('canli'); });
  a.addEventListener('wheel', (e) => e.preventDefault(), { passive: false });
  const boy = () => { if (!cikti) { olc(); sigdir(); } }, uyu = () => { a.classList.toggle('uyu', document.hidden); if (!document.hidden && hal) git(hx, hy); };
  addEventListener('resize', boy); document.addEventListener('visibilitychange', uyu); olc();

   
  function sigdir() { const n = alt.querySelector('b'); alt.classList.remove('iki'); if (n && n.scrollWidth > n.clientWidth) alt.classList.add('iki'); ad.classList.remove('uzun'); ad.style.fontSize = ''; const en = ad.parentElement.clientWidth - 44, b = ad.scrollWidth, f = parseFloat(getComputedStyle(ad).fontSize); if (b <= en) return; const y = f * en / b; if (y < 36) ad.classList.add('uzun'); ad.style.fontSize = Math.max(36, y).toFixed(1) + 'px'; }
  const goster = (h) => { hal = h; oran(1); a.classList.add('hazir'); cizgi.style.transform = 'scaleX(1.6)'; dug.hidden = false; $('#c-acilis-yazi').textContent = ''; $('#c-yeniden').hidden = true; a.classList.remove('hata'); [ad, alt, dug].forEach((e, i) => { e.classList.add('ac-gel'); e.style.setProperty('--n', i + 1); }); const k = kat('hep'); for (let i = 0; i < 16; i++) { const q = yer(.8, .35, 0, .16); if (q) nokta(k, q[0], q[1], .5 + Math.random() * .4); } sigdir(); if (goz) goz.disconnect(); onceden(); };
  const resim = (kap, u) => { let i = kap.querySelector('img'); if (!u) { if (i) i.remove(); return; } if (!i) { i = new Image(); i.alt = ''; kap.prepend(i); } if (i.src !== u) i.src = u; };
   
  const onceden = () => { const L = [...document.querySelectorAll('#c-acilis img, .sahne-foto img, img.sahne-foto, main img')].filter((i) => i.src && i.loading !== 'lazy').slice(0, 24); for (const i of L) if (i.decode) i.decode().catch(() => {}); };
  function kariyer(C) {
    const v = C.motorVeri(), s = v.siradaki, b = v.biz; ad.textContent = b.ad; arma.hidden = false; resim(arma, C.arma(b.id));
    alt.innerHTML = s ? `<span>Sıradaki maç</span><b>${C.kacis(s.rakip)}</b>` : `<span>${v.sezonSonu ? `Sezon bitti, ${b.sira}. sıradasın` : 'Sıradaki maç yok'}</span>`; if (s) { const i = new Image(); i.alt = ''; i.src = C.arma(s.rakipId); alt.querySelector('span').after(i); }
  }

   
  const don = () => { cikti = false; a.classList.remove('cik'); evine(); };
  const ileri = () => { cikti = true; cancelAnimationFrame(dongu); dongu = 0; const K = Math.max((W - mx) / (A * .6), mx / (A * 2.4), (H - my) / (A * .68), my / (A * .55)) * 1.04; a.style.setProperty('--k', K.toFixed(2)); a.classList.remove('el'); a.classList.add('cik'); };
  const kapa = (hizli) => { if (bitti) return; bitti = true; removeEventListener('resize', boy); removeEventListener('hashchange', bolum); removeEventListener('dl-arma', tazele); document.removeEventListener('visibilitychange', uyu); document.removeEventListener('keydown', tus); kok.classList.remove('ac-bekle'); if (CC) arka(CC, false); if (goz) goz.disconnect(); if (hizli) { cikti = true; a.classList.add('gec'); } else { if (!cikti) ileri(); a.classList.add('git'); } setTimeout(() => { is ? is() : a.remove(); }, hizli ? 370 : 670); };
   
  let eski = null; const arka = (C, dur) => { const h = C.hareket; if (!h) return; if (dur) { eski = h.sade; h.sade = () => true; document.querySelectorAll('.sahne-foto').forEach((f) => { if (f._cn) { f._cn.cancel(); f._cn = null; } }); } else if (eski) { h.sade = eski; eski = null; } };
   
  let bekler = '', tahmin = ''; const erken = () => {
    if (hal || location.hash || ADRES) return; let k = ''; try { if (sessionStorage.getItem('dl-acilis-gec') === '1') return; k = localStorage.getItem('dl7-durum-v1') || ''; } catch {   }
    tahmin = /"takim":\{/.test(k) ? 'Devam et' : 'Takımını kur'; if (tahmin === 'Takımını kur') { alt.innerHTML = '<q></q>'; alt.firstChild.textContent = SOZ; } dug.textContent = tahmin; dug.hidden = false; a.classList.add('erken');
  };
  const SOZ = 'Kendi takımını kur,\nen alttan başla, dünyaya çık.';
   
  const surdur = (ms) => { a.classList.remove('erken'); dug.removeAttribute('aria-busy'); if (!bekler) return; const b = bekler; bekler = ''; setTimeout(() => { if (!cikti && !bitti && dug.textContent === b) dug.click(); }, ms); };
  let CC = null; const tazele = () => { if (hal === 'kariyer' && !cikti) try { kariyer(CC); sigdir(); } catch {   } };
  const bolum = () => { if (hal === 'kariyer' && location.hash) kapa(true); };
  const tus = (e) => { if (e.key === 'Enter' && !e.repeat && hal && !cikti && !document.querySelector('.k-kart-kutu.acik') && !(e.target.closest && e.target.closest('button'))) dug.click(); };
  document.addEventListener('keydown', tus);
  dug.addEventListener('click', (e) => {
    if (cikti || e.target !== dug) return; if (!hal) { if (!bekler) { bekler = tahmin; dug.textContent = 'Oyun açılıyor'; dug.setAttribute('aria-busy', 'true'); } return; } if (hal === 'kariyer') { kapa(); return; }
     
    const kod = dug.dataset.is, b = $(`.c-acilis-ic [data-ka="${kod}"]`); if (!b) return; if (kod !== 'kur') { if (kod === 'disk') try { sessionStorage.setItem('dl-acilis-gec', '1'); } catch {   } b.click(); return; }
    ileri(); setTimeout(() => { b.click(); a.classList.add('uyu'); const k = new MutationObserver(() => { if (kok.classList.contains('tk2-acik')) return; k.disconnect(); setTimeout(() => { a.classList.remove('uyu'); if (!bitti) don(); }, 160); }); if (kok.classList.contains('tk2-acik')) k.observe(kok, { attributes: true, attributeFilter: ['class'] }); else { a.classList.remove('uyu'); don(); } }, sade() ? 0 : 330);
  });
  const ADRES = /[?&](logo|yukle|guncelle)\b/.test(location.search);  
  const dogrudan = () => { let g = false; try { g = sessionStorage.getItem('dl-acilis-gec') === '1'; sessionStorage.removeItem('dl-acilis-gec'); } catch {   } return g || !!location.hash || ADRES; };
  window.Acilis = {
    hazir(C, kapat) {
      is = kapat; if (bitti) return; if (dogrudan() || hal === 'yeni') { oran(1); kapa(true); return; }
      try { CC = C; kariyer(C); } catch (e) { console.warn('başlangıç ekranı:', e); kapa(true); return; }  
      dug.textContent = 'Devam et'; kok.classList.add('ac-bekle'); arka(C, true); goster('kariyer'); addEventListener('hashchange', bolum); addEventListener('dl-arma', tazele); surdur(260);
    },
    yeni() {
      const kutu = $('.c-acilis-ic'); const cumle = (t) => { alt.innerHTML = '<q></q>'; alt.firstChild.textContent = t; }; cumle(SOZ); dug.textContent = 'Takımını kur'; dug.dataset.is = 'kur'; goster('yeni');
       
      const bak = () => { if (cikti || bitti) return; for (const kod of ['disk', 'onceki']) { const b = kutu.querySelector(`[data-ka="${kod}"]`); if (!b) continue; const t = b.querySelector('.ana-alt'); cumle(t ? t.textContent : 'Önceki kariyerin bu cihazda duruyor.'); dug.textContent = 'Devam et'; dug.dataset.is = kod; return; } };
      new MutationObserver(bak).observe(kutu, { childList: true, subtree: true }); bak(); surdur(700);  
    },
  };
  erken();
})();
