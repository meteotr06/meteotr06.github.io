// Telefonda tek başına Muhittin: dinle, cevapla, söyle. Adresler yalnız kullanıcının dokunuşuyla açılır.
import { Kulak, Agiz, AD, Tanima, yanki } from './kulak.js';
import { sor, sifirla, depo } from './beyin.js';
const $ = (k) => document.getElementById(k), B = document.body, ANDROID = /Android/i.test(navigator.userAgent), AZ = matchMedia('(prefers-reduced-motion:reduce)');
const SOZ = { hazir: 'Buradayım', dinliyor: 'Dinliyorum', dusunuyor: 'Bakıyorum', konusuyor: 'Anlatıyorum' };
let hal = 'hazir', surekli = false, bos = 0, canli = 0, no = 0, sayaclar = [], ses = true, izin = null;
try { ses = localStorage.getItem('muhittin-ses') !== '0'; } catch { /* kapalı depo */ }
const agiz = new Agiz();
function halde(h) { hal = h; B.dataset.hal = h; $('durum').textContent = SOZ[h]; dugme(); }
function dugme() { const y = $('yazi').value.trim(), i = y ? 'gonder' : hal === 'dinliyor' || hal === 'konusuyor' && surekli ? 'bitir' : 'konus'; $('mik').dataset.is = i; $('mik').setAttribute('aria-label', { gonder: 'Gönder', bitir: 'Bitir', konus: 'Konuş' }[i]); }
const el = (t, s, y) => { const e = document.createElement(t); if (s) e.className = s; if (y != null) e.textContent = y; return e; };
function koy(e) { document.querySelector('.ornek')?.remove(); B.dataset.dolu = ''; $('akis').append(e); while ($('akis').children.length > 60) $('akis').firstChild.remove(); $('akis').scrollTo({ top: 1e6, behavior: AZ.matches ? 'auto' : 'smooth' }); return e; }
function surekliDe(a) { surekli = a; $('surekli').setAttribute('aria-pressed', a); izinTut(a); }
async function izinTut(a) { try { if (a && !izin) izin = await navigator.wakeLock?.request('screen'); else if (!a && izin) { await izin.release(); izin = null; } } catch { izin = null; } }

const kulak = new Kulak({
  ara(y) { canli = 1; bos = 0; let s = $('sozun'); if (!s) { s = el('p'); s.id = 'sozun'; koy(s); } s.textContent = y; $('akis').scrollTop = 1e6; },
  soz(y) { $('sozun')?.remove(); if (yanki(y, agiz.dedi, performance.now() - agiz.bitti)) return dinle(); const t = y.replace(AD, '').trim(); if (!t) { cevapla({ soz: 'Buyur.' }); return; } isle(t); },
  sessiz() { $('sozun')?.remove(); if (surekli && ++bos < 4) return dinle(); const s = surekli; surekliDe(false); halde('hazir'); if (s) $('durum').textContent = 'Ses gelmedi, dinlemeyi bıraktım'; },
  dustu(neden, tur) { $('sozun')?.remove(); if (tur === 'sonucsuz' && surekli && ++bos < 4) return dinle(); surekliDe(false); halde('hazir'); $('durum').textContent = neden; },
});
function dinle() { agiz.sus(); if (!Tanima()) { $('durum').textContent = 'Bu tarayıcı konuşmayı anlamıyor. Yazabilirsin ya da Chrome ile aç.'; $('yazi').focus(); return; } if (kulak.ac()) halde('dinliyor'); }
async function isle(y) {
  const n = ++no, s = el('div', 'senin'); s.append(el('p', 'soz', y)); koy(s); halde('dusunuyor'); const r = await sor(y, ANDROID); if (n === no) cevapla(r);
}
function cevapla(r) {
  const o = el('div', 'onun'); o.append(el('p', 'soz', r.soz)); if (r.liste?.length) { const u = el('ul'); for (const x of r.liste) u.append(el('li', '', x)); o.append(u); }
  if (r.ac?.[1]) { const d = el('div', 'secenek'), a = el('a', 'dugme', r.ac[0]); a.href = r.ac[1]; if (/^https:/.test(r.ac[1])) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } a.onclick = () => { surekliDe(false); kulak.kapat(); agiz.sus(); halde('hazir'); }; d.append(a); o.append(d); }
  if (r.kaynak) o.append(el('small', 'kaynak', r.kaynak)); koy(o); if (r.sayac) sayac(r.sayac); if (r.bitir) surekliDe(false);
  if (!ses || Agiz.yok()) return sonra(r); halde('konusuyor'); agiz.soyle(r.soz, () => sonra(r));
}
function sonra(r) { if (surekli && !r.ac && !document.hidden) { bos = 0; setTimeout(() => surekli && hal !== 'dinliyor' && dinle(), 120); } else { if (r.ac) surekliDe(false); halde('hazir'); } }
function sayac(sn) { const e = koy(el('div', 'sayac')), son = Date.now() + sn * 1000; const t = setInterval(() => { const k = Math.max(0, Math.round((son - Date.now()) / 1000)); e.textContent = `${Math.floor(k / 60)}.${String(k % 60).padStart(2, '0')}`; if (!k) { clearInterval(t); e.textContent = 'Süre doldu'; navigator.vibrate?.([300, 120, 300]); if (ses) agiz.soyle('Süre doldu.', () => {}); } }, 250); sayaclar.push(t); }

$('yaz').onsubmit = (e) => { e.preventDefault(); agiz.hazirla(); const y = $('yazi').value.trim(); if (y) { kulak.kapat(); $('sozun')?.remove(); agiz.sus(); $('yazi').value = ''; boy(); isle(y); return; } if (hal === 'dinliyor') { if (kulak.yazi) kulak.bitir?.(); else { surekliDe(false); kulak.kapat(); halde('hazir'); } return; } if (hal === 'konusuyor' && surekli) { surekliDe(false); agiz.sus(); halde('hazir'); return; } no++; surekliDe(true); bos = 0; dinle(); };
const boy = () => { const t = $('yazi'); t.style.height = '52px'; t.style.height = Math.min(120, t.scrollHeight) + 'px'; dugme(); }; $('yazi').oninput = boy; $('yazi').onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('yaz').requestSubmit(); } };
$('surekli').onclick = () => { agiz.hazirla(); if (surekli) { surekliDe(false); if (hal === 'dinliyor') { kulak.kapat(); $('sozun')?.remove(); halde('hazir'); } } else { surekliDe(true); bos = 0; dinle(); } };
document.addEventListener('visibilitychange', () => { if (document.hidden) { surekliDe(false); kulak.kapat(); $('sozun')?.remove(); if (hal === 'dinliyor') halde('hazir'); } });
function ayar(a) { $('ayar-yuzu').hidden = $('perde').hidden = !a; $('temizle').textContent = 'Kişileri ve notları sil'; delete $('temizle').dataset.emin; $('a-ses-not').textContent = Agiz.yok() ? 'Telefonunda Türkçe ses kurulu değil.' : /Ahmet/i.test(Agiz.sec()?.name) ? '' : 'Erkek ses: telefonun ayarlarında “Metin okuma”yı ara, Google’ın dişlisinden Türkçe sesi değiştir.'; (a ? $('tamam') : $('ayar')).focus(); }
$('ayar').onclick = () => ayar(true); $('tamam').onclick = $('perde').onclick = () => ayar(false); document.onkeydown = (e) => { if (e.key === 'Escape' && !$('ayar-yuzu').hidden) ayar(false); };
$('a-ses').checked = ses; $('a-ses').onchange = (e) => { ses = e.target.checked; if (!ses) agiz.sus(); try { localStorage.setItem('muhittin-ses', ses ? '1' : '0'); } catch { /* kapalı depo */ } };
$('temizle').onclick = (e) => { const t = e.currentTarget; if (!('emin' in t.dataset)) { t.dataset.emin = ''; t.textContent = 'Hepsi silinsin mi? Bir daha bas'; return; } try { localStorage.removeItem('muhittin-telefon'); } catch { /* kapalı depo */ } sifirla(); t.textContent = 'Silindi'; delete t.dataset.emin; };

let kur = null; const ana = matchMedia('(display-mode:standalone)').matches; addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); kur = e; $('kur').hidden = false; }); $('kur').onclick = async () => { if (!kur) return; kur.prompt(); await kur.userChoice; kur = null; $('kur').hidden = true; };
function acilis() { const k = el('div', 'ornek'); k.append(el('p', 'soz', 'Ne yapalım reğis?')); for (const y of ['Bugün hava nasıl?', 'YouTube aç', 'Neler yapabilirsin?']) { const b = el('button', '', y); b.onclick = () => { agiz.hazirla(); isle(y); }; k.append(b); } if (!ana) k.append(el('p', 'yol-not', 'Beni ana ekranına koy: tarayıcının üç noktasına bas, “Ana ekrana ekle”yi seç.')); $('akis').append(k); } acilis();

// yüz: bıyıklı küre. Beklerken durur, konuşurken ve dinlerken canlanır; zayıf telefonda saniyede 30 kare
const T = $('kure'), C = T.getContext('2d'); let en = 0, boyu = 0, ol = 1, sonKare = 0, renk = [138, 150, 96]; const RENK = { hazir: [170, 186, 96], dinliyor: [206, 226, 84], dusunuyor: [222, 230, 246], konusuyor: [255, 176, 84] };
function olc() { const r = $('yuz').getBoundingClientRect(); ol = Math.min(2, devicePixelRatio || 1); en = r.width; boyu = r.height; T.width = en * ol; T.height = boyu * ol; T.style.cssText = `left:0;top:0;width:${en}px;height:${boyu}px`; } new ResizeObserver(olc).observe($('yuz')); olc();
function ciz(t) {
  requestAnimationFrame(ciz); if (document.hidden || t - sonKare < (hal === 'hazir' ? 66 : 32)) return; sonKare = t; if (!en) return;
  canli *= .93; const d = hal === 'konusuyor' ? agiz.duzey() : hal === 'dinliyor' ? Math.max(.12 + .08 * Math.sin(t / 240), canli * .7) : 0, H = RENK[hal], r = Math.min(boyu * .36, en * .24) * (1 + (AZ.matches ? 0 : .012 * Math.sin(t / 1100) + d * .05)), x = en / 2, y = boyu / 2; renk = renk.map((v, i) => v + (H[i] - v) * .12); const R = renk.map(Math.round).join();
  C.setTransform(ol, 0, 0, ol, 0, 0); C.clearRect(0, 0, en, boyu); let g = C.createRadialGradient(x, y, r * .9, x, y, r * 1.38); g.addColorStop(0, `rgba(${R},${.26 + d * .4})`); g.addColorStop(1, `rgba(${R},0)`); C.fillStyle = g; C.fillRect(x - r * 1.4, y - r * 1.4, r * 2.8, r * 2.8);
  if (d > .02 && !AZ.matches) { C.strokeStyle = `rgba(${R},.85)`; C.lineWidth = Math.max(1, r * .018); C.beginPath(); for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, u = r * (1.04 + d * .2 * Math.abs(Math.sin(i * 2.7 + t / 130) * Math.cos(i * .9 - t / 210))), c = Math.cos(a), s = Math.sin(a); C.moveTo(x + c * r * 1.02, y + s * r * 1.02); C.lineTo(x + c * u, y + s * u); } C.stroke(); }
  g = C.createRadialGradient(x - r * .34, y - r * .42, r * .08, x, y, r); g.addColorStop(0, '#343c4b'); g.addColorStop(.34, '#151b25'); g.addColorStop(1, '#07090d'); C.fillStyle = g; C.beginPath(); C.arc(x, y, r, 0, 7); C.fill(); C.strokeStyle = `rgba(${R},.9)`; C.lineWidth = Math.max(1.2, r * .016); C.stroke();
  if (hal === 'dusunuyor') { const a = t / 260; C.strokeStyle = '#fff'; C.lineWidth = r * .04; C.lineCap = 'round'; C.beginPath(); C.arc(x, y, r, a, a + .7); C.stroke(); }
  const w = r * .5, k = r * .06 * (1 + d * 1.6), by = y + r * .02; C.fillStyle = `rgba(${R},.95)`; C.beginPath(); C.moveTo(x, by); C.bezierCurveTo(x + w * .3, by - r * .13, x + w * .55, by + r * .1, x + w, by - r * .1 - k); C.bezierCurveTo(x + w * .82, by + r * .22, x + w * .3, by + r * .24, x, by + r * .1); C.bezierCurveTo(x - w * .3, by + r * .24, x - w * .82, by + r * .22, x - w, by - r * .1 - k); C.bezierCurveTo(x - w * .55, by + r * .1, x - w * .3, by - r * .13, x, by); C.fill();
} requestAnimationFrame(ciz);
window.speechSynthesis?.getVoices(); if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js'); depo(); dugme();
