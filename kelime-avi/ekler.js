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
   "k": "BAŞAT",
   "bugun": "baskın",
   "anlam": "Benzerleri arasında en güçlü olan, en çok göze çarpan.",
   "cumle": "Tabloda üç renk var, <b>başat</b> olan kırmızı: Göze ilk o çarpıyor.",
   "tip": "cikartma",
   "x": -2.72,
   "y": 1.3,
   "h": 0.24,
   "renk": [
    178,
    58,
    52
   ],
   "kullanim": "Bir grupta en baskın olan için söylenir. “Başat rol” diye de geçer.",
   "yanlis": [
    "soluk",
    "eksik",
    "ucuz"
   ]
  }
 ],
 "okul": [
  {
   "id": "ozd",
   "k": "ÖZDEK",
   "bugun": "madde",
   "anlam": "Kütlesi olan ve yer kaplayan her şey: taş, su, hava.",
   "cumle": "Su da taş da birer <b>özdektir</b>.",
   "tip": "not",
   "x": 0.62,
   "y": 1.25,
   "h": 0.17,
   "kullanim": "“Madde” yerine önerilen Türkçe kelimedir. Felsefe yazılarında geçer.",
   "yanlis": [
    "canlı",
    "ses",
    "renk"
   ]
  },
  {
   "id": "tin",
   "k": "TİN",
   "bugun": "ruh",
   "anlam": "İnsanın düşünen ve duyan yanı, ruh.",
   "cumle": "Müzik bedeni değil <b>tini</b> besler.",
   "tip": "not",
   "x": -0.42,
   "y": 1.05,
   "h": 0.17,
   "renk": [
    168,
    214,
    226
   ],
   "kullanim": "Felsefe ve psikoloji yazılarında geçer. Eski Türkçede “nefes” demekti.",
   "yanlis": [
    "mide",
    "kas",
    "ses"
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
   "k": "BÖRÜ",
   "bugun": "kurt",
   "anlam": "Sürüyle avlanan yırtıcı hayvan, kurt.",
   "cumle": "Gece <b>börü</b> sürüye inince köpekler havladı.",
   "tip": "afis",
   "x": 0.97,
   "y": 1.75,
   "h": 0.52,
   "renk": [
    70,
    84,
    74
   ],
   "kullanim": "Oğuz Kağan Destanı’nda orduya bir kurt yol gösterir. Orhun Yazıtları’nda “böri” diye geçer.",
   "yanlis": [
    "kuzu",
    "balık",
    "yağmur"
   ]
  },
  {
   "id": "uz",
   "k": "UZ",
   "bugun": "becerikli",
   "anlam": "Elinden iş gelen, yaptığını düzgün ve güzel yapan.",
   "cumle": "Eli <b>uz</b> bir marangozdu, yaptığı dolap hiç gıcırdamazdı.",
   "tip": "tabela",
   "x": -0.66,
   "y": 2.05,
   "h": 0.17,
   "aci": 0,
   "kullanim": "“Eli uz” diye kullanılır; “uzman” ile akrabadır. Masaldaki “az gittik uz gittik”te ise “uzak” demektir.",
   "yanlis": [
    "titrek",
    "ağır",
    "boş"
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
   "k": "GÖNENÇ",
   "bugun": "refah",
   "anlam": "Geçim derdi olmadan, bolluk içinde yaşama.",
   "cumle": "Herkes iş bulunca köy <b>gönence</b> kavuştu.",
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
   "kullanim": "“Refah” yerine kullanılan Türkçe kelimedir: “Yurtta istediğimiz gönenci sağlamak için çok çalışmalıyız.”",
   "yanlis": [
    "ün",
    "özgürlük",
    "su"
   ]
  },
  {
   "id": "sin",
   "k": "SINMAK",
   "bugun": "kırılmak",
   "anlam": "Parçalanmak, sağlamlığını yitirmek; savaşta bozguna uğramak.",
   "cumle": "Dal rüzgâra dayanamadı, çat diye <b>sındı</b>.",
   "tip": "kagit",
   "x": 1.14,
   "y": 0.72,
   "h": 0.28,
   "kullanim": "Bugün yalnız bazı yörelerde söylenir. Fuzûlî gibi eski şairler onu “kırılmak” anlamında kullanır.",
   "yanlis": [
    "uzamak",
    "yeşermek",
    "eğilmek"
   ]
  },
  {
   "id": "esr",
   "k": "ESRİK",
   "bugun": "sarhoş",
   "anlam": "Kendinden geçmiş, sarhoş.",
   "cumle": "<b>Esrik</b> adam sağa sola çarparak yürüyordu.",
   "tip": "bilet",
   "x": 1.0,
   "y": -0.11,
   "h": 0.16,
   "kullanim": "Eski şiirde mecaz da olur: Yunus Emre’nin “Yine esridi Yûnus” sözü, coşup kendinden geçmeyi anlatır.",
   "yanlis": [
    "dikkatli",
    "çevik",
    "ciddi"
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
   "k": "ÇALAP",
   "bugun": "Tanrı",
   "anlam": "Eski Anadolu şairlerinin Allah için kullandığı ad.",
   "cumle": "Yunus Emre’ye atfedilen şiirde dertli dolap der ki: “Böyle emreylemiş <b>Çalap</b>.”",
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
   "kullanim": "Yunus Emre’ye atfedilen “Dertli Dolap” şiirinde geçer. Bugün yalnız eski şiirlerde kalmıştır.",
   "yanlis": [
    "ırmak",
    "komşu",
    "rüzgâr"
   ]
  },
  {
   "id": "yas",
   "k": "YAŞ",
   "bugun": "gözyaşı",
   "anlam": "Ağlarken gözden akan damla.",
   "cumle": "Haberi duyan ninemin yanağından bir damla <b>yaş</b> süzüldü.",
   "tip": "not",
   "x": 0.46,
   "y": 0.44,
   "h": 0.2,
   "kullanim": "“Yaş dökmek” ağlamak demektir. Türkülerde “gözyaşı” yerine tek başına geçer.",
   "yanlis": [
    "ter",
    "ışık",
    "boya"
   ]
  }
 ]
};
