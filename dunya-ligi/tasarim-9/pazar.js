/* TRANSFER — Seçenek 1 "Yayın Gecesi" (22 Ara, tasarim-9). Oda: yayın bandı (transfer dönemi) + kasa satırı, nereden (Ligde / Dünyada / Takip / Söylentiler),
   piyasa listesi (güç, değer, yaş, bedel sırası; mevki süzgeci sayılı), seçili oyuncunun kartı (masaüstünde yanda, telefonda alttan) ve kartta "Kadronda aynı mevki" kıyası.
   Görüşme masası (Sor → Kulüp → Oyuncu → İmza), gelen teklif ve açık artırma tasarim-7 kurallarıyla sürer. Bütün sayılar ve kurallar motorundur (motor-asil.js pazar); oda sayı uydurmaz.
   Eski oda: _eski/pazar.js.tasarim7. Değişikliklerin listesi: _kurulum/pazar.md */
import { HAT, K, MEVKI_AD, OYUNCU, S, deger, esc, kaydet, kisaAd, siradaki, tr1, ulke } from './motor.js';
import * as M from './motor.js';
import { IK } from './cizim.js';
import { arma, forma, klMi, numara } from './gorsel.js';
import { esBul } from './kars.js';
import { $, $$, E, EY, adBoy, bildir, canlandir, dil, foto, gucYaz, sayfaAc, sayfaKapat, soyad, titre, ui, yak, yasYaz } from './ekran.js';
import { kukreme, tik } from './ses.js';
import { aramaAnahtari } from '../js/arama.js'; /* arama anahtarı: oyunun tek kapısı (I/ı, aksan); yalnız saf işlev alınır */

const P = M.pazar, para = v => P.para(v), DEPO = 'dl7-pazar-v1', TAKIP = 'dl7-takip-v1';
const SUZ0 = { q: '', kaynak: 'lig', hat: '', yas: 0, enCok: 0, sirala: 'guc' };
const KAYNAK = [['lig', 'Ligde'], ['dunya', 'Dünyada'], ['takip', 'Takip'], ['soy', 'Söylentiler']];
const HATLAR = [['', 'Hepsi'], ['KL', 'Kaleci'], ['DEF', 'Defans'], ['OS', 'Orta saha'], ['HUC', 'Forvet']], YASLAR = [[21, '21 ve altı'], [25, '25 ve altı'], [30, '30 ve altı']];
const SIRALA = [['guc', 'Güç', 'Güçlüden zayıfa'], ['deger', 'Değer', 'Piyasa değeri yüksekten düşüğe'], ['yas', 'Yaş', 'Gençten yaşlıya'], ['fiyat', 'Ucuz', 'Bugünkü bedeli ucuzdan pahalıya']];
/* motorun bildiği sıralar (pazar.liste): değer sırası odada yapılır; bilinmeyen sıra adı motora GİTMEZ (karşılaştırıcısız sort modülü düşürür) */
const MOTOR_SIRA = { guc: 'guc', deger: 'guc', yas: 'yas', fiyat: 'fiyat' };
const kaynakVar = k => KAYNAK.some(([a]) => a === k) && (k !== 'soy' || !!M.onizle);
let sz = { ...SUZ0 }, adet = 40, sec = null;
try { Object.assign(sz, JSON.parse(localStorage.getItem(DEPO)) || {}); } catch { /* ilk açılış */ }
if (!kaynakVar(sz.kaynak)) sz.kaynak = 'lig';
if (!MOTOR_SIRA[sz.sirala]) sz.sirala = 'guc';
if (!HATLAR.some(([a]) => a === sz.hat)) sz.hat = '';
if (!YASLAR.some(([a]) => a === +sz.yas)) sz.yas = 0;
sz.enCok = sz.enCok ? 1 : 0; sz.q = String(sz.q || '');

/* ---------- küçük yardımcılar ---------- */
const genis = () => matchMedia('(min-width: 1000px)').matches;
const SIM_TAKIP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 3.5h11v17l-5.5-4-5.5 4z"/></svg>';
const armaK = ki => arma(ki, 's1-forma-k').replace(/alt="[^"]*"/, 'alt=""'); /* takım kimliği = forma resmi; adı yanında yazılı, ekran okuyucu iki kez okumasın */
const ligde = p => OYUNCU.has(p.id), benim = p => ligde(p) && p.ki === S.biz;
const fiyatOf = p => (!ligde(p) ? P.bedel(p) : benim(p) ? null : P.fiyat(p)); /* motorun iki fiyatı: ligdeki oyuncu bugünkü bedel, lig dışı oyuncu serbest alış bedeli */
const kulupAd = p => (ligde(p) ? K[p.ki].ad : p.kulup && p.kulup !== 'Serbest' ? p.kulup : 'Kulübü yok');
const degerYaz = p => (p.deger ? yak(deger(p.deger), !!p.reytingTahmini, 'değer') : '—'); /* gücü tahmini oyuncunun değeri de tahmindir (veri notu) */
const gucD = p => `${p.reytingTahmini ? '≈' : ''}${p.reyting}`; /* düz metin (bildirim) */
const mevkiAd = p => MEVKI_AD[p.mevki] || p.mevki;
const buyukBas = s => String(s).replace(/^./, c => c.toLocaleUpperCase('tr-TR'));
const kapaliMetin = d => buyukBas(String(d.metin || '').replace('Transfer dönemi kapalı: ', ''));

/* ---------- TAKİP LİSTESİ (22 Ara): kalıcı. Kariyerin kimliğiyle (S.tohum) ayrı anahtarda; yeni kariyerde boş başlar. Motorun kayıt dosyası değişmez ---------- */
const takipOku = () => { try { const o = JSON.parse(localStorage.getItem(TAKIP)); return o && o.no === S.tohum && Array.isArray(o.L) ? o.L.filter(x => x && x.id) : []; } catch { return []; } };
const takipte = id => takipOku().some(x => x.id === id);
EY.pztakip = id => {
  const L = takipOku(), i = L.findIndex(x => x.id === id), p = P.bul(id), ad = p ? p.ad : i >= 0 ? L[i].ad : '';
  if (i >= 0) L.splice(i, 1); else if (p) L.unshift({ id, ad: p.ad }); else return;
  try { localStorage.setItem(TAKIP, JSON.stringify({ no: S.tohum, L })); } catch { bildir('Takip listesi yazılamadı', 'Bu cihazda yer kalmamış olabilir.'); return; }
  tik(700); titre(8); bildir(i >= 0 ? 'Takipten çıkarıldı' : 'Takip listesine eklendi', i >= 0 ? kisaAd(ad) : `${kisaAd(ad)}: Transfer › Takip`);
  listeYaz(); kartTazele();
};

/* ---------- piyasa verisi: motorun listesi (pazar.liste); mevki sayıları aynı listenin satırları sayılarak ---------- */
const KIYAS = { guc: (a, b) => b.p.reyting - a.p.reyting || a.p.yas - b.p.yas, yas: (a, b) => a.p.yas - b.p.yas || b.p.reyting - a.p.reyting, fiyat: (a, b) => (a.fiyat ?? 1e9) - (b.fiyat ?? 1e9) || b.p.reyting - a.p.reyting, deger: (a, b) => (b.p.deger || 0) - (a.p.deger || 0) || b.p.reyting - a.p.reyting };
const sirala = (L, k = sz.sirala) => L.slice().sort((a, b) => KIYAS[k](a, b) || (a.p.id < b.p.id ? -1 : 1));
let dunyaSoz = null;
const dunyaYukle = () => { if (dunyaSoz) return; dunyaSoz = P.dunyaAc().then(() => { if ($('.oda-pazar')) { listeYaz(); const a = $('#pzArt'); if (a) a.innerHTML = artKart(); } }).catch(() => { dunyaSoz = null; const l = $('#pzL'); if (l) l.innerHTML = '<p class="tp-bos">Dünya oyuncuları açılamadı. Bağlantıyı denetleyip yeniden dene.</p>'; }); };
function veriAl() {
  if (sz.kaynak === 'soy') return { soy: true };
  if (sz.kaynak === 'takip') {
    const T = takipOku(), L = [], yok = []; let bekle = false;
    T.forEach(t => { const p = P.bul(t.id); if (p) L.push({ p, ki: ligde(p) ? p.ki : null, fiyat: fiyatOf(p) }); else if (!P.dunyaHazir()) bekle = true; else yok.push(t); });
    if (bekle) dunyaYukle();
    return { takip: true, L: sirala(L), yok, bekle, toplam: T.length };
  }
  const dn = sz.kaynak === 'dunya';
  if (dn && !P.dunyaHazir()) { dunyaYukle(); return { dn, yukleniyor: true }; }
  const ara = dn ? null : ligAra(sz.q);
  const r = P.liste({ q: dn ? sz.q : '', kaynak: dn ? 'dunya' : 'lig', hat: '', yas: +sz.yas || 0, enCok: sz.enCok ? Math.max(P.kasa(), 0.001) : 0, sirala: MOTOR_SIRA[sz.sirala] }, 1e9);
  const T = ara ? r.satir.filter(x => ara(x.p)) : r.satir;
  const say = { '': T.length, KL: 0, DEF: 0, OS: 0, HUC: 0 }; T.forEach(x => { const h = HAT[x.p.mevki]; say[h] = (say[h] || 0) + 1; });
  let L = sz.hat ? T.filter(x => HAT[x.p.mevki] === sz.hat) : T; if (sz.sirala === 'deger') L = sirala(L, 'deger');
  return { dn, say, L };
}
/* LİGDE ARAMA (22 Ara düzeltme): motorun araması (pazar.liste q) oyuncunun GERÇEK hayattaki kulübüne bakar. Ligde listenin kulübü oyundaki kulüptür:
   "Arsenal" yazınca oyunda Beşiktaş ve Atlético’da oynayan 2 oyuncu geliyor, oyundaki Arsenal’in 18 oyuncusu gelmiyordu (ölçüldü).
   Ligde süzgeç burada: ad + OYUNDAKİ kulüp, aynı anahtar kapısıyla; birden çok sözcükte hepsi geçmeli (motorla aynı kural).
   Dünyada sütun "Gerçek kulübü" yazar: orada motorun araması doğrudur ve ona gider. */
const ARA_AN = new Map();
const aramaMetni = p => { const ham = `${p.ad} ${K[p.ki]?.ad || ''}`, a = ARA_AN.get(p.id); if (a && a[0] === ham) return a[1]; const m = aramaAnahtari(ham); ARA_AN.set(p.id, [ham, m]); return m; };
function ligAra(q) { const parca = aramaAnahtari(q).split(/\s+/).filter(Boolean); if (!parca.length) return null; return p => { const m = aramaMetni(p); return parca.every(x => m.includes(x)); }; }

/* ---------- oda ---------- */
const satir = (x, TK, i) => {
  const p = x.p, on = p.id === sec, kl = kulupAd(p), m = esc(mevkiAd(p));
  return `<button class="tp-s${on ? ' sec' : ''}" data-e="pzsec:${esc(p.id)}" aria-pressed="${on}"${i < 10 ? ` style="--i:${i}"` : ''}>${foto(p, 's1-yuz')}<span class="tp-ad"><b lang="${dil(p)}">${esc(p.ad)}${TK.has(p.id) ? `<i class="tp-tk" title="Takipte">${SIM_TAKIP}<span class="s1-gizli">, takipte</span></i>` : ''}</b><small class="tp-m">${m} · ${esc(ulke(p.ulke))}</small><small class="tp-t">${m} · ${yasYaz(p)} yaş · ${esc(kl)}</small></span><span class="tp-kl">${x.ki != null ? armaK(x.ki) : ''}<span>${esc(kl)}</span></span><span class="tp-yas">${yasYaz(p)}</span><strong class="tp-g">${gucYaz(p)}</strong><span class="tp-d">${degerYaz(p)}</span><em class="tp-b">${x.fiyat == null ? 'Kadronda' : para(x.fiyat)}</em></button>`;
};
/* 22 Ara akşam (Opus, kullanıcı: "çok karışık"): telefonda satırda TEK fiyat (oyundaki bedel, ₺M); gerçek piyasa değeri (€) yalnız "Değer" sıralamasında
   ikinci satır olarak görünür (sıralanan sayı görünsün), kartta her zaman. Masaüstünde iki ayrı sütun aynen kalır. Ölçüm: _olcum-22ara/karisiklik/pazar_fiyat_olc.py */
const basSatir = v => `<div class="tp-th" aria-hidden="true"><span></span><span>Oyuncu</span><span class="tp-kl">${v.dn ? 'Gerçek kulübü' : 'Kulüp'}</span><span class="tp-yas">Yaş</span><span class="tp-g">Güç</span><span class="tp-d">Değer</span><span class="tp-b">Bedel</span><span class="tp-bd">${sz.sirala === 'deger' ? 'Bedel · değer' : 'Bedel'}</span></div>`;
const yokSat = t => `<div class="tp-yok"><span><b>${esc(t.ad)}</b><small>Artık piyasada değil: ligden ve dünya listesinden çıktı.</small></span><button class="s1-dugme ikincil kucuk" data-e="pztakip:${esc(t.id)}">Takipten çıkar</button></div>`;
function listeHtml(v) {
  if (v.soy) return E.soylentiListe ? E.soylentiListe() : '';
  if (v.yukleniyor) return '<p class="tp-bos" role="status">50 bin oyuncu hazırlanıyor…</p>';
  const TK = new Set(takipOku().map(x => x.id));
  if (v.takip) {
    if (!v.toplam) return '<p class="tp-bos">Takip listen boş. Bir oyuncuyu seç ve kartındaki “Takibe al” düğmesine bas: burada kalır, her hafta güncel bedeliyle görünür.</p>';
    return `${v.L.length ? basSatir(v) : ''}<div class="tp-ls${sz.sirala === 'deger' ? ' sir-deger' : ''}">${v.L.map((x, i) => satir(x, TK, i)).join('')}</div>${v.yok.map(yokSat).join('')}${v.bekle ? '<p class="tp-bos" role="status">Dünya oyuncuları yükleniyor…</p>' : ''}<p class="tp-bos">Takip listesi bu cihazda tutulur; yeni kariyerde boş başlar.</p>`;
  }
  if (!v.L.length) return '<p class="tp-bos">Bu süzgece uyan oyuncu yok. Bir süzgeci kaldırmayı dene.</p>';
  const G = v.L.slice(0, Math.min(250, adet));
  return `${basSatir(v)}<div class="tp-ls${sz.sirala === 'deger' ? ' sir-deger' : ''}">${G.map((x, i) => satir(x, TK, i)).join('')}</div>${v.L.length > G.length ? (G.length < 250 ? '<button class="s1-dugme ikincil tp-daha" data-e="pzdaha">Daha fazla göster</button>' : '<p class="tp-bos">İlk 250 oyuncu gösteriliyor. Süzgeçle daralt.</p>') : ''}`;
}
const sayHtml = v => (v.soy || v.yukleniyor ? '' : v.takip ? `<b>${v.toplam}</b> oyuncu takipte` : `<b>${v.L.length.toLocaleString('tr-TR')}</b> oyuncu · ${v.dn ? 'bedelini ödersen gelir' : 'bugünkü bedeliyle'}`);
const siraHtml = v => (v.soy ? '' : `<span class="tp-et" aria-hidden="true">Sırala</span><div class="ikili" role="group" aria-label="Sıralama">${SIRALA.map(([k, a, t]) => `<button data-e="pzsuz:sirala:${k}" aria-pressed="${sz.sirala === k}" title="${t}">${a}</button>`).join('')}</div>`);
const mevkiHtml = v => (v.say ? `<span class="tp-et" aria-hidden="true">Mevki</span>${HATLAR.map(([k, a]) => `<button data-e="pzsuz:hat:${k}" aria-pressed="${sz.hat === k}">${a}<i>${(v.say[k] || 0).toLocaleString('tr-TR')}</i></button>`).join('')}` : '');
const yasHtml = () => `<span class="tp-et" aria-hidden="true">Yaş</span>${YASLAR.map(([k, a]) => `<button data-e="pzsuz:yas:${k}" aria-pressed="${+sz.yas === k}">${a}</button>`).join('')}<button class="tp-yet" data-e="pzyeter" aria-pressed="${!!sz.enCok}">Kasamın yettiği</button>`;
const kaynakHtml = () => `<div class="ikili tp-kaynak" role="group" aria-label="Nereden">${KAYNAK.filter(([k]) => kaynakVar(k)).map(([k, a]) => `<button data-e="pzsuz:kaynak:${k}" aria-pressed="${sz.kaynak === k}">${a}${k === 'takip' ? (n => (n ? `<i class="tp-n">${n}</i>` : ''))(takipOku().length) : ''}</button>`).join('')}</div>`;
const surenler = () => E.pazarKarar().map(E.kuyrukSat).join('');
const kasaYaz = () => { const s = P.sinir(), g = P.gecmis().length; return `<p class="tp-kasa-s"><span>Kasa</span><b data-say="">${para(P.kasa())}</b></p><p class="tp-kasa-s"><span>Kadro</span><b>${s.simdi}/${s.toplam}</b></p>${(() => { const f = M.taraftarOzet ? M.taraftarOzet() : null; return f ? `<p class="tp-kasa-s" title="Taraftar ilgisi arttıkça forma satışı artar"><span>Taraftar</span><b>${Math.round(f.v)}<small>/100</small></b></p>` : ''; })()}${g ? `<button class="s1-dugme ikincil kucuk" data-e="pzgecmis">Transferlerin<i class="tp-n">${g}</i></button>` : ''}`; };
/* TRANSFER DÖNEMİ: kulüpler arası transfer yalnız yaz ve ara dönemde; serbest oyuncu her zaman (16 Ara). Bandın ikinci yarısı */
function bantHtml() {
  const d = P.donem(); let alt;
  if (d.acik && !d.tur) alt = '<span>Serbest oyuncu her zaman alınır</span>';
  else if (d.acik) { const k = d.son == null ? 0 : d.son + 1 - d.h; alt = `<b>${d.tur === 'yaz' ? 'Yaz' : 'Ara'} transfer dönemi açık</b><span>${d.son == null ? 'sezon arası' : k === 1 ? 'son hafta: bu haftadan sonra kapanır' : k + ' hafta sonra kapanır'}</span>`; }
  else alt = `<b>Transfer dönemi kapalı</b><span>${esc(kapaliMetin(d))}</span>`;
  return `<div class="s1-bant tp-bant"><h1>Transfer</h1><p class="${d.acik ? 'acik' : 'kapali'}" role="status">${alt}</p></div>`;
}
export function pazarOda() {
  const v = veriAl(); if (!sec || !P.bul(sec)) sec = v.L?.[0]?.p.id || null;
  const kart = kartHtml(sec);
  return `<div class="oda oda-pazar${suzAc ? ' suz-acik' : ''}" data-kaynak="${sz.kaynak}"><header class="tp-bas">${bantHtml()}<div id="pzKy">${kaynakHtml()}</div></header>
    <div class="tp-izgara"><div class="tp-sol"><div id="pzS" class="gs-l tp-karar">${surenler()}</div><div id="pzArt">${artKart()}</div>
      <section class="s1-panel tp-liste" aria-label="Piyasa"><div class="tp-sa"><label class="tp-q">${IK.ara}<input id="pzQ" type="search" enterkeyhint="search" autocomplete="off" spellcheck="false" placeholder="Oyuncu ya da kulüp ara" aria-label="Oyuncu ya da kulüp ara" value="${esc(sz.q)}"></label><p class="tp-say" id="pzA" role="status">${sayHtml(v)}</p><span class="tp-suz" id="pzT">${suzDugme(v)}</span><div class="tp-sira" id="pzR">${siraHtml(v)}</div></div>
        <div class="tp-c tp-cm" id="pzM" role="group" aria-label="Mevki">${mevkiHtml(v)}</div><div class="tp-c tp-cy" id="pzY" role="group" aria-label="Yaş ve bedel">${yasHtml()}</div>
        <div class="tp-l" id="pzL">${listeHtml(v)}</div>
        <p class="s1-dipnot tp-dip"><span>Değer avro (€): Transfermarkt açık verisi, oyun günceller.</span><span>Bedel ve kasa oyunun parası ₺M (milyon lira): ikisi birbirine çevrilmez.</span>${P.donem().acik ? '' : '<span>Dönem kapalıyken yalnız lig dışındaki oyuncular alınır.</span>'}</p></section></div>
      <div class="tp-sag"><div class="tp-kasa" id="pzK">${kasaYaz()}</div><aside class="s1-panel koyu tp-kart" id="pzKart" aria-label="Seçili oyuncu">${kart}</aside></div></div></div>`;
}
/* süzgeç değişince yalnız liste parçaları yeniden yazılır: arama kutusu yerinde kalır (yazarken odak kaçmaz) */
function listeYaz() {
  const o = $('.oda-pazar'); if (!o) return; const v = veriAl(), od = document.activeElement?.closest?.('.oda-pazar [data-e]')?.dataset.e;
  o.dataset.kaynak = sz.kaynak;
  [['#pzKy', kaynakHtml()], ['#pzA', sayHtml(v)], ['#pzT', suzDugme(v)], ['#pzR', siraHtml(v)], ['#pzM', mevkiHtml(v)], ['#pzY', yasHtml()], ['#pzL', listeHtml(v)]].forEach(([s, h]) => { const el = $(s); if (el) el.innerHTML = h; });
  if (od) $$('.oda-pazar [data-e]').find(b => b.dataset.e === od)?.focus({ preventScroll: true });
  /* masaüstünde kart listedeki bir oyuncuyu göstersin: seçili oyuncu süzgeçten düştüyse ilk satır seçilir */
  const ids = $$('#pzL .tp-s').map(b => b.dataset.e.slice(6));
  if (genis() && ids.length && !ids.includes(sec)) { sec = ids[0]; kartYaz(); secIsaretle(); }
}
const suzKaydet = () => { adet = 40; try { localStorage.setItem(DEPO, JSON.stringify(sz)); } catch { /* yer yok: süzgeç hatırlanmaz */ } listeYaz(); const l = $('#pzL'); if (l) l.scrollTop = 0; };
EY.pzsuz = x => {
  const [ad, v] = x.split(':');
  if (ad === 'yas') sz.yas = +sz.yas === +v ? 0 : +v; else if (ad === 'kaynak') sz.kaynak = kaynakVar(v) ? v : 'lig'; else if (ad === 'hat') sz.hat = HATLAR.some(([a]) => a === v) ? v : ''; else if (ad === 'sirala') sz.sirala = MOTOR_SIRA[v] ? v : 'guc'; else return;
  tik(700); suzKaydet();
};
EY.pzyeter = () => { sz.enCok = sz.enCok ? 0 : 1; tik(700); suzKaydet(); };
/* telefonda mevki ve yaş süzgeci bir düğmenin arkasında: liste ilk ekranda görünsün. Masaüstünde düğme yok, süzgeç hep açık */
let suzAc = false;
const suzSay = () => (sz.hat ? 1 : 0) + (sz.yas ? 1 : 0) + (sz.enCok ? 1 : 0);
function suzDugme(v) { if (!v.say) return ''; const n = suzSay(); return `<button class="s1-dugme ikincil kucuk" data-e="pzsuzac" aria-expanded="${suzAc}" aria-controls="pzM pzY">${suzAc ? 'Süzgeci kapat' : 'Süzgeç'}${n ? `<i class="tp-n">${n}</i>` : ''}</button>`; }
EY.pzsuzac = () => { suzAc = !suzAc; tik(600); const o = $('.oda-pazar'); if (!o) return; o.classList.toggle('suz-acik', suzAc); const t = $('#pzT'); if (t) { t.innerHTML = suzDugme(veriAl()); t.firstChild?.focus({ preventScroll: true }); } };
EY.pzdaha = () => { adet += 70; listeYaz(); };
let bek = 0; document.addEventListener('input', e => { if (e.target.id === 'pzQ') { clearTimeout(bek); bek = setTimeout(() => { sz.q = e.target.value; suzKaydet(); }, 130); } else if (e.target.id === 'pzN') nakitYaz(+e.target.value); });
EY.pazar = q => { sayfaKapat(); if (q) sz = { ...SUZ0, hat: q }; E.odaAc('pazar', ui.oda === 'pazar'); };
/* geçmiş: eskiden odanın altındaki pano; şimdi kasa satırındaki "Transferlerin" düğmesi */
const gecmisSat = x => `<li><span>${x.hafta + 1}. hafta</span><b>${x.alinan.length ? `${x.alinan.map(esc).join(', ')} geldi` : ''}${x.alinan.length && x.verilen.length ? ', ' : ''}${x.verilen.length ? `${x.verilen.map(esc).join(', ')} gitti` : ''}</b><em>${x.tutar ? para(x.tutar) : ''}</em>${x.artirma ? `<small>Açık artırma · ${para(x.alis)} ödendi${x.verilen.length ? ', bırakılanın satışı düşüldü' : ''}</small>` : ''}</li>`;
EY.pzgecmis = () => { const L = P.gecmis(); sayfaAc(`<button class="kapat" data-e="kapat" aria-label="Kapat">${IK.kapat}</button><div class="sy-bas"><h2>Transferlerin</h2></div><div class="sy-ic">${L.length ? `<ul class="tp-gec">${L.map(gecmisSat).join('')}</ul><p class="dip">Son ${L.length} işlem.</p>` : '<p class="dip">Henüz transfer yapmadın.</p>'}</div>`, 'tp-gecmis'); tik(700); };

/* ---------- SEÇİLİ OYUNCU KARTI: masaüstünde listenin yanında, telefonda alttan açılan sayfa ---------- */
/* 22 Ara (K-037): "Özellikler" çubukları (Hız, Hücum, Orta saha, Savunma, Kalecilik) karttan kalktı. Değerler mevki ve güçten türeyen kalıp, gerçek veri değil
   (dünya havuzunda, saha oyuncusunda mevki içinde güçle R² 0,77-0,94, artık sapma yaklaşık 2 puan; kalecide Kalecilik = güç). Oyuncu kartındaki 22 Ara kararıyla aynı (kadro.js: şablon çubuklar kartta yok) */
/* KADRONDA AYNI MEVKİ (Seçenek 3’ten): bizim kadrodaki aynı mevki (yoksa aynı bölge) güçten sıralı; aday, gelirse gireceği sıraya yerleşir */
function ayniHtml(p, ben) {
  const kd = K[S.biz].kadro.filter(q => q.id !== p.id), tam = kd.filter(q => q.mevki === p.mevki), L = (tam.length ? tam : kd.filter(q => HAT[q.mevki] === HAT[p.mevki])).sort((a, b) => b.reyting - a.reyting || a.yas - b.yas);
  const bas = tam.length ? 'Kadronda aynı mevki' : `Kadronda ${mevkiAd(p).toLocaleLowerCase('tr-TR')} yok · aynı bölge`;
  if (!L.length) return `<section class="tp-k-ay"><h3 class="s1-kucuk-bas">${esc(bas)}</h3><p class="dip">Kadronda bu bölgede oyuncu yok.</p></section>`;
  const sira = L.filter(q => q.reyting > p.reyting).length, sat = q => `<li><button data-e="oyuncu:${esc(q.id)}">${foto(q, 's1-yuz')}<span lang="${dil(q)}">${esc(q.ad)}<small>${esc(mevkiAd(q))} · ${yasYaz(q)} yaş</small></span><b>${gucYaz(q)}</b></button></li>`;
  const aday = `<li class="aday"><div>${foto(p, 's1-yuz')}<span lang="${dil(p)}">${esc(kisaAd(p.ad))}<small>gelirse ${sira + 1}. sırada</small></span><b>${gucYaz(p)}</b></div></li>`;
  const G = L.slice(0, 3).map(sat); if (!ben) G.splice(Math.min(sira, 3), 0, aday);
  const [a, b] = ben ? [0, 0] : P.katki(p, []), y1 = v => Math.round(v * 10) / 10, f = Math.round((y1(b) - y1(a)) * 10) / 10;
  const kt = ben ? '' : f ? `<p class="tp-k-katki">Gelirse en iyi 11’in taban gücü <b class="${f > 0 ? 'iyi' : 'kotu'}">${tr1(a)} → ${tr1(b)}</b></p>` : `<p class="tp-k-katki">En iyi 11’i değiştirmez: taban gücü <b>${tr1(a)}</b> kalır.</p>`;
  return `<section class="tp-k-ay"><h3 class="s1-kucuk-bas">${esc(bas)}</h3><ol>${G.join('')}</ol>${L.length > 3 ? `<p class="dip">${tam.length ? esc(mevkiAd(p)) : 'Bu bölgede'}: kadronda ${L.length} oyuncu.</p>` : ''}${kt}</section>`;
}
function kartHtml(id) {
  const p = id ? P.bul(id) : null;
  if (!p) return '<div class="tp-k tp-k-bos"><p class="s1-baslik">Oyuncu kartı</p><p class="dip">Listeden bir oyuncu seç; kartı burada açılır.</p></div>';
  const lg = ligde(p), ben = benim(p), ki = lg ? p.ki : null, r = ki != null ? K[ki].renk : ['#3a4766', '#59647f'], fy = fiyatOf(p), tk = takipte(p.id), bk = P.bekleyen(), suren = !!(bk && bk.t.istenen[0]?.id === p.id), d = P.donem();
  const ana = ben ? `<button class="s1-dugme ana tp-k-ana" data-e="oyuncu:${esc(p.id)}">${IK.oyuncu}<span>Oyuncu dosyası</span></button>`
    : S.asama === 'canli' ? '<p class="s1-not">Maç sürüyor. Transfer maç bitince yapılır.</p>'
    : lg && !d.acik && !suren ? `<p class="s1-not uyari"><span><b>Transfer dönemi kapalı.</b> ${esc(kapaliMetin(d))} Takibe alırsan dönem açılınca buradan teklif verirsin.</span></p>`
    : `<button class="s1-dugme ana tp-k-ana" data-e="masa:${esc(p.id)}">${IK.transfer}<span>${suren ? 'Görüşmeye dön' : lg ? 'Teklif masasını aç' : 'Alım masasını aç'}</span></button>`;
  const ik = [(!ben || tk) && `<button class="s1-dugme ikincil kucuk" data-e="pztakip:${esc(p.id)}" aria-pressed="${tk}">${SIM_TAKIP}<span>${tk ? 'Takipte' : 'Takibe al'}</span></button>`,
    !ben && esBul(p) && `<button class="s1-dugme ikincil kucuk" data-e="pzkars:${esc(p.id)}">${IK.takas}<span>Karşılaştır</span></button>`,
    lg && !ben && `<button class="s1-dugme ikincil kucuk" data-e="oyuncu:${esc(p.id)}">${IK.oyuncu}<span>Dosyası</span></button>`].filter(Boolean).join('');
  const dip = [p.reytingTahmini ? (p.yasTahmini ? '≈ Bu oyuncu Transfermarkt açık verisinde yok ve doğum tarihi bilinmiyor: yaşı, gücü ve değeri kulübünün ve liginin düzeyinden tahmin.' : '≈ Bu oyuncu Transfermarkt açık verisinde yok: gücü ve değeri kulübünün ve liginin düzeyinden tahmin.') : p.yasTahmini ? '≈ Doğum tarihi bilinmiyor: yaşı tahmin.' : '',
    !lg ? `${p.kulup && p.kulup !== 'Serbest' ? `Gerçek hayattaki kulübü ${esc(p.kulup)}. ` : ''}Oyunda lig dışında: bedelini ödersen kadrona katılır.` : ''].filter(Boolean);
  return `<article class="tp-k" aria-label="${esc(p.ad)}"><div class="tp-k-foto" style="--r1:${esc(r[0])};--r2:${esc(r[1])}">${foto(p, 'tp-portre')}</div>
    <div class="tp-k-ic"><p class="tp-k-ust">${ki != null ? armaK(ki) : ''}<span>${esc(mevkiAd(p))} · ${esc(ben ? `${K[S.biz].ad} (kadronda)` : kulupAd(p))}${lg ? '' : ' · lig dışı'}</span></p>
      <h2 class="${adBoy(p.ad)}" lang="${dil(p)}">${esc(p.ad)}</h2>
      <dl class="tp-k-oz"><div class="tp-k-guc"><dt>Güç</dt><dd>${gucYaz(p)}</dd></div><div><dt>Yaş</dt><dd>${yasYaz(p)}</dd></div><div><dt>Ülke</dt><dd>${esc(ulke(p.ulke))}</dd></div><div><dt>Piyasa değeri</dt><dd>${degerYaz(p)}</dd></div><div><dt>${lg ? 'Bugünkü bedeli' : 'Alış bedeli'}</dt><dd>${fy == null ? 'Kadronda' : para(fy)}</dd></div></dl>
      <div class="tp-k-e">${ana}${ik ? `<div class="tp-k-ik">${ik}</div>` : ''}</div>${ayniHtml(p, ben)}
      ${dip.map(x => `<p class="dip">${x}</p>`).join('')}</div></article>`;
}
const kartYaz = () => { const k = $('#pzKart'); if (k) { k.innerHTML = kartHtml(sec); k.scrollTop = 0; } };
const secIsaretle = () => $$('.oda-pazar .tp-s').forEach(b => { const on = b.dataset.e === 'pzsec:' + sec; b.setAttribute('aria-pressed', on); b.classList.toggle('sec', on); });
function kartAc(id) {
  sec = id; const s = $('#sayfa'), y = s.classList.contains('tp-sayfa') && s.classList.contains('acik') ? s.scrollTop : 0;
  sayfaAc(`<button class="kapat" data-e="kapat" aria-label="Kapat">${IK.kapat}</button>${kartHtml(id)}`, 'tp-sayfa'); if (y) s.scrollTop = y;
}
const kartTazele = () => { kartYaz(); secIsaretle(); const s = $('#sayfa'); if (s.classList.contains('tp-sayfa') && s.classList.contains('acik')) kartAc(sec); };
EY.pzsec = id => { sec = id; tik(600); secIsaretle(); if (genis() && $('#pzKart')) { kartYaz(); canlandir($('#pzKart .tp-k'), [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 240 }); } else kartAc(id); };
EY.pzkars = id => { const tel = !genis(); E.kars(id, tel ? () => kartAc(id) : () => sayfaKapat()); };

/* ---------- görüşme masası ---------- */
let m = null; /* {id, birak, nakit, talep, son: kulübün son cevabı, kart: Set, soz, zam, bitti} */
const pn = (baslik, ic, cls = '') => `<section class="ms-b ${cls}"><h3>${baslik}</h3>${ic}</section>`;
const serbestMi = p => !OYUNCU.has(p.id), secim = () => ({ oyuncuId: m.id, verilenId: m.birak ? [m.birak] : [], nakit: m.nakit });
const adimlar = (L, no) => `<ol class="ms-a">${L.map((a, i) => `<li class="${i < no ? 'ok' : i === no ? 'su' : ''}" ${i === no ? 'aria-current="step"' : ''}><i>${i < no ? IK.tamam : i + 1}</i>${a}</li>`).join('')}</ol>`;
const oySat = (p, alt, sag, e) => `<${e ? `button data-e="${e}"` : 'div'} class="ms-o">${foto(p)}<span><b lang="${dil(p)}">${esc(p.ad)}</b><small>${alt}</small></span>${sag || ''}</${e ? 'button' : 'div'}>`;
const uz = v => Math.round(v * 100) / 100, enCokNakit = () => { const u = P.kasa(); let a = 0, b = Math.floor(Math.max(0, u) * 100); const g = n => !P.denetle({ ...secim(), nakit: n / 100 }).length; if (b <= 0 || g(b)) return b / 100; if (!g(0)) return b / 100; while (b - a > 1) { const o = (a + b) >> 1; g(o) ? a = o : b = o; } return a / 100; };

EY.masa = (id, b, e) => {
  const p = P.bul(id); if (!p) return; if (S.asama === 'canli') { bildir('Maç sürüyor', 'Transfer maç bitince yapılır.'); return; }
  if (!serbestMi(p) && p.ki === 0) { EY.oyuncu(id, b, e); return; }
  m = { id, birak: P.oneri(p), nakit: 0, talep: null, son: null, kart: new Set(), soz: false, zam: 0, kip: '', sure: {} };
  const bk = P.bekleyen(); if (bk && bk.t.istenen[0]?.id === id) m.birak = bk.t.verilen[0]?.id || null;
  if (!serbestMi(p)) sor(); cizM(); tik(700);
};
/* Sor: kulübün açılış isteği; gideni değiştirince yeniden sorulur. Süren görüşme kaldığı yerden */
function sor() { const a = P.acik(secim()), r = a ? null : P.ilkIstek(secim()); m.son = a; m.sorun = a ? '' : r.tamam ? '' : r.sebep; m.talep = a ? a.talep : r.tamam ? r.talep : null; m.enCok = enCokNakit(); m.nakit = m.talep == null ? 0 : uz(Math.max(0, Math.min(m.enCok, m.talep * .9))); }

/* iki değer: piyasa değeri (veri, €) ve oyunun bedeli (motor, ₺M). Bedel YALNIZ güçten hesaplanır (js/ekonomi.js fiyat: 2^((güç−taban)/kat)); yaşa bağlı değil.
   Lig dışı oyuncunun bedeli serbest alış bedelidir (P.bedel): kartta, listede ve aşağıdaki "Ödeme"de ödenen sayı budur (22 Ara: burada P.fiyat yazıyordu, aynı sayfada iki ayrı bedel çıkıyordu) */
function degerler(p) {
  const [a, b] = P.katki(p, m.birak ? [m.birak] : []), y1 = v => Math.round(v * 10) / 10, f = Math.round((y1(b) - y1(a)) * 10) / 10, dis = serbestMi(p);
  return `<dl class="ms-d"><div><dt>Piyasa değeri</dt><dd>${degerYaz(p)}</dd><small>${(g => (g.length ? `${g.at(-1).h}. hafta tahmini` : 'sezon başı tahmini'))(M.degerGecmisi(p.id))}</small></div><div><dt>${dis ? 'Alış bedeli' : 'Bugünkü bedeli'}</dt><dd>${para(dis ? P.bedel(p) : P.fiyat(p))}</dd><small>${dis ? 'oyun parası: güce göre, lig dışından alış' : 'oyun parası: güce göre'}</small></div><div><dt>En iyi 11’imize katkısı</dt><dd class="${f > 0 ? 'iyi' : f < 0 ? 'kotu' : ''}">${f > 0 ? '+' : f < 0 ? '−' : ''}${tr1(Math.abs(f))}</dd><small>taban güç ${tr1(a)} → ${tr1(b)}</small></div></dl>${(q => (q ? `<button class="ms-kr" data-e="mskars">${IK.takas}<span>${esc(kisaAd(q.ad))} ile karşılaştır</span>${IK.sag}</button>` : ''))(esBul(p))}`;
}
const gidenB = (p, ad) => { const g = m.birak && OYUNCU.get(m.birak); return pn(ad, g ? oySat(g, `${esc(mevkiAd(g))} · ${yasYaz(g)} yaş · güç ${gucYaz(g)}`, '<em>Değiştir</em>', 'msgiden') : `<button class="ms-o" data-e="msgiden"><span><b>Kimse gitmiyor</b><small>Kadro ${P.sinir().simdi}/${P.sinir().toplam}</small></span><em>Seç</em></button>`); };
function gidenSec(p) {
  const s = P.sinir(), L = K[0].kadro.slice().sort((a, b) => (HAT[b.mevki] === HAT[p.mevki]) - (HAT[a.mevki] === HAT[p.mevki]) || a.reyting - b.reyting);
  return `<button class="geri" data-e="msgiden">${IK.sol} Masaya dön</button>${pn(serbestMi(p) ? 'Yerine kimi bırakacaksın?' : 'Karşılığında kimi vereceksin?', `<div class="ms-l">${s.simdi < s.toplam ? '<button class="ms-o" data-e="msver:"><span><b>Kimse</b><small>Kadroda boş yer var</small></span></button>' : ''}${L.map(q => oySat(q, `${esc(mevkiAd(q))} · ${yasYaz(q)} yaş · bugünkü bedeli ${para(P.fiyat(q))}`, `<strong>${gucYaz(q)}</strong>`, 'msver:' + q.id)).join('')}</div>`)}`;
}
const SABIR = { yuksek: 'Rahatlar', orta: 'Sabırları azalıyor', dusuk: 'Kalkmak üzereler', tukendi: 'Masadan kalktılar' };
const NEDEN = { teklif: 'Teklifini artırdığın için indiler', zaman: 'Görüşme ilerledikçe indiler', ayni: 'Teklifin öncekinden iyi değil, inmediler', taban: 'Bunun altına inmiyorlar' };
function kulupB(p) {
  if (m.sorun) return `<p class="ms-n kotu">${esc(m.sorun)}</p>`; const s = m.son, ist = m.talep, y = P.yakin(secim()) || { oran: 1, ad: 'tamam' }, pay = Math.max(0, Math.min(1, y.oran)), ver = ist < 0;
  return `${s ? `<div class="ms-u" role="img" aria-label="Kulübün sabrı: ${SABIR[s.sabir]}"><span>${esc(K[p.ki].ad)}</span><b>${SABIR[s.sabir]}</b><i>${[0, 1, 2, 3, 4, 5].map(i => `<u class="${i < Math.round(s.sabirPay * 6) ? 'd' : ''}"></u>`).join('')}</i><small>${s.tur}. teklif, en çok ${s.enCok}</small></div>` : ''}
    <div class="ms-t"><div><small>${s ? 'Son istekleri' : 'İstedikleri'}</small><b>${ver ? `${para(-ist)} üste verirler` : para(ist)}</b>${s?.degisim?.neden ? `<em>${NEDEN[s.degisim.neden.split('+')[0]] || ''}</em>` : ''}</div><div><small>Senin teklifin</small><b id="msN">${para(m.nakit)}</b><em id="msO">${YAKIN[y.ad]}</em></div></div>
    <div class="ms-y" aria-hidden="true"><i id="msY" style="transform:scaleX(${pay.toFixed(3)})"></i></div>
    ${m.enCok > 0 ? `<input type="range" id="pzN" min="0" max="${Math.max(m.enCok, .01)}" step="0.05" value="${m.nakit}" style="--v:${(m.nakit / Math.max(m.enCok, .01)).toFixed(3)}" aria-label="Ödeyeceğin bedel">` : ''}
    <p class="dip" id="msK">${kasaCumle()}</p>`;
}
const YAKIN = { tamam: 'kabul ederler', cokYakin: 'çok yakın', yakin: 'konuşulur', uzak: 'uzak, sabırları azalır', kirici: 'kırıcı, masadan kalkabilirler' };
const kasaCumle = () => { const h = P.denetle(secim()); return h.length ? `<span class="kotu">${esc(h[0])}</span>` : `Kasan ${para(P.kasa())}. Anlaşırsanız oyuncuyla konuşursun.`; };
function nakitYaz(v) { if (!m) return; m.nakit = v; const y = P.yakin(secim()) || { oran: 1, ad: 'tamam' }, pay = Math.max(0, Math.min(1, y.oran)), r = $('#pzN'); r.style.setProperty('--v', (v / Math.max(m.enCok, .01)).toFixed(3)); $('#msN').textContent = para(v); $('#msO').textContent = YAKIN[y.ad]; $('#msY').style.transform = `scaleX(${pay.toFixed(3)})`; $('#msK').innerHTML = kasaCumle(); const b = $('#msG'); if (b) b.disabled = !!P.denetle(secim()).length; }

const KART = { proje: ['Projeyi anlat', 'Hedefimizi ve kadroyu'], rol: ['Rolünü anlat', 'Sahada nerede oynayacağını'], duygu: ['İçten konuş', 'Onu neden istediğini'], para: ['İmza parası', ''] };
function oyuncuB(b) {
  const o = b.isteksiz, s = P.secenek(o), et = M.kisilikEtiketleri(o);
  return `<p class="ms-i"><b>${esc(P.ilgiAd(b.ilgi.kademe))}.</b> ${b.ilgi.sebepler.map(esc).join(' ')}</p>${et.length ? `<p class="dip">Kişiliği: ${et.map(x => esc(typeof x === 'string' ? x : x.ad)).join(', ')}</p>` : ''}
    <h3>Nasıl ikna edeceksin? <small>en çok 2 konu</small></h3><div class="ms-k">${Object.entries(KART).filter(([k]) => k !== 'para' || s.prim != null).map(([k, [a, t]]) => `<button data-e="mskart:${k}" aria-pressed="${m.kart.has(k)}"><b>${a}</b><small>${k === 'para' ? para(s.prim) : t}</small></button>`).join('')}</div>
    ${s.maas ? `<h3>Haftalık maaşı</h3><div class="ikili ms-m" role="group" aria-label="Haftalık maaş">${s.maas.map(x => `<button data-e="mszam:${x.z}" aria-pressed="${m.zam === x.z}">${M.maasYaz(x.tutar)}</button>`).join('')}</div>` : ''}
    ${s.soz ? `<button class="dg-oto" data-e="mssoz" role="switch" aria-checked="${m.soz}"><span><b>İlk 11 sözü ver</b><small>${esc(s.soz)}</small></span><i></i></button>` : ''}`;
}
/* 22 Ara SÖZLEŞME SÜRESİ (P8, ARASTIRMA-22ARA/sozlesme-suresi-imza.md): imzada bitiş yazı seçilir. Seçenekler, maaş ve yüzde motorun imzaSecenekleri'nden
   (önizleme = imzadan sonra ödenen; tek kapı). Dokunulmazsa oyuncunun istediği süre: bugünkü sonuç birebir */
const sureSec = (id, sc) => (sc.secenek.some(x => x.son === m.sure[id]) ? m.sure[id] : sc.istenen);
function sureB(id, sc, ad) {
  if (!sc || !sc.secenek.length) return ''; const v = sureSec(id, sc), x = sc.secenek.find(q => q.son === v), d = v - sc.istenen, yz = Math.round(Math.abs(x.carpan - 1) * 100);
  const fark = !d ? 'İstediği süre.' : `İstediğinden ${Math.abs(d)} sezon ${d > 0 ? 'uzun' : 'kısa'}: maaşı yüzde ${yz} ${d > 0 ? 'fazla' : 'az'}.`;
  return `${ad ? `<h3>${esc(ad)}</h3>` : ''}${sc.secenek.length > 1 ? `<div class="ikili ms-m ms-sz" role="group" aria-label="Sözleşme hangi yaza kadar">${sc.secenek.map(q => `<button data-e="mssure:${esc(id)}|${q.son}" aria-pressed="${q.son === v}">${q.son + 1}</button>`).join('')}</div>` : ''}`
    + `<dl class="gd"><div><dt>Sözleşme</dt><dd>${esc(x.bitisYazi)}</dd></div><div><dt>Haftalık maaşı</dt><dd>${M.maasYaz(x.maas)}</dd></div></dl><p class="dip">${esc([fark, sc.not].filter(Boolean).join(' '))}</p>`;
}
const bitisSecimi = () => { const z = P.ozet(), b = {}; if (z && z.sozlesme) for (const [id, sc] of Object.entries(z.sozlesme)) if (sc && sc.secenek.length) b[id] = sureSec(id, sc); return b; };
function imzaB() {
  const z = P.ozet(); if (!z) return ''; const L = [['Kulübüne ödenecek', z.nakit], ['Transfer masrafı', z.masraf], ['İmza parası', z.prim]].filter(x => Math.abs(x[1]) >= .005);
  return `<dl class="gd">${L.map(([a, v]) => `<div><dt>${v < 0 ? 'Kulübünden alınacak' : a}</dt><dd>${para(Math.abs(v))}</dd></div>`).join('')}${Object.values(z.b.ba.ikna).map(x => (x.rolSozu ? '<div><dt>İlk 11 sözü</dt><dd>verildi</dd></div>' : '')).join('')}<div class="top"><dt>Kasan</dt><dd>${para(z.once)} → ${para(z.sonra)}</dd></div></dl>`
    + (z.b.t.istenen || []).map(o => sureB(o.id, z.sozlesme && z.sozlesme[o.id], z.b.t.istenen.length > 1 ? 'Sözleşme · ' + o.ad : 'Sözleşme')).join('');
}
function cizM() {
  const p = P.bul(m.id); if (!p) { sayfaKapat(); return; } const bos = serbestMi(p), b = bos ? null : P.bekleyen(), bk = b && b.t.istenen[0].id === m.id ? b : null;
  const ust = `<button class="kapat" data-e="kapat" aria-label="Kapat">${IK.kapat}</button><div class="sy-bas ms-bas">${foto(p)}<div><h2 lang="${dil(p)}">${esc(p.ad)}</h2><p>${esc(mevkiAd(p))} · ${yasYaz(p)} yaş · ${esc(bos ? (p.kulup && p.kulup !== 'Serbest' ? p.kulup + ' · lig dışı' : 'kulübü yok') : K[p.ki].ad)}</p></div><strong>${gucYaz(p)}</strong></div>`;
  const ara = n => `<div class="sy-ic ms">${n}</div>`; let g, alt = '';
  if (m.geldi) { sayfaAc(`<button class="kapat" data-e="kapat" aria-label="Kapat">${IK.kapat}</button>${m.geldi}`, 'masa geldi'); return; }
  if (m.bitti) g = m.bitti;
  else if (m.kip === 'giden') g = gidenSec(p);
  else if (bos) { const z = P.serbestOzet(p, m.birak); g = `${adimlar(['Yerine kim', 'İmza'], 1)}${degerler(p)}${gidenB(p, 'Yerine bırakılan')}${pn('Ödeme', `<dl class="gd"><div><dt>Bedeli</dt><dd>${para(z.bedel)}</dd></div>${z.satis ? `<div><dt>Bırakılan oyuncudan gelen</dt><dd>${para(z.satis)}</dd></div>` : ''}<div class="top"><dt>Kasan</dt><dd class="${z.sonra < 0 ? 'kotu' : ''}">${para(z.once)} → ${para(z.sonra)}</dd></div></dl>`)}${z.sozlesme && z.sozlesme.secenek.length ? pn('Sözleşme', sureB(p.id, z.sozlesme)) : ''}${m.hata ? `<p class="ms-n kotu">${esc(m.hata)}</p>` : ''}`; alt = z.sonra < 0 ? '<p class="ms-n kotu ms-yok">Kasan yetmiyor: bedeli kasadan fazla.</p>' : '<button class="hap" data-e="msserbest">Kadroya kat</button>'; }
  else if (bk && bk.adim === 'oyuncu') { g = `${adimlar(['Sor', 'Kulüp', 'Oyuncu', 'İmza'], 2)}<p class="ms-n iyi">Kulübüyle ${bk.t.nakit ? `${para(Math.abs(bk.t.nakit))} bedelle ` : ''}anlaştın. Son söz oyuncunun.</p>${pn('Oyuncu', oyuncuB(bk))}${m.hata ? `<p class="ms-n kotu">${esc(m.hata)}</p>` : ''}`; alt = `<button class="hap" data-e="msikna" ${m.kart.size || m.soz || m.zam ? '' : 'disabled'}>Görüş</button><button class="ms-v" data-e="mskalk">Masadan kalk</button>`; }
  else if (bk) { const gd = m.birak && OYUNCU.get(m.birak); g = `${adimlar(['Sor', 'Kulüp', 'Oyuncu', 'İmza'], 3)}<p class="ms-n iyi">${esc(m.hata || 'Herkes razı. İmza senin.')}</p>${pn('İmzadan önce', `${gd ? `<div class="ms-g">${oySat(p, 'geliyor', `<strong>${gucYaz(p)}</strong>`)}${oySat(gd, 'gidiyor', `<strong>${gucYaz(gd)}</strong>`)}</div>` : ''}${imzaB()}`)}`; alt = `<button class="hap" data-e="msimza">İmzala</button><button class="ms-v" data-e="mskalk">Masadan kalk</button>`; }
  else { const i = P.ilgi(p.id), h = P.denetle(secim()); g = `${adimlar(['Sor', 'Kulüp', 'Oyuncu', 'İmza'], m.son ? 1 : 0)}${degerler(p)}${gidenB(p, 'Karşılığında giden')}${pn(`${esc(K[p.ki].ad)} ne istiyor?`, kulupB(p))}<p class="ms-i"><b>Oyuncu: ${esc(P.ilgiAd(i.kademe).toLocaleLowerCase('tr-TR'))}.</b> ${i.sebepler.map(esc).join(' ')}</p>${!m.hata && !P.donem().acik ? `<p class="ms-n kotu" role="status">${esc(P.donem().metin)}</p>` : ''}${m.hata ? `<p class="ms-n kotu" role="status">${esc(m.hata)}</p>` : ''}`; alt = m.sorun ? '' : `<button class="hap" id="msG" data-e="msteklif" ${h.length ? 'disabled' : ''}>Teklifi gönder</button>${m.son && m.talep > 0 && m.talep <= m.enCok ? `<button class="ms-v" data-e="mskabul">İsteklerini kabul et</button>` : ''}<button class="ms-v dar" data-e="mskalk">Kalk</button>`; }
  const y = $('#sayfa').scrollTop, ayni = $('#sayfa').classList.contains('masa') && m.kip !== 'giden'; sayfaAc(ust + ara(g) + (alt ? `<div class="ms-alt">${alt}</div>` : ''), 'masa'); if (ayni && !m.basa) $('#sayfa').scrollTop = y; m.basa = false;
}
EY.mskars = () => E.kars(m.id, () => { m.basa = true; cizM(); });
EY.msgiden = () => { m.kip = m.kip === 'giden' ? '' : 'giden'; m.basa = true; cizM(); };
EY.msver = id => { m.birak = id || null; m.kip = ''; m.hata = ''; if (!serbestMi(P.bul(m.id))) sor(); m.basa = true; cizM(); };
EY.mskart = k => { if (m.kart.has(k)) m.kart.delete(k); else if (m.kart.size < 2) m.kart.add(k); else { bildir('En çok 2 konu', 'Önce birini bırak.'); return; } tik(700); cizM(); };
EY.mszam = z => { m.zam = +z; tik(700); cizM(); }; EY.mssure = v => { const [id, son] = String(v).split('|'); m.sure[id] = +son; tik(700); cizM(); }; EY.mssoz = () => { m.soz = !m.soz; tik(700); cizM(); };
const son = (baslik, metin, iyi, dugme) => `<div class="ms-son ${iyi ? 'iyi' : 'kotu'}"><i>${iyi ? IK.tamam : IK.kapat}</i><h2>${esc(baslik)}</h2><p>${esc(metin)}</p>${dugme || ''}</div>`;
const bitir = (b, t, iyi, d) => { m.bitti = son(b, t, iyi, d || `<button class="hap" data-e="kapat">Tamam</button>`); m.basa = true; cizM(); canlandir($('.ms-son i'), [{ transform: 'scale(.4)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420 }); odaTazele(); };
/* bir işlemden sonra odanın değişen parçaları: kararlar, açık artırma, kasa, liste, seçili kart */
const odaTazele = () => {
  if (ui.oda === 'pazar' && $('.oda-pazar')) { [['#pzS', surenler()], ['#pzArt', artKart()], ['#pzK', kasaYaz()]].forEach(([s, h]) => { const el = $(s); if (el) el.innerHTML = h; }); listeYaz(); kartYaz(); }
  else E.ciz(false);
  E.ust();
};
EY.msteklif = () => {
  const p = P.bul(m.id), kl = K[p.ki].ad, r = P.teklif(secim()); titre(12); m.hata = '';
  if (r.adim === 'hata') { m.hata = r.sebep; cizM(); }
  else if (r.adim === 'karsi') { m.son = r; m.talep = r.talep; m.hata = ''; cizM(); canlandir($('.ms-t b'), [{ transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 320 }); }
  else if (r.adim === 'koptu') bitir('Görüşme koptu', `${kl}: ${r.sebep}`, false);
  else { m.basa = true; cizM(); canlandir($('.ms-n'), [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }]); odaTazele(); }
};
EY.mskabul = () => { m.nakit = Math.min(m.enCok, Math.ceil(m.talep * 100) / 100); EY.msteklif(); };
EY.msikna = () => { const r = P.ikna({ kartlar: [...m.kart], rolSozu: m.soz, maasZammi: m.zam }); titre(14); m.hata = ''; if (r.adim === 'hata') { m.hata = r.sebep; if (r.bitti) bitir('Anlaşma bozuldu', r.sebep, false); else cizM(); } else if (r.adim === 'olmadi') bitir('İkna olmadı', `${r.sebep} Gelecek hafta yeniden deneyebilirsin.`, false); else { m.hata = r.sebep; m.basa = true; cizM(); odaTazele(); } };
/* tribünün sözleri: her sayı imzadan sonraki kayıttan. En çok üçü görünür, ilk uyan önce gelir */
export function tribunSoz(p, kt, c) {
  const kd = K[S.biz].kadro, L = [], s = kd.filter(q => q.reyting > p.reyting).length + 1, ay = [...OYUNCU.values()].filter(q => q.mevki === p.mevki), ls = ay.filter(q => q.reyting > p.reyting).length + 1, es = kd.filter(q => q.id !== p.id && HAT[q.mevki] === HAT[p.mevki]).sort((a, b) => b.reyting - a.reyting)[0], g = P.gecmis().filter(x => x.alinan.length && x.tutar > 0), n = siradaki(), y1 = v => Math.round(v * 10) / 10, ad = esc(kisaAd(p.ad));
  if (s === 1 && kd.filter(q => q.reyting === p.reyting).length === 1) L.push(`Kadronun en güçlüsü artık ${ad}: ${gucYaz(p)}.`);
  if (ls <= 5 && ay.length > 10) L.push(`Ligde ${ay.length} ${esc(mevkiAd(p).toLocaleLowerCase('tr-TR'))} var, ${ls === 1 ? 'hiçbiri ondan güçlü değil' : `yalnız ${ls - 1} tanesi ondan güçlü`}.`);
  if (y1(kt[1]) > y1(kt[0])) L.push(`En iyi 11’imizin taban gücü ${tr1(kt[0])} iken ${tr1(kt[1])} oldu.`); /* 22 Ara: Kadro’daki anlık “İlk 11 gücü” ile aynı adı taşımasın (denetim takım-gücü #5) */
  if (c && c.tutar > 0 && g.length > 1 && g.every(x => x === c || x.tutar < c.tutar)) L.push(`${para(c.tutar)} verdik, bu sezonun en pahalı transferimiz.`);
  if (es && es.reyting < p.reyting) L.push(`Bu bölgede en iyimiz ${esc(kisaAd(es.ad))} ${gucYaz(es)} idi, ${ad} ${gucYaz(p)}.`);
  if (p.yas <= 21) L.push(`Daha ${yasYaz(p)} yaşında, yıllarca izleriz.`); else if (p.yas >= 33) L.push(`${yasYaz(p)} yaşında; tecrübesine ihtiyacımız vardı.`);
  if (n) L.push(`${n.kupa ? n.kupa + ' rakibi' : n.h + '. hafta rakip'} ${esc(K[n.rakip].ad)}. ${ad} sahada olsun.`);
  L.push(`Kadromuz ${kd.length} kişi oldu.`); return L.slice(0, 3);
}
const TRIB = ['Kuzey tribünü', 'Güney tribünü', 'Numaralı tribün'];
/* imza: sırtında adıyla yeni forması. İlk 11’i güçlendiren transferde tam ekran (sezonda en çok beş), ötekilerde tek satır.
   Zemin: odanın künyeli gerçek fotoğrafı (var(--s1-foto)); künyesiz eski basın odası resmi (gercek/mekan) kullanılmaz (22 Ara) */
function hosgeldin(id, kt) {
  const p = OYUNCU.get(id), c = P.gecmis()[0], say_ = S.imzaSay && S.imzaSay.sezon === S.sezon ? S.imzaSay.n : 0;
  if (!(kt && kt[1] - kt[0] > .049) || say_ >= 5) { sayfaKapat(); odaTazele(); bildir(`${kisaAd(p.ad)} kadroda`, `${mevkiAd(p)}, güç ${gucD(p)}. Kasan ${para(P.kasa())}.`); return; }
  S.imzaSay = { sezon: S.sezon, n: say_ + 1 }; kaydet(); kukreme(true);
  m.geldi = `<div class="gld"><div class="kr-g tp-gld-zemin" aria-hidden="true"></div><div class="gld-f">${forma(S.biz, { arka: 1, ad: soyad(p.ad), dil: dil(p), no: numara(p) || '', kl: klMi(p), w: 440 })}</div>
    <div class="gld-y">${arma(S.biz)}<small>Yeni transfer</small><h2 class="${adBoy(p.ad)}" lang="${dil(p)}">${esc(p.ad)}</h2><p>${esc(mevkiAd(p))} · ${yasYaz(p)} yaş · güç ${gucYaz(p)}</p><ul class="gld-t">${tribunSoz(p, kt, c).map((x, i) => `<li><small>${TRIB[i]}</small>${x}</li>`).join('')}</ul><p>${c && c.verilen.length ? `${c.verilen.map(esc).join(', ')} ayrıldı. ` : ''}Kasan ${para(P.kasa())}.</p><button class="hap" data-e="msyer:${p.id}">Kadroda gör</button></div></div>`;
  const goster = () => { cizM(); canlandir($('.gld-f'), [{ transform: 'translateY(26%) scale(.82) rotate(-5deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 620 }); canlandir($('.gld-y'), [{ transform: 'translateY(22px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 460, delay: 260 }); $$('.gld-t li').forEach((el, i) => canlandir(el, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: 620 + i * 240 })); odaTazele(); };
  (E.imzaToren?.(p) || Promise.resolve()).catch(() => 0).then(goster);
}
/* dokununca hemen geçer */
document.addEventListener('click', e => { if (!e.target.closest('#sayfa.geldi.acik .gld') || e.target.closest('button')) return; sayfaKapat(); });
const katkiOnce = () => P.katki(P.bul(m.id), m.birak ? [m.birak] : []);
EY.msimza = () => { const kt = katkiOnce(), r = P.imzala(bitisSecimi()); titre([14, 40, 22]); if (!r.tamam) { bitir('İmza atılamadı', r.sebep, false); return; } hosgeldin(m.id, kt); };
EY.msserbest = () => { const p = P.bul(m.id), kt = katkiOnce(), sc = P.serbestOzet(p, m.birak).sozlesme, r = P.serbestAl(p.id, m.birak || undefined, sc && sc.secenek.length ? sureSec(p.id, sc) : undefined); titre([14, 40, 22]); if (!r.tamam) { m.hata = r.sebep; cizM(); return; } hosgeldin(p.id, kt); };
EY.msyer = id => { sayfaKapat(); ui.kadroKip = 'liste'; E.odaAc('kadro'); EY.oyuncu(id); };
EY.mskalk = () => { const b = P.bekleyen(), bu = b && b.t.istenen[0].id === m.id, vardi = m.son || bu; if (bu) P.vazgec(); sayfaKapat(); if (vardi) bildir('Masadan kalktın', 'Para harcanmadı.'); odaTazele(); };
E.pazarSuz = () => sz;

/* ---------- gelen teklif: rakip kulüp bizim oyuncumuzu istiyor. Aynı oyuncunun teklifleri tek sayfada yan yana ---------- */
let gt = null; /* {id: oyuncumuz, ac: pazarlığı açık teklif no, ist, son} */
const kalanYaz = n => (n > 1 ? `${n} hafta geçerli` : 'bu hafta son');
const teklifler = id => P.gelen.liste().filter(x => x.Y.id === id).sort((a, b) => b.nakit - a.nakit || a.no - b.no), kiOf = t => K.findIndex(k => k.id === t.id);
function gelenKart(x) {
  const c = kiOf(x.al), [a, b] = P.gelen.etki(x.Y, x.X), y1 = v => Math.round(v * 10) / 10, f = Math.round((y1(b) - y1(a)) * 10) / 10, acik = gt.ac === x.no, tavan = acik ? P.gelen.tavan(x.no) : 0;
  const verdi = [x.X && `<button class="ms-o" data-e="oyuncu:${x.X.id}">${foto(x.X)}<span><b lang="${dil(x.X)}">${esc(x.X.ad)}</b><small>${esc(mevkiAd(x.X))} · ${yasYaz(x.X)} yaş</small></span><strong>${gucYaz(x.X)}</strong></button>`].filter(Boolean).join('');
  return `<section class="gt-k"><header>${arma(c)}<div><b>${esc(K[c].ad)}</b><small>${kalanYaz(x.kalan)}</small></div><strong>${para(x.nakit)}</strong></header>${verdi ? `<h3>Üstüne verdikleri oyuncu</h3>${verdi}` : '<p class="dip">Yalnız para veriyorlar, yerine kimse gelmiyor.</p>'}
    <dl class="gd">${x.X ? `<div><dt>Para ve oyuncunun toplam değeri</dt><dd>${para(x.nakit + P.fiyat(x.X))}</dd></div>` : ''}<div><dt>Kasana girecek</dt><dd>${para(P.gelen.net(x.no))}</dd></div><div><dt>En iyi 11’in taban gücü</dt><dd class="${f > 0 ? 'iyi' : f < 0 ? 'kotu' : ''}">${tr1(a)} → ${tr1(b)}</dd></div><div><dt>${esc(kisaAd(x.Y.ad))} gitmeye</dt><dd>${esc(P.ilgiAd(x.ilgi.kademe).toLocaleLowerCase('tr-TR'))}</dd></div></dl>
    ${acik ? `<div class="ms-t"><div><small>Önerdikleri</small><b>${para(x.nakit)}</b></div><div><small>Senin istediğin</small><b id="gtN">${para(gt.ist)}</b></div></div>${tavan > x.nakit + .049 ? `<input type="range" id="gtI" min="${x.nakit}" max="${tavan}" step="0.05" value="${gt.ist}" style="--v:${((gt.ist - x.nakit) / (tavan - x.nakit)).toFixed(3)}" aria-label="İstediğin para">` : '<p class="dip">Kasaları daha fazlasına yetmiyor.</p>'}${x.tur ? `<div class="ms-u"><span>${esc(K[c].ad)}</span><b>${SABIR[x.sabir]}</b><i>${[0, 1, 2, 3, 4, 5].map(i => `<u class="${i < Math.round(x.sabirPay * 6) ? 'd' : ''}"></u>`).join('')}</i><small>${x.tur}. istek, en çok ${x.enCokTur}</small></div>` : ''}` : ''}
    ${gt.son && gt.son.no === x.no ? `<p class="ms-n ${gt.son.iyi ? 'iyi' : 'kotu'}" role="status">${esc(gt.son.yazi)}</p>` : ''}
    <div class="gt-d">${acik && tavan > x.nakit + .049 ? `<button class="hap" data-e="gtgonder:${x.no}" ${gt.ist > x.nakit ? '' : 'disabled'}>İsteğini gönder</button><button class="ms-v" data-e="gtac:${x.no}">Vazgeç</button>` : `<button class="hap" data-e="gtkabul:${x.no}">Kabul et</button>${acik ? '' : `<button class="ms-v" data-e="gtac:${x.no}">Daha çok iste</button>`}<button class="ms-v" data-e="gtred:${x.no}">Reddet</button>`}</div></section>`;
}
function cizG() {
  const p = OYUNCU.get(gt.id), L = p ? teklifler(gt.id) : []; if (!L.length) { sayfaKapat(); return; } const y = $('#sayfa').classList.contains('gelen') ? $('#sayfa').scrollTop : 0;
  sayfaAc(`<button class="kapat" data-e="kapat" aria-label="Kapat">${IK.kapat}</button><div class="sy-bas ms-bas">${foto(p)}<div><h2 lang="${dil(p)}">${esc(p.ad)}</h2><p>${L.length > 1 ? `${L.length} kulüp istiyor` : 'Bir kulüp istiyor'} · bugünkü bedeli ${para(P.fiyat(p))}</p></div><strong>${gucYaz(p)}</strong></div><div class="sy-ic ms">${L.map(gelenKart).join('')}</div>`, 'masa gelen'); $('#sayfa').scrollTop = y;
}
EY.gelen = id => { if (S.asama === 'canli') { bildir('Maç sürüyor', 'Teklife maç bitince bakarsın.'); return; } gt = { id, ac: 0, ist: 0, son: null }; cizG(); tik(700); };
EY.gtac = no => { const x = teklifler(gt.id).find(q => q.no === +no); if (!x) { cizG(); return; } gt.ac = gt.ac === +no ? 0 : +no; gt.ist = uz(Math.min(P.gelen.tavan(+no), x.nakit * 1.15)); gt.son = null; cizG(); };
EY.gtgonder = no => {
  const r = P.gelen.iste(+no, gt.ist); titre(12); if (r.sonuc === 'koptu') { bildir('Teklif geri çekildi', r.sebep); gt.ac = 0; cizG(); odaTazele(); return; }
  gt.son = { no: +no, iyi: r.sonuc === 'kabul' || r.sonuc === 'artirdi', yazi: r.sonuc === 'artirdi' ? `${r.sebep} Yeni önerileri ${para(r.nakit)}.` : r.sebep }; if (r.sonuc === 'kabul') gt.ac = 0; else if (r.nakit != null) gt.ist = uz(Math.max(gt.ist, r.nakit)); cizG(); odaTazele();
};
EY.gtred = no => { const x = teklifler(gt.id).find(q => q.no === +no); P.gelen.reddet(+no); tik(520); if (x) bildir('Teklif reddedildi', `${kisaAd(x.Y.ad)} sende kalıyor.`); cizG(); odaTazele(); };
EY.gtkabul = no => {
  const x = teklifler(gt.id).find(q => q.no === +no), ad = x && kisaAd(x.Y.ad), n = x && P.gelen.net(+no), r = P.gelen.kabul(+no); titre([14, 40, 22]);
  if (!r.tamam) { gt.son = { no: +no, iyi: false, yazi: r.sebep }; cizG(); if (!teklifler(gt.id).length) bildir('Anlaşma olmadı', r.sebep); odaTazele(); return; }
  if (r.imza) { sayfaKapat(); bildir(`${ad} satıldı`, `Kasana ${para(n)} girdi.`); odaTazele(); return; } odaTazele(); EY.masa(r.istenen);
};
document.addEventListener('input', e => { if (e.target.id !== 'gtI' || !gt) return; gt.ist = +e.target.value; const r = e.target; r.style.setProperty('--v', ((gt.ist - +r.min) / Math.max(.01, +r.max - +r.min)).toFixed(3)); $('#gtN').textContent = para(gt.ist); const b = $('[data-e^="gtgonder:"]'); if (b) b.disabled = !(gt.ist > +r.min); });
/* tek karar kuyruğu: transferden gelen kararlar. Aynı oyuncunun teklifleri tek satır. Kulüpler tam adıyla (kısaltma yok) */
E.pazarKarar = () => {
  if (!P || !M.KOPRU || S.asama === 'canli') return []; const L = [], b = P.bekleyen(), G = new Map();
  if (b && b.t.istenen[0]) { const p = b.t.istenen[0]; L.push({ e: 'masa:' + p.id, ik: 'transfer', b: `${K[p.ki].ad} ile anlaştın`, alt: `${kisaAd(p.ad)} ${b.adim === 'oyuncu' ? 'ikna bekliyor' : 'imza bekliyor'}, bu hafta sonuna kadar`, et: 'Karar', son: 1, dg: b.adim === 'oyuncu' ? 'İkna et' : 'İmzaya git' }); }
  P.gelen.liste().forEach(x => { if (!G.has(x.Y.id)) G.set(x.Y.id, []); G.get(x.Y.id).push(x); });
  for (const g of G.values()) { g.sort((x, y) => y.nakit - x.nakit); const kl = g.map(x => K[kiOf(x.al)]).filter(Boolean), k = Math.min(...g.map(x => x.kalan)); L.push({ e: 'gelen:' + g[0].Y.id, ik: 'takas', dg: 'Teklife bak', b: `${kisaAd(g[0].Y.ad)} için ${g.length > 1 ? `${g.length} teklif` : 'teklif var'}`, alt: `${kl.map(x => x.ad).join(', ')} · ${g.length > 1 ? 'en çok ' : ''}${para(g[0].nakit)} · ${k > 1 ? `${k} hafta` : 'bu hafta son'}`, et: 'Karar', son: k <= 1 ? 1 : 0 }); }
  return L;
};
export const pazarAcik = !!P;

/* ---------- AÇIK ARTIRMA (16 Ara): haftada bir serbest oyuncu. Kurallar js/artirma.js (kaynaklı): 30 sn, son 10 sn'de gelen teklif sayacı 10 sn'ye çeker,
   asgari artış %5 (en az 0,1). Kazanan serbest alım kapısından geçer. Sayfayı kapatırsan artırma yapay kulüpler arasında biter (en yüksek teklif geri alınmaz). */
const AT = () => P.artirma;
function artKart() {
  const z = AT().lot(), bas = (alt, d = '') => `<section class="s1-panel tp-art"><div class="tp-art-y"><b><span class="tp-art-e">Açık artırma</span></b><small>${alt}</small></div>${d}</section>`;
  if (!z) return bas('Bu haftanın oyuncusu dünya listesinden seçilir.', '<button class="s1-dugme kucuk" data-e="artac">Göster</button>');
  if (z.durum === 'yok') return bas('Bu hafta artırmaya çıkan oyuncu yok.');
  const o = z.o, s = z.sonuc || {};
  if (z.durum === 'bitti') return `<section class="s1-panel tp-art">${foto(o, 's1-yuz')}<div class="tp-art-y"><b><span class="tp-art-e">Açık artırma bitti</span> <span lang="${dil(o)}">${esc(o.ad)}</span></b><small>${!s.kazanan ? 'Satılmadı' : `${esc(AT().ad(s.kazanan))} ${s.kazanan === 'ben' ? 'aldın' : 'aldı'} · ${para(s.fiyat)}${s.tamam ? '' : ' · transfer olmadı'}`}</small></div></section>`;
  return `<section class="s1-panel tp-art">${foto(o, 's1-yuz')}<div class="tp-art-y"><b><span class="tp-art-e">Açık artırma</span> <span lang="${dil(o)}">${esc(o.ad)}</span></b><small>${esc(mevkiAd(o))} · ${yasYaz(o)} yaş · güç ${gucYaz(o)} · açılış ${para(z.acilis)} · ${AT().ilgi()} kulüp ilgileniyor</small></div><button class="s1-dugme kucuk" data-e="artkatil">Katıl</button></section>`;
}
EY.artac = async () => { const b = $('#pzArt [data-e=artac]'); if (b) { b.disabled = true; b.textContent = 'Yükleniyor…'; } try { await P.dunyaAc(); } catch { bildir('Dünya listesi açılamadı', 'Bağlantıyı denetleyip yeniden dene.'); } const pa = $('#pzArt'); if (pa) pa.innerHTML = artKart(); };
let ar = null;
const artBas = o => `<header class="ar-b">${foto(o, 'ar-f')}<div><small>Açık artırma</small><b lang="${dil(o)}">${esc(o.ad)}</b><small>${esc(mevkiAd(o))} · ${yasYaz(o)} yaş · güç ${gucYaz(o)}</small></div></header>`;
EY.artkatil = () => { const z = AT().lot(); if (!z || z.durum !== 'acik' || AT().canli()) return; const s = P.sinir(); ar = { birak: s.simdi < s.toplam ? null : P.oneri(z.o) || null, hata: '' }; artSec(); tik(700); };
EY.artbir = id => { if (!ar) return; ar.birak = id || null; ar.hata = ''; artSec(); };
function artSec() {
  const z = AT().lot(), o = z.o, s = P.sinir(), L = K[0].kadro.slice().sort((a, b) => (HAT[b.mevki] === HAT[o.mevki]) - (HAT[a.mevki] === HAT[o.mevki]) || a.reyting - b.reyting);
  sayfaAc(`<button class="kapat" data-e="kapat" aria-label="Kapat">${IK.kapat}</button><div class="sy-ic ar-c">${artBas(o)}<p class="dip">Açılış ${para(z.acilis)}. Her teklif en az %5 artırır. Son 10 saniyede gelen teklif sayacı 10 saniyeye çeker. Kazanırsan bedel kasandan düşer.</p>
    ${pn('Yerine kimi bırakacaksın?', `<div class="ms-l">${s.simdi < s.toplam ? `<button class="ms-o" data-e="artbir:" aria-pressed="${!ar.birak}"><span><b>Kimse</b><small>Kadroda boş yer var</small></span></button>` : ''}${L.map(q => oySat(q, `${esc(mevkiAd(q))} · ${yasYaz(q)} yaş · satışı ${para(P.serbestOzet(o, q.id).satis)}`, q.id === ar.birak ? `<em class="ar-sec">Seçili</em>` : `<strong>${gucYaz(q)}</strong>`, 'artbir:' + q.id)).join('')}</div>`)}
    ${(() => { const az = AT().azamiIle(ar.birak), yok = az < z.acilis, kapali = yok || (s.simdi >= s.toplam && !ar.birak); return `<p class="${yok ? 'serh kotu' : 'dip'}">${yok ? `<b>Kasan açılışa yetmiyor.</b> ` : ''}En çok verebileceğin: ${para(az)} (harcanabilir kasa${ar.birak ? ' + bırakılanın satışı' : ''}).</p>${ar.hata ? `<p class="serh kotu">${esc(ar.hata)}</p>` : ''}<div class="ar-e">${kapali ? `<p class="serh">${yok ? 'Bu kasayla artırmaya girilmez.' : 'Kadro dolu: yerine birini seç.'}</p>` : '<button class="ar-v" data-e="artbasla">Artırmaya gir</button>'}</div>`; })()}</div>`, 'ar-say');
}
EY.artbasla = () => { if (!ar) return; const r = AT().baslat(ar.birak); if (!r.tamam) { ar.hata = r.sebep; artSec(); titre([20, 40, 20]); return; } ar.yz = performance.now() + 1500; ar.n = -1; artCanli(); titre([14, 40, 22]); };
function artCanli() {
  const o = AT().lot().o;
  sayfaAc(`<button class="kapat" data-e="kapat" aria-label="Kapat">${IK.kapat}</button><div class="sy-ic ar-c">${artBas(o)}
    <div class="ar-p"><span id="arF">—</span><small id="arL">Henüz teklif yok</small></div><div class="ar-s"><i id="arB"></i></div><p class="ar-z" id="arS">30 sn</p>
    <div class="ar-e"><button class="ar-v" data-e="artver" id="arV">Teklif ver</button><button data-e="artbitir">Çekil</button></div><p class="dip" id="arA"></p><p class="dip">Çekilirsen artırma sensiz biter; en yüksek teklif geri alınmaz.</p><ol class="ar-g" id="arG"></ol></div>`, 'ar-say');
  clearInterval(ar.t); ar.t = setInterval(artTik, 200); artTik();
}
function artTik() {
  if (!AT().canli()) { clearInterval(ar?.t); return; }
  if (!$('#sayfa').classList.contains('acik') || !$('#arF')) { clearInterval(ar.t); artBitti(AT().bitir(true), false); return; } /* sayfa kapandı: yapay kulüpler bitirir */
  const now = performance.now(); if (now >= ar.yz) { ar.yz = now + 900 + Math.random() * 1700; if (AT().yapay()) tik(520); }
  const d = AT().durum(); if (!d) return;
  if (d.bitti) { clearInterval(ar.t); artBitti(AT().bitir(false), true); return; }
  const ben = d.lider === 'ben', v = $('#arV'), l = $('#arL');
  $('#arF').textContent = d.fiyat == null ? '—' : para(d.fiyat); l.textContent = d.lider ? (ben ? 'En yüksek teklif senin' : 'Lider: ' + AT().ad(d.lider)) : 'Henüz teklif yok'; l.classList.toggle('sen', ben);
  $('#arB').style.transform = `scaleX(${Math.max(0, Math.min(1, d.kalan / 30))})`; const sn = Math.ceil(d.kalan), z = $('#arS'); z.textContent = sn + ' sn'; z.classList.toggle('son', sn <= 10);
  v.disabled = ben || d.enAz > d.azami; v.textContent = ben ? 'Lider sensin' : d.enAz > d.azami ? 'Kasan yetmiyor' : `Teklif ver: ${para(d.enAz)}`;
  $('#arA').textContent = `En çok verebileceğin: ${para(d.azami)} (harcanabilir kasa${ar.birak ? ' + bırakılanın satışı' : ''}).`;
  if (d.teklifler.length !== ar.n) { ar.n = d.teklifler.length; $('#arG').innerHTML = d.teklifler.slice().reverse().map((t, i) => `<li class="${t.kulup === 'ben' ? 'sen' : ''}${i ? '' : ' ilk'}"><b>${esc(AT().ad(t.kulup))}</b><span>${para(t.tutar)}</span></li>`).join(''); }
}
EY.artver = () => { const d = AT().durum(); if (!d) return; const r = AT().teklif(d.enAz); if (!r.tamam) { bildir('Teklif verilemedi', r.sebep); titre([20, 40, 20]); return; } ar.yz = Math.max(ar.yz, performance.now() + 1100); titre(12); tik(620); artTik(); };
EY.artbitir = () => { if (!AT().canli()) return; clearInterval(ar.t); artBitti(AT().bitir(true), true); };
function artBitti(s, acik) {
  const z = AT().lot(), o = z.o; ar = null; if (!s) return;
  const pa = $('#pzArt'); if (pa) pa.innerHTML = artKart(); const k = $('#pzK'); if (k) k.innerHTML = kasaYaz();
  const sen = s.kazanan === 'ben' && s.tamam, metin = !s.kazanan ? 'Teklif gelmedi, oyuncu serbest kaldı.' : !s.tamam ? `Transfer olmadı: ${s.sebep}` : sen ? `${para(s.fiyat)} ile kazandın. Bedel kasandan düştü.` : `${AT().ad(s.kazanan)} ${para(s.fiyat)} ile kazandı.`;
  if (!acik) { bildir(sen ? `${o.ad} artık senin` : 'Açık artırma bitti', metin); return; }
  sayfaAc(`<button class="kapat" data-e="kapat" aria-label="Kapat">${IK.kapat}</button><div class="sy-ic ar-c">${artBas(o)}<div class="ar-p"><span>${s.fiyat == null ? '—' : para(s.fiyat)}</span><small class="${sen ? 'sen' : ''}">${sen ? 'Kazandın' : s.kazanan ? AT().ad(s.kazanan) + ' kazandı' : 'Satılmadı'}</small></div><p class="dip">${esc(metin)}</p>${sen ? '<div class="ar-e"><button class="ar-v" data-e="artkadro">Kadroya git</button></div>' : ''}</div>`, 'ar-say');
  titre(sen ? [30, 60, 30, 60, 90] : [20, 40, 20]); tik(sen ? 900 : 520);
}
EY.artkadro = () => { sayfaKapat(); E.odaAc('kadro'); };
