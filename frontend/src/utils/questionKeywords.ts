/**
 * Danh sách từ khóa quan trọng trong câu hỏi trắc nghiệm cần bôi đỏ & in đậm.
 * Dùng biên từ Unicode (\p{L}\p{N}_) để khớp chính xác cả tiếng Việt có dấu
 * (ví dụ: đúng, tất cả, chỉ, đặc trưng, ngoại trừ, ngoại lệ, là gì...).
 */
const PLAIN_KEYWORD_PHRASES = [
  // Phủ định / loại trừ (ưu tiên cụm dài trước)
  'không được phép',
  'không bao gồm',
  'không chính xác',
  'không sử dụng',
  'không phải là',
  'không hỗ trợ',
  'không thuộc',
  'không được',
  'không đúng',
  'không dùng',
  'không phải',
  'không thể',
  'không cần',
  'không có',
  'không là',
  'thiếu nội dung nhất',
  'thiếu chính xác',
  'chưa chính xác',
  'chưa đúng',
  'ngoại trừ',
  'ngoại lệ',
  'loại trừ',
  'trừ khi',
  'chưa',
  'sai',

  // Khẳng định / cực đại / giới hạn
  'chính xác nhất',
  'quan trọng nhất',
  'phổ biến nhất',
  'đơn giản nhất',
  'phức tạp nhất',
  'hợp lý nhất',
  'đầy đủ nhất',
  'cơ bản nhất',
  'nhiều nhất',
  'nhanh nhất',
  'chậm nhất',
  'ngắn nhất',
  'đúng nhất',
  'sai nhất',
  'tốt nhất',
  'lớn nhất',
  'nhỏ nhất',
  'cao nhất',
  'thấp nhất',
  'dài nhất',
  'gần nhất',
  'xa nhất',
  'ít nhất',
  'bé nhất',
  'luôn luôn',
  'chính xác',
  'đồng thời',
  'cùng lúc',
  'ngược lại',
  'khác với',
  'duy nhất',
  'bắt buộc',
  'tối thiểu',
  'đầu tiên',
  'cuối cùng',
  'tất cả',
  'tối đa',
  'luôn',
  'đúng',

  // Từ khóa trọng tâm câu hỏi
  'nào dưới đây',
  'nào sau đây',
  'như thế nào',
  'nhược điểm',
  'nguyên tắc',
  'nguyên lý',
  'chức năng',
  'tính chất',
  'bản chất',
  'đặc trưng',
  'đặc điểm',
  'mục đích',
  'quan trọng',
  'phân biệt',
  'viết tắt',
  'bao gồm',
  'ưu điểm',
  'ý nghĩa',
  'vai trò',
  'như nào',
  'tại sao',
  'khi nào',
  'chủ yếu',
  'cơ bản',
  'vì sao',
  'là gì',
];

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const escapeHtmlEntities = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const WORD_START_RE = /^[\p{L}\p{N}_]/u;
const WORD_END_RE = /[\p{L}\p{N}_]$/u;

// Sắp xếp cụm dài trước để regex luôn ưu tiên khớp trọn cụm từ (vd "không phải là" thay vì "không")
const SORTED_PLAIN_PHRASES = [...PLAIN_KEYWORD_PHRASES]
  .sort((a, b) => b.length - a.length)
  .map(escapeRegex);

// Các từ cần loại trừ ngữ cảnh gây bôi nhầm (vd: "không gian", "địa chỉ", "chỉ ra", "thứ nhất", "thống nhất")
const CONDITIONAL_PATTERNS = [
  'không(?!\\s+gian(?![\\p{L}\\p{N}_]))',
  '(?<!địa\\s)chỉ(?!\\s+(?:ra|định|số|mục|dẫn|tiêu|báo)(?![\\p{L}\\p{N}_]))',
  '(?<!thứ\\s)(?<!thống\\s)(?<!đồng\\s)nhất',
];

const KEYWORDS_SOURCE = `(?<![\\p{L}\\p{N}_])(?:${[
  ...SORTED_PLAIN_PHRASES,
  ...CONDITIONAL_PATTERNS,
].join('|')})(?![\\p{L}\\p{N}_])`;

const buildCustomKeywordsRegex = (
  customKeywords: string[],
  escapeForHtml: boolean,
): RegExp | null => {
  const unique = [...new Set(customKeywords.map(k => k.trim()).filter(Boolean))].sort(
    (a, b) => b.length - a.length,
  );
  if (unique.length === 0) return null;
  const parts = unique.map(kw => {
    const startsWord = WORD_START_RE.test(kw);
    const endsWord = WORD_END_RE.test(kw);
    const body = escapeRegex(escapeForHtml ? escapeHtmlEntities(kw) : kw);
    return `${startsWord ? '(?<![\\p{L}\\p{N}_])' : ''}${body}${endsWord ? '(?![\\p{L}\\p{N}_])' : ''}`;
  });
  return new RegExp(`(?:${parts.join('|')})`, 'giu');
};

/**
 * Bôi đỏ & in đậm các từ khóa quan trọng trong chuỗi HTML đã escape an toàn.
 * Nếu câu hỏi có danh sách từ khóa riêng (customKeywords), ưu tiên bôi theo danh sách đó.
 * Không gọi trực tiếp lên code block hoặc thuộc tính thẻ HTML.
 */
export const highlightKeywordsHtml = (
  safeHtmlText: string,
  customKeywords?: string[],
): string => {
  if (!safeHtmlText) return '';
  const regex =
    (customKeywords && customKeywords.length > 0
      ? buildCustomKeywordsRegex(customKeywords, true)
      : null) || new RegExp(KEYWORDS_SOURCE, 'giu');
  return safeHtmlText.replace(
    regex,
    '<strong class="question-keyword-highlight">$&</strong>',
  );
};

/**
 * Tìm các khoảng [start, end) của từ khóa trong chuỗi văn bản thuần
 * để render bằng React node an toàn (không dùng dangerouslySetInnerHTML).
 */
export const findKeywordRanges = (
  text: string,
  customKeywords?: string[],
): [number, number][] => {
  if (!text) return [];
  const regex =
    (customKeywords && customKeywords.length > 0
      ? buildCustomKeywordsRegex(customKeywords, false)
      : null) || new RegExp(KEYWORDS_SOURCE, 'giu');
  const ranges: [number, number][] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    if (match[0].length === 0) {
      regex.lastIndex++;
      continue;
    }
    ranges.push([match.index, match.index + match[0].length]);
  }
  return ranges;
};
