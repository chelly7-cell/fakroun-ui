"use client";

import * as React from "react";
import Link from "next/link";
import { useState } from "react";
import DocsSidebar from "@/components/docs/docs-sidebar";
import { RadioGroup } from "@/components/ui/radio-group";

const frameworkOptions = [
  {
    label: "Next.js",
    value: "nextjs",
    description: "The React framework for production.",
  },
  {
    label: "React",
    value: "react",
    description: "A library for building user interfaces.",
  },
  {
    label: "Vue",
    value: "vue",
    description: "The progressive JavaScript framework.",
  },
];

const simpleOptions = [
  { label: "Option one", value: "one" },
  { label: "Option two", value: "two" },
  { label: "Option three", value: "three" },
];

export default function RadioGroupPage() {
  const [selectedValue, setSelectedValue] = useState("nextjs");
  const [activeTab, setActiveTab] = useState<"preview" | "code">("preview");
  const [copied, setCopied] = useState(false);

  const [size, setSize] = useState<"sm" | "default" | "lg">("default");
  const [orientation, setOrientation] = useState<
    "vertical" | "horizontal"
  >("vertical");

  const [showDescription, setShowDescription] = useState(true);
  const [showError, setShowError] = useState(false);
  const [isDisabled, setIsDisabled] = useState(false);
  const [isRequired, setIsRequired] = useState(false);

  const code = `import { RadioGroup } from "@/components/ui/radio-group";

const options = [
  {
    label: "Next.js",
    value: "nextjs",
    description: "The React framework for production.",
  },
  {
    label: "React",
    value: "react",
    description: "A library for building user interfaces.",
  },
  {
    label: "Vue",
    value: "vue",
    description: "The progressive JavaScript framework.",
  },
];

export default function Example() {
  return (
    <RadioGroup
      label="Choose your framework"
      description="Select your preferred framework."
      options={options}
      defaultValue="nextjs"
    />
  );
}`;

  const playgroundCode = `import { RadioGroup } from "@/components/ui/radio-group";

<RadioGroup
  label="Choose your framework"
  ${showDescription ? 'description="Select your preferred framework."' : ""}
  size="${size}"
  orientation="${orientation}"
  ${isDisabled ? "disabled" : ""}
  ${isRequired ? "required" : ""}
  ${showError ? 'error="Please select an option."' : ""}
  options={options}
  defaultValue="nextjs"
/>`;

  const copyCode = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="button-doc-layout">
      <DocsSidebar />

      <main className="button-doc-main">
        <div className="button-doc-content">
          <div className="button-doc-breadcrumb">
            <Link href="/">Docs</Link>
            <span>/</span>
            <Link href="/components">Components</Link>
            <span>/</span>
            <span>Radio Group</span>
          </div>

          <div className="button-doc-heading">
            <div className="button-doc-eyebrow">FORM COMPONENTS</div>
            <h1>Radio Group</h1>
            <p>
              A set of selectable options where only one option can be
              selected at a time.
            </p>
          </div>

          <section className="button-doc-section">
            <h2>Installation</h2>
            <p>Copy the component into your project.</p>

            <div className="radio-group-doc-install">
              <div className="radio-group-doc-install-header">
                <span>Component</span>
                <button onClick={() => copyCode("components/ui/radio-group.tsx")}>
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>
              <code>components/ui/radio-group.tsx</code>
            </div>

            <div className="radio-group-doc-install">
              <div className="radio-group-doc-install-header">
                <span>Import</span>
                <button
                  onClick={() =>
                    copyCode(
                      'import { RadioGroup } from "@/components/ui/radio-group";'
                    )
                  }
                >
                  Copy
                </button>
              </div>
              <code>
                import {"{"} RadioGroup {"}"} from
                &quot;@/components/ui/radio-group&quot;;
              </code>
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Playground</h2>
            <p>Customize the radio group and see the result.</p>

            <div className="radio-group-doc-playground">
              <div className="radio-group-doc-controls">
                <div className="radio-group-doc-control">
                  <label>Size</label>
                  <select
                    value={size}
                    onChange={(event) =>
                      setSize(event.target.value as typeof size)
                    }
                  >
                    <option value="sm">Small</option>
                    <option value="default">Default</option>
                    <option value="lg">Large</option>
                  </select>
                </div>

                <div className="radio-group-doc-control">
                  <label>Orientation</label>
                  <select
                    value={orientation}
                    onChange={(event) =>
                      setOrientation(
                        event.target.value as typeof orientation
                      )
                    }
                  >
                    <option value="vertical">Vertical</option>
                    <option value="horizontal">Horizontal</option>
                  </select>
                </div>

                <label className="radio-group-doc-toggle">
                  <input
                    type="checkbox"
                    checked={showDescription}
                    onChange={(event) =>
                      setShowDescription(event.target.checked)
                    }
                  />
                  Description
                </label>

                <label className="radio-group-doc-toggle">
                  <input
                    type="checkbox"
                    checked={showError}
                    onChange={(event) => setShowError(event.target.checked)}
                  />
                  Error
                </label>

                <label className="radio-group-doc-toggle">
                  <input
                    type="checkbox"
                    checked={isDisabled}
                    onChange={(event) => setIsDisabled(event.target.checked)}
                  />
                  Disabled
                </label>

                <label className="radio-group-doc-toggle">
                  <input
                    type="checkbox"
                    checked={isRequired}
                    onChange={(event) => setIsRequired(event.target.checked)}
                  />
                  Required
                </label>
              </div>

              <div className="radio-group-doc-demo">
                <div className="radio-group-doc-demo-header">
                  <span>Preview</span>
                  <span>Interactive</span>
                </div>

                <div className="radio-group-doc-demo-content">
                  <RadioGroup
                    label="Choose your framework"
                    description={
                      showDescription
                        ? "Select your preferred framework."
                        : undefined
                    }
                    error={
                      showError ? "Please select an option." : undefined
                    }
                    size={size}
                    orientation={orientation}
                    disabled={isDisabled}
                    required={isRequired}
                    options={frameworkOptions}
                    value={selectedValue}
                    onValueChange={setSelectedValue}
                  />
                </div>
              </div>

              <div className="radio-group-doc-code">
                <div className="radio-group-doc-code-header">
                  <div className="radio-group-doc-tabs">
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

                  <button onClick={() => copyCode(playgroundCode)}>
                    {copied ? "Copied!" : "Copy"}
                  </button>
                </div>

                {activeTab === "code" ? (
                  <pre>
                    <code>{playgroundCode}</code>
                  </pre>
                ) : (
                  <div className="radio-group-doc-preview-note">
                    Select an option above to test the component.
                  </div>
                )}
              </div>
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Sizes</h2>
            <p>Three sizes to fit different interface needs.</p>

            <div className="radio-group-doc-example">
              <RadioGroup
                label="Small"
                size="sm"
                options={simpleOptions}
                defaultValue="one"
              />

              <RadioGroup
                label="Default"
                size="default"
                options={simpleOptions}
                defaultValue="two"
              />

              <RadioGroup
                label="Large"
                size="lg"
                options={simpleOptions}
                defaultValue="three"
              />
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Orientations</h2>
            <p>Display options vertically or horizontally.</p>

            <div className="radio-group-doc-example">
              <RadioGroup
                label="Vertical"
                orientation="vertical"
                options={simpleOptions}
                defaultValue="one"
              />

              <RadioGroup
                label="Horizontal"
                orientation="horizontal"
                options={simpleOptions}
                defaultValue="two"
              />
            </div>
          </section>

          <section className="button-doc-section">
            <h2>States</h2>
            <p>Different states for common form scenarios.</p>

            <div className="radio-group-doc-example">
              <RadioGroup
                label="Default"
                options={simpleOptions}
                defaultValue="one"
              />

              <RadioGroup
                label="Disabled group"
                options={simpleOptions}
                defaultValue="two"
                disabled
              />

              <RadioGroup
                label="With error"
                options={simpleOptions}
                error="Please select an option."
              />

              <RadioGroup
                label="Required"
                options={simpleOptions}
                required
              />

              <RadioGroup
                label="Individual disabled option"
                options={[
                  { label: "Available option", value: "available" },
                  {
                    label: "Unavailable option",
                    value: "unavailable",
                    disabled: true,
                  },
                  { label: "Another option", value: "another" },
                ]}
                defaultValue="available"
              />
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Usage</h2>
            <p>Import and use the RadioGroup component in your project.</p>

            <div className="radio-group-doc-code">
              <div className="radio-group-doc-code-header">
                <span>Example.tsx</span>
                <button onClick={() => copyCode(code)}>
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>
              <pre>
                <code>{code}</code>
              </pre>
            </div>
          </section>

          <div className="button-doc-footer-nav">
            <Link href="/components/select">
              <span>Previous</span>
              <strong>Select</strong>
            </Link>
            <Link href="/components/textarea">
              <span>Next</span>
              <strong>Textarea</strong>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}