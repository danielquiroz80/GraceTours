import { useEffect, useRef, useState, type MouseEvent } from 'react';
import {
  ArrowRight,
  Briefcase,
  FileText,
  HeartHandshake,
  Menu,
  Palmtree,
  Plane,
  Ship,
  X,
  type LucideIcon,
} from 'lucide-react';
import { GRACE_BRAND } from '../data/catalog';
import { useBackToClose } from '../utils/backStack';
import { getWhatsAppLink } from '../utils/whatsapp';
import { InstagramIcon, WhatsAppIcon } from './BrandIcons';
import { LiquidGlass } from './LiquidGlass';

interface HeaderProps {
  planCount: number;
  activeSection: string;
  whatsAppMessage: string;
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

const START_HREF = '#asistente';

const MENU_DETAILS: Record<string, { icon: LucideIcon; hint: string }> = {
  '#planificador': { icon: Plane, hint: 'Boletos, hoteles, seguro y traslados' },
  '#paquetes': { icon: Palmtree, hint: 'Ideas de viajes internacionales' },
  '#local': { icon: Ship, hint: 'Margarita, traslados y escapadas' },
  '#proceso': { icon: HeartHandshake, hint: 'Cómo te acompaña Grace' },
  '#requisitos': { icon: FileText, hint: 'Qué necesitas para viajar' },
};

export function Header({ planCount, activeSection, whatsAppMessage, onOpenPlan }: HeaderProps) {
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
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setMenuOpen(false);
    }
    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener('keydown', handleKey);
    };
  }, [menuOpen]);

  function handleMenuLink(event: MouseEvent, href: string) {
    // Sin tocar el historial, para que "atrás" siga funcionando igual
    event.preventDefault();
    setMenuOpen(false);
    // El desplazamiento espera a que la página vuelva a poder moverse
    window.setTimeout(() => document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' }), 30);
  }

  useEffect(() => {
    const grew = planCount > prevCount.current;
    prevCount.current = planCount;
    if (!grew) return;
    setPulse(true);
    const timer = window.setTimeout(() => setPulse(false), 450);
    return () => window.clearTimeout(timer);
  }, [planCount]);

  return (
    <div className={`on-photo fixed inset-x-0 top-[max(0.75rem,env(safe-area-inset-top))] ${menuOpen ? 'z-[45]' : 'z-40'} px-3 sm:px-6`}>
      <LiquidGlass
        as="header"
        tone="deep"
        bezel={18}
        strength={46}
        className="max-w-6xl mx-auto rounded-full h-16 pl-5 pr-2 flex items-center justify-between gap-4"
      >
        <a href="#inicio" aria-label="Grace Tours, inicio" className="shrink-0 rounded-lg">
          <span className="w-[104px] sm:w-[88px] h-14 sm:h-12 overflow-hidden flex items-center">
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
            className="hidden sm:grid w-12 h-12 place-items-center rounded-full text-white hover:bg-white/15"
          >
            <InstagramIcon className="w-6 h-6" />
          </a>
          <button
            type="button"
            onClick={onOpenPlan}
            aria-label={`Abrir Mi Plan de Viaje (${planCount} servicios)`}
            className={`btn-clear text-sm whitespace-nowrap max-sm:px-4! ${planCount === 0 ? 'max-sm:hidden!' : ''} ${pulse ? 'animate-badge-pop' : ''}`}
          >
            <Briefcase className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="max-sm:hidden tabular-nums">Mi plan{planCount > 0 ? ` (${planCount})` : ''}</span>
            <span className="sm:hidden tabular-nums">{planCount}</span>
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={menuOpen}
            className="lg:hidden h-12 pl-4 pr-5 inline-flex items-center gap-2 rounded-full bg-white text-[#06302D] font-bold text-base cursor-pointer active:bg-[#DDF3EE]"
          >
            {menuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
            {menuOpen ? 'Cerrar' : 'Menú'}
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
          className="lg:hidden mt-2 max-w-xl mx-auto max-h-[calc(100dvh-6.5rem)] overflow-y-auto overscroll-contain rounded-[28px] liquid-glass-popover animate-popover-in p-3"
        >
          <a href={START_HREF} onClick={(event) => handleMenuLink(event, START_HREF)} className="btn-sun w-full justify-between!">
            Armar mi viaje
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </a>

          <ul className="my-2">
            {NAV_LINKS.filter((link) => link.href !== START_HREF).map((link) => {
              const { icon: Icon, hint } = MENU_DETAILS[link.href];
              const active = `#${activeSection}` === link.href;
              return (
                <li key={link.href}>
                  <a
                    href={link.href}
                    aria-current={active ? 'true' : undefined}
                    onClick={(event) => handleMenuLink(event, link.href)}
                    className={`flex items-center gap-3.5 px-2 py-2 rounded-2xl active:bg-[#DDF3EE] ${active ? 'bg-[#DDF3EE]' : ''}`}
                  >
                    <span className={`w-11 h-11 shrink-0 grid place-items-center rounded-xl ${active ? 'bg-[#00695C] text-white' : 'bg-[#DDF3EE] text-[#00695C]'}`}>
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[17px] leading-snug font-bold text-[#0D2625]">{link.label}</span>
                      <span className="block text-sm leading-snug text-[#486361]">{hint}</span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#0D2625]/10 text-sm font-semibold text-[#0D2625]">
            <a
              href={getWhatsAppLink(whatsAppMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center gap-1.5 py-3 rounded-2xl bg-[#DDF3EE] active:bg-[#C5E9E1]"
            >
              <WhatsAppIcon className="w-6 h-6 text-[#0B7A3B]" />
              WhatsApp
            </a>
            <a
              href={GRACE_BRAND.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center gap-1.5 py-3 rounded-2xl bg-[#DDF3EE] active:bg-[#C5E9E1]"
            >
              <InstagramIcon className="w-6 h-6 text-[#B3246B]" />
              Instagram
            </a>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenPlan();
              }}
              className="flex flex-col items-center gap-1.5 py-3 rounded-2xl bg-[#DDF3EE] active:bg-[#C5E9E1] cursor-pointer"
            >
              <Briefcase className="w-6 h-6 text-[#00695C]" aria-hidden="true" />
              Mi plan{planCount > 0 ? ` (${planCount})` : ''}
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}
