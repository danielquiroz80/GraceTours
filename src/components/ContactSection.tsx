import { ArrowRight, Clock, Mail, MapPin } from 'lucide-react';
import { GRACE_BRAND } from '../data/catalog';
import { getWhatsAppLink } from '../utils/whatsapp';
import { InstagramIcon, WhatsAppIcon } from './BrandIcons';
import { CountryFlag } from './CountryFlag';
import { LiquidGlass } from './LiquidGlass';
import { RevealOnScroll } from './RevealOnScroll';

interface ContactSectionProps {
  progress: number;
  onStart: () => void;
}

export function ContactSection({ progress, onStart }: ContactSectionProps) {
  const facts = [
    { icon: MapPin, text: `${GRACE_BRAND.city}, ${GRACE_BRAND.country}` },
    { icon: Clock, text: GRACE_BRAND.hours },
    { icon: Mail, text: GRACE_BRAND.email },
  ];
  return (
    <section id="contacto" data-section className="on-photo py-14 sm:py-24 lg:py-28 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealOnScroll variant="zoom">
          <LiquidGlass tone="clear" className="rounded-[36px] p-7 sm:p-12 grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] items-end">
            <div>
              <h2 className="font-display font-bold text-balance text-4xl sm:text-6xl leading-[1.02] tracking-tight max-w-2xl">
                {progress > 0 ? 'Tu viaje ya va tomando forma' : 'Tu próximo viaje empieza con un mensaje'}
              </h2>
              <ul className="mt-7 flex flex-col sm:flex-row sm:flex-wrap gap-x-7 gap-y-3 text-white/95">
                {facts.map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-center gap-2.5">
                    <Icon className="w-5 h-5 shrink-0 text-[#FFD6A3]" aria-hidden="true" />
                    {text}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-3">
              <button type="button" onClick={onStart} className="btn-sun">
                {progress > 0 ? 'Continuar mi resumen' : 'Armar mi viaje'}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <a href={getWhatsAppLink('Hola Grace, quiero hacerte una consulta sobre un viaje.')} target="_blank" rel="noopener noreferrer" className="btn-clear">
                <WhatsAppIcon className="w-5 h-5" />
                <CountryFlag iso="VE" />
                {GRACE_BRAND.whatsappDisplay}
              </a>
              <a href={GRACE_BRAND.instagramUrl} target="_blank" rel="noopener noreferrer" className="btn-clear">
                <InstagramIcon className="w-5 h-5" />
                {GRACE_BRAND.instagramHandle}
              </a>
            </div>
          </LiquidGlass>
        </RevealOnScroll>
      </div>
    </section>
  );
}
