/* KARAR — mesaj kendi yerinde açılır: gazeteci basın odasında, mektup ofis masasında. Cevabın sonucu soyunma odasında, kayıttan ölçülerek görünür */
import { K, S, durum, esc, etkiUygula, kaydet, kisaAd, ortMoral, tr1 } from './motor.js';
import { IK } from './cizim.js';
import { arma, forma, klMi, numara } from './gorsel.js';
import { $, E, EY, canlandir, foto, sayfaAc, sayfaKapat, say, titre, dil } from './ekran.js';
import { tik } from './ses.js';

const BAS = { basin: 'Gazeteciler', taraftar: 'Taraftarlar', personel: 'Teknik ekip', yonetim: 'Yönetim kurulu', saglik: 'Sağlık ekibi', oyuncu: 'Oyuncu' };
/* 22 Ara akşam (Opus, ölçüm _olcum-22ara/yapay-tarama/gorsel_tara.py): eskiden burada künyesiz yapay mekân resmi (gercek/mekan/<yer>-desktop/mobile) basılıyordu;
   s1-ortak.css içinde #karar .kr-g zaten gizli (display:none) ama img yine de iniyordu (masa office-desktop, telefon office-mobile, ekranda hiç görünmeden).
   Pencerenin zemini odanın künyeli gerçek fotoğrafıdır; yapay resim artık hiç basılmaz. */
const resim = () => '';
let kilit = 0;
function ac(yer, html) {
  const k = $('#karar'), ilk = !k.classList.contains('acik'); k.dataset.yer = yer; k.innerHTML = resim(yer) + html; k.scrollTop = 0;
  if (ilk) { k.classList.add('acik'); document.documentElement.classList.add('karar-acik'); E.geriKur('karar'); k.focus({ preventScroll: true }); }
}
E.kararKapat = () => { const k = $('#karar'); if (!k.classList.contains('acik')) return; E.geriSil('karar'); k.classList.remove('acik'); document.documentElement.classList.remove('karar-acik'); E.ciz(false); };
EY.kararkapat = () => E.kararKapat();

E.mesajAc = id => {
  const m = S.mesajlar.find(x => x.id === id); if (!m) return; sayfaKapat(); kilit = performance.now() + 350;
  const kisi = K[S.biz].kadro.find(x => (m.oid ? x.id === m.oid : m.tur === 'oyuncu' && x.ad === m.kim)), p = m.tur === 'oyuncu' && kisi, cok = m.secenek.length > 1, basin = m.tur === 'basin', bas = kisi && m.baslik.startsWith(kisi.ad) ? `<span lang="${dil(kisi)}">${esc(kisi.ad)}</span>${esc(m.baslik.slice(kisi.ad.length))}` : esc(m.baslik);
  const metin = basin ? `<div class="kr-ekran">${kisi ? `<span class="kr-yuz">${foto(kisi)}</span>` : ''}<p class="kr-kim">${esc(BAS.basin)} soruyor</p><h2>${bas}</h2><p class="kr-metin">${esc(m.metin)}</p></div>`
    : `<div class="kr-ekran kagit"><div class="kg-bas">${arma(S.biz)}<span>${esc(p ? p.ad : BAS[m.tur] || m.kim)}</span></div><h2>${bas}</h2><p class="kr-metin">${esc(m.metin)}</p>${p ? `<div class="kg-forma">${forma(S.biz, { arka: 1, ad: kisaAd(p.ad).split(' ').pop(), no: numara(p), kl: klMi(p), dil: dil(p), w: 200 })}</div>` : `<div class="kg-muhur">${arma(S.biz)}</div>`}</div>`;
  ac(basin ? 'press' : 'office', `<button class="kapat" data-e="kararkapat" aria-label="Sonra bak">${IK.kapat}</button>${metin}
    <div class="kr-sec ${cok ? 'iki' : ''}">${m.secenek.map((x, i) => `<button class="${cok ? 'cevap' : 'hap'}" data-e="kararsec:${m.id}:${i}">${esc(x.ad)}</button>`).join('')}</div>`);
};
EY.kararsec = (arg, b) => {
  if (performance.now() < kilit) return; kilit = performance.now() + 700;
  const [id, i] = arg.split(':'), m = S.mesajlar.find(x => x.id === id); if (!m) return;
  const kd = K[S.biz].kadro, once = new Map(kd.map(p => [p.id, durum(p).moral])), o0 = ortMoral(), sec = m.secenek[+i], ozet = etkiUygula(sec.etki), o1 = ortMoral();
  S.mesajlar = S.mesajlar.filter(x => x !== m); kaydet(); titre(14); tik(760); E.ust();
  const sonraki = S.mesajlar[0];
  if (!ozet || !ozet.length) { sonraki ? E.mesajAc(sonraki.id) : E.kararKapat(); return; }
  const f = kd.map(p => ({ p, d: durum(p).moral - once.get(p.id) })).filter(x => Math.abs(x.d) > .01).sort((x, y) => Math.abs(y.d) - Math.abs(x.d) || y.p.reyting - x.p.reyting), art = f.filter(x => x.d > 0), eks = f.filter(x => x.d < 0);
  const yuz = x => `<li class="${x.d > 0 ? 'iyi' : 'kotu'}">${foto(x.p)}<b>${esc(kisaAd(x.p.ad))}</b><span>${x.d > 0 ? '+' : '−'}${Math.round(Math.abs(x.d))}</span></li>`;
  ac('locker', `<div class="kr-ekran tahta"><p class="kr-kim">“${esc(sec.ad)}”</p><h2>${f.length ? 'Soyunma odası duydu' : 'Karar verildi'}</h2>
    ${f.length ? `<div class="moral-b"><span>Takım morali</span><b id="mrS">${Math.round(o0)}</b><em class="${o1 >= o0 ? 'iyi' : 'kotu'}">${o1 >= o0 ? '+' : '−'}${tr1(Math.abs(o1 - o0))}</em><i><u style="transform:scaleX(${(o1 / 100).toFixed(3)})"></u></i></div>` : ''}
    <ul class="kr-oz">${[].concat(ozet).map(x => `<li>${esc(x).replace(/[+−]\d+(?:,\d+)?(?: ₺M)?/g, v => `<b class="${v[0] === '+' ? 'iyi' : 'kotu'}">${v}</b>`)}</li>`).join('')}</ul><ul class="yuzler">${[...art.slice(0, eks.length ? 2 : 4), ...eks.slice(0, art.length ? 2 : 4)].map(yuz).join('')}</ul></div>
    <div class="kr-sec"><button class="hap" data-e="${sonraki ? 'mesaj:' + sonraki.id : 'kararkapat'}">${sonraki ? 'Sıradaki mesaj' : 'Tamam'}</button></div>`);
  if (f.length) { say($('#mrS'), o0, o1, 900); canlandir($('.moral-b u'), [{ transform: `scaleX(${o0 / 100})` }, { transform: `scaleX(${o1 / 100})` }], { duration: 900, fill: 'both' }); }
};
/* TEK KARAR KUYRUĞU: cevap bekleyen her şey tek listede (transfer + cevaplı mesaj). Merkez, gelen kutusu ve üstteki sayaç aynı listeyi okur */
/* 22 Ara gece (Opus, kullanıcı: "kimse bir şey anlamıyor"): alt şeritteki büyük düğme her konuda "Karar ver" diyordu. Artık bekleyenin kim olduğuna göre düz eylem söyler (dg).
   Sağlık ekibinin sorusu gerçekten bir karar: o "Karar ver" kalır. Bilinmeyen tür de "Karar ver" */
const KARAR_DG = { oyuncu: 'Konuş', basin: 'Cevap ver', yonetim: 'Cevap ver', taraftar: 'Cevap ver', personel: 'Cevap ver', saglik: 'Karar ver' };
E.kararlar = () => [...(E.pazarKarar?.() || []), ...S.mesajlar.filter(m => m.secenek.length > 1).map(m => ({ e: 'mesaj:' + m.id, ik: m.tur, b: m.baslik, alt: m.kim, et: 'Karar', dg: KARAR_DG[m.tur] || 'Karar ver' }))];
E.bilgiler = () => S.mesajlar.filter(m => m.secenek.length <= 1).map(m => ({ e: 'mesaj:' + m.id, ik: m.tur, b: m.baslik, alt: m.kim, et: 'Bilgi' }));
E.kuyrukSat = x => `<button class="gs ${x.et === 'Karar' ? 'karar' : ''}" data-e="${x.e}"><span class="gi">${IK[x.ik] || IK.kutu}</span><span class="gm"><b>${esc(x.b)}</b><small>${esc(x.alt)}</small></span><em class="${x.et === 'Karar' ? 'kr' : 'bl'}">${x.et}</em><i class="ok">${IK.sag}</i></button>`;
EY.mesajlar = () => {
  const kr = E.kararlar(), bl = E.bilgiler(), bol = (ad, q) => (q.length ? `<h3 class="kys-b ${q[0].et === 'Karar' ? '' : 'bl'}">${ad} <i>${q.length}</i></h3><div class="gs-l">${q.map(E.kuyrukSat).join('')}</div>` : '');
  sayfaAc(`<button class="kapat" data-e="kapat" aria-label="Kapat">${IK.kapat}</button><div class="sy-bas"><h2>Gelen kutusu</h2></div><div class="sy-ic">${bol('Senden beklenen', kr) + bol('Haberler', bl) || '<p class="bos">Kutu boş. Yeni mesajlar maçlardan sonra gelir.</p>'}</div>`, 'kisa');
};
