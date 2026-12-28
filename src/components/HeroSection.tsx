import { ArrowRight, BedDouble, Car, Plane, ShieldCheck, Ship } from 'lucide-react';
import { GRACE_BRAND, HERO_MEDIA } from '../data/catalog';
import type { ServiceCategory } from '../types/travel';
import {
  handleLiquidPointerLeave,
  handleLiquidPointerMove,
} from '../utils/liquidSpotlight';
import { ImageWithFallback } from './ImageWithFallback';

interface HeroSectionProps {
  onSelectService: (category: ServiceCategory) => void;
}

const QUICK_ENTRIES: {
  category: ServiceCategory;
  title: string;
  subtitle: string;
  icon: typeof Plane;
  iconAnim: string;
}[] = [
  {
    category: 'boleteria',
    title: 'Rutas y vuelos',
    subtitle: 'Vuelos nacionales e internacionales desde BLA y CCS',
    icon: Plane,
    iconAnim: 'animate-plane-glide',
  },
  {
    category: 'ferry',
    title: 'Ferris PLC',
    subtitle: 'Pasajeros y vehículos hacia Punta de Piedras, Margarita',
    icon: Ship,
    iconAnim: 'animate-ship-bob',
  },
  {
    category: 'hoteleria',
    title: 'Hotelería',
    subtitle: 'Posadas, apartamentos, hoteles 4★ y resorts 5★ a medida',
    icon: BedDouble,
    iconAnim: 'animate-icon-float',
  },
  {
    category: 'traslados',
    title: 'Traslados',
    subtitle: 'Unidades privadas puerta a puerta a nivel nacional',
    icon: Car,
    iconAnim: 'animate-icon-float stagger-2',
  },
  {
    category: 'seguros',
    title: 'Seguros de viaje',
    subtitle: 'Asistencia nacional, Caribe, EE. UU. y Espacio Schengen',
    icon: ShieldCheck,
    iconAnim: 'animate-icon-float stagger-4',
  },
];

export function HeroSection({ onSelectService }: HeroSectionProps) {
  return (
    <section
      id="inicio"
      className="relative bg-transparent border-b border-white/60"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
        {/* Balanced 2-column split with items-stretch */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2 text-center lg:text-left">
            <div>
              <p className="animate-hero-enter text-sm font-semibold text-[#00695C] mb-3 sm:mb-4">
                {GRACE_BRAND.city} · Viajes nacionales e internacionales
              </p>

              <h1 className="animate-hero-enter stagger-1 font-display text-balance text-[clamp(2rem,4vw,3.35rem)] font-semibold leading-[1.1] tracking-tight text-[#0D2625] mb-5">
                Diseña tu viaje a tu ritmo, con asesoría real antes de comprar.
              </h1>

              <p className="animate-hero-enter stagger-2 text-base sm:text-lg text-[#486361] leading-relaxed max-w-xl mx-auto lg:mx-0 mb-8">
                En Grace Tours te acompañamos paso a paso desde Puerto La Cruz. Configura aquí tus
                vuelos, ferris a Margarita, hoteles, traslados y seguro para recibir una cotización
                clara, verificada y sin sorpresas.
              </p>

              <div className="animate-hero-enter stagger-3 flex flex-col sm:flex-row flex-wrap items-center justify-center lg:justify-start gap-3.5 sm:gap-4">
                <button
                  type="button"
                  onClick={() => onSelectService('boleteria')}
                  className="liquid-btn-primary animate-cta-sheen group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm sm:text-base font-semibold text-white rounded-xl whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
                >
                  <span>Armar mi viaje ahora</span>
                  <ArrowRight
                    className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>

                <a
                  href="#ferris"
                  className="liquid-btn-glass w-full sm:w-auto inline-flex items-center justify-center px-5 py-3.5 rounded-xl text-sm sm:text-base font-semibold text-[#00695C] hover:text-[#004D43] whitespace-nowrap"
                >
                  Consultar ferris Puerto La Cruz
                </a>
              </div>
            </div>

            <div
              onMouseMove={handleLiquidPointerMove}
              className="animate-hero-enter stagger-4 mt-8 lg:mt-10 liquid-glass-surface liquid-spotlight rounded-2xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm"
            >
              <div className="transition-transform duration-200 hover:-translate-y-0.5">
                <p className="font-semibold text-[#0D2625]">Atención 1 a 1</p>
                <p className="text-xs sm:text-sm text-[#486361] mt-0.5">
                  Trato directo con tu asesora, sin call centers.
                </p>
              </div>
              <div className="sm:border-l sm:border-[#00695C]/12 sm:pl-4 transition-transform duration-200 hover:-translate-y-0.5">
                <p className="font-semibold text-[#0D2625]">Compra guiada</p>
                <p className="text-xs sm:text-sm text-[#486361] mt-0.5">
                  Verificamos tarifas, equipaje y requisitos vigentes.
                </p>
              </div>
              <div className="sm:border-l sm:border-[#00695C]/12 sm:pl-4 transition-transform duration-200 hover:-translate-y-0.5">
                <p className="font-semibold text-[#0D2625]">Sede en Oriente</p>
                <p className="text-xs sm:text-sm text-[#486361] mt-0.5">
                  Especialistas en salidas desde Puerto La Cruz.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 animate-hero-enter stagger-2">
            <div className="group relative h-72 sm:h-96 lg:h-full min-h-[340px] rounded-3xl overflow-hidden bg-[#EFF4F4] border-2 border-white/85 shadow-[0_24px_54px_-18px_rgba(0,77,67,0.34)]">
              <ImageWithFallback
                src={HERO_MEDIA.imageUrl}
                alt={HERO_MEDIA.imageAlt}
                fallbackTitle="Bahía de Mochima y Puerto La Cruz"
                className="w-full h-full object-cover animate-ken-burns"
              />
              {/* Subtle top-left glass reflection glare on frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/25 via-transparent to-[#004D43]/15"
              />
              <div className="animate-float-gentle absolute inset-x-3.5 bottom-3.5 sm:inset-x-4 sm:bottom-4 rounded-2xl liquid-glass-photo-caption p-4 sm:p-5">
                <p className="text-xs font-medium text-[#EBF5F3]">
                  Anzoátegui · Puerta al Caribe venezolano
                </p>
                <p className="text-sm sm:text-base font-medium text-white mt-0.5 leading-snug">
                  Coordinación directa de ferris a Margarita, vuelos desde BLA/CCS y paquetes a medida.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 5-column interactive Liquid Glass 3D tilt quick-jump row */}
        <div className="mt-10 pt-8 border-t border-white/60 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {QUICK_ENTRIES.map((item, idx) => {
            const Icon = item.icon;
            const staggerClass = `stagger-${Math.min(5, idx + 1)}`;
            return (
              <button
                key={item.category}
                type="button"
                onClick={() => onSelectService(item.category)}
                onMouseMove={handleLiquidPointerMove}
                onMouseLeave={handleLiquidPointerLeave}
                className={`animate-hero-enter ${staggerClass} group liquid-glass-surface liquid-spotlight liquid-card-interactive liquid-tilt-card text-left p-4 rounded-2xl cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="liquid-glass-icon w-10 h-10 rounded-xl flex items-center justify-center text-[#00695C] transition-transform duration-300 ease-out group-hover:scale-110">
                    <Icon className={`w-4 h-4 ${item.iconAnim}`} aria-hidden="true" />
                  </span>
                  <ArrowRight
                    className="w-4 h-4 text-[#486361] group-hover:text-[#00695C] group-hover:translate-x-1.5 transition-all duration-200"
                    aria-hidden="true"
                  />
                </div>
                <p className="text-base font-semibold text-[#0D2625]">{item.title}</p>
                <p className="text-xs sm:text-sm text-[#486361] mt-1 leading-relaxed">
                  {item.subtitle}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
