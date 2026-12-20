import React from 'react';

export default function FloatingPromoPill({ visible, handle }) {
  const cleanHandle = handle.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '') || 'yourname';
  const signupUrl = `https://anxhhh.github.io/FORM_NOID/?handle=${encodeURIComponent(cleanHandle)}`;

  return (
    <aside
      className={`noid-floating-promo ${visible ? 'is-visible' : ''}`}
      aria-label="Get your Free NOID"
    >
      <a
        className="noid-promo-pill"
        href={signupUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Sign up for your free NOID profile"
      >
        <span className="noid-promo-url">wearenoid.com/{cleanHandle}</span>
      </a>
      <a
        className="noid-promo-caption"
        href={signupUrl}
        target="_blank"
        rel="noopener noreferrer"
      >
        Get your Free NOID now!
      </a>
    </aside>
  );
}
