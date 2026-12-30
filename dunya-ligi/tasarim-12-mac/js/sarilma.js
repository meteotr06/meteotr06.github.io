

import { ikiKemik, KOL, UST, DUR, qe, qx, qv, qara, top3, cik, bir, kis, kat } from './iskelet.js?v=271295938438500';
const T3 = (u) => { u = kis(u, 0, 1); return u * u * (3 - 2 * u); }, KEMIK = DUR.map((d, i) => (UST[i] < 0 ? [0, 0, 0] : cik(d, DUR[UST[i]]))), Y = [0, 1, 0];
export function sarilKur({ hedef, bas, bitis, kol = 'sol', yuk = 1.40, vur = false }) {
  const s = kol === 'sol' ? 1 : -1, o = KOL[kol], ki = UST[o.i], el = o.k, ALT = [1, 2, 3, 4, 5, 6, 7, 8, 9, 14, 15, 16, 17];
  return { bas, al(t, poz) {
    if (t < bas) return null; const w = T3((t - bas) / (bitis - bas)), h = hedef(t), G = poz.G.slice(), P = poz.P.map((p) => p.slice()), yer = G.map((q, i) => (i ? qx([-G[UST[i]][0], -G[UST[i]][1], -G[UST[i]][2], G[UST[i]][3]], q) : q)), dizi = (L) => { for (const i of L) { P[i] = top3(P[UST[i]], qv(G[UST[i]], KEMIK[i])); } };
     
    const d = cik([h[0], 0, h[1]], [P[0][0], 0, P[0][2]]), n = bir(d), eg = .13 * w; G[1] = qx(qe([n[2], 0, -n[0]], eg), G[1]); for (const i of ALT) if (i > 1) G[i] = qx(G[UST[i]], yer[i]); dizi(ALT);
     
    const f = [Math.sin(h[2]), Math.cos(h[2])], pt = vur ? .045 * Math.max(0, Math.sin((t - bitis) * 13)) * kis((t - bitis) * 3, 0, 1) * (1 - T3((t - bitis - 1.1) / .4)) : 0  , H = [h[0] - f[0] * (.17 + pt) + n[0] * .10, yuk, h[1] - f[1] * (.17 + pt) + n[2] * .10], el0 = P[el], var1 = [el0[0] + (H[0] - el0[0]) * w, el0[1] + (H[1] - el0[1]) * w + .10 * Math.sin(Math.PI * w), el0[2] + (H[2] - el0[2]) * w];
    G[ki] = qx(G[ki], qe([0, 0, 1], s * .16 * w)); dizi([o.i]); const k = ikiKemik(o, P[o.i], var1, bir([-n[2] * s * .2 - f[0] * .5, -.55, n[0] * s * .2 - f[1] * .5]), null, .03); G[o.i] = qara(G[o.i], k.G1, T3(w * 2.5)); P[o.j] = top3(P[o.i], qv(G[o.i], KEMIK[o.j])); G[o.j] = qara(G[o.j], k.G2, T3(w * 2.5)); P[el] = top3(P[o.j], qv(G[o.j], KEMIK[el])); G[el] = qx(G[o.j], qara(yer[el], qe([1, 0, 0], .25), w));
    return { G, P };
  } };
}

 
export function kucakKur({ hedef, bas, bitis, tohum = 0 }) {
  const ALT = [1, 2, 3, 4, 5, 6, 7, 8, 9, 14, 15, 16, 17], ust = tohum % 2 ? 'sol' : 'sag';
  return { bas, al(t, poz) {
    if (t < bas) return null; const w = T3((t - bas) / (bitis - bas)), h = hedef(t), G = poz.G.slice(), P = poz.P.map((p) => p.slice()), yer = G.map((q, i) => (i ? qx([-G[UST[i]][0], -G[UST[i]][1], -G[UST[i]][2], G[UST[i]][3]], q) : q)), dizi = (L) => { for (const i of L) P[i] = top3(P[UST[i]], qv(G[UST[i]], KEMIK[i])); };
    const n = bir(cik([h[0], 0, h[1]], [P[0][0], 0, P[0][2]])), yn = [n[2], 0, -n[0]], sal = .055 * Math.sin((t - bas) * 4.4 + tohum) * w;  
    G[1] = qx(qx(qe(yn, .15 * w), qe(n, sal)), G[1]); for (const i of ALT) if (i > 1) G[i] = qx(G[UST[i]], yer[i]); const yanB = ust === 'sol' ? 1 : -1; for (const i of [4, 5]) G[i] = qx(qe(n, yanB * .16 * w), G[i]); dizi(ALT);
    for (const y of ['sol', 'sag']) { const o = KOL[y], s = y === 'sol' ? 1 : -1, el = o.k, ki = UST[o.i], yk = y === ust ? 1.44 : 1.16, pt = y === ust ? .05 * Math.max(0, Math.sin((t - bitis) * 12)) * kis((t - bitis) * 3, 0, 1) * (1 - T3((t - bitis - 1.2) / .4)) : 0, H = [h[0] + n[0] * (.13 + pt) - yn[0] * s * -.10, yk, h[1] + n[2] * (.13 + pt) - yn[2] * s * -.10], e0 = P[el], yan = .20 * Math.sin(Math.PI * w) * s, v = [e0[0] + (H[0] - e0[0]) * w + yn[0] * yan, e0[1] + (H[1] - e0[1]) * w, e0[2] + (H[2] - e0[2]) * w + yn[2] * yan];
      G[ki] = qx(G[ki], qe([0, 0, 1], s * .10 * w)); dizi([o.i]); const k = ikiKemik(o, P[o.i], v, bir([yn[0] * s * .9 + n[0] * .2, y === ust ? .1 : -.5, yn[2] * s * .9 + n[2] * .2]), null, .03), a = T3(w * 2.2); G[o.i] = qara(G[o.i], k.G1, a); P[o.j] = top3(P[o.i], qv(G[o.i], KEMIK[o.j])); G[o.j] = qara(G[o.j], k.G2, a); P[el] = top3(P[o.j], qv(G[o.j], KEMIK[el])); G[el] = qx(G[o.j], qara(yer[el], qe([1, 0, 0], .3), w)); }
    return { G, P };
  } };
}
