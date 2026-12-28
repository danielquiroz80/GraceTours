import type { CSSProperties } from 'react';
import { ArrowRight, MapPin, MessageCircle } from 'lucide-react';
import { GRACE_BRAND } from '../data/catalog';
import {
  handleLiquidPointerLeave,
  handleLiquidPointerMove,
} from '../utils/liquidSpotlight';
import { RevealOnScroll } from './RevealOnScroll';

interface AdvisorProcessSectionProps {
  planCount: number;
  onOpenPlan: () => void;
}

const PROCESS_STEPS = [
  {
    number: '01.',
    title: 'Exploras y armas tu plan aquí',
    detail:
      'Seleccionas vuelos, ferris desde Puerto La Cruz, hoteles, traslados o seguro con tus fechas, viajeros y preferencias para cotizar sin rodeos.',
  },
  {
    number: '02.',
    title: 'Grace verifica tarifas reales y cupos',
    detail:
      'Revisamos disponibilidad vigente en aerolíneas, navieras y hoteles para enviarte opciones concretas y comparadas.',
  },
  {
    number: '03.',
    title: 'Compra acompañada y sin letras pequeñas',
    detail:
      'Te explicamos políticas de equipaje, cambios, tasas y documentos antes de realizar cualquier pago.',
  },
  {
    number: '04.',
    title: 'Acompañamiento hasta tu regreso',
    detail:
      'Seguimiento de tu check-in, alertas de embarque y contacto directo en caso de ajustes durante el viaje.',
  },
];

export function AdvisorProcessSection({
  planCount,
  onOpenPlan,
}: AdvisorProcessSectionProps) {
  return (
    <section id="asesoria" className="scroll-mt-20 md:scroll-mt-24 py-14 lg:py-20 bg-transparent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealOnScroll variant="blur-rise">
          {/* Centered Section Header */}
          <div className="max-w-2xl mx-auto text-center mb-10">
            <p className="text-sm font-semibold text-[#00695C] mb-2">
              05. Acompañamiento personalizado
            </p>
            <h2 className="font-display text-balance text-3xl sm:text-4xl font-semibold tracking-tight text-[#0D2625]">
              Una agencia personal, cercana y responsable desde Puerto La Cruz
            </h2>
            <p className="text-base text-[#486361] mt-3 leading-relaxed">
              Grace Tours es una agencia independiente atendida directamente por su asesora. No
              compites con respuestas automáticas: cada viaje se planifica cuidando tu presupuesto,
              tus tiempos de conexión y tu tranquilidad.
            </p>
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left 5 cols: Direct Contact & Action Liquid Glass Card */}
          <RevealOnScroll variant="slide-left" className="lg:col-span-5 flex">
            <div
              onMouseMove={handleLiquidPointerMove}
              onMouseLeave={handleLiquidPointerLeave}
              className="w-full liquid-glass-surface liquid-spotlight liquid-card-interactive liquid-tilt-card rounded-3xl p-6 sm:p-8 flex flex-col justify-between text-center lg:text-left"
            >
              <div>
                <h3 className="text-lg font-semibold text-[#0D2625] pb-4 border-b border-[#0D2625]/10">
                  Contacto directo con Grace
                </h3>

                <div className="mt-5 space-y-3 text-sm text-[#486361]">
                  <p className="flex items-center justify-center lg:justify-start gap-2.5 text-[#0D2625] font-medium">
                    <span className="relative inline-flex items-center justify-center w-6 h-6 shrink-0">
                      <span
                        aria-hidden="true"
                        className="animate-pin-ripple absolute inset-0 rounded-full bg-[#00897B]/25"
                      />
                      <MapPin className="relative w-4 h-4 text-[#00695C]" aria-hidden="true" />
                    </span>
                    <span>Sede principal: {GRACE_BRAND.city}, {GRACE_BRAND.country}</span>
                  </p>
                  <p>{GRACE_BRAND.hours}</p>
                  <p>
                    WhatsApp directo:{' '}
                    <a
                      href={`https://wa.me/${GRACE_BRAND.whatsappNumber}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#00695C] hover:text-[#004D43] underline underline-offset-2"
                    >
                      {GRACE_BRAND.whatsappDisplay}
                    </a>
                  </p>
                  <p>Correo: {GRACE_BRAND.email}</p>
                </div>
              </div>

              <div className="mt-7 pt-5 border-t border-[#0D2625]/10 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={onOpenPlan}
                  className="liquid-btn-primary animate-cta-sheen group w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm sm:text-base font-semibold text-white rounded-xl cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {planCount > 0
                      ? `Revisar Mi Plan (${planCount}) y solicitar asesoría`
                      : 'Solicitar asesoría personalizada'}
                  </span>
                  <ArrowRight
                    className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>

                <a
                  href={`https://wa.me/${GRACE_BRAND.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="liquid-btn-glass w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#00695C] rounded-xl"
                >
                  <span>Escribir directo al {GRACE_BRAND.whatsappDisplay}</span>
                </a>
              </div>
            </div>
          </RevealOnScroll>

          {/* Right 7 cols: 4-Step Editorial Accompaniment Liquid Glass Card */}
          <RevealOnScroll variant="slide-right" delayMs={110} className="lg:col-span-7 flex">
            <div
              onMouseMove={handleLiquidPointerMove}
              className="w-full liquid-glass-surface liquid-spotlight rounded-3xl p-6 sm:p-8"
            >
              <h3 className="text-lg font-semibold text-[#0D2625] pb-4 border-b border-[#0D2625]/10 text-center lg:text-left">
                Cómo trabajamos contigo
              </h3>
              <ol className="divide-y divide-[#0D2625]/10 mt-2">
                {PROCESS_STEPS.map((step, idx) => (
                  <li
                    key={step.number}
                    style={{ '--stagger-i': idx } as CSSProperties}
                    className="stagger-item group py-5 first:pt-4 last:pb-0 flex items-start gap-4"
                  >
                    <span className="liquid-glass-icon font-mono-tabular text-xs font-bold text-[#00695C] w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-rotate-3">
                      {step.number}
                    </span>
                    <div>
                      <h4 className="text-base font-semibold text-[#0D2625]">{step.title}</h4>
                      <p className="text-sm text-[#486361] mt-1 leading-relaxed">{step.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
}
