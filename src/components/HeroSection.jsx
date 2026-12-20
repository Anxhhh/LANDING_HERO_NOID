import React from 'react';
import noidLogo from '../assets/noid-logo.webp';
import noidWordmark from '../assets/noid-wordmark.png';

export default function HeroSection({ handle, onHandleChange, onExploreOrbit, onOpenSubscribe }) {
  const cleanHandle = handle.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '') || 'yourname';

  return (
    <section id="hero" className="orbit-section hero-stage is-in-view" aria-labelledby="hero-headline">
      {/* Floating multi-depth parallax telemetry callouts (desktop) */}
      <div className="hero-float-node hero-float-left" aria-hidden="true">
        <span className="float-node-tag">VECTOR // 01</span>
        <strong>ORBIT LOCK 99.8%</strong>
        <small>GYRO + POINTER SYNC</small>
      </div>

      <div className="hero-float-node hero-float-right" aria-hidden="true">
        <span className="float-node-tag">SIGNAL // LIVE</span>
        <strong>ECLIPSE CORONA</strong>
        <small>480 KM HORIZON</small>
      </div>

      <div className="hero-stage-inner">
        <div className="hero-badge-row hero-parallax-badge">
          <span className="hero-kicker-pill">
            <img src={noidWordmark} alt="NOID." className="hero-noid-logo" />
            <img src={noidLogo} alt="ORBIT" className="hero-kicker-logo" />
            <i aria-hidden="true">/</i>
            <span className="kicker-mono">SPATIAL IDENTITY STOREFRONT</span>
          </span>
        </div>

        <h1 id="hero-headline" className="hero-headline hero-parallax-title">
          Your Digital Identity,
          <span> In Deep Orbit.</span>
        </h1>

        <p className="hero-subcopy hero-parallax-sub">
          One atmospheric flagship for your contact card, curated links, editorial PDFs, and
          digital storefront — wrapped in smoked glass over a living crimson eclipse.
        </p>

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

        <div className="hero-telemetry-strip hero-parallax-telemetry" aria-label="Platform highlights">
          <div className="telemetry-stat">
            <span>CORE ENGINE</span>
            <strong>THREE.JS + GLSL ECLIPSE</strong>
          </div>
          <div className="telemetry-stat">
            <span>LIVE HANDLE</span>
            <strong>wearenoid.com/{cleanHandle}</strong>
          </div>
          <div className="telemetry-stat">
            <span>FORMAT</span>
            <strong>VCARD · LINKS · PDF · STORE</strong>
          </div>
        </div>
      </div>

      <div className="hero-scroll-cue" aria-hidden="true">
        <span>SCROLL TO ENTER ORBIT</span>
        <i />
      </div>
    </section>
  );
}
