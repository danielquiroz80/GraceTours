import {
  ALL_CITIES,
  BUDGET_PREFERENCE_OPTIONS,
  HOTEL_DESTINATIONS,
  HOTEL_MEAL_PLANS,
  HOTEL_PREFERENCE_OPTIONS,
  HOTEL_TIER_OPTIONS,
  TRANSFER_ROUTES,
} from '../data/catalog';
import type {
  AdvisoryFormData,
  AdvisoryValidationErrors,
  CityOption,
  FerryConfig,
  FlightBaggageTier,
  FlightConfig,
  HotelConfig,
  InsuranceConfig,
  RouteTransportOption,
  ServiceBrief,
  TransferConfig,
  TripPlanItem,
} from '../types/travel';
import { formatSpanishDate } from './searchAndDate';
import {
  MINOR_AGE_POLICY_DISCLAIMER,
  createTravelerGroup,
  formatTravelerGroupShort,
  formatTravelerGroupSummary,
  getTotalPeople,
} from './travelerCount';

export function getCityById(id: string): CityOption {
  return ALL_CITIES.find((c) => c.id === id) ?? ALL_CITIES[0];
}

export function computeRoadDistanceKm(origin: CityOption, dest: CityOption): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(dest.lat - origin.lat);
  const dLon = toRad(dest.lon - origin.lon);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(origin.lat)) *
      Math.cos(toRad(dest.lat)) *
      Math.sin(dLon / 2) ** 2;
  const straightKm = 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  // Road winding multiplier for Venezuela highways
  return Math.max(18, Math.round(straightKm * 1.24));
}

export function formatRoadDuration(distanceKm: number): string {
  const avgSpeedKmh = distanceKm > 120 ? 64 : 52;
  const totalMinutes = Math.max(25, Math.round((distanceKm / avgSpeedKmh) * 60));
  const hours = Math.floor(totalMinutes / 60);
  const mins = Math.round((totalMinutes % 60) / 5) * 5;
  if (hours === 0) return `${mins} min aprox.`;
  if (mins === 0) return `${hours} h aprox.`;
  if (mins === 60) return `${hours + 1} h aprox.`;
  return `${hours} h ${mins} min aprox.`;
}

export function getAvailableTransportForRoute(
  originCityId: string,
  destinationCityId: string,
): RouteTransportOption[] {
  const origin = getCityById(originCityId);
  const dest = getCityById(destinationCityId);

  if (origin.id === dest.id) {
    return [];
  }

  const options: RouteTransportOption[] = [];
  const isBothNational = origin.scope === 'nacional' && dest.scope === 'nacional';
  const isPlcMargaritaPair =
    (origin.id === 'plc' && dest.id === 'margarita') ||
    (origin.id === 'margarita' && dest.id === 'plc');
  const isCumanaMargaritaPair =
    (origin.id === 'cumana' && dest.id === 'margarita') ||
    (origin.id === 'margarita' && dest.id === 'cumana');

  // 1. Ferry availability (Puerto La Cruz / Cumaná ↔ Margarita)
  if (isPlcMargaritaPair || isCumanaMargaritaPair) {
    options.push({
      mode: 'ferry',
      label: 'Ferry marítimo (Pasajeros y vehículos)',
      available: true,
      recommended: isPlcMargaritaPair,
      durationLabel: '2 h 45 min – 4 h',
      detail: isPlcMargaritaPair
        ? 'Ruta directa Puerto La Cruz / Guanta ↔ Punta de Piedras con cupo peatonal y vehicular.'
        : 'Conexión marítima desde Sucre o Puerto La Cruz hacia Punta de Piedras, Margarita.',
    });
  }

  // 2. Flight availability
  if (origin.hasAirport && dest.hasAirport) {
    const isIntl = origin.scope === 'internacional' || dest.scope === 'internacional';
    const isInteriorToIntl =
      isIntl &&
      ((origin.scope === 'nacional' && origin.id !== 'ccs') ||
        (dest.scope === 'nacional' && dest.id !== 'ccs'));
    const isIslandSpecial =
      origin.id === 'los_roques' ||
      dest.id === 'los_roques' ||
      origin.id === 'canaima' ||
      dest.id === 'canaima';

    const distKm = computeRoadDistanceKm(origin, dest);
    const flightDuration = isIntl
      ? distKm > 4500
        ? '8 h 30 min – 12 h'
        : distKm > 2000
          ? '3 h 30 min – 6 h'
          : '2 h – 3 h 30 min'
      : isIslandSpecial
        ? '45 min – 2 h 30 min (vía CCS/PZO)'
        : '45 min – 1 h 30 min';

    const flightDetail = isInteriorToIntl
      ? `Vuelo internacional con conexión coordinada desde ${origin.airportCode} hacia ${dest.airportCode} (vía CCS, Panamá o Bogotá).`
      : isIntl
        ? `Vuelo internacional ${origin.airportCode} → ${dest.airportCode} con verificación de escalas, equipaje y requisitos migratorios.`
        : isIslandSpecial
          ? `Acceso aéreo exclusivo (${origin.airportCode} → ${dest.airportCode}) con conexión garantizada.`
          : `Vuelo nacional ${origin.airportCode} → ${dest.airportCode}${origin.id !== 'ccs' && dest.id !== 'ccs' ? ' (directo o con escala corta en CCS según día)' : ' directo'}.`;

    options.push({
      mode: 'vuelo',
      label: isIntl ? 'Vuelo aéreo internacional' : 'Vuelo aéreo nacional',
      available: true,
      recommended: isIntl || isIslandSpecial || (!isPlcMargaritaPair && distKm > 280),
      durationLabel: flightDuration,
      detail: flightDetail,
    });
  } else if (
    isBothNational &&
    (!origin.hasAirport || !dest.hasAirport) &&
    (origin.id === 'los_roques' ||
      dest.id === 'los_roques' ||
      origin.id === 'canaima' ||
      dest.id === 'canaima')
  ) {
    options.push({
      mode: 'vuelo',
      label: 'Vuelo aéreo + traslado al aeropuerto cercano',
      available: true,
      recommended: true,
      durationLabel: 'Según conexión aérea',
      detail: `Coordinamos traslado terrestre al aeropuerto más cercano y enlace aéreo hacia ${dest.name}.`,
    });
  } else if (!isBothNational) {
    const intlCity = origin.scope === 'internacional' ? origin : dest;
    const localCity = origin.scope === 'nacional' ? origin : dest;
    options.push({
      mode: 'vuelo',
      label: 'Traslado al aeropuerto + Vuelo internacional',
      available: true,
      recommended: true,
      durationLabel: 'Conexión puerta a aeropuerto + vuelo',
      detail: `Coordinamos traslado privado desde/hacia ${localCity.name} hasta el aeropuerto (BLA o CCS) + vuelo a ${intlCity.name} (${intlCity.airportCode}).`,
    });
  }

  // 3. Road transfer availability (between any 2 mainland Venezuelan cities)
  if (isBothNational && origin.hasRoadAccess && dest.hasRoadAccess) {
    const roadKm = computeRoadDistanceKm(origin, dest);
    options.push({
      mode: 'traslado',
      label: 'Traslado terrestre privado',
      available: true,
      recommended: !origin.hasAirport || !dest.hasAirport || roadKm <= 280,
      durationLabel: `${formatRoadDuration(roadKm)} · ${roadKm} km`,
      detail: `Unidad ejecutiva privada puerta a puerta desde ${origin.name} hasta ${dest.name} (Sedán, Minivan o Van).`,
    });
  } else if (
    isBothNational &&
    (origin.id === 'margarita' || dest.id === 'margarita') &&
    !isPlcMargaritaPair &&
    !isCumanaMargaritaPair
  ) {
    options.push({
      mode: 'ferry',
      label: 'Traslado a Puerto La Cruz + Ferry a Margarita',
      available: true,
      recommended: false,
      durationLabel: 'Ruta combinada terrestre + marítima',
      detail:
        'Grace coordina tu traslado terrestre hasta el terminal de Puerto La Cruz y el cruce en ferry hacia Punta de Piedras.',
    });
  }

  return options;
}

export interface FlightBaggageOptionMeta {
  id: FlightBaggageTier;
  title: string;
  shortLabel: string;
  weightSpec: string;
  includesLine: string;
  idealFor: string;
  recommended?: boolean;
}

export const FLIGHT_BAGGAGE_OPTIONS: FlightBaggageOptionMeta[] = [
  {
    id: 'articulo_personal',
    title: 'Solo bolso personal',
    shortLabel: 'Bolso personal (8 kg)',
    weightSpec: 'Hasta 8 kg · Bajo el asiento',
    includesLine: 'Mochila, cartera o morral compacto en cabina.',
    idealFor: 'Viajes cortos de 1 a 3 días o tarifa básica.',
  },
  {
    id: 'mano',
    title: 'Equipaje de mano (Carry-on)',
    shortLabel: 'Equipaje de mano (10 kg)',
    weightSpec: 'Hasta 10 kg · Compartimiento superior',
    includesLine: 'Maleta de cabina (55×40×20 cm) + bolso personal.',
    idealFor: 'Escapadas rápidas sin esperar maleta en banda.',
  },
  {
    id: 'bodega',
    title: 'Maleta en bodega (23 kg)',
    shortLabel: 'Bodega 23 kg + mano',
    weightSpec: '1 maleta 23 kg + equipaje de mano',
    includesLine: 'Equipaje facturado completo + artículo en cabina.',
    idealFor: 'Vacaciones de varios días y vuelos internacionales.',
    recommended: true,
  },
  {
    id: 'bodega_doble',
    title: '2 maletas en bodega (2 × 23 kg)',
    shortLabel: '2 maletas bodega (46 kg)',
    weightSpec: '2 maletas de 23 kg + equipaje de mano',
    includesLine: 'Doble franquicia facturada por pasajero.',
    idealFor: 'Estancias largas, compras o viajes familiares.',
  },
];

export function formatFlightBaggageSummary(
  baggage: FlightBaggageTier,
  specialBaggage?: boolean,
): string {
  const found =
    FLIGHT_BAGGAGE_OPTIONS.find((item) => item.id === baggage) ?? FLIGHT_BAGGAGE_OPTIONS[2];
  return specialBaggage
    ? `${found.shortLabel} + equipaje especial`
    : found.shortLabel;
}

export function buildFlightBrief(config: FlightConfig): ServiceBrief {
  const origin = getCityById(config.originCityId);
  const dest = getCityById(config.destinationCityId);

  const sameCity = origin.id === dest.id;
  const isIntl = origin.scope === 'internacional' || dest.scope === 'internacional';
  const bothHaveAirports = origin.hasAirport && dest.hasAirport;

  const group = createTravelerGroup(
    config.adults,
    config.children,
    config.babies,
    config.childAges,
    config.babyAgesMonths,
  );

  const notes: string[] = [];
  if (sameCity) {
    notes.push('Selecciona una ciudad de destino diferente a la de inicio para ver transportes disponibles.');
  } else {
    if (!bothHaveAirports) {
      notes.push(
        `${!origin.hasAirport ? origin.name : dest.name} no tiene aeropuerto comercial directo: Grace incluye enlace terrestre al aeropuerto más cercano.`,
      );
    }
    if (origin.id === 'plc' || dest.id === 'plc') {
      notes.push(
        'Aeropuerto José Antonio Anzoátegui (BLA) está a 25–35 min de Puerto La Cruz; podemos sumar traslado privado.',
      );
    }
    if (isIntl) {
      notes.push(
        'Grace verifica escalas seguras, vigencia de pasaporte y políticas de equipaje antes de emitir el boleto.',
      );
    } else {
      notes.push(
        'Incluye asesoría de horarios vigentes en aerolíneas nacionales y verificación de franquicia de equipaje.',
      );
    }
    if (config.specialBaggage) {
      notes.push(
        'Equipaje especial seleccionado: Grace consulta cupo, dimensiones y cargos de aerolínea para coches, instrumentos, equipo deportivo o mascota.',
      );
    }
    if (group.children > 0 || group.babies > 0) {
      notes.push(
        `${MINOR_AGE_POLICY_DISCLAIMER} También verificamos partida de nacimiento y permiso LOPNNA si aplica.`,
      );
    }
  }

  const originTag = origin.airportCode ? `${origin.name} (${origin.airportCode})` : origin.name;
  const destTag = dest.airportCode ? `${dest.name} (${dest.airportCode})` : dest.name;
  const dateText = config.departureDate
    ? `${formatSpanishDate(config.departureDate)}${config.tripType === 'ida_vuelta' && config.returnDate ? ` → ${formatSpanishDate(config.returnDate)}` : ''}`
    : 'Fechas flexibles / por definir';

  return {
    headline: sameCity
      ? 'Elige una ruta para cotizar'
      : `Vuelo ${isIntl ? 'internacional' : 'nacional'} a cotizar`,
    summaryLine: `${originTag} → ${destTag}`,
    keyFacts: [
      { label: 'Modalidad', value: config.tripType === 'ida_vuelta' ? 'Ida y vuelta' : 'Solo ida' },
      { label: 'Fechas', value: dateText },
      { label: 'Viajeros', value: formatTravelerGroupShort(group) },
      {
        label: 'Cabina',
        value: config.cabin === 'economica' ? 'Económica' : 'Ejecutiva',
      },
      {
        label: 'Equipaje',
        value: formatFlightBaggageSummary(config.baggage, config.specialBaggage),
      },
    ],
    advisoryNotes: notes,
  };
}

export function buildFerryBrief(config: FerryConfig): ServiceBrief {
  const vehicleLabels: Record<FerryConfig['vehicleType'], string> = {
    ninguno: 'Sin vehículo (solo pasajeros)',
    sedan: 'Vehículo Sedán / Compacto',
    suv: 'Camioneta / SUV',
    pickup: 'Pickup / 4x4 Grande',
  };
  const classLabels: Record<FerryConfig['seatClass'], string> = {
    turista: 'Salón Turista',
    ejecutiva: 'Salón Ejecutivo',
    vip: 'Salón VIP',
  };

  const group = createTravelerGroup(
    config.adults,
    config.children,
    config.babies,
    config.childAges,
    config.babyAgesMonths,
  );

  const routeLabel =
    config.route === 'plc_margarita'
      ? 'Puerto La Cruz → Punta de Piedras'
      : 'Punta de Piedras → Puerto La Cruz';

  const dateText = config.departureDate
    ? `${formatSpanishDate(config.departureDate)}${config.tripType === 'ida_vuelta' && config.returnDate ? ` → ${formatSpanishDate(config.returnDate)}` : ''}`
    : 'Fechas por definir';

  const notes: string[] = [
    config.vehicleType !== 'ninguno'
      ? 'Con vehículo debes presentarte en el terminal 3 horas antes de zarpar con título o carnet de circulación.'
      : 'Pasajeros sin vehículo deben llegar 2 horas antes del zarpe con cédula de identidad vigente.',
    'Grace verifica en tiempo real las salidas activas de las navieras en Puerto La Cruz y Guanta antes de confirmar tu compra.',
  ];

  if (group.children > 0 || group.babies > 0) {
    notes.push(
      'Las condiciones para niños y bebés varían según la naviera; lleva partida de nacimiento / cédula y permiso LOPNNA si viajan sin ambos padres.',
    );
  }

  return {
    headline: 'Travesía marítima a cotizar',
    summaryLine: routeLabel,
    keyFacts: [
      { label: 'Modalidad', value: config.tripType === 'ida_vuelta' ? 'Ida y vuelta' : 'Solo ida' },
      {
        label: 'Ventana',
        value: config.scheduleSlot === 'manana' ? 'Mañana (07:00 – 08:30)' : 'Tarde (01:00 – 03:00)',
      },
      { label: 'Fechas', value: dateText },
      {
        label: 'Pasajeros',
        value: `${formatTravelerGroupShort(group)}${config.seniors > 0 ? ` (${config.seniors} 3ra edad)` : ''}`,
      },
      { label: 'Salón / Vehículo', value: `${classLabels[config.seatClass]} · ${vehicleLabels[config.vehicleType]}` },
    ],
    advisoryNotes: notes,
  };
}

export function buildHotelBrief(config: HotelConfig): ServiceBrief {
  const destination =
    HOTEL_DESTINATIONS.find((d) => d.id === config.destinationId) ?? HOTEL_DESTINATIONS[0];
  const tierOption =
    HOTEL_TIER_OPTIONS.find((t) => t.id === config.tier) ?? HOTEL_TIER_OPTIONS[3];
  const mealOption =
    HOTEL_MEAL_PLANS.find((m) => m.id === config.mealPlan) ?? HOTEL_MEAL_PLANS[1];

  const nights = Math.max(1, config.nights);
  const rooms = Math.max(1, config.rooms);

  const group = createTravelerGroup(
    config.adults,
    config.children,
    config.babies,
    config.childAges,
    config.babyAgesMonths,
  );

  const prefLabels = (config.preferences ?? [])
    .map((prefId) => HOTEL_PREFERENCE_OPTIONS.find((opt) => opt.id === prefId)?.label)
    .filter((label): label is string => Boolean(label));

  const notes: string[] = [destination.advisorNote, tierOption.advisorTip];

  const seatedGuests = group.adults + group.children;
  if (seatedGuests > rooms * 3) {
    const suggestedRooms = Math.ceil(seatedGuests / 3);
    notes.push(
      `Para ${seatedGuests} huéspedes en ${rooms} habitación(es), te sugerimos considerar ${suggestedRooms} habitaciones o la categoría Apartamento / Villa familiar.`,
    );
  }

  if (config.scope === 'internacional') {
    notes.push('Incluye asesoría de ubicación, políticas de cancelación e impuestos locales antes de pagar.');
  } else {
    notes.push('Grace verifica disponibilidad vigente y opciones confirmadas directamente con hoteles y posadas en Venezuela.');
  }

  if (group.children > 0 || group.babies > 0) {
    notes.push(
      'Cada hotel maneja edades distintas para cortesía de bebé o tarifa infantil (hasta 12 años); Grace confirma cunas, camas extra y condiciones exactas según las edades indicadas.',
    );
  }

  const dateText = config.checkInDate
    ? `${formatSpanishDate(config.checkInDate)}${config.checkOutDate ? ` → ${formatSpanishDate(config.checkOutDate)}` : ''}`
    : 'Fechas por definir';

  const keyFacts = [
    { label: 'Categoría', value: tierOption.label },
    { label: 'Régimen', value: mealOption.shortLabel },
    { label: 'Estadía', value: `${nights} noche(s) · ${rooms} hab.` },
    { label: 'Fechas', value: dateText },
    { label: 'Huéspedes', value: formatTravelerGroupShort(group) },
    ...(prefLabels.length > 0 ? [{ label: 'Prioridades', value: prefLabels.join(', ') }] : []),
  ];

  return {
    headline: `Alojamiento en ${destination.name}`,
    summaryLine: `${tierOption.shortLabel} · ${nights} noche(s) · ${rooms} hab. · ${formatTravelerGroupShort(group)}`,
    keyFacts,
    advisoryNotes: notes,
  };
}

export function buildTransferBrief(config: TransferConfig): ServiceBrief {
  const vehicleLabels: Record<TransferConfig['vehicleClass'], string> = {
    sedan: 'Sedán Ejecutivo (1–3 pax)',
    minivan: 'Minivan Familiar (4–6 pax)',
    van: 'Van Turística (7–12 pax)',
  };

  const group = createTravelerGroup(
    config.adults,
    config.children,
    config.babies,
    config.childAges,
    config.babyAgesMonths,
  );
  const totalPassengers = getTotalPeople(group);

  const vehicleCapacity: Record<TransferConfig['vehicleClass'], number> = {
    sedan: 3,
    minivan: 6,
    van: 12,
  };
  const capacityNote =
    totalPassengers > vehicleCapacity[config.vehicleClass]
      ? `Con ${totalPassengers} personas recomendamos elegir ${totalPassengers <= 6 ? 'Minivan Familiar' : 'Van Turística'} para mayor comodidad.`
      : null;
  const babySeatNote =
    group.babies > 0
      ? 'Indícanos si requieres espacio adicional para coche o silla de bebé en el traslado.'
      : null;

  const dateText = config.travelDate
    ? `${formatSpanishDate(config.travelDate)}${config.tripType === 'ida_vuelta' && config.returnDate ? ` → ${formatSpanishDate(config.returnDate)}` : ''}`
    : 'Fecha por definir';

  if (config.localPresetId) {
    const preset = TRANSFER_ROUTES.find((r) => r.id === config.localPresetId);
    if (preset) {
      return {
        headline: 'Traslado privado a cotizar',
        summaryLine: preset.label,
        keyFacts: [
          { label: 'Modalidad', value: config.tripType === 'ida_vuelta' ? 'Ida y vuelta' : 'Solo ida' },
          { label: 'Recorrido', value: `${preset.distanceLabel} (${preset.durationLabel})` },
          { label: 'Unidad', value: vehicleLabels[config.vehicleClass] },
          { label: 'Fechas', value: dateText },
          { label: 'Pasajeros', value: formatTravelerGroupShort(group) },
        ],
        advisoryNotes: [
          preset.note,
          'Conductores verificados con seguimiento de puntualidad a nivel nacional.',
          ...(capacityNote ? [capacityNote] : []),
          ...(babySeatNote ? [babySeatNote] : []),
        ],
      };
    }
  }

  const origin = getCityById(config.originCityId);
  const dest = getCityById(config.destinationCityId);

  if (origin.id === dest.id) {
    return {
      headline: `Traslado local en ${origin.name}`,
      summaryLine: `Aeropuerto / terminal ↔ hotel o residencia en ${origin.name}`,
      keyFacts: [
        { label: 'Modalidad', value: config.tripType === 'ida_vuelta' ? 'Ida y vuelta' : 'Solo ida' },
        { label: 'Unidad', value: vehicleLabels[config.vehicleClass] },
        { label: 'Fechas', value: dateText },
        { label: 'Pasajeros', value: formatTravelerGroupShort(group) },
      ],
      advisoryNotes: [
        `Cobertura local aeropuerto / terminal ↔ hotel o residencia en ${origin.name}.`,
        'Monitoreo de llegada y conductores de confianza.',
        ...(capacityNote ? [capacityNote] : []),
        ...(babySeatNote ? [babySeatNote] : []),
      ],
    };
  }

  const isRoadPossible =
    origin.scope === 'nacional' &&
    dest.scope === 'nacional' &&
    origin.hasRoadAccess &&
    dest.hasRoadAccess;

  const roadKm = computeRoadDistanceKm(origin, dest);
  const durationLabel = formatRoadDuration(roadKm);

  if (!isRoadPossible) {
    return {
      headline: 'Enlace terrestre hacia aeropuerto o terminal',
      summaryLine: `${origin.name} → ${dest.name}`,
      keyFacts: [
        { label: 'Modalidad', value: config.tripType === 'ida_vuelta' ? 'Ida y vuelta' : 'Solo ida' },
        { label: 'Unidad', value: vehicleLabels[config.vehicleClass] },
        { label: 'Fechas', value: dateText },
        { label: 'Pasajeros', value: formatTravelerGroupShort(group) },
      ],
      advisoryNotes: [
        `La ruta ${origin.name} → ${dest.name} requiere cruce aéreo o marítimo. Este traslado cubre el tramo terrestre hasta el aeropuerto o terminal de ferris.`,
        'Revisa arriba las opciones de Vuelo o Ferry disponibles para completar la ruta.',
        ...(capacityNote ? [capacityNote] : []),
        ...(babySeatNote ? [babySeatNote] : []),
      ],
    };
  }

  return {
    headline: 'Traslado privado entre ciudades',
    summaryLine: `${origin.name} → ${dest.name}`,
    keyFacts: [
      { label: 'Modalidad', value: config.tripType === 'ida_vuelta' ? 'Ida y vuelta' : 'Solo ida' },
      { label: 'Recorrido', value: `${roadKm} km (${durationLabel})` },
      { label: 'Unidad', value: vehicleLabels[config.vehicleClass] },
      { label: 'Fechas', value: dateText },
      { label: 'Pasajeros', value: formatTravelerGroupShort(group) },
    ],
    advisoryNotes: [
      'Unidad privada con aire acondicionado, chofer verificado y paradas planificadas en ruta.',
      ...(config.extraLuggage ? ['Incluye previsión de espacio para equipaje adicional o voluminoso.'] : []),
      ...(capacityNote ? [capacityNote] : []),
      ...(babySeatNote ? [babySeatNote] : []),
    ],
  };
}

export function buildInsuranceBrief(config: InsuranceConfig): ServiceBrief {
  const regionLabels: Record<InsuranceConfig['region'], string> = {
    nacional: 'Venezuela (Asistencia Nacional)',
    latam: 'Latinoamérica y Caribe',
    usa_canada: 'Estados Unidos y Canadá',
    europa_schengen: 'Europa / Espacio Schengen',
    mundial: 'Mundial / Multidestino',
  };
  const tierLabels: Record<InsuranceConfig['planTier'], string> = {
    esencial: 'Esencial (médica básica)',
    estandar: 'Estándar (médica + equipaje)',
    amplia: 'Amplia (médica superior + cancelación)',
  };

  const group = createTravelerGroup(
    config.adults,
    config.children,
    config.babies,
    config.childAges,
    config.babyAgesMonths,
  );
  const days = Math.max(1, config.days);

  const complianceNote =
    config.region === 'europa_schengen'
      ? 'Cumple con el requisito obligatorio del Espacio Schengen (asistencia médica ≥ €30.000).'
      : config.region === 'usa_canada'
        ? 'Recomendado elegir plan Estándar o Amplio por el alto costo médico en EE. UU. y Canadá.'
        : undefined;

  const notes = [
    'Cobertura de emergencias médicas, asistencia 24/7 en español y orientación por pérdida de equipaje.',
  ];
  if (group.children > 0 || group.babies > 0) {
    notes.push(
      'Verificamos descuentos de plan familiar y cobertura pediátrica según las edades reales de niños y bebés.',
    );
  }
  if (config.hasSenior70Plus) {
    notes.push('Grace cotiza planes especializados con cobertura vigente para viajeros mayores de 70 años.');
  }

  const dateText = config.startDate
    ? `${formatSpanishDate(config.startDate)}${config.endDate ? ` → ${formatSpanishDate(config.endDate)}` : ''}`
    : 'Fechas por definir';

  return {
    headline: 'Asistencia de viaje a cotizar',
    summaryLine: `${regionLabels[config.region]} · ${days} día(s)`,
    keyFacts: [
      { label: 'Región', value: regionLabels[config.region] },
      { label: 'Nivel', value: tierLabels[config.planTier] },
      { label: 'Duración', value: `${days} día(s) (${dateText})` },
      { label: 'Viajeros', value: formatTravelerGroupShort(group) },
      ...(config.hasSenior70Plus ? [{ label: 'Plan senior', value: 'Incluye mayor de 70 años' }] : []),
    ],
    advisoryNotes: notes,
    complianceNote,
  };
}

export function calculatePlanSummary(items: TripPlanItem[]): {
  itemCount: number;
  uniqueCategories: number;
} {
  return {
    itemCount: items.length,
    uniqueCategories: new Set(items.map((item) => item.category)).size,
  };
}

export function validateAdvisoryForm(data: AdvisoryFormData): AdvisoryValidationErrors {
  const errors: AdvisoryValidationErrors = {};
  const trimmedName = data.fullName.trim();
  const trimmedPhone = data.phone.trim();
  const trimmedEmail = data.email.trim();

  if (trimmedName.length < 3) {
    errors.fullName = 'Ingresa tu nombre y apellido para personalizar la asesoría.';
  }

  const digitsOnly = trimmedPhone.replace(/\D/g, '');
  if (digitsOnly.length < 10 || digitsOnly.length > 15) {
    errors.phone = 'Ingresa un número de WhatsApp o teléfono válido (ej. +58 04166056648).';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(trimmedEmail)) {
    errors.email = 'Ingresa un correo electrónico válido para enviarte tu cotización.';
  }

  return errors;
}

export function generateReferenceCode(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const suffix = String((now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds()) % 9000 + 1000);
  return `GT-${y}${m}${d}-${suffix}`;
}

export function formatTripDossierText(
  items: TripPlanItem[],
  formData: AdvisoryFormData,
  referenceCode: string,
  assistantLines: string[] = [],
): string {
  const channelLabel =
    formData.contactChannel === 'whatsapp'
      ? 'WhatsApp'
      : formData.contactChannel === 'correo'
        ? 'Correo electrónico'
        : 'Llamada telefónica';

  const travelerGroup = createTravelerGroup(
    formData.adults,
    formData.childrenCount,
    formData.babiesCount,
    formData.childAges,
    formData.babyAgesMonths,
  );

  const budgetOption = formData.budgetPreference
    ? BUDGET_PREFERENCE_OPTIONS.find((opt) => opt.id === formData.budgetPreference)
    : undefined;

  const lines: string[] = [
    `SOLICITUD DE COTIZACIÓN Y ASESORÍA — GRACE TOURS (${referenceCode})`,
    `Viajero: ${formData.fullName.trim()}`,
    `Teléfono / WhatsApp: ${formData.phone.trim()}`,
    `Correo: ${formData.email.trim()}`,
    `Viajeros: ${formatTravelerGroupSummary(travelerGroup)}`,
    `Canal preferido: ${channelLabel}`,
  ];

  if (formData.preferredMonth.trim()) {
    lines.push(`Fecha o mes estimado: ${formData.preferredMonth.trim()}`);
  }

  if (budgetOption && budgetOption.id !== 'abierto') {
    lines.push(`Enfoque de presupuesto: ${budgetOption.label}`);
  }

  if (assistantLines.length > 0) {
    lines.push('', 'RESPUESTAS DEL ASISTENTE:', ...assistantLines);
  }

  lines.push('');
  if (items.length > 0) {
    lines.push(`SERVICIOS CONFIGURADOS PARA COTIZAR (${items.length}):`);
    items.forEach((item, idx) => {
      lines.push(`${idx + 1}. [${item.categoryLabel}] ${item.title}`);
      item.details.forEach((detail) => {
        lines.push(`   - ${detail}`);
      });
    });
    lines.push('');
    lines.push(
      'Solicitud lista para verificación de disponibilidad y tarifas reales vigentes con Grace Tours.',
    );
  } else {
    lines.push('SERVICIOS: Consulta general de acompañamiento y asesoría de viaje.');
  }

  if (formData.notes.trim()) {
    lines.push('');
    lines.push(`Comentarios adicionales: ${formData.notes.trim()}`);
  }

  return lines.join('\n');
}
