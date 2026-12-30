

const kis = (x, a, b) => (x < a ? a : x > b ? b : x), yum = (x) => { x = kis(x, 0, 1); return x * x * (3 - 2 * x); };
 
const PERDE = .26;  
 
export const tribunKam = (u, dik = false, z = 33.4) => { const k = kis(u, 0, 1.2) * .5; return { plan: 'tribun', yer: [-15, 5.2, z - 3 + k * 1.6], bak: [-44, 7.4, z + 1.5 + k * 1.6], aci: dik ? 40 : 29, near: 4, far: 200 }; };  
 
export const isikKam = (u, dik = false, yon = 1, yan = 1) => { const k = kis(u, 0, 1.2), z = (v) => 52.5 + yon * v; return { plan: 'tribun', yer: [-33.2 * yan, 2.4 + .5 * k, z(6 - 3 * k)], bak: [-52 * yan, 12.5 + 3 * k, z(-44)], aci: dik ? 62 : 40, near: 1, far: 340 }; };
 
export function sakatKam(A, { oran = 16 / 9, ters = false } = {}) {
  const J = A.J, y = J?.yatan?.[0], D = J?.bag?.disari; if (!y || !D) return null; const dis = J.top.dokunuslar.find((d) => d.disari); if (!dis) return null; const t0 = dis.t + .25, t1 = A.sure[1]; if (t1 - t0 < 1.6) return null;
  const p = A.yer(y.id, y.bas), r = [-Math.sin(D.yon), Math.cos(D.yon)], uc = (x, z) => [z - 34, 105 - x], M = uc(p.x + r[0] * .55, p.y + r[1] * .55), g = [r[1], -r[0]], yan = ters ? -1 : 1, dik = oran < 1, UZ = dik ? 10.5 : 9.2; let en = null;
  for (let a = -60; a <= 60; a += 5) { const q = a / 57.3, d = [Math.cos(q) * yan, Math.sin(q)], K = [M[0] + d[0] * UZ, M[1] + d[1] * UZ]; let ceza = Math.abs(d[0] * g[0] + d[1] * g[1]) * 1.6 + Math.abs(a) / 120;
    for (let t = t0; t <= t1; t += .4) for (const id of A.idler) { if (id === y.id) continue; const k = A.yer(id, t), [X, Z] = uc(k.x, k.y), on = (X - M[0]) * d[0] + (Z - M[1]) * d[1], ya = Math.abs((X - M[0]) * d[1] - (Z - M[1]) * d[0]); if (on > .25 && on < UZ + 1 && ya < .35 + .95 * (1 - on / UZ)) ceza += .5 * (on > UZ * .5 ? 2 : 1); } if (!en || ceza < en.ceza) en = { ceza, a, d }; }
  const yari = Math.max(1.32, 1.95 / oran), aci = kis(2 * Math.atan(yari / UZ) * 57.3, 12, 46);
  return { t0, t1, aday: en, kam: (t) => { const u = yum((t - t0) / (t1 - t0)), R_ = UZ + .5 - .9 * u; return { plan: 'duran', yer: [M[0] + en.d[0] * R_, 1.75, M[1] + en.d[1] * R_], bak: [M[0], .82, M[1]], aci, near: .5, far: 340 }; } };
}
export function paketKur(A, atak, { oran = 16 / 9, boy = 0, ters = false } = {}) {
  const { bas, son, sut, gol } = atak, dik = oran < 1; const SK = !(gol < Infinity) && sakatKam(A, { oran, ters }); if (SK) { const C = Math.min(SK.t0, son) - bas, B = [{ ad: 'canli', t0: bas, t1: bas + C, hiz: 1, p0: 0, p1: C }, { ad: 'sakat', t0: bas + C, t1: son, hiz: 1, p0: C, p1: son - bas }]; return { sure: son - bas, golP: Infinity, sutP: sut - bas, bolum: B, al: (P) => { const i = P >= C ? 1 : 0; return { t: Math.min(son, bas + P), ad: B[i].ad, no: i, bolumde: P - B[i].p0, kam: i ? SK.kam : null }; } }; }
  if (!(gol < Infinity)) return { sure: son - bas, golP: Infinity, sutP: sut - bas, bolum: [{ ad: 'canli', p0: 0, t0: bas, t1: son, hiz: 1 }], al: (P) => ({ t: Math.min(son, bas + P), ad: 'canli', no: 0, kam: null }) };
   
  const top = (t, g = .3) => { let x = 0, z = 0, n = 0; for (let k = -6; k <= 6; k++) { const p = A.top3(kis(t + k / 6 * g, bas, son)).p, w = 7 - Math.abs(k); x += p[0] * w; z += p[2] * w; n += w; } return [x / n, z / n]; };
  const yk = A.top3(sut).p[0] >= 0 ? 1 : -1, golcu = (t) => { const k = A.kisi3(atak.golcu, kis(t, bas, son)); return [k.X, k.Z]; };
  const arX = (golcu(sut)[0] >= 0 ? -1 : 1) * 7.6;  
   
  const yt0 = Math.max(bas, sut - 1.9), yt1 = Math.min(son, gol + .8), geri = kis(top(yt0, .5)[1] + 24 - 46, 0, 26),   yakK = 1 - yum((top(sut, .3)[1] - 16) / 14), yukYer = (t) => { const [x, z] = top(t, .42), u = yum((t - yt0) / Math.max(.6, sut - yt0 + .2));   const k_ = dik ? 0 : yakK * (1 - yum((Math.abs(golcu(sut)[0]) - 5) / 8))  ; return { yer: [x * .25 - yk * (3 + 1.5 * k_), 19 - 3 * u - (10.5 - 1.5 * u) * k_, 46 + geri * (1 - u) - 8 * u - (15 - 3 * u) * k_], bak: [x * (dik ? .95 : .86), .7, kis(z * (.92 - .40 * yakK), 1.2, 60)] }; };
  const yukGer = (t) => { const { yer: y, bak: b } = yukYer(t), yn = (p) => [Math.atan2(p[0] - y[0], y[2] - p[2]), Math.atan2(p[1] - y[1], Math.hypot(p[0] - y[0], p[2] - y[2]))], m = yn(b), g = golcu(t); let e = 0; for (const [p, w] of [[A.top3(t).p, 1.3], [[g[0], .9, g[1]], Math.abs(t - sut) < .8 ? 1.2 : 0], ...(yakK > .01 ? [[[-3.8, 2.7, 0], 1.12 * yakK], [[3.8, 2.7, 0], 1.12 * yakK]] : [])]) { const q = yn(p); e = Math.max(e, Math.abs(q[0] - m[0]) * w / oran, Math.abs(q[1] - m[1]) * w); } return e * 2 * 57.3; }, YA = []; for (let t = yt0; t <= yt1 + .05; t += .1) YA.push(kis(yukGer(t), dik ? 20 : 13.5, dik ? 50 : 34));
  const YB = YA.map((_, i) => { let m = 0; for (let k = -4; k <= 4; k++) m = Math.max(m, YA[kis(i + k, 0, YA.length - 1)]); return m; }), YC = YB.map((_, i) => { let s = 0, n = 0; for (let k = -4; k <= 4; k++) { const w = 5 - Math.abs(k); s += YB[kis(i + k, 0, YB.length - 1)] * w; n += w; } return s / n; }), yukAci = (t) => { const q = kis((t - yt0) / .1, 0, YC.length - 1), i = Math.floor(q); return YC[i] + ((YC[i + 1] ?? YC[i]) - YC[i]) * (q - i); };
  const KAM = {
     
    yuksek: (t) => { const q = yukYer(t); return { plan: 'tekrar', ...q, aci: yukAci(t), near: 4, far: 340 }; },
     
    arka: (t) => { const [gx, gz] = golcu(t), [x, z] = top(t, .14), w = Math.max(dik ? .55 : 0, yum((t - sut - .02) / .34)), b = [gx + (x - gx) * w, 1.05, Math.max(.4, gz + (z - gz) * w)], y = [arX, 2.1, -2.3]  , u = Math.max(4.5, Math.hypot(b[0] - y[0], b[2] - y[2]));   let sig = 0; for (let k = -3; k <= 3; k++) { const q = A.top3(kis(t + k * .05, bas, son)).p, m = [Math.atan2(b[0] - y[0], b[2] - y[2]), Math.atan2(b[1] - y[1], u)], n = [Math.atan2(q[0] - y[0], q[2] - y[2]), Math.atan2(q[1] - y[1], Math.hypot(q[0] - y[0], q[2] - y[2]))]; sig = Math.max(sig, Math.abs(n[0] - m[0]) / oran, Math.abs(n[1] - m[1])); } return { plan: 'tekrar', yer: y, bak: b, aci: kis(Math.max(2 * Math.atan((dik ? 4.2 : 2.9) / u), 2 * Math.atan(Math.tan(Math.min(sig, 1)) * 1.12)) * 57.3, 8, dik ? 60 : 56), near: .3, far: 340 }; },
     
    tribun: (t) => tribunKam((t - gol) / 2.2, dik),
    genis: (t) => { const [x, z] = golcu(t); return { plan: 'tekrar', yer: [x * .3 + 6, 13, 46], bak: [x * .75, .8, z * .8], aci: dik ? 46 : 30, near: 4, far: 340 }; } };
  const B = [{ ad: 'canli', t0: bas, t1: Math.min(son, atak.kesme), hiz: 1 }, { ad: 'golcu', t0: atak.kesme, t1: Math.min(son, atak.kesme + [4.6, 3.6, 3.2][boy]), hiz: 1 }, { ad: 'tribun', t0: gol + .1, t1: Math.min(son, gol + 2.3), hiz: 1 }, { ad: 'yuksek', t0: Math.max(bas, sut - 1.9), t1: Math.min(son, gol + .8), hiz: .5 }, { ad: 'arka', t0: Math.max(bas, sut - .8), t1: Math.min(son, gol + .5), hiz: .3 }, { ad: 'genis', t0: Math.max(gol + 1.6, son - 3.2), t1: son, hiz: 1 }].filter((b) => b.t1 > b.t0 + .05 && !(A.J?.bag?.sonuc === 'kendiKalesine' && b.ad === 'golcu')   && !(boy && b.ad === 'yuksek') && !(boy === 2 && b.ad === 'arka') && !(boy && b.ad === 'tribun') && !(boy === 1 && b.ad === 'genis')); if (boy === 2) { const g = B.at(-1); if (g.ad === 'genis') g.t0 = Math.max(g.t0, g.t1 - 1.8); }
  let P = 0; for (const b of B) { b.p0 = P; P += (b.t1 - b.t0) / b.hiz; b.p1 = P; }
  return { sure: P, golP: gol - bas, sutP: sut - bas, bolum: B, al(p) { p = kis(p, 0, P); let i = B.length - 1; while (i > 0 && p < B[i].p0) i--; const b = B[i], t = Math.min(b.t1, b.t0 + (p - b.p0) * b.hiz); const TK = (q) => !!q && (q.ad === 'yuksek' || q.ad === 'arka'), onc = i && TK(b) !== TK(B[i - 1]) ? p - b.p0 : 9, snr = B[i + 1] && TK(b) !== TK(B[i + 1]) ? b.p1 - p : 9; return { t, ad: b.ad, no: i, bolumde: p - b.p0, perde: onc < PERDE ? onc / PERDE : snr < PERDE ? -snr / PERDE : null, kam: KAM[b.ad] || null }; } };
}
const el = (ad, sinif, yazi) => { const e = document.createElement(ad); e.className = sinif; if (yazi != null) e.textContent = yazi; return e; };
const STIL = `.gp{position:absolute;inset:0;pointer-events:none;z-index:4;font-family:inherit;color:#F4F6F8}
.gp>*{position:absolute;opacity:0;transition:opacity .22s ease,transform .28s cubic-bezier(.2,.8,.2,1)}.gp>.ac{opacity:1;transform:none!important}
.gp-kart{left:max(20px,env(safe-area-inset-left));bottom:max(28px,env(safe-area-inset-bottom));display:flex;align-items:stretch;background:rgba(10,15,20,.9);border-radius:12px;overflow:hidden;transform:translateX(-24px);min-height:84px}
.gp-kart .yz{width:84px;display:grid;place-items:end center;background:var(--tk);overflow:hidden}.gp-kart .yz img{width:84px;height:auto;aspect-ratio:300/390;object-fit:cover;object-position:50% 0;display:block}.gp-kart .yz b{font-size:40px;line-height:84px;color:inherit}
.gp-kart .bl{padding:14px 20px 14px 16px;display:grid;align-content:center;gap:3px}.gp-kart .bl b{font-size:20px;line-height:1.15}.gp-kart .bl span{font-size:16px;color:#B9C3CC}
.gp-tekrar{left:50%;top:max(18px,env(safe-area-inset-top));margin-left:-46px;width:92px;text-align:center;font-size:16px;line-height:30px;border-radius:15px;background:rgba(10,15,20,.82);transform:translateY(-10px)}
.gp-serit{left:50%;bottom:max(30px,env(safe-area-inset-bottom));translate:-50% 0;display:flex;align-items:center;gap:16px;background:rgba(10,15,20,.92);border-radius:12px;padding:12px 22px;font-size:20px;white-space:nowrap;transform:translateY(18px)}.gp-serit i{width:6px;height:26px;border-radius:3px}.gp-serit b{font-size:28px}
.gp>.gp-perde{inset:0;opacity:1;overflow:hidden;visibility:hidden;transition:none}.gp-perde i{position:absolute;top:0;bottom:0;left:-22%;width:144%;background:linear-gradient(90deg,var(--tk) 0 9%,#0A0F14 9% 91%,var(--tk) 91%)}
.gp-gec{right:max(20px,env(safe-area-inset-right));bottom:max(28px,env(safe-area-inset-bottom));min-width:66px;min-height:44px;border:6px solid transparent;border-radius:22px;background:rgba(10,15,20,.74) padding-box;color:#E8EDF1;font:inherit;font-size:16px;pointer-events:auto;cursor:pointer}.gp-gec:not(.ac){pointer-events:none}
@media (max-width:820px){.gp-tekrar{left:var(--yan,16px);margin-left:0;top:calc(var(--ust,18px) + 52px)}}
@media (max-width:600px){.gp-kart{left:12px;bottom:76px}.gp-gec{right:12px;bottom:16px}.gp-serit{bottom:76px;font-size:17px;gap:12px;padding:10px 16px}}
@media (prefers-reduced-motion:reduce){.gp>*{transition:opacity .12s linear;transform:none!important}}`;
export function paketEkran(kok, { ad, no, dk, foto, takimlar: T, skor, taraf: gt, gec, kendi = false }) {
  const taraf = kendi ? (gt === 'e' ? 'r' : 'e') : gt;  
  if (!document.getElementById('gp-stil')) { const s = document.createElement('style'); s.id = 'gp-stil'; s.textContent = STIL; document.head.append(s); }
  const K = el('div', 'gp'), kart = el('div', 'gp-kart'), yz = el('div', 'yz'), bl = el('div', 'bl'), tk = el('div', 'gp-tekrar', 'Tekrar'), sr = el('div', 'gp-serit'), g = el('button', 'gp-gec', 'Geç'); g.type = 'button';
  kart.style.setProperty('--tk', T[taraf].renk);   { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = T[taraf].renk; const h = /^#(..)(..)(..)/.exec(c.fillStyle), l = h ? (parseInt(h[1], 16) * .299 + parseInt(h[2], 16) * .587 + parseInt(h[3], 16) * .114) / 255 : 0; yz.style.color = l > .58 ? '#0B1015' : '#fff'; } const nb = () => yz.replaceChildren(el('b', '', no ?? '')); if (foto) { const i = new Image(); i.alt = ''; i.onerror = nb; i.src = foto; yz.append(i); } else nb();
  bl.append(el('b', '', ad), el('span', '', `${kendi ? 'Kendi kalesine' : 'Gol'}, ${dk}. dakika`)); kart.append(yz, bl); const cz = (r) => { const i = document.createElement('i'); i.style.background = r; return i; };
  sr.append(cz(T.e.renk), el('span', '', T.e.ad), el('b', '', `${skor[0]} – ${skor[1]}`), el('span', '', T.r.ad), cz(T.r.renk)); g.addEventListener('click', (o) => { o.stopPropagation(); gec(); }); const pr = el('div', 'gp-perde'); pr.append(document.createElement('i')); pr.style.setProperty('--tk', T[taraf].renk); pr.setAttribute('aria-hidden', 'true'); K.append(kart, tk, sr, g, pr); kok.append(K);
  let son = ''; return { K, kare(b, sn, perde = null) { pr.style.visibility = perde == null ? 'hidden' : 'visible'; if (perde != null) pr.firstChild.style.transform = `translateX(${(perde * 118).toFixed(1)}%) skewX(-12deg)`; const d = [(b === 'golcu' && sn > .5) || (kendi && ['tribun', 'yuksek', 'arka'].includes(b)), b === 'yuksek' || b === 'arka', b === 'genis' && sn > .25, b !== 'canli'].map(Number).join(''); if (d === son) return; son = d; [kart, tk, sr, g].forEach((e, i) => { e.classList.toggle('ac', d[i] === '1'); }); g.tabIndex = d[3] === '1' ? 0 : -1; } };
}
