/* HIZ AKISI: alcakta hizli ucarken goruntunun kenarlari, gidilen noktadan disari dogru akar. Ekranin hazir hali kopyalanir, yalniz dis halka 8 ornekle yayilir; orta (ucak, hedef) dokunulmaz.
   BUTCE (K-125): 1 cizim, 1 ucgen, ekran boyunda 1 doku; yalniz etki varken calisir. Telefonda kapali. */
import * as THREE from "three";
export function akisKur(R) {
  const mal = new THREE.ShaderMaterial({ depthWrite: false, transparent: true, uniforms: { ek: { value: null }, mer: { value: new THREE.Vector2(.5, .5) }, guc: { value: 0 }, en: { value: 1.6 }, yuk: { value: new THREE.Vector3(0, 1, 0) }, tanF: { value: .55 } },
    vertexShader: "varying vec2 vU; void main(){ vU=position.xy*.5+.5; gl_Position=vec4(position.xy,-1.,1.);   /* dunyanin en onu: kokpitin ustune cizilmez */ }",
    fragmentShader: `uniform sampler2D ek; uniform vec2 mer; uniform float guc; uniform float en; uniform vec3 yuk; uniform float tanF; varying vec2 vU;
      void main(){ vec2 d=vU-mer; float r=length(d*vec2(en,1.))/(.5*length(vec2(en,1.))), k=smoothstep(.50,1.05,r)*guc; vec3 is=normalize(vec3((vU*2.-1.)*vec2(en,1.)*tanF,-1.)); k*=1.-smoothstep(-.03,.03,dot(is,yuk)); /* ufkun ustu (gok, bulut) uzaktir: net kalir */ if(k<.012) discard;
        float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453); vec3 c=vec3(0.); for(int i=0;i<8;i++) c+=textureLod(ek,vU-d*k*(float(i)+j)/8.,0.).rgb; gl_FragColor=vec4(c/8.,smoothstep(.012,.03,k)); }` });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const m = new THREE.Mesh(g, mal); m.frustumCulled = false; const S = new THREE.Scene(), K = new THREE.Camera(), b = new THREE.Vector2(); S.add(m); let T = null; const tq = new THREE.Quaternion();
  /* guc 0..1; mx, my: gidilen noktanin ekrandaki yeri (0..1, y yukari) */
  function ciz(guc, mx, my, kam) { if (kam) { mal.uniforms.yuk.value.set(0, 1, 0).applyQuaternion(tq.copy(kam.quaternion).conjugate()); mal.uniforms.tanF.value = Math.tan(kam.fov * Math.PI / 360); }
    if (guc < .12) return false; R.getDrawingBufferSize(b); if (!T || T.image.width !== b.x || T.image.height !== b.y) { if (T) T.dispose(); T = new THREE.FramebufferTexture(b.x, b.y); T.minFilter = T.magFilter = THREE.LinearFilter; T.generateMipmaps = false; mal.uniforms.ek.value = T; }
    R.copyFramebufferToTexture(T); mal.uniforms.guc.value = guc * .045; mal.uniforms.en.value = b.x / b.y; mal.uniforms.mer.value.set(Math.min(.7, Math.max(.3, mx)), Math.min(.7, Math.max(.3, my)));
    const a = R.autoClear, s = R.shadowMap.autoUpdate; R.autoClear = false; R.shadowMap.autoUpdate = false; R.render(S, K); R.autoClear = a; R.shadowMap.autoUpdate = s; return true;
  }
  return { ciz, birak: () => { if (T) { T.dispose(); T = null; } } };
}
