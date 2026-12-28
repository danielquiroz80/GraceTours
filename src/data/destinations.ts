import type { ServiceCategory } from '../types/travel';
import { FERRY_MEDIA, TRAVEL_PACKAGES, getPackageImage } from './catalog';

export interface FeaturedDestination {
  /** Coincide con el id de ALL_CITIES */
  cityId: string;
  packageId: string;
  name: string;
  place: string;
  pitch: string;
  imageUrl: string;
  thumbUrl: string;
  services: ServiceCategory[];
}

function thumb(url: string): string {
  return url.replace(/\.webp$/, '_thumb.webp');
}

function fromPackage(
  packageId: string,
  data: Omit<FeaturedDestination, 'packageId' | 'imageUrl' | 'thumbUrl'>,
): FeaturedDestination {
  const imageUrl = getPackageImage(packageId);
  return { ...data, packageId, imageUrl, thumbUrl: thumb(imageUrl) };
}

export const FEATURED_DESTINATIONS: FeaturedDestination[] = [
  fromPackage('mochima-escapada', {
    cityId: 'mochima',
    name: 'Mochima',
    place: 'Anzoátegui y Sucre',
    pitch: 'Bahías tranquilas, islas y delfines a menos de una hora de Puerto La Cruz.',
    services: ['hoteleria', 'traslados'],
  }),
  fromPackage('margarita-desde-plc', {
    cityId: 'margarita',
    name: 'Margarita',
    place: 'Nueva Esparta',
    pitch: 'Cruza en ferry desde Puerto La Cruz y llega directo a tu hotel frente al mar.',
    services: ['ferry', 'hoteleria', 'traslados'],
  }),
  fromPackage('los-roques-boutique', {
    cityId: 'los_roques',
    name: 'Los Roques',
    place: 'Dependencias Federales',
    pitch: 'Posada boutique, cayos de arena blanca y excursiones diarias en lancha.',
    services: ['boleteria', 'hoteleria'],
  }),
  fromPackage('canaima-tepuy', {
    cityId: 'canaima',
    name: 'Canaima',
    place: 'Bolívar',
    pitch: 'Laguna, tepuyes y la expedición al Salto Ángel con campamento incluido.',
    services: ['boleteria', 'hoteleria'],
  }),
  fromPackage('europa-madrid-asesoria', {
    cityId: 'madrid',
    name: 'Madrid',
    place: 'España',
    pitch: 'Vuelo, hotel céntrico y seguro Schengen con tus documentos en orden.',
    services: ['boleteria', 'hoteleria', 'seguros'],
  }),
];

export const PACKAGE_DESTINATION: Record<string, string> = {
  ...Object.fromEntries(FEATURED_DESTINATIONS.map((d) => [d.packageId, d.cityId])),
  'caribe-punta-cana-asesoria': 'punta_cana',
};

export const FERRY_SCENE = FERRY_MEDIA.imageUrl;
export const PACKAGE_THUMBS: Record<string, string> = Object.fromEntries(
  TRAVEL_PACKAGES.map((pkg) => [pkg.id, thumb(pkg.imageUrl)]),
);
