import { useEffect, useState, type CSSProperties } from 'react';
import { ArrowRight, CheckSquare, RotateCcw, Square } from 'lucide-react';
import { REQUIREMENT_PROFILES } from '../data/catalog';
import type { ServiceCategory } from '../types/travel';
import {
  handleLiquidPointerLeave,
  handleLiquidPointerMove,
} from '../utils/liquidSpotlight';
import { RevealOnScroll } from './RevealOnScroll';

interface RequirementsChecklistProps {
  checkedIds: string[];
  onToggleItem: (itemId: string) => void;
  onResetProfile: (itemIds: string[]) => void;
  onSelectService?: (category: ServiceCategory) => void;
  /** Perfil que corresponde al destino elegido en el asistente */
  suggestedProfileId?: string;
}

const PROFILE_CTA: Record<
  string,
  { category: ServiceCategory; label: string; hint: string }
> = {
  nacional_ve: {
    category: 'ferry',
    label: 'Cotizar ferry desde Puerto La Cruz',
    hint: '¿Viajas a Margarita? Verifica cupos de pasajeros y vehículos.',
  },
  europa_schengen: {
    category: 'seguros',
    label: 'Cotizar seguro Espacio Schengen',
    hint: 'Asegura tu cobertura médica mínima obligatoria de €30.000.',
  },
  latam_caribe: {
    category: 'boleteria',
    label: 'Cotizar vuelos a Colombia y Panamá',
    hint: 'Compara rutas disponibles y tiempos de conexión seguros.',
  },
  usa: {
    category: 'seguros',
    label: 'Cotizar seguro médico para EE. UU.',
    hint: 'Protección recomendada por el alto costo hospitalario.',
  },
};

export function RequirementsChecklist({
  checkedIds,
  onToggleItem,
  onResetProfile,
  onSelectService,
  suggestedProfileId,
}: RequirementsChecklistProps) {
  const [selectedProfileId, setSelectedProfileId] = useState<string>(
    suggestedProfileId ?? REQUIREMENT_PROFILES[0].id,
  );

  useEffect(() => {
    if (suggestedProfileId) setSelectedProfileId(suggestedProfileId);
  }, [suggestedProfileId]);

  const activeProfile =
    REQUIREMENT_PROFILES.find((p) => p.id === selectedProfileId) ?? REQUIREMENT_PROFILES[0];

  const profileItemIds = activeProfile.items.map((item) => item.id);
  const completedCount = activeProfile.items.filter((item) => checkedIds.includes(item.id)).length;
  const totalCount = activeProfile.items.length;
  const progressPercent = Math.round((completedCount / totalCount) * 100);

  return (
    <section
      id="requisitos"
      data-section
      className="scroll-mt-20 md:scroll-mt-24 py-14 lg:py-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealOnScroll variant="blur-rise">
          <div className="max-w-2xl mx-auto text-center mb-10">
            <h2 className="font-display text-balance text-4xl sm:text-5xl font-semibold tracking-tight text-white">
              Revisa tus documentos antes de comprar
            </h2>
            <p className="text-base text-white/80 mt-3 leading-relaxed">
              Marca lo que ya tienes listo. Grace lo verá en tu resumen y sabrá qué falta por resolver.
            </p>
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 4 cols: Destination Profile Selector */}
          <RevealOnScroll variant="slide-left" className="lg:col-span-4">
            <div className="space-y-2.5" role="tablist" aria-label="Tipo de destino">
              {REQUIREMENT_PROFILES.map((profile, idx) => {
                const isSelected = profile.id === activeProfile.id;
                const doneInProfile = profile.items.filter((it) => checkedIds.includes(it.id)).length;
                return (
                  <button
                    key={profile.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    style={{ '--stagger-i': idx } as CSSProperties}
                    onClick={() => setSelectedProfileId(profile.id)}
                    onMouseMove={handleLiquidPointerMove}
                    onMouseLeave={handleLiquidPointerLeave}
                    className={`stagger-item liquid-spotlight liquid-card-interactive liquid-tilt-card w-full text-left p-4 rounded-2xl cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] ${
                      isSelected
                        ? 'liquid-glass-tint border-[#00695C]/40 text-[#0D2625]'
                        : 'liquid-glass-surface text-[#486361]'
                    }`}
                  >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold text-sm sm:text-base text-[#0D2625]">
                      {profile.label}
                    </span>
                    <span className="font-mono-tabular text-xs font-medium text-[#00695C] shrink-0">
                      {doneInProfile}/{profile.items.length}
                    </span>
                  </div>
                  <p className="text-xs text-[#486361] mt-1 leading-relaxed">
                    {profile.regionSummary}
                  </p>
                </button>
              );
            })}
            </div>
          </RevealOnScroll>

          {/* Right 8 cols: Liquid Glass Interactive Checklist */}
          <RevealOnScroll variant="slide-right" delayMs={100} className="lg:col-span-8">
            <div
              key={activeProfile.id}
              onMouseMove={handleLiquidPointerMove}
              className="liquid-glass-surface liquid-spotlight animate-glass-panel rounded-3xl p-5 sm:p-8"
            >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#0D2625]/10">
              <div>
                <h3 className="text-xl font-semibold text-[#0D2625]">{activeProfile.label}</h3>
                <p className="text-sm text-[#486361] mt-1">{activeProfile.leadTimeAdvice}</p>
              </div>
              <div className="sm:text-right shrink-0">
                <p
                  key={`${activeProfile.id}-${progressPercent}`}
                  className="animate-num-pop font-mono-tabular text-lg font-semibold text-[#00695C]"
                >
                  {completedCount} de {totalCount} listos ({progressPercent}%)
                </p>
                {completedCount > 0 && (
                  <button
                    type="button"
                    onClick={() => onResetProfile(profileItemIds)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#486361] hover:text-[#00695C] mt-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reiniciar lista</span>
                  </button>
                )}
              </div>
            </div>

            {/* Liquid Glass animated progress track */}
            <div
              className="w-full h-2 liquid-glass-rail rounded-full overflow-hidden mt-5 mb-6"
              role="progressbar"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Progreso de documentos para ${activeProfile.label}`}
            >
              <div
                className="h-full liquid-shimmer-bar bg-gradient-to-r from-[#00695C] to-[#00897B] rounded-full transition-all duration-500 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <ul className="divide-y divide-[#0D2625]/10">
              {activeProfile.items.map((item, idx) => {
                const isChecked = checkedIds.includes(item.id);
                return (
                  <li
                    key={item.id}
                    style={{ animationDelay: `${idx * 60}ms` }}
                    className="animate-card-enter py-4 first:pt-0 last:pb-0"
                  >
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={isChecked}
                      onClick={() => onToggleItem(item.id)}
                      className="w-full text-left flex items-start gap-3.5 group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] rounded"
                    >
                      {isChecked ? (
                        <CheckSquare
                          className="w-5 h-5 text-[#00695C] shrink-0 mt-0.5 animate-check-pop"
                          aria-hidden="true"
                        />
                      ) : (
                        <Square
                          className="w-5 h-5 text-[#486361] group-hover:text-[#00695C] group-hover:scale-110 transition-all duration-150 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      )}
                      <div className="flex-1">
                        <p
                          className={`text-sm sm:text-base font-medium transition-colors ${
                            isChecked ? 'line-through text-[#486361]' : 'text-[#0D2625]'
                          }`}
                        >
                          {item.label}{' '}
                          <span className="text-xs font-normal text-[#00695C]">
                            {item.mandatory ? '· Indispensable' : '· Recomendado'}
                          </span>
                        </p>
                        <p className="text-xs sm:text-sm text-[#486361] mt-1 leading-relaxed">
                          {item.detail}
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>

            {onSelectService && PROFILE_CTA[activeProfile.id] && (
              <div className="mt-6 pt-5 border-t border-[#0D2625]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs sm:text-sm text-[#486361]">
                  {PROFILE_CTA[activeProfile.id].hint}
                </p>
                <button
                  type="button"
                  onClick={() => onSelectService(PROFILE_CTA[activeProfile.id].category)}
                  className="liquid-btn-glass group inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#00695C] rounded-xl whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
                >
                  <span>{PROFILE_CTA[activeProfile.id].label}</span>
                  <ArrowRight
                    className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
              </div>
            )}
            </div>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
}
