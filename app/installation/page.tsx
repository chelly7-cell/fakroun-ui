import Link from "next/link";
import { ArrowRight, CircleHelp, Terminal } from "lucide-react";
import DocsSidebar from "@/components/docs/docs-sidebar";
import { CodeBlock } from "@/components/docs/component-doc-primitives";

const installSteps = [
  {
    id: "build-cli",
    title: "Build and pack the private CLI",
    description:
      "From a Fakroun UI source checkout, install the CLI package dependencies, build the executable, and create a local tarball.",
    code: "cd packages/cli\nnpm install\nnpm run build\nnpm pack",
  },
  {
    id: "install-cli",
    title: "Install the tarball in your app",
    description:
      "Run this from your application root. Update the relative path and tarball version to match your checkout and the generated file.",
    code: "npm install --save-dev ../fakroun-ui/packages/cli/fakroun-ui-0.1.0.tgz",
  },
  {
    id: "add-components",
    title: "Initialize and add components",
    description:
      "Initialize the project configuration, then choose the component source files you want to add.",
    code: "npx fakroun-ui init\nnpx fakroun-ui add button input",
  },
];

const troubleshooting = [
  {
    title: "The CLI command cannot be found",
    description:
      "Install the generated tarball from your app directory first, then run the command with npx from that project.",
  },
  {
    title: "The stylesheet import or component path is not right",
    description:
      "Review paths.components, paths.ui, paths.styles, and paths.cssEntry in fakroun-ui.json before adding components.",
  },
  {
    title: "An existing file is reported as a conflict",
    description:
      "The CLI protects untracked or locally modified managed files. Review the conflict and your changes before retrying.",
  },
];

export default function InstallationPage() {
  return (
    <div className="site-docs-shell">
      <DocsSidebar />
      <main className="site-docs-content site-install-content">
        <nav className="site-docs-breadcrumb" aria-label="Breadcrumb">
          <Link href="/docs">Documentation</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Installation</span>
        </nav>

        <header className="site-docs-hero site-install-hero">
          <div className="site-docs-hero-copy">
            <p className="site-docs-eyebrow">
              <span aria-hidden="true" />
              GETTING STARTED
            </p>
            <h1>Install components from source.</h1>
            <p className="site-docs-hero-description">
              Fakroun UI&apos;s CLI is private and is not published to npm. Build
              it from a source checkout, install the local tarball, and add
              only the components your project needs.
            </p>
          </div>
          <aside className="site-install-callout">
            <span className="site-install-callout-icon">
              <Terminal size={18} aria-hidden="true" />
            </span>
            <strong>Private CLI · local package</strong>
            <p>
              There is no public npm install command. The workflow below uses
              the package built from the repository.
            </p>
          </aside>
        </header>

        <section className="site-install-section" aria-labelledby="install-requirements">
          <div className="site-install-section-heading">
            <span className="site-install-section-index">01</span>
            <div>
              <p className="site-docs-eyebrow">BEFORE YOU BEGIN</p>
              <h2 id="install-requirements">Requirements</h2>
            </div>
          </div>
          <ul className="site-install-requirements">
            <li>
              <strong>Node.js and npm</strong>
              <span>Used to build, pack, and install the private CLI.</span>
            </li>
            <li>
              <strong>A React project</strong>
              <span>
                Include compatible <code>react</code> and <code>react-dom</code>{" "}
                dependencies and a project-root <code>package.json</code>.
              </span>
            </li>
            <li>
              <strong>A CSS entry point</strong>
              <span>
                The CLI adds a managed import for its shared component
                stylesheet to the configured CSS entry.
              </span>
            </li>
          </ul>
        </section>

        <section className="site-install-section" aria-labelledby="install-steps">
          <div className="site-install-section-heading">
            <span className="site-install-section-index">02</span>
            <div>
              <p className="site-docs-eyebrow">LOCAL SETUP</p>
              <h2 id="install-steps">Installation steps</h2>
              <p>
                Keep the repository checkout available while you build and
                install its tarball.
              </p>
            </div>
          </div>
          <ol className="site-install-steps">
            {installSteps.map((step, index) => (
              <li className="site-install-step" id={step.id} key={step.id}>
                <div className="site-install-step-heading">
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </div>
                </div>
                <CodeBlock code={step.code} language="bash" />
              </li>
            ))}
          </ol>
        </section>

        <section className="site-install-section" aria-labelledby="install-usage">
          <div className="site-install-section-heading">
            <span className="site-install-section-index">03</span>
            <div>
              <p className="site-docs-eyebrow">IN YOUR APP</p>
              <h2 id="install-usage">Use the installed source</h2>
              <p>
                The CLI copies selected components into your project so you
                can inspect and customize them locally.
              </p>
            </div>
          </div>
          <div className="site-install-usage-grid">
            <div className="site-install-usage-copy">
              <h3>Import a component</h3>
              <p>
                After adding a component, import it from the configured UI
                directory and use it like any other React component.
              </p>
              <Link href="/components/button">
                Explore the Button API <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
            <CodeBlock
              language="tsx"
              code={`import { Button } from "@/components/ui/button";

export function SaveButton() {
  return <Button>Save changes</Button>;
}`}
            />
          </div>
        </section>

        <section className="site-install-section" aria-labelledby="install-notes">
          <div className="site-install-section-heading">
            <span className="site-install-section-index">04</span>
            <div>
              <p className="site-docs-eyebrow">HELPFUL NOTES</p>
              <h2 id="install-notes">Troubleshooting</h2>
            </div>
          </div>
          <div className="site-install-troubleshooting">
            {troubleshooting.map((item) => (
              <article key={item.title}>
                <CircleHelp size={17} aria-hidden="true" />
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </article>
            ))}
          </div>
          <aside className="site-install-note">
            <strong>Managed styles are guarded.</strong>
            <p>
              Initialization creates <code>fakroun-ui.json</code> and the
              ownership manifest. Adding components installs the shared
              stylesheet and its managed CSS import. Existing untracked or
              modified files are protected rather than overwritten.
            </p>
          </aside>
        </section>

        <footer className="site-install-next">
          <div>
            <p className="site-docs-eyebrow">KEEP EXPLORING</p>
            <h2>Choose your next building block.</h2>
          </div>
          <Link href="/components" className="site-docs-primary-link">
            Browse components <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </footer>
      </main>
    </div>
  );
}
