import * as T from '../../lib/three.module.min.js';
import { MAKINE as M } from '../../veri/makine.js';
import { gurultu, sinir, yumusak } from '../hesap.js';
export class PaletDibi {
  constructor(mal) {
    const N = 120, K = 7, P = [], H = [], I = [], y0 = M.palet.pabuc / 2, B = 1.86; let s = 0;
    for (let t = 0; t < 2; t++) for (const yan of [-1, 1]) { const w0 = (t ? 1 : -1) * M.palet.iz / 2, f = 11 + t * 17 + (yan + 1) * 9;
      for (let i = 0; i <= N; i++) { const u = (i / N * 2 - 1) * B, uc = yumusak(B, B - .22, Math.abs(u)), g = gurultu(u * 1.7 + f, f), k = gurultu(u * 6.5 + f, f + 4), h = uc * (.018 + sinir((g - .20) * 2.4, 0, 1) * (.030 + .060 * k)), en = .11 + .24 * g + .07 * k;
        for (let j = 0; j < K; j++) { const q = j / (K - 1), pr = q < .25 ? .72 + .28 * Math.sin(q / .25 * Math.PI / 2) : Math.cos((q - .25) / .75 * Math.PI / 2) ** 1.25, n = gurultu(u * 21 + f, q * 5 + f) - .5; P.push(u + n * .012, -.03 + (h + .03) * pr + n * .020 * uc * Math.min(1, h * 25), w0 + yan * (y0 - .035 + (en + .035) * q)); H.push(Math.round((26 + 58 * k) * (1 - q) ** .8), 190, Math.round(120 * k * k));   } }
      for (let i = 0; i < N; i++) for (let j = 0; j < K - 1; j++) { const a = s + i * K + j, b = a + 1, c = a + K, d = c + 1; I.push(...(yan > 0 ? [a, b, c, b, d, c] : [a, c, b, b, c, d])); } s += (N + 1) * K; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('hal', new T.BufferAttribute(Uint8Array.from(H), 3, true)); g.setIndex(I); g.computeVertexNormals(); this.ag = new T.Mesh(g, mal); this.ag.castShadow = this.ag.receiveShadow = true; this.k = 1;
  }
  adim(o, dt) { const yurur = Math.abs(o.vy || 0) + Math.abs(o.wy || 0) > .01 || (o.burun || 0) > .004; this.k = sinir(this.k + (yurur ? -dt * 3 : dt * .7), 0, 1); this.ag.visible = this.k > .02; this.ag.scale.y = Math.max(.02, this.k); this.ag.position.y = -.03 * (1 - this.k); }
}
