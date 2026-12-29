import { ArrowLeftRight } from 'lucide-react';
import { CITY_OPTIONS } from '../utils/cityOptions';
import { SearchableSelect } from './SearchableSelect';

interface RoutePickerProps {
  idPrefix: string;
  origin: string;
  destination: string;
  onChange: (route: { origin: string; destination: string }) => void;
}

/** Origen y destino libres: sugerencias del mundo o cualquier lugar escrito a mano. */
export function RoutePicker({ idPrefix, origin, destination, onChange }: RoutePickerProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-3 items-end">
      <SearchableSelect
        id={`${idPrefix}-origin`}
        label="¿Desde dónde sales?"
        value={origin}
        options={CITY_OPTIONS}
        allowCustom
        placeholder="Escribe cualquier ciudad"
        onChange={(value) => onChange({ origin: value, destination })}
      />
      <button
        type="button"
        aria-label="Invertir origen y destino"
        title="Invertir ruta"
        onClick={() => onChange({ origin: destination, destination: origin })}
        className="group h-11 w-full sm:w-11 inline-flex items-center justify-center gap-2 rounded-xl border border-[#0D2625]/14 bg-white/80 hover:bg-[#E6F3F0] text-[#00695C] transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
      >
        <ArrowLeftRight className="w-4 h-4 transition-transform duration-300 group-hover:rotate-180" aria-hidden="true" />
        <span className="text-sm font-semibold sm:hidden">Invertir ruta</span>
      </button>
      <SearchableSelect
        id={`${idPrefix}-destination`}
        label="¿A dónde vas?"
        value={destination}
        options={CITY_OPTIONS}
        allowCustom
        placeholder="Escribe cualquier destino"
        onChange={(value) => onChange({ origin, destination: value })}
      />
    </div>
  );
}
