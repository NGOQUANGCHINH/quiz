const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const tensesQuestions = [
  {
    question: "She usually ______ to school by bicycle every morning.",
    correct: "goes",
    distractors: ["go", "is going", "went"],
    explanation: "Dấu hiệu 'usually' và 'every morning' chỉ thói quen lặp đi lặp lại ở hiện tại -> Dùng thì Hiện tại đơn (Present Simple). Chủ ngữ 'She' ngôi thứ 3 số ít nên động từ thêm -es: 'goes'."
  },
  {
    question: "Listen! The teacher ______ something important.",
    correct: "is explaining",
    distractors: ["explains", "explained", "has explained"],
    explanation: "Dấu hiệu 'Listen!' (mệnh lệnh thức gây chú ý) chỉ hành động đang diễn ra tại thời điểm nói -> Dùng thì Hiện tại tiếp diễn (Present Continuous): is explaining."
  },
  {
    question: "I ______ in this city since 2018.",
    correct: "have lived",
    distractors: ["live", "am living", "lived"],
    explanation: "Dấu hiệu 'since + mốc thời gian' (since 2018) chỉ hành động bắt đầu trong quá khứ và kéo dài đến hiện tại -> Dùng thì Hiện tại hoàn thành (Present Perfect): have lived."
  },
  {
    question: "They ______ for three hours and they are still working now.",
    correct: "have been studying",
    distractors: ["study", "studied", "are studying"],
    explanation: "Hành động học kéo dài liên tục 3 tiếng và hiện tại vẫn đang tiếp tục ('still working now') -> Nhấn mạnh tính liên tục dùng thì Hiện tại hoàn thành tiếp diễn (Present Perfect Continuous): have been studying."
  },
  {
    question: "Yesterday, my brother ______ home late because of heavy traffic.",
    correct: "came",
    distractors: ["comes", "is coming", "has come"],
    explanation: "Dấu hiệu 'Yesterday' chỉ hành động đã xảy ra và kết thúc hoàn toàn trong quá khứ -> Dùng thì Quá khứ đơn (Past Simple): came (V2 của come)."
  },
  {
    question: "At 8 PM last night, we ______ dinner together.",
    correct: "were having",
    distractors: ["had", "have had", "are having"],
    explanation: "Dấu hiệu 'At 8 PM last night' (thời điểm cụ thể, chính xác trong quá khứ) -> Dùng thì Quá khứ tiếp diễn (Past Continuous): were having."
  },
  {
    question: "When I arrived at the station, the train ______.",
    correct: "had already left",
    distractors: ["has already left", "already leaves", "was already leaving"],
    explanation: "Hành động tàu rời đi xảy ra TRƯỚC một hành động khác trong quá khứ ('arrived') -> Dùng thì Quá khứ hoàn thành (Past Perfect): had already left."
  },
  {
    question: "By the time he retired, he ______ at that company for 30 years.",
    correct: "had been working",
    distractors: ["has worked", "worked", "is working"],
    explanation: "Nhấn mạnh quá trình làm việc liên tục suốt 30 năm trước một mốc trong quá khứ ('By the time he retired') -> Dùng thì Quá khứ hoàn thành tiếp diễn: had been working."
  },
  {
    question: "I think it ______ tomorrow. Look at those dark clouds!",
    correct: "will rain",
    distractors: ["rains", "rained", "has rained"],
    explanation: "Dự đoán dựa trên ý nghĩ chủ quan 'I think' và thời gian 'tomorrow' -> Dùng thì Tương lai đơn (Future Simple): will rain."
  },
  {
    question: "This time next week, I ______ on the beach in Da Nang.",
    correct: "will be lying",
    distractors: ["am lying", "will lie", "lie"],
    explanation: "Dấu hiệu 'This time next week' (thời điểm chính xác đang diễn ra trong tương lai) -> Dùng thì Tương lai tiếp diễn (Future Continuous): will be lying."
  },
  {
    question: "By the end of this year, they ______ the new bridge.",
    correct: "will have completed",
    distractors: ["will complete", "complete", "completed"],
    explanation: "Dấu hiệu 'By the end of this year' (By + mốc tương lai) chỉ hành động sẽ hoàn thành trước một thời điểm trong tương lai -> Dùng thì Tương lai hoàn thành: will have completed."
  },
  {
    question: "Water ______ at 100 degrees Celsius.",
    correct: "boils",
    distractors: ["is boiling", "boiled", "will boil"],
    explanation: "Sự thật hiển nhiên, chân lý khoa học -> Luôn dùng thì Hiện tại đơn (Present Simple): boils."
  },
  {
    question: "While John was washing his car, his phone ______.",
    correct: "rang",
    distractors: ["was ringing", "rings", "is ringing"],
    explanation: "Hành động đang diễn ra (was washing) thì một hành động khác xen ngang vào -> Hành động xen ngang chia ở Quá khứ đơn: rang (V2 của ring)."
  },
  {
    question: "We ______ to Paris twice this year.",
    correct: "have been",
    distractors: ["were", "are", "had been"],
    explanation: "Diễn tả trải nghiệm, số lần làm gì tính đến hiện tại ('twice this year') -> Dùng thì Hiện tại hoàn thành: have been."
  },
  {
    question: "My father ______ smoking two years ago.",
    correct: "stopped",
    distractors: ["stops", "has stopped", "was stopping"],
    explanation: "Dấu hiệu 'two years ago' (mốc thời gian kết thúc trong quá khứ) -> Dùng Quá khứ đơn (Past Simple): stopped."
  },
  {
    question: "Look! That man is driving too fast. He ______ an accident!",
    correct: "is going to have",
    distractors: ["will have", "has", "had"],
    explanation: "Dự đoán có bằng chứng cụ thể trước mắt ('Look! That man is driving too fast') -> Dùng thì Tương lai gần (Be going to): is going to have."
  },
  {
    question: "Before she went to sleep, she ______ all her homework.",
    correct: "had finished",
    distractors: ["finished", "has finished", "was finishing"],
    explanation: "Hành động làm xong bài tập diễn ra trước hành động đi ngủ ('went to sleep') trong quá khứ -> Dùng Quá khứ hoàn thành: had finished."
  },
  {
    question: "How long ______ you ______ English?",
    correct: "have / been learning",
    distractors: ["do / learn", "are / learning", "did / learn"],
    explanation: "Câu hỏi 'How long' hỏi về khoảng thời gian kéo dài liên tục từ quá khứ đến hiện tại -> Dùng Hiện tại hoàn thành tiếp diễn: have you been learning."
  },
  {
    question: "By next month, we ______ in this house for five years.",
    correct: "will have lived",
    distractors: ["will live", "live", "are living"],
    explanation: "Dấu hiệu 'By next month + for five years' -> Dùng thì Tương lai hoàn thành: will have lived."
  },
  {
    question: "The sun ______ in the East and sets in the West.",
    correct: "rises",
    distractors: ["is rising", "rose", "has risen"],
    explanation: "Quy luật tự nhiên, chân lý -> Dùng thì Hiện tại đơn: rises."
  }
];

const formatted = tensesQuestions.map((q, idx) => {
  const options = [q.correct, ...q.distractors].map(text => ({
    id: crypto.randomUUID(),
    text
  }));

  // Shuffle options
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }

  const correctId = options.find(o => o.text === q.correct).id;

  return {
    id: crypto.randomUUID(),
    nhan: `Câu ${idx + 1}`,
    question: q.question,
    term: q.correct,
    ipa: "",
    definition: q.explanation,
    answers: options,
    correctAnswerId: correctId,
    hint: q.explanation
  };
});

const quizData = {
  id: "english-12-tenses",
  title: "12 Thì trong Tiếng Anh (English Tenses)",
  category: "english",
  description: "Trắc nghiệm nhận biết & chia động từ 12 thì tiếng Anh chuẩn ngữ pháp kèm lời giải thích chi tiết",
  questions: formatted
};

const backendPath = path.join(__dirname, '../backend/data/english-12-tenses.json');
const frontendPath = path.join(__dirname, '../frontend/public/data/english-12-tenses.json');

fs.writeFileSync(backendPath, JSON.stringify(quizData, null, 2), 'utf8');
fs.writeFileSync(frontendPath, JSON.stringify(quizData, null, 2), 'utf8');
console.log('Created english-12-tenses.json with', formatted.length, 'questions');
