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
  CornerDownLeft
} from 'lucide-react';
import { playGoogleVoice, preloadGoogleVoice, preloadGoogleVoices, stopAudio } from '../utils/tts';
import {
  ALL_FORMS,
  WEAK_MASTERY_STREAK,
  advanceToNextCard,
  clearDrillProgress,
  createInitialDrillState,
  getMissingForms,
  isFormAnswerCorrect,
  loadDrillProgress,
  recordDrillAnswer,
  saveDrillProgress,
  type DrillProgressState,
  type GradeOutcome,
  type IrregularVerbItem,
  type VerbFormKey
} from '../utils/irregularVerbDrill';

interface IrregularVerbsDrillProps {
  verbs: IrregularVerbItem[];
  speechRate: number;
  onChangeSpeechRate: (rate: number) => void;
}

interface CheckResult {
  allCorrect: boolean;
  formCorrect: Partial<Record<VerbFormKey, boolean>>;
  outcome: GradeOutcome;
}

const FORM_META: Record<
  VerbFormKey,
  { short: string; label: string; placeholder: string; color: string }
> = {
  v1: {
    short: 'V1',
    label: 'Nguyên mẫu',
    placeholder: 'Nhập V1...',
    color: 'var(--primary-color)'
  },
  v2: {
    short: 'V2',
    label: 'Quá khứ đơn',
    placeholder: 'Nhập V2...',
    color: '#0ea5e9'
  },
  v3: {
    short: 'V3',
    label: 'Quá khứ PT',
    placeholder: 'Nhập V3...',
    color: '#10b981'
  }
};

export default function IrregularVerbsDrill({
  verbs,
  speechRate,
  onChangeSpeechRate
}: IrregularVerbsDrillProps) {
  const [drillState, setDrillState] = useState<DrillProgressState>(() =>
    loadDrillProgress(verbs)
  );
  const [inputs, setInputs] = useState<Record<VerbFormKey, string>>({
    v1: '',
    v2: '',
    v3: ''
  });
  const [phase, setPhase] = useState<'input' | 'checked'>('input');
  const [checkResult, setCheckResult] = useState<CheckResult | null>(null);
  const [showWeakPanel, setShowWeakPanel] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [activeSpeaking, setActiveSpeaking] = useState<string | null>(null);

  const firstInputRef = useRef<HTMLInputElement>(null);
  const secondInputRef = useRef<HTMLInputElement>(null);
  const initializedRef = useRef(verbs.length > 0);

  // Khi dữ liệu verbs mới load xong (nếu component mount trước khi fetch kết thúc)
  useEffect(() => {
    if (verbs.length > 0 && !initializedRef.current) {
      initializedRef.current = true;
      const loaded = loadDrillProgress(verbs);
      setDrillState(loaded);
      saveDrillProgress(loaded);
    }
  }, [verbs]);

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  const verbMap = useMemo(() => {
    const map = new Map<number, IrregularVerbItem>();
    for (const v of verbs) {
      map.set(v.stt, v);
    }
    return map;
  }, [verbs]);

  const currentCard = drillState.currentCard;
  const currentVerb = currentCard ? verbMap.get(currentCard.stt) || null : null;

  const missingForms = useMemo<[VerbFormKey, VerbFormKey]>(() => {
    return currentCard ? getMissingForms(currentCard.shownForm) : ['v2', 'v3'];
  }, [currentCard]);

  // Tự động focus vào ô nhập đầu tiên mỗi khi sang câu mới hoặc khi bấm phím tắt Command/Ctrl + .
  useEffect(() => {
    if (phase === 'input' && currentVerb && !showResetConfirm) {
      const raf = window.requestAnimationFrame(() => {
        firstInputRef.current?.focus();
      });
      return () => window.cancelAnimationFrame(raf);
    }
  }, [phase, currentCard?.stt, currentCard?.shownForm, currentVerb, showResetConfirm]);

  useEffect(() => {
    const handleFocusDrill = () => {
      window.setTimeout(() => {
        firstInputRef.current?.focus();
      }, 30);
    };
    window.addEventListener('focus-irregular-drill', handleFocusDrill);
    return () => window.removeEventListener('focus-irregular-drill', handleFocusDrill);
  }, []);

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

  const handleCheck = useCallback(() => {
    if (phase !== 'input' || !currentCard || !currentVerb) return;

    const [firstForm, secondForm] = getMissingForms(currentCard.shownForm);
    const firstOk = isFormAnswerCorrect(inputs[firstForm], currentVerb[firstForm]);
    const secondOk = isFormAnswerCorrect(inputs[secondForm], currentVerb[secondForm]);
    const allCorrect = firstOk && secondOk;

    const outcome = recordDrillAnswer(drillState, currentVerb.stt, allCorrect);
    setDrillState(outcome.nextState);
    saveDrillProgress(outcome.nextState);

    setCheckResult({
      allCorrect,
      formCorrect: {
        [firstForm]: firstOk,
        [secondForm]: secondOk
      },
      outcome
    });
    setPhase('checked');
    // Ẩn bàn phím ảo trên điện thoại sau khi kiểm tra để lộ ngay đáp án & nút Đọc cả 3 từ
    firstInputRef.current?.blur();
    secondInputRef.current?.blur();
  }, [phase, currentCard, currentVerb, inputs, drillState]);

  const handleNext = useCallback(() => {
    if (phase !== 'checked') return;
    stopAudio();
    const next = advanceToNextCard(drillState, verbs);
    setDrillState(next);
    saveDrillProgress(next);
    setInputs({ v1: '', v2: '', v3: '' });
    setCheckResult(null);
    setPhase('input');
  }, [phase, drillState, verbs]);

  // Nhấn Enter để sang câu tiếp theo, Space để đọc cả 3 từ ngay sau khi kiểm tra
  useEffect(() => {
    if (phase !== 'checked' || showResetConfirm) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.isComposing) return;
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;

      if (e.key === 'Enter') {
        e.preventDefault();
        handleNext();
      } else if (e.code === 'Space' || e.key === ' ') {
        if (currentVerb) {
          e.preventDefault();
          speakFull(currentVerb, 'all');
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, showResetConfirm, handleNext, currentVerb, speakFull]);

  const handleResetProgress = () => {
    stopAudio();
    clearDrillProgress();
    const fresh = createInitialDrillState(verbs);
    setDrillState(fresh);
    saveDrillProgress(fresh);
    setInputs({ v1: '', v2: '', v3: '' });
    setCheckResult(null);
    setPhase('input');
    setShowResetConfirm(false);
  };

  const weakEntries = useMemo(() => {
    return Object.values(drillState.weakMap)
      .map(entry => ({
        entry,
        verb: verbMap.get(entry.stt)
      }))
      .filter((item): item is { entry: typeof item.entry; verb: IrregularVerbItem } => Boolean(item.verb))
      .sort((a, b) => b.entry.wrongCount - a.entry.wrongCount || a.entry.dueAtTurn - b.entry.dueAtTurn);
  }, [drillState.weakMap, verbMap]);

  if (verbs.length === 0 || !currentCard || !currentVerb) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
        Đang tải dữ liệu 100 động từ bất quy tắc...
      </div>
    );
  }

  const accuracy =
    drillState.stats.totalAnswered > 0
      ? Math.round((drillState.stats.totalCorrect / drillState.stats.totalAnswered) * 100)
      : 0;
  const roundPercent = Math.min(
    100,
    Math.round((drillState.seenInRound.length / verbs.length) * 100)
  );

  return (
    <div className="verb-drill-container">
      {/* Thanh thống kê & tiến độ vòng 100 từ */}
      <div className="card verb-drill-stats-card">
        <div className="verb-drill-stats-top">
          <div className="verb-drill-stat-pills">
            <span className="verb-drill-stat-pill">
              Vòng <strong>{drillState.round}</strong>: <strong>{drillState.seenInRound.length}</strong>/{verbs.length} từ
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
              title="Đặt lại toàn bộ tiến độ luyện tập"
            >
              <RotateCcw size={14} />
              <span>Đặt lại</span>
            </button>
          </div>
        </div>

        {/* Thanh tiến độ vòng hiện tại */}
        <div className="verb-drill-progress-track" aria-label={`Tiến độ vòng ${drillState.round}: ${roundPercent}%`}>
          <div className="verb-drill-progress-fill" style={{ width: `${roundPercent}%` }} />
        </div>
      </div>

      {/* Bảng danh sách từ yếu (mở rộng khi bấm) */}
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
              Chưa có từ yếu nào. Các câu làm sai sẽ tự động xuất hiện ở đây để bạn ôn lại!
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

      {/* Thẻ câu hỏi chính */}
      <div className="card verb-drill-main-card">
        {/* Header nhỏ của thẻ: trạng thái câu + tốc độ đọc */}
        <div className="verb-drill-card-meta">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span className="verb-drill-source-badge normal">
              Câu #{drillState.turnCount + (phase === 'input' ? 1 : 0)} · Từ #{currentVerb.stt}
            </span>
          </div>

          <div className="verb-drill-speed-group" title="Tốc độ đọc phát âm">
            <Volume2 size={14} color="var(--text-secondary)" />
            {[0.75, 1.0, 1.25].map(rate => (
              <button
                key={rate}
                type="button"
                tabIndex={-1}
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
          <div className="verb-drill-prompt-label">Nghĩa tiếng Việt (gợi ý)</div>
          <div className="verb-drill-meaning">{currentVerb.meaning}</div>
          <div className="verb-drill-prompt-sub">
            Đã cho dạng <strong style={{ color: FORM_META[currentCard.shownForm].color }}>{FORM_META[currentCard.shownForm].short}</strong> — Hãy nhập 2 dạng còn lại
          </div>
        </div>

        {/* Form 3 cột: V1 - V2 - V3 (1 ô đã cho, 2 ô nhập) */}
        <form
          onSubmit={e => {
            e.preventDefault();
            if (phase === 'input') {
              handleCheck();
            } else {
              handleNext();
            }
          }}
        >
          <div className="verb-drill-forms-grid">
            {ALL_FORMS.map(form => {
              const meta = FORM_META[form];
              const isGiven = form === currentCard.shownForm;

              if (isGiven) {
                return (
                  <div key={form} className={`verb-drill-slot given slot-${form}`}>
                    <div className="verb-drill-slot-header">
                      <span className="verb-drill-form-tag" style={{ color: meta.color }}>
                        {meta.short} · {meta.label}
                      </span>
                      <span className="verb-drill-given-pill">Đã cho</span>
                    </div>

                    <div className="verb-drill-given-value-row">
                      <span className="verb-drill-given-word">{currentVerb[form]}</span>
                      <button
                        type="button"
                        tabIndex={-1}
                        className="btn btn-neutral verb-drill-mini-audio"
                        onPointerEnter={() => preloadGoogleVoice(currentVerb[form], form)}
                        onTouchStart={() => preloadGoogleVoice(currentVerb[form], form)}
                        onClick={() => speakSingleForm(currentVerb, form)}
                        title={`Nghe phát âm ${meta.short}: ${currentVerb[form]}`}
                        style={{
                          color: activeSpeaking === form ? meta.color : 'var(--text-secondary)'
                        }}
                      >
                        <Volume2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              }

              const isFirstInput = form === missingForms[0];
              const inputRef = isFirstInput ? firstInputRef : secondInputRef;
              const otherInputRef = isFirstInput ? secondInputRef : firstInputRef;
              const allowSpaceInValue =
                form === 'v3' && currentVerb.v3.includes(' ') && inputs[form].trim().length > 0;
              const isChecked = phase === 'checked' && checkResult !== null;
              const isCorrect = isChecked ? Boolean(checkResult.formCorrect[form]) : null;

              const slotStateClass =
                isCorrect === true
                  ? 'is-correct'
                  : isCorrect === false
                    ? 'is-wrong'
                    : '';

              return (
                <div key={form} className={`verb-drill-slot input-slot ${slotStateClass}`}>
                  <div className="verb-drill-slot-header">
                    <label
                      htmlFor={`drill-input-${form}`}
                      className="verb-drill-form-tag"
                      style={{ color: meta.color }}
                    >
                      {meta.short} · {meta.label}
                    </label>
                    {isChecked && (
                      <span
                        className={`verb-drill-slot-status ${isCorrect ? 'correct' : 'wrong'}`}
                      >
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

                  <input
                    id={`drill-input-${form}`}
                    ref={inputRef}
                    type="text"
                    inputMode="text"
                    enterKeyHint="go"
                    className={`input verb-drill-input ${slotStateClass}`}
                    value={inputs[form]}
                    readOnly={isChecked}
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    placeholder={meta.placeholder}
                    onKeyDown={e => {
                      if (phase !== 'input' || e.nativeEvent.isComposing) return;
                      if ((e.key === ' ' || e.code === 'Space') && !allowSpaceInValue) {
                        e.preventDefault();
                        otherInputRef.current?.focus();
                      }
                    }}
                    onChange={e => {
                      const val = e.target.value;
                      if (phase === 'input' && !allowSpaceInValue && /\s$/.test(val) && val.length > inputs[form].length) {
                        setInputs(prev => ({ ...prev, [form]: val.trimEnd() }));
                        otherInputRef.current?.focus();
                        return;
                      }
                      setInputs(prev => ({ ...prev, [form]: val }));
                    }}
                  />

                  {isChecked && !isCorrect && (
                    <div className="verb-drill-inline-correction">
                      Đáp án: <strong>{currentVerb[form]}</strong>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Khu vực nút hành động & phím tắt */}
          <div className="verb-drill-actions-row">
            {phase === 'input' ? (
              <>
                <button type="submit" className="btn btn-primary verb-drill-submit-btn">
                  <Check size={17} />
                  <span>Kiểm tra</span>
                  <kbd className="verb-drill-kbd">
                    <CornerDownLeft size={11} /> Enter
                  </kbd>
                </button>
                <span className="verb-drill-key-hint">
                  <kbd>Space</kbd> chuyển ô · <kbd>Enter</kbd> kiểm tra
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
        </form>

        {/* Đáp án đầy đủ V1 - V2 - V3 kèm phiên âm IPA & ghi chú phát âm (chỉ hiện sau khi Kiểm tra) */}
        {phase === 'checked' && (
          <div className="verb-drill-answer-panel">
            <div className="verb-drill-answer-header">
              <span style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                Đáp án đầy đủ: V1 – V2 – V3 &amp; Phiên âm
              </span>
            </div>

            <div className="verb-drill-answer-triple">
              {ALL_FORMS.map(form => {
                const meta = FORM_META[form];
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
                        {meta.short}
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

      {/* Modal xác nhận đặt lại tiến độ */}
      {showResetConfirm && (
        <div className="modal-overlay" onClick={() => setShowResetConfirm(false)}>
          <div className="modal-content" style={{ maxWidth: '420px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <RotateCcw size={18} color="var(--primary-color)" />
                <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Đặt lại tiến độ luyện tập</h3>
              </div>
              <button className="modal-close-btn" onClick={() => setShowResetConfirm(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.55 }}>
                Toàn bộ tiến độ vòng hiện tại, chuỗi đúng và danh sách từ yếu sẽ được đưa về ban đầu và xáo lại 100 động từ mới.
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
