/* HAREKETIN HISSI: kamera yeri belirlendikten SONRA eklenen kucuk paylar (uzaklik, gorus acisi, gecikme, dusuk siklikta titresim), hareket puani, ses duvari ve alcak gecis.
   Kural: ucusa, kumandaya ve nisana dokunmaz. Kameranin baktigi yon en cok 0,5 derece oynar; yer degisimi yalniz kameranin kendi eksenlerindedir. HIS.sarsinti(0) butun eki tam sifir yapar.
   Kare basi tek cagri: HIS.adim(dt). Butun olculer OYUN KARARI. Cizim yok: node ile sinanir (olcum/2/kamera.mjs). */
export function hisKur(D) {
  const kis = (x, a, b) => x < a ? a : x > b ? b : x, yum = (t) => { t = kis(t, 0, 1); return t * t * (3 - 2 * t); }, R = 57.29578, AD = "canoyun_dunya_his";
  const A = { sar: 1, agir: 1 }; try { const k = JSON.parse(localStorage.getItem(AD) || "{}"); if (isFinite(k.sar)) A.sar = kis(+k.sar, 0, 1); if (k.agir === 0) A.agir = 0; } catch (e) { /* kayit yoksa tam */ }
  const sakla = () => { try { localStorage.setItem(AD, JSON.stringify(A)); } catch (e) { /* olsun */ } };
  /* yay: yumusak, tasmayan izleme (ikinci derece) */
  const yay = () => ({ x: 0, v: 0 }), it = (y, h, w, dt) => { const n = Math.max(1, Math.ceil(dt / .012)), k = dt / n; for (let i = 0; i < n; i++) { y.v += (w * w * (h - y.x) - 2 * w * y.v) * k; y.x += y.v * k; } return y.x; };
  const S = { u: null, t: 0, uz: yay(), yn: yay(), dk: yay(), ac: yay(), har: 0, harV: false, mach: 0, koni: 0, koniT: 0, sar: 0, sarF: 0, darbe: 0, dx: 0, dy: 0, dz: 0, ag: 0, m0: 1e9, m1: 1e9, gecT: -9, payT: -9, alT: -9, bulT: 0, bul: 0, serp: 0, ek: { x: 0, y: 0, z: 0, aci: 0, zoom: 1, rx: 0, ry: 0 } };
  const D1 = [], BIL = {}, stl = { v: null, z: 0, okur: false, iz: null };
  const H = {
    surum: 1, A, S,
    /* 0..1; kaydedilir. Agirlasma: dusurme anindaki 70 ms */
    sarsinti(x) { if (x !== undefined) { A.sar = kis(+x || 0, 0, 1); sakla(); } return A.sar; }, agirlasma(x) { if (x !== undefined) { A.agir = x ? 1 : 0; sakla(); } return !!A.agir; },
    dinle(f) { D1.push(f); return H; },
    /* olay duyurusu: ses ve ekran burayi dinler. Turler: isabet, dusurme, carpma, parcaKoptu, kafaGecis, kilPayi, sesDuvari, alcakGecis, stil. bilgi nesnesi yeniden kullanilir: saklanacaksa kopyalanir */
    olay(tur, bilgi) { for (const f of D1) try { f(tur, bilgi); } catch (e) { /* dinleyenin hatasi oyunu durdurmaz */ } if (D.ses && typeof D.ses.olay === "function") try { D.ses.olay(tur, bilgi); } catch (e) { /* olsun */ } },
    bilgi(tur) { return BIL[tur] || (BIL[tur] = {}); },
    stil() { stl.okur = true; const v = stl.v; stl.v = null; return v; },
    /* kisa darbe: a derece titresim, f siklik (Hz), x/y/z metre itme */
    darbe(a, f, x = 0, y = 0, z = 0) { if (a > S.sar) { S.sar = a; S.sarF = f; } S.dx += x; S.dy += y; S.dz += z; },
    adim, gorsel: [], onceki: [], ek: S.ek
  };
  /* DUSUS KAMERASI: kendi ucagin vurulup duserken kamera govdeyle birlikte takla atmaz; agir agir arkaya gecer, ufku duz tutar, ucagi ortada izler. Goz rahatligi icindir, sarsinti ayarindan bagimsizdir; yere carpinca ya da parasutte oyunun kendi kamerasi devam eder */
  const DK = { ac: false, t: 0, T: 1, x: 0, z: 1, m: 17, el: .2, q: [0, 0, 0, 1], o: [0, 0, 0] };
  function dususKam(u, kam, dt) {
    const G = D.ucakG, P = kam.position, Q = kam.quaternion; if (!G) return; const p = G.position; let i, H = Math.hypot(u.v[0], u.v[2]);
    if (!DK.ac) { DK.ac = true; DK.t = 0; DK.o[0] = P.x - p.x; DK.o[1] = P.y - p.y; DK.o[2] = P.z - p.z; DK.q[0] = Q.x; DK.q[1] = Q.y; DK.q[2] = Q.z; DK.q[3] = Q.w; const h = Math.hypot(DK.o[0], DK.o[2]); if (h > 3) { DK.x = -DK.o[0] / h; DK.z = -DK.o[2] / h; } else { DK.x = u.v[0] / (H || 1); DK.z = u.v[2] / (H || 1); } DK.m = Math.hypot(DK.o[0], DK.o[1], DK.o[2]) || 17; DK.el = kis(Math.asin(kis(DK.o[1] / DK.m, -1, 1)), .05, .8); DK.T = 0; }
    DK.t += dt; if (H > 25) { const a = Math.atan2(DK.x, DK.z), f = Math.atan2(u.v[0], u.v[2]) - a, y = a + kis(Math.atan2(Math.sin(f), Math.cos(f)) * .8, -.35, .35) * dt; DK.x = Math.sin(y); DK.z = Math.cos(y); }
    const V = Math.hypot(H, u.v[1]) || 1, k = 1 - Math.exp(-dt * .9); DK.m += (27 - DK.m) * k; DK.el += (kis(.24 - u.v[1] / V * .30, .2, .55) - DK.el) * k; const c = Math.cos(DK.el) * DK.m, x = -DK.x * c, y = Math.sin(DK.el) * DK.m, z = -DK.z * c;
    /* gecis: vurulma anindaki yerden ve bakistan; donus cok ise daha uzun surer */ let e = DK.T ? yum(DK.t / DK.T) : 0; P.set(p.x + DK.o[0] + (x - DK.o[0]) * e, p.y + DK.o[1] + (y - DK.o[1]) * e, p.z + DK.o[2] + (z - DK.o[2]) * e); if (D.zemin) { const yr = D.zemin(P.x, P.z) + 2; if (P.y < yr) P.y = yr; } kam.up.set(0, 1, 0); kam.lookAt(p);
    const q = DK.q; i = q[0] * Q.x + q[1] * Q.y + q[2] * Q.z + q[3] * Q.w; const s = i < 0 ? -1 : 1, ac = Math.acos(Math.min(1, Math.abs(i))); if (!DK.T) { DK.T = kis(2 * ac * R / 42, .9, 4.2); } if (e < 1) { const sn = Math.sin(ac), a = sn > .02 ? Math.sin((1 - e) * ac) / sn : 1 - e, b = (sn > .02 ? Math.sin(e * ac) / sn : e) * s; Q.set(q[0] * a + Q.x * b, q[1] * a + Q.y * b, q[2] * a + Q.z * b, q[3] * a + Q.w * b).normalize(); }
  }
  function sifir() { S.uz.x = S.uz.v = S.yn.x = S.yn.v = S.dk.x = S.dk.v = S.ac.x = S.ac.v = S.har = S.koni = S.sar = S.dx = S.dy = S.dz = S.ag = S.serp = 0; S.koniT = 0; S.harV = false; S.m0 = S.m1 = 1e9; S.mach = 0; stl.iz = null; stl.v = null; }
  function zoomYap(kam, z) { if (Math.abs((kam.zoom || 1) - z) > 1e-5 || (z === 1 && kam.zoom !== 1)) { kam.zoom = z; kam.updateProjectionMatrix(); } }
  function adim(dt) {
    const u = D.u, kam = D.kam, sv = D.sv, E = S.ek; if (!kam) return; E.x = E.y = E.z = E.aci = E.rx = E.ry = 0; E.zoom = 1; if (!u) { zoomYap(kam, 1); if (D.efekt) D.efekt.hiz = 1; S.u = null; return; } if (u !== S.u) { S.u = u; sifir(); } if (!(dt > 0)) dt = 0; dt = Math.min(dt, .25); S.t += dt;
    for (const f of H.onceki) f(dt);
    const V = Math.hypot(u.v[0], u.v[1], u.v[2]), saglam = !u.kaza && (!sv || sv.can.oy > 0), havada = saglam && !u.yerde, nz = havada && isFinite(u.nz) ? u.nz : 1, disi = !D.kamTur || D.kamTur() === 0;
    /* YUK: cekis ve yatis arttikca ucak one kacar, kamera gerilir */
    const yat = havada ? Math.min(1, Math.abs(Math.atan2(u.q ? egim(u) : 0, 1)) * .8) : 0, yk = havada ? kis((nz - 1.4) / 7, -.25, 1) : 0, L = kis(yk * .85 + yat * .15 * kis(nz / 3, 0, 1), -.25, 1);
    /* HIZLI HAREKET (Q): uzaklik 0,3 sn'de acilir, bitince 1,3 sn'de yumusak kapanir */
    const har = !!(D.KD && D.KD.har) && saglam; S.har = kis(S.har + dt * (har ? 1 / .3 : -1 / 1.3), 0, 1); const hk = yum(S.har);
    /* SES DUVARI */
    const m = u.mach || 0; if (havada && S.mach > .5 && (S.mach < 1) !== (m < 1) && Math.abs(m - S.mach) < .1 && S.t - S.koniT > 4) { S.koniT = S.t; S.koni = kis(1.25 - u.poz[1] / 9000, .45, 1); H.darbe(.28, 4.2, 0, .12, 1.0); const b = H.bilgi("sesDuvari"); b.arti = m >= 1; b.uz = 0; H.olay("sesDuvari", b); } S.mach = m; S.koni = Math.max(0, S.koni - dt / 1.15);
    /* KAFA KAFAYA GECIS: iki ucak karsilikli, en yakin an. Yana tek agir itme + kisa titresim */
    if (sv && sv.ra && havada && sv.can.ra > 0 && !sv.ra.kaza) { const p = sv.ra.poz, w = sv.ra.v, dx = p[0] - u.poz[0], dy = p[1] - u.poz[1], dz = p[2] - u.poz[2], uz = Math.hypot(dx, dy, dz), g = Math.hypot(w[0] - u.v[0], w[1] - u.v[1], w[2] - u.v[2]); if (S.m0 < 150 && uz > S.m0 && S.m1 >= S.m0 && g > 260 && S.t - S.gecT > 3) { S.gecT = S.t; const k = kis(1.15 - S.m0 / 170, .25, 1); KQ[0] = dx; KQ[1] = dy; KQ[2] = dz; const yan = yanda(u, KQ) >= 0 ? 1 : -1; H.darbe(.42 * k, 2.6, -.75 * k * yan, 0, .5 * k); const b = H.bilgi("kafaGecis"); b.uz = S.m0; b.hiz = g; b.yan = yan; H.olay("kafaGecis", b); } S.m1 = S.m0; S.m0 = uz; } else S.m0 = S.m1 = 1e9;
    /* HAREKET PUANI */
    stilAdim(u, sv, dt, havada);
    /* agirlasma: yalniz goruntu akisi yavaslar, ucus hesabi degil */
    S.ag = Math.max(0, S.ag - dt); const agK = S.ag > 0 && A.agir ? 1 : 0; if (D.efekt) D.efekt.hiz = agK ? .2 : 1;
    /* ---- kameraya uygula ---- */
    const guc = A.sar * (D.basH === undefined ? 1 : D.basH ? 1 : 0), sr = D.sars || 0; S.sar *= Math.exp(-dt * 4.2); if (S.sar < .004) S.sar = 0; const sonum = Math.exp(-dt * 5.5); S.dx *= sonum; S.dy *= sonum; S.dz *= sonum; if (Math.abs(S.dx) + Math.abs(S.dy) + Math.abs(S.dz) < 1e-3) S.dx = S.dy = S.dz = 0;
    it(S.uz, 2.4 * L + S.dz * 1.6, 5.2, dt); it(S.yn, kis(-(havada ? u.p || 0 : 0) * .30, -.8, .8) + S.dx * 1.6, 4.4, dt); it(S.dk, -.42 * L + S.dy * 1.6, 5.2, dt); it(S.ac, 2.6 * Math.max(0, L) + 1.7 * hk + (S.koni > 0 ? 1.2 * S.koni : 0), 4, dt);
    if (u.kontrolYok && !u.kaza && !u.yerde && disi && !D.AL_ac && !D.E) dususKam(u, kam, dt); else DK.ac = false;
    if (!(guc > 0)) { zoomYap(kam, 1); return; }
    /* titresim: iki yavas dalganin toplami; her karede rastgele sicrama yok */
    const yuk5 = havada ? kis((nz - 5.2) / 4, 0, 1) * .10 : 0, a = Math.min(.5, .20 * sr + S.sar + yuk5) * guc * (disi ? 1 : .6), f = 6.28318 * (S.sar > .2 * sr ? S.sarF || 3 : 4.6), t = S.t; if (a > 1e-4) { E.rx = a * .7071 * (.62 * Math.sin(t * f) + .38 * Math.sin(t * f * .61 + 1.3)) / R; E.ry = a * .7071 * (.62 * Math.sin(t * f * .83 + 2.1) + .38 * Math.sin(t * f * .47 + .4)) / R; }
    if (disi && saglam && !D.AL_ac) { E.x = S.yn.x * guc; E.y = S.dk.x * guc; E.z = (Math.max(-.8, S.uz.x) + 2.3 * hk) * guc; E.aci = S.ac.x * guc; const y0 = kam.fov / 2 / R; E.zoom = Math.tan(y0) / Math.tan(y0 + E.aci / 2 / R) * (agK ? 1 + .022 * guc : 1); kam.translateX(E.x); kam.translateY(E.y); kam.translateZ(E.z); if (D.zemin) { const y = D.zemin(kam.position.x, kam.position.z) + 2; if (kam.position.y < y) kam.position.y = y; } }
    zoomYap(kam, E.zoom); if (E.rx) kam.rotateX(E.rx); if (E.ry) kam.rotateY(E.ry);
  }
  const KQ = [0, 0, 0];
  function don(q, x, y, z, o) { const a = q[0], b = q[1], c = q[2], w = q[3], tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); o[0] = x + w * tx + b * tz - c * ty; o[1] = y + w * ty + c * tx - a * tz; o[2] = z + w * tz + a * ty - b * tx; return o; }
  const YD = [0, 0, 0], yanda = (u, d) => { don(u.q, 1, 0, 0, YD); return YD[0] * d[0] + YD[1] * d[1] + YD[2] * d[2]; }, egim = (u) => { don(u.q, 1, 0, 0, YD); const y = Math.min(1, Math.abs(YD[1])); return y / Math.sqrt(Math.max(1e-4, 1 - y * y)); };
  function stilAdim(u, sv, dt, havada) {
    const G = typeof window !== "undefined" && window.GOSTERI && window.GOSTERI.serbest; if (!G) return; if (!havada || D.E || D.BZ && D.BZ.tur === "gosteri" || D.AL_ac) { stl.iz = null; return; } stl.iz = stl.iz || G.yeni();
    const c = G.adim(stl.iz, u, dt, D.zemin ? Math.max(0, D.zemin(u.poz[0], u.poz[2])) : 0); if (c) { stl.v = { k: c.k, ad: c.ad, puan: c.puan }; stl.z = S.t; const b = H.bilgi("stil"); b.k = c.k; b.ad = c.ad; b.puan = c.puan; b.sayi = (b.sayi || 0) + 1; H.olay("stil", b); }
    /* kimse stil() okumuyorsa yazi oyunun kendi satirina bir kez yazilir */
    if (stl.v && !stl.okur && S.t - stl.z > .25 && D.G0) { const g = D.G0; if (!(g.not && g.t < g.not[1])) { g.not = [stl.v.ad + " · " + stl.v.puan + "/10", g.t + 2.2]; stl.v = null; } else if (S.t - stl.z > 4) stl.v = null; }
  }
  /* ALCAK GECIS: ucak yerine oturduktan sonra (efekt.kanca) */
  H.gorsel.push((dt) => { const u = D.u, e = D.efekt; if (D.izler && D.izler.koni && D.ucakG) D.izler.koni.ayar(D.ucakG, u && !u.kaza && (!D.kamTur || D.kamTur() !== 1) ? yum(S.koni * 1.6) : 0); if (D.izler && D.izler.buharK && D.ucakG) { const hed = u && !u.kaza && !u.yerde && !(window.KALITE && window.KALITE.kademe() === "hafif") ? kis((Math.abs(u.nz) - 4.2) / 3.6, 0, 1) * kis(1.2 - u.poz[1] / 5200, 0, 1) : 0; S.bh = (S.bh || 0) + (hed - (S.bh || 0)) * Math.min(1, (dt > 0 ? dt : 0) * (hed > (S.bh || 0) ? 6 : 3)); D.izler.buharK.ayar(D.ucakG, D.kamTur && D.kamTur() === 1 ? S.bh * .5 : S.bh); } if (!u || !e || !e.iz || !e.iz.serpinti || u.kaza || u.yerde || !(dt > 0)) return; const V = Math.hypot(u.v[0], u.v[1], u.v[2]); if (V < 110) return;
    const x = u.poz[0], y = u.poz[1], z = u.poz[2], yer = D.zemin ? D.zemin(x, z) : 0, h = y - yer; let q = 0, ne = ""; if (h < 34 && D.suMu && D.suMu(x, z)) { q = kis((34 - h) / 24, 0, 1) * kis((V - 110) / 110, .2, 1); e.iz.serpinti(x, yer, z, u.v, q, dt); ne = "su"; }
    else if (D.bulut && D.bulut.icinde && y > 700) { if ((S.bulT -= dt) <= 0) { S.bulT = .2; const i = D.bulut.icinde(x, y, z); S.bul = i < .25 && (D.bulut.icinde(x, y - 28, z) > .15 || i > .02) ? 1 : 0; } if (S.bul) { q = .6; e.koy(x - u.v[0] * dt * Math.random() + (Math.random() - .5) * 9, y - 4, z - u.v[2] * dt * Math.random(), u.v[0] * .25, 3, u.v[2] * .25, 1.6, 9, 1.3, .30, e.RENK.BEYAZ, 1.6, 0); ne = "bulut"; } }
    if (q > .35 && S.t - S.alT > 3) { const b = H.bilgi("alcakGecis"); b.yer = ne; b.guc = q; b.uz = 0; H.olay("alcakGecis", b); } if (q > .35) S.alT = S.t; });
  if (typeof window !== "undefined") window.HIS = H; return H;
}
