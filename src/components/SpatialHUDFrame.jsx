import React from 'react';
import { CHAPTERS, ORBIT_MODES } from '../three/OrbitScene';

export default function SpatialHUDFrame({
  orbitMode,
  onChangeMode,
  audioOn,
  onToggleAudio,
  velocity,
  activeChapter,
  scrollProgress,
  onJumpTo,
}) {
  const chap = CHAPTERS[activeChapter] || CHAPTERS[0];

  return (
    <>
      {/* Subtle futuristic corner reticle framing */}
      <div className="spatial-reticles" aria-hidden="true">
        <span className="reticle-corner tl" />
        <span className="reticle-corner tr" />
        <span className="reticle-corner bl" />
        <span className="reticle-corner br" />
      </div>

      {/* Desktop Bottom-Left Spatial Reactor Dock */}
      <aside className="spatial-reactor-dock" aria-label="Spatial atmosphere controls">
        <div className="reactor-header">
          <span className="reactor-pulse" />
          <span>ORBIT CORE // {chap.code}</span>
          <small>{velocity.toFixed(1)} KM/S</small>
        </div>

        <div className="reactor-modes" role="group" aria-label="Planet shader mode">
          {Object.values(ORBIT_MODES).map((mode) => (
            <button
              key={mode.id}
              type="button"
              className={`reactor-mode-btn ${orbitMode === mode.id ? 'is-active' : ''}`}
              onClick={() => onChangeMode(mode.id)}
            >
              <i style={{ backgroundColor: mode.crimson }} aria-hidden="true" />
              <span>{mode.label}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          className={`reactor-audio-btn ${audioOn ? 'is-active' : ''}`}
          onClick={onToggleAudio}
          aria-pressed={audioOn}
        >
          <span className="audio-bars" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          <span>{audioOn ? 'SYNTH AUDIO: ON' : 'SYNTH AUDIO: OFF'}</span>
        </button>
      </aside>

      {/* Mobile-only Compact Spatial Switcher & Quick Chapter Pill */}
      <nav className="mobile-spatial-bar" aria-label="Mobile spatial controls">
        <div className="mobile-chapter-scroll">
          {CHAPTERS.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              className={`mobile-chap-pill ${idx === activeChapter ? 'is-active' : ''}`}
              onClick={() => onJumpTo(c.id)}
            >
              <span>{c.code}</span>
              <b>{c.label}</b>
            </button>
          ))}
        </div>

        <div className="mobile-mode-row">
          <div className="mobile-mode-group" role="group" aria-label="Orbit visual mode">
            {Object.values(ORBIT_MODES).map((mode) => (
              <button
                key={mode.id}
                type="button"
                className={orbitMode === mode.id ? 'is-active' : ''}
                onClick={() => onChangeMode(mode.id)}
                aria-label={`${mode.label} mode`}
              >
                <i style={{ backgroundColor: mode.crimson }} aria-hidden="true" />
                <span>{mode.label}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            className={`mobile-audio-chip ${audioOn ? 'is-active' : ''}`}
            onClick={onToggleAudio}
            aria-label="Toggle spatial audio"
            aria-pressed={audioOn}
          >
            <span>{audioOn ? 'SFX ON' : 'SFX'}</span>
          </button>

          <span className="mobile-progress-pill" aria-hidden="true">
            {Math.round(scrollProgress * 100)}%
          </span>
        </div>
      </nav>
    </>
  );
}
