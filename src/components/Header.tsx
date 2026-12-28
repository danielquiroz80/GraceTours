import { useEffect, useRef, useState } from 'react';
import { Briefcase, Menu, X } from 'lucide-react';
import { GRACE_BRAND } from '../data/catalog';
import { useBackToClose } from '../utils/backStack';
import { InstagramIcon } from './BrandIcons';
import { LiquidGlass } from './LiquidGlass';

interface HeaderProps {
  planCount: number;
  activeSection: string;
  onOpenPlan: () => void;
}

const NAV_LINKS = [
  { href: '#asistente', label: 'Arma tu viaje' },
  { href: '#planificador', label: 'Servicios' },
  { href: '#paquetes', label: 'Paquetes' },
  { href: '#local', label: 'Ferry y Venezuela' },
  { href: '#proceso', label: 'Cómo trabaja' },
  { href: '#requisitos', label: 'Documentos' },
];

export function Header({ planCount, activeSection, onOpenPlan }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  useBackToClose(menuOpen, () => setMenuOpen(false));
  const [pulse, setPulse] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const prevCount = useRef(planCount);

  useEffect(() => {
    const update = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / max));
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${ratio})`;
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  useEffect(() => {
    const grew = planCount > prevCount.current;
    prevCount.current = planCount;
    if (!grew) return;
    setPulse(true);
    const timer = window.setTimeout(() => setPulse(false), 450);
    return () => window.clearTimeout(timer);
  }, [planCount]);

  return (
    <div className="on-photo fixed inset-x-0 top-[max(0.75rem,env(safe-area-inset-top))] z-40 px-3 sm:px-6">
      <LiquidGlass
        as="header"
        tone="deep"
        bezel={18}
        strength={46}
        className="max-w-6xl mx-auto rounded-full h-16 pl-5 pr-2 flex items-center justify-between gap-4"
      >
        <a href="#inicio" aria-label="Grace Tours, inicio" className="shrink-0 rounded-lg">
          <span className="w-[88px] h-12 overflow-hidden flex items-center">
            <img
              src={GRACE_BRAND.logoSrc}
              alt="Grace Tours"
              className="w-full h-auto brightness-0 invert"
            />
          </span>
        </a>

        <nav aria-label="Navegación principal" className="hidden lg:flex items-center gap-1 text-sm">
          {NAV_LINKS.map((link) => {
            const active = `#${activeSection}` === link.href;
            return (
              <a
                key={link.href}
                href={link.href}
                aria-current={active ? 'true' : undefined}
                className={`px-3.5 py-2 rounded-full font-semibold whitespace-nowrap transition-colors duration-200 ${
                  active ? 'bg-white/22 text-white' : 'text-white/85 hover:text-white hover:bg-white/12'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 shrink-0">
          <a
            href={GRACE_BRAND.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Instagram ${GRACE_BRAND.instagramHandle}`}
            className="w-12 h-12 grid place-items-center rounded-full text-white hover:bg-white/15"
          >
            <InstagramIcon className="w-6 h-6" />
          </a>
          <button
            type="button"
            onClick={onOpenPlan}
            aria-label={`Abrir Mi Plan de Viaje (${planCount} servicios)`}
            className={`btn-clear text-sm whitespace-nowrap ${pulse ? 'animate-badge-pop' : ''}`}
          >
            <Briefcase className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">Mi plan{planCount > 0 ? ` (${planCount})` : ''}</span>
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={menuOpen}
            className="lg:hidden w-12 h-12 grid place-items-center rounded-full text-white hover:bg-white/15 cursor-pointer"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        <div aria-hidden="true" className="absolute inset-x-8 bottom-0 h-[2px] overflow-hidden rounded-full">
          <div ref={progressRef} className="h-full origin-left bg-[#FFC27D]" style={{ transform: 'scaleX(0)' }} />
        </div>
      </LiquidGlass>

      {menuOpen && (
        <button
          type="button"
          tabIndex={-1}
          aria-label="Cerrar menú"
          onClick={() => setMenuOpen(false)}
          className="lg:hidden fixed inset-0 -z-10 bg-[#03201E]/60 animate-backdrop-in"
        />
      )}
      {menuOpen && (
        <nav
          aria-label="Navegación móvil"
          className="lg:hidden mt-2 max-w-6xl mx-auto rounded-3xl liquid-glass-popover animate-popover-in p-3"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(event) => {
                // Sin tocar el historial, para que "atrás" siga funcionando igual
                event.preventDefault();
                setMenuOpen(false);
                document.querySelector(link.href)?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="block px-4 py-3.5 rounded-2xl text-lg font-semibold text-[#0D2625] hover:bg-[#DDF3EE]"
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </div>
  );
}
