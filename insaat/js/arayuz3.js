import { Arayuz, sure, enIyi, liste, altYazi, siradaki } from './arayuz.js';
import { yazJ, okuJ } from './kayit.js';
import { sar } from './hesap.js';
import { KAMYON as KM, TOPRAK } from '../veri/makine.js';
const $ = i => document.getElementById(i), sy = (v, b = 0) => v.toLocaleString('tr-TR', { minimumFractionDigits: b, maximumFractionDigits: b });
const DOLU = KM.yuk * .88;
export const hukum3 = s => s.bitti ? (s.carpma ? 'İki kamyon gitti, biri çizik aldı' : s.tonlar.every(t => t >= DOLU) ? 'İki kamyon da dolu gitti' : s.tonlar.some(t => t >= DOLU) ? 'İki kamyon gitti, biri eksik yüklü' : 'İki kamyon gitti, ikisi de eksik yüklü') : s.tonlar.length ? 'Bir kamyon gitti, biri kaldı' : s.kasada > .5 ? 'İlk kamyon yarım kaldı' : 'Yığın yerinde kaldı';
export class Arayuz3 extends Arayuz {
  constructor(al, is) {
    super(al, is); const e = [...$('olcu').children], b = e.map(d => d.querySelector('small')), i = e.map(d => d.querySelector('i')); b[0].textContent = 'Giden'; b[1].textContent = 'Kova'; b[2].textContent = 'Kamyon'; i[1].textContent = 't'; $('o-sekil').textContent = '0'; this.is3 = al().is.kamyon;
    $('b-yuru').hidden = true; $('b-bosalt').classList.add('sagda'); $('b-korna').onclick = () => this.al().yolla(); $('s-harita').setAttribute('aria-label', 'Kamyonların yükü'); $('s-don').textContent = 'İşe dön'; this.bilir = !!okuJ('ogrendi3'); this.silYazi = 'Yüklenenler silinsin';
  }
  secili() { super.secili(); const a = this.is.ayar(), d = this.is.dokunma(); for (const b of $('s-gorus').children) { if (b.dataset.v === 'kabin') b.hidden = true; if (b.dataset.v === 'dis' && a.gorus === 'kabin') b.setAttribute('aria-pressed', true); } $('kip-acik').textContent = a.kip === 'kolay' ? (d ? 'Parmağını yukarı sürükle, makine ilerler; aşağı geri, yana direksiyon. Kol ve kova kendiliğinden çalışır, boşaltmayı sen yaparsın.' : 'W ileri, S geri, A ve D direksiyon. Fareyle de sürükleyebilirsin. Kol ve kova kendiliğinden çalışır, boşluk tuşu kovayı boşaltır.') : (d ? 'Sol çubuk gaz ve direksiyon. Sağ çubuk: yukarı aşağı kol, sol kıvırır, sağ boşaltır.' : 'W, S, A, D sürer. Yukarı ve aşağı ok kolu, sol ok kovayı kıvırır, sağ ok boşaltır. K kamyonu yollar.'); }
  olay(e) { const y = { carpma: 'Kamyona değdin. Biraz geri al.', kenar: 'O yanda yer yok.', azYuk: `Kamyoncu en az ${this.al().is.enAz} ton bekler.`, kamyonGitti: this.al().bitti ? '' : 'Yüklü kamyon çıktı, boşu yanaşıyor.' }[e.ad]; if (y) this.soyle(y, e.ad === 'kamyonGitti' ? 5 : 2.5); }
  hedefi(o) { const K = o.kamyon; if (o.tasi || o.V > .3) return [...K.dunya(0, 0), 'Kamyon']; let m = 0, x = 0, z = 0; const Z = o.zemin, n = 5; for (let j = 0; j < Z.nz; j += n) for (let i = 0; i < Z.nx; i += n) { const X = Z.x0 + (i + .5) * Z.c, W = Z.z0 + (j + .5) * Z.c, h = X > 0 ? Z.yuk(X, W) : 0; if (h > .15) { m += h; x += h * X; z += h * W; } } return m ? [x / m, z / m, 'Yığın'] : [5, 1.7, 'Yığın']; }
  ipucu3(o, kul) {
    const d = kul.dokunma, K = o.kamyon, usta = o.komut.kip === 'usta', h = this.hd ||= this.hedefi(o), a = sar(Math.atan2(h[1] - o.z, h[0] - o.x) - o.h), uz = Math.hypot(h[0] - o.x, h[1] - o.z), k = o.kes(), dal = o.F > 1.5e4, once = K.gidenler.length;
    if (o.bitti) return ''; const dolu = o.tasi || o.V > .3;
    if (!o.basladi) return d ? (usta ? 'Sol parmak sürer, sağ parmak kol ve kova.' : 'Yığını iki kamyona yükle. Parmağını yukarı sürükle, yığına gir.') : (usta ? 'W S A D sürer, ok tuşları kol ve kova.' : 'Yığını iki kamyona yükle. W ile yığına gir.');
    if (dolu && K.durum !== 'yukleniyor') return K.tutuk ? 'Kova kamyonun yolunda. Geri çekil.' : once ? 'Yeni kamyon yanaşıyor, biraz bekle.' : ''; if (K.tutuk) return 'Kamyonun yolundasın. Geri çekil.';
    if (usta) return ''; const bos = d ? 'Boşalt düğmesini basılı tut' : 'boşluk tuşunu basılı tut';
    if (dolu && o.ustunde && k.topuk[1] > 2.6) return `Kova kasanın üstünde: ${bos}.`; if (this.bilir) return '';
    if (o.kivir) return 'Gazı bırakma, kova doluyor.'; if (dal && !dolu) return 'Dümdüz it, kova ağzına kadar girsin.';
    if (dolu) return dal || uz < 9 && Math.abs(a) > .5 && o.x > .5 ? 'Kova dolu. Geri geri açıl, burnunu kamyona çevir.' : Math.abs(a) > .30 ? `Kamyona dön: ${a < 0 ? 'sola' : 'sağa'} kır.` : k.topuk[1] < 2.6 && uz < 6.5 ? 'Kol kalkıyor, düz ve yavaş yanaş.' : 'Dümdüz kamyona git.';
    if (uz > 0 && Math.abs(K.yerel(o.x, o.z)[1]) < 5.4 && Math.cos(o.h + Math.PI / 2) > .5) return 'Kova boş. Geri çekil, burnunu yığına çevir.'; return Math.abs(a) > .35 ? `Yığına dön: ${a < 0 ? 'sola' : 'sağa'} kır.` : 'Yığına dümdüz gir, gazı kesme.';
  }
  adim(dt, kul) {
    const o = this.al(), usta = o.komut.kip === 'usta', acik = $('menu').hidden, d = kul.dokunma, K = o.kamyon, yuk = K.durum === 'yukleniyor'; this.anlikT -= dt;
    if ((this.t -= dt) <= 0) { this.t = .2; this.hd = this.hedefi(o); const t = yuk ? K.ton() : 0; $('o-sekil').textContent = K.gidenler.length + ' / ' + this.is3; $('o-der').textContent = sy(o.ton(), 1); $('o-ton').textContent = yuk ? sy(t, 1) : '–'; $('o-ton').className = t >= KM.yuk * .88 ? 'tamam' : ''; if (!this.bilir && o.tur >= 2) { this.bilir = true; yazJ('ogrendi3', 1); this.soyle('Böyle devam et. Kamyon 10 tona yaklaşınca kendisi gider.', 5); } $('b-korna').hidden = !(yuk && t >= o.is.enAz && t < KM.yuk * .88 && o.V < .3 && !(o.V > .1 && o.ustunde || this.bosalt) && !o.bitti && acik); }
    const bs = !usta && (o.V > .1 && o.ustunde || this.bosalt) && !o.bitti && acik, B = $('b-bosalt'); if (B.hidden === bs) { B.hidden = !bs; if (!bs) this.cek(); } B.classList.toggle('soluk', !this.bosalt && o.kes().topuk[1] < 2.5); $('b-bosalt-tus').textContent = d ? '' : 'boşluk';
    const y = this.anlikT > 0 ? this.anlik : this.ipucu3(o, kul), p = $('ipucu'); if (y && p.textContent !== y) p.textContent = y; p.classList.toggle('var', !!y && !o.bitti && acik); this.yon3(o, acik); this.el(o, kul, acik && !usta);
    for (const q of ['sol', 'sag']) { const e = $('c-' + q), s = kul.cubuk[q]; e.hidden = !s; if (s) { e.style.left = s.x0 + 'px'; e.style.top = s.y0 + 'px'; const x = s.x - s.x0, z = s.y - s.y0, L = Math.max(1, Math.hypot(x, z) / 64); e.firstChild.style.transform = `translate(${x / L}px,${z / L}px)`; } }
  }
  yon3(o, acik) { const e = $('yon'), h = this.hd, a = h ? sar(Math.atan2(h[1] - o.z, h[0] - o.x) - (o.h - o.g * .5)) : 0, v = h && Math.abs(a) > .75 && !o.bitti && acik; if (e.hidden === !!v) e.hidden = !v; if (v) { const s = a < 0, k = h[2] + s; if (this.yonA !== k) { this.yonA = k; e.className = s ? 'solda' : 'sagda'; e.textContent = h[2]; } } }
  el(o, kul, acik) { const e = $('el'), v = acik && !o.basladi && kul.dokunma; if (e.hidden === v) { e.hidden = !v; if (v) { e.style.left = Math.round(innerWidth * .30) + 'px'; e.style.top = Math.round(innerHeight * .66) + 'px'; e.style.setProperty('--dx', '0px'); e.style.setProperty('--dy', '-62px'); } } }
  sonuc(s) {
    const r = enIyi('rekor3-' + s.kip, s, s.bitti, { sure: -1, dokulen: -1 }), tn = v => v > .005 ? sy(v / TOPRAK.kabarma * TOPRAK.yogunluk, 1) + ' t' : 'yok'; $('s-bas').textContent = hukum3(s); $('s-alt').textContent = altYazi(s.bitti, r, 'Süre ancak iki kamyon da gidince sayılır.', { sure: 'süre', dokulen: 'dökülen toprak' }); siradaki(s.bitti, this.is.sirada?.());
    const top = s.tonlar.reduce((a, b) => a + b, s.kasada || 0), L = [['Süre', sure(s.sure), 'sure', sure], ['Taşınan toprak', sy(top, 1) + ' t'], ['Kova sayısı', sy(s.tur)], ['Kova başına', s.tur ? sy(top / s.tur, 1) + ' t' : '–'], ['Kamyon başında dökülen', tn(s.dokulen), 'dokulen', tn], ['Kamyona değme', s.carpma ? s.carpma + ' kez' : 'yok'], ['Boşa dönen teker', s.patinaj > .5 ? sy(s.patinaj, 0) + ' sn' : 'yok']]; liste(L, r);
    this.yukler(s); $('sonuc').querySelector('.lejant').innerHTML = '<span style="--r:#b8762f">yük</span><span style="--r:#efe8da">10 ton sınırı</span>'; $('s-don').hidden = s.bitti; $('sonuc').hidden = false; $('olcu').hidden = $('ust').hidden = true; for (const i of ['b-bitir', 'b-bosalt', 'b-korna', 'yon', 'el']) $(i).hidden = true; $('ipucu').classList.remove('var');
  }
  yukler(s) {
    const h = $('s-harita'), g = h.getContext('2d'), n = this.is3, W = h.width = 520, H = h.height = 60 + n * 170; g.fillStyle = '#26211b'; g.fillRect(0, 0, W, H); const x0 = 60, u = 400, en = KM.yuk * 1.2; g.font = '600 26px "Bahnschrift","Segoe UI",sans-serif';
    for (let i = 0; i < n; i++) { const y = 60 + i * 170, t = s.tonlar[i] ?? (i === s.tonlar.length ? s.kasada || 0 : 0); g.fillStyle = '#3a3128'; g.fillRect(x0, y, u, 86); g.fillStyle = '#b8762f'; g.fillRect(x0, y, u * Math.min(1, t / en), 86); g.fillStyle = '#efe8da'; g.fillRect(x0 + u * KM.yuk / en - 1.5, y - 12, 3, 110); g.fillText(`${i + 1}. kamyon  ${t > .05 ? sy(t, 1) + ' t' : 'boş'}`, x0, y - 18); }
  }
}
