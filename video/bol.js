// Böl, çoğalt, geri al / yinele ve altyazı dosyası. Çekimin kendisine dokunulmaz; yalnız hangi aralığın görüneceği değişir.
const A = window.ATOLYE, D = A.D, $ = (i) => document.getElementById(i);

// ---- saf bölüm (sinama/bol38.mjs bunları dener) ----
// Kaynaktaki t anından bölünce iki parçanın sınırları; iki yan da en az yarım saniye olmalı.
export const bolSinir = (kbas, kbit, sure, t, en = .5) => { const a = kbas || 0, b = kbit ?? sure; t = Math.round(t * 100) / 100; return t - a < en - 1e-6 || b - t < en - 1e-6 ? null : { bir: [kbas, t], iki: [t, kbit] }; };
const iki = (n, k = 2) => String(n).padStart(k, '0');
export const srtZaman = (s) => { const ms = Math.max(0, Math.round(s * 1000)); return `${iki(Math.floor(ms / 3600000))}:${iki(Math.floor(ms / 60000) % 60)}:${iki(Math.floor(ms / 1000) % 60)},${iki(ms % 1000, 3)}`; };
// Satırlar sırayla, üst üste binmeden ve videonun dışına taşmadan yazılır.
export function srtYap(L, T) { const S = L.filter((x) => x.m?.trim() && x.bas < T && x.son > x.bas).sort((a, b) => a.bas - b.bas); return S.map((x, i) => `${i + 1}\r\n${srtZaman(x.bas)} --> ${srtZaman(Math.min(x.son, T, S[i + 1]?.bas ?? T))}\r\n${x.m.trim()}\r\n`).join('\r\n'); }

// ---- böl ve çoğalt ----
// Çizginin durduğu parça ve o anın çekimdeki yeri.
const burasi = () => { const an = A.zaman(), L = A.sahneler(), s = L.find((s) => an >= s.bas - .001 && an < s.son) || L[L.length - 1]; return s && { s, m: s.m, t: A.kay(s, an), an }; };
let mesgul = false;
async function tekrar(m) { const y = await A.cogalt(m); D.med.splice(D.med.indexOf(y), 1); D.med.splice(D.med.indexOf(m) + 1, 0, y); return y; }
async function bol() { const b = burasi(); if (!b || mesgul) return; if (b.m.tur !== 'video') return A.bildir('Bölmek için çizgiyi bir videonun üstüne getir.'); const k = bolSinir(b.m.kbas, b.m.kbit, b.m.sure, b.t); if (!k) return A.bildir('Çizgi parçanın ucuna çok yakın. Biraz ortaya getirip böl.');
  mesgul = true; try { A.kurguBoz(true); const eski = A.anahtar(b.m), y = await tekrar(b.m), yeni = A.anahtar(y); [b.m.kbas, b.m.kbit] = k.bir; [y.kbas, y.kbit] = k.iki;
    // Yazılar sesle birlikte yeni parçaya geçer.
    for (const x of D.soz) if (x.kn?.[0] === eski && x.kn[1] >= k.iki[0] - .001) x.kn = [yeni, x.kn[1]];
    A.liste(); A.tazele(); const s = A.sahneler().find((s) => s.m === y); if (s) A.zaman(s.bas + .01); A.bildir('İki parçaya bölündü.'); } catch (h) { console.error(h); A.bildir('Bu parça bölünemedi.'); } finally { mesgul = false; } }
async function cogalt() { const b = burasi(); if (!b || mesgul) return; mesgul = true; try { A.kurguBoz(true); await tekrar(b.m); A.liste(); A.tazele(); A.bildir('Parça çoğaltıldı, hemen arkasına kondu.'); } catch (h) { console.error(h); A.bildir('Bu parça çoğaltılamadı.'); } finally { mesgul = false; } }
$('bolB').onclick = bol; $('cogaltB').onclick = cogalt;

// ---- geri al / yinele: her kalıcı değişiklik bir adım; videolar kopyalanmaz, yalnız ayarları tutulur ----
const AYAR = ['hz', 'sab', 'kop', 'fsn', 'kad', 'kbas', 'kbit', 'at'], EN = 40; let G = [], yer = -1, koyuyor = false, sayac;
const cek = () => { const { med, muz, anl, ...o } = D; return { o: JSON.stringify(o), muz, anl, med: med.map((m) => ({ m, d: m.d, ad: m.ad, a: JSON.stringify(A.parcaAyar(m)), b: JSON.stringify({ ...A.parcaAyar(m), yuz: undefined }) })) }; };
const ayni = (a, b) => a && b && a.o === b.o && a.muz === b.muz && (a.anl || []).length === (b.anl || []).length && (a.anl || []).every((x, i) => x === b.anl[i]) && a.med.length === b.med.length && a.med.every((x, i) => x.d === b.med[i].d && x.b === b.med[i].b);
const yaz = () => { $('geriAl').disabled = yer < 1; $('yinele').disabled = yer >= G.length - 1; };
function al() { if (koyuyor) return; const s = cek(); if (ayni(s, G[yer])) { G[yer] = s; return; } // Boş projeye dönülmez: ilk çekim eklenince başlangıç orasıdır.
  if (!G[yer]?.med.length && s.med.length) { G = [s]; yer = 0; yaz(); return; } G.length = yer + 1; G.push(s); if (G.length > EN) G.shift(); yer = G.length - 1; yaz(); }
// Yazarken her harf değil, durunca bir adım.
document.addEventListener('kalici', () => { clearTimeout(sayac); sayac = setTimeout(al, 350); });
document.addEventListener('yuklendi', () => { clearTimeout(sayac); G = [cek()]; yer = 0; yaz(); });
async function koy(s) { koyuyor = true; try { const M = []; for (const x of s.med) { let m = D.med.includes(x.m) ? x.m : null; if (!m) { m = await A.medyaAc(x.d, x.ad); if (x.m.an) m.an = { ...x.m.an }; for (const g of G) for (const y of g.med) if (y.m === x.m && y !== x) y.m = m; x.m = m; }
      const a = JSON.parse(x.a); if ((m.don || 0) !== (a.don || 0)) A.cevir(m, a.don || 0); for (const k of AYAR) delete m[k]; A.parcaKoy(m, a); M.push(m); }
    for (const m of D.med) if (!M.includes(m)) A.birak(m); D.med.splice(0, D.med.length, ...M); const o = JSON.parse(s.o); for (const k of Object.keys(D)) if (k !== 'med' && k !== 'muz' && k !== 'anl' && !(k in o)) delete D[k]; Object.assign(D, o); D.muz = s.muz; D.anl = s.anl || []; A.formYaz(); } finally { koyuyor = false; } }
async function git(n) { clearTimeout(sayac); if (mesgul || koyuyor) return; al(); if (!G[yer + n]) return; mesgul = true; try { const an = A.zaman(); yer += n; await koy(G[yer]); G[yer] = { ...cek() }; A.zaman(Math.min(an, Math.max(0, A.toplam() - .05))); } catch (h) { console.error(h); A.bildir('O adıma dönülemedi.'); } finally { mesgul = false; yaz(); } }
$('geriAl').onclick = () => git(-1); $('yinele').onclick = () => git(1);
addEventListener('keydown', (e) => { if (!(e.ctrlKey || e.metaKey) || /^(INPUT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== 'range' || document.querySelector('.kat:not([hidden])')) return; const k = e.key.toLowerCase(); if (k === 'z') { e.preventDefault(); git(e.shiftKey ? 1 : -1); } else if (k === 'y') { e.preventDefault(); git(1); } });

// ---- altyazı dosyası ----
const zamanli = () => A.altyazi();
document.addEventListener('tazelendi', () => { $('srt').hidden = !zamanli().length; });
$('srt').onclick = () => { const L = zamanli(); if (!L.length) return; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff', srtYap(L, A.toplam())], { type: 'application/x-subrip' })); a.download = `${(D.baslik || 'altyazı').replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 40) || 'altyazı'}.srt`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); A.bildir('Altyazı dosyası indirildi. YouTube ve kurgu uygulamaları açar.', null, undefined, 5000); };
$('hepAyar').onclick = () => A.rahat.git('ince'); yaz(); A.acilis.then(() => { if (yer < 0) { G = [cek()]; yer = 0; yaz(); } }); A.gecmis = { al, git, boy: () => [yer, G.length] };
