import { BedDouble, Car, Compass, Plane, ShieldCheck, Ship } from 'lucide-react';
import type { ServiceCategory } from '../types/travel';
import {
  REASON_LABELS,
  getBriefDateLabel,
  getBriefDestinationLabel,
  getBriefPlace,
  getBriefProgress,
  type TripBrief,
} from '../utils/tripBrief';
import { formatTravelerGroupShort } from '../utils/travelerCount';
import { getCityById } from '../utils/tripCalculator';
import { LiquidGlass } from './LiquidGlass';

export const SERVICE_ICONS: Record<ServiceCategory, typeof Plane> = {
  boleteria: Plane,
  ferry: Ship,
  hoteleria: BedDouble,
  traslados: Car,
  seguros: ShieldCheck,
  paquetes: Compass,
};

interface TripTicketProps {
  brief: TripBrief;
  planCount: number;
  finished: boolean;
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-[13px] text-white/70">{label}</dt>
      <dd key={value} className={`animate-glass-panel font-semibold leading-snug ${value ? '' : 'text-white/50'}`}>
        {value || 'Por definir'}
      </dd>
    </div>
  );
}

/** Pase de abordar que se va llenando con cada respuesta. */
export function TripTicket({ brief, planCount, finished }: TripTicketProps) {
  const progress = getBriefProgress(brief);
  const origin = getCityById(brief.originCityId);
  const known = Boolean(brief.destination) && brief.destination !== 'sugerir';
  const destination = known ? getCityById(brief.destination) : undefined;
  const RouteIcon = brief.services.includes('ferry') ? Ship : brief.services.includes('boleteria') || !known ? Plane : Car;
  const code = (city: typeof origin) => !city.id ? '?' : city.airportCode ?? city.name.replace('Parque Nacional ', '').slice(0, 3).toUpperCase();

  return (
    <LiquidGlass as="aside" tone="deep" aria-label="Resumen de tu viaje" className="rounded-[28px] text-white overflow-hidden">
      <div className="p-6">
        <div className="flex items-center justify-between gap-3">
          <p className="font-semibold">Tu resumen para Grace</p>
          <p className="font-display font-bold text-xl tabular-nums text-[#FFD6A3]">{progress}%</p>
        </div>

        <div className="mt-6 flex items-end justify-between gap-3">
          <p className="font-display font-extrabold text-5xl leading-none">{code(origin)}</p>
          <div className="relative flex-1 h-10" aria-hidden="true">
            <div className="absolute inset-x-1 bottom-2 border-t-2 border-dashed border-white/35" />
            <RouteIcon
              className="absolute bottom-[1px] w-6 h-6 -ml-3 text-[#FFC27D] transition-[left] duration-700 ease-out"
              style={{ left: `${10 + progress * 0.8}%` }}
              strokeWidth={2.2}
            />
          </div>
          <p key={brief.destination} className="animate-num-pop font-display font-extrabold text-5xl leading-none">
            {destination ? code(destination) : '?'}
          </p>
        </div>
        <div className="mt-2 flex justify-between gap-6 text-sm text-white/80">
          <span className="min-w-0">{origin.id ? getBriefPlace(origin.id) : 'Tu origen'}</span>
          <span className="min-w-0 text-right">{getBriefDestinationLabel(brief) || 'Tu destino'}</span>
        </div>
      </div>

      <div className="relative border-t-2 border-dashed border-white/25 p-6">
        <dl className="grid grid-cols-2 gap-x-5 gap-y-4 text-[15px]">
          <div className="col-span-2">
            <Field label="Fechas" value={getBriefDateLabel(brief)} />
          </div>
          <Field label="Viajeros" value={brief.travelersConfirmed ? formatTravelerGroupShort(brief.travelers) : ''} />
          <Field label="Motivo" value={brief.reason ? REASON_LABELS[brief.reason] : ''} />
          <Field label="Viaja" value={brief.name.trim()} />
          <Field label="Servicios detallados" value={planCount > 0 ? `${planCount} en Mi plan` : 'Ninguno aún'} />
        </dl>
        <div className="mt-5 flex flex-wrap gap-2 min-h-11">
          {brief.services.map((service) => {
            const Icon = SERVICE_ICONS[service];
            return (
              <span key={service} className="animate-num-pop w-11 h-11 !grid place-items-center rounded-2xl bg-white/16 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]">
                <Icon className="w-5 h-5" aria-hidden="true" />
              </span>
            );
          })}
        </div>
        {finished && (
          <p className="ticket-stamp absolute right-5 bottom-5 px-3 py-1.5 rounded-lg border-2 border-[#FFC27D] text-[#FFD6A3] font-display font-extrabold">
            Listo para Grace
          </p>
        )}
      </div>
    </LiquidGlass>
  );
}
