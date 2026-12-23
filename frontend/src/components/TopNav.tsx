import React, { useState, useRef, useEffect, useCallback } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  BookOpen,
  CalendarDays,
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
  Clock3,
  X,
  Command,
  MapPin,
  Layers,
  Hash,
  Type,
  ChevronDown,
  HelpCircle,
  ListChecks,
  ArrowRight,
  Users,
  FileCheck2,
  Keyboard,
  FileSearch,
} from "lucide-react";

export function ExamNavLink({ onClick }: { onClick?: () => void }) {
  const { pathname, search } = useLocation();
  const active = pathname === "/" && new URLSearchParams(search).has("lich-thi");
  return (
    <Link
      to="/?lich-thi=1"
      className="exam-nav-link"
      title="Tra lịch thi HUBT"
      aria-label="Tra lịch thi HUBT"
      aria-current={active ? "page" : undefined}
      onClick={onClick}
    >
      <CalendarDays size={18} />
      <span>Tra lịch thi</span>
    </Link>
  );
}

interface TopNavProps {
  isMobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
  currentTheme: "light" | "dark";
  onToggleTheme: () => void;
  onOpenQuestionSearch?: () => void;
}

interface NavLinkItem {
  id: string;
  /** Đường dẫn trang. Bỏ trống khi mục chỉ chạy hành động (onClick), ví dụ mở lớp phủ tra cứu. */
  to?: string;
  onClick?: () => void;
  /** Chỉ hiện ở menu điện thoại / máy tính bảng, ẩn khỏi Mega Menu trên máy tính. */
  mobileOnly?: boolean;
  label: string;
  desc: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  iconTone?: "red" | "blue" | "green" | "amber" | "purple" | "teal";
  isActive: boolean;
  badge?: React.ReactNode;
}

export const TopNav: React.FC<TopNavProps> = ({
  isMobileMenuOpen,
  onToggleMobileMenu,
  currentTheme,
  onToggleTheme,
  onOpenQuestionSearch,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const pathname = location.pathname;

  const [openDropdown, setOpenDropdown] = useState<"grammar" | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  const hoverTimerRef = useRef<number | null>(null);

  const clearHoverTimer = useCallback(() => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  }, []);

  const handleDropdownEnter = useCallback(() => {
    clearHoverTimer();
    setOpenDropdown("grammar");
  }, [clearHoverTimer]);

  const handleDropdownLeave = useCallback(() => {
    clearHoverTimer();
    hoverTimerRef.current = window.setTimeout(() => {
      setOpenDropdown(null);
    }, 150);
  }, [clearHoverTimer]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        clearHoverTimer();
        setOpenDropdown(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        clearHoverTimer();
        setOpenDropdown(null);
        if (isMobileMenuOpen) onToggleMobileMenu();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      clearHoverTimer();
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMobileMenuOpen, onToggleMobileMenu, clearHoverTimer]);

  const closeMenus = () => {
    setOpenDropdown(null);
    if (window.innerWidth <= 1023 && isMobileMenuOpen) {
      onToggleMobileMenu();
    }
  };

  const handleUpdate = () => {
    closeMenus();
    if (pathname.startsWith("/taking") || pathname.startsWith("/review")) {
      window.dispatchEvent(new CustomEvent("global-update"));
    } else {
      window.location.reload();
    }
  };

  const openVerbSearch = () => {
    closeMenus();
    if (pathname !== "/irregular-verbs") {
      navigate("/irregular-verbs");
    }
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent("focus-irregular-search"));
    }, 80);
  };

  // Danh sách phẳng tất cả tính năng trong Mega Menu (không chia tiêu đề cột).
  // QUY TẮC: Bất kỳ tính năng mới nào thêm vào dự án đều phải thêm vào danh sách này để tìm nhanh.
  const megaItems: NavLinkItem[] = [
    {
      id: "exam-schedule",
      to: "/?lich-thi=1",
      label: "Tra lịch thi HUBT",
      desc: "Đồng bộ ngày, giờ và phòng thi",
      icon: CalendarDays,
      iconTone: "teal",
      isActive: pathname === "/" && location.search.includes("lich-thi"),
    },
    {
      id: "mega-question-search",
      label: "Tra cứu câu hỏi & đáp án",
      desc: "Gõ từ trong câu hỏi/đáp án để tra nhanh (điện thoại)",
      icon: FileSearch,
      iconTone: "blue",
      mobileOnly: true,
      isActive: false,
      onClick: () => {
        closeMenus();
        onOpenQuestionSearch?.();
      },
    },
    {
      id: "mega-verbs-drill",
      to: "/irregular-verbs/practice",
      label: "Nhập 2 dạng còn lại (BQT)",
      desc: "Gõ V1 – V2 – V3 & ôn từ yếu tự động",
      icon: Keyboard,
      iconTone: "amber",
      badge: (
        <span
          style={{ display: "inline-flex", alignItems: "center", gap: "1px" }}
        >
          <Command size={10} />.
        </span>
      ),
      isActive: pathname === "/irregular-verbs/practice",
    },
    {
      id: "mega-verbs-table",
      to: "/irregular-verbs",
      label: "Tra cứu động từ BQT",
      desc: "Bảng tra cứu 100 từ V1 – V2 – V3",
      icon: Search,
      iconTone: "teal",
      badge: (
        <span
          style={{ display: "inline-flex", alignItems: "center", gap: "1px" }}
        >
          <Command size={10} />/
        </span>
      ),
      isActive: pathname === "/irregular-verbs",
    },
    {
      id: "mega-quiz-verbs",
      to: "/setup/english-irregular-verbs",
      label: "100 Động từ bất quy tắc",
      desc: "Trắc nghiệm 100 câu V1 – V2 – V3",
      icon: Languages,
      iconTone: "red",
      isActive: pathname === "/setup/english-irregular-verbs",
    },
    {
      id: "mega-tenses",
      to: "/tenses",
      label: "12 Thì trong Tiếng Anh",
      desc: "Công thức (+, -, ?), cách dùng & dấu hiệu",
      icon: Clock,
      iconTone: "red",
      isActive: pathname.startsWith("/tenses"),
    },
    {
      id: "mega-quiz-tenses",
      to: "/setup/english-12-tenses",
      label: "Trắc nghiệm 12 Thì",
      desc: "20 câu nhận biết & chia động từ",
      icon: FileCheck2,
      iconTone: "blue",
      isActive: pathname === "/setup/english-12-tenses",
    },
    {
      id: "mega-ed-rules",
      to: "/ed-rules",
      label: "Quy tắc đọc đuôi -ed",
      desc: "Mẹo nhớ /t/, /d/, /ɪd/ & thần chú",
      icon: Sparkles,
      iconTone: "amber",
      isActive: pathname === "/ed-rules",
    },
    {
      id: "mega-quiz-ed",
      to: "/setup/english-ed-pronunciation",
      label: "Trắc nghiệm đuôi -ed",
      desc: "20 câu phát âm /t/, /d/, /ɪd/",
      icon: Sparkles,
      iconTone: "purple",
      isActive: pathname === "/setup/english-ed-pronunciation",
    },
    {
      id: "mega-prepositions",
      to: "/prepositions",
      label: "Giới từ trong Tiếng Anh",
      desc: "6 nhóm cơ bản, thời gian, nơi chốn & cụm từ",
      icon: MapPin,
      iconTone: "blue",
      isActive: pathname.startsWith("/prepositions"),
    },
    {
      id: "mega-telling-time",
      to: "/telling-time",
      label: "Cách đọc giờ Tiếng Anh",
      desc: "Past – To – Half past – O'clock & đồng hồ tương tác",
      icon: Clock3,
      iconTone: "green",
      isActive: pathname === "/telling-time",
    },
    {
      id: "mega-a-an",
      to: "/grammar/a-an",
      label: "Mạo từ A / An",
      desc: "Cách chọn a hay an theo âm đầu & ngoại lệ",
      icon: Hash,
      iconTone: "green",
      isActive: pathname === "/grammar/a-an",
    },
    {
      id: "mega-some-any",
      to: "/grammar/some-any-a-an",
      label: "Some / Any / A / An",
      desc: "Phân biệt theo câu (+), (-), (?) & lời mời",
      icon: ListChecks,
      iconTone: "blue",
      isActive: pathname === "/grammar/some-any-a-an",
    },
    {
      id: "mega-how-much-many",
      to: "/grammar/how-much-many",
      label: "How much & How many",
      desc: "Sau How many có -s/-es, hỏi lượng & giá",
      icon: HelpCircle,
      iconTone: "amber",
      isActive: pathname === "/grammar/how-much-many",
    },
    {
      id: "mega-countable",
      to: "/grammar/countable",
      label: "Đếm được & Không đếm được",
      desc: "Countable / Uncountable, much – many",
      icon: Layers,
      iconTone: "purple",
      isActive: pathname === "/grammar/countable",
    },
    {
      id: "mega-this-that",
      to: "/grammar/this-that",
      label: "This / That / These / Those",
      desc: "Chỉ định gần – xa, số ít – số nhiều",
      icon: Type,
      iconTone: "green",
      isActive: pathname === "/grammar/this-that",
    },
    {
      id: "mega-quiz-tong-hop",
      to: "/setup/english-tong-hop",
      label: "Tiếng anh tổng hợp",
      desc: "100 từ vựng động từ V1 kèm IPA & phát âm",
      icon: BookOpen,
      iconTone: "green",
      isActive: pathname === "/setup/english-tong-hop",
    },
    {
      id: "mega-quiz-family",
      to: "/setup/english-family",
      label: "Từ vựng",
      desc: "357 từ vựng & cụm từ kèm phát âm",
      icon: Users,
      iconTone: "teal",
      isActive: pathname === "/setup/english-family",
    },
  ];

  const isGrammarDropdownActive =
    pathname.startsWith("/grammar/") ||
    pathname === "/ed-rules" ||
    pathname === "/telling-time" ||
    pathname.startsWith("/setup/english-");

  const primaryLinks = [
    {
      id: "quiz",
      to: "/",
      label: "Ôn tập Quiz",
      icon: BookOpen,
      isActive: pathname === "/",
    },
    {
      id: "english",
      to: "/english",
      label: "Tiếng Anh",
      icon: GraduationCap,
      isActive: pathname === "/english",
    },
    {
      id: "tenses",
      to: "/tenses",
      label: "12 Thì",
      icon: Clock,
      isActive: pathname.startsWith("/tenses"),
    },
    {
      id: "prepositions",
      to: "/prepositions",
      label: "Giới từ",
      icon: MapPin,
      isActive: pathname.startsWith("/prepositions"),
    },
    {
      id: "irregular-verbs",
      to: "/irregular-verbs",
      label: "Động từ BQT",
      icon: Search,
      isActive: pathname.startsWith('/irregular-verbs')
    }
  ];

  const mobileLinkGroups: { title: string; items: NavLinkItem[] }[] = [
    {
      title: "Học tập & Ôn thi",
      items: [
        {
          id: "m-quiz",
          to: "/",
          label: "Ôn tập Quiz",
          desc: "Luyện đề trắc nghiệm & thi thử",
          icon: BookOpen,
          isActive: pathname === "/",
        },
        {
          id: "m-english",
          to: "/english",
          label: "Tài liệu Tiếng Anh",
          desc: "Ngữ pháp, từ vựng & bài đọc hiểu",
          icon: GraduationCap,
          isActive: pathname === "/english",
        },
      ],
    },
    {
      title: "Tính năng & Luyện tập",
      items: megaItems,
    },
  ];

  return (
    <>
      {/* Thanh điều hướng ngang phía trên (Desktop >= 1024px) */}
      <header
        className="top-nav"
        ref={headerRef}
        aria-label="Thanh điều hướng ngang"
      >
        <div className="top-nav-inner">
          {/* Logo bên trái */}
          <Link
            to="/"
            className="top-nav-brand"
            onClick={closeMenus}
            title="Quiz Local - Về trang chủ"
          >
            <span className="top-nav-brand-title">Quiz Local</span>
          </Link>

          {/* Danh sách mục điều hướng ngang ở giữa */}
          <nav className="top-nav-links" aria-label="Điều hướng chính">
            {primaryLinks.map((link) => {
              const IconComp = link.icon;
              return (
                <Link
                  key={link.id}
                  to={link.to}
                  className={`top-nav-item ${link.isActive ? "active" : ""}`}
                  onClick={closeMenus}
                  onMouseEnter={() => {
                    clearHoverTimer();
                    setOpenDropdown(null);
                  }}
                  aria-current={link.isActive ? "page" : undefined}
                >
                  <IconComp size={16} className="top-nav-item-icon" />
                  <span>{link.label}</span>
                </Link>
              );
            })}

            {/* Nút kích hoạt Mega Menu 4 cột */}
            <div
              className="top-nav-mega-trigger-wrap"
              onMouseEnter={handleDropdownEnter}
              onMouseLeave={handleDropdownLeave}
            >
              <button
                type="button"
                className={`top-nav-item top-nav-mega-trigger ${isGrammarDropdownActive || openDropdown === "grammar" ? "active" : ""} ${openDropdown === "grammar" ? "is-open" : ""}`}
                onClick={() => {
                  clearHoverTimer();
                  setOpenDropdown((prev) =>
                    prev === "grammar" ? null : "grammar",
                  );
                }}
                aria-expanded={openDropdown === "grammar"}
                aria-haspopup="menu"
              >
                <Sparkles size={16} className="top-nav-item-icon" />
                <span>Ngữ pháp</span>
                <ChevronDown
                  size={15}
                  className={`top-nav-chevron ${openDropdown === "grammar" ? "open" : ""}`}
                />
              </button>
            </div>
          </nav>

          {/* Nhóm nút tiện ích bên phải */}
          <div className="top-nav-actions">
            <ExamNavLink onClick={closeMenus} />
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

            <Link
              to="/import"
              className={`top-nav-icon-btn ${pathname === "/import" ? "active" : ""}`}
              onClick={closeMenus}
              title="Thêm bộ đề mới"
              aria-label="Thêm bộ đề mới"
            >
              <Plus size={17} />
            </Link>

            {import.meta.env.DEV && (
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
            )}

            <button
              type="button"
              className="top-nav-icon-btn"
              onClick={onToggleTheme}
              title={
                currentTheme === "light"
                  ? "Chuyển sang Chế độ Tối"
                  : "Chuyển sang Chế độ Sáng"
              }
              aria-label="Đổi giao diện sáng tối"
            >
              {currentTheme === "light" ? (
                <Moon size={17} />
              ) : (
                <Sun size={17} />
              )}
            </button>
          </div>
        </div>

        {/* Mega Menu dạng lưới phẳng không tiêu đề cột */}
        {openDropdown === "grammar" && (
          <div
            className="top-nav-mega-panel"
            role="menu"
            onMouseEnter={handleDropdownEnter}
            onMouseLeave={handleDropdownLeave}
          >
            <div className="top-nav-mega-container">
              <div className="top-nav-mega-grid">
                {megaItems
                  .filter((item) => !item.mobileOnly && item.to)
                  .map((item) => {
                  const IconComp = item.icon;
                  return (
                    <Link
                      key={item.id}
                      to={item.to ?? "/"}
                      role="menuitem"
                      className={`top-nav-mega-item ${item.isActive ? "active" : ""}`}
                      onClick={closeMenus}
                    >
                      <span
                        className={`top-nav-mega-icon tone-${item.iconTone || "red"}`}
                      >
                        <IconComp size={18} />
                      </span>
                      <span className="top-nav-mega-text">
                        <span className="top-nav-mega-label">
                          {item.label}
                          {item.badge && (
                            <span className="top-nav-kbd-badge">
                              {item.badge}
                            </span>
                          )}
                        </span>
                        <span className="top-nav-mega-desc">{item.desc}</span>
                      </span>
                    </Link>
                  );
                })}
              </div>

              <div className="top-nav-mega-footer">
                <Link
                  to="/english"
                  className="top-nav-mega-view-all"
                  onClick={closeMenus}
                >
                  <span>Xem tất cả</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Lớp phủ mờ nhẹ phía dưới khi mở Mega Menu */}
      {openDropdown === "grammar" && (
        <div
          className="top-nav-mega-backdrop"
          onClick={() => setOpenDropdown(null)}
          aria-hidden="true"
        />
      )}

      {/* Mobile / Tablet Drawer (<= 1023px) */}
      <div
        className={`mega-sidebar-backdrop ${isMobileMenuOpen ? "active" : ""}`}
        onClick={onToggleMobileMenu}
        aria-hidden="true"
      />

      <aside
        className={`mega-sidebar top-nav-mobile-drawer ${isMobileMenuOpen ? "expanded" : "collapsed"}`}
        aria-label="Menu điều hướng di động"
      >
        <div className="mega-sidebar-header">
          <Link to="/" className="mega-sidebar-brand" onClick={closeMenus}>
            <span className="brand-title">Quiz Local</span>
          </Link>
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
          {mobileLinkGroups.map((group, idx) => (
            <div key={idx} className="mega-sidebar-group">
              <div className="mega-sidebar-group-title">{group.title}</div>
              <div className="mega-sidebar-group-divider" />
              <div className="mega-sidebar-items">
                {group.items.map((item) => {
                  const IconComp = item.icon;
                  return (
                    <div key={item.id} className="mega-sidebar-item-wrapper">
                      {item.to ? (
                        <Link
                          to={item.to}
                          className={`mega-sidebar-item ${item.isActive ? "active" : ""}`}
                          onClick={closeMenus}
                        >
                          <IconComp size={19} className="item-icon" />
                          <span className="item-label">{item.label}</span>
                        </Link>
                      ) : (
                        <button
                          type="button"
                          className={`mega-sidebar-item ${item.isActive ? "active" : ""}`}
                          onClick={item.onClick}
                        >
                          <IconComp size={19} className="item-icon" />
                          <span className="item-label">{item.label}</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="mega-sidebar-group">
            <div className="mega-sidebar-group-title">
              Quản lý &amp; Hệ thống
            </div>
            <div className="mega-sidebar-group-divider" />
            <div className="mega-sidebar-items">
              <div className="mega-sidebar-item-wrapper">
                <Link
                  to="/import"
                  className={`mega-sidebar-item ${pathname === "/import" ? "active" : ""}`}
                  onClick={closeMenus}
                >
                  <Plus size={19} className="item-icon" />
                  <span className="item-label">Thêm bộ đề mới</span>
                </Link>
              </div>
              {import.meta.env.DEV && (
                <div className="mega-sidebar-item-wrapper">
                  <button
                    type="button"
                    className="mega-sidebar-item"
                    onClick={handleUpdate}
                  >
                    <RefreshCw size={19} className="item-icon" />
                    <span className="item-label">Update</span>
                  </button>
                </div>
              )}
              <div className="mega-sidebar-item-wrapper">
                <Link to="/" className="mega-sidebar-item" onClick={closeMenus}>
                  <Home size={19} className="item-icon" />
                  <span className="item-label">Về trang chủ</span>
                </Link>
              </div>
              <div className="mega-sidebar-item-wrapper">
                <button
                  type="button"
                  className="mega-sidebar-item"
                  onClick={onToggleTheme}
                >
                  {currentTheme === "light" ? (
                    <Moon size={19} className="item-icon" />
                  ) : (
                    <Sun size={19} className="item-icon" />
                  )}
                  <span className="item-label">
                    {currentTheme === "light" ? "Chế độ Tối" : "Chế độ Sáng"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default TopNav;
