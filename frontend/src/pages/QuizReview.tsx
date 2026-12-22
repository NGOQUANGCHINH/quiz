import { QuestionHighlightedText } from '../components/QuestionHighlightedText';
import { useState } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import type { ProgressData } from '../types';
import { api } from '../utils/api';
import { ArrowLeft, Check, X, AlertTriangle } from 'lucide-react';
import { formatQuestionText } from './QuizTaking';
import { highlightAnswerDiffs } from '../utils/highlightDiffs';

const LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

export default function QuizReview() {
  const { progressId } = useParams<{ progressId: string }>();
  const location = useLocation();
  const stateProgress = (location.state as { progress?: ProgressData } | null)?.progress;
  const progress = stateProgress || (progressId ? api.getProgressByIdSync(progressId) : null);

  if (!progress) {
    return <Navigate to="/" replace />;
  }

  return <QuizReviewInner progress={progress} />;
}

function QuizReviewInner({ progress }: { progress: ProgressData }) {
  const [filter, setFilter] = useState<'all' | 'correct' | 'wrong' | 'unanswered'>('all');

  const questions = progress.questions.filter(q => {
    const ansId = progress.answers[q.id];
    const isEnMode = progress.vocabDirection === 'vi-en' || (q.enAnswers && q.enAnswers.some(a => a.id === ansId));
    const activeCorrectId = isEnMode ? (q.correctEnAnswerId || q.correctAnswerId) : q.correctAnswerId;
    const isCorrect = !!activeCorrectId && ansId === activeCorrectId;
    if (filter === 'all') return true;
    if (filter === 'correct') return ansId && isCorrect;
    if (filter === 'wrong') return ansId && !!activeCorrectId && !isCorrect;
    if (filter === 'unanswered') return !ansId;
    return true;
  });

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="quiz-review-sticky-bar" style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '1.5rem',
        position: 'sticky',
        top: 0,
        zIndex: 10,
        backgroundColor: 'var(--bg-color)',
        padding: '1rem 0',
        borderBottom: '1px solid var(--border-color)'
      }}>
        <Link to={`/result/${progress.id}`} state={{ progress }} className="btn btn-neutral">
          <ArrowLeft /> Quay lại kết quả
        </Link>
      </div>

      <h2 style={{ marginBottom: '1.5rem' }}>Xem lại bài: {progress.title}</h2>

      <div className="review-filter-group" style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <button className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-neutral'}`} onClick={() => setFilter('all')}>Tất cả</button>
        <button className={`btn ${filter === 'correct' ? 'btn-primary' : 'btn-neutral'}`} onClick={() => setFilter('correct')}>Đúng</button>
        <button className={`btn ${filter === 'wrong' ? 'btn-primary' : 'btn-neutral'}`} onClick={() => setFilter('wrong')}>Sai</button>
        <button className={`btn ${filter === 'unanswered' ? 'btn-primary' : 'btn-neutral'}`} onClick={() => setFilter('unanswered')}>Chưa làm</button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {questions.map((q, idx) => {
          const selectedId = progress.answers[q.id];
          const isEnMode = progress.vocabDirection === 'vi-en' || (q.enAnswers && q.enAnswers.some(a => a.id === selectedId));
          const activeAnswers = (isEnMode && q.enAnswers) ? q.enAnswers : q.answers;
          const activeCorrectId = isEnMode ? (q.correctEnAnswerId || q.correctAnswerId) : q.correctAnswerId;
          const isCorrect = selectedId === activeCorrectId;

          // Find original index in progress.questions to display correct question number
          const originalIdx = progress.questions.findIndex(origQ => origQ.id === q.id);

          return (
            <div key={q.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '1.2rem' }}>Câu {originalIdx + 1}</h3>
                {selectedId ? (
                  !activeCorrectId ?
                    <span style={{ color: 'var(--text-secondary)', fontWeight: 'bold' }}>Chưa có đáp án gốc</span> :
                  isCorrect ? 
                    <span style={{ color: 'var(--correct-color)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'bold' }}><Check /> Đúng</span> : 
                    <span style={{ color: 'var(--wrong-color)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'bold' }}><X /> Sai</span>
                ) : (
                  <span style={{ color: 'var(--text-secondary)', fontWeight: 'bold' }}>Chưa làm</span>
                )}
              </div>

              {q.needsReview && (
                <div
                  style={{
                    marginBottom: '1rem',
                    padding: '0.6rem 0.85rem',
                    borderRadius: '0.5rem',
                    backgroundColor: 'var(--ed-exc-bg)',
                    border: '1px solid var(--ed-exc-border)',
                    color: 'var(--ed-exc)',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.5rem',
                    fontSize: '0.88rem',
                    lineHeight: 1.45
                  }}
                >
                  <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>
                    <strong>Lưu ý kiểm tra lại:</strong> {q.needsReview}
                  </span>
                </div>
              )}

              <div
                className="standard-question-text"
                style={{ fontSize: '1.1rem', marginBottom: '1.5rem', whiteSpace: 'pre-wrap' }}
              >
                {isEnMode && q.definition ? (
                  <div>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.25rem' }}>Định nghĩa tiếng Việt:</span>
                    <strong>{q.definition}</strong>
                  </div>
                ) : (
                  <div>
                    {q.term ? (
                      <>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.25rem' }}>Thuật ngữ tiếng Anh:</span>
                        <strong>{q.term}</strong> {q.ipa && <span style={{ color: 'var(--primary-color)' }}> {q.ipa}</span>}
                      </>
                    ) : (
                      <span dangerouslySetInnerHTML={{ __html: formatQuestionText(q.question, q.keywords) }} />
                    )}
                  </div>
                )}
              </div>

              {(() => {
                const imgs = q.images && q.images.length > 0
                  ? q.images
                  : (q.image ? [q.image] : []);
                if (imgs.length === 0) return null;
                return (
                  <div style={{ marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.85rem' }}>
                    {imgs.map((imgSrc, imgIdx) => (
                      <div
                        key={imgIdx}
                        style={{
                          backgroundColor: '#ffffff',
                          padding: '0.5rem',
                          borderRadius: '0.65rem',
                          border: '1px solid var(--border-color)',
                          display: 'inline-flex',
                          maxWidth: '100%'
                        }}
                      >
                        <img
                          src={`${import.meta.env.BASE_URL}${imgSrc.startsWith('/') ? imgSrc.slice(1) : imgSrc}`}
                          alt={`Hình minh họa câu hỏi ${imgIdx + 1}`}
                          style={{ maxWidth: '100%', maxHeight: '360px', objectFit: 'contain', display: 'block' }}
                        />
                      </div>
                    ))}
                  </div>
                );
              })()}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {activeAnswers.length === 0 ? (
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
                  const isVocabQ = !!(q.term && q.definition);
                  const diffHighlighted = !isVocabQ
                    ? highlightAnswerDiffs(activeAnswers)
                    : activeAnswers.map(a => a.text);
                  return activeAnswers.map((ans, aIdx) => {
                  const isSelected = selectedId === ans.id;
                  const isActuallyCorrect = !!activeCorrectId && activeCorrectId === ans.id;

                  let bgColor = 'var(--surface-color)';
                  let borderColor = 'var(--border-color)';
                  let icon = null;

                  if (isActuallyCorrect) {
                    bgColor = 'var(--correct-bg)';
                    borderColor = 'var(--correct-color)';
                    icon = <Check style={{ color: 'var(--correct-color)' }} />;
                  } else if (isSelected && activeCorrectId) {
                    bgColor = 'var(--wrong-bg)';
                    borderColor = 'var(--wrong-color)';
                    icon = <X style={{ color: 'var(--wrong-color)' }} />;
                  } else if (isSelected) {
                    bgColor = 'var(--primary-light)';
                    borderColor = 'var(--primary-color)';
                  }

                  return (
                    <div key={ans.id} style={{ 
                      padding: '1rem', 
                      borderRadius: '0.5rem', 
                      border: `2px solid ${borderColor}`,
                      backgroundColor: bgColor,
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '1rem'
                    }}>
                      <div style={{ 
                        width: '24px', height: '24px', 
                        borderRadius: '50%', 
                        border: `1px solid ${borderColor}`,
                        display: 'flex', justifyContent: 'center', alignItems: 'center',
                        flexShrink: 0,
                        fontWeight: 'bold',
                        fontSize: '0.9rem',
                        backgroundColor: isActuallyCorrect ? 'var(--correct-color)' : (isSelected ? (activeCorrectId ? 'var(--wrong-color)' : 'var(--primary-color)') : 'transparent'),
                        color: (isActuallyCorrect || isSelected) ? 'white' : 'inherit'
                      }}>
                        {LABELS[aIdx] ?? String.fromCharCode(65 + aIdx)}
                      </div>
                      <div style={{ flex: 1, whiteSpace: 'pre-wrap', marginTop: '1px' }}>
                        {isActuallyCorrect && q.answerKeywords?.length
                          ? <QuestionHighlightedText text={ans.text} keywords={q.answerKeywords} />
                          : diffHighlighted[aIdx]}
                      </div>
                      {icon}
                    </div>
                  );
                  });
                })()}
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
}
