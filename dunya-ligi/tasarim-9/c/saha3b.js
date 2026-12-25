

import * as T from './uc/varlik/three.module.min.js?v=49434346209524';
import { sahneKur } from './uc/js/sahne.js?v=49434346209524';
import { insanKur, kadroHazir, kadroKur, uzakKur, giysi, KALECI_GIYSI } from './uc/js/insan.js?v=49434346209524';
import { hareketYukle, vurusKur } from './uc/js/hareket.js?v=49434346209524';
import { kosanKur, kosanPoz } from './uc/js/yuruyen.js?v=49434346209524';
import { koruKur } from './koru3b.js?v=49434346209524';
import { kalBasla, kalYurut } from './kal3b.js?v=49434346209524';
import { kosuSur, durus } from './kosu3b.js?v=49434346209524';
import { yayinKam, hakemYeri, onunden, kamAdim } from './kam3b.js?v=49434346209524';
import { yerelPoz, karisPoz } from './uc/js/vuran.js?v=49434346209524';
import { coz } from './uc/js/iskelet.js?v=49434346209524';

const kis = (v, a, b) => (v < a ? a : v > b ? b : v), T3 = (u) => { u = kis(u, 0, 1); return u * u * (3 - 2 * u); }, R = .11;
const yer = (p) => [p[1] - 34, 105 - p[0]];
const DESEN = { 0: 'duz', 1: 'cubuk', 2: 'ince', 3: 'yarim', 4: 'kusak', 5: 'bant', 6: 'halka', 7: 'ceyrek', 8: 'v', 9: 'duz', 10: 'orta', 11: 'omuz' };
const parlak = (h) => { const n = parseInt(String(h).slice(1), 16); return .2126 * (n >> 16) + .7152 * (n >> 8 & 255) + .0722 * (n & 255); };
 
export function formaOf(k, arma) {
  const p = k.p || {}, a = p.govde || k.a, b = p.dr || k.b, koyu = parlak(a) < 140;
  return { desen: p.desen || DESEN[k.ds] || 'duz', n: p.n || 5, govde: a, dr: b, kol: p.kol || (k.ds === 9 ? k.b : null), yaka: p.yaka || b, manset: p.manset || null, yan: p.yan || null, sort: k.sort || p.sort || b, corap: k.corap || p.corap || a, harita: k.harT || null, corapB: b, yazi: koyu ? '#ffffff' : '#10151c', kontur: koyu ? '#10151c' : '#ffffff', arma };
}
 
const ortanca = (d, w, x0, y0, x1, y1) => { const L = [[], [], []]; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = (y * w + x) * 4; if (d[i + 3] > 200) for (let k = 0; k < 3; k++) L[k].push(d[i + k]); } return L[0].length < 6 ? null : L.map((l) => l.sort((a, b) => a - b)[l.length >> 1]); };
async function gorunusOku(url) {
  if (!url) return {}; try {
    const im = new Image(); im.src = url; await im.decode(); const c = document.createElement('canvas'); c.width = 40; c.height = 50; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, 40, 50); const d = g.getImageData(0, 0, 40, 50).data, t = ortanca(d, 40, 14, 24, 26, 32), s = ortanca(d, 40, 16, 5, 24, 9); if (!t) return {};
    const l = .2126 * t[0] + .7152 * t[1] + .0722 * t[2], ten = l < 127 ? 'koyu' : l < 141 ? 'esmer' : l < 147 ? 'bugday' : 'acik', o = { ten }; if (s) { const q = .2126 * s[0] + .7152 * s[1] + .0722 * s[2], fark = Math.hypot(s[0] - t[0], s[1] - t[1], s[2] - t[2]); if (fark < 34) { o.sac = 'siyah'; o.sacOlc = 0; } else o.sac = q < 46 ? 'siyah' : q < 80 ? 'kahve' : q < 125 ? 'kumral' : 'sari'; } return o;
  } catch { return {}; }
}

 
const telefon = () => matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 900;
 
export async function uc3Ac(cv, o) {
  const Hz = hareketYukle(new URL('./uc/varlik/hareket.bin', import.meta.url).href), S = sahneKur(cv, telefon() ? { golge: 1024, golgeSay: 1, yaprak: 4000 } : { golge: 2048, yaprak: 9000 }); await Hz;
  const kad = [], idYer = new Map(), kaleciler = [];
  for (let s = 0; s < 2; s++) {
    const tk = o.takim[s], L = tk.kisi.filter((k) => !k.kl).slice(0, 17), G = await Promise.all(L.map((k) => gorunusOku(k.foto)));
     
    const F = formaOf(tk.forma, tk.arma), kisi = () => L.map((k, i) => ({ no: k.no, ad: k.ad, sirt: k.ad, mevki: k.mevki || '', ten: 'acik', sac: 'kahve', ...G[i] })), uzk = await uzakKur(F, kisi()), t = { m: null, L, yakinVar: new Set(), uzak: uzk, kur: async () => { const m = await kadroKur(kadroHazir(F, kisi())); await S.derle(m); S.sahne.add(m); m.gizle(); t.m = m; } }, m = uzk; m.castShadow = true;   m.gizle();
    t.giy = (i, c, yk) => { const y = yk && t.m; if (y) { t.m.giy(i, c); if (!t.yakinVar.has(i)) { t.yakinVar.add(i); uzk.gizle(i); } } else { uzk.giy(i, c); if (t.yakinVar.delete(i)) t.m.gizle(i); } };
    t.gizle = (i) => { uzk.gizle(i); if (t.yakinVar.delete(i)) t.m.gizle(i); }; kad.push(t); L.forEach((k, i) => idYer.set(k.id, [s, i]));
    const kl = await insanKur('kaleci.bin', giysi(KALECI_GIYSI)); kl.visible = false; kaleciler.push(kl); S.sahne.add(m, kl);
  }
   
  const hak = await uzakKur({ desen: 'duz', n: 5, govde: '#15191d', dr: '#15191d', yaka: '#e8c93a', manset: '#e8c93a', sort: '#101316', corap: '#101316', corapB: '#e8c93a', yazi: '#15191d', kontur: '#15191d' }, [1, 2, 3].map((i) => ({ no: i + 40, ad: 'hakem' + i, sirt: '', mevki: '', ten: 'acik', sac: ['kahve', 'siyah', 'kumral'][i - 1], sacOlc: .8 }))); hak.castShadow = true; S.sahne.add(hak);
  S.tribun.renk(o.takim[0].renk, o.takim[1].renk); S.sahne.fog.near = 110; S.sahne.fog.far = 420; S.halka.visible = S.nisan.visible = S.ofsayt.visible = false; S.topIzi([]); S.parmakIzi(null, 0);
  await S.derle(); kad[0].kur().then(() => kad[1].kur()).catch((x) => console.warn('ayrıntılı oyuncu modeli yüklenemedi, hafif model sürüyor', x));

  const Q = new Map(), H = [0, 1, 2].map(() => ({ K: null })), top = { p: [0, R, 52.5], ham: [0, R, 52.5], v: [0, 0, 0], w: [0, 0, 0], q: [0, 0, 0, 1] };
  let oranK = 1, eskiK = 1, W = 0, Hy = 0, bitti = false, sahne = false, yakin = false, odak = null, eskiSn = null, eskiYr = 0, zt = 0, zk = 0, kes = true, tasiW = 0, K_ = null, golV = null, golSn = null, son = null, elW = 0, elP = null, ger = .15, kac = null;
  const boyut = () => { const r = cv.getBoundingClientRect(), pr = Math.min(devicePixelRatio || 1, (r.width * r.height > 9e5 ? 1.25 : 2)); if (!r.width || (r.width === W && r.height === Hy && oranK === eskiK)) return; W = r.width; Hy = r.height; eskiK = oranK; S.boyut(W, Hy, Math.max(.5, pr * oranK)); };
  let HK = { taraf: 1 };

   
  const yerBul = (p) => { let y = idYer.get(p.id); if (y) return y; const s = p.ev ? 0 : 1, dolu = new Set([...Q.values()].filter((q) => q.s === s && q.gor).map((q) => q.i)); let i = kad[s].L.length - 1; while (i > 0 && dolu.has(i)) i--; y = [s, i]; idYer.set(p.id, y); return y; };
  const adim = (q, X, Z, dt, bak, hizli) => kosuSur(q, X, Z, dt, bak, hizli, kes);
   
  const vurus = (q, V, sn) => {
    const kal = V.sn - sn; if (q.sonV === V || kal < .24 || kal > .62 || !q.K || q.K.vur) return; const B = yer([V.x, V.y]), C = yer([V.x2, V.y2]), yaw = Math.atan2(C[0] - B[0], C[1] - B[1]), uz = Math.hypot(q.K.x - B[0], q.K.z - B[1]); q.sonV = V; if (uz > .9 + kal * 6.5) return;
    const sg = Math.cos(yaw) * (q.K.x - B[0]) - Math.sin(yaw) * (q.K.z - B[1]); vurusKur(q.K, { B, yaw, ay: sg >= -.1 ? 'sag' : 'sol', kalan: kal, poz: (s) => yerelPoz(s, {}) });
  };
   
  const klYer = (n, X, Z) => (n ? [-X, 105 - Z] : [X, Z]);
  function kaleci(q, X, Z, dt, sut, sn) {
    const n = Z > 52.5 ? 1 : 0;
    if (sut && !q.D && q.sonS !== sut && sn >= sut.sn && sn < sut.sn + .5 && sut.kale === n && q.K) {
      q.sonS = sut; const y = klYer(n, q.K.x, q.K.z), a = klYer(n, ...yer([sut.x, sut.y])), b = klYer(n, ...yer([sut.x2, sut.y2]));
      q.D = kalBasla({ x: y[0], z: y[1], yol: { x0: a[0], z0: a[1], x1: b[0], z1: b[1], T: sut.var, y: sut.yuk || (() => .11) }, sonuc: sut.sonuc || (sut.gol ? 'gol' : ''), korner: sut.korner }); q.Dn = n; q.Dt = 0; q.gir = q.c;
    }
    if (q.D) {
      if (kes || dt < 0) { q.D = null; q.K = null; q.top3 = null; } else {
        const a = klYer(n, top.ham[0], top.ham[2]), v = n ? [-top.v[0], top.v[1], -top.v[2]] : top.v; q.Dt += dt;
        const tb = kalYurut(q.D, dt, { p: [a[0], top.ham[1], a[1]], v, q: top.q }); let c = q.D.c; q.top3 = tb && [...klYer(n, tb[0], tb[2]), tb[1]];
        if (c) {
          if (q.Dn) c = { ...c, P: c.P.map((p) => [-p[0], p[1], 105 - p[2]]), G: c.G.map((g) => [g[2], g[3], -g[0], -g[1]]) }; if (q.gir && q.Dt < .14) c = karisPoz(q.gir, c, T3(q.Dt / .14));
          if (q.Dt < (q.D.kur && !q.D.korner ? 4.5 : 2.6)) { q.son = c; return c; }
        }
        if (q.Dt >= 2.6) { const g = q.son || c; q.D = null; q.top3 = null; q.K = kosanKur(g.P[0][0], g.P[0][2], q.Dn ? Math.PI : 0, .1); q.kar = 0; }
      }
    }
    adim(q, X, Z, dt, [top.p[0], top.p[2]]); const c = kosanPoz(q.K, durus(q, top.p, sut ? sn - sut.sn : null, dt)); if (q.kar != null && q.son) { q.kar += dt; if (q.kar < .8) return karisPoz(q.son, c, T3(q.kar / .8)); q.kar = null; } return c;
  }

   
  const KAM = { k: null, v: [0, 0, 0, 0, 0, 0, 0] }, vP = new T.Vector3(), vQ = new T.Vector3();
   
  function kamera(dt, bx, bz, golc, ile) {
    const dik = W < Hy; let p, b, fov, near = .3, tz = kis(bz, 9, 96);
    if (yakin) {   const g = bz < 52.5 ? 0 : 105, y = g ? -1 : 1, yan = kac ?? (kac = bx > 0 ? -1 : 1); p = [kis(bx + yan * 13, -32, 32), 2.6, g ? Math.max(bz - 6, 74) : Math.min(bz + 6, 31)]; b = [bx * .75, 1.1, bz * .7 + (g + y * 1.5) * .3]; fov = dik ? 58 : 38; }
    else {
      kac = null; const [ix, iz] = ile ? yer(ile) : onunden(bx, bz, top.v[0], top.v[2], .45), q = yayinKam(W, Hy, ix, iz, sahne, [bx, bz]); p = q.h.slice(0, 3); b = q.h.slice(3, 6); fov = q.h[6]; near = q.near;
      if (golc) b = [golc[0], 1, golc[1]];
    }
    const h = [...p, ...b, fov]; if (!K_ || kes) KAM.k = null; K_ = kamAdim(KAM, h, dt, golc ? 2.2 : yakin ? 4 : dik ? 3.6 : 3.4);
    S.kam.position.set(K_[0], K_[1], K_[2]); S.kam.fov = K_[6]; S.kam.near = near; S.kam.far = 330; S.kam.lookAt(K_[3], K_[4], K_[5]); S.kam.updateProjectionMatrix(); S.kam.updateMatrixWorld();
  }

  const api = {
    kare(A, ek = {}) {
      if (bitti || !A) return; boyut(); const t = performance.now(), dg = kis((t - (zk || t)) / 1000, 0, .1); zk = t; zt += dg;
      let dt = eskiSn == null || ek.yr !== eskiYr ? -1 : ek.sn - eskiSn; if (dt < -1e-6 || dt > 1.2) { kes = true; dt = 0; } eskiSn = ek.sn; eskiYr = ek.yr;
      const [bx, bz] = yer(A.top), V = ek.vur || [], sut = V.find((v) => v.sut && ek.sn >= v.sn && ek.sn < v.sn + 1.6), by = Math.max(R, ek.z || 0);
       
      const g = V.find((v) => v.gol && ek.sn > v.sn + v.var + .5 && ek.sn < v.sn + v.var + 9); let golc = null; if (!g) golV = null;
      const gor = new Set(), P = []; let sahipQ = null; const hedef = new Map();
      for (const p of A.oyn) { let q = Q.get(p.id); if (!q) { const [s, i] = yerBul(p); q = { id: p.id, s, i, n: s * 20 + i, kl: p.kl, K: null }; Q.set(p.id, q); } q.gor = true; gor.add(p.id); hedef.set(q, yer(p.xy)); if (p.id === A.sahipId) sahipQ = q; }
      for (const [id, q] of Q) if (!gor.has(id) && q.gor) { q.gor = false; q.K = null; q.D = null; if (!q.kl) kad[q.s].gizle(q.i); }
      if (g) { const a = Q.get(g.id); if (a && a.K && hedef.has(a)) { if (golV !== g) { golV = g; golSn = { x: a.K.x, z: a.K.z }; const L = [...hedef.keys()].filter((q) => q.s === a.s && q !== a && !q.kl && q.K).sort((x, y) => Math.hypot(x.K.x - a.K.x, x.K.z - a.K.z) - Math.hypot(y.K.x - a.K.x, y.K.z - a.K.z)); golSn.es = L.slice(0, 4); }
          const u = ek.sn - g.sn - g.var - .5, kx = a.K.x >= 0 ? 29 : -29, kz = golSn.z < 52.5 ? 5 : 100, m = Math.hypot(kx - golSn.x, kz - golSn.z) || 1, yl = Math.min(m, Math.max(0, 5.6 * u - .6)), d = [(kx - golSn.x) / m, (kz - golSn.z) / m], X = golSn.x + d[0] * yl, Z = golSn.z + d[1] * yl; hedef.set(a, [X, Z]); golc = [a.K.x, a.K.z]; a.sevin = T3((u - .4) / .5) * (1 - T3((u - 7) / 1));
          golSn.es.forEach((q, i) => { if (!hedef.has(q)) return; const o_ = hedef.get(q), w = T3(u / 1.2) * (1 - T3((u - 7.2) / 1)), yn = (i % 2 ? 1 : -1) * (1.1 + (i >> 1) * .8), gx = X - d[0] * (1.3 + i * .5) + d[1] * yn, gz = Z - d[1] * (1.3 + i * .5) - d[0] * yn, uz = Math.hypot(gx - q.K.x, gz - q.K.z), k = Math.min(1, 7.4 * Math.max(dt, .001) / Math.max(uz, .01)); hedef.set(q, w > .02 ? [q.K.x + (gx - q.K.x) * Math.max(k, .06), q.K.z + (gz - q.K.z) * Math.max(k, .06)] : o_); q.sevin = w * T3((u - 1.2) / .6); }); } }
      for (const [q, [X, Z]] of hedef) {
        let c; if (q.kl) { c = kaleci(q, X, Z, dt, sut, ek.sn); const m = kaleciler[q.s]; m.visible = true; m.giy(c); } else {
          adim(q, X, Z, dt, [top.p[0], top.p[2]], q === sahipQ); const v = V.find((w) => w.id === q.id && (w.sut || w.uz > 15) && !w.kafa && w.sn > ek.sn && w.sn < ek.sn + .62); if (v && dt > 0) vurus(q, v, ek.sn);
          const s = g && q.sevin > .02 ? q.sevin : 0; q.sevin = g ? q.sevin : 0; c = kosanPoz(q.K, s ? (q.i % 2 ? { kol: s, sal: zt + q.i } : { yum: s, pom: zt }) : durus(q, top.p, sut ? ek.sn - sut.sn : null, dt)); kad[q.s].giy(q.i, c, yakin && Math.hypot(c.P[0][0] - S.kam.position.x, c.P[0][2] - S.kam.position.z) < 22); }
        q.c = c; P.push(c);
      }
      for (let s = 0; s < 2; s++) if (![...hedef.keys()].some((q) => q.kl && q.s === s)) kaleciler[s].visible = false;
       
      { const L = (s) => [...hedef].filter(([q]) => q.s === s).map(([, h]) => h[1]).sort((a, b) => a - b), a = L(0), b = L(1), or = (l) => l.reduce((x, y) => x + y, 0) / Math.max(1, l.length), alt = or(a) < or(b) ? a : b, ust = alt === a ? b : a; HK = hakemYeri(bx, bz, HK.taraf); [[HK.x, HK.z], [-34.9, kis(Math.min(alt[1] ?? 30, bz), 1, 52)], [34.9, kis(Math.max(ust[ust.length - 2] ?? 75, bz), 53, 104)]].forEach((h, i) => { const q = H[i]; q.n = 50 + i; if (!q.sx || kes) q.sx = h.slice(); else { const m = Math.hypot(h[0] - q.sx[0], h[1] - q.sx[1]), v = Math.min(m, 5.5 * dt, m * dt * 1.2); if (m > .01) { q.sx[0] += (h[0] - q.sx[0]) / m * v; q.sx[1] += (h[1] - q.sx[1]) / m * v; } } adim(q, q.sx[0], q.sx[1], dt, [bx, bz]); const c = kosanPoz(q.K, { bak: durus(q, top.p, null, dt).bak }); hak.giy(i, c); P.push(c); }); }
       
      { let X = bx, Z = bz; const suren = sahipQ && !sahipQ.kl && !ek.ucan && by < .3 && sahipQ.K && !sahipQ.K.vur && Math.hypot(sahipQ.K.x - bx, sahipQ.K.z - bz) < 2.6; tasiW = kes ? (suren ? 1 : 0) : kis(tasiW + (suren ? 1 : -1) * dg * 5, 0, 1); if (sahipQ && sahipQ.K && tasiW > 0) { const K = sahipQ.K, il = .42 + kis(K.h / 7, 0, 1) * (.25 + .55 * Math.abs(Math.sin(K.faz * Math.PI))), ax = K.x + Math.sin(K.yon) * il, az = K.z + Math.cos(K.yon) * il; X += (ax - X) * T3(tasiW); Z += (az - Z) * T3(tasiW); }
        if (dt > 1e-4 && !kes) { top.v = [(X - top.ham[0]) / dt, (by - top.ham[1]) / dt, (Z - top.ham[2]) / dt]; const hx = X - top.ham[0], hz = Z - top.ham[2], m = Math.hypot(hx, hz); if (m > 1e-4) { const a = m / R / 2, s = Math.sin(a), q = [hz / m * s, 0, -hx / m * s, Math.cos(a)], r = top.q; top.q = [q[3] * r[0] + q[0] * r[3] + q[1] * r[2] - q[2] * r[1], q[3] * r[1] - q[0] * r[2] + q[1] * r[3] + q[2] * r[0], q[3] * r[2] + q[0] * r[1] - q[1] * r[0] + q[2] * r[3], q[3] * r[3] - q[0] * r[0] - q[1] * r[1] - q[2] * r[2]]; const n = Math.hypot(...top.q); top.q = top.q.map((w) => w / n); } }
         
        top.ham = [X, by, Z]; const tk = [...Q.values()].find((q) => q.D && q.top3)?.top3; elW = kes ? 0 : tk ? 1 : kis(elW - dg * 2.2, 0, 1); if (tk) elP = tk; const f = tk ? 1 : T3(elW); top.p = f > 0 && elP ? [X + (elP[0] - X) * f, by + (elP[2] - by) * f, Z + (elP[1] - Z) * f] : [X, by, Z]; }
      const ic = top.p[2] < 0 ? 0 : top.p[2] > 105 ? 1 : -1; for (const [a, n] of [[S.ag, 0], [S.ag2, 1]]) { const p = n ? [-top.p[0], top.p[1], 105 - top.p[2]] : top.p; a.guncelle(Math.max(dg, dt), { p, icerde: ic === n && Math.abs(p[0]) < 3.7 && p[1] < 2.5, agizda: false }); }
      kamera(dg, top.p[0], top.p[2], golc && !yakin ? golc : odak && Q.get(odak)?.K ? [Q.get(odak).K.x, Q.get(odak).K.z] : null, ek.ileri);
      ger += ((g ? 1 : sut ? .95 : sahne ? .7 : .2) - ger) * Math.min(1, dg * 1.5); if (g && kac !== g && api._gol !== g) { api._gol = g; S.tribun.olay('gol', g.ev ? 1 : 2); S.tribun.olay('kacti', g.ev ? 2 : 1); }
      S.golgeYeri(kis(K_[3], -22, 22), kis(K_[5], 12, 93), yakin ? 16 : 27); S.ayakGolge(P); S.topYeri(top); S.yaprakYeri(yakin ? top.p[0] : 0, yakin ? top.p[2] : -200); S.ciz_(zt, 0, ger); kes = false; son = { A, sahipQ };
    },
     
    ekranYeri(id) { const q = Q.get(id); if (!q || !q.c) return null; vP.set(q.c.P[0][0], q.c.P[0][1] + 1.05, q.c.P[0][2]).project(S.kam); return vP.z > 1 ? null : { x: (vP.x * .5 + .5) * W, y: (.5 - vP.y * .5) * Hy, s: q.s }; },
    cozunurluk(k) { oranK = k; }, kesim() { kes = true; }, sahne(a, y) { if (sahne !== !!a || yakin !== !!(a && y)) { if (yakin !== !!(a && y)) kes = true; sahne = !!a; yakin = !!(a && y); } }, odak(id) { odak = id || null; },
    durum: () => ({ W, H: Hy, kisi: Q.size, kam: K_ && K_.map((x) => +x.toFixed(2)), near: S.kam.near, top: top.p, cagri: S.ciz.info.render.calls, ucgen: S.ciz.info.render.triangles, sapma: son ? [...Q.values()].filter((q) => q.gor && q.K && !q.D).map((q) => { const p = son.A.oyn.find((x) => x.id === q.id), y = p && yer(p.xy); return y ? Math.hypot(q.K.x - y[0], q.K.z - y[1]) : 0; }) : [] }),
    S, Q, ayrinti: () => kad.every((k) => k.m), bit() { bitti = true; S.ciz.dispose(); S.ciz.forceContextLoss(); },
  };
  return api;
}

 
let agir = false;  
export function ikiliCizer(c2, cv, o) {
  const koru = koruKur(); let oncekiK = 0;
  let uc = null, bitti = false, gor = c2.gorunum(), sah = false, yak = false, od = null, basladi = false, gorAd = null; const e = o.etiket;
  const ust = document.createElement('canvas'); ust.className = 'c-3b'; ust.setAttribute('aria-hidden', 'true'); ust.style.pointerEvents = 'none'; ust.style.visibility = 'hidden'; cv.after(ust);
  const yayinda = () => gor === 'yayin' || (sah && !o.yalniz2b), acik = () => !!uc && yayinda();
  const basla = () => { if (basladi || agir) return; basladi = true; uc3Ac(ust, o.uc()).then((u) => { if (bitti) { u.bit(); return; } uc = u; u.sahne(sah, yak); u.odak(od); }).catch((x) => { console.warn('3B maç açılamadı, eski yayın görünümü sürüyor', x); }); };
  return { ...c2,
    kare(A, ek) {
      if (yayinda()) basla(); const a = acik() && A; ust.style.visibility = a ? 'visible' : 'hidden'; if (!a) { oncekiK = 0; c2.kare(A, ek); return; }
      const z = performance.now(), h = oncekiK && !globalThis.DL_3B_SABIT ? koru.kare(z - oncekiK) : ''; oncekiK = z;
      if (h === 'dusur') uc.cozunurluk(koru.oran()); else if (h === 'birak') { agir = true; uc.bit(); uc = null; ust.style.visibility = 'hidden'; if (e) e.classList.remove('uc'); console.info('3B bu cihazda yavaş: 2B görünüm sürüyor'); c2.kare(A, ek); return; }
      try { uc.kare(A, ek); } catch (x) { console.error('3B çizim durdu', x); uc.bit(); uc = null; return; }
      if (!e) return; e.classList.add('uc'); if (ek.ucan) { e.style.opacity = '0'; return; }   const id = A.sahipId; if (id !== gorAd) { gorAd = id; e.innerHTML = ''; if (id) { const i = document.createElement('i'); i.style.background = o.renk[A.oyn.find((p) => p.id === id)?.ev ? 0 : 1]; e.append(i, o.ad(id)); } }
      const n = gorAd && uc.ekranYeri(gorAd); if (!n || n.x < 0 || n.x > ust.clientWidth || n.y < 30) { e.style.opacity = '0'; return; } e.style.opacity = '1'; e.style.transform = `translate(${n.x.toFixed(1)}px, ${(n.y - 6).toFixed(1)}px) translate(-50%, -100%)`;
    },
    gorunum(y) { const r = c2.gorunum(y); gor = r; gorAd = null; if (uc) uc.kesim(); return r; },
    sahne(a, y) { sah = !!a; yak = !!(a && y); c2.sahne(a, y); if (uc) uc.sahne(sah, yak); },
    kesim() { const r = c2.kesim(); if (r && uc) uc.kesim(); return r; },
    odak(id) { od = id || null; c2.odak(id); if (uc) uc.odak(od); },
    durum: () => ({ ...c2.durum(), uc: uc ? uc.durum() : null }), uc: () => uc,
    bit() { bitti = true; c2.bit(); if (uc) uc.bit(); uc = null; ust.remove(); },
  };
}
