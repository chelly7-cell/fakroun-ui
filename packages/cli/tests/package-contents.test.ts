import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { test } from "node:test";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const packageRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  ".."
);

test("npm package contains the generated config schema and runtime files only", async () => {
  const packageJson = JSON.parse(
    await readFile(path.join(packageRoot, "package.json"), "utf8")
  ) as { name: string; files: string[] };
  const npmCliPath = process.env.npm_execpath;
  assert.ok(npmCliPath, "run package-content tests with npm");
  const pack = spawnSync(
    process.execPath,
    [npmCliPath, "pack", "--dry-run", "--json"],
    { cwd: packageRoot, encoding: "utf8" }
  );
  assert.equal(pack.status, 0, pack.stderr);
  const [packedPackage] = JSON.parse(pack.stdout) as Array<{
    files: Array<{ path: string }>;
  }>;
  const packedPaths = new Set<string>(
    packedPackage.files.map((file) => file.path.replace(/\\/g, "/"))
  );

  for (const expected of [
    "README.md",
    "schema.json",
    "dist/cli.js",
    "dist/registry/index.json",
    "dist/registry/resources/component-styles.json",
    "dist/registry/styles/components.css",
    "dist/registry/components/dialog.json",
    "dist/registry/components/dialog.tsx",
  ]) {
    assert.ok(packedPaths.has(expected), `packed package must contain ${expected}`);
  }
  for (const file of packedPaths) {
    assert.ok(
      file === "package.json" ||
        file === "README.md" ||
        file === "schema.json" ||
        file.startsWith("dist/"),
      `package file is not on the runtime whitelist: ${file}`
    );
    assert.doesNotMatch(
      file,
      /^(?:src|scripts|tests|dist-tests)\//,
      `unnecessary development file was packed: ${file}`
    );
  }
  assert.ok(packageJson.files.includes("schema.json"));

  const schemaSource = await readFile(
    path.join(packageRoot, "fakroun-ui.schema.json")
  );
  const generatedSchema = await readFile(path.join(packageRoot, "schema.json"));
  assert.deepEqual(generatedSchema, schemaSource);
  assert.doesNotThrow(() => JSON.parse(generatedSchema.toString("utf8")));

  const consumerRoot = await mkdtemp(
    path.join(os.tmpdir(), "fakroun-package-schema-")
  );
  try {
    await writeFile(
      path.join(consumerRoot, "package.json"),
      JSON.stringify({ name: "schema-consumer", version: "1.0.0" })
    );
    const init = spawnSync(
      process.execPath,
      [path.join(packageRoot, "dist", "cli.js"), "init", "--yes"],
      { cwd: consumerRoot, encoding: "utf8" }
    );
    assert.equal(init.status, 0, `${init.stdout}\n${init.stderr}`);
    const config = JSON.parse(
      await readFile(path.join(consumerRoot, "fakroun-ui.json"), "utf8")
    );
    const schemaPrefix = `./node_modules/${packageJson.name}/`;
    assert.ok(config.$schema.startsWith(schemaPrefix));
    const packageRelativeSchema = config.$schema.slice(schemaPrefix.length);
    assert.ok(
      packedPaths.has(packageRelativeSchema),
      `config schema reference must be packed: ${packageRelativeSchema}`
    );
  } finally {
    await rm(consumerRoot, { recursive: true, force: true });
  }
});
