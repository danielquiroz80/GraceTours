import { useEffect, useState } from 'react';
import { getWhatsAppLink } from '../utils/whatsapp';
import { WhatsAppIcon } from './BrandIcons';

interface WhatsAppButtonProps {
  message: string;
}

/** Siempre a mano: abre el chat con Grace desde cualquier punto de la página. */
export function WhatsAppButton({ message }: WhatsAppButtonProps) {
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setCompact(true), 9000);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <a
      href={getWhatsAppLink(message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Hablar con Grace por WhatsApp"
      data-compact={compact}
      className="wa-button fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] sm:right-6 sm:bottom-6 z-40"
    >
      <span className="wa-label">Habla con Grace</span>
      <WhatsAppIcon className="w-8 h-8 shrink-0" />
    </a>
  );
}
