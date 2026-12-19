import type { Question, Quiz, QuizSummary } from '../types';

/* ============================================================
   Tra cứu câu hỏi & đáp án trên toàn bộ các bộ đề (chỉ dùng trên điện thoại)
   - Không phân biệt hoa/thường và dấu tiếng Việt (gõ "cau hoi" vẫn ra "câu hỏi")
   - Gõ có dấu được ưu tiên xếp trên và bôi đậm chính xác từ có dấu
   - Từ ngắn (<= 2 ký tự như "a", "x1", "du", "vo") khớp nguyên từ để tránh nhiễu
   - Gõ nhiều từ: câu phải chứa đủ tất cả các từ (ở câu hỏi hoặc ở đáp án)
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
  /** Nhãn câu (vd "cau 208") đã bỏ dấu để gõ "208" hoặc "cau 208" cũng ra ngay */
  foldLabel: string;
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
}

export interface SearchHit {
  entry: SearchEntry;
  score: number;
}

export interface SearchResult {
  tokens: SearchToken[];
  hits: SearchHit[];
  /** Số câu khớp ở từng bộ đề (đếm trước khi lọc theo bộ đề) */
  perQuiz: Record<string, number>;
  total: number;
}

const COMBINING_MARKS = /[\u0300-\u036f]/g;
const ANSWER_SEPARATOR = ' ¦ ';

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

const isWordChar = (c: string | undefined): boolean =>
  c !== undefined && /[\p{L}\p{N}]/u.test(c);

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
  // Nếu chuỗi gốc đã là NFC (phổ biến 99.9%) thì chỉ cần map trực tiếp 1-1 theo ký tự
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

export const tokenize = (query: string): SearchToken[] => {
  const cleaned = lowerText(query);
  if (!cleaned) return [];
  const seen = new Set<string>();
  const out: SearchToken[] = [];
  for (const raw of cleaned.split(' ')) {
    if (!raw) continue;
    const folded = foldText(raw);
    if (!folded || seen.has(folded)) continue;
    seen.add(folded);
    out.push({ folded, raw, hasAccent: raw !== folded });
  }
  return out;
};

/** Các đoạn [start, end) trong text gốc cần bôi đậm. */
export const highlightRanges = (text: string, tokens: SearchToken[]): [number, number][] => {
  if (!text || tokens.length === 0) return [];
  const { text: folded, map: foldMap } = foldWithMap(text);
  const needsExact = tokens.some(t => t.hasAccent);
  const exact = needsExact ? lowerWithMap(text) : null;
  const rawRanges: [number, number][] = [];

  for (const token of tokens) {
    if (!token.folded) continue;

    // Nếu người dùng gõ có dấu (vd "đầy đủ", "vợ"), ưu tiên bôi đậm đúng chỗ khớp có dấu
    let matchedExact = false;
    if (token.hasAccent && exact) {
      let from = 0;
      for (;;) {
        const at = findToken(exact.text, token.raw, from);
        if (at < 0) break;
        matchedExact = true;
        const start = exact.map[at];
        let end = exact.map[at + token.raw.length - 1] + 1;
        while (end < text.length && /[\u0300-\u036f]/.test(text[end])) end++;
        rawRanges.push([start, end]);
        from = at + token.raw.length;
      }
    }

    if (!matchedExact) {
      let from = 0;
      for (;;) {
        const at = findToken(folded, token.folded, from);
        if (at < 0) break;
        const start = foldMap[at];
        let end = foldMap[at + token.folded.length - 1] + 1;
        while (end < text.length && /[\u0300-\u036f]/.test(text[end])) end++;
        rawRanges.push([start, end]);
        from = at + token.folded.length;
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
  const label = question.nhan || `Câu ${index + 1}`;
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
    foldLabel: foldText(`${label} ${index + 1}`),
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

export const searchEntries = (
  entries: SearchEntry[],
  query: string,
  quizId: string,
): SearchResult => {
  const tokens = tokenize(query);
  if (tokens.length === 0) return { tokens, hits: [], perQuiz: {}, total: 0 };

  const foldPhrase = tokens.length > 1 ? foldText(query) : '';
  const rawPhrase = tokens.length > 1 ? lowerText(query) : '';
  const phraseHasAccent = Boolean(rawPhrase && rawPhrase !== foldPhrase);
  const perQuiz: Record<string, number> = {};
  const hits: SearchHit[] = [];
  let total = 0;

  for (const entry of entries) {
    let inQuestion = 0;
    let inAnswers = 0;
    let exactBonus = 0;
    let matchedAll = true;
    for (const token of tokens) {
      const q = findToken(entry.foldQuestion, token.folded) >= 0;
      const a = !q && findToken(entry.foldAnswers, token.folded) >= 0;
      const lbl = !q && !a && findToken(entry.foldLabel, token.folded) >= 0;
      if (q) {
        inQuestion++;
        if (token.hasAccent && findToken(entry.lowerQuestion, token.raw) >= 0) exactBonus += 15;
      } else if (a) {
        inAnswers++;
        if (token.hasAccent && findToken(entry.lowerAnswers, token.raw) >= 0) exactBonus += 10;
      } else if (lbl) {
        inQuestion++;
        exactBonus += 25;
      } else {
        matchedAll = false;
        break;
      }
    }
    if (!matchedAll) continue;

    total++;
    perQuiz[entry.quizId] = (perQuiz[entry.quizId] || 0) + 1;
    if (quizId !== 'all' && entry.quizId !== quizId) continue;

    let score = inQuestion * 3 + inAnswers + exactBonus;
    if (foldPhrase) {
      if (entry.foldQuestion.includes(foldPhrase)) score += 100;
      else if (entry.foldAnswers.includes(foldPhrase)) score += 40;
      if (phraseHasAccent) {
        if (entry.lowerQuestion.includes(rawPhrase)) score += 50;
        else if (entry.lowerAnswers.includes(rawPhrase)) score += 20;
      }
    }
    hits.push({ entry, score });
  }

  // Sắp xếp ổn định: điểm cao trước, cùng điểm giữ thứ tự bộ đề & số câu.
  hits.sort((a, b) => b.score - a.score);
  return { tokens, hits, perQuiz, total };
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
