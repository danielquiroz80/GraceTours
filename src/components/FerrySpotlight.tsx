import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowLeftRight, Car, Footprints, Play } from 'lucide-react';
import { FERRY_SCHEDULES } from '../data/catalog';
import { LiquidGlass } from './LiquidGlass';
import { RevealOnScroll } from './RevealOnScroll';

interface FerrySpotlightProps {
  onConfigureFerry: () => void;
}

const P0 = { x: 150, y: 250 };
const P1 = { x: 440, y: 40 };
const P2 = { x: 850, y: 170 };

function pointAt(t: number) {
  const u = 1 - t;
  return {
    x: u * u * P0.x + 2 * u * t * P1.x + t * t * P2.x,
    y: u * u * P0.y + 2 * u * t * P1.y + t * t * P2.y,
  };
}

/** "07:00 a.m." a minutos desde medianoche */
function toMinutes(label: string): number {
  const match = /(\d+):(\d+)\s*([ap])/.exec(label);
  if (!match) return 0;
  const hour = (Number(match[1]) % 12) + (match[3] === 'p' ? 12 : 0);
  return hour * 60 + Number(match[2]);
}

function toClock(minutes: number): string {
  const hour = Math.floor(minutes / 60) % 24;
  return `${hour % 12 || 12}:${String(minutes % 60).padStart(2, '0')} ${hour < 12 ? 'a.m.' : 'p.m.'}`;
}

function transitMinutes(label: string): number[] {
  return [...label.matchAll(/(\d+) h(?: (\d+) min)?/g)].map((m) => Number(m[1]) * 60 + Number(m[2] ?? 0));
}

export function FerrySpotlight({ onConfigureFerry }: FerrySpotlightProps) {
  const [returning, setReturning] = useState(false);
  const [slot, setSlot] = useState<0 | 1>(0);
  const [withCar, setWithCar] = useState(false);
  const [progress, setProgress] = useState(0.5);
  const frame = useRef(0);
  const mapRef = useRef<HTMLDivElement>(null);

  const schedule = FERRY_SCHEDULES[(returning ? 2 : 0) + slot];
  const [open, close] = schedule.window.split(' – ').map(toMinutes);
  const transit = transitMinutes(schedule.transit);
  const steps = [
    {
      title: 'Llega al terminal',
      time: `Antes de las ${toClock(open - (withCar ? 180 : 120))}`,
      detail: withCar ? '3 horas antes, con título de propiedad o autorización' : '2 horas antes, con cédula laminada vigente',
    },
    { title: 'Zarpe', time: `${toClock(open)} a ${toClock(close)}`, detail: 'Ventana referencial de salida' },
    { title: 'Travesía', time: schedule.transit, detail: 'Según la embarcación y el clima' },
    {
      title: 'Desembarque',
      time: `${toClock(open + transit[0])} a ${toClock(close + transit[1])}`,
      detail: returning ? 'Puerto La Cruz' : 'Punta de Piedras, Margarita',
    },
  ];
  const activeStep = progress < 0.06 ? 0 : progress < 0.18 ? 1 : progress < 0.94 ? 2 : 3;
  const ship = pointAt(returning ? 1 - progress : progress);

  function sail() {
    cancelAnimationFrame(frame.current);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 6500);
      setProgress(t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
      if (t < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }

  useEffect(() => {
    const el = mapRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        sail();
      },
      { threshold: 0.4 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame.current);
    };
  }, [returning, slot]);

  const toggle = (on: boolean) =>
    `min-h-11 px-4 rounded-full text-[15px] font-semibold cursor-pointer transition-colors duration-200 inline-flex items-center gap-2 ${
      on ? 'bg-white text-[#06302D]' : 'text-white hover:bg-white/15'
    }`;

  return (
    <section id="ferris" data-section className="on-photo py-24 lg:py-28 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealOnScroll variant="blur-rise">
          <div className="max-w-2xl mb-8">
            <h2 className="font-display font-bold text-balance text-4xl sm:text-5xl leading-[1.05] tracking-tight">
              Tu ferry a Margarita, hora por hora
            </h2>
            <p className="mt-3 text-lg text-white/85">
              Elige sentido y horario para ver cómo sería tu día. Grace confirma el zarpe activo antes
              de tu compra.
            </p>
          </div>
        </RevealOnScroll>

        <LiquidGlass tone="deep" className="rounded-[28px] overflow-hidden">
          <div className="p-4 sm:p-6 flex flex-wrap gap-3 items-center">
            <button type="button" onClick={() => setReturning((r) => !r)} className="btn-clear text-[15px]">
              <ArrowLeftRight className={`w-4 h-4 transition-transform duration-500 ${returning ? 'rotate-180' : ''}`} aria-hidden="true" />
              {returning ? 'Margarita a Puerto La Cruz' : 'Puerto La Cruz a Margarita'}
            </button>
            <div role="group" aria-label="Horario" className="flex p-0.5 rounded-full bg-black/25">
              <button type="button" aria-pressed={slot === 0} onClick={() => setSlot(0)} className={toggle(slot === 0)}>Mañana</button>
              <button type="button" aria-pressed={slot === 1} onClick={() => setSlot(1)} className={toggle(slot === 1)}>Tarde</button>
            </div>
            <div role="group" aria-label="Tipo de embarque" className="flex p-0.5 rounded-full bg-black/25">
              <button type="button" aria-pressed={!withCar} onClick={() => setWithCar(false)} className={toggle(!withCar)}>
                <Footprints className="w-4 h-4" aria-hidden="true" /> A pie
              </button>
              <button type="button" aria-pressed={withCar} onClick={() => setWithCar(true)} className={toggle(withCar)}>
                <Car className="w-4 h-4" aria-hidden="true" /> Con carro
              </button>
            </div>
          </div>

          <div ref={mapRef} className="relative">
            <svg viewBox="0 0 1000 320" className="block w-full h-auto" role="img" aria-label="Ilustración de la ruta entre Puerto La Cruz y Margarita">
              <defs>
                <linearGradient id="ferry-sea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#1FA396" stopOpacity="0.75" />
                  <stop offset="1" stopColor="#04504A" stopOpacity="0.8" />
                </linearGradient>
              </defs>
              <rect width="1000" height="320" fill="url(#ferry-sea)" />
              {[70, 120, 175, 235, 285].map((y, i) => (
                <path key={y} d={`M${-40 + i * 30} ${y} q 30 -10 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0`} fill="none" stroke="#fff" strokeOpacity={0.09} strokeWidth="2" />
              ))}
              <path d="M0 215 C60 190 95 225 150 250 C205 275 190 320 210 320 L0 320Z" fill="#CFE3B4" />
              <path d="M0 235 C50 215 90 245 130 270 C160 290 160 320 170 320 L0 320Z" fill="#5E9B62" />
              <path d="M850 170 C870 125 930 115 965 135 C1010 160 985 215 940 222 C900 228 840 210 850 170Z" fill="#F4DFB0" />
              <path d="M872 170 C890 140 930 132 955 147 C985 165 965 200 935 205 C905 209 865 197 872 170Z" fill="#5E9B62" />
              <path d={`M${P0.x} ${P0.y} Q${P1.x} ${P1.y} ${P2.x} ${P2.y}`} fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="3" strokeDasharray="4 11" strokeLinecap="round" />
              <circle cx={P0.x} cy={P0.y} r="8" fill="#FFC27D" stroke="#fff" strokeWidth="3" />
              <circle cx={P2.x} cy={P2.y} r="8" fill="#FFC27D" stroke="#fff" strokeWidth="3" />
              <g transform={`translate(${ship.x} ${ship.y}) scale(${returning ? -1 : 1} 1)`}>
                <path d="M-46 14 q -16 -5 -34 3" fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="4" strokeLinecap="round" />
                <path d="M-42 0 H46 L32 18 H-34Z" fill="#fff" />
                <path d="M-39 8 H40 L32 18 H-34Z" fill="#00796B" />
                <path d="M-30 -14 H18 L26 0 H-30Z" fill="#EAF6F3" />
                <path d="M-22 -9 H12" stroke="#06302D" strokeWidth="4" strokeDasharray="6 4" />
                <path d="M-18 -26 H-6 V-14 H-18Z" fill="#FFC27D" />
              </g>
            </svg>
            <p className="absolute left-2 sm:left-6 bottom-2 px-3 py-1 rounded-full bg-[#03201E]/75 font-semibold text-sm">Puerto La Cruz</p>
            <p className="absolute right-2 sm:right-6 bottom-2 sm:bottom-12 px-3 py-1 rounded-full bg-[#03201E]/75 font-semibold text-sm">Punta de Piedras</p>
          </div>

          <div className="px-4 sm:px-6 pt-4 flex items-center gap-4">
            <button type="button" onClick={sail} aria-label="Repetir la travesía" className="w-11 h-11 shrink-0 grid place-items-center rounded-full bg-white/15 hover:bg-white/25 cursor-pointer">
              <Play className="w-4 h-4" />
            </button>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(progress * 100)}
              onChange={(event) => {
                cancelAnimationFrame(frame.current);
                setProgress(Number(event.target.value) / 100);
              }}
              aria-label="Mover el ferry por la ruta"
              aria-valuetext={steps[activeStep].title}
              className="range-sun w-full h-11 cursor-pointer"
            />
          </div>

          <ol className="p-4 sm:p-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((item, index) => (
              <li
                key={item.title}
                className={`rounded-2xl p-4 transition-[background-color,transform] duration-300 ${
                  index === activeStep ? 'bg-white/22 -translate-y-1' : 'bg-white/7'
                }`}
              >
                <p className="text-sm text-white/80">{item.title}</p>
                <p className="mt-0.5 font-display font-bold text-xl leading-tight">{item.time}</p>
                <p className="mt-1.5 text-sm text-white/80">{item.detail}</p>
              </li>
            ))}
          </ol>

          <div className="px-4 sm:px-6 pb-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-white/80 max-w-xl">
              Horarios referenciales. Las navieras los cambian por mantenimiento o clima.
            </p>
            <button type="button" onClick={onConfigureFerry} className="btn-sun">
              Cotizar mi ferry
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </LiquidGlass>
      </div>
    </section>
  );
}
