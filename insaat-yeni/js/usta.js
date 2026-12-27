import { SOZ, HAFIZA as H } from '../veri/usta.js';
import { PUAN as P } from '../veri/vardiya.js';
export const bugun = (t = new Date()) => t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
export const gunFark = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5);
const sayi = v => Number.isFinite(v) && v >= 0;
export const gecerli = e => !!e && /^\d{4}-\d\d-\d\d$/.test(e.gun) && Number.isFinite(Date.parse(e.gun)) && sayi(e.boru) && sayi(e.carp) && sayi(e.tasti) && Number.isInteger(e.yarim) && e.yarim >= -1 && Number.isFinite(e.temiz) && Array.isArray(e.sn) && Array.isArray(e.soz);
export class Usta {
  constructor(eski = null, gun = bugun()) { this.eski = gecerli(eski) ? eski : null; this.gun = gun; this.an = { boru: 0, carp: 0, yakin: 0 }; this.dedi = []; this.son = {}; }
  de(ad, n) { if (!this.dedi.includes(ad)) this.dedi.push(ad); const d = this.eski ? gunFark(this.eski.gun, this.gun) : 0; return SOZ[ad].replace('{n}', n).replace('{gun}', d === 1 ? 'Dün' : 'Geçen sefer'); }
  yeni(ad) { return !this.eski?.soz.includes(ad); }
  acilis() {
    const e = this.eski; if (!e) return null; const n = gunFark(e.gun, this.gun); if (n >= H.ara) return this.de('uzunAra', n);
    const L = [['boruDegdi', e.boru > 0], ['kamyonCarpti', e.carp > 0], [[null, 'cukurYarim', 'tabanYarim'][e.yarim], e.yarim > 0]  , ['kamyonTasti', e.tasti > 0], ['toprakSacti', e.temiz >= 0 && e.temiz < H.sac], ['temizdi', e.temiz >= H.temiz && !e.boru && !e.carp && e.yarim < 0]];
    const q = L.find(([ad, oldu]) => oldu && SOZ[ad] && this.yeni(ad)); return q ? this.de(q[0]) : null;
  }
  izle(o, t) {
    const A = this.an; let s = null; for (const e of o.olaylar || []) if (e.ad === 'boru') A.boru++; else if (e.ad === 'carpma') { A.carp++; if (!(t - (this.son.carp ?? -99) < H.sus)) { this.son.carp = t; s = this.de('kamyonaVurdu'); } }
    if (o.boruYakin) { if (!A.yakin && !A.boru) s = this.de(this.eski?.boru > 0 ? 'boruYineYakin' : 'boruYakin'); A.yakin = 1; } return s;
  }
  donus(o) { return this.de(o.V > .3 ? 'kaldiginDolu' : 'kaldiginYer'); }
  bitis({ no, p, sn, iyi, camur, sonIs, an }) {
    const e = this.eski, pay = p.temizlik / P.temizlik;
    if (!iyi) { if (e && !p.yarim) { if (an.boru && e.boru > 0) return this.de('yineBoru'); if (an.carp && e.carp > 0) return this.de('yineKamyon'); if (!p.boru && pay < H.sac && e.temiz >= 0 && e.temiz < H.sac) return this.de('yineToprak'); } return null; }
    if (e && sonIs && !this.an.boru && e.boru > 0 && this.an.yakin && this.yeni('boruDuzeldi')) return this.de('boruDuzeldi'); if (e && sonIs && !this.an.carp && e.carp > 0 && this.yeni('kamyonDuzeldi')) return this.de('kamyonDuzeldi');
    const f = e && sayi(e.sn[no]) ? Math.round(e.sn[no] - sn) : 0; if (f >= H.erken && this.yeni('hizlandi')) return this.de('hizlandi', f); if (camur && pay >= H.temiz && this.yeni('camurdaTemiz')) return this.de('camurdaTemiz'); return null;
  }
  ozet(puanlar, sn, gidenler) { const y = puanlar.findIndex(p => p.yarim), T = puanlar.filter(p => !p.yarim); return { gun: this.gun, boru: this.an.boru, carp: this.an.carp, tasti: gidenler.filter(t => t > P.yuk.azami).length, yarim: y, temiz: T.length ? Math.round(Math.min(...T.map(p => p.temizlik + p.boru * P.boru)) / P.temizlik * 100) / 100 : -1, sn: puanlar.map((p, i) => p.yarim ? null : Math.round(sn[i])), soz: this.dedi.slice(-8) }; }
  yaz() { return { an: { ...this.an }, dedi: [...this.dedi] }; }
  oku(v) { if (!v?.an) return; for (const k in this.an) if (sayi(v.an[k])) this.an[k] = v.an[k]; if (Array.isArray(v.dedi)) this.dedi = v.dedi.filter(a => SOZ[a]); }
}
