 
import * as T from '../varlik/three.module.min.js?v=49434346209524';
import { KALE, R } from './fizik.js?v=49434346209524';
import { agKur } from './ag.js?v=49434346209524';
import { doku, dokularHazir } from './doku.js?v=49434346209524';
import { tribunKur } from './tribun.js?v=49434346209524';
import { kenarKur } from './kenar.js?v=49434346209524';

export const TON = { gece: 0x05090d, sis: 0x0a1319, vurgu: '#2CCBA6' };


 
const CIZGI = `
float kutuCizgi(vec2 p, vec2 c, vec2 y, float k) { vec2 d = abs(p - c) - y; float dis = max(d.x, d.y); return max(dis, -dis - k); }
float cizgiler(vec2 w) { w.y = min(w.y, 105. - w.y); /* iki yarı aynı */
  float z = w.y, x = w.x; float d = 1e3;
  d = min(d, kutuCizgi(w, vec2(0., 52.5), vec2(34., 52.5), .12));
  d = min(d, max(kutuCizgi(w, vec2(0., 8.25), vec2(20.16, 8.25), .12), -z));
  d = min(d, max(kutuCizgi(w, vec2(0., 2.75), vec2(9.16, 2.75), .12), -z));
  d = min(d, length(w - vec2(0., 11.)) - .11);
  float yay = abs(length(w - vec2(0., 11.)) - 9.09) - .06; d = min(d, max(yay, 16.5 - z));
  d = min(d, abs(z - 52.5) - .06); d = min(d, abs(length(w - vec2(0., 52.5)) - 9.09) - .06);
  vec2 k = vec2(abs(x) - 34., z); d = min(d, max(abs(length(k) - .94) - .06, max(k.x, -k.y)));
  return d;
}
float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float gurul(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash2(i), hash2(i + vec2(1., 0.)), f.x), mix(hash2(i + vec2(0., 1.)), hash2(i + vec2(1., 1.)), f.x), f.y); }
`;
 
const CIM_K = { value: new T.Vector4(1.13, .96, .83, .72) };
const CIM_RENK = `
uniform vec4 cimK;
vec3 cimRengi(sampler2D harita, vec2 w, float uzak) {
  vec3 a = texture2D(harita, w / 1.15).rgb, b = texture2D(harita, mat2(.788, .616, -.616, .788) * w / 2.9).rgb;
  vec3 c = mix(a, b, .35 + .3 * smoothstep(6., 22., uzak));
  float n = gurul(w * .33) * .5 + gurul(w * 1.3 + 7.) * .3 + gurul(w * 5.1) * .2; c *= .48 + .88 * n; c = max(mix(vec3(dot(c, vec3(.3, .6, .1))), c, cimK.w), vec3(0.)) * cimK.xyz;
  float s = sin(w.y / 5.5 * 3.14159265) * 7. + (gurul(w * 9.) - .5) * 1.1; c *= .95 + .16 * clamp(s, -1., 1.); /* gerçek gece fotoğraflarında açık/koyu 1,29-1,41 */ /* biçme yönü: enine şerit, boyuna çok hafif ikinci geçiş */ c *= 1. + .05 * clamp(sin(w.x / 5.5 * 3.14159265) * 7., -1., 1.);
  /* projektör düşüşü: köşelerden vuran ışık saha ortasında ve ceza sahasında toplanır, taç çizgisine doğru azalır */ c *= 1.08 - .48 * smoothstep(6., 36., abs(w.x)) - .32 * smoothstep(40., 74., abs(w.y - 52.5));
  w.y = min(w.y, 105. - w.y); float agiz = smoothstep(5.2, .6, length((w - vec2(0., 1.6)) * vec2(.85, 1.35))), nokta = smoothstep(1.1, .1, length(w - vec2(0., 11.)));
  float yipra = smoothstep(.52, .80, gurul(w * .62 + 3.7)) * (smoothstep(13., 3., length((w - vec2(0., 8.)) * vec2(.8, 1.))) * .50 + smoothstep(2.2, .4, abs(abs(w.x) - 33.2)) * .35);
  float asin = clamp((agiz * .55 + nokta * .5 + yipra) * (.35 + n), 0., .6); c = mix(c, c * vec3(1.25, .98, .85) + vec3(.012, .006, .0), asin);
  return c;
}
`;

function sahaKur(harita, normal) {
  const g = new T.PlaneGeometry(170, 150); g.rotateX(-Math.PI / 2); g.translate(0, 0, 45); const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 1.15, p.getZ(i) / 1.15);
  const m = new T.MeshStandardMaterial({ map: harita, normalMap: normal, normalScale: new T.Vector2(0.75, 0.75), roughness: 0.78, metalness: 0, envMapIntensity: 0.35 });
  m.onBeforeCompile = (s) => {
    s.uniforms.cimK = CIM_K; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vYer;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvYer = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vYer;\n' + CIZGI + CIM_RENK).replace('#include <map_fragment>', `
      vec2 w = vYer.xz; float uzak = length(vViewPosition); vec3 cr = cimRengi(map, w, uzak);
      float dc = cizgiler(w), cz = 0.; vec2 wdx = dFdx(w), wdy = dFdy(w);
      if (dc < 1.5) { /* pikselin çizgiyi örten payı: türev çizginin ortasında sıfırlandığı için yön ayrıca bulunur, uzak çizgi kesik görünmez */ vec2 yn = vec2(cizgiler(w + vec2(.012, 0.)) - cizgiler(w - vec2(.012, 0.)), cizgiler(w + vec2(0., .012)) - cizgiler(w - vec2(0., .012))) / .024; float yl = length(yn); yn = yl > .5 ? yn / yl : vec2(0.);
        float fw = (yl > .5 ? length(vec2(dot(yn, wdx), dot(yn, wdy))) : fwidth(dc)) * 1.15 + .003, hw = max(.06, .28 * fw); cz = clamp((hw + .5 * fw - max(dc + .06, 0.)) / fw, 0., min(1., 2. * hw / fw)); } float lm = dot(cr, vec3(.3, .6, .1));
      cr = mix(cr, vec3(.70, .75, .70) * (.70 + 3.2 * lm), cz * .92);
      float dis = smoothstep(0., 2.5, max(abs(w.x) - 36.5, max(-w.y - 3.6, w.y - 109.))); cr = mix(cr, vec3(.018, .024, .024), dis);
      diffuseColor.rgb *= cr;`).replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor *= .30; material.specularF90 = .12; /* çim eğik bakışta ayna gibi parlamaz */');
  };
  const y = new T.Mesh(g, m); y.receiveShadow = true; return y;
}

 
function yaprakKur(harita, adet = 20000, yari = 2.4) {
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, -.62, .55, 0, .62, .55, 0, 0, 1, 0]), 3)); g.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]);
  const y = new Float32Array(adet * 4), e = new Float32Array(adet * 3); let s = 5; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < adet; i++) { const a = r() * 6.2832, d = yari * Math.pow(r(), 0.62); y.set([Math.cos(a) * d, Math.sin(a) * d, r() * 6.2832, 0.018 + r() * 0.016], i * 4); e.set([0.0016 + r() * 0.0016, (r() - .5) * .9, r()], i * 3); }
  g.setAttribute('yer', new T.InstancedBufferAttribute(y, 4)); g.setAttribute('ek', new T.InstancedBufferAttribute(e, 3)); g.instanceCount = adet;
  const m = new T.MeshLambertMaterial({ map: harita, side: T.DoubleSide });
  m.onBeforeCompile = (h) => {
    h.uniforms.ezik = m.userData.ezik; h.uniforms.yari = { value: yari }; h.uniforms.cimK = CIM_K;
    h.vertexShader = h.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 yer; attribute vec3 ek; uniform vec4 ezik; uniform float yari; varying vec3 vKok; varying float vBoy;')
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0., 1., 0.);')
      .replace('#include <begin_vertex>', `
        float c = cos(yer.z), n = sin(yer.z), boy = yer.w * smoothstep(yari, yari * .72, length(yer.xy)); vec3 kok = vec3(yer.x, 0., yer.y); vec4 dk = modelMatrix * vec4(kok, 1.); vKok = dk.xyz; vBoy = position.y;
        vec2 it = dk.xz - ezik.xy; float ez = ezik.w * smoothstep(.16, .05, length(it)); boy *= 1. - .75 * ez;
        vec3 transformed = kok + vec3(c, 0., n) * position.x * ek.x + vec3(-n, 0., c) * (ek.y * boy * position.y * position.y) + vec3(0., boy * position.y, 0.) + vec3(it.x, 0., it.y) * ez * position.y * .35;`);
    h.fragmentShader = h.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vKok; varying float vBoy;\n' + CIZGI + CIM_RENK).replace('#include <map_fragment>', `
        vec3 cr = cimRengi(map, vKok.xz, 5.); float lm = dot(cr, vec3(.3, .6, .1)); cr = mix(cr, vec3(lm) * vec3(.70, 1.20, .36), .30) * (.82 + .62 * vBoy); float cz = step(cizgiler(vKok.xz), 0.); cr = mix(cr, vec3(.62, .66, .60) * (.45 + .75 * vBoy), cz * .85); diffuseColor.rgb *= cr;`).replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);');
  };
  m.userData.ezik = { value: new T.Vector4(0, 0, 0, 1) }; const a = new T.Mesh(g, m); a.frustumCulled = false; a.receiveShadow = true; a.userData.ezik = m.userData.ezik.value; return a;
}

function kaleKur() {
  const g = new T.Group(), ak = new T.MeshStandardMaterial({ color: 0xf4f7f8, roughness: 0.32, metalness: 0.05, envMapIntensity: 0.9 }), dx = KALE.yari + KALE.direk, dy = KALE.ust + KALE.direk, r = KALE.direk;
  for (const s of [-1, 1]) { const d = new T.Mesh(new T.CylinderGeometry(r, r, dy, 20), ak); d.position.set(s * dx, dy / 2, KALE.z); d.castShadow = true; g.add(d); const k = new T.Mesh(new T.SphereGeometry(r, 16, 12), ak); k.position.set(s * dx, dy, KALE.z); g.add(k); }
  const u = new T.Mesh(new T.CylinderGeometry(r, r, dx * 2, 20), ak); u.rotation.z = Math.PI / 2; u.position.set(0, dy, KALE.z); u.castShadow = true; g.add(u);
   
  const ko = new T.MeshStandardMaterial({ color: 0x20262b, roughness: 0.6, metalness: 0.4 });
  for (const s of [-1, 1]) { const d = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 2.75, 10), ko); d.position.set(s * (dx + 0.25), 1.37, -3.1); g.add(d); const a = new T.Vector3(s * dx, dy - 0.1, -KALE.derinUst), b = new T.Vector3(s * (dx + 0.25), 2.72, -3.1), h = new T.Mesh(new T.CylinderGeometry(0.006, 0.006, a.distanceTo(b), 5), ko); h.position.copy(a).add(b).multiplyScalar(0.5); h.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize()); g.add(h); }
  return g;
}

 
function levhaDokusu() {
  const c = document.createElement('canvas'), g = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.anisotropy = 8;
   
  let ev = null; t.userData.ciz = (e) => {
    if (e) ev = e; const tip = '800 66px "Big Shoulders", "Arial Narrow", sans-serif', y = [['DÜNYA LİGİ', '#e9fff8', '#04110f'], ...(ev ? [[ev.ad, ev.yazi, ev.zemin]] : []), ['MAÇ GECESİ', '#2CCBA6', '#04110f'], ['IRKÇILIĞA HAYIR', '#0b1216', '#dfe7ea'], ['ADİL OYUN', '#e9fff8', '#0a2a4a'], ['MAÇ GECESİ', '#0b1216', '#2CCBA6'], ['SAYGI', '#e9fff8', '#04110f'], ['FUTBOL HERKESİN', '#04110f', '#c9d6da']], ara = 150; g.font = tip; const en = y.map(([a]) => Math.ceil(g.measureText(a).width)), W = en.reduce((a, b) => a + b + ara, 0); c.width = W; c.height = 96; g.font = tip; g.textBaseline = 'middle'; g.fillStyle = '#04110f'; g.fillRect(0, 0, W, 96); let x = 0; y.forEach(([a, r, z], i) => { g.fillStyle = z; g.fillRect(x, 0, en[i] + ara, 96); g.fillStyle = r; g.fillText(a, x + ara / 2, 53); x += en[i] + ara; });
    g.fillStyle = 'rgba(0,0,0,.26)'; for (let k = 0; k < 96; k += 5) g.fillRect(0, k, W, 1.6); t.userData.oran = W / 96; t.dispose(); t.needsUpdate = true;
  }; t.userData.ciz(); return t;
}

function isiltiDokusu() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), a = g.createRadialGradient(128, 128, 0, 128, 128, 128); a.addColorStop(0, 'rgba(255,255,255,1)'); a.addColorStop(.06, 'rgba(240,248,255,.95)'); a.addColorStop(.16, 'rgba(190,215,240,.32)'); a.addColorStop(.42, 'rgba(120,160,200,.08)'); a.addColorStop(1, 'rgba(80,120,160,0)'); g.fillStyle = a; g.fillRect(0, 0, 256, 256);
  g.globalCompositeOperation = 'lighter'; for (const [r, w, o] of [[0, 1.4, .22]]) { g.save(); g.translate(128, 128); g.rotate(r); const b = g.createLinearGradient(-128, 0, 128, 0); b.addColorStop(0, 'rgba(200,225,255,0)'); b.addColorStop(.5, `rgba(230,242,255,${o})`); b.addColorStop(1, 'rgba(200,225,255,0)'); g.fillStyle = b; g.fillRect(-128, -w, 256, w * 2); g.restore(); }
  return new T.CanvasTexture(c);
}

export function sahneKur(tuval, { golge = 1024, golgeSay = 4, yaprak = 13000 } = {}) {
  const ciz = new T.WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: 'high-performance' }); ciz.toneMapping = T.ACESFilmicToneMapping; ciz.toneMappingExposure = 1.12; ciz.shadowMap.enabled = true; ciz.shadowMap.type = T.PCFSoftShadowMap; ciz.setClearColor(TON.gece); ciz.debug.checkShaderErrors = /[?&]denet/.test(location.search);
  const sahne = new T.Scene(); sahne.fog = new T.Fog(TON.sis, 45, 150);
  const kam = new T.PerspectiveCamera(48, 1, 0.08, 260);
   
  const ortam = () => { const o = new T.Scene(); o.background = new T.Color(0x0b1216); const p = (x, y, z, w, h, s) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(s, s, s * 1.04), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); o.add(m); }; p(-8, 7, -8, 5, 2, 16); p(8, 7, -8, 5, 2, 16); p(-8, 7, 8, 5, 2, 16); p(8, 7, 8, 5, 2, 16); const ye = new T.Mesh(new T.PlaneGeometry(40, 40), new T.MeshBasicMaterial({ color: 0x1d3310 })); ye.rotation.x = -Math.PI / 2; ye.position.y = -2; o.add(ye); const pm = new T.PMREMGenerator(ciz); sahne.environment = pm.fromScene(o, 0.03).texture; sahne.environmentIntensity = 0.55; pm.dispose(); }; ortam();
   
  tuval.addEventListener('webglcontextrestored', () => { ortam(); golgeHep = true; });
  sahne.add(new T.HemisphereLight(0xb9cfe4, 0x26371a, 0.68));
  const isik =     [[-46, 40, -34, 1, 2.75], [46, 40, -30, 1, 2.35], [-44, 40, 78, 1, 1.65], [46, 40, 74, 1, 1.65]].map(([x, y, z, g, guc], i) => { const l = new T.DirectionalLight(0xf3f8ff, guc); l.userData.yon = new T.Vector3(x, y, z); l.position.set(x, y, z); if (g && golge && i < golgeSay) { l.castShadow = true; l.shadow.mapSize.set(golge, golge); const c = l.shadow.camera; c.near = 5; c.far = 150; l.shadow.bias = -0.0004; l.shadow.normalBias = 0.02; l.shadow.radius = 3; } sahne.add(l, l.target); return l; });
  const harita = doku('cim.webp', true, true), normal = doku('cim-n.webp', false, true);
  const saha = sahaKur(harita, normal), kale = kaleKur(), ag = agKur(), kale2 = new T.Group(), ag2 = agKur(), ld = levhaDokusu(), tribun = tribunKur(ld), yaprakA = yaprakKur(harita, yaprak); const kenar = kenarKur(tribun.U.kul.value); kale2.add(kaleKur(), ag2.grup); kale2.rotation.y = Math.PI; kale2.position.z = 105; sahne.add(saha, kale, kale2, ag.grup, tribun.grup, yaprakA, kenar.grup);
   
  const lm = new T.MeshBasicMaterial({ map: ld, toneMapped: true, color: 0xbfc8c8 }), levha = new T.Mesh(new T.PlaneGeometry(74, 0.95), lm); levha.position.set(0, 0.49, -5.72); sahne.add(levha);
  const arkaL = new T.Mesh(new T.BoxGeometry(74, 0.97, 0.1), new T.MeshStandardMaterial({ color: 0x0b0f12, roughness: .8 })); arkaL.position.set(0, 0.485, -5.8); sahne.add(arkaL);
  const yansi = new T.Mesh(new T.PlaneGeometry(74, 3.2), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 v; void main() { float a = pow(v.y, 2.4) * .10; gl_FragColor = vec4(vec3(.20, .75, .60) * a, 1.); }' })); yansi.rotation.x = -Math.PI / 2; yansi.position.set(0, 0.012, -4.1); sahne.add(yansi);
   
  for (const [x, z, a, u] of [[-38.2, 52, Math.PI / 2, 1.35], [38.2, 52, -Math.PI / 2, 1.35], [0, 110.7, Math.PI, 1]]) { const lg = new T.PlaneGeometry(74 * u, .95), lu = lg.attributes.uv; for (let i = 0; i < lu.count; i++) lu.setX(i, lu.getX(i) * u);   const l = new T.Mesh(lg, lm); l.rotation.y = a; l.position.set(x, .49, z); sahne.add(l); }
   
  const pd = isiltiDokusu(), proj = []; for (const [x, y, z, b] of [[-40, 29.8, -7.5, 15], [-24, 29.8, -13.7, 13], [24, 29.8, -13.7, 13], [40, 29.8, -7.5, 15], [-40, 29.8, 112.5, 17], [-20, 29.8, 118.7, 15], [20, 29.8, 118.7, 15], [40, 29.8, 112.5, 17]]) { const s = new T.Sprite(new T.SpriteMaterial({ map: pd, blending: T.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, opacity: .8, fog: false })); s.position.set(x, y, z); { const u = Math.abs(Math.sin(x * 1.7 + z * .37));   s.scale.set(b * (1.55 + .5 * u), b * (.72 + .22 * u), 1); s.material.opacity = .58 + .20 * u; } sahne.add(s); proj.push(s); }
   
  const topM = new T.Mesh(new T.SphereGeometry(R, 56, 36), new T.MeshStandardMaterial({ map: doku('top.webp'), normalMap: doku('top-n.webp', false), normalScale: new T.Vector2(1.1, 1.1), roughness: 0.36, metalness: 0, envMapIntensity: 0.8 })); topM.castShadow = true; topM.receiveShadow = true; sahne.add(topM);
   
  { const L = proj.flatMap((s, i) => [[s.position, [s.position.x * .10 - 9, 0, i < 4 ? 26 : 79]], [s.position, [s.position.x * .34 + 7, 0, i < 4 ? 47 : 58]]]), n = L.length, a = new Float32Array(n * 3), b = new Float32Array(n * 3), g = new T.InstancedBufferGeometry(); L.forEach(([p, h], i) => { a.set([p.x, p.y, p.z], i * 3); b.set(h, i * 3); }); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('uca', new T.InstancedBufferAttribute(a, 3)); g.setAttribute('ucb', new T.InstancedBufferAttribute(b, 3)); g.instanceCount = n;
    const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, vertexShader: 'attribute vec3 uca, ucb; varying vec2 v; varying float vY; void main() { vec3 e = ucb - uca, p = uca + e * position.y * .62; vec3 y = cross(normalize(e), normalize(cameraPosition - p)); vY = smoothstep(.12, .5, length(y)); p += normalize(y + vec3(1e-5)) * position.x * mix(.9, 5.6, position.y); v = position.xy; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }', fragmentShader: 'varying vec2 v; varying float vY; void main() { float k = 1. - v.x * v.x, a = k * k * pow(1. - v.y, 1.4) * .24 * vY; gl_FragColor = vec4(vec3(.80, .92, 1.) * a, 1.); }' })); m.frustumCulled = false; m.renderOrder = 2; sahne.add(m); }
  const temas = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { g: { value: .6 } }, vertexShader: 'varying vec2 v; void main() { v = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 v; uniform float g; void main() { float a = pow(max(0., 1. - length(v)), 1.7) * g; gl_FragColor = vec4(.0, .012, .0, a); }' })); temas.rotation.x = -Math.PI / 2; sahne.add(temas);

   
  const halka = new T.Mesh(new T.RingGeometry(0.2, 0.224, 72), new T.MeshBasicMaterial({ color: 0x2CCBA6, transparent: true, opacity: 0, depthWrite: false, fog: false })); halka.rotation.x = -Math.PI / 2; halka.position.y = 0.022; sahne.add(halka);
   
  const nisan = new T.Mesh(new T.RingGeometry(0.26, 0.32, 64), new T.MeshBasicMaterial({ color: 0x9FF5DE, transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false })); nisan.renderOrder = 40; nisan.visible = false; sahne.add(nisan);
   
  const ofsayt = new T.Mesh(new T.PlaneGeometry(68, 0.13), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, fog: false })); ofsayt.rotation.x = -Math.PI / 2; ofsayt.position.y = 0.02; ofsayt.visible = false; sahne.add(ofsayt);
   
  const IZ = 22, izP = new Float32Array(IZ * 6), izR = new Float32Array(IZ * 8), izG = new T.BufferGeometry(), izI = []; for (let i = 0; i < IZ - 1; i++) { const q = i * 2; izI.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
  izG.setAttribute('position', new T.BufferAttribute(izP, 3).setUsage(T.DynamicDrawUsage)); izG.setAttribute('color', new T.BufferAttribute(izR, 4).setUsage(T.DynamicDrawUsage)); izG.setIndex(izI); const izM = new T.Mesh(izG, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false })); izM.frustumCulled = false; izM.visible = false; sahne.add(izM);
   
  const PN = 96, pP = new Float32Array(PN * 4), pK = new Float32Array(PN * 4), pG = new T.BufferGeometry(), pI = []; for (let i = 0; i < PN - 1; i++) { const q = i * 2; pI.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
  pG.setAttribute('position', new T.BufferAttribute(pP, 2).setUsage(T.DynamicDrawUsage)); pG.setAttribute('kenar', new T.BufferAttribute(pK, 2).setUsage(T.DynamicDrawUsage)); pG.setIndex(pI); pG.boundingSphere = new T.Sphere(new T.Vector3(), 1);
  const pM = new T.Mesh(pG, new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, fog: false, uniforms: { alfa: { value: 0 } }, vertexShader: 'attribute vec2 kenar; varying vec2 k; void main() { k = kenar; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'varying vec2 k; uniform float alfa; void main() { float d = abs(k.x), c = 1. - smoothstep(.17, .26, d), h = pow(max(0., 1. - d), 2.2) * .36; gl_FragColor = vec4(mix(vec3(.17, .80, .65), vec3(.94, 1., .98), c), max(c * .95, h) * alfa * smoothstep(0., .22, k.y)); }' })); pM.frustumCulled = false; pM.renderOrder = 50; pM.visible = false; sahne.add(pM);
   
  const AYAK = 72, ayakG = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'attribute float guc; varying vec2 vU; varying float vG; void main() { vU = uv * 2. - 1.; vG = guc; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 vU; varying float vG; void main() { float d = 1. - min(length(vU), 1.); gl_FragColor = vec4(.004, .02, .008, min(.92, vG * 1.35 * d * (1.4 - .4 * d))); }' }), AYAK), ayakA = new T.InstancedBufferAttribute(new Float32Array(AYAK), 1), aM = new T.Matrix4(), aQ = new T.Quaternion(), aY = new T.Vector3(0, 1, 0), aP = new T.Vector3(), aS = new T.Vector3(); ayakG.geometry.setAttribute('guc', ayakA); ayakG.frustumCulled = false; ayakG.count = 0; ayakG.renderOrder = 1; sahne.add(ayakG);
  const S = { ag2, cimK: CIM_K.value, ciz, sahne, kam, ag, tribun, topM, temas, yaprak: yaprakA, isik, levha, proj, T, halka, nisan, ofsayt };
  const va = new T.Vector3(), vb = new T.Vector3(), vc = new T.Vector3();
   
  S.parmakIzi = (L, alfa, w, h) => {
    if (!L || L.length < 2 || alfa <= 0) { pM.visible = false; return; } const u = [0]; for (let i = 1; i < L.length; i++) u.push(u[i - 1] + Math.hypot(L[i].x - L[i - 1].x, L[i].y - L[i - 1].y)); const boy = u[u.length - 1]; if (boy < 4) { pM.visible = false; return; }
    const X = [], Y = []; let j = 0; for (let i = 0; i < PN; i++) { const s = boy * i / (PN - 1); while (j < u.length - 2 && u[j + 1] < s) j++; const f = (s - u[j]) / (u[j + 1] - u[j] || 1); X.push(L[j].x + (L[j + 1].x - L[j].x) * f); Y.push(L[j].y + (L[j + 1].y - L[j].y) * f); }
    for (let t = 0; t < 2; t++) for (let i = 1; i < PN - 1; i++) { X[i] = (X[i - 1] + 2 * X[i] + X[i + 1]) / 4; Y[i] = (Y[i - 1] + 2 * Y[i] + Y[i + 1]) / 4; }
    for (let i = 0; i < PN; i++) { const a = Math.max(0, i - 1), b = Math.min(PN - 1, i + 1); let nx = -(Y[b] - Y[a]), ny = X[b] - X[a]; const n = Math.hypot(nx, ny) || 1, g = 9; nx = nx / n * g; ny = ny / n * g; pP.set([(X[i] + nx) / w * 2 - 1, 1 - (Y[i] + ny) / h * 2, (X[i] - nx) / w * 2 - 1, 1 - (Y[i] - ny) / h * 2], i * 4); const f = i / (PN - 1); pK.set([1, f, -1, f], i * 4); }
    pG.attributes.position.needsUpdate = pG.attributes.kenar.needsUpdate = true; pM.material.uniforms.alfa.value = alfa; pM.visible = true;
  };
  S.topIzi = (yol) => {
    const n = Math.min(IZ, yol.length); if (n < 3) { izM.visible = false; return; } izM.visible = true; const son = yol.length - 1;
    for (let i = 0; i < IZ; i++) { const k = Math.max(0, son - Math.min(i, n - 1)), q = yol[k], o = yol[Math.max(0, k - 1)], s2 = yol[Math.min(son, k + 1)], f = 1 - Math.min(i, n - 1) / (n - 1); va.set(s2[0] - o[0], s2[1] - o[1], s2[2] - o[2]); vb.set(q[0], q[1], q[2]).sub(kam.position); vc.crossVectors(va, vb).normalize().multiplyScalar(R * (0.18 + 0.62 * f)); izP.set([q[0] + vc.x, q[1] + vc.y, q[2] + vc.z, q[0] - vc.x, q[1] - vc.y, q[2] - vc.z], i * 6); const g = 0.30 * f * f * (i === 0 ? 0.6 : 1); izR.set([0.93, 0.98, 1, g, 0.93, 0.98, 1, g], i * 8); }
    izG.attributes.position.needsUpdate = true; izG.attributes.color.needsUpdate = true;
  };
  S.yazilar = (ev) => { ld.userData.ciz(ev); const o = ld.userData.oran; ld.repeat.x = 74 / (0.95 * o); tribun.yazilar(o); }; S.yazilar();
  let W = 0, H = 0, oran = 1;
   
  const gizli = async (f) => { const g = [halka, nisan, ofsayt, izM, pM].map((m) => [m, m.visible]); for (const [m] of g) m.visible = true; const s = f(); for (const [m, v] of g) m.visible = v; await s; }, nefes = () => new Promise((f) => setTimeout(f, 0));
   
   
  S.onDerle = (L) => {
    const bos = (mal) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(3), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(2), 2)); const m = new T.SkinnedMesh(g, mal); m.bind(new T.Skeleton([new T.Bone()]), new T.Matrix4()); return m; };
    const ana = new T.Group(), gol = new T.Group(); for (const mal of L) { ana.add(bos(mal)); for (const q of mal) gol.add(bos(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: q.side === T.DoubleSide ? T.DoubleSide : T.BackSide, ...(q.alphaTest ? { alphaTest: q.alphaTest, map: q.map } : {}) }))); }
    const a = ciz.compileAsync(ana, kam, sahne), rt = new T.WebGLRenderTarget(1, 1), sis = sahne.fog; sahne.fog = null; ciz.setRenderTarget(rt); const b = ciz.compileAsync(gol, kam, sahne); ciz.setRenderTarget(null); sahne.fog = sis; return Promise.all([a, b]);
  };
  S.derle = async (parca = null) => { if (parca) await ciz.compileAsync(parca, kam, sahne); else await Promise.all([gizli(() => ciz.compileAsync(sahne, kam)), dokularHazir()]); const g = new Set(); (parca || sahne).traverse((n) => { for (const m of [].concat(n.material || [])) for (const k of ['map', 'normalMap']) if (m[k] && m[k].image) g.add(m[k]); }); for (const t of g) { await nefes(); ciz.initTexture(t); } };
   
  S.dokuKur = (t) => ciz.initTexture(t);
  S.isit = () => (globalThis.__isitma === false ? Promise.resolve() : gizli(() => { ciz.render(sahne, kam); }));  
  S.boyut = (w, h, pr) => { W = w; H = h; oran = pr; ciz.setPixelRatio(pr); ciz.setSize(w, h, false); kam.aspect = w / h; kam.updateProjectionMatrix(); };
  S.oran = () => oran;
   
  S.kaydir = (x, y) => { if (x || y) kam.setViewOffset(W, H, W * x, H * y, W, H); else kam.clearViewOffset(); };
   
   
  const golgeli = isik.filter((l) => l.castShadow); golgeli.forEach((l) => { l.shadow.autoUpdate = false; }); let golgeSira = 0, golgeHep = true, gYer = null;
   
  S.golgeYeri = (x, z, yari = 13) => { if (!gYer || gYer[2] !== yari || Math.hypot(x - gYer[0], z - gYer[1]) > 3) golgeHep = true; gYer = [x, z, yari]; for (const l of isik) { l.target.position.set(x, 0, z); l.position.set(x, 0, z).add(l.userData.yon); if (l.castShadow) { const c = l.shadow.camera; c.left = c.bottom = -yari; c.right = c.top = yari; c.updateProjectionMatrix(); } } };
   
  S.ayakGolge = (L) => { let n = 0; for (const c of L) for (const [a, b] of [[12, 13], [20, 21]]) { if (n >= AYAK) break; const p = c.P[a], q = c.P[b], h = Math.max(0, Math.min(p[1] - .095, q[1])), yx = q[0] - p[0], yz = q[2] - p[2]; aM.compose(aP.set((p[0] + q[0]) / 2 + yx * .12, .007 + n * .0002, (p[2] + q[2]) / 2 + yz * .12), aQ.setFromAxisAngle(aY, Math.atan2(yx, yz)), aS.set(.34 + h * .5, 1, .60 + h * .4)); ayakG.setMatrixAt(n, aM); ayakA.array[n] = 1 * Math.max(0, 1 - h * 2.6); n++; } ayakG.count = n; ayakG.instanceMatrix.needsUpdate = ayakA.needsUpdate = true; };
  S.topYeri = (top, ek = 0) => { topM.position.set(top.p[0] + top.v[0] * ek, Math.max(R, top.p[1] + top.v[1] * ek), top.p[2] + top.v[2] * ek); topM.quaternion.set(top.q[0], top.q[1], top.q[2], top.q[3]); const h = Math.max(0, top.p[1] - R), b = R * 2.5 * (1 + h * 1.4); temas.position.set(top.p[0], 0.006, top.p[2]); temas.scale.set(b, b, 1); temas.material.uniforms.g.value = 0.85 / (1 + h * 5); const e = yaprakA.userData.ezik; e.set(top.p[0], top.p[2], 0, h < 0.05 ? 1 : 0); };
  S.yaprakYeri = (x, z) => yaprakA.position.set(x, 0, z);
   
  const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  S.kamBilgi = () => { kam.updateMatrixWorld(); kam.matrixWorld.extractBasis(a, b, c); return { p: kam.position.toArray(), sag: a.toArray(), yukari: b.toArray(), ileri: [-c.x, -c.y, -c.z], f: H / 2 / Math.tan(kam.fov * Math.PI / 360), W, H }; };
  S.ciz_ = (t, cos = 0, ger = 0) => { tribun.guncelle(t, cos, ger); kenar.guncelle(t); ld.offset.x = t * 0.006; golgeSira ^= 1; golgeli.forEach((l, i) => { l.shadow.needsUpdate = golgeHep || (i === 0 || i === 3 ? 0 : 1) === golgeSira; }); golgeHep = false; ciz.render(sahne, kam); };
  return S;
}
