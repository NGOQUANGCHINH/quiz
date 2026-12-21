import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, GraduationCap, Clock, Search, Menu } from 'lucide-react';

interface MobileBottomNavProps {
  isSidebarOpen: boolean;
  onToggleMenu: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  isSidebarOpen,
  onToggleMenu,
}) => {
  const { pathname } = useLocation();

  const closeDrawerIfOpen = () => {
    if (isSidebarOpen) {
      onToggleMenu();
    }
  };

  const linkTabs = [
    {
      id: 'quiz',
      to: '/',
      label: 'Ôn Quiz',
      icon: BookOpen,
      isActive: pathname === '/' && !isSidebarOpen,
    },
    {
      id: 'english',
      to: '/english',
      label: 'Tiếng Anh',
      icon: GraduationCap,
      isActive: pathname === '/english' && !isSidebarOpen,
    },
    {
      id: 'tenses',
      to: '/tenses',
      label: '12 Thì',
      icon: Clock,
      isActive: pathname.startsWith('/tenses') && !isSidebarOpen,
    },
    {
      id: 'verbs',
      to: '/irregular-verbs',
      label: 'Động từ',
      icon: Search,
      isActive: pathname.startsWith('/irregular-verbs') && !isSidebarOpen,
    },
  ];

  const isMenuActive =
    isSidebarOpen ||
    pathname === '/ed-rules' ||
    pathname === '/telling-time' ||
    pathname.startsWith('/prepositions') ||
    pathname.startsWith('/grammar/') ||
    pathname === '/import';

  return (
    <nav className="mobile-bottom-nav" aria-label="Điều hướng nhanh trên điện thoại">
      {linkTabs.map((tab) => {
        const IconComp = tab.icon;
        return (
          <Link
            key={tab.id}
            to={tab.to}
            className={`mobile-bottom-nav-item ${tab.isActive ? 'active' : ''}`}
            onClick={closeDrawerIfOpen}
            aria-current={tab.isActive ? 'page' : undefined}
          >
            <span className="mobile-bottom-nav-icon-wrap">
              <IconComp size={20} strokeWidth={tab.isActive ? 2.4 : 1.9} />
            </span>
            <span className="mobile-bottom-nav-label">{tab.label}</span>
          </Link>
        );
      })}

      <button
        type="button"
        className={`mobile-bottom-nav-item ${isMenuActive ? 'active' : ''}`}
        onClick={onToggleMenu}
        aria-expanded={isSidebarOpen}
      >
        <span className="mobile-bottom-nav-icon-wrap">
          <Menu size={20} strokeWidth={isMenuActive ? 2.4 : 1.9} />
        </span>
        <span className="mobile-bottom-nav-label">Thêm</span>
      </button>
    </nav>
  );
};

export default MobileBottomNav;
