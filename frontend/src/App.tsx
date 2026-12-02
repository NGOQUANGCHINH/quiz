import React, { useState, useEffect } from 'react';
import Dashboard from './pages/Dashboard';
import ImportQuiz from './pages/ImportQuiz';
import QuizSetup from './pages/QuizSetup';
import QuizTaking from './pages/QuizTaking';
import QuizResult from './pages/QuizResult';
import QuizReview from './pages/QuizReview';
import IrregularVerbsTable from './pages/IrregularVerbsTable';
import PronunciationEdPage from './pages/PronunciationEdPage';
import EnglishTensesPage from './pages/EnglishTensesPage';
import GrammarTopicPage from './pages/GrammarTopicPage';
import PrepositionsPage from './pages/PrepositionsPage';
import type { ProgressData } from './types';
import { Menu, Moon, Sun, Search } from 'lucide-react';

import SidebarNav from './components/SidebarNav';
import MobileBottomNav from './components/MobileBottomNav';

function App() {
  const [currentPage, setCurrentPage] = useState<string>(() => sessionStorage.getItem('quiz-current-page') || 'dashboard');
  const [selectedQuizId, setSelectedQuizId] = useState<string | null>(() => sessionStorage.getItem('quiz-selected-id'));
  const [progressData, setProgressData] = useState<ProgressData | null>(() => {
    const saved = sessionStorage.getItem('quiz-progress-data');
    return saved ? JSON.parse(saved) : null;
  });
  const [activeTab, setActiveTab] = useState<'materials' | 'english'>(() => {
    const saved = localStorage.getItem('study_tab_mode');
    return (saved === 'english' || saved === 'materials') ? saved : 'materials';
  });
  const [isSidebarExpanded, setIsSidebarExpanded] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.innerWidth <= 1023) {
      return false;
    }
    const saved = localStorage.getItem('sidebar_expanded');
    return saved === 'true';
  });

  const toggleSidebar = () => {
    setIsSidebarExpanded(prev => {
      const next = !prev;
      if (window.innerWidth > 1023) {
        localStorage.setItem('sidebar_expanded', String(next));
      }
      return next;
    });
  };

  // Khóa cuộn nền khi mở menu ngăn kéo trên điện thoại / máy tính bảng
  useEffect(() => {
    const syncLock = () => {
      if (window.innerWidth <= 1023 && isSidebarExpanded) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = '';
      }
    };
    syncLock();
    window.addEventListener('resize', syncLock);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('resize', syncLock);
    };
  }, [isSidebarExpanded]);

  const handleTabChange = (tab: 'materials' | 'english') => {
    setActiveTab(tab);
    localStorage.setItem('study_tab_mode', tab);
    if (currentPage !== 'dashboard') {
      navigate('dashboard');
    }
  };

  // Handle broken state where page requires progressData but it's null
  useEffect(() => {
    if (['taking', 'result', 'review'].includes(currentPage) && !progressData) {
      setCurrentPage('dashboard');
      sessionStorage.setItem('quiz-current-page', 'dashboard');
    }
  }, [currentPage, progressData]);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('quiz-theme');
    return (saved === 'dark' || saved === 'light') ? saved : 'dark';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('quiz-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const [hasSavedProgress, setHasSavedProgress] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem('quiz_progress');
      if (!raw) return false;
      const list = JSON.parse(raw);
      return Array.isArray(list) && list.some((p: any) => p && p.answers && Object.keys(p.answers).length > 0);
    } catch {
      return false;
    }
  });

  const checkSavedProgress = () => {
    try {
      const raw = localStorage.getItem('quiz_progress');
      if (!raw) {
        setHasSavedProgress(false);
        return;
      }
      const list = JSON.parse(raw);
      const has = Array.isArray(list) && list.some((p: any) => p && p.answers && Object.keys(p.answers).length > 0);
      setHasSavedProgress(has);
    } catch {
      setHasSavedProgress(false);
    }
  };

  useEffect(() => {
    checkSavedProgress();
    window.addEventListener('progress-updated', checkSavedProgress);
    window.addEventListener('storage', checkSavedProgress);
    return () => {
      window.removeEventListener('progress-updated', checkSavedProgress);
      window.removeEventListener('storage', checkSavedProgress);
    };
  }, [currentPage]);

  // Phím tắt toàn cục Command + / (Mac) hoặc Ctrl + / (Windows) để mở ngay tra cứu & tìm kiếm
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && (e.key === '/' || e.code === 'Slash')) {
        e.preventDefault();
        if (currentPage !== 'irregular-verbs') {
          navigate('irregular-verbs');
        }
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent('focus-irregular-search'));
        }, 50);
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [currentPage]);

  const navigate = (page: string, params?: any) => {
    if (params?.quizId) {
      setSelectedQuizId(params.quizId);
      sessionStorage.setItem('quiz-selected-id', params.quizId);
    } else {
      setSelectedQuizId(null);
      sessionStorage.removeItem('quiz-selected-id');
    }

    if (params?.progress) {
      setProgressData(params.progress);
      sessionStorage.setItem('quiz-progress-data', JSON.stringify(params.progress));
    } else if (page !== 'taking' && page !== 'result' && page !== 'review') {
      setProgressData(null);
      sessionStorage.removeItem('quiz-progress-data');
    }

    setCurrentPage(page);
    sessionStorage.setItem('quiz-current-page', page);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  };

  const getMobileHeaderTitle = () => {
    switch (currentPage) {
      case 'dashboard':
        return activeTab === 'english' ? 'Tài liệu Tiếng Anh' : 'Quiz Local';
      case 'tenses':
        return '12 Thì Tiếng Anh';
      case 'irregular-verbs':
        return 'Động từ BQT';
      case 'this-that':
        return 'This / That / These / Those';
      case 'prepositions':
        return 'Giới từ';
      case 'countable':
        return 'Đếm được & Không đếm được';
      case 'a-an':
        return 'Mạo từ A / An';
      case 'ed-rules':
        return 'Quy tắc đuôi -ed';
      case 'setup':
        return 'Cấu hình bài thi';
      case 'taking':
        return 'Làm bài thi';
      case 'result':
        return 'Kết quả bài thi';
      case 'review':
        return 'Xem lại bài làm';
      case 'import':
        return 'Thêm bộ đề';
      default:
        return 'Quiz Local';
    }
  };

  const showMobileBottomNav = currentPage !== 'taking';

  return (
    <div className={`app ${isSidebarExpanded ? 'sidebar-expanded' : 'sidebar-collapsed'} ${currentPage === 'setup' ? 'app-setup-page' : ''} ${showMobileBottomNav ? 'has-mobile-bottom-nav' : ''}`}>
      {/* Thân ứng dụng chứa Sidebar Mega Nav chiếm 100vh và nội dung chính */}
      <div className="app-layout">
        <SidebarNav 
          isExpanded={isSidebarExpanded} 
          onToggleExpand={toggleSidebar}
          currentPage={currentPage}
          activeTab={activeTab}
          hasProgress={hasSavedProgress}
          selectedQuizId={selectedQuizId}
          onNavigate={navigate}
          onTabChange={handleTabChange}
          currentTheme={theme}
          onToggleTheme={toggleTheme}
        />

        {/* Mobile Top Header (only visible on mobile <= 768px) */}
        <header className="mobile-header">
          <div className="mobile-header-left">
            <button 
              type="button"
              className="mobile-hamburger-btn"
              onClick={toggleSidebar}
              aria-label="Mở menu điều hướng"
            >
              <Menu size={20} />
            </button>
            <div 
              className="mobile-header-title-wrap"
              onClick={() => { if (currentPage !== 'dashboard') navigate('dashboard'); }}
            >
              <span className="mobile-header-logo">
                {getMobileHeaderTitle()}
              </span>
              {currentPage !== 'dashboard' && (
                <span className="mobile-header-brand-sub">Quiz Local</span>
              )}
            </div>
          </div>

          <div className="mobile-header-actions">
            {currentPage !== 'irregular-verbs' && currentPage !== 'taking' && (
              <button
                type="button"
                className="mobile-theme-btn"
                onClick={() => {
                  navigate('irregular-verbs');
                  setTimeout(() => {
                    window.dispatchEvent(new CustomEvent('focus-irregular-search'));
                  }, 120);
                }}
                aria-label="Tra cứu nhanh động từ bất quy tắc"
                title="Tra cứu động từ BQT"
              >
                <Search size={18} />
              </button>
            )}
            <button 
              type="button"
              className="mobile-theme-btn"
              onClick={toggleTheme}
              aria-label="Đổi giao diện sáng tối"
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
          </div>
        </header>

        <main className={`container ${currentPage === 'setup' ? 'container-setup-100vh' : ''}`}>
          {currentPage === 'dashboard' && <Dashboard navigate={navigate} activeTab={activeTab} onTabChange={handleTabChange} />}
          {currentPage === 'import' && <ImportQuiz navigate={navigate} />}
          {currentPage === 'setup' && selectedQuizId && <QuizSetup quizId={selectedQuizId} navigate={navigate} />}
          {currentPage === 'taking' && progressData && <QuizTaking progress={progressData} navigate={navigate} />}
          {currentPage === 'result' && progressData && <QuizResult progress={progressData} navigate={navigate} />}
          {currentPage === 'review' && progressData && <QuizReview progress={progressData} navigate={navigate} />}
          {currentPage === 'irregular-verbs' && <IrregularVerbsTable navigate={navigate} />}
          {currentPage === 'ed-rules' && <PronunciationEdPage navigate={navigate} />}
          {currentPage === 'this-that' && <GrammarTopicPage topic="this-that" navigate={navigate} />}
          {currentPage === 'prepositions' && <PrepositionsPage navigate={navigate} />}
          {currentPage === 'countable' && <GrammarTopicPage topic="countable" navigate={navigate} />}
          {currentPage === 'a-an' && <GrammarTopicPage topic="a-an" navigate={navigate} />}
          {currentPage === 'tenses' && <EnglishTensesPage navigate={navigate} />}
        </main>

        {/* Thanh điều hướng dưới đáy cho điện thoại (ẩn khi đang làm bài thi) */}
        {showMobileBottomNav && (
          <MobileBottomNav
            currentPage={currentPage}
            activeTab={activeTab}
            isSidebarOpen={isSidebarExpanded}
            onNavigate={navigate}
            onTabChange={handleTabChange}
            onToggleMenu={toggleSidebar}
          />
        )}
      </div>
    </div>
  );
}

export default App;
