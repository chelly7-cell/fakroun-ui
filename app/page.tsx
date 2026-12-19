
"use client";

import { useState } from "react";

const components = [
  { name: "Button", type: "Actions", style: "button" },
  { name: "Input", type: "Forms", style: "input" },
  { name: "Card", type: "Layout", style: "card" },
  { name: "Badge", type: "Data display", style: "badge" },
  { name: "Avatar", type: "Data display", style: "avatar" },
  { name: "Switch", type: "Forms", style: "switch" },
];

const features = [
  {
    number: "01",
    title: "Beautiful by default",
    description:
      "Thoughtfully designed components with consistent spacing, typography, and details.",
  },
  {
    number: "02",
    title: "Own your code",
    description:
      "Copy components directly into your project. Customize everything without limitations.",
  },
  {
    number: "03",
    title: "Built for developers",
    description:
      "Simple APIs, accessible patterns, and a workflow that keeps you focused.",
  },
];

function Icon({
  name,
  size = 18,
}: {
  name: string;
  size?: number;
}) {
  const paths: Record<string, React.ReactNode> = {
    arrow: <><path d="M7 17 17 7" /><path d="M7 7h10v10" /></>,
    github: <><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" /></>,
    copy: <><rect x="8" y="8" width="13" height="13" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
    sparkles: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" /><path d="m19 14 1.2 2.8L23 18l-2.8 1.2L19 22l-1.2-2.8L15 18l2.8-1.2L19 14Z" /></>,
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

export default function Home() {
  const [copied, setCopied] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  async function copyCommand() {
    await navigator.clipboard.writeText(
      "npx fakroun-ui@latest init"
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <main>
      <div className="announcement">
        <span className="announcement-dot" />
        Introducing Fakroun UI — A new way to build interfaces
        <a href="#components">
          Explore components <Icon name="arrow" size={13} />
        </a>
      </div>

      <header className="navbar">
        <a href="#" className="brand">
          <span className="brand-mark">f</span>
          <span>fakroun<span className="brand-accent">.</span>ui</span>
        </a>

        <nav className={mobileMenu ? "nav-links open" : "nav-links"}>
          <a href="#components" onClick={() => setMobileMenu(false)}>Components</a>
          <a href="#features" onClick={() => setMobileMenu(false)}>Features</a>
          <a href="#installation" onClick={() => setMobileMenu(false)}>Installation</a>
          <a href="#about" onClick={() => setMobileMenu(false)}>About</a>
        </nav>

        <div className="nav-right">
          <a
            className="github-link"
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
          >
            <Icon name="github" size={19} />
          </a>
          <a className="nav-cta" href="#components">
            Get started <Icon name="arrow" size={14} />
          </a>
        </div>

        <button
          className="mobile-menu"
          onClick={() => setMobileMenu(!mobileMenu)}
          aria-label="Toggle menu"
        >
          <Icon name="menu" size={21} />
        </button>
      </header>

      <section className="hero">
        <div className="hero-glow" />

        <div className="hero-content">
          <div className="hero-label">
            <Icon name="sparkles" size={14} />
            YOUR NEXT FAVORITE UI LIBRARY
          </div>

          <h1>
            Build beautiful
            <br />
            interfaces<span className="gradient-text">.</span>
            <br />
            <span className="muted-heading">Without starting</span>
            <br />
            <span className="muted-heading">from scratch.</span>
          </h1>

          <p className="hero-description">
            Beautifully designed components that you can copy,
            customize, and own. Everything you need to build
            your next great project.
          </p>

          <div className="hero-actions">
            <a href="#components" className="primary-button">
              Explore components <Icon name="arrow" size={16} />
            </a>
            <a href="#installation" className="secondary-button">
              Get started
            </a>
          </div>

          <div className="hero-note">
            <span className="note-dot" />
            Open source mindset. Developer first.
          </div>
        </div>

        <div className="hero-preview">
          <div className="preview-window">
            <div className="window-top">
              <div className="window-dots">
                <i /><i /><i />
              </div>
              <span>fakroun-ui / preview</span>
              <span className="window-live">LIVE PREVIEW</span>
            </div>

            <div className="preview-body">
              <div className="preview-heading">
                <span className="preview-small">COMPONENT / 001</span>
                <span className="preview-tag">BUTTON</span>
              </div>

              <h3>Buttons that feel right.</h3>
              <p>Simple, accessible, and ready to use.</p>

              <div className="preview-buttons">
                <button className="demo-primary">Get started <Icon name="arrow" size={14} /></button>
                <button className="demo-secondary">Secondary</button>
                <button className="demo-icon"><Icon name="sparkles" size={17} /></button>
              </div>

              <div className="preview-divider" />

              <span className="preview-small">COMPONENT / 002</span>
              <div className="demo-input-wrap">
                <label>Email address</label>
                <div className="demo-input">hello@example.com</div>
              </div>

              <div className="preview-divider" />

              <div className="demo-card">
                <div className="demo-card-icon"><Icon name="sparkles" size={19} /></div>
                <div>
                  <strong>Everything starts here.</strong>
                  <p>One component at a time.</p>
                </div>
                <span className="demo-badge">NEW</span>
              </div>
            </div>

            <div className="window-footer">
              <span>Made with intention.</span>
              <span>01 — 06</span>
            </div>
          </div>
          <div className="floating-label">
            <span className="floating-check"><Icon name="check" size={13} /></span>
            Designed for developers
          </div>
        </div>
      </section>

      <section className="trust-line">
        <span>LESS TIME STYLING.</span>
        <span className="trust-divider" />
        <span>MORE TIME CREATING.</span>
        <span className="trust-divider" />
        <span>YOUR CODE. YOUR RULES.</span>
      </section>

      <section className="components-section section" id="components">
        <div className="section-heading">
          <div>
            <span className="eyebrow">THE COMPONENTS</span>
            <h2>Everything starts<br />with a component.</h2>
          </div>
          <p>
            A growing collection of reusable building blocks.
            Designed to work together, and easy to make your own.
          </p>
        </div>

        <div className="component-grid">
          {components.map((component, index) => (
            <div className="component-card" key={component.name}>
              <div className="component-card-top">
                <span>0{index + 1} / {component.type}</span>
                <Icon name="arrow" size={15} />
              </div>

              <div className="component-demo">
                {component.style === "button" && (
                  <div className="button-demo">
                    <button className="demo-primary">Continue <Icon name="arrow" size={13} /></button>
                    <button className="demo-secondary">Cancel</button>
                  </div>
                )}
                {component.style === "input" && (
                  <div className="input-demo">
                    <label>Email</label>
                    <div className="demo-input">you@example.com</div>
                  </div>
                )}
                {component.style === "card" && (
                  <div className="mini-card">
                    <div className="mini-card-icon"><Icon name="sparkles" /></div>
                    <strong>Simple card</strong>
                    <span>Beautifully composed.</span>
                  </div>
                )}
                {component.style === "badge" && (
                  <div className="badge-demo">
                    <span className="status-badge">● Active</span>
                    <span className="outline-badge">Default</span>
                  </div>
                )}
                {component.style === "avatar" && (
                  <div className="avatar-demo">
                    <span>FC</span><span>UI</span><span>DS</span><span>+4</span>
                  </div>
                )}
                {component.style === "switch" && (
                  <div className="switch-demo">
                    <span>Enable notifications</span>
                    <span className="fake-switch"><i /></span>
                  </div>
                )}
              </div>

              <div className="component-card-bottom">
                <strong>{component.name}</strong>
                <span>View component <Icon name="arrow" size={13} /></span>
              </div>
            </div>
          ))}
        </div>
        <div className="components-more">
          <span>And this is just the beginning.</span>
          <a href="#installation">Start building <Icon name="arrow" size={14} /></a>
        </div>
      </section>

      <section className="features-section section" id="features">
        <div className="section-heading">
          <div>
            <span className="eyebrow">WHY FAKROUN UI</span>
            <h2>Less friction.<br />More creation.</h2>
          </div>
          <p>
            We believe great tools should get out of your way.
            Build freely, customize deeply, and ship confidently.
          </p>
        </div>

        <div className="features-grid">
          {features.map((feature) => (
            <article className="feature-card" key={feature.number}>
              <span className="feature-number">{feature.number}</span>
              <div className="feature-line" />
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="installation-section section" id="installation">
        <div className="install-glow" />
        <span className="eyebrow">GET STARTED</span>
        <h2>Your next project<br />starts right here.</h2>
        <p>
          Get ready to build something great. Explore the library
          and make every component yours.
        </p>

        <div className="install-command">
          <span className="terminal-dollar">$</span>
          <code>npx fakroun-ui@latest init</code>
          <button onClick={copyCommand} aria-label="Copy command">
            {copied ? <Icon name="check" /> : <Icon name="copy" />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
        <span className="install-note">
          <span className="note-dot" /> The CLI is coming soon. This is a preview command.
        </span>
      </section>

      <footer className="footer" id="about">
        <div className="footer-main">
          <div>
            <a href="#" className="brand footer-brand">
              <span className="brand-mark">f</span>
              <span>fakroun<span className="brand-accent">.</span>ui</span>
            </a>
            <p>Build better interfaces.<br />One component at a time.</p>
          </div>
          <div className="footer-links">
            <div>
              <strong>Explore</strong>
              <a href="#components">Components</a>
              <a href="#features">Features</a>
              <a href="#installation">Get started</a>
            </div>
            <div>
              <strong>Community</strong>
              <a href="https://github.com" target="_blank" rel="noreferrer">GitHub</a>
              <a href="#about">About</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 Fakroun UI. Built with intention.</span>
          <span>DESIGNED FOR DEVELOPERS <span className="footer-heart">✳</span></span>
        </div>
      </footer>
    </main>
  );
}
