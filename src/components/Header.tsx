import { useEffect, useRef, useState } from 'react';
import { Briefcase, Menu, X } from 'lucide-react';
import { GRACE_BRAND } from '../data/catalog';

interface HeaderProps {
  planCount: number;
  onOpenPlan: () => void;
}

const NAV_LINKS = [
  { href: '#planificador', label: 'Planificador' },
  { href: '#ferris', label: 'Ferris PLC' },
  { href: '#paquetes', label: 'Paquetes' },
  { href: '#requisitos', label: 'Requisitos' },
  { href: '#asesoria', label: 'Asesoría' },
];

export function Header({ planCount, onOpenPlan }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [pulseBadge, setPulseBadge] = useState(false);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const prevCountRef = useRef(planCount);

  useEffect(() => {
    const updateScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      setIsScrolled(scrollTop > 16);
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const ratio = Math.min(1, Math.max(0, scrollTop / maxScroll));
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${ratio})`;
      }
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  useEffect(() => {
    if (planCount > prevCountRef.current) {
      setPulseBadge(true);
      const timer = window.setTimeout(() => setPulseBadge(false), 450);
      prevCountRef.current = planCount;
      return () => window.clearTimeout(timer);
    }
    prevCountRef.current = planCount;
  }, [planCount]);

  return (
    <header
      data-scrolled={isScrolled ? 'true' : 'false'}
      className="sticky top-0 z-40 liquid-glass-nav"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between gap-8">
        {/* Zone 1: Single clean Brand mark (attached Grace Tour logo) */}
        <a
          href="#inicio"
          aria-label="Grace Tours — Inicio"
          className="flex items-center shrink-0 whitespace-nowrap transition-transform duration-200 hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00695C] rounded"
        >
          <span className="w-24 sm:w-28 h-12 sm:h-14 overflow-hidden flex items-center">
            <img
              src={GRACE_BRAND.logoSrc}
              alt="Grace Tours"
              referrerPolicy="no-referrer"
              className="w-full h-auto object-contain"
            />
          </span>
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#0D2625]/80"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="nav-link-liquid whitespace-nowrap shrink-0 py-1 hover:text-[#00695C] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00695C]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action (+ mobile menu trigger on narrow viewports) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenPlan}
            aria-label={`Abrir Mi Plan de Viaje (${planCount} servicios)`}
            className={`liquid-btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white rounded-xl whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] ${
              pulseBadge ? 'animate-badge-pop' : ''
            }`}
          >
            <Briefcase className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">
              Mi Plan{planCount > 0 ? ` (${planCount})` : ''}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl text-[#0D2625] liquid-btn-glass cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Compositor-only teal liquid scroll-progress bar along bottom edge */}
      <div aria-hidden="true" className="h-[2.5px] w-full bg-[#00695C]/8 overflow-hidden">
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-gradient-to-r from-[#00695C] via-[#00897B] to-[#004D43] transition-transform duration-75 ease-out"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Navegación móvil"
          className="md:hidden border-t border-white/75 liquid-glass-popover animate-popover-in px-4 py-3"
        >
          <div className="flex flex-col divide-y divide-[#0D2625]/8">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-3 text-base font-medium text-[#0D2625] hover:text-[#00695C] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
