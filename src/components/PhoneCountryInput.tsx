import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';
import {
  buildInternationalPhone,
  COUNTRY_DIAL_CODES,
  filterCountryDialCodes,
  findCountryByDialCode,
  type CountryDialOption,
} from '../data/phoneCountries';

import { useIsMobile } from '../utils/useIsMobile';
import { CountryFlag } from './CountryFlag';
import { MobileSheet } from './MobileSheet';

interface PhoneCountryInputProps {
  id: string;
  label: string;
  error?: string;
  countryIso?: string;
  localNumber?: string;
  onCountryIsoChange?: (iso: string) => void;
  onLocalNumberChange?: (localNumber: string) => void;
  onPhoneChange: (fullInternationalPhone: string) => void;
}

export function PhoneCountryInput({
  id,
  label,
  error,
  countryIso,
  localNumber: controlledLocalNumber,
  onCountryIsoChange,
  onLocalNumberChange,
  onPhoneChange,
}: PhoneCountryInputProps) {
  const listboxId = useId();
  const isMobile = useIsMobile();
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);

  const [internalCountryIso, setInternalCountryIso] = useState<string>(
    COUNTRY_DIAL_CODES[0].iso,
  );
  const [internalLocalNumber, setInternalLocalNumber] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [countryQuery, setCountryQuery] = useState('');

  const activeCountryIso = countryIso ?? internalCountryIso;
  const selectedCountry = useMemo(
    () =>
      COUNTRY_DIAL_CODES.find((c) => c.iso === activeCountryIso) ?? COUNTRY_DIAL_CODES[0],
    [activeCountryIso],
  );
  const localNumber = controlledLocalNumber ?? internalLocalNumber;

  const filteredCountries = useMemo(
    () => filterCountryDialCodes(countryQuery),
    [countryQuery],
  );

  useEffect(() => {
    if (!isOpen || isMobile) return;
    searchInputRef.current?.focus();

    function handleOutsideClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setCountryQuery('');
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setIsOpen(false);
        setCountryQuery('');
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEsc, true);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEsc, true);
    };
  }, [isOpen, isMobile]);

  function handleSelectCountry(country: CountryDialOption) {
    setInternalCountryIso(country.iso);
    onCountryIsoChange?.(country.iso);
    setIsOpen(false);
    setCountryQuery('');
    onPhoneChange(buildInternationalPhone(country.dialCode, localNumber));
    phoneInputRef.current?.focus();
  }

  function close() {
    setIsOpen(false);
    setCountryQuery('');
  }

  function handleLocalNumberChange(typed: string) {
    // Un número pegado con indicativo ("+57 300...") cambia la bandera y el país
    const match = typed.trim().startsWith('+') ? findCountryByDialCode(typed, selectedCountry) : undefined;
    const country = match ?? selectedCountry;
    const nextLocal = match ? typed.trim().slice(match.dialCode.length).trimStart() : typed;
    if (country.iso !== selectedCountry.iso) {
      setInternalCountryIso(country.iso);
      onCountryIsoChange?.(country.iso);
    }
    setInternalLocalNumber(nextLocal);
    onLocalNumberChange?.(nextLocal);
    onPhoneChange(buildInternationalPhone(country.dialCode, nextLocal));
  }

  const picker = (
    <>
          <div className="p-2 border-b border-[#0D2625]/10 bg-[#F7FAFA]">
            <div className="relative flex items-center">
              <Search
                className="w-3.5 h-3.5 text-[#486361] absolute left-2.5 pointer-events-none"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="text"
                value={countryQuery}
                onChange={(e) => setCountryQuery(e.target.value)}
                placeholder="Buscar país o indicador (ej. Colombia, +34)..."
                aria-label="Buscar país"
                className="w-full h-12 sm:h-9 pl-9 sm:pl-8 pr-3 rounded-lg border border-[#0D2625]/12 bg-white text-xs text-[#0D2625] placeholder:text-[#6E8684] focus:border-[#00695C] focus:outline-none"
              />
            </div>
          </div>

          <div id={listboxId}
            role="listbox"
            aria-label="Seleccionar país e indicador telefónico"
            className="sm:max-h-56 max-sm:flex-1 max-sm:min-h-0 overflow-y-auto overscroll-contain py-1 max-sm:pb-8">
            {filteredCountries.length === 0 ? (
              <p className="px-4 py-4 text-center text-xs text-[#486361]">
                No encontramos ese país. Prueba con otro nombre o código (ej. +58, +57, +1).
              </p>
            ) : (
              filteredCountries.map((country) => {
                const isSelected = country.iso === selectedCountry.iso;
                return (
                  <button
                    key={country.iso}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelectCountry(country)}
                    className={`w-full text-left px-4 py-3.5 sm:px-3 sm:py-2 flex items-center justify-between gap-2 text-base sm:text-sm transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#E6F3F0] text-[#004D43]'
                        : 'text-[#0D2625] hover:bg-[#F4F8F8]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <CountryFlag iso={country.iso} />
                      <span className="truncate font-medium">{country.name}</span>
                    </span>
                    <span className="flex items-center gap-2 shrink-0">
                      <span className="font-mono-tabular text-xs font-semibold text-[#00695C]">
                        {country.dialCode}
                      </span>
                      {isSelected && (
                        <Check className="w-3.5 h-3.5 text-[#00695C]" aria-hidden="true" />
                      )}
                    </span>
                  </button>
                );
              })
            )}
          </div>
    </>
  );

  return (
    <div ref={containerRef} className={`relative ${isOpen ? 'z-50' : ''}`}>
      <label htmlFor={id} className="block text-sm font-medium text-[#0D2625] mb-1">
        {label}
      </label>

      <div
        className={`flex items-stretch rounded-lg border transition-colors ${
          error
            ? 'border-[#A63A2B] bg-[#FDF6F5]'
            : 'border-[#0D2625]/15 bg-white focus-within:border-[#00695C] focus-within:ring-2 focus-within:ring-[#00695C]/15'
        }`}
      >
        {/* Country picker button with automatic dial code */}
        <button
          id={`${id}-country`}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-label={`País del teléfono: ${selectedCountry.name} (${selectedCountry.dialCode})`}
          onClick={() => setIsOpen((prev) => !prev)}
          className="h-11 px-3 inline-flex items-center gap-1.5 border-r border-[#0D2625]/12 bg-[#F7FAFA] hover:bg-[#EDF4F4] rounded-l-lg text-sm font-medium text-[#0D2625] shrink-0 cursor-pointer transition-colors"
        >
          <CountryFlag iso={selectedCountry.iso} />
          <span className="font-mono-tabular font-semibold text-[#00695C]">
            {selectedCountry.dialCode}
          </span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-[#486361] transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>

        {/* Local phone number input */}
        <input
          ref={phoneInputRef}
          id={id}
          type="tel"
          inputMode="tel"
          required
          autoComplete="tel-national"
          placeholder={selectedCountry.example}
          value={localNumber}
          onChange={(e) => handleLocalNumberChange(e.target.value)}
          aria-invalid={Boolean(error)}
          className="flex-1 min-w-0 h-11 px-3 bg-transparent text-sm text-[#0D2625] placeholder:text-[#6E8684] tabular-nums focus:outline-none rounded-r-lg"
        />
      </div>

      <p className="text-[11px] text-[#486361] mt-1">
        País seleccionado: <span className="font-medium text-[#0D2625]">{selectedCountry.name}</span> ({selectedCountry.dialCode})
      </p>

      {error && (
        <p role="alert" className="text-xs text-[#A63A2B] mt-1 font-medium">
          {error}
        </p>
      )}

      {/* Searchable country dropdown */}
      {isOpen && isMobile && (
        <MobileSheet title="País del teléfono" onClose={close} full>
          {picker}
        </MobileSheet>
      )}
      {isOpen && !isMobile && (
        <div className="absolute z-50 left-0 right-0 mt-1.5 liquid-glass-menu animate-popover-in rounded-2xl overflow-hidden">
          {picker}
        </div>
      )}
    </div>
  );
}
