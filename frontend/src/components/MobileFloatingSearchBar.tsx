import React, { useEffect, useRef } from 'react';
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
}

export const MobileFloatingSearchBar: React.FC<MobileFloatingSearchBarProps> = ({
  value,
  onChange,
  onClear,
  onEmptyClear,
  placeholder = 'Tìm câu hỏi…',
  ariaLabel = 'Tìm kiếm câu hỏi và đáp án',
  inputRef: externalInputRef,
  counterText,
  canStep = false,
  onPrev,
  onNext,
  active = true,
  className = '',
}) => {
  const internalInputRef = useRef<HTMLInputElement | null>(null);
  const inputRef = externalInputRef || internalInputRef;
  const dockRef = useRef<HTMLDivElement | null>(null);
  const wasFocusedRef = useRef(false);

  // Điều khiển vị trí bám phía trên bàn phím ảo hoàn toàn bằng DOM + GPU transform
  // (không gọi setState để tránh re-render gây giật khựng khi cuộn hoặc bật/tắt bàn phím)
  useEffect(() => {
    const dock = dockRef.current;
    const rootStyle = document.documentElement.style;
    const bodyClass = document.body.classList;

    const resetDock = () => {
      if (dock) {
        dock.classList.remove('keyboard-open', 'mfs-animating');
        dock.style.transform = '';
      }
      rootStyle.setProperty('--mfs-kb-offset', '0px');
      bodyClass.remove('mfs-kb-open');
    };

    if (!active || typeof window === 'undefined') {
      resetDock();
      return;
    }

    const vv = window.visualViewport;
    if (!vv || !dock) return;

    let rafId = 0;
    let animTimer: number | null = null;
    let lastKbOpen = false;
    let lastOffset = 0;
    let pendingAnimate = false;

    const applyViewport = () => {
      rafId = 0;
      const layoutHeight = window.innerHeight;
      const keyboardHeight = Math.max(0, layoutHeight - vv.height);
      const kbOpen = vv.scale <= 1.05 && keyboardHeight > 100;
      const offsetBottom = kbOpen
        ? Math.max(0, Math.round(layoutHeight - (vv.height + vv.offsetTop)))
        : 0;

      // Khi trạng thái bàn phím đóng/mở đổi trên iOS: bật chuyển động lò xo mượt mà;
      // còn khi chỉ điều chỉnh nhẹ theo cuộn visualViewport: cập nhật tức thì không bị trễ
      const stateChanged = kbOpen !== lastKbOpen;
      if (stateChanged || pendingAnimate) {
        dock.classList.add('mfs-animating');
        if (animTimer !== null) window.clearTimeout(animTimer);
        animTimer = window.setTimeout(() => {
          dock.classList.remove('mfs-animating');
          animTimer = null;
        }, 320);
      }
      pendingAnimate = false;

      if (stateChanged) {
        dock.classList.toggle('keyboard-open', kbOpen);
        bodyClass.toggle('mfs-kb-open', kbOpen);
        if (kbOpen && window.innerWidth <= 1023 && window.scrollY > 0) {
          window.scrollTo(0, 0);
        }
        lastKbOpen = kbOpen;
      }

      if (offsetBottom !== lastOffset || stateChanged) {
        dock.style.transform = offsetBottom > 0
          ? `translate3d(0, -${offsetBottom}px, 0)`
          : 'translate3d(0, 0, 0)';
        rootStyle.setProperty('--mfs-kb-offset', `${offsetBottom}px`);
        lastOffset = offsetBottom;
      }
    };

    const scheduleUpdate = (shouldAnimate: boolean) => {
      if (shouldAnimate) pendingAnimate = true;
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyViewport);
      }
    };

    const onResize = () => scheduleUpdate(true);
    const onScroll = () => scheduleUpdate(false);

    scheduleUpdate(false);
    vv.addEventListener('resize', onResize);
    vv.addEventListener('scroll', onScroll);
    window.addEventListener('resize', onResize);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (animTimer !== null) window.clearTimeout(animTimer);
      vv.removeEventListener('resize', onResize);
      vv.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      resetDock();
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

  return (
    <div
      ref={dockRef}
      className={`mfs-dock ${className}`.trim()}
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
