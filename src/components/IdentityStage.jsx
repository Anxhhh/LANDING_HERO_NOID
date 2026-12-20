import React, { useState } from 'react';
import { DEMO_PROFILE, PLATFORM_PILLARS, SOCIAL_LINKS } from '../data/orbitData';
import eclipseHorizonImg from '../assets/noid-eclipse-horizon.webp';

export default function IdentityStage({ handle, onOpenShare, onOpenSubscribe }) {
  const [linkViewMode, setLinkViewMode] = useState('cards'); // 'cards' | 'tiles'
  const [aboutExpanded, setAboutExpanded] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const cleanHandle = handle.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '') || DEMO_PROFILE.handle;
  const liveUrl = `https://wearenoid.com/${cleanHandle}`;

  const handleSaveContact = () => {
    const vcard = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${DEMO_PROFILE.name}`,
      `ORG:${DEMO_PROFILE.company}`,
      `TITLE:${DEMO_PROFILE.subtitle}`,
      `EMAIL;TYPE=INTERNET:${DEMO_PROFILE.email}`,
      `TEL;TYPE=CELL:${DEMO_PROFILE.phone}`,
      `URL:${liveUrl}`,
      `NOTE:${DEMO_PROFILE.bio}`,
      'END:VCARD',
    ].join('\r\n');

    const blob = new Blob([vcard], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${cleanHandle}-noid-orbit.vcf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    setFeedback(`Contact card saved (${cleanHandle}-noid-orbit.vcf)`);
    window.setTimeout(() => setFeedback(''), 3400);
  };

  const handleCardPointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const py = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
    setTilt({ rx: -py * 5.5, ry: px * 6.5 });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  return (
    <section id="identity" className="orbit-section identity-stage" aria-labelledby="identity-title">
      <div className="stage-grid">
        <div className="stage-narrative">
          <span className="section-eyebrow">02 // IDENTITY CORE & SIGNAL ARCHITECTURE</span>
          <h2 id="identity-title" className="stage-heading">
            Built to command attention at first scan.
          </h2>
          <p className="stage-copy">
            Every NOID ORBIT profile distills your presence into an obsidian-and-crimson glass
            artifact: instant vCard downloads, unified 3-way direct contact, and adaptive link
            surfaces.
          </p>

          <div className="pillars-stack">
            {PLATFORM_PILLARS.map((pillar) => (
              <article key={pillar.code} className="pillar-card">
                <span className="pillar-code">{pillar.code}</span>
                <div>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.body}</p>
                </div>
              </article>
            ))}
          </div>

          <div id="links" className="link-mode-controls" aria-label="Link presentation switcher">
            <span className="link-mode-label">PREVIEW LINK SURFACE</span>
            <div className="link-mode-segmented">
              <button
                type="button"
                className={linkViewMode === 'cards' ? 'is-active' : ''}
                onClick={() => setLinkViewMode('cards')}
              >
                Editorial Cards
              </button>
              <button
                type="button"
                className={linkViewMode === 'tiles' ? 'is-active' : ''}
                onClick={() => setLinkViewMode('tiles')}
              >
                Glass Tiles
              </button>
            </div>
          </div>
        </div>

        <div
          className="profile-device-frame"
          onPointerMove={handleCardPointerMove}
          onPointerLeave={resetTilt}
          style={{
            transform: `perspective(1200px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          }}
        >
          <div className="profile-shell">
            <div
              className="hero-art"
              style={{ backgroundImage: `url(${eclipseHorizonImg})` }}
              aria-hidden="true"
            />
            <div className="hero-vignette" aria-hidden="true" />

            <div className="hero-utilities" aria-label="Profile shortcuts">
              <button
                type="button"
                className="hero-utility-button subscribe-utility-trigger"
                onClick={onOpenSubscribe}
                aria-label={`Subscribe to ${DEMO_PROFILE.name}`}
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
                aria-label="Share profile"
                title="Share profile"
              >
                <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
                  <circle cx="18" cy="5" r="2.5" />
                  <circle cx="6" cy="12" r="2.5" />
                  <circle cx="18" cy="19" r="2.5" />
                  <path d="m8.2 10.8 7.5-4.4m-7.5 7 7.5 4.4" />
                </svg>
              </button>
            </div>

            <div className="hero">
              <div className="identity">
                <div className="avatar-wrap">
                  <span className="avatar-fallback">{DEMO_PROFILE.initials}</span>
                </div>

                <div className="identity-copy">
                  <h3 className="profile-display-name">{DEMO_PROFILE.name}</h3>
                  <p className="role">{DEMO_PROFILE.subtitle}</p>
                  <p className="bio">{DEMO_PROFILE.bio}</p>

                  <div className="identity-facts">
                    <span className="fact fact-location">
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                        <circle cx="12" cy="10" r="2.5" />
                      </svg>
                      <span>{DEMO_PROFILE.location}</span>
                    </span>
                    <span className="fact fact-work">
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <rect x="3" y="7" width="18" height="14" rx="2" />
                        <path d="M8 7V4h8v3M3 12h18m-11 0v2h4v-2" />
                      </svg>
                      <span>{DEMO_PROFILE.company}</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="hero-actions">
                <button
                  className="btn btn-primary"
                  type="button"
                  onClick={handleSaveContact}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 8c.6-3.5 3.2-5.5 8-5.5 2 0 3.6.4 4.8 1.2M19 14v7m-3.5-3.5h7" />
                  </svg>
                  <span>Save Contact</span>
                </button>
              </div>

              {feedback && (
                <p className="action-feedback" role="status" aria-live="polite">
                  {feedback}
                </p>
              )}

              <nav className="contact-actions" aria-label="Contact options">
                <a
                  className="contact-action contact-action-email"
                  href={`mailto:${DEMO_PROFILE.email}`}
                  aria-label="Email"
                >
                  <span className="contact-action-icon" aria-hidden="true" />
                  <span className="contact-action-label">Email</span>
                </a>
                <a
                  className="contact-action contact-action-mobile"
                  href={`tel:${DEMO_PROFILE.phone.replace(/\s+/g, '')}`}
                  aria-label="Mobile"
                >
                  <span className="contact-action-icon" aria-hidden="true" />
                  <span className="contact-action-label">Mobile</span>
                </a>
                <a
                  className="contact-action contact-action-whatsapp"
                  href={DEMO_PROFILE.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                >
                  <span className="contact-action-icon" aria-hidden="true" />
                  <span className="contact-action-label">WhatsApp</span>
                </a>
              </nav>

              {linkViewMode === 'cards' ? (
                <nav className="profile-link-list" aria-label="Social and external links">
                  {SOCIAL_LINKS.map((item) => (
                    <a
                      key={item.id}
                      className={`profile-link-card social-${item.providerClass}`}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={item.title}
                    >
                      <span className="profile-link-thumbnail">
                        <span className={`social-mark profile-link-mark social-${item.providerClass}`} aria-hidden="true">
                          {item.previewLabel}
                        </span>
                      </span>
                      <span className="profile-link-copy">
                        <span className="profile-link-title">{item.title}</span>
                      </span>
                      <span className="profile-link-menu" aria-hidden="true">
                        <i />
                        <i />
                        <i />
                      </span>
                    </a>
                  ))}
                </nav>
              ) : (
                <nav className="social-links-tiles" aria-label="Social platform tiles">
                  {SOCIAL_LINKS.map((item) => (
                    <a
                      key={item.id}
                      className={`social-tile social-${item.providerClass}`}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={item.provider}
                      aria-label={item.provider}
                    >
                      <span className="social-tile-mark" aria-hidden="true" />
                      <span className="sr-only">{item.provider}</span>
                    </a>
                  ))}
                </nav>
              )}
            </div>

            <div className="about-card">
              <button
                type="button"
                className="about-heading about-toggle-btn"
                onClick={() => setAboutExpanded((prev) => !prev)}
                aria-expanded={aboutExpanded}
              >
                <span className="about-icon">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 10.5v6m0-9h.01" />
                  </svg>
                </span>
                <h3>About Me</h3>
                <span
                  className={`about-chevron ${aboutExpanded ? 'is-open' : ''}`}
                  aria-hidden="true"
                >
                  ›
                </span>
              </button>
              {aboutExpanded && <p className="about-copy">{DEMO_PROFILE.about}</p>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
