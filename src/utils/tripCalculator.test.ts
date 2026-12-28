import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_CITIES,
  HOTEL_DESTINATIONS,
  HOTEL_TIER_OPTIONS,
  INTERNATIONAL_CITIES,
  NATIONAL_CITIES,
} from '../data/catalog';
import {
  buildFerryBrief,
  buildFlightBrief,
  buildHotelBrief,
  buildInsuranceBrief,
  buildTransferBrief,
  calculatePlanSummary,
  formatTripDossierText,
  generateReferenceCode,
  getAvailableTransportForRoute,
  validateAdvisoryForm,
} from './tripCalculator';
import type { TripPlanItem } from '../types/travel';

test('ALL_CITIES exposes complete national and international city lists', () => {
  assert.ok(NATIONAL_CITIES.length >= 16);
  assert.ok(INTERNATIONAL_CITIES.length >= 12);
  assert.equal(ALL_CITIES.length, NATIONAL_CITIES.length + INTERNATIONAL_CITIES.length);
});

test('getAvailableTransportForRoute returns accurate transport modes per route without fake prices', () => {
  const plcMargarita = getAvailableTransportForRoute('plc', 'margarita');
  assert.ok(plcMargarita.some((t) => t.mode === 'ferry' && t.available));
  assert.ok(plcMargarita.some((t) => t.mode === 'vuelo' && t.available));
  assert.equal(plcMargarita.some((t) => t.mode === 'traslado'), false);

  const plcCcs = getAvailableTransportForRoute('plc', 'ccs');
  assert.ok(plcCcs.some((t) => t.mode === 'vuelo' && t.available));
  assert.ok(plcCcs.some((t) => t.mode === 'traslado' && t.available));

  const plcMochima = getAvailableTransportForRoute('plc', 'mochima');
  assert.equal(plcMochima.length, 1);
  assert.equal(plcMochima[0].mode, 'traslado');

  const plcMadrid = getAvailableTransportForRoute('plc', 'madrid');
  assert.equal(plcMadrid.length, 1);
  assert.equal(plcMadrid[0].mode, 'vuelo');
  assert.ok(plcMadrid[0].detail.includes('BLA'));

  assert.deepEqual(getAvailableTransportForRoute('plc', 'plc'), []);
});

test('buildFlightBrief summarizes route, dates, travelers, baggage tiers, and minor policy disclaimer', () => {
  const familyRoundTrip = buildFlightBrief({
    originCityId: 'plc',
    destinationCityId: 'madrid',
    tripType: 'ida_vuelta',
    departureDate: '2026-12-28',
    returnDate: '2027-01-06',
    adults: 2,
    children: 1,
    babies: 1,
    childAges: [9],
    babyAgesMonths: [8],
    baggage: 'bodega_doble',
    specialBaggage: true,
    cabin: 'economica',
  });

  assert.ok(familyRoundTrip.headline.includes('internacional'));
  assert.ok(familyRoundTrip.summaryLine.includes('BLA'));
  assert.ok(familyRoundTrip.summaryLine.includes('MAD'));
  assert.ok(familyRoundTrip.keyFacts.some((f) => f.value.includes('4 personas (1 niño, 1 bebé)')));
  assert.ok(familyRoundTrip.keyFacts.some((f) => f.label === 'Equipaje' && f.value.includes('2 maletas bodega') && f.value.includes('equipaje especial')));
  assert.ok(familyRoundTrip.advisoryNotes.some((n) => n.includes('Equipaje especial')));
  assert.ok(familyRoundTrip.advisoryNotes.some((n) => n.includes('aerolínea')));
});

test('buildFerryBrief reflects vehicle check-in rules, seniors, children, and babies', () => {
  const withSuvRoundTrip = buildFerryBrief({
    route: 'plc_margarita',
    tripType: 'ida_vuelta',
    departureDate: '2026-12-28',
    returnDate: '2027-01-02',
    scheduleSlot: 'manana',
    adults: 2,
    children: 1,
    babies: 1,
    childAges: [8],
    babyAgesMonths: [10],
    seniors: 1,
    seatClass: 'ejecutiva',
    vehicleType: 'suv',
  });

  assert.ok(withSuvRoundTrip.keyFacts.some((f) => f.value.includes('Camioneta / SUV')));
  assert.ok(withSuvRoundTrip.keyFacts.some((f) => f.value.includes('1 3ra edad')));
  assert.ok(withSuvRoundTrip.advisoryNotes.some((n) => n.includes('título de propiedad')));
  assert.ok(withSuvRoundTrip.advisoryNotes.some((n) => n.includes('naviera')));
});

test('buildInsuranceBrief flags Schengen compliance and senior coverage', () => {
  const seniorEu = buildInsuranceBrief({
    region: 'europa_schengen',
    days: 10,
    startDate: '2026-12-28',
    endDate: '2027-01-07',
    adults: 2,
    children: 1,
    babies: 1,
    childAges: [7],
    babyAgesMonths: [6],
    hasSenior70Plus: true,
    planTier: 'estandar',
  });

  assert.ok(seniorEu.complianceNote?.includes('Schengen'));
  assert.ok(seniorEu.keyFacts.some((f) => f.value.includes('4 personas (1 niño, 1 bebé)')));
  assert.ok(seniorEu.advisoryNotes.some((n) => n.includes('70 años')));
});

test('buildHotelBrief and buildTransferBrief include all 6 tiers, preferences, and capacity advisories', () => {
  assert.equal(HOTEL_TIER_OPTIONS.length, 6);
  assert.ok(HOTEL_DESTINATIONS.length >= 16);

  const familyHotel = buildHotelBrief({
    scope: 'nacional',
    destinationId: 'margarita',
    nights: 4,
    rooms: 1,
    adults: 3,
    children: 2,
    babies: 1,
    childAges: [7, 10],
    babyAgesMonths: [12],
    tier: 'resort',
    mealPlan: 'media_pension',
    preferences: ['frente_playa', 'familiar_ninos'],
    checkInDate: '2026-12-28',
    checkOutDate: '2027-01-01',
  });

  assert.ok(familyHotel.keyFacts.some((f) => f.value.includes('Resort 5★ / Playa Premium')));
  assert.ok(familyHotel.keyFacts.some((f) => f.value.includes('Media pensión')));
  assert.ok(familyHotel.keyFacts.some((f) => f.value.includes('Frente a la playa')));
  assert.ok(familyHotel.advisoryNotes.some((n) => n.includes('2 habitaciones')));

  const transferPlcMerida = buildTransferBrief({
    originCityId: 'plc',
    destinationCityId: 'merida',
    tripType: 'solo_ida',
    vehicleClass: 'sedan',
    adults: 3,
    children: 1,
    babies: 1,
    childAges: [9],
    babyAgesMonths: [5],
    travelDate: '2026-12-28',
    returnDate: '',
    extraLuggage: true,
  });

  assert.ok(transferPlcMerida.keyFacts.some((f) => f.value.includes('km')));
  assert.ok(transferPlcMerida.advisoryNotes.some((n) => n.includes('Minivan Familiar')));
  assert.ok(transferPlcMerida.advisoryNotes.some((n) => n.includes('silla de bebé')));
});

test('validateAdvisoryForm and formatTripDossierText produce clean price-free WhatsApp dossier', () => {
  const invalid = validateAdvisoryForm({
    fullName: 'A',
    phone: '1234',
    email: 'no-es-correo',
    adults: 2,
    childrenCount: 0,
    babiesCount: 0,
    childAges: [],
    babyAgesMonths: [],
    preferredMonth: '',
    contactChannel: 'whatsapp',
    notes: '',
  });

  assert.ok(invalid.fullName);
  assert.ok(invalid.phone);
  assert.ok(invalid.email);

  const items: TripPlanItem[] = [
    {
      id: 'item-1',
      category: 'ferry',
      categoryLabel: 'Ferris Puerto La Cruz',
      title: 'Ferry Puerto La Cruz → Punta de Piedras',
      details: ['4 personas (2 adultos · 1 niño (9 años) · 1 bebé (8 meses))'],
      createdAt: '2026-12-26T10:00:00.000Z',
    },
  ];

  const summaryStats = calculatePlanSummary(items);
  assert.equal(summaryStats.itemCount, 1);
  assert.equal(summaryStats.uniqueCategories, 1);

  const ref = generateReferenceCode(new Date('2026-12-26T12:30:00Z'));
  const dossier = formatTripDossierText(
    items,
    {
      fullName: 'Carlos Mendoza',
      phone: '+58 424-8123456',
      email: 'carlos@ejemplo.com',
      adults: 2,
      childrenCount: 1,
      babiesCount: 1,
      childAges: [9],
      babyAgesMonths: [8],
      preferredMonth: '28 dic 2026 – 2 ene 2027 (Diciembre 2026 / Enero 2027)',
      budgetPreference: 'equilibrado',
      contactChannel: 'whatsapp',
      notes: 'Preferimos salida en la mañana',
    },
    ref,
  );

  assert.ok(dossier.includes('4 personas (2 adultos · 1 niño (9 años) · 1 bebé (8 meses))'));
  assert.ok(dossier.includes('28 dic 2026 – 2 ene 2027'));
  assert.ok(dossier.includes('Equilibrio entre calidad y presupuesto'));
  assert.equal(dossier.includes('USD'), false);
  assert.equal(/\$\d/.test(dossier), false);
});
