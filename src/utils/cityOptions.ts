import { INTERNATIONAL_CITIES, NATIONAL_CITIES } from '../data/catalog';
import { FREE_CITY_PREFIX, WORLD_CITIES } from '../data/worldCities';
import type { CityOption } from '../types/travel';
import type { SearchableOption } from './searchAndDate';

const toOption = (city: CityOption, group: string): SearchableOption => ({
  value: city.id,
  label: city.name,
  sublabel: [city.region, city.airportCode].filter(Boolean).join(' · '),
  group,
  keywords: `${city.name} ${city.airportCode ?? ''} ${city.region} ${group}`,
});

const EUROPE = ['España', 'Portugal'];
const isEurope = (city: CityOption) => EUROPE.includes(city.region);

export const VENEZUELA_CITY_OPTIONS = NATIONAL_CITIES.map((city) => toOption(city, 'Venezuela'));

const worldGroup = (group: string): SearchableOption[] =>
  (WORLD_CITIES.find((g) => g.group === group)?.places.split('|') ?? []).map((place) => {
    const [name, country] = place.split(', ');
    return { value: `${FREE_CITY_PREFIX}${place}`, label: name, sublabel: country, group };
  });

/** Catálogo propio más ciudades del mundo, para elegir origen y destino. */
export const CITY_OPTIONS: SearchableOption[] = [
  ...INTERNATIONAL_CITIES.filter((c) => !isEurope(c)).map((c) => toOption(c, 'América')),
  ...worldGroup('América'),
  ...INTERNATIONAL_CITIES.filter(isEurope).map((c) => toOption(c, 'Europa')),
  ...worldGroup('Europa'),
  ...VENEZUELA_CITY_OPTIONS,
  ...worldGroup('Asia, África y Oceanía'),
];
