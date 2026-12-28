import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';
import { useIsMobile } from '../utils/useIsMobile';
import { MobileSheet } from './MobileSheet';

export interface LiquidSelectOption<T extends string | number = string> {
  value: T;
  label: string;
  description?: string;
}

interface LiquidSelectProps<T extends string | number = string> {
  id?: string;
  label?: string;
  ariaLabel?: string;
  value: T;
  options: LiquidSelectOption<T>[];
  onChange: (value: T) => void;
  size?: 'md' | 'sm' | 'xs';
  className?: string;
  buttonClassName?: string;
  align?: 'left' | 'right';
  placeholder?: string;
}

interface MenuCoords {
  top?: number;
  bottom?: number;
  left: number;
  minWidth: number;
  maxWidth: number;
  maxHeight: number;
  openUpward: boolean;
}

/**
 * Custom accessible Liquid Glass dropdown replacing unstyled native <select> elements.
 * Renders its listbox in a body portal with viewport-clamped fixed positioning and
 * high-clarity pearl-glass surface so text NEVER overlaps or gets clipped by parent cards.
 */
export function LiquidSelect<T extends string | number = string>({
  id,
  label,
  ariaLabel,
  value,
  options,
  onChange,
  size = 'md',
  className = '',
  buttonClassName = '',
  align = 'left',
  placeholder = 'Seleccionar...',
}: LiquidSelectProps<T>) {
  const generatedId = useId();
  const controlId = id ?? `liquid-select-${generatedId}`;
  const listboxId = `${controlId}-listbox`;
  const labelId = `${controlId}-label`;

  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const isMobile = useIsMobile();
  const menuRef = useRef<HTMLUListElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState<MenuCoords | null>(null);
  const [activeIndex, setActiveIndex] = useState<number>(() =>
    Math.max(
      0,
      options.findIndex((o) => o.value === value),
    ),
  );

  const selectedOption = options.find((o) => o.value === value);

  const computeCoords = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger || typeof window === 'undefined') return;

    const rect = trigger.getBoundingClientRect();
    const viewportW = window.innerWidth;
    const viewportH = window.innerHeight;
    const margin = 12;
    const gap = 6;

    const estimatedItemH = options.some((o) => o.description) ? 54 : 38;
    const estimatedMenuH = Math.min(260, options.length * estimatedItemH + 14);
    const spaceBelow = viewportH - rect.bottom - margin;
    const spaceAbove = rect.top - margin;
    const openUpward = spaceBelow < estimatedMenuH && spaceAbove > spaceBelow;

    const availableHeight = Math.max(
      140,
      Math.min(264, (openUpward ? spaceAbove : spaceBelow) - gap),
    );

    const maxWidth = Math.min(340, viewportW - margin * 2);
    const minWidth = Math.min(Math.max(rect.width, 168), maxWidth);

    // Compute desired left edge based on alignment, then clamp cleanly into viewport
    const desiredWidth = Math.max(minWidth, Math.min(maxWidth, rect.width));
    let left = align === 'right' ? rect.right - desiredWidth : rect.left;
    if (left + minWidth > viewportW - margin) {
      left = viewportW - margin - minWidth;
    }
    if (left < margin) {
      left = margin;
    }

    setCoords({
      top: openUpward ? undefined : rect.bottom + gap,
      bottom: openUpward ? viewportH - rect.top + gap : undefined,
      left,
      minWidth,
      maxWidth: Math.min(maxWidth, viewportW - margin - left),
      maxHeight: availableHeight,
      openUpward,
    });
  }, [align, options]);

  useLayoutEffect(() => {
    if (!isOpen) return;
    computeCoords();

    const handleReposition = () => computeCoords();
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);
    return () => {
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [isOpen, computeCoords]);

  useEffect(() => {
    if (!isOpen || isMobile) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      if (
        wrapperRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      setIsOpen(false);
    };

    const handleKeyEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyEscape, true);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyEscape, true);
    };
  }, [isOpen, isMobile]);

  function openMenu() {
    const idx = options.findIndex((o) => o.value === value);
    setActiveIndex(idx >= 0 ? idx : 0);
    computeCoords();
    setIsOpen(true);
  }

  function handleSelect(optionValue: T) {
    onChange(optionValue);
    setIsOpen(false);
    triggerRef.current?.focus();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!isOpen) {
        openMenu();
      } else {
        setActiveIndex((prev) => (prev + 1) % options.length);
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!isOpen) {
        openMenu();
      } else {
        setActiveIndex((prev) => (prev - 1 + options.length) % options.length);
      }
    } else if (event.key === 'Home' && isOpen) {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === 'End' && isOpen) {
      event.preventDefault();
      setActiveIndex(options.length - 1);
    } else if ((event.key === 'Enter' || event.key === ' ') && isOpen) {
      event.preventDefault();
      const chosen = options[activeIndex];
      if (chosen) handleSelect(chosen.value);
    } else if (event.key === 'Tab' && isOpen) {
      setIsOpen(false);
    }
  }

  const sizeClasses =
    size === 'xs'
      ? 'h-11 sm:h-8 px-2.5 text-sm sm:text-xs rounded-lg gap-1.5'
      : size === 'sm'
        ? 'h-11 sm:h-9 px-2.5 text-sm sm:text-sm rounded-lg gap-1.5'
        : 'h-11 px-3.5 text-sm rounded-xl gap-2';

  const itemPadding = isMobile
    ? 'px-4 py-3.5 text-base'
    : size === 'xs'
      ? 'px-2.5 py-1.5 text-xs'
      : size === 'sm'
        ? 'px-3 py-2 text-xs sm:text-sm'
        : 'px-3.5 py-2.5 text-sm';

  const items = (
    <>
            {options.map((opt, idx) => {
              const isSelected = opt.value === value;
              const isActive = idx === activeIndex;
              return (
                <li key={String(opt.value)} role="presentation">
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => handleSelect(opt.value)}
                    className={`w-full text-left flex items-center justify-between gap-3 rounded-xl transition-colors duration-150 cursor-pointer ${itemPadding} ${
                      isSelected
                        ? 'bg-[#E6F4F1] text-[#00594E] font-semibold'
                        : isActive
                          ? 'bg-[#F2F8F7] text-[#0D2625]'
                          : 'text-[#0D2625] hover:bg-[#F2F8F7]'
                    }`}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block leading-snug break-words">{opt.label}</span>
                      {opt.description && (
                        <span className="block text-[11px] font-normal text-[#486361] mt-0.5 leading-snug break-words">
                          {opt.description}
                        </span>
                      )}
                    </span>
                    {isSelected && (
                      <Check
                        className="w-4 h-4 shrink-0 text-[#00695C] animate-check-pop"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                </li>
              );
            })}
    </>
  );

  const menuPortal = isMobile
    ? isOpen && (
        <MobileSheet title={label ?? ariaLabel ?? placeholder} onClose={() => setIsOpen(false)}>
          <ul id={listboxId} role="listbox" aria-label={label ?? ariaLabel} className="min-h-0 overflow-y-auto overscroll-contain p-3 pb-8">
            {items}
          </ul>
        </MobileSheet>
      )
    : isOpen && coords && typeof document !== 'undefined'
      ? createPortal(
          <ul
            ref={menuRef}
            id={listboxId}
            role="listbox"
            data-liquid-select-portal="true"
            aria-labelledby={label ? labelId : undefined}
            aria-label={!label ? ariaLabel : undefined}
            style={{
              position: 'fixed',
              top: coords.top !== undefined ? `${coords.top}px` : undefined,
              bottom: coords.bottom !== undefined ? `${coords.bottom}px` : undefined,
              left: `${coords.left}px`,
              minWidth: `${coords.minWidth}px`,
              maxWidth: `${coords.maxWidth}px`,
              maxHeight: `${coords.maxHeight}px`,
            }}
            className="liquid-glass-menu animate-popover-in z-[200] rounded-2xl p-1.5 overflow-y-auto overscroll-contain"
          >
            {items}
          </ul>,
          document.body,
        )
      : null;

  return (
    <div ref={wrapperRef} className={`relative min-w-0 ${className}`}>
      {label && (
        <label
          id={labelId}
          htmlFor={controlId}
          className={`block font-medium text-[#0D2625] ${
            size === 'xs'
              ? 'text-[10px] mb-0.5 text-[#486361]'
              : size === 'sm'
                ? 'text-xs mb-1 text-[#486361]'
                : 'text-sm mb-1.5'
          }`}
        >
          {label}
        </label>
      )}

      <button
        ref={triggerRef}
        id={controlId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-labelledby={label ? labelId : undefined}
        aria-label={!label ? ariaLabel : undefined}
        onClick={() => (isOpen ? setIsOpen(false) : openMenu())}
        onKeyDown={handleKeyDown}
        className={`w-full min-w-0 inline-flex items-center justify-between text-left bg-white/92 border text-[#0D2625] font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.98),0_4px_14px_-8px_rgba(0,77,67,0.16)] transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] ${sizeClasses} ${
          isOpen
            ? 'border-[#00695C] bg-white ring-2 ring-[#00695C]/18'
            : 'border-[#0D2625]/15 hover:border-[#00695C]/45 hover:bg-white'
        } ${buttonClassName}`}
      >
        <span className="truncate min-w-0 flex-1">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 text-[#00695C] transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {menuPortal}
    </div>
  );
}
