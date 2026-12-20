import React, { useEffect, useState } from 'react';

export default function CollabSection({ selectedService }) {
  const [open, setOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    topic: 'Custom NOID Orbit Flagship',
    message: '',
  });

  useEffect(() => {
    if (selectedService) {
      setOpen(true);
      setSubmitted(false);
      setFormState((prev) => ({
        ...prev,
        topic: selectedService.name,
        message: `Interested in ${selectedService.name} (${selectedService.price}). Let's discuss scope and timeline.`,
      }));
    }
  }, [selectedService]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.email.trim()) return;
    setSubmitted(true);
  };

  return (
    <section id="connect" className="orbit-section collab-stage" aria-labelledby="collab-title">
      <div className="section-container">
        <span className="section-eyebrow">05 // DIRECT TRANSMISSION</span>

        <button
          type="button"
          className="collab-banner"
          aria-expanded={open}
          aria-controls="enquiry-panel"
          onClick={() => setOpen((prev) => !prev)}
        >
          <span className="collab-copy">
            <b id="collab-title">Work With Me</b>
            <span>Have a project, custom storefront, or orbital collaboration in mind? Send a note.</span>
          </span>
          <span className="collab-button">
            {open ? 'Hide Form' : 'Send Enquiry'} <b aria-hidden="true">↗</b>
          </span>
        </button>

        {open && (
          <div className="nb1-enquiry is-open" id="enquiry-panel">
            <button
              type="button"
              className="nb1-enquiry-close"
              aria-label="Close enquiry form"
              onClick={() => setOpen(false)}
            >
              ×
            </button>
            <span className="nb1-overline">NOID ORBIT // DIRECT ENQUIRY</span>
            <h2>Start an Orbital Transmission</h2>
            <p>Messages route straight to your NOID Orbit inbox with instant confirmation.</p>

            {submitted ? (
              <div className="notice notice-success">
                Transmission received for <strong>{formState.topic}</strong>. We’ll respond to{' '}
                <strong>{formState.email}</strong> shortly.
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <label>
                  YOUR NAME
                  <input
                    type="text"
                    required
                    placeholder="Aarav Mehta"
                    value={formState.name}
                    onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  />
                </label>
                <label>
                  EMAIL ADDRESS
                  <input
                    type="email"
                    required
                    placeholder="you@studio.com"
                    value={formState.email}
                    onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                  />
                </label>
                <label className="wide">
                  TOPIC OR MODULE
                  <select
                    value={formState.topic}
                    onChange={(e) => setFormState({ ...formState, topic: e.target.value })}
                  >
                    <option value="Custom NOID Orbit Flagship">Custom NOID Orbit Flagship</option>
                    <option value="3D Spatial Hero Setup">3D Spatial Hero Setup</option>
                    <option value="Interactive PDF Showcase">Interactive PDF Showcase</option>
                    <option value="1:1 Identity & Storefront Sprint">1:1 Identity &amp; Storefront Sprint</option>
                    <option value="Brand Partnership">Brand Partnership</option>
                  </select>
                </label>
                <label className="wide">
                  PROJECT BRIEF
                  <textarea
                    required
                    placeholder="Share your goals, handle preference, or launch window..."
                    value={formState.message}
                    onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                  />
                </label>
                <button type="submit">Transmit Enquiry ↗</button>
              </form>
            )}

            <small>
              Protected by NOID Orbit privacy controls · Your details are never shared with third parties.
            </small>
          </div>
        )}
      </div>
    </section>
  );
}
