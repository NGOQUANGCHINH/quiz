import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  Search, 
  X, 
  Volume2, 
  Filter,
  Menu,
  Lightbulb,
  Command,
  Keyboard,
  ArrowLeftRight
} from 'lucide-react';
import { playGoogleVoice, preloadGoogleVoice, preloadGoogleVoices, stopAudio } from '../utils/tts';
import IrregularVerbsDrill from '../components/IrregularVerbsDrill';
import IrregularVerbsSort from '../components/IrregularVerbsSort';
import type { IrregularVerbItem } from '../utils/irregularVerbDrill';

type VerbItem = IrregularVerbItem;

export default function IrregularVerbsTable() {
  const location = useLocation();
  const navigate = useNavigate();
  const activeMode: 'table' | 'practice' | 'sort' = location.pathname.endsWith('/sort')
    ? 'sort'
    : location.pathname.endsWith('/practice')
      ? 'practice'
      : 'table';
  const [verbs, setVerbs] = useState<VerbItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'same-all' | 'v2-equals-v3' | 'v1-equals-v3' | 'diff-all'>('all');
  const [activePronouncing, setActivePronouncing] = useState<string | null>(null);
  const [speechRate, setSpeechRate] = useState<number>(() => {
    const saved = localStorage.getItem('tts_playback_rate');
    return saved ? parseFloat(saved) : 1.0;
  });
  const [showTools, setShowTools] = useState<boolean>(() => {
    const saved = localStorage.getItem('irregular_verbs_show_tools');
    return saved !== null ? saved === 'true' : false;
  });
  const searchInputRef = useRef<HTMLInputElement>(null);

  const handleSpeechRateChange = (rate: number) => {
    setSpeechRate(rate);
    localStorage.setItem('tts_playback_rate', String(rate));
  };

  useEffect(() => {
    const focusSearch = () => {
      setTimeout(() => {
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      }, 30);
    };

    // Lắng nghe sự kiện Command + / toàn cục hoặc cục bộ trên trang này
    const handleFocusEvent = () => {
      if (activeMode !== 'table') {
        navigate('/irregular-verbs');
      }
      focusSearch();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && (e.key === '/' || e.code === 'Slash')) {
        e.preventDefault();
        if (activeMode !== 'table') {
          navigate('/irregular-verbs');
        }
        focusSearch();
      }
    };

    window.addEventListener('focus-irregular-search', handleFocusEvent);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('focus-irregular-search', handleFocusEvent);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeMode, navigate]);

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  useEffect(() => {
    const loadVerbs = async () => {
      try {
        const baseUrl = import.meta.env.BASE_URL || '/';
        const res = await fetch(`${baseUrl}data/english-irregular-verbs.json?t=${Date.now()}`);
        if (!res.ok) throw new Error('Failed to fetch verbs');
        const data = await res.json();
        
        const items: VerbItem[] = (data.questions || []).map((q: any) => ({
          stt: q.stt,
          v1: q.v1,
          v2: q.v2,
          v3: q.v3,
          ipa1: q.ipa1 || '',
          ipa2: q.ipa2 || '',
          ipa3: q.ipa3 || '',
          ipa: q.ipa || '',
          pronunciationNote: q.pronunciationNote || '',
          meaning: q.definition || q.answers?.find((a: any) => a.id === q.correctAnswerId)?.text || '',
          term: q.term || `${q.v1} - ${q.v2} - ${q.v3}`
        }));
        setVerbs(items);
      } catch (err) {
        console.error('Error loading irregular verbs:', err);
      } finally {
        setLoading(false);
      }
    };

    loadVerbs();
  }, []);

  // Phát âm toàn bộ chuỗi 3 dạng (V1 - V2 - V3) bằng Google Dịch chuẩn
  const speakVerb = useCallback((item: VerbItem) => {
    playGoogleVoice(
      item.term,
      speechRate,
      () => setActivePronouncing(`${item.stt}-all`),
      () => setActivePronouncing(null)
    );
  }, [speechRate]);

  // Phát âm riêng lẻ một dạng V1, V2 hoặc V3
  const speakSingle = (e: React.MouseEvent, item: VerbItem, form: 'v1' | 'v2' | 'v3') => {
    e.stopPropagation();
    const word = form === 'v1' ? item.v1 : form === 'v2' ? item.v2 : item.v3;
    playGoogleVoice(
      word,
      speechRate,
      () => setActivePronouncing(`${item.stt}-${form}`),
      () => setActivePronouncing(null),
      form
    );
  };

  // Helper to categorize verb forms
  const isSameAll = (v: VerbItem) => v.v1 === v.v2 && v.v2 === v.v3;
  const isV2EqualsV3 = (v: VerbItem) => (v.v2 === v.v3 || v.v3.startsWith(v.v2)) && v.v1 !== v.v2;
  const isV1EqualsV3 = (v: VerbItem) => v.v1 === v.v3 && v.v1 !== v.v2;
  const isDiffAll = (v: VerbItem) => !isSameAll(v) && !isV2EqualsV3(v) && !isV1EqualsV3(v);

  // Filter verbs based on search query and category
  const filteredVerbs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return verbs.filter(item => {
      // Category filter
      if (categoryFilter === 'same-all' && !isSameAll(item)) return false;
      if (categoryFilter === 'v2-equals-v3' && !isV2EqualsV3(item)) return false;
      if (categoryFilter === 'v1-equals-v3' && !isV1EqualsV3(item)) return false;
      if (categoryFilter === 'diff-all' && !isDiffAll(item)) return false;

      // Text search filter
      if (!q) return true;
      return (
        item.v1.toLowerCase().includes(q) ||
        item.v2.toLowerCase().includes(q) ||
        item.v3.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        String(item.stt) === q
      );
    });
  }, [verbs, searchQuery, categoryFilter]);

  // Tải trước âm thanh của vài động từ đầu danh sách đang hiển thị
  useEffect(() => {
    if (filteredVerbs.length === 0) return;
    preloadGoogleVoices(filteredVerbs.slice(0, 6).map(v => ({ text: v.term })));
  }, [filteredVerbs]);

  // Phím tắt Command + ' (hoặc Ctrl + '): chỉ hoạt động khi tra cứu hiển thị đúng 1 động từ
  useEffect(() => {
    if (activeMode !== 'table' || filteredVerbs.length !== 1) return;

    const singleVerb = filteredVerbs[0];
    const handleSpeakShortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && (e.key === "'" || e.code === 'Quote')) {
        e.preventDefault();
        if (!e.repeat) {
          speakVerb(singleVerb);
        }
      }
    };

    window.addEventListener('keydown', handleSpeakShortcut);
    return () => {
      window.removeEventListener('keydown', handleSpeakShortcut);
    };
  }, [activeMode, filteredVerbs, speakVerb]);

  const counts = useMemo(() => {
    return {
      all: verbs.length,
      sameAll: verbs.filter(isSameAll).length,
      v2v3: verbs.filter(isV2EqualsV3).length,
      v1v3: verbs.filter(isV1EqualsV3).length,
      diffAll: verbs.filter(isDiffAll).length
    };
  }, [verbs]);

  return (
    <div style={{ width: '100%', maxWidth: '1200px', margin: '0 auto', paddingBottom: '3rem' }}>
      {/* Thanh chuyển chế độ: Tra cứu bảng, Nhập 2 dạng & Kéo thả V1-V2-V3 */}
      <div className="verbs-mode-tabs three-tabs" role="tablist" aria-label="Chế độ học động từ bất quy tắc">
        <button
          type="button"
          role="tab"
          aria-selected={activeMode === 'table'}
          className={`verbs-mode-tab-btn ${activeMode === 'table' ? 'active' : ''}`}
          onClick={() => {
            stopAudio();
            if (activeMode !== 'table') navigate('/irregular-verbs');
          }}
        >
          <Search size={15} />
          <span>Tra cứu {verbs.length || 100} từ</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeMode === 'practice'}
          className={`verbs-mode-tab-btn ${activeMode === 'practice' ? 'active' : ''}`}
          onClick={() => {
            stopAudio();
            if (activeMode !== 'practice') navigate('/irregular-verbs/practice');
          }}
        >
          <Keyboard size={15} />
          <span>Nhập 2 dạng</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeMode === 'sort'}
          className={`verbs-mode-tab-btn ${activeMode === 'sort' ? 'active' : ''}`}
          onClick={() => {
            stopAudio();
            if (activeMode !== 'sort') navigate('/irregular-verbs/sort');
          }}
        >
          <ArrowLeftRight size={15} />
          <span>Kéo thả thì</span>
        </button>
      </div>

      {activeMode === 'practice' ? (
        loading ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
            Đang tải dữ liệu 100 động từ bất quy tắc...
          </div>
        ) : (
          <IrregularVerbsDrill
            verbs={verbs}
            speechRate={speechRate}
            onChangeSpeechRate={handleSpeechRateChange}
          />
        )
      ) : activeMode === 'sort' ? (
        loading ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
            Đang tải dữ liệu 100 động từ bất quy tắc...
          </div>
        ) : (
          <IrregularVerbsSort
            verbs={verbs}
            speechRate={speechRate}
            onChangeSpeechRate={handleSpeechRateChange}
          />
        )
      ) : (
        <>
      {/* Search & Category Filter Section */}
      <div className="card" style={{ marginBottom: '1.5rem', padding: '1rem 1.25rem' }}>
        {/* Top Search Row with 3-line Hamburger Toggle Button */}
        <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'center' }}>
          {/* Search Input Box */}
          <div style={{ position: 'relative', flex: 1 }}>
            <Search 
              size={19} 
              color="var(--text-secondary)" 
              style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} 
            />
            <input
              ref={searchInputRef}
              type="text"
              className="input verbs-search-input"
              placeholder="Tìm từ bất quy tắc (break, broke, làm vỡ...)"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  if (searchQuery) {
                    setSearchQuery('');
                  } else {
                    searchInputRef.current?.blur();
                  }
                }
              }}
              style={{ 
                paddingLeft: '2.75rem', 
                paddingRight: searchQuery ? '5.5rem' : '4rem',
                fontSize: '1rem',
                height: '46px',
                borderRadius: '0.6rem'
              }}
            />

            <div style={{
              position: 'absolute',
              right: '0.85rem',
              top: '50%',
              transform: 'translateY(-50%)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem'
            }}>
              {searchQuery && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    searchInputRef.current?.focus();
                  }}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0.2rem'
                  }}
                  title="Xóa tìm kiếm (Esc)"
                >
                  <X size={17} />
                </button>
              )}

              <kbd
                className="desktop-shortcut"
                onClick={() => {
                  searchInputRef.current?.focus();
                  searchInputRef.current?.select();
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.15rem',
                  padding: '0.2rem 0.45rem',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                  backgroundColor: 'var(--neutral-bg)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '0.35rem',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
                  cursor: 'pointer',
                  userSelect: 'none'
                }}
                title="Phím tắt: Command + / để vào tìm kiếm"
              >
                <Command size={12} />/
              </kbd>
            </div>
          </div>

          {/* Nút 3 gạch mở / đóng phần tiện ích & bộ lọc */}
          <button
            type="button"
            className={`btn verbs-tools-btn ${showTools ? 'btn-primary' : 'btn-neutral'}`}
            onClick={() => {
              setShowTools(prev => {
                const next = !prev;
                localStorage.setItem('irregular_verbs_show_tools', String(next));
                return next;
              });
            }}
            style={{
              height: '46px',
              padding: '0 0.95rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              borderRadius: '0.6rem',
              fontSize: '0.9rem',
              fontWeight: 500,
              cursor: 'pointer',
              flexShrink: 0
            }}
            title={showTools ? "Thu gọn tiện ích & bộ lọc" : "Mở tiện ích & bộ lọc (dấu 3 gạch)"}
          >
            <Menu size={18} />
            <span>Tiện ích</span>
            {categoryFilter !== 'all' && (
              <span style={{
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                backgroundColor: showTools ? '#fff' : 'var(--primary-color)',
                marginLeft: '0.1rem'
              }} title="Đang kích hoạt bộ lọc" />
            )}
          </button>
        </div>

        {/* Khung Bộ lọc & Cài đặt âm thanh (chỉ hiện khi bật dấu 3 gạch) */}
        {showTools && (
          <div style={{ 
            marginTop: '1rem',
            paddingTop: '1rem', 
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.85rem'
          }}>
            {/* Quick Filter Badges */}
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <Filter size={14} /> Lọc theo dạng:
              </span>

              <button 
                className={`btn ${categoryFilter === 'all' ? 'btn-primary' : 'btn-neutral'}`}
                style={{ padding: '0.35rem 0.75rem', fontSize: '0.85rem' }}
                onClick={() => setCategoryFilter('all')}
              >
                Tất cả ({counts.all})
              </button>

              <button 
                className={`btn ${categoryFilter === 'same-all' ? 'btn-primary' : 'btn-neutral'}`}
                style={{ padding: '0.35rem 0.75rem', fontSize: '0.85rem' }}
                onClick={() => setCategoryFilter('same-all')}
                title="Ví dụ: cut - cut - cut, put - put - put..."
              >
                V1 = V2 = V3 ({counts.sameAll})
              </button>

              <button 
                className={`btn ${categoryFilter === 'v2-equals-v3' ? 'btn-primary' : 'btn-neutral'}`}
                style={{ padding: '0.35rem 0.75rem', fontSize: '0.85rem' }}
                onClick={() => setCategoryFilter('v2-equals-v3')}
                title="Ví dụ: buy - bought - bought, build - built - built..."
              >
                V2 = V3 ({counts.v2v3})
              </button>

              <button 
                className={`btn ${categoryFilter === 'v1-equals-v3' ? 'btn-primary' : 'btn-neutral'}`}
                style={{ padding: '0.35rem 0.75rem', fontSize: '0.85rem' }}
                onClick={() => setCategoryFilter('v1-equals-v3')}
                title="Ví dụ: become - became - become, run - ran - run..."
              >
                V1 = V3 ({counts.v1v3})
              </button>

              <button 
                className={`btn ${categoryFilter === 'diff-all' ? 'btn-primary' : 'btn-neutral'}`}
                style={{ padding: '0.35rem 0.75rem', fontSize: '0.85rem' }}
                onClick={() => setCategoryFilter('diff-all')}
                title="Ví dụ: be - was/were - been, speak - spoke - spoken..."
              >
                3 dạng khác nhau ({counts.diffAll})
              </button>
            </div>

            {/* Tốc độ đọc / Giọng Google Dịch */}
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem', 
              flexWrap: 'wrap', 
              paddingTop: '0.85rem', 
              borderTop: '1px dashed var(--border-color)' 
            }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Volume2 size={15} color="var(--primary-color)" /> Giọng phát âm:
              </span>
              <span style={{ 
                fontSize: '0.78rem', 
                backgroundColor: 'rgba(99, 102, 241, 0.12)', 
                color: 'var(--primary-color)', 
                padding: '0.2rem 0.5rem', 
                borderRadius: '0.3rem', 
                fontWeight: 600 
              }}>
                Google Dịch
              </span>

              <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginLeft: '0.5rem' }}>
                Tốc độ đọc:
              </span>

              {[
                { rate: 0.75, label: '0.75x (Chậm)' },
                { rate: 1.0, label: '1.0x (Chuẩn)' },
                { rate: 1.25, label: '1.25x (Nhanh)' }
              ].map(item => (
                <button
                  key={item.rate}
                  type="button"
                  className={`btn ${speechRate === item.rate ? 'btn-primary' : 'btn-neutral'}`}
                  style={{ padding: '0.3rem 0.65rem', fontSize: '0.82rem', borderRadius: '0.4rem' }}
                  onClick={() => handleSpeechRateChange(item.rate)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Results Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.75rem', padding: '0 0.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Hiển thị <strong>{filteredVerbs.length}</strong> / {verbs.length} động từ
          </span>
          {filteredVerbs.length === 1 && (
            <button
              type="button"
              className="desktop-shortcut"
              onClick={() => speakVerb(filteredVerbs[0])}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                background: 'transparent',
                border: 'none',
                padding: 0,
                fontSize: '0.82rem',
                color: 'var(--text-secondary)',
                cursor: 'pointer'
              }}
              title="Phím tắt: Command + ' để nghe cả 3 dạng"
            >
              <kbd
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.12rem',
                  padding: '0.15rem 0.4rem',
                  fontSize: '0.74rem',
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                  backgroundColor: 'var(--neutral-bg)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '0.35rem',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.06)'
                }}
              >
                <Command size={11} />'
              </kbd>
              <span>Nghe cả 3 dạng</span>
            </button>
          )}
        </div>
        {searchQuery && (
          <span style={{ fontSize: '0.85rem', color: 'var(--primary-color)' }}>
            Từ khóa: "<strong>{searchQuery}</strong>"
          </span>
        )}
      </div>

      {/* Table Content */}
      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          Đang tải bảng động từ bất quy tắc...
        </div>
      ) : filteredVerbs.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginBottom: '1rem' }}>
            Không tìm thấy từ nào khớp với "<strong>{searchQuery}</strong>".
          </p>
          <button 
            className="btn btn-neutral" 
            onClick={() => { setSearchQuery(''); setCategoryFilter('all'); }}
          >
            Xóa bộ lọc tìm kiếm
          </button>
        </div>
      ) : (
        <>
        {/* Desktop Table View (> 768px) */}
        <div className="card verbs-desktop-table" style={{ padding: 0, overflow: 'hidden', border: '1px solid var(--border-color)' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', textAlign: 'left', fontSize: '0.95rem' }}>
              <thead>
                <tr style={{ 
                  backgroundColor: 'var(--neutral-bg)', 
                  borderBottom: '2px solid var(--border-color)',
                  color: 'var(--text-secondary)',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em'
                }}>
                  <th style={{ padding: '0.85rem 0.5rem', width: '6%', minWidth: '50px', textAlign: 'center' }}>STT</th>
                  <th style={{ padding: '0.85rem 1rem', width: '22%' }}>
                    Nguyên mẫu <span style={{ color: 'var(--primary-color)' }}>(V1)</span>
                  </th>
                  <th style={{ padding: '0.85rem 1rem', width: '22%' }}>
                    Quá khứ <span style={{ color: '#0ea5e9' }}>(V2)</span>
                  </th>
                  <th style={{ padding: '0.85rem 1rem', width: '22%' }}>
                    Quá khứ PT <span style={{ color: '#10b981' }}>(V3)</span>
                  </th>
                  <th style={{ padding: '0.85rem 1rem', width: '22%' }}>Ý nghĩa tiếng Việt</th>
                  <th style={{ padding: '0.85rem 0.5rem', width: '6%', minWidth: '55px', textAlign: 'center' }}>Nghe</th>
                </tr>
              </thead>
              <tbody>
                {filteredVerbs.map((item, idx) => {
                  const isRowSpeaking = activePronouncing === `${item.stt}-all`;
                  const isV1Speaking = activePronouncing === `${item.stt}-v1`;
                  const isV2Speaking = activePronouncing === `${item.stt}-v2`;
                  const isV3Speaking = activePronouncing === `${item.stt}-v3`;

                  return (
                    <tr 
                      key={item.stt}
                      style={{ 
                        borderBottom: '1px solid var(--border-color)',
                        backgroundColor: idx % 2 === 0 ? 'transparent' : 'rgba(255, 255, 255, 0.02)',
                        transition: 'background-color 0.15s ease'
                      }}
                      className="verb-table-row"
                      onPointerEnter={() => preloadGoogleVoice(item.term)}
                    >
                      <td style={{ padding: '0.85rem 0.5rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        {item.stt}
                      </td>

                      {/* Cột V1 */}
                      <td 
                        style={{ padding: '0.75rem 1rem', cursor: 'pointer', verticalAlign: 'middle' }}
                        onPointerEnter={() => preloadGoogleVoice(item.v1, 'v1')}
                        onTouchStart={() => preloadGoogleVoice(item.v1, 'v1')}
                        onClick={(e) => speakSingle(e, item, 'v1')}
                        title={`Bấm để nghe phát âm V1 (${item.v1})`}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                          <span style={{ fontWeight: 600, color: 'var(--primary-color)', fontSize: '1rem' }}>
                            {item.v1}
                          </span>
                          <span 
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              color: isV1Speaking ? 'var(--primary-color)' : 'var(--text-secondary)',
                              opacity: isV1Speaking ? 1 : 0.45,
                              transform: isV1Speaking ? 'scale(1.2)' : 'none',
                              transition: 'all 0.15s ease'
                            }}
                          >
                            <Volume2 size={13} />
                          </span>
                        </div>
                        {item.ipa1 && (
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.15rem', fontFamily: 'monospace' }}>
                            {item.ipa1}
                          </div>
                        )}
                      </td>

                      {/* Cột V2 */}
                      <td 
                        style={{ padding: '0.75rem 1rem', cursor: 'pointer', verticalAlign: 'middle' }}
                        onPointerEnter={() => preloadGoogleVoice(item.v2, 'v2')}
                        onTouchStart={() => preloadGoogleVoice(item.v2, 'v2')}
                        onClick={(e) => speakSingle(e, item, 'v2')}
                        title={`Bấm để nghe phát âm V2 (${item.v2})`}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                          <span style={{ fontWeight: 500, color: '#38bdf8', fontSize: '1rem' }}>
                            {item.v2}
                          </span>
                          <span 
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              color: isV2Speaking ? '#38bdf8' : 'var(--text-secondary)',
                              opacity: isV2Speaking ? 1 : 0.45,
                              transform: isV2Speaking ? 'scale(1.2)' : 'none',
                              transition: 'all 0.15s ease'
                            }}
                          >
                            <Volume2 size={13} />
                          </span>
                        </div>
                        {item.ipa2 && (
                          <div style={{ fontSize: '0.8rem', color: '#0284c7', marginTop: '0.15rem', fontFamily: 'monospace' }}>
                            {item.ipa2}
                          </div>
                        )}
                      </td>

                      {/* Cột V3 */}
                      <td 
                        style={{ padding: '0.75rem 1rem', cursor: 'pointer', verticalAlign: 'middle' }}
                        onPointerEnter={() => preloadGoogleVoice(item.v3, 'v3')}
                        onTouchStart={() => preloadGoogleVoice(item.v3, 'v3')}
                        onClick={(e) => speakSingle(e, item, 'v3')}
                        title={`Bấm để nghe phát âm V3 (${item.v3})`}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                          <span style={{ fontWeight: 500, color: '#34d399', fontSize: '1rem' }}>
                            {item.v3}
                          </span>
                          <span 
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              color: isV3Speaking ? '#34d399' : 'var(--text-secondary)',
                              opacity: isV3Speaking ? 1 : 0.45,
                              transform: isV3Speaking ? 'scale(1.2)' : 'none',
                              transition: 'all 0.15s ease'
                            }}
                          >
                            <Volume2 size={13} />
                          </span>
                        </div>
                        {item.ipa3 && (
                          <div style={{ fontSize: '0.8rem', color: '#059669', marginTop: '0.15rem', fontFamily: 'monospace' }}>
                            {item.ipa3}
                          </div>
                        )}
                      </td>

                      {/* Ý nghĩa tiếng Việt + Ghi chú phát âm nếu có */}
                      <td style={{ padding: '0.75rem 1rem', color: 'var(--text-primary)', verticalAlign: 'middle' }}>
                        <div>{item.meaning}</div>
                        {item.pronunciationNote && (
                          <div style={{ 
                            fontSize: '0.75rem', 
                            color: '#f59e0b', 
                            backgroundColor: 'rgba(245, 158, 11, 0.08)',
                            padding: '0.15rem 0.45rem',
                            borderRadius: '0.3rem',
                            marginTop: '0.3rem', 
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.3rem',
                            lineHeight: 1.4
                          }}>
                            <Lightbulb size={12} style={{ flexShrink: 0 }} />
                            <span>{item.pronunciationNote}</span>
                          </div>
                        )}
                      </td>

                      {/* Nút phát âm chuỗi cả 3 dạng */}
                      <td style={{ padding: '0.85rem 0.5rem', textAlign: 'center', verticalAlign: 'middle' }}>
                        <button
                          onPointerEnter={() => preloadGoogleVoice(item.term)}
                          onTouchStart={() => preloadGoogleVoice(item.term)}
                          onClick={() => speakVerb(item)}
                          className="btn btn-neutral"
                          style={{
                            padding: '0.4rem',
                            borderRadius: '50%',
                            width: '34px',
                            height: '34px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: isRowSpeaking ? 'var(--primary-color)' : 'var(--text-secondary)',
                            backgroundColor: isRowSpeaking ? 'rgba(99, 102, 241, 0.18)' : undefined,
                            transform: isRowSpeaking ? 'scale(1.1)' : 'none',
                            transition: 'all 0.15s ease'
                          }}
                          title={
                            filteredVerbs.length === 1
                              ? `Phát âm chuỗi ${item.v1} - ${item.v2} - ${item.v3} (Phím tắt: Command + ')`
                              : `Phát âm chuỗi ${item.v1} - ${item.v2} - ${item.v3}`
                          }
                        >
                          <Volume2 size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile Card View (<= 768px) */}
        <div className="verbs-mobile-cards">
          {filteredVerbs.map(item => {
            const isRowSpeaking = activePronouncing === `${item.stt}-all`;
            const isV1Speaking = activePronouncing === `${item.stt}-v1`;
            const isV2Speaking = activePronouncing === `${item.stt}-v2`;
            const isV3Speaking = activePronouncing === `${item.stt}-v3`;

            return (
              <div key={`m-${item.stt}`} className="verb-mobile-card">
                <div className="verb-mobile-card-header">
                  <div className="verb-mobile-title-row">
                    <span className="verb-mobile-stt">#{item.stt}</span>
                    <span className="verb-mobile-meaning">{item.meaning}</span>
                  </div>
                  <button
                    type="button"
                    onPointerEnter={() => preloadGoogleVoice(item.term)}
                    onTouchStart={() => preloadGoogleVoice(item.term)}
                    onClick={() => speakVerb(item)}
                    className={`verb-mobile-speak-all ${isRowSpeaking ? 'speaking' : ''}`}
                    aria-label={`Nghe phát âm ${item.v1} ${item.v2} ${item.v3}`}
                    title={`Phát âm chuỗi ${item.v1} - ${item.v2} - ${item.v3}`}
                  >
                    <Volume2 size={17} />
                  </button>
                </div>

                <div className="verb-mobile-forms-grid">
                  <button
                    type="button"
                    className={`verb-form-pill v1 ${isV1Speaking ? 'speaking' : ''}`}
                    onPointerEnter={() => preloadGoogleVoice(item.v1, 'v1')}
                    onTouchStart={() => preloadGoogleVoice(item.v1, 'v1')}
                    onClick={(e) => speakSingle(e, item, 'v1')}
                  >
                    <div className="verb-form-pill-top">
                      <span className="verb-form-tag">V1</span>
                      <Volume2 size={12} className="verb-form-mini-audio" />
                    </div>
                    <div className="verb-form-word">{item.v1}</div>
                    {item.ipa1 && <div className="verb-form-ipa">{item.ipa1}</div>}
                  </button>

                  <button
                    type="button"
                    className={`verb-form-pill v2 ${isV2Speaking ? 'speaking' : ''}`}
                    onPointerEnter={() => preloadGoogleVoice(item.v2, 'v2')}
                    onTouchStart={() => preloadGoogleVoice(item.v2, 'v2')}
                    onClick={(e) => speakSingle(e, item, 'v2')}
                  >
                    <div className="verb-form-pill-top">
                      <span className="verb-form-tag">V2</span>
                      <Volume2 size={12} className="verb-form-mini-audio" />
                    </div>
                    <div className="verb-form-word">{item.v2}</div>
                    {item.ipa2 && <div className="verb-form-ipa">{item.ipa2}</div>}
                  </button>

                  <button
                    type="button"
                    className={`verb-form-pill v3 ${isV3Speaking ? 'speaking' : ''}`}
                    onPointerEnter={() => preloadGoogleVoice(item.v3, 'v3')}
                    onTouchStart={() => preloadGoogleVoice(item.v3, 'v3')}
                    onClick={(e) => speakSingle(e, item, 'v3')}
                  >
                    <div className="verb-form-pill-top">
                      <span className="verb-form-tag">V3</span>
                      <Volume2 size={12} className="verb-form-mini-audio" />
                    </div>
                    <div className="verb-form-word">{item.v3}</div>
                    {item.ipa3 && <div className="verb-form-ipa">{item.ipa3}</div>}
                  </button>
                </div>

                {item.pronunciationNote && (
                  <div className="verb-mobile-note" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Lightbulb size={13} style={{ flexShrink: 0 }} />
                    <span>{item.pronunciationNote}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        </>
      )}
        </>
      )}
    </div>
  );
}
