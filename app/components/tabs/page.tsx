
"use client";

import * as React from "react";
import Link from "next/link";
import { useState } from "react";
import DocsSidebar from "@/components/docs/docs-sidebar";
import { Tabs, type TabItem } from "@/components/ui/tabs";

const exampleItems: TabItem[] = [
  {
    label: "Overview",
    value: "overview",
    content: (
      <div className="tabs-doc-panel-content">
        <h3>Overview</h3>
        <p>
          Welcome to your dashboard. Here you can manage your projects and
          monitor your activity.
        </p>
      </div>
    ),
  },
  {
    label: "Analytics",
    value: "analytics",
    content: (
      <div className="tabs-doc-panel-content">
        <h3>Analytics</h3>
        <p>
          Track your performance, view statistics and understand your
          progress.
        </p>
      </div>
    ),
  },
  {
    label: "Settings",
    value: "settings",
    content: (
      <div className="tabs-doc-panel-content">
        <h3>Settings</h3>
        <p>Customize your preferences and manage your account settings.</p>
      </div>
    ),
  },
];

const simpleItems: TabItem[] = [
  {
    label: "Account",
    value: "account",
    content: <p>Manage your account information.</p>,
  },
  {
    label: "Password",
    value: "password",
    content: <p>Update your password and security settings.</p>,
  },
  {
    label: "Notifications",
    value: "notifications",
    content: <p>Configure your notification preferences.</p>,
  },
];

export default function TabsPage() {
  const [activeTab, setActiveTab] = useState<"preview" | "code">("preview");
  const [copied, setCopied] = useState(false);

  const [variant, setVariant] = useState<
    "default" | "underline" | "pills"
  >("default");

  const [size, setSize] = useState<"sm" | "default" | "lg">("default");
  const [selectedValue, setSelectedValue] = useState("overview");
  const [showDisabled, setShowDisabled] = useState(false);

  const playgroundItems: TabItem[] = [
    ...exampleItems,
    ...(showDisabled
      ? [
          {
            label: "Disabled",
            value: "disabled",
            content: <p>This tab is disabled.</p>,
            disabled: true,
          },
        ]
      : []),
  ];

  const code = `import { Tabs } from "@/components/ui/tabs";

const items = [
  {
    label: "Overview",
    value: "overview",
    content: <p>Overview content.</p>,
  },
  {
    label: "Analytics",
    value: "analytics",
    content: <p>Analytics content.</p>,
  },
  {
    label: "Settings",
    value: "settings",
    content: <p>Settings content.</p>,
  },
];

export default function Example() {
  return (
    <Tabs
      items={items}
      defaultValue="overview"
    />
  );
}`;

  const playgroundCode = `import { Tabs } from "@/components/ui/tabs";

<Tabs
  items={items}
  variant="${variant}"
  size="${size}"
  defaultValue="overview"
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
            <span>Tabs</span>
          </div>

          <div className="button-doc-heading">
            <div className="button-doc-eyebrow">NAVIGATION COMPONENTS</div>
            <h1>Tabs</h1>
            <p>
              Organizes content into multiple panels, allowing users to
              navigate between related sections.
            </p>
          </div>

          <section className="button-doc-section">
            <h2>Installation</h2>
            <p>Copy the component into your project.</p>

            <div className="tabs-doc-install">
              <div className="tabs-doc-install-header">
                <span>Component</span>
                <button onClick={() => copyCode("components/ui/tabs.tsx")}>
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>
              <code>components/ui/tabs.tsx</code>
            </div>

            <div className="tabs-doc-install">
              <div className="tabs-doc-install-header">
                <span>Import</span>
                <button
                  onClick={() =>
                    copyCode(
                      'import { Tabs } from "@/components/ui/tabs";'
                    )
                  }
                >
                  Copy
                </button>
              </div>
              <code>
                import {"{"} Tabs {"}"} from &quot;@/components/ui/tabs&quot;;
              </code>
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Playground</h2>
            <p>Customize the tabs and see the result.</p>

            <div className="tabs-doc-playground">
              <div className="tabs-doc-controls">
                <div className="tabs-doc-control">
                  <label>Variant</label>
                  <select
                    value={variant}
                    onChange={(event) =>
                      setVariant(event.target.value as typeof variant)
                    }
                  >
                    <option value="default">Default</option>
                    <option value="underline">Underline</option>
                    <option value="pills">Pills</option>
                  </select>
                </div>

                <div className="tabs-doc-control">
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

                <label className="tabs-doc-toggle">
                  <input
                    type="checkbox"
                    checked={showDisabled}
                    onChange={(event) =>
                      setShowDisabled(event.target.checked)
                    }
                  />
                  Disabled tab
                </label>
              </div>

              <div className="tabs-doc-demo">
                <div className="tabs-doc-demo-header">
                  <span>Preview</span>
                  <span>Interactive</span>
                </div>

                <div className="tabs-doc-demo-content">
                  <Tabs
                    items={playgroundItems}
                    variant={variant}
                    size={size}
                    value={selectedValue}
                    onValueChange={setSelectedValue}
                  />
                </div>
              </div>

              <div className="tabs-doc-code">
                <div className="tabs-doc-code-header">
                  <div className="tabs-doc-tabs">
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
                  <div className="tabs-doc-preview-note">
                    Select a tab and change its appearance using the controls.
                  </div>
                )}
              </div>
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Variants</h2>
            <p>Three styles for different interface needs.</p>

            <div className="tabs-doc-example">
              <div>
                <span className="tabs-doc-example-label">Default</span>
                <Tabs
                  items={simpleItems}
                  variant="default"
                  defaultValue="account"
                />
              </div>

              <div>
                <span className="tabs-doc-example-label">Underline</span>
                <Tabs
                  items={simpleItems}
                  variant="underline"
                  defaultValue="password"
                />
              </div>

              <div>
                <span className="tabs-doc-example-label">Pills</span>
                <Tabs
                  items={simpleItems}
                  variant="pills"
                  defaultValue="notifications"
                />
              </div>
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Sizes</h2>
            <p>Choose a size that fits your interface.</p>

            <div className="tabs-doc-example">
              {(["sm", "default", "lg"] as const).map((item) => (
                <div key={item}>
                  <span className="tabs-doc-example-label">
                    {item === "sm"
                      ? "Small"
                      : item === "lg"
                        ? "Large"
                        : "Default"}
                  </span>
                  <Tabs
                    items={simpleItems}
                    size={item}
                    defaultValue="account"
                  />
                </div>
              ))}
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Disabled tabs</h2>
            <p>Disable individual tabs when they are unavailable.</p>

            <Tabs
              items={[
                {
                  label: "Available",
                  value: "available",
                  content: <p>This tab is available.</p>,
                },
                {
                  label: "Disabled",
                  value: "disabled",
                  content: <p>This content cannot be selected.</p>,
                  disabled: true,
                },
                {
                  label: "Another tab",
                  value: "another",
                  content: <p>Another available tab.</p>,
                },
              ]}
              defaultValue="available"
            />
          </section>

          <section className="button-doc-section">
            <h2>Usage</h2>
            <p>Import and use Tabs in your project.</p>

            <div className="tabs-doc-code">
              <div className="tabs-doc-code-header">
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
            <Link href="/components/aspect-ratio">
              <span>Previous</span>
              <strong>Aspect Ratio</strong>
            </Link>
            <Link href="/components/accordion">
              <span>Next</span>
              <strong>Accordion</strong>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
