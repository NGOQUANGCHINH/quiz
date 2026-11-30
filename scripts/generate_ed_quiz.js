const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const questionsData = [
  // Nhóm 1: Chọn từ có phát âm đuôi -ed khác với các từ còn lại
  {
    question: "Chọn từ có đuôi -ed phát âm khác với các từ còn lại:",
    words: [
      { text: "wanted", ipa: "/ˈwɒntɪd/", sound: "id" },
      { text: "watched", ipa: "/wɒtʃt/", sound: "t" },
      { text: "stopped", ipa: "/stɒpt/", sound: "t" },
      { text: "walked", ipa: "/wɔːkt/", sound: "t" }
    ],
    correct: "wanted",
    explanation: "'wanted' phát âm là /ɪd/ (sau âm /t/ - mẹo 'Tiền'). Các từ còn lại 'watched', 'stopped', 'walked' phát âm là /t/ (mẹo 'Chờ', 'Phải', 'Khi')."
  },
  {
    question: "Chọn từ có đuôi -ed phát âm khác với các từ còn lại:",
    words: [
      { text: "played", ipa: "/pleɪd/", sound: "d" },
      { text: "loved", ipa: "/lʌvd/", sound: "d" },
      { text: "cleaned", ipa: "/kliːnd/", sound: "d" },
      { text: "laughed", ipa: "/lɑːft/", sound: "t" }
    ],
    correct: "laughed",
    explanation: "'laughed' có tận cùng là 'gh' phát âm là /f/ nên thêm -ed đọc là /t/ (mẹo 'Phí'). Các từ còn lại đọc là /d/ (âm hữu thanh/nguyên âm)."
  },
  {
    question: "Chọn từ có đuôi -ed phát âm khác với các từ còn lại:",
    words: [
      { text: "decided", ipa: "/dɪˈsaɪdɪd/", sound: "id" },
      { text: "waited", ipa: "/ˈweɪtɪd/", sound: "id" },
      { text: "invited", ipa: "/ɪnˈvaɪtɪd/", sound: "id" },
      { text: "kissed", ipa: "/kɪst/", sound: "t" }
    ],
    correct: "kissed",
    explanation: "'kissed' tận cùng là 'ss' phát âm là /s/ nên -ed đọc là /t/ (mẹo 'Sang'). Các từ còn lại tận cùng bằng /t/, /d/ đọc là /ɪd/ (mẹo 'Tiền Đô')."
  },
  {
    question: "Chọn từ có đuôi -ed phát âm khác với các từ còn lại:",
    words: [
      { text: "cooked", ipa: "/kʊkt/", sound: "t" },
      { text: "booked", ipa: "/bʊkt/", sound: "t" },
      { text: "looked", ipa: "/lʊkt/", sound: "t" },
      { text: "opened", ipa: "/ˈoʊpənd/", sound: "d" }
    ],
    correct: "opened",
    explanation: "'opened' phát âm là /d/ (âm hữu thanh /n/). Các từ 'cooked', 'booked', 'looked' tận cùng bằng 'k' (/k/) nên đọc là /t/ (mẹo 'Khi')."
  },
  {
    question: "Chọn từ có đuôi -ed phát âm khác với các từ còn lại:",
    words: [
      { text: "wished", ipa: "/wɪʃt/", sound: "t" },
      { text: "washed", ipa: "/wɒʃt/", sound: "t" },
      { text: "brushed", ipa: "/brʌʃt/", sound: "t" },
      { text: "lived", ipa: "/lɪvd/", sound: "d" }
    ],
    correct: "lived",
    explanation: "'lived' tận cùng bằng âm hữu thanh /v/ nên -ed đọc là /d/. Các từ 'wished', 'washed', 'brushed' tận cùng là 'sh' (/ʃ/) đọc là /t/ (mẹo 'Sông')."
  },
  {
    question: "Chọn từ có đuôi -ed phát âm khác với các từ còn lại:",
    words: [
      { text: "helped", ipa: "/helpt/", sound: "t" },
      { text: "hoped", ipa: "/hoʊpt/", sound: "t" },
      { text: "dropped", ipa: "/drɒpt/", sound: "t" },
      { text: "needed", ipa: "/ˈniːdɪd/", sound: "id" }
    ],
    correct: "needed",
    explanation: "'needed' tận cùng bằng âm /d/ nên -ed phát âm là /ɪd/ (mẹo 'Đô'). Các từ còn lại tận cùng bằng 'p' (/p/) nên phát âm là /t/ (mẹo 'Phải')."
  },
  {
    question: "Chọn từ có đuôi -ed phát âm khác với các từ còn lại:",
    words: [
      { text: "fixed", ipa: "/fɪkst/", sound: "t" },
      { text: "danced", ipa: "/dænst/", sound: "t" },
      { text: "passed", ipa: "/pæst/", sound: "t" },
      { text: "called", ipa: "/kɔːld/", sound: "d" }
    ],
    correct: "called",
    explanation: "'called' tận cùng bằng âm /l/ nên phát âm là /d/. 'fixed' (/ks/), 'danced' (/s/), 'passed' (/s/) đều là âm vô thanh đọc là /t/ (mẹo 'Sang')."
  },
  {
    question: "Chọn từ có đuôi -ed phát âm khác với các từ còn lại:",
    words: [
      { text: "rained", ipa: "/reɪnd/", sound: "d" },
      { text: "smiled", ipa: "/smaɪld/", sound: "d" },
      { text: "learned", ipa: "/lɜːrnd/", sound: "d" },
      { text: "matched", ipa: "/mætʃt/", sound: "t" }
    ],
    correct: "matched",
    explanation: "'matched' tận cùng bằng 'ch' (/tʃ/) nên đọc là /t/ (mẹo 'Chờ'). Ba từ còn lại phát âm là /d/ (âm hữu thanh)."
  },
  {
    question: "Chọn từ có đuôi -ed phát âm khác với các từ còn lại (Lưu ý ngoại lệ):",
    words: [
      { text: "naked", ipa: "/ˈneɪkɪd/", sound: "id" },
      { text: "worked", ipa: "/wɜːkt/", sound: "t" },
      { text: "kicked", ipa: "/kɪkt/", sound: "t" },
      { text: "stopped", ipa: "/stɒpt/", sound: "t" }
    ],
    correct: "naked",
    explanation: "'naked' là tính từ ngoại lệ đặc biệt, đuôi -ed luôn phát âm là /ɪd/ (/ˈneɪkɪd/). Các từ còn lại đọc là /t/."
  },
  {
    question: "Chọn từ có đuôi -ed phát âm khác với các từ còn lại (Lưu ý ngoại lệ):",
    words: [
      { text: "wicked", ipa: "/ˈwɪkɪd/", sound: "id" },
      { text: "kissed", ipa: "/kɪst/", sound: "t" },
      { text: "laughed", ipa: "/lɑːft/", sound: "t" },
      { text: "helped", ipa: "/helpt/", sound: "t" }
    ],
    correct: "wicked",
    explanation: "'wicked' là tính từ ngoại lệ, đuôi -ed luôn đọc là /ɪd/ (/ˈwɪkɪd/ - độc ác). Các từ còn lại đọc là /t/."
  },
  {
    question: "Chọn từ có đuôi -ed phát âm khác với các từ còn lại:",
    words: [
      { text: "started", ipa: "/ˈstɑːtɪd/", sound: "id" },
      { text: "visited", ipa: "/ˈvɪzɪtɪd/", sound: "id" },
      { text: "ended", ipa: "/ˈendɪd/", sound: "id" },
      { text: "worked", ipa: "/wɜːkt/", sound: "t" }
    ],
    correct: "worked",
    explanation: "'worked' phát âm là /t/ (sau âm /k/ - mẹo 'Khi'). Ba từ còn lại tận cùng bằng /t/, /d/ phát âm là /ɪd/ (mẹo 'Tiền Đô')."
  },
  {
    question: "Chọn từ có đuôi -ed phát âm khác với các từ còn lại:",
    words: [
      { text: "arrived", ipa: "/əˈraɪvd/", sound: "d" },
      { text: "enjoyed", ipa: "/ɪnˈdʒɔɪd/", sound: "d" },
      { text: "followed", ipa: "/ˈfɒloʊd/", sound: "d" },
      { text: "coughed", ipa: "/kɒft/", sound: "t" }
    ],
    correct: "coughed",
    explanation: "'coughed' có 'gh' đọc là /f/ nên đuôi -ed đọc là /t/ (mẹo 'Phí'). Các từ còn lại tận cùng bằng nguyên âm và phụ âm hữu thanh nên đọc là /d/."
  },
  {
    question: "Chọn từ có đuôi -ed phát âm khác với các từ còn lại:",
    words: [
      { text: "missed", ipa: "/mɪst/", sound: "t" },
      { text: "pleased", ipa: "/pliːzd/", sound: "d" },
      { text: "promised", ipa: "/ˈprɒmɪst/", sound: "t" },
      { text: "hoped", ipa: "/hoʊpt/", sound: "t" }
    ],
    correct: "pleased",
    explanation: "'pleased' có chữ 's' phát âm là /z/ (hữu thanh) nên -ed đọc là /d/. 'missed' (/s/), 'promised' (/s/), 'hoped' (/p/) đọc là /t/."
  },
  {
    question: "Chọn từ có đuôi -ed phát âm khác với các từ còn lại:",
    words: [
      { text: "beloved", ipa: "/bɪˈlʌvɪd/", sound: "id" },
      { text: "loved", ipa: "/lʌvd/", sound: "d" },
      { text: "moved", ipa: "/muːvd/", sound: "d" },
      { text: "believed", ipa: "/bɪˈliːvd/", sound: "d" }
    ],
    correct: "beloved",
    explanation: "'beloved' là tính từ đặc biệt có đuôi -ed phát âm là /ɪd/ (/bɪˈlʌvɪd/). Động từ 'loved', 'moved', 'believed' phát âm là /d/."
  },
  {
    question: "Chọn từ có đuôi -ed phát âm khác với các từ còn lại:",
    words: [
      { text: "invited", ipa: "/ɪnˈvaɪtɪd/", sound: "id" },
      { text: "planted", ipa: "/ˈplɑːntɪd/", sound: "id" },
      { text: "shouted", ipa: "/ˈʃaʊtɪd/", sound: "id" },
      { text: "closed", ipa: "/kloʊzd/", sound: "d" }
    ],
    correct: "closed",
    explanation: "'closed' có chữ 's' phát âm là /z/ nên -ed đọc là /d/. Ba từ còn lại tận cùng là /t/ nên -ed đọc là /ɪd/."
  },
  // Nhóm 2: Nhận biết quy tắc & câu thần chú
  {
    question: "Đuôi -ed được phát âm là /ɪd/ khi động từ nguyên mẫu tận cùng bằng âm nào?",
    words: [
      { text: "/t/ và /d/ (Mẹo: Tiền Đô)", sound: "id" },
      { text: "/k/, /p/, /f/, /s/", sound: "t" },
      { text: "Tất cả các nguyên âm", sound: "d" },
      { text: "/b/, /v/, /z/, /m/", sound: "d" }
    ],
    correct: "/t/ và /d/ (Mẹo: Tiền Đô)",
    explanation: "Đuôi -ed phát âm là /ɪd/ khi âm cuối của từ là /t/ hoặc /d/ (Ví dụ: want -> wanted, need -> needed)."
  },
  {
    question: "Câu thần chú 'Khi Sang Sông Phải Chờ Thu Phí' giúp ghi nhớ các âm đi với cách đọc đuôi -ed nào?",
    words: [
      { text: "Phát âm là /t/", sound: "t" },
      { text: "Phát âm là /d/", sound: "d" },
      { text: "Phát âm là /ɪd/", sound: "id" },
      { text: "Âm câm không đọc", sound: "none" }
    ],
    correct: "Phát âm là /t/",
    explanation: "'Khi (K) Sang (S/X) Sông (SH) Phải (P) Chờ (CH) Thu (TH) Phí (F/GH)' là câu thần chú ghi nhớ các âm vô thanh, khi thêm -ed sẽ phát âm là /t/."
  },
  {
    question: "Động từ 'kiss' khi thêm đuôi -ed ('kissed') được phát âm là:",
    words: [
      { text: "/t/ (vì tận cùng là âm vô thanh /s/ - 'Sang')", sound: "t" },
      { text: "/d/", sound: "d" },
      { text: "/ɪd/", sound: "id" },
      { text: "/z/", sound: "d" }
    ],
    correct: "/t/ (vì tận cùng là âm vô thanh /s/ - 'Sang')",
    explanation: "'kiss' tận cùng là âm vô thanh /s/ (mẹo 'Sang'), do đó 'kissed' phát âm là /kɪst/ với đuôi /t/."
  },
  {
    question: "Động từ 'decide' khi thêm đuôi -ed ('decided') được phát âm là:",
    words: [
      { text: "/ɪd/ (vì tận cùng là âm /d/ - 'Đô')", sound: "id" },
      { text: "/t/", sound: "t" },
      { text: "/d/", sound: "d" },
      { text: "/st/", sound: "t" }
    ],
    correct: "/ɪd/ (vì tận cùng là âm /d/ - 'Đô')",
    explanation: "'decide' có âm tận cùng là /d/ (chữ 'e' câm), do đó thêm -ed sẽ đọc là /dɪˈsaɪdɪd/ với đuôi /ɪd/."
  },
  {
    question: "Động từ 'play' khi thêm đuôi -ed ('played') được phát âm là:",
    words: [
      { text: "/d/ (vì tận cùng là nguyên âm /eɪ/ - trường hợp còn lại)", sound: "d" },
      { text: "/t/", sound: "t" },
      { text: "/ɪd/", sound: "id" },
      { text: "/ed/", sound: "none" }
    ],
    correct: "/d/ (vì tận cùng là nguyên âm /eɪ/ - trường hợp còn lại)",
    explanation: "'play' tận cùng bằng nguyên âm đôi /eɪ/ (âm hữu thanh), không thuộc nhóm 'Tiền Đô' hay 'Khi Sang Sông...', do đó phát âm là /pleɪd/ với đuôi /d/."
  }
];

const formattedQuestions = questionsData.map((item, idx) => {
  const qId = crypto.randomUUID();
  const options = item.words.map(w => ({
    id: crypto.randomUUID(),
    text: w.text
  }));

  // Shuffle options
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }

  const correctOption = options.find(o => o.text === item.correct);

  return {
    id: qId,
    nhan: `Câu ${idx + 1}`,
    question: item.question,
    term: item.correct,
    ipa: "",
    definition: item.explanation,
    answers: options,
    correctAnswerId: correctOption ? correctOption.id : options[0].id,
    hint: item.explanation
  };
});

const quizData = {
  id: "english-ed-pronunciation",
  title: "Quy tắc phát âm đuôi -ed (/t/, /d/, /ɪd/)",
  category: "english",
  description: "Trắc nghiệm nhận biết quy tắc đọc đuôi -ed kèm mẹo thần chú 'Khi Sang Sông Phải Chờ Thu Phí'",
  questions: formattedQuestions
};

const backendPath = path.join(__dirname, '../backend/data/english-ed-pronunciation.json');
const frontendPath = path.join(__dirname, '../frontend/public/data/english-ed-pronunciation.json');

fs.writeFileSync(backendPath, JSON.stringify(quizData, null, 2), 'utf8');
fs.writeFileSync(frontendPath, JSON.stringify(quizData, null, 2), 'utf8');
console.log('Created english-ed-pronunciation.json with', formattedQuestions.length, 'questions');
