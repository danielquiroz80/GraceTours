import { normalizeSearchText } from '../utils/searchAndDate';

export interface CountryDialOption {
  iso: string;
  name: string;
  dialCode: string;
  example: string;
  keywords?: string;
}

export const COUNTRY_DIAL_CODES: CountryDialOption[] = [
  { iso: 'VE', name: 'Venezuela', dialCode: '+58', example: '0416-6056648', keywords: 've venezuela caracas puerto la cruz' },
  { iso: 'CO', name: 'Colombia', dialCode: '+57', example: '300 123 4567', keywords: 'co colombia bogota medellin' },
  { iso: 'US', name: 'Estados Unidos', dialCode: '+1', example: '305 555 0199', keywords: 'us usa eeuu estados unidos miami' },
  { iso: 'ES', name: 'España', dialCode: '+34', example: '612 345 678', keywords: 'es espana madrid barcelona' },
  { iso: 'PA', name: 'Panamá', dialCode: '+507', example: '6123-4567', keywords: 'pa panama' },
  { iso: 'DO', name: 'República Dominicana', dialCode: '+1', example: '809 555 0199', keywords: 'do dominicana punta cana santo domingo' },
  { iso: 'CL', name: 'Chile', dialCode: '+56', example: '9 1234 5678', keywords: 'cl chile santiago' },
  { iso: 'AR', name: 'Argentina', dialCode: '+54', example: '9 11 1234-5678', keywords: 'ar argentina buenos aires' },
  { iso: 'PE', name: 'Perú', dialCode: '+51', example: '987 654 321', keywords: 'pe peru lima' },
  { iso: 'EC', name: 'Ecuador', dialCode: '+593', example: '99 123 4567', keywords: 'ec ecuador quito guayaquil' },
  { iso: 'MX', name: 'México', dialCode: '+52', example: '55 1234 5678', keywords: 'mx mexico cancun cdmx' },
  { iso: 'PT', name: 'Portugal', dialCode: '+351', example: '912 345 678', keywords: 'pt portugal lisboa' },
  { iso: 'IT', name: 'Italia', dialCode: '+39', example: '312 345 6789', keywords: 'it italia roma milan' },
  { iso: 'FR', name: 'Francia', dialCode: '+33', example: '6 12 34 56 78', keywords: 'fr francia paris' },
  { iso: 'GB', name: 'Reino Unido', dialCode: '+44', example: '7700 900123', keywords: 'gb uk reino unido inglaterra londres' },
  { iso: 'DE', name: 'Alemania', dialCode: '+49', example: '151 23456789', keywords: 'de alemania berlin' },
  { iso: 'CA', name: 'Canadá', dialCode: '+1', example: '416 555 0199', keywords: 'ca canada toronto montreal' },
  { iso: 'BR', name: 'Brasil', dialCode: '+55', example: '11 91234-5678', keywords: 'br brasil sao paulo rio' },
  { iso: 'CR', name: 'Costa Rica', dialCode: '+506', example: '8312 3456', keywords: 'cr costa rica' },
  { iso: 'UY', name: 'Uruguay', dialCode: '+598', example: '94 123 456', keywords: 'uy uruguay montevideo' },
  { iso: 'PY', name: 'Paraguay', dialCode: '+595', example: '981 123456', keywords: 'py paraguay' },
  { iso: 'BO', name: 'Bolivia', dialCode: '+591', example: '71234567', keywords: 'bo bolivia' },
  { iso: 'AW', name: 'Aruba', dialCode: '+297', example: '560 1234', keywords: 'aw aruba' },
  { iso: 'CW', name: 'Curazao', dialCode: '+599', example: '9 518 1234', keywords: 'cw curazao curacao' },
  { iso: 'TT', name: 'Trinidad y Tobago', dialCode: '+1', example: '868 555 0199', keywords: 'tt trinidad tobago' },
  { iso: 'PR', name: 'Puerto Rico', dialCode: '+1', example: '787 555 0199', keywords: 'pr puerto rico' },
  { iso: 'SV', name: 'El Salvador', dialCode: '+503', example: '7012 3456', keywords: 'sv el salvador' },
  { iso: 'GT', name: 'Guatemala', dialCode: '+502', example: '5123 4567', keywords: 'gt guatemala' },
  { iso: 'HN', name: 'Honduras', dialCode: '+504', example: '9123-4567', keywords: 'hn honduras' },
  { iso: 'NI', name: 'Nicaragua', dialCode: '+505', example: '8123 4567', keywords: 'ni nicaragua' },
  { iso: 'CH', name: 'Suiza', dialCode: '+41', example: '78 123 45 67', keywords: 'ch suiza' },
  { iso: 'NL', name: 'Países Bajos', dialCode: '+31', example: '6 12345678', keywords: 'nl holanda paises bajos' },
];

export function filterCountryDialCodes(query: string): CountryDialOption[] {
  const normalized = normalizeSearchText(query);
  if (!normalized) return COUNTRY_DIAL_CODES;
  const cleanPlus = normalized.replace(/^\+/, '');

  return COUNTRY_DIAL_CODES.filter((country) => {
    const haystack = normalizeSearchText(
      `${country.name} ${country.iso} ${country.dialCode} ${country.keywords ?? ''}`,
    );
    return (
      haystack.includes(normalized) ||
      country.dialCode.replace('+', '').startsWith(cleanPlus)
    );
  });
}

export function buildInternationalPhone(dialCode: string, localNumber: string): string {
  const trimmed = localNumber.trim();
  if (!trimmed) return '';

  // Avoid duplicating the dial code if the user pasted a full international number starting with +code
  const escapedCode = dialCode.replace('+', '\\+');
  const withoutDup = trimmed.replace(new RegExp(`^${escapedCode}\\s*`), '').trim();
  if (!withoutDup) return '';
  return `${dialCode} ${withoutDup}`;
}

/** País de un número escrito con indicativo. Con códigos compartidos (+1) respeta el actual. */
export function findCountryByDialCode(
  phone: string,
  current?: CountryDialOption,
): CountryDialOption | undefined {
  const compact = phone.replace(/[^\d+]/g, '');
  if (current && compact.startsWith(current.dialCode)) return current;
  return [...COUNTRY_DIAL_CODES]
    .sort((a, b) => b.dialCode.length - a.dialCode.length)
    .find((country) => compact.startsWith(country.dialCode));
}
