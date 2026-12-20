import React from 'react';
import noidLogo from '../assets/noid-logo.webp';
import noidWordmark from '../assets/noid-wordmark.png';

export default function FooterSection() {
  return (
    <footer className="orbit-footer-wrap">
      <div className="footer">
        <span className="footer-rule" aria-hidden="true" />
        <div className="footer-brand">
          <img
            src={noidWordmark}
            alt="NOID."
            className="footer-noid-logo"
          />
          <img
            src={noidLogo}
            alt="ORBIT"
            className="footer-orbit-logo"
          />
          <sup>TM</sup>
        </div>
        <span className="footer-rule" aria-hidden="true" />
        <p className="footer-tagline">STAY CONNECTED · YOUR DIGITAL IDENTITY IN ORBIT</p>
      </div>
    </footer>
  );
}
