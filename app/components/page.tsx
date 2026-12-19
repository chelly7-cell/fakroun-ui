
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

type ComponentItem = {
  name: string;
  description: string;
  category: string;
  status: string;
  preview: string;
};

const categories = [
  { name: "All Components", count: 18 },
  { name: "Actions", count: 2 },
  { name: "Forms", count: 4 },
  { name: "Layout", count: 3 },
  { name: "Navigation", count: 3 },
  { name: "Feedback", count: 3 },
  { name: "Data Display", count: 3 },
];

const components: ComponentItem[] = [
  { name: "Button", description: "Interactive buttons for actions and navigation.", category: "Actions", status: "Available", preview: "button" },
  { name: "Button Group", description: "Group related actions into a single control.", category: "Actions", status: "Coming soon", preview: "button-group" },
  { name: "Input", description: "Collect text and other information from users.", category: "Forms", status: "Coming soon", preview: "input" },
  { name: "Textarea", description: "A multi-line text input for longer content.", category: "Forms", status: "Coming soon", preview: "textarea" },
  { name: "Checkbox", description: "Allow users to select one or multiple options.", category: "Forms", status: "Coming soon", preview: "checkbox" },
  { name: "Switch", description: "Toggle a setting between two states.", category: "Forms", status: "Coming soon", preview: "switch" },
  { name: "Card", description: "Display content inside a flexible container.", category: "Layout", status: "Coming soon", preview: "card" },
  { name: "Separator", description: "Visually divide content into clear sections.", category: "Layout", status: "Coming soon", preview: "separator" },
  { name: "Aspect Ratio", description: "Maintain consistent proportions for content.", category: "Layout", status: "Coming soon", preview: "aspect" },
  { name: "Tabs", description: "Organize content into multiple selectable views.", category: "Navigation", status: "Coming soon", preview: "tabs" },
  { name: "Breadcrumb", description: "Show users their current location in a hierarchy.", category: "Navigation", status: "Coming soon", preview: "breadcrumb" },
  { name: "Sidebar", description: "A navigational panel for your application.", category: "Navigation", status: "Coming soon", preview: "sidebar" },
  { name: "Alert", description: "Communicate important information to users.", category: "Feedback", status: "Coming soon", preview: "alert" },
  { name: "Toast", description: "Display temporary messages and notifications.", category: "Feedback", status: "Coming soon", preview: "toast" },
  { name: "Progress", description: "Visualize the progress of an ongoing task.", category: "Feedback", status: "Coming soon", preview: "progress" },
  { name: "Badge", description: "Highlight status, categories and metadata.", category: "Data Display", status: "Coming soon", preview: "badge" },
  { name: "Avatar", description: "Represent users with profile images or initials.", category: "Data Display", status: "Coming soon", preview: "avatar" },
  { name: "Table", description: "Display structured information in rows and columns.", category: "Data Display", status: "Coming soon", preview: "table" },
];

function Icon({
  name,
  size = 18,
}: {
  name: string;
  size?: number;
}) {
  const icons: Record<string, React.ReactNode> = {
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
    arrow: <><path d="M7 17 17 7" /><path d="M7 7h10v10" /></>,
    github: <><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" /></>,
    book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" /></>,
    layers: <><path d="m12 2 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5" /><path d="m3 17 9 5 9-5" /></>,
    command: <><path d="M9 7V5a2 2 0 1 0-2 2h10a2 2 0 1 0-2-2v14a2 2 0 1 0 2-2H7a2 2 0 1 0 2 2V7Z" /></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    filter: <><path d="M4 7h16M7 12h10m-7 5h4" /><circle cx="8" cy="7" r="2" fill="currentColor" /><circle cx="15" cy="12" r="2" fill="currentColor" /></>,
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
      {icons[name]}
    </svg>
  );
}

function Preview({ type }: { type: string }) {
  switch (type) {
    case "button":
      return (
        <div className="registry-button-preview">
          <button className="rp-primary">Continue <Icon name="arrow" size={13} /></button>
          <button className="rp-secondary">Secondary</button>
          <button className="rp-outline">Outline</button>
        </div>
      );

    case "button-group":
      return (
        <div className="rp-group">
          <button>Left</button><button>Center</button><button>Right</button>
        </div>
      );

    case "input":
      return (
        <div className="rp-input-wrap">
          <label>Email address</label>
          <div className="rp-input">hello@example.com</div>
        </div>
      );

    case "textarea":
      return (
        <div className="rp-input-wrap">
          <label>Message</label>
          <div className="rp-textarea">Write your message...</div>
        </div>
      );

    case "checkbox":
      return (
        <div className="rp-checkbox">
          <span className="rp-checked"><Icon name="check" size={12} /></span>
          <span>Accept terms and conditions</span>
        </div>
      );

    case "switch":
      return (
        <div className="rp-switch-row">
          <span>Enable notifications</span>
          <span className="rp-switch"><i /></span>
        </div>
      );

    case "card":
      return (
        <div className="rp-card">
          <div className="rp-card-icon"><Icon name="layers" size={17} /></div>
          <strong>Beautiful interfaces.</strong>
          <span>Build something amazing.</span>
        </div>
      );

    case "separator":
      return (
        <div className="rp-separator">
          <span>Profile</span><i /><span>Settings</span>
        </div>
      );

    case "aspect":
      return (
        <div className="rp-aspect">
          <Icon name="grid" size={26} />
          <span>16 : 9</span>
        </div>
      );

    case "tabs":
      return (
        <div className="rp-tabs">
          <span className="active">Overview</span><span>Analytics</span><span>Settings</span>
        </div>
      );

    case "breadcrumb":
      return <div className="rp-breadcrumb">Home <b>/</b> Components <b>/</b> Button</div>;

    case "sidebar":
      return (
        <div className="rp-sidebar">
          <span className="active"><Icon name="grid" size={13} /> Dashboard</span>
          <span><Icon name="layers" size={13} /> Components</span>
          <span><Icon name="book" size={13} /> Documentation</span>
        </div>
      );

    case "alert":
      return (
        <div className="rp-alert">
          <span><Icon name="check" size={14} /></span>
          <div><strong>Success!</strong><small>Your changes have been saved.</small></div>
        </div>
      );

    case "toast":
      return (
        <div className="rp-toast">
          <span className="rp-toast-check"><Icon name="check" size={13} /></span>
          <div><strong>Changes saved</strong><small>Everything is up to date.</small></div>
        </div>
      );

    case "progress":
      return (
        <div className="rp-progress">
          <div><span>Progress</span><strong>72%</strong></div>
          <i><b /></i>
        </div>
      );

    case "badge":
      return (
        <div className="rp-badges">
          <span>Active</span><span>New</span><span>Beta</span>
        </div>
      );

    case "avatar":
      return (
        <div className="rp-avatars">
          <span>FC</span><span>UI</span><span>DS</span><span>+4</span>
        </div>
      );

    case "table":
      return (
        <div className="rp-table">
          <div><b>Component</b><b>Status</b></div>
          <div><span>Button</span><em>Available</em></div>
          <div><span>Input</span><em>Coming soon</em></div>
        </div>
      );

    default:
      return null;
  }
}

export default function ComponentsPage() {
  const [activeCategory, setActiveCategory] = useState("All Components");
  const [search, setSearch] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  const filteredComponents = useMemo(() => {
    return components.filter((item) => {
      const matchesCategory =
        activeCategory === "All Components" ||
        item.category === activeCategory;

      const matchesSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.description.toLowerCase().includes(search.toLowerCase()) ||
        item.category.toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, search]);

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

        <nav className="registry-top-links">
          <Link href="/components" className="top-active">Components</Link>
          <Link href="/docs">Documentation</Link>
          <Link href="/#features">About</Link>
        </nav>

        <div className="registry-header-right">
          <a href="https://github.com" target="_blank" rel="noreferrer" className="registry-github">
            <Icon name="github" size={19} />
          </a>
          <span className="registry-version">v0.1.0</span>
        </div>

        <button
          className="registry-mobile-toggle"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle sidebar"
        >
          <Icon name={mobileOpen ? "close" : "menu"} size={20} />
        </button>
      </header>

      <div className="registry-layout">
        <aside className={`registry-sidebar ${mobileOpen ? "mobile-open" : ""}`}>
          <div className="sidebar-label">GETTING STARTED</div>

          <Link href="/docs" className="sidebar-link">
            <Icon name="book" size={16} />
            Introduction
          </Link>

          <Link href="/docs" className="sidebar-link">
            <Icon name="command" size={16} />
            Installation
          </Link>

          <div className="sidebar-divider" />

          <div className="sidebar-label">COMPONENTS</div>

          {categories.map((category) => (
            <button
              key={category.name}
              onClick={() => chooseCategory(category.name)}
              className={`sidebar-link ${activeCategory === category.name ? "sidebar-active" : ""}`}
            >
              <span>{category.name}</span>
              <span className="sidebar-count">{category.count}</span>
            </button>
          ))}

          <div className="sidebar-bottom">
            <div className="sidebar-bottom-icon"><Icon name="sparkles" size={18} /></div>
            <strong>Build something great.</strong>
            <p>Beautiful components. Your code. Your rules.</p>
            <a href="https://github.com" target="_blank" rel="noreferrer">
              Join the community <Icon name="arrow" size={13} />
            </a>
          </div>
        </aside>

        <section className="registry-main">
          <div className="registry-breadcrumb">
            <span>Fakroun UI</span><b>/</b><span>Components</span>
          </div>

          <div className="registry-intro">
            <div>
              <div className="registry-eyebrow">
                <span /> THE COMPONENT LIBRARY
              </div>
              <h1>Components<span>.</span></h1>
              <p>
                Explore a collection of beautifully designed components.
                Copy, customize, and build something of your own.
              </p>
            </div>

            <div className="registry-intro-count">
              <strong>{components.length.toString().padStart(2, "0")}</strong>
              <span>COMPONENTS</span>
            </div>
          </div>

          <div className="registry-toolbar">
            <div className="registry-search">
              <Icon name="search" size={17} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search components..."
                aria-label="Search components"
              />
              <kbd>⌘ K</kbd>
            </div>

            <button
              className="registry-filter"
              onClick={() => chooseCategory("All Components")}
            >
              <Icon name="filter" size={15} />
              All categories
            </button>
          </div>

          <div className="registry-results-heading">
            <div>
              <h2>{activeCategory}</h2>
              <span>{filteredComponents.length} components found</span>
            </div>
            <span className="registry-sort">A — Z</span>
          </div>

          {filteredComponents.length > 0 ? (
            <div className="registry-grid">
              {filteredComponents.map((item) => (
                <article className="registry-card" key={item.name}>
                  <div className="registry-card-preview">
                    <Preview type={item.preview} />
                    <span className={`registry-status ${item.status === "Available" ? "status-available" : ""}`}>
                      {item.status === "Available" ? <Icon name="check" size={11} /> : <Icon name="plus" size={11} />}
                      {item.status}
                    </span>
                  </div>

                  <div className="registry-card-content">
                    <div>
                      <h3>{item.name}</h3>
                      <span>{item.category}</span>
                    </div>
                    <p>{item.description}</p>
                    {item.status === "Available" ? (
                      <Link href="/components/button" className="registry-card-link">
                        View component <Icon name="arrow" size={14} />
                      </Link>
                    ) : (
                      <span className="registry-coming">Coming soon</span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="registry-empty">
              <div><Icon name="search" size={23} /></div>
              <h3>No components found</h3>
              <p>Try searching for something else or choose another category.</p>
              <button onClick={() => { setSearch(""); chooseCategory("All Components"); }}>
                Clear filters
              </button>
            </div>
          )}

          <div className="registry-footer-note">
            <span className="registry-footer-star">✳</span>
            <span>More components are being crafted. Stay tuned.</span>
          </div>
        </section>
      </div>
    </main>
  );
}
