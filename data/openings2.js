// Qo'shimcha debyutlar (o'zbek tilida, lotin yozuvida). openings.js dan keyin yuklanadi.
window.OPENINGS.push(
  // ===================== OQLAR UCHUN (side: 'w') =====================
  {
    id: "catalan",
    name: "Katalon debyuti",
    eng: "Catalan Opening (Open, Classical)",
    eco: "E05",
    side: "w",
    level: 2,
    desc: "Katalon debyutida oqlar d4 va c4 ni g3 va Fil g2 bilan birlashtiradi. Fil g2 uzun diagonalda turib, butun o'yin davomida qoralarning ferz qanotiga bosim o'tkazadi. Ko'plab jahon chempionlari yaxshi ko'radigan pozitsion debyut.",
    ideas: [
      "Fil g2 uzun diagonal (h1-a8) orqali b7 va a8 ga qaraydi.",
      "Qora c4 piyodasini olsa, uni Farzin bilan tinchgina qaytarib olamiz.",
      "Tez rokirovka va xavfsiz Shoh bilan sekin bosim o'tkazish.",
      "Ruhlarni c va d chiziqlariga qo'yib, ferz qanotida ustunlik olish."
    ],
    mistakes: [
      "Gambit piyodasini qaytarishga shoshilib, rivojlanishni unutish.",
      "Fil g2 ni bekordan-bekorga almashtirib yuborish.",
      "Qoraning b5 bilan piyodani himoya qilishiga e'tibor bermaslik."
    ],
    moves: [
      { san: "d4", c: "Markazni egallaymiz va c1 dagi Filga yo'l ochamiz." },
      { san: "Nf6", c: "Qora Otni rivojlantiradi va e4 katagini nazorat qiladi." },
      { san: "c4", c: "Markazga yana bir piyoda bilan bosim: ferz qanotida joy olamiz." },
      { san: "e6", c: "Qora mustahkam joylashuv quradi va f8 Filiga yo'l ochadi." },
      { san: "g3", c: "Katalonning asosiy belgisi: Fil g2 ga chiqishi uchun joy tayyorlaymiz." },
      { san: "d5", c: "Qora markazni d5 piyodasi bilan mustahkamlaydi." },
      { san: "Bg2", c: "Fil uzun diagonalga chiqdi. U d5 orqali butun taxtaga qaraydi." },
      { san: "Be7", c: "Qora tinchgina rivojlanib, rokirovkaga tayyorlanadi." },
      { san: "Nf3", c: "Ot rivojlanadi, markazni nazorat qiladi va rokirovkaga yo'l ochadi." },
      { san: "O-O", c: "Qora Shohini xavfsiz joyga olib qo'yadi." },
      { san: "O-O", c: "Biz ham rokirovka qilamiz. Shoh xavfsiz, endi markazga e'tibor beramiz." },
      { san: "dxc4", c: "Qora c4 piyodasini oladi. Uni qaytarib olish oson, xavotir olmang." },
      { san: "Qc2", c: "Farzin c4 piyodasini qaytarib olishga tayyorlanadi va e4 ni ham nazorat qiladi." },
      { san: "a6", c: "Qora b5 bilan piyodani himoya qilmoqchi." },
      { san: "Qxc4", c: "Piyodani qaytarib oldik! Material teng, Fil g2 esa juda kuchli." },
      { san: "b5", c: "Qora Farzinimizni quvib, Fil b7 uchun joy ochadi." },
      { san: "Qc2", c: "Farzin xavfsiz c2 ga qaytadi va c-chiziqda qoladi." },
      { san: "Bb7", c: "Qora o'z Filini uzun diagonalga qo'yib, Fil g2 ga qarshi turadi." },
      { san: "Bd2", c: "Fil rivojlanadi va Ruhlarni bog'laydi. Keyin Fil a5 yoki Ruh c1 mumkin." },
      { san: "Be4", c: "Qora Fil bilan Farzinimizga hujum qiladi. Farzin c1 ga o'tadi va o'yin davom etadi." }
    ]
  },
  {
    id: "reti",
    name: "Reti debyuti",
    eng: "Reti Opening",
    eco: "A13",
    side: "w",
    level: 2,
    desc: "Reti debyuti Nf3 bilan boshlanadi: oqlar markazni darhol piyodalar bilan egallamaydi, balki uni Otlar va Fillar bilan uzoqdan nazorat qiladi. Ikki Fil ikki uzun diagonalda (g2 va b2) turadi. Moslashuvchan va xavfsiz debyut.",
    ideas: [
      "Markazni figuralar bilan uzoqdan nazorat qilish.",
      "Ikki Fil (g2 va b2) uzun diagonallarda kuchli bo'ladi.",
      "c4 piyodasi bilan qoraning d5 piyodasiga bosim.",
      "Shoh tez rokirovka qilib xavfsiz joyga o'tadi."
    ],
    mistakes: [
      "Juda passiv o'ynab, markazni butunlay qoraga berib qo'yish.",
      "b3 yurmasdan Fil b2 ni rivojlantira olmaslik.",
      "Rejasiz yurishlar qilish: har bir yurish markazga ta'sir qilsin."
    ],
    moves: [
      { san: "Nf3", c: "Ot e5 va d4 kataklarini nazorat qiladi. Moslashuvchan boshlanish." },
      { san: "d5", c: "Qora markazni piyoda bilan egallaydi." },
      { san: "c4", c: "d5 piyodasiga yon tomondan hujum. Bu Reti debyutining asosiy g'oyasi." },
      { san: "e6", c: "Qora d5 piyodasini mustahkam himoya qiladi." },
      { san: "g3", c: "Fil g2 uchun joy tayyorlaymiz." },
      { san: "Nf6", c: "Qora Otni rivojlantiradi va markazni nazorat qiladi." },
      { san: "Bg2", c: "Fil uzun diagonalda: u d5 va b7 ga qaraydi." },
      { san: "Be7", c: "Qora tinchgina rivojlanadi va rokirovkaga tayyorlanadi." },
      { san: "O-O", c: "Rokirovka! Shoh xavfsiz, endi rejani davom ettiramiz." },
      { san: "O-O", c: "Qora ham Shohini xavfsiz joyga olib qo'yadi." },
      { san: "b3", c: "Ikkinchi Fil uchun joy: Fil b2 ga chiqadi va c4 piyodasi ham himoyalangan." },
      { san: "c5", c: "Qora ferz qanotida joy oladi va d4 katagini nazorat qiladi." },
      { san: "Bb2", c: "Ikkinchi Fil ham uzun diagonalda. Endi ikki Fil markazga qarab turibdi." },
      { san: "Nc6", c: "Qora Otni rivojlantirib, d4 va e5 kataklarini nazorat qiladi." },
      { san: "e3", c: "Markazni mustahkamlaymiz va d4 katagini qo'shimcha nazorat qilamiz." },
      { san: "b6", c: "Qora ham Filini b7 ga chiqarishga tayyorlanadi." },
      { san: "Nc3", c: "Ikkinchi Ot ham rivojlanadi va d5 ga bosimni kuchaytiradi." },
      { san: "Bb7", c: "Qora Fili ham uzun diagonalga chiqdi. Endi o'rta o'yinda d4 yoki cxd5 rejalari bor." }
    ]
  },
  {
    id: "bishops-opening",
    name: "Fil debyuti",
    eng: "Bishop's Opening",
    eco: "C24",
    side: "w",
    level: 1,
    desc: "Fil debyutida oqlar ikkinchi yurishda Filni c4 ga chiqarib, darhol qoralarning zaif f7 nuqtasiga qaraydi. Ot f3 ni keyinga qoldirib, f4 kabi faol rejalarni ham saqlab qoladi. Oddiy, tushunarli va hujumkor debyut.",
    ideas: [
      "Fil c4 darhol f7 nuqtasiga qaraydi.",
      "d3 bilan e4 piyodasini mustahkam himoya qilish.",
      "Ot g5 bilan f7 ga qo'shimcha bosim o'tkazish imkoniyati.",
      "Figuralarni tez rivojlantirib, keyin rokirovka qilish."
    ],
    mistakes: [
      "Farzin bilan erta h5 yoki f3 ga chiqib, faqat tez mot qidirish.",
      "Qora d5 yurganda Fil c4 ni xavfsiz joyga olib ketmaslik.",
      "Hujum qilaman deb, rokirovkani juda kechiktirish."
    ],
    moves: [
      { san: "e4", c: "Piyoda markazni egallaydi va Fil hamda Farzinga yo'l ochadi." },
      { san: "e5", c: "Qora ham markazdan joy oladi." },
      { san: "Bc4", c: "Fil darhol faol diagonalga chiqib, f7 nuqtasiga qaraydi." },
      { san: "Nf6", c: "Qora Ot bilan e4 piyodasiga hujum qiladi." },
      { san: "d3", c: "e4 piyodasini himoya qilamiz va c1 Filiga yo'l ochamiz." },
      { san: "c6", c: "Qora d5 yurishga tayyorlanib, Filimizni quvmoqchi." },
      { san: "Nf3", c: "Ot rivojlanadi va e5 piyodasiga hujum qiladi." },
      { san: "d5", c: "Qora markazda zarba beradi va Fil c4 ga hujum qiladi." },
      { san: "Bb3", c: "Fil xavfsiz b3 ga o'tadi, lekin hali ham f7 ga qarab turibdi." },
      { san: "Bd6", c: "Qora e5 piyodasini Fil bilan himoya qiladi." },
      { san: "Nc3", c: "Ikkinchi Ot ham rivojlanadi va d5 ga bosim o'tkazadi." },
      { san: "dxe4", c: "Qora markazda piyodalarni almashadi." },
      { san: "Ng5", c: "Ot e4 piyodasiga hujum qiladi va f7 ga ham qaraydi. Faol yurish!" },
      { san: "O-O", c: "Qora Shohini xavfsiz joyga olib qo'yadi." },
      { san: "Ngxe4", c: "Piyodani qaytarib olamiz. Ikki Ot e4 ga borishi mumkin edi, shuning uchun g harfi yoziladi." },
      { san: "Nxe4", c: "Qora Otlarni almashadi." },
      { san: "Nxe4", c: "Qaytarib olamiz. Endi Otimiz markazda turibdi va Fil d6 ga hujum qilmoqda." },
      { san: "Bc7", c: "Qora Filini olib qochadi. Biz Farzin h5 yoki rokirovka bilan davom etamiz." }
    ]
  },
  {
    id: "danish-gambit",
    name: "Daniya gambiti",
    eng: "Danish Gambit",
    eco: "C21",
    side: "w",
    level: 2,
    desc: "Daniya gambitida oqlar ikkita piyodani qurbon qilib, tez rivojlanish va ikki Filning kuchli hujumini oladi. Boshlovchilar darajasida bu juda xavfli qurol: qora bitta xato qilsa, tezda mot bo'lishi mumkin. Asosiy javobni ham bilish kerak: unda o'yin teng endshpilga o'tadi.",
    ideas: [
      "Ikki piyoda evaziga ikki Fil (c4 va b2) qoraning Shohiga qaraydi.",
      "Tez rivojlanish: Otlar va Farzin tez o'yinga kiradi.",
      "f7 va g7 nuqtalari asosiy hujum nishonlari.",
      "Qora d5 bilan javob bersa, tinch endshpilni ham bilish kerak."
    ],
    mistakes: [
      "Qurbon qilgandan keyin sekin o'ynab, tashabbusni yo'qotish.",
      "Fil b2 ning g7 ga bosimini unutish.",
      "Qora d5 yurganda vahimaga tushish: rejaga amal qiling."
    ],
    moves: [
      { san: "e4", c: "Piyoda markazni egallaydi va figuralarga yo'l ochadi." },
      { san: "e5", c: "Qora ham markazdan joy oladi." },
      { san: "d4", c: "Darhol markazda zarba! Ochiq o'yin boshlanmoqda." },
      { san: "exd4", c: "Qora piyodani oladi." },
      { san: "c3", c: "Gambit! Piyodani qurbon qilib, tez rivojlanishni xohlaymiz." },
      { san: "dxc3", c: "Qora qurbonni qabul qiladi." },
      { san: "Bc4", c: "Yana bir piyoda qurbon qilamiz. Fil f7 ga qaraydi." },
      { san: "cxb2", c: "Qora ikkinchi piyodani ham oladi." },
      { san: "Bxb2", c: "Endi ikki Filimiz ikki uzun diagonalda: biri f7 ga, biri g7 ga qaraydi. Ikki piyoda evaziga katta faollik!" },
      { san: "d5", c: "Eng yaxshi himoya: qora bitta piyodani qaytarib, figuralarini ochadi." },
      { san: "Bxd5", c: "Piyodani olamiz va Fil markazda turadi." },
      { san: "Nf6", c: "Qora Ot bilan Filimizga hujum qiladi va rivojlanadi." },
      { san: "Bxf7+", c: "Fil f7 ni olib shoh beradi. Endi Farzinlar almashinadi." },
      { san: "Kxf7", c: "Qora Filni oladi." },
      { san: "Qxd8", c: "Farzinni olamiz! Qora Ruh d8 ni ololmaydi, chunki f8 dagi Fil yo'lni to'sgan." },
      { san: "Bb4+", c: "Qora oraliq shoh beradi va Farzinimizni qaytarib olishga tayyorlanadi." },
      { san: "Qd2", c: "Farzin shohdan to'sadi. Farzinlar almashinadi." },
      { san: "Bxd2+", c: "Qora Farzinni olib shoh beradi." },
      { san: "Nxd2", c: "Qaytarib olamiz. Teng endshpil: tez rivojlanishimiz va Fil b2 bizga yaxshi o'yin beradi." }
    ]
  },
  {
    id: "smith-morra",
    name: "Smit-Morra gambiti",
    eng: "Smith-Morra Gambit (vs Sicilian)",
    eco: "B21",
    side: "w",
    level: 2,
    desc: "Sitsiliya himoyasiga qarshi hujumkor gambit. Oqlar bitta piyodani qurbon qilib, ochiq c va d chiziqlar hamda tez rivojlanishni oladi. Qora himoyani bilmasa, tez yutqazadi. Boshlovchilar uchun Sitsiliyaga qarshi juda qulay qurol.",
    ideas: [
      "Bitta piyoda evaziga tez rivojlanish va ochiq chiziqlar.",
      "Ruhlar c va d chiziqlarga chiqib, d6 piyodasiga bosim o'tkazadi.",
      "Fil c4 f7 ga qaraydi, Ot d5 yoki b5 ga sakrashi mumkin.",
      "Farzin e2 va Ruh d1 bilan d-chiziqda kuchli bosim."
    ],
    mistakes: [
      "Piyodani qurbon qilib, keyin sekin o'ynash.",
      "Qora e5 dan keyin h3 yurishni unutib, Fil g4 bog'lashiga yo'l qo'yish.",
      "Farzinni Ruh d1 bilan bir chiziqda qoldirib, qora Ruh c8 dan ehtiyot bo'lmaslik."
    ],
    moves: [
      { san: "e4", c: "Piyoda markazni egallaydi." },
      { san: "c5", c: "Sitsiliya himoyasi: qora d4 katagini nazorat qiladi." },
      { san: "d4", c: "Markazni ochamiz." },
      { san: "cxd4", c: "Qora piyodani oladi." },
      { san: "c3", c: "Smit-Morra gambiti! Piyodani qurbon qilib, tez rivojlanishni xohlaymiz." },
      { san: "dxc3", c: "Qora gambitni qabul qiladi." },
      { san: "Nxc3", c: "Ot piyodani olib, darhol rivojlanadi. Endi rivojlanishda ancha oldindamiz." },
      { san: "Nc6", c: "Qora Otini rivojlantiradi." },
      { san: "Nf3", c: "Ikkinchi Ot ham rivojlanadi va Shoh rokirovkaga tayyor." },
      { san: "d6", c: "Qora e5 katagini nazorat qiladi va c8 Filiga yo'l ochadi." },
      { san: "Bc4", c: "Fil faol diagonalga chiqib, f7 ga qaraydi." },
      { san: "e6", c: "Qora Filimizning diagonalini yopadi." },
      { san: "O-O", c: "Rokirovka! Shoh xavfsiz, Ruh f1 o'yinga tayyor." },
      { san: "Nf6", c: "Qora ham rivojlanishni davom ettiradi." },
      { san: "Qe2", c: "Farzin e2 ga chiqib, Ruhga d1 katagini bo'shatadi." },
      { san: "Be7", c: "Qora rokirovkaga tayyorlanadi." },
      { san: "Rd1", c: "Ruh d-chiziqda: d6 piyodasiga bosim. Endi e5 yoki Ot b5 rejalari bor." },
      { san: "e5", c: "Qora d-chiziqni yopadi va markazda joy oladi." },
      { san: "h3", c: "Muhim kichik yurish: qora Fil g4 bilan Otimizni bog'lay olmaydi." },
      { san: "O-O", c: "Qora ham rokirovka qiladi. Endi Fil e3 va Ruhlar c va d chiziqlarida." }
    ]
  },
  {
    id: "kia",
    name: "Qirollik hind hujumi",
    eng: "King's Indian Attack (vs French)",
    eco: "C00",
    side: "w",
    level: 1,
    desc: "Qirollik hind hujumi bitta tizim: d3, Ot d2, Ot f3, g3, Fil g2 va rokirovka. Qora nima qilsa ham, deyarli bir xil joylashuvni qurasiz. Keyin e5 piyodasi bilan Shoh qanotida hujum boshlaysiz. Ko'p nazariya kerak emas.",
    ideas: [
      "Bitta joylashuv: d3, Nd2, Ngf3, g3, Bg2, O-O, Re1.",
      "e5 piyodasi qoraning Shoh qanotida joyni egallaydi.",
      "Ot d2-f1-h2-g4 yoki f1-e3 marshruti bilan hujumga keladi.",
      "h4, Fil f4 va Ot g5 bilan Shohga hujum."
    ],
    mistakes: [
      "e5 dan keyin uni himoya qilishni unutish.",
      "Qora ferz qanotida hujum qilganda, o'z hujumini kechiktirish.",
      "Rejasiz kutib turish: KIA da tashabbus muhim."
    ],
    moves: [
      { san: "e4", c: "Piyoda markazni egallaydi." },
      { san: "e6", c: "Fransuz himoyasi: qora d5 yurishga tayyorlanadi." },
      { san: "d3", c: "Qirollik hind hujumi: e4 ni mustahkamlaymiz va d5 dan keyin markaz yopiq qoladi." },
      { san: "d5", c: "Qora markazda joy oladi." },
      { san: "Nd2", c: "Ot e4 piyodasini qo'shimcha himoya qiladi." },
      { san: "Nf6", c: "Qora Otini rivojlantiradi." },
      { san: "Ngf3", c: "Ikkinchi Ot ham rivojlanadi. Ikki Ot f3 ga borishi mumkin bo'lgani uchun g harfi yoziladi." },
      { san: "c5", c: "Qora ferz qanotida joy oladi." },
      { san: "g3", c: "Fil g2 uchun joy tayyorlaymiz." },
      { san: "Nc6", c: "Qora Otini rivojlantiradi va d4 ni nazorat qiladi." },
      { san: "Bg2", c: "Fil uzun diagonalga chiqadi va e4 ni himoya qiladi." },
      { san: "Be7", c: "Qora rokirovkaga tayyorlanadi." },
      { san: "O-O", c: "Rokirovka! Shoh xavfsiz." },
      { san: "O-O", c: "Qora ham rokirovka qiladi." },
      { san: "Re1", c: "Ruh e-chiziqqa chiqib, e5 yurishiga tayyorgarlik ko'radi." },
      { san: "b5", c: "Qora ferz qanotida hujum boshlaydi." },
      { san: "e5", c: "Asosiy g'oya: piyoda e5 Otni quvadi va Shoh qanotida joy egallaydi." },
      { san: "Nd7", c: "Qora Ot d7 ga chekinadi." },
      { san: "Nf1", c: "Ot f1 orqali h2-g4 yoki e3 ga yo'l oladi va Shohga hujumga qo'shiladi." },
      { san: "a5", c: "Qora ferz qanotida hujumni davom ettiradi. Biz h4 va Fil f4 bilan Shoh qanotida o'ynaymiz." }
    ]
  },

  // ===================== QORALAR UCHUN (side: 'b') =====================
  {
    id: "dragon",
    name: "Sitsiliya himoyasi: Ajdaho varianti",
    eng: "Sicilian Defence, Dragon (Yugoslav Attack)",
    eco: "B77",
    side: "b",
    level: 3,
    desc: "Ajdaho variantida qora Filni g7 ga qo'yadi: Fil uzun diagonalda xuddi ajdahoning olovidek kuchli bo'ladi. Oqlar ko'pincha teskari rokirovka qilib, Shohga hujum qiladi. Ikkala tomon ham hujum qiladigan o'tkir debyut.",
    ideas: [
      "Fil g7 uzun diagonal orqali b2 va oqlarning Shohiga qaraydi.",
      "Ruh c8 va ochiq c-chiziq orqali qarshi hujum.",
      "Ot e5-c4 marshruti va Ruh c8xc3 almashuv qurboni.",
      "Tezkorlik muhim: oqlardan oldin hujum qilish kerak."
    ],
    mistakes: [
      "Juda sekin o'ynab, oqlarga h4-h5 hujumini bemalol o'tkazishga yo'l qo'yish.",
      "Fil g7 ni hech narsa evaziga almashtirib yuborish.",
      "Qarshi hujumni unutib, faqat himoya qilish."
    ],
    moves: [
      { san: "e4", c: "Oq markazni egallaydi." },
      { san: "c5", c: "Sitsiliya himoyasi: d4 katagini nazorat qilamiz va jang boshlaymiz." },
      { san: "Nf3", c: "Oq Otni rivojlantiradi va d4 ga tayyorlanadi." },
      { san: "d6", c: "e5 katagini nazorat qilamiz va c8 Filiga yo'l ochamiz." },
      { san: "d4", c: "Oq markazni ochadi." },
      { san: "cxd4", c: "Piyodani olamiz: c-chiziq bizga ochiladi." },
      { san: "Nxd4", c: "Oq Ot bilan qaytarib oladi." },
      { san: "Nf6", c: "Ot e4 piyodasiga hujum qiladi. Oq uni himoya qilishi kerak." },
      { san: "Nc3", c: "Oq e4 ni Ot bilan himoya qiladi." },
      { san: "g6", c: "Ajdaho! Fil g7 ga chiqishi uchun joy tayyorlaymiz." },
      { san: "Be3", c: "Oq Yugoslav hujumiga tayyorlanadi: Farzin d2, uzun rokirovka." },
      { san: "Bg7", c: "Fil uzun diagonalda: u d4 va b2 gacha qaraydi." },
      { san: "f3", c: "Oq e4 ni mustahkamlaydi va Ot g4 ni to'sadi. Keyin g4-h4 hujumi bo'ladi." },
      { san: "O-O", c: "Shohni xavfsiz joyga olib qo'yamiz." },
      { san: "Qd2", c: "Oq Farzin va Fil bilan Fil h6 almashuviga tayyorlanadi." },
      { san: "Nc6", c: "Ikkinchi Ot rivojlanadi va d4 dagi Otga bosim o'tkazadi." },
      { san: "Bc4", c: "Oq Filni faol diagonalga qo'yadi, d5 va f7 ni nazorat qiladi." },
      { san: "Bd7", c: "Fil rivojlanadi va Ruhga c8 ni bo'shatadi." },
      { san: "O-O-O", c: "Oq uzun rokirovka qiladi. Endi ikkala tomon ham bir-birining Shohiga hujum qiladi!" },
      { san: "Rc8", c: "Ruh ochiq c-chiziqda: Fil c4 ga va oqlarning Shohiga qarshi hujum boshlanadi." }
    ]
  },
  {
    id: "grunfeld",
    name: "Gryunfeld himoyasi",
    eng: "Grunfeld Defence, Exchange Variation",
    eco: "D87",
    side: "b",
    level: 3,
    desc: "Gryunfeld himoyasida qora oqlarga katta markaz qurishga ruxsat beradi, keyin esa unga Fil g7, c5 piyodasi va Ot c6 bilan hujum qiladi. Bu zamonaviy va dinamik debyut: markazni egallash emas, balki uni buzish g'oyasi.",
    ideas: [
      "Fil g7 uzun diagonal orqali d4 piyodasiga bosim o'tkazadi.",
      "c5 va Ot c6 bilan markazga qo'shimcha hujum.",
      "Fil g4 bilan d4 ni himoya qiladigan Otni bog'lash.",
      "Markaz buzilsa, oqlarning piyodalari zaif bo'lib qoladi."
    ],
    mistakes: [
      "Markazga hujum qilishni unutib, oqlarga bemalol d5 yurishga yo'l qo'yish.",
      "Fil g7 ni almashtirib yuborish.",
      "c5 yurishini kechiktirish: Gryunfeldda tezlik muhim."
    ],
    moves: [
      { san: "d4", c: "Oq markazni egallaydi." },
      { san: "Nf6", c: "Ot e4 katagini nazorat qiladi va rivojlanadi." },
      { san: "c4", c: "Oq markazda joy oladi." },
      { san: "g6", c: "Fil g7 ga tayyorgarlik." },
      { san: "Nc3", c: "Oq e4 yurishiga tayyorlanadi." },
      { san: "d5", c: "Gryunfeld! Markazda zarba beramiz." },
      { san: "cxd5", c: "Oq almashuv variantini tanlaydi." },
      { san: "Nxd5", c: "Ot bilan qaytarib olamiz." },
      { san: "e4", c: "Oq Otimizni quvadi va katta markaz quradi." },
      { san: "Nxc3", c: "Otlarni almashamiz." },
      { san: "bxc3", c: "Oq qaytarib oladi. Uning markazi katta, lekin endi unga hujum qilamiz." },
      { san: "Bg7", c: "Fil uzun diagonalda: c3 va d4 ga qaraydi." },
      { san: "Bc4", c: "Oq Filni faol joyga qo'yadi, f7 ga qaraydi." },
      { san: "c5", c: "Asosiy g'oya: d4 markaziga ikkinchi hujum!" },
      { san: "Ne2", c: "Oq d4 ni Ot bilan himoya qiladi (Ot f3 da bog'lanib qolishi mumkin edi)." },
      { san: "Nc6", c: "Uchinchi figura ham d4 ga hujum qiladi." },
      { san: "Be3", c: "Oq d4 ni Fil bilan ham himoya qiladi." },
      { san: "O-O", c: "Shohni xavfsiz joyga olib qo'yamiz." },
      { san: "O-O", c: "Oq ham rokirovka qiladi." },
      { san: "Bg4", c: "Fil e2 dagi Otga hujum qiladi: u d4 ning himoyachisi. Bosim davom etadi!" }
    ]
  },
  {
    id: "dutch",
    name: "Golland himoyasi: Leningrad varianti",
    eng: "Dutch Defence, Leningrad Variation",
    eco: "A87",
    side: "b",
    level: 2,
    desc: "Golland himoyasida qora 1...f5 bilan e4 katagini nazorat qiladi va Shoh qanotida hujumga tayyorlanadi. Leningrad variantida Fil g7 ga chiqadi. Bu urushqoq debyut: qora tinch o'yinni emas, balki jangni xohlaydi.",
    ideas: [
      "f5 piyodasi e4 katagini nazorat qiladi.",
      "Fil g7 uzun diagonalda kuchli.",
      "e5 yurishi bilan markazda o'yin ochish.",
      "Farzin e8-f7 yoki h5 orqali Shoh qanotida hujum."
    ],
    mistakes: [
      "Shoh oldidagi diagonal (e8-h5) zaifligini unutish.",
      "e5 yurishini tayyorlamasdan yurish.",
      "Shohni rokirovka qilmasdan markazda qoldirish."
    ],
    moves: [
      { san: "d4", c: "Oq markazni egallaydi." },
      { san: "f5", c: "Golland himoyasi: e4 katagini nazorat qilamiz." },
      { san: "g3", c: "Oq Filni g2 ga chiqarmoqchi." },
      { san: "Nf6", c: "Ot rivojlanadi va e4 ni yana nazorat qiladi." },
      { san: "Bg2", c: "Oq Fili uzun diagonalda." },
      { san: "g6", c: "Leningrad varianti: Fil g7 ga chiqadi." },
      { san: "Nf3", c: "Oq Otini rivojlantiradi." },
      { san: "Bg7", c: "Fil uzun diagonalda, Shohni himoya qiladi va markazga qaraydi." },
      { san: "O-O", c: "Oq rokirovka qiladi." },
      { san: "O-O", c: "Biz ham Shohni xavfsiz joyga olib qo'yamiz." },
      { san: "c4", c: "Oq ferz qanotida joy oladi." },
      { san: "d6", c: "e5 yurishiga tayyorgarlik ko'ramiz." },
      { san: "Nc3", c: "Oq Otini rivojlantiradi va e4 ni nazorat qiladi." },
      { san: "Qe8", c: "Farzin e5 ni qo'llab-quvvatlaydi va keyin f7 yoki h5 ga o'tishi mumkin." },
      { san: "d5", c: "Oq e5 ni to'xtatmoqchi va markazda joy egallaydi." },
      { san: "Na6", c: "Ot c5 ga yo'l oladi: u yerdan markazga yaxshi qaraydi." }
    ]
  },
  {
    id: "alekhine",
    name: "Alyoxin himoyasi",
    eng: "Alekhine Defence, Modern Variation",
    eco: "B05",
    side: "b",
    level: 2,
    desc: "Jahon chempioni Aleksandr Alyoxin nomidagi debyut. Qora Ot bilan oqlarning piyodalarini oldinga chaqiradi, keyin esa o'sha katta markazga hujum qiladi. Bu provokatsion, lekin juda ishonchli debyut.",
    ideas: [
      "Oqlar piyodalarini oldinga chaqirish, keyin ularga hujum qilish.",
      "Fil g4 bilan d4 ni himoya qiladigan Ot f3 ni bog'lash.",
      "d6 va d5 yurishlari bilan e5 piyodasini zaiflashtirish.",
      "Ot b6 c4 piyodasiga va d5 katagiga bosim o'tkazadi."
    ],
    mistakes: [
      "Otni juda ko'p yurib, boshqa figuralarni rivojlantirmaslik.",
      "Oqlarning e5-e6 kabi hujumiga e'tibor bermaslik.",
      "Fil h5 ni g4 dan keyin xavfsiz joyga olib ketmaslik."
    ],
    moves: [
      { san: "e4", c: "Oq markazni egallaydi." },
      { san: "Nf6", c: "Alyoxin himoyasi: e4 piyodasiga darhol hujum qilamiz." },
      { san: "e5", c: "Oq piyoda bilan Otimizni quvadi." },
      { san: "Nd5", c: "Ot markazga, d5 ga o'tadi." },
      { san: "d4", c: "Oq katta markaz quradi." },
      { san: "d6", c: "e5 piyodasiga darhol hujum qilamiz." },
      { san: "Nf3", c: "Oq e5 ni Ot bilan himoya qiladi. Bu zamonaviy variant." },
      { san: "Bg4", c: "Fil Ot f3 ni bog'laydi: u e5 va d4 ning himoyachisi." },
      { san: "Be2", c: "Oq bog'lanishni yechadi va rokirovkaga tayyorlanadi." },
      { san: "e6", c: "Mustahkam joylashuv: f8 Filiga yo'l ochamiz." },
      { san: "O-O", c: "Oq rokirovka qiladi." },
      { san: "Be7", c: "Fil rivojlanadi, rokirovkaga tayyorgarlik." },
      { san: "c4", c: "Oq Otimizni yana quvadi." },
      { san: "Nb6", c: "Ot b6 ga chekinadi va c4 piyodasiga qaraydi." },
      { san: "h3", c: "Oq Filimizga hujum qiladi." },
      { san: "Bh5", c: "Fil bog'lanishni saqlab qoladi." },
      { san: "Nc3", c: "Oq Otini rivojlantiradi." },
      { san: "O-O", c: "Shohni xavfsiz joyga olib qo'yamiz." },
      { san: "Be3", c: "Oq d4 ni Fil bilan himoya qiladi." },
      { san: "d5", c: "c4 piyodasiga hujum qilamiz va oqlarni qaror qabul qilishga majbur qilamiz." }
    ]
  },
  {
    id: "pirc",
    name: "Pirts himoyasi",
    eng: "Pirc Defence, Classical Variation",
    eco: "B08",
    side: "b",
    level: 2,
    desc: "Pirts himoyasida qora oqlarga markazni beradi, Filni g7 ga qo'yadi va keyin e5 yoki c5 bilan markazga zarba beradi. Moslashuvchan va qarshi hujumga boy debyut.",
    ideas: [
      "Fil g7 uzun diagonalda d4 ga bosim o'tkazadi.",
      "Fil g4 bilan Ot f3 ni bog'lash.",
      "e5 yurishi bilan markazda o'z ulushini olish.",
      "Markaz yopilganda Ot e7 va f5 bilan Shoh qanotida o'yin."
    ],
    mistakes: [
      "Markazga hujum qilmasdan juda passiv o'ynash.",
      "Oqlarning e5 bilan Otni quvishiga tayyor bo'lmaslik.",
      "Rokirovkani kechiktirish."
    ],
    moves: [
      { san: "e4", c: "Oq markazni egallaydi." },
      { san: "d6", c: "Pirts himoyasi: e5 katagini nazorat qilamiz." },
      { san: "d4", c: "Oq katta markaz quradi." },
      { san: "Nf6", c: "Ot e4 piyodasiga hujum qiladi." },
      { san: "Nc3", c: "Oq e4 ni himoya qiladi." },
      { san: "g6", c: "Fil g7 uchun joy tayyorlaymiz." },
      { san: "Nf3", c: "Oq klassik variantni tanlaydi: tinch rivojlanish." },
      { san: "Bg7", c: "Fil uzun diagonalda d4 ga qaraydi." },
      { san: "Be2", c: "Oq rokirovkaga tayyorlanadi." },
      { san: "O-O", c: "Shohni xavfsiz joyga olib qo'yamiz." },
      { san: "O-O", c: "Oq ham rokirovka qiladi." },
      { san: "Bg4", c: "Fil Ot f3 ni bog'laydi: u d4 ning himoyachisi." },
      { san: "Be3", c: "Oq d4 ni Fil bilan himoya qiladi." },
      { san: "Nc6", c: "Ikkinchi Ot d4 ga hujum qiladi va e5 ga tayyorlanadi." },
      { san: "Qd2", c: "Oq Farzin bilan Fil h6 almashuviga tayyorlanadi." },
      { san: "e5", c: "Markazga zarba! Endi markazda bizning ham ulushimiz bor." },
      { san: "d5", c: "Oq piyoda bilan Otimizni quvadi va markazni yopadi." },
      { san: "Ne7", c: "Ot e7 ga o'tadi: keyin f5 bilan Shoh qanotida o'yin boshlaymiz." },
      { san: "Rad1", c: "Oq Ruhni d-chiziqqa qo'yadi. Biz Bd7 va f5 bilan rejani davom ettiramiz." }
    ]
  },
  {
    id: "queens-indian",
    name: "Ferz hind himoyasi",
    eng: "Queen's Indian Defence",
    eco: "E15",
    side: "b",
    level: 2,
    desc: "Ferz hind himoyasida qora b6 va Fil b7 yoki a6 bilan e4 va c4 kataklarini nazorat qiladi. Juda mustahkam va ishonchli debyut: qora oqlarga katta markaz bermaydi va figuralarni xotirjam rivojlantiradi.",
    ideas: [
      "Fil a6 yoki b7 dan markaz va c4 piyodasiga bosim.",
      "Fil b4+ bilan oqlarning Filini noqulay d2 ga chaqirish.",
      "c6 va d5 bilan mustahkam markaz qurish.",
      "Figuralarni almashtirib, xotirjam teng o'yin olish."
    ],
    mistakes: [
      "c4 piyodasiga bosimni unutib, Filni passiv qoldirish.",
      "Ot e5 dan keyin d7 va c6 kataklarini e'tiborsiz qoldirish.",
      "Rokirovkani kechiktirish."
    ],
    moves: [
      { san: "d4", c: "Oq markazni egallaydi." },
      { san: "Nf6", c: "Ot e4 katagini nazorat qiladi." },
      { san: "c4", c: "Oq markazda joy oladi." },
      { san: "e6", c: "f8 Filiga yo'l ochamiz." },
      { san: "Nf3", c: "Oq Otini rivojlantiradi va Fil b4 shohini oldindan to'xtatadi." },
      { san: "b6", c: "Ferz hind himoyasi: Fil b7 yoki a6 ga chiqadi." },
      { san: "g3", c: "Oq Filni g2 ga chiqarmoqchi." },
      { san: "Ba6", c: "Fil c4 piyodasiga hujum qiladi. Oq uni himoya qilishi kerak." },
      { san: "b3", c: "Oq c4 ni piyoda bilan himoya qiladi." },
      { san: "Bb4+", c: "Shoh beramiz: oqlarning Filini d2 ga chaqiramiz." },
      { san: "Bd2", c: "Oq Fil bilan shohdan to'sadi." },
      { san: "Be7", c: "Fil qaytib keladi: Fil d2 endi noqulay joyda." },
      { san: "Bg2", c: "Oq Fili uzun diagonalda." },
      { san: "c6", c: "Fil g2 ning diagonalini to'samiz va d5 ga tayyorlanamiz." },
      { san: "Bc3", c: "Oq Filni yaxshiroq diagonalga o'tkazadi." },
      { san: "d5", c: "Markazni mustahkamlaymiz." },
      { san: "Ne5", c: "Oq Ot bilan markazga sakraydi." },
      { san: "Nfd7", c: "Ot e5 ni almashtirishni taklif qilamiz. Ikki Ot d7 ga borishi mumkin, shuning uchun f harfi yoziladi." },
      { san: "Nxd7", c: "Oq Otlarni almashadi." },
      { san: "Nxd7", c: "Qaytarib olamiz. Keyin rokirovka va teng, mustahkam o'yin." }
    ]
  }
);
