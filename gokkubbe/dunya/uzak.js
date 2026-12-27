/* UZAK SEHIR: ayrintili binalar 2,2 km'de (telefon) / 5 km'de (bilgisayar) bitiyordu; otesi duz fotografti. Burada her hucredeki binalar tek sade kutuda toplanir.
   Gercek binali yerde hucrenin alani, ortalama yuksekligi ve rengi OSM kaydindan; uretilen semtte ortu haritasindan. Hucre boyu, menzil ve en buyuk kutu OYUN KARARI. */
import * as THREE from "three"; import { SEH_UZAK } from "./sehirisik.js";
export function uzakKur({ UN, ORTAK, zemin, bina, suda, az }) {
  const B = 2000, H = az ? 62.5 : 50, KN = B / H, F = az ? 6500 : 9000, M = bina.menzil, blok = new Map(), grup = new THREE.Group(), U = { yakin: { value: 0 }, F: { value: F } };
  const kutu = new THREE.BoxGeometry(2, 1, 2), kp = kutu.attributes.position, ki = [...kutu.index.array].filter((_, i) => { const y = Math.floor(i / 6); return y !== 3; });   /* alt yuz cizilmez */
  for (let i = 0; i < kp.count; i++) kp.setY(i, kp.getY(i) + .5);
  const mal = new THREE.ShaderMaterial({ uniforms: { ...UN, ...U }, vertexShader: `attribute vec4 yer; attribute vec4 boy; attribute vec4 renk; uniform vec3 kamP; uniform float yakin; uniform float F; varying vec3 vP; varying vec3 vN; varying vec4 vR; varying float vH;
    void main(){ float d=distance(yer.xz,kamP.xz), g=(yakin>0.?smoothstep(yakin*.78,yakin,d):1.)*(1.-smoothstep(F*.8,F,d)), c=cos(yer.w), s=sin(yer.w); vec3 q=vec3(position.x*boy.x,position.y*boy.y*g,position.z*boy.z);
      vH=q.y; vP=vec3(yer.x+q.x*c-q.z*s,yer.y+q.y-2.*(1.-position.y)-(1.-step(.002,g))*60.,yer.z+q.x*s+q.z*c); vN=vec3(normal.x*c-normal.z*s,normal.y,normal.x*s+normal.z*c); vR=renk; vec3 p=vP; p.y-=d*d/12742000.; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
    fragmentShader: ORTAK + SEH_UZAK + `varying vec3 vP; varying vec3 vN; varying vec4 vR; varying float vH;
    void main(){ vec3 n=normalize(vN), c=pow(vR.rgb,vec3(2.2)); if(n.y<.5) c=mix(mix(c,vec3(dot(c,vec3(.33))),.6),vec3(.50,.47,.42),.42)*(.62+.38*smoothstep(0.,9.,vH));   /* cephe damdan soluk, acik siva; dibi komsu binalarin golgesinde */
      vec3 e=vP-kamP; float L=length(e), bg=bulutGolge(vP); gl_FragColor=vec4(sisle(c*isikla(n,bg)+sehUzak(n,vP,vH,L,e/L,vR.rgb,gunR*bg),vP),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const hs = (a, b, c) => { let h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 2147483647 - 61); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const karo = new Map(bina.karo.map((k) => [k.kx + "," + k.kz, k]));
  function* kurAdim(b) {
    const n2 = KN * KN, A = new Float32Array(n2 * 8), x0 = b.i * B, z0 = b.j * B;   /* alan, x, z, yukseklik, r, g, b (hepsi alanla agirlikli), en buyuk binanin acisi */
    const buy = new Float32Array(n2), KULE = [];   /* 60 m ustu bina hucre ortalamasina katilmaz: kendi olcusu, yonu ve boyuyla ayri kutudur; yoksa kule komsu evlerle ortalanip alcaliyordu */
    for (let q = 0; q < 4; q++) { const k = karo.get(b.i * 2 + (q & 1) + "," + (b.j * 2 + (q >> 1))); if (!k || !k.n) continue; let p = k.yer; const dv = k.dv, cx = k.kx * 1000 + 500, cz = k.kz * 1000 + 500;
      for (let t = 0; t < k.n; t++) { if (t % 400 === 399) yield; const n = dv.getUint8(p), r = dv.getUint8(p + 1), g = dv.getUint8(p + 2), m = dv.getUint8(p + 3), h = dv.getUint16(p + 4, true) / 10; p += 8; let ax = 0, az2 = 0, al = 0, ex = 0, ez = 0, eu = 0; const p0 = p;
        for (let i = 0; i < n; i++) { const j = (i + 1) % n, x = dv.getInt16(p0 + i * 4, true) / 10, z = dv.getInt16(p0 + i * 4 + 2, true) / 10, X = dv.getInt16(p0 + j * 4, true) / 10, Z = dv.getInt16(p0 + j * 4 + 2, true) / 10; ax += x; az2 += z; al += x * Z - X * z; const u = (X - x) ** 2 + (Z - z) ** 2; if (u > eu) { eu = u; ex = X - x; ez = Z - z; } }
        p += n * 4; al = Math.abs(al) / 2; const x = cx + ax / n, z = cz + az2 / n, I = Math.floor((x - x0) / H), J = Math.floor((z - z0) / H); if (I < 0 || J < 0 || I >= KN || J >= KN || !(al > 0)) continue; const o = (J * KN + I) * 8;
        if (h > 60) { const l = Math.hypot(ex, ez) || 1, ux = ex / l, uz = ez / l; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (let i = 0; i < n; i++) { const X = dv.getInt16(p0 + i * 4, true) / 10, Z = dv.getInt16(p0 + i * 4 + 2, true) / 10, u = X * ux + Z * uz, v = Z * ux - X * uz; a0 = Math.min(a0, u); a1 = Math.max(a1, u); b0 = Math.min(b0, v); b1 = Math.max(b1, v); } const mu = (a0 + a1) / 2, mv = (b0 + b1) / 2, dol = Math.sqrt(Math.min(1, al / Math.max(1, (a1 - a0) * (b1 - b0)))); KULE.push([cx + mu * ux - mv * uz, cz + mu * uz + mv * ux, (a1 - a0) / 2 * dol, (b1 - b0) / 2 * dol, h, Math.atan2(uz, ux), r, g, m]); continue; }
        A[o] += al; A[o + 1] += al * x; A[o + 2] += al * z; A[o + 3] += al * h; A[o + 4] += al * r; A[o + 5] += al * g; A[o + 6] += al * m; if (al > buy[J * KN + I]) { buy[J * KN + I] = al; A[o + 7] = Math.atan2(ez, ex); } } yield; }
    const Y = [], S = [], R = []; let y0 = 1e9, y1 = -1e9;
    for (let J = 0; J < KN; J++) { if (J % 6 === 5) yield; for (let I = 0; I < KN; I++) { const o = (J * KN + I) * 8, gx = b.i * KN + I, gz = b.j * KN + J; let al = A[o], x, z, h, r, g, m, a;
      if (al > 60) { x = A[o + 1] / al; z = A[o + 2] / al; h = A[o + 3] / al; r = A[o + 4] / al; g = A[o + 5] / al; m = A[o + 6] / al; a = A[o + 7]; }
      else { if (!bina.ortu) continue; x = x0 + (I + .5 + (hs(gx, gz, 1) - .5) * .4) * H; z = z0 + (J + .5 + (hs(gx, gz, 2) - .5) * .4) * H; const e = bina.ortu(x, z); if (e < .05 || (suda && suda(x, z))) continue; al = e * H * H * .8;
        const kat = e < .12 ? 1 + hs(gx, gz, 4) * 2 : 2 + Math.pow(hs(gx, gz, 4), 1.15) * 4, C = bina.sehirRenk(x, z), kir = hs(gx, gz, 7) < (C[0] > C[2] * 1.2 ? .68 : .3), K = kir ? [176, 116, 90] : [172, 168, 160], t = .8 + hs(gx, gz, 8) * .35; h = kat * 3.1; [r, g, m] = C.map((v, i) => (v * .5 + K[i] * .5) * t); a = hs(Math.floor(x / 500), Math.floor(z / 500), 1) * Math.PI / 2; }
      const e = Math.min(H * .47, Math.sqrt(al) / 2), or = .7 + hs(gx, gz, 5) * .6, y = zemin(x, z); Y.push(x, y, z, a); S.push(Math.min(H * .5, e * or), h + 2, Math.min(H * .5, e / or), 0); R.push(...[r, g, m].map((v) => Math.max(0, Math.min(255, v)) | 0), 255); y0 = Math.min(y0, y); y1 = Math.max(y1, y + h); } }
    for (const [x, z, ax, az2, h, a, r, g, m] of KULE) { const y = zemin(x, z); Y.push(x, y, z, a); S.push(ax, h, az2, 0); R.push(r, g, m, 255); y0 = Math.min(y0, y); y1 = Math.max(y1, y + h); }
    b.hazir = true; b.say = Y.length / 4; if (!b.say) return; yield; const g = new THREE.InstancedBufferGeometry(); g.setAttribute("position", kp); g.setAttribute("normal", kutu.attributes.normal); g.setIndex(ki); g.setAttribute("yer", new THREE.InstancedBufferAttribute(new Float32Array(Y), 4)); g.setAttribute("boy", new THREE.InstancedBufferAttribute(new Float32Array(S), 4)); g.setAttribute("renk", new THREE.InstancedBufferAttribute(new Uint8Array(R), 4, true)); g.instanceCount = b.say;
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(x0 + B / 2, (y0 + y1) / 2 - 10, z0 + B / 2), B * .7072 + 60 + (y1 - y0) / 2); b.mesh = new THREE.Mesh(g, mal); b.mesh.matrixAutoUpdate = false; grup.add(b.mesh);
  }
  let isi = null;
  function guncelle(px, py, pz, sinir) {
    const yakin = py < M.value * 1.1; U.yakin.value = yakin ? M.value : 0; const r = Math.ceil(F / B), ci = Math.floor(px / B), cj = Math.floor(pz / B); let en = null, ed = 1e9;
    for (let j = cj - r; j <= cj + r; j++) for (let i = ci - r; i <= ci + r; i++) { const x = i * B, z = j * B, dx = Math.max(x - px, 0, px - x - B), dz = Math.max(z - pz, 0, pz - z - B), d = Math.hypot(dx, dz); if (d > F || Math.abs(i * 2 + 1) > 31 || Math.abs(j * 2 + 1) > 31) continue; const ad = i + "," + j; let b = blok.get(ad); if (!b) blok.set(ad, b = { i, j, hazir: false, mesh: null, say: 0 }); if (!b.hazir && !b.is && d < ed) { ed = d; en = b; } }
    for (const [ad, b] of blok) { const x = b.i * B, z = b.j * B, d = Math.hypot(Math.max(x - px, 0, px - x - B), Math.max(z - pz, 0, pz - z - B)), uz = Math.hypot(Math.max(Math.abs(x - px), Math.abs(x + B - px)), Math.max(Math.abs(z - pz), Math.abs(z + B - pz)));
      if (b.mesh) b.mesh.visible = d < F && (!yakin || uz > M.value * .78); if (d > F + 5000 && isi?.b !== b) { if (b.mesh) { b.mesh.geometry.dispose(); grup.remove(b.mesh); } blok.delete(ad); } }
    const t0 = performance.now(); while (performance.now() - t0 < sinir) { if (!isi) { if (!en) break; en.is = true; isi = { b: en, it: kurAdim(en) }; en = null; } if (isi.it.next().done) { isi = null; if (sinir < 900) break; en = [...blok.values()].find((q) => !q.hazir && !q.is) || null; } } return performance.now() - t0;
  }
  return { grup, guncelle, blok, U, F, sayim: () => { let s = 0, g = 0; for (const b of blok.values()) { s += b.say; if (b.mesh?.visible) g += b.say; } return { blok: blok.size, hazir: [...blok.values()].filter((b) => b.hazir).length, kutu: s, gorunen: g }; } };
}
