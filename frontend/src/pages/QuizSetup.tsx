import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../utils/api';
import type { Quiz, QuizConfig, ProgressData, Question } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { 
  ArrowLeft, 
  Check, 
  AlertTriangle, 
  BookOpen, 
  Trophy, 
  Clock, 
  Layers, 
  Shuffle, 
  RotateCcw, 
  Zap, 
  Play, 
  Sparkles, 
  SlidersHorizontal,
  Infinity as InfinityIcon,
  ArrowLeftRight,
  ArrowRight,
  FileSearch,
  Image as ImageIcon
} from 'lucide-react';
import { shuffleQuestions, shuffleAnswers } from '../utils/shuffle';

const hasQuestionImage = (q: Question) => Boolean(q.image || (q.images && q.images.length > 0));

export default function QuizSetup() {
  const { quizId = '' } = useParams<{ quizId: string }>();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [config, setConfig] = useState<QuizConfig>({
    questionCount: 'all',
    randomizeQuestions: false,
    randomizeAnswers: false,
    timeLimitMinutes: null,
    mode: 'practice',
    autoNextQuestion: true,
    hideNeedsReview: false,
    imageFilter: 'all',
    vocabDirection: (localStorage.getItem('quiz_vocab_direction') as any) || 'en-vi'
  });

  const [customQuestionCount, setCustomQuestionCount] = useState<string>('');
  const [isCustomQuestions, setIsCustomQuestions] = useState(false);
  const [customTimeLimit, setCustomTimeLimit] = useState<string>('');
  const [isCustomTime, setIsCustomTime] = useState(false);
  const [selectedMode, setSelectedMode] = useState<'practice' | 'exam' | 'lookup'>('practice');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    api.getQuizById(quizId)
      .then(setQuiz)
      .catch(err => {
        console.error(err);
        setError('Không thể tải bộ đề. Vui lòng kiểm tra lại kết nối hoặc file dữ liệu.');
      });
  }, [quizId]);

  const handleStart = async () => {
    if (!quiz) return;

    if (selectedMode === 'lookup') {
      navigate(`/lookup/${quiz.id}`);
      return;
    }

    const imageFilter = config.imageFilter || 'all';
    let pool = quiz.questions.filter(q => {
      if (imageFilter === 'with-image') return hasQuestionImage(q);
      if (imageFilter === 'without-image') return !hasQuestionImage(q);
      return true;
    });
    if (pool.length === 0) {
      pool = [...quiz.questions];
    }

    let selectedQuestions = config.hideNeedsReview
      ? pool.filter(q => !q.needsReview)
      : [...pool];
    if (selectedQuestions.length === 0) {
      selectedQuestions = [...pool];
    }

    if (config.questionCount !== 'all') {
      if (config.randomizeQuestions) {
        selectedQuestions = shuffleQuestions(selectedQuestions);
      }
      selectedQuestions = selectedQuestions.slice(0, config.questionCount as number);
    } else {
      if (config.randomizeQuestions) {
        selectedQuestions = shuffleQuestions(selectedQuestions);
      }
    }

    if (config.randomizeAnswers) {
      selectedQuestions = selectedQuestions.map(q => ({
        ...q,
        answers: shuffleAnswers([...q.answers]),
        enAnswers: q.enAnswers ? shuffleAnswers([...q.enAnswers]) : q.enAnswers
      }));
    }

    const newProgress: ProgressData = {
      id: uuidv4(),
      quizId: quiz.id,
      title: quiz.title,
      currentQuestionIndex: 0,
      answers: {},
      markedQuestions: [],
      timestamp: Date.now(),
      config,
      vocabDirection: config.vocabDirection || 'en-vi',
      questions: selectedQuestions
    };

    await api.saveProgress(newProgress);
    navigate(`/taking/${newProgress.id}`, { state: { progress: newProgress } });
  };

  if (error) return (
    <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
      <AlertTriangle size={48} color="var(--wrong-color)" style={{ marginBottom: '1rem' }} />
      <h3 style={{ color: 'var(--wrong-color)' }}>{error}</h3>
      <Link to="/" className="btn btn-primary" style={{ marginTop: '1rem' }}>
        Quay lại trang chủ
      </Link>
    </div>
  );

  if (!quiz) return (
    <div style={{ textAlign: 'center', padding: '4rem 1rem', color: 'var(--text-secondary)' }}>
      <div className="spinner" style={{ margin: '0 auto 1rem' }} />
      Đang tải thông tin đề thi...
    </div>
  );

  const imageQuestionCount = quiz.questions.filter(hasQuestionImage).length;
  const textOnlyQuestionCount = quiz.questions.length - imageQuestionCount;
  const canFilterByImage = imageQuestionCount > 0 && textOnlyQuestionCount > 0;
  const activeImageFilter = canFilterByImage ? (config.imageFilter || 'all') : 'all';

  const getFilteredCount = (imgFilter: 'all' | 'with-image' | 'without-image', hideReview: boolean) => {
    const imgPool = quiz.questions.filter(q => {
      if (imgFilter === 'with-image') return hasQuestionImage(q);
      if (imgFilter === 'without-image') return !hasQuestionImage(q);
      return true;
    });
    const revCount = imgPool.filter(q => !!q.needsReview).length;
    if (hideReview && revCount > 0 && revCount < imgPool.length) {
      return imgPool.length - revCount;
    }
    return imgPool.length;
  };

  const imagePool = quiz.questions.filter(q => {
    if (activeImageFilter === 'with-image') return hasQuestionImage(q);
    if (activeImageFilter === 'without-image') return !hasQuestionImage(q);
    return true;
  });
  const needsReviewCount = imagePool.filter(q => !!q.needsReview).length;
  const canFilterNeedsReview = needsReviewCount > 0 && needsReviewCount < imagePool.length;
  const totalQuestions = getFilteredCount(activeImageFilter, !!config.hideNeedsReview);
  const isEnglishQuiz = !!(quiz.category === 'english' || quiz.id.startsWith('english-') || quiz.questions.some(q => !!(q.term && q.definition)));

  // Generate sensible question preset options
  const questionPresets = [20, 30, 50, 100].filter(count => count < totalQuestions);
  if (questionPresets.length === 0 && totalQuestions > 5) {
    if (totalQuestions > 10) questionPresets.push(10);
    if (totalQuestions > 15) questionPresets.push(15);
  }

  // Time preset options
  const timePresets = [
    { label: 'Không giới hạn', value: null, icon: <InfinityIcon size={16} /> },
    { label: '15 phút', value: 15 },
    { label: '30 phút', value: 30 },
    { label: '45 phút', value: 45 },
    { label: '60 phút', value: 60 },
    { label: '90 phút', value: 90 }
  ];

  return (
    <div className="quiz-setup-wrapper">
      <div className="quiz-setup-card">
        {/* Title Header with integrated Back button */}
        <div className="setup-title-section">
          <div className="setup-title-content">
            <h2 className="setup-quiz-title">
              Cấu hình bài thi: <span>{quiz.title}</span>
            </h2>
            <div className="setup-header-badge">
              <Layers size={14} color="var(--primary-color)" />
              <span>Tổng cộng <strong>{totalQuestions}</strong> câu hỏi trắc nghiệm</span>
            </div>
          </div>
          <Link
            to={isEnglishQuiz ? '/english' : '/'}
            className="btn btn-neutral setup-back-btn"
          >
            <ArrowLeft size={16} /> Quay lại trang chủ
          </Link>
        </div>

        {/* Scrollable / Flexible content area */}
        <div className="setup-card-content">
          {/* 1. CHỌN CHẾ ĐỘ LÀM BÀI (MODE CARDS) */}
          <div className="setup-section-block">
            <div className="setup-section-label">
              <SlidersHorizontal size={15} color="var(--primary-color)" />
              <span>1. Chọn chế độ làm bài</span>
            </div>

          <div className="setup-mode-grid">
            {/* Card: Ôn tập */}
            <div 
              className={`setup-mode-card ${selectedMode === 'practice' ? 'active' : ''}`}
              onClick={() => {
                setSelectedMode('practice');
                setConfig({ ...config, mode: 'practice' });
              }}
            >
              <div className="mode-card-left">
                <div 
                  className="mode-icon-box"
                  style={{ 
                    backgroundColor: selectedMode === 'practice' ? 'var(--primary-color)' : 'var(--neutral-bg)',
                    color: selectedMode === 'practice' ? '#ffffff' : 'var(--text-secondary)'
                  }}
                >
                  <BookOpen size={24} />
                </div>
              </div>

              <div className="mode-card-body">
                <div className="mode-card-title-row">
                  <span className="mode-card-title">Chế độ Ôn tập</span>
                </div>
                <p className="mode-card-desc">
                  Hiện đáp án đúng và lời giải thích chi tiết ngay sau mỗi câu chọn. Có nút gợi ý khi gặp câu hỏi khó.
                </p>
              </div>

              <div className="mode-card-right">
                <div className="mode-radio-indicator">
                  {selectedMode === 'practice' && <Check size={14} color="#ffffff" strokeWidth={3} />}
                </div>
              </div>
            </div>

            {/* Card: Thi thử */}
            <div 
              className={`setup-mode-card ${selectedMode === 'exam' ? 'active' : ''}`}
              onClick={() => {
                setSelectedMode('exam');
                setConfig({ ...config, mode: 'exam' });
              }}
            >
              <div className="mode-card-left">
                <div 
                  className="mode-icon-box"
                  style={{ 
                    backgroundColor: selectedMode === 'exam' ? 'var(--primary-color)' : 'var(--neutral-bg)',
                    color: selectedMode === 'exam' ? '#ffffff' : 'var(--text-secondary)'
                  }}
                >
                  <Trophy size={24} />
                </div>
              </div>

              <div className="mode-card-body">
                <div className="mode-card-title-row">
                  <span className="mode-card-title">Chế độ Thi thử</span>
                </div>
                <p className="mode-card-desc">
                  Ẩn toàn bộ đáp án trong quá trình làm bài. Tự động tính điểm, xếp loại và xem báo cáo kết quả khi nộp bài.
                </p>
              </div>

              <div className="mode-card-right">
                <div className="mode-radio-indicator">
                  {selectedMode === 'exam' && <Check size={14} color="#ffffff" strokeWidth={3} />}
                </div>
              </div>
            </div>

            {/* Card: Tra câu */}
            <div 
              className={`setup-mode-card ${selectedMode === 'lookup' ? 'active' : ''}`}
              onClick={() => setSelectedMode('lookup')}
            >
              <div className="mode-card-left">
                <div 
                  className="mode-icon-box"
                  style={{ 
                    backgroundColor: selectedMode === 'lookup' ? 'var(--primary-color)' : 'var(--neutral-bg)',
                    color: selectedMode === 'lookup' ? '#ffffff' : 'var(--text-secondary)'
                  }}
                >
                  <FileSearch size={24} />
                </div>
              </div>

              <div className="mode-card-body">
                <div className="mode-card-title-row">
                  <span className="mode-card-title">Chế độ Tra câu</span>
                </div>
                <p className="mode-card-desc">
                  Hiện toàn bộ danh sách câu hỏi và đáp án từ đầu đến cuối, kèm thanh tìm kiếm lọc nhanh câu phù hợp.
                </p>
              </div>

              <div className="mode-card-right">
                <div className="mode-radio-indicator">
                  {selectedMode === 'lookup' && <Check size={14} color="#ffffff" strokeWidth={3} />}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 2. CẤU HÌNH CHI TIẾT (ẩn khi chọn Chế độ Tra câu) */}
        {selectedMode === 'lookup' ? (
          <div className="setup-section-block">
            <div className="setup-lookup-info">
              <FileSearch size={20} color="var(--primary-color)" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong>Tra toàn bộ {quiz.questions.length} câu từ đầu đến cuối</strong>
                <p>
                  Gõ từ khóa trong câu hỏi, đáp án hoặc số câu để giữ lại câu khớp và ẩn các câu không liên quan.
                </p>
              </div>
            </div>
          </div>
        ) : (
        <div className="setup-section-block">
          <div className="setup-section-label">
            <SlidersHorizontal size={16} color="var(--primary-color)" />
            <span>2. Tùy chỉnh chi tiết bài thi</span>
          </div>

          <div className="setup-columns-grid">
            {/* CỘT 1: SỐ LƯỢNG CÂU HỎI */}
            <div className="setup-column-card">
              <div className="setup-column-header">
                <Layers size={18} color="var(--primary-color)" />
                <span>Số lượng câu hỏi</span>
              </div>

              <div className="setup-column-body">
                <div className="setup-col-pills-grid">
                  <button
                    type="button"
                    className={`setup-col-btn full-span ${config.questionCount === 'all' && !isCustomQuestions ? 'active' : ''}`}
                    onClick={() => {
                      setIsCustomQuestions(false);
                      setConfig({ ...config, questionCount: 'all' });
                    }}
                  >
                    <span>Toàn bộ ({totalQuestions} câu)</span>
                  </button>

                  {questionPresets.map(count => (
                    <button
                      key={count}
                      type="button"
                      className={`setup-col-btn ${config.questionCount === count && !isCustomQuestions ? 'active' : ''}`}
                      onClick={() => {
                        setIsCustomQuestions(false);
                        setConfig({ ...config, questionCount: count });
                      }}
                    >
                      <span>{count} câu</span>
                    </button>
                  ))}

                  <button
                    type="button"
                    className={`setup-col-btn ${isCustomQuestions ? 'active' : ''} ${questionPresets.length % 2 === 0 ? 'full-span' : ''}`}
                    onClick={() => {
                      setIsCustomQuestions(true);
                      const val = parseInt(customQuestionCount) || 10;
                      setConfig({ ...config, questionCount: Math.min(val, totalQuestions) });
                    }}
                  >
                    <span>Tùy chỉnh...</span>
                  </button>
                </div>

                {isCustomQuestions && (
                  <div className="col-custom-box">
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Số câu:</span>
                    <input
                      type="number"
                      min={1}
                      max={totalQuestions}
                      value={customQuestionCount}
                      placeholder="10"
                      className="setup-custom-input"
                      onChange={e => {
                        const val = e.target.value;
                        setCustomQuestionCount(val);
                        const parsed = parseInt(val);
                        if (!isNaN(parsed) && parsed > 0) {
                          setConfig({ ...config, questionCount: Math.min(parsed, totalQuestions) });
                        }
                      }}
                    />
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>/ tối đa {totalQuestions}</span>
                  </div>
                )}
              </div>
            </div>

            {/* CỘT 2: THỜI GIAN LÀM BÀI */}
            <div className="setup-column-card">
              <div className="setup-column-header">
                <Clock size={18} color="var(--primary-color)" />
                <span>Thời gian làm bài</span>
              </div>

              <div className="setup-column-body">
                <div className="setup-col-pills-grid">
                  {/* Không giới hạn takes full-span (2 columns) */}
                  <button
                    type="button"
                    className={`setup-col-btn full-span ${config.timeLimitMinutes === null && !isCustomTime ? 'active' : ''}`}
                    onClick={() => {
                      setIsCustomTime(false);
                      setConfig({ ...config, timeLimitMinutes: null });
                    }}
                  >
                    <InfinityIcon size={16} />
                    <span>Không giới hạn</span>
                  </button>

                  {/* 15 phút, 30 phút, 45 phút, 60 phút, 90 phút */}
                  {timePresets.filter(p => p.value !== null).map(preset => (
                    <button
                      key={preset.label}
                      type="button"
                      className={`setup-col-btn ${config.timeLimitMinutes === preset.value && !isCustomTime ? 'active' : ''}`}
                      onClick={() => {
                        setIsCustomTime(false);
                        setConfig({ ...config, timeLimitMinutes: preset.value });
                      }}
                    >
                      {preset.icon}
                      <span>{preset.label}</span>
                    </button>
                  ))}

                  <button
                    type="button"
                    className={`setup-col-btn ${isCustomTime ? 'active' : ''}`}
                    onClick={() => {
                      setIsCustomTime(true);
                      const val = parseInt(customTimeLimit) || 20;
                      setConfig({ ...config, timeLimitMinutes: val });
                    }}
                  >
                    <span>Tùy chỉnh...</span>
                  </button>
                </div>

                {isCustomTime && (
                  <div className="col-custom-box">
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Số phút:</span>
                    <input
                      type="number"
                      min={1}
                      max={300}
                      value={customTimeLimit}
                      placeholder="20"
                      className="setup-custom-input"
                      onChange={e => {
                        const val = e.target.value;
                        setCustomTimeLimit(val);
                        const parsed = parseInt(val);
                        if (!isNaN(parsed) && parsed > 0) {
                          setConfig({ ...config, timeLimitMinutes: parsed });
                        }
                      }}
                    />
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>phút</span>
                  </div>
                )}
              </div>
            </div>

            {/* CỘT 3: TÙY CHỌN BỔ SUNG */}
            <div className="setup-column-card">
              <div className="setup-column-header">
                <Sparkles size={18} color="var(--primary-color)" />
                <span>Tùy chọn bổ sung</span>
              </div>

              <div className="setup-column-body">
                <div className="setup-col-options-list">
                  {/* Đảo thứ tự câu hỏi */}
                  <div 
                    className={`setup-col-option-item ${config.randomizeQuestions ? 'active' : ''}`}
                    onClick={() => setConfig({ ...config, randomizeQuestions: !config.randomizeQuestions })}
                  >
                    <div className="setup-option-checkbox">
                      {config.randomizeQuestions && <Check size={14} color="#ffffff" strokeWidth={3} />}
                    </div>
                    <div className="setup-col-option-label">
                      <Shuffle size={17} color={config.randomizeQuestions ? 'var(--primary-color)' : 'var(--text-secondary)'} />
                      <span>Đảo câu hỏi</span>
                    </div>
                  </div>

                  {/* Đảo thứ tự đáp án */}
                  <div 
                    className={`setup-col-option-item ${config.randomizeAnswers ? 'active' : ''}`}
                    onClick={() => setConfig({ ...config, randomizeAnswers: !config.randomizeAnswers })}
                  >
                    <div className="setup-option-checkbox">
                      {config.randomizeAnswers && <Check size={14} color="#ffffff" strokeWidth={3} />}
                    </div>
                    <div className="setup-col-option-label">
                      <RotateCcw size={17} color={config.randomizeAnswers ? 'var(--primary-color)' : 'var(--text-secondary)'} />
                      <span>Đảo đáp án</span>
                    </div>
                  </div>

                  {/* Tự động chuyển câu */}
                  <div 
                    className={`setup-col-option-item ${config.autoNextQuestion ? 'active' : ''}`}
                    onClick={() => setConfig({ ...config, autoNextQuestion: !config.autoNextQuestion })}
                  >
                    <div className="setup-option-checkbox">
                      {config.autoNextQuestion && <Check size={14} color="#ffffff" strokeWidth={3} />}
                    </div>
                    <div className="setup-col-option-label">
                      <Zap size={17} color={config.autoNextQuestion ? 'var(--primary-color)' : 'var(--text-secondary)'} />
                      <span>Tự chuyển câu (1s)</span>
                    </div>
                  </div>

                  {/* Ẩn câu cần kiểm tra lại (khi bộ đề có câu lỗi định dạng từ file gốc) */}
                  {canFilterNeedsReview && (
                    <div 
                      className={`setup-col-option-item ${config.hideNeedsReview ? 'active' : ''}`}
                      onClick={() => {
                        const nextHide = !config.hideNeedsReview;
                        const nextTotal = getFilteredCount(activeImageFilter, nextHide);
                        const nextQuestionCount =
                          typeof config.questionCount === 'number' && config.questionCount > nextTotal
                            ? 'all'
                            : config.questionCount;
                        if (nextQuestionCount === 'all') {
                          setIsCustomQuestions(false);
                        }
                        setConfig({ ...config, hideNeedsReview: nextHide, questionCount: nextQuestionCount });
                      }}
                      title="Ẩn các câu có ghi chú cần kiểm tra lại đáp án gốc"
                    >
                      <div className="setup-option-checkbox">
                        {config.hideNeedsReview && <Check size={14} color="#ffffff" strokeWidth={3} />}
                      </div>
                      <div className="setup-col-option-label">
                        <AlertTriangle size={17} color={config.hideNeedsReview ? 'var(--primary-color)' : 'var(--text-secondary)'} />
                        <span>Ẩn câu cần kiểm tra ({needsReviewCount})</span>
                      </div>
                    </div>
                  )}

                  {/* Lọc câu hỏi có hình / không hình (tự động hiện khi bộ đề có cả hai loại) */}
                  {canFilterByImage && (
                    <div style={{ marginTop: '0.5rem', paddingTop: '0.65rem', borderTop: '1px dashed var(--border-color)' }}>
                      <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.45rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <ImageIcon size={14} color="var(--primary-color)" /> Lọc câu hỏi:
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '0.4rem' }}>
                        {([
                          { value: 'all', label: `Tất cả (${quiz.questions.length})` },
                          { value: 'with-image', label: `Có hình (${imageQuestionCount})` },
                          { value: 'without-image', label: `Không hình (${textOnlyQuestionCount})` },
                        ] as const).map(opt => (
                          <button
                            key={opt.value}
                            type="button"
                            className={`btn ${activeImageFilter === opt.value ? 'btn-primary' : 'btn-neutral'}`}
                            style={{ padding: '0.45rem 0.4rem', fontSize: '0.78rem', justifyContent: 'center', textAlign: 'center', whiteSpace: 'nowrap' }}
                            onClick={() => {
                              const nextTotal = getFilteredCount(opt.value, !!config.hideNeedsReview);
                              const nextQuestionCount =
                                typeof config.questionCount === 'number' && config.questionCount > nextTotal
                                  ? 'all'
                                  : config.questionCount;
                              if (nextQuestionCount === 'all') {
                                setIsCustomQuestions(false);
                              }
                              setConfig({ ...config, imageFilter: opt.value, questionCount: nextQuestionCount });
                            }}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Đảo chiều câu hỏi từ vựng (cho đề tiếng Anh) */}
                  {isEnglishQuiz && (
                    <div style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px dashed var(--border-color)' }}>
                      <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <ArrowLeftRight size={14} color="var(--primary-color)" /> Chiều câu hỏi & Đảo câu:
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.5rem' }}>
                        <button
                          type="button"
                          className={`btn ${config.vocabDirection === 'en-vi' ? 'btn-primary' : 'btn-neutral'}`}
                          style={{ padding: '0.5rem 0.6rem', fontSize: '0.82rem', justifyContent: 'center', textAlign: 'center' }}
                          onClick={() => {
                            setConfig({ ...config, vocabDirection: 'en-vi' });
                            localStorage.setItem('quiz_vocab_direction', 'en-vi');
                          }}
                        >
                          Anh <ArrowRight size={13} /> Việt
                        </button>
                        <button
                          type="button"
                          className={`btn ${config.vocabDirection === 'vi-en' ? 'btn-primary' : 'btn-neutral'}`}
                          style={{ padding: '0.5rem 0.6rem', fontSize: '0.82rem', justifyContent: 'center', textAlign: 'center' }}
                          onClick={() => {
                            setConfig({ ...config, vocabDirection: 'vi-en' });
                            localStorage.setItem('quiz_vocab_direction', 'vi-en');
                          }}
                        >
                          Việt <ArrowRight size={13} /> Anh
                        </button>
                        <button
                          type="button"
                          className={`btn ${config.vocabDirection === 'mixed' ? 'btn-primary' : 'btn-neutral'}`}
                          style={{ padding: '0.5rem 0.6rem', fontSize: '0.82rem', justifyContent: 'center', textAlign: 'center' }}
                          onClick={() => {
                            setConfig({ ...config, vocabDirection: 'mixed' });
                            localStorage.setItem('quiz_vocab_direction', 'mixed');
                          }}
                          title="Xen kẽ câu hỏi Anh-Việt và Việt-Anh"
                        >
                          Đảo ngẫu nhiên
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        )}
      </div>

        {/* 3. TỔNG KẾT VÀ NÚT BẮT ĐẦU */}
        <div className="setup-footer-bar">
          <div className="setup-summary-info">
            <span className="summary-label">Tóm tắt:</span>
            <div className="summary-tags-group">
              <div className="summary-tag">
                {selectedMode === 'lookup' ? (
                  <FileSearch size={14} color="var(--primary-color)" />
                ) : selectedMode === 'practice' ? (
                  <BookOpen size={14} color="var(--primary-color)" />
                ) : (
                  <Trophy size={14} color="var(--primary-color)" />
                )}
                <span>
                  {selectedMode === 'lookup'
                    ? 'Tra cứu danh sách câu'
                    : selectedMode === 'practice'
                      ? 'Ôn tập tức thì'
                      : 'Thi thử tính giờ'}
                </span>
              </div>
              {selectedMode !== 'lookup' && isEnglishQuiz && (
                <div className="summary-tag">
                  <ArrowLeftRight size={14} color="var(--primary-color)" />
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                    {config.vocabDirection === 'vi-en' 
                      ? <>Việt <ArrowRight size={12} /> Anh</> 
                      : (config.vocabDirection === 'mixed' ? 'Đảo ngẫu nhiên' : <>Anh <ArrowRight size={12} /> Việt</>)}
                  </span>
                </div>
              )}
              {selectedMode !== 'lookup' && canFilterByImage && activeImageFilter !== 'all' && (
                <div className="summary-tag">
                  <ImageIcon size={14} color="var(--primary-color)" />
                  <span>{activeImageFilter === 'with-image' ? 'Chỉ câu có hình' : 'Chỉ câu không hình'}</span>
                </div>
              )}
              <div className="summary-tag">
                <Layers size={14} color="var(--primary-color)" />
                <span>
                  {selectedMode === 'lookup'
                    ? `Toàn bộ (${quiz.questions.length} câu)`
                    : config.questionCount === 'all'
                      ? `Toàn bộ (${totalQuestions} câu)`
                      : `${config.questionCount} câu hỏi`}
                </span>
              </div>
              {selectedMode !== 'lookup' && (
                <div className="summary-tag">
                  <Clock size={14} color="var(--primary-color)" />
                  <span>{config.timeLimitMinutes ? `${config.timeLimitMinutes} phút` : 'Không giới hạn thời gian'}</span>
                </div>
              )}
            </div>
          </div>

          <button 
            type="button"
            className="setup-start-btn" 
            onClick={handleStart}
          >
            {selectedMode === 'lookup' ? <FileSearch size={20} /> : <Play size={20} fill="white" />}
            <span>{selectedMode === 'lookup' ? 'Mở chế độ Tra câu' : 'Bắt đầu làm bài thi ngay'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
