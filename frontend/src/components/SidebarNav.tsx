import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BookOpen,
  CalendarDays,
  GraduationCap,
  Plus,
  RefreshCw,
  Moon,
  Sun,
  Home,
  Menu,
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
  HelpCircle,
  ListChecks,
  Keyboard,
  FileSearch
} from 'lucide-react';

interface SidebarNavProps {
  isExpanded: boolean;
  onToggleExpand: () => void;
  currentTheme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenQuestionSearch?: () => void;
}

interface SidebarLinkItem {
  id: string;
  to?: string;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  isActive: boolean;
  badge?: React.ReactNode;
  onClick?: () => void;
}

export const SidebarNav: React.FC<SidebarNavProps> = ({
  isExpanded,
  onToggleExpand,
  currentTheme,
  onToggleTheme,
  onOpenQuestionSearch
}) => {
  const { pathname, search } = useLocation();

  const closeIfMobile = () => {
    if (window.innerWidth <= 1023 && isExpanded) {
      onToggleExpand();
    }
  };

  const navGroups: { title: string; items: SidebarLinkItem[] }[] = [
    {
      title: 'Học tập & Ôn thi',
      items: [
        { id: 'quiz', to: '/', label: 'Ôn tập Quiz', icon: BookOpen, isActive: pathname === '/' },
        { id: 'exam-schedule', to: '/?lich-thi=1', label: 'Tra lịch thi HUBT', icon: CalendarDays, isActive: pathname === '/' && search.includes('lich-thi') },
        { id: 'english', to: '/english', label: 'Tài liệu Tiếng Anh', icon: GraduationCap, isActive: pathname === '/english' },
        ...(onOpenQuestionSearch
          ? [
              {
                id: 'question-search',
                label: 'Tra cứu câu hỏi & đáp án',
                icon: FileSearch,
                isActive: false,
                onClick: () => {
                  closeIfMobile();
                  onOpenQuestionSearch();
                }
              }
            ]
          : [])
      ]
    },
    {
      title: 'Công cụ Tiếng Anh',
      items: [
        { id: 'english-tong-hop', to: '/setup/english-tong-hop', label: 'Tiếng anh tổng hợp', icon: BookOpen, isActive: pathname === '/setup/english-tong-hop' },
        { id: 'english-irregular-verbs', to: '/setup/english-irregular-verbs', label: '100 Động từ bất quy tắc', icon: Languages, isActive: pathname === '/setup/english-irregular-verbs' },
        {
          id: 'irregular-verbs-table',
          to: '/irregular-verbs',
          label: 'Tra cứu động từ BQT',
          icon: Search,
          badge: <span style={{ display: 'inline-flex', alignItems: 'center', gap: '1px' }}><Command size={10} />/</span>,
          isActive: pathname === '/irregular-verbs'
        },
        {
          id: 'irregular-verbs-practice',
          to: '/irregular-verbs/practice',
          label: 'Nhập 2 dạng còn lại (BQT)',
          icon: Keyboard,
          isActive: pathname === '/irregular-verbs/practice'
        },
        { id: 'ed-rules', to: '/ed-rules', label: 'Quy tắc đọc đuôi -ed', icon: Sparkles, isActive: pathname === '/ed-rules' },
        { id: 'tenses', to: '/tenses', label: '12 Thì trong Tiếng Anh', icon: Clock, isActive: pathname.startsWith('/tenses') },
        { id: 'this-that', to: '/grammar/this-that', label: 'This / That / These / Those', icon: Type, isActive: pathname === '/grammar/this-that' },
        { id: 'prepositions', to: '/prepositions', label: 'Giới từ trong Tiếng Anh', icon: MapPin, isActive: pathname.startsWith('/prepositions') },
        { id: 'telling-time', to: '/telling-time', label: 'Cách đọc giờ Tiếng Anh', icon: Clock3, isActive: pathname === '/telling-time' },
        { id: 'countable', to: '/grammar/countable', label: 'Đếm được & Không đếm được', icon: Layers, isActive: pathname === '/grammar/countable' },
        { id: 'a-an', to: '/grammar/a-an', label: 'Mạo từ A / An', icon: Hash, isActive: pathname === '/grammar/a-an' },
        { id: 'how-much-many', to: '/grammar/how-much-many', label: 'How much & How many', icon: HelpCircle, isActive: pathname === '/grammar/how-much-many' },
        { id: 'some-any-a-an', to: '/grammar/some-any-a-an', label: 'Some / Any / A / An', icon: ListChecks, isActive: pathname === '/grammar/some-any-a-an' }
      ]
    },
    {
      title: 'Quản lý bộ đề',
      items: [
        { id: 'import', to: '/import', label: 'Thêm bộ đề mới', icon: Plus, isActive: pathname === '/import' },
        ...(import.meta.env.DEV
          ? [
              {
                id: 'update',
                label: 'Update',
                icon: RefreshCw,
                isActive: false,
                onClick: () => {
                  closeIfMobile();
                  if (pathname.startsWith('/taking') || pathname.startsWith('/review')) {
                    window.dispatchEvent(new CustomEvent('global-update'));
                  } else {
                    window.location.reload();
                  }
                }
              }
            ]
          : [])
      ]
    },
    {
      title: 'Hệ thống',
      items: [
        { id: 'home', to: '/', label: 'Về trang chủ', icon: Home, isActive: false },
        {
          id: 'theme',
          label: currentTheme === 'light' ? 'Chế độ Tối' : 'Chế độ Sáng',
          icon: currentTheme === 'light' ? Moon : Sun,
          isActive: false,
          onClick: onToggleTheme
        }
      ]
    }
  ];

  return (
    <>
      <div
        className={`mega-sidebar-backdrop ${isExpanded ? 'active' : ''}`}
        onClick={onToggleExpand}
        aria-hidden="true"
      />
      <aside className={`mega-sidebar ${isExpanded ? 'expanded' : 'collapsed'}`} aria-label="Thanh điều hướng Mega Nav">
        <div className="mega-sidebar-header">
          <Link to="/" className="mega-sidebar-brand" onClick={closeIfMobile} title="Quiz Local - Về trang chủ">
            <span className="brand-title">Quiz Local</span>
          </Link>
          <div className="mega-sidebar-menu-wrapper">
            <button type="button" className="mega-sidebar-menu-btn" onClick={onToggleExpand} title={isExpanded ? 'Thu gọn menu' : 'Mở rộng menu'}>
              <Menu size={20} className="sidebar-icon-desktop" />
              <X size={20} className="sidebar-icon-mobile" />
            </button>
          </div>
        </div>
        <div className="mega-sidebar-content">
          {navGroups.map((group, groupIdx) => (
            <div key={groupIdx} className="mega-sidebar-group">
              <div className="mega-sidebar-group-title">{group.title}</div>
              <div className="mega-sidebar-group-divider" />
              <div className="mega-sidebar-items">
                {group.items.map(item => {
                  const IconComp = item.icon;
                  return (
                    <div key={item.id} className="mega-sidebar-item-wrapper">
                      {item.to ? (
                        <Link to={item.to} className={`mega-sidebar-item ${item.isActive ? 'active' : ''}`} onClick={closeIfMobile} title={item.label}>
                          <IconComp size={19} className="item-icon" />
                          <span className="item-label">{item.label}</span>
                          {item.badge && <span className="item-badge desktop-shortcut">{item.badge}</span>}
                        </Link>
                      ) : (
                        <button type="button" className={`mega-sidebar-item ${item.isActive ? 'active' : ''}`} onClick={item.onClick} title={item.label}>
                          <IconComp size={19} className="item-icon" />
                          <span className="item-label">{item.label}</span>
                          {item.badge && <span className="item-badge desktop-shortcut">{item.badge}</span>}
                        </button>
                      )}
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

export default SidebarNav;
