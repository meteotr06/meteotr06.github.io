/* TAKIMINI KUR — arma, kumaş forma, deplasman forması ve stat her dokunuşta birlikte değişir. Hepsi ücretsiz, istenen zaman değişir. */
import { secim as sinemaSecim } from './macgiris.js';   /* maç girişi 'yok' seçilmişse (ve kendi kendine koşan sınamalarda) yıldız töreni de açılmaz */
import { K, OYUNCU, S, enUzunSeri, esc, kaydet, kaliplar, sampiyonluk, ligKalibi, kalipDegisebilir, ligKalibiSec, benKulupSec, ayniKulupNo } from './motor.js';
import { IK } from './cizim.js';
import { ESIK, FDESEN, FM_VARSAYILAN, FORMA_DESEN, NUMARA_TIP, eskidenFm, formaP, pKit, depKit, depOneri, formaFark, formaKucuk, formaTuval, gozFark, kit, macKiti, numara, numaraOkunur, numaraVer, numaralar } from './gorsel.js';
import { $, $$, E, EY, bildir, canlandir, sayfaAc, sayfaKapat, soyad, titre, ITIS } from './ekran.js';
import { statCiz, statHazir, statAn } from './stat.js';
import { ALAN, HARF, KENAR, SEKIL, SIMGE, SIMGE_ODUL, armaTuval, tarifTam } from './armaci.js';
import { tik } from './ses.js';

const PALET = [['Zümrüt', '#0B6E5B'], ['Yeşil', '#2E8B3A'], ['Altın', '#F2C14E'], ['Sarı', '#FFD800'], ['Turuncu', '#F57C00'], ['Kırmızı', '#C8102E'], ['Bordo', '#7B1E2B'], ['Pembe', '#E0457B'], ['Mor', '#6A1B9A'], ['Lacivert', '#12306B'], ['Gök', '#1FA4DB'], ['Beyaz', '#F5F7F7'], ['Siyah', '#14171A']];
/* karıştır: yan yana iyi duran çiftler */
const CIFT = ['0B6E5B F2C14E', 'C8102E F5F7F7', '12306B FFD800', '14171A F2C14E', '7B1E2B 1FA4DB', '6A1B9A F5F7F7', 'F57C00 14171A', '1FA4DB F5F7F7', '2E8B3A F5F7F7', 'C8102E 12306B', 'E0457B 14171A', '7B1E2B F2C14E', 'F5F7F7 C8102E', 'FFD800 14171A', '12306B F57C00', '14171A E0457B'].map(x => x.split(' ').map(h => '#' + h));
let t = null, kisaElle = false, arka = false, sek = 'takim', fpar = 'govde', gercekMi = false, ozelDep = false, ilkMi = false, ara = '';
/* gerçek kulüpler (yalnız yerel; dosya yoksa seçenek görünmez): kadro değeri sırası */
/* kimlik listesi: TM kulüpleri (tum.json) + dünya ligleri (tum-dunya.json, 16 Ara; ikisi de yalnız yerel) */
/* 21 Ara (paket18.py ölçtü): ağ hatası boş listeyi oturum boyu saklıyordu, ad denetimi sessizce kapanıyordu. Yalnız 404 (dosya gerçekten yok: yayın paketi) boş sayılır; ağ hatası saklanmaz, sonraki denemede yeniden çekilir, L.tam=false */
let TUM = null; const jAl = u => fetch(u, { cache: 'no-store' }).then(r => (r.ok ? r.json() : r.status === 404 ? [] : null)).catch(() => null), tumYukle = () => TUM || (TUM = Promise.all([jAl('gercek/kulup/tum.json'), jAl('gercek/kulup/tum-dunya.json')]).then(([a, b]) => { const L = [...(a || []), ...(b || [])]; L.tam = !!(a && b); if (!L.tam) TUM = null; return L; }));
const nrm = s => s.toLocaleLowerCase('tr-TR').normalize('NFD').replace(/\p{M}/gu, '').replace(/ı/g, 'i');
/* AD HAKKI (kullanıcı 16 Ara 2026): her ad tek kulübün hakkıdır. Aynı ad ligde ya da dünyadaki gerçek kulüplerde varsa seçilemez; büyük/küçük harf ve
   işaretler (ç/c, ı/i) fark etmez. Gerçek kulübü seçen onun adını taşır (ligdeki kopya zaten yerine başkasını alır). Arma: aynı hazır armayı ligde
   başka kulüp taşıyorsa o kulüp yedek armaya geçer (motor-asil kulupleriKur), yani aynı arma iki kulüpte durmaz. */
let TUML = null; const adAnahtar = s => nrm(String(s || '')).replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); /* nokta, tire, boşluk farkı ad değiştirmez: "Al-Ahli" = "Al Ahli" */
function adSahibi(ad, L) { const a = adAnahtar(ad); if (!a || !t) return null; const k = K.find((k, i) => i !== S.biz && adAnahtar(k.ad) === a && !(t.kulup && ayniKulupNo(k.kulup, t.kulup))); if (k) return `${k.ad} (ligde)`; const kendi = t.kulup && (L || []).find(c => c.id === t.kulup); if (kendi && adAnahtar(kendi.ad) === a) return null; /* seçilen gerçek kulübün kendi adı: dünyadaki adaşı (Barcelona / Barcelona SC) gerçek hayatta da ayrı kulüptür */ const w = (L || []).find(c => adAnahtar(c.ad) === a && c.id !== t.kulup); return w ? `${w.ad}${w.ligAd ? ` (${w.ligAd})` : ''}` : null; }
function adUyar() { const o = $('#tkAdUyari'); if (!o || !t) return; const sa = adSahibi(t.ad, TUML); o.textContent = sa ? `Bu ad alınmış: ${sa}. Başka bir ad yaz.` : ''; }
/* 22 Ara telefon avı AC-1: ad UTF-16 birimiyle kesiliyordu; emojinin yarısı kalıp kısa ad bozuk karakter (A\ufffdF) oluyordu. Artık yazı birimi (grafem) ile kesilir, kısa ad harf ve rakamdan kurulur; adda hiç harf yoksa ilk üç birim (emoji olduğu gibi) alınır */
const birimler = s => (typeof Intl !== 'undefined' && Intl.Segmenter) ? [...new Intl.Segmenter('tr', { granularity: 'grapheme' }).segment(s)].map(x => x.segment) : Array.from(s);
const yarimSil = s => Array.from(s).filter(c => !(c.length === 1 && c >= '\uD800' && c <= '\uDFFF')).join('');
const kisaUret = ad => { const w = ad.trim().split(/\s+/).map(x => birimler(x).filter(c => /[\p{L}\p{N}]/u.test(c)).join('')).filter(Boolean); const k = w.length > 1 ? w.map(x => birimler(x)[0]).join('') : (w[0] || ''); return (birimler(k).slice(0, 3).join('') || birimler(ad.trim()).slice(0, 3).join('')).toLocaleUpperCase('tr-TR'); };
const uygula = x => { Object.assign(K[S.biz], { ad: x.ad, kisa: x.kisa, renk: [...x.renk], fm: x.fm ? { ...x.fm } : null, forma: x.forma, dep: x.dep || null, numara: x.numara || null, kulup: x.kulup || null, arma: x.arma ? { ...x.arma } : null }); E.tema(); };

/* ---------- sekmeler ---------- */
const SEK = [['takim', 'Takım'], ['arma', 'Arma'], ['forma', 'Forma'], ['dep', 'Deplasman']];   /* 22 Ara akşam: Arma bölümü geri geldi (kullanıcı: "takımımınkini seçemiyorum", "çok seçenek"); özgün arma, armaci.js. Gerçek kulüp seçimi Takım bölümünde */
/* ÖDÜL SİMGELERİ (22 Ara): kazanınca açılır, açılan kalıcıdır (S.odul). Kilitliyken görünür ama basılmaz, altında nasıl açılacağı yazar. */
const odulAcik = k => { const id = K[S.biz] && K[S.biz].id, ac = k === 'kupa' ? sampiyonluk(id) >= 1 : k === 'defne' ? enUzunSeri(id) >= 5 : false; if (ac && !(S.odul && S.odul[k])) S.odul = { ...(S.odul || {}), [k]: true }; return !!(ac || (S.odul && S.odul[k])); };
const bas = (h, ic, c = '') => `<div class="tk-sec ${c}" role="group" aria-label="${h}"><span>${h}</span><div>${ic}</div></div>`;
const renkS = (h, ad, se) => bas(h, PALET.map(([a, x]) => `<button class="rk" data-e="tkrenk:${ad}:${x}" style="--r:${x}" aria-label="${a}" aria-pressed="${se === x}"></button>`).join('') + (o => `<label class="rk ozel ${o ? 'sec' : ''}" style="--r:${o ? se : 'transparent'}"><input type="color" value="${se || '#0B6E5B'}" data-rk="${ad}" aria-label="${h}, özel renk"><i aria-hidden="true">${IK.arti || '+'}</i></label>`)(se && !PALET.some(p => p[1] === se)), 'yedi');
const ICERIK = {
  takim: () => `${ilkMi ? '<p class="dip">Kadroyu sen kurarsın. İstersen gerçek bir kulübün adını ve renklerini taşırsın. Her şey sonra da değişir.</p>' : ''}${kulupSec()}<div class="tk-yaz"><label><span>Takım adı</span><input id="tkAd" maxlength="18" autocomplete="off" value="${esc(t.ad)}" aria-describedby="tkAdUyari"><small id="tkAdUyari" class="tk-uyari" role="status"></small></label><label class="ks"><span>Kısa ad</span><input id="tkKisa" maxlength="3" autocomplete="off" value="${esc(t.kisa)}"></label></div>${renkS('1. renk', '0', t.renk[0])}${renkS('2. renk', '1', t.renk[1])}${gozFark(...t.renk) < 18 ? '<p class="serh tk-not">İki rengin birbirine çok yakın, desen seçilmez.</p>' : ''}${ilkMi ? '' : '<div class="tk-bastan"><p class="dip">Kurulu takımı bırakıp sıfırdan yeni takım, arma ve forma mı kurmak istiyorsun? Şimdiki kariyerin silinmez, saklanır; açılıştan geri dönersin.</p><button class="hap ince" data-e="bastan">Baştan yeni takım kur</button></div>'}`,
  /* ARMA (22 Ara akşam): biçim, zemin, simge, kenar, harf. Renk ve ad takımdan gelir (Takım bölümünde değişince arma da değişir). Her küçük resim o seçenekle ARMANIN KENDİSİ */
  arma: () => { const T = tarifTam(t.arma, t), k_ = (a, v, ad) => `<button class="fs ak" data-e="tkar:${a}:${v}" aria-label="${ad}" aria-pressed="${T[a] === v}"><canvas data-ar="${a}:${v}" aria-hidden="true"></canvas></button>`;
    return `<div class="tk-arma-b"><canvas id="tkArmaB" role="img" aria-label="Armanın son hali: ${esc(t.ad)}"></canvas><div><b>${esc(t.ad)}</b><small>${t.kulup ? 'Gerçek kulüp seçtin: bu bilgisayarda kulübün kendi logosu görünür. Bu arma telefondaki sürümde kullanılır.' : 'Armanı seç: tabloda, maçta ve formanın göğsünde bu görünür.'}</small></div></div>`
      + bas('Biçim', SEKIL.map(([k, ad]) => k_('sekil', k, ad)).join(''), 'sab') + bas('Zemin', ALAN.map(([k, ad]) => k_('alan', k, ad)).join(''), 'sab') + bas('Simge', SIMGE.map(([k, ad]) => k_('simge', k, ad)).join('') + SIMGE_ODUL.map(([k, ad, sart]) => odulAcik(k) ? k_('simge', k, ad) : `<button class="fs ak kilit" disabled aria-label="${ad}: kilitli, ${sart}" title="${sart}"><canvas data-ar="simge:${k}" aria-hidden="true"></canvas><small>${sart}</small></button>`).join(''), 'sab')
      + bas('Kenar', KENAR.map(([k, ad, r]) => `<button class="yz" data-e="tkar:kenar:${k}" aria-pressed="${T.kenar === k}"><i class="fp-r" style="--r:${r}"></i>${ad}</button>`).join(''))
      + (T.simge === 'harf' ? bas('Harf', HARF.map(([k, ad]) => `<button class="yz" data-e="tkar:harf:${k}" aria-pressed="${T.harf === k}">${ad}</button>`).join('')) : '')
      + `<p class="dip">Armanın renkleri ve adı takımındır; Takım bölümünde değişince arma da değişir.</p>`; },
  forma: () => { const kt = kit(S.biz), nm = t.numara || {}, R = [...new Set([t.renk[0], t.renk[1], '#F5F7F7', '#14171A', '#F2C14E', '#C8102E', '#1FA4DB', '#E0457B', '#F57C00'])].filter(x => numaraOkunur(kt, x)).slice(0, 6), fm = fmAl(), P = formaP(fm, t.renk), seritli = ['cubuk', 'halka'].includes(fm.desen);
    const parcalar = FPARCA.filter(([k]) => k !== 'dr' || fm.desen !== 'duz'), se = parcalar.some(([k]) => k === fpar) ? fpar : 'govde', v = fm[se] ?? null, bos = FPARCA.find(x => x[0] === se)[2];
    return `${bas('Desen', FDESEN.map(([k, ad]) => `<button class="fs" data-e="tkfd:${k}" aria-label="${ad}" aria-pressed="${fm.desen === k}"><canvas data-fd="${k}"></canvas></button>`).join(''), 'alti')}`
      + (seritli ? bas('Şerit sayısı', [3, 5, 7, 9].map(n => `<button class="yz" data-e="tkfn:${n}" aria-pressed="${(fm.n || 5) === n}">${n}</button>`).join('')) : '')
      + `<div class="tk-sec"><span>Parça</span><div class="tk-fp" role="group" aria-label="Formanın parçası">${parcalar.map(([k, ad]) => `<button class="yz" data-e="tkfp:${k}" aria-pressed="${se === k}"><i class="fp-r" style="--r:${k === 'kol' && !P.kol ? P.govde : P[k] || 'transparent'}"></i>${ad}</button>`).join('')}</div></div>`
      + bas(`${FPARCA.find(x => x[0] === se)[1]} rengi`, `${bos ? `<button class="yz" data-e="tkfr:${se}:" aria-pressed="${v === null}">${bos}</button>` : ''}<button class="yz tr" data-e="tkfr:${se}:1" aria-pressed="${v === '1'}"><i class="fp-r" style="--r:${t.renk[0]}"></i>Takım 1</button><button class="yz tr" data-e="tkfr:${se}:2" aria-pressed="${v === '2'}"><i class="fp-r" style="--r:${t.renk[1]}"></i>Takım 2</button>`)
      + bas('', PALET.map(([a, x]) => `<button class="rk" data-e="tkfr:${se}:${x}" style="--r:${x}" aria-label="${a}" aria-pressed="${v === x}"></button>`).join('') + (o => `<label class="rk ozel ${o ? 'sec' : ''}" style="--r:${o ? v : 'transparent'}"><input type="color" value="${o ? v : P[se] || '#0B6E5B'}" data-fr="${se}" aria-label="${FPARCA.find(x => x[0] === se)[1]}, özel renk"><i aria-hidden="true">${IK.arti || '+'}</i></label>`)(v && v[0] === '#' && !PALET.some(q => q[1] === v)), 'yedi')
      + `<p class="dip">Takım 1 ve Takım 2 seçili parçalar, Takım bölümünde renk değişince birlikte değişir.</p>`
      + `${bas('Numara', NUMARA_TIP.map((ad, i) => `<button class="yz" data-e="tknum:tip:${i}" aria-pressed="${(nm.tip || 0) === i}">${ad}</button>`).join(''), 'dort')}${bas('Numara rengi', `<button class="yz" data-e="tknum:renk:" aria-pressed="${!nm.renk || !R.includes(nm.renk)}">Kendiliğinden</button>${R.map(x => `<button class="rk" data-e="tknum:renk:${x}" style="--r:${x}" aria-label="${PALET.find(p => p[1] === x)?.[0] || 'Takım rengi'}" aria-pressed="${nm.renk === x}"></button>`).join('')}`)}<p class="dip">Oyuncuların numarasını oyuncu sayfasından değiştirirsin.</p>`; },
  dep: () => { const L = depOneri(S.biz), d = depKit(S.biz), se = k => k.a === d.a && k.b === d.b && k.ds === d.ds, fr = formaFark(kit(S.biz), d), rk = K.map((_, i) => i).filter(i => i !== S.biz), n = rk.filter(i => { const m = macKiti(i, S.biz)[1]; return m.a === d.a && m.b === d.b && m.ds === d.ds; }).length;
    return `${bas('Önerilen', L.map((k, i) => `<button class="dp" data-e="tkdep:${i}" aria-pressed="${se(k) && !ozelDep}"><canvas data-dep="${i}"></canvas><b>${k.ad}</b></button>`).join(''), 'uc3')}<p class="st-k">${fr < ESIK ? '<b class="kotu">İç saha formana çok benziyor.</b> ' : ''}Deplasmandaki ${rk.length} maçın ${n === rk.length ? 'hepsinde' : `${n} tanesinde`} bunu giyersin.${n === rk.length ? '' : ` Öbür ${rk.length - n} maçta rakibe benzediği için başka forma giyersin.`} <button data-e="tkozel">${ozelDep ? 'Öneriye dön' : 'Kendim seçeyim'}</button></p>${ozelDep ? `${renkS('Zemin', 'a', d.a)}${renkS('Ayrıntı', 'b', d.b)}${bas('Desen', FORMA_DESEN.map((ad, i) => `<button class="fs" data-e="tkdds:${i}" aria-label="${ad}" aria-pressed="${d.ds === i}"><canvas data-dds="${i}"></canvas></button>`).join(''), 'alti')}` : ''}`; },
};
/* ---------- FORMA (21 Ara, sıfırdan): desen + parça başına renk. Tarif t.fm; '1'/'2' takım rengine bağlı, '#…' sabit, null = boş seçenek ---------- */
const FPARCA = [['govde', 'Gövde', null], ['dr', 'Desen', null], ['kol', 'Kollar', 'Desenle aynı'], ['yaka', 'Yaka', null], ['manset', 'Manşet', null], ['yan', 'Yan panel', 'Yok']];
const fmAl = () => (t.fm || (t.fm = eskidenFm(t.forma ?? 9)));
const fmDegis = ek_ => { t.fm = { ...fmAl(), ...ek_ }; arka = false; onizle(); titre(6); tik(620); };
EY.tkfd = k => { if (!t) return; fmDegis({ desen: k }); };
EY.tkfn = n => { if (!t) return; fmDegis({ n: +n }); };
EY.tkfp = k => { if (!t) return; fpar = k; icerik(); tik(560); };
EY.tkfr = a => { if (!t) return; const i = a.indexOf(':'), k = a.slice(0, i), v = a.slice(i + 1); fmDegis({ [k]: v === '' ? null : v }); };
/* gerçek kulüp (21 Ara gece): yalnız ad, kısa ad ve renkler kulübün; logo yok, liste kulübün renkleriyle küçük forma gösterir */
/* 22 Ara (K-056): TEK KAPI. Listede çizilen desen ile seçilince giyilen desen aynı işlevden (kulupDesen): elle bilinen kulüpte kendi deseni, öbürlerinde düz.
   Önceden seçimde elle olmayan kulüp önceki seçimin desenini (Juventus’tan sonra Ajax, Celtic çubuklu) ya da varsayılan "renkli kol"u alıyordu.
   RENK KAYNAĞI listede yazılır: elle=false kayıtta renk armadan ya da tahmin (tum.json 653, tum-dunya.json 100); #808080 + #FFFFFF kayıtta forma verisi yok,
   gri yer tutucu (tum-dunya.json 328; üretici dunya_kalip.py veri yokken de "bilgi kutusu" yazıyordu). Ekran eskiden hepsine "Ad ve renkler kulübündür" diyordu.
   Satırdaki küçük forma iki satırı kaplar (style grid-row): stil.css .kb img kuralı 21 Ara’dan beri canvas’a uymuyor, alt yazı 34 px’lik sütuna sıkışıyordu */
const kulupDesen = c => (c.elle ? c.desen : 0);
/* yer tutucu: üreticinin veri yokken yazdığı çift (#808080 + #FFFFFF; 328 kaydın hepsi bu çift). elle bayrağına bakılmaz: üretici düzelince elle=false olur, yine "renk verisi yok" kalır */
const yerTutucu = c => String(c.renk[0]).toUpperCase() === '#808080' && String(c.renk[1] || '').toUpperCase() === '#FFFFFF';
const renkKaynak = c => (yerTutucu(c) ? 'yok' : !c.elle ? 'tahmini' : '');
const RENK_NOT = { tahmini: 'renk tahmini', yok: 'renk verisi yok' };
const kulupSec = () => `<div class="ikili tk-ik" role="group" aria-label="Takım türü"><button data-e="tkarma:0" aria-pressed="${!gercekMi}">Kendi takımın</button><button data-e="tkarma:2" aria-pressed="${gercekMi}">Gerçek bir kulüp</button></div>${gercekMi ? `<label class="tk-ara"><span>Kulüp ara</span><input id="tkAra" autocomplete="off" placeholder="Ad ya da ülke" value="${esc(ara)}"></label><div class="tk-kl" id="tkKl" role="listbox" aria-label="Kulüpler"></div><p class="dip">Ad kulübündür. Renkler kulübün forma verisinden; “renk tahmini” yazanlarda armadan ya da tahminle, “renk verisi yok” yazanlarda gri. Futbolcular senin kurduğun kadrodur.</p>` : ''}`;
function icerik() { const o = $('#tkIc'); if (!o) return; o.innerHTML = ICERIK[sek](); kucukler(); if (sek === 'takim' && gercekMi) kulupListe(); }
/* arama: ad ya da ülke; boşken en büyük 30 kulüp */
async function kulupListe() {
  const L = await tumYukle(), o = $('#tkKl'); if (!o || !t) return; const q = nrm(ara.trim()), S_ = q ? L.filter(c => nrm(c.ad + ' ' + c.ligAd).includes(q)) : L, G = S_.slice(0, 30);
  o.innerHTML = G.length ? G.map(c => `<button class="kb" role="option" data-e="tkkulup:${c.id}" aria-selected="${t.kulup === c.id}"><canvas data-kk="${esc(c.renk[0])}|${esc(c.renk[1] || c.renk[0])}|${kulupDesen(c)}" style="grid-row:span 2" aria-hidden="true"></canvas><b>${esc(c.ad)}</b><small>${esc(c.ligAd)}${renkKaynak(c) ? ` <br>${RENK_NOT[renkKaynak(c)]}` : ''}</small></button>`).join('') + (S_.length > G.length ? `<p class="dip">${S_.length} kulüpten ilk ${G.length}. Aramayı daralt.</p>` : '') : '<p class="dip">Bulunamadı.</p>';
  const W = Math.round(34 * Math.min(3, devicePixelRatio || 1)); $$('#tkKl canvas[data-kk]').forEach(cv => { const [a, b, ds] = cv.dataset.kk.split('|'), c = formaKucuk({ a, b, ds: +ds }, W); cv.width = c.width; cv.height = c.height; cv.getContext('2d').drawImage(c, 0, 0); });
}
function kucukler() { /* küçük formalar doğrudan küçük ölçüde boyanır */
  const W = Math.round(54 * Math.min(3, devicePixelRatio || 1)), koy = (cv, kt, w = W) => { const c = formaKucuk(kt, w); cv.width = c.width; cv.height = c.height; cv.getContext('2d').drawImage(c, 0, 0); }, h = kit(S.biz), d = depKit(S.biz), L = depOneri(S.biz);
  $$('#tkIc canvas[data-ds]').forEach(c => koy(c, { a: h.a, b: h.b, ds: +c.dataset.ds })); if (t) { const P = formaP(fmAl(), t.renk); $$('#tkIc canvas[data-fd]').forEach(c => koy(c, pKit({ ...P, desen: c.dataset.fd }))); }
  $$('#tkIc canvas[data-dds]').forEach(c => koy(c, { a: d.a, b: d.b, ds: +c.dataset.dds })); $$('#tkIc canvas[data-dep]').forEach(c => koy(c, L[+c.dataset.dep], W * 2));
  if (t && sek === 'arma') { const T = { ...tarifTam(t.arma, t), renk: [...t.renk], ad: t.ad }, ciz = (cv, tr, w) => { const c = armaTuval(tr, w); cv.width = c.width; cv.height = c.height; cv.getContext('2d').drawImage(c, 0, 0); }, d_ = Math.min(3, devicePixelRatio || 1);
    $$('#tkIc canvas[data-ar]').forEach(cv => { const [a_, v] = cv.dataset.ar.split(':'); ciz(cv, { ...T, [a_]: v }, Math.round(60 * d_)); }); const b_ = $('#tkArmaB'); if (b_) ciz(b_, T, Math.round(100 * d_)); }
}

/* ---------- ekran ---------- */
export function takimKurAc(ilk) {
  ilkMi = !!ilk;
  if (ilk) { S.takimKuruldu = true; kaydet(); } /* pencereyi kapatan da varsayılan takımla sürer */
  t = { forma: 9, dep: null, numara: null, ...S.takim, renk: [...S.takim.renk] }; delete t.armaS; delete t.koyu; delete t.buyuk; if (t.fm) t.fm = { ...t.fm }; if (t.arma) t.arma = { ...t.arma }; fpar = 'govde'; t.dep = t.dep ? { ...t.dep } : null; t.numara = t.numara ? { ...t.numara } : null; kisaElle = !ilk && t.kisa !== kisaUret(t.ad) && t.ad !== 'Dünya XI'; arka = false; sek = 'takim'; gercekMi = !!t.kulup; ara = ''; ozelDep = !!(t.dep && t.dep.ozel);
  sayfaAc(`${ilk ? '' : `<button class="kapat" data-e="kapat" aria-label="Kapat">${IK.kapat}</button>`}<div class="tk-sol"><div class="dolap tk-vitrin"><button id="tkDep" data-e="tksek:dep" aria-label="Deplasman forması"><canvas class="d-forma"></canvas></button><button id="tkForma" data-e="tkcevir" aria-label="Formayı çevir"><canvas class="d-forma"></canvas></button></div><canvas id="tkStat" class="tk-stat" role="img"></canvas></div>
    <div class="tk-sag"><div class="tk-bas"><h2>Takımını kur</h2></div><div class="ikili tk-s tk-sk" role="group" aria-label="Bölüm">${SEK.map(([k, a]) => `<button data-e="tksek:${k}" aria-pressed="${sek === k}">${a}</button>`).join('')}</div>
      <div class="sy-ic tk-form" id="tkIc"></div><div class="tk-alt"><button class="hap ince" data-e="tkzar">Karıştır</button><button class="hap genis" data-e="tkkaydet">${ilk ? 'Kariyere başla' : 'Kaydet'}</button></div></div>`, 'takimkur');
  onizle(true); statHazir().then(() => t && statYaz());
}
/* 22 Ara gece (Opus, telefon hızı): pencere açılınca stadyum İKİ kez çiziliyordu (onizle içindeki statYaz + statHazir().then). Stadyum yalnız kulüp ADI ve RENGİne bağlı
   (stat.js statAn; panolar serit/panoRengi): aynı tuval + boy + statAn için ikinci çizim atlanır; ad/renk değişince yeniden çizilir. Ölçüm: scratchpad stat_say.py */
let statSon = null;
function statYaz() {
  const c = $('#tkStat'); if (!c || !c.clientWidth) return; const d = Math.min(2, devicePixelRatio || 1), w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d);
  const an = [w, h, statAn(S.biz)].join('|'); if (statSon && statSon.c === c && statSon.an === an) return;
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  const sh = 214, sw = sh * w / h; statSon = statCiz(c.getContext('2d'), S.biz, 1300 - sw / 2, 128, sw, sh, w, h) ? { c, an } : null; c.setAttribute('aria-label', `Stadın: tribün ve panolarda ${K[S.biz].ad}`);
}
async function onizle(ilk, parca = true) {
  if (!t) return; const bas_ = performance.now();
  uygula(t); const f = $('#tkForma canvas'), p = $('#tkDep canvas'); if (!f) return;
  const no = { arka: 1, ad: t.kisa, no: 10 }; formaTuval(f, S.biz, arka ? no : {}); formaTuval(p, S.biz, { w: 360, kt: depKit(S.biz), ...(arka ? no : {}) }); statYaz(); window.__kur = performance.now() - bas_; /* ölçüm */
  if (!ilk) canlandir(f, [{ transform: 'scale(.965)' }, { transform: 'none' }], { duration: 260, easing: ITIS });
  E.ust(); if (parca) icerik(); else requestAnimationFrame(kucukler);
}
const don = y => { if (arka === y) return false; arka = y; $$('#tkForma canvas,#tkDep canvas').forEach(c => canlandir(c, [{ transform: 'scaleX(.2)' }, { transform: 'none' }], { duration: 340, easing: ITIS })); return true; };
EY.tkar = a => { if (!t) return; const [k, v] = a.split(':'), L = { sekil: SEKIL, alan: ALAN, simge: SIMGE.concat(SIMGE_ODUL.filter(x => odulAcik(x[0]))), kenar: KENAR, harf: HARF }[k]; if (!L || !L.some(x => x[0] === v)) return; t.arma = { ...tarifTam(t.arma, t), [k]: v }; arka = false; onizle(); titre(6); tik(560); };
EY.tkcevir = () => { if (!t) return; don(!arka); onizle(true, false); titre(6); };
EY.tksek = k => { if (!t) return; sek = k; $$('.tk-sk button').forEach(b => b.setAttribute('aria-pressed', b.dataset.e === 'tksek:' + k)); icerik(); const s = $('#sayfa'); if (s.scrollTop > 0 && innerWidth < 1000) s.scrollTo({ top: 0, behavior: 'smooth' }); tik(560); };
const renkVer = (ad, h, p) => { if (ad === 'a' || ad === 'b') { const d = depKit(S.biz); t.dep = { a: d.a, b: d.b, ds: d.ds, ozel: true, [ad]: h }; } else t.renk[+ad] = h; onizle(false, p); };
EY.tkrenk = a => { if (!t) return; const i = a.indexOf(':'); renkVer(a.slice(0, i), a.slice(i + 1), true); titre(6); tik(620); };
EY.tkbicim = a => { if (!t) return; const [g, v] = a.split(':'); if (g !== 'forma') return; t.forma = +v; t.fm = eskidenFm(+v); arka = false; onizle(); titre(6); tik(620); };   /* eski 12 desen no (gerçek kulüp verisi, eski sınamalar): yeni tarife çevrilir */
EY.tknum = a => { if (!t) return; const i = a.indexOf(':'), g = a.slice(0, i), v = a.slice(i + 1); t.numara = { tip: 0, renk: null, ...t.numara, [g]: g === 'tip' ? +v : v || null }; don(true); onizle(true); titre(6); tik(620); };
EY.tkarma = k => { if (!t) return; gercekMi = k === '2'; if (!gercekMi && t.kulup) { t.kulup = null; onizle(); } else icerik(); tik(560); };   /* kendi takımına geçince gerçek kulüp bağı bırakılır (ad ve renkler kalır) */
/* gerçek kulüp: ad, kısa ad, renkler ve forma deseni (elle bilinenlerde) kulübün; logo yok. 22 Ara (K-056): desen listedekiyle aynı kapıdan (kulupDesen) */
EY.tkkulup = async id => { if (!t) return; const c = (await tumYukle()).find(x => x.id === id); if (!c || !t) return; Object.assign(t, { kulup: c.id, ad: c.ad, kisa: c.kisa, renk: [...c.renk], dep: null }); t.forma = kulupDesen(c); t.fm = eskidenFm(t.forma); kisaElle = true; ozelDep = false; arka = false; await onizle(); titre(8); tik(620); };
/* 16 Ara kararı (TEK DÜNYA): rakipleri kullanıcı seçemez, sunucu ve oyun sahipleri belirler. Sihirbazdaki 'Rakiplerin' seçicisi ve EY.tklig kaldırıldı */
EY.tkdep = i => { if (!t) return; const k = depOneri(S.biz)[+i]; ozelDep = false; t.dep = +i ? { a: k.a, b: k.b, ds: k.ds } : null; arka = false; onizle(); titre(6); tik(620); }; /* ilk öneri: kendiliğinden, renk değişince o da değişir */
EY.tkozel = () => { if (!t) return; ozelDep = !ozelDep; if (!ozelDep) t.dep = null; onizle(true); };
EY.tkdds = i => { if (!t) return; const d = depKit(S.biz); t.dep = { a: d.a, b: d.b, ds: +i, ozel: true }; arka = false; onizle(); titre(6); };
EY.tkzar = () => { if (!t) return; const R = Math.random, s_ = L => L[R() * L.length | 0]; let c; do c = s_(CIFT); while (c[0] === t.renk[0] && c[1] === t.renk[1]); t.renk = [...c]; t.forma = R() * FORMA_DESEN.length | 0; t.fm = { ...FM_VARSAYILAN, desen: s_(FDESEN)[0], n: s_([3, 5, 7, 9]), kol: s_([null, null, '1', '2']), yaka: s_(['1', '2', '2']), manset: s_(['1', '2', '2']), yan: R() < .25 ? '2' : null }; t.dep = null; ozelDep = false; t.numara = null; t.kulup = null; gercekMi = false; t.arma = { sekil: s_(SEKIL)[0], alan: s_(ALAN)[0], simge: s_(SIMGE)[0], kenar: s_(KENAR)[0], harf: s_(HARF)[0], n: s_([5, 7]) };
  arka = false; onizle(); titre(14); tik(760); };
/* 16 Ara ("oynayasım gelmedi", "gerçekçilik akmalı"): kariyerin ilk anında kadronun en güçlü oyuncusu gece stadında forma töreniyle tanıtılır.
   Yalnız görüntü; WebGL2 yoksa ya da hareket azaltılmışsa sahne açılmaz (toren.js sinemaVar). */
const yildizToreni = () => { try { const p = (K[S.biz].kadro || []).map(x => (typeof x === 'object' ? x : OYUNCU[x])).filter(Boolean).sort((a, b) => b.reyting - a.reyting)[0]; if (p && E.imzaToren && sinemaSecim() !== 'yok') setTimeout(() => E.imzaToren(p, 'Kadronun yıldızı'), 450); } catch (e) { console.error('yildizToreni', e); } };
EY.tkkaydet = async () => { if (!t) return; const L = TUML || await tumYukle(); if (L.tam) TUML = L; if (!t) return; if (!L.tam) { bildir('Ad denetlenemedi', 'Kulüp listesi açılamadı (bağlantı). Aynı adda kulüp var mı bakılamadı; biraz sonra yeniden kaydet.', true); return; } const sa = adSahibi(t.ad.trim() || S.takim.ad, L); if (sa) { if (sek !== 'takim') EY.tksek('takim'); adUyar(); $('#tkAd')?.focus(); bildir('Bu ad alınmış', `Aynı adda bir kulüp var: ${sa}. Büyük/küçük harf fark etmez; başka bir ad yaz.`, true); return; } const x = t, yer = x.kulup ? benKulupSec(x.kulup) : null; x.ad = yarimSil(x.ad).trim() || S.takim.ad; x.kisa = (yarimSil(x.kisa).trim() || kisaUret(x.ad)).toLocaleUpperCase('tr-TR'); S.takim = { ...x, renk: [...x.renk], nolar: S.takim.nolar }; kaydet(); t = null; uygula(S.takim); sayfaKapat(); if (ilkMi && E.ilkAkis) E.ilkAkis(); else E.ciz(true); if (ilkMi) yildizToreni(); titre(16); bildir('Takım hazır', `${S.takim.ad} artık her ekranda bu formayla.${yer ? ` Ligdeki öbür ${S.takim.ad} yerine ${yer} geldi.` : ''}`); };
E.sayfaKapandi = () => { if (t) { t = null; uygula(S.takim); E.ciz(false); } };
document.addEventListener('input', e => {
  if (!t) return; const rk = e.target.dataset?.rk;
  if (rk !== undefined) { const h = e.target.value.toUpperCase(); renkVer(rk, h, false); const l = e.target.closest('.rk'); l.style.setProperty('--r', h); l.classList.add('sec'); $$('button.rk', l.parentElement).forEach(b => b.setAttribute('aria-pressed', 'false')); }
  if (e.target.id === 'tkAd') { t.ad = e.target.value; if (!kisaElle) { t.kisa = kisaUret(t.ad); $('#tkKisa').value = t.kisa; } onizle(true, false); if (TUML) adUyar(); else tumYukle().then(L => { if (L.tam) TUML = L; adUyar(); }); }
  if (e.target.id === 'tkAra') { ara = e.target.value; kulupListe(); return; }
  const fr = e.target.dataset?.fr; if (fr) { t.fm = { ...fmAl(), [fr]: e.target.value.toUpperCase() }; const l = e.target.closest('.rk'); l.style.setProperty('--r', e.target.value); l.classList.add('sec'); onizle(true, false); return; }
  if (e.target.id === 'tkKisa') { kisaElle = true; t.kisa = e.target.value.toLocaleUpperCase('tr-TR'); onizle(true, false); }
});

/* ---------- oyuncuya numara: 1–99, doluysa iki oyuncu değişir ---------- */
EY.numara = id => {
  const p = OYUNCU.get(id); if (!p || p.ki !== S.biz) return; const L = numaralar(), n = L[id], sahip = {}; Object.entries(L).forEach(([k, v]) => { sahip[v] = OYUNCU.get(k); });
  sayfaAc(`<button class="kapat" data-e="oyuncu:${id}" aria-label="Geri">${IK.kapat}</button><div class="sy-ic nm-s"><h2>Numara</h2><p class="dip">${esc(p.ad)} şimdi ${n} giyiyor. Dolu numarayı seçersen iki oyuncu değişir.</p><div class="nm-l">${Array.from({ length: 99 }, (_, i) => i + 1).map(x => `<button data-e="numver:${id}:${x}" aria-pressed="${x === n}" ${sahip[x] && x !== n ? `class="dolu" aria-label="${x}, ${esc(sahip[x].ad)}"` : ''}><b>${x}</b>${sahip[x] ? `<small>${esc(soyad(sahip[x].ad))}</small>` : ''}</button>`).join('')}</div></div>`, 'numara');
};
EY.numver = a => { const i = a.lastIndexOf(':'), id = a.slice(0, i), n = +a.slice(i + 1), o = numaraVer(id, n); kaydet(); titre(14); tik(700); EY.oyuncu(id); E.ciz?.(false); bildir(`${soyad(OYUNCU.get(id).ad)} ${n} numarayı giydi`, o ? `${soyad(OYUNCU.get(o).ad)} ${numara(OYUNCU.get(o))} numaraya geçti.` : ''); };
