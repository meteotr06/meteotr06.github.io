/* BAS VE BAKIS (saf hesap, DOM yok): kokpitte pilotun basi, distan bakista kameranin cevresi.
   Serbest bakis: sag tus (ya da C) basiliyken fare, telefonda ekranin sag yani. Birakinca bas one doner, kumanda oldugu yerde kalir.
   Kendiliginden bakis: bas donulen yana hafifce doner (gercek pilot donusun icine bakar). Acilar derece; saga ve yukari arti.
   Gercek F-16 (ARASTIRMA-GERCEK-UCAK-24ARA.md): burnun ustunden 15, yandan 40 derece asagi gorulur, onde cerceve yok. Gorus genisligi oyun karari: dikey 64/60 derece, tabloyu ekranin alt ucte birinde birakir. */
const kis = (x, a, b) => x < a ? a : x > b ? b : x, yumusak = (x) => { x = kis(x, 0, 1); return x * x * (3 - 2 * x); };
export const GOR = { pc: [-2, 0, 0, 0, 0, 64], dok: [-2, 0, 0, 0, 0, 60], yakin: 28, yan: 150, yukari: 85, asagi: 60, fare: .30, parmak: .42 };
/* imlecin ekrandaki yeri (-1..1) -> basin kendiliginden donusu: ortada (nisan alirken) hic oynamaz */
export const imlecBas = (x, y) => { const f = (a, o) => { const m = Math.abs(a); return m <= o ? 0 : Math.sign(a) * Math.pow(kis((m - o) / (1 - o), 0, 1), 1.5); }, d = f(y, .3); return [f(x, .22) * 40, d > 0 ? d * 24 : d * 14]; };
export function basKur() {
  const b = { ac: false, y: 0, p: 0, oy: 0, op: 0, k: 0, Y: 0, P: 0, yak: 0, yakAc: false, n0: [0, 0], sure: 0 };
  /* n0: bakis basladigi andaki kumanda (imlecin gosterdigi yon); bakis suresince ucak ona gore ucar */
  b.tut = (n0) => { if (b.ac) return; b.ac = true; if (b.k < .02) b.n0 = n0.slice(); };
  b.cevir = (dx, dy, kz) => { b.y = kis(b.y + dx * kz, -GOR.yan, GOR.yan); b.p = kis(b.p - dy * kz, -GOR.asagi, GOR.yukari); };
  b.birak = () => { b.ac = false; }; b.sifir = () => { Object.assign(b, { ac: false, y: 0, p: 0, oy: 0, op: 0, k: 0, Y: 0, P: 0, yakAc: false }); };
  b.adim = (dt, oy, op) => {
    const e = Math.min(1, dt * 3.6); b.oy += (oy - b.oy) * e; b.op += (op - b.op) * e; if (b.ac) b.sure += dt; else { const g = Math.exp(-dt * 6.5); b.y *= g; b.p *= g; if (Math.abs(b.y) < .15 && Math.abs(b.p) < .15) b.y = b.p = 0; }
    b.k = b.ac ? Math.min(1, b.k + dt * 9) : Math.min(b.k, kis(Math.max(Math.abs(b.y), Math.abs(b.p)) / 7, 0, 1)); b.Y = kis(b.oy * (1 - b.k) + b.y, -GOR.yan, GOR.yan); b.P = kis(b.op * (1 - b.k) + b.p, -GOR.asagi, GOR.yukari); b.yak += ((b.yakAc ? 1 : 0) - b.yak) * Math.min(1, dt * 9);
  };
  /* arkaya bakarken govde de doner: goz yana ve biraz one kayar, koltuk basligi gorusu daha az kapatir (m) */
  b.boyun = (y = b.Y) => { const s = yumusak((Math.abs(y) - 45) / 90); return [Math.sign(y) * .18 * s, .015 * s, -.07 * s]; };
  return b;
}
