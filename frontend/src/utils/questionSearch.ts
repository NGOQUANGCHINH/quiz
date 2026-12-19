import type { Question, Quiz, QuizSummary } from '../types';

/* ============================================================
   Bộ tìm kiếm thông minh cho câu hỏi & đáp án (tối ưu gõ nhanh trên điện thoại)
   - Không phân biệt hoa/thường và dấu tiếng Việt
   - Bỏ qua khác biệt dấu câu / gạch nối / khoảng trắng (vd: "fptree" / "fp tree" -> "FP-Tree", "2,5" -> "2.5", "x1,x2" -> "x1, x2")
   - Chịu lỗi gõ nhầm chính tả & Telex (vd: "linkge" -> "Linkage", "lieen keet" -> "liên kết", "thuc tein" -> "thực tiễn")
   - Hỗ trợ gõ dư từ / diễn đạt gần giống: ưu tiên câu khớp đủ 100%, tự động gợi ý câu gần giống nhất khi gõ thiếu hoặc lệch vài từ
   - Hỗ trợ tra trực tiếp theo số câu (vd: "208" hoặc "cau 208")
   ============================================================ */

export interface SearchQuizInfo {
  id: string;
  title: string;
}

export interface SearchEntry {
  key: string;
  quizId: string;
  quizTitle: string;
  index: number;
  label: string;
  question: Question;
  /** Câu hỏi đã bỏ các thẻ <span> bôi vàng, dùng để hiển thị & bôi đậm từ khóa */
  plainQuestion: string;
  /** Từ vựng (có term + definition): chỉ hiện "từ → nghĩa" và không tra trong đáp án nhiễu */
  isVocab: boolean;
  foldQuestion: string;
  foldAnswers: string;
  /** Bản chỉ gồm chữ + số cách nhau 1 dấu cách (đã tách dấu câu, gạch nối, dấu chấm...) */
  normQuestion: string;
  normAnswers: string;
  /** Bản dính liền không dấu câu/khoảng trắng để khớp "fptree" <-> "FP-Tree", "datamining" <-> "Data Mining" */
  compactQuestion: string;
  compactAnswers: string;
  /** Danh sách từ riêng biệt để so khớp nguyên từ và khớp mờ (chịu lỗi chính tả) cực nhanh */
  qWords: string[];
  aWords: string[];
  qWordSet: Set<string>;
  aWordSet: Set<string>;
  /** Nhãn câu (vd "cau 208") đã bỏ dấu để gõ "208" hoặc "cau 208" cũng ra ngay */
  foldLabel: string;
  labelWordSet: Set<string>;
  /** Bản chữ thường còn dấu tiếng Việt để ưu tiên xếp hạng khi người dùng gõ có dấu */
  lowerQuestion: string;
  lowerAnswers: string;
}

export interface SearchIndex {
  quizzes: SearchQuizInfo[];
  entries: SearchEntry[];
}

export interface SearchToken {
  /** Bản đã bỏ dấu & chữ thường (dùng để so khớp rộng) */
  folded: string;
  /** Bản chữ thường giữ nguyên dấu tiếng Việt (dùng để ưu tiên khớp chính xác) */
  raw: string;
  /** Người dùng có gõ dấu tiếng Việt hoặc chữ đ trong từ này hay không */
  hasAccent: boolean;
  /** Từ nối/phụ tiếng Việt phổ biến (vẫn cộng điểm nếu khớp nhưng có trọng số thấp hơn từ khóa chính) */
  isStop: boolean;
  /** Bản đã gộp lỗi gõ Telex phổ biến (vd: "lieen" -> "lien", "phuwong" -> "phuong"), null nếu giống folded */
  telexAlt: string | null;
}

export interface SearchHit {
  entry: SearchEntry;
  score: number;
  /** Số từ khóa khớp (để hiển thị badge "Khớp X/Y từ" khi là kết quả gần đúng) */
  matchedCount: number;
  totalTokens: number;
  /** True nếu khớp đầy đủ 100% các từ khóa (exact hoặc chịu lỗi chính tả) */
  isFullMatch: boolean;
}

export interface SearchResult {
  tokens: SearchToken[];
  hits: SearchHit[];
  /** Số câu khớp ở từng bộ đề (đếm trước khi lọc theo bộ đề) */
  perQuiz: Record<string, number>;
  total: number;
  /** True nếu không có câu nào khớp đủ 100% từ khóa và đang hiển thị các câu gần giống nhất */
  isPartialFallback: boolean;
}

const COMBINING_MARKS = /[\u0300-\u036f]/g;
const ANSWER_SEPARATOR = ' ¦ ';

/** Các từ phụ/từ nối rất phổ biến trong câu hỏi tiếng Việt — tránh việc gõ dư/lệch 1 từ phụ làm mất hết kết quả. */
const STOP_WORDS = new Set([
  'la', 'cua', 'va', 'trong', 'cac', 'nhung', 'duoc', 'voi', 'cho', 'khi',
  'thi', 'co', 'nao', 'sau', 'day', 'gi', 'mot', 'hay', 'de', 've', 'tu',
  'tai', 'den', 'nhu', 'hinh', 'cau', 'hoi', 'dap', 'an', 'bang', 'bao',
  'nhieu', 'hay', 've', 'sau', 'do', 'nay', 'o', 'the', 'of', 'in', 'to', 'is', 'the',
]);

/** Bỏ thẻ <span ...> / </span> dùng để bôi vàng trong dữ liệu gốc, giữ nguyên các ký tự < > trong code. */
export const stripMarkup = (s: string): string =>
  String(s ?? '')
    .replace(/<\/?span[^>]*>/gi, '')
    .replace(/&gt;/g, '>')
    .replace(/&lt;/g, '<')
    .replace(/&amp;/g, '&');

/** Chữ thường giữ dấu, chuẩn hóa NFC & gộp khoảng trắng. */
export const lowerText = (s: string): string =>
  String(s ?? '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

/** Chữ thường, bỏ dấu tiếng Việt, gộp khoảng trắng. */
export const foldText = (s: string): string =>
  String(s ?? '')
    .normalize('NFD')
    .replace(COMBINING_MARKS, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

/** Chuẩn hóa chỉ giữ chữ & số cách nhau bằng 1 dấu cách (tách cả dấu phẩy, gạch nối, ngoặc, dấu hai chấm...). */
const toAlnumWords = (folded: string): string[] =>
  folded
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);

/** Xử lý lỗi gõ Telex bị sót ký tự kép/dấu (vd: "dd" -> "d", "aa" -> "a", "uw" -> "u", "lieen" -> "lien"). */
const collapseTelex = (word: string): string | null => {
  if (word.length < 3) return null;
  const alt = word
    .replace(/dd/g, 'd')
    .replace(/aa/g, 'a')
    .replace(/ee/g, 'e')
    .replace(/oo/g, 'o')
    .replace(/aw/g, 'a')
    .replace(/ow/g, 'o')
    .replace(/uw/g, 'u');
  return alt !== word && alt.length >= 2 ? alt : null;
};

const isWordChar = (c: string | undefined): boolean =>
  c !== undefined && /[\p{L}\p{N}]/u.test(c);

/**
 * Khoảng cách chỉnh sửa Damerau-Levenshtein có giới hạn (tối đa maxDist = 1 hoặc 2).
 * Chịu được: gõ thiếu chữ, gõ thừa chữ, gõ nhầm 1 phím, hoặc gõ ngược thứ tự 2 phím liền kề (vd "tein" <-> "tien").
 */
const damerauWithin = (a: string, b: string, maxDist: number): number => {
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > maxDist) return maxDist + 1;
  if (a === b) return 0;

  // Nhanh cho trường hợp maxDist === 1 (phổ biến nhất)
  if (maxDist === 1) {
    let i = 0;
    while (i < la && i < lb && a[i] === b[i]) i++;
    if (la === lb) {
      // 1 ký tự khác hoặc đảo chỗ 2 ký tự liền kề
      if (i + 1 < la && a[i] === b[i + 1] && a[i + 1] === b[i]) {
        return a.slice(i + 2) === b.slice(i + 2) ? 1 : 2;
      }
      return a.slice(i + 1) === b.slice(i + 1) ? 1 : 2;
    }
    if (la < lb) {
      return a.slice(i) === b.slice(i + 1) ? 1 : 2;
    }
    return a.slice(i + 1) === b.slice(i) ? 1 : 2;
  }

  // Trường hợp maxDist === 2 (từ dài >= 7 ký tự)
  const dp: number[][] = Array.from({ length: la + 1 }, () => new Array(lb + 1).fill(0));
  for (let i = 0; i <= la; i++) dp[i][0] = i;
  for (let j = 0; j <= lb; j++) dp[0][j] = j;
  for (let i = 1; i <= la; i++) {
    let rowMin = maxDist + 1;
    for (let j = 1; j <= lb; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost,
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = val;
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > maxDist) return maxDist + 1;
  }
  return dp[la][lb];
};

const maxFuzzyDist = (len: number): number => {
  if (len >= 7) return 2;
  if (len >= 4) return 1;
  return 0;
};

/**
 * Tìm từ khóa trong chuỗi.
 * Từ ngắn (<= 2 ký tự như "a", "x1", "va", "vo", "du") phải đứng riêng thành một từ
 * để không khớp lẫn vào giữa từ khác (vd "du" không khớp "được", "a" không khớp "mà", "của").
 */
const findToken = (hay: string, token: string, from = 0): number => {
  let at = hay.indexOf(token, from);
  if (token.length > 2) return at;
  const first = token[0];
  const last = token[token.length - 1];
  while (at >= 0) {
    const okBefore = !isWordChar(first) || !isWordChar(hay[at - 1]);
    const okAfter = !isWordChar(last) || !isWordChar(hay[at + token.length]);
    if (okBefore && okAfter) return at;
    at = hay.indexOf(token, at + 1);
  }
  return -1;
};

/** Giống foldText nhưng giữ bản đồ vị trí để bôi đậm đúng chữ gốc (có dấu). */
const foldWithMap = (s: string): { text: string; map: number[] } => {
  let text = '';
  const map: number[] = [];
  for (let i = 0; i < s.length; i++) {
    const folded = s[i]
      .normalize('NFD')
      .replace(COMBINING_MARKS, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'd')
      .toLowerCase();
    for (let k = 0; k < folded.length; k++) {
      text += folded[k];
      map.push(i);
    }
  }
  return { text, map };
};

/** Bản chữ thường giữ dấu kèm bản đồ vị trí về chuỗi gốc. */
const lowerWithMap = (s: string): { text: string; map: number[] } => {
  const nfc = s.normalize('NFC');
  if (nfc === s) {
    let text = '';
    const map: number[] = [];
    for (let i = 0; i < s.length; i++) {
      const low = s[i].toLowerCase();
      for (let k = 0; k < low.length; k++) {
        text += low[k];
        map.push(i);
      }
    }
    return { text, map };
  }
  return foldWithMap(s);
};

/**
 * Tách câu truy vấn thành các từ khóa thông minh:
 * - Tách theo khoảng trắng và dấu câu phổ biến (dấu phẩy, ngoặc, gạch nối, hai chấm...) để "x1,x2", "fp-tree", "fcam:3", "2,5" đều tách gọn.
 */
export const tokenize = (query: string): SearchToken[] => {
  const cleaned = lowerText(query);
  if (!cleaned) return [];
  const rawPieces = cleaned
    .replace(/[,;/\\()[\]{}"'“”?!–—_+=:→.|-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const seen = new Set<string>();
  const out: SearchToken[] = [];
  for (const raw of rawPieces) {
    const folded = foldText(raw).replace(/[^a-z0-9]/g, '');
    if (!folded || seen.has(folded)) continue;
    seen.add(folded);
    out.push({
      folded,
      raw,
      hasAccent: raw !== folded,
      isStop: STOP_WORDS.has(folded),
      telexAlt: collapseTelex(folded),
    });
  }
  return out;
};

/** Các đoạn [start, end) trong text gốc cần bôi đậm (hỗ trợ cả khớp dấu, khớp mờ do gõ nhầm, và khớp dính chữ như fptree -> FP-Tree). */
export const highlightRanges = (text: string, tokens: SearchToken[]): [number, number][] => {
  if (!text || tokens.length === 0) return [];
  const { text: folded, map: foldMap } = foldWithMap(text);
  const needsExact = tokens.some(t => t.hasAccent);
  const exact = needsExact ? lowerWithMap(text) : null;
  const rawRanges: [number, number][] = [];

  // Chuẩn bị sẵn danh sách vị trí từng từ chữ-số trong folded để bôi đậm khớp mờ / compact khi cần
  let wordSpans: { word: string; start: number; end: number }[] | null = null;
  const getWordSpans = () => {
    if (wordSpans) return wordSpans;
    wordSpans = [];
    const re = /[a-z0-9]+/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(folded)) !== null) {
      wordSpans.push({ word: m[0], start: m.index, end: m.index + m[0].length });
    }
    return wordSpans;
  };

  let compactInfo: { text: string; map: number[] } | null = null;
  const getCompact = () => {
    if (compactInfo) return compactInfo;
    let cText = '';
    const cMap: number[] = [];
    for (let i = 0; i < folded.length; i++) {
      const ch = folded[i];
      if ((ch >= 'a' && ch <= 'z') || (ch >= '0' && ch <= '9')) {
        cText += ch;
        cMap.push(foldMap[i]);
      }
    }
    compactInfo = { text: cText, map: cMap };
    return compactInfo;
  };

  const pushFoldedSpan = (fStart: number, fEnd: number) => {
    const start = foldMap[fStart];
    let end = foldMap[fEnd - 1] + 1;
    while (end < text.length && /[\u0300-\u036f]/.test(text[end])) end++;
    rawRanges.push([start, end]);
  };

  for (const token of tokens) {
    if (!token.folded) continue;

    // 1. Ưu tiên khớp đúng dấu tiếng Việt nếu người dùng có gõ dấu
    let matched = false;
    if (token.hasAccent && exact) {
      let from = 0;
      for (;;) {
        const at = findToken(exact.text, token.raw, from);
        if (at < 0) break;
        matched = true;
        const start = exact.map[at];
        let end = exact.map[at + token.raw.length - 1] + 1;
        while (end < text.length && /[\u0300-\u036f]/.test(text[end])) end++;
        rawRanges.push([start, end]);
        from = at + token.raw.length;
      }
    }

    // 2. Khớp bỏ dấu tiêu chuẩn
    if (!matched) {
      let from = 0;
      for (;;) {
        const at = findToken(folded, token.folded, from);
        if (at < 0) break;
        matched = true;
        pushFoldedSpan(at, at + token.folded.length);
        from = at + token.folded.length;
      }
    }

    // 3. Khớp bản sửa lỗi Telex (vd: "lieen" -> "liên")
    if (!matched && token.telexAlt) {
      let from = 0;
      for (;;) {
        const at = findToken(folded, token.telexAlt, from);
        if (at < 0) break;
        matched = true;
        pushFoldedSpan(at, at + token.telexAlt.length);
        from = at + token.telexAlt.length;
      }
    }

    // 4. Khớp dính chữ bỏ dấu câu (vd: "fptree" -> "FP-Tree", "datamining" -> "Data Mining")
    if (!matched && token.folded.length >= 4) {
      const comp = getCompact();
      let from = 0;
      for (;;) {
        const at = comp.text.indexOf(token.folded, from);
        if (at < 0) break;
        matched = true;
        const start = comp.map[at];
        let end = comp.map[at + token.folded.length - 1] + 1;
        while (end < text.length && /[\u0300-\u036f]/.test(text[end])) end++;
        rawRanges.push([start, end]);
        from = at + token.folded.length;
      }
    }

    // 5. Khớp mờ chịu lỗi gõ nhầm chính tả (vd: "linkge" -> "Linkage")
    if (!matched) {
      const maxD = maxFuzzyDist(token.folded.length);
      if (maxD > 0) {
        for (const ws of getWordSpans()) {
          if (damerauWithin(token.folded, ws.word, maxD) <= maxD) {
            pushFoldedSpan(ws.start, ws.end);
          }
        }
      }
    }
  }

  rawRanges.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const merged: [number, number][] = [];
  for (const range of rawRanges) {
    const last = merged[merged.length - 1];
    if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1]);
    else merged.push([range[0], range[1]]);
  }
  return merged;
};

export interface TextSegment {
  code: boolean;
  text: string;
}

/** Tách đoạn code (```...```) khỏi phần chữ thường. */
export const splitCodeBlocks = (text: string): TextSegment[] => {
  const segments: TextSegment[] = [];
  const re = /```[a-z]*\n?([\s\S]*?)\n?```/gi;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) segments.push({ code: false, text: text.slice(last, m.index) });
    segments.push({ code: true, text: m[1] });
    last = m.index + m[0].length;
  }
  if (last < text.length) segments.push({ code: false, text: text.slice(last) });
  return segments.filter(s => s.text.trim().length > 0);
};

const buildEntry = (info: SearchQuizInfo, question: Question, index: number): SearchEntry => {
  const isVocab = Boolean(question.term && question.definition);
  const plainQuestion = stripMarkup(question.question);
  let foldQuestion: string;
  let foldAnswers: string;
  let lowerQuestion: string;
  let lowerAnswers: string;
  if (isVocab) {
    const combined = `${question.term} ${question.definition}`;
    foldQuestion = foldText(combined);
    lowerQuestion = lowerText(combined);
    foldAnswers = '';
    lowerAnswers = '';
  } else {
    const joinedAnswers = [...(question.answers || []), ...(question.enAnswers || [])]
      .map(a => stripMarkup(a.text))
      .join(ANSWER_SEPARATOR);
    foldQuestion = foldText(plainQuestion);
    lowerQuestion = lowerText(plainQuestion);
    foldAnswers = foldText(joinedAnswers);
    lowerAnswers = lowerText(joinedAnswers);
  }

  const qRawWords = toAlnumWords(foldQuestion);
  const aRawWords = toAlnumWords(foldAnswers);
  const qWordSet = new Set(qRawWords);
  const aWordSet = new Set(aRawWords);

  const label = question.nhan || `Câu ${index + 1}`;
  const foldLabel = foldText(`${label} ${index + 1}`);
  const labelWordSet = new Set(toAlnumWords(foldLabel));

  return {
    key: `${info.id}::${question.id}`,
    quizId: info.id,
    quizTitle: info.title,
    index,
    label,
    question,
    plainQuestion,
    isVocab,
    foldQuestion,
    foldAnswers,
    normQuestion: qRawWords.join(' '),
    normAnswers: aRawWords.join(' '),
    compactQuestion: qRawWords.join(''),
    compactAnswers: aRawWords.join(''),
    qWords: [...qWordSet],
    aWords: [...aWordSet],
    qWordSet,
    aWordSet,
    foldLabel,
    labelWordSet,
    lowerQuestion,
    lowerAnswers,
  };
};

/** Tạo danh sách SearchEntry cho riêng 1 bộ đề (dùng trong Chế độ Tra câu /lookup/:quizId). */
export const buildEntriesForQuiz = (quiz: Quiz): SearchEntry[] => {
  const info: SearchQuizInfo = { id: quiz.id, title: quiz.title };
  return (quiz.questions || []).map((q, i) => buildEntry(info, q, i));
};

let indexPromise: Promise<SearchIndex> | null = null;

const buildIndex = async (): Promise<SearchIndex> => {
  const base = import.meta.env.BASE_URL || '/';
  const listRes = await fetch(`${base}data/quizzes.json`, { cache: 'no-cache' });
  if (!listRes.ok) throw new Error('Không tải được danh sách bộ đề.');
  const list: (QuizSummary & { fileUrl?: string })[] = await listRes.json();

  const settled = await Promise.allSettled(
    list
      .filter(item => item.fileUrl)
      .map(async item => {
        const res = await fetch(`${base}data/${item.fileUrl}`, { cache: 'no-cache' });
        if (!res.ok) throw new Error(`Không tải được ${item.title}`);
        const quiz: Quiz = await res.json();
        return { item, quiz };
      }),
  );

  const quizzes: SearchQuizInfo[] = [];
  const entries: SearchEntry[] = [];
  for (const result of settled) {
    if (result.status !== 'fulfilled') continue;
    const { item, quiz } = result.value;
    const info: SearchQuizInfo = { id: item.id, title: item.title };
    quizzes.push(info);
    (quiz.questions || []).forEach((q, i) => entries.push(buildEntry(info, q, i)));
  }
  if (entries.length === 0) throw new Error('Không tải được dữ liệu câu hỏi.');
  return { quizzes, entries };
};

/** Tải & lập chỉ mục một lần, các lần mở sau dùng lại ngay. */
export const loadSearchIndex = (): Promise<SearchIndex> => {
  if (!indexPromise) {
    indexPromise = buildIndex().catch(err => {
      indexPromise = null;
      throw err;
    });
  }
  return indexPromise;
};

type TokenMatchLevel = 0 | 1 | 2 | 3; // 0: không khớp, 1: khớp mờ (typo), 2: khớp chuỗi con/compact, 3: khớp nguyên từ

const matchTokenInField = (
  token: SearchToken,
  wordSet: Set<string>,
  words: string[],
  normStr: string,
  compactStr: string,
): TokenMatchLevel => {
  const f = token.folded;
  // 1. Khớp nguyên từ (nhanh nhất & chính xác nhất)
  if (wordSet.has(f)) return 3;
  if (token.telexAlt && wordSet.has(token.telexAlt)) return 3;

  // 2. Khớp chuỗi con (cho từ >= 3 ký tự như "link" -> "linkage", "getlocal" -> "getlocalhost")
  if (f.length >= 3 && normStr.includes(f)) return 2;
  if (token.telexAlt && token.telexAlt.length >= 3 && normStr.includes(token.telexAlt)) return 2;

  // 3. Khớp dính liền không khoảng trắng/dấu câu (vd: "fptree" -> "FP-Tree", "datamining" -> "Data Mining")
  if (f.length >= 4 && compactStr.includes(f)) return 2;

  // 4. Khớp mờ chịu lỗi chính tả (vd: "linkge" -> "linkage", "tein" -> "tien")
  const maxD = maxFuzzyDist(f.length);
  if (maxD > 0) {
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      if (Math.abs(w.length - f.length) <= maxD && damerauWithin(f, w, maxD) <= maxD) {
        return 1;
      }
    }
  }

  return 0;
};

const tokenWeight = (t: SearchToken): number => {
  if (t.isStop) return 0.45;
  if (t.folded.length >= 5) return 1.35;
  if (t.folded.length >= 3) return 1.1;
  return 0.9;
};

export const searchEntries = (
  entries: SearchEntry[],
  query: string,
  quizId: string,
): SearchResult => {
  const tokens = tokenize(query);
  if (tokens.length === 0) {
    return { tokens, hits: [], perQuiz: {}, total: 0, isPartialFallback: false };
  }

  const normPhrase = tokens.map(t => t.folded).join(' ');
  const compactPhrase = tokens.map(t => t.folded).join('');
  const rawPhrase = tokens.length > 1 ? lowerText(query) : '';
  const phraseHasAccent = Boolean(rawPhrase && rawPhrase !== foldText(query));

  const totalWeight = tokens.reduce((acc, t) => acc + tokenWeight(t), 0);
  const meaningfulTokens = tokens.filter(t => !t.isStop);
  const meaningfulCount = meaningfulTokens.length;

  const fullPerQuiz: Record<string, number> = {};
  const fullHits: SearchHit[] = [];
  let fullTotal = 0;

  // Lưu ứng viên khớp một phần (dự phòng khi người dùng gõ dư từ / diễn đạt hơi khác đề gốc)
  const partialCandidates: SearchHit[] = [];

  for (const entry of entries) {
    let matchedCount = 0;
    let matchedMeaningful = 0;
    let matchedWeight = 0;
    let baseScore = 0;
    let exactCount = 0;

    for (const token of tokens) {
      const qLevel = matchTokenInField(
        token,
        entry.qWordSet,
        entry.qWords,
        entry.normQuestion,
        entry.compactQuestion,
      );
      if (qLevel > 0) {
        matchedCount++;
        if (!token.isStop) matchedMeaningful++;
        const w = tokenWeight(token);
        matchedWeight += w;
        baseScore += (qLevel === 3 ? 12 : qLevel === 2 ? 9 : 5) * w;
        if (qLevel >= 2) exactCount++;
        if (token.hasAccent && findToken(entry.lowerQuestion, token.raw) >= 0) baseScore += 14;
        continue;
      }

      const aLevel = matchTokenInField(
        token,
        entry.aWordSet,
        entry.aWords,
        entry.normAnswers,
        entry.compactAnswers,
      );
      if (aLevel > 0) {
        matchedCount++;
        if (!token.isStop) matchedMeaningful++;
        const w = tokenWeight(token);
        matchedWeight += w;
        baseScore += (aLevel === 3 ? 7 : aLevel === 2 ? 5 : 3) * w;
        if (aLevel >= 2) exactCount++;
        if (token.hasAccent && findToken(entry.lowerAnswers, token.raw) >= 0) baseScore += 9;
        continue;
      }

      if (entry.labelWordSet.has(token.folded)) {
        matchedCount++;
        if (!token.isStop) matchedMeaningful++;
        matchedWeight += tokenWeight(token);
        baseScore += 32;
        exactCount++;
      }
    }

    if (matchedCount === 0) continue;

    // Cộng điểm nếu khớp liền mạch cả cụm từ (hoặc bản dính liền không khoảng trắng)
    let phraseBonus = 0;
    if (tokens.length > 1) {
      if (entry.normQuestion.includes(normPhrase)) phraseBonus += 120;
      else if (entry.normAnswers.includes(normPhrase)) phraseBonus += 55;
      else if (compactPhrase.length >= 6 && entry.compactQuestion.includes(compactPhrase)) phraseBonus += 90;
      else if (compactPhrase.length >= 6 && entry.compactAnswers.includes(compactPhrase)) phraseBonus += 45;

      if (phraseHasAccent) {
        if (entry.lowerQuestion.includes(rawPhrase)) phraseBonus += 50;
        else if (entry.lowerAnswers.includes(rawPhrase)) phraseBonus += 25;
      }
    }

    const isFullMatch = matchedCount === tokens.length;
    const isMeaningfulFull =
      !isFullMatch &&
      meaningfulCount > 0 &&
      matchedMeaningful === meaningfulCount;

    if (isFullMatch || isMeaningfulFull) {
      fullTotal++;
      fullPerQuiz[entry.quizId] = (fullPerQuiz[entry.quizId] || 0) + 1;
      if (quizId === 'all' || entry.quizId === quizId) {
        // Ưu tiên câu khớp đủ 100%, tiếp theo là câu khớp đủ 100% từ khóa chính (chỉ lệch từ phụ như "là", "gì", "của")
        const tierBase = isFullMatch ? 1000 : 850;
        const score = tierBase + baseScore + phraseBonus + exactCount * 10;
        fullHits.push({
          entry,
          score,
          matchedCount,
          totalTokens: tokens.length,
          isFullMatch: true,
        });
      }
      continue;
    }

    // Chỉ xét khớp một phần khi người dùng nhập từ 2 từ trở lên
    if (tokens.length >= 2) {
      const coverage = matchedWeight / totalWeight;
      const minRequired =
        tokens.length === 2
          ? 1
          : Math.max(2, Math.ceil(tokens.length * 0.5));
      const hasEnoughMeaningful =
        meaningfulCount === 0
          ? matchedCount >= minRequired
          : matchedMeaningful >= (meaningfulCount <= 2 ? 1 : Math.ceil(meaningfulCount * 0.5));

      if (matchedCount >= minRequired && hasEnoughMeaningful && coverage >= 0.48) {
        // Loại bỏ trường hợp 2 từ mà từ khớp duy nhất lại là 1 từ quá ngắn/từ phụ
        if (tokens.length === 2 && matchedMeaningful === 0) continue;
        const score = Math.round(coverage * 300) + baseScore + phraseBonus;
        partialCandidates.push({
          entry,
          score,
          matchedCount,
          totalTokens: tokens.length,
          isFullMatch: false,
        });
      }
    }
  }

  // Nếu có câu khớp đủ 100% ở bộ đề hiện tại (hoặc ở bộ đề khác khi đang lọc riêng 1 bộ đề) → ưu tiên trả về khớp đủ
  if (fullHits.length > 0) {
    fullHits.sort((a, b) => b.score - a.score);
    return {
      tokens,
      hits: fullHits,
      perQuiz: fullPerQuiz,
      total: fullTotal,
      isPartialFallback: false,
    };
  }

  // Không có câu khớp đủ ở bộ đề hiện tại: nếu có câu khớp gần giống (do gõ dư từ / diễn đạt hơi khác) thì tự gợi ý ngay!
  if (partialCandidates.length > 0) {
    partialCandidates.sort((a, b) => b.score - a.score);
    // Giữ lại các ứng viên sát nhất (không quá yếu so với kết quả top 1)
    const topScore = partialCandidates[0].score;
    const filteredPartials = partialCandidates
      .filter(h => h.score >= topScore * 0.55)
      .slice(0, 60);

    const partialPerQuiz: Record<string, number> = {};
    for (const h of filteredPartials) {
      partialPerQuiz[h.entry.quizId] = (partialPerQuiz[h.entry.quizId] || 0) + 1;
    }
    const scopedPartials =
      quizId === 'all'
        ? filteredPartials
        : filteredPartials.filter(h => h.entry.quizId === quizId);

    if (scopedPartials.length > 0 || fullTotal === 0) {
      return {
        tokens,
        hits: scopedPartials,
        perQuiz: fullTotal > 0 ? fullPerQuiz : partialPerQuiz,
        total: fullTotal > 0 ? fullTotal : filteredPartials.length,
        isPartialFallback: scopedPartials.length > 0,
      };
    }
  }

  return {
    tokens,
    hits: [],
    perQuiz: fullPerQuiz,
    total: fullTotal,
    isPartialFallback: false,
  };
};

/** Danh sách đáp án đúng/sai cho câu hỏi. */
export interface DisplayAnswer {
  id: string;
  text: string;
  correct: boolean;
}

export const getDisplayAnswers = (question: Question): DisplayAnswer[] =>
  (question.answers || []).map(a => ({
    id: a.id,
    text: stripMarkup(a.text),
    correct: Boolean(question.correctAnswerId) && a.id === question.correctAnswerId,
  }));

export const resolveImages = (question: Question): string[] => {
  const base = import.meta.env.BASE_URL || '/';
  const raw = question.images && question.images.length > 0
    ? question.images
    : question.image
      ? [question.image]
      : [];
  return raw.map(src => `${base}${src.startsWith('/') ? src.slice(1) : src}`);
};
