// Sakli kelimeler. x: sahne ortasina gore metre, y: yerden yukseklik, h: esyanin boyu (metre). Anlamlar TDK'dan.
const EKLER={
 "metro": [
  {
   "id": "mus",
   "k": "MÜSPET",
   "bugun": "olumlu",
   "anlam": "İyi yönde olan; onaylayan ya da sevindiren.",
   "cumle": "Deney <b>müspet</b> sonuç verdi, hepimiz sevindik.",
   "tip": "afis",
   "x": 2.451,
   "y": 1.752,
   "h": 0.81,
   "renk": [
    46,
    104,
    128
   ],
   "kullanim": "“Müspet ilim”, deneye dayanan bilim demektir; Atatürk bu sözü Onuncu Yıl Nutku’nda söyler. Karşıtı: menfi.",
   "yanlis": [
    "geçersiz",
    "eksik",
    "belirsiz"
   ]
  },
  {
   "id": "mun",
   "k": "MÜNFERİT",
   "bugun": "tek, ayrı",
   "anlam": "Öbürlerinden ayrı, tek başına olan.",
   "cumle": "Bu, <b>münferit</b> bir olay; sık yaşanmıyor.",
   "tip": "bilet",
   "x": -1.3,
   "y": 0.02,
   "h": 0.16,
   "kullanim": "Haberlerde hâlâ geçer. “Münferit olay”, tek tük görülen, yaygın olmayan olay demektir.",
   "yanlis": [
    "çok önemli",
    "sıradan",
    "gizli"
   ]
  },
  {
   "id": "int",
   "k": "İNTİBA",
   "bugun": "izlenim",
   "anlam": "Bir kişinin ya da olayın insanda bıraktığı etki.",
   "cumle": "İlk görüşmede kibarlığıyla herkeste iyi bir <b>intiba</b> bıraktı.",
   "tip": "afis",
   "x": 3.162,
   "y": 1.752,
   "h": 0.81,
   "renk": [
    150,
    84,
    40
   ],
   "kullanim": "“İntiba bırakmak”, izlenim bırakmak demektir. Arapçadan gelir; kökünde “basmak, mühürlemek” anlamı vardır.",
   "yanlis": [
    "gürültü",
    "korku",
    "borç"
   ]
  },
  {
   "id": "bas",
   "k": "MÜPHEM",
   "bugun": "belirsiz",
   "anlam": "Ne olduğu açıkça anlaşılmayan, bulanık.",
   "cumle": "Siste <b>müphem</b> bir gölge gördük, kim olduğunu çıkaramadık.",
   "tip": "cikartma",
   "x": -2.72,
   "y": 1.3,
   "h": 0.24,
   "renk": [
    178,
    58,
    52
   ],
   "kullanim": "Roman ve öykülerde silik gölgeler ve duygular anlatılırken geçer.",
   "yanlis": [
    "parlak",
    "kalabalık",
    "sessiz"
   ]
  }
 ],
 "okul": [
  {
   "id": "ozd",
   "k": "MAHLAS",
   "bugun": "takma ad",
   "anlam": "Şairin eserlerine imza olarak koyduğu, kendi seçtiği ad.",
   "cumle": "Şair gerçek adını değil, <b>mahlasını</b> afişe yazdırdı.",
   "tip": "not",
   "x": 0.62,
   "y": 1.25,
   "h": 0.17,
   "kullanim": "Divan şairleri Fuzuli, Baki gibi mahlaslarla bilinir.",
   "yanlis": [
    "unvan",
    "soyad",
    "rütbe"
   ]
  },
  {
   "id": "tin",
   "k": "TEMAYÜL",
   "bugun": "eğilim",
   "anlam": "Bir şeye doğru kayan ilgi; bir yöne meyletme.",
   "cumle": "Gençlerde telefona <b>temayül</b> öyle artmış ki masada bile konuşan kalmamış.",
   "tip": "not",
   "x": -0.42,
   "y": 1.05,
   "h": 0.17,
   "renk": [
    168,
    214,
    226
   ],
   "kullanim": "“Meyil” ve “meyletmek” sözleri aynı kökten gelir.",
   "yanlis": [
    "direnç",
    "korku",
    "alışveriş"
   ]
  },
  {
   "id": "muh",
   "k": "MUHAYYİLE",
   "bugun": "hayal gücü",
   "anlam": "Görmediğimiz şeyleri zihnimizde canlandırma gücü.",
   "cumle": "Roman okurken <b>muhayyilem</b> çalışmaya başlar, sahneleri görür gibi olurum.",
   "tip": "kagit",
   "x": 2.11,
   "y": 1.75,
   "h": 0.34,
   "kullanim": "“Hayal” ile aynı kökten gelir. “Muhayyilesi çalışmaya başladı”, hayal gücü harekete geçti demektir.",
   "yanlis": [
    "kelime bilgisi",
    "arkadaş çevresi",
    "çalışma odası"
   ]
  },
  {
   "id": "vak",
   "k": "VÂKIF",
   "bugun": "bilen",
   "anlam": "Bir konuyu ayrıntısıyla öğrenmiş, ondan haberi olan.",
   "cumle": "Konuya o kadar <b>vâkıftı</b> ki her soruyu cevapladı.",
   "tip": "cikartma",
   "x": 1.02,
   "y": 1.24,
   "h": 0.19,
   "renk": [
    206,
    120,
    40
   ],
   "kullanim": "“Bir konuya vâkıf olmak” diye kullanılır. Düzeltme işareti olmayan “vakıf” başka bir kelimedir: yardım kuruluşu.",
   "yanlis": [
    "yabancı",
    "ilgisiz",
    "uzak"
   ]
  },
  {
   "id": "ste",
   "dip": 0.617,
   "k": "MÜSTEMLEKE",
   "bugun": "sömürge",
   "anlam": "Başka bir devletin yönettiği, bağımsız olmayan ülke.",
   "cumle": "Ülke yıllarca <b>müstemleke</b> kaldı, sonunda bağımsız oldu.",
   "tip": "kitap",
   "x": 1.24,
   "y": 0.735,
   "h": 0.24,
   "renk": [
    98,
    44,
    52
   ],
   "aci": 0.1,
   "kullanim": "Tarih kitaplarında geçer. Bugün buna “sömürge” deriz.",
   "yanlis": [
    "tarafsız",
    "zengin",
    "kalabalık"
   ]
  }
 ],
 "sokak": [
  {
   "id": "mef",
   "k": "MEFTUN",
   "bugun": "tutkun",
   "anlam": "Birine ya da bir şeye gönlünü kaptırmış olan.",
   "cumle": "Bu şehrin sokaklarına <b>meftun</b> oldum, hep geri geliyorum.",
   "tip": "kart",
   "x": 1.305,
   "y": 1.035,
   "h": 0.15,
   "kes": 0.975,
   "aci": 0,
   "kullanim": "“Meftun olmak” diye kullanılır. Eski aşk şiirlerinde geçer.",
   "yanlis": [
    "yabancı",
    "kırgın",
    "uzak"
   ]
  },
  {
   "id": "sev",
   "k": "SEVİ",
   "bugun": "aşk",
   "anlam": "Birine duyulan güçlü sevgi, aşk.",
   "cumle": "“Ben gelmedim dava için, benim işim <b>sevi</b> için.”",
   "tip": "kagit",
   "x": -0.1,
   "y": 1.45,
   "h": 0.34,
   "kullanim": "Sözler Yunus Emre’nin. “Dava” burada kavga demek. “Sevi”, “sevmek” fiilinden gelir.",
   "yanlis": [
    "kavga",
    "ticaret",
    "yarış"
   ]
  },
  {
   "id": "bor",
   "k": "TEFEKKÜR",
   "bugun": "düşünme",
   "anlam": "Bir konu üzerinde uzun uzun, derinlemesine düşünme.",
   "cumle": "Tatilde sessiz bir köyde <b>tefekküre</b> daldım.",
   "tip": "afis",
   "x": 0.97,
   "y": 1.75,
   "h": 0.52,
   "renk": [
    70,
    84,
    74
   ],
   "kullanim": "“Tefekkür etmek” kalıbıyla eski kitaplarda geçer.",
   "yanlis": [
    "gezinme",
    "dinlenme",
    "uyuma"
   ]
  },
  {
   "id": "uz",
   "k": "FERAGAT",
   "bugun": "vazgeçme",
   "anlam": "Bir hakkından ya da isteğinden kendi isteğiyle çekilme.",
   "cumle": "Kardeşi için hayalindeki odadan <b>feragat</b> etti, küçük odaya taşındı.",
   "tip": "tabela",
   "x": -0.66,
   "y": 2.05,
   "h": 0.17,
   "aci": 0,
   "kullanim": "Hukukta “davadan feragat” diye bir terim vardır.",
   "yanlis": [
    "kıskanma",
    "pazarlık",
    "itiraz"
   ]
  },
  {
   "id": "fig",
   "k": "FİGAN",
   "bugun": "feryat",
   "anlam": "Acıyla, yüksek sesle ağlayıp inleme.",
   "cumle": "Acı haber gelince evden <b>figan</b> yükseldi.",
   "tip": "cikartma",
   "x": 3.18,
   "y": 1.63,
   "h": 0.205,
   "renk": [
    120,
    50,
    84
   ],
   "kullanim": "“Figan etmek” diye de kullanılır. Türkülerde ve ağıtlarda geçer.",
   "yanlis": [
    "kahkaha",
    "şarkı",
    "duman"
   ]
  }
 ],
 "otobus": [
  {
   "id": "gon",
   "k": "MÜREFFEH",
   "bugun": "varlıklı",
   "anlam": "Parası, rahatı yerinde olan, bolluk içinde yaşayan.",
   "cumle": "Dedesi, yoksul kasabasını <b>müreffeh</b> bir yere dönüştüren belediye başkanıydı.",
   "tip": "cikartma",
   "x": -0.36,
   "y": 1.37,
   "h": 0.2,
   "renk": [
    52,
    120,
    72
   ],
   "isiksiz": 1,
   "kullanim": "“Müreffeh” kelimesi “refah” ile aynı kökten gelir.",
   "yanlis": [
    "hasta",
    "yorgun",
    "kalabalık"
   ]
  },
  {
   "id": "sin",
   "k": "BELAGAT",
   "bugun": "iyi konuşma",
   "anlam": "Sözü doğru ve etkili kullanıp dinleyeni ikna etme sanatı.",
   "cumle": "Hocanın <b>belagati</b> sayesinde sıkıcı konu bile ilgimizi çekti.",
   "tip": "kagit",
   "x": 1.14,
   "y": 0.72,
   "h": 0.28,
   "kullanim": "Edebiyatta söz sanatlarını inceleyen bilim dalının adıdır.",
   "yanlis": [
    "güzel yazı",
    "hızlı okuma",
    "hafıza gücü"
   ]
  },
  {
   "id": "esr",
   "k": "TECESSÜS",
   "bugun": "merak",
   "anlam": "Başkalarının sırrını ya da işin iç yüzünü öğrenmeye çalışma.",
   "cumle": "Komşumuz <b>tecessüsüne</b> o kadar yenildi ki her akşam camdan bizi izlemeye başladı.",
   "tip": "bilet",
   "x": 1.0,
   "y": -0.11,
   "h": 0.16,
   "kullanim": "“Casus” ile aynı kökten gelir; gizlice araştırmayı anlatır.",
   "yanlis": [
    "sabır",
    "acele",
    "kıskançlık"
   ]
  },
  {
   "id": "mns",
   "k": "MUNİS",
   "bugun": "cana yakın",
   "anlam": "Uysal, insandan kaçmayan, cana yakın.",
   "cumle": "<b>Munis</b> kedi, tanımadığı çocuğun kucağına yatıp uyudu.",
   "tip": "afis",
   "x": -1.82,
   "y": 2.48,
   "h": 0.38,
   "renk": [
    190,
    140,
    60
   ],
   "kullanim": "İnsan, hayvan ve bakış için söylenir. Olumlu bir kelimedir.",
   "yanlis": [
    "başına buyruk",
    "huysuz",
    "ürkek"
   ]
  }
 ],
 "ev": [
  {
   "id": "san",
   "k": "SANRI",
   "bugun": "halüsinasyon",
   "anlam": "Uyanıkken gerçekte olmayan bir şeyi görme ya da duyma.",
   "cumle": "Ateşi çıkınca <b>sanrı</b> gördü, odada olmayan biriyle konuştu.",
   "tip": "plak",
   "x": 1.6,
   "y": 0.3,
   "h": 0.32,
   "aci": 0,
   "dip": 0.145,
   "kullanim": "Günlük dilde “halüsinasyon” demektir. Psikiyatride ise yanlış ama sarsılmaz inançtır; olmayanı görmeye orada “varsanı” denir.",
   "yanlis": [
    "rüya",
    "gölge",
    "yansıma"
   ]
  },
  {
   "id": "yei",
   "isiksiz": 1,
   "k": "YEİS",
   "bugun": "umutsuzluk",
   "anlam": "Umudu kalmamanın verdiği derin üzüntü.",
   "cumle": "İlk yenilgide <b>yeise</b> kapılma, daha çok maç var.",
   "tip": "kart",
   "x": -0.07,
   "y": 0.9,
   "h": 0.12,
   "aci": 0,
   "dip": 0.845,
   "kullanim": "“Yeise kapılmak” diye kullanılır. Mehmet Âkif bir şiirinde yeisi bataklığa benzetir.",
   "yanlis": [
    "gurur",
    "telaş",
    "öfke"
   ]
  },
  {
   "id": "muj",
   "k": "MÜJGÂN",
   "bugun": "kirpik",
   "anlam": "Göz kapağının kenarındaki kıllar, kirpik.",
   "cumle": "Divan şairi sevgilinin kaşını yaya, <b>müjgânını</b> oka benzetir.",
   "tip": "levha",
   "x": -0.8,
   "y": 1.79,
   "h": 0.285,
   "aci": 0,
   "kullanim": "Divan şiirinde sevgilinin kirpikleri âşığa saplanan oklardır. Bugün kadın adı olarak da yaşar.",
   "yanlis": [
    "saç",
    "diş",
    "el"
   ]
  },
  {
   "id": "cal",
   "k": "MÜTEBESSİM",
   "bugun": "gülümseyen",
   "anlam": "Yüzünde hafif bir gülümseme olan.",
   "cumle": "Kapıyı açan <b>mütebessim</b> teyze bizi içeri çağırdı.",
   "tip": "kitap",
   "x": 2.06,
   "y": 0.755,
   "h": 0.24,
   "renk": [
    52,
    70,
    44
   ],
   "aci": 0.14,
   "kullanim": "“Tebessüm” (gülümseme) ile aynı kökten; sözlükte “güleç” diye geçer.",
   "yanlis": [
    "kızgın",
    "utangaç",
    "yorgun"
   ]
  },
  {
   "id": "yas",
   "k": "NİSYAN",
   "bugun": "unutma",
   "anlam": "Bir şeyin akıldan silinip gitmesi.",
   "cumle": "Adları <b>nisyandan</b> kurtarmak için eski fotoğrafın arkasına yazdım.",
   "tip": "not",
   "x": 0.46,
   "y": 0.44,
   "h": 0.2,
   "kullanim": "“İnsan nisyan ile maluldür.” sözü bugün de söylenir: İnsan unutmaya yatkındır.",
   "yanlis": [
    "kalabalık",
    "kavga",
    "yalan"
   ]
  }
 ]
};
