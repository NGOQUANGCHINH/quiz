const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const pdf = require('../backend/node_modules/pdf-parse');

async function main() {
  const pdfPath = path.join(__dirname, '../bang-100-dong-tu-bat-quy-tac-thong-dung-pdf-itts_07082025.pdf');
  const dataBuffer = fs.readFileSync(pdfPath);
  const data = await pdf(dataBuffer);

  const rawLines = data.text.split('\n');
  let rawItems = [];
  let currentItem = null;

  for (let raw of rawLines) {
    let line = raw.trim();
    if (!line) continue;
    if (
      line.includes('OFFICIAL PARTNERS') ||
      line.includes('IELTS The Tutors') ||
      line.includes('0907 345') ||
      line.includes('CN1:') ||
      line.includes('CN2:') ||
      line.includes('CN3:') ||
      line.includes('CN4:') ||
      line.includes('BẢNG 100 ĐỘNG TỪ') ||
      line.startsWith('STT Nguyên mẫu') ||
      line.startsWith('(V1)') ||
      line.startsWith('Quá khứ đơn') ||
      line.startsWith('(V2)') ||
      line.startsWith('Quá khứ phân từ') ||
      line.startsWith('(V3)') ||
      line.startsWith('Ý nghĩa')
    ) {
      continue;
    }
    if (/^\d+$/.test(line) && parseInt(line) <= 6) {
      continue;
    }

    if (/^\d+\s+[a-zA-Z]/.test(line)) {
      if (currentItem) rawItems.push(currentItem);
      currentItem = line;
    } else if (currentItem) {
      currentItem += ' ' + line;
    }
  }
  if (currentItem) rawItems.push(currentItem);

  if (rawItems.length !== 100) {
    console.error(`Expected 100 items, got ${rawItems.length}`);
    process.exit(1);
  }

  const verbs = rawItems.map(it => {
    const parts = it.split(/\s+/);
    const stt = parseInt(parts[0]);
    const v1 = parts[1];
    const v2 = parts[2];
    const v3 = parts[3];
    const meaning = parts.slice(4).join(' ');
    const term = `${v1} (${v2} - ${v3})`;
    return { stt, v1, v2, v3, meaning, term };
  });

  // Seeded random / determinism so runs produce stable results if needed
  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  const questions = verbs.map((item, index) => {
    const qId = crypto.randomUUID();

    // Pick 3 distractors with different meanings and terms
    const candidates = verbs.filter((v, idx) => idx !== index && v.meaning !== item.meaning && v.v1 !== item.v1);
    const shuffledCandidates = shuffle(candidates).slice(0, 3);

    // Vietnamese answers
    const viCorrectId = crypto.randomUUID();
    const viOptions = [
      { id: viCorrectId, text: item.meaning },
      ...shuffledCandidates.map(c => ({ id: crypto.randomUUID(), text: c.meaning }))
    ];
    const shuffledViOptions = shuffle(viOptions);

    // English answers
    const enCorrectId = crypto.randomUUID();
    const enOptions = [
      { id: enCorrectId, text: item.term },
      ...shuffledCandidates.map(c => ({ id: crypto.randomUUID(), text: c.term }))
    ];
    const shuffledEnOptions = shuffle(enOptions);

    return {
      id: qId,
      stt: item.stt,
      nhan: `Câu ${item.stt}`,
      term: item.term,
      v1: item.v1,
      v2: item.v2,
      v3: item.v3,
      ipa: '',
      definition: item.meaning,
      question: item.term,
      answers: shuffledViOptions,
      correctAnswerId: viCorrectId,
      enAnswers: shuffledEnOptions,
      correctEnAnswerId: enCorrectId,
      hint: `V1: ${item.v1} | V2: ${item.v2} | V3: ${item.v3} — Nghĩa: ${item.meaning}`
    };
  });

  const quizObj = {
    id: 'english-irregular-verbs',
    title: '100 Động từ bất quy tắc thông dụng',
    category: 'english',
    description: 'Bảng 100 động từ bất quy tắc V1 - V2 - V3 thông dụng nhất kèm ý nghĩa và bài tập trắc nghiệm.',
    questions
  };

  const backendDataDir = path.join(__dirname, '../backend/data');
  const frontendDataDir = path.join(__dirname, '../frontend/public/data');

  const quizFileName = 'english-irregular-verbs.json';
  fs.writeFileSync(path.join(backendDataDir, quizFileName), JSON.stringify(quizObj, null, 2), 'utf8');
  fs.writeFileSync(path.join(frontendDataDir, quizFileName), JSON.stringify(quizObj, null, 2), 'utf8');
  console.log(`Saved ${quizFileName} to backend and frontend data dirs!`);

  // Update quizzes.json in both backend and frontend
  const updateQuizzesList = (filePath) => {
    let list = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const summaryItem = {
      id: 'english-irregular-verbs',
      title: '100 Động từ bất quy tắc thông dụng',
      description: 'Bảng 100 động từ bất quy tắc V1 - V2 - V3 thông dụng nhất kèm ý nghĩa và bài tập trắc nghiệm',
      questionCount: 100,
      category: 'english',
      fileUrl: quizFileName
    };
    const existIdx = list.findIndex(q => q.id === summaryItem.id);
    if (existIdx >= 0) {
      list[existIdx] = summaryItem;
    } else {
      list.push(summaryItem);
    }
    fs.writeFileSync(filePath, JSON.stringify(list, null, 2), 'utf8');
    console.log(`Updated ${filePath}`);
  };

  updateQuizzesList(path.join(backendDataDir, 'quizzes.json'));
  updateQuizzesList(path.join(frontendDataDir, 'quizzes.json'));

  // Also copy PDF to public/data so it can be viewed or downloaded if desired
  fs.copyFileSync(pdfPath, path.join(frontendDataDir, 'bang-100-dong-tu-bat-quy-tac.pdf'));
  console.log('Copied PDF to frontend/public/data/bang-100-dong-tu-bat-quy-tac.pdf');
}

main().catch(console.error);
