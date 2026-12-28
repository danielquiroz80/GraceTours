interface CountryFlagProps {
  iso: string;
  className?: string;
}

/** Bandera en imagen: Windows no dibuja las banderas en emoji. */
export function CountryFlag({ iso, className = 'w-6 h-4' }: CountryFlagProps) {
  return (
    <img
      src={`/src/assets/flags/${iso}.svg`}
      alt=""
      className={`shrink-0 rounded-[3px] object-cover shadow-[0_0_0_1px_rgba(13,38,37,0.18)] ${className}`}
    />
  );
}
