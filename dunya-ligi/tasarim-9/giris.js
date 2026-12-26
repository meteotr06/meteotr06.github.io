 
import { HAFTA_SAYI, K, S, UI, esc, kaydet, kayitUyari, siradaki, siraNo } from './motor.js?v=143066390915068';
import { arma } from './gorsel.js?v=143066390915068';
import { ortamYaz } from './ortam.js?v=143066390915068';
import { $, E, EY, bildir, titre, sayfaAc, sayfaKapat } from './ekran.js?v=143066390915068';
import { IK } from './cizim.js?v=143066390915068';
import { takimKurAc } from './takim.js?v=143066390915068';
import { tik } from './ses.js?v=143066390915068';
import { DISK } from './yayin.js?v=143066390915068';
import { UYARI_METNI } from '../js/kayit-oku.js?v=143066390915068';
import { depo, dosyaSec, haftaAd, indir, kariyerDogrula, kariyerDosyasi, kariyerVar, oncekine, yeniKariyer, yukle } from './kariyer-islem.js?v=143066390915068';  
import { kariyerPaketi } from './kariyer-paket.js?v=143066390915068';

const OTURUM = 'dl7-giris', IPUCU = 'dl7-ipucu', iki = n => String(n).padStart(2, '0');
export const girisGerek = P => { try { if (P.has('sifirla')) sessionStorage.setItem(OTURUM, '1'); return !window.frameElement && !sessionStorage.getItem(OTURUM); } catch { return false; } };  
export function neZaman(z, simdi = Date.now()) { const d = new Date(z), n = new Date(simdi), dk = Math.floor((simdi - z) / 60000), gun = Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5), sa = `${iki(d.getHours())}.${iki(d.getMinutes())}`; return dk < 1 ? 'az önce' : dk < 60 ? `${dk} dakika önce` : gun <= 0 ? `bugün ${sa}` : gun === 1 ? `dün ${sa}` : gun < 30 ? `${gun} gün önce` : d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }); }

 
function siradakiS() {
  const c = S.canli; if (S.asama === 'canli' && E.macGec?.()) return `<span class="gr-e"><small>Maçın başladı</small>${arma(c.ev)}<b>${esc(K[c.ev].kisa)} – ${esc(K[c.dep].kisa)}</b>${arma(c.dep)}</span>`; if (S.asama === 'canli' && c) { const sk = c.ol.filter(o => o.tip === 'gol' && o.t <= c.t); return `<span class="gr-e"><small>Maç sürüyor</small>${arma(c.ev)}<b>${esc(K[c.ev].kisa)} ${sk.filter(o => o.s === 0).length}–${sk.filter(o => o.s === 1).length} ${esc(K[c.dep].kisa)}</b>${arma(c.dep)}</span>`; }
  const n = siradaki(); if (!n) return '<span class="gr-e"><small>Sezon bitti</small><b>Yeni sezon seni bekliyor</b></span>';
    return `<span class="gr-e"><small>Sıradaki maç</small>${arma(n.ev)}<b>${esc(K[n.ev].kisa)} – ${esc(K[n.dep].kisa)}</b>${arma(n.dep)}</span>${ortamYaz(n.h).replace('class="ort"', 'class="ort gr-o"')}`;
}
function eski() {
  const m = S.sonMac, t = S.tablo[S.biz], son = [S.sonOynama ? `Son oynama ${neZaman(S.sonOynama)}` : '', m ? `${esc(K[m.ev].kisa)} ${m.skor[0]}–${m.skor[1]} ${esc(K[m.dep].kisa)}, ${{ G: 'kazandın', B: 'berabere', M: 'kaybettin' }[m.sonuc]}` : ''].filter(Boolean).join(' · ');
  return `<div class="gr-ad">${arma(S.biz)}<h1>${esc(K[S.biz].ad)}</h1><p>${S.sezon} · ${S.hafta > HAFTA_SAYI ? 'Sezon sonu kupası' : Math.min(S.hafta, HAFTA_SAYI) + '. hafta'}${t?.o ? ` · ${siraNo(S.biz)}. sıra, ${t.p} puan` : ''}</p></div><div class="gr-alt">${siradakiS()}${son ? `<p class="gr-s">${son}</p>` : ''}<button class="hap genis" data-e="girisdevam">${S.asama === 'canli' ? 'Maça dön' : 'Devam et'}</button><div class="gr-iki"><button data-e="yenikariyer">Yeni kariyer</button><button id="grOnceki" data-e="oncekikariyer" hidden></button></div></div>`;
}
const yeniK = () => `<div class="gr-ad oyun"><h1>Dünya Ligi</h1><p>Takımını kur, 18 takımlı ligi kazan.</p></div><div class="gr-alt"><button class="hap genis" data-e="giriskur">Takımını kur</button><div class="gr-iki"><button data-e="girishazir">Hazır takımla başla</button><button data-e="kariyeryukle">Dosyadan yükle</button><button id="grOnceki" data-e="oncekikariyer" hidden></button></div></div>`;
export function girisAc() {
  const g = document.createElement('section'); g.id = 'giris'; g.setAttribute('role', 'dialog'); g.setAttribute('aria-modal', 'true'); g.setAttribute('aria-label', 'Açılış'); g.innerHTML = S.takimKuruldu ? eski() : yeniK(); document.body.append(g); document.documentElement.classList.add('giris-acik'); g.tabIndex = -1; g.focus({ preventScroll: true }); g.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target === g) $('.hap', g)?.click(); }); let basilan = null; g.addEventListener('pointerdown', e => { let bitti = 0; g.getAnimations({ subtree: true }).forEach(x => { if (x.effect?.getTiming().iterations !== Infinity && x.playState === 'running') { x.finish(); bitti++; } }); basilan = bitti ? e.target.closest?.('[data-e]') || null : null; }, { capture: true });   g.addEventListener('click', e => { const b = basilan; basilan = null; if (b && e.isTrusted && b.isConnected && !b.contains(e.target)) { e.stopPropagation(); e.preventDefault(); b.click(); } }, { capture: true }); oncekiBak(); diskBak();
}
async function oncekiBak() { const o = await depo('readonly', s => s.get('onceki')).catch(() => null), b = $('#grOnceki'); if (o && b) { b.textContent = `Önceki: ${o.ad}, ${o.hafta}. hafta`; b.hidden = false; } }
function kapat() { const g = $('#giris'); if (!g) return; try { sessionStorage.setItem(OTURUM, '1'); } catch {   } document.documentElement.classList.remove('giris-acik'); g.classList.add('git'); g.inert = true; setTimeout(() => g.remove(), 620); titre(14); tik(700); }
EY.girisdevam = () => { if (new URLSearchParams(location.search).has('kariyer')) { kaydet(); location.replace('c.html'); return; } kapat(); if (S.asama === 'canli') E.odaAc('mac'); };




export { kariyerPaketi, kariyerDogrula, kariyerDosyasi };
EY.kariyerindir = () => {
  if (!S.takimKuruldu) { bildir('Kaydedilecek kariyer yok', 'Önce takımını kur ya da hazır takımla başla.'); return; }
  let ad; try { ad = indir(); } catch (e) { console.error(e); bildir('Kariyer dosyası hazırlanamadı', 'Kariyerine dokunulmadı.', true); return; }
  bildir('Kariyer dosyası indirildi', `${ad} · Telefonda ya da öbür bilgisayarda “Dosyadan yükle” ile açılır.`);
};
let bekleyen = null;
const onayYer = () => $('#giris .gr-alt');
EY.kariyeryukle = async () => {
    let d, A; try { const x = await dosyaSec(); if (!x) return; ({ d, A } = x); } catch (e) { bildir('Kariyer yüklenmedi', e.message, true); return; }
    bekleyen = A;
    const metin = `${esc(d.ad || 'Kariyer')} · ${esc(d.sezon || '')} · ${haftaAd(+d.hafta || 1)} yüklenecek.${kariyerVar() ? ` Şimdiki kariyerin (${esc(S.takim.ad)}, ${haftaAd(S.hafta)}) “Önceki” olarak saklanır, açılış ekranından geri dönersin; daha önce sakladığın varsa onun yerini alır.` : ''}`;
    const y = onayYer();
    if (y) y.innerHTML = `<h2>Kariyer yükle</h2><p class="gr-s">${metin}</p><button class="hap genis" data-e="kariyeryukleevet">Yükle</button><div class="gr-iki"><button data-e="kariyergeri">Vazgeç</button></div>`;
    else sayfaAc(`<button class="kapat" data-e="kapat" aria-label="Kapat">${IK.kapat}</button><div class="sy-bas"><h2>Kariyer yükle</h2></div><div class="sy-ic s1-kunye"><p class="dip">${metin}</p><div class="gs-l"><button class="gs" data-e="kariyeryukleevet"><span class="gi">${IK.yukle}</span><span class="gm"><b>Yükle</b><small>Oyun yeniden açılır</small></span><i class="ok">${IK.sag}</i></button><button class="gs" data-e="kunye"><span class="gi">${IK.geri}</span><span class="gm"><b>Vazgeç</b><small>Hiçbir şey değişmez</small></span><i class="ok">${IK.sag}</i></button></div></div>`, 's1-kunye-s');
};
EY.kariyergeri = () => { bekleyen = null; $('#giris').innerHTML = S.takimKuruldu ? eski() : yeniK(); oncekiBak(); };


async function diskBak() {
  if (!DISK || S.takimKuruldu) return;
  let d, A; try { const r = await fetch('/__yedek/son', { cache: 'no-store' }); if (r.status !== 200) return; d = await r.json(); A = kariyerDogrula(d); } catch { return; }
  const y = onayYer(); if (!y || S.takimKuruldu || bekleyen) return;
  bekleyen = A;
  y.innerHTML = `<h2>Kariyerin bu bilgisayarda</h2><p class="gr-s">${esc(d.ad || 'Kariyer')} · ${esc(d.sezon || '')} · ${haftaAd(+d.hafta || 1)} · son kayıt ${neZaman(+d.z || Date.now())}. Kaldığın yerden devam edersin.</p><button class="hap genis" data-e="kariyeryukleevet">Kariyerime devam et</button><div class="gr-iki"><button data-e="kariyergeri">Yeni başla</button></div>`;
}
EY.kariyeryukleevet = async () => {
  const A = bekleyen; if (!A) return; bekleyen = null;
  try { await yukle(A); } catch (e) { console.error(e, e.asil || ''); bildir('Kariyer yüklenmedi', e.kod === 'sakla' ? 'Şimdiki kariyer saklanamadı, hiçbir şey değişmedi.' : 'Bu cihazda yer kalmamış; şimdiki kariyerin duruyor.', true); return; }
  sayfaKapat(); yenile();
};

 
const ilkOnbir = () => { try { localStorage.setItem(IPUCU, '[]'); } catch {   } E.odaAc('kadro'); };
EY.giriskur = () => { if (new URLSearchParams(location.search).has('kariyer')) { location.replace('index.html?kur'); return; } kapat(); takimKurAc(true); E.ilkAkis = ilkOnbir; };
EY.girishazir = () => { S.takimKuruldu = true; kaydet(); if (new URLSearchParams(location.search).has('kariyer')) { location.replace('c.html'); return; } kapat(); ilkOnbir(); };
 
const IPUC = { kadro: "İlk 11'in hazır. Oyuncuya dokun, yerini değiştir.", mac: 'Maç sürerken Yüklen ya da Geri çekil diyebilirsin.', merkez: 'Senden beklenen kararlar burada birikir.' };
export function ipucuBak(oda) {
  $('#ipucu')?.remove(); let L; try { L = JSON.parse(localStorage.getItem(IPUCU)); } catch { return; } if (!Array.isArray(L) || L.includes(oda) || !IPUC[oda] || (oda === 'mac' && S.asama !== 'canli') || (oda === 'merkez' && !S.sonMac)) return;
  L.push(oda); localStorage.setItem(IPUCU, JSON.stringify(L)); const d = document.createElement('div'); d.id = 'ipucu'; d.setAttribute('role', 'status'); d.innerHTML = `<p>${IPUC[oda]}</p><button data-e="ipuckapat">Tamam</button>`; document.body.append(d);
}
EY.ipuckapat = () => $('#ipucu')?.remove();

 
EY.yenikariyer = () => { $('#giris .gr-alt').innerHTML = `<h2>Yeni kariyer</h2><p class="gr-s">${esc(S.takim.ad)}, ${S.hafta > HAFTA_SAYI ? 'sezon sonu kupası evresinde' : S.hafta + '. hafta'} saklanır. Açılış ekranından geri dönersin.${$('#grOnceki')?.hidden === false ? ' Daha önce sakladığın kariyerin yerini alır.' : ''}</p><button class="hap genis" data-e="yenikariyerevet">Yeni kariyere başla</button><div class="gr-iki"><button data-e="girisgeri">Vazgeç</button></div>`; };
EY.girisgeri = () => { $('#giris').innerHTML = eski(); oncekiBak(); };
const yenile = () => { UI.yazma = true; try { sessionStorage.removeItem(OTURUM); } catch {   } location.replace(location.pathname); };
EY.yenikariyerevet = async () => { try { await yeniKariyer(); } catch (e) { console.error(e); bildir('Yeni kariyer açılmadı', 'Şimdiki kariyer saklanamadı, hiçbir şey değişmedi.', true); return; } yenile(); };
EY.oncekikariyer = async () => { try { await oncekine(); yenile(); } catch (e) { console.error(e); bildir('Önceki kariyer açılmadı', 'Şimdiki kariyerin duruyor.', true); } };
 
if (UYARI_METNI[kayitUyari]) setTimeout(() => bildir(...UYARI_METNI[kayitUyari], true), 900);
