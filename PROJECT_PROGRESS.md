# Fakroun UI Project Progress

## Completed

- Added a real Fakroun UI CLI entry point and package binary.
- Added project detection for Next.js/React, TypeScript/JavaScript, package manager, and CSS entry files.
- Added `init`, `add`, `list`, `info`, `diff`, `update`, `remove`, and `doctor` command behavior.
- Added conflict protection for existing and modified component files.
- Added an installation manifest under `.fakroun-ui/manifest.json`.
- Added Registry Schema v2 loading and integrity verification.
- Made the registry loader verify that every index key matches the ID in its descriptor.
- Added SHA-256 SRI generation over exact component file bytes and registry integrity verification.
- Added a build step that generates the bundled registry and copies all existing UI source components.
- Added tests for valid and malformed integrity values, generated descriptor validation, and tamper detection.
- Fixed Accordion keyboard navigation to look up triggers using the same `useId`-based IDs used to render them; `aria-controls`, `aria-labelledby`, and panel IDs remain paired.
- Added focused Accordion DOM tests for multiple item ID relationships, ArrowUp/ArrowDown, Home/End, wrapping, and skipping disabled items.
- Fixed repeated installation handling using manifest SRI verification: identical files are skipped, modified files are refused, and untracked conflicts are preserved.
- Improved `doctor` with React/React DOM and Next.js dependency/version checks, warning/error severity, and package-manager-aware install guidance.
- Added evidence-based styling detection for Tailwind CSS v3/v4, plain CSS, and unknown configurations.
- Added one shared stylesheet resource generated from only component-specific CSS rules and required design tokens; documentation-site styles and external font imports are excluded.
- Added shared stylesheet resource references to all component descriptors. The current component sources use React; Dialog additionally imports `react-dom`. No Fakroun UI component depends on another component or an external package beyond those peers.
- Updated `add` to install the shared stylesheet once, import it from the configured CSS entry, and record file and managed-import SHA-256 integrity in the ownership manifest.
- Added configurable style and CSS-entry paths, repeat-install behavior without duplicate imports, and safe conflicts for modified or untracked stylesheet/import files.
- Rejected installation targets that traverse symbolic links, preserving project-root containment.
- Added automated styling tests for resource metadata and integrity, CSS selectors, configurable paths, repeated adds, CSS and import protection, symlink targets, and a typed consumer page importing Button, Input, Card, and Dialog.
- Added CLI styling installation and configuration guidance to `packages/cli/README.md` and the repository README.
- Updated the repository README with local website and CLI instructions.

## Known Remaining Work

- Expand the compatibility/integration matrix across additional React and framework versions.
- Add component rendering and accessibility test tooling.
- Complete missing documentation routes and remove falsely stated availability where components do not have pages.
- Publish packaging metadata, npm provenance, and website deployment configuration only after explicit authorization.

## Verification Status

Verified with Node.js v26.15.0 and npm 11.21.3 (via fnm):

- `packages/cli`: `npm run typecheck` — passed.
- `packages/cli`: `npm test` — passed, 38 tests; 0 failures.
- `packages/cli`: `npm run build` — passed and regenerated the bundled registry, component descriptors, and shared stylesheet.
- Root: `npm test` — passed, 2 Accordion tests; the keyboard test reproduced the pre-fix focus failure and passed after the ID lookup correction.
- Root: `npx tsc --noEmit` — passed.
- Root: `npm run lint` — passed.
- Root: `npm run build` — passed; Next.js generated all 25 static pages.
- `node packages/cli/dist/cli.js --help` and `node packages/cli/dist/cli.js list` — passed.
- Isolated Next.js consumer — installed Next.js 16.5.2, React/React DOM 19.3.1, TypeScript, and type packages; ran `init --yes`, added Button/Input/Card/Dialog, ran `doctor` and `list`, typechecked the rendered page, and completed `next build`.
- Consumer production output — contained CSS selectors for Button, Input, Card, and Dialog; repeated `add button` reported `Already installed: button`.
- Independent AST/PostCSS audit covered all 20 component sources: all resolved dynamic/static classes have selectors except six intentional no-op/default markers; their base/state selectors exist. All 6 referenced CSS variables are declared, and all 7 referenced Fakroun keyframes are present.
- Direct consumer ownership probes confirmed modified component files, stylesheet files, managed CSS imports, and untracked component/style files are preserved; repeated add did not rewrite the component. Manifest stylesheet and import-block SRI values matched the actual bytes.
- Automated conflict tests also rejected stylesheet symlink traversal without writing through it.
- The production build and emitted CSS were verified, but no browser-based visual or pixel-level rendering test was run. The shared stylesheet uses an Inter-first font stack with a sans-serif fallback and does not bundle a font.
- Repository root: `npm run lint` — passed without warnings.
- Repository root: `npm run build` — passed; Next.js generated all 25 static pages.
- Empty-directory doctor/init workflow — passed without crashing.

## Security Fix — CLI Remove Symlink Traversal (2026-12-22)

- Fixed `remove` to resolve each component target through the same project-root and `lstat` symlink guard used by `add` before checking, reading, hashing, or deleting it. Direct symlink targets, symlinked parent directories, and Windows Junctions now fail safely.
- Added removal regression tests for normal removal and shared stylesheet retention, Windows Junction traversal, directory symlink traversal, and a direct file symlink target. The Junction test also restores the original directory and confirms normal removal then succeeds.
- Reproduced the original attack using the newly built CLI: removal through a Windows Junction was rejected, the external file remained present with unchanged bytes, and normal removal worked after restoring the original directory.

### Verification

- `packages/cli`: focused `cli-workflow` tests — 11 passed, 2 skipped, 0 failed. Windows Junction coverage ran and passed; directory and file symlink tests were skipped because Windows returned `EPERM` when creating those symlink types.
- `packages/cli`: `npm run typecheck` — passed.
- `packages/cli`: `npm test` — 42 tests, 40 passed, 2 skipped, 0 failed.
- `packages/cli`: `npm run build` — passed.
- Root: `npm run lint` — passed.
- Root: `npm run build` — passed; all 25 static routes generated.
- `node --test --test-name-pattern='Windows Junction' dist-tests\tests\cli-workflow.test.js` after the final CLI build — passed; 1 test, 0 failures, 0 skipped.
- `git diff --check` — passed.

## CLI Package Metadata and Manifest Integrity Audit (2026-12-22)

- Added `fakroun-ui.schema.json` as the maintained config-schema source. The CLI build deterministically copies it to package-root `schema.json`, matching the `$schema` path written by `init`; the generated file is ignored in the repository and explicitly included in the npm package.
- Added an npm `files` whitelist for the user-facing README, generated schema, and runtime `dist/` payload. Tests, test output, scripts, TypeScript source, and config files are excluded; registry component source files remain because they are required installation payloads.
- Changed registry generation to derive React and React DOM peer dependencies from each component’s actual imports. All 20 components import React; only Dialog imports React DOM. Both peers use the existing `>=18.0.0 <20.0.0` compatibility policy, and registry schema validation rejects missing/mismatched React peers or React packages in ordinary dependencies.
- Added strict schema-version-1 manifest validation for root shape, registry IDs, entry versions, safe file paths, file-integrity SRI, and managed-import records. Malformed JSON and invalid structures now produce actionable errors rather than an empty manifest. Legacy entries without `styleImports` remain supported. Command regression tests verify invalid manifests and existing installed files remain byte-for-byte unchanged after failed `add`/`remove`.
- Investigated the root README binary diff without modifying it: working copy is valid UTF-8 text with CRLF line endings (1,073 bytes, 0 NUL bytes); `HEAD` contains 14 NUL bytes (1,478 bytes, LF endings). Git marks the diff binary because the committed version contains NUL bytes, not because the working copy is invalidly encoded.

### Verification

- CLI `npm run typecheck` — passed.
- CLI `npm test` — 51 tests total, 49 passed, 2 skipped, 0 failed. The Windows Junction regression ran and passed; direct/directory symlink creation tests were skipped because the host returned `EPERM`.
- CLI `npm run build` — passed.
- Root `npm run lint` — passed.
- Root `npm run build` — passed; all 25 static routes generated.
- `npm pack --dry-run --json` — 53 files, 39,709 bytes; `schema.json`, CLI runtime, registry descriptors and component payloads included; tests, scripts, and TypeScript source excluded.
- Actual `npm pack --json` tarball — installed into an isolated consumer with `npm install`; `init`, `add button`, `list`, `info button`, `doctor`, and `remove button` passed. The generated `$schema` reference resolved to the installed `node_modules/fakroun-ui/schema.json`. `info button` displayed the React peer dependency.
- In the actual tarball consumer, malformed manifest JSON caused `remove` to exit 1 with an actionable error; the malformed manifest bytes and installed component bytes were preserved. Restoring the valid manifest allowed normal removal, with the shared stylesheet retained.
- `git diff --check` — passed. No changes were staged, committed, pushed, published, or deployed.

## Final Manifest and Schema Hardening (2026-12-22)

- Tightened the checked-in config JSON Schema to mirror runtime path constraints: non-empty relative POSIX paths only, no absolute paths, backslashes, empty/traversal segments, invalid Windows characters/names, or trailing dot/space segments. Alias patterns now enforce the runtime alias grammar; top-level, paths, alias, and `$schema` constraints retain their runtime-required and `additionalProperties` behavior.
- Added Ajv 8 as a CLI dev dependency because the config schema declares JSON Schema draft 2020-12 and an actual schema validator is needed to test schema/runtime parity. It is not a runtime dependency.
- Added schema parity tests for accepted configs, safe path forms, traversal/absolute/backslash/Windows-name paths, valid and invalid aliases, required properties, and unknown properties.
- Hardened removal with a verified open file handle: resolve/reject symlink path segments, check realpath containment, open with `O_NOFOLLOW` when the platform exposes it, compare file identity before and after open, read/hash through the handle, then revalidate canonical containment, file identity, and metadata immediately before path-based unlink. Existing ownership/SRI checks remain in place.
- The filesystem API does not provide portable handle-relative unlink (or Windows delete-by-handle) for this CLI. Therefore a residual race remains between the final path/identity revalidation and `rm(path)` on platforms where another process can replace the parent in that interval. The implementation narrows this window and rejects detected replacements; it does not claim atomic protection against a hostile concurrent writer. On this Windows host, the race regression verified that an open file handle prevents renaming its parent directory; Junction traversal tests also reject a pre-existing Junction. POSIX `O_NOFOLLOW` coverage is conditional on that primitive being available.
- Added CLI workflow tests for `update` with malformed JSON, `update` with an invalid installed entry, and `add` with canonical Base64 encoding of a 31-byte digest. Each verifies the manifest and installed component bytes remain unchanged on rejection.

### Verification

- CLI `npm run typecheck` — passed.
- CLI `npm test` — 60 tests total, 57 passed, 3 skipped, 0 failed. Skips: directory symlink creation (`EPERM`), file symlink creation (`EPERM`), and the `O_NOFOLLOW` primitive test (not available on Windows). The Windows Junction test and post-open parent replacement/rename test passed.
- CLI `npm run build` — passed.
- Root `npm run lint` — passed.
- Root `npm run build` — passed; all 25 static routes generated.
- `git diff --check` — passed.
- `npm pack --dry-run --json` — 54 files, 40,865 bytes. Required CLI, registry, schema, and documentation files were present; tests, scripts, TypeScript source, and test build output were absent.
- Actual packed tarball — installed in a fresh temporary consumer. `init`, `add button`, `list`, `info button`, `doctor`, and `remove button` passed. The generated schema path resolved inside the installed package; Ajv validated the generated config and rejected a traversal-path variant.
- Actual tarball safety probes — malformed-manifest `update`, structurally invalid-manifest `update`, and wrong-digest-length `add` all failed with validation errors and left manifest/component bytes unchanged. Restoring the valid manifest allowed normal `remove`; shared CSS remained installed.
- Temporary audit consumers/tarball were removed after capturing results. No changes were staged, committed, pushed, published, or deployed.
