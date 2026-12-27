import * as T from '../../lib/three.module.min.js';
import { HAVA } from '../../veri/hava.js';
import { HAVU, YAG, hacimli } from './yuzey.js';
import { ortak } from '../malzeme.js';
import { ruzgarYonu } from './yasam.js';
import { zar } from '../hesap.js';
const KUTU = [26, 13, 26];
export function yagis(kar, n) {
  const r = zar(kar ? 91 : 83), P = new Float32Array(n * 12), K = new Float32Array(n * 8), I = []; for (let i = 0; i < n; i++) { const a = [r(), r(), r()], h = r(); for (let k = 0; k < 4; k++) { P.set(a, (i * 4 + k) * 3); K.set([k & 1 ? 1 : -1, k & 2 ? 1 : 0], (i * 4 + k) * 2); } void h; const t = i * 4; I.push(t, t + 1, t + 2, t + 1, t + 3, t + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('ks', new T.BufferAttribute(K, 2)); g.setIndex(I);
  const u = { za: { value: 0 }, kut: { value: new T.Vector3(...KUTU) }, hiz: { value: new T.Vector3() }, px: { value: 1 / 900 } };
  const m = new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, fog: false, toneMapped: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
    vertexShader: `attribute vec2 ks; uniform float za,px; uniform vec3 kut,hiz; varying vec2 u; varying float a; void main(){ float f=fract(position.x*91.7+position.z*37.3); vec3 h=hiz*(.82+.36*f), p=position*kut+h*za; ${kar ? 'p.x+=sin(za*1.3+f*40.)*.22; p.z+=cos(za*1.1+f*57.)*.22;' : ''} p=mod(p-cameraPosition+kut*.5,kut)-kut*.5+cameraPosition; float d=distance(p,cameraPosition); u=vec2(ks.x,ks.y*2.-1.);
      ${kar ? 'vec4 q=viewMatrix*vec4(p,1.); float s=max(.006+.008*f,-q.z*px*.55); q.xy+=vec2(ks.x,ks.y*2.-1.)*s; gl_Position=projectionMatrix*q; a=.85*smoothstep(13.,9.,d)*smoothstep(.5,1.3,d);'
        : 'vec3 y=normalize(h), s=normalize(cross(y,normalize(p-cameraPosition))); float e=max(.0012,d*px*.95); p+=y*(ks.y-.5)*(.20+.16*f)+s*ks.x*e; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); a=.32*min(1.,.0012/(d*px*.95)+.42)*smoothstep(13.,8.,d)*smoothstep(.7,1.8,d);'} if(p.y<.02) a*=smoothstep(-3.4,-2.6,p.y)*.5; }`,
    fragmentShader: kar ? 'varying vec2 u; varying float a; void main(){ float d=dot(u,u); if(d>1.) discard; gl_FragColor=vec4(vec3(.44,.455,.475),a*smoothstep(1.,.25,d)); }' : 'varying vec2 u; varying float a; void main(){ gl_FragColor=vec4(vec3(.42,.44,.47),clamp(a,0.,1.)*max(0.,1.-u.x*u.x)*smoothstep(1.,.3,abs(u.y))); /* ince üçgende u.x kenarın dışına taşar: eksi pay siyah nokta yapıyordu */ }' });
  const ag = new T.Mesh(g, m); ag.frustumCulled = false; ag.renderOrder = 40; return ag;
}
const MIL = [['kepce', [1.49, 1.67, -.92], [-.12, .83, 0], .54, 52, 104], ...['kamyon', 'kamyon2'].flatMap(k => [.78, -.10].map(z => [k, [4.45, 1.90, z], [-.31, .88, 0], .60, 80, 88]))];
function silecekler(s) {
  const m = hacimli(new T.MeshStandardMaterial({ color: '#141518', roughness: .55 })), kutu = (a, b, c, y, x) => new T.BoxGeometry(a, b, c).translate(x, y, 0);
  return MIL.map(([ad, yer, yk, boy, yat, sup]) => { const g = new T.Group(), y = new T.Vector3(...yk).normalize(), x = new T.Vector3(y.y, -y.x, 0), z = new T.Vector3(0, 0, 1), kol = new T.Group(); for (const q of [kutu(.014, boy * .62, .016, boy * .31, .030), kutu(.022, boy * .70, .011, boy * .65, .014), kutu(.034, .05, .05, 0, .014)]) kol.add(new T.Mesh(q, m)); g.add(kol); g.matrixAutoUpdate = false; g.matrix.makeBasis(x, y, z).setPosition(...yer); s[ad].ust.add(g); return { kol, yat: yat * Math.PI / 180, sup: sup * Math.PI / 180 }; });
}
export const silme = (t, kar) => { const T0 = kar ? 3.4 : 1.7, f = t % T0 / 1.5; return f >= 1 ? 0 : .5 - .5 * Math.cos(2 * Math.PI * f); };
export class HavaGor {
  constructor(s, ad, { hafif = false } = {}) { this.s = s; this.gun0 = s.gun.intensity; this.gr0 = s.gun.color.clone(); this.or0 = s.sc.environmentIntensity; this.rz0 = ortak.ruzgar.value; this.yag0 = YAG.yag.value; this.hafif = hafif; this.kur(ad); }
  kur(ad) {
    const H = this.H = HAVA[ad] || HAVA.gunes, { s } = this, F = s.film.u; this.ad = ad;
    s.gun.intensity = this.gun0 * H.gunes; s.gun.color.copy(this.gr0).lerp(new T.Color(1, 1, 1), H.bulut * .8); s.sc.environmentIntensity = this.or0 * H.gok; const G = s.gok.material.uniforms; G.bu.value = H.bulut; ortak.ruzgar.value = this.rz0 * H.ruzgar;
    F.sisK.value = H.sis; F.sisR.value.set(...H.sisR); F.doy.value = H.doy; F.hvP.value = H.poz; HAVU.hvI.value = H.islak || 0; HAVU.hvK.value = H.kar || 0;
    if (this.y) { s.sc.remove(this.y); this.y.geometry.dispose(); this.y.material.dispose(); this.y = null; }
    if (H.yagis) { const kar = H.yagis === 'kar', y = this.y = yagis(kar, Math.round((kar ? 6000 : 6500) * (this.hafif ? .4 : 1))), v = kar ? .55 : 1.5; y.material.uniforms.hiz.value.set(ruzgarYonu[0] * v * H.ruzgar, kar ? -1.15 : -8.2, ruzgarYonu[1] * v * H.ruzgar); s.sc.add(y); }
    if (s.par) { s.par.tozK = H.toz; s.par.ruz = H.ruzgar > 1.2 ? [ruzgarYonu[0] * 1.1 * (H.ruzgar - .8), ruzgarYonu[1] * 1.1 * (H.ruzgar - .8)] : null; }
  }
  adim(t) { if (this.y && !this.sil) this.sil = silecekler(this.s); if (this.sil) { const k = this.y ? silme(t, this.H.yagis === 'kar') : 0; for (const q of this.sil) q.kol.rotation.x = q.yat - q.sup * k; } this.s.gok.material.uniforms.za.value = t; if (this.y) { const u = this.y.material.uniforms; u.za.value = t % 3600; u.px.value = 1.5 * Math.tan(this.s.kam.fov * Math.PI / 360) / (this.s.yuks || 720); } }
}
