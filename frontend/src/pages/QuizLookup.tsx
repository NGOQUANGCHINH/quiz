import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUp,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Search,
  X,
} from 'lucide-react';
import { api } from '../utils/api';
import { buildEntriesForQuiz, resolveImages, searchEntries } from '../utils/questionSearch';
import type { SearchEntry, SearchHit, SearchToken } from '../utils/questionSearch';
import type { Quiz } from '../types';
import QuestionLookupCard from '../components/QuestionLookupCard';
import MobileFloatingSearchBar from '../components/MobileFloatingSearchBar';

const PAGE_SIZE = 35;
const EMPTY_TOKENS: SearchToken[] = [];

export default function QuizLookup() {
  const { quizId = '' } = useParams<{ quizId: string }>();
  return <QuizLookupInner key={quizId} quizId={quizId} />;
}

function QuizLookupInner({ quizId }: { quizId: string }) {
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [showCorrectAnswer, setShowCorrectAnswer] = useState(true);
  const [hideNeedsReview, setHideNeedsReview] = useState(false);
  const [imageFilter, setImageFilter] = useState<'all' | 'with-image' | 'without-image'>('all');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [highlightIdx, setHighlightIdx] = useState<number | null>(null);
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 1023px)').matches : false,
  );

  const inputRef = useRef<HTMLInputElement | null>(null);
  const mobileInputRef = useRef<HTMLInputElement | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const pendingJumpIdxRef = useRef<number | null>(null);
  const manualScrollRef = useRef(false);
  const programmaticTimerRef = useRef<number | null>(null);
  const deferredQuery = useDeferredValue(query);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 1023px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobileViewport(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    let active = true;
    api
      .getQuizById(quizId)
      .then(data => {
        if (active) setQuiz(data);
      })
      .catch(err => {
        console.error(err);
        if (active) {
          setError('Không thể tải bộ đề. Vui lòng kiểm tra lại kết nối hoặc file dữ liệu.');
        }
      });
    return () => {
      active = false;
    };
  }, [quizId]);

  // Theo dõi cuộn trên đúng vùng cuộn (vùng cuộn nội bộ trên điện thoại, window trên máy tính)
  useEffect(() => {
    const scrollEl = scrollAreaRef.current;

    const handleScroll = () => {
      const top = isMobileViewport && scrollEl ? scrollEl.scrollTop : window.scrollY;
      setShowScrollTop(prev => {
        const next = top > 420;
        return prev === next ? prev : next;
      });
      if (programmaticTimerRef.current === null) {
        manualScrollRef.current = true;
      }
    };

    if (isMobileViewport && scrollEl) {
      scrollEl.addEventListener('scroll', handleScroll, { passive: true });
    } else {
      window.addEventListener('scroll', handleScroll, { passive: true });
    }

    return () => {
      if (scrollEl) {
        scrollEl.removeEventListener('scroll', handleScroll);
      }
      window.removeEventListener('scroll', handleScroll);
      if (programmaticTimerRef.current !== null) {
        window.clearTimeout(programmaticTimerRef.current);
      }
    };
  }, [isMobileViewport, quiz]);

  const allEntries = useMemo<SearchEntry[]>(
    () => (quiz ? buildEntriesForQuiz(quiz) : []),
    [quiz],
  );

  const imageCount = useMemo(
    () => allEntries.filter(e => resolveImages(e.question).length > 0).length,
    [allEntries],
  );
  const nonImageCount = allEntries.length - imageCount;
  const canFilterByImage = imageCount > 0 && nonImageCount > 0;

  const imageFilteredEntries = useMemo<SearchEntry[]>(() => {
    if (!canFilterByImage || imageFilter === 'all') return allEntries;
    if (imageFilter === 'with-image') return allEntries.filter(e => resolveImages(e.question).length > 0);
    return allEntries.filter(e => resolveImages(e.question).length === 0);
  }, [allEntries, canFilterByImage, imageFilter]);

  const needsReviewCount = useMemo(
    () => imageFilteredEntries.filter(e => Boolean(e.question.needsReview)).length,
    [imageFilteredEntries],
  );
  const canFilterNeedsReview = needsReviewCount > 0 && needsReviewCount < imageFilteredEntries.length;

  const baseEntries = useMemo<SearchEntry[]>(
    () => (hideNeedsReview && canFilterNeedsReview ? imageFilteredEntries.filter(e => !e.question.needsReview) : imageFilteredEntries),
    [imageFilteredEntries, hideNeedsReview, canFilterNeedsReview],
  );

  const hasQuery = deferredQuery.trim().length > 0;
  const searchRes = useMemo(
    () => (hasQuery ? searchEntries(baseEntries, deferredQuery, 'all') : null),
    [baseEntries, deferredQuery, hasQuery],
  );

  const displayedHits: SearchHit[] = hasQuery && searchRes ? searchRes.hits : [];
  const displayedEntries: SearchEntry[] = hasQuery
    ? displayedHits.map(h => h.entry)
    : baseEntries;
  const activeTokens = hasQuery && searchRes ? searchRes.tokens : EMPTY_TOKENS;
  const visibleEntries = displayedEntries.slice(0, limit);
  const remaining = displayedEntries.length - visibleEntries.length;

  // Tự động tải thêm câu khi người dùng cuộn xuống gần cuối
  useEffect(() => {
    if (remaining <= 0 || !sentinelRef.current) return;
    const rootEl = isMobileViewport ? scrollAreaRef.current : null;
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0]?.isIntersecting) {
          setLimit(l => l + PAGE_SIZE);
        }
      },
      { root: rootEl, rootMargin: '460px' },
    );
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [remaining, limit, isMobileViewport, quiz]);

  const markProgrammaticScroll = useCallback((duration = 650) => {
    if (programmaticTimerRef.current !== null) {
      window.clearTimeout(programmaticTimerRef.current);
    }
    manualScrollRef.current = false;
    programmaticTimerRef.current = window.setTimeout(() => {
      programmaticTimerRef.current = null;
    }, duration);
  }, []);

  const scrollToCard = useCallback(
    (idx: number) => {
      const container = listRef.current;
      if (!container) return;
      const card = container.querySelector<HTMLElement>(`[data-lookup-idx="${idx}"]`);
      if (!card) return;
      markProgrammaticScroll(650);

      const scrollEl = scrollAreaRef.current;
      if (isMobileViewport && scrollEl) {
        const scrollRect = scrollEl.getBoundingClientRect();
        const cardRect = card.getBoundingClientRect();
        const targetTop = Math.max(0, scrollEl.scrollTop + (cardRect.top - scrollRect.top) - 12);
        scrollEl.scrollTo({ top: targetTop, behavior: 'smooth' });
      } else {
        const targetTop = Math.max(0, card.getBoundingClientRect().top + window.scrollY - 160);
        window.scrollTo({ top: targetTop, behavior: 'smooth' });
      }
    },
    [isMobileViewport, markProgrammaticScroll],
  );

  const getCurrentVisibleCardIdx = useCallback((): number => {
    const container = listRef.current;
    if (!container) return 0;
    const cards = container.querySelectorAll<HTMLElement>('[data-lookup-idx]');
    const scrollEl = scrollAreaRef.current;
    const anchorY = isMobileViewport && scrollEl ? scrollEl.getBoundingClientRect().top + 18 : 165;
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
  }, [isMobileViewport]);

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

  const scrollToTop = useCallback(
    (smooth = true) => {
      markProgrammaticScroll(smooth ? 550 : 120);
      const scrollEl = scrollAreaRef.current;
      if (isMobileViewport && scrollEl) {
        if (scrollEl.scrollTop > 0) {
          scrollEl.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
        }
      } else if (window.scrollY > 0) {
        window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
      }
    },
    [isMobileViewport, markProgrammaticScroll],
  );

  const changeQuery = (value: string) => {
    setQuery(value);
    setLimit(PAGE_SIZE);
    setActiveIdx(0);
    setHighlightIdx(null);
    const scrollEl = scrollAreaRef.current;
    if (isMobileViewport && scrollEl) {
      if (scrollEl.scrollTop > 40) {
        markProgrammaticScroll(150);
        scrollEl.scrollTop = 0;
      }
    } else if (window.scrollY > 80) {
      scrollToTop(false);
    }
  };

  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
        <AlertTriangle size={48} color="var(--wrong-color)" style={{ marginBottom: '1rem' }} />
        <h3 style={{ color: 'var(--wrong-color)' }}>{error}</h3>
        <Link to="/" className="btn btn-primary" style={{ marginTop: '1rem' }}>
          Quay lại trang chủ
        </Link>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 1rem', color: 'var(--text-secondary)' }}>
        <div className="spinner" style={{ margin: '0 auto 1rem' }} />
        Đang tải danh sách câu hỏi…
      </div>
    );
  }

  const mobileCounterText = hasQuery
    ? displayedEntries.length === 0
      ? '0'
      : `${Math.min(activeIdx + 1, displayedEntries.length)}/${displayedEntries.length}`
    : null;

  return (
    <div className="ql-page">
      <div ref={scrollAreaRef} className="ql-scroll-area">
        {/* Thanh tiêu đề & bộ lọc (trên máy tính có kèm thanh tìm kiếm ghim trên cùng; trên điện thoại tìm kiếm nổi ở đáy màn hình) */}
        <div className="ql-sticky-bar">
          <div className="ql-top-row">
            <Link to={`/setup/${quiz.id}`} className="ql-back-btn" aria-label="Quay lại cấu hình bài thi">
              <ArrowLeft size={16} />
              <span>Quay lại</span>
            </Link>
            <h2 className="ql-title" title={quiz.title}>
              {quiz.title}
            </h2>
            <span className={`ql-count-pill ${hasQuery ? 'filtered' : ''}`}>
              {displayedEntries.length} / {baseEntries.length}
            </span>
          </div>

          <label className="ql-search-wrap ql-search-desktop-only">
            <Search size={18} className="qs-input-icon" aria-hidden="true" />
            <input
              ref={inputRef}
              type="search"
              className="qs-input"
              value={query}
              onChange={e => changeQuery(e.target.value)}
              placeholder="Nhập từ trong câu hỏi, đáp án hoặc số câu…"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              aria-label="Tìm kiếm câu hỏi trong bộ đề"
            />
            {query && (
              <button
                type="button"
                className="qs-clear"
                onClick={() => {
                  changeQuery('');
                  inputRef.current?.focus();
                }}
                aria-label="Xóa từ khóa tìm kiếm"
              >
                <X size={16} />
              </button>
            )}
          </label>

          <div className="ql-tools-row">
            <button
              type="button"
              className={`ql-tool-chip ${showCorrectAnswer ? 'active' : ''}`}
              onClick={() => setShowCorrectAnswer(v => !v)}
            >
              {showCorrectAnswer ? <Eye size={14} /> : <EyeOff size={14} />}
              <span>{showCorrectAnswer ? 'Đang hiện đáp án' : 'Đang ẩn đáp án'}</span>
            </button>

            {canFilterByImage && (
              <>
                <button
                  type="button"
                  className={`ql-tool-chip ${imageFilter === 'with-image' ? 'active' : ''}`}
                  onClick={() => {
                    setImageFilter(v => (v === 'with-image' ? 'all' : 'with-image'));
                    setLimit(PAGE_SIZE);
                    setActiveIdx(0);
                    setHighlightIdx(null);
                  }}
                >
                  <ImageIcon size={14} />
                  <span>Có hình ({imageCount})</span>
                </button>
                <button
                  type="button"
                  className={`ql-tool-chip ${imageFilter === 'without-image' ? 'active' : ''}`}
                  onClick={() => {
                    setImageFilter(v => (v === 'without-image' ? 'all' : 'without-image'));
                    setLimit(PAGE_SIZE);
                    setActiveIdx(0);
                    setHighlightIdx(null);
                  }}
                >
                  <span>Không hình ({nonImageCount})</span>
                </button>
              </>
            )}

            {canFilterNeedsReview && (
              <button
                type="button"
                className={`ql-tool-chip ${hideNeedsReview ? 'active' : ''}`}
                onClick={() => {
                  setHideNeedsReview(v => !v);
                  setLimit(PAGE_SIZE);
                  setActiveIdx(0);
                  setHighlightIdx(null);
                }}
              >
                <AlertTriangle size={14} />
                <span>Ẩn câu cần kiểm tra ({needsReviewCount})</span>
              </button>
            )}

            {(hasQuery || imageFilter !== 'all') && (
              <button
                type="button"
                className="ql-reset-link"
                onClick={() => {
                  changeQuery('');
                  setImageFilter('all');
                }}
              >
                Hiện tất cả
              </button>
            )}
          </div>
        </div>

        {/* Danh sách câu hỏi từ đầu đến cuối — tự động ẩn các câu không khớp thanh tìm kiếm */}
        <div ref={listRef} className="ql-list">
          {hasQuery && searchRes?.isPartialFallback && displayedEntries.length > 0 && (
            <div className="ql-fallback-banner">
              Không có câu khớp đủ 100% từ khóa — đang gợi ý <strong>{displayedEntries.length}</strong> câu gần giống
              nhất.
            </div>
          )}
          {displayedEntries.length === 0 ? (
            <div className="ql-empty">
              <p>
                Không tìm thấy câu nào chứa <strong>“{deferredQuery.trim()}”</strong> trong bộ đề này.
              </p>
              <button type="button" className="qs-switch-all-btn" onClick={() => changeQuery('')}>
                Hiện lại tất cả {baseEntries.length} câu
              </button>
            </div>
          ) : (
            <>
              {visibleEntries.map((entry, idx) => {
                const hit = hasQuery ? displayedHits[idx] : undefined;
                const matchBadge =
                  hit && !hit.isFullMatch ? `Khớp ${hit.matchedCount}/${hit.totalTokens}` : undefined;
                return (
                  <QuestionLookupCard
                    key={entry.key}
                    entry={entry}
                    tokens={activeTokens}
                    showQuizTag={false}
                    showCorrectAnswer={showCorrectAnswer}
                    matchBadge={matchBadge}
                    lookupIndex={idx}
                    isActiveResult={highlightIdx === idx}
                  />
                );
              })}

              {remaining > 0 && (
                <>
                  <div ref={sentinelRef} style={{ height: 1 }} aria-hidden="true" />
                  <button
                    type="button"
                    className="qs-more"
                    onClick={() => setLimit(l => l + PAGE_SIZE)}
                  >
                    Hiện thêm {Math.min(PAGE_SIZE, remaining)} câu (còn {remaining})
                  </button>
                </>
              )}
            </>
          )}
        </div>
      </div>

      <button
        type="button"
        className={`ql-scroll-top ${showScrollTop ? 'visible' : ''}`}
        onClick={() => scrollToTop(true)}
        aria-label="Cuộn lên đầu trang"
        aria-hidden={!showScrollTop}
        tabIndex={showScrollTop ? 0 : -1}
        title="Lên đầu trang"
      >
        <ArrowUp size={20} />
      </button>

      {/* Thanh tìm kiếm kính mờ nổi ở đáy màn hình cho điện thoại (<= 1023px) */}
      <MobileFloatingSearchBar
        value={query}
        onChange={changeQuery}
        onClear={() => changeQuery('')}
        placeholder="Tìm câu hỏi…"
        ariaLabel="Tìm kiếm câu hỏi trong bộ đề"
        inputRef={mobileInputRef}
        counterText={mobileCounterText}
        canStep={displayedEntries.length > 0}
        onPrev={() => stepResult(-1)}
        onNext={() => stepResult(1)}
      />
    </div>
  );
}
