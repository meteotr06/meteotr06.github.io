

import * as T from '../varlik/three.module.min.js?v=49434346209524';
import { doku } from './doku.js?v=49434346209524';
import { KEN } from './kenar_tablo.js?v=49434346209524';
import { kenarYerleri } from './kenar_yer.js?v=49434346209524';
const SIS = '.010, .016, .021', SON = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
 
const SARI = [.55, .70, .045], TURUNCU = [.78, .20, .012], ONLUK = [.030, .115, .30], SIYAH = [.018, .019, .022];
 
const FOTO = [[...ONLUK, .55], [.022, .024, .028, .75], [.13, .14, .15, .45], [.055, .060, .035, .60], [.10, .018, .020, .50]];
export function kenarKur(kul) {
  const L = kenarYerleri(), n = L.length, yer = new Float32Array(n * 4), kis = new Float32Array(n * 4), renk = new Float32Array(n * 4), g = new T.InstancedBufferGeometry(), U = { d: { value: doku('kenar.webp') }, mk: { value: doku('kenar-m.webp', false) }, t: { value: 0 }, guc: { value: .60 }, kul: { value: kul }, sat: { value: KEN.satir.map((s) => new T.Vector2(...s)) } };
  L.forEach((q, i) => { yer.set([q.x, 0, q.z, q.yon], i * 4); kis.set([q.tur, q.r, q.tur < 3 ? 1 : 0, q.tur === 5 || q.tur === 6 ? 1 : 0], i * 4); renk.set(q.tur < 3 ? [...(q.r < .18 ? TURUNCU : SARI), .16 + .5 * ((q.r * 7.3) % 1)] : q.tur < 5 ? FOTO[(i * 2 + (q.r < .3 ? 1 : 0)) % 5] : q.tur === 7 ? [...SIYAH, .5] : [.05, .06, .08, .22], i * 4); });
  g.setAttribute('position', new T.BufferAttribute(new Float32Array([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('yer', new T.InstancedBufferAttribute(yer, 4)); g.setAttribute('kis', new T.InstancedBufferAttribute(kis, 4)); g.setAttribute('renk', new T.InstancedBufferAttribute(renk, 4)); g.instanceCount = n; g.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 52), 90);
  const m = new T.ShaderMaterial({ fog: false, alphaToCoverage: true, side: T.DoubleSide, uniforms: U,
    vertexShader: `attribute vec4 yer, kis, renk; uniform float t; uniform vec2 sat[3]; uniform vec3 kul[4]; varying vec2 vU; varying vec4 vR; varying vec4 vI;
      void main() { vec2 k = normalize(cameraPosition.xz - yer.xz), sag = vec2(k.y, -k.x), yon = vec2(sin(yer.w), cos(yer.w)); float ac = dot(yon, k), ters = dot(yon, sag) >= 0. ? 1. : -1., arka = kis.z, tv = step(6.5, kis.x);
        float kes = arka > .5 ? -ac : ac, satir = kes > .92 ? 0. : (kes > .38 ? 1. : 2.); vec2 s = satir < .5 ? sat[0] : (satir < 1.5 ? sat[1] : sat[2]); float by = tv > .5 ? 1. : .93 + .13 * fract(kis.y * 13.7), gen = ${KEN.gen.toFixed(3)} * (1. + tv) * by * (.95 + .10 * fract(kis.y * 5.1));
        float sal = sin(t * (.5 + .5 * kis.y) + kis.y * 40.) * .012 * position.y * (1. - tv); vec3 q = vec3(yer.x, 0., yer.z) + vec3(sag.x, 0., sag.y) * (position.x * gen + sal); q.y = position.y * ${KEN.boy.toFixed(3)} * by - .02;
        vU = vec2((kis.x + .5 * (1. + tv) + position.x * ters * .985 * (1. + tv)) / ${KEN.hucre.toFixed(1)}, s.x - (1. - position.y) * s.y); vR = kis.w > .5 ? vec4(min(kul[0] * .8 + .012, vec3(.34)), renk.w) : renk;
        vec4 g = modelViewMatrix * vec4(q, 1.); vI = vec4(q.y / by, kis.z, .86 + .28 * kis.y, 1. - exp(-max(0., -g.z - 22.) * .0045)); gl_Position = projectionMatrix * g; }`,
    fragmentShader: `uniform sampler2D d, mk; uniform float guc; varying vec2 vU; varying vec4 vR; varying vec4 vI;
      void main() { vec4 c = texture2D(d, vU); float a = (c.a - .42) / max(fwidth(c.a), .06) + .5; if (a < .06) discard; vec3 k = texture2D(mk, vU).rgb; float l = dot(c.rgb, vec3(.2126, .7152, .0722)), w = fwidth(vI.x) + .004;
        float b1 = smoothstep(1.02 - w, 1.02 + w, vI.x) * (1. - smoothstep(1.075 - w, 1.075 + w, vI.x)), b2 = smoothstep(1.24 - w, 1.24 + w, vI.x) * (1. - smoothstep(1.295 - w, 1.295 + w, vI.x)); vec3 ust = mix(vR.rgb, vec3(.56, .58, .60), (b1 + b2) * vI.y); /* yelekte iki yansıtan şerit */
        vec3 b = mix(c.rgb, ust * clamp(l / .30, .15, 1.8), k.r); b *= mix(1., vR.a, clamp(1. - k.r - k.g - k.b, 0., 1.)); b += vec3(.055, .050, .046) * exp(-9. * dot(b, vec3(.2126, .7152, .0722))) * step(k.r, .5); /* siyah saç karanlık tribünde kaybolmasın: tepeden projektör vurur */ b *= vI.z * guc; b = mix(b, vec3(${SIS}), vI.w); gl_FragColor = vec4(b, clamp(a, 0., 1.)); ${SON}
      }` });
  const insan = new T.Mesh(g, m); insan.renderOrder = -3; insan.frustumCulled = false;
   
  const g2 = new T.InstancedBufferGeometry(); g2.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1]), 3)); g2.setIndex([0, 2, 1, 0, 3, 2]); g2.setAttribute('yer', new T.InstancedBufferAttribute(yer, 4)); g2.instanceCount = n;
  const golge = new T.Mesh(g2, new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: 'attribute vec4 yer; varying vec2 v; void main() { v = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(yer.x + position.x * .52, .012, yer.z + position.z * .40, 1.); }', fragmentShader: 'varying vec2 v; void main() { float r = 1. - smoothstep(.15, 1., length(v)); gl_FragColor = vec4(0., 0., 0., .52 * r); }' })); golge.renderOrder = -3; golge.frustumCulled = false;
  const grup = new T.Group(); grup.add(golge, insan); return { grup, U, n, guncelle(t) { U.t.value = t; } };
}
