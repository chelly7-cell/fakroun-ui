
"use client";

import * as React from "react";
import DocsSidebar from "@/components/docs/docs-sidebar";
import { ComponentPreview } from "@/components/docs/component-doc-primitives";
import { Dialog } from "@/components/ui/dialog";
import type { DialogSize } from "@/components/ui/dialog";

const sizes: DialogSize[] = ["sm", "default", "lg", "xl"];

export default function DialogPage() {
  const [selectedSize, setSelectedSize] =
    React.useState<DialogSize>("default");
  const [showClose, setShowClose] = React.useState(true);
  const [closeOnOverlay, setCloseOnOverlay] = React.useState(true);
  const [closeOnEscape, setCloseOnEscape] = React.useState(true);

  const [controlledOpen, setControlledOpen] = React.useState(false);

  return (
    <div className="button-doc-layout">
      <DocsSidebar />

      <main className="button-doc-main">
        <div className="button-doc-content dialog-doc-content">
          <div className="button-doc-breadcrumb">
            <span>Components</span>
            <span className="dialog-doc-breadcrumb-slash">/</span>
            <span>Dialog</span>
          </div>

          <header className="button-doc-heading">
            <span className="button-doc-eyebrow">OVERLAY COMPONENTS</span>
            <h1>Dialog</h1>
            <p>
              A modal window that displays content above the main page.
              Use it for confirmations, forms, and important information.
            </p>
          </header>

          <section className="button-doc-section">
            <div className="dialog-doc-section-heading">
              <h2>Playground</h2>
              <p>Customize the dialog and test its behavior.</p>
            </div>

            <div className="dialog-doc-playground">
              <div className="dialog-doc-preview">
                <ComponentPreview
                  label="Dialog playground"
                  preview={
                    <Dialog
                      trigger="Open dialog"
                      title="Edit profile"
                      description="Make changes to your profile information."
                      size={selectedSize}
                      showCloseButton={showClose}
                      closeOnOverlayClick={closeOnOverlay}
                      closeOnEscape={closeOnEscape}
                      footer={
                        <>
                          <button
                            type="button"
                            className="dialog-doc-secondary-button"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            className="dialog-doc-primary-button"
                          >
                            Save changes
                          </button>
                        </>
                      }
                    >
                      <div className="dialog-doc-form">
                        <label>
                          Name
                          <input defaultValue="Yassine" />
                        </label>
                        <label>
                          Email
                          <input defaultValue="hello@example.com" />
                        </label>
                      </div>
                    </Dialog>
                  }
                  code={`<Dialog
  trigger="Open dialog"
  title="Edit profile"
  description="Make changes to your profile information."
  size="${selectedSize}"
  showCloseButton={${showClose}}
  closeOnOverlayClick={${closeOnOverlay}}
  closeOnEscape={${closeOnEscape}}
  footer={
    <>
      <button type="button" className="dialog-doc-secondary-button">Cancel</button>
      <button type="button" className="dialog-doc-primary-button">Save changes</button>
    </>
  }
>
  <div className="dialog-doc-form">
    <label>Name<input defaultValue="Yassine" /></label>
    <label>Email<input defaultValue="hello@example.com" /></label>
  </div>
</Dialog>`}
                />
              </div>

              <div className="dialog-doc-controls">
                <div className="dialog-doc-control">
                  <label htmlFor="dialog-size">Size</label>
                  <select
                    id="dialog-size"
                    value={selectedSize}
                    onChange={(event) =>
                      setSelectedSize(event.target.value as DialogSize)
                    }
                  >
                    {sizes.map((size) => (
                      <option key={size} value={size}>
                        {size === "default" ? "Default" : size.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="dialog-doc-toggle">
                  <input
                    type="checkbox"
                    checked={showClose}
                    onChange={(event) => setShowClose(event.target.checked)}
                  />
                  Show close button
                </label>

                <label className="dialog-doc-toggle">
                  <input
                    type="checkbox"
                    checked={closeOnOverlay}
                    onChange={(event) =>
                      setCloseOnOverlay(event.target.checked)
                    }
                  />
                  Close on overlay click
                </label>

                <label className="dialog-doc-toggle">
                  <input
                    type="checkbox"
                    checked={closeOnEscape}
                    onChange={(event) =>
                      setCloseOnEscape(event.target.checked)
                    }
                  />
                  Close on Escape
                </label>
              </div>
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Examples</h2>

            <div className="dialog-doc-example">
              <div className="dialog-doc-example-heading">
                <h3>Basic dialog</h3>
                <p>A simple dialog with a title and description.</p>
              </div>

              <div className="dialog-doc-example-preview">
                <Dialog
                  trigger="Open basic dialog"
                  title="Welcome"
                  description="This is a simple dialog component."
                >
                  <p className="dialog-doc-example-text">
                    You can put any content inside the dialog. It supports
                    text, forms, buttons, and other React components.
                  </p>
                </Dialog>
              </div>
            </div>

            <div className="dialog-doc-example">
              <div className="dialog-doc-example-heading">
                <h3>Confirmation dialog</h3>
                <p>Use a dialog to confirm an important action.</p>
              </div>

              <div className="dialog-doc-example-preview">
                <Dialog
                  trigger="Delete project"
                  title="Are you sure?"
                  description="This action cannot be undone. This will permanently delete your project."
                  size="sm"
                  footer={
                    <>
                      <button
                        type="button"
                        className="dialog-doc-secondary-button"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="dialog-doc-danger-button"
                      >
                        Delete project
                      </button>
                    </>
                  }
                >
                  <p className="dialog-doc-example-text">
                    Please make sure you want to continue before deleting
                    this project.
                  </p>
                </Dialog>
              </div>
            </div>

            <div className="dialog-doc-example">
              <div className="dialog-doc-example-heading">
                <h3>Controlled dialog</h3>
                <p>Control the open state from your own React state.</p>
              </div>

              <div className="dialog-doc-example-preview">
                <button
                  type="button"
                  className="dialog-doc-primary-button"
                  onClick={() => setControlledOpen(true)}
                >
                  Open controlled dialog
                </button>

                <Dialog
                  open={controlledOpen}
                  onOpenChange={setControlledOpen}
                  title="Controlled dialog"
                  description="This dialog is controlled by React state."
                  footer={
                    <button
                      type="button"
                      className="dialog-doc-primary-button"
                      onClick={() => setControlledOpen(false)}
                    >
                      Done
                    </button>
                  }
                >
                  <p className="dialog-doc-example-text">
                    The parent component decides when this dialog opens
                    and closes.
                  </p>
                </Dialog>
              </div>
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Installation</h2>
            <p className="dialog-doc-muted">
              Copy the component into your project.
            </p>
            <div className="dialog-doc-code">
              <span>components/ui/dialog.tsx</span>
              <code>import {"{ Dialog }"} from &quot;@/components/ui/dialog&quot;;</code>
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Usage</h2>
            <div className="dialog-doc-code">
              <span>Basic usage</span>
              <pre>{`import { Dialog } from "@/components/ui/dialog";

export default function Example() {
  return (
    <Dialog
      trigger="Open dialog"
      title="Hello world"
      description="This is a dialog."
    >
      <p>Your dialog content goes here.</p>
    </Dialog>
  );
}`}</pre>
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Props</h2>
            <div className="dialog-doc-table-wrap">
              <table className="dialog-doc-table">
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
                    <td>—</td>
                    <td>Content displayed inside the trigger button.</td>
                  </tr>
                  <tr>
                    <td>open</td>
                    <td>boolean</td>
                    <td>undefined</td>
                    <td>Controls the dialog open state.</td>
                  </tr>
                  <tr>
                    <td>defaultOpen</td>
                    <td>boolean</td>
                    <td>false</td>
                    <td>Initial state for uncontrolled dialogs.</td>
                  </tr>
                  <tr>
                    <td>onOpenChange</td>
                    <td>(open: boolean) =&gt; void</td>
                    <td>—</td>
                    <td>Called when the open state changes.</td>
                  </tr>
                  <tr>
                    <td>title</td>
                    <td>ReactNode</td>
                    <td>—</td>
                    <td>Dialog heading.</td>
                  </tr>
                  <tr>
                    <td>description</td>
                    <td>ReactNode</td>
                    <td>—</td>
                    <td>Accessible dialog description.</td>
                  </tr>
                  <tr>
                    <td>children</td>
                    <td>ReactNode</td>
                    <td>—</td>
                    <td>Main dialog content.</td>
                  </tr>
                  <tr>
                    <td>footer</td>
                    <td>ReactNode</td>
                    <td>—</td>
                    <td>Optional footer content.</td>
                  </tr>
                  <tr>
                    <td>size</td>
                    <td>sm | default | lg | xl</td>
                    <td>default</td>
                    <td>Controls the dialog width.</td>
                  </tr>
                  <tr>
                    <td>showCloseButton</td>
                    <td>boolean</td>
                    <td>true</td>
                    <td>Displays the close button.</td>
                  </tr>
                  <tr>
                    <td>closeOnOverlayClick</td>
                    <td>boolean</td>
                    <td>true</td>
                    <td>Closes when the overlay is clicked.</td>
                  </tr>
                  <tr>
                    <td>closeOnEscape</td>
                    <td>boolean</td>
                    <td>true</td>
                    <td>Closes when Escape is pressed.</td>
                  </tr>
                  <tr>
                    <td>className</td>
                    <td>string</td>
                    <td>—</td>
                    <td>Additional dialog classes.</td>
                  </tr>
                  <tr>
                    <td>overlayClassName</td>
                    <td>string</td>
                    <td>—</td>
                    <td>Additional overlay classes.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <nav className="button-doc-footer-nav">
            <a href="/components/tooltip">
              <span>Previous</span>
              <strong>Tooltip</strong>
            </a>
            <a href="/components">
              <span>Back to</span>
              <strong>Components</strong>
            </a>
          </nav>
        </div>
      </main>
    </div>
  );
}
