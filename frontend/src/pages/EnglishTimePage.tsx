import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  BookOpen,
  Clock,
  Volume2,
  Turtle,
  Shuffle,
  RotateCcw,
  Lightbulb,
  Target,
  CalendarClock,
  Compass,
  ArrowRight,
  ArrowLeft,
  CircleDot,
} from 'lucide-react';
import { playGoogleVoice, preloadGoogleVoice, stopAudio } from '../utils/tts';
import {
  getEnglishTimeInfo,
  normalizeHour12,
  TIME_EXAMPLES,
} from '../utils/englishTime';
import './EnglishTimePage.css';

const DEFAULT_HOUR = 7;
const DEFAULT_MINUTE = 50;

const HOURS = Array.from({ length: 12 }, (_, i) => i + 1);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);
const SLIDER_MARKS = [0, 15, 30, 45, 59];

const polarToCartesian = (cx: number, cy: number, r: number, angleDeg: number) => {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
};

const describeArc = (
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number,
) => {
  const start = polarToCartesian(cx, cy, r, startDeg);
  const end = polarToCartesian(cx, cy, r, endDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
};

const describeSector = (
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number,
) => {
  const start = polarToCartesian(cx, cy, r, startDeg);
  const end = polarToCartesian(cx, cy, r, endDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)} Z`;
};

export default function EnglishTimePage() {
  const [hour, setHour] = useState<number>(DEFAULT_HOUR);
  const [minute, setMinute] = useState<number>(DEFAULT_MINUTE);
  const [speakingMode, setSpeakingMode] = useState<'normal' | 'slow' | null>(null);
  const [isDraggingClock, setIsDraggingClock] = useState<boolean>(false);

  const clockSvgRef = useRef<SVGSVGElement | null>(null);
  const lastDragMinuteRef = useRef<number>(DEFAULT_MINUTE);

  const timeInfo = useMemo(() => getEnglishTimeInfo(hour, minute), [hour, minute]);

  // Tải trước giọng đọc mỗi khi giờ thay đổi để bấm loa là phát tức thì
  useEffect(() => {
    preloadGoogleVoice(timeInfo.english);
  }, [timeInfo.english]);

  // Dừng âm thanh khi rời trang
  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  const handleSpeak = useCallback(
    (mode: 'normal' | 'slow') => {
      const rate = mode === 'slow' ? 0.65 : 1.0;
      setSpeakingMode(mode);
      playGoogleVoice(
        timeInfo.english,
        rate,
        () => setSpeakingMode(mode),
        () => setSpeakingMode(null),
      );
    },
    [timeInfo.english],
  );

  const handleRandomTime = useCallback(() => {
    // Kết hợp ngẫu nhiên cả các mốc tròn 5 phút (70%) và phút bất kỳ (30%) để ôn đa dạng
    let nextH = hour;
    let nextM = minute;
    for (let attempt = 0; attempt < 6; attempt++) {
      nextH = Math.floor(Math.random() * 12) + 1;
      if (Math.random() < 0.7) {
        nextM = Math.floor(Math.random() * 12) * 5;
      } else {
        nextM = Math.floor(Math.random() * 60);
      }
      if (nextH !== hour || nextM !== minute) break;
    }
    setHour(nextH);
    setMinute(nextM);
  }, [hour, minute]);

  const handleReset = useCallback(() => {
    setHour(DEFAULT_HOUR);
    setMinute(DEFAULT_MINUTE);
  }, []);

  const handleCurrentTime = useCallback(() => {
    const now = new Date();
    setHour(normalizeHour12(now.getHours()));
    setMinute(now.getMinutes());
  }, []);

  // Kéo/chạm trực tiếp trên mặt đồng hồ để chỉnh kim phút
  const updateMinuteFromPointer = useCallback(
    (clientX: number, clientY: number, allowRollover: boolean) => {
      const svg = clockSvgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = clientX - cx;
      const dy = clientY - cy;

      if (Math.hypot(dx, dy) < 10) return;

      const angleDeg = ((Math.atan2(dy, dx) * 180) / Math.PI + 90 + 360) % 360;
      const nextMin = Math.round(angleDeg / 6) % 60;

      if (allowRollover) {
        const prevMin = lastDragMinuteRef.current;
        if (prevMin >= 45 && nextMin <= 15) {
          setHour(prev => (prev === 12 ? 1 : prev + 1));
        } else if (prevMin <= 15 && nextMin >= 45) {
          setHour(prev => (prev === 1 ? 12 : prev - 1));
        }
      }

      lastDragMinuteRef.current = nextMin;
      setMinute(nextMin);
    },
    [],
  );

  const handleClockPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    lastDragMinuteRef.current = minute;
    setIsDraggingClock(true);
    updateMinuteFromPointer(e.clientX, e.clientY, false);
  };

  const handleClockPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDraggingClock) return;
    updateMinuteFromPointer(e.clientX, e.clientY, true);
  };

  const handleClockPointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (isDraggingClock) {
      setIsDraggingClock(false);
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  const hourAngle = ((hour % 12) + minute / 60) * 30;
  const minuteAngle = minute * 6;
  const sliderPercent = (minute / 59) * 100;

  // Trạng thái hiển thị liên tục trên Sơ đồ mặt đồng hồ theo mọi phút (0–59)
  const isPastRange = minute >= 1 && minute <= 29;
  const isToRange = minute >= 31 && minute <= 59;
  const diagTone = timeInfo.rule; // 'oclock' | 'past' | 'half' | 'to'
  const diagStatusLabel =
    minute === 0
      ? "O'clock · 00'"
      : minute === 15
        ? "Quarter past · 15'"
        : minute === 30
          ? "Half past · 30'"
          : minute === 45
            ? "Quarter to · 45'"
            : isPastRange
              ? `Past · ${minute}'`
              : `To · ${minute}' (kém ${60 - minute}')`;

  const diagPointerPos = polarToCartesian(90, 90, 68, minuteAngle);
  const diagHandEnd = polarToCartesian(90, 90, 52, minuteAngle);
  const diagSweepSector =
    isPastRange
      ? describeSector(90, 90, 68, 0, minuteAngle)
      : minute === 30
        ? describeSector(90, 90, 68, 0, 180)
        : isToRange
          ? describeSector(90, 90, 68, 180, minuteAngle)
          : null;
  const diagSweepArc =
    isPastRange
      ? describeArc(90, 90, 68, 0, minuteAngle)
      : minute === 30
        ? describeArc(90, 90, 68, 0, 180)
        : isToRange
          ? describeArc(90, 90, 68, 180, minuteAngle)
          : null;

  return (
    <div className="et-page">
      <div className="et-layout">
        {/* ================= CỘT TRÁI: QUY TẮC + SƠ ĐỒ ================= */}
        <aside className="et-left-col">
          {/* Card Quy tắc chính */}
          <section className="et-card et-rules-card" aria-label="Quy tắc chính">
            <h2 className="et-section-heading">
              <BookOpen size={20} className="et-heading-icon" />
              <span>Quy tắc chính</span>
            </h2>

            <div className="et-rules-list">
              <button
                type="button"
                className={`et-rule-box tone-past ${timeInfo.rule === 'past' ? 'is-active' : ''}`}
                onClick={() => {
                  setHour(7);
                  setMinute(20);
                }}
              >
                <div className="et-rule-header">
                  <span className="et-rule-icon">
                    <ArrowRight size={14} />
                  </span>
                  <span className="et-rule-name">Past</span>
                  <span className="et-rule-range">(bên phải: 1 – 29 phút)</span>
                </div>
                <p className="et-rule-formula">
                  → Đọc: số phút + <strong>past</strong> + giờ hiện tại
                </p>
                <p className="et-rule-example">Ví dụ: 7:20 = Twenty past seven.</p>
              </button>

              <button
                type="button"
                className={`et-rule-box tone-to ${timeInfo.rule === 'to' ? 'is-active' : ''}`}
                onClick={() => {
                  setHour(7);
                  setMinute(50);
                }}
              >
                <div className="et-rule-header">
                  <span className="et-rule-icon">
                    <ArrowLeft size={14} />
                  </span>
                  <span className="et-rule-name">To</span>
                  <span className="et-rule-range">(bên trái: 31 – 59 phút)</span>
                </div>
                <p className="et-rule-formula">
                  → Đọc: <strong>(60 – số phút)</strong> + <strong>to</strong> +{' '}
                  <strong>giờ tiếp theo</strong>
                </p>
                <p className="et-rule-example">Ví dụ: 7:50 = Ten to eight.</p>
              </button>

              <button
                type="button"
                className={`et-rule-box tone-half ${timeInfo.rule === 'half' ? 'is-active' : ''}`}
                onClick={() => {
                  setHour(7);
                  setMinute(30);
                }}
              >
                <div className="et-rule-header">
                  <span className="et-rule-icon">
                    <CircleDot size={14} />
                  </span>
                  <span className="et-rule-name">Half past</span>
                  <span className="et-rule-range">(đúng 30 phút)</span>
                </div>
                <p className="et-rule-formula">
                  → Đọc: <strong>Half past</strong> + giờ hiện tại
                </p>
                <p className="et-rule-example">Ví dụ: 7:30 = Half past seven.</p>
              </button>

              <button
                type="button"
                className={`et-rule-box tone-oclock ${timeInfo.rule === 'oclock' ? 'is-active' : ''}`}
                onClick={() => {
                  setHour(7);
                  setMinute(0);
                }}
              >
                <div className="et-rule-header">
                  <span className="et-rule-icon">
                    <Clock size={14} />
                  </span>
                  <span className="et-rule-name">O&apos;clock</span>
                  <span className="et-rule-range">(đúng 0 phút)</span>
                </div>
                <p className="et-rule-formula">
                  → Đọc: <strong>giờ + o&apos;clock</strong>
                </p>
                <p className="et-rule-example">Ví dụ: 7:00 = Seven o&apos;clock.</p>
              </button>
            </div>
          </section>

          {/* Card Sơ đồ mặt đồng hồ */}
          <section className="et-card et-diagram-card" aria-label="Sơ đồ mặt đồng hồ">
            <div className="et-diagram-header">
              <h2 className="et-section-heading et-diagram-heading">
                <Compass size={20} className="et-heading-icon" />
                <span>Sơ đồ mặt đồng hồ</span>
              </h2>
              <span className={`et-diag-live-badge tone-${diagTone}`}>
                {diagStatusLabel}
              </span>
            </div>

            <div className="et-diagram-wrap">
              {/* Top pill: O'CLOCK */}
              <button
                type="button"
                className={`et-diag-pill pill-top ${minute === 0 ? 'is-active' : ''}`}
                onClick={() => setMinute(0)}
                title="Đặt 0 phút (O'clock)"
              >
                <span className="et-diag-pill-title">O&apos;CLOCK</span>
                <span className="et-diag-pill-sub">(Giờ đúng)</span>
              </button>

              <div className="et-diag-middle">
                {/* Left pill: A QUARTER TO */}
                <button
                  type="button"
                  className={`et-diag-pill pill-left ${minute === 45 ? 'is-active' : ''}`}
                  onClick={() => setMinute(45)}
                  title="Đặt 45 phút (A quarter to)"
                >
                  <span className="et-diag-pill-title">
                    A QUARTER
                    <br />
                    TO
                  </span>
                  <span className="et-diag-pill-sub">(45 phút)</span>
                </button>

                {/* Center mini clock SVG */}
                <div className="et-diag-clock-box">
                  <svg
                    viewBox="0 0 180 180"
                    className="et-diag-svg"
                    role="img"
                    aria-label={`Sơ đồ mặt đồng hồ đang ở ${diagStatusLabel}`}
                  >
                    <defs>
                      <clipPath id="et-mini-clock-clip">
                        <circle cx="90" cy="90" r="68" />
                      </clipPath>
                    </defs>

                    {/* Nửa trái (To) & nửa phải (Past) */}
                    <g clipPath="url(#et-mini-clock-clip)">
                      <rect
                        x="22"
                        y="22"
                        width="68"
                        height="136"
                        className={`et-svg-half-to et-clickable-zone ${isToRange ? 'is-zone-active' : isPastRange || minute === 30 ? 'is-zone-dim' : ''}`}
                        onClick={() => {
                          if (minute <= 30 || minute === 0) setMinute(50);
                        }}
                      />
                      <rect
                        x="90"
                        y="22"
                        width="68"
                        height="136"
                        className={`et-svg-half-past et-clickable-zone ${isPastRange ? 'is-zone-active' : isToRange ? 'is-zone-dim' : ''}`}
                        onClick={() => {
                          if (minute === 0 || minute >= 30) setMinute(20);
                        }}
                      />

                      {/* Vùng quét trực quan theo đúng số phút hiện tại */}
                      {diagSweepSector && (
                        <path
                          d={diagSweepSector}
                          className={`et-svg-sweep-sector tone-${diagTone}`}
                        />
                      )}

                      <line
                        x1="90"
                        y1="22"
                        x2="90"
                        y2="158"
                        className="et-svg-divider"
                        strokeDasharray="3 3"
                      />
                    </g>

                    {/* Viền tròn đồng hồ */}
                    <circle cx="90" cy="90" r="68" className="et-svg-mini-rim" />

                    {/* Cung viền sáng thể hiện tiến trình phút đang kéo */}
                    {diagSweepArc && (
                      <path
                        d={diagSweepArc}
                        className={`et-svg-sweep-arc tone-${diagTone}`}
                      />
                    )}

                    {/* 12 vạch giờ */}
                    {HOURS.map(h => {
                      const rad = ((h * 30 - 90) * Math.PI) / 180;
                      const x1 = 90 + Math.cos(rad) * 61;
                      const y1 = 90 + Math.sin(rad) * 61;
                      const x2 = 90 + Math.cos(rad) * 67;
                      const y2 = 90 + Math.sin(rad) * 67;
                      return (
                        <line
                          key={h}
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          className="et-svg-mini-tick"
                        />
                      );
                    })}

                    {/* Kim chỉ phút trực tiếp trên sơ đồ */}
                    <line
                      x1="90"
                      y1="90"
                      x2={diagHandEnd.x}
                      y2={diagHandEnd.y}
                      className={`et-svg-diag-hand tone-${diagTone}`}
                    />
                    <circle cx="90" cy="90" r="3.4" className={`et-svg-diag-pivot tone-${diagTone}`} />
                    <circle
                      cx={diagPointerPos.x}
                      cy={diagPointerPos.y}
                      r="4.5"
                      className={`et-svg-diag-dot tone-${diagTone}`}
                    />

                    {/* Các số 12, 3, 6, 9 */}
                    <text x="90" y="39" className="et-svg-mini-num">
                      12
                    </text>
                    <text x="144" y="90" className="et-svg-mini-num">
                      3
                    </text>
                    <text x="90" y="141" className="et-svg-mini-num">
                      6
                    </text>
                    <text x="36" y="90" className="et-svg-mini-num">
                      9
                    </text>

                    {/* Nhãn TO / PAST bên trong */}
                    <text
                      x="66"
                      y="85"
                      className={`et-svg-zone-title zone-to ${isToRange ? 'is-zone-active' : isPastRange || minute === 30 ? 'is-zone-dim' : ''}`}
                      onClick={() => {
                        if (minute <= 30 || minute === 0) setMinute(50);
                      }}
                    >
                      TO
                    </text>
                    <text
                      x="66"
                      y="100"
                      className={`et-svg-zone-sub zone-to ${isToRange ? 'is-zone-active' : isPastRange || minute === 30 ? 'is-zone-dim' : ''}`}
                      onClick={() => {
                        if (minute <= 30 || minute === 0) setMinute(50);
                      }}
                    >
                      (Giờ kém)
                    </text>

                    <text
                      x="114"
                      y="85"
                      className={`et-svg-zone-title zone-past ${isPastRange ? 'is-zone-active' : isToRange ? 'is-zone-dim' : ''}`}
                      onClick={() => {
                        if (minute === 0 || minute >= 30) setMinute(20);
                      }}
                    >
                      PAST
                    </text>
                    <text
                      x="114"
                      y="100"
                      className={`et-svg-zone-sub zone-past ${isPastRange ? 'is-zone-active' : isToRange ? 'is-zone-dim' : ''}`}
                      onClick={() => {
                        if (minute === 0 || minute >= 30) setMinute(20);
                      }}
                    >
                      (Giờ hơn)
                    </text>

                    {/* 4 mũi tên nối từ 4 nhãn vào mốc 12, 3, 6, 9 */}
                    {/* Top arrow (blue) */}
                    <line x1="90" y1="0" x2="90" y2="20" stroke="#2563eb" strokeWidth="2" />
                    <polygon points="90,25 85.5,17 94.5,17" fill="#2563eb" />
                    {/* Right arrow (green) */}
                    <line x1="180" y1="90" x2="160" y2="90" stroke="#16a34a" strokeWidth="2" />
                    <polygon points="155,90 163,85.5 163,94.5" fill="#16a34a" />
                    {/* Bottom arrow (purple) */}
                    <line x1="90" y1="180" x2="90" y2="160" stroke="#9333ea" strokeWidth="2" />
                    <polygon points="90,155 85.5,163 94.5,163" fill="#9333ea" />
                    {/* Left arrow (orange) */}
                    <line x1="0" y1="90" x2="20" y2="90" stroke="#ea580c" strokeWidth="2" />
                    <polygon points="25,90 17,85.5 17,94.5" fill="#ea580c" />
                  </svg>
                </div>

                {/* Right pill: A QUARTER PAST */}
                <button
                  type="button"
                  className={`et-diag-pill pill-right ${minute === 15 ? 'is-active' : ''}`}
                  onClick={() => setMinute(15)}
                  title="Đặt 15 phút (A quarter past)"
                >
                  <span className="et-diag-pill-title">
                    A QUARTER
                    <br />
                    PAST
                  </span>
                  <span className="et-diag-pill-sub">(15 phút)</span>
                </button>
              </div>

              {/* Bottom pill: HALF PAST */}
              <button
                type="button"
                className={`et-diag-pill pill-bottom ${minute === 30 ? 'is-active' : ''}`}
                onClick={() => setMinute(30)}
                title="Đặt 30 phút (Half past)"
              >
                <span className="et-diag-pill-title">HALF PAST</span>
                <span className="et-diag-pill-sub">(Giờ rưỡi)</span>
              </button>
            </div>
          </section>
        </aside>

        {/* ================= CỘT PHẢI: ĐỒNG HỒ TƯƠNG TÁC + ĐIỀU KHIỂN + VÍ DỤ ================= */}
        <section className="et-card et-main-card" aria-label="Đồng hồ tương tác">
          {/* Phần trên: Đồng hồ kim + Bảng đọc giờ & giải thích */}
          <div className="et-stage">
            <div className="et-clock-col">
              <svg
                ref={clockSvgRef}
                viewBox="0 0 280 280"
                className={`et-analog-clock ${isDraggingClock ? 'is-dragging' : ''}`}
                onPointerDown={handleClockPointerDown}
                onPointerMove={handleClockPointerMove}
                onPointerUp={handleClockPointerUp}
                onPointerCancel={handleClockPointerUp}
                role="slider"
                aria-label="Đồng hồ kim tương tác — chạm hoặc kéo để chỉnh phút"
                aria-valuemin={0}
                aria-valuemax={59}
                aria-valuenow={minute}
                aria-valuetext={`${timeInfo.digital} — ${timeInfo.english}`}
              >
                <defs>
                  <clipPath id="et-main-clock-clip">
                    <circle cx="140" cy="140" r="126" />
                  </clipPath>
                </defs>

                {/* Nền 2 nửa mặt đồng hồ */}
                <g clipPath="url(#et-main-clock-clip)">
                  <rect x="14" y="14" width="126" height="252" className="et-svg-half-to" />
                  <rect x="140" y="14" width="126" height="252" className="et-svg-half-past" />
                </g>

                {/* 60 vạch phút */}
                {MINUTES.map(m => {
                  const isMajor = m % 5 === 0;
                  const rad = ((m * 6 - 90) * Math.PI) / 180;
                  const innerR = isMajor ? 114 : 118.5;
                  const outerR = 123.5;
                  return (
                    <line
                      key={m}
                      x1={140 + Math.cos(rad) * innerR}
                      y1={140 + Math.sin(rad) * innerR}
                      x2={140 + Math.cos(rad) * outerR}
                      y2={140 + Math.sin(rad) * outerR}
                      className={isMajor ? 'et-svg-tick-major' : 'et-svg-tick-minor'}
                    />
                  );
                })}

                {/* Các số 1 – 12 */}
                {HOURS.map(h => {
                  const rad = ((h * 30 - 90) * Math.PI) / 180;
                  const x = 140 + Math.cos(rad) * 95;
                  const y = 140 + Math.sin(rad) * 95;
                  return (
                    <text key={h} x={x} y={y} className="et-svg-hour-num">
                      {h}
                    </text>
                  );
                })}

                {/* Viền ngoài đồng hồ */}
                <circle cx="140" cy="140" r="126" className="et-svg-main-rim" />

                {/* Kim giờ */}
                <line
                  x1="140"
                  y1="140"
                  x2="140"
                  y2="78"
                  className="et-svg-hour-hand"
                  transform={`rotate(${hourAngle} 140 140)`}
                />

                {/* Kim phút */}
                <line
                  x1="140"
                  y1="140"
                  x2="140"
                  y2="34"
                  className="et-svg-minute-hand"
                  transform={`rotate(${minuteAngle} 140 140)`}
                />

                {/* Chấm tâm kim */}
                <circle cx="140" cy="140" r="7.5" className="et-svg-center-dot" />
              </svg>
            </div>

            <div className="et-info-col">
              {/* Đồng hồ số */}
              <div className="et-digital-pill">{timeInfo.digital}</div>

              {/* Thanh đọc giờ tiếng Anh + nút loa */}
              <div
                className={`et-english-banner ${speakingMode ? 'is-speaking' : ''}`}
                onClick={() => handleSpeak('normal')}
                onPointerEnter={() => preloadGoogleVoice(timeInfo.english)}
                role="button"
                tabIndex={0}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSpeak('normal');
                  }
                }}
                title="Bấm để nghe phát âm tiếng Anh"
              >
                <span className="et-english-phrase">{timeInfo.english}</span>
                <span className="et-english-speaker" aria-hidden="true">
                  <Volume2 size={22} />
                </span>
              </div>

              {/* Giờ tiếng Việt */}
              <div className="et-vietnamese-row">
                <CalendarClock size={18} className="et-vn-icon" />
                <span>{timeInfo.vietnamese}</span>
              </div>

              {/* Hộp giải thích */}
              <div className="et-explain-box">
                <div className="et-explain-title">
                  <Lightbulb size={18} className="et-explain-icon" />
                  <span>Giải thích:</span>
                </div>
                <ul className="et-explain-list">
                  {timeInfo.bullets.map((segments, idx) => (
                    <li key={idx}>
                      {segments.map((seg, sIdx) =>
                        seg.bold ? (
                          <strong key={sIdx}>{seg.text}</strong>
                        ) : (
                          <React.Fragment key={sIdx}>{seg.text}</React.Fragment>
                        ),
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Điều khiển: Chọn Giờ / Phút + Thanh kéo phút + 5 nút hành động */}
          <div className="et-controls">
            <div className="et-select-row">
              <label className="et-select-field">
                <span className="et-select-label">Giờ:</span>
                <select
                  className="et-select"
                  value={hour}
                  onChange={e => setHour(Number(e.target.value))}
                  aria-label="Chọn giờ"
                >
                  {HOURS.map(h => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </label>

              <label className="et-select-field">
                <span className="et-select-label">Phút:</span>
                <select
                  className="et-select"
                  value={minute}
                  onChange={e => setMinute(Number(e.target.value))}
                  aria-label="Chọn phút"
                >
                  {MINUTES.map(m => (
                    <option key={m} value={m}>
                      {String(m).padStart(2, '0')}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="et-slider-block">
              <input
                type="range"
                min={0}
                max={59}
                step={1}
                value={minute}
                onChange={e => setMinute(Number(e.target.value))}
                className="et-slider"
                aria-label="Kéo chọn số phút từ 0 đến 59"
                style={{ '--et-slider-pct': `${sliderPercent}%` } as React.CSSProperties}
              />
              <div className="et-slider-marks">
                {SLIDER_MARKS.map(mark => (
                  <button
                    key={mark}
                    type="button"
                    className={`et-slider-mark ${minute === mark ? 'is-current' : ''}`}
                    style={{ left: `${(mark / 59) * 100}%` }}
                    onClick={() => setMinute(mark)}
                  >
                    {mark}
                  </button>
                ))}
              </div>
            </div>

            <div className="et-actions-row">
              <button
                type="button"
                className={`et-action-btn et-action-primary ${speakingMode === 'normal' ? 'is-playing' : ''}`}
                onClick={() => handleSpeak('normal')}
                onPointerEnter={() => preloadGoogleVoice(timeInfo.english)}
              >
                <Volume2 size={17} />
                <span>Nghe phát âm</span>
              </button>

              <button
                type="button"
                className={`et-action-btn ${speakingMode === 'slow' ? 'is-playing' : ''}`}
                onClick={() => handleSpeak('slow')}
                onPointerEnter={() => preloadGoogleVoice(timeInfo.english)}
              >
                <Turtle size={17} />
                <span>Nghe chậm</span>
              </button>

              <button type="button" className="et-action-btn" onClick={handleRandomTime}>
                <Shuffle size={16} />
                <span>Giờ ngẫu nhiên</span>
              </button>

              <button type="button" className="et-action-btn" onClick={handleReset}>
                <RotateCcw size={16} />
                <span>Đặt lại</span>
              </button>

              <button type="button" className="et-action-btn" onClick={handleCurrentTime}>
                <Clock size={16} />
                <span>Giờ hiện tại</span>
              </button>
            </div>
          </div>

          {/* Phần dưới: Một số ví dụ */}
          <div className="et-examples-panel">
            <h2 className="et-section-heading et-examples-heading">
              <Target size={19} className="et-heading-icon" />
              <span>Một số ví dụ</span>
            </h2>

            <div className="et-examples-grid">
              {TIME_EXAMPLES.map(ex => {
                const isSelected = hour === ex.hour && minute === ex.minute;
                return (
                  <button
                    key={ex.digital}
                    type="button"
                    className={`et-example-card tone-${ex.tone} ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => {
                      setHour(ex.hour);
                      setMinute(ex.minute);
                    }}
                    onPointerEnter={() => preloadGoogleVoice(ex.english)}
                  >
                    <span className="et-example-digital">{ex.digital}</span>
                    <span className="et-example-text">{ex.english}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
