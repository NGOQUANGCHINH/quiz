#!/usr/bin/env node
/**
 * Thêm 1 động từ vào bảng động từ bất quy tắc (V1 - V2 - V3) của dự án Quiz.
 * Tự động đồng bộ:
 *   - frontend/public/data/english-irregular-verbs.json
 *   - backend/data/english-irregular-verbs.json
 *   - frontend/public/data/quizzes.json
 *   - backend/data/quizzes.json
 *
 * Ví dụ:
 *   node scripts/add_irregular_verb.js \
 *     --v1 "open" --v2 "opened" --v3 "opened" \
 *     --ipa1 "/ˈoʊpən/" --ipa2 "/ˈoʊpənd/" --ipa3 "/ˈoʊpənd/" \
 *     --meaning "mở, mở ra" \
 *     --note "Động từ có quy tắc: V2 = V3 thêm -ed (đuôi -ed đọc /d/)"
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT_DIR = path.resolve(__dirname, '..');
const VERB_FILES = [
  path.join(ROOT_DIR, 'frontend/public/data/english-irregular-verbs.json'),
  path.join(ROOT_DIR, 'backend/data/english-irregular-verbs.json'),
];
const QUIZ_INDEX_FILES = [
  path.join(ROOT_DIR, 'frontend/public/data/quizzes.json'),
  path.join(ROOT_DIR, 'backend/data/quizzes.json'),
];

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith('--')) {
        args[key] = next;
        i++;
      } else {
        args[key] = true;
      }
    }
  }
  return args;
}

function ensureSlashes(ipa) {
  const trimmed = String(ipa || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') && trimmed.endsWith('/')) return trimmed;
  return `/${trimmed.replace(/^\/+|\/+$/g, '')}/`;
}

function defaultPronunciationNote(v1, v2, v3) {
  const a = v1.toLowerCase();
  const b = v2.toLowerCase();
  const c = v3.toLowerCase();
  if (a === b && b === c) return 'Cả 3 dạng đọc và viết giống nhau';
  if (b === c && a !== b) return 'V2 = V3';
  if (a === c && a !== b) return 'V1 = V3 khác V2';
  return 'Cả 3 dạng khác nhau';
}

function pickDistractors(questions, count, excludePredicate, getValue) {
  const seen = new Set();
  const pool = [];
  for (const q of questions) {
    if (excludePredicate(q)) continue;
    const val = getValue(q);
    if (!val || seen.has(val)) continue;
    seen.add(val);
    pool.push(val);
  }
  // Shuffle deterministically-ish with crypto randomness
  for (let i = pool.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

function shuffleWithCrypto(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const v1 = String(args.v1 || '').trim().toLowerCase();
  const v2 = String(args.v2 || '').trim().toLowerCase();
  const v3 = String(args.v3 || '').trim().toLowerCase();
  const ipa1 = ensureSlashes(args.ipa1);
  const ipa2 = ensureSlashes(args.ipa2);
  const ipa3 = ensureSlashes(args.ipa3);
  const meaning = String(args.meaning || '').trim();
  const note = String(args.note || '').trim() || defaultPronunciationNote(v1, v2, v3);

  if (!v1 || !v2 || !v3 || !ipa1 || !ipa2 || !ipa3 || !meaning) {
    console.error(
      'Thiếu tham số bắt buộc: --v1 --v2 --v3 --ipa1 --ipa2 --ipa3 --meaning [--note]'
    );
    process.exit(1);
  }

  const primaryPath = VERB_FILES[0];
  const data = JSON.parse(fs.readFileSync(primaryPath, 'utf8'));
  const questions = Array.isArray(data.questions) ? data.questions : [];

  // Kiểm tra trùng lặp (theo V1)
  const existing = questions.find(
    (q) => String(q.v1 || '').trim().toLowerCase() === v1
  );
  if (existing) {
    console.log(
      JSON.stringify(
        {
          status: 'exists',
          stt: existing.stt,
          term: existing.term,
          ipa: existing.ipa,
          definition: existing.definition,
        },
        null,
        2
      )
    );
    process.exit(0);
  }

  const nextStt =
    questions.reduce((max, q) => Math.max(max, Number(q.stt) || 0), 0) + 1;
  const term = `${v1} - ${v2} - ${v3}`;
  const ipa = `${ipa1} – ${ipa2} – ${ipa3}`;

  const viDistractors = pickDistractors(
    questions,
    3,
    (q) =>
      String(q.v1 || '').toLowerCase() === v1 ||
      String(q.definition || '').trim().toLowerCase() === meaning.toLowerCase(),
    (q) => String(q.definition || '').trim()
  );

  const enDistractors = pickDistractors(
    questions,
    3,
    (q) =>
      String(q.v1 || '').toLowerCase() === v1 ||
      String(q.term || '').trim().toLowerCase() === term.toLowerCase(),
    (q) => String(q.term || '').trim()
  );

  const correctAnswerId = crypto.randomUUID();
  const answers = shuffleWithCrypto([
    { id: correctAnswerId, text: meaning },
    ...viDistractors.map((text) => ({ id: crypto.randomUUID(), text })),
  ]);

  const correctEnAnswerId = crypto.randomUUID();
  const enAnswers = shuffleWithCrypto([
    { id: correctEnAnswerId, text: term },
    ...enDistractors.map((text) => ({ id: crypto.randomUUID(), text })),
  ]);

  const newEntry = {
    id: crypto.randomUUID(),
    stt: nextStt,
    nhan: `Câu ${nextStt}`,
    term,
    v1,
    v2,
    v3,
    ipa,
    definition: meaning,
    question: term,
    answers,
    correctAnswerId,
    enAnswers,
    correctEnAnswerId,
    hint: `V1: ${v1} ${ipa1} | V2: ${v2} ${ipa2} | V3: ${v3} ${ipa3} — Nghĩa: ${meaning}`,
    ipa1,
    ipa2,
    ipa3,
    pronunciationNote: note,
  };

  questions.push(newEntry);
  const totalCount = questions.length;
  data.questions = questions;
  data.title = `${totalCount} Động từ bất quy tắc thông dụng`;
  data.description = `Bảng ${totalCount} động từ bất quy tắc V1 - V2 - V3 thông dụng nhất kèm ý nghĩa và bài tập trắc nghiệm.`;

  const formattedVerbJson = JSON.stringify(data, null, 2);
  for (const filePath of VERB_FILES) {
    fs.writeFileSync(filePath, formattedVerbJson, 'utf8');
  }

  for (const indexPath of QUIZ_INDEX_FILES) {
    if (!fs.existsSync(indexPath)) continue;
    const quizList = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
    let updated = false;
    for (const item of quizList) {
      if (item.id === 'english-irregular-verbs') {
        item.title = `${totalCount} Động từ bất quy tắc thông dụng`;
        item.description = `Bảng ${totalCount} động từ bất quy tắc V1 - V2 - V3 thông dụng nhất kèm ý nghĩa và bài tập trắc nghiệm`;
        item.questionCount = totalCount;
        updated = true;
      }
    }
    if (updated) {
      fs.writeFileSync(indexPath, JSON.stringify(quizList, null, 2) + '\n', 'utf8');
    }
  }

  console.log(
    JSON.stringify(
      {
        status: 'added',
        totalCount,
        entry: {
          stt: newEntry.stt,
          term: newEntry.term,
          ipa: newEntry.ipa,
          definition: newEntry.definition,
          pronunciationNote: newEntry.pronunciationNote,
        },
      },
      null,
      2
    )
  );
}

main();
