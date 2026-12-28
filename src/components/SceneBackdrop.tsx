import { useEffect, useRef, useState } from 'react';

export interface Scene {
  image: string;
  /** Punto de la pantalla desde donde se abre la escena, como una gota */
  origin?: { x: number; y: number };
}

interface Layer extends Scene {
  key: number;
}

interface SceneBackdropProps {
  scene: Scene;
  dimmed: boolean;
}

/** Fotografía fija detrás de toda la página. Cada vidrio refracta lo que hay aquí. */
export function SceneBackdrop({ scene, dimmed }: SceneBackdropProps) {
  const counter = useRef(0);
  const [layers, setLayers] = useState<Layer[]>([{ ...scene, key: 0 }]);

  useEffect(() => {
    let cancelled = false;
    const image = new Image();
    const show = () => {
      if (cancelled) return;
      setLayers((prev) => {
        if (prev[prev.length - 1].image === scene.image) return prev;
        counter.current += 1;
        return [prev[prev.length - 1], { ...scene, key: counter.current }];
      });
    };
    image.onload = show;
    image.src = scene.image;
    return () => {
      cancelled = true;
    };
  }, [scene]);

  return (
    <div aria-hidden="true" className="scene" data-dimmed={dimmed}>
      {layers.map((layer, index) => (
        <div
          key={layer.key}
          className={`scene-layer ${index === 0 ? '' : layer.origin ? 'scene-drop' : 'scene-fade'}`}
          style={{
            backgroundImage: `url(${layer.image})`,
            ...(layer.origin
              ? { '--ox': `${layer.origin.x}px`, '--oy': `${layer.origin.y}px` }
              : {}),
          } as React.CSSProperties}
        />
      ))}
      <div className="scene-shade" />
      <div className="scene-deep" />
    </div>
  );
}
