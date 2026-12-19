
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import DocsSidebar from "@/components/docs/docs-sidebar";
import {
  Button,
  type ButtonSize,
  type ButtonVariant,
} from "@/components/ui/button";

const variants: ButtonVariant[] = [
  "default",
  "secondary",
  "outline",
  "ghost",
  "destructive",
  "link",
];

const sizes: ButtonSize[] = ["sm", "default", "lg", "icon"];

type IconName =
  | "arrow"
  | "plus"
  | "check"
  | "github"
  | "copy"
  | "sparkles"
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
    plus: (
      <>
        <path d="M12 5v14" />
        <path d="M5 12h14" />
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
    sparkles: (
      <>
        <path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" />
        <path d="m19 14 1.2 2.8L23 18l-2.8 1.2L19 22l-1.2-2.8L15 18l2.8-1.2L19 14Z" />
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

export default function ButtonDocumentationPage() {
  const [variant, setVariant] = useState<ButtonVariant>("default");
  const [size, setSize] = useState<ButtonSize>("default");
  const [disabled, setDisabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [leftIcon, setLeftIcon] = useState(false);
  const [rightIcon, setRightIcon] = useState(false);
  const [fullWidth, setFullWidth] = useState(false);
  const [activeTab, setActiveTab] = useState<"preview" | "code">("preview");
  const [copied, setCopied] = useState(false);

  const code = useMemo(() => {
    const props = [
      variant !== "default" ? `variant="${variant}"` : "",
      size !== "default" ? `size="${size}"` : "",
      disabled ? "disabled" : "",
      loading ? "loading" : "",
      leftIcon && !loading && size !== "icon"
        ? 'leftIcon={<PlusIcon />}'
        : "",
      rightIcon && !loading && size !== "icon"
        ? 'rightIcon={<ArrowIcon />}'
        : "",
      fullWidth ? "fullWidth" : "",
    ].filter(Boolean);

    const propString = props.length
      ? " " + props.join("\n      ")
      : "";

    if (size === "icon") {
      return `import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function Example() {
  return (
    <Button${propString}
      aria-label="Add item"
    >
      <Plus size={17} />
    </Button>
  );
}`;
    }

    return `import { Button } from "@/components/ui/button";
${leftIcon || rightIcon ? 'import { Plus, ArrowUpRight } from "lucide-react";\n' : ""}
export default function Example() {
  return (
    <Button${propString}>
      ${loading ? "" : `${leftIcon ? "<Plus size={15} /> " : ""}Continue${rightIcon ? " <ArrowUpRight size={15} />" : ""}`}
    </Button>
  );
}`;
  }, [
    variant,
    size,
    disabled,
    loading,
    leftIcon,
    rightIcon,
    fullWidth,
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
    setVariant("default");
    setSize("default");
    setDisabled(false);
    setLoading(false);
    setLeftIcon(false);
    setRightIcon(false);
    setFullWidth(false);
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
            <span>Button</span>
          </div>

          <div className="button-doc-heading">
            <div>
              <div className="button-doc-eyebrow">
                <span /> ACTIONS / 001
              </div>
              <h1>Button</h1>
              <p>
                A versatile button component for triggering actions,
                submitting forms, and navigating your application.
              </p>
            </div>

            <span className="button-doc-stable">
              <Icon name="check" size={12} />
              First component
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
                  Explore the button and customize its appearance.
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
                  <Button
                    variant={variant}
                    size={size}
                    disabled={disabled}
                    loading={loading}
                    fullWidth={fullWidth}
                    leftIcon={
                      leftIcon && !loading && size !== "icon" ? (
                        <Icon name="plus" size={15} />
                      ) : undefined
                    }
                    rightIcon={
                      rightIcon && !loading && size !== "icon" ? (
                        <Icon name="arrow" size={15} />
                      ) : undefined
                    }
                    aria-label={size === "icon" ? "Add item" : undefined}
                  >
                    {size === "icon" ? (
                      <Icon name="plus" size={17} />
                    ) : (
                      "Continue"
                    )}
                  </Button>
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
                <label>VARIANT</label>

                <div className="button-doc-options button-doc-variants">
                  {variants.map((item) => (
                    <button
                      type="button"
                      key={item}
                      className={variant === item ? "selected" : ""}
                      onClick={() => setVariant(item)}
                    >
                      {capitalize(item)}
                    </button>
                  ))}
                </div>
              </div>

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
                    className={loading ? "selected" : ""}
                    onClick={() => setLoading(!loading)}
                  >
                    Loading
                  </button>

                  <button
                    type="button"
                    className={fullWidth ? "selected" : ""}
                    onClick={() => setFullWidth(!fullWidth)}
                  >
                    Full width
                  </button>
                </div>
              </div>

              <div className="button-doc-control-group">
                <label>ICONS</label>

                <div className="button-doc-options">
                  <button
                    type="button"
                    className={leftIcon ? "selected" : ""}
                    onClick={() => setLeftIcon(!leftIcon)}
                    disabled={loading || size === "icon"}
                  >
                    Left icon
                  </button>

                  <button
                    type="button"
                    className={rightIcon ? "selected" : ""}
                    onClick={() => setRightIcon(!rightIcon)}
                    disabled={loading || size === "icon"}
                  >
                    Right icon
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section className="button-doc-section">
            <div className="button-doc-section-heading">
              <div>
                <h2>Variants</h2>
                <p>
                  Six visual styles for different interface needs.
                </p>
              </div>
            </div>

            <div className="button-doc-variants-grid">
              {variants.map((item) => (
                <div className="button-doc-variant-card" key={item}>
                  <div className="button-doc-variant-preview">
                    <Button
                      variant={item}
                      onClick={() => setVariant(item)}
                    >
                      {capitalize(item)}
                    </Button>
                  </div>

                  <div className="button-doc-variant-name">
                    <strong>{capitalize(item)}</strong>
                    <span>
                      {item === "default"
                        ? "Primary action"
                        : item === "destructive"
                          ? "Dangerous action"
                          : item === "link"
                            ? "Text navigation"
                            : item === "ghost"
                              ? "Minimal interaction"
                              : item === "outline"
                                ? "Subtle emphasis"
                                : "Secondary action"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="button-doc-section">
            <div className="button-doc-section-heading">
              <div>
                <h2>Sizes</h2>
                <p>
                  Choose the appropriate size for your interface.
                </p>
              </div>
            </div>

            <div className="button-doc-sizes">
              {sizes.map((item) => (
                <div className="button-doc-size-item" key={item}>
                  <Button
                    size={item}
                    onClick={() => setSize(item)}
                    aria-label={
                      item === "icon" ? "Add item" : undefined
                    }
                  >
                    {item === "icon" ? (
                      <Icon name="plus" size={16} />
                    ) : (
                      "Continue"
                    )}
                  </Button>

                  <span>
                    {item === "default" ? "Default" : capitalize(item)}
                  </span>
                </div>
              ))}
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
                <p>Copy the Button component into:</p>
                <code>components/ui/button.tsx</code>

                <p>Import it into your application:</p>

                <pre>
                  <code>
                    {'import { Button } from "@/components/ui/button";'}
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
