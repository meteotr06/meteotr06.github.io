

const uc = (x, y, h) => [y - 34, h, 105 - x], yum = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
export const SR = { sure: 9.4, y: 44, ara: .84, ic: 1.55, hiz: 1.5, dur: 4, genis: 4.3, ev: 6.85 };
export function seremoniKur(J, sira = {}) {
   
  const yol = (x, yon, g) => { const d = SR.dur + g, N = [], kalan = (t) => (t >= d ? 0 : t > d - 1.1 ? SR.hiz * (d - t) ** 2 / 2.2 : SR.hiz * (d - .55 - t)); for (let t = 0; t < d + .3; t += .2) N.push([+t.toFixed(2), x - yon * kalan(t), SR.y]); for (let t = d + .6; t < SR.sure - .3; t += .6) N.push([+t.toFixed(2), x, SR.y]); return [...N, [SR.sure, x, SR.y]]; };
  const dizi = (h) => J.kisiler.filter((k) => k.takim === h).sort((a, b) => (sira[a.oid] ?? 99) - (sira[b.oid] ?? 99) || a.no - b.no), K = [];
  for (const [h, yon] of [['e', 1], ['r', -1]]) dizi(h).forEach((k, i) => K.push({ ...k, kat: 'A', son: 'dur', yol: yol(52.5 - yon * (SR.ic + SR.ara * i), yon, .02 * ((i * 7) % 5)) }));
  const hk = J.kisiler.find((k) => k.id === 'hakem'); K.push({ ...hk, son: 'dur', yol: [[0, 52.5, SR.y - 2.4], [1.4, 52.5, SR.y - .7], [2.2, 52.5, SR.y], [3, 52.5, SR.y], [SR.sure, 52.5, SR.y]] });
  const kl = K.find((k) => k.gorev === 'kaleci' && k.takim === 'e') || K[0];
  return { ad: 'seremoni', seremoni: true, golcu: K[0].id, sure: [0, SR.sure], takimlar: J.takimlar, kisiler: K, kaleci: { id: kl.id, taraf: 'sag', yerelX: 1, hamle: 1e3, uzanma: 1e3, yana: 0, y: .6, tut: false }, top: { yaricap: J.top.yaricap, dokunuslar: [{ t: 0, tur: 'bekle', kim: null, top: [52.5, 400, J.top.yaricap] }] }, bag: { yari: 1, sn: 0, dk: 0 } };
}
export function seremoniKam(t, dik = false) {
  if (t < SR.genis && dik) { const u = yum(t / SR.genis), x = 52.5 - 5.5 + 10 * u; return { plan: 'duran', yer: uc(x, SR.y + 19, 2.6), bak: uc(x, SR.y, 1.2), aci: 38, near: .8, far: 340 }; }
  if (t < SR.genis) { const u = yum(t / SR.genis); return { plan: 'duran', yer: uc(52.5 - 9 + 3 * u, SR.y + 17 - 2.5 * u, 2.9 - .5 * u), bak: uc(52.5 - .6 * (1 - u), SR.y, 1.15), aci: dik ? 52 : 34, near: .8, far: 340 }; }
  const ev = t < SR.ev, u = ev ? (t - SR.genis) / (SR.ev - SR.genis) : (t - SR.ev) / (SR.sure - SR.ev), s = ev ? -1 : 1, x = 52.5 + s * (SR.ic + SR.ara * (8.6 - 6.2 * u));  
  return { plan: 'duran', yer: uc(x + s * .9, SR.y + 4.3, 1.62), bak: uc(x - s * .5, SR.y, 1.4), aci: dik ? 34 : 23, near: .5, far: 340 };
}
