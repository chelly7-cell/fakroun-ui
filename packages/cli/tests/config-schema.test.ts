import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ConfigSchemaError,
  parseFakrounConfig,
  type FakrounConfig,
} from "../src/project/config-schema.js";

function validConfig(): FakrounConfig {
  return {
    schemaVersion: 1,
    registry: "bundled",
    language: "typescript",
    framework: "react",
    paths: {
      components: "components",
      ui: "components/ui",
      styles: "styles/fakroun-ui",
      cssEntry: "src/index.css",
    },
  };
}

test("accepts documented TypeScript-style module aliases", () => {
  const aliases = [
    "@/components/*",
    "@/components/ui",
    "@components/*",
    "@scope/ui/*",
    "~/*",
    "$lib/*",
    "src/components/*",
    "#/*",
  ];

  for (const ui of aliases) {
    const config = parseFakrounConfig({
      ...validConfig(),
      aliases: { ui },
    });

    assert.equal(config.aliases?.ui, ui);
  }
});

test("rejects malformed aliases and traversal segments", () => {
  const aliases = [
    "",
    "./components",
    "../components",
    "@/../outside",
    "@/components/../outside",
    "@/components//ui",
    "@/components/",
    "@/components/**",
    "@/components/*/child",
    "@scope",
    "@",
    "components\\ui",
    "components ui",
  ];

  for (const ui of aliases) {
    assert.throws(
      () =>
        parseFakrounConfig({
          ...validConfig(),
          aliases: { ui },
        }),
      ConfigSchemaError,
      `expected alias to be rejected: ${JSON.stringify(ui)}`
    );
  }
});

test("rejects unknown keys and invalid optional fields", () => {
  assert.throws(
    () => parseFakrounConfig({ ...validConfig(), typo: true }),
    /config\.typo: unknown property/
  );
  assert.throws(
    () =>
      parseFakrounConfig({
        ...validConfig(),
        paths: { ...validConfig().paths, cssEntry: null },
      }),
    /config\.paths\.cssEntry: expected a non-empty string/
  );
  assert.throws(
    () =>
      parseFakrounConfig({
        ...validConfig(),
        aliases: { ui: "@/components/*", extra: "src/*" },
      }),
    /config\.aliases\.extra: unknown property/
  );
  assert.throws(
    () => parseFakrounConfig({ ...validConfig(), $schema: "" }),
    /config\.\$schema: expected a non-empty string/
  );
});

test("rejects unsafe project-relative paths", () => {
  for (const components of [
    "../outside",
    "/absolute",
    "C:/outside",
    "components\\ui",
    "components/NUL.txt",
  ]) {
    assert.throws(
      () =>
        parseFakrounConfig({
          ...validConfig(),
          paths: { ...validConfig().paths, components },
        }),
      ConfigSchemaError,
      `expected path to be rejected: ${JSON.stringify(components)}`
    );
  }
});
