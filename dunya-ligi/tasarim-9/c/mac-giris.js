

const SURE = 3400;
const STIL = `.mg{position:absolute;inset:0;z-index:3;overflow:hidden;background:#05080B;color:#E9EDF1;opacity:1;transition:opacity .45s}.mg.git{opacity:0;pointer-events:none}
.mg-foto{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:brightness(.42) saturate(.9);animation:mg-yak 26s ease-out forwards;will-change:transform}@keyframes mg-yak{from{transform:scale(1.02)}to{transform:scale(1.16)}}
.mg::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,8,11,.35),rgba(5,8,11,.1) 40%,rgba(5,8,11,.8))}
.mg-k{position:absolute;z-index:1;inset:0 0 56px;display:grid;place-items:center;padding:20px;opacity:0;visibility:hidden;transition:opacity .35s,visibility 0s .35s}.mg-k.ac{opacity:1;visibility:visible;transition:opacity .35s}
.mg-k>div{width:min(620px,100%)}.mg-k .g{opacity:0;transform:translateX(26px)}.mg-k.ac .g{opacity:1;transform:none;transition:opacity .4s calc(var(--n,0)*55ms),transform .55s calc(var(--n,0)*55ms) cubic-bezier(.2,.8,.2,1)}
.mg h2{margin:0 0 14px;font:700 16px/1.3 var(--pj,inherit);color:#B9C3CC}
.mg-iki{display:grid;grid-template-columns:1fr 1fr;gap:20px 32px}.mg-t{display:grid;justify-items:center;gap:10px;text-align:center}.mg-t>img{width:84px;height:96px;object-fit:contain}.mg-t>b{font:800 24px/1.15 var(--bs,inherit)}.mg-t>span{font-size:16px;color:#B9C3CC}
.mg-s{display:grid;grid-template-columns:1fr auto 1fr;align-items:baseline;gap:6px 14px;padding:10px 0}.mg-s b{font:800 26px/1 var(--bs,inherit);font-variant-numeric:tabular-nums}.mg-s b:last-of-type{text-align:right}.mg-s span{font-size:16px;color:#B9C3CC}.mg-s .kars-cubuk{grid-column:1/-1}
.mg-l{display:grid;gap:5px;align-content:start;min-width:0}.mg-l h3{display:flex;align-items:center;gap:10px;margin:0 0 6px;font:800 19px/1.2 var(--bs,inherit)}.mg-l h3 img{width:26px;height:30px;object-fit:contain}.mg-l p{display:grid;grid-template-columns:30px 1fr auto;align-items:center;gap:10px;margin:0;font-size:16px;line-height:30px;min-width:0}.mg-l p>span:nth-child(2){overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mg-l p b{font-variant-numeric:tabular-nums}.mg-l .yuz{width:30px;height:30px}.mg-l .bos{width:30px;height:30px;border-radius:50%;background:rgba(255,255,255,.1)}
.mg-o{display:grid;justify-items:center;gap:8px;text-align:center}.mg-o b{font:800 22px/1.15 var(--bs,inherit)}.mg-o span{font-size:16px;color:#B9C3CC}.mg-o .yuz{margin-bottom:4px}
.mg-alt{position:absolute;z-index:1;left:20px;right:20px;bottom:18px;display:grid;gap:10px;font-size:15px;color:#DDE3E8}.mg-cz{position:relative;height:3px;border-radius:2px;background:rgba(255,255,255,.16);overflow:hidden}.mg-cz i{position:absolute;inset:0 65% 0 0;border-radius:2px;background:#E9EDF1;animation:mg-git 1.4s ease-in-out infinite alternate}@keyframes mg-git{to{transform:translateX(186%)}}
@media (max-width:640px){.mg-iki{gap:16px}.mg-l p{grid-template-columns:1fr auto;line-height:26px;font-size:15px}.mg-l p>span:first-child:not(:nth-last-child(2)){display:none}.mg-t>img{width:64px;height:74px}.mg-t>b{font-size:19px}}
@media (prefers-reduced-motion:reduce){.mg-foto,.mg-cz i{animation:none}.mg-k .g{transform:none!important}}`;
export function girisAc({ kap, C, M, c }) {
  if (!document.getElementById('mg-stil')) { const s = document.createElement('style'); s.id = 'mg-stil'; s.textContent = STIL; document.head.appendChild(s); }
  const K = M.K, T = [c.ev, c.dep], e = document.createElement('div'), kc = (x) => C.kacis(x), guc = (p) => Math.round(M.anlikHam(p)), renk = T.map((i) => C.renkCss(C.okunurRenk(K[i].renk[0], 4.5))); let acik = true, no = -1, zaman = 0;
  e.className = 'mg'; e.id = 'mac-giris'; e.setAttribute('role', 'status'); e.setAttribute('aria-label', 'Takımlar sahaya çıkıyor');
  e.innerHTML = `<picture><source media="(min-aspect-ratio: 5/4)" srcset="c/stad/gece-dolu-genis.webp"><img class="mg-foto" src="c/stad/gece-dolu-genis-dik.webp" alt=""></picture><div class="mg-alt" aria-hidden="true"><span>Takımlar sahaya çıkıyor</span><div class="mg-cz"><i></i></div></div>`;
  const alt = e.lastElementChild, S = [], ekle = (ic) => { const d = document.createElement('div'); d.className = 'mg-k'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = `<div>${ic}</div>`; e.insertBefore(d, alt); d.querySelectorAll('.g').forEach((x, i) => x.style.setProperty('--n', i)); S.push(d); };
  const v = C.motorVeri(), tb = T.map((i) => v.tablo.liste.find((t) => t.id === i)), basladi = C.ligBasladi(v) && tb.every(Boolean);
  const form = (f) => (f && f.length ? `<span class="form">${f.map((r) => `<span class="cip ${r}">${r}</span>`).join('')}</span>` : '');
  ekle(`<div class="mg-iki">${T.map((i, s) => `<div class="mg-t g"><img src="${C.arma(i)}" alt=""><b>${kc(K[i].ad)}</b><span>${s ? 'Deplasman' : 'Ev sahibi'}${basladi ? ` · ${tb[s].sira}. sıra, ${tb[s].P} puan` : ''}</span>${basladi ? form(tb[s].form) : ''}</div>`).join('')}</div>`);
  const bek = M.beklenen(c.ev, c.dep), satir = (ad, a, b, ya, yb) => `<div class="mg-s g"><b>${ya}</b><span>${ad}</span><b>${yb}</b><span class="kars-cubuk${a + b > 0 ? '' : ' bos'}"><i style="width:${a + b > 0 ? (a / (a + b) * 100).toFixed(1) : 50}%;background:${renk[0]}"></i><i style="background:${renk[1]}"></i></span></div>`;
  ekle(`<h2 class="g">${kc(K[c.ev].ad)} – ${kc(K[c.dep].ad)}</h2>${satir('Beklenen gol', bek.lev, bek.ldep, C.fmt(bek.lev, 2), C.fmt(bek.ldep, 2))}${basladi ? satir('Attığı gol', tb[0].AG, tb[1].AG, tb[0].AG, tb[1].AG) + satir('Yediği gol', tb[0].YG, tb[1].YG, tb[0].YG, tb[1].YG) : ''}`);
  Promise.resolve(M.sahaIz(.02)).then((r) => { if (!acik || !r) return;
    const L = T.map((ki) => r.m2.oyuncular.filter((o) => o.basladi && (o.takim === r.m2.ev) === (ki === c.ev)).map((o) => M.OYUNCU.get(o.id)).filter(Boolean)); if (L.some((l) => l.length !== 11)) return;
    ekle(`<div class="mg-iki">${T.map((i, s) => `<div class="mg-l"><h3 class="g"><img src="${C.arma(i)}" alt="">${kc(K[i].kisa || K[i].ad)} ilk 11</h3>${L[s].map((p) => `<p class="g">${C.yuz(p) || '<span class="bos"></span>'}<span>${kc(C.soyad(p.ad))}</span><b>${guc(p)}</b></p>`).join('')}</div>`).join('')}</div>`);
    const en = L.map((l) => [...l].sort((a, b) => guc(b) - guc(a))[0]); if (en.every((p) => C.yuz(p))) ekle(`<div class="mg-iki">${en.map((p, s) => `<div class="mg-o g">${C.yuz(p, 'yuz-gol')}<b>${kc(p.ad)}</b><span>${kc(K[T[s]].kisa || K[T[s]].ad)} · takımın en güçlüsü, ${guc(p)}</span></div>`).join('')}</div>`);
  }).catch(() => {});
  const sonraki = () => { if (!acik) return; if (S.length > 1 || no < 0) { if (S[no]) S[no].classList.remove('ac'); no = (no + 1) % S.length; S[no].classList.add('ac'); } zaman = setTimeout(sonraki, SURE); };
  kap.appendChild(e); e.getBoundingClientRect(); sonraki();
  return { e, bit(hemen) { if (!acik) return; acik = false; clearTimeout(zaman); if (hemen) { e.remove(); return; } e.classList.add('git'); setTimeout(() => e.remove(), 460); } };
}
