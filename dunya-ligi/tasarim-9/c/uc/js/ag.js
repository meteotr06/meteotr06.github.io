

import * as T from '../varlik/three.module.min.js?v=95791071350724';
import { KALE, arkaAg, R } from './fizik.js?v=95791071350724';

const DX = KALE.yari + KALE.direk, DY = KALE.ust + KALE.direk, GOZ = 0.12;

function agDokusu() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#fff'; g.lineWidth = 3.2;
  for (let i = 0; i <= 4; i++) { const q = i * 64; g.beginPath(); g.moveTo(q, 0); g.lineTo(q, 256); g.moveTo(0, q); g.lineTo(256, q); g.stroke(); }
  g.fillStyle = '#fff'; for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) { g.beginPath(); g.arc(i * 64, j * 64, 4.2, 0, 7); g.fill(); }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t;
}

 
class Yuzey {
  constructor(nx, ny, yer, sabit, malzeme) {
    this.nx = nx; this.ny = ny; const n = (nx + 1) * (ny + 1); this.n = n; this.dur = new Float32Array(n * 3); this.d = new Float32Array(n * 3); this.h = new Float32Array(n * 3); this.sabit = new Uint8Array(n); const uv = new Float32Array(n * 2), ind = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const k = j * (nx + 1) + i, q = yer(i / nx, j / ny); this.dur.set(q.p, k * 3); uv.set([q.u / (GOZ * 4), q.v / (GOZ * 4)], k * 2); this.sabit[k] = sabit(i, j, nx, ny) ? 1 : 0; if (i < nx && j < ny) ind.push(k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1); }
    const g = new T.BufferGeometry(); this.poz = new T.BufferAttribute(new Float32Array(this.dur), 3); this.poz.setUsage(T.DynamicDrawUsage); g.setAttribute('position', this.poz); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(ind); this.ag = new T.Mesh(g, malzeme); this.ag.frustumCulled = false; this.enerji = 0; this.k = 980 * (nx / 28) ** 2;
  }
   
  ger(px, py, pz, nx, ny, nz, derin) {
    const g = 0.34 + 1.15 * derin, cek = Math.min(0.42, derin * 0.62); let v = 0;
    for (let k = 0; k < this.n; k++) { if (this.sabit[k]) continue; const o = k * 3, dx = this.dur[o] - px, dy = this.dur[o + 1] - py, dz = this.dur[o + 2] - pz, c = dx * nx + dy * ny + dz * nz, r = Math.sqrt(Math.max(0, dx * dx + dy * dy + dz * dz - c * c)); if (r > g) continue; const f = 1 - r / g, h = derin * f * f * (1.6 - 0.6 * f), m = this.d[o] * nx + this.d[o + 1] * ny + this.d[o + 2] * nz; if (m < h) { const e = h - m, i = cek * f * (1 - f) * 2.2 * Math.min(1, e / (h || 1) + 0.25); this.d[o] += nx * e - (dx - nx * c) * i; this.d[o + 1] += ny * e - (dy - ny * c) * i; this.d[o + 2] += nz * e - (dz - nz * c) * i; v = Math.max(v, e); } }
    if (v > 0) this.enerji = 1;
  }
  adim(dt) {
    if (this.enerji < 1e-5) return false; const { d, h, nx, ny, sabit } = this, W = nx + 1; let en = 0;
    for (let k = 0; k < this.n; k++) { if (sabit[k]) continue; const i = k % W, j = (k / W) | 0, o = k * 3; for (let c = 0; c < 3; c++) { const m = d[o + c]; let s = 0, a = 0; if (i > 0) { s += d[o - 3 + c]; a++; } if (i < nx) { s += d[o + 3 + c]; a++; } if (j > 0) { s += d[o - W * 3 + c]; a++; } if (j < ny) { s += d[o + W * 3 + c]; a++; } h[o + c] += (this.k * (s / a - m) - 16 * m - 1.9 * h[o + c]) * dt; } }
    for (let o = 0; o < this.n * 3; o++) { d[o] += h[o] * dt; const e = Math.abs(d[o]); if (e > en) en = e; }
    this.enerji = en < 0.0015 ? 0 : en; return true;
  }
  yaz() { const p = this.poz.array; for (let o = 0; o < this.n * 3; o++) p[o] = this.dur[o] + this.d[o]; this.poz.needsUpdate = true; }
  sifirla() { this.d.fill(0); this.h.fill(0); this.enerji = 0; this.yaz(); }
}

export function agKur() {
  const grup = new T.Group(), doku = agDokusu(), mal = new T.MeshBasicMaterial({ forceSinglePass: true, color: 0xdfe8ee, alphaMap: doku, transparent: true, opacity: 0.92, depthWrite: false, side: T.DoubleSide });
   
  const L1 = Math.hypot(KALE.derinUst, 0.1), L2 = Math.hypot(DY - 0.1, KALE.derinAlt - KALE.derinUst), L = L1 + L2;
  const arka = new Yuzey(44, 32, (a, b) => { const s = b * L, x = -DX + 2 * DX * a, sark = 0.07 * Math.sin(Math.PI * a) * Math.sin(Math.PI * Math.min(1, s / L1)); const p = s < L1 ? [x, DY - 0.1 * (s / L1) - sark, -KALE.derinUst * (s / L1)] : [x, (DY - 0.1) * (1 - (s - L1) / L2), -KALE.derinUst - (KALE.derinAlt - KALE.derinUst) * (s - L1) / L2]; return { p, u: x, v: s }; }, (i, j, nx, ny) => j === 0 || j === ny || ((i === 0 || i === nx) && j < 14), mal);
  const yan = (y) => new Yuzey(10, 10, (a, b) => { const h = DY * b, z = arkaAg(Math.min(h, KALE.ust)) * a; return { p: [y * DX, h, z], u: z, v: h }; }, (i, j, nx) => i === 0 || i === nx || j === 0, mal);
  const sol = yan(-1), sag = yan(1), Y = [arka, sol, sag]; for (const q of Y) grup.add(q.ag);
  let artan = 0;
  return {
    grup, sifirla() { for (const q of Y) q.sifirla(); },
    enerji: () => Math.max(...Y.map((q) => q.enerji)),
    guncelle(dt, top) {
      artan = Math.min(artan + dt, 0.05); const p = top.p; let is = false;
      const it = () => {
        if (top.icerde) {
          const eg = (KALE.derinAlt - KALE.derinUst) / KALE.ust, b = Math.hypot(1, eg), da = (arkaAg(p[1]) - (p[2] - R)) / b; if (da > 0) arka.ger(p[0], p[1], arkaAg(p[1]), 0, eg / b, -1 / b, da);
          const yx = Math.abs(p[0]) + R - DX; if (yx > 0) (p[0] < 0 ? sol : sag).ger(Math.sign(p[0]) * DX, p[1], p[2], Math.sign(p[0]), 0, 0, yx);
          const yy = p[1] + R - (DY - 0.02); if (yy > 0) arka.ger(p[0], DY, p[2], 0, 1, 0, yy);
        } else if (p[2] < 0 && p[2] > -KALE.derinAlt && !top.agizda) {
          const yx = DX - (Math.abs(p[0]) - R); if (yx > 0 && yx < 0.9 && p[1] < DY && Math.abs(p[0]) > KALE.yari - 0.4) (p[0] < 0 ? sol : sag).ger(Math.sign(p[0]) * DX, p[1], p[2], -Math.sign(p[0]), 0, 0, yx);
          const c = DY + R - p[1]; if (c > 0 && c < 0.6 && Math.abs(p[0]) < DX && p[2] > -KALE.derinUst) arka.ger(p[0], DY, p[2], 0, -1, 0, c);
        }
      };
      while (artan >= 1 / 120) { artan -= 1 / 120; it(); for (const q of Y) if (q.adim(1 / 120)) is = true; }
      if (is) for (const q of Y) q.yaz(); return is;
    }
  };
}
