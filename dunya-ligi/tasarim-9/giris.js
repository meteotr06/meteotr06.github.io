/* AÇILIŞ — eski oyuncu: tek kart (arma, hafta, sıradaki maç, son oynama), tek dokunuş. Yeni oyuncu: takımını kur → 11'ini gör → ilk maç. Zorunlu eğitim yok; en çok üç ipucu. */
import { HAFTA_SAYI, K, KAYIT, S, UI, esc, kaydet, siradaki, siraNo } from './motor.js';
import { arma } from './gorsel.js';
import { ortamYaz } from './ortam.js';
import { $, E, EY, bildir, titre, sayfaAc, sayfaKapat } from './ekran.js';
import { IK } from './cizim.js';
import { takimKurAc } from './takim.js';
import { tik } from './ses.js';
import { DISK } from './yayin.js';

const DURUM = 'dl7-durum-v1', OTURUM = 'dl7-giris', IPUCU = 'dl7-ipucu', iki = n => String(n).padStart(2, '0');
export const girisGerek = P => { try { if (P.has('sifirla')) sessionStorage.setItem(OTURUM, '1'); return !window.frameElement && !sessionStorage.getItem(OTURUM); } catch { return false; } }; /* aynı sekmede yenileme kartı yeniden göstermez */
export function neZaman(z, simdi = Date.now()) { const d = new Date(z), n = new Date(simdi), dk = Math.floor((simdi - z) / 60000), gun = Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5), sa = `${iki(d.getHours())}.${iki(d.getMinutes())}`; return dk < 1 ? 'az önce' : dk < 60 ? `${dk} dakika önce` : gun <= 0 ? `bugün ${sa}` : gun === 1 ? `dün ${sa}` : gun < 30 ? `${gun} gün önce` : d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }); }

/* ---------- önceki kariyer: IndexedDB'de durur (kayıt 2 milyon harfi geçer, yerel depoya ikincisi sığmaz) ---------- */
const depo = (kip, f) => new Promise((ok, no) => { const a = indexedDB.open('dl7', 1); a.onupgradeneeded = () => a.result.createObjectStore('kariyer'); a.onerror = () => no(a.error); a.onsuccess = () => { const t = a.result.transaction('kariyer', kip), r = f(t.objectStore('kariyer')); t.oncomplete = () => { a.result.close(); ok(r.result); }; t.onerror = t.onabort = () => { a.result.close(); no(t.error); }; }; });
const simdiki = () => ({ lig: localStorage.getItem(KAYIT), durum: localStorage.getItem(DURUM), ad: S.takim.ad, hafta: S.hafta, sezon: S.sezon, z: Date.now() });

/* ---------- kart ---------- */
function siradakiS() {
  const c = S.canli; if (S.asama === 'canli' && E.macGec?.()) return `<span class="gr-e"><small>Maçın başladı</small>${arma(c.ev)}<b>${esc(K[c.ev].kisa)} – ${esc(K[c.dep].kisa)}</b>${arma(c.dep)}</span>`; if (S.asama === 'canli' && c) { const sk = c.ol.filter(o => o.tip === 'gol' && o.t <= c.t); return `<span class="gr-e"><small>Maç sürüyor</small>${arma(c.ev)}<b>${esc(K[c.ev].kisa)} ${sk.filter(o => o.s === 0).length}–${sk.filter(o => o.s === 1).length} ${esc(K[c.dep].kisa)}</b>${arma(c.dep)}</span>`; }
  const n = siradaki(); if (!n) return '<span class="gr-e"><small>Sezon bitti</small><b>Yeni sezon seni bekliyor</b></span>';
  /* 22 Ara telefon avı AC-2: maç bitince de n = siradaki() OYNANMAMIŞ maçtır; eski 'Son maçın' etiketi yanlıştı (son maç aşağıdaki satırda ayrıca yazılı) */ return `<span class="gr-e"><small>Sıradaki maç</small>${arma(n.ev)}<b>${esc(K[n.ev].kisa)} – ${esc(K[n.dep].kisa)}</b>${arma(n.dep)}</span>${ortamYaz(n.h).replace('class="ort"', 'class="ort gr-o"')}`;
}
function eski() {
  const m = S.sonMac, t = S.tablo[S.biz], son = [S.sonOynama ? `Son oynama ${neZaman(S.sonOynama)}` : '', m ? `${esc(K[m.ev].kisa)} ${m.skor[0]}–${m.skor[1]} ${esc(K[m.dep].kisa)}, ${{ G: 'kazandın', B: 'berabere', M: 'kaybettin' }[m.sonuc]}` : ''].filter(Boolean).join(' · ');
  return `<div class="gr-ad">${arma(S.biz)}<h1>${esc(K[S.biz].ad)}</h1><p>${S.sezon} · ${S.hafta > HAFTA_SAYI ? 'Sezon sonu kupası' : Math.min(S.hafta, HAFTA_SAYI) + '. hafta'}${t?.o ? ` · ${siraNo(S.biz)}. sıra, ${t.p} puan` : ''}</p></div><div class="gr-alt">${siradakiS()}${son ? `<p class="gr-s">${son}</p>` : ''}<button class="hap genis" data-e="girisdevam">${S.asama === 'canli' ? 'Maça dön' : 'Devam et'}</button><div class="gr-iki"><button data-e="yenikariyer">Yeni kariyer</button><button id="grOnceki" data-e="oncekikariyer" hidden></button></div></div>`;
}
const yeniK = () => `<div class="gr-ad oyun"><h1>Dünya Ligi</h1><p>Takımını kur, 18 takımlı ligi kazan.</p></div><div class="gr-alt"><button class="hap genis" data-e="giriskur">Takımını kur</button><div class="gr-iki"><button data-e="girishazir">Hazır takımla başla</button><button data-e="kariyeryukle">Dosyadan yükle</button><button id="grOnceki" data-e="oncekikariyer" hidden></button></div></div>`;
export function girisAc() {
  const g = document.createElement('section'); g.id = 'giris'; g.setAttribute('role', 'dialog'); g.setAttribute('aria-modal', 'true'); g.setAttribute('aria-label', 'Açılış'); g.innerHTML = S.takimKuruldu ? eski() : yeniK(); document.body.append(g); document.documentElement.classList.add('giris-acik'); g.tabIndex = -1; g.focus({ preventScroll: true }); g.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target === g) $('.hap', g)?.click(); }); let basilan = null; g.addEventListener('pointerdown', e => { let bitti = 0; g.getAnimations({ subtree: true }).forEach(x => { if (x.effect?.getTiming().iterations !== Infinity && x.playState === 'running') { x.finish(); bitti++; } }); basilan = bitti ? e.target.closest?.('[data-e]') || null : null; }, { capture: true }); /* 16 Ara: açılış sineması atlanabilir, ilk dokunuş hareketi bitirir. 22 Ara: bitirmek düğmeyi 22 px kaydırıyordu, parmak düğmenin dışında kalıyor ve dokunuş KAYBOLUYORDU (ölçüldü 1/8). Animasyonu bitiren dokunuşun tıklaması, basılan düğmeye verilir. */ g.addEventListener('click', e => { const b = basilan; basilan = null; if (b && e.isTrusted && b.isConnected && !b.contains(e.target)) { e.stopPropagation(); e.preventDefault(); b.click(); } }, { capture: true }); oncekiBak(); diskBak();
}
async function oncekiBak() { const o = await depo('readonly', s => s.get('onceki')).catch(() => null), b = $('#grOnceki'); if (o && b) { b.textContent = `Önceki: ${o.ad}, ${o.hafta}. hafta`; b.hidden = false; } }
function kapat() { const g = $('#giris'); if (!g) return; try { sessionStorage.setItem(OTURUM, '1'); } catch { /* depo kapalı */ } document.documentElement.classList.remove('giris-acik'); g.classList.add('git'); g.inert = true; setTimeout(() => g.remove(), 620); titre(14); tik(700); }
EY.girisdevam = () => { kapat(); if (S.asama === 'canli') E.odaAc('mac'); };


/* ---------- kariyer dosyası (22 Ara, kullanıcı: "kariyerim taşınsın"): telefona / başka bilgisayara taşımak ve yedek için.
   Dosya = oyunun yerel depodaki dl7- anahtarları, harfi harfine (lig + durum + seçimler). Yüklemeden önce motorun açılışta
   uyguladığı aynı denetimden geçer; şimdiki kariyer "Önceki" yuvasına saklanır (Yeni kariyer ile aynı yol, geri dönülür). ---------- */
const DIS = new Set(['dl7-lig-bozuk', 'dl7-lig-ozgun-yedek', 'dl7-giris', 'dl7-yeni']), DOSYA_SURUM = 1;
const ascii = t => String(t ?? '').replace(/[çÇğĞıİöÖşŞüÜ]/g, c => ({ ç: 'c', Ç: 'C', ğ: 'g', Ğ: 'G', ı: 'i', İ: 'I', ö: 'o', Ö: 'O', ş: 's', Ş: 'S', ü: 'u', Ü: 'U' })[c]).replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase() || 'kariyer';
const haftaAd = h => (h > HAFTA_SAYI ? 'sezon sonu kupası' : `${h}. hafta`);
export function kariyerPaketi() { /* kaydet() ÇAĞIRMAZ: disk yedeği yalnız deponun o anki halini okur (kayıt saatini değiştirmez) */
  const anahtar = {};
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('dl7-') && !DIS.has(k)) anahtar[k] = localStorage.getItem(k); }
  if (!anahtar[KAYIT] || !anahtar[DURUM]) throw new Error('kayıt yok');
  return { oyun: 'dunya-ligi', surum: DOSYA_SURUM, z: Date.now(), ad: S.takim.ad, sezon: S.sezon, hafta: S.hafta, anahtar };
}
export function kariyerDosyasi() { kaydet(); return kariyerPaketi(); }
export function kariyerDogrula(d) {
  if (!d || typeof d !== 'object' || d.oyun !== 'dunya-ligi' || !d.anahtar || typeof d.anahtar !== 'object') throw new Error('Bu bir Dünya Ligi kariyer dosyası değil.');
  if (!(d.surum >= 1)) throw new Error('Dosyanın sürümü okunamadı.');
  if (d.surum > DOSYA_SURUM) throw new Error('Dosya oyunun daha yeni bir sürümünden. Önce oyunu güncelle.');
  const A = {}; for (const [k, v] of Object.entries(d.anahtar)) if (/^dl7-[a-z0-9-]+$/.test(k) && !DIS.has(k) && typeof v === 'string') A[k] = v;
  let l, u; try { l = JSON.parse(A[KAYIT]); u = JSON.parse(A[DURUM]); } catch { throw new Error('Dosyadaki kariyer eksik ya da bozuk.'); }
  if (!(l && Array.isArray(l.takimlar) && l.takimlar[0]?.id === 'ben' && l.fikstur?.length)) throw new Error('Dosyadaki lig eksik.');   /* motor-asil.js yukle() ile aynı koşul */
  if (!u || u.no !== l.kurulus) throw new Error('Dosyadaki lig ile kariyer durumu birbirini tutmuyor.');
  return A;
}
EY.kariyerindir = () => {
  if (!S.takimKuruldu) { bildir('Kaydedilecek kariyer yok', 'Önce takımını kur ya da hazır takımla başla.'); return; }
  let d; try { d = kariyerDosyasi(); } catch (e) { console.error(e); bildir('Kariyer dosyası hazırlanamadı', 'Kariyerine dokunulmadı.', true); return; }
  const t = new Date(d.z), ad = `dunya-ligi-${ascii(d.ad)}-${String(d.sezon).replace(/[^0-9-]/g, '')}-h${d.hafta}-${t.getFullYear()}${iki(t.getMonth() + 1)}${iki(t.getDate())}-${iki(t.getHours())}${iki(t.getMinutes())}.json`;
  const u = URL.createObjectURL(new Blob([JSON.stringify(d)], { type: 'application/json' })), a = document.createElement('a');
  a.href = u; a.download = ad; a.hidden = true; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
  bildir('Kariyer dosyası indirildi', `${ad} · Telefonda ya da öbür bilgisayarda “Dosyadan yükle” ile açılır.`);
};
let bekleyen = null;
const onayYer = () => $('#giris .gr-alt');
EY.kariyeryukle = () => {
  const g = document.createElement('input'); g.type = 'file'; g.accept = '.json,application/json'; g.hidden = true; document.body.append(g);
  g.addEventListener('cancel', () => g.remove());
  g.addEventListener('change', async () => {
    const f = g.files?.[0]; g.remove(); if (!f) return;
    let d, A; try { if (f.size > 25e6) throw new Error('Dosya bir kariyer dosyası için fazla büyük.'); d = JSON.parse(await f.text()); A = kariyerDogrula(d); }
    catch (e) { bildir('Kariyer yüklenmedi', e instanceof SyntaxError ? 'Dosya okunamadı; bir kariyer dosyası değil.' : e.message, true); return; }
    bekleyen = A;
    const metin = `${esc(d.ad || 'Kariyer')} · ${esc(d.sezon || '')} · ${haftaAd(+d.hafta || 1)} yüklenecek.${S.takimKuruldu ? ` Şimdiki kariyerin (${esc(S.takim.ad)}, ${haftaAd(S.hafta)}) “Önceki” olarak saklanır, açılış ekranından geri dönersin; daha önce sakladığın varsa onun yerini alır.` : ''}`;
    const y = onayYer();
    if (y) y.innerHTML = `<h2>Kariyer yükle</h2><p class="gr-s">${metin}</p><button class="hap genis" data-e="kariyeryukleevet">Yükle</button><div class="gr-iki"><button data-e="kariyergeri">Vazgeç</button></div>`;
    else sayfaAc(`<button class="kapat" data-e="kapat" aria-label="Kapat">${IK.kapat}</button><div class="sy-bas"><h2>Kariyer yükle</h2></div><div class="sy-ic s1-kunye"><p class="dip">${metin}</p><div class="gs-l"><button class="gs" data-e="kariyeryukleevet"><span class="gi">${IK.yukle}</span><span class="gm"><b>Yükle</b><small>Oyun yeniden açılır</small></span><i class="ok">${IK.sag}</i></button><button class="gs" data-e="kunye"><span class="gi">${IK.geri}</span><span class="gm"><b>Vazgeç</b><small>Hiçbir şey değişmez</small></span><i class="ok">${IK.sag}</i></button></div></div>`, 's1-kunye-s');
  });
  g.click();
};
EY.kariyergeri = () => { bekleyen = null; $('#giris').innerHTML = S.takimKuruldu ? eski() : yeniK(); oncekiBak(); };
/* 22 Ara — DİSKTEKİ YEDEK: bu tarayıcıda kariyer yoksa (başka tarayıcı, silinmiş veri) PC uygulamasının diske yazdığı son kariyer önerilir.
   Tek dokunuşla "Dosyadan yükle" ile aynı yoldan yüklenir; "Yeni başla" hiçbir şeye dokunmaz. */
async function diskBak() {
  if (!DISK || S.takimKuruldu) return;
  let d, A; try { const r = await fetch('/__yedek/son', { cache: 'no-store' }); if (r.status !== 200) return; d = await r.json(); A = kariyerDogrula(d); } catch { return; }
  const y = onayYer(); if (!y || S.takimKuruldu || bekleyen) return;
  bekleyen = A;
  y.innerHTML = `<h2>Kariyerin bu bilgisayarda</h2><p class="gr-s">${esc(d.ad || 'Kariyer')} · ${esc(d.sezon || '')} · ${haftaAd(+d.hafta || 1)} · son kayıt ${neZaman(+d.z || Date.now())}. Kaldığın yerden devam edersin.</p><button class="hap genis" data-e="kariyeryukleevet">Kariyerime devam et</button><div class="gr-iki"><button data-e="kariyergeri">Yeni başla</button></div>`;
}
EY.kariyeryukleevet = async () => {
  const A = bekleyen; if (!A) return; bekleyen = null;
  try { if (S.takimKuruldu) { kaydet(); const s = simdiki(); if (s.lig && s.durum) await depo('readwrite', d => d.put(s, 'onceki')); } }
  catch (e) { console.error(e); bildir('Kariyer yüklenmedi', 'Şimdiki kariyer saklanamadı, hiçbir şey değişmedi.', true); return; }
  const once = { [KAYIT]: localStorage.getItem(KAYIT), [DURUM]: localStorage.getItem(DURUM) };
  try { localStorage.removeItem(KAYIT); localStorage.removeItem(DURUM); for (const [k, v] of Object.entries(A)) localStorage.setItem(k, v); }
  catch (e) {
    console.error(e); try { for (const [k, v] of Object.entries(once)) { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } } catch { /* geri yazılamadı: Önceki yuvasında duruyor */ }
    bildir('Kariyer yüklenmedi', 'Bu cihazda yer kalmamış; şimdiki kariyerin duruyor.', true); return;
  }
  localStorage.removeItem('dl7-yeni'); sayfaKapat(); yenile();
};

/* ---------- yeni oyuncu ---------- */
const ilkOnbir = () => { try { localStorage.setItem(IPUCU, '[]'); } catch { /* yer yok */ } E.odaAc('kadro'); };
EY.giriskur = () => { kapat(); takimKurAc(true); E.ilkAkis = ilkOnbir; };
EY.girishazir = () => { S.takimKuruldu = true; kaydet(); kapat(); ilkOnbir(); };
/* ipuçları: yalnız yeni oyuncuya, her biri bir kez, toplam üç; hiçbir şeyi kilitlemez */
const IPUC = { kadro: "İlk 11'in hazır. Oyuncuya dokun, yerini değiştir.", mac: 'Maç sürerken Yüklen ya da Geri çekil diyebilirsin.', merkez: 'Senden beklenen kararlar burada birikir.' };
export function ipucuBak(oda) {
  $('#ipucu')?.remove(); let L; try { L = JSON.parse(localStorage.getItem(IPUCU)); } catch { return; } if (!Array.isArray(L) || L.includes(oda) || !IPUC[oda] || (oda === 'mac' && S.asama !== 'canli') || (oda === 'merkez' && !S.sonMac)) return;
  L.push(oda); localStorage.setItem(IPUCU, JSON.stringify(L)); const d = document.createElement('div'); d.id = 'ipucu'; d.setAttribute('role', 'status'); d.innerHTML = `<p>${IPUC[oda]}</p><button data-e="ipuckapat">Tamam</button>`; document.body.append(d);
}
EY.ipuckapat = () => $('#ipucu')?.remove();

/* ---------- yeni kariyer / önceki kariyer ---------- */
EY.yenikariyer = () => { $('#giris .gr-alt').innerHTML = `<h2>Yeni kariyer</h2><p class="gr-s">${esc(S.takim.ad)}, ${S.hafta > HAFTA_SAYI ? 'sezon sonu kupası evresinde' : S.hafta + '. hafta'} saklanır. Açılış ekranından geri dönersin.${$('#grOnceki')?.hidden === false ? ' Daha önce sakladığın kariyerin yerini alır.' : ''}</p><button class="hap genis" data-e="yenikariyerevet">Yeni kariyere başla</button><div class="gr-iki"><button data-e="girisgeri">Vazgeç</button></div>`; };
EY.girisgeri = () => { $('#giris').innerHTML = eski(); oncekiBak(); };
const yenile = () => { UI.yazma = true; try { sessionStorage.removeItem(OTURUM); } catch { /* */ } location.replace(location.pathname); };
EY.yenikariyerevet = async () => {
  try { kaydet(); await depo('readwrite', s => s.put(simdiki(), 'onceki')); } catch (e) { console.error(e); bildir('Yeni kariyer açılmadı', 'Şimdiki kariyer saklanamadı, hiçbir şey değişmedi.', true); return; }
  const { nolar, ...t } = S.takim; localStorage.setItem('dl7-yeni', JSON.stringify(t)); localStorage.removeItem(KAYIT); localStorage.removeItem(DURUM); localStorage.removeItem(IPUCU); yenile();
};
EY.oncekikariyer = async () => {
  try {
    const o = await depo('readonly', s => s.get('onceki')); if (!o?.lig) throw new Error('yok'); const var_ = S.takimKuruldu; if (var_) kaydet(); const s = simdiki();
    if (var_) await depo('readwrite', d => d.put(s, 'onceki')); localStorage.removeItem(KAYIT); localStorage.removeItem(DURUM);
    try { localStorage.setItem(KAYIT, o.lig); localStorage.setItem(DURUM, o.durum); } catch (e) { localStorage.setItem(KAYIT, s.lig); localStorage.setItem(DURUM, s.durum); await depo('readwrite', d => d.put(o, 'onceki')); throw e; }
    if (!var_) await depo('readwrite', d => d.delete('onceki')); localStorage.removeItem('dl7-yeni'); yenile();
  } catch (e) { console.error(e); bildir('Önceki kariyer açılmadı', 'Şimdiki kariyerin duruyor.', true); }
};
