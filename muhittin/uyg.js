// Telefonda tek başına Muhittin: dinle, cevapla, söyle. Adresler yalnız kullanıcının dokunuşuyla açılır.
import { Kulak, Agiz, AD, Tanima, yanki } from './kulak.js';
import { sor, sifirla, depo, yaz as depoYaz } from './beyin.js';
import { oku as ayarOku, koy as ayarKoy, kisayolEkle, sifirlaAyar, RENKLER } from './ayar.js';
const $ = (k) => document.getElementById(k), B = document.body, ANDROID = /Android/i.test(navigator.userAgent), AZ = matchMedia('(prefers-reduced-motion:reduce)');
const SOZ = { hazir: 'Buradayım', dinliyor: 'Dinliyorum', dusunuyor: 'Bakıyorum', konusuyor: 'Anlatıyorum' };
let hal = 'hazir', surekli = false, bos = 0, canli = 0, no = 0, A = ayarOku(), ses = A.ses, izin = null;
const agiz = new Agiz(), durgun = () => AZ.matches || !A.hareket;
let kureUyan = null; function halde(h) { hal = h; kureUyan?.(); B.dataset.hal = h; $('durum').textContent = SOZ[h]; dugme(); }
function dugme() { const y = $('yazi').value.trim(), i = y ? 'gonder' : hal === 'dinliyor' || hal === 'konusuyor' && surekli ? 'bitir' : 'konus'; $('mik').dataset.is = i; $('mik').setAttribute('aria-label', { gonder: 'Gönder', bitir: 'Bitir', konus: 'Konuş' }[i]); }
const el = (t, s, y) => { const e = document.createElement(t); if (s) e.className = s; if (y != null) e.textContent = y; return e; };
// küre: söz azken büyük kalır, yazışma uzadıkça küçülüp yukarı çekilir. Boy değişince eski yerinden süzülür.
let yz = 0, yzT = 0;
function kureYeri(degis) { const y = $('yuz'), a = y.getBoundingClientRect(); degis(); const b = y.getBoundingClientRect(), k = (q) => Math.min(q.height * .37, q.width * .34); if (durgun() || b.height < 20 || !y.animate || Math.abs(a.height - b.height) < 2) return; y.getAnimations().forEach((n) => n.effect?.getKeyframes?.().length === 2 && n.id === 'yer' && n.cancel()); y.animate([{ transform: `translateY(${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${Math.min(3, k(a) / k(b))})` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)', id: 'yer' }); }
function yzOlc() { yzT = 0; if (B.dataset.dolu == null || B.dataset.dar != null) return; const A = $('akis'), C_ = A.children, say = [...C_].reduce((n, e) => n + e.offsetHeight + 12, 24), bos = A.clientHeight + $('yuz').clientHeight - say, n = Math.round(Math.max(Math.min(162, innerHeight * .25), Math.min(innerHeight * .4, 320, bos)) / 14) * 14; if (n === yz) return; kureYeri(() => { yz = n; B.style.setProperty('--yz', n + 'px'); }); A.scrollTo({ top: 1e6 }); }
new MutationObserver(() => { yzT ||= requestAnimationFrame(yzOlc); }).observe($('akis'), { childList: true, subtree: true, characterData: true }); addEventListener('resize', () => { yzT ||= requestAnimationFrame(yzOlc); });
function koy(e) { document.querySelector('.ornek')?.remove(); if (B.dataset.dolu == null) kureYeri(() => { $('selam').hidden = true; yz = Math.round(Math.min(innerHeight * .4, 320) / 14) * 14; B.style.setProperty('--yz', yz + 'px'); B.dataset.dolu = ''; }); $('akis').append(e); while ($('akis').children.length > 60) $('akis').firstChild.remove(); $('akis').scrollTo({ top: 1e6, behavior: durgun() ? 'auto' : 'smooth' }); return e; }
function surekliDe(a) { surekli = a; $('surekli').setAttribute('aria-pressed', a); izinTut(a); }
async function izinTut(a) { try { if (a && !izin) izin = await navigator.wakeLock?.request('screen'); else if (!a && izin) { await izin.release(); izin = null; } } catch { izin = null; } }

const kulak = new Kulak({
  ara(y) { canli = 1; bos = 0; let s = $('sozun'); if (!s) { s = el('p'); s.id = 'sozun'; koy(s); } s.textContent = y; $('akis').scrollTop = 1e6; },
  soz(y) { $('sozun')?.remove(); if (yanki(y, agiz.dedi, performance.now() - agiz.bitti)) return dinle(); const t = y.replace(AD, '').trim(); if (!t) { cevapla({ soz: 'Buyur.' }); return; } isle(t); },
  sessiz() { $('sozun')?.remove(); if (surekli && ++bos < 4) return dinle(); const s = surekli; surekliDe(false); halde('hazir'); if (s) $('durum').textContent = 'Ses gelmedi, dinlemeyi bıraktım'; },
  dustu(neden, tur) { $('sozun')?.remove(); if (tur === 'sonucsuz' && surekli && ++bos < 4) return dinle(); surekliDe(false); halde('hazir'); $('durum').textContent = neden; },
});
function dinle() { agiz.sus(); if (!Tanima()) { surekliDe(false); halde('hazir'); $('durum').textContent = 'Bu tarayıcı konuşmayı anlamıyor. Yazabilirsin ya da Chrome ile aç.'; $('yazi').focus(); return; } if (kulak.ac()) halde('dinliyor'); }
async function isle(y) {
  const n = ++no, s = el('div', 'senin'); s.append(el('p', 'soz', y)); koy(s); halde('dusunuyor'); const r = await sor(y, ANDROID); if (n === no) cevapla(r);
}
// Fener, arka kameranın ışığıdır: görüntü gösterilmez ve saklanmaz; sayfadan çıkınca söner.
let isik = null; function isikKapat() { isik?.getTracks().forEach((t) => t.stop()); isik = null; }
async function fener(a) {
  isikKapat(); if (!a) return ''; try { isik = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } } }); const t = isik.getVideoTracks()[0]; if (!t.getCapabilities?.().torch) throw 0; await t.applyConstraints({ advanced: [{ torch: true }] }); return ''; }
  catch (e) { isikKapat(); return e?.name === 'NotAllowedError' ? 'Fener için kamera izni gerekiyor. İzin verirsen yakarım.' : 'Bu telefonda feneri buradan yakamadım. Ekranı yukarıdan aşağı çekince fener düğmesi çıkar.'; }
}
async function cevapla(r) {
  if (r.sesSec === 'erkek') { const v = Agiz.sesler().filter((x) => /^tr/i.test(x.lang)), e = v.find((x) => /Ahmet/i.test(x.name)) || v.find((x) => Agiz.erkek(x)); if (e) { ayarKoy('sesAdi', e.name); r = { soz: /Ahmet/i.test(e.name) ? 'Tamam, artık Ahmet’in sesiyle konuşuyorum.' : 'Bu telefonda Ahmet yok, erkek sese geçtim.' }; } }
  if ('fener' in r) { const h = await fener(r.fener); if (h) r.soz = h; } if (r.titret && !navigator.vibrate?.([200, 100, 400])) r.soz = 'Bu telefon buradan titremiyor.';
  const taze = r.hemen && r.ac && !document.hidden && navigator.userActivation?.isActive && !/^(tel|sms|mailto):|wa\.me\/\d/.test(r.ac[1]); if (taze) r.soz = 'Açıyorum.';
  const o = el('div', 'onun'); o.append(el('p', 'soz', r.soz)); if (r.liste?.length) { const u = el('ul'); for (const x of r.liste) u.append(el('li', '', x)); o.append(u); }
  const L = r.aclar || (r.ac ? [r.ac] : []); if (r.duygu) duy(r.duygu); if (r.rapor) try { localStorage['muhittin-rapor'] = new Date().toDateString(); } catch { /* kapalı depo */ } if (L.length || r.secenek || r.alarm) {
    const d = el('div', 'secenek'); for (const [ad, adres] of L) { const a = el('a', 'dugme', ad); a.href = adres; if (/^https:/.test(adres)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } a.onclick = () => { surekliDe(false); kulak.kapat(); agiz.sus(); halde('hazir'); }; d.append(a); }
    if (r.alarm) { const b = el('button', 'yan', 'Sen uyandır'); b.type = 'button'; b.onclick = () => geceKur(r.alarm); d.append(b); }
    for (const y of r.secenek || []) { const b = el('button', 'yan', y); b.type = 'button'; b.onclick = () => { agiz.hazirla(); kulak.kapat(); agiz.sus(); d.querySelectorAll('.yan').forEach((x) => { x.disabled = true; }); isle(y); }; d.append(b); } o.append(d);
  }
  if (r.kaynak) o.append(el('small', 'kaynak', r.kaynak)); if (r.sayac) o.classList.add('sade'); koy(o); if (taze) { o.querySelector('a.dugme').click(); return; } if (r.sayac) sayac(r.sayac, r.sayacAd); if (r.durdur) document.querySelectorAll('.sayac button').forEach((b) => b.click()); if (r.bitir) surekliDe(false); if (r.ayarAc) { surekliDe(false); ayar(true); }
  if (!ses || r.sessizce || Agiz.yok()) return sonra(r); halde('konusuyor'); agiz.soyle(r.soz, () => sonra(r));
}
// Başucu saati: ekran açık kaldığı sürece çalışır; çalınca ses yavaş yavaş yükselir, kalkınca günlük rapor okunur. Sayfa kapanırsa çalmaz, bu ekranda da yazar.
let G = null;
const geceKilit = async (a) => { try { if (a && G && !G.kilit) G.kilit = await navigator.wakeLock?.request('screen'); else if (!a && G?.kilit) { const k = G.kilit; G.kilit = null; await k.release(); } } catch { if (G) G.kilit = null; } };
function bip(z, f, g) { const c = G.ses, o = c.createOscillator(), k = c.createGain(); o.type = 'triangle'; o.frequency.value = f; k.gain.setValueAtTime(0, z); k.gain.linearRampToValueAtTime(g, z + .03); k.gain.exponentialRampToValueAtTime(.001, z + .32); o.connect(k).connect(c.destination); o.start(z); o.stop(z + .34); }
function geceKur(a) {
  const h = new Date(); h.setHours(a.sa, a.dk, 0, 0); if (h <= Date.now()) h.setDate(h.getDate() + 1); surekliDe(false); kulak.kapat(); agiz.sus(); halde('hazir'); geceBitir();
  G = { an: +h, yazi: a.yazi, ses: null, kilit: null, cal: 0, t: 0 }; try { G.ses = new (window.AudioContext || window.webkitAudioContext)(); G.ses.resume(); } catch { /* sessiz telefon: titreşim kalır */ }
  $('gece').hidden = false; geceKilit(true); G.t = setInterval(geceVur, 1000); geceVur(); document.documentElement.requestFullscreen?.().catch(() => {}); }
function geceBitir() { if (!G) return; clearInterval(G.t); navigator.vibrate?.(0); geceKilit(false); G.ses?.close?.().catch(() => {}); G = null; $('gece').hidden = true; $('gece').classList.remove('caliyor'); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
function geceVur() {
  const z = new Date(), calar = Date.now() >= G.an; $('g-saat').textContent = `${String(z.getHours()).padStart(2, '0')}.${String(z.getMinutes()).padStart(2, '0')}`; $('gece').classList.toggle('caliyor', calar); $('g-on').hidden = !calar; $('g-kapat').textContent = calar ? 'Kalktım' : 'Vazgeç';
  $('g-soz').textContent = calar ? `Günaydın ${A.hitap}, kalkma vakti` : `${G.yazi} için kurulu`; if (!calar) { G.cal = 0; return; } if (++G.cal > 900) { G.an = Date.now() + 6e5; return; }          // 15 dakika kalkan yoksa 10 dakika sonra yeniden
  if (A.titre) navigator.vibrate?.([350, 150, 350]); if (G.ses) { G.ses.resume(); const g = Math.min(.9, .12 + G.cal * .02), s = G.ses.currentTime + .02; bip(s, 659, g); bip(s + .22, 784, g); bip(s + .44, 988, g); } }
$('g-kapat').onclick = () => { const c = G && Date.now() >= G.an; geceBitir(); if (c) isle('Günlük rapor'); }; $('g-on').onclick = () => { G.an = Date.now() + 6e5; const o = new Date(G.an); G.yazi = `${String(o.getHours()).padStart(2, '0')}.${String(o.getMinutes()).padStart(2, '0')}`; navigator.vibrate?.(0); geceVur(); };
document.addEventListener('visibilitychange', () => { if (!document.hidden && G) { G.kilit = null; geceKilit(true); } });
function sonra(r) { if (surekli && !r.ac && !r.aclar?.length && !document.hidden) { bos = 0; setTimeout(() => surekli && hal !== 'dinliyor' && dinle(), 120); } else { if (r.ac || r.aclar?.length) surekliDe(false); halde('hazir'); } }
$('akis').addEventListener('scroll', (e) => e.target.classList.toggle('kaydi', e.target.scrollTop > 6), { passive: true });          // üstte kalan söz yarıdan kesilmez, solarak gider
function sayac(sn, ad) {
  const e = koy(el('div', 'sayac')), z = el('b'), x = el('button', '', 'Durdur'), son = Date.now() + sn * 1000; x.type = 'button'; if (ad) e.append(el('small', '', ad)); e.append(z, x); let t = 0; const bitir = (y) => { clearInterval(t); z.textContent = y; x.remove(); };
  const vur = () => { const k = Math.max(0, Math.round((son - Date.now()) / 1000)), sa = Math.floor(k / 3600), iki = (n) => String(n).padStart(2, '0'); z.textContent = sa ? `${sa}:${iki(Math.floor(k / 60) % 60)}:${iki(k % 60)}` : `${Math.floor(k / 60)}:${iki(k % 60)}`; if (!k) { bitir('Süre doldu'); if (A.titre) navigator.vibrate?.([300, 120, 300, 120, 600]); if (ses) agiz.soyle('Süre doldu.', () => {}); } };
  x.onclick = () => bitir('Durduruldu'); t = setInterval(vur, 250); vur(); requestAnimationFrame(() => $('akis').scrollTo({ top: 1e6 })); }

$('yaz').onsubmit = (e) => { e.preventDefault(); agiz.hazirla(); const y = $('yazi').value.trim(); if (y) { kulak.kapat(); $('sozun')?.remove(); agiz.sus(); $('yazi').value = ''; boy(); isle(y); return; } if (hal === 'dinliyor') { if (kulak.yazi) kulak.bitir?.(); else { surekliDe(false); kulak.kapat(); halde('hazir'); } return; } if (hal === 'konusuyor' && surekli) { surekliDe(false); agiz.sus(); halde('hazir'); return; } no++; surekliDe(true); bos = 0; dinle(); };
const boy = () => { const t = $('yazi'); t.style.height = '52px'; t.style.height = Math.min(120, t.scrollHeight) + 'px'; dugme(); }; $('yazi').oninput = boy; $('yazi').onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('yaz').requestSubmit(); } };
$('surekli').onclick = () => { agiz.hazirla(); if (surekli) { surekliDe(false); if (hal === 'dinliyor') { kulak.kapat(); $('sozun')?.remove(); halde('hazir'); } } else { surekliDe(true); bos = 0; dinle(); } };
document.addEventListener('visibilitychange', () => { if (document.hidden) { isikKapat(); surekliDe(false); kulak.kapat(); $('sozun')?.remove(); if (hal === 'dinliyor') halde('hazir'); } });
// Ayar yüzü: her satır anında uygulanır. Aynı ayarlar sözle de değişir (ayar.js)
function uygula() {
  A = ayarOku(); ses = A.ses; Object.assign(Agiz.tercih, { hiz: A.hiz, kalin: A.kalin, ad: A.sesAdi, erkek: A.erkekSes }); const v = RENKLER[A.renk] || RENKLER.limon, n = parseInt(v.slice(1), 16), R = [n >> 16, n >> 8 & 255, n & 255];
  document.documentElement.style.setProperty('--limon', v); RENK.dinliyor = R; RENK.hazir = R.map((x) => Math.round(x * .82)); B.dataset.yazi = A.yazi; B.toggleAttribute('data-durgun', !A.hareket);
  $('selam').textContent = selam(); if (!$('ayar-yuzu').hidden) ayarCiz(); const K = document.querySelector('.kisa'); if (K) kisalar(K);
}
function ayarCiz() {
  $('a-ses').checked = A.ses; $('a-titre').checked = A.titre; $('a-hareket').checked = A.hareket; $('a-hiz').value = A.hiz; $('a-kalin').value = A.kalin; if (document.activeElement !== $('a-hitap')) $('a-hitap').value = A.hitap; if (document.activeElement !== $('a-sehir')) $('a-sehir').value = depo().sehir || '';
  const L = Agiz.sesler().filter((v) => /^tr/i.test(v.lang)), S = $('a-sesadi'), simdi = Agiz.sec()?.name; S.replaceChildren(...L.map((v, i) => { const o = el('option', '', v.name.replace(/Microsoft |Online \(Natural\) - .*| - Turkish.*|Google /g, '').trim() || `Ses ${i + 1}`); o.value = v.name; o.selected = v.name === simdi; return o; })); $('a-sesadi-satir').hidden = L.length < 2;
  $('a-ses-not').textContent = Agiz.yok() ? 'Telefonunda Türkçe ses kurulu değil.' : /Ahmet/i.test(simdi) ? '' : 'Erkek ses: telefonun ayarlarında “Metin okuma”yı ara, Google’ın dişlisinden Türkçe sesi değiştir.';
  for (const b of $('a-yazi').children) b.setAttribute('aria-pressed', +b.value === A.yazi); $('a-renk').replaceChildren(...Object.entries(RENKLER).map(([ad, r]) => { const b = el('button'); b.type = 'button'; b.style.setProperty('--r', r); b.setAttribute('aria-label', ad); b.setAttribute('aria-pressed', ad === A.renk); b.onclick = () => ayarKoy('renk', ad); return b; }));
  const d = depo(), satir = (y, sil) => { const e = el('li'), b = el('button', '', 'Sil'); e.append(el('span', '', y)); b.type = 'button'; b.setAttribute('aria-label', 'Sil: ' + y); b.onclick = sil; e.append(b); return e; }, bos = (y) => el('li', 'bos', y), yenile = (f) => () => { const k = depo(); f(k); depoYaz(k); ayarCiz(); };
  $('l-kisa').replaceChildren(...A.kisayol.map((y) => satir(y, () => ayarKoy('kisayol', ayarOku().kisayol.filter((x) => x !== y))))); $('kisa-form').hidden = A.kisayol.length >= 6;
  const doldur = (k, L, y) => { $(k).replaceChildren(...(L.length ? L : [bos(y)])); $(k + '-say').textContent = L.length || ''; };
  doldur('l-kisi', Object.entries(d.kisi).map(([a, n]) => satir(`${a[0].toLocaleUpperCase('tr') + a.slice(1)} · 0${n.slice(2)}`, yenile((k) => delete k.kisi[a]))), '“Annemin numarası 5…” diye söyle.'); doldur('l-not', d.not.map((n, i) => satir(n.y, yenile((k) => k.not.splice(i, 1)))), '“Not al …” diye söyle.'); doldur('l-ders', Object.entries(d.ders).map(([a, b]) => satir(`${a} → ${b}`, yenile((k) => delete k.ders[a]))), '“Film gecesi dersem YouTube aç” diye öğret.');
}
function ayar(a) { $('ayar-yuzu').hidden = $('perde').hidden = !a; $('temizle').textContent = 'Kayıtlı her şeyi sil'; delete $('temizle').dataset.emin; if (a) { agiz.hazirla(); ayarCiz(); $('ayar-yuzu').scrollTop = 0; } (a ? $('tamam') : $('ayar')).focus({ preventScroll: true }); }
$('ayar').onclick = () => ayar(true); $('tamam').onclick = $('perde').onclick = () => ayar(false); document.onkeydown = (e) => { if (e.key === 'Escape' && !$('ayar-yuzu').hidden) ayar(false); };
addEventListener('muhittin-ayar', uygula); window.speechSynthesis?.addEventListener?.('voiceschanged', () => { if (!$('ayar-yuzu').hidden) ayarCiz(); });
$('a-ses').onchange = (e) => { if (!e.target.checked) agiz.sus(); ayarKoy('ses', e.target.checked); }; for (const k of ['titre', 'hareket']) $('a-' + k).onchange = (e) => ayarKoy(k, e.target.checked);
const dene = () => { surekliDe(false); kulak.kapat(); halde('hazir'); agiz.soyle(`Böyle konuşuyorum ${A.hitap}.`, () => {}); }; for (const k of ['hiz', 'kalin']) $('a-' + k).onchange = (e) => { ayarKoy(k, +e.target.value); dene(); }; $('a-sesadi').onchange = (e) => { ayarKoy('sesAdi', e.target.value); dene(); }; $('dene').onclick = dene;
for (const b of $('a-yazi').children) b.onclick = () => ayarKoy('yazi', +b.value); $('a-hitap').onchange = (e) => ayarKoy('hitap', e.target.value.trim().slice(0, 20) || 'reğis'); $('a-sehir').onchange = (e) => { const k = depo(); k.sehir = e.target.value.trim().slice(0, 30) || null; depoYaz(k); };
$('kisa-form').onsubmit = (e) => { e.preventDefault(); const i = $('kisa-yeni'); if (i.value.trim()) { kisayolEkle(i.value.slice(0, 60)); i.value = ''; } };
$('ilk').onclick = () => { sifirlaAyar(); };
$('temizle').onclick = (e) => { const t = e.currentTarget; if (!('emin' in t.dataset)) { t.dataset.emin = ''; t.textContent = 'Hepsi silinsin mi? Bir daha bas'; return; } try { localStorage.removeItem('muhittin-telefon'); } catch { /* kapalı depo */ } sifirla(); ayarCiz(); t.textContent = 'Silindi'; delete t.dataset.emin; };

let kur = null; const ana = matchMedia('(display-mode:standalone)').matches; if (ana) B.dataset.ana = ''; addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); kur = e; $('kur').hidden = false; }); $('kur').onclick = async () => { if (!kur) return; kur.prompt(); await kur.userChoice; kur = null; $('kur').hidden = true; };
const kisalar = (K) => K.replaceChildren(...A.kisayol.map((y) => { const b = el('button', '', y); b.type = 'button'; b.onclick = () => { agiz.hazirla(); isle(y); }; return b; }));
const YOK = { alarm: 'Telefon alarmı buradan kurdurmadı. Saat uygulamasını açıp elle kurman gerekiyor.', sure: 'Telefonun saati açılmadı. Süreyi ben sayabilirim, sayfayı açık bırak.', kamera: 'Kamerayı telefon buradan açtırmadı. Ana ekrandan açman gerekiyor.', ayar: 'Telefon bu ayarı buradan açtırmadı. Ekranı yukarıdan aşağı çekince çoğu ayar orada.' };
const KUTU = [['Ara', 'ara', 'M6 4h3l1.5 4L8 10a12 12 0 0 0 6 6l2-2.500 4 1.500v3a2 2 0 0 1-2 2A15 15 0 0 1 4 6a2 2 0 0 1 2-2z'], ['Mesaj', 'mesaj at', 'M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9l-5 4z'], ['Alarm', 'alarm kur', 'M12 6a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM12 9.500V13l2.500 1.500M4 6.500 7 4M20 6.500 17 4'], ['Süre', 'süre tut', 'M7 3h10M7 21h10M8 3v4l4 5 4-5V3M8 21v-4l4-5 4 5v4'], ['Hava', 'bugün hava nasıl', 'M7 18a4 4 0 0 1-.5-7.970A6 6 0 0 1 18 11.500 3.300 3.300 0 0 1 17.500 18z'], ['Müzik', 'müzik aç', 'M9 18V6l10-2v12M9 18a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0zM19 16a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0z'], ['Not', 'not al', 'M6 3h9l4 4v14H6zM9 12h7M9 16h5'], ['Oyunlar', 'oyunlar aç', 'M7 8h10a4 4 0 0 1 4 4.500L20 17a2 2 0 0 1-3.500 1L15 16H9l-1.500 2A2 2 0 0 1 4 17l-1-4.500A4 4 0 0 1 7 8zM8 10.500v3M6.500 12h3M16 11.500v.010M17.500 13v.010']];
const selam = () => { const s = new Date().getHours(); return `${s < 5 ? 'İyi geceler' : s < 11 ? 'Günaydın' : s < 18 ? 'Merhaba' : 'İyi akşamlar'} ${A.hitap}`; };
function acilis() {
  const k = el('div', 'ornek'), kisa = el('div', 'kisa'), kutu = el('div', 'kutular'); $('selam').textContent = selam();
  for (const [ad, y, yol] of KUTU) { const b = el('button'), s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); b.type = 'button'; s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', yol); s.append(p); b.append(s, el('span', '', ad)); b.onclick = () => { agiz.hazirla(); isle(y); }; kutu.append(b); }
  kisalar(kisa); kutu.append(kisa); k.append(kutu); $('akis').append(k); } acilis();
{ const y = YOK[new URLSearchParams(location.search).get('yok')]; if (y) { history.replaceState(null, '', location.pathname); const o = el('div', 'onun'); o.append(el('p', 'soz', y)); koy(o); } }

{ const z = new Date(); let v = ''; try { v = localStorage['muhittin-rapor']; } catch { /* kapalı depo */ } if (z.getHours() >= 5 && z.getHours() < 12 && v !== z.toDateString() && B.dataset.dolu == null) setTimeout(async () => { const n = no, r = await sor('günlük rapor', ANDROID); if (n === no && B.dataset.dolu == null) cevapla({ ...r, sessizce: true }); }, 900); }          // günün ilk açılışında rapor kendiliğinden yazılır

// duygu: kürenin ve çevresinin rengi birkaç saniye değişir; utanınca yanakları kızarır
const DUYGU = { utan: [255, 104, 128], mutlu: [255, 205, 96], uzgun: [120, 156, 226], kizgin: [255, 92, 62], saskin: [196, 160, 255] }; let duygu = '', duyguSon = 0, duyguT = 0, yanak = 0;
function duy(a) { if (!DUYGU[a]) return; duygu = a; duyguSon = performance.now() + 7000; kureUyan?.(); B.dataset.duygu = a; B.style.setProperty('--renk', `rgb(${DUYGU[a]})`); clearTimeout(duyguT); duyguT = setTimeout(() => { duygu = ''; delete B.dataset.duygu; B.style.removeProperty('--renk'); }, 7000); }

// yüz: bıyıklı küre, açılışta ekranın ortasında. Dokununca konuşur, parmağı izler, çevresinde ışık taneleri döner. Uzun süre dokunulmazsa kare sayısı düşer (pil)
const T = $('kure'), C = T.getContext('2d'); let en = 0, boyu = 0, ol = 1, sonKare = 0, renk = [138, 150, 96], aci = 0, guc = 0, sonDok = 0, enCok = (navigator.deviceMemory || 8) <= 4 ? 1.25 : 2, yuk = 0, kareNo = 0, bekler = 0; const ZAYIF = enCok < 2; const uyan = kureUyan = () => { sonDok = performance.now(); if (bekler) { bekler = 0; requestAnimationFrame(ciz); } }; for (const o of ['pointerdown', 'keydown', 'input', 'focus']) addEventListener(o, uyan, { capture: true, passive: true }); document.addEventListener('visibilitychange', () => document.hidden || uyan()); const RENK = { hazir: [170, 186, 96], dinliyor: [206, 226, 84], dusunuyor: [222, 230, 246], konusuyor: [255, 176, 84] };
const IC = document.createElement('canvas'), Q = IC.getContext('2d'), QR = 56; IC.width = IC.height = QR * 2;
const BAK = { x: 0, y: 0, hx: 0, hy: 0 }, HALKA = [], TANE = Array.from({ length: 34 }, (_, i) => ({ f: i / 34 * 6.283 + (i * 7 % 5) * .1, y: i % 2 ? .42 : -.5, r: 1.2 + (i * 13 % 10) * .022, h: .75 + (i * 5 % 7) * .07, b: .6 + (i * 3 % 5) * .22 }));
function olc() { ol = Math.min(enCok, devicePixelRatio || 1); en = $('yuz').clientWidth; boyu = $('yuz').clientHeight; if (!en) return; T.width = en * ol; T.height = boyu * ol; T.style.cssText = `left:0;top:0;width:${en}px;height:${boyu}px`; const r = Math.min(boyu * .37, en * .34) * 1.36, s = $('isi').style; s.width = s.height = r * 2 + 'px'; s.left = en / 2 - r + 'px'; s.top = boyu / 2 - r + 'px'; } new ResizeObserver(olc).observe($('yuz')); olc();
const izle = (e) => { const r = $('yuz').getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2), u = Math.max(1, Math.hypot(x, y)); BAK.hx = x / u; BAK.hy = y / u; sonDok = performance.now(); }, birak = () => { BAK.hx = BAK.hy = 0; };
$('yuz').addEventListener('pointerdown', (e) => { izle(e); HALKA.push(performance.now()); }); $('yuz').addEventListener('pointermove', izle); for (const o of ['pointerup', 'pointercancel', 'pointerleave']) $('yuz').addEventListener(o, birak);
$('yuz').onclick = () => { if ($('yazi').value.trim()) return $('yazi').focus(); $('yaz').requestSubmit ? $('yaz').requestSubmit() : $('mik').click(); };
function tane(x, y, r, R, on) { for (const q of TANE) { const f = q.f + aci * q.h, z = Math.sin(f); if (on !== z > 0) continue; const c = Math.cos(f) * r * q.r, e = z * r * q.r * .3, px = x + c * Math.cos(q.y) - e * Math.sin(q.y), py = y + c * Math.sin(q.y) + e * Math.cos(q.y); C.fillStyle = `rgba(${R},${(on ? .75 : .28) * (.55 + guc * .45)})`; C.beginPath(); C.arc(px, py, r * .011 * q.b * (on ? 1.35 : .9) * (1 + guc), 0, 7); C.fill(); } }
function ciz(t) {
  const bos = hal === 'hazir' && !(duygu && t < duyguSon) ? t - sonDok : 0; if (document.hidden || bos > 45000) { bekler = 1; return; } requestAnimationFrame(ciz); if (t - sonKare < (bos > 8000 ? 95 : ZAYIF ? 40 : 30)) return; const bas = performance.now(); const dt = Math.min(80, t - sonKare); sonKare = t; if (!en || !boyu) return; const S = durgun();
  canli *= .93; const d = hal === 'konusuyor' ? agiz.duzey() : hal === 'dinliyor' ? Math.max(.12 + .08 * Math.sin(t / 240), canli * .7) : 0, H = duygu && t < duyguSon ? DUYGU[duygu] : RENK[hal], r = Math.min(boyu * .37, en * .34) * (1 + (S ? 0 : .012 * Math.sin(t / 1100) + d * .05)), y = boyu / 2, x = en / 2; renk = renk.map((v, i) => v + (H[i] - v) * .12); const R = renk.map(Math.round).join();
  guc += ((hal === 'hazir' ? 0 : hal === 'dusunuyor' ? .8 : .45 + d * .8) - guc) * .08; if (!S) aci += dt * (.00022 + guc * .0011); for (const k of ['x', 'y']) BAK[k] += (((S ? 0 : BAK['h' + k]) + (S || BAK.hx || BAK.hy ? 0 : k === 'x' ? .1 * Math.sin(t / 2300) : .06 * Math.sin(t / 1700))) - BAK[k]) * .14;
  C.setTransform(ol, 0, 0, ol, 0, 0); C.clearRect(0, 0, en, boyu); $('isi').style.opacity = Math.min(1, .62 + d * .8).toFixed(2); let g;
  while (HALKA.length && t - HALKA[0] > 900) HALKA.shift(); if (!S) for (const h of HALKA) { const p = Math.max(0, (t - h) / 900); C.strokeStyle = `rgba(${R},${.5 * (1 - p) ** 2})`; C.lineWidth = r * .02 * (1 - p) + .5; C.beginPath(); C.arc(x, y, r + (Math.min(boyu, en) / 2 - 3 - r) * (1 - (1 - p) ** 3), 0, 7); C.stroke(); }
  if (d > .02 && !S) { C.strokeStyle = `rgba(${R},.85)`; C.lineWidth = Math.max(1, r * .018); C.beginPath(); for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, u = r * (1.04 + d * .2 * Math.abs(Math.sin(i * 2.7 + t / 130) * Math.cos(i * .9 - t / 210))), c = Math.cos(a), s = Math.sin(a); C.moveTo(x + c * r * 1.02, y + s * r * 1.02); C.lineTo(x + c * u, y + s * u); } C.stroke(); }
  if (!S) tane(x, y, r, R, false);
  Q.globalCompositeOperation = 'source-over'; g = Q.createRadialGradient(QR * (.66 + BAK.x * .22), QR * (.58 + BAK.y * .22), QR * .06, QR, QR, QR); g.addColorStop(0, '#3d4657'); g.addColorStop(.32, '#171e29'); g.addColorStop(1, '#06080c'); Q.fillStyle = g; Q.fillRect(0, 0, QR * 2, QR * 2);
  Q.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const a = aci * (1.5 - i * .35) + i * 2.1, bx = QR * (1 + Math.cos(a) * .52), bz = QR * (1.3 + Math.sin(a * .8 + i) * .42); g = Q.createRadialGradient(bx, bz, 0, bx, bz, QR * .75); g.addColorStop(0, `rgba(${R},${.1 + guc * .13})`); g.addColorStop(1, `rgba(${R},0)`); Q.fillStyle = g; Q.fillRect(0, 0, QR * 2, QR * 2); }
  g = Q.createRadialGradient(QR, QR * .9, QR * .74, QR, QR, QR); g.addColorStop(0, `rgba(${R},0)`); g.addColorStop(1, `rgba(${R},${.34 + d * .3})`); Q.fillStyle = g; Q.fillRect(0, 0, QR * 2, QR * 2);
  C.save(); C.beginPath(); C.arc(x, y, r, 0, 7); C.clip(); C.drawImage(IC, x - r, y - r, r * 2, r * 2); C.restore();
  C.strokeStyle = `rgba(${R},.9)`; C.lineWidth = Math.max(1.2, r * .013); C.beginPath(); C.arc(x, y, r, 0, 7); C.stroke();
  if (hal === 'dusunuyor') { const a = t / 260; C.strokeStyle = '#fff'; C.lineWidth = r * .035; C.lineCap = 'round'; C.beginPath(); C.arc(x, y, r, a, a + .7); C.stroke(); }
  const bx = x + BAK.x * r * .13, w = r * .5 * (1 - Math.abs(BAK.x) * .07), k = r * .06 * (1 + d * 1.6), by = y + r * .02 + BAK.y * r * .13; C.fillStyle = `rgba(${R},.97)`; C.beginPath(); C.moveTo(bx, by); C.bezierCurveTo(bx + w * .3, by - r * .13, bx + w * .55, by + r * .1, bx + w, by - r * .1 - k); C.bezierCurveTo(bx + w * .82, by + r * .22, bx + w * .3, by + r * .24, bx, by + r * .1); C.bezierCurveTo(bx - w * .3, by + r * .24, bx - w * .82, by + r * .22, bx - w, by - r * .1 - k); C.bezierCurveTo(bx - w * .55, by + r * .1, bx - w * .3, by - r * .13, bx, by); C.fill();
  yanak += ((duygu === 'utan' ? 1 : 0) - yanak) * .1; if (yanak > .02) for (const q of [-1, 1]) { const ax = bx + q * r * .5, ay = by - r * .3; g = C.createRadialGradient(ax, ay, 0, ax, ay, r * .24); g.addColorStop(0, `rgba(255,96,124,${.75 * yanak})`); g.addColorStop(1, 'rgba(255,96,124,0)'); C.fillStyle = g; C.beginPath(); C.arc(ax, ay, r * .24, 0, 7); C.fill(); }
  if (!S) tane(x, y, r, R, true);
  yuk += (performance.now() - bas - yuk) * .1; if (++kareNo > 40 && yuk > 9 && enCok > .8) { enCok *= .75; kareNo = 0; olc(); }
} requestAnimationFrame(ciz);
window.speechSynthesis?.getVoices(); if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js'); depo(); dugme(); uygula();
