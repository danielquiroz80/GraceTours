import type { CSSProperties } from 'react';
import { GRACE_BRAND } from '../data/catalog';
import type { ServiceCategory } from '../types/travel';
import { RevealOnScroll } from './RevealOnScroll';

interface FooterProps {
  onSelectService: (category: ServiceCategory) => void;
}

const FOOTER_SERVICES: { category: ServiceCategory; label: string }[] = [
  { category: 'boleteria', label: 'Rutas y boletería aérea' },
  { category: 'ferry', label: 'Ferris Puerto La Cruz' },
  { category: 'hoteleria', label: 'Hotelería nacional e internacional' },
  { category: 'traslados', label: 'Traslados terrestres' },
  { category: 'seguros', label: 'Seguros de viaje' },
  { category: 'paquetes', label: 'Paquetes turísticos' },
];

export function Footer({ onSelectService }: FooterProps) {
  return (
    <footer className="bg-white/55 backdrop-blur-2xl border-t border-white/85 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.96),0_-12px_36px_-18px_rgba(0,77,67,0.14)] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealOnScroll variant="blur-rise">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-[#0D2625]/10 text-center md:text-left">
            <div style={{ '--stagger-i': 0 } as CSSProperties} className="stagger-item md:col-span-5">
              <div className="w-32 h-16 overflow-hidden flex items-center mx-auto md:mx-0 mb-3">
                <img
                  src={GRACE_BRAND.logoSrc}
                  alt="Grace Tours"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto object-contain transition-transform duration-300 hover:scale-[1.03]"
                />
              </div>
              <p className="text-sm text-[#486361] max-w-sm mx-auto md:mx-0 leading-relaxed">
                Agencia de viajes personalizada con sede en {GRACE_BRAND.city}, {GRACE_BRAND.country}.
                Acompañamiento real y asesoría transparente de compras para viajes nacionales e
                internacionales.
              </p>
            </div>

            <div style={{ '--stagger-i': 1 } as CSSProperties} className="stagger-item md:col-span-3">
              <h3 className="text-sm font-semibold text-[#0D2625] mb-3">Servicios</h3>
              <ul className="space-y-2 text-sm text-[#486361]">
                {FOOTER_SERVICES.map((service) => (
                  <li key={service.category}>
                    <button
                      type="button"
                      onClick={() => onSelectService(service.category)}
                      className="nav-link-liquid pb-0.5 hover:text-[#00695C] transition-colors cursor-pointer"
                    >
                      {service.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div style={{ '--stagger-i': 2 } as CSSProperties} className="stagger-item md:col-span-4">
              <h3 className="text-sm font-semibold text-[#0D2625] mb-3">Contacto directo</h3>
              <ul className="space-y-2 text-sm text-[#486361]">
                <li>{GRACE_BRAND.city}, {GRACE_BRAND.country}</li>
                <li>{GRACE_BRAND.hours}</li>
                <li>
                  WhatsApp:{' '}
                  <a
                    href={`https://wa.me/${GRACE_BRAND.whatsappNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#00695C] hover:text-[#004D43] underline underline-offset-2"
                  >
                    {GRACE_BRAND.whatsappDisplay}
                  </a>
                </li>
                <li>Correo: {GRACE_BRAND.email}</li>
              </ul>
            </div>
          </div>

          <div
            style={{ '--stagger-i': 3 } as CSSProperties}
            className="stagger-item pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#486361] text-center sm:text-left"
          >
            <p>© {new Date().getFullYear()} {GRACE_BRAND.name}. Todos los derechos reservados.</p>
            <p>Sin pagos en línea. Grace consulta disponibilidad y tarifas reales vigentes antes de cada reserva.</p>
          </div>
        </RevealOnScroll>
      </div>
    </footer>
  );
}
