import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  addDaysToIso,
  buildMonthCalendarDays,
  diffDaysIso,
  formatSpanishDate,
  getSpanishMonthNames,
  getTodayIso,
  parseIsoDate,
} from '../utils/searchAndDate';
import { useIsMobile } from '../utils/useIsMobile';
import { MobileSheet } from './MobileSheet';
import { LiquidSelect } from './LiquidSelect';

interface DateRangePickerFieldProps {
  id: string;
  label: string;
  mode: 'range' | 'single';
  startDate: string;
  endDate?: string;
  startLabel?: string;
  endLabel?: string;
  minDate?: string;
  onChange: (next: { startDate: string; endDate: string }) => void;
}

const MONTHS = getSpanishMonthNames();
const WEEKDAYS = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'];

export function DateRangePickerField({
  id,
  label,
  mode,
  startDate,
  endDate = '',
  startLabel = 'Salida',
  endLabel = 'Regreso',
  minDate,
  onChange,
}: DateRangePickerFieldProps) {
  const isMobile = useIsMobile();
  const containerRef = useRef<HTMLDivElement>(null);
  const todayIso = useMemo(() => getTodayIso(), []);
  const effectiveMinDate = minDate ?? todayIso;
  const todayParsed = useMemo(() => parseIsoDate(todayIso)!, [todayIso]);

  const [isOpen, setIsOpen] = useState(false);
  const [viewYear, setViewYear] = useState(todayParsed.year);
  const [viewMonth, setViewMonth] = useState(todayParsed.month);
  const [selectionStep, setSelectionStep] = useState<'start' | 'end'>('start');
  const [hoverIso, setHoverIso] = useState<string | null>(null);

  // Open on the current system date by default (or chosen startDate month if already selected)
  useEffect(() => {
    if (!isOpen) return;
    const target = parseIsoDate(startDate) ?? todayParsed;
    setViewYear(target.year);
    setViewMonth(target.month);
    setSelectionStep(mode === 'range' && startDate && !endDate ? 'end' : 'start');
    setHoverIso(null);
  }, [isOpen, startDate, endDate, mode, todayParsed]);

  useEffect(() => {
    if (!isOpen || isMobile) return;
    function handleOutsideClick(event: MouseEvent) {
      const target = event.target as Node;
      if (target instanceof Element && target.closest('[data-liquid-select-portal="true"]')) {
        return;
      }
      if (containerRef.current && !containerRef.current.contains(target)) {
        setIsOpen(false);
      }
    }
    function handleEsc(event: KeyboardEvent) {
      if (event.key === 'Escape') setIsOpen(false);
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen, isMobile]);

  const calendarDays = useMemo(
    () => buildMonthCalendarDays(viewYear, viewMonth),
    [viewYear, viewMonth],
  );

  const yearOptions = useMemo(() => {
    return [todayParsed.year, todayParsed.year + 1, todayParsed.year + 2];
  }, [todayParsed.year]);

  function handlePrevMonth() {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function handleNextMonth() {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  function handleJumpToToday() {
    setViewYear(todayParsed.year);
    setViewMonth(todayParsed.month);
  }

  function handleDayClick(iso: string) {
    if (iso < effectiveMinDate) return;

    if (mode === 'single') {
      onChange({ startDate: iso, endDate: '' });
      setIsOpen(false);
      return;
    }

    // Range selection inside the same calendar
    if (selectionStep === 'start' || !startDate) {
      onChange({ startDate: iso, endDate: '' });
      setSelectionStep('end');
      return;
    }

    if (iso < startDate) {
      // Clicked earlier date than start -> make it the new start date
      onChange({ startDate: iso, endDate: '' });
      setSelectionStep('end');
      return;
    }

    onChange({ startDate, endDate: iso });
    setSelectionStep('start');
    setHoverIso(null);
    setIsOpen(false);
  }

  function handleQuickRange(offsetStart: number, durationDays: number) {
    const start = addDaysToIso(todayIso, offsetStart);
    if (mode === 'single') {
      onChange({ startDate: start, endDate: '' });
      setIsOpen(false);
      return;
    }
    const end = addDaysToIso(start, durationDays);
    onChange({ startDate: start, endDate: end });
    setSelectionStep('start');
    setIsOpen(false);
  }

  const effectivePreviewEnd =
    mode === 'range'
      ? endDate || (selectionStep === 'end' && hoverIso && startDate && hoverIso >= startDate ? hoverIso : '')
      : '';

  const rangeDaysCount =
    mode === 'range' && startDate && endDate ? diffDaysIso(startDate, endDate) : 0;

  const calendar = (
    <>
            {/* Header & Mobile Close */}
            <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[#0D2625]/10">
              <p className="text-xs font-semibold text-[#0D2625]">
                {mode === 'range'
                  ? selectionStep === 'start'
                    ? `Paso 1: Elige fecha de ${startLabel.toLowerCase()}`
                    : `Paso 2: Elige fecha de ${endLabel.toLowerCase()}`
                  : 'Elige tu fecha de viaje'}
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleJumpToToday}
                  className="px-3 py-2 sm:px-2 sm:py-1 text-[11px] font-semibold text-[#00695C] bg-[#E6F3F0] hover:bg-[#D5ECE6] rounded-md transition-colors cursor-pointer"
                >
                  Hoy
                </button>
                {(startDate || endDate) && (
                  <button
                    type="button"
                    onClick={() => {
                      onChange({ startDate: '', endDate: '' });
                      setSelectionStep('start');
                    }}
                    className="px-3 py-2 sm:px-2 sm:py-1 text-[11px] font-medium text-[#486361] hover:text-[#A63A2B] rounded-md transition-colors cursor-pointer"
                  >
                    Limpiar
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Cerrar calendario"
                  onClick={() => setIsOpen(false)}
                  className="w-7 h-7 hidden sm:inline-flex items-center justify-center rounded-lg text-[#486361] hover:bg-[#EFF4F4] cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Range step summary pills */}
            {mode === 'range' && (
              <div className="grid grid-cols-2 gap-2 mb-3">
                <button
                  type="button"
                  onClick={() => setSelectionStep('start')}
                  className={`px-2.5 py-1.5 rounded-lg border text-left transition-colors cursor-pointer ${
                    selectionStep === 'start'
                      ? 'border-[#00695C] bg-[#EBF5F3]'
                      : 'border-[#0D2625]/10 bg-[#F7FAFA]'
                  }`}
                >
                  <span className="block text-[11px] font-semibold text-[#00695C]">
                    1. {startLabel}
                  </span>
                  <span className="block text-xs font-semibold text-[#0D2625] truncate">
                    {startDate ? formatSpanishDate(startDate) : 'Sin elegir'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectionStep(startDate ? 'end' : 'start')}
                  className={`px-2.5 py-1.5 rounded-lg border text-left transition-colors cursor-pointer ${
                    selectionStep === 'end'
                      ? 'border-[#00695C] bg-[#EBF5F3]'
                      : 'border-[#0D2625]/10 bg-[#F7FAFA]'
                  }`}
                >
                  <span className="block text-[11px] font-semibold text-[#00695C]">
                    2. {endLabel}
                  </span>
                  <span className="block text-xs font-semibold text-[#0D2625] truncate">
                    {endDate ? formatSpanishDate(endDate) : 'Elige día final'}
                  </span>
                </button>
              </div>
            )}

            {/* Quick presets */}
            <div className="grid grid-cols-4 gap-1.5 mb-3">
              {mode === 'range' ? (
                <>
                  <button
                    type="button"
                    onClick={() => handleQuickRange(0, 3)}
                    className="px-1.5 py-2.5 sm:py-1.5 text-[11px] font-semibold rounded-lg border bg-[#F4F8F8] text-[#0D2625] border-[#0D2625]/10 hover:border-[#00695C]/40 transition-colors cursor-pointer"
                  >
                    Hoy +3d
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickRange(2, 5)}
                    className="px-1.5 py-2.5 sm:py-1.5 text-[11px] font-semibold rounded-lg border bg-[#F4F8F8] text-[#0D2625] border-[#0D2625]/10 hover:border-[#00695C]/40 transition-colors cursor-pointer"
                  >
                    +5 días
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickRange(7, 7)}
                    className="px-1.5 py-2.5 sm:py-1.5 text-[11px] font-semibold rounded-lg border bg-[#F4F8F8] text-[#0D2625] border-[#0D2625]/10 hover:border-[#00695C]/40 transition-colors cursor-pointer"
                  >
                    1 semana
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickRange(14, 10)}
                    className="px-1.5 py-2.5 sm:py-1.5 text-[11px] font-semibold rounded-lg border bg-[#F4F8F8] text-[#0D2625] border-[#0D2625]/10 hover:border-[#00695C]/40 transition-colors cursor-pointer"
                  >
                    10 días
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => handleQuickRange(0, 0)}
                    className="px-1.5 py-2.5 sm:py-1.5 text-[11px] font-semibold rounded-lg border bg-[#F4F8F8] text-[#0D2625] border-[#0D2625]/10 hover:border-[#00695C]/40 transition-colors cursor-pointer"
                  >
                    Hoy
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickRange(1, 0)}
                    className="px-1.5 py-2.5 sm:py-1.5 text-[11px] font-semibold rounded-lg border bg-[#F4F8F8] text-[#0D2625] border-[#0D2625]/10 hover:border-[#00695C]/40 transition-colors cursor-pointer"
                  >
                    Mañana
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickRange(7, 0)}
                    className="px-1.5 py-2.5 sm:py-1.5 text-[11px] font-semibold rounded-lg border bg-[#F4F8F8] text-[#0D2625] border-[#0D2625]/10 hover:border-[#00695C]/40 transition-colors cursor-pointer"
                  >
                    En 7 días
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickRange(15, 0)}
                    className="px-1.5 py-2.5 sm:py-1.5 text-[11px] font-semibold rounded-lg border bg-[#F4F8F8] text-[#0D2625] border-[#0D2625]/10 hover:border-[#00695C]/40 transition-colors cursor-pointer"
                  >
                    En 15 días
                  </button>
                </>
              )}
            </div>

            {/* Month / Year selector + arrows */}
            <div className="flex items-center justify-between gap-1.5 mb-3">
              <button
                type="button"
                aria-label="Mes anterior"
                onClick={handlePrevMonth}
                className="w-11 h-11 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded-lg border border-[#0D2625]/10 text-[#0D2625] hover:bg-[#F4F8F8] cursor-pointer shrink-0"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>

              <div className="flex items-center gap-1.5 flex-1 justify-center">
                <LiquidSelect<number>
                  ariaLabel="Mes del calendario"
                  size="xs"
                  value={viewMonth}
                  onChange={(val) => setViewMonth(val)}
                  className="min-w-[116px]"
                  buttonClassName="font-semibold"
                  options={MONTHS.map((mName, idx) => ({
                    value: idx,
                    label: mName,
                  }))}
                />

                <LiquidSelect<number>
                  ariaLabel="Año del calendario"
                  size="xs"
                  value={viewYear}
                  onChange={(val) => setViewYear(val)}
                  className="min-w-[78px]"
                  align="right"
                  buttonClassName="font-semibold tabular-nums"
                  options={yearOptions.map((yr) => ({
                    value: yr,
                    label: String(yr),
                  }))}
                />
              </div>

              <button
                type="button"
                aria-label="Mes siguiente"
                onClick={handleNextMonth}
                className="w-11 h-11 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded-lg border border-[#0D2625]/10 text-[#0D2625] hover:bg-[#F4F8F8] cursor-pointer shrink-0"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Weekday header */}
            <div className="grid grid-cols-7 gap-1 text-center mb-1">
              {WEEKDAYS.map((dayName) => (
                <span key={dayName} className="text-[11px] font-semibold text-[#486361] py-1">
                  {dayName}
                </span>
              ))}
            </div>

            {/* Day cells */}
            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((cell) => {
                const isDisabled = cell.iso < effectiveMinDate;
                const isStart = Boolean(startDate && cell.iso === startDate);
                const isEnd = Boolean(effectivePreviewEnd && cell.iso === effectivePreviewEnd && mode === 'range');
                const isInRange = Boolean(
                  mode === 'range' &&
                    startDate &&
                    effectivePreviewEnd &&
                    cell.iso > startDate &&
                    cell.iso < effectivePreviewEnd,
                );
                const isToday = cell.iso === todayIso;

                return (
                  <button
                    key={cell.iso}
                    type="button"
                    disabled={isDisabled}
                    aria-label={formatSpanishDate(cell.iso)}
                    aria-pressed={isStart || isEnd}
                    onMouseEnter={() => {
                      if (mode === 'range' && selectionStep === 'end' && !isDisabled) {
                        setHoverIso(cell.iso);
                      }
                    }}
                    onClick={() => handleDayClick(cell.iso)}
                    className={`h-11 sm:h-9 w-full rounded-lg text-base sm:text-xs font-medium tabular-nums transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
                      isStart || isEnd
                        ? 'bg-[#00695C] text-white font-semibold'
                        : isInRange
                          ? 'bg-[#E6F3F0] text-[#004D43] font-semibold'
                          : !cell.inCurrentMonth
                            ? 'text-[#95A9A7] hover:bg-[#F4F8F8]'
                            : isToday
                              ? 'border border-[#00695C] text-[#00695C] font-semibold hover:bg-[#E6F3F0]'
                              : 'text-[#0D2625] hover:bg-[#F4F8F8]'
                    }`}
                  >
                    {cell.day}
                  </button>
                );
              })}
            </div>

            <p className="mt-2.5 pt-2 border-t border-[#0D2625]/8 text-[11px] text-[#486361] text-center">
              Fecha actual: <strong className="text-[#0D2625]">{formatSpanishDate(todayIso)}</strong>
            </p>
    </>
  );

  return (
    <div ref={containerRef} className={`relative ${isOpen ? 'z-50' : ''}`}>
      <div className="flex items-baseline justify-between gap-2 mb-1.5">
        <label htmlFor={id} className="block text-sm font-medium text-[#0D2625]">
          {label}
        </label>
        {mode === 'range' && startDate && endDate && (
          <span className="text-xs font-semibold text-[#00695C] tabular-nums">
            {rangeDaysCount === 0
              ? 'Mismo día'
              : `${rangeDaysCount} ${rangeDaysCount === 1 ? 'noche / día' : 'noches'}`}
          </span>
        )}
      </div>

      <button
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full min-h-[44px] px-3 py-2 rounded-xl border bg-white/85 backdrop-blur-sm text-sm text-left flex items-center justify-between gap-2 transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] ${
          isOpen
            ? 'border-[#00695C] bg-white ring-2 ring-[#00695C]/15'
            : 'border-[#0D2625]/14 hover:border-[#00695C]/50 hover:bg-white'
        }`}
      >
        {mode === 'range' ? (
          <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
            <span className={startDate ? 'font-medium text-[#0D2625]' : 'text-[#6A8381]'}>
              {startDate ? `${startLabel}: ${formatSpanishDate(startDate)}` : `${startLabel}`}
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-[#00695C] shrink-0" aria-hidden="true" />
            <span className={endDate ? 'font-medium text-[#0D2625]' : 'text-[#6A8381]'}>
              {endDate ? `${endLabel}: ${formatSpanishDate(endDate)}` : `${endLabel}`}
            </span>
          </span>
        ) : (
          <span className={startDate ? 'font-medium text-[#0D2625] truncate' : 'text-[#6A8381] truncate'}>
            {startDate ? formatSpanishDate(startDate) : 'Seleccionar fecha'}
          </span>
        )}

        <Calendar className="w-4 h-4 text-[#00695C] shrink-0" aria-hidden="true" />
      </button>

      {isOpen && isMobile && (
        <MobileSheet title={label} onClose={() => setIsOpen(false)}>
          <div className="min-h-0 overflow-y-auto overscroll-contain px-4 pt-3 pb-8">{calendar}</div>
        </MobileSheet>
      )}

      {isOpen && !isMobile && (
        <div
          role="dialog"
          aria-label={`Seleccionar ${label}`}
          className="absolute z-50 top-full left-0 mt-1.5 w-[340px] liquid-glass-popover animate-popover-in rounded-2xl p-4"
        >
          {calendar}
        </div>
      )}
    </div>
  );
}
