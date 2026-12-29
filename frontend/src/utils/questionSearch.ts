import type { Question, Quiz, QuizSummary } from '../types';

/* ============================================================
   Bộ tìm kiếm thông minh & tự thích ứng cho MỌI bộ đề (hiện có và bất kỳ đề mới nào được thêm về sau)
   - Tự động đọc toàn bộ bộ đề từ quizzes.json (không phụ thuộc tên hay cấu trúc riêng của 1 đề nào)
   - Tự động tính trọng số IDF theo tần suất từ của chính bộ đề đó (từ chuyên ngành hiếm tự lên top, từ lặp chung tự giảm trọng số — dùng tốt cho Tiếng Việt, Tiếng Anh, Code, Toán, Lý thuyết...)
   - Không phân biệt hoa/thường và dấu tiếng Việt
   - Bỏ qua khác biệt dấu câu / gạch nối / khoảng trắng / dấu thập phân
   - Chịu lỗi gõ nhầm chính tả (Damerau-Levenshtein) & lỗi gõ Telex
   - Hỗ trợ gõ dư từ / diễn đạt gần giống: ưu tiên câu khớp đủ, tự động gợi ý câu gần giống nhất
   - Hỗ trợ tra trực tiếp theo số câu (vd: "208" hoặc "cau 208") và nội dung gợi ý (hint)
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
  /** Câu hỏi đã bỏ các thẻ định dạng HTML (giữ nguyên code/toán <n, <T>), dùng để hiển thị & bôi đậm */
  plainQuestion: string;
  /** Từ vựng (có term + definition): chỉ hiện "từ → nghĩa" và không tra trong đáp án nhiễu */
  isVocab: boolean;
  foldQuestion: string;
  foldAnswers: string;
  /** Bản chỉ gồm chữ + số cách nhau 1 dấu cách (đã tách dấu câu, gạch nối, dấu chấm...) */
  normQuestion: string;
  normAnswers: string;
  /** Nội dung phụ (hint, ghi chú phát âm...) để vẫn tìm thấy nếu người dùng nhớ gợi ý */
  normExtra: string;
  /** Bản dính liền không dấu câu/khoảng trắng để khớp "fptree" <-> "FP-Tree", "datamining" <-> "Data Mining" */
  compactQuestion: string;
  compactAnswers: string;
  /** Danh sách từ riêng biệt để so khớp nguyên từ và khớp mờ (chịu lỗi chính tả) cực nhanh */
  qWords: string[];
  aWords: string[];
  qWordSet: Set<string>;
  aWordSet: Set<string>;
  extraWordSet: Set<string>;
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
  /** Từ nối/phụ cơ bản (Việt & Anh) */
  isStop: boolean;
  /** Bản đã gộp lỗi gõ Telex phổ biến (vd: "lieen" -> "lien", "phuwong" -> "phuong"), null nếu giống folded */
  telexAlt: string | null;
}

export interface SearchHit {
  entry: SearchEntry;
  score: number;
  /** Số từ khóa khớp (để hiển thị badge "Khớp X/Y" khi là kết quả gần đúng) */
  matchedCount: number;
  totalTokens: number;
  /** True nếu khớp đầy đủ 100% các từ khóa chính (exact hoặc chịu lỗi chính tả) */
  isFullMatch: boolean;
}

export interface SearchResult {
  tokens: SearchToken[];
  hits: SearchHit[];
  /** Số câu khớp ở từng bộ đề (đếm trước khi lọc theo bộ đề) */
  perQuiz: Record<string, number>;
  total: number;
  /** True nếu không có câu nào khớp đủ 100% từ khóa chính và đang hiển thị các câu gần giống nhất */
  isPartialFallback: boolean;
}

const COMBINING_MARKS = /[\u0300-\u036f]/g;
const ANSWER_SEPARATOR = ' ¦ ';

/** Từ nối/từ phụ phổ biến (cả tiếng Việt và tiếng Anh); ngoài ra hệ thống còn TỰ ĐỘNG phát hiện từ lặp nhiều theo từng bộ đề (IDF). */
const STOP_WORDS = new Set([
  // Tiếng Việt
  'la', 'cua', 'va', 'trong', 'cac', 'nhung', 'duoc', 'voi', 'cho', 'khi',
  'thi', 'co', 'nao', 'sau', 'day', 'gi', 'mot', 'hay', 'de', 've', 'tu',
  'tai', 'den', 'nhu', 'hinh', 'cau', 'hoi', 'dap', 'an', 'bang', 'bao',
  'nhieu', 'do', 'nay', 'o',
  // Tiếng Anh
  'the', 'of', 'in', 'to', 'is', 'are', 'was', 'were', 'be', 'a', 'an',
  'and', 'or', 'for', 'on', 'at', 'by', 'with', 'from', 'as', 'that',
  'this', 'which', 'what', 'following',
]);

/**
 * Bỏ các thẻ định dạng HTML an toàn (span, b, strong, i, em, u, mark, br, p, div, sup, sub)
 * và giải mã thực thể HTML phổ biến, đồng thời GIỮ NGUYÊN biểu thức code/toán như <T>, <String>, 0<i<n.
 */
export const stripMarkup = (s: string): string =>
  String(s ?? '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(?:p|div)>/gi, '\n')
    .replace(/<\/?(?:span|b|strong|i|em|u|mark|p|div|sup|sub)(?:\s[^>]*)?>/gi, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&gt;/gi, '>')
    .replace(/&lt;/gi, '<')
    .replace(/&amp;/gi, '&');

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

  if (maxDist === 1) {
    let i = 0;
    while (i < la && i < lb && a[i] === b[i]) i++;
    if (la === lb) {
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
 * - Tách theo khoảng trắng và dấu câu phổ biến (dấu phẩy, ngoặc, gạch nối, hai chấm, chấm, slash...).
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

/** Các đoạn [start, end) trong text gốc cần bôi đậm (hỗ trợ cả khớp dấu, Telex, dính chữ & khớp mờ). */
export const highlightRanges = (text: string, tokens: SearchToken[]): [number, number][] => {
  if (!text || tokens.length === 0) return [];
  const { text: folded, map: foldMap } = foldWithMap(text);
  const needsExact = tokens.some(t => t.hasAccent);
  const exact = needsExact ? lowerWithMap(text) : null;
  const rawRanges: [number, number][] = [];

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
  const isVocab = Boolean(question?.term && question?.definition);
  const plainQuestion = stripMarkup(question?.question || question?.term || '');
  const safeAnswers = Array.isArray(question?.answers) ? question.answers : [];
  const safeEnAnswers = Array.isArray(question?.enAnswers) ? question.enAnswers : [];

  let foldQuestion: string;
  let foldAnswers: string;
  let lowerQuestion: string;
  let lowerAnswers: string;
  if (isVocab) {
    const combined = [question.term, question.v1, question.v2, question.v3, question.definition]
      .filter(Boolean)
      .join(' ');
    foldQuestion = foldText(combined);
    lowerQuestion = lowerText(combined);
    foldAnswers = '';
    lowerAnswers = '';
  } else {
    const joinedAnswers = [...safeAnswers, ...safeEnAnswers]
      .map(a => stripMarkup(a?.text || ''))
      .filter(Boolean)
      .join(ANSWER_SEPARATOR);
    foldQuestion = foldText(plainQuestion);
    lowerQuestion = lowerText(plainQuestion);
    foldAnswers = foldText(joinedAnswers);
    lowerAnswers = lowerText(joinedAnswers);
  }

  const extraRaw = [question?.hint, question?.pronunciationNote]
    .filter((x): x is string => Boolean(x))
    .map(stripMarkup)
    .join(' ');
  const extraWords = toAlnumWords(foldText(extraRaw));

  const qRawWords = toAlnumWords(foldQuestion);
  const aRawWords = toAlnumWords(foldAnswers);
  const qWordSet = new Set(qRawWords);
  const aWordSet = new Set(aRawWords);
  const extraWordSet = new Set(extraWords);

  const label = question?.nhan || (question?.stt ? `Câu ${question.stt}` : `Câu ${index + 1}`);
  const foldLabel = foldText(`${label} ${question?.stt ?? index + 1} ${index + 1}`);
  const labelWordSet = new Set(toAlnumWords(foldLabel));
  const safeId = question?.id || `q-${index}`;

  return {
    key: `${info.id}::${safeId}::${index}`,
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
    normExtra: extraWords.join(' '),
    compactQuestion: qRawWords.join(''),
    compactAnswers: aRawWords.join(''),
    qWords: [...qWordSet],
    aWords: [...aWordSet],
    qWordSet,
    aWordSet,
    extraWordSet,
    foldLabel,
    labelWordSet,
    lowerQuestion,
    lowerAnswers,
  };
};

/** Tạo danh sách SearchEntry cho riêng 1 bộ đề (tự động áp dụng cho mọi bộ đề hiện có và đề mới thêm). */
export const buildEntriesForQuiz = (quiz: Quiz): SearchEntry[] => {
  const info: SearchQuizInfo = { id: quiz.id, title: quiz.title };
  return (Array.isArray(quiz.questions) ? quiz.questions : []).map((q, i) => buildEntry(info, q, i));
};

/** Thống kê tần suất từ tự động (IDF) theo tập câu hỏi — giúp bộ tìm tự tối ưu cho mọi môn/ngôn ngữ mới. */
interface CorpusStats {
  total: number;
  df: Map<string, number>;
}

const corpusStatsCache = new WeakMap<SearchEntry[], CorpusStats>();

const getCorpusStats = (entries: SearchEntry[]): CorpusStats => {
  const cached = corpusStatsCache.get(entries);
  if (cached) return cached;
  const df = new Map<string, number>();
  for (const e of entries) {
    // Mỗi từ chỉ đếm 1 lần cho mỗi câu hỏi
    const seen = new Set<string>();
    for (const w of e.qWords) seen.add(w);
    for (const w of e.aWords) seen.add(w);
    for (const w of seen) {
      df.set(w, (df.get(w) || 0) + 1);
    }
  }
  const stats: CorpusStats = { total: entries.length, df };
  corpusStatsCache.set(entries, stats);
  return stats;
};

let indexPromise: Promise<SearchIndex> | null = null;

/** Xóa cache chỉ mục tìm kiếm để tải lại ngay các bộ đề mới thêm/cập nhật. */
export const resetSearchIndex = (): void => {
  indexPromise = null;
};

const buildIndex = async (): Promise<SearchIndex> => {
  const base = import.meta.env.BASE_URL || '/';
  const ts = Date.now();
  const listRes = await fetch(`${base}data/quizzes.json?t=${ts}`, { cache: 'no-cache' });
  if (!listRes.ok) throw new Error('Không tải được danh sách bộ đề.');
  const list: (QuizSummary & { fileUrl?: string })[] = await listRes.json();

  const settled = await Promise.allSettled(
    list
      .filter(item => item.fileUrl)
      .map(async item => {
        const res = await fetch(`${base}data/${item.fileUrl}?t=${ts}`, { cache: 'no-cache' });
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
    (Array.isArray(quiz.questions) ? quiz.questions : []).forEach((q, i) => entries.push(buildEntry(info, q, i)));
  }
  if (entries.length === 0) throw new Error('Không tải được dữ liệu câu hỏi.');
  return { quizzes, entries };
};

/** Tải & lập chỉ mục toàn bộ bộ đề từ quizzes.json (tự động bao gồm mọi bộ đề mới thêm vào). */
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
  if (wordSet.has(f)) return 3;
  if (token.telexAlt && wordSet.has(token.telexAlt)) return 3;

  if (f.length >= 3 && normStr.includes(f)) return 2;
  if (token.telexAlt && token.telexAlt.length >= 3 && normStr.includes(token.telexAlt)) return 2;

  if (f.length >= 4 && compactStr.includes(f)) return 2;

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

export const searchEntries = (
  entries: SearchEntry[],
  query: string,
  quizId: string,
): SearchResult => {
  const tokens = tokenize(query);
  if (tokens.length === 0) {
    return { tokens, hits: [], perQuiz: {}, total: 0, isPartialFallback: false };
  }

  const stats = getCorpusStats(entries);
  const normPhrase = tokens.map(t => t.folded).join(' ');
  const compactPhrase = tokens.map(t => t.folded).join('');
  const rawPhrase = tokens.length > 1 ? lowerText(query) : '';
  const phraseHasAccent = Boolean(rawPhrase && rawPhrase !== foldText(query));

  // Tính trọng số IDF tự động cho từng từ dựa trên chính dữ liệu các bộ đề đang có
  const tokenMeta = tokens.map(t => {
    const df = stats.df.get(t.folded) || 0;
    const freqRatio = stats.total > 0 ? df / stats.total : 0;
    // Từ xuất hiện ở >= 45% số câu trong bộ đề được coi như từ chung (stop-word động)
    const isDynamicStop = t.isStop || (stats.total >= 20 && freqRatio >= 0.45 && t.folded.length <= 4);
    const idf = stats.total > 0 ? Math.log2((stats.total + 2) / (df + 1)) + 1 : 1;
    // Chuẩn hóa trọng số trong khoảng hợp lý để cân bằng giữa từ hiếm và độ dài từ
    const weight = isDynamicStop
      ? 0.45
      : Math.min(3.2, Math.max(0.85, idf * 0.42 + (t.folded.length >= 5 ? 0.35 : 0)));
    return { token: t, isStop: isDynamicStop, weight };
  });

  const totalWeight = tokenMeta.reduce((acc, m) => acc + m.weight, 0);
  const meaningfulCount = tokenMeta.filter(m => !m.isStop).length;

  const fullPerQuiz: Record<string, number> = {};
  const fullHits: SearchHit[] = [];
  let fullTotal = 0;

  const partialCandidates: SearchHit[] = [];

  for (const entry of entries) {
    let matchedCount = 0;
    let matchedMeaningful = 0;
    let matchedWeight = 0;
    let baseScore = 0;
    let exactCount = 0;

    for (const { token, isStop, weight } of tokenMeta) {
      const qLevel = matchTokenInField(
        token,
        entry.qWordSet,
        entry.qWords,
        entry.normQuestion,
        entry.compactQuestion,
      );
      if (qLevel > 0) {
        matchedCount++;
        if (!isStop) matchedMeaningful++;
        matchedWeight += weight;
        baseScore += (qLevel === 3 ? 12 : qLevel === 2 ? 9 : 5) * weight;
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
        if (!isStop) matchedMeaningful++;
        matchedWeight += weight;
        baseScore += (aLevel === 3 ? 7 : aLevel === 2 ? 5 : 3) * weight;
        if (aLevel >= 2) exactCount++;
        if (token.hasAccent && findToken(entry.lowerAnswers, token.raw) >= 0) baseScore += 9;
        continue;
      }

      if (entry.labelWordSet.has(token.folded)) {
        matchedCount++;
        if (!isStop) matchedMeaningful++;
        matchedWeight += weight;
        baseScore += 32;
        exactCount++;
        continue;
      }

      if (
        entry.extraWordSet.has(token.folded) ||
        (token.folded.length >= 4 && entry.normExtra.includes(token.folded))
      ) {
        matchedCount++;
        if (!isStop) matchedMeaningful++;
        matchedWeight += weight * 0.8;
        baseScore += 4 * weight;
      }
    }

    if (matchedCount === 0) continue;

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

    if (tokens.length >= 2) {
      const coverage = totalWeight > 0 ? matchedWeight / totalWeight : 0;
      const minRequired =
        tokens.length === 2
          ? 1
          : Math.max(2, Math.ceil(tokens.length * 0.5));
      const hasEnoughMeaningful =
        meaningfulCount === 0
          ? matchedCount >= minRequired
          : matchedMeaningful >= (meaningfulCount <= 2 ? 1 : Math.ceil(meaningfulCount * 0.5));

      if (matchedCount >= minRequired && hasEnoughMeaningful && coverage >= 0.46) {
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

  if (partialCandidates.length > 0) {
    partialCandidates.sort((a, b) => b.score - a.score);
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
  keywords?: string[];
}

export const getDisplayAnswers = (question: Question): DisplayAnswer[] =>
  (Array.isArray(question?.answers) ? question.answers : []).map((a, idx) => ({
    id: a?.id || `ans-${idx}`,
    text: stripMarkup(a?.text || ''),
    correct: Boolean(question?.correctAnswerId) && a?.id === question.correctAnswerId,
    keywords: a?.keywords,
  }));

export const resolveImages = (question: Question): string[] => {
  const base = import.meta.env.BASE_URL || '/';
  const raw = Array.isArray(question?.images) && question.images.length > 0
    ? question.images
    : question?.image
      ? [question.image]
      : [];
  return raw
    .map(src => String(src || '').trim())
    .filter(Boolean)
    .map(src => (/^https?:\/\//i.test(src) ? src : `${base}${src.startsWith('/') ? src.slice(1) : src}`));
};
