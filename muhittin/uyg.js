// Telefonda tek başına Muhittin: dinle, cevapla, söyle. Adresler yalnız kullanıcının dokunuşuyla açılır.
import { Kulak, Agiz, AD, Tanima, yanki } from './kulak.js';
import { sor, sifirla, depo, yaz as depoYaz } from './beyin.js';
import { oku as ayarOku, koy as ayarKoy, kisayolEkle, sifirlaAyar, RENKLER } from './ayar.js';
const $ = (k) => document.getElementById(k), B = document.body, ANDROID = /Android/i.test(navigator.userAgent), AZ = matchMedia('(prefers-reduced-motion:reduce)');
const SOZ = { hazir: 'Buradayım', dinliyor: 'Dinliyorum', dusunuyor: 'Bakıyorum', konusuyor: 'Anlatıyorum' };
let hal = 'hazir', surekli = false, bos = 0, canli = 0, no = 0, A = ayarOku(), ses = A.ses, izin = null;
const agiz = new Agiz(), durgun = () => AZ.matches || !A.hareket;
function halde(h) { hal = h; B.dataset.hal = h; $('durum').textContent = SOZ[h]; dugme(); }
function dugme() { const y = $('yazi').value.trim(), i = y ? 'gonder' : hal === 'dinliyor' || hal === 'konusuyor' && surekli ? 'bitir' : 'konus'; $('mik').dataset.is = i; $('mik').setAttribute('aria-label', { gonder: 'Gönder', bitir: 'Bitir', konus: 'Konuş' }[i]); }
const el = (t, s, y) => { const e = document.createElement(t); if (s) e.className = s; if (y != null) e.textContent = y; return e; };
function koy(e) { document.querySelector('.ornek')?.remove(); B.dataset.dolu = ''; $('akis').append(e); while ($('akis').children.length > 60) $('akis').firstChild.remove(); $('akis').scrollTo({ top: 1e6, behavior: durgun() ? 'auto' : 'smooth' }); return e; }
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
  const L = r.aclar || (r.ac ? [r.ac] : []); if (L.length || r.secenek) {
    const d = el('div', 'secenek'); for (const [ad, adres] of L) { const a = el('a', 'dugme', ad); a.href = adres; if (/^https:/.test(adres)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } a.onclick = () => { surekliDe(false); kulak.kapat(); agiz.sus(); halde('hazir'); }; d.append(a); }
    for (const y of r.secenek || []) { const b = el('button', 'yan', y); b.type = 'button'; b.onclick = () => { agiz.hazirla(); kulak.kapat(); agiz.sus(); d.querySelectorAll('.yan').forEach((x) => { x.disabled = true; }); isle(y); }; d.append(b); } o.append(d);
  }
  if (r.kaynak) o.append(el('small', 'kaynak', r.kaynak)); koy(o); if (r.sayac) sayac(r.sayac, r.sayacAd); if (r.durdur) document.querySelectorAll('.sayac button').forEach((b) => b.click()); if (r.bitir) surekliDe(false); if (r.ayarAc) { surekliDe(false); ayar(true); }
  if (!ses || Agiz.yok()) return sonra(r); halde('konusuyor'); agiz.soyle(r.soz, () => sonra(r));
}
function sonra(r) { if (surekli && !r.ac && !r.aclar?.length && !document.hidden) { bos = 0; setTimeout(() => surekli && hal !== 'dinliyor' && dinle(), 120); } else { if (r.ac || r.aclar?.length) surekliDe(false); halde('hazir'); } }
function sayac(sn, ad) {
  const e = koy(el('div', 'sayac')), z = el('b'), x = el('button', '', 'Durdur'), son = Date.now() + sn * 1000; x.type = 'button'; if (ad) e.append(el('small', '', ad)); e.append(z, x); let t = 0; const bitir = (y) => { clearInterval(t); z.textContent = y; x.remove(); };
  const vur = () => { const k = Math.max(0, Math.round((son - Date.now()) / 1000)), sa = Math.floor(k / 3600), iki = (n) => String(n).padStart(2, '0'); z.textContent = sa ? `${sa}.${iki(Math.floor(k / 60) % 60)}.${iki(k % 60)}` : `${Math.floor(k / 60)}.${iki(k % 60)}`; if (!k) { bitir('Süre doldu'); if (A.titre) navigator.vibrate?.([300, 120, 300, 120, 600]); if (ses) agiz.soyle('Süre doldu.', () => {}); } };
  x.onclick = () => bitir('Durduruldu'); t = setInterval(vur, 250); vur(); requestAnimationFrame(() => $('akis').scrollTo({ top: 1e6 })); }

$('yaz').onsubmit = (e) => { e.preventDefault(); agiz.hazirla(); const y = $('yazi').value.trim(); if (y) { kulak.kapat(); $('sozun')?.remove(); agiz.sus(); $('yazi').value = ''; boy(); isle(y); return; } if (hal === 'dinliyor') { if (kulak.yazi) kulak.bitir?.(); else { surekliDe(false); kulak.kapat(); halde('hazir'); } return; } if (hal === 'konusuyor' && surekli) { surekliDe(false); agiz.sus(); halde('hazir'); return; } no++; surekliDe(true); bos = 0; dinle(); };
const boy = () => { const t = $('yazi'); t.style.height = '52px'; t.style.height = Math.min(120, t.scrollHeight) + 'px'; dugme(); }; $('yazi').oninput = boy; $('yazi').onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('yaz').requestSubmit(); } };
$('surekli').onclick = () => { agiz.hazirla(); if (surekli) { surekliDe(false); if (hal === 'dinliyor') { kulak.kapat(); $('sozun')?.remove(); halde('hazir'); } } else { surekliDe(true); bos = 0; dinle(); } };
document.addEventListener('visibilitychange', () => { if (document.hidden) { surekliDe(false); kulak.kapat(); $('sozun')?.remove(); if (hal === 'dinliyor') halde('hazir'); } });
// Ayar yüzü: her satır anında uygulanır. Aynı ayarlar sözle de değişir (ayar.js)
function uygula() {
  A = ayarOku(); ses = A.ses; Object.assign(Agiz.tercih, { hiz: A.hiz, kalin: A.kalin, ad: A.sesAdi }); const v = RENKLER[A.renk] || RENKLER.limon, n = parseInt(v.slice(1), 16), R = [n >> 16, n >> 8 & 255, n & 255];
  document.documentElement.style.setProperty('--limon', v); RENK.dinliyor = R; RENK.hazir = R.map((x) => Math.round(x * .82)); B.dataset.yazi = A.yazi; B.toggleAttribute('data-durgun', !A.hareket);
  const S = document.querySelector('.ornek .soz'); if (S) S.textContent = selam(); if (!$('ayar-yuzu').hidden) ayarCiz(); const K = document.querySelector('.kisa'); if (K) kisalar(K);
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
function ayar(a) { $('ayar-yuzu').hidden = $('perde').hidden = !a; $('temizle').textContent = 'Kişileri, notları ve öğrettiklerimi sil'; delete $('temizle').dataset.emin; if (a) { agiz.hazirla(); ayarCiz(); $('ayar-yuzu').scrollTop = 0; } (a ? $('tamam') : $('ayar')).focus({ preventScroll: true }); }
$('ayar').onclick = () => ayar(true); $('tamam').onclick = $('perde').onclick = () => ayar(false); document.onkeydown = (e) => { if (e.key === 'Escape' && !$('ayar-yuzu').hidden) ayar(false); };
addEventListener('muhittin-ayar', uygula); window.speechSynthesis?.addEventListener?.('voiceschanged', () => { if (!$('ayar-yuzu').hidden) ayarCiz(); });
$('a-ses').onchange = (e) => { if (!e.target.checked) agiz.sus(); ayarKoy('ses', e.target.checked); }; for (const k of ['titre', 'hareket']) $('a-' + k).onchange = (e) => ayarKoy(k, e.target.checked);
const dene = () => { surekliDe(false); kulak.kapat(); halde('hazir'); agiz.soyle(`Böyle konuşuyorum ${A.hitap}.`, () => {}); }; for (const k of ['hiz', 'kalin']) $('a-' + k).onchange = (e) => { ayarKoy(k, +e.target.value); dene(); }; $('a-sesadi').onchange = (e) => { ayarKoy('sesAdi', e.target.value); dene(); }; $('dene').onclick = dene;
for (const b of $('a-yazi').children) b.onclick = () => ayarKoy('yazi', +b.value); $('a-hitap').onchange = (e) => ayarKoy('hitap', e.target.value.trim().slice(0, 20) || 'reğis'); $('a-sehir').onchange = (e) => { const k = depo(); k.sehir = e.target.value.trim().slice(0, 30) || null; depoYaz(k); };
$('kisa-form').onsubmit = (e) => { e.preventDefault(); const i = $('kisa-yeni'); if (i.value.trim()) { kisayolEkle(i.value.slice(0, 60)); i.value = ''; } };
$('ilk').onclick = () => { sifirlaAyar(); };
$('temizle').onclick = (e) => { const t = e.currentTarget; if (!('emin' in t.dataset)) { t.dataset.emin = ''; t.textContent = 'Hepsi silinsin mi? Bir daha bas'; return; } try { localStorage.removeItem('muhittin-telefon'); } catch { /* kapalı depo */ } sifirla(); ayarCiz(); t.textContent = 'Silindi'; delete t.dataset.emin; };

let kur = null; const ana = matchMedia('(display-mode:standalone)').matches; addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); kur = e; $('kur').hidden = false; }); $('kur').onclick = async () => { if (!kur) return; kur.prompt(); await kur.userChoice; kur = null; $('kur').hidden = true; };
const kisalar = (K) => K.replaceChildren(...A.kisayol.map((y) => { const b = el('button', '', y); b.type = 'button'; b.onclick = () => { agiz.hazirla(); isle(y); }; return b; }));
const YOK = { alarm: 'Telefon alarmı buradan kurdurmadı. Saat uygulamasını açıp elle kurman gerekiyor.', sure: 'Telefonun saati açılmadı. Süreyi ben sayabilirim, sayfayı açık bırak.', kamera: 'Kamerayı telefon buradan açtırmadı. Ana ekrandan açman gerekiyor.', ayar: 'Telefon bu ayarı buradan açtırmadı. Ekranı yukarıdan aşağı çekince çoğu ayar orada.' };
const KUTU = [['Ara', 'ara', 'M6 4h3l1.5 4L8 10a12 12 0 0 0 6 6l2-2.500 4 1.500v3a2 2 0 0 1-2 2A15 15 0 0 1 4 6a2 2 0 0 1 2-2z'], ['Mesaj', 'mesaj at', 'M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9l-5 4z'], ['Alarm', 'alarm kur', 'M12 6a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM12 9.500V13l2.500 1.500M4 6.500 7 4M20 6.500 17 4'], ['Süre', 'süre tut', 'M7 3h10M7 21h10M8 3v4l4 5 4-5V3M8 21v-4l4-5 4 5v4'], ['Hava', 'bugün hava nasıl', 'M7 18a4 4 0 0 1-.5-7.970A6 6 0 0 1 18 11.500 3.300 3.300 0 0 1 17.500 18z'], ['Müzik', 'müzik aç', 'M9 18V6l10-2v12M9 18a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0zM19 16a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0z'], ['Not', 'not al', 'M6 3h9l4 4v14H6zM9 12h7M9 16h5'], ['Oyunlar', 'oyunlar aç', 'M7 8h10a4 4 0 0 1 4 4.500L20 17a2 2 0 0 1-3.500 1L15 16H9l-1.500 2A2 2 0 0 1 4 17l-1-4.500A4 4 0 0 1 7 8zM8 10.500v3M6.500 12h3M16 11.500v.010M17.500 13v.010']];
const selam = () => { const s = new Date().getHours(); return `${s < 5 ? 'İyi geceler' : s < 11 ? 'Günaydın' : s < 18 ? 'Merhaba' : 'İyi akşamlar'} ${A.hitap}`; };
function acilis() {
  const k = el('div', 'ornek'), kisa = el('div', 'kisa'), kutu = el('div', 'kutular'); k.append(el('p', 'soz', selam()));
  for (const [ad, y, yol] of KUTU) { const b = el('button'), s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); b.type = 'button'; s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', yol); s.append(p); b.append(s, el('span', '', ad)); b.onclick = () => { agiz.hazirla(); isle(y); }; kutu.append(b); }
  kisalar(kisa); k.append(kutu, kisa); if (!ana) k.append(el('p', 'yol-not', 'Beni ana ekranına koy: tarayıcının üç noktasına bas, “Ana ekrana ekle”yi seç.')); $('akis').append(k); } acilis();
{ const y = YOK[new URLSearchParams(location.search).get('yok')]; if (y) { history.replaceState(null, '', location.pathname); const o = el('div', 'onun'); o.append(el('p', 'soz', y)); koy(o); } }

// yüz: bıyıklı küre. Beklerken durur, konuşurken ve dinlerken canlanır; zayıf telefonda saniyede 30 kare
const T = $('kure'), C = T.getContext('2d'); let en = 0, boyu = 0, ol = 1, sonKare = 0, renk = [138, 150, 96]; const RENK = { hazir: [170, 186, 96], dinliyor: [206, 226, 84], dusunuyor: [222, 230, 246], konusuyor: [255, 176, 84] };
function olc() { const r = $('yuz').getBoundingClientRect(); ol = Math.min(2, devicePixelRatio || 1); en = r.width; boyu = r.height; T.width = en * ol; T.height = boyu * ol; T.style.cssText = `left:0;top:0;width:${en}px;height:${boyu}px`; } new ResizeObserver(olc).observe($('yuz')); olc();
function ciz(t) {
  requestAnimationFrame(ciz); if (document.hidden || t - sonKare < (hal === 'hazir' ? 66 : 32)) return; sonKare = t; if (!en) return;
  canli *= .93; const d = hal === 'konusuyor' ? agiz.duzey() : hal === 'dinliyor' ? Math.max(.12 + .08 * Math.sin(t / 240), canli * .7) : 0, H = RENK[hal], r = Math.min(boyu * .36, en * .24) * (1 + (durgun() ? 0 : .012 * Math.sin(t / 1100) + d * .05)), x = en / 2, y = boyu / 2; renk = renk.map((v, i) => v + (H[i] - v) * .12); const R = renk.map(Math.round).join();
  C.setTransform(ol, 0, 0, ol, 0, 0); C.clearRect(0, 0, en, boyu); let g = C.createRadialGradient(x, y, r * .9, x, y, r * 1.38); g.addColorStop(0, `rgba(${R},${.26 + d * .4})`); g.addColorStop(1, `rgba(${R},0)`); C.fillStyle = g; C.fillRect(x - r * 1.4, y - r * 1.4, r * 2.8, r * 2.8);
  if (d > .02 && !durgun()) { C.strokeStyle = `rgba(${R},.85)`; C.lineWidth = Math.max(1, r * .018); C.beginPath(); for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, u = r * (1.04 + d * .2 * Math.abs(Math.sin(i * 2.7 + t / 130) * Math.cos(i * .9 - t / 210))), c = Math.cos(a), s = Math.sin(a); C.moveTo(x + c * r * 1.02, y + s * r * 1.02); C.lineTo(x + c * u, y + s * u); } C.stroke(); }
  g = C.createRadialGradient(x - r * .34, y - r * .42, r * .08, x, y, r); g.addColorStop(0, '#343c4b'); g.addColorStop(.34, '#151b25'); g.addColorStop(1, '#07090d'); C.fillStyle = g; C.beginPath(); C.arc(x, y, r, 0, 7); C.fill(); C.strokeStyle = `rgba(${R},.9)`; C.lineWidth = Math.max(1.2, r * .016); C.stroke();
  if (hal === 'dusunuyor') { const a = t / 260; C.strokeStyle = '#fff'; C.lineWidth = r * .04; C.lineCap = 'round'; C.beginPath(); C.arc(x, y, r, a, a + .7); C.stroke(); }
  const w = r * .5, k = r * .06 * (1 + d * 1.6), by = y + r * .02; C.fillStyle = `rgba(${R},.95)`; C.beginPath(); C.moveTo(x, by); C.bezierCurveTo(x + w * .3, by - r * .13, x + w * .55, by + r * .1, x + w, by - r * .1 - k); C.bezierCurveTo(x + w * .82, by + r * .22, x + w * .3, by + r * .24, x, by + r * .1); C.bezierCurveTo(x - w * .3, by + r * .24, x - w * .82, by + r * .22, x - w, by - r * .1 - k); C.bezierCurveTo(x - w * .55, by + r * .1, x - w * .3, by - r * .13, x, by); C.fill();
} requestAnimationFrame(ciz);
window.speechSynthesis?.getVoices(); if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js'); depo(); dugme(); uygula();
