 
import { kosanKur, kosanAdim } from './uc/js/yuruyen.js?v=49434346209524';
import { jest, jestPay, KOL8 } from './uc/js/jest.js?v=49434346209524';
export function kosuSur(q, X, Z, dt, bak, hizli, kes) {
  if (!q.K || kes || Math.hypot(q.K.x - X, q.K.z - Z) > 7) { q.K = kosanKur(X, Z, Math.atan2(bak[0] - X, bak[1] - Z), (q.n * .37) % 1); q.hx = X; q.hz = Z; q.vx = q.vz = 0; return; }
  if (dt <= 0) return; const e = 1 - Math.exp(-dt / .12); q.vx += ((X - q.hx) / dt - q.vx) * e; q.vz += ((Z - q.hz) / dt - q.vz) * e; q.hx = X; q.hz = Z;
  const K = q.K; let vx = q.vx + (X - K.x) * 1.8, vz = q.vz + (Z - K.z) * 1.8; const v = Math.hypot(vx, vz), en = 9.2; if (v > en) { vx *= en / v; vz *= en / v; } const uz = Math.hypot(X - K.x, Z - K.z);
   
  q.dur = q.dur ? !(uz > .55 || Math.hypot(q.vx, q.vz) > .55) : v < .3 && uz < .35; if (q.dur) vx = vz = 0;
   
  q.don = v < (q.don ? 3.6 : 2.8);
   
  let yn = null; if (q.don) { const h = Math.atan2(bak[0] - K.x, bak[1] - K.z), f = q.yn == null ? 9 : Math.abs(((h - q.yn + 9.42478) % 6.28319 + 6.28319) % 6.28319 - 3.14159); if (f > (q.dur ? .61 : .31)) q.yn = h; yn = q.yn; } else q.yn = null;
  kosanAdim(K, Math.min(dt, .12), vx, vz, hizli ? 11 : 8, yn);
}


const yum = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
export function durus(q, top, sutSn, dt) {
  const K = q.K, dx = top[0] - K.x, dz = top[2] - K.z, d = Math.hypot(dx, dz), c = Math.cos(K.yon), s = Math.sin(K.yon), kale = Math.min(top[2], 105 - top[2]), yakin = q.kl ? Math.min(K.z, 105 - K.z) + 34 : 30, gec = .16 + ((q.n * .37) % 1) * .24;
  let h = 0; if (!K.vur) { if (sutSn != null && sutSn > gec && d < 34) h = 1; else if (kale < yakin && d < (q.kl ? 40 : 22)) h = q.kl ? .85 : .5 + .3 * ((q.n * .61) % 1); h *= 1 - yum((Math.hypot(q.vx || 0, q.vz || 0) - 1.6) / 2.6); }
   
  const r = (k) => (q.n * k + .13) % 1, v = Math.hypot(q.vx || 0, q.vz || 0), yv = 1 - yum((v - 1.4) / 2.2); if (!q.kl && !K.vur && d > 2.5) h = Math.max(h, (.30 + .28 * r(.61)) * yv * (1 - yum((d - 32) / 14)));
  q.haz = q.haz == null || dt < 0 ? h : q.haz + (h - q.haz) * (1 - Math.exp(-Math.min(dt, .12) / .22)); const w = q.haz; if (!K.vur) K.karsH = Math.max(K.karsH || 0, (.35 + .5 * r(.43)) * w);
   
  q.jz = (q.jz ?? r(.77) * 14) + Math.max(0, Math.min(dt, .12)); const tur = 13 + 7 * r(.29), ad = d < 34 ? 'isaret' : 'belde', su = ad === 'isaret' ? 1.5 : 4.5; if (q.jz > tur) { q.jz = 0; q.jad = !q.kl && v < 1.6 && d > 7 && h < .62 && !K.vur ? ad : null; q.jsu = su; }
  q.js = (q.js ?? 1) + ((v < 2.2 && h < .7 && !K.vur ? 1 : 0) - (q.js ?? 1)) * (1 - Math.exp(-Math.min(Math.max(dt, 0), .12) / .15)); const jw = q.jad ? jestPay(q.jz, q.jsu) * q.js : 0;
  return { egil: (q.kl ? .22 : .17) * w, comel: (q.kl ? .085 : .062) * w, bak: d > .7 ? [c * dx - s * dz, Math.max(.2, top[1]), s * dx + c * dz] : null, ust: jw > .004 ? { q: jest(q.jad, q.jz).q, w: jw, L: KOL8 } : undefined };
}
