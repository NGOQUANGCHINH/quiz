import React, {
  memo,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AlertTriangle, ArrowUpRight, Check, History, Loader2, Search, X } from 'lucide-react';
import {
  getDisplayAnswers,
  highlightRanges,
  loadSearchIndex,
  resolveImages,
  searchEntries,
  splitCodeBlocks,
} from '../utils/questionSearch';
import type { SearchHit, SearchIndex, SearchToken } from '../utils/questionSearch';

const PAGE_SIZE = 30;
const RECENT_KEY = 'quiz-question-search-recent';
const RECENT_MAX = 8;

const readRecent = (): string[] => {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string').slice(0, RECENT_MAX) : [];
  } catch {
    return [];
  }
};

const writeRecent = (list: string[]) => {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(list));
  } catch {
    /* bỏ qua nếu bộ nhớ đầy / chế độ riêng tư */
  }
};

/** Bôi đậm các từ khóa trùng khớp (không phân biệt hoa/thường & dấu). */
const Highlighted: React.FC<{ text: string; tokens: SearchToken[] }> = ({ text, tokens }) => {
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

interface ResultCardProps {
  hit: SearchHit;
  tokens: SearchToken[];
  canJump: boolean;
  onJump?: (questionId: string) => void;
}

const ResultCard = memo(function ResultCard({ hit, tokens, canJump, onJump }: ResultCardProps) {
  const { entry } = hit;
  const q = entry.question;
  const [zoomed, setZoomed] = useState(false);
  const images = useMemo(() => resolveImages(q), [q]);
  const answers = useMemo(() => (entry.isVocab ? [] : getDisplayAnswers(q)), [entry.isVocab, q]);
  const segments = useMemo(() => splitCodeBlocks(entry.plainQuestion), [entry.plainQuestion]);

  return (
    <article className="qs-card">
      <header className="qs-card-head">
        <span className="qs-quiz-tag">{entry.quizTitle}</span>
        <div className="qs-card-head-right">
          <span className="qs-q-label">{entry.label}</span>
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
            <Highlighted text={q.term || ''} tokens={tokens} />
            {q.ipa && <span className="qs-ipa">{q.ipa}</span>}
          </div>
          <div className="qs-vocab-def">
            <span className="qs-arrow">→</span>
            <Highlighted text={q.definition || ''} tokens={tokens} />
          </div>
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
                    <Highlighted text={seg.text} tokens={tokens} />
                  </code>
                </pre>
              ) : (
                <p key={i}>
                  <Highlighted text={seg.text.trim()} tokens={tokens} />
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
              {answers.map(a => (
                <li key={a.id} className={`qs-answer ${a.correct ? 'correct' : ''}`}>
                  <span className="qs-answer-mark" aria-hidden="true">
                    {a.correct ? <Check size={15} strokeWidth={3} /> : null}
                  </span>
                  <span className="qs-answer-text">
                    <Highlighted text={a.text} tokens={tokens} />
                    {a.correct && <span className="qs-sr-only"> (đáp án đúng)</span>}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </article>
  );
});

interface QuestionSearchSheetProps {
  open: boolean;
  onClose: () => void;
  /** Bộ đề mặc định khi mở (vd đang làm Data Mining -> chọn sẵn Data Mining) */
  defaultQuizId?: string | null;
  activeQuizId?: string | null;
  activeQuestionIds?: Set<string> | null;
  onJumpToQuestion?: (questionId: string) => void;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}

export const QuestionSearchSheet: React.FC<QuestionSearchSheetProps> = ({
  open,
  onClose,
  defaultQuizId,
  activeQuizId,
  activeQuestionIds,
  onJumpToQuestion,
  inputRef: externalInputRef,
}) => {
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [index, setIndex] = useState<SearchIndex | null>(null);
  const [query, setQuery] = useState('');
  const [quizId, setQuizId] = useState<string>(defaultQuizId || 'all');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [recent, setRecent] = useState<string[]>(readRecent);
  const internalInputRef = useRef<HTMLInputElement | null>(null);
  const inputRef = externalInputRef || internalInputRef;
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const lastContextQuizRef = useRef<string>(defaultQuizId || 'all');
  const deferredQuery = useDeferredValue(query);

  const startLoading = useCallback(() => {
    setStatus('loading');
    loadSearchIndex()
      .then(idx => {
        setIndex(idx);
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  }, []);

  useEffect(() => {
    if (!open) return;
    if (status === 'idle') startLoading();
    const targetQuiz = defaultQuizId || 'all';
    if (lastContextQuizRef.current !== targetQuiz) {
      lastContextQuizRef.current = targetQuiz;
      setQuizId(targetQuiz);
      setLimit(PAGE_SIZE);
    }
    const t = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, defaultQuizId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const result = useMemo(
    () => (index ? searchEntries(index.entries, deferredQuery, quizId) : null),
    [index, deferredQuery, quizId],
  );

  // Đưa bộ đề đang làm (hoặc đang chọn) lên ngay sau nút "Tất cả" để dễ bấm trên màn hình nhỏ
  const orderedQuizzes = useMemo(() => {
    if (!index) return [];
    const pinId = activeQuizId || (quizId !== 'all' ? quizId : null);
    if (!pinId) return index.quizzes;
    const pinned = index.quizzes.find(q => q.id === pinId);
    if (!pinned) return index.quizzes;
    return [pinned, ...index.quizzes.filter(q => q.id !== pinId)];
  }, [index, activeQuizId, quizId]);

  // Tự lưu từ khóa đã tra (khi dừng gõ và có kết quả) để lần sau bấm lại cho nhanh.
  useEffect(() => {
    const text = deferredQuery.trim();
    if (!result || text.length < 2 || result.total === 0) return;
    const t = window.setTimeout(() => {
      setRecent(prev => {
        const next = [text, ...prev.filter(x => x.toLowerCase() !== text.toLowerCase())].slice(0, RECENT_MAX);
        writeRecent(next);
        return next;
      });
    }, 1500);
    return () => window.clearTimeout(t);
  }, [deferredQuery, result]);

  const changeQuery = (value: string) => {
    setQuery(value);
    setLimit(PAGE_SIZE);
    bodyRef.current?.scrollTo({ top: 0 });
  };

  const pickQuiz = (id: string) => {
    setQuizId(id);
    setLimit(PAGE_SIZE);
    bodyRef.current?.scrollTo({ top: 0 });
  };

  const clearRecent = () => {
    setRecent([]);
    writeRecent([]);
  };

  const handleJump = useCallback(
    (questionId: string) => {
      onJumpToQuestion?.(questionId);
      onClose();
    },
    [onJumpToQuestion, onClose],
  );

  const hasQuery = deferredQuery.trim().length > 0;
  const isStale = query !== deferredQuery;
  const visibleHits = result ? result.hits.slice(0, limit) : [];
  const remaining = result ? result.hits.length - visibleHits.length : 0;

  return (
    <div
      className={`qs-overlay ${open ? 'open' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Tra cứu câu hỏi và đáp án"
      aria-hidden={!open}
    >
      <div className="qs-topbar">
        <label className="qs-input-wrap">
          <Search size={18} className="qs-input-icon" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            className="qs-input"
            value={query}
            onChange={e => changeQuery(e.target.value)}
            placeholder="Gõ từ trong câu hỏi hoặc đáp án…"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-label="Từ khóa tra cứu"
          />
          {query && (
            <button
              type="button"
              className="qs-clear"
              onClick={() => {
                changeQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Xóa từ khóa"
            >
              <X size={16} />
            </button>
          )}
        </label>
        <button type="button" className="qs-close" onClick={onClose}>
          Đóng
        </button>
      </div>

      {index && index.quizzes.length > 1 && (
        <div className="qs-filters" role="tablist" aria-label="Lọc theo bộ đề">
          <button
            type="button"
            role="tab"
            aria-selected={quizId === 'all'}
            className={`qs-chip ${quizId === 'all' ? 'active' : ''}`}
            onClick={() => pickQuiz('all')}
          >
            Tất cả{hasQuery && result ? ` (${result.total})` : ''}
          </button>
          {orderedQuizzes
            .filter(qz => !hasQuery || !result || (result.perQuiz[qz.id] || 0) > 0 || qz.id === quizId)
            .map(qz => (
              <button
                key={qz.id}
                type="button"
                role="tab"
                aria-selected={quizId === qz.id}
                className={`qs-chip ${quizId === qz.id ? 'active' : ''}`}
                onClick={() => pickQuiz(qz.id)}
              >
                {qz.title}
                {hasQuery && result ? ` (${result.perQuiz[qz.id] || 0})` : ''}
              </button>
            ))}
        </div>
      )}

      <div className={`qs-body ${isStale ? 'stale' : ''}`} ref={bodyRef}>
        {status === 'loading' && (
          <div className="qs-state">
            <Loader2 size={22} className="qs-spin" />
            <p>Đang tải toàn bộ câu hỏi…</p>
          </div>
        )}

        {status === 'error' && (
          <div className="qs-state">
            <p>Không tải được dữ liệu câu hỏi. Kiểm tra mạng rồi thử lại.</p>
            <button type="button" className="qs-retry" onClick={startLoading}>
              Thử lại
            </button>
          </div>
        )}

        {status === 'ready' && !hasQuery && (
          <div className="qs-intro">
            <p className="qs-intro-title">Tra nhanh đáp án</p>
            <p className="qs-intro-text">
              Gõ vài từ có trong <strong>câu hỏi</strong> hoặc <strong>đáp án</strong>. Không cần gõ dấu, gõ nhiều
              từ thì câu phải chứa đủ các từ đó.
            </p>
            {index && (
              <p className="qs-intro-meta">
                Đang tra trong {index.entries.length.toLocaleString('vi-VN')} câu của {index.quizzes.length} bộ đề.
              </p>
            )}
            {recent.length > 0 && (
              <div className="qs-recent">
                <div className="qs-recent-head">
                  <span>
                    <History size={14} /> Đã tra gần đây
                  </span>
                  <button type="button" onClick={clearRecent}>
                    Xóa
                  </button>
                </div>
                <div className="qs-recent-list">
                  {recent.map(r => (
                    <button key={r} type="button" className="qs-chip" onClick={() => changeQuery(r)}>
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {status === 'ready' && hasQuery && result && (
          <>
            <div className="qs-summary">
              {result.hits.length > 0 ? (
                <>
                  Tìm thấy <strong>{result.hits.length}</strong> câu
                  {quizId !== 'all' && result.total !== result.hits.length ? ` (tổng ${result.total} ở mọi bộ đề)` : ''}
                </>
              ) : (
                <div className="qs-empty-wrap">
                  <span>
                    Không có câu nào chứa “{deferredQuery.trim()}”
                    {quizId !== 'all' && result.total > 0 ? ' trong bộ đề này' : ''}.
                    {quizId === 'all' || result.total === 0 ? ' Thử gõ ít từ hơn.' : ''}
                  </span>
                  {quizId !== 'all' && result.total > 0 && (
                    <button
                      type="button"
                      className="qs-switch-all-btn"
                      onClick={() => pickQuiz('all')}
                    >
                      Xem {result.total} câu ở tất cả bộ đề
                    </button>
                  )}
                </div>
              )}
            </div>

            {visibleHits.map(hit => {
              const canJump = Boolean(
                activeQuizId &&
                activeQuizId === hit.entry.quizId &&
                activeQuestionIds?.has(hit.entry.question.id),
              );
              return (
                <ResultCard
                  key={hit.entry.key}
                  hit={hit}
                  tokens={result.tokens}
                  canJump={canJump}
                  onJump={handleJump}
                />
              );
            })}

            {remaining > 0 && (
              <button type="button" className="qs-more" onClick={() => setLimit(l => l + PAGE_SIZE)}>
                Hiện thêm {Math.min(PAGE_SIZE, remaining)} câu (còn {remaining})
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default QuestionSearchSheet;
