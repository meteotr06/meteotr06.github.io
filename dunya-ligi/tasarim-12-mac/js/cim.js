

import * as T from '../varlik/three.module.min.js?v=210180800431376';
const YOL = new URL('../varlik/', import.meta.url).href, ONCE = new Map(), BEKLE = [];
export function resim(ad, renk = true, tekrar = false, aniz = 8) {
  if (ONCE.has(ad)) return ONCE.get(ad); const t = new T.Texture(); if (renk) t.colorSpace = T.SRGBColorSpace; if (tekrar) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = aniz; ONCE.set(ad, t);
  const olagan = () => new Promise((f, r) => { const i = new Image(); i.onload = () => { t.image = i; t.needsUpdate = true; f(); }; i.onerror = () => r(new Error(ad)); i.src = YOL + ad; });
  const hizli = () => fetch(YOL + ad).then((r) => { if (!r.ok) throw new Error(ad + ' ' + r.status); return r.blob(); }).then((b) => createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' })).then((r) => { t.image = r; t.flipY = false; t.needsUpdate = true; });
  BEKLE.push(typeof createImageBitmap === 'undefined' ? olagan() : hizli().catch(olagan)); return t;
}
export const cimHazir = () => Promise.all(BEKLE);

 
export const CIZGI = `
float kutuCizgi(vec2 p, vec2 c, vec2 y, float k) { vec2 d = abs(p - c) - y; float dis = max(d.x, d.y); return max(dis, -dis - k); }
float cizgiler(vec2 w) { w.y = min(w.y, 105. - w.y);
  float z = w.y, x = w.x; float d = 1e3;
  d = min(d, kutuCizgi(w, vec2(0., 52.5), vec2(34., 52.5), .12));
  d = min(d, max(kutuCizgi(w, vec2(0., 8.25), vec2(20.16, 8.25), .12), -z));
  d = min(d, max(kutuCizgi(w, vec2(0., 2.75), vec2(9.16, 2.75), .12), -z));
  d = min(d, length(w - vec2(0., 11.)) - .11);
  float yay = abs(length(w - vec2(0., 11.)) - 9.09) - .06; d = min(d, max(yay, 16.5 - z));
  d = min(d, abs(z - 52.5) - .06); d = min(d, abs(length(w - vec2(0., 52.5)) - 9.09) - .06); d = min(d, length(w - vec2(0., 52.5)) - .11);
  vec2 k = vec2(abs(x) - 34., z); d = min(d, max(abs(length(k) - .94) - .06, max(k.x, -k.y)));
  return d;
}
float hash2(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float gurul(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash2(i), hash2(i + vec2(1., 0.)), f.x), mix(hash2(i + vec2(0., 1.)), hash2(i + vec2(1., 1.)), f.x), f.y); }
`;
export const RENK = `
uniform float cimTers, cimPus; uniform vec3 taban; uniform vec4 serit; uniform vec4 nem; uniform float dokuGuc, isikHavuz, obek;
/* +1 açık şerit, -1 koyu şerit; kenarı 15 cm'de döner, uzakta pikselle birlikte yumuşar */
float seritYonu(float z, float yum) { float y = min(z, 105. - z), en = y < 22. ? 5.5 : 6.1, k = y < 22. ? y / 5.5 : 4. + (y - 22.) / 6.1; if (y < 0.) { en = 5.5; k = y / 5.5; }
  float i = floor(k), f = (k - i) * en, tek = mod(i, 2.) < .5 ? 1. : -1.; float d = min(f, en - f); return tek * smoothstep(-yum, yum, d); }
vec3 cimRengi(sampler2D h, vec2 w, out float parla) {
  vec3 a = texture2D(h, w / 1.15).rgb / vec3(.0611, .1802, .0214);
  vec2 w2 = mat2(.799, .602, -.602, .799) * w / 2.9, w3 = mat2(.454, -.891, .891, .454) * w / 7.3;
  float b = texture2D(h, w2).g / .1802, c3 = texture2D(h, w3).g / .1802, n1 = gurul(w * 1.3 + 7.), n2 = gurul(w * 5.1), n = gurul(w * .33) * .5 + n1 * .3 + n2 * .2;
  vec3 c = taban * mix(vec3(1.), a, dokuGuc) * mix(1., b, .32) * mix(1., c3, .22);
  c *= (.93 + .14 * n) * (.955 + .09 * gurul(w * .085 + 3.)); /* büyük leke: bulut gibi durmasın */
  vec2 bw = vec2(w.x, w.y + (gurul(vec2(w.x * .30, w.y * .11)) - .5) * .13); /* biçen elle sürer: kenar cetvelle çizilmiş gibi durmaz */
  float s = seritYonu(bw.y, .08 + fwidth(w.y) * .5 + .30 * gurul(w * .9)), s2 = clamp(sin((w.x + 34.) / 68. * 12. * 3.14159265) * 6., -1., 1.);
  /* şerit boya değil, yatış yönüdür (26 Ara, M4): biçme makinesi enine gider, komşu şeritte ot ters yana yatar. Bizden öteye yatan ot açık, bize yatan koyu görünür;
     karşı kamerada açık ve koyu yer değiştirir, tepeden bakınca ve şerit boyunca bakınca fark azalır */
  vec3 gb = normalize((cimTers > .5 ? vec3(-cameraPosition.x, cameraPosition.y, 105. - cameraPosition.z) : cameraPosition) - vec3(w.x, 0., w.y)); float yat = clamp(gb.x * 1.12, -1., 1.), ss = s * yat;
  c *= mix(vec3(1.), ss > 0. ? vec3(serit.x * 1.02, serit.x, serit.x * 1.02) : vec3(serit.y * .98, serit.y, serit.y * .98), abs(ss) * (.72 + .5 * gurul(w * .4 + 60.))); c *= 1. + serit.z * s2;
  { /* makinenin gidiş izleri (yaklaşık 1,9 m) ve şeritten şeride küçük ton farkı */ float yl = min(bw.y, 105. - bw.y), gi = yl / (yl < 22. ? 1.8333 : 2.0333), ge = min(fract(gi), 1. - fract(gi)); c *= 1. + (hash2(vec2(floor(gi), 4.) ) - .5) * .055; c *= 1. - .035 * smoothstep(.09, .0, ge); c *= 1. + (hash2(vec2(floor(w.y / 5.8), 11.)) - .5) * .05; }
  /* dört direğin ışığı sahaya düşer: çeyreklerde açık, aralarında ve köşelerde koyu; yakında ot öbekleri görünür */ { vec2 hv = (vec2(abs(w.x), abs(w.y - 52.5)) - vec2(13., 24.)) / vec2(17., 21.); c *= .90 + isikHavuz * exp(-dot(hv, hv)); c *= 1. + ((n1 + n2) * .5 - .5) * obek; }
  /* ışık taç çizgilerine doğru hafifçe düşer */ c *= 1.03 - .12 * smoothstep(16., 38., abs(w.x)) - .05 * smoothstep(38., 58., abs(w.y - 52.5));
  /* krampon izi, kopmuş çim: küçük, seyrek, solgun */
  vec2 hc = floor(w * 1.7), hf = fract(w * 1.7) - .5; float hr = hash2(hc + 3.), iz = step(.86, hr) * smoothstep(.34, .06, length((hf - (vec2(hash2(hc), hash2(hc + 9.)) - .5) * .5) * vec2(1., 1.7))); c *= 1. - .20 * iz;
  vec2 k = vec2(w.x, min(w.y, 105. - w.y)); float agiz = smoothstep(6.4, .4, length((k - vec2(0., 1.2)) * vec2(.80, 1.25))), nokta = smoothstep(1.5, .1, length(k - vec2(0., 11.))), kutu = smoothstep(11., 2., length((k - vec2(0., 7.)) * vec2(.75, 1.2))) * .42, orta = smoothstep(9., 0., length(w - vec2(0., 52.5))) * .40, tac = smoothstep(1.6, .2, abs(w.x + 35.3)) * smoothstep(54., 48., k.y) * .5;
  /* aşınma: maçın çok oynanan yerlerinde seyrek, sarımsı; yama yama, düz leke değil */
  float ya = gurul(w * .85 + 21.) * .6 + gurul(w * 2.7 + 5.) * .4, asin = clamp((agiz * 1.15 + nokta + kutu + orta + tac) * smoothstep(.22, .78, ya + agiz * .25) * (.6 + .7 * n), 0., .85) * .72; c = mix(c, vec3(dot(c, vec3(.35, .5, .15))) * vec3(1.14, 1.04, .62), asin);
  c *= .90 + .20 * gurul(w * .21 + 40.); c = mix(c, c * vec3(1.04, 1.0, .86), smoothstep(.45, .85, gurul(w * .13 + 9.)) * .5); /* metreler boyunca hafif ton farkı */
  parla = (1. + nem.w * ss) * (.72 + .56 * n) * (1. - .6 * asin) * mix(1., clamp(a.g, .2, 2.4), .6); return c;
}
`;
 
export const CIM_ISIK = `#include <lights_physical_pars_fragment>
      void cimIsik(const in IncidentLight L, const in vec3 yr, const in vec3 nr, const in vec3 gz, const in vec3 cc, const in PhysicalMaterial mt, inout ReflectedLight r) {
        vec3 ust = normalize(mix(normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz), nr, .45)); float nl = clamp(dot(nr, L.direction) * .8 + .2 * .45, 0., 1.); r.directDiffuse += nl * L.color * mt.diffuseColor * RECIPROCAL_PI;
        vec3 h = normalize(L.direction + gz); float nh = max(dot(ust, h), 0.), vh = clamp(dot(gz, h), 0., 1.), f = .03 + .97 * pow(1. - vh, 5.);
        r.directSpecular += L.color * vec3(.74, 1., .72) * (pow(nh, nem.y) * f * nem.x * .10 * cimParla); }
      #undef RE_Direct
      #define RE_Direct cimIsik`;
export function cimKur({ kademe = 'pc', pano = null } = {}) {
   
  const U = { cimTers: { value: 0 }, taban: { value: new T.Vector3(.080, .116, .029)   }, serit: { value: new T.Vector4(1.17, .845, .022, 0)   }, nem: { value: new T.Vector4(3.1, 11, .06, .42) }, dokuGuc: { value: kademe === 'pc' ? .85 : 1.15 }, isikHavuz: { value: .26 }, obek: { value: kademe === 'pc' ? .08 : .32 }, cimPus: { value: .16 }, ot: { value: new T.Vector4(0, 0, 1, 0) }   };
  const g = new T.PlaneGeometry(190, 190); g.rotateX(-Math.PI / 2); g.translate(0, 0, 52.5); const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 1.15, p.getZ(i) / 1.15);
  const m = new T.MeshStandardMaterial({ map: resim('cim.webp', true, true, kademe === 'pc' ? 12 : 6), normalMap: kademe === 'pc' ? resim('cim-n.webp', false, true, 4) : null, normalScale: new T.Vector2(.5, .5), roughness: .85, metalness: 0, envMapIntensity: 0 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U); if (pano) Object.assign(s.uniforms, pano.U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vYer;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvYer = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vYer; float cimParla = 0.; uniform vec4 ot;\n' + CIZGI + RENK + (pano ? pano.GLSL : ''))
      .replace('#include <map_fragment>', `
      vec2 w = vYer.xz; vec3 cr = cimRengi(map, w, cimParla); vec2 wdx = dFdx(w), wdy = dFdy(w);
      vec2 wo = w + (vec2(gurul(w * 38.), gurul(w * 38. + 19.)) - .5) * .024; /* kireç ot uçlarında dağılır */ float dc = cizgiler(wo), cz = 0.;
      if (dc < 1.5) { vec2 yn = vec2(cizgiler(w + vec2(.012, 0.)) - cizgiler(w - vec2(.012, 0.)), cizgiler(w + vec2(0., .012)) - cizgiler(w - vec2(0., .012))) / .024; float yl = length(yn); yn = yl > .5 ? yn / yl : vec2(0.);
        float fw = (yl > .5 ? length(vec2(dot(yn, wdx), dot(yn, wdy))) : .5 * (length(wdx) + length(wdy))) * 1.25 + .012, hw = max(.06, .26 * fw); cz = clamp((hw + .5 * fw - max(dc + .06, 0.)) / fw, 0., min(1., 2. * hw / fw)); cz = max(cz, .10 * smoothstep(.07, .0, dc)); }
      float tel = dot(cr, vec3(.3, .6, .1)) / dot(taban, vec3(.3, .6, .1)); cr = mix(cr, vec3(.60, .64, .57) * (.66 + .30 * min(tel, 1.6)), cz * .88); cimParla *= 1. - .6 * cz;
      float dis = smoothstep(0., .25, max(max(-(cimTers > .5 ? -w.x : w.x) - 46., (cimTers > .5 ? -w.x : w.x) - 66.) /* yakın yanda kamera tribünü gizlidir, altı çim kalır; 37,6 iken koyu zemin yayın kadrajının köşesine giriyordu; uzak yanda levha örter */, max(-w.y - 5.2, w.y - 110.2))); cr = mix(cr, vec3(.040, .044, .046), dis); cimParla *= 1. - .85 * dis;
      { /* otun dibi: tek tek ot çizilirken zemin gölgede kalır */ vec2 ow = cimTers > .5 ? vec2(-w.x, 105. - w.y) : w, od = abs(ow - ot.xy) / ot.z; cr *= 1. - .10 * ot.w * (1. - smoothstep(.22, .50, max(od.x, od.y))); }
      diffuseColor.rgb *= cr;`.replace('diffuseColor.rgb *= cr', 'diffuseColor.rgb = cr'))
       
      .replace('#include <lights_physical_pars_fragment>', CIM_ISIK)
      .replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, vec3(.040, .056, .072), cimPus * smoothstep(55., 125., length(vViewPosition))); /* uzak yanda çok hafif pus */\n#include <opaque_fragment>')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      reflectedLight.indirectSpecular = vec3(0.);` + (pano ? `
      { /* ışıklı levha ıslak çime vurur: ilk iki metrede silik, dağınık renk */ float yn = 38.1 - abs(vYer.x); vec2 pu = vec2(vYer.z * sign(vYer.x), .5); float uk = min(vYer.z + 5.6, 110.6 - vYer.z); if (uk < yn) { yn = uk; pu.x = vYer.x; } if (yn > 0. && yn < 7.) reflectedLight.directSpecular += panoRenk(pu, 6.) * nem.z * exp(-yn / 1.7) * (.6 + .4 * cimParla); }` : ''));
  };
  const ag = new T.Mesh(g, m); ag.receiveShadow = true; ag.name = 'cim'; return { ag, U };
}
