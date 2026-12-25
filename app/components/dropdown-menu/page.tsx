
"use client";

import * as React from "react";
import Link from "next/link";
import {
  DropdownMenu,
  type DropdownMenuAlign,
  type DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import DocsSidebar from "@/components/docs/docs-sidebar";

const MoreIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <circle cx="5" cy="12" r="1.5" fill="currentColor" />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    <circle cx="19" cy="12" r="1.5" fill="currentColor" />
  </svg>
);

const EditIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="m14 5 5 5M4 20l4.5-1 10.8-10.8a2.12 2.12 0 0 0-3-3L5.5 16 4 20Z"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const CopyIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <rect
      x="8"
      y="8"
      width="12"
      height="12"
      rx="2"
      stroke="currentColor"
      strokeWidth="1.7"
    />
    <path
      d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"
      stroke="currentColor"
      strokeWidth="1.7"
    />
  </svg>
);

const TrashIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M4 7h16M10 11v6m4-6v6M5 7l1 13h12l1-13M9 7V4h6v3"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const defaultItems: DropdownMenuItem[] = [
  {
    label: "Edit",
    icon: <EditIcon />,
    shortcut: "⌘ E",
    onSelect: () => console.log("Edit selected"),
  },
  {
    label: "Duplicate",
    icon: <CopyIcon />,
    shortcut: "⌘ D",
    onSelect: () => console.log("Duplicate selected"),
  },
  { type: "separator" },
  {
    label: "Delete",
    icon: <TrashIcon />,
    destructive: true,
    onSelect: () => console.log("Delete selected"),
  },
];

const componentCode = `import { DropdownMenu } from "@/components/ui/dropdown-menu";

const items = [
  {
    label: "Edit",
    shortcut: "⌘ E",
    onSelect: () => console.log("Edit"),
  },
  {
    label: "Duplicate",
    shortcut: "⌘ D",
    onSelect: () => console.log("Duplicate"),
  },
  {
    type: "separator",
  },
  {
    label: "Delete",
    destructive: true,
    onSelect: () => console.log("Delete"),
  },
];

export default function Example() {
  return (
    <DropdownMenu
      trigger="Open menu"
      items={items}
    />
  );
}`;

export default function DropdownMenuPage() {
  const [align, setAlign] = React.useState<DropdownMenuAlign>("start");
  const [showIcons, setShowIcons] = React.useState(true);
  const [showShortcuts, setShowShortcuts] = React.useState(true);
  const [showDisabled, setShowDisabled] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<
    "preview" | "code"
  >("preview");
  const [copied, setCopied] = React.useState(false);
  const [lastAction, setLastAction] = React.useState("No action selected");

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const playgroundItems: DropdownMenuItem[] = [
    {
      label: "Edit",
      icon: showIcons ? <EditIcon /> : undefined,
      shortcut: showShortcuts ? "⌘ E" : undefined,
      onSelect: () => setLastAction("Edit selected"),
    },
    {
      label: "Duplicate",
      icon: showIcons ? <CopyIcon /> : undefined,
      shortcut: showShortcuts ? "⌘ D" : undefined,
      onSelect: () => setLastAction("Duplicate selected"),
    },
    ...(showDisabled
      ? [
          {
            label: "Unavailable action",
            disabled: true,
            icon: showIcons ? <EditIcon /> : undefined,
          },
        ]
      : []),
    { type: "separator" },
    {
      label: "Delete",
      icon: showIcons ? <TrashIcon /> : undefined,
      shortcut: showShortcuts ? "⌘ ⌫" : undefined,
      destructive: true,
      onSelect: () => setLastAction("Delete selected"),
    },
  ];

  const playgroundCode = `import { DropdownMenu } from "@/components/ui/dropdown-menu";

<DropdownMenu
  trigger="Open menu"
  align="${align}"
  items={items}
/>`;

  return (
    <div className="button-doc-layout">
      <DocsSidebar />

      <main className="button-doc-main">
        <div className="button-doc-content dropdown-menu-doc-content">
          <div className="button-doc-breadcrumb">
            <span>Components</span>
            <span>/</span>
            <span>Dropdown Menu</span>
          </div>

          <div className="button-doc-heading">
            <div className="button-doc-eyebrow">COMPONENTS</div>
            <h1>Dropdown Menu</h1>
            <p>
              Displays a list of actions or options triggered by a button.
            </p>
          </div>

          <section className="button-doc-section">
            <h2>Installation</h2>
            <p>
              The CLI package is private. Follow the{" "}
              <a href="/installation">local installation guide</a> first.
            </p>

            <div className="dropdown-menu-doc-code">
              <div className="dropdown-menu-doc-code-top">
                <span>Terminal</span>
                <button
                  onClick={() =>
                    copyCode("npx fakroun-ui add dropdown-menu")
                  }
                >
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>
              <pre>
                <code>npx fakroun-ui add dropdown-menu</code>
              </pre>
            </div>

            <p className="dropdown-menu-doc-muted">
              Or create the component manually at{" "}
              <code>components/ui/dropdown-menu.tsx</code>.
            </p>
          </section>

          <section className="button-doc-section">
            <h2>Import</h2>
            <div className="dropdown-menu-doc-code">
              <div className="dropdown-menu-doc-code-top">
                <span>dropdown-menu.tsx</span>
                <button
                  onClick={() =>
                    copyCode(
                      'import { DropdownMenu } from "@/components/ui/dropdown-menu";'
                    )
                  }
                >
                  Copy
                </button>
              </div>
              <pre>
                <code>
                  {'import { DropdownMenu } from "@/components/ui/dropdown-menu";'}
                </code>
              </pre>
            </div>
          </section>

          <section className="button-doc-section">
            <div className="dropdown-menu-doc-section-heading">
              <div>
                <h2>Playground</h2>
                <p>Customize the menu and test its interactions.</p>
              </div>
              <span className="dropdown-menu-doc-live">LIVE PREVIEW</span>
            </div>

            <div className="dropdown-menu-doc-playground">
              <div className="dropdown-menu-doc-controls">
                <div className="dropdown-menu-doc-control">
                  <label>Alignment</label>
                  <div className="dropdown-menu-doc-segmented">
                    {(["start", "end"] as DropdownMenuAlign[]).map(
                      (item) => (
                        <button
                          key={item}
                          className={align === item ? "active" : ""}
                          onClick={() => setAlign(item)}
                        >
                          {item === "start" ? "Start" : "End"}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <label className="dropdown-menu-doc-toggle">
                  <span>
                    <strong>Show icons</strong>
                    <small>Display item icons</small>
                  </span>
                  <input
                    type="checkbox"
                    checked={showIcons}
                    onChange={(event) =>
                      setShowIcons(event.target.checked)
                    }
                  />
                </label>

                <label className="dropdown-menu-doc-toggle">
                  <span>
                    <strong>Show shortcuts</strong>
                    <small>Display keyboard shortcuts</small>
                  </span>
                  <input
                    type="checkbox"
                    checked={showShortcuts}
                    onChange={(event) =>
                      setShowShortcuts(event.target.checked)
                    }
                  />
                </label>

                <label className="dropdown-menu-doc-toggle">
                  <span>
                    <strong>Disabled item</strong>
                    <small>Add a disabled action</small>
                  </span>
                  <input
                    type="checkbox"
                    checked={showDisabled}
                    onChange={(event) =>
                      setShowDisabled(event.target.checked)
                    }
                  />
                </label>
              </div>

              <div className="dropdown-menu-doc-preview">
                <div className="dropdown-menu-doc-tabs">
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
                  <div className="dropdown-menu-doc-preview-inner">
                    <DropdownMenu
                      trigger={
                        <>
                          Options
                          <MoreIcon />
                        </>
                      }
                      items={playgroundItems}
                      align={align}
                    />

                    <p className="dropdown-menu-doc-action-status">
                      {lastAction}
                    </p>
                  </div>
                ) : (
                  <div className="dropdown-menu-doc-code dropdown-menu-doc-preview-code">
                    <div className="dropdown-menu-doc-code-top">
                      <span>example.tsx</span>
                      <button
                        onClick={() => copyCode(playgroundCode)}
                      >
                        Copy
                      </button>
                    </div>
                    <pre>
                      <code>{playgroundCode}</code>
                    </pre>
                  </div>
                )}
              </div>
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Examples</h2>

            <div className="dropdown-menu-doc-example">
              <div className="dropdown-menu-doc-example-heading">
                <h3>Default</h3>
                <p>A simple menu with common actions.</p>
              </div>
              <div className="dropdown-menu-doc-example-preview">
                <DropdownMenu
                  trigger="Open menu"
                  items={defaultItems}
                />
              </div>
            </div>

            <div className="dropdown-menu-doc-example">
              <div className="dropdown-menu-doc-example-heading">
                <h3>With icons</h3>
                <p>Use icons to visually identify each action.</p>
              </div>
              <div className="dropdown-menu-doc-example-preview">
                <DropdownMenu
                  trigger={
                    <>
                      <MoreIcon />
                      More actions
                    </>
                  }
                  items={defaultItems}
                />
              </div>
            </div>

            <div className="dropdown-menu-doc-example">
              <div className="dropdown-menu-doc-example-heading">
                <h3>With disabled item</h3>
                <p>Unavailable actions cannot be selected.</p>
              </div>
              <div className="dropdown-menu-doc-example-preview">
                <DropdownMenu
                  trigger="Open menu"
                  items={[
                    { label: "Edit", onSelect: () => {} },
                    { label: "Duplicate", onSelect: () => {} },
                    { type: "separator" },
                    { label: "Unavailable", disabled: true },
                    {
                      label: "Delete",
                      destructive: true,
                      onSelect: () => {},
                    },
                  ]}
                />
              </div>
            </div>

            <div className="dropdown-menu-doc-example">
              <div className="dropdown-menu-doc-example-heading">
                <h3>End alignment</h3>
                <p>Align the menu to the right side of its trigger.</p>
              </div>
              <div className="dropdown-menu-doc-example-preview dropdown-menu-doc-example-end">
                <DropdownMenu
                  trigger="Open menu"
                  items={defaultItems}
                  align="end"
                />
              </div>
            </div>

            <div className="dropdown-menu-doc-example">
              <div className="dropdown-menu-doc-example-heading">
                <h3>With shortcuts</h3>
                <p>Show keyboard shortcuts next to menu actions.</p>
              </div>
              <div className="dropdown-menu-doc-example-preview">
                <DropdownMenu
                  trigger="File options"
                  items={[
                    {
                      label: "New file",
                      shortcut: "⌘ N",
                      onSelect: () => {},
                    },
                    {
                      label: "Open file",
                      shortcut: "⌘ O",
                      onSelect: () => {},
                    },
                    {
                      label: "Save",
                      shortcut: "⌘ S",
                      onSelect: () => {},
                    },
                  ]}
                />
              </div>
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Usage</h2>
            <p>
              Pass a trigger and an array of menu items to the component.
            </p>

            <div className="dropdown-menu-doc-code">
              <div className="dropdown-menu-doc-code-top">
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
            <div className="dropdown-menu-doc-table-wrap">
              <table className="dropdown-menu-doc-table">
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
                    <td>trigger</td>
                    <td>ReactNode</td>
                    <td>Required</td>
                    <td>Content displayed inside the trigger button.</td>
                  </tr>
                  <tr>
                    <td>items</td>
                    <td>DropdownMenuItem[]</td>
                    <td>Required</td>
                    <td>Menu items and separators.</td>
                  </tr>
                  <tr>
                    <td>align</td>
                    <td>start | end</td>
                    <td>start</td>
                    <td>Horizontal menu alignment.</td>
                  </tr>
                  <tr>
                    <td>open</td>
                    <td>boolean</td>
                    <td>—</td>
                    <td>Controlled open state.</td>
                  </tr>
                  <tr>
                    <td>defaultOpen</td>
                    <td>boolean</td>
                    <td>false</td>
                    <td>Initial open state.</td>
                  </tr>
                  <tr>
                    <td>onOpenChange</td>
                    <td>(open) =&gt; void</td>
                    <td>—</td>
                    <td>Called when the menu open state changes.</td>
                  </tr>
                  <tr>
                    <td>closeOnSelect</td>
                    <td>boolean</td>
                    <td>true</td>
                    <td>Closes the menu after selecting an item.</td>
                  </tr>
                  <tr>
                    <td>className</td>
                    <td>string</td>
                    <td>—</td>
                    <td>Additional class for the root element.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Menu item</h2>
            <div className="dropdown-menu-doc-table-wrap">
              <table className="dropdown-menu-doc-table">
                <thead>
                  <tr>
                    <th>Prop</th>
                    <th>Type</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>label</td>
                    <td>ReactNode</td>
                    <td>Text or content displayed in the item.</td>
                  </tr>
                  <tr>
                    <td>icon</td>
                    <td>ReactNode</td>
                    <td>Optional icon displayed before the label.</td>
                  </tr>
                  <tr>
                    <td>shortcut</td>
                    <td>string</td>
                    <td>Keyboard shortcut displayed on the right.</td>
                  </tr>
                  <tr>
                    <td>href</td>
                    <td>string</td>
                    <td>Optional link destination.</td>
                  </tr>
                  <tr>
                    <td>disabled</td>
                    <td>boolean</td>
                    <td>Prevents selecting the item.</td>
                  </tr>
                  <tr>
                    <td>destructive</td>
                    <td>boolean</td>
                    <td>Applies destructive styling.</td>
                  </tr>
                  <tr>
                    <td>type</td>
                    <td>item | separator</td>
                    <td>Displays a menu item or separator.</td>
                  </tr>
                  <tr>
                    <td>onSelect</td>
                    <td>() =&gt; void</td>
                    <td>Callback executed when selected.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <div className="button-doc-footer-nav">
            <Link href="/components/pagination">
              <span>Previous</span>
              <strong>Pagination</strong>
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
