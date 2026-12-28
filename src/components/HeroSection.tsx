import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { ArrowRight, BedDouble, Car, Pause, Plane, Play, ShieldCheck, Ship } from 'lucide-react';
import { GRACE_BRAND } from '../data/catalog';
import { FEATURED_DESTINATIONS, type FeaturedDestination } from '../data/destinations';
import type { ServiceCategory } from '../types/travel';
import { InstagramIcon } from './BrandIcons';
import { LiquidGlass } from './LiquidGlass';
import { RoutePicker } from './RoutePicker';

interface HeroSectionProps {
  selected: FeaturedDestination;
  isActive: boolean;
  origin: string;
  destination: string;
  onSelect: (destination: FeaturedDestination) => void;
  onRouteChange: (route: { origin: string; destination: string }) => void;
  onStart: () => void;
  onSelectService: (service: ServiceCategory) => void;
  onOpenLocal: () => void;
}

const ROTATION_MS = 7000;

/** Mismo orden en que Grace presenta sus servicios en Instagram. */
const SERVICES: { id: ServiceCategory; label: string; icon: typeof Plane }[] = [
  { id: 'boleteria', label: 'Boletos aéreos', icon: Plane },
  { id: 'traslados', label: 'Traslados terrestres', icon: Car },
  { id: 'hoteleria', label: 'Hoteles', icon: BedDouble },
  { id: 'seguros', label: 'Seguro de viaje', icon: ShieldCheck },
];

export function HeroSection({
  selected,
  isActive,
  origin,
  destination,
  onSelect,
  onRouteChange,
  onStart,
  onSelectService,
  onOpenLocal,
}: HeroSectionProps) {
  const [rotating, setRotating] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const lensRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!rotating || !isActive) return;
    const timer = window.setTimeout(() => {
      const index = FEATURED_DESTINATIONS.findIndex((d) => d.cityId === selected.cityId);
      onSelect(FEATURED_DESTINATIONS[(index + 1) % FEATURED_DESTINATIONS.length]);
    }, ROTATION_MS);
    return () => window.clearTimeout(timer);
  }, [rotating, isActive, selected, onSelect]);

  function handlePointer(event: PointerEvent<HTMLElement>) {
    const lens = lensRef.current;
    if (!lens || event.pointerType !== 'mouse') return;
    const box = event.currentTarget.getBoundingClientRect();
    const overContent = (event.target as Element).closest('[data-hero-content]');
    lens.style.transform = `translate3d(${event.clientX - box.left}px, ${event.clientY - box.top}px, 0)`;
    lens.dataset.on = overContent ? 'false' : 'true';
  }

  return (
    <section
      id="inicio"
      data-section
      onPointerMove={handlePointer}
      onPointerLeave={() => lensRef.current && (lensRef.current.dataset.on = 'false')}
      className="relative z-10 min-h-[100svh] flex flex-col justify-center text-white"
    >
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div ref={lensRef} className="hero-lens" data-on="false">
          <LiquidGlass bezel={70} strength={120} blur={0} className="w-full h-full rounded-full" />
        </div>
      </div>

      <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-24">
        <div data-hero-content className="on-photo max-w-3xl">
          <h1 className="word-rise font-display font-bold text-balance text-[clamp(2.5rem,6vw,4.75rem)] leading-[1.0] tracking-[-0.02em]">
            Viaja desde donde estés hasta donde quieras
          </h1>
          <p className="word-rise mt-5 text-lg text-white/90 leading-relaxed max-w-xl" style={{ animationDelay: '120ms' }}>
            Dile a Grace tu ruta. Ella te responde por WhatsApp con precios, horarios y
            disponibilidad.
          </p>
        </div>

        <div data-hero-content className="relative z-20 mt-8 max-w-5xl">
          <LiquidGlass tone="pearl" className="rounded-[28px] p-4 sm:p-6 text-[#0D2625]">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                onStart();
              }}
              className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto] items-end"
            >
              <RoutePicker idPrefix="hero" origin={origin} destination={destination} onChange={onRouteChange} />
              <button type="submit" className="btn-sun whitespace-nowrap">
                Armar mi viaje
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </form>
          </LiquidGlass>
        </div>

        <div data-hero-content className="on-photo mt-5 max-w-5xl grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5">
          {SERVICES.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" onClick={() => onSelectService(id)} className="btn-clear !px-3 sm:!px-5 text-sm sm:text-[15px]">
              <Icon className="w-4 h-4" aria-hidden="true" />
              {label}
            </button>
          ))}
          <button
            type="button"
            onClick={onOpenLocal}
            className="btn-clear col-span-2 text-[15px] !text-[#FFDDAF] shadow-[inset_0_0_0_1.5px_#FFC27D]"
          >
            <Ship className="w-4 h-4" aria-hidden="true" />
            Ferry y viajes en Venezuela
          </button>
        </div>

        <div data-hero-content className="on-photo mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/85">
          <a
            href={GRACE_BRAND.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-11 inline-flex items-center gap-2 font-semibold text-white hover:text-[#FFDDAF]"
          >
            <InstagramIcon className="w-5 h-5" />
            {GRACE_BRAND.instagramHandle}
          </a>
          <button
            type="button"
            onClick={() => setRotating((on) => !on)}
            aria-label={rotating ? 'Pausar el cambio de foto' : 'Reanudar el cambio de foto'}
            className="min-h-11 inline-flex items-center gap-2 cursor-pointer hover:text-white"
          >
            {rotating ? <Pause className="w-4 h-4" aria-hidden="true" /> : <Play className="w-4 h-4" aria-hidden="true" />}
            En la foto: {selected.name}
          </button>
        </div>
      </div>
    </section>
  );
}
