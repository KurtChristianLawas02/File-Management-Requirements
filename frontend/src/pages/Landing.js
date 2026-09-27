import React from 'react';
import { FiArrowUpRight, FiCheck, FiFileText, FiShield } from 'react-icons/fi';
import Login from './Login';
import './landing.css';

const Landing = () => (
  <div className="landing-page">
    <header className="landing-header">
      <a className="landing-brand" href="/" aria-label="Requirements home">
        <span className="landing-brand-mark">rq</span>
        <span>requirement<span className="landing-brand-light">s</span></span>
      </a>
      <nav className="landing-nav" aria-label="Main navigation">
        <a href="#workflow">Workflow</a>
        <a href="#secure">Security</a>
      </nav>
      <a className="landing-header-link" href="#sign-in">Sign in <FiArrowUpRight aria-hidden="true" /></a>
    </header>

    <main>
      <section className="landing-hero">
        <div className="landing-intro">
          <p className="landing-eyebrow"><span /> THE WORK, IN GOOD ORDER</p>
          <h1>Make every<br />requirement <em>count.</em></h1>
          <p className="landing-lede">
            One clear place to capture requests, keep files close, and move important work forward together.
          </p>
          <div className="landing-proof-row">
            <span><FiCheck aria-hidden="true" /> A shared source of truth</span>
            <span><FiCheck aria-hidden="true" /> Progress without the guesswork</span>
          </div>

          <div className="workspace-preview" id="workflow" aria-label="Requirements workspace preview">
            <div className="preview-topbar">
              <div className="preview-window-dots"><i /><i /><i /></div>
              <span>PRODUCT / REQUIREMENTS</span>
              <span className="preview-live"><i /> LIVE</span>
            </div>
            <div className="preview-content">
              <div className="preview-sidebar">
                <span className="preview-sidebar-logo">rq</span>
                <span className="preview-side-icon active"><FiFileText /></span>
                <span className="preview-side-icon"><FiShield /></span>
              </div>
              <div className="preview-board">
                <div className="preview-board-heading">
                  <div><small>PROJECT SPACE</small><strong>Platform refresh</strong></div>
                  <span className="preview-avatar-stack"><b>AM</b><b>JT</b><b>+3</b></span>
                </div>
                <div className="preview-metrics">
                  <div><small>OPEN REQUIREMENTS</small><strong>24</strong><span>Across 4 workstreams</span></div>
                  <div className="preview-progress-metric"><small>SPRINT COMPLETION</small><strong>68%</strong><span className="preview-progress"><i /></span></div>
                </div>
                <div className="preview-list-heading"><span>RECENT REQUIREMENTS</span><span>STATUS</span></div>
                <div className="preview-row"><span className="preview-file-icon"><FiFileText /></span><span className="preview-row-name"><strong>Account recovery flow</strong><small>REQ-024 · Updated 2h ago</small></span><span className="preview-status in-review">In review</span></div>
                <div className="preview-row"><span className="preview-file-icon blue"><FiFileText /></span><span className="preview-row-name"><strong>Audit log export</strong><small>REQ-023 · Updated yesterday</small></span><span className="preview-status approved">Approved</span></div>
              </div>
            </div>
          </div>
          <p className="landing-caption"><span>01</span> Clarity for the details. Momentum for the whole team.</p>
        </div>

        <aside className="landing-access" id="sign-in">
          <div className="access-index"><span>WORKSPACE ACCESS</span><span>01 / 01</span></div>
          <Login embedded />
          <div className="access-note" id="secure"><FiShield aria-hidden="true" /><span>Your work stays with your workspace.</span></div>
        </aside>
      </section>
    </main>

    <footer className="landing-footer">
      <span>REQ / MANAGEMENT</span>
      <span>Less searching. More moving forward.</span>
      <span>© {new Date().getFullYear()}</span>
    </footer>
  </div>
);

export default Landing;