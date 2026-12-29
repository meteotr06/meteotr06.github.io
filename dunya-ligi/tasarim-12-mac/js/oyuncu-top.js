 
import * as T from '../varlik/three.module.min.js?v=145276521864060';
export const TOP_R = .11;
 
const G = (1 + Math.sqrt(5)) / 2, birim = (v) => { const n = Math.hypot(...v); return v.map((x) => x / n); };
export const BES = [[0, 1, G], [0, -1, G], [1, G, 0], [-1, G, 0], [G, 0, 1], [-G, 0, 1]].map(birim), ALTI = [[1, 1, 1], [1, 1, -1], [1, -1, 1], [-1, 1, 1], [1 / G, 0, G], [-1 / G, 0, G], [0, G, 1 / G], [0, G, -1 / G], [G, 1 / G, 0], [G, -1 / G, 0]].map(birim);    
const v3 = (L) => L.map((v) => `vec3(${v.map((x) => x.toFixed(6)).join(',')})`).join(',');
const GLSL = `varying vec3 vT; uniform mat3 normalMatrix; const vec3 BES[6] = vec3[6](${v3(BES)}); const vec3 ALTI[10] = vec3[10](${v3(ALTI)});
/* x: en yakın dikişe uzaklık (yarıçap oranı), y: 1 beşgen */
vec2 panel(vec3 p) { float b1 = -1., b2 = -1., a1 = -1., a2 = -1.; for (int i = 0; i < 6; i++) { float d = abs(dot(p, BES[i])); if (d > b1) { b2 = b1; b1 = d; } else b2 = max(b2, d); } for (int i = 0; i < 10; i++) { float d = abs(dot(p, ALTI[i])); if (d > a1) { a2 = a1; a1 = d; } else a2 = max(a2, d); }
  b1 *= .97415; b2 *= .97415; /* kesik yirmi yüzlüde beşgen düzlemi merkeze biraz daha uzaktır (2,327'ye 2,267) */ float d1 = max(b1, a1), d2 = b1 > a1 ? a1 : max(b1, a2); return vec2((d1 - d2) * (max(b1, d1 == b1 ? 1. : b1) > a2 ? 1.56 : 1.40), step(a1, b1)); }
float cukur(vec3 p) { float d = panel(p).x; return 1. - smoothstep(.0, .055, d); }
float ras3(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }`;
export function topKur() {
  const m = new T.MeshStandardMaterial({ roughness: .42, metalness: 0 }); m.customProgramCacheKey = () => 'mac-top';
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvT = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL).replace('#include <map_fragment>', `vec3 tp = normalize(vT); vec2 pn = panel(tp); float fw = max(fwidth(pn.x), 1e-4), dik = 1. - smoothstep(.010, .010 + fw * 1.5, pn.x), ic_ = smoothstep(.115 - fw, .115 + fw, pn.x), cz = smoothstep(.085 - fw, .085 + fw, pn.x) * (1. - ic_);
      vec3 beyaz = vec3(.80, .81, .81), koyu = vec3(.018, .026, .050); diffuseColor.rgb = mix(beyaz, koyu, pn.y * ic_); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.55, .045, .05), pn.y * cz * .0 + (1. - pn.y) * 0.); diffuseColor.rgb *= 1. - .62 * dik * min(1., .020 / fw + .25); float yk = 1. - smoothstep(.004, .02, length(fwidth(tp))); diffuseColor.rgb *= 1. - yk * .05 * ras3(floor(tp * 130.));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness + .25 * dik;').replace('#include <normal_fragment_maps>', `{ float e_ = .012; vec3 g = vec3(cukur(tp + vec3(e_, 0., 0.)), cukur(tp + vec3(0., e_, 0.)), cukur(tp + vec3(0., 0., e_))) - cukur(tp); g -= tp * dot(g, tp); float kk = 1. - smoothstep(.02, .09, length(fwidth(tp))); normal = normalize(normal + normalMatrix * g * .55 * kk); }`); };
  const M = new T.Mesh(new T.SphereGeometry(TOP_R, 40, 25), m); M.castShadow = M.receiveShadow = true; M.name = 'top'; const q = new T.Quaternion(), e = new T.Vector3(), w = new T.Vector3(); let eski = null;
  return { mesh: M, R: TOP_R, ucgen: M.geometry.index.count / 3, donus: w, koy(p, dt = 0, donus = null) {
    if (eski && dt > 1e-5) { const vx = (p[0] - eski[0]) / dt, vz = (p[2] - eski[2]) / dt; if (Math.hypot(vx, vz) < 60) { if (donus) w.set(donus[0], donus[1], donus[2]); else if (p[1] < TOP_R + .02) w.lerp(e.set(vz / TOP_R, 0, -vx / TOP_R), Math.min(1, dt * 14)); const h = w.length(); if (h > 1e-3) { q.setFromAxisAngle(e.copy(w).divideScalar(h), h * dt); M.quaternion.premultiply(q).normalize(); } } }
    eski = [p[0], p[1], p[2]]; M.position.set(p[0], Math.max(p[1], TOP_R), p[2]); } };
}
