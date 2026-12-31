

import * as T from '../varlik/three.module.min.js?v=27256664412702';
 
const KUTU = { pc: [36, 18, 36], tel: [34, 16, 34] }, UZAK = { pc: 20, tel: 32 };
export function havaKur({ tur, kademe = 'pc', cim = null, ruzgar = 10 }) {
  const kar = tur === 'kar'; if (tur !== 'yagmur' && !kar) return null;
  const tel = kademe !== 'pc', n = kar ? (tel ? 6500 : 11000) : (tel ? 6500 : 11000), kat = kar ? 1 : 2, toh = new Float32Array(n * kat * 3), uc = new Float32Array(n * kat); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) { const a = [r(), r(), r()]; for (let k = 0; k < kat; k++) { toh.set(a, (i * kat + k) * 3); uc[i * kat + k] = k; } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(toh, 3)); g.setAttribute('uc', new T.BufferAttribute(uc, 1));
  const ru = Math.min(6, ruzgar / 3.6 * .4), U = { zaman: { value: 0 }, orta: { value: new T.Vector3() }, hiz: { value: kar ? new T.Vector3(ru * .5, -1.2, .3) : new T.Vector3(ru, -9, ru * .3) }, kutu: { value: new T.Vector3(...KUTU[tel ? 'tel' : 'pc']) }, boy: { value: 700 } };
  const m = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: `attribute float uc; uniform float zaman, boy; uniform vec3 orta, hiz, kutu; varying float vA;
    void main() { vec3 v = hiz * (.8 + .4 * fract(position.x * 37.)), k = orta - kutu * .5, p = position * kutu + v * zaman; ${kar ? 'p.x += .35 * sin(zaman * 1.3 + position.y * 40.); p.z += .35 * cos(zaman * 1.1 + position.x * 40.);' : ''}
      p = k + mod(p - k, kutu); ${kar ? '' : 'p -= v * .020 * uc;'} vec4 g = viewMatrix * vec4(p, 1.); float d = -g.z; vec3 e = abs(p - orta) / (kutu * .5);
      vA = smoothstep(1.5, 5., d) * (1. - smoothstep(.8, 1., max(e.x, max(e.y, e.z)))) * step(0., p.y) * ${kar ? '.75' : `(${tel ? '.46' : '.30'} - .20 * uc) * (.45 + .55 * fract(position.z * 51.))`}; gl_Position = projectionMatrix * g; ${kar ? 'gl_PointSize = clamp(boy * projectionMatrix[1][1] * .5 * (.014 + .016 * fract(position.z * 23.)) / max(d, .5), 1.4, 5.5);' : ''} }`,
    fragmentShader: `varying float vA; void main() { float a = vA; ${kar ? 'a *= smoothstep(.5, .15, length(gl_PointCoord - .5));' : ''} if (a < .01) discard; gl_FragColor = vec4(${kar ? '.80, .84, .90' : '.62, .70, .80'}, a); }` });
  const ag = kar ? new T.Points(g, m) : new T.LineSegments(g, m); ag.frustumCulled = false; ag.renderOrder = 20; ag.name = 'hava';
  if (cim) { const C = cim.U; if (kar) { C.taban.value.lerp(new T.Vector3(.40, .43, .44), .07); C.obek.value = .55; C.dokuGuc.value *= 1.15;   C.cimPus.value = .40; } else { C.taban.value.multiplyScalar(.74);   C.nem.value.set(15, 20, .42, .42); C.cimPus.value = .38; } }
  const y = new T.Vector3(); return { ag, tur, guncelle(t, kam, boy) { U.zaman.value = t; U.boy.value = boy || 700; kam.getWorldDirection(y); U.orta.value.copy(kam.position).addScaledVector(y, UZAK[tel ? 'tel' : 'pc']); } };
}
