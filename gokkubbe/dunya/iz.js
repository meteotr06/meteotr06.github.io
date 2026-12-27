/* Kesintisiz iz seritleri (kanat ucu girdabi, isildak ve gosteri dumani, iz bulutu), parlak isik noktalari ve isildaklar. Olcu ve kaynak: ARASTIRMA-KACIS-AKROBASI-23ARA.md */
import * as THREE from "three";
export function izKur({ UN, ORTAK, sahne, az }) {
  const sure = { value: 0 }, ruz = { value: new THREE.Vector3() }, r = (a, b) => a + Math.random() * (b - a);
  /* g0 -> g1: yaricap (m); omur: sn; adim: iki nokta arasi (m); gur: duman gibi parcali gorunus (0..1) */
  function serit(n, { g0, g1, omur, adim, gur = 0, renk = [.93, .95, 1], ince = 0 }) {
    const P = new Float32Array(n * 6), Y = new Float32Array(n * 6), B = new Float32Array(n * 8), I = new Uint16Array((n - 1) * 6), g = new THREE.BufferGeometry(), nit = (d, k) => new THREE.BufferAttribute(d, k).setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < n - 1; i++) I.set([i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3], i * 6);
    g.setAttribute("position", nit(P, 3)); g.setAttribute("yon", nit(Y, 3)); g.setAttribute("bilgi", nit(B, 4)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.setDrawRange(0, 0);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...UN, sure, ruz, en: { value: new THREE.Vector4(g0, g1, omur, gur) }, ince: { value: ince }, renk: { value: new THREE.Vector3(...renk) } },
      vertexShader: `attribute vec3 yon; attribute vec4 bilgi; uniform vec3 kamP; uniform vec3 ruz; uniform float sure; uniform vec4 en; uniform float ince; varying vec3 vP; varying vec4 vB; void main(){ vec3 yer=position+ruz*clamp(sure-bilgi.y,0.,60.); /* iz ruzgarla suruklenir */ float f=clamp((sure-bilgi.y)/en.z,0.,1.), g=mix(en.x,en.y,sqrt(f)); vec3 k=normalize(kamP-yer), y=normalize(yon+vec3(0.,1e-5,0.)), s=cross(y,k); float l=length(s); s=l>1e-3?s/l:vec3(0.,1.,0.); float w=max(g,distance(kamP,yer)*ince); vP=yer+s*bilgi.x*w; vB=vec4(bilgi.x,f,bilgi.z*sqrt(g/w),bilgi.w); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
      fragmentShader: ORTAK + `varying vec3 vP; varying vec4 vB; uniform vec4 en; uniform vec3 renk; uniform sampler2D gurultu; void main(){ float y=1.-vB.x*vB.x, f=vB.y; vec2 q=vec2(vB.w*.02,vB.x*.10*(1.+f)+vB.w*.003); float n=texture2D(gurultu,q).r*.6+texture2D(gurultu,q*3.1).g*.4; float a=vB.z*pow(max(y,0.),1.3)*pow(1.-f,1.4); a*=mix(1.,smoothstep(.25+.35*f,.75,n+y*.35),en.w); if(a<.003) discard; vec3 c=renk*(gokR*1.8+gunR*.52*mix(1.,.55+.8*n,en.w)); gl_FragColor=vec4(sisle(c,vP),a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); m.frustumCulled = false; m.renderOrder = 5; sahne.add(m);
    let s = 0, e = 0, son = null, yol = 0, acik = false; /* s..e: canli noktalar */
    const yazN = (i, p, y, a) => { for (let k = 0; k < 2; k++) { const o = i * 2 + k; P[o * 3] = p[0]; P[o * 3 + 1] = p[1]; P[o * 3 + 2] = p[2]; Y[o * 3] = y[0]; Y[o * 3 + 1] = y[1]; Y[o * 3 + 2] = y[2]; B[o * 4] = k ? 1 : -1; B[o * 4 + 1] = sure.value; B[o * 4 + 2] = a; B[o * 4 + 3] = yol; } };
    const yeniN = () => { if (e === n) { const k = Math.max(s, n >> 2); P.copyWithin(0, k * 6, e * 6); Y.copyWithin(0, k * 6, e * 6); B.copyWithin(0, k * 8, e * 8); e -= k; s = 0; } return e++; };
    return { mesh: m, bos: () => e - s < 2, sil() { s = e = 0; acik = false; son = null; g.setDrawRange(0, 0); },
      /* p: ucun yeri, y: gidis yonu, a: koyuluk; a = 0 izi keser */
      ekle(p, y, a) {
        if (a <= .004 && !acik) return; if (!acik) { yol += 50; yazN(yeniN(), p, y, 0); yazN(yeniN(), p, y, a); son = p.slice(); acik = true; return; }
        const d = Math.hypot(p[0] - son[0], p[1] - son[1], p[2] - son[2]); if (d > 400) { this.sil(); return; } const t = yol; yol += d; yazN(e - 1, p, y, a); if (a <= .004) { acik = false; return; } if (d >= adim) { son = p.slice(); yazN(yeniN(), p, y, a); } else yol = t; },
      guncelle() { while (s < e && sure.value - B[s * 8 + 1] > omur) s++; if (e - s < 2) { m.visible = false; return; } m.visible = true; g.setDrawRange(s * 6, (e - s - 1) * 6); for (const k in g.attributes) g.attributes[k].needsUpdate = true; } };
  }
  /* ---- parlak isik noktalari: uzaktan da gorunur ---- */
  const IN = az ? 48 : 96, iP = new Float32Array(IN * 3), iR = new Float32Array(IN * 3), iB = new Float32Array(IN * 2), iG = new THREE.BufferGeometry(); let iS = 0;
  for (const [a, d, k] of [["position", iP, 3], ["renk", iR, 3], ["boy", iB, 2]]) iG.setAttribute(a, new THREE.BufferAttribute(d, k).setUsage(THREE.DynamicDrawUsage)); iG.setDrawRange(0, 0);
  const iM = new THREE.Points(iG, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...UN, ekran: { value: 800 } }, vertexShader: `attribute vec3 renk; attribute vec2 boy; varying vec3 vR; uniform float ekran; void main(){ vec4 p=viewMatrix*vec4(position,1.); float px=boy.x*projectionMatrix[1][1]*ekran/max(1.,-p.z), b=clamp(px,boy.y,360.); vR=renk*exp(p.z/9000.)*min(1.,.35+px/boy.y*.65); gl_PointSize=b; gl_Position=projectionMatrix*p; }`,
    fragmentShader: `varying vec3 vR; void main(){ float r=length(gl_PointCoord-.5)*2.; if(r>1.) discard; float k=1.-r, c=exp(-r*r*70.), h=exp(-r*r*9.)*.42+k*k*k*.16; vec3 q=vec3(1.,.98,.92)*c*1.6+vR*h; gl_FragColor=vec4(q*smoothstep(0.,.25,k),1.); }` })); iM.frustumCulled = false; iM.renderOrder = 8; sahne.add(iM);
  /* p: yer, b: hale yaricapi (m), c: hale rengi, px: en kucuk ekran boyu */
  const isik = (p, b, c, px = 5) => { if (iS >= IN) return; iP.set(p, iS * 3); iR.set(c, iS * 3); iB[iS * 2] = b; iB[iS * 2 + 1] = px; iS++; };
  /* ---- isildaklar: beyaz-sari bas, turuncu hale, beyaz-gri duman; 3,5-5 sn yanar, 45-120 m alcalir ---- */
  const TOP = az ? 8 : 14, F = Array.from({ length: TOP }, () => ({ ac: false, iz: serit(az ? 40 : 90, { g0: .45, g1: 4.2, omur: az ? 5 : 7, adim: az ? 6 : 3, gur: .75, renk: [.9, .9, .92] }) })), kuyruk = [];
  let sira = 0; const at = (p, v, sg, asg, ger) => { const f = F[sira++ % TOP]; f.iz.sil(); f.ac = true; f.t = 0; f.o = r(3.6, 4.9); f.p = p.slice(); f.k = r(.0135, .0175); const y = r(16, 24), a = r(18, 27); f.v = [0, 1, 2].map((i) => v[i] + sg[i] * y - asg[i] * a + ger[i] * 6); };
  /* ---- YER IZI: toprakta kararti ve savrulan toprak, pistte kazima ve is, cephede is ve kopuk siva, denizde kopuk halkasi ve yag. Tek cizim; en eski iz yenisine yer verir ---- */
  const YK = az ? 6 : 12, YB = 11, YN = YB * YB, yP = new Float32Array(YK * YN * 3), yU = new Float32Array(YK * YN * 2), yB = new Float32Array(YK * YN * 4), yG = new THREE.BufferGeometry(), yI = new Uint16Array(YK * (YB - 1) * (YB - 1) * 6); let yS = 0, ySay = 0; const YER = Array.from({ length: YK }, () => ({ ac: false, tur: 0, t: 0 }));
  { let o = 0; for (let k = 0; k < YK; k++) for (let j = 0; j + 1 < YB; j++) for (let i = 0; i + 1 < YB; i++) { const a = k * YN + j * YB + i; yI[o++] = a; yI[o++] = a + YB; yI[o++] = a + 1; yI[o++] = a + 1; yI[o++] = a + YB; yI[o++] = a + YB + 1; } }
  const yA = new THREE.BufferAttribute(yP, 3), yC = new THREE.BufferAttribute(yU, 2), yD = new THREE.BufferAttribute(yB, 4); yG.setAttribute("position", yA); yG.setAttribute("uv", yC); yG.setAttribute("bilgi", yD); yG.setIndex(new THREE.BufferAttribute(yI, 1)); yG.setDrawRange(0, 0);
  const yM = new THREE.Mesh(yG, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, uniforms: { ...UN, sure },
    vertexShader: `attribute vec4 bilgi; uniform vec3 kamP; varying vec3 vP; varying vec2 vU; varying vec4 vB; void main(){ vP=position; vU=uv; vB=bilgi; vec3 p=position; float d=length(p.xz-kamP.xz); p.y-=d*d/12742000.; if(bilgi.x<1.5||bilgi.x>2.5) p.y+=min(d*.0016,6.); p+=normalize(kamP-p)*min(d*.004,3.); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
    fragmentShader: ORTAK + `varying vec3 vP; varying vec2 vU; varying vec4 vB; uniform sampler2D gurultu; uniform float sure; float g3(vec2 p){ return texture2D(gurultu,p).r*.55+texture2D(gurultu,p*3.7).g*.45; }
      void main(){ float t=sure-vB.y, r=length(vU), a=0., tz=vB.z; vec3 c=vec3(0.), isk=isikla(vec3(0.,1.,0.),bulutGolge(vP)); vec2 s=vU+tz; float n=g3(s*.23), n2=texture2D(gurultu,s*1.7).g, ac=atan(vU.y,vU.x); vec2 yn=vU/max(r,.001);
        if(vB.x<.5){ float isin=texture2D(gurultu,vec2(ac*.955+tz,.37+r*.05)).g*.6+texture2D(gurultu,vec2(ac*2.4+tz,.71+r*.1)).g*.4; float kr=smoothstep(.42,.20,r+(n-.5)*.34), sv=smoothstep(1.,.25,r+(isin-.52)*1.5)*smoothstep(1.,.8,r); c=mix(vec3(.15,.108,.070)*(.65+.7*n2),vec3(.022,.019,.017)*(.7+.7*n2),kr); c=mix(c,vec3(.20,.15,.10),smoothstep(.10,.0,abs(r-.36+(n-.5)*.3))*.55); a=max(sv*.80,kr*.96); c*=isk; }
        else if(vB.x<1.5){ float b=vU.y*.5+.5, y=abs(vU.x), cz=texture2D(gurultu,vec2(vU.x*1.9+tz,vU.y*.05)).g*.6+texture2D(gurultu,vec2(vU.x*4.7+tz,vU.y*.11)).g*.4; float is=smoothstep(1.,.15,length(vec2(vU.x*1.05,(vU.y+.25)*1.25))+(n-.5)*.75), kz=smoothstep(.50,.62,cz)*smoothstep(.55,.25,y)*smoothstep(1.,.75,abs(vU.y)); c=vec3(.016,.015,.014)*(.7+.8*n2); a=is*.92; c=mix(c,vec3(.20,.195,.185),kz*.75*(1.-is*.55)); a=max(a,kz*.80); c*=isk; }
        else if(vB.x<2.5){ vec2 q=vU-vec2(0.,.28*max(vU.y,0.)); float rr=length(q*vec2(1.12,vU.y>0.?.72:1.25)); float is=smoothstep(.98,.12,rr+(n-.5)*.72), ch=smoothstep(.27,.20,r+(n-.5)*.30), hl=smoothstep(.40,.30,r+(n2-.5)*.20+(n-.5)*.25)*(1.-ch); c=mix(vec3(.030,.027,.025)*(.7+.7*n2),vec3(.34,.31,.27)*(.7+.6*n2),hl*.8); c=mix(c,vec3(.010),ch); a=max(is*.90,max(ch,hl*.9)); c*=gokR*1.05+gunR*.42; }
        else { float y0=1.-exp(-t*.42), h=.20+.72*y0, w=.05+.10*y0, hk=smoothstep(w,0.,abs(r-h+(n-.5)*.10))*exp(-t*.075), ic=smoothstep(h,h*.25,r+(n-.5)*.55)*(.30+.62*exp(-t*.05)); float kp=smoothstep(.40,.72,texture2D(gurultu,s*1.1+t*.004).g*.5+n*.5+.16*exp(-t*.06)); float ko=max(hk*(.45+.55*kp),ic*kp); float yg=smoothstep(.62,.1,r+(n-.5)*.5)*min(1.,t*.12)*.55; c=mix(vec3(.020,.022,.024),vec3(.72,.76,.77),ko/max(ko+yg*(1.-ko),.001))*(gokR*1.2+gunR*gunYon.y*1.5); a=max(ko*.92,yg*(1.-ko)+ko*.92); a*=smoothstep(1.,.86,r); }
        a*=vB.w*smoothstep(0.,.05,t); if(a<.004) discard; gl_FragColor=vec4(sisle(c,vP),a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); yM.frustumCulled = false; yM.renderOrder = 2; yM.name = "yerizi"; sahne.add(yM);
  /* tur 0 toprak, 1 pist, 2 duvar, 3 su; gx, gz: savrulma yonu (duvarda: disa bakan yon); en, boy: yari olculer; yuk(x, z): zemin; dolu(x, y, z): duvar orada mi */
  function yerIz(tur, x, y, z, gx, gz, en, boy, yuk, dolu) { const k = yS++ % YK, S = YER[k], to = r(0, 7); S.ac = true; S.tur = tur; S.t = sure.value; ySay = Math.max(ySay, k + 1);
    for (let j = 0; j < YB; j++) for (let i = 0; i < YB; i++) { const o = k * YN + j * YB + i, a = i / (YB - 1) * 2 - 1, b = j / (YB - 1) * 2 - 1; let X, Y, Z, w = 1; if (tur === 2) { X = x - gz * a * en; Z = z + gx * a * en; Y = y + b * boy; if (dolu) w = dolu(X - gx * .9, Y, Z - gz * .9) && dolu(X - gx * .9, Y + 1.2, Z - gz * .9) ? 1 : 0; } else { X = x - gz * a * en + gx * b * boy; Z = z + gx * a * en + gz * b * boy; Y = tur === 3 ? y + .35 : (yuk ? yuk(X, Z) : y) + .10; }
      yP[o * 3] = X; yP[o * 3 + 1] = Y; yP[o * 3 + 2] = Z; yU[o * 2] = a; yU[o * 2 + 1] = b; yB[o * 4] = tur; yB[o * 4 + 1] = sure.value; yB[o * 4 + 2] = to; yB[o * 4 + 3] = w; }
    yA.needsUpdate = yC.needsUpdate = yD.needsUpdate = true; yG.setDrawRange(0, ySay * (YB - 1) * (YB - 1) * 6); yM.visible = true; return k; }
  yM.visible = false;
  /* ---- SES HIZI BUGUSU: kanadin arkasinda kisa sure beliren ince koni; arka kenari birden biter ---- */
  const kP = []; for (let i = 0; i <= 14; i++) { const t = i / 14; kP.push(new THREE.Vector2(1.0 + 5.6 * Math.pow(t, .80), -2.4 + 6.2 * t)); } const kG = new THREE.LatheGeometry(kP, az ? 28 : 48); kG.rotateX(Math.PI / 2);
  const kM = new THREE.Mesh(kG, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...UN, sure, guc: { value: 0 } }, vertexShader: `varying vec3 vP; varying vec3 vN; varying vec2 vU; void main(){ vU=uv; vec4 p=modelMatrix*vec4(position,1.); vP=p.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*p; }`,
    fragmentShader: ORTAK + `varying vec3 vP; varying vec3 vN; varying vec2 vU; uniform float guc; uniform float sure; uniform sampler2D gurultu; void main(){ vec3 v=normalize(kamP-vP); float k=1.-abs(dot(v,normalize(vN))), b=vU.y; float n=texture2D(gurultu,vec2(vU.x*3.,b*.35-sure*1.7)).g*.6+texture2D(gurultu,vec2(vU.x*7.,b*.8-sure*2.6)).r*.4; float a=(.20+.80*k*k)*smoothstep(0.,.45,b)*smoothstep(1.,.90,b+(n-.5)*.16)*(.35+1.1*n)*guc; if(a<.004) discard; gl_FragColor=vec4(sisle(vec3(.94,.96,1.)*(gokR*1.7+gunR*.55),vP),min(a,.85));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); kM.frustumCulled = false; kM.visible = false; kM.renderOrder = 5; kM.name = "koni"; sahne.add(kM);
  const koni = { mesh: kM, ayar(G, guc) { kM.visible = guc > .01; if (!kM.visible) return; kM.position.copy(G.position); kM.quaternion.copy(G.quaternion); kM.material.uniforms.guc.value = guc; } };
  return { serit, isik, sure, ruz, yerIz, yerler: () => YER.filter((k) => k.ac), yerSil() { yS = ySay = 0; for (const k of YER) k.ac = false; yG.setDrawRange(0, 0); yM.visible = kM.visible = false; }, koni,
    /* bir dugmeye basis: 0,22 sn arayla 3 cift (araligi kaynaksiz, tasarim karari). al(): {p, v, sag, yuk, geri} o anki ucak */
    isildak(al) { for (let i = 0; i < 3; i++) kuyruk.push({ t: i * .22, al }); },
    temizle() { this.yerSil(); for (const f of F) { f.ac = false; f.iz.sil(); } kuyruk.length = 0; iS = 0; iG.setDrawRange(0, 0); }, acik: () => F.filter((f) => f.ac).length,
    onceki(dt) { sure.value += dt; iS = 0; }, ekranBoy(v) { iM.material.uniforms.ekran.value = v; },   /* kucuk goruntude (hedef kamerasi) isiklar da kucuk */
    guncelle(dt, ekran) {
      for (let i = kuyruk.length - 1; i >= 0; i--) { const k = kuyruk[i]; if ((k.t -= dt) > 0) continue; kuyruk.splice(i, 1); const u = k.al(); if (!u) continue; for (const s of [-1, 1]) at([0, 1, 2].map((j) => u.p[j] + u.sag[j] * .9 * s - u.yuk[j] * .5 + u.geri[j] * 3.4), u.v, u.sag.map((x) => x * s), u.yuk, u.geri); }
      for (const f of F) { if (f.ac) { f.t += dt; const m = Math.max(1, Math.ceil(dt * 120)), h = dt / m; for (let j = 0; j < m; j++) { const S = Math.hypot(...f.v), s = 1 / (1 + f.k * S * h); for (let i = 0; i < 3; i++) f.v[i] *= s; f.v[1] -= 9.81 * h; for (let i = 0; i < 3; i++) f.p[i] += f.v[i] * h; }
          const g = Math.min(1, f.t / .08) * Math.min(1, (f.o - f.t) / .7) * r(.82, 1.12); if (f.t >= f.o) { f.ac = false; f.iz.ekle(f.p, f.v, 0); } else { f.iz.ekle(f.p, f.v, .62 * Math.min(1, f.t / .05)); isik(f.p, 7.5 * g, [1.5 * g, .62 * g, .16 * g], 9); isik(f.p, 1.7 * g, [2.2 * g, 1.8 * g, 1.2 * g], 4); } }
        f.iz.guncelle(); }
      iM.material.uniforms.ekran.value = ekran; iG.setDrawRange(0, iS); for (const k in iG.attributes) iG.attributes[k].needsUpdate = true; } };
}
