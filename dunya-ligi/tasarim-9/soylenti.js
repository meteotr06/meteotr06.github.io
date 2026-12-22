/* SÖYLENTİ — haber uydurulmaz. Yapay kulüplerin karar kodu (js/yapay-transfer.js, js/gelen-teklif.js) ligin kopyasında ileriki haftanın tarihiyle koşar; "pencere bugün açılsa kim kimi alırdı" sorusunun cevabı söylentidir.
   YÜZDE ÖLÇÜLDÜ (15 Ara 2026, 102 ayrı lig, 12.257 rakip ve 2.429 kendi oyuncumuz tahmini): aynı uzaklıkta ve aynı süredir dolaşan söylentilerin kaçı gerçekleşti. Yeniden ölçüm: olcum/soylenti.py. Kayıt S.soylenti içinde (dl7). */
import * as M from './motor.js';
import { K, OYUNCU, S, esc, kirp, kisaAd } from './motor.js';
import { $, $$, E, EY, bildir, dil, foto, sayfaAc, sayfaKapat, ui } from './ekran.js';
import { arma } from './gorsel.js';
import { tik } from './ses.js';

const O = M.onizle, IYI = [[50, 57, 69, 69, 85], [34, 45, 50, 57, 72], [30, 34, 43, 46, 57], [26, 32, 37, 42, 49]], BIZE = { 1: 79, 2: 72, 3: 67 }, ILK = 5;
const IL = { reddediyor: 5, isteksiz: 25, kararsiz: 50, istekli: 75, cokIstekli: 95 }, IL_AD = { reddediyor: 'gitmek istemiyor', isteksiz: 'isteksiz', kararsiz: 'kararsız', istekli: 'gitmeye istekli', cokIstekli: 'gitmeyi çok istiyor' };
const DURUM = { yeni: 'Yeni', belirsiz: 'Belirsiz', guclu: 'Güçlü', resmi: 'Resmî', sogudu: 'Soğudu', olmadi: 'Olmadı' };
const acik = x => x.d === 'acik', yuzde = (x, h) => (x.tur === 'bize' ? BIZE[kirp(x.hd - h, 1, 3)] : IYI[kirp(Math.floor((O.yari() - 1 - h) / 3), 0, 3)][kirp(x.seri, 1, 5) - 1]);
export const durumu = x => (!acik(x) ? x.d : x.seri <= 1 ? 'yeni' : x.p >= 50 ? 'guclu' : 'belirsiz');

/** haftada bir kez: tahmini yeniler, gerçekleşeni ve düşeni işaretler */
function isle() {
  if (!O || S.asama === 'canli') return []; const h = O.hafta(), an = S.sezonNo + '|' + h, B = S.soylenti = S.soylenti && S.soylenti.sz === S.sezonNo ? S.soylenti : { sz: S.sezonNo, an: '', no: 0, L: [] }; if (B.an === an) return B.L;
  const ac = B.an !== '', once = B.L.filter(acik), ol = O.olan(); B.an = an; const kap = (x, d) => { x.d = d; x.son = h; };
  for (const x of once) {
    if (x.tur === 'bize') { if (ol.g.some(g => g.kime === x.al && g.y === x.y && g.h >= x.ilk)) kap(x, 'resmi'); else if (!O.yeri(x.y) || O.yeri(x.y) !== x.st || h >= x.hd) kap(x, 'olmadi'); }
    else if (ol.t.some(t => t.kimdenId === x.al && (t.gelenId || []).includes(x.y))) kap(x, 'resmi'); else if (h >= O.yari() || O.yeri(x.y) !== x.st) kap(x, 'olmadi');
  }
  const R = h < O.yari() ? /* ilk haftalarda da sayılır (süre yüzdeyi belirler), gösterilmez */ O.rakipler() : [], G = O.bize(3), yeni = (tur, q, ek) => { const v = B.L.find(x => acik(x) && x.tur === tur && x.al === q.al && x.y === q.y); if (v) { v.seri++; Object.assign(v, ek, { z: q.z, nakit: q.nakit, x: q.x }); return v; } const n = { no: ++B.no, tur, al: q.al, st: q.st, y: q.y, x: q.x, nakit: q.nakit, z: q.z, ilk: h, seri: 1, d: 'acik', ...ek }; B.L.push(n); return n; };
  const gor = new Set([...R.map(q => yeni('rakip', q, {})), ...G.slice(0, 2).map(q => yeni('bize', q, { hd: h + q.d }))]);
  B.L.filter(x => acik(x) && !gor.has(x)).forEach(x => kap(x, 'sogudu')); B.L.forEach(x => { if (acik(x)) x.p = yuzde(x, h); });
  B.L = B.L.filter(x => acik(x) || h - x.son < 3).slice(-40); B.yeni = ac; M.kaydet(); return B.L;
}
export const liste = () => isle().filter(x => x.tur === 'bize' || (acik(x) ? O.hafta() >= ILK : x.son >= ILK)).sort((a, b) => acik(b) - acik(a) || (b.tur === 'bize') - (a.tur === 'bize') || (b.p || 0) - (a.p || 0) || b.son - a.son);
E.soylentiler = liste;

const ki = id => K.findIndex(k => k.id === id), oy = x => OYUNCU.get(x.y) || M.pazar.bul(x.y), ok = '<svg viewBox="0 0 24 24" class="syl-o" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>';
const yol = x => `<span class="syl-y">${arma(ki(x.st))}${ok}${arma(ki(x.al))}<small>${esc(K[ki(x.al)].ad)}</small></span>`;
const halka = x => (acik(x) ? `<span class="syl-p"><b>%${x.p}</b><i style="--v:${x.p}%"></i></span>` : '');
const satir = x => { const p = oy(x); if (!p) return ''; return `<button class="syl ${acik(x) ? '' : 'kapali'} ${x.tur}" data-e="soylenti:${x.no}">${foto(p)}<span class="syl-m"><b lang="${dil(p)}">${esc(p.ad)}</b>${yol(x)}</span>${halka(x)}<em class="syl-d ${durumu(x)}">${DURUM[durumu(x)]}</em></button>`; };
E.soylentiListe = () => {
  if (S.asama === 'canli') return '<p class="pz-bos">Maç sürerken söylenti güncellenmez.</p>'; const L = liste(), h = O.hafta(), y = O.yari(), A = L.filter(acik), B = L.filter((x, i) => !acik(x) && L.findIndex(q => !acik(q) && q.y === x.y) === i).sort((a, b) => (b.d === 'resmi') - (a.d === 'resmi') || b.son - a.son).slice(0, 6), k = y - h;
  return `<div class="pz-say"><p role="status"><b>${A.length ? `${A.length} söylenti` : 'Şimdilik söylenti yok'}</b><small>${k > 0 ? `devre arası transferine ${k} hafta` : 'devre arası transferi bitti'}</small></p></div>${A.map(satir).join('')}${!A.length ? `<p class="pz-bos">${h < ILK ? `Kulüpler kadrolarını tartıyor. İlk söylentiler ${ILK + 1}. haftada başlar.` : 'Yeni bir gelişme olunca burada görürsün.'}</p>` : ''}${B.length ? `<h3 class="syl-h">Kapananlar</h3>${B.map(satir).join('')}` : ''}`;
};
/* Merkez GÜNDEM (22 Ara akşam): en öndeki açık söylenti (liste sırası: bize yönelik önce, sonra yüzde), yüzdesi düşük olsa da: haberdir, yapılacak iş değil.
   Cümle ek almaz (ad sonuna -i/-ı getirmek ünlü uyumu ister): "Real Madrid, Mahoney ile ilgileniyor". Yüzde ölçülmüş tablodan (IYI, BIZE). */
E.soylentiHaber = () => { if (!O || S.asama !== 'hazirlik') return null; const x = liste().find(q => acik(q) && oy(q)); if (!x) return null; const p = oy(x), bz = x.tur === 'bize';
  return { e: `soylenti:${x.no}`, b: `${esc(K[ki(x.al)].ad)}, ${bz ? 'bizim ' : ''}${esc(kisaAd(p.ad))} ile ilgileniyor`, alt: `${bz ? 'Bizim oyuncumuz' : `${esc(K[ki(x.st)]?.ad || 'Serbest')} oyuncusu`} · %${x.p} ihtimal`, p, no: x.no, yuzde: x.p }; };
/* Merkez gündemi: tek satır, en güçlü söylenti */
E.soylentiSat = () => { if (!O || S.asama !== 'hazirlik') return null; const x = liste().find(q => acik(q) && q.p >= 50 && oy(q)); if (!x) return null; const p = oy(x); return { e: `soylenti:${x.no}`, b: x.tur === 'bize' ? `${esc(K[ki(x.al)].ad)}, ${esc(kisaAd(p.ad))} peşinde` : `${esc(kisaAd(p.ad))}, ${esc(K[ki(x.al)].ad)} yolunda`, alt: `Söylenti · %${x.p} ihtimal`, sag: `<em class="kr">${DURUM[durumu(x)]}</em>`, p }; };

const cubuk = (ad, v, yazi) => `<li><span>${ad}</span><i><u style="width:${Math.round(kirp(v, 4, 100))}%"></u></i><small>${yazi}</small></li>`;
EY.soylenti = no => {
  const x = (S.soylenti?.L || []).find(q => q.no === +no), p = x && oy(x); if (!p) { bildir('Söylenti kapandı', 'Oyuncu artık ligde değil.'); return; }
  const a = K[ki(x.al)], s = K[ki(x.st)], z = x.z, h = O.hafta(), para = v => M.pazar.para(v), bize = x.tur === 'bize', as = OYUNCU.get(x.x);
  const ne = { resmi: bize ? 'Teklif geldi.' : 'Transfer oldu.', sogudu: 'Kulüp bu hafta başka seçeneğe döndü.', olmadi: bize ? 'Beklenen teklif gelmedi.' : 'Pencere kapandı, transfer olmadı.' }[x.d];
  sayfaAc(`<button class="kapat" data-e="kapat" aria-label="Kapat"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2"/></svg></button><div class="sy-ic syl-s"><div class="syl-b">${foto(p)}<div><small>${bize ? 'Oyuncuna ilgi' : 'Transfer söylentisi'}</small><h2 lang="${dil(p)}">${esc(p.ad)}</h2><p>${p.mevki} · ${p.yas} yaş · güç ${p.reyting}</p></div></div>
    <div class="syl-k"><span>${arma(ki(x.st))}<b>${esc(s.ad)}</b></span>${ok}<span>${arma(ki(x.al))}<b>${esc(a.ad)}</b></span></div>
    ${acik(x) ? `<div class="syl-g"><strong>%${x.p}</strong><span><em class="syl-d ${durumu(x)}">${DURUM[durumu(x)]}</em>${bize ? `En geç ${x.hd + 1}. haftada teklif bekleniyor` : `Devre arası transferine ${O.yari() - h} hafta`}</span></div>` : `<p class="syl-n"><em class="syl-d ${x.d}">${DURUM[x.d]}</em>${ne}</p>`}
    <ul class="syl-c">${cubuk('İhtiyaç', z.fark * 8, as ? `${esc(kisaAd(as.ad))} ilk 11'de, gücü ${z.xr}. Yeni oyuncu ${z.fark} puan güçlü.` : `İlk 11'deki oyuncudan ${z.fark} puan güçlü.`)}${cubuk('Bütçe', z.kasa > 0 ? 100 - x.nakit / z.kasa * 100 : 4, `Ayırabildiği ${para(z.kasa)}, gereken ${para(x.nakit)}.`)}${cubuk('Oyuncu', IL[z.ilgi], `${esc(kisaAd(p.ad))} ${IL_AD[z.ilgi]}.`)}${cubuk('Kulübü', z.yedek ? 85 : 30, z.yedek ? `${esc(s.ad)} için yedek oyuncu.` : `${esc(s.ad)} onu ilk 11'de oynatıyor.`)}${cubuk('Gidişat', x.seri * 20, x.seri > 1 ? `${x.seri} haftadır konuşuluyor.` : 'Bu hafta ortaya çıktı.')}</ul>
    <p class="dip">Yüzde, aynı durumdaki söylentilerin ölçülmüş gerçekleşme oranıdır.</p>${acik(x) ? (bize ? `<button class="hap ana" data-e="oyuncu:${p.id}">Oyuncuyu aç</button>` : `<button class="hap ana" data-e="masa:${p.id}">Araya gir, sen iste</button>`) : ''}</div>`, 'soylenti'); tik(700);
};
