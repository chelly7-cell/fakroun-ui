
"use client";

import * as React from "react";
import Link from "next/link";
import {
  ToastProvider,
  ToastVariant,
  useToast,
} from "@/components/ui/toast";
import DocsSidebar from "@/components/docs/docs-sidebar";

function ToastPlayground() {
  const { toast, dismissAll } = useToast();
  const [variant, setVariant] = React.useState<ToastVariant>("default");
  const [duration, setDuration] = React.useState("4000");
  const [title, setTitle] = React.useState("Notification");
  const [description, setDescription] = React.useState(
    "Your action was completed successfully."
  );
  const [activeTab, setActiveTab] = React.useState<"preview" | "code">(
    "preview"
  );

  const code = `<ToastProvider>
  <button
    onClick={() =>
      toast({
        title: "${title}",
        description: "${description}",
        variant: "${variant}",
        duration: ${duration},
      })
    }
  >
    Show toast
  </button>
</ToastProvider>`;

  const showToast = () => {
    toast({
      title,
      description,
      variant,
      duration: Number(duration),
    });
  };

  return (
    <>
      <div className="toast-doc-playground">
        <div className="toast-doc-controls">
          <label>
            Variant
            <select
              value={variant}
              onChange={(event) =>
                setVariant(event.target.value as ToastVariant)
              }
            >
              <option value="default">Default</option>
              <option value="success">Success</option>
              <option value="warning">Warning</option>
              <option value="destructive">Destructive</option>
            </select>
          </label>

          <label>
            Duration
            <select
              value={duration}
              onChange={(event) => setDuration(event.target.value)}
            >
              <option value="2000">2 seconds</option>
              <option value="4000">4 seconds</option>
              <option value="6000">6 seconds</option>
              <option value="0">Never</option>
            </select>
          </label>

          <label className="toast-doc-input-label">
            Title
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Toast title"
            />
          </label>

          <label className="toast-doc-input-label">
            Description
            <input
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Toast description"
            />
          </label>
        </div>

        <div className="toast-doc-preview">
          {activeTab === "preview" ? (
            <div className="toast-doc-preview-content">
              <button
                className="toast-doc-show-button"
                onClick={showToast}
                disabled={!title.trim()}
              >
                Show toast
              </button>
              <button
                className="toast-doc-clear-button"
                onClick={dismissAll}
              >
                Dismiss all
              </button>
            </div>
          ) : (
            <pre className="toast-doc-code">
              <code>{code}</code>
            </pre>
          )}
        </div>

        <div className="toast-doc-tabs">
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
      </div>
    </>
  );
}

function ToastDocumentation() {
  const { toast } = useToast();

  return (
    <div className="button-doc-layout">
      <DocsSidebar />

      <main className="button-doc-main">
        <div className="button-doc-content toast-doc-content">
          <div className="button-doc-breadcrumb">
            <Link href="/">Docs</Link>
            <span>/</span>
            <Link href="/components">Components</Link>
            <span>/</span>
            <span>Toast</span>
          </div>

          <header className="button-doc-heading">
            <div className="button-doc-eyebrow">FEEDBACK</div>
            <h1>Toast</h1>
            <p>
              Displays temporary notifications that provide feedback about
              an action or event.
            </p>
          </header>

          <section className="button-doc-section">
            <h2>Installation</h2>
            <p>Copy the Toast component into your project.</p>
            <pre className="toast-doc-code">
              <code>components/ui/toast.tsx</code>
            </pre>
          </section>

          <section className="button-doc-section">
            <h2>Import</h2>
            <pre className="toast-doc-code">
              <code>{`import {
  ToastProvider,
  useToast,
} from "@/components/ui/toast";`}</code>
            </pre>
          </section>

          <section className="button-doc-section">
            <h2>Playground</h2>
            <p>
              Customize the notification and trigger it to see how it works.
            </p>
            <ToastPlayground />
          </section>

          <section className="button-doc-section">
            <h2>Variants</h2>
            <p>Choose a variant based on the type of feedback.</p>

            <div className="toast-doc-variant-list">
              <div className="toast-doc-variant">
                <strong>Default</strong>
                <span>General application notifications.</span>
                <button
                  onClick={() =>
                    toast({
                      title: "New notification",
                      description: "You have a new update.",
                    })
                  }
                >
                  Show
                </button>
              </div>

              <div className="toast-doc-variant">
                <strong>Success</strong>
                <span>Confirms that an action was successful.</span>
                <button
                  onClick={() =>
                    toast({
                      title: "Changes saved",
                      description: "Your changes have been saved.",
                      variant: "success",
                    })
                  }
                >
                  Show
                </button>
              </div>

              <div className="toast-doc-variant">
                <strong>Warning</strong>
                <span>Draws attention to something important.</span>
                <button
                  onClick={() =>
                    toast({
                      title: "Storage almost full",
                      description: "You are running low on storage.",
                      variant: "warning",
                    })
                  }
                >
                  Show
                </button>
              </div>

              <div className="toast-doc-variant">
                <strong>Destructive</strong>
                <span>Indicates an error or failed operation.</span>
                <button
                  onClick={() =>
                    toast({
                      title: "Something went wrong",
                      description: "Please try again later.",
                      variant: "destructive",
                    })
                  }
                >
                  Show
                </button>
              </div>
            </div>
          </section>

          <section className="button-doc-section">
            <h2>Usage</h2>
            <pre className="toast-doc-code">
              <code>{`import {
  ToastProvider,
  useToast,
} from "@/components/ui/toast";

function Example() {
  const { toast } = useToast();

  return (
    <button
      onClick={() =>
        toast({
          title: "Profile updated",
          description: "Your profile was saved.",
          variant: "success",
          duration: 4000,
        })
      }
    >
      Save profile
    </button>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <Example />
    </ToastProvider>
  );
}`}</code>
            </pre>
          </section>

          <section className="button-doc-section">
            <h2>Props</h2>
            <div className="toast-doc-table-wrap">
              <table className="toast-doc-table">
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
                    <td>title</td>
                    <td>string</td>
                    <td>Required</td>
                    <td>Notification heading.</td>
                  </tr>
                  <tr>
                    <td>description</td>
                    <td>string</td>
                    <td>—</td>
                    <td>Optional notification message.</td>
                  </tr>
                  <tr>
                    <td>variant</td>
                    <td>ToastVariant</td>
                    <td>default</td>
                    <td>Visual notification style.</td>
                  </tr>
                  <tr>
                    <td>duration</td>
                    <td>number</td>
                    <td>4000</td>
                    <td>Time before automatic dismissal in milliseconds. Use 0 to disable it.</td>
                  </tr>
                  <tr>
                    <td>limit</td>
                    <td>number</td>
                    <td>5</td>
                    <td>Maximum number of visible notifications.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <div className="button-doc-footer-nav">
            <Link href="/components/alert">
              <span>Previous</span>
              <strong>Alert</strong>
            </Link>
            <Link href="/components/progress">
              <span>Next</span>
              <strong>Progress</strong>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function ToastPage() {
  return (
    <ToastProvider>
      <ToastDocumentation />
    </ToastProvider>
  );
}
