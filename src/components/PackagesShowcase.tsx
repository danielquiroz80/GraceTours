import { useState } from 'react';
import { ArrowRight, Check, Plus } from 'lucide-react';
import { SERVICE_CATEGORY_META, TRAVEL_PACKAGES } from '../data/catalog';
import { PACKAGE_DESTINATION, PACKAGE_THUMBS } from '../data/destinations';
import type { TravelPackage, TripPlanItem } from '../types/travel';
import {
  createTravelerGroup,
  formatTravelerGroupSummary,
  type TravelerGroup,
} from '../utils/travelerCount';
import { ImageWithFallback } from './ImageWithFallback';
import { LiquidGlass } from './LiquidGlass';
import { RevealOnScroll } from './RevealOnScroll';
import { TravelerCountSelector } from './TravelerCountSelector';

interface PackagesShowcaseProps {
  /** Los nacionales viven en la zona local; los internacionales, en su propia sección */
  scope: TravelPackage['scope'];
  onAddItem: (item: Omit<TripPlanItem, 'id' | 'createdAt'>) => void;
  onOpenPlan: () => void;
  onTravelerGroupChange?: (group: TravelerGroup) => void;
  onSceneChange: (image: string) => void;
  onStart: (cityId?: string) => void;
}

type Filter = 'todos' | TravelPackage['style'];

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'playa', label: 'Playa' },
  { id: 'relax', label: 'Relax' },
  { id: 'aventura', label: 'Aventura' },
];

const matches = (pkg: TravelPackage, filter: Filter) =>
  filter === 'todos' || pkg.style === filter;

export function PackagesShowcase({
  scope,
  onAddItem,
  onOpenPlan,
  onTravelerGroupChange,
  onSceneChange,
  onStart,
}: PackagesShowcaseProps) {
  const packages = TRAVEL_PACKAGES.filter((p) => p.scope === scope);
  const [filter, setFilter] = useState<Filter>('todos');
  const [selectedId, setSelectedId] = useState(packages[0].id);
  const [day, setDay] = useState(0);
  const [group, setGroup] = useState<TravelerGroup>(() => createTravelerGroup(2, 0, 0));
  const [addedId, setAddedId] = useState<string | null>(null);

  const visible = packages.filter((pkg) => matches(pkg, filter));
  const pkg = packages.find((p) => p.id === selectedId) ?? packages[0];
  const stop = pkg.itinerary[Math.min(day, pkg.itinerary.length - 1)];

  function select(next: TravelPackage) {
    setSelectedId(next.id);
    setDay(0);
    onSceneChange(next.imageUrl);
  }

  function applyFilter(next: Filter) {
    setFilter(next);
    if (!matches(pkg, next)) {
      const first = packages.find((p) => matches(p, next));
      if (first) select(first);
    }
  }

  function handleAdd() {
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
    setAddedId(pkg.id);
  }

  const showcase = (
      <>
        <RevealOnScroll variant="blur-rise">
          <div className="on-photo text-white">
            {scope === 'internacional' && (
            <>
            <h2 className="max-w-2xl font-display font-bold text-balance text-4xl sm:text-5xl leading-[1.05] tracking-tight">
              Viajes internacionales con todo pensado
            </h2>
            <p className="mt-3 text-lg text-white/85 max-w-xl">
              Son ideas para empezar. Grace las ajusta a tu ciudad de salida, tus fechas y tu
              presupuesto.
            </p>
            </>
            )}
            {scope === 'nacional' && (
            <div role="group" aria-label="Filtrar escapadas" className="mt-6 flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
              {FILTERS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={filter === option.id}
                  onClick={() => applyFilter(option.id)}
                  className={`shrink-0 min-h-11 px-4 rounded-full text-[15px] font-semibold cursor-pointer transition-colors duration-200 ${
                    filter === option.id ? 'bg-white text-[#06302D]' : 'bg-white/14 hover:bg-white/25'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
            )}

            <div className="mt-4 flex gap-3 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-1 py-2 snap-x scroll-px-4">
              {visible.map((item) => {
                const active = item.id === pkg.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => select(item)}
                    className={`animate-card-enter group relative snap-start shrink-0 w-52 lg:w-auto lg:flex-1 h-28 rounded-2xl overflow-hidden text-left cursor-pointer transition-shadow duration-300 ${
                      active ? 'shadow-[0_0_0_3px_#FFC27D]' : 'shadow-[0_0_0_1px_rgba(255,255,255,0.35)]'
                    }`}
                  >
                    <img src={PACKAGE_THUMBS[item.id]} alt="" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                    <span className="absolute inset-0 bg-gradient-to-t from-[#03201E]/95 via-[#03201E]/45 to-transparent" />
                    <span className="absolute inset-x-3 bottom-2.5">
                      <span className="block font-bold text-[15px] leading-tight">{item.title.replace(/ \(.*\)/, '')}</span>
                      <span className="block text-[13px] text-white/85">{item.durationLabel}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </RevealOnScroll>

        <LiquidGlass tone="pearl" className="mt-4 rounded-[28px] p-3 grid grid-cols-1 lg:grid-cols-2 gap-3">
          <div key={pkg.id} className="step-next relative min-h-[400px] lg:min-h-[640px] rounded-[20px] overflow-hidden text-white flex flex-col justify-end">
            <ImageWithFallback src={pkg.imageUrl} alt={pkg.imageAlt} fallbackTitle={pkg.title} className="absolute inset-0 w-full h-full object-cover" />
            <div className="on-photo relative p-3 sm:p-4">
              <LiquidGlass tone="deep" bezel={20} className="rounded-[20px] p-5">
                <div role="group" aria-label="Días del itinerario" className="flex flex-wrap gap-2 mb-4">
                  {pkg.itinerary.map((entry, index) => (
                    <button
                      key={entry.day}
                      type="button"
                      aria-pressed={index === day}
                      onClick={() => setDay(index)}
                      className={`min-h-11 px-3.5 rounded-full text-sm font-semibold cursor-pointer transition-colors duration-200 ${
                        index === day ? 'bg-[#FFC27D] text-[#06302D]' : 'bg-white/15 hover:bg-white/28'
                      }`}
                    >
                      {entry.day}
                    </button>
                  ))}
                </div>
                <div key={stop.day} className="step-next min-h-[104px]" aria-live="polite">
                  <p className="font-display font-bold text-xl leading-tight">{stop.title}</p>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-white/90">{stop.detail}</p>
                </div>
              </LiquidGlass>
            </div>
          </div>

          <div className="p-3 sm:p-6 flex flex-col text-[#0D2625]">
            <div key={pkg.id} className="animate-glass-panel">
              <h3 className="font-display font-bold text-2xl sm:text-3xl leading-tight">{pkg.title}</h3>
              <p className="mt-1.5 text-[15px] font-medium text-[#00695C]">{pkg.destination} · {pkg.durationLabel} (ajustable)</p>
              <p className="mt-3 leading-relaxed text-[#3A5553]">{pkg.summary}</p>
              <ul className="mt-4 space-y-2 text-[15px]">
                {pkg.includes.map((include) => (
                  <li key={include} className="flex gap-2.5">
                    <Check className="w-5 h-5 shrink-0 text-[#00796B]" aria-hidden="true" />
                    {include}
                  </li>
                ))}
              </ul>
              <p className="mt-4 p-4 rounded-2xl bg-[#DDF3EE] text-[15px] leading-relaxed">
                <strong>Consejo de Grace:</strong> {pkg.advisorTip}
              </p>
            </div>

            <div className="mt-5 pt-5 border-t border-[#0D2625]/12 space-y-4">
              <TravelerCountSelector
                idPrefix="pkg"
                value={group}
                maxTotalPeople={12}
                compact
                onChange={(next) => {
                  setGroup(next);
                  onTravelerGroupChange?.(next);
                }}
              />
              <div className="flex flex-wrap gap-2.5">
                <button type="button" onClick={() => onStart(PACKAGE_DESTINATION[pkg.id])} className="btn-sun flex-1 whitespace-nowrap">
                  Personalizar este viaje
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={addedId === pkg.id ? onOpenPlan : handleAdd}
                  className="choice !rounded-full px-5 inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap flex-1"
                >
                  {addedId === pkg.id ? <Check className="w-4 h-4" aria-hidden="true" /> : <Plus className="w-4 h-4" aria-hidden="true" />}
                  {addedId === pkg.id ? 'Agregado, ver mi plan' : 'Agregar a mi plan'}
                </button>
              </div>
              <p className="text-sm text-[#486361]">Precio, horarios y cupos: te los da Grace por chat.</p>
            </div>
          </div>
        </LiquidGlass>
      </>
  );

  if (scope === 'nacional') return showcase;
  return (
    <section id="paquetes" data-section className="py-14 sm:py-20 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">{showcase}</div>
    </section>
  );
}
