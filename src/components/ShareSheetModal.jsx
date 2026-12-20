import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { DEMO_PROFILE } from '../data/orbitData';
import noidLogo from '../assets/noid-logo.webp';

export default function ShareSheetModal({ open, handle, onClose }) {
  const [copied, setCopied] = useState(false);

  const cleanHandle = handle.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '') || 'yourname';
  const shareUrl = `https://wearenoid.com/${cleanHandle}`;

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  return createPortal(
    <section
      className="share-sheet is-open"
      id="profile-share"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-sheet-title"
      onClick={onClose}
    >
      <div className="share-sheet-panel" onClick={(e) => e.stopPropagation()}>
        <header className="share-sheet-header">
          <span className="share-sheet-heading-mark" aria-hidden="true">
            <img className="share-sheet-heading-logo" src={noidLogo} alt="" />
          </span>
          <h2 id="share-sheet-title">Share Profile</h2>
          <button
            type="button"
            className="share-sheet-close"
            onClick={onClose}
            aria-label="Close share profile window"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </header>

        <div className="share-preview-card">
          <div className="share-preview-avatar">
            <span>{DEMO_PROFILE.initials}</span>
          </div>
          <h3>{DEMO_PROFILE.name}</h3>
          <div className="share-preview-meta">
            <p className="share-preview-role">{DEMO_PROFILE.subtitle}</p>
            <p className="share-preview-company">{DEMO_PROFILE.company}</p>
          </div>
          <span className="share-preview-url">{shareUrl}</span>
        </div>

        <div className="share-sheet-section-label">SHARE VIA</div>

        <div className="share-options" aria-label="Share profile using">
          <button
            className="share-option share-option-copy"
            type="button"
            onClick={handleCopy}
          >
            <span className="share-option-icon">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10 13.5 8.5 15a4 4 0 0 1-5.7-5.7l4-4a4 4 0 0 1 5.7 0M14 10.5l1.5-1.5a4 4 0 0 1 5.7 5.7l-4 4a4 4 0 0 1-5.7 0M8.5 15.5l7-7" />
              </svg>
            </span>
            <span>{copied ? 'Copied!' : 'Copy Link'}</span>
          </button>

          <a
            className="share-option"
            href={`https://wa.me/?text=${encodeURIComponent(`Check out my NOID Orbit: ${shareUrl}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Share on WhatsApp"
          >
            <span className="share-option-icon share-icon-whatsapp">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20.2 11.7a8.2 8.2 0 0 1-12.1 7.2L4 20l1.3-4.1a8.2 8.2 0 1 1 14.9-4.2Z" />
                <path d="M9 8.5c.4 2.8 2 4.3 4.8 5.1l1.1-1.2 2 1c-.3 1.2-1.2 2-2.5 2-3.4-.5-6.1-3.2-6.6-6.6 0-1.3.7-2.2 2-2.5l1 2Z" />
              </svg>
            </span>
            <span>WhatsApp</span>
          </a>

          <a
            className="share-option"
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Share on Facebook"
          >
            <span className="share-option-icon share-icon-facebook">
              <b>f</b>
            </span>
            <span>Facebook</span>
          </a>

          <a
            className="share-option"
            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent('Check out my NOID Orbit')}&url=${encodeURIComponent(shareUrl)}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Share on X"
          >
            <span className="share-option-icon share-icon-x">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M18.9 2h3.1l-6.8 7.8L23 22h-6.2l-4.9-7.1L5.7 22H2.5l7.3-8.4L2 2h6.3l4.4 6.5L18.9 2Zm-1.1 18h1.7L7.3 3.9H5.5L17.8 20Z" />
              </svg>
            </span>
            <span>X</span>
          </a>

          <a
            className="share-option"
            href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Share on LinkedIn"
          >
            <span className="share-option-icon share-icon-linkedin">
              <b>in</b>
            </span>
            <span>LinkedIn</span>
          </a>

          <a
            className="share-option"
            href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent('Check out my NOID Orbit')}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Share on Telegram"
          >
            <span className="share-option-icon share-icon-telegram">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m3 11 17-7-4.5 17-4.4-6-3.2 2.6.5-5.1L18 7l-9.8 4.6L3 11Z" />
              </svg>
            </span>
            <span>Telegram</span>
          </a>
        </div>

        <a
          className="noid-floating-cta"
          href="https://anxhhh.github.io/FORM_NOID/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Sign up for your Free NOID"
        >
          <span className="noid-floating-cta-copy">
            <strong>Get your Free NOID now!</strong>
            <small>wearenoid.com/{cleanHandle}</small>
          </span>
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M7 17 17 7M8 7h9v9" />
          </svg>
        </a>
      </div>
    </section>,
    document.body
  );
}
