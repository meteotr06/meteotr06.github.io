/* MARTI SURULERI (79): vapur yollarinin ustunde doner, ucak yaklasinca dagilip kacar, sonra toplanir.
   GERCEK: gumus marti kanat acikligi 1,25-1,55 m, seyir hizi 11-14 m/s. AYAR: suru sayisi, kus sayisi, urkme uzakligi, toplanma suresi (oyun karari).
   Tek cizim: kanat cirpma ve daire golgelendiricide; islemci her karede yalniz suru merkezlerini hesaplar. Hafif kademede kapali. Carpma yoktur. */
export function martiKur({ THREE, UN, ORTAK, az }) {
  const SURU = az ? 6 : 10, KUS = az ? 14 : 24, N = SURU * KUS, YER = [[-5400, 5830], [-4900, 5620], [-3950, 6050], [-3600, 7150], [-2950, 8400], [-2150, 8800], [-2880, 3720], [-2700, 4600], [-2480, 5040], [-5150, 5720]], URK = 420, TOPLA = 14;
  const rs = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
  /* bicim: govde (iki piramit), ikiser parcali kanat, kuyruk; -z bas. kan: kanat boyunca uzaklik (m), isaretli */
  const P = [], K = [], U = (a, b, c) => { for (const q of [a, b, c]) { P.push(q[0], q[1], q[2]); K.push(q[3] || 0); } };
  const bas = [0, .02, -.29], kic = [0, .03, .20], ust = [0, .08, -.05], alt = [0, -.07, -.05], sg = [.065, 0, -.05], sl = [-.065, 0, -.05]; for (const uc of [bas, kic]) for (const [a, b] of [[ust, sg], [sg, alt], [alt, sl], [sl, ust]]) U(uc, a, b); U([0, .03, .14], [.09, .03, .33], [-.09, .03, .33]);
  for (const y of [1, -1]) { const p = (x, z) => [x * y, .03, z, x * y]; U(p(.05, -.13), p(.36, -.18), p(.36, .00)); U(p(.05, -.13), p(.36, .00), p(.05, .06)); U(p(.36, -.18), p(.70, -.02), p(.36, .00)); }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute("kan", new THREE.BufferAttribute(new Float32Array(K), 1));
  const oz = new Float32Array(N * 4), suru = new Float32Array(N); for (let i = 0; i < N; i++) { oz[i * 4] = rs(i, 1); oz[i * 4 + 1] = rs(i, 2); oz[i * 4 + 2] = rs(i, 3); oz[i * 4 + 3] = rs(i, 4); suru[i] = i % SURU; } g.setAttribute("oz", new THREE.InstancedBufferAttribute(oz, 4)); g.setAttribute("suru", new THREE.InstancedBufferAttribute(suru, 1)); g.instanceCount = N;
  const mer = Array.from({ length: SURU }, () => new THREE.Vector4(0, -999, 0, 0)), kac = Array.from({ length: SURU }, () => new THREE.Vector4());   /* mer: yer + donus evresi · kac: kacis yonu x,z + dagilma 0-1 + kanat hizi evresi */
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...UN, mer: { value: mer }, kac: { value: kac } },
    vertexShader: `attribute float kan; attribute vec4 oz; attribute float suru; uniform vec4 mer[${SURU}]; uniform vec4 kac[${SURU}]; varying vec3 vP; varying float vK; varying float vU;
      void main(){ int s=int(suru+.5); vec4 M=mer[s], Q=kac[s]; float r=8.+34.*oz.x, yon=oz.w<.7?1.:-1., a=M.w*yon*(.75+.5*oz.y)*12./r+oz.z*6.283, d=Q.z;
        vec2 e=vec2(cos(a),sin(a)), t=vec2(-e.y,e.x)*yon; vec3 yer=M.xyz+vec3(e.x*r,(oz.y-.5)*16.+sin(M.w*.7+oz.z*9.)*2.,e.y*r); vec2 k=normalize(Q.xy+e*.9+vec2(oz.x-.5,oz.y-.5)*.8+1e-4); yer.xz+=k*d*(25.+30.*oz.w); yer.y+=d*(3.+12.*oz.z);
        vec2 b=normalize(mix(t,k,smoothstep(.02,.25,d)*Q.w)+1e-4); float hiz=mix(4.5,8.,smoothstep(0.,.3,d)), sz=smoothstep(.1,.5,sin(M.w*.5+oz.x*20.)*.5+.5+d), f=sin(M.w*hiz*(.9+.2*oz.y)*2.+oz.z*6.283)*mix(.10,.75,sz)+.12, x=abs(kan), ic=min(x,.36), ds=max(x-.36,0.);
        vec3 p=position; float s1=sign(kan); if(x>0.){ p.x=s1*(ic*cos(f)+ds*cos(f*.35)); p.y+=ic*sin(f)+ds*sin(f*.35); }
        float yt=yon*.35*(1.-d); p.xy=vec2(p.x*cos(yt)-p.y*sin(yt),p.x*sin(yt)+p.y*cos(yt)); vec3 dn=vec3(-b.y*p.x-b.x*p.z,p.y,b.x*p.x-b.y*p.z); vP=yer+dn; vK=x; vU=position.y; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
    fragmentShader: ORTAK + `varying vec3 vP; varying float vK; varying float vU; void main(){ vec3 c=vK>.60?vec3(.05):vK>.05?vec3(.62,.65,.68):vec3(.90,.90,.88); float alt=gl_FrontFacing?1.:.82; gl_FragColor=vec4(sisle(c*alt*(gokR*1.35+gunR*.75),vP),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` })); m.frustumCulled = false; m.name = "marti";
  const S = Array.from({ length: SURU }, (_, i) => ({ y: YER[i % YER.length], ur: 0, t: 0, faz: rs(i, 9) * 50, kx: 1, kz: 0 }));
  return { mesh: m, S, guncelle(dt, u, kamera) {
    m.visible = !(window.KALITE && window.KALITE.kademe() === "hafif"); if (!m.visible || !(dt >= 0)) return; let yakin = false;
    for (let i = 0; i < SURU; i++) { const s = S[i]; s.faz += dt; const x = s.y[0] + Math.cos(s.faz * .021 + i) * 130, z = s.y[1] + Math.sin(s.faz * .017 + i) * 130, y = 16 + 10 * rs(i, 7);
      if (u && u.poz) { /* 1,5 sn sonraki yere bakar: hizli ucak gelmeden kalkarlar */ const px = u.poz[0] + u.v[0] * 1.5, pz = u.poz[2] + u.v[2] * 1.5, l = Math.min(Math.hypot(x - u.poz[0], y - u.poz[1], z - u.poz[2]), Math.hypot(x - px, y - u.poz[1], z - pz)); if (l < URK) { if (s.t <= 0) { const v = Math.hypot(u.v[0], u.v[2]) || 1, sx = -u.v[2] / v, sz = u.v[0] / v, y0 = (x - u.poz[0]) * sx + (z - u.poz[2]) * sz >= 0 ? 1 : -1; s.kx = sx * y0; s.kz = sz * y0; } s.t = TOPLA; } }
      s.t -= dt; const hed = s.t > 0 ? 1 : 0; s.ur += (hed - s.ur) * Math.min(1, dt * (hed ? .5 : .15)); s.yn = (s.yn || 0) + (hed - (s.yn || 0)) * Math.min(1, dt * 2); mer[i].set(x, y, z, s.faz); kac[i].set(s.kx, s.kz, s.ur, s.yn); if (kamera && Math.hypot(x - kamera.x, y - kamera.y, z - kamera.z) < 2600) yakin = true; }
    m.visible = yakin; } };
}
