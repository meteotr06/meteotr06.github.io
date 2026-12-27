import * as T from '../../lib/three.module.min.js';
import { IS } from '../../veri/is.js';
export function eskiBoru(o) {
  const E = o.eski; if (!E) return null; const C = IS.cukur, L = C.z1 - C.z0 + 1.2, g = new T.Group(), m = new T.MeshStandardMaterial({ color: '#4a3024', roughness: .95, metalness: .15 });
  const p = (r, boy, z) => { const a = new T.Mesh(new T.CylinderGeometry(r, r, boy, 20, 1), m); a.rotation.x = Math.PI / 2; a.position.z = z; a.castShadow = a.receiveShadow = true; g.add(a); }; p(E.r, L, 0); for (const z of [-.7, .75]) p(E.r * 1.45, .13, z);
  g.position.set(E.x, E.y, 0); g.guncelle = () => { g.visible = !!o.eski?.var && (o.zemin.yuk(E.x, 0) < E.y + E.r + .25 || o.eski.t > 0); }; g.guncelle(); return g;
}
