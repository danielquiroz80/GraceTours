import { Car, Palmtree, Ship } from 'lucide-react';
import type { ReactNode } from 'react';
import { RevealOnScroll } from './RevealOnScroll';

export type LocalTab = 'ferry' | 'traslados' | 'escapadas';

interface LocalZoneProps {
  tab: LocalTab;
  onTabChange: (tab: LocalTab) => void;
  /** Formularios de ferry y traslados */
  services: ReactNode;
  getaways: ReactNode;
}

const TABS: { id: LocalTab; label: string; hint: string; icon: typeof Ship }[] = [
  { id: 'ferry', label: 'Ferry a Margarita', hint: 'A pie o con carro', icon: Ship },
  { id: 'traslados', label: 'Traslados terrestres', hint: 'Entre ciudades y aeropuertos', icon: Car },
  { id: 'escapadas', label: 'Escapadas', hint: 'Mochima, Los Roques, Canaima', icon: Palmtree },
];

/** Todo lo que ocurre dentro de Venezuela, separado del viaje por el mundo. */
export function LocalZone({ tab, onTabChange, services, getaways }: LocalZoneProps) {
  return (
    <section id="local" data-section className="local-zone py-14 sm:py-24 lg:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealOnScroll variant="blur-rise">
          <div className="on-photo text-white">
            <h2 className="max-w-3xl font-display font-bold text-balance text-4xl sm:text-6xl leading-[1.02] tracking-tight">
              Ferry y viajes dentro de Venezuela
            </h2>
            <p className="mt-4 text-lg text-white/90 max-w-xl leading-relaxed">
              Cruza a Margarita, muévete por tierra o escápate unos días. Grace te da el horario y el
              precio por chat.
            </p>
            <div role="tablist" aria-label="Servicios en Venezuela" className="mt-7 grid grid-cols-3 gap-2 sm:gap-3">
              {TABS.map(({ id, label, hint, icon: Icon }) => {
                const active = tab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onTabChange(id)}
                    className={`flex flex-col sm:flex-row items-center gap-2 sm:gap-4 rounded-2xl sm:rounded-3xl px-2 sm:px-5 py-3 sm:py-4 text-center sm:text-left cursor-pointer transition-colors duration-200 ${
                      active
                        ? 'bg-[#FFC27D] text-[#06302D]'
                        : 'bg-[#03201E]/55 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.3)] hover:bg-[#03201E]/80'
                    }`}
                  >
                    <Icon className="w-7 h-7 shrink-0" aria-hidden="true" />
                    <span>
                      <span className="block font-display font-bold text-[15px] sm:text-lg leading-tight">{label}</span>
                      <span className="hidden sm:block text-sm opacity-85">{hint}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </RevealOnScroll>

        <div className="mt-5">
          <div hidden={tab === 'escapadas'}>{services}</div>
          {tab === 'escapadas' && getaways}
        </div>
      </div>
    </section>
  );
}
