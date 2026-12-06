import { useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Search, SearchX, Volume2, ArrowLeft, ArrowRight, Sparkles, X, Target, KeyRound, Sigma, Circle, SlidersHorizontal, BookOpen } from 'lucide-react';
import { playGoogleVoice, preloadGoogleVoice } from '../utils/tts';
import { PREPOSITIONS, PREP_GROUPS } from './prepositionsData';
import type { PrepItem } from './prepositionsData';

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim();

const count = (i: PrepItem) => i.table ? i.table.length : i.words.length;

const quickChips = ['at', 'on', 'in', 'since', 'for', 'by', 'until', 'between', 'into', 'because of', 'depend on', 'on time'];

export default function PrepositionsPage() {
  const { prepId } = useParams<{ prepId?: string }>();
  const navigate = useNavigate();
  const selectedId = prepId || null;
  const [query, setQuery] = useState('');
  const [speaking, setSpeaking] = useState<string | null>(null);

  const speak = (text: string) => {
    setSpeaking(text);
    playGoogleVoice(text, 1.0, () => setSpeaking(text), () => setSpeaking(null));
  };

  const current = useMemo(() => PREPOSITIONS.find(p => p.id === selectedId) || null, [selectedId]);
  const currentIndex = current ? PREPOSITIONS.findIndex(p => p.id === current.id) : -1;

  const open = (id: string) => {
    navigate(`/prepositions/${id}`);
  };
  const back = () => {
    navigate('/prepositions');
  };

  const matchInfo = (item: PrepItem, q: string): string | null => {
    const n = norm(q);
    if (!n) return null;
    if (norm(item.nameVi).includes(n) || norm(item.nameEn).includes(n)) return 'Khớp tên chủ đề';
    const r = item.table?.find(x => norm(x.word).includes(n) || norm(x.meaning).includes(n) || norm(x.example).includes(n));
    if (r) return `Khớp từ: ${r.word}`;
    const w = item.words.find(x => norm(x.word).includes(n) || norm(x.meaning).includes(n));
    if (w) return `Khớp từ: ${w.word}`;
    const f = item.formulas.find(x => norm(x.text).includes(n));
    if (f) return `Khớp cấu trúc: ${f.label}`;
    const s = item.signals.find(x => norm(x).includes(n));
    if (s) return 'Khớp mẹo nhận biết';
    const u = item.usages.find(x => norm(x.rule).includes(n) || x.examples.some(e => norm(e.en).includes(n)));
    if (u) return 'Khớp cách dùng / ví dụ';
    return null;
  };
  const matches = (item: PrepItem) => !query.trim() || matchInfo(item, query) !== null;
  const total = query.trim() ? PREPOSITIONS.filter(matches).length : PREPOSITIONS.length;

  const speakBtn = (text: string, color: string) => (
    <button
      type="button"
      onPointerEnter={() => preloadGoogleVoice(text)}
      onTouchStart={() => preloadGoogleVoice(text)}
      onClick={(e) => { e.stopPropagation(); speak(text); }}
      aria-label="Nghe phát âm"
      style={{ flexShrink: 0, border: '1px solid var(--border-color)', background: speaking === text ? color : 'transparent', color: speaking === text ? '#fff' : color, borderRadius: 8, width: 32, height: 32, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
    >
      <Volume2 size={16} />
    </button>
  );

  /* ============ TRANG CHI TIẾT ============ */
  if (current) {
    const group = PREP_GROUPS.find(g => g.id === current.group)!;
    const color = current.color;
    const prev = currentIndex > 0 ? PREPOSITIONS[currentIndex - 1] : null;
    const next = currentIndex < PREPOSITIONS.length - 1 ? PREPOSITIONS[currentIndex + 1] : null;

    return (
      <div style={{ paddingBottom: '3rem' }}>
        <div className="quiz-setup-card" style={{ borderTop: `4px solid ${color}` }}>
          <div className="setup-title-section">
            <div className="setup-title-content">
              <h2 className="setup-quiz-title">
                Chi tiết: <span>{current.nameVi}</span>{' '}
                <span style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-secondary)' }}>({current.nameEn})</span>
              </h2>
              <div className="setup-header-badge tense-header-badge" style={{ gap: '0.55rem' }}>
                <span style={{ color, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Circle size={8} fill={color} color={color} /> {group.title}
                </span>
                <span>•</span>
                <span>{count(current)} từ / cụm</span>
              </div>
            </div>
            <button type="button" className="btn btn-neutral setup-back-btn" onClick={back} style={{ cursor: 'pointer' }}>
              <ArrowLeft size={16} /> Quay lại danh sách giới từ
            </button>
          </div>

          {/* Thanh chuyển nhanh */}
          <div className="tense-pills-bar" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', overflowX: 'auto', paddingBottom: '0.5rem', marginBottom: '0.75rem', borderBottom: '1px solid var(--border-color)', scrollbarWidth: 'thin', flexShrink: 0 }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', marginRight: '0.25rem', whiteSpace: 'nowrap' }}>Giới từ:</span>
            {PREPOSITIONS.map((p, idx) => {
              const isCur = p.id === current.id;
              return (
                <button key={p.id} type="button" onClick={() => open(p.id)} style={{ padding: '0.3rem 0.65rem', borderRadius: '9999px', fontSize: '0.78rem', fontWeight: isCur ? 700 : 500, whiteSpace: 'nowrap', cursor: 'pointer', border: isCur ? `1.5px solid ${p.color}` : '1px solid var(--border-color)', backgroundColor: isCur ? p.color : 'var(--neutral-bg)', color: isCur ? '#fff' : 'var(--text-secondary)', boxShadow: isCur ? `0 2px 8px ${p.color}40` : 'none' }}>
                  {idx + 1}. {p.nameVi}
                </button>
              );
            })}
          </div>

          <div className="setup-card-content" style={{ gap: '1.25rem' }}>
            {/* 1. CẤU TRÚC */}
            <div className="setup-section-block">
              <div className="setup-section-label" style={{ color: 'var(--primary-color)' }}>
                <SlidersHorizontal size={15} color="var(--primary-color)" />
                <span>1. CẤU TRÚC & QUY TẮC CHÍNH</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {current.formulas.map((f, i) => (
                  <div key={i} style={{ border: `1px solid ${color}45`, backgroundColor: `${color}12`, borderRadius: '0.65rem', padding: '0.7rem 0.9rem', display: 'flex', gap: '0.7rem', alignItems: 'baseline', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 800, color, fontFamily: 'monospace', fontSize: '0.95rem' }}>{f.label}</span>
                    <span style={{ fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.5 }}>{f.text}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. BẢNG TỪ */}
            <div className="setup-section-block">
              <div className="setup-section-label" style={{ color: 'var(--primary-color)' }}>
                <BookOpen size={15} color="var(--primary-color)" />
                <span>2. BẢNG GIỚI TỪ — NGHĨA — VÍ DỤ</span>
              </div>
              {current.table ? (
                <div style={{ overflowX: 'auto', border: '1px solid var(--border-color)', borderRadius: '0.65rem' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.92rem', color: 'var(--text-primary)' }}>
                    <thead>
                      <tr style={{ backgroundColor: `${color}15` }}>
                        <th style={{ textAlign: 'left', padding: '0.6rem 0.8rem', color, whiteSpace: 'nowrap' }}>Giới từ</th>
                        <th style={{ textAlign: 'left', padding: '0.6rem 0.8rem', color }}>Nghĩa</th>
                        <th style={{ textAlign: 'left', padding: '0.6rem 0.8rem', color }}>Ví dụ</th>
                        <th style={{ width: 44 }} />
                      </tr>
                    </thead>
                    <tbody>
                      {current.table.map((r, i) => (
                        <tr key={i} style={{ borderTop: '1px solid var(--border-color)' }}>
                          <td style={{ padding: '0.55rem 0.8rem', fontWeight: 800, color, whiteSpace: 'nowrap', verticalAlign: 'top' }}>{r.word}</td>
                          <td style={{ padding: '0.55rem 0.8rem', verticalAlign: 'top' }}>{r.meaning}</td>
                          <td style={{ padding: '0.55rem 0.8rem', verticalAlign: 'top' }}>
                            <div style={{ fontWeight: 600 }}>{r.example}</div>
                            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>({r.exampleVi})</div>
                          </td>
                          <td style={{ padding: '0.4rem', verticalAlign: 'middle' }}>{speakBtn(r.example, color)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '0.5rem' }}>
                  {current.words.map((w, i) => (
                    <div key={i} style={{ border: '1px solid var(--border-color)', borderRadius: '0.55rem', padding: '0.5rem 0.7rem', backgroundColor: 'var(--neutral-bg)' }}>
                      <div style={{ fontWeight: 800, color, fontSize: '0.92rem' }}>{w.word}</div>
                      <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{w.meaning}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 3. CÁCH DÙNG & MẸO */}
            <div className="setup-section-block">
              <div className="setup-section-label" style={{ color: 'var(--primary-color)' }}>
                <Target size={15} color="var(--primary-color)" />
                <span>3. CÁCH DÙNG CHÍNH & MẸO NHẬN BIẾT</span>
              </div>
              <div className="tense-usage-signals-grid">
                <div style={{ border: '1px solid var(--border-color)', borderRadius: '0.85rem', padding: '1rem', backgroundColor: 'var(--neutral-bg)', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.45rem', borderBottom: '1px dashed var(--border-color)', paddingBottom: '0.5rem' }}>
                    <Target size={16} color={color} /> <span>Các trường hợp sử dụng</span>
                  </div>
                  {current.usages.map((u, i) => (
                    <div key={i} style={{ display: 'flex', gap: '0.55rem', alignItems: 'flex-start', fontSize: '0.88rem', lineHeight: 1.5, color: 'var(--text-primary)' }}>
                      <span style={{ minWidth: 22, height: 22, borderRadius: '50%', backgroundColor: `${color}20`, color, fontSize: '0.75rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '0.1rem' }}>{i + 1}</span>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', flex: 1 }}>
                        <span style={{ fontWeight: 600 }}>{u.rule}</span>
                        {u.examples.map((ex, j) => (
                          <span key={j} style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>VD: {ex.en} <span style={{ fontStyle: 'normal' }}>({ex.vi})</span></span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ border: '1px solid var(--border-color)', borderRadius: '0.85rem', padding: '1rem', backgroundColor: 'var(--neutral-bg)', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.45rem', borderBottom: '1px dashed var(--border-color)', paddingBottom: '0.5rem' }}>
                    <KeyRound size={16} color={color} /> <span>Mẹo nhận biết & lưu ý</span>
                  </div>
                  {current.signals.map((s, i) => (
                    <div key={i} style={{ display: 'flex', gap: '0.5rem', fontSize: '0.88rem', lineHeight: 1.5, color: 'var(--text-primary)' }}>
                      <Circle size={7} fill={color} color={color} style={{ marginTop: '0.45rem', flexShrink: 0 }} />
                      <span>{s}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 4. VÍ DỤ */}
            <div className="setup-section-block">
              <div className="setup-section-label" style={{ color: 'var(--primary-color)' }}>
                <Sparkles size={15} color="var(--primary-color)" />
                <span>4. VÍ DỤ MINH HỌA (BẤM LOA ĐỂ NGHE)</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                {current.examples.map((ex, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.6rem', border: '1px solid var(--border-color)', borderLeft: `4px solid ${color}`, borderRadius: '0.55rem', padding: '0.6rem 0.85rem', backgroundColor: 'var(--neutral-bg)' }}>
                    <div style={{ lineHeight: 1.45 }}>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{ex.en}</div>
                      <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>({ex.vi})</div>
                    </div>
                    {speakBtn(ex.en, color)}
                  </div>
                ))}
              </div>
              {current.note && (
                <div style={{ marginTop: '0.75rem', padding: '0.7rem 0.9rem', borderRadius: '0.6rem', border: `1px dashed ${color}`, color: 'var(--text-primary)', fontSize: '0.9rem', lineHeight: 1.5 }}>
                  💡 {current.note}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap', justifyContent: 'space-between' }}>
              <button type="button" className="btn btn-neutral" disabled={!prev} onClick={() => prev && open(prev.id)} style={{ cursor: prev ? 'pointer' : 'not-allowed', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <ArrowLeft size={16} /> {prev ? prev.nameVi : 'Đầu danh sách'}
              </button>
              <button type="button" className="btn btn-primary" disabled={!next} onClick={() => next && open(next.id)} style={{ cursor: next ? 'pointer' : 'not-allowed', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                {next ? next.nameVi : 'Cuối danh sách'} <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ============ TRANG DANH SÁCH ============ */
  return (
    <div style={{ width: '100%', margin: '0 auto', paddingBottom: '3.5rem' }}>
      <div className="card" style={{ marginBottom: '1.5rem', padding: '1.25rem' }}>
        <div style={{ position: 'relative' }}>
          <Search size={18} color="var(--text-secondary)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
          <input
            type="text"
            className="input tense-search-input"
            placeholder="Tra giới từ hoặc cụm (since, depend on, on time...)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ paddingLeft: '2.75rem', paddingRight: query ? '2.5rem' : '1rem', height: '48px', fontSize: '0.98rem', borderRadius: '0.65rem' }}
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} aria-label="Xóa tìm kiếm" style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)', padding: '0.25rem', display: 'flex' }}>
              <X size={17} />
            </button>
          )}
        </div>
        <div style={{ marginTop: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <Sparkles size={14} color="var(--primary-color)" /> Tra nhanh:
          </span>
          {quickChips.map(c => {
            const sel = norm(query) === norm(c);
            return (
              <button key={c} type="button" onClick={() => setQuery(sel ? '' : c)} style={{ padding: '0.3rem 0.65rem', fontSize: '0.82rem', fontWeight: sel ? 700 : 500, borderRadius: '9999px', border: sel ? '1.5px solid var(--primary-color)' : '1px solid var(--border-color)', backgroundColor: sel ? 'var(--primary-color)' : 'var(--neutral-bg)', color: sel ? '#fff' : 'var(--text-primary)', cursor: 'pointer' }}>
                {c}
              </button>
            );
          })}
        </div>
      </div>

      {query.trim() && (
        <div style={{ marginBottom: '1.5rem', padding: '0.75rem 1.25rem', backgroundColor: 'var(--neutral-bg)', borderRadius: '0.65rem', border: '1px solid var(--border-color)', color: 'var(--text-primary)', fontSize: '0.94rem' }}>
          Tìm thấy <strong>{total}</strong> / {PREPOSITIONS.length} chủ đề phù hợp với: "<strong>{query}</strong>"
        </div>
      )}

      {query.trim() && total === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem 1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.75rem', color: 'var(--text-secondary)' }}><SearchX size={42} /></div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 0.5rem', color: 'var(--text-primary)' }}>Không tìm thấy kết quả cho "{query}"</h3>
          <button className="btn btn-primary" onClick={() => setQuery('')}>Xem tất cả chủ đề</button>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
        {PREP_GROUPS.map(g => {
          const items = PREPOSITIONS.filter(p => p.group === g.id && matches(p));
          if (items.length === 0) return null;
          return (
            <div key={g.id}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', paddingBottom: '0.65rem', borderBottom: `2px solid ${g.color}35`, flexWrap: 'wrap', gap: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                  <div style={{ width: 12, height: 24, backgroundColor: g.color, borderRadius: 4, flexShrink: 0 }} />
                  <h2 style={{ fontSize: '1.35rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>{g.title}</h2>
                  <span style={{ fontSize: '0.92rem', color: g.color, fontWeight: 600 }}>({g.subtitle})</span>
                </div>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, backgroundColor: `${g.color}15`, color: g.color, padding: '0.25rem 0.65rem', borderRadius: '0.4rem' }}>{g.badge}</span>
              </div>

              <div className="dashboard-cards-grid">
                {items.map(p => {
                  const info = matchInfo(p, query);
                  return (
                    <div
                      key={p.id}
                      className="card dashboard-quiz-card"
                      onClick={() => open(p.id)}
                      style={{ cursor: 'pointer', border: info ? `2px solid ${p.color}` : '1.5px solid var(--border-color)', borderRadius: '0.85rem', padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', backgroundColor: 'var(--card-bg)', boxShadow: info ? `0 6px 20px ${p.color}20` : '0 2px 10px rgba(0,0,0,0.04)', transition: 'transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease' }}
                      onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.borderColor = p.color; }}
                      onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = info ? p.color : 'var(--border-color)'; }}
                    >
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                          <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '0.25rem 0.6rem', borderRadius: '0.35rem', backgroundColor: `${p.color}15`, color: p.color, textTransform: 'uppercase' }}>
                            {p.tag}
                          </span>
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{count(p)} từ / cụm</span>
                        </div>
                        <div style={{ minHeight: '4.25rem', marginBottom: '0.75rem' }}>
                          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 0.25rem', lineHeight: 1.3 }}>{p.nameVi}</h3>
                          <div style={{ fontSize: '0.86rem', color: p.color, fontWeight: 600 }}>{p.nameEn}</div>
                        </div>
                        {info && (
                          <div style={{ marginBottom: '0.85rem', padding: '0.4rem 0.65rem', borderRadius: '0.45rem', backgroundColor: `${p.color}18`, border: `1px solid ${p.color}45`, fontSize: '0.8rem', fontWeight: 700, color: p.color, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            <Sigma size={13} /> {info}
                          </div>
                        )}
                        <div style={{ backgroundColor: 'var(--neutral-bg)', padding: '0.75rem 0.85rem', borderRadius: '0.55rem', marginBottom: '1.25rem', border: '1px solid var(--border-color)', minHeight: '4.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '0.25rem' }}>Ý chính:</div>
                          <code style={{ fontSize: '0.92rem', fontWeight: 700, color: p.color, fontFamily: 'monospace' }}>{p.shortFormula}</code>
                        </div>
                      </div>
                      <button type="button" className="btn btn-primary" style={{ width: '100%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.45rem', fontWeight: 700 }}>
                        Xem chi tiết <ArrowRight size={16} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
