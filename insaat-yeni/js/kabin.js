import * as T from '../lib/three.module.min.js';
import { Orgu, yer } from './orgu.js';
import { gurultu, sinir, ara } from './hesap.js';
export const MIL = [.79, 1.80, .32];
const uz = (x, y, z) => Math.sqrt(x * x + y * y + z * z), ys = (a, b, k) => { const h = sinir(.5 + .5 * (b - a) / k, 0, 1); return ara(b, a, h) - k * h * (1 - h); };
const kap = (p, a, b, r0, r1) => { const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], u = p[0] - a[0], v = p[1] - a[1], w = p[2] - a[2], t = sinir((u * x + v * y + w * z) / (x * x + y * y + z * z), 0, 1); return [uz(u - x * t, v - y * t, w - z * t) - ara(r0, r1, t), t]; };
export function hacimAg(f, k0, k1, h) {
  const n = [0, 1, 2].map(i => Math.ceil((k1[i] - k0[i]) / h) + 1), [nx, ny, nz] = n, D = new Float32Array(nx * ny * nz).fill(1), K = new Int32Array(nx * ny * nz).fill(-1), P = [], q = [0, 0, 0], at = (i, j, k) => (k * ny + j) * nx + i;
  const B = 5, sinirB = h * B * .87 * 1.35;
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) { q[0] = k0[0] + (i + B / 2 - .5) * h; q[1] = k0[1] + (j + B / 2 - .5) * h; q[2] = k0[2] + (k + B / 2 - .5) * h; const m = f(q), uzak = Math.abs(m) > sinirB; for (let c = k; c < Math.min(nz, k + B); c++) for (let b = j; b < Math.min(ny, j + B); b++) for (let a = i; a < Math.min(nx, i + B); a++) { if (uzak) { D[at(a, b, c)] = m; continue; } q[0] = k0[0] + a * h; q[1] = k0[1] + b * h; q[2] = k0[2] + c * h; D[at(a, b, c)] = f(q); } }
  const KS = [0, 1, nx, nx + 1, nx * ny, nx * ny + 1, nx * ny + nx, nx * ny + nx + 1]; for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const o0 = at(i, j, k); let ek = 0; for (let e = 0; e < 8; e++) if (D[o0 + KS[e]] < 0) ek++; if (!ek || ek === 8) continue; let s = 0, x = 0, y = 0, z = 0; const d = (a, b, c) => D[at(i + a, j + b, k + c)]; for (let e = 0; e < 3; e++) for (let u = 0; u < 2; u++) for (let v = 0; v < 2; v++) { const a = e === 0 ? [0, u, v] : e === 1 ? [u, 0, v] : [u, v, 0], b = a.slice(); b[e] = 1; const A = d(...a), B = d(...b); if (A < 0 === B < 0) continue; const t = A / (A - B); s++; x += a[0] + (e === 0 ? t : 0); y += a[1] + (e === 1 ? t : 0); z += a[2] + (e === 2 ? t : 0); } if (!s) continue; K[at(i, j, k)] = P.length / 3; P.push(k0[0] + (i + x / s) * h, k0[1] + (j + y / s) * h, k0[2] + (k + z / s) * h); }
  const I = []; for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const A = D[at(i, j, k)] < 0; for (let e = 0; e < 3; e++) { const B = D[at(i + (e === 0), j + (e === 1), k + (e === 2))] < 0; if (A === B) continue; const c = e === 0 ? [K[at(i, j - 1, k - 1)], K[at(i, j, k - 1)], K[at(i, j, k)], K[at(i, j - 1, k)]] : e === 1 ? [K[at(i - 1, j, k - 1)], K[at(i - 1, j, k)], K[at(i, j, k)], K[at(i, j, k - 1)]] : [K[at(i - 1, j - 1, k)], K[at(i, j - 1, k)], K[at(i, j, k)], K[at(i - 1, j, k)]]; if (c.some(v => v < 0)) continue; A ? I.push(c[0], c[1], c[2], c[0], c[2], c[3]) : I.push(c[0], c[2], c[1], c[0], c[3], c[2]); } }
  const N = new Float32Array(P.length), e = h * .35; for (let i = 0; i < P.length; i += 3) { const g = a => { q[0] = P[i]; q[1] = P[i + 1]; q[2] = P[i + 2]; q[a] += e; const u = f(q); q[a] -= 2 * e; return u - f(q); }, x = g(0), y = g(1), z = g(2), L = uz(x, y, z) || 1; N[i] = x / L; N[i + 1] = y / L; N[i + 2] = z / L; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setIndex(I); return g;
}
const SAP = [.004, .085, 0], ekle3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const PARMAK = [
  [[-.006, .092, .040], [.034, .098, .027], [.041, .096, -.006], [.024, .093, -.028], .0112],
  [[-.004, .070, .043], [.036, .073, .028], [.041, .071, -.008], [.019, .069, -.031], .0116],
  [[-.006, .047, .042], [.033, .049, .028], [.038, .048, -.007], [.017, .047, -.029], .0110],
  [[-.010, .026, .038], [.025, .027, .027], [.031, .027, -.003], [.014, .027, -.024], .0098]].map(p => p.map(v => Array.isArray(v) ? ekle3(v, SAP) : v));
const BAS = [[-.060, .062, .010], [-.036, .098, -.014], [-.010, .116, -.032], [.020, .121, -.030]].map(v => ekle3(v, SAP)), BILEK = ekle3([-.088, .046, .024], SAP), DIRSEK = [-.40, .085, .0];
function elF(p) {
  let d = 1, kiv = 0; const pr = [];
  for (const q of PARMAK) { const r = q[4], a = kap(p, q[0], q[1], r * 1.10, r * 1.03)[0], b = kap(p, q[1], q[2], r * 1.03, r * .97)[0], c = kap(p, q[2], q[3], r * .97, r * .86)[0]; pr.push(ys(ys(a, b, .004), c, .004)); for (const j of [q[1], q[2]]) kiv += .0006 * Math.exp(-((uz(p[0] - j[0], p[1] - j[1], p[2] - j[2]) - r) ** 2) / .00002) * Math.sin((p[0] - p[2]) * 620); }
  for (const v of pr) d = ys(d, v, .0035);
  let av = 1; for (const q of PARMAK) av = ys(av, kap(p, q[0], ekle3(BILEK, [.012, (q[0][1] - BILEK[1]) * .45, 0]), .0135, .0165)[0], .012);
  av = ys(av, kap(p, ekle3([-.040, .050, .020], SAP), ekle3([-.030, .078, .012], SAP), .019, .017)[0], .012); d = ys(d, av, .007);
  let b = ys(kap(p, BAS[0], BAS[1], .0170, .0142)[0], kap(p, BAS[1], BAS[2], .0142, .0125)[0], .005); b = ys(b, kap(p, BAS[2], BAS[3], .0125, .0100)[0], .004); d = ys(d, b, .010);
  d = ys(d, kap(p, BILEK, ekle3(BILEK, [-.028, -.002, -.002]), .0262, .0285)[0], .014);
  return d + kiv + .0011 * (gurultu(p[0] * 95 + 9, p[1] * 95 + p[2] * 70 + 9) - .5) + .0016 * (gurultu(p[0] * 38 + 40, p[1] * 38 - p[2] * 38 + 40) - .5);
}
const eks = (a, b) => { const v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = uz(...v); return [v.map(x => x / L), L]; }, [KY, KL] = eks(BILEK, DIRSEK);
const boy = p => (p[0] - BILEK[0]) * KY[0] + (p[1] - BILEK[1]) * KY[1] + (p[2] - BILEK[2]) * KY[2];
function lastikF(p) { const t = boy(p), a = Math.atan2(p[1] - ara(BILEK[1], DIRSEK[1], t / KL), p[2] - ara(BILEK[2], DIRSEK[2], t / KL)); const [d] = kap(p, ekle3(BILEK, KY.map(v => v * -.004)), ekle3(BILEK, KY.map(v => v * .040)), .0318, .0338); return Math.max(d, t - .042, -.012 - t) + .0008 * Math.sin(a * 34) - .0024 * Math.exp(-((t + .008) ** 2) / .000010); }
function kolF(p) { const t = boy(p) / KL, a = Math.atan2(p[1] - ara(BILEK[1], DIRSEK[1], t), p[2] - ara(BILEK[2], DIRSEK[2], t)); let r = ara(.0375, .054, sinir(t, 0, 1) ** .8); r += .0042 * Math.sin(t * 58 + 1.6 * Math.sin(a + .7) + 5 * gurultu(t * 7 + 3, a * 1.2 + 9)) * sinir((t - .16) * 5, .15, 1) + .006 * (gurultu(t * 9 + 20, a * 1.4 + 20) - .5); if (t < .16) r = ara(.0400, .0415, t / .16) + .0009 * Math.sin(a * 22) + .0030 * Math.exp(-((t - .062) ** 2) / .00022) - .0016 * Math.exp(-((t - .125) ** 2) / .00006);   const [d] = kap(p, BILEK, DIRSEK, 0, 0); return Math.max(d - r, (.045 - t) * KL); }
function sapF(p) { const q = [p[0] - SAP[0], p[1] - SAP[1], p[2]], e = q[0] - q[1] * .10, sis = .0185 + .0032 * Math.exp(-((q[1] - .055) ** 2) / .0006), g = Math.max(Math.hypot(e, q[2] * 1.12) - sis, q[1] - .118, -.004 - q[1]); const x = q[0] - .016, y = q[1] - .132, u = x * .93 + y * .36, v = -x * .36 + y * .93, bx = Math.abs(u) - .018, by = Math.abs(v) - .010, bz = Math.abs(q[2]) - .013, b = uz(Math.max(bx, 0), Math.max(by, 0), Math.max(bz, 0)) + Math.min(Math.max(bx, by, bz), 0) - .0085; const et = Math.max(Math.hypot(q[0], q[2]) - ara(.0285, .021, sinir(q[1] / .014, 0, 1)), Math.abs(q[1] - .005) - .009); return ys(ys(g, b, .014), et, .006); }
const boyaV = (o, i0, f) => { const c = new T.Color(); for (let i = i0; i < o.p.length / 3; i++) { f(o.p.slice(i * 3, i * 3 + 3), o.n.slice(i * 3, i * 3 + 3), c); o.c[i * 3] = c.r; o.c[i * 3 + 1] = c.g; o.c[i * 3 + 2] = c.b; } };
const ORGU = new T.Color('#3f474c'), KAPLAMA = new T.Color('#24282b'), TOZ = new T.Color('#5c5040'), CEKET = new T.Color('#34405a'), SOLUK = new T.Color('#5d6880');
let bel = null; const parcalar = () => bel ||= { el: hacimAg(elF, [-.13, .080, -.055], [.065, .228, .078], .0046), las: hacimAg(lastikF, [-.165, .08, -.03], [-.080, .185, .078], .0046), kol: hacimAg(kolF, [-.47, .015, -.065], [-.09, .19, .085], .0085), sap: hacimAg(sapF, [-.035, .070, -.035], [.055, .250, .035], .0045) };
export function kumandaEli(s) {
  const o = new Orgu(), M = yer(0, 0, 0, 0, 0, 0, 1, 1, s), g = parcalar(); let i;
  o.ekle(g.sap, M, '#1d1f21', [0, .50, .35, 0]);
  i = o.p.length / 3; o.ekle(g.el, M, '#ffffff', [0, .80, .30, 0]); boyaV(o, i, (p, n, c) => { const q = [p[0], p[1], p[2] * s], arka = q[2] * 24 - q[0] * 11 - .34 + .5 * (gurultu(q[0] * 60 + 9, q[1] * 60 + 9) - .5), k = sinir(arka * 3.2, 0, 1) * sinir((q[0] < .012 ? 1 : 1 - (q[0] - .012) * 60), 0, 1); c.copy(KAPLAMA).lerp(ORGU, k).lerp(TOZ, sinir(1.5 * gurultu(q[0] * 55 + 5, q[1] * 55 + q[2] * 40 + 5) - .78, 0, .34) + .05 * sinir(n[1], 0, 1)); c.multiplyScalar(.86 + .28 * gurultu(q[0] * 150 + 9, q[1] * 150 + 9)); });
  o.ekle(g.las, M, '#8a4522', [0, .92, .30, 0]);
  i = o.p.length / 3; o.ekle(g.kol, M, '#ffffff', [0, .94, .45, 0]); boyaV(o, i, (p, n, c) => c.copy(CEKET).lerp(SOLUK, .30 * gurultu(p[0] * 40 + 40, p[1] * 40 + 9) + .20 * sinir(n[1], 0, 1)));
  const D = (x, z, r, renk, y = 0) => { const X = SAP[0] + .016 + x, Y = SAP[1] + .1555 - x * .39 + y; o.boru([X, Y - .004, z * s], [X + .0010, Y + .0035, z * s], r, renk, 'plastik', 14, r * .86); }; D(.010, .006, .0052, '#7c241b', .0025); D(-.004, .009, .0046, '#6d6f6e'); D(.004, -.004, .0040, '#6d6f6e');
  return o;
}
export function konsol(K) {
  for (const s of [-1, 1]) { const z = -.92 + s * MIL[2], n = 5; for (let i = 0; i < n; i++) { const y0 = MIL[1] - .006 + i * .0165, r0 = .047 - i * .0044, k = 22; K.boru([MIL[0], y0, z], [MIL[0], y0 + .0085, z], r0 - .008, '#17181a', 'lastik', k, r0, false); K.boru([MIL[0], y0 + .0085, z], [MIL[0], y0 + .0170, z], r0, '#17181a', 'lastik', k, r0 - .0125, false); }
    K.kutu(.115, .012, .112, MIL[0], MIL[1] - .004, z, '#202224', 'plastik', { pah: .005 }); }
}
export function uzakEl(s) { const o = new Orgu(); o.boru([-.40, .085, 0], [-.09, .13, .024 * s], .054, '#34405a', 'bez', 8, .040); o.boru([-.10, .13, .024 * s], [-.02, .15, .030 * s], .033, '#4b5052', 'bez', 8, .040); o.boru([-.02, .15, .030 * s], [.030, .15, -.004 * s], .040, '#2c3033', 'bez', 8, .036); o.boru([0, .085, 0], [.012, .235, 0], .022, '#1d1f21', 'plastik', 8, .026); return o; }
export const EKR = { yer: [1.16, 1.93, -.585, 0, -.46, -.40], en: .176, boy: .125 };
export class KabinIci {
  constructor() {
    this.kok = new T.Group(); const c = this.c = document.createElement('canvas'); c.width = 352; c.height = 250; this.dk = new T.CanvasTexture(c); this.dk.colorSpace = T.SRGBColorSpace; this.dk.anisotropy = 4;
    const e = new T.Mesh(new T.PlaneGeometry(EKR.en, EKR.boy), new T.MeshBasicMaterial({ map: this.dk, color: '#b9bcbb' })); yer(...EKR.yer).multiply(yer(-.0225, 0, 0, 0, -Math.PI / 2, 0)).decompose(e.position, e.quaternion, e.scale); this.kok.add(e); this.son = '';
    this.H = new T.WebGLRenderTarget(1280, 246, { type: T.HalfFloatType, depthBuffer: true, samples: 0 }); this.cek_ = false; const R = [1.578, 2.36, -1.634], G = [.46, 2.40, -.92], v = new T.Vector3(R[0] - G[0], R[1] - G[1], R[2] - G[2]).normalize(), y = new T.Vector3(-1, -.17, -.12).normalize(), n = y.clone().sub(v).normalize();
    const m = new T.ShaderMaterial({ uniforms: { t: { value: this.H.texture }, a: { value: 0 }, sis: { value: new T.Color('#c9bda9') } }, toneMapped: true,
      vertexShader: 'varying vec3 vY; varying vec3 vN; varying vec2 vU; varying vec3 vP; uniform float a; void main(){ vU=uv*2.-1.; vP=(modelMatrix*vec4(position,1.)).xyz; vY=vP-cameraPosition; vec3 sag=normalize(mat3(modelMatrix)*vec3(1.,0.,0.)), yuk=normalize(mat3(modelMatrix)*vec3(0.,1.,0.)); vN=normalize(mat3(modelMatrix)*vec3(0.,0.,1.)+sag*vU.x*.10+yuk*vU.y*.13); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }',
      fragmentShader: `varying vec3 vY; varying vec3 vN; varying vec2 vU; varying vec3 vP; uniform sampler2D t; uniform float a; uniform vec3 sis;
      void main(){ vec3 r=reflect(normalize(vY),normalize(vN)); float te=atan(r.z,r.x), k=floor((te+.7853982)/1.5707963), d=te-k*1.5707963; k=mod(k+4.,4.); float ca=cos(d), u=tan(d)*.5+.5, w=r.y/max(.05,length(r.xz))/ca/.7673*.5+.5;
        vec3 c=texture2D(t,vec2((k+clamp(u,.004,.996))*.25,clamp(w,.01,.99))).rgb;
        // Makinenin kendi yan yüzü: kabin arkası ve motor kaputu
        float C=cos(a), S=sin(a); vec3 q=vec3(r.x*C+r.z*S,r.y,-r.x*S+r.z*C); if(q.z>.001){ float s=.254/q.z, x=1.578+q.x*s, y=2.36+q.y*s; float ust=x>-.24?2.90:x>-1.72?2.02:2.05; if(x>-2.75&&x<1.45&&y>1.12&&y<ust){ bool cam=x>-.18&&y>1.62; c=cam?vec3(.05,.065,.07)+c*.25:x<-1.72?vec3(.030,.052,.058):vec3(.013,.085,.108); c*=.55+.5*smoothstep(1.1,2.1,y); if(abs(x+.24)<.05||y>ust-.05) c*=.35; } else if(x>-1.75&&y>.05&&y<.95) c=vec3(.075,.062,.048); }
        float ken=max(abs(vU.x),abs(vU.y)); c*=.80; c=mix(c,vec3(.20,.17,.13),.10+.35*smoothstep(.80,1.,ken)); gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
    const p = this.ayna = new T.Mesh(new T.PlaneGeometry(.150, .275), m); p.position.set(...R).addScaledVector(n, .030); p.lookAt(p.position.clone().add(n)); this.kok.add(p); this.kok.visible = false;
  }
  tazele(r, sahne, kepceKok, o) {
    const y = this.cy, k = o.kamyon.durum; if (y.o !== o || y.k !== k || Math.hypot(o.mx - y.x, o.mz - y.z) > .8 || o.t - y.t > 12) { Object.assign(y, { o, k, x: o.mx, z: o.mz, t: o.t }); this.sira = [0, 1, 2, 3]; this.ca = o.a; }
    if (this.sira.length) this.cek(r, sahne, kepceKok, o, [this.sira.shift()], this.ca);
  }
  cek(r, sahne, kepceKok, o, yon = [0, 1, 2, 3], aci = o.a) {
    if (yon.length > 1) { this.cy = { o, k: o.kamyon.durum, x: o.mx, z: o.mz, t: o.t }; this.sira = []; }
    const k = this.kam ||= new T.PerspectiveCamera(2 * Math.atan(.7673) * 180 / Math.PI, 320 / 246, .3, 200), C = Math.cos(aci), S = Math.sin(aci), g = kepceKok.visible, h = r.getRenderTarget(), oto = r.shadowMap.autoUpdate; k.position.set((o.mx || 0) + 1.578 * C + 1.634 * S, 2.36, (o.mz || 0) + 1.578 * S - 1.634 * C); kepceKok.visible = false; r.setRenderTarget(this.H); r.setScissorTest(false);
    try { if (yon.length < 4) r.shadowMap.autoUpdate = false; for (const i of yon) { const t = i * Math.PI / 2; this.H.viewport.set(i * 320, 0, 320, 246); this.H.scissor.set(i * 320, 0, 320, 246); this.H.scissorTest = true; r.setRenderTarget(this.H); k.lookAt(k.position.x + Math.cos(t), k.position.y, k.position.z + Math.sin(t)); k.updateMatrixWorld(); r.render(sahne, k); r.shadowMap.autoUpdate = false; } } finally { kepceKok.visible = g; r.shadowMap.autoUpdate = oto; r.setRenderTarget(h); }
  }
  guncelle(o) {
    this.ayna.material.uniforms.a.value = o.a; const isi = 62 + 21 * (1 - Math.exp(-o.sure / 160)), yakit = Math.max(.08, .72 - o.sure / 3600 * 14 / 300), saat = 4812.6 + o.sure / 3600, dv = Math.round((1000 + 900 * Math.min(1, o.yuk || 0) ** .5) / 50) * 50, y = [Math.round(isi), Math.round(yakit * 50), saat.toFixed(1), dv].join(); if (y === this.son) return; this.son = y;
    const g = this.c.getContext('2d'); g.fillStyle = '#10181b'; g.fillRect(0, 0, 352, 250); g.fillStyle = '#1b262a'; g.fillRect(0, 0, 352, 40); g.font = '600 22px "Bahnschrift","Roboto Condensed","Arial Narrow",sans-serif'; g.textBaseline = 'middle'; g.fillStyle = '#cfd8d6'; g.textAlign = 'left'; g.fillText('İŞ KİPİ  P', 14, 21); g.textAlign = 'right'; g.fillText(saat.toFixed(1).replace('.', ',') + ' sa', 338, 21);
    const kad = (x, ad, v, alt, kr) => { g.lineWidth = 11; g.lineCap = 'butt'; g.strokeStyle = '#2b383c'; g.beginPath(); g.arc(x, 122, 52, Math.PI * .8, Math.PI * 2.2); g.stroke(); g.strokeStyle = '#8e2f22'; g.beginPath(); kr > 0 ? g.arc(x, 122, 52, Math.PI * 2.05, Math.PI * 2.2) : g.arc(x, 122, 52, Math.PI * .8, Math.PI * .95); g.stroke(); const t = Math.PI * (.8 + 1.4 * v); g.strokeStyle = '#e6e2d4'; g.lineWidth = 4; g.beginPath(); g.moveTo(x + Math.cos(t) * 12, 122 + Math.sin(t) * 12); g.lineTo(x + Math.cos(t) * 55, 122 + Math.sin(t) * 55); g.stroke(); g.textAlign = 'center'; g.fillStyle = '#9fb0b0'; g.font = '500 17px "Bahnschrift","Roboto Condensed",sans-serif'; g.fillText(ad, x, 178); g.fillStyle = '#e6e2d4'; g.fillText(alt, x, 154); }; kad(92, 'SU ISISI', sinir((isi - 40) / 70, 0, 1), Math.round(isi) + '°', 1); kad(260, 'YAKIT', yakit, '%' + Math.round(yakit * 100), -1);
    g.fillStyle = '#1b262a'; g.fillRect(12, 200, 328, 38); g.fillStyle = '#c98b34'; g.fillRect(12, 200, 328 * sinir((dv - 800) / 1300, 0, 1), 38); g.fillStyle = '#e6e2d4'; g.textAlign = 'left'; g.font = '600 20px "Bahnschrift","Roboto Condensed",sans-serif'; g.fillText(dv.toLocaleString('tr-TR') + ' dev/dk', 22, 220); this.dk.needsUpdate = true;
  }
}
