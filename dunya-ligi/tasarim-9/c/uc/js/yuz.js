

const kr = (x) => { const s = Math.sin(x * 12.9898 + 4.1414) * 43758.5453; return s - Math.floor(s); }, S3 = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
export const KIRP = { kapa: .06, dur: .04, ac: .10 };            
export const yuzKur = (no) => ({ no, w: [.45, 0, 0, 0, 0], t: kr(no) * 40, n: 0, kir: -1, sonraki: .4 + 3.2 * kr(no + 7.3) });
 
export function yuzAdim(Y, dt, hal = 'odak', caba = 0, sabit = false) {
  Y.t += dt; const w = Y.w, a = kr(Y.no + 3.1), dal = .5 + .5 * Math.sin(Y.t * (3.6 + 1.6 * a) + Y.no * 2.1);
  const b = kr(Y.no + 11.7)  , h = hal === 'sevinc' ? [0, (.10 + .24 * b) * dal, .34 + .20 * b + .30 * dal, 0] : hal === 'uzuntu' ? [.12 * dal, .30 * caba, 0, .86 + .14 * dal] : hal === 'sakin' ? [.18, .5 * caba, 0, 0] : [.62 + .28 * a, 0, 0, 0]; if (hal === 'odak') { h[1] = caba * (.80 + .20 * dal); h[0] *= 1 - .7 * caba; }
  const hiz = [6, 11, 12, 4.2]; for (let i = 0; i < 4; i++) w[i] += (h[i] - w[i]) * (1 - Math.exp(-dt * (h[i] > w[i] ? hiz[i] : 5.5)));
  if (Y.kir < 0) { if ((Y.sonraki -= dt * (hal === 'odak' ? .75 : 1)) <= 0 && !sabit) { Y.kir = 0; Y.n++; Y.sonraki = 1.9 + 4.6 * kr(Y.no * 3.7 + Y.n * 1.93); } } else { Y.kir += dt; const { kapa, dur, ac } = KIRP; w[4] = Y.kir < kapa ? S3(Y.kir / kapa) : Y.kir < kapa + dur ? 1 : 1 - S3((Y.kir - kapa - dur) / ac); if (Y.kir >= kapa + dur + ac) { Y.kir = -1; w[4] = 0; } }   if (hal === 'sevinc' || w[2] > .05) w[4] = Math.max(w[4], .17 * w[2]); else if (Y.kir < 0) w[4] = 0; return w;
}
 
export const kosuCaba = (v) => S3((v - 4.4) / 3.2);
