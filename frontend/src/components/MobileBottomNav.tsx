import React from 'react';
import { BookOpen, GraduationCap, Clock, Search, Menu } from 'lucide-react';

interface MobileBottomNavProps {
  currentPage: string;
  activeTab: 'materials' | 'english';
  isSidebarOpen: boolean;
  onNavigate: (page: string, params?: any) => void;
  onTabChange: (tab: 'materials' | 'english') => void;
  onToggleMenu: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentPage,
  activeTab,
  isSidebarOpen,
  onNavigate,
  onTabChange,
  onToggleMenu,
}) => {
  const closeDrawerIfOpen = () => {
    if (isSidebarOpen) {
      onToggleMenu();
    }
  };

  const tabs = [
    {
      id: 'quiz',
      label: 'Ôn Quiz',
      icon: BookOpen,
      isActive: currentPage === 'dashboard' && activeTab === 'materials' && !isSidebarOpen,
      onClick: () => {
        closeDrawerIfOpen();
        onTabChange('materials');
        if (currentPage !== 'dashboard') onNavigate('dashboard');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    },
    {
      id: 'english',
      label: 'Tiếng Anh',
      icon: GraduationCap,
      isActive: currentPage === 'dashboard' && activeTab === 'english' && !isSidebarOpen,
      onClick: () => {
        closeDrawerIfOpen();
        onTabChange('english');
        if (currentPage !== 'dashboard') onNavigate('dashboard');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    },
    {
      id: 'tenses',
      label: '12 Thì',
      icon: Clock,
      isActive: currentPage === 'tenses' && !isSidebarOpen,
      onClick: () => {
        closeDrawerIfOpen();
        onNavigate('tenses');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    },
    {
      id: 'verbs',
      label: 'Động từ',
      icon: Search,
      isActive: currentPage === 'irregular-verbs' && !isSidebarOpen,
      onClick: () => {
        closeDrawerIfOpen();
        onNavigate('irregular-verbs');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    },
    {
      id: 'menu',
      label: 'Thêm',
      icon: Menu,
      isActive: isSidebarOpen || ['ed-rules','this-that','prepositions','countable','a-an'].includes(currentPage) || currentPage === 'import',
      onClick: () => {
        onToggleMenu();
      },
    },
  ];

  return (
    <nav className="mobile-bottom-nav" aria-label="Điều hướng nhanh trên điện thoại">
      {tabs.map((tab) => {
        const IconComp = tab.icon;
        return (
          <button
            key={tab.id}
            type="button"
            className={`mobile-bottom-nav-item ${tab.isActive ? 'active' : ''}`}
            onClick={tab.onClick}
            aria-current={tab.isActive ? 'page' : undefined}
          >
            <span className="mobile-bottom-nav-icon-wrap">
              <IconComp size={20} strokeWidth={tab.isActive ? 2.4 : 1.9} />
            </span>
            <span className="mobile-bottom-nav-label">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
};

export default MobileBottomNav;
