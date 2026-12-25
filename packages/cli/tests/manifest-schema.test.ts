import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import {
  parseManifest,
  ManifestSchemaError,
} from "../src/project/manifest-schema.js";

const fileIntegrity = `sha256-${createHash("sha256")
  .update("component bytes")
  .digest("base64")}`;
const importBlock =
  "/* fakroun-ui: managed component styles start */\n@import \"./components.css\";\n/* fakroun-ui: managed component styles end */";
const importIntegrity = `sha256-${createHash("sha256")
  .update(importBlock)
  .digest("base64")}`;

function validManifest() {
  return {
    schemaVersion: 1,
    installed: {
      "fakroun-ui:component/button": {
        version: "0.1.0",
        files: {
          "components/ui/button.tsx": fileIntegrity,
        },
        styleImports: {
          "app/globals.css": {
            block: importBlock,
            integrity: importIntegrity,
          },
        },
      },
    },
  };
}

test("accepts valid manifests and legacy entries without managed style imports", () => {
  assert.deepEqual(parseManifest(validManifest()), validManifest());

  const legacy = {
    schemaVersion: 1,
    installed: {
      "fakroun-ui:component/button": {
        version: "0.1.0",
        files: { "components/ui/button.tsx": fileIntegrity },
      },
    },
  };
  assert.deepEqual(parseManifest(legacy).installed["fakroun-ui:component/button"], {
    version: "0.1.0",
    files: { "components/ui/button.tsx": fileIntegrity },
  });
  assert.deepEqual(parseManifest({ schemaVersion: 1, installed: {} }), {
    schemaVersion: 1,
    installed: {},
  });
});

test("rejects invalid manifest root structures", () => {
  for (const value of [
    null,
    [],
    { schemaVersion: 2, installed: {} },
    { schemaVersion: 1, installed: [] },
    { schemaVersion: 1, installed: {}, unexpected: true },
  ]) {
    assert.throws(() => parseManifest(value), ManifestSchemaError);
  }
});

test("rejects invalid installed entries and unsafe tracked paths", () => {
  const invalidEntries = [
    null,
    { version: "not-a-version", files: { "components/ui/button.tsx": fileIntegrity } },
    { version: "0.1.0", files: {} },
    { version: "0.1.0", files: { "../outside.tsx": fileIntegrity } },
    {
      version: "0.1.0",
      files: { "components/ui/button.tsx": fileIntegrity },
      unexpected: true,
    },
  ];

  for (const entry of invalidEntries) {
    assert.throws(
      () =>
        parseManifest({
          schemaVersion: 1,
          installed: { "fakroun-ui:component/button": entry },
        }),
      ManifestSchemaError
    );
  }

  assert.throws(
    () =>
      parseManifest({
        schemaVersion: 1,
        installed: { button: validManifest().installed["fakroun-ui:component/button"] },
      }),
      /namespaced component or resource ID/
  );
});

test("rejects malformed or inconsistent integrity records", () => {
  const invalidFileManifest = validManifest();
  invalidFileManifest.installed["fakroun-ui:component/button"].files[
    "components/ui/button.tsx"
  ] = "sha256-not-base64";
  assert.throws(
    () => parseManifest(invalidFileManifest),
    /canonical SHA-256 SRI integrity/
  );

  const invalidImportManifest = validManifest();
  invalidImportManifest.installed["fakroun-ui:component/button"].styleImports![
    "app/globals.css"
  ].integrity = `sha256-${Buffer.alloc(32).toString("base64")}`;
  assert.throws(
    () => parseManifest(invalidImportManifest),
    /does not match the managed import block/
  );

});
