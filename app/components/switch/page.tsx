
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import DocsSidebar from "@/components/docs/docs-sidebar";
import {
  Switch,
  type SwitchSize,
} from "@/components/ui/switch";

const sizes: SwitchSize[] = ["sm", "default", "lg"];

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

type IconName =
  | "check"
  | "copy"
  | "code"
  | "eye"
  | "arrow"
  | "github"
  | "chevron";

function Icon({
  name,
  size = 16,
}: {
  name: IconName;
  size?: number;
}) {
  const paths: Record<IconName, React.ReactNode> = {
    check: <path d="m5 12 4 4L19 6" />,
    copy: (
      <>
        <rect x="8" y="8" width="13" height="13" rx="2" />
        <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
      </>
    ),
    code: (
      <>
        <path d="m16 18 6-6-6-6M8 6l-6 6 6 6m6-16-4 20" />
      </>
    ),
    eye: (
      <>
        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),
    arrow: (
      <>
        <path d="M7 17 17 7" />
        <path d="M7 7h10v10" />
      </>
    ),
    github: (
      <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
    ),
    chevron: <path d="m9 18 6-6-6-6" />,
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

export default function SwitchDocumentationPage() {
  const [size, setSize] = useState<SwitchSize>("default");
  const [checked, setChecked] = useState(true);
  const [disabled, setDisabled] = useState(false);
  const [required, setRequired] = useState(false);
  const [showDescription, setShowDescription] = useState(true);
  const [showError, setShowError] = useState(false);
  const [activeTab, setActiveTab] = useState<"preview" | "code">("preview");
  const [copied, setCopied] = useState(false);

  const code = useMemo(() => {
    const props = [
      size !== "default" ? `size="${size}"` : "",
      disabled ? "disabled" : "",
      required ? "required" : "",
      checked ? "defaultChecked" : "",
      showDescription
        ? 'description="Receive notifications about your account."'
        : "",
      showError ? 'error="This setting is required."' : "",
    ].filter(Boolean);

    const propString = props.length
      ? "\n      " + props.join("\n      ")
      : "";

    return `import { Switch } from "@/components/ui/switch";

export default function Example() {
  return (
    <Switch
      label="Enable notifications"${propString}
    />
  );
}`;
  }, [
    size,
    disabled,
    required,
    checked,
    showDescription,
    showError,
  ]);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  function resetPlayground() {
    setSize("default");
    setChecked(true);
    setDisabled(false);
    setRequired(false);
    setShowDescription(true);
    setShowError(false);
    setActiveTab("preview");
  }

  return (
    <main className="button-doc-page">
      {/* Header */}

      <header className="button-doc-header">
        <Link href="/" className="button-doc-brand">
          <span className="button-doc-logo">f</span>
          <span>
            fakroun<span>.</span>ui
          </span>
        </Link>

        <div className="button-doc-header-links">
          <Link href="/components" className="button-doc-header-active">
            Components
          </Link>
          <Link href="/docs">Documentation</Link>
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
          >
            <Icon name="github" size={17} />
            GitHub
          </a>
        </div>

        <span className="button-doc-version">v0.1.0</span>
      </header>

      <div className="button-doc-layout">
        <DocsSidebar />

        <div className="button-doc-content">
          {/* Breadcrumb */}

          <div className="button-doc-breadcrumb">
            <Link href="/components">Components</Link>
            <Icon name="chevron" size={13} />
            <span>Switch</span>
          </div>

          {/* Heading */}

          <div className="button-doc-heading">
            <div>
              <div className="button-doc-eyebrow">
                <span /> FORMS / 003
              </div>
              <h1>Switch</h1>
              <p>
                A control that allows users to toggle a setting
                between two states: on and off.
              </p>
            </div>

            <span className="button-doc-stable">
              <Icon name="check" size={12} />
              Available
            </span>
          </div>

          <div className="button-doc-meta">
            <span>React</span>
            <i />
            <span>TypeScript</span>
            <i />
            <span>Accessible</span>
            <i />
            <span>Customizable</span>
          </div>

          {/* Preview */}

          <section className="button-doc-section">
            <div className="button-doc-section-heading">
              <div>
                <h2>Preview</h2>
                <p>
                  Explore the switch and customize its appearance.
                </p>
              </div>

              <button
                type="button"
                className="button-doc-reset"
                onClick={resetPlayground}
              >
                Reset playground
              </button>
            </div>

            <div className="button-doc-playground">
              <div className="button-doc-playground-top">
                <div className="button-doc-tabs">
                  <button
                    type="button"
                    className={activeTab === "preview" ? "active" : ""}
                    onClick={() => setActiveTab("preview")}
                  >
                    <Icon name="eye" size={14} />
                    Preview
                  </button>

                  <button
                    type="button"
                    className={activeTab === "code" ? "active" : ""}
                    onClick={() => setActiveTab("code")}
                  >
                    <Icon name="code" size={14} />
                    Code
                  </button>
                </div>

                <span className="button-doc-preview-label">
                  LIVE PLAYGROUND
                </span>
              </div>

              {activeTab === "preview" ? (
                <div className="button-doc-preview-area">
                  <div className="switch-doc-preview">
                    <Switch
                      label="Enable notifications"
                      description={
                        showDescription
                          ? "Receive updates and notifications about your account."
                          : undefined
                      }
                      size={size}
                      checked={checked}
                      onChange={(event) =>
                        setChecked(event.target.checked)
                      }
                      disabled={disabled}
                      required={required}
                      error={
                        showError
                          ? "This setting is required."
                          : undefined
                      }
                    />
                  </div>
                </div>
              ) : (
                <div className="button-doc-code-preview">
                  <pre>
                    <code>{code}</code>
                  </pre>
                </div>
              )}

              <div className="button-doc-playground-footer">
                <span>
                  <span className="button-doc-live-dot" />
                  Interactive preview
                </span>

                <button type="button" onClick={copyCode}>
                  {copied ? (
                    <Icon name="check" size={14} />
                  ) : (
                    <Icon name="copy" size={14} />
                  )}
                  {copied ? "Copied" : "Copy code"}
                </button>
              </div>
            </div>
          </section>

          {/* Customize */}

          <section className="button-doc-section">
            <div className="button-doc-section-heading">
              <div>
                <h2>Customize</h2>
                <p>
                  Change the properties to see the result instantly.
                </p>
              </div>
            </div>

            <div className="button-doc-controls">
              <div className="button-doc-control-group">
                <label>SIZE</label>

                <div className="button-doc-options">
                  {sizes.map((item) => (
                    <button
                      type="button"
                      key={item}
                      className={size === item ? "selected" : ""}
                      onClick={() => setSize(item)}
                    >
                      {capitalize(item)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="button-doc-control-group">
                <label>STATES</label>

                <div className="button-doc-options">
                  <button
                    type="button"
                    className={disabled ? "selected" : ""}
                    onClick={() => setDisabled(!disabled)}
                  >
                    Disabled
                  </button>

                  <button
                    type="button"
                    className={required ? "selected" : ""}
                    onClick={() => setRequired(!required)}
                  >
                    Required
                  </button>

                  <button
                    type="button"
                    className={showError ? "selected" : ""}
                    onClick={() => setShowError(!showError)}
                  >
                    Error
                  </button>
                </div>
              </div>

              <div className="button-doc-control-group">
                <label>CONTENT</label>

                <div className="button-doc-options">
                  <button
                    type="button"
                    className={showDescription ? "selected" : ""}
                    onClick={() =>
                      setShowDescription(!showDescription)
                    }
                  >
                    Description
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Sizes */}

          <section className="button-doc-section">
            <div className="button-doc-section-heading">
              <div>
                <h2>Sizes</h2>
                <p>
                  Three sizes for different interface requirements.
                </p>
              </div>
            </div>

            <div className="switch-doc-sizes">
              {sizes.map((item) => (
                <div className="switch-doc-size-item" key={item}>
                  <Switch
                    size={item}
                    label={`${capitalize(item)} switch`}
                    defaultChecked={item === "default"}
                  />
                  <span>{capitalize(item)}</span>
                </div>
              ))}
            </div>
          </section>

          {/* States */}

          <section className="button-doc-section">
            <div className="button-doc-section-heading">
              <div>
                <h2>States</h2>
                <p>
                  Different states for different interaction scenarios.
                </p>
              </div>
            </div>

            <div className="switch-doc-states">
              <div>
                <Switch label="Turn off notifications" />
                <span>Off</span>
              </div>

              <div>
                <Switch label="Enable notifications" defaultChecked />
                <span>On</span>
              </div>

              <div>
                <Switch label="Disabled switch" disabled />
                <span>Disabled off</span>
              </div>

              <div>
                <Switch
                  label="Disabled active"
                  disabled
                  defaultChecked
                />
                <span>Disabled on</span>
              </div>

              <div>
                <Switch
                  label="Required setting"
                  error="This setting is required."
                />
                <span>Error</span>
              </div>
            </div>
          </section>

          {/* Installation */}

          <section className="button-doc-section button-doc-installation">
            <div className="button-doc-section-heading">
              <div>
                <h2>Installation</h2>
                <p>Add the component to your project.</p>
              </div>
            </div>

            <div className="button-doc-install-card">
              <div className="button-doc-install-header">
                <span>MANUAL INSTALLATION</span>
                <span>TSX</span>
              </div>

              <div className="button-doc-install-body">
                <p>Copy the Switch component into:</p>
                <code>components/ui/switch.tsx</code>

                <p>Import it into your application:</p>

                <pre>
                  <code>
                    {'import { Switch } from "@/components/ui/switch";'}
                  </code>
                </pre>
              </div>
            </div>
          </section>

          {/* Usage */}

          <section className="switch-doc-usage button-doc-usage">
            <div>
              <span className="button-doc-eyebrow">
                NEXT IN THE LIBRARY
              </span>
              <h2>Make interfaces interactive.</h2>
              <p>
                Continue exploring the Fakroun UI component collection.
              </p>
            </div>

            <Link href="/components" className="button-doc-back">
              All components
              <Icon name="arrow" size={14} />
            </Link>
          </section>

          {/* Footer */}

          <footer className="button-doc-footer">
            <Link href="/" className="button-doc-footer-brand">
              fakroun<span>.</span>ui
            </Link>
            <span>Built with intention. © 2026 Fakroun UI.</span>
          </footer>
        </div>
      </div>
    </main>
  );
}
