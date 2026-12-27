

(() => {
  const C = window.C;
   
  const YER = { KL: [50, 88.5], SLB: [13, 66], STP: [50, 71], SGB: [87, 66], DOS: [50, 52], OS: [50, 50], OOS: [50, 32.5], SLK: [14, 29], SGK: [86, 29], SNT: [50, 12.5] };
  const tr = (n, d) => n.toLocaleString("tr-TR", { minimumFractionDigits: d, maximumFractionDigits: d });
   
  const olcek = (ad, n, soz) => `<div class="k-olcek"><span class="k-olcek-bas"><span class="e13 ince">${ad}</span><span>${soz ? `<span class="e13 ince">${C.kacis(soz)}</span>` : ""}<b>${Math.round(n)}</b></span></span>
    <span class="k-cubuk ${n < (ad === "Kondisyon" ? 70 : 50) ? "az" : "iyi"}" aria-hidden="true"><i style="width:${Math.max(0, Math.min(100, n))}%"></i></span></div>`;
  const yok = (p) => (p.ceza > 0 ? `${p.ceza} maç cezalı` : `${p.sakat} hafta ${p.hasta ? "hasta" : "sakat"}`);
   
  const sezonHtml = (p, d) => {
    const say = [`${p.mac} maç`, p.gol || p.mevki !== "KL" ? `${p.gol} gol` : "", p.asist || p.mevki !== "KL" ? `${p.asist} asist` : ""].filter(Boolean).join(" · ");
    return `<div class="k-sezon"><p class="etiket">Bu sezon</p>
      <p class="k-sezon-ust"><span>${p.mac ? say : "Henüz maça çıkmadı"}</span>${d.puan ? `<span class="k-ort"><b>${tr(d.puan.ort, 2)}</b><span class="e13 ince">ortalama puan</span></span>` : ""}</p>
      ${d.puan ? `<ol class="k-puan" aria-label="Son maçlarının puanı">${d.puan.son.map((x) => `<li aria-label="${x.h}. hafta, ${C.kacis(x.rakip)}: ${tr(x.v, 1)}"><img src="${C.arma(x.rakipId)}" alt=""><b class="${x.v >= 7 ? "iyi-yazi" : x.v < 6 ? "uyari-yazi" : ""}">${tr(x.v, 1)}</b></li>`).join("")}</ol>${d.puan.n < p.mac ? `<p class="e13 ince">${p.mac - d.puan.n} maçta çok kısa oynadı, puan verilmedi.</p>` : ""}` : ""}</div>`;
  };
   
  const sozUyari = (d) => {
    const u = d.uzat, s = d.sozlesme; if (!s) return "";
    const uyari = s.kalan <= 0 ? "Sözleşmesinin son sezonu: uzatmazsan sezon sonunda ayrılır." : s.kalan === 1 ? "Gelecek sezon son sezonu." : "";
    return uyari ? `<p class="e13 ${s.kalan <= 0 ? "uyari-yazi" : "ince"} k-soz">${uyari}${u && !u.olur ? ` ${C.kacis(C.yazi(u.sebep))}` : ""}</p>` : "";
  };
  const sozHtml = (d, sec) => {
    const u = d.uzat; if (!d.sozlesme) return "";
    return `${u && u.olur && u.secenek.length > 1 ? `<div class="dilim k-uzat" role="group" aria-label="Kaç sezon uzatılsın?">${u.secenek.map((x) => `<button type="button" data-sure="${x.sure}" aria-pressed="${x.sure === sec}">${x.sure} sezon</button>`).join("")}</div>` : ""}`;
  };
  const gucHtml = (b, k) => `<span class="guc"><b>${b}</b><small>${k}</small></span>`;

  C.kadro = async () => {
    const [v] = await Promise.all([C.veri(), C.yuzHizaBekle()]);
    C.vurguKur(v.biz.renkler[0]);
    C.ustKur("kadro", v);
    const biz = v.biz, liste = v.kadro.liste;
    const byId = new Map(liste.map((p) => [p.id, p]));
    const ilk = biz.ilk11.map((y) => ({ y, p: byId.get(y.oyuncuId) })).filter((x) => x.p);
    const ilkSet = new Set(ilk.map((x) => x.p.id));
    const yedek = liste.filter((p) => !ilkSet.has(p.id)).sort((a, b) => (a.sakat > 0) - (b.sakat > 0) || b.reytingAnlik - a.reytingAnlik);
    const forma = (mevki) => C.forma(biz.id, mevki === "KL" ? "kl" : "ev");
    const oynayamaz = liste.filter((p) => p.sakat > 0);
    const yasOrt = liste.reduce((t, p) => t + p.yas, 0) / liste.length;

     
    document.getElementById("kadro-bas").innerHTML = `<h1 class="gizli-bas">Kadro</h1><div class="k-serit"><p class="kadro-ozet">
        <button class="k-neden-ac" type="button" aria-expanded="false" aria-controls="k-neden"><b class="sayi-k">${C.kacis(biz.ilk11GucYazi)}</b><span class="e13 ince">ilk 11 gücü ${C.simge.asagi}</span></button>
        ${oynayamaz.length ? `<button class="k-oyn-ac" type="button" aria-expanded="false" aria-controls="k-oynamaz"><b class="sayi-k uyari-yazi">${oynayamaz.length}</b><span class="e13 ince">oynayamaz ${C.simge.asagi}</span></button>` : '<span class="k-oyn-yok"><b class="sayi-k">0</b><span class="e13 ince">oynayamaz</span></span>'}
        <button class="k-tk-ac" type="button" aria-expanded="false" aria-controls="k-taktik"><b class="sayi-k">${C.kacis(biz.dizilis)}</b><span class="e13 ince">taktik ${C.simge.asagi}</span></button></p>
      <div class="k-kur" id="k-taktik" hidden><button type="button" data-diz aria-haspopup="dialog"><small>Diziliş</small><b>${C.kacis(biz.dizilis)}</b></button><button type="button" data-stil aria-haspopup="dialog"><small>Oyun stili</small><b>${C.kacis(C.motorVeri ? C.stilBak().ad : "Dengeli oyun")}</b></button><button type="button" data-eniyi><small>Yardımcı</small><b>En iyi 11</b></button></div></div>
      <p class="e13 ince guc-neden" id="k-neden" hidden>${C.kacis(biz.gucNeden)}<br>Yaş ortalaması ${C.fmt(yasOrt)}<span class="k-yd-sar"><button class="k-yd-ac" type="button">${yedek.length} yedeği gör</button></span></p>
      <div class="cizgili ilk11 k-oynamaz" id="k-oynamaz" hidden></div>`;
    { const nb = document.querySelector(".k-neden-ac"), nl = document.getElementById("k-neden"); nb.addEventListener("click", () => { nl.hidden = !nl.hidden; nb.setAttribute("aria-expanded", String(!nl.hidden)); });
       
      const tb = document.querySelector(".k-tk-ac"), tl = document.getElementById("k-taktik"); tb.addEventListener("click", () => { tl.hidden = !tl.hidden; tb.setAttribute("aria-expanded", String(!tl.hidden)); });
      document.querySelector(".kadro-ozet").addEventListener("click", (e) => { const t = e.target.closest("[aria-controls]"); if (t && t.getAttribute("aria-expanded") === "true") document.querySelectorAll('.kadro-ozet > [aria-expanded="true"]').forEach((b) => { if (b !== t) b.click(); }); });
      document.querySelector(".k-yd-ac").addEventListener("click", () => document.querySelector("#k-saha .k-kulube").scrollIntoView({ block: "end", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })); }

     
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
    <div class="k-kulube"><p class="etiket">Yedekler</p><div>${yedek.map((p) => `<button type="button" class="k-yd${p.sakat > 0 ? " sakat" : ""}" data-id="${p.id}" aria-label="${C.kacis(p.ad)}, yedek, ${C.kacis(C.MEVKI[p.mevki] || p.mevkiAd)}, bugünkü güç ${p.reytingAnlik}${p.sakat > 0 ? ", oynayamaz" : ""}">${karo(p, p.mevki, p.reytingAnlik, false)}</button>`).join("")}</div></div>`;
     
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
      const sh = document.querySelector("#k-saha .k-saha"); if (!sh) return; const a = sh.getBoundingClientRect();
      sh.querySelectorAll(".k-oy-alt").forEach((e) => { const r = e.getBoundingClientRect(), d = r.right > a.right - 5 ? a.right - 5 - r.right : r.left < a.left + 5 ? a.left + 5 - r.left : 0; if (d) e.style.transform = `translateX(${d.toFixed(1)}px)`; });
    });

     
    let oneri = null;
    yedek.filter((p) => !(p.sakat > 0)).forEach((p) => {
      ilk.filter((x) => C.HAT[x.y.mevkiYuvasi] === C.HAT[p.mevki]).forEach((x) => {
        const fark = p.reytingAnlik - x.p.reytingYuvada;
        if (fark > 0 && (!oneri || fark > oneri.fark)) oneri = { p, x, fark };
      });
    });
    const notlar = [
      ...ilk.filter((x) => x.p.sakat > 0).map((x) => `${C.Soyad(x.p.ad)} ilk 11’de ama ${x.p.sakat} hafta oynayamaz.`),
      oneri ? `Yedekteki ${C.Soyad(oneri.p.ad)} bugün ${oneri.p.reytingAnlik}; ilk 11’de aynı hatta oynayan ${C.Soyad(oneri.x.p.ad)} ${oneri.x.p.reytingYuvada}.` : "",
    ].filter(Boolean);
     
    const disi = ilk.filter((x) => x.p.reytingYuvada < x.p.reytingAnlik).sort((a, b) => (b.p.reytingAnlik - b.p.reytingYuvada) - (a.p.reytingAnlik - a.p.reytingYuvada));
    if (disi.length) document.getElementById("k-neden").append(` Kendi yerinde oynamayanlar: ${disi.slice(0, 3).map((x) => `${C.soyad(x.p.ad)} −${x.p.reytingAnlik - x.p.reytingYuvada}`).join(", ")}.`);
     
    if (!notlar.length && !disi.length) {
      const yor = ilk.filter((x) => x.p.kondHam < 75).sort((a, b) => a.p.kondHam - b.p.kondHam)[0], ye = yor && yedek.filter((p) => !(p.sakat > 0) && p.mevki === yor.y.mevkiYuvasi && p.kondHam > yor.p.kondHam + 10).sort((a, b) => b.reytingAnlik - a.reytingAnlik)[0];
      if (yor) notlar.push(`En yorgun oyuncun ${C.soyad(yor.p.ad)}, kondisyonu ${yor.p.kondisyon}.${ye ? ` Dinlendirirsen yerine ${C.soyad(ye.ad)} var: bugün ${ye.reytingAnlik}, kondisyonu ${ye.kondisyon}.` : ""}`);
    }

     
    const satir = (p, mevkiY, buyuk) => {
      const dur = p.sakat > 0 ? `<span class="uyari-yazi">${yok(p)}</span>` : `kondisyon ${p.kondisyon}`;
      return `<button type="button" class="satir oyuncu k-satir${p.sakat > 0 ? " sakat" : ""}" data-id="${p.id}">
        ${C.yuzNo(p, C.kimlikHtml(p.numara, forma(mevkiY)))}
        <span class="satir-orta"><span class="satir-ad">${C.kacis(p.ad)}</span>
        <span class="satir-alt e13">${C.kacis(C.MEVKI[mevkiY] || p.mevkiAd)} · ${p.yas} yaş · ${dur}</span></span>
        ${gucHtml(buyuk, p.reytingTaban)}</button>`;
    };
     
    const oynL = document.getElementById("k-oynamaz"), oynB = document.querySelector(".k-oyn-ac");
    if (oynB) { oynL.innerHTML = oynayamaz.map((p) => satir(p, p.mevki, p.reytingAnlik)).join(""); const ac = (d) => { oynL.hidden = !d; oynB.setAttribute("aria-expanded", String(d)); }; oynB.addEventListener("click", () => ac(oynL.hidden)); if (C.rota().alt === "oynayamaz") ac(true); }
    const gruplar = ["Kaleci", "Defans", "Orta saha", "Hücum"].map((g) => {
      const l = ilk.filter((x) => C.HAT[x.y.mevkiYuvasi] === g);
      return l.length ? `<p class="etiket ilk11-grup">${g}</p>` + l.map((x) => satir(x.p, x.y.mevkiYuvasi, x.p.reytingYuvada)).join("") : "";
    }).join("");
    document.getElementById("k-liste").innerHTML = `${notlar.length ? `<div class="yardimci k-yardimci"><span class="etiket">Yardımcı</span><span>${notlar.map((n) => `<span>${C.kacis(n)}</span>`).join(" ")}</span></div>` : ""}
      <section class="k-profil" id="k-profil" aria-label="Seçilen oyuncu" aria-live="polite"></section>
      <div class="k-listeler"><div class="bolum-bas"><span class="etiket">İlk 11</span><span class="etiket">bugün · normal</span></div>
      <div class="cizgili ilk11">${gruplar}</div>
      <div class="bolum-bas k-yedek-bas"><span class="etiket">Yedekler · ${yedek.length} oyuncu</span><span class="etiket">bugün · normal</span></div>
      <div class="cizgili ilk11">${yedek.map((p) => satir(p, p.mevki, p.reytingAnlik)).join("")}</div></div>`;

     
    document.querySelectorAll(".k-kart-kutu:not(.kunye-kutu)").forEach((e) => e.remove());  
    const kutu = document.createElement("div");
    kutu.className = "k-kart-kutu";
    document.body.appendChild(kutu);
    let kapatZaman = 0, donus = null, raf = 0;
    const kapat = () => {
      cancelAnimationFrame(raf);
      kutu.classList.remove("acik");
      clearTimeout(kapatZaman);
      kapatZaman = setTimeout(() => { if (!kutu.classList.contains("acik")) kutu.innerHTML = ""; }, 280);
      if (donus && donus.isConnected) donus.focus();
    };
     
    const yuvaOf = (id) => { const x = ilk.find((k) => k.p.id === id); return x ? x.y.mevkiYuvasi : null; };
    const kimlikYazi = (p) => `${p.numara ? `${p.numara} numara · ` : ""}${C.kacis(p.mevkiAd)} · ${p.yas} yaş · ${C.kacis(p.ulke)}<span data-fizik></span>`;
     
    const hatiraHtml = (p) => { const M = window.CB && window.CB.M, L = M && M.hatira ? M.hatira(p.id).slice(0, 3) : []; return (M && M.altyapidan && M.altyapidan(p.id) ? '<p class="k-durum">Altyapıdan çağrıldı. Eksiğin kapanınca altyapıya döner.</p>' : "") + (L.length ? `<div class="tr-ayni"><p class="etiket">Hatırladıkları</p><ol>${L.map((x) => `<li><span>${C.kacis(x.metin)}</span></li>`).join("")}</ol></div>` : ""); };
     
    const gucCumle = (p, m) => {
      const bugun = m ? p.reytingYuvada : p.reytingAnlik, f = bugun - p.reytingTaban; if (!f) return "Bugün normal gücünde.";
      const M = window.CB && window.CB.M, o = M && M.OYUNCU.get(p.id), d = o && M.dokum ? M.dokum(o) : null, y = f < 0 ? -1 : 1;
      const S = { yer: ["kendi mevkisinde oynamadığı için", "yeri ona uyduğu için"], kond: ["yorgun olduğu için", "dinç olduğu için"], kes: ["maç ritmi düşük olduğu için", "maç ritmi yerinde olduğu için"], moral: ["morali bozuk olduğu için", "morali yüksek olduğu için"], form: ["formu düşük olduğu için", "formu iyi olduğu için"], ek: ["prim ve konuşmanın etkisiyle", "prim ve konuşmanın etkisiyle"] };
      const P = d ? [["yer", m ? p.reytingYuvada - p.reytingAnlik : 0], ...["kond", "kes", "moral", "form", "ek"].map((k) => [k, d[k] || 0])].filter((x) => x[1] * y > 0).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])) : [];
      return `Normalden ${Math.abs(f)} ${f < 0 ? "düşük" : "yüksek"}${P.length ? `, en çok ${S[P[0][0]][y < 0 ? 0 : 1]}` : ""}.`;
    };
    const kartHtml = (p, d, sec) => {
      const S = d.uzat && d.uzat.olur ? d.uzat.secenek : [], uz = S.find((q) => q.sure === sec) || S[0], m = yuvaOf(p.id);
      const bugun = m ? p.reytingYuvada : p.reytingAnlik, yer = m && p.reytingYuvada !== p.reytingAnlik;
      return { uz, html: `<div class="k-kart-guc">
            <span><b>${bugun}</b><span class="e13 ince">bugünkü gücü${m ? ` · ${C.kacis(C.kucuk(C.MEVKI[m]))}` : ""}</span></span></div>
          <details class="k-guc-neden"><summary><span>${gucCumle(p, m)}</span>${C.simge.asagi}</summary><dl class="tr-ozet"><div><dt>Normal gücü</dt><dd>${p.reytingTaban}</dd></div><div><dt>Bugün, kendi mevkisinde</dt><dd>${p.reytingAnlik}</dd></div>${yer ? `<div><dt>Bugün, ${C.kacis(C.kucuk(C.MEVKI[m]))} olarak</dt><dd>${p.reytingYuvada}</dd></div>` : ""}</dl></details>
          ${p.sakat > 0 ? `<p class="k-durum uyari-yazi">Oynayamaz: ${yok(p)}</p>` : ""}
          <div class="k-olcekler">${olcek("Form", p.form, p.formAd)}${olcek("Moral", p.moral, p.moralAd)}${olcek("Kondisyon", p.kondisyon)}</div>
          ${sezonHtml(p, d)}
          ${sozUyari(d)}
          ${hatiraHtml(p)}
          <dl class="tr-ozet">${d.sozlesme && !(window.CB && window.CB.M && window.CB.M.altyapidan && window.CB.M.altyapidan(p.id)) ? `<div><dt>Sözleşmesi</dt><dd>${C.kacis(C.yazi(d.sozlesme.yazi))}</dd></div>` : ""}<div><dt>Bugünkü bedeli</dt><dd>${C.kacis(C.yazi(d.bedel))}</dd></div></dl>
          ${sozHtml(d, uz && uz.sure)}
          ${p.sakat > 0 && !m ? "" : `<div class="tr-alt"><button class="k-tasi-ac" type="button" data-tasi>${m ? "Yerini değiştir" : "Sahaya al"}</button></div>`}
          ${uz ? `<div class="tr-alt"><button class="ana" type="button" data-uzat><span class="ana-yazi"><span class="ana-ad">Sözleşmeyi uzat</span><span class="ana-alt">${uz.yaz} yazına kadar · haftalık ${C.kacis(uz.maas)}</span></span><span class="ana-ok">${C.simge.ileri}</span></button></div>` : ""}` };
    };
    const kartBagla = (kok, p, uz, yenile, once) => {
      C.kimlikleriBoya(kok);
      const fz = kok.querySelector("[data-fizik]"); if (fz) C.fizik(p.id).then((y) => { if (y && fz.isConnected) fz.textContent = ` · ${y}`; });
      kok.querySelectorAll("[data-sure]").forEach((b) => b.addEventListener("click", () => yenile(+b.dataset.sure)));
      const ts = kok.querySelector("[data-tasi]"); if (ts) ts.addEventListener("click", () => { once(); yerSec(p.id); });
      const uzD = kok.querySelector("[data-uzat]"); if (uzD) uzD.addEventListener("click", () => {
        const r = C.sozlesmeUzat(p.id, uz.sure);
        if (r.tamam) C.bildir("Sözleşme uzadı", `${C.Soyad(p.ad)}: ${r.bitisYazi}, haftalık ${r.maasYazi}.`); else C.bildir("Uzatılamadı", C.yazi(r.sebep));
        yenile();
      });
    };
    const genis = matchMedia("(min-width: 1000px)");
    const profil = (id, sec) => {
      const p = byId.get(id), d = C.oyuncuDosya(id), el = document.getElementById("k-profil"); if (!p || !d || !el) return; C.kadroSecili = id; const { html, uz } = kartHtml(p, d, sec);
      el.innerHTML = `<div class="k-pr-bas"><span class="k-pr-yuz">${C.yuz(p, "yuz-vit") || `<span class="yuz yuz-vit vit-forma"><img src="${C.formaUrl(biz.id, p.mevki === "KL" ? "kl" : undefined)}" alt=""></span>`}</span>
        <span class="k-pr-ad"><small>${C.kacis(p.ad.endsWith(C.soyad(p.ad)) ? p.ad.slice(0, -C.soyad(p.ad).length).trim() : "")}</small><b>${C.kacis(C.Soyad(p.ad))}</b><span class="e13 ince">${kimlikYazi(p)}</span></span></div>${html}`;
      kartBagla(el, p, uz, (sn) => profil(id, sn), () => {});
      document.querySelectorAll("#k-saha [data-id]").forEach((e) => e.classList.toggle("bakilan", e.dataset.id === id));
    };
    const kartAc = (id, kaynak, sec) => {
      const p = byId.get(id), d = C.oyuncuDosya(id);
      if (!p || !d) return;
      if (kaynak) donus = kaynak;
      clearTimeout(kapatZaman);
      const acik = kutu.classList.contains("acik"), y = acik ? kutu.querySelector(".k-kart").scrollTop : 0, { html, uz } = kartHtml(p, d, sec);
      kutu.innerHTML = `<div class="k-perde" data-kapat></div>
        <div class="k-kart tr-kart k-oyuncu" role="dialog" aria-modal="true" aria-label="Oyuncu kartı: ${C.kacis(p.ad)}">
          <div class="k-kart-bas">${C.yuz(p, "yuz-b") || C.kimlikHtml(p.numara, forma(yuvaOf(id) || p.mevki))}
            <span class="satir-orta"><span class="k-kart-ad">${C.kacis(p.ad)}</span><span class="e13 ince">${kimlikYazi(p)}</span></span>
            <button class="geri k-kapat" type="button" data-kapat aria-label="Kapat">${C.simge.kapat}</button></div>
          ${html}
        </div>`;
      kutu.querySelectorAll("[data-kapat]").forEach((b) => b.addEventListener("click", kapat));
      kartBagla(kutu, p, uz, (sn) => kartAc(id, null, sn), () => { donus = null; kapat(); });
       
      if (acik) { const kr = kutu.querySelector(".k-kart"); kr.style.transition = "none"; kr.scrollTop = y; kutu.querySelector(sec ? `[data-sure="${uz ? uz.sure : ""}"]` : ".k-kapat")?.focus({ preventScroll: true }); return; }
       
      raf = requestAnimationFrame(() => { const k = kutu.querySelector(".k-kapat"); if (!k) return; kutu.classList.add("acik"); k.focus(); });
    };
    document.addEventListener("keydown", (e) => { if (e.key !== "Escape" || !kutu.isConnected) return; if (kutu.classList.contains("acik")) kapat(); else if (secili) birak(); });
    document.querySelectorAll("main [data-id]").forEach((b) => b.addEventListener("click", () => { if (performance.now() - birakti < 300) return; if (secili) { if (b.dataset.id === secili) birak(); else yerDegis(secili, b.dataset.id); return; } if (genis.matches && b.closest("#k-saha")) profil(b.dataset.id); else kartAc(b.dataset.id, b); }));

     
    const ana = document.getElementById("c-ana"), serit = document.getElementById("k-tasi"), kendiSahada = (id) => ilkSet.has(id), olurMu = (a, b) => a !== b && (kendiSahada(a) || kendiSahada(b));
    let secili = null, birakti = -1e9, s = null;
     
    const sonSoz = C.kSoz || null; C.kSoz = null; const haber = async (b, m) => { C.kSoz = genis.matches ? null : [b, m]; await C.kadro(); if (genis.matches) C.bildir(b, m); };
    if (sonSoz) { serit.classList.add("haber"); setTimeout(() => serit.classList.remove("haber"), 6000); }
    const seritYaz = () => {
      serit.classList.toggle("seciyor", !!secili); serit.classList.toggle("bos", !secili && !sonSoz && !C.tasiGeriVar());
      serit.innerHTML = secili ? `<span><b>${C.kacis(C.Soyad(byId.get(secili).ad))}</b> ${kendiSahada(secili) ? "kiminle yer değişsin? Oyuncuya dokun." : "kimin yerine girsin? Sahadaki oyuncuya dokun."}</span><button type="button" data-birak>Vazgeç</button>`
        : `<span>${sonSoz ? `<b>${sonSoz[0]}</b><br>${sonSoz[1]}` : "Yer değiştirmek için oyuncuyu sürükle."}</span>${C.tasiGeriVar() ? '<button type="button" data-geri>Geri al</button>' : ""}`;
      const v1 = serit.querySelector("[data-birak]"), g1 = serit.querySelector("[data-geri]"); if (v1) v1.addEventListener("click", birak);
      if (g1) g1.addEventListener("click", async () => { const r = C.tasiGeriAl(); if (!r) return; await haber("Geri alındı", gucSoz(r)); });
    };
    const gucSoz = (r) => (r.once === r.sonra ? `İlk 11 gücü aynı: ${r.sonra}.` : `İlk 11 gücü ${r.once} → ${r.sonra}.`);
    const isaretle = (id) => ana.querySelectorAll("[data-id]").forEach((e) => { e.classList.toggle("secili", e.dataset.id === id); e.classList.toggle("olmaz", !!id && e.dataset.id !== id && !olurMu(id, e.dataset.id)); });
    const birak = () => { secili = null; isaretle(null); seritYaz(); };
    const yerSec = (id) => { secili = id; isaretle(id); seritYaz(); const h = document.querySelector("#k-saha .k-saha"), r = h.getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight * .5) h.scrollIntoView({ block: "center" }); };
    const yerDegis = async (a, b) => {
      if (!olurMu(a, b)) { C.bildir("Sahadan birini seç", "İki yedek birbirinin yerine geçemez."); return; }
      const r = C.tasi(a, b); birak(); if (!r.tamam) { C.bildir("Yer değişmedi", r.sebep); return; }
      await haber("Yer değişti", gucSoz(r));
      document.querySelectorAll("#k-saha [data-id]").forEach((e) => { if (e.dataset.id === a || e.dataset.id === b) e.classList.add("yeni"); });
    };
    seritYaz();
     
    const sonuc = async (r, bas) => { if (!r.tamam) { C.bildir("Değişmedi", r.sebep); return; } kapat(); await haber(bas, `${gucSoz(r)}${r.disi ? ` ${r.disi} oyuncu kendi yerinin dışında.` : " Herkes kendi yerinde."}`); };
    ana.querySelector("[data-eniyi]").addEventListener("click", () => sonuc(C.dizilisSec(v.biz.dizilis, true), "En iyi 11 kuruldu"));
     
    const yz = (x) => `${x > 0 ? "+" : "−"}%${String(Math.abs(Math.round(x * 10) / 10)).replace(".", ",")}`;
    const stilD = ana.querySelector("[data-stil]"), stilAc = (tazele) => {
      const t = C.stilBak(), r = t.rakip; donus = stilD; clearTimeout(kapatZaman);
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
    const dizD = ana.querySelector("[data-diz]"); dizD.addEventListener("click", () => {
      donus = dizD; clearTimeout(kapatZaman); const L = C.dizilisler(), en = Math.max(...L.map((d) => d.hamGuc));
      kutu.innerHTML = `<div class="k-perde" data-kapat></div><div class="k-kart tr-kart" role="dialog" aria-modal="true" aria-label="Diziliş seç"><div class="k-kart-bas"><span class="satir-orta"><span class="k-kart-ad">Diziliş</span><span class="e13 ince">Sayı, bu dizilişte kurabileceğin en iyi 11’in bugünkü gücü</span></span><button class="geri k-kapat" type="button" data-kapat aria-label="Kapat">${C.simge.kapat}</button></div>
        <div class="k-dizler">${L.map((d) => `<button type="button" data-ad="${d.ad}" aria-pressed="${d.secili}"><svg viewBox="0 0 100 112" aria-hidden="true">${d.noktalar.map(([x, y]) => `<circle cx="${x}" cy="${y + 6}" r="6"/>`).join("")}</svg><b>${C.kacis(d.ad)}</b><span>${d.guc}${d.hamGuc === en ? " · en güçlü" : ""}</span><small>${d.disi ? `${d.disi} kişi yeri dışında` : "herkes yerinde"}</small></button>`).join("")}</div></div>`;
      kutu.querySelectorAll("[data-kapat]").forEach((b) => b.addEventListener("click", kapat));
      kutu.querySelectorAll("[data-ad]").forEach((b) => b.addEventListener("click", () => { if (b.dataset.ad === v.biz.dizilis) { kapat(); return; } sonuc(C.dizilisSec(b.dataset.ad), `Diziliş ${b.dataset.ad}`); }));
      raf = requestAnimationFrame(() => { const k = kutu.querySelector(".k-kapat"); if (!k) return; kutu.classList.add("acik"); k.focus(); });
    });
    ana.querySelectorAll("#k-saha, #k-liste").forEach((b) => b.addEventListener("dragstart", (e) => e.preventDefault()));  
    const hedefBul = (x, y) => {
      for (const o of document.elementsFromPoint(x, y)) { const h = o.closest && o.closest("#k-saha [data-id], #k-liste [data-id]"); if (h && olurMu(s.id, h.dataset.id)) return h; }
      let en = null, ed = 56; document.querySelectorAll("#k-saha .k-oy").forEach((o) => { if (!olurMu(s.id, o.dataset.id)) return; const r = o.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y); if (d < ed) { ed = d; en = o; } }); return en;
    };
    const yurut = (e) => {
      if (!s || e.pointerId !== s.pid) return;
      if (!s.h) {
        if (Math.hypot(e.clientX - s.x, e.clientY - s.y) < 7) return;
        if (secili) birak(); s.h = document.createElement("div"); s.h.className = "k-hayalet"; s.h.style.setProperty("--kulup", sahaK.style.getPropertyValue("--kulup")); s.h.setAttribute("aria-hidden", "true");
        const g = s.el.querySelector(".k-karo, .kimlik, .yuz, img"); s.el.classList.add("kalkti"); s.h.innerHTML = `<b>${C.kacis(C.Soyad(byId.get(s.id).ad))}</b><span class="k-h-yazi"></span>`; if (g) s.h.prepend(g.cloneNode(true)); document.body.appendChild(s.h);
        const c0 = g && g.querySelector("canvas"), c1 = s.h.querySelector("canvas"); if (c0 && c1) c1.getContext("2d").drawImage(c0, 0, 0);
        document.body.classList.add("tasiyor"); isaretle(s.id);
        const kim = s.id;  
        document.querySelectorAll("#k-saha [data-id]").forEach((o) => { if (!olurMu(kim, o.dataset.id)) return; const r = C.tasiOnizle(kim, o.dataset.id); if (!r.sonra) { o.classList.add("olmaz"); return; } o.classList.add("uygun"); });
      }
      s.yat = (s.yat || 0) * .8 + Math.max(-14, Math.min(14, (e.clientX - (s.sx ?? e.clientX)) * 1.1)) * .2; s.sx = e.clientX;
      s.h.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`; s.h.style.setProperty("--yat", `${s.yat.toFixed(1)}deg`);
      { const q = s.h.querySelector(".k-h-yazi"), w = q.offsetWidth / 2 + 8; q.style.translate = `${Math.max(0, w - e.clientX) - Math.max(0, e.clientX + w - innerWidth)}px 0`; }  
      if (e.clientY < 90) scrollBy(0, -14); else if (e.clientY > innerHeight - 90) scrollBy(0, 14);
      const h = hedefBul(e.clientX, e.clientY); if (h === s.hd) return;
      if (s.hd) s.hd.classList.remove("hedef"); document.querySelectorAll(".k-fark").forEach((o) => o.remove()); s.hd = h; const y = s.h.querySelector(".k-h-yazi");
      if (h) { h.classList.add("hedef"); const r = C.tasiOnizle(s.id, h.dataset.id), F = (id) => { const f = r.yeni[id] - r.eski[id]; return `${C.Soyad(byId.get(id).ad)} ${f > 0 ? `+${f}` : f < 0 ? `−${-f}` : "0"}`; }; y.textContent = r.sonra ? `${F(s.id)} · ${F(h.dataset.id)}
11 gücü ${r.once} → ${r.sonra}` : r.olmaz; } else y.textContent = "";
    };
    const bitir = (e) => {
      if (!s || e.pointerId !== s.pid) return; const t = s; s = null; removeEventListener("pointermove", yurut); removeEventListener("pointerup", bitir); removeEventListener("pointercancel", bitir);
      if (!t.h) return; birakti = performance.now(); { const g = t.h.querySelector(".k-karo"), r = g && g.getBoundingClientRect(), k = t.el.getBoundingClientRect(); if (r && e.type === "pointerup") C.kBirak = { id: t.id, x: r.left + r.width / 2 - k.width / 2 + scrollX, y: r.top + scrollY }; if (e.type === "pointerup" && !t.hd && r && t.el.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) { C.kBirak = null; t.el.querySelector(".k-ic")?.animate([{ transform: `translate(${(r.left + r.width / 2 - k.left - k.width / 2).toFixed(1)}px, ${(r.top - k.top).toFixed(1)}px)` }, { transform: "none" }], { duration: 220, easing: "cubic-bezier(.2, .9, .25, 1)" }); } } t.h.remove(); t.el.classList.remove("kalkti"); if (t.hd) t.hd.classList.remove("hedef"); document.body.classList.remove("tasiyor"); isaretle(null); document.querySelectorAll("#k-saha .k-fark").forEach((o) => o.remove()); document.querySelectorAll("#k-saha .uygun").forEach((o) => o.classList.remove("uygun"));
      if (e.type === "pointerup" && t.hd) yerDegis(t.id, t.hd.dataset.id);
    };
    ana.querySelectorAll("#k-saha [data-id], #k-liste [data-id]").forEach((el) => el.addEventListener("pointerdown", (e) => {
      if (e.button || s || (e.pointerType !== "mouse" && !el.classList.contains("k-oy"))) return;
      s = { id: el.dataset.id, el, x: e.clientX, y: e.clientY, pid: e.pointerId, h: null, hd: null };
      if (el.hasPointerCapture && el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      addEventListener("pointermove", yurut); addEventListener("pointerup", bitir); addEventListener("pointercancel", bitir);
    }));

    { const kendi = C.kadroSecili && byId.has(C.kadroSecili) ? C.kadroSecili : [...ilk].sort((a, b) => b.p.reytingYuvada - a.p.reytingYuvada)[0]?.p.id; if (kendi) profil(kendi); }  
    C.kimlikleriBoya();
    C.anaGuncelle(v);
    C.hazir();
  };
})();
