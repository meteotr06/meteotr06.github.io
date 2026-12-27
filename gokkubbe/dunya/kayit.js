/* KAYIT DOSYASI (1.0, parca 7): oyunun bu cihazdaki butun kaydi (canoyun_dunya_ ile baslayan anahtarlar) tek metin olur; baska cihaza tasinir, geri yuklenir.
   Anahtarlarin bicimine dokunulmaz: ne okunduysa o yazilir. Geri yuklerken once dosyanin tamami denetlenir; sonra eski kayit yedek anahtara konur; ancak ondan sonra yazilir. Yazma yarida kalirsa eski kayit geri konur.
   Hicbir yere gonderilmez. */
const ON = "canoyun_dunya_", YEDEK = "canoyun_yedek_dunya", TUR = "gokkubbe-kayit", BICIM = 1, EN = 12e6;
const Y = { bos: "Kaydedilecek ilerleme yok.", okunmadi: "Bu dosya okunamadı. Bir GÖKKUBBE kaydı değil.", baska: "Bu dosya bir GÖKKUBBE kaydı değil.", yeni: "Bu kayıt daha yeni bir sürümle alınmış. Önce oyunu güncelle, sonra yeniden dene.", eski: "Bu kaydın biçimi tanınmıyor. Geri yüklenmedi.", yarim: "Kayıt dosyası eksik ya da değişmiş. Dosyayı yeniden al, sonra dene.", bosDosya: "Bu dosyada kayıt yok.", yedekYok: "Dönülecek önceki kayıt yok.", yer: "Bu cihazda kayıt için yer kalmadı. Eski kaydın yerinde duruyor.", kapali: "Tarayıcı kayda izin vermiyor. Gizli penceredeysen normal pencerede aç." };
const depo = () => { try { return window.localStorage; } catch (e) { return null; } }, bizim = (a) => typeof a === "string" && a.startsWith(ON);
const oku = () => { const L = depo(), o = {}; if (!L) return null; const A = []; for (let i = 0; i < L.length; i++) { const a = L.key(i); if (bizim(a)) A.push(a); } for (const a of A.sort()) o[a] = L.getItem(a); return o; };
/* dosyanin butunlugu icin 106 bitlik ozet (bozulmayi yakalar, sifre degildir) */
const oz1 = (s, t) => { let a = 0xdeadbeef ^ t, b = 0x41c6ce57 ^ t; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(16).padStart(14, "0"); };
const ozet = (k) => { const s = JSON.stringify(Object.keys(k).sort().map((a) => [a, k[a]])); return oz1(s, 0) + oz1(s, 7); };
export function disaAl() { const k = oku(); if (!k || !Object.keys(k).length) return ""; let s = ""; try { s = SURUM; } catch (e) { /* surum bilinmiyor */ } return JSON.stringify({ tur: TUR, bicim: BICIM, surum: String(s), tarih: new Date().toISOString().slice(0, 10), sayi: Object.keys(k).length, ozet: ozet(k), kayit: k }); }
/* yalniz bakar, hicbir sey yazmaz: { ok, neden, kayit } */
export function denetle(metin) {
  const h = (neden) => ({ ok: false, neden }); if (typeof metin !== "string" || !metin.trim() || metin.length > EN) return h(Y.okunmadi); let j; try { j = JSON.parse(metin.replace(/^\uFEFF/, "")); } catch (e) { return h(metin.includes(TUR) ? Y.yarim : Y.okunmadi); }
  if (!j || typeof j !== "object" || Array.isArray(j) || j.tur !== TUR) return h(Y.baska); if (!Number.isInteger(j.bicim) || j.bicim < 1) return h(Y.eski); if (j.bicim > BICIM) return h(Y.yeni);
  const k = j.kayit; if (!k || typeof k !== "object" || Array.isArray(k)) return h(Y.yarim); const A = Object.keys(k); if (!A.length) return h(Y.bosDosya); if (A.some((a) => !/^canoyun_dunya_[\w.:-]{0,80}$/.test(a) || typeof k[a] !== "string") || j.sayi !== A.length || j.ozet !== ozet(k)) return h(Y.yarim); return { ok: true, neden: "", kayit: k, tarih: j.tarih, surum: j.surum };
}
export function iceAl(metin) {
  let d; kilit = null; try { d = denetle(metin); } catch (e) { return { ok: false, neden: Y.okunmadi }; } if (!d.ok) return { ok: false, neden: d.neden }; const L = depo(), eski = oku(); if (!L || !eski) return { ok: false, neden: Y.kapali };
  /* 1) eski kayit yedege. Yedek yazilamiyorsa hic baslanmaz */
  if (Object.keys(eski).length) try { L.setItem(YEDEK, JSON.stringify({ tarih: new Date().toISOString(), kayit: eski })); } catch (e) { return { ok: false, neden: Y.yer }; }
  /* 2) yaz, geri okuyup karsilastir; olmazsa eskisini geri koy */
  try { yer(L, d.kayit, eski); const s = oku(); if (ozet(s) !== ozet(d.kayit)) throw new Error("tutmadi"); } catch (e) { try { yer(L, eski, d.kayit); } catch (h) { /* yedek anahtarda duruyor */ } return { ok: false, neden: Y.yer }; }
  kilitle(d.kayit); return { ok: true, neden: "" };
}
/* YUKLENEN KAYDI ESKI OYUN EZMESIN: bellekteki kariyer hala eski kayittir; mola, sonuc ekrani ve sayfa kapanirken (sefer.js: pagehide) bir kez daha yazilir ve yeni kaydin ustune cikardi.
   Yukleme bitince bu sayfa oyun kaydina artik YAZAMAZ, birazdan yenilenir. Ikinci guvence: sayfa kapanirken kayit yuklenenle karsilastirilir, farkliysa geri konur. Acik kalmis obur oyun sekmesi de yazmayi birakip yenilenir. */
let kilit = null, asil = null;   /* kilit: { k: yuklenen kayit; obur sekmede null: yalniz yazma durur, hicbir sey geri konmaz } */
function kilitle(k) {
  const L = depo(); if (!L) return; kilit = { k };
  if (!asil) { try { const P = Object.getPrototypeOf(L); if (Object.prototype.hasOwnProperty.call(P, "setItem")) { asil = { P, s: P.setItem, r: P.removeItem }; P.setItem = function (a, v) { if (kilit && bizim(String(a)) && this === depo()) return; return asil.s.call(this, a, v); }; P.removeItem = function (a) { if (kilit && bizim(String(a)) && this === depo()) return; return asil.r.call(this, a); }; } else asil = {}; } catch (e) { asil = {}; }
    const son = () => { if (!kilit || !kilit.k) return; const c = kilit; kilit = null; try { const s = oku(); if (s && ozet(s) !== ozet(c.k)) yer(L, c.k, s); } catch (e) { /* yer yok: yedek duruyor */ } kilit = c; }; try { for (const o of ["pagehide", "beforeunload"]) addEventListener(o, son); setTimeout(() => { if (kilit) location.reload(); }, 2500); } catch (e) { /* sinama ortami */ } }
}
/* once yazilir, dosyada olmayanlar en son silinir: yarida kapanirsa kayit eksilmez */
function yer(L, yeni, eski) { for (const a in yeni) if (L.getItem(a) !== yeni[a]) L.setItem(a, yeni[a]); for (const a in eski) if (!(a in yeni)) L.removeItem(a); }
/* son geri yuklemeyi geri alir. Iki kayit yer degistirir: yanlislikla basilirsa bir daha basilinca geri doner */
const yedek = () => { try { const y = JSON.parse(depo().getItem(YEDEK)); return y && y.kayit && typeof y.kayit === "object" && Object.keys(y.kayit).length && Object.entries(y.kayit).every(([a, v]) => bizim(a) && typeof v === "string") ? y : null; } catch (e) { return null; } };
export function geriAl() {
  kilit = null; const L = depo(), y = yedek(); if (!L) return { ok: false, neden: Y.kapali }; if (!y) return { ok: false, neden: Y.yedekYok }; const s = oku(), ham = L.getItem(YEDEK);
  try { L.setItem(YEDEK, JSON.stringify({ tarih: new Date().toISOString(), kayit: s })); yer(L, y.kayit, s); if (ozet(oku()) !== ozet(y.kayit)) throw new Error("tutmadi"); } catch (e) { try { yer(L, s, y.kayit); L.setItem(YEDEK, ham); } catch (h) { /* yer yok */ } return { ok: false, neden: Y.yer }; }
  kilitle(y.kayit); return { ok: true, neden: "" };
}
/* tarayici yer acmak icin kaydi silmesin: ilk ucus bitince istenir (acilista istenirse bazi tarayicilar soru penceresi acar) */
let istendi = false; export async function kaliciIste() { if (istendi) return true; istendi = true; try { const s = navigator.storage; if (!s || !s.persist) return false; return (s.persisted && await s.persisted()) || await s.persist(); } catch (e) { return false; } }
export function bagla(D) { try { geriDugme(); } catch (e) { /* olsun */ } try { addEventListener("storage", (e) => { if (e.key === YEDEK && e.newValue && !kilit) { kilitle(null); setTimeout(() => location.reload(), 600); } }); } catch (e) { /* olsun */ } try { const s = document.body.classList; new MutationObserver(() => { if (!istendi && s.contains("bitti") && D.G0 && D.G0.zafer) kaliciIste(); }).observe(document.body, { attributes: true, attributeFilter: ["class"] }); } catch (e) { /* olsun */ } }
/* dosyayi indirir (arayuz.js kendi dugmesini kullanir; o yoksa buradan). Doner: indirilecek kayit var miydi */
export function indir() { const m = disaAl(); if (!m) return false; const a = document.createElement("a"), u = URL.createObjectURL(new Blob([m], { type: "application/json" })); a.href = u; a.download = "gokkubbe-kaydim.json"; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); return true; }
/* Ayarlar > Kayit: onceki kayda donme dugmesi. Yalniz donulecek kayit varken gorunur; arayuz.js'in kendi dugmelerinin yanina eklenir */
function geriDugme() {
  const k = document.querySelector("#kayitKoy"), n = document.querySelector("#kayitNot"); if (!k || !n || document.querySelector("#kayitGeri")) return; const b = document.createElement("button"); b.id = "kayitGeri"; b.textContent = "Önceki kayda dön"; k.after(b); const bak = () => { b.hidden = !yedek(); }; bak();
  b.addEventListener("click", () => { n.textContent = "Son geri yüklemeden önceki kaydın geri gelir. "; const e = document.createElement("button"); e.textContent = "Evet, önceki kayda dön"; e.addEventListener("click", () => { const r = geriAl(); n.textContent = r.ok ? "Önceki kaydın geri geldi. Oyun yenileniyor." : r.neden; if (r.ok) setTimeout(() => location.reload(), 900); }); n.append(e); }); for (const x of document.querySelectorAll("#kayitSekme,#molaAyar")) x.addEventListener("click", bak);
}
window.KAYIT = { disaAl, indir, iceAl, denetle, geriAl, kaliciIste, YEDEK };
