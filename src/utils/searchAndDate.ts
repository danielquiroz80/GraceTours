export interface SearchableOption {
  value: string;
  label: string;
  sublabel?: string;
  group?: string;
  keywords?: string;
}

const SPANISH_MONTHS = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

const SPANISH_MONTHS_SHORT = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

export const SPANISH_WEEKDAYS_SHORT = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'];

export function normalizeSearchText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function filterSearchableOptions<T extends SearchableOption>(
  options: T[],
  query: string,
): T[] {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return options;

  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
  return options.filter((opt) => {
    const haystack = normalizeSearchText(
      [opt.label, opt.sublabel ?? '', opt.group ?? '', opt.keywords ?? ''].join(' '),
    );
    return tokens.every((token) => haystack.includes(token));
  });
}

export function parseIsoDate(
  iso: string,
): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1; // 0-indexed
  const day = Number(match[3]);
  const check = new Date(year, month, day);
  if (
    check.getFullYear() !== year ||
    check.getMonth() !== month ||
    check.getDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

export function toIsoDate(year: number, month: number, day: number): string {
  const d = new Date(year, month, day);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}

export function getTodayIso(now: Date = new Date()): string {
  return toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
}

export function addDaysToIso(iso: string, days: number): string {
  const parsed = parseIsoDate(iso);
  if (!parsed) return iso;
  return toIsoDate(parsed.year, parsed.month, parsed.day + days);
}

export function formatSpanishDate(iso: string): string {
  const parsed = parseIsoDate(iso);
  if (!parsed) return 'Seleccionar fecha';
  return `${parsed.day} ${SPANISH_MONTHS_SHORT[parsed.month]} ${parsed.year}`;
}

export function formatSpanishMonthYear(year: number, month: number): string {
  const normalized = new Date(year, month, 1);
  return `${SPANISH_MONTHS[normalized.getMonth()]} ${normalized.getFullYear()}`;
}

export function getSpanishMonthNames(): string[] {
  return SPANISH_MONTHS;
}

export interface CalendarDayCell {
  iso: string;
  day: number;
  inCurrentMonth: boolean;
}

export function buildMonthCalendarDays(year: number, month: number): CalendarDayCell[] {
  const firstOfMonth = new Date(year, month, 1);
  // Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6
  const startOffset = (firstOfMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

  const cells: CalendarDayCell[] = [];
  for (let i = 0; i < totalCells; i++) {
    const dayOffset = i - startOffset + 1;
    const dateObj = new Date(year, month, dayOffset);
    cells.push({
      iso: toIsoDate(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate()),
      day: dateObj.getDate(),
      inCurrentMonth: dateObj.getMonth() === month,
    });
  }
  return cells;
}

export function ensureValidReturnDate(
  departureIso: string,
  currentReturnIso: string,
  defaultGapDays = 5,
): string {
  if (!parseIsoDate(departureIso)) return currentReturnIso;
  if (!parseIsoDate(currentReturnIso) || currentReturnIso < departureIso) {
    return addDaysToIso(departureIso, defaultGapDays);
  }
  return currentReturnIso;
}

export function diffDaysIso(startIso: string, endIso: string): number {
  const start = parseIsoDate(startIso);
  const end = parseIsoDate(endIso);
  if (!start || !end) return 0;
  const startUtc = Date.UTC(start.year, start.month, start.day);
  const endUtc = Date.UTC(end.year, end.month, end.day);
  return Math.round((endUtc - startUtc) / (1000 * 60 * 60 * 24));
}

export function formatEstimatedDateRangeLabel(
  startIso: string,
  endIso?: string,
): string {
  const start = parseIsoDate(startIso);
  if (!start) return '';
  const end = endIso ? parseIsoDate(endIso) : null;

  const startMonthLabel = formatSpanishMonthYear(start.year, start.month);

  if (!end || endIso === startIso) {
    return `${formatSpanishDate(startIso)} (${startMonthLabel})`;
  }

  const endMonthLabel = formatSpanishMonthYear(end.year, end.month);
  if (start.year === end.year && start.month === end.month) {
    return `${start.day} – ${end.day} ${SPANISH_MONTHS_SHORT[start.month]} ${start.year} (${startMonthLabel})`;
  }

  return `${formatSpanishDate(startIso)} – ${formatSpanishDate(endIso!)} (${startMonthLabel} / ${endMonthLabel})`;
}
