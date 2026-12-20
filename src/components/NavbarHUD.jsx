import React from 'react';
import { CHAPTERS } from '../three/OrbitScene';
import noidLogo from '../assets/noid-logo.webp';
import noidWordmark from '../assets/noid-wordmark.png';

export default function NavbarHUD({
  activeChapter,
  scrollProgress,
  onOpenSubscribe,
  onOpenShare,
  onJumpTo,
}) {
  const chapter = CHAPTERS[activeChapter] || CHAPTERS[0];

  return (
    <header className="noid-hud" aria-label="Primary navigation">
      <div className="noid-hud-inner">
        <a
          className="noid-hud-brand"
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            onJumpTo('hero');
          }}
          aria-label="NOID ORBIT Home"
        >
          <span className="noid-hud-wordmark">
            <img
              className="noid-wordmark-img"
              src={noidWordmark}
              alt="NOID."
            />
            <img
              className="noid-orbit-emblem"
              src={noidLogo}
              alt="ORBIT"
            />
          </span>
        </a>

        <nav className="noid-hud-links" aria-label="Page sections">
          <a
            href="#identity"
            className={activeChapter === 1 || activeChapter === 2 ? 'is-active' : ''}
            onClick={(e) => {
              e.preventDefault();
              onJumpTo('identity');
            }}
          >
            Identity
          </a>
          <a
            href="#portfolio"
            className={activeChapter === 3 ? 'is-active' : ''}
            onClick={(e) => {
              e.preventDefault();
              onJumpTo('portfolio');
            }}
          >
            Portfolio
          </a>
          <a
            href="#storefront"
            className={activeChapter === 4 ? 'is-active' : ''}
            onClick={(e) => {
              e.preventDefault();
              onJumpTo('storefront');
            }}
          >
            Storefront
          </a>
          <a
            href="#connect"
            className={activeChapter === 5 ? 'is-active' : ''}
            onClick={(e) => {
              e.preventDefault();
              onJumpTo('connect');
            }}
          >
            Collaborate
          </a>
        </nav>

        <div className="noid-hud-utilities">
          <div className="noid-telemetry-chip" aria-hidden="true">
            <span className="telemetry-dot" />
            <span>
              {chapter.code} // {chapter.label}
            </span>
            <small>{Math.round(scrollProgress * 100)}%</small>
          </div>

          <button
            type="button"
            className="hero-utility-button subscribe-utility-trigger"
            onClick={onOpenSubscribe}
            aria-label="Subscribe to NOID Orbit updates"
          >
            <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m4 7 8 6 8-6" />
            </svg>
            <span>Subscribe</span>
          </button>

          <button
            type="button"
            className="hero-utility-button share-utility-trigger"
            onClick={onOpenShare}
            aria-label="Share NOID Orbit"
            title="Share NOID Orbit"
          >
            <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
              <circle cx="18" cy="5" r="2.5" />
              <circle cx="6" cy="12" r="2.5" />
              <circle cx="18" cy="19" r="2.5" />
              <path d="m8.2 10.8 7.5-4.4m-7.5 7 7.5 4.4" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
