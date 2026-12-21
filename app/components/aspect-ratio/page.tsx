
"use client";

import * as React from "react";
import Link from "next/link";
import { useState } from "react";
import DocsSidebar from "@/components/docs/docs-sidebar";
import { AspectRatio } from "@/components/ui/aspect-ratio";

const ratioOptions = [
  { label: "16:9", value: "16/9", ratio: 16 / 9 },
  { label: "4:3", value: "4/3", ratio: 4 / 3 },
  { label: "1:1", value: "1/1", ratio: 1 },
  { label: "3:2", value: "3/2", ratio: 3 / 2 },
];

export default function AspectRatioPage() {
  const [activeTab, setActiveTab] = useState<"preview" | "code">("preview");
  const [copied, setCopied] = useState(false);
  const [ratio, setRatio] = useState("16/9");

  const selectedRatio =
    ratioOptions.find((item) => item.value === ratio)?.ratio ?? 16 / 9;

  const code = `import { AspectRatio } from "@/components/ui/aspect-ratio";

export default function Example() {
  return (
    <AspectRatio ratio={16 / 9}>
      <img
        src="/images/example.jpg"
        alt="Example image"
      />
    </AspectRatio>
  );
}`;

  const playgroundCode = `import { AspectRatio } from "@/components/ui/aspect-ratio";

<AspectRatio ratio={${ratio.replace("/", " / ")}}>
  <div className="example-content">
    Your content here
  </div>
</AspectRatio>`;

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
            <span>Aspect Ratio</span>
          </div>

          <div className="button-doc-heading">
            <div className="button-doc-eyebrow">LAYOUT COMPONENTS</div>
            <h1>Aspect Ratio</h1>
            <p>
              Displays content within a container that maintains a consistent
              width-to-height ratio.
            </p>
          </div>

          <section className="button-doc-section">
            <h2>Installation</h2>
            <p>Copy the component into your project.</p>

            <div className="aspect-ratio-doc-install">
              <div className="aspect-ratio-doc-install-header">
                <span>Component</span>
                <button onClick={() => copyCode("components/ui/aspect-ratio.tsx")}>
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>
              <code>components/ui/aspect-ratio.tsx</code>
            </div>

            <div className="aspect-ratio-doc-install">
              <div className="aspect-ratio-doc-install-header">
                <span>Import</span>
                <button
                  onClick={() =>
                    copyCode(
                      'import { AspectRatio } from "@/components/ui/aspect-ratio";'
                    )
                  }
                >
                  Copy
                </button>
              </div>
              <code>
                import {"{"} AspectRatio {"}"} from
                &quot;@/components/ui/aspect-ratio&quot;;
              </code>
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Playground</h2>
            <p>Change the ratio and see how the container adapts.</p>

            <div className="aspect-ratio-doc-playground">
              <div className="aspect-ratio-doc-controls">
                <div className="aspect-ratio-doc-control">
                  <label>Aspect ratio</label>
                  <select
                    value={ratio}
                    onChange={(event) => setRatio(event.target.value)}
                  >
                    {ratioOptions.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="aspect-ratio-doc-demo">
                <div className="aspect-ratio-doc-demo-header">
                  <span>Preview</span>
                  <span>Interactive</span>
                </div>

                <div className="aspect-ratio-doc-demo-content">
                  <AspectRatio
                    ratio={selectedRatio}
                    className="aspect-ratio-doc-visual"
                  >
                    <div className="aspect-ratio-doc-placeholder">
                      <span className="aspect-ratio-doc-placeholder-icon">
                        ◫
                      </span>
                      <strong>{ratio.replace("/", " : ")}</strong>
                      <span>Responsive container</span>
                    </div>
                  </AspectRatio>
                </div>
              </div>

              <div className="aspect-ratio-doc-code">
                <div className="aspect-ratio-doc-code-header">
                  <div className="aspect-ratio-doc-tabs">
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
                  <div className="aspect-ratio-doc-preview-note">
                    Select a ratio above to see the changes.
                  </div>
                )}
              </div>
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Common ratios</h2>
            <p>Choose the appropriate ratio for your content.</p>

            <div className="aspect-ratio-doc-examples">
              {ratioOptions.map((item) => (
                <div className="aspect-ratio-doc-example" key={item.value}>
                  <div className="aspect-ratio-doc-example-visual">
                    <AspectRatio ratio={item.ratio}>
                      <div className="aspect-ratio-doc-example-inner">
                        {item.label}
                      </div>
                    </AspectRatio>
                  </div>
                  <div className="aspect-ratio-doc-example-info">
                    <strong>{item.label}</strong>
                    <span>{item.value.replace("/", " / ")}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Usage</h2>
            <p>Import and use AspectRatio in your project.</p>

            <div className="aspect-ratio-doc-code">
              <div className="aspect-ratio-doc-code-header">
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
            <Link href="/components/separator">
              <span>Previous</span>
              <strong>Separator</strong>
            </Link>
            <Link href="/components/tabs">
              <span>Next</span>
              <strong>Tabs</strong>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
