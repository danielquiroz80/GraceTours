import type { CSSProperties } from 'react';
import { ArrowUpRight, Clock, Ship } from 'lucide-react';
import { FERRY_MEDIA, FERRY_SCHEDULES } from '../data/catalog';
import { handleLiquidPointerMove } from '../utils/liquidSpotlight';
import { ImageWithFallback } from './ImageWithFallback';
import { RevealOnScroll } from './RevealOnScroll';

interface FerrySpotlightProps {
  onConfigureFerry: () => void;
}

export function FerrySpotlight({ onConfigureFerry }: FerrySpotlightProps) {
  return (
    <section
      id="ferris"
      className="scroll-mt-20 md:scroll-mt-24 py-14 lg:py-20 bg-transparent border-b border-white/60"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealOnScroll variant="blur-rise">
          {/* Centered Section Header */}
          <div className="max-w-2xl mx-auto text-center mb-10">
            <p className="text-sm font-semibold text-[#00695C] mb-2">
              02. Especialidad local en Puerto La Cruz
            </p>
            <h2 className="font-display text-balance text-3xl sm:text-4xl font-semibold tracking-tight text-[#0D2625]">
              Ferris Puerto La Cruz ↔ Isla de Margarita
            </h2>
            <p className="text-base text-[#486361] mt-3 leading-relaxed">
              Con sede en Puerto La Cruz, te ahorramos filas e incertidumbre con las navieras.
              Verificamos zarpes vigentes, cupos de vehículos, horarios de chequeo y traslados
              hacia el terminal.
            </p>
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left 5 cols: Editorial Photo with floating Liquid Glass caption */}
          <RevealOnScroll variant="slide-left" className="lg:col-span-5 flex">
            <div className="group relative w-full rounded-3xl overflow-hidden bg-[#EFF4F4] border-2 border-white/85 shadow-[0_22px_48px_-18px_rgba(0,77,67,0.32)] h-64 sm:h-80 lg:h-full min-h-[280px]">
              <ImageWithFallback
                src={FERRY_MEDIA.imageUrl}
                alt={FERRY_MEDIA.imageAlt}
                fallbackTitle="Ferry Puerto La Cruz — Margarita"
                className="w-full h-full object-cover animate-ken-burns"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-[#004D43]/20"
              />
              <div className="animate-float-gentle absolute inset-x-3.5 bottom-3.5 rounded-2xl liquid-glass-photo-caption p-3.5 sm:p-4">
                <p className="text-xs font-medium text-[#EBF5F3]">
                  Salida directa desde Oriente
                </p>
                <p className="text-sm font-medium text-white mt-0.5">
                  Puerto La Cruz / Guanta ↔ Punta de Piedras (pasajeros y vehículos)
                </p>
              </div>
            </div>
          </RevealOnScroll>

          {/* Right 7 cols: Liquid Glass Reference Schedule & Embarkation Rules */}
          <RevealOnScroll variant="slide-right" delayMs={110} className="lg:col-span-7 flex">
            <div
              onMouseMove={handleLiquidPointerMove}
              className="w-full flex flex-col justify-between liquid-glass-surface liquid-spotlight rounded-3xl p-5 sm:p-8"
            >
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#0D2625]/10 text-center sm:text-left">
                  <div>
                    <h3 className="text-lg font-semibold text-[#0D2625]">
                      Ventanas referenciales de zarpe
                    </h3>
                    <p className="text-sm text-[#486361] mt-0.5">
                      Terminales Eulalia Buroz / Puerto de Guanta ↔ Punta de Piedras
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onConfigureFerry}
                    className="liquid-btn-primary animate-cta-sheen group w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white rounded-xl whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
                  >
                    <Ship className="w-4 h-4 shrink-0 animate-ship-bob" aria-hidden="true" />
                    <span>Cotizar mi ferry</span>
                    <ArrowUpRight
                      className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </button>
                </div>

                {/* Mobile stacked schedule cards (zero horizontal scroll needed) */}
                <div className="md:hidden divide-y divide-[#0D2625]/10 mt-2">
                  {FERRY_SCHEDULES.map((row, idx) => (
                    <div
                      key={row.id}
                      style={{ '--stagger-i': idx } as CSSProperties}
                      className="stagger-item py-3.5 space-y-1"
                    >
                      <p className="text-sm font-semibold text-[#0D2625]">{row.route}</p>
                      <p className="text-xs text-[#486361]">{row.type}</p>
                      <p className="text-xs font-mono-tabular text-[#00695C] font-medium pt-0.5">
                        {row.window} · {row.transit}
                      </p>
                      <p className="text-xs text-[#486361]">{row.boarding}</p>
                    </div>
                  ))}
                </div>

                {/* Desktop / Tablet schedule table */}
                <div className="hidden md:block overflow-x-auto mt-4">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#0D2625]/10 text-xs font-semibold text-[#486361]">
                        <th className="py-3 pr-4">Ruta</th>
                        <th className="py-3 px-3">Horario estimado</th>
                        <th className="py-3 px-3">Travesía</th>
                        <th className="py-3 pl-3">Recomendación</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#0D2625]/8 text-sm">
                      {FERRY_SCHEDULES.map((row, idx) => (
                        <tr
                          key={row.id}
                          style={{ '--stagger-i': idx } as CSSProperties}
                          className="stagger-item transition-colors duration-150 hover:bg-[#EBF5F3]/60"
                        >
                          <td className="py-3.5 pr-4 font-medium text-[#0D2625]">
                            {row.route}
                            <span className="block text-xs font-normal text-[#486361] mt-0.5">
                              {row.type}
                            </span>
                          </td>
                          <td className="py-3.5 px-3 font-mono-tabular text-xs sm:text-sm text-[#00695C] whitespace-nowrap">
                            {row.window}
                          </td>
                          <td className="py-3.5 px-3 font-mono-tabular text-xs sm:text-sm text-[#486361] whitespace-nowrap">
                            {row.transit}
                          </td>
                          <td className="py-3.5 pl-3 text-xs sm:text-sm text-[#486361]">
                            {row.boarding}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-[#0D2625]/10 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-center sm:text-left">
                <div style={{ '--stagger-i': 3 } as CSSProperties} className="stagger-item">
                  <p className="font-semibold text-[#0D2625]">Embarque peatonal</p>
                  <p className="text-xs text-[#486361] mt-1 leading-relaxed">
                    Presentarse 2 horas antes con cédula laminada vigente. Equipaje sin exceso.
                  </p>
                </div>
                <div style={{ '--stagger-i': 4 } as CSSProperties} className="stagger-item">
                  <p className="font-semibold text-[#0D2625]">Embarque con vehículo</p>
                  <p className="text-xs text-[#486361] mt-1 leading-relaxed">
                    Presentarse 3 horas antes con título de propiedad o autorización notariada.
                  </p>
                </div>
                <div style={{ '--stagger-i': 5 } as CSSProperties} className="stagger-item">
                  <p className="font-semibold text-[#0D2625] flex items-center justify-center sm:justify-start gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#00695C] animate-icon-float" aria-hidden="true" />
                    <span>Confirmación real</span>
                  </p>
                  <p className="text-xs text-[#486361] mt-1 leading-relaxed">
                    Los itinerarios navieros varían por mantenimiento o clima; Grace confirma el zarpe activo el día de tu compra.
                  </p>
                </div>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
}
