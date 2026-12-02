import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  BookOpen,
  GraduationCap,
  Plus,
  RefreshCw,
  Moon,
  Sun,
  Home,
  Languages,
  Search,
  Sparkles,
  Clock,
  X,
  Command,
  MapPin,
  Layers,
  Hash,
  Type,
  ChevronDown
} from 'lucide-react';

interface TopNavProps {
  isMobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
  currentPage: string;
  activeTab: 'materials' | 'english';
  selectedQuizId?: string | null;
  onNavigate: (page: string, params?: any) => void;
  onTabChange: (tab: 'materials' | 'english') => void;
  currentTheme: 'light' | 'dark';
  onToggleTheme: () => void;
}

interface NavItem {
  id: string;
  label: string;
  desc: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  isActive: boolean;
  badge?: React.ReactNode;
  onClick: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  isMobileMenuOpen,
  onToggleMobileMenu,
  currentPage,
  activeTab,
  selectedQuizId,
  onNavigate,
  onTabChange,
  currentTheme,
  onToggleTheme
}) => {
  const [openDropdown, setOpenDropdown] = useState<'grammar' | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const hoverTimerRef = useRef<number | null>(null);

  const clearHoverTimer = useCallback(() => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  }, []);

  const handleDropdownEnter = useCallback(() => {
    clearHoverTimer();
    setOpenDropdown('grammar');
  }, [clearHoverTimer]);

  const handleDropdownLeave = useCallback(() => {
    clearHoverTimer();
    hoverTimerRef.current = window.setTimeout(() => {
      setOpenDropdown(null);
    }, 140);
  }, [clearHoverTimer]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        clearHoverTimer();
        setOpenDropdown(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        clearHoverTimer();
        setOpenDropdown(null);
        if (isMobileMenuOpen) onToggleMobileMenu();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      clearHoverTimer();
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileMenuOpen, onToggleMobileMenu, clearHoverTimer]);

  const closeMenus = () => {
    setOpenDropdown(null);
    if (window.innerWidth <= 1023 && isMobileMenuOpen) {
      onToggleMobileMenu();
    }
  };

  const runNav = (fn: () => void) => {
    fn();
    closeMenus();
  };

  const handleUpdate = () => {
    runNav(() => {
      if (currentPage === 'taking' || currentPage === 'review') {
        window.dispatchEvent(new CustomEvent('global-update'));
      } else {
        window.location.reload();
      }
    });
  };

  const openVerbSearch = () => {
    runNav(() => {
      if (currentPage !== 'irregular-verbs') {
        onNavigate('irregular-verbs');
      }
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('focus-irregular-search'));
      }, 80);
    });
  };

  const isIrregularQuizActive =
    (currentPage === 'setup' || currentPage === 'taking' || currentPage === 'review') &&
    selectedQuizId === 'english-irregular-verbs';

  const grammarDropdownItems: NavItem[] = [
    {
      id: 'ed-rules',
      label: 'Quy tắc đọc đuôi -ed',
      desc: 'Mẹo nhớ /t/, /d/, /ɪd/ & thần chú',
      icon: Sparkles,
      isActive: currentPage === 'ed-rules',
      onClick: () => runNav(() => onNavigate('ed-rules'))
    },
    {
      id: 'this-that',
      label: 'This / That / These / Those',
      desc: 'Chỉ định gần – xa, số ít – số nhiều',
      icon: Type,
      isActive: currentPage === 'this-that',
      onClick: () => runNav(() => onNavigate('this-that'))
    },
    {
      id: 'countable',
      label: 'Đếm được & Không đếm được',
      desc: 'Countable / Uncountable, much – many',
      icon: Layers,
      isActive: currentPage === 'countable',
      onClick: () => runNav(() => onNavigate('countable'))
    },
    {
      id: 'a-an',
      label: 'Mạo từ A / An',
      desc: 'Cách chọn a hay an theo âm đầu',
      icon: Hash,
      isActive: currentPage === 'a-an',
      onClick: () => runNav(() => onNavigate('a-an'))
    },
    {
      id: 'english-irregular-verbs',
      label: '100 Động từ bất quy tắc',
      desc: 'Luyện trắc nghiệm V1 – V2 – V3',
      icon: Languages,
      isActive: isIrregularQuizActive,
      onClick: () =>
        runNav(() => {
          onTabChange('english');
          onNavigate('setup', { quizId: 'english-irregular-verbs' });
        })
    },
    {
      id: 'irregular-verbs-table',
      label: 'Tra cứu động từ BQT',
      desc: 'Bảng tra cứu 100 từ có tìm kiếm',
      icon: Search,
      badge: (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '1px' }}>
          <Command size={10} />/
        </span>
      ),
      isActive: currentPage === 'irregular-verbs',
      onClick: () => runNav(() => onNavigate('irregular-verbs'))
    }
  ];

  const isGrammarDropdownActive =
    ['ed-rules', 'this-that', 'countable', 'a-an'].includes(currentPage) || isIrregularQuizActive;

  const primaryLinks = [
    {
      id: 'quiz',
      label: 'Ôn tập Quiz',
      icon: BookOpen,
      isActive: currentPage === 'dashboard' && activeTab === 'materials',
      onClick: () =>
        runNav(() => {
          onTabChange('materials');
          if (currentPage !== 'dashboard') onNavigate('dashboard');
        })
    },
    {
      id: 'english',
      label: 'Tiếng Anh',
      icon: GraduationCap,
      isActive: currentPage === 'dashboard' && activeTab === 'english',
      onClick: () =>
        runNav(() => {
          onTabChange('english');
          if (currentPage !== 'dashboard') onNavigate('dashboard');
        })
    },
    {
      id: 'tenses',
      label: '12 Thì',
      icon: Clock,
      isActive: currentPage === 'tenses',
      onClick: () => runNav(() => onNavigate('tenses'))
    },
    {
      id: 'prepositions',
      label: 'Giới từ',
      icon: MapPin,
      isActive: currentPage === 'prepositions',
      onClick: () => runNav(() => onNavigate('prepositions'))
    },
    {
      id: 'irregular-verbs',
      label: 'Động từ BQT',
      icon: Search,
      isActive: currentPage === 'irregular-verbs',
      onClick: () => runNav(() => onNavigate('irregular-verbs'))
    }
  ];

  const mobileGroups: { title: string; items: NavItem[] }[] = [
    {
      title: 'Học tập & Ôn thi',
      items: [
        {
          id: 'm-quiz',
          label: 'Ôn tập Quiz',
          desc: 'Luyện đề trắc nghiệm & thi thử',
          icon: BookOpen,
          isActive: currentPage === 'dashboard' && activeTab === 'materials',
          onClick: () =>
            runNav(() => {
              onTabChange('materials');
              if (currentPage !== 'dashboard') onNavigate('dashboard');
            })
        },
        {
          id: 'm-english',
          label: 'Tài liệu Tiếng Anh',
          desc: 'Ngữ pháp, từ vựng & bài đọc hiểu',
          icon: GraduationCap,
          isActive: currentPage === 'dashboard' && activeTab === 'english',
          onClick: () =>
            runNav(() => {
              onTabChange('english');
              if (currentPage !== 'dashboard') onNavigate('dashboard');
            })
        }
      ]
    },
    {
      title: 'Công cụ Tiếng Anh',
      items: [
        {
          id: 'm-tenses',
          label: '12 Thì trong Tiếng Anh',
          desc: 'Công thức (+, -, ?), cách dùng & ví dụ',
          icon: Clock,
          isActive: currentPage === 'tenses',
          onClick: () => runNav(() => onNavigate('tenses'))
        },
        {
          id: 'm-prepositions',
          label: 'Giới từ trong Tiếng Anh',
          desc: 'Thời gian, nơi chốn, chuyển động & đi kèm',
          icon: MapPin,
          isActive: currentPage === 'prepositions',
          onClick: () => runNav(() => onNavigate('prepositions'))
        },
        ...grammarDropdownItems
      ]
    },
    {
      title: 'Quản lý & Hệ thống',
      items: [
        {
          id: 'm-import',
          label: 'Thêm bộ đề mới',
          desc: 'Nạp tệp JSON câu hỏi hoặc bài học',
          icon: Plus,
          isActive: currentPage === 'import',
          onClick: () => runNav(() => onNavigate('import'))
        },
        {
          id: 'm-update',
          label: 'Update',
          desc: 'Đồng bộ & làm mới hệ thống',
          icon: RefreshCw,
          isActive: false,
          onClick: handleUpdate
        },
        {
          id: 'm-home',
          label: 'Về trang chủ',
          desc: 'Quay lại danh sách bộ đề chính',
          icon: Home,
          isActive: false,
          onClick: () =>
            runNav(() => {
              onTabChange('materials');
              if (currentPage !== 'dashboard') onNavigate('dashboard');
            })
        },
        {
          id: 'm-theme',
          label: currentTheme === 'light' ? 'Chế độ Tối' : 'Chế độ Sáng',
          desc: currentTheme === 'light' ? 'Chuyển sang nền tối dịu mắt' : 'Chuyển sang nền sáng',
          icon: currentTheme === 'light' ? Moon : Sun,
          isActive: false,
          onClick: () => onToggleTheme()
        }
      ]
    }
  ];

  return (
    <>
      {/* Thanh điều hướng ngang phía trên (Desktop >= 1024px) */}
      <header className="top-nav" aria-label="Thanh điều hướng ngang">
        <div className="top-nav-inner">
          {/* Logo bên trái */}
          <button
            type="button"
            className="top-nav-brand"
            onClick={() =>
              runNav(() => {
                onTabChange('materials');
                if (currentPage !== 'dashboard') onNavigate('dashboard');
              })
            }
            title="Quiz Local - Về trang chủ"
          >
            <span className="top-nav-brand-title">Quiz Local</span>
          </button>

          {/* Danh sách mục điều hướng ngang ở giữa */}
          <nav className="top-nav-links" aria-label="Điều hướng chính">
            {primaryLinks.map(link => {
              const IconComp = link.icon;
              return (
                <button
                  key={link.id}
                  type="button"
                  className={`top-nav-item ${link.isActive ? 'active' : ''}`}
                  onClick={link.onClick}
                  aria-current={link.isActive ? 'page' : undefined}
                >
                  <IconComp size={16} className="top-nav-item-icon" />
                  <span>{link.label}</span>
                </button>
              );
            })}

            {/* Menu thả xuống cho các chủ đề Ngữ pháp & Công cụ */}
            <div
              className="top-nav-dropdown-wrap"
              ref={dropdownRef}
              onMouseEnter={handleDropdownEnter}
              onMouseLeave={handleDropdownLeave}
            >
              <button
                type="button"
                className={`top-nav-item ${isGrammarDropdownActive || openDropdown === 'grammar' ? 'active' : ''}`}
                onClick={() => {
                  clearHoverTimer();
                  setOpenDropdown(prev => (prev === 'grammar' ? null : 'grammar'));
                }}
                aria-expanded={openDropdown === 'grammar'}
                aria-haspopup="menu"
              >
                <Sparkles size={16} className="top-nav-item-icon" />
                <span>Ngữ pháp</span>
                <ChevronDown
                  size={15}
                  className={`top-nav-chevron ${openDropdown === 'grammar' ? 'open' : ''}`}
                />
              </button>

              {openDropdown === 'grammar' && (
                <div className="top-nav-dropdown-panel" role="menu">
                  <div className="top-nav-dropdown-header">
                    Ngữ pháp &amp; Công cụ Tiếng Anh
                  </div>
                  <div className="top-nav-dropdown-grid">
                    {grammarDropdownItems.map(item => {
                      const IconComp = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="menuitem"
                          className={`top-nav-dropdown-item ${item.isActive ? 'active' : ''}`}
                          onClick={item.onClick}
                        >
                          <span className="top-nav-dropdown-icon">
                            <IconComp size={17} />
                          </span>
                          <span className="top-nav-dropdown-text">
                            <span className="top-nav-dropdown-label">
                              {item.label}
                              {item.badge && (
                                <span className="top-nav-kbd-badge">{item.badge}</span>
                              )}
                            </span>
                            <span className="top-nav-dropdown-desc">{item.desc}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Nhóm nút tiện ích bên phải */}
          <div className="top-nav-actions">
            <button
              type="button"
              className="top-nav-search-btn"
              onClick={openVerbSearch}
              title="Tra cứu nhanh động từ bất quy tắc (Cmd/Ctrl + /)"
              aria-label="Tra cứu nhanh động từ bất quy tắc"
            >
              <Search size={15} />
              <span className="top-nav-search-kbd">
                <Command size={11} />/
              </span>
            </button>

            <button
              type="button"
              className={`top-nav-icon-btn ${currentPage === 'import' ? 'active' : ''}`}
              onClick={() => runNav(() => onNavigate('import'))}
              title="Thêm bộ đề mới"
              aria-label="Thêm bộ đề mới"
            >
              <Plus size={17} />
            </button>

            <button
              type="button"
              className="top-nav-update-btn"
              onClick={handleUpdate}
              title="Đồng bộ & cập nhật dữ liệu mới nhất"
              aria-label="Update dữ liệu"
            >
              <RefreshCw size={15} />
              <span>Update</span>
            </button>

            <button
              type="button"
              className="top-nav-icon-btn"
              onClick={onToggleTheme}
              title={currentTheme === 'light' ? 'Chuyển sang Chế độ Tối' : 'Chuyển sang Chế độ Sáng'}
              aria-label="Đổi giao diện sáng tối"
            >
              {currentTheme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile / Tablet Drawer (<= 1023px) */}
      <div
        className={`mega-sidebar-backdrop ${isMobileMenuOpen ? 'active' : ''}`}
        onClick={onToggleMobileMenu}
        aria-hidden="true"
      />

      <aside
        className={`mega-sidebar top-nav-mobile-drawer ${isMobileMenuOpen ? 'expanded' : 'collapsed'}`}
        aria-label="Menu điều hướng di động"
      >
        <div className="mega-sidebar-header">
          <div
            className="mega-sidebar-brand"
            onClick={() =>
              runNav(() => {
                onTabChange('materials');
                if (currentPage !== 'dashboard') onNavigate('dashboard');
              })
            }
          >
            <span className="brand-title">Quiz Local</span>
          </div>
          <div className="mega-sidebar-menu-wrapper">
            <button
              type="button"
              className="mega-sidebar-menu-btn"
              onClick={onToggleMobileMenu}
              aria-label="Đóng menu"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="mega-sidebar-content">
          {mobileGroups.map((group, idx) => (
            <div key={idx} className="mega-sidebar-group">
              <div className="mega-sidebar-group-title">{group.title}</div>
              <div className="mega-sidebar-group-divider" />
              <div className="mega-sidebar-items">
                {group.items.map(item => {
                  const IconComp = item.icon;
                  return (
                    <div key={item.id} className="mega-sidebar-item-wrapper">
                      <button
                        type="button"
                        className={`mega-sidebar-item ${item.isActive ? 'active' : ''}`}
                        onClick={item.onClick}
                      >
                        <IconComp size={19} className="item-icon" />
                        <span className="item-label">{item.label}</span>
                        {item.badge && <span className="item-badge">{item.badge}</span>}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </aside>
    </>
  );
};

export default TopNav;
