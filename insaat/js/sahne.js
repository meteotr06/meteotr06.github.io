import * as T from '../lib/three.module.min.js';
import { KepceGoruntu } from './gorkepce.js';
import { YukleyiciGoruntu } from './goryukleyici.js';
import { LastikIz } from './bolum3.js';
import { KamyonGoruntu } from './gorkamyon.js';
import { ZeminGoruntu, Kesekler } from './gorzemin.js';
import { sehirKur } from './sehir.js';
import { yaprakMalzeme } from './agac.js';
import { koseMalzeme, zeminMalzeme, ortak, GUNES } from './malzeme.js';
import { Orgu, yer } from './orgu.js';
import { yikikDuvar } from './duvariz.js';
import { HendekGoruntu } from './gorhendek.js';
import { Izler } from './izler.js';
import { Kenar } from './kenar.js';
import { IS } from '../veri/is.js';
export { GUNES };
const doku = (ad, renk, sar = true) => new Promise((c, h) => new T.TextureLoader().load(new URL('../varlik/' + ad, import.meta.url).href, t => { if (sar) t.wrapS = t.wrapT = T.RepeatWrapping; if (renk) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; c(t); }, undefined, () => h(new Error('doku yok: ' + ad))));
export class Sahne {
  static async kur(tuval, oyun, o = {}) {
    const s = new Sahne(); const [dR, dE, sikR, sikE, gur, gok, yap] = await Promise.all([doku('toprak_r.jpg', true), doku('toprak_e.jpg'), doku('zemin_r.jpg', true), doku('zemin_e.jpg'), doku('gurultu.png'), doku('gok.jpg', true, false), doku('yaprak.png', true, false)]);
    const r = s.r = new T.WebGLRenderer({ canvas: tuval, antialias: o.yumusat !== false, powerPreference: 'low-power' }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.0; ortak.gur.value = gur;
    const sc = s.sc = new T.Scene(); gok.mapping = T.EquirectangularReflectionMapping; gok.magFilter = T.LinearFilter; sc.background = gok; const pm = new T.PMREMGenerator(r); sc.environment = pm.fromEquirectangular(gok).texture; pm.dispose(); sc.environmentIntensity = .62; sc.backgroundIntensity = 1.05; sc.fog = new T.FogExp2('#c9bda9', .0068);
    const g = s.gun = new T.DirectionalLight('#ffd7a0', 5.2); g.castShadow = true; g.shadow.mapSize.set(o.golge ?? 2048, o.golge ?? 2048); Object.assign(g.shadow.camera, { left: -17, right: 17, top: 15, bottom: -15, near: 1, far: 95 }); g.shadow.bias = -.0004; g.shadow.normalBias = .035; g.shadow.radius = 3; g.position.copy(GUNES).multiplyScalar(48); g.target.position.set(1, 0, -.5); g.position.add(g.target.position); sc.add(g, g.target); sc.add(new T.HemisphereLight('#a9c4e6', '#8a7358', .55));
    const yk = !!oyun.is.konteyner;   s.izler = new (yk ? LastikIz : Izler)(oyun.is.arsa); const zm = s.zm = zeminMalzeme(dR, dE, { is: oyun.is, izler: s.izler, sikR, sikE, kenar: !yk }), zk = zeminMalzeme(dR, dE, { kasa: true }); s.perdeMal = zeminMalzeme(dR, dE, { kasa: true, perde: true }); s.perdeMal.side = T.DoubleSide; s.zemin = new ZeminGoruntu(oyun.zemin, zm); s.kesek = new Kesekler(oyun.zemin, zk, o.kesek ?? 1500); sc.add(s.zemin.ag, s.kesek.ag); if (!yk) { s.kenar = new Kenar(s.zemin, oyun, zk); sc.add(s.kenar.kok); }
    const { o: a, S, Y } = sehirKur(oyun.is); sc.add(s.yaprak = Y.ag(yaprakMalzeme(yap))); s.sehir = a.ag(koseMalzeme('sehir')); s.sallan = S.ag(koseMalzeme('sallan', { cift: true })); sc.add(s.sehir, s.sallan, yikikDuvar(IS.arsa.z0 - .205, -10.4, 13.4));
    s.kepce = new (yk ? YukleyiciGoruntu : KepceGoruntu)({ zeminMal: zk }); sc.add(s.kepce.kok); s.kamyon = new KamyonGoruntu(oyun.kamyon, zk); s.kamyon2 = new KamyonGoruntu(oyun.kamyon, zk, s.kamyon); s.kamyon2.no = -2; sc.add(s.kamyon.kok, s.kamyon2.kok);
    if (yk); else if (oyun.hk) { s.hendek = new HendekGoruntu(oyun); sc.add(s.hendek.kok); } else { const b = new Orgu(), B = IS.boru; b.boru([B.x, B.y, -4], [B.x, B.y, 4], B.r, '#2b5f8f', 'plastik', 16); for (const z of [-1.1, .9]) b.boru([B.x, B.y, z - .09], [B.x, B.y, z + .09], B.r + .014, '#24517b', 'plastik', 16); for (let z = -3; z < 3; z += .3) b.kutu(.15, .004, .302, B.x + Math.sin(z * 2.3) * .015, B.bant + Math.sin(z * 4) * .012, z, Math.round(z / .3) % 4 ? '#c7a21e' : '#1f1f1c', 'plastik', { pah: 0 }); s.boru = b.ag(koseMalzeme('makine', { camur: .3 })); sc.add(s.boru); }
    s.kam = new T.PerspectiveCamera(46, 1, .12, 260); s.guncelle(oyun, 0); return s;
  }
  boyut(w, h, dpr) { this.r.setPixelRatio(dpr); this.r.setSize(w, h, false); this.kam.aspect = w / h; this.kam.updateProjectionMatrix(); }
  guncelle(o, t, dt = 0) { ortak.zaman.value = t; ortak.ruzgar.value = .7 + .3 * Math.sin(t * .23) + .25 * Math.sin(t * .61 + 1); const dg = this.zemin.yenile(false, dt); if (dg) this.kesek.yenile(this.zemin.son, this.zemin.p.array); this.kenar?.adim(dg, dt); this.izler.adim(o); this.kepce.kabinGor(this.kabin === true, this.r, this.sc, o); this.kepce.kur(o); this.kamyon.kok.visible = o.kamyon.durum !== 'yok'; if (this.kamyon.kok.visible) this.kamyon.kur(o.kamyon, dt); const y2 = this.kamyon.kok.visible && o.kamyon.yani(o.kamyon.ara ?? 1); this.kamyon2.kok.visible = !!y2; if (y2) this.kamyon2.kur(y2, dt); if (this.hendek) { this.hendek.kur(o); this.kepce.kumla(o.V > .01 ? o.Vk / o.V : 0); } }
  ciz() { this.r.render(this.sc, this.kam); }
}
