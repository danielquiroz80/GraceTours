import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildInternationalPhone,
  COUNTRY_DIAL_CODES,
  filterCountryDialCodes,
} from '../data/phoneCountries';

test('filterCountryDialCodes supports accent-insensitive country names, ISO codes, and dial codes', () => {
  assert.equal(COUNTRY_DIAL_CODES[0].iso, 'VE');
  assert.equal(COUNTRY_DIAL_CODES[0].dialCode, '+58');

  assert.equal(filterCountryDialCodes('espana')[0].iso, 'ES');
  assert.equal(filterCountryDialCodes('panama')[0].dialCode, '+507');
  assert.equal(filterCountryDialCodes('+57')[0].iso, 'CO');
  assert.equal(filterCountryDialCodes('58')[0].iso, 'VE');
  assert.equal(filterCountryDialCodes('').length, COUNTRY_DIAL_CODES.length);
});

test('buildInternationalPhone combines dial code and local number without duplicating prefixes', () => {
  assert.equal(buildInternationalPhone('+58', '04166056648'), '+58 04166056648');
  assert.equal(buildInternationalPhone('+34', '612 345 678'), '+34 612 345 678');
  assert.equal(buildInternationalPhone('+58', '+58 4166056648'), '+58 4166056648');
  assert.equal(buildInternationalPhone('+57', '   '), '');
});
