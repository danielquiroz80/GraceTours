import { ArrowRight } from 'lucide-react';
import { getBriefDestinationLabel, getBriefProgress, type TripBrief } from '../utils/tripBrief';
import { LiquidGlass } from './LiquidGlass';

interface SummaryDockProps {
  brief: TripBrief;
  onContinue: () => void;
}

/** Acceso permanente al resumen cuando el asistente no está a la vista. */
export function SummaryDock({ brief, onContinue }: SummaryDockProps) {
  const progress = getBriefProgress(brief);
  const destination = getBriefDestinationLabel(brief);
  return (
    <div className="on-photo fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 pl-4 pr-24 sm:px-4 flex justify-start sm:justify-center pointer-events-none">
      <LiquidGlass tone="solid" bezel={18} strength={46} className="animate-toast-in pointer-events-auto rounded-full text-white">
        <button type="button" onClick={onContinue} className="min-h-14 pl-3 pr-5 flex items-center gap-3 rounded-full cursor-pointer">
          <svg viewBox="0 0 40 40" className="w-10 h-10 -rotate-90 shrink-0" aria-hidden="true">
            <circle cx="20" cy="20" r="16" fill="none" stroke="#fff" strokeOpacity="0.25" strokeWidth="5" />
            <circle cx="20" cy="20" r="16" fill="none" stroke="#FFC27D" strokeWidth="5" strokeLinecap="round" pathLength={100} strokeDasharray={`${progress} 100`} className="transition-all duration-700" />
          </svg>
          <span className="text-left leading-tight">
            <span className="block font-bold text-[15px]">
              {progress === 100 ? 'Enviar mi resumen a Grace' : progress > 0 ? 'Continuar mi resumen' : 'Armar mi viaje'}
            </span>
            <span className="block text-[13px] text-white/80">
              {progress > 0 ? `${destination ? `${destination} · ` : ''}${progress}% listo` : 'Seis preguntas'}
            </span>
          </span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
      </LiquidGlass>
    </div>
  );
}
