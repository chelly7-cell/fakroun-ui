# Fakroun UI CLI

The CLI copies components into your project so you can customize them locally.

## Install components

From a React or Next.js project:

```sh
npx fakroun-ui init
npx fakroun-ui add button input card dialog
```

`init` creates `fakroun-ui.json`. `add` installs the requested source files and
the shared Fakroun UI stylesheet, then adds a managed import to the configured
CSS entry file. For a standard Next.js App Router project, the CSS entry should
already be imported by `app/layout.tsx` (usually as `./globals.css`).

The generated shared stylesheet contains only Fakroun UI component rules and
namespaced design tokens—not the documentation site's global styles. It is
installed once and reused by every component. Component CSS and its managed
import are recorded in `.fakroun-ui/manifest.json` and protected by SHA-256
integrity checks. Repeated installs do not duplicate the CSS import. Modified
or untracked style files are preserved and reported as conflicts. Installation
targets that traverse symlinked directories are rejected.

The stylesheet uses an Inter-first sans-serif font stack but does not bundle a
webfont; projects without Inter installed use the browser's sans-serif fallback.

## Configure style paths

The generated configuration uses:

```json
{
  "paths": {
    "styles": "styles/fakroun-ui",
    "cssEntry": "app/globals.css"
  }
}
```

Change `paths.styles` or `paths.cssEntry` before adding components if your
project uses different locations. The CLI computes the CSS import relative to
the configured CSS entry. It does not silently rewrite an existing managed
import or an untracked stylesheet.

## Commands

```text
fakroun-ui init
fakroun-ui add button input card dialog
fakroun-ui list
fakroun-ui info button
fakroun-ui diff button
fakroun-ui update button
fakroun-ui remove button
fakroun-ui doctor
```

`doctor` checks React and React DOM compatibility, required packages, and
available styling-framework evidence. It does not guess a styling framework
when the project has no detectable configuration.
