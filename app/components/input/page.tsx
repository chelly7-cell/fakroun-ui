
"use client";

import { useState } from "react";
import { Input, type InputSize } from "@/components/ui/input";
import DocsSidebar from "@/components/docs/docs-sidebar";
import { ComponentPreview } from "@/components/docs/component-doc-primitives";
function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="11" cy="11" r="7" />
      <path d="m16 16 4 4" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

export default function InputPage() {
  const [size, setSize] = useState<InputSize>("default");
  const [disabled, setDisabled] = useState(false);
  const [withLabel, setWithLabel] = useState(true);
  const [withDescription, setWithDescription] = useState(false);
  const [withError, setWithError] = useState(false);
  const [withIcon, setWithIcon] = useState(false);
  const [value, setValue] = useState("");

  const generatedCode = `<Input
  ${withLabel ? 'label="Email address"' : ""}
  placeholder="name@example.com"
  size="${size}"
  ${disabled ? "disabled" : ""}
  ${withDescription ? 'description="We will never share your email."' : ""}
  ${withError ? 'error="Please enter a valid email address."' : ""}
  ${withIcon ? "leftElement={<MailIcon />}" : ""}
 />`;

  return (
    <main className="input-docs">
      <DocsSidebar />
      

      

      <section className="input-main">
        <header className="input-topbar">
          <div className="input-breadcrumb">
            Components <span>/</span> Input
          </div>
          <span className="input-version">v0.1.0</span>
        </header>

        <div className="input-content">
          <div className="input-eyebrow">
            <span className="input-eyebrow-dot" />
            COMPONENTS / FORMS
          </div>

          <h1>Input</h1>
          <p className="input-intro">
            A flexible input field for collecting user information.
            Includes labels, descriptions, validation states and icons.
          </p>

          <div className="input-meta">
            <span>Accessible</span>
            <span>Customizable</span>
            <span>TypeScript</span>
          </div>

          <section className="input-section">
            <div className="input-section-heading">
              <div>
                <h2>Playground</h2>
                <p>Customize the component and preview the result.</p>
              </div>
              <span className="input-live-label">LIVE PREVIEW</span>
            </div>

            <div className="input-playground">
              <div className="input-preview">
                <ComponentPreview
                  label="Input playground"
                  preview={
                    <div className="input-preview-inner">
                      <Input
                        label={withLabel ? "Email address" : undefined}
                        placeholder="name@example.com"
                        size={size}
                        disabled={disabled}
                        description={
                          withDescription
                            ? "We will never share your email."
                            : undefined
                        }
                        error={
                          withError
                            ? "Please enter a valid email address."
                            : undefined
                        }
                        leftElement={withIcon ? <MailIcon /> : undefined}
                        value={value}
                        onChange={(event) => setValue(event.target.value)}
                      />
                    </div>
                  }
                  code={generatedCode}
                />
              </div>

              <div className="input-controls">
                <div className="input-control-group">
                  <label>Size</label>
                  <div className="input-segmented">
                    {(["sm", "default", "lg"] as InputSize[]).map((item) => (
                      <button
                        key={item}
                        className={size === item ? "selected" : ""}
                        onClick={() => setSize(item)}
                      >
                        {item === "default" ? "Default" : item.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="input-control-group">
                  <label>Options</label>
                  <div className="input-toggle-list">
                    {[
                      ["Label", withLabel, setWithLabel],
                      ["Description", withDescription, setWithDescription],
                      ["Error state", withError, setWithError],
                      ["Leading icon", withIcon, setWithIcon],
                      ["Disabled", disabled, setDisabled],
                    ].map(([label, checked, setter]) => (
                      <label className="input-toggle" key={String(label)}>
                        <span>{String(label)}</span>
                        <input
                          type="checkbox"
                          checked={Boolean(checked)}
                          onChange={(event) =>
                            (setter as (value: boolean) => void)(
                              event.target.checked
                            )
                          }
                        />
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>

          </section>

          <section className="input-section">
            <h2>Examples</h2>
            <p className="input-section-description">
              Common input patterns for your application.
            </p>

            <div className="input-examples">
              <div className="input-example">
                <span className="input-example-title">Default</span>
                <Input placeholder="Enter your name" />
              </div>

              <div className="input-example">
                <span className="input-example-title">With label</span>
                <Input label="Full name" placeholder="John Doe" />
              </div>

              <div className="input-example">
                <span className="input-example-title">With description</span>
                <Input
                  label="Username"
                  placeholder="johndoe"
                  description="Your public username."
                />
              </div>

              <div className="input-example">
                <span className="input-example-title">With error</span>
                <Input
                  label="Email"
                  placeholder="name@example.com"
                  error="Please enter a valid email address."
                  defaultValue="invalid-email"
                />
              </div>

              <div className="input-example">
                <span className="input-example-title">With leading icon</span>
                <Input
                  placeholder="Search components..."
                  leftElement={<SearchIcon />}
                />
              </div>

              <div className="input-example">
                <span className="input-example-title">Disabled</span>
                <Input
                  placeholder="This field is disabled"
                  disabled
                />
              </div>

              <div className="input-example">
                <span className="input-example-title">Required</span>
                <Input
                  label="Email address"
                  placeholder="name@example.com"
                  required
                />
              </div>

              <div className="input-example">
                <span className="input-example-title">Large</span>
                <Input size="lg" placeholder="Large input" />
              </div>
            </div>
          </section>

          <section className="input-section">
            <h2>API Reference</h2>
            <p className="input-section-description">
              Input extends the native HTML input attributes.
            </p>

            <div className="input-api-table">
              <div className="input-api-row input-api-head">
                <span>Prop</span>
                <span>Type</span>
                <span>Default</span>
              </div>
              {[
                ["label", "string", "—"],
                ["description", "string", "—"],
                ["error", "string", "—"],
                ["size", '"sm" | "default" | "lg"', '"default"'],
                ["leftElement", "ReactNode", "—"],
                ["rightElement", "ReactNode", "—"],
                ["disabled", "boolean", "false"],
                ["required", "boolean", "false"],
              ].map(([name, type, defaultValue]) => (
                <div className="input-api-row" key={name}>
                  <code>{name}</code>
                  <code>{type}</code>
                  <span>{defaultValue}</span>
                </div>
              ))}
            </div>
          </section>

          <footer className="input-footer">
            <span>Fakroun UI</span>
            <span>Designed for developers.</span>
          </footer>
        </div>
      </section>
    </main>
  );
}
