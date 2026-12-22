import type React from 'react';
import { highlightRanges, type SearchToken } from '../utils/questionSearch';
import { findKeywordRanges } from '../utils/questionKeywords';

/** Bôi đỏ từ khóa quan trọng trong câu hỏi + bôi vàng từ khóa đang tìm kiếm (an toàn, không dùng innerHTML). */
export const QuestionHighlightedText: React.FC<{ text: string; tokens?: SearchToken[]; keywords?: string[] }> = ({ text, tokens = [], keywords }) => {
  const kwRanges = findKeywordRanges(text, keywords);
  const searchRanges = highlightRanges(text, tokens);
  if (kwRanges.length === 0 && searchRanges.length === 0) return <>{text}</>;

  const pointSet = new Set<number>([0, text.length]);
  for (const [s, e] of kwRanges) {
    pointSet.add(s);
    pointSet.add(e);
  }
  for (const [s, e] of searchRanges) {
    pointSet.add(s);
    pointSet.add(e);
  }
  const points = [...pointSet].sort((a, b) => a - b);

  const isInside = (ranges: [number, number][], pos: number) =>
    ranges.some(([s, e]) => pos >= s && pos < e);

  const out: React.ReactNode[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const start = points[i];
    const end = points[i + 1];
    if (start >= end) continue;
    const chunk = text.slice(start, end);
    const inKw = isInside(kwRanges, start);
    const inSearch = isInside(searchRanges, start);
    if (inSearch && inKw) {
      out.push(
        <mark key={i} className="qs-mark">
          <strong className="question-keyword-highlight">{chunk}</strong>
        </mark>,
      );
    } else if (inSearch) {
      out.push(
        <mark key={i} className="qs-mark">
          {chunk}
        </mark>,
      );
    } else if (inKw) {
      out.push(
        <strong key={i} className="question-keyword-highlight">
          {chunk}
        </strong>,
      );
    } else {
      out.push(chunk);
    }
  }
  return <>{out}</>;
};
