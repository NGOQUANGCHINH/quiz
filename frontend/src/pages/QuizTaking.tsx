import { QuestionHighlightedText } from '../components/QuestionHighlightedText';
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import type { ProgressData, Question } from '../types';
import { api } from '../utils/api';
import { Bookmark, ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Send, AlertTriangle, ArrowLeft, ArrowRight, RefreshCw, Lightbulb, X, RotateCcw, Check, ArrowLeftRight, Volume2, Timer, Search } from 'lucide-react';
import classNames from 'classnames';
import { shuffleQuestions, shuffleAnswers } from '../utils/shuffle';
import { playGoogleVoice, preloadGoogleVoice, preloadGoogleVoices, stopAudio } from '../utils/tts';
import { highlightAnswerDiffs } from '../utils/highlightDiffs';
import { highlightKeywordsHtml } from '../utils/questionKeywords';

const LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];


const escapeHtml = (str: string) => {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
};

export const formatQuestionText = (text: string, customKeywords?: string[]) => {
  // Render code blocks with clean formatting and escaped HTML entities
  let html = text.replace(/```[a-z]*\n([\s\S]*?)\n?```/gi, (_match, code: string) => {
    const spans: string[] = [];
    const cleanCode = code.replace(/<span[^>]*>.*?<\/span>/gi, match => {
      spans.push(match);
      return `__INLINE_SPAN_${spans.length - 1}__`;
    });
    let escapedCode = escapeHtml(cleanCode.trimEnd());
    escapedCode = escapedCode.replace(/__INLINE_SPAN_(\d+)__/g, (_, idx) => spans[parseInt(idx, 10)]);
    return `<pre class="code-block"><code>${escapedCode}</code></pre>`;
  });

  // Bảo vệ cả code blocks VÀ các thẻ <span style='...'> đã có (vẫn bôi đỏ từ khóa bên trong span)
  const codeBlocks: string[] = [];
  html = html.replace(/<pre class="code-block"><code>[\s\S]*?<\/code><\/pre>/gi, match => {
    codeBlocks.push(match);
    return `__CODE_BLOCK_${codeBlocks.length - 1}__`;
  });
  // Bảo vệ span đã có (cả single-quote và double-quote variants), không escape lại nội dung đã encode
  html = html.replace(
    /(<span\s+style=['"][^'"]*['"]>)([\s\S]*?)(<\/span>)/gi,
    (_match, openTag: string, inner: string, closeTag: string) => {
      codeBlocks.push(`${openTag}${highlightKeywordsHtml(inner, customKeywords)}${closeTag}`);
      return `__CODE_BLOCK_${codeBlocks.length - 1}__`;
    },
  );

  // Escape các ký tự HTML đặc biệt (<, >, &) ngoài code block để biểu thức như 0<i<n hoặc <n hiển thị chuẩn xác
  html = escapeHtml(html);

  // Bôi đỏ & in đậm từ khóa quan trọng trong phần text thường (ưu tiên từ khóa riêng của câu nếu có)
  html = highlightKeywordsHtml(html, customKeywords);

  // Khôi phục lại tất cả protected blocks
  html = html.replace(/__CODE_BLOCK_(\d+)__/g, (_, index) => {
    return codeBlocks[parseInt(index, 10)];
  });

  return html;
};

/**
 * Tìm chỉ số câu hỏi CHƯA LÀM tiếp theo (ưu tiên tìm từ sau `fromIndex` đến cuối,
 * nếu không còn thì vòng lại tìm từ đầu đến trước `fromIndex`).
 * Trả về -1 nếu tất cả câu hỏi đều đã được trả lời.
 */
const findNextUnansweredIndex = (
  questions: Question[],
  answers: Record<string, string>,
  fromIndex: number
): number => {
  const total = questions.length;
  for (let i = fromIndex + 1; i < total; i++) {
    if (!answers[questions[i].id]) {
      return i;
    }
  }
  for (let i = 0; i < fromIndex; i++) {
    if (!answers[questions[i].id]) {
      return i;
    }
  }
  return -1;
};


export interface ActiveQuizSessionInfo {
  quizId: string;
  questionIds: Set<string>;
  jumpToQuestion: (questionId: string) => void;
}

interface QuizTakingProps {
  onOpenSearch?: (quizId?: string | null) => void;
  onSessionChange?: (session: ActiveQuizSessionInfo | null) => void;
}

export default function QuizTaking({ onOpenSearch, onSessionChange }: QuizTakingProps) {
  const { progressId } = useParams<{ progressId: string }>();
  const location = useLocation();
  const stateProgress = (location.state as { progress?: ProgressData } | null)?.progress;
  const initialProgress = stateProgress || (progressId ? api.getProgressByIdSync(progressId) : null);

  if (!initialProgress) {
    return <Navigate to="/" replace />;
  }

  return (
    <QuizTakingInner
      key={initialProgress.id}
      initialProgress={initialProgress}
      onOpenSearch={onOpenSearch}
      onSessionChange={onSessionChange}
    />
  );
}

function QuizTakingInner({
  initialProgress,
  onOpenSearch,
  onSessionChange,
}: {
  initialProgress: ProgressData;
  onOpenSearch?: (quizId?: string | null) => void;
  onSessionChange?: (session: ActiveQuizSessionInfo | null) => void;
}) {
  const navigate = useNavigate();
  const [progress, setProgress] = useState<ProgressData>(initialProgress);
  const [timeLeft, setTimeLeft] = useState<number | null>(() => {
    if (initialProgress.timeLeftSeconds !== undefined && initialProgress.timeLeftSeconds !== null) {
      return initialProgress.timeLeftSeconds;
    }
    return initialProgress.config.timeLimitMinutes ? initialProgress.config.timeLimitMinutes * 60 : null;
  });
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [showRestartConfirm, setShowRestartConfirm] = useState(false);
  const [showQuestionList, setShowQuestionList] = useState(window.innerWidth > 768);

  const totalQuestions = progress.questions.length;
  const currentQIndex = progress.currentQuestionIndex;
  const currentQuestion = progress.questions[currentQIndex];
  const [isReloading, setIsReloading] = useState(false);
  const [showHint, setShowHint] = useState(false);

  // Detect English vocab / English quiz
  const isEnglishVocab = !!(currentQuestion.term && currentQuestion.definition);
  const isEnglishQuiz = progress.quizId.startsWith('english-') || isEnglishVocab;

  // Vocabulary direction configured in QuizSetup: 'en-vi' (default), 'vi-en', or 'mixed'
  const baseVocabDirection: 'en-vi' | 'vi-en' | 'mixed' = 
    progress.vocabDirection || 
    progress.config.vocabDirection || 
    (localStorage.getItem('quiz_vocab_direction') as 'en-vi' | 'vi-en' | 'mixed') || 
    'en-vi';

  // Per-question direction overrides when user clicks "Đảo chiều"
  const [directionOverrides, setDirectionOverrides] = useState<Record<string, 'en-vi' | 'vi-en'>>({});

  const currentEffectiveDirection: 'en-vi' | 'vi-en' = 
    directionOverrides[currentQuestion.id] || 
    (baseVocabDirection === 'mixed'
      ? (currentQIndex % 2 === 0 ? 'vi-en' : 'en-vi')
      : baseVocabDirection);

  // Determine active choices and correct answer based on current direction
  const isViToEn = isEnglishVocab && currentEffectiveDirection === 'vi-en';
  const activeAnswers = (isViToEn && currentQuestion.enAnswers && currentQuestion.enAnswers.length > 0)
    ? currentQuestion.enAnswers
    : currentQuestion.answers;
  const activeCorrectId = isViToEn
    ? (currentQuestion.correctEnAnswerId || currentQuestion.correctAnswerId)
    : currentQuestion.correctAnswerId;

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  // Tải trước âm thanh của câu hiện tại và 3 câu kế tiếp để bấm nút loa là phát TỨC THÌ
  useEffect(() => {
    if (!isEnglishVocab) return;
    const upcoming = progress.questions
      .slice(currentQIndex, currentQIndex + 4)
      .map(q => q.term || q.question)
      .filter((t): t is string => !!t)
      .map(text => ({ text }));
    preloadGoogleVoices(upcoming);
  }, [isEnglishVocab, currentQIndex, progress.questions]);

  const handleToggleQuestionDirection = () => {
    const nextDir: 'en-vi' | 'vi-en' = currentEffectiveDirection === 'vi-en' ? 'en-vi' : 'vi-en';
    setDirectionOverrides(prev => ({
      ...prev,
      [currentQuestion.id]: nextDir
    }));
    // Xóa đáp án câu này nếu đã chọn để người dùng làm lại theo chiều mới
    if (progress.answers[currentQuestion.id]) {
      handleClearAnswer();
    }
  };

  // Keep live refs for synchronous flush on exit or unmount
  const progressRef = useRef(progress);
  const timeLeftRef = useRef(timeLeft);
  const currentQIndexRef = useRef(currentQIndex);
  const autoNextTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearAutoNextTimer = () => {
    if (autoNextTimerRef.current !== null) {
      clearTimeout(autoNextTimerRef.current);
      autoNextTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearAutoNextTimer();
    };
  }, []);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    timeLeftRef.current = timeLeft;
  }, [timeLeft]);

  useEffect(() => {
    currentQIndexRef.current = currentQIndex;
  }, [currentQIndex]);

  // Synchronous auto save whenever progress updates (answers, marks, question index)
  useEffect(() => {
    const toSave: ProgressData = {
      ...progress,
      timeLeftSeconds: timeLeftRef.current
    };
    api.saveProgressSync(toSave);
  }, [progress]);

  // Save on window unload / unmount
  useEffect(() => {
    const flushSave = () => {
      if (progressRef.current) {
        api.saveProgressSync({
          ...progressRef.current,
          timeLeftSeconds: timeLeftRef.current,
          currentQuestionIndex: currentQIndexRef.current
        });
      }
    };

    window.addEventListener('beforeunload', flushSave);
    window.addEventListener('pagehide', flushSave);

    return () => {
      flushSave();
      window.removeEventListener('beforeunload', flushSave);
      window.removeEventListener('pagehide', flushSave);
    };
  }, []);

  const handleExit = () => {
    if (progressRef.current) {
      api.saveProgressSync({
        ...progressRef.current,
        timeLeftSeconds: timeLeftRef.current,
        currentQuestionIndex: currentQIndexRef.current
      });
    }
    navigate(progress.quizId.startsWith('english-') ? '/english' : '/');
  };

  useEffect(() => {
    setShowHint(false);
    if (window.scrollY > 0) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [currentQIndex]);

  const handleReload = async () => {
    setIsReloading(true);
    try {
      const latestQuiz = await api.getQuizById(progress.quizId);
      if (latestQuiz) {
        setProgress(prev => {
          const updatedQuestions = prev.questions.map(oldQ => {
            const newQ = latestQuiz.questions.find(q => q.id === oldQ.id);
            return newQ ? { ...oldQ, ...newQ } : oldQ;
          });
          return { ...prev, questions: updatedQuestions };
        });
      }
    } catch (e) {
      console.error(e);
    }
    setIsReloading(false);
  };

  const handleRestart = () => {
    setShowRestartConfirm(true);
  };

  const confirmRestart = () => {
    clearAutoNextTimer();
    setProgress(prev => {
      let newQuestions = [...prev.questions];
      
      if (prev.config.randomizeQuestions) {
        newQuestions = shuffleQuestions(newQuestions);
      }
      
      if (prev.config.randomizeAnswers) {
        newQuestions = newQuestions.map(q => ({
          ...q,
          answers: shuffleAnswers([...q.answers]),
          enAnswers: q.enAnswers ? shuffleAnswers([...q.enAnswers]) : q.enAnswers
        }));
      }

      return {
        ...prev,
        questions: newQuestions,
        answers: {},
        currentQuestionIndex: 0,
        markedQuestions: []
      };
    });
    setTimeLeft(
      progress.config.timeLimitMinutes ? progress.config.timeLimitMinutes * 60 : null
    );
    setShowRestartConfirm(false);
  };

  const handleClearAnswer = () => {
    clearAutoNextTimer();
    if (!progress.answers[currentQuestion.id]) return;
    setProgress(prev => {
      const newAnswers = { ...prev.answers };
      delete newAnswers[currentQuestion.id];
      return { ...prev, answers: newAnswers };
    });
  };

  // Timer
  useEffect(() => {
    if (timeLeft === null) return;
    if (timeLeft <= 0) {
      handleSubmit(true);
      return;
    }
    const timerId = setInterval(() => setTimeLeft(t => t !== null ? t - 1 : null), 1000);
    return () => clearInterval(timerId);
  }, [timeLeft]);

  const handleSelectAnswer = (answerId: string) => {
    const hasAnswered = !!progress.answers[currentQuestion.id];
    const canSelect = !hasAnswered || progress.config.mode === 'exam';
    if (!canSelect) return;

    clearAutoNextTimer();
    setProgress(prev => ({
      ...prev,
      answers: { ...prev.answers, [currentQuestion.id]: answerId }
    }));

    if (progress.config.autoNextQuestion) {
      const savedIndex = currentQIndex;
      const savedQuestionId = currentQuestion.id;
      autoNextTimerRef.current = setTimeout(() => {
        autoNextTimerRef.current = null;
        setProgress(prev => {
          if (prev.currentQuestionIndex !== savedIndex || !prev.answers[savedQuestionId]) {
            return prev;
          }
          const nextIdx = findNextUnansweredIndex(prev.questions, prev.answers, savedIndex);
          if (nextIdx !== -1) {
            return { ...prev, currentQuestionIndex: nextIdx };
          }
          return prev;
        });
      }, 1000);
    }
  };

  const toggleMark = () => {
    setProgress(prev => {
      const qId = currentQuestion.id;
      const isMarked = prev.markedQuestions.includes(qId);
      return {
        ...prev,
        markedQuestions: isMarked 
          ? prev.markedQuestions.filter(id => id !== qId)
          : [...prev.markedQuestions, qId]
      };
    });
  };

  const changeQuestion = (idx: number) => {
    if (idx >= 0 && idx < totalQuestions) {
      clearAutoNextTimer();
      setProgress(prev => ({ ...prev, currentQuestionIndex: idx }));
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;
      // Bỏ qua khi người dùng đang bấm tổ hợp phím (Cmd, Ctrl, Alt) như Cmd+1, Cmd+2 để đổi tab trình duyệt
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      switch(e.key) {
        case 'ArrowLeft': changeQuestion(currentQIndex - 1); break;
        case 'ArrowRight':
        case 'Enter': changeQuestion(currentQIndex + 1); break;
        case 'b':
        case 'B': toggleMark(); break;
        case '1':
        case '2':
        case '3':
        case '4':
        case '5':
        case '6':
        case '7':
        case '8': {
          const optIdx = parseInt(e.key, 10) - 1;
          if (activeAnswers[optIdx]) handleSelectAnswer(activeAnswers[optIdx].id);
          break;
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentQIndex, currentQuestion, activeAnswers, progress.answers, progress.config]);

  const handleSubmit = (force: boolean = false) => {
    const unansweredCount = totalQuestions - Object.keys(progress.answers).length;
    if (unansweredCount > 0 && !force) {
      setShowSubmitConfirm(true);
    } else {
      api.saveCompletedProgressSync(progress);
      api.deleteProgress(progress.id).then(() => {
        navigate(`/result/${progress.id}`, { state: { progress }, replace: true });
      });
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  useEffect(() => {
    const handleGlobalUpdate = () => {
      handleReload();
    };
    window.addEventListener('global-update', handleGlobalUpdate);
    return () => window.removeEventListener('global-update', handleGlobalUpdate);
  }, [progress.quizId, isReloading]); // Add dependencies needed by handleReload

  // Đồng bộ bộ đề đang làm cho lớp phủ tra cứu trên điện thoại để lọc đúng bộ đề & nhảy nhanh tới câu
  useEffect(() => {
    if (!onSessionChange) return;
    const questionIds = new Set(progress.questions.map(q => q.id));
    onSessionChange({
      quizId: progress.quizId,
      questionIds,
      jumpToQuestion: (questionId: string) => {
        const targetIdx = progress.questions.findIndex(q => q.id === questionId);
        if (targetIdx >= 0) {
          clearAutoNextTimer();
          setProgress(prev => ({ ...prev, currentQuestionIndex: targetIdx }));
        }
      },
    });
    return () => {
      onSessionChange(null);
    };
  }, [onSessionChange, progress.quizId, progress.questions]);

  // Layout styles
  const gridTemplate = '1fr 300px';

  return (
    <div className="quiz-taking-grid">
      {/* Left Area - Question */}
      <div className="quiz-left-area">
        <div className="quiz-header-row">
          {/* Thanh tìm kiếm nhanh câu hỏi/đáp án — chỉ hiển thị trên điện thoại (<= 1023px) */}
          <button
            type="button"
            className="mobile-quiz-search-bar"
            onClick={() => onOpenSearch?.(progress.quizId)}
            aria-label="Tìm nhanh câu hỏi hoặc đáp án"
          >
            <Search size={16} className="mobile-quiz-search-icon" aria-hidden="true" />
            <span>Tìm câu hỏi hoặc đáp án…</span>
          </button>

          {/* Hàng điều hướng: Thoát (trái) - Số câu (giữa) - Đánh dấu & Timer (phải) */}
          <div className="quiz-header-top-bar">
            <button className="quiz-tool-btn" onClick={handleExit} title="Lưu bài và quay lại">
              <ArrowLeft size={15} /> <span>Thoát</span>
            </button>

            <div className="quiz-counter-pill">
              Câu {currentQIndex + 1} / {totalQuestions}
            </div>

            <div className="quiz-header-top-right">
              {timeLeft !== null && (
                <div 
                  className="quiz-timer-display" 
                  style={{ color: timeLeft < 60 ? 'var(--wrong-color)' : 'inherit', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                >
                  <Timer size={15} /> {formatTime(timeLeft)}
                </div>
              )}
              {isEnglishVocab && (
                <button 
                  className="quiz-tool-btn" 
                  onClick={handleToggleQuestionDirection} 
                  title="Đảo chiều câu hỏi: Tiếng Anh ⇄ Tiếng Việt"
                >
                  <ArrowLeftRight size={15} /> 
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                    <span className="desktop-shortcut">Đảo câu: </span>
                    {currentEffectiveDirection === 'vi-en' ? <>Việt <ArrowRight size={12} /> Anh</> : <>Anh <ArrowRight size={12} /> Việt</>}
                  </span>
                </button>
              )}
              {progress.answers[currentQuestion.id] && progress.config.mode === 'practice' && (
                <button className="quiz-tool-btn" onClick={handleClearAnswer} title="Làm lại câu này">
                  <RotateCcw size={15} /> <span>Làm lại câu</span>
                </button>
              )}
              {!isEnglishQuiz && currentQuestion.hint && (
                <button 
                  className={classNames('quiz-tool-btn', showHint && 'btn-active-hint')} 
                  onClick={() => setShowHint(!showHint)}
                  title="Bật/tắt gợi ý câu hỏi"
                >
                  <Lightbulb size={15} /> <span>Gợi ý</span>
                </button>
              )}
              <button 
                className={classNames('quiz-tool-btn', progress.markedQuestions.includes(currentQuestion.id) && 'btn-marked')} 
                onClick={toggleMark}
                title="Đánh dấu câu hỏi để xem lại (phím tắt: B)"
              >
                <Bookmark size={15} /> 
                <span>
                  {progress.markedQuestions.includes(currentQuestion.id) ? 'Đã đánh dấu' : 'Đánh dấu'}
                  <span className="desktop-shortcut"> (B)</span>
                </span>
              </button>
              <button className="quiz-tool-btn" onClick={handleRestart} title="Làm lại toàn bộ bài thi">
                <RefreshCw size={15} /> <span>Làm lại</span>
              </button>
            </div>
          </div>

          {isReloading && (
            <div className="quiz-header-tools-bar">
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Đang cập nhật...</span>
            </div>
          )}
        </div>

        <div className="card" style={{ flex: 1, marginBottom: '1.5rem', display: 'flex', flexDirection: 'column' }}>
          {isEnglishVocab ? (
            /* ─── Quizlet-style vocab layout ─── */
            <div className="quizlet-card-container">
              {/* Hint Box (if toggled on) */}
              {!isEnglishQuiz && showHint && currentQuestion.hint && (
                <div className="quizlet-hint-box">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.9rem', color: '#f59e0b', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Lightbulb size={16} /> Gợi ý
                    </span>
                    <button 
                      type="button" 
                      onClick={() => setShowHint(false)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px', color: 'var(--text-secondary)' }}
                    >
                      <X size={16} />
                    </button>
                  </div>
                  <div style={{ fontSize: '0.95rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>
                    {currentQuestion.hint}
                  </div>
                </div>
              )}

              {/* Prompt label */}
              <div className="quizlet-prompt-header">
                <span className="quizlet-label">
                  {currentEffectiveDirection === 'en-vi' ? 'Thuật ngữ Tiếng Anh' : 'Định nghĩa Tiếng Việt'}
                </span>
              </div>

              {/* Centre box: English Term + IPA or Vietnamese Definition */}
              <div className="quizlet-center-box">
                {currentEffectiveDirection === 'en-vi' ? (
                  /* Question: English Word + IPA */
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem' }}>
                    <div className="quizlet-term-text" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                      <span>{currentQuestion.term}</span>
                      <button
                        type="button"
                        className="btn btn-neutral"
                        style={{ padding: '0.35rem', borderRadius: '50%', width: '34px', height: '34px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                        onPointerEnter={() => preloadGoogleVoice(currentQuestion.term || currentQuestion.question)}
                        onTouchStart={() => preloadGoogleVoice(currentQuestion.term || currentQuestion.question)}
                        onClick={() => playGoogleVoice(currentQuestion.term || currentQuestion.question)}
                        title="Phát âm chuẩn giọng Google Dịch"
                      >
                        <Volume2 size={16} />
                      </button>
                    </div>
                    {currentQuestion.ipa && (
                      <div style={{ fontSize: '1.05rem', color: 'var(--primary-color)', fontFamily: 'monospace', letterSpacing: '0.03em' }}>
                        {currentQuestion.ipa}
                      </div>
                    )}
                    {currentQuestion.pronunciationNote && (
                      <div style={{ fontSize: '0.82rem', color: '#f59e0b', backgroundColor: 'rgba(245, 158, 11, 0.12)', padding: '0.25rem 0.65rem', borderRadius: '0.35rem', marginTop: '0.15rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                        <Lightbulb size={13} style={{ flexShrink: 0 }} />
                        <span>{currentQuestion.pronunciationNote}</span>
                      </div>
                    )}
                  </div>
                ) : (
                  /* Question: Vietnamese Definition */
                  <div className="quizlet-term-text">
                    {currentQuestion.definition}
                  </div>
                )}
              </div>

              {/* Answer label */}
              <div className="quizlet-section-label">
                {currentEffectiveDirection === 'en-vi' ? 'Chọn định nghĩa tiếng Việt đúng' : 'Chọn từ tiếng Anh đúng'}
              </div>

              {/* 2-column answer grid */}
              <div className="quizlet-answers-grid">
                {activeAnswers.map((ans, idx) => {
                  const hasAnswered = !!progress.answers[currentQuestion.id];
                  const isSelected = progress.answers[currentQuestion.id] === ans.id;
                  const isActuallyCorrect = ans.id === activeCorrectId;
                  const canSelect = !hasAnswered || progress.config.mode === 'exam';

                  let cardClass = 'quizlet-answer-card';
                  if (isSelected) cardClass += ' selected';
                  if (progress.config.mode === 'practice' && hasAnswered) {
                    if (isActuallyCorrect && isSelected) {
                      cardClass = 'quizlet-answer-card correct';
                    } else if (isSelected && !isActuallyCorrect) {
                      cardClass = 'quizlet-answer-card wrong';
                    } else if (!isSelected && isActuallyCorrect) {
                      cardClass = 'quizlet-answer-card correct-hint';
                    } else {
                      cardClass = 'quizlet-answer-card dimmed';
                    }
                  }

                  return (
                    <div
                      key={ans.id}
                      className={cardClass}
                      style={{ cursor: canSelect ? 'pointer' : 'default' }}
                      onClick={() => canSelect && handleSelectAnswer(ans.id)}
                    >
                      <div className="quizlet-num-badge">
                        {progress.config.mode === 'practice' && hasAnswered && isActuallyCorrect ? (
                          <Check size={18} strokeWidth={3} />
                        ) : progress.config.mode === 'practice' && hasAnswered && isSelected ? (
                          <X size={18} strokeWidth={3} />
                        ) : (
                          idx + 1
                        )}
                      </div>
                      <div className="quizlet-answer-text">{ans.text}</div>
                      {progress.config.mode === 'practice' && hasAnswered && (
                        <div className="quizlet-status-badge-container">
                          {isActuallyCorrect && isSelected && (
                            <span className="quizlet-status-badge quizlet-tag-correct">
                              <Check size={15} strokeWidth={2.5} /> Đúng
                            </span>
                          )}
                          {isSelected && !isActuallyCorrect && (
                            <span className="quizlet-status-badge quizlet-tag-wrong">
                              <X size={15} strokeWidth={2.5} /> Sai
                            </span>
                          )}
                          {!isSelected && isActuallyCorrect && (
                            <span className="quizlet-status-badge quizlet-tag-hint">
                              <Check size={15} strokeWidth={2.5} /> Đáp án đúng
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* ─── Standard CNTT layout ─── */
            <>
              {!isEnglishQuiz && showHint && currentQuestion.hint && (
                <div className="quizlet-hint-box" style={{ marginBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.95rem', color: '#f59e0b', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Lightbulb size={16} /> Gợi ý
                    </span>
                    <button style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: 'var(--text-secondary)' }} onClick={() => setShowHint(false)}>
                      <X size={16} />
                    </button>
                  </div>
                  <div style={{ fontSize: '0.95rem', lineHeight: 1.5, color: 'var(--text-primary)' }}>
                    {currentQuestion.hint}
                  </div>
                </div>
              )}
              {currentQuestion.needsReview && (
                <div
                  style={{
                    marginBottom: '1rem',
                    padding: '0.65rem 0.9rem',
                    borderRadius: '0.5rem',
                    backgroundColor: 'var(--ed-exc-bg)',
                    border: '1px solid var(--ed-exc-border)',
                    color: 'var(--ed-exc)',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.5rem',
                    fontSize: '0.9rem',
                    lineHeight: 1.45
                  }}
                >
                  <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>
                    <strong>Lưu ý kiểm tra lại:</strong> {currentQuestion.needsReview}
                  </span>
                </div>
              )}
              <div
                className="standard-question-text"
                style={{ fontSize: '1.2rem', marginBottom: '2rem', whiteSpace: 'pre-wrap', flexShrink: 0 }}
                dangerouslySetInnerHTML={{ __html: formatQuestionText(currentQuestion.question, currentQuestion.keywords) }}
              />
              {(() => {
                const imgs = currentQuestion.images && currentQuestion.images.length > 0
                  ? currentQuestion.images
                  : (currentQuestion.image ? [currentQuestion.image] : []);
                if (imgs.length === 0) return null;
                return (
                  <div style={{ marginBottom: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                    {imgs.map((imgSrc, imgIdx) => (
                      <div
                        key={imgIdx}
                        style={{
                          backgroundColor: '#ffffff',
                          padding: '0.65rem',
                          borderRadius: '0.75rem',
                          border: '1px solid var(--border-color)',
                          display: 'inline-flex',
                          justifyContent: 'center',
                          maxWidth: '100%'
                        }}
                      >
                        <img
                          src={`${import.meta.env.BASE_URL}${imgSrc.startsWith('/') ? imgSrc.slice(1) : imgSrc}`}
                          alt={`Hình minh họa câu hỏi ${imgIdx + 1}`}
                          style={{ maxWidth: '100%', maxHeight: '400px', objectFit: 'contain', display: 'block' }}
                        />
                      </div>
                    ))}
                  </div>
                );
              })()}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', flexShrink: 0 }}>
                {currentQuestion.answers.length === 0 ? (
                  <div
                    style={{
                      padding: '1rem 1.25rem',
                      borderRadius: '0.5rem',
                      border: '1px dashed var(--border-color)',
                      color: 'var(--text-secondary)',
                      fontSize: '0.95rem'
                    }}
                  >
                    Câu hỏi này không có phương án trả lời trong dữ liệu gốc.
                  </div>
                ) : (() => {
                  const diffHighlighted = highlightAnswerDiffs(currentQuestion.answers);
                  const hasKnownCorrect = !!currentQuestion.correctAnswerId;
                  return currentQuestion.answers.map((ans, idx) => {
                    const hasAnswered = !!progress.answers[currentQuestion.id];
                    const isSelected = progress.answers[currentQuestion.id] === ans.id;
                    const isActuallyCorrect = hasKnownCorrect && ans.id === currentQuestion.correctAnswerId;

                    let bgColor = 'var(--surface-color)';
                    let borderColor = 'var(--border-color)';
                    let textColor = 'inherit';
                    let circleBg = 'transparent';
                    let circleColor = 'inherit';
                    let circleBorder = 'var(--border-color)';

                    if (isSelected) {
                      bgColor = 'var(--primary-light)';
                      borderColor = 'var(--primary-color)';
                      circleBg = 'var(--primary-color)';
                      circleColor = 'white';
                      circleBorder = 'transparent';
                    }

                    if (progress.config.mode === 'practice' && hasAnswered && hasKnownCorrect) {
                      if (isActuallyCorrect) {
                        bgColor = 'var(--correct-bg)';
                        borderColor = 'var(--correct-color)';
                        circleBg = 'var(--correct-color)';
                        circleColor = 'white';
                        circleBorder = 'transparent';
                      } else if (isSelected) {
                        bgColor = 'var(--wrong-bg)';
                        borderColor = 'var(--wrong-color)';
                        circleBg = 'var(--wrong-color)';
                        circleColor = 'white';
                        circleBorder = 'transparent';
                      }
                    }

                    const canSelect = !hasAnswered || progress.config.mode === 'exam';

                    return (
                      <div
                        key={ans.id}
                        onClick={() => canSelect && handleSelectAnswer(ans.id)}
                        className="standard-answer-card"
                        style={{
                          padding: '1rem',
                          border: `2px solid ${borderColor}`,
                          borderRadius: '0.5rem',
                          cursor: canSelect ? 'pointer' : 'default',
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '1rem',
                          backgroundColor: bgColor,
                          color: textColor,
                          transition: 'all 0.2s'
                        }}
                      >
                        <div style={{
                          width: '30px', height: '30px',
                          borderRadius: '50%',
                          border: `1px solid ${circleBorder}`,
                          backgroundColor: circleBg,
                          color: circleColor,
                          display: 'flex', justifyContent: 'center', alignItems: 'center',
                          flexShrink: 0,
                          fontWeight: 'bold'
                        }}>
                          {LABELS[idx] ?? String.fromCharCode(65 + idx)}
                        </div>
                        <div style={{ flex: 1, whiteSpace: 'pre-wrap', marginTop: '3px' }}>
                          {progress.config.mode === 'practice' && hasAnswered && isActuallyCorrect && currentQuestion.answerKeywords?.length
                            ? <QuestionHighlightedText text={ans.text} keywords={currentQuestion.answerKeywords} />
                            : diffHighlighted[idx]}
                        </div>
                        {progress.config.mode === 'practice' && hasAnswered && (
                          <>
                            {!hasKnownCorrect && isSelected && (
                              <div style={{ fontWeight: 600, color: 'var(--text-secondary)', fontSize: '0.85rem', flexShrink: 0 }}>
                                Chưa có đáp án gốc
                              </div>
                            )}
                            {hasKnownCorrect && isActuallyCorrect && (
                              <div style={{ fontWeight: 'bold', color: 'var(--correct-color)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', flexShrink: 0 }}>
                                <Check size={16} strokeWidth={2.5} /> {isSelected ? 'Đúng' : 'Đáp án đúng'}
                              </div>
                            )}
                            {hasKnownCorrect && isSelected && !isActuallyCorrect && (
                              <div style={{ fontWeight: 'bold', color: 'var(--wrong-color)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', flexShrink: 0 }}>
                                <X size={16} strokeWidth={2.5} /> Sai
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    );
                  });
                })()}
              </div>
            </>
          )}
        </div>

        {/* Progress bar */}
        <div style={{ marginBottom: '1.5rem', flexShrink: 0 }}>
          <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--border-color)', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{ width: `${(Object.keys(progress.answers).length / totalQuestions) * 100}%`, height: '100%', backgroundColor: 'var(--primary-color)', transition: 'width 0.3s' }}></div>
          </div>
          <div style={{ textAlign: 'right', fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
            Đã làm: {Object.keys(progress.answers).length} / {totalQuestions}
          </div>
        </div>


      </div>

      {/* Right Area - Question List */}
      <div className="quiz-right-area">
        <div className={classNames('card quiz-question-list-card', !showQuestionList && 'is-collapsed')}>
          <div className="quiz-desktop-nav-controls" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', flexShrink: 0, marginBottom: '1rem' }}>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn btn-neutral" style={{ flex: 1, padding: '0.75rem 0.5rem' }} disabled={currentQIndex === 0} onClick={() => changeQuestion(currentQIndex - 1)}>
              <ChevronLeft /> Trước
            </button>
            <button className="btn btn-neutral" style={{ flex: 1, padding: '0.75rem 0.5rem' }} disabled={currentQIndex === totalQuestions - 1} onClick={() => changeQuestion(currentQIndex + 1)}>
              Tiếp <ChevronRight />
            </button>
          </div>
          
          <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => handleSubmit(false)}>
            Nộp bài <Send />
          </button>
        </div>

        <div 
          className="quiz-palette-toggle-row"
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', padding: '0.5rem 0', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)', marginBottom: showQuestionList ? '1rem' : 0, flexShrink: 0 }}
          onClick={() => setShowQuestionList(!showQuestionList)}
        >
          <h3 style={{ margin: 0 }}>Danh sách câu</h3>
          <div style={{ color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center' }}>
            {showQuestionList ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </div>
        </div>

        {showQuestionList && (
          <div className="quiz-palette-grid">
            {progress.questions.map((q, idx) => {
              const isAnswered = !!progress.answers[q.id];
              const isMarked = progress.markedQuestions.includes(q.id);
              const isCurrent = idx === currentQIndex;

              const hasKnownCorrect = !!(q.correctAnswerId || q.correctEnAnswerId);
              const isCorrect = hasKnownCorrect && (
                progress.answers[q.id] === q.correctAnswerId ||
                (!!q.correctEnAnswerId && progress.answers[q.id] === q.correctEnAnswerId)
              );

              let bg = 'var(--surface-color)';
              let border = 'var(--border-color)';
              let color = 'var(--text-primary)';

              if (isAnswered) {
                if (progress.config.mode === 'practice' && hasKnownCorrect) {
                  bg = isCorrect ? 'var(--correct-bg)' : 'var(--wrong-bg)';
                  border = isCorrect ? 'var(--correct-color)' : 'var(--wrong-color)';
                } else {
                  bg = 'var(--primary-light)';
                  border = 'var(--primary-color)';
                }
              }
              
              if (isCurrent) {
                if (progress.config.mode === 'practice' && isAnswered && hasKnownCorrect) {
                  bg = isCorrect ? 'var(--correct-color)' : 'var(--wrong-color)';
                  border = bg;
                  color = 'white';
                } else {
                  border = 'var(--primary-color)';
                  bg = 'var(--primary-color)';
                  color = 'white';
                }
              }

              return (
                <div 
                  key={q.id} 
                  onClick={() => changeQuestion(idx)}
                  className="quiz-palette-item"
                  title={q.needsReview ? `Lưu ý kiểm tra lại: ${q.needsReview}` : undefined}
                  style={{
                    border: `2px solid ${border}`,
                    backgroundColor: bg,
                    color: color,
                    fontWeight: isCurrent ? 'bold' : 'normal',
                  }}
                >
                  {idx + 1}
                  {q.needsReview && (
                    <div
                      title={`Lưu ý kiểm tra lại: ${q.needsReview}`}
                      style={{
                        position: 'absolute',
                        top: '3px',
                        left: '3px',
                        width: '6px',
                        height: '6px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--warning-color)',
                        pointerEvents: 'none'
                      }}
                    />
                  )}
                  {isMarked && (
                    <div className="quiz-palette-bookmark" title="Đã đánh dấu">
                      <Bookmark size={10} fill="currentColor" stroke="rgba(0, 0, 0, 0.35)" strokeWidth={1} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
      </div>

      {/* Mobile Sticky Bottom Action Bar (<= 768px) */}
      <div className="mobile-quiz-bottom-bar">
        <button
          type="button"
          className="btn btn-neutral mobile-quiz-nav-btn"
          disabled={currentQIndex === 0}
          onClick={() => changeQuestion(currentQIndex - 1)}
        >
          <ChevronLeft size={18} /> Trước
        </button>
        <button
          type="button"
          className="btn btn-primary mobile-quiz-submit-btn"
          onClick={() => handleSubmit(false)}
        >
          Nộp bài <Send size={15} />
        </button>
        <button
          type="button"
          className="btn btn-neutral mobile-quiz-nav-btn"
          disabled={currentQIndex === totalQuestions - 1}
          onClick={() => changeQuestion(currentQIndex + 1)}
        >
          Tiếp <ChevronRight size={18} />
        </button>
      </div>

      {/* Submit Confirm Modal */}
      {showSubmitConfirm && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex', justifyContent: 'center', alignItems: 'center',
          zIndex: 1000
        }}>
          <div className="card modal-card-mobile" style={{ width: '90%', maxWidth: '450px', textAlign: 'center' }}>
            <AlertTriangle style={{ width: '48px', height: '48px', color: 'var(--wrong-color)', margin: '0 auto 1rem' }} />
            <h3 style={{ marginBottom: '1rem' }}>Bạn chưa hoàn thành bài!</h3>
            <p style={{ marginBottom: '2rem', color: 'var(--text-secondary)' }}>
              Vẫn còn {totalQuestions - Object.keys(progress.answers).length} câu chưa trả lời. Bạn có chắc chắn muốn nộp bài?
            </p>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button className="btn btn-neutral" style={{ flex: 1, whiteSpace: 'nowrap' }} onClick={() => setShowSubmitConfirm(false)}>
                Làm tiếp
              </button>
              <button className="btn btn-primary" style={{ flex: 1, whiteSpace: 'nowrap' }} onClick={() => handleSubmit(true)}>
                Vẫn nộp bài
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Restart Confirm Modal */}
      {showRestartConfirm && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex', justifyContent: 'center', alignItems: 'center',
          zIndex: 1000
        }}>
          <div className="card modal-card-mobile" style={{ width: '90%', maxWidth: '450px', textAlign: 'center' }}>
            <RefreshCw style={{ width: '48px', height: '48px', color: 'var(--primary-color)', margin: '0 auto 1rem' }} />
            <h3 style={{ marginBottom: '1rem' }}>Xác nhận làm lại</h3>
            <p style={{ marginBottom: '2rem', color: 'var(--text-secondary)' }}>
              Bạn có chắc chắn muốn làm lại từ đầu? Toàn bộ kết quả hiện tại sẽ bị xóa.
            </p>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button className="btn btn-neutral" style={{ flex: 1, whiteSpace: 'nowrap' }} onClick={() => setShowRestartConfirm(false)}>
                Hủy
              </button>
              <button className="btn btn-primary" style={{ flex: 1, whiteSpace: 'nowrap' }} onClick={confirmRestart}>
                Đồng ý
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
