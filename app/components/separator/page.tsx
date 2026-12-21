
"use client";

import * as React from "react";
import Link from "next/link";
import { useState } from "react";
import DocsSidebar from "@/components/docs/docs-sidebar";
import { Separator } from "@/components/ui/separator";

export default function SeparatorPage() {
  const [activeTab, setActiveTab] = useState<"preview" | "code">("preview");
  const [copied, setCopied] = useState(false);
  const [orientation, setOrientation] = useState<
    "horizontal" | "vertical"
  >("horizontal");
  const [decorative, setDecorative] = useState(true);

  const code = `import { Separator } from "@/components/ui/separator";

export default function Example() {
  return (
    <div>
      <p>Account settings</p>
      <Separator className="my-4" />
      <p>Privacy settings</p>
    </div>
  );
}`;

  const playgroundCode = `import { Separator } from "@/components/ui/separator";

<Separator
  orientation="${orientation}"
  decorative={${decorative}}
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
            <span>Separator</span>
          </div>

          <div className="button-doc-heading">
            <div className="button-doc-eyebrow">LAYOUT COMPONENTS</div>
            <h1>Separator</h1>
            <p>
              Visually or semantically separates content into distinct
              sections.
            </p>
          </div>

          <section className="button-doc-section">
            <h2>Installation</h2>
            <p>Copy the component into your project.</p>

            <div className="separator-doc-install">
              <div className="separator-doc-install-header">
                <span>Component</span>
                <button onClick={() => copyCode("components/ui/separator.tsx")}>
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>
              <code>components/ui/separator.tsx</code>
            </div>

            <div className="separator-doc-install">
              <div className="separator-doc-install-header">
                <span>Import</span>
                <button
                  onClick={() =>
                    copyCode(
                      'import { Separator } from "@/components/ui/separator";'
                    )
                  }
                >
                  Copy
                </button>
              </div>
              <code>
                import {"{"} Separator {"}"} from
                &quot;@/components/ui/separator&quot;;
              </code>
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Playground</h2>
            <p>Customize the separator and see the result.</p>

            <div className="separator-doc-playground">
              <div className="separator-doc-controls">
                <div className="separator-doc-control">
                  <label>Orientation</label>
                  <select
                    value={orientation}
                    onChange={(e) =>
                      setOrientation(
                        e.target.value as typeof orientation
                      )
                    }
                  >
                    <option value="horizontal">Horizontal</option>
                    <option value="vertical">Vertical</option>
                  </select>
                </div>

                <label className="separator-doc-toggle">
                  <input
                    type="checkbox"
                    checked={decorative}
                    onChange={(e) => setDecorative(e.target.checked)}
                  />
                  Decorative
                </label>
              </div>

              <div className="separator-doc-demo">
                <div className="separator-doc-demo-header">
                  <span>Preview</span>
                  <span>Interactive</span>
                </div>

                <div className="separator-doc-demo-content">
                  {orientation === "horizontal" ? (
                    <div className="separator-doc-sample">
                      <span>Account settings</span>
                      <Separator
                        orientation={orientation}
                        decorative={decorative}
                      />
                      <span>Privacy settings</span>
                    </div>
                  ) : (
                    <div className="separator-doc-sample separator-doc-sample-vertical">
                      <span>Profile</span>
                      <Separator
                        orientation={orientation}
                        decorative={decorative}
                      />
                      <span>Settings</span>
                      <Separator
                        orientation={orientation}
                        decorative={decorative}
                      />
                      <span>Help</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="separator-doc-code">
                <div className="separator-doc-code-header">
                  <div className="separator-doc-tabs">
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
                  <pre><code>{playgroundCode}</code></pre>
                ) : (
                  <div className="separator-doc-preview-note">
                    Change the orientation to see the separator in action.
                  </div>
                )}
              </div>
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Orientations</h2>
            <p>Use horizontal or vertical separators.</p>

            <div className="separator-doc-examples">
              <div className="separator-doc-example">
                <strong>Horizontal</strong>
                <p>First section</p>
                <Separator />
                <p>Second section</p>
              </div>

              <div className="separator-doc-example">
                <strong>Vertical</strong>
                <div className="separator-doc-vertical-example">
                  <span>Profile</span>
                  <Separator orientation="vertical" />
                  <span>Settings</span>
                  <Separator orientation="vertical" />
                  <span>Help</span>
                </div>
              </div>
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Usage</h2>
            <p>Import and use the Separator component in your project.</p>

            <div className="separator-doc-code">
              <div className="separator-doc-code-header">
                <span>Example.tsx</span>
                <button onClick={() => copyCode(code)}>
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>
              <pre><code>{code}</code></pre>
            </div>
          </section>

          <div className="button-doc-footer-nav">
            <Link href="/components/card">
              <span>Previous</span>
              <strong>Card</strong>
            </Link>
            <Link href="/components/aspect-ratio">
              <span>Next</span>
              <strong>Aspect Ratio</strong>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
