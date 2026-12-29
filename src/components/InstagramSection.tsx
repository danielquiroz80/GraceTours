import { ArrowUpRight } from 'lucide-react';
import { GRACE_BRAND } from '../data/catalog';
import { InstagramIcon } from './BrandIcons';
import { RevealOnScroll } from './RevealOnScroll';

/** El perfil se muestra en vivo: las publicaciones nuevas aparecen solas. */
export function InstagramSection() {
  return (
    <section id="instagram" data-section className="py-14 sm:py-20 lg:py-24 scroll-mt-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealOnScroll variant="zoom">
          <div className="ig-panel on-photo rounded-[36px] p-6 sm:p-10 lg:p-14 grid gap-10 lg:grid-cols-[minmax(0,1fr)_440px] items-center text-white">
            <div>
              <InstagramIcon className="w-14 h-14 sm:w-20 sm:h-20" />
              <h2 className="mt-5 font-display font-bold text-balance text-4xl sm:text-6xl leading-[1.02] tracking-tight">
                Síguenos en Instagram
              </h2>
              <p className="mt-4 text-lg sm:text-xl leading-relaxed max-w-lg">
                Destinos, consejos y promociones que Grace publica para que tu próximo viaje empiece
                con una buena idea.
              </p>
              <a
                href={GRACE_BRAND.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex items-center gap-3 min-h-14 px-7 rounded-full bg-white text-[#7A1F6B] font-bold text-lg sm:text-xl shadow-[0_18px_40px_-16px_rgba(60,0,50,0.8)] transition-transform duration-200 hover:-translate-y-0.5"
              >
                {GRACE_BRAND.instagramHandle}
                <ArrowUpRight className="w-6 h-6" aria-hidden="true" />
              </a>
            </div>
            <div className="rounded-[28px] bg-white p-3 shadow-[0_30px_60px_-28px_rgba(40,0,40,0.9)]">
              <iframe
                src={GRACE_BRAND.instagramEmbedUrl}
                title={`Publicaciones de ${GRACE_BRAND.instagramHandle} en Instagram`}
                loading="lazy"
                scrolling="no"
                className="block w-full h-[400px] sm:h-[450px] rounded-[18px] border-0 bg-white"
              />
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
