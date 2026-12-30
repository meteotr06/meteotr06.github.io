

import * as T from '../varlik/three.module.min.js?v=135816678838984';
import { CIZGI, RENK, CIM_ISIK } from './cim.js?v=135816678838984';
const AYAR = { pc: { n: 250, ara: .046, yaprak: 7 }, telefon: { n: 130, ara: .060, yaprak: 5 } };
export function otKur({ cim, kademe = 'pc' }) {
  const { n, ara, yaprak } = AYAR[kademe] || AYAR.pc, g = new T.InstancedBufferGeometry(), P = [], D = [], UV = [];
  for (let k = 0; k < yaprak; k++) { const o = k * 5; P.push(-1, 0, k, 1, 0, k, -.8, .55, k, .8, .55, k, 0, 1, k); for (let i = 0; i < 5; i++) UV.push(0, 0); D.push(o, o + 1, o + 2, o + 2, o + 1, o + 3, o + 2, o + 3, o + 4); }
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setIndex(D);
  const H = new Float32Array(n * n * 2); for (let i = 0; i < n * n; i++) { H[i * 2] = i % n; H[i * 2 + 1] = Math.floor(i / n); } g.setAttribute('hucre', new T.InstancedBufferAttribute(H, 2)); g.instanceCount = n * n;
  const U = { otN: { value: new T.Vector3(n, ara, .0021) }, otPx: { value: .001 }, otBoy: { value: .027 }, otTon: { value: new T.Vector2(.50, 1.42) } };
  const m = new T.MeshStandardMaterial({ map: cim.ag.material.map, roughness: .85, metalness: 0, envMapIntensity: 0, side: T.DoubleSide });
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, cim.U, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec2 hucre; uniform vec3 otN; uniform float otPx, otBoy, cimTers; uniform vec4 ot; varying vec2 vKok; varying float vUst, vTon, vKen;
      float oh(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }`)
      .replace('#include <beginnormal_vertex>', `
      vec2 oc = hucre + otN.x * floor((ot.xy / otN.y - hucre) / otN.x + .5), ok = oc + position.z * vec2(17.3, 9.1);
      vec3 objectNormal = normalize(vec3((oh(ok + 5.) - .5) * .7, 1., (oh(ok + 8.) - .5) * .7));
      #ifdef USE_TANGENT
      vec3 objectTangent = vec3(1., 0., 0.);
      #endif`)
      .replace('#include <begin_vertex>', `
      vec2 kok = (oc + .5 + (vec2(oh(ok + 1.), oh(ok + 2.)) - .5) * 2.1) * otN.y; vec2 ou = abs(kok - ot.xy) / ot.z; float kenar = 1. - smoothstep(.20, .49, max(ou.x, ou.y)); vKen = kenar * ot.w;
      float oa = oh(ok + 3.) * 6.2832, eg = .25 + .75 * oh(ok + 4.), bo = otBoy * (.62 + .62 * oh(ok + 6.)) * kenar * ot.w; vec2 yn = vec2(cos(oa), sin(oa)), dk = vec2(-yn.y, yn.x);
      float uz = distance(cameraPosition, vec3(kok.x, 0., kok.y)), en = max(otN.z * (.75 + .5 * oh(ok + 7.)), otPx * uz * .55), y1 = position.y; if (kenar * ot.w < .02) en = 0.;
      vec3 transformed = vec3(kok.x, 0., kok.y) + vec3(dk.x, 0., dk.y) * position.x * en + vec3(yn.x, 0., yn.y) * (y1 * y1 * bo * eg) + vec3(0., bo * y1 * (1. - .28 * eg * y1), 0.);
      vKok = cimTers > .5 ? vec2(-kok.x, 105. - kok.y) : kok; vUst = y1; vTon = .82 + .36 * oh(ok + 9.);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vKok; varying float vUst, vTon, vKen; uniform vec2 otTon; float cimParla = 0.;\n' + CIZGI + RENK)
      .replace('#include <map_fragment>', `vec3 cr = cimRengi(map, vKok, cimParla); float kr = 1. - smoothstep(-.008, .012, cizgiler(vKok)); cr = mix(cr, vec3(.60, .64, .57), kr * .82);
        float gd = mix(otTon.x, otTon.y, vUst * vUst * .6 + vUst * .4), ke = smoothstep(0., .85, vKen); gd = mix(1., gd, ke); /* kenara doğru ot zeminin tonuna karışır: sahada ton sınırı görünmez */ cr *= gd * mix(1., vTon, .35 + .65 * ke); cr = mix(cr, cr * vec3(1.10, 1.04, .78), step(.86, fract(vTon * 91.7)) * .8); cimParla *= (.25 + 1.5 * vUst) * (1. - .6 * kr); diffuseColor.rgb = cr;`)
      .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')
      .replace('#include <lights_physical_pars_fragment>', CIM_ISIK).replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectSpecular = vec3(0.);'); };
  const ag = new T.Mesh(g, m); ag.name = 'ot'; ag.frustumCulled = false; ag.receiveShadow = true; ag.castShadow = false; ag.visible = false;
  const v = new T.Vector3(), S = n * ara, API = { ag, U, acik: true, S,
    guncelle(kam, boyPx) {  
      const tg = Math.tan(kam.fov * Math.PI / 360), px = 2 * tg / boyPx; kam.getWorldDirection(v); const yat = Math.hypot(v.x, v.z) || 1e-6, asagi = Math.atan2(-v.y, yat) + kam.fov * Math.PI / 360, h = kam.position.y, d0 = asagi > .02 ? Math.max(0, h / Math.tan(Math.min(asagi, 1.55))) : 99, uz = Math.hypot(d0, h);
      const guc = API.acik ? Math.max(0, Math.min(1, (.0062 - px * uz) / .0022)) : 0; ag.visible = guc > .01; const mx = kam.position.x + v.x / yat * (d0 + S * .36), mz = kam.position.z + v.z / yat * (d0 + S * .36); cim.U.ot.value.set(mx, mz, S, guc); U.otPx.value = px; } };
  return API;
}
