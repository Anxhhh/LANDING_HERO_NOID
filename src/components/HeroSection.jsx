import React from 'react';

export default function HeroSection({ handle, onHandleChange, onExploreOrbit, onOpenSubscribe }) {
  const cleanHandle = handle.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '') || 'yourname';

  return (
    <section id="hero" className="orbit-section hero-stage is-in-view" aria-label="Hero">
      {/* Floating spatial communication callouts (Image 1 style) */}
      <div className="hero-float-node hero-float-left" aria-hidden="true">
        <span className="float-node-tag">COMM // QUANTUM UPLINK</span>
        <strong>HITBYACID ⇄ NOID</strong>
        <small>LIVE ENCRYPTED RELAY</small>
      </div>

      <div className="hero-float-node hero-float-right" aria-hidden="true">
        <span className="float-node-tag">TELEMETRY // LIVE</span>
        <strong>CORONA SYNC 99.9%</strong>
        <small>480 KM DEEP ORBIT</small>
      </div>

      <div className="hero-stage-inner hero-bottom-dock">
        <form
          className="claim-bar hero-parallax-claim"
          onSubmit={(e) => {
            e.preventDefault();
            window.open(
              `https://orbit.wearenoid.com/signup?handle=${encodeURIComponent(cleanHandle)}`,
              '_blank',
              'noopener,noreferrer'
            );
          }}
        >
          <label className="claim-input-wrap" htmlFor="claim-handle-input">
            <span className="claim-prefix">wearenoid.com/</span>
            <input
              id="claim-handle-input"
              type="text"
              value={handle}
              onChange={(e) => onHandleChange(e.target.value)}
              placeholder="yourname"
              maxLength={28}
              aria-label="Choose your NOID handle"
            />
          </label>
          <button type="submit" className="btn btn-primary claim-submit">
            <span>Claim Free NOID</span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7 17 17 7M8 7h9v9" />
            </svg>
          </button>
        </form>

        <div className="hero-secondary-actions hero-parallax-actions">
          <button
            type="button"
            className="btn btn-outline hero-explore-btn"
            onClick={onExploreOrbit}
          >
            <span>Explore Interactive Orbit</span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 5v14m0 0-5-5m5 5 5-5" />
            </svg>
          </button>
          <button
            type="button"
            className="hero-inline-link"
            onClick={onOpenSubscribe}
          >
            Stay Connected · Subscribe ↗
          </button>
        </div>
      </div>

      <div className="hero-scroll-cue" aria-hidden="true">
        <span>SCROLL TO ENTER ORBIT</span>
        <i />
      </div>
    </section>
  );
}
