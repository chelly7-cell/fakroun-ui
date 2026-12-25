"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  componentCatalog,
  featuredComponentSlugs,
} from "@/lib/component-catalog";

const featuredComponents = featuredComponentSlugs
  .map((slug) => componentCatalog.find((component) => component.slug === slug))
  .filter((component) => component !== undefined);

const features = [
  {
    number: "01",
    title: "Beautiful by default.",
    description:
      "Carefully crafted components with thoughtful spacing, refined typography, and consistent design.",
    icon: "✳",
  },
  {
    number: "02",
    title: "Your code. Your rules.",
    description:
      "Own every component. Copy it, customize it, and make it fit your project's identity.",
    icon: "⌘",
  },
  {
    number: "03",
    title: "Developer experience first.",
    description:
      "Typed APIs, practical examples, and source you can adapt to your project.",
    icon: "↗",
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
    right: <path d="M5 12h14m-7-7 7 7-7 7" />,
    github: <><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" /></>,
    copy: <><rect x="8" y="8" width="13" height="13" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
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

function Brand() {
  return (
    <Link href="/" className="brand">
      <span className="brand-mark">f</span>
      <span>
        fakroun<span className="brand-accent">.</span>ui
      </span>
    </Link>
  );
}

export default function Home() {
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [activeTab, setActiveTab] = useState("Preview");

  useEffect(() => {
    if (!mobileMenu) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileMenu(false);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenu]);

  async function copyCommand() {
    try {
      await navigator.clipboard.writeText(
        "npx fakroun-ui init --yes"
      );
      setCopied(true);
      setCopyFailed(false);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyFailed(true);
      window.setTimeout(() => setCopyFailed(false), 3000);
    }
  }

  function handlePreviewTabKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>
  ) {
    const nextTab =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? "Code"
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? "Preview"
          : event.key === "Home"
            ? "Preview"
            : event.key === "End"
              ? "Code"
              : null;

    if (!nextTab) return;
    event.preventDefault();
    setActiveTab(nextTab);
    document.getElementById(`hero-tab-${nextTab.toLowerCase()}`)?.focus();
  }

  const closeMenu = () => setMobileMenu(false);

  return (
    <main className="home-page">

      {/* Announcement */}

      <div className="announcement">
        <div className="announcement-content">
          <span className="announcement-dot" />
          <span>Introducing Fakroun UI</span>
          <span className="announcement-separator">—</span>
          <span>A component library built for developers.</span>
          <a href="#components">
            Explore library <Icon name="right" size={13} />
          </a>
        </div>
      </div>

      {/* Navigation */}

      <header className="navbar">
        <Brand />

        <nav
          id="home-navigation"
          className={mobileMenu ? "nav-links open" : "nav-links"}
          aria-label="Main navigation"
        >
          <a href="#components" onClick={closeMenu}>Components</a>
          <a href="#features" onClick={closeMenu}>Features</a>
          <Link href="/installation" onClick={closeMenu}>Installation</Link>
          <a href="#about" onClick={closeMenu}>About</a>
        </nav>

        <div className="nav-right">
          <a
            href="https://github.com/chelly7-cell/fakroun-ui"
            target="_blank"
            rel="noreferrer"
            className="github-link"
            aria-label="Fakroun UI on GitHub (opens in a new tab)"
          >
            <Icon name="github" size={19} />
          </a>

          <a href="#installation" className="nav-cta">
            Get started <Icon name="arrow" size={14} />
          </a>
        </div>

        <button
          type="button"
          className="mobile-menu"
          onClick={() => setMobileMenu((open) => !open)}
          aria-label={mobileMenu ? "Close navigation" : "Open navigation"}
          aria-controls="home-navigation"
          aria-expanded={mobileMenu}
        >
          <Icon name={mobileMenu ? "close" : "menu"} size={21} />
        </button>
      </header>

      {/* Hero */}

      <section className="hero">
        <div className="hero-glow" />

        <div className="hero-content">
          <div className="hero-label">
            <span className="hero-label-icon">
              <Icon name="sparkles" size={14} />
            </span>
            A NEW GENERATION OF UI COMPONENTS
          </div>

          <h1>
            Build better
            <br />
            interfaces<span className="gradient-text">.</span>
            <br />
            <span className="muted-heading">Without the</span>
            <br />
            <span className="muted-heading">busywork.</span>
          </h1>

          <p className="hero-description">
            A growing collection of beautifully designed components.
            Built for developers who care about great interfaces,
            clean code, and complete creative freedom.
          </p>

          <div className="hero-actions">
            <a href="#components" className="primary-button">
              Explore components <Icon name="arrow" size={16} />
            </a>

            <a href="#installation" className="secondary-button">
              Get started <Icon name="right" size={15} />
            </a>
          </div>

          <div className="hero-note">
            <span className="note-dot" />
            <span>Open source mindset.</span>
            <span className="hero-note-separator">·</span>
            <span>Developer first.</span>
          </div>
        </div>

        {/* Decorative component preview */}

        <div className="hero-preview">
          <div className="preview-window">

            <div className="window-top">
              <div className="window-dots">
                <i /><i /><i />
              </div>

              <span className="window-path">
                fakroun-ui / components
              </span>

              <span className="window-live">COMPONENT PREVIEW</span>
            </div>

            <div className="preview-tabs" role="tablist" aria-label="Component example">
              {["Preview", "Code"].map((tab) => (
                <button
                  key={tab}
                  className={activeTab === tab ? "active" : ""}
                  type="button"
                  id={`hero-tab-${tab.toLowerCase()}`}
                  role="tab"
                  aria-selected={activeTab === tab}
                  tabIndex={activeTab === tab ? 0 : -1}
                  aria-controls="hero-preview-panel"
                  onClick={() => setActiveTab(tab)}
                  onKeyDown={handlePreviewTabKeyDown}
                >
                  {tab}
                </button>
              ))}
            </div>

            {activeTab === "Preview" ? (
              <div
                className="preview-body"
                id="hero-preview-panel"
                role="tabpanel"
                aria-labelledby={`hero-tab-${activeTab.toLowerCase()}`}
              >

                <div className="preview-heading">
                  <span className="preview-small">COMPONENT / 001</span>
                  <span className="preview-tag">BUTTON</span>
                </div>

                <h3>Buttons that feel right.</h3>
                <p>Explore the documented component API.</p>

                <div className="preview-buttons" aria-hidden="true">
                  <span className="demo-primary">
                    Continue <Icon name="arrow" size={13} />
                  </span>
                  <span className="demo-secondary">Secondary</span>
                  <span className="demo-icon">
                    <Icon name="sparkles" size={16} />
                  </span>
                </div>

                <div className="preview-divider" />

                <span className="preview-small">COMPONENT / 002</span>

                <div className="demo-input-wrap">
                  <label>Email address</label>
                  <div className="demo-input">
                    hello@example.com
                  </div>
                </div>

                <div className="preview-divider" />

                <div className="demo-card">
                  <div className="demo-card-icon">
                    <Icon name="sparkles" size={18} />
                  </div>

                  <div>
                    <strong>Everything starts here.</strong>
                    <p>One component at a time.</p>
                  </div>

                  <span className="demo-badge">NEW</span>
                </div>
              </div>
            ) : (
              <div
                className="preview-code"
                id="hero-preview-panel"
                role="tabpanel"
                aria-labelledby={`hero-tab-${activeTab.toLowerCase()}`}
              >
                <span className="code-muted">{"// Your next component"}</span>
                <p><span className="code-purple">import</span> {"{ Button }"} <span className="code-purple">from</span> <span className="code-green">&quot;@/components/ui/button&quot;</span>;</p>
                <br />
                <p><span className="code-purple">export default function</span> <span className="code-blue">Example</span>() {"{"}</p>
                <p className="code-indent"><span className="code-purple">return</span> (</p>
                <p className="code-indent"><span className="code-blue">{"<Button>"}</span></p>
                <p className="code-indent code-indent-2">Get started</p>
                <p className="code-indent"><span className="code-blue">{"</Button>"}</span></p>
                <p className="code-indent">);</p>
                <p>{"}"}</p>
              </div>
            )}

            <div className="window-footer">
              <span>Made with intention.</span>
              <span>FAKROUN UI / 2026</span>
            </div>
          </div>

          <div className="floating-label">
            <span className="floating-check">
              <Icon name="check" size={13} />
            </span>
            Designed for developers
          </div>
        </div>
      </section>

      {/* Brand statement */}

      <section className="trust-line">
        <span>LESS TIME STYLING.</span>
        <span className="trust-divider" />
        <span>MORE TIME CREATING.</span>
        <span className="trust-divider" />
        <span>YOUR CODE. YOUR RULES.</span>
      </section>

      {/* Components */}

      <section
        className="components-section section"
        id="components"
        aria-labelledby="home-components-heading"
      >

        <div className="section-heading">
          <div>
            <span className="eyebrow">THE COMPONENT LIBRARY / 001</span>
            <h2 id="home-components-heading">
              Everything starts
              <br />
              with a component<span className="gradient-text">.</span>
            </h2>
          </div>

          <div className="section-heading-right">
            <p>
              Browse live examples and read the API documentation for
              components available in the source today.
            </p>

            <Link href="/components" className="text-link">
              Browse all components <Icon name="arrow" size={14} />
            </Link>
          </div>
        </div>

        <div className="component-grid">
          {featuredComponents.map((component, index) => (
            <Link
              href={`/components/${component.slug}`}
              className="component-card"
              key={component.slug}
            >
              <div className="component-card-top">
                <span>{String(index + 1).padStart(2, "0")} / {component.category}</span>
                <Icon name="arrow" size={15} />
              </div>

              <div className="component-demo" aria-hidden="true">

                {component.name === "Button" && (
                  <div className="button-demo">
                    <span className="demo-primary">
                      Continue <Icon name="arrow" size={13} />
                    </span>
                    <span className="demo-secondary">Cancel</span>
                  </div>
                )}

                {component.name === "Input" && (
                  <div className="input-demo">
                    <label>Email address</label>
                    <div className="demo-input">you@example.com</div>
                  </div>
                )}

                {component.name === "Checkbox" && (
                  <div className="form-demo">
                    <span className="fake-checkbox checked"><Icon name="check" size={12} /></span>
                    <span>Accept terms</span>
                    <span className="fake-checkbox" />
                  </div>
                )}

                {component.name === "Switch" && (
                  <div className="switch-demo">
                    <span>Notifications</span>
                    <span className="fake-switch"><i /></span>
                  </div>
                )}

                {component.name === "Card" && (
                  <div className="mini-card">
                    <div className="mini-card-icon"><Icon name="sparkles" /></div>
                    <strong>Simple card</strong>
                    <span>Beautifully composed.</span>
                  </div>
                )}

                {component.name === "Accordion" && (
                  <div className="mini-card">
                    <strong>Account settings</strong>
                    <span>Expandable content sections.</span>
                  </div>
                )}

                {component.name === "Dialog" && (
                  <div className="mini-dialog">
                    <strong>Confirm changes</strong>
                    <span>Review before continuing.</span>
                    <div><i /> <i /></div>
                  </div>
                )}

              </div>

              <div className="component-card-bottom">
                <strong>{component.name}</strong>
                <span>
                  View component <Icon name="arrow" size={13} />
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="components-more">
          <span>{componentCatalog.length} documented components available.</span>
          <Link href="/components">
            Explore the library <Icon name="arrow" size={14} />
          </Link>
        </div>
      </section>

      {/* Features */}

      <section className="features-section section" id="features">

        <div className="section-heading">
          <div>
            <span className="eyebrow">WHY FAKROUN UI / 002</span>
            <h2>
              Less friction.
              <br />
              More creation<span className="gradient-text">.</span>
            </h2>
          </div>

          <p>
            Great tools should stay out of your way.
            Focus on building meaningful products,
            while we take care of the building blocks.
          </p>
        </div>

        <div className="features-grid">
          {features.map((feature) => (
            <article className="feature-card" key={feature.number}>
              <div className="feature-top">
                <span className="feature-number">{feature.number}</span>
                <span className="feature-icon">{feature.icon}</span>
              </div>

              <div className="feature-line" />

              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Installation */}

      <section className="installation-section section" id="installation">
        <div className="install-glow" />

        <div className="install-content">
          <div className="hero-label">
            <Icon name="sparkles" size={14} />
            START BUILDING TODAY
          </div>

          <h2>
            Your next project
            <br />
            starts right here<span className="gradient-text">.</span>
          </h2>

          <p>
            The CLI package is private. Build and install its local tarball
            before running the initialization command.
          </p>

          <div className="install-command">
            <span className="terminal-dollar">$</span>
            <code>npx fakroun-ui init --yes</code>

            <button
              type="button"
              onClick={copyCommand}
              aria-label="Copy CLI initialization command"
            >
              {copied ? <Icon name="check" /> : <Icon name="copy" />}
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
          <span className="install-copy-status" role="status" aria-live="polite">
            {copyFailed ? "Clipboard access failed. Copy the command manually." : ""}
          </span>

          <span className="install-note">
            <span className="note-dot" />
            npm distribution is not enabled. The installation guide explains the local tarball workflow.
          </span>
          <Link href="/installation" className="install-guide-link">
            View installation steps <Icon name="arrow" size={14} />
          </Link>
        </div>
      </section>

      {/* Footer */}

      <footer className="footer" id="about">

        <div className="footer-main">

          <div className="footer-brand-section">
            <Brand />

            <p>
              Build better interfaces.
              <br />
              One component at a time.
            </p>

            <a
              href="https://github.com/chelly7-cell/fakroun-ui"
              target="_blank"
              rel="noreferrer"
              className="footer-social"
            >
              <Icon name="github" size={17} />
              Follow on GitHub <Icon name="arrow" size={13} />
            </a>
          </div>

          <div className="footer-links">

            <div>
              <strong>Explore</strong>
              <Link href="/components">Components</Link>
              <a href="#features">Features</a>
              <a href="#installation">Installation</a>
            </div>

            <div>
              <strong>Components</strong>
              <Link href="/components/button">Button</Link>
              <Link href="/components/input">Input</Link>
              <Link href="/components/dialog">Dialog</Link>
            </div>

            <div>
              <strong>Community</strong>
              <a
                href="https://github.com/chelly7-cell/fakroun-ui"
                target="_blank"
                rel="noreferrer"
              >
                GitHub
              </a>
              <Link href="#about">About Fakroun UI</Link>
            </div>

          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 Fakroun UI. All rights reserved.</span>

          <span>
            DESIGNED FOR DEVELOPERS
            <span className="footer-heart"> ✳</span>
          </span>
        </div>

      </footer>
    </main>
  );
}