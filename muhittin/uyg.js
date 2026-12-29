// Telefonda tek başına Muhittin: dinle, cevapla, söyle. Adresler yalnız kullanıcının dokunuşuyla açılır.
import { kart, halka } from './kart.js';
import { Kulak, Agiz, AD, Tanima, yanki } from './kulak.js';
import { sor, sifirla, depo, yaz as depoYaz, kisiYaz, AGYOK } from './beyin.js';
import { oku as ayarOku, koy as ayarKoy, kisayolEkle, sifirlaAyar, RENKLER } from './ayar.js';
const $ = (k) => document.getElementById(k), B = document.body, ANDROID = /Android/i.test(navigator.userAgent), AZ = matchMedia('(prefers-reduced-motion:reduce)');
const SOZ = { hazir: 'Buradayım', dinliyor: 'Dinliyorum', dusunuyor: 'Bakıyorum', konusuyor: 'Anlatıyorum' };
let hal = 'hazir', surekli = false, bos = 0, canli = 0, no = 0, A = ayarOku(), ses = A.ses, izin = null;
const agiz = new Agiz(), durgun = () => AZ.matches || !A.hareket;
let kureUyan = null; function halde(h) { hal = h; kureUyan?.(); B.dataset.hal = h; $('durum').textContent = h === 'hazir' && kopuk ? 'İnternet yok. Süre ve notlar çalışır.' : SOZ[h]; dugme(); }
// internet: yoksa ne çalıştığı yazar. Telefon bağlı deyip de siteye ulaşılamazsa bir sonraki söze kadar yine öyle yazar
let kopuk = false; function agDurum(k = navigator.onLine === false) { kopuk = k; B.toggleAttribute('data-kopuk', k); if (hal === 'hazir') $('durum').textContent = k ? 'İnternet yok. Süre ve notlar çalışır.' : SOZ.hazir; } for (const o of ['online', 'offline']) addEventListener(o, () => agDurum());
function dugme() { const y = $('yazi').value.trim(), i = y ? 'gonder' : hal === 'dinliyor' || hal === 'konusuyor' && surekli ? 'bitir' : 'konus'; $('mik').dataset.is = i; $('mik').setAttribute('aria-label', { gonder: 'Gönder', bitir: 'Bitir', konus: 'Konuş' }[i]); }
const el = (t, s, y) => { const e = document.createElement(t); if (s) e.className = s; if (y != null) e.textContent = y; return e; };
// küre: söz azken büyük kalır, yazışma uzadıkça küçülüp yukarı çekilir. Boy değişince eski yerinden süzülür.
let yz = 0, yzT = 0;
const yari = (boy, en) => Math.min(boy * (boy < 110 ? .42 : .37), en * .34);
function kureYeri(degis) { const y = $('yuz'), a = y.getBoundingClientRect(); degis(); const b = y.getBoundingClientRect(), k = (q) => yari(q.height, q.width); if (durgun() || b.height < 20 || !y.animate || Math.abs(a.height - b.height) < 2) return; y.getAnimations().forEach((n) => n.effect?.getKeyframes?.().length === 2 && n.id === 'yer' && n.cancel()); y.animate([{ transform: `translateY(${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${Math.min(3, k(a) / k(b))})` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)', id: 'yer' }); }
const EN_AZ = 168;          // küre yazışmada da en az 124 nokta çapında kalır; yalnız klavye açıkken küçülür
function yzOlc() {
  yzT = 0; solma(); if (B.dataset.dolu == null) return; const A = $('akis'), Y = $('yuz').clientHeight, q = A.currentCSSZoom || 1, kisa = A.querySelectorAll('.senin').length > 1; let n;          // ikinci sorudan sonra küre 84 noktaya iner
  if (klavye) n = Math.max(56, Math.min(92, Math.round(gorunen() * .2))); else if (kisa) n = 100; else { const say = [...A.children].reduce((t, e) => t + e.offsetHeight + 12, 24) * q; n = Math.round(Math.max(EN_AZ, Math.min(innerHeight * .4, 320, A.clientHeight * q + Y - say)) / 14) * 14; }
  if (n === yz && kisa === B.hasAttribute('data-kisa')) return; kureYeri(() => { yz = n; B.toggleAttribute('data-kisa', kisa); B.style.setProperty('--yz', n + 'px'); }); dibe(); solma(); }
// Klavye: görünen yükseklik (visualViewport) ölçülür. Kimi telefon sayfayı küçültür, kimi klavyeyi üstüne bindirir; ikisinde de yazı yeri klavyenin hemen üstünde durur
const VV = window.visualViewport, gorunen = () => (VV && VV.scale < 1.05 ? Math.min(VV.height, innerHeight) : innerHeight), TAM = {}; let klavye = false, ekT = 0;
function ekran() {
  ekT = 0; const y = Math.round(gorunen()), g = innerWidth, o = document.activeElement, odak = o && /^(TEXTAREA|INPUT)$/.test(o.tagName) && !/^(checkbox|range)$/.test(o.type); TAM[g] = Math.max(TAM[g] || 0, y); const k = odak && TAM[g] - y > 120 || g < 600 && y < 540, S = document.documentElement.style;
  const uygulaK = () => { klavye = k; B.toggleAttribute('data-klavye', k); B.toggleAttribute('data-cokdar', y < 260); if (k) { S.setProperty('--h', y + 'px'); S.setProperty('--ust', Math.round(VV?.offsetTop || 0) + 'px'); } else { S.removeProperty('--h'); S.removeProperty('--ust'); } };
  if (k !== klavye) kureYeri(uygulaK); else uygulaK(); if (k && scrollY) scrollTo(0, 0); yzOlc(); if (B.dataset.dolu != null) { if ($('akis').contains(o) && odak) o.closest('.kart').scrollIntoView({ block: 'end' }); else dibe(); solma(); } }
const ekranSor = () => { ekT ||= requestAnimationFrame(ekran); }; VV?.addEventListener('resize', ekranSor); VV?.addEventListener('scroll', ekranSor); addEventListener('resize', ekranSor); addEventListener('focusin', ekranSor); addEventListener('focusout', ekranSor);
const solma = () => { const A = $('akis'); A.classList.toggle('kaydi', A.scrollTop > 6); const s = Math.max(0, Math.min(44, Math.round(A.scrollHeight - A.scrollTop - A.clientHeight))) + 'px'; if (A.style.getPropertyValue('--as') !== s) A.style.setProperty('--as', s); };          // üstte ve altta kalan söz yarıdan kesilmez, solarak gider
// cevap ekrana sığıyorsa dibe, sığmıyorsa başına kayar: uzun cevap başından okunur
function dibe(yumusak) { const A = $('akis'), e = A.lastElementChild, bas = e?.classList.contains('onun') && e.offsetHeight > A.clientHeight - 68; A.scrollTo({ top: bas ? e.offsetTop - 56 : 1e6, behavior: yumusak && !durgun() ? 'smooth' : 'auto' }); }          // 56: üstteki solmanın altı; offsetTop giriş hareketinden etkilenmez
new MutationObserver(() => { yzT ||= requestAnimationFrame(yzOlc); }).observe($('akis'), { childList: true, subtree: true, characterData: true });
function koy(e) { document.querySelector('.ornek')?.remove(); if (e.id !== 'sozun') document.querySelector('.yanlis')?.remove(); if (B.dataset.dolu == null) kureYeri(() => { $('selam').hidden = true; hizliKur(); yz = Math.round(Math.min(innerHeight * .4, 320) / 14) * 14; B.style.setProperty('--yz', yz + 'px'); B.dataset.dolu = ''; }); $('akis').append(e); while ($('akis').children.length > 60) $('akis').firstChild.remove(); dibe(true); return e; }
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
  const n = ++no, s = el('div', 'senin'); agDurum(); s.append(el('p', 'soz', y)); koy(s); halde('dusunuyor'); const r = await sor(y, ANDROID); if (n === no) cevapla(r);
}
// Fener, arka kameranın ışığıdır: görüntü gösterilmez ve saklanmaz; sayfadan çıkınca söner.
let isik = null; function isikKapat() { isik?.getTracks().forEach((t) => t.stop()); isik = null; }
async function fener(a) {
  isikKapat(); if (!a) return ''; try { isik = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } } }); const t = isik.getVideoTracks()[0]; if (!t.getCapabilities?.().torch) throw 0; await t.applyConstraints({ advanced: [{ torch: true }] }); return ''; }
  catch (e) { isikKapat(); return e?.name === 'NotAllowedError' ? 'Fener için kamera izni gerekiyor. İzin verirsen yakarım.' : 'Bu telefonda feneri buradan yakamadım. Ekranı yukarıdan aşağı çekince fener düğmesi çıkar.'; }
}
const birakDis = () => { surekliDe(false); kulak.kapat(); agiz.sus(); halde('hazir'); };
const tikla = (y) => () => { agiz.hazirla(); kulak.kapat(); agiz.sus(); isle(y); };
// "Yanlış mı?" yalnız son cevapta: kullanıcının sözüne verilmiş, soru sormayan cevapta
const yanlisSorulur = (r) => $('akis').lastElementChild?.classList.contains('senin') && !r.secenek?.length && !r.grup && !r.kisiForm && !/\?\s*$/.test(r.soz) && !/^(Kusura bakma|Öğrendim|Peki ne demek)/.test(r.soz);
function yanlisDugme() { const b = el('button', 'yanlis', 'Yanlış mı?'); b.type = 'button'; b.onclick = () => { b.remove(); tikla('yanlış anladın')(); }; return b; }
async function cevapla(r) {
  if (r.soz === AGYOK) agDurum(true);
  if (r.sesSec === 'erkek') { const v = Agiz.sesler().filter((x) => /^tr/i.test(x.lang)), e = v.find((x) => /Ahmet/i.test(x.name)) || v.find((x) => Agiz.erkek(x)); if (e) { ayarKoy('sesAdi', e.name); r = { soz: /Ahmet/i.test(e.name) ? 'Tamam, artık Ahmet’in sesiyle konuşuyorum.' : 'Bu telefonda Ahmet yok, erkek sese geçtim.' }; } }
  if ('fener' in r) { const h = await fener(r.fener); if (h) r.soz = h; } if (r.titret && !navigator.vibrate?.([200, 100, 400])) r.soz = 'Bu telefon buradan titremiyor.';
  const taze = r.hemen && r.ac && !document.hidden && navigator.userActivation?.isActive && !/^(tel|sms|mailto):|wa\.me\/\d/.test(r.ac[1]); if (taze) r.soz = 'Açıyorum.';
  const o = el('div', 'onun'), kr = r.rapor ? null : kart(r), tek = !kr && !r.liste && /^(Yaklaşık |Saat )?[−-]?[\d.,/√]+( eder)?\.$/.test(r.soz) && r.soz.match(/^(Yaklaşık )?(?:Saat )?([−-]?[\d.,/√]*[\d√])/); if (kr || tek) o.classList.add('genis'); const L = [...(r.aclar || (r.ac ? [r.ac] : []))], saat = r.sayac ? L.splice(L.findIndex((x) => /SET_TIMER/.test(x[1])) >>> 0, 1)[0] : null; o.append(el('p', 'soz' + (kr || tek || r.sayac && !L.length ? ' gizli' : ''), r.soz)); if (kr) o.append(kr); else if (tek) o.append(kart({ kart: { tur: 'sayi', satir: [[tek[1] ? 'Yaklaşık' : '', tek[2].replace('-', '−')]] } })); if (kr?.classList.contains('hafta')) r = { ...r, liste: null }; if (r.liste?.length) { const u = el('ul'); for (const x of r.liste) u.append(el('li', '', x)); o.append(u); }
  if (r.grup) { for (const [ad, S] of r.grup) { const g = el('div', 'grup'), d = el('div', 'secenek esit'); g.append(el('h3', '', ad), d); for (const y of S) { const b = el('button', 'yan', y); b.type = 'button'; b.onclick = tikla(y); d.append(b); } o.append(g); } if (r.altNot) o.append(el('small', 'kaynak', r.altNot)); }
  if (r.duygu) duy(r.duygu); if (r.rapor) try { localStorage['muhittin-rapor'] = new Date().toDateString(); } catch { /* kapalı depo */ } if (L.length || r.secenek || r.alarm) {
    const d = el('div', 'secenek' + (!L.length && (r.secenek?.length > 2 || r.ekleSon) ? ' esit' : '')); for (const [ad, adres] of L) { const a = el('a', 'dugme', ad); a.href = adres; if (/^https:/.test(adres)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } a.onclick = birakDis; d.append(a); }
    if (r.alarm) { const b = el('button', 'yan', 'Sen uyandır'); b.type = 'button'; b.onclick = () => geceKur(r.alarm); d.append(b); }
    for (const y of r.secenek || []) { const b = el('button', 'yan', y); b.type = 'button'; b.onclick = () => { agiz.hazirla(); kulak.kapat(); agiz.sus(); d.querySelectorAll('.yan').forEach((x) => { x.disabled = true; }); isle(y); }; d.append(b); } o.append(d);
  }
  if (r.kaynak) o.append(el('small', 'kaynak', r.kaynak)); if (r.kisiForm || r.grup) o.classList.add('genis'); if (r.kisiForm) o.append(kisiKarti(r.kisiForm)); if (r.sayac) { o.classList.add('sade', 'genis'); sayac(o, r, saat); } if (yanlisSorulur(r)) o.append(yanlisDugme()); koy(o); if (taze) { o.querySelector('a.dugme').click(); return; } if (r.durdur) document.querySelectorAll('.sayac button').forEach((b) => b.click()); if (r.bitir) surekliDe(false); if (r.ayarAc) { surekliDe(false); ayar(true); }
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
$('akis').addEventListener('scroll', solma, { passive: true });
function sayac(o, r, saat) {
  const sn = r.sayac, e = el('div', 'sayac'), h = halka(), z = el('b'), x = el('button', '', 'Durdur'), son = Date.now() + sn * 1000, d = el('div', 'daire'), sira = el('div', 'secenek'), not = el('small', '', r.sayacNot || ''); x.type = 'button'; if (r.sayacAd) e.append(el('small', '', r.sayacAd)); d.append(h.s, z); sira.append(x);
  if (saat) { const a = el('a', 'dugme', saat[0]); a.href = saat[1]; a.onclick = birakDis; sira.append(a); } e.append(d, sira, not); o.append(e);
  let t = 0; const bitir = (y) => { clearTimeout(t); h.ayar(y === 'Süre doldu' ? 1 : 0); e.classList.add('bitti'); z.textContent = y; sira.remove(); not.remove(); goz?.disconnect(); hap.remove(); };
  // Sayaç yukarı kayınca kalan süre üst köşede görünür; dokununca sayaca döner
  const hap = el('button'), goz = window.IntersectionObserver && new IntersectionObserver(([g]) => { hap.hidden = g.isIntersecting; }, { root: $('akis'), threshold: .6 }); hap.id = 'kalan'; hap.type = 'button'; hap.hidden = true; hap.setAttribute('aria-label', 'Kalan süreye dön'); hap.onclick = () => e.scrollIntoView({ block: 'center' }); document.querySelector('#kalan')?.remove(); document.querySelector('header').append(hap); goz?.observe(d);
  const vur = () => { const kalan = son - Date.now(), k = Math.max(0, Math.round(kalan / 1000)), sa = Math.floor(k / 3600), iki = (n) => String(n).padStart(2, '0'); h.ayar(k / sn); z.textContent = sa ? `${sa}:${iki(Math.floor(k / 60) % 60)}:${iki(k % 60)}` : `${Math.floor(k / 60)}:${iki(k % 60)}`; hap.textContent = z.textContent;
    if (k) t = setTimeout(vur, Math.max(60, kalan - (k - .5) * 1000 + 8)); else { bitir('Süre doldu'); if (A.titre) navigator.vibrate?.([300, 120, 300, 120, 600]); if (ses) agiz.soyle('Süre doldu.', () => {}); } };          // saniyede bir kez uyanır
  x.onclick = () => bitir('Durduruldu'); vur(); }
// Kişi kartı: ad ve numara. "Kaydet" yalnız kaydeder; arama ve mesaj düğmesine yine kullanıcı basar
function kisiKarti(f) {
  const k = el('form', 'kart kisi'), ad = el('input'), n = el('input'), u = el('small'), b = el('button', 'ana', 'Kaydet'); k.noValidate = true; ad.type = 'text'; ad.maxLength = 30; ad.placeholder = 'Adı'; ad.value = f.ad || ''; ad.enterKeyHint = 'next'; n.type = 'tel'; n.maxLength = 20; n.placeholder = '05…'; n.enterKeyHint = 'done'; ad.autocomplete = n.autocomplete = 'off'; ad.setAttribute('aria-label', 'Adı'); n.setAttribute('aria-label', 'Numarası'); u.setAttribute('role', 'alert'); u.hidden = true; b.type = 'submit'; k.append(ad, n, u, b);
  k.onsubmit = (e) => { e.preventDefault(); agiz.hazirla(); const r = kisiYaz(ad.value, n.value, f.is, f.metin); if (r.hata) { u.hidden = false; u.textContent = r.hata; if (r.yer) (r.yer === 'ad' ? ad : n).focus({ preventScroll: true }); k.scrollIntoView({ block: 'end' }); return; } document.activeElement?.blur(); k.remove(); kulak.kapat(); agiz.sus(); no++; cevapla(r); }; return k; }

$('yaz').onsubmit = (e) => { e.preventDefault(); agiz.hazirla(); const y = $('yazi').value.trim(); if (y) { kulak.kapat(); $('sozun')?.remove(); agiz.sus(); $('yazi').value = ''; boy(); isle(y); return; } if (hal === 'dinliyor') { if (kulak.yazi) kulak.bitir?.(); else { surekliDe(false); kulak.kapat(); halde('hazir'); } return; } if (hal === 'konusuyor' && surekli) { surekliDe(false); agiz.sus(); halde('hazir'); return; } no++; surekliDe(true); bos = 0; dinle(); };
const boy = () => { const t = $('yazi'); t.style.height = '52px'; t.style.height = Math.min(120, t.scrollHeight) + 'px'; dugme(); }; $('yazi').oninput = boy; $('yazi').onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('yaz').requestSubmit(); } };
$('surekli').onclick = () => { agiz.hazirla(); if (surekli) { surekliDe(false); if (hal === 'dinliyor') { kulak.kapat(); $('sozun')?.remove(); halde('hazir'); } } else { surekliDe(true); bos = 0; dinle(); } };
document.addEventListener('visibilitychange', () => { if (document.hidden) { isikKapat(); surekliDe(false); kulak.kapat(); $('sozun')?.remove(); if (hal === 'dinliyor') halde('hazir'); } });
// Ayar yüzü: her satır anında uygulanır. Aynı ayarlar sözle de değişir (ayar.js)
function uygula() {
  A = ayarOku(); ses = A.ses; Object.assign(Agiz.tercih, { hiz: A.hiz, kalin: A.kalin, ad: A.sesAdi, erkek: A.erkekSes }); const v = RENKLER[A.renk] || RENKLER.limon, n = parseInt(v.slice(1), 16), R = [n >> 16, n >> 8 & 255, n & 255];
  document.documentElement.style.setProperty('--limon', v); RENK.dinliyor = R; RENK.hazir = R.map((x) => Math.round(x * .82)); B.dataset.yazi = A.yazi; B.toggleAttribute('data-durgun', !A.hareket);
  $('selam').textContent = selam(); if (!$('ayar-yuzu').hidden) ayarCiz(); const K = document.querySelector('.ornek'); if (K) seritDoldur(K); if (B.dataset.dolu != null) hizliKur();
}
function ayarCiz() {
  $('a-ses').checked = A.ses; $('a-titre').checked = A.titre; $('a-hareket').checked = A.hareket; $('a-hiz').value = A.hiz; $('a-kalin').value = A.kalin; if (document.activeElement !== $('a-hitap')) $('a-hitap').value = A.hitap; if (document.activeElement !== $('a-sehir')) $('a-sehir').value = depo().sehir || '';
  const L = Agiz.sesler().filter((v) => /^tr/i.test(v.lang)), S = $('a-sesadi'), simdi = Agiz.sec()?.name; S.replaceChildren(...L.map((v, i) => { const o = el('option', '', v.name.replace(/Microsoft |Online \(Natural\) - .*| - Turkish.*|Google /g, '').trim() || `Ses ${i + 1}`); o.value = v.name; o.selected = v.name === simdi; return o; })); $('a-sesadi-satir').hidden = L.length < 2;
  $('a-ses-not').textContent = Agiz.yok() ? 'Telefonunda Türkçe ses kurulu değil.' : /Ahmet/i.test(simdi) ? '' : 'Erkek ses: telefonun ayarlarında “Metin okuma”yı ara, Google’ın dişlisinden Türkçe sesi değiştir.';
  for (const b of $('a-yazi').children) b.setAttribute('aria-pressed', +b.value === A.yazi); $('a-renk').replaceChildren(...Object.entries(RENKLER).map(([ad, r]) => { const b = el('button'); b.type = 'button'; b.style.setProperty('--r', r); b.setAttribute('aria-label', ad); b.setAttribute('aria-pressed', ad === A.renk); b.onclick = () => ayarKoy('renk', ad); return b; }));
  const d = depo(), satir = (y, sil) => { const e = el('li'), b = el('button', '', 'Sil'); e.append(el('span', '', y)); b.type = 'button'; b.setAttribute('aria-label', 'Sil: ' + y); b.onclick = sil; e.append(b); return e; }, bos = (y) => el('li', 'bos', y), yenile = (f) => () => { const k = depo(); f(k); depoYaz(k); ayarCiz(); };
  $('l-kisa').replaceChildren(...A.kisayol.map((y) => satir(y, () => ayarKoy('kisayol', ayarOku().kisayol.filter((x) => x !== y))))); $('kisa-form').hidden = A.kisayol.length >= 6;
  const doldur = (k, L, y) => { $(k).replaceChildren(...(L.length ? L : [bos(y)])); $(k + '-say').textContent = L.length || ''; };
  doldur('l-kisi', Object.entries(d.kisi).map(([a, n]) => satir(`${a[0].toLocaleUpperCase('tr') + a.slice(1)} · 0${n.slice(2)}`, yenile((k) => delete k.kisi[a]))), '“Annemin numarası 5…” diye söyle.'); doldur('l-not', d.not.map((n, i) => satir(n.y, yenile((k) => k.not.splice(i, 1)))), '“Not al …” diye söyle.'); doldur('l-ders', [...Object.entries(d.ders).map(([a, b]) => satir(`${a} → ${b}`, yenile((k) => delete k.ders[a]))), ...Object.entries(d.bilgim || {}).map(([a, b]) => satir(`${a} → ${b}`, yenile((k) => delete k.bilgim[a])))], '“Film gecesi dersem YouTube aç” diye öğret.');
  const E = eksikler(); doldur('l-eksik', E.map((x) => { const e = el('li'), b = el('button', 'ogret', 'Öğret'); b.type = 'button'; b.setAttribute('aria-label', 'Öğret: ' + x.s); b.onclick = () => { ayar(false); sifirla(); tikla(`“${x.s}” öğret`)(); }; e.append(el('span', '', x.s), ...(x.n > 1 ? [el('small', '', `${x.n} kez`)] : []), b); return e; }), 'Şimdilik yok.'); $('paylas').hidden = !E.length; $('paylas').textContent = 'Listeyi paylaş';
}
const eksikler = () => [...(depo().eksik || [])].sort((a, b) => b.n - a.n || b.z - a.z);
$('paylas').onclick = async () => {          // yalnız basınca; telefonun paylaşma penceresi yoksa panoya
  const t = $('paylas'), text = 'Muhittin’in bilemedikleri:\n' + eksikler().map((x) => `- ${x.s}${x.n > 1 ? ` (${x.n} kez)` : ''}`).join('\n');
  if (navigator.share) try { await navigator.share({ text }); return; } catch (e) { if (e?.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); t.textContent = 'Kopyalandı'; } catch { t.textContent = 'Kopyalanamadı'; }
};
function ayar(a) { $('ayar-yuzu').hidden = $('perde').hidden = !a; $('temizle').textContent = 'Kayıtlı her şeyi sil'; delete $('temizle').dataset.emin; if (a) { agiz.hazirla(); ayarCiz(); $('ayar-yuzu').scrollTop = 0; } (a ? $('tamam') : $('ayar')).focus({ preventScroll: true }); }
$('ayar').onclick = () => ayar(true); $('tamam').onclick = $('perde').onclick = () => ayar(false); document.onkeydown = (e) => { if (e.key === 'Escape' && !$('ayar-yuzu').hidden) ayar(false); };
addEventListener('muhittin-ayar', uygula); window.speechSynthesis?.addEventListener?.('voiceschanged', () => { if (!$('ayar-yuzu').hidden) ayarCiz(); });
$('a-ses').onchange = (e) => { if (!e.target.checked) agiz.sus(); ayarKoy('ses', e.target.checked); }; for (const k of ['titre', 'hareket']) $('a-' + k).onchange = (e) => ayarKoy(k, e.target.checked);
const dene = () => { surekliDe(false); kulak.kapat(); halde('hazir'); agiz.soyle(`Böyle konuşuyorum ${A.hitap}.`, () => {}); }; for (const k of ['hiz', 'kalin']) $('a-' + k).onchange = (e) => { ayarKoy(k, +e.target.value); dene(); }; $('a-sesadi').onchange = (e) => { ayarKoy('erkekSes', false); ayarKoy('sesAdi', e.target.value); dene(); }; $('dene').onclick = dene;
for (const b of $('a-yazi').children) b.onclick = () => ayarKoy('yazi', +b.value); $('a-hitap').onchange = (e) => ayarKoy('hitap', e.target.value.trim().slice(0, 20) || 'reğis'); $('a-sehir').onchange = (e) => { const k = depo(); k.sehir = e.target.value.trim().slice(0, 30) || null; depoYaz(k); };
$('kisa-form').onsubmit = (e) => { e.preventDefault(); const i = $('kisa-yeni'); if (i.value.trim()) { kisayolEkle(i.value.slice(0, 60)); i.value = ''; } };
$('ilk').onclick = () => { sifirlaAyar(); };
$('temizle').onclick = (e) => { const t = e.currentTarget; if (!('emin' in t.dataset)) { t.dataset.emin = ''; t.textContent = 'Hepsi silinsin mi? Bir daha bas'; return; } try { localStorage.removeItem('muhittin-telefon'); } catch { /* kapalı depo */ } sifirla(); ayarCiz(); t.textContent = 'Silindi'; delete t.dataset.emin; };

let kur = null; const ana = matchMedia('(display-mode:standalone)').matches; if (ana) B.dataset.ana = ''; addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); kur = e; $('kur').hidden = false; }); $('kur').onclick = async () => { if (!kur) return; kur.prompt(); await kur.userChoice; kur = null; $('kur').hidden = true; };
const YOK = { alarm: 'Telefon alarmı buradan kurdurmadı. Saat uygulamasını açıp elle kurman gerekiyor.', sure: 'Telefonun saati açılmadı. Süreyi ben sayabilirim, sayfayı açık bırak.', kamera: 'Kamerayı telefon buradan açtırmadı. Ana ekrandan açman gerekiyor.', ayar: 'Telefon bu ayarı buradan açtırmadı. Ekranı yukarıdan aşağı çekince çoğu ayar orada.' };
const KUTU = [['Ara', 'ara', 'M6 4h3l1.5 4L8 10a12 12 0 0 0 6 6l2-2.500 4 1.500v3a2 2 0 0 1-2 2A15 15 0 0 1 4 6a2 2 0 0 1 2-2z'], ['Mesaj', 'mesaj at', 'M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9l-5 4z'], ['Alarm', 'alarm kur', 'M12 6a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM12 9.500V13l2.500 1.500M4 6.500 7 4M20 6.500 17 4'], ['Süre', 'süre tut', 'M7 3h10M7 21h10M8 3v4l4 5 4-5V3M8 21v-4l4-5 4 5v4'], ['Hava', 'bugün hava nasıl', 'M7 18a4 4 0 0 1-.5-7.970A6 6 0 0 1 18 11.500 3.300 3.300 0 0 1 17.500 18z'], ['Müzik', 'müzik aç', 'M9 18V6l10-2v12M9 18a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0zM19 16a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0z'], ['Not', 'not al', 'M6 3h9l4 4v14H6zM9 12h7M9 16h5'], ['Oyunlar', 'oyunlar aç', 'M7 8h10a4 4 0 0 1 4 4.500L20 17a2 2 0 0 1-3.500 1L15 16H9l-1.500 2A2 2 0 0 1 4 17l-1-4.500A4 4 0 0 1 7 8zM8 10.500v3M6.500 12h3M16 11.500v.010M17.500 13v.010']];
// Kendi düğmeleri de aynı çizgi diliyle simge taşır; "Neler yapabilirsin?" hep başa gelir
const SIMGE = [[/^neler yap|^yardım/i, 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.500 9.500a2.500 2.500 0 1 1 3.600 2.200c-.8.4-1.100.9-1.100 1.800M12 16.500v.010'], [/rapor|özet/i, 'M4 5h13v13a2 2 0 0 0 2 2H6a2 2 0 0 1-2-2zM17 9h3v9a2 2 0 0 1-2 2M7.500 9h6M7.500 12.500h6M7.500 16h4'], [/dolar|euro|avro|sterlin|altın|lira/i, 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM14.500 9.300c-.4-1-1.300-1.500-2.500-1.500-1.400 0-2.500.8-2.500 2s1 1.800 2.500 2.200 2.500 1 2.500 2.200-1.100 2-2.500 2c-1.200 0-2.200-.5-2.600-1.500M12 6v12'], [/fıkra|bilmece|şaka/i, 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8.500 14a4 4 0 0 0 7 0M9 9.500v.010M15 9.500v.010'], [/hava|yağmur/i, KUTU[4][2]], [/alarm|uyandır/i, KUTU[2][2]], [/dakika|süre/i, KUTU[3][2]], [/müzik|şarkı|çal$/i, KUTU[5][2]], [/not/i, KUTU[6][2]], [/oyun/i, KUTU[7][2]], [/ ara$/i, KUTU[0][2]], [/mesaj|yaz$/i, KUTU[1][2]]], YILDIZ = 'M12 4l2.300 5 5.200.600-3.900 3.600 1.100 5.300-4.700-2.700-4.700 2.700 1.100-5.300L4.500 9.600l5.200-.600z';
const simgeDugme = (ad, y, yol) => { const b = el('button'), N = 'http://www.w3.org/2000/svg', s = document.createElementNS(N, 'svg'), p = document.createElementNS(N, 'path'); b.type = 'button'; s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', yol); s.append(p); b.append(s, el('span', '', ad)); b.onclick = tikla(y); return b; };
const kisaDugmeler = () => [...A.kisayol].sort((a, b) => /^(neler yap|yardım)/i.test(b) - /^(neler yap|yardım)/i.test(a)).map((y) => simgeDugme(y, y, (SIMGE.find(([k]) => k.test(y)) || [0, YILDIZ])[1])), yardimMi = (b) => /^neler yap/i.test(b.textContent.trim());
const ilkDort = [0, 1, 2, 4], hizliKur = () => $('hizli').replaceChildren(...ilkDort.map((i) => simgeDugme(...KUTU[i])), ...kisaDugmeler(), ...[3, 5, 6, 7].map((i) => simgeDugme(...KUTU[i])));          // yazışırken aynı işler yazı yerinin üstünde ince sıra olur
const selam = () => { const s = new Date().getHours(); return `${s < 5 ? 'İyi geceler' : s < 11 ? 'Günaydın' : s < 18 ? 'Merhaba' : 'İyi akşamlar'} ${A.hitap}`; };
// Açılış şeridi: dört eşit kutu görünür, gerisi (kendi düğmelerin de) kayarak gelir. "Neler yapabilirsin?" kutu değil, altta ince yazı
function seritDoldur(k) {
  const kisa = el('div', 'kisa'), kutu = el('div', 'kutular'), iz = el('i', 'iz'), c = el('b'), B_ = kisaDugmeler(); iz.setAttribute('aria-hidden', 'true'); iz.append(c);
  kisa.append(...B_.filter((b) => !yardimMi(b))); kutu.append(...ilkDort.map((i) => simgeDugme(...KUTU[i])), kisa, ...[3, 5, 6, 7].map((i) => simgeDugme(...KUTU[i])));
  k.replaceChildren(kutu, iz, ...B_.filter(yardimMi).map((b) => { b.className = 'yardim'; b.querySelector('svg').remove(); return b; }));
  const yer = () => { const g = kutu.clientWidth, t = kutu.scrollWidth; if (!g) return; iz.style.visibility = t > g + 2 ? '' : 'hidden'; c.style.width = g / t * 100 + '%'; c.style.transform = `translateX(${kutu.scrollLeft / g * 100}%)`; };
  kutu.addEventListener('scroll', yer, { passive: true }); requestAnimationFrame(yer);
}
function acilis() { const k = el('div', 'ornek'); $('selam').textContent = selam(); seritDoldur(k); $('akis').append(k); } acilis();
// #soz= ile gelen söz sunucuya hiç gitmez: okunur okunmaz adresten silinir, 200 harften uzunu ya da bozuğu yok sayılır
const adresSozu = () => { const h = location.hash; if (!h.startsWith('#soz=')) return ''; history.replaceState(null, '', location.pathname + location.search); try { const y = decodeURIComponent(h.slice(5)).trim(); return y.length > 200 ? '' : y; } catch { return ''; } }, adresten = adresSozu();
const kutuyaYaz = (y) => { const k = $('yazi'); k.value = y; k.dispatchEvent(new Event('input', { bubbles: true })); k.focus(); };
{ const y = YOK[new URLSearchParams(location.search).get('yok')]; if (y) { history.replaceState(null, '', location.pathname); const o = el('div', 'onun'); o.append(el('p', 'soz', y)); koy(o); } }

// Ana sayfadaki aramadan (?soz=) ya da başka sayfadan (#soz=) gelen söz kutuya yazılır; gönderen kullanıcıdır, kendiliğinden çalışmaz
{ const s = (new URLSearchParams(location.search).get('soz') || '').trim().slice(0, 200), y = adresten || s; if (s) history.replaceState(null, '', location.pathname); if (y) setTimeout(() => kutuyaYaz(y), 0); }
addEventListener('hashchange', () => { const y = adresSozu(); if (y) { if (!$('ayar-yuzu').hidden) ayar(false); kutuyaYaz(y); } });
{ const z = new Date(); let v = ''; try { v = localStorage['muhittin-rapor']; } catch { /* kapalı depo */ } if (z.getHours() >= 5 && z.getHours() < 12 && v !== z.toDateString() && B.dataset.dolu == null) setTimeout(async () => { const n = no, r = await sor('günlük rapor', ANDROID); if (n === no && B.dataset.dolu == null) cevapla({ ...r, sessizce: true }); }, 900); }          // günün ilk açılışında rapor kendiliğinden yazılır

// duygu: kürenin ve çevresinin rengi birkaç saniye değişir; utanınca yanakları kızarır
const DUYGU = { utan: [255, 104, 128], mutlu: [255, 205, 96], uzgun: [120, 156, 226], kizgin: [255, 92, 62], saskin: [196, 160, 255] }; let duygu = '', duyguSon = 0, duyguT = 0, yanak = 0;
function duy(a) { if (!DUYGU[a]) return; duygu = a; duyguSon = performance.now() + 7000; kureUyan?.(); B.dataset.duygu = a; B.style.setProperty('--renk', `rgb(${DUYGU[a]})`); clearTimeout(duyguT); duyguT = setTimeout(() => { duygu = ''; delete B.dataset.duygu; B.style.removeProperty('--renk'); }, 7000); }

// yüz: bıyıklı küre, açılışta ekranın ortasında. Dokununca konuşur, parmağı izler, çevresinde ışık taneleri döner. Uzun süre dokunulmazsa kare sayısı düşer (pil)
const T = $('kure'), C = T.getContext('2d'); let en = 0, boyu = 0, ol = 1, sonKare = 0, renk = [138, 150, 96], aci = 0, guc = 0, sonDok = 0, enCok = (navigator.deviceMemory || 8) <= 4 ? 1.25 : 2, yuk = 0, kareNo = 0, bekler = 0; const ZAYIF = enCok < 2; const uyan = kureUyan = () => { sonDok = performance.now(); if (bekler) { bekler = 0; requestAnimationFrame(ciz); } }; for (const o of ['pointerdown', 'keydown', 'input', 'focus']) addEventListener(o, uyan, { capture: true, passive: true }); document.addEventListener('visibilitychange', () => document.hidden || uyan()); const RENK = { hazir: [170, 186, 96], dinliyor: [206, 226, 84], dusunuyor: [222, 230, 246], konusuyor: [255, 176, 84] };
const IC = document.createElement('canvas'), Q = IC.getContext('2d'), QR = 56; IC.width = IC.height = QR * 2;
const BAK = { x: 0, y: 0, hx: 0, hy: 0 }, HALKA = [], TANE = Array.from({ length: 34 }, (_, i) => ({ f: i / 34 * 6.283 + (i * 7 % 5) * .1, y: i % 2 ? .42 : -.5, r: 1.2 + (i * 13 % 10) * .022, h: .75 + (i * 5 % 7) * .07, b: .6 + (i * 3 % 5) * .22 }));
function olc() { ol = Math.min(enCok, devicePixelRatio || 1); en = $('yuz').clientWidth; boyu = $('yuz').clientHeight; if (!en) return; T.width = en * ol; T.height = boyu * ol; T.style.cssText = `left:0;top:0;width:${en}px;height:${boyu}px`; const r = yari(boyu, en) * 1.36, s = $('isi').style; s.width = s.height = r * 2 + 'px'; s.left = en / 2 - r + 'px'; s.top = boyu / 2 - r + 'px'; } new ResizeObserver(olc).observe($('yuz')); olc();
const izle = (e) => { const r = $('yuz').getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2), u = Math.max(1, Math.hypot(x, y)); BAK.hx = x / u; BAK.hy = y / u; sonDok = performance.now(); }, birak = () => { BAK.hx = BAK.hy = 0; };
$('yuz').addEventListener('pointerdown', (e) => { izle(e); HALKA.push(performance.now()); }); $('yuz').addEventListener('pointermove', izle); for (const o of ['pointerup', 'pointercancel', 'pointerleave']) $('yuz').addEventListener(o, birak);
$('yuz').onclick = () => { if ($('yazi').value.trim()) return $('yazi').focus(); $('yaz').requestSubmit ? $('yaz').requestSubmit() : $('mik').click(); };
function tane(x, y, r, R, on) { for (const q of TANE) { const f = q.f + aci * q.h, z = Math.sin(f); if (on !== z > 0) continue; const c = Math.cos(f) * r * q.r, e = z * r * q.r * .3, px = x + c * Math.cos(q.y) - e * Math.sin(q.y), py = y + c * Math.sin(q.y) + e * Math.cos(q.y); C.fillStyle = `rgba(${R},${(on ? .75 : .28) * (.55 + guc * .45)})`; C.beginPath(); C.arc(px, py, r * .011 * q.b * (on ? 1.35 : .9) * (1 + guc), 0, 7); C.fill(); } }
function ciz(t) {
  const bos = hal === 'hazir' && !(duygu && t < duyguSon) ? t - sonDok : 0; if (document.hidden || bos > 45000) { bekler = 1; return; } requestAnimationFrame(ciz); if (t - sonKare < (bos > 8000 ? 95 : ZAYIF ? 40 : 30)) return; const bas = performance.now(); const dt = Math.min(80, t - sonKare); sonKare = t; if (!en || !boyu) return; const S = durgun();
  canli *= .93; const d = hal === 'konusuyor' ? agiz.duzey() : hal === 'dinliyor' ? Math.max(.12 + .08 * Math.sin(t / 240), canli * .7) : 0, H = duygu && t < duyguSon ? DUYGU[duygu] : RENK[hal], r = yari(boyu, en) * (1 + (S ? 0 : .012 * Math.sin(t / 1100) + d * .05)), y = boyu / 2, x = en / 2; renk = renk.map((v, i) => v + (H[i] - v) * .12); const R = renk.map(Math.round).join();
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
window.speechSynthesis?.getVoices(); if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js'); depo(); dugme(); uygula(); agDurum(); ekran();
