"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  componentCatalog,
  componentCategories,
} from "@/lib/component-catalog";

function Icon({
  name,
  size = 18,
}: {
  name: "search" | "grid" | "arrow" | "github" | "book" | "command" | "menu" | "close" | "check" | "filter" | "layers";
  size?: number;
}) {
  const paths: Record<typeof name, React.ReactNode> = {
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
    arrow: <><path d="M7 17 17 7" /><path d="M7 7h10v10" /></>,
    github: <><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" /></>,
    book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" /></>,
    command: <><path d="M9 7V5a2 2 0 1 0-2 2h10a2 2 0 1 0-2-2v14a2 2 0 1 0 2-2H7a2 2 0 1 0 2 2V7Z" /></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    filter: <><path d="M4 7h16M7 12h10m-7 5h4" /><circle cx="8" cy="7" r="2" fill="currentColor" /><circle cx="15" cy="12" r="2" fill="currentColor" /></>,
    layers: <><path d="m12 2 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5" /><path d="m3 17 9 5 9-5" /></>,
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

function Preview({ type }: { type: string }) {
  switch (type) {
    case "button":
      return (
        <div className="registry-button-preview">
          <span className="rp-primary">Continue <Icon name="arrow" size={13} /></span>
          <span className="rp-secondary">Secondary</span>
          <span className="rp-outline">Outline</span>
        </div>
      );
    case "input":
      return <div className="rp-input-wrap"><label>Email address</label><div className="rp-input">hello@example.com</div></div>;
    case "textarea":
      return <div className="rp-input-wrap"><label>Message</label><div className="rp-textarea">Write your message...</div></div>;
    case "checkbox":
      return <div className="rp-checkbox"><span className="rp-checked"><Icon name="check" size={12} /></span><span>Accept terms and conditions</span></div>;
    case "switch":
      return <div className="rp-switch-row"><span>Enable notifications</span><span className="rp-switch"><i /></span></div>;
    case "select":
      return <div className="rp-input-wrap"><label>Plan</label><div className="rp-input">Choose a plan <span aria-hidden="true">⌄</span></div></div>;
    case "radio-group":
      return <div className="rp-checkbox"><span className="rp-checked"><i /></span><span>Monthly billing</span></div>;
    case "card":
      return <div className="rp-card"><div className="rp-card-icon"><Icon name="layers" size={17} /></div><strong>Project overview</strong><span>Details and recent activity.</span></div>;
    case "separator":
      return <div className="rp-separator"><span>Profile</span><i /><span>Settings</span></div>;
    case "aspect-ratio":
      return <div className="rp-aspect"><Icon name="grid" size={26} /><span>16 : 9</span></div>;
    case "tabs":
      return <div className="rp-tabs"><span className="active">Overview</span><span>Analytics</span><span>Settings</span></div>;
    case "accordion":
      return <div className="rp-accordion"><strong>Account settings</strong><span aria-hidden="true">+</span></div>;
    case "breadcrumb":
      return <div className="rp-breadcrumb">Home <b>/</b> Components <b>/</b> Button</div>;
    case "pagination":
      return <div className="rp-pagination"><span>‹</span><b>1</b><span>2</span><span>3</span><span>›</span></div>;
    case "dropdown-menu":
      return <div className="rp-dropdown"><span>Actions <span aria-hidden="true">⌄</span></span><small>Edit profile</small><small>Duplicate</small></div>;
    case "alert":
      return <div className="rp-alert"><span><Icon name="check" size={14} /></span><div><strong>Changes saved</strong><small>Your updates are ready.</small></div></div>;
    case "toast":
      return <div className="rp-toast"><span className="rp-toast-check"><Icon name="check" size={13} /></span><div><strong>Saved</strong><small>Your changes were saved.</small></div></div>;
    case "progress":
      return <div className="rp-progress"><div><span>Upload progress</span><strong>72%</strong></div><i><b /></i></div>;
    case "dialog":
      return <div className="rp-dialog"><strong>Confirm changes</strong><span>Review before continuing.</span><div><i /><i /></div></div>;
    case "tooltip":
      return <div className="tooltip-demo"><span>More information</span><div>Helpful context</div></div>;
    default:
      return null;
  }
}

export default function ComponentsPage() {
  const [activeCategory, setActiveCategory] = useState("All Components");
  const [search, setSearch] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileOpen(false);
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  const filteredComponents = useMemo(() => {
    const query = search.trim().toLowerCase();
    return componentCatalog.filter((component) => {
      const matchesCategory =
        activeCategory === "All Components" ||
        component.category === activeCategory;
      const matchesSearch =
        query.length === 0 ||
        `${component.name} ${component.description} ${component.category}`
          .toLowerCase()
          .includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, search]);

  const categories = componentCategories.map((name) => ({
    name,
    count:
      name === "All Components"
        ? componentCatalog.length
        : componentCatalog.filter((component) => component.category === name)
            .length,
  }));

  function chooseCategory(category: string) {
    setActiveCategory(category);
    setMobileOpen(false);
  }

  return (
    <main className="registry-page">
      <header className="registry-header">
        <Link href="/" className="registry-brand">
          <span className="registry-logo">f</span>
          <span>fakroun<span className="registry-accent">.</span>ui</span>
        </Link>

        <nav className="registry-top-links" aria-label="Main navigation">
          <Link href="/components" className="top-active" aria-current="page">Components</Link>
          <Link href="/docs">Documentation</Link>
          <Link href="/#features">About</Link>
        </nav>

        <div className="registry-header-right">
          <a
            href="https://github.com/chelly7-cell/fakroun-ui"
            target="_blank"
            rel="noreferrer"
            className="registry-github"
            aria-label="Fakroun UI on GitHub (opens in a new tab)"
          >
            <Icon name="github" size={19} />
          </a>
          <span className="registry-version">v0.1.0</span>
        </div>

        <button
          className="registry-mobile-toggle"
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label={mobileOpen ? "Close component categories" : "Open component categories"}
          aria-controls="registry-sidebar"
          aria-expanded={mobileOpen}
        >
          <Icon name={mobileOpen ? "close" : "menu"} size={20} />
        </button>
      </header>

      {mobileOpen && (
        <button
          className="registry-sidebar-backdrop"
          type="button"
          aria-label="Close component categories"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div className="registry-layout">
        <aside
          className={`registry-sidebar${mobileOpen ? " mobile-open" : ""}`}
          id="registry-sidebar"
          aria-label="Component categories"
        >
          <div className="sidebar-label">GETTING STARTED</div>
          <Link href="/docs" className="sidebar-link" onClick={() => setMobileOpen(false)}>
            <Icon name="book" size={16} />
            Introduction
          </Link>
          <Link href="/installation" className="sidebar-link" onClick={() => setMobileOpen(false)}>
            <Icon name="command" size={16} />
            Installation
          </Link>
          <div className="sidebar-divider" />
          <div className="sidebar-label">COMPONENTS</div>
          {categories.map((category) => (
            <button
              key={category.name}
              type="button"
              onClick={() => chooseCategory(category.name)}
              className={`sidebar-link ${activeCategory === category.name ? "sidebar-active" : ""}`}
              aria-pressed={activeCategory === category.name}
            >
              <span>{category.name}</span>
              <span className="sidebar-count">{category.count}</span>
            </button>
          ))}
          <div className="sidebar-bottom">
            <div className="sidebar-bottom-icon"><Icon name="layers" size={18} /></div>
            <strong>Start with the source.</strong>
            <p>Inspect each component, its examples, and its documented API.</p>
            <Link href="/docs">
              Read the documentation <Icon name="arrow" size={13} />
            </Link>
          </div>
        </aside>

        <section className="registry-main" aria-labelledby="registry-title">
          <nav className="registry-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link><b aria-hidden="true">/</b><span aria-current="page">Components</span>
          </nav>

          <div className="registry-intro">
            <div>
              <div className="registry-eyebrow"><span /> THE COMPONENT LIBRARY</div>
              <h1 id="registry-title">Components<span>.</span></h1>
              <p>
                Explore the source, try component examples, and review the
                available APIs before bringing a component into your project.
              </p>
            </div>
            <div className="registry-intro-count">
              <strong>{componentCatalog.length.toString().padStart(2, "0")}</strong>
              <span>DOCUMENTED</span>
            </div>
          </div>

          <div className="registry-toolbar">
            <div className="registry-search">
              <Icon name="search" size={17} />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search components..."
                aria-label="Search components by name, category, or description"
              />
            </div>
            <button
              className="registry-filter"
              type="button"
              onClick={() => chooseCategory("All Components")}
              disabled={activeCategory === "All Components"}
            >
              <Icon name="filter" size={15} />
              Clear category
            </button>
          </div>

          <div className="registry-results-heading" aria-live="polite">
            <div>
              <h2>{activeCategory}</h2>
              <span>
                {filteredComponents.length}{" "}
                {filteredComponents.length === 1 ? "component" : "components"}
              </span>
            </div>
            <span className="registry-sort">A — Z</span>
          </div>

          {filteredComponents.length > 0 ? (
            <div className="registry-grid">
              {filteredComponents.map((component) => (
                <article className="registry-card" key={component.slug}>
                  <div className="registry-card-preview" aria-hidden="true">
                    <Preview type={component.slug} />
                    <span className="registry-status status-available">
                      <Icon name="check" size={11} />
                      Documented
                    </span>
                  </div>
                  <div className="registry-card-content">
                    <div>
                      <h3>{component.name}</h3>
                      <span>{component.category}</span>
                    </div>
                    <p>{component.description}</p>
                    <Link
                      href={`/components/${component.slug}`}
                      className="registry-card-link"
                    >
                      View documentation <Icon name="arrow" size={14} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="registry-empty" role="status">
              <div><Icon name="search" size={23} /></div>
              <h3>No components found</h3>
              <p>Try another search or clear the current filters.</p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  chooseCategory("All Components");
                }}
              >
                Clear filters
              </button>
            </div>
          )}

          <div className="registry-footer-note">
            <span className="registry-footer-star" aria-hidden="true">✳</span>
            <span>Each listed component has a dedicated documentation page.</span>
          </div>
        </section>
      </div>
    </main>
  );
}
