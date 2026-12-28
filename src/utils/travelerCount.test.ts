import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHILD_AGE_OPTIONS,
  MAX_CHILD_AGE_YEARS,
  createTravelerGroup,
  formatBabyAgeShort,
  formatTravelerGroupShort,
  formatTravelerGroupSummary,
  getTotalPeople,
  normalizeTravelerGroup,
} from './travelerCount';

test('child age options cap strictly at 12 years max', () => {
  assert.equal(MAX_CHILD_AGE_YEARS, 12);
  assert.equal(CHILD_AGE_OPTIONS[CHILD_AGE_OPTIONS.length - 1].value, 12);
  assert.equal(CHILD_AGE_OPTIONS[0].value, 1);
});

test('normalizeTravelerGroup preserves and clamps real ages for children (max 12) and babies (0-24m)', () => {
  const group = normalizeTravelerGroup({
    adults: 2,
    children: 2,
    babies: 1,
    childAges: [7, 15], // 15 must clamp to 12
    babyAgesMonths: [8],
  });

  assert.equal(group.adults, 2);
  assert.equal(group.children, 2);
  assert.equal(group.babies, 1);
  assert.deepEqual(group.childAges, [7, 12]);
  assert.deepEqual(group.babyAgesMonths, [8]);
  assert.equal(getTotalPeople(group), 5);

  // Increasing children adds default age, decreasing trims cleanly
  const expanded = normalizeTravelerGroup({ ...group, children: 3 });
  assert.equal(expanded.childAges.length, 3);
  assert.equal(expanded.childAges[2], 6);

  const shrunk = normalizeTravelerGroup({ ...expanded, children: 1 });
  assert.deepEqual(shrunk.childAges, [7]);
});

test('formatTravelerGroupSummary and formatBabyAgeShort format exact real ages in Spanish', () => {
  assert.equal(formatBabyAgeShort(0), '< 1 mes');
  assert.equal(formatBabyAgeShort(8), '8 meses');
  assert.equal(formatBabyAgeShort(12), '1 año');
  assert.equal(formatBabyAgeShort(18), '1 año y medio');
  assert.equal(formatBabyAgeShort(24), '2 años');

  const family = createTravelerGroup(2, 2, 1, [5, 11], [8]);
  assert.equal(
    formatTravelerGroupSummary(family),
    '5 personas (2 adultos · 2 niños (5 años, 11 años) · 1 bebé (8 meses))',
  );
  assert.equal(formatTravelerGroupShort(family), '5 personas (2 niños, 1 bebé)');

  const couple = createTravelerGroup(2, 0, 0);
  assert.equal(formatTravelerGroupSummary(couple), '2 personas (2 adultos)');
  assert.equal(formatTravelerGroupShort(couple), '2 personas');
});
