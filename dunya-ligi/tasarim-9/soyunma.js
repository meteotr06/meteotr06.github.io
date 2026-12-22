/* SOYUNMA ODASI ekranı: kaptan, üç lider, üç grup, huzursuz oyuncular. Hesap js/soyunma.js'te; burada yalnız gösterilir */
import * as M from './motor.js';
import { OYUNCU, durum, esc, kisaAd, moralAd, ortMoral } from './motor.js';
import { E, EY, bildir, dil, foto, sayfaAc, titre } from './ekran.js';
import { IK } from './cizim.js';
import { tik } from './ses.js';

let sec = 0;
const ren = m => (m >= 60 ? 'iyi' : m >= 47 ? 'orta' : 'kotu'), kat = b => ['', 'b1', 'b2', 'b3'][b];
const yuz = (id, ek = '') => { const p = OYUNCU.get(id); if (!p) return ''; const m = Math.round(durum(p).moral), x = M.soyunma.kisi()[id]; return `<button class="so-y ${ek}" data-e="oyuncu:${id}" aria-label="${esc(p.ad)}, moral ${m}${x ? ', ' + M.soyunma.AD[x.b] : ''}">${foto(p)}<b lang="${dil(p)}">${esc(kisaAd(p.ad).split(' ').pop())}</b><span class="${ren(m)}"><i style="width:${m}%"></i></span>${x ? `<em class="${kat(x.b)}"></em>` : ''}</button>`; };
export const huzursuzlar = () => Object.entries(M.soyunma?.kisi() || {}).map(([id, x]) => ({ id, ...x, p: OYUNCU.get(id) })).filter(x => x.p).sort((a, b) => b.b - a.b || b.p.reyting - a.p.reyting);
const sebep = x => (x.neden.kod === 'sure' ? (x.neden.oyn ? `Son ${x.neden.mac} maçta ${x.neden.oyn} kez oynadı.` : `Son ${x.neden.mac} maçta hiç oynamadı.`) : x.neden.kod === 'sonuc' ? (x.neden.g ? `Takım son ${x.neden.mac} maçta ${x.neden.g} kez kazandı.` : `Takım son ${x.neden.mac} maçta kazanamadı.`) : `Morali ${Math.round(durum(x.p).moral)}.`);
/* eşikler motorun kendisinden (js/soyunma.js): eskiden ekranda hep '60' yazıyordu, oysa kayıt 47 ve üstünde iki hafta kalınca da kapanıyor (denetim 15 Ara) */
const cikis = x => { const S_ = M.soyunma; return x.iyi ? 'Düzeliyor, bir hafta daha iyi geçerse kapanır.' : x.neden.kod === 'sure' ? `Son 5 maçın en az 3 tanesinde oynar ya da morali ${S_.RAHAT - 4} ve üstüne çıkarsa iki haftada geçer; morali ${S_.RAHAT} olursa hemen.` : `Morali ${S_.ESIK} ve üstünde iki hafta kalırsa geçer; ${S_.RAHAT} olursa hemen.`; };
/** oyuncu kartında tek satır */
E.huzurSerh = p => { const x = M.soyunma?.kisi()[p.id]; return x ? `<p class="serh"><b>${M.soyunma.AD[x.b]}.</b> ${sebep({ ...x, p })} ${cikis(x)}</p>` : ''; };
E.huzurOzet = () => { const L = huzursuzlar(); return L.length ? `${L.length} huzursuz oyuncu` : 'Soyunma odası sakin'; };

function html() {
  const H = M.soyunma.hal(), L = huzursuzlar(), m = ortMoral(), k = OYUNCU.get(H.kaptan);
  return `<button class="kapat" data-e="kapat" aria-label="Kapat">${IK.kapat}</button><div class="sy-ic so"><h2>Soyunma odası</h2><p class="dip">Takım morali ${Math.round(m)}, ${moralAd(m).toLocaleLowerCase('tr-TR')}</p>
    ${L.length ? `<ul class="so-h">${L.map(x => `<li><button data-e="oyuncu:${x.id}">${foto(x.p)}<span><b lang="${dil(x.p)}">${esc(x.p.ad)}</b><small>${sebep(x)} ${cikis(x)}</small></span><em class="${kat(x.b)}">${M.soyunma.AD[x.b]}</em></button></li>`).join('')}</ul>` : '<p class="so-s">Kimse mutsuz değil.</p>'}
    <div class="so-p"><div class="so-k">${k ? yuz(H.kaptan, 'kap') : ''}<small>Kaptan</small></div><div class="so-l">${H.lider.map(id => `<div>${yuz(id)}${sec ? `<button class="so-d" data-e="kaptanyap:${id}">Kaptan yap</button>` : ''}</div>`).join('')}</div><small>Liderler</small></div>
    ${H.hak > 0 && H.lider.length ? `<button class="yazi so-x" data-e="kaptansec">${sec ? 'Vazgeç' : 'Kaptanı değiştir'}</button>${sec ? `<p class="dip">Yeni kaptanın morali +6, eskisinin −6 olur, 3 maç sürer. Bu sezon ${H.hak} hakkın var.</p>` : ''}` : ''}
    ${H.grup.filter(g => g.l.length).map(g => `<h3>${H.n ? g.ad : 'Takım'} <i>${g.l.length}</i></h3><div class="so-g">${g.l.map(id => yuz(id)).join('')}</div>`).join('')}
    <p class="dip">Liderler yaş, kulübe bağlılık, profesyonellik ve oynadığı maçla belirlenir. Ayrılmak isteyen lider takımın moralini de düşürür.</p></div>`;
}
EY.soyunma = () => { if (!M.soyunma) return; sec = 0; sayfaAc(html(), 'soyunma'); };
const yeniden = () => { const s = document.querySelector('#sayfa'), y = s?.scrollTop || 0; sayfaAc(html(), 'soyunma'); if (s) s.scrollTop = y; };
EY.kaptansec = () => { sec = sec ? 0 : 1; yeniden(); tik(620); };
EY.kaptanyap = id => { const r = M.soyunma.kaptanYap(id); sec = 0; if (!r.tamam) bildir('Değişmedi', r.sebep); else { titre(14); bildir('Yeni kaptan', OYUNCU.get(id).ad); E.ust(); } yeniden(); };
