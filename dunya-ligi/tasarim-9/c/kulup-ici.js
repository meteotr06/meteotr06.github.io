 
import { kur as akisKur } from './dunya-akis.js?v=167955233660272';
import { kur as odaKur } from './kulup-odasi.js?v=167955233660272';
import { kur as torenKur } from './sezon-toreni.js?v=167955233660272';
import { kur as basinKur } from './basin.js?v=167955233660272';
import { satilikIsle } from '../../js/satilik.js?v=167955233660272';
const C = window.C;
export function kur(M) {
  const k = C.kacis, s1 = (v) => Math.max(0, v).toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }), onda = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const A = () => M.antrenman, hazirlik = () => M.S.asama === 'hazirlik', kucuk = (t) => String(t).toLocaleLowerCase('tr-TR');
  const yuz = (p) => C.yuz(p) || `<img class="ki-forma" src="${C.formaUrl(M.S.biz, p.mevki === 'KL' ? 'kl' : undefined)}" alt="">`;
  let kutu = null;
  const kapat = () => { const e = kutu; kutu = null; if (e) { e.classList.remove('acik'); setTimeout(() => e.remove(), 260); } };
  const yenile = () => C.merkez(null, true).catch(C.hata);
  function sayfa(ad, alt, ic, dinle) {
    const eski = kutu && kutu.isConnected ? kutu : null, y = eski ? eski.querySelector('.k-kart').scrollTop : 0;
    if (!eski) { document.querySelectorAll('.k-kart-kutu').forEach((e) => e.remove()); kutu = document.createElement('div'); kutu.className = 'k-kart-kutu ki-kutu'; }
    kutu.innerHTML = `<div class="k-perde" data-kapat></div><div class="k-kart" role="dialog" aria-modal="true" aria-label="${ad}"><div class="k-kart-bas"><span class="satir-orta"><span class="k-kart-ad">${ad}</span><span class="e13 ince">${alt}</span></span><button class="geri k-kapat" type="button" data-kapat aria-label="Kapat">${C.simge.kapat}</button></div>${ic}</div>`;
    kutu.onclick = (e) => { if (e.target.closest('[data-kapat]')) { kapat(); return; } const b = e.target.closest('[data-ki]'); if (b && !b.disabled) dinle(b.dataset.ki, b.dataset.id, b.dataset.oz); };
    kutu.onkeydown = (e) => { if (e.key === 'Escape') { e.stopPropagation(); kapat(); } };
    if (eski) { const kr = kutu.querySelector('.k-kart'); kr.style.transition = 'none'; kr.scrollTop = y; } else { document.body.appendChild(kutu); kutu.getBoundingClientRect(); kutu.classList.add('acik'); }
    kutu.querySelector('.k-kapat').focus({ preventScroll: true });
  }

   
  const VAR = { KL: 'kaleci', STP: 'defans', SLB: 'defans', SGB: 'defans', SLK: 'hucum', SGK: 'hucum', SNT: 'hucum' };
  const ozler = (p) => (p.mevki === 'KL' ? ['kaleci'] : ['hiz', 'hucum', 'orta', 'defans']), ilkOz = (p) => { const o = VAR[p.mevki] || 'orta'; return ozler(p).includes(o) ? o : ozler(p)[0]; };
  function gelisim() {
    if (!A().acik() || !hazirlik()) { C.bildir('Antrenman kapalı', 'Bu hafta antrenman seçilemez.'); return; }
    let L = A().hal().kisi.slice(); const hak = A().hak(), ilk = new Set(M.bizXI().filter((s) => s.p).map((s) => s.p.id));
    const bu = (p) => { const r = A().aralik(p.id); return r && (ilk.has(p.id) ? r.oynar : r.oynamaz); }, oz = (a, o) => [0, 1].map((i) => a.oz[o][i] + (o === 'hiz' ? 0 : Math.max(0, a[i])));
    const aday = M.K[M.S.biz].kadro.filter((p) => !M.durum(p).sakat).map((p) => ({ p, a: bu(p) })).filter((x) => x.a).sort((x, y) => y.a[1] * 3 + oz(y.a, ilkOz(y.p))[1] - x.a[1] * 3 - oz(x.a, ilkOz(x.p))[1]);
    const ciz = () => sayfa('Gelişim antrenmanı', `En çok ${hak} oyuncu · her biri ${A().maliyet()} kondisyon harcar`,
      `<div class="cizgili">${aday.map(({ p, a }) => { const x = L.find((q) => q.id === p.id), o = x ? x.oz : ilkOz(p), v = oz(a, o), g = a[1] >= .015 ? `güç ${onda(a[0])} ile ${onda(a[1])} arası` : a[1] < -.004 ? `oynamazsa güç ${onda(a[0])}` : 'güç artmaz';
        return `<div class="ki-sat${x ? ' secili' : ''}"><button class="satir dokunur" type="button" data-ki="kisi" data-id="${k(p.id)}" aria-pressed="${!!x}">${yuz(p)}<span class="satir-orta"><span class="satir-ad">${k(p.ad)}</span><span class="satir-alt e13">${p.yas} yaş · kondisyon %${Math.round(M.durum(p).kond)} · ${g}</span></span><span class="ki-say"><b>${v[1] < .05 ? 'artmaz' : `+${s1(v[0])}–${s1(v[1])}`}</b><small>${kucuk(A().OZ[o])}</small></span></button>${x && ozler(p).length > 1 ? `<div class="dilim" role="group" aria-label="Çalışılacak özellik">${ozler(p).map((q) => `<button type="button" data-ki="oz" data-id="${k(p.id)}" data-oz="${q}" aria-pressed="${x.oz === q}">${A().OZ[q]}</button>`).join('')}</div>` : ''}</div>`; }).join('') || '<p class="e13 ince">Çalışabilecek oyuncu yok.</p>'}</div>
      <button class="ki-ana" type="button" data-ki="onay"${L.length ? '' : ' disabled'}>${L.length ? `${L.length} oyuncuyu çalıştır` : 'Oyuncu seç'}</button>`, (is, id, q) => {
        if (is === 'kisi') { const i = L.findIndex((x) => x.id === id); if (i >= 0) L.splice(i, 1); else if (L.length >= hak) { C.bildir('Hak doldu', `Haftada en çok ${hak} oyuncu.`); return; } else L.push({ id, oz: ilkOz(M.OYUNCU.get(id)) }); ciz(); }
        else if (is === 'oz') { const x = L.find((y) => y.id === id); if (x) { x.oz = q; ciz(); } }
        else { const r = A().sec('gelisim', L); if (!r.tamam) { C.bildir('Olmadı', r.sebep); return; } M.kaydet(); C.bildir('Antrenman hazır', `${L.length} oyuncu bu hafta çalışacak.`); kapat(); yenile(); } });
    ciz();
  }

   
  const neden = (x) => (x.neden.kod === 'sure' ? (x.neden.oyn ? `Son ${x.neden.mac} maçta ${x.neden.oyn} kez oynadı.` : `Son ${x.neden.mac} maçta hiç oynamadı.`) : x.neden.kod === 'sonuc' ? (x.neden.g ? `Takım son ${x.neden.mac} maçta ${x.neden.g} kez kazandı.` : `Takım son ${x.neden.mac} maçta kazanamadı.`) : `Morali ${Math.round(M.durum(x.p).moral)}.`);
  const cikis = (x) => { const S = M.soyunma; return x.iyi ? 'Düzeliyor; bir hafta daha iyi geçerse kapanır.' : x.neden.kod === 'sure' ? `Son 5 maçın en az 3’ünde oynar ya da morali ${S.RAHAT - 4} ve üstüne çıkarsa iki haftada geçer; morali ${S.RAHAT} olursa hemen.` : `Morali ${S.ESIK} ve üstünde iki hafta kalırsa geçer; ${S.RAHAT} olursa hemen.`; };
  function soyunma() {
    let sec = false; const ciz = () => {
      const H = M.soyunma.hal(), kap = M.OYUNCU.get(H.kaptan), om = M.ortMoral(), L = Object.entries(M.soyunma.kisi()).map(([id, x]) => ({ id, ...x, p: M.OYUNCU.get(id) })).filter((x) => x.p).sort((a, b) => b.b - a.b || b.p.reyting - a.p.reyting), mrl = (p) => `moral ${Math.round(M.durum(p).moral)}`;
      const kisi = (p, alt, sag = '') => `<div class="satir">${yuz(p)}<span class="satir-orta"><span class="satir-ad">${k(p.ad)}</span><span class="satir-alt e13">${alt}</span></span>${sag}</div>`, degis = hazirlik() && H.hak > 0 && H.lider.length;
      sayfa('Soyunma odası', `Takım morali ${Math.round(om)} · ${k(kucuk(M.moralAd(om)))}`, `<div><span class="etiket">Huzursuz oyuncular</span><div class="cizgili">${L.length ? L.map((x) => kisi(x.p, `${neden(x)} ${cikis(x)}`, `<span class="e13 uyari-yazi">${k(M.soyunma.AD[x.b])}</span>`)).join('') : '<p class="e13 ince">Kimse mutsuz değil.</p>'}</div></div>
        <div><span class="etiket">Kaptan ve liderler</span><div class="cizgili">${kap ? kisi(kap, mrl(kap), '<span class="e13">Kaptan</span>') : ''}${H.lider.map((id) => M.OYUNCU.get(id)).filter(Boolean).map((p) => kisi(p, mrl(p), sec ? `<button class="ki-kck" type="button" data-ki="yap" data-id="${k(p.id)}">Kaptan yap</button>` : '<span class="e13 ince">Lider</span>')).join('')}</div></div>
        ${degis ? `<button class="ki-kck" type="button" data-ki="sec">${sec ? 'Vazgeç' : 'Kaptanı değiştir'}</button>${sec ? `<p class="e13 ince">Yeni kaptanın morali 6 artar, eskisinin 6 düşer; 3 maç sürer. Bu sezon ${H.hak} hakkın var.</p>` : ''}` : ''}`, (is, id) => {
        if (is === 'sec') { sec = !sec; ciz(); return; } const r = M.soyunma.kaptanYap(id); if (!r.tamam) { C.bildir('Değişmedi', r.sebep); return; } M.kaydet(); sec = false; C.bildir('Yeni kaptan', M.OYUNCU.get(id).ad); ciz(); yenile(); }); };
    ciz();
  }

   
  const yz = (r) => (r * 100).toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  function risk() {
    if (!hazirlik()) { C.bildir('Maç haftası değil', 'Risk maçtan önce görünür.'); return; }
    const ciz = () => { const L = M.risk.onbir(), N = { kond: (x) => `Yorgun, kondisyon %${Math.round(M.durum(x.p).kond)}`, yas: (x) => `${x.p.yas} yaşında`, nuks: () => 'Sakatlıktan yeni döndü', yapi: () => 'Sık sakatlanan yapıda', ant: () => 'Bu hafta ağır çalıştı', yok: () => 'Ek risk yok' };
      sayfa('Sakatlık riski', `Bu maçta sakatlanma ihtimali · ilk 11 ortalaması %${yz(M.risk.ort())}`, `<div class="cizgili">${L.map((x) => { const soz = M.durum(x.p).soz, y = soz ? null : M.risk.yerine(x.p.id);
        return `<div class="satir">${yuz(x.p)}<span class="satir-orta"><span class="satir-ad">${k(x.p.ad)}</span><span class="satir-alt e13">${N[x.neden](x)}${y ? ` · yerine ${k(C.soyad(y.p.ad))}` : ''}</span></span><b class="ki-yuzde">%${yz(x.r)}</b><button class="ki-kck" type="button" data-ki="din" data-id="${k(x.p.id)}"${y ? '' : ' disabled'}>${soz ? 'Söz verdin' : y ? 'Dinlendir' : 'Yedeği yok'}</button></div>`; }).join('')}</div>`, (is, id) => {
        const g0 = M.guc(M.bizXI(), M.anlikHam), r = M.risk.dinlendir(id); if (!r) { C.bildir('Yerine koyacak oyuncu yok', 'Riski daha düşük bir yedek bulunamadı.'); return; } const g1 = M.guc(M.bizXI(), M.anlikHam);
        C.bildir(`${C.soyad(r.cikan.ad)} dinleniyor`, `Yerine ${C.soyad(r.giren.ad)}. Risk %${yz(r.once)} → %${yz(r.sonra)}, ilk 11 gücü ${s1(g0)} → ${s1(g1)}.`, 4600); ciz(); yenile(); }); };
    ciz();
  }
  C.kulupIci = { gelisim, soyunma, risk, kapat, oda: () => C.kulupOdasi && C.kulupOdasi.ac(), kasa: () => C.kulupOdasi && C.kulupOdasi.ac('kasa'), toren: () => C.sezonToreni() };
   
  const hazir = Promise.all([akisKur, odaKur, torenKur, basinKur].map((f) => Promise.resolve().then(() => f(M)).catch((e) => console.warn('kulüp bölümü açılamadı', e))));
  

  const TOREN = 'dl9-toren', merkezde = () => !C.rota || C.rota().ad === 'merkez', sezonAn = () => { const l = M._ic.lig(); return `${(l && l.kurulus) || ''}|${(l && l.sezon) || ''}`; };
  let goruldu = ''; const gordu = () => { let v = goruldu; try { v = localStorage.getItem(TOREN) || v; } catch {   } return v === sezonAn(); };
  const isaretle = () => { goruldu = sezonAn(); try { localStorage.setItem(TOREN, goruldu); } catch {   } };
  function girisler() {
    const gk = document.querySelector('#kulup .gk-ac');
    if (gk && !document.querySelector('#kulup [data-kulup="oda"]')) gk.insertAdjacentHTML('beforebegin', `<button class="satir dokunur" type="button" data-kulup="oda"><span class="satir-simge">${C.simge.gazete}</span><span class="satir-orta"><span class="satir-ad">Kulüp odası</span><span class="satir-alt e13">Kasa dökümü, kupa ağacı, eski sezonlar, başarımlar</span></span><span class="ok-k">${C.simge.ileri}</span></button>`);
    if (M.S.asama !== 'sezonsonu') return;
    const sh = document.querySelector('#sahne-ic .sahne-alt-blok'); if (sh && !document.querySelector('#sahne-ic [data-kulup="toren"]')) sh.insertAdjacentHTML('beforeend', '<button class="tr-ikincil" type="button" data-kulup="toren">Sezon törenini aç</button>');
    if (!gordu()) hazir.then(() => { if (M.S.asama === 'sezonsonu' && merkezde() && !gordu() && !document.querySelector('.k-kart-kutu.acik, .tr-geldi') && C.sezonToreni && C.sezonToreni()) isaretle(); });
  }
  const asilMerkez = C.merkez; if (asilMerkez) C.merkez = async (...a) => {
     
    try { if (M.S.asama !== 'canli') satilikIsle(M._ic.lig(), M._ic.kur); } catch (e) { console.warn('Satış listesi', e); }
    const r = await asilMerkez(...a); try { girisler(); } catch (e) { console.warn('Merkez girişleri', e); } return r; };
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-kulup]'); if (b && C.kulupIci[b.dataset.kulup]) C.kulupIci[b.dataset.kulup](); });
}
