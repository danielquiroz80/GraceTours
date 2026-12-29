import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react';

interface LiquidGlassProps extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'header' | 'aside' | 'section' | 'article';
  children?: ReactNode;
  /** Ancho en px del borde que dobla la luz */
  bezel?: number;
  /** Desplazamiento máximo de la refracción en px */
  strength?: number;
  blur?: number;
  tone?: 'clear' | 'deep' | 'solid' | 'pearl';
}

/**
 * Solo Chromium aplica filtros SVG dentro de backdrop-filter. En Safari y Firefox
 * se usa el vidrio esmerilado de la hoja de estilos, sin la refracción del borde.
 */
const CAN_REFRACT =
  typeof window !== 'undefined' &&
  'chrome' in window &&
  // En teléfonos la refracción cuesta fluidez; queda el vidrio esmerilado
  !window.matchMedia('(max-width: 639px)').matches &&
  !/firefox|fxios|crios|edgios/i.test(navigator.userAgent);

/** Mapa de desplazamiento de un rectángulo redondeado: neutro al centro, lente en el borde. */
function buildLensMap(width: number, height: number, radius: number, bezel: number): string {
  const scale = 0.5;
  const w = Math.max(2, Math.round(width * scale));
  const h = Math.max(2, Math.round(height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  const image = ctx.createImageData(w, h);
  const halfW = width / 2;
  const halfH = height / 2;
  const r = Math.min(radius, halfW, halfH);

  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      const x = (px + 0.5) / scale - halfW;
      const y = (py + 0.5) / scale - halfH;
      const qx = Math.abs(x) - (halfW - r);
      const qy = Math.abs(y) - (halfH - r);
      const ox = Math.max(qx, 0);
      const oy = Math.max(qy, 0);
      const outside = Math.hypot(ox, oy);
      const inset = r - outside - Math.min(Math.max(qx, qy), 0);
      let nx = 0;
      let ny = 0;
      if (outside > 0) {
        nx = (ox / outside) * Math.sign(x);
        ny = (oy / outside) * Math.sign(y);
      } else if (qx > qy) {
        nx = Math.sign(x);
      } else {
        ny = Math.sign(y);
      }
      const t = Math.min(1, Math.max(0, 1 - inset / bezel));
      const bend = t * t * t;
      const i = (py * w + px) * 4;
      image.data[i] = 128 - nx * bend * 127;
      image.data[i + 1] = 128 - ny * bend * 127;
      image.data[i + 2] = 128;
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

export function LiquidGlass({
  as: Tag = 'div',
  children,
  bezel = 26,
  strength = 70,
  blur = 3,
  tone = 'clear',
  className = '',
  ...rest
}: LiquidGlassProps) {
  const filterId = `lens-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const backRef = useRef<HTMLSpanElement>(null);
  const [lens, setLens] = useState<{ width: number; height: number; map: string } | null>(null);

  useEffect(() => {
    const el = backRef.current;
    if (!CAN_REFRACT || !el) return;
    let timer = 0;
    const measure = () => {
      const width = el.offsetWidth;
      const height = el.offsetHeight;
      if (width < 8 || height < 8) return;
      const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
      setLens({ width, height, map: buildLensMap(width, height, radius, bezel) });
    };
    const observer = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(measure, 120);
    });
    observer.observe(el);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [bezel]);

  const backStyle: CSSProperties | undefined = lens
    ? { backdropFilter: `blur(${blur}px) url(#${filterId}) saturate(1.35)` }
    : undefined;

  return (
    <Tag className={`lg lg-${tone} ${className}`} {...rest}>
      <span ref={backRef} aria-hidden="true" className="lg-back" style={backStyle} />
      {lens && (
        <svg aria-hidden="true" className="absolute w-0 h-0" focusable="false">
          <filter
            id={filterId}
            x="0"
            y="0"
            width={lens.width}
            height={lens.height}
            filterUnits="userSpaceOnUse"
            primitiveUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feImage
              href={lens.map}
              x="0"
              y="0"
              width={lens.width}
              height={lens.height}
              preserveAspectRatio="none"
              result="map"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="map"
              scale={strength}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </svg>
      )}
      {children}
    </Tag>
  );
}
