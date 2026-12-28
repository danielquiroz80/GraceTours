import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { FREE_CITY_PREFIX } from '../data/worldCities';
import { useIsMobile } from '../utils/useIsMobile';
import { MobileSheet } from './MobileSheet';
import {
  filterSearchableOptions,
  normalizeSearchText,
  type SearchableOption,
} from '../utils/searchAndDate';

interface SearchableSelectProps {
  id: string;
  label: string;
  value: string;
  options: SearchableOption[];
  placeholder?: string;
  /** Acepta un lugar escrito a mano que no esté en la lista */
  allowCustom?: boolean;
  onChange: (value: string) => void;
}

export function SearchableSelect({
  id,
  label,
  value,
  options,
  placeholder = 'Escribe para buscar ciudad o código...',
  allowCustom = false,
  onChange,
}: SearchableSelectProps) {
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const sheetInputRef = useRef<HTMLInputElement>(null);
  const isMobile = useIsMobile();

  const selectedOption = useMemo(
    () =>
      options.find((opt) => opt.value === value) ??
      (allowCustom
        ? value.startsWith(FREE_CITY_PREFIX)
          ? { value, label: value.slice(FREE_CITY_PREFIX.length) }
          : undefined
        : options[0]),
    [options, value, allowCustom],
  );

  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const filteredOptions = useMemo(() => {
    const matches: SearchableOption[] = filterSearchableOptions(options, query);
    const typed = query.trim();
    if (!allowCustom || typed.length < 2) return matches;
    const key = normalizeSearchText(typed);
    // Primero los lugares cuyo nombre empieza por lo escrito
    const starts = (opt: SearchableOption) => normalizeSearchText(opt.label).startsWith(key);
    const ordered = [...matches.filter(starts), ...matches.filter((opt) => !starts(opt))];
    if (ordered.some((opt) => normalizeSearchText(opt.label) === key)) return ordered;
    return [
      ...ordered,
      { value: `${FREE_CITY_PREFIX}${typed}`, label: `Usar «${typed}»`, group: 'Otro lugar' },
    ];
  }, [options, query, allowCustom]);

  /** Lo que la persona dejó escrito al salir del campo también cuenta. */
  function commitTyped() {
    const typed = query.trim();
    if (allowCustom && typed.length >= 2) {
      const key = normalizeSearchText(typed);
      const exact = options.find((opt) => normalizeSearchText(opt.label) === key);
      onChange(exact ? exact.value : `${FREE_CITY_PREFIX}${typed}`);
    }
    setIsOpen(false);
    setQuery('');
  }

  function cancel() {
    setIsOpen(false);
    setQuery('');
  }

  /** El foco debe ir en el mismo toque para que el teléfono abra el teclado. */
  function openSheet() {
    flushSync(() => setIsOpen(true));
    sheetInputRef.current?.focus();
  }

  // Group filtered options while preserving display order
  const groupedOptions = useMemo(() => {
    const groups: { name: string; items: { option: SearchableOption; flatIndex: number }[] }[] = [];
    const groupMap = new Map<string, { name: string; items: { option: SearchableOption; flatIndex: number }[] }>();

    filteredOptions.forEach((opt, idx) => {
      const groupName = opt.group ?? 'Opciones';
      let bucket = groupMap.get(groupName);
      if (!bucket) {
        bucket = { name: groupName, items: [] };
        groupMap.set(groupName, bucket);
        groups.push(bucket);
      }
      bucket.items.push({ option: opt, flatIndex: idx });
    });

    return groups;
  }, [filteredOptions]);

  useEffect(() => {
    if (!isOpen || isMobile) return;
    function handleOutsideClick(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        commitTyped();
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  });

  useEffect(() => {
    setHighlightedIndex(0);
  }, [query, isOpen]);

  function selectOption(opt: SearchableOption) {
    onChange(opt.value);
    setQuery('');
    setIsOpen(false);
    inputRef.current?.blur();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      e.preventDefault();
      setIsOpen(true);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        filteredOptions.length === 0 ? 0 : (prev + 1) % filteredOptions.length,
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        filteredOptions.length === 0
          ? 0
          : (prev - 1 + filteredOptions.length) % filteredOptions.length,
      );
    } else if (e.key === 'Enter' && isOpen) {
      e.preventDefault();
      const target = filteredOptions[highlightedIndex];
      if (target) {
        selectOption(target);
      }
    } else if (e.key === 'Tab' && isOpen) {
      commitTyped();
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setQuery('');
      inputRef.current?.blur();
    }
  }

  const displayValue = isOpen && !isMobile ? query : selectedOption?.label ?? '';

  const list = (
    <>
          <div className="px-5 sm:px-3 py-1.5 text-[11px] font-medium text-[#486361] border-b border-[#0D2625]/8 flex items-center justify-between">
            <span>
              {query.trim()
                ? `${filteredOptions.length} resultado${filteredOptions.length === 1 ? '' : 's'}`
                : allowCustom
                  ? 'Escribe cualquier ciudad del mundo'
                  : `${options.length} opciones, escribe para filtrar`}
            </span>
          </div>

          {filteredOptions.length === 0 ? (
            <div className="px-4 py-6 text-center text-sm text-[#486361]">
              <p className="font-medium text-[#0D2625]">
                No encontramos resultados para «{query}»
              </p>
              <p className="text-xs mt-1">
                Prueba con otro nombre de ciudad, estado, país o código de aeropuerto (ej. BLA, CCS, MAD).
              </p>
            </div>
          ) : (
            groupedOptions.map((group) => (
              <div key={group.name} role="group" aria-label={group.name}>
                <p className="px-5 sm:px-3 pt-2.5 pb-1 text-xs font-semibold text-[#00695C] bg-[#F7FAFA] border-y border-[#0D2625]/6 first:border-t-0">
                  {group.name}
                </p>
                {group.items.map(({ option, flatIndex }) => {
                  const isSelected = option.value === value;
                  const isHighlighted = flatIndex === highlightedIndex;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => setHighlightedIndex(flatIndex)}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => selectOption(option)}
                      className={`w-full text-left px-5 sm:px-3 py-3 sm:py-2.5 flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#E6F3F0] text-[#004D43]'
                          : isHighlighted
                            ? 'bg-[#F4F8F8] text-[#0D2625]'
                            : 'text-[#0D2625] hover:bg-[#F4F8F8]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-base sm:text-sm font-medium truncate">{option.label}</p>
                        {option.sublabel && (
                          <p className="text-xs text-[#486361] truncate">{option.sublabel}</p>
                        )}
                      </div>
                      {isSelected && (
                        <Check className="w-4 h-4 text-[#00695C] shrink-0" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            ))
          )}
    </>
  );

  return (
    <div ref={containerRef} className={`relative ${isOpen ? 'z-50' : ''}`}>
      <label
        htmlFor={id}
        className="block text-sm font-medium text-[#0D2625] mb-1.5"
      >
        {label}
      </label>

      <div className="relative flex items-center">
        <Search
          className="w-4 h-4 text-[#486361] pointer-events-none absolute left-3 z-10"
          aria-hidden="true"
        />

        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-autocomplete="list"
          value={displayValue}
          placeholder={
            isOpen
              ? selectedOption
                ? `${selectedOption.label} (escribe para cambiar)`
                : placeholder
              : selectedOption?.label ?? placeholder
          }
          readOnly={isMobile}
          onClick={isMobile ? openSheet : undefined}
          onFocus={() => {
            if (isMobile) return;
            setIsOpen(true);
            setQuery('');
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          className="w-full h-11 pl-9 pr-14 rounded-xl border border-[#0D2625]/14 bg-white/85 backdrop-blur-sm text-sm text-[#0D2625] placeholder:text-[#6E8684] focus:bg-white focus:border-[#00695C] focus:ring-2 focus:ring-[#00695C]/15 focus:outline-none transition-all duration-150"
        />

        <div className="absolute right-2 flex items-center gap-0.5">
          {isOpen && query.length > 0 && (
            <button
              type="button"
              aria-label="Limpiar búsqueda"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              className="w-7 h-7 inline-flex items-center justify-center rounded-md text-[#486361] hover:text-[#0D2625] hover:bg-[#EFF4F4] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            tabIndex={-1}
            aria-label={`Desplegar lista de ${label}`}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              if (isMobile) {
                openSheet();
              } else if (isOpen) {
                setIsOpen(false);
                setQuery('');
              } else {
                setIsOpen(true);
                setQuery('');
                inputRef.current?.focus();
              }
            }}
            className="w-7 h-7 inline-flex items-center justify-center rounded-md text-[#486361] hover:text-[#0D2625] cursor-pointer"
          >
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {isOpen && isMobile && (
        <MobileSheet title={label} onClose={cancel} full>
          <div className="relative p-3 flex items-center">
            <Search className="w-5 h-5 text-[#486361] pointer-events-none absolute left-6" aria-hidden="true" />
            <input
              ref={sheetInputRef}
              type="text"
              autoComplete="off"
              enterKeyHint="done"
              aria-label={label}
              aria-controls={listboxId}
              value={query}
              placeholder={selectedOption?.label ?? placeholder}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full h-13 pl-11 pr-4 rounded-2xl border-2 border-[#00695C] bg-white text-[#0D2625] placeholder:text-[#5F7977] outline-none"
            />
          </div>
          <div id={listboxId} role="listbox" aria-label={label} className="flex-1 min-h-0 overflow-y-auto overscroll-contain pb-8">
            {list}
          </div>
        </MobileSheet>
      )}

      {isOpen && !isMobile && (
        <div
          id={listboxId}
          role="listbox"
          aria-label={label}
          className="absolute z-50 left-0 right-0 mt-1.5 liquid-glass-menu animate-popover-in rounded-2xl max-h-72 overflow-y-auto overscroll-contain py-1.5"
        >
          {list}
        </div>
      )}
    </div>
  );
}
