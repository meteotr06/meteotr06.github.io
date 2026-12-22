/* HAFTA AKIŞI (Sade, Dengeli, Kapsamlı) ve RİSKLİ ÜÇ OYUNCU. Akış yalnız dokunuş sayısını değiştirir; maçın sonucu üçünde de aynıdır. Cevabı bu hafta düşecek karar varken hiçbir akış geçmez */
import { K, S, bizXI, durum, esc, guc, anlik, anlikHam, kaydet, kisaAd, macaCik, siradaki, sonucaAtla, tr1 } from './motor.js';
import * as M from './motor.js';
import { IK } from './cizim.js';
import { E, EY, az, bildir, foto, hareketUygula, sayfaAc, sayfaKapat, titre, ui, YAZI, yaziSec, yaziUygula } from './ekran.js';
import { tik } from './ses.js';

const YER = 'dl7-gecis', AK = { sade: ['Sade', 'Haftayı tek dokunuşla oyna, sonucu gör. Maç yayını açılmaz.'], dengeli: ['Dengeli', 'Önce maç günü ekranı, sonra canlı yayın.'], kapsamli: ['Kapsamlı', 'Maçtan önce eksikler listesi, sonra canlı yayın.'] };
export const akis = () => { try { const k = localStorage.getItem(YER); return AK[k] ? k : 'dengeli'; } catch { return 'dengeli'; } };
E.tamamIk = IK.tamam; E.akisAd = () => AK[akis()][0]; E.sade = () => akis() === 'sade';
EY.akis = () => sayfaAc(`<button class="kapat" data-e="kapat" aria-label="Kapat">${IK.kapat}</button><div class="sy-ic ak-p"><h2>Hafta akışı</h2><p class="dip">Maçın sonucunu değiştirmez.</p>${Object.entries(AK).map(([k, [ad, y]]) => `<button class="ak-s" data-e="akisver:${k}" aria-pressed="${k === akis()}"><span><b>${ad}</b><small>${y}</small></span>${IK.tamam}</button>`).join('')}${E.macGirisSec?.() || ''}${M.olaylar ? `<h3 class="ak-h">Basın ve olay soruları</h3><div class="ak-u">${[['kapali', 'Kapalı'], ['az', 'Az'], ['normal', 'Normal']].map(([k, ad]) => `<button data-e="olaysik:${k}" aria-pressed="${k === M.olaylar.siklik()}">${ad}</button>`).join('')}</div><p class="dip">Haftada en çok bir soru gelir. Cevabın morali, kondisyonu ya da kasayı değiştirir.</p>` : ''}<h3 class="ak-h">Hareket</h3><div class="ak-u">${[['tam', 'Tam'], ['sade', 'Sade']].map(([k, ad]) => `<button data-e="hareket:${k}" aria-pressed="${k === (az() ? 'sade' : 'tam')}">${ad}</button>`).join('')}</div><p class="dip">Sade: geçişler ve sahne hareketleri kapanır, hiçbir bilgi gizlenmez.</p><h3 class="ak-h">Yazı boyu</h3><div class="ak-u">${Object.entries(YAZI).map(([k, [ad]]) => `<button data-e="yazi:${k}" aria-pressed="${k === yaziSec()}">${ad}</button>`).join('')}</div><p class="dip">Okuma yazısı büyür; skor ve başlıklar aynı kalır. Seçim bu cihazda saklanır.</p></div>`, 'kisa');
EY.yazi = k => { if (!YAZI[k]) return; try { localStorage.setItem('dl7-yazi', k); } catch { bildir('Seçim saklanamadı', 'Bu cihazda yer kalmamış.'); } yaziUygula(); document.querySelectorAll('[data-e^="yazi:"]').forEach(b => b.setAttribute('aria-pressed', b.dataset.e === 'yazi:' + k)); tik(620); };
EY.hareket = k => { try { localStorage.setItem('dl7-hareket', k); } catch { bildir('Seçim saklanamadı', 'Bu cihazda yer kalmamış.'); } hareketUygula(); document.querySelectorAll('[data-e^="hareket:"]').forEach(b => b.setAttribute('aria-pressed', b.dataset.e === 'hareket:' + k)); tik(620); };
EY.olaysik = k => { if (M.olaylar.yaz(k)) { tik(620); E.ciz(false); document.querySelectorAll('.ak-u button').forEach(b => b.setAttribute('aria-pressed', b.dataset.e === 'olaysik:' + k)); } };
EY.akisver = k => { try { localStorage.setItem(YER, k); } catch { bildir('Seçim saklanamadı', 'Bu cihazda yer kalmamış.'); } sayfaKapat(); E.ciz(false); tik(620); };

/* ---------- devam düğmesi bir sonraki işi söyler ---------- */
export function bekleyenKarar() { /* cevaplı mesaj her zaman; transfer kararı yalnız bu maçla düşecekse */
  if (S.asama === 'canli') return null; const m = S.mesajlar.find(x => x.secenek && x.secenek.length > 1); if (m) return 'mesaj:' + m.id; return (S.asama === 'hazirlik' && (E.pazarKarar?.() || []).find(x => x.son)?.e) || null;
}
export const macaGec = () => { if (akis() === 'sade') { macaCik(); sonucaAtla(); return; } const L = akis() === 'kapsamli' ? eksikler() : []; L.length ? listeAc(L) : cik(); };
/* maça çık: oda ve kayıt hazır, maç önü sahnesi biterken saat yürümeye başlar */
const cik = () => { const birak = E.macPerde?.(); macaCik(); if (!E.macGirisi) { birak?.(); return; } E.macGirisi().catch(() => 0).then(() => birak?.()); };
E.macaGit = () => { if (akis() === 'sade' && !E.macSaatli()) { macaCik(); sonucaAtla(); } else cik(); };
EY.macoyna = () => { sayfaKapat(); cik(); };
EY.eksikgit = e => { sayfaKapat(); const [ad, ...x] = e.split('|'); EY[ad]?.(x.join(':')); };

EY.macplan = () => { E.odaAc('taktik'); EY.tkkip?.('mac'); };
/* ---------- maça çıkmadan: yalnız gerçekten eksik olan satır görünür ---------- */
const adlar = L => L.slice(0, 3).map(p => esc(kisaAd(p.ad))).join(', ') + (L.length > 3 ? ` ve ${L.length - 3} oyuncu daha` : '');
export function eksikler() {
  const L = [], xi = bizXI(), bos = xi.filter(s => !s.p).length, dis = xi.filter(s => s.p && s.k < .95), e = (git, ik, b, alt, et) => L.push({ git, ik, b, alt, et });
  if (bos) e('oda|kadro', 'kadro', `İlk 11'de ${bos} yer boş`, 'Kadroda sahaya çıkacak oyuncu eksik', 'Eksik');
  if (dis.length) e('oda|kadro', 'oyuncu', dis.length === 1 ? '1 oyuncu yerinin dışında' : `${dis.length} oyuncu yerinin dışında`, dis.slice(0, 3).map(s => `${esc(kisaAd(s.p.ad))} ${s.slot}`).join(', '), 'Uyum');
  const r = riskli(); if (r.length) e('riskac|', 'saglik', `${r.length} oyuncu sakatlanmaya yakın`, r.map(x => `${esc(kisaAd(x.p.ad))} %${yuz(x.r)}`).join(', '), 'Risk');
  const tk = (E.pazarKarar?.() || []).filter(x => !x.son); if (tk.length) e('mesajlar|', 'transfer', `${tk.length} transfer kararı bekliyor`, esc(tk[0].b), 'Karar');
  if (M.KOPRU) { const n = siradaki(), kt = n && E.stilKotu?.(n); if (kt) e('oda|taktik', 'taktik', 'Rakibin oyunu sana ters', esc(kt), 'Taktik'); const p = M.kararlar.prim(), x = p.kademeler.find(q => q.oran && q.kasayaSigar); if (x && !(p.soz && p.soz.oran)) e('macplan|', 'yonetim', 'Galibiyet primi sözü yok', `En düşük prim: bu maç güç +%${tr1(x.gucEtkisi)}. Kazanırsan ${M.kararlar.para(x.galibiyette)}, kazanamazsan ${M.kararlar.para(x.beraberlikte)} ödersin`, 'Prim'); }
  return L;
}
function listeAc(L) {
  const n = siradaki(); sayfaAc(`<button class="kapat" data-e="kapat" aria-label="Kapat">${IK.kapat}</button><div class="sy-ic ek-p"><h2>Maça çıkmadan</h2><p class="dip">${n.hAd || n.h + '. hafta'} · ${esc(K[n.ev].ad)} – ${esc(K[n.dep].ad)}</p><div class="gs-l">${L.map(x => `<button class="gs" data-e="eksikgit:${x.git}"><span class="gi">${IK[x.ik] || IK.kutu}</span><span class="gm"><b>${x.b}</b><small>${x.alt}</small></span><em class="kr">${x.et}</em><i class="ok">${IK.sag}</i></button>`).join('')}</div><button class="hap genis" data-e="macoyna">Maçı başlat</button></div>`, 'kisa');
}

/* ---------- bu hafta riskli üç oyuncu: sayı, motorun maça verdiği sakatlanma ihtimalidir ---------- */
const yuz = r => tr1(r * 100);
export function riskli() { /* ilk 11'in en yüksek üç riski; hepsi dinç ve sağlamsa liste görünmez */
  if (!M.KOPRU || !siradaki()) return []; const L = M.risk.onbir().slice(0, 3); return L.some(x => x.yorgun || x.nuks) ? L : [];
}
const neden = x => ({ kond: `Kondisyon %${Math.round(durum(x.p).kond)}`, yas: `${x.p.yas} yaşında`, nuks: 'Sakatlıktan yeni döndü', yapi: 'Sık sakatlanan yapıda', ant: 'Bu hafta ağır çalıştı', yok: 'Ek risk yok' })[x.neden];
const satir = x => { const z = durum(x.p).soz, y = z ? null : M.risk.yerine(x.p.id); return `<div class="rsk"><button class="rsk-o" data-e="oyuncu:${x.p.id}">${foto(x.p)}<span><b>${esc(kisaAd(x.p.ad))}</b><small>${neden(x)}</small></span></button><strong>%${yuz(x.r)}</strong><button class="hap ince" data-e="dinlendir:${x.p.id}" ${y ? '' : 'disabled'} aria-label="${esc(kisaAd(x.p.ad))} dinlensin">${z ? 'Söz verdin' : y ? 'Dinlendir' : 'Yedeği yok'}</button></div>`; };
E.riskKart = () => { const L = S.asama === 'hazirlik' ? riskli() : []; return L.length ? `<section class="rsk-k"><h2>Riskli ${L.length} oyuncu</h2><p class="dip">Bu maçta sakatlanma ihtimali. Takım ortalaman %${yuz(M.risk.ort())}.</p>${L.map(satir).join('')}</section>` : ''; };
EY.riskac = () => { const h = E.riskKart(); if (h) sayfaAc(`<button class="kapat" data-e="kapat" aria-label="Kapat">${IK.kapat}</button><div class="sy-ic ek-p">${h}</div>`, 'kisa'); };
EY.dinlendir = id => {
  const g0 = guc(bizXI(), anlikHam), r = M.risk.dinlendir(id); if (!r) { bildir('Yerine koyacak oyuncu yok'); return; } const g1 = guc(bizXI(), anlikHam); titre([8, 30, 14]); tik(520);
  bildir(`${kisaAd(r.cikan.ad)} bu maçta dinleniyor`, `Yerine ${kisaAd(r.giren.ad)}. Risk %${yuz(r.once)} → %${yuz(r.sonra)}, ilk 11 gücü ${tr1(g0)} → ${tr1(g1)}.`); E.ciz(false); if (document.querySelector('#sayfa.acik .rsk-k')) riskli().length ? EY.riskac() : sayfaKapat();
};
