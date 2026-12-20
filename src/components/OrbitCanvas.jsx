import React, { useEffect, useRef } from 'react';
import { createOrbitScene } from '../three/OrbitScene';

export default function OrbitCanvas({ orbitMode, onScrollProgress }) {
  const mountRef = useRef(null);
  const controllerRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    let controller = null;
    try {
      controller = createOrbitScene(container);
      controllerRef.current = controller;
      controller.setOnFrame((px, py, scrollP, vel) => {
        const root = document.documentElement;
        root.style.setProperty('--px', px.toFixed(4));
        root.style.setProperty('--py', py.toFixed(4));
        root.style.setProperty('--scroll-p', scrollP.toFixed(4));
        root.style.setProperty('--scroll-vel', vel.toFixed(4));
      });
    } catch (err) {
      console.warn('WebGL OrbitScene fallback active:', err);
    }

    let lastY = window.scrollY;
    let lastTime = performance.now();

    const updateScroll = () => {
      const now = performance.now();
      const dt = Math.max(now - lastTime, 16);
      const dy = Math.abs(window.scrollY - lastY);
      const velKms = Math.min(Math.round((dy / dt) * 14.2 * 10) / 10, 99.9);
      lastY = window.scrollY;
      lastTime = now;

      const doc = document.documentElement;
      const maxScroll = Math.max(doc.scrollHeight - window.innerHeight, 1);
      const progress = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
      controller?.setScrollProgress(progress);
      onScrollProgress?.(progress, window.scrollY, velKms);
    };

    const handlePointerMove = (event) => {
      const nx = (event.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = -((event.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
      controller?.setPointer(nx, ny);
    };

    const handleTouchMove = (event) => {
      if (!event.touches || !event.touches[0]) return;
      const t = event.touches[0];
      const nx = (t.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = -((t.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
      controller?.setPointer(nx, ny);
    };

    const handleDeviceOrientation = (event) => {
      if (typeof event.gamma !== 'number' || typeof event.beta !== 'number') return;
      const nx = Math.min(Math.max(event.gamma / 30, -1), 1);
      const ny = Math.min(Math.max((event.beta - 35) / 30, -1), 1);
      controller?.setPointer(nx, -ny);
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('deviceorientation', handleDeviceOrientation, { passive: true });

    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('deviceorientation', handleDeviceOrientation);
      controller?.dispose();
      controllerRef.current = null;
    };
  }, [onScrollProgress]);

  useEffect(() => {
    controllerRef.current?.setMode(orbitMode);
  }, [orbitMode]);

  return (
    <div className={`orbit-canvas-stage mode-${orbitMode}`} aria-hidden="true">
      <div className="orbit-webgl-mount" ref={mountRef} />
      <div className="orbit-backdrop-fallback" />
      <div className="ambient-orbit ambient-orbit-one" />
      <div className="ambient-orbit ambient-orbit-two" />
      <div className="orbit-scangrid" />
      <div className="orbit-vignette" />
    </div>
  );
}
