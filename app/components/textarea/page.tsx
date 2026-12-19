
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import DocsSidebar from "@/components/docs/docs-sidebar";
import {
  Textarea,
  type TextareaSize,
  type TextareaResize,
} from "@/components/ui/textarea";

const sizes: TextareaSize[] = ["sm", "default", "lg"];

const resizeOptions: TextareaResize[] = [
  "none",
  "vertical",
  "horizontal",
  "both",
];

type IconName =
  | "arrow"
  | "check"
  | "github"
  | "copy"
  | "code"
  | "eye"
  | "chevron";

function Icon({
  name,
  size = 16,
}: {
  name: IconName;
  size?: number;
}) {
  const paths: Record<IconName, React.ReactNode> = {
    arrow: (
      <>
        <path d="M7 17 17 7" />
        <path d="M7 7h10v10" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    github: (
      <>
        <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
      </>
    ),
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

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export default function TextareaDocumentationPage() {
  const [size, setSize] = useState<TextareaSize>("default");
  const [resize, setResize] = useState<TextareaResize>("vertical");
  const [disabled, setDisabled] = useState(false);
  const [required, setRequired] = useState(false);
  const [showCount, setShowCount] = useState(false);
  const [showError, setShowError] = useState(false);
  const [showDescription, setShowDescription] = useState(true);
  const [activeTab, setActiveTab] = useState<"preview" | "code">("preview");
  const [copied, setCopied] = useState(false);
  const [value, setValue] = useState(
    "Textarea is a flexible input for longer text content."
  );

  const maxLength = 200;

  const code = useMemo(() => {
    const props = [
      size !== "default" ? `size="${size}"` : "",
      resize !== "vertical" ? `resize="${resize}"` : "",
      disabled ? "disabled" : "",
      required ? "required" : "",
      showCount ? "showCount" : "",
      showError ? 'error="This field is required."' : "",
      showDescription
        ? 'description="Share more details about your request."'
        : "",
      `maxLength={${maxLength}}`,
    ].filter(Boolean);

    const propString = props.length
      ? "\n      " + props.join("\n      ")
      : "";

    return `import { Textarea } from "@/components/ui/textarea";

export default function Example() {
  return (
    <Textarea
      label="Message"${propString}
      placeholder="Write your message..."
      rows={4}
    />
  );
}`;
  }, [
    size,
    resize,
    disabled,
    required,
    showCount,
    showError,
    showDescription,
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
    setResize("vertical");
    setDisabled(false);
    setRequired(false);
    setShowCount(false);
    setShowError(false);
    setShowDescription(true);
    setValue("Textarea is a flexible input for longer text content.");
    setActiveTab("preview");
  }

  return (
    <main className="button-doc-page">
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
          <div className="button-doc-breadcrumb">
            <Link href="/components">Components</Link>
            <Icon name="chevron" size={13} />
            <span>Textarea</span>
          </div>

          <div className="button-doc-heading">
            <div>
              <div className="button-doc-eyebrow">
                <span /> FORMS / 003
              </div>
              <h1>Textarea</h1>
              <p>
                A flexible textarea component for collecting longer
                text input, messages, descriptions, and feedback.
              </p>
            </div>

            <span className="button-doc-stable">
              <Icon name="check" size={12} />
              Ready to use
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

          <section className="button-doc-section">
            <div className="button-doc-section-heading">
              <div>
                <h2>Preview</h2>
                <p>
                  Explore the textarea and customize its appearance.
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
                <div
                  className="button-doc-preview-area"
                  style={{
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <div style={{ width: "100%", maxWidth: 460 }}>
                    <Textarea
                      label="Your message"
                      placeholder="Write your message..."
                      description={
                        showDescription
                          ? "Share more details about your request."
                          : undefined
                      }
                      error={
                        showError
                          ? "This field is required."
                          : undefined
                      }
                      size={size}
                      resize={resize}
                      disabled={disabled}
                      required={required}
                      showCount={showCount}
                      maxLength={maxLength}
                      rows={4}
                      value={value}
                      onChange={(event) => setValue(event.target.value)}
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
                <label>RESIZE</label>

                <div className="button-doc-options">
                  {resizeOptions.map((item) => (
                    <button
                      type="button"
                      key={item}
                      className={resize === item ? "selected" : ""}
                      onClick={() => setResize(item)}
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
                <label>FEATURES</label>

                <div className="button-doc-options">
                  <button
                    type="button"
                    className={showCount ? "selected" : ""}
                    onClick={() => setShowCount(!showCount)}
                  >
                    Character count
                  </button>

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

          <section className="button-doc-section">
            <div className="button-doc-section-heading">
              <div>
                <h2>Sizes</h2>
                <p>
                  Three sizes designed for different interface needs.
                </p>
              </div>
            </div>

            <div
              className="button-doc-sizes"
              style={{
                alignItems: "stretch",
                flexDirection: "column",
                gap: 24,
              }}
            >
              {sizes.map((item) => (
                <div
                  className="button-doc-size-item"
                  key={item}
                  style={{
                    width: "100%",
                    alignItems: "stretch",
                  }}
                >
                  <div style={{ width: "100%", maxWidth: 460 }}>
                    <Textarea
                      size={item}
                      label={`${capitalize(item)} textarea`}
                      placeholder="Write something..."
                      resize="none"
                      rows={3}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="button-doc-section">
            <div className="button-doc-section-heading">
              <div>
                <h2>States</h2>
                <p>
                  Handle different input states in your application.
                </p>
              </div>
            </div>

            <div
              className="button-doc-sizes"
              style={{
                alignItems: "stretch",
                flexDirection: "column",
                gap: 24,
              }}
            >
              <div style={{ width: "100%", maxWidth: 460 }}>
                <Textarea
                  label="Default"
                  placeholder="Write your message..."
                  description="This is a default textarea."
                  resize="none"
                  rows={3}
                />
              </div>

              <div style={{ width: "100%", maxWidth: 460 }}>
                <Textarea
                  label="Required field"
                  placeholder="Your message..."
                  required
                  resize="none"
                  rows={3}
                />
              </div>

              <div style={{ width: "100%", maxWidth: 460 }}>
                <Textarea
                  label="With error"
                  placeholder="Your message..."
                  error="This field is required."
                  resize="none"
                  rows={3}
                />
              </div>

              <div style={{ width: "100%", maxWidth: 460 }}>
                <Textarea
                  label="Disabled"
                  value="This textarea is currently disabled."
                  disabled
                  resize="none"
                  rows={3}
                />
              </div>
            </div>
          </section>

          <section className="button-doc-section">
            <div className="button-doc-section-heading">
              <div>
                <h2>Character counter</h2>
                <p>
                  Display the current character count and maximum length.
                </p>
              </div>
            </div>

            <div style={{ width: "100%", maxWidth: 460 }}>
              <Textarea
                label="Description"
                placeholder="Write a short description..."
                description="Keep your description under 200 characters."
                showCount
                maxLength={200}
                rows={4}
              />
            </div>
          </section>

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
                <p>Copy the Textarea component into:</p>
                <code>components/ui/textarea.tsx</code>

                <p>Import it into your application:</p>

                <pre>
                  <code>
                    {'import { Textarea } from "@/components/ui/textarea";'}
                  </code>
                </pre>
              </div>
            </div>
          </section>

          <section className="button-doc-usage">
            <div>
              <span className="button-doc-eyebrow">
                NEXT IN THE LIBRARY
              </span>
              <h2>Ready for the next component?</h2>
              <p>
                Continue exploring the Fakroun UI component collection.
              </p>
            </div>

            <Link href="/components" className="button-doc-back">
              All components
              <Icon name="arrow" size={14} />
            </Link>
          </section>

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
