
"use client";

import * as React from "react";
import Link from "next/link";
import {
  Pagination,
  type PaginationSize,
} from "@/components/ui/pagination";
import DocsSidebar from "@/components/docs/docs-sidebar";

const componentCode = `import { Pagination } from "@/components/ui/pagination";

export default function Example() {
  const [page, setPage] = useState(1);

  return (
    <Pagination
      totalPages={10}
      page={page}
      onPageChange={setPage}
    />
  );
}`;

export default function PaginationPage() {
  const [page, setPage] = React.useState(3);
  const [totalPages, setTotalPages] = React.useState(10);
  const [size, setSize] = React.useState<PaginationSize>("default");
  const [siblingCount, setSiblingCount] = React.useState(1);
  const [showEdges, setShowEdges] = React.useState(true);
  const [showLabels, setShowLabels] = React.useState(true);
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

  const handleTotalPages = (nextTotal: number) => {
    setTotalPages(nextTotal);
    setPage((current) => Math.min(current, nextTotal));
  };

  const playgroundCode = `import { Pagination } from "@/components/ui/pagination";

<Pagination
  totalPages={${totalPages}}
  page={page}
  onPageChange={setPage}
  size="${size}"
  siblingCount={${siblingCount}}
  showEdges={${showEdges}}
  previousLabel="${showLabels ? "Previous" : ""}"
  nextLabel="${showLabels ? "Next" : ""}"
/>`;

  return (
    <div className="button-doc-layout">
      <DocsSidebar />

      <main className="button-doc-main">
        <div className="button-doc-content pagination-doc-content">
          <div className="button-doc-breadcrumb">
            <span>Components</span>
            <span>/</span>
            <span>Pagination</span>
          </div>

          <div className="button-doc-heading">
            <div className="button-doc-eyebrow">COMPONENTS</div>
            <h1>Pagination</h1>
            <p>
              Navigate between multiple pages of content with page numbers,
              previous and next controls, and optional ellipses.
            </p>
          </div>

          <section className="button-doc-section">
            <h2>Installation</h2>
            <p>
              The CLI package is private. Follow the{" "}
              <a href="/installation">local installation guide</a> first.
            </p>

            <div className="pagination-doc-code">
              <div className="pagination-doc-code-top">
                <span>Terminal</span>
                <button onClick={() => copyCode(
                  "npx fakroun-ui add pagination"
                )}>
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>
              <pre>
                <code>npx fakroun-ui add pagination</code>
              </pre>
            </div>

            <p className="pagination-doc-muted">
              Or create the component manually at{" "}
              <code>components/ui/pagination.tsx</code>.
            </p>
          </section>

          <section className="button-doc-section">
            <h2>Import</h2>
            <div className="pagination-doc-code">
              <div className="pagination-doc-code-top">
                <span>pagination.tsx</span>
                <button onClick={() => copyCode(
                  'import { Pagination } from "@/components/ui/pagination";'
                )}>
                  Copy
                </button>
              </div>
              <pre>
                <code>
                  {'import { Pagination } from "@/components/ui/pagination";'}
                </code>
              </pre>
            </div>
          </section>

          <section className="button-doc-section">
            <div className="pagination-doc-section-heading">
              <div>
                <h2>Playground</h2>
                <p>Customize the pagination and test its behavior.</p>
              </div>
              <span className="pagination-doc-live">LIVE PREVIEW</span>
            </div>

            <div className="pagination-doc-playground">
              <div className="pagination-doc-controls">
                <div className="pagination-doc-control">
                  <label>Size</label>
                  <div className="pagination-doc-segmented">
                    {(["sm", "default", "lg"] as PaginationSize[]).map(
                      (item) => (
                        <button
                          key={item}
                          className={size === item ? "active" : ""}
                          onClick={() => setSize(item)}
                        >
                          {item === "default" ? "Default" : item.toUpperCase()}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div className="pagination-doc-control">
                  <label>Total pages</label>
                  <select
                    value={totalPages}
                    onChange={(event) =>
                      handleTotalPages(Number(event.target.value))
                    }
                  >
                    <option value={5}>5 pages</option>
                    <option value={10}>10 pages</option>
                    <option value={20}>20 pages</option>
                    <option value={50}>50 pages</option>
                    <option value={100}>100 pages</option>
                  </select>
                </div>

                <div className="pagination-doc-control">
                  <label>Sibling count</label>
                  <select
                    value={siblingCount}
                    onChange={(event) =>
                      setSiblingCount(Number(event.target.value))
                    }
                  >
                    <option value={0}>0 siblings</option>
                    <option value={1}>1 sibling</option>
                    <option value={2}>2 siblings</option>
                    <option value={3}>3 siblings</option>
                  </select>
                </div>

                <label className="pagination-doc-toggle">
                  <span>
                    <strong>Show edge pages</strong>
                    <small>Display first and last pages</small>
                  </span>
                  <input
                    type="checkbox"
                    checked={showEdges}
                    onChange={(event) =>
                      setShowEdges(event.target.checked)
                    }
                  />
                </label>

                <label className="pagination-doc-toggle">
                  <span>
                    <strong>Navigation labels</strong>
                    <small>Show Previous and Next text</small>
                  </span>
                  <input
                    type="checkbox"
                    checked={showLabels}
                    onChange={(event) =>
                      setShowLabels(event.target.checked)
                    }
                  />
                </label>
              </div>

              <div className="pagination-doc-preview">
                <div className="pagination-doc-tabs">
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
                  <div className="pagination-doc-preview-inner">
                    <Pagination
                      totalPages={totalPages}
                      page={page}
                      onPageChange={setPage}
                      size={size}
                      siblingCount={siblingCount}
                      showEdges={showEdges}
                      previousLabel={showLabels ? "Previous" : ""}
                      nextLabel={showLabels ? "Next" : ""}
                    />
                    <p className="pagination-doc-page-status">
                      Current page: <strong>{page}</strong> of{" "}
                      <strong>{totalPages}</strong>
                    </p>
                  </div>
                ) : (
                  <div className="pagination-doc-code pagination-doc-preview-code">
                    <div className="pagination-doc-code-top">
                      <span>example.tsx</span>
                      <button onClick={() => copyCode(playgroundCode)}>
                        Copy
                      </button>
                    </div>
                    <pre>
                      <code>{playgroundCode}</code>
                    </pre>
                  </div>
                )}
              </div>
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Examples</h2>

            <div className="pagination-doc-example">
              <div className="pagination-doc-example-heading">
                <h3>Default</h3>
                <p>Basic pagination with ten pages.</p>
              </div>
              <div className="pagination-doc-example-preview">
                <Pagination
                  totalPages={10}
                  defaultPage={3}
                  onPageChange={() => {}}
                />
              </div>
            </div>

            <div className="pagination-doc-example">
              <div className="pagination-doc-example-heading">
                <h3>Small</h3>
                <p>A compact pagination size.</p>
              </div>
              <div className="pagination-doc-example-preview">
                <Pagination
                  totalPages={8}
                  defaultPage={2}
                  size="sm"
                />
              </div>
            </div>

            <div className="pagination-doc-example">
              <div className="pagination-doc-example-heading">
                <h3>Large</h3>
                <p>A larger pagination control.</p>
              </div>
              <div className="pagination-doc-example-preview">
                <Pagination
                  totalPages={8}
                  defaultPage={4}
                  size="lg"
                />
              </div>
            </div>

            <div className="pagination-doc-example">
              <div className="pagination-doc-example-heading">
                <h3>Many pages</h3>
                <p>Ellipses keep long page lists compact.</p>
              </div>
              <div className="pagination-doc-example-preview">
                <Pagination
                  totalPages={50}
                  defaultPage={25}
                  siblingCount={1}
                />
              </div>
            </div>

            <div className="pagination-doc-example">
              <div className="pagination-doc-example-heading">
                <h3>Without edge pages</h3>
                <p>Hide the first and last page shortcuts.</p>
              </div>
              <div className="pagination-doc-example-preview">
                <Pagination
                  totalPages={20}
                  defaultPage={10}
                  showEdges={false}
                />
              </div>
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Usage</h2>
            <p>
              Use the page state to control the selected page and update
              your content when the page changes.
            </p>

            <div className="pagination-doc-code">
              <div className="pagination-doc-code-top">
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
            <div className="pagination-doc-table-wrap">
              <table className="pagination-doc-table">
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
                    <td>totalPages</td>
                    <td>number</td>
                    <td>Required</td>
                    <td>Total number of pages.</td>
                  </tr>
                  <tr>
                    <td>page</td>
                    <td>number</td>
                    <td>—</td>
                    <td>Controlled current page.</td>
                  </tr>
                  <tr>
                    <td>defaultPage</td>
                    <td>number</td>
                    <td>1</td>
                    <td>Initial page in uncontrolled mode.</td>
                  </tr>
                  <tr>
                    <td>onPageChange</td>
                    <td>(page) =&gt; void</td>
                    <td>—</td>
                    <td>Called when the page changes.</td>
                  </tr>
                  <tr>
                    <td>siblingCount</td>
                    <td>number</td>
                    <td>1</td>
                    <td>Number of pages shown around the current page.</td>
                  </tr>
                  <tr>
                    <td>showEdges</td>
                    <td>boolean</td>
                    <td>true</td>
                    <td>Show first and last page shortcuts.</td>
                  </tr>
                  <tr>
                    <td>size</td>
                    <td>sm | default | lg</td>
                    <td>default</td>
                    <td>Controls button dimensions.</td>
                  </tr>
                  <tr>
                    <td>previousLabel</td>
                    <td>string</td>
                    <td>Previous</td>
                    <td>Previous button text.</td>
                  </tr>
                  <tr>
                    <td>nextLabel</td>
                    <td>string</td>
                    <td>Next</td>
                    <td>Next button text.</td>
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

          <div className="button-doc-footer-nav">
            <Link href="/components/breadcrumb">
              <span>Previous</span>
              <strong>Breadcrumb</strong>
            </Link>
            <Link href="/components/dropdown-menu">
              <span>Next</span>
              <strong>Dropdown Menu</strong>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
