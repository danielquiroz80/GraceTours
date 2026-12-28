import { useEffect, useRef } from 'react';

/**
 * El botón "atrás" del teléfono cierra lo último que se abrió en vez de salir de la página.
 * Cada capa abierta suma una entrada al historial; al cerrarla por otra vía, la entrada se retira.
 */
interface Layer {
  close: () => void;
}

const layers: Layer[] = [];
let scheduled = false;
let traversing = false;

const getDepth = (): number => window.history.state?.graceDepth ?? 0;

function reconcile() {
  scheduled = false;
  if (traversing) return;
  const depth = getDepth();
  if (layers.length > depth) {
    // Sin restauración automática, volver no mueve el desplazamiento de la página
    window.history.scrollRestoration = 'manual';
    for (let next = depth + 1; next <= layers.length; next += 1) {
      window.history.pushState({ graceDepth: next }, '');
    }
  } else if (layers.length < depth) {
    traversing = true;
    window.history.go(layers.length - depth);
  }
}

function schedule() {
  if (scheduled) return;
  scheduled = true;
  window.setTimeout(reconcile, 0);
}

if (typeof window !== 'undefined') {
  if (getDepth() > 0) window.history.replaceState({ graceDepth: 0 }, '');
  window.addEventListener('popstate', () => {
    if (traversing) {
      traversing = false;
    } else {
      const depth = getDepth();
      while (layers.length > depth) layers.pop()?.close();
    }
    if (getDepth() === 0 && layers.length === 0) window.history.scrollRestoration = 'auto';
    schedule();
  });
}

/** `key` vuelve a registrar la capa cuando cambia, por ejemplo en cada paso del asistente. */
export function useBackToClose(active: boolean, onClose: () => void, key: unknown = '') {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!active) return;
    const layer: Layer = { close: () => closeRef.current() };
    layers.push(layer);
    schedule();
    return () => {
      const index = layers.indexOf(layer);
      if (index >= 0) layers.splice(index, 1);
      schedule();
    };
  }, [active, key]);
}
