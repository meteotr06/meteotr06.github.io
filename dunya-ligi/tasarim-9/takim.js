 
import { secim as sinemaSecim } from './macgiris.js?v=143066390915068';    
import { K, OYUNCU, S, enUzunSeri, esc, kaydet, kaliplar, sampiyonluk, ligKalibi, kalipDegisebilir, ligKalibiSec, benKulupSec, ayniKulupNo } from './motor.js?v=143066390915068';
import { IK } from './cizim.js?v=143066390915068';
import { kulupKit, logoYol, YAKA_TIP, DOKU_TIP, formaYT, ESIK, FDESEN, FM_VARSAYILAN, FORMA_DESEN, NUMARA_TIP, eskidenFm, formaP, pKit, depKit, depOneri, formaFark, formaKucuk, formaTuval, gozFark, kit, macKiti, numara, numaraOkunur, numaraVer, numaralar } from './gorsel.js?v=143066390915068';
import { $, $$, E, EY, bildir, canlandir, sayfaAc, sayfaKapat, soyad, titre, ITIS } from './ekran.js?v=143066390915068';
import { statCiz, statHazir, statAn } from './stat.js?v=143066390915068';
import { ALAN, HARF, KENAR, SEKIL, SIMGE, SIMGE_ODUL, armaTuval, kulupTarif, tarifTam } from './armaci.js?v=143066390915068';
import { tik } from './ses.js?v=143066390915068';

const PALET = [['Zümrüt', '#0B6E5B'], ['Yeşil', '#2E8B3A'], ['Altın', '#F2C14E'], ['Sarı', '#FFD800'], ['Turuncu', '#F57C00'], ['Kırmızı', '#C8102E'], ['Bordo', '#7B1E2B'], ['Pembe', '#E0457B'], ['Mor', '#6A1B9A'], ['Lacivert', '#12306B'], ['Gök', '#1FA4DB'], ['Beyaz', '#F5F7F7'], ['Siyah', '#14171A']];
 
const CIFT = ['0B6E5B F2C14E', 'C8102E F5F7F7', '12306B FFD800', '14171A F2C14E', '7B1E2B 1FA4DB', '6A1B9A F5F7F7', 'F57C00 14171A', '1FA4DB F5F7F7', '2E8B3A F5F7F7', 'C8102E 12306B', 'E0457B 14171A', '7B1E2B F2C14E', 'F5F7F7 C8102E', 'FFD800 14171A', '12306B F57C00', '14171A E0457B'].map(x => x.split(' ').map(h => '#' + h));
let t = null, kisaElle = false, arka = false, sek = 'takim', fpar = 'govde', gercekMi = false, ozelDep = false, giyAn = null, ilkMi = false, ara = '', ulke = null;
 
 
 
let TUM = null; const jAl = u => fetch(u, { cache: 'no-store' }).then(r => (r.ok ? r.json() : r.status === 404 ? [] : null)).catch(() => null), tumYukle = () => TUM || (TUM = Promise.all([jAl('gercek/kulup/tum.json'), jAl('gercek/kulup/tum-dunya.json')]).then(([a, b]) => { const L = [...(a || []), ...(b || [])]; L.tam = !!(a && b); if (!L.tam) TUM = null; return L; }));
const nrm = s => s.toLocaleLowerCase('tr-TR').normalize('NFD').replace(/\p{M}/gu, '').replace(/ı/g, 'i');


let TUML = null; const adAnahtar = s => nrm(String(s || '')).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();  
function adSahibi(ad, L) { const a = adAnahtar(ad); if (!a || !t) return null; const k = K.find((k, i) => i !== S.biz && adAnahtar(k.ad) === a && !(t.kulup && ayniKulupNo(k.kulup, t.kulup))); if (k) return `${k.ad} (ligde)`; const kendi = t.kulup && (L || []).find(c => c.id === t.kulup); if (kendi && adAnahtar(kendi.ad) === a) return null;   const w = (L || []).find(c => adAnahtar(c.ad) === a && c.id !== t.kulup); return w ? `${w.ad}${w.ligAd ? ` (${w.ligAd})` : ''}` : null; }
function adUyar() { const o = $('#tkAdUyari'); if (!o || !t) return; const sa = adSahibi(t.ad, TUML); o.textContent = sa ? `Bu ad alınmış: ${sa}. Başka bir ad yaz.` : ''; }
 
const birimler = s => (typeof Intl !== 'undefined' && Intl.Segmenter) ? [...new Intl.Segmenter('tr', { granularity: 'grapheme' }).segment(s)].map(x => x.segment) : Array.from(s);
const yarimSil = s => Array.from(s).filter(c => !(c.length === 1 && c >= '\uD800' && c <= '\uDFFF')).join('');
const kisaUret = ad => { const w = ad.trim().split(/\s+/).map(x => birimler(x).filter(c => /[\p{L}\p{N}]/u.test(c)).join('')).filter(Boolean); const k = w.length > 1 ? w.map(x => birimler(x)[0]).join('') : (w[0] || ''); return (birimler(k).slice(0, 3).join('') || birimler(ad.trim()).slice(0, 3).join('')).toLocaleUpperCase('tr-TR'); };
const uygula = x => { Object.assign(K[S.biz], { ad: x.ad, kisa: x.kisa, renk: [...x.renk], fm: x.fm ? { ...x.fm } : null, forma: x.forma, dep: x.dep || null, numara: x.numara || null, giy: x.giy || null, kulup: x.kulup || null, kendi: !!(x.kendi && x.kulup), arma: x.arma ? { ...x.arma } : null }); E.tema(); };

 
const SEK = [['takim', 'Takım'], ['arma', 'Arma'], ['forma', 'Forma'], ['dep', 'Deplasman']];    
 
const odulAcik = k => { const id = K[S.biz] && K[S.biz].id, ac = k === 'kupa' ? sampiyonluk(id) >= 1 : k === 'defne' ? enUzunSeri(id) >= 5 : false; if (ac && !(S.odul && S.odul[k])) S.odul = { ...(S.odul || {}), [k]: true }; return !!(ac || (S.odul && S.odul[k])); };
const bas = (h, ic, c = '') => `<div class="tk-sec ${c}" role="group" aria-label="${h}"><span>${h}</span><div>${ic}</div></div>`;
const renkS = (h, ad, se) => bas(h, PALET.map(([a, x]) => `<button class="rk" data-e="tkrenk:${ad}:${x}" style="--r:${x}" aria-label="${a}" aria-pressed="${se === x}"></button>`).join('') + (o => `<label class="rk ozel ${o ? 'sec' : ''}" style="--r:${o ? se : 'transparent'}"><input type="color" value="${se || '#0B6E5B'}" data-rk="${ad}" aria-label="${h}, özel renk"><i aria-hidden="true">${IK.arti || '+'}</i></label>`)(se && !PALET.some(p => p[1] === se)), 'yedi');
const ICERIK = {
  takim: () => `${ilkMi ? '<p class="dip">Kadroyu sen kurarsın. İstersen gerçek bir kulübün adını ve renklerini taşırsın. Her şey sonra da değişir.</p>' : ''}${kulupSec()}<div class="tk-yaz"><label><span>Takım adı</span><input id="tkAd" maxlength="18" autocomplete="off" value="${esc(t.ad)}" aria-describedby="tkAdUyari"><small id="tkAdUyari" class="tk-uyari" role="status"></small></label><label class="ks"><span>Kısa ad</span><input id="tkKisa" maxlength="3" autocomplete="off" value="${esc(t.kisa)}"></label></div>${renkS('1. renk', '0', t.renk[0])}${renkS('2. renk', '1', t.renk[1])}${gozFark(...t.renk) < 18 ? '<p class="serh tk-not">İki rengin birbirine çok yakın, desen seçilmez.</p>' : ''}${ilkMi ? '' : '<div class="tk-bastan"><p class="dip">Kurulu takımı bırakıp sıfırdan yeni takım, arma ve forma mı kurmak istiyorsun? Şimdiki kariyerin silinmez, saklanır; açılıştan geri dönersin.</p><button class="hap ince" data-e="bastan">Baştan yeni takım kur</button></div>'}`,
   
  arma: () => { const T = tarifTam(t.arma, t), k_ = (a, v, ad) => `<button class="fs ak" data-e="tkar:${a}:${v}" aria-label="${ad}" aria-pressed="${T[a] === v}"><canvas data-ar="${a}:${v}" aria-hidden="true"></canvas></button>`;
    const L = armaHazir(), ay = (a, h, ic, c = 'sab') => (armaSek === a ? bas(h, ic, c) : '');
    return `<div class="tk-arma-b"><canvas id="tkArmaB" role="img" aria-label="Armanın son hali: ${esc(t.ad)}"${t.kulup && !t.kendi && logoYol(t.kulup) ? ' hidden' : ''}></canvas>${t.kulup && !t.kendi && logoYol(t.kulup) ? `<img class="tk-arma-g" src="${esc(logoYol(t.kulup))}" alt="Şimdiki logo: ${esc(t.ad)}">` : ''}<div><b>${esc(t.ad)}</b><small>${t.kulup && !t.kendi ? 'Şimdi kulübün gerçek logosu takılı. Aşağıdan bir arma seçersen göğse o geçer.' : 'Tabloda, maçta ve formanın göğsünde bu görünür.'}</small>${t.kulup && t.kendi ? '<button class="hap ince tk-geri" data-e="tkkendi:0">Kulübün logosuna dön</button>' : ''}<canvas id="tkArmaK" class="tk-arma-k" aria-hidden="true"${t.kulup && !t.kendi && logoYol(t.kulup) ? ' hidden' : ''}></canvas></div></div>`
      + `<div class="ikili tk-s tk-as" role="group" aria-label="Arma yapma yolu"><button data-e="tkarsek:hazir" aria-pressed="${armaSek === 'hazir'}">Hazır armalar</button><button data-e="tkarsek:simge" aria-pressed="${armaSek !== 'hazir'}">Kendin düzenle</button></div>`
      + (armaSek === 'hazir' ? `<div class="tk-hz" role="group" aria-label="Hazır armalar">${L.map((x, i) => `<button class="tk-hzb" data-e="tkhazir:${i}" aria-label="Hazır arma ${armaSayfa * 8 + i + 1}" aria-pressed="${!(t.kulup && !t.kendi) && JSON.stringify(x) === JSON.stringify({ sekil: T.sekil, alan: T.alan, simge: T.simge, kenar: T.kenar, harf: T.harf, n: T.n })}"><canvas data-hz="${i}" aria-hidden="true"></canvas></button>`).join('')}</div><div class="tk-hzk"><button class="hap ince" data-e="tkhzs:-1" ${armaSayfa ? '' : 'disabled'}>Önceki 8</button><button class="hap ince" data-e="tkhzs:1">Başka 8 arma</button></div>`
        : `<div class="ikili tk-s tk-as2" role="group" aria-label="Armanın parçası">${[['simge', 'Simge'], ['sekil', 'Biçim'], ['alan', 'Desen'], ['kenar', 'Kenar']].map(([k, ad]) => `<button data-e="tkarsek:${k}" aria-pressed="${armaSek === k}">${ad}</button>`).join('')}</div>`
      + ay('sekil', 'Biçim', SEKIL.map(([k, ad]) => k_('sekil', k, ad)).join('')) + ay('alan', 'Desen', ALAN.map(([k, ad]) => k_('alan', k, ad)).join(''))
      + ay('simge', 'Simge', SIMGE.map(([k, ad]) => k_('simge', k, ad)).join('') + SIMGE_ODUL.map(([k, ad, sart]) => odulAcik(k) ? k_('simge', k, ad) : `<button class="fs ak kilit" disabled aria-label="${ad}: kilitli, ${sart}" title="${sart}"><canvas data-ar="simge:${k}" aria-hidden="true"></canvas><small>${sart}</small></button>`).join(''))
      + ay('kenar', 'Kenar', KENAR.map(([k, ad]) => k_('kenar', k, ad)).join('')) + (armaSek === 'simge' && T.simge === 'harf' ? bas('Harf', HARF.map(([k, ad]) => `<button class="yz" data-e="tkar:harf:${k}" aria-pressed="${T.harf === k}">${ad}</button>`).join('')) : ''))
      + `<p class="dip">Armanın renkleri ve adı takımındır; Takım bölümünde değişince arma da değişir.</p>`; },
  forma: () => { const kt = kit(S.biz), nm = t.numara || {}, R = [...new Set([t.renk[0], t.renk[1], '#F5F7F7', '#14171A', '#F2C14E', '#C8102E', '#1FA4DB', '#E0457B', '#F57C00'])].filter(x => numaraOkunur(kt, x)).slice(0, 6), fm = fmAl(), P = formaP(fm, t.renk), seritli = ['cubuk', 'halka'].includes(fm.desen);
    const parcalar = FPARCA.filter(([k]) => k !== 'dr' || fm.desen !== 'duz'), se = parcalar.some(([k]) => k === fpar) ? fpar : 'govde', v = fm[se] ?? null, bos = FPARCA.find(x => x[0] === se)[2];
    return `${bas('Desen', FDESEN.map(([k, ad]) => `<button class="fs" data-e="tkfd:${k}" aria-label="${ad}" aria-pressed="${fm.desen === k}"><canvas data-fd="${k}"></canvas></button>`).join(''), 'alti')}`
      + bas('Yaka', YAKA_TIP.map(([k, ad]) => `<button class="yz" data-e="tkfy:${k}" aria-pressed="${formaYT(S.biz, kt).yt === k}">${ad}</button>`).join('')) + bas('Kumaş', DOKU_TIP.map((ad, i) => `<button class="yz" data-e="tkfk:${i}" aria-pressed="${formaYT(S.biz, kt).dk === i}">${ad}</button>`).join(''))
      + (seritli ? bas('Şerit sayısı', [3, 5, 7, 9].map(n => `<button class="yz" data-e="tkfn:${n}" aria-pressed="${(fm.n || 5) === n}">${n}</button>`).join('')) : '')
      + `<div class="tk-sec"><span>Parça</span><div class="tk-fp" role="group" aria-label="Formanın parçası">${parcalar.map(([k, ad]) => `<button class="yz" data-e="tkfp:${k}" aria-pressed="${se === k}"><i class="fp-r" style="--r:${k === 'kol' && !P.kol ? P.govde : P[k] || 'transparent'}"></i>${ad}</button>`).join('')}</div></div>`
      + bas(`${FPARCA.find(x => x[0] === se)[1]} rengi`, `${bos ? `<button class="yz" data-e="tkfr:${se}:" aria-pressed="${v === null}">${bos}</button>` : ''}<button class="yz tr" data-e="tkfr:${se}:1" aria-pressed="${v === '1'}"><i class="fp-r" style="--r:${t.renk[0]}"></i>Takım 1</button><button class="yz tr" data-e="tkfr:${se}:2" aria-pressed="${v === '2'}"><i class="fp-r" style="--r:${t.renk[1]}"></i>Takım 2</button>`)
      + bas('', PALET.map(([a, x]) => `<button class="rk" data-e="tkfr:${se}:${x}" style="--r:${x}" aria-label="${a}" aria-pressed="${v === x}"></button>`).join('') + (o => `<label class="rk ozel ${o ? 'sec' : ''}" style="--r:${o ? v : 'transparent'}"><input type="color" value="${o ? v : P[se] || '#0B6E5B'}" data-fr="${se}" aria-label="${FPARCA.find(x => x[0] === se)[1]}, özel renk"><i aria-hidden="true">${IK.arti || '+'}</i></label>`)(v && v[0] === '#' && !PALET.some(q => q[1] === v)), 'yedi')
      + `<p class="dip">Takım 1 ve Takım 2 seçili parçalar, Takım bölümünde renk değişince birlikte değişir.</p>`
      + `${bas('Numara', NUMARA_TIP.map((ad, i) => `<button class="yz" data-e="tknum:tip:${i}" aria-pressed="${(nm.tip || 0) === i}">${ad}</button>`).join(''), 'dort')}${bas('Numara rengi', `<button class="yz" data-e="tknum:renk:" aria-pressed="${!nm.renk || !R.includes(nm.renk)}">Kendiliğinden</button>${R.map(x => `<button class="rk" data-e="tknum:renk:${x}" style="--r:${x}" aria-label="${PALET.find(p => p[1] === x)?.[0] || 'Takım rengi'}" aria-pressed="${nm.renk === x}"></button>`).join('')}`)}<p class="dip">Oyuncuların numarasını oyuncu sayfasından değiştirirsin.</p>`; },
  dep: () => { const L = depOneri(S.biz), d = depKit(S.biz), se = k => k.a === d.a && k.b === d.b && k.ds === d.ds, fr = formaFark(kit(S.biz), d), rk = K.map((_, i) => i).filter(i => i !== S.biz), n = rk.filter(i => { const m = macKiti(i, S.biz)[1]; return m.a === d.a && m.b === d.b && m.ds === d.ds; }).length;
    return `${bas('Önerilen', L.map((k, i) => `<button class="dp" data-e="tkdep:${i}" aria-pressed="${se(k) && !ozelDep}"><canvas data-dep="${i}"></canvas><b>${k.ad}</b></button>`).join(''), 'uc3')}<p class="st-k">${fr < ESIK ? '<b class="kotu">İç saha formana çok benziyor.</b> ' : ''}Deplasmandaki ${rk.length} maçın ${n === rk.length ? 'hepsinde' : `${n} tanesinde`} bunu giyersin.${n === rk.length ? '' : ` Öbür ${rk.length - n} maçta rakibe benzediği için başka forma giyersin.`} <button data-e="tkozel">${ozelDep ? 'Öneriye dön' : 'Kendim seçeyim'}</button></p>${ozelDep ? `${renkS('Zemin', 'a', d.a)}${renkS('Ayrıntı', 'b', d.b)}${bas('Desen', FORMA_DESEN.map((ad, i) => `<button class="fs" data-e="tkdds:${i}" aria-label="${ad}" aria-pressed="${d.ds === i}"><canvas data-dds="${i}"></canvas></button>`).join(''), 'alti')}` : ''}`; },
};
 
const FPARCA = [['govde', 'Gövde', null], ['dr', 'Desen', null], ['kol', 'Kollar', 'Desenle aynı'], ['yaka', 'Yaka', null], ['manset', 'Manşet', null], ['yan', 'Yan panel', 'Yok']];
const fmAl = () => (t.fm || (t.fm = eskidenFm(t.forma ?? 9)));
const fmDegis = ek_ => { t.fm = { ...fmAl(), ...ek_ }; arka = false; onizle(); titre(6); tik(620); };
EY.tkfd = k => { if (!t) return; fmDegis({ desen: k }); };
EY.tkfn = n => { if (!t) return; fmDegis({ n: +n }); };
EY.tkfy = k => { if (t) fmDegis({ yt: k }); };
EY.tkfk = i => { if (t) fmDegis({ dk: +i }); };


const HZ = [['kalkan', 'duz', 'lion', 'altin'], ['yuvarlak', 'duz', 'falcon', 'beyaz'], ['yuvarlakDip', 'cubuk', 'kule', 'altin'], ['sivriDip', 'kusak', 'harf', 'gumus'], ['omuzlu', 'yarim', 'stag', 'altin'], ['yuvarlak', 'halka', 'capa', 'beyaz'], ['tacli', 'cubuk', 'harf', 'altin'], ['altigen', 'duz', 'wolf', 'gumus'],
  ['kavisli', 'v', 'yildiz', 'beyaz'], ['oval', 'duz', 'horse', 'altin'], ['kalkan', 'yarim', 'top', 'beyaz'], ['rozet', 'duz', 'simsek', 'gumus'], ['yuvarlak', 'cubuk', 'harf', 'altin'], ['yuvarlakDip', 'ceyrek', 'tac', 'altin'], ['omuzlu', 'duz', 'oak', 'beyaz'], ['kalkan', 'bant', 'bridge', 'gumus'],
  ['yuvarlak', 'yarim', 'top', 'altin'], ['sivriDip', 'duz', 'kanat', 'altin'], ['kavisli', 'cubuk', 'falcon', 'beyaz'], ['altigen', 'halka', 'wheel', 'altin'], ['rozet', 'cubuk', 'lion', 'beyaz'], ['oval', 'v', 'sail', 'gumus'], ['kalkan', 'ceyrek', 'harf', 'altin'], ['tacli', 'duz', 'sunburst', 'altin']];
let armaSek = 'hazir', armaSayfa = 0;
const armaHazir = () => Array.from({ length: 8 }, (_, i) => { const no = armaSayfa * 8 + i, h = HZ[no], v = h ? { sekil: h[0], alan: h[1], simge: h[2], kenar: h[3], harf: no % 3 ? 'klasik' : 'duz', n: no % 2 ? 7 : 5 } : kulupTarif({ kulup: 'hazir' + no, ad: '' });
  if (!SIMGE.some(x => x[0] === v.simge)) v.simge = SIMGE[(no * 7) % SIMGE.length][0]; return v; });
EY.tkarsek = k => { if (!t) return; armaSek = k; icerik(); tik(560); };
EY.tkhzs = k => { if (!t) return; armaSayfa = Math.max(0, armaSayfa + +k); icerik(); titre(8); tik(620); };
EY.tkhazir = i => { if (!t) return; const v = armaHazir()[+i]; if (!v) return; t.arma = { ...v }; t.kendi = !!t.kulup; arka = false; onizle(); titre(8); tik(620); };
EY.tkkendi = v => { if (!t) return; t.kendi = v === '1' && !!t.kulup; arka = false; onizle(); titre(8); tik(620); };
EY.tkfp = k => { if (!t) return; fpar = k; icerik(); tik(560); };
EY.tkfr = a => { if (!t) return; const i = a.indexOf(':'), k = a.slice(0, i), v = a.slice(i + 1); fmDegis({ [k]: v === '' ? null : v }); };
 


const kulupDesen = c => (c.elle ? c.desen : 0);
 
const yerTutucu = c => String(c.renk[0]).toUpperCase() === '#808080' && String(c.renk[1] || '').toUpperCase() === '#FFFFFF';
const renkKaynak = c => (kulupKit(c.id) ? '' : yerTutucu(c) ? 'yok' : !c.elle ? 'tahmini' : '');
const RENK_NOT = { tahmini: 'renk tahmini', yok: 'renk verisi yok' };
const kulupSec = () => `<div class="ikili tk-ik" role="group" aria-label="Takım türü"><button data-e="tkarma:0" aria-pressed="${!gercekMi}">Kendi takımın</button><button data-e="tkarma:2" aria-pressed="${gercekMi}">Gerçek bir kulüp</button></div>${gercekMi ? `<label class="tk-ara"><span>Kulüp ara</span><input id="tkAra" autocomplete="off" placeholder="Kulüp, ülke ya da lig" value="${esc(ara)}"></label><div class="tk-kl" id="tkKl" role="group" aria-label="Kulüpler"></div><p class="dip">Ad kulübündür. Renkler kulübün forma verisinden; “renk tahmini” yazanlarda armadan ya da tahminle, “renk verisi yok” yazanlarda gri. Futbolcular senin kurduğun kadrodur.</p>` : ''}`;
function icerik() { const o = $('#tkIc'); if (!o) return; o.innerHTML = ICERIK[sek](); kucukler(); if (sek === 'takim' && gercekMi) kulupListe(); }


const ulkeAd = c => c.ligAd.split(' · ')[0], ligAdi = c => c.ligAd.split(' · ').slice(1).join(' · ');
function ulkeler(L) { const U = new Map(); for (const c of L) { const u = ulkeAd(c); if (!U.has(u)) U.set(u, { ad: u, L: [], buyuk: /^\d+$/.test(c.id) }); U.get(u).L.push(c); } return [...U.values()].sort((a, b) => b.buyuk - a.buyuk || (a.buyuk ? 0 : a.ad.localeCompare(b.ad, 'tr'))); }
const klForma = (c, w) => `<canvas data-kk="${esc(c.renk[0])}|${esc(c.renk[1] || c.renk[0])}|${kulupDesen(c)}|${esc(c.id)}" data-w="${w}" aria-hidden="true"></canvas>`;
const klLogo = c => { const u = logoYol(c.id); return u ? `<img src="${esc(u)}" alt="" loading="lazy" decoding="async">` : `<i class="kb-yok" aria-hidden="true">${esc(c.kisa || c.ad.slice(0, 3))}</i>`; };
const klDugme = (c, yer) => `<button class="kb kbl" data-e="tkkulup:${c.id}" aria-pressed="${t.kulup === c.id}">${klLogo(c)}<b>${esc(c.ad)}</b><small>${esc([yer ? c.ligAd : '', RENK_NOT[renkKaynak(c)] || ''].filter(Boolean).join(' · ')) || '&nbsp;'}</small>${klForma(c, 34)}</button>`;
async function kulupListe() {
  const L = await tumYukle(), o = $('#tkKl'); if (!o || !t) return; const q = nrm(ara.trim()); let h = '';
  if (q) { const S_ = L.filter(c => nrm(c.ad + ' ' + c.ligAd).includes(q)), G = S_.slice(0, 60); h = G.length ? G.map(c => klDugme(c, true)).join('') + (S_.length > G.length ? `<p class="dip kl-bas">${S_.length} kulüpten ilk ${G.length}. Aramayı daralt.</p>` : '') : '<p class="dip kl-bas">Bulunamadı.</p>'; }
  else {
    const U = ulkeler(L), u = ulke && U.find(x => x.ad === ulke);
    if (!u) h = `<p class="dip kl-bas">${U.length} ülke, ${L.length} kulüp. Ülkeni seç.</p>` + U.map(x => { const g = x.L.map(c => logoYol(c.id)).filter(Boolean).slice(0, 3); return `<button class="kb kbu" data-e="tkulke:${esc(x.ad)}"><b>${esc(x.ad)}</b><small>${x.L.length} kulüp</small><span class="kbu-l" aria-hidden="true">${g.map(y => `<img src="${esc(y)}" alt="" loading="lazy" decoding="async">`).join('')}</span></button>`; }).join('');
    else { const G = new Map(); for (const c of u.L) { const g = ligAdi(c); if (!G.has(g)) G.set(g, []); G.get(g).push(c); }
      h = `<button class="kl-geri" data-e="tkulke:">‹ Bütün ülkeler</button><h4 class="kl-bas">${esc(u.ad)} <small>${u.L.length} kulüp</small></h4>` + [...G].map(([g, l]) => (g ? `<h5 class="kl-bas">${esc(g)}</h5>` : '') + l.map(c => klDugme(c, false)).join('')).join(''); }
  }
  o.innerHTML = h;
  $$('#tkKl canvas[data-kk]').forEach(cv => { const W = Math.round(+cv.dataset.w * Math.min(3, devicePixelRatio || 1)), [a, b, ds, id] = cv.dataset.kk.split('|'), c = formaKucuk(kulupKit(id) || { a, b, ds: +ds }, W); cv.width = c.width; cv.height = c.height; cv.getContext('2d').drawImage(c, 0, 0); });
}
EY.tkulke = ad => { ulke = ad || null; ara = ''; const g = $('#tkAra'); if (g) g.value = ''; kulupListe().then(() => { const o = $('.tk-ara'); if (o) o.scrollIntoView({ block: 'start' }); }); titre(6); tik(620); };
function kucukler() {  
  const W = Math.round(54 * Math.min(3, devicePixelRatio || 1)), koy = (cv, kt, w = W) => { const c = formaKucuk(kt, w); cv.width = c.width; cv.height = c.height; cv.getContext('2d').drawImage(c, 0, 0); }, h = kit(S.biz), d = depKit(S.biz), L = depOneri(S.biz);
  $$('#tkIc canvas[data-ds]').forEach(c => koy(c, { a: h.a, b: h.b, ds: +c.dataset.ds })); if (t) { const P = formaP(fmAl(), t.renk); $$('#tkIc canvas[data-fd]').forEach(c => koy(c, pKit({ ...P, desen: c.dataset.fd }))); }
  $$('#tkIc canvas[data-dds]').forEach(c => koy(c, { a: d.a, b: d.b, ds: +c.dataset.dds })); $$('#tkIc canvas[data-dep]').forEach(c => koy(c, L[+c.dataset.dep], W * 2));
  if (t && sek === 'arma') { const T = { ...tarifTam(t.arma, t), renk: [...t.renk], ad: t.ad }, ciz = (cv, tr, w) => { const c = armaTuval(tr, w); cv.width = c.width; cv.height = c.height; cv.getContext('2d').drawImage(c, 0, 0); }, d_ = Math.min(3, devicePixelRatio || 1);
    $$('#tkIc canvas[data-ar]').forEach(cv => { const [a_, v] = cv.dataset.ar.split(':'); ciz(cv, { ...T, [a_]: v }, Math.round(60 * d_)); }); const b_ = $('#tkArmaB'); if (b_) ciz(b_, T, Math.round(132 * d_)); const kc_ = $('#tkArmaK'); if (kc_) ciz(kc_, T, Math.round(28 * d_)); const HL = armaHazir(); $$('#tkIc canvas[data-hz]').forEach(cv => ciz(cv, { ...HL[+cv.dataset.hz], renk: [...t.renk], ad: t.ad }, Math.round(92 * d_))); }
}

 
export function takimKurAc(ilk) {
  ilkMi = !!ilk; giyAn = null;
  if (ilk) { S.takimKuruldu = true; kaydet(); }  
  t = { forma: 9, dep: null, numara: null, ...S.takim, renk: [...S.takim.renk] }; delete t.armaS; delete t.koyu; delete t.buyuk; if (t.fm) t.fm = { ...t.fm }; if (t.arma) t.arma = { ...t.arma }; fpar = 'govde'; t.dep = t.dep ? { ...t.dep } : null; t.numara = t.numara ? { ...t.numara } : null; kisaElle = !ilk && t.kisa !== kisaUret(t.ad) && t.ad !== 'Dünya XI'; arka = false; sek = 'takim'; gercekMi = !!t.kulup; ara = ''; ozelDep = !!(t.dep && t.dep.ozel);
  sayfaAc(`${ilk ? '' : `<button class="kapat" data-e="kapat" aria-label="Kapat">${IK.kapat}</button>`}<div class="tk-sol"><div class="dolap tk-vitrin"><button id="tkDep" data-e="tksek:dep" aria-label="Deplasman forması"><canvas class="d-forma"></canvas></button><button id="tkForma" data-e="tkcevir" aria-label="Formayı çevir"><canvas class="d-forma"></canvas></button></div><canvas id="tkStat" class="tk-stat" role="img"></canvas></div>
    <div class="tk-sag"><div class="tk-bas"><h2>Takımını kur</h2></div><div class="ikili tk-s tk-sk" role="group" aria-label="Bölüm">${SEK.map(([k, a]) => `<button data-e="tksek:${k}" aria-pressed="${sek === k}">${a}</button>`).join('')}</div>
      <div class="sy-ic tk-form" id="tkIc"></div><div class="tk-alt"><button class="hap ince" data-e="tkzar">Karıştır</button><button class="hap genis" data-e="tkkaydet">${ilk ? 'Kariyere başla' : 'Kaydet'}</button></div></div>`, 'takimkur');
  onizle(true); statHazir().then(() => t && statYaz());
}


let statSon = null;
function statYaz() {
  const c = $('#tkStat'); if (!c || !c.clientWidth) return; const d = Math.min(2, devicePixelRatio || 1), w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d);
  const an = [w, h, statAn(S.biz)].join('|'); if (statSon && statSon.c === c && statSon.an === an) return;
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  const sh = 214, sw = sh * w / h; statSon = statCiz(c.getContext('2d'), S.biz, 1300 - sw / 2, 128, sw, sh, w, h) ? { c, an } : null; c.setAttribute('aria-label', `Stadın: tribün ve panolarda ${K[S.biz].ad}`);
}
async function onizle(ilk, parca = true) {
  if (!t) return; const bas_ = performance.now(), giyA = JSON.stringify([t.forma, t.fm, t.renk, t.dep, t.kulup]); if (giyAn && giyA !== giyAn) t.giy = null; giyAn = giyA;  
  uygula(t); const f = $('#tkForma canvas'), p = $('#tkDep canvas'); if (!f) return;
  const no = { arka: 1, ad: t.kisa, no: 10 }; formaTuval(f, S.biz, arka ? no : {}); formaTuval(p, S.biz, { w: 360, kt: depKit(S.biz), ...(arka ? no : {}) }); statYaz(); window.__kur = performance.now() - bas_;  
  if (!ilk) canlandir(f, [{ transform: 'scale(.965)' }, { transform: 'none' }], { duration: 260, easing: ITIS });
  E.ust(); if (parca) icerik(); else requestAnimationFrame(kucukler);
}
const don = y => { if (arka === y) return false; arka = y; $$('#tkForma canvas,#tkDep canvas').forEach(c => canlandir(c, [{ transform: 'scaleX(.2)' }, { transform: 'none' }], { duration: 340, easing: ITIS })); return true; };
EY.tkar = a => { if (!t) return; const [k, v] = a.split(':'), L = { sekil: SEKIL, alan: ALAN, simge: SIMGE.concat(SIMGE_ODUL.filter(x => odulAcik(x[0]))), kenar: KENAR, harf: HARF }[k]; if (!L || !L.some(x => x[0] === v)) return; t.arma = { ...tarifTam(t.arma, t), [k]: v }; t.kendi = !!t.kulup; arka = false; onizle(); titre(6); tik(560); };
EY.tkcevir = () => { if (!t) return; don(!arka); onizle(true, false); titre(6); };
EY.tksek = k => { if (!t) return; sek = k; $$('.tk-sk button').forEach(b => b.setAttribute('aria-pressed', b.dataset.e === 'tksek:' + k)); icerik(); const s = $('#sayfa'); if (s.scrollTop > 0 && innerWidth < 1000) s.scrollTo({ top: 0, behavior: 'smooth' }); tik(560); };
const renkVer = (ad, h, p) => { if (ad === 'a' || ad === 'b') { const d = depKit(S.biz); t.dep = { a: d.a, b: d.b, ds: d.ds, ozel: true, [ad]: h }; } else t.renk[+ad] = h; onizle(false, p); };
EY.tkrenk = a => { if (!t) return; const i = a.indexOf(':'); renkVer(a.slice(0, i), a.slice(i + 1), true); titre(6); tik(620); };
EY.tkbicim = a => { if (!t) return; const [g, v] = a.split(':'); if (g !== 'forma') return; t.forma = +v; t.fm = eskidenFm(+v); arka = false; onizle(); titre(6); tik(620); };    
EY.tknum = a => { if (!t) return; const i = a.indexOf(':'), g = a.slice(0, i), v = a.slice(i + 1); t.numara = { tip: 0, renk: null, ...t.numara, [g]: g === 'tip' ? +v : v || null }; don(true); onizle(true); titre(6); tik(620); };
EY.tkarma = k => { if (!t) return; gercekMi = k === '2'; if (!gercekMi && t.kulup) { t.kulup = null; onizle(); } else icerik(); tik(560); };    
 
EY.tkkulup = async id => { if (!t) return; const c = (await tumYukle()).find(x => x.id === id); if (!c || !t) return; Object.assign(t, { kulup: c.id, kendi: false, ad: c.ad, kisa: c.kisa, renk: [...c.renk], dep: null }); t.forma = kulupDesen(c); t.fm = eskidenFm(t.forma); kisaElle = true; ozelDep = false; arka = false; await onizle(); titre(8); tik(620); };
 
EY.tkdep = i => { if (!t) return; const k = depOneri(S.biz)[+i]; ozelDep = false; t.dep = +i ? { a: k.a, b: k.b, ds: k.ds } : null; arka = false; onizle(); titre(6); tik(620); };  
EY.tkozel = () => { if (!t) return; ozelDep = !ozelDep; if (!ozelDep) t.dep = null; onizle(true); };
EY.tkdds = i => { if (!t) return; const d = depKit(S.biz); t.dep = { a: d.a, b: d.b, ds: +i, ozel: true }; arka = false; onizle(); titre(6); };
EY.tkzar = () => { if (!t) return; const R = Math.random, s_ = L => L[R() * L.length | 0]; let c; do c = s_(CIFT); while (c[0] === t.renk[0] && c[1] === t.renk[1]); t.renk = [...c]; t.forma = R() * FORMA_DESEN.length | 0; t.fm = { ...FM_VARSAYILAN, desen: s_(FDESEN)[0], n: s_([3, 5, 7, 9]), kol: s_([null, null, '1', '2']), yaka: s_(['1', '2', '2']), manset: s_(['1', '2', '2']), yan: R() < .25 ? '2' : null }; t.dep = null; ozelDep = false; t.numara = null; t.kulup = null; gercekMi = false; t.arma = { sekil: s_(SEKIL)[0], alan: s_(ALAN)[0], simge: s_(SIMGE)[0], kenar: s_(KENAR)[0], harf: s_(HARF)[0], n: s_([5, 7]) };
  arka = false; onizle(); titre(14); tik(760); };


const yildizToreni = () => { try { const p = (K[S.biz].kadro || []).map(x => (typeof x === 'object' ? x : OYUNCU[x])).filter(Boolean).sort((a, b) => b.reyting - a.reyting)[0]; if (p && E.imzaToren && sinemaSecim() !== 'yok') setTimeout(() => E.imzaToren(p, 'Kadronun yıldızı'), 450); } catch (e) { console.error('yildizToreni', e); } };
EY.tkkaydet = async () => { if (!t) return; const L = TUML || await tumYukle(); if (L.tam) TUML = L; if (!t) return; if (!L.tam) { bildir('Ad denetlenemedi', 'Kulüp listesi açılamadı (bağlantı). Aynı adda kulüp var mı bakılamadı; biraz sonra yeniden kaydet.', true); return; } const sa = adSahibi(t.ad.trim() || S.takim.ad, L); if (sa) { if (sek !== 'takim') EY.tksek('takim'); adUyar(); $('#tkAd')?.focus(); bildir('Bu ad alınmış', `Aynı adda bir kulüp var: ${sa}. Büyük/küçük harf fark etmez; başka bir ad yaz.`, true); return; } const x = t, yer = x.kulup ? benKulupSec(x.kulup) : null; x.ad = yarimSil(x.ad).trim() || S.takim.ad; x.kisa = (yarimSil(x.kisa).trim() || kisaUret(x.ad)).toLocaleUpperCase('tr-TR'); S.takim = { ...x, renk: [...x.renk], nolar: S.takim.nolar }; kaydet(); t = null; uygula(S.takim); sayfaKapat(); if (/[?&](kur|takim)\b/.test(location.search)) { location.replace('c.html'); return; }   if (ilkMi && E.ilkAkis) E.ilkAkis(); else E.ciz(true); if (ilkMi) yildizToreni(); titre(16); bildir('Takım hazır', `${S.takim.ad} artık her ekranda bu formayla.${yer ? ` Ligdeki öbür ${S.takim.ad} yerine ${yer} geldi.` : ''}`); };
E.sayfaKapandi = () => { if (t) { t = null; uygula(S.takim); if (/[?&]takim\b/.test(location.search)) { location.replace('c.html'); return; } E.ciz(false); } };
document.addEventListener('input', e => {
  if (!t) return; const rk = e.target.dataset?.rk;
  if (rk !== undefined) { const h = e.target.value.toUpperCase(); renkVer(rk, h, false); const l = e.target.closest('.rk'); l.style.setProperty('--r', h); l.classList.add('sec'); $$('button.rk', l.parentElement).forEach(b => b.setAttribute('aria-pressed', 'false')); }
  if (e.target.id === 'tkAd') { t.ad = e.target.value; if (!kisaElle) { t.kisa = kisaUret(t.ad); $('#tkKisa').value = t.kisa; } onizle(true, false); if (TUML) adUyar(); else tumYukle().then(L => { if (L.tam) TUML = L; adUyar(); }); }
  if (e.target.id === 'tkAra') { ara = e.target.value; kulupListe(); return; }
  const fr = e.target.dataset?.fr; if (fr) { t.fm = { ...fmAl(), [fr]: e.target.value.toUpperCase() }; const l = e.target.closest('.rk'); l.style.setProperty('--r', e.target.value); l.classList.add('sec'); onizle(true, false); return; }
  if (e.target.id === 'tkKisa') { kisaElle = true; t.kisa = e.target.value.toLocaleUpperCase('tr-TR'); onizle(true, false); }
});

 
EY.numara = id => {
  const p = OYUNCU.get(id); if (!p || p.ki !== S.biz) return; const L = numaralar(), n = L[id], sahip = {}; Object.entries(L).forEach(([k, v]) => { sahip[v] = OYUNCU.get(k); });
  sayfaAc(`<button class="kapat" data-e="oyuncu:${id}" aria-label="Geri">${IK.kapat}</button><div class="sy-ic nm-s"><h2>Numara</h2><p class="dip">${esc(p.ad)} şimdi ${n} giyiyor. Dolu numarayı seçersen iki oyuncu değişir.</p><div class="nm-l">${Array.from({ length: 99 }, (_, i) => i + 1).map(x => `<button data-e="numver:${id}:${x}" aria-pressed="${x === n}" ${sahip[x] && x !== n ? `class="dolu" aria-label="${x}, ${esc(sahip[x].ad)}"` : ''}><b>${x}</b>${sahip[x] ? `<small>${esc(soyad(sahip[x].ad))}</small>` : ''}</button>`).join('')}</div></div>`, 'numara');
};
EY.numver = a => { const i = a.lastIndexOf(':'), id = a.slice(0, i), n = +a.slice(i + 1), o = numaraVer(id, n); kaydet(); titre(14); tik(700); EY.oyuncu(id); E.ciz?.(false); bildir(`${soyad(OYUNCU.get(id).ad)} ${n} numarayı giydi`, o ? `${soyad(OYUNCU.get(o).ad)} ${numara(OYUNCU.get(o))} numaraya geçti.` : ''); };
