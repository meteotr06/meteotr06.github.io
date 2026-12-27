/* TAKIMIN CIZIMI (79): ek pilotlarin govdesi, alevi, kanat izi, dumani; telsiz satiri; 1/2/3 emirleri. Kurallar takim.js'te, burada yalniz goruntu ve tus var.
   Deneme anahtari: adreste ?takim=1. Anahtar yoksa hicbir sey yapmaz. */
import { f16Kur } from "./ucak.js";
const AC = new URLSearchParams(location.search).get("takim") === "1";
export function takimGorKur(o) {
  const { THREE, sahne, efekt, izKur, az } = o, G = [], bekle = [];
  async function govde(i, dost) { if (bekle[i]) return; bekle[i] = true; const F = await f16Kur({ az, boya: dost ? "boya" : "boya_r", sade: true }); if (window.YUKLE) await window.YUKLE.hazirla(F.grup); F.grup.traverse((n) => { n.castShadow = n.receiveShadow = false; }); F.guncelle({ kp: 0, t0: 0, t1: 0, t2: 0, lule: 0 }); const g = new THREE.Group(), al = efekt.alevKur(); al.position.z = 6.24; al.frustumCulled = false; g.add(F.grup, al); g.visible = false; sahne.add(g); G[i] = { g, F, al, dost }; }
  const eski = [];
  /* arkadasin ustunde adi (ona ates edilmesin) ve telefonda tek emir dugmesi: dokundukca siradaki emir */
  const adlar = [0, 1].map((i) => { const e = document.createElement("div"); e.id = i ? "dostAd2" : "dostAd"; e.className = "dostAd"; e.hidden = true; document.body.append(e); return e; }); const EMIR = [["koru", "Beni koru"], ["saldir", "Saldır"], ["don", "Yanıma gel"]], dug = document.createElement("button"); dug.id = "ekipTus"; dug.className = "dok"; dug.hidden = true; dug.textContent = "Ekip"; document.body.append(dug); let sonSv = null; dug.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); if (!sonSv || !sonSv.takim) return; const i = EMIR.findIndex((x) => x[0] === sonSv.takim.emir); for (let k = 1; k < 3; k++) if (window.TAKIM.emirVer(sonSv, EMIR[(i + k) % 3][0])) break; });
  return {
    acik: AC, G,
    kur(sv, a) { const T = window.TAKIM; if (!(AC || a.ekip) || !T) return; T.kur(sv, { dost: az ? 1 : 2, dusman: az ? 1 : 2,   /* bilgisayarda 3'e 3, telefonda 2'ye 2 */ tohum: a.tohum, duzey: sv.duzey }); sv.takim.P.forEach((p, i) => govde(i, p.taraf === "dost")); },
    adim(sv, dt, zemin, su) { if (sv.takim) window.TAKIM.adim(sv, dt, zemin, su); },
    emir(sv, kod) { const e = { Digit1: "saldir", Digit2: "koru", Digit3: "don", Numpad1: "saldir", Numpad2: "koru", Numpad3: "don" }[kod]; return !!(e && sv && sv.takim && window.TAKIM.emirVer(sv, e)); },
    /* her karede: konum, donus, alev, duman; donen: ekranda gosterilecek telsiz sozu */
    ciz(sv, dt, ileriSar, pr, goster) { sonSv = sv;
      const K = sv && sv.takim; for (let i = 0; i < G.length; i++) { const x = G[i], p = K && K.P[i]; if (!x) continue; x.g.visible = !!(p && !p.u.kaza); if (!x.g.visible) { eski[i] = null; continue; } const u = p.u; ileriSar(x.g.quaternion, u, eski[i], x.g); eski[i] = u.q.slice(); x.al.visible = !!u.art; x.al.material.uniforms.guc.value = .9; if (p.can <= 0) efekt.iz.yangin(x.g.position.toArray(), u.v, dt); }
      if (!K) return null; const d0 = window.TAKIM.dostlar(sv)[0], ds = window.TAKIM.dostlar(sv); adlar.forEach((ad, i) => { const p = ds[i], e0 = p && goster ? pr(p.poz) : null, gor = !!(e0 && e0.on && Math.abs(e0.nx) < .96 && Math.abs(e0.ny) < .9); ad.hidden = !gor; if (gor) { if (ad.textContent !== p.ad) ad.textContent = p.ad; ad.style.transform = `translate(${e0.x.toFixed(1)}px,${(e0.y - 26).toFixed(1)}px) translate(-50%,-100%)`; } }); dug.hidden = !d0 || !goster; if (d0) { const y = EMIR.find((x) => x[0] === K.emir)[1]; if (dug.textContent !== y) dug.textContent = y; } for (const e of K.olay.splice(0)) if (e.tur === "dustu") efekt.patla(e.poz, e.p.v, .7); else if (e.tur === "yereDustu") efekt.patla([e.poz[0], e.poz[1] + 5, e.poz[2]], [0, 12, 0], .9, true);
      const s = K.telsiz.length > (K.okunan || 0) ? K.telsiz[K.telsiz.length - 1] : null; K.okunan = K.telsiz.length; if (!K.ipucu) { K.ipucu = 1; return (d0 && az ? ds.map((p) => p.ad).join(" ve ") + " yanında. " : "") + (az ? "Emir düğmesi sağ üstte" : "1 saldır, 2 beni koru, 3 yanıma gel"); } if (s && K.zaman < 4 && s.on < 3) return null; return s ? (s.kim ? s.kim + ": " : "") + s.yazi : null;
    },
    gizle() { for (const ad of adlar) ad.hidden = true; dug.hidden = true; sonSv = null; for (const x of G) if (x) x.g.visible = false; }
  };
}
