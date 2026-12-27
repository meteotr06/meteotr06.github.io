import * as T from '../../lib/three.module.min.js';
import { UZAK, HACIM, GG } from './yuzey.js';
const KATMAN = 31;
const derinlik = (m, H) => { const del = m.alphaTest > 0 || m.alphaHash, k = del ? m.uuid : ''; if (!H.has(k)) { const d = new T.MeshDepthMaterial({ side: T.DoubleSide }); d.colorWrite = false; if (del) { d.map = m.map; d.alphaMap = m.alphaMap; d.alphaTest = (m.alphaTest || .5) * .65;   } H.set(k, d); } return H.get(k); };
export class UzakGolge {
  constructor(r, gunYon, o = {}) {
    this.r = r; const z = this.yon = new T.Vector3().copy(gunYon).normalize(), B = this.kutu = o.kutu || [-40, -2, -80, 30, 22, 80]; const x = new T.Vector3(0, 0, 1).addScaledVector(z, -z.z).normalize(), y = new T.Vector3().crossVectors(z, x);
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9], v = new T.Vector3(); for (let i = 0; i < 8; i++) { v.set(B[i & 1 ? 3 : 0], B[i & 2 ? 4 : 1], B[i & 4 ? 5 : 2]); [x, y, z].forEach((e, j) => { const d = v.dot(e); a[j] = Math.min(a[j], d); b[j] = Math.max(b[j], d); }); }
    const en = b[0] - a[0], boy = b[1] - a[1], der = this.der = b[2] - a[2], k = o.kare || 2048, uzun = en > 2 * boy && k * 2 <= r.capabilities.maxTextureSize; this.w = uzun ? k * 2 : k; this.h = uzun ? k / 2 : k;
    const c = this.kam = new T.OrthographicCamera(-en / 2, en / 2, boy / 2, -boy / 2, 0, der); c.position.set(0, 0, 0).addScaledVector(x, (a[0] + b[0]) / 2).addScaledVector(y, (a[1] + b[1]) / 2).addScaledVector(z, b[2]); c.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)); c.layers.set(KATMAN); c.updateMatrixWorld(true); c.updateProjectionMatrix();
    this.hedef = new T.WebGLRenderTarget(this.w, this.h, { format: T.RedFormat, type: T.UnsignedByteType, minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false, depthTexture: new T.DepthTexture(this.w, this.h, T.UnsignedShortType) });
    const tx = this.tx = en / this.w, ty = this.ty = boy / this.h, h = Math.hypot(tx, ty) / 2, D = (.01 + der / 65535) / der;
    const g = o.gun, s = g ? g.shadow.camera : { left: -17, right: 17, top: 15, bottom: -15, near: 22, far: 76 }, gy = g ? g.position : v.set(1, 0, -.5).addScaledVector(z, 48);
    this.M = new T.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse); this.uzK = new T.Vector4(1, Math.min(16, o.ornek || 16), h, D); this.uzE = new T.Vector4(1 / en, 1 / boy, der, (b[2] - (gy.dot(z) - s.near) + .05) / der); this.uzY = new T.Vector4(s.right - s.left, s.top - s.bottom, s.far - s.near, 1.1 * Math.max(tx, ty)); this.say = 0;
  }
  ciz(sahne, gizle = []) {
    const r = this.r, G = new Set(gizle), L = [], H = this.mal ??= new Map(); sahne.updateMatrixWorld(true); const gez = a => { if (!a.visible || G.has(a)) return; if (a.isMesh && a.castShadow && a.userData.uzakGolge !== false && !(a.isInstancedMesh && !a.count)) L.push([a, a.material, a.layers.mask]); for (const c of a.children) gez(c); }; gez(sahne);
    const hd = r.getRenderTarget(), oto = r.autoClear, go = r.shadowMap.autoUpdate, gi = r.shadowMap.needsUpdate, ar = sahne.background, us = sahne.overrideMaterial; let kirik = null;
    try { for (const [a, m] of L) { a.layers.enable(KATMAN); if (a.customDepthMaterial) a.customDepthMaterial.side = T.DoubleSide; a.material = a.customDepthMaterial || (Array.isArray(m) ? m.map(q => derinlik(q, H)) : derinlik(m, H)); }
      sahne.background = null; sahne.overrideMaterial = null; r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = false; r.autoClear = true; r.setRenderTarget(this.hedef); r.render(sahne, this.kam); } catch (e) { kirik = e; }
    for (const [a, m, k] of L) { a.material = m; a.layers.mask = k; } sahne.background = ar; sahne.overrideMaterial = us; r.shadowMap.autoUpdate = go; r.shadowMap.needsUpdate = gi; r.autoClear = oto; r.setRenderTarget(hd); if (kirik) throw kirik;
    this.say = L.length; this.ac(); return this.say; }
  ac() { UZAK.uzT.value = this.hedef.depthTexture; UZAK.uzM.value.copy(this.M); UZAK.uzK.value.copy(this.uzK); UZAK.uzE.value.copy(this.uzE); UZAK.uzY.value.copy(this.uzY); }
  kapat() { UZAK.uzK.value.x = 0; UZAK.uzT.value = null; }
  birak() { this.kapat(); this.hedef.depthTexture.dispose(); this.hedef.dispose(); for (const m of this.mal?.values() || []) m.dispose(); this.mal = null; }
}
export const birlestir = (eski, b) => { const { nx, ny, nz } = GG, W = 36 + nx * 3, Y = 11, Z = 138, d = new Uint16Array(W * Y * Z * 4), yk = T.DataUtils.toHalfFloat; if (eski.length !== 36 * Y * Z * 4) throw new Error('hacim boyu beklenmiyor'); if (b.length !== nx * ny * nz * 24) throw new Error('gokgor boyu beklenmiyor');
  for (let z = 0; z < Z; z++) for (let y = 0; y < Y; y++) d.set(eski.subarray((z * Y + y) * 144, (z * Y + y) * 144 + 144), (z * Y + y) * W * 4);
  for (let k = 0, i = 0; k < 6; k++) for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++, i += 4) { const q = (((z + (k / 3 | 0) * nz) * Y + y) * W + 36 + k % 3 * nx + x) * 4, f = Math.pow(2, b[i + 3] - 136); for (let c = 0; c < 3; c++) d[q + c] = yk(b[i + c] * f); d[q + 3] = 15360; } return { d, W, Y, Z }; };
export async function gokGor(guc = 1) { const e = HACIM.value; if (!e) throw new Error('once hacim()'); if (e.image.width === 36) { const c = await fetch(new URL('../../varlik/gercek/gokgor.bin', import.meta.url).href); if (!c.ok) throw new Error('yok: gokgor.bin'); const { d, W, Y, Z } = birlestir(e.image.data, new Uint8Array(await c.arrayBuffer())), t = new T.Data3DTexture(d, W, Y, Z); t.format = T.RGBAFormat; t.type = T.HalfFloatType; t.minFilter = t.magFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; HACIM.value = t; e.dispose(); } UZAK.gkA.value = guc; }
