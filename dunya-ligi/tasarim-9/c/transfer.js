

import * as M from '../motor.js?v=115173675145253';
import { formaUrl, klMi, numara } from '../gorsel.js?v=115173675145253';
import { aramaAnahtari } from '../../js/arama.js?v=115173675145253';
import * as DK from './dunya-c.js?v=115173675145253';
import * as SA from '../../js/satilik.js?v=115173675145253';

const C = window.C, K = M.K, P = M.pazar, TAKIP = 'dl7-takip-v1';
const para = (v) => C.paraSayi(v), y1 = (v) => Math.round(v * 10) / 10, y2 = (v) => Math.round(v * 100) / 100;
const tr1 = (v) => v.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const KAYNAK = [['lig', 'Ligde'], ['dunya', 'Dünyada'], ['takip', 'Takip']];
const HATLAR = [['', 'Hepsi'], ['KL', 'Kaleci'], ['DEF', 'Defans'], ['OS', 'Orta saha'], ['HUC', 'Hücum']];
const BICIM = [['kulup', 'Kulüp kulüp'], ['hepsi', 'Bütün oyuncular']];
const SIRA = [['guc', 'Güçlü'], ['fiyat', 'Ucuz'], ['yas', 'Genç']];
let sz = { kaynak: 'lig', hat: '', q: '', sirala: 'guc', yeter: false, bicim: 'kulup', dulke: '', dkulup: '', sec: false, oto: null }, adet = 30, suzAcik = false, kutu = null, donus = null, kapanis = 0, m = null, gt = null;

 
const ligde = (p) => M.OYUNCU.has(p.id);
 
let KDS = null, KDP = null; const kdKume = (y) => new Set(y.split(' '));
const kdSoz = (id) => (!KDS ? '' : KDS.d.has(id) ? '<b>Doğrulandı</b> · iki kaynak aynı kulübü yazıyor' : KDS.k.has(id) ? 'Kayıtlı kulüp' : 'Kulübü doğrulanmadı · başka kulübe geçmiş olabilir');
const kdAc = () => KDP || (KDP = fetch('c/kulup-durum.json').then((r) => (r.ok ? r.json() : null)).then((j) => { if (!j) return; KDS = { d: kdKume(j.d), k: kdKume(j.k) }; for (const e of document.querySelectorAll('[data-kdurum]')) e.innerHTML = kdSoz(e.dataset.kdurum); }).catch(() => { KDP = null; }));
const kulup = (p) => (ligde(p) ? K[p.ki].ad : p.kulup && p.kulup !== 'Serbest' ? p.kulup : 'kulübü yok');
const guc = (p) => `${p.reytingTahmini ? '≈' : ''}${p.reyting}`, yas = (p) => `${p.yasTahmini ? '≈' : ''}${p.yas}`;
const mevki = (p) => C.MEVKI[p.mevki] || p.mevki;
const dil = (p) => (/^T(ü|u)rk/.test(p.ulke || '') || /[ığşİĞŞ]/.test(p.ad || '') ? 'tr' : 'en');  
const fiyat = (p) => (ligde(p) ? P.fiyat(p) : P.bedel(p));  
const kiOf = (t) => K.findIndex((k) => k.id === t.id);
const katki = (p, birak) => { const [a, b] = P.katki(p, birak ? [birak] : []); return { a: y1(a), b: y1(b), f: y1(y1(b) - y1(a)) }; };
const fark = (f) => (f > 0 ? `+${tr1(f)}` : f < 0 ? `−${tr1(-f)}` : '0');
const basHarf = (s) => { const t = String(s || ''); return t.charAt(0).toLocaleUpperCase('tr-TR') + t.slice(1); };
const kapaliYazi = (d) => basHarf(String(d.metin || '').replace('Transfer dönemi kapalı: ', ''));
const armaSol = (p) => (ligde(p) ? `<img class="t-arma" src="${C.arma(p.ki)}" alt="">` : `<span class="tr-mevki e13">${C.kacis(p.mevki)}</span>`);

 
const simgeSol = (p) => { const y = C.yuz(p, 'yuz-k'); return y ? `<span class="yuz-ar">${y}${ligde(p) ? `<img class="yuz-rozet" src="${C.arma(p.ki)}" alt="">` : ''}</span>` : armaSol(p); };

 
const takipOku = () => { try { const o = JSON.parse(localStorage.getItem(TAKIP)); return o && o.no === M.S.tohum && Array.isArray(o.L) ? o.L.filter((x) => x && x.id) : []; } catch (e) { return []; } };
const takipte = (id) => takipOku().some((x) => x.id === id);
const takipDegis = (p) => {
  const L = takipOku(), i = L.findIndex((x) => x.id === p.id); if (i >= 0) L.splice(i, 1); else L.unshift({ id: p.id, ad: p.ad });
  try { localStorage.setItem(TAKIP, JSON.stringify({ no: M.S.tohum, L })); } catch (e) { C.bildir('Takip listesi yazılamadı', 'Bu cihazda yer kalmamış olabilir.'); return; }
  C.bildir(i >= 0 ? 'Takipten çıkarıldı' : 'Takip listesine eklendi', C.soyad(p.ad));
};

 
 
const acilisSec = () => { if (sz.sec) return; const k = !P.donem().acik; if (sz.oto === k) return; sz.oto = k; sz.kaynak = k ? 'dunya' : 'lig'; sz.bicim = k || tel() ? 'hepsi' : 'kulup'; sz.yeter = k; sz.yDustu = false; };
let dunyaSoz = null;
const dunyaYukle = () => { if (!dunyaSoz) dunyaSoz = Promise.all([P.dunyaAc(), DK.tabloAc()]).then(() => listeYaz()).catch(() => { dunyaSoz = null; const l = document.getElementById('tr-liste'); if (l) l.innerHTML = '<p class="tr-bos">Dünya oyuncuları açılamadı. Bağlantıyı denetleyip yeniden dene.</p>' + (tel() ? '<button class="tr-ikincil" type="button" data-kaynak="dunya">Yeniden dene</button>' : ''); }); };
 
const ligAra = (q) => { const L = aramaAnahtari(q).split(/\s+/).filter(Boolean); return L.length ? (p) => { const s = aramaAnahtari(`${p.ad} ${K[p.ki] ? K[p.ki].ad : ''}`); return L.every((x) => s.includes(x)); } : null; };
const enCokKasa = () => (sz.yeter ? Math.max(P.kasa(), .001) : 0);
function veriAl() {
  if (sz.kaynak === 'takip') {
    const T = takipOku(), L = []; let bekle = false; for (const t of T) { const p = P.bul(t.id); if (p) L.push({ p, fiyat: ligde(p) && p.ki === M.S.biz ? null : fiyat(p) }); else if (!P.dunyaHazir()) bekle = true; }
    if (bekle) dunyaYukle(); const s = sz.hat ? L.filter((x) => M.HAT[x.p.mevki] === sz.hat) : L; return { satir: s, toplam: s.length, bos: T.length ? 'Bu mevkide takip ettiğin oyuncu yok.' : 'Takip listen boş. Bir oyuncunun kartındaki yıldıza bas; oyuncu burada güncel bedeliyle görünür.', bekle };
  }
  if (sz.kaynak === 'dunya') {
    if (!P.dunyaHazir() || !DK.hazir()) { dunyaYukle(); return { yukleniyor: true }; }
    if (!sz.q.trim() && sz.bicim === 'kulup') {
      const f = (p) => (ligde(p) && p.ki === M.S.biz ? null : fiyat(p)), kasa = enCokKasa(), sira = { guc: (a, b) => b.reyting - a.reyting || a.yas - b.yas, yas: (a, b) => a.yas - b.yas || b.reyting - a.reyting, fiyat: (a, b) => (f(a) ?? 1e9) - (f(b) ?? 1e9) || b.reyting - a.reyting }[sz.sirala];
      const g = sz.dkulup ? DK.kadro(sz.dkulup, { satir: (p, k) => satir({ p, fiyat: f(p) }, '', k), suz: (p) => (!sz.hat || M.HAT[p.mevki] === sz.hat) && (!kasa || (f(p) ?? 1e9) <= kasa), sirala: (a, b) => sira(a, b) || (a.id < b.id ? -1 : 1), adet }) : sz.dulke ? DK.kulupler(sz.dulke) : null;
      return { gez: g || DK.ulkeler(adet) };
    }
    const r = P.liste({ q: sz.q, kaynak: 'dunya', hat: sz.hat, enCok: enCokKasa(), sirala: sz.sirala }, adet); return { satir: r.satir, toplam: r.toplam, once: sz.q.trim() ? DK.aramaKart(sz.q) : '' };
  }
  const ara = ligAra(sz.q), r = P.liste({ kaynak: 'lig', hat: sz.hat, enCok: enCokKasa(), sirala: sz.sirala }, 1e9), L = ara ? r.satir.filter((x) => ara(x.p)) : r.satir;
  return { satir: C.uzunListe ? L : L.slice(0, adet), toplam: L.length, uzun: !!C.uzunListe && L.length > 60 };
}
 
const satir = (x, ek, k) => (tel() ? satirTel(x, ek, k) : satirPc(x, ek, k));
const satirPc = (x, ek, k) => `<button class="satir oyuncu dokunur tr-s" type="button" data-oy="${C.kacis(x.p.id)}">${simgeSol(x.p)}<span class="satir-orta"><span class="satir-ad">${C.kacis(x.p.ad)}</span><span class="satir-alt e13">${C.kacis(mevki(x.p))} · ${k ? (ligde(x.p) ? `bu kariyerde ${C.kacis(kulup(x.p))} · ` : '') : `${C.kacis(kulup(x.p))} · `}${yas(x.p)} yaş${M.kurguMu && M.kurguMu(x.p) ? ' · kurgu oyuncu' : ''}</span></span>
    <span class="guc"><b${ek ? ' class="iyi-yazi"' : ''}>${ek || guc(x.p)}</b><small>${x.fiyat == null ? 'kadronda' : para(x.fiyat)}</small></span></button>`;

 
const tel = () => !GENIS.matches, dar = () => darMi; let darMi = false;  
const darBak = () => { darMi = innerWidth / ({ 2: 1.07, 3: 1.14 }[document.documentElement.dataset.yazi] || 1) < 350; };  
let kararAcik = false, onL = null, sonKay = 0;
const SUZ = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/></svg>';


let kImza = '', kDolu = false; const kBellek = new Map(), kGiden = new Map(), kBekle = new Map(); let kSaat = 0;
const kTaze = () => { const s = P.sinir(), z = `${M.S.tohum}|${haftaNo()}${M.S.takt.diz}|${K[M.S.biz].kadro.map((q) => `${q.id}:${q.reyting}`).join()}|${M.bizXI().map((x) => (x.p ? x.p.id : '')).join()}`; kDolu = s.simdi >= s.toplam; if (z !== kImza) { kImza = z; kBellek.clear(); kGiden.clear(); } };
const kGidenBul = (p) => { if (!kDolu) return null; if (!kGiden.has(p.mevki)) kGiden.set(p.mevki, P.oneri(p)); return kGiden.get(p.mevki); };
const kYaz = (f, id) => `<span class="tt-kt${f > 0 ? ' arti' : ''}"${id ? ` data-kt="${C.kacis(id)}"` : ''}>${f == null ? 'katkı' : `${fark(f)} katkı`}</span>`;  
function kDoldur() {
  if (kSaat) return;
  kSaat = setTimeout(() => {
    kSaat = 0; const L = document.querySelectorAll('#c-ana [data-kt]'); if (!L.length) { kBekle.clear(); return; } if (performance.now() - sonKay < 160) { kSaat = setTimeout(() => { kSaat = 0; kDoldur(); }, 170); return; }
    kTaze(); const t0 = performance.now(), Y = []; for (const e of L) { const id = e.dataset.kt, p = kBekle.get(id); if (!p) { Y.push([e, null]); continue; } if (!kBellek.has(id)) { if (performance.now() - t0 > 6) break; kBellek.set(id, katki(p, kGidenBul(p)).f); } Y.push([e, kBellek.get(id)]); }
    for (const [e, f] of Y) { e.removeAttribute('data-kt'); if (f != null) { e.textContent = `${fark(f)} katkı`; if (f > 0) e.classList.add('arti'); } } if (Y.length < L.length) kDoldur();
  }, 16);
}
const kisaAd = (p) => { const a = p.ad.trim(), so = C.soyad(a); return a.length > (dar() ? 12 : 16) && a.endsWith(so) && a.length > so.length + 2 ? (dar() && so.length > 11 ? so : `${a.charAt(0)}. ${so}`) : a; };
function satirTel(x, ek, k) {
  const p = x.p, ben = ligde(p) && p.ki === M.S.biz, sol = simgeSol(p), kod = /tr-mevki/.test(sol), kl = k && !ligde(p) ? '' : `${k ? 'bu kariyerde ' : ''}${kulup(p)}`; let kt = '';
  if (!ben) { if (ek != null) kt = kYaz(ek); else if (kBellek.has(p.id)) kt = kYaz(kBellek.get(p.id)); else { kBekle.set(p.id, p); kDoldur(); kt = kYaz(null, p.id); } }
  return `<button class="satir oyuncu dokunur tr-s tt-s" type="button" data-oy="${C.kacis(p.id)}">${sol}<span class="satir-orta"><span class="satir-ad">${C.kacis(kisaAd(p))}</span><span class="satir-alt">${kod ? '' : `${C.kacis(p.mevki)} · `}${kl ? (dar() ? (document.documentElement.dataset.yazi === '3' ? `${yas(p)} yaş` : `${yas(p)} · ${C.kacis(kl)}`) : `${C.kacis(kl)}, ${yas(p)}`) : `${yas(p)} yaş`}${M.kurguMu && M.kurguMu(p) ? ' · kurgu' : ''}</span></span><span class="tt-bedel">${x.fiyat == null ? 'kadronda' : para(x.fiyat)}${kt}</span><b class="tt-guc">${guc(p)}</b></button>`;
}
 
function basTel(d, s) {
  darBak();
  const n = d.acik && M.S.asama !== 'canli' ? SA.liste(ligi()).length : 0, h = d.sonraki - d.h, kasa = `<b>${para(P.kasa())}</b><span>kasa${C.kulupOdasi ? C.simge.asagi : ''}</span>`;
  const don = d.acik ? ['Dönem açık', !d.tur ? 'her hafta' : d.son == null ? 'sezon arası' : d.son + 1 - d.h === 1 ? 'son hafta' : `${d.son + 1 - d.h} hafta kaldı`] : ['Dönem kapalı', d.sonrakiTur === 'ara' ? (h === 1 ? 'gelecek hafta açılır' : `${h} hafta sonra açılır`) : 'sezon bitince açılır'];
  const kisa = d.acik && (n || para(P.kasa()).length > (dar() ? 9 : 12));  
  document.getElementById('tr-bas').innerHTML = `<h1 class="gizli-bas">Transfer</h1><div class="tt-ozet">${C.kulupOdasi ? `<button type="button" data-sat="kasa" aria-label="Kasa ${para(P.kasa())}, dökümünü aç">${kasa}</button>` : `<span>${kasa}</span>`}<span><b>${s.simdi}/${s.toplam}</b><span>kadro</span></span><span class="tt-don${d.acik ? ' acik' : ''}"><b>${kisa ? basHarf(don[0].slice(6)) : don[0]}</b><span>${kisa || dar() ? don[1].replace(/ (kaldı|açılır)$/, '') : don[1]}</span></span>${d.acik && M.S.asama !== 'canli' ? `<button class="tt-sat" type="button" data-sat="liste" aria-label="${n ? `Satışta ${n} oyuncu` : 'Oyuncu sat'}">Sat${n ? `<i>${n}</i>` : ''}</button>` : ''}</div>`;
}
const suzL = () => [sz.hat && [ 'hat', HATLAR.find((x) => x[0] === sz.hat)[1]], sz.kaynak !== 'takip' && sz.q.trim() && ['q', `“${sz.q.trim()}”`], sz.kaynak !== 'takip' && sz.sirala !== 'guc' && ['sirala', `Önce ${sz.sirala === 'fiyat' ? 'ucuz' : 'genç'}`], sz.kaynak === 'dunya' && sz.bicim === 'kulup' && ['bicim', 'Kulüp kulüp']].filter(Boolean);
function ustTel() {
  const L = suzL(); document.getElementById('tr-ust').innerHTML = `<div class="tt-ust"><div class="tt-sec" role="group" aria-label="Nereden">${dugmeler(KAYNAK, sz.kaynak, 'kaynak')}</div><button class="tt-suz" id="tr-suz" type="button" aria-haspopup="dialog" aria-label="Süzgeç${L.length ? `, ${L.length} seçim açık` : ''}">${SUZ}<span>Süzgeç</span></button></div>${L.length ? `<div class="tt-cipler">${L.map(([k, a]) => `<button type="button" data-sil="${k}" aria-label="${C.kacis(a)} seçimini kaldır"><span>${C.kacis(a)}</span>${C.simge.kapat}</button>`).join('')}</div>` : ''}`;
}
function suzTel(o) {
  if (o.dataset.yeter !== undefined) { sz.yeter = o.dataset.yeter === '1'; sz.yElle = true; sz.yDustu = false; } const s = o.dataset.sil; if (s === undefined) return;
  if (s === 'hat' || s === 'hepsi') sz.hat = ''; if (s === 'q' || s === 'hepsi') sz.q = ''; if (s === 'sirala') sz.sirala = 'guc'; if (s === 'bicim' || s === 'hepsi') { sz.bicim = 'hepsi'; sz.dulke = sz.dkulup = ''; }
}
function suzPanel() {
  const tk = sz.kaynak === 'takip', dn = sz.kaynak === 'dunya', grup = (ad, ic, n) => `<div class="tt-grup"><p class="etiket">${ad}</p><div class="tt-sec tt-${n}" role="group" aria-label="${ad}">${ic}</div></div>`;
  sayfa(`<div class="k-kart-bas"><span class="satir-orta"><span class="k-kart-ad">Süzgeç</span></span><button class="geri k-kapat" type="button" data-kapat aria-label="Kapat">${C.simge.kapat}</button></div>
    ${tk ? '' : `<form class="tr-ara tt-ara" action="#"><input id="tr-q" type="search" enterkeyhint="search" autocomplete="off" spellcheck="false" placeholder="${dn ? 'Oyuncu, kulüp ya da ülke' : 'Oyuncu ya da kulüp'}" aria-label="Oyuncu ya da kulüp ara" value="${C.kacis(sz.q)}"><button type="submit">Ara</button></form>`}
    ${dn && sz.bicim === 'kulup' && !sz.dkulup && !sz.q.trim() ? '' : grup('Mevki', dugmeler(HATLAR, sz.hat, 'hat'), 5)}
    ${tk ? '' : grup('Sırala', dugmeler([['guc', 'Güçlü'], ['fiyat', 'Ucuz'], ['yas', 'Genç']], sz.sirala, 'sirala'), 3) + grup('Bedeli', dugmeler([['0', 'Hepsi'], ['1', 'Kasamın yettiği']], sz.yeter ? '1' : '0', 'yeter'), 2)}
    ${dn ? grup('Görünüm', dugmeler([['hepsi', 'Bütün oyuncular'], ['kulup', 'Kulüp kulüp']], sz.bicim, 'bicim'), 2) : ''}`, 'Süzgeç', 'tt-panel', true);
}
 
const notSoz = () => { const d = P.donem(), s = P.sinir(), dolu = s.simdi >= s.toplam; if (M.S.asama === 'canli') return 'Maç sürüyor. Transfer maç bitince yapılır.'; if (sz.yDustu && !sz.yeter && sz.kaynak === 'dunya') return 'Kasan kimseye yetmiyor, herkesi görüyorsun.';
  if (!d.acik) return sz.kaynak === 'lig' ? 'Ligden alım kapalı, beğendiğini takibe al.' : dolu ? 'Lig dışından alınır, yerine biri gider.' : 'Şimdi yalnız lig dışından alınır.'; const z = C.zayifHat && C.zayifHat(); if (z && sz.kaynak === 'lig' && onL && onL[0] && M.HAT[onL[0].p.mevki] === z.hat && !sz.hat && !sz.q.trim()) return `İlk öneri en zayıf yerine: ${z.ad}${dolu ? '. Kadron dolu, gelenin yerine biri gider' : ''}.`; return dolu ? 'Kadron dolu: gelenin yerine biri gider.' : ''; };
const notYaz = () => { const e = document.getElementById('tr-oneri'); if (!e) return; const s = notSoz(); let p = e.querySelector('.tt-not'); if (!s) { if (p) p.remove(); return; } if (!p) { p = document.createElement('p'); p.className = 'tt-not'; e.prepend(p); } if (p.textContent !== s) p.textContent = s; };
function oneriTel(el, d, bekle) {
  const goster = d.acik && sz.kaynak === 'lig' && !sz.hat && !sz.q.trim() && sz.sirala === 'guc'; let ic = '';
  if (goster) {
    if (!bekle && !onL) onL = oneriBul(); const bas_ = '<div class="bolum-bas"><span class="etiket">Paranın yettiği en iyiler</span><span class="etiket">istenen · güç</span></div>';
    ic = !onL ? `${bas_}<div class="tr-iskelet" role="status" aria-label="Yardımcın kadroyu inceliyor">${'<i></i>'.repeat(3)}</div>` : onL.length ? `${bas_}<div class="cizgili">${onL.map((x) => satirTel({ p: x.p, fiyat: Math.max(0, x.talep) }, x.k.f)).join('')}</div>` : '<p class="tr-bos">Bugün alıp ilk 11’ini güçlendirebileceğin oyuncu ligde yok.</p>';
  }
  el.innerHTML = ic; notYaz();
}
function bosTel() {
  const b = (ad, oz) => `<button class="tr-ikincil" type="button" ${oz}>${ad}</button>`, k = (s, d) => `<div class="tt-bos"><p>${s}</p>${d}</div>`;
  if (sz.kaynak === 'takip') return sz.hat && takipOku().length ? k('Bu mevkide takip ettiğin oyuncu yok.', b('Bütün mevkileri göster', 'data-sil="hat"')) : k('Takip listen boş. Bir oyuncunun kartındaki yıldıza bas, burada güncel bedeliyle dursun.', b('Oyunculara bak', `data-kaynak="${P.donem().acik ? 'lig' : 'dunya'}"`));
  if (sz.q.trim()) return k(`“${C.kacis(sz.q.trim())}” ile eşleşen oyuncu yok.`, b('Aramayı temizle', 'data-sil="hepsi"'));
  return sz.yeter ? k('Kasan bu oyunculardan hiçbirine yetmiyor.', b('Hepsini göster', 'data-yeter="0"')) : k('Bu süzgece uyan oyuncu yok.', b('Süzgeci temizle', 'data-sil="hepsi"'));
}
 
const ucTel = (p, ist, f) => `<div class="k-kart-guc tt-uc"><span><b>${guc(p)}</b><span class="e13 ince">güç</span></span><span><b>${para(ist ?? fiyat(p))}</b><span class="e13 ince">${ist != null ? 'istedikleri' : ligde(p) ? 'bugünkü bedeli' : 'alış bedeli'}</span></span><span><b class="${f > 0 ? 'iyi-yazi' : ''}">${fark(f)}</b><span class="e13 ince">ilk 11’e katkısı</span></span></div>`;
 
function karsiTel(p, L, giden) {
  const X = M.bizXI().filter((s) => s.p && s.p.id !== p.id).map((s) => s.p), A = X.filter((q) => q.mevki === p.mevki), q = (A.length ? A : X.filter((r) => M.HAT[r.mevki] === M.HAT[p.mevki])).sort((a, b) => a.reyting - b.reyting)[0], g = giden && M.OYUNCU.get(giden);
  const sira = (r, yeni) => `<li class="${yeni ? 'yeni' : ''}"><span>${C.kacis(C.soyad(r.ad))}</span><i aria-hidden="true"><em style="transform:scaleX(${(Math.max(0, Math.min(99, r.reyting)) / 99).toFixed(3)})"></em></i><b>${guc(r)}</b></li>`, bas_ = L.filter((r) => !q || r.id !== q.id).slice(0, 3);
  return `<div class="tr-ayni tt-kars"><p class="etiket">${q ? (A.length ? 'İlk 11’indeki karşılığı' : `İlk 11’inde ${C.kacis(C.kucuk(mevki(p)))} yok, aynı bölge`) : 'İlk 11’inde bu bölge boş'}</p><ol>${q ? sira(q) : ''}${sira(p, 1)}</ol>${bas_.length ? `<p class="tt-ek">Kadrondaki öbürleri: ${bas_.map((r) => `${C.kacis(C.soyad(r.ad))} ${guc(r)}`).join(', ')}</p>` : ''}${g ? `<p class="tt-ek">Kadron dolu: gelirse <b>${C.kacis(C.soyad(g.ad))}</b> (${guc(g)}) gider. Görüşürken değiştirebilirsin.</p>` : ''}</div>`;
}
 
function yerlestir() { const u = document.getElementById('tr-ust'), o = document.getElementById('tr-oneri'), l = document.getElementById('tr-liste'); if (!u || !o || !l) return; if (tel()) { if (u.nextElementSibling !== o) o.before(u); } else if (u.nextElementSibling !== l) l.before(u); }




const gorusuldu = new Set(), haftaNo = () => `${M.S.sezonNo}|${M.S.hafta}|`;  
export function oneriBul() {
  const kasa = P.kasa(), dolu = P.sinir().simdi >= P.sinir().toplam, say = {}, L = [], bk = P.bekleyen(), anlasilan = bk && bk.t.istenen[0] ? bk.t.istenen[0].id : null;
  for (const x of P.liste({ kaynak: 'lig', enCok: Math.max(kasa, .001), sirala: 'guc' }, 1e9).satir) {
    if ((say[x.p.mevki] || 0) >= 3 || x.p.id === anlasilan || gorusuldu.has(haftaNo() + x.p.id)) continue; const birak = dolu ? P.oneri(x.p) : null, t = { oyuncuId: x.p.id, verilenId: birak ? [birak] : [], nakit: 0 }, r = P.ilkIstek(t);
    if (!r.tamam || r.talep > kasa || P.denetle({ ...t, nakit: Math.max(0, Math.ceil(r.talep * 100) / 100) }).length) continue;
    const il = P.ilgi(x.p.id).kademe, zor = il === 'isteksiz' ? 1 : 0, y = x.p.mevki + (zor ? '?' : ''); if (il === 'reddediyor' || (zor && say[y])) continue; say[y] = (say[y] || 0) + 1; L.push({ ...x, birak, talep: r.talep, zor });
  }
  for (const x of L) x.k = katki(x.p, x.birak);
  L.sort((a, b) => a.zor - b.zor || b.k.f - a.k.f || a.talep - b.talep || (a.p.id < b.p.id ? -1 : 1));
  const zy = C.zayifHat && C.zayifHat(); if (zy) { const i = L.findIndex((x) => x.k.f > 0 && M.HAT[x.p.mevki] === zy.hat); if (i > 0) L.unshift(L.splice(i, 1)[0]); }  
  const S = [], var_ = new Set(); for (const x of L) if (S.length < 3 && x.k.f > 0 && !var_.has(x.p.mevki)) { S.push(x); var_.add(x.p.mevki); }
  const on = (x) => (zy && M.HAT[x.p.mevki] === zy.hat ? 1 : 0); return S.sort((a, b) => on(b) - on(a) || b.k.f - a.k.f || a.talep - b.talep);
}
function oneriYaz() {
  const el = document.getElementById('tr-oneri'); if (!el) return; const d = P.donem(); if (tel()) { oneriTel(el, d); return; }
  if (!d.acik) { el.innerHTML = `<p class="yardimci"><span class="etiket">Yardımcı</span><span>${C.kacis(kapaliYazi(d))} Şimdi yalnız lig dışındaki oyuncular alınır.${P.sinir().simdi >= P.sinir().toplam ? ' Kadron dolu: alacağın oyuncunun yerine birini göndermen gerekir.' : ''}</span></p>${sz.kaynak === 'dunya' ? '' : '<button class="tr-ikincil" type="button" id="tr-dunya">Lig dışındaki oyunculara bak</button>'}`; const b = document.getElementById('tr-dunya'); if (b) b.addEventListener('click', () => { sz.kaynak = 'dunya'; sz.bicim = 'hepsi'; sz.yeter = true; adet = 30; ustYaz(); listeYaz(); oneriYaz(); document.getElementById('tr-piyasa').scrollIntoView({ block: 'start', behavior: 'smooth' }); });
     
    if (sz.kaynak !== 'lig') return; const Y = [], hat = new Set(); for (const x of P.liste({ kaynak: 'lig', sirala: 'guc' }, 1e9).satir) { const h = C.HAT[x.p.mevki]; if (h === C.HAT.KL || hat.has(h)) continue; hat.add(h); Y.push(x); if (Y.length === 3) break; }
    if (Y.length === 3) el.insertAdjacentHTML('beforeend', `<div class="bolum-bas vit-bas"><span class="etiket">Her hattın en güçlüsü</span><span class="etiket">güç · bedeli</span></div>${C.vitrin(Y.map((x) => ({ p: x.p, ki: x.p.ki, ust: { yazi: guc(x.p), dugme: true }, alt: para(x.fiyat) })))}`);
    return; }
  const L = oneriBul(), zy = C.zayifHat && C.zayifHat(), zi = zy && L[0] && M.HAT[L[0].p.mevki] === zy.hat ? `<p class="e13 ince">İlk öneri en zayıf yerine: ${zy.ad}.</p>` : '';
  el.innerHTML = `<div class="bolum-bas"><span class="etiket">Paranın yettiği en iyiler</span><span class="etiket">ilk 11’e katkısı · istenen</span></div>${zi}${L.length ? `<div class="cizgili">${L.map((x) => satir({ p: x.p, fiyat: Math.max(0, x.talep) }, fark(x.k.f))).join('')}</div>` : `<p class="yardimci"><span class="etiket">Yardımcı</span><span>Kasandaki ${para(P.kasa())} ile bugün alabileceğin, ilk 11’ini güçlendirecek oyuncu ligde yok.</span></p>`}`;
}

 
function basYaz() {
  const d = P.donem(), s = P.sinir(), g = M.S.asama === 'canli' ? [] : P.gelen.liste(), b = P.bekleyen(), kalan = d.acik && d.tur ? (d.son == null ? 'sezon arası' : d.son + 1 - d.h === 1 ? 'son hafta' : `${d.son + 1 - d.h} hafta kaldı`) : '';
  if (tel()) basTel(d, s); else { document.getElementById('tr-bas').innerHTML = `<div class="bolum-bas"><span class="etiket">${d.acik ? (d.tur ? `${d.tur === 'yaz' ? 'Yaz' : 'Ara'} transfer dönemi açık · ${kalan}` : 'Transfer açık') : 'Transfer dönemi kapalı'}</span></div>
    <p class="kadro-ozet"><span><b class="sayi-k">${para(P.kasa())}</b><span class="e13 ince">kasa</span></span><span><b class="sayi-k">${s.simdi}/${s.toplam}</b><span class="e13 ince">kadro</span></span>${g.length ? `<span><b class="sayi-k uyari-yazi">${g.length}</b><span class="e13 ince">gelen teklif</span></span>` : ''}</p>`;  
  document.getElementById('tr-bas').insertAdjacentHTML('beforeend', `<div class="tr-yan">${d.acik && M.S.asama !== 'canli' ? `<button class="tr-ikincil" type="button" data-sat="liste">${SA.liste(ligi()).length ? `Satışta ${SA.liste(ligi()).length} oyuncu` : 'Oyuncu sat'}</button>` : ''}${C.kulupOdasi ? '<button class="tr-ikincil" type="button" data-sat="kasa">Kasa dökümü</button>' : ''}</div>`); }
  const L = [];
  if (b && b.t.istenen[0]) { const p = b.t.istenen[0]; L.push(`<button class="satir dokunur tr-karar" type="button" data-masa="${C.kacis(p.id)}">${simgeSol(p)}<span class="satir-orta"><span class="satir-ad">${C.kacis(C.soyad(p.ad))} ${b.adim === 'oyuncu' ? 'ikna bekliyor' : 'imza bekliyor'}</span><span class="satir-alt e13">${C.kacis(kulup(p))} ile anlaştın · bu hafta sonuna kadar</span></span><span class="ok-k">${C.simge.ileri}</span></button>`); }
  for (const x of g) L.push(`<button class="satir dokunur tr-karar" type="button" data-gelen="${x.no}"><img class="t-arma" src="${C.arma(kiOf(x.al))}" alt=""><span class="satir-orta"><span class="satir-ad">${C.kacis(C.soyad(x.Y.ad))} için ${para(x.nakit)}</span><span class="satir-alt e13">${C.kacis(x.al.ad)}${x.X ? ` · üstüne ${C.kacis(C.soyad(x.X.ad))}` : ''} · ${x.kalan > 1 ? `${x.kalan} hafta geçerli` : 'bu hafta son'}</span></span><span class="ok-k">${C.simge.ileri}</span></button>`);
  const el = document.getElementById('tr-karar'), cok = tel() && !kararAcik && L.length > 2 ? L.length - 2 : 0; el.hidden = !L.length; if (tel()) { el.innerHTML = L.slice(0, cok ? 2 : L.length).join('') + (cok ? `<button class="tt-daha" type="button" data-kararlar>${cok} karar daha</button>` : ''); return; } el.innerHTML = L.length ? `<div class="bolum-bas"><span class="etiket">Senin kararın</span></div><div class="cizgili">${L.join('')}</div>` : '';
}
const dugmeler = (L, v, ad) => L.map(([k, a]) => `<button type="button" data-${ad}="${k}" aria-pressed="${v === k}">${a}</button>`).join('');
function ustYaz() {
  if (tel()) { ustTel(); return; }
  document.getElementById('tr-ust').innerHTML = `<div class="dilim" role="group" aria-label="Nereden">${dugmeler(KAYNAK, sz.kaynak, 'kaynak')}</div>
    ${sz.kaynak === 'dunya' ? `<div class="tr-hat dk-bicim" role="group" aria-label="Nasıl">${dugmeler(BICIM, sz.bicim, 'bicim')}</div>` : ''}<div class="tr-hat"${sz.kaynak === 'dunya' && sz.bicim === 'kulup' && !sz.dkulup && !sz.q.trim() ? ' hidden' : ''} role="group" aria-label="Mevki">${dugmeler(HATLAR, sz.hat, 'hat')}</div>
    <div class="tr-ara"${sz.kaynak === 'takip' ? ' hidden' : ''}><input id="tr-q" type="search" enterkeyhint="search" autocomplete="off" spellcheck="false" placeholder="${sz.kaynak === 'dunya' ? 'Oyuncu, kulüp ya da ülke ara' : 'Oyuncu ya da kulüp ara'}" aria-label="Oyuncu ya da kulüp ara" value="${C.kacis(sz.q)}"><button type="button" id="tr-suz" aria-expanded="${suzAcik}" aria-controls="tr-suzgec">Sırala</button></div>
    <div class="tr-suzgec" id="tr-suzgec"${suzAcik && sz.kaynak !== 'takip' ? '' : ' hidden'}><div class="dilim" role="group" aria-label="Sıralama">${dugmeler(SIRA, sz.sirala, 'sirala')}</div><button class="tr-yeter" type="button" role="switch" aria-checked="${sz.yeter}" id="tr-yeter"><span>Yalnız kasamın yettiği</span><i aria-hidden="true"></i></button></div>`;
}
export function listeYaz() {
  const el = document.getElementById('tr-liste'); if (!el) return; const kasa_ = P.kasa(); if (sz.yDustu && !sz.yElle && sz.yKasa !== kasa_) { sz.yeter = !P.donem().acik; sz.yDustu = false; ustYaz(); }   let v = veriAl(); const say = document.getElementById('tr-say');
   
  if (sz.yeter && sz.kaynak !== 'takip' && !sz.yElle && !sz.hat && !sz.q.trim() && !v.yukleniyor && !v.gez && !v.bekle && !v.toplam) { sz.yeter = false; sz.yDustu = true; sz.yKasa = kasa_; ustYaz(); v = veriAl(); }
  if (v.yukleniyor) { say.textContent = 'Dünya oyuncuları'; el.innerHTML = '<p class="tr-bos" role="status">Dünyadaki oyuncular hazırlanıyor.</p><div class="tr-iskelet" aria-hidden="true">' + '<i></i>'.repeat(8) + '</div>'; return; }
  const sag = document.getElementById('tr-sag'); if (sag) sag.textContent = v.gez ? (tel() && /bedel/.test(v.gez.sag) ? 'güç' : v.gez.sag) : tel() ? 'güç' : 'güç · bedeli'; el.classList.toggle('dk-gez', !!v.gez);
  if (tel()) notYaz();
  if (v.gez) { say.textContent = v.gez.say; el.innerHTML = v.gez.html; isaret(); return; }
  say.textContent = tel() ? `${sz.kaynak === 'takip' ? 'Takipte ' : sz.yeter ? 'Kasana uyan ' : ''}${v.toplam.toLocaleString('tr-TR')} oyuncu` : `${sz.kaynak === 'takip' ? 'Takip' : sz.yeter ? 'Kasana uyan' : 'Piyasa'} · ${v.toplam.toLocaleString('tr-TR')} oyuncu`;
  el.innerHTML = (v.once || '') + (sz.yDustu && !sz.yeter && sz.kaynak === 'dunya' && v.satir.length && !tel() ? '<p class="tr-bos">Kasan şu an hiçbir oyuncuya yetmiyor, bu yüzden bütün oyuncuları görüyorsun.</p>' : '') + (v.satir.length ? `<div class="cizgili">${v.uzun ? '' : v.satir.map((x) => satir(x)).join('')}</div>${v.toplam > v.satir.length ? '<button class="tr-ikincil" type="button" id="tr-daha">Daha fazla göster</button>' : ''}${v.bekle ? '<p class="tr-bos" role="status">Lig dışındakiler yükleniyor.</p>' : ''}`
    : tel() && !v.bekle ? bosTel() : `<p class="tr-bos">${v.bekle ? 'Takip listen yükleniyor.' : C.kacis(v.bos || (sz.yeter ? 'Kasan bu oyunculardan hiçbirine yetmiyor. Hepsini görmek için Sırala’ya basıp “Yalnız kasamın yettiği” seçeneğini kapat.' : 'Bu süzgece uyan oyuncu yok. Bir süzgeci kaldırmayı dene.'))}</p>`); if (v.uzun) C.uzunListe(el.querySelector('.cizgili'), v.satir, (x) => (x.p.id === bakilan ? satir(x).replace('data-oy=', 'data-bakilan data-oy=') : satir(x)), { ad: 'transfer' }); isaret(); if (v.satir.length && document.getElementById('tr-profil')?.hidden) profilTaze();  
}
const isaret = () => document.querySelectorAll('#c-ana [data-oy]').forEach((b) => b.toggleAttribute('data-bakilan', b.dataset.oy === bakilan));
const hepsiYaz = () => { DK.bayat(); onL = null; if (tel()) kTaze(); if (!document.getElementById('tr-bas')) return; basYaz(); ustYaz(); listeYaz(); oneriYaz(); profilTaze(); C.anaGuncelle(C.motorVeri()); };

 
const kapat = () => { if (!kutu) return; kutu.classList.remove('acik'); clearTimeout(kapanis); const k = kutu; kapanis = setTimeout(() => { if (!k.classList.contains('acik')) k.innerHTML = ''; }, 280); m = gt = null; if (donus && donus.isConnected) donus.focus({ preventScroll: true }); };
function sayfa(html, etiket, sinif, basa) {
  if (!kutu || !kutu.isConnected) { kutu = document.createElement('div'); kutu.className = 'k-kart-kutu'; document.body.appendChild(kutu); kutu.addEventListener('click', tikla); kutu.addEventListener('input', kaydir); kutu.addEventListener('submit', (e) => { e.preventDefault(); kapat(); scrollTo({ top: 0, behavior: 'instant' }); }); }
  clearTimeout(kapanis); const eski = kutu.querySelector('.k-kart'), y = eski && !basa ? eski.scrollTop : 0;
  kutu.innerHTML = `<div class="k-perde" data-kapat></div><div class="k-kart tr-kart ${sinif || ''}" role="dialog" aria-modal="true" aria-label="${C.kacis(etiket)}">${html}</div>`;
  const yeni = kutu.querySelector('.k-kart'); if (kutu.classList.contains('acik')) { yeni.style.transition = 'none'; yeni.scrollTop = y; } else { kutu.getBoundingClientRect(); kutu.classList.add('acik'); }
  const k = kutu.querySelector('.k-kapat'); if (k) k.focus({ preventScroll: true });
}
const bas = (p, alt, ek = '') => `<div class="k-kart-bas">${simgeSol(p)}<span class="satir-orta"><span class="k-kart-ad">${C.kacis(p.ad)}</span><span class="e13 ince">${alt}</span></span>${ek}<button class="geri k-kapat" type="button" data-kapat aria-label="Kapat">${C.simge.kapat}</button></div>`;
const ana = (ad, alt, is, kapali) => `<button class="ana" type="button" data-is="${is}"${kapali ? ' disabled' : ''}><span class="ana-yazi"><span class="ana-ad">${C.kacis(ad)}</span>${alt ? `<span class="ana-alt">${C.kacis(alt)}</span>` : ''}</span><span class="ana-ok">${C.simge.ileri}</span></button>`;
 
const CEKINCE = /zayıf bir takıma|Burada mutlu|Kulübüne bağlı|düzenini bozmak|unutmadı|memnun/, sebepSoz = (i) => { const S = i.sebepler, k = (t) => t.charAt(0).toLocaleLowerCase('tr') + t.slice(1); if (!['istekli', 'cokIstekli'].includes(i.kademe)) return S.join(' '); const e = S.filter((t) => CEKINCE.test(t)), a = S.filter((t) => !CEKINCE.test(t)); return [...a, ...e.map((t, n) => (a.length ? (n ? 'Ayrıca ' : 'Yine de ') + k(t) : t))].join(' '); };
const ikincil = (ad, is) => `<button class="tr-ikincil" type="button" data-is="${is}">${C.kacis(ad)}</button>`;

 
function kartIc(id, genis_) {
  const p = P.bul(id); if (!p) return null; const lg = ligde(p), ben = lg && p.ki === M.S.biz, d = P.donem(), bk = P.bekleyen(), suren = !!(bk && bk.t.istenen[0] && bk.t.istenen[0].id === id), dolu = P.sinir().simdi >= P.sinir().toplam, giden = dolu ? P.oneri(p) : null, k = ben ? null : katki(p, giden), tk = takipte(id);
  const kd = K[M.S.biz].kadro.filter((q) => q.id !== id), tam = kd.filter((q) => q.mevki === p.mevki), L = (tam.length ? tam : kd.filter((q) => M.HAT[q.mevki] === M.HAT[p.mevki])).sort((a, b) => b.reyting - a.reyting || a.yas - b.yas), sira = L.filter((q) => q.reyting > p.reyting).length;
  const oy = (q, yeni) => `<li class="${yeni ? 'yeni' : ''}"><span>${C.kacis(C.soyad(q.ad))}${yeni ? ' <small>gelirse</small>' : ''}</span><b>${guc(q)}</b></li>`, G = L.slice(0, 3).map((q) => oy(q)); if (!ben) G.splice(Math.min(sira, 3), 0, oy(p, 1));
  const i = lg && !ben ? P.ilgi(id) : null, ac = lg && !ben && d.acik && !suren && M.S.asama !== 'canli' ? P.ilkIstek({ oyuncuId: id, verilenId: giden ? [giden] : [], nakit: 0 }) : null, ist = ac && ac.tamam && ac.talep > 0 ? ac.talep : null;  
  const kapaliYaz = lg && !d.acik && !suren, son = ben ? (d.acik && M.S.asama !== 'canli' ? ana(satisAd(id), satisAlt(id), 'sat-kart') : '') : M.S.asama === 'canli' ? '<p class="k-durum e13 uyari-yazi">Maç sürüyor. Transfer maç bitince yapılır.</p>' : lg && !d.acik && !suren ? `<p class="k-durum e13 uyari-yazi">Transfer dönemi kapalı. ${C.kacis(kapaliYazi(d))}</p>${genis_ ? '' : tk ? ikincil('Takipten çıkar', 'takip') : ana('Takibe al', 'dönem açılınca listende bul', 'takip')}` : ana(suren ? 'Görüşmeye dön' : lg ? 'Teklif ver' : 'Kadroya kat', suren ? 'anlaşma bu hafta sonuna kadar' : lg ? `${kulup(p)} ile masaya otur` : `alış bedeli ${para(fiyat(p))}`, 'masa');
  const alt = `${C.kacis(mevki(p))} · ${C.kacis(kulup(p))} · ${yas(p)}\u00a0yaş · ${C.kacis(M.ulke(p.ulke))}${M.kurguMu && M.kurguMu(p) ? ` · ${M.KURGU_YAZI}` : ''}`, yildiz = ben ? '' : `<button class="geri tr-yildiz" type="button" data-is="takip" aria-pressed="${tk}" aria-label="${tk ? 'Takipten çıkar' : 'Takibe al'}">${C.simge.yildiz}</button>`, sz_ = p.ad.trim().split(/\s+/), so = C.soyad(p.ad), on = p.ad.trim().endsWith(so) ? p.ad.trim().slice(0, -so.length).trim() : sz_.length > 1 ? sz_[0] : '';
  const ust_ = genis_ ? `<div class="k-pr-bas"><span class="k-pr-yuz">${C.yuz(p, 'yuz-vit') || simgeSol(p)}</span><span class="k-pr-ad">${on ? `<small>${C.kacis(on)}</small>` : ''}<b>${C.kacis(so)}</b><span class="e13 ince">${alt}</span></span>${yildiz}</div>` : bas(p, alt, yildiz);
  if (!lg && p.kulup && p.kulup !== 'Serbest') kdAc(); const alt_ = son && !(genis_ && kapaliYaz) ? `<div class="tr-alt">${son}</div>` : '';  
  return { p, html: `${ust_}
    ${!lg && p.kulup && p.kulup !== 'Serbest' ? `<p class="k-durum e13 ince" data-kdurum="${C.kacis(p.id)}">${kdSoz(p.id)}</p>` : ''}
    ${!genis_ && !ben ? ucTel(p, ist, k.f) : `<div class="k-kart-guc"><span><b>${guc(p)}</b><span class="e13 ince">normal gücü</span></span>${ben ? '' : `<span><b>${para(ist ?? fiyat(p)).split(/\s/)[0]}</b><span class="e13 ince">${ist != null ? 'istedikleri' : lg ? 'bugünkü bedeli' : 'alış bedeli'} (${para(ist ?? fiyat(p)).split(/\s/).slice(1).join(' ')})</span></span><span><b class="${k.f > 0 ? 'iyi-yazi' : ''}">${fark(k.f)}</b><span class="e13 ince">ilk 11’e katkısı</span></span>`}</div>`}
    ${i ? `<p class="tr-soz"><b>${C.kacis(P.ilgiAd(i.kademe))}.</b> ${C.kacis(sebepSoz(i))}${ist != null ? ` Bugünkü bedeli ${para(fiyat(p))}.` : ''}</p>` : ''}
    ${!genis_ && !ben ? karsiTel(p, L, giden) : `${genis_ ? alt_ : ''}<div class="tr-ayni"><p class="etiket">${tam.length ? 'Kadronda aynı mevki' : `Kadronda ${C.kacis(C.kucuk(mevki(p)))} yok · aynı bölge`}</p><ol>${G.join('') || '<li><span>Bu bölgede oyuncun yok</span></li>'}</ol></div>`}
    ${p.reytingTahmini || p.yasTahmini ? `<p class="e13 ince">≈ ${p.reytingTahmini ? 'Gücü, kulübünün ve liginin düzeyine bakılarak tahmin edildi.' : 'Doğum tarihi bilinmiyor, yaşı tahmin.'}</p>` : ''}
    ${ben ? izi(id) : ''}${genis_ ? '' : alt_}` };
}
function kart(id, basa = true) { if (GENIS.matches && document.getElementById('tr-profil')) { profil(id, true); return; } const r = kartIc(id); if (!r) return; sayfa(r.html, `Oyuncu kartı: ${r.p.ad}`, '', basa); kutu.dataset.id = id; }
const GENIS = matchMedia('(min-width: 1000px)'); let bakilan = null;
function profil(id, elle) {
  const el = document.getElementById('tr-profil'); if (!el || !GENIS.matches) return; const r = id && kartIc(id, true); el.hidden = !r; if (!r) return;
  bakilan = id; el.dataset.id = id; el.innerHTML = r.html; document.querySelectorAll('#c-ana [data-oy]').forEach((b) => b.toggleAttribute('data-bakilan', b.dataset.oy === id));
  if (elle) { el.classList.remove('yeni'); void el.offsetWidth; el.classList.add('yeni'); }
}
 
const profilTaze = () => { if (!GENIS.matches || !document.getElementById('tr-profil')) return; const b = bakilan && P.bul(bakilan) ? bakilan : (document.querySelector('#tr-oneri [data-oy]') || document.querySelector('#tr-liste [data-oy]'))?.dataset.oy; if (b) profil(b); };

 
const secim = (n = m.nakit) => ({ oyuncuId: m.id, verilenId: m.birak ? [m.birak] : [], nakit: n });
const enCokNakit = () => { const u = P.kasa(); let a = 0, b = Math.floor(Math.max(0, u) * 100); const g = (n) => !P.denetle(secim(n / 100)).length; if (b <= 0 || g(b)) return b / 100; if (!g(0)) return b / 100; while (b - a > 1) { const o = (a + b) >> 1; if (g(o)) a = o; else b = o; } return a / 100; };
 
function sor() { m.cevap = null; const a = P.acik(secim(0)), r = a ? null : P.ilkIstek(secim(0)); m.son = a; m.sorun = a ? '' : r.tamam ? '' : r.sebep; m.talep = a ? a.talep : r.tamam ? r.talep : null; m.enCok = enCokNakit(); m.nakit = m.talep == null ? 0 : y2(Math.floor(Math.max(0, Math.min(m.enCok, m.talep * .9)) * 20 + 1e-9) / 20); }
const YAKIN = { tamam: 'kabul ederler', cokYakin: 'çok yakın', yakin: 'konuşulur', uzak: 'uzak: sabırları azalır', kirici: 'kırıcı: masadan kalkabilirler' };
const SABIR = { yuksek: 'Rahatlar', orta: 'Sabırları azalıyor', dusuk: 'Kalkmak üzereler', tukendi: 'Masadan kalktılar' };
const NEDEN = { teklif: 'Teklifini artırdığın için fiyatı düşürdüler.', zaman: 'Görüşme ilerledikçe fiyatı düşürdüler.', ayni: 'Teklifin öncekinden iyi değil, fiyatı düşürmediler.', taban: 'Bunun altına inmiyorlar.' };
const IKNA = { proje: 'Hedefimizi anlat', rol: 'Rolünü anlat', duygu: 'Neden onu istediğini söyle', para: 'İmza parası' };
const adimlar = (no) => `<ol class="tr-adim" aria-label="Görüşme adımları">${['Kulüp', 'Oyuncu', 'İmza'].map((a, i) => `<li class="${i < no ? 'bitti' : i === no ? 'simdi' : ''}"${i === no ? ' aria-current="step"' : ''}>${a}</li>`).join('')}</ol>`;
const hata = () => (m.hata ? `<p class="tr-not uyari-yazi" role="status">${C.kacis(C.yazi(m.hata))}</p>` : '');
const dl = (L) => `<dl class="tr-ozet">${L.filter(Boolean).map(([a, b, s]) => `<div><dt>${a}</dt><dd class="${s || ''}">${b}</dd></div>`).join('')}</dl>`;
function masa(id) {
  const p = P.bul(id); if (!p) return; if (M.S.asama === 'canli') { C.bildir('Maç sürüyor', 'Transfer maç bitince yapılır.'); return; }
  const dolu = P.sinir().simdi >= P.sinir().toplam, bk = P.bekleyen(); m = { id, birak: dolu ? P.oneri(p) : null, nakit: 0, talep: null, son: null, kart: new Set(), soz: false, zam: 0, sure: {}, kip: '', hata: '' };
  if (bk && bk.t.istenen[0] && bk.t.istenen[0].id === id) m.birak = bk.t.verilen[0] ? bk.t.verilen[0].id : null; else if (ligde(p)) sor();
  masaCiz(true);
}
const gidenSat = () => { const g = m.birak && M.OYUNCU.get(m.birak), s = P.sinir(); return `<button class="satir dokunur tr-giden" type="button" data-is="giden"><span class="satir-orta"><span class="satir-ad">${g ? `${C.kacis(C.soyad(g.ad))} gidiyor` : 'Kimse gitmiyor'}</span><span class="satir-alt e13">${g ? `${C.kacis(mevki(g))} · güç ${guc(g)}${s.simdi >= s.toplam ? ' · kadron dolu, ona yer açar' : ''}` : `kadro ${s.simdi}/${s.toplam}, yer var`}</span></span><span class="e13 ince">Değiştir</span></button>`; };
function sureB(id, sc) {
  if (!sc || !sc.secenek.length) return ''; const v = sc.secenek.some((x) => x.son === m.sure[id]) ? m.sure[id] : sc.istenen, x = sc.secenek.find((q) => q.son === v), d = v - sc.istenen, yz = Math.round(Math.abs(x.carpan - 1) * 100);
  return `<p class="etiket">Sözleşme hangi yaza kadar sürsün?</p>${sc.secenek.length > 1 ? `<div class="dilim" role="group" aria-label="Sözleşme bitişi">${sc.secenek.map((q) => `<button type="button" data-is="sure" data-v="${C.kacis(id)}|${q.son}" aria-pressed="${q.son === v}">${q.son + 1}</button>`).join('')}</div>` : ''}
    <p class="e13 ince tr-sure">Haftalık maaşı ${M.maasYaz(x.maas)} · ${d ? `istediğinden ${Math.abs(d)} sezon ${d > 0 ? 'uzun' : 'kısa'}, maaşı yüzde ${yz} ${d > 0 ? 'fazla' : 'az'}` : 'istediği süre'}${sc.not ? `. ${C.kacis(sc.not)}` : ''}</p>`;
}
const sureler = (z) => { const b = {}; if (z && z.sozlesme) for (const [id, sc] of Object.entries(z.sozlesme)) if (sc && sc.secenek.length) b[id] = sc.secenek.some((x) => x.son === m.sure[id]) ? m.sure[id] : sc.istenen; return b; };
 
const kasaNot = () => { const h = P.denetle(secim()); return h.length ? `<span class="uyari-yazi">${C.kacis(C.yazi(h[0]))}</span>` : m.talep > m.enCok ? `Bu teklifte en çok ${para(m.enCok)} verebilirsin. Daha değerli bir oyuncu verirsen istedikleri azalır.` : `Kasan ${para(P.kasa())}. Anlaşırsanız sıra oyuncuya gelir.`; };
function masaCiz(basa) {
  const p = P.bul(m.id); if (!p) { kapat(); return; } const lg = ligde(p), b = lg ? P.bekleyen() : null, bk = b && b.t.istenen[0] && b.t.istenen[0].id === m.id ? b : null, ust = bas(p, `${C.kacis(mevki(p))} · ${C.kacis(kulup(p))} · güç ${guc(p)}`);
  let g, alt;
  if (m.kip === 'giden') {
    const s = P.sinir(), L = K[M.S.biz].kadro.filter((q) => !q.altyapi).sort((a, c) => (M.HAT[c.mevki] === M.HAT[p.mevki]) - (M.HAT[a.mevki] === M.HAT[p.mevki]) || a.reyting - c.reyting);
    g = `<p class="etiket">${lg ? 'Karşılığında kimi vereceksin?' : 'Yerine kim gidecek?'}</p><div class="cizgili tr-gidenler">${s.simdi < s.toplam ? '<button class="satir dokunur" type="button" data-is="ver" data-v=""><span class="satir-orta"><span class="satir-ad">Kimse gitmesin</span><span class="satir-alt e13">kadroda yer var</span></span></button>' : ''}${L.map((q) => `<button class="satir dokunur" type="button" data-is="ver" data-v="${C.kacis(q.id)}"><span class="satir-orta"><span class="satir-ad">${C.kacis(q.ad)}</span><span class="satir-alt e13">${C.kacis(mevki(q))} · ${yas(q)} yaş · bedeli ${para(P.fiyat(q))}</span></span><span class="guc"><b>${guc(q)}</b></span></button>`).join('')}</div>`; alt = ikincil('Masaya dön', 'giden');
  } else if (!lg) {
    const z = P.serbestOzet(p, m.birak), k = katki(p, m.birak);
    g = `${dl([['Alış bedeli', para(z.bedel)], z.satis ? ['Gidenden gelecek', para(z.satis)] : null, ['Kasan', `${para(z.once)} → ${para(z.sonra)}`, z.sonra < 0 ? 'uyari-yazi' : ''], ['Herkes hazırken ilk 11 gücü', `${tr1(k.a)} → ${tr1(k.b)}`]])}${gidenSat()}${z.sozlesme ? sureB(p.id, z.sozlesme) : ''}${hata()}`;
    alt = z.sonra < 0 ? '<p class="tr-not uyari-yazi">Kasan yetmiyor: bedeli kasandan fazla.</p>' : ana('Kadroya kat', `${para(z.bedel)} öde, imzayı at`, 'serbest');
  } else if (bk && bk.adim === 'oyuncu') {
    const o = bk.isteksiz, s = P.secenek(o);
    g = `${adimlar(1)}<p class="tr-soz"><b>${C.kacis(P.ilgiAd(bk.ilgi.kademe))}.</b> ${bk.ilgi.sebepler.map(C.kacis).join(' ')}</p>
      <p class="etiket">Onu nasıl ikna edeceksin? En çok iki yol seç</p><div class="tr-ikna">${Object.entries(IKNA).filter(([k]) => k !== 'para' || s.prim != null).map(([k, a]) => `<button type="button" data-is="kart" data-v="${k}" aria-pressed="${m.kart.has(k)}">${a}${k === 'para' ? `<small>${para(s.prim)}</small>` : ''}</button>`).join('')}</div>
      ${s.maas ? `<p class="etiket">Haftalık maaşı</p><div class="dilim" role="group" aria-label="Haftalık maaş">${s.maas.map((x) => `<button type="button" data-is="zam" data-v="${x.z}" aria-pressed="${m.zam === x.z}">${M.maasYaz(x.tutar)}</button>`).join('')}</div>` : ''}
      ${s.soz ? `<button class="tr-yeter" type="button" role="switch" aria-checked="${m.soz}" data-is="soz"><span>İlk 11 sözü ver<small>${C.kacis(s.soz)}</small></span><i aria-hidden="true"></i></button>` : ''}${hata()}`;
    alt = `${ana('Görüş', 'haftada bir kez konuşabilirsin', 'ikna', !(m.kart.size || m.soz || m.zam))}${ikincil('Masadan kalk', 'kalk')}`;
  } else if (bk) {
    const z = P.ozet(), gd = m.birak && M.OYUNCU.get(m.birak);
    g = `${adimlar(2)}<p class="tr-soz"><b>Herkes razı.</b> ${C.kacis(m.hata && m.hata !== 'İkna gerekmiyor.' ? m.hata : 'İmza senin.')}</p>${dl([z.nakit ? [z.nakit < 0 ? 'Kulübünden alınacak' : 'Kulübüne ödenecek', para(Math.abs(z.nakit))] : null, z.masraf ? ['Transfer masrafı', para(z.masraf)] : null, z.prim ? ['İmza parası', para(z.prim)] : null, gd ? ['Giden', C.kacis(C.soyad(gd.ad))] : null, ['Kasan', `${para(z.once)} → ${para(z.sonra)}`]])}${(z.b.t.istenen || []).map((o) => sureB(o.id, z.sozlesme && z.sozlesme[o.id])).join('')}`;
    alt = `${ana('İmzala', `${C.soyad(p.ad)} kadroya katılır`, 'imza')}${ikincil('Masadan kalk', 'kalk')}`;
  } else if (m.sorun || m.talep == null) {
    g = `${adimlar(0)}<p class="tr-soz">${C.kacis(m.sorun || 'Kulüp cevap vermedi.')}</p>${gidenSat()}`; alt = ikincil('Masadan kalk', 'kalk');
  } else {
    const s = m.son, y = P.yakin(secim()) || { oran: 1, ad: 'tamam' }, ver = m.talep < 0, h = P.denetle(secim());
     
    const cv = m.cevap, cevap = cv && s && m.talep > 0 ? `<div class="tr-cevap" role="status"><img class="t-arma" src="${C.arma(p.ki)}" alt="${C.kacis(kulup(p))}"><p><b>${para(cv.v)} az.</b> ${cv.indi ? `${para(m.talep)} olursa anlaşırız.` : `${para(m.talep)} istiyoruz, daha aşağı inmeyiz.`}</p></div>` : '', hak = s ? Math.max(0, s.enCok - s.tur) : 0;
    g = `${adimlar(0)}${cevap}<div class="tr-iki"><div><p class="etiket">İstedikleri</p><b>${ver ? `${para(-m.talep)} verir` : para(m.talep)}</b></div><div><p class="etiket">Senin teklifin</p><b id="tr-n">${para(m.nakit)}</b></div></div>
      ${cv ? '' : `<p class="tr-soz e13">${C.kacis(SA.istekCumlesi(ligi(), m.id))}${s ? '' : ' İstediklerinin %60’ından az verirsen sabırları iki kat hızlı biter.'}</p>`}
      <div class="tr-yakin"><span class="kars-cubuk" aria-hidden="true"><i id="tr-pay" style="width:${(Math.max(0, Math.min(1, y.oran)) * 100).toFixed(1)}%"></i></span><span class="e13" id="tr-y" data-y="${y.ad}">${C.kacis(basHarf(YAKIN[y.ad] || ''))}</span></div>
      ${m.enCok > 0 ? `<div class="tr-kol"><button type="button" data-is="az" aria-label="100 bin ₺ azalt">−</button><input type="range" id="tr-kay" min="0" max="${Math.max(m.enCok, .01)}" step="0.05" value="${m.nakit}" style="--v:${(m.nakit / Math.max(m.enCok, .01) * 100).toFixed(1)}%" aria-label="Ödeyeceğin bedel" aria-valuetext="${para(m.nakit)}"><button type="button" data-is="cok" aria-label="100 bin ₺ artır">+</button></div>` : ''}
      ${s ? `<p class="tr-sabir e13"><span class="k-seviye" aria-hidden="true">${Array.from({ length: s.enCok }, (_, i) => `<i class="${i < hak ? 'dolu' : ''}"></i>`).join('')}</span><span>${SABIR[s.sabir]} · ${hak > 1 ? `${hak} teklif hakkın kaldı` : hak === 1 ? 'son teklif hakkın' : 'teklif hakkın bitti'}</span></p>${s.degisim && /^(ayni|taban)/.test(s.degisim.neden || '') ? `<p class="e13 ince">${NEDEN[s.degisim.neden.split('+')[0]] || ''}</p>` : ''}` : ''}
      ${gidenSat()}<p class="e13 ince" id="tr-kasa">${kasaNot()}</p>${!m.hata && !P.donem().acik ? `<p class="tr-not uyari-yazi">${C.kacis(P.donem().metin)}</p>` : ''}${hata()}`;
    alt = `${ana(cv ? 'Yeni teklifi gönder' : 'Teklifi gönder', para(m.nakit), 'teklif', !!h.length)}${s && m.talep > 0 && m.talep <= m.enCok ? ikincil(`İstediklerini ver · ${para(m.talep)}`, 'kabul') : ''}`;
  }
  sayfa(`${ust}${g}<div class="tr-alt">${alt}</div>`, `Görüşme: ${p.ad}`, 'tr-masa', basa); if (kutu) kutu.dataset.id = m.id;
}
function nakit(v) {
  m.nakit = y2(Math.max(0, Math.min(m.enCok, v))); const y = P.yakin(secim()) || { oran: 1, ad: 'tamam' }, q = (s) => kutu.querySelector(s); q('#tr-n').textContent = para(m.nakit); q('#tr-y').textContent = basHarf(YAKIN[y.ad] || ''); q('#tr-y').dataset.y = y.ad; q('#tr-pay').style.width = `${(Math.max(0, Math.min(1, y.oran)) * 100).toFixed(1)}%`; q('#tr-kasa').innerHTML = kasaNot();
  const k = q('#tr-kay'); if (k) { if (+k.value !== m.nakit) k.value = m.nakit; k.style.setProperty('--v', `${(m.nakit / Math.max(m.enCok, .01) * 100).toFixed(1)}%`); k.setAttribute('aria-valuetext', para(m.nakit)); } const b = q('[data-is="teklif"]'); if (b) { b.disabled = !!P.denetle(secim()).length; b.querySelector('.ana-alt').textContent = para(m.nakit); }
}
const YOL = { proje: 'Hedefimiz', rol: 'Rolü', duygu: 'Ona duyulan ihtiyaç', para: 'İmza parası', rolSozu: 'İlk 11 sözü', maas: 'Maaş artışı' };
const yollar = (e) => { const L = Object.entries(e || {}); return L.length ? dl(L.map(([k, v]) => [YOL[k] || k, v > 0 ? 'işe yaradı' : 'işe yaramadı', v > 0 ? 'iyi-yazi' : 'uyari-yazi'])) : ''; };
const bitti = (baslik, metin, ek = '') => { const p = P.bul(m.id); sayfa(`${p ? bas(p, `${C.kacis(mevki(p))} · ${C.kacis(kulup(p))}`) : ''}<p class="tr-son">${C.kacis(baslik)}</p><p class="tr-soz">${C.kacis(C.yazi(metin))}</p>${ek}<div class="tr-alt">${ana('Piyasaya dön', '', 'kapat')}</div>`, baslik, 'tr-masa', true); hepsiYaz(); };

 
function geldi(p, k) {
  const c = P.gecmis()[0]; kapat(); hepsiYaz(); const el = document.createElement('div'); el.className = 'tr-geldi'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', `${p.ad} kadroda`);
  el.innerHTML = `<picture><source media="(min-aspect-ratio: 5/4)" srcset="c/stad/gece-dolu-genis.webp"><img class="tr-geldi-foto" src="c/stad/gece-dolu-genis-dik.webp" alt=""></picture><div class="tr-geldi-perde"></div><div class="tr-geldi-ic"><img class="tr-geldi-forma" src="${formaUrl(M.S.biz, { arka: 1, ad: C.soyad(p.ad), dil: dil(p), no: numara(p) || '', kl: klMi(p), w: 440 })}" alt=""><p class="etiket">Yeni transfer</p><p class="tr-geldi-bas">Hoş geldin</p><p class="tr-geldi-ad">${C.kacis(p.ad)}</p>
    <p class="ince">${C.kacis(mevki(p))} · ${yas(p)} yaş · normal gücü ${guc(p)}</p>${dl([k.f ? ['Herkes hazırken ilk 11 gücü', `${tr1(k.a)} → ${tr1(k.b)}`, k.f > 0 ? 'iyi-yazi' : ''] : null, c && c.verilen.length ? ['Giden', C.kacis(c.verilen.join(', '))] : null, ['Kasan', para(P.kasa())]])}${ana('Kadroda gör', `kadronda ${K[M.S.biz].kadro.length} oyuncu var`, 'kadro')}</div>`;
  document.body.appendChild(el); el.getBoundingClientRect(); el.classList.add('acik'); const git = (yer) => { el.classList.remove('acik'); setTimeout(() => el.remove(), 300); if (yer) C.git(yer); };
  el.addEventListener('click', (e) => { if (e.target.closest('[data-is="kadro"]')) git('kadro.html'); else if (!e.target.closest('.tr-ozet')) git(''); }); C.temizle(() => el.remove()); el.querySelector('.ana').focus({ preventScroll: true });
}

 
function gelen(no, ek) {
  const x = P.gelen.liste().find((q) => q.no === +no); if (!x) { kapat(); hepsiYaz(); return; }
  if (!gt || gt.no !== +no) gt = { no: +no, ac: false, ist: 0 }; if (ek !== undefined) gt.yazi = C.yazi(ek); const [a, b] = P.gelen.etki(x.Y, x.X), ki = kiOf(x.al), tavan = gt.ac ? P.gelen.tavan(+no) : 0, olur = tavan > x.nakit + .049; if (gt.ac) gt.ist = y2(Math.min(tavan, Math.max(gt.ist || x.nakit * 1.15, x.nakit)));
  sayfa(`<div class="k-kart-bas"><img class="t-arma" src="${C.arma(ki)}" alt=""><span class="satir-orta"><span class="k-kart-ad">${C.kacis(x.al.ad)}, ${C.kacis(C.soyad(x.Y.ad))} için geldi</span><span class="e13 ince">${C.kacis(mevki(x.Y))} · güç ${guc(x.Y)} · ${x.kalan > 1 ? `${x.kalan} hafta geçerli` : 'bu hafta son'}</span></span><button class="geri k-kapat" type="button" data-kapat aria-label="Kapat">${C.simge.kapat}</button></div>
    ${dl([['Önerdikleri', para(x.nakit)], x.X ? ['Üstüne verdikleri', `${C.kacis(x.X.ad)} · ${C.kacis(mevki(x.X))} · güç ${guc(x.X)}`] : null, ['Kasana girecek', para(P.gelen.net(+no))], ['Bugünkü bedeli', para(P.fiyat(x.Y))], ['Herkes hazırken ilk 11 gücü', `${tr1(y1(a))} → ${tr1(y1(b))}`, y1(b) < y1(a) ? 'uyari-yazi' : ''], ['Gitmeye', C.kacis(C.kucuk(P.ilgiAd(x.ilgi.kademe)))]])}
    ${neden(+no, x)}${gt.ac ? (olur ? `<div class="tr-iki"><div><p class="etiket">Önerdikleri</p><b>${para(x.nakit)}</b></div><div><p class="etiket">Senin istediğin</p><b id="gt-n">${para(gt.ist)}</b></div></div><div class="tr-kol tek"><input type="range" id="gt-kay" min="${x.nakit}" max="${tavan}" step="0.05" value="${gt.ist}" style="--v:${((gt.ist - x.nakit) / (tavan - x.nakit) * 100).toFixed(1)}%" aria-label="İstediğin para"></div>` : '<p class="e13 ince">Kasaları daha fazlasına yetmiyor.</p>') : ''}
    ${gt.yazi ? `<p class="tr-not" role="status">${C.kacis(gt.yazi)}</p>` : ''}
    <div class="tr-alt">${gt.ac && olur ? `${ana('İsteğini gönder', para(gt.ist), 'gt-gonder', !(gt.ist > x.nakit))}${ikincil('Vazgeç', 'gt-ac')}` : `${ana('Kabul et', `${para(x.nakit)}${x.X ? ` ve ${C.soyad(x.X.ad)}` : ''}`, 'gt-kabul')}<div class="tr-yan">${ikincil('Reddet', 'gt-red')}${gt.ac ? '' : ikincil('Daha çok iste', 'gt-ac')}</div>`}</div>`, `Gelen teklif: ${x.Y.ad}`, 'tr-masa', ek === undefined);
}



const ligi = () => M._ic.lig(), sakla = () => P.gelen.reddet(-1);  
const satisAd = (id) => (SA.listede(ligi(), id) ? 'Satışta' : 'Satışa çıkar'), satisAlt = (id) => { const c = SA.cevap(ligi(), id); return !SA.listede(ligi(), id) ? 'kulüplere sorulur, karar senin' : c && c.sonuc === 'teklif' ? `${c.kulup.length} kulüp istiyor` : 'bu hafta isteyen çıkmadı'; };
const izi = (id) => { const z = C.dunya && C.dunya.oyuncuIzi ? C.dunya.oyuncuIzi(id) : null; return z && z.soz ? `<p class="tr-soz e13">${C.kacis(C.yazi(z.soz))}</p>` : ''; };
const neden = (no, x) => { const t = ((ligi().gelenTeklif || {}).l || []).find((q) => q.no === no); return t && t.gerekce ? `<p class="tr-soz"><b>Neden istiyorlar?</b> ${C.kacis(t.gerekce)}${x.X ? ` Kadroları dolu; yer açmak için ${C.kacis(C.soyad(x.X.ad))} geliyor.` : ''}</p>` : ''; };
function satisListe(basa = true) {
  const L = SA.liste(ligi()), S = K[M.S.biz].kadro.filter((p) => !p.altyapi).sort((a, b) => L.includes(b.id) - L.includes(a.id) || a.reyting - b.reyting || (a.id < b.id ? -1 : 1));
  sayfa(`<div class="k-kart-bas"><span class="satir-orta"><span class="k-kart-ad">Oyuncu sat</span><span class="e13 ince">En çok ${SA.AYAR.enCokListe} oyuncu satışa konur; sen koymadan teklif gelmez</span></span><button class="geri k-kapat" type="button" data-kapat aria-label="Kapat">${C.simge.kapat}</button></div>
    <div class="cizgili">${S.map((p) => `<button class="satir dokunur" type="button" data-is="sat-kart" data-v="${C.kacis(p.id)}">${simgeSol(p)}<span class="satir-orta"><span class="satir-ad">${C.kacis(p.ad)}</span><span class="satir-alt e13">${C.kacis(mevki(p))} · ${yas(p)} yaş${L.includes(p.id) ? ` · <b class="iyi-yazi">${C.kacis(satisAlt(p.id))}</b>` : ''}</span></span><span class="guc"><b>${guc(p)}</b><small>${para(P.fiyat(p))}</small></span></button>`).join('')}</div>`, 'Oyuncu sat', 'tr-masa', basa);
}
function satisKart(id, basa = true) {
  const p = M.OYUNCU.get(id); if (!p || p.ki !== M.S.biz) { satisListe(); return; } const var_ = SA.listede(ligi(), id), c = var_ ? SA.cevap(ligi(), id) : null, [a, b] = P.gelen.etki(p, null), G = c ? c.kulup.map((x) => ({ ...x, t: P.gelen.liste().find((q) => q.no === x.no) })).filter((x) => x.t) : [];
  sayfa(`${bas(p, `${C.kacis(mevki(p))} · ${yas(p)} yaş · güç ${guc(p)}`)}${dl([['Bugünkü bedeli', para(P.fiyat(p))], ['Herkes hazırken ilk 11 gücü', `${tr1(y1(a))} → ${tr1(y1(b))}`, y1(b) < y1(a) ? 'uyari-yazi' : '']])}
    ${!var_ ? '<p class="tr-soz e13">Satışa çıkarırsan ligdeki kulüplere sorulur. Gelen teklifi kabul etmek zorunda değilsin.</p>' : G.length ? `<div><p class="etiket">İsteyenler</p><div class="cizgili">${G.map((x) => `<button class="satir dokunur" type="button" data-is="sat-teklif" data-v="${x.no}"><img class="t-arma" src="${C.arma(kiOf(x.t.al))}" alt=""><span class="satir-orta"><span class="satir-ad">${C.kacis(x.t.al.ad)} · ${para(x.t.nakit)}</span><span class="satir-alt e13">${C.kacis(x.gerekce)}</span></span><span class="ok-k">${C.simge.ileri}</span></button>`).join('')}</div></div>`
      : `<div><p class="etiket">Kulüplerin cevabı</p><p class="tr-soz">${C.kacis((c && (c.yakin ? c.yakin.metin : c.metin)) || 'Bu haftanın teklifleri kapandı.')} Listede kalırsa gelecek hafta yeniden sorulur.</p></div>`}
    <div class="tr-alt">${var_ ? ikincil('Satıştan çek', 'sat-cek') : ana('Satışa çıkar', 'kulüpler hemen cevap verir', 'sat-koy')}${ikincil('Kadroya dön', 'sat-liste')}</div>`, `Satış: ${p.ad}`, 'tr-masa', basa); kutu.dataset.id = id;
}

 
let aramaBek = 0; const aramaYaz = (deger) => { clearTimeout(aramaBek); aramaBek = setTimeout(() => { if (!document.getElementById('tr-liste')) return; const v0 = !sz.q.trim(); sz.q = deger; adet = 30; if (tel()) { ustYaz(); listeYaz(); oneriYaz(); return; } if (sz.kaynak === 'dunya' && v0 !== !sz.q.trim()) { const h = document.querySelector('#tr-ust .tr-hat:not(.dk-bicim)'); if (h) h.hidden = sz.bicim === 'kulup' && !sz.dkulup && !sz.q.trim(); } listeYaz(); }, 140); };
 
function suzUygula(o) {
  if (o.id === 'tr-suz') suzAcik = !suzAcik; else if (o.id === 'tr-yeter') { sz.yeter = !sz.yeter; sz.yElle = true; sz.yDustu = false; } else for (const k of ['kaynak', 'hat', 'sirala', 'bicim']) if (o.dataset[k] !== undefined) { sz[k] = o.dataset[k]; if (k === 'kaynak') { sz.sec = true; if (sz.oto && sz.kaynak !== 'dunya') sz.yeter = false; } }
  if (tel()) suzTel(o); adet = 30; ustYaz(); if (o.id !== 'tr-suz') { listeYaz(); if (tel() || !P.donem().acik) oneriYaz(); if (tel() && scrollY) scrollTo({ top: 0, behavior: 'instant' }); }
}
function kaydir(e) { if (e.target.id === 'tr-q') { aramaYaz(e.target.value); return; } if (e.target.id === 'tr-kay') nakit(+e.target.value); else if (e.target.id === 'gt-kay' && gt) { gt.ist = +e.target.value; kutu.querySelector('#gt-n').textContent = para(gt.ist); e.target.style.setProperty('--v', `${((gt.ist - +e.target.min) / Math.max(.01, +e.target.max - +e.target.min) * 100).toFixed(1)}%`); const b = kutu.querySelector('[data-is="gt-gonder"]'); b.disabled = !(gt.ist > +e.target.min); b.querySelector('.ana-alt').textContent = para(gt.ist); } }
const BEKLET = { teklif: 'Kulüp düşünüyor', kabul: 'Kulüp düşünüyor', ikna: 'Görüşülüyor', imza: 'İmza atılıyor', serbest: 'İmza atılıyor' };
function tikla(e) {
  if (e.target.closest('[data-kapat]')) { kapat(); return; } const f = e.target.closest('.tt-panel [data-hat], .tt-panel [data-sirala], .tt-panel [data-bicim], .tt-panel [data-yeter]'); if (f) { kapat(); suzUygula(f); const g = document.getElementById('tr-suz'); if (g) g.focus({ preventScroll: true }); return; }  
  const b = e.target.closest('[data-is]'); if (!b || b.disabled) return; const is = b.dataset.is, v = b.dataset.v, id = kutu.dataset.id;
  if (BEKLET[is] && !b.dataset.hazir) { const ad = b.querySelector('.ana-ad') || b; ad.textContent = BEKLET[is]; b.disabled = true; setTimeout(() => { if (!b.isConnected) return; b.disabled = false; b.dataset.hazir = '1'; tikla({ target: b }); }, 40); return; }  
  if (is === 'kapat') kapat();
  else if (is === 'sat-liste') satisListe(); else if (is === 'sat-kart') satisKart(v || id); else if (is === 'sat-teklif') gelen(v);
  else if (is === 'sat-koy') { const r = SA.satisaKoy(ligi(), M._ic.kur, id); if (!r.tamam) { C.bildir('Olmadı', r.sebep); return; } sakla(); hepsiYaz(); satisKart(id); }
  else if (is === 'sat-cek') { const p = M.OYUNCU.get(id); SA.satistanCek(ligi(), id); sakla(); hepsiYaz(); C.bildir('Satıştan çekildi', p ? `${C.soyad(p.ad)} sende kalıyor.` : ''); satisKart(id); }
  else if (is === 'takip') { takipDegis(P.bul(id)); kart(id, false); isaret(); if (sz.kaynak === 'takip') listeYaz(); }
  else if (is === 'masa') masa(id);
  else if (is === 'az' || is === 'cok') nakit(m.nakit + (is === 'az' ? -.1 : .1));
  else if (is === 'giden') { m.kip = m.kip === 'giden' ? '' : 'giden'; masaCiz(true); }
  else if (is === 'ver') { m.birak = v || null; m.kip = ''; m.hata = ''; const p = P.bul(m.id); if (ligde(p)) sor(); masaCiz(true); }
  else if (is === 'kart') { if (m.kart.has(v)) m.kart.delete(v); else if (m.kart.size < 2) m.kart.add(v); else { C.bildir('En çok iki yol', 'Önce birini bırak.'); return; } masaCiz(); }
  else if (is === 'zam') { m.zam = +v; masaCiz(); } else if (is === 'soz') { m.soz = !m.soz; masaCiz(); }
  else if (is === 'sure') { const [o, son] = v.split('|'); m.sure[o] = +son; masaCiz(); }
  else if (is === 'teklif' || is === 'kabul') {
    if (is === 'kabul') m.nakit = Math.min(m.enCok, Math.ceil(m.talep * 100) / 100); const p = P.bul(m.id), r = P.teklif(secim()); m.hata = '';
    if (r.adim === 'hata') { m.hata = r.sebep; masaCiz(); } else if (r.adim === 'karsi') { const v0 = m.nakit, t0 = m.talep; m.son = r; m.talep = r.talep; m.cevap = { v: v0, indi: r.talep < t0 - .004 }; if (r.talep > v0) m.nakit = y2(Math.min(m.enCok, Math.max(v0, Math.floor((v0 + r.talep) / 2 * 20 + 1e-9) / 20))); masaCiz(true); }   else if (r.adim === 'koptu') bitti('Görüşme koptu', `${K[p.ki].ad}: ${r.sebep}`); else { masaCiz(true); hepsiYaz(); }
  } else if (is === 'ikna') {
    const r = P.ikna({ kartlar: [...m.kart], rolSozu: m.soz, maasZammi: m.zam }); m.hata = '';
    if (r.adim === 'hata') { m.hata = r.sebep; if (r.bitti) bitti('Anlaşma bozuldu', r.sebep); else masaCiz(); } else if (r.adim === 'olmadi') { gorusuldu.add(haftaNo() + m.id); bitti('İkna olmadı', `${r.sebep} Gelecek hafta yeniden deneyebilirsin.`, yollar(r.etkiler)); } else { m.hata = r.sebep; masaCiz(true); hepsiYaz(); }
  } else if (is === 'imza') { const k = katki(P.bul(m.id), m.birak), i = m.id, r = P.imzala(sureler(P.ozet())); if (!r.tamam) { bitti('İmza atılamadı', r.sebep); return; } geldi(M.OYUNCU.get(i), k); }
  else if (is === 'serbest') { const p = P.bul(m.id), k = katki(p, m.birak), sc = P.serbestOzet(p, m.birak).sozlesme, i = m.id, r = P.serbestAl(i, m.birak || undefined, sc && sc.secenek.length ? (sc.secenek.some((x) => x.son === m.sure[i]) ? m.sure[i] : sc.istenen) : undefined); if (!r.tamam) { m.hata = r.sebep; masaCiz(); return; } geldi(M.OYUNCU.get(i), k); }
  else if (is === 'kalk') { const k = P.bekleyen(), bu = k && k.t.istenen[0] && k.t.istenen[0].id === m.id; if (bu) P.vazgec(); kapat(); C.bildir('Masadan kalktın', 'Para harcanmadı.'); hepsiYaz(); }
  else if (is === 'gt-ac') { gt.ac = !gt.ac; gt.ist = 0; gelen(gt.no, ''); }
  else if (is === 'gt-gonder') { const r = P.gelen.iste(gt.no, gt.ist); if (r.sonuc === 'koptu') { kapat(); C.bildir('Teklif geri çekildi', r.sebep, 4200); hepsiYaz(); return; } if (r.sonuc === 'kabul') gt.ac = false; const n = gt.no; gelen(n, r.sonuc === 'artirdi' ? `${r.sebep} Yeni önerileri ${para(r.nakit)}.` : r.sebep); hepsiYaz(); }
  else if (is === 'gt-red') { const x = P.gelen.liste().find((q) => q.no === gt.no); P.gelen.reddet(gt.no); kapat(); C.bildir('Teklif reddedildi', x ? `${C.soyad(x.Y.ad)} sende kalıyor.` : ''); hepsiYaz(); }
  else if (is === 'gt-kabul') { const no = gt.no, x = P.gelen.liste().find((q) => q.no === no), n = P.gelen.net(no), r = P.gelen.kabul(no); if (!r.tamam) { gelen(no, r.sebep); return; } if (r.imza) { kapat(); C.bildir(`${C.soyad(x.Y.ad)} satıldı`, `Kasana ${para(n)} girdi.`, 4200); hepsiYaz(); } else { hepsiYaz(); masa(r.istenen); } }
}

 
export async function transferGoster(alt) {
  const v = C.motorVeri(); C.vurguKur(v.biz.renkler[0]); C.ustKur('transfer', v); kutu = null; m = gt = null; adet = 30; onL = null; kararAcik = false; DK.bayat(); acilisSec(); yerlestir(); if (tel()) kTaze();
  if (M.S.asama !== 'canli' && SA.satilikIsle(ligi(), M._ic.kur)) sakla();  
  const dlm = C.dilim(document.getElementById('tr-liste')); basYaz(); ustYaz(); if (!(await dlm())) return; if (sz.kaynak === 'dunya' && P.isit) await P.isit(); if (!(await dlm())) return; listeYaz(); if (!(await dlm())) return; if (tel()) oneriTel(document.getElementById('tr-oneri'), P.donem(), true); C.anaGuncelle(v); if (!(await dlm())) return;  
  const ana_ = document.getElementById('c-ana');  
  const dokun = (e) => {
    const o = e.target.closest('#tr-profil [data-is], [data-oy], [data-masa], [data-gelen], [data-sat], [data-kaynak], [data-hat], [data-sirala], [data-bicim], [data-dulke], [data-dkulup], [data-sil], [data-yeter], [data-kararlar], #tr-suz, #tr-yeter, #tr-daha'); if (!o || !document.getElementById('tr-bas')) return; donus = o;
    if (o.closest('#tr-profil')) { const pid = document.getElementById('tr-profil').dataset.id; if (o.dataset.is === 'takip') { takipDegis(P.bul(pid)); profil(pid); if (sz.kaynak === 'takip') listeYaz(); } else if (o.dataset.is === 'masa') masa(pid); else if (o.dataset.is === 'sat-kart') satisKart(pid); return; }
    if (o.id === 'tr-suz' && tel()) suzPanel(); else if (o.dataset.kararlar !== undefined) { kararAcik = true; basYaz(); }
    else if (o.dataset.oy) kart(o.dataset.oy); else if (o.dataset.masa) masa(o.dataset.masa); else if (o.dataset.sat === 'liste') satisListe(); else if (o.dataset.sat) C.kulupOdasi.ac('kasa'); else if (o.dataset.gelen) gelen(o.dataset.gelen);
    else if (o.id === 'tr-daha') { adet += 40; listeYaz(); }
    else if (o.dataset.dulke !== undefined || o.dataset.dkulup) { if (o.dataset.dkulup) { sz.dkulup = o.dataset.dkulup; } else { sz.dulke = o.dataset.dulke; sz.dkulup = ''; } sz.q = ''; sz.bicim = 'kulup'; adet = 30; ustYaz(); listeYaz(); const b = document.getElementById('tr-piyasa'); if (b) { const y = b.getBoundingClientRect().top; if (y < 0 || y > innerHeight * .5) window.scrollTo({ top: Math.max(0, scrollY + y - 64) }); } }
    else suzUygula(o);
  };
  const yaz = (e) => { if (e.target.id === 'tr-q') aramaYaz(e.target.value); }, kayan = () => { sonKay = performance.now(); }, degis = () => { if (!document.getElementById('tr-bas')) return; if (kutu && kutu.querySelector('.tt-panel')) kapat(); yerlestir(); hepsiYaz(); };
  ana_.addEventListener('click', dokun); ana_.addEventListener('input', yaz); addEventListener('scroll', kayan, { passive: true }); GENIS.addEventListener('change', degis);
  const esc = (e) => { if (e.key === 'Escape' && kutu && kutu.classList.contains('acik')) kapat(); }; document.addEventListener('keydown', esc); C.temizle(() => { document.removeEventListener('keydown', esc); ana_.removeEventListener('click', dokun); ana_.removeEventListener('input', yaz); removeEventListener('scroll', kayan); GENIS.removeEventListener('change', degis); clearTimeout(aramaBek); });
   
  if (alt === 'karar') { history.replaceState(null, '', '#transfer'); const b = P.bekleyen(), g = M.S.asama === 'canli' ? [] : P.gelen.liste().sort((a, c) => a.kalan - c.kalan); if (b && b.t.istenen[0]) masa(b.t.istenen[0].id); else if (g[0]) gelen(g[0].no); }
  setTimeout(() => { if (document.getElementById('tr-oneri')) { oneriYaz(); profilTaze(); } C.hazir(); }, 30);
}
