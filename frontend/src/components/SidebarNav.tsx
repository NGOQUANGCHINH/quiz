import React from 'react';
import { 
  BookOpen, 
  GraduationCap, 
  RotateCcw, 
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
  X,
  Command,
  MapPin,
  Layers,
  Hash,
  Type
} from 'lucide-react';

interface SidebarNavProps {
  isExpanded: boolean;
  onToggleExpand: () => void;
  currentPage: string;
  activeTab: 'materials' | 'english';
  hasProgress?: boolean;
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
  icon: any;
  isActive: boolean;
  badge?: React.ReactNode;
  onClick: () => void;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

export const SidebarNav: React.FC<SidebarNavProps> = ({
  isExpanded,
  onToggleExpand,
  currentPage,
  activeTab,
  hasProgress,
  selectedQuizId,
  onNavigate,
  onTabChange,
  currentTheme,
  onToggleTheme
}) => {
  const handleItemClick = (fn: () => void) => {
    fn();
    if (window.innerWidth <= 1023 && isExpanded) {
      onToggleExpand();
    }
  };

  const navGroups: NavGroup[] = [
    {
      title: 'Học tập & Ôn thi',
      items: [
        {
          id: 'quiz',
          label: 'Ôn tập Quiz',
          desc: 'Luyện đề trắc nghiệm lập trình & thi thử',
          icon: BookOpen,
          isActive: currentPage === 'dashboard' && activeTab === 'materials',
          onClick: () => handleItemClick(() => {
            onTabChange('materials');
            if (currentPage !== 'dashboard') onNavigate('dashboard');
          })
        },
        {
          id: 'english',
          label: 'Tài liệu Tiếng Anh',
          desc: 'Ngữ pháp, từ vựng & bài đọc hiểu',
          icon: GraduationCap,
          isActive: currentPage === 'dashboard' && activeTab === 'english',
          onClick: () => handleItemClick(() => {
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
          id: 'english-irregular-verbs',
          label: '100 Động từ bất quy tắc',
          desc: '100 động từ V1 - V2 - V3 thông dụng & trắc nghiệm',
          icon: Languages,
          isActive: (currentPage === 'setup' || currentPage === 'taking' || currentPage === 'review') && selectedQuizId === 'english-irregular-verbs',
          onClick: () => handleItemClick(() => {
            onTabChange('english');
            onNavigate('setup', { quizId: 'english-irregular-verbs' });
          })
        },
        {
          id: 'irregular-verbs-table',
          label: 'Tra cứu động từ BQT',
          desc: 'Bảng tra cứu 100 từ có thanh tìm kiếm (Cmd/Ctrl + /)',
          icon: Search,
          badge: <span style={{ display: 'inline-flex', alignItems: 'center', gap: '1px' }}><Command size={10} />/</span>,
          isActive: currentPage === 'irregular-verbs',
          onClick: () => handleItemClick(() => {
            onNavigate('irregular-verbs');
          })
        },
        {
          id: 'ed-rules',
          label: 'Quy tắc đọc đuôi -ed',
          desc: 'Mẹo nhớ /t/, /d/, /ɪd/ & thần chú "Khi Sang Sông..."',
          icon: Sparkles,
          isActive: currentPage === 'ed-rules',
          onClick: () => handleItemClick(() => {
            onNavigate('ed-rules');
          })
        },
        {
          id: 'tenses',
          label: '12 Thì trong Tiếng Anh',
          desc: 'Công thức (+, -, ?), cách dùng, dấu hiệu & ví dụ',
          icon: Clock,
          isActive: currentPage === 'tenses',
          onClick: () => handleItemClick(() => {
            onNavigate('tenses');
          })
        }
        ,{
          id: 'this-that',
          label: 'This / That / These / Those',
          desc: 'Chỉ định gần – xa, số ít – số nhiều',
          icon: Type,
          isActive: currentPage === 'this-that',
          onClick: () => handleItemClick(() => {
            onNavigate('this-that');
          })
        }
        ,{
          id: 'prepositions',
          label: 'Giới từ trong Tiếng Anh',
          desc: 'Thời gian, nơi chốn, chuyển động & giới từ đi kèm',
          icon: MapPin,
          isActive: currentPage === 'prepositions',
          onClick: () => handleItemClick(() => {
            onNavigate('prepositions');
          })
        }
        ,{
          id: 'countable',
          label: 'Đếm được & Không đếm được',
          desc: 'Countable / Uncountable, much – many',
          icon: Layers,
          isActive: currentPage === 'countable',
          onClick: () => handleItemClick(() => {
            onNavigate('countable');
          })
        }
        ,{
          id: 'a-an',
          label: 'Mạo từ A / An',
          desc: 'Cách chọn a hay an theo âm đầu',
          icon: Hash,
          isActive: currentPage === 'a-an',
          onClick: () => handleItemClick(() => {
            onNavigate('a-an');
          })
        }
      ]
    },
    {
      title: 'Quản lý bộ đề',
      items: [
        {
          id: 'import',
          label: 'Thêm bộ đề mới',
          desc: 'Nạp tệp JSON câu hỏi hoặc bài học',
          icon: Plus,
          isActive: currentPage === 'import',
          onClick: () => handleItemClick(() => onNavigate('import'))
        },
        {
          id: 'update',
          label: 'Update',
          desc: 'Đồng bộ & làm mới hệ thống',
          icon: RefreshCw,
          isActive: false,
          onClick: () => handleItemClick(() => {
            if (currentPage === 'taking' || currentPage === 'review') {
              window.dispatchEvent(new CustomEvent('global-update'));
            } else {
              window.location.reload();
            }
          })
        }
      ]
    },
    {
      title: 'Hệ thống',
      items: [
        {
          id: 'home',
          label: 'Về trang chủ',
          desc: 'Quay lại danh sách bộ đề chính',
          icon: Home,
          isActive: false,
          onClick: () => handleItemClick(() => {
            onTabChange('materials');
            if (currentPage !== 'dashboard') onNavigate('dashboard');
          })
        },
        {
          id: 'theme',
          label: currentTheme === 'light' ? 'Chế độ Tối' : 'Chế độ Sáng',
          desc: currentTheme === 'light' ? 'Chuyển sang nền tối dịu mắt' : 'Chuyển sang nền sáng tiêu chuẩn',
          icon: currentTheme === 'light' ? Moon : Sun,
          isActive: false,
          onClick: () => {
            onToggleTheme();
          }
        }
      ]
    }
  ];

  return (
    <>
      {/* Backdrop overlay khi mở rộng trên màn hình nhỏ hoặc click ngoài */}
      <div 
        className={`mega-sidebar-backdrop ${isExpanded ? 'active' : ''}`}
        onClick={onToggleExpand}
        aria-hidden="true"
      />

      <aside 
        className={`mega-sidebar ${isExpanded ? 'expanded' : 'collapsed'}`}
        aria-label="Thanh điều hướng Mega Nav"
      >
        {/* Header của thanh Mega Nav: Logo Quiz Local & Nút Menu */}
        <div className="mega-sidebar-header">
          <div 
            className="mega-sidebar-brand"
            onClick={() => handleItemClick(() => { if (currentPage !== 'dashboard') onNavigate('dashboard'); })}
            title="Quiz Local - Về trang chủ"
          >
            <span className="brand-title">Quiz Local</span>
          </div>

          <div className="mega-sidebar-menu-wrapper">
            <button 
              className="mega-sidebar-menu-btn"
              onClick={onToggleExpand}
              title={isExpanded ? "Thu gọn menu" : "Mở rộng menu"}
              aria-label={isExpanded ? "Thu gọn menu" : "Mở rộng menu"}
            >
              <Menu size={20} className="sidebar-icon-desktop" />
              <X size={20} className="sidebar-icon-mobile" />
            </button>
          </div>
        </div>

        {/* Danh sách các nhóm và mục điều hướng */}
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
                      <button
                        className={`mega-sidebar-item ${item.isActive ? 'active' : ''}`}
                        onClick={item.onClick}
                        title={item.label}
                      >
                        <IconComp size={19} className="item-icon" />
                        <span className="item-label">{item.label}</span>
                        {item.badge && (
                          <span className="item-badge desktop-shortcut">{item.badge}</span>
                        )}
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

export default SidebarNav;
