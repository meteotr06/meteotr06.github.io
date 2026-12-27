import * as T from '../../lib/three.module.min.js';
import { Birikinti } from '../su.js';
import { YAG } from './yuzey.js';
export class SuHarita {
  constructor(o) { const Z = o.zemin, { nx, nz, c } = Z; this.o = o; this.B = new Birikinti(Z, o.ilk, o.yer); this.v = new Uint8Array(nx * nz); const t = this.doku = new T.DataTexture(this.v, nx, nz, T.RedFormat, T.UnsignedByteType); t.minFilter = t.magFilter = T.LinearFilter; t.unpackAlignment = 1; YAG.yag.value = 1; YAG.suT.value = t; YAG.suA.value.set(Z.x0, Z.z0, 1 / (nx * c), 1 / (nz * c)); this.yaz(0, 0, nx - 1, nz - 1); }
  yaz(a0, b0, a1, b1) { const { nx } = this.o.zemin; for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) { const k = b * nx + a; this.v[k] = Math.max(0, Math.min(255, Math.round((this.B.derin(k) + .06) / .16 * 255))); } this.doku.needsUpdate = true; }
  adim(r) { if (!r) return; const { nx, nz } = this.o.zemin; if (this.B.bosalt(...r)) this.yaz(0, 0, nx - 1, nz - 1); else this.yaz(Math.max(0, r[0] - 1), Math.max(0, r[1] - 1), Math.min(nx - 1, r[2] + 1), Math.min(nz - 1, r[3] + 1)); }
}
