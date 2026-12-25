
"use client";

import * as React from "react";
import Link from "next/link";
import { Accordion, type AccordionType } from "@/components/ui/accordion";
import DocsSidebar from "@/components/docs/docs-sidebar";

const accordionItems = [
  {
    value: "getting-started",
    title: "Getting started",
    content: (
      <p>
        Start building your interface with Fakroun UI. Install the package,
        import the components you need, and customize them to match your
        project.
      </p>
    ),
  },
  {
    value: "installation",
    title: "How do I install Fakroun UI?",
    content: (
      <p>
        Use the Fakroun UI CLI to initialize your project and add the
        components you need. You can also copy the component source directly
        into your project.
      </p>
    ),
  },
  {
    value: "customization",
    title: "Can I customize the components?",
    content: (
      <p>
        Yes. Fakroun UI components are built to be customizable. You can
        change their styles, variants, sizes, and behavior to fit your
        application.
      </p>
    ),
  },
];

const disabledItems = [
  {
    value: "available",
    title: "Available section",
    content: <p>This section is available and can be opened.</p>,
  },
  {
    value: "disabled",
    title: "Disabled section",
    content: <p>This content cannot be opened.</p>,
    disabled: true,
  },
  {
    value: "another",
    title: "Another available section",
    content: <p>This section is also available.</p>,
  },
];

const componentCode = `import { Accordion } from "@/components/ui/accordion";

const items = [
  {
    value: "item-1",
    title: "Getting started",
    content: <p>Use this panel to share a concise answer or explanation.</p>,
  },
  {
    value: "item-2",
    title: "Installation",
    content: <p>Install the local CLI package before adding a component.</p>,
  },
];

export default function Example() {
  return <Accordion items={items} />;
}`;

const installationCode = `npx fakroun-ui add accordion`;

export default function AccordionPage() {
  const [type, setType] = React.useState<AccordionType>("single");
  const [collapsible, setCollapsible] = React.useState(true);
  const [showDisabled, setShowDisabled] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<"preview" | "code">(
    "preview"
  );
  const [copied, setCopied] = React.useState(false);

  const [playgroundValue, setPlaygroundValue] = React.useState<
    string | string[]
  >("getting-started");

  const handleTypeChange = (nextType: AccordionType) => {
    setType(nextType);
    setPlaygroundValue(
      nextType === "single" ? "getting-started" : ["getting-started"]
    );
  };

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const playgroundItems = showDisabled
    ? disabledItems
    : accordionItems;

  return (
    <div className="button-doc-layout">
      <DocsSidebar />

      <main className="button-doc-main">
        <div className="button-doc-content accordion-doc-content">
          <div className="button-doc-breadcrumb">
            <span>Components</span>
            <span>/</span>
            <span>Accordion</span>
          </div>

          <div className="button-doc-heading">
            <div className="button-doc-eyebrow">COMPONENTS</div>
            <h1>Accordion</h1>
            <p>
              A vertically stacked set of interactive headings that reveal
              or hide their associated content.
            </p>
          </div>

          <section className="button-doc-section">
            <h2>Installation</h2>
            <p>
              The CLI package is private. Follow the{" "}
              <a href="/installation">local installation guide</a> first.
            </p>

            <div className="accordion-doc-code">
              <div className="accordion-doc-code-top">
                <span>Terminal</span>
                <button onClick={() => copyCode(installationCode)}>
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>
              <pre>
                <code>{installationCode}</code>
              </pre>
            </div>

            <p className="accordion-doc-muted">
              Or create the component manually at{" "}
              <code>components/ui/accordion.tsx</code>.
            </p>
          </section>

          <section className="button-doc-section">
            <h2>Import</h2>
            <div className="accordion-doc-code">
              <div className="accordion-doc-code-top">
                <span>accordion.tsx</span>
                <button onClick={() => copyCode(
                  'import { Accordion } from "@/components/ui/accordion";'
                )}>
                  Copy
                </button>
              </div>
              <pre>
                <code>
                  {'import { Accordion } from "@/components/ui/accordion";'}
                </code>
              </pre>
            </div>
          </section>

          <section className="button-doc-section">
            <div className="accordion-doc-section-heading">
              <div>
                <h2>Playground</h2>
                <p>Explore the Accordion component and customize its behavior.</p>
              </div>
              <span className="accordion-doc-live">LIVE PREVIEW</span>
            </div>

            <div className="accordion-doc-playground">
              <div className="accordion-doc-controls">
                <div className="accordion-doc-control">
                  <label>Type</label>
                  <div className="accordion-doc-segmented">
                    <button
                      className={type === "single" ? "active" : ""}
                      onClick={() => handleTypeChange("single")}
                    >
                      Single
                    </button>
                    <button
                      className={type === "multiple" ? "active" : ""}
                      onClick={() => handleTypeChange("multiple")}
                    >
                      Multiple
                    </button>
                  </div>
                </div>

                <label className="accordion-doc-toggle">
                  <span>
                    <strong>Collapsible</strong>
                    <small>Allow closing the active item</small>
                  </span>
                  <input
                    type="checkbox"
                    checked={collapsible}
                    disabled={type === "multiple"}
                    onChange={(event) =>
                      setCollapsible(event.target.checked)
                    }
                  />
                </label>

                <label className="accordion-doc-toggle">
                  <span>
                    <strong>Disabled item</strong>
                    <small>Show a disabled accordion item</small>
                  </span>
                  <input
                    type="checkbox"
                    checked={showDisabled}
                    onChange={(event) => {
                      setShowDisabled(event.target.checked);
                      setPlaygroundValue(
                        type === "single"
                          ? "available"
                          : ["available"]
                      );
                    }}
                  />
                </label>
              </div>

              <div className="accordion-doc-preview">
                <div className="accordion-doc-tabs">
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
                  <div className="accordion-doc-preview-inner">
                    <Accordion
                      type={type}
                      items={playgroundItems}
                      value={playgroundValue}
                      onValueChange={setPlaygroundValue}
                      collapsible={collapsible}
                    />
                  </div>
                ) : (
                  <div className="accordion-doc-code accordion-doc-preview-code">
                    <div className="accordion-doc-code-top">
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

            <div className="accordion-doc-example">
              <div className="accordion-doc-example-heading">
                <h3>Single</h3>
                <p>Only one item can be open at a time.</p>
              </div>
              <div className="accordion-doc-example-preview">
                <Accordion items={accordionItems} type="single" />
              </div>
            </div>

            <div className="accordion-doc-example">
              <div className="accordion-doc-example-heading">
                <h3>Multiple</h3>
                <p>More than one item can be open at the same time.</p>
              </div>
              <div className="accordion-doc-example-preview">
                <Accordion
                  items={accordionItems}
                  type="multiple"
                  defaultValue={["getting-started", "installation"]}
                />
              </div>
            </div>

            <div className="accordion-doc-example">
              <div className="accordion-doc-example-heading">
                <h3>Non-collapsible</h3>
                <p>The active item cannot be closed by clicking it again.</p>
              </div>
              <div className="accordion-doc-example-preview">
                <Accordion
                  items={accordionItems}
                  type="single"
                  defaultValue="getting-started"
                  collapsible={false}
                />
              </div>
            </div>

            <div className="accordion-doc-example">
              <div className="accordion-doc-example-heading">
                <h3>Disabled item</h3>
                <p>Disabled items cannot be opened or focused.</p>
              </div>
              <div className="accordion-doc-example-preview">
                <Accordion items={disabledItems} />
              </div>
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Usage</h2>
            <p>Pass an array of items to the Accordion component.</p>

            <div className="accordion-doc-code">
              <div className="accordion-doc-code-top">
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
            <div className="accordion-doc-table-wrap">
              <table className="accordion-doc-table">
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
                    <td>AccordionItemData[]</td>
                    <td>—</td>
                    <td>Items rendered inside the accordion.</td>
                  </tr>
                  <tr>
                    <td>type</td>
                    <td>single | multiple</td>
                    <td>single</td>
                    <td>Controls how many items can be open.</td>
                  </tr>
                  <tr>
                    <td>value</td>
                    <td>string | string[]</td>
                    <td>—</td>
                    <td>Controlled open item value.</td>
                  </tr>
                  <tr>
                    <td>defaultValue</td>
                    <td>string | string[]</td>
                    <td>—</td>
                    <td>Initial open item value.</td>
                  </tr>
                  <tr>
                    <td>onValueChange</td>
                    <td>(value) =&gt; void</td>
                    <td>—</td>
                    <td>Called when the open items change.</td>
                  </tr>
                  <tr>
                    <td>collapsible</td>
                    <td>boolean</td>
                    <td>true</td>
                    <td>Allows closing the active single item.</td>
                  </tr>
                  <tr>
                    <td>itemClassName</td>
                    <td>string</td>
                    <td>—</td>
                    <td>Additional class for each item.</td>
                  </tr>
                  <tr>
                    <td>triggerClassName</td>
                    <td>string</td>
                    <td>—</td>
                    <td>Additional class for each trigger.</td>
                  </tr>
                  <tr>
                    <td>contentClassName</td>
                    <td>string</td>
                    <td>—</td>
                    <td>Additional class for each content panel.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Accordion item</h2>
            <p>Each item accepts the following properties:</p>
            <div className="accordion-doc-table-wrap">
              <table className="accordion-doc-table">
                <thead>
                  <tr>
                    <th>Prop</th>
                    <th>Type</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>value</td>
                    <td>string</td>
                    <td>Unique identifier for the item.</td>
                  </tr>
                  <tr>
                    <td>title</td>
                    <td>ReactNode</td>
                    <td>Content displayed in the trigger.</td>
                  </tr>
                  <tr>
                    <td>content</td>
                    <td>ReactNode</td>
                    <td>Content displayed when the item is open.</td>
                  </tr>
                  <tr>
                    <td>disabled</td>
                    <td>boolean</td>
                    <td>Prevents the item from being opened.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <div className="button-doc-footer-nav">
            <Link href="/components/tabs">
              <span>Previous</span>
              <strong>Tabs</strong>
            </Link>
            <Link href="/components/alert">
              <span>Next</span>
              <strong>Alert</strong>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
