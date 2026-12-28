import { useEffect, useRef, useState, type ReactNode } from 'react';

export type RevealVariant = 'rise' | 'blur-rise' | 'slide-left' | 'slide-right' | 'zoom';

interface RevealOnScrollProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  variant?: RevealVariant;
}

/**
 * High-visibility, zero-stuck-element scroll reveal wrapper.
 * - Normal cards, headings, and columns reveal right inside the user's sightline
 *   (85px inside the bottom edge) so directional motion is unmistakable while scrolling.
 * - Extra-tall panels (> 680px) reveal promptly (28px inside) so there is never an empty gap.
 * - Elements already in the initial viewport stay immediately visible.
 */
export function RevealOnScroll({
  children,
  className = '',
  delayMs = 0,
  variant = 'rise',
}: RevealOnScrollProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      return;
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setIsVisible(true);
      return;
    }

    const isTallPanel = el.offsetHeight > 680;
    const triggerOffset = isTallPanel ? 28 : 85;

    const reveal = () => {
      setIsVisible(true);
    };

    const isAtDocumentBottom = () =>
      window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 24;

    const checkInitialViewport = () => {
      const rect = el.getBoundingClientRect();
      return rect.top < window.innerHeight - 40;
    };

    const checkInOrPassedViewport = () => {
      const rect = el.getBoundingClientRect();
      if (
        rect.top < window.innerHeight - triggerOffset ||
        rect.bottom <= window.innerHeight + 4 ||
        isAtDocumentBottom()
      ) {
        reveal();
        return true;
      }
      return false;
    };

    // Keep anything already inside the initial viewport visible immediately
    if (checkInitialViewport()) {
      setIsVisible(true);
      return;
    }

    setIsVisible(false);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (
            entry.isIntersecting ||
            entry.boundingClientRect.top < window.innerHeight - triggerOffset ||
            entry.boundingClientRect.bottom <= window.innerHeight + 4
          ) {
            reveal();
            observer.disconnect();
            window.removeEventListener('scroll', handleScroll);
            break;
          }
        }
      },
      {
        threshold: isTallPanel ? 0.01 : 0.08,
        rootMargin: `0px 0px -${triggerOffset}px 0px`,
      },
    );

    const handleScroll = () => {
      if (checkInOrPassedViewport()) {
        observer.disconnect();
        window.removeEventListener('scroll', handleScroll);
      }
    };

    observer.observe(el);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <div
      ref={ref}
      data-visible={isVisible ? 'true' : 'false'}
      data-variant={variant}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`reveal-block ${className}`}
    >
      {children}
    </div>
  );
}
