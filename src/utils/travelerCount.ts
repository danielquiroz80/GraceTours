export interface TravelerGroup {
  adults: number;
  children: number;
  babies: number;
  /** Exact age in years for each child (1 to 12 years max) */
  childAges: number[];
  /** Exact age in months for each baby (0 to 24 months) */
  babyAgesMonths: number[];
}

export const MAX_CHILD_AGE_YEARS = 12;
export const MIN_CHILD_AGE_YEARS = 1;
export const DEFAULT_CHILD_AGE_YEARS = 6;

export const MAX_BABY_AGE_MONTHS = 24;
export const DEFAULT_BABY_AGE_MONTHS = 12;

export const CHILD_AGE_OPTIONS: { value: number; label: string }[] = Array.from(
  { length: MAX_CHILD_AGE_YEARS - MIN_CHILD_AGE_YEARS + 1 },
  (_, idx) => {
    const years = MIN_CHILD_AGE_YEARS + idx;
    return { value: years, label: years === 1 ? '1 año' : `${years} años` };
  },
);

export const BABY_AGE_OPTIONS: { value: number; label: string }[] = [
  { value: 0, label: 'Menos de 1 mes' },
  { value: 1, label: '1 mes' },
  { value: 2, label: '2 meses' },
  { value: 3, label: '3 meses' },
  { value: 4, label: '4 meses' },
  { value: 5, label: '5 meses' },
  { value: 6, label: '6 meses' },
  { value: 7, label: '7 meses' },
  { value: 8, label: '8 meses' },
  { value: 9, label: '9 meses' },
  { value: 10, label: '10 meses' },
  { value: 11, label: '11 meses' },
  { value: 12, label: '1 año (12 meses)' },
  { value: 18, label: '1 año y medio (18 meses)' },
  { value: 24, label: '2 años (24 meses)' },
];

export const MINOR_AGE_POLICY_DISCLAIMER =
  'La edad que define la tarifa de bebé, niño (hasta 12 años) o adulto depende de las políticas de cada aerolínea, naviera u hotel. Indica la edad real de cada menor para cotizarte con precisión.';

export function createTravelerGroup(
  adults = 2,
  children = 0,
  babies = 0,
  childAges: number[] = [],
  babyAgesMonths: number[] = [],
): TravelerGroup {
  return normalizeTravelerGroup({
    adults,
    children,
    babies,
    childAges,
    babyAgesMonths,
  });
}

export function resizeAgeList(
  current: number[],
  targetLength: number,
  defaultVal: number,
  minVal: number,
  maxVal: number,
): number[] {
  const safeLen = Math.max(0, Math.floor(targetLength) || 0);
  const next: number[] = [];
  for (let i = 0; i < safeLen; i++) {
    const existing = current[i];
    const raw = typeof existing === 'number' && !Number.isNaN(existing) ? existing : defaultVal;
    next.push(Math.min(maxVal, Math.max(minVal, Math.floor(raw))));
  }
  return next;
}

export function normalizeTravelerGroup(
  input: Partial<TravelerGroup>,
  maxTotalPeople = 20,
): TravelerGroup {
  const safeMax = Math.max(1, Math.floor(maxTotalPeople) || 20);
  const adults = Math.min(safeMax, Math.max(1, Math.floor(input.adults ?? 1) || 1));
  const remainingAfterAdults = Math.max(0, safeMax - adults);
  const children = Math.min(
    Math.min(10, remainingAfterAdults),
    Math.max(0, Math.floor(input.children ?? 0) || 0),
  );
  const remainingAfterChildren = Math.max(0, remainingAfterAdults - children);
  const babies = Math.min(
    Math.min(6, remainingAfterChildren),
    Math.max(0, Math.floor(input.babies ?? 0) || 0),
  );

  return {
    adults,
    children,
    babies,
    childAges: resizeAgeList(
      input.childAges ?? [],
      children,
      DEFAULT_CHILD_AGE_YEARS,
      MIN_CHILD_AGE_YEARS,
      MAX_CHILD_AGE_YEARS,
    ),
    babyAgesMonths: resizeAgeList(
      input.babyAgesMonths ?? [],
      babies,
      DEFAULT_BABY_AGE_MONTHS,
      0,
      MAX_BABY_AGE_MONTHS,
    ),
  };
}

export function getTotalPeople(group: Pick<TravelerGroup, 'adults' | 'children' | 'babies'>): number {
  return Math.max(1, (group.adults || 0) + (group.children || 0) + (group.babies || 0));
}

export function formatBabyAgeShort(months: number): string {
  const clamped = Math.min(MAX_BABY_AGE_MONTHS, Math.max(0, Math.floor(months) || 0));
  if (clamped === 0) return '< 1 mes';
  if (clamped === 1) return '1 mes';
  if (clamped < 12) return `${clamped} meses`;
  if (clamped === 12) return '1 año';
  if (clamped === 18) return '1 año y medio';
  if (clamped === 24) return '2 años';
  return `${clamped} meses`;
}

export function formatChildAgeShort(years: number): string {
  const clamped = Math.min(MAX_CHILD_AGE_YEARS, Math.max(MIN_CHILD_AGE_YEARS, Math.floor(years) || DEFAULT_CHILD_AGE_YEARS));
  return clamped === 1 ? '1 año' : `${clamped} años`;
}

export function formatTravelerGroupSummary(group: TravelerGroup): string {
  const normalized = normalizeTravelerGroup(group);
  const total = getTotalPeople(normalized);
  const parts: string[] = [
    `${normalized.adults} ${normalized.adults === 1 ? 'adulto' : 'adultos'}`,
  ];

  if (normalized.children > 0) {
    const agesList = normalized.childAges.map(formatChildAgeShort).join(', ');
    parts.push(
      `${normalized.children} ${normalized.children === 1 ? 'niño' : 'niños'} (${agesList})`,
    );
  }

  if (normalized.babies > 0) {
    const agesList = normalized.babyAgesMonths.map(formatBabyAgeShort).join(', ');
    parts.push(
      `${normalized.babies} ${normalized.babies === 1 ? 'bebé' : 'bebés'} (${agesList})`,
    );
  }

  const totalLabel = `${total} ${total === 1 ? 'persona' : 'personas'}`;
  return `${totalLabel} (${parts.join(' · ')})`;
}

export function formatTravelerGroupShort(group: TravelerGroup): string {
  const normalized = normalizeTravelerGroup(group);
  const total = getTotalPeople(normalized);
  const totalLabel = `${total} ${total === 1 ? 'persona' : 'personas'}`;
  const extras: string[] = [];
  if (normalized.children > 0) {
    extras.push(`${normalized.children} ${normalized.children === 1 ? 'niño' : 'niños'}`);
  }
  if (normalized.babies > 0) {
    extras.push(`${normalized.babies} ${normalized.babies === 1 ? 'bebé' : 'bebés'}`);
  }
  if (extras.length === 0) return totalLabel;
  return `${totalLabel} (${extras.join(', ')})`;
}
