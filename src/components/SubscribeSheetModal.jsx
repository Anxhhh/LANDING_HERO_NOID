import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { DEMO_PROFILE } from '../data/orbitData';

export default function SubscribeSheetModal({ open, onClose }) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) return;
    setSubscribed(true);
  };

  return createPortal(
    <section
      className="subscribe-sheet is-open"
      id="profile-subscribe"
      role="dialog"
      aria-modal="true"
      aria-labelledby="subscribe-title"
      onClick={onClose}
    >
      <div
        className={`subscribe-sheet-panel ${subscribed ? 'is-subscribed' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="subscribe-sheet-close"
          onClick={onClose}
          aria-label="Close subscribe window"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>

        <div className="subscribe-profile-avatar">
          <span>{DEMO_PROFILE.initials}</span>
        </div>

        <p className="subscribe-kicker">
          NOID ORBIT <span aria-hidden="true">/</span> STAY CONNECTED
        </p>

        <h2 id="subscribe-title">Subscribe to NOID ORBIT</h2>
        <p className="subscribe-sheet-intro">
          Stay up to date with new spatial themes, drops, and orbit releases.
        </p>

        {subscribed ? (
          <div className="subscribe-success" role="status">
            <span className="subscribe-success-mark" aria-hidden="true">
              ✓
            </span>
            <div>
              <strong>You’re subscribed!</strong>
              <p>Updates will arrive at {email}.</p>
            </div>
          </div>
        ) : (
          <form className="subscribe-form" onSubmit={handleSubmit}>
            <label className="subscribe-sr-only" htmlFor="subscribe-email">
              Email
            </label>
            <input
              className="subscribe-email"
              id="subscribe-email"
              name="email"
              type="email"
              maxLength={254}
              autoComplete="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <p className="subscribe-validation" aria-live="polite">
              Please enter a valid email address
            </p>
            <button type="submit">
              Subscribe Now <span aria-hidden="true">↗</span>
            </button>
          </form>
        )}

        <p className="subscribe-consent">
          By subscribing, you agree to receive updates from NOID ORBIT. Your email address may be
          used to share important news and launches with you.
        </p>
      </div>
    </section>,
    document.body
  );
}
