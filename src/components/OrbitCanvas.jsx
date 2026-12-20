import React, { useEffect, useRef } from 'react';
import { createOrbitScene } from '../three/OrbitScene';

export default function OrbitCanvas({ onScrollProgress }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    let controller = null;
    try {
      controller = createOrbitScene(container);
    } catch (err) {
      console.warn('WebGL OrbitScene fallback active:', err);
    }

    const updateScroll = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(doc.scrollHeight - window.innerHeight, 1);
      const progress = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
      controller?.setScrollProgress(progress);
      onScrollProgress?.(progress, window.scrollY);
    };

    const handlePointerMove = (event) => {
      const nx = (event.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = -((event.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
      controller?.setPointer(nx, ny);
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
      window.removeEventListener('pointermove', handlePointerMove);
      controller?.dispose();
    };
  }, [onScrollProgress]);

  return (
    <div className="orbit-canvas-stage" aria-hidden="true">
      <div className="orbit-webgl-mount" ref={mountRef} />
      <div className="orbit-backdrop-fallback" />
      <div className="ambient-orbit ambient-orbit-one" />
      <div className="ambient-orbit ambient-orbit-two" />
      <div className="orbit-vignette" />
    </div>
  );
}
