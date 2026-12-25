/* BOGAZ KOPRULERI. Ayaklarin yeri uydu goruntusunden olculdu (aralar 1067 / 1092 / 1406 m; yayimlanan 1074 / 1090 / 1408).
   Yayimlanan olculer (Wikipedia tr/en, Freyssinet): ana aciklik, toplam boy, kule yuksekligi, tabliye eni, 64 m gecis yuksekligi, dikey askilar, YSS'de 176 egik kablo.
   Kaynakta bulunmayan "ayar" degerleri: aski araligi, tabliyenin egimi, YSS kulesinin kesiti ve kablolarin kuledeki yeri. */
import * as THREE from "three";
const RENK = { celik: [.50, .53, .55], beton: [.60, .59, .56], yol: [.075, .078, .082], kablo: [.42, .44, .46], beyaz: [.74, .75, .75] };
export const KOPRULER = [
  { ad: "15 Temmuz Şehitler Köprüsü", A: [-1040, 2580], B: [-370, 3410], L: 1074, yan: [231, 255], ek: [170, 175], en: 33.4, kal: 3, ic: 6, orta: 67, kule: 61, ust: 165, taban: [0, 0], serit: 6, renk: "celik",
    bacak: { q0: 17.6, q1: 14.2, e0: [7, 5.2], e1: [7, 3] }, kiris: [[.28, 5], [.64, 4.5], [.985, 4.5]], kab: { q: 14.2, r: .29, yer: 4, ara: 17.9, asR: .06, kol: true }, ayak: [58, 116, 174] },
  { ad: "Fatih Sultan Mehmet Köprüsü", A: [920, -2080], B: [2008, -2178], L: 1090, yan: [210, 210], ek: [60, 60], en: 39.4, kal: 3, ic: 5, orta: 67, kule: 65, ust: 156, taban: null, serit: 8, renk: "celik",
    bacak: { q0: 19.6, q1: 17, e0: [5, 4], e1: [4, 3] }, kiris: [[.5, 4.5], [.98, 4.5]], kab: { q: 16.9, r: .29, yer: 3, ara: 17.9, asR: .07, kol: true }, ayak: [] },
  { ad: "Yavuz Sultan Selim Köprüsü", A: [4770, -14992], B: [5982, -14280], L: 1408, yan: [378, 378], ek: [60, 60], en: 58.5, kal: 5.5, ic: 7, orta: 78, kule: 71, ust: 330, taban: [8, 8], serit: 8, ray: true, renk: "beton",
    bacak: { q0: 41, q1: 13, e0: [17, 13], e1: [9, 7] }, kiris: [[.15, 8]], kab: { q: 25.5, r: .36, yer: 6, ara: 24, asR: .07, yalniz: 408, ustQ: 13 }, egik: { say: 22, ara: 24, yanAra: 16.4, y0: .62, y1: .93, r: .11, q: 28 }, ayak: [90, 180, 270] }
];
export function kopruKur({ UN, ORTAK, zemin, ince = 1 }) {
  const P = [], N = [], C = [], U = [], I = [], kP = [], kN = [], kC = [], kR = [], kI = [], cisim = [];
  for (const k of KOPRULER) {
    const dx = k.B[0] - k.A[0], dz = k.B[1] - k.A[1], b = Math.hypot(dx, dz), sx = dx / b, sz = dz / b, qx = -sz, qz = sx, mx = (k.A[0] + k.B[0]) / 2, mz = (k.A[1] + k.B[1]) / 2, Y = k.L / 2;
    const yer = (s, q, y) => [mx + sx * s + qx * q, y, mz + sz * s + qz * q], yon = (s, q, y) => [sx * s + qx * q, y, sz * s + qz * q], zem = (s, q = 0) => { const p = yer(s, q, 0); return zemin(p[0], p[2]); };
    const uc = [-Y - k.yan[0] - k.ek[0], Y + k.yan[1] + k.ek[1]], ucY = [zem(uc[0]) + .3, zem(uc[1]) + .3];
    /* yol ustunun yuksekligi */
    const yol = (s) => { if (Math.abs(s) <= Y) { const t = s / Y; return k.orta + (k.kule - k.orta) * t * t; } const w = s < 0 ? 0 : 1, t = (Math.abs(s) - Y) / (Math.abs(uc[w]) - Y); const m0 = 2 * (k.kule - k.orta) / Y * (Math.abs(uc[w]) - Y), a = t * t; return (2 * a * t - 3 * a + 1) * k.kule + (a * t - 2 * a + t) * m0 + (3 * a - 2 * a * t) * ucY[w]; };
    k.yol = yol; k.uc = uc; k.yer = yer; k.don = (x, z) => { const a = x - mx, c = z - mz; return [a * sx + c * sz, a * qx + c * qz]; };
    const dort = (a, bb, c, d, n, r, u) => { const i = P.length / 3; for (const [p, w] of [[a, 0], [bb, 1], [c, 2], [d, 3]]) { P.push(...p); N.push(...n); C.push(...r); const t = u ? u[w] : [0, 0, 0]; U.push(...t); } I.push(i, i + 1, i + 2, i, i + 2, i + 3); };
    /* iki dikdortgen kesit arasi govde: her kesit [s, q, y, boy(s), en(q)] */
    const govde = (a, c, r) => { const ko = (m) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => yer(m[0] + i * m[3] / 2, m[1] + j * m[4] / 2, m[2])), A = ko(a), B = ko(c), n = [yon(0, -1, 0), yon(1, 0, 0), yon(0, 1, 0), yon(-1, 0, 0)]; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; dort(A[i], A[j], B[j], B[i], n[i], r); } dort(B[0], B[1], B[2], B[3], [0, 1, 0], r); dort(A[3], A[2], A[1], A[0], [0, -1, 0], r); };
    /* tabliye */
    const W = k.en / 2, K = [[-W, 0], [W, 0], [W, -.4], [W - k.ic, -k.kal], [-W + k.ic, -k.kal], [-W, -.4]], adim = Math.round((uc[1] - uc[0]) / 24), r = RENK[k.renk];
    for (let i = 0; i < adim; i++) { const s0 = uc[0] + (uc[1] - uc[0]) * i / adim, s1 = uc[0] + (uc[1] - uc[0]) * (i + 1) / adim, y0 = yol(s0), y1 = yol(s1);
      for (let e = 0; e < 6; e++) { const a = K[e], c = K[(e + 1) % 6], n = e === 0 ? [0, 1, 0] : yon(0, c[1] - a[1], -(c[0] - a[0])), l = Math.hypot(...n); dort(yer(s0, a[0], y0 + a[1]), yer(s0, c[0], y0 + c[1]), yer(s1, c[0], y1 + c[1]), yer(s1, a[0], y1 + a[1]), n.map((v) => v / l), e === 0 ? RENK.yol : r, e === 0 ? [[a[0], s0, k.ray ? 2 : 1], [c[0], s0, k.ray ? 2 : 1], [c[0], s1, k.ray ? 2 : 1], [a[0], s1, k.ray ? 2 : 1]] : null); }
      for (const q of k.ray ? [-W + .2, W - .2, -5.6, 5.6] : [-W + .2, W - .2, -W + 3, W - 3, 0]) { const h = 1.1; for (const [n, f] of [[1, .09], [-1, -.09]]) dort(yer(s0, q + f, y0), yer(s1, q + f, y1), yer(s1, q + f, y1 + h), yer(s0, q + f, y0 + h), yon(0, n, 0), RENK.beyaz); }
    }
    /* kuleler */
    for (const w of [-1, 1]) { const s = w * Y, t0 = k.taban ? k.taban[(w + 1) / 2] : Math.min(zem(s, -17), zem(s, 17)), B = k.bacak, top = k.ust, y0 = Math.min(t0, zem(s)) - 6;
      for (const j of [-1, 1]) { const n = 6; for (let i = 0; i < n; i++) { const a = i / n, c = (i + 1) / n, ke = (t) => [s, j * (B.q0 + (B.q1 - B.q0) * t), y0 + (top - y0) * t, B.e0[0] + (B.e1[0] - B.e0[0]) * t, B.e0[1] + (B.e1[1] - B.e0[1]) * t]; govde(ke(a), ke(c), r); } cisim.push({ k, s, j, y0, top, B }); govde([s, j * B.q0, y0 - 2, B.e0[0] + 5, B.e0[1] + 5], [s, j * B.q0, t0 + 3, B.e0[0] + 4, B.e0[1] + 4], RENK.beton); }
      for (const [t, h] of k.kiris) { const y = y0 + (top - y0) * t, q = B.q0 + (B.q1 - B.q0) * t, d = (B.e0[0] + (B.e1[0] - B.e0[0]) * t) * .8, i = P.length / 3; const a = (e, qq, yy) => yer(s + e * d / 2, qq, yy); for (const e of [-1, 1]) dort(a(e, -q, y - h / 2), a(e, q, y - h / 2), a(e, q, y + h / 2), a(e, -q, y + h / 2), yon(e, 0, 0), r); dort(a(-1, -q, y + h / 2), a(-1, q, y + h / 2), a(1, q, y + h / 2), a(1, -q, y + h / 2), [0, 1, 0], r); dort(a(-1, -q, y - h / 2), a(1, -q, y - h / 2), a(1, q, y - h / 2), a(-1, q, y - h / 2), [0, -1, 0], r); }
    }
    /* yan aciklik ayaklari */
    for (const w of [0, 1]) for (const a of k.ayak) { if (a > k.yan[w] + 30) continue; const s = (w ? 1 : -1) * (Y + a), t = zem(s), y = yol(s) - k.kal; if (y - t > 4) for (const q of [-W + k.ic + 2, W - k.ic - 2]) govde([s, q, t - 3, 3, 4.5], [s, q, y, 3, 4.5], RENK.beton); }
    /* kablolar: ince boru; golgelendirici uzakta en az bir piksele genisletir, saydamlikla dengeler */
    const boru = (a, c, rr) => { const d = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], l = Math.hypot(...d), u = new THREE.Vector3(...d).divideScalar(l), v = Math.abs(u.y) > .9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), e1 = v.clone().cross(u).normalize(), e2 = u.clone().cross(e1), kn = rr > .2 ? 6 : 4, i = kP.length / 3; for (let m = 0; m < 2; m++) for (let q = 0; q < kn; q++) { const f = q / kn * Math.PI * 2, n = e1.clone().multiplyScalar(Math.cos(f)).addScaledVector(e2, Math.sin(f)); kP.push(...(m ? c : a)); kN.push(n.x, n.y, n.z); kR.push(rr); } for (let q = 0; q < kn; q++) { const o = (q + 1) % kn; kI.push(i + q, i + o, i + kn + o, i + q, i + kn + o, i + kn + q); } };
    const kb = k.kab, ustQ = kb.ustQ ?? kb.q, ta = k.ust - (k.egik ? 22 : 1), or = yol(0) + kb.yer, kq = (s) => kb.q + (ustQ - kb.q) * Math.pow(Math.min(1, Math.abs(s) / Y), 2), ky = (s) => or + (ta - or) * (s / Y) ** 2;
    for (const j of [-1, 1]) {
      const n = 56; for (let i = 0; i < n; i++) { const a = -Y + k.L * i / n, c = -Y + k.L * (i + 1) / n; boru(yer(a, j * kq(a), ky(a)), yer(c, j * kq(c), ky(c)), kb.r); }
      for (const w of [0, 1]) { const s = w ? Y : -Y, e = s + (w ? 1 : -1) * k.yan[w], y1 = Math.max(yol(e) - 1, zem(e) + 1), m = 8; for (let i = 0; i < m; i++) { const f = (t) => yer(s + (e - s) * t, j * (ustQ + (kb.q - ustQ) * t), ta + (y1 - ta) * t - 4 * t * (1 - t) * k.yan[w] * .012); boru(f(i / m), f((i + 1) / m), kb.r); } }
      const sn = kb.yalniz || Y - kb.ara * .8, a0 = Math.floor(sn / kb.ara); for (let i = -a0; i <= a0; i++) { const s = i * kb.ara, y1 = yol(s) + .2; if (ky(s) - y1 < 1) continue; for (const e of kb.kol && ince ? [-.25, .25] : [0]) boru(yer(s + e, j * kq(s), ky(s)), yer(s + e, j * (kb.q + .3), y1), kb.asR); }
      if (k.egik) for (const w of [-1, 1]) for (const ic of [0, 1]) for (let i = 1; i <= k.egik.say; i++) { const E = k.egik, t = E.y0 + (E.y1 - E.y0) * i / E.say, s = w * Y, e = s + (ic ? -w : w) * i * (ic ? E.ara : E.yanAra), q = k.bacak.q0 + (k.bacak.q1 - k.bacak.q0) * t; boru(yer(s, j * q, k.ust * t), yer(e, j * E.q, yol(e) + .5), E.r); }
    }
  }
  const grup = new THREE.Group(), g = new THREE.BufferGeometry(), isik = `c*=isikla(n,bulutGolge(vP))*.95;`, son = `
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`;
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(N), 3)); g.setAttribute("renk", new THREE.BufferAttribute(new Float32Array(C), 3)); g.setAttribute("yolK", new THREE.BufferAttribute(new Float32Array(U), 3)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(I), 1));
  const mal = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...UN },
    vertexShader: `attribute vec3 renk; attribute vec3 yolK; varying vec3 vP; varying vec3 vN; varying vec3 vR; varying vec3 vY; uniform vec3 kamP; void main(){ vP=position; vN=normal; vR=renk; vY=yolK; vec3 p=position; float d=length(p.xz-kamP.xz); p.y-=d*d/12742000.; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
    fragmentShader: ORTAK + `varying vec3 vP; varying vec3 vN; varying vec3 vR; varying vec3 vY; uniform sampler2D gurultu;
      float cizgi(float x,float y,float w){ float f=fwidth(x)+.001; return (1.-smoothstep(w,w+f,abs(x-y)))*min(1.,w*2./f); }
      void main(){ vec3 n=normalize(vN); if(dot(n,vP-kamP)>0.) n=-n; vec3 c=vR; float g=texture2D(gurultu,vP.xz/23.+vP.y/31.).g;
        if(vY.z>.5&&n.y>.5){ float q=vY.x, a=abs(q), s=vY.y, w=vY.z>1.5?25.:13.7, i0=vY.z>1.5?8.:1., k=0.; c=vec3(.078,.080,.084)*(.85+.3*g);
          for(int i=0;i<5;i++){ float y=i0+float(i)*(w-i0)/4.; if(vY.z<1.5&&y>14.) break; float kes=(i==0||i==4)?1.:step(.62,fract(s/15.)); k=max(k,cizgi(a,y,.09)*kes); }
          c=mix(c,vec3(.62),k*.85); if(vY.z>1.5&&a<5.2){ c=vec3(.22,.20,.18)*(.8+.4*g); c=mix(c,vec3(.30,.28,.27),max(cizgi(a,1.7,.06),cizgi(a,3.2,.06))); } }
        else c*=.88+.24*g;
        ${isik} if(n.y<-.5) c*=.75; gl_FragColor=vec4(sisle(c,vP),1.);` + son });
  const govdeM = new THREE.Mesh(g, mal); g.computeBoundingSphere(); g.boundingSphere.radius += 60; govdeM.matrixAutoUpdate = false; grup.add(govdeM);
  const h = new THREE.BufferGeometry(); h.setAttribute("position", new THREE.BufferAttribute(new Float32Array(kP), 3)); h.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(kN), 3)); h.setAttribute("yar", new THREE.BufferAttribute(new Float32Array(kR), 1)); h.setIndex(new THREE.BufferAttribute(new Uint32Array(kI), 1));
  const U2 = { pik: { value: .001 } }, malK = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...UN, ...U2 },
    vertexShader: `attribute float yar; varying vec3 vP; varying vec3 vN; varying float vA; uniform vec3 kamP; uniform float pik; void main(){ vec3 p=position; float d=distance(p,kamP), w=max(yar,d*pik*.62); vA=pow(min(1.,yar/w),.8); p+=normal*w; vP=p; vN=normal; float e=length(p.xz-kamP.xz); p.y-=e*e/12742000.; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
    fragmentShader: ORTAK + `varying vec3 vP; varying vec3 vN; varying float vA; void main(){ vec3 n=normalize(vN), c=vec3(.46,.48,.49); ${isik} gl_FragColor=vec4(sisle(c,vP),vA);` + son });
  const kabloM = new THREE.Mesh(h, malK); h.computeBoundingSphere(); h.boundingSphere.radius += 60; kabloM.matrixAutoUpdate = false; kabloM.renderOrder = 1; grup.add(kabloM);
  /* carpma: tabliye, kule bacaklari ve kirisleri, ana kablo ve egik kablolar disinda kalan bosluktan gecilir */
  const yakin = (x, z) => KOPRULER.find((k) => { const [s, q] = k.don(x, z); return Math.abs(q) < 60 && s > k.uc[0] - 20 && s < k.uc[1] + 20; });
  function carp(x, y, z) {
    const k = yakin(x, z); if (!k) return false; const [s, q] = k.don(x, z), a = Math.abs(q), yy = k.yol(s), Y = k.L / 2; if (y > k.ust + 3) return false;
    if (a < k.en / 2 + 1 && y < yy + 2.5 && y > yy - k.kal - 1.5) return true;
    for (const c of cisim) if (c.k === k && Math.abs(s - c.s) < c.B.e0[0] / 2 + 1.5) { const t = kisS((y - c.y0) / (c.top - c.y0)), qq = c.B.q0 + (c.B.q1 - c.B.q0) * t; if (Math.abs(a - qq) < (c.B.e0[1] + (c.B.e1[1] - c.B.e0[1]) * t) / 2 + 2) return true; for (const [kt, h] of k.kiris) if (a < qq && Math.abs(y - (c.y0 + (c.top - c.y0) * kt)) < h / 2 + 2) return true; }
    if (Math.abs(s) < Y) { const kb = k.kab, uq = kb.ustQ ?? kb.q, qq = kb.q + (uq - kb.q) * (s / Y) ** 2, or = k.yol(0) + kb.yer, ky = or + (k.ust - (k.egik ? 22 : 1) - or) * (s / Y) ** 2; if (Math.abs(a - qq) < 2.5 && y > yy && y < ky + 2) return true; }
    return false;
  }
  const kisS = (v) => Math.max(0, Math.min(1, v));
  /* tabliyenin alt yuzu (m); bu noktanin ustunde kopru yoksa cok buyuk sayi */
  function alt(x, z) { const k = yakin(x, z); if (!k) return 1e6; const [s, q] = k.don(x, z); return Math.abs(q) < k.en / 2 + 12 ? k.yol(s) - k.kal : 1e6; }
  return { grup, alt, carp, kopruler: KOPRULER, piksel: (v) => { U2.pik.value = v; }, ucgen: (I.length + kI.length) / 3 };
}
