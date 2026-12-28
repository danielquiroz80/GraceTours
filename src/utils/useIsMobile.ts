import { useSyncExternalStore } from 'react';

const query = window.matchMedia('(max-width: 639px)');

function subscribe(onChange: () => void) {
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

export function useIsMobile(): boolean {
  return useSyncExternalStore(subscribe, () => query.matches);
}
