

import { sahayaCikabilirler } from './kondisyon.js?v=143066390915068';
import { uretec, tohumla } from './simulasyon.js?v=143066390915068';
const ADLAR = (
  'Ali Zaning,Can Verski,Emre Pelmont,Mert Marford,Deniz Morsoy,Arda Norent,Kaan Torsen,Efe Demas,Umut Tunani,Barış Cordal,Onur Corson,Selim Salell,Tarık Karmont,Yusuf Walford,Kerem ' +
  'Stenton,Alp Malent,Luca Salmont,Mateo Yalsen,Noah Ralski,Leo Salez,Hugo Linov,Theo Zanovic,Milan Morman,Ivan Velini,Nico Verov,Dario Delani,Joel Talur,Tomas Harman,Rafael ' +
  'Karard,Diego Talberg,Bruno Linmont,Andre Tunley,Liam Yalent,Oscar Linson,Felix Ralur,Jonas Branay,Adam Delis,Samir Talski,Karim Ferol,Idris Galetti,Emil Berani,Marco Coray,Pablo ' +
  'Kelani,Lucas Akmont,Elias Karcan,Victor Corez,Aaron Doren,Tiago Haric,Sami Malman,Omar Branur,Yasin Tunetti,Berk Kelmont,Tuna Demovic,Ozan Pelis,Erik Akell,Anton Salan,Pedro ' +
  'Pelcan,Rui Ralic,Iker Malell,Malik Halson,Ali Harez,Can Dorberg,Emre Harton,Mert Stenan,Deniz Galur,Arda Rosani,Kaan Delovic,Efe Stenford,Umut Kormont,Barış Demini,Onur ' +
  'Berford,Selim Verane,Tarık Pelford,Yusuf Rosen,Kerem Morman,Alp Malson,Luca Tordal,Mateo Yalsoy,Noah Demton,Leo Baletti,Hugo Sersen,Theo Yalcan,Milan Kelberg,Ivan Kelell,Nico ' +
  'Talford,Dario Delay,Joel Demic,Tomas Demini,Rafael Morsen,Diego Marent,Bruno Rosis,Andre Pelur,Liam Harski,Oscar Tunini,Felix Norent,Jonas Fercan,Adam Balent,Samir Ferdal,Karim ' +
  'Walane,Idris Karmont,Emil Morent,Marco Stenier,Pablo Valen,Lucas Keletti,Elias Serton,Victor Karent,Aaron Galero,Tiago Balay,Sami Walan,Omar Marane,Yasin Haras,Berk Sersen,Tuna ' +
  'Yalovic,Ozan Stenell,Erik Berkin,Anton Feren,Pedro Delsen,Rui Waldal,Iker Pelsen,Malik Zanski,Ali Talani,Can Velcan,Emre Morani,Mert Doras,Deniz Saldal,Arda Valane,Kaan Kelane,Efe ' +
  'Morov,Umut Talan,Barış Karero,Onur Demsoy,Selim Yalski,Tarık Malier,Yusuf Akic,Kerem Torani,Alp Tunan,Luca Peletti,Mateo Corski,Noah Talis,Leo Branmont,Hugo Demen,Theo Norski,Milan ' +
  'Verton,Ivan Harsen,Nico Norol,Dario Karur,Joel Velcan,Tomas Akier,Rafael Corski,Diego Salen,Bruno Demton,Andre Linol,Liam Torovic,Oscar Maren,Felix Seretti,Jonas Varman,Adam ' +
  'Korberg,Samir Haric,Karim Baler,Idris Seran,Emil Normont,Marco Harkin,Pablo Karing,Lucas Akur,Elias Talov,Victor Valing,Aaron Norez,Tiago Akier,Sami Halas,Omar Salton,Yasin ' +
  'Dorol,Berk Talard,Tuna Ralic,Ozan Branini,Erik Talley,Anton Morard,Pedro Demen,Rui Balcan,Iker Tunson,Malik Vermont,Ali Valton,Can Beras,Emre Haling,Mert Linini,Deniz Yalero,Arda ' +
  'Haretti,Kaan Keldal,Efe Torur,Umut Ferent,Barış Morard,Onur Ralas,Selim Zanane,Tarık Dorsoy,Yusuf Walovic,Kerem Balsen,Alp Torberg,Luca Stenov,Mateo Demmont,Noah Zanero,Leo ' +
  'Korini,Hugo Velberg,Theo Karis,Milan Demell,Ivan Yalis,Nico Galley,Dario Linani,Joel Feren,Tomas Sertaş,Rafael Verkin,Diego Halell,Bruno Morberg,Andre Rosing,Liam Kelay,Oscar ' +
  'Linent,Felix Walay,Jonas Kelic,Adam Bercan,Samir Akson,Karim Torsen,Idris Walay,Emil Balol,Marco Tunier,Pablo Karay,Lucas Verol,Elias Veretti,Victor Delol,Aaron Tunsoy,Tiago ' +
  'Tunas,Sami Norford,Omar Corkin,Yasin Yalcan,Berk Karley,Tuna Ralez,Ozan Stenski,Erik Velton,Anton Malovic,Pedro Korov,Rui Corell,Iker Korani,Malik Torkin,Ali Serovic,Can ' +
  'Demmont,Emre Ferol,Mert Torane,Deniz Torberg,Arda Tunley,Kaan Galur,Efe Walane,Umut Veletti,Barış Maray,Onur Ferton,Selim Korberg,Tarık Berol,Yusuf Serov,Kerem Kelani,Alp ' +
  'Karan,Luca Halur,Mateo Linero,Noah Rosez,Leo Maray,Hugo Velley,Theo Malovic,Milan Valov,Ivan Norier,Nico Walley,Dario Branas,Joel Ferini,Tomas Berkin,Rafael Zanani,Diego ' +
  'Harur,Bruno Harkin,Andre Linetti,Liam Velley,Oscar Feran,Felix Ralane,Jonas Branur,Adam Corent,Samir Demer,Karim Delis,Idris Halez,Emil Morell,Marco Serley,Pablo Coran,Lucas ' +
  'Demcan,Elias Pelol,Victor Doretti,Aaron Verdal,Tiago Malier,Sami Varsen,Omar Marol,Yasin Berton,Berk Pelkin,Tuna Linsoy,Ozan Salol,Erik Talent,Anton Roskin,Pedro Velis,Rui ' +
  'Pelero,Iker Karetti,Malik Norane,Ali Zaner,Can Feretti,Emre Zanis,Mert Berero,Deniz Valberg,Arda Haling,Kaan Serton,Efe Delford,Umut Akski,Barış Deletti,Onur Maler,Selim ' +
  'Balis,Tarık Harell,Yusuf Akovic,Kerem Seretti,Alp Veldal,Luca Velez,Mateo Norsoy,Noah Delero,Leo Stenero,Hugo Harell,Theo Seren,Milan Koretti,Ivan Galford,Nico Talier,Dario ' +
  'Talis,Joel Veling,Tomas Serkin,Rafael Zanent,Diego Zantaş,Bruno Zanski,Andre Dorford,Liam Yalell,Oscar Keldal,Felix Valier,Jonas Kelkin,Adam Corini,Samir Pelic,Karim Korane,Idris ' +
  'Cordal,Emil Roscan,Marco Halberg,Pablo Nortaş,Lucas Linan,Elias Coretti,Victor Balton,Aaron Talur,Tiago Harson,Sami Keletti,Omar Velen,Yasin Serovic,Berk Rosdal,Tuna Torell,Ozan ' +
  'Marton,Erik Berford,Anton Yalez,Pedro Walovic,Rui Balton,Iker Doretti,Malik Corton,Ali Malmont,Can Bersen,Emre Walur,Mert Stenane,Deniz Branent,Arda Ferov,Kaan Tuntaş,Efe ' +
  'Haretti,Umut Toric,Barış Demovic,Onur Raler,Selim Zanol,Tarık Ralez,Yusuf Torent,Kerem Yalen,Alp Valez,Luca Torer,Mateo Varero,Noah Marton,Leo Corford,Hugo Torero,Theo ' +
  'Deletti,Milan Valdal,Ivan Branovic,Nico Marcan,Dario Verberg,Joel Tunen,Tomas Linton,Rafael Balcan,Diego Stener,Bruno Varov,Andre Pelsen,Liam Haras,Oscar Walas,Felix Bercan,Jonas ' +
  'Harol,Adam Karov,Samir Balkin,Karim Halan,Idris Deling,Emil Velol,Marco Ralski,Pablo Berier,Lucas Malberg,Elias Salcan,Victor Tunford,Aaron Verman,Tiago Delley,Sami Galier,Omar ' +
  'Pelski,Yasin Valane,Berk Braning,Tuna Valson,Ozan Torard,Erik Korani,Anton Halini,Pedro Marier,Rui Talkin,Iker Tunovic,Malik Velmont,Ali Stenini,Can Harier,Emre Tunman,Mert ' +
  'Malol,Deniz Galic,Arda Halane,Kaan Salis,Efe Ralis,Umut Demier,Barış Salic,Onur Malford,Selim Branman,Tarık Karton,Yusuf Ferberg,Kerem Korini,Alp Pelman,Luca Talani,Mateo ' +
  'Ralan,Noah Galton,Leo Walov,Hugo Maldal,Theo Malsoy,Milan Galic,Ivan Pelard,Nico Ferski,Dario Veling,Joel Zanier,Tomas Malski,Rafael Talane,Diego Akton,Bruno Zanberg,Andre ' +
  'Dorski,Liam Torini,Oscar Deler,Felix Karton,Jonas Delkin,Adam Akic,Samir Fersoy,Karim Yalski,Idris Zanane,Emil Ferkin,Marco Morkin,Pablo Linan,Lucas Norier,Elias Yalsoy,Victor ' +
  'Norer,Aaron Serur,Tiago Zaning,Sami Stening,Omar Branane,Yasin Galier,Berk Torton,Tuna Norani,Ozan Sermont,Erik Corani,Anton Yalur,Pedro Corley,Rui Akell,Iker Halsoy,Malik ' +
  'Branent,Ali Zankin,Can Stenier,Emre Saletti,Mert Bransen,Deniz Koray,Arda Delski,Kaan Tunol,Efe Norberg,Umut Kelay,Barış Tuntaş,Onur Harent,Selim Morski,Tarık Valtaş,Yusuf ' +
  'Vartaş,Kerem Serberg,Alp Talier,Luca Varing,Mateo Rosford,Noah Ralur,Leo Dormont,Hugo Malmont,Theo Ralmont,Milan Rosberg,Ivan Ralani,Nico Marard,Dario Demell,Joel Brancan,Tomas ' +
  'Halov,Rafael Korez,Diego Velard,Bruno Dorez,Andre Yalay,Liam Verovic,Oscar Valov,Felix Stenberg,Jonas Karer,Adam Ferton,Samir Kelell,Karim Torell,Idris Stenol,Emil Tunic,Marco ' +
  'Verell,Pablo Galsen,Lucas Ferell,Elias Harol,Victor Feris,Aaron Walell,Tiago Galan,Sami Kelton,Omar Halic,Yasin Varmont,Berk Branard,Tuna Dordal,Ozan Morez,Erik Coras,Anton ' +
  'Kelovic,Pedro Dorovic,Rui Dorson,Iker Talmont,Malik Stenic,Ali Malford,Can Varsen,Emre Galol,Mert Varic,Deniz Salan,Arda Branas,Kaan Ferovic,Efe Waldal,Umut Halton,Barış ' +
  'Walford,Onur Stenez,Selim Sering,Tarık Galis,Yusuf Saltaş,Kerem Pelent,Alp Halani,Luca Walas,Mateo Korford,Noah Walberg,Leo Lindal,Hugo Stenley,Theo Linic,Milan Branini,Ivan ' +
  'Zanan,Nico Marovic,Dario Serson,Joel Tunski,Tomas Ralani,Rafael Galent,Diego Korovic,Bruno Linero,Andre Branell,Liam Rosen,Oscar Balsoy,Felix Harley,Jonas Delcan,Adam Branton,Samir ' +
  'Berman,Karim Coring,Idris Linmont,Emil Kelier,Marco Ferard,Pablo Valton,Lucas Delard,Elias Yalane,Victor Ralberg,Aaron Corez,Tiago Karson,Sami Valis,Omar Verent,Yasin Karski,Berk ' +
  'Ralell,Tuna Serer,Ozan Walell,Erik Zantaş,Anton Galez,Pedro Galman,Rui Veris,Iker Rosov,Malik Galsen,Ali Valtaş,Can Talley,Emre Vartaş,Mert Demov,Deniz Serford,Arda Balov,Kaan ' +
  'Talsen,Efe Ferard,Umut Feras,Barış Pelmont,Onur Balini,Selim Torkin,Tarık Maling,Yusuf Akard,Kerem Varell,Alp Karley,Luca Maldal,Mateo Stenford,Noah Linur,Leo Tunford,Hugo ' +
  'Varez,Theo Kelini,Milan Galent,Ivan Dorane,Nico Salent,Dario Ferur,Joel Branberg,Tomas Feretti,Rafael Dorberg,Diego Halas,Bruno Coren,Andre Korsoy,Liam Galani,Oscar Ferov,Felix ' +
  'Pelez,Jonas Taling,Adam Akberg,Samir Stenen,Karim Ferdal,Idris Tunovic,Emil Serdal,Marco Rosberg,Pablo Demkin,Lucas Balovic,Elias Corell,Victor Demez,Aaron Harov,Tiago Harberg,Sami ' +
  'Valas,Omar Beras,Yasin Norovic,Berk Demane,Tuna Stenen,Ozan Morford,Erik Sersoy,Anton Valis,Pedro Liner,Rui Harer,Iker Taler,Malik Maler,Ali Pelard,Can Zanani,Emre Berovic,Mert ' +
  'Kelis,Deniz Halski,Arda Branley,Kaan Balen,Efe Varman,Umut Pelez,Barış Verini,Onur Balier,Selim Karard,Tarık Walini,Yusuf Yaler,Kerem Karent,Alp Dorsen,Luca Koray,Mateo ' +
  'Ralovic,Noah Deler,Leo Kordal,Hugo Veler,Theo Corero,Milan Ferier,Ivan Dormont,Nico Akis,Dario Linov,Joel Stenov,Tomas Versen,Rafael Serini,Diego Pelur,Bruno Rosay,Andre ' +
  'Corsen,Liam Harman,Oscar Malan,Felix Stenton,Jonas Linis,Adam Marol,Samir Kelent,Karim Maren,Idris Ralard,Emil Varski,Marco Bertaş,Pablo Sercan,Lucas Zanic,Elias Malero,Victor ' +
  'Yalic,Aaron Delent,Tiago Walcan,Sami Tunane,Omar Valell,Yasin Talovic,Berk Akini,Tuna Serberg,Ozan Zanol,Erik Salero,Anton Morcan,Pedro Vermont,Rui Haldal,Iker Talol,Malik Halier'
).split(',');
 
const AD_ULKE = [[/^(T[uü]rk|Azerba)/i, ['Ali', 'Can', 'Emre', 'Mert', 'Deniz', 'Arda', 'Kaan', 'Efe', 'Umut', 'Barış', 'Onur', 'Selim', 'Tarık', 'Yusuf', 'Kerem', 'Alp', 'Yasin', 'Berk', 'Tuna', 'Ozan']],
  [/^(Brazil|Portugal|Angola|Cape)/i, ['Rafael', 'Diego', 'Bruno', 'Andre', 'Lucas', 'Tiago', 'Pedro', 'Rui', 'Victor']], [/^(Spain|Argent|Colomb|Urug|Mexic|Chile|Ecuad|Peru|Parag|Venez|Boliv|Costa R|Hondur|Panama)/i, ['Mateo', 'Diego', 'Pablo', 'Iker', 'Nico', 'Dario', 'Bruno', 'Pedro', 'Victor']],
  [/^Italy/i, ['Luca', 'Dario', 'Marco', 'Nico', 'Mateo']], [/^(France|Belgium|Switz)/i, ['Hugo', 'Theo', 'Noah', 'Lucas', 'Leo', 'Adam', 'Victor']], [/^(German|Austria|Netherl|Denmark|Sweden|Norway|Finland|Iceland)/i, ['Jonas', 'Felix', 'Emil', 'Noah', 'Elias', 'Erik', 'Anton', 'Oscar', 'Leo']],
  [/^(England|Scotland|Wales|Ireland|Northern|United St|Austral|Canada|New Z)/i, ['Liam', 'Aaron', 'Joel', 'Oscar', 'Noah', 'Leo', 'Adam', 'Theo']], [/^(Croat|Serb|Bosn|Sloven|Monten|North Mac|Czech|Slovak|Poland|Ukrain|Russia|Bulgar)/i, ['Milan', 'Ivan', 'Luca', 'Tomas', 'Anton', 'Emil', 'Marco']],
  [/^(Moroc|Alger|Tunis|Egypt|Saudi|Iraq|Iran|Jordan|Qatar|United Arab|Syria|Leban|Senegal|Mali$|Guinea|Mauri)/i, ['Karim', 'Samir', 'Idris', 'Omar', 'Malik', 'Sami', 'Yusuf', 'Adam', 'Ali', 'Yasin']]];
const defter = (lig) => (lig.altyapi7 ||= { no: 0, kadro: {} });
export const altyapiMi = (o) => !!(o && o.altyapi);
 
export function altyapiGeri(lig) {
  let n = 0; for (const t of lig.takimlar) { const g = t.kadro.filter(altyapiMi); if (!g.length) continue; n += g.length; t.kadro = t.kadro.filter((o) => !altyapiMi(o)); const d = defter(lig).kadro, v = new Set((d[t.id] || []).map((o) => o.id)); d[t.id] = [...(d[t.id] || []), ...g.filter((o) => !v.has(o.id))]; if (Array.isArray(t.sabitOnbir)) t.sabitOnbir = t.sabitOnbir.filter((o) => !altyapiMi(o)); } return n;
}
 
export function altyapiYenile(lig) { altyapiGeri(lig); if (lig.altyapi7) lig.altyapi7.kadro = {}; }
function gencYap(lig, t, mevki, enCok, ekip) {
  const d = defter(lig), id = `ay-${t.id}-${++d.no}`, r = uretec(tohumla(`${lig.kurulus || ''}|${lig.macTuzu || ''}|${id}`)), hep = lig.takimlar.flatMap((x) => x.kadro).filter((o) => !altyapiMi(o)), kl = mevki === 'KL';
  const S = hep.filter((o) => o.mevki === mevki && o.reyting > 0), H = S.length ? S : hep.filter((o) => (o.mevki === 'KL') === kl && o.reyting > 0), s = H[Math.floor(r() * H.length)];    
  const g = (r() + r() + r() + r() - 2) / .577, rey = Math.max(44, Math.min(62, enCok, Math.round(53 + 4 * g))), kat = rey / (s ? s.reyting : rey), oz = (a) => Math.max(5, Math.min(99, Math.round((Number(s && s[a]) || 40) * kat)));
  const kul = new Set([...lig.takimlar.flatMap((x) => x.kadro), ...Object.values(d.kadro).flat()].map((o) => o.ad)); const U = {}; for (const o of t.kadro) if (o.ulke) U[o.ulke] = (U[o.ulke] || 0) + 1;
  const ulke = Object.keys(U).sort((a, b) => U[b] - U[a])[0] || '', T = AD_ULKE.find((x) => x[0].test(ulke)), uy = T ? ADLAR.filter((x) => T[1].includes(x.split(' ')[0]) && !kul.has(x)) : [], AL0 = uy.length ? uy : ADLAR.filter((x) => !kul.has(x)), ilk = new Set([...t.kadro, ...(d.kadro[t.id] || []), ...ekip].filter(altyapiMi).map((o) => o.ad.split(' ')[0])), AL1 = AL0.filter((x) => !ilk.has(x.split(' ')[0])), AL = AL1.length ? AL1 : AL0,     ad = AL.length ? AL[Math.floor(r() * AL.length)] : `Genç ${d.no}`;
  return { id, ad, kulup: '', lig: '', mevki, ulke, yas: 16 + Math.floor(r() * 3), reyting: rey, hucum: oz('hucum'), orta: oz('orta'), defans: oz('defans'), kaleci: kl ? rey : 10, hiz: Math.max(30, Math.min(90, Math.round(Number(s && s.hiz) || 60))), deger: .02, foto: '', kurgu: true, altyapi: true };
}
 
export function altyapiCagir(lig) {
  const R = []; if (!lig || !Array.isArray(lig.takimlar)) return R; const DEF = ['STP', 'SLB', 'SGB'], FOR = ['SNT', 'SLK', 'SGK'];
  for (const t of lig.takimlar) {
    const s0 = sahayaCikabilirler(lig, t.kadro), klYok = !s0.some((o) => o.mevki === 'KL'), adet = Math.max(11 - s0.length, klYok ? 1 : 0); if (adet <= 0) continue;
    const sira = klYok ? ['KL'] : [], say = (M, m) => s0.filter((o) => M.includes(o.mevki)).length + sira.filter((x) => M.includes(x)).length;
    for (const o of t.kadro) if (!s0.includes(o) && !altyapiMi(o) && o.mevki !== 'KL') sira.push(o.mevki);    
    while (sira.length < adet) sira.push(say(DEF) < 4 ? 'STP' : say(FOR) < 2 ? 'SNT' : 'OS');
    const depo = sahayaCikabilirler(lig, defter(lig).kadro[t.id] || []).slice().sort((x, y) => Number(x.id.split('-').pop()) - Number(y.id.split('-').pop())), enCok = Math.max(46, Math.min(62, ...t.kadro.filter((o) => !altyapiMi(o)).map((o) => Number(o.reyting) || 99)) - 1), v = new Set(t.kadro.map((o) => o.id)), gelen = [];
    for (const m of sira.slice(0, adet)) { const uy = depo.findIndex((o) => !v.has(o.id) && o.mevki === m), i = uy >= 0 ? uy : depo.findIndex((o) => !v.has(o.id) && (o.mevki === 'KL') === (m === 'KL')),    
      o = i >= 0 ? depo.splice(i, 1)[0] : gencYap(lig, t, m, enCok, gelen); v.add(o.id); o.katildigiHafta = (Number(lig.oynananHafta) || 0) + 1; o.katildigiSezon = lig.sezon || undefined; t.kadro.push(o); gelen.push(o); }    
    R.push({ takim: t.id, gelen, saglam: s0.length });
  }
  return R;
}
