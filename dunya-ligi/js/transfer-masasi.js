/* TRANSFER MASASI (15 Ara 2026, tasarim-7 pazari): bir transferin dort adimi TEK yerde — teklif (kulup) -> ikna (oyuncu) -> ozet -> imza.
   SAF: ekran ve depo yok; lig nesnesini degistirir, cagiran kaydeder. Kural burada YAZILMAZ: transfer.js, pazarlik.js, riza.js, soz.js cagrilir.
   Sira ve denetimler uygulama.js #btnTeklif / iknaSurdur / anlasmayiImzala ile ayni; tek fark: istekli oyuncuda da son soz imza ozetidir.
   Kalici alanlar (asil oyunla ortak): lig.pazarliklar, pazarlikHafizasi, rizaHafizasi, rizaGorusmeleri, bekleyenAnlasma. */
import { teklifiDenetle, teklifiUygula, transferKasaEtkisi, yapayKadroEngeli, yapayHesap, kademeBul } from './transfer.js?v=1797972897';
import { pazarlikAc, pazarlikAnahtari, teklifYap, karsiTalep, sabirKademesi, VARSAYILAN_PAZARLIK } from './pazarlik.js?v=1797972897';
import { ilgi, iknaEt, rizaGirdisi, imzaPrimiHesapla, KADEME_AD, VARSAYILAN_RIZA } from './riza.js?v=1797972897';
import { sozAyari, sozKaydi, sozMetni, sozSayilari } from './soz.js?v=1797972897';
import { harcanabilirKasa } from './sezonprimi.js?v=1797972897';
import { piyasaMaasi } from './ekonomi.js?v=1797972897';
import { imzaSecenekleri, imzaSozlesmesiYaz } from './sozlesme.js?v=1797972897';   /* 22 Ara: imzada sözleşme süresi */

const hafta = lig => Number(lig && lig.oynananHafta) || 0, r3 = x => Math.round(x * 1000) / 1000;
const takimi = (lig, id) => lig.takimlar.find(t => t.kadro.some(o => o && o.id === id)) || null;
const bul = (lig, id) => lig.takimlar.find(t => t.id === id);
const kur_ = (kime, verilen, istenen, nakit) => ({ id: 'masa', kimden: 'ben', kime, verilen, istenen, nakit: Number(nakit) || 0 });

/** Secimden teklif: {oyuncuId, verilenId?: [], nakit}. Oyuncu bizdeyse ya da ligde degilse null. */
export function masaTeklifi(lig, { oyuncuId, verilenId = [], nakit = 0 }) {
  const al = takimi(lig, oyuncuId), ben = bul(lig, 'ben'); if (!al || al.id === 'ben' || !ben) return null;
  return kur_(al.id, ben.kadro.filter(o => verilenId.includes(o.id)), al.kadro.filter(o => o.id === oyuncuId), nakit);
}
const buHafta = (lig, id) => { const g = (lig.rizaGorusmeleri || {})[id + '|ben']; return g && g.hafta === hafta(lig) ? g : null; };
export const oyuncuIlgisi = (lig, kurallar, id) => { const al = takimi(lig, id); return ilgi(rizaGirdisi(lig, al.kadro.find(o => o.id === id), al, bul(lig, 'ben'), kurallar)); };

/** Acik gorusme (bu hafta) ya da null. Teklifteki oyuncu kumesi degisirse baska gorusmedir. */
export function acikGorusme(lig, kurallar, t) {
  const pz = (lig.pazarliklar || {})[pazarlikAnahtari(t)]; if (!pz || pz.durum !== 'acik' || pz.hafta !== hafta(lig) || !pz.tur) return null;
  return gorunum(lig, kurallar, t, pz);
}
function gorunum(lig, kurallar, t, pz) {
  const d = Object.assign({}, VARSAYILAN_PAZARLIK, (kurallar.transfer || {}).pazarlik || {}), k = karsiTalep(pz, t, lig, kurallar);
  return { tur: pz.tur, enCok: d.enCokTur, sabir: sabirKademesi(pz.sabir, d), sabirPay: Math.max(0, Math.min(1, pz.sabir / d.sabir)), talep: k.yon === 'senOde' ? k.tutar : -k.tutar };
}

/** SOR: kulubun acilis istegi (tur ve sabir harcamaz). @returns {{tamam:boolean, sebep?:string, talep?:number}} eksi: kulup ustune para verir */
export function ilkIstek(lig, kurallar, t) {
  const ac = pazarlikAc(t, lig, kurallar, lig.pazarlikHafizasi || {}); if (!ac.tamam) return ac;
  const k = karsiTalep(ac.durum, t, lig, kurallar); return { tamam: true, talep: k.yon === 'senOde' ? k.tutar : -k.tutar };
}

/** Teklifin kulubun o anki istegine orani (verilen oyuncu + net nakit). Motorun kabul, sabir ve kopma esikleri AYNI orana bakar. @returns {{oran:number, ad:'tamam'|'cokYakin'|'yakin'|'uzak'|'kirici'}|null} */
export function yakinlik(lig, kurallar, t) {
  const acik = (lig.pazarliklar || {})[pazarlikAnahtari(t)]; let pz = acik && acik.durum === 'acik' && acik.hafta === hafta(lig) ? acik : null;
  if (!pz) { const ac = pazarlikAc(t, lig, kurallar, lig.pazarlikHafizasi || {}); if (!ac.tamam) return null; pz = ac.durum; }
  const d = Object.assign({}, VARSAYILAN_PAZARLIK, (kurallar.transfer || {}).pazarlik || {}), ist = pz.talep + Math.max(0, -(Number(t.nakit) || 0)), oran = ist > 0 ? yapayHesap(t, lig, kurallar).gelen / ist : 1;
  return { oran, ad: oran >= 1 ? 'tamam' : kademeBul(oran) === 'cokYakin' ? 'cokYakin' : oran >= 0.85 ? 'yakin' : oran >= d.hakaretEsigi ? 'uzak' : 'kirici' };
}

/** KULUP ADIMI: bir teklif turu. @returns {{adim:'hata'|'karsi'|'koptu'|'oyuncu'|'imza', sebep:string, ...}} */
export function teklifVer(lig, kurallar, secim) {
  const t = masaTeklifi(lig, secim); if (!t) return { adim: 'hata', sebep: 'Oyuncu artık o kulüpte değil.' };
  const h = teklifiDenetle(t, lig, kurallar); if (h.length) return { adim: 'hata', sebep: h[0], hepsi: h };
  const al = bul(lig, t.kime), ben = bul(lig, 'ben');
  const hayir = t.istenen.find(o => { const g = buHafta(lig, o.id); return g && !g.kabul && !ilgi(rizaGirdisi(lig, o, al, ben, kurallar)).kabul; });
  if (hayir) return { adim: 'hata', sebep: hayir.ad + ' ile bu hafta görüştün ve gelmek istemedi. Gelecek hafta yeniden deneyebilirsin.' };
  lig.pazarliklar = lig.pazarliklar || {}; lig.pazarlikHafizasi = lig.pazarlikHafizasi || {};
  const a = pazarlikAnahtari(t); let pz = lig.pazarliklar[a];
  if (!pz || pz.durum !== 'acik' || pz.hafta !== hafta(lig)) { const ac = pazarlikAc(t, lig, kurallar, lig.pazarlikHafizasi); if (!ac.tamam) return { adim: 'hata', sebep: ac.sebep }; pz = ac.durum; }
  const r = teklifYap(pz, t, lig, kurallar, lig.pazarlikHafizasi);
  if (r.kademe === 'cokUzak') { lig.rizaHafizasi = lig.rizaHafizasi || {}; t.istenen.forEach(o => { const k = o.id + '|ben'; lig.rizaHafizasi[k] = Object.assign({}, lig.rizaHafizasi[k], { hakaret: true }); }); }
  if (r.cevap === 'karsiTeklif') { lig.pazarliklar[a] = r.durum; return Object.assign({ adim: 'karsi', sebep: r.sebep, kademe: r.kademe, degisim: r.degisim || null }, gorunum(lig, kurallar, t, r.durum)); }
  delete lig.pazarliklar[a];
  if (r.cevap !== 'kabul') return { adim: r.cevap === 'gecersiz' ? 'hata' : 'koptu', sebep: r.sebep };
  const ikna = {}; t.istenen.forEach(o => { const g = buHafta(lig, o.id); if (g && g.kabul) ikna[o.id] = { imzaPrimi: Number(g.imzaPrimi) || 0, rolSozu: !!g.rolSozu, maasZammi: Number(g.maasZammi) || 0 }; });
  lig.bekleyenAnlasma = { kime: t.kime, verilenId: t.verilen.map(o => o.id), istenenId: t.istenen.map(o => o.id), nakit: t.nakit, hafta: hafta(lig), sebep: r.sebep, ikna };
  return Object.assign({ sebep: r.sebep }, bekleyen(lig, kurallar));
}

/** Bekleyen anlasma: hangi adimda. Gecersizse (hafta, kadro degismis) silinir ve null doner. */
export function bekleyen(lig, kurallar) {
  const ba = lig.bekleyenAnlasma; if (!ba) return null; const al = bul(lig, ba.kime), ben = bul(lig, 'ben');
  const verilen = ben ? ben.kadro.filter(o => ba.verilenId.includes(o.id)) : [], istenen = al ? al.kadro.filter(o => ba.istenenId.includes(o.id)) : [];
  if (!al || ba.hafta !== hafta(lig) || verilen.length !== ba.verilenId.length || istenen.length !== ba.istenenId.length) { delete lig.bekleyenAnlasma; return null; }
  ba.ikna = ba.ikna || {};
  const s = istenen.filter(o => !ba.ikna[o.id]).map(o => ({ o, g: ilgi(rizaGirdisi(lig, o, al, ben, kurallar)) })).find(x => !x.g.kabul);
  return { adim: s ? 'oyuncu' : 'imza', ba, t: kur_(ba.kime, verilen, istenen, ba.nakit), al, ben, isteksiz: s ? s.o : null, ilgi: s ? s.g : null };
}
const primToplam = ba => r3(Object.values(ba.ikna || {}).reduce((a, x) => a + (Number(x.imzaPrimi) || 0), 0));
function kasaSonra(lig, kurallar, b) { const k = transferKasaEtkisi(b.t, lig, kurallar); return harcanabilirKasa(lig, b.ben) - (k.veren.once - k.veren.sonra); }
export function sozVerilebilir(lig, kurallar) { const a = sozAyari(kurallar); return !!a.acik && !(kurallar.moral && kurallar.moral.acik === false) && (lig.fikstur || []).length - hafta(lig) >= sozSayilari(kurallar).N; }

/** OYUNCU ADIMI secenekleri: prim, soz, maas. Para kapaliysa ilgili alan null. */
export function iknaSecenekleri(lig, kurallar, o) {
  const e = kurallar.ekonomi || {}, pm = piyasaMaasi(o, e), d = Object.assign({}, VARSAYILAN_RIZA, (kurallar.transfer || {}).riza || {});
  return { prim: e.acik ? imzaPrimiHesapla(o, kurallar) : null, soz: sozVerilebilir(lig, kurallar) ? sozMetni(kurallar) : null, maas: e.acik ? [0, ...d.maasZamSecenekleri].map(z => ({ z, tutar: r3(pm * (1 + z)) })) : null };
}
/** OYUNCU ADIMI: haftada bir ikna gorusmesi. {kartlar: en cok 2 ('proje','rol','duygu','para'), rolSozu, maasZammi} */
export function iknaDene(lig, kurallar, { kartlar = [], rolSozu = false, maasZammi = 0 }) {
  const b = bekleyen(lig, kurallar); if (!b) return { adim: 'hata', sebep: 'Anlaşma geçersiz oldu (hafta değişti ya da oyuncu artık orada değil).', bitti: true };
  if (b.adim === 'imza') return Object.assign({ sebep: 'İkna gerekmiyor.' }, b);
  if (kartlar.length > 2) return { adim: 'hata', sebep: 'En çok 2 kart seçebilirsin.' };
  if (rolSozu && !sozVerilebilir(lig, kurallar)) return { adim: 'hata', sebep: 'Rol sözü şu an verilemez (sezonun kalan maçı yetmiyor ya da moral kapalı).' };
  const o = b.isteksiz, prim = kartlar.includes('para') && (kurallar.ekonomi || {}).acik ? imzaPrimiHesapla(o, kurallar) : 0;
  if (prim > 0 && kasaSonra(lig, kurallar, b) < primToplam(b.ba) + prim) return { adim: 'hata', sebep: 'İmza primi için kasan yetmiyor.' };
  lig.rizaGorusmeleri = lig.rizaGorusmeleri || {};
  const r = iknaEt(Object.assign(rizaGirdisi(lig, o, b.al, b.ben, kurallar), { kartlar, rolSozu, maasZammi, hafta: hafta(lig), gorusmeHafizasi: lig.rizaGorusmeleri }));
  if (!r.tamam) return { adim: 'hata', sebep: r.sebep };
  if (!r.kabul) { delete lig.bekleyenAnlasma; return { adim: 'olmadi', kademe: KADEME_AD[r.kademe] || r.kademe, etkiler: r.etkiler, sebep: o.ad + ' bu hafta gelmiyor.' }; }
  b.ba.ikna[o.id] = { imzaPrimi: Number(r.imzaPrimi) || 0, rolSozu: !!rolSozu, maasZammi: Number(maasZammi) || 0 };
  lig.rizaGorusmeleri[o.id + '|ben'] = Object.assign({ hafta: hafta(lig), kabul: true }, b.ba.ikna[o.id]);
  return Object.assign({ sebep: o.ad + ' ikna oldu.', etkiler: r.etkiler }, bekleyen(lig, kurallar));
}

/** IMZA OZETI: yalniz bilinen kalemler; kasa motorun hesabi. */
export function imzaOzeti(lig, kurallar) {
  const b = bekleyen(lig, kurallar); if (!b || b.adim !== 'imza') return null; const k = transferKasaEtkisi(b.t, lig, kurallar), once = Number(b.ben.kasa) || 0, transfer = r3(k.veren.once - k.veren.sonra), prim = primToplam(b.ba), nakit = b.t.nakit;
  /* 22 Ara İMZA SÜRESİ (P4): gelen her oyuncunun seçilebilir bitişleri ve haftalık maaşı (anlaşılan zam dahil); ekran sayıyı BURADAN okur (tek kapı) */
  const sozlesme = {}; for (const o of b.t.istenen || []) sozlesme[o.id] = imzaSecenekleri(lig, o, kurallar, { zam: ((b.ba.ikna || {})[o.id] || {}).maasZammi || 0 });
  return { b, once, nakit, masraf: r3(transfer - nakit), prim, sonra: r3(once - transfer - prim), sozlesme };
}
/** IMZA: kurallar yeniden denetlenir, sonra uygulanir. bitis: {oyuncuId: son} imzada seçilen sözleşme bitişi (verilmezse tembel, bugünkü gibi).
    @returns {{tamam:boolean, sebep?:string, oyuncular?:string[]}} */
export function imzala(lig, kurallar, { bitis } = {}) {
  const b = bekleyen(lig, kurallar); if (!b) return { tamam: false, sebep: 'Anlaşma geçersiz oldu.' }; if (b.adim !== 'imza') return { tamam: false, sebep: 'Önce oyuncuyu ikna etmelisin.' };
  const h = teklifiDenetle(b.t, lig, kurallar), prim = primToplam(b.ba); if (prim > 0 && kasaSonra(lig, kurallar, b) < prim) h.push('İmza primi için kasan yetmiyor.');
  const ye = yapayKadroEngeli(b.t, lig, kurallar); if (ye) h.push(ye);
  if (h.length) { delete lig.bekleyenAnlasma; return { tamam: false, sebep: h[0] }; }
  /* 22 Ara İMZA SÜRESİ (P3): seçilen bitiş teklifiUygula'dan ÖNCE denetlenir; sunulmayan bitişte imza olmaz, kadrolar değişmez (anlaşma durur, yeniden seçilir) */
  const bit = bitis && typeof bitis === 'object' ? bitis : {};
  for (const [id, sn] of Object.entries(bit)) { const o = (b.t.istenen || []).find(x => x.id === id), s = o && imzaSecenekleri(lig, o, kurallar); if (!s || !s.secenek.some(q => q.son === Number(sn))) return { tamam: false, sebep: (o ? o.ad + ': ' : '') + 'bu sözleşme bitişi sunulmadı.' }; }
  if (teklifiUygula(b.t, lig, kurallar) === false) return { tamam: false, sebep: 'Takımlardan biri bulunamadı; kadrolar değişmedi.' };
  const ben = bul(lig, 'ben'), son = (lig.transferler || []).slice(-1)[0];
  if (prim > 0) { ben.kasa = r3((Number(ben.kasa) || 0) - prim); if (son) son.imzaPrimi = prim; }
  for (const [id, x] of Object.entries(b.ba.ikna)) { const g = ben.kadro.find(o => o.id === id); if (!g) continue;
    if (x.rolSozu) g.soz = sozKaydi(lig, 'ben', g, kurallar); if (x.maasZammi > 0) g.maasZammi = { carpan: Math.round((1 + x.maasZammi) * 100) / 100, hafta: g.katildigiHafta, sezon: g.katildigiSezon || null }; }
  /* 22 Ara (P3): sözleşme teklifiUygula eski sözleşmeyi sildikten SONRA yazılır; transfer kaydına da */
  const yazilan = {}; for (const [id, sn] of Object.entries(bit)) { const r = imzaSozlesmesiYaz(lig, 'ben', id, sn, kurallar); if (r.tamam) yazilan[id] = { son: r.son, carpan: r.carpan }; }
  if (son && Object.keys(yazilan).length) son.sozlesme = yazilan;
  if (son) son.kisiselSartlar = JSON.parse(JSON.stringify(b.ba.ikna)); delete lig.bekleyenAnlasma;
  return { tamam: true, oyuncular: b.ba.istenenId.slice() };
}
export const vazgec = lig => { delete lig.bekleyenAnlasma; };

/* ───────────────────────── SINAMA ───────────────────────── */
export async function transferMasasiSinamasi() {
  const s = [], ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' }), KU = await import('./kurallar.js?v=1797972897'), kur = JSON.parse(JSON.stringify(KU.VARSAYILAN_KURALLAR));
  const M = ['KL', 'KL', 'STP', 'STP', 'STP', 'STP', 'SLB', 'SGB', 'SLB', 'DOS', 'DOS', 'OS', 'OS', 'OOS', 'SLK', 'SGK', 'SNT', 'SNT'], takim = (id, r) => ({ id, ad: id, kasa: 60, kullanici: id === 'ben', kadro: M.map((m, i) => ({ id: id + i, ad: id + ' ' + i, mevki: m, reyting: r + (i % 5), yas: 24 + (i % 6), deger: 3, ulke: 'U' + i, kulup: 'K' + i })) });
  const lig = () => ({ sezon: '2026-27', oynananHafta: 0, fikstur: Array(34).fill({ maclar: [] }), sonuclar: [], takimlar: [takim('ben', 74), takim('r', 74)] }), x = { oyuncuId: 'r13', verilenId: ['ben13'], nakit: 0 };
  let l = lig(); const i = ilkIstek(l, kur, masaTeklifi(l, x)); ok('sorunca istek gelir, sabır harcanmaz', i.tamam && Number.isFinite(i.talep) && !Object.keys(l.pazarliklar || {}).length, JSON.stringify(i));
  ok('kendi oyuncun için masa açılmaz', masaTeklifi(l, { ...x, oyuncuId: 'ben3' }) === null); const bol = { ...x, nakit: Math.max(0, i.talep) };
  ok('çubuk: isteği karşılayan teklif tamam der', yakinlik(l, kur, masaTeklifi(l, bol)).ad === 'tamam'); const r = teklifVer(l, kur, bol); ok('isteği karşılayınca kulüp anlaşır', r.adim === 'oyuncu' || r.adim === 'imza', r.adim); ok('imzadan önce kadro değişmez', l.takimlar[0].kadro.some(o => o.id === 'ben13'));
  if (r.adim === 'oyuncu') { ok('ikna edilmeden imza atılamaz', imzala(l, kur).tamam === false); l.bekleyenAnlasma.ikna.r13 = { imzaPrimi: 0, rolSozu: true, maasZammi: 0.25 }; } else l.bekleyenAnlasma.ikna.r13 = { imzaPrimi: 0, rolSozu: true, maasZammi: 0.25 };
  const z = imzaOzeti(l, kur), m = imzala(l, kur), g = l.takimlar[0].kadro.find(o => o.id === 'r13'); ok('imza: kasa özetteki sayıya iner', m.tamam && Math.abs(l.takimlar[0].kasa - z.sonra) < 0.002, l.takimlar[0].kasa + ' / ' + z.sonra);
  ok('imza: oyuncu geldi, öbürü gitti, söz ve zam yazıldı', g && !l.takimlar[0].kadro.some(o => o.id === 'ben13') && g.soz && g.maasZammi && g.maasZammi.carpan === 1.25); ok('imzadan sonra anlaşma kapanır', !l.bekleyenAnlasma && bekleyen(l, kur) === null);
  l = lig(); let son = null; for (let n = 0; n < 6; n++) { son = teklifVer(l, kur, { oyuncuId: 'r13', verilenId: ['ben0'], nakit: 0 }); if (son.adim !== 'karsi') break; } ok('kötü teklifte görüşme kopar ya da reddedilir, sebep yazar', ['koptu', 'hata'].includes(son.adim) && !!son.sebep, son.adim + ': ' + son.sebep);
  l = lig(); teklifVer(l, kur, bol); l.oynananHafta = 1; ok('hafta değişince eski anlaşma düşer', bekleyen(l, kur) === null && !l.bekleyenAnlasma);
  { /* 22 Ara İMZA SÜRESİ (T6-T8, uçtan uca motor yolu): imzaOzeti seçenekleri → imzala(bitis) → kadro + maaş */
    const EK = await import('./ekonomi.js?v=1797972897'); l = lig(); const r2 = teklifVer(l, kur, bol); if (r2.adim === 'oyuncu' || r2.adim === 'imza') l.bekleyenAnlasma.ikna.r13 = { imzaPrimi: 0, rolSozu: false, maasZammi: 0.25 };
    const oz = imzaOzeti(l, kur), sc = oz && oz.sozlesme && oz.sozlesme.r13, uz = sc && sc.secenek[sc.secenek.length - 1];
    const red = imzala(l, kur, { bitis: { r13: 2099 } });
    ok('T8: sunulmayan bitiş: imza yok, iki kadro aynı, anlaşma duruyor', red.tamam === false && l.takimlar[0].kadro.some(o => o.id === 'ben13') && l.takimlar[1].kadro.some(o => o.id === 'r13') && !!l.bekleyenAnlasma, red.sebep);
    const m2 = imzala(l, kur, { bitis: { r13: uz && uz.son } }), g2 = l.takimlar[0].kadro.find(o => o.id === 'r13'), tk = (l.transferler || []).slice(-1)[0];
    ok('T6: seçilen bitiş yazıldı (imza bu sezon, yenilendi yok), transfer kaydında da', m2.tamam && g2 && g2.sozlesme && g2.sozlesme.son === uz.son && g2.sozlesme.imza === '2026-27' && !g2.sozlesme.yenilendi && tk && tk.sozlesme && tk.sozlesme.r13.son === uz.son, JSON.stringify(g2 && g2.sozlesme));
    ok('T4: imza ekranındaki haftalık maaş = imzadan sonra ödenen (zam 0,25 dahil)', g2 && EK.maas(g2, kur.ekonomi) === uz.maas, (g2 && EK.maas(g2, kur.ekonomi)) + ' / ' + (uz && uz.maas));
    l = lig(); teklifVer(l, kur, bol); l.bekleyenAnlasma.ikna.r13 = { imzaPrimi: 0, rolSozu: false, maasZammi: 0 }; const m3 = imzala(l, kur), g3 = l.takimlar[0].kadro.find(o => o.id === 'r13');
    ok('T7/geri uyum: bitiş verilmezse sözleşme yazılmaz (tembel, bugünkü gibi)', m3.tamam && g3 && !g3.sozlesme, JSON.stringify(g3 && g3.sozlesme));
  }
  return { satirlar: s, gecen: s.filter(y => y.gecti).length, toplam: s.length };
}
