

const tr1 = (v) => (Math.round(v * 10) / 10).toLocaleString('tr-TR', { minimumFractionDigits: 0, maximumFractionDigits: 1 }), var_ = (v) => v !== null && v !== undefined && !(typeof v === 'number' && !Number.isFinite(v)) && v !== '';
 
const duzelt = (t) => String(t).replace('Hedef 1. sıra ya da üstüydü', 'Hedef şampiyonluktu').replace(/(\d\. )bitirdik\b/, '$1bitirdin').replace('güven 30 altında', 'güven 30’un altında').replace('uyarı almıştık', 'uyarı almıştın');


export function torenMetni(v) {
  if (!v || !var_(v.sira) || !var_(v.puan)) return null;
  const lig = v.sira === 1, K = v.kupa && v.kupa.bitti ? v.kupa : null, kupa = !!(K && K.benim), hd = v.hedef && var_(v.hedef.sira) ? v.hedef.sira : null, tuttu = hd == null ? null : v.sira <= hd, son = var_(v.takimSay) && v.sira === v.takimSay && !lig;
  const durum = lig && kupa ? 'cifte' : lig ? 'sampiyon' : kupa ? 'kupa' : son ? 'son' : tuttu == null ? 'sira' : tuttu ? 'tuttu' : 'kacti';
  const BAS = { cifte: 'Çifte kupa', sampiyon: 'Şampiyon', kupa: 'Kupa senin', son: 'Son sıra', tuttu: 'Hedef tuttu', kacti: 'Hedef kaçtı', sira: `${v.sira}. sıra` }, f = v.lider && var_(v.lider.fark) ? v.lider.fark : null, u = v.ust && var_(v.ust.fark) ? v.ust.fark : null, s = K && K.son;
  const lgYazi = f == null ? `Ligi ${v.puan} puanla birinci bitirdin.` : f > 0 ? `Ligi ${v.puan} puanla, ikincinin ${f} puan önünde bitirdin.` : `Ligi ${v.puan} puanla bitirdin; ikinciyle puanın eşit, averajla şampiyonsun.`, uYazi = u == null ? '' : u > 0 ? ` ${v.sira - 1}. sıraya ${u} puan kaldı.` : ` ${v.sira - 1}. sırayla puanın eşitti, averaj ayırdı.`;
  const fYazi = s ? `Finalde ${s.rakip} ${s.a}–${s.b}${s.penalti ? `, penaltılarda ${s.penalti[0]}–${s.penalti[1]}` : ''}.` : 'Sezon sonu kupasını kazandın.';
  const alt = { cifte: `${lgYazi} Kupayı da aldın.`, sampiyon: lgYazi, kupa: `${fYazi} Ligi ${v.sira}. bitirdin.`, son: `Ligi ${v.puan} puanla sonuncu bitirdin.${uYazi}`, tuttu: `Yönetim ${hd === 1 ? 'şampiyonluk' : `${hd}. sıra ya da üstünü`} istedi, sen ${v.sira}. bitirdin.`, kacti: `Yönetim ${hd === 1 ? 'şampiyonluk' : `${hd}. sıra ya da üstünü`} istedi, sen ${v.sira}. bitirdin.${uYazi}`, sira: `Ligi ${v.puan} puanla bitirdin.${uYazi}` }[durum];
  const L = [['Lig', `${v.sira}. sıra · ${v.puan} puan`]];
  if (K) L.push(['Kupa', kupa ? 'Kazandın' : s ? `${s.ad}: ${s.rakip} ${s.a}–${s.b}${s.penalti ? `, penaltılar ${s.penalti[0]}–${s.penalti[1]}` : ''}` : K.sahibi ? `${K.sahibi} kazandı` : 'Katılmadın', kupa ? 'iyi-yazi' : '']);
  if (hd != null) L.push(['Yönetimin hedefi', `${hd === 1 ? 'Şampiyonluk' : `${hd}. sıra ya da üstü`} · ${tuttu ? 'tuttu' : 'kaçtı'}`, tuttu ? 'iyi-yazi' : 'uyari-yazi']);
  if (var_(v.beklenen)) L.push(['Beklenen puan', tr1(v.beklenen)], ['Aldığın puan', `${v.puan}`, v.puan >= v.beklenen ? 'iyi-yazi' : 'uyari-yazi']);
  const e = v.enIyiMac; if (e && var_(e.rakipAd) && (var_(e.a) && var_(e.y) || var_(e.skor))) L.push(['En iyi maçın', `${e.hafta}. hafta, ${e.rakipAd} ${var_(e.a) && var_(e.y) ? `${e.a}–${e.y}` : String(e.skor).replace('-', '–')}`]);    
  if (v.golcu && v.golcu.gol > 0) L.push(['En çok gol atan', `${v.golcu.ad} · ${v.golcu.gol}`]);
  const y = v.yukselen; if (y && var_(y.ad) && var_(y.once) && var_(y.sonra)) L.push(['En çok yükselen', `${y.ad} · ${tr1(y.once)} → ${tr1(y.sonra)}`]);
  return { durum, bas: BAS[durum], alt, satir: L, not: v.karar && var_(v.karar.yazi) ? duzelt(v.karar.yazi) : '' };
}

 
export function siraYolu(I, lig, puan, sira) {
  const S = lig.sonuclar || [], son = Math.max(0, ...S.map((s) => Number(s.hafta) || 0)); if (son < 5) return null; const Y = [];
  for (let h = 1; h <= son; h++) { const T = I.L.puanDurumu({ ...lig, sonuclar: S.filter((s) => s.hafta <= h) }, I.kur), i = T.findIndex((r) => r.id === 'ben'); if (i < 0) return null; Y.push(i + 1); if (h === son && (T[i].P !== puan || i + 1 !== sira)) return null; }
  return Y;
}
const yolCiz = (Y, n) => { const G = 300, H = 64, x = (i) => 6 + i * (G - 12) / (Y.length - 1), y = (s) => 8 + (s - 1) * (H - 16) / Math.max(1, n - 1), en = Math.min(...Y), ei = Y.indexOf(en); return `<figure class="st-yol"><figcaption>Haftadan haftaya sıran<b>en iyi ${en}. sıra, ${ei + 1}. hafta</b></figcaption><svg viewBox="0 0 ${G} ${H}" role="img" aria-label="İlk hafta ${Y[0]}. sıra, en iyi ${en}. sıra, son hafta ${Y.at(-1)}. sıra"><path class="alan" d="M${x(0)} ${H}L${Y.map((s, i) => `${x(i).toFixed(1)} ${y(s).toFixed(1)}`).join('L')}L${x(Y.length - 1)} ${H}Z"/><path class="iz" pathLength="1" d="M${Y.map((s, i) => `${x(i).toFixed(1)} ${y(s).toFixed(1)}`).join('L')}"/><circle cx="${x(ei).toFixed(1)}" cy="${y(en).toFixed(1)}" r="3.5"/><circle class="son" cx="${x(Y.length - 1).toFixed(1)}" cy="${y(Y.at(-1)).toFixed(1)}" r="4.5"/></svg><span class="st-yol-alt"><span>1. hafta: ${Y[0]}. sıra</span><span>${Y.length}. hafta: ${Y.at(-1)}. sıra</span></span></figure>`; };

 
export function torenVerisi(M) {
  if (!M.S || M.S.asama !== 'sezonsonu') return null; const lig = M._ic.lig(), T = M._ic.L.puanDurumu(lig, M._ic.kur), i = T.findIndex((r) => r.id === 'ben'); if (i < 0) return null;
  let oz = null; try { oz = M.sezonOzeti ? M.sezonOzeti() : null; } catch (e) { console.warn('sezon özeti okunamadı', e); }
  const bk = lig.beklenti && lig.beklenti.sezon === (lig.sezon || null) && Number.isFinite(Number((lig.beklenti.puan || {}).ben)) ? Number(lig.beklenti.puan.ben) : null, ad = (n) => M.K[n].ad, biz = M.S.biz, Q = M.kupaGorunum ? M.kupaGorunum() : null; let kupa = null;
  if (Q && Q.bitti) { let son = null; for (const t of Q.turlar) for (const m of t.maclar) if (m.s && (m.ev === biz || m.dep === biz)) { const ev = m.ev === biz, u = m.s.uzatma || { ev: 0, dep: 0 }, a = m.s.evGol + u.ev, b = m.s.depGol + u.dep, p = m.s.penalti; son = { ad: t.ad, rakip: ad(ev ? m.dep : m.ev), a: ev ? a : b, b: ev ? b : a, penalti: p ? (ev ? [p.ev, p.dep] : [p.dep, p.ev]) : null }; }
    kupa = { bitti: true, benim: Q.sampiyon === biz, son, sahibi: Q.sampiyon != null && Q.sampiyon !== biz ? ad(Q.sampiyon) : '' }; }
  const g = M.K[biz].kadro.map((p) => ({ id: p.id, ad: p.ad, gol: M.durum(p).gol || 0 })).sort((a, b) => b.gol - a.gol)[0] || null;
  return { sezon: lig.sezon || '', sira: i + 1, takimSay: T.length, puan: T[i].P, lider: i === 0 && T[1] ? { fark: T[0].P - T[1].P } : null, ust: i > 0 ? { fark: T[i - 1].P - T[i].P } : null, kupa,
    hedef: oz && oz.hedef ? { sira: oz.hedef.sira } : null, beklenen: oz && var_(oz.beklenen) ? oz.beklenen : bk, enIyiMac: oz ? oz.enIyiMac : null, yukselen: oz ? oz.yukselen : null, golcu: g, yol: siraYolu(M._ic, lig, T[i].P, i + 1), karar: oz ? oz.karar : null };
}

export function kur(M) {
  const C = window.C, k = C.kacis; let el = null;
  if (!document.getElementById('st-css')) { const l = document.createElement('link'); l.id = 'st-css'; l.rel = 'stylesheet'; l.href = new URL(`./sezon-toreni.css?v=${M._ic.DAMGA}`, import.meta.url).href; document.head.appendChild(l); }
  const kapat = () => { const e = el; el = null; if (!e) return; e.classList.remove('acik'); setTimeout(() => e.remove(), 300); };
   
  C.sezonToreni = (sonra) => {
    const v = torenVerisi(M), m = torenMetni(v); if (!m) return false; const gp = v.golcu && v.golcu.gol > 0 ? M.OYUNCU.get(v.golcu.id) : null, gy = gp ? C.yuz(gp, 'yuz-vit') || `<span class="yuz yuz-vit vit-forma"><img src="${C.formaUrl(M.S.biz, gp.mevki === 'KL' ? 'kl' : undefined)}" alt=""></span>` : ''; const yeni = C.kulupOdasi ? C.kulupOdasi.isle() : [], foto = m.durum === 'son' || m.durum === 'kacti' ? 'gece-stadi-dortmund' : 'gece-dolu-genis', once = document.activeElement; if (el) el.remove();
    el = document.createElement('div'); el.className = 'tr-geldi st-toren'; el.dataset.durum = m.durum; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', `Sezon sonu: ${m.bas}`);
    el.innerHTML = `${foto === 'gece-dolu-genis' ? '<picture><source media="(min-aspect-ratio: 5/4)" srcset="c/stad/gece-dolu-genis.webp"><img class="tr-geldi-foto" src="c/stad/gece-dolu-genis-dik.webp" alt=""></picture>' : `<img class="tr-geldi-foto" src="c/stad/${foto}.webp" alt="">`}<div class="tr-geldi-perde"></div><div class="tr-geldi-ic"><div class="st-sol"><img class="st-arma" src="${C.arma(M.S.biz)}" alt=""><p class="etiket acik">${k(M.S.sezon || '')} sezonu · ${k(M.K[M.S.biz].ad)}</p><h1 class="st-bas">${k(m.bas)}</h1><p class="st-alt">${k(m.alt)}</p>
      ${gp ? `<div class="st-yildiz"><span class="st-yuz">${gy}</span><span class="st-y-ad"><small>Takımın golcüsü</small><b>${k(C.soyad(gp.ad))}</b><span>${v.golcu.gol} gol</span></span></div>` : ''}${v.yol ? yolCiz(v.yol, v.takimSay) : ''}</div><div class="st-sag">
      <dl class="tr-ozet">${m.satir.slice(1).filter(([a]) => !(gp && a === 'En çok gol atan')).map(([a, b, s], i) => `<div style="--i:${i}"><dt>${a}</dt><dd class="${s || ''}">${k(C.yazi ? C.yazi(b) : b)}</dd></div>`).join('')}${yeni.length ? `<div><dt>Yeni başarım</dt><dd>${k(yeni.length === 1 ? yeni[0].ad.replace(/'/g, '’') : `${yeni.length} tane`)}</dd></div>` : ''}</dl>${m.not ? `<p class="st-not e13">${k(C.yazi ? C.yazi(m.not) : m.not)}</p>` : ''}
      <button class="ana" type="button" data-st="kapat"><span class="ana-yazi"><span class="ana-ad">Merkez’e dön</span><span class="ana-alt">Yeni sezonu oradan başlat</span></span><span class="ana-ok">${C.simge.ileri}</span></button>${C.kulupOdasi ? '<button class="tr-ikincil" type="button" data-st="oda">Kupa ağacı ve kulüp odası</button>' : ''}</div></div>`;
    document.body.appendChild(el); el.getBoundingClientRect(); el.classList.add('acik'); if (C.temizle) C.temizle(kapat);
    const git = () => { kapat(); if (once && once.isConnected) once.focus({ preventScroll: true }); if (sonra) sonra(); };
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-st]'); if (!b) return; git(); if (b.dataset.st === 'oda') C.kulupOdasi.ac('kupa'); }); el.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); git(); } }); el.querySelector('.ana').focus({ preventScroll: true }); return true;
  };
}
