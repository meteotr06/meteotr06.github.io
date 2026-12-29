

const HUY = { yerel: 'Yerel gazete', kanal: 'Spor kanalı', taraftar: 'Taraftar sayfası' };
const SEVDI = { 1: 'Bu cevabı sevdi', '-1': 'Bu cevabı sevmedi' };
const tr = (n) => (n > 0 ? '+' : '−') + String(Math.abs(n)).replace('.', ',');

 
export function etkiSatiri(t) {
  const m = /^(.+?): (.+)$/.exec(t); if (!m) return { kim: '', ne: t, iyi: /^Sözün|^Sıradaki/.test(t) ? null : true };
  return { kim: m[1].replace(/ \((\d+) oyuncu\)$/, ' · $1 oyuncu'), ne: m[2], iyi: !/[−-]\d/.test(m[2]) };
}
 
export function kisaEtki(L) {
  const S = []; for (const t of L) { const e = etkiSatiri(t), m = /^moral ([+−-])(\d+(?:,\d+)?)/.exec(e.ne), kim = e.kim.replace(/ · .*$/, ''); if (!e.kim || !m) { S.push({ ...e, kim }); continue; } const n = Number(m[2].replace(',', '.')) * (m[1] === '+' ? 1 : -1), v = S.find((x) => x.kim === kim && x.n != null); if (v) v.n += n; else S.push({ kim, n }); }
  return S.filter((x) => x.n == null || Math.abs(x.n) >= .05).map((x) => (x.n == null ? x : { kim: x.kim, ne: tr(Math.round(x.n * 10) / 10), iyi: x.n > 0 }));
}
 
export function soruVerisi(a) {
  if (!a || a.tur !== 'basin') return null; const b = a.basin;
  if (!b) return { eski: true, no: 1, top: 1, ad: 'Gazeteciler', kurum: '', huy: 'yerel', konu: a.baslik, soru: a.metin, sec: a.sec.map((ad) => ({ ad, ton: '' })), o: a.o || null, once: [], mac: null, yer: 'once' };
  return { no: b.no, top: b.top, ad: b.muh.ad, kurum: b.muh.kurum || HUY[b.muh.huy] || '', huy: b.muh.huy, konu: a.baslik, soru: a.metin, sec: a.sec.map((ad, i) => ({ ad, ton: (b.ton || [])[i] || '' })), o: a.o || null, once: b.once || [], mac: b.mac, yer: b.yer };
}

export function kur(M) {
  const C = window.C, k = C.kacis, D = M._ic.DAMGA, yz = (t) => k(C.yazi ? C.yazi(t) : t);
  if (!document.getElementById('bs-css')) { const l = document.createElement('link'); l.id = 'bs-css'; l.rel = 'stylesheet'; l.href = new URL(`./basin.css?v=${D}`, import.meta.url).href; document.head.appendChild(l); }
  const defter = () => (M.olaylar && M.olaylar.defter()) || null, acikSoru = () => { const x = defter(); return M.S.asama === 'hazirlik' && x && x.acik && x.acik.tur === 'basin' && x.acik.hafta === (Number(M._ic.lig().oynananHafta) || 0) ? x.acik : null; };
  let el = null, donus = null, kilit = false, moral = 0, bastan = true, bitti = false, z = [];
  const az = () => document.documentElement.dataset.hareket === 'az' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bek = (f, ms) => { z.push(setTimeout(f, ms)); };

  function kapat() { const e = el; if (!e) return; el = null; z.forEach(clearTimeout); z = []; e.classList.remove('acik'); setTimeout(() => e.remove(), az() ? 0 : 260); if (bitti && C.merkez && document.body.dataset.sayfa === 'merkez') C.merkez('antrenman', true).catch(C.hata); else if (donus && donus.isConnected) donus.focus({ preventScroll: true }); }
  const oyuncu = (id) => { const p = id && M.OYUNCU.get(id); if (!p) return ''; const y = C.yuz(p, 'yuz-vit'); return `<span class="bs-oy">${y || `<img class="bs-forma" src="${C.formaUrl(M.S.biz, p.mevki === 'KL' ? 'kl' : undefined)}" alt="">`}</span>`; };
  const netHtml = (L) => `<ul class="bs-net">${kisaEtki(L.map((t) => (C.yazi ? C.yazi(t) : t))).map((e) => (e.kim && /^[+−]/.test(e.ne) ? `<li class="${e.iyi ? 'iyi' : 'kotu'}"><span>${k(e.kim)}</span><b>${k(e.ne)}</b></li>` : `<li class="tam ${e.iyi == null ? 'soz' : e.iyi ? 'iyi' : 'kotu'}"><span>${k(e.kim ? `${e.kim}: ${e.ne}` : e.ne)}</span></li>`)).join('')}</ul>`;
  const kisaHtml = (L) => `<p class="bs-kisa">${kisaEtki(L.map((t) => (C.yazi ? C.yazi(t) : t))).map((e) => (!e.kim ? `<span class="soz">${k(e.ne)}</span>` : `<span class="${e.iyi ? 'iyi' : 'kotu'}">${k(e.kim)} <b>${k(e.ne)}</b></span>`)).join('')}</p>`;
  const macYazi = (v) => (!v.mac ? '' : `<b>${k(v.mac.rakip)}</b><span>${v.mac.sk ? k(v.mac.sk) : v.mac.ev ? 'iç\u00a0saha' : 'deplasman'}</span>`);

   
  function soruYaz(a) {
    const v = soruVerisi(a), son = v.once[v.once.length - 1], yer = el.querySelector('.bs-yayin'); el.dataset.huy = v.huy; el.dataset.no = v.no; el.querySelector('.bs-mac').innerHTML = macYazi(v); const g = el.querySelector('[data-bs=gec]'); if (g) g.remove();
    yer.innerHTML = `${son ? `<div class="bs-onceki"><p><span>Dedin ki</span> “${k(son.c)}”</p>${kisaHtml(son.ozet)}${son.tp ? `<p class="bs-tepki ${son.tp > 0 ? 'iyi' : 'kotu'}">${k(son.kim)}: ${SEVDI[son.tp].toLocaleLowerCase('tr')}</p>` : ''}</div>` : ''}
      <div class="bs-bant"><div class="bs-kim"><b>${k(v.ad)}</b><span>${k(v.kurum)}</span>${v.top > 1 ? `<i class="bs-sayac" aria-label="${v.no}. soru, toplam ${v.top}">${v.no}/${v.top}</i>` : ''}</div>
      <div class="bs-soru">${oyuncu(v.o)}<p id="bs-soru">${yz(v.soru)}</p></div></div>
      <div class="bs-cevap" role="group" aria-labelledby="bs-soru">${v.sec.map((s, i) => `<button type="button" data-bs="cevap" data-i="${i}" style="--i:${i}"><b>${yz(s.ad)}</b>${s.ton ? `<span>${k(s.ton)}</span>` : ''}</button>`).join('')}</div>
      ${v.eski ? '' : `<button type="button" class="bs-gec" data-bs="gec">${v.no === 1 ? 'Yardımcım cevaplasın' : 'Toplantıyı bitir'}</button>`}`;
    yer.classList.remove('gel'); void yer.offsetWidth; yer.classList.add('gel'); yer.scrollTop = 0; flas(v.no); kilit = false; if (!el.contains(document.activeElement)) el.focus({ preventScroll: true });  
  }
   
  function flas(no) { const s = el.querySelector('.bs-sahne'); s.dataset.yan = no % 2 ? 'sag' : 'sol'; el.classList.add('kayitta'); if (az()) return; const f = s.querySelector('.bs-flas'); f.classList.remove('cak'); void f.offsetWidth; f.classList.add('cak'); }

   
  function sonYaz(r) {
    const x = defter(), o = x && x.basin && x.basin.ozet && x.basin.ozet.h === (Number(M._ic.lig().oynananHafta) || 0) ? x.basin.ozet : null, yer = el.querySelector('.bs-yayin'), hepsi = o ? o.once.flatMap((q) => q.ozet) : r.ozet; el.classList.remove('kayitta'); el.classList.add('sonuc'); bitti = true;
    const mo = o ? o.manset : { ust: 'Hoca konuştu', soz: r.cevap };
    yer.innerHTML = `<article class="bs-gazete"><header><span>Yarının gazetesi</span><span>${M.S.hafta}. hafta</span></header><h2>${k(mo.ust)}</h2><p>“${yz(mo.soz)}”</p></article>
      <div class="bs-ozet"><h3>Sözlerinin morale etkisi</h3>${netHtml(tekle(hepsi))}${bastan && Math.abs(moral) >= .05 ? `<p class="bs-moral">Takım morali <b class="${moral > 0 ? 'iyi' : 'kotu'}">${tr(Math.round(moral * 10) / 10)}</b></p>` : ''}</div>
      <button class="ana" type="button" data-bs="kapat"><span class="ana-yazi"><span class="ana-ad">Salondan çık</span><span class="ana-alt">Hafta kaldığı yerden sürer</span></span><span class="ana-ok">${C.simge.ileri}</span></button>`;
    yer.classList.remove('gel'); void yer.offsetWidth; yer.classList.add('gel'); yer.scrollTop = 0; yer.querySelector('.ana').focus({ preventScroll: true });
  }
   
  const tekle = (L) => L.filter((t, i) => / moral [+−-]/.test(t) || L.indexOf(t) === i);

  function cevapla(b) {
    if (kilit) return; kilit = true; const i = Number(b.dataset.i); el.querySelectorAll('.bs-cevap button').forEach((x) => { x.disabled = true; x.classList.toggle('sec', x === b); });
    const r = C.eylem.basin(i); if (!r) { C.bildir('Cevap alınamadı', 'Bu soru artık açık değil.'); kapat(); return; }
    moral += r.moral1 - r.moral0; bitti = true;   const a = acikSoru(); el.classList.remove('kayitta'); bek(() => { if (!el) return; if (a) soruYaz(a); else sonYaz(r); }, az() ? 0 : 420);
  }
  function gec() { if (kilit) return; kilit = true; M.S.mesajlar = M.S.mesajlar.filter((x) => !x.id.startsWith('krr-')); M.etkiUygula('karar:-1'); M.kaydet(); bitti = true; if (Number(el.dataset.no) > 1) C.bildir('Toplantı bitti', 'Verdiğin cevaplar geçerli.'); else C.bildir('Basın toplantısı', 'Soruları yardımcın cevapladı. Takıma etkisi yok.'); kapat(); }

  function ac() {
    const a = acikSoru(); if (!a) return false; if (el) return true; donus = document.activeElement; moral = 0; bastan = !a.basin || a.basin.no === 1; bitti = false; kilit = false;
    const biz = M.K[M.S.biz], arma = C.arma(M.S.biz), hucre = Array.from({ length: 30 }, (_, i) => ((i + Math.floor(i / 5)) % 2 ? `<b>${k(biz.ad)}</b>` : `<img src="${arma}" alt="" decoding="async">`)).join('');
    el = document.createElement('div'); el.className = 'bs-salon'; el.tabIndex = -1; el.style.outline = 'none'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Basın toplantısı'); el.style.setProperty('--r1', biz.renk[0]); el.style.setProperty('--r2', biz.renk[1] || '#FFFFFF');
    el.innerHTML = `<div class="bs-sahne" aria-hidden="true"><div class="bs-duvar"><div class="bs-pano">${hucre}</div></div><div class="bs-arka"></div><div class="bs-isik"></div>
        <div class="bs-on"><img class="bs-masa" src="c/stad/basin-masa.webp" alt="" decoding="async"><div class="bs-ortu"><img src="${arma}" alt=""><b>${k(biz.ad)}</b></div></div>
        <i class="bs-kam sol"><img src="c/stad/basin-kamera.webp" alt="" decoding="async"><s></s></i><i class="bs-kam sag"><img src="c/stad/basin-kamera.webp" alt="" decoding="async"><s></s></i><i class="bs-flas"></i></div>
      <header class="bs-ust"><span class="bs-canli"><i></i>Basın toplantısı</span><span class="bs-mac"></span><button class="bs-kapat" type="button" data-bs="kapat" aria-label="Kapat">${C.simge.kapat}</button></header>
      <div class="bs-yayin"></div>`;
    document.body.appendChild(el); el.addEventListener('click', (e) => { const b = e.target.closest('[data-bs]'); if (!b || b.disabled) return; const is = b.dataset.bs; if (is === 'cevap') cevapla(b); else if (is === 'gec') gec(); else kapat(); });
    el.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); kapat(); return; } if (e.key !== 'Tab') return; const L = [...el.querySelectorAll('button:not(:disabled)')], i = L.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === L.length - 1) { e.preventDefault(); L[e.shiftKey ? L.length - 1 : 0].focus(); } });
    if (C.temizle) C.temizle(() => { if (el) { const e = el; el = null; z.forEach(clearTimeout); e.remove(); } });
    soruYaz(a); el.getBoundingClientRect(); el.classList.add('acik'); el.querySelector('.bs-cevap button').focus({ preventScroll: true }); return true;
  }
  C.basin = { ac, kapat, var: () => !!acikSoru() };
}
