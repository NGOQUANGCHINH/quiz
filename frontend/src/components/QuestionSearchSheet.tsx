import React, {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { History, Loader2 } from 'lucide-react';
import { loadSearchIndex, resetSearchIndex, searchEntries } from '../utils/questionSearch';
import type { SearchEntry, SearchHit, SearchIndex, SearchToken } from '../utils/questionSearch';
import QuestionLookupCard from './QuestionLookupCard';
import MobileFloatingSearchBar from './MobileFloatingSearchBar';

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
  const [activeIdx, setActiveIdx] = useState(0);
  const [highlightIdx, setHighlightIdx] = useState<number | null>(null);

  const internalInputRef = useRef<HTMLInputElement | null>(null);
  const inputRef = externalInputRef || internalInputRef;
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const lastContextQuizRef = useRef<string>(defaultQuizId || 'all');
  const pendingJumpIdxRef = useRef<number | null>(null);
  const manualScrollRef = useRef(false);
  const programmaticTimerRef = useRef<number | null>(null);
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
      setActiveIdx(0);
      setHighlightIdx(null);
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

  useEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    const onScroll = () => {
      if (programmaticTimerRef.current === null) {
        manualScrollRef.current = true;
      }
    };
    body.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      body.removeEventListener('scroll', onScroll);
      if (programmaticTimerRef.current !== null) {
        window.clearTimeout(programmaticTimerRef.current);
      }
    };
  }, []);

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

  const scrollToCard = useCallback((idx: number) => {
    const body = bodyRef.current;
    if (!body) return;
    const card = body.querySelector<HTMLElement>(`[data-lookup-idx="${idx}"]`);
    if (!card) return;
    if (programmaticTimerRef.current !== null) {
      window.clearTimeout(programmaticTimerRef.current);
    }
    manualScrollRef.current = false;
    const bodyRect = body.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();
    const targetTop = Math.max(0, body.scrollTop + (cardRect.top - bodyRect.top) - 10);
    body.scrollTo({ top: targetTop, behavior: 'smooth' });
    programmaticTimerRef.current = window.setTimeout(() => {
      programmaticTimerRef.current = null;
    }, 650);
  }, []);

  const getCurrentVisibleCardIdx = useCallback((): number => {
    const body = bodyRef.current;
    if (!body) return 0;
    const bodyRect = body.getBoundingClientRect();
    const anchorY = bodyRect.top + 14;
    const cards = body.querySelectorAll<HTMLElement>('[data-lookup-idx]');
    let bestIdx = 0;
    let bestDist = Number.POSITIVE_INFINITY;
    for (const el of cards) {
      const rect = el.getBoundingClientRect();
      if (rect.bottom < anchorY) continue;
      const dist = Math.abs(rect.top - anchorY);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = Number(el.dataset.lookupIdx || 0);
      }
      if (rect.top >= anchorY) break;
    }
    return bestIdx;
  }, []);

  useEffect(() => {
    if (pendingJumpIdxRef.current !== null && pendingJumpIdxRef.current < visibleEntries.length) {
      const targetIdx = pendingJumpIdxRef.current;
      pendingJumpIdxRef.current = null;
      scrollToCard(targetIdx);
    }
  }, [visibleEntries.length, scrollToCard]);

  const stepResult = useCallback(
    (delta: -1 | 1) => {
      const total = displayedEntries.length;
      if (total === 0) return;

      const baseIdx = manualScrollRef.current ? getCurrentVisibleCardIdx() : activeIdx;
      let nextIdx = baseIdx + delta;

      if (nextIdx >= total) {
        nextIdx = hasQuery ? 0 : total - 1;
      } else if (nextIdx < 0) {
        nextIdx = hasQuery && total <= 250 ? total - 1 : 0;
      }

      setActiveIdx(nextIdx);
      setHighlightIdx(nextIdx);

      if (nextIdx >= limit) {
        pendingJumpIdxRef.current = nextIdx;
        setLimit(Math.max(limit + PAGE_SIZE, nextIdx + PAGE_SIZE));
      } else {
        scrollToCard(nextIdx);
      }
    },
    [displayedEntries.length, activeIdx, hasQuery, limit, getCurrentVisibleCardIdx, scrollToCard],
  );

  const changeQuery = (value: string) => {
    setQuery(value);
    setLimit(PAGE_SIZE);
    setActiveIdx(0);
    setHighlightIdx(null);
    manualScrollRef.current = false;
    bodyRef.current?.scrollTo({ top: 0 });
  };

  const pickQuiz = (id: string) => {
    setQuizId(id);
    setLimit(PAGE_SIZE);
    setActiveIdx(0);
    setHighlightIdx(null);
    manualScrollRef.current = false;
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
  const counterText = hasQuery
    ? displayedEntries.length === 0
      ? '0'
      : `${Math.min(activeIdx + 1, displayedEntries.length)}/${displayedEntries.length}`
    : null;

  return (
    <div
      className={`qs-overlay ${open ? 'open' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Tra cứu câu hỏi và đáp án"
      aria-hidden={!open}
    >
      <div className="qs-topbar qs-topbar-compact">
        <div className="qs-topbar-title-wrap">
          <span className="qs-topbar-title">Tra cứu câu hỏi</span>
          {status === 'ready' && (
            <span className={`ql-count-pill ${hasQuery ? 'filtered' : ''}`}>
              {displayedEntries.length} / {browseEntries.length}
            </span>
          )}
        </div>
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
                  từ khóa bên dưới để lọc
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
                  lookupIndex={idx}
                  isActiveResult={highlightIdx === idx}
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

      {/* Thanh tìm kiếm kính mờ nổi ở đáy màn hình */}
      <MobileFloatingSearchBar
        value={query}
        onChange={changeQuery}
        onClear={() => changeQuery('')}
        onEmptyClear={onClose}
        placeholder="Tìm câu hỏi…"
        ariaLabel="Từ khóa tra cứu"
        inputRef={inputRef}
        counterText={counterText}
        canStep={displayedEntries.length > 0}
        onPrev={() => stepResult(-1)}
        onNext={() => stepResult(1)}
        active={open}
        className="mfs-dock-sheet"
      />
    </div>
  );
};

export default QuestionSearchSheet;
