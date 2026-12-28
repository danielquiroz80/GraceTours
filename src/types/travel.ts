export type ServiceCategory =
  | 'boleteria'
  | 'ferry'
  | 'hoteleria'
  | 'traslados'
  | 'seguros'
  | 'paquetes';

export interface ServiceBriefRow {
  label: string;
  value: string;
}

export interface ServiceBrief {
  headline: string;
  summaryLine: string;
  keyFacts: ServiceBriefRow[];
  advisoryNotes: string[];
  complianceNote?: string;
}

export interface TripPlanItem {
  id: string;
  category: ServiceCategory;
  categoryLabel: string;
  title: string;
  details: string[];
  createdAt: string;
}

export interface CityOption {
  id: string;
  name: string;
  region: string;
  scope: 'nacional' | 'internacional';
  airportCode?: string;
  hasAirport: boolean;
  hasRoadAccess: boolean;
  hasFerryPort: boolean;
  lat: number;
  lon: number;
}

export type TransportModeId = 'vuelo' | 'ferry' | 'traslado';

export interface RouteTransportOption {
  mode: TransportModeId;
  label: string;
  available: boolean;
  recommended?: boolean;
  durationLabel: string;
  detail: string;
}

export type FlightBaggageTier =
  | 'articulo_personal'
  | 'mano'
  | 'bodega'
  | 'bodega_doble';

export interface FlightConfig {
  originCityId: string;
  destinationCityId: string;
  tripType: 'ida_vuelta' | 'solo_ida';
  departureDate: string;
  returnDate: string;
  adults: number;
  children: number;
  babies: number;
  childAges: number[];
  babyAgesMonths: number[];
  baggage: FlightBaggageTier;
  specialBaggage?: boolean;
  cabin: 'economica' | 'ejecutiva';
}

export interface FerryConfig {
  route: 'plc_margarita' | 'margarita_plc';
  tripType: 'ida_vuelta' | 'solo_ida';
  departureDate: string;
  returnDate: string;
  scheduleSlot: 'manana' | 'tarde';
  adults: number;
  children: number;
  babies: number;
  childAges: number[];
  babyAgesMonths: number[];
  seniors: number;
  seatClass: 'turista' | 'ejecutiva' | 'vip';
  vehicleType: 'ninguno' | 'sedan' | 'suv' | 'pickup';
}

export type HotelTier =
  | 'economico'
  | 'posada'
  | 'apartamento'
  | 'ejecutivo'
  | 'resort'
  | 'lujo';

export type HotelMealPlan =
  | 'solo_alojamiento'
  | 'desayuno'
  | 'media_pension'
  | 'todo_incluido';

export type HotelPreferenceId =
  | 'frente_playa'
  | 'piscina'
  | 'familiar_ninos'
  | 'cancelacion_flexible'
  | 'estacionamiento';

export interface HotelConfig {
  scope: 'nacional' | 'internacional';
  destinationId: string;
  nights: number;
  rooms: number;
  adults: number;
  children: number;
  babies: number;
  childAges: number[];
  babyAgesMonths: number[];
  tier: HotelTier;
  mealPlan: HotelMealPlan;
  preferences?: HotelPreferenceId[];
  checkInDate: string;
  checkOutDate: string;
}

export interface TransferConfig {
  originCityId: string;
  destinationCityId: string;
  localPresetId?: string;
  tripType: 'solo_ida' | 'ida_vuelta';
  vehicleClass: 'sedan' | 'minivan' | 'van';
  adults: number;
  children: number;
  babies: number;
  childAges: number[];
  babyAgesMonths: number[];
  travelDate: string;
  returnDate: string;
  extraLuggage: boolean;
}

export interface InsuranceConfig {
  region: 'nacional' | 'latam' | 'usa_canada' | 'europa_schengen' | 'mundial';
  days: number;
  startDate: string;
  endDate: string;
  adults: number;
  children: number;
  babies: number;
  childAges: number[];
  babyAgesMonths: number[];
  hasSenior70Plus: boolean;
  planTier: 'esencial' | 'estandar' | 'amplia';
}

export interface TravelPackage {
  id: string;
  title: string;
  destination: string;
  scope: 'nacional' | 'internacional';
  style: 'playa' | 'aventura' | 'ciudad' | 'relax';
  durationLabel: string;
  days: number;
  nights: number;
  departureHint: string;
  imageUrl: string;
  imageAlt: string;
  summary: string;
  includes: string[];
  itinerary: { day: string; title: string; detail: string }[];
  advisorTip: string;
}

export interface RequirementItem {
  id: string;
  label: string;
  detail: string;
  mandatory: boolean;
}

export interface DestinationRequirementProfile {
  id: string;
  label: string;
  regionSummary: string;
  leadTimeAdvice: string;
  items: RequirementItem[];
}

export type BudgetPreference =
  | 'abierto'
  | 'economico'
  | 'equilibrado'
  | 'superior';

export interface AdvisoryFormData {
  fullName: string;
  phone: string;
  email: string;
  adults: number;
  childrenCount: number;
  babiesCount: number;
  childAges: number[];
  babyAgesMonths: number[];
  preferredMonth: string;
  budgetPreference?: BudgetPreference;
  contactChannel: 'whatsapp' | 'correo' | 'llamada';
  notes: string;
}

export interface AdvisoryValidationErrors {
  fullName?: string;
  phone?: string;
  email?: string;
}

export interface SubmittedDossier {
  referenceCode: string;
  submittedAt: string;
  formData: AdvisoryFormData;
  items: TripPlanItem[];
  formattedSummary: string;
}
