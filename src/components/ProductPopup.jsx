import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

export default function ProductPopup({
  product,
  orbitMode = 'eclipse',
  onClose,
  onEnquire,
  autoHideMs = 6000,
}) {
  const [paused, setPaused] = useState(false);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    setClosing(false);
  }, [product]);

  useEffect(() => {
    if (!product || paused) return undefined;
    const closeTimer = window.setTimeout(() => {
      setClosing(true);
      window.setTimeout(onClose, 260);
    }, autoHideMs);
    return () => window.clearTimeout(closeTimer);
  }, [product, paused, autoHideMs, onClose]);

  useEffect(() => {
    if (!product) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setClosing(true);
        window.setTimeout(onClose, 220);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  const triggerClose = () => {
    setClosing(true);
    window.setTimeout(onClose, 220);
  };

  return createPortal(
    <aside
      className={`product-popup-card theme-mode-${orbitMode} ${closing ? 'is-closing' : ''}`}
      role="status"
      aria-live="polite"
      aria-label={`Product spotlight: ${product.name}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="popup-scan-beam" aria-hidden="true" />
      <span className="popup-bracket tl" aria-hidden="true" />
      <span className="popup-bracket br" aria-hidden="true" />
      <div
        className={`product-popup-timer ${paused ? 'is-paused' : ''}`}
        style={{ animationDuration: `${autoHideMs}ms` }}
        aria-hidden="true"
      />

      <button
        type="button"
        className="product-popup-close"
        onClick={triggerClose}
        aria-label="Dismiss product popup"
      >
        ×
      </button>

      <div className="product-popup-media">
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name} />
        ) : (
          <span className="product-popup-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="m3 7.5 9-4.5 9 4.5-9 4.5-9-4.5Z" />
              <path d="M3 7.5v9L12 21l9-4.5v-9M12 12v9" />
            </svg>
          </span>
        )}
      </div>

      <div className="product-popup-body">
        <div className="product-popup-top">
          <span className="product-popup-kicker">{product.kicker || 'FEATURED PRODUCT'}</span>
          <span className="product-popup-price">{product.price}</span>
        </div>
        <h4>{product.name}</h4>
        <p>{product.description}</p>
        <div className="product-popup-actions">
          <a
            className="product-popup-cta"
            href={product.url || 'https://anxhhh.github.io/FORM_NOID/'}
            target="_blank"
            rel="noopener noreferrer"
          >
            View Product ↗
          </a>
          {onEnquire && (
            <button
              type="button"
              className="product-popup-secondary"
              onClick={() => {
                triggerClose();
                onEnquire(product);
              }}
            >
              Enquire
            </button>
          )}
        </div>
      </div>
    </aside>,
    document.body
  );
}
