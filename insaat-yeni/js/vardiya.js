import { ISLER, EK, PUAN as P, KADEME } from '../veri/vardiya.js';
import { MAKINE as M, KAMYON as KM } from '../veri/makine.js';
import { sinir } from './hesap.js';
import { ADIM } from './oyun.js';
import { OLAY } from '../veri/olay.js';
import { Usta } from './usta.js';
import { olayKur, olaylar, kurekle, kurekSaati, acilan, yarin } from './olay.js';
import { havaKur, havaOlay, havaSoz, havaYarin } from './hava.js';
export const kademeOrani = k => Math.max(KADEME.enAz, Math.pow(KADEME.oran, k));
export const yukPuani = t => t <= P.yuk.azami ? sinir((t - P.yuk.bos) / (P.yuk.tam - P.yuk.bos), 0, 1) : sinir(1 - (t - P.yuk.azami) / P.yuk.tasma, 0, 1);
export const surePuani = (t, hedef) => sinir(1 - (t - hedef) / (hedef * P.gec), 0, 1);
export const temizPuani = m3 => sinir((P.temiz[1] - m3) / (P.temiz[1] - P.temiz[0]), 0, 1);
export function puanla({ yukler, sure, hedef, kirli, boru, oran = 1, bekleyen = 0 }) {
  const y = yukler.length ? yukler.reduce((a, t) => a + yukPuani(t), 0) / yukler.length : bekleyen > P.yuk.azami ? yukPuani(bekleyen) : 1;
  const miktar = Math.round(P.miktar * y * oran), sr = Math.round(P.sure * surePuani(sure, hedef)), temizlik = Math.max(0, Math.round(P.temizlik * temizPuani(kirli) * oran) - P.boru * boru);
  return { miktar, sure: sr, temizlik, boru, yollandi: yukler.length > 0, toplam: miktar + sr + temizlik };
}
export function ustaSozu(p, is) {
  if (p.yarim) return 'Burası yeter, kalanını arkadaşlar alır.';
  const L = [[p.miktar / P.miktar, 'Tamam ama kamyonu ölçülü doldur, altı kova yeter.'], [p.sure / P.sure, 'Tamam ama geç kaldık, sıradakinde hızlan.'], [p.temizlik / P.temizlik, p.boru > 0 ? 'Tamam ama boruya değdin, dikkat et.' : 'Tamam ama çevreye çok toprak saçılmış.']].sort((a, b) => a[0] - b[0]);
  if (L[0][0] >= P.ovgu && p.miktar + p.sure + p.temizlik >= P.iyi) return is.tur === 'kamyon' ? 'Tamam, kamyon tam yüklü gitti.' : 'Tamam, eline sağlık. Temiz iş.';
  return L[0][1];
}
const bindi = v => v.binildi;
const isBitti = v => v.is.tur === 'kamyon' ? v.yukler.length >= v.is.hedef : v.sekil >= v.is.hedef - (v.gecen > v.is.sure ? P.kala : 0) && v.o.V < .05;
const uzadi = v => v.is.tur !== 'kamyon' && v.gecen > v.is.sure * P.yeter.kat && v.oran >= P.yeter.pay && v.o.V < .05;
const kamyonYok = v => v.o.kamyon.durum !== 'yukleniyor';
const kamyonDolu = v => !kamyonYok(v) && v.o.kamyon.ton() >= KM.yuk * .86;
const kovaDolu = v => v.o.V > M.kovaHacim * .45;
const sozBitti = v => v.t > 2.6;
const secildi = v => v.secim !== null;
const isYok = v => v.no >= ISLER.length;
const ikaz = v => !!v.o.eski?.var && v.o.eski.yakin, cekildi = v => !v.o.cukurda(true), acildi = v => !v.o.eski?.var;
export const GECIS = {
  bin: [['kaz', bindi]],
  dur: [['kurek', cekildi]],
  kurek: [['kaz', acildi]],
  kaz: [['dur', ikaz], ['usta', isBitti], ['usta', uzadi], ['yolla', kamyonDolu], ['bekle', v => kamyonYok(v) && kovaDolu(v)], ['yukle', kovaDolu]],
  yukle: [['dur', ikaz], ['usta', isBitti], ['usta', uzadi], ['yolla', kamyonDolu], ['bekle', kamyonYok], ['kaz', v => !kovaDolu(v)]],
  yolla: [['dur', ikaz], ['usta', isBitti], ['usta', uzadi], ['bekle', kamyonYok], ['kaz', v => !kamyonDolu(v)]],
  bekle: [['dur', ikaz], ['usta', isBitti], ['usta', uzadi], ['kaz', v => !kamyonYok(v) || !kovaDolu(v)]],
  usta: [['sonuc', sozBitti]],
  sonuc: [['son', v => secildi(v) && isYok(v)], ['kaz', secildi]],
  son: [],
};
const GIRIS = {
  usta: v => v.degerlendir(),
  sonuc: v => { v.secim = null; },
  kaz: v => { if (v.once === 'sonuc' || v.once === 'bin') v.basla(); },
  son: v => v.kapat(),
};
const KAYIT = 2, SAKLA = ['kademe', 'en', 'no', 'puanlar', 'sn', 'toplam', 'ek', 'binildi', 'secim', 'sonuc', 'hal', 'once', 't', 'yukler', 'is', 'sekil0', 'kir0', 'boru0', 'gid0', 'beton', 'isT'];
export class Vardiya {
  constructor(o, { kademe = 0, en = null, usta = null, gun, hava = null } = {}) {
    this.usta = new Usta(usta, gun); this.anIs = { boru: 0, carp: 0 };
    this.o = o; o.elle = true; o.agir = { donus: true, kol: true, bom: true, burun: true, debi: true }; this.kademe = kademe; this.en = en; this.no = 0; this.puanlar = []; this.sn = []; this.toplam = 0; this.ek = false; this.binildi = false; this.secim = null; this.sonuc = null; this.ozet = null; this.tikali = 0;
    this.olay = hava ? olayKur(o, havaOlay(olaylar(o.tohum), hava)) : olayKur(o); this.ilkGun = !kademe && o.tohum <= 17; if (hava) havaKur(o, hava, this.ilkGun); this.beton = null; this.isT = 0; this.duyuru = null; this.hal = 'bin'; this.once = null; this.t = 0; this.olc = 0; this.yukler = []; this.is = this.isKur(0, false); this.olcule();
  }
  isKur(no, ek) { const i = ISLER[no], c = kademeOrani(this.kademe); return ek ? { ...i, ad: EK.ad, soz: EK.soz, sure: i.sure * c * EK.carpan } : { ...i, sure: i.sure * c }; }
    havaDegis(ad) { this.olay = havaOlay(this.olay, ad); havaKur(this.o, ad, this.ilkGun); const s = ad === 'camur' ? OLAY.camur.soz : havaSoz(ad); if (s && this.hal !== 'bin') this.duyur(s, 4); }
  olcule() { const m = this.o.olcum(); this.sekil = m.sekil; this.kir = m.dokulen + m.fazla; }
  basla() { this.is = this.isKur(this.no, this.ek); this.olcule(); this.sekil0 = this.sekil; this.t0 = this.o.t; this.kir0 = this.kir; this.boru0 = this.o.boruDegdi; this.gid0 = this.o.kamyon.gidenler.length; this.yukler = []; if (this.no === 0) for (const a of this.olay) if (a !== 'beton') this.duyur(OLAY[a].soz, 5); if (this.no === 0 && havaSoz(this.o.havaAdi)) this.duyur(havaSoz(this.o.havaAdi), 5); this.anIs = { boru: this.usta.an.boru, carp: this.usta.an.carp }; if (this.no === 0) { const s = this.usta.acilis(); if (s) this.duyur(s, 5); }
    if (this.no === 1 && this.olay.includes('beton') && !this.beton) { const c = kademeOrani(this.kademe), B = OLAY.beton, yol = (ISLER[1].sure + ISLER[2].sure) * c * B.pay; this.beton = { hal: 'yolda', kalan: yol, omur: yol * B.bekleme }; this.duyur(B.soz, 6); } }
  duyur(soz, sn) { const y = { soz, sn }; if (this.duyuru && this.t === 0 && this.no === 0) { let q = this.duyuru; while (q.sonra) q = q.sonra; q.sonra = y; }   else this.duyuru = y; }
  mikser() { const b = this.beton; if (!b || b.hal === 'dondu' || !this.acik || this.hal === 'kurek' && !this.o.cukurda(!this.o.eski.t)) return; if (b.hal === 'yolda') { if ((b.kalan -= ADIM) <= 0) { b.hal = 'bekliyor'; b.kalan = b.omur; this.duyur('Mikser geldi, beton bekliyor', 4); } } else if ((b.kalan -= ADIM) <= 0) { b.hal = 'dondu'; b.kalan = 0; this.duyur('Beton bayatladı, mikser geri döndü', 5); } }
  kurek() { const e = this.o.eski; if (this.o.cukurda(!e.t)) return;   this.t0 += ADIM; e.t += ADIM; this.o.isci = true; const { gir, son, T } = kurekSaati(e); if (e.kir === undefined) { this.olcule(); e.kir = this.kir - this.kir0; }   if (((e.t * 60 + .5) | 0) % 6 === 0) { if (e.t > gir && e.t < son + .3) kurekle(this.o, acilan(e)); if (e.t > gir) { this.olcule(); this.kir0 = this.kir - e.kir; } } if (e.t >= T) { this.olcule(); this.kir0 = this.kir - e.kir; e.var = false; this.o.isci = false; this.o.olay?.('boruAlindi'); this.duyur('Boru alındı, devam', 3); } }
  get oran() { return this.is.tur === 'kamyon' ? 1 : sinir((this.sekil - this.sekil0) / Math.max(.01, this.is.hedef - this.sekil0), 0, 1); }
  get gecen() { return this.o.t - this.t0; }
  degerlendir() {
    const yarim = !isBitti(this);   this.olcule(); const p = puanla({ bekleyen: this.o.kamyon.durum === 'yukleniyor' ? this.o.kamyon.ton() : 0, oran: yarim ? this.oran : 1, yukler: this.yukler, sure: this.gecen, hedef: this.is.sure, kirli: Math.max(0, this.kir - this.kir0), boru: this.o.boruDegdi - this.boru0 });
    p.yarim = yarim; p.ek = this.ek ? (!yarim && this.gecen <= this.is.sure ? EK.odul : -EK.ceza) : 0; if (this.beton && this.no === ISLER.length - 1) { const B = OLAY.beton; p.beton = yarim && this.beton.hal === 'yolda' ? 'bekliyor' : this.beton.hal; p.ek += { yolda: B.odul, bekliyor: B.bekledi, dondu: B.dondu }[p.beton]; } p.toplam += p.ek; this.puanlar.push(p); this.sn.push(this.gecen); this.toplam += p.toplam; this.no++;
    this.sonuc = { ad: this.is.ad, ...p, saniye: this.gecen, hedef: this.is.sure, ton: this.yukler.reduce((a, b) => a + b, 0), soz: this.ustaDer(p), sirada: this.no < ISLER.length ? ISLER[this.no].ad : null, ekVar: !this.beton && !this.olay.includes('beton') && this.no === ISLER.length - 1 && !yarim && p.toplam >= EK.esik, ekAd: EK.ad };
  }
  ustaDer(p) { const s = ustaSozu(p, this.is), A = this.usta.an; return this.usta.bitis({ no: this.no - 1, p, sn: this.gecen, iyi: s.startsWith('Tamam,'), camur: !!this.o.camur, sonIs: this.no === ISLER.length, an: { boru: A.boru - this.anIs.boru, carp: A.carp - this.anIs.carp } }) || s; }
  ustaOzet() { return this.usta.ozet(this.puanlar, this.sn, this.o.kamyon.gidenler); }
  kapat() { const rekor = this.en === null || this.toplam > this.en; this.ozet = { yarim: !!this.puanlar.at(-1)?.yarim, toplam: this.toplam, en: this.en, rekor, ilk: this.en === null, kademe: this.toplam >= KADEME.esik ? this.kademe + 1 : this.kademe }; this.ozet.yarin = this.o.havaAdi ? havaYarin(this.o.tohum ?? 17) : yarin(this.o.tohum ?? 17); this.ozet.zorlasti = kademeOrani(this.ozet.kademe) < kademeOrani(this.kademe); }
  yaz() { const v = { s: KAYIT, gecen: this.t0 === undefined ? null : this.gecen }; for (const a of SAKLA) v[a] = this[a] ?? null; v.eski = this.o.eski ? { ...this.o.eski } : null; v.usta = { ...this.usta.yaz(), is: { ...this.anIs } }; return v; }
  static gecerli(v, tohum, KY = {}) { return !!v && v.s === KAYIT && GECIS[v.hal] !== undefined && v.hal !== 'bin' && v.hal !== 'son' && ISLER[Math.min(v.no, ISLER.length - 1)] !== undefined && tohum === (KY.tohum || 17) && Number.isFinite(v.toplam); }
  geri(v) { for (const a of SAKLA) this[a] = v[a]; if (v.eski) this.o.eski = { ...v.eski }; this.o.dikkat = this.hal === 'dur' || this.hal === 'kurek'; this.o.isci = this.hal === 'kurek' && this.o.eski.t > 0; if (v.gecen !== null) this.t0 = this.o.t - v.gecen; this.usta.oku(v.usta);   if (v.usta?.is) Object.assign(this.anIs, v.usta.is); this.olcule(); if (this.acik && this.hal !== 'dur' && this.hal !== 'kurek') this.duyur(this.usta.donus(this.o), 4); }
  bin() { this.binildi = true; }
  sec(ne) { if (this.hal !== 'sonuc') return false; this.ek = ne === 'ek' && this.sonuc.ekVar; this.secim = ne; return true; }
  get acik() { return this.hal !== 'bin' && this.hal !== 'usta' && this.hal !== 'sonuc' && this.hal !== 'son'; }
  adim() {
    const us = this.usta.izle(this.o, this.o.t); if (us && this.acik) this.duyur(us, 3); this.t += ADIM; this.tikali = this.o.kamyon.tutuk ? this.tikali + ADIM : 0;   const G = this.o.kamyon.gidenler; if (this.gid0 !== undefined) while (this.gid0 + this.yukler.length < G.length) this.yukler.push(G[this.gid0 + this.yukler.length]);
    if (this.duyuru && this.acik && (this.duyuru.sn -= ADIM) <= 0) this.duyuru = this.duyuru.sonra || null; this.mikser(); if (this.hal === 'kurek') this.kurek(); else if (this.o.eski && !this.o.eski.var) this.o.eski.t += ADIM;
    if (this.acik && (this.olc -= ADIM) <= 0) { this.olc = .5; this.olcule(); }
    for (const [ad, kosul] of GECIS[this.hal]) if (kosul(this)) { this.once = this.hal; this.hal = ad; this.t = 0; GIRIS[ad]?.(this); this.o.dikkat = ad === 'dur' || ad === 'kurek'; break; }
  }
  soz(tut) {
    if (this.hal === 'dur') return this.o.eski.degdi ? 'Boruya değdin, bırak' : tut ? 'Dur, altta su borusu var' : 'Kovayı çukurdan çek';
    if (this.hal === 'kurek') return this.o.cukurda(!this.o.eski.t) ? 'İşçiler girecek, kovayı çek' : 'İşçiler boruyu elle açıyor';
    if (this.duyuru && this.acik) return this.duyuru.soz;
    if (this.acik && !tut && this.tikali > 1.5) return 'Kol yolda, çukura basılı tut';
    switch (this.hal) {
      case 'bin': return 'Kepçeye bas, bin';
      case 'usta': return this.sonuc.soz;
      case 'yolla': return 'Kamyon doldu, üstüne bas, yolla';
      case 'bekle': return 'Yeni kamyon yanaşıyor';
      case 'yukle': return tut ? '' : 'Kamyona basılı tut, boşalt';
      case 'kaz': return tut ? (this.o.bosta > .8 ? 'Kova boş, toprağa basılı tut' : '') : this.is.soz;
      default: return '';
    }
  }
  sayi() { if (!this.acik) return ''; if (this.is.tur === 'kamyon') { const k = this.o.kamyon; return k.durum === 'yukleniyor' ? k.ton().toFixed(1).replace('.', ',') + ' / ' + KM.yuk + ' ton' : ''; } const b = this.beton, sn = b ? Math.ceil(b.kalan) : 0; return 'Çukur %' + Math.min(100, Math.floor(this.sekil / this.is.hedef * 100)) + (b && b.hal !== 'dondu' ? (b.hal === 'yolda' ? ' · mikser ' : ' · beton bekliyor ') + Math.floor(sn / 60) + ':' + String(sn % 60).padStart(2, '0') : ''); }
}
