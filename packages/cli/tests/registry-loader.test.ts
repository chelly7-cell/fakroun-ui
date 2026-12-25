import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { test } from "node:test";
import path from "node:path";
import { tmpdir } from "node:os";
import {
  loadRegistry,
  verifyRegistryFileIntegrity,
} from "../src/registry/loader.js";
import { REACT_COMPATIBILITY_RANGE } from "../src/registry/schema.js";

test("verifies registry file bytes against padded and unpadded SHA-256 SRI", () => {
  const contents = Buffer.from("component source bytes");
  const digest = createHash("sha256").update(contents).digest("base64");

  assert.equal(verifyRegistryFileIntegrity(contents, `sha256-${digest}`), true);
  assert.equal(
    verifyRegistryFileIntegrity(contents, `sha256-${digest.replace(/=$/, "")}`),
    true
  );
  assert.equal(
    verifyRegistryFileIntegrity(Buffer.from("modified source bytes"), `sha256-${digest}`),
    false
  );
});

test("validates all generated registry descriptors and component files", async () => {
  const registryDir = path.resolve("dist", "registry");
  const { index, entries } = await loadRegistry(registryDir);

  assert.equal(entries.length, Object.keys(index.entries).length);
  assert.ok(entries.some((entry) => entry.id === "fakroun-ui:component/button"));

  const styles = entries.find(
    (entry) => entry.id === "fakroun-ui:resource/styles/components"
  );
  assert.ok(styles);
  assert.equal(styles.kind, "resource");
  assert.equal(styles.files[0].kind, "stylesheet");
  assert.equal(styles.files[0].language, "shared");

  const components = entries.filter((entry) => entry.kind === "component");
  for (const component of components) {
    assert.deepEqual(component.registryDependencies, []);
    assert.deepEqual(component.resources, ["fakroun-ui:resource/styles/components"]);
    assert.deepEqual(
      Object.keys(component.peerDependencies),
      component.name === "dialog" ? ["react", "react-dom"] : ["react"]
    );
    assert.equal(
      component.peerDependencies.react,
      REACT_COMPATIBILITY_RANGE
    );
    if (component.name === "dialog") {
      assert.equal(
        component.peerDependencies["react-dom"],
        REACT_COMPATIBILITY_RANGE
      );
    }

    const source = await readFile(
      path.join(registryDir, component.files[0].source),
      "utf8"
    );
    const sourcePackages = new Set<string>();
    for (const [, moduleName] of source.matchAll(/\bfrom\s*["']([^"']+)["']/g)) {
      if (
        moduleName.startsWith("./") ||
        moduleName.startsWith("../") ||
        moduleName.startsWith("@/")
      ) {
        continue;
      }
      const packageName = moduleName.startsWith("@")
        ? moduleName.split("/").slice(0, 2).join("/")
        : moduleName.split("/")[0];
      sourcePackages.add(packageName);
    }
    assert.deepEqual(
      [
        ...Object.keys(component.dependencies),
        ...Object.keys(component.peerDependencies),
      ].sort(),
      [...sourcePackages].sort(),
      `${component.name} dependency metadata should match its external imports`
    );
    assert.deepEqual(component.dependencies, {});
  }

  const css = await readFile(
    path.join(registryDir, styles.files[0].source),
    "utf8"
  );
  for (const selector of [
    ".fui-button--default",
    ".fui-input-wrapper",
    ".fui-card",
    ".fui-dialog-overlay",
  ]) {
    assert.match(css, new RegExp(`${selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*\\{`));
  }
  assert.doesNotMatch(css, /\.hero\s*\{|\.navbar\s*\{|\.fui-docs-/);
});

test("rejects a component file modified after registry generation", async () => {
  const sourceDir = path.resolve("dist", "registry");
  const temporaryDir = await mkdtemp(path.join(tmpdir(), "fakroun-registry-"));
  const registryDir = path.join(temporaryDir, "registry");

  try {
    await cp(sourceDir, registryDir, { recursive: true });
    const componentPath = path.join(registryDir, "components", "button.tsx");
    const contents = await readFile(componentPath);
    await writeFile(componentPath, Buffer.concat([contents, Buffer.from("\n// changed")]));

    await assert.rejects(loadRegistry(registryDir), /Integrity mismatch for fakroun-ui:component\/button/);
  } finally {
    await rm(temporaryDir, { recursive: true, force: true });
  }
});

test("rejects an index mapping to a descriptor with a different ID", async () => {
  const sourceDir = path.resolve("dist", "registry");
  const temporaryDir = await mkdtemp(path.join(tmpdir(), "fakroun-registry-"));
  const registryDir = path.join(temporaryDir, "registry");

  try {
    await cp(sourceDir, registryDir, { recursive: true });
    const indexPath = path.join(registryDir, "index.json");
    const index = JSON.parse(await readFile(indexPath, "utf8"));
    const buttonId = "fakroun-ui:component/button";
    const cardId = "fakroun-ui:component/card";
    [index.entries[buttonId], index.entries[cardId]] = [
      index.entries[cardId],
      index.entries[buttonId],
    ];
    await writeFile(indexPath, `${JSON.stringify(index, null, 2)}\n`);

    await assert.rejects(
      loadRegistry(registryDir),
      /Registry index ID mismatch: expected fakroun-ui:component\/button/
    );
  } finally {
    await rm(temporaryDir, { recursive: true, force: true });
  }
});
