import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useBackToClose } from '../utils/backStack';

interface MobileSheetProps {
  title: string;
  onClose: () => void;
  /** Ocupa la pantalla, para listas con buscador y teclado abierto */
  full?: boolean;
  children: ReactNode;
}

/** Panel inferior para teléfonos. Se cierra con "atrás", tocando fuera, con la X o Escape. */
export function MobileSheet({ title, onClose, full = false, children }: MobileSheetProps) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useBackToClose(true, onClose);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function handleKey(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      closeRef.current();
    }
    document.addEventListener('keydown', handleKey, true);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener('keydown', handleKey, true);
    };
  }, []);

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-[120] flex flex-col justify-end">
      <button
        type="button"
        tabIndex={-1}
        aria-label="Cerrar"
        onClick={onClose}
        className="absolute inset-0 bg-[#03201E]/60 animate-backdrop-in"
      />
      <div className={`mobile-sheet liquid-glass-popover relative flex flex-col ${full ? 'h-[100dvh]' : 'max-h-[88dvh] rounded-t-[28px]'}`}>
        <div className="flex items-center justify-between gap-3 pl-5 pr-2 py-1.5 border-b border-[#0D2625]/10">
          <p className="font-display font-bold text-lg text-[#0D2625]">{title}</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="w-12 h-12 shrink-0 grid place-items-center rounded-full text-[#0D2625] active:bg-[#DDF3EE]"
          >
            <X className="w-6 h-6" aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
