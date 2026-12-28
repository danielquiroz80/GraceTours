import type { CSSProperties } from 'react';
import { GRACE_BRAND } from '../data/catalog';
import type { ServiceCategory } from '../types/travel';
import { RevealOnScroll } from './RevealOnScroll';

interface FooterProps {
  onSelectService: (category: ServiceCategory) => void;
}

const FOOTER_SERVICES: { category: ServiceCategory; label: string }[] = [
  { category: 'boleteria', label: 'Boletos aéreos' },
  { category: 'ferry', label: 'Ferry a Margarita' },
  { category: 'hoteleria', label: 'Hoteles' },
  { category: 'traslados', label: 'Traslados terrestres' },
  { category: 'seguros', label: 'Seguros de viaje' },
  { category: 'paquetes', label: 'Paquetes internacionales' },
];

export function Footer({ onSelectService }: FooterProps) {
  return (
    <footer className="on-photo bg-[#03201E]/80 pt-14 pb-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealOnScroll variant="blur-rise">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-white/15 text-center md:text-left">
            <div style={{ '--stagger-i': 0 } as CSSProperties} className="stagger-item md:col-span-5">
              <div className="w-32 h-16 overflow-hidden flex items-center mx-auto md:mx-0 mb-3">
                <img
                  src={GRACE_BRAND.logoSrc}
                  alt="Grace Tours"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto object-contain brightness-0 invert transition-transform duration-300 hover:scale-[1.03]"
                />
              </div>
              <p className="text-sm text-white/75 max-w-sm mx-auto md:mx-0 leading-relaxed">
                Agencia de viajes personalizada con sede en {GRACE_BRAND.city}, {GRACE_BRAND.country}.
                Acompañamiento real y asesoría transparente de compras para viajes nacionales e
                internacionales.
              </p>
            </div>

            <div style={{ '--stagger-i': 1 } as CSSProperties} className="stagger-item md:col-span-3">
              <h3 className="text-sm font-semibold text-white mb-3">Servicios</h3>
              <ul className="space-y-2 text-sm text-white/75">
                {FOOTER_SERVICES.map((service) => (
                  <li key={service.category}>
                    <button
                      type="button"
                      onClick={() => onSelectService(service.category)}
                      className="nav-link-liquid pb-0.5 hover:text-white transition-colors cursor-pointer"
                    >
                      {service.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div style={{ '--stagger-i': 2 } as CSSProperties} className="stagger-item md:col-span-4">
              <h3 className="text-sm font-semibold text-white mb-3">Contacto directo</h3>
              <ul className="space-y-2 text-sm text-white/75">
                <li>{GRACE_BRAND.city}, {GRACE_BRAND.country}</li>
                <li>{GRACE_BRAND.hours}</li>
                <li>
                  WhatsApp:{' '}
                  <a
                    href={`https://wa.me/${GRACE_BRAND.whatsappNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#FFD6A3] hover:text-white underline underline-offset-2"
                  >
                    {GRACE_BRAND.whatsappDisplay}
                  </a>
                </li>
                <li>
                  Instagram:{' '}
                  <a
                    href={GRACE_BRAND.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#FFD6A3] hover:text-white underline underline-offset-2"
                  >
                    {GRACE_BRAND.instagramHandle}
                  </a>
                </li>
                <li>Correo: {GRACE_BRAND.email}</li>
              </ul>
            </div>
          </div>

          <div
            style={{ '--stagger-i': 3 } as CSSProperties}
            className="stagger-item pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/75 text-center sm:text-left"
          >
            <p>© {new Date().getFullYear()} {GRACE_BRAND.name}. Todos los derechos reservados.</p>
            <p>Sin pagos en línea. Precios, horarios y disponibilidad se confirman por chat con Grace.</p>
          </div>
        </RevealOnScroll>
      </div>
    </footer>
  );
}
