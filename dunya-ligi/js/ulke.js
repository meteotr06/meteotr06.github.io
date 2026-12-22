/* ULKE ADLARI (25 Kas 2026, KARAR-P P-2). Havuz kaynagi ayni ulkeyi iki adla tasiyor: Turkey 1.388 + Türkiye 907, New Caledonia + Neukaledonien.
   Ayni ulkeden sinir kurali ikisini AYRI sayiyordu (3 + 3 = 6 Turk oyuncu uyarisiz). Veri dosyasi DEGISMEZ; butun okuyanlar bu kapidan gecer.
   ulkeAnahtari: kural ve sayim icin tek anahtar. ulkeAdi: ekranda Turkce ad (kaynak Ingilizce). Bilinmeyen ulke oldugu gibi kalir. */
const AYNI = { Turkey: 'Türkiye', TUR: 'Türkiye', TR: 'Türkiye', Neukaledonien: 'New Caledonia' };
const LISTE = "Afghanistan=Afganistan|Albania=Arnavutluk|Algeria=Cezayir|Andorra=Andorra|Angola=Angola|Antigua and Barbuda=Antigua ve Barbuda|Argentina=Arjantin|Armenia=Ermenistan|Aruba=Aruba|Australia=Avustralya|Austria=Avusturya|Azerbaijan=Azerbaycan|Bahrain=Bahreyn|Bangladesh=Bangladeş|Barbados=Barbados|Belarus=Belarus|Belgium=Belçika|Belize=Belize|Benin=Benin|Bermuda=Bermuda|Bhutan=Butan|Bolivia=Bolivya|Bonaire=Bonaire|Bosnia-Herzegovina=Bosna Hersek|Botswana=Botsvana|Brazil=Brezilya|Brunei Darussalam=Brunei|Bulgaria=Bulgaristan|Burkina Faso=Burkina Faso|Burundi=Burundi|Cambodia=Kamboçya|Cameroon=Kamerun|Canada=Kanada|Cape Verde=Yeşil Burun Adaları|Central African Republic=Orta Afrika Cumhuriyeti|Chad=Çad|Chile=Şili|China=Çin|Chinese Taipei=Çin Taypesi|Colombia=Kolombiya|Comoros=Komorlar|Congo=Kongo|Costa Rica=Kosta Rika|Cote d'Ivoire=Fildişi Sahili|Croatia=Hırvatistan|Cuba=Küba|Curacao=Curaçao|Cyprus=Kıbrıs|Czech Republic=Çekya|DR Congo=Demokratik Kongo|Denmark=Danimarka|Dominican Republic=Dominik Cumhuriyeti|Ecuador=Ekvador|Egypt=Mısır|El Salvador=El Salvador|England=İngiltere|Equatorial Guinea=Ekvator Ginesi|Eritrea=Eritre|Estonia=Estonya|Ethiopia=Etiyopya|Faroe Islands=Faroe Adaları|Fiji=Fiji|Finland=Finlandiya|France=Fransa|French Guiana=Fransız Guyanası|Gabon=Gabon|Georgia=Gürcistan|Germany=Almanya|Ghana=Gana|Gibraltar=Cebelitarık|Greece=Yunanistan|Grenada=Grenada|Guadeloupe=Guadeloupe|Guatemala=Guatemala|Guinea=Gine|Guinea-Bissau=Gine-Bissau|Guyana=Guyana|Haiti=Haiti|Honduras=Honduras|Hongkong=Hong Kong|Hungary=Macaristan|Iceland=İzlanda|India=Hindistan|Indonesia=Endonezya|Iran=İran|Iraq=Irak|Ireland=İrlanda|Israel=İsrail|Italy=İtalya|Jamaica=Jamaika|Japan=Japonya|Jordan=Ürdün|Kazakhstan=Kazakistan|Kenya=Kenya|Korea, North=Kuzey Kore|Korea, South=Güney Kore|Kosovo=Kosova|Kyrgyzstan=Kırgızistan|Laos=Laos|Latvia=Letonya|Lebanon=Lübnan|Liberia=Liberya|Libya=Libya|Liechtenstein=Lihtenştayn|Lithuania=Litvanya|Luxembourg=Lüksemburg|Macao=Makao|Madagascar=Madagaskar|Malawi=Malavi|Malaysia=Malezya|Maldives=Maldivler|Mali=Mali|Malta=Malta|Martinique=Martinik|Mauritania=Moritanya|Mauritius=Mauritius|Mexico=Meksika|Moldova=Moldova|Monaco=Monako|Mongolia=Moğolistan|Montenegro=Karadağ|Montserrat=Montserrat|Morocco=Fas|Mozambique=Mozambik|Myanmar=Myanmar|Netherlands=Hollanda|New Caledonia=Yeni Kaledonya|New Zealand=Yeni Zelanda|Nicaragua=Nikaragua|Niger=Nijer|Nigeria=Nijerya|North Macedonia=Kuzey Makedonya|Northern Ireland=Kuzey İrlanda|Norway=Norveç|Oman=Umman|Pakistan=Pakistan|Palestine=Filistin|Panama=Panama|Papua New Guinea=Papua Yeni Gine|Paraguay=Paraguay|Peru=Peru|Philippines=Filipinler|Poland=Polonya|Portugal=Portekiz|Puerto Rico=Porto Riko|Qatar=Katar|Romania=Romanya|Russia=Rusya|Rwanda=Ruanda|Réunion=Réunion|Saint-Martin=Saint-Martin|San Marino=San Marino|Sao Tome and Principe=Sao Tome ve Principe|Saudi Arabia=Suudi Arabistan|Scotland=İskoçya|Senegal=Senegal|Serbia=Sırbistan|Seychelles=Seyşeller|Sierra Leone=Sierra Leone|Singapore=Singapur|Sint Maarten=Sint Maarten|Slovakia=Slovakya|Slovenia=Slovenya|Somalia=Somali|South Africa=Güney Afrika|Southern Sudan=Güney Sudan|Spain=İspanya|Sri Lanka=Sri Lanka|St. Kitts & Nevis=Saint Kitts ve Nevis|St. Lucia=Saint Lucia|St. Vincent & Grenadinen=Saint Vincent ve Grenadinler|Sudan=Sudan|Suriname=Surinam|Sweden=İsveç|Switzerland=İsviçre|Syria=Suriye|Tahiti=Tahiti|Tajikistan=Tacikistan|Tanzania=Tanzanya|Thailand=Tayland|The Gambia=Gambiya|Timor-Leste=Doğu Timor|Togo=Togo|Trinidad and Tobago=Trinidad ve Tobago|Tunisia=Tunus|Turkmenistan=Türkmenistan|Türkiye=Türkiye|Uganda=Uganda|Ukraine=Ukrayna|United Arab Emirates=Birleşik Arap Emirlikleri|United States=ABD|Uruguay=Uruguay|Uzbekistan=Özbekistan|Vanuatu=Vanuatu|Venezuela=Venezuela|Vietnam=Vietnam|Wales=Galler|Yemen=Yemen|Zambia=Zambiya|Zimbabwe=Zimbabve|Kuwait=Kuveyt|Nepal=Nepal|Namibia=Namibya|Djibouti=Cibuti|Cook Islands=Cook Adaları|Solomon Islands=Solomon Adaları|Cayman Islands=Cayman Adaları|Guam=Guam|Tuvalu=Tuvalu|Tonga=Tonga|Samoa=Samoa|Zanzibar=Zanzibar|Bahamas=Bahamalar|Dominica=Dominika|Northern Mariana Islands=Kuzey Mariana Adaları|British Virgin Islands=Britanya Virjin Adaları|Turks and Caicos Islands=Turks ve Caicos Adaları|American Samoa=Amerikan Samoası|Åland=Åland Adaları";
const TR = Object.fromEntries(LISTE.split('|').map(x => { const i = x.indexOf('='); return [x.slice(0, i), x.slice(i + 1)]; }));

export function ulkeAnahtari(u) { const s = String(u == null ? '' : u).trim(); return AYNI[s] || s; }
export function ulkeAdi(u) { const k = ulkeAnahtari(u); return TR[k] || k; }

/** Kadroda bu ulkeden kac oyuncu var (tek anahtar; ulkesi bos oyuncu sayilmaz). */
export function ulkeSayisi(kadro, ulke) { const k = ulkeAnahtari(ulke); return k ? (kadro || []).filter(o => o && ulkeAnahtari(o.ulke) === k).length : 0; }
/** TEK KAPI (DENETIM 11, 25 Kas): ayni ulkeden sinir. Alinabiliyorsa null, degilse mesaj. Kural 0 iken ya da ulkesi bilinmeyende null. */
export function ulkeSiniri(oyuncu, kadro, kurallar) {
  const s = Number(((kurallar || {}).kadro || {}).enCokAyniUlkeden) || 0; if (!(s > 0) || !oyuncu || !ulkeAnahtari(oyuncu.ulke)) return null;
  return ulkeSayisi(kadro, oyuncu.ulke) >= s ? ulkeAdi(oyuncu.ulke) + ' ülkesinden en çok ' + s + ' oyuncu.' : null;
}

/* AYNI KULUP KOTASI — TEK KAPI (7 Ara 2026). kadro.enCokAyniKulupten 6 yerde sayiliyordu (draft, waiver, transfer, lig,
   kurallar, emeklilik); yalniz emeklilik kulubu bos oyuncuyu disarida tutuyordu. Kurgusal gencin (K-DL19) kulubu BOS:
   oteki 5 kapi onlari tek "bos kulup" sayip 4. genci reddediyor ya da kadroyu gecersiz sayiyordu. Kulubu bos olan
   ('undefined'/'null' metni dahil) HICBIR kulubun kotasina sayilmaz. Gercek havuzda 50.034/50.034 oyuncunun kulubu var. */
export function kulupAnahtari(k) { const s = k == null ? '' : String(k); return (s === 'undefined' || s === 'null') ? '' : s; }
/** Kadroda bu kulupten kac oyuncu var (kulubu bos olan sayilmaz). */
export function kulupSayisi(kadro, kulup) { const k = kulupAnahtari(kulup); return k ? (kadro || []).filter(o => o && kulupAnahtari(o.kulup) === k).length : 0; }
/** Kadroyu kulup kulup sayar: { kulup: adet }; kulubu bos olan sayilmaz. */
export function kulupSayimi(kadro) { const say = {}; for (const o of (kadro || [])) { const k = kulupAnahtari(o && o.kulup); if (k) say[k] = (say[k] || 0) + 1; } return say; }
/* ESKI OYUNCU KAPISI (7 Ara 2026, oyun sahibi 'son 2 sezon'): `pasif` oyuncu (emekli / kapsam disi; veri.js ESKI OYUNCU
   ve K-G2-1) draft ve serbest oyuncu yoluyla alinamaz. Kayittaki kadrolar etkilenmez (onlar havuz nesnesi degil). */
export function eskiOyuncuEngeli(oyuncu) {
  if (!oyuncu || !oyuncu.pasif) return null;
  const s = Number(oyuncu.sonSezon);
  return 'Eski oyuncu' + (s > 0 ? ' (son sezonu ' + s + '/' + String((s + 1) % 100).padStart(2, '0') + ')' : '') + ': artık oynamıyor, kadroya alınamaz.';
}
/** Alinabiliyorsa null, degilse mesaj. Kural 0 iken ya da kulubu bos oyuncuda null. */
export function kulupSiniri(oyuncu, kadro, kurallar) {
  const s = Number(((kurallar || {}).kadro || {}).enCokAyniKulupten) || 0; if (!(s > 0) || !oyuncu || !kulupAnahtari(oyuncu.kulup)) return null;
  return kulupSayisi(kadro, oyuncu.kulup) >= s ? oyuncu.kulup + ' kulübünden en çok ' + s + ' oyuncu.' : null;
}

export function ulkeSinamasi() {
  const s = [], ok = (ad, g, not) => s.push({ ad, gecti: !!g, not: not || '' });
  ok('Turkey ile Türkiye tek anahtar', ulkeAnahtari('Turkey') === ulkeAnahtari('Türkiye'));
  ok('Neukaledonien ile New Caledonia tek anahtar', ulkeAnahtari('Neukaledonien') === ulkeAnahtari('New Caledonia'));
  ok('ekran adi Turkce', ulkeAdi('England') === 'İngiltere' && ulkeAdi('Korea, South') === 'Güney Kore' && ulkeAdi('Turkey') === 'Türkiye');
  ok('bos ve bilinmeyen guvenli', ulkeAnahtari(null) === '' && ulkeAdi('') === '' && ulkeAdi('Bilinmez Ulke') === 'Bilinmez Ulke');
  const kr = { kadro: { enCokAyniUlkeden: 3 } }, tr = n => Array.from({ length: n }, (_, i) => ({ id: 'x' + i, ulke: i % 2 ? 'Turkey' : 'Türkiye' }));
  ok('DENETIM 11 sinir 3: dorduncu Turk reddedilir, ikinci ad sayilir; baska ulke ve ulkesi bos gecer; kural 0 iken herkes gecer', !!ulkeSiniri({ ulke: 'Turkey' }, tr(3), kr) && ulkeSiniri({ ulke: 'Turkey' }, tr(2), kr) === null && ulkeSiniri({ ulke: 'England' }, tr(3), kr) === null && ulkeSiniri({ ulke: '' }, tr(9), kr) === null && ulkeSiniri({ ulke: 'Türkiye' }, tr(9), { kadro: { enCokAyniUlkeden: 0 } }) === null);
  ok('iki ulkeye ayni Turkce ad verilmemis', new Set(Object.values(TR)).size === Object.keys(TR).length, Object.keys(TR).length + ' ulke');
  return s;
}
