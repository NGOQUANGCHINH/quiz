const fs = require("fs");
const path = require("path");

// 100 verbs with accurate IPA pronunciations (British & American standard)
const ipaData = [
  {
    "stt": 1,
    "v1": "be",
    "v2": "was/were",
    "v3": "been",
    "ipa1": "/biː/",
    "ipa2": "/wɒz/ - /wɜːr/",
    "ipa3": "/biːn/",
    "note": "V1, V2, V3 đều khác nhau"
  },
  {
    "stt": 2,
    "v1": "become",
    "v2": "became",
    "v3": "become",
    "ipa1": "/bɪˈkʌm/",
    "ipa2": "/bɪˈkeɪm/",
    "ipa3": "/bɪˈkʌm/",
    "note": "V1 = V3 khác V2"
  },
  {
    "stt": 3,
    "v1": "begin",
    "v2": "began",
    "v3": "begun",
    "ipa1": "/bɪˈɡɪn/",
    "ipa2": "/bɪˈɡæn/",
    "ipa3": "/bɪˈɡʌn/",
    "note": "Cả 3 dạng nguyên âm i-a-u khác nhau"
  },
  {
    "stt": 4,
    "v1": "bite",
    "v2": "bit",
    "v3": "bitten",
    "ipa1": "/baɪt/",
    "ipa2": "/bɪt/",
    "ipa3": "/ˈbɪtn/",
    "note": "Cả 3 dạng khác nhau"
  },
  {
    "stt": 5,
    "v1": "bleed",
    "v2": "bled",
    "v3": "bled",
    "ipa1": "/bliːd/",
    "ipa2": "/bled/",
    "ipa3": "/bled/",
    "note": "V2 = V3"
  },
  {
    "stt": 6,
    "v1": "blow",
    "v2": "blew",
    "v3": "blown",
    "ipa1": "/bloʊ/",
    "ipa2": "/bluː/",
    "ipa3": "/bloʊn/",
    "note": "Cả 3 dạng khác nhau"
  },
  {
    "stt": 7,
    "v1": "break",
    "v2": "broke",
    "v3": "broken",
    "ipa1": "/breɪk/",
    "ipa2": "/broʊk/",
    "ipa3": "/ˈbroʊkən/",
    "note": "Cả 3 dạng khác nhau"
  },
  {
    "stt": 8,
    "v1": "bring",
    "v2": "brought",
    "v3": "brought",
    "ipa1": "/brɪŋ/",
    "ipa2": "/brɔːt/",
    "ipa3": "/brɔːt/",
    "note": "V2 = V3"
  },
  {
    "stt": 9,
    "v1": "build",
    "v2": "built",
    "v3": "built",
    "ipa1": "/bɪld/",
    "ipa2": "/bɪlt/",
    "ipa3": "/bɪlt/",
    "note": "V2 = V3"
  },
  {
    "stt": 10,
    "v1": "burn",
    "v2": "burnt",
    "v3": "burnt",
    "ipa1": "/bɜːrn/",
    "ipa2": "/bɜːrnt/",
    "ipa3": "/bɜːrnt/",
    "note": "V2 = V3 (hoặc burned /bɜːrnd/)"
  },
  {
    "stt": 11,
    "v1": "buy",
    "v2": "bought",
    "v3": "bought",
    "ipa1": "/baɪ/",
    "ipa2": "/bɔːt/",
    "ipa3": "/bɔːt/",
    "note": "V2 = V3"
  },
  {
    "stt": 12,
    "v1": "can",
    "v2": "could",
    "v3": "could / (been able to)",
    "ipa1": "/kæn/",
    "ipa2": "/kʊd/",
    "ipa3": "/kʊd/ – /bɪn ˈeɪbl tuː/",
    "note": "Động từ khuyết thiếu (thể hoàn thành dùng been able to)"
  },
  {
    "stt": 13,
    "v1": "catch",
    "v2": "caught",
    "v3": "caught",
    "ipa1": "/kætʃ/",
    "ipa2": "/kɔːt/",
    "ipa3": "/kɔːt/",
    "note": "V2 = V3"
  },
  {
    "stt": 14,
    "v1": "choose",
    "v2": "chose",
    "v3": "chosen",
    "ipa1": "/tʃuːz/",
    "ipa2": "/tʃoʊz/",
    "ipa3": "/ˈtʃoʊzn/",
    "note": "Cả 3 dạng khác nhau"
  },
  {
    "stt": 15,
    "v1": "come",
    "v2": "came",
    "v3": "come",
    "ipa1": "/kʌm/",
    "ipa2": "/keɪm/",
    "ipa3": "/kʌm/",
    "note": "V1 = V3 khác V2"
  },
  {
    "stt": 16,
    "v1": "cost",
    "v2": "cost",
    "v3": "cost",
    "ipa1": "/kɒst/",
    "ipa2": "/kɒst/",
    "ipa3": "/kɒst/",
    "note": "Cả 3 dạng đọc và viết giống nhau"
  },
  {
    "stt": 17,
    "v1": "cut",
    "v2": "cut",
    "v3": "cut",
    "ipa1": "/kʌt/",
    "ipa2": "/kʌt/",
    "ipa3": "/kʌt/",
    "note": "Cả 3 dạng đọc và viết giống nhau"
  },
  {
    "stt": 18,
    "v1": "deal",
    "v2": "dealt",
    "v3": "dealt",
    "ipa1": "/diːl/",
    "ipa2": "/delt/",
    "ipa3": "/delt/",
    "note": "V2 = V3"
  },
  {
    "stt": 19,
    "v1": "do",
    "v2": "did",
    "v3": "done",
    "ipa1": "/duː/",
    "ipa2": "/dɪd/",
    "ipa3": "/dʌn/",
    "note": "Cả 3 dạng khác nhau"
  },
  {
    "stt": 20,
    "v1": "draw",
    "v2": "drew",
    "v3": "drawn",
    "ipa1": "/drɔː/",
    "ipa2": "/druː/",
    "ipa3": "/drɔːn/",
    "note": "Cả 3 dạng khác nhau"
  },
  {
    "stt": 21,
    "v1": "drink",
    "v2": "drank",
    "v3": "drunk",
    "ipa1": "/drɪŋk/",
    "ipa2": "/dræŋk/",
    "ipa3": "/drʌŋk/",
    "note": "Cả 3 dạng nguyên âm i-a-u khác nhau"
  },
  {
    "stt": 22,
    "v1": "drive",
    "v2": "drove",
    "v3": "driven",
    "ipa1": "/draɪv/",
    "ipa2": "/droʊv/",
    "ipa3": "/ˈdrɪvn/",
    "note": "Cả 3 dạng khác nhau"
  },
  {
    "stt": 23,
    "v1": "eat",
    "v2": "ate",
    "v3": "eaten",
    "ipa1": "/iːt/",
    "ipa2": "/eɪt/",
    "ipa3": "/ˈiːtn/",
    "note": "Cả 3 dạng khác nhau"
  },
  {
    "stt": 24,
    "v1": "fall",
    "v2": "fell",
    "v3": "fallen",
    "ipa1": "/fɔːl/",
    "ipa2": "/fel/",
    "ipa3": "/ˈfɔːlən/",
    "note": "Cả 3 dạng khác nhau"
  },
  {
    "stt": 25,
    "v1": "feed",
    "v2": "fed",
    "v3": "fed",
    "ipa1": "/fiːd/",
    "ipa2": "/fed/",
    "ipa3": "/fed/",
    "note": "V2 = V3"
  },
  {
    "stt": 26,
    "v1": "feel",
    "v2": "felt",
    "v3": "felt",
    "ipa1": "/fiːl/",
    "ipa2": "/felt/",
    "ipa3": "/felt/",
    "note": "V2 = V3"
  },
  {
    "stt": 27,
    "v1": "fight",
    "v2": "fought",
    "v3": "fought",
    "ipa1": "/faɪt/",
    "ipa2": "/fɔːt/",
    "ipa3": "/fɔːt/",
    "note": "V2 = V3"
  },
  {
    "stt": 28,
    "v1": "find",
    "v2": "found",
    "v3": "found",
    "ipa1": "/faɪnd/",
    "ipa2": "/faʊnd/",
    "ipa3": "/faʊnd/",
    "note": "V2 = V3"
  },
  {
    "stt": 29,
    "v1": "fly",
    "v2": "flew",
    "v3": "flown",
    "ipa1": "/flaɪ/",
    "ipa2": "/fluː/",
    "ipa3": "/floʊn/",
    "note": "Cả 3 dạng khác nhau"
  },
  {
    "stt": 30,
    "v1": "forbid",
    "v2": "forbade",
    "v3": "forbidden",
    "ipa1": "/fərˈbɪd/",
    "ipa2": "/fərˈbæd/",
    "ipa3": "/fərˈbɪdn/",
    "note": "Cả 3 dạng khác nhau"
  },
  {
    "stt": 31,
    "v1": "forget",
    "v2": "forgot",
    "v3": "forgotten",
    "ipa1": "/fərˈɡet/",
    "ipa2": "/fərˈɡɒt/",
    "ipa3": "/fərˈɡɒtn/",
    "note": "Cả 3 dạng khác nhau"
  },
  {
    "stt": 32,
    "v1": "freeze",
    "v2": "froze",
    "v3": "frozen",
    "ipa1": "/friːz/",
    "ipa2": "/froʊz/",
    "ipa3": "/ˈfroʊzn/",
    "note": "Cả 3 dạng khác nhau"
  },
  {
    "stt": 33,
    "v1": "get",
    "v2": "got",
    "v3": "got/gotten",
    "ipa1": "/ɡet/",
    "ipa2": "/ɡɒt/",
    "ipa3": "/ɡɒt/ - /ˈɡɒtn/",
    "note": "V2 = V3 (UK) hoặc gotten (US)"
  },
  {
    "stt": 34,
    "v1": "give",
    "v2": "gave",
    "v3": "given",
    "ipa1": "/ɡɪv/",
    "ipa2": "/ɡeɪv/",
    "ipa3": "/ˈɡɪvn/",
    "note": "Cả 3 dạng khác nhau"
  },
  {
    "stt": 35,
    "v1": "go",
    "v2": "went",
    "v3": "gone",
    "ipa1": "/ɡoʊ/",
    "ipa2": "/went/",
    "ipa3": "/ɡɒn/",
    "note": "Cả 3 dạng khác nhau hoàn toàn"
  },
  {
    "stt": 36,
    "v1": "grow",
    "v2": "grew",
    "v3": "grown",
    "ipa1": "/ɡroʊ/",
    "ipa2": "/ɡruː/",
    "ipa3": "/ɡroʊn/",
    "note": "Cả 3 dạng khác nhau"
  },
  {
    "stt": 37,
    "v1": "have",
    "v2": "had",
    "v3": "had",
    "ipa1": "/hæv/",
    "ipa2": "/hæd/",
    "ipa3": "/hæd/",
    "note": "V2 = V3"
  },
  {
    "stt": 38,
    "v1": "hear",
    "v2": "heard",
    "v3": "heard",
    "ipa1": "/hɪər/",
    "ipa2": "/hɜːrd/",
    "ipa3": "/hɜːrd/",
    "note": "V2 = V3"
  },
  {
    "stt": 39,
    "v1": "hide",
    "v2": "hid",
    "v3": "hidden",
    "ipa1": "/haɪd/",
    "ipa2": "/hɪd/",
    "ipa3": "/ˈhɪdn/",
    "note": "Cả 3 dạng khác nhau"
  },
  {
    "stt": 40,
    "v1": "hit",
    "v2": "hit",
    "v3": "hit",
    "ipa1": "/hɪt/",
    "ipa2": "/hɪt/",
    "ipa3": "/hɪt/",
    "note": "Cả 3 dạng đọc và viết giống nhau"
  },
  {
    "stt": 41,
    "v1": "hold",
    "v2": "held",
    "v3": "held",
    "ipa1": "/hoʊld/",
    "ipa2": "/held/",
    "ipa3": "/held/",
    "note": "V2 = V3"
  },
  {
    "stt": 42,
    "v1": "hurt",
    "v2": "hurt",
    "v3": "hurt",
    "ipa1": "/hɜːrt/",
    "ipa2": "/hɜːrt/",
    "ipa3": "/hɜːrt/",
    "note": "Cả 3 dạng đọc và viết giống nhau"
  },
  {
    "stt": 43,
    "v1": "keep",
    "v2": "kept",
    "v3": "kept",
    "ipa1": "/kiːp/",
    "ipa2": "/kept/",
    "ipa3": "/kept/",
    "note": "V2 = V3"
  },
  {
    "stt": 44,
    "v1": "know",
    "v2": "knew",
    "v3": "known",
    "ipa1": "/noʊ/",
    "ipa2": "/njuː/",
    "ipa3": "/noʊn/",
    "note": "Cả 3 dạng khác nhau"
  },
  {
    "stt": 45,
    "v1": "lead",
    "v2": "led",
    "v3": "led",
    "ipa1": "/liːd/",
    "ipa2": "/led/",
    "ipa3": "/led/",
    "note": "V2 = V3"
  },
  {
    "stt": 46,
    "v1": "learn",
    "v2": "learned",
    "v3": "learned",
    "ipa1": "/lɜːrn/",
    "ipa2": "/lɜːrnd/",
    "ipa3": "/lɜːrnd/",
    "note": "V2 = V3 (hoặc learnt /lɜːrnt/)"
  },
  {
    "stt": 47,
    "v1": "leave",
    "v2": "left",
    "v3": "left",
    "ipa1": "/liːv/",
    "ipa2": "/left/",
    "ipa3": "/left/",
    "note": "V2 = V3"
  },
  {
    "stt": 48,
    "v1": "lend",
    "v2": "lent",
    "v3": "lent",
    "ipa1": "/lend/",
    "ipa2": "/lent/",
    "ipa3": "/lent/",
    "note": "V2 = V3"
  },
  {
    "stt": 49,
    "v1": "let",
    "v2": "let",
    "v3": "let",
    "ipa1": "/let/",
    "ipa2": "/let/",
    "ipa3": "/let/",
    "note": "Cả 3 dạng đọc và viết giống nhau"
  },
  {
    "stt": 50,
    "v1": "lie",
    "v2": "lay",
    "v3": "lain",
    "ipa1": "/laɪ/",
    "ipa2": "/leɪ/",
    "ipa3": "/leɪn/",
    "note": "Cả 3 dạng khác nhau"
  },
  {
    "stt": 51,
    "v1": "lose",
    "v2": "lost",
    "v3": "lost",
    "ipa1": "/luːz/",
    "ipa2": "/lɒst/",
    "ipa3": "/lɒst/",
    "note": "V2 = V3"
  },
  {
    "stt": 52,
    "v1": "make",
    "v2": "made",
    "v3": "made",
    "ipa1": "/meɪk/",
    "ipa2": "/meɪd/",
    "ipa3": "/meɪd/",
    "note": "V2 = V3"
  },
  {
    "stt": 53,
    "v1": "mean",
    "v2": "meant",
    "v3": "meant",
    "ipa1": "/miːn/",
    "ipa2": "/ment/",
    "ipa3": "/ment/",
    "note": "V2 = V3 (phát âm /ment/ khác /miːn/)"
  },
  {
    "stt": 54,
    "v1": "meet",
    "v2": "met",
    "v3": "met",
    "ipa1": "/miːt/",
    "ipa2": "/met/",
    "ipa3": "/met/",
    "note": "V2 = V3"
  },
  {
    "stt": 55,
    "v1": "pay",
    "v2": "paid",
    "v3": "paid",
    "ipa1": "/peɪ/",
    "ipa2": "/peɪd/",
    "ipa3": "/peɪd/",
    "note": "V2 = V3"
  },
  {
    "stt": 56,
    "v1": "put",
    "v2": "put",
    "v3": "put",
    "ipa1": "/pʊt/",
    "ipa2": "/pʊt/",
    "ipa3": "/pʊt/",
    "note": "Cả 3 dạng đọc và viết giống nhau"
  },
  {
    "stt": 57,
    "v1": "quit",
    "v2": "quit",
    "v3": "quit",
    "ipa1": "/kwɪt/",
    "ipa2": "/kwɪt/",
    "ipa3": "/kwɪt/",
    "note": "Cả 3 dạng đọc và viết giống nhau"
  },
  {
    "stt": 58,
    "v1": "read",
    "v2": "read",
    "v3": "read",
    "ipa1": "/riːd/",
    "ipa2": "/red/",
    "ipa3": "/red/",
    "note": "ĐẶC BIỆT: Viết giống nhau nhưng V2, V3 đọc là /red/ (khác V1 /riːd/)"
  },
  {
    "stt": 59,
    "v1": "ride",
    "v2": "rode",
    "v3": "ridden",
    "ipa1": "/raɪd/",
    "ipa2": "/roʊd/",
    "ipa3": "/ˈrɪdn/",
    "note": "Cả 3 dạng khác nhau"
  },
  {
    "stt": 60,
    "v1": "ring",
    "v2": "rang",
    "v3": "rung",
    "ipa1": "/rɪŋ/",
    "ipa2": "/ræŋ/",
    "ipa3": "/rʌŋ/",
    "note": "Cả 3 dạng nguyên âm i-a-u khác nhau"
  },
  {
    "stt": 61,
    "v1": "rise",
    "v2": "rose",
    "v3": "risen",
    "ipa1": "/raɪz/",
    "ipa2": "/roʊz/",
    "ipa3": "/ˈrɪzn/",
    "note": "Cả 3 dạng khác nhau"
  },
  {
    "stt": 62,
    "v1": "run",
    "v2": "ran",
    "v3": "run",
    "ipa1": "/rʌn/",
    "ipa2": "/ræn/",
    "ipa3": "/rʌn/",
    "note": "V1 = V3 khác V2"
  },
  {
    "stt": 63,
    "v1": "say",
    "v2": "said",
    "v3": "said",
    "ipa1": "/seɪ/",
    "ipa2": "/sed/",
    "ipa3": "/sed/",
    "note": "V2 = V3 (phát âm /sed/)"
  },
  {
    "stt": 64,
    "v1": "see",
    "v2": "saw",
    "v3": "seen",
    "ipa1": "/siː/",
    "ipa2": "/sɔː/",
    "ipa3": "/siːn/",
    "note": "Cả 3 dạng khác nhau"
  },
  {
    "stt": 65,
    "v1": "seek",
    "v2": "sought",
    "v3": "sought",
    "ipa1": "/siːk/",
    "ipa2": "/sɔːt/",
    "ipa3": "/sɔːt/",
    "note": "V2 = V3"
  },
  {
    "stt": 66,
    "v1": "sell",
    "v2": "sold",
    "v3": "sold",
    "ipa1": "/sel/",
    "ipa2": "/soʊld/",
    "ipa3": "/soʊld/",
    "note": "V2 = V3"
  },
  {
    "stt": 67,
    "v1": "send",
    "v2": "sent",
    "v3": "sent",
    "ipa1": "/send/",
    "ipa2": "/sent/",
    "ipa3": "/sent/",
    "note": "V2 = V3"
  },
  {
    "stt": 68,
    "v1": "set",
    "v2": "set",
    "v3": "set",
    "ipa1": "/set/",
    "ipa2": "/set/",
    "ipa3": "/set/",
    "note": "Cả 3 dạng đọc và viết giống nhau"
  },
  {
    "stt": 69,
    "v1": "shake",
    "v2": "shook",
    "v3": "shaken",
    "ipa1": "/ʃeɪk/",
    "ipa2": "/ʃʊk/",
    "ipa3": "/ˈʃeɪkən/",
    "note": "Cả 3 dạng khác nhau"
  },
  {
    "stt": 70,
    "v1": "shine",
    "v2": "shone",
    "v3": "shone",
    "ipa1": "/ʃaɪn/",
    "ipa2": "/ʃɒn/",
    "ipa3": "/ʃɒn/",
    "note": "V2 = V3"
  },
  {
    "stt": 71,
    "v1": "shoot",
    "v2": "shot",
    "v3": "shot",
    "ipa1": "/ʃuːt/",
    "ipa2": "/ʃɒt/",
    "ipa3": "/ʃɒt/",
    "note": "V2 = V3"
  },
  {
    "stt": 72,
    "v1": "show",
    "v2": "showed",
    "v3": "shown",
    "ipa1": "/ʃoʊ/",
    "ipa2": "/ʃoʊd/",
    "ipa3": "/ʃoʊn/",
    "note": "Cả 3 dạng khác nhau"
  },
  {
    "stt": 73,
    "v1": "shut",
    "v2": "shut",
    "v3": "shut",
    "ipa1": "/ʃʌt/",
    "ipa2": "/ʃʌt/",
    "ipa3": "/ʃʌt/",
    "note": "Cả 3 dạng đọc và viết giống nhau"
  },
  {
    "stt": 74,
    "v1": "sing",
    "v2": "sang",
    "v3": "sung",
    "ipa1": "/sɪŋ/",
    "ipa2": "/sæŋ/",
    "ipa3": "/sʌŋ/",
    "note": "Cả 3 dạng nguyên âm i-a-u khác nhau"
  },
  {
    "stt": 75,
    "v1": "sit",
    "v2": "sat",
    "v3": "sat",
    "ipa1": "/sɪt/",
    "ipa2": "/sæt/",
    "ipa3": "/sæt/",
    "note": "V2 = V3"
  },
  {
    "stt": 76,
    "v1": "sleep",
    "v2": "slept",
    "v3": "slept",
    "ipa1": "/sliːp/",
    "ipa2": "/slept/",
    "ipa3": "/slept/",
    "note": "V2 = V3"
  },
  {
    "stt": 77,
    "v1": "slide",
    "v2": "slid",
    "v3": "slid",
    "ipa1": "/slaɪd/",
    "ipa2": "/slɪd/",
    "ipa3": "/slɪd/",
    "note": "V2 = V3"
  },
  {
    "stt": 78,
    "v1": "smell",
    "v2": "smelt",
    "v3": "smelt",
    "ipa1": "/smel/",
    "ipa2": "/smelt/",
    "ipa3": "/smelt/",
    "note": "V2 = V3"
  },
  {
    "stt": 79,
    "v1": "speak",
    "v2": "spoke",
    "v3": "spoken",
    "ipa1": "/spiːk/",
    "ipa2": "/spoʊk/",
    "ipa3": "/ˈspoʊkən/",
    "note": "Cả 3 dạng khác nhau"
  },
  {
    "stt": 80,
    "v1": "spend",
    "v2": "spent",
    "v3": "spent",
    "ipa1": "/spend/",
    "ipa2": "/spent/",
    "ipa3": "/spent/",
    "note": "V2 = V3"
  },
  {
    "stt": 81,
    "v1": "split",
    "v2": "split",
    "v3": "split",
    "ipa1": "/splɪt/",
    "ipa2": "/splɪt/",
    "ipa3": "/splɪt/",
    "note": "Cả 3 dạng đọc và viết giống nhau"
  },
  {
    "stt": 82,
    "v1": "spoil",
    "v2": "spoilt",
    "v3": "spoilt",
    "ipa1": "/spɔɪl/",
    "ipa2": "/spɔɪlt/",
    "ipa3": "/spɔɪlt/",
    "note": "V2 = V3"
  },
  {
    "stt": 83,
    "v1": "stand",
    "v2": "stood",
    "v3": "stood",
    "ipa1": "/stænd/",
    "ipa2": "/stʊd/",
    "ipa3": "/stʊd/",
    "note": "V2 = V3"
  },
  {
    "stt": 84,
    "v1": "steal",
    "v2": "stole",
    "v3": "stolen",
    "ipa1": "/stiːl/",
    "ipa2": "/stoʊl/",
    "ipa3": "/ˈstoʊlən/",
    "note": "Cả 3 dạng khác nhau"
  },
  {
    "stt": 85,
    "v1": "sting",
    "v2": "stung",
    "v3": "stung",
    "ipa1": "/stɪŋ/",
    "ipa2": "/stʌŋ/",
    "ipa3": "/stʌŋ/",
    "note": "V2 = V3"
  },
  {
    "stt": 86,
    "v1": "strike",
    "v2": "struck",
    "v3": "struck",
    "ipa1": "/straɪk/",
    "ipa2": "/strʌk/",
    "ipa3": "/strʌk/",
    "note": "V2 = V3"
  },
  {
    "stt": 87,
    "v1": "swear",
    "v2": "swore",
    "v3": "sworn",
    "ipa1": "/sweər/",
    "ipa2": "/swɔːr/",
    "ipa3": "/swɔːrn/",
    "note": "Cả 3 dạng khác nhau"
  },
  {
    "stt": 88,
    "v1": "swim",
    "v2": "swam",
    "v3": "swum",
    "ipa1": "/swɪm/",
    "ipa2": "/swæm/",
    "ipa3": "/swʌm/",
    "note": "Cả 3 dạng nguyên âm i-a-u khác nhau"
  },
  {
    "stt": 89,
    "v1": "swing",
    "v2": "swung",
    "v3": "swung",
    "ipa1": "/swɪŋ/",
    "ipa2": "/swʌŋ/",
    "ipa3": "/swʌŋ/",
    "note": "V2 = V3"
  },
  {
    "stt": 90,
    "v1": "take",
    "v2": "took",
    "v3": "taken",
    "ipa1": "/teɪk/",
    "ipa2": "/tʊk/",
    "ipa3": "/ˈteɪkən/",
    "note": "Cả 3 dạng khác nhau"
  },
  {
    "stt": 91,
    "v1": "teach",
    "v2": "taught",
    "v3": "taught",
    "ipa1": "/tiːtʃ/",
    "ipa2": "/tɔːt/",
    "ipa3": "/tɔːt/",
    "note": "V2 = V3"
  },
  {
    "stt": 92,
    "v1": "tear",
    "v2": "tore",
    "v3": "torn",
    "ipa1": "/teər/",
    "ipa2": "/tɔːr/",
    "ipa3": "/tɔːrn/",
    "note": "ĐẶC BIỆT: tear (xé) đọc là /teər/ (không phải /tɪər/ nước mắt)"
  },
  {
    "stt": 93,
    "v1": "tell",
    "v2": "told",
    "v3": "told",
    "ipa1": "/tel/",
    "ipa2": "/toʊld/",
    "ipa3": "/toʊld/",
    "note": "V2 = V3"
  },
  {
    "stt": 94,
    "v1": "think",
    "v2": "thought",
    "v3": "thought",
    "ipa1": "/θɪŋk/",
    "ipa2": "/θɔːt/",
    "ipa3": "/θɔːt/",
    "note": "V2 = V3"
  },
  {
    "stt": 95,
    "v1": "throw",
    "v2": "threw",
    "v3": "thrown",
    "ipa1": "/θroʊ/",
    "ipa2": "/θruː/",
    "ipa3": "/θroʊn/",
    "note": "Cả 3 dạng khác nhau"
  },
  {
    "stt": 96,
    "v1": "understand",
    "v2": "understood",
    "v3": "understood",
    "ipa1": "/ˌʌndərˈstænd/",
    "ipa2": "/ˌʌndərˈstʊd/",
    "ipa3": "/ˌʌndərˈstʊd/",
    "note": "V2 = V3"
  },
  {
    "stt": 97,
    "v1": "wake",
    "v2": "woke",
    "v3": "woken",
    "ipa1": "/weɪk/",
    "ipa2": "/woʊk/",
    "ipa3": "/ˈwoʊkən/",
    "note": "Cả 3 dạng khác nhau"
  },
  {
    "stt": 98,
    "v1": "wear",
    "v2": "wore",
    "v3": "worn",
    "ipa1": "/weər/",
    "ipa2": "/wɔːr/",
    "ipa3": "/wɔːrn/",
    "note": "Cả 3 dạng khác nhau"
  },
  {
    "stt": 99,
    "v1": "win",
    "v2": "won",
    "v3": "won",
    "ipa1": "/wɪn/",
    "ipa2": "/wʌn/",
    "ipa3": "/wʌn/",
    "note": "V2 = V3 (phát âm /wʌn/ giống one)"
  },
  {
    "stt": 100,
    "v1": "write",
    "v2": "wrote",
    "v3": "written",
    "ipa1": "/raɪt/",
    "ipa2": "/roʊt/",
    "ipa3": "/ˈrɪtn/",
    "note": "Cả 3 dạng khác nhau"
  }
];

const backendPath = path.join(__dirname, "../backend/data/english-irregular-verbs.json");
const frontendPath = path.join(__dirname, "../frontend/public/data/english-irregular-verbs.json");

const data = JSON.parse(fs.readFileSync(backendPath, "utf8"));

data.questions.forEach((q, index) => {
  const ipaEntry = ipaData[index];
  if (ipaEntry) {
    q.ipa1 = ipaEntry.ipa1;
    q.ipa2 = ipaEntry.ipa2;
    q.ipa3 = ipaEntry.ipa3;
    q.ipa = `${ipaEntry.ipa1} – ${ipaEntry.ipa2} – ${ipaEntry.ipa3}`;
    q.pronunciationNote = ipaEntry.note;
    q.hint = `V1: ${q.v1} ${ipaEntry.ipa1} | V2: ${q.v2} ${ipaEntry.ipa2} | V3: ${q.v3} ${ipaEntry.ipa3} — Nghĩa: ${q.definition}`;
  }
});

fs.writeFileSync(backendPath, JSON.stringify(data, null, 2), "utf8");
fs.writeFileSync(frontendPath, JSON.stringify(data, null, 2), "utf8");
console.log("Successfully updated 100 verbs with accurate IPA & pronunciation notes!");
