import type { MouseEvent } from 'react';

/**
 * Updates CSS custom properties (--lx, --ly, --rx, --ry) on an interactive Liquid Glass
 * surface so both a specular light refraction and a subtle 3D glass tilt track the cursor
 * with zero React re-renders.
 */
export function handleLiquidPointerMove(event: MouseEvent<HTMLElement>): void {
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  el.style.setProperty('--lx', `${x}px`);
  el.style.setProperty('--ly', `${y}px`);

  // Subtle physical 3D glass tilt (max ±3.2deg) for elements using .liquid-tilt-card
  if (rect.width > 0 && rect.height > 0) {
    const normX = (x / rect.width - 0.5) * 2; // -1..1
    const normY = (y / rect.height - 0.5) * 2; // -1..1
    el.style.setProperty('--rx', `${(-normY * 3.2).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(normX * 3.2).toFixed(2)}deg`);
  }
}

export function handleLiquidPointerLeave(event: MouseEvent<HTMLElement>): void {
  const el = event.currentTarget;
  el.style.setProperty('--rx', '0deg');
  el.style.setProperty('--ry', '0deg');
}
