import type { FlightBaggageTier } from '../types/travel';

interface BaggageSizeIconProps {
  tier: FlightBaggageTier;
  className?: string;
}

/**
 * Custom scaled luggage icons representing each baggage tier visually by real size:
 * - articulo_personal (8 kg): compact under-seat backpack
 * - mano (10 kg): medium cabin rolling carry-on
 * - bodega (23 kg): large full-size checked suitcase
 * - bodega_doble (2 × 23 kg): two full-size rolling suitcases side by side
 */
export function BaggageSizeIcon({ tier, className = 'w-8 h-8' }: BaggageSizeIconProps) {
  if (tier === 'articulo_personal') {
    return (
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={className}
      >
        {/* Top loop */}
        <path
          d="M15 15V13.2C15 12 16 11 17.2 11H18.8C20 11 21 12 21 13.2V15"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {/* Compact under-seat backpack body */}
        <rect
          x="11"
          y="15"
          width="14"
          height="16"
          rx="4.2"
          fill="currentColor"
          fillOpacity="0.12"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        {/* Front zippered pocket */}
        <path
          d="M14 23.5C14 22.4 14.9 21.5 16 21.5H20C21.1 21.5 22 22.4 22 23.5V28H14V23.5Z"
          fill="currentColor"
          fillOpacity="0.14"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M16.2 24.5H19.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (tier === 'mano') {
    return (
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={className}
      >
        {/* Telescopic cabin handle */}
        <path
          d="M15.2 13V8.8C15.2 8 15.9 7.3 16.7 7.3H19.3C20.1 7.3 20.8 8 20.8 8.8V13"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <path d="M14.2 7.3H21.8" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
        {/* Medium carry-on body */}
        <rect
          x="11"
          y="13"
          width="14"
          height="17.5"
          rx="3"
          fill="currentColor"
          fillOpacity="0.13"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        {/* Vertical hard-shell cabin ribs */}
        <path d="M15.3 16.5V27" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M20.7 16.5V27" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        {/* Carry-on wheels */}
        <circle cx="14.2" cy="32" r="1.4" fill="currentColor" />
        <circle cx="21.8" cy="32" r="1.4" fill="currentColor" />
      </svg>
    );
  }

  if (tier === 'bodega') {
    return (
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={className}
      >
        {/* Tall telescopic handle */}
        <path
          d="M14.5 9.5V5.4C14.5 4.6 15.2 4 16 4H20C20.8 4 21.5 4.6 21.5 5.4V9.5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path d="M13.2 4H22.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        {/* Side grip handle */}
        <path
          d="M27.5 16.5H28.8C29.4 16.5 29.8 17 29.8 17.6V22.4C29.8 23 29.4 23.5 28.8 23.5H27.5"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* Large checked 23 kg suitcase body */}
        <rect
          x="8.5"
          y="9.5"
          width="19"
          height="21"
          rx="3.4"
          fill="currentColor"
          fillOpacity="0.14"
          stroke="currentColor"
          strokeWidth="1.85"
        />
        {/* Three sturdy shell ribs */}
        <path d="M13.3 13.5V26.5" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" />
        <path d="M18 13.5V26.5" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" />
        <path d="M22.7 13.5V26.5" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" />
        {/* Spinner wheels */}
        <circle cx="12.5" cy="32.2" r="1.6" fill="currentColor" />
        <circle cx="23.5" cy="32.2" r="1.6" fill="currentColor" />
      </svg>
    );
  }

  // bodega_doble: Two full-size rolling suitcases side by side
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Back suitcase telescopic handle */}
      <path
        d="M9.5 10V6.2C9.5 5.5 10.1 5 10.8 5H13.7C14.4 5 15 5.5 15 6.2V10"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path d="M8.5 5H16" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      {/* Back large suitcase */}
      <rect
        x="4.5"
        y="10"
        width="15.5"
        height="20.2"
        rx="2.8"
        fill="currentColor"
        fillOpacity="0.10"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path d="M9 13.8V26.4" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
      <path d="M13.2 13.8V26.4" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
      <circle cx="8" cy="32" r="1.4" fill="currentColor" />

      {/* Front suitcase telescopic handle */}
      <path
        d="M21 12.2V8.4C21 7.7 21.6 7.2 22.3 7.2H25.2C25.9 7.2 26.5 7.7 26.5 8.4V12.2"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
      <path d="M20 7.2H27.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      {/* Front large suitcase (opaque background fill so lines don't collide) */}
      <rect
        x="16"
        y="12.2"
        width="15.5"
        height="18.3"
        rx="2.8"
        fill="#FFFFFF"
        fillOpacity="0.92"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <rect
        x="16"
        y="12.2"
        width="15.5"
        height="18.3"
        rx="2.8"
        fill="currentColor"
        fillOpacity="0.15"
      />
      <path d="M21.2 15.8V27" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
      <path d="M26.3 15.8V27" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
      <circle cx="19.5" cy="32.2" r="1.5" fill="currentColor" />
      <circle cx="28" cy="32.2" r="1.5" fill="currentColor" />
    </svg>
  );
}
