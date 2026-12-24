import { useState, useEffect, useRef, useCallback } from 'react';
import { flushSync } from 'react-dom';
import { Routes, Route, Navigate, Link, useLocation, useNavigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import ImportQuiz from './pages/ImportQuiz';
import QuizSetup from './pages/QuizSetup';
import QuizLookup from './pages/QuizLookup';
import QuizTaking from './pages/QuizTaking';
import type { ActiveQuizSessionInfo } from './pages/QuizTaking';
import QuizResult from './pages/QuizResult';
import QuizReview from './pages/QuizReview';
import IrregularVerbsTable from './pages/IrregularVerbsTable';
import PronunciationEdPage from './pages/PronunciationEdPage';
import EnglishTensesPage from './pages/EnglishTensesPage';
import GrammarTopicPage from './pages/GrammarTopicPage';
import PrepositionsPage from './pages/PrepositionsPage';
import EnglishTimePage from './pages/EnglishTimePage';
import { Menu, Moon, Sun, Search, FileSearch } from 'lucide-react';

import TopNav, { ExamNavLink } from './components/TopNav';
import MobileBottomNav from './components/MobileBottomNav';
import QuestionSearchSheet from './components/QuestionSearchSheet';

function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const pathname = location.pathname;

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(prev => !prev);
  };

  // Tra cứu câu hỏi & đáp án (chỉ dùng trên điện thoại / máy tính bảng ≤ 1023px).
  // Mở bằng 1 lớp phủ toàn màn hình nên không làm mất bài đang làm; nút Back của điện thoại sẽ đóng lớp phủ.
  const [isQuestionSearchOpen, setIsQuestionSearchOpen] = useState<boolean>(false);
  const [searchTargetQuizId, setSearchTargetQuizId] = useState<string | null>(null);
  const [activeQuizSession, setActiveQuizSession] = useState<ActiveQuizSessionInfo | null>(null);
  const questionSearchOpenRef = useRef<boolean>(false);
  const questionSearchInputRef = useRef<HTMLInputElement | null>(null);

  const openQuestionSearch = useCallback(
    (explicitQuizId?: string | null) => {
      const targetQuiz = explicitQuizId !== undefined ? explicitQuizId : (activeQuizSession?.quizId ?? null);
      if (questionSearchOpenRef.current) {
        setSearchTargetQuizId(targetQuiz);
        questionSearchInputRef.current?.focus();
        return;
      }
      questionSearchOpenRef.current = true;
      try {
        window.history.pushState({ ...(window.history.state || {}), qsOpen: true }, '');
      } catch {
        /* bỏ qua nếu trình duyệt chặn pushState */
      }
      // flushSync để ô input hiện ngay trong cùng sự kiện chạm → iOS Safari tự bật bàn phím ở lần chạm đầu tiên
      flushSync(() => {
        setSearchTargetQuizId(targetQuiz);
        setIsMobileMenuOpen(false);
        setIsQuestionSearchOpen(true);
      });
      questionSearchInputRef.current?.focus();
    },
    [activeQuizSession?.quizId],
  );

  const closeQuestionSearch = useCallback(() => {
    if (!questionSearchOpenRef.current) return;
    questionSearchOpenRef.current = false;
    setIsQuestionSearchOpen(false);
    if (window.history.state && window.history.state.qsOpen) {
      window.history.back();
    }
  }, []);

  const handleJumpToQuizQuestion = useCallback(
    (questionId: string) => {
      activeQuizSession?.jumpToQuestion(questionId);
    },
    [activeQuizSession],
  );

  useEffect(() => {
    const handlePopState = () => {
      if (questionSearchOpenRef.current && !(window.history.state && window.history.state.qsOpen)) {
        questionSearchOpenRef.current = false;
        setIsQuestionSearchOpen(false);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Đóng lớp phủ tra cứu nếu chuyển sang đường dẫn khác
  useEffect(() => {
    if (questionSearchOpenRef.current) {
      questionSearchOpenRef.current = false;
      setIsQuestionSearchOpen(false);
    }
  }, [pathname]);

  // Tự động cuộn lên đầu trang khi đổi đường dẫn URL
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);

  // Khóa cuộn nền khi mở menu ngăn kéo / lớp phủ tra cứu trên điện thoại / máy tính bảng
  useEffect(() => {
    const syncLock = () => {
      if (window.innerWidth > 1023 && isQuestionSearchOpen) {
        // Xoay sang màn hình rộng (giao diện máy tính): lớp phủ chỉ dành cho điện thoại nên tự đóng.
        closeQuestionSearch();
      }
      if (window.innerWidth <= 1023 && (isMobileMenuOpen || isQuestionSearchOpen)) {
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
  }, [isMobileMenuOpen, isQuestionSearchOpen, closeQuestionSearch]);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('quiz-theme');
    return (saved === 'dark' || saved === 'light') ? saved : 'dark';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('quiz-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  // Phím tắt toàn cục:
  // - Command + / (Mac) hoặc Ctrl + / (Windows): mở tra cứu 100 động từ BQT & focus ô tìm kiếm
  // - Command + . (Mac) hoặc Ctrl + . (Windows): mở chế độ "Nhập 2 dạng còn lại" & focus ngay vào ô nhập
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && (e.key === '/' || e.code === 'Slash')) {
        e.preventDefault();
        if (pathname !== '/irregular-verbs') {
          navigate('/irregular-verbs');
        }
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent('focus-irregular-search'));
        }, 50);
      } else if ((e.metaKey || e.ctrlKey) && (e.key === '.' || e.code === 'Period')) {
        e.preventDefault();
        if (pathname !== '/irregular-verbs/practice') {
          navigate('/irregular-verbs/practice');
        }
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent('focus-irregular-drill'));
        }, 50);
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [pathname, navigate]);

  const getMobileHeaderTitle = () => {
    if (pathname === '/') return 'Quiz Local';
    if (pathname === '/english') return 'Tài liệu Tiếng Anh';
    if (pathname.startsWith('/tenses')) return '12 Thì Tiếng Anh';
    if (pathname === '/irregular-verbs/practice') return 'Nhập 2 dạng BQT';
    if (pathname.startsWith('/irregular-verbs')) return 'Động từ BQT';
    if (pathname.startsWith('/prepositions')) return 'Giới từ';
    if (pathname === '/ed-rules') return 'Quy tắc đuôi -ed';
    if (pathname === '/telling-time') return 'Đọc giờ Tiếng Anh';
    if (pathname === '/grammar/this-that') return 'This / That / These / Those';
    if (pathname === '/grammar/countable') return 'Đếm được & Không đếm được';
    if (pathname === '/grammar/a-an') return 'Mạo từ A / An';
    if (pathname === '/grammar/how-much-many') return 'How much & How many';
    if (pathname === '/grammar/some-any-a-an') return 'Some / Any / A / An';
    if (pathname.startsWith('/setup')) return 'Cấu hình bài thi';
    if (pathname.startsWith('/lookup')) return 'Tra câu hỏi';
    if (pathname.startsWith('/taking')) return 'Làm bài thi';
    if (pathname.startsWith('/result')) return 'Kết quả bài thi';
    if (pathname.startsWith('/review')) return 'Xem lại bài làm';
    if (pathname === '/import') return 'Thêm bộ đề';
    return 'Quiz Local';
  };

  const isSetupPage = pathname.startsWith('/setup');
  const isLookupPage = pathname.startsWith('/lookup');
  const isTakingPage = pathname.startsWith('/taking');
  const isDashboardPage = pathname === '/' || pathname === '/english';
  const showMobileBottomNav = !isTakingPage && !isLookupPage;

  return (
    <div className={`app top-nav-layout ${isSetupPage ? 'app-setup-page' : ''} ${isLookupPage ? 'app-lookup-page' : ''} ${showMobileBottomNav ? 'has-mobile-bottom-nav' : ''}`}>
      {/* Thân ứng dụng với thanh điều hướng ngang phía trên */}
      <div className="app-layout">
        <TopNav
          isMobileMenuOpen={isMobileMenuOpen}
          onToggleMobileMenu={toggleMobileMenu}
          currentTheme={theme}
          onToggleTheme={toggleTheme}
          onOpenQuestionSearch={openQuestionSearch}
        />

        {/* Mobile Top Header (only visible on mobile <= 1023px) */}
        <header className="mobile-header">
          <div className="mobile-header-left">
            <button
              type="button"
              className="mobile-hamburger-btn"
              onClick={toggleMobileMenu}
              aria-label="Mở menu điều hướng"
            >
              <Menu size={20} />
            </button>
            <Link to="/" className="mobile-header-title-wrap">
              <span className="mobile-header-logo">{getMobileHeaderTitle()}</span>
              {!isDashboardPage && (
                <span className="mobile-header-brand-sub">Quiz Local</span>
              )}
            </Link>
          </div>

          <div className="mobile-header-actions">
            <ExamNavLink />
            {!isLookupPage && (
              <button
                type="button"
                className="mobile-theme-btn mobile-qsearch-btn"
                onClick={() => openQuestionSearch()}
                aria-label="Tra cứu câu hỏi và đáp án"
                title="Tra cứu câu hỏi & đáp án"
              >
                <FileSearch size={19} />
              </button>
            )}
            {pathname !== '/irregular-verbs' && !isTakingPage && (
              <button
                type="button"
                className="mobile-theme-btn"
                onClick={() => {
                  navigate('/irregular-verbs');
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

        <main className={`container ${isSetupPage ? 'container-setup-100vh' : ''}`}>
          <Routes>
            <Route path="/" element={<Dashboard activeTab="materials" />} />
            <Route path="/english" element={<Dashboard activeTab="english" />} />
            <Route path="/import" element={<ImportQuiz />} />
            <Route path="/setup/:quizId" element={<QuizSetup />} />
            <Route path="/lookup/:quizId" element={<QuizLookup />} />
            <Route
              path="/taking/:progressId"
              element={
                <QuizTaking
                  onOpenSearch={openQuestionSearch}
                  onSessionChange={setActiveQuizSession}
                />
              }
            />
            <Route path="/result/:progressId" element={<QuizResult />} />
            <Route path="/review/:progressId" element={<QuizReview />} />
            <Route path="/irregular-verbs" element={<IrregularVerbsTable />} />
            <Route path="/irregular-verbs/practice" element={<IrregularVerbsTable />} />
            <Route path="/ed-rules" element={<PronunciationEdPage />} />
            <Route path="/tenses" element={<EnglishTensesPage />} />
            <Route path="/tenses/:tenseId" element={<EnglishTensesPage />} />
            <Route path="/prepositions" element={<PrepositionsPage />} />
            <Route path="/prepositions/:prepId" element={<PrepositionsPage />} />
            <Route path="/telling-time" element={<EnglishTimePage />} />
            <Route path="/grammar/:topic" element={<GrammarTopicPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        {/* Lớp phủ tra cứu câu hỏi & đáp án (chỉ hiển thị trên điện thoại) */}
        <QuestionSearchSheet
          open={isQuestionSearchOpen}
          onClose={closeQuestionSearch}
          defaultQuizId={searchTargetQuizId}
          activeQuizId={activeQuizSession?.quizId ?? null}
          activeQuestionIds={activeQuizSession?.questionIds ?? null}
          onJumpToQuestion={handleJumpToQuizQuestion}
          inputRef={questionSearchInputRef}
        />

        {/* Thanh điều hướng dưới đáy cho điện thoại (ẩn khi đang làm bài thi) */}
        {showMobileBottomNav && (
          <MobileBottomNav
            isSidebarOpen={isMobileMenuOpen}
            onToggleMenu={toggleMobileMenu}
          />
        )}
      </div>
    </div>
  );
}

export default App;
