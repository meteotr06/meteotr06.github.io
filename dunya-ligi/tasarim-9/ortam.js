/* ORTAM — maç günü, saati ve havası: aynı stat alacakaranlıkta, gecede, yağmurda ve siste. YALNIZ GÖRÜNÜŞ: hiçbir sonuç, güç ya da yorgunluk hesabı buradan okumaz.
   Gün: asıl oyunun takvimi (kabuk-ciz.js haftaTarihi, cumartesi). Saat ve hava: sezon + haftadan tohumlu, hep aynı çıkar. Yağış olasılıkları TAHMİNDİR; gün batımı İstanbul için aylık yaklaşık değer.
   Gündüz maçı yok: elde gündüz stadı görseli yok, bu yüzden başlama saati gün batımından önceye konmaz. */
import { S, rng, siradaki } from './motor.js';
import * as M from './motor.js';
import { $, E, az, ui } from './ekran.js';

const BATIS = [1079, 1116, 1149, 1183, 1214, 1237, 1233, 1202, 1153, 1104, 1066, 1057], SAAT = [1050, 1110, 1140, 1200, 1260, 1305], YAGMUR = [.35, .32, .28, .2, .12, .08, .04, .05, .1, .2, .28, .35], SIS = [.08, .08, .04, 0, 0, 0, 0, 0, 0, .04, .08, .08];
const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'], GUN = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'], HAVA = { acik: 'Açık hava', yagmur: 'Yağmurlu', sis: 'Sisli' };
const zorla = (new URLSearchParams(location.search).get('ortam') || '').split('-'); /* yalnız ölçüm: ?ortam=aksam-yagmur */
export function ortam(h) {
  if (!M.macTarihi || !h) return null; const t = M.macTarihi(h), ay = t.getMonth(); let n = 2166136261; for (const c of `ortam|${S.sezon}|${h}`) n = Math.imul(n ^ c.charCodeAt(0), 16777619); const r = rng(n >>> 0); for (let i = 0; i < 3; i++) r();
  const g = (t.getDate() - 15) / 30.4, batis = BATIS[ay] + (BATIS[(ay + (g < 0 ? 11 : 1)) % 12] - BATIS[ay]) * Math.abs(g), L = SAAT.filter(s => s >= batis - 15), s = L[Math.floor(r() * Math.min(4, L.length))], z = r();
  const an = zorla[0] || (s <= batis + 35 ? 'aksam' : 'gece'), hava = zorla[1] || (z < YAGMUR[ay] ? 'yagmur' : z < YAGMUR[ay] + SIS[ay] ? 'sis' : 'acik');
  return { an, hava, dk: s, saat: `${Math.floor(s / 60)}.${String(s % 60).padStart(2, '0')}`, gun: `${t.getDate()} ${AY[ay]} ${GUN[t.getDay()]}`, havaAd: HAVA[hava] };
}
export const simdiki = () => ortam(siradaki()?.h || (S.canli ? S.hafta : 0));
export const ortamYaz = h => { const o = ortam(h); return o ? `<p class="ort">${o.gun}, ${E.saatYazi?.(h) || o.saat} · ${o.havaAd}</p>` : ''; };

/* stat görseli: o haftanın saatine ve havasına göre */
let kurulu = 'gece-acik', istek = 0;
export function ortamUygula() {
  const o = simdiki(), ad = o ? `${o.an}-${o.hava}` : 'gece-acik', r = document.documentElement; r.dataset.hava = o ? o.hava : 'acik'; r.dataset.an = o ? o.an : 'gece'; yagis();
  if (ad === kurulu) return; kurulu = ad; const p = $('.yer[data-m=stadium]'), ek = ad === 'gece-acik' ? '' : '-' + ad, yol = b => `gercek/mekan/stadium-${b}${ek}.webp`, n = ++istek, on = new Image(); if (!p) return;
  const koy = () => { if (n !== istek) return; p.querySelector('source').srcset = yol('desktop'); p.querySelector('img').src = yol('mobile'); };
  on.onload = koy; on.onerror = () => { if (n === istek) kurulu = 'gece-acik'; }; on.src = yol(matchMedia('(min-width:1000px)').matches ? 'desktop' : 'mobile');
}

/* yağmur: yalnız tünelin açıklığında yağar (üstümüz kapalı). Azaltılmış harekette tek durağan kare */
let kr = 0, son = 0, D = [];
const damla = (n, r) => Array.from({ length: n }, () => ({ x: r(), y: r(), u: .35 + r() * .65 }));
export function yagmurCiz(g, W, H, t, L, kat = 1) { /* u: yakınlık; yakın damla uzun, hızlı ve belirgin */
  g.lineCap = 'round'; for (const [a, b] of [[.35, .6], [.6, .82], [.82, 1.01]]) { g.beginPath(); for (const d of L) { if (d.u < a || d.u >= b) continue; const y = ((d.y + t * (.9 + d.u * 1.1)) % 1.1 - .05) * H, x = (d.x * 1.1 - .05) * W - y * .05, b_ = (7 + d.u * 17) * kat; g.moveTo(x, y); g.lineTo(x - b_ * .06, y + b_); } g.strokeStyle = `rgba(205,220,235,${(.1 + (a + b) * .11).toFixed(3)})`; g.lineWidth = (.5 + a * .9) * kat; g.stroke(); }
}
function yagis() {
  const c = $('#yagis'); if (!c) return; const acik = document.documentElement.dataset.hava === 'yagmur' && (ui.oda === 'merkez' || ui.oda === 'mac') && !$('#tv'); c.hidden = !acik; if (!acik) { cancelAnimationFrame(kr); kr = 0; return; } if (kr) return;
  if (!D.length) D = damla(170, rng(91)); const boy = () => { const W = Math.round(c.clientWidth), H = Math.round(c.clientHeight); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } return [W, H]; };
  const kare = t => { kr = requestAnimationFrame(kare); if (t - son < 30 || document.hidden || $('#sayfa.acik') || $('#karar.acik')) return; son = t; const [W, H] = boy(); if (!W) return; const g = c.getContext('2d'); g.clearRect(0, 0, W, H); yagmurCiz(g, W, H, t / 1000, D); };
  if (az()) { const [W, H] = boy(), g = c.getContext('2d'); g.clearRect(0, 0, W, H); yagmurCiz(g, W, H, 3, D); kr = 0; return; } kr = requestAnimationFrame(kare);
}

/* yayın kamerası: zemin görselinin o maça göre boyanmış hâli (bir kez hazırlanır) ve oyuncuların üstüne inen pus/yağmur */
let hz = { an: '', c: null };
/* 22 Ara (Opus): gok = karenin üstündeki gökyüzü payı (eski yapay karede 0,2). Gerçek yayın karesinde gök yok, en üst tribün: akşamın mor 'screen' bandı
   tribünü sütlü-morumsu yapıyordu (doğrulayıcı); gok 0 iken o bant ve yağmurdaki gök yansıması çizilmez, akşam sıcaklığı bütün kareye iner */
export function yayinZemin(resim, o, kim = '', gok = .2) {
  if (!o || (o.an === 'gece' && o.hava === 'acik') || !(resim.naturalWidth || resim.width)) return resim; const an = o.an + o.hava + kim + '|' + gok; if (hz.an === an) return hz.c;
  const W = resim.naturalWidth || resim.width, H = resim.naturalHeight || resim.height, c = document.createElement('canvas'), g = c.getContext('2d'), tr = H * Math.max(0, Number(gok) || 0); c.width = W; c.height = H; g.drawImage(resim, 0, 0); const dolgu = (kip, y0, y1, a, b) => { g.globalCompositeOperation = kip; const l = g.createLinearGradient(0, y0, 0, y1); l.addColorStop(0, a); l.addColorStop(1, b); g.fillStyle = l; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; };
  if (o.an === 'aksam') { if (tr > 0) dolgu('screen', 0, tr * 1.6, o.hava === 'acik' ? 'rgb(74,62,86)' : 'rgb(52,60,72)', 'rgba(20,20,30,0)'); dolgu('soft-light', tr, H, o.hava === 'acik' ? 'rgba(255,190,140,.3)' : 'rgba(150,170,200,.25)', 'rgba(255,200,150,.08)'); }
  if (o.hava === 'yagmur') { dolgu('multiply', tr, H, 'rgb(196,208,218)', 'rgb(214,222,228)'); if (tr > 0 && 'filter' in g) { g.save(); g.beginPath(); g.rect(0, tr, W, H - tr); g.clip(); g.globalAlpha = .2; g.globalCompositeOperation = 'screen'; g.filter = 'blur(16px)'; g.translate(0, tr * 2); g.scale(1, -1); g.drawImage(resim, 0, 0, W, tr, 0, -tr * 2.2, W, tr * 3.2); g.restore(); } }
  hz = { an, c }; return c;
}
let ud = null, pus = { an: '' };
export function yayinHava(g, W, H, t, o) {
  if (!o || o.hava === 'acik') return; const an = [o.an, o.hava, H].join(); if (pus.an !== an) { const l = g.createLinearGradient(0, 0, 0, H), q = o.hava === 'sis' ? [.5, .3, .12] : [.16, .09, .03], rk = o.an === 'aksam' ? '150,156,164' : '104,114,126'; l.addColorStop(0, `rgba(${rk},${q[0]})`); l.addColorStop(.45, `rgba(${rk},${q[1]})`); l.addColorStop(1, `rgba(${rk},${q[2]})`); pus = { an, l }; }
  g.fillStyle = pus.l; g.fillRect(0, 0, W, H); if (o.hava === 'yagmur') { ud = ud || damla(230, rng(57)); g.save(); yagmurCiz(g, W, H, az() ? 3 : t, ud, Math.max(.8, H / 420)); g.restore(); }
}
