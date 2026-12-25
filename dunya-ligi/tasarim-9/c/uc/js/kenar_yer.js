

import { zar } from './cekis.js?v=95791071350724';
export const PANO = { z: -5.72, zUzak: 110.7, x: 38.2, boy: .95 }, DUVAR = { z: -8.5, zUzak: 113.5, x: 41.2 };
export function kenarYerleri(tohum = 5) {
  const r = zar(tohum), s = (v, e) => v + (r() - .5) * 2 * e, L = [], ekle = (tur, x, z, yon) => L.push({ tur, x: +x.toFixed(2), z: +z.toFixed(2), yon, r: r() });
    const don = () => { const u = r() * 2; return (u < 1 ? -1 : 1) * (.25 + u % 1); };
   
  for (const uc of [0, 1]) {
    const Z = (z) => (uc ? 105 - z : z), Y = (a) => (uc ? Math.PI - a : a), gor = () => Math.floor(r() * 3);
    for (const x of [-31, -22.5, -14, -5.5, 3.5, 12.5, 21, 29.5]) ekle(gor(), s(x, 1.3), Z(s(-7.72, .16)), Y(Math.PI + don()));
    const foto = [-20.4, -18.9, -16.1, -14.6, -12.9, -9.6, 8.7, 10.3, 13.0, 14.7, 17.6, 19.0, 21.3]; for (const [i, x] of foto.entries()) ekle(3 + (i + uc) % 2, s(x, .22), Z(s(-6.6, .07)), Y(-x / 60 + (r() - .5) * .3));
    for (const [i, x] of [-24.6, 25.2].entries()) ekle(7, x, Z(-7.0), Y(-x / 45 + (i ? -.05 : .05)));
    for (const [i, x] of [-23.2, 27.4].entries()) ekle(5 + (i + uc) % 2, x, Z(-5.1), Y(0));
  }
   
  for (const y of [-1, 1]) {
    for (let i = 0; i < 9; i++) ekle(Math.floor(r() * 3), y * s(40.15, .12), s(5 + i * 11.8, 1.6), y * (Math.PI / 2 + don()));
    for (const [i, z] of [13, 38, 66, 91].entries()) ekle(5 + (i + (y > 0 ? 1 : 0)) % 2, y * 37.45, s(z, 1.5), -y * Math.PI / 2);
  }
  return L;
}
