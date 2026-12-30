/* KOL UCUSU (88): sakin anda iki arkadas oyuncunun yaninda ucar, onunla birlikte yatar; savas baslarken kol dagilir. Yalniz goruntu: ates etmez, vurulmaz, puana karismaz.
   Yerler, hizlar ve gecikmeler OYUN KARARI. Fikir: VIDEO-DERSI-KOL-UCUSU-29ARA.md. Govde ayni F-16; parcalari malzemeye gore birlestirilir (57 cizim yerine 12 dolayi), iki arkadas ayni tamponu kullanir. */
import * as THREE from "three";
import { f16Kur } from "./ucak.js";
import { hafifKur } from "./dusman.js";
/* yer: [sag, yukari, ileri] m; donus: yuvarlanma/yunuslama takibi (rad/sn en cok); gec: ikinci ucak daha gec tepki verir */
export const KA = { yer: [[-29, 2.5, 27], [-56, 6, 50]], gec: [2.6, 1.9], donHiz: 1.35, ayar: 1.5, ivme: 30, hiz: 32, katil: 75, acil: .7, acilNz: 5.5, acikK: 2.1, taban: 70, ayrilG: 5, ayrilYat: 1.28, ayrilSn: 13, ara: .8 };
const kis = (x, a, b) => x < a ? a : x > b ? b : x;
/* gorunen parcalari malzemeye gore birlestirir; yari saydamlardan yalniz cam kalir, 60 ucgenden kucuk parca grubu atilir (30 m'de secilmez) */
export function birlestir(grup) {
  const M = new Map(), v = new THREE.Vector3(), nm = new THREE.Matrix3(), G = new THREE.Group();
  grup.traverse((n) => { if (!n.isMesh || !n.visible || !n.material.isMeshStandardMaterial || (n.renderOrder === 3 && n.name !== "cam")) return; if (!M.has(n.material)) M.set(n.material, []); M.get(n.material).push(n); });
  for (const [m, L] of M) {
    let nk = 0, ni = 0; for (const n of L) { const g = n.geometry; nk += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; } if (ni < 180) continue;
    const P = new Float32Array(nk * 3), N = new Int8Array(nk * 4), U = new Float32Array(nk * 2), C = new Uint8Array(nk * 4).fill(255), I = new Uint32Array(ni); let k = 0, i = 0;
    for (const n of L) { const g = n.geometry, a = g.attributes, s = a.position.count, k0 = k; nm.getNormalMatrix(n.matrix);
      for (let j = 0; j < s; j++, k++) { v.fromBufferAttribute(a.position, j).applyMatrix4(n.matrix).toArray(P, k * 3); if (a.normal) { v.fromBufferAttribute(a.normal, j).applyMatrix3(nm).normalize(); N[k * 4] = v.x * 127; N[k * 4 + 1] = v.y * 127; N[k * 4 + 2] = v.z * 127; } if (a.uv) { U[k * 2] = a.uv.getX(j); U[k * 2 + 1] = a.uv.getY(j); } if (a.color) { C[k * 4] = a.color.getX(j) * 255; C[k * 4 + 1] = a.color.getY(j) * 255; C[k * 4 + 2] = a.color.getZ(j) * 255; if (a.color.itemSize > 3) C[k * 4 + 3] = a.color.getW(j) * 255; } }
      if (g.index) for (let j = 0; j < g.index.count; j++) I[i++] = k0 + g.index.getX(j); else for (let j = 0; j < s; j++) I[i++] = k0 + j; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.BufferAttribute(N, 4, true)); g.setAttribute("uv", new THREE.BufferAttribute(U, 2)); g.setAttribute("color", new THREE.BufferAttribute(C, 4, true)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingSphere();
    const n = new THREE.Mesh(g, m); n.castShadow = n.receiveShadow = false; n.renderOrder = L[0].renderOrder; G.add(n);
  }
  return G;
}
export function kolKur({ sahne, efekt, az, zayif, zemin }) {
  const W = [], qs = new THREE.Quaternion(), tq = new THREE.Quaternion(), tq2 = new THREE.Quaternion(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0), Z = new THREE.Vector3(0, 0, 1);
  let durum = "yok", t = 0, soz = null, acik = 1, surekli = false, havada = 0, yeni = false;
  async function govde() { const F = zayif ? null : await f16Kur({ az, boya: "boya", sade: true }); if (F) F.guncelle({ kp: 0, t0: 0, t1: 0, t2: 0, lule: 0 });   /* 89: zayif telefonda iki arkadas da tek cizimlik hafif govde (12 cizim, 28 bin ucgen -> 2 cizim, 5,5 bin) */ const ana = zayif ? null : birlestir(F.grup); if (ana && window.YUKLE) await window.YUKLE.hazirla(ana);
    let iki = null; if (zayif) try { const h = await hafifKur("f16"); iki = new THREE.Mesh(h.geometry, new THREE.MeshStandardMaterial({ color: 0x5f6873, roughness: .6, metalness: .1 }));   /* hafif govdenin kendi rengi dusman kamuflaji: duz gri giyer */ } catch (e) { throw e; }
    for (let i = 0; i < 2; i++) { const g = new THREE.Group(), al = efekt.alevKur(); al.position.z = 6.24; al.frustumCulled = false; al.visible = false; g.add((iki || ana).clone(), al); g.visible = false; sahne.add(g); W.push({ i, g, al, p: new THREE.Vector3(), r: new THREE.Vector3(), rv: new THREE.Vector3(), h: new THREE.Vector3(), q: new THREE.Quaternion(), nz: 1, yat: 0, V: 200, var: false }); } }
  const hazirla = () => soz || (soz = govde().catch((e) => { soz = null; W.length = 0; console.warn("kol", e); }));
  const yer = (w, k, o) => { const y = KA.yer[w.i], z = t * .31 + w.i * 2.1; return o.set(y[0] * k + Math.sin(z) * .7, y[1] * (k > 1.05 ? k * 1.6 : 1) + Math.sin(z * 1.37) * .5, -y[2] * (k > 1.05 ? .5 : 1) + Math.sin(z * .71) * .9); };
  function yerles(u, q, geri) { for (const w of W) { w.q.copy(q); if (geri) w.r.set(-62 - w.i * 34, 10 + w.i * 6, 95 + w.i * 40).applyQuaternion(q); else yer(w, 1, w.r).applyQuaternion(q); w.h.copy(w.r); w.rv.set(0, 0, 0); w.yat = 0; w.nz = 1; w.var = true; w.g.visible = true; } }
  return {
    W, KA, hazirla, get durum() { return durum; },
    /* tur "surekli": acik dunya; "acilis": gorevin ilk saniyeleri */
    baslat(tur) { this.gizle(); durum = "yan"; surekli = tur === "surekli"; t = havada = 0; acik = 1; yeni = true; hazirla(); },
    gizle() { durum = "yok"; for (const w of W) { w.var = w.g.visible = false; } },
    dagil() { if (durum !== "yan") return; durum = "dagil"; t = 0; for (const w of W) w.t = -w.i * KA.ara; },
    /* yandaki arkadasin yeri (Bak dugmesi); kol yoksa null */
    hedef: () => durum === "yan" && W[0] && W[0].var ? W[0].p : null,
    adim(dt, u, p, q) {
      if (durum === "yok" || dt <= 0) return; t += dt; if (!W.length) { if (durum === "dagil") durum = "bitti"; return; } const V = Math.hypot(...u.v);
      if (durum === "yan" && (u.kaza || u.kopuk || u.yerde || V < 70)) this.dagil();
      if (durum === "bitti") { if (!surekli || u.kaza || u.kopuk || u.yerde || p.y - zemin(p.x, p.z) < 250 || V < 110) { havada = 0; return; } if ((havada += dt) < 6) return; durum = "yan"; t = 0; acik = 1; qs.copy(q); yerles(u, q, true); }
      if (durum === "yan" && yeni) { yeni = false; qs.copy(q); if (!surekli && t > 3) { durum = "bitti"; return; } yerles(u, q, t > .4); }   /* govde gec hazir olduysa birden belirmez: kameranin arkasindan gelip yanasir */
      if (durum === "yan") {
        const f = qs.angleTo(q); if (f > 1e-4) qs.slerp(q, Math.min(1, Math.min(f * KA.gec[0], KA.donHiz) * dt / f)); acik += (((f > KA.acil || u.nz > KA.acilNz || p.y - zemin(p.x, p.z) < 110) ? KA.acikK : 1) - acik) * Math.min(1, dt * .9);
        for (const w of W) {
          const e = w.q.angleTo(q); if (e > 1e-4) w.q.slerp(q, Math.min(1, Math.min(e * KA.gec[w.i], KA.donHiz) * dt / e));
          yer(w, acik, a).applyQuaternion(w.q); const alt = zemin(p.x + w.r.x, p.z + w.r.z) + KA.taban - p.y; if (a.y < alt) a.y = alt;
          b.copy(a).sub(w.h).divideScalar(dt).clampLength(0, 45); w.h.copy(a); c.copy(a).sub(w.r); const uz = c.length(), k = KA.ayar;   /* c: gidilecek yol; b: yerin kendi hizi */
          c.multiplyScalar(k * k).addScaledVector(b.sub(w.rv), 2 * k).clampLength(0, KA.ivme); w.rv.addScaledVector(c, dt).clampLength(0, uz > 150 ? KA.katil : KA.hiz + 13); w.r.addScaledVector(w.rv, dt); w.p.copy(p).add(w.r);
          /* burun gidilen yone, govde yana ivmelendigi tarafa hafif yatar */
          a.set(...u.v).multiplyScalar(1 / V); b.set(...u.v).add(w.rv).normalize(); w.g.quaternion.setFromUnitVectors(a, b).multiply(w.q); b.copy(X).applyQuaternion(w.q); w.yat += (kis(-c.dot(b) / 9.8 * .28, -.38, .38) - w.yat) * Math.min(1, dt * 3); w.g.quaternion.multiply(tq.setFromAxisAngle(Z, w.yat));
          w.nz += ((u.nz || 1) - w.nz) * Math.min(1, dt * 2); w.V = V; w.al.visible = !!u.art; w.g.position.copy(w.p);
        }
      } else if (durum === "dagil") {
        let var_ = false; for (const w of W) { if (!w.var) continue; w.t += dt; const s = kis(w.t / .7, 0, 1); w.q.copy(w.g.quaternion);
          if (w.t > 0) { if (w.don === undefined || w.t <= dt) w.don = 0; const y = Math.min(KA.ayrilYat - w.don, 2.6 * s * dt); w.don += y; w.q.multiply(tq.setFromAxisAngle(Z, y)).multiply(tq2.setFromAxisAngle(X, KA.ayrilG * 9.8 / Math.max(120, w.V) * s * dt)); w.nz += (KA.ayrilG - w.nz) * Math.min(1, dt * 2); }
          w.g.quaternion.copy(w.q); a.set(0, 0, -1).applyQuaternion(w.q).multiplyScalar(w.V); b.set(...u.v).add(w.rv).lerp(a, w.t > 0 ? kis(w.t, 0, 1) : 0); w.p.addScaledVector(b, dt); { const y = zemin(w.p.x, w.p.z) + KA.taban; if (w.p.y < y) w.p.y = y; } w.g.position.copy(w.p); w.al.visible = w.t > .3 && w.t < 5; w.r.copy(w.p).sub(p);
          if (w.t > KA.ayrilSn || w.r.length() > 3000) w.var = w.g.visible = false; else var_ = true; }
        if (!var_) { durum = "bitti"; havada = 0; }
      }
    }
  };
}
