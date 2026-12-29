import React, { memo, useMemo, useState } from 'react';
import { AlertTriangle, ArrowUpRight, Check } from 'lucide-react';
import {
  getDisplayAnswers,
  highlightRanges,
  resolveImages,
  splitCodeBlocks,
} from '../utils/questionSearch';
import { QuestionHighlightedText } from './QuestionHighlightedText';
import { highlightAnswerDiffs } from '../utils/highlightDiffs';
import type { SearchEntry, SearchToken } from '../utils/questionSearch';

const OPTION_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

/** Bôi đậm các từ khóa trùng khớp (không phân biệt hoa/thường & dấu). */
export const HighlightedText: React.FC<{ text: string; tokens: SearchToken[] }> = ({ text, tokens }) => {
  const ranges = highlightRanges(text, tokens);
  if (ranges.length === 0) return <>{text}</>;
  const out: React.ReactNode[] = [];
  let pos = 0;
  ranges.forEach(([start, end], i) => {
    if (start > pos) out.push(text.slice(pos, start));
    out.push(
      <mark key={i} className="qs-mark">
        {text.slice(start, end)}
      </mark>,
    );
    pos = end;
  });
  if (pos < text.length) out.push(text.slice(pos));
  return <>{out}</>;
};

export interface QuestionLookupCardProps {
  entry: SearchEntry;
  tokens: SearchToken[];
  /** Có hiện tag tên bộ đề ở góc trái hay không (ẩn khi đang ở trang Tra câu của 1 bộ đề cố định) */
  showQuizTag?: boolean;
  /** Có tô xanh đáp án đúng hay không (mặc định true) */
  showCorrectAnswer?: boolean;
  /** Nhãn nhỏ khi hiển thị kết quả gần đúng (vd "Khớp 4/5") */
  matchBadge?: string;
  canJump?: boolean;
  onJump?: (questionId: string) => void;
  /** Chỉ số thứ tự trong danh sách tra cứu (dùng để điều hướng ^ / v trên điện thoại) */
  lookupIndex?: number;
  /** Làm nổi bật nhẹ thẻ đang được chọn khi nhảy bằng nút ^ / v */
  isActiveResult?: boolean;
}

export const QuestionLookupCard = memo(function QuestionLookupCard({
  entry,
  tokens,
  showQuizTag = true,
  showCorrectAnswer = true,
  matchBadge,
  canJump = false,
  onJump,
  lookupIndex,
  isActiveResult = false,
}: QuestionLookupCardProps) {
  const q = entry.question;
  const [zoomed, setZoomed] = useState(false);
  const images = useMemo(() => resolveImages(q), [q]);
  const answers = useMemo(() => (entry.isVocab ? [] : getDisplayAnswers(q)), [entry.isVocab, q]);
  const diffHighlighted = useMemo(
    () => (tokens.length === 0 && answers.length > 0 ? highlightAnswerDiffs(answers) : null),
    [tokens.length, answers],
  );
  const segments = useMemo(() => splitCodeBlocks(entry.plainQuestion), [entry.plainQuestion]);

  return (
    <article
      className={`qs-card ${isActiveResult ? 'qs-card-active' : ''}`.trim()}
      data-lookup-idx={lookupIndex}
    >
      <header className="qs-card-head">
        {showQuizTag ? (
          <span className="qs-quiz-tag">{entry.quizTitle}</span>
        ) : (
          <span className="qs-q-label qs-q-label-main">
            <HighlightedText text={entry.label} tokens={tokens} />
          </span>
        )}
        <div className="qs-card-head-right">
          {matchBadge && <span className="qs-match-badge">{matchBadge}</span>}
          {showQuizTag && (
            <span className="qs-q-label">
              <HighlightedText text={entry.label} tokens={tokens} />
            </span>
          )}
          {canJump && onJump && (
            <button
              type="button"
              className="qs-jump-btn"
              onClick={() => onJump(q.id)}
              aria-label={`Đi tới ${entry.label}`}
            >
              Mở câu <ArrowUpRight size={13} />
            </button>
          )}
        </div>
      </header>

      {entry.isVocab ? (
        <div className="qs-vocab">
          <div className="qs-vocab-term">
            <HighlightedText text={q.term || ''} tokens={tokens} />
            {q.ipa && <span className="qs-ipa">{q.ipa}</span>}
          </div>
          {showCorrectAnswer && (
            <div className="qs-vocab-def">
              <span className="qs-arrow">→</span>
              <HighlightedText text={q.definition || ''} tokens={tokens} />
            </div>
          )}
        </div>
      ) : (
        <>
          {q.needsReview && (
            <div className="qs-warn">
              <AlertTriangle size={14} />
              <span>Cần kiểm tra lại: {q.needsReview}</span>
            </div>
          )}

          <div className="qs-question">
            {segments.map((seg, i) =>
              seg.code ? (
                <pre key={i} className="qs-code">
                  <code>
                    <HighlightedText text={seg.text} tokens={tokens} />
                  </code>
                </pre>
              ) : (
                <p key={i}>
                  <QuestionHighlightedText text={seg.text.trim()} tokens={tokens} keywords={q.keywords} />
                </p>
              ),
            )}
          </div>

          {images.length > 0 && (
            <div className="qs-images">
              {images.map((src, i) => (
                <button
                  key={src + i}
                  type="button"
                  className={`qs-img-btn ${zoomed ? 'zoomed' : ''}`}
                  onClick={() => setZoomed(z => !z)}
                  aria-label={zoomed ? 'Thu nhỏ hình' : 'Phóng to hình'}
                >
                  <img src={src} alt={`Hình minh họa ${entry.label}`} loading="lazy" />
                </button>
              ))}
            </div>
          )}

          {answers.length > 0 && (
            <ul className="qs-answers">
              {answers.map((a, idx) => {
                const isCorrect = showCorrectAnswer && a.correct;
                const optLabel = OPTION_LABELS[idx] || String(idx + 1);
                return (
                  <li key={a.id} className={`qs-answer ${isCorrect ? 'correct' : ''}`}>
                    <span className="qs-answer-mark" aria-hidden="true">
                      {isCorrect ? <Check size={14} strokeWidth={3} /> : optLabel}
                    </span>
                    <span className="qs-answer-text">
                      {diffHighlighted ? diffHighlighted[idx] : <HighlightedText text={a.text} tokens={tokens} />}
                      {isCorrect && <span className="qs-sr-only"> (đáp án đúng)</span>}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </article>
  );
});

export default QuestionLookupCard;
