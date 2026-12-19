
"use client";

import * as React from "react";
import Link from "next/link";
import {
  Tooltip,
  TooltipSide,
  TooltipSize,
} from "@/components/ui/tooltip";
import DocsSidebar from "@/components/docs/docs-sidebar";

export default function TooltipPage() {
  const [side, setSide] = React.useState<TooltipSide>("top");
  const [size, setSize] = React.useState<TooltipSize>("default");
  const [delay, setDelay] = React.useState(300);
  const [showArrow, setShowArrow] = React.useState(true);
  const [content, setContent] = React.useState("This is a helpful tooltip.");
  const [activeTab, setActiveTab] = React.useState<"preview" | "code">(
    "preview"
  );

  const code = `<Tooltip
  content="${content}"
  side="${side}"
  size="${size}"
  delay={${delay}}
  showArrow={${showArrow}}
>
  <button>Hover me</button>
</Tooltip>`;

  return (
    <div className="button-doc-layout">
      <DocsSidebar />

      <main className="button-doc-main">
        <div className="button-doc-content tooltip-doc-content">
          <div className="button-doc-breadcrumb">
            <Link href="/">Docs</Link>
            <span>/</span>
            <Link href="/components">Components</Link>
            <span>/</span>
            <span>Tooltip</span>
          </div>

          <header className="button-doc-heading">
            <div className="button-doc-eyebrow">FEEDBACK</div>
            <h1>Tooltip</h1>
            <p>
              Displays additional information when users hover over or focus
              an element.
            </p>
          </header>

          <section className="button-doc-section">
            <h2>Installation</h2>
            <p>Copy the component into your project.</p>
            <pre className="tooltip-doc-code">
              <code>components/ui/tooltip.tsx</code>
            </pre>
          </section>

          <section className="button-doc-section">
            <h2>Import</h2>
            <pre className="tooltip-doc-code">
              <code>{`import { Tooltip } from "@/components/ui/tooltip";`}</code>
            </pre>
          </section>

          <section className="button-doc-section">
            <h2>Playground</h2>
            <p>Customize the tooltip and explore its behavior.</p>

            <div className="tooltip-doc-playground">
              <div className="tooltip-doc-controls">
                <label>
                  Placement
                  <select
                    value={side}
                    onChange={(event) =>
                      setSide(event.target.value as TooltipSide)
                    }
                  >
                    <option value="top">Top</option>
                    <option value="bottom">Bottom</option>
                    <option value="left">Left</option>
                    <option value="right">Right</option>
                  </select>
                </label>

                <label>
                  Size
                  <select
                    value={size}
                    onChange={(event) =>
                      setSize(event.target.value as TooltipSize)
                    }
                  >
                    <option value="sm">Small</option>
                    <option value="default">Default</option>
                    <option value="lg">Large</option>
                  </select>
                </label>

                <label>
                  Delay
                  <select
                    value={delay}
                    onChange={(event) =>
                      setDelay(Number(event.target.value))
                    }
                  >
                    <option value={0}>Instant</option>
                    <option value={300}>300 ms</option>
                    <option value={500}>500 ms</option>
                    <option value={1000}>1 second</option>
                  </select>
                </label>

                <label className="tooltip-doc-input-label">
                  Content
                  <input
                    value={content}
                    onChange={(event) => setContent(event.target.value)}
                  />
                </label>

                <label className="tooltip-doc-checkbox">
                  <input
                    type="checkbox"
                    checked={showArrow}
                    onChange={(event) =>
                      setShowArrow(event.target.checked)
                    }
                  />
                  Show arrow
                </label>
              </div>

              <div className="tooltip-doc-preview">
                {activeTab === "preview" ? (
                  <Tooltip
                    content={content || "Tooltip content"}
                    side={side}
                    size={size}
                    delay={delay}
                    showArrow={showArrow}
                  >
                    <button className="tooltip-doc-trigger">
                      Hover or focus me
                    </button>
                  </Tooltip>
                ) : (
                  <pre className="tooltip-doc-code">
                    <code>{code}</code>
                  </pre>
                )}
              </div>

              <div className="tooltip-doc-tabs">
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
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Placements</h2>
            <p>Position the tooltip around its trigger element.</p>

            <div className="tooltip-doc-placements">
              <Tooltip content="Tooltip on top" side="top">
                <button>Top</button>
              </Tooltip>

              <Tooltip content="Tooltip on bottom" side="bottom">
                <button>Bottom</button>
              </Tooltip>

              <Tooltip content="Tooltip on left" side="left">
                <button>Left</button>
              </Tooltip>

              <Tooltip content="Tooltip on right" side="right">
                <button>Right</button>
              </Tooltip>
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Sizes</h2>
            <p>Choose a size to fit the amount of information.</p>

            <div className="tooltip-doc-size-list">
              <Tooltip content="Small tooltip" size="sm">
                <button>Small</button>
              </Tooltip>

              <Tooltip content="Default tooltip">
                <button>Default</button>
              </Tooltip>

              <Tooltip content="Large tooltip with more comfortable spacing" size="lg">
                <button>Large</button>
              </Tooltip>
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Without arrow</h2>
            <p>Hide the arrow for a simpler appearance.</p>

            <Tooltip content="Tooltip without an arrow" showArrow={false}>
              <button className="tooltip-doc-trigger">
                Hover me
              </button>
            </Tooltip>
          </section>

          <section className="button-doc-section">
            <h2>Usage</h2>
            <pre className="tooltip-doc-code">
              <code>{`<Tooltip content="Save your changes">
  <button>Save</button>
</Tooltip>

<Tooltip
  content="Delete this item"
  side="right"
  delay={500}
  size="lg"
>
  <button>Delete</button>
</Tooltip>`}</code>
            </pre>
          </section>

          <section className="button-doc-section">
            <h2>Props</h2>
            <div className="tooltip-doc-table-wrap">
              <table className="tooltip-doc-table">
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
                    <td>children</td>
                    <td>ReactNode</td>
                    <td>Required</td>
                    <td>Element that triggers the tooltip.</td>
                  </tr>
                  <tr>
                    <td>content</td>
                    <td>ReactNode</td>
                    <td>Required</td>
                    <td>Tooltip content.</td>
                  </tr>
                  <tr>
                    <td>side</td>
                    <td>TooltipSide</td>
                    <td>top</td>
                    <td>Tooltip placement.</td>
                  </tr>
                  <tr>
                    <td>size</td>
                    <td>TooltipSize</td>
                    <td>default</td>
                    <td>Tooltip size.</td>
                  </tr>
                  <tr>
                    <td>delay</td>
                    <td>number</td>
                    <td>300</td>
                    <td>Opening delay in milliseconds.</td>
                  </tr>
                  <tr>
                    <td>disabled</td>
                    <td>boolean</td>
                    <td>false</td>
                    <td>Disables the tooltip.</td>
                  </tr>
                  <tr>
                    <td>showArrow</td>
                    <td>boolean</td>
                    <td>true</td>
                    <td>Displays the tooltip arrow.</td>
                  </tr>
                  <tr>
                    <td>open</td>
                    <td>boolean</td>
                    <td>—</td>
                    <td>Controlled visibility.</td>
                  </tr>
                  <tr>
                    <td>defaultOpen</td>
                    <td>boolean</td>
                    <td>false</td>
                    <td>Initial visibility when uncontrolled.</td>
                  </tr>
                  <tr>
                    <td>onOpenChange</td>
                    <td>(open: boolean) =&gt; void</td>
                    <td>—</td>
                    <td>Called when visibility changes.</td>
                  </tr>
                  <tr>
                    <td>className</td>
                    <td>string</td>
                    <td>—</td>
                    <td>Additional CSS classes.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <div className="button-doc-footer-nav">
            <Link href="/components/progress">
              <span>Previous</span>
              <strong>Progress</strong>
            </Link>
            <Link href="/components/dialog">
              <span>Next</span>
              <strong>Dialog</strong>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
