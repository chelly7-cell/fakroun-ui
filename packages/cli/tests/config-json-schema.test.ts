import assert from "node:assert/strict";
import { Ajv2020 } from "ajv/dist/2020.js";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import path from "node:path";
import {
  parseFakrounConfig,
  type FakrounConfig,
} from "../src/project/config-schema.js";

const configSchema = JSON.parse(
  await readFile(path.resolve("schema.json"), "utf8")
);
const validateWithJsonSchema = new Ajv2020({
  allErrors: true,
}).compile(configSchema);

function validConfig(): FakrounConfig {
  return {
    $schema: "./node_modules/fakroun-ui/schema.json",
    schemaVersion: 1,
    registry: "bundled",
    language: "typescript",
    framework: "nextjs",
    paths: {
      components: "src/components",
      ui: "src/components/ui",
      styles: "src/styles/fakroun-ui",
      cssEntry: "src/app/globals.css",
    },
    aliases: {
      components: "@/components/*",
      ui: "@scope/ui/*",
    },
  };
}

function assertBothAccept(config: unknown): void {
  assert.equal(validateWithJsonSchema(config), true);
  assert.doesNotThrow(() => parseFakrounConfig(config));
}

function assertBothReject(config: unknown): void {
  assert.equal(validateWithJsonSchema(config), false);
  assert.throws(() => parseFakrounConfig(config));
}

test("JSON Schema and runtime parser accept the same representative config", () => {
  assertBothAccept(validConfig());
});

test("JSON Schema and runtime parser reject unsafe project paths", () => {
  for (const unsafePath of [
    "../outside",
    "src/../outside",
    "/absolute",
    "C:/outside",
    "components\\ui",
    "components//ui",
    "components/",
    "components/NUL.txt",
    "styles/ends-with.",
    "   ",
  ]) {
    const config = validConfig();
    config.paths.components = unsafePath;
    assertBothReject(config);
  }
});

test("JSON Schema and runtime parser accept valid aliases and reject invalid aliases", () => {
  for (const alias of [
    "@/components/*",
    "@/components/ui",
    "@components/*",
    "@scope/ui/*",
    "~/*",
    "$lib/*",
    "src/components/*",
    "#/*",
  ]) {
    const config = validConfig();
    config.aliases = { ui: alias };
    assertBothAccept(config);
  }

  for (const alias of [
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
  ]) {
    const config = validConfig();
    config.aliases = { ui: alias };
    assertBothReject(config);
  }
});

test("JSON Schema and runtime parser enforce required and additional properties", () => {
  const missingPaths = validConfig();
  delete (missingPaths as Partial<FakrounConfig>).paths;
  assertBothReject(missingPaths);

  const unknownConfig = { ...validConfig(), typo: true };
  assertBothReject(unknownConfig);

  const unknownPath = validConfig();
  (unknownPath.paths as FakrounConfig["paths"] & { extra: string }).extra =
    "components/extra";
  assertBothReject(unknownPath);
});
