import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  BedDouble,
  Car,
  Check,
  Info,
  Minus,
  Plane,
  Plus,
  ShieldCheck,
  Ship,
} from 'lucide-react';
import {
  HOTEL_DESTINATIONS,
  HOTEL_MEAL_PLANS,
  HOTEL_PREFERENCE_OPTIONS,
  HOTEL_TIER_OPTIONS,
  INTERNATIONAL_CITIES,
  NATIONAL_CITIES,
  SERVICE_CATEGORY_META,
  TRANSFER_ROUTES,
} from '../data/catalog';
import type {
  FerryConfig,
  FlightConfig,
  HotelConfig,
  HotelPreferenceId,
  InsuranceConfig,
  RouteTransportOption,
  ServiceCategory,
  TransferConfig,
  TripPlanItem,
} from '../types/travel';
import {
  addDaysToIso,
  diffDaysIso,
  formatEstimatedDateRangeLabel,
  formatSpanishDate,
  getTodayIso,
  type SearchableOption,
} from '../utils/searchAndDate';
import {
  handleLiquidPointerLeave,
  handleLiquidPointerMove,
} from '../utils/liquidSpotlight';
import {
  FLIGHT_BAGGAGE_OPTIONS,
  buildFerryBrief,
  buildFlightBrief,
  buildHotelBrief,
  buildInsuranceBrief,
  buildTransferBrief,
  formatFlightBaggageSummary,
  getAvailableTransportForRoute,
  getCityById,
} from '../utils/tripCalculator';
import {
  createTravelerGroup,
  formatTravelerGroupSummary,
  type TravelerGroup,
} from '../utils/travelerCount';
import { BaggageSizeIcon } from './BaggageSizeIcon';
import { DateRangePickerField } from './DateRangePickerField';
import { LiquidSelect, type LiquidSelectOption } from './LiquidSelect';
import { RevealOnScroll } from './RevealOnScroll';
import { SearchableSelect } from './SearchableSelect';
import { TravelerCountSelector } from './TravelerCountSelector';

interface ServiceConfiguratorProps {
  activeTab: Exclude<ServiceCategory, 'paquetes'>;
  onTabChange: (tab: Exclude<ServiceCategory, 'paquetes'>) => void;
  onAddItem: (item: Omit<TripPlanItem, 'id' | 'createdAt'>) => void;
  onOpenPlan: () => void;
  planCount: number;
  onDateSummaryChange?: (summary: string) => void;
  onTravelerGroupChange?: (group: TravelerGroup) => void;
}

const TABS: {
  id: Exclude<ServiceCategory, 'paquetes'>;
  label: string;
  icon: typeof Plane;
}[] = [
  { id: 'boleteria', label: 'Rutas y Vuelos', icon: Plane },
  { id: 'ferry', label: 'Ferris PLC', icon: Ship },
  { id: 'hoteleria', label: 'Hotelería', icon: BedDouble },
  { id: 'traslados', label: 'Traslados', icon: Car },
  { id: 'seguros', label: 'Seguros', icon: ShieldCheck },
];

const CITY_SEARCH_OPTIONS: SearchableOption[] = [
  ...NATIONAL_CITIES.map((city) => ({
    value: city.id,
    label: `${city.name}${city.airportCode ? ` (${city.airportCode})` : ''}`,
    sublabel: city.region,
    group: `Venezuela (${NATIONAL_CITIES.length} ciudades)`,
    keywords: `${city.name} ${city.airportCode ?? ''} ${city.region} venezuela nacional`,
  })),
  ...INTERNATIONAL_CITIES.map((city) => ({
    value: city.id,
    label: `${city.name}${city.airportCode ? ` (${city.airportCode})` : ''}`,
    sublabel: city.region,
    group: `Internacionales (${INTERNATIONAL_CITIES.length} destinos)`,
    keywords: `${city.name} ${city.airportCode ?? ''} ${city.region} internacional`,
  })),
];

const NATIONAL_HOTEL_OPTIONS: SearchableOption[] = HOTEL_DESTINATIONS.filter(
  (dest) => dest.scope === 'nacional',
).map((dest) => ({
  value: dest.id,
  label: dest.name,
  sublabel: dest.region,
  group: 'Venezuela (Hotelería Nacional)',
  keywords: `${dest.name} ${dest.region} nacional venezuela`,
}));

const INTERNATIONAL_HOTEL_OPTIONS: SearchableOption[] = HOTEL_DESTINATIONS.filter(
  (dest) => dest.scope === 'internacional',
).map((dest) => ({
  value: dest.id,
  label: dest.name,
  sublabel: dest.region,
  group: 'Destinos Internacionales (Asesoría)',
  keywords: `${dest.name} ${dest.region} internacional`,
}));

function getTransportIcon(mode: RouteTransportOption['mode']) {
  if (mode === 'ferry') return Ship;
  if (mode === 'traslado') return Car;
  return Plane;
}

export function ServiceConfigurator({
  activeTab,
  onTabChange,
  onAddItem,
  onOpenPlan,
  planCount,
  onDateSummaryChange,
  onTravelerGroupChange,
}: ServiceConfiguratorProps) {
  const [justAddedMessage, setJustAddedMessage] = useState<string | null>(null);
  const todayIso = useMemo(() => getTodayIso(), []);

  function syncDateSelection(startDate: string, endDate?: string) {
    if (!onDateSummaryChange) return;
    const label = formatEstimatedDateRangeLabel(startDate, endDate);
    onDateSummaryChange(label);
  }

  function syncTravelers(group: TravelerGroup) {
    if (onTravelerGroupChange) {
      onTravelerGroupChange(group);
    }
  }

  // Sliding Liquid Glass Pill Lens measurement for the 5 service tabs
  const tabListRef = useRef<HTMLDivElement>(null);
  const tabButtonRefs = useRef<Partial<Record<ServiceCategory, HTMLButtonElement | null>>>({});
  const [lensStyle, setLensStyle] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
    ready: boolean;
  }>({ left: 0, top: 0, width: 0, height: 0, ready: false });

  useLayoutEffect(() => {
    const updateLens = () => {
      const btn = tabButtonRefs.current[activeTab];
      if (!btn) return;
      setLensStyle({
        left: btn.offsetLeft,
        top: btn.offsetTop,
        width: btn.offsetWidth,
        height: btn.offsetHeight,
        ready: true,
      });
    };
    updateLens();
    const listEl = tabListRef.current;
    let observer: ResizeObserver | null = null;
    if (listEl && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(updateLens);
      observer.observe(listEl);
    }
    window.addEventListener('resize', updateLens);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateLens);
    };
  }, [activeTab]);

  useEffect(() => {
    const btn = tabButtonRefs.current[activeTab];
    if (!btn) return;
    const rafId = window.requestAnimationFrame(() => {
      setLensStyle({
        left: btn.offsetLeft,
        top: btn.offsetTop,
        width: btn.offsetWidth,
        height: btn.offsetHeight,
        ready: true,
      });
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [activeTab]);

  // Flight & Route state (dates start empty so calendar opens on current system date)
  const [flight, setFlight] = useState<FlightConfig>(() => ({
    originCityId: 'plc',
    destinationCityId: 'margarita',
    tripType: 'ida_vuelta',
    departureDate: '',
    returnDate: '',
    adults: 2,
    children: 0,
    babies: 0,
    childAges: [],
    babyAgesMonths: [],
    baggage: 'bodega',
    specialBaggage: false,
    cabin: 'economica',
  }));

  // Ferry state
  const [ferry, setFerry] = useState<FerryConfig>(() => ({
    route: 'plc_margarita',
    tripType: 'ida_vuelta',
    departureDate: '',
    returnDate: '',
    scheduleSlot: 'manana',
    adults: 2,
    children: 0,
    babies: 0,
    childAges: [],
    babyAgesMonths: [],
    seniors: 0,
    seatClass: 'ejecutiva',
    vehicleType: 'ninguno',
  }));

  // Hotel state
  const [hotel, setHotel] = useState<HotelConfig>(() => ({
    scope: 'nacional',
    destinationId: 'margarita',
    nights: 3,
    rooms: 1,
    adults: 2,
    children: 0,
    babies: 0,
    childAges: [],
    babyAgesMonths: [],
    tier: 'ejecutivo',
    mealPlan: 'desayuno',
    preferences: [],
    checkInDate: '',
    checkOutDate: '',
  }));

  const hotelSearchOptions = useMemo(
    () =>
      hotel.scope === 'internacional'
        ? [...INTERNATIONAL_HOTEL_OPTIONS, ...NATIONAL_HOTEL_OPTIONS]
        : [...NATIONAL_HOTEL_OPTIONS, ...INTERNATIONAL_HOTEL_OPTIONS],
    [hotel.scope],
  );

  const selectedHotelDestination = useMemo(
    () => HOTEL_DESTINATIONS.find((d) => d.id === hotel.destinationId) ?? HOTEL_DESTINATIONS[0],
    [hotel.destinationId],
  );

  function toggleHotelPreference(prefId: HotelPreferenceId) {
    setHotel((h) => {
      const current = h.preferences ?? [];
      const next = current.includes(prefId)
        ? current.filter((p) => p !== prefId)
        : [...current, prefId];
      return { ...h, preferences: next };
    });
  }

  // Transfer state
  const [transfer, setTransfer] = useState<TransferConfig>(() => ({
    originCityId: 'plc',
    destinationCityId: 'ccs',
    localPresetId: undefined,
    tripType: 'ida_vuelta',
    vehicleClass: 'sedan',
    adults: 2,
    children: 0,
    babies: 0,
    childAges: [],
    babyAgesMonths: [],
    travelDate: '',
    returnDate: '',
    extraLuggage: false,
  }));

  // Insurance state
  const [insurance, setInsurance] = useState<InsuranceConfig>({
    region: 'europa_schengen',
    days: 10,
    startDate: '',
    endDate: '',
    adults: 2,
    children: 0,
    babies: 0,
    childAges: [],
    babyAgesMonths: [],
    hasSenior70Plus: false,
    planTier: 'estandar',
  });

  const availableRouteTransports = useMemo(
    () => getAvailableTransportForRoute(flight.originCityId, flight.destinationCityId),
    [flight.originCityId, flight.destinationCityId],
  );

  const availableTransferTransports = useMemo(
    () => getAvailableTransportForRoute(transfer.originCityId, transfer.destinationCityId),
    [transfer.originCityId, transfer.destinationCityId],
  );

  const hasFlightOnRoute = availableRouteTransports.some((opt) => opt.mode === 'vuelo');
  const roadOnlyRouteOption = !hasFlightOnRoute
    ? availableRouteTransports.find((opt) => opt.mode === 'traslado')
    : undefined;

  const flightBrief = useMemo(() => buildFlightBrief(flight), [flight]);
  const ferryBrief = useMemo(() => buildFerryBrief(ferry), [ferry]);
  const hotelBrief = useMemo(() => buildHotelBrief(hotel), [hotel]);
  const transferBrief = useMemo(() => buildTransferBrief(transfer), [transfer]);
  const insuranceBrief = useMemo(() => buildInsuranceBrief(insurance), [insurance]);

  const currentBrief =
    activeTab === 'boleteria'
      ? !hasFlightOnRoute && roadOnlyRouteOption
        ? {
            headline: `Traslado ${getCityById(flight.originCityId).name} → ${getCityById(flight.destinationCityId).name}`,
            summaryLine: `Ruta terrestre directa · ${roadOnlyRouteOption.durationLabel}`,
            keyFacts: [
              { label: 'Origen', value: getCityById(flight.originCityId).name },
              { label: 'Destino', value: getCityById(flight.destinationCityId).name },
              { label: 'Modalidad', value: 'Traslado terrestre privado' },
              { label: 'Duración aprox.', value: roadOnlyRouteOption.durationLabel },
            ],
            advisoryNotes: [
              roadOnlyRouteOption.detail,
              'Esta ruta no tiene vuelo comercial directo; puedes configurarla en la pestaña de Traslados con un clic.',
            ],
          }
        : flightBrief
      : activeTab === 'ferry'
        ? ferryBrief
        : activeTab === 'hoteleria'
          ? hotelBrief
          : activeTab === 'traslados'
            ? transferBrief
            : insuranceBrief;

  const isSameFlightCity =
    activeTab === 'boleteria' && flight.originCityId === flight.destinationCityId;

  function triggerAddedFeedback(label: string) {
    setJustAddedMessage(label);
  }

  function switchFromRouteToMode(
    mode: RouteTransportOption['mode'],
    originCityId: string,
    destinationCityId: string,
  ) {
    setJustAddedMessage(null);
    if (mode === 'ferry') {
      setFerry((f) => ({
        ...f,
        route: originCityId === 'margarita' ? 'margarita_plc' : 'plc_margarita',
        tripType: flight.tripType,
        departureDate: flight.departureDate || f.departureDate,
        returnDate: flight.returnDate || f.returnDate,
        adults: Math.max(1, flight.adults),
        children: flight.children,
        babies: flight.babies,
        childAges: [...flight.childAges],
        babyAgesMonths: [...flight.babyAgesMonths],
      }));
      onTabChange('ferry');
      return;
    }

    if (mode === 'traslado') {
      setTransfer((t) => ({
        ...t,
        originCityId,
        destinationCityId,
        localPresetId: undefined,
        tripType: flight.tripType,
        adults: Math.max(1, flight.adults),
        children: flight.children,
        babies: flight.babies,
        childAges: [...flight.childAges],
        babyAgesMonths: [...flight.babyAgesMonths],
        travelDate: flight.departureDate || t.travelDate,
        returnDate: flight.returnDate || t.returnDate,
      }));
      onTabChange('traslados');
      return;
    }

    setFlight((f) => ({
      ...f,
      originCityId,
      destinationCityId,
    }));
    onTabChange('boleteria');
  }

  function handleAddCurrentService() {
    if (activeTab === 'boleteria') {
      if (flight.originCityId === flight.destinationCityId) return;
      if (!hasFlightOnRoute) {
        switchFromRouteToMode('traslado', flight.originCityId, flight.destinationCityId);
        return;
      }
      const origin = getCityById(flight.originCityId);
      const dest = getCityById(flight.destinationCityId);
      const isIntl = origin.scope === 'internacional' || dest.scope === 'internacional';
      const originLabel = origin.airportCode ? `${origin.name} (${origin.airportCode})` : origin.name;
      const destLabel = dest.airportCode ? `${dest.name} (${dest.airportCode})` : dest.name;
      const title = `Vuelo ${originLabel} → ${destLabel} (${isIntl ? 'Internacional' : 'Nacional'})`;
      const flightGroup = createTravelerGroup(
        flight.adults,
        flight.children,
        flight.babies,
        flight.childAges,
        flight.babyAgesMonths,
      );
      const flightDateText = flight.departureDate
        ? `Salida: ${formatSpanishDate(flight.departureDate)}${flight.tripType === 'ida_vuelta' && flight.returnDate ? ` / Regreso: ${formatSpanishDate(flight.returnDate)}` : ''}`
        : 'Fechas por definir';
      onAddItem({
        category: 'boleteria',
        categoryLabel: SERVICE_CATEGORY_META.boleteria.label,
        title,
        details: [
          `${flight.tripType === 'ida_vuelta' ? 'Ida y vuelta' : 'Solo ida'} · ${flightDateText}`,
          `${formatTravelerGroupSummary(flightGroup)} · Cabina ${flight.cabin === 'economica' ? 'Económica' : 'Ejecutiva'}`,
          `Equipaje: ${formatFlightBaggageSummary(flight.baggage, flight.specialBaggage)}`,
        ],
      });
      triggerAddedFeedback(title);
      return;
    }

    if (activeTab === 'ferry') {
      const routeName =
        ferry.route === 'plc_margarita'
          ? 'Ferry Puerto La Cruz → Punta de Piedras'
          : 'Ferry Punta de Piedras → Puerto La Cruz';
      const vehicleMap: Record<FerryConfig['vehicleType'], string> = {
        ninguno: 'Sin vehículo (solo pasajeros)',
        sedan: 'Con vehículo Sedán / Compacto',
        suv: 'Con Camioneta / SUV',
        pickup: 'Con Pickup / 4x4 Grande',
      };
      const classMap: Record<FerryConfig['seatClass'], string> = {
        turista: 'Turista',
        ejecutiva: 'Ejecutiva',
        vip: 'VIP',
      };
      const ferryGroup = createTravelerGroup(
        ferry.adults,
        ferry.children,
        ferry.babies,
        ferry.childAges,
        ferry.babyAgesMonths,
      );
      const ferryDateText = ferry.departureDate
        ? `Salida: ${formatSpanishDate(ferry.departureDate)}${ferry.tripType === 'ida_vuelta' && ferry.returnDate ? ` / Retorno: ${formatSpanishDate(ferry.returnDate)}` : ''}`
        : 'Fechas por definir';
      onAddItem({
        category: 'ferry',
        categoryLabel: SERVICE_CATEGORY_META.ferry.label,
        title: routeName,
        details: [
          `${ferry.tripType === 'ida_vuelta' ? 'Ida y vuelta' : 'Solo ida'} · Horario preferido: ${ferry.scheduleSlot === 'manana' ? 'Mañana (07:00 – 08:30)' : 'Tarde (01:00 – 03:00)'}`,
          `${formatTravelerGroupSummary(ferryGroup)}${ferry.seniors > 0 ? ` · Incluye ${ferry.seniors} tercera edad` : ''} · Clase ${classMap[ferry.seatClass]}`,
          `${vehicleMap[ferry.vehicleType]} · ${ferryDateText}`,
        ],
      });
      triggerAddedFeedback(routeName);
      return;
    }

    if (activeTab === 'hoteleria') {
      const dest = HOTEL_DESTINATIONS.find((d) => d.id === hotel.destinationId) ?? HOTEL_DESTINATIONS[0];
      const tierOption = HOTEL_TIER_OPTIONS.find((t) => t.id === hotel.tier) ?? HOTEL_TIER_OPTIONS[3];
      const mealOption = HOTEL_MEAL_PLANS.find((m) => m.id === hotel.mealPlan) ?? HOTEL_MEAL_PLANS[1];
      const prefLabels = (hotel.preferences ?? [])
        .map((id) => HOTEL_PREFERENCE_OPTIONS.find((opt) => opt.id === id)?.label)
        .filter((label): label is string => Boolean(label));

      const hotelGroup = createTravelerGroup(
        hotel.adults,
        hotel.children,
        hotel.babies,
        hotel.childAges,
        hotel.babyAgesMonths,
      );
      const hotelDateText = hotel.checkInDate
        ? `${formatSpanishDate(hotel.checkInDate)}${hotel.checkOutDate ? ` → ${formatSpanishDate(hotel.checkOutDate)}` : ''}`
        : 'Fechas por definir';
      const title = `Hotelería en ${dest.name}`;
      onAddItem({
        category: 'hoteleria',
        categoryLabel: SERVICE_CATEGORY_META.hoteleria.label,
        title,
        details: [
          `${hotel.nights} noche(s) · ${hotel.rooms} habitación(es) · ${formatTravelerGroupSummary(hotelGroup)}`,
          `Categoría: ${tierOption.label} · Régimen: ${mealOption.shortLabel}`,
          ...(prefLabels.length > 0 ? [`Preferencias: ${prefLabels.join(', ')}`] : []),
          `Estadía estimada: ${hotelDateText}`,
        ],
      });
      triggerAddedFeedback(title);
      return;
    }

    if (activeTab === 'traslados') {
      const preset = transfer.localPresetId
        ? TRANSFER_ROUTES.find((r) => r.id === transfer.localPresetId)
        : undefined;
      const origin = getCityById(transfer.originCityId);
      const dest = getCityById(transfer.destinationCityId);
      const vehicleMap: Record<TransferConfig['vehicleClass'], string> = {
        sedan: 'Sedán Ejecutivo (1–3 pax)',
        minivan: 'Minivan Familiar (4–6 pax)',
        van: 'Van Turística (7–12 pax)',
      };
      const transferGroup = createTravelerGroup(
        transfer.adults,
        transfer.children,
        transfer.babies,
        transfer.childAges,
        transfer.babyAgesMonths,
      );
      const transferDateText = transfer.travelDate
        ? `${formatSpanishDate(transfer.travelDate)}${transfer.tripType === 'ida_vuelta' && transfer.returnDate ? ` / Regreso: ${formatSpanishDate(transfer.returnDate)}` : ''}`
        : 'Fecha por definir';
      const routeTitle = preset
        ? preset.label
        : origin.id === dest.id
          ? `Urbano / Aeropuerto en ${origin.name}`
          : `${origin.name} → ${dest.name}`;
      const title = `Traslado: ${routeTitle}`;
      onAddItem({
        category: 'traslados',
        categoryLabel: SERVICE_CATEGORY_META.traslados.label,
        title,
        details: [
          `${transfer.tripType === 'ida_vuelta' ? 'Ida y vuelta' : 'Solo ida'} · ${transferDateText}`,
          `${vehicleMap[transfer.vehicleClass]} · ${formatTravelerGroupSummary(transferGroup)}`,
          transfer.extraLuggage ? 'Incluye espacio para equipaje adicional' : 'Equipaje estándar incluido',
        ],
      });
      triggerAddedFeedback(title);
      return;
    }

    const regionLabels: Record<InsuranceConfig['region'], string> = {
      nacional: 'Venezuela (Nacional)',
      latam: 'Latinoamérica y Caribe',
      usa_canada: 'EE. UU. y Canadá',
      europa_schengen: 'Europa / Espacio Schengen',
      mundial: 'Cobertura Mundial',
    };
    const tierLabels: Record<InsuranceConfig['planTier'], string> = {
      esencial: 'Plan Esencial',
      estandar: 'Plan Estándar Recomendado',
      amplia: 'Plan Cobertura Amplia',
    };
    const insGroup = createTravelerGroup(
      insurance.adults,
      insurance.children,
      insurance.babies,
      insurance.childAges,
      insurance.babyAgesMonths,
    );
    const insDateText = insurance.startDate
      ? ` · ${formatSpanishDate(insurance.startDate)}${insurance.endDate ? ` → ${formatSpanishDate(insurance.endDate)}` : ''}`
      : '';
    const title = `Seguro de viaje — ${regionLabels[insurance.region]}`;
    onAddItem({
      category: 'seguros',
      categoryLabel: SERVICE_CATEGORY_META.seguros.label,
      title,
      details: [
        `${insurance.days} día(s)${insDateText} · ${formatTravelerGroupSummary(insGroup)}`,
        `${tierLabels[insurance.planTier]} · ${insurance.hasSenior70Plus ? 'Incluye viajero mayor de 70 años' : 'Viajeros menores de 70 años'}`,
        ...(insuranceBrief.complianceNote ? [insuranceBrief.complianceNote] : []),
      ],
    });
    triggerAddedFeedback(title);
  }

  return (
    <section
      id="planificador"
      className="scroll-mt-20 md:scroll-mt-24 py-14 lg:py-20 bg-transparent border-b border-white/60"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealOnScroll variant="blur-rise">
          {/* Centered Section Heading */}
          <div className="max-w-2xl mx-auto text-center mb-8 sm:mb-10">
            <p className="text-sm font-semibold text-[#00695C] mb-2">
              01. Planificador interactivo
            </p>
            <h2 className="font-display text-balance text-3xl sm:text-4xl font-semibold tracking-tight text-[#0D2625]">
              Arma tu viaje antes de hablar con tu asesora
            </h2>
            <p className="text-base text-[#486361] mt-3 leading-relaxed">
              Busca cualquier ciudad, selecciona tus fechas con facilidad y agrega lo que necesitas a tu plan.
              Grace recibe todo organizado para confirmarte tarifas reales y acompañarte en la compra.
            </p>
          </div>
        </RevealOnScroll>

        {/* Centered Liquid Glass Service Tab Strip with Sliding Glass Lens */}
        <RevealOnScroll variant="zoom" delayMs={50} className="flex justify-center mb-8">
            <div
              ref={tabListRef}
              role="tablist"
              aria-label="Servicios para configurar"
              className="relative liquid-glass-rail flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 p-1.5 rounded-2xl w-full sm:w-fit"
            >
              {lensStyle.ready && (
                <span
                  aria-hidden="true"
                  className="liquid-glass-lens pointer-events-none absolute left-0 top-0 rounded-xl z-0"
                  style={{
                    width: `${lensStyle.width}px`,
                    height: `${lensStyle.height}px`,
                    transform: `translate3d(${lensStyle.left}px, ${lensStyle.top}px, 0)`,
                    transition:
                      'transform 380ms cubic-bezier(0.22, 1.25, 0.36, 1), width 320ms cubic-bezier(0.16, 1, 0.3, 1), height 320ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                />
              )}
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const selected = activeTab === tab.id;
                const iconAnim = selected
                  ? tab.id === 'boleteria'
                    ? 'animate-plane-glide'
                    : tab.id === 'ferry'
                      ? 'animate-ship-bob'
                      : 'animate-icon-float'
                  : '';
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabButtonRefs.current[tab.id] = el;
                    }}
                    role="tab"
                    type="button"
                    aria-selected={selected}
                    aria-controls={`panel-${tab.id}`}
                    id={`tab-${tab.id}`}
                    onClick={() => {
                      onTabChange(tab.id);
                      setJustAddedMessage(null);
                    }}
                    className={`relative z-10 inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-semibold rounded-xl transition-colors duration-200 whitespace-nowrap flex-1 sm:flex-initial cursor-pointer active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] ${
                      selected
                        ? `${lensStyle.ready ? '' : 'liquid-glass-lens '}text-[#00695C]`
                        : 'text-[#486361] hover:text-[#0D2625] hover:bg-white/40'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${iconAnim}`} aria-hidden="true" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </RevealOnScroll>

          {/* Unified Liquid Glass Configurator Workspace (No overflow-hidden so combobox/calendar popovers never clip) */}
          <RevealOnScroll variant="rise" delayMs={90}>
            <div
              role="tabpanel"
              id={`panel-${activeTab}`}
              aria-labelledby={`tab-${activeTab}`}
              className="liquid-glass-surface rounded-3xl"
            >
            <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#0D2625]/10">
              {/* Left 7 cols: Interactive Controls */}
              <div key={activeTab} className="lg:col-span-7 p-5 sm:p-8 animate-glass-panel">
                <div className="mb-6 pb-4 border-b border-[#0D2625]/10 text-center sm:text-left">
                  <h3 className="text-xl font-semibold text-[#0D2625]">
                    {SERVICE_CATEGORY_META[activeTab].label}
                  </h3>
                  <p className="text-sm text-[#486361] mt-1">
                    {SERVICE_CATEGORY_META[activeTab].description}
                  </p>
                </div>

              {/* TAB 1: RUTAS Y BOLETERÍA */}
              {activeTab === 'boleteria' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-3 items-end">
                    <SearchableSelect
                      id="flight-origin"
                      label="Ciudad de inicio"
                      value={flight.originCityId}
                      options={CITY_SEARCH_OPTIONS}
                      placeholder="Buscar origen (ej. Puerto La Cruz, Caracas)..."
                      onChange={(val) => setFlight((f) => ({ ...f, originCityId: val }))}
                    />

                    <button
                      type="button"
                      aria-label="Invertir ciudad de inicio y destino"
                      title="Invertir ruta"
                      onClick={() =>
                        setFlight((f) => ({
                          ...f,
                          originCityId: f.destinationCityId,
                          destinationCityId: f.originCityId,
                        }))
                      }
                      className="group h-11 w-full sm:w-11 inline-flex items-center justify-center gap-2 rounded-xl border border-[#0D2625]/14 bg-white/80 hover:bg-[#E6F3F0] text-[#00695C] transition-all duration-200 active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
                    >
                      <ArrowLeftRight
                        className="w-4 h-4 transition-transform duration-300 group-hover:rotate-180"
                        aria-hidden="true"
                      />
                      <span className="text-xs font-semibold sm:hidden">Invertir ruta</span>
                    </button>

                    <SearchableSelect
                      id="flight-destination"
                      label="Ciudad de destino"
                      value={flight.destinationCityId}
                      options={CITY_SEARCH_OPTIONS}
                      placeholder="Buscar destino (ej. Margarita, Madrid)..."
                      onChange={(val) => setFlight((f) => ({ ...f, destinationCityId: val }))}
                    />
                  </div>

                  {isSameFlightCity ? (
                    <p role="alert" className="text-sm text-[#A63A2B] font-medium">
                      La ciudad de inicio y la de destino son iguales. Selecciona otra ciudad para ver el transporte disponible.
                    </p>
                  ) : (
                    <div
                      aria-live="polite"
                      className="liquid-glass-tint rounded-xl p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="text-xs font-semibold text-[#00695C]">
                          Transporte disponible en esta ruta ({availableRouteTransports.length}{' '}
                          {availableRouteTransports.length === 1 ? 'opción' : 'opciones'})
                        </p>
                        <span className="text-xs text-[#486361]">
                          {getCityById(flight.originCityId).name} → {getCityById(flight.destinationCityId).name}
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        {availableRouteTransports.map((option, idx) => {
                          const ModeIcon = getTransportIcon(option.mode);
                          const isFlightMode = option.mode === 'vuelo';
                          const modeAnim =
                            option.mode === 'vuelo'
                              ? 'animate-plane-glide'
                              : option.mode === 'ferry'
                                ? 'animate-ship-bob'
                                : 'animate-icon-float';
                          return (
                            <div
                              key={`${flight.originCityId}-${flight.destinationCityId}-${option.mode}-${option.label}`}
                              style={{ animationDelay: `${idx * 75}ms` }}
                              className="animate-card-enter flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-white/85 backdrop-blur-sm border border-white/80 shadow-[0_4px_14px_-8px_rgba(0,77,67,0.14)] transition-all duration-200 hover:bg-white hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-12px_rgba(0,77,67,0.22)]"
                            >
                              <div className="flex items-start gap-3 min-w-0">
                                <div className="liquid-glass-icon w-9 h-9 rounded-lg text-[#00695C] flex items-center justify-center shrink-0 mt-0.5">
                                  <ModeIcon className={`w-4 h-4 ${modeAnim}`} aria-hidden="true" />
                                </div>
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                                    <span className="text-sm font-semibold text-[#0D2625]">
                                      {option.label}
                                    </span>
                                    {option.recommended && (
                                      <span className="text-xs font-semibold text-[#00695C]">
                                        · Recomendado
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-xs text-[#486361] mt-0.5 leading-relaxed">
                                    {option.detail}
                                  </p>
                                  <p className="text-xs text-[#0D2625] mt-1 font-mono-tabular">
                                    {option.durationLabel}
                                  </p>
                                </div>
                              </div>

                              <div className="shrink-0">
                                {isFlightMode ? (
                                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00695C] whitespace-nowrap">
                                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                    Configurando abajo
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      switchFromRouteToMode(
                                        option.mode,
                                        flight.originCityId,
                                        flight.destinationCityId,
                                      )
                                    }
                                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#00695C] bg-[#E6F3F0] hover:bg-[#D4ECE6] rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
                                  >
                                    <span>
                                      {option.mode === 'ferry'
                                        ? 'Configurar Ferry'
                                        : 'Configurar Traslado'}
                                    </span>
                                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {hasFlightOnRoute && !isSameFlightCity && (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <p className="text-sm font-semibold text-[#0D2625]">
                          Configurar boleto aéreo para esta ruta
                        </p>
                        <div className="flex items-center gap-1 p-1 bg-[#EFF4F4] rounded-lg">
                          <button
                            type="button"
                            onClick={() => setFlight((f) => ({ ...f, tripType: 'ida_vuelta' }))}
                            className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                              flight.tripType === 'ida_vuelta'
                                ? 'bg-white text-[#00695C] shadow-xs'
                                : 'text-[#486361] hover:text-[#0D2625]'
                            }`}
                          >
                            Ida y vuelta
                          </button>
                          <button
                            type="button"
                            onClick={() => setFlight((f) => ({ ...f, tripType: 'solo_ida' }))}
                            className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                              flight.tripType === 'solo_ida'
                                ? 'bg-white text-[#00695C] shadow-xs'
                                : 'text-[#486361] hover:text-[#0D2625]'
                            }`}
                          >
                            Solo ida
                          </button>
                        </div>
                      </div>

                      <DateRangePickerField
                        id="flight-dates"
                        label={
                          flight.tripType === 'ida_vuelta'
                            ? 'Fechas de viaje (salida y regreso en un solo calendario)'
                            : 'Fecha tentativa de salida'
                        }
                        mode={flight.tripType === 'ida_vuelta' ? 'range' : 'single'}
                        startDate={flight.departureDate}
                        endDate={flight.returnDate}
                        startLabel="Salida"
                        endLabel="Regreso"
                        minDate={todayIso}
                        onChange={({ startDate, endDate }) => {
                          setFlight((f) => ({
                            ...f,
                            departureDate: startDate,
                            returnDate: f.tripType === 'ida_vuelta' ? endDate : '',
                          }));
                          syncDateSelection(startDate, flight.tripType === 'ida_vuelta' ? endDate : '');
                        }}
                      />

                      <TravelerCountSelector
                        idPrefix="flight"
                        value={{
                          adults: flight.adults,
                          children: flight.children,
                          babies: flight.babies,
                          childAges: flight.childAges,
                          babyAgesMonths: flight.babyAgesMonths,
                        }}
                        maxTotalPeople={15}
                        onChange={(next) => {
                          setFlight((f) => ({
                            ...f,
                            adults: next.adults,
                            children: next.children,
                            babies: next.babies,
                            childAges: next.childAges,
                            babyAgesMonths: next.babyAgesMonths,
                          }));
                          syncTravelers(next);
                        }}
                      />

                      {/* Interactive 4-Tier Visual Baggage Selector */}
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p id="flight-baggage-label" className="text-sm font-medium text-[#0D2625]">
                            Equipaje por pasajero
                          </p>
                          <span className="text-xs font-medium text-[#00695C]">
                            {formatFlightBaggageSummary(flight.baggage, flight.specialBaggage)}
                          </span>
                        </div>

                        <div
                          role="radiogroup"
                          aria-labelledby="flight-baggage-label"
                          className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                        >
                          {FLIGHT_BAGGAGE_OPTIONS.map((option) => {
                            const isSelected = flight.baggage === option.id;

                            return (
                              <button
                                key={option.id}
                                type="button"
                                role="radio"
                                aria-checked={isSelected}
                                onClick={() =>
                                  setFlight((f) => ({ ...f, baggage: option.id }))
                                }
                                onMouseMove={handleLiquidPointerMove}
                                onMouseLeave={handleLiquidPointerLeave}
                                className={`liquid-spotlight liquid-card-interactive liquid-tilt-card text-left p-3.5 rounded-2xl border cursor-pointer flex flex-col justify-between gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] ${
                                  isSelected
                                    ? 'bg-gradient-to-br from-[#DDF3EF]/90 via-[#EBF5F3]/80 to-white/90 border-[#00695C]/45 ring-1 ring-[#00695C]/25 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.96),0_12px_26px_-14px_rgba(0,105,92,0.28)]'
                                    : 'bg-gradient-to-br from-white/88 via-white/75 to-[#EBF5F3]/70 border-white/90 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.98),0_10px_22px_-16px_rgba(0,77,67,0.22)] hover:border-[#00695C]/30'
                                }`}
                              >
                                <div>
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-start gap-3 min-w-0">
                                      <span
                                        className={`liquid-glass-icon w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-300 ${
                                          isSelected
                                            ? 'text-[#00695C] scale-105'
                                            : 'text-[#395755]'
                                        }`}
                                      >
                                        <BaggageSizeIcon tier={option.id} className="w-8 h-8" />
                                      </span>
                                      <div className="min-w-0">
                                        <span className="block text-sm font-semibold text-[#0D2625] leading-snug">
                                          {option.title}
                                        </span>
                                        <span className="mt-0.5 block text-[11px] font-medium text-[#00695C]">
                                          {option.weightSpec}
                                          {option.recommended ? ' · Más elegida' : ''}
                                        </span>
                                      </div>
                                    </div>
                                    <span
                                      aria-hidden="true"
                                      className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 border transition-colors ${
                                        isSelected
                                          ? 'bg-[#00695C] border-[#00695C] text-white'
                                          : 'border-[#0D2625]/25 bg-white/80'
                                      }`}
                                    >
                                      {isSelected && <Check className="w-3 h-3 animate-check-pop" />}
                                    </span>
                                  </div>
                                  <p className="text-xs text-[#486361] mt-2 leading-snug">
                                    {option.includesLine}
                                  </p>
                                </div>
                                <p className="pt-2 border-t border-[#0D2625]/8 text-[11px] text-[#486361] leading-snug">
                                  <span className="font-medium text-[#0D2625]">Ideal:</span> {option.idealFor}
                                </p>
                              </button>
                            );
                          })}
                        </div>

                        <label className="flex items-start gap-2.5 rounded-xl bg-white/75 border border-white/90 px-3.5 py-2.5 text-xs sm:text-sm text-[#0D2625] cursor-pointer hover:bg-white/95 transition-colors">
                          <input
                            type="checkbox"
                            checked={Boolean(flight.specialBaggage)}
                            onChange={(e) =>
                              setFlight((f) => ({ ...f, specialBaggage: e.target.checked }))
                            }
                            className="w-4 h-4 mt-0.5 rounded accent-[#00695C] shrink-0 cursor-pointer"
                          />
                          <span>
                            <strong className="font-semibold">Equipaje especial:</strong> coche de bebé, instrumento musical, equipo deportivo o mascota en cabina/bodega.
                          </span>
                        </label>

                        <p className="flex items-start gap-1.5 text-[11px] text-[#486361] leading-relaxed">
                          <Info className="w-3.5 h-3.5 text-[#00695C] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>
                            Las medidas y kilos incluidos varían según aerolínea y tarifa; Grace verifica la franquicia exacta antes de emitir tu boleto.
                          </span>
                        </p>
                      </div>

                      {/* Styled Cabin Selector */}
                      <div className="max-w-sm">
                        <LiquidSelect<FlightConfig['cabin']>
                          id="flight-cabin"
                          label="Cabina preferida"
                          value={flight.cabin}
                          onChange={(val) => setFlight((f) => ({ ...f, cabin: val }))}
                          options={
                            [
                              {
                                value: 'economica',
                                label: 'Económica',
                                description: 'Tarifa estándar en cabina principal',
                              },
                              {
                                value: 'ejecutiva',
                                label: 'Ejecutiva / Business',
                                description: 'Asiento preferencial, prioridad y mayor franquicia',
                              },
                            ] as LiquidSelectOption<FlightConfig['cabin']>[]
                          }
                        />
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* TAB 2: FERRIS PUERTO LA CRUZ */}
              {activeTab === 'ferry' && (
                <div className="space-y-5">
                  <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
                    <div className="grid grid-cols-2 sm:flex items-center gap-1 p-1 bg-[#EFF4F4] rounded-lg w-full sm:w-fit">
                      <button
                        type="button"
                        onClick={() => setFerry((f) => ({ ...f, route: 'plc_margarita' }))}
                        className={`px-2.5 sm:px-3.5 py-2 sm:py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors text-center cursor-pointer ${
                          ferry.route === 'plc_margarita'
                            ? 'bg-white text-[#00695C] shadow-xs'
                            : 'text-[#486361] hover:text-[#0D2625]'
                        }`}
                      >
                        Puerto La Cruz → Margarita
                      </button>
                      <button
                        type="button"
                        onClick={() => setFerry((f) => ({ ...f, route: 'margarita_plc' }))}
                        className={`px-2.5 sm:px-3.5 py-2 sm:py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors text-center cursor-pointer ${
                          ferry.route === 'margarita_plc'
                            ? 'bg-white text-[#00695C] shadow-xs'
                            : 'text-[#486361] hover:text-[#0D2625]'
                        }`}
                      >
                        Margarita → Puerto La Cruz
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:flex items-center gap-1 p-1 bg-[#EFF4F4] rounded-lg w-full sm:w-fit">
                      <button
                        type="button"
                        onClick={() => setFerry((f) => ({ ...f, tripType: 'ida_vuelta' }))}
                        className={`px-3 sm:px-3.5 py-2 sm:py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors text-center whitespace-nowrap cursor-pointer ${
                          ferry.tripType === 'ida_vuelta'
                            ? 'bg-white text-[#00695C] shadow-xs'
                            : 'text-[#486361] hover:text-[#0D2625]'
                        }`}
                      >
                        Ida y vuelta
                      </button>
                      <button
                        type="button"
                        onClick={() => setFerry((f) => ({ ...f, tripType: 'solo_ida' }))}
                        className={`px-3 sm:px-3.5 py-2 sm:py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors text-center whitespace-nowrap cursor-pointer ${
                          ferry.tripType === 'solo_ida'
                            ? 'bg-white text-[#00695C] shadow-xs'
                            : 'text-[#486361] hover:text-[#0D2625]'
                        }`}
                      >
                        Solo ida
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <LiquidSelect<FerryConfig['vehicleType']>
                      id="ferry-vehicle"
                      label="¿Embarcas vehículo?"
                      value={ferry.vehicleType}
                      onChange={(val) => setFerry((f) => ({ ...f, vehicleType: val }))}
                      options={[
                        {
                          value: 'ninguno',
                          label: 'Sin vehículo (solo pasajeros)',
                          description: 'Embarque peatonal · 2 h antes',
                        },
                        {
                          value: 'sedan',
                          label: 'Vehículo Sedán / Compacto',
                          description: 'Automóvil estándar · 3 h antes',
                        },
                        {
                          value: 'suv',
                          label: 'Camioneta / SUV',
                          description: 'Vehículo familiar o mediano · 3 h antes',
                        },
                        {
                          value: 'pickup',
                          label: 'Pickup / 4x4 Grande',
                          description: 'Cabina doble o todoterreno · 3 h antes',
                        },
                      ]}
                    />

                    <LiquidSelect<FerryConfig['seatClass']>
                      id="ferry-class"
                      label="Clase de pasajero"
                      value={ferry.seatClass}
                      onChange={(val) => setFerry((f) => ({ ...f, seatClass: val }))}
                      options={[
                        {
                          value: 'turista',
                          label: 'Salón Turista',
                          description: 'Butacas climatizadas en cubierta general',
                        },
                        {
                          value: 'ejecutiva',
                          label: 'Salón Ejecutivo',
                          description: 'Mayor comodidad y espacio entre asientos',
                        },
                        {
                          value: 'vip',
                          label: 'Salón VIP',
                          description: 'Área preferencial con atención diferenciada',
                        },
                      ]}
                    />
                  </div>

                  <TravelerCountSelector
                    idPrefix="ferry"
                    value={{
                      adults: ferry.adults,
                      children: ferry.children,
                      babies: ferry.babies,
                      childAges: ferry.childAges,
                      babyAgesMonths: ferry.babyAgesMonths,
                    }}
                    maxTotalPeople={15}
                    onChange={(next) => {
                      setFerry((f) => ({
                        ...f,
                        adults: next.adults,
                        children: next.children,
                        babies: next.babies,
                        childAges: next.childAges,
                        babyAgesMonths: next.babyAgesMonths,
                        seniors: Math.min(f.seniors, next.adults),
                      }));
                      syncTravelers(next);
                    }}
                  />

                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#F4F8F8] border border-[#0D2625]/10 px-3.5 py-2.5">
                    <div>
                      <p id="ferry-seniors-label" className="text-sm font-medium text-[#0D2625]">
                        ¿Cuántos de los adultos son tercera edad?
                      </p>
                      <p className="text-xs text-[#486361]">
                        Incluidos dentro de los adultos seleccionados (tarifa preferencial naviera).
                      </p>
                    </div>
                    <div
                      role="group"
                      aria-labelledby="ferry-seniors-label"
                      className="inline-flex items-center gap-1 bg-white rounded-lg border border-[#0D2625]/15 p-1"
                    >
                      <button
                        type="button"
                        aria-label="Reducir adultos de tercera edad"
                        disabled={ferry.seniors <= 0}
                        onClick={() =>
                          setFerry((f) => ({ ...f, seniors: Math.max(0, f.seniors - 1) }))
                        }
                        className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#0D2625] hover:bg-[#EFF4F4] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <Minus className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <span
                        aria-live="polite"
                        className="w-8 text-center text-sm font-semibold text-[#0D2625] tabular-nums"
                      >
                        {ferry.seniors}
                      </span>
                      <button
                        type="button"
                        aria-label="Aumentar adultos de tercera edad"
                        disabled={ferry.seniors >= ferry.adults}
                        onClick={() =>
                          setFerry((f) => ({ ...f, seniors: Math.min(f.adults, f.seniors + 1) }))
                        }
                        className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#0D2625] hover:bg-[#EFF4F4] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
                    <div className="sm:col-span-5">
                      <LiquidSelect<FerryConfig['scheduleSlot']>
                        id="ferry-slot"
                        label="Ventana de zarpe"
                        value={ferry.scheduleSlot}
                        onChange={(val) => setFerry((f) => ({ ...f, scheduleSlot: val }))}
                        options={[
                          {
                            value: 'manana',
                            label: 'Mañana (07:00 – 08:30)',
                            description: 'Zarpe matutino recomendado',
                          },
                          {
                            value: 'tarde',
                            label: 'Tarde (01:00 – 03:00)',
                            description: 'Zarpe vespertino',
                          },
                        ]}
                      />
                    </div>
                    <div className="sm:col-span-7">
                      <DateRangePickerField
                        id="ferry-dates"
                        label={
                          ferry.tripType === 'ida_vuelta'
                            ? 'Fechas de zarpe (salida y retorno)'
                            : 'Fecha de zarpe'
                        }
                        mode={ferry.tripType === 'ida_vuelta' ? 'range' : 'single'}
                        startDate={ferry.departureDate}
                        endDate={ferry.returnDate}
                        startLabel="Zarpe"
                        endLabel="Retorno"
                        minDate={todayIso}
                        onChange={({ startDate, endDate }) => {
                          setFerry((f) => ({
                            ...f,
                            departureDate: startDate,
                            returnDate: f.tripType === 'ida_vuelta' ? endDate : '',
                          }));
                          syncDateSelection(startDate, ferry.tripType === 'ida_vuelta' ? endDate : '');
                        }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: HOTELERÍA */}
              {activeTab === 'hoteleria' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 sm:flex items-center gap-1 p-1 bg-[#EFF4F4] rounded-lg w-full sm:w-fit">
                    <button
                      type="button"
                      onClick={() =>
                        setHotel((h) => ({ ...h, scope: 'nacional', destinationId: 'margarita' }))
                      }
                      className={`px-2.5 sm:px-3.5 py-2 sm:py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors text-center cursor-pointer ${
                        hotel.scope === 'nacional'
                          ? 'bg-white text-[#00695C] shadow-xs'
                          : 'text-[#486361] hover:text-[#0D2625]'
                      }`}
                    >
                      Hotelería Nacional (Venezuela)
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setHotel((h) => ({ ...h, scope: 'internacional', destinationId: 'intl_madrid' }))
                      }
                      className={`px-2.5 sm:px-3.5 py-2 sm:py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors text-center cursor-pointer ${
                        hotel.scope === 'internacional'
                          ? 'bg-white text-[#00695C] shadow-xs'
                          : 'text-[#486361] hover:text-[#0D2625]'
                      }`}
                    >
                      Asesoría Internacional
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <SearchableSelect
                      id="hotel-dest"
                      label="Destino"
                      value={hotel.destinationId}
                      options={hotelSearchOptions}
                      placeholder="Buscar destino de hotel..."
                      onChange={(nextId) => {
                        const matched = HOTEL_DESTINATIONS.find((d) => d.id === nextId);
                        setHotel((h) => ({
                          ...h,
                          destinationId: nextId,
                          scope: matched?.scope ?? h.scope,
                        }));
                      }}
                    />

                    <DateRangePickerField
                      id="hotel-dates"
                      label="Fechas de estadía (entrada y salida)"
                      mode="range"
                      startDate={hotel.checkInDate}
                      endDate={hotel.checkOutDate}
                      startLabel="Entrada"
                      endLabel="Salida"
                      minDate={todayIso}
                      onChange={({ startDate, endDate }) => {
                        const computedNights =
                          startDate && endDate ? Math.max(1, diffDaysIso(startDate, endDate)) : hotel.nights;
                        setHotel((h) => ({
                          ...h,
                          checkInDate: startDate,
                          checkOutDate: endDate,
                          nights: computedNights,
                        }));
                        syncDateSelection(startDate, endDate);
                      }}
                    />
                  </div>

                  {/* Upgraded 6-Category Interactive Selector */}
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                      <p id="hotel-tier-label" className="text-sm font-medium text-[#0D2625]">
                        Categoría preferida
                      </p>
                      <span className="text-xs text-[#486361]">
                        Estilo de alojamiento en {selectedHotelDestination.name}
                      </span>
                    </div>

                    <div
                      role="radiogroup"
                      aria-labelledby="hotel-tier-label"
                      className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                    >
                      {HOTEL_TIER_OPTIONS.map((option) => {
                        const isSelected = hotel.tier === option.id;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            onClick={() => setHotel((h) => ({ ...h, tier: option.id }))}
                            onMouseMove={handleLiquidPointerMove}
                            onMouseLeave={handleLiquidPointerLeave}
                            className={`liquid-spotlight liquid-card-interactive liquid-tilt-card text-left p-3.5 rounded-2xl cursor-pointer flex flex-col justify-between gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] ${
                              isSelected
                                ? 'liquid-glass-tint border-[#00695C]/50 ring-1 ring-[#00695C]/25'
                                : 'liquid-glass-surface'
                            }`}
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <span className="block text-sm font-semibold text-[#0D2625] leading-snug">
                                    {option.label}
                                  </span>
                                  <span className="mt-0.5 block text-[11px] font-medium text-[#00695C]">
                                    {option.badgeText}
                                  </span>
                                </div>
                                <span
                                  aria-hidden="true"
                                  className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 border transition-colors ${
                                    isSelected
                                      ? 'bg-[#00695C] border-[#00695C] text-white'
                                      : 'border-[#0D2625]/25 bg-white/80'
                                  }`}
                                >
                                  {isSelected && <Check className="w-3 h-3 animate-check-pop" />}
                                </span>
                              </div>
                              <p className="text-xs text-[#486361] mt-1.5 leading-snug">
                                {option.description}
                              </p>
                            </div>

                            <p className="pt-2 border-t border-[#0D2625]/8 text-[11px] text-[#486361] leading-snug">
                              <span className="font-medium text-[#0D2625]">Ideal:</span> {option.idealFor}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Meal plan + Tactile Steppers for Nights & Rooms */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
                    <div className="sm:col-span-6">
                      <LiquidSelect<HotelConfig['mealPlan']>
                        id="hotel-meal"
                        label="Régimen alimenticio"
                        value={hotel.mealPlan}
                        onChange={(val) => setHotel((h) => ({ ...h, mealPlan: val }))}
                        options={HOTEL_MEAL_PLANS.map((plan) => ({
                          value: plan.id,
                          label: plan.label,
                        }))}
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <p id="hotel-nights-label" className="block text-sm font-medium text-[#0D2625] mb-1.5">
                        Noches
                      </p>
                      <div
                        role="group"
                        aria-labelledby="hotel-nights-label"
                        className="h-11 px-1.5 rounded-lg border border-[#0D2625]/15 bg-white flex items-center justify-between"
                      >
                        <button
                          type="button"
                          aria-label="Reducir noches"
                          disabled={hotel.nights <= 1}
                          onClick={() => {
                            const nextNights = Math.max(1, hotel.nights - 1);
                            const nextCheckOut = hotel.checkInDate
                              ? addDaysToIso(hotel.checkInDate, nextNights)
                              : hotel.checkOutDate;
                            setHotel((h) => ({ ...h, nights: nextNights, checkOutDate: nextCheckOut }));
                            if (hotel.checkInDate) syncDateSelection(hotel.checkInDate, nextCheckOut);
                          }}
                          className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#0D2625] hover:bg-[#EFF4F4] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <Minus className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <span className="text-sm font-semibold text-[#0D2625] tabular-nums">
                          {hotel.nights}
                        </span>
                        <button
                          type="button"
                          aria-label="Aumentar noches"
                          disabled={hotel.nights >= 21}
                          onClick={() => {
                            const nextNights = Math.min(21, hotel.nights + 1);
                            const nextCheckOut = hotel.checkInDate
                              ? addDaysToIso(hotel.checkInDate, nextNights)
                              : hotel.checkOutDate;
                            setHotel((h) => ({ ...h, nights: nextNights, checkOutDate: nextCheckOut }));
                            if (hotel.checkInDate) syncDateSelection(hotel.checkInDate, nextCheckOut);
                          }}
                          className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#0D2625] hover:bg-[#EFF4F4] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="sm:col-span-3">
                      <p id="hotel-rooms-label" className="block text-sm font-medium text-[#0D2625] mb-1.5">
                        Habitaciones
                      </p>
                      <div
                        role="group"
                        aria-labelledby="hotel-rooms-label"
                        className="h-11 px-1.5 rounded-lg border border-[#0D2625]/15 bg-white flex items-center justify-between"
                      >
                        <button
                          type="button"
                          aria-label="Reducir habitaciones"
                          disabled={hotel.rooms <= 1}
                          onClick={() =>
                            setHotel((h) => ({ ...h, rooms: Math.max(1, h.rooms - 1) }))
                          }
                          className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#0D2625] hover:bg-[#EFF4F4] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <Minus className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <span className="text-sm font-semibold text-[#0D2625] tabular-nums">
                          {hotel.rooms}
                        </span>
                        <button
                          type="button"
                          aria-label="Aumentar habitaciones"
                          disabled={hotel.rooms >= 8}
                          onClick={() =>
                            setHotel((h) => ({ ...h, rooms: Math.min(8, h.rooms + 1) }))
                          }
                          className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#0D2625] hover:bg-[#EFF4F4] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Optional Lodging Preferences */}
                  <div>
                    <p className="text-sm font-medium text-[#0D2625] mb-2">
                      Preferencias del alojamiento{' '}
                      <span className="text-xs font-normal text-[#486361]">(opcional)</span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {HOTEL_PREFERENCE_OPTIONS.map((pref) => {
                        const isActive = (hotel.preferences ?? []).includes(pref.id);
                        return (
                          <button
                            key={pref.id}
                            type="button"
                            aria-pressed={isActive}
                            onClick={() => toggleHotelPreference(pref.id)}
                            className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] text-xs font-medium rounded-lg border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] ${
                              isActive
                                ? 'bg-[#00695C] text-white border-[#00695C]'
                                : 'bg-[#F7FAFA] text-[#0D2625] border-[#0D2625]/14 hover:border-[#00695C]/45'
                            }`}
                          >
                            {isActive && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                            <span>{pref.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <TravelerCountSelector
                    idPrefix="hotel"
                    value={{
                      adults: hotel.adults,
                      children: hotel.children,
                      babies: hotel.babies,
                      childAges: hotel.childAges,
                      babyAgesMonths: hotel.babyAgesMonths,
                    }}
                    maxTotalPeople={16}
                    onChange={(next) => {
                      setHotel((h) => ({
                        ...h,
                        adults: next.adults,
                        children: next.children,
                        babies: next.babies,
                        childAges: next.childAges,
                        babyAgesMonths: next.babyAgesMonths,
                      }));
                      syncTravelers(next);
                    }}
                  />
                </div>
              )}

              {/* TAB 4: TRASLADOS TERRESTRES */}
              {activeTab === 'traslados' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-3 items-end">
                    <SearchableSelect
                      id="transfer-origin"
                      label="Ciudad de inicio"
                      value={transfer.originCityId}
                      options={CITY_SEARCH_OPTIONS}
                      placeholder="Buscar ciudad de salida..."
                      onChange={(val) =>
                        setTransfer((t) => ({
                          ...t,
                          originCityId: val,
                          localPresetId: undefined,
                        }))
                      }
                    />

                    <button
                      type="button"
                      aria-label="Invertir ciudad de inicio y destino del traslado"
                      title="Invertir ruta"
                      onClick={() =>
                        setTransfer((t) => ({
                          ...t,
                          originCityId: t.destinationCityId,
                          destinationCityId: t.originCityId,
                          localPresetId: undefined,
                        }))
                      }
                      className="h-11 w-full sm:w-11 inline-flex items-center justify-center gap-2 rounded-lg border border-[#0D2625]/15 bg-[#F4F8F8] text-[#00695C] hover:bg-[#E6F3F0] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
                    >
                      <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
                      <span className="text-xs font-semibold sm:hidden">Invertir ruta</span>
                    </button>

                    <SearchableSelect
                      id="transfer-destination"
                      label="Ciudad de destino"
                      value={transfer.destinationCityId}
                      options={CITY_SEARCH_OPTIONS}
                      placeholder="Buscar ciudad de llegada..."
                      onChange={(val) =>
                        setTransfer((t) => ({
                          ...t,
                          destinationCityId: val,
                          localPresetId: undefined,
                        }))
                      }
                    />
                  </div>

                  {/* Popular local shortcuts from Puerto La Cruz */}
                  <div>
                    <p className="text-xs font-medium text-[#486361] mb-2">
                      Accesos rápidos desde Puerto La Cruz:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {TRANSFER_ROUTES.slice(0, 4).map((preset) => {
                        const isActive = transfer.localPresetId === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() =>
                              setTransfer((t) => ({
                                ...t,
                                localPresetId: isActive ? undefined : preset.id,
                                originCityId: 'plc',
                                destinationCityId:
                                  preset.id === 'plc_mochima'
                                    ? 'mochima'
                                    : preset.id === 'plc_ccs'
                                      ? 'ccs'
                                      : 'plc',
                              }))
                            }
                            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                              isActive
                                ? 'bg-[#00695C] text-white border-[#00695C]'
                                : 'bg-[#F4F8F8] text-[#0D2625] border-[#0D2625]/12 hover:border-[#00695C]/40'
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Available transport overview for chosen transfer cities */}
                  {!transfer.localPresetId && transfer.originCityId !== transfer.destinationCityId && (
                    <div className="rounded-xl bg-[#F4F8F8] border border-[#0D2625]/10 p-3.5 space-y-2">
                      <p className="text-xs font-semibold text-[#00695C]">
                        Transporte disponible en esta ruta ({getCityById(transfer.originCityId).name} →{' '}
                        {getCityById(transfer.destinationCityId).name})
                      </p>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                        {availableTransferTransports.map((option) => {
                          const ModeIcon = getTransportIcon(option.mode);
                          return (
                            <div
                              key={`${option.mode}-${option.label}`}
                              className="inline-flex items-center gap-2 text-xs text-[#0D2625]"
                            >
                              <ModeIcon className="w-3.5 h-3.5 text-[#00695C] shrink-0" aria-hidden="true" />
                              <span className="font-medium">{option.label}</span>
                              <span className="text-[#486361]">({option.durationLabel})</span>
                              {option.mode !== 'traslado' && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    switchFromRouteToMode(
                                      option.mode,
                                      transfer.originCityId,
                                      transfer.destinationCityId,
                                    )
                                  }
                                  className="font-semibold text-[#00695C] hover:text-[#004D43] underline underline-offset-2 cursor-pointer"
                                >
                                  {option.mode === 'ferry' ? 'Ir a Ferry' : 'Ir a Vuelo'}
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-1 p-1 bg-[#EFF4F4] rounded-lg w-fit">
                    <button
                      type="button"
                      onClick={() => setTransfer((t) => ({ ...t, tripType: 'ida_vuelta' }))}
                      className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        transfer.tripType === 'ida_vuelta'
                          ? 'bg-white text-[#00695C] shadow-xs'
                          : 'text-[#486361] hover:text-[#0D2625]'
                      }`}
                    >
                      Ida y vuelta
                    </button>
                    <button
                      type="button"
                      onClick={() => setTransfer((t) => ({ ...t, tripType: 'solo_ida' }))}
                      className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        transfer.tripType === 'solo_ida'
                          ? 'bg-white text-[#00695C] shadow-xs'
                          : 'text-[#486361] hover:text-[#0D2625]'
                      }`}
                    >
                      Solo ida
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <LiquidSelect<TransferConfig['vehicleClass']>
                      id="transfer-vehicle"
                      label="Tipo de unidad"
                      value={transfer.vehicleClass}
                      onChange={(val) => setTransfer((t) => ({ ...t, vehicleClass: val }))}
                      options={[
                        {
                          value: 'sedan',
                          label: 'Sedán Ejecutivo (1–3 pax)',
                          description: 'Ideal para parejas o viajeros ligeros',
                        },
                        {
                          value: 'minivan',
                          label: 'Minivan (4–6 pax)',
                          description: 'Familias con maletas de bodega',
                        },
                        {
                          value: 'van',
                          label: 'Van Turística (7–12 pax)',
                          description: 'Grupos y traslados amplios',
                        },
                      ]}
                    />
                    <DateRangePickerField
                      id="transfer-dates"
                      label={
                        transfer.tripType === 'ida_vuelta'
                          ? 'Fechas de traslado (ida y regreso)'
                          : 'Fecha de servicio'
                      }
                      mode={transfer.tripType === 'ida_vuelta' ? 'range' : 'single'}
                      startDate={transfer.travelDate}
                      endDate={transfer.returnDate}
                      startLabel="Ida"
                      endLabel="Regreso"
                      minDate={todayIso}
                      onChange={({ startDate, endDate }) => {
                        setTransfer((t) => ({
                          ...t,
                          travelDate: startDate,
                          returnDate: t.tripType === 'ida_vuelta' ? endDate : '',
                        }));
                        syncDateSelection(startDate, transfer.tripType === 'ida_vuelta' ? endDate : '');
                      }}
                    />
                  </div>

                  <TravelerCountSelector
                    idPrefix="transfer"
                    value={{
                      adults: transfer.adults,
                      children: transfer.children,
                      babies: transfer.babies,
                      childAges: transfer.childAges,
                      babyAgesMonths: transfer.babyAgesMonths,
                    }}
                    maxTotalPeople={12}
                    onChange={(next) => {
                      setTransfer((t) => ({
                        ...t,
                        adults: next.adults,
                        children: next.children,
                        babies: next.babies,
                        childAges: next.childAges,
                        babyAgesMonths: next.babyAgesMonths,
                      }));
                      syncTravelers(next);
                    }}
                  />

                  <label className="inline-flex items-center gap-2.5 text-sm text-[#0D2625] cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={transfer.extraLuggage}
                      onChange={(e) => setTransfer((t) => ({ ...t, extraLuggage: e.target.checked }))}
                      className="w-4 h-4 rounded accent-[#00695C]"
                    />
                    <span>Llevamos equipaje voluminoso o maletas adicionales (más de 1 por persona)</span>
                  </label>
                </div>
              )}

              {/* TAB 5: SEGUROS DE VIAJE */}
              {activeTab === 'seguros' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <LiquidSelect<InsuranceConfig['region']>
                      id="ins-region"
                      label="Región de cobertura"
                      value={insurance.region}
                      onChange={(val) => setInsurance((i) => ({ ...i, region: val }))}
                      options={[
                        {
                          value: 'nacional',
                          label: 'Venezuela (Asistencia Nacional)',
                          description: 'Viajes dentro del país',
                        },
                        {
                          value: 'latam',
                          label: 'Latinoamérica y Caribe',
                          description: 'Colombia, Panamá, Punta Cana y región',
                        },
                        {
                          value: 'usa_canada',
                          label: 'Estados Unidos y Canadá',
                          description: 'Cobertura médica recomendada de alto monto',
                        },
                        {
                          value: 'europa_schengen',
                          label: 'Europa / Espacio Schengen',
                          description: 'Cumple requisito obligatorio €30.000+',
                        },
                        {
                          value: 'mundial',
                          label: 'Mundial / Multidestino',
                          description: 'Itinerarios que combinan varios continentes',
                        },
                      ]}
                    />

                    <LiquidSelect<InsuranceConfig['planTier']>
                      id="ins-tier"
                      label="Nivel de protección"
                      value={insurance.planTier}
                      onChange={(val) => setInsurance((i) => ({ ...i, planTier: val }))}
                      options={[
                        {
                          value: 'esencial',
                          label: 'Esencial',
                          description: 'Emergencia médica básica 24/7',
                        },
                        {
                          value: 'estandar',
                          label: 'Estándar Recomendado',
                          description: 'Asistencia médica + respaldo por equipaje',
                        },
                        {
                          value: 'amplia',
                          label: 'Cobertura Amplia',
                          description: 'Tope médico superior + cancelación de viaje',
                        },
                      ]}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
                    <div className="sm:col-span-8">
                      <DateRangePickerField
                        id="ins-dates"
                        label="Fechas del viaje (calcula los días automáticamente)"
                        mode="range"
                        startDate={insurance.startDate}
                        endDate={insurance.endDate}
                        startLabel="Inicio"
                        endLabel="Fin"
                        minDate={todayIso}
                        onChange={({ startDate, endDate }) => {
                          const computedDays =
                            startDate && endDate
                              ? Math.max(1, diffDaysIso(startDate, endDate) + 1)
                              : insurance.days;
                          setInsurance((i) => ({
                            ...i,
                            startDate,
                            endDate,
                            days: computedDays,
                          }));
                          syncDateSelection(startDate, endDate);
                        }}
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <p id="ins-days-label" className="block text-sm font-medium text-[#0D2625] mb-1.5">
                        Días de cobertura
                      </p>
                      <div
                        role="group"
                        aria-labelledby="ins-days-label"
                        className="h-11 px-1.5 rounded-lg border border-[#0D2625]/15 bg-white flex items-center justify-between"
                      >
                        <button
                          type="button"
                          aria-label="Reducir días de cobertura"
                          disabled={insurance.days <= 1}
                          onClick={() => {
                            const nextDays = Math.max(1, insurance.days - 1);
                            const nextEnd = insurance.startDate
                              ? addDaysToIso(insurance.startDate, Math.max(0, nextDays - 1))
                              : insurance.endDate;
                            setInsurance((i) => ({ ...i, days: nextDays, endDate: nextEnd }));
                            if (insurance.startDate) syncDateSelection(insurance.startDate, nextEnd);
                          }}
                          className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#0D2625] hover:bg-[#EFF4F4] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <Minus className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <span className="text-sm font-semibold text-[#0D2625] tabular-nums">
                          {insurance.days}
                        </span>
                        <button
                          type="button"
                          aria-label="Aumentar días de cobertura"
                          disabled={insurance.days >= 120}
                          onClick={() => {
                            const nextDays = Math.min(120, insurance.days + 1);
                            const nextEnd = insurance.startDate
                              ? addDaysToIso(insurance.startDate, Math.max(0, nextDays - 1))
                              : insurance.endDate;
                            setInsurance((i) => ({ ...i, days: nextDays, endDate: nextEnd }));
                            if (insurance.startDate) syncDateSelection(insurance.startDate, nextEnd);
                          }}
                          className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#0D2625] hover:bg-[#EFF4F4] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <TravelerCountSelector
                    idPrefix="insurance"
                    value={{
                      adults: insurance.adults,
                      children: insurance.children,
                      babies: insurance.babies,
                      childAges: insurance.childAges,
                      babyAgesMonths: insurance.babyAgesMonths,
                    }}
                    maxTotalPeople={15}
                    onChange={(next) => {
                      setInsurance((i) => ({
                        ...i,
                        adults: next.adults,
                        children: next.children,
                        babies: next.babies,
                        childAges: next.childAges,
                        babyAgesMonths: next.babyAgesMonths,
                      }));
                      syncTravelers(next);
                    }}
                  />

                  <label className="inline-flex items-center gap-2.5 text-sm text-[#0D2625] cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={insurance.hasSenior70Plus}
                      onChange={(e) =>
                        setInsurance((i) => ({ ...i, hasSenior70Plus: e.target.checked }))
                      }
                      className="w-4 h-4 rounded accent-[#00695C]"
                    />
                    <span>Incluye viajero mayor de 70 años (requiere plan senior especializado)</span>
                  </label>
                </div>
              )}
            </div>

            {/* Right 5 cols: Sticky Liquid Glass Live Request Summary & Advisory Notes */}
            <div className="lg:col-span-5 p-5 sm:p-8 bg-gradient-to-b from-[#EBF5F3]/65 to-[#F4F8F8]/55 rounded-b-2xl lg:rounded-bl-none lg:rounded-r-2xl">
              <div key={activeTab} className="lg:sticky lg:top-24 space-y-5 animate-glass-panel">
                <div>
                  <p className="text-xs font-semibold text-[#00695C] mb-1.5">
                    Resumen de tu solicitud
                  </p>
                  <h4 className="font-display text-2xl sm:text-[26px] font-semibold text-[#0D2625] tracking-tight leading-snug">
                    {currentBrief.headline}
                  </h4>
                  <p className="text-sm text-[#486361] mt-2 pb-4 border-b border-[#0D2625]/10">
                    {currentBrief.summaryLine}
                  </p>
                </div>

                {/* Live Structured Configuration Breakdown for all 5 tabs */}
                {currentBrief.keyFacts.length > 0 && (
                  <dl className="rounded-xl bg-white/82 backdrop-blur-md border border-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_8px_22px_-14px_rgba(0,77,67,0.16)] p-4 space-y-2.5 text-xs sm:text-[13px]">
                    {currentBrief.keyFacts.map((row) => (
                      <div key={row.label} className="flex items-baseline justify-between gap-4">
                        <dt className="text-[#486361] shrink-0">{row.label}</dt>
                        <dd
                          key={row.value}
                          className="animate-num-pop font-semibold text-[#0D2625] text-right"
                        >
                          {row.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}

                {currentBrief.complianceNote && (
                  <div className="p-3.5 rounded-xl bg-[#E6F3F0]/85 backdrop-blur-sm border border-[#00695C]/20 text-sm text-[#004D43] flex items-start gap-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
                    <Check className="w-4 h-4 shrink-0 mt-0.5 text-[#00695C]" aria-hidden="true" />
                    <span>{currentBrief.complianceNote}</span>
                  </div>
                )}

                <div className="space-y-3">
                  <p className="text-xs font-semibold text-[#0D2625]">
                    Recomendaciones de Grace para esta selección
                  </p>
                  <ul className="space-y-2.5 text-sm text-[#486361]">
                    {currentBrief.advisoryNotes.map((note, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                        <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#00695C]" aria-hidden="true" />
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-5 border-t border-[#0D2625]/10 space-y-3">
                  <button
                    type="button"
                    disabled={isSameFlightCity}
                    onClick={handleAddCurrentService}
                    className="liquid-btn-primary animate-cta-sheen w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm sm:text-base font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed rounded-xl cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
                  >
                    {activeTab === 'boleteria' && !hasFlightOnRoute && !isSameFlightCity ? (
                      <>
                        <Car className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Configurar traslado terrestre</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Agregar a mi plan para cotizar</span>
                      </>
                    )}
                  </button>

                  {justAddedMessage ? (
                    <div
                      role="status"
                      className="animate-glass-panel flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-white/90 backdrop-blur-sm border border-[#00695C]/25 text-xs sm:text-sm text-[#004D43]"
                    >
                      <span className="truncate font-medium">
                        Agregado: {justAddedMessage}
                      </span>
                      <button
                        type="button"
                        onClick={onOpenPlan}
                        className="font-semibold text-[#00695C] hover:text-[#004D43] underline underline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Ver Mi Plan ({planCount})
                      </button>
                    </div>
                  ) : (
                    <p className="text-xs text-[#486361] text-center leading-relaxed">
                      Sin cobros en línea. Grace verifica disponibilidad y tarifas reales del día antes de enviarte tu cotización.
                    </p>
                  )}
                </div>
              </div>
            </div>
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
