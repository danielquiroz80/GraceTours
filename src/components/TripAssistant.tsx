import { useMemo, useState, type ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Map,
  MessageCircle,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  BUDGET_PREFERENCE_OPTIONS,
  GRACE_BRAND,
  HOTEL_TIER_OPTIONS,
  INTERNATIONAL_CITIES,
  NATIONAL_CITIES,
  SERVICE_CATEGORY_META,
} from '../data/catalog';
import { FEATURED_DESTINATIONS } from '../data/destinations';
import type {
  FerryConfig,
  HotelTier,
  ServiceCategory,
  SubmittedDossier,
  TripPlanItem,
} from '../types/travel';
import { getTodayIso, parseIsoDate, type SearchableOption } from '../utils/searchAndDate';
import {
  BRIEF_STEPS,
  REASON_LABELS,
  STAY_LABELS,
  SUGGEST_DESTINATION,
  VEHICLE_LABELS,
  briefToFormData,
  formatBriefMessage,
  formatMonthKey,
  getBriefCompletion,
  getPendingLabels,
  getSuggestedServices,
  type BriefReason,
  type BriefStay,
  type TripBrief,
} from '../utils/tripBrief';
import { FLIGHT_BAGGAGE_OPTIONS, generateReferenceCode } from '../utils/tripCalculator';
import { DateRangePickerField } from './DateRangePickerField';
import { LiquidGlass } from './LiquidGlass';
import { SearchableSelect } from './SearchableSelect';
import { TravelerCountSelector } from './TravelerCountSelector';
import { SERVICE_ICONS, TripTicket } from './TripTicket';

interface TripAssistantProps {
  brief: TripBrief;
  /** 0 a 5 son preguntas; 6 es el resumen final */
  step: number;
  onStepChange: (step: number) => void;
  onChange: (patch: Partial<TripBrief>) => void;
  onReset: () => void;
  items: TripPlanItem[];
  checkedReqs: string[];
  onSaveDossier: (dossier: SubmittedDossier) => void;
  onDetailService: (service: ServiceCategory) => void;
}

const CITY_OPTIONS: SearchableOption[] = [
  ...NATIONAL_CITIES.map((city) => ({ city, group: 'Venezuela' })),
  ...INTERNATIONAL_CITIES.map((city) => ({ city, group: 'Internacionales' })),
].map(({ city, group }) => ({
  value: city.id,
  label: `${city.name}${city.airportCode ? ` (${city.airportCode})` : ''}`,
  sublabel: city.region,
  group,
  keywords: `${city.name} ${city.airportCode ?? ''} ${city.region}`,
}));

const SERVICES: { id: ServiceCategory; label: string; hint: string }[] = [
  { id: 'boleteria', label: 'Vuelos', hint: 'Nacionales e internacionales' },
  { id: 'ferry', label: 'Ferry', hint: 'Puerto La Cruz y Margarita' },
  { id: 'hoteleria', label: 'Hotel o posada', hint: 'Según tu estilo' },
  { id: 'traslados', label: 'Traslados', hint: 'Puerta a puerta' },
  { id: 'seguros', label: 'Seguro de viaje', hint: 'Asistencia y Schengen' },
];

const QUESTIONS = [
  { title: '¿A dónde quieres ir?', hint: 'Toca un destino. Si no estás seguro, Grace te propone opciones.' },
  { title: '¿Desde dónde y cuándo?', hint: 'Con un mes aproximado basta para empezar.' },
  { title: '¿Quiénes viajan?', hint: 'Las edades de los menores definen la tarifa.' },
  { title: '¿Qué necesitas que Grace gestione?', hint: 'Marca todo lo que aplique.' },
  { title: '¿Qué tipo de viaje buscas?', hint: 'Así Grace te propone opciones que sí van contigo.' },
  { title: '¿Cómo te llamas?', hint: 'Es lo último. Tu número le llega a Grace por WhatsApp.' },
];

function Choice({
  selected,
  onClick,
  children,
  className = '',
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button type="button" aria-pressed={selected} onClick={onClick} className={`choice px-4 py-3 ${className}`}>
      {children}
    </button>
  );
}

function ChoiceRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <fieldset className="animate-glass-panel">
      <legend className="mb-2 text-[15px] font-semibold text-[#0D2625]">{label}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

function getUpcomingMonths(count: number): string[] {
  const today = parseIsoDate(getTodayIso())!;
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(today.year, today.month + index, 1);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  });
}

export function TripAssistant({
  brief,
  step,
  onStepChange,
  onChange,
  onReset,
  items,
  checkedReqs,
  onSaveDossier,
  onDetailService,
}: TripAssistantProps) {
  const [direction, setDirection] = useState<'next' | 'back'>('next');
  const [searching, setSearching] = useState(false);
  const [nameError, setNameError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const [referenceCode, setReferenceCode] = useState(() => generateReferenceCode());
  const months = useMemo(() => getUpcomingMonths(8), []);

  const completion = getBriefCompletion(brief);
  const finished = step >= BRIEF_STEPS.length;
  const featuredIds = FEATURED_DESTINATIONS.map((d) => d.cityId);
  const isOther =
    Boolean(brief.destination) &&
    brief.destination !== SUGGEST_DESTINATION &&
    !featuredIds.includes(brief.destination);
  const showSearch = searching || isOther;
  const message = formatBriefMessage(brief, items, checkedReqs, referenceCode);

  function goTo(next: number) {
    setDirection(next >= step ? 'next' : 'back');
    onStepChange(next);
    // Si la pregunta nueva queda arriba de la pantalla, vuelve al inicio del panel
    const panel = document.getElementById('asistente-panel');
    if (panel && panel.getBoundingClientRect().top < 60) panel.scrollIntoView({ behavior: 'smooth' });
  }

  function chooseDestination(destination: string) {
    onChange({
      destination,
      ...(brief.servicesTouched ? {} : { services: getSuggestedServices(destination) }),
    });
  }

  function handleNext() {
    if (step === 2) onChange({ travelersConfirmed: true });
    if (step === 3 && brief.services.length > 0) onChange({ servicesTouched: true });
    if (step === 5) {
      if (!completion.datos) {
        setNameError(true);
        document.getElementById('brief-name')?.focus();
        return;
      }
      setReferenceCode(generateReferenceCode());
    }
    goTo(step + 1);
  }

  function toggleService(service: ServiceCategory) {
    onChange({
      servicesTouched: true,
      services: brief.services.includes(service)
        ? brief.services.filter((s) => s !== service)
        : [...brief.services, service],
    });
  }

  function saveDossier() {
    onSaveDossier({
      referenceCode,
      submittedAt: new Date().toISOString(),
      formData: briefToFormData(brief),
      items: [...items],
      formattedSummary: message,
    });
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setCopyFailed(false);
      saveDossier();
      window.setTimeout(() => setCopied(false), 3000);
    } catch {
      setCopyFailed(true);
    }
  }

  const canSkip = step > 0 && step < 5 && step !== 2 && !Object.values(completion)[step];
  const suggested = getSuggestedServices(brief.destination);

  return (
    <section id="asistente" data-section className="py-24 lg:py-28 scroll-mt-4">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-8 text-white">
          <h2 className="font-display font-bold text-balance text-4xl sm:text-5xl leading-[1.05] tracking-tight">
            Arma tu viaje en seis preguntas
          </h2>
          <p className="mt-3 text-lg text-white/85">
            Al terminar, tu resumen queda listo para enviárselo a Grace. No pagas nada en línea.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-5 items-start">
          <LiquidGlass id="asistente-panel" tone="pearl" className="scroll-mt-24 z-10 rounded-[28px] p-5 sm:p-8 min-h-[540px] flex flex-col">
            <ol className="grid grid-cols-6 gap-1.5 sm:gap-2 mb-7">
              {BRIEF_STEPS.map((item, index) => {
                const current = index === step;
                const done = completion[item.id];
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => goTo(index)}
                      aria-current={current ? 'step' : undefined}
                      aria-label={`${item.label}${done ? ', listo' : ''}`}
                      className="w-full min-h-11 flex flex-col justify-center gap-1.5 cursor-pointer rounded-lg focus-visible:outline-3 focus-visible:outline-[#00897B]"
                    >
                      <span className="block h-1.5 w-full rounded-full bg-[#0D2625]/12 overflow-hidden">
                        <span
                          className={`block h-full rounded-full origin-left transition-transform duration-500 ${current ? 'bg-[#E58A2E]' : 'bg-[#00796B]'}`}
                          style={{ transform: `scaleX(${current || done ? 1 : 0})` }}
                        />
                      </span>
                      <span className={`hidden sm:block text-[13px] font-semibold text-left ${current ? 'text-[#0D2625]' : 'text-[#486361]'}`}>
                        {item.label}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>

            <div key={step} className={`flex-1 ${direction === 'next' ? 'step-next' : 'step-back'}`}>
              {!finished && (
                <>
                  <h3 className="font-display font-bold text-2xl sm:text-3xl text-[#0D2625]">{QUESTIONS[step].title}</h3>
                  <p className="mt-1.5 mb-6 text-[#486361]">{QUESTIONS[step].hint}</p>
                </>
              )}

              {step === 0 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {FEATURED_DESTINATIONS.map((destination) => {
                      const selected = brief.destination === destination.cityId;
                      return (
                        <button
                          key={destination.cityId}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => {
                            setSearching(false);
                            chooseDestination(destination.cityId);
                            goTo(1);
                          }}
                          className={`group relative h-32 sm:h-36 rounded-2xl overflow-hidden text-left text-white cursor-pointer transition-shadow duration-200 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#00897B] ${
                            selected ? 'shadow-[0_0_0_3px_#00796B]' : ''
                          }`}
                        >
                          <img
                            src={destination.thumbUrl}
                            alt=""
                            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                          />
                          <span className="absolute inset-0 bg-gradient-to-t from-[#03201E]/90 via-[#03201E]/25 to-transparent" />
                          <span className="absolute inset-x-3.5 bottom-3">
                            <span className="block font-bold text-lg leading-tight">{destination.name}</span>
                            <span className="block text-[13px] text-white/85">{destination.place}</span>
                          </span>
                          {selected && (
                            <span className="absolute top-3 right-3 w-7 h-7 grid place-items-center rounded-full bg-white text-[#00796B]">
                              <Check className="w-4 h-4" aria-hidden="true" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      aria-pressed={brief.destination === SUGGEST_DESTINATION}
                      onClick={() => {
                        setSearching(false);
                        chooseDestination(SUGGEST_DESTINATION);
                        goTo(1);
                      }}
                      className="choice h-32 sm:h-36 p-3.5 flex flex-col justify-between"
                    >
                      <Sparkles className="w-6 h-6 text-[#C76E16]" aria-hidden="true" />
                      <span className="font-bold leading-tight">Aún no sé, que Grace me sugiera</span>
                    </button>
                  </div>
                  {showSearch ? (
                    <SearchableSelect
                      id="brief-destination"
                      label="Busca tu destino"
                      value={isOther ? brief.destination : ''}
                      options={[{ value: '', label: 'Elige una ciudad' }, ...CITY_OPTIONS]}
                      placeholder="Escribe una ciudad, por ejemplo Bogotá"
                      onChange={(value) => value && chooseDestination(value)}
                    />
                  ) : (
                    <Choice selected={false} onClick={() => setSearching(true)} className="w-full inline-flex items-center gap-3 font-semibold">
                      <Map className="w-5 h-5 text-[#00796B]" aria-hidden="true" />
                      Es otro destino
                    </Choice>
                  )}
                </div>
              )}

              {step === 1 && (
                <div className="space-y-6">
                  <SearchableSelect
                    id="brief-origin"
                    label="Sales desde"
                    value={brief.originCityId}
                    options={CITY_OPTIONS}
                    onChange={(originCityId) => onChange({ originCityId })}
                  />
                  <ChoiceRow label="¿Qué tan claras tienes las fechas?">
                    {([
                      ['mes', 'Sé el mes'],
                      ['exactas', 'Tengo fechas exactas'],
                      ['flexible', 'Soy flexible'],
                    ] as const).map(([mode, label]) => (
                      <Choice key={mode} selected={brief.dateMode === mode} onClick={() => onChange({ dateMode: mode })}>
                        <span className="font-semibold">{label}</span>
                      </Choice>
                    ))}
                  </ChoiceRow>
                  {brief.dateMode === 'mes' && (
                    <>
                      <ChoiceRow label="Mes del viaje">
                        {months.map((month) => (
                          <Choice key={month} selected={brief.month === month} onClick={() => onChange({ month })}>
                            {formatMonthKey(month)}
                          </Choice>
                        ))}
                      </ChoiceRow>
                      <ChoiceRow label="¿Cuánto tiempo?">
                        {(Object.keys(STAY_LABELS) as Exclude<BriefStay, ''>[]).map((stay) => (
                          <Choice key={stay} selected={brief.stay === stay} onClick={() => onChange({ stay })}>
                            {STAY_LABELS[stay]}
                          </Choice>
                        ))}
                      </ChoiceRow>
                    </>
                  )}
                  {brief.dateMode === 'exactas' && (
                    <DateRangePickerField
                      id="brief-dates"
                      label="Fechas del viaje"
                      mode="range"
                      startDate={brief.startDate}
                      endDate={brief.endDate}
                      onChange={({ startDate, endDate }) => onChange({ startDate, endDate })}
                    />
                  )}
                </div>
              )}

              {step === 2 && (
                <TravelerCountSelector
                  idPrefix="brief"
                  value={brief.travelers}
                  maxTotalPeople={20}
                  onChange={(travelers) => onChange({ travelers, travelersConfirmed: true })}
                />
              )}

              {step === 3 && (
                <div className="space-y-6">
                  {!brief.servicesTouched && suggested.length > 0 && (
                    <p className="text-sm font-medium text-[#004D43]">
                      Marcamos lo habitual para tu destino. Cambia lo que quieras.
                    </p>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {SERVICES.map((service) => {
                      const Icon = SERVICE_ICONS[service.id];
                      const selected = brief.services.includes(service.id);
                      return (
                        <Choice key={service.id} selected={selected} onClick={() => toggleService(service.id)} className="flex items-center gap-3.5">
                          <Icon className="w-6 h-6 shrink-0 text-[#00796B]" aria-hidden="true" />
                          <span className="flex-1">
                            <span className="block font-bold">{service.label}</span>
                            <span className="block text-sm text-[#486361]">{service.hint}</span>
                          </span>
                          {selected && <Check className="w-5 h-5 text-[#00796B] animate-check-pop" aria-hidden="true" />}
                        </Choice>
                      );
                    })}
                  </div>
                  {brief.services.includes('ferry') && (
                    <ChoiceRow label="¿Llevas vehículo en el ferry?">
                      {(Object.keys(VEHICLE_LABELS) as FerryConfig['vehicleType'][]).map((vehicle) => (
                        <Choice key={vehicle} selected={brief.ferryVehicle === vehicle} onClick={() => onChange({ ferryVehicle: vehicle })}>
                          {VEHICLE_LABELS[vehicle]}
                        </Choice>
                      ))}
                    </ChoiceRow>
                  )}
                  {brief.services.includes('hoteleria') && (
                    <ChoiceRow label="¿Qué hospedaje prefieres?">
                      {HOTEL_TIER_OPTIONS.map((tier) => (
                        <Choice
                          key={tier.id}
                          selected={brief.hotelTier === tier.id}
                          onClick={() => onChange({ hotelTier: brief.hotelTier === tier.id ? '' : (tier.id as HotelTier) })}
                        >
                          {tier.shortLabel}
                        </Choice>
                      ))}
                    </ChoiceRow>
                  )}
                  {brief.services.includes('boleteria') && (
                    <ChoiceRow label="¿Cuánto equipaje por persona?">
                      {FLIGHT_BAGGAGE_OPTIONS.map((option) => (
                        <Choice
                          key={option.id}
                          selected={brief.baggage === option.id}
                          onClick={() => onChange({ baggage: brief.baggage === option.id ? '' : option.id })}
                        >
                          {option.shortLabel}
                        </Choice>
                      ))}
                    </ChoiceRow>
                  )}
                </div>
              )}

              {step === 4 && (
                <div className="space-y-6">
                  <ChoiceRow label="Motivo">
                    {(Object.keys(REASON_LABELS) as Exclude<BriefReason, ''>[]).map((reason) => (
                      <Choice key={reason} selected={brief.reason === reason} onClick={() => onChange({ reason })}>
                        {REASON_LABELS[reason]}
                      </Choice>
                    ))}
                  </ChoiceRow>
                  <ChoiceRow label="Presupuesto">
                    {BUDGET_PREFERENCE_OPTIONS.map((option) => (
                      <Choice key={option.id} selected={brief.budget === option.id} onClick={() => onChange({ budget: option.id })} className="w-full sm:w-[calc(50%-4px)]">
                        {option.label}
                      </Choice>
                    ))}
                  </ChoiceRow>
                </div>
              )}

              {step === 5 && (
                <form
                  id="brief-form"
                  className="space-y-5"
                  onSubmit={(event) => {
                    event.preventDefault();
                    handleNext();
                  }}
                >
                  <div>
                    <label htmlFor="brief-name" className="block mb-1.5 font-semibold text-[#0D2625]">Nombre y apellido</label>
                    <input
                      id="brief-name"
                      type="text"
                      autoComplete="name"
                      value={brief.name}
                      placeholder="María Fernanda Rojas"
                      aria-invalid={nameError}
                      aria-describedby={nameError ? 'brief-name-error' : undefined}
                      onChange={(event) => {
                        setNameError(false);
                        onChange({ name: event.target.value });
                      }}
                      className={`w-full h-14 px-4 rounded-2xl bg-white text-lg text-[#0D2625] border-2 outline-none focus:border-[#00796B] ${
                        nameError ? 'border-[#A63A2B]' : 'border-[#0D2625]/15'
                      }`}
                    />
                    {nameError && (
                      <p id="brief-name-error" role="alert" className="mt-1.5 text-sm font-medium text-[#A63A2B]">
                        Escribe tu nombre para que Grace sepa quién eres.
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="brief-notes" className="block mb-1.5 font-semibold text-[#0D2625]">
                      ¿Algo más que Grace deba saber? <span className="font-normal text-[#486361]">Opcional</span>
                    </label>
                    <textarea
                      id="brief-notes"
                      rows={4}
                      value={brief.notes}
                      placeholder="Es nuestro aniversario, viaja una persona mayor, tenemos pasaportes por renovar"
                      onChange={(event) => onChange({ notes: event.target.value })}
                      className="w-full p-4 rounded-2xl bg-white text-base text-[#0D2625] border-2 border-[#0D2625]/15 outline-none focus:border-[#00796B] resize-none"
                    />
                  </div>
                </form>
              )}

              {finished && (
                <div>
                  <h3 className="font-display font-bold text-2xl sm:text-3xl text-[#0D2625]">
                    {completion.datos ? `${brief.name.trim().split(' ')[0]}, tu resumen está listo` : 'Falta tu nombre'}
                  </h3>
                  <p className="mt-1.5 text-[#486361]">
                    {!completion.datos
                      ? 'Escríbelo para poder enviar el resumen a Grace.'
                      : getPendingLabels(brief).length > 0
                        ? `Puedes enviarlo así. Grace definirá contigo: ${getPendingLabels(brief).join(', ')}.`
                        : 'Este es el mensaje que recibirá Grace. Revísalo y envíalo.'}
                  </p>
                  {completion.datos ? (
                    <>
                      <pre className="mt-5 max-h-72 overflow-y-auto p-5 rounded-2xl rounded-tr-md bg-[#DCF5D6] text-[#0D2625] text-[15px] leading-relaxed whitespace-pre-wrap font-sans shadow-[0_12px_28px_-20px_rgba(0,40,20,0.7)]">
                        {message.split(/(\*[^*\n]+\*)/).map((part, index) =>
                          part.startsWith('*') && part.endsWith('*') ? <strong key={index}>{part.slice(1, -1)}</strong> : part,
                        )}
                      </pre>
                      <div className="mt-5 flex flex-wrap gap-3">
                        <a
                          href={`https://wa.me/${GRACE_BRAND.whatsappNumber}?text=${encodeURIComponent(message)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={saveDossier}
                          className="btn-sun flex-1 min-w-[230px]"
                        >
                          <MessageCircle className="w-5 h-5" aria-hidden="true" />
                          Enviar a Grace por WhatsApp
                        </a>
                        <button type="button" onClick={handleCopy} className="choice px-5 inline-flex items-center gap-2 font-semibold !rounded-full">
                          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                          {copied ? 'Copiado' : 'Copiar'}
                        </button>
                      </div>
                      {copyFailed && (
                        <p role="alert" className="mt-2 text-sm text-[#A63A2B]">
                          Tu navegador no permitió copiar. Selecciona el texto y cópialo a mano.
                        </p>
                      )}
                    </>
                  ) : (
                    <button type="button" onClick={() => goTo(5)} className="btn-sun mt-5">Escribir mi nombre</button>
                  )}
                  {brief.services.length > 0 && (
                    <div className="mt-6 pt-5 border-t border-[#0D2625]/12">
                      <p className="text-[15px] font-semibold text-[#0D2625] mb-2">¿Quieres afinar un servicio antes de enviar?</p>
                      <div className="flex flex-wrap gap-2">
                        {brief.services.map((service) => (
                          <Choice key={service} selected={false} onClick={() => onDetailService(service)}>
                            {SERVICE_CATEGORY_META[service].shortLabel}
                          </Choice>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="mt-8 flex items-center justify-between gap-3">
              {step > 0 ? (
                <button type="button" onClick={() => goTo(step - 1)} className="min-h-12 px-3 inline-flex items-center gap-2 font-semibold text-[#004D43] cursor-pointer rounded-full hover:bg-[#DDF3EE]">
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  Atrás
                </button>
              ) : (
                <span />
              )}
              {finished ? (
                <button
                  type="button"
                  onClick={() => {
                    onReset();
                    setSearching(false);
                    goTo(0);
                  }}
                  className="min-h-12 px-3 inline-flex items-center gap-2 font-semibold text-[#486361] cursor-pointer rounded-full hover:bg-[#DDF3EE]"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  Empezar otro viaje
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={step === 0 && !completion.destino}
                  className="btn-sun"
                >
                  {step === 5 ? 'Ver mi resumen' : canSkip ? 'Definirlo con Grace' : 'Continuar'}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </LiquidGlass>

          <div className="lg:sticky lg:top-24">
            <TripTicket brief={brief} planCount={items.length} finished={finished && completion.datos} />
          </div>
        </div>
      </div>
    </section>
  );
}
