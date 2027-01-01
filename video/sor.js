// Kurgudan önce sorulanlar. Saf: yalnız duruma bakar, hangi soruların geçerli olduğunu ve her cevabın hangi ayarı değiştirdiğini verir.
// d: D'nin kendisi · b: { video, foto, sure (çekimlerin toplamı), ses, muz, muzSn (kurgu müziğin boyundaysa müziğin kalan süresi), yuz } · c: verilmiş cevaplar
export const SORU = [
  { id: 'his', b: 'Nasıl bir video olsun?', s: () => [['Sakin', { ritim: 'sakin', gecis: 'yumusak', renk: 'sicak' }], ['Doğal', { ritim: 'olagan', gecis: 'kesme', renk: 'kendi' }], ['Hareketli', { ritim: 'hizli', gecis: 'kesme', renk: 'canli' }], ['Film gibi', { ritim: 'olagan', gecis: 'yumusak', renk: 'film' }]] },
  { id: 'sure', b: 'Ne kadar sürsün?', s: (d, b) => { const L = [15, 30, 60, 90].filter((n) => (!b.muzSn || b.muzSn > n + 2) && (b.video ? b.sure > n + 2 : n >= b.foto * 1.2 && n <= b.foto * 8)).map((n) => [`${n} saniye`, { sure: n }]); return b.muzSn ? [['Müzik kadar', { sure: 0 }, 'iyi'], ...L] : b.video ? [['En iyi yerleri', { sure: 0 }, 'iyi'], ['Hepsi kalsın', { sure: 0 }, 'tam'], ...L] : L; } },
  { id: 'kadraj', b: 'Neresi görünsün?', olur: (d, b) => b.video, s: (d, b) => [...(b.yuz ? [['Yüzüm yakın', { kadraj: 'yakin' }]] : []), ['Her şey geniş', { kadraj: 'genis' }], ['Karışık olsun', { kadraj: '' }], ...(b.video === 1 && !b.foto ? [['Hiç kesme, tek parça', { kadraj: 'tek', sus: false }]] : [])] },
  { id: 'dikkat', b: 'Nelere dikkat edeyim?', a: 'Kendi sözünle yaz. Birden çok şey isteyebilirsin.', yaz: 'istek', or: 'Örneğin: baştan 3 saniye at' },
  { id: 'sus', ince: true, b: 'Uzun susmalar atılsın mı?', olur: (d, b) => b.ses && b.video === 1 && !b.foto && ['konus', 'ders'].includes(d.tur) && d.kadraj !== 'tek', s: () => [['Atılsın', { sus: true }], ['Kalsın', { sus: false }]] },
  { id: 'muzik', ince: true, b: 'Müzik ne kadar duyulsun?', olur: (d, b) => b.muz, s: (d, b) => [['Arkada kalsın', { muzDuz: 'kisik' }], ['Orta', { muzDuz: 'orta' }], ['Öne çıksın', { muzDuz: 'acik' }]] },
  { id: 'klip', ince: true, b: 'Çekimin kendi sesi de duyulsun mu?', olur: (d, b) => b.muz && b.ses, s: () => [['Duyulsun', { klipSes: true }], ['Yalnız müzik', { klipSes: false }]] },
  { id: 'ses', ince: true, b: 'Sesi düzelteyim mi?', a: 'Kısık sesi güçlendiririm, uğultuyu azaltırım.', olur: (d, b) => b.ses && !b.muz, s: () => [['Düzelt', { duzelt: true }], ['Olduğu gibi kalsın', { duzelt: false }]] },
  { id: 'isik', ince: true, b: 'Işığı ve rengi düzelteyim mi?', s: () => [['Düzelt', {}, 'ac'], ['Çekimdeki gibi kalsın', {}, 'kapa']] },
  { id: 'renk', ince: true, b: 'Renkler nasıl olsun?', s: () => [['Kendi rengi', { renk: 'kendi' }], ['Sıcak', { renk: 'sicak' }], ['Canlı', { renk: 'canli' }], ['Film', { renk: 'film' }], ['Siyah beyaz', { renk: 'sb' }]] },
  { id: 'gecis', ince: true, b: 'Görüntüler nasıl değişsin?', olur: (d, b) => b.video + b.foto > 1, s: () => [['Birden', { gecis: 'kesme' }], ['Yumuşakça', { gecis: 'yumusak' }]] },
  { id: 'baslik', ince: true, b: 'Başa başlık yazayım mı?', a: 'İstemiyorsan boş bırak.', yaz: 'baslik', or: 'Başlığın' },
  { id: 'yBoy', ince: true, b: 'Yazı ne kadar büyük olsun?', olur: (d) => d.baslik || d.soz.length, s: () => [['Küçük', { yBoy: 'kucuk' }], ['Orta', { yBoy: '' }], ['Büyük', { yBoy: 'buyuk' }]] },
  { id: 'son', ince: true, b: 'Video nasıl bitsin?', s: () => [['Birden', { karar: false }], ['Yavaşça kararsın', { karar: true }]] },
];
export const gecerli = (d, b) => SORU.filter((q) => (!q.olur || q.olur(d, b)) && (q.yaz || q.s(d, b).length > 1));
// Seçenek şu anki ayarla aynı mı; ekranda işaretli durur.
export const secili = (q, o, d, c) => o[2] ? c[q.id]?.ek === o[2] : (!q.s || q.id !== 'sure' || c.sure) && Object.entries(o[1]).every(([k, v]) => d[k] === v);
