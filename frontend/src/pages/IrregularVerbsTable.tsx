import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  X, 
  Volume2, 
  ArrowLeft, 
  Filter
} from 'lucide-react';
import { playGoogleVoice, stopAudio } from '../utils/tts';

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
  const [speechRate, setSpeechRate] = useState<number>(() => {
    const saved = localStorage.getItem('tts_playback_rate');
    return saved ? parseFloat(saved) : 1.0;
  });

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

  // Phát âm giọng Google Dịch kèm tùy chỉnh tốc độ
  const speakVerb = (v1: string, v2: string, v3: string) => {
    playGoogleVoice(
      `${v1} - ${v2} - ${v3}`,
      speechRate,
      () => setActivePronouncing(v1),
      () => setActivePronouncing(null)
    );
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
    <div style={{ width: '100%', maxWidth: '1200px', margin: '0 auto', paddingBottom: '3rem' }}>
      {/* Top Navigation */}
      <div style={{ marginBottom: '1.25rem' }}>
        <button 
          className="btn btn-neutral" 
          onClick={() => navigate('dashboard')}
          title="Quay lại trang chủ"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 0.85rem' }}
        >
          <ArrowLeft size={16} /> <span>Trang chủ</span>
        </button>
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

        {/* Tốc độ đọc / Giọng Google Dịch */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '0.5rem', 
          flexWrap: 'wrap', 
          marginTop: '0.85rem', 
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
              onClick={() => {
                setSpeechRate(item.rate);
                localStorage.setItem('tts_playback_rate', String(item.rate));
              }}
            >
              {item.label}
            </button>
          ))}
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
                      <td style={{ padding: '0.85rem 0.5rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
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
                      <td style={{ padding: '0.85rem 0.5rem', textAlign: 'center' }}>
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
