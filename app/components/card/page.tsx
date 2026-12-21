
"use client";

import * as React from "react";
import Link from "next/link";
import { useState } from "react";
import DocsSidebar from "@/components/docs/docs-sidebar";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";

export default function CardPage() {
  const [activeTab, setActiveTab] = useState<"preview" | "code">("preview");
  const [copied, setCopied] = useState(false);
  const [variant, setVariant] = useState<"default" | "outline" | "ghost">("default");
  const [padding, setPadding] = useState<"none" | "sm" | "default" | "lg">("default");
  const [showHeader, setShowHeader] = useState(true);
  const [showDescription, setShowDescription] = useState(true);
  const [showFooter, setShowFooter] = useState(true);

  const code = `import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";

export default function Example() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Welcome back</CardTitle>
        <CardDescription>
          Your dashboard is ready.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <p>Here is your card content.</p>
      </CardContent>

      <CardFooter>
        <button>Continue</button>
      </CardFooter>
    </Card>
  );
}`;

  const playgroundCode = `import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";

<Card variant="${variant}" padding="${padding}">
  ${
    showHeader
      ? `<CardHeader>
    <CardTitle>Welcome back</CardTitle>
    ${showDescription ? '<CardDescription>Your dashboard is ready.</CardDescription>' : ""}
  </CardHeader>`
      : ""
  }
  <CardContent>
    <p>Here is your card content.</p>
  </CardContent>
  ${showFooter ? "<CardFooter>Continue</CardFooter>" : ""}
</Card>`;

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
            <span>Card</span>
          </div>

          <div className="button-doc-heading">
            <div className="button-doc-eyebrow">LAYOUT COMPONENTS</div>
            <h1>Card</h1>
            <p>
              A flexible container for displaying related content in a
              structured and visually organized way.
            </p>
          </div>

          <section className="button-doc-section">
            <h2>Installation</h2>
            <p>Copy the component into your project.</p>

            <div className="card-doc-install">
              <div className="card-doc-install-header">
                <span>Component</span>
                <button onClick={() => copyCode("components/ui/card.tsx")}>
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>
              <code>components/ui/card.tsx</code>
            </div>

            <div className="card-doc-install">
              <div className="card-doc-install-header">
                <span>Import</span>
                <button
                  onClick={() =>
                    copyCode(
                      'import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";'
                    )
                  }
                >
                  Copy
                </button>
              </div>
              <code>
                import {"{"} Card, CardHeader, CardTitle, CardDescription,
                CardContent, CardFooter {"}"} from
                &quot;@/components/ui/card&quot;;
              </code>
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Playground</h2>
            <p>Customize the card and see the result.</p>

            <div className="card-doc-playground">
              <div className="card-doc-controls">
                <div className="card-doc-control">
                  <label>Variant</label>
                  <select
                    value={variant}
                    onChange={(e) =>
                      setVariant(e.target.value as typeof variant)
                    }
                  >
                    <option value="default">Default</option>
                    <option value="outline">Outline</option>
                    <option value="ghost">Ghost</option>
                  </select>
                </div>

                <div className="card-doc-control">
                  <label>Padding</label>
                  <select
                    value={padding}
                    onChange={(e) =>
                      setPadding(e.target.value as typeof padding)
                    }
                  >
                    <option value="none">None</option>
                    <option value="sm">Small</option>
                    <option value="default">Default</option>
                    <option value="lg">Large</option>
                  </select>
                </div>

                <label className="card-doc-toggle">
                  <input
                    type="checkbox"
                    checked={showHeader}
                    onChange={(e) => setShowHeader(e.target.checked)}
                  />
                  Header
                </label>

                <label className="card-doc-toggle">
                  <input
                    type="checkbox"
                    checked={showDescription}
                    onChange={(e) => setShowDescription(e.target.checked)}
                  />
                  Description
                </label>

                <label className="card-doc-toggle">
                  <input
                    type="checkbox"
                    checked={showFooter}
                    onChange={(e) => setShowFooter(e.target.checked)}
                  />
                  Footer
                </label>
              </div>

              <div className="card-doc-demo">
                <div className="card-doc-demo-header">
                  <span>Preview</span>
                  <span>Interactive</span>
                </div>

                <div className="card-doc-demo-content">
                  <Card variant={variant} padding={padding}>
                    {showHeader && (
                      <CardHeader>
                        <CardTitle>Welcome back</CardTitle>
                        {showDescription && (
                          <CardDescription>
                            Your dashboard is ready.
                          </CardDescription>
                        )}
                      </CardHeader>
                    )}

                    <CardContent>
                      <p>
                        This is an example of a reusable card component.
                      </p>
                    </CardContent>

                    {showFooter && (
                      <CardFooter>
                        <button className="card-doc-button">
                          Continue
                        </button>
                      </CardFooter>
                    )}
                  </Card>
                </div>
              </div>

              <div className="card-doc-code">
                <div className="card-doc-code-header">
                  <div className="card-doc-tabs">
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
                  <div className="card-doc-preview-note">
                    Change the settings above to customize your card.
                  </div>
                )}
              </div>
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Variants</h2>
            <p>Three styles for different interface needs.</p>

            <div className="card-doc-examples">
              <Card variant="default">
                <CardHeader>
                  <CardTitle>Default Card</CardTitle>
                  <CardDescription>
                    A standard card with a subtle background.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p>Default card content.</p>
                </CardContent>
              </Card>

              <Card variant="outline">
                <CardHeader>
                  <CardTitle>Outline Card</CardTitle>
                  <CardDescription>
                    A card with a visible border.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p>Outline card content.</p>
                </CardContent>
              </Card>

              <Card variant="ghost">
                <CardHeader>
                  <CardTitle>Ghost Card</CardTitle>
                  <CardDescription>
                    A minimal card without a visible background.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p>Ghost card content.</p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Padding</h2>
            <p>Control the internal spacing of your card.</p>

            <div className="card-doc-examples">
              {(["none", "sm", "default", "lg"] as const).map((item) => (
                <Card key={item} padding={item}>
                  <CardTitle>{item.toUpperCase()}</CardTitle>
                  <CardContent>
                    <p>Card with {item} padding.</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Usage</h2>
            <p>Import and use the Card component in your project.</p>

            <div className="card-doc-code">
              <div className="card-doc-code-header">
                <span>Example.tsx</span>
                <button onClick={() => copyCode(code)}>
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>
              <pre><code>{code}</code></pre>
            </div>
          </section>

          <div className="button-doc-footer-nav">
            <Link href="/components/radio-group">
              <span>Previous</span>
              <strong>Radio Group</strong>
            </Link>
            <Link href="/components/separator">
              <span>Next</span>
              <strong>Separator</strong>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
