import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDaysToIso,
  buildMonthCalendarDays,
  diffDaysIso,
  ensureValidReturnDate,
  filterSearchableOptions,
  formatEstimatedDateRangeLabel,
  formatSpanishDate,
  formatSpanishMonthYear,
  normalizeSearchText,
  parseIsoDate,
} from './searchAndDate';

test('normalizeSearchText and filterSearchableOptions support accent-insensitive multi-token search', () => {
  assert.equal(normalizeSearchText('  Mérida (VIG)  '), 'merida (vig)');

  const sample = [
    { value: 'merida', label: 'Mérida / El Vigía (VIG)', sublabel: 'Mérida, Venezuela', group: 'Venezuela', keywords: 'merida vig andes' },
    { value: 'panama', label: 'Ciudad de Panamá (PTY)', sublabel: 'Panamá', group: 'Internacionales', keywords: 'panama pty' },
    { value: 'plc', label: 'Puerto La Cruz / Barcelona (BLA)', sublabel: 'Anzoátegui, Venezuela', group: 'Venezuela', keywords: 'puerto la cruz barcelona bla' },
    { value: 'madrid', label: 'Madrid (MAD)', sublabel: 'España', group: 'Internacionales', keywords: 'madrid mad espana europa' },
  ];

  // Accent-free queries find accented cities
  assert.equal(filterSearchableOptions(sample, 'merida').length, 1);
  assert.equal(filterSearchableOptions(sample, 'panama')[0].value, 'panama');
  assert.equal(filterSearchableOptions(sample, 'espana')[0].value, 'madrid');
  // Airport codes match
  assert.equal(filterSearchableOptions(sample, 'bla')[0].value, 'plc');
  // Empty query returns full catalog
  assert.equal(filterSearchableOptions(sample, '   ').length, sample.length);
  // Multi-word search works
  assert.equal(filterSearchableOptions(sample, 'puerto anzoategui')[0].value, 'plc');
});

test('date helpers parse, add days, format in Spanish, and build Monday-first calendar grids', () => {
  assert.deepEqual(parseIsoDate('2026-08-15'), { year: 2026, month: 7, day: 15 });
  assert.equal(parseIsoDate('2026-02-31'), null);

  assert.equal(addDaysToIso('2026-08-29', 5), '2026-09-03');
  assert.equal(formatSpanishDate('2026-08-15'), '15 ago 2026');
  assert.equal(formatSpanishMonthYear(2026, 7), 'Agosto 2026');

  const august2026 = buildMonthCalendarDays(2026, 7);
  assert.equal(august2026.length % 7, 0);
  // Aug 1, 2026 is a Saturday -> Monday-first index 5
  assert.equal(august2026[5].iso, '2026-08-01');
  assert.equal(august2026[5].inCurrentMonth, true);
});

test('ensureValidReturnDate, diffDaysIso, and formatEstimatedDateRangeLabel work cleanly', () => {
  assert.equal(ensureValidReturnDate('2026-08-20', '2026-08-15', 5), '2026-08-25');
  assert.equal(ensureValidReturnDate('2026-08-10', '2026-08-18', 5), '2026-08-18');
  assert.equal(diffDaysIso('2026-12-26', '2026-12-30'), 4);
  assert.equal(diffDaysIso('2026-12-28', '2027-01-03'), 6);
  assert.equal(
    formatEstimatedDateRangeLabel('2026-12-26', '2026-12-30'),
    '26 – 30 dic 2026 (Diciembre 2026)',
  );
  assert.equal(
    formatEstimatedDateRangeLabel('2026-12-28', '2027-01-03'),
    '28 dic 2026 – 3 ene 2027 (Diciembre 2026 / Enero 2027)',
  );
  assert.equal(formatEstimatedDateRangeLabel('2027-02-14'), '14 feb 2027 (Febrero 2027)');
  assert.equal(formatEstimatedDateRangeLabel(''), '');
});
