import { useMemo, useState } from 'react';
import { Check, ChevronDown, Plus } from 'lucide-react';
import { SERVICE_CATEGORY_META, TRAVEL_PACKAGES } from '../data/catalog';
import type { TravelPackage, TripPlanItem } from '../types/travel';
import {
  createTravelerGroup,
  formatTravelerGroupShort,
  formatTravelerGroupSummary,
  type TravelerGroup,
} from '../utils/travelerCount';
import {
  handleLiquidPointerLeave,
  handleLiquidPointerMove,
} from '../utils/liquidSpotlight';
import { ImageWithFallback } from './ImageWithFallback';
import { LiquidSelect } from './LiquidSelect';
import { RevealOnScroll } from './RevealOnScroll';
import { TravelerCountSelector } from './TravelerCountSelector';

interface PackagesShowcaseProps {
  onAddItem: (item: Omit<TripPlanItem, 'id' | 'createdAt'>) => void;
  onOpenPlan: () => void;
  onTravelerGroupChange?: (group: TravelerGroup) => void;
}

type ScopeFilter = 'todos' | 'nacional' | 'internacional';
type StyleFilter = 'todos' | 'playa' | 'aventura' | 'ciudad' | 'relax';

const SCOPE_OPTIONS: { id: ScopeFilter; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'nacional', label: 'Nacionales' },
  { id: 'internacional', label: 'Internacionales' },
];

const STYLE_OPTIONS: { id: StyleFilter; label: string }[] = [
  { id: 'todos', label: 'Cualquier estilo' },
  { id: 'playa', label: 'Playa' },
  { id: 'relax', label: 'Relax' },
  { id: 'aventura', label: 'Aventura' },
  { id: 'ciudad', label: 'Ciudad' },
];

export function PackagesShowcase({
  onAddItem,
  onOpenPlan,
  onTravelerGroupChange,
}: PackagesShowcaseProps) {
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>('todos');
  const [styleFilter, setStyleFilter] = useState<StyleFilter>('todos');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [travelersByPkg, setTravelersByPkg] = useState<Record<string, TravelerGroup>>({});
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const visiblePackages = useMemo(() => {
    return TRAVEL_PACKAGES.filter((pkg) => {
      if (scopeFilter !== 'todos' && pkg.scope !== scopeFilter) return false;
      if (styleFilter !== 'todos' && pkg.style !== styleFilter) return false;
      return true;
    });
  }, [scopeFilter, styleFilter]);

  function getTravelers(pkgId: string): TravelerGroup {
    return travelersByPkg[pkgId] ?? createTravelerGroup(2, 0, 0);
  }

  function handleAddPackage(pkg: TravelPackage) {
    const group = getTravelers(pkg.id);
    onAddItem({
      category: 'paquetes',
      categoryLabel: SERVICE_CATEGORY_META.paquetes.label,
      title: pkg.title,
      details: [
        `${pkg.destination} · ${pkg.durationLabel}`,
        `${formatTravelerGroupSummary(group)} · ${pkg.departureHint}`,
        `Incluye: ${pkg.includes.slice(0, 2).join('; ')}`,
      ],
    });
    onTravelerGroupChange?.(group);
    setRecentlyAddedId(pkg.id);
  }

  return (
    <section
      id="paquetes"
      className="scroll-mt-20 md:scroll-mt-24 py-14 lg:py-20 bg-transparent border-b border-white/60"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealOnScroll variant="blur-rise">
          {/* Centered Header + Filter Bar */}
          <div className="mb-10 text-center">
            <div className="max-w-2xl mx-auto">
              <p className="text-sm font-semibold text-[#00695C] mb-2">
                03. Paquetes turísticos y asesoría integral
              </p>
              <h2 className="font-display text-balance text-3xl sm:text-4xl font-semibold tracking-tight text-[#0D2625]">
                Escapadas listas para personalizar a tu medida
              </h2>
              <p className="text-base text-[#486361] mt-3 leading-relaxed">
                Explora el itinerario día a día, ajusta la cantidad de viajeros y súmalo a tu plan
                para recibir fechas disponibles y opciones de alojamiento.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <div
                role="group"
                aria-label="Filtrar paquetes por alcance"
                className="liquid-glass-rail flex items-center gap-1 p-1 rounded-xl"
              >
                {SCOPE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setScopeFilter(opt.id)}
                    aria-pressed={scopeFilter === opt.id}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer ${
                      scopeFilter === opt.id
                        ? 'liquid-glass-lens text-[#00695C]'
                        : 'text-[#486361] hover:text-[#0D2625] hover:bg-white/45'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

            <LiquidSelect<StyleFilter>
              id="pkg-style-filter"
              ariaLabel="Filtrar por estilo de viaje"
              value={styleFilter}
              onChange={(val) => setStyleFilter(val)}
              className="w-48"
              align="right"
              options={STYLE_OPTIONS.map((opt) => ({
                value: opt.id,
                label: opt.label,
              }))}
            />
          </div>
        </div>
        </RevealOnScroll>

        {/* Empty filter state */}
        {visiblePackages.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#0D2625]/10 p-10 text-center">
            <p className="text-base font-semibold text-[#0D2625]">
              No hay paquetes con esa combinación de filtros.
            </p>
            <p className="text-sm text-[#486361] mt-1">
              Puedes restablecer los filtros o armar una combinación personalizada en el planificador superior.
            </p>
            <button
              type="button"
              onClick={() => {
                setScopeFilter('todos');
                setStyleFilter('todos');
              }}
              className="mt-4 px-4 py-2 text-sm font-semibold text-[#00695C] border border-[#00695C]/30 hover:bg-[#EBF5F3] rounded-lg transition-colors cursor-pointer"
            >
              Mostrar todos los paquetes
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visiblePackages.map((pkg, idx) => {
              const group = getTravelers(pkg.id);
              const isExpanded = expandedId === pkg.id;
              const isAdded = recentlyAddedId === pkg.id;

              return (
                <RevealOnScroll
                  key={`${scopeFilter}-${styleFilter}-${pkg.id}`}
                  variant="zoom"
                  delayMs={(idx % 3) * 100}
                  className="flex"
                >
                  <article
                    onMouseMove={handleLiquidPointerMove}
                    onMouseLeave={handleLiquidPointerLeave}
                    className="w-full group liquid-glass-surface liquid-spotlight liquid-card-interactive liquid-tilt-card rounded-3xl overflow-hidden flex flex-col"
                  >
                  <div className="relative aspect-[4/3] bg-[#EFF4F4] overflow-hidden">
                    <ImageWithFallback
                      src={pkg.imageUrl}
                      alt={pkg.imageAlt}
                      fallbackTitle={pkg.title}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D2625]/25 via-transparent to-white/15"
                    />
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      {/* Clean unboxed metadata (zero pills) */}
                      <p className="text-xs font-medium text-[#00695C]">
                        {pkg.scope === 'nacional' ? 'Nacional' : 'Internacional'}
                        <span aria-hidden="true"> · </span>
                        {pkg.durationLabel}
                        <span aria-hidden="true"> · </span>
                        {pkg.destination}
                      </p>

                      <h3 className="font-display text-xl font-semibold text-[#0D2625] mt-2 leading-snug">
                        {pkg.title}
                      </h3>

                      <p className="text-sm text-[#486361] mt-2.5 leading-relaxed">
                        {pkg.summary}
                      </p>

                      <ul className="mt-4 space-y-1.5 text-xs sm:text-sm text-[#486361]">
                        {pkg.includes.map((inc, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <Check className="w-4 h-4 shrink-0 mt-0.5 text-[#00695C]" aria-hidden="true" />
                            <span>{inc}</span>
                          </li>
                        ))}
                      </ul>

                      {/* Expandable day-by-day itinerary */}
                      <div className="mt-4 pt-3 border-t border-[#0D2625]/8">
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          aria-controls={`itinerary-${pkg.id}`}
                          onClick={() => setExpandedId(isExpanded ? null : pkg.id)}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#00695C] hover:text-[#004D43] cursor-pointer"
                        >
                          <span>{isExpanded ? 'Ocultar itinerario' : 'Ver itinerario día a día'}</span>
                          <ChevronDown
                            className={`w-4 h-4 transition-transform duration-300 ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </button>

                        {isExpanded && (
                          <div id={`itinerary-${pkg.id}`} className="mt-3 space-y-3 text-xs sm:text-sm animate-glass-panel">
                            {pkg.itinerary.map((step, stepIdx) => (
                              <div
                                key={step.day}
                                style={{ animationDelay: `${stepIdx * 65}ms` }}
                                className="animate-card-enter pb-2.5 border-b border-[#0D2625]/8 last:border-b-0 last:pb-0"
                              >
                                <p className="font-semibold text-[#0D2625]">
                                  {step.day} — {step.title}
                                </p>
                                <p className="text-[#486361] mt-0.5 leading-relaxed">{step.detail}</p>
                              </div>
                            ))}
                            <p className="text-xs text-[#004D43] liquid-glass-tint p-3 rounded-xl">
                              <strong>Consejo de Grace:</strong> {pkg.advisorTip}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Interactive traveler, children & babies selector + Add to Plan */}
                    <div className="mt-6 pt-4 border-t border-[#0D2625]/10 space-y-3">
                      <TravelerCountSelector
                        idPrefix={`pkg-${pkg.id}`}
                        value={group}
                        maxTotalPeople={12}
                        compact
                        onChange={(next) => {
                          setTravelersByPkg((prev) => ({
                            ...prev,
                            [pkg.id]: next,
                          }));
                          onTravelerGroupChange?.(next);
                        }}
                      />

                      <div className="flex items-baseline justify-between gap-2">
                        <p className="text-xs font-medium text-[#00695C]">
                          Cotización a medida · {formatTravelerGroupShort(group)}
                        </p>
                        <p className="text-xs text-[#486361] whitespace-nowrap">
                          {pkg.durationLabel}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleAddPackage(pkg)}
                          aria-label={`Agregar paquete ${pkg.title} a mi plan`}
                          className="liquid-btn-primary flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white rounded-xl whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
                        >
                          <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>Agregar para cotizar</span>
                        </button>

                        {isAdded && (
                          <button
                            type="button"
                            onClick={onOpenPlan}
                            className="animate-glass-panel px-3 py-2.5 text-xs font-semibold text-[#00695C] bg-[#EBF5F3]/90 hover:bg-[#DCEEEB] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                          >
                            Ver plan
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                  </article>
                </RevealOnScroll>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
