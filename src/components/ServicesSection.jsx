import React, { useState } from 'react';
import { STOREFRONT_SERVICES } from '../data/orbitData';

export default function ServicesSection({ onSelectService }) {
  const [selectedId, setSelectedId] = useState(null);
  const featured = STOREFRONT_SERVICES.find((s) => s.featured);
  const offerings = STOREFRONT_SERVICES.filter((s) => !s.featured);

  return (
    <section
      id="storefront"
      className="orbit-section storefront-stage"
      aria-labelledby="services-title"
    >
      <div className="section-container">
        <span className="section-eyebrow">04 // PRODUCTS & SERVICES STOREFRONT</span>

        <div className="services-section">
          <div className="section-heading">
            <div className="section-title-wrap">
              <span className="services-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5" />
                </svg>
              </span>
              <h2 id="services-title">Products &amp; Services</h2>
            </div>
            <span className="section-view">
              ORBIT STORE <b>↗</b>
            </span>
          </div>

          {featured && (
            <div className="service-featured-wrap">
              <article className="service-card service-featured-card">
                <div
                  className="service-media has-image"
                  style={{ '--service-image': `url('${featured.imageUrl}')` }}
                />
                <div className="service-content has-link">
                  <span className="service-kicker">{featured.kicker}</span>
                  <h3>{featured.name}</h3>
                  <p className="service-desc">{featured.description}</p>
                  <div className="service-featured-footer">
                    <span className="service-price-pill">{featured.price}</span>
                    <a
                      href={featured.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Explore ${featured.name}`}
                    >
                      {featured.ctaLabel} <span aria-hidden="true">↗</span>
                    </a>
                  </div>
                </div>
              </article>
            </div>
          )}

          <div className="service-grid">
            {offerings.map((item) => {
              const isSelected = selectedId === item.id;
              return (
                <article
                  key={item.id}
                  className={`service-card ${isSelected ? 'is-selected' : ''}`}
                >
                  <div className="service-media">
                    <span className="service-placeholder" aria-hidden="true">
                      <svg viewBox="0 0 24 24" focusable="false">
                        <path d="m3 7.5 9-4.5 9 4.5-9 4.5-9-4.5Z" />
                        <path d="M3 7.5v9L12 21l9-4.5v-9M12 12v9M7.5 5.25l9 4.5" />
                      </svg>
                    </span>
                    <span className="service-price-badge">{item.price}</span>
                  </div>
                  <div className="service-content has-link">
                    <span className="service-kicker">{item.kicker}</span>
                    <h3>{item.name}</h3>
                    <p className="service-desc">{item.description}</p>
                    <button
                      type="button"
                      className="service-explore-btn"
                      onClick={() => {
                        setSelectedId(item.id);
                        onSelectService?.(item);
                      }}
                    >
                      <span>{item.ctaLabel}</span>
                      <span aria-hidden="true">↗</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
