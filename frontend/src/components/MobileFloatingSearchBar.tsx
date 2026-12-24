import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Search, X } from 'lucide-react';

export interface MobileFloatingSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  /** Gọi khi bấm nút X lúc ô tìm kiếm đã trống (vd: đóng lớp phủ tìm kiếm) */
  onEmptyClear?: () => void;
  placeholder?: string;
  ariaLabel?: string;
  inputRef?: React.RefObject<HTMLInputElement | null>;
  /** Hiển thị bộ đếm kết quả ngắn gọn trong thanh tìm kiếm (vd: "1/12") */
  counterText?: string | null;
  /** Bật/tắt nút điều hướng lên/xuống giữa các câu kết quả */
  canStep?: boolean;
  onPrev?: () => void;
  onNext?: () => void;
  /** Chỉ theo dõi visualViewport khi thanh tìm kiếm đang hiển thị */
  active?: boolean;
  className?: string;
  onKeyboardOpenChange?: (open: boolean) => void;
}

export const MobileFloatingSearchBar: React.FC<MobileFloatingSearchBarProps> = ({
  value,
  onChange,
  onClear,
  onEmptyClear,
  placeholder = 'Tìm câu hỏi, đáp án…',
  ariaLabel = 'Tìm kiếm câu hỏi và đáp án',
  inputRef: externalInputRef,
  counterText,
  canStep = false,
  onPrev,
  onNext,
  active = true,
  className = '',
  onKeyboardOpenChange,
}) => {
  const internalInputRef = useRef<HTMLInputElement | null>(null);
  const inputRef = externalInputRef || internalInputRef;
  const wasFocusedRef = useRef(false);

  const [viewportState, setViewportState] = useState<{
    keyboardOpen: boolean;
    offsetBottom: number;
  }>({ keyboardOpen: false, offsetBottom: 0 });

  const isKeyboardOpen = active && viewportState.keyboardOpen;
  const offsetBottom = active ? viewportState.offsetBottom : 0;

  useEffect(() => {
    onKeyboardOpenChange?.(isKeyboardOpen);
  }, [isKeyboardOpen, onKeyboardOpenChange]);

  useEffect(() => {
    if (!active || typeof window === 'undefined') return;

    const vv = window.visualViewport;
    if (!vv) return;

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const layoutHeight = window.innerHeight;
      const keyboardHeight = Math.max(0, layoutHeight - vv.height);
      const keyboardOpen = vv.scale <= 1.05 && keyboardHeight > 100;
      const nextOffset = keyboardOpen
        ? Math.max(0, Math.round(layoutHeight - (vv.height + vv.offsetTop)))
        : 0;

      setViewportState(prev =>
        prev.keyboardOpen === keyboardOpen && prev.offsetBottom === nextOffset
          ? prev
          : { keyboardOpen, offsetBottom: nextOffset },
      );
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    scheduleUpdate();
    vv.addEventListener('resize', scheduleUpdate);
    vv.addEventListener('scroll', scheduleUpdate);
    window.addEventListener('resize', scheduleUpdate);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      vv.removeEventListener('resize', scheduleUpdate);
      vv.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [active]);

  const hasValue = value.length > 0;

  const handleClearPointerDown = () => {
    wasFocusedRef.current = document.activeElement === inputRef.current;
  };

  const handleClearMouseDown = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (hasValue) {
      e.preventDefault();
    }
  };

  const handleClearClick = () => {
    if (hasValue) {
      onClear();
      if (wasFocusedRef.current) {
        inputRef.current?.focus();
      }
      return;
    }

    if (wasFocusedRef.current) {
      inputRef.current?.blur();
    }
    onEmptyClear?.();
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      inputRef.current?.blur();
    } else if (e.key === 'Escape') {
      if (hasValue) {
        e.preventDefault();
        onClear();
      } else {
        inputRef.current?.blur();
        onEmptyClear?.();
      }
    }
  };

  const dockStyle: React.CSSProperties | undefined = offsetBottom
    ? { transform: `translate3d(0, -${offsetBottom}px, 0)` }
    : undefined;

  return (
    <div
      className={`mfs-dock ${isKeyboardOpen ? 'keyboard-open' : ''} ${className}`.trim()}
      style={dockStyle}
    >
      <button
        type="button"
        className={`mfs-glass mfs-circle-btn ${hasValue ? 'has-value' : ''}`}
        onPointerDown={handleClearPointerDown}
        onMouseDown={handleClearMouseDown}
        onClick={handleClearClick}
        aria-label={hasValue ? 'Xóa toàn bộ nội dung tìm kiếm' : 'Đóng bàn phím tìm kiếm'}
        title={hasValue ? 'Xóa toàn bộ' : 'Đóng'}
      >
        <X size={20} strokeWidth={2.2} />
      </button>

      <label className="mfs-glass mfs-search-pill">
        <Search size={18} className="mfs-search-icon" aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          className="mfs-input"
          value={value}
          onChange={e => onChange(e.target.value)}
          onKeyDown={handleInputKeyDown}
          placeholder={placeholder}
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label={ariaLabel}
        />
        {counterText && (
          <span className="mfs-counter" aria-live="polite">
            {counterText}
          </span>
        )}
      </label>

      <div className="mfs-glass mfs-nav-pill" role="group" aria-label="Chuyển nhanh giữa các câu">
        <button
          type="button"
          className="mfs-nav-btn"
          disabled={!canStep}
          onMouseDown={e => e.preventDefault()}
          onClick={onPrev}
          aria-label="Câu khớp trước đó"
          title="Câu trước"
        >
          <ChevronUp size={20} strokeWidth={2.2} />
        </button>
        <button
          type="button"
          className="mfs-nav-btn"
          disabled={!canStep}
          onMouseDown={e => e.preventDefault()}
          onClick={onNext}
          aria-label="Câu khớp tiếp theo"
          title="Câu tiếp theo"
        >
          <ChevronDown size={20} strokeWidth={2.2} />
        </button>
      </div>
    </div>
  );
};

export default MobileFloatingSearchBar;
