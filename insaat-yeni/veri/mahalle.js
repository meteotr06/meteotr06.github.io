export const SOKAK = { yol: [-21.6, -13.7], bizim: [-13.7, -12.35], karsi: [-23.6, -21.6], z: [-62, 62], yolY: -.03, kaldirimY: .10,
  park: -20.55, seritler: [{ x: -17.95, yon: 1 }, { x: -15.35, yon: -1 }] };
export const KAPI = { x: -12.2, z0: -8.32, z1: -1.60 };
export const BINALAR = [
  { ad: 'komsu', x: [-10.4, 13.4], z: [-17.6, -8.8], kat: 3, h: 8.6, yuz: '-x', dukkan: true, sagir: true, t: 127 },
  { ad: 'kuzey1', x: [-12.35, -1.6], z: [-31.0, -17.7], kat: 5, yuz: '-x', dukkan: true, t: 61 },
  { ad: 'kuzey2', x: [-12.35, -2.2], z: [-46.4, -31.05], kat: 4, yuz: '-x', dukkan: true, t: 64 },
  { ad: 'kuzey3', x: [-12.35, -2.0], z: [-61.5, -46.45], kat: 5, yuz: '-x', t: 67 },
  { ad: 'bahceliev', x: [-11.6, -2.6], z: [11.0, 18.0], kat: 2, yuz: '-x', kiremit: true, bahce: true, t: 88 },
  { ad: 'guney1', x: [.9, 13.8], z: [9.2, 18.2], kat: 5, yuz: '-z', t: 733 },
  { ad: 'guney2', x: [-12.35, -1.8], z: [18.6, 31.5], kat: 4, yuz: '-x', dukkan: true, t: 62 },
  { ad: 'guney3', x: [-12.35, -2.0], z: [31.55, 46.5], kat: 5, yuz: '-x', dukkan: true, t: 71 },
  { ad: 'guney4', x: [-12.35, -2.0], z: [46.55, 61.5], kat: 4, yuz: '-x', t: 73 },
  { ad: 'dogu1', x: [14.3, 24.3], z: [-10.4, .3], kat: 5, yuz: '-x', arka: true, kiremit: true, t: 311 },
  { ad: 'dogu2', x: [15.0, 25.0], z: [.4, 13.4], kat: 6, yuz: '-x', arka: true, t: 415 },
  { ad: 'dogu3', x: [14.6, 24.6], z: [-24.6, -10.5], kat: 4, yuz: '-x', arka: true, kiremit: true, t: 418 },
  { ad: 'dogu4', x: [15.2, 25.2], z: [13.5, 27.0], kat: 5, yuz: '-x', arka: true, t: 421 },
  ...[[-61.5, -49.6, 4], [-49.55, -38.2, 5], [-38.15, -25.6, 4], [-25.55, -14.4, 5], [-14.35, -2.6, 3], [-2.55, 9.4, 3], [9.45, 20.6, 2], [20.65, 33.4, 4], [33.45, 45.0, 5], [45.05, 61.5, 4]].map(([a, b, kat], i) => ({ ad: 'karsi' + i, x: [-33.4, -23.6], z: [a, b], kat, yuz: '+x', dukkan: i !== 0 && i !== 9, kiremit: i % 3 === 1, t: 500 + i * 13 })),
  { ad: 'uckuzey', x: [-27, -7], z: [-79, -69], kat: 5, yuz: '+z', dukkan: true, t: 811 }, { ad: 'ucguney', x: [-27, -7], z: [69, 79], kat: 4, yuz: '-z', dukkan: true, t: 823 }];
export const yukseklik = b => b.h ?? 3.1 + (b.kat - 1) * 2.85 + (b.kiremit ? 1.0 : .85);
export const DIREK = [[-13.35, 34], [-13.35, 9.5], [-13.35, -12.5], [-13.35, -36]], LAMBA = [[-13.45, 22], [-13.45, -1.0], [-13.45, -24], [-21.85, 33], [-21.85, 10.5], [-21.85, -13], [-21.85, -36]];
export const AGAC = [[-10.4, 9.8, 6.4, 3], [-7.0, 9.9, 5.2, 8], [-21.95, -5.2, 7.2, 12], [-21.95, 17.6, 6.8, 19], [-21.95, -29, 7.0, 23], [-21.95, 40, 7.0, 29], [13.9, -8.9, 6.2, 27], [14.1, 13.2, 7.4, 31]];
export const PARK = [[-17.6, 1], [-11.4, 1], [-1.6, -1], [4.6, 1], [11.2, 1], [22.6, 1], [29.0, -1], [-27.5, 1], [-34.0, 1]];
export const SANTIYE = { baraka: { x: -8.6, z: 5.7, w: 5.9, d: 2.35, h: 2.6 }, perde: 2.3,
  tugla: [[-3.9, 6.55], [-2.6, 6.6]], kum: [9.9, 6.0, 1.5], kalip: [-10.6, 1.0], tuvalet: [-11.2, 3.4], pano: [-1.52, -12.28] };
export const YAYA = [{ yer: 'bizim', x: -13.0 }, { yer: 'karsi', x: -22.6 }];
export const ISCI = [{ is: 'pano', yol: [[-9.3, 3.2], [-9.2, -1.7]] }, { is: 'olcum', dur: [9.75, -1.6], bak: [6.2, 0] }, { is: 'isaret', dur: [-10.9, -1.0], bak: [-12, -5] }];
export const YONLER = { goz: [-5.4, 1.65, 3.0], fov: 62, bak: { acilis: [2.4, 1.10, -.7], dogu: [6, 1.6, .4], kuzey: [-4.0, 2.2, -8], bati: [-20, 2.4, -1.5], guney: [-3.6, 2.1, 12] }, gozu: { acilis: [11.0, 2.15, 3.5], bati: [-2.9, 1.65, 3.4], guney: [-4.4, 1.65, -2.6] }, aci: { acilis: 50 }, yuksek: { goz: [-19.5, 15.5, 21], bak: [1.5, 0, -1.5], fov: 48 } };
