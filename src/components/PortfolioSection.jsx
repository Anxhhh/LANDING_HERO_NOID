import React, { useState } from 'react';
import { PORTFOLIO_PROJECTS } from '../data/orbitData';
import PdfPreviewModal from './PdfPreviewModal';

export default function PortfolioSection() {
  const [selectedDoc, setSelectedDoc] = useState(null);

  return (
    <section
      id="portfolio"
      className="orbit-section portfolio-stage"
      aria-labelledby="projects-title"
    >
      <div className="section-container">
        <div className="stage-header-row">
          <div>
            <span className="section-eyebrow">03 // CURATED WORK & EDITORIAL DOCUMENTS</span>
            <div className="section-heading">
              <div className="section-title-wrap">
                <span className="projects-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" focusable="false">
                    <rect x="3" y="3" width="8" height="8" rx="1.5" />
                    <rect x="13" y="3" width="8" height="5" rx="1.5" />
                    <rect x="13" y="10" width="8" height="11" rx="1.5" />
                    <rect x="3" y="13" width="8" height="8" rx="1.5" />
                  </svg>
                </span>
                <h2 id="projects-title">Portfolio</h2>
              </div>
              <a
                className="portfolio-view-link"
                href="https://anxhhh.github.io/FORM_NOID/"
                target="_blank"
                rel="noopener noreferrer"
              >
                BUILD YOURS ↗
              </a>
            </div>
            <p className="portfolio-intro">
              Visual case studies sit alongside editorial PDF document previews — crafted for
              studios, architects, engineers, and independent creators.
            </p>
          </div>
        </div>

        <div className="projects-section">
          <div className="project-grid" id="project-grid">
            {PORTFOLIO_PROJECTS.map((project) => (
              <article key={project.id} className="project-card">
                <div className="project-media">
                  {project.isPdf ? (
                    <button
                      type="button"
                      className="project-document-preview project-doc-trigger"
                      onClick={() => setSelectedDoc(project)}
                      aria-label={`Open PDF preview for ${project.title}`}
                    >
                      <div className="pdf-preview-sheet" aria-hidden="true">
                        <div className="pdf-sheet-header">
                          <span className="pdf-sheet-brand">
                            <i /> NOID / PORTFOLIO
                          </span>
                          <span className="pdf-sheet-type">PDF</span>
                        </div>
                        <div className="pdf-sheet-accent" />
                        <span className="pdf-sheet-kicker">DOCUMENT PREVIEW</span>
                        <strong className="pdf-sheet-title">{project.title}</strong>
                        <div className="pdf-sheet-lines">
                          <span />
                          <span />
                          <span />
                          <span />
                        </div>
                        <div className="pdf-sheet-footer">
                          <span>PROJECT FILE</span>
                          <span>↗</span>
                        </div>
                      </div>

                      <div className="pdf-preview-label">
                        <span className="pdf-preview-file-icon">PDF</span>
                        <span className="pdf-preview-copy">
                          <strong>PDF DOCUMENT</strong>
                          <small>{project.fileName}</small>
                        </span>
                        <span className="pdf-preview-open" aria-hidden="true">
                          ↗
                        </span>
                      </div>
                    </button>
                  ) : (
                    <img
                      src={project.imageUrl}
                      alt={project.title}
                      loading="lazy"
                      decoding="async"
                    />
                  )}
                  <span className="project-media-glow" aria-hidden="true" />
                </div>

                <div className="project-content">
                  <span className="project-kicker">{project.tag}</span>
                  <h3>{project.title}</h3>
                  <p>{project.summary}</p>
                  <div className="project-actions">
                    {project.projectUrl && (
                      <a
                        className="project-link"
                        href={project.projectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Visit Project <span aria-hidden="true">↗</span>
                      </a>
                    )}
                    {project.isPdf ? (
                      <button
                        type="button"
                        className="project-link"
                        onClick={() => setSelectedDoc(project)}
                      >
                        {project.attachmentLabel} <span aria-hidden="true">↗</span>
                      </button>
                    ) : (
                      <a
                        className="project-link"
                        href={project.projectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {project.attachmentLabel} <span aria-hidden="true">↗</span>
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      {selectedDoc && (
        <PdfPreviewModal doc={selectedDoc} onClose={() => setSelectedDoc(null)} />
      )}
    </section>
  );
}
