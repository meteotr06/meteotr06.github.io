/* Dünya Ligi · tasarim-9 · KABUK — Seçenek 1 "Yayın Gecesi" (22 Ara): üst bant (telefonda üst şerit + alt menü), oda sekmeleri, devam düğmesi,
   her odanın arkasında gerçek stadyum fotoğrafı ve künye satırı. Oda geçişi ve dokunma tasarim-7 ile aynı. Motor: motor.js (importmap ile motor-asil.js). */
/* 22 Ara İKİ PENCERE KAPISI: EN ÖNCE yüklenir (motor açılışta kayda yazabilir; sarmalayıcı ondan önce kurulmalı). Bayat pencere kariyeri geri saramaz, kilit ekranı "yenile" der */
import './kayit-kapisi9.js';
import { isikRengi } from './salon.js';
import { K, KAYIT, OYUNCU, S, setS, UI, basla, kaydet, lum, macaCik, parlak, sinama, sonrakiHafta, sonucaAtla, yeniOyun, yeniSezon, yukle, esc, N } from './motor.js';
import { IK } from './cizim.js';
import * as M from './motor.js';
import { arma } from './gorsel.js';
import { $, $$, ui, EY, E, az, titre, canlandir, sayfaAc, sayfaKapat, bildir, YAY, say, fotoAtif, fotoKullan, fotoListesi } from './ekran.js';
import { sesAcik, sesDegis, tik, tribun } from './ses.js';
import { merkezOda } from './merkez.js';
import './karar.js';
import { kadroOda, taktikOda } from './kadro.js';
import { ligOda } from './lig.js';
import { pazarOda, pazarAcik } from './pazar.js';
import { macOda } from './mac.js';
import { takimKurAc } from './takim.js';
import { ortamUygula } from './ortam.js';
import { girisAc, girisGerek, ipucuBak } from './giris.js';
import { akis, bekleyenKarar, macaGec } from './akis.js';
import './macgiris.js';
import './macsaati.js';
import './toren.js';
import './canli.js';
import './gecis.js';
import './soylenti.js';
import './soyunma.js';
import './antrenman.js';
import { YAYIN } from './yayin.js';
import './disk-yedek.js'; /* 22 Ara: kariyer diske de yazılır (yalnız PC uygulaması sunarken) */
if (M.KOPRU) await import('./taktik.js');

/* oda sekmeleri: masaüstünde üst bantta altı sekme, telefonda alt menüde beş sekme (Taktik’e üst şeritteki Kadro | Taktik ikilisinden girilir) */
const SEKME = [['merkez', 'Merkez'], ['kadro', 'Kadro'], ['taktik', 'Taktik'], ['mac', 'Maç'], ['pazar', 'Transfer'], ['lig', 'Lig']];
const SIRA = SEKME.map(x => x[0]);
const CIZ = { merkez: merkezOda, kadro: kadroOda, taktik: taktikOda, lig: ligOda, mac: macOda, pazar: pazarOda };
const SV = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${d}</svg>`;
const SIM = {
  merkez: SV('<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h4.5v-6h4v6h4.5V10"/>'),
  kadro: SV('<path d="M8.5 3.5 3 6.5l2 5 2.5-1V20.5h9V10.5l2.5 1 2-5-5.5-3c-.6 1.6-1.9 2.6-3.5 2.6S9.1 5.1 8.5 3.5z"/>'),
  taktik: SV('<circle cx="6" cy="6.5" r="2.7"/><path d="m15.5 15.5 4.5 4.5m0-4.5-4.5 4.5"/><path d="M9.5 6.5H15a3.5 3.5 0 0 1 0 7H9a3.5 3.5 0 0 0 0 7h2"/>'),
  mac: SV('<circle cx="12" cy="12" r="9"/><path d="M12 7.5l3.8 2.8-1.5 4.5H9.7l-1.5-4.5z"/><path d="M12 3v4.5M20.6 9.6l-4.8.7M17.3 19.3l-3-4.5M6.7 19.3l3-4.5M3.4 9.6l4.8.7"/>'),
  pazar: SV('<path d="M4 8h15M15 4l4 4-4 4"/><path d="M20 16H5M9 12l-4 4 4 4"/>'),
  lig: SV('<path d="M3 20.5h18"/><path d="M5 20.5V12h4.5v8.5M9.5 20.5V6h5v14.5M14.5 20.5V14H19v6.5"/>'),
  bilgi: SV('<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><path d="M12 7.6v.2"/>')
};
/* oda fotoğrafları s1-ortak.css’te (.s1-ar[data-ar=oda]); künye satırı görünen katmanın gerçek resminden okunur, yanlış atıf olamaz */
const YER_AD = { merkez: 'Merkez', kadro: 'Kadro', taktik: 'Taktik', mac: 'Maç', pazar: 'Transfer', lig: 'Lig', giris: 'Açılış' };

/* ---------- üst bant ve rıhtım ---------- */
export const kararVar = () => !!bekleyenKarar();
function devam() { /* oyunun tek büyük adımı: her ekranda görünür */
  if (kararVar()) { const kb = (E.kararlar?.() || []).find(x => x.e === bekleyenKarar()); return [(kb && kb.dg) || 'Karar ver', kb && /^(masa|gelen):/.test(kb.e) ? SIM.pazar : IK.karar, 'karar']; }   /* düğme adı konuya göre (karar.js KARAR_DG, pazar.js); tip yine 'karar' */
  if (S.asama === 'hazirlik' && E.macSaatli()) return ui.oda === 'mac' ? [`Maç ${E.saatYazi()}`, IK.saat || IK.oyna, 'mac'] : ['Maç günü', IK.oyna, ''];
  if (S.asama === 'canli' && E.macSaatli()) return ui.oda === 'mac' ? (E.macGec() ? ['Maça gir', IK.oyna, 'mac'] : ['Merkeze dön', IK.merkez, 'mac']) : ['Canlı izle', IK.oyna, 'mac'];
  if (S.asama === 'hazirlik' && akis() === 'sade') return ['Haftayı oyna', IK.atla, 'mac'];
  if (S.asama === 'hazirlik') return ui.oda === 'mac' ? ['Maçı başlat', IK.oyna, 'mac'] : ['Maç günü', IK.oyna, ''];
  if (S.asama === 'canli') return ui.oda === 'mac' ? ['Sonuca git', IK.atla, 'mac'] : ['Maça dön', IK.oyna, 'mac'];
  if (S.asama === 'bitti') return ['Sonraki hafta', IK.oyna, ''];
  return ['Yeni sezon', IK.oyna, ''];
}
function ustKur() { /* iskelet bir kez kurulur: devam düğmesinin durumu ve hareketi korunur */
  $('#ust').innerHTML = `<div class="s1-sol"><button class="s1-marka" data-e="oda:merkez" aria-label="Dünya Ligi: Merkez"><span>Dünya Ligi</span></button>
    <div class="s1-alt" role="group" aria-label="Kadro ve taktik"><button data-e="oda:kadro" data-alt="kadro">Kadro</button><button data-e="oda:taktik" data-alt="taktik">Taktik</button></div></div>
    <div class="ust-sag" id="ustSag"></div><div id="altSerit"><p class="as-durum" id="altDurum"></p><button id="devam" data-e="devam" aria-describedby="altDurum"></button></div>`;   /* #altSerit: masaüstünde kutusuz (display: contents, düğme bantta), telefonda alt menünün üstündeki tam genişlik şerit (s1-ortak.css) */
  $('#ust').insertBefore($('#rihtim'), $('#ustSag')); /* sekmeler bandın içinde: masaüstünde akışta yer alır (sağ grupla binmez), telefonda alt menü olarak sabit */
}
/* 22 Ara akşam (Opus, kullanıcı: "maç gerçek maç gibi olsun"): ses düğmesi .s1-masa ile yalnız ≥ 1600 px genişlikte görünüyordu; telefonda ve dizüstünde
   tribün sesi hiç açılamıyordu. Maç odasında ve canlı maç sürerken her boyda görünür (ses yine varsayılan kapalı, tek dokunuşla açılır). */
export function ust() {
  const k = K[S.biz], n = S.mesajlar.length + (E.pazarKarar?.().length || 0), kr = E.kararlar().length, hf = S.asama === 'sezonsonu' ? 'sezon bitti' : S.hafta > M.HAFTA_SAYI ? 'sezon sonu kupası' : `${S.hafta}. hafta`, sa = sesAcik();
  $('#ustSag').innerHTML = `<button class="kulup" data-e="takimkur" aria-label="Takımını düzenle: ${esc(k.ad)}, ${S.sezon}, ${hf}">${arma(S.biz)}<span><b>${esc(k.ad)}</b><small>${S.sezon} · ${hf}</small></span></button>
    <button class="ikon" data-e="mesajlar" title="Gelen kutusu" aria-label="Gelen kutusu: ${n}${kr ? `, ${kr} karar bekliyor` : ''}">${IK.kutu}${n ? `<i class="${kr ? 'kr' : ''}">${n}</i>` : ''}</button>
    <button class="ikon${S.asama === 'canli' || ui.oda === 'mac' ? ' ses-mac' : ' s1-masa'}" data-e="ses" title="Ses" aria-pressed="${sa}" aria-label="Ses ${sa ? 'açık' : 'kapalı'}">${sa ? IK.ses : IK.sessiz}</button>
    <button class="ikon" data-e="kunye" title="Ayarlar ve künye" aria-label="Ayarlar ve künye">${SIM.bilgi}</button>`;
  const [lab, ik, tip] = devam(), d = $('#devam');
  if (d.dataset.lab !== lab) { d.dataset.lab = lab; d.dataset.tip = tip; d.innerHTML = `${ik}<span>${lab}</span>`; canlandir(d.firstElementChild, [{ transform: 'translateX(-6px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240 }); }
  const [db, dk] = durumYazi(), dr = $('#altDurum'), da = db + '|' + dk;
  if (dr && dr.dataset.k !== da) { dr.dataset.k = da; dr.innerHTML = `<b>${esc(db)}</b>${dk ? `<span>${esc(dk)}</span>` : ''}`; }
}
/* alt şeridin solundaki kısa durum (yalnız telefonda görünür): DEVAM’ın götürdüğü maç. Motorun sıradaki maçından okunur (merkezdeki "Sıradaki maç" ile aynı kaynak) */
function durumYazi() {
  /* 22 Ara akşam (Opus, kullanıcı: "kimse bir şey anlamıyor"): bekleyen karar varsa KARAR VER düğmesinin yanında KİMİN/NEYİN kararı olduğu yazar (önce: "6. hafta · Deplasman") */
  const kb = kararVar() ? (E.kararlar?.() || []).find(x => x.e === bekleyenKarar()) : null;
  if (kb) { const kim = String(kb.alt || ''), bas = String(kb.b || ''); return kim && bas.startsWith(kim) ? [kim, bas.slice(kim.length).trim()] : [bas || 'Karar bekliyor', kim]; }
  const n = M.siradaki?.(), h = S.asama === 'bitti' ? S.hafta + 1 : S.hafta;
  if (!n) return S.asama === 'sezonsonu' ? ['Sezon bitti', ''] : h <= M.HAFTA_SAYI ? [`${h}. hafta`, 'Bay · maçın yok'] : ['Sezon sonu', ''];   /* tek sayılı ligde bay haftası da boş döner: ona "Sezon sonu" yazılmaz */
  return [n.kupa || `${n.h}. hafta`, `${n.kupa ? 'Kupa · ' : ''}${n.ic ? 'İç saha' : 'Deplasman'}`];
}
function rihtimKur() {
  $('#rihtim').innerHTML = SEKME.filter(([k]) => k !== 'pazar' || pazarAcik).map(([k, ad]) => `<button data-e="oda:${k}" data-oda="${k}"${k === 'taktik' ? ' class="s1-masa"' : ''}>${SIM[k]}<span>${ad}</span></button>`).join('');
}
function rihtimGuncelle() {
  const o = ui.oda;
  $$('#rihtim [data-oda]').forEach(x => { const on = x.dataset.oda === o; if (on) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); x.classList.toggle('grup', o === 'taktik' && x.dataset.oda === 'kadro'); });
  $$('#ust [data-alt]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.alt === o)));
}
/* arka fotoğraf ve künye satırı: görünen katmanın CSS resmi okunur; karar ekranı da aynı resmi kullanır (--s1-foto) */
let fotoSon = '';
function fotoKur() {
  const r = document.documentElement, yer = r.classList.contains('giris-acik') ? 'giris' : ui.oda, el = $(`#gok .s1-ar[data-ar="${yer}"]`), bg = el ? getComputedStyle(el).backgroundImage : 'none', m = bg.match(/foto-s1\/([a-z0-9-]+)\.webp/), fk = $('#foto-kunye'), an = yer + bg;
  if (an === fotoSon) return; fotoSon = an;
  r.style.setProperty('--s1-foto', m ? bg : 'none'); if (m) fotoKullan(m[1], YER_AD[yer]);
  if (fk) { fk.textContent = m ? fotoAtif(m[1]) : ''; fk.hidden = !m; }
}
E.fotoKur = fotoKur;
/* 22 Ara: masaüstünde künye sol alt köşede sabit duruyordu; sayfa ekrana sığmayınca içeriğin üstüne biniyordu (ölçüm: Lig 1440x900, 14. satırın takım adı örtülü).
   Sayfa ekrandan uzunsa künye sayfanın sonuna iner (html.kunye-akis); kısa sayfalarda köşede kalır. Künyenin kendi boyu hesaba katılmaz, yoksa iki durum arasında gidip gelir. */
function kunyeYer() {
  const r = document.documentElement, fk = $('#foto-kunye'); if (!fk) return;
  const ek = r.classList.contains('kunye-akis') && !fk.hidden ? fk.offsetHeight : 0;
  r.classList.toggle('kunye-akis', r.scrollHeight - ek > innerHeight + 1);
}
E.kunyeYer = kunyeYer;

/* ---------- oda geçişi: oda değişince stadın içinde kamera hareket eder (CSS, html[data-oda]) ---------- */
export function ciz(giris = false) {
  ust(); rihtimGuncelle(); fotoKur(); const el = $('#oda'); el.innerHTML = CIZ[ui.oda](); requestAnimationFrame(kunyeYer);
  el.firstElementChild?.classList.toggle('giris', giris); E.sonra?.[ui.oda]?.(giris); if (giris) el.querySelectorAll('[data-say]').forEach((x, i) => { const son = x.textContent, m = son.match(/\d[\d.]*(?:,\d+)?/); if (!m) return; const v = x.dataset.say !== '' ? Number(x.dataset.say) : Number(m[0].replace(/\./g, '').replace(',', '.')), dec = (m[0].split(',')[1] || '').length; if (!Number.isFinite(v)) return; const yaz = k => k === v ? son : son.replace(m[0], k.toLocaleString('tr-TR', { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: m[0].includes('.') })); setTimeout(() => say(x, 0, v, 650, yaz), 120 + i * 18); }); /* 16 Ara: oda açılınca sayılar sayarak gelir; data-say boşsa sayı yazının kendisinden okunur; SON karede yazı birebir eski haline döner (sessiz yanlış sayı olamaz); dokununca anında biter */ ortamUygula(); if (giris) ipucuBak(ui.oda);
}
export function odaAc(yeni, zorla) {
  if (yeni === ui.oda && !zorla) { window.scrollTo({ top: 0, behavior: az() ? 'auto' : 'smooth' }); return; }
  const r = document.documentElement; r.dataset.yon = SIRA.indexOf(yeni) >= SIRA.indexOf(ui.oda) ? 'ileri' : 'geri';
  const gec = yeni !== ui.oda ? E.gecOlc?.() : null; ui.oda = yeni; ui.secili = null; r.dataset.oda = yeni; if (yeni !== 'merkez') geriKur('oda');
  ciz(true); window.scrollTo(0, 0); if (gec) E.gecOynat(gec); if (yeni !== 'mac') tribun(0);
}
E.odaAc = odaAc; E.ciz = ciz; E.ust = ust; E.kararVar = kararVar;

/* telefonun geri hareketi: önce açık sayfa, sonra Merkez */
let geriYut = 0;
function geriKur(t) { if (!(history.state && history.state.dl)) history.pushState({ dl: t }, ''); }
E.geriKur = geriKur; E.geriSil = t => { if (history.state && history.state.dl === t) { geriYut++; history.back(); } };
window.addEventListener('popstate', () => {
  if (geriYut) { geriYut--; const ac = k => $(k).classList.contains('acik'); if (ui.oda !== 'merkez') geriKur('oda'); else if (ac('#karar')) geriKur('karar'); else if (ac('#sayfa')) geriKur('sayfa'); return; }
  if ($('#karar').classList.contains('acik')) { E.kararKapat(); if (ui.oda !== 'merkez') geriKur('oda'); return; }
  if ($('#sayfa').classList.contains('acik')) { sayfaKapat(true); if (ui.oda !== 'merkez') geriKur('oda'); return; }
  if (ui.oda !== 'merkez') odaAc('merkez');
});

/* ---------- eylemler ---------- */
EY.oda = k => { sayfaKapat(); odaAc(k); tik(); };
EY.kapat = () => sayfaKapat();
EY.ses = () => { const a = sesDegis(); ust(); bildir(a ? 'Ses açık' : 'Ses kapalı'); };
EY.takimkur = () => takimKurAc(false);
/* AYARLAR VE KÜNYE: ses, oyun ayarları ve kullanılan bütün fotoğrafların yazarı, lisansı, Commons sayfası */
EY.kunye = () => {
  const L = fotoListesi(), sa = sesAcik(), a = (u, x) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${x}</a>`;
  /* 22 Ara: maç sahnelerinin kareleri (gercek-s1/) ayrı listede; satırda hangi sahne için hazırlandığı ve kaynağa yapılan değişiklik de yazılır */
  const li = f => `<li><img src="${esc(f.yol)}" alt="" loading="lazy" decoding="async"><div><b>${esc(f.baslik)}</b><span>Yazar: ${esc(f.yazar)}</span><span>Lisans: ${a(f.lisansUrl, esc(f.lisans))}</span><span>Kaynak: ${a(f.kaynak, 'Wikimedia Commons')}</span>${f.yer.length ? `<small>Kullanıldığı yer: ${esc(f.yer.join(', '))}</small>` : ''}${f.sahne ? `<small>Hazırlandığı sahne: ${esc(f.sahne)}</small>` : ''}${f.degisiklik ? `<small>Değişiklik: ${esc(f.degisiklik)}</small>` : ''}</div></li>`, SL = L.filter(f => f.sahne);
  sayfaAc(`<button class="kapat" data-e="kapat" aria-label="Kapat">${IK.kapat}</button><div class="sy-bas"><h2>Ayarlar ve künye</h2></div><div class="sy-ic s1-kunye">
    <h3>Ayarlar</h3>
    <div class="s1-ayar"><span>Ses</span><span class="ikili" role="group" aria-label="Ses"><button data-e="kunyeses:1" aria-pressed="${sa}">Açık</button><button data-e="kunyeses:0" aria-pressed="${!sa}">Kapalı</button></span></div>
    <div class="gs-l"><button class="gs" data-e="akis"><span class="gi">${IK.saat}</span><span class="gm"><b>Oyun ayarları</b><small>Hafta akışı, hareket ve yazı boyu</small></span><i class="ok">${IK.sag}</i></button></div>
    <h3>Kariyer dosyası</h3>
    <div class="gs-l"><button class="gs" data-e="kariyerindir"><span class="gi">${IK.indir}</span><span class="gm"><b>Kariyeri dosyaya kaydet</b><small>Telefona ya da başka bilgisayara taşımak, yedek almak için</small></span><i class="ok">${IK.sag}</i></button><button class="gs" data-e="kariyeryukle"><span class="gi">${IK.yukle}</span><span class="gm"><b>Dosyadan kariyer yükle</b><small>Şimdiki kariyerin “Önceki” olarak saklanır</small></span><i class="ok">${IK.sag}</i></button></div>
    <h3>Fotoğraflar</h3>
    <ul class="s1-foto-l">${L.filter(f => !f.sahne).map(li).join('')}</ul>
    ${SL.length ? `<h3>Maç sahnelerinin fotoğrafları</h3><p class="dip">Bu kareler maç girişi, gol, imza ve kupa sahnelerinde kullanıldığında künyeleri sahnenin sol üst köşesinde yazılır.</p><ul class="s1-foto-l s1-foto-sahne">${SL.map(li).join('')}</ul>` : ''}
    <p class="dip">Fotoğraflar ekranda kırpılıp karartılarak gösterilir. CC BY ve CC BY-SA lisanslı karelerde yazar ve lisans yazılır; CC BY-SA kareler türetilmiş halleriyle aynı lisansla paylaşılır.</p>
    <h3>Notlar</h3>
    <p class="dip">Takım kimliği forma resmidir; kulüp logosu ya da arma kullanılmaz.</p>
    <p class="dip"><span class="s1-yak"><i aria-hidden="true">≈</i></span> işareti: o oyuncunun gücü ya da yaşı açık veride yok, oyunun tahminidir.</p>
    <p class="dip">Yazı tipleri: Big Shoulders ve Plus Jakarta Sans (SIL Open Font License); oyunla birlikte gelir, dışarıdan yüklenmez.</p></div>`, 's1-kunye-s');
};
EY.kunyeses = v => { if ((v === '1') !== sesAcik()) EY.ses(); EY.kunye(); };
EY.bastan = () => { sayfaKapat(); if (!document.querySelector('#giris')) girisAc(); EY.yenikariyer?.(); };   /* 16 Ara: "takımı baştan seçmek istedim" — var olan Yeni kariyer onayına götürür, kariyer saklanır */
let kilit = 0; /* çift dokunuş iki adım atlatmasın */
EY.devam = (_, b) => {
  const t = performance.now(); if (t < kilit) return; kilit = t + 650; b.classList.add('kilitli'); setTimeout(() => b.classList.remove('kilitli'), 650);
  titre(14); tik(620); sayfaKapat();
  const bk = bekleyenKarar(); if (bk) { const [ad, ...x] = bk.split(':'); if (ad === 'mesaj') E.mesajAc(x.join(':')); else EY[ad]?.(x.join(':')); return; }
  if (E.macSaatli() && ui.oda === 'mac') { if (S.asama === 'hazirlik') EY.macsaati(); else if (E.macGec()) E.gecAc(); else odaAc('merkez'); return; } if (E.macSaatli()) { odaAc('mac'); return; }
  if (S.asama === 'hazirlik') { if (ui.oda === 'mac' || akis() === 'sade') macaGec(); else odaAc('mac'); return; }
  if (S.asama === 'canli') { if (ui.oda === 'mac') sonucaAtla(); else odaAc('mac'); return; }
  if (S.asama === 'bitti') { sonrakiHafta(); return; }
  yeniSezon();
};
document.addEventListener('click', e => { const b = e.target.closest('[data-e]'); if (!b || b.disabled) return; const [ad, ...x] = b.dataset.e.split(':'); EY[ad]?.(x.join(':'), b, e); });
$('#perde').addEventListener('click', () => sayfaKapat());
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if ($('#karar').classList.contains('acik')) E.kararKapat(); else if ($('#sayfa').classList.contains('acik')) sayfaKapat(); else E.secimBirak?.(); } if ($('#sayfa.oyuncu.acik') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) E.oyuncuGec(e.key === 'ArrowRight' ? 1 : -1); });

/* sayfa hareketi: aşağı çek = kapat, yana kaydır = sonraki oyuncu */
let sr = null; const sy = $('#sayfa');
sy.addEventListener('pointerdown', e => { if (e.target.closest('button,input') || e.pointerType === 'mouse' && e.button) return; sr = { x: e.clientX, y: e.clientY, dx: 0, dy: 0, e: null, ust: sy.scrollTop <= 0 }; });
window.addEventListener('pointermove', e => { if (!sr) return; sr.dx = e.clientX - sr.x; sr.dy = e.clientY - sr.y; if (!sr.e && Math.hypot(sr.dx, sr.dy) > 10) sr.e = Math.abs(sr.dx) > Math.abs(sr.dy) ? 'x' : sr.ust && sr.dy > 0 ? 'y' : 'yok'; if (sr.e === 'y' && innerWidth < 1000) { sy.style.transition = 'none'; sy.style.transform = `translateY(${Math.max(0, sr.dy)}px)`; } }, { passive: true });
const birak = () => { if (!sr) return; const s = sr; sr = null; sy.style.transition = ''; if (s.e === 'y' && s.dy > 90 && innerWidth < 1000) { sayfaKapat(); return; } sy.style.transform = ''; if (s.e === 'x' && Math.abs(s.dx) > 64 && sy.classList.contains('oyuncu')) E.oyuncuGec(s.dx < 0 ? 1 : -1); };
window.addEventListener('pointerup', birak); window.addEventListener('pointercancel', birak);

/* derinlik: fare/parmak hareketinde mekân ve formalar farklı hızda kayar */
let pz = 0; window.addEventListener('pointermove', e => { if (az() || pz) return; pz = requestAnimationFrame(() => { pz = 0; const r = document.documentElement.style; r.setProperty('--px', ((e.clientX / innerWidth - .5) * 2).toFixed(3)); r.setProperty('--py', ((e.clientY / innerHeight - .5) * 2).toFixed(3)); }); }, { passive: true });

/* ---------- görünüm: kulüp renkleri ve oda fotoğrafları (Seçenek 1: koyu gece, sarı vurgu, kulüp rengi yalnız kimlikte) ---------- */
const hex = c => '#' + c.map(v => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('');
export function tema() {
  const [a, b] = K[S.biz].renk, v = parlak(S.biz), r = document.documentElement.style, c = isikRengi([a, b]), y = lum(v) > .3 ? '#0a0f12' : '#ffffff';
  r.setProperty('--k1', a); r.setProperty('--k2', b); r.setProperty('--vurgu', v); r.setProperty('--vurgu-yazi', y); r.setProperty('--s1-kulup', v); r.setProperty('--s1-kulup-yazi', y);
  r.setProperty('--led', hex(c)); r.setProperty('--ledk', hex(c.map((q, i) => q * .22 + [.012, .03, .045][i])));
}
$('#gok').innerHTML = Object.keys(YER_AD).map(o => `<div class="s1-ar" data-ar="${o}"></div>`).join('') + '<div class="s1-karart"></div><canvas id="yagis" hidden></canvas>';
E.tema = tema; E.ciz = () => { ciz(); ust(); };
new MutationObserver(() => fotoKur()).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
if ('ResizeObserver' in window && $('#oda')) new ResizeObserver(() => kunyeYer()).observe($('#oda'));
addEventListener('resize', kunyeYer);
/* 22 Ara akşam: gerçek logo geç yüklenince (yeni kariyer, yavaş disk) forma göğsündeki arma için oda yeniden çizilir; canlı maçta dokunulmaz (gorsel.js 'dl-arma') */
addEventListener('dl-arma', () => { if (S.asama !== 'canli') E.ciz(); });

/* ---------- motor kancaları ---------- */
Object.assign(UI, { odaAc, adim: y => E.macAdim(y), gol: (g, c) => E.golAni(g, c), bitti: () => { tribun(.12); ciz(ui.oda === 'mac'); window.scrollTo({ top: 0 }); }, hafta: () => { ui.ligH = null; odaAc('merkez', true); if (S.asama === 'sezonsonu') E.kupaToren?.(); }, kayitHatasi: e => bildir('Kayıt yapılamadı', `Bu cihazda yer kalmamış olabilir; oyunu kapatırsan son adım kaybolur. (${e.name || 'hata'})`, true) });

/* ---------- başlat ---------- */
const P = new URLSearchParams(location.search);
if (P.has('sifirla')) localStorage.removeItem(KAYIT);
setS(yukle() || yeniOyun());
if (!S.takim) { S.takim = { ad: 'Dünya XI', kisa: 'DXI', renk: ['#0B6E5B', '#F2C14E'] }; kaydet(); }
S.takim.forma ??= 9; for (const x of ['nakis', 'sekil', 'desen7', 'sembol', 'armaS', 'koyu', 'buyuk']) delete S.takim[x];   /* 21 Ara: eski arma alanları (nakış sistemi kökten kalktı) */ Object.assign(K[S.biz], S.takim, { renk: [...S.takim.renk] });

document.documentElement.dataset.oda = 'merkez';
const girisVar = !P.has('sinama') && girisGerek(P); ustKur(); rihtimKur(); tema(); ciz(true);
{ const a = $('#acilis'); if (a) { a.classList.add('git'); setTimeout(() => a.remove(), 400); } }
/* kadro ekranının formaları boş anlarda tek tek hazırlanır: ilk dokunuş beklemesin */
const bos = window.requestIdleCallback || (f => setTimeout(() => f({ timeRemaining: () => 20 }), 60));
E.isit = () => { const L = E.formaIsi(); const f = () => { if (!L.length) return; L.shift()(); bos(f); }; setTimeout(() => bos(f), 500); }; document.fonts?.ready.then(E.isit);
document.fonts?.ready.then(() => { rihtimGuncelle(); fotoSon = ''; fotoKur(); });
if (S.asama === 'canli' && S.canli && !S.canli.bitti) basla();
if (P.has('sinama')) setTimeout(sinama, 50);
else if (girisVar) girisAc(); else if (!S.takimKuruldu && !window.frameElement) setTimeout(() => takimKurAc(true), 700);
window.DL = { S: () => S, ui, K, OYUNCU, odaAc, E };
/* 22 Ara: telefon yayını kurulabilir uygulama (PWA). Servis işçisi YALNIZ yayında (yayin.js); yerelde PC uygulaması hep taze koddan açılır */
if (YAYIN && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(e => console.warn('servis işçisi kurulamadı:', e));
/* kaydırınca üst şerit dolu zemine döner: içerik yazının altına karışmaz */
addEventListener('scroll', () => document.documentElement.classList.toggle('kay', scrollY > 24), { passive: true });
