// Elle ışık ve renk: parlaklık, kontrast, canlılık, sıcaklık. Her biri −100 ile 100 arası; 0 çekimin kendisi.
export const ISIK = [['p', 'Parlaklık'], ['k', 'Kontrast'], ['c', 'Canlılık'], ['s', 'Sıcaklık']];
const tam = (x) => Math.max(-100, Math.min(100, Math.round(+x || 0)));
// Yalnız sıfırdan farklı ve geçerli sayılar kalır; hepsi sıfırsa null.
export const isikOku = (o) => { const y = {}; for (const [k] of ISIK) { const v = tam(o?.[k]); if (v) y[k] = v; } return Object.keys(y).length ? y : null; };
export const isikSuz = (o) => !o ? '' : [o.p && `brightness(${(1 + o.p * (o.p > 0 ? .005 : .006)).toFixed(3)})`, o.k && `contrast(${(1 + o.k * .004).toFixed(3)})`, o.c && `saturate(${(1 + o.c * (o.c > 0 ? .008 : .01)).toFixed(3)})`].filter(Boolean).join(' ');
// Sıcaklık: karşı rengi kısar; sıcakta mavi, soğukta kırmızı azalır.
export const isikTon = (o) => { if (!o?.s) return ''; const a = Math.abs(o.s) / 100; return o.s > 0 ? `rgb(255,${Math.round(255 - 22 * a)},${Math.round(255 - 74 * a)})` : `rgb(${Math.round(255 - 74 * a)},${Math.round(255 - 18 * a)},255)`; };
