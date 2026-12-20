import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import noidLogo from '../assets/noid-logo.webp';

export default function PdfPreviewModal({ doc, onClose }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  if (!doc) return null;

  return createPortal(
    <div
      className="noid-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-modal-title"
      onClick={onClose}
    >
      <div className="noid-modal-panel pdf-modal-panel" onClick={(e) => e.stopPropagation()}>
        <header className="share-sheet-header">
          <span className="share-sheet-heading-mark" aria-hidden="true">
            <img className="share-sheet-heading-logo" src={noidLogo} alt="" />
          </span>
          <h2 id="pdf-modal-title">Document Preview</h2>
          <button
            type="button"
            className="share-sheet-close"
            onClick={onClose}
            aria-label="Close document preview"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </header>

        <div className="pdf-modal-body">
          <div className="pdf-modal-sheet-large">
            <div className="pdf-sheet-header">
              <span className="pdf-sheet-brand">
                <i /> NOID / PORTFOLIO DOSSIER
              </span>
              <span className="pdf-sheet-type">PDF</span>
            </div>
            <div className="pdf-sheet-accent" />
            <span className="pdf-sheet-kicker">{doc.pages || 'EDITORIAL SPEC'}</span>
            <h3 className="pdf-modal-doc-title">{doc.title}</h3>
            <p className="pdf-modal-doc-summary">{doc.summary}</p>
            {doc.highlights && (
              <ul className="pdf-modal-highlights">
                {doc.highlights.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            )}
            <div className="pdf-sheet-footer">
              <span>{doc.fileName}</span>
              <span>NOID ORBIT VERIFIED</span>
            </div>
          </div>

          <div className="pdf-modal-actions">
            <a
              className="btn btn-primary"
              href="https://anxhhh.github.io/FORM_NOID/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>Publish Your Own PDF Portfolio</span>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 17 17 7M8 7h9v9" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
