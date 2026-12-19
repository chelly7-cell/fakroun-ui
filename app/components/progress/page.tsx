
"use client";

import * as React from "react";
import Link from "next/link";
import {
  Progress,
  ProgressSize,
} from "@/components/ui/progress";
import DocsSidebar from "@/components/docs/docs-sidebar";

export default function ProgressPage() {
  const [value, setValue] = React.useState(65);
  const [size, setSize] = React.useState<ProgressSize>("default");
  const [showValue, setShowValue] = React.useState(true);
  const [label, setLabel] = React.useState("Uploading files");
  const [indeterminate, setIndeterminate] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<"preview" | "code">(
    "preview"
  );

  const code = `<Progress
  value={${value}}
  size="${size}"
  label="${label}"
  showValue={${showValue}}
  indeterminate={${indeterminate}}
/>`;

  return (
    <div className="button-doc-layout">
      <DocsSidebar />

      <main className="button-doc-main">
        <div className="button-doc-content progress-doc-content">
          <div className="button-doc-breadcrumb">
            <Link href="/">Docs</Link>
            <span>/</span>
            <Link href="/components">Components</Link>
            <span>/</span>
            <span>Progress</span>
          </div>

          <header className="button-doc-heading">
            <div className="button-doc-eyebrow">FEEDBACK</div>
            <h1>Progress</h1>
            <p>
              Displays the progress of an operation or task with a visual
              progress indicator.
            </p>
          </header>

          <section className="button-doc-section">
            <h2>Installation</h2>
            <p>Copy the component into your project.</p>
            <pre className="progress-doc-code">
              <code>components/ui/progress.tsx</code>
            </pre>
          </section>

          <section className="button-doc-section">
            <h2>Import</h2>
            <pre className="progress-doc-code">
              <code>{`import { Progress } from "@/components/ui/progress";`}</code>
            </pre>
          </section>

          <section className="button-doc-section">
            <h2>Playground</h2>
            <p>Customize the progress indicator and see the result.</p>

            <div className="progress-doc-playground">
              <div className="progress-doc-controls">
                <label>
                  Size
                  <select
                    value={size}
                    onChange={(event) =>
                      setSize(event.target.value as ProgressSize)
                    }
                  >
                    <option value="sm">Small</option>
                    <option value="default">Default</option>
                    <option value="lg">Large</option>
                  </select>
                </label>

                <label>
                  Label
                  <input
                    value={label}
                    onChange={(event) => setLabel(event.target.value)}
                    placeholder="Progress label"
                  />
                </label>

                <label className="progress-doc-slider-label">
                  Value <strong>{value}%</strong>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={value}
                    onChange={(event) =>
                      setValue(Number(event.target.value))
                    }
                  />
                </label>

                <label className="progress-doc-checkbox">
                  <input
                    type="checkbox"
                    checked={showValue}
                    onChange={(event) =>
                      setShowValue(event.target.checked)
                    }
                  />
                  Show percentage
                </label>

                <label className="progress-doc-checkbox">
                  <input
                    type="checkbox"
                    checked={indeterminate}
                    onChange={(event) =>
                      setIndeterminate(event.target.checked)
                    }
                  />
                  Indeterminate loading
                </label>
              </div>

              <div className="progress-doc-preview">
                {activeTab === "preview" ? (
                  <Progress
                    value={value}
                    size={size}
                    label={label || undefined}
                    showValue={showValue}
                    indeterminate={indeterminate}
                  />
                ) : (
                  <pre className="progress-doc-code">
                    <code>{code}</code>
                  </pre>
                )}
              </div>

              <div className="progress-doc-tabs">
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
            <h2>Sizes</h2>
            <p>Choose the size that fits your interface.</p>

            <div className="progress-doc-examples">
              <div>
                <span>Small</span>
                <Progress value={35} size="sm" />
              </div>
              <div>
                <span>Default</span>
                <Progress value={60} size="default" />
              </div>
              <div>
                <span>Large</span>
                <Progress value={85} size="lg" />
              </div>
            </div>
          </section>

          <section className="button-doc-section">
            <h2>With label and value</h2>
            <p>Display a description and percentage above the progress bar.</p>

            <Progress
              value={72}
              label="Project completion"
              showValue
            />
          </section>

          <section className="button-doc-section">
            <h2>Custom colors</h2>
            <p>Use custom colors to match your application.</p>

            <div className="progress-doc-examples">
              <Progress
                value={80}
                label="Success"
                showValue
                indicatorColor="#22c55e"
              />
              <Progress
                value={55}
                label="Warning"
                showValue
                indicatorColor="#f59e0b"
              />
              <Progress
                value={35}
                label="Information"
                showValue
                indicatorColor="#3b82f6"
              />
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Indeterminate</h2>
            <p>
              Use this state when the loading duration or total progress is
              unknown.
            </p>

            <Progress
              indeterminate
              label="Loading..."
            />
          </section>

          <section className="button-doc-section">
            <h2>Usage</h2>
            <pre className="progress-doc-code">
              <code>{`<Progress value={65} />

<Progress
  value={75}
  label="Uploading files"
  showValue
/>

<Progress
  value={40}
  size="lg"
  indicatorColor="#22c55e"
/>

<Progress
  indeterminate
  label="Loading..."
/>`}</code>
            </pre>
          </section>

          <section className="button-doc-section">
            <h2>Props</h2>
            <div className="progress-doc-table-wrap">
              <table className="progress-doc-table">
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
                    <td>value</td>
                    <td>number</td>
                    <td>0</td>
                    <td>Current progress value.</td>
                  </tr>
                  <tr>
                    <td>max</td>
                    <td>number</td>
                    <td>100</td>
                    <td>Maximum progress value.</td>
                  </tr>
                  <tr>
                    <td>size</td>
                    <td>ProgressSize</td>
                    <td>default</td>
                    <td>Height of the progress bar.</td>
                  </tr>
                  <tr>
                    <td>label</td>
                    <td>string</td>
                    <td>—</td>
                    <td>Text displayed above the progress bar.</td>
                  </tr>
                  <tr>
                    <td>showValue</td>
                    <td>boolean</td>
                    <td>false</td>
                    <td>Displays the percentage.</td>
                  </tr>
                  <tr>
                    <td>indicatorColor</td>
                    <td>string</td>
                    <td>Theme</td>
                    <td>Custom indicator color.</td>
                  </tr>
                  <tr>
                    <td>trackColor</td>
                    <td>string</td>
                    <td>Theme</td>
                    <td>Custom track color.</td>
                  </tr>
                  <tr>
                    <td>indeterminate</td>
                    <td>boolean</td>
                    <td>false</td>
                    <td>Displays an animated loading state.</td>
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
            <Link href="/components/toast">
              <span>Previous</span>
              <strong>Toast</strong>
            </Link>
            <Link href="/components/tooltip">
              <span>Next</span>
              <strong>Tooltip</strong>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
