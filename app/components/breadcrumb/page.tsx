
"use client";

import * as React from "react";
import Link from "next/link";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import DocsSidebar from "@/components/docs/docs-sidebar";

const defaultItems = [
  { label: "Home", href: "/" },
  { label: "Components", href: "/components" },
  { label: "Breadcrumb", current: true },
];

const nestedItems = [
  { label: "Home", href: "/" },
  { label: "Dashboard", href: "/dashboard" },
  { label: "Settings", href: "/settings" },
  { label: "Profile", current: true },
];

const longItems = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/products" },
  { label: "Electronics", href: "/products/electronics" },
  { label: "Computers", href: "/products/computers" },
  { label: "Laptops", current: true },
];

const componentCode = `import { Breadcrumb } from "@/components/ui/breadcrumb";

const items = [
  { label: "Home", href: "/" },
  { label: "Components", href: "/components" },
  { label: "Breadcrumb", current: true },
];

export default function Example() {
  return <Breadcrumb items={items} />;
}`;

export default function BreadcrumbPage() {
  const [separator, setSeparator] = React.useState("/");
  const [maxItems, setMaxItems] = React.useState("all");
  const [activeTab, setActiveTab] = React.useState<
    "preview" | "code"
  >("preview");
  const [copied, setCopied] = React.useState(false);

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const playgroundItems = [
    { label: "Home", href: "/" },
    { label: "Products", href: "/products" },
    { label: "Category", href: "/category" },
    { label: "Current page", current: true },
  ];

  return (
    <div className="button-doc-layout">
      <DocsSidebar />

      <main className="button-doc-main">
        <div className="button-doc-content breadcrumb-doc-content">
          <div className="button-doc-breadcrumb">
            <span>Components</span>
            <span>/</span>
            <span>Breadcrumb</span>
          </div>

          <div className="button-doc-heading">
            <div className="button-doc-eyebrow">COMPONENTS</div>
            <h1>Breadcrumb</h1>
            <p>
              Displays the current page location within a navigational
              hierarchy.
            </p>
          </div>

          <section className="button-doc-section">
            <h2>Installation</h2>
            <p>
              The CLI package is private. Follow the{" "}
              <a href="/installation">local installation guide</a> first.
            </p>

            <div className="breadcrumb-doc-code">
              <div className="breadcrumb-doc-code-top">
                <span>Terminal</span>
                <button onClick={() => copyCode(
                  "npx fakroun-ui add breadcrumb"
                )}>
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>
              <pre>
                <code>npx fakroun-ui add breadcrumb</code>
              </pre>
            </div>

            <p className="breadcrumb-doc-muted">
              Or create the component manually at{" "}
              <code>components/ui/breadcrumb.tsx</code>.
            </p>
          </section>

          <section className="button-doc-section">
            <h2>Import</h2>
            <div className="breadcrumb-doc-code">
              <div className="breadcrumb-doc-code-top">
                <span>breadcrumb.tsx</span>
                <button onClick={() => copyCode(
                  'import { Breadcrumb } from "@/components/ui/breadcrumb";'
                )}>
                  Copy
                </button>
              </div>
              <pre>
                <code>
                  {'import { Breadcrumb } from "@/components/ui/breadcrumb";'}
                </code>
              </pre>
            </div>
          </section>

          <section className="button-doc-section">
            <div className="breadcrumb-doc-section-heading">
              <div>
                <h2>Playground</h2>
                <p>Customize the breadcrumb separator and item count.</p>
              </div>
              <span className="breadcrumb-doc-live">LIVE PREVIEW</span>
            </div>

            <div className="breadcrumb-doc-playground">
              <div className="breadcrumb-doc-controls">
                <div className="breadcrumb-doc-control">
                  <label>Separator</label>
                  <div className="breadcrumb-doc-segmented">
                    {["/", ">", "→", "·"].map((item) => (
                      <button
                        key={item}
                        className={separator === item ? "active" : ""}
                        onClick={() => setSeparator(item)}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="breadcrumb-doc-control">
                  <label>Maximum items</label>
                  <select
                    value={maxItems}
                    onChange={(event) => setMaxItems(event.target.value)}
                  >
                    <option value="all">Show all</option>
                    <option value="3">3 items</option>
                    <option value="4">4 items</option>
                  </select>
                </div>
              </div>

              <div className="breadcrumb-doc-preview">
                <div className="breadcrumb-doc-tabs">
                  <button
                    className={activeTab === "preview" ? "active" : ""}
                    onClick={() => setActiveTab("preview")}
                  >
                    Preview
                  </button>
                  <button
                    className={activeTab === "code" ? "active" : ""}
                    onClick={() => setActiveTab("code")}
                  >
                    Code
                  </button>
                </div>

                {activeTab === "preview" ? (
                  <div className="breadcrumb-doc-preview-inner">
                    <Breadcrumb
                      items={playgroundItems}
                      separator={separator}
                      maxItems={
                        maxItems === "all" ? undefined : Number(maxItems)
                      }
                    />
                  </div>
                ) : (
                  <div className="breadcrumb-doc-code breadcrumb-doc-preview-code">
                    <div className="breadcrumb-doc-code-top">
                      <span>example.tsx</span>
                      <button onClick={() => copyCode(componentCode)}>
                        Copy
                      </button>
                    </div>
                    <pre>
                      <code>{componentCode}</code>
                    </pre>
                  </div>
                )}
              </div>
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Examples</h2>

            <div className="breadcrumb-doc-example">
              <div className="breadcrumb-doc-example-heading">
                <h3>Default</h3>
                <p>A basic breadcrumb navigation.</p>
              </div>
              <div className="breadcrumb-doc-example-preview">
                <Breadcrumb items={defaultItems} />
              </div>
            </div>

            <div className="breadcrumb-doc-example">
              <div className="breadcrumb-doc-example-heading">
                <h3>Custom separator</h3>
                <p>Use a different separator between items.</p>
              </div>
              <div className="breadcrumb-doc-example-preview">
                <Breadcrumb items={nestedItems} separator="→" />
              </div>
            </div>

            <div className="breadcrumb-doc-example">
              <div className="breadcrumb-doc-example-heading">
                <h3>Collapsed</h3>
                <p>Limit the visible items for longer navigation paths.</p>
              </div>
              <div className="breadcrumb-doc-example-preview">
                <Breadcrumb items={longItems} maxItems={3} />
              </div>
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Usage</h2>
            <p>Provide an array of items with labels and optional links.</p>
            <div className="breadcrumb-doc-code">
              <div className="breadcrumb-doc-code-top">
                <span>example.tsx</span>
                <button onClick={() => copyCode(componentCode)}>
                  Copy
                </button>
              </div>
              <pre>
                <code>{componentCode}</code>
              </pre>
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Props</h2>
            <div className="breadcrumb-doc-table-wrap">
              <table className="breadcrumb-doc-table">
                <thead>
                  <tr>
                    <th>Prop</th>
                    <th>Type</th>
                    <th>Default</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>items</td>
                    <td>BreadcrumbItem[]</td>
                    <td>—</td>
                    <td>Navigation items displayed in the breadcrumb.</td>
                  </tr>
                  <tr>
                    <td>separator</td>
                    <td>ReactNode</td>
                    <td>/</td>
                    <td>Content displayed between items.</td>
                  </tr>
                  <tr>
                    <td>maxItems</td>
                    <td>number</td>
                    <td>—</td>
                    <td>Maximum number of visible items.</td>
                  </tr>
                  <tr>
                    <td>className</td>
                    <td>string</td>
                    <td>—</td>
                    <td>Additional class for the navigation.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Breadcrumb item</h2>
            <div className="breadcrumb-doc-table-wrap">
              <table className="breadcrumb-doc-table">
                <thead>
                  <tr>
                    <th>Prop</th>
                    <th>Type</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>label</td>
                    <td>ReactNode</td>
                    <td>Text or content displayed for the item.</td>
                  </tr>
                  <tr>
                    <td>href</td>
                    <td>string</td>
                    <td>Optional navigation destination.</td>
                  </tr>
                  <tr>
                    <td>current</td>
                    <td>boolean</td>
                    <td>Marks the item as the current page.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <div className="button-doc-footer-nav">
            <Link href="/components/accordion">
              <span>Previous</span>
              <strong>Accordion</strong>
            </Link>
            <Link href="/components/pagination">
              <span>Next</span>
              <strong>Pagination</strong>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
