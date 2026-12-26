/* PARASUTLE ATLAMA: kanopi ucar, koltugun roketi pilotu yukari atar, parasut acilir, bos ucak kendi basina duser.
   GERCEK olan sira: once kanopi, sonra koltuk, sonra parasut; yuksekte parasut hemen acilmaz. OYUN KARARI: butun sayilar (roket 0,45 sn, acilis 1,9 sn, 4.500 m siniri, 7 m/sn inis).
   Fizik (F) DOM'suz ve THREE'siz sinanir: motor/atlama76.mjs */
export const F = {
  yeni(u, yukari, sag) { const at = 14; return { p: u.poz.map((x, i) => x + yukari[i] * 1.2), v: u.v.map((x, i) => x + yukari[i] * at), yu: yukari, t: 0, ac: 0, acT: 0, h0: u.poz[1], don: Math.atan2(u.v[0], -u.v[2]), indi: null, enG: 0 }; },
  adim(a, dt, zemin, suMu, ruz, yon) {
    if (a.indi) return a; a.t += dt; const w = [a.v[0] - ruz[0], a.v[1], a.v[2] - ruz[1]], V = Math.hypot(...w) || 1e-6, h = a.p[1] - zemin(a.p[0], a.p[2]);
    if (!a.acT && a.t > 1.9 && (a.p[1] < 4500 || h < 1200)) a.acT = a.t; if (a.acT) a.ac = Math.min(1, (a.t - a.acT) / 1.5);
    /* surukleme: koltuk 0,0018 V2; acik parasut 7 m/sn'de agirligi tasir. En cok 14 g */
    const k = Math.min(.0018 + .2 * a.ac * a.ac, 137 / (V * V)), y = k * V; for (let i = 0; i < 3; i++) a.v[i] -= w[i] * Math.min(y * dt, .9); a.v[1] -= 9.81 * dt; if (a.t < .45) for (let i = 0; i < 3; i++) a.v[i] += a.yu[i] * 95 * dt; a.enG = Math.max(a.enG, k * V * V / 9.81);
    if (a.ac === 1) { a.don += yon * .6 * dt; const c = 1 - Math.exp(-dt / 2); a.v[0] += (ruz[0] + Math.sin(a.don) * 5 - a.v[0]) * c; a.v[2] += (ruz[1] - Math.cos(a.don) * 5 - a.v[2]) * c; }
    for (let i = 0; i < 3; i++) a.p[i] += a.v[i] * dt; const z = zemin(a.p[0], a.p[2]); if (a.p[1] <= z + .9) { a.p[1] = z + .9; a.indi = { su: suMu(a.p[0], a.p[2]), hiz: -a.v[1], acik: a.ac === 1 && a.v[1] > -12 }; a.v = [0, 0, 0]; }
    return a;
  }
};
export function atlamaKur({ THREE, sahne, F16, ucakG, efekt }) {
  const G = new THREE.Group(), pil = new THREE.Group(), kub = new THREE.Group(), cam = new THREE.Group(); G.add(pil); G.add(kub); G.visible = cam.visible = false; sahne.add(G); sahne.add(cam);
  /* kubbe: 28 dilim, turuncu-beyaz-yesil-bej (kurtarma parasutunun bilinen renkleri), etekte dalga */
  const N = 28, M = 9, P = [], C = [], I = [], rk = [0xd9581e, 0xe9e6dc, 0x55603a, 0xc3b18a].map((x) => new THREE.Color(x));
  for (let i = 0; i < N; i++) { const c = rk[(i / 7 | 0) % 4], b = P.length / 3; for (let j = 0; j <= M; j++) for (let k = 0; k <= 4; k++) { const f = .05 + (j / M) * 1.5, s = k / 4, a = (i + s) / N * Math.PI * 2, sis = Math.sin(s * Math.PI), r = Math.sin(f) * 3.35 * (1 + .035 * sis * j / M), y = Math.cos(f) * 2.5 + (j === M ? .16 * sis : 0); P.push(Math.cos(a) * r, y, Math.sin(a) * r); const g = .82 + .18 * sis; C.push(c.r * g, c.g * g, c.b * g); if (j < M && k < 4) { const q = b + j * 5 + k; I.push(q, q + 5, q + 1, q + 1, q + 5, q + 6); } } }
  const kg = new THREE.BufferGeometry(); kg.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); kg.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); kg.setIndex(I); kg.computeVertexNormals();
  const bez = new THREE.Mesh(kg, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .85, emissive: 0xffffff, emissiveIntensity: 0 })); bez.material.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", "totalEmissiveRadiance = diffuseColor.rgb * .16;   /* ince kumasin icinden gecen isik */"); }; bez.position.y = 6.2; kub.add(bez);
  const ip = []; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; ip.push(Math.cos(a) * 3.34, 6.38, Math.sin(a) * 3.34, Math.cos(a) * .16, .55, Math.sin(a) * .10); } const ig = new THREE.BufferGeometry(); ig.setAttribute("position", new THREE.Float32BufferAttribute(ip, 3)); kub.add(new THREE.LineSegments(ig, new THREE.LineBasicMaterial({ color: 0xd8d4c6, transparent: true, opacity: .7 })));
  for (const n of F16.pilot) { const k = n.clone(); k.visible = true; k.matrixAutoUpdate = false; k.matrix.copy(n.matrix); pil.add(k); } pil.position.set(0, -.3, 4.0);
  for (const n of F16.cam) { const k = n.clone(); k.visible = true; k.matrixAutoUpdate = false; k.matrix.copy(n.matrix); cam.add(k); }
  const v = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, "YXZ"); let a = null, cv = null, cw = 0, bk = 0;
  const o = { on: false, get a() { return a; }, sil() { o.on = false; a = null; G.visible = cam.visible = false; },
    basla(u) { const y = v.set(0, 1, 0).applyQuaternion(ucakG.quaternion).toArray(); a = F.yeni(u, y); o.on = true; bk = 0; G.visible = cam.visible = true; kub.visible = false; cam.position.copy(ucakG.position); cam.quaternion.copy(ucakG.quaternion); G.quaternion.copy(ucakG.quaternion); cv = u.v.map((x, i) => x * .96 + y[i] * 11); cw = 0; },
    adim(dt, zemin, suMu, ruz, yon) { if (!a) return; const n = Math.max(1, Math.ceil(dt / (1 / 60))); for (let i = 0; i < n; i++) F.adim(a, dt / n, zemin, suMu, ruz, yon); G.position.set(...a.p);
      if (a.t < .5 && efekt.iz.yangin) efekt.iz.yangin([a.p[0], a.p[1] - .9, a.p[2]], [a.v[0], a.v[1] - 25, a.v[2]], dt, .35);
      const s = a.indi ? 0 : Math.sin(a.t * 1.5) * .13 * Math.exp(-(a.t - a.acT) / 14); e.set(a.ac ? s * .7 : 0, -a.don, a.ac ? s : 0); G.quaternion.slerp(q.setFromEuler(e), 1 - Math.exp(-dt * (a.ac ? 3 : .8)));
      kub.visible = a.ac > 0; const g = Math.max(.06, a.ac * a.ac * (3 - 2 * a.ac)), b = 1 + .06 * Math.sin(a.t * 5) * Math.exp(-(a.t - a.acT) / 4); kub.scale.set(g * b, .55 + .45 * g, g * b); if (a.indi) { bk += dt; const c = Math.min(1, bk / 2.6); kub.rotation.x = c * 1.25; kub.scale.y = 1 - .72 * c; } else kub.rotation.x = 0;
      if (cam.visible) { for (let i = 0; i < 3; i++) cv[i] *= Math.exp(-dt * .9); cv[1] -= 9.8 * dt; cam.position.add(v.set(...cv).multiplyScalar(dt)); cam.quaternion.multiply(q.setFromAxisAngle(v.set(1, .2, .1).normalize(), dt * 6)); if (cam.position.y < zemin(cam.position.x, cam.position.z)) cam.visible = false; } },
    /* once pilotun arkasinda, parasut acilinca geriye cekilir: kubbe ve altindaki sehir birlikte gorunur */
    kamera(kam, dt, zemin) { const u = a.ac * a.ac, m = 9 + 13 * u, d = a.don + .5 + a.t * .05; v.set(a.p[0] - Math.sin(d) * m, a.p[1] + 1.5 + 5.5 * u, a.p[2] + Math.cos(d) * m); const y = zemin(v.x, v.z) + 1.5; if (v.y < y) v.y = y; if (o.ilk !== a) { o.ilk = a; kam.position.copy(v); } else { kam.position.x += a.v[0] * dt; kam.position.y += a.v[1] * dt; kam.position.z += a.v[2] * dt; kam.position.lerp(v, 1 - Math.exp(-dt * 2.4)); } kam.up.set(0, 1, 0); kam.lookAt(a.p[0], a.p[1] + 3 * u, a.p[2]); },
    yazi() { return !a ? "" : a.indi ? "" : a.t < 1.9 ? "Atladın" : !a.acT ? "Paraşüt 4.500 metrede açılacak" : a.ac < 1 ? "Paraşüt açılıyor" : "Paraşüt açık · yön ver"; } };
  return o;
}
