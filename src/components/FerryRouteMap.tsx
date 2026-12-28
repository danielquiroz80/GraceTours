import { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';

interface FerryRouteMapProps {
  returning: boolean;
  withCar: boolean;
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

/** Ilustración de la travesía. Sin horarios: esos los confirma Grace por chat. */
export function FerryRouteMap({ returning, withCar }: FerryRouteMapProps) {
  const [progress, setProgress] = useState(0.5);
  const frame = useRef(0);
  const mapRef = useRef<HTMLDivElement>(null);
  const ship = pointAt(returning ? 1 - progress : progress);
  const steps = [
    {
      title: 'Documentos',
      detail: withCar
        ? 'Cédula vigente y título de propiedad o carnet de circulación. Si el carro es de otra persona, autorización.'
        : 'Cédula vigente de cada pasajero. Los menores, con partida de nacimiento.',
    },
    {
      title: 'Embarque',
      detail: withCar ? 'El carro sube a la bodega y tú viajas en el salón que elijas.' : 'Entras a pie y viajas en el salón que elijas.',
    },
    {
      title: 'Llegada',
      detail: returning ? 'Desembarcas en Puerto La Cruz.' : 'Desembarcas en Punta de Piedras, Margarita.',
    },
    { title: 'Horario y precio', detail: 'Grace te los confirma por chat con la naviera antes de comprar.' },
  ];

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
  }, [returning]);

  return (
    <div className="on-photo rounded-t-3xl overflow-hidden bg-[#06302D] text-white">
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
        <button type="button" onClick={sail} aria-label="Repetir la travesía" className="absolute top-3 right-3 w-11 h-11 grid place-items-center rounded-full bg-[#03201E]/60 hover:bg-[#03201E]/85 cursor-pointer">
          <Play className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
      <ul className="p-4 sm:p-6 grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((item) => (
          <li key={item.title}>
            <p className="font-display font-bold text-lg text-[#FFDDAF]">{item.title}</p>
            <p className="mt-1 text-[15px] leading-relaxed text-white/90">{item.detail}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
