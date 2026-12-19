import React, {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { History, Loader2, Search, X } from 'lucide-react';
import { loadSearchIndex, resetSearchIndex, searchEntries } from '../utils/questionSearch';
import type { SearchEntry, SearchHit, SearchIndex, SearchToken } from '../utils/questionSearch';
import QuestionLookupCard from './QuestionLookupCard';

const PAGE_SIZE = 30;
const RECENT_KEY = 'quiz-question-search-recent';
const RECENT_MAX = 8;
const EMPTY_TOKENS: SearchToken[] = [];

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
  const sentinelRef = useRef<HTMLDivElement | null>(null);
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

  // Khi người dùng bấm Update hoặc có bộ đề mới được thêm vào, làm mới chỉ mục tìm kiếm ngay
  useEffect(() => {
    const onGlobalUpdate = () => {
      resetSearchIndex();
      if (open || status === 'ready') {
        startLoading();
      } else {
        setStatus('idle');
      }
    };
    window.addEventListener('global-update', onGlobalUpdate);
    return () => window.removeEventListener('global-update', onGlobalUpdate);
  }, [open, status, startLoading]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const hasQuery = deferredQuery.trim().length > 0;

  // Khi chưa nhập từ khóa: hiện toàn bộ danh sách câu từ đầu đến cuối của bộ đề đang chọn
  const browseEntries = useMemo<SearchEntry[]>(() => {
    if (!index) return [];
    if (quizId === 'all') return index.entries;
    return index.entries.filter(e => e.quizId === quizId);
  }, [index, quizId]);

  const perQuizAll = useMemo<Record<string, number>>(() => {
    if (!index) return {};
    const counts: Record<string, number> = {};
    for (const e of index.entries) {
      counts[e.quizId] = (counts[e.quizId] || 0) + 1;
    }
    return counts;
  }, [index]);

  const result = useMemo(
    () => (index && hasQuery ? searchEntries(index.entries, deferredQuery, quizId) : null),
    [index, hasQuery, deferredQuery, quizId],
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

  const displayedHits: SearchHit[] = hasQuery && result ? result.hits : [];
  const displayedEntries: SearchEntry[] = hasQuery
    ? displayedHits.map(h => h.entry)
    : browseEntries;
  const activeTokens = hasQuery && result ? result.tokens : EMPTY_TOKENS;
  const visibleEntries = displayedEntries.slice(0, limit);
  const remaining = displayedEntries.length - visibleEntries.length;

  // Tự động tải thêm câu khi cuộn xuống gần cuối danh sách
  useEffect(() => {
    if (!open || remaining <= 0 || !sentinelRef.current || !bodyRef.current) return;
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0]?.isIntersecting) {
          setLimit(l => l + PAGE_SIZE);
        }
      },
      { root: bodyRef.current, rootMargin: '320px' },
    );
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [open, remaining, limit]);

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

  const isStale = query !== deferredQuery;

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
            placeholder="Gõ từ trong câu hỏi, đáp án hoặc số câu…"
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
            Tất cả ({hasQuery && result ? result.total : index.entries.length})
          </button>
          {orderedQuizzes
            .filter(qz => !hasQuery || !result || (result.perQuiz[qz.id] || 0) > 0 || qz.id === quizId)
            .map(qz => {
              const count = hasQuery && result ? (result.perQuiz[qz.id] || 0) : (perQuizAll[qz.id] || 0);
              return (
                <button
                  key={qz.id}
                  type="button"
                  role="tab"
                  aria-selected={quizId === qz.id}
                  className={`qs-chip ${quizId === qz.id ? 'active' : ''}`}
                  onClick={() => pickQuiz(qz.id)}
                >
                  {qz.title} ({count})
                </button>
              );
            })}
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

        {status === 'ready' && (
          <>
            {!hasQuery && recent.length > 0 && (
              <div className="qs-recent-strip">
                <span className="qs-recent-label">
                  <History size={13} /> Gần đây:
                </span>
                {recent.map(r => (
                  <button key={r} type="button" className="qs-chip qs-chip-sm" onClick={() => changeQuery(r)}>
                    {r}
                  </button>
                ))}
                <button type="button" className="qs-recent-clear" onClick={clearRecent}>
                  Xóa
                </button>
              </div>
            )}

            <div className="qs-summary">
              {hasQuery && result ? (
                result.hits.length > 0 ? (
                  result.isPartialFallback ? (
                    <>
                      Gợi ý <strong>{result.hits.length}</strong> câu gần giống nhất (tự bỏ qua từ thừa / lỗi gõ)
                    </>
                  ) : (
                    <>
                      Hiện <strong>{result.hits.length}</strong> / {browseEntries.length} câu khớp
                      {quizId !== 'all' && result.total !== result.hits.length
                        ? ` (tổng ${result.total} ở mọi bộ đề)`
                        : ''}
                    </>
                  )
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
                )
              ) : (
                <>
                  Danh sách <strong>{browseEntries.length.toLocaleString('vi-VN')}</strong> câu (từ đầu đến cuối) · Gõ
                  từ khóa để lọc
                </>
              )}
            </div>

            {visibleEntries.map((entry, idx) => {
              const hit = hasQuery ? displayedHits[idx] : undefined;
              const matchBadge =
                hit && !hit.isFullMatch ? `Khớp ${hit.matchedCount}/${hit.totalTokens}` : undefined;
              const canJump = Boolean(
                activeQuizId &&
                activeQuizId === entry.quizId &&
                activeQuestionIds?.has(entry.question.id),
              );
              return (
                <QuestionLookupCard
                  key={entry.key}
                  entry={entry}
                  tokens={activeTokens}
                  showQuizTag={quizId === 'all'}
                  matchBadge={matchBadge}
                  canJump={canJump}
                  onJump={handleJump}
                />
              );
            })}

            {remaining > 0 && (
              <>
                <div ref={sentinelRef} style={{ height: 1 }} aria-hidden="true" />
                <button type="button" className="qs-more" onClick={() => setLimit(l => l + PAGE_SIZE)}>
                  Hiện thêm {Math.min(PAGE_SIZE, remaining)} câu (còn {remaining})
                </button>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default QuestionSearchSheet;
