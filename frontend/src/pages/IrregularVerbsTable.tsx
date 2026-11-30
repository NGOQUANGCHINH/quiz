import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  X, 
  Volume2, 
  ArrowLeft, 
  Play, 
  FileText, 
  Sparkles, 
  BookOpen, 
  CheckCircle2,
  Filter
} from 'lucide-react';

interface VerbItem {
  stt: number;
  v1: string;
  v2: string;
  v3: string;
  meaning: string;
  term: string;
}

interface Props {
  navigate: (page: string, params?: any) => void;
}

export default function IrregularVerbsTable({ navigate }: Props) {
  const [verbs, setVerbs] = useState<VerbItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'same-all' | 'v2-equals-v3' | 'v1-equals-v3' | 'diff-all'>('all');
  const [activePronouncing, setActivePronouncing] = useState<string | null>(null);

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

  // Web Speech API for native English pronunciation
  const speakVerb = (v1: string, v2: string, v3: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    
    // Read: v1, v2, v3
    const utterance = new SpeechSynthesisUtterance(`${v1}, ${v2}, ${v3}`);
    utterance.lang = 'en-US';
    utterance.rate = 0.85;

    setActivePronouncing(v1);
    utterance.onend = () => setActivePronouncing(null);
    utterance.onerror = () => setActivePronouncing(null);

    window.speechSynthesis.speak(utterance);
  };

  // Helper to categorize verb forms
  const isSameAll = (v: VerbItem) => v.v1 === v.v2 && v.v2 === v.v3;
  const isV2EqualsV3 = (v: VerbItem) => v.v2 === v.v3 && v.v1 !== v.v2;
  const isV1EqualsV3 = (v: VerbItem) => v.v1 === v.v3 && v.v1 !== v.v2;
  const isDiffAll = (v: VerbItem) => v.v1 !== v.v2 && v.v2 !== v.v3 && v.v1 !== v.v3;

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
    <div style={{ maxWidth: '1100px', margin: '0 auto', paddingBottom: '3rem' }}>
      {/* Top Header Bar */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '1.5rem', 
        flexWrap: 'wrap', 
        gap: '1rem',
        paddingBottom: '1rem',
        borderBottom: '1px solid var(--border-color)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button 
            className="btn btn-neutral" 
            onClick={() => navigate('dashboard')}
            title="Quay lại trang chủ"
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 0.85rem' }}
          >
            <ArrowLeft size={16} /> <span>Trang chủ</span>
          </button>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.45rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <BookOpen size={24} color="var(--primary-color)" />
              Tra cứu Bảng 100 Động từ bất quy tắc
            </h2>
            <p style={{ margin: '0.25rem 0 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Tra cứu nhanh V1 - V2 - V3, phiên âm nghĩa tiếng Việt và nghe phát âm chuẩn
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <button 
            className="btn btn-primary"
            onClick={() => navigate('setup', { quizId: 'english-irregular-verbs' })}
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}
          >
            <Play size={16} /> Luyện trắc nghiệm (100 câu)
          </button>
          <button 
            className="btn btn-outline"
            onClick={() => window.open(`${import.meta.env.BASE_URL || '/'}data/bang-100-dong-tu-bat-quy-tac.pdf`, '_blank')}
            title="Xem file PDF gốc"
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
          >
            <FileText size={16} /> PDF
          </button>
        </div>
      </div>

      {/* Search & Category Filter Section */}
      <div className="card" style={{ marginBottom: '1.5rem', padding: '1.25rem' }}>
        {/* Search Input Box */}
        <div style={{ position: 'relative', marginBottom: '1rem' }}>
          <Search 
            size={19} 
            color="var(--text-secondary)" 
            style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} 
          />
          <input
            type="text"
            className="input"
            placeholder="Tìm kiếm từ bất quy tắc (ví dụ: break, broke, làm vỡ, uống, go...)"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{ 
              paddingLeft: '2.75rem', 
              paddingRight: searchQuery ? '2.75rem' : '1rem',
              fontSize: '1rem',
              height: '46px',
              borderRadius: '0.6rem'
            }}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              style={{
                position: 'absolute',
                right: '0.85rem',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'transparent',
                border: 'none',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                padding: '0.25rem'
              }}
              title="Xóa tìm kiếm"
            >
              <X size={18} />
            </button>
          )}
        </div>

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
      </div>

      {/* Results Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', padding: '0 0.25rem' }}>
        <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          Hiển thị <strong>{filteredVerbs.length}</strong> / {verbs.length} động từ
        </span>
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
        <div className="card" style={{ padding: 0, overflow: 'hidden', border: '1px solid var(--border-color)' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.95rem' }}>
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
                  <th style={{ padding: '0.85rem 1rem', width: '60px', textAlign: 'center' }}>STT</th>
                  <th style={{ padding: '0.85rem 1rem', width: '180px' }}>
                    Nguyên mẫu <span style={{ color: 'var(--primary-color)' }}>(V1)</span>
                  </th>
                  <th style={{ padding: '0.85rem 1rem', width: '180px' }}>
                    Quá khứ <span style={{ color: '#0ea5e9' }}>(V2)</span>
                  </th>
                  <th style={{ padding: '0.85rem 1rem', width: '180px' }}>
                    Quá khứ PT <span style={{ color: '#10b981' }}>(V3)</span>
                  </th>
                  <th style={{ padding: '0.85rem 1rem' }}>Ý nghĩa tiếng Việt</th>
                  <th style={{ padding: '0.85rem 1rem', width: '70px', textAlign: 'center' }}>Nghe</th>
                </tr>
              </thead>
              <tbody>
                {filteredVerbs.map((item, idx) => {
                  const isSpeaking = activePronouncing === item.v1;
                  return (
                    <tr 
                      key={item.stt}
                      style={{ 
                        borderBottom: '1px solid var(--border-color)',
                        backgroundColor: idx % 2 === 0 ? 'transparent' : 'rgba(255, 255, 255, 0.02)',
                        transition: 'background-color 0.15s ease'
                      }}
                      className="verb-table-row"
                    >
                      <td style={{ padding: '0.85rem 1rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        {item.stt}
                      </td>
                      <td style={{ padding: '0.85rem 1rem', fontWeight: 600, color: 'var(--primary-color)' }}>
                        {item.v1}
                      </td>
                      <td style={{ padding: '0.85rem 1rem', fontWeight: 500, color: '#38bdf8' }}>
                        {item.v2}
                      </td>
                      <td style={{ padding: '0.85rem 1rem', fontWeight: 500, color: '#34d399' }}>
                        {item.v3}
                      </td>
                      <td style={{ padding: '0.85rem 1rem', color: 'var(--text-primary)' }}>
                        {item.meaning}
                      </td>
                      <td style={{ padding: '0.85rem 1rem', textAlign: 'center' }}>
                        <button
                          onClick={() => speakVerb(item.v1, item.v2, item.v3)}
                          className="btn btn-neutral"
                          style={{
                            padding: '0.4rem',
                            borderRadius: '50%',
                            width: '32px',
                            height: '32px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: isSpeaking ? 'var(--primary-color)' : 'var(--text-secondary)',
                            backgroundColor: isSpeaking ? 'rgba(99, 102, 241, 0.15)' : undefined
                          }}
                          title={`Phát âm ${item.v1} - ${item.v2} - ${item.v3}`}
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
      )}
    </div>
  );
}
