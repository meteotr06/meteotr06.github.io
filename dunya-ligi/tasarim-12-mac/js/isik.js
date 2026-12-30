

import * as T from '../varlik/three.module.min.js?v=210180800431376';
import { DIREK } from './stat.js?v=210180800431376';
 
export const ISIK_YER = [{ yer: [-46, 60, 14], kuv: 1.50 }, { yer: [44, 66, 10], kuv: .95 }, { yer: [-44, 62, 96], kuv: 1.10 }, { yer: [48, 58, 90], kuv: 1.35 }];
export const KADEME = {
  pc: { oran: 1.25, golge: 2048, golgeli: [0, 1, 2, 3], yari: 22, yon: [0, 1, 2, 3], film: true, leke: .66, govde: .46   },
  telefon: { oran: 1, golge: 1024, golgeli: [], lamba: [0, 3], lambaKat: 1.85, yari: 200  , yon: [0, 1, 2, 3], yonGuc: .33, govde: .56, film: false, leke: .78 }
};
 
const BAKIS = { guc: 1.32, doygun: 1.17, poz: 1.6 };
const EGRI = `
vec3 yayinEgri(vec3 v) { const mat3 A = mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104); const mat3 I = mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);
  v = A * v; v = clamp((log2(max(v, 1e-10)) + 12.47393) / 16.5, 0., 1.); vec3 x2 = v * v, x4 = x2 * x2; v = 15.5 * x4 * x2 - 40.14 * x4 * v + 31.96 * x4 - 6.868 * x2 * v + .4298 * x2 + .1191 * v - .00232;
  float l = dot(v, vec3(.2126, .7152, .0722)); v = pow(max(v, 0.), vec3(${BAKIS.guc.toFixed(3)})); v = mix(vec3(l), v, ${BAKIS.doygun.toFixed(3)}); v = pow(max(I * v, 0.), vec3(2.2)); v = max(v * 1.55 - .0034, 0.); return min(mix(v, .8 + .2 * (1. - exp((.8 - v) * 5.)), step(.8, v)), 1.); /* siyah ezilmez, beyaz forma patlamaz, lamba patlar */ }
`;
T.ShaderChunk.tonemapping_pars_fragment = T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', EGRI + 'vec3 CustomToneMapping( vec3 color ) { return yayinEgri( color * toneMappingExposure ); }');

export function cizerKur(tuval, { kademe = 'pc' } = {}) {
  const r = new T.WebGLRenderer({ canvas: tuval, antialias: !KADEME[kademe].film, powerPreference: 'high-performance' });
  r.toneMapping = T.CustomToneMapping; r.toneMappingExposure = BAKIS.poz; r.shadowMap.enabled = kademe === 'pc'; r.shadowMap.type = T.PCFShadowMap;   r.setClearColor(0x03060a); return r;
}
export function isikKur(sahne, ciz, { kademe = 'pc' } = {}) {
  const K = KADEME[kademe]; sahne.fog = new T.FogExp2(new T.Color().setRGB(.0105, .0150, .0190), .0044);
  const gok = new T.HemisphereLight(0xc9d3dc, 0x4a5a30, .38); sahne.add(gok);
  const secili = K.lamba || [0, 1, 2, 3], guc_ = (i) => ISIK_YER[i].kuv * (K.lambaKat || 1);
  const isiklar = secili.map((i) => { const { yer: [x, y, z] } = ISIK_YER[i], kuv = guc_(i);
    const l = new T.SpotLight(0xf6faff, kuv, 0, 1.45, 0, 0); l.position.set(x, y, z); l.target.position.set(0, 0, 52.5);
    if (K.golgeli.includes(i)) { l.castShadow = true; l.shadow.mapSize.set(K.golge, K.golge); l.shadow.intensity = kademe === 'pc' ? .92 : .80; l.shadow.camera.near = 25; l.shadow.camera.far = 210; l.shadow.bias = -.00012; l.shadow.normalBias = .012; l.shadow.radius = kademe === 'pc' ? 2.0 : 1.5; }
    sahne.add(l, l.target); return l;
  });
   
  const ortam = () => { const o = new T.Scene(), ekle = (g, r, f) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(...r), side: T.DoubleSide })); f(m); o.add(m); }; o.background = new T.Color(.004, .006, .010);
    for (const [x, y, z] of DIREK) ekle(new T.PlaneGeometry(1.5, 1), [26, 27, 28], (m) => { m.position.set(x, y, z - 52.5).normalize().multiplyScalar(9); m.lookAt(0, 0, 0); });
    ekle(new T.CylinderGeometry(9, 7, 3, 32, 1, true), [.018, .021, .026], (m) => { m.position.y = 1.2; }); ekle(new T.CylinderGeometry(7, 7, .16, 32, 1, true), [.16, .20, .20], (m) => { m.position.y = -.2; }); ekle(new T.CircleGeometry(12, 32), [.055, .12, .022], (m) => { m.rotation.x = -Math.PI / 2; m.position.y = -.9; });
    const pm = new T.PMREMGenerator(ciz); if (sahne.environment) sahne.environment.dispose(); sahne.environment = pm.fromScene(o, .03).texture; sahne.environmentIntensity = .85; pm.dispose(); };
  ortam(); ciz.domElement.addEventListener('webglcontextrestored', ortam);
  const S = { isiklar, gok, ortam, pencere: { x: 0, z: 52.5, yari: K.yari },
     
    golgeYeri(x, z, yari = K.yari) { x = Math.round(x); z = Math.round(z); Object.assign(S.pencere, { x, z, yari }); for (const l of isiklar) { l.target.position.set(x, 0, z); l.target.updateMatrixWorld(); if (l.castShadow) { const d = l.position.distanceTo(l.target.position); l.shadow.focus = Math.min(1, 2 * Math.atan(yari / d) / (2 * l.angle)); } } } };
   
  S.plan = (yakin) => { if (S.yakin === yakin) return; S.yakin = yakin; const k = yakin ? [1.45, .40, .40, .95] : [1, 1, 1, 1]; isiklar.forEach((l, j) => { const i = secili[j]; l.intensity = guc_(i) * k[i]; }); gok.intensity = yakin ? .24 : .38; sahne.environmentIntensity = yakin ? .50 : .85; };
  S.golgeYeri(0, 52.5); return S;
}

 
export function lekeKur({ kademe = 'pc', kisi = 26, isik = null } = {}) {
  const tel = kademe !== 'pc', N = kisi * 7 + 1, g = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), guc = new T.InstancedBufferAttribute(new Float32Array(N * 2), 2).setUsage(T.DynamicDrawUsage); g.setAttribute('guc', guc);
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, blending: T.CustomBlending, blendSrc: T.ZeroFactor, blendDst: T.SrcColorFactor, uniforms: { us: { value: tel ? 1 / 2.2 : 1 } }, vertexShader: 'attribute vec2 guc; varying vec2 v, vG; void main() { v = uv * 2. - 1.; vG = guc; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
     
    fragmentShader: 'varying vec2 v, vG; uniform float us; void main() { float d = max(0., 1. - length(v)), a = d * d * (3. - 2. * d); if (vG.y > .5) { float y = v.y * .5 + .5, en = mix(.30, .60, smoothstep(.28, .60, y)) * (1. - .58 * smoothstep(.80, .90, y)), yu_ = mix(.10, .30, y); a = smoothstep(en + yu_, en - yu_ * .8, abs(v.x)) * (1. - .55 * smoothstep(.13, .02, abs(v.x)) * smoothstep(.46, .22, y)) * smoothstep(0., .05, y) * smoothstep(1., .90, y) * mix(1., .72, y); } float k = 1. - vG.x * a; gl_FragColor = vec4(pow(vec3(pow(k, 1.12), k, pow(k, 1.05)), vec3(us)), 1.); }' });
  const ag = new T.InstancedMesh(g, m, N), M = new T.Matrix4(), Q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), P = new T.Vector3(), O = new T.Vector3(), K = KADEME[kademe].leke; ag.frustumCulled = false; ag.count = 0; ag.renderOrder = 1; ag.name = 'leke';
  return { ag, guncelle(L, top = null, kaynak = KADEME[kademe].yon  ) {
    let n = 0; const koy = (x, z, aci, en, boy, k, tur) => { if (n >= N || k <= .003) return; M.compose(P.set(x, .008 + n * .0001, z), Q.setFromAxisAngle(Y, aci), O.set(en, 1, boy)); ag.setMatrixAt(n, M); guc.array[n * 2] = k; guc.array[n * 2 + 1] = tur; n++; };
    for (const o of L) { koy(o.x, o.z, 0, tel ? .92 : 1.05, tel ? .92 : 1.05, KADEME[kademe].govde ?? .30, 0);   for (const [x, y, z, a] of o.ayak || []) { const h = Math.max(0, y); koy(x, z, a || 0, .30 + h * .5, .50 + h * .5, K * Math.max(0, 1 - h / .09), 0); }
        const W = isik && isik.pencere, dis = W && Math.max(Math.abs(o.x - W.x), Math.abs(o.z - W.z)) > W.yari * .95;
      for (const i of dis ? [0, 1, 2, 3] : kaynak) { const [dx, dy, dz] = ISIK_YER[i].yer, ax = o.x - dx, az = o.z - dz, u = Math.hypot(ax, az), boy = 1.8 * u / dy, c = ax / u, s = az / u; koy(o.x + c * boy / 2, o.z + s * boy / 2, Math.atan2(-c, -s), .62, boy, (tel ? KADEME[kademe].yonGuc : dis ? .24 : .23) * ISIK_YER[i].kuv / (tel ? 1.225 : 1), 1); } }
    if (top) { const h = Math.max(0, top[1] - .11); koy(top[0], top[2], 0, .24 + h * .3, .24 + h * .3, .45 * Math.max(0, 1 - h / .5), 0); }
    ag.count = n; ag.instanceMatrix.needsUpdate = true; guc.needsUpdate = true; } };
}

 
const V = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }';
const DER = 'uniform sampler2D der; uniform vec2 yu; float uz(vec2 p){ float z=texture2D(der,p).r; return yu.x*yu.y/(yu.y-z*(yu.y-yu.x)); }';
class Film {
  constructor(r) {
    this.r = r; this.kam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.ag = new T.Mesh(new T.PlaneGeometry(2, 2)); this.ag.frustumCulled = false; const hf = { type: T.HalfFloatType, depthBuffer: false };
    this.ana = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 }); this.ana.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType); this.ao = [0, 1].map(() => new T.WebGLRenderTarget(4, 4, hf)); this.bir = new T.WebGLRenderTarget(4, 4, hf); this.dof = new T.WebGLRenderTarget(4, 4, hf); this.par = Array.from({ length: 5 }, () => [0, 1].map(() => new T.WebGLRenderTarget(4, 4, hf)));
    const d = (v) => ({ value: v }), u = this.u = { t: d(null), der: d(this.ana.depthTexture), aoT: d(null), b: d(null), px: d(new T.Vector2()), yu: d(new T.Vector2(1, 300)), tanj: d(new T.Vector2()), yon: d(new T.Vector2()), za: d(0), poz: d(BAKIS.poz), odak: d(25), acik: d(0),
        sinir: d(140), yaricap: d(.35), temas: d(1.5), esik: d(2.6), tasma: d(.05), keskin: d(.12), tane: d(.008), kose: d(.30), hale: d(.010), lamba: d([0, 1, 2, 3].map(() => new T.Vector3(0, 0, 0))) };
    const m = (f, ek = {}) => new T.ShaderMaterial({ uniforms: u, vertexShader: V, fragmentShader: 'varying vec2 u; ' + f, depthTest: false, depthWrite: false, toneMapped: false, ...ek });
    this.mAo = m(DER + `uniform vec2 tanj,px; uniform float sinir,yaricap,temas; vec3 yer(vec2 p){ float z=uz(p); return vec3((p*2.-1.)*tanj*z,-z); }
      float kuytu(vec3 P,vec3 N,vec3 B,float R,float g,float g2){ float t=0., rp=min(R/(-P.z*tanj.y*2.),.25);
        for(int i=0;i<3;i++){ float f=(float(i)+g)*1.0472; vec2 yo=vec2(cos(f),sin(f)); vec3 yo3=vec3(yo,0.), dik=normalize(cross(yo3,B)), tg=cross(B,dik), np=N-dik*dot(N,dik); float nl=length(np)+1e-5, gam=sign(dot(np,tg))*acos(clamp(dot(np,B)/nl,-1.,1.)); vec2 h=vec2(-1.);
          for(int s=0;s<2;s++){ float si=s==0?-1.:1.; for(int k=0;k<6;k++){ float q=(float(k)+g2)/6.; q*=q; vec2 p=u+si*yo*vec2(tanj.y/tanj.x,1.)*(rp*q+px.y*1.5); if(p.x<0.||p.x>1.||p.y<0.||p.y>1.) break; vec3 D=yer(p)-P; float L=length(D), co=dot(D/L,B); co=mix(-1.,co,clamp(1.6*(1.-L/R),0.,1.)); if(s==0) h.x=max(h.x,co); else h.y=max(h.y,co); } }
          float h1=-acos(h.x), h2=acos(h.y); h1=gam+max(h1-gam,-1.5708); h2=gam+min(h2-gam,1.5708); float cg=cos(gam), sg=sin(gam); t+=nl*.25*((-cos(2.*h1-gam)+cg+2.*h1*sg)+(-cos(2.*h2-gam)+cg+2.*h2*sg)); }
        return clamp(t/3.,0.,1.); }
      void main(){ vec3 P=yer(u); if(-P.z>sinir){ gl_FragColor=vec4(1.); return; } vec3 a=yer(u+vec2(px.x,0.))-P, b=P-yer(u-vec2(px.x,0.)), c=yer(u+vec2(0.,px.y))-P, d=P-yer(u-vec2(0.,px.y)); vec3 N=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d)), B=normalize(-P);
        float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))), g2=fract(g*7.31+.37); float a1=kuytu(P,N,B,yaricap,g,g2); a1=pow(a1,temas*smoothstep(sinir,sinir-12.,-P.z)); gl_FragColor=vec4(a1,0.,0.,1.); }`);
    this.mBul = m(DER + `uniform sampler2D t; uniform vec2 yon; void main(){ float z=uz(u), a=0., w=0.; for(int i=-3;i<=3;i++){ vec2 p=u+yon*float(i); float k=exp(-abs(uz(p)-z)/(z*.004+.02))*exp(-float(i*i)*.14); a+=texture2D(t,p).r*k; w+=k; } gl_FragColor=vec4(a/w,0.,0.,1.); }`);
    this.mBir = m(`uniform sampler2D t,aoT; void main(){ vec3 c=texture2D(t,u).rgb; float a=.34+.66*texture2D(aoT,u).r; /* kuytu simsiyah olmaz: kumaş içi ve kıvrım rengini korur */ gl_FragColor=vec4(min(c*a,vec3(40.)),1.); }`);
    this.mDof = m(DER + `uniform sampler2D t; uniform float odak,acik; uniform vec2 px; float coc(float z){ return clamp(acik*abs(z-odak)/z,0.,.024); } void main(){ float z=uz(u), c0=coc(z); vec3 s=texture2D(t,u).rgb; float w=1.; float g=6.2831*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); float en=c0; if(en<px.y*.6){ gl_FragColor=vec4(s,1.); return; }
      for(int i=0;i<44;i++){ float q=sqrt((float(i)+.5)/44.), f=g+float(i)*2.39996; vec2 p=u+vec2(cos(f)*px.x/px.y,sin(f))*q*en; float zz=min(uz(p),min(uz(p+px),uz(p-px))) /* kenar yumuşatmasının karışık pikselleri öndekine sayılır */, cc=coc(zz), k=zz>z+.05?min(cc,c0*1.5):cc, ag=smoothstep(q*en-px.y*1.5,q*en+px.y*.5,k); if(zz<z-1.&&cc<c0*.4) ag=0.; s+=min(texture2D(t,p).rgb,vec3(12.))*ag; w+=ag; } gl_FragColor=vec4(s/w,1.); }`);
     
    this.mEsik = m(`uniform sampler2D t; uniform vec2 px; uniform float esik,poz; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec3 q=min(texture2D(t,u+px*vec2(i%2==0?-1.:1.,i<2?-1.:1.)).rgb*poz,vec3(24.)); float l=max(q.r,max(q.g,q.b)); c+=q*max(l-esik,0.)/max(l,1e-4); } gl_FragColor=vec4(c*.25,1.); }`);
    this.mIn = m(`uniform sampler2D t; uniform vec2 px; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++) c+=texture2D(t,u+px*vec2(i%2==0?-1.:1.,i<2?-1.:1.)).rgb; gl_FragColor=vec4(c*.25,1.); }`);
    this.mGa = m(`uniform sampler2D t; uniform vec2 yon; void main(){ vec3 c=texture2D(t,u).rgb*.227; c+=(texture2D(t,u+yon*1.385).rgb+texture2D(t,u-yon*1.385).rgb)*.3162; c+=(texture2D(t,u+yon*3.23).rgb+texture2D(t,u-yon*3.23).rgb)*.0703; gl_FragColor=vec4(c,1.); }`);
    this.mTop = m('uniform sampler2D t; void main(){ gl_FragColor=vec4(texture2D(t,u).rgb,1.); }', { blending: T.AdditiveBlending, transparent: true });
    this.mSon = m(`uniform sampler2D t,b; uniform vec2 px,tanj; uniform float za,poz,tasma,keskin,tane,kose,hale; uniform vec3 lamba[4]; ${EGRI}
      void main(){ vec2 e=u-.5; vec3 c=texture2D(t,u).rgb*poz; vec3 k=(texture2D(t,u+vec2(px.x,0.)).rgb+texture2D(t,u-vec2(px.x,0.)).rgb+texture2D(t,u+vec2(0.,px.y)).rgb+texture2D(t,u-vec2(0.,px.y)).rgb)*.25*poz; vec3 f=clamp(c-k,-c*.6,c*.6); c=max(c+f*keskin*2.,0.); c+=texture2D(b,u).rgb*tasma;
        /* kadraj dışındaki lambaların merceğe vurduğu çok soluk pus */ for(int i=0;i<4;i++){ vec2 q=(u*2.-1.)*tanj-lamba[i].xy; c+=vec3(.86,.94,1.)*hale*lamba[i].z/(1.+dot(q,q)*30.); }
        c*=1.-kose*2.*dot(e,e); c=yayinEgri(c); c=pow(c,vec3(1./2.2)); float g=fract(sin(dot(gl_FragCoord.xy+fract(za)*61.7,vec2(12.9898,78.233)))*43758.5453)-.5; c+=g*tane*2.*(1.-.5*c.g); gl_FragColor=vec4(c,1.); }`);
  }
  boyut(w, h) { this.w = w; this.h = h; this.ana.setSize(w, h); this.ana.depthTexture.image.width = w; this.ana.depthTexture.image.height = h; for (const a of this.ao) a.setSize(w, h); this.bir.setSize(w, h); this.dofBoy = false; this.par.forEach((q, i) => q.forEach((a) => a.setSize(Math.max(2, w >> i + 1), Math.max(2, h >> i + 1)))); }
  gec(m, hedef, t) { this.u.t.value = t; this.ag.material = m; this.r.setRenderTarget(hedef); this.r.render(this.ag, this.kam); }
  ciz(sc, kam, za = 0) {
    const { r, u, w, h } = this, oto = r.autoClear, gol = r.shadowMap.autoUpdate; u.yu.value.set(kam.near, kam.far); const ty = Math.tan(kam.fov * Math.PI / 360); u.tanj.value.set(ty * kam.aspect, ty); u.px.value.set(1 / w, 1 / h); u.za.value = za;
    r.setRenderTarget(this.ana); r.render(sc, kam); r.shadowMap.autoUpdate = false;
    DIREK.forEach(([x, y, z], i) => { const q = u.lamba.value[i].set(x, y, z).applyMatrix4(kam.matrixWorldInverse), k = -q.z; if (k > 1) q.set(q.x / k, q.y / k, 1); else q.set(0, 0, 0); });
    let t = this.ana.texture;
    if (u.temas.value > 0 && !this.temassiz) { this.gec(this.mAo, this.ao[0], null); u.yon.value.set(1 / w, 0); this.gec(this.mBul, this.ao[1], this.ao[0].texture); u.yon.value.set(0, 1 / h); this.gec(this.mBul, this.ao[0], this.ao[1].texture); u.aoT.value = this.ao[0].texture; this.gec(this.mBir, this.bir, t); t = this.bir.texture; }
    if (u.acik.value > 0 && !this.tasmasiz) { if (!this.dofBoy) { this.dof.setSize(w, h); this.dofBoy = true; } this.gec(this.mDof, this.dof, t); t = this.dof.texture; }
    const son = t; if (!this.tasmasiz) { this.par.forEach(([a, b], i) => { u.px.value.set(.5 / a.width, .5 / a.height); this.gec(i ? this.mIn : this.mEsik, a, t); u.yon.value.set(1 / a.width, 0); this.gec(this.mGa, b, a.texture); u.yon.value.set(0, 1 / a.height); this.gec(this.mGa, a, b.texture); t = a.texture; });
      r.autoClear = false; for (let i = 4; i > 0; i--) this.gec(this.mTop, this.par[i - 1][0], this.par[i][0].texture); r.autoClear = oto; } u.b.value = this.par[0][0].texture; if (this.tasmasiz && !this.silindi) {   this.silindi = true; r.setRenderTarget(this.par[0][0]); r.clear(); } u.px.value.set(1 / w, 1 / h); this.gec(this.mSon, null, son); r.shadowMap.autoUpdate = gol;
  }
}
export function yayinKur(ciz, { kademe = 'pc', film = KADEME[kademe].film } = {}) {
  const F = film ? new Film(ciz) : null, v = new T.Vector2();
  return { film: F, ayar: F ? F.u : null,  
    boyut(en, boy, oran = 1) { ciz.setPixelRatio(Math.min(oran, KADEME[kademe].oran)); ciz.setSize(en, boy, false); ciz.getDrawingBufferSize(v); if (F) F.boyut(v.x, v.y); },
    pozlama(p) { ciz.toneMappingExposure = p; if (F) F.u.poz.value = p; },
    once: null,  
    ciz(sahne, kam, t = 0) { if (this.once) this.once(kam, v.y || 720); if (F) F.ciz(sahne, kam, t); else { ciz.setRenderTarget(null); ciz.render(sahne, kam); } } };
}
