/* SAHA HARİTASI — tek saha, iki düğme: Şutlar ve Isı. Noktaların yeri, boyu ve sonucu maç kaydındandır (c.ol); ısı, motorun kaydettiği pas, çalım, top kazanma ve şut yerleridir (c.dok).
   Maç ekranında iki takım, oyuncu dosyasında o oyuncunun son beş maçı. Canlıda yalnız ekrana çizilen dakikaya kadar gösterir. */
import { K, OYUNCU, S, esc, kisaAd } from './motor.js';
import * as M from './motor.js';
import { arma, macRenk } from './gorsel.js';
import { $, $$, E, EY, dil, foto, soyad, ui } from './ekran.js';
import { tik } from './ses.js';

const SUT = { gol: 'Gol', kurtaris: 'Kaleci kurtardı', direk: 'Direk', disari: 'Dışarı', sut0: 'Savunmadan döndü', penkacti: 'Penaltı kaçtı' };
export const sutlar = (c, t = c.t) => c.ol.filter(o => SUT[o.tip] && o.x != null && o.t <= t);
const R = x => 1.15 + 3.4 * Math.sqrt(Math.max(0, Math.min(1, x || 0))); /* noktanın alanı gol ihtimaliyle büyür */
const yuzde = x => { const v = (x || 0) * 100; return v < 1 ? '%1’den az' : `%${Math.round(v)}`; };
const CIZGI = '<g fill="none" stroke="rgba(255,255,255,.34)" stroke-width=".35"><rect x=".4" y=".4" width="104.2" height="67.2"/><path d="M52.5 .4V67.6M.4 13.84H16.5V54.16H.4M104.6 13.84H88.5V54.16H104.6M.4 24.84H5.5V43.16H.4M104.6 24.84H99.5V43.16H104.6"/><circle cx="52.5" cy="34" r="9.15"/><path d="M16.5 26.7A9.15 9.15 0 0 1 16.5 41.3M88.5 26.7A9.15 9.15 0 0 0 88.5 41.3"/></g><path d="M0 30.34V37.66M105 30.34V37.66" stroke="#fff" stroke-width="1"/>';
const nokta = (o, i, renk, sol) => { const r = R(o.xg), g = o.tip === 'gol'; return `<g class="hn${sol ? ' sol' : ''}" data-i="${i}" style="--c:${renk}"><circle cx="${o.x}" cy="${o.y}" r="${r.toFixed(2)}" fill="${g ? 'var(--c)' : 'color-mix(in srgb,var(--c) 26%,transparent)'}" stroke="${g ? '#fff' : 'var(--c)'}" stroke-width="${g ? .7 : .55}"/></g>`; };
export const saha = (ic, ad) => `<div class="hr-s" role="img" aria-label="${ad}"><canvas></canvas><svg viewBox="-1 0 107 68" aria-hidden="true">${CIZGI}<g class="hr-n">${ic}</g></svg></div>`;

/* ısı: dokunuşlar küçük ızgarada toplanır, yumuşatılır, takım renginde boyanır */
export function isiCiz(cv, L, renk) {
  const W = 84, H = 54, a = new Float32Array(W * H); cv.width = W; cv.height = H; const g = cv.getContext('2d'); if (!L.length) return g.clearRect(0, 0, W, H); const s = 3.1;
  for (const [x, y, n = 1] of L) { const cx = x / 105 * W, cy = y / 68 * H; for (let j = Math.max(0, cy - 9 | 0); j < Math.min(H, cy + 10); j++) for (let i = Math.max(0, cx - 9 | 0); i < Math.min(W, cx + 10); i++) a[j * W + i] += n * Math.exp(-((i - cx) ** 2 + (j - cy) ** 2) / (2 * s * s)); }
  let en = 0; for (const v of a) if (v > en) en = v; const c = /^#(..)(..)(..)/.exec(renk).slice(1).map(h => parseInt(h, 16)), d = g.createImageData(W, H);
  a.forEach((v, i) => { const q = Math.pow(v / en, .8), k = Math.max(0, q - .62) / .38; d.data.set([c[0] + (255 - c[0]) * k * .8, c[1] + (250 - c[1]) * k * .8, c[2] + (220 - c[2]) * k * .8, q < .06 ? 0 : 235 * Math.min(1, q * 1.15)], i * 4); }); g.putImageData(d, 0, 0);
}
/* koyu kulüp rengi koyu zeminde kaybolmasın: yeterince parlayana kadar açılır */
const acik = h => { let c = /^#(..)(..)(..)/.exec(h).slice(1).map(x => parseInt(x, 16)); for (let i = 0; i < 8 && M.lum('#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('')) < .3; i++) c = c.map(v => v + (255 - v) * .14 + 4).map(v => Math.min(255, v)); return '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join(''); };
const st = () => (ui.har ||= { kip: 'sut', s: null, oy: null, sec: null });
const yonT = c => (c.ev === S.biz || c.dep !== S.biz ? 0 : 1);

/* ---------- maç ekranı ---------- */
let an = '';
export const haritaVar = c => !!M.KOPRU && !!c && c.ol.some(o => o.x != null);
export const macHarita = c => (haritaVar(c) ? `<section class="pano m-har"><div class="h2s"><h2>Saha haritası</h2><div class="ikili" role="group" aria-label="Harita">${[['sut', 'Şutlar'], ...(c.dok?.length ? [['isi', 'Isı']] : [])].map(([k, a]) => `<button data-e="harkip:${k}" aria-pressed="${st().kip === k}">${a}</button>`).join('')}</div></div><div id="har"></div></section>` : '');
export function haritaCiz(t, tam) {
  const c = S.canli, e = $('#har'); if (!e || !c) return; const q = st(); if (q.s == null) q.s = yonT(c); const s = q.s, renk = macRenk(c.ev, c.dep).map(acik), hep = sutlar(c, t), idS = id => hep.filter(o => o.s === s && o.id === id).length;
  const y = [c.h, c.ev, q.kip, s, q.oy, hep.length, q.kip === 'isi' ? t : 0].join(); if (y === an && !tam && e.firstChild) return; an = y;
  const dk = (c.dok || []).filter(d => d[0] <= t && d[1] === s), say = new Map(); dk.forEach(d => say.set(d[2], (say.get(d[2]) || 0) + 1)); hep.filter(o => o.s === s && o.id && !say.has(o.id)).forEach(o => say.set(o.id, 0));
  const L = [...say.keys()].map(id => OYUNCU.get(id)).filter(Boolean).sort((a, b) => idS(b.id) - idS(a.id) || say.get(b.id) - say.get(a.id)); if (q.oy && !say.has(q.oy)) q.oy = null;
  const ust = `<div class="ikili hr-t" role="group" aria-label="Takım">${[c.ev, c.dep].map((ki, i) => `<button data-e="hartak:${i}" aria-pressed="${s === i}">${arma(ki)}${esc(K[ki].kisa)}</button>`).join('')}</div>`;
  const gor = hep.map((o, i) => [o, i]).filter(([o]) => !q.oy || (o.s === s && o.id === q.oy)), ki = s ? c.dep : c.ev, toplam = gor.filter(([o]) => o.s === s);
  const oz = q.kip === 'sut' ? `<b>${toplam.length} şut</b>${q.oy ? ` · ${esc(OYUNCU.get(q.oy).ad)}` : ` · ${esc(K[ki].ad)}`}` : `<b>${q.oy ? esc(OYUNCU.get(q.oy).ad) : esc(K[ki].ad)}</b> · topla buluştuğu yerler`;
  e.innerHTML = `${ust}<div class="hr-k${q.kip === 'isi' ? ' isi' : ''}">${saha(q.kip === 'sut' ? gor.map(([o, i]) => nokta(o, i, renk[o.s], o.s !== s)).join('') : '', q.kip === 'sut' ? `${toplam.length} şutun yeri` : 'Isı haritası')}<span class="hr-y">${s ? '‹ ' : ''}${esc(K[ki].kisa)} hücumu${s ? '' : ' ›'}</span></div><div class="hr-d" id="harD" aria-live="polite"></div><p class="hr-oz">${oz}</p><div class="hr-o"><button data-e="haroy:" aria-pressed="${!q.oy}">Hepsi</button>${L.map(p => `<button data-e="haroy:${p.id}" aria-pressed="${q.oy === p.id}">${foto(p)}<span lang="${dil(p)}">${esc(soyad(p.ad))}</span>${idS(p.id) ? `<em>${idS(p.id)}</em>` : ''}</button>`).join('')}</div>`;
  if (q.kip === 'isi') isiCiz($('#har canvas'), dk.filter(d => !q.oy || d[2] === q.oy).map(d => [d[3], d[4]]), renk[s]); secYaz(hep);
}
/* seçili şutun satırı; seçim yoksa ne yapılacağını söyler */
function secYaz(hep) {
  const c = S.canli, q = st(), e = $('#harD'); if (!e) return; if (q.kip === 'isi') { e.innerHTML = `<span>Parlak yer: topla en çok buluştuğu bölge</span>`; return; } const o = q.sec != null ? hep[q.sec] : null; $$('#har .hn').forEach(n => n.classList.toggle('sec', o != null && +n.dataset.i === q.sec));
  e.innerHTML = o ? `<button class="kare" data-e="harsec:-1" aria-label="Önceki şut">‹</button><span><b>${c.dak[o.t]} ${esc(kisaAd(o.ad))}</b><small>${SUT[o.tip]} · gol ihtimali ${yuzde(o.xg)}${o.kafa ? ' · kafa' : ''}</small></span><button class="kare" data-e="harsec:1" aria-label="Sonraki şut">›</button>` : `<span>${hep.length ? 'Bir noktaya dokun. Büyük nokta, büyük gol ihtimali; dolu nokta gol.' : 'Henüz şut yok'}</span>`;
}
const simdi = () => (S.canli.bitti ? S.canli.dak.length - 1 : E.macDakika?.() ?? S.canli.t), yenile = () => haritaCiz(simdi(), true);
EY.harkip = k => { st().kip = k; $$('.m-har .h2s .ikili button').forEach(b => b.setAttribute('aria-pressed', b.dataset.e === 'harkip:' + k)); yenile(); tik(620); };
EY.hartak = s => { Object.assign(st(), { s: +s, oy: null, sec: null }); yenile(); };
EY.haroy = id => { const x = $('#har .hr-o').scrollLeft; Object.assign(st(), { oy: id || null, sec: null }); yenile(); $('#har .hr-o').scrollLeft = x; };
EY.harsec = y => { const q = st(), L = $$('#har .hn').map(n => +n.dataset.i).sort((a, b) => a - b); if (!L.length) return; q.sec = L[(L.indexOf(q.sec) + +y + L.length) % L.length]; secYaz(sutlar(S.canli, simdi())); };
/* dokunma alanı 44 piksel: parmağın 22 piksel yakınındaki en yakın nokta seçilir */
document.addEventListener('click', e => {
  const sh = e.target.closest?.('.hr-s'); if (!sh) return; const N = [...sh.querySelectorAll('.hn')].map(n => { const b = n.getBoundingClientRect(); return { n, d: Math.hypot(e.clientX - b.x - b.width / 2, e.clientY - b.y - b.height / 2), r: b.width / 2 }; }).filter(x => x.d <= Math.max(22, x.r)).sort((a, b) => a.d - b.d)[0]; if (!N) return;
  if (sh.closest('#har')) { st().sec = +N.n.dataset.i; secYaz(sutlar(S.canli, simdi())); } else E.dosyaSec?.(+N.n.dataset.i); tik(760);
});

/* ---------- oyuncu dosyası: son beş maç, hep sağa hücum ---------- */
let D = null;
/* 22 Ara akşam (Opus, karışıklık): şutu olmayan oyuncuda (kaleci, çoğu savunmacı) boş saha + "şutu yok" basılmasın: ısı haritasıyla açılır; ikisi de boşsa bölüm yok */
export const dosyaHarita = id => { const L = M.harita?.(id) || [], sut = L.some(m => m.s && m.s.length), isi = L.some(m => m.i && m.i.length); D = L.length && (sut || isi) ? { L, id, kip: sut ? 'sut' : 'isi' } : null; return D ? `<div class="h2s hr-b"><h3>Saha haritası <small>son ${L.length} maç</small></h3><div class="ikili" role="group" aria-label="Harita"><button data-e="dhar:sut" aria-pressed="${D.kip === 'sut'}">Şutlar</button><button data-e="dhar:isi" aria-pressed="${D.kip === 'isi'}">Isı</button></div></div><div id="dhar"></div>` : ''; };
const dSut = () => D.L.flatMap(m => m.s.map(o => ({ ...o, m })));
export function dosyaCiz() {
  const e = $('#dhar'); if (!e || !D) return; const L = dSut(), renk = acik(M.parlak(S.biz)), gol = L.filter(o => o.tip === 'gol').length; e.innerHTML = `<div class="hr-k${D.kip === 'isi' ? ' isi' : ''}">${saha(D.kip === 'sut' ? L.map((o, i) => nokta(o, i, renk)).join('') : '', D.kip === 'sut' ? `${L.length} şut` : 'Isı haritası')}<span class="hr-y">Hücum ›</span></div><div class="hr-d" id="dharD" aria-live="polite"><span>${D.kip === 'isi' ? 'Parlak yer: topla en çok buluştuğu bölge' : L.length ? `<b>${L.length} şut, ${gol} gol</b><small>Bir noktaya dokun</small>` : 'Son maçlarında şutu yok'}</span></div>`;
  if (D.kip === 'isi') isiCiz($('#dhar canvas'), D.L.flatMap(m => m.i), renk);
}
EY.dhar = k => { if (!D) return; D.kip = k; $$('.hr-b .ikili button').forEach(b => b.setAttribute('aria-pressed', b.dataset.e === 'dhar:' + k)); dosyaCiz(); };
E.dosyaSec = i => { const o = dSut()[i]; $$('#dhar .hn').forEach(n => n.classList.toggle('sec', +n.dataset.i === i)); if (o) $('#dharD').innerHTML = `<span><b>${o.m.h}. hafta, ${esc(K[o.m.rk]?.ad || '')}</b><small>${o.dk} · ${SUT[o.tip]} · gol ihtimali ${yuzde(o.xg)}</small></span>`; };
E.haritaOlc = { st, sutlar, dosya: () => D };
