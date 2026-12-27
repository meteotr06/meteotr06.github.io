/* TELEFON: tam ekran ve yan tutus, "yan cevir" ekrani, titresim ve oyunun kendi hiz olcumu.
   Olcum hicbir yere gonderilmez, yalniz duraklatma ekraninda yazar. Ev agindan (http) acilinca tarayicinin vermedigi seyler: ekrani uyanik tutma, telefonu egerek ucma, servis iscisi; oyun hicbirini istemez.
   1.0: oynarken yukleme (yukle.js), goruntu kademesi (kalite.js) ve kayit dosyasi (kayit.js) buradan baglanir; her cizilen karenin sonunda (hizAdim) is alirlar.
   iPhone'da sayfaya tam ekran ve titresim yoktur: Safari'de Paylas > Ana Ekrana Ekle ile acilirsa adres cubugu gorunmez. Titresim sureleri oyun karari. */
import { bagla as yukleBagla } from "./yukle.js"; import { bagla as kaliteBagla } from "./kalite.js"; import { bagla as kayitBagla } from "./kayit.js";
export function telefonKur({ D, DOK, ara, sus }) {
  yukleBagla(D, DOK); kaliteBagla(D, DOK); kayitBagla(D);
  /* ---- arka plana gecince: ucus molaya alinir, ses susar. dunya.js bunu visibilitychange ile yapar; telefonda sekme dondurulurken yalniz bu iki olay gelebilir. Geri gelince mola ekrani durur, oyun kendiliginden baslamaz ---- */
  for (const o of ["pagehide", "freeze"]) (o === "freeze" ? document : window).addEventListener(o, () => { if (D.u && !D.u.kaza && !(D.G0 && D.G0.bitti) && !D.mola && D.molaAc) D.molaAc(); sus(); });
  const $ = (q) => document.querySelector(q), B = document.body, kok = document.documentElement, dokunur = ara.has("dokun") || (DOK && matchMedia("(pointer:coarse)").matches && !navigator.webdriver), oku = (a) => { try { return localStorage.getItem(a); } catch (e) { return null; } }, yaz = (a, d) => { try { localStorage.setItem(a, d); } catch (e) {} };
  /* ---- tam ekran: oyunu baslatan dokunusla acilir, telefon kendiliginden yan doner (Android). Geri hareketiyle cikilir ---- */
  const istek = kok.requestFullscreen || kok.webkitRequestFullscreen, tamMi = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  async function tamEkran() { if (!dokunur || !istek || tamMi()) return; try { await istek.call(kok, { navigationUI: "hide" }); await screen.orientation.lock("landscape"); } catch (e) { /* izin yok ya da desteklenmiyor: oyun normal pencerede surer */ } }
  document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest("#basla,#havada,#akinAc,#bogazAc,#gosteriAc,#atisAc,[data-eg],#molaDevam,#yeniden")) tamEkran(); }, true);
  /* ---- telefon dik: oyun durur, "yan cevir" yazar; isteyen dik oynar ---- */
  const dikM = matchMedia("(orientation: portrait)"); let dikOyna = ara.get("dik") === "1";
  function cevirBak() { const g = dokunur && dikM.matches && !dikOyna && B.classList.contains("ucus"); if (g === !!D.cevir) return; D.cevir = g; B.classList.toggle("cevir", g); if (g) sus(); }
  $("#cevirDik").addEventListener("click", () => { dikOyna = true; cevirBak(); });
  /* ---- titresim ---- */
  const TA = "canoyun_dunya_titre", tVar = DOK && typeof navigator.vibrate === "function"; let tAc = oku(TA) !== "kapali", tBos = 0, on = {}, fz = 0; const tYaz = () => { $("#molaTit").textContent = "Titreşim: " + (tAc ? "açık" : "kapalı"); }; tYaz(); $("#molaTit").style.display = tVar ? "" : "none";
  /* onem 1: suren kisa titresimi keser (vurulma ve carpma, top atesi surerken de hissedilsin) */ const titre = (onem, ...d) => { if (!tVar || !tAc) return; const t = performance.now(); if (t < tBos && !onem) return; tBos = t + d.reduce((a, b) => a + b, 0) + 30; try { navigator.vibrate(d); } catch (e) {} }; $("#molaTit").addEventListener("click", () => { tAc = !tAc; yaz(TA, tAc ? "acik" : "kapali"); tYaz(); titre(1, 60); });
  /* oyunun durumuna bakar: top 90 ms'de bir kisa vurus, vurulma ve carpma uzun, gelen fuze yaklastikca siklasir, sarsinti ve teker degmesi kisa */
  function titreAdim(u, sv, his, dt) {
    if (!u || !sv || !tVar) { on = {}; return; } const o = on, s = { can: sv.can.oy, mermi: sv.mermi.oy, yer: !!u.yerde, art: !!u.art, kaza: !!u.kaza }; on = s; if (o.can === undefined) return;
    if (s.kaza && !o.kaza) titre(1, 320); else if (s.can < o.can) titre(1, 70, 40, 110); else if (sv.gelen) { if ((fz -= dt) <= 0) { fz = Math.max(.22, Math.min(.8, sv.gelen.sn * .16)); titre(0, 45); } } else if (s.mermi < o.mermi) titre(0, 20); else if (s.yer && !o.yer) titre(1, Math.round(Math.min(180, 25 + 45 * (u.temasDik || 0)))); else if (s.art && !o.art) titre(0, 60); else if (his > .3 && !s.yer) titre(0, Math.round(8 + 16 * his));
  }
  /* ---- hiz olcumu: dakika dakika. Isinan telefon yavaslar: ilk ve son dakikanin farkindan gorulur ---- */
  const H = D.hiz = { dk: [], t: 0, n: 0, top: 0, kare: 0, en: 0, uzun: 0, atla: true };
  function hizAdim(sn, ucusta, oran) { if (oran !== undefined) { window.KALITE.olc(sn, ucusta, oran); window.KALITE.adim(); window.YUKLE.adim(sn); } if (!ucusta || document.hidden || sn > 5) { H.atla = true; return; } if (H.atla) { H.atla = false; return; } H.t += sn; H.n++; H.top += sn; H.kare++; if (sn > H.en) H.en = sn; if (sn > .1) H.uzun++; if (H.t >= 60) { H.dk.push([+(H.n / H.t).toFixed(1), +oran.toFixed(2)]); H.t = H.n = 0; } }
  const s1 = (x) => x.toFixed(2).replace(".", ",");
  function ozet(oran) { const L = H.dk, a = []; if (H.top > 3) a.push(`Kare hızı ${Math.round(H.kare / H.top)} · en uzun takılma ${s1(H.en)} saniye${H.uzun > 1 ? ` (${H.uzun} kez)` : ""}`); if (L.length > 1) a.push(`1. dakika ${Math.round(L[0][0])}, ${L.length}. dakika ${Math.round(L[L.length - 1][0])} kare`); a.push(`Yükleme ${s1((D.olcum.yukleme || 0) / 1000)} saniye · görüntü %${Math.round(oran * 100)}`); let g = ""; try { const c = D.R.getContext(), k = c.getExtension("WEBGL_debug_renderer_info"); g = k ? String(c.getParameter(k.UNMASKED_RENDERER_WEBGL)).replace(/^ANGLE \([^,]*, |\)$/g, "").replace(/ ?(\(0x| Direct3D|, ?OpenGL|, D3D).*$/, "").trim().slice(0, 40) : ""; } catch (e) {} if (g) a.push(g); return a; }
  const ozetYaz = (oran) => { const e = $("#molaHiz"); e.replaceChildren(...(DOK || ara.has("olc") ? ozet(oran) : []).map((x) => { const p = document.createElement("div"); p.textContent = x; return p; })); };
  return { tamEkran, titre, titreAdim, hizAdim, ozet, ozetYaz, cevirBak, tamMi };
}
