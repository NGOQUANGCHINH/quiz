import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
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

  const inputRef = useRef<HTMLInputElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const deferredQuery = useDeferredValue(query);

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

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 420);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0]?.isIntersecting) {
          setLimit(l => l + PAGE_SIZE);
        }
      },
      { rootMargin: '420px' },
    );
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [remaining, limit]);

  const changeQuery = (value: string) => {
    setQuery(value);
    setLimit(PAGE_SIZE);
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

  const isStale = query !== deferredQuery;

  return (
    <div className="ql-page">
      {/* Thanh tiêu đề & tìm kiếm ghim cố định ở trên cùng khi cuộn */}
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

        <label className="ql-search-wrap">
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
      <div className={`ql-list ${isStale ? 'stale' : ''}`}>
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

      {showScrollTop && (
        <button
          type="button"
          className="ql-scroll-top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Cuộn lên đầu trang"
          title="Lên đầu trang"
        >
          <ArrowUp size={20} />
        </button>
      )}
    </div>
  );
}
