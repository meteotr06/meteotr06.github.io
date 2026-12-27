export const ISLER = [
  { ad: 'İlk kamyon', soz: 'Beyaz çizginin içine basılı tut', tur: 'kamyon', hedef: 1, sure: 125 },
  { ad: 'Derine in', soz: 'Aynı çukuru derinleştir', tur: 'cukur', hedef: .70, sure: 190 },
  { ad: 'Tabanı bitir', soz: 'Kalan toprağı al, taban düz çıksın', tur: 'cukur', hedef: .93, sure: 175 },
];
export const EK = { ad: 'Beton erken geliyor', soz: 'Mikser yolda, tabanı hızlı bitir', carpan: .85, odul: 40, ceza: 20, esik: 80 };
export const PUAN = {
  miktar: 40, sure: 30, temizlik: 30,
  yuk: { bos: 4, tam: 8.6, azami: 10.2, tasma: 1.4 },
  temiz: [.75, 2.4],
  boru: 10,
  gec: .7,
  iyi: 80, orta: 55, ovgu: .7,
  kala: .01,
  yeter: { kat: 2, pay: .3 },
};
export const KADEME = { esik: 240, oran: .95, enAz: .80 };
