
"use client";

import * as React from "react";
import Link from "next/link";
import { Alert, AlertVariant } from "@/components/ui/alert";
import DocsSidebar from "@/components/docs/docs-sidebar";

const variants: AlertVariant[] = [
  "default",
  "info",
  "success",
  "warning",
  "destructive",
];

export default function AlertPage() {
  const [selectedVariant, setSelectedVariant] =
    React.useState<AlertVariant>("info");
  const [dismissible, setDismissible] = React.useState(false);
  const [showPreview, setShowPreview] = React.useState(true);
  const [activeTab, setActiveTab] = React.useState<"preview" | "code">("preview");

  const code = `<Alert
  variant="${selectedVariant}"
  title="Alert title"
  description="This is an alert message."
  dismissible={${dismissible}}
/>`;

  return (
    <div className="button-doc-layout">
      <DocsSidebar />

      <main className="button-doc-main">
        <div className="button-doc-content alert-doc-content">
          <div className="button-doc-breadcrumb">
            <Link href="/">Docs</Link>
            <span>/</span>
            <Link href="/components">Components</Link>
            <span>/</span>
            <span>Alert</span>
          </div>

          <header className="button-doc-heading">
            <div className="button-doc-eyebrow">FEEDBACK</div>
            <h1>Alert</h1>
            <p>
              Displays a message that attracts attention without interrupting
              the user&apos;s workflow.
            </p>
          </header>

          <section className="button-doc-section">
            <h2>Installation</h2>
            <p>Copy the component into your project.</p>
            <div className="alert-doc-code">
              <code>components/ui/alert.tsx</code>
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Import</h2>
            <pre className="alert-doc-code">
              <code>{`import { Alert } from "@/components/ui/alert";`}</code>
            </pre>
          </section>

          <section className="button-doc-section">
            <h2>Playground</h2>
            <p>Customize the alert and explore its available properties.</p>

            <div className="alert-doc-playground">
              <div className="alert-doc-controls">
                <label>
                  Variant
                  <select
                    value={selectedVariant}
                    onChange={(event) =>
                      setSelectedVariant(event.target.value as AlertVariant)
                    }
                  >
                    {variants.map((variant) => (
                      <option key={variant} value={variant}>
                        {variant}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="alert-doc-checkbox">
                  <input
                    type="checkbox"
                    checked={dismissible}
                    onChange={(event) => setDismissible(event.target.checked)}
                  />
                  Dismissible
                </label>
              </div>

              <div className="alert-doc-preview">
                {activeTab === "preview" ? (
                  showPreview ? (
                    <Alert
                      variant={selectedVariant}
                      title="Something happened"
                      description="This is an alert message. Use it to communicate important information to your users."
                      dismissible={dismissible}
                      onDismiss={() => setShowPreview(false)}
                    />
                  ) : (
                    <button
                      className="alert-doc-reset"
                      onClick={() => setShowPreview(true)}
                    >
                      Show alert again
                    </button>
                  )
                ) : (
                  <pre className="alert-doc-code">
                    <code>{code}</code>
                  </pre>
                )}
              </div>

              <div className="alert-doc-tabs">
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
            <h2>Variants</h2>
            <p>Five variants for different types of feedback.</p>

            <div className="alert-doc-examples">
              <Alert
                variant="default"
                title="Default alert"
                description="This is a general informational message."
              />
              <Alert
                variant="info"
                title="Information"
                description="Your account settings have been updated."
              />
              <Alert
                variant="success"
                title="Success"
                description="Your changes have been saved successfully."
              />
              <Alert
                variant="warning"
                title="Warning"
                description="Your subscription will expire soon."
              />
              <Alert
                variant="destructive"
                title="Something went wrong"
                description="There was a problem processing your request."
              />
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Dismissible</h2>
            <p>Allow users to close an alert when it is no longer relevant.</p>
            <Alert
              variant="success"
              title="Profile updated"
              description="Your profile information was saved."
              dismissible
            />
          </section>

          <section className="button-doc-section">
            <h2>Usage</h2>
            <pre className="alert-doc-code">
              <code>{`<Alert
  variant="success"
  title="Success"
  description="Your changes have been saved."
/>

<Alert
  variant="warning"
  title="Warning"
  dismissible
  onDismiss={() => console.log("Dismissed")}
/>`}</code>
            </pre>
          </section>

          <section className="button-doc-section">
            <h2>Props</h2>
            <div className="alert-doc-table-wrap">
              <table className="alert-doc-table">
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
                    <td>variant</td>
                    <td>AlertVariant</td>
                    <td>default</td>
                    <td>Visual style of the alert.</td>
                  </tr>
                  <tr>
                    <td>title</td>
                    <td>string</td>
                    <td>—</td>
                    <td>Optional alert heading.</td>
                  </tr>
                  <tr>
                    <td>description</td>
                    <td>ReactNode</td>
                    <td>—</td>
                    <td>Alert description content.</td>
                  </tr>
                  <tr>
                    <td>icon</td>
                    <td>ReactNode</td>
                    <td>Default icon</td>
                    <td>Custom icon element.</td>
                  </tr>
                  <tr>
                    <td>dismissible</td>
                    <td>boolean</td>
                    <td>false</td>
                    <td>Shows a close button.</td>
                  </tr>
                  <tr>
                    <td>onDismiss</td>
                    <td>() =&gt; void</td>
                    <td>—</td>
                    <td>Called when the alert is dismissed.</td>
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
            <Link href="/components/dropdown-menu">
              <span>Previous</span>
              <strong>Dropdown Menu</strong>
            </Link>
            <Link href="/components/toast">
              <span>Next</span>
              <strong>Toast</strong>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
