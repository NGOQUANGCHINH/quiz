import { useState, useEffect } from 'react';
import { Routes, Route, Navigate, Link, useLocation, useNavigate } from 'react-router-dom';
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
import { Menu, Moon, Sun, Search } from 'lucide-react';

import TopNav from './components/TopNav';
import MobileBottomNav from './components/MobileBottomNav';

function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const pathname = location.pathname;

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(prev => !prev);
  };

  // Tự động cuộn lên đầu trang khi đổi đường dẫn URL
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);

  // Khóa cuộn nền khi mở menu ngăn kéo trên điện thoại / máy tính bảng
  useEffect(() => {
    const syncLock = () => {
      if (window.innerWidth <= 1023 && isMobileMenuOpen) {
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
  }, [isMobileMenuOpen]);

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
    if (pathname === '/irregular-verbs/sort') return 'Kéo thả V1–V2–V3';
    if (pathname.startsWith('/irregular-verbs')) return 'Động từ BQT';
    if (pathname.startsWith('/prepositions')) return 'Giới từ';
    if (pathname === '/ed-rules') return 'Quy tắc đuôi -ed';
    if (pathname === '/grammar/this-that') return 'This / That / These / Those';
    if (pathname === '/grammar/countable') return 'Đếm được & Không đếm được';
    if (pathname === '/grammar/a-an') return 'Mạo từ A / An';
    if (pathname === '/grammar/how-much-many') return 'How much & How many';
    if (pathname === '/grammar/some-any-a-an') return 'Some / Any / A / An';
    if (pathname.startsWith('/setup')) return 'Cấu hình bài thi';
    if (pathname.startsWith('/taking')) return 'Làm bài thi';
    if (pathname.startsWith('/result')) return 'Kết quả bài thi';
    if (pathname.startsWith('/review')) return 'Xem lại bài làm';
    if (pathname === '/import') return 'Thêm bộ đề';
    return 'Quiz Local';
  };

  const isSetupPage = pathname.startsWith('/setup');
  const isTakingPage = pathname.startsWith('/taking');
  const isDashboardPage = pathname === '/' || pathname === '/english';
  const showMobileBottomNav = !isTakingPage;

  return (
    <div className={`app top-nav-layout ${isSetupPage ? 'app-setup-page' : ''} ${showMobileBottomNav ? 'has-mobile-bottom-nav' : ''}`}>
      {/* Thân ứng dụng với thanh điều hướng ngang phía trên */}
      <div className="app-layout">
        <TopNav
          isMobileMenuOpen={isMobileMenuOpen}
          onToggleMobileMenu={toggleMobileMenu}
          currentTheme={theme}
          onToggleTheme={toggleTheme}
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
            <Route path="/taking/:progressId" element={<QuizTaking />} />
            <Route path="/result/:progressId" element={<QuizResult />} />
            <Route path="/review/:progressId" element={<QuizReview />} />
            <Route path="/irregular-verbs" element={<IrregularVerbsTable />} />
            <Route path="/irregular-verbs/practice" element={<IrregularVerbsTable />} />
            <Route path="/irregular-verbs/sort" element={<IrregularVerbsTable />} />
            <Route path="/ed-rules" element={<PronunciationEdPage />} />
            <Route path="/tenses" element={<EnglishTensesPage />} />
            <Route path="/tenses/:tenseId" element={<EnglishTensesPage />} />
            <Route path="/prepositions" element={<PrepositionsPage />} />
            <Route path="/prepositions/:prepId" element={<PrepositionsPage />} />
            <Route path="/grammar/:topic" element={<GrammarTopicPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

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
