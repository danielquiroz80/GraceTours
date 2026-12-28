import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { TRAVEL_PACKAGES } from '../data/catalog';
import { FEATURED_DESTINATIONS, type FeaturedDestination } from '../data/destinations';
import { LiquidGlass } from './LiquidGlass';

interface HeroSectionProps {
  selected: FeaturedDestination;
  isActive: boolean;
  onSelect: (destination: FeaturedDestination, origin?: { x: number; y: number }) => void;
  onStart: (cityId?: string) => void;
}

const ROTATION_MS = 7000;

export function HeroSection({ selected, isActive, onSelect, onStart }: HeroSectionProps) {
  const [rotating, setRotating] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const lensRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const pkg = TRAVEL_PACKAGES.find((p) => p.id === selected.packageId);

  useEffect(() => {
    if (!rotating || !isActive) return;
    const timer = window.setTimeout(() => {
      const index = FEATURED_DESTINATIONS.findIndex((d) => d.cityId === selected.cityId);
      const next = FEATURED_DESTINATIONS[(index + 1) % FEATURED_DESTINATIONS.length];
      const thumb = railRef.current?.querySelector(`[data-city="${next.cityId}"]`);
      const box = thumb?.getBoundingClientRect();
      onSelect(next, box && { x: box.left + box.width / 2, y: box.top + box.height / 2 });
    }, ROTATION_MS);
    return () => window.clearTimeout(timer);
  }, [rotating, isActive, selected, onSelect]);

  function handlePick(event: MouseEvent, destination: FeaturedDestination) {
    setRotating(false);
    const box = event.currentTarget.getBoundingClientRect();
    onSelect(destination, { x: box.left + box.width / 2, y: box.top + box.height / 2 });
  }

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
      className="on-photo relative min-h-[100svh] flex flex-col justify-end overflow-hidden text-white"
    >
      <div ref={lensRef} className="hero-lens" data-on="false" aria-hidden="true">
        <LiquidGlass bezel={70} strength={120} blur={0} className="w-full h-full rounded-full" />
      </div>

      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-24 sm:pb-10">
        <div data-hero-content className="max-w-2xl">
          <h1 className="word-rise font-display font-bold text-balance text-[clamp(2.6rem,6.4vw,5rem)] leading-[1.0] tracking-[-0.02em]">
            Cuéntanos tu viaje. Grace lo hace realidad.
          </h1>
          <p className="word-rise mt-5 text-lg text-white/90 leading-relaxed max-w-xl" style={{ animationDelay: '120ms' }}>
            Responde seis preguntas y Grace recibe por WhatsApp un resumen con todo lo que
            necesitas. Ella verifica cupos y tarifas reales, y te acompaña hasta tu regreso.
          </p>
          <div className="word-rise mt-7 flex flex-wrap gap-3" style={{ animationDelay: '220ms' }}>
            <button type="button" onClick={() => onStart()} className="btn-sun text-base">
              Armar mi viaje
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
            <a href="#proceso" className="btn-clear">Cómo trabaja Grace</a>
          </div>
        </div>

        <div data-hero-content className="mt-10 lg:mt-14 grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px] items-end">
          <div className="min-w-0">
            <div className="flex items-center gap-3 mb-3">
              <p className="font-semibold">Elige un destino y míralo de cerca</p>
              <button
                type="button"
                onClick={() => setRotating((on) => !on)}
                aria-label={rotating ? 'Pausar el cambio automático de destino' : 'Reanudar el cambio automático de destino'}
                className="w-11 h-11 grid place-items-center rounded-full hover:bg-white/15 cursor-pointer"
              >
                {rotating ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
            </div>
            <div ref={railRef} className="flex gap-3 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-1 py-1.5 snap-x scroll-px-4">
              {FEATURED_DESTINATIONS.map((destination) => {
                const active = destination.cityId === selected.cityId;
                return (
                  <button
                    key={destination.cityId}
                    type="button"
                    data-city={destination.cityId}
                    aria-pressed={active}
                    onClick={(event) => handlePick(event, destination)}
                    className={`group relative snap-start shrink-0 h-28 rounded-3xl overflow-hidden text-left cursor-pointer transition-[width,box-shadow] duration-500 ease-out ${
                      active ? 'w-44 shadow-[0_0_0_3px_#FFC27D]' : 'w-28 shadow-[0_0_0_1px_rgba(255,255,255,0.45)]'
                    }`}
                  >
                    <img
                      src={destination.thumbUrl}
                      alt=""
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <span className="absolute inset-0 bg-gradient-to-t from-[#03201E]/85 to-transparent" />
                    <span className="absolute inset-x-3 bottom-2.5 font-bold text-[15px]">{destination.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <LiquidGlass tone="deep" className="rounded-[28px] p-5">
            <div key={selected.cityId} className="step-next">
              <p className="font-display font-bold text-2xl">{selected.name}</p>
              <p className="text-sm text-white/80">
                {selected.place}
                {pkg ? ` · ${pkg.durationLabel}` : ''}
              </p>
              <p className="mt-2.5 text-[15px] leading-relaxed text-white/95">{selected.pitch}</p>
              <button
                type="button"
                onClick={() => onStart(selected.cityId)}
                className="btn-clear w-full mt-4 text-[15px]"
              >
                Quiero ir a {selected.name}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </LiquidGlass>
        </div>
      </div>
    </section>
  );
}
