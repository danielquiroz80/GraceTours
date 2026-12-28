import { Info, Minus, Plus, Users } from 'lucide-react';
import {
  BABY_AGE_OPTIONS,
  CHILD_AGE_OPTIONS,
  MINOR_AGE_POLICY_DISCLAIMER,
  formatTravelerGroupSummary,
  getTotalPeople,
  normalizeTravelerGroup,
  type TravelerGroup,
} from '../utils/travelerCount';
import { LiquidSelect } from './LiquidSelect';

interface TravelerCountSelectorProps {
  idPrefix: string;
  value: TravelerGroup;
  maxTotalPeople?: number;
  compact?: boolean;
  stacked?: boolean;
  onChange: (next: TravelerGroup) => void;
}

export function TravelerCountSelector({
  idPrefix,
  value,
  maxTotalPeople = 16,
  compact = false,
  stacked = false,
  onChange,
}: TravelerCountSelectorProps) {
  const group = normalizeTravelerGroup(value, maxTotalPeople);
  const totalPeople = getTotalPeople(group);
  const canAddMore = totalPeople < maxTotalPeople;
  const hasMinors = group.children > 0 || group.babies > 0;

  function updateCounts(patch: Partial<Pick<TravelerGroup, 'adults' | 'children' | 'babies'>>) {
    onChange(normalizeTravelerGroup({ ...group, ...patch }, maxTotalPeople));
  }

  function updateChildAge(index: number, ageYears: number) {
    const nextAges = [...group.childAges];
    nextAges[index] = ageYears;
    onChange(normalizeTravelerGroup({ ...group, childAges: nextAges }, maxTotalPeople));
  }

  function updateBabyAge(index: number, ageMonths: number) {
    const nextAges = [...group.babyAgesMonths];
    nextAges[index] = ageMonths;
    onChange(normalizeTravelerGroup({ ...group, babyAgesMonths: nextAges }, maxTotalPeople));
  }

  if (compact) {
    return (
      <div className="rounded-xl bg-[#F4F8F8] border border-[#0D2625]/10 p-3 space-y-2.5">
        <div className="grid grid-cols-3 gap-2">
          {/* Compact Adults */}
          <div>
            <span
              id={`${idPrefix}-adults-label`}
              className="block text-[11px] font-semibold text-[#0D2625] mb-1 leading-tight"
            >
              Adultos
            </span>
            <div className="flex items-center justify-between h-8 rounded-lg border border-white/80 bg-white/85 backdrop-blur-sm px-0.5">
              <button
                type="button"
                aria-label={`Disminuir adultos (${idPrefix})`}
                disabled={group.adults <= 1}
                onClick={() => updateCounts({ adults: group.adults - 1 })}
                className="w-10 h-10 sm:w-6 sm:h-6 inline-flex items-center justify-center rounded-md text-[#00695C] hover:bg-[#E6F3F0] active:scale-90 transition-all disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                <Minus className="w-3 h-3" aria-hidden="true" />
              </button>
              <span
                key={`c-ad-${group.adults}`}
                aria-labelledby={`${idPrefix}-adults-label`}
                className="animate-num-pop text-xs font-semibold tabular-nums text-[#0D2625]"
              >
                {group.adults}
              </span>
              <button
                type="button"
                aria-label={`Aumentar adultos (${idPrefix})`}
                disabled={!canAddMore}
                onClick={() => updateCounts({ adults: group.adults + 1 })}
                className="w-10 h-10 sm:w-6 sm:h-6 inline-flex items-center justify-center rounded-md text-[#00695C] hover:bg-[#E6F3F0] active:scale-90 transition-all disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                <Plus className="w-3 h-3" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Compact Children (max 12) */}
          <div>
            <span
              id={`${idPrefix}-children-label`}
              className="block text-[11px] font-semibold text-[#0D2625] mb-1 leading-tight"
            >
              Niños (≤12)
            </span>
            <div className="flex items-center justify-between h-8 rounded-lg border border-white/80 bg-white/85 backdrop-blur-sm px-0.5">
              <button
                type="button"
                aria-label={`Disminuir niños hasta 12 años (${idPrefix})`}
                disabled={group.children <= 0}
                onClick={() => updateCounts({ children: group.children - 1 })}
                className="w-10 h-10 sm:w-6 sm:h-6 inline-flex items-center justify-center rounded-md text-[#00695C] hover:bg-[#E6F3F0] active:scale-90 transition-all disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                <Minus className="w-3 h-3" aria-hidden="true" />
              </button>
              <span
                key={`c-ch-${group.children}`}
                aria-labelledby={`${idPrefix}-children-label`}
                className="animate-num-pop text-xs font-semibold tabular-nums text-[#0D2625]"
              >
                {group.children}
              </span>
              <button
                type="button"
                aria-label={`Aumentar niños hasta 12 años (${idPrefix})`}
                disabled={!canAddMore || group.children >= 10}
                onClick={() => updateCounts({ children: group.children + 1 })}
                className="w-10 h-10 sm:w-6 sm:h-6 inline-flex items-center justify-center rounded-md text-[#00695C] hover:bg-[#E6F3F0] active:scale-90 transition-all disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                <Plus className="w-3 h-3" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Compact Babies */}
          <div>
            <span
              id={`${idPrefix}-babies-label`}
              className="block text-[11px] font-semibold text-[#0D2625] mb-1 leading-tight"
            >
              Bebés
            </span>
            <div className="flex items-center justify-between h-8 rounded-lg border border-white/80 bg-white/85 backdrop-blur-sm px-0.5">
              <button
                type="button"
                aria-label={`Disminuir bebés (${idPrefix})`}
                disabled={group.babies <= 0}
                onClick={() => updateCounts({ babies: group.babies - 1 })}
                className="w-10 h-10 sm:w-6 sm:h-6 inline-flex items-center justify-center rounded-md text-[#00695C] hover:bg-[#E6F3F0] active:scale-90 transition-all disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                <Minus className="w-3 h-3" aria-hidden="true" />
              </button>
              <span
                key={`c-bb-${group.babies}`}
                aria-labelledby={`${idPrefix}-babies-label`}
                className="animate-num-pop text-xs font-semibold tabular-nums text-[#0D2625]"
              >
                {group.babies}
              </span>
              <button
                type="button"
                aria-label={`Aumentar bebés (${idPrefix})`}
                disabled={!canAddMore || group.babies >= 6}
                onClick={() => updateCounts({ babies: group.babies + 1 })}
                className="w-10 h-10 sm:w-6 sm:h-6 inline-flex items-center justify-center rounded-md text-[#00695C] hover:bg-[#E6F3F0] active:scale-90 transition-all disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                <Plus className="w-3 h-3" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Compact real age dropdowns when children or babies > 0 */}
        {hasMinors && (
          <div className="space-y-2 pt-1.5 border-t border-[#0D2625]/8">
            <div className="grid grid-cols-2 gap-1.5">
              {group.childAges.map((age, idx) => (
                <LiquidSelect<number>
                  key={`child-${idx}`}
                  id={`${idPrefix}-child-age-${idx}`}
                  label={`Edad niño ${idx + 1}`}
                  size="xs"
                  value={age}
                  onChange={(val) => updateChildAge(idx, val)}
                  options={CHILD_AGE_OPTIONS}
                />
              ))}
              {group.babyAgesMonths.map((months, idx) => (
                <LiquidSelect<number>
                  key={`baby-${idx}`}
                  id={`${idPrefix}-baby-age-${idx}`}
                  label={`Edad bebé ${idx + 1}`}
                  size="xs"
                  value={months}
                  onChange={(val) => updateBabyAge(idx, val)}
                  options={BABY_AGE_OPTIONS}
                />
              ))}
            </div>
            <p className="text-[10px] text-[#486361] leading-snug">
              Las condiciones para niños y bebés dependen de cada hotel o aerolínea.
            </p>
          </div>
        )}

        <p className="text-[11px] font-medium text-[#0D2625] leading-snug">
          {formatTravelerGroupSummary(group)}
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl liquid-glass-tint p-3.5 sm:p-4 space-y-3">
      {/* Header showing live total */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D2625]">
          <Users className="w-4 h-4 text-[#00695C]" aria-hidden="true" />
          <span>Personas que viajan</span>
        </span>
        <span
          key={`tot-${totalPeople}`}
          id={`${idPrefix}-total-badge`}
          className="animate-num-pop text-xs font-semibold text-[#00695C] bg-white/80 border border-white/90 px-2.5 py-1 rounded-lg tabular-nums shadow-xs"
        >
          Total: {totalPeople} {totalPeople === 1 ? 'persona' : 'personas'}
        </span>
      </div>

      {/* 3 Steppers: Adults, Children (max 12), Babies */}
      <div className={stacked ? 'grid grid-cols-1 gap-2.5' : 'grid grid-cols-1 sm:grid-cols-3 gap-2.5'}>
        {/* Adults */}
        <div
          className={`bg-white rounded-lg border border-[#0D2625]/12 px-3 py-2.5 flex items-center justify-between gap-2 ${
            stacked ? '' : 'sm:flex-col sm:items-stretch sm:justify-between sm:gap-2.5'
          }`}
        >
          <div className="min-w-0">
            <span
              id={`${idPrefix}-adults-label`}
              className="block text-sm font-medium text-[#0D2625] leading-tight"
            >
              Adultos
            </span>
            <span className="block text-[11px] text-[#486361] mt-0.5">Mayores de 12 años</span>
          </div>

          <div
            className={`flex items-center gap-1 shrink-0 ${
              stacked ? '' : 'sm:justify-between sm:pt-1 sm:border-t sm:border-[#0D2625]/6'
            }`}
          >
            <button
              type="button"
              id={`${idPrefix}-adults-dec`}
              aria-label="Disminuir cantidad de adultos"
              disabled={group.adults <= 1}
              onClick={() => updateCounts({ adults: group.adults - 1 })}
              className="w-11 h-11 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded-lg border border-[#0D2625]/15 text-[#00695C] hover:bg-[#E6F3F0] active:scale-90 transition-all disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <span
              key={`ad-${group.adults}`}
              id={`${idPrefix}-adults-val`}
              aria-labelledby={`${idPrefix}-adults-label`}
              className="animate-num-pop w-6 text-center text-sm font-semibold tabular-nums text-[#0D2625]"
            >
              {group.adults}
            </span>
            <button
              type="button"
              id={`${idPrefix}-adults-inc`}
              aria-label="Aumentar cantidad de adultos"
              disabled={!canAddMore}
              onClick={() => updateCounts({ adults: group.adults + 1 })}
              className="w-11 h-11 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded-lg border border-[#0D2625]/15 text-[#00695C] hover:bg-[#E6F3F0] active:scale-90 transition-all disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Children (max 12 years) */}
        <div
          className={`bg-white/85 backdrop-blur-sm rounded-xl border border-white/85 px-3 py-2.5 flex items-center justify-between gap-2 ${
            stacked ? '' : 'sm:flex-col sm:items-stretch sm:justify-between sm:gap-2.5'
          }`}
        >
          <div className="min-w-0">
            <span
              id={`${idPrefix}-children-label`}
              className="block text-sm font-medium text-[#0D2625] leading-tight"
            >
              Niños
            </span>
            <span className="block text-[11px] text-[#486361] mt-0.5">Máximo hasta 12 años</span>
          </div>

          <div
            className={`flex items-center gap-1 shrink-0 ${
              stacked ? '' : 'sm:justify-between sm:pt-1 sm:border-t sm:border-[#0D2625]/6'
            }`}
          >
            <button
              type="button"
              id={`${idPrefix}-children-dec`}
              aria-label="Disminuir cantidad de niños hasta 12 años"
              disabled={group.children <= 0}
              onClick={() => updateCounts({ children: group.children - 1 })}
              className="w-11 h-11 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded-lg border border-[#0D2625]/15 text-[#00695C] hover:bg-[#E6F3F0] active:scale-90 transition-all disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <span
              key={`ch-${group.children}`}
              id={`${idPrefix}-children-val`}
              aria-labelledby={`${idPrefix}-children-label`}
              className="animate-num-pop w-6 text-center text-sm font-semibold tabular-nums text-[#0D2625]"
            >
              {group.children}
            </span>
            <button
              type="button"
              id={`${idPrefix}-children-inc`}
              aria-label="Aumentar cantidad de niños hasta 12 años"
              disabled={!canAddMore || group.children >= 10}
              onClick={() => updateCounts({ children: group.children + 1 })}
              className="w-11 h-11 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded-lg border border-[#0D2625]/15 text-[#00695C] hover:bg-[#E6F3F0] active:scale-90 transition-all disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Babies */}
        <div
          className={`bg-white/85 backdrop-blur-sm rounded-xl border border-white/85 px-3 py-2.5 flex items-center justify-between gap-2 ${
            stacked ? '' : 'sm:flex-col sm:items-stretch sm:justify-between sm:gap-2.5'
          }`}
        >
          <div className="min-w-0">
            <span
              id={`${idPrefix}-babies-label`}
              className="block text-sm font-medium text-[#0D2625] leading-tight"
            >
              Bebés
            </span>
            <span className="block text-[11px] text-[#486361] mt-0.5">0 a 2 años</span>
          </div>

          <div
            className={`flex items-center gap-1 shrink-0 ${
              stacked ? '' : 'sm:justify-between sm:pt-1 sm:border-t sm:border-[#0D2625]/6'
            }`}
          >
            <button
              type="button"
              id={`${idPrefix}-babies-dec`}
              aria-label="Disminuir cantidad de bebés"
              disabled={group.babies <= 0}
              onClick={() => updateCounts({ babies: group.babies - 1 })}
              className="w-11 h-11 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded-lg border border-[#0D2625]/15 text-[#00695C] hover:bg-[#E6F3F0] active:scale-90 transition-all disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <span
              key={`bb-${group.babies}`}
              id={`${idPrefix}-babies-val`}
              aria-labelledby={`${idPrefix}-babies-label`}
              className="animate-num-pop w-6 text-center text-sm font-semibold tabular-nums text-[#0D2625]"
            >
              {group.babies}
            </span>
            <button
              type="button"
              id={`${idPrefix}-babies-inc`}
              aria-label="Aumentar cantidad de bebés"
              disabled={!canAddMore || group.babies >= 6}
              onClick={() => updateCounts({ babies: group.babies + 1 })}
              className="w-11 h-11 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded-lg border border-[#0D2625]/15 text-[#00695C] hover:bg-[#E6F3F0] active:scale-90 transition-all disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Real Age Pickers for each Child (1–12 years) and each Baby (0–24 months) */}
      {hasMinors && (
        <div className="animate-glass-panel rounded-xl bg-white/85 backdrop-blur-sm border border-white/90 p-3 space-y-2.5">
          <p className="text-xs font-semibold text-[#0D2625]">
            Indica la edad real de cada niño y bebé al momento del viaje:
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {group.childAges.map((age, idx) => (
              <LiquidSelect<number>
                key={`child-age-${idx}`}
                id={`${idPrefix}-child-age-${idx}`}
                label={`Edad del niño ${idx + 1}`}
                size="sm"
                value={age}
                onChange={(val) => updateChildAge(idx, val)}
                options={CHILD_AGE_OPTIONS}
              />
            ))}

            {group.babyAgesMonths.map((months, idx) => (
              <LiquidSelect<number>
                key={`baby-age-${idx}`}
                id={`${idPrefix}-baby-age-${idx}`}
                label={`Edad del bebé ${idx + 1}`}
                size="sm"
                value={months}
                onChange={(val) => updateBabyAge(idx, val)}
                options={BABY_AGE_OPTIONS}
              />
            ))}
          </div>
        </div>
      )}

      {/* Summary + Airline/Hotel Age Policy Disclaimer */}
      <div className="space-y-1.5 px-0.5">
        <p className="text-xs font-semibold text-[#0D2625]">
          {formatTravelerGroupSummary(group)}
        </p>
        <p className="flex items-start gap-1.5 text-[11px] text-[#486361] leading-relaxed">
          <Info className="w-3.5 h-3.5 text-[#00695C] shrink-0 mt-0.5" aria-hidden="true" />
          <span>{MINOR_AGE_POLICY_DISCLAIMER}</span>
        </p>
      </div>
    </div>
  );
}
