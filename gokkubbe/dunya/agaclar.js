/* Agaclar (hazirla_agac.py'nin urettigi yaprakli goruntuler, 3 bakis acisi, isik oyunda hesaplanir): uydu goruntusunde koyu yesil olan yerlere (konumlari rastgele, yogunlugu goruntuden). Yalniz yakinda cizilir. */
import * as THREE from "three";
export function agacKur({ UN, ORTAK, zemin, yogunluk, foto, kutu, menzil, ara, renk, egim, msaa }) {
  const HUC = 512, grup = new THREE.Group(), hucreler = new Map();
  /* 0-3: kameraya donuk levha, 4-7: yerdeki golge */
  const P = [-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0, -1, -1, 1, 1, -1, 1, 1, 1, 1, -1, 1, 1], I = [0, 1, 2, 0, 2, 3], IG = [4, 5, 6, 4, 6, 7];
  const poz = new THREE.Float32BufferAttribute(P, 3), U2 = { menzil: { value: menzil } };
  /* kenar yumusatmasiz (telefon): golge ayri ve saydam cizilir; eskiden rastgele nokta nokta elenirdi, yerde kara benekler gorunuyordu */
  const malzeme = (golge) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, alphaToCoverage: !!msaa && !golge, transparent: golge, depthWrite: !golge, uniforms: { ...UN, ...U2, foto: { value: foto }, renkA: { value: renk }, egimA: { value: egim }, kutu: { value: new THREE.Vector4(...kutu) } },
    vertexShader: `attribute vec4 yer; varying vec3 vP; varying vec2 vU; varying vec3 vC; varying vec3 vS; varying vec3 vY; varying vec3 vZ; varying vec3 vK; varying vec3 vT; uniform vec3 kamP; uniform vec3 gunYon; uniform float menzil; uniform sampler2D foto; uniform vec4 kutu;
      void main(){ vec3 o=(modelMatrix*vec4(yer.xyz,1.)).xyz; float d=length(o.xz-kamP.xz), g=1.-smoothstep(menzil*.75,menzil,d), b=yer.w*g, t=fract(yer.x*.37+yer.z*.71); vT=mix(vec3(1.10,1.,.80),vec3(.86,.98,1.),fract(t*37.3))*(.78+.44*fract(t*91.7)); vC=textureLod(foto,(o.xz-kutu.xy)/kutu.zw,1.5).rgb; float tur=t<.44?0.:t<.80?1.:t<.93?2.:3.; vec3 p; vU=position.xy;
        if(position.z<.5){ vec3 m=o+vec3(0.,b*.5,0.); vZ=normalize(kamP-m); vS=normalize(cross(vec3(0.,1.,0.),vZ)); vY=cross(vZ,vS); if(fract(t*17.)>.5) vU.x=-vU.x; float e=degrees(asin(clamp(vZ.y,-1.,1.))); vK=vec3(tur,clamp((e-6.)/30.,0.,1.999),fract(t*17.)>.5?-1.:1.); p=m+(vS*position.x+vY*position.y)*b*.54; }
        else { vec2 y=-gunYon.xz/max(gunYon.y,.16); vec2 u=normalize(y), k=vec2(-u.y,u.x); float en=tur>2.5?.13:.40; vec2 q=o.xz+y*b*.55+u*position.x*b*(en+length(y)*.33)+k*position.y*b*en; p=vec3(q.x,o.y+.7,q.y); vK=vec3(-1.,t,0.); vZ=vS=vY=vec3(0.); }
        vP=p; vec4 w=vec4(p,1.); w.y-=d*d/12742000.; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: ORTAK + `varying vec3 vP; varying vec2 vU; varying vec3 vC; varying vec3 vS; varying vec3 vY; varying vec3 vZ; varying vec3 vK; varying vec3 vT; uniform sampler2D renkA; uniform sampler2D egimA; uniform sampler2D gurultu;
      void main(){ float a; vec3 c;
        if(vK.x<-.5){ float r=length(vU), y1=texture2D(gurultu,vP.xz/5.3).g, y2=texture2D(gurultu,vP.zx/1.9).r; if(r>1.) discard; r+=(y1-.5)*.62+(y2-.5)*.30; a=(1.-smoothstep(.42,.92,r))*(.50+.26*y2)*(1.-smoothstep(.85,1.,length(vU))); if(a<.01) discard; c=vC*gokR*.72; }
        else { vec2 u=(vU*.5+.5)*.992+.004; float s0=floor(vK.y), f=smoothstep(.15,.85,vK.y-s0); vec2 a0=vec2((vK.x+u.x)/4.,1.-(s0+1.-u.y)/3.), a1=a0-vec2(0.,1./3.); vec4 A=mix(texture2D(renkA,a0),texture2D(renkA,a1),f); a=A.a; if(a<.32) discard; a=clamp((a-.32)/max(fwidth(a),.02)+.4,0.,1.);
          vec3 n=mix(texture2D(egimA,a0).rgb,texture2D(egimA,a1).rgb,f)*2.-1.; n.x*=vK.z; vec3 N=normalize(vS*n.x+vY*n.y+vZ*n.z); float bgA=bulutGolge(vP), is=dot(N,gunYon)*(dot(N,gunYon)>0.?bgA:1.), ge=pow(max(dot(-vZ,gunYon),0.),3.)*bgA;
          vec3 al=A.rgb/2.2; float yl=dot(vC,vec3(.3,.59,.11)); al*=mix(vec3(1.),clamp(vC/max(yl,.02),.5,1.6),.55)*vT; if(karO>0.) al=mix(al,vec3(.42,.44,.47),karO*(.25+.55*smoothstep(-.1,.7,N.y))); c=al*(gokR*2.15*(.55+.45*N.y)*.9+gunR*(max(is*.8+.2,0.)*1.30+ge*.6)); c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.75)*.88; }
        gl_FragColor=vec4(sisle(c,vP),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        ${msaa || golge ? "gl_FragColor.a=a;" : ""}
      }` }), mal = malzeme(false), malG = malzeme(true);
  const rast = (a, b, k) => { const s = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
  function* kur(i, j) {
    const V = [], ox = i * HUC + HUC / 2, oz = j * HUC + HUC / 2, n = Math.round(HUC / ara); let mn = 1e9, mx = -1e9;
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) { if (a % 8 === 0) yield; const x = i * HUC + (a + rast(i * n + a, j * n + b, 1)) * ara, z = j * HUC + (b + rast(i * n + a, j * n + b, 2)) * ara; const za = rast(i * n + a, j * n + b, 3); if (za > yogunluk(x, z, za)) continue; const y = zemin(x, z) - .3; V.push(x - ox, y, z - oz, 6.5 + 12 * Math.pow(rast(i * n + a, j * n + b, 4), 1.7)); mn = Math.min(mn, y); mx = Math.max(mx, y); }
    if (!V.length) return { mesh: null }; const g = new THREE.InstancedBufferGeometry(); g.setAttribute("position", poz); g.setIndex(I); g.setAttribute("yer", new THREE.InstancedBufferAttribute(new Float32Array(V), 4)); g.instanceCount = V.length / 4; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, (mn + mx) / 2, 0), HUC * .72 + (mx - mn) / 2 + 20);
    const m = new THREE.Mesh(g, mal); m.position.set(ox, 0, oz); m.matrixAutoUpdate = false; m.updateMatrix(); grup.add(m); if (!malG) return { mesh: m };
    const gg = new THREE.InstancedBufferGeometry(); gg.setAttribute("position", poz); gg.setIndex(IG); gg.setAttribute("yer", g.getAttribute("yer")); gg.instanceCount = g.instanceCount; gg.boundingSphere = g.boundingSphere; const mg = new THREE.Mesh(gg, malG); mg.position.copy(m.position); mg.matrixAutoUpdate = false; mg.updateMatrix(); mg.renderOrder = -1; grup.add(mg); return { mesh: m, golge: mg };   /* renderOrder: duman ve izler hep ustune cizilsin */
  }
  function guncelle(px, py, pz, sinir) {
    const M = U2.menzil.value, i0 = Math.floor((px - M) / HUC), i1 = Math.floor((px + M) / HUC), j0 = Math.floor((pz - M) / HUC), j1 = Math.floor((pz + M) / HUC), gor = py < M * 1.5; let y = 0; const t0 = performance.now();
    for (const [k, h] of hucreler) if (!gor || h.i < i0 - 1 || h.i > i1 + 1 || h.j < j0 - 1 || h.j > j1 + 1) { for (const m of [h.mesh, h.golge]) if (m) { grup.remove(m); m.geometry.dispose(); } hucreler.delete(k); }
    if (!gor) { guncelle.is = guncelle.L = null; return; } const uz = (i, j) => Math.hypot(Math.max(0, Math.abs(px - (i + .5) * HUC) - HUC / 2), Math.max(0, Math.abs(pz - (j + .5) * HUC) - HUC / 2)), icte = (s) => s.i >= i0 - 1 && s.i <= i1 + 1 && s.j >= j0 - 1 && s.j <= j1 + 1 && !hucreler.has(s.k);
    if (sinir >= 900) { for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = i + "," + j; if (hucreler.has(k) || uz(i, j) > M) continue; const it = kur(i, j); let r; while (!(r = it.next()).done); hucreler.set(k, { i, j, ...r.value }); } guncelle.is = guncelle.L = null; return; }
    /* baslanan hucre once biter; siradaki en yakin eksik hucredir. Eksikler listesi ucak ceyrek hucre ilerleyince yenilenir (her karede butun hucrelere bakilmaz) */
    const pay = sinir === 3 ? 2 : sinir;   /* 3: dunya.js'in eski cagrisi (2 ms); yukle.js ucarken ms olarak pay verir */
    for (;;) {
      let s = guncelle.is; if (s && !icte(s)) s = guncelle.is = null;
      if (!s) { if (!guncelle.L || Math.hypot(px - guncelle.x, pz - guncelle.z) > HUC / 4) { const L = guncelle.L = []; guncelle.x = px; guncelle.z = pz; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = uz(i, j); if (d <= M) { const k = i + "," + j; if (!hucreler.has(k)) L.push({ i, j, k, d }); } } L.sort((a, b) => b.d - a.d); }
        while ((s = guncelle.L.pop()) && !icte(s)); if (!s) return; s.it = kur(s.i, s.j); guncelle.is = s; }
      let r; while (!(r = s.it.next()).done) if (performance.now() - t0 > pay) return; guncelle.is = null; hucreler.set(s.k, { i: s.i, j: s.j, ...r.value }); if (performance.now() - t0 > pay * .7) return; }
  }
  return { grup, guncelle, menzil: U2.menzil, sayi: () => { let n = 0; for (const h of hucreler.values()) if (h.mesh) n += h.mesh.geometry.instanceCount; return n; } };
}
