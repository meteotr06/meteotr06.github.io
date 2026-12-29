

(() => {
  "use strict";
  const C = window.C, k = C.kacis, M = () => window.CB.M;
  const skorTur = (a, b) => (a > b ? "G" : a === b ? "B" : "M"), TUR = { G: "galibiyet", B: "beraberlik", M: "mağlubiyet" };
  const tarih = (h, s) => { const d = M().macTarihi(h); return d && !Number.isNaN(d.getTime()) ? d.toLocaleDateString("tr-TR", s) : ""; };
   
  C.takimMaclari = (ki) => { const m = M(), S = m.S; return m.FIK.map((L, i) => { const h = i + 1, f = L.find(([a, b]) => a === ki || b === ki); if (!f) return null; const ic = f[0] === ki, rk = ic ? f[1] : f[0], r = ((S.sonuclar || {})[h] || []).find((x) => x.ev === f[0] && x.dep === f[1]); return { h, ic, rk, skor: r ? (ic ? [r.eg, r.dg] : [r.dg, r.eg]) : null }; }).filter(Boolean); };
   
  C.kupaMaclari = (ki) => { const m = M(), g = m.kupaGorunum && m.kupaGorunum(); return g ? g.turlar.map((T, i) => { const f = T.maclar.find((x) => x.ev === ki || x.dep === ki); if (!f) return null; const ic = f.ev === ki, s = f.s, a = s && s.evGol + (s.uzatma ? s.uzatma.ev : 0), b = s && s.depGol + (s.uzatma ? s.uzatma.dep : 0); return { h: m.HAFTA_SAYI + i + 1, ic, rk: ic ? f.dep : f.ev, kupa: T.ad, skor: s ? (ic ? [a, b] : [b, a]) : null, tur: s ? (f.gecen === ki ? "G" : "M") : "" }; }).filter(Boolean) : []; };
  const macSatir = (x, sen) => { const K = M().K, t = x.skor ? x.tur || skorTur(...x.skor) : ""; return `<div class="pn-mac${x.simdi ? " simdi" : ""}"><span class="pn-tarih">${tarih(x.h, { day: "numeric", month: "short" })}</span><img src="${C.arma(sen ? 0 : x.rk)}" alt=""><span class="pn-ad">${sen ? sen : k(K[x.rk].ad)}${x.kupa ? `<small>Kupa · ${k(C.kucuk(x.kupa))}</small>` : ""}</span><span class="pn-yer">${x.ic ? "iç saha" : "dış saha"}</span>${x.skor ? `<b class="pn-skor ${t}" aria-label="${x.skor[0]}–${x.skor[1]}, ${TUR[t]}">${x.skor[0]}–${x.skor[1]}</b>` : `<span class="pn-skor yok">${x.kupa ? "kupa" : `${x.h}. hafta`}</span>`}</div>`; };
  const nokta = (f) => f.map((r) => `<span class="cip ${r}" title="${TUR[r]}">${r}</span>`).join("");

   
  C.takimAc = (ki) => {
    const m = M(), K = m.K, t = K[ki], S = m.S, r = S.tablo[ki], biz = ki === S.biz, basladi = m.K.some((_, i) => S.tablo[i].o > 0); if (!t) return null;
    const xi = biz ? m.bizXI() : m.aiXI(ki), guc = m.guc(xi, m.anlikHam), st = biz ? C.stilBak().ad : ((m.stil.STILLER[m.stil.rakip(ki).kod] || {}).ad || "Dengeli oyun"), stK = biz ? "" : ((m.stil.STILLER[m.stil.rakip(ki).kod] || {}).kisa || ""), diz = biz ? S.takt.diz : (xi[0] || {}).diz;
    const ilk = new Set(xi.filter((s) => s.p).map((s) => s.p.id)), SIRA = Object.keys(C.MEVKI);
    const kadro = t.kadro.slice().sort((a, b) => ilk.has(b.id) - ilk.has(a.id) || SIRA.indexOf(a.mevki) - SIRA.indexOf(b.mevki) || b.reyting - a.reyting);
    const ara = biz ? [] : C.takimMaclari(S.biz).filter((x) => x.rk === ki), ml = C.takimMaclari(ki), son = ml.filter((x) => x.skor).slice(-5).reverse();
    const satir = (p) => { const d = m.durum(p), o = m.sezonPuani(p.id); return `<button type="button" class="satir dokunur tk-oy${ilk.has(p.id) ? "" : " ydk"}" data-oy="${p.id}">${C.yuzNo(p, C.kimlikHtml(C.numaraAl(p) || "", C.forma(ki, p.mevki === "KL" ? "kl" : "ev")), C.numaraAl(p))}<span class="satir-orta"><span class="satir-ad">${k(p.ad)}</span><span class="satir-alt e13">${k(C.MEVKI[p.mevki])} · ${p.yas} yaş${m.kurguMu && m.kurguMu(p) ? " · kurgu oyuncu" : ""}${d.sakat > 0 ? ` · <span class="uyari-yazi">${C.yokYazi(d)}</span>` : ""}</span></span><span class="tk-say genis">${d.mac ? `${d.mac} maç${d.gol ? ` · ${d.gol} gol` : ""}${d.asist ? ` · ${d.asist} asist` : ""}` : ""}</span><span class="tk-say">${o ? C.trSayi(o.ort, 2) : ""}</span><span class="guc"><b>${m.anlik(p)}</b><small>${p.reyting}</small></span></button>`; };
    return C.sayfaKat("takim-kat", `Takım: ${t.ad}`, `<div class="k-kart-bas tk-bas" style="--kulup:${t.renk[0]}"><img class="tk-arma" src="${C.arma(ki)}" alt=""><span class="satir-orta"><span class="tk-ad">${k(t.ad)}</span><span class="e13 ince">${basladi ? `${m.siraNo(ki)}. sıra · ${r.p} puan · ${r.a} attı, ${r.y} yedi` : "Lig daha başlamadı"}</span></span>${C.kapatDugme}</div>
      <div class="tk-ozet"><span><b class="sayi-k">${C.fmt(guc)}</b><span class="e13 ince">ilk 11 gücü</span></span><span><b>${k(st)}</b><span class="e13 ince">${k(stK || "oyun stili")}${diz ? ` · ${k(diz)}` : ""}</span></span>${r.form.length ? `<span class="tk-form"><span class="form">${nokta(r.form)}</span><span class="e13 ince">son maçları</span></span>` : ""}</div>
      <div class="tk-iki">${ara.length ? `<section><p class="etiket">Aramızdaki maçlar · önce senin skorun</p><div class="pn-liste">${ara.map((x) => macSatir(x)).join("")}</div></section>` : ""}${son.length ? `<section><p class="etiket">Oynadığı son maçlar</p><div class="pn-liste">${son.map((x) => macSatir(x)).join("")}</div></section>` : ""}</div>
      <section><div class="bolum-bas"><span class="etiket">Kadro · ${kadro.length} oyuncu</span><span class="etiket">puan · güç</span></div><div class="cizgili tk-kadro">${kadro.map(satir).join("")}</div></section>`,
      (el) => el.querySelectorAll("[data-oy]").forEach((b) => b.addEventListener("click", () => C.oyuncuAc(b.dataset.oy))));
  };

   
  const yaz = (x) => (typeof x === "string" ? x : x ? x.cumle || x.yazi || x.metin || x.ozet || x.baslik || "" : "");
  const puanCevre = (v) => { const L = v.tablo.liste, i = L.findIndex((t) => t.id === v.biz.id), n = 6, b = Math.max(0, Math.min(L.length - n, i - 3)); return L.slice(b, b + n).map((t) => `<button type="button" class="pn-sira${t.id === v.biz.id ? " ben" : ""}" data-takim="${t.id}"><span class="sayi">${C.ligBasladi(v) ? t.sira : "–"}</span><img src="${C.arma(t.id)}" alt=""><span class="pn-ad">${k(t.ad)}</span><span class="pn-o">${t.O} maç</span><b>${t.P}</b></button>`).join(""); };
  const takvim = (v) => {
    if (!v.siradaki) return "";  
    const m = M(), S = m.S, L = C.takimMaclari(S.biz), h0 = v.siradaki.h, d0 = m.macTarihi(h0); if (!d0 || Number.isNaN(d0.getTime())) return "";
    const pzt = new Date(d0); pzt.setHours(0, 0, 0, 0); pzt.setDate(pzt.getDate() - (pzt.getDay() + 6) % 7); const an = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`, mac = new Map(L.map((x) => [an(m.macTarihi(x.h)), x]));
    if (v.siradaki.kupa) mac.set(an(d0), { h: h0, ic: v.siradaki.icSaha, rk: v.siradaki.rakipId, kupa: v.siradaki.kupa, skor: null });
    const G = Array.from({ length: 14 }, (_, i) => { const d = new Date(pzt); d.setDate(d.getDate() + i); return d; }), ay = (d) => d.toLocaleDateString("tr-TR", { month: "short" });
    const ant = v.antrenman && v.antrenman.secAd;
    return `<div class="pn-takvim" role="img" aria-label="${G.map((d) => [d, mac.get(an(d))]).filter(([, x]) => x).map(([d, x]) => `${d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "long" })}: ${m.K[x.rk].ad}, ${x.kupa ? "kupa maçı, " : ""}${x.ic ? "iç saha" : "dış saha"}`).join(". ") || "Bu iki haftada maç yok"}">${["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"].map((g) => `<span class="pn-g">${g}</span>`).join("")}${G.map((d, i) => { const x = mac.get(an(d)); return `<span class="pn-gun${x ? " mac" : ""}"><span>${d.getDate()}${i === 0 || d.getDate() === 1 ? ` ${ay(d)}` : ""}</span>${x ? `<img src="${C.arma(x.rk)}" alt=""><small>${x.skor ? `${x.skor[0]}–${x.skor[1]}` : x.kupa ? "kupa" : x.ic ? "iç saha" : "dış saha"}</small>` : ""}</span>`; }).join("")}</div>${ant ? `<p class="e13 ince pn-ant">Bu haftanın antrenmanı: ${k(ant)}</p>` : ""}`;
  };
  C.merkezPanel = (v) => {
    let el = document.getElementById("m-panel"); if (!el) { const ks = document.querySelector("#c-ana > .kunye"); el = document.createElement("section"); el.id = "m-panel"; el.className = "bolum m-panel"; el.setAttribute("aria-label", "Ligde bu hafta"); if (ks) ks.before(el); else document.getElementById("c-ana").append(el); }
    const L = [...C.takimMaclari(v.biz.id), ...C.kupaMaclari(v.biz.id)], oyn = L.filter((x) => x.skor), kal = L.filter((x) => !x.skor).slice(0, Math.max(4, 6 - oyn.length)), F = [...oyn.slice(kal.length - 6), ...kal]; if (kal[0]) kal[0].simdi = true;  
    const HB = C.dunya && C.dunya.haberler ? C.dunya.haberler(1) : null, hb = Array.isArray(HB) ? HB[0] : HB, hbY = hb && (yaz(hb.baslik) || yaz(hb));
    const P = (ad, sinif, ic, git, gitAd) => `<section class="pn ${sinif}"><div class="pn-bas"><h2>${ad}</h2>${git ? `<a href="${git}" class="pn-git" aria-label="${gitAd}">${C.simge.ileri}</a>` : ""}</div>${ic}</section>`;
    const tk = takvim(v);
    el.innerHTML = `${F.length ? P("Fikstür", "pn-fikstur", `<div class="pn-liste">${F.map((x) => macSatir(x)).join("")}</div>`, "lig.html", "Bütün lige bak") : ""}
      ${P("Puan durumu", "pn-puan", `<div class="pn-liste">${puanCevre(v)}</div>`, "lig.html", "Bütün tabloyu aç")}
      ${tk ? P("Takvim", "pn-tkv", tk) : ""}
      ${hbY ? P("Günün haberi", "pn-haber", `<button type="button" class="pn-hb" ${hb.oid ? `data-oy="${k(hb.oid)}"` : (hb.takim || []).length ? `data-takim="${hb.takim[0]}"` : "disabled"}>${hb.yuva ? `<span class="e13 ince">${k(hb.yuva)}</span>` : ""}<span class="pn-hbas">${k(hbY)}</span>${hb.metin ? `<span class="ince">${k(yaz(hb.metin))}</span>` : ""}</button>`) : ""}`;
    el.dataset.kutu = el.querySelectorAll(".pn").length;
    el.querySelectorAll("[data-takim]").forEach((b) => b.addEventListener("click", () => C.takimAc(+b.dataset.takim))); el.querySelectorAll("[data-oy]").forEach((b) => b.addEventListener("click", () => C.oyuncuAc(b.dataset.oy)));
     
    const m = M(), hd = document.getElementById("hedef"), al = (f) => { if (typeof m[f] !== "function") return null; try { return m[f](); } catch (e) { console.warn(e); return null; } }, gv = al("guvenDurumu"), GIT = { kadro: ["kadro.html", "Kadro"], transfer: ["transfer.html", "Transfer"], antrenman: ["merkez.html#adim-antrenman", "Antrenman"] };
    const isYaz = (is, i) => { const g = GIT[is.git], para = is.olcu !== "aranacak" && (is.tur === "transfer" || is.tur === "sozlesme");   return `<div class="pn-is"><span><b>${k(is.ad)}:</b> ${k(C.yazi(yaz(is)))}<small class="ince">${k(C.yazi(is.alt || ""))}</small></span>${is.uygula ? `<button type="button" class="pn-uyg" data-is="${i}"${para ? " data-onay" : ""}>${k(is.dugme || "Uygula")}</button>` : g ? `<a class="pn-uyg" href="${g[0]}">${g[1]}</a>` : ""}</div>`; };
     
    const planYaz = (pl) => { const isler = pl && Array.isArray(pl.isler) ? pl.isler : [];
    if (hd) hd.querySelectorAll(".pn-kapilar").forEach((x) => x.remove());
    const sat = `${yaz(gv) ? `<div class="pn-kapi"><span class="etiket">Yönetimin güveni</span><span>${k(yaz(gv))}${gv.uyari ? ` <span class="uyari-yazi">${k(yaz(gv.uyari))}</span>` : ""}</span></div>` : ""}${isler.length ? `<div class="pn-kapi"><span class="etiket">Yükselmek için en etkili ${isler.length > 1 ? `${isler.length} iş` : "iş"}</span>${isler.map(isYaz).join("")}</div>` : ""}`;
    if (hd && sat) hd.insertAdjacentHTML("beforeend", `<div class="pn-kapilar">${sat}</div>`);
    if (hd) hd.querySelectorAll(".pn-uyg[data-is]").forEach((b) => b.addEventListener("click", () => {
      if (b.dataset.onay !== undefined) { delete b.dataset.onay; b.textContent = "Onayla"; b.classList.add("onay"); return; }
      const is = isler[+b.dataset.is]; b.disabled = true; if (is.dugme) b.textContent = "Aranıyor"; let r = null; try { r = is.uygula(); } catch (e) { console.warn(e); }
      Promise.resolve(r).then((q) => { const ol = q !== null && !(q && q.tamam === false); return C.merkez().then(() => ol && is.dugme ? null : C.bildir(ol ? is.ad + ": yapıldı" : is.ad + ": olmadı", ol ? is.bitti || yaz(is) : (q && q.sebep) || "Bu hafta yapılamıyor.")); }).catch(C.hata);
    }));
    };
    const sira = C.planSira = (C.planSira || 0) + 1;
    if (typeof m.yukselisParcali !== "function" || m.yukselisHazirMi()) planYaz(al("yukselisPlani"));
    else { planYaz(null); m.yukselisParcali(() => new Promise((r) => setTimeout(r, 16))).then((pl) => { if (sira === C.planSira && hd && hd.isConnected) planYaz(pl); }).catch((e) => console.warn(e)); }
  };

   
  const genis = matchMedia("(min-width: 1000px)");
  C.panelYerles = () => { const el = document.getElementById("m-panel"), t = document.querySelector(".pn-tkv"), kl = document.getElementById("kulup"); if (!el || !t || !kl) return; if (genis.matches) kl.append(t); else { const hb = el.querySelector(".pn-haber"); el.append(t); if (hb) el.append(hb); } };
  genis.addEventListener("change", C.panelYerles);

   
  C.cevreYazi = (v) => { if (!C.ligBasladi(v)) return ""; const L = v.tablo.liste, i = L.findIndex((t) => t.id === v.biz.id), b = L[i], u = L[i - 1], a = L[i + 1], fark = (x) => Math.abs(x.P - b.P);
    return [u ? (fark(u) ? `Önündeki ${u.ad} ${fark(u)} puan ileride` : `Önündeki ${u.ad} ile puanın aynı`) : `Lidersin`, a ? (fark(a) ? `arkandaki ${a.ad} ${fark(a)} puan geride` : `arkandaki ${a.ad} ile puanın aynı`) : "arkanda takım yok"].join(", ") + "."; };
})();
