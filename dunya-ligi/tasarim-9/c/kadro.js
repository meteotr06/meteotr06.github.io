

(() => {
  const C = window.C;
   
  const YER = { KL: [50, 88.5], SLB: [13, 66], STP: [50, 71], SGB: [87, 66], DOS: [50, 52], OS: [50, 50], OOS: [50, 32.5], SLK: [14, 29], SGK: [86, 29], SNT: [50, 12.5] };
  const HATS = { Kaleci: "h-kl", Defans: "h-df", "Orta saha": "h-os", Hücum: "h-hc" };
  const SIRA = ["KL", "SLB", "STP", "SGB", "DOS", "OS", "OOS", "SLK", "SGK", "SNT"];
   
  const SUTUN = [
    ["gorev", "Görev", "Sahadaki yeri; yedekte kendi mevkisi", (o) => -SIRA.indexOf(o.yuva || o.p.mevki)],
    ["ulke", "Ülke", "Ülkesinin ilk üç harfi", null],
    ["ad", "Oyuncu", "Ada göre sırala", null],
    ["kond", "Kondisyon", "Kalp ne kadar doluysa oyuncu o kadar dinç", (o) => o.d.kond],
    ["ritim", "Ritim", "Maç ritmi: son haftalarda ne kadar oynadığı", (o) => o.d.kes],
    ["moral", "Moral", "Ok yukarı bakıyorsa keyfi yerinde", (o) => o.d.moral],
    ["yuk", "Yük", "Maç yükü: son üç lig haftasında oynadığı dakika", (o) => (o.yuk ? o.yuk.dk : null)],
    ["cizgi", "Son maçlar", "Son on maç puanının çizgisi", null],
    ["son5", "Son 5", "Son beş maç puanının ortalaması", (o) => o.son5],
    ["sezon", "Sezon", "Sezonun maç puanı ortalaması", (o) => o.sezon],
    ["guc", "Güç", "Büyük sayı bugün, küçük sayı normal gücü", (o) => o.yerinde],
  ];

  C.kadro = async () => {
    const [v] = await Promise.all([C.veri(), C.yuzHizaBekle()]);
    C.vurguKur(v.biz.renkler[0]);
    const dlm = C.dilim(document.getElementById("k-saha"));
    C.ustKur("kadro", v);
    if (!(await dlm())) return;
    const M = window.CB.M, biz = v.biz, liste = v.kadro.liste, ana = document.getElementById("c-ana");
    const byId = new Map(liste.map((p) => [p.id, p])), xi = M.bizXI();
    const oku = new Map(liste.map((p) => [p.id, C.oyuncuOku(M.OYUNCU.get(p.id), xi)]));
    const ilk = biz.ilk11.map((y) => ({ y, p: byId.get(y.oyuncuId) })).filter((x) => x.p);
    const ilkSet = new Set(ilk.map((x) => x.p.id));
    const yedek = liste.filter((p) => !ilkSet.has(p.id)).sort((a, b) => (a.sakat > 0) - (b.sakat > 0) || b.reytingAnlik - a.reytingAnlik);
    const forma = (mevki) => C.forma(biz.id, mevki === "KL" ? "kl" : "ev");
    const oynayamaz = liste.filter((p) => p.sakat > 0);
    const yasOrt = liste.reduce((t, p) => t + p.yas, 0) / liste.length;

     
    const eskiL = document.getElementById("k-liste"), eskiY = eskiL ? eskiL.scrollTop : 0;
    if (C._kadroDin) C._kadroDin.abort(); const din = (C._kadroDin = new AbortController());

    

    let oneri = null; const sayi = (s) => Number(String(s).replace(",", "."));
    yedek.filter((p) => !(p.sakat > 0)).forEach((p) => {
      const o = M.OYUNCU.get(p.id);
      xi.forEach((s, n) => {
        const x = s.p && byId.get(s.p.id); if (!x) return; const guc = Math.round(M.anlikHam(o) * M.uyum(s.slot, o.mevki, n, o)); if (guc <= x.reytingYuvada) return;
        const r = C.tasiOnizle(x.id, p.id); if (!r.sonra || !(sayi(r.sonra) > sayi(r.once))) return;
        if (!oneri || sayi(r.sonra) > sayi(oneri.r.sonra) || (r.sonra === oneri.r.sonra && guc - x.reytingYuvada > oneri.guc - oneri.x.reytingYuvada)) oneri = { p, x, yer: s.slot, guc, r };
      });
    });
    const notlar = [
      ...ilk.filter((x) => x.p.sakat > 0).map((x) => `${C.Soyad(x.p.ad)} ilk 11’de ama ${x.p.sakat} hafta oynayamaz.`),
      oneri ? `${C.MEVKI[oneri.yer]}: yedekteki ${C.Soyad(oneri.p.ad)} orada ${oneri.guc}, sahadaki ${C.Soyad(oneri.x.ad)} ${oneri.x.reytingYuvada}. Değiştirirsen ilk 11 gücü ${oneri.r.once} → ${oneri.r.sonra}.` : "",
    ].filter(Boolean);
     
    const disi = ilk.filter((x) => x.p.reytingYuvada < x.p.reytingAnlik).sort((a, b) => (b.p.reytingAnlik - b.p.reytingYuvada) - (a.p.reytingAnlik - a.p.reytingYuvada));

     
    if (!notlar.length && !disi.length) {
      const yor = ilk.filter((x) => x.p.kondHam < 75).sort((a, b) => a.p.kondHam - b.p.kondHam)[0], ye = yor && yedek.filter((p) => !(p.sakat > 0) && p.mevki === yor.y.mevkiYuvasi && p.kondHam > yor.p.kondHam + 10).sort((a, b) => b.reytingAnlik - a.reytingAnlik)[0];
      if (yor) notlar.push(`En yorgun oyuncun ${C.soyad(yor.p.ad)}, kondisyonu ${yor.p.kondisyon}.${ye ? ` Dinlendirirsen yerine ${C.soyad(ye.ad)} var: bugün ${ye.reytingAnlik}, kondisyonu ${ye.kondisyon}.` : ""}`);
    }
    const notHtml = notlar.length ? `<div class="yardimci k-yardimci"><span class="etiket">Yardımcı</span><span>${notlar.map((n) => `<span>${C.kacis(n)}</span>`).join(" ")}</span></div>` : "";

     
    const gorHtml = `<div class="k-gor-alan"><div class="dilim k-gor" role="group" aria-label="Görünüm"><button type="button" data-kgor="saha">Saha</button><button type="button" data-kgor="liste">Liste</button></div><button type="button" class="k-kars" data-karsilastir>Karşılaştır</button></div>`;

    if (!(await dlm())) return;
     
    const eksik = ilk.filter((x) => x.p.sakat > 0).length, kazanc = Math.round((M.guc(M.ilk11(M.S.biz, M.S.takt.diz), M.anlikHam) - M.guc(xi, M.anlikHam)) * 10) / 10;
    const telHtml = `<div class="k-tel"><button type="button" class="kt-guc" data-guc aria-haspopup="dialog"><b>${C.kacis(biz.ilk11GucYazi)}</b><span${eksik ? ' class="uyari-yazi"' : ""}>${eksik ? `${eksik} oynayamaz` : "ilk 11 gücü"}</span></button><button type="button" class="kt-diz" data-diz aria-haspopup="dialog" aria-label="Diziliş ${C.kacis(biz.dizilis)}, değiştir"><b>${C.kacis(biz.dizilis)}</b>${C.simge.asagi}</button><button type="button" class="kt-daha" data-daha aria-haspopup="dialog"><b>Daha</b><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg></button></div>`;

     
    document.getElementById("kadro-bas").innerHTML = `<h1 class="gizli-bas">Kadro</h1>${telHtml}<div class="k-serit"><p class="kadro-ozet">
        <button class="k-neden-ac" type="button" aria-expanded="false" aria-controls="k-neden"><b class="sayi-k">${C.kacis(biz.ilk11GucYazi)}</b><span class="e13 ince">ilk 11 gücü ${C.simge.asagi}</span></button>
        <button class="k-yd-ac" type="button"><b class="sayi-k">${yedek.length}</b><span class="e13 ince">yedekler ${C.simge.asagi}</span></button>
        <span class="k-yas"><b class="sayi-k">${C.fmt(yasOrt)}</b><span class="e13 ince">yaş ortalaması</span></span>
        ${oynayamaz.length ? `<button class="k-oyn-ac" type="button" aria-expanded="false" aria-controls="k-oynamaz"><b class="sayi-k uyari-yazi">${oynayamaz.length}</b><span class="e13 ince">oynayamaz ${C.simge.asagi}</span></button>` : '<span><b class="sayi-k">0</b><span class="e13 ince">oynayamaz</span></span>'}</p>
      <div class="k-kur"><button type="button" data-diz aria-haspopup="dialog"><small>Diziliş</small><b>${C.kacis(biz.dizilis)}</b></button><button type="button" data-stil aria-haspopup="dialog"><small>Oyun stili</small><b>${C.kacis(C.motorVeri ? C.stilBak().ad : "Dengeli oyun")}</b></button><button type="button" data-eniyi><small>Yardımcı</small><b>En iyi 11</b></button></div>
        ${gorHtml}</div>
      <p class="e13 ince guc-neden" id="k-neden" hidden>${C.kacis(biz.gucNeden)}</p>
      <div class="cizgili ilk11 k-oynamaz" id="k-oynamaz" hidden></div>`;
    { const nb = document.querySelector(".k-neden-ac"), nl = document.getElementById("k-neden"); nb.addEventListener("click", () => { nl.hidden = !nl.hidden; nb.setAttribute("aria-expanded", String(!nl.hidden)); });
      document.querySelector(".k-yd-ac").addEventListener("click", () => document.querySelector("#k-saha .k-kulube").scrollIntoView({ block: "end", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })); }
    if (disi.length) document.getElementById("k-neden").append(` Kendi yerinde oynamayanlar: ${disi.slice(0, 3).map((x) => `${C.soyad(x.p.ad)} −${x.p.reytingAnlik - x.p.reytingYuvada}`).join(", ")}.`);
    const gorSec = (g) => { C.kadroGor = g; ana.dataset.kgor = g; document.querySelectorAll("#c-ana [data-kgor]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.kgor === g))); };

    if (!(await dlm())) return;
     
    const grup = {};
    ilk.forEach((x) => { (grup[x.y.mevkiYuvasi] = grup[x.y.mevkiYuvasi] || []).push(x); });
    const konum = new Map();
    Object.entries(grup).forEach(([m, l]) => {
      l.sort((a, b) => a.y.yuva - b.y.yuva);
      const [x0, y0] = YER[m] || [50, 50];
      const ara = l.length === 2 ? 28 : 24;
       
      l.forEach((x, i) => konum.set(x.p.id, x.y.yer && x.y.yer.length === 2 ? [50 + (x.y.yer[0] - 50) * .97, 10.5 + (x.y.yer[1] - 12.2) * 1.005] : [x0 + (i - (l.length - 1) / 2) * ara, y0]));
    });
     
    const en = (t) => .8 + .2 * t / 100, nk = (x, y) => `${(50 + (x - 50) * en(y)).toFixed(2)} ${y}`, yol = (L, kapa) => `<path d="M${L.map(([x, y]) => nk(x, y)).join("L")}${kapa ? "Z" : ""}"/>`;
    const ZEMIN = [0, 1, 2, 3, 4, 5].map((i) => `<path class="serit" d="M${nk(1, 1 + i * 16.34)}L${nk(99, 1 + i * 16.34)}L${nk(99, 9.17 + i * 16.34)}L${nk(1, 9.17 + i * 16.34)}Z"/>`).join("") + yol([[1, 1], [99, 1], [99, 99], [1, 99]], 1) + yol([[1, 50], [99, 50]])
      + yol([[22, 1], [22, 16], [78, 16], [78, 1]]) + yol([[37, 1], [37, 6], [63, 6], [63, 1]]) + yol([[22, 99], [22, 84], [78, 84], [78, 99]]) + yol([[37, 99], [37, 94], [63, 94], [63, 99]])
      + yol(Array.from({ length: 41 }, (_, i) => [50 + 13 * Math.cos(i * Math.PI / 20), 50 + 9 * Math.sin(i * Math.PI / 20)]), 1);
     
     
    const sahaK = document.getElementById("k-saha"), eskiYer = new Map(); sahaK.querySelectorAll("[data-id]").forEach((e) => { const r = e.getBoundingClientRect(); if (r.width) eskiYer.set(e.dataset.id, [r.left + scrollX, r.top + scrollY, +e.querySelector(".k-oy-guc").textContent]); });
    if (C.kBirak && eskiYer.has(C.kBirak.id)) { const o = eskiYer.get(C.kBirak.id); o[0] = C.kBirak.x; o[1] = C.kBirak.y; } C.kBirak = null;
    const karo = (p, m, guc, disi) => { const k = Math.max(0, Math.min(100, Math.round(p.kondHam))), y = C.yuz(p, "yuz-saha");
      return `<span class="k-ic"><span class="k-karo${y ? "" : " formali"}">${y || C.kimlikHtml(p.numara, C.formaSirt(biz.id, m === "KL" ? "kl" : "ev"), null, "sirt")}<span class="k-oy-guc${disi || p.sakat > 0 ? " uyari-yazi" : ""}">${guc}</span>${p.sakat > 0 ? `<span class="k-yok">${p.ceza > 0 ? "cezalı" : p.hasta ? "hasta" : "sakat"}</span>` : ""}${y && p.numara ? `<span class="k-karo-no">${p.numara}</span>` : ""}<span class="k-karo-kond${k < 70 ? " dusuk" : ""}"><i style="width:${k}%"></i></span></span><span class="k-oy-alt"><span class="k-oy-ad">${C.kacis(C.Soyad(p.ad))}</span></span></span>`; };
    const seritY = sahaK.querySelector(".k-kulube > div")?.scrollLeft || 0;  
    sahaK.style.setProperty("--kulup", (biz.renkler || [])[0] || "#2F6FDB");  
    sahaK.innerHTML = `<svg class="k-suzgec" aria-hidden="true" width="0" height="0"><filter id="k-kenar" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feMorphology in="SourceAlpha" operator="erode" radius="0.7"/><feGaussianBlur stdDeviation="0.6"/><feComposite in="SourceGraphic" operator="in"/></filter></svg><div class="k-tasi" id="k-tasi" role="status"></div><div class="k-saha" role="group" aria-label="İlk 11 · ${C.kacis(biz.taktik)}">
      <span class="k-cim" aria-hidden="true"></span>
      <svg class="k-zemin" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${ZEMIN}</svg>
      ${ilk.map((x) => {
        const [l0, t] = konum.get(x.p.id), l = 50 + (l0 - 50) * en(t), disi = x.p.reytingYuvada < x.p.reytingAnlik;
        return `<button type="button" class="k-oy${x.p.sakat > 0 ? " sakat" : ""}" style="left:${l}%;top:${t}%" data-id="${x.p.id}" aria-label="${C.kacis(x.p.ad)}, ${C.kacis(C.MEVKI[x.y.mevkiYuvasi])}, bugünkü güç ${x.p.reytingYuvada}${x.p.sakat > 0 ? ", oynayamaz" : ""}">
          ${karo(x.p, x.y.mevkiYuvasi, x.p.reytingYuvada, disi)}</button>`;
      }).join("")}
    </div>
    <div class="k-kulube"><p class="etiket">Yedekler</p><div><button type="button" class="k-eniyi" data-eniyi><b>En iyi 11</b><span${kazanc > 0 ? ' class="arti"' : ""}>${kazanc > 0 ? `+${C.trSayi(kazanc, 1)} güç` : kazanc < 0 ? "yeniden kur" : "kurulu"}</span></button>${yedek.map((p) => `<button type="button" class="k-yd${p.sakat > 0 ? " sakat" : ""}" data-id="${p.id}" aria-label="${C.kacis(p.ad)}, yedek, ${C.kacis(C.MEVKI[p.mevki] || p.mevkiAd)}, bugünkü güç ${p.reytingAnlik}${p.sakat > 0 ? ", oynayamaz" : ""}">${karo(p, p.mevki, p.reytingAnlik, false)}</button>`).join("")}</div></div>${notHtml ? `<div class="k-not-tel">${notHtml}</div>` : ""}`;
    { const y = sahaK.querySelector(".k-kulube > div"); if (seritY) y.scrollLeft = seritY; }
    

    const sahaE = sahaK.querySelector(".k-saha"), kartE = [...sahaE.querySelectorAll(".k-oy")], dar = matchMedia("(max-width: 999px)"), adla = () => {  
      const L = [...sahaK.querySelectorAll("[data-id]")].map((e) => { const a = e.querySelector(".k-oy-ad"); return [a, a.scrollWidth, e.querySelector(".k-ic").offsetWidth - 5]; });
      L.forEach(([a, g, yer]) => { const k = Math.min(1, yer / (g || 1)); a.classList.toggle("kesik", k < .8); if (k < .8) a.style.maxWidth = `${yer / .8}px`; if (k < 1) a.style.transform = `scaleX(${Math.max(.8, k).toFixed(3)})`; }); };
    let sonBoy = "";
    const diz = () => {
      if (!dar.matches) { sonBoy = ""; kartE.forEach((e) => { const [l, t] = konum.get(e.dataset.id); e.style.left = `${50 + (l - 50) * en(t)}%`; e.style.top = `${t}%`; }); return; }
      const W = sahaE.clientWidth, H = sahaE.clientHeight; if (!W || !H || !kartE.length || sonBoy === `${W} ${H}`) return; const ilkKez = !sonBoy; sonBoy = `${W} ${H}`; sahaE.style.removeProperty("--kh");
      const Y = kartE.map((e) => konum.get(e.dataset.id)), y0 = Math.min(...Y.map((p) => p[1])), y1 = Math.max(...Y.map((p) => p[1])); let P, w, h; const Z = [...new Set(Y.map((p) => p[1]).sort((a, b) => a - b))].reduce((L, y) => { if (!L.length || y - L[L.length - 1] > 4) L.push(y); return L; }, []), sira = (t) => { let i = 0; Z.forEach((z, k) => { if (t >= z) i = k; }); return i / (Z.length - 1 || 1); };  
      for (let kez = 0; kez < 6; kez++) {
        const ic = kartE[0].querySelector(".k-ic"); w = ic.offsetWidth + 4; h = ic.offsetHeight + 3; const u = h / 2 + 2, a = H - h / 2 - 4, sol = w / 2 + 1, sag = W - w / 2 - 1;
        P = Y.map(([l, t]) => { const y = u + (kez ? .3 * (t - y0) / (y1 - y0 || 1) + .7 * sira(t) : (t - y0) / (y1 - y0 || 1)) * (a - u); return [(50 + (l - 50) * en(t)) / 100 * W, y]; });
        let v = 1; for (let tur = 0; tur < 400 && v; tur++) { v = 0; const D = P.map(() => [0, 0]);
          for (let i = 0; i < P.length; i++) for (let j = 0; j < i; j++) { const dx = P[i][0] - P[j][0], dy = P[i][1] - P[j][1], ex = w - Math.abs(dx), ey = h - Math.abs(dy); if (ex <= .3 || ey <= .3) continue; v = 1;
            if (ey / h <= ex / w) { const g = (dy < 0 ? -1 : 1) * (ey + .2) / 2; D[i][1] += g; D[j][1] -= g; } else { const g = (dx < 0 ? -1 : 1) * (ex + .2) / 2; D[i][0] += g; D[j][0] -= g; } }
          P.forEach((p, i) => { p[0] = Math.max(sol, Math.min(sag, p[0] + D[i][0] * .7)); p[1] = Math.max(u, Math.min(a, p[1] + D[i][1] * .7)); }); }
        if (!v) break; if (kez) sahaE.style.setProperty("--kh", `${Math.round(ic.querySelector(".k-karo").offsetHeight * .92)}px`);
      }
      kartE.forEach((e, i) => { e.style.left = `${(P[i][0] / W * 100).toFixed(2)}%`; e.style.top = `${(P[i][1] / H * 100).toFixed(2)}%`; });
      if (!ilkKez) sahaK.querySelectorAll(".k-oy-ad").forEach((a) => { a.style.maxWidth = a.style.transform = ""; a.classList.remove("kesik"); }); adla();
    };
     
    const yerlestir = () => { if (dar.matches && ana.dataset.kgor !== "liste") { const a = document.querySelector(".ana-alan .ana"), u = (e) => (e ? e.offsetTop + u(e.offsetParent) : 0); if (sahaE.offsetWidth) ana.style.setProperty("--ust", `${u(sahaE)}px`); if (a) ana.style.setProperty("--cubuk", `${Math.round(a.offsetHeight + parseFloat(getComputedStyle(a.parentElement).paddingBottom))}px`); } diz(); };
    yerlestir(); if (document.fonts && document.fonts.status !== "loaded") document.fonts.ready.then(() => { if (sahaE.isConnected) { sonBoy = " "; diz(); } });
    if (window.ResizeObserver) { let bek = 0; const g = new ResizeObserver(() => { cancelAnimationFrame(bek); bek = requestAnimationFrame(() => (sahaE.isConnected ? yerlestir() : g.disconnect())); }); g.observe(sahaE); g.observe(document.getElementById("kadro-bas")); din.signal.addEventListener("abort", () => g.disconnect()); }
     
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches && sahaK.animate) {
      const EGRI = "cubic-bezier(.2, .9, .25, 1)";
      sahaK.querySelectorAll("[data-id]").forEach((e) => {
        const o = eskiYer.get(e.dataset.id), sahada = e.classList.contains("k-oy"), ic = e.querySelector(".k-ic");
        if (!eskiYer.size) { const t = sahada ? (100 - parseFloat(e.style.top)) * 3 : 300; ic.animate([{ opacity: 0, transform: "translateY(26px) scale(.86)" }, { opacity: 1, transform: "none" }], { duration: 280, delay: t, easing: EGRI, fill: "backwards" }); return; }
        if (!o) return; const r = e.getBoundingClientRect(), dx = o[0] - r.left - scrollX, dy = o[1] - r.top - scrollY;
        if (r.width && Math.hypot(dx, dy) > 3) { e.style.zIndex = 5; ic.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: `translate(${dx * .4}px, ${dy * .4 - 14}px) scale(1.09)`, offset: .45 }, { transform: "none" }], { duration: 300, easing: EGRI }).onfinish = () => { e.style.zIndex = ""; }; }
        const g = e.querySelector(".k-oy-guc"), son = +g.textContent; if (!o[2] || o[2] === son) return;
        g.classList.add(son > o[2] ? "artti" : "azaldi"); let b0 = null; const say = (n) => { if (b0 === null) b0 = n; const k = Math.max(0, Math.min(1, (n - b0) / 300));   g.textContent = Math.round(o[2] + (son - o[2]) * k); if (k < 1 && g.isConnected) requestAnimationFrame(say); }; requestAnimationFrame(say); setTimeout(() => { g.textContent = son; g.classList.remove("artti", "azaldi"); }, 900);
      });
    }
     
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => {
      const sh = document.querySelector("#k-saha .k-saha"); if (!sh || dar.matches) return; const a = sh.getBoundingClientRect();
      sh.querySelectorAll(".k-oy-alt").forEach((e) => { const r = e.getBoundingClientRect(), d = r.right > a.right - 5 ? a.right - 5 - r.right : r.left < a.left + 5 ? a.left + 5 - r.left : 0; if (d) e.style.transform = `translateX(${d.toFixed(1)}px)`; });
    });

    if (!(await dlm())) return;
     
    const H = C.tabloHucre, puanS = (n) => (n == null ? '<span class="yok">–</span>' : `<span class="${n >= 7 ? "iyi" : n < 6 ? "az" : ""}">${C.trSayi(n, 2)}</span>`);
    const satir = (id) => {
      const o = oku.get(id), p = byId.get(id), d = o.d, yer = o.yuva || p.mevki, hat = HATS[C.HAT[yer]] || "", ad = C.MEVKI[yer] || p.mevkiAd;
      const anlat = `${p.ad}, ${ad}${o.yuva ? "" : ", yedek"}, bugünkü güç ${o.yerinde}, normal ${o.taban}, kondisyon ${Math.round(d.kond)}, maç ritmi ${Math.round(d.kes)}, moral ${Math.round(d.moral)}${p.sakat > 0 ? `, ${C.yokYazi(d)}` : ""}`;
      return `<button type="button" class="satir oyuncu k-satir ts ${hat}${o.yuva ? " ilk" : " ydk"}${p.sakat > 0 ? " sakat" : ""}" data-id="${id}" aria-label="${C.kacis(anlat)}">
        <span class="h gorev">${C.kacis(ad)}</span><span class="h ulke" title="${C.kacis(C.ulkeAd(p.ulke))}">${C.kacis(C.ulkeKisa(p.ulke))}</span>
        <span class="h ad">${C.yuzNo(p, C.kimlikHtml(p.numara, forma(yer)))}<span class="ad-ic"><span class="satir-ad">${C.kacis(p.ad)}</span><span class="satir-alt e13${p.sakat > 0 ? " uyari-yazi" : " tel"}">${p.sakat > 0 ? C.yokYazi(d) : C.kacis(ad)}</span>${M.kurguMu && M.kurguMu(M.OYUNCU.get(id)) ? '<span class="satir-alt e13">kurgu oyuncu</span>' : ""}</span></span>
        <span class="h kond" title="Kondisyon ${Math.round(d.kond)}">${H.kalp(d.kond)}<b>${Math.round(d.kond)}</b></span><span class="h ritim" title="Maç ritmi ${Math.round(d.kes)}">${H.ritim(d.kes)}</span><span class="h moral" title="Moral ${Math.round(d.moral)} · ${C.kacis(M.moralAd(d.moral))}">${H.moral(d.moral)}</span>
        <span class="h yuk"${o.yuk ? ` title="Son ${o.yuk.n} haftada ${o.yuk.dk} dakika"` : ""}>${o.yuk ? o.yuk.ad : ""}</span><span class="h cizgi">${H.cizgi(o.puanlar)}</span><span class="h son5">${puanS(o.son5)}</span><span class="h sezon">${puanS(o.sezon)}</span>
        <span class="h guc"><b>${o.yerinde}</b><small>${o.taban}</small></span></button>`;
    };
     
    const oynL = document.getElementById("k-oynamaz"), oynB = document.querySelector(".k-oyn-ac");
    if (C.rota().alt === "oynayamaz" && dar.matches) setTimeout(() => dahaAc(), 0);
    if (oynB) { oynL.innerHTML = oynayamaz.map((p) => `<button type="button" class="satir dokunur" data-id="${p.id}">${C.yuzNo(p, C.kimlikHtml(p.numara, forma(p.mevki)))}<span class="satir-orta"><span class="satir-ad">${C.kacis(p.ad)}</span><span class="satir-alt e13 uyari-yazi">${C.yokYazi(p)}</span></span></button>`).join(""); const ac = (d) => { oynL.hidden = !d; oynB.setAttribute("aria-expanded", String(d)); }; oynB.addEventListener("click", () => ac(oynL.hidden)); if (C.rota().alt === "oynayamaz" && !dar.matches) setTimeout(() => ac(true), 0); }
    const ilkId = [...ilk].sort((a, b) => SIRA.indexOf(a.y.mevkiYuvasi) - SIRA.indexOf(b.y.mevkiYuvasi) || a.y.yuva - b.y.yuva).map((x) => x.p.id), ydId = yedek.map((p) => p.id);
    document.getElementById("k-liste").innerHTML = `${gorHtml}${notHtml}<div class="k-tablo${C._tabloAcildi ? "" : " ilk-acilis"}" id="k-tablo" tabindex="-1">
      <div class="ts ts-bas" role="group" aria-label="Sütuna göre sırala">${SUTUN.map(([a, ad, ip, d]) => (d || a === "ad" ? `<button type="button" class="h ${a}" data-sira="${a}" title="${ip}">${ad}<i aria-hidden="true"></i></button>` : `<span class="h ${a}" title="${ip}">${ad}</span>`)).join("")}</div>
      <div id="k-satirlar">${ilkId.map(satir).join("")}<p class="etiket ts-ara">Yedekler · ${yedek.length} oyuncu</p>${ydId.map(satir).join("")}</div></div>
      <p class="e13 ince ts-not">Kalp kondisyonu<span class="n-ritim">, çubuk maç ritmini</span>, ok morali gösterir.<span class="n-yuk"> Yük, son üç lig haftasında oynadığı süredir.</span></p>`;
    C._tabloAcildi = true;
    document.querySelectorAll("#c-ana [data-kgor]").forEach((b) => b.addEventListener("click", () => { gorSec(b.dataset.kgor); const s = [...document.querySelectorAll(`#c-ana [data-kgor="${b.dataset.kgor}"]`)].find((x) => x.offsetParent); if (s) s.focus({ preventScroll: true }); })); gorSec(C.kadroGor || "saha");
    document.querySelectorAll("#c-ana [data-karsilastir]").forEach((b) => b.addEventListener("click", () => C.karsilastir()));
     
    const tabloK = document.getElementById("k-satirlar"), ara = tabloK.querySelector(".ts-ara");
    const sirala = () => {
      const s = C.kadroSira, st = s && SUTUN.find((x) => x[0] === s.a); document.querySelectorAll("#k-liste [data-sira]").forEach((b) => { const bu = !!s && b.dataset.sira === s.a; b.classList.toggle("artan", bu && s.y > 0); b.classList.toggle("azalan", bu && s.y < 0); b.setAttribute("aria-pressed", String(bu)); });
      const el = new Map([...tabloK.querySelectorAll("[data-id]")].map((e) => [e.dataset.id, e])); ara.hidden = !!st;
      if (!st) { ilkId.forEach((id) => tabloK.append(el.get(id))); tabloK.append(ara); ydId.forEach((id) => tabloK.append(el.get(id))); return; }
      const deger = (id) => (s.a === "ad" ? null : st[3](oku.get(id)));
      [...ilkId, ...ydId].sort((x, y) => { if (s.a === "ad") return -s.y * byId.get(x).ad.localeCompare(byId.get(y).ad, "tr"); const p = deger(x), q = deger(y); return (p == null) - (q == null) || (p == null ? 0 : s.y * (p - q)); }).forEach((id) => tabloK.append(el.get(id)));
    };
    document.querySelectorAll("#k-liste [data-sira]").forEach((b) => b.addEventListener("click", () => { const a = b.dataset.sira, s = C.kadroSira; C.kadroSira = !s || s.a !== a ? { a, y: -1 } : s.y < 0 ? { a, y: 1 } : null; sirala(); document.getElementById("k-liste").scrollTop = 0; }));
    sirala();
    document.getElementById("k-liste").scrollTop = eskiY;

     
    document.querySelectorAll(".k-kart-kutu:not(.kunye-kutu)").forEach((e) => e.remove());  
    const kutu = document.createElement("div");
    kutu.className = "k-kart-kutu";
    let kapatZaman = 0, donus = null, raf = 0;
     
    const kutuKoy = () => { clearTimeout(kapatZaman); if (!kutu.isConnected) { document.body.appendChild(kutu); kutu.getBoundingClientRect(); } };
    const kapat = () => {
      cancelAnimationFrame(raf);
      kutu.classList.remove("acik");
      clearTimeout(kapatZaman);
      kapatZaman = setTimeout(() => { if (!kutu.classList.contains("acik")) { kutu.innerHTML = ""; kutu.remove(); } }, 280);
      if (donus && donus.isConnected) donus.focus();
    };
    document.addEventListener("keydown", (e) => { if (e.key !== "Escape") return; if (kutu.classList.contains("acik")) kapat(); else if (secili && !document.querySelector(".k-kart-kutu.acik")) birak(); }, { signal: din.signal });
    document.querySelectorAll("main [data-id]").forEach((b) => b.addEventListener("click", () => { if (performance.now() - birakti < 300) return; if (secili) { if (b.dataset.id === secili) birak(); else yerDegis(secili, b.dataset.id); return; } C.oyuncuAc(b.dataset.id); }));

     
    const serit = document.getElementById("k-tasi"), kendiSahada = (id) => ilkSet.has(id), olurMu = (a, b) => a !== b && (kendiSahada(a) || kendiSahada(b));
    const genis = matchMedia("(min-width: 1000px)"); let secili = null, birakti = -1e9, s = null;
     
    const sonSoz = C.kSoz || null; C.kSoz = null; const haber = async (b, m) => { C.kSoz = genis.matches ? null : [b, m]; await C.kadro(); if (genis.matches) C.bildir(b, m); };
    if (sonSoz) { serit.classList.add("haber"); setTimeout(() => serit.classList.remove("haber"), 6000); }
    const seritYaz = () => {
      serit.classList.toggle("seciyor", !!secili); serit.classList.toggle("bos", !secili && !sonSoz && !C.tasiGeriVar());
      serit.innerHTML = secili ? `<span><b>${C.kacis(C.Soyad(byId.get(secili).ad))}</b> ${dar.matches ? (kendiSahada(secili) ? "kiminle değişsin?" : "kimin yerine girsin?") : kendiSahada(secili) ? "kiminle yer değişsin? Oyuncuya dokun." : "kimin yerine girsin? Sahadaki oyuncuya dokun."}</span><button type="button" data-birak>Vazgeç</button>`
        : `<span>${sonSoz ? `<b>${sonSoz[0]}</b><br>${sonSoz[1]}` : "Yer değiştirmek için oyuncuyu sürükle."}</span>${C.tasiGeriVar() ? '<button type="button" data-geri>Geri al</button>' : ""}`;
      const v1 = serit.querySelector("[data-birak]"), g1 = serit.querySelector("[data-geri]"); if (v1) v1.addEventListener("click", birak);
      if (g1) g1.addEventListener("click", geriAl); if (sonSoz && dar.matches) serit.firstElementChild.addEventListener("click", () => serit.classList.remove("haber"));  
    };
    const geriAl = async () => { const r = C.tasiGeriAl(); if (r) await haber("Geri alındı", gucSoz(r)); };
    const gucSoz = (r) => (r.once === r.sonra ? `İlk 11 gücü aynı: ${r.sonra}.` : `İlk 11 gücü ${r.once} → ${r.sonra}.`);
    const isaretle = (id) => ana.querySelectorAll("[data-id]").forEach((e) => { e.classList.toggle("secili", e.dataset.id === id); e.classList.toggle("olmaz", !!id && e.dataset.id !== id && !olurMu(id, e.dataset.id)); });
    const birak = () => { secili = null; isaretle(null); seritYaz(); };
    const yerSec = (id) => { gorSec("saha"); secili = id; isaretle(id); seritYaz(); const h = document.querySelector("#k-saha .k-saha"), r = h.getBoundingClientRect(); if (dar.matches) { if (scrollY) scrollTo(0, 0); } else if (r.top < 0 || r.top > innerHeight * .5) h.scrollIntoView({ block: "center" }); };
    const yerDegis = async (a, b) => {
      if (!olurMu(a, b)) { C.bildir("Sahadan birini seç", "İki yedek birbirinin yerine geçemez."); return; }
      const r = C.tasi(a, b); birak(); if (!r.tamam) { C.bildir("Yer değişmedi", r.sebep); return; }
      await haber("Yer değişti", gucSoz(r));
      document.querySelectorAll("#k-saha [data-id]").forEach((e) => { if (e.dataset.id === a || e.dataset.id === b) e.classList.add("yeni"); });
    };
    seritYaz();
     
    const sonuc = async (r, bas) => { if (!r.tamam) { C.bildir("Değişmedi", r.sebep); return; } kapat(); await haber(bas, `${gucSoz(r)}${dar.matches ? "" : r.disi ? ` ${r.disi} oyuncu kendi yerinin dışında.` : " Herkes kendi yerinde."}`); };
    const enIyi = () => sonuc(C.dizilisSec(v.biz.dizilis, true), "En iyi 11 kuruldu"); ana.querySelectorAll("[data-eniyi]").forEach((b) => b.addEventListener("click", enIyi));
     
    const yz = (x) => `${x > 0 ? "+" : "−"}%${String(Math.abs(Math.round(x * 10) / 10)).replace(".", ",")}`;
    const stilD = ana.querySelector("[data-stil]"), stilAc = (tazele) => {
      const t = C.stilBak(), r = t.rakip; donus = stilD.offsetParent ? stilD : ana.querySelector("[data-daha]"); kutuKoy();
      kutu.innerHTML = `<div class="k-perde" data-kapat></div><div class="k-kart tr-kart" role="dialog" aria-modal="true" aria-label="Oyun stili"><div class="k-kart-bas"><span class="satir-orta"><span class="k-kart-ad">Oyun stili</span><span class="e13 ince">Sayı, sahadaki kaç oyuncunun bu stile uyduğunu söyler</span></span><button class="geri k-kapat" type="button" data-kapat aria-label="Kapat">${C.simge.kapat}</button></div>
        <div class="k-stiller"><button type="button" data-st="" aria-pressed="${t.bos}"><span><b>Dengeli oyun</b><small>Artısı da eksisi de yok</small></span></button>${t.kartlar.map((s) => `<button type="button" data-st="${s.kod}" aria-pressed="${t.kod === s.kod}"><span><b>${C.kacis(s.ad)}</b><small>${C.kacis(s.kisa)}</small></span><em>${s.n}/${s.toplam}</em></button>`).join("")}</div>
        <p class="etiket">Top rakipteyken</p><div class="k-dizler">${t.savunma.map((o) => `<button type="button" data-sv="${o.tip}" aria-pressed="${o.secili}"><b>${o.diz}</b><span>${C.kacis(o.ad)}</span><small>${o.a ? `attığın ${yz(o.a)} · yediğin ${yz(o.b)}` : "gol sayısı değişmez"}</small></button>`).join("")}</div>
        ${r ? `<p class="etiket">${C.kacis(r.ad)} maçında</p><p class="e13 ince">Rakibin oyunu: ${C.kacis(r.stil)}</p>${[...r.iyi.map((x) => [x, ""]), ...r.kotu.map((x) => [x, " uyari-yazi"])].map(([x, c]) => `<p class="e13${c}">${C.kacis(x.yazi)} · ${x.hedef === "at" ? "attığın gol" : "yediğin gol"} ${yz(x.oran)}</p>`).join("") || '<p class="e13 ince">Bu ayarın artısı da eksisi de yok.</p>'}` : ""}</div>`;
      const yaz = (y, od) => { if (!y.tamam) { C.bildir("Değişmedi", y.sebep); return; } stilD.querySelector("b").textContent = C.stilBak().ad; stilAc(true); kutu.querySelector(od)?.focus({ preventScroll: true }); };
      kutu.querySelectorAll("[data-kapat]").forEach((b) => b.addEventListener("click", kapat));
      kutu.querySelectorAll("[data-st]").forEach((b) => b.addEventListener("click", () => yaz(C.stilSec(b.dataset.st), `[data-st="${b.dataset.st}"]`)));
      kutu.querySelectorAll("[data-sv]").forEach((b) => b.addEventListener("click", () => yaz(C.savunmaSec(b.dataset.sv), `[data-sv="${b.dataset.sv}"]`)));
      if (!tazele) raf = requestAnimationFrame(() => { const k = kutu.querySelector(".k-kapat"); if (!k) return; kutu.classList.add("acik"); k.focus(); });
    }; stilD.addEventListener("click", () => stilAc());
    ana.querySelectorAll("[data-diz]").forEach((dizD) => dizD.addEventListener("click", () => {
      donus = dizD; kutuKoy(); const L = C.dizilisler(), en = Math.max(...L.map((d) => d.hamGuc));
      kutu.innerHTML = `<div class="k-perde" data-kapat></div><div class="k-kart tr-kart" role="dialog" aria-modal="true" aria-label="Diziliş seç"><div class="k-kart-bas"><span class="satir-orta"><span class="k-kart-ad">Diziliş</span><span class="e13 ince">Sayı, bu dizilişte kurabileceğin en iyi 11’in bugünkü gücü</span></span><button class="geri k-kapat" type="button" data-kapat aria-label="Kapat">${C.simge.kapat}</button></div>
        <div class="k-dizler">${L.map((d) => `<button type="button" data-ad="${d.ad}" aria-pressed="${d.secili}"><svg viewBox="0 0 100 112" aria-hidden="true">${d.noktalar.map(([x, y]) => `<circle cx="${x}" cy="${y + 6}" r="6"/>`).join("")}</svg><b>${C.kacis(d.ad)}</b><span>${d.guc}${d.hamGuc === en ? " · en güçlü" : ""}</span><small>${d.disi ? `${d.disi} kişi yeri dışında` : "herkes yerinde"}</small></button>`).join("")}</div></div>`;
      kutu.querySelectorAll("[data-kapat]").forEach((b) => b.addEventListener("click", kapat));
      kutu.querySelectorAll("[data-ad]").forEach((b) => b.addEventListener("click", () => { if (b.dataset.ad === v.biz.dizilis) { kapat(); return; } sonuc(C.dizilisSec(b.dataset.ad), `Diziliş ${b.dataset.ad}`); }));
      raf = requestAnimationFrame(() => { const k = kutu.querySelector(".k-kapat"); if (!k) return; kutu.classList.add("acik"); k.focus(); });
    }));
     
    const panelAc = (dug, ad, alt, ic) => { donus = dug; kutuKoy(); kutu.innerHTML = `<div class="k-perde" data-kapat></div><div class="k-kart tr-kart k-panel" role="dialog" aria-modal="true" aria-label="${ad}"><div class="k-kart-bas"><span class="satir-orta"><span class="k-kart-ad">${ad}</span><span class="e13 ince">${alt}</span></span><button class="geri k-kapat" type="button" data-kapat aria-label="Kapat">${C.simge.kapat}</button></div>${ic}</div>`;
      kutu.querySelectorAll("[data-kapat]").forEach((b) => b.addEventListener("click", kapat)); C.kimlikleriBoya(kutu); raf = requestAnimationFrame(() => { const k = kutu.querySelector(".k-kapat"); if (!k) return; kutu.classList.add("acik"); k.focus({ preventScroll: true }); }); };
    const sat = (kod, ad, alt) => `<button class="satir dokunur" type="button" ${kod}><span class="satir-orta"><span class="satir-ad">${ad}</span><span class="satir-alt e13">${alt}</span></span><span class="ok-k">${C.simge.ileri}</span></button>`;
    const dahaAc = () => { const D = ana.querySelector("[data-daha]"), liste = C.kadroGor === "liste";
      panelAc(D, "Kadro", `${yedek.length} yedek, ${oynayamaz.length ? `${oynayamaz.length} oyuncu oynayamaz` : "herkes oynayabilir"}`, `${oynayamaz.length ? `<div class="cizgili">${oynayamaz.map((p) => `<button type="button" class="satir dokunur" data-oyn="${p.id}">${C.yuzNo(p, C.kimlikHtml(p.numara, forma(p.mevki)))}<span class="satir-orta"><span class="satir-ad">${C.kacis(p.ad)}</span><span class="satir-alt e13 uyari-yazi">${C.yokYazi(p)}${ilkSet.has(p.id) ? ", ilk 11’de" : ""}</span></span><span class="ok-k">${C.simge.ileri}</span></button>`).join("")}</div>` : ""}
        <div class="cizgili">${sat("data-pstil", "Oyun stili", C.kacis(C.motorVeri ? C.stilBak().ad : "Dengeli oyun"))}${sat("data-pgor", liste ? "Sahayı göster" : "Oyuncu listesi", liste ? "Oyuncular yerlerinde" : "Kondisyon, moral ve güce göre sırala")}${sat("data-pkars", "Karşılaştır", "İki oyuncu yan yana")}${C.tasiGeriVar() ? sat("data-pgeri", "Geri al", "Son yer ya da diziliş değişikliğini bozar") : ""}${ana.querySelector("[data-logosec]") ? sat("data-logosec", "Gerçek logo ve fotoğrafları yükle", "Sendeki .dlp dosyasını seç") : ""}</div>`);
      const bagla = (s, f) => kutu.querySelectorAll(s).forEach((b) => b.addEventListener("click", () => f(b)));
      bagla("[data-pstil]", () => stilAc()); bagla("[data-pgor]", () => { kapat(); gorSec(liste ? "saha" : "liste"); scrollTo(0, 0); if (liste) yerlestir(); }); bagla("[data-pgeri]", () => { kapat(); geriAl(); }); bagla("[data-pkars]", () => { kapat(); C.karsilastir(); }); bagla("[data-oyn]", (b) => { kapat(); C.oyuncuAc(b.dataset.oyn); }); };
    ana.querySelector("[data-daha]").addEventListener("click", dahaAc);
    ana.querySelector("[data-guc]").addEventListener("click", (e) => { panelAc(e.currentTarget, "İlk 11 gücü", C.kacis(biz.ilk11GucYazi), `<div class="kt-soz"><p>${C.kacis(biz.gucNeden)}</p>${disi.length ? `<p>Kendi yerinde oynamayanlar: ${disi.slice(0, 3).map((x) => `${C.kacis(C.soyad(x.p.ad))} −${x.p.reytingAnlik - x.p.reytingYuvada}`).join(", ")}.</p>` : ""}</div>${notlar.length ? `<div class="kt-soz"><p class="etiket">Yardımcı</p>${notlar.map((n) => `<p>${C.kacis(n)}</p>`).join("")}</div>` : ""}${kazanc > 0 ? '<button type="button" class="kt-kur" data-peniyi>En iyi 11’i kur</button>' : ""}`); const b = kutu.querySelector("[data-peniyi]"); if (b) b.addEventListener("click", enIyi); });
    ana.querySelectorAll("#k-saha, #k-liste").forEach((b) => b.addEventListener("dragstart", (e) => e.preventDefault()));  
    const tasirken = (h) => { const r = h && C.tasiOnizle(s.id, h.dataset.id); serit.classList.add("seciyor"); serit.classList.remove("bos"); serit.innerHTML = `<span>${h ? `<b>${C.kacis(C.Soyad(byId.get(h.dataset.id).ad))}</b> ile değişirse<br>${r.sonra ? `İlk 11 gücü ${r.once} → ${r.sonra}` : C.kacis(r.olmaz || "")}` : `<b>${C.kacis(C.Soyad(byId.get(s.id).ad))}</b> ${kendiSahada(s.id) ? "kiminle değişsin?" : "kimin yerine girsin?"}`}</span>`; };
    const hedefBul = (x, y) => {
      for (const o of document.elementsFromPoint(x, y)) { const h = o.closest && o.closest("#k-saha [data-id], #k-liste [data-id]"); if (h && olurMu(s.id, h.dataset.id)) return h; }
      let en = null, ed = 56; document.querySelectorAll("#k-saha .k-oy").forEach((o) => { if (!olurMu(s.id, o.dataset.id)) return; const r = o.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y); if (d < ed) { ed = d; en = o; } }); return en;
    };
    const yurut = (e) => {
      if (!s || e.pointerId !== s.pid) return;
      if (!s.h) {
        const mx = Math.abs(e.clientX - s.x), my = Math.abs(e.clientY - s.y); if (s.kay ? my < 9 || my < mx : Math.hypot(mx, my) < 7) return;  
        if (secili) birak(); s.h = document.createElement("div"); s.h.className = "k-hayalet"; s.h.style.setProperty("--kulup", sahaK.style.getPropertyValue("--kulup")); s.h.setAttribute("aria-hidden", "true");
        const g = s.el.querySelector(".k-karo, .kimlik, .yuz, img"); s.el.classList.add("kalkti"); s.h.innerHTML = `<b>${C.kacis(C.Soyad(byId.get(s.id).ad))}</b><span></span>`; if (g) s.h.prepend(g.cloneNode(true)); document.body.appendChild(s.h);
        const c0 = g && g.querySelector("canvas"), c1 = s.h.querySelector("canvas"); if (c0 && c1) c1.getContext("2d").drawImage(c0, 0, 0);
        document.body.classList.add("tasiyor"); isaretle(s.id); if (dar.matches) tasirken(null);
        const no = (x) => +String(x).replace(/\./g, "").replace(",", "."), kim = s.id;  
        document.querySelectorAll("#k-saha [data-id]").forEach((o) => { if (!olurMu(kim, o.dataset.id)) return; const r = C.tasiOnizle(kim, o.dataset.id); if (!r.sonra) { o.classList.add("olmaz"); return; } const f = Math.round((no(r.sonra) - no(r.once)) * 10) / 10, e = document.createElement("span"); e.className = `k-fark${f > 0 ? " arti" : f < 0 ? " eksi" : ""}`; e.textContent = f > 0 ? `+${String(f).replace(".", ",")}` : f < 0 ? `−${String(-f).replace(".", ",")}` : "0"; o.querySelector(".k-ic").append(e); o.classList.add("uygun"); });
      }
      s.yat = (s.yat || 0) * .8 + Math.max(-14, Math.min(14, (e.clientX - (s.sx ?? e.clientX)) * 1.1)) * .2; s.sx = e.clientX;
      s.h.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`; s.h.style.setProperty("--yat", `${s.yat.toFixed(1)}deg`);
      if (dar.matches) { const y = sahaK.querySelector(".k-kulube > div"), r = y.getBoundingClientRect(); if (e.clientY > r.top && (e.clientX < 40 || e.clientX > innerWidth - 40)) y.scrollLeft += e.clientX < 40 ? -14 : 14; }  
      else if (e.clientY < 90) scrollBy(0, -14); else if (e.clientY > innerHeight - 90) scrollBy(0, 14);
      const h = hedefBul(e.clientX, e.clientY); if (h === s.hd) return;
      if (s.hd) s.hd.classList.remove("hedef"); s.hd = h; const y = dar.matches ? null : s.h.lastElementChild;
      if (h) h.classList.add("hedef"); if (!y) { tasirken(h); return; }
      if (h) { const r = C.tasiOnizle(s.id, h.dataset.id); y.textContent = r.sonra ? `${C.Soyad(byId.get(h.dataset.id).ad)} ile · 11 gücü ${r.once} → ${r.sonra}` : r.olmaz; } else y.textContent = "";
    };
    const bitir = (e) => {
      if (!s || e.pointerId !== s.pid) return; const t = s; s = null; removeEventListener("pointermove", yurut); removeEventListener("pointerup", bitir); removeEventListener("pointercancel", bitir);
      if (!t.h) return; birakti = performance.now(); if (dar.matches) seritYaz(); { const g = t.h.querySelector(".k-karo"), r = g && g.getBoundingClientRect(), k = t.el.getBoundingClientRect(); if (r && e.type === "pointerup") C.kBirak = { id: t.id, x: r.left + r.width / 2 - k.width / 2 + scrollX, y: r.top + scrollY }; if (e.type === "pointerup" && !t.hd && r && t.el.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) { C.kBirak = null; t.el.querySelector(".k-ic")?.animate([{ transform: `translate(${(r.left + r.width / 2 - k.left - k.width / 2).toFixed(1)}px, ${(r.top - k.top).toFixed(1)}px)` }, { transform: "none" }], { duration: 220, easing: "cubic-bezier(.2, .9, .25, 1)" }); } } t.h.remove(); t.el.classList.remove("kalkti"); if (t.hd) t.hd.classList.remove("hedef"); document.body.classList.remove("tasiyor"); isaretle(null); document.querySelectorAll("#k-saha .k-fark").forEach((o) => o.remove()); document.querySelectorAll("#k-saha .uygun").forEach((o) => o.classList.remove("uygun"));
      if (e.type === "pointerup" && t.hd) yerDegis(t.id, t.hd.dataset.id);
    };
    ana.querySelectorAll("#k-saha [data-id], #k-liste [data-id]").forEach((el) => el.addEventListener("pointerdown", (e) => {
      if (e.button || s || (e.pointerType !== "mouse" && !el.closest("#k-saha"))) return;
      s = { id: el.dataset.id, el, x: e.clientX, y: e.clientY, pid: e.pointerId, h: null, hd: null, kay: e.pointerType !== "mouse" && el.classList.contains("k-yd") };
      if (el.hasPointerCapture && el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      addEventListener("pointermove", yurut); addEventListener("pointerup", bitir); addEventListener("pointercancel", bitir);
    }));

    C.kadroTasi = yerSec;
    if (C._tasiBekle && byId.has(C._tasiBekle)) { const id = C._tasiBekle; C._tasiBekle = null; setTimeout(() => yerSec(id), 60); }
    C.kimlikleriBoya();
    C.anaGuncelle(v); yerlestir();
    C.hazir();
  };
})();
