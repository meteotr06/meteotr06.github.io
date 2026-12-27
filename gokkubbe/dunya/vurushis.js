/* VURUS, DUSUS VE CARPMA TEK AN GIBI: isabetin islendigi karede govdedeki yaranin tam yerinde parlama, kivilcim, kopan sac; sonra ayni yerden duman. Uc ayri dusus, dort ayri carpma.
   Yarayi HASAR yazar (ucagin kendi ekseninde), burada yalniz gosterilir. Can, hasar ve savas dengesi degismez. Butun olculer OYUN KARARI. */
export function vurusKur(D, H) {
  const kis = (x, a, b) => x < a ? a : x > b ? b : x, r = (a, b) => a + Math.random() * (b - a), HS = typeof window !== "undefined" ? window.HASAR : null, o3 = [0, 0, 0], n3 = [0, 0, 0], v3 = [0, 0, 0], p3 = [0, 0, 0];
  const BEK = Array.from({ length: 12 }, () => ({ ac: false, kim: "", h: 0 })), YA = { oy: [], ra: [] }; for (const k in YA) for (let i = 0; i < 6; i++) YA[k].push({ ac: false, f: 0, t: 0, o: 0, g: 0, x: 0, y: 0, z: 0 });
  const K = { sahip: { oy: null, ra: null }, kuy: { oy: null, ra: null }, yS: { oy: 0, ra: 0 }, iz: { oy: { f: 0 }, ra: { f: 0 } }, son: null, ses: 0 };
  const ucak = (kim) => kim === "oy" ? D.u : D.sv && D.sv.ra, model = (kim) => kim === "oy" ? D.F16 : D.RF, grup = (kim) => kim === "oy" ? D.ucakG : D.RF && D.RF.grup && D.RF.grup.parent;
  /* ucagin cizildigi yerdeki bir nokta */
  function don(q, x, y, z, o) { const a = q.x, b = q.y, c = q.z, w = q.w, tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); o[0] = x + w * tx + b * tz - c * ty; o[1] = y + w * ty + c * tx - a * tz; o[2] = z + w * tz + a * ty - b * tx; return o; }
  const nokta = (G, x, y, z, o) => { don(G.quaternion, x, y, z, o); o[0] += G.position.x; o[1] += G.position.y; o[2] += G.position.z; return o; }, uzak = (p) => { const k = D.kam ? D.kam.position : null; return k ? Math.hypot(p[0] - k.x, p[1] - k.y, p[2] - k.z) : 0; };
  const YUK = .34;   /* parlama yaranin bu kadar ustunde: govdenin icinde kalmasin (m) */
  /* savasCiz icinden: isabet olayi. Yer, ayni karede ucak cizilecegi yere oturunca (kanca) bulunur */
  H.vurus = (o) => { for (const b of BEK) if (!b.ac) { b.ac = true; b.kim = o.kim; b.h = o.h || 5; return; } };
  H.savas = (o) => {
    if (o.tur === "kacti" && o.nasil !== "tuzak" && o.m < 400) kilPayi(o.m, "fuze"); else if (o.tur === "siyirdi" && o.m < 22) kilPayi(o.m, "mermi");
  };
  /* KIL PAYI: kafa kafaya gecisten ayri; kucuk, hizli, dikine */
  function kilPayi(m, ne) { const S = H.S; if (S.t - S.payT < 1.4) return; S.payT = S.t; const k = ne === "fuze" ? kis(1.1 - m / 500, .4, 1) : .55; H.darbe(.30 * k, 6.4, 0, (Math.random() < .5 ? -.5 : .5) * k, 0); const b = H.bilgi("kilPayi"); b.uz = m; b.ne = ne; H.olay("kilPayi", b); }
  function yaraEkle(kim, y, g) { const L = YA[kim], e = L[K.yS[kim]++ % 6]; e.ac = true; e.t = 0; e.g = g; e.o = 3 + 9 * g; e.x = y[0]; e.y = y[1] + YUK; e.z = y[2]; }
  function isabetler() {
    let nO = 0, nR = 0; for (const b of BEK) if (b.ac) b.kim === "oy" ? nO++ : nR++; if (!nO && !nR) return; let iO = 0, iR = 0;
    for (const b of BEK) { if (!b.ac) continue; b.ac = false; const w = ucak(b.kim), G = grup(b.kim); if (!w || !G) continue; D.efekt.sacK = DB[b.kim].ac ? 0 : 1; const Y = w.hp && w.hp.yara, n = b.kim === "oy" ? nO : nR, i = b.kim === "oy" ? iO++ : iR++, y = Y && Y.length ? Y[Math.max(0, Y.length - n + i)] : YOK, q = Math.min(1, b.h / 60);
      nokta(G, y[0], y[1] + YUK, y[2], o3); don(G.quaternion, y[0] * .45, .85, 0, n3); D.efekt.iz.vurus(o3[0], o3[1], o3[2], w.v, q, n3[0], n3[1], n3[2]); yaraEkle(b.kim, y, .25 + .75 * q); K.son = K.son || { p: [0, 0, 0], y: [0, 0, 0], kim: "" }; for (let k = 0; k < 3; k++) { K.son.p[k] = o3[k]; } nokta(G, y[0], y[1], y[2], K.son.y); K.son.kim = b.kim;
      if (b.kim === "oy") H.darbe(.24 + .2 * q, 5, (y[0] >= 0 ? -.45 : .45) * q, -.2 * q, 0); const e = H.bilgi("isabet"); e.kim = b.kim; e.g = q; e.uz = uzak(o3); H.olay("isabet", e); } D.efekt.sacK = 1; }
  const YOK = [0, .1, .5, .4];
  /* ---- DUSURME: bicimi HASAR secer ---- */
  const DB = { oy: { ac: false, w: null, b: "" }, ra: { ac: false, w: null, b: "" } };
  H.dusur = (o, w, bicim) => { if (HS && HS.dususBasla) bicim = HS.dususBasla(w, o.h > 30); const d = DB[o.kim] || DB.ra; d.ac = true; d.w = w; d.b = bicim; if (H.S) H.S.ag = .07; };
  function dusurGoster(kim, w, bicim) {
    const G = grup(kim), F = model(kim), T = HS && HS.DUSUS; if (!G) return; const e = D.efekt, Y = w.hp && w.hp.yara, y = Y && Y.length ? Y[Y.length - 1] : YOK, n0 = e.parca; nokta(G, y[0], y[1] + YUK, y[2], o3); p3[0] = o3[0]; p3[1] = o3[1]; p3[2] = o3[2]; const sc = T ? T[bicim].sac : 4; e.sacK = 0;   /* kopan parca sayisi tek yerden: DUSUS tablosu; ekranda ucan sac = tablo */
    e.iz.vurus(o3[0], o3[1], o3[2], w.v, 1, 0, 1, 0); yaraEkle(kim, y, 1);
    if (bicim === "yakit") { nokta(G, 0, 0, .8, o3); K.pp[0] = o3[0]; K.pp[1] = o3[1]; K.pp[2] = o3[2]; e.patla(K.pp, w.v, .95); } else if (bicim === "motor") { nokta(G, 0, .1, 4.4, o3); K.pp[0] = o3[0]; K.pp[1] = o3[1]; K.pp[2] = o3[2]; e.patla(K.pp, w.v, .30); } else { K.pp[0] = p3[0]; K.pp[1] = p3[1]; K.pp[2] = p3[2]; e.patla(K.pp, w.v, .5); }
    e.sacK = 1; for (let i = 0; i < sc; i++) { nokta(G, r(-2.4, 2.4), r(-.3, .8), r(-3, 5), o3); const h = bicim === "parca" ? 26 : 13; e.sac(o3[0], o3[1], o3[2], w.v[0] * .80 + r(-h, h), w.v[1] * .9 + r(-h * .3, h), w.v[2] * .80 + r(-h, h), r(.6, bicim === "parca" ? 1.9 : 1.2), 14, i % 3 ? 0 : 1, bicim === "parca" && i % 2 === 0 ? 1 : 0); }
    if (T && T[bicim].kuyruk) kuyrukKopar(kim, w, F, G); if (w.kopuk && !w.kopC) e.parca++; w.parcaN = e.parca - n0;
    H.darbe(.30, 3, 0, 0, 0); const b = H.bilgi("dusurme"); b.kim = kim; b.bicim = bicim; b.parca = w.parcaN; b.uz = uzak(p3); H.olay("dusurme", b);
  }
  K.pp = [0, 0, 0];
  /* ---- KOPAN KUYRUK: kendi donusuyle duser ---- */
  function kuyrukHazir(kim) { const F = model(kim); if (F && !F.kuyruk && !F.kuyYok) { if (F.govde && F.govde.kuyrukYap) F.govde.kuyrukYap(F); if (!F.kuyruk) F.kuyYok = true; } if (!F || !F.kuyruk || !D.sahne) return null; let k = F.kuyruk.his; if (!k) { k = F.kuyruk.his = { F, G: F.kuyruk.G, ac: false, v: [0, 0, 0], t: 0, w: 0, ek: F.kuyruk.G.position.clone(), q: F.kuyruk.G.quaternion.clone() }; D.sahne.add(k.G); } return k; }
  function kuyrukKopar(kim, w, F, G) { const k = kuyrukHazir(kim), e = D.efekt; e.parca++; if (!k) { nokta(G, 0, 1.6, 4.2, o3); e.sac(o3[0], o3[1], o3[2], w.v[0] * .85, w.v[1] + 9, w.v[2] * .85, 2.4, 14, 0, 1); e.parca--; const b = H.bilgi("parcaKoptu"); b.kim = kim; b.ne = "sac"; b.uz = uzak(o3); H.olay("parcaKoptu", b); return; } const m = F.kuyruk.merkez; nokta(G, m[0], m[1], m[2], o3); k.G.position.set(o3[0], o3[1], o3[2]); k.G.quaternion.copy(G.quaternion); don(G.quaternion, r(-6, 6), 14, 5, n3); for (let i = 0; i < 3; i++) k.v[i] = w.v[i] * .90 + n3[i]; k.ek.set(r(.5, 1), r(-.5, .5), r(-.6, .6)).normalize(); k.w = r(4, 6.5); k.t = 0; k.ac = true; k.G.visible = true; F.kirKuyruk(true); K.kuy[kim] = k; const b = H.bilgi("parcaKoptu"); b.kim = kim; b.ne = "kuyruk"; b.uz = uzak(o3); H.olay("parcaKoptu", b); }
  function kuyrukAdim(dt) { for (const kim in K.kuy) { const k = K.kuy[kim]; if (!k || !k.ac) continue; if (!k.G.visible) { k.ac = false; continue; } k.t += dt; const V = Math.hypot(k.v[0], k.v[1], k.v[2]), s = Math.exp(-dt * (.08 + V * .0021)); k.v[0] *= s; k.v[1] = k.v[1] * s - 9.8 * dt; k.v[2] *= s; const p = k.G.position; p.x += k.v[0] * dt; p.y += k.v[1] * dt; p.z += k.v[2] * dt; k.G.quaternion.multiply(k.q.setFromAxisAngle(k.ek, k.w * dt)); k.F.kuyruk.guncelle(); if (k.t < 4) D.efekt.iz.yolIzi(p.x, p.y, p.z, k.v, dt, 4, .30, k.t < 1.2 ? .8 : 0, D.efekt.RENK.IS, 2.2, .5);
      if (D.zemin && p.y < D.zemin(p.x, p.z)) { const su = D.suMu && D.suMu(p.x, p.z); p3[0] = p.x; p3[1] = D.zemin(p.x, p.z) + 1; p3[2] = p.z; for (let i = 0; i < 9; i++) (su ? D.efekt.iz.su : D.efekt.iz.toz)(p3); k.G.visible = false; k.ac = false; } } }
  /* ---- yaradan duman ve dusen ucagin izi ---- */
  function dumanlar(dt) {
    const e = D.efekt; for (const kim in YA) { const w = ucak(kim), G = grup(kim), L = YA[kim]; if (w !== K.sahip[kim]) { K.sahip[kim] = w; for (const y of L) y.ac = false; } if (!w || !G || w.kaza) continue; const olu = !!w.kontrolYok; let ys = 0; for (const y of L) if (y.ac) ys++; const yTaze = e.tavan < 1000 ? 2.8 : 1.8, yAra = (e.tavan < 1000 ? 7 : 3) * Math.max(1, ys * .7);
      for (const y of L) { if (!y.ac) continue; y.t += dt; if (y.t > y.o || olu && y.t > 2.5) { y.ac = false; continue; } if (y.t < .035) continue; const s = 1 - y.t / y.o; nokta(G, y.x, y.y, y.z, o3); e.iz.yolIzi(o3[0], o3[1], o3[2], w.v, dt, y.t < .8 ? yTaze : yAra, .16 + .34 * y.g * s, 0, y.t < 2 ? e.RENK.IS : e.RENK.GRI, 1.1 + 1.3 * y.g, .30 + .40 * y.g * s, .16, y); const aS = y.g > .55 ? .5 + 1.4 * y.g : .16; if (y.t < aS) e.iz.alev(o3[0], o3[1], o3[2], w.v, dt * .8, (.10 + .66 * y.g) * Math.min(1, 1.3 - y.t / aS)); }
      if (!olu || w.yerde) continue; const t = w.hp && w.hp.dT || 0, az = e.tavan < 1000 ? 1.7 : 1;
      if (w.dusme === "yakit") { nokta(G, 0, .3, 1.4, o3); e.iz.alev(o3[0], o3[1], o3[2], w.v, dt, 1.8); nokta(G, 0, .2, 3.6, o3); e.iz.alev(o3[0], o3[1], o3[2], w.v, dt, 1.5); e.iz.yolIzi(o3[0], o3[1], o3[2], w.v, dt, 2.4 * az, .95, .7, e.RENK.SIYAH, 5.6, .42, .05, K.iz[kim]); }
      else if (w.dusme === "motor") { nokta(G, 0, .05, 5, o3); e.iz.alev(o3[0], o3[1], o3[2], w.v, dt, .85 + .15 * Math.sin(t * 7)); e.iz.yolIzi(o3[0], o3[1], o3[2], w.v, dt, 2.4 * az, .72, .5, e.RENK.SIYAH, 7.0, .42, .05, K.iz[kim]); }
      else { nokta(G, 1.4 * (w.kopuk || 1), .1, 1.2, o3); e.iz.yolIzi(o3[0], o3[1], o3[2], w.v, dt, 2.4 * az, .55, t < 5 ? .6 : 0, e.RENK.GRI, 3.2, .55, .10, K.iz[kim]); if (t < 6) e.iz.alev(o3[0], o3[1], o3[2], w.v, dt, .6); } } }
  /* ---- CARPMA ---- */
  const ICI = { binaya: 1, minareye: 1, "köprüye": 1, gemiye: 1, "park etmiş uçağa": 1 }; let kr = null; const icinde = (x, y, z) => kr ? kr(x, y, z) : false;
  const bnC = (x, y, z) => D.bina.carp(x, y, z), smC = (x, y, z) => D.simge.carp(x, y, z);
  /* yuzu bul: gelinen yoldan geri cik, cevreye bak; n3 = duvardan disari, p3 = duvar yuzeyi */
  function yuzBul(p, v, pay) { const h = Math.hypot(v[0], v[2]) || 1, gx = v[0] / h, gz = v[2] / h, vy = v[1] / h; let x = p[0], y = p[1], z = p[2], i = 0; for (; i < 60 && icinde(x, y, z); i++) { x -= gx * .8; z -= gz * .8; y -= vy * .8; } if (i >= 60) return false; let a = 0, b = 0; for (let k = 0; k < 20; k++) { const q = k * .31416, c = Math.cos(q), s = Math.sin(q); if (icinde(x + c * 2.2, y, z + s * 2.2)) { a -= c; b -= s; } } const m = Math.hypot(a, b); if (m < .2) { a = -gx; b = -gz; } else { a /= m; b /= m; } n3[0] = a; n3[1] = 0; n3[2] = b; for (i = 0; i < 16 && !icinde(x, y, z); i++) { x -= a * .2; z -= b * .2; } p3[0] = x - a * (pay - .25); p3[1] = y; p3[2] = z - b * (pay - .25); return true; }
  let dolT = null; const dolu = (x, y, z) => { const tx = -n3[2] * 3.1, tz = n3[0] * 3.1; return dolT ? icinde(x + tx, y, z + tz) && icinde(x - tx, y, z - tz) : icinde(x, y, z); };
  function tur(p, nedir) { if (nedir === "denize" || nedir === "su") return "su"; if (ICI[nedir]) return "bina"; if (D.bina && D.bina.carp && D.bina.carp(p[0], p[1] + 1.5, p[2])) return "bina"; if (D.suMu && D.suMu(p[0], p[2]) && p[1] < 3) return "su"; if (D.pistte) { const s = D.pistte(p[0], p[2]); if (Math.abs(s.s) < 1349 && Math.abs(s.y) < 32) return "pist"; } return "toprak"; }
  H.carp = (p, v, nedir, g = 1.1) => {
    if (!D.efekt || !D.efekt.carpma) return ""; const e = D.efekt, I = D.izler, t = tur(p, nedir), x = p[0], z = p[2], h = Math.hypot(v[0], v[2]) || 1, gx = v[0] / h, gz = v[2] / h, yer = D.zemin ? D.zemin(x, z) : 0, gi = Math.min(1, h / 200); K.pp[0] = x; K.pp[2] = z; K.pp[1] = t === "su" ? .2 : t === "bina" ? p[1] : yer + .3;
    if (t === "bina") { let duv = false; if (nedir === "binaya" || !ICI[nedir]) { kr = D.bina && D.bina.carp(x, p[1], z) ? bnC : D.simge && D.simge.carp(x, p[1], z) ? smC : null; if (kr) { dolT = kr === bnC; duv = yuzBul(p, v, dolT ? 3 : 0); if (duv) { K.pp[0] = p3[0]; K.pp[1] = p3[1]; K.pp[2] = p3[2]; } } } e.carpma(K.pp, v, "bina", g, duv ? [n3[0], n3[2]] : null); if (duv && I && I.yerIz) I.yerIz(2, p3[0], p3[1], p3[2], n3[0], n3[2], 11 * g, 12 * g, null, dolu); kr = null; }
    else { e.carpma(K.pp, v, t, g, null); if (I && I.yerIz) { if (t === "su") I.yerIz(3, x + gx * 6, .2, z + gz * 6, gx, gz, 38 * g, 44 * g, null, null); else if (t === "pist") I.yerIz(1, x + gx * 20 * gi, yer, z + gz * 20 * gi, gx, gz, 9 * g, (18 + 26 * gi) * g, D.zemin, null); else I.yerIz(0, x + gx * 7 * gi, yer, z + gz * 7 * gi, gx, gz, 22 * g, (22 + 12 * gi) * g, D.zemin, null); } }
    H.darbe(kis(140 / Math.max(60, uzak(K.pp)), .05, .45), 2.4, 0, 0, 0); const b = H.bilgi("carpma"); b.ne = t; b.uz = uzak(K.pp); b.g = g; H.olay("carpma", b); return t;
  };
  H.durum = K; let son = null;
  H.kanca = (dt) => { const e = D.efekt; if (!e || !e.iz.vurus) return; e.kendi = true; if (!e.zemin && D.zemin) { e.zemin = D.zemin; e.suMu = D.suMu; } for (const kim in YA) { const F = model(kim); if (F && !F.kuyYok && !(F.kuyruk && F.kuyruk.his)) kuyrukHazir(kim); } if (D.u !== son) { son = D.u; for (const b of BEK) b.ac = false; DB.oy.ac = DB.ra.ac = false; for (const k in K.kuy) if (K.kuy[k]) { K.kuy[k].G.visible = false; K.kuy[k].ac = false; } } if (D.u && D.sv) { isabetler(); for (const k in DB) { const d = DB[k]; if (!d.ac) continue; d.ac = false; if (d.w === ucak(k)) dusurGoster(k, d.w, d.b); } if (dt > 0) { kuyrukAdim(dt * e.hiz); dumanlar(dt); } } for (const f of H.gorsel) f(dt); };
  /* efekt her oyun acilisinda bir kez kurulur; kanca ona takilir */
  H.tak = () => { if (D.efekt) D.efekt.kanca = H.kanca; return H; }; return H.tak();
}
