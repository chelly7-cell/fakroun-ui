"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { componentCatalog } from "@/lib/component-catalog";

const groups = [
  { title: "ACTIONS", category: "Actions" },
  { title: "FORMS", category: "Forms" },
  { title: "LAYOUT", category: "Layout" },
  { title: "NAVIGATION", category: "Navigation" },
  { title: "FEEDBACK", category: "Feedback" },
  { title: "OVERLAYS", category: "Overlay" },
];

export default function DocsSidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const sidebarId = `fui-docs-sidebar-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileOpen(false);
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  function closeMenu() {
    setMobileOpen(false);
  }

  return (
    <>
      <button
        className="fui-docs-mobile-toggle"
        type="button"
        aria-controls={sidebarId}
        aria-expanded={mobileOpen}
        aria-label={mobileOpen ? "Close documentation navigation" : "Open documentation navigation"}
        onClick={() => setMobileOpen((open) => !open)}
      >
        {mobileOpen ? <X size={17} aria-hidden="true" /> : <Menu size={17} aria-hidden="true" />}
        {mobileOpen ? "Close menu" : "Browse docs"}
      </button>

      {mobileOpen && (
        <button
          className="fui-docs-backdrop"
          type="button"
          aria-label="Close documentation navigation"
          onClick={closeMenu}
        />
      )}

      <aside
        id={sidebarId}
        className={`fui-docs-sidebar${mobileOpen ? " mobile-open" : ""}`}
        aria-label="Documentation navigation"
      >
        <Link href="/" className="fui-docs-brand" onClick={closeMenu}>
          <span className="fui-docs-brand-icon">F</span>
          <span>
            fakroun<span className="fui-docs-brand-muted">/ui</span>
          </span>
        </Link>

        <nav className="fui-docs-navigation" id="fui-docs-navigation">
          <div className="fui-docs-nav-group">
            <span className="fui-docs-nav-heading">GETTING STARTED</span>
            {[
              { label: "Introduction", href: "/docs" },
              { label: "Installation", href: "/installation" },
            ].map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`fui-docs-nav-link${active ? " active" : ""}`}
                  aria-current={active ? "page" : undefined}
                  onClick={closeMenu}
                >
                  {item.label}
                  {active && <span className="fui-docs-nav-status" />}
                </Link>
              );
            })}
          </div>

          {groups.map((group) => (
            <div className="fui-docs-nav-group" key={group.title}>
              <span className="fui-docs-nav-heading">{group.title}</span>
              {componentCatalog
                .filter((component) => component.category === group.category)
                .map((component) => {
                  const href = `/components/${component.slug}`;
                  const active = pathname === href;
                  return (
                    <Link
                      key={component.slug}
                      href={href}
                      className={`fui-docs-nav-link${active ? " active" : ""}`}
                      aria-current={active ? "page" : undefined}
                      onClick={closeMenu}
                    >
                      {component.name}
                      {active && <span className="fui-docs-nav-status" />}
                    </Link>
                  );
                })}
            </div>
          ))}
        </nav>

        <div className="fui-docs-sidebar-footer">
          <strong className="fui-docs-footer-title">FAKROUN UI</strong>
          <span>Source-first React components.</span>
          <span className="fui-docs-footer-version">v0.1.0</span>
        </div>
      </aside>
    </>
  );
}
