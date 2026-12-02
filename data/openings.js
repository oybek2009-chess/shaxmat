// Debyut trenajori ma'lumotlar bazasi (o'zbek tilida, lotin yozuvida)
window.OPENINGS = [
  // ===================== OQLAR UCHUN (side: 'w') =====================
  {
    id: "italian",
    name: "Italyan partiyasi",
    eng: "Italian Game (Giuoco Piano)",
    eco: "C50",
    side: "w",
    level: 1,
    desc: "Eng qadimiy va eng tushunarli debyutlardan biri. Oqlar markazni egallaydi, Filni f7 nuqtasiga qaratadi va tez rokirovka qiladi. Yangi boshlovchi uchun ideal: hamma figuralar tabiiy kataklarga chiqadi.",
    ideas: [
      "c3 va keyinroq d4 bilan markazni kuchaytirish.",
      "Fil c4 dan f7 nuqtasiga bosim o'tkazadi.",
      "Tez rokirovka qilib, Shohni xavfsiz joyga olib qo'yish.",
      "Ot d2-f1-g3 marshruti bilan Shoh qanotiga o'tadi."
    ],
    mistakes: [
      "Ot bilan erta g5 ga chiqib, faqat f7 ga hujum qilish va rivojlanishni unutish.",
      "Farzinni juda erta o'yinga olib chiqish.",
      "Rokirovkani kechiktirib, Shohni markazda qoldirish."
    ],
    moves: [
      { san: "e4", c: "Piyoda markazni egallaydi va Fil hamda Farzinga yo'l ochadi." },
      { san: "e5", c: "Qora ham markazdan joy oladi. Endi e5 piyodasini kuzatib turing." },
      { san: "Nf3", c: "Ot rivojlanadi va darhol e5 piyodasiga hujum qiladi." },
      { san: "Nc6", c: "Qora Ot bilan e5 piyodasini himoya qiladi." },
      { san: "Bc4", c: "Fil eng faol diagonalga chiqadi va qoralarning zaif f7 nuqtasiga qaraydi." },
      { san: "Bc5", c: "Qora ham Filini faol joyga qo'yadi, u f2 nuqtasiga qaraydi. Ehtiyot bo'ling!" },
      { san: "c3", c: "Keyinroq d4 yurish uchun tayyorgarlik. Markazni piyodalar bilan qurmoqchimiz." },
      { san: "Nf6", c: "Qora Otni rivojlantirib, e4 piyodasiga hujum qiladi." },
      { san: "d3", c: "e4 piyodasini mustahkam himoya qilamiz. Bu sokin, ammo ishonchli yo'l." },
      { san: "d6", c: "Qora ham e5 ni himoya qilib, c8 dagi Filga yo'l ochadi." },
      { san: "O-O", c: "Rokirovka! Shoh xavfsiz, Ruh esa o'yinga kirishga tayyor." },
      { san: "O-O", c: "Qora ham rokirovka qiladi. Ikkala tomon tinch rivojlanmoqda." },
      { san: "Re1", c: "Ruh e-chiziqqa chiqib, e4 piyodasini qo'llab-quvvatlaydi." },
      { san: "a6", c: "Qora b5 bilan Filimizni quvishni o'ylayapti. Filni oldindan yashirish foydali." },
      { san: "Bb3", c: "Fil xavfsiz b3 ga o'tadi va o'sha diagonalda f7 ga qarashda davom etadi." },
      { san: "Ba7", c: "Qora Filini ham d4 hujumidan oldindan yashiradi." },
      { san: "h3", c: "Kichik, lekin foydali yurish: qora Fil g4 ga chiqib Otimizni bog'lay olmaydi." },
      { san: "h6", c: "Qora ham xuddi shu g'oya bilan Fil g5 ni to'sib qo'yadi." },
      { san: "Nbd2", c: "Ot d2 ga, keyin f1 va g3 ga yo'l oladi. Ruhlar ham bog'lanadi." },
      { san: "Re8", c: "Qora Ruhi e-chiziqqa chiqadi. Endi o'rta o'yin boshlanadi!" }
    ]
  },
  {
    id: "london",
    name: "London tizimi",
    eng: "London System",
    eco: "D02",
    side: "w",
    level: 1,
    desc: "London tizimi oddiy reja asosida quriladi: d4, Fil f4, e3, c3. Qora nima qilsa ham, deyarli bir xil joylashuvni qurasiz. Ko'p nazariya yodlash kerak emas, shuning uchun boshlovchilar uchun juda qulay.",
    ideas: [
      "Fil f4 ga piyodalar zanjiridan oldin chiqariladi.",
      "d4-e3-c3 piyodalar uchburchagi mustahkam markaz beradi.",
      "Ot e5 ga sakrab, Shoh qanotida hujum boshlash.",
      "Kerak bo'lsa f4 va Ruh f3 orqali Shohga hujum."
    ],
    mistakes: [
      "Fil f4 dan oldin e3 yurib, Filni piyodalar ortida qamab qo'yish.",
      "Qora Farzin b6 ga chiqqanda b2 piyodasini unutish.",
      "Har doim bir xil o'ynab, qoraning rejasiga e'tibor bermaslik."
    ],
    moves: [
      { san: "d4", c: "Markazni egallaymiz va c1 dagi Filga yo'l ochamiz." },
      { san: "d5", c: "Qora ham markazdan d5 bilan joy oladi." },
      { san: "Bf4", c: "London tizimining asosiy belgisi: Fil e3 dan oldin chiqadi, aks holda qamalib qoladi." },
      { san: "Nf6", c: "Qora Otini tabiiy katakka chiqaradi." },
      { san: "e3", c: "Endi e3 yurish mumkin. Fil f1 uchun ham yo'l ochiladi." },
      { san: "c5", c: "Qora markazga hujum qiladi. Keyinroq Farzin b6 bilan b2 ga qarashi mumkin." },
      { san: "c3", c: "d4 piyodasini mustahkamlaymiz. Piyodalar uchburchagi tayyor." },
      { san: "Nc6", c: "Qora Ot bilan d4 ga bosimni kuchaytiradi." },
      { san: "Nd2", c: "Ot d2 ga chiqadi: c3 piyodasini to'smaydi va e4 yoki f3 ga yordam beradi." },
      { san: "e6", c: "Qora c8 Filini ichkarida qoldirsa ham, mustahkam joylashuv quradi." },
      { san: "Ngf3", c: "Ikkinchi Ot ham rivojlanadi. Ikki Ot f3 ga borishi mumkin bo'lgani uchun g harfi yoziladi." },
      { san: "Bd6", c: "Qora bizning faol Filimizni almashtirmoqchi." },
      { san: "Bg3", c: "Filni saqlab qolamiz. Agar qora almashsa, h-chiziq Ruhimiz uchun ochiladi." },
      { san: "O-O", c: "Qora rokirovka qiladi va Shohini xavfsiz joyga qo'yadi." },
      { san: "Bd3", c: "Fil eng faol diagonalda h7 ga qaraydi. Bu hujum uchun muhim." },
      { san: "b6", c: "Qora c8 dagi Filini b7 orqali o'yinga chiqarmoqchi." },
      { san: "Ne5", c: "Ot kuchli e5 katagiga sakraydi va Shoh qanotida hujumga tayyorlanadi." },
      { san: "Bb7", c: "Qora Fil uzun diagonalga chiqadi. Endi Farzin f3 yoki h5 bilan hujum rejasini o'ylang." }
    ]
  },
  {
    id: "queens-gambit",
    name: "Farzin gambiti",
    eng: "Queen's Gambit Declined, Exchange Variation",
    eco: "D35",
    side: "w",
    level: 1,
    desc: "Farzin gambiti 1.d4 bilan boshlanadigan eng mashhur debyut. Oqlar c4 piyodasini taklif qilib, qoraning markazdagi d5 piyodasini zaiflashtirmoqchi. Almashuv varianti aniq rejalarni o'rgatadi va boshlovchi uchun juda foydali.",
    ideas: [
      "c4 bilan qoraning d5 markaziy piyodasiga bosim.",
      "cxd5 almashuvidan keyin aniq piyoda tuzilmasi paydo bo'ladi.",
      "Fil g5 bilan qora Otni bog'lash.",
      "Ozchilik hujumi: b4-b5 bilan qora c6 piyodasiga hujum qilish."
    ],
    mistakes: [
      "c4 piyodasini qaytarib olish uchun shoshilib, rivojlanishni unutish.",
      "Fil g5 dan keyin h6 ga e'tibor bermaslik.",
      "Rokirovkani kechiktirish."
    ],
    moves: [
      { san: "d4", c: "Markazni egallaymiz. d4 piyodasi Farzin tomonidan himoyalangan." },
      { san: "d5", c: "Qora markazda simmetrik javob beradi." },
      { san: "c4", c: "Farzin gambiti! c4 piyodasi d5 ga hujum qilib, qorani markazdan chalg'itmoqchi." },
      { san: "e6", c: "Qora gambitni qabul qilmaydi va d5 ni mustahkam himoya qiladi." },
      { san: "Nc3", c: "Ot rivojlanib, d5 ga bosimni kuchaytiradi." },
      { san: "Nf6", c: "Qora ham Ot bilan d5 ni himoya qiladi." },
      { san: "cxd5", c: "Almashuv! Endi piyoda tuzilmasi aniq bo'ladi va bizda aniq reja bor." },
      { san: "exd5", c: "Qora e-piyoda bilan oladi. Uning c8 Fili ochiladi, ammo d5 piyodasi biroz zaif." },
      { san: "Bg5", c: "Fil f6 dagi Otni bog'laydi va d5 ning himoyasini kamaytiradi." },
      { san: "Be7", c: "Qora bog'lanishdan chiqadi: Fil Otning ortiga turadi." },
      { san: "e3", c: "f1 dagi Filga yo'l ochamiz va d4 ni mustahkamlaymiz." },
      { san: "O-O", c: "Qora tezda rokirovka qilib Shohini xavfsiz joyga oladi." },
      { san: "Bd3", c: "Fil eng faol diagonalga chiqib, h7 ga qaraydi." },
      { san: "Nbd7", c: "Qora Ot d7 ga chiqadi, keyin f8 orqali Shohni himoya qiladi." },
      { san: "Qc2", c: "Farzin Fil bilan birga h7 ga qaraydi va c-chiziqni nazorat qiladi." },
      { san: "Re8", c: "Qora Ruh e-chiziqqa chiqib, Ot uchun f8 katagini bo'shatadi." },
      { san: "Nge2", c: "Ot e2 ga chiqadi: f3 piyodasi va keyinroq e4 yoki b4 rejalari uchun moslashuvchan joy." },
      { san: "Nf8", c: "Qora Ot f8 ga o'tib, h7 ni va Shohni himoya qiladi." },
      { san: "O-O", c: "Biz ham rokirovka qilamiz. Endi b4-b5 ozchilik hujumi rejasini boshlash mumkin." },
      { san: "c6", c: "Qora d5 ni mustahkamlaydi. Bu Karlsbad tuzilmasi deb ataladi, uni yaxshi eslab qoling." }
    ]
  },
  {
    id: "four-knights",
    name: "To'rt ot partiyasi (Shotland varianti)",
    eng: "Four Knights Game, Scotch Variation",
    eco: "C47",
    side: "w",
    level: 1,
    desc: "Ikkala tomon ham to'rtta Otni birinchi navbatda rivojlantiradi. Bu debyut asosiy qoidani o'rgatadi: avval Otlar, keyin Fillar. d4 bilan markaz ochiladi va oqlar faol o'yin oladi.",
    ideas: [
      "Avval Otlarni, keyin Fillarni rivojlantirish.",
      "d4 bilan markazni ochish.",
      "Fil g5 bilan f6 dagi Otni bog'lash.",
      "Qoraning c6 va d5 piyodalariga bosim o'tkazish."
    ],
    mistakes: [
      "Fil b4 ning c3 Otni bog'lashiga e'tibor bermaslik.",
      "e4 piyodasini himoyasiz qoldirish.",
      "Markaz ochilganda rokirovkani kechiktirish."
    ],
    moves: [
      { san: "e4", c: "Markazni egallaymiz va figuralarga yo'l ochamiz." },
      { san: "e5", c: "Qora simmetrik javob beradi." },
      { san: "Nf3", c: "Ot e5 piyodasiga hujum qiladi." },
      { san: "Nc6", c: "Qora e5 ni Ot bilan himoya qiladi." },
      { san: "Nc3", c: "Ikkinchi Ot ham rivojlanib, e4 piyodasini himoya qiladi." },
      { san: "Nf6", c: "Qora ham to'rtinchi Otni chiqaradi. Mana, to'rtta Ot!" },
      { san: "d4", c: "Markazni ochamiz. Bu Shotland varianti, faol o'yin beradi." },
      { san: "exd4", c: "Qora piyodani oladi." },
      { san: "Nxd4", c: "Ot piyodani qaytarib oladi va markazda kuchli turadi." },
      { san: "Bb4", c: "Qora Fil c3 dagi Otni bog'laydi va e4 piyodasiga bilvosita bosim qiladi." },
      { san: "Nxc6", c: "Otlarni almashamiz. Qora piyodalar tuzilmasi buziladi." },
      { san: "bxc6", c: "Qora b-piyoda bilan oladi, markazga yaqinroq bo'ladi." },
      { san: "Bd3", c: "Fil e4 ni himoya qiladi va rokirovkaga yo'l ochadi." },
      { san: "d5", c: "Qora markazda zarba beradi va e4 ga hujum qiladi." },
      { san: "exd5", c: "Piyodani almashamiz, markaz ochiladi." },
      { san: "cxd5", c: "Qora c-piyoda bilan qaytarib oladi va markazda piyodaga ega bo'ladi." },
      { san: "O-O", c: "Markaz ochildi, shuning uchun darhol rokirovka qilamiz." },
      { san: "O-O", c: "Qora ham Shohini xavfsiz joyga oladi." },
      { san: "Bg5", c: "Fil f6 dagi Otni bog'laydi va d5 ning himoyasini zaiflashtiradi." },
      { san: "c6", c: "Qora d5 piyodasini mustahkamlaydi. Endi Ot e2 yoki Farzin f3 rejalarini o'ylang." }
    ]
  },
  {
    id: "scotch",
    name: "Shotland partiyasi",
    eng: "Scotch Game, Mieses Variation",
    eco: "C45",
    side: "w",
    level: 2,
    desc: "Oqlar uchinchi yurishdayoq d4 bilan markazni ochadi. Bu faol va aniq o'yin beradi. Kasparov va Karlsen ham bu debyutni o'ynagan, u boshlovchiga ochiq pozitsiyalarni o'rgatadi.",
    ideas: [
      "d4 bilan darhol markazni ochish.",
      "e5 piyodasi bilan qora Otni quvish va makon olish.",
      "c4 bilan qora Otni markazdan haydash.",
      "Fil b2 bilan uzun diagonalni egallash."
    ],
    mistakes: [
      "e5 piyodasini himoyasiz qoldirish.",
      "Farzin e2 da turganda e-chiziqdagi bog'lanishlarni unutish.",
      "Qora Fil a6 ning c4 piyodasini bog'lashiga e'tibor bermaslik."
    ],
    moves: [
      { san: "e4", c: "Markazni egallaymiz." },
      { san: "e5", c: "Qora simmetrik javob beradi." },
      { san: "Nf3", c: "Ot e5 ga hujum qiladi." },
      { san: "Nc6", c: "Qora e5 ni himoya qiladi." },
      { san: "d4", c: "Shotland partiyasi! Darhol markazni ochamiz." },
      { san: "exd4", c: "Qora piyodani oladi." },
      { san: "Nxd4", c: "Ot piyodani qaytaradi va markazda turadi." },
      { san: "Nf6", c: "Qora Otni rivojlantirib, e4 piyodasiga hujum qiladi." },
      { san: "Nxc6", c: "Otlarni almashamiz, qora piyodalari ikkiga bo'linadi." },
      { san: "bxc6", c: "Qora b-piyoda bilan oladi, d5 yurishga tayyorlanadi." },
      { san: "e5", c: "Piyoda oldinga yuradi va qora Otni quvadi. Makon bizniki!" },
      { san: "Qe7", c: "Qora Farzin e5 piyodasini bog'laydi: piyoda yursa, bizning Shoh ochiladi." },
      { san: "Qe2", c: "Farzin e5 ni himoya qiladi va bog'lanishni yo'qotadi." },
      { san: "Nd5", c: "Qora Ot markazga, d5 ga sakraydi." },
      { san: "c4", c: "Piyoda Otga hujum qilib, uni markazdan haydaydi." },
      { san: "Ba6", c: "Qora Fil c4 piyodasini Farzinimizga bog'laydi. Ehtiyot bo'ling!" },
      { san: "b3", c: "c4 piyodasini mustahkam himoya qilamiz. Keyin Fil b2 ga chiqadi." },
      { san: "g6", c: "Qora Filini g7 ga chiqarib, e5 piyodasiga bosim qilmoqchi." }
    ]
  },
  {
    id: "ruy-lopez",
    name: "Ispan partiyasi",
    eng: "Ruy Lopez (Closed, Chigorin)",
    eco: "C96",
    side: "w",
    level: 2,
    desc: "Ispan partiyasi shaxmatning eng chuqur va mashhur debyutlaridan biri. Oqlar Fil b5 bilan e5 piyodasini himoya qiluvchi Otga bosim o'tkazadi. Bu debyut uzoq rejali o'yinni o'rgatadi va grossmeysterlar uni yuzlab yillardan beri o'ynaydi.",
    ideas: [
      "Fil b5 bilan e5 ni himoya qiluvchi Otga bosim.",
      "c3 va d4 bilan katta markaz qurish.",
      "Fil b3-c2 diagonalda qoraning Shohiga qaraydi.",
      "Ot b1-d2-f1-g3 marshruti bilan Shoh qanotiga hujum."
    ],
    mistakes: [
      "Fil b5 bilan c6 ni erta olib, sababsiz Filni berib qo'yish.",
      "a6 va b5 dan keyin Filni a4 da qoldirib, uni tuzoqqa tushirish.",
      "h3 ni o'ynamay, qora Fil g4 bog'lanishiga yo'l qo'yish."
    ],
    moves: [
      { san: "e4", c: "Markazni egallaymiz." },
      { san: "e5", c: "Qora simmetrik javob beradi." },
      { san: "Nf3", c: "Ot e5 ga hujum qiladi." },
      { san: "Nc6", c: "Qora e5 ni Ot bilan himoya qiladi." },
      { san: "Bb5", c: "Ispan partiyasi! Fil e5 ning himoyachisi bo'lgan Otga bosim o'tkazadi." },
      { san: "a6", c: "Qora Filimizdan nima qilmoqchi ekanimizni so'raydi." },
      { san: "Ba4", c: "Fil chekinadi, ammo c6 dagi Otga bosimni saqlaydi." },
      { san: "Nf6", c: "Qora Otini rivojlantirib, e4 ga hujum qiladi." },
      { san: "O-O", c: "Rokirovka qilamiz. e4 hozircha qurbon qilinishi mumkin, chunki Re1 bilan qaytaramiz." },
      { san: "Be7", c: "Qora Filini sokin rivojlantirib, rokirovkaga tayyorlanadi." },
      { san: "Re1", c: "Ruh e4 piyodasini himoya qiladi va e-chiziqqa chiqadi." },
      { san: "b5", c: "Qora Filimizni quvadi va Otdagi bosimni olib tashlaydi." },
      { san: "Bb3", c: "Fil b3 ga o'tadi va f7 ga qarab turadi." },
      { san: "d6", c: "Qora e5 ni mustahkam himoya qiladi." },
      { san: "c3", c: "d4 uchun tayyorgarlik va Fil uchun c2 katagini tayyorlash." },
      { san: "O-O", c: "Qora ham rokirovka qiladi." },
      { san: "h3", c: "Muhim profilaktika: qora Fil g4 ga chiqib Otimizni bog'lay olmaydi." },
      { san: "Na5", c: "Qora Ot bizning kuchli Filimizga hujum qiladi va c5 ga yo'l ochadi." },
      { san: "Bc2", c: "Fil c2 ga chekinadi va e4 hamda qora Shoh qanotiga qaraydi." },
      { san: "c5", c: "Qora Chigorin variantida markazga bosim qiladi. Endi d4 bilan javob beramiz." }
    ]
  },
  {
    id: "vienna",
    name: "Vena partiyasi (gambit)",
    eng: "Vienna Game, Vienna Gambit",
    eco: "C29",
    side: "w",
    level: 2,
    desc: "Oqlar avval Ot c3 ni chiqaradi, keyin f4 bilan hujum qiladi. Bu King's Gambitga o'xshash, lekin xavfsizroq. Hujumni yaxshi ko'radigan boshlovchilar uchun ajoyib tanlov.",
    ideas: [
      "f4 bilan e5 piyodasiga hujum va f-chiziqni ochish.",
      "e5 piyodasi bilan qora Otni f6 dan mahrum qilish.",
      "Fil d3 va Ruh f1 bilan Shohga hujum.",
      "Tez rokirovka va f-chiziqdan foydalanish."
    ],
    mistakes: [
      "f4 dan keyin Farzin h4+ shohini unutish.",
      "Markazdagi qora Ot e4 ni almashmasdan qoldirish.",
      "Shohni uzoq vaqt markazda qoldirish."
    ],
    moves: [
      { san: "e4", c: "Markazni egallaymiz." },
      { san: "e5", c: "Qora simmetrik javob beradi." },
      { san: "Nc3", c: "Vena partiyasi! Ot e4 ni himoya qiladi va f4 yurishini tayyorlaydi." },
      { san: "Nf6", c: "Qora Otini rivojlantirib, e4 ga hujum qiladi." },
      { san: "f4", c: "Vena gambiti! e5 ga hujum qilamiz va f-chiziqni ochmoqchimiz." },
      { san: "d5", c: "Eng kuchli javob: qora markazda qarshi zarba beradi." },
      { san: "fxe5", c: "Piyodani olamiz, endi e5 piyodasi qora Otni f6 dan uzoqlashtiradi." },
      { san: "Nxe4", c: "Qora Ot markazga, e4 ga sakraydi." },
      { san: "Nf3", c: "Ot rivojlanadi va e5 piyodasini himoya qiladi." },
      { san: "Be7", c: "Qora Filini rivojlantirib, rokirovkaga tayyorlanadi." },
      { san: "d4", c: "Markazni mustahkamlaymiz va c1 dagi Filga yo'l ochamiz." },
      { san: "O-O", c: "Qora rokirovka qiladi. Endi f5 bilan Otni mustahkamlashi mumkin." },
      { san: "Bd3", c: "Fil e4 dagi Otga bosim qiladi va rokirovkaga yo'l ochadi." },
      { san: "f5", c: "Qora Otini f5 piyodasi bilan qo'llab-quvvatlaydi." },
      { san: "exf6", c: "O'tib ketishda olish (en passant)! e5 piyodasi f5 dagi piyodani oladi." },
      { san: "Bxf6", c: "Qora Fil bilan qaytarib oladi. Endi f-chiziq ochiq." },
      { san: "O-O", c: "Rokirovka! Ruhimiz ochiq f-chiziqda turadi." },
      { san: "Nc6", c: "Qora Otini rivojlantirib, d4 ga bosim qiladi. O'yin teng va qiziqarli." }
    ]
  },
  {
    id: "english",
    name: "Ingliz boshlanmasi",
    eng: "English Opening (Reversed Sicilian)",
    eco: "A29",
    side: "w",
    level: 2,
    desc: "Oqlar 1.c4 bilan boshlaydi va markazni yon tomondan nazorat qiladi. Bu go'yo bir yurish ortiqcha bilan o'ynalgan Sitsiliya himoyasi. Pozitsion o'yinni o'rgatadi va kuchli o'yinchilar orasida juda mashhur.",
    ideas: [
      "c4 bilan d5 katagini nazorat qilish.",
      "Fil g2 bilan uzun diagonalni egallash.",
      "a3 va b4 bilan Farzin qanotida hujum.",
      "Qora markazga Fil, Ot va piyodalar bilan bosim."
    ],
    mistakes: [
      "Fil g2 ni almashib, Shohni zaiflashtirish.",
      "Farzin qanotidagi hujumni sekin o'tkazish.",
      "Qoraning markazini bemalol qurishiga yo'l qo'yish."
    ],
    moves: [
      { san: "c4", c: "Ingliz boshlanmasi! Piyoda d5 katagini yon tomondan nazorat qiladi." },
      { san: "e5", c: "Qora markazni e5 bilan egallaydi. Bu teskari Sitsiliya." },
      { san: "Nc3", c: "Ot d5 va e4 kataklarini nazorat qiladi." },
      { san: "Nf6", c: "Qora Otini rivojlantiradi va d5 yurishga tayyorlanadi." },
      { san: "g3", c: "Fil uchun g2 katagini tayyorlaymiz." },
      { san: "d5", c: "Qora markazda katta joy olmoqchi." },
      { san: "cxd5", c: "Piyodani almashamiz, qora markazi kamayadi." },
      { san: "Nxd5", c: "Qora Ot bilan qaytarib oladi." },
      { san: "Bg2", c: "Fil uzun diagonalga chiqib, d5 dagi Otga va b7 ga bosim qiladi." },
      { san: "Nb6", c: "Qora Ot bosimdan qochadi." },
      { san: "Nf3", c: "Ot rivojlanadi va e5 ga hujum qiladi." },
      { san: "Nc6", c: "Qora e5 ni Ot bilan himoya qiladi." },
      { san: "O-O", c: "Rokirovka qilamiz, Shoh Fil g2 ortida xavfsiz." },
      { san: "Be7", c: "Qora Filini rivojlantiradi." },
      { san: "d3", c: "Markazni mustahkamlaymiz va c1 dagi Filga yo'l ochamiz." },
      { san: "O-O", c: "Qora ham rokirovka qiladi." },
      { san: "a3", c: "b4 yurishiga tayyorgarlik. Farzin qanotida hujum boshlanadi." },
      { san: "Be6", c: "Qora Filini rivojlantirib, c4 va b3 kataklariga qaraydi." },
      { san: "b4", c: "Farzin qanotida makon olamiz. Keyin b5 bilan Ot c6 ni quvish mumkin." }
    ]
  },
  {
    id: "evans-gambit",
    name: "Evans gambiti",
    eng: "Evans Gambit (Lasker Defence)",
    eco: "C52",
    side: "w",
    level: 3,
    desc: "Oqlar b4 piyodasini qurbon qilib, tez rivojlanish va kuchli markaz oladi. Bu romantik hujumkor debyut, uni Morfi va Kasparov ham o'ynagan. Hujum va tashabbusni his qilishni o'rgatadi.",
    ideas: [
      "b4 piyodasini qurbon qilib vaqt yutish.",
      "c3 va d4 bilan katta markaz qurish.",
      "Fil c4 va Farzin b3 bilan f7 ga hujum.",
      "Qora Shohini markazda ushlab qolish."
    ],
    mistakes: [
      "Qurbon qilingan piyodani qaytarishga shoshilib, tashabbusni yo'qotish.",
      "Fil c4 ni himoyasiz qoldirish.",
      "Farzinlar almashgandan keyin endshpilda passiv o'ynash."
    ],
    moves: [
      { san: "e4", c: "Markazni egallaymiz." },
      { san: "e5", c: "Qora simmetrik javob beradi." },
      { san: "Nf3", c: "Ot e5 ga hujum qiladi." },
      { san: "Nc6", c: "Qora e5 ni himoya qiladi." },
      { san: "Bc4", c: "Fil f7 ga qaraydi, Italyan partiyasi boshlanadi." },
      { san: "Bc5", c: "Qora Filini faol c5 ga chiqaradi." },
      { san: "b4", c: "Evans gambiti! Piyodani qurbon qilib, c3 va d4 uchun vaqt yutamiz." },
      { san: "Bxb4", c: "Qora qurbonni qabul qiladi." },
      { san: "c3", c: "Fil quviladi va d4 yurishi tayyorlanadi." },
      { san: "Ba5", c: "Qora Fil a5 ga chekinadi va c3 dagi piyodani bog'lab turadi." },
      { san: "d4", c: "Katta markaz! e5 ga hujum qilamiz." },
      { san: "d6", c: "Lasker himoyasi: qora e5 ni mustahkam himoya qiladi." },
      { san: "O-O", c: "Avval Shohni xavfsiz joyga qo'yamiz." },
      { san: "Bb6", c: "Qora Fil b6 ga o'tadi, u yerda xavfsizroq va d4 ga qaraydi." },
      { san: "dxe5", c: "Markazni ochamiz." },
      { san: "dxe5", c: "Qora qaytarib oladi. d-chiziq ochildi." },
      { san: "Qxd8+", c: "Farzinlarni almashib shoh beramiz. Qora endi rokirovka qila olmaydi." },
      { san: "Nxd8", c: "Qora Ot bilan oladi." },
      { san: "Nxe5", c: "Piyodani qaytarib olamiz. Material teng." },
      { san: "Be6", c: "Qora Fillarni almashmoqchi. Endshpilda faol figuralar bilan o'ynang." }
    ]
  },
  {
    id: "kings-gambit",
    name: "Shoh gambiti",
    eng: "King's Gambit Accepted, Kieseritzky",
    eco: "C39",
    side: "w",
    level: 3,
    desc: "Eng qadimiy va eng jasur debyut. Oqlar f4 piyodasini qurbon qilib, f-chiziqni ochadi va qora Shohga hujum qiladi. Taktik ko'rishni rivojlantiradi, ammo aniq o'ynashni talab qiladi.",
    ideas: [
      "f4 piyodasini qurbon qilib f-chiziqni ochish.",
      "h4 bilan qora g-piyodalarini buzish.",
      "Ot e5 va Fil c4 bilan f7 ga hujum.",
      "Tez rivojlanish va rokirovka orqali tashabbus."
    ],
    mistakes: [
      "Farzin h4+ shohini unutish.",
      "f4 piyodasini qaytarishni unutib, figuralarni passiv qoldirish.",
      "Hujum uchun juda ko'p material qurbon qilish."
    ],
    moves: [
      { san: "e4", c: "Markazni egallaymiz." },
      { san: "e5", c: "Qora simmetrik javob beradi." },
      { san: "f4", c: "Shoh gambiti! Piyodani qurbon qilib, e5 ni markazdan chalg'itmoqchimiz." },
      { san: "exf4", c: "Qora qurbonni qabul qiladi." },
      { san: "Nf3", c: "Ot rivojlanadi va Farzin h4+ shohini to'xtatadi." },
      { san: "g5", c: "Qora qo'shimcha piyodani g5 bilan saqlab qolmoqchi." },
      { san: "h4", c: "Qora piyodalar zanjiriga darhol hujum qilamiz." },
      { san: "g4", c: "Qora piyoda Otimizga hujum qiladi." },
      { san: "Ne5", c: "Kizeritskiy gambiti: Ot kuchli e5 katagiga sakraydi va f7 ga qaraydi." },
      { san: "Nf6", c: "Berlin himoyasi: qora Otini rivojlantirib, e4 ga hujum qiladi." },
      { san: "Bc4", c: "Fil f7 ga bosim qiladi. Biz ham rivojlanmoqdamiz." },
      { san: "d5", c: "Qora piyodani qaytarib berib, Filimiz diagonalini yopadi." },
      { san: "exd5", c: "Piyodani olamiz." },
      { san: "Bd6", c: "Qora Fil rivojlanib, Ot e5 ga qaraydi." },
      { san: "d4", c: "Ot e5 ni himoya qilamiz va c1 dagi Filga yo'l ochamiz, u f4 ni olmoqchi." },
      { san: "Nh5", c: "Qora Ot f4 piyodasini himoya qiladi." },
      { san: "O-O", c: "Rokirovka! Ruh f-chiziqda f4 ga qaraydi." },
      { san: "Qxh4", c: "Qora h4 piyodasini oladi. Endi Farzin e1 bilan Farzinlarni almashishni o'ylang." }
    ]
  },

  // ===================== QORALAR UCHUN (side: 'b') =====================
  {
    id: "scandinavian",
    name: "Skandinaviya himoyasi",
    eng: "Scandinavian Defence (Main Line Qa5)",
    eco: "B01",
    side: "b",
    level: 1,
    desc: "Qora birinchi yurishdayoq d5 bilan e4 piyodasiga hujum qiladi. O'yin aniq va tushunarli bo'ladi, oqlarning ko'p tuzoqlaridan qochiladi. Boshlovchi uchun oson debyut.",
    ideas: [
      "d5 bilan darhol oqning markaziga zarba berish.",
      "Farzin a5 da faol va xavfsiz turadi.",
      "Fil f5 bilan tez rivojlanish.",
      "c6 va e6 bilan mustahkam piyodalar tuzilmasi."
    ],
    mistakes: [
      "Farzinni markazda qoldirib, ko'p vaqt yo'qotish.",
      "Fil f5 ni chiqarmasdan e6 o'ynab, Filni qamab qo'yish.",
      "Oqning Ot e5 va g4 hujumini unutish."
    ],
    moves: [
      { san: "e4", c: "Oq markazni egallaydi." },
      { san: "d5", c: "Skandinaviya himoyasi! Darhol e4 piyodasiga hujum qilamiz." },
      { san: "exd5", c: "Oq piyodani oladi." },
      { san: "Qxd5", c: "Farzin bilan piyodani qaytarib olamiz." },
      { san: "Nc3", c: "Oq Otni rivojlantirib, vaqt yutish uchun Farzinimizga hujum qiladi." },
      { san: "Qa5", c: "Farzin a5 ga o'tadi: u yerda xavfsiz va c3 Otni bog'lashga yordam beradi." },
      { san: "d4", c: "Oq markazni egallaydi." },
      { san: "Nf6", c: "Otni rivojlantiramiz, u Shohni himoya qiladi va markazni nazorat qiladi." },
      { san: "Nf3", c: "Oq ham Otini rivojlantiradi." },
      { san: "c6", c: "Farzinga chekinish uchun c7 katagini beramiz va b5 ni nazorat qilamiz." },
      { san: "Bc4", c: "Oq Filini faol diagonalga chiqaradi va f7 ga qaraydi." },
      { san: "Bf5", c: "Fil e6 dan oldin chiqadi, shunda u piyodalar ortida qamalib qolmaydi." },
      { san: "Bd2", c: "Oq c3 Otini himoya qiladi. Ehtiyot bo'ling: Ot d5 yoki b5 bilan Farzinimizga hujum qilishi mumkin." },
      { san: "e6", c: "Mustahkam piyodalar zanjiri va f8 dagi Filga yo'l ochamiz." },
      { san: "Qe2", c: "Oq uzun rokirovkaga tayyorlanadi." },
      { san: "Bb4", c: "Fil faol b4 ga chiqib, c3 Otga bosim qiladi." },
      { san: "O-O-O", c: "Oq uzun rokirovka qiladi va o'tkir o'yin boshlanadi." },
      { san: "Nbd7", c: "Ikkinchi Otni rivojlantiramiz, keyin rokirovka qilamiz. Pozitsiya mustahkam." }
    ]
  },
  {
    id: "caro-kann",
    name: "Karo-Kann himoyasi",
    eng: "Caro-Kann Defence, Classical",
    eco: "B19",
    side: "b",
    level: 1,
    desc: "Qora c6 va d5 bilan juda mustahkam pozitsiya quradi. Fil f5 piyodalar zanjiridan oldin chiqadi, shuning uchun hamma figuralar yaxshi rivojlanadi. Ishonchli va xavfsiz o'ynashni yoqtiradigan boshlovchi uchun ajoyib.",
    ideas: [
      "c6 va d5 bilan mustahkam markaz.",
      "Fil f5 ni e6 dan oldin chiqarish.",
      "Fillarni almashib, oqning hujumini kamaytirish.",
      "Ot d7 va f6 bilan mustahkam himoya."
    ],
    mistakes: [
      "Ot d7 dan keyin, oq Farzin e2 ga chiqqanda, Ot gf6 ga shoshilib Ot d6 mot tuzog'iga tushish.",
      "h5 piyodasiga e'tibor bermay, Filni qamab qo'yish.",
      "Juda passiv o'ynab, c5 bilan qarshi zarbani unutish."
    ],
    moves: [
      { san: "e4", c: "Oq markazni egallaydi." },
      { san: "c6", c: "Karo-Kann! d5 yurishini tayyorlaymiz." },
      { san: "d4", c: "Oq katta markaz quradi." },
      { san: "d5", c: "Oqning e4 piyodasiga hujum qilamiz." },
      { san: "Nc3", c: "Oq e4 ni Ot bilan himoya qiladi." },
      { san: "dxe4", c: "Piyodani almashamiz, markazdagi keskinlikni kamaytiramiz." },
      { san: "Nxe4", c: "Oq Ot bilan qaytarib oladi." },
      { san: "Bf5", c: "Fil tempni yutib Otga hujum qiladi va zanjirdan oldin chiqadi." },
      { san: "Ng3", c: "Oq Ot chekinadi va Filimizga hujum qiladi." },
      { san: "Bg6", c: "Fil xavfsiz g6 ga o'tadi." },
      { san: "h4", c: "Oq h5 bilan Filimizni quvmoqchi." },
      { san: "h6", c: "Fil uchun h7 katagini tayyorlaymiz." },
      { san: "Nf3", c: "Oq Otini rivojlantiradi." },
      { san: "Nd7", c: "Ot d7 ga chiqadi va e5 hamda f6 kataklarini nazorat qiladi." },
      { san: "h5", c: "Oq piyoda Filimizni quvadi." },
      { san: "Bh7", c: "Fil h7 ga chekinadi, u yerda ham b1-h7 diagonalida turadi." },
      { san: "Bd3", c: "Oq Fillarni almashishni taklif qiladi." },
      { san: "Bxd3", c: "Fillarni almashamiz, oqning hujum figurasi kamayadi." },
      { san: "Qxd3", c: "Oq Farzin bilan qaytarib oladi." },
      { san: "e6", c: "Mustahkam pozitsiya. Endi Ot f6, Fil e7 va rokirovka." }
    ]
  },
  {
    id: "petrov",
    name: "Petrov himoyasi",
    eng: "Petrov's Defence (Russian Game)",
    eco: "C42",
    side: "b",
    level: 1,
    desc: "Qora e5 ni himoya qilish o'rniga Ot f6 bilan oqning e4 piyodasiga qarshi hujum qiladi. Bu juda ishonchli debyut, grossmeysterlar ham undan foydalanadi. Simmetriya va aniq hisob-kitobni o'rgatadi.",
    ideas: [
      "Ot f6 bilan qarshi hujum qilish.",
      "Ot e4 ni markazda faol saqlash.",
      "Tez rivojlanish va rokirovka.",
      "Fil f5 bilan oqning d3 Filiga qarshi turish."
    ],
    mistakes: [
      "3...Nxe4 deb darhol olib, Farzin e2 tuzog'iga tushish.",
      "Ot e4 ni himoyasiz qoldirish.",
      "Simmetriyani ko'r-ko'rona takrorlash."
    ],
    moves: [
      { san: "e4", c: "Oq markazni egallaydi." },
      { san: "e5", c: "Biz ham markazdan joy olamiz." },
      { san: "Nf3", c: "Oq Ot e5 ga hujum qiladi." },
      { san: "Nf6", c: "Petrov himoyasi! e5 ni himoya qilish o'rniga e4 ga qarshi hujum qilamiz." },
      { san: "Nxe5", c: "Oq e5 piyodasini oladi." },
      { san: "d6", c: "Muhim! Avval Otni quvamiz, e4 ni darhol olmaymiz, aks holda Farzin e2 xavfli." },
      { san: "Nf3", c: "Oq Ot chekinadi." },
      { san: "Nxe4", c: "Endi piyodani xavfsiz qaytarib olamiz. Material teng." },
      { san: "d4", c: "Oq markazni egallaydi." },
      { san: "d5", c: "Ot e4 ni piyoda bilan mustahkamlaymiz." },
      { san: "Bd3", c: "Oq Fil e4 dagi Otga bosim qiladi." },
      { san: "Nc6", c: "Otni rivojlantiramiz va d4 ga bosim qilamiz." },
      { san: "O-O", c: "Oq rokirovka qiladi." },
      { san: "Be7", c: "Filni rivojlantirib, rokirovkaga tayyorlanamiz." },
      { san: "c4", c: "Oq d5 piyodamizga hujum qiladi." },
      { san: "Nb4", c: "Ot oqning d3 dagi kuchli Filiga hujum qiladi." },
      { san: "Be2", c: "Oq Filini saqlab qolish uchun chekinadi." },
      { san: "O-O", c: "Shohni xavfsiz joyga olamiz." },
      { san: "Nc3", c: "Oq Ot e4 dagi Otimizga hujum qiladi." },
      { san: "Bf5", c: "Fil rivojlanib, e4 Otni va c2 katagini qo'llab-quvvatlaydi." }
    ]
  },
  {
    id: "qgd",
    name: "Farzin gambitini rad etish",
    eng: "Queen's Gambit Declined, Tartakower",
    eco: "D58",
    side: "b",
    level: 2,
    desc: "Qora e6 bilan d5 piyodasini mustahkam ushlaydi va gambitni qabul qilmaydi. Bu eng ishonchli himoyalardan biri, jahon chempionlari yuzlab partiyalarda o'ynagan. Sokin, ammo mustahkam o'yinni o'rgatadi.",
    ideas: [
      "d5 ni e6 bilan mustahkam ushlash.",
      "h6 bilan oqning Filidan nima qilmoqchi ekanini so'rash.",
      "b6 va Fil b7 bilan Farzin Filini rivojlantirish.",
      "Keyinroq c5 bilan markazga qarshi zarba."
    ],
    mistakes: [
      "c8 dagi Filni passiv qoldirish.",
      "Fil g5 bog'lanishiga e'tibor bermaslik.",
      "Juda erta dxc4 o'ynab, oqqa markaz berish."
    ],
    moves: [
      { san: "d4", c: "Oq markazni egallaydi." },
      { san: "d5", c: "Biz ham markazdan joy olamiz." },
      { san: "c4", c: "Farzin gambiti: oq d5 ga hujum qiladi." },
      { san: "e6", c: "Gambitni rad etamiz va d5 ni mustahkam himoya qilamiz." },
      { san: "Nc3", c: "Oq d5 ga bosimni kuchaytiradi." },
      { san: "Nf6", c: "Ot d5 ni himoya qiladi va rivojlanadi." },
      { san: "Bg5", c: "Oq Fil Otimizni bog'laydi." },
      { san: "Be7", c: "Bog'lanishdan chiqamiz: Fil Ot ortida turadi." },
      { san: "e3", c: "Oq f1 dagi Filga yo'l ochadi." },
      { san: "O-O", c: "Shohni xavfsiz joyga olamiz." },
      { san: "Nf3", c: "Oq Otini rivojlantiradi." },
      { san: "h6", c: "Oq Filidan so'raymiz: almashasanmi yoki chekinasanmi?" },
      { san: "Bh4", c: "Oq Fil bog'lanishni saqlab qoladi." },
      { san: "b6", c: "Tartakover varianti: c8 dagi Filga b7 katagini tayyorlaymiz." },
      { san: "Be2", c: "Oq Filini rivojlantirib, rokirovkaga tayyorlanadi." },
      { san: "Bb7", c: "Fil uzun diagonalga chiqadi va markazni nazorat qiladi." },
      { san: "Bxf6", c: "Oq Otimizni Fil bilan almashadi." },
      { san: "Bxf6", c: "Fil bilan qaytarib olamiz. Endi bizda ikki Fil bor, bu yaxshi!" },
      { san: "cxd5", c: "Oq markazda piyodalarni almashadi." },
      { san: "exd5", c: "Piyoda bilan olamiz. Fil b7 vaqtincha yopiq, lekin keyinroq c5 bilan ochiladi." }
    ]
  },
  {
    id: "french",
    name: "Fransuz himoyasi",
    eng: "French Defence, Steinitz Variation",
    eco: "C11",
    side: "b",
    level: 2,
    desc: "Qora e6 va d5 bilan mustahkam piyodalar zanjirini quradi va keyin c5 bilan oqning markaziga hujum qiladi. Bu debyut piyodalar tuzilmasini tushunishni o'rgatadi. Mustahkam va qarshi hujumga boy himoya.",
    ideas: [
      "c5 bilan oqning d4 piyodasiga hujum.",
      "Ot c6 va Farzin b6 bilan d4 ga bosim.",
      "f6 bilan oqning e5 piyodasiga hujum.",
      "Oq uzun rokirovka qilsa, Farzin qanotida hujum."
    ],
    mistakes: [
      "c8 dagi Filni butun o'yin davomida passiv qoldirish.",
      "c5 zarbasini unutib, passiv o'ynash.",
      "Oqning Shoh qanotidagi hujumiga e'tibor bermaslik."
    ],
    moves: [
      { san: "e4", c: "Oq markazni egallaydi." },
      { san: "e6", c: "Fransuz himoyasi! d5 yurishini tayyorlaymiz." },
      { san: "d4", c: "Oq katta markaz quradi." },
      { san: "d5", c: "e4 piyodasiga hujum qilamiz." },
      { san: "Nc3", c: "Oq e4 ni Ot bilan himoya qiladi." },
      { san: "Nf6", c: "Biz ham e4 ga bosimni kuchaytiramiz." },
      { san: "e5", c: "Oq piyoda oldinga yurib, Otimizni quvadi va makon oladi." },
      { san: "Nfd7", c: "Ot d7 ga chekinadi va keyin c5 yurishini qo'llab-quvvatlaydi." },
      { san: "f4", c: "Oq e5 piyodasini mustahkamlaydi. Bu Steynits varianti." },
      { san: "c5", c: "Fransuzning asosiy g'oyasi: oqning d4 piyodasiga zarba!" },
      { san: "Nf3", c: "Oq d4 ni Ot bilan himoya qiladi." },
      { san: "Nc6", c: "d4 ga bosimni yanada kuchaytiramiz." },
      { san: "Be3", c: "Oq d4 ni Fil bilan ham himoya qiladi." },
      { san: "cxd4", c: "Markazda almashamiz." },
      { san: "Nxd4", c: "Oq Ot bilan qaytarib oladi." },
      { san: "Bc5", c: "Fil faol c5 ga chiqib, d4 dagi Otga bosim qiladi." },
      { san: "Qd2", c: "Oq uzun rokirovkaga tayyorlanadi." },
      { san: "O-O", c: "Shohni xavfsiz joyga olamiz." },
      { san: "O-O-O", c: "Oq uzun rokirovka qiladi. Endi ikki tomon ham turli qanotlarda hujum qiladi." },
      { san: "a6", c: "b5 bilan oqning Shohiga hujumni boshlaymiz. Tezlik muhim!" }
    ]
  },
  {
    id: "slav",
    name: "Slavyan himoyasi",
    eng: "Slav Defence, Main Line",
    eco: "D17",
    side: "b",
    level: 2,
    desc: "Qora c6 bilan d5 ni himoya qiladi va c8 dagi Filni ochiq qoldiradi. Shu sababli Fil f5 ga erkin chiqadi. Bu Karo-Kannga o'xshash, mustahkam va ishonchli himoya.",
    ideas: [
      "c6 bilan d5 ni himoya qilib, Filni ochiq qoldirish.",
      "Fil f5 ni e6 dan oldin chiqarish.",
      "Fil b4 bilan c3 Otga bosim.",
      "e4 yurishiga qarshi Fil g6 bilan tayyor turish."
    ],
    mistakes: [
      "c4 piyodasini b5 bilan ushlab qolishga harakat qilish va pozitsiyani zaiflashtirish.",
      "Fil f5 dan oldin e6 o'ynash.",
      "Oqning e4 zarbasini unutish."
    ],
    moves: [
      { san: "d4", c: "Oq markazni egallaydi." },
      { san: "d5", c: "Biz ham markazdan joy olamiz." },
      { san: "c4", c: "Farzin gambiti: oq d5 ga hujum qiladi." },
      { san: "c6", c: "Slavyan himoyasi! d5 ni himoya qilamiz va c8 Filni ochiq qoldiramiz." },
      { san: "Nf3", c: "Oq Otini rivojlantiradi." },
      { san: "Nf6", c: "Biz ham Otni rivojlantiramiz." },
      { san: "Nc3", c: "Oq d5 ga bosimni kuchaytiradi." },
      { san: "dxc4", c: "c4 piyodasini olamiz. Endi b5 bilan uni ushlab qolish xavfi bor." },
      { san: "a4", c: "Oq b5 yurishimizni to'xtatadi." },
      { san: "Bf5", c: "Fil zanjirdan oldin faol f5 ga chiqadi." },
      { san: "e3", c: "Oq Fil bilan c4 ni qaytarib olishga tayyorlanadi." },
      { san: "e6", c: "Mustahkam zanjir va f8 dagi Filga yo'l ochamiz." },
      { san: "Bxc4", c: "Oq piyodani qaytarib oladi. Material teng." },
      { san: "Bb4", c: "Fil c3 Otni bog'laydi va oqning e4 yurishini qiyinlashtiradi." },
      { san: "O-O", c: "Oq rokirovka qiladi." },
      { san: "Nbd7", c: "Ikkinchi Otni rivojlantiramiz, u e5 va c5 ni nazorat qiladi." },
      { san: "Qe2", c: "Oq e4 yurishiga tayyorlanadi." },
      { san: "Bg6", c: "Fil oldindan g6 ga o'tadi, shunda e4 yurishi tempni yutmaydi." },
      { san: "e4", c: "Oq markazni egallaydi." },
      { san: "O-O", c: "Shohni xavfsiz joyga olamiz. Pozitsiya mustahkam va teng." }
    ]
  },
  {
    id: "two-knights",
    name: "Ikki ot himoyasi",
    eng: "Two Knights Defence (Ng5 main line)",
    eco: "C59",
    side: "b",
    level: 2,
    desc: "Oq Italyan partiyasini o'ynaganda qora Ot f6 bilan faol qarshi hujum qiladi. Agar oq Ot g5 bilan f7 ga hujum qilsa, qora piyodani qurbon qilib tez rivojlanadi. Tashabbus uchun kurashni o'rgatadi.",
    ideas: [
      "Ot f6 bilan e4 ga qarshi hujum.",
      "d5 va Ot a5 bilan oqning Filini quvish.",
      "Piyoda qurbon evaziga tez rivojlanish.",
      "e4 piyodasi bilan oqning Otini quvish."
    ],
    mistakes: [
      "5...Nxd5 deb olib, Ot xf7 qurbon hujumiga tushish.",
      "Ot a5 ni chetda uzoq qoldirish.",
      "Tashabbusni saqlamay, passiv o'ynash."
    ],
    moves: [
      { san: "e4", c: "Oq markazni egallaydi." },
      { san: "e5", c: "Biz ham markazdan joy olamiz." },
      { san: "Nf3", c: "Oq Ot e5 ga hujum qiladi." },
      { san: "Nc6", c: "e5 ni Ot bilan himoya qilamiz." },
      { san: "Bc4", c: "Oq Fil f7 ga qaraydi." },
      { san: "Nf6", c: "Ikki ot himoyasi! Oqning e4 piyodasiga qarshi hujum qilamiz." },
      { san: "Ng5", c: "Oq Ot va Fil bilan f7 ga hujum qiladi. Ehtiyot bo'ling!" },
      { san: "d5", c: "Fil diagonalini yopamiz va f7 ni himoya qilamiz." },
      { san: "exd5", c: "Oq piyodani oladi." },
      { san: "Na5", c: "Nxd5 xavfli! Buning o'rniga Ot oqning Filiga hujum qiladi." },
      { san: "Bb5+", c: "Oq Fil shoh beradi." },
      { san: "c6", c: "Piyoda bilan to'samiz va Filga hujum qilamiz." },
      { san: "dxc6", c: "Oq piyodani oladi." },
      { san: "bxc6", c: "Piyoda bilan qaytarib olamiz. Biz bir piyoda kam, ammo rivojlanishda oldindamiz." },
      { san: "Be2", c: "Oq Fil chekinadi." },
      { san: "h6", c: "g5 dagi Otni quvamiz." },
      { san: "Nf3", c: "Oq Ot f3 ga qaytadi." },
      { san: "e4", c: "Piyoda yana Otni quvadi va makon oladi." },
      { san: "Ne5", c: "Oq Ot markazga, e5 ga chiqadi." },
      { san: "Bd6", c: "Fil rivojlanib, e5 Otga bosim qiladi. Piyoda uchun yaxshi kompensatsiya!" }
    ]
  },
  {
    id: "kings-indian",
    name: "Qirol hind himoyasi",
    eng: "King's Indian Defence, Mar del Plata",
    eco: "E99",
    side: "b",
    level: 3,
    desc: "Qora avval Shohni xavfsiz joyga oladi va oqqa katta markaz qurishga imkon beradi. Keyin e5 va f5 bilan markazga va oq Shohga hujum qiladi. Fisher va Kasparovning sevimli debyuti, hujumni yaxshi ko'radiganlar uchun.",
    ideas: [
      "Fil g7 uzun diagonalda juda kuchli.",
      "e5 bilan markazga zarba.",
      "f5-f4-g5 bilan oq Shohga hujum.",
      "Ot e7-g6 bilan hujumga qo'shilish."
    ],
    mistakes: [
      "Fil g7 ni sababsiz almashish.",
      "Shoh qanotidagi hujumni kechiktirish.",
      "Oqning Farzin qanotidagi hujumiga ortiqcha e'tibor berib, o'z rejangizni unutish."
    ],
    moves: [
      { san: "d4", c: "Oq markazni egallaydi." },
      { san: "Nf6", c: "Ot e4 ni nazorat qiladi va moslashuvchan qoladi." },
      { san: "c4", c: "Oq markazda makon oladi." },
      { san: "g6", c: "Filni g7 ga chiqarishga tayyorlanamiz." },
      { san: "Nc3", c: "Oq e4 yurishiga tayyorlanadi." },
      { san: "Bg7", c: "Fil uzun diagonalga chiqadi, u markazga qaraydi." },
      { san: "e4", c: "Oq katta markaz quradi." },
      { san: "d6", c: "e5 yurishiga tayyorgarlik va oq e5 ni to'xtatish." },
      { san: "Nf3", c: "Oq Otini rivojlantiradi." },
      { san: "O-O", c: "Shohni xavfsiz joyga olamiz." },
      { san: "Be2", c: "Oq Filini rivojlantiradi." },
      { san: "e5", c: "Markazga zarba! Bu qirol hind himoyasining asosiy g'oyasi." },
      { san: "O-O", c: "Oq ham rokirovka qiladi." },
      { san: "Nc6", c: "Ot d4 ga bosim qiladi." },
      { san: "d5", c: "Oq markazni yopadi va Otimizni quvadi." },
      { san: "Ne7", c: "Ot e7 ga o'tadi, keyin g6 orqali Shoh qanotida hujumga qo'shiladi." },
      { san: "Ne1", c: "Oq Otini d3 ga olib o'tmoqchi, c5 yurishini qo'llab-quvvatlash uchun." },
      { san: "Nd7", c: "Ot d7 ga o'tib, f5 yurishiga yo'l ochadi." },
      { san: "Nd3", c: "Oq Ot d3 da c5 va f4 ni nazorat qiladi." },
      { san: "f5", c: "Hujum boshlandi! f5-f4 va g5 bilan oq Shohga yo'l olamiz." }
    ]
  },
  {
    id: "sicilian",
    name: "Sitsiliya himoyasi (Naydorf)",
    eng: "Sicilian Defence, Najdorf (English Attack)",
    eco: "B90",
    side: "b",
    level: 3,
    desc: "Sitsiliya himoyasi 1.e4 ga qarshi eng mashhur va eng kurashchan javob. Qora c5 bilan markazga yon tomondan zarba beradi va nosimmetrik o'yin oladi. Naydorf varianti Fisher va Kasparovning sevimli quroli bo'lgan.",
    ideas: [
      "c5 bilan d4 katagini nazorat qilish va nosimmetrik o'yin.",
      "a6 bilan b5 katagini nazorat qilish.",
      "e5 bilan markazda makon olish va oqning Otini quvish.",
      "Ochiq c-chiziqda Ruh va b5 bilan Farzin qanotida hujum."
    ],
    mistakes: [
      "d5 katagini oqning Otiga berib qo'yish.",
      "Oq uzun rokirovka qilganda o'z hujumini kechiktirish.",
      "Shohni markazda uzoq qoldirish."
    ],
    moves: [
      { san: "e4", c: "Oq markazni egallaydi." },
      { san: "c5", c: "Sitsiliya himoyasi! d4 katagini yon tomondan nazorat qilamiz." },
      { san: "Nf3", c: "Oq d4 yurishiga tayyorlanadi." },
      { san: "d6", c: "e5 katagini nazorat qilamiz va Ot f6 ga tayyorlanamiz." },
      { san: "d4", c: "Oq markazni ochadi." },
      { san: "cxd4", c: "Piyodani olamiz. Endi bizda c-chiziq yarim ochiq." },
      { san: "Nxd4", c: "Oq Ot bilan qaytarib oladi va markazda turadi." },
      { san: "Nf6", c: "Ot e4 piyodasiga hujum qiladi." },
      { san: "Nc3", c: "Oq e4 ni himoya qiladi." },
      { san: "a6", c: "Naydorf! b5 katagini nazorat qilamiz va keyin e5 yoki b5 o'ynaymiz." },
      { san: "Be3", c: "Ingliz hujumi: oq Fillarni rivojlantirib, uzun rokirovkaga tayyorlanadi." },
      { san: "e5", c: "Oqning Otini markazdan quvamiz va makon olamiz." },
      { san: "Nb3", c: "Oq Ot b3 ga chekinadi." },
      { san: "Be6", c: "Fil d5 katagini nazorat qiladi, bu katak juda muhim." },
      { san: "f3", c: "Oq e4 ni mustahkamlaydi va g4 hujumiga tayyorlanadi." },
      { san: "Be7", c: "Filni rivojlantirib, rokirovkaga tayyorlanamiz." },
      { san: "Qd2", c: "Oq uzun rokirovkaga tayyorlanadi." },
      { san: "O-O", c: "Shohni xavfsiz joyga olamiz." },
      { san: "O-O-O", c: "Oq uzun rokirovka qiladi. Endi qarama-qarshi qanotlarda hujum poygasi!" },
      { san: "Nbd7", c: "Ot rivojlanadi va b5-b4 hujumiga tayyorlanamiz. Tezlik hamma narsani hal qiladi!" }
    ]
  },
  {
    id: "nimzo-indian",
    name: "Nimso-hind himoyasi",
    eng: "Nimzo-Indian Defence, Classical (4.Qc2)",
    eco: "E33",
    side: "b",
    level: 3,
    desc: "Qora Fil b4 bilan c3 dagi Otni bog'laydi va oqning e4 yurishiga to'sqinlik qiladi. Bu eng hurmatli himoyalardan biri, deyarli barcha jahon chempionlari o'ynagan. Figuralar bilan markazni nazorat qilishni o'rgatadi.",
    ideas: [
      "Fil b4 bilan c3 Otni bog'lab, e4 ni nazorat qilish.",
      "Kerak bo'lsa Filni Otga almashib, oqning piyodalarini buzish.",
      "b6 va Fil b7 bilan e4 katagini nazorat qilish.",
      "d5 yoki c5 bilan markazga zarba."
    ],
    mistakes: [
      "Fil b4 ni sababsiz almashib, ikki Fil afzalligini berish.",
      "Oqning e4 yurishiga yo'l qo'yish.",
      "Fil g5 bog'lanishiga e'tibor bermaslik."
    ],
    moves: [
      { san: "d4", c: "Oq markazni egallaydi." },
      { san: "Nf6", c: "Ot e4 ni nazorat qiladi." },
      { san: "c4", c: "Oq markazda makon oladi." },
      { san: "e6", c: "f8 dagi Filga yo'l ochamiz." },
      { san: "Nc3", c: "Oq e4 yurishiga tayyorlanadi." },
      { san: "Bb4", c: "Nimso-hind himoyasi! Fil Otni bog'laydi va e4 ni qiyinlashtiradi." },
      { san: "Qc2", c: "Oq Farzin bilan c3 Otni himoya qiladi va e4 ni nazorat qiladi." },
      { san: "O-O", c: "Avval Shohni xavfsiz joyga olamiz." },
      { san: "a3", c: "Oq Filimizdan qaror qabul qilishni so'raydi." },
      { san: "Bxc3+", c: "Fil Otni oladi va shoh beradi." },
      { san: "Qxc3", c: "Oq Farzin bilan qaytarib oladi va piyodalarini buzmaydi. Lekin oqda ikki Fil bor." },
      { san: "b6", c: "Fil b7 ga chiqib, e4 katagini nazorat qiladi." },
      { san: "Bg5", c: "Oq Fil Otimizni bog'laydi." },
      { san: "Bb7", c: "Fil uzun diagonalda e4 va g2 ga qaraydi." },
      { san: "f3", c: "Oq e4 yurishini tayyorlaydi." },
      { san: "h6", c: "Oq Filidan so'raymiz: almashasanmi yoki chekinasanmi?" },
      { san: "Bh4", c: "Oq Fil bog'lanishni saqlaydi." },
      { san: "d5", c: "Markazga zarba! Oqning e4 yurishini to'xtatamiz." },
      { san: "e3", c: "Oq f1 dagi Filga yo'l ochadi." },
      { san: "Nbd7", c: "Ikkinchi Otni rivojlantiramiz. Keyinroq c5 bilan markazga hujum qilamiz." }
    ]
  }
];
