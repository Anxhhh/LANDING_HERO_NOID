import React from 'react';
import { CHAPTERS } from '../three/OrbitScene';

export default function ScrollTelemetryRail({ activeChapter, scrollProgress, onJumpTo }) {
  const current = CHAPTERS[activeChapter] || CHAPTERS[0];

  return (
    <aside className="orbital-rail" aria-label="Scroll progress and orbital chapters">
      <div className="orbital-rail-meta">
        <span>ALT</span>
        <strong>{current.altitude}</strong>
      </div>

      <div className="orbital-rail-track">
        <div
          className="orbital-rail-fill"
          style={{ transform: `scaleY(${Math.max(0.04, scrollProgress)})` }}
        />
        <div className="orbital-rail-nodes">
          {CHAPTERS.map((chap, idx) => {
            const active = idx === activeChapter;
            return (
              <button
                key={chap.id}
                type="button"
                className={`orbital-rail-node ${active ? 'is-active' : ''}`}
                onClick={() => onJumpTo(chap.id)}
                aria-label={`Jump to ${chap.label}`}
                title={`${chap.code} · ${chap.label}`}
              >
                <span className="node-pip" />
                <span className="node-label">{chap.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
