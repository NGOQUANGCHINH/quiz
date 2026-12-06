import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Volume2,
  Check,
  X,
  ArrowRight,
  RotateCcw,
  Lightbulb,
  Flame,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  CornerDownLeft,
  GripVertical,
  Undo2
} from 'lucide-react';
import { playGoogleVoice, preloadGoogleVoice, preloadGoogleVoices, stopAudio } from '../utils/tts';
import {
  ALL_FORMS,
  SORT_STORAGE_KEY,
  WEAK_MASTERY_STREAK,
  advanceToNextCard,
  buildScrambledVerbTiles,
  clearDrillProgress,
  createInitialDrillState,
  getVerbTilesVisualSignature,
  isSortSlotCorrect,
  loadDrillProgress,
  normalizeVerbInput,
  recordDrillAnswer,
  saveDrillProgress,
  type DrillProgressState,
  type IrregularVerbItem,
  type SortTileItem,
  type VerbFormKey
} from '../utils/irregularVerbDrill';

interface IrregularVerbsSortProps {
  verbs: IrregularVerbItem[];
  speechRate: number;
  onChangeSpeechRate: (rate: number) => void;
}

type SortScope = 'sortable' | 'diff-all';

interface SortCheckResult {
  allCorrect: boolean;
  formCorrect: Record<VerbFormKey, boolean>;
}

interface DragState {
  tile: SortTileItem;
  source: 'tray' | VerbFormKey;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  isDragging: boolean;
  hoverTarget: VerbFormKey | 'tray' | null;
}

const TENSE_SLOT_META: Record<
  VerbFormKey,
  { short: string; title: string; subtitle: string; color: string }
> = {
  v1: {
    short: 'V1',
    title: 'Hiện tại',
    subtitle: 'Nguyên mẫu · Hiện tại đơn',
    color: 'var(--primary-color)'
  },
  v2: {
    short: 'V2',
    title: 'Quá khứ',
    subtitle: 'Quá khứ đơn (Past Simple)',
    color: '#0ea5e9'
  },
  v3: {
    short: 'V3',
    title: 'Hoàn thành',
    subtitle: 'Quá khứ PT (HTHT / Bị động)',
    color: '#10b981'
  }
};

const EMPTY_SLOTS: Record<VerbFormKey, string | null> = {
  v1: null,
  v2: null,
  v3: null
};

const getStorageKeyForScope = (scope: SortScope) =>
  scope === 'diff-all' ? `${SORT_STORAGE_KEY}_diff` : SORT_STORAGE_KEY;

const filterVerbsByScope = (verbs: IrregularVerbItem[], scope: SortScope): IrregularVerbItem[] => {
  return verbs.filter(v => {
    const a = normalizeVerbInput(v.v1);
    const b = normalizeVerbInput(v.v2);
    const c = normalizeVerbInput(v.v3);
    if (scope === 'diff-all') {
      return a !== b && b !== c && a !== c;
    }
    // Bỏ qua các từ có cả 3 dạng viết hệt nhau (cut-cut-cut) vì không có gì để sắp xếp
    return !(a === b && b === c);
  });
};

export default function IrregularVerbsSort({
  verbs,
  speechRate,
  onChangeSpeechRate
}: IrregularVerbsSortProps) {
  const [scope, setScope] = useState<SortScope>(() => {
    const saved = localStorage.getItem('irregular_verbs_sort_scope');
    return saved === 'diff-all' ? 'diff-all' : 'sortable';
  });

  const eligibleVerbs = useMemo(() => filterVerbsByScope(verbs, scope), [verbs, scope]);
  const storageKey = getStorageKeyForScope(scope);

  const [drillState, setDrillState] = useState<DrillProgressState>(() =>
    loadDrillProgress(eligibleVerbs, storageKey)
  );
  const [questionSeq, setQuestionSeq] = useState(0);
  const [tiles, setTiles] = useState<SortTileItem[]>([]);
  const [slots, setSlots] = useState<Record<VerbFormKey, string | null>>(EMPTY_SLOTS);
  const [phase, setPhase] = useState<'input' | 'checked'>('input');
  const [checkResult, setCheckResult] = useState<SortCheckResult | null>(null);
  const [showWeakPanel, setShowWeakPanel] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [activeSpeaking, setActiveSpeaking] = useState<string | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);

  const slotRefs = useRef<Record<VerbFormKey, HTMLDivElement | null>>({
    v1: null,
    v2: null,
    v3: null
  });
  const trayRef = useRef<HTMLDivElement | null>(null);
  const lastScopeKeyRef = useRef<string>(`${scope}:${eligibleVerbs.length}`);
  const lastOrderSigRef = useRef<string | null>(null);

  // Đồng bộ lại state khi dữ liệu verbs vừa tải xong hoặc khi đổi phạm vi lọc từ
  useEffect(() => {
    const sig = `${scope}:${eligibleVerbs.length}`;
    if (eligibleVerbs.length > 0 && lastScopeKeyRef.current !== sig) {
      lastScopeKeyRef.current = sig;
      const loaded = loadDrillProgress(eligibleVerbs, storageKey);
      setDrillState(loaded);
      saveDrillProgress(loaded, storageKey);
      setSlots(EMPTY_SLOTS);
      setCheckResult(null);
      setPhase('input');
    }
  }, [eligibleVerbs, scope, storageKey]);

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  const verbMap = useMemo(() => {
    const map = new Map<number, IrregularVerbItem>();
    for (const v of eligibleVerbs) {
      map.set(v.stt, v);
    }
    return map;
  }, [eligibleVerbs]);

  const currentCard = drillState.currentCard;
  const currentVerb = currentCard ? verbMap.get(currentCard.stt) || null : null;

  // Tạo lại 3 thẻ xáo trộn mỗi khi đổi câu hỏi mới (luôn khác thứ tự câu trước và khác đáp án gốc)
  useEffect(() => {
    if (!currentVerb) return;
    const nextTiles = buildScrambledVerbTiles(currentVerb, lastOrderSigRef.current);
    lastOrderSigRef.current = getVerbTilesVisualSignature(nextTiles, currentVerb);
    setTiles(nextTiles);
    setSlots(EMPTY_SLOTS);
    setCheckResult(null);
    setPhase('input');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentVerb?.stt, questionSeq]);

  // Tải trước âm thanh của từ hiện tại để bấm loa là nghe tức thì
  useEffect(() => {
    if (!currentVerb) return;
    preloadGoogleVoices([
      { text: currentVerb.term },
      { text: currentVerb.v1, form: 'v1' },
      { text: currentVerb.v2, form: 'v2' },
      { text: currentVerb.v3, form: 'v3' }
    ]);
  }, [currentVerb]);

  const tileById = useMemo(() => {
    const map = new Map<string, SortTileItem>();
    for (const t of tiles) {
      map.set(t.id, t);
    }
    return map;
  }, [tiles]);

  const placedTileIds = useMemo(() => {
    const set = new Set<string>();
    for (const form of ALL_FORMS) {
      if (slots[form]) set.add(slots[form]!);
    }
    return set;
  }, [slots]);

  const allSlotsFilled = Boolean(slots.v1 && slots.v2 && slots.v3);
  const anySlotFilled = Boolean(slots.v1 || slots.v2 || slots.v3);

  const speakFull = useCallback(
    (verb: IrregularVerbItem, key: string = 'all') => {
      playGoogleVoice(
        verb.term,
        speechRate,
        () => setActiveSpeaking(key),
        () => setActiveSpeaking(null)
      );
    },
    [speechRate]
  );

  const speakSingleForm = useCallback(
    (verb: IrregularVerbItem, form: VerbFormKey) => {
      playGoogleVoice(
        verb[form],
        speechRate,
        () => setActiveSpeaking(form),
        () => setActiveSpeaking(null),
        form
      );
    },
    [speechRate]
  );

  const placeFromTrayToFirstEmpty = useCallback((tileId: string) => {
    setSlots(prev => {
      if (Object.values(prev).includes(tileId)) return prev;
      const emptyForm = ALL_FORMS.find(f => !prev[f]);
      if (!emptyForm) return prev;
      return { ...prev, [emptyForm]: tileId };
    });
  }, []);

  const returnSlotToTray = useCallback((form: VerbFormKey) => {
    setSlots(prev => {
      if (!prev[form]) return prev;
      return { ...prev, [form]: null };
    });
  }, []);

  const handleCheck = useCallback(() => {
    if (phase !== 'input' || !currentVerb) return;

    const v1Ok = isSortSlotCorrect(slots.v1 ? tileById.get(slots.v1)?.text : null, currentVerb.v1);
    const v2Ok = isSortSlotCorrect(slots.v2 ? tileById.get(slots.v2)?.text : null, currentVerb.v2);
    const v3Ok = isSortSlotCorrect(slots.v3 ? tileById.get(slots.v3)?.text : null, currentVerb.v3);
    const allCorrect = v1Ok && v2Ok && v3Ok;

    const outcome = recordDrillAnswer(drillState, currentVerb.stt, allCorrect);
    setDrillState(outcome.nextState);
    saveDrillProgress(outcome.nextState, storageKey);

    setCheckResult({
      allCorrect,
      formCorrect: { v1: v1Ok, v2: v2Ok, v3: v3Ok }
    });
    setPhase('checked');
  }, [phase, currentVerb, slots, tileById, drillState, storageKey]);

  const handleNext = useCallback(() => {
    if (phase !== 'checked') return;
    stopAudio();
    const next = advanceToNextCard(drillState, eligibleVerbs);
    setDrillState(next);
    saveDrillProgress(next, storageKey);
    setQuestionSeq(s => s + 1);
    setSlots(EMPTY_SLOTS);
    setCheckResult(null);
    setPhase('input');
  }, [phase, drillState, eligibleVerbs, storageKey]);

  const handleResetProgress = () => {
    stopAudio();
    clearDrillProgress(storageKey);
    const fresh = createInitialDrillState(eligibleVerbs);
    setDrillState(fresh);
    saveDrillProgress(fresh, storageKey);
    setQuestionSeq(s => s + 1);
    setSlots(EMPTY_SLOTS);
    setCheckResult(null);
    setPhase('input');
    setShowResetConfirm(false);
  };

  const handleChangeScope = (nextScope: SortScope) => {
    if (nextScope === scope) return;
    stopAudio();
    localStorage.setItem('irregular_verbs_sort_scope', nextScope);
    const nextEligible = filterVerbsByScope(verbs, nextScope);
    const nextKey = getStorageKeyForScope(nextScope);
    lastScopeKeyRef.current = `${nextScope}:${nextEligible.length}`;
    setScope(nextScope);
    const loaded = loadDrillProgress(nextEligible, nextKey);
    setDrillState(loaded);
    saveDrillProgress(loaded, nextKey);
    setQuestionSeq(s => s + 1);
    setSlots(EMPTY_SLOTS);
    setCheckResult(null);
    setPhase('input');
  };

  // Xác định vùng thả (V1/V2/V3 hoặc khay từ) theo tọa độ con trỏ / ngón tay
  const hitTestDropTarget = useCallback((clientX: number, clientY: number): VerbFormKey | 'tray' | null => {
    const slop = 10;
    for (const form of ALL_FORMS) {
      const el = slotRefs.current[form];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (
        clientX >= rect.left - slop &&
        clientX <= rect.right + slop &&
        clientY >= rect.top - slop &&
        clientY <= rect.bottom + slop
      ) {
        return form;
      }
    }
    if (trayRef.current) {
      const rect = trayRef.current.getBoundingClientRect();
      if (
        clientX >= rect.left - slop &&
        clientX <= rect.right + slop &&
        clientY >= rect.top - slop &&
        clientY <= rect.bottom + slop
      ) {
        return 'tray';
      }
    }
    return null;
  }, []);

  // Bắt đầu kéo thả hoặc chạm vào 1 thẻ từ (hoạt động mượt trên cả chuột máy tính lẫn cảm ứng iOS/Android)
  const handleTilePointerDown = (
    e: React.PointerEvent<HTMLElement>,
    tile: SortTileItem,
    source: 'tray' | VerbFormKey
  ) => {
    if (phase !== 'input' || e.button !== 0) return;
    e.preventDefault();
    setDragState({
      tile,
      source,
      startX: e.clientX,
      startY: e.clientY,
      currentX: e.clientX,
      currentY: e.clientY,
      isDragging: false,
      hoverTarget: null
    });
  };

  useEffect(() => {
    if (!dragState) return;

    const handlePointerMove = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY);
      const draggingNow = dragState.isDragging || dist >= 6;
      const target = draggingNow ? hitTestDropTarget(e.clientX, e.clientY) : null;

      setDragState(prev =>
        prev
          ? {
              ...prev,
              currentX: e.clientX,
              currentY: e.clientY,
              isDragging: draggingNow,
              hoverTarget: target
            }
          : null
      );
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY);
      const wasDragging = dragState.isDragging || dist >= 6;

      if (wasDragging) {
        const dropTarget = hitTestDropTarget(e.clientX, e.clientY);
        if (dropTarget && dropTarget !== 'tray') {
          setSlots(prev => {
            const next = { ...prev };
            const existingInTarget = prev[dropTarget];
            if (dragState.source === dropTarget) return prev;

            if (dragState.source === 'tray') {
              next[dropTarget] = dragState.tile.id;
            } else {
              // Đổi chỗ trực tiếp giữa 2 ô thì
              next[dropTarget] = dragState.tile.id;
              next[dragState.source] = existingInTarget;
            }
            return next;
          });
        } else if (dragState.source !== 'tray') {
          // Kéo từ ô thả ra ngoài hoặc về khay -> trả thẻ về khay
          returnSlotToTray(dragState.source);
        }
      } else {
        // Chạm / Click nhanh: từ khay -> điền vào ô trống đầu tiên; từ ô -> trả lại khay
        if (dragState.source === 'tray') {
          placeFromTrayToFirstEmpty(dragState.tile.id);
        } else {
          returnSlotToTray(dragState.source);
        }
      }

      setDragState(null);
    };

    const handlePointerCancel = () => {
      setDragState(null);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerCancel);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerCancel);
    };
  }, [dragState, hitTestDropTarget, placeFromTrayToFirstEmpty, returnSlotToTray]);

  // Hỗ trợ phím tắt nhanh trên máy tính: 1/2/3 đặt thẻ, Backspace hoàn tác, Enter kiểm tra/câu tiếp, Space đọc cả 3 từ
  useEffect(() => {
    if (showResetConfirm) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.isComposing) return;
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;

      if (phase === 'input') {
        if (e.key === '1' || e.key === '2' || e.key === '3') {
          const idx = Number(e.key) - 1;
          const tile = tiles[idx];
          if (tile && !placedTileIds.has(tile.id)) {
            e.preventDefault();
            placeFromTrayToFirstEmpty(tile.id);
          }
        } else if (e.key === 'Backspace') {
          const filled = [...ALL_FORMS].reverse().find(f => Boolean(slots[f]));
          if (filled) {
            e.preventDefault();
            returnSlotToTray(filled);
          }
        } else if (e.key === 'Enter') {
          e.preventDefault();
          handleCheck();
        }
      } else if (phase === 'checked') {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleNext();
        } else if (e.code === 'Space' || e.key === ' ') {
          if (currentVerb) {
            e.preventDefault();
            speakFull(currentVerb, 'all');
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    phase,
    showResetConfirm,
    tiles,
    placedTileIds,
    slots,
    placeFromTrayToFirstEmpty,
    returnSlotToTray,
    handleCheck,
    handleNext,
    currentVerb,
    speakFull
  ]);

  const weakEntries = useMemo(() => {
    return Object.values(drillState.weakMap)
      .map(entry => ({
        entry,
        verb: verbMap.get(entry.stt)
      }))
      .filter((item): item is { entry: typeof item.entry; verb: IrregularVerbItem } => Boolean(item.verb))
      .sort((a, b) => b.entry.wrongCount - a.entry.wrongCount || a.entry.dueAtTurn - b.entry.dueAtTurn);
  }, [drillState.weakMap, verbMap]);

  if (eligibleVerbs.length === 0 || !currentCard || !currentVerb) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
        Đang tải dữ liệu động từ bất quy tắc...
      </div>
    );
  }

  const accuracy =
    drillState.stats.totalAnswered > 0
      ? Math.round((drillState.stats.totalCorrect / drillState.stats.totalAnswered) * 100)
      : 0;
  const roundPercent = Math.min(
    100,
    Math.round((drillState.seenInRound.length / eligibleVerbs.length) * 100)
  );
  const diffAllCount = filterVerbsByScope(verbs, 'diff-all').length;
  const sortableCount = filterVerbsByScope(verbs, 'sortable').length;

  return (
    <div className="verb-drill-container">
      {/* Thanh thống kê & tiến độ */}
      <div className="card verb-drill-stats-card">
        <div className="verb-drill-stats-top">
          <div className="verb-drill-stat-pills">
            <span className="verb-drill-stat-pill">
              Vòng <strong>{drillState.round}</strong>: <strong>{drillState.seenInRound.length}</strong>/{eligibleVerbs.length} từ
            </span>
            <span className="verb-drill-stat-pill">
              Đúng: <strong style={{ color: 'var(--correct-color)' }}>{drillState.stats.totalCorrect}</strong>/{drillState.stats.totalAnswered}
              {drillState.stats.totalAnswered > 0 && ` (${accuracy}%)`}
            </span>
            <span className="verb-drill-stat-pill">
              <Flame size={14} color="#f59e0b" />
              Chuỗi: <strong>{drillState.stats.currentStreak}</strong>
              {drillState.stats.bestStreak > 0 && (
                <span className="verb-drill-best-streak-sub" style={{ color: 'var(--text-secondary)' }}>
                  {' '}(tốt nhất {drillState.stats.bestStreak})
                </span>
              )}
            </span>
          </div>

          <div className="verb-drill-stats-actions">
            <button
              type="button"
              className={`btn ${showWeakPanel ? 'btn-primary' : 'btn-neutral'} verb-drill-compact-btn`}
              onClick={() => setShowWeakPanel(prev => !prev)}
            >
              <AlertTriangle size={14} color={showWeakPanel ? '#fff' : '#f59e0b'} />
              <span>Từ yếu ({weakEntries.length})</span>
              {showWeakPanel ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>

            <button
              type="button"
              className="btn btn-neutral verb-drill-compact-btn"
              onClick={() => setShowResetConfirm(true)}
              title="Đặt lại toàn bộ tiến độ kéo thả"
            >
              <RotateCcw size={14} />
              <span>Đặt lại</span>
            </button>
          </div>
        </div>

        <div className="verb-drill-progress-track" aria-label={`Tiến độ vòng ${drillState.round}: ${roundPercent}%`}>
          <div className="verb-drill-progress-fill" style={{ width: `${roundPercent}%` }} />
        </div>
      </div>

      {/* Bảng danh sách từ yếu */}
      {showWeakPanel && (
        <div className="card verb-drill-weak-panel">
          <div className="verb-drill-weak-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600 }}>
              <AlertTriangle size={16} color="#f59e0b" />
              <span>Danh sách từ yếu ({weakEntries.length})</span>
            </div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Lặp lại sau 3–5 câu · Đúng {WEAK_MASTERY_STREAK} lần liên tiếp sẽ thuộc
            </span>
          </div>

          {weakEntries.length === 0 ? (
            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', padding: '0.5rem 0' }}>
              Chưa có từ yếu nào. Các câu xếp sai sẽ tự động xuất hiện ở đây để bạn ôn lại!
            </div>
          ) : (
            <div className="verb-drill-weak-grid">
              {weakEntries.map(({ entry, verb }) => (
                <div key={verb.stt} className="verb-drill-weak-item">
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--text-primary)' }}>
                      {verb.v1} – {verb.v2} – {verb.v3}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {verb.meaning} · Sai {entry.wrongCount} lần
                    </div>
                  </div>
                  <span
                    className={`verb-drill-streak-badge ${entry.consecutiveCorrect > 0 ? 'progress' : ''}`}
                    title={`Đã đúng liên tiếp ${entry.consecutiveCorrect}/${WEAK_MASTERY_STREAK} lần`}
                  >
                    {entry.consecutiveCorrect}/{WEAK_MASTERY_STREAK}
                  </span>
                  <button
                    type="button"
                    className="btn btn-neutral verb-drill-mini-audio"
                    onPointerEnter={() => preloadGoogleVoice(verb.term)}
                    onTouchStart={() => preloadGoogleVoice(verb.term)}
                    onClick={() => speakFull(verb, `weak-${verb.stt}`)}
                    title={`Nghe ${verb.term}`}
                    style={{
                      color: activeSpeaking === `weak-${verb.stt}` ? 'var(--primary-color)' : 'var(--text-secondary)'
                    }}
                  >
                    <Volume2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Thẻ bài tập kéo thả chính */}
      <div className="card verb-drill-main-card">
        <div className="verb-drill-card-meta">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
            <span className="verb-drill-source-badge normal">
              Câu #{drillState.turnCount + (phase === 'input' ? 1 : 0)} · Từ #{currentVerb.stt}
            </span>

            {/* Chọn phạm vi từ: 91 từ có khác nhau hoặc 45 từ 3 dạng khác hẳn */}
            <div className="verb-sort-scope-pills" role="group" aria-label="Bộ lọc từ luyện kéo thả">
              <button
                type="button"
                className={`verb-drill-speed-pill ${scope === 'sortable' ? 'active' : ''}`}
                onClick={() => handleChangeScope('sortable')}
                title="Tất cả các từ có ít nhất 2 dạng khác nhau"
              >
                Tất cả ({sortableCount})
              </button>
              <button
                type="button"
                className={`verb-drill-speed-pill ${scope === 'diff-all' ? 'active' : ''}`}
                onClick={() => handleChangeScope('diff-all')}
                title="Chỉ các động từ có 3 dạng V1, V2, V3 hoàn toàn khác nhau"
              >
                3 dạng khác ({diffAllCount})
              </button>
            </div>
          </div>

          <div className="verb-drill-speed-group" title="Tốc độ đọc phát âm">
            <Volume2 size={14} color="var(--text-secondary)" />
            {[0.75, 1.0, 1.25].map(rate => (
              <button
                key={rate}
                type="button"
                className={`verb-drill-speed-pill ${speechRate === rate ? 'active' : ''}`}
                onClick={() => onChangeSpeechRate(rate)}
              >
                {rate}x
              </button>
            ))}
          </div>
        </div>

        {/* Nghĩa tiếng Việt gợi ý */}
        <div className="verb-drill-prompt-box">
          <div className="verb-drill-prompt-label">Nghĩa tiếng Việt</div>
          <div className="verb-drill-meaning">{currentVerb.meaning}</div>
          <div className="verb-drill-prompt-sub">
            Kéo thả hoặc chạm vào 3 từ bên dưới để xếp vào đúng cột thì
          </div>
        </div>

        {/* Khay 3 thẻ từ đã xáo trộn */}
        <div
          ref={trayRef}
          className={`verb-sort-tray ${dragState?.isDragging && dragState.hoverTarget === 'tray' ? 'is-drop-hover' : ''}`}
          aria-label="Khay từ cần sắp xếp"
        >
          {tiles.map((tile, idx) => {
            const isPlaced = placedTileIds.has(tile.id);
            const isBeingDragged = dragState?.isDragging && dragState.tile.id === tile.id && dragState.source === 'tray';

            if (isPlaced) {
              return <div key={tile.id} className="verb-sort-tray-placeholder" aria-hidden="true" />;
            }

            return (
              <div
                key={tile.id}
                role="button"
                tabIndex={phase === 'input' ? 0 : -1}
                className={`verb-sort-tile ${isBeingDragged ? 'is-dragging-origin' : ''} ${phase === 'checked' ? 'is-locked' : ''}`}
                onPointerDown={e => handleTilePointerDown(e, tile, 'tray')}
                onKeyDown={e => {
                  if (phase === 'input' && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    placeFromTrayToFirstEmpty(tile.id);
                  }
                }}
              >
                <GripVertical size={15} className="verb-sort-grip" />
                <span className="verb-sort-tile-text">{tile.text}</span>
                <span className="verb-sort-tile-num">{idx + 1}</span>
              </div>
            );
          })}
        </div>

        {/* 3 cột thả tương ứng V1 (Hiện tại) - V2 (Quá khứ) - V3 (Hoàn thành) */}
        <div className="verb-sort-slots-grid">
          {ALL_FORMS.map(form => {
            const meta = TENSE_SLOT_META[form];
            const placedId = slots[form];
            const placedTile = placedId ? tileById.get(placedId) || null : null;
            const isHovered = dragState?.isDragging && dragState.hoverTarget === form;
            const isDraggingThisSlot = dragState?.isDragging && dragState.source === form;
            const isChecked = phase === 'checked' && checkResult !== null;
            const isCorrect = isChecked ? checkResult.formCorrect[form] : null;

            const stateClass =
              isCorrect === true
                ? 'is-correct'
                : isCorrect === false
                  ? 'is-wrong'
                  : isHovered
                    ? 'is-drop-hover'
                    : placedTile
                      ? 'is-filled'
                      : '';

            return (
              <div
                key={form}
                ref={el => {
                  slotRefs.current[form] = el;
                }}
                className={`verb-sort-dropzone ${stateClass}`}
              >
                <div className="verb-sort-dropzone-head">
                  <div className="verb-sort-dropzone-title-wrap">
                    <span className="verb-sort-form-badge" style={{ color: meta.color }}>
                      {meta.short} · {meta.title}
                    </span>
                    <span className="verb-sort-form-sub">{meta.subtitle}</span>
                  </div>

                  {isChecked && (
                    <span className={`verb-drill-slot-status ${isCorrect ? 'correct' : 'wrong'}`}>
                      {isCorrect ? (
                        <>
                          <Check size={13} strokeWidth={3} /> Đúng
                        </>
                      ) : (
                        <>
                          <X size={13} strokeWidth={3} /> Sai
                        </>
                      )}
                    </span>
                  )}
                </div>

                <div className="verb-sort-dropzone-body">
                  {placedTile ? (
                    <div
                      role="button"
                      tabIndex={phase === 'input' ? 0 : -1}
                      className={`verb-sort-tile placed ${isDraggingThisSlot ? 'is-dragging-origin' : ''} ${phase === 'checked' ? 'is-locked' : ''} ${isCorrect === true ? 'is-correct' : isCorrect === false ? 'is-wrong' : ''}`}
                      onPointerDown={e => handleTilePointerDown(e, placedTile, form)}
                      onKeyDown={e => {
                        if (phase === 'input' && (e.key === 'Enter' || e.key === ' ' || e.key === 'Backspace')) {
                          e.preventDefault();
                          returnSlotToTray(form);
                        }
                      }}
                    >
                      {phase === 'input' && <GripVertical size={14} className="verb-sort-grip" />}
                      <span className="verb-sort-tile-text">{placedTile.text}</span>
                    </div>
                  ) : (
                    <div className="verb-sort-empty-hint">Thả từ vào đây</div>
                  )}
                </div>

                {isChecked && !isCorrect && (
                  <div className="verb-drill-inline-correction">
                    Đáp án: <strong>{currentVerb[form]}</strong>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Hàng nút hành động */}
        <div className="verb-drill-actions-row">
          {phase === 'input' ? (
            <>
              <div className="verb-sort-input-actions">
                <button
                  type="button"
                  className="btn btn-primary verb-drill-submit-btn"
                  onClick={handleCheck}
                >
                  <Check size={17} />
                  <span>{allSlotsFilled ? 'Kiểm tra' : 'Kiểm tra / Xem đáp án'}</span>
                  <kbd className="verb-drill-kbd">
                    <CornerDownLeft size={11} /> Enter
                  </kbd>
                </button>

                {anySlotFilled && (
                  <button
                    type="button"
                    className="btn btn-neutral verb-sort-clear-btn"
                    onClick={() => setSlots(EMPTY_SLOTS)}
                    title="Đưa tất cả thẻ về khay"
                  >
                    <Undo2 size={15} />
                    <span>Xếp lại</span>
                  </button>
                )}
              </div>

              <span className="verb-drill-key-hint">
                Phím <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> chọn nhanh · <kbd>Enter</kbd> kiểm tra
              </span>
            </>
          ) : (
            <div className="verb-drill-checked-actions">
              <button
                type="button"
                className={`btn ${activeSpeaking === 'all' ? 'btn-primary' : 'btn-outline'} verb-drill-action-audio-btn`}
                onPointerEnter={() => preloadGoogleVoice(currentVerb.term)}
                onTouchStart={() => preloadGoogleVoice(currentVerb.term)}
                onClick={() => speakFull(currentVerb, 'all')}
                title="Nghe phát âm cả 3 dạng V1 – V2 – V3 (Phím Space)"
              >
                <Volume2 size={17} />
                <span>Đọc cả 3 từ</span>
                <kbd className="verb-drill-kbd-outline">Space</kbd>
              </button>

              <button
                type="button"
                className="btn btn-primary verb-drill-submit-btn"
                onClick={handleNext}
              >
                <span>Câu tiếp theo</span>
                <ArrowRight size={17} />
                <kbd className="verb-drill-kbd">
                  <CornerDownLeft size={11} /> Enter
                </kbd>
              </button>
            </div>
          )}
        </div>

        {/* Đáp án đầy đủ V1 - V2 - V3 kèm phiên âm & ghi chú */}
        {phase === 'checked' && (
          <div className="verb-drill-answer-panel">
            <div className="verb-drill-answer-header">
              <span style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                Đáp án đầy đủ: V1 – V2 – V3 &amp; Phiên âm
              </span>
            </div>

            <div className="verb-drill-answer-triple">
              {ALL_FORMS.map(form => {
                const meta = TENSE_SLOT_META[form];
                const ipa =
                  form === 'v1'
                    ? currentVerb.ipa1
                    : form === 'v2'
                      ? currentVerb.ipa2
                      : currentVerb.ipa3;

                return (
                  <button
                    key={form}
                    type="button"
                    className={`verb-drill-answer-cell ${activeSpeaking === form ? 'speaking' : ''}`}
                    onPointerEnter={() => preloadGoogleVoice(currentVerb[form], form)}
                    onTouchStart={() => preloadGoogleVoice(currentVerb[form], form)}
                    onClick={() => speakSingleForm(currentVerb, form)}
                    title={`Bấm để nghe ${meta.short} (${currentVerb[form]})`}
                  >
                    <div className="verb-drill-answer-cell-top">
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: meta.color }}>
                        {meta.short} · {meta.title}
                      </span>
                      <Volume2 size={13} color={activeSpeaking === form ? meta.color : 'var(--text-secondary)'} />
                    </div>
                    <div className="verb-drill-answer-word" style={{ color: meta.color }}>
                      {currentVerb[form]}
                    </div>
                    {ipa && <div className="verb-drill-answer-ipa">{ipa}</div>}
                  </button>
                );
              })}
            </div>

            {currentVerb.pronunciationNote && (
              <div className="verb-drill-note-box">
                <Lightbulb size={15} style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>{currentVerb.pronunciationNote}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Thẻ bay theo con trỏ / ngón tay khi đang kéo */}
      {dragState?.isDragging && (
        <div
          className="verb-sort-drag-ghost"
          style={{
            left: dragState.currentX,
            top: dragState.currentY
          }}
        >
          <GripVertical size={15} className="verb-sort-grip" />
          <span>{dragState.tile.text}</span>
        </div>
      )}

      {/* Modal xác nhận đặt lại tiến độ */}
      {showResetConfirm && (
        <div className="modal-overlay" onClick={() => setShowResetConfirm(false)}>
          <div className="modal-content" style={{ maxWidth: '420px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <RotateCcw size={18} color="var(--primary-color)" />
                <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Đặt lại tiến độ kéo thả</h3>
              </div>
              <button className="modal-close-btn" onClick={() => setShowResetConfirm(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.55 }}>
                Toàn bộ tiến độ vòng hiện tại, chuỗi đúng và danh sách từ yếu của chế độ kéo thả sẽ được đặt lại từ đầu.
              </p>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-neutral" onClick={() => setShowResetConfirm(false)}>
                Hủy
              </button>
              <button type="button" className="btn btn-primary" onClick={handleResetProgress} autoFocus>
                Đồng ý đặt lại
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
