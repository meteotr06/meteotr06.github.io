if(![].at)Object.defineProperty(Array.prototype,"at",{value(n){n=Math.trunc(n)||0;return this[n<0?n+this.length:n]},writable:true,configurable:true});          // iPhone 15.0-15.3
// 5 yer. esya: mektup kelimesinin sahnedeki yeri (metre)
const SAHNELER=[
 {ad:"metro", yer:MT.yer.metro[0], git:MT.yer.metro[1], icin:MT.yer.metro[2], esya:{x:.29,y:.05,w:.6,h:.24}},
 {ad:"okul", yer:MT.yer.okul[0], git:MT.yer.okul[1], icin:MT.yer.okul[2], esya:{x:.35,y:2.75,w:2.46,h:.93}},
 {ad:"sokak", yer:MT.yer.sokak[0], git:MT.yer.sokak[1], icin:MT.yer.sokak[2], esya:{x:.30,y:2.48,w:1.5,h:.45}},
 {ad:"otobus", yer:MT.yer.otobus[0], git:MT.yer.otobus[1], icin:MT.yer.otobus[2], esya:{x:.32,y:2.42,w:1.75,h:.7}},
 {ad:"ev", yer:MT.yer.ev[0], git:MT.yer.ev[1], icin:MT.yer.ev[2], esya:{x:.32,y:1.45,w:.36,h:.46}}
];
