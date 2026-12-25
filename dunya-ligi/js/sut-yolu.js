

const BOY = 105, EN = 68, DIREK = 3.66, UST = 2.44, G = 9.81;
const say = (e, n) => { const x = Math.sin((e.sn || 0) * 12.9898 + (e.x || 0) * 78.233 + (e.y || 0) * 37.719 + n * 311.7) * 43758.5453; return x - Math.floor(x); };
 
export function sutYolu(e, sag) {
  const ex = e.x ?? (sag ? 88 : 17), ey = e.y ?? EN / 2, gx = sag ? BOY : 0, yn = sag ? 1 : -1, r = say(e, 1), r2 = say(e, 2), r3 = say(e, 3), yan = r3 < .5 ? -1 : 1, D = Math.hypot(gx - ex, EN / 2 - ey), kafa = e.vucut === 'kafa';
  let ara = null, x = gx, y, z, hiz = kafa ? 12 + 4 * r2 : D < 9 ? 17 + 5 * r2 : 20 + 7 * r2;
  if (e.sonuc === 'blok') { const b = Math.min(3, D * .6), k = b / Math.max(.1, D); x = ex + (gx - ex) * k; y = ey + (EN / 2 - ey) * k; z = .25 + .6 * r; hiz = Math.max(hiz, 18); }
  else if (e.sonuc === 'gol' || e.sonuc === 'kendiKalesine') {  
    const dx = Math.max(.6, Math.abs(gx - ex)), dar = Math.abs(EN / 2 - ey) / dx > 1.1, yl = (dar ? Math.sign(ey - EN / 2) : yan) * (dar ? 2 + 1.2 * r : .7 + 2.45 * Math.sqrt(r)), eg = (EN / 2 + yl - ey) / dx, son = eg > 0 ? 3.5 : -3.5, der = eg ? Math.min(1.4, (son - yl) / eg) : 1.4;
    x = gx + der * yn; y = EN / 2 + yl + eg * der; const uz = Math.hypot(x - ex, y - ey), pay = dx / (dx + der), gz = kafa ? 1.9 : .11;
     
    const an = der < .6 ? 0 : (1.3 - Math.sqrt(1.69 - 1.2 * pay)) / .6, enc = () => { const T1 = Math.hypot(gx - ex, EN / 2 + yl - ey) / hiz, Tt = der < .6 ? T1 + .06 : uz / hiz, u = der < .6 ? T1 / Tt : an; return (2.2 - G / 2 * Tt * Tt * u * (1 - u) - gz * (1 - u)) / u; };
    while (enc() < .13 && hiz < 24) hiz *= 1.05;  
    z = Math.max(.13, Math.min(.13 + 2.05 * r2 * r2, enc()));
     
    if (der < .6) { const T1 = Math.hypot(gx - ex, EN / 2 + yl - ey) / hiz; ara = { x: gx, y: EN / 2 + yl, T: T1 }; x = gx + .6 * yn; y = EN / 2 + yl + Math.sign(eg) * .5; } }
  else if (e.sonuc === 'kurtaris') { y = EN / 2 + yan * (.2 + 2.3 * r); z = .15 + 1.75 * r2 * say(e, 4); }
  else if (e.sonuc === 'direk') { y = EN / 2 + (ey > EN / 2 ? DIREK : -DIREK); z = .5 + 1.5 * r; }
  else if (r < .45) {
     
    const dx = Math.max(.6, Math.abs(gx - ex)), der = 6 + 2 * say(e, 5), yl = yan * 3.4 * r3, z0 = kafa ? 1.9 : .11;
    x = gx + der * yn; y = EN / 2 + yl + Math.max(-6, Math.min(6, (EN / 2 + yl - ey) / dx * der));
    const u = (1.3 - Math.sqrt(1.69 - 1.2 * dx / (dx + der))) / .6, Tt = Math.hypot(x - ex, y - ey) / hiz;
    z = Math.max(.5, Math.min(10, (UST + .45 + 3.2 * r2 * Math.min(1, dx / 16) - z0 * (1 - u) - G / 2 * Tt * Tt * u * (1 - u)) / u)); }            
  else { y = EN / 2 + yan * (DIREK + .5 + 6 * r2); z = .13 + 2.6 * say(e, 4); }           
  const T = ara ? ara.T + .06 : Math.max(.12, Math.hypot(x - ex, y - ey) / hiz); return { x, y, z, T, ara, hiz, yer: z < .32 && !kafa, z0: kafa ? 1.9 : .11 };
}
 
export function sutZ(q, s) {
  if (s <= 0) return q.z0; if (s < q.T) { const u = s / q.T; return q.yer ? .11 : Math.max(.11, q.z0 + (q.z - q.z0) * u + G / 2 * q.T * q.T * u * (1 - u)); }
  let t = s - q.T, h = q.z - .11, t0 = Math.sqrt(2 * h / G); if (t < t0) return .11 + h - G / 2 * t * t; t -= t0; let v = G * t0 * .55;
  for (let i = 0; i < 4 && v > .4; i++) { const d = 2 * v / G; if (t < d) return .11 + v * t - G / 2 * t * t; t -= d; v *= .55; } return .11;
}
