"use client";

import Link from "next/link";
import { useState, type KeyboardEvent, type ReactNode } from "react";
import type { ComponentPropDocumentation } from "@/lib/component-docs";

export function CodeBlock({
  code,
  language = "tsx",
}: {
  code: string;
  language?: string;
}) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setCopyError(false);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
      setCopyError(true);
    }
  }

  return (
    <div className="component-doc-code">
      <div className="component-doc-code-header">
        <span>{language}</span>
        <button type="button" onClick={copyCode}>
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre>
        <code>{code}</code>
      </pre>
      <span
        className={`component-doc-copy-status${copyError ? " copy-error" : ""}`}
        role="status"
        aria-live="polite"
      >
        {copyError
          ? "Clipboard access failed. Select and copy the code manually."
          : copied
            ? "Copied to clipboard."
            : ""}
      </span>
    </div>
  );
}

export function ComponentPreview({
  preview,
  code,
  label = "Live component example",
}: {
  preview: ReactNode;
  code: string;
  label?: string;
}) {
  const [activeTab, setActiveTab] = useState<"preview" | "code">("preview");
  const previewTabId = "component-preview-tab";
  const codeTabId = "component-code-tab";
  const panelId = "component-preview-panel";

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const nextTab = activeTab === "preview" ? "code" : "preview";
    setActiveTab(nextTab);
    document
      .getElementById(nextTab === "preview" ? previewTabId : codeTabId)
      ?.focus();
  }

  return (
    <div className="component-doc-preview">
      <div className="component-doc-preview-tabs" role="tablist" aria-label={label}>
        <button
          id={previewTabId}
          type="button"
          role="tab"
          aria-selected={activeTab === "preview"}
          aria-controls={panelId}
          tabIndex={activeTab === "preview" ? 0 : -1}
          onClick={() => setActiveTab("preview")}
          onKeyDown={handleKeyDown}
        >
          Preview
        </button>
        <button
          id={codeTabId}
          type="button"
          role="tab"
          aria-selected={activeTab === "code"}
          aria-controls={panelId}
          tabIndex={activeTab === "code" ? 0 : -1}
          onClick={() => setActiveTab("code")}
          onKeyDown={handleKeyDown}
        >
          Code
        </button>
      </div>
      <div
        id={panelId}
        className="component-doc-preview-panel"
        role="tabpanel"
        aria-labelledby={activeTab === "preview" ? previewTabId : codeTabId}
      >
        {activeTab === "preview" ? preview : <CodeBlock code={code} />}
      </div>
    </div>
  );
}

export function PropsTable({
  props,
}: {
  props: ComponentPropDocumentation[];
}) {
  return (
    <div className="component-doc-props-scroll">
      <table className="component-doc-props">
        <thead>
          <tr>
            <th scope="col">Prop</th>
            <th scope="col">Type</th>
            <th scope="col">Required</th>
            <th scope="col">Description</th>
          </tr>
        </thead>
        <tbody>
          {props.map((item) => (
            <tr key={item.name}>
              <th scope="row">
                <code>{item.name}</code>
              </th>
              <td>
                <code>{item.type}</code>
                {item.options && (
                  <span className="component-doc-prop-options">
                    {item.options.join(" | ")}
                  </span>
                )}
              </td>
              <td>{item.required ? "Yes" : "No"}</td>
              <td>{item.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ExampleSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="component-doc-reference-section">
      <header>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </header>
      {children}
    </section>
  );
}

export function InstallationSnippet({ slug }: { slug: string }) {
  return (
    <div className="component-doc-install">
      <p>
        The CLI package is private. First install the local tarball using the{" "}
        <Link href="/installation">installation guide</Link>, then run:
      </p>
      <CodeBlock code={`npx fakroun-ui add ${slug}`} language="bash" />
    </div>
  );
}

