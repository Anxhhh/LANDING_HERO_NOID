import React from 'react';
import noidLogo from '../assets/noid-logo.webp';

export default function FooterSection() {
  return (
    <footer className="orbit-footer-wrap">
      <div className="footer">
        <span className="footer-rule" aria-hidden="true" />
        <div className="footer-brand">
          <span className="footer-mark" aria-hidden="true">
            N
          </span>
          <b>NOID</b>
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
