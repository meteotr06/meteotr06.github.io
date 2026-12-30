

const T3 = (x) => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }, kes = (x) => x - Math.floor(x), tohum = (...a) => kes(Math.sin(a.reduce((s, x) => s * 1.37 + x * 12.9898, 4.1)) * 43758.5453);
const no = (id) => +id.slice(1) + (id[0] === 'r' ? 40 : 0), uz = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), DOKUN = { pas: 1, sut: 1, kapma: 1, kontrol: 1, surme: 1 };
export function hayatKur(A) {
  const [t0, t1] = A.sure, kis = (t) => Math.max(t0, Math.min(t1, t)), ID = A.idler.filter((id) => id !== 'hakem' && id !== A.kaleci?.id), L = Object.fromEntries(ID.map((id) => [id, []])), O = A.olaylar, el = {};
  for (const id of ID) el[id] = O.filter((o) => o.kim === id && DOKUN[o.tur]).map((o) => o.t);
  const bos = (id, a, b) => !el[id].some((t) => t > a - .55 && t < b + .75) && !L[id].some((w) => a < w.b + .9 && b > w.a - .9), koy = (id, a, sn, tur, ek = {}) => { const b = Math.min(a + sn, t1 + 1.4); if (b - a < .55 || !bos(id, a, b)) return false; L[id].push({ a, b, tur, r: tohum(no(id), a), ...ek }); return true; };
  const yakin = (id, t) => { const p = A.yer(id, t); let m = 99, k = null; for (const q of ID) if (q[0] !== id[0]) { const d = uz(p, A.yer(q, t)); if (d < m) { m = d; k = q; } } return [m, k]; };
  const sahip = (t) => { let k = null; for (const o of O) { if (o.t > t) break; if (o.kim && DOKUN[o.tur]) k = o.kim; } return k; };
   
  const vuran = O.filter((o) => o.tur === 'sut').pop(), golMu = O.some((o) => o.tur === 'gol'), ANI = [];
  for (const o of O) if ((o.tur === 'kapma' && o.kim && sahip(o.t - .02)?.[0] !== o.kim[0]) || o.tur === 'kurtaris' || o.tur === 'blok' || o.disari) ANI.push({ t: o.t, tur: o.disari ? 'disari' : o.tur, kim: o.disari ? vuran?.kim : o.kim });
  if (vuran && !golMu && !ANI.some((o) => o.t > vuran.t && o.tur !== 'kapma')) for (let t = vuran.t; t <= t1; t += .05) if (A.top(t).x > 105) { ANI.push({ t: t - .12, tur: 'auta', kim: vuran.kim }); break; }
  for (const o of ANI) { const c = A.top(kis(o.t)), hucum = o.tur === 'kapma' ? sahip(o.t - .02)?.[0] || (o.kim[0] === 'e' ? 'r' : 'e')   : vuran?.kim[0]; if (!hucum) continue;
    for (const id of ID) { const r = tohum(no(id), o.t, 3), g = .18 + .75 * tohum(no(id), o.t, 7), d = uz(A.yer(id, kis(o.t)), c), a = o.t + g; let tur;
      if (o.tur === 'kapma') tur = id[0] === hucum ? (id === sahip(o.t - .02) ? 'ah' : r < .45 ? 'ah' : r < .62 ? 'isaret' : null) : r < .5 ? 'iste' : r < .72 ? 'isaret' : r < .85 ? 'alkis' : null;
      else if (o.tur === 'disari') tur = id[0] === hucum ? (r < .16 ? 'alkis' : null) : r < .5 ? 'alkis' : null;  
      else if (id[0] === hucum) tur = id === vuran.kim ? 'bas' : o.tur === 'blok' ? (d < 22 && r < .55 ? 'itiraz' : r < .8 ? 'ah' : null) : r < .34 ? 'bas' : r < .62 ? 'ah' : r < .86 ? 'alkis' : null;
      else tur = r < .34 ? 'alkis' : r < .5 ? 'yumruk' : r < .82 ? 'isaret' : null;
      if (d > 28 && tohum(no(id), o.t, 11) < .6) tur = null;  
      if (tur) koy(id, a, (tur === 'bas' ? 1.7 : 1.05) + .7 * r, tur, tur === 'isaret' ? { hedef: yakin(id, kis(a))[1] } : tur === 'iste' ? {} : {}); } }
   
  const ayni = (t) => ID.reduce((s, id) => s + (L[id].some((w) => w.tur !== 'ah' && t > w.a - .1 && t < w.b + .1) ? 1 : 0), 0);
  const golT = O.find((o) => o.tur === 'gol')?.t ?? 1e9;  
  for (let t = t0 + .3; t < Math.min(t1 - .8, golT - .3); t += .35) { const s = sahip(t); if (!s || ayni(t) > 1) continue; const c = A.top(t); let en = null, puan = .52;
    for (const id of ID) { if (id === s) continue; const p = A.yer(id, t), d = uz(p, c), r = tohum(no(id), Math.round(t * 20)); if (id[0] === s[0]) { const [m] = yakin(id, t); if (d < 7 || d > 34 || m < 2.6) continue; const q = r * .7 + Math.min(m, 9) / 9 * .45; if (q > puan) { puan = q; en = [id, 'iste', {}]; } } else { if (d < 6 || d > 38) continue; const [m, k] = yakin(id, t); if (m < 3.2 || m > 17) continue; const q = r * .95; if (q > puan) { puan = q; en = [id, 'isaret', { hedef: k }]; } } }
    if (en) koy(en[0], t + .1 * tohum(t, 5), .95 + .8 * tohum(no(en[0]), t), en[1], en[2]); }
  const yer3 = (k, t, h) => { const q = A.yer(k, kis(t)); return [q.y - 34, h, 105 - q.x]; };
  return (id, t) => { const W = L[id]; if (!W) return null; for (const w of W) { if (t < w.a || t > w.b) continue; const u = t - w.a, g = T3(u / .42) * T3((w.b - t) / .5), p = yer3(id, t, 0), r = w.r; let ust, bak;
    if (w.tur === 'iste') { const y = Math.PI - A.yon(id, kis(t)), s = r < .7 ? 'sag' : 'sol', sl = .16 * Math.sin(u * (7 + 3 * r)); ust = { yonelt: { el: s, d: [Math.sin(y) * .30 + sl * Math.cos(y), 1, Math.cos(y) * .30 - sl * Math.sin(y)], kirik: .22 }, w: g }; }
    else if (w.tur === 'isaret') { const h = w.hedef && yer3(w.hedef, t, 1.15); if (!h) return null; const y = Math.PI - A.yon(id, kis(t)), dx = h[0] - p[0], dz = h[2] - p[2], n = Math.hypot(dx, dz) || 1, yan = (dx * Math.cos(y) - dz * Math.sin(y)) / n, on = (dx * Math.sin(y) + dz * Math.cos(y)) / n; if (!w.el) { const ta = w.a + .3, y0 = Math.PI - A.yon(id, kis(ta)), h0 = yer3(w.hedef, ta, 0), p0 = yer3(id, ta, 0); w.el = (h0[0] - p0[0]) * Math.cos(y0) - (h0[2] - p0[2]) * Math.sin(y0) > 0 ? 'sol' : 'sag'; } const on1 = T3((on + .75) / .5) * T3(((w.el === 'sol' ? yan : -yan) + .8) / .5)  ; ust = { yonelt: { el: w.el, d: [dx / n, .06 + .10 * Math.max(0, Math.sin(u * 6)), dz / n], kirik: .10 }, w: g * on1 }; if (u < .75 && on1 > .5) bak = h; }
    else if (w.tur === 'bas') ust = r < .5 ? { ad: 'bas', cift: true, kemik: [6, 7, 8, 9, 14, 15, 16, 17], t: .15 + u, w: g } : { ad: 'bas', kemik: [14, 15, 16, 17], t: .10 + u, w: g };
    else if (w.tur === 'ah') ust = { kol: { sol: -.22 - .3 * T3((u - .7) / .6), sag: -.36 - .2 * T3((u - .6 - .3 * r) / .6), kirik: 1.15 - .55 * T3((u - .8) / .6) }, w: g };
    else if (w.tur === 'itiraz') ust = { kol: { sol: 1.75, sag: 1.60 + .1 * r, kirik: .35 }, w: g };
    else if (w.tur === 'yumruk') ust = { ad: 'yumruk', kemik: [14, 15, 16, 17], t: .22 + u * .95, w: g };
    else if (w.tur === 'alkis') { const v = .5 + .5 * Math.sin(u * 15), y = Math.PI - A.yon(id, kis(t)), f = [Math.sin(y), Math.cos(y)], k = [Math.cos(y), -Math.sin(y)], a = .30 + .20 * v; ust = { alkis: { d: (q) => [f[0] * .62 + k[0] * q * .10, -.42, f[1] * .62 + k[1] * q * .10], i: (q) => [f[0] * .55 - k[0] * q * (1.05 - a), .45, f[1] * .55 - k[1] * q * (1.05 - a)] }, w: g }; }
    ust.is = w.tur; return { ust, bak }; } return null; };
}
