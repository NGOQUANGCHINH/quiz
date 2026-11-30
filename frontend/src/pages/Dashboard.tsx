import React, { useEffect, useState } from 'react';
import { api } from '../utils/api';
import type { QuizSummary, ProgressData } from '../types';
import { Play, RotateCcw, Plus, Trash2, X, Sparkles, AlertTriangle, Search, Clock } from 'lucide-react';

interface Props {
  navigate: (page: string, params?: any) => void;
  activeTab?: 'materials' | 'english';
  onTabChange?: (tab: 'materials' | 'english') => void;
}

export default function Dashboard({ navigate, activeTab: propActiveTab }: Props) {
  const [quizzes, setQuizzes] = useState<QuizSummary[]>([]);
  const [progressList, setProgressList] = useState<ProgressData[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const deleteConfirmBtnRef = React.useRef<HTMLButtonElement>(null);
  const [internalTab] = useState<'materials' | 'english'>(() => {
    const saved = localStorage.getItem('study_tab_mode');
    return (saved === 'english' || saved === 'materials') ? saved : 'materials';
  });

  const activeTab = propActiveTab || internalTab;

  const loadData = async () => {
    try {
      const qList = await api.getQuizzes();
      setQuizzes(qList);
      const pList = await api.getProgressList();
      setProgressList(pList);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const resumeProgress = (progress: ProgressData) => {
    navigate('taking', { progress });
  };

  const confirmDelete = async () => {
    if (deleteConfirmId) {
      await api.deleteProgress(deleteConfirmId);
      setDeleteConfirmId(null);
      loadData();
    }
  };

  useEffect(() => {
    loadData();
    const handleProgressUpdate = () => {
      loadData();
    };
    window.addEventListener('progress-updated', handleProgressUpdate);
    return () => {
      window.removeEventListener('progress-updated', handleProgressUpdate);
    };
  }, []);

  // Tự động focus vào nút Xóa bài khi mở modal xác nhận xóa
  useEffect(() => {
    if (deleteConfirmId) {
      const timer = setTimeout(() => {
        deleteConfirmBtnRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [deleteConfirmId]);

  // Lắng nghe phím Enter (xác nhận xóa) và Escape (hủy) toàn cục khi mở modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setDeleteConfirmId(null);
      } else if (e.key === 'Enter') {
        if (deleteConfirmId) {
          e.preventDefault();
          confirmDelete();
        }
      }
    };

    if (deleteConfirmId) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [deleteConfirmId]);

  if (loading) return <div>Đang tải dữ liệu...</div>;

  // Filter quizzes according to active tab
  const materialQuizzes = quizzes.filter(q => q.category !== 'english');
  const englishDisplayList = quizzes.filter(q => q.category === 'english');

  // Helper to determine if a quiz belongs to English tab
  const isEnglishQuiz = (quizId: string, title?: string): boolean => {
    if (quizId.startsWith('english-')) return true;
    const found = quizzes.find(q => q.id === quizId);
    if (found && found.category === 'english') return true;
    const lowerTitle = (title || '').toLowerCase();
    return lowerTitle.includes('tiếng anh') || 
           lowerTitle.includes('english') || 
           lowerTitle.includes('toeic') || 
           lowerTitle.includes('ielts');
  };

  // Filter all valid in-progress quizzes
  const allActiveProgress = progressList.filter(p => p && p.answers && Object.keys(p.answers).length > 0);

  // Hiển thị riêng bài đang làm cho từng tab: tab nào chỉ hiển thị bài đang làm của tab đó
  const tabActiveProgress = allActiveProgress.filter(p => {
    const isEng = isEnglishQuiz(p.quizId, p.title);
    return activeTab === 'english' ? isEng : !isEng;
  });

  return (
    <div>
      {/* Dashboard Top Header Bar */}
      <div className="dashboard-header-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 className="dashboard-title" style={{ margin: 0, fontSize: '1.6rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            {activeTab === 'materials' ? 'Danh sách bộ đề Quiz' : 'Tài liệu học Tiếng Anh'}
          </h2>
        </div>

        <button className="btn btn-primary dashboard-add-btn" style={{ minWidth: '155px' }} onClick={() => navigate('import')}>
          <Plus /> {activeTab === 'materials' ? 'Thêm bộ đề' : 'Thêm tài liệu'}
        </button>
      </div>

      {/* Hiển thị bài đang làm riêng cho từng tab (không để chung) */}
      {tabActiveProgress.length > 0 && (
        <div id="in-progress-section" style={{ marginBottom: '3rem', paddingBottom: '2rem', borderBottom: '2px dashed var(--border-color)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ color: 'var(--primary-color)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.3rem' }}>
              <RotateCcw size={22} /> Bài đang làm ({tabActiveProgress.length})
            </h3>
          </div>

          <div className="dashboard-cards-grid">
            {tabActiveProgress.map(p => {
              const isEnglish = isEnglishQuiz(p.quizId, p.title);
              const answeredCount = Object.keys(p.answers || {}).length;
              const totalCount = p.questions?.length || 0;
              const percent = totalCount > 0 ? Math.round((answeredCount / totalCount) * 100) : 0;
              return (
                <div key={p.id} className="card dashboard-quiz-card" style={{ border: '2px solid var(--border-color)', position: 'relative' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                    <span className={`badge-pill ${isEnglish ? 'badge-english' : 'badge-code'}`}>
                      {isEnglish ? 'Tiếng Anh' : 'Quiz Lập trình'}
                    </span>
                    <span style={{ fontSize: '0.785rem', color: 'var(--text-secondary)' }}>
                      {new Date(p.timestamp).toLocaleDateString('vi-VN')}
                    </span>
                  </div>

                  <h3 style={{ marginBottom: '0.75rem', fontSize: '1.15rem', color: 'var(--text-primary)' }}>{p.title}</h3>

                  {/* Progress bar info */}
                  <div style={{ marginBottom: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                      <span>Đã làm: <strong>{answeredCount}</strong> / {totalCount} câu</span>
                      <span style={{ fontWeight: 700, color: 'var(--primary-color)' }}>{percent}%</span>
                    </div>
                    <div style={{ height: '7px', background: 'var(--neutral-bg)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ width: `${percent}%`, height: '100%', background: 'var(--primary-color)', borderRadius: '4px', transition: 'width 0.3s' }} />
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                    <button className="btn btn-primary" style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }} onClick={() => resumeProgress(p)}>
                      <Play size={16} /> Tiếp tục làm
                    </button>
                    <button className="btn btn-outline" style={{ padding: '0.5rem 0.75rem' }} onClick={() => setDeleteConfirmId(p.id)} title="Xóa bài dở này">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Khung nội dung chính với hiệu ứng mượt mà và triệt tiêu giật layout */}
      <div key={activeTab} className="tab-pane">
        <div className="dashboard-section-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <h3 style={{ margin: 0, fontSize: '1.35rem' }}>
              {activeTab === 'materials' ? 'Tất cả bộ đề ôn tập' : 'Danh mục chủ đề ôn luyện'}
            </h3>
          </div>
        </div>

        {activeTab === 'materials' ? (
          materialQuizzes.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
              <p style={{ color: 'var(--text-secondary)' }}>Chưa có bộ đề nào. Hãy thêm bộ đề mới!</p>
            </div>
          ) : (
            <div className="dashboard-cards-grid">
              {materialQuizzes.map(quiz => (
                <div key={quiz.id} className="card dashboard-quiz-card">
                  <h3 style={{ marginBottom: '0.5rem', fontSize: '1.2rem' }}>{quiz.title}</h3>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>{quiz.questionCount} câu hỏi</p>
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                    <button 
                      className="btn btn-primary" 
                      style={{ flex: 1, whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', padding: '0.65rem 1rem' }} 
                      onClick={() => navigate('setup', { quizId: quiz.id })}
                    >
                      <Play size={16} /> Bắt đầu làm
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="dashboard-cards-grid">
            {englishDisplayList.map(topic => (
              <div key={topic.id} className="card dashboard-quiz-card">
                <h3 style={{ marginBottom: '0.5rem', fontSize: '1.2rem' }}>{topic.title}</h3>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                  {topic.id === 'english-ed-pronunciation' 
                    ? 'Lý thuyết ngữ âm & Mẹo nhớ' 
                    : `${topic.questionCount || 0} câu hỏi`}
                </p>

                <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                  {/* Trường hợp đặc biệt: Quy tắc phát âm -ed là cẩm nang tra cứu lý thuyết trực quan */}
                  {topic.id === 'english-ed-pronunciation' ? (
                    <button 
                      className="btn btn-primary" 
                      style={{ width: '100%', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.45rem', padding: '0.65rem 1rem' }} 
                      onClick={() => navigate('ed-rules')}
                    >
                      <Sparkles size={16} /> Xem quy tắc phát âm
                    </button>
                  ) : topic.questionCount && topic.questionCount > 0 ? (
                    <>
                      <button 
                        className="btn btn-primary" 
                        style={{ flex: 1, whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', padding: '0.65rem 0.85rem' }} 
                        onClick={() => navigate('setup', { quizId: topic.id })}
                      >
                        <Play size={16} /> Bắt đầu làm
                      </button>
                      
                      {topic.id === 'english-irregular-verbs' && (
                        <button 
                          className="btn btn-outline" 
                          style={{ padding: '0.65rem 0.75rem', flexShrink: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                          title="Tra cứu bảng 100 động từ bất quy tắc (Cmd/Ctrl + /)"
                          onClick={() => navigate('irregular-verbs')}
                        >
                          <Search size={16} />
                        </button>
                      )}

                      {topic.id === 'english-12-tenses' && (
                        <button 
                          className="btn btn-outline" 
                          style={{ padding: '0.65rem 0.75rem', flexShrink: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                          title="Xem cẩm nang chi tiết 12 thì tiếng Anh"
                          onClick={() => navigate('tenses')}
                        >
                          <Clock size={16} />
                        </button>
                      )}
                    </>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal xác nhận xóa bài làm dở */}
      {deleteConfirmId && (
        <div className="modal-overlay" onClick={() => setDeleteConfirmId(null)}>
          <div className="modal-content" style={{ maxWidth: '440px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertTriangle size={20} color="var(--primary-color)" />
                <h3 style={{ margin: 0, fontSize: '1.15rem' }}>Xác nhận xóa bài</h3>
              </div>
              <button className="modal-close-btn" onClick={() => setDeleteConfirmId(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                Bạn có chắc chắn muốn xóa bài thi đang làm dở này? Dữ liệu tiến trình sẽ bị xóa khỏi trình duyệt.
              </p>
            </div>

            <div className="modal-footer">
              <button 
                className="btn btn-neutral" 
                onClick={() => setDeleteConfirmId(null)}
                title="Hủy thao tác xóa (Esc)"
              >
                Hủy
              </button>
              <button 
                ref={deleteConfirmBtnRef}
                className="btn btn-primary" 
                onClick={confirmDelete}
                autoFocus
                title="Xác nhận xóa bài (Enter)"
              >
                Xóa bài
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
