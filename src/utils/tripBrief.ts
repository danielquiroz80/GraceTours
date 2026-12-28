import {
  BUDGET_PREFERENCE_OPTIONS,
  HOTEL_TIER_OPTIONS,
  REQUIREMENT_PROFILES,
  SERVICE_CATEGORY_META,
} from '../data/catalog';
import { FEATURED_DESTINATIONS } from '../data/destinations';
import type {
  AdvisoryFormData,
  BudgetPreference,
  DestinationRequirementProfile,
  FerryConfig,
  FlightBaggageTier,
  HotelTier,
  ServiceCategory,
  TripPlanItem,
} from '../types/travel';
import { formatEstimatedDateRangeLabel, formatSpanishMonthYear } from './searchAndDate';
import { FLIGHT_BAGGAGE_OPTIONS, getCityById } from './tripCalculator';
import {
  createTravelerGroup,
  formatTravelerGroupSummary,
  type TravelerGroup,
} from './travelerCount';

export const SUGGEST_DESTINATION = 'sugerir';

export type BriefDateMode = '' | 'exactas' | 'mes' | 'flexible';
export type BriefStay = '' | 'corta' | 'media' | 'larga';
export type BriefReason =
  | ''
  | 'descanso'
  | 'familia'
  | 'pareja'
  | 'aventura'
  | 'trabajo'
  | 'visita';

export interface TripBrief {
  /** '' sin elegir, 'sugerir' o un id de ALL_CITIES */
  destination: string;
  originCityId: string;
  dateMode: BriefDateMode;
  startDate: string;
  endDate: string;
  /** YYYY-MM */
  month: string;
  stay: BriefStay;
  travelers: TravelerGroup;
  travelersConfirmed: boolean;
  services: ServiceCategory[];
  servicesTouched: boolean;
  ferryVehicle: FerryConfig['vehicleType'];
  hotelTier: HotelTier | '';
  baggage: FlightBaggageTier | '';
  reason: BriefReason;
  budget: BudgetPreference | '';
  name: string;
  notes: string;
}

export const EMPTY_BRIEF: TripBrief = {
  destination: '',
  originCityId: 'plc',
  dateMode: '',
  startDate: '',
  endDate: '',
  month: '',
  stay: '',
  travelers: createTravelerGroup(2, 0, 0),
  travelersConfirmed: false,
  services: [],
  servicesTouched: false,
  ferryVehicle: 'ninguno',
  hotelTier: '',
  baggage: '',
  reason: '',
  budget: '',
  name: '',
  notes: '',
};

export const REASON_LABELS: Record<Exclude<BriefReason, ''>, string> = {
  descanso: 'Descansar',
  familia: 'En familia',
  pareja: 'En pareja',
  aventura: 'Aventura',
  trabajo: 'Trabajo',
  visita: 'Visitar a alguien',
};

export const STAY_LABELS: Record<Exclude<BriefStay, ''>, string> = {
  corta: '2 a 3 noches',
  media: '4 a 6 noches',
  larga: '7 noches o más',
};

export const VEHICLE_LABELS: Record<FerryConfig['vehicleType'], string> = {
  ninguno: 'Sin vehículo',
  sedan: 'Sedán',
  suv: 'SUV',
  pickup: 'Pickup',
};

export function getSuggestedServices(destination: string): ServiceCategory[] {
  if (!destination || destination === SUGGEST_DESTINATION) return [];
  const featured = FEATURED_DESTINATIONS.find((d) => d.cityId === destination);
  if (featured) return featured.services;
  const city = getCityById(destination);
  if (city.scope === 'internacional') return ['boleteria', 'hoteleria', 'seguros'];
  return city.hasAirport ? ['boleteria', 'hoteleria'] : ['traslados', 'hoteleria'];
}

export function getBriefDestinationLabel(brief: TripBrief): string {
  if (!brief.destination) return '';
  if (brief.destination === SUGGEST_DESTINATION) return 'Que Grace me sugiera';
  return getCityById(brief.destination).name;
}

export function formatMonthKey(month: string): string {
  const [year, monthNumber] = month.split('-').map(Number);
  return year && monthNumber ? formatSpanishMonthYear(year, monthNumber - 1) : '';
}

export function getBriefDateLabel(brief: TripBrief): string {
  if (brief.dateMode === 'exactas') {
    return formatEstimatedDateRangeLabel(brief.startDate, brief.endDate);
  }
  if (brief.dateMode === 'mes' && brief.month) {
    const stay = brief.stay ? ` · ${STAY_LABELS[brief.stay]}` : '';
    return `${formatMonthKey(brief.month)}${stay}`;
  }
  if (brief.dateMode === 'flexible') return 'Fechas flexibles, busco la mejor opción';
  return '';
}

/** Detalle de cada servicio según las respuestas de seguimiento del asistente. */
export function getServiceDetail(brief: TripBrief, service: ServiceCategory): string {
  if (service === 'ferry') {
    return brief.ferryVehicle === 'ninguno'
      ? 'sin vehículo'
      : `con vehículo (${VEHICLE_LABELS[brief.ferryVehicle]})`;
  }
  if (service === 'hoteleria' && brief.hotelTier) {
    return HOTEL_TIER_OPTIONS.find((o) => o.id === brief.hotelTier)?.label ?? '';
  }
  if (service === 'boleteria' && brief.baggage) {
    return `equipaje: ${FLIGHT_BAGGAGE_OPTIONS.find((o) => o.id === brief.baggage)?.shortLabel ?? ''}`;
  }
  return '';
}

export function getRequirementProfile(
  destination: string,
): DestinationRequirementProfile | undefined {
  if (!destination || destination === SUGGEST_DESTINATION) return undefined;
  const city = getCityById(destination);
  let id = '';
  if (city.scope === 'nacional') id = 'nacional_ve';
  else if (['España', 'Portugal'].includes(city.region)) id = 'europa_schengen';
  else if (['Colombia', 'Panamá'].includes(city.region)) id = 'latam_caribe';
  else if (city.region === 'Estados Unidos') id = 'usa';
  return REQUIREMENT_PROFILES.find((p) => p.id === id);
}

export const BRIEF_STEPS = [
  { id: 'destino', label: 'Destino' },
  { id: 'fechas', label: 'Fechas' },
  { id: 'viajeros', label: 'Viajeros' },
  { id: 'servicios', label: 'Servicios' },
  { id: 'estilo', label: 'Estilo' },
  { id: 'datos', label: 'Tu nombre' },
] as const;

export type BriefStepId = (typeof BRIEF_STEPS)[number]['id'];

export function getBriefCompletion(brief: TripBrief): Record<BriefStepId, boolean> {
  return {
    destino: Boolean(brief.destination),
    fechas: Boolean(getBriefDateLabel(brief)),
    viajeros: brief.travelersConfirmed,
    servicios: brief.servicesTouched && brief.services.length > 0,
    estilo: Boolean(brief.reason || brief.budget),
    datos: brief.name.trim().length >= 3,
  };
}

export function getBriefProgress(brief: TripBrief): number {
  const done = Object.values(getBriefCompletion(brief)).filter(Boolean).length;
  return Math.round((done / BRIEF_STEPS.length) * 100);
}

export function getPendingLabels(brief: TripBrief): string[] {
  const done = getBriefCompletion(brief);
  done.servicios = brief.services.length > 0;
  return BRIEF_STEPS.filter((step) => step.id !== 'datos' && !done[step.id]).map((step) =>
    step.label.toLowerCase(),
  );
}

/** Líneas del viaje, compartidas por el asistente y por el formulario de Mi Plan. */
export function getBriefLines(brief: TripBrief, checkedReqs: string[] = []): string[] {
  const lines: string[] = [];
  const destination = getBriefDestinationLabel(brief);
  if (destination) {
    lines.push(`*Ruta:* ${getCityById(brief.originCityId).name} → ${destination}`);
  }
  const dates = getBriefDateLabel(brief);
  if (dates) lines.push(`*Fechas:* ${dates}`);
  if (brief.travelersConfirmed) {
    lines.push(`*Viajeros:* ${formatTravelerGroupSummary(brief.travelers)}`);
  }
  if (brief.services.length > 0) {
    lines.push('*Necesito cotizar:*');
    brief.services.forEach((service) => {
      const detail = getServiceDetail(brief, service);
      lines.push(`- ${SERVICE_CATEGORY_META[service].label}${detail ? ` (${detail})` : ''}`);
    });
  }
  if (brief.reason) lines.push(`*Motivo:* ${REASON_LABELS[brief.reason]}`);
  if (brief.budget) {
    const budget = BUDGET_PREFERENCE_OPTIONS.find((o) => o.id === brief.budget);
    if (budget) lines.push(`*Presupuesto:* ${budget.label}`);
  }
  const profile = getRequirementProfile(brief.destination);
  if (profile) {
    const ready = profile.items.filter((item) => checkedReqs.includes(item.id));
    if (ready.length > 0) {
      lines.push(`*Documentos listos (${ready.length} de ${profile.items.length}):*`);
      ready.forEach((item) => lines.push(`- ${item.label}`));
    }
  }
  return lines;
}

export function formatBriefMessage(
  brief: TripBrief,
  items: TripPlanItem[],
  checkedReqs: string[],
  referenceCode: string,
): string {
  const lines = [
    `Hola Grace, soy *${brief.name.trim()}*. Este es el resumen de mi viaje (${referenceCode}):`,
    '',
    ...getBriefLines(brief, checkedReqs),
  ];
  if (items.length > 0) {
    lines.push('', `*Detalle que ya configuré (${items.length}):*`);
    items.forEach((item, index) => {
      lines.push(`${index + 1}. ${item.title}`);
      item.details.forEach((detail) => lines.push(`   - ${detail}`));
    });
  }
  const pending = getPendingLabels(brief);
  if (pending.length > 0) lines.push('', `*Por definir contigo:* ${pending.join(', ')}`);
  if (brief.notes.trim()) lines.push('', `*Nota:* ${brief.notes.trim()}`);
  return lines.join('\n');
}

export function briefToFormData(brief: TripBrief): AdvisoryFormData {
  return {
    fullName: brief.name.trim(),
    phone: '',
    email: '',
    adults: brief.travelers.adults,
    childrenCount: brief.travelers.children,
    babiesCount: brief.travelers.babies,
    childAges: brief.travelers.childAges,
    babyAgesMonths: brief.travelers.babyAgesMonths,
    preferredMonth: getBriefDateLabel(brief),
    budgetPreference: brief.budget || 'abierto',
    contactChannel: 'whatsapp',
    notes: brief.notes,
  };
}
