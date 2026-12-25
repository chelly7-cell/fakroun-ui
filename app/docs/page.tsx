import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, Boxes, Code2 } from "lucide-react";
import DocsSidebar from "@/components/docs/docs-sidebar";
import { componentCatalog } from "@/lib/component-catalog";

const gettingStarted = [
  {
    number: "01",
    title: "Find the right building block",
    description:
      "Browse the library by category, then open any component for its live example and API.",
    href: "/components",
    link: "Explore components",
  },
  {
    number: "02",
    title: "Set up your project",
    description:
      "Build the private CLI from a source checkout and install its local package tarball.",
    href: "/installation",
    link: "Read the installation guide",
  },
  {
    number: "03",
    title: "Add only what you need",
    description:
      "Install selected source files into your project and adapt them to your design system.",
    href: "/installation#add-components",
    link: "See the CLI workflow",
  },
];

export default function DocumentationPage() {
  const categories = Array.from(
    new Set(componentCatalog.map((component) => component.category))
  );

  return (
    <div className="site-docs-shell">
      <DocsSidebar />
      <main className="site-docs-content">
        <nav className="site-docs-breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Documentation</span>
        </nav>

        <header className="site-docs-hero">
          <div className="site-docs-hero-copy">
            <p className="site-docs-eyebrow">
              <span aria-hidden="true" />
              THE FAKROUN UI DOCUMENTATION
            </p>
            <h1>Good interfaces start with a solid foundation.</h1>
            <p className="site-docs-hero-description">
              Explore practical React components, inspect how they work, and
              bring the source into your project when you&apos;re ready.
            </p>
            <div className="site-docs-actions">
              <Link href="/installation" className="site-docs-primary-link">
                Get started <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link href="/components" className="site-docs-secondary-link">
                Browse components
              </Link>
            </div>
          </div>

          <div className="site-docs-overview" aria-label="Library overview">
            <div className="site-docs-overview-top">
              <span className="site-docs-overview-icon">
                <Boxes size={18} aria-hidden="true" />
              </span>
              <span>THE COMPONENT LIBRARY</span>
            </div>
            <strong>{String(componentCatalog.length).padStart(2, "0")}</strong>
            <p>documented components, ready to explore</p>
            <div className="site-docs-overview-footer">
              <span>{categories.length} categories</span>
              <Link href="/components" aria-label="Explore all components">
                <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </header>

        <section className="site-docs-section site-docs-start-section" aria-labelledby="docs-start">
          <div className="site-docs-section-intro">
            <p className="site-docs-eyebrow">A SIMPLE WORKFLOW</p>
            <h2 id="docs-start">From discovery to your codebase.</h2>
            <p>
              Start with a working example, understand the API, then take
              ownership of the implementation.
            </p>
          </div>
          <ol className="site-docs-steps">
            {gettingStarted.map((step) => (
              <li key={step.number}>
                <span className="site-docs-step-number">{step.number}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                  <Link href={step.href}>
                    {step.link} <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="site-docs-section site-docs-library-section" aria-labelledby="docs-library">
          <div className="site-docs-section-heading">
            <div className="site-docs-section-title">
              <p className="site-docs-eyebrow">EXPLORE THE LIBRARY</p>
              <h2 id="docs-library">Components, organized for discovery.</h2>
            </div>
            <Link href="/components" className="site-docs-text-link">
              View all components <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className="site-docs-category-grid">
            {categories.map((category) => {
              const items = componentCatalog.filter(
                (component) => component.category === category
              );

              return (
                <section className="site-docs-category" key={category} aria-labelledby={`category-${category.toLowerCase()}`}>
                  <div className="site-docs-category-heading">
                    <span className="site-docs-category-icon">
                      {category === "Actions" ? (
                        <Code2 size={16} aria-hidden="true" />
                      ) : (
                        <BookOpen size={16} aria-hidden="true" />
                      )}
                    </span>
                    <h3 id={`category-${category.toLowerCase()}`}>{category}</h3>
                    <span className="site-docs-category-count">
                      {String(items.length).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="site-docs-component-grid">
                    {items.map((component) => (
                      <Link
                        href={`/components/${component.slug}`}
                        className="site-docs-component-card"
                        key={component.slug}
                      >
                        <span className="site-docs-component-card-top">
                          <strong>{component.name}</strong>
                          <ArrowUpRight size={15} aria-hidden="true" />
                        </span>
                        <span>{component.description}</span>
                      </Link>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
