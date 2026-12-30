

import * as T from '../varlik/three.module.min.js?v=256832584814684';
export const KALE = { yari: 3.66, ust: 2.44, direk: .06, derinUst: 1.75, derinAlt: 2.05 }, R = .11;
const DX = KALE.yari + KALE.direk, DY = KALE.ust + KALE.direk, ARA = .245, BOL = 1.004;             
const arkaZ = (y) => -(KALE.derinAlt + (KALE.derinUst - KALE.derinAlt) * y / DY);
 
let OTUR = null;           
export class AgHesap {
  constructor() {
    const K = new Map(), P = [], nx = Math.round(2 * DX / ARA), ny = Math.round(DY / ARA), nz = Math.round(KALE.derinUst / ARA); this.yuz = []; const no = (x, y, z) => { const a = [x, y, z].map((v) => Math.round(v * 1e4)).join(); if (!K.has(a)) { K.set(a, P.length); P.push([x, y, z]); } return K.get(a); };
    const yuzey = (a, b, f, n, uv) => { const I = []; for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) I.push(no(...f(i / a, j / b))); const y = { a, b, I, n, uv: [] }; for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) y.uv.push(...uv(i / a, j / b)); this.yuz.push(y); };
    const eg = Math.hypot(DY, KALE.derinAlt - KALE.derinUst);
    yuzey(nx, nz, (u, v) => [-DX + 2 * DX * u, DY, -KALE.derinUst * v], [0, 1, 0], (u, v) => [2 * DX * u, KALE.derinUst * v]);
    yuzey(nx, ny, (u, v) => { const y = DY * (1 - v); return [-DX + 2 * DX * u, y, arkaZ(y)]; }, [0, (KALE.derinAlt - KALE.derinUst) / eg, -DY / eg], (u, v) => [2 * DX * u, KALE.derinUst + eg * v]);
    for (const s of [-1, 1]) yuzey(nz, ny, (u, v) => { const y = DY * (1 - v); return [s * DX, y, arkaZ(y) * u]; }, [s, 0, 0], (u, v) => [KALE.derinAlt * u, DY * v]);
    this.n = P.length; this.dur = new Float32Array(P.flat()); this.p = this.dur.slice(); this.e = this.dur.slice(); this.w = new Float32Array(this.n).fill(1); const A = new Map(), kenar = (a, b) => { if (a !== b) A.set(Math.min(a, b) + '_' + Math.max(a, b), [a, b]); };
    for (const y of this.yuz) { const w = y.a + 1; for (let j = 0; j <= y.b; j++) for (let i = 0; i <= y.a; i++) { const k = y.I[j * w + i]; if (i < y.a) kenar(k, y.I[j * w + i + 1]); if (j < y.b) kenar(k, y.I[(j + 1) * w + i]); } }
    P.forEach((q, i) => { const on = q[2] > -1e-6, yer = q[1] < 1e-6, ark = Math.abs(q[1] - DY) < 1e-6 && Math.abs(q[2] + KALE.derinUst) < 1e-4, u = Math.abs(q[0]) / DX; if (on || yer || (ark && (u > .999 || Math.abs(u - 1 / 3) < .03))) this.w[i] = 0; });    
    this.k = [...A.values()].map(([a, b]) => { const f = this.w[a] + this.w[b]; let l = Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1], P[a][2] - P[b][2]); return f ? [a, b, l * BOL, this.w[a] / f, this.w[b] / f] : null; }).filter(Boolean); this.ka = new Int32Array(this.k.length * 2); this.kf = new Float32Array(this.k.length * 3); this.k.forEach(([a, b, l, x, y], i) => { this.ka[i * 2] = a * 3; this.ka[i * 2 + 1] = b * 3; this.kf.set([l, x, y], i * 3); }); this.top = null; this.uyku = false; this.sakin = 0;
    if (OTUR && OTUR.length === this.p.length) this.p.set(OTUR); else { for (let i = 0; i < 500; i++) this.adim(1 / 120, null, .97); OTUR = this.p.slice(); } this.oturan = this.p.slice(); this.e.set(this.p); this.uyku = true;
  }
   
  carp(c, serbest, ice = true) {
    const { p, w } = this, W = serbest ? .055 : 0, yo = ice ? 1 : -1; let deg = 0; for (let q = 0; q < 4; q++) {
      const y = this.yuz[q], n = y.n, u_ = q < 2 ? (c[0] + DX) / (2 * DX) : c[2] / arkaZ(Math.min(DY, Math.max(0, c[1]))), v_ = q === 0 ? -c[2] / KALE.derinUst : 1 - c[1] / DY; if (!ice && (u_ < 0 || u_ > 1 || v_ < 0 || v_ > 1)) continue; const U = Math.min(.9999, Math.max(0, u_)) * y.a, V = Math.min(.9999, Math.max(0, v_)) * y.b, i = U | 0, j = V | 0, u = U - i, v = V - j, g = j * (y.a + 1) + i, I = y.I, N0 = I[g], N1 = I[g + 1], N2 = I[g + y.a + 1], N3 = I[g + y.a + 2], w0 = (1 - u) * (1 - v), w1 = u * (1 - v), w2 = (1 - u) * v, w3 = u * v;
      let ds = 0; for (let k = 0; k < 3; k++) ds += (p[N0 * 3 + k] * w0 + p[N1 * 3 + k] * w1 + p[N2 * 3 + k] * w2 + p[N3 * 3 + k] * w3 - c[k]) * n[k]; const x = R - yo * ds; if (x <= 0 || x > (ice ? 1.6 : R * 2)) continue; const S = W + w0 * w0 * w[N0] + w1 * w1 * w[N1] + w2 * w2 * w[N2] + w3 * w3 * w[N3]; if (S < .02) { if (serbest) for (let k = 0; k < 3; k++) c[k] -= n[k] * x * yo; continue; }
      const l = x / S * yo; for (let k = 0; k < 3; k++) { const d = n[k] * l; p[N0 * 3 + k] += d * w0 * w[N0]; p[N1 * 3 + k] += d * w1 * w[N1]; p[N2 * 3 + k] += d * w2 * w[N2]; p[N3 * 3 + k] += d * w3 * w[N3]; if (serbest) c[k] -= d * W; } if (x > deg) deg = x;
    } return deg;
  }
  adim(dt, c = null, son = .985, serbest = false, ice = true) {
    const { p, e, w, n, ka, kf } = this, g = -4.2 * dt * dt; for (let i = 0; i < n; i++) { if (!w[i]) continue; const o = i * 3; for (let k = 0; k < 3; k++) { const y = p[o + k], v = (y - e[o + k]) * son; e[o + k] = y; p[o + k] = y + v; } p[o + 1] += g; if (p[o + 1] < .01) p[o + 1] = .01; }
    let deg = 0; const m = ka.length / 2; for (let t = 0; t < 8; t++) { for (let i = 0; i < m; i++) { const A = ka[i * 2], B = ka[i * 2 + 1], l = kf[i * 3], x = p[B] - p[A], y = p[B + 1] - p[A + 1], z = p[B + 2] - p[A + 2], d2 = x * x + y * y + z * z; if (d2 <= l * l) continue; const d = Math.sqrt(d2), f = (d - l) / d, a = f * kf[i * 3 + 1], b = f * kf[i * 3 + 2]; p[A] += x * a; p[A + 1] += y * a; p[A + 2] += z * a; p[B] -= x * b; p[B + 1] -= y * b; p[B + 2] -= z * b; } if (c) deg = Math.max(deg, this.carp(c, serbest, ice)); }    
    return deg;
  }
  enerji() { let m = 0; for (let i = 0; i < this.n * 3; i++) { const d = Math.abs(this.p[i] - this.e[i]); if (d > m) m = d; } return m; }
  sapma() { let m = 0; for (let i = 0; i < this.n; i++) { const o = i * 3, d = Math.hypot(this.p[o] - this.oturan[o], this.p[o + 1] - this.oturan[o + 1], this.p[o + 2] - this.oturan[o + 2]); if (d > m) m = d; } return m; }
  sifirla() { this.p.set(this.oturan); this.e.set(this.oturan); this.uyku = true; this.sakin = 0; this.top = null; }
   
  yuru(dt, yer, eskiYer) {
    const kutu = yer && yer[2] < 0 && yer[2] > arkaZ(yer[1]) && Math.abs(yer[0]) < DX && yer[1] < DY; if (!yer || yer[2] >= 0) this.ice = false; else if (yer && !this.ice) this.ice = kutu && (!eskiYer || eskiYer[2] >= -.02 || (Math.abs(eskiYer[0]) < DX && eskiYer[2] > arkaZ(eskiYer[1]) && eskiYer[1] < DY));    
    const yakin = yer && yer[2] < 0 && yer[2] > -KALE.derinAlt - .6 && Math.abs(yer[0]) < DX + .6 && yer[1] < DY + .6; if (yakin || this.top) { this.uyku = false; this.sakin = 0; } if (this.uyku) return false; const N = Math.max(1, Math.min(8, Math.round(dt * 120))), h = dt / N;
    for (let s = 1; s <= N; s++) {
      if (this.top) { const t = this.top, c = t.p, o = c.slice(); t.v[1] -= 9.81 * h; for (let k = 0; k < 3; k++) c[k] += t.v[k] * h; const d = this.adim(h, c, .985, true); if (c[1] < R) { c[1] = R; if (t.v[1] < 0) t.v[1] = -t.v[1] * (t.v[1] < -1 ? .42 : 0); t.v[0] *= 1 - 1.1 * h; t.v[2] *= 1 - 1.1 * h; if (d > 0) for (let k = 0; k < 3; k += 2) t.v[k] = (c[k] - o[k]) / h * .96; } else if (d > 0) for (let k = 0; k < 3; k++) t.v[k] = (c[k] - o[k]) / h * .96;
        for (const [k, y, u] of [[0, 1, DX + .55], [0, -1, DX + .55], [2, -1, -arkaZ(c[1]) + .55], [1, 1, DY + .5]]) if (c[k] * y > u) { c[k] = u * y; if (t.v[k] * y > 0) t.v[k] = 0; } const hz = Math.hypot(...t.v), us = 34; if (hz > us) for (let k = 0; k < 3; k++) t.v[k] *= us / hz; if (c[2] > -R * 1.2 && t.v[2] > 0) { c[2] = -R * 1.2; t.v[2] *= -.2; } } else { const f = s / N; this.adim(h, yakin ? (eskiYer ? yer.map((v, k) => eskiYer[k] + (v - eskiYer[k]) * f) : yer.slice()) : null, .985, false, this.ice); }
    }
    if (this.enerji() < 4e-5 && !this.top) { if ((this.sakin += dt) > .6) this.uyku = true; } else this.sakin = 0; return true;
  }
}
 
export function kaleKur({ yon = 1, isik = .85 } = {}) {
  const A = new AgHesap(), grup = new T.Group(); grup.name = 'kale'; const cizgiZ = yon > 0 ? 0 : 105; grup.position.set(0, 0, cizgiZ); if (yon < 0) grup.rotation.y = Math.PI; const yerel = (p) => (yon > 0 ? [p[0], p[1], p[2]] : [-p[0], p[1], 105 - p[2]]), dunya = yerel;
  const beyaz = new T.MeshStandardMaterial({ color: 0xf4f6f7, roughness: .34, metalness: 0 }), koyu = new T.MeshStandardMaterial({ color: 0x2c3136, roughness: .55, metalness: .3 }), boru = (a, b, r, m) => { const p = new T.Vector3(...a), q = new T.Vector3(...b), d = q.clone().sub(p), l = d.length(), M = new T.Mesh(new T.CylinderGeometry(r, r, l, 16, 1, true), m); M.position.copy(p).addScaledVector(d, .5); M.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); M.castShadow = M.receiveShadow = true; grup.add(M); return M; };
  for (const s of [-1, 1]) { boru([s * DX, 0, 0], [s * DX, DY, 0], KALE.direk, beyaz); const k = new T.Mesh(new T.SphereGeometry(KALE.direk, 16, 10), beyaz); k.position.set(s * DX, DY, 0); k.castShadow = true; grup.add(k); boru([s * (DX + .42), 0, -KALE.derinAlt - .75], [s * (DX + .42), DY + .25, -KALE.derinAlt - .75], .038, koyu); boru([s * (DX + .42), DY + .22, -KALE.derinAlt - .75], [s * DX, DY, -KALE.derinUst], .005, koyu); for (const u of [1 / 3]) boru([s * DX * u, DY + .34, -KALE.derinAlt - .75], [s * DX * u, DY, -KALE.derinUst], .004, koyu); }
  boru([-DX, DY, 0], [DX, DY, 0], KALE.direk, beyaz); boru([-(DX + .42), DY + .25, -KALE.derinAlt - .75], [DX + .42, DY + .25, -KALE.derinAlt - .75], .006, koyu); boru([-DX, .02, -KALE.derinAlt], [DX, .02, -KALE.derinAlt], .018, beyaz); for (const s of [-1, 1]) boru([s * DX, .02, 0], [s * DX, .02, -KALE.derinAlt], .018, beyaz);
   
  const mal = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, fog: true, uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, { isik: { value: isik } }]),
    vertexShader: `attribute vec2 m; varying vec2 u; varying vec3 nn; varying float yk; #include <fog_pars_vertex>\nvoid main() { u = m / .12; yk = position.y; nn = normalMatrix * normal; vec4 mvPosition = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mvPosition; #include <fog_vertex>\n}`.replace(/; #include/g, ';\n#include'),
    fragmentShader: `varying vec2 u; varying vec3 nn; varying float yk; uniform float isik; #include <common>\n#include <fog_pars_fragment>\nvoid main() { vec2 f = max(fwidth(u), vec2(1e-4)), d = abs(u - floor(u + .5)), w = vec2(.0021 / .12), g = max(w, f * .5); vec2 c = clamp((g + f * .5 - d) / f, 0., 1.) * min(vec2(1.), w / g * 1.35); float dg = 1. - smoothstep(.036, .036 + max(f.x, f.y), length(u - floor(u + .5))); float a = max(1. - (1. - c.x) * (1. - c.y), dg * min(1., .036 / max(f.x, f.y) * .8)); if (a < .01) discard; vec3 n = normalize(nn); gl_FragColor = vec4(vec3(.90, .93, .95) * isik * (.80 + .20 * abs(n.y)) , a * .92);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n#include <fog_fragment>\n}`.replace(/; #include/g, ';\n#include') });
  const N = A.yuz.reduce((s, y) => s + y.I.length, 0), poz = new Float32Array(N * 3), nor = new Float32Array(N * 3), m = new Float32Array(N * 2), ind = [], es = new Uint16Array(N); let b = 0; for (const y of A.yuz) { y.I.forEach((k, i) => { es[b + i] = k; nor.set(y.n, (b + i) * 3); }); m.set(y.uv, b * 2); const w = y.a + 1; for (let j = 0; j < y.b; j++) for (let i = 0; i < y.a; i++) { const k = b + j * w + i; ind.push(k, k + 1, k + w, k + 1, k + w + 1, k + w); } b += y.I.length; }
  const g = new T.BufferGeometry(), pa = new T.BufferAttribute(poz, 3); pa.setUsage(T.DynamicDrawUsage); g.setAttribute('position', pa); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('m', new T.BufferAttribute(m, 2)); g.setIndex(ind); const file = new T.Mesh(g, mal); file.frustumCulled = false; file.renderOrder = 3; file.name = 'file'; grup.add(file);
  const yaz = () => { for (let i = 0; i < N; i++) { const k = es[i] * 3; poz[i * 3] = A.p[k]; poz[i * 3 + 1] = A.p[k + 1]; poz[i * 3 + 2] = A.p[k + 2]; } pa.needsUpdate = true; }; yaz(); let eski = null;
  return { grup, hesap: A, say: { dugum: A.n, ip: A.k.length, ucgen: ind.length / 3 }, malzeme: mal,
    guncelle(dt, yer = null) { if (!(dt > 0)) return false; const y = yer && !A.top ? yerel(yer) : null, d = A.yuru(Math.min(dt, .066), y, eski && y && Math.hypot(y[0] - eski[0], y[1] - eski[1], y[2] - eski[2]) < 3 ? eski : null); eski = y; if (d) yaz(); return d; },
    golTopu({ p, v }) { A.top = { p: yerel(p), v: yon > 0 ? [...v] : [-v[0], v[1], -v[2]] }; A.uyku = false; }, top: () => (A.top ? { p: dunya(A.top.p), v: yon > 0 ? [...A.top.v] : [-A.top.v[0], A.top.v[1], -A.top.v[2]] } : null), sifirla() { A.sifirla(); yaz(); }, icinde: (p) => { const y = yerel(p); return y[2] < -R && y[2] > -KALE.derinAlt - .6 && Math.abs(y[0]) < DX && y[1] < DY; } };
}
