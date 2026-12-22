/* HAFTANIN ANTRENMANI ekranı: gelişim, maç hazırlığı ya da dinlenme. Hesap js/haftaplan.js ve js/antrenman.js'te; burada yalnız gösterilir */
import * as M from './motor.js';
import { K, MEVKI_AD, OYUNCU, S, bizXI, durum, esc, guc, tr1 } from './motor.js';
import { E, EY, ui, bildir, dil, foto, sayfaAc, tamAnlik, tamAnlikHam, titre } from './ekran.js';
import { IK } from './cizim.js';
import { tik } from './ses.js';

const A = () => M.antrenman, AD = { gelisim: 'Gelişim', hazirlik: 'Maç hazırlığı', dinlenme: 'Dinlenme' };
const on = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const ort = () => { const L = bizXI().filter(s => s.p).map(s => durum(s.p).kond); return L.reduce((a, b) => a + b, 0) / (L.length || 1); };
let L = [], ac = 0; /* seçilen oyuncular (taslak) */
const varsayOz = p => ({ KL: 'kaleci', STP: 'defans', SLB: 'defans', SGB: 'defans', SLK: 'hucum', SGK: 'hucum', SNT: 'hucum' })[p.mevki] || 'orta';
const ozler = p => (p.mevki === 'KL' ? ['kaleci'] : ['hiz', 'hucum', 'orta', 'defans']);
E.antrenmanOzet = () => { if (!A()?.acik() || S.asama && S.asama !== 'hazirlik') return null; const h = A().hal(); return { secili: !!h.sec, ad: h.sec ? AD[h.sec] : 'Seçmedin', not: h.sec === 'gelisim' ? h.kisi.map(x => OYUNCU.get(x.id)?.ad.split(' ').pop()).join(', ') : h.sec === 'hazirlik' ? `İlk 11 gücü ${tr1(guc(bizXI(), tamAnlikHam))}` : h.sec === 'dinlenme' ? `İlk 11 kondisyonu %${Math.round(ort())}` : 'Gelişim, hazırlık ya da dinlenme' }; };

/** üç seçeneğin gerçek etkisi: her biri denenir, sayılar okunur, eski karar geri konur */
function dene() {
  return A().dene(() => { const h = A().hal(), r = {}; A().sec(null); const g0 = guc(bizXI(), tamAnlikHam), k0 = ort();
  for (const s of ['hazirlik', 'dinlenme']) { A().sec(s); r[s] = { g: guc(bizXI(), tamAnlikHam), k: ort() }; A().sec(null); }
  if (h.sec) A().sec(h.sec, h.kisi); return { g0, k0, ...r }; });
}
const kart = (k, not) => { const h = A().hal(), sec = h.sec === k; return `<button class="an-k ${sec ? 'on' : ''}" data-e="${k === 'gelisim' ? 'anac' : `ansec:${k}`}" aria-pressed="${sec}"><b>${AD[k]}</b><span>${not}</span>${sec ? '<em>Seçili</em>' : ''}</button>`; };
const arl = ([a, b]) => `+${tr2(a)}–${tr2(b)}`, tr2 = v => Math.max(0, v).toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }), ilk = p => bizXI().some(s => s.p?.id === p.id);
const bu = p => { const r = A().aralik(p.id); return r && (ilk(p) ? r.oynar : r.oynamaz); }, oz = (a, o) => [0, 1].map(i => a.oz[o][i] + (o === 'hiz' ? 0 : Math.max(0, a[i])));
const ilkOz = p => { const o = varsayOz(p); return ozler(p).includes(o) ? o : ozler(p)[0]; };
function aday(p) {
  const x = L.find(q => q.id === p.id), d = durum(p), a = bu(p); if (!a) return ''; const o = x?.oz || ilkOz(p), v = oz(a, o);
  const ry = a[1] >= .015 ? `reyting ${on(a[0])} ile ${on(a[1])} arası` : a[1] < -.004 ? `<em>oynamazsa reyting ${on(a[0])}</em>` : 'reyting artmaz';
  return `<li class="${x ? 'on' : ''}"><button class="an-o" data-e="ankisi:${p.id}" aria-pressed="${!!x}">${foto(p)}<span><b lang="${dil(p)}">${esc(p.ad)}</b><small>${p.yas} yaş, kondisyon %${Math.round(d.kond)}<br>${ry}</small></span><span class="an-a ${v[1] < .05 ? 'ek' : ''}"><b>${v[1] < .05 ? 'artmaz' : arl(v)}</b><small>${A().OZ[o].toLocaleLowerCase('tr-TR')}</small></span></button>${x ? `<div class="an-z" role="group" aria-label="Özellik">${ozler(p).map(k => `<button data-e="anoz:${p.id}:${k}" aria-pressed="${x.oz === k}">${A().OZ[k]}<i>${arl(oz(a, k))}</i></button>`).join('')}</div>` : ''}</li>`;
}
function html() {
  const h = A().hal(), R = A().rapor(), hak = A().hak();
  if (ac) { const l = K[0].kadro.filter(p => !durum(p).sakat).map(p => { const r = bu(p); return { p, v: r ? r[1] * 3 + oz(r, ilkOz(p))[1] : -9 }; }).filter(x => x.v > -9).sort((a, b) => b.v - a.v);
    return `<button class="kapat" data-e="kapat" aria-label="Kapat">${IK.kapat}</button><div class="sy-ic an"><h2>Gelişim</h2><p class="dip">En çok ${hak} oyuncu seç. Sağdaki sayı seçili özelliğin bu haftaki artışı. Maçta oynamayan gelişmez. Çalışan oyuncu ${A().maliyet()} kondisyon harcar.</p><ul class="an-l">${l.map(x => aday(x.p)).join('') || '<li>Çalışabilecek oyuncu yok.</li>'}</ul><div class="an-alt"><button class="yazi" data-e="anac">Geri</button><button class="hap" data-e="anonay" ${L.length ? '' : 'disabled'}>${L.length ? `${L.length} oyuncuyu çalıştır` : 'Oyuncu seç'}</button></div></div>`; }
  const D = dene(), yor = bizXI().filter(s => s.p && durum(s.p).kond < 70).length, say = { gelisim: 0, hazirlik: 0, dinlenme: 0 }; h.gecmis.forEach(g => { say[g.sec]++; });
  return `<button class="kapat" data-e="kapat" aria-label="Kapat">${IK.kapat}</button><div class="sy-ic an"><h2>Haftanın antrenmanı</h2><p class="dip">Haftada tek karar. İlk 11 kondisyonu %${Math.round(D.k0)}${yor ? `, ${yor} oyuncu %70 altında` : ''}.</p>
    <div class="an-u">${kart('gelisim', h.sec === 'gelisim' ? h.kisi.map(x => `${esc(OYUNCU.get(x.id).ad.split(' ').pop())}: ${(A().OZ[x.oz] || '').toLocaleLowerCase('tr-TR')}`).join(', ') : `${hak} oyuncu seç, reytingi ve bir özelliği artsın`)}
    ${kart('hazirlik', `Bu maç ilk 11 gücü ${tr1(D.g0)} → <strong>${tr1(D.hazirlik.g)}</strong>, herkes ${A().PLAN.HAZIR_KOND} kondisyon harcar`)}
    ${kart('dinlenme', `Kondisyon %${Math.round(D.k0)} → <strong>%${Math.round(D.dinlenme.k)}</strong>, ilk 11 gücü ${tr1(D.g0)} → ${tr1(D.dinlenme.g)}`)}</div>
    ${h.sec ? '<button class="yazi an-v" data-e="ansec:">Kararı kaldır</button>' : ''}
    ${R.length ? `<h3>Geçen hafta çalışanlar</h3><ul class="an-r">${R.map(s => { const p = OYUNCU.get(s.oyuncuId); return `<li><b>${esc(s.ad)}</b><span>${s.ozEk ? `${A().OZ[s.ozellik].toLocaleLowerCase('tr-TR')} ${on(s.ozEk + (s.ozellik === 'hiz' ? 0 : Math.max(0, s.ham || 0)))}, ` : ''}${Math.abs(s.ham || 0) >= .005 ? `reyting ${on(s.ham)}` : 'reyting aynı'}</span></li>`; }).join('')}</ul>` : ''}
    <p class="dip">Bu sezon: ${say.gelisim} gelişim, ${say.hazirlik} hazırlık, ${say.dinlenme} dinlenme.</p></div>`;
}
const ciz = () => { const s = document.querySelector('#sayfa'), y = s?.scrollTop || 0; sayfaAc(html(), 'antrenman'); if (s) s.scrollTop = y; };
EY.antrenman = () => { if (!A()) return; ac = 0; L = A().hal().kisi.slice(); sayfaAc(html(), 'antrenman'); };
EY.anac = () => { ac = ac ? 0 : 1; L = A().hal().kisi.slice(); sayfaAc(html(), 'antrenman'); document.querySelector('#sayfa').scrollTop = 0; tik(620); };
EY.ankisi = id => { const i = L.findIndex(x => x.id === id); if (i >= 0) L.splice(i, 1); else if (L.length >= A().hak()) return bildir('Hak doldu', `Haftada en çok ${A().hak()} oyuncu.`); else L.push({ id, oz: ilkOz(OYUNCU.get(id)) }); tik(700); ciz(); };
EY.anoz = v => { const [id, o] = v.split(':'), x = L.find(q => q.id === id); if (x) { x.oz = o; tik(700); ciz(); } };
const bitti = (r, t) => { if (!r.tamam) return bildir('Olmadı', r.sebep); titre(14); bildir(t[0], t[1]); ac = 0; E.ust(); sayfaAc(html(), 'antrenman'); E.odaAc(ui.oda, true); };
EY.anonay = () => bitti(A().sec('gelisim', L), ['Antrenman hazır', `${L.length} oyuncu çalışacak.`]);
EY.ansec = k => bitti(A().sec(k || null), k ? [AD[k], 'Bu hafta için seçildi.'] : ['Karar kaldırıldı', 'Bu hafta antrenman yok.']);
