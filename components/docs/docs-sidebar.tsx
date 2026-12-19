
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const groups = [
  {
    title: "ACTIONS",
    items: [
      { name: "Button", href: "/components/button" },
      { name: "Button Group", href: "/components/button-group" },
    ],
  },
  {
    title: "FORMS",
    items: [
      { name: "Input", href: "/components/input" },
      { name: "Textarea", href: "/components/textarea" },
      { name: "Checkbox", href: "/components/checkbox" },
      { name: "Switch", href: "/components/switch" },
      { name: "Select", href: "/components/select" },
      { name: "Radio Group", href: "/components/radio-group" },
    ],
  },
  {
    title: "LAYOUT",
    items: [
      { name: "Card", href: "/components/card" },
      { name: "Separator", href: "/components/separator" },
      { name: "Aspect Ratio", href: "/components/aspect-ratio" },
      { name: "Tabs", href: "/components/tabs" },
      { name: "Accordion", href: "/components/accordion" },
    ],
  },
  {
    title: "NAVIGATION",
    items: [
      { name: "Breadcrumb", href: "/components/breadcrumb" },
      { name: "Pagination", href: "/components/pagination" },
      { name: "Dropdown Menu", href: "/components/dropdown-menu" },
    ],
  },
  {
    title: "FEEDBACK",
    items: [
      { name: "Alert", href: "/components/alert" },
      { name: "Toast", href: "/components/toast" },
      { name: "Progress", href: "/components/progress" },
      { name: "Tooltip", href: "/components/tooltip" },
      { name: "Dialog", href: "/components/dialog" },
    ],
  },
  {
    title: "DATA DISPLAY",
    items: [
      { name: "Badge", href: "/components/badge" },
      { name: "Avatar", href: "/components/avatar" },
      { name: "Table", href: "/components/table" },
      { name: "Skeleton", href: "/components/skeleton" },
    ],
  },
];

export default function DocsSidebar() {
  const pathname = usePathname();

  return (
    <aside className="fui-docs-sidebar">
      <Link href="/components" className="fui-docs-brand">
        <span className="fui-docs-brand-icon">F</span>
        <span>
          fakroun<span className="fui-docs-brand-muted">/ui</span>
        </span>
      </Link>

      <nav className="fui-docs-navigation">
        <div className="fui-docs-nav-group">
          <span className="fui-docs-nav-heading">GETTING STARTED</span>
          <Link href="/docs" className="fui-docs-nav-link">
            Introduction
          </Link>
          <Link href="/installation" className="fui-docs-nav-link">
            Installation
          </Link>
        </div>

        {groups.map((group) => (
          <div className="fui-docs-nav-group" key={group.title}>
            <span className="fui-docs-nav-heading">{group.title}</span>

            {group.items.map((item) => {
              const active = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`fui-docs-nav-link ${active ? "active" : ""}`}
                  aria-current={active ? "page" : undefined}
                >
                  {item.name}
                  {active && <span className="fui-docs-nav-status" />}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="fui-docs-sidebar-footer">
        <strong>FAKROUN UI</strong>
        <span>Beautiful components. Built with intention.</span>
        <span className="fui-docs-footer-version">v0.1.0</span>
      </div>
    </aside>
  );
}
