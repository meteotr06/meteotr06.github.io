// FIKSTUR uretici - Berger (devirli) yontemi.
// Herkes herkesle bir kez; cift devreli ise ikinci yarida ev sahipligi doner.
// Tek sayida takim varsa bir takim o hafta BAY gecer.

/**
 * @param {string[]} takimlar takim kimlikleri
 * @param {object} kurallar  kurallar.fikstur
 * @returns {Array<{hafta:number, maclar:Array<{ev:string, dep:string}>}>}
 */
export function fiksturUret(takimlar, kurallar) {
  const bayMi = takimlar.length % 2 === 1;
  /* BAY yer tutucusu SABIT yuvada (Ö-16): o zaman obur takimlarin ev/deplasman dizisi hic bozulmaz. */
  const t = bayMi ? [null].concat(takimlar) : takimlar.slice();

  const n = t.length;
  const haftaSayisi = n - 1;
  const ilkYari = [];

  // Berger: ilk takim sabit, digerleri saat yonunde doner
  const sira = t.slice(1);
  for (let h = 0; h < haftaSayisi; h++) {
    const maclar = [];
    const dizi = [t[0]].concat(sira);
    for (let i = 0; i < n / 2; i++) {
      const a = dizi[i];
      const b = dizi[n - 1 - i];
      if (a === null || b === null) continue;   // BAY
      /* EV / DEPLASMAN (Ö-16, 24 Kas 2026 aksam): standart cember deseni. Sabit takim haftadan haftaya degisir, obur yuvalarda
         ev sahipligi yuvanin tek/cift olusuna bagli; takim her hafta bir yuva kaydigi icin E/D sirayla gelir. Olculdu (2-20 takim):
         toplam mola kuramsal en az. Tarihce: once (h + i) % 2 (tek devrelide 0 ic / 7 dis), sonra acgozlu dengeleme (toplam dengeli
         ama ust uste 9 deplasman). Tohum yok, ayni girdi ayni fikstur. */
      const aEv = i === 0 ? h % 2 === 0 : i % 2 === 1;
      maclar.push(aEv ? { ev: a, dep: b } : { ev: b, dep: a });
    }
    ilkYari.push({ hafta: h + 1, maclar });
    sira.unshift(sira.pop());                   // dondur
  }

  /* HAFTA KAYDIRMA: cift devrelide iki yarinin birlestigi yerde 3 ust uste olusuyordu; ilk iki haftayi sona almak onu 2'ye indiriyor
     (olculdu, 6-20 cift sayi; 4 takimda 3'un altina inilemiyor). Toplam mola degismez. */
  if (!bayMi && n >= 6) { ilkYari.push(...ilkYari.splice(0, 2)); ilkYari.forEach((x, i) => { x.hafta = i + 1; }); }

  if (!kurallar || !kurallar.ciftDevreli) return ilkYari;

  const ikinciYari = ilkYari.map((h, i) => ({
    hafta: haftaSayisi + i + 1,
    maclar: h.maclar.map(m => ({ ev: m.dep, dep: m.ev })),
  }));
  return ilkYari.concat(ikinciYari);
}

/** Her takimin kac ic, kac dis saha macı var? Dengeyi denetlemek icin. */
export function evDagilimi(fikstur) {
  const say = {};
  for (const h of fikstur) {
    for (const m of h.maclar) {
      say[m.ev] = say[m.ev] || { ev: 0, dep: 0 };
      say[m.dep] = say[m.dep] || { ev: 0, dep: 0 };
      say[m.ev].ev++;
      say[m.dep].dep++;
    }
  }
  return say;
}

/* ───────────────────────── SINAMA (Ö-16) ───────────────────────── */
export function fiksturSinamasi() {
  const s = [];
  const ok = (ad, sart, not) => s.push({ ad, gecti: !!sart, not: not || '' });
  const olc = (n, cift) => {
    const ids = Array.from({ length: n }, (_, i) => 't' + i), f = fiksturUret(ids, { ciftDevreli: cift });
    const say = {}, dz = Object.fromEntries(ids.map(i => [i, []])); let ikiMac = 0, haftaNo = true;
    f.forEach((h, i) => { if (h.hafta !== i + 1) haftaNo = false; const bu = []; for (const m of h.maclar) { say[m.ev + '>' + m.dep] = (say[m.ev + '>' + m.dep] || 0) + 1; bu.push(m.ev, m.dep); dz[m.ev].push('E'); dz[m.dep].push('D'); } if (new Set(bu).size !== bu.length) ikiMac++; });
    let tam = true;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = say['t' + i + '>t' + j] || 0, b = say['t' + j + '>t' + i] || 0; if (cift ? (a !== 1 || b !== 1) : a + b !== 1) tam = false; }
    let enUzun = 0, mola = 0, fark = 0, macSayisi = new Set();
    for (const i of ids) { let c = 0, son = null; for (const x of dz[i]) { if (x === son) { c++; mola++; } else c = 1; son = x; enUzun = Math.max(enUzun, c); } fark = Math.max(fark, Math.abs(dz[i].filter(x => x === 'E').length * 2 - dz[i].length)); macSayisi.add(dz[i].length); }
    return { n, tam, ikiMac, haftaNo, enUzun, mola, fark, hafta: f.length, esitMac: macSayisi.size === 1 };
  };
  const cift = [], tek = []; for (let n = 2; n <= 20; n++) { cift.push(olc(n, true)); tek.push(olc(n, false)); }
  ok('CIFT devreli 2-20 takim: herkes herkesle bir ic bir dis, haftada en cok bir mac, hafta numaralari sirali, mac sayisi esit', cift.every(q => q.tam && q.ikiMac === 0 && q.haftaNo && q.esitMac), JSON.stringify(cift.filter(q => !(q.tam && q.ikiMac === 0 && q.haftaNo && q.esitMac)).map(q => q.n)));
  ok('TEK devreli 2-20 takim: herkes herkesle bir kez, haftada en cok bir mac', tek.every(q => q.tam && q.ikiMac === 0 && q.haftaNo && q.esitMac));
  ok('ic saha dengesi: cift devrelide fark 0, tek devrelide en cok 1', cift.every(q => q.fark === 0) && tek.every(q => q.fark <= 1), JSON.stringify(tek.map(q => q.fark)));
  /* Ö-16 (arastirma TURNUVA-FORMATI + 8097 olcumu): eski dagitimda 8 takimda 4, 12 de 7, 18 de 9 mac ust uste ev ya da deplasman vardi; toplam mola 54 (8) / 338 (20). */
  ok('Ö-16: ust uste ev ya da deplasman en cok 2 (4 takimda 3: baska yolu yok)', cift.every(q => q.enUzun <= (q.n === 4 ? 3 : 2)) && tek.every(q => q.enUzun <= 2), JSON.stringify(cift.map(q => q.n + ':' + q.enUzun)));
  ok('Ö-16: cift sayida takimda toplam mola kuramsal en az (cift devreli 3n-6, tek devreli n-2)', cift.filter(q => q.n % 2 === 0).every(q => q.mola === Math.max(0, 3 * q.n - 6)) && tek.filter(q => q.n % 2 === 0).every(q => q.mola === q.n - 2), JSON.stringify(cift.filter(q => q.n % 2 === 0).map(q => q.n + ':' + q.mola)));
  ok('ayni girdi ayni fikstur (belirlenimci)', JSON.stringify(fiksturUret(['a', 'b', 'c', 'd', 'e'], { ciftDevreli: true })) === JSON.stringify(fiksturUret(['a', 'b', 'c', 'd', 'e'], { ciftDevreli: true })));
  return { satirlar: s, gecen: s.filter(x => x.gecti).length, toplam: s.length };
}
